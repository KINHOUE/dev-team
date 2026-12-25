import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/** Nom du cookie de session de l'espace gérant. */
export const SESSION_COOKIE = 'soleya_admin';
/** Durée de vie d'une session : 12 heures. */
export const SESSION_TTL_SECONDS = 12 * 3600;

function sha256(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

/** Comparaison à temps constant de deux chaînes (via leur empreinte sha256). */
export function safeEqual(a: string, b: string): boolean {
  const left = sha256(a);
  const right = sha256(b);
  return timingSafeEqual(left, right);
}

function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 16) throw new Error('ADMIN_SESSION_SECRET manquant (16 caractères minimum)');
  return value;
}

/** Jeton de session signé : `<expiration epoch s>.<hmac sha256 hex>`. */
export function createSessionToken(nowSeconds = Math.floor(Date.now() / 1000)): string {
  const exp = nowSeconds + SESSION_TTL_SECONDS;
  const signature = createHmac('sha256', secret()).update(String(exp)).digest('hex');
  return `${exp}.${signature}`;
}

/** Vrai si le jeton est bien signé et non expiré. */
export function verifySessionToken(token: string | undefined, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  if (!token) return false;
  const [expPart, signature] = token.split('.');
  const exp = Number(expPart);
  if (!Number.isFinite(exp) || !signature) return false;
  const expected = createHmac('sha256', secret()).update(expPart).digest('hex');
  const given = Buffer.from(signature, 'utf8');
  const wanted = Buffer.from(expected, 'utf8');
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return false;
  return exp > nowSeconds;
}

/** Vérifie le mot de passe saisi contre ADMIN_PASSWORD (comparaison à temps constant). */
export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(input, expected);
}

/** Extrait la valeur d'un cookie depuis l'en-tête Cookie. */
export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key !== name) continue;
    try {
      return decodeURIComponent(rest.join('='));
    } catch {
      // Cookie mal encodé : traité comme absent (réponse 401, pas 500).
      return undefined;
    }
  }
  return undefined;
}

/** En-tête Set-Cookie de session (ou de suppression quand token est null). */
export function sessionCookie(token: string | null): string {
  const secure = process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : '';
  const base = `${SESSION_COOKIE}=${token ?? ''}; Path=/; HttpOnly; SameSite=Lax${secure}`;
  if (!token) return `${base}; Max-Age=0`;
  return `${base}; Max-Age=${SESSION_TTL_SECONDS}`;
}

/** Limiteur de tentatives de connexion en mémoire (par instance serverless). */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function loginBlocked(ip: string, now = Date.now()): boolean {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (entry.resetAt <= now) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= 5;
}

export function recordLoginFailure(ip: string, now = Date.now()): void {
  // Purge des entrées expirées quand la table devient volumineuse (mémoire bornée).
  if (attempts.size > 1000) {
    for (const [key, entry] of attempts) {
      if (entry.resetAt <= now) attempts.delete(key);
    }
  }
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) attempts.set(ip, { count: 1, resetAt: now + 10 * 60_000 });
  else entry.count += 1;
}

export function clearLoginFailures(ip: string): void {
  attempts.delete(ip);
}
