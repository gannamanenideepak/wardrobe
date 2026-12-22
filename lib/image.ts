/** Client-side image helpers: compression, palette detection and a gentle cut-out. */

export function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('That image could not be read.'));
    image.src = source;
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

/** Shrinks a photo before it ever reaches IndexedDB. */
export async function compressImage(file: File, maxSize = 1100, quality = 0.82): Promise<string> {
  const dataUrl = await fileToDataUrl(file);
  const image = await loadImage(dataUrl);
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) return dataUrl;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const isPng = file.type === 'image/png';
  return canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', quality);
}

const toHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0')).join('')}`;

/** Buckets colours into a coarse palette and returns the most common ones. */
export async function dominantColours(source: string, count = 3): Promise<string[]> {
  const image = await loadImage(source);
  const canvas = document.createElement('canvas');
  const size = 96;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) return [];
  context.drawImage(image, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 120) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const key = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }
  return [...buckets.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, count)
    .map((bucket) => toHex(bucket.r / bucket.count, bucket.g / bucket.count, bucket.b / bucket.count));
}

/**
 * Soft cut-out: removes pixels close to the photo's corner colour and feathers the edge.
 * Deliberately simple and fully offline — no model downloads, no licence surprises.
 * The UI always offers "keep the original photo" as well.
 */
export async function softCutout(source: string, tolerance = 46): Promise<string> {
  const image = await loadImage(source);
  const canvas = document.createElement('canvas');
  const maxEdge = 900;
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return source;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const frame = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = frame;

  const corners = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    ((height - 1) * width + (width - 1)) * 4,
  ];
  const background = corners.reduce(
    (acc, index) => ({ r: acc.r + data[index] / 4, g: acc.g + data[index + 1] / 4, b: acc.b + data[index + 2] / 4 }),
    { r: 0, g: 0, b: 0 },
  );

  for (let i = 0; i < data.length; i += 4) {
    const distance = Math.hypot(data[i] - background.r, data[i + 1] - background.g, data[i + 2] - background.b);
    if (distance < tolerance) {
      data[i + 3] = 0;
    } else if (distance < tolerance * 1.6) {
      data[i + 3] = Math.round(((distance - tolerance) / (tolerance * 0.6)) * 255);
    }
  }
  context.putImageData(frame, 0, 0);
  return canvas.toDataURL('image/png');
}

/** Small ASCII frame generator used by the upload loading state. */
export function asciiFrames(word = 'ALMIRAH'): string[] {
  const chars = ['·', ':', '-', '=', '+', '*', '#', '%', '@'];
  return Array.from({ length: 8 }, (_, step) => {
    return Array.from({ length: word.length }, (_, index) => {
      const energy = (Math.sin((step + index) * 0.9) + 1) / 2;
      return chars[Math.min(chars.length - 1, Math.floor(energy * chars.length))];
    }).join(' ');
  });
}
