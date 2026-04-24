import type { ImageBuffer } from '../engine/types';

export interface LoadedImage {
  buffer: ImageBuffer;
  name: string;
  objectUrl: string;
  naturalWidth: number;
  naturalHeight: number;
}

const MAX_PROCESSING_DIMENSION = 1280;

/**
 * Decode an image File/Blob into an RGBA ImageBuffer (scaled if larger than MAX_PROCESSING_DIMENSION).
 */
export async function loadImageFromFile(file: File | Blob, name?: string): Promise<LoadedImage> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await decodeImageElement(objectUrl);
    const { width, height } = constrainDimensions(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      MAX_PROCESSING_DIMENSION
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context for image decoding');
    }

    ctx.drawImage(img, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);

    return {
      buffer: {
        width,
        height,
        data: imgData.data,
      },
      name: name ?? (file instanceof File ? file.name : 'pasted-image.png'),
      objectUrl,
      naturalWidth: img.naturalWidth || width,
      naturalHeight: img.naturalHeight || height,
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Safely revoke a previously created blob object URL.
 */
export function revokeMediaUrl(url?: string | null): void {
  if (url && url.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Extract an image File from a ClipboardEvent (Ctrl+V / Cmd+V).
 */
export function extractImageFromClipboard(event: ClipboardEvent): File | null {
  const items = event.clipboardData?.items;
  if (!items) return null;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.type.startsWith('image/')) {
      return item.getAsFile();
    }
  }
  return null;
}

/**
 * Check whether a File is a supported image or video type.
 */
export function classifyMediaFile(file: File): 'image' | 'video' | 'unsupported' {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  const ext = file.name.toLowerCase().split('.').pop() ?? '';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'].includes(ext)) return 'image';
  if (['mp4', 'webm', 'mov', 'ogg', 'm4v'].includes(ext)) return 'video';
  return 'unsupported';
}

function decodeImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image file'));
    img.src = src;
  });
}

function constrainDimensions(
  width: number,
  height: number,
  maxDim: number
): { width: number; height: number } {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  if (safeW <= maxDim && safeH <= maxDim) {
    return { width: safeW, height: safeH };
  }
  const scale = maxDim / Math.max(safeW, safeH);
  return {
    width: Math.max(1, Math.round(safeW * scale)),
    height: Math.max(1, Math.round(safeH * scale)),
  };
}
