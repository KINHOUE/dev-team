import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { HttpError } from '../lib/errors';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { subscribeSchema } from '../schemas/notification.schema';
import {
  dispatchSubscription,
  runDueTaskCheck,
  sendDailyFinancialTip,
  type NotificationPayload,
} from '../lib/notifications';
import { env } from '../config/env';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Réessaie une opération en cas d'échec : le cron du matin tombe pendant que la
// base Neon (plan gratuit) est en veille et son réveil (cold start) est lent.
async function withRetry<T>(fn: () => Promise<T>, attempts = 2, delayMs = 20000): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < attempts - 1) {
        console.warn(
          `[cron] tentative ${i + 1}/${attempts} échouée — nouvel essai dans ${delayMs / 1000}s`,
        );
        await sleep(delayMs);
      }
    }
  }
  throw lastErr;
}

const router = Router();

// Endpoint de vérification périodique (cron Vercel). Monté AVANT requireAuth :
// il n'est pas lié à un utilisateur mais protégé par un secret partagé.
router.post('/check', async (req, res, next) => {
  try {
    if (!env.CRON_SECRET || req.headers.authorization !== `Bearer ${env.CRON_SECRET}`) {
      throw new HttpError(401, 'Non autorisé');
    }
    const tasks = await withRetry(() => runDueTaskCheck());
    const tips = await withRetry(() => sendDailyFinancialTip());
    return res.json({ tasks, tips });
  } catch (err) {
    return next(err);
  }
});

// Tout ce qui suit exige une session.
router.use(requireAuth);

// Vérifie les échéances de l'utilisateur courant et envoie les rappels.
// Appelé au chargement de l'app pour compenser la limite du cron quotidien.
router.post('/check-user', async (req, res, next) => {
  try {
    const summary = await runDueTaskCheck(req.user!.sub);
    return res.json(summary);
  } catch (err) {
    return next(err);
  }
});

// Enregistre (ou met à jour) un abonnement push web ou mobile.
router.post('/subscriptions', validate(subscribeSchema), async (req, res, next) => {
  try {
    const userId = req.user!.sub;
    const { platform, endpoint, p256dh, auth, expoToken } = req.body as {
      platform: 'web' | 'mobile';
      endpoint?: string;
      p256dh?: string;
      auth?: string;
      expoToken?: string;
    };

    if (platform === 'web') {
      // Déduplication par endpoint (colonne nullable → pas d'index unique fiable).
      const existing = await prisma.pushSubscription.findFirst({
        where: { userId, platform: 'web', endpoint },
      });
      const sub = existing
        ? await prisma.pushSubscription.update({
            where: { id: existing.id },
            data: { p256dh, auth },
          })
        : await prisma.pushSubscription.create({
            data: { userId, platform, endpoint, p256dh, auth },
          });
      return res.status(201).json(sub);
    }

    const existing = await prisma.pushSubscription.findFirst({
      where: { userId, platform: 'mobile', expoToken },
    });
    const sub =
      existing ??
      (await prisma.pushSubscription.create({ data: { userId, platform, expoToken } }));
    return res.status(201).json(sub);
  } catch (err) {
    return next(err);
  }
});

// Liste les abonnements (l'UI s'en sert pour savoir si les notifications sont actives).
// Les clés de chiffrement ne sont jamais renvoyées au client.
router.get('/subscriptions', async (req, res, next) => {
  try {
    const subs = await prisma.pushSubscription.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(
      subs.map((s) => ({ id: s.id, platform: s.platform, createdAt: s.createdAt })),
    );
  } catch (err) {
    return next(err);
  }
});

// Supprime un abonnement.
router.delete('/subscriptions/:id', async (req, res, next) => {
  try {
    const existing = await prisma.pushSubscription.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
    });
    if (!existing) {
      throw new HttpError(404, 'Abonnement introuvable');
    }
    await prisma.pushSubscription.delete({ where: { id: existing.id } });
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

// Envoie une notification de test à tous les abonnements de l'utilisateur.
router.post('/test', async (req, res, next) => {
  try {
    const subs = await prisma.pushSubscription.findMany({
      where: { userId: req.user!.sub },
    });
    const payload: NotificationPayload = {
      title: 'Notifications activées ✅',
      body: 'Vous recevrez les rappels d’échéance et les alertes de budget.',
    };
    const results = await Promise.allSettled(subs.map((s) => dispatchSubscription(s, payload)));
    const sent = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;
    return res.json({ sent, failed, total: subs.length });
  } catch (err) {
    return next(err);
  }
});

export default router;
