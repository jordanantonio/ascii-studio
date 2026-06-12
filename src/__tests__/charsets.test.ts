import { describe, expect, it } from 'vitest';
import {
  BRAILLE_UNICODE_BASE,
  BUILTIN_CHARSETS,
  encodeBrailleCell,
  encodeBrailleMask,
  mapLuminanceToChar,
  resolveCharsetChars,
} from '../engine/charsets';

describe('charsets', () => {
  it('provides non-empty built-in ramps including 70-char detailed and Unicode blocks', () => {
    expect(BUILTIN_CHARSETS.standard.chars.length).toBe(10);
    expect(BUILTIN_CHARSETS.detailed.chars.length).toBe(70);
    expect(Array.from(BUILTIN_CHARSETS.blocks.chars)).toEqual([' ', '░', '▒', '▓', '█']);
    expect(BUILTIN_CHARSETS.braille.isBraille).toBe(true);
  });

  it('resolves custom charsets safely and falls back on too-short inputs', () => {
    expect(resolveCharsetChars('custom', ' .oO#')).toEqual([' ', '.', 'o', 'O', '#']);
    expect(resolveCharsetChars('custom', 'x')).toEqual([' ', '.', '#', '@']);
    expect(resolveCharsetChars('custom', '')).toEqual([' ', '.', '#', '@']);
  });

  it('maps luminance [0..255] monotonically across character ramps', () => {
    const ramp = [' ', '.', ':', '#', '@'];
    expect(mapLuminanceToChar(0, ramp)).toBe(' ');
    expect(mapLuminanceToChar(255, ramp)).toBe('@');
    expect(mapLuminanceToChar(128, ramp)).toBe(':');
    expect(mapLuminanceToChar(-50, ramp)).toBe(' ');
    expect(mapLuminanceToChar(999, ramp)).toBe('@');
  });

  it('encodes 2x4 Braille dot matrices into exact Unicode Braille codepoints', () => {
    // All dots off -> U+2800 (blank Braille)
    expect(
      encodeBrailleCell([
        [false, false],
        [false, false],
        [false, false],
        [false, false],
      ])
    ).toBe(String.fromCharCode(BRAILLE_UNICODE_BASE));

    // All dots on -> U+28FF (⣿)
    expect(
      encodeBrailleCell([
        [true, true],
        [true, true],
        [true, true],
        [true, true],
      ])
    ).toBe('⣿');

    // Top-left (0x01) + bottom-right (0x80) -> U+2881
    expect(
      encodeBrailleCell([
        [true, false],
        [false, false],
        [false, false],
        [false, true],
      ])
    ).toBe(String.fromCharCode(BRAILLE_UNICODE_BASE + 0x81));

    expect(encodeBrailleMask(0xff)).toBe('⣿');
  });
});
