import { clamp } from './luminance';
import type { ColorMode, ColorSettings, RgbColor } from './types';

export interface ColorPaletteMeta {
  id: ColorMode;
  name: string;
  description: string;
  defaultBackground: string;
}

export const COLOR_MODES: ColorPaletteMeta[] = [
  {
    id: 'truecolor',
    name: 'Truecolor (24-bit)',
    description: 'Preserve original source pixel colors',
    defaultBackground: '#090a0d',
  },
  {
    id: 'monochrome',
    name: 'Monochrome',
    description: 'Single customizable foreground & background',
    defaultBackground: '#0a0b0e',
  },
  {
    id: 'duotone',
    name: 'Duotone',
    description: 'Interpolate shadows and highlights between two custom colors',
    defaultBackground: '#0d0914',
  },
  {
    id: 'matrix',
    name: 'Matrix Green',
    description: 'Phosphor emerald terminal ramp',
    defaultBackground: '#020904',
  },
  {
    id: 'amber',
    name: 'Amber CRT',
    description: 'Warm vintage P3 amber monochrome phosphor',
    defaultBackground: '#0c0702',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    description: 'Deep indigo shadows to neon magenta & electric cyan highlights',
    defaultBackground: '#090414',
  },
];

/**
 * Parse a 6-digit or 3-digit hex string into an RgbColor.
 */
export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) || 0;
    const g = parseInt(clean[1] + clean[1], 16) || 0;
    const b = parseInt(clean[2] + clean[2], 16) || 0;
    return { r, g, b };
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) {
    return { r: 255, g: 255, b: 255 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Format RGB channels into a lowercase #rrggbb hex string.
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const cr = Math.round(clamp(r, 0, 255));
  const cg = Math.round(clamp(g, 0, 255));
  const cb = Math.round(clamp(b, 0, 255));
  return (
    '#' +
    ((1 << 24) | (cr << 16) | (cg << 8) | cb).toString(16).slice(1)
  );
}

/**
 * Linearly interpolate between two RGB colors at factor t in [0, 1].
 */
export function lerpRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const ct = clamp(t, 0, 1);
  return {
    r: Math.round(a.r + (b.r - a.r) * ct),
    g: Math.round(a.g + (b.g - a.g) * ct),
    b: Math.round(a.b + (b.b - a.b) * ct),
  };
}

const MATRIX_DARK: RgbColor = { r: 6, g: 58, b: 22 };
const MATRIX_BRIGHT: RgbColor = { r: 74, g: 255, b: 128 };

const AMBER_DARK: RgbColor = { r: 92, g: 40, b: 4 };
const AMBER_BRIGHT: RgbColor = { r: 255, g: 196, b: 64 };

const CYBER_SHADOW: RgbColor = { r: 42, g: 16, b: 112 };
const CYBER_MID: RgbColor = { r: 244, g: 63, b: 158 };
const CYBER_HIGHLIGHT: RgbColor = { r: 34, g: 242, b: 255 };

/**
 * Resolve the final cell RGB color given source pixel RGB, normalized luminance [0..1],
 * and active ColorSettings.
 */
export function resolveCellColor(
  srcR: number,
  srcG: number,
  srcB: number,
  luminanceNorm: number,
  settings: ColorSettings,
  parsedMono?: RgbColor,
  parsedDuoDark?: RgbColor,
  parsedDuoLight?: RgbColor
): RgbColor {
  const t = clamp(luminanceNorm, 0, 1);

  switch (settings.mode) {
    case 'truecolor':
      return { r: srcR, g: srcG, b: srcB };

    case 'monochrome':
      return parsedMono ?? hexToRgb(settings.foreground);

    case 'duotone': {
      const dark = parsedDuoDark ?? hexToRgb(settings.duotoneDark);
      const light = parsedDuoLight ?? hexToRgb(settings.duotoneLight);
      return lerpRgb(dark, light, t);
    }

    case 'matrix':
      return lerpRgb(MATRIX_DARK, MATRIX_BRIGHT, Math.pow(t, 0.85));

    case 'amber':
      return lerpRgb(AMBER_DARK, AMBER_BRIGHT, Math.pow(t, 0.9));

    case 'cyberpunk':
      if (t < 0.5) {
        return lerpRgb(CYBER_SHADOW, CYBER_MID, t * 2);
      }
      return lerpRgb(CYBER_MID, CYBER_HIGHLIGHT, (t - 0.5) * 2);

    default:
      return { r: srcR, g: srcG, b: srcB };
  }
}

/**
 * Resolve the canvas background hex color for the current color settings.
 */
export function resolveBackgroundColor(settings: ColorSettings): string {
  if (settings.background && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(settings.background)) {
    return settings.background;
  }
  const meta = COLOR_MODES.find((m) => m.id === settings.mode);
  return meta?.defaultBackground ?? '#0a0b0e';
}

/**
 * Format an RgbColor as CSS rgb(r, g, b).
 */
export function rgbToCss(color: RgbColor): string {
  return `rgb(${color.r}, ${color.g}, ${color.b})`;
}

