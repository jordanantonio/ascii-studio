import { renderAsciiToCanvas, type CanvasRenderOptions } from '../engine/canvasRenderer';
import type { AsciiFrame } from '../engine/types';

export interface PngExportOptions extends Omit<CanvasRenderOptions, 'dpr'> {
  scale?: number;
}

/**
 * Render an AsciiFrame to an offscreen high-DPI canvas and return a PNG Blob.
 */
export async function frameToPngBlob(
  frame: AsciiFrame,
  options: PngExportOptions
): Promise<Blob> {
  const scale = Math.max(1, Math.min(4, options.scale ?? 2));
  const canvas = document.createElement('canvas');

  renderAsciiToCanvas(canvas, frame, {
    ...options,
    dpr: scale,
    padding: options.padding ?? 20,
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode PNG image from ASCII canvas'));
        }
      },
      'image/png',
      1.0
    );
  });
}
