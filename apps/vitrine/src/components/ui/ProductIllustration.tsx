import { illustrationRegistry } from '../../illustrations';
import type { Product } from '../../content/site';

interface ProductIllustrationProps {
  product: Product;
  className?: string;
}

/** Rend l'illustration SVG du produit, colorée par son coloris. */
export function ProductIllustration({ product, className = 'h-full w-full' }: ProductIllustrationProps) {
  const Illustration = illustrationRegistry[product.illustration];
  return (
    <span className={className} data-illustration={product.illustration}>
      <Illustration color={product.colorHex} title={`${product.name} — coloris ${product.colorName}`} />
    </span>
  );
}
