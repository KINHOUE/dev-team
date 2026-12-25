/**
 * Prépare une photo d'article côté navigateur : recadrage centré 3:2 puis
 * redimensionnement 900×600 en JPEG (~80–200 Ko) — même cadrage que les photos
 * existantes du catalogue (1200×800, ratio 3:2).
 */
export async function fileToProductPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Fichier image requis (JPEG, PNG ou WebP).');
  if (file.size > 12 * 1024 * 1024) throw new Error('Image trop lourde (12 Mo max).');

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Image illisible. Essayez un autre fichier.');
  }

  const targetRatio = 3 / 2;
  const targetWidth = 900;
  const targetHeight = 600;
  const sourceRatio = bitmap.width / bitmap.height;
  let sx = 0;
  let sy = 0;
  let sw = bitmap.width;
  let sh = bitmap.height;
  if (sourceRatio > targetRatio) {
    sw = Math.round(bitmap.height * targetRatio);
    sx = Math.round((bitmap.width - sw) / 2);
  } else {
    sh = Math.round(bitmap.width / targetRatio);
    sy = Math.round((bitmap.height - sh) / 2);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas indisponible dans ce navigateur.');
  context.fillStyle = '#12141F';
  context.fillRect(0, 0, targetWidth, targetHeight);
  context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
  bitmap.close?.();

  return canvas.toDataURL('image/jpeg', 0.82);
}
