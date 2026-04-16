import type { RenderSettings } from './types';

export const DEFAULT_RENDER_SETTINGS: RenderSettings = {
  cols: 110,
  charAspectRatio: 0.5,
  charset: 'standard',
  customCharset: ' .:-=+*#%@',
  luminanceMode: 'rec709',
  filters: {
    brightness: 0,
    contrast: 8,
    saturation: 10,
    gamma: 1.0,
    invert: false,
    edgeDetection: false,
    edgeThreshold: 55,
    dithering: false,
  },
  color: {
    mode: 'truecolor',
    foreground: '#e2e8f0',
    background: '#090a0d',
    duotoneDark: '#1e1b4b',
    duotoneLight: '#38bdf8',
  },
  fontSize: 11,
  lineHeight: 1.08,
  crtScanlines: false,
  crtGlow: false,
};
