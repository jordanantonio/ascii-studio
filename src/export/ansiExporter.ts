import { hexToRgb } from '../engine/colors';
import type { AsciiFrame } from '../engine/types';

const ESC = '\x1b[';
const RESET = '\x1b[0m';

export interface AnsiExportOptions {
  includeBackground?: boolean;
}

/**
 * Serialize an AsciiFrame into 24-bit truecolor ANSI escape sequences (.ans)
 * compatible with modern terminals (iTerm2, Kitty, WezTerm, Ghostty, Windows Terminal).
 */
export function frameToAnsi(
  frame: AsciiFrame,
  options: AnsiExportOptions = {}
): string {
  const { includeBackground = false } = options;
  const bg = includeBackground ? hexToRgb(frame.background) : null;
  const bgSeq = bg ? `${ESC}48;2;${bg.r};${bg.g};${bg.b}m` : '';

  const lines: string[] = new Array(frame.rows);

  for (let row = 0; row < frame.rows; row++) {
    const rowStart = row * frame.cols;
    let out = bgSeq;
    let prevR = -1;
    let prevG = -1;
    let prevB = -1;

    for (let col = 0; col < frame.cols; col++) {
      const cell = frame.cells[rowStart + col];
      if (!cell) {
        out += ' ';
        continue;
      }

      if (cell.char === ' ' && !includeBackground) {
        out += ' ';
        continue;
      }

      if (cell.r !== prevR || cell.g !== prevG || cell.b !== prevB) {
        out += `${ESC}38;2;${cell.r};${cell.g};${cell.b}m`;
        prevR = cell.r;
        prevG = cell.g;
        prevB = cell.b;
      }

      out += cell.char;
    }

    out += RESET;
    lines[row] = out;
  }

  return lines.join('\n') + '\n';
}

/**
 * Copy 24-bit ANSI output directly to the clipboard.
 */
export async function copyAnsiToClipboard(
  frame: AsciiFrame,
  options: AnsiExportOptions = {}
): Promise<boolean> {
  const ansi = frameToAnsi(frame, options);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(ansi);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

