export type LuminanceMode = 'rec709' | 'rec601' | 'average';

export type CharsetId =
  | 'standard'
  | 'detailed'
  | 'blocks'
  | 'minimal'
  | 'matrix'
  | 'braille'
  | 'custom';

export type ColorMode =
  | 'monochrome'
  | 'truecolor'
  | 'duotone'
  | 'matrix'
  | 'amber'
  | 'cyberpunk';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface AsciiCell {
  char: string;
  r: number;
  g: number;
  b: number;
  hex: string;
  luminance: number;
}

export interface AsciiFrame {
  cols: number;
  rows: number;
  cells: AsciiCell[];
  background: string;
  sourceWidth: number;
  sourceHeight: number;
}

export interface FilterSettings {
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  gamma: number; // 0.2 to 3.0
  invert: boolean;
  edgeDetection: boolean;
  edgeThreshold: number; // 0 to 255
  dithering: boolean;
}

export interface ColorSettings {
  mode: ColorMode;
  foreground: string; // hex
  background: string; // hex
  duotoneDark: string; // hex
  duotoneLight: string; // hex
}

export interface RenderSettings {
  cols: number;
  charAspectRatio: number; // typical monospace ratio ~0.5
  charset: CharsetId;
  customCharset: string;
  luminanceMode: LuminanceMode;
  filters: FilterSettings;
  color: ColorSettings;
  fontSize: number;
  lineHeight: number;
  crtScanlines: boolean;
  crtGlow: boolean;
}

export interface ImageBuffer {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
