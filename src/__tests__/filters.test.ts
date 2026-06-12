import { describe, expect, it } from 'vitest';
import {
  applyColorAdjustments,
  applyFloydSteinbergDither,
  computeSobel,
  sobelAngleToChar,
} from '../engine/filters';
import type { ImageBuffer } from '../engine/types';

function makeSolidBuffer(w: number, h: number, r: number, g: number, b: number): ImageBuffer {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  return { width: w, height: h, data };
}

describe('filters', () => {
  it('applies brightness, contrast, and inversion accurately', () => {
    const gray = makeSolidBuffer(2, 2, 100, 100, 100);

    const brightened = applyColorAdjustments(gray, {
      brightness: 20,
      contrast: 0,
      saturation: 0,
      gamma: 1,
      invert: false,
    });
    expect(brightened.data[0]).toBeGreaterThan(100);

    const inverted = applyColorAdjustments(gray, {
      brightness: 0,
      contrast: 0,
      saturation: 0,
      gamma: 1,
      invert: true,
    });
    expect(inverted.data[0]).toBe(155);
    expect(inverted.data[1]).toBe(155);
    expect(inverted.data[2]).toBe(155);
  });

  it('detects vertical edges with Sobel and maps angles to directional ASCII glyphs', () => {
    // 5x5 image: left half black (0), right half white (255)
    const width = 5;
    const height = 5;
    const lum = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        lum[y * width + x] = x >= 2 ? 255 : 0;
      }
    }

    const { magnitude, angle } = computeSobel(lum, width, height);
    const centerIdx = 2 * width + 2;
    expect(magnitude[centerIdx]).toBeGreaterThan(100);
    // Horizontal gradient -> vertical edge character '|'
    expect(sobelAngleToChar(angle[centerIdx])).toBe('|');
    expect(sobelAngleToChar(Math.PI / 2)).toBe('-');
  });

  it('quantizes mid-gray evenly into alternating 0/255 values via Floyd-Steinberg dithering', () => {
    const width = 8;
    const height = 8;
    const lum = new Float32Array(width * height).fill(128);
    const dithered = applyFloydSteinbergDither(lum, width, height, 2);

    let zeros = 0;
    let maxes = 0;
    for (let i = 0; i < dithered.length; i++) {
      expect(dithered[i] === 0 || dithered[i] === 255).toBe(true);
      if (dithered[i] === 0) zeros++;
      if (dithered[i] === 255) maxes++;
    }
    // Mid-gray should distribute roughly half dark and half bright
    expect(zeros).toBeGreaterThan(16);
    expect(maxes).toBeGreaterThan(16);
  });
});
