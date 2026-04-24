import type { AsciiFrame } from '../engine/types';

/**
 * Serialize an AsciiFrame into a plain multi-line UTF-8 string.
 */
export function frameToPlainText(frame: AsciiFrame): string {
  const lines: string[] = new Array(frame.rows);
  for (let row = 0; row < frame.rows; row++) {
    const start = row * frame.cols;
    let line = '';
    for (let col = 0; col < frame.cols; col++) {
      line += frame.cells[start + col]?.char ?? ' ';
    }
    lines[row] = line;
  }
  return lines.join('\n');
}

/**
 * Copy the plain text representation of an AsciiFrame to the system clipboard.
 */
export async function copyFrameTextToClipboard(frame: AsciiFrame): Promise<boolean> {
  const text = frameToPlainText(frame);
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}
