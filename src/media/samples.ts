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

/**
 * Generate a rotating 3D geometric torus with z-buffer shading.
 */
export function generateGeometricTorus(
  width: number = 320,
  height: number = 200,
  time: number = 0
): ImageBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  const zBuf = new Float32Array(width * height).fill(-Infinity);

  // Dark gradient background
  for (let y = 0; y < height; y++) {
    const grad = y / height;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      data[idx] = Math.round(8 + grad * 10);
      data[idx + 1] = Math.round(10 + grad * 12);
      data[idx + 2] = Math.round(18 + grad * 22);
      data[idx + 3] = 255;
    }
  }

  const R1 = 0.9; // tube radius
  const R2 = 2.0; // major radius
  const K2 = 5.2;
  const K1 = Math.min(width, height) * K2 * 0.28;

  const A = time * 0.9 + 0.6;
  const B = time * 0.55 + 0.3;
  const cosA = Math.cos(A);
  const sinA = Math.sin(A);
  const cosB = Math.cos(B);
  const sinB = Math.sin(B);

  const cx = width * 0.5;
  const cy = height * 0.5;

  const thetaSteps = 110;
  const phiSteps = 220;

  for (let ti = 0; ti < thetaSteps; ti++) {
    const theta = (ti / thetaSteps) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    for (let pi = 0; pi < phiSteps; pi++) {
      const phi = (pi / phiSteps) * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const circleX = R2 + R1 * cosT;
      const circleY = R1 * sinT;

      const x = circleX * (cosB * cosP + sinA * sinB * sinP) - circleY * cosA * sinB;
      const y = circleX * (sinB * cosP - sinA * cosB * sinP) + circleY * cosA * cosB;
      const z = K2 + cosA * circleX * sinP + circleY * sinA;
      const ooz = 1 / z;

      const xp = Math.round(cx + K1 * ooz * x);
      const yp = Math.round(cy - K1 * ooz * y);

      if (xp < 0 || xp >= width || yp < 0 || yp >= height) continue;

      const pIdx = yp * width + xp;
      if (ooz > zBuf[pIdx]) {
        zBuf[pIdx] = ooz;

        // Surface normal dot light direction
        const L =
          cosP * cosT * sinB -
          cosA * cosT * sinP -
          sinA * sinT +
          cosB * (cosA * sinT - cosT * sinA * sinP);

        const lum = Math.max(0.08, Math.min(1, (L + 1.2) / 2.2));
        const idx = pIdx * 4;
        data[idx] = Math.min(255, Math.round(40 + lum * 215));
        data[idx + 1] = Math.min(255, Math.round(145 * lum + (sinT * 0.5 + 0.5) * 95 * lum));
        data[idx + 2] = Math.min(255, Math.round(255 * lum));
        data[idx + 3] = 255;
      }
    }
  }

  return { width, height, data };
}

/**
 * Generate a vibrant procedural plasma wave interference pattern.
 */
export function generatePlasmaWave(
  width: number = 320,
  height: number = 200,
  time: number = 0
): ImageBuffer {
  const data = new Uint8ClampedArray(width * height * 4);
  const t = time * 1.1;

  for (let y = 0; y < height; y++) {
    const ny = (y / height) * 2 - 1;
    for (let x = 0; x < width; x++) {
      const nx = (x / width) * 2 - 1;

      const v1 = Math.sin(nx * 4.2 + t);
      const v2 = Math.sin(ny * 4.5 - t * 0.8);
      const v3 = Math.sin((nx + ny) * 3.5 + t * 0.7);
      const dist = Math.hypot(nx + Math.sin(t * 0.5) * 0.4, ny + Math.cos(t * 0.4) * 0.4);
      const v4 = Math.sin(dist * 7.5 - t * 1.4);

      const v = (v1 + v2 + v3 + v4) * 0.25; // [-1, 1]
      const r = Math.round((Math.sin(v * Math.PI + 0.2) * 0.5 + 0.5) * 255);
      const g = Math.round((Math.sin(v * Math.PI + 2.1) * 0.5 + 0.5) * 255);
      const b = Math.round((Math.sin(v * Math.PI + 4.1) * 0.5 + 0.5) * 255);

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  return { width, height, data };
}

/**
 * Generate a procedural sample frame by SampleId and animation timestamp (seconds).
 */
export function generateSampleFrame(
  id: SampleId,
  width: number = 320,
  height: number = 200,
  time: number = 0
): ImageBuffer {
  switch (id) {
    case 'torus':
      return generateGeometricTorus(width, height, time);
    case 'plasma':
      return generatePlasmaWave(width, height, time);
    case 'sphere':
    default:
      return generateGradientSphere(width, height, time);
  }
}

/**
 * Render an ImageBuffer onto a canvas (used for the before/after comparison overlay).
 */
export function drawImageBufferToCanvas(
  canvas: HTMLCanvasElement,
  buffer: ImageBuffer
): void {
  if (canvas.width !== buffer.width || canvas.height !== buffer.height) {
    canvas.width = buffer.width;
    canvas.height = buffer.height;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imgData = new ImageData(new Uint8ClampedArray(buffer.data), buffer.width, buffer.height);
  ctx.putImageData(imgData, 0, 0);
}


