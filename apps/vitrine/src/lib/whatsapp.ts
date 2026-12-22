import { identity, type Product } from '../content/site';

/**
 * Construit un lien wa.me pré-rempli.
 * - avec pointure : message de commande (modèle + pointure + coloris) ;
 * - sans pointure : message générique de demande d'information.
 */
export function buildWhatsAppLink(product: Product, size?: number): string {
  const text = size
    ? `Bonjour Soleya 👋, je souhaite commander le modèle « ${product.name} » en pointure ${size} (${product.colorName}). Est-il disponible ?`
    : `Bonjour Soleya 👋, je souhaite des informations sur vos chaussures.`;
  return `https://wa.me/${identity.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/** Lien WhatsApp générique (header, hero, footer). */
export function buildGenericWhatsAppLink(
  message = 'Bonjour Soleya 👋, je souhaite des informations sur vos chaussures.',
): string {
  return `https://wa.me/${identity.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Lien téléphone à partir du numéro E.164. */
export function buildTelLink(): string {
  return `tel:${identity.phoneE164}`;
}
