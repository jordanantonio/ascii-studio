import { describe, expect, it } from 'vitest';
import { computeGridDimensions, convertImageToAscii } from '../engine/converter';
import { DEFAULT_RENDER_SETTINGS } from '../engine/defaults';
import type { ImageBuffer } from '../engine/types';

function makeGradientBuffer(w: number, h: number): ImageBuffer {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const val = Math.round((x / Math.max(1, w - 1)) * 255);
      const idx = (y * w + x) * 4;
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  return { width: w, height: h, data };
}

describe('converter', () => {
  it('computes aspect-ratio-compensated grid dimensions', () => {
    const { cols, rows } = computeGridDimensions(800, 400, 100, 0.5);
    expect(cols).toBe(100);
    // 400/800 * 100 * 0.5 = 25
    expect(rows).toBe(25);
  });

  it('converts a horizontal gradient into monotonically denser ASCII glyphs', () => {
    const buf = makeGradientBuffer(64, 32);
    const frame = convertImageToAscii(buf, {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 16,
      charAspectRatio: 0.5,
      charset: 'standard',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        brightness: 0,
        contrast: 0,
        saturation: 0,
        gamma: 1,
      },
    });

    expect(frame.cols).toBe(16);
    expect(frame.rows).toBe(4);
    expect(frame.cells).toHaveLength(16 * 4);

    // Leftmost cell should be darkest (' '), rightmost cell brightest ('@')
    expect(frame.cells[0].char).toBe(' ');
    expect(frame.cells[15].char).toBe('@');
  });

  it('renders 2x4 Unicode Braille glyphs in braille mode', () => {
    const buf = makeGradientBuffer(64, 32);
    const frame = convertImageToAscii(buf, {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 16,
      charAspectRatio: 0.5,
      charset: 'braille',
    });

    expect(frame.cols).toBe(16);
    expect(frame.cells[0].char.charCodeAt(0)).toBeGreaterThanOrEqual(0x2800);
    expect(frame.cells[0].char.charCodeAt(0)).toBeLessThanOrEqual(0x28ff);
    expect(frame.cells[15].char).toBe('⣿');
  });
});
