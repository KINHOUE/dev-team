import { z } from 'zod';

/** Bornes et formats acceptés par l'API de l'espace gérant. */

export const CATEGORY_IDS = ['homme', 'femme', 'enfant'] as const;
export const BADGES = ['Nouveauté', 'Rupture'] as const;

export const sizeEntrySchema = z.object({
  size: z.number().int().min(16).max(50),
  inStock: z.boolean(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Nom trop court').max(60, 'Nom trop long (60 caractères max)'),
  category: z.enum(CATEGORY_IDS),
  colorName: z.string().trim().min(2, 'Coloris trop court').max(30, 'Coloris trop long (30 caractères max)'),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide (format #RRGGBB)'),
  priceFCFA: z.coerce.number().int().min(500, 'Prix minimum : 500 FCFA').max(5_000_000, 'Prix maximum : 5 000 000 FCFA'),
  badge: z.union([z.enum(BADGES), z.literal(''), z.null()]).optional(),
  sizes: z
    .array(sizeEntrySchema)
    .min(1, 'Indiquez au moins une pointure')
    .max(30)
    .refine((entries) => new Set(entries.map((entry) => entry.size)).size === entries.length, 'Pointures en double'),
  /** Photo existante du catalogue (/images/products/<slug>.jpg). */
  image: z
    .string()
    .regex(/^\/images\/products\/[a-z0-9-]+\.jpg$/, 'Photo existante invalide')
    .optional(),
  /** Photo téléversée depuis l'espace gérant (data URL base64). */
  photoDataUrl: z
    .string()
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Photo téléversée invalide')
    .max(2_500_000, 'Photo trop lourde (2 Mo max)')
    .optional(),
});

export type ProductInput = z.infer<typeof productSchema>;

export const loginSchema = z.object({
  password: z.string().min(1, 'Mot de passe requis').max(200),
});

/** Slug d'URL à partir du nom (accents retirés, tirets, minuscules). */
export function slugify(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'article'
  );
}

/** Slug unique au regard des identifiants existants (« sneaker-cocody-2 », …). */
export function uniqueSlug(name: string, existingIds: Iterable<string>): string {
  const taken = new Set(existingIds);
  const base = slugify(name);
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/** Décode une data URL image en { mime, bytes }. */
export function decodeDataUrl(dataUrl: string): { mime: string; bytes: Buffer } {
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!match) throw Object.assign(new Error('Photo invalide'), { status: 400 });
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length === 0 || bytes.length > 1_800_000) {
    throw Object.assign(new Error('Photo trop lourde (1,8 Mo max)'), { status: 400 });
  }
  return { mime: match[1], bytes };
}

/** Transforme les erreurs zod en objet { champ: [messages] }. */
export function fieldErrors(error: z.ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    (details[key] ??= []).push(issue.message);
  }
  return details;
}
