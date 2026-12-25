import type { IncomingMessage, ServerResponse } from 'node:http';
import { prisma } from './db.js';
import {
  checkPassword,
  clearLoginFailures,
  createSessionToken,
  loginBlocked,
  readCookie,
  recordLoginFailure,
  SESSION_COOKIE,
  sessionCookie,
  verifySessionToken,
} from './auth.js';
import { computeStats, type DashboardStats } from './stats.js';
import { decodeDataUrl, fieldErrors, productSchema, uniqueSlug, loginSchema, type ProductInput } from './validate.js';

/** Corps de requête maximal accepté (photo téléversée incluse). */
const MAX_BODY_BYTES = 3_500_000;

interface ShoeSize {
  size: number;
  inStock: boolean;
}

interface ApiProduct {
  id: string;
  name: string;
  category: string;
  image: string;
  colorName: string;
  colorHex: string;
  priceFCFA: number;
  badge?: 'Nouveauté' | 'Rupture';
  sizes: ShoeSize[];
}

function sendJson(res: ServerResponse, status: number, payload: unknown, headers: Record<string, string> = {}): void {
  const body = JSON.stringify(payload);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

function sendError(res: ServerResponse, status: number, message: string, details?: Record<string, string[]>): void {
  sendJson(res, status, { error: { message, ...(details ? { details } : {}) } });
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Corps de requête trop volumineux'), { status: 413 });
    chunks.push(buffer);
  }
  if (size === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('JSON invalide'), { status: 400 });
  }
}

function clientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (raw?.split(',')[0] ?? req.socket?.remoteAddress ?? 'inconnu').trim();
}

function isAuthenticated(req: IncomingMessage): boolean {
  return verifySessionToken(readCookie(req.headers.cookie, SESSION_COOKIE));
}

function toApiProduct(row: {
  id: string;
  name: string;
  category: string;
  image: string;
  colorName: string;
  colorHex: string;
  priceFCFA: number;
  badge: string | null;
  sizes: unknown;
}): ApiProduct {
  const product: ApiProduct = {
    id: row.id,
    name: row.name,
    category: row.category,
    image: row.image,
    colorName: row.colorName,
    colorHex: row.colorHex,
    priceFCFA: row.priceFCFA,
    sizes: Array.isArray(row.sizes) ? (row.sizes as ShoeSize[]) : [],
  };
  if (row.badge === 'Nouveauté' || row.badge === 'Rupture') product.badge = row.badge;
  return product;
}

async function listProducts(): Promise<ApiProduct[]> {
  const rows = await prisma.product.findMany({
    where: { archived: false },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
  });
  return rows.map(toApiProduct);
}

/** Écrit l'article (et sa photo éventuelle) dans une transaction. */
async function saveProduct(id: string, input: ProductInput, isNew: boolean, currentImage: string | null): Promise<ApiProduct> {
  const photo = input.photoDataUrl ? decodeDataUrl(input.photoDataUrl) : null;
  // Prisma 7 type `Bytes` = Uint8Array<ArrayBuffer> ; un Buffer Node (ArrayBufferLike) n'y est plus assignable.
  const photoBytes = photo ? new Uint8Array(photo.bytes) : null;
  const image = photo ? `/api/image/${id}` : input.image ?? currentImage ?? '';

  const data = {
    name: input.name,
    category: input.category,
    image,
    colorName: input.colorName,
    colorHex: input.colorHex,
    priceFCFA: input.priceFCFA,
    badge: input.badge ? input.badge : null,
    sizes: input.sizes.toSorted((a, b) => a.size - b.size) as unknown as object,
  };

  const row = await prisma.$transaction(async (tx) => {
    let saved;
    if (isNew) {
      const last = await tx.product.findFirst({ orderBy: { position: 'desc' }, select: { position: true } });
      saved = await tx.product.create({ data: { id, ...data, position: (last?.position ?? 0) + 10 } });
    } else {
      saved = await tx.product.update({ where: { id }, data });
    }
    if (photo && photoBytes) {
      await tx.productPhoto.upsert({
        where: { productId: id },
        create: { productId: id, mime: photo.mime, bytes: photoBytes },
        update: { mime: photo.mime, bytes: photoBytes },
      });
    } else if (input.image) {
      // Photo du catalogue choisie : la photo téléversée précédente n'a plus lieu d'être.
      await tx.productPhoto.deleteMany({ where: { productId: id } });
    }
    return saved;
  });
  return toApiProduct(row);
}

async function handleRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = url.pathname.replace(/^\/api(?=\/|$)/, '');
  path = path.replace(/\/+$/, '') || '/';

  // ---- Public : santé, catalogue, photos ---------------------------------
  if (method === 'GET' && path === '/health') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (method === 'GET' && path === '/products') {
    sendJson(res, 200, { products: await listProducts() }, { 'Cache-Control': 'public, max-age=0, must-revalidate' });
    return;
  }

  const imageMatch = path.match(/^\/image\/([a-z0-9-]+)$/);
  if (method === 'GET' && imageMatch) {
    const photo = await prisma.productPhoto.findUnique({ where: { productId: imageMatch[1] } });
    if (!photo) {
      sendError(res, 404, 'Photo introuvable');
      return;
    }
    res.writeHead(200, {
      'Content-Type': photo.mime,
      'Content-Length': String(photo.bytes.length),
      'Cache-Control': 'public, max-age=60, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(Buffer.from(photo.bytes));
    return;
  }

  // ---- Espace gérant : session --------------------------------------------
  if (path === '/admin/login' && method === 'POST') {
    const ip = clientIp(req);
    if (loginBlocked(ip)) {
      sendError(res, 429, 'Trop de tentatives. Réessayez dans 10 minutes.');
      return;
    }
    const parsed = loginSchema.safeParse(await readBody(req));
    if (!parsed.success) {
      sendError(res, 400, 'Mot de passe requis', fieldErrors(parsed.error));
      return;
    }
    if (!checkPassword(parsed.data.password)) {
      recordLoginFailure(ip);
      sendError(res, 401, 'Mot de passe incorrect.');
      return;
    }
    clearLoginFailures(ip);
    sendJson(res, 200, { authenticated: true }, { 'Set-Cookie': sessionCookie(createSessionToken()) });
    return;
  }

  if (path === '/admin/logout' && method === 'POST') {
    res.writeHead(204, { 'Set-Cookie': sessionCookie(null), 'Cache-Control': 'no-store' });
    res.end();
    return;
  }

  if (path === '/admin/session' && method === 'GET') {
    sendJson(res, 200, { authenticated: isAuthenticated(req), demo: true });
    return;
  }

  // ---- Espace gérant : routes protégées ---------------------------------
  if (path.startsWith('/admin/')) {
    if (!isAuthenticated(req)) {
      sendError(res, 401, 'Session requise. Connectez-vous à l’espace gérant.');
      return;
    }
    // Défense CSRF : une requête mutante doit venir de ce site.
    if (method !== 'GET' && method !== 'HEAD') {
      const origin = req.headers.origin;
      const host = req.headers.host;
      if (origin !== undefined) {
        let originHost: string | null = null;
        try {
          originHost = new URL(origin).host;
        } catch {
          originHost = null; // Origin illisible (« null » d'une iframe sandbox, valeur forgée…)
        }
        if (!host || originHost !== host) {
          sendError(res, 403, 'Origine refusée.');
          return;
        }
      }
      const fetchSite = req.headers['sec-fetch-site'];
      const site = Array.isArray(fetchSite) ? fetchSite[0] : fetchSite;
      if (site && site !== 'same-origin') {
        sendError(res, 403, 'Origine refusée.');
        return;
      }
    }

    if (path === '/admin/stats' && method === 'GET') {
      const [products, sales, customers] = await Promise.all([
        prisma.product.findMany({ where: { archived: false }, orderBy: { position: 'asc' } }),
        prisma.sale.findMany({ include: { customer: { select: { name: true } } } }),
        prisma.customer.findMany({ select: { id: true, createdAt: true } }),
      ]);
      const stats: DashboardStats = computeStats(
        products.map((row) => ({ ...toApiProduct(row), sizes: (row.sizes as unknown as ShoeSize[]) ?? [] })),
        sales,
        customers,
      );
      sendJson(res, 200, stats);
      return;
    }

    if (path === '/admin/products' && method === 'GET') {
      sendJson(res, 200, { products: await listProducts() });
      return;
    }

    if (path === '/admin/products' && method === 'POST') {
      const parsed = productSchema.safeParse(await readBody(req));
      if (!parsed.success) {
        sendError(res, 400, 'Champs invalides', fieldErrors(parsed.error));
        return;
      }
      if (!parsed.data.image && !parsed.data.photoDataUrl) {
        sendError(res, 400, 'Champs invalides', { image: ['Choisissez une photo existante ou téléversez une image'] });
        return;
      }
      const existing = await prisma.product.findMany({ select: { id: true } });
      const id = uniqueSlug(parsed.data.name, existing.map((row) => row.id));
      const product = await saveProduct(id, parsed.data, true, null);
      sendJson(res, 201, { product });
      return;
    }

    const productMatch = path.match(/^\/admin\/products\/([a-z0-9-]+)$/);
    if (productMatch && (method === 'PUT' || method === 'PATCH')) {
      const id = productMatch[1];
      const existing = await prisma.product.findUnique({ where: { id }, select: { id: true, image: true } });
      if (!existing) {
        sendError(res, 404, 'Article introuvable');
        return;
      }
      const parsed = productSchema.safeParse(await readBody(req));
      if (!parsed.success) {
        sendError(res, 400, 'Champs invalides', fieldErrors(parsed.error));
        return;
      }
      const product = await saveProduct(id, parsed.data, false, existing.image);
      sendJson(res, 200, { product });
      return;
    }

    if (productMatch && method === 'DELETE') {
      const id = productMatch[1];
      const existing = await prisma.product.findUnique({ where: { id }, select: { id: true } });
      if (!existing) {
        sendError(res, 404, 'Article introuvable');
        return;
      }
      await prisma.product.delete({ where: { id } });
      res.writeHead(204, { 'Cache-Control': 'no-store' });
      res.end();
      return;
    }
  }

  sendError(res, 404, 'Route introuvable');
}

/** Point d'entrée serverless Vercel (api/index.ts et api/[...path].ts). */
export function createHandler() {
  return async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    try {
      await handleRequest(req, res);
    } catch (error) {
      const status = (error as { status?: number }).status;
      if (status === 413 || status === 400) {
        sendError(res, status, (error as Error).message);
        return;
      }
      console.error('[api] erreur inattendue', error);
      if (!res.headersSent) sendError(res, 500, 'Erreur serveur. Réessayez plus tard.');
      else res.end();
    }
  };
}
