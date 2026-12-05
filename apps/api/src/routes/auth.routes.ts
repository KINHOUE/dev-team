import { createHash, randomBytes } from 'node:crypto';
import { Router, type Request } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/errors';
import { signToken } from '../lib/jwt';
import { env } from '../config/env';
import { sendResetEmail } from '../lib/mail';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/auth';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../schemas/auth.schema';
import { updateSettingsSchema } from '../schemas/finance.schema';
import { isSupportedCurrency } from '../lib/currency';
import { forgotPasswordLimiter, loginLimiter, registerLimiter } from '../middleware/rateLimit';

const router = Router();

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'none' as const,
  secure: true,
  path: '/',
};

function publicUser(user: { id: string; email: string; currency: string }) {
  return { id: user.id, email: user.email, currency: user.currency };
}

/**
 * Le jeton n'est renvoyé dans le corps JSON que si le client le demande
 * explicitement (en-tête `X-Client: mobile`). Le web s'authentifie uniquement
 * via le cookie httpOnly : il ne doit jamais recevoir le jeton en clair.
 */
function wantsTokenInBody(req: Request): boolean {
  return req.headers['x-client'] === 'mobile';
}

/** Génère un jeton opaque (envoyé par email) et son empreinte (stockée en base). */
function generateResetToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
}

router.post('/register', registerLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const email = req.body.email as string;
    const password = req.body.password as string;
    const normalizedEmail = email.toLowerCase();

    // Hash systématique, que l'email existe déjà ou non : égalise le temps de
    // réponse et évite une énumération d'emails par side-channel temporel.
    const passwordHash = await bcrypt.hash(password, 10);

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!existing) {
      try {
        await prisma.user.create({ data: { email: normalizedEmail, passwordHash } });
      } catch (err) {
        // Course entre le findUnique et le create : le compte existe déjà (P2002).
        if ((err as { code?: string }).code !== 'P2002') {
          throw err;
        }
      }
    }

    // Réponse identique, que le compte vienne d'être créé ou qu'il existe déjà :
    // ne révèle pas l'existence de l'email. La session est ensuite établie par
    // le client via POST /auth/login.
    return res
      .status(201)
      .json({ message: 'Inscription traitée. Connectez-vous pour continuer.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', loginLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const email = req.body.email as string;
    const password = req.body.password as string;
    const normalizedEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      throw new HttpError(401, 'Email ou mot de passe incorrect');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, 'Email ou mot de passe incorrect');
    }

    const token = signToken({ sub: user.id, email: user.email });
    res.cookie('token', token, COOKIE_OPTS);

    const body: { user: ReturnType<typeof publicUser>; token?: string } = {
      user: publicUser(user),
    };
    if (wantsTokenInBody(req)) {
      body.token = token;
    }
    return res.json(body);
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      select: { id: true, email: true, currency: true },
    });
    if (!user) {
      throw new HttpError(401, 'Session invalide');
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

/** Réglages du compte (devise d'affichage). */
router.patch('/me', requireAuth, validate(updateSettingsSchema), async (req, res, next) => {
  try {
    const currency = (req.body.currency as string).toUpperCase();
    if (!isSupportedCurrency(currency)) {
      throw new HttpError(400, 'Devise non supportée');
    }
    const user = await prisma.user.update({
      where: { id: req.user!.sub },
      data: { currency },
      select: { id: true, email: true, currency: true },
    });
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

/**
 * Mot de passe oublié : génère un jeton à usage unique et envoie un lien.
 * Réponse neutre, que l'email existe ou non (anti-énumération).
 */
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  async (req, res, next) => {
    try {
      const email = (req.body.email as string).toLowerCase();
      const user = await prisma.user.findUnique({ where: { email } });

      if (user) {
        const { token, tokenHash } = generateResetToken();
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 h
        await prisma.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        });
        const link = `${env.WEB_ORIGIN}/reset-password?token=${token}`;
        try {
          await sendResetEmail(user.email, link);
        } catch (err) {
          console.error("[forgot-password] échec d'envoi de l'email", err);
        }
      }

      return res.status(200).json({
        message: 'Si un compte existe pour cet email, un lien de réinitialisation a été envoyé.',
      });
    } catch (err) {
      return next(err);
    }
  },
);

/** Réinitialise le mot de passe à partir du jeton reçu par email. */
router.post('/reset-password', validate(resetPasswordSchema), async (req, res, next) => {
  try {
    const { token, password } = req.body as { token: string; password: string };
    const tokenHash = createHash('sha256').update(token).digest('hex');

    const resetToken = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new HttpError(400, 'Lien de réinitialisation invalide ou expiré');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.$transaction([
      prisma.user.update({ where: { id: resetToken.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return res.status(200).json({ message: 'Mot de passe réinitialisé. Connectez-vous.' });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('token', COOKIE_OPTS);
  return res.status(204).send();
});

export default router;
