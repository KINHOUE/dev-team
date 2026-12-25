import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Button, Dialog, Input, Select, cx } from '@dev-team/design-system';
import { categories, categorySizeRange, type CategoryId, type Product, type ShoeSize } from '../content/site';
import { adminApi, errorMessage, AdminApiError, type ProductPayload } from './api';
import { fileToProductPhoto } from './imageResize';

interface ProductFormDialogProps {
  open: boolean;
  /** Article à modifier, ou null pour une création. */
  product: Product | null;
  /** Photos déjà disponibles dans public/images/products (chemins /images/products/*.jpg). */
  catalogImages: string[];
  onClose: () => void;
  onSaved: (product: Product, created: boolean) => void;
}

function rangeSizes(category: CategoryId, previous: ShoeSize[] = []): ShoeSize[] {
  const { min, max } = categorySizeRange[category];
  const previousFlags = new Map(previous.map((entry) => [entry.size, entry.inStock]));
  const sizes: ShoeSize[] = [];
  for (let size = min; size <= max; size += 1) sizes.push({ size, inStock: previousFlags.get(size) ?? true });
  return sizes;
}

const PHOTO_CATALOG_LABEL = (path: string) =>
  path
    .replace('/images/products/', '')
    .replace('.jpg', '')
    .replace(/-/g, ' ');

/** Formulaire d'article (création / modification) dans une Dialog du design system. */
export function ProductFormDialog({ open, product, catalogImages, onClose, onSaved }: ProductFormDialogProps) {
  const isEdit = product !== null;
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('homme');
  const [price, setPrice] = useState('');
  const [colorName, setColorName] = useState('');
  const [colorHex, setColorHex] = useState('#7A4A2B');
  const [badge, setBadge] = useState('');
  const [sizes, setSizes] = useState<ShoeSize[]>(() => rangeSizes('homme'));
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Réinitialise le formulaire à chaque ouverture.
  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setGeneralError(null);
    setSubmitting(false);
    if (product) {
      setName(product.name);
      setCategory(product.category);
      setPrice(String(product.priceFCFA));
      setColorName(product.colorName);
      setColorHex(product.colorHex);
      setBadge(product.badge ?? '');
      setSizes(product.sizes.length > 0 ? product.sizes : rangeSizes(product.category));
      const uploaded = product.image.startsWith('/api/image/');
      setImagePath(uploaded ? null : product.image);
      setPhotoDataUrl(null);
      setPreview(product.image);
    } else {
      setName('');
      setCategory('homme');
      setPrice('');
      setColorName('');
      setColorHex('#7A4A2B');
      setBadge('');
      setSizes(rangeSizes('homme'));
      setImagePath(null);
      setPhotoDataUrl(null);
      setPreview(null);
    }
  }, [open, product]);

  const inStockCount = useMemo(() => sizes.filter((entry) => entry.inStock).length, [sizes]);

  function onCategoryChange(next: CategoryId) {
    setCategory(next);
    setSizes((current) => rangeSizes(next, next === category ? current : []));
  }

  function toggleSize(size: number) {
    setSizes((current) => current.map((entry) => (entry.size === size ? { ...entry, inStock: !entry.inStock } : entry)));
  }

  function chooseCatalogPhoto(path: string) {
    if (!path) return;
    setImagePath(path);
    setPhotoDataUrl(null);
    setPreview(path);
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setGeneralError(null);
      const dataUrl = await fileToProductPhoto(file);
      setPhotoDataUrl(dataUrl);
      setImagePath(null);
      setPreview(dataUrl);
    } catch (error) {
      setGeneralError(error instanceof Error ? error.message : 'Image illisible.');
    }
  }

  async function onSubmit() {
    const errors: Record<string, string[]> = {};
    if (name.trim().length < 2) errors.name = ['Nom trop court (2 caractères minimum)'];
    if (!/^\d+$/.test(price.trim()) || Number(price) < 500) errors.priceFCFA = ['Prix invalide (entier ≥ 500 FCFA)'];
    if (colorName.trim().length < 2) errors.colorName = ['Indiquez le coloris (ex. Cognac)'];
    if (!photoDataUrl && !imagePath && !(isEdit && product.image.startsWith('/api/image/'))) {
      errors.image = ['Téléversez une photo ou choisissez une photo du catalogue'];
    }
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload: ProductPayload = {
      name: name.trim(),
      category,
      colorName: colorName.trim(),
      colorHex,
      priceFCFA: Number(price),
      badge,
      sizes,
    };
    if (photoDataUrl) payload.photoDataUrl = photoDataUrl;
    else if (imagePath) payload.image = imagePath;

    setSubmitting(true);
    setFieldErrors({});
    setGeneralError(null);
    try {
      const saved = isEdit ? await adminApi.updateProduct(product.id, payload) : await adminApi.createProduct(payload);
      if (!saved) throw new Error('Réponse inattendue du serveur.');
      onSaved(saved, !isEdit);
    } catch (error) {
      if (error instanceof AdminApiError && error.details) setFieldErrors(error.details);
      setGeneralError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  const fieldError = (key: string) => fieldErrors[key]?.[0];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? `Modifier « ${product?.name} »` : 'Ajouter un article'}
      description="Les informations saisies alimentent directement le catalogue public."
      size="lg"
      closeOnBackdrop={!submitting}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Annuler
          </Button>
          <Button onClick={() => void onSubmit()} disabled={submitting} className="min-w-[9.5rem] font-semibold">
            {submitting ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Ajouter l’article'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {generalError ? (
          <p role="alert" className="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-xs text-danger">
            {generalError}
          </p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            id="product-name"
            label="Nom du modèle"
            placeholder="Ex. Sneaker Cocody"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={fieldError('name')}
            maxLength={60}
          />
          <Select
            id="product-category"
            label="Catégorie"
            options={categories.map((entry) => ({ value: entry.id, label: entry.label }))}
            value={category}
            onChange={(event) => onCategoryChange(event.target.value as CategoryId)}
            error={fieldError('category')}
          />
          <Input
            id="product-price"
            label="Prix (FCFA)"
            inputMode="numeric"
            placeholder="28000"
            value={price}
            onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ''))}
            error={fieldError('priceFCFA')}
          />
          <Select
            id="product-badge"
            label="Badge"
            options={[
              { value: '', label: 'Aucun' },
              { value: 'Nouveauté', label: 'Nouveauté' },
              { value: 'Rupture', label: 'Rupture' },
            ]}
            value={badge}
            onChange={(event) => setBadge(event.target.value)}
            error={fieldError('badge')}
          />
          <Input
            id="product-color-name"
            label="Coloris"
            placeholder="Ex. Cognac"
            value={colorName}
            onChange={(event) => setColorName(event.target.value)}
            error={fieldError('colorName')}
            maxLength={30}
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="product-color-hex" className="text-sm font-medium text-text">
              Couleur
            </label>
            <div className="flex h-10 items-center gap-2">
              <input
                id="product-color-hex"
                type="color"
                value={colorHex}
                onChange={(event) => setColorHex(event.target.value)}
                className="h-10 w-14 cursor-pointer rounded-md border border-border-strong bg-surface p-1"
              />
              <span className="font-mono text-xs uppercase text-text-muted">{colorHex}</span>
            </div>
            {fieldError('colorHex') ? <p className="text-xs text-danger">{fieldError('colorHex')}</p> : null}
          </div>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm font-medium text-text">Photo de l’article</legend>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex h-28 w-[168px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-raised">
              {preview ? (
                <img src={preview} alt="Aperçu de la photo de l’article" className="h-full w-full object-cover" />
              ) : (
                <span className="px-2 text-center text-[11px] text-text-muted">Aucune photo</span>
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                  Téléverser une photo
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => void onFileChange(event)}
                />
                <span className="self-center text-[11px] text-text-muted">JPEG/PNG/WebP, recadrée en 3:2</span>
              </div>
              <Select
                id="product-photo-existing"
                label="ou choisir une photo du catalogue"
                options={[
                  { value: '', label: '— Aucune —' },
                  ...catalogImages.map((path) => ({ value: path, label: PHOTO_CATALOG_LABEL(path) })),
                ]}
                value={imagePath ?? ''}
                onChange={(event) => chooseCatalogPhoto(event.target.value)}
              />
            </div>
          </div>
          {fieldError('image') ? <p className="text-xs text-danger">{fieldError('image')}</p> : null}
          {fieldError('photoDataUrl') ? <p className="text-xs text-danger">{fieldError('photoDataUrl')}</p> : null}
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className="flex w-full items-center justify-between gap-2 text-sm font-medium text-text">
            <span>Pointures disponibles</span>
            <span className="text-[11px] font-normal text-text-muted">
              {inStockCount}/{sizes.length} en stock — cliquez pour mettre une pointure en rupture
            </span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((entry) => (
              <button
                key={entry.size}
                type="button"
                aria-pressed={entry.inStock}
                aria-label={`Pointure ${entry.size} — ${entry.inStock ? 'en stock' : 'en rupture'}`}
                onClick={() => toggleSize(entry.size)}
                className={cx(
                  'h-9 min-w-[2.75rem] rounded-md border text-sm font-semibold tabular-nums transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
                  entry.inStock
                    ? 'border-accent bg-accent text-accent-contrast hover:bg-accent-hover'
                    : 'border-border bg-surface text-text-muted line-through hover:border-border-strong',
                )}
              >
                {entry.size}
              </button>
            ))}
          </div>
          {fieldError('sizes') ? <p className="text-xs text-danger">{fieldError('sizes')}</p> : null}
        </fieldset>
      </div>
    </Dialog>
  );
}
