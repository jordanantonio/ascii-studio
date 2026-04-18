import type { ImageBuffer } from '../engine/types';

export type SampleId = 'sphere' | 'torus' | 'plasma';

export interface SampleDefinition {
  id: SampleId;
  name: string;
  description: string;
  animated: boolean;
}

export const BUILTIN_SAMPLES: SampleDefinition[] = [
  {
    id: 'sphere',
    name: 'Gradient Sphere',
    description: 'Ray-shaded iridescent 3D sphere with orbiting light',
    animated: true,
  },
  {
    id: 'torus',
    name: 'Geometric Torus',
    description: 'Rotating 3D shaded torus with crisp geometric contours',
    animated: true,
  },
  {
    id: 'plasma',
    name: 'Plasma Wave',
    description: 'Interference wave shader with vibrant neon gradients',
    animated: true,
  },
];

/**
 * Generate a 3D ray-shaded iridescent sphere with orbiting directional light.
 */
export function generateGradientSphere(
  width: number = 320,
  height: number = 200,
  time: number = 0
): ImageBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  const aspect = width / height;

  // Orbiting light direction
  const lx = Math.cos(time * 0.9) * 0.75;
  const ly = Math.sin(time * 0.6) * 0.45 - 0.35;
  const lz = 0.72;
  const lLen = Math.hypot(lx, ly, lz);
  const nlx = lx / lLen;
  const nly = ly / lLen;
  const nlz = lz / lLen;

  const radius = 0.78;

  for (let y = 0; y < height; y++) {
    const ny = (y / height) * 2 - 1;
    for (let x = 0; x < width; x++) {
      const nx = ((x / width) * 2 - 1) * aspect;
      const distSq = nx * nx + ny * ny;
      const idx = (y * width + x) * 4;

      if (distSq <= radius * radius) {
        const nz = Math.sqrt(radius * radius - distSq);
        const rx = nx / radius;
        const ry = ny / radius;
        const rz = nz / radius;

        const diff = Math.max(0, rx * nlx + ry * nly + rz * nlz);
        // Half-vector specular
        const hx = nlx;
        const hy = nly;
        const hz = nlz + 1;
        const hLen = Math.hypot(hx, hy, hz);
        const spec = Math.pow(Math.max(0, (rx * hx + ry * hy + rz * hz) / hLen), 24);
        // Rim light
        const rim = Math.pow(1 - Math.max(0, rz), 3) * 0.55;

        const baseR = 48 + (rx * 0.5 + 0.5) * 145;
        const baseG = 110 + (1 - (ry * 0.5 + 0.5)) * 115;
        const baseB = 205 + rz * 45;

        const shade = 0.14 + diff * 0.86;
        data[idx] = Math.min(255, Math.round(baseR * shade + spec * 240 + rim * 90));
        data[idx + 1] = Math.min(255, Math.round(baseG * shade + spec * 245 + rim * 210));
        data[idx + 2] = Math.min(255, Math.round(baseB * shade + spec * 255 + rim * 255));
        data[idx + 3] = 255;
      } else {
        // Subtle radial ambient studio backdrop
        const bgGlow = Math.max(0, 1 - Math.sqrt(distSq) * 0.55);
        data[idx] = Math.round(10 + bgGlow * 18);
        data[idx + 1] = Math.round(14 + bgGlow * 28);
        data[idx + 2] = Math.round(24 + bgGlow * 48);
        data[idx + 3] = 255;
      }
    }
  }

  return { width, height, data };
}
