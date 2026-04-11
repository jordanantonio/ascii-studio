import type { LuminanceMode } from './types';

/**
 * Clamp a numeric value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Compute raw luminance in the [0, 255] range from RGB components.
 * - rec709: HDTV perceptual weights (0.2126 R + 0.7152 G + 0.0722 B)
 * - rec601: SDTV perceptual weights (0.299 R + 0.587 G + 0.114 B)
 * - average: unweighted arithmetic mean ((R + G + B) / 3)
 */
export function computeLuminance(
  r: number,
  g: number,
  b: number,
  mode: LuminanceMode = 'rec709'
): number {
  let y: number;
  switch (mode) {
    case 'rec601':
      y = 0.299 * r + 0.587 * g + 0.114 * b;
      break;
    case 'average':
      y = (r + g + b) / 3;
      break;
    case 'rec709':
    default:
      y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      break;
  }
  return clamp(y, 0, 255);
}

/**
 * Compute normalized luminance in [0, 1].
 */
export function computeNormalizedLuminance(
  r: number,
  g: number,
  b: number,
  mode: LuminanceMode = 'rec709'
): number {
  return computeLuminance(r, g, b, mode) / 255;
}
