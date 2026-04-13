import { buildGammaLut, clamp, computeLuminance } from './luminance';
import type { FilterSettings, ImageBuffer, LuminanceMode } from './types';

/**
 * Apply brightness (-100..100), contrast (-100..100), saturation (-100..100),
 * gamma (0.2..3.0), and inversion to an RGBA pixel buffer, returning a new buffer.
 */
export function applyColorAdjustments(
  source: ImageBuffer,
  settings: Pick<FilterSettings, 'brightness' | 'contrast' | 'saturation' | 'gamma' | 'invert'>
): ImageBuffer {
  const { width, height, data } = source;
  const out = new Uint8ClampedArray(data.length);

  const brightnessOffset = (clamp(settings.brightness, -100, 100) / 100) * 255;
  const contrastVal = clamp(settings.contrast, -100, 100) * 2.55;
  const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
  const satFactor = 1 + clamp(settings.saturation, -100, 100) / 100;
  const useGamma = Math.abs(settings.gamma - 1) > 0.001;
  const gammaLut = useGamma ? buildGammaLut(settings.gamma) : null;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    const a = data[i + 3];

    // Brightness
    r += brightnessOffset;
    g += brightnessOffset;
    b += brightnessOffset;

    // Contrast
    r = contrastFactor * (r - 128) + 128;
    g = contrastFactor * (g - 128) + 128;
    b = contrastFactor * (b - 128) + 128;

    // Saturation
    if (Math.abs(satFactor - 1) > 0.001) {
      const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = gray + (r - gray) * satFactor;
      g = gray + (g - gray) * satFactor;
      b = gray + (b - gray) * satFactor;
    }

    r = clamp(Math.round(r), 0, 255);
    g = clamp(Math.round(g), 0, 255);
    b = clamp(Math.round(b), 0, 255);

    // Gamma
    if (gammaLut) {
      r = gammaLut[r];
      g = gammaLut[g];
      b = gammaLut[b];
    }

    // Inversion
    if (settings.invert) {
      r = 255 - r;
      g = 255 - g;
      b = 255 - b;
    }

    out[i] = r;
    out[i + 1] = g;
    out[i + 2] = b;
    out[i + 3] = a;
  }

  return { width, height, data: out };
}

/**
 * Extract a single-channel Float32Array luminance map from an RGBA ImageBuffer.
 */
export function extractLuminanceMap(
  buffer: ImageBuffer,
  mode: LuminanceMode = 'rec709'
): Float32Array {
  const { width, height, data } = buffer;
  const lum = new Float32Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    lum[p] = computeLuminance(data[i], data[i + 1], data[i + 2], mode);
  }
  return lum;
}
