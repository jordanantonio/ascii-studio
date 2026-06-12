import { describe, expect, it } from 'vitest';
import {
  hexToRgb,
  lerpRgb,
  resolveBackgroundColor,
  resolveCellColor,
  rgbToHex,
} from '../engine/colors';
import type { ColorSettings } from '../engine/types';

const BASE_COLOR: ColorSettings = {
  mode: 'truecolor',
  foreground: '#22d3ee',
  background: '#090a0d',
  duotoneDark: '#000000',
  duotoneLight: '#ffffff',
};

describe('colors', () => {
  it('converts between hex and RGB cleanly', () => {
    expect(hexToRgb('#22d3ee')).toEqual({ r: 34, g: 211, b: 238 });
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(rgbToHex(34, 211, 238)).toBe('#22d3ee');
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
  });

  it('interpolates RGB linearly with lerpRgb', () => {
    expect(lerpRgb({ r: 0, g: 0, b: 0 }, { r: 200, g: 100, b: 50 }, 0.5)).toEqual({
      r: 100,
      g: 50,
      b: 25,
    });
  });

  it('resolves truecolor, monochrome, duotone, matrix, amber, and cyberpunk palettes', () => {
    expect(resolveCellColor(12, 34, 56, 0.5, BASE_COLOR)).toEqual({ r: 12, g: 34, b: 56 });

    expect(
      resolveCellColor(0, 0, 0, 0.5, { ...BASE_COLOR, mode: 'monochrome', foreground: '#ff0088' })
    ).toEqual({ r: 255, g: 0, b: 136 });

    expect(
      resolveCellColor(0, 0, 0, 0.5, { ...BASE_COLOR, mode: 'duotone' })
    ).toEqual({ r: 128, g: 128, b: 128 });

    const matrixBright = resolveCellColor(0, 0, 0, 1, { ...BASE_COLOR, mode: 'matrix' });
    expect(matrixBright.g).toBeGreaterThan(matrixBright.r);
    expect(matrixBright.g).toBeGreaterThan(matrixBright.b);

    const amberBright = resolveCellColor(0, 0, 0, 1, { ...BASE_COLOR, mode: 'amber' });
    expect(amberBright.r).toBeGreaterThan(amberBright.b);

    const cyberHi = resolveCellColor(0, 0, 0, 1, { ...BASE_COLOR, mode: 'cyberpunk' });
    expect(cyberHi.b).toBe(255);
  });

  it('validates custom backgrounds and falls back to palette defaults', () => {
    expect(resolveBackgroundColor({ ...BASE_COLOR, background: '#112233' })).toBe('#112233');
    expect(resolveBackgroundColor({ ...BASE_COLOR, mode: 'matrix', background: 'invalid' })).toBe(
      '#020904'
    );
  });
});
