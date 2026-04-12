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

/**
 * Apply gamma correction to a [0, 255] luminance value.
 * Gamma > 1 brightens midtones; gamma < 1 darkens midtones.
 */
export function applyGamma(luminance: number, gamma: number): number {
  const safeGamma = clamp(gamma, 0.1, 5.0);
  const normalized = clamp(luminance, 0, 255) / 255;
  return clamp(Math.pow(normalized, 1 / safeGamma) * 255, 0, 255);
}

/**
 * Build a 256-entry lookup table for fast per-pixel gamma tone mapping.
 */
export function buildGammaLut(gamma: number): Uint8Array {
  const lut = new Uint8Array(256);
  const safeGamma = clamp(gamma, 0.1, 5.0);
  const invGamma = 1 / safeGamma;
  for (let i = 0; i < 256; i++) {
    lut[i] = Math.round(clamp(Math.pow(i / 255, invGamma) * 255, 0, 255));
  }
  return lut;
}

