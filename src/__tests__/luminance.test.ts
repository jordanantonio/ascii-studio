import { describe, expect, it } from 'vitest';
import {
  applyGamma,
  buildGammaLut,
  clamp,
  computeLuminance,
  computeNormalizedLuminance,
} from '../engine/luminance';

describe('luminance', () => {
  it('clamps values to [min, max]', () => {
    expect(clamp(-10, 0, 255)).toBe(0);
    expect(clamp(300, 0, 255)).toBe(255);
    expect(clamp(128, 0, 255)).toBe(128);
  });

  it('computes Rec.709 perceptual luminance accurately', () => {
    expect(computeLuminance(0, 0, 0, 'rec709')).toBe(0);
    expect(computeLuminance(255, 255, 255, 'rec709')).toBeCloseTo(255, 2);
    // Green dominates perceptual brightness in Rec.709
    const greenLum = computeLuminance(0, 255, 0, 'rec709');
    const redLum = computeLuminance(255, 0, 0, 'rec709');
    const blueLum = computeLuminance(0, 0, 255, 'rec709');
    expect(greenLum).toBeCloseTo(255 * 0.7152, 2);
    expect(redLum).toBeCloseTo(255 * 0.2126, 2);
    expect(blueLum).toBeCloseTo(255 * 0.0722, 2);
    expect(greenLum).toBeGreaterThan(redLum);
    expect(redLum).toBeGreaterThan(blueLum);
  });

  it('computes Rec.601 and average luminance modes', () => {
    expect(computeLuminance(255, 0, 0, 'rec601')).toBeCloseTo(255 * 0.299, 2);
    expect(computeLuminance(255, 0, 0, 'average')).toBeCloseTo(85, 2);
    expect(computeNormalizedLuminance(255, 255, 255, 'average')).toBeCloseTo(1, 5);
  });

  it('applies gamma correction and builds accurate 256-entry LUT', () => {
    // Gamma 1.0 is identity
    expect(applyGamma(128, 1.0)).toBeCloseTo(128, 4);
    // Gamma > 1 brightens midtones
    expect(applyGamma(128, 2.0)).toBeGreaterThan(128);
    // Gamma < 1 darkens midtones
    expect(applyGamma(128, 0.5)).toBeLessThan(128);

    const lut = buildGammaLut(1.8);
    expect(lut).toHaveLength(256);
    expect(lut[0]).toBe(0);
    expect(lut[255]).toBe(255);
    expect(lut[128]).toBe(Math.round(applyGamma(128, 1.8)));
  });
});
