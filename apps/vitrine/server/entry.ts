import type { IncomingMessage, ServerResponse } from 'node:http';

type Handler = (req: IncomingMessage, res: ServerResponse) => Promise<void>;

let cached: Handler | null = null;

/** Charge le routeur à la demande : un échec d'initialisation (Prisma, env…) devient une réponse 500 lisible. */
async function loadHandler(): Promise<Handler> {
  if (!cached) {
    const mod = await import('./handler.js');
    cached = mod.createHandler();
  }
  return cached;
}

export default async function entry(req: IncomingMessage, res: ServerResponse): Promise<void> {
  try {
    const handler = await loadHandler();
    await handler(req, res);
  } catch (error) {
    console.error('[api] échec', error);
    if (res.headersSent) {
      res.end();
      return;
    }
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(
      JSON.stringify({
        error: {
          message: 'Erreur serveur au démarrage de l’API.',
          ...(process.env.API_DEBUG === '1' ? { detail } : {}),
        },
      }),
    );
  }
}
