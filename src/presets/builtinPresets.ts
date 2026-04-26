import { DEFAULT_RENDER_SETTINGS } from '../engine/defaults';
import type { RenderSettings } from '../engine/types';

export interface StudioPreset {
  id: string;
  name: string;
  description: string;
  builtin: boolean;
  createdAt: number;
  settings: RenderSettings;
}

export const BUILTIN_PRESETS: StudioPreset[] = [
  {
    id: 'builtin-studio-default',
    name: 'Studio Truecolor',
    description: 'Clean balanced 24-bit color ASCII with standard density ramp',
    builtin: true,
    createdAt: 0,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
    },
  },
  {
    id: 'builtin-retro-crt',
    name: 'Retro CRT',
    description: 'Warm amber phosphor terminal with scanlines and CRT glow',
    builtin: true,
    createdAt: 1,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 100,
      charset: 'detailed',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        contrast: 22,
        gamma: 1.15,
      },
      color: {
        ...DEFAULT_RENDER_SETTINGS.color,
        mode: 'amber',
        background: '#0c0702',
      },
      fontSize: 11,
      crtScanlines: true,
      crtGlow: true,
    },
  },
  {
    id: 'builtin-blueprint-edge',
    name: 'Blueprint Edge',
    description: 'Sobel edge-detected technical wireframe on blueprint indigo',
    builtin: true,
    createdAt: 2,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 120,
      charset: 'standard',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        contrast: 18,
        edgeDetection: true,
        edgeThreshold: 42,
        dithering: false,
      },
      color: {
        ...DEFAULT_RENDER_SETTINGS.color,
        mode: 'monochrome',
        foreground: '#7dd3fc',
        background: '#081b33',
      },
      fontSize: 11,
      crtScanlines: false,
      crtGlow: true,
    },
  },
  {
    id: 'builtin-braille-highres',
    name: 'Braille High-Res',
    description: 'Ultra-detailed 2x4 Unicode Braille dot matrix with Floyd-Steinberg dithering',
    builtin: true,
    createdAt: 3,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 115,
      charset: 'braille',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        contrast: 16,
        dithering: true,
        edgeDetection: false,
      },
      color: {
        ...DEFAULT_RENDER_SETTINGS.color,
        mode: 'truecolor',
        background: '#08090c',
      },
      fontSize: 12,
      lineHeight: 1.05,
      crtScanlines: false,
      crtGlow: false,
    },
  },
  {
    id: 'builtin-newspaper-dither',
    name: 'Newspaper Dither',
    description: 'High-contrast halftone dithered monochrome ink on warm paper',
    builtin: true,
    createdAt: 4,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 110,
      charset: 'minimal',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        contrast: 30,
        saturation: -100,
        invert: true,
        dithering: true,
        edgeDetection: false,
      },
      color: {
        ...DEFAULT_RENDER_SETTINGS.color,
        mode: 'monochrome',
        foreground: '#18181b',
        background: '#f4efe6',
      },
      fontSize: 11,
      crtScanlines: false,
      crtGlow: false,
    },
  },
  {
    id: 'builtin-neon-matrix',
    name: 'Neon Matrix',
    description: 'Emerald digital rain aesthetic with phosphor glow and scanlines',
    builtin: true,
    createdAt: 5,
    settings: {
      ...DEFAULT_RENDER_SETTINGS,
      cols: 108,
      charset: 'matrix',
      filters: {
        ...DEFAULT_RENDER_SETTINGS.filters,
        contrast: 24,
        gamma: 1.1,
      },
      color: {
        ...DEFAULT_RENDER_SETTINGS.color,
        mode: 'matrix',
        background: '#020904',
      },
      fontSize: 11,
      crtScanlines: true,
      crtGlow: true,
    },
  },
];
