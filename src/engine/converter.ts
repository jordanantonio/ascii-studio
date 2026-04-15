import {
  BRAILLE_DOT_BITS,
  encodeBrailleMask,
  mapLuminanceToChar,
  resolveCharsetChars,
} from './charsets';
import { hexToRgb, resolveBackgroundColor, resolveCellColor, rgbToHex } from './colors';
import { preprocessImage, sobelAngleToChar } from './filters';
import { clamp } from './luminance';
import type { AsciiCell, AsciiFrame, ImageBuffer, RenderSettings } from './types';

/**
 * Compute target grid dimensions (cols x rows) preserving the source aspect ratio
 * while compensating for monospace character cell aspect ratio (~0.5).
 */
export function computeGridDimensions(
  sourceWidth: number,
  sourceHeight: number,
  targetCols: number,
  charAspectRatio: number = 0.5
): { cols: number; rows: number } {
  const safeW = Math.max(1, sourceWidth);
  const safeH = Math.max(1, sourceHeight);
  const cols = Math.max(4, Math.min(400, Math.round(targetCols)));
  const safeRatio = clamp(charAspectRatio, 0.25, 1.5);
  const rows = Math.max(2, Math.round((safeH / safeW) * cols * safeRatio));
  return { cols, rows };
}

/**
 * Downsample an RGBA ImageBuffer to target width x height using box-area averaging.
 */
export function downsampleBuffer(
  source: ImageBuffer,
  targetWidth: number,
  targetHeight: number
): ImageBuffer {
  const out = new Uint8ClampedArray(targetWidth * targetHeight * 4);
  const xRatio = source.width / targetWidth;
  const yRatio = source.height / targetHeight;

  for (let ty = 0; ty < targetHeight; ty++) {
    const yStart = Math.floor(ty * yRatio);
    const yEnd = Math.max(yStart + 1, Math.min(source.height, Math.ceil((ty + 1) * yRatio)));

    for (let tx = 0; tx < targetWidth; tx++) {
      const xStart = Math.floor(tx * xRatio);
      const xEnd = Math.max(xStart + 1, Math.min(source.width, Math.ceil((tx + 1) * xRatio)));

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let count = 0;

      for (let sy = yStart; sy < yEnd; sy++) {
        const rowOffset = sy * source.width;
        for (let sx = xStart; sx < xEnd; sx++) {
          const idx = (rowOffset + sx) * 4;
          rSum += source.data[idx];
          gSum += source.data[idx + 1];
          bSum += source.data[idx + 2];
          count++;
        }
      }

      const dstIdx = (ty * targetWidth + tx) * 4;
      if (count > 0) {
        out[dstIdx] = Math.round(rSum / count);
        out[dstIdx + 1] = Math.round(gSum / count);
        out[dstIdx + 2] = Math.round(bSum / count);
        out[dstIdx + 3] = 255;
      }
    }
  }

  return { width: targetWidth, height: targetHeight, data: out };
}

/**
 * Convert an RGBA ImageBuffer into a high-resolution 2x4 Braille AsciiFrame.
 * Each cell samples a 2x4 sub-pixel block and encodes lit dots as a Unicode Braille glyph.
 */
function convertImageToBraille(
  source: ImageBuffer,
  settings: RenderSettings,
  cols: number,
  rows: number
): AsciiFrame {
  const subW = cols * 2;
  const subH = rows * 4;
  const sampled = downsampleBuffer(source, subW, subH);
  const { adjusted, luminance } = preprocessImage(
    sampled,
    settings.filters,
    settings.luminanceMode,
    2
  );

  const parsedMono = hexToRgb(settings.color.foreground);
  const parsedDuoDark = hexToRgb(settings.color.duotoneDark);
  const parsedDuoLight = hexToRgb(settings.color.duotoneLight);
  const background = resolveBackgroundColor(settings.color);

  const cells: AsciiCell[] = new Array(cols * rows);
  const threshold = 128;

  for (let row = 0; row < rows; row++) {
    const baseSubY = row * 4;
    for (let col = 0; col < cols; col++) {
      const baseSubX = col * 2;
      let mask = 0;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let lumSum = 0;

      for (let dy = 0; dy < 4; dy++) {
        const sy = baseSubY + dy;
        const rowOffset = sy * subW;
        for (let dx = 0; dx < 2; dx++) {
          const sx = baseSubX + dx;
          const idx = rowOffset + sx;
          const lum = luminance[idx];
          lumSum += lum;

          if (lum >= threshold) {
            mask |= BRAILLE_DOT_BITS[dy][dx];
          }

          const px = idx * 4;
          rSum += adjusted.data[px];
          gSum += adjusted.data[px + 1];
          bSum += adjusted.data[px + 2];
        }
      }

      const avgR = Math.round(rSum / 8);
      const avgG = Math.round(gSum / 8);
      const avgB = Math.round(bSum / 8);
      const avgLum = lumSum / 8;

      const rgb = resolveCellColor(
        avgR,
        avgG,
        avgB,
        avgLum / 255,
        settings.color,
        parsedMono,
        parsedDuoDark,
        parsedDuoLight
      );

      cells[row * cols + col] = {
        char: encodeBrailleMask(mask),
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
        hex: rgbToHex(rgb.r, rgb.g, rgb.b),
        luminance: avgLum,
      };
    }
  }

  return {
    cols,
    rows,
    cells,
    background,
    sourceWidth: source.width,
    sourceHeight: source.height,
  };
}

/**
 * Convert an RGBA ImageBuffer into a structured AsciiFrame using RenderSettings.
 */
export function convertImageToAscii(
  source: ImageBuffer,
  settings: RenderSettings
): AsciiFrame {
  const { cols, rows } = computeGridDimensions(
    source.width,
    source.height,
    settings.cols,
    settings.charAspectRatio
  );

  if (settings.charset === 'braille' && !settings.filters.edgeDetection) {
    return convertImageToBraille(source, settings, cols, rows);
  }

  const ramp = resolveCharsetChars(settings.charset, settings.customCharset);
  const sampled = downsampleBuffer(source, cols, rows);
  const { adjusted, luminance, sobel } = preprocessImage(
    sampled,
    settings.filters,
    settings.luminanceMode,
    ramp.length
  );

  const parsedMono = hexToRgb(settings.color.foreground);
  const parsedDuoDark = hexToRgb(settings.color.duotoneDark);
  const parsedDuoLight = hexToRgb(settings.color.duotoneLight);
  const background = resolveBackgroundColor(settings.color);

  const cells: AsciiCell[] = new Array(cols * rows);
  const edgeThreshold = clamp(settings.filters.edgeThreshold, 0, 255);

  for (let i = 0; i < cols * rows; i++) {
    const px = i * 4;
    const srcR = adjusted.data[px];
    const srcG = adjusted.data[px + 1];
    const srcB = adjusted.data[px + 2];
    const lum = luminance[i];

    let char: string;
    let effectiveLum = lum;

    if (sobel) {
      const mag = sobel.magnitude[i];
      if (mag >= edgeThreshold) {
        char = sobelAngleToChar(sobel.angle[i]);
        effectiveLum = mag;
      } else {
        char = ' ';
        effectiveLum = 0;
      }
    } else {
      char = mapLuminanceToChar(lum, ramp);
    }

    const rgb = resolveCellColor(
      srcR,
      srcG,
      srcB,
      effectiveLum / 255,
      settings.color,
      parsedMono,
      parsedDuoDark,
      parsedDuoLight
    );

    cells[i] = {
      char,
      r: rgb.r,
      g: rgb.g,
      b: rgb.b,
      hex: rgbToHex(rgb.r, rgb.g, rgb.b),
      luminance: effectiveLum,
    };
  }

  return {
    cols,
    rows,
    cells,
    background,
    sourceWidth: source.width,
    sourceHeight: source.height,
  };
}
