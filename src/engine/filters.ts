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

export interface SobelResult {
  magnitude: Float32Array;
  angle: Float32Array;
}

/**
 * Compute 3x3 Sobel gradient magnitude and direction (radians) over a luminance map.
 */
export function computeSobel(
  luminance: Float32Array,
  width: number,
  height: number
): SobelResult {
  const magnitude = new Float32Array(width * height);
  const angle = new Float32Array(width * height);

  if (width < 3 || height < 3) {
    return { magnitude, angle };
  }

  for (let y = 1; y < height - 1; y++) {
    const rowUp = (y - 1) * width;
    const rowMid = y * width;
    const rowDown = (y + 1) * width;

    for (let x = 1; x < width - 1; x++) {
      const tl = luminance[rowUp + x - 1];
      const tc = luminance[rowUp + x];
      const tr = luminance[rowUp + x + 1];
      const ml = luminance[rowMid + x - 1];
      const mr = luminance[rowMid + x + 1];
      const bl = luminance[rowDown + x - 1];
      const bc = luminance[rowDown + x];
      const br = luminance[rowDown + x + 1];

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;

      const idx = rowMid + x;
      magnitude[idx] = clamp(Math.sqrt(gx * gx + gy * gy) * 0.5, 0, 255);
      angle[idx] = Math.atan2(gy, gx);
    }
  }

  return { magnitude, angle };
}

/**
 * Map a Sobel gradient angle (in radians) to a directional ASCII edge glyph.
 * Note: the edge runs perpendicular to the gradient direction.
 */
export function sobelAngleToChar(angleRad: number): string {
  // Normalize angle to [0, PI)
  let deg = ((angleRad * 180) / Math.PI + 180) % 180;
  if (deg < 0) deg += 180;

  if (deg < 22.5 || deg >= 157.5) {
    return '|'; // horizontal gradient -> vertical edge
  }
  if (deg < 67.5) {
    return '/';
  }
  if (deg < 112.5) {
    return '-'; // vertical gradient -> horizontal edge
  }
  return '\\';
}

/**
 * Apply Floyd-Steinberg error-diffusion dithering to a luminance map
 * quantized to `levels` discrete steps (e.g., character ramp length or 2 for Braille).
 */
export function applyFloydSteinbergDither(
  luminance: Float32Array,
  width: number,
  height: number,
  levels: number = 2
): Float32Array {
  const out = new Float32Array(luminance);
  const safeLevels = Math.max(2, Math.floor(levels));
  const step = 255 / (safeLevels - 1);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x;
      const oldVal = clamp(out[idx], 0, 255);
      const newVal = Math.round(oldVal / step) * step;
      out[idx] = newVal;

      const error = oldVal - newVal;
      if (x + 1 < width) {
        out[idx + 1] += error * (7 / 16);
      }
      if (y + 1 < height) {
        const nextRow = (y + 1) * width;
        if (x > 0) {
          out[nextRow + x - 1] += error * (3 / 16);
        }
        out[nextRow + x] += error * (5 / 16);
        if (x + 1 < width) {
          out[nextRow + x + 1] += error * (1 / 16);
        }
      }
    }
  }

  return out;
}

export interface PreprocessedGrid {
  adjusted: ImageBuffer;
  luminance: Float32Array;
  sobel?: SobelResult;
}

/**
 * Run the full image preprocessing pipeline:
 * 1. Color adjustments (brightness, contrast, saturation, gamma, invert)
 * 2. Luminance extraction
 * 3. Optional Sobel edge detection
 * 4. Optional Floyd-Steinberg dithering
 */
export function preprocessImage(
  source: ImageBuffer,
  filters: FilterSettings,
  luminanceMode: LuminanceMode,
  quantizationLevels: number
): PreprocessedGrid {
  const adjusted = applyColorAdjustments(source, filters);
  let luminance = extractLuminanceMap(adjusted, luminanceMode);

  let sobel: SobelResult | undefined;
  if (filters.edgeDetection) {
    sobel = computeSobel(luminance, adjusted.width, adjusted.height);
  }

  if (filters.dithering && !filters.edgeDetection) {
    luminance = applyFloydSteinbergDither(
      luminance,
      adjusted.width,
      adjusted.height,
      quantizationLevels
    );
  }

  return { adjusted, luminance, sobel };
}



