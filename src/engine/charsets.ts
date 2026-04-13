import type { CharsetId } from './types';

export interface CharsetDefinition {
  id: CharsetId;
  name: string;
  description: string;
  chars: string;
  isBraille?: boolean;
}

/**
 * Character ramps ordered from darkest (index 0) to brightest (last index).
 */
export const BUILTIN_CHARSETS: Record<Exclude<CharsetId, 'custom'>, CharsetDefinition> = {
  standard: {
    id: 'standard',
    name: 'Standard (10-char)',
    description: 'Balanced classic ASCII density ramp',
    chars: ' .:-=+*#%@',
  },
  detailed: {
    id: 'detailed',
    name: 'Detailed (70-char)',
    description: 'High-precision Paul Bourke 70-level ASCII ramp',
    chars: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  },
  blocks: {
    id: 'blocks',
    name: 'Blocks',
    description: 'Unicode shade & solid block elements',
    chars: ' ░▒▓█',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal',
    description: 'High-contrast 5-character graphic ramp',
    chars: ' .oO@',
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix / Binary',
    description: 'Digital binary and Katakana-inspired glyph ramp',
    chars: ' .01:;|/\\[]{}<>#',
  },
  braille: {
    id: 'braille',
    name: 'Braille (2x4 High-Res)',
    description: 'Unicode 2x4 dot matrix for 8x sub-cell spatial detail',
    chars: '⠀⠁⠃⠇⠏⠟⠿⡿⣿',
    isBraille: true,
  },
};

export const CHARSET_LIST: CharsetDefinition[] = [
  BUILTIN_CHARSETS.standard,
  BUILTIN_CHARSETS.detailed,
  BUILTIN_CHARSETS.blocks,
  BUILTIN_CHARSETS.minimal,
  BUILTIN_CHARSETS.matrix,
  BUILTIN_CHARSETS.braille,
];

/**
 * Unicode Braille dot bit masks for a 2-column by 4-row sub-cell grid.
 * Row-major order: [row][col]
 *   (0,0)=0x01  (1,0)=0x08
 *   (0,1)=0x02  (1,1)=0x10
 *   (0,2)=0x04  (1,2)=0x20
 *   (0,3)=0x40  (1,3)=0x80
 */
export const BRAILLE_DOT_BITS: readonly (readonly [number, number])[] = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const;

export const BRAILLE_UNICODE_BASE = 0x2800;

/**
 * Encode a 2x4 boolean matrix (4 rows x 2 cols) into a single Unicode Braille character.
 */
export function encodeBrailleCell(dots: readonly (readonly [boolean, boolean])[]): string {
  let mask = 0;
  for (let row = 0; row < 4; row++) {
    const r = dots[row];
    if (!r) continue;
    if (r[0]) mask |= BRAILLE_DOT_BITS[row][0];
    if (r[1]) mask |= BRAILLE_DOT_BITS[row][1];
  }
  return String.fromCharCode(BRAILLE_UNICODE_BASE + mask);
}

/**
 * Encode an 8-bit Braille bitmask directly into a Unicode Braille character.
 */
export function encodeBrailleMask(mask: number): string {
  return String.fromCharCode(BRAILLE_UNICODE_BASE + (mask & 0xff));
}

/**
 * Resolve the active character array for a CharsetId + custom string.
 * Uses Array.from to safely handle multi-byte Unicode glyphs.
 */
export function resolveCharsetChars(charset: CharsetId, customCharset?: string): string[] {
  if (charset === 'custom') {
    const cleaned = customCharset && customCharset.length >= 2 ? customCharset : ' .#@';
    return Array.from(cleaned);
  }
  return Array.from(BUILTIN_CHARSETS[charset].chars);
}

/**
 * Map a luminance value in [0, 255] to a character in the provided ramp.
 * Ramp index 0 corresponds to darkest (0), last index to brightest (255).
 */
export function mapLuminanceToChar(luminance: number, ramp: readonly string[]): string {
  if (ramp.length === 0) return ' ';
  if (ramp.length === 1) return ramp[0];
  const clamped = luminance < 0 ? 0 : luminance > 255 ? 255 : luminance;
  const idx = Math.round((clamped / 255) * (ramp.length - 1));
  return ramp[idx];
}


