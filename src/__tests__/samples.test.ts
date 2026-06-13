import { describe, expect, it } from 'vitest';
import {
  classifyMediaFile,
  generateGeometricTorus,
  generateGradientSphere,
  generatePlasmaWave,
  generateSampleFrame,
} from '../media';

describe('procedural media samples', () => {
  it('generates valid RGBA buffers for sphere, torus, and plasma samples', () => {
    const sphere = generateGradientSphere(64, 40, 0);
    const torus = generateGeometricTorus(64, 40, 0.5);
    const plasma = generatePlasmaWave(64, 40, 1.0);

    for (const buf of [sphere, torus, plasma]) {
      expect(buf.width).toBe(64);
      expect(buf.height).toBe(40);
      expect(buf.data).toHaveLength(64 * 40 * 4);
      // Alpha channel should be opaque
      expect(buf.data[3]).toBe(255);
    }
  });

  it('produces animated variation over time via generateSampleFrame', () => {
    const t0 = generateSampleFrame('plasma', 32, 20, 0);
    const t1 = generateSampleFrame('plasma', 32, 20, 2.0);
    let diffs = 0;
    for (let i = 0; i < t0.data.length; i += 4) {
      if (t0.data[i] !== t1.data[i]) diffs++;
    }
    expect(diffs).toBeGreaterThan(100);
  });

  it('classifies image, video, and unsupported files properly', () => {
    const png = new File([''], 'photo.png', { type: 'image/png' });
    const mp4 = new File([''], 'clip.mp4', { type: 'video/mp4' });
    const pdf = new File([''], 'doc.pdf', { type: 'application/pdf' });

    expect(classifyMediaFile(png)).toBe('image');
    expect(classifyMediaFile(mp4)).toBe('video');
    expect(classifyMediaFile(pdf)).toBe('unsupported');
  });
});
