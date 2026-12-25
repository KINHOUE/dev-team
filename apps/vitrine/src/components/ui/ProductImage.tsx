import type { Product } from '../../content/site';

interface ProductImageProps {
  product: Product;
  className?: string;
  /** Charge l'image immédiatement (hero) au lieu de la différer. */
  eager?: boolean;
}

/** Photographie réelle du produit (cadrée 3:2), chargée en différé sauf pour l'image du hero. */
export function ProductImage({ product, className = 'h-full w-full', eager = false }: ProductImageProps) {
  return (
    <img
      src={product.image}
      alt={`${product.name} — coloris ${product.colorName}`}
      width={1200}
      height={800}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
      data-product-image={product.id}
    />
  );
}
