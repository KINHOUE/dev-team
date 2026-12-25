import type { ShoeSize, Product } from '../content/site';
import { parseProduct } from '../lib/products';
import type { DashboardStats } from '../../server/stats';

/** Erreur API structurée : message lisible + détails par champ. */
export class AdminApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(message: string, status: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      credentials: 'same-origin',
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
    });
  } catch {
    throw new AdminApiError('Serveur injoignable. Vérifiez la connexion et réessayez.', 0);
  }
  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: string; details?: Record<string, string[]> } }
    | null;
  if (!response.ok) {
    throw new AdminApiError(payload?.error?.message ?? `Erreur ${response.status}`, response.status, payload?.error?.details);
  }
  return payload as T;
}

export interface ProductPayload {
  name: string;
  category: string;
  colorName: string;
  colorHex: string;
  priceFCFA: number;
  badge: string;
  sizes: ShoeSize[];
  image?: string;
  photoDataUrl?: string;
}

export const adminApi = {
  session: () => request<{ authenticated: boolean }>('/api/admin/session'),

  login: (password: string) =>
    request<{ authenticated: boolean }>('/api/admin/login', { method: 'POST', body: JSON.stringify({ password }) }),

  logout: () => request<void>('/api/admin/logout', { method: 'POST' }),

  stats: () => request<DashboardStats>('/api/admin/stats'),

  products: async (): Promise<Product[]> => {
    const data = await request<{ products?: unknown[] }>('/api/admin/products');
    return (data.products ?? []).map(parseProduct).filter((product): product is Product => product !== null);
  },

  createProduct: async (payload: ProductPayload): Promise<Product | null> => {
    const data = await request<{ product?: unknown }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return parseProduct(data.product);
  },

  updateProduct: async (id: string, payload: ProductPayload): Promise<Product | null> => {
    const data = await request<{ product?: unknown }>(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return parseProduct(data.product);
  },

  deleteProduct: (id: string) => request<void>(`/api/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

/** Message prêt à afficher : aplatit les détails par champ (même logique côté web et mobile). */
export function errorMessage(error: unknown): string {
  if (error instanceof AdminApiError) {
    if (error.details) {
      const flat = Object.values(error.details).flat();
      if (flat.length > 0) return flat.join(' · ');
    }
    return error.message;
  }
  return 'Une erreur inattendue est survenue.';
}
