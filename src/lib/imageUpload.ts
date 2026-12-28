/**
 * Compress an image file from device into a crisp JPEG data URL guaranteed to stay
 * safely below Firestore's 240,000-character rule limit (well under 1 MiB doc cap).
 */
export async function compressImageFileToDataUrl(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; maxChars?: number } = {}
): Promise<string> {
  const maxWidth = options.maxWidth ?? 960;
  const maxHeight = options.maxHeight ?? 720;
  const maxChars = options.maxChars ?? 215000;

  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, atau WebP).');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Ukuran file maksimal 12 MB sebelum dikompresi.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Format gambar tidak dapat dimuat.'));
    image.src = dataUrl;
  });

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  const scale = Math.min(1, maxWidth / width, maxHeight / height);
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser tidak mendukung kompresi gambar.');
  }

  let quality = 0.8;
  let currentWidth = width;
  let currentHeight = height;

  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = currentWidth;
    canvas.height = currentHeight;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, currentWidth, currentHeight);
    ctx.drawImage(img, 0, 0, currentWidth, currentHeight);

    const out = canvas.toDataURL('image/jpeg', quality);
    if (out.length <= maxChars) {
      return out;
    }

    if (quality > 0.45) {
      quality -= 0.12;
    } else {
      currentWidth = Math.max(160, Math.round(currentWidth * 0.8));
      currentHeight = Math.max(120, Math.round(currentHeight * 0.8));
      quality = 0.65;
    }
  }

  throw new Error('Gambar masih terlalu besar setelah dikompresi. Gunakan foto beresolusi lebih kecil.');
}
