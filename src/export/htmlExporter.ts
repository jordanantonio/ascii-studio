import type { AsciiFrame } from '../engine/types';

export interface HtmlExportOptions {
  title?: string;
  fontSize?: number;
  lineHeight?: number;
  crtScanlines?: boolean;
}

/**
 * Escape HTML special characters in ASCII art cells (e.g. `<`, `>`, `&`, `"`, `'`).
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Serialize an AsciiFrame into a self-contained styled HTML document.
 * Consecutive cells with the same color are merged into a single <span>.
 */
export function frameToStandaloneHtml(
  frame: AsciiFrame,
  options: HtmlExportOptions = {}
): string {
  const title = escapeHtml(options.title ?? 'ASCII Studio Export');
  const fontSize = options.fontSize ?? 11;
  const lineHeight = options.lineHeight ?? 1.08;
  const scanlineCss = options.crtScanlines
    ? `
    pre::after {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.22) 0px,
        rgba(0, 0, 0, 0.22) 1px,
        transparent 1px,
        transparent 3px
      );
    }`
    : '';

  const rowsHtml: string[] = new Array(frame.rows);

  for (let row = 0; row < frame.rows; row++) {
    const start = row * frame.cols;
    let line = '';
    let col = 0;

    while (col < frame.cols) {
      const cell = frame.cells[start + col];
      if (!cell) {
        line += ' ';
        col++;
        continue;
      }

      const color = cell.hex;
      let run = cell.char;
      col++;

      while (col < frame.cols) {
        const next = frame.cells[start + col];
        if (!next || next.hex !== color) break;
        run += next.char;
        col++;
      }

      line += `<span style="color:${color}">${escapeHtml(run)}</span>`;
    }

    rowsHtml[row] = line;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: ${frame.background};
      padding: 24px;
      overflow: auto;
    }
    pre {
      font-family: "JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: ${fontSize}px;
      line-height: ${lineHeight};
      white-space: pre;
      letter-spacing: 0;
    }${scanlineCss}
  </style>
</head>
<body>
<pre>${rowsHtml.join('\n')}</pre>
</body>
</html>
`;
}
