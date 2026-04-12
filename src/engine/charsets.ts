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
