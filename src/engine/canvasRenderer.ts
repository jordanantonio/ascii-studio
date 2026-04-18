import type { AsciiFrame } from './types';

export interface CanvasRenderOptions {
  fontSize: number;
  lineHeight: number;
  fontFamily?: string;
  dpr?: number;
  crtScanlines?: boolean;
  crtGlow?: boolean;
  padding?: number;
}

export interface CanvasMetrics {
  width: number;
  height: number;
  cellWidth: number;
  cellHeight: number;
}

const DEFAULT_FONT_FAMILY =
  '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

/**
 * Measure monospace cell width and compute logical canvas dimensions for an AsciiFrame.
 */
export function measureFrameCanvas(
  ctx: CanvasRenderingContext2D,
  frame: AsciiFrame,
  options: CanvasRenderOptions
): CanvasMetrics {
  const fontSize = Math.max(4, options.fontSize);
  const lineHeight = Math.max(0.8, options.lineHeight);
  const fontFamily = options.fontFamily ?? DEFAULT_FONT_FAMILY;
  const padding = options.padding ?? 12;

  ctx.font = `500 ${fontSize}px ${fontFamily}`;
  const measured = ctx.measureText('M');
  const cellWidth = measured.width > 0 ? measured.width : fontSize * 0.6;
  const cellHeight = fontSize * lineHeight;

  const width = Math.ceil(frame.cols * cellWidth + padding * 2);
  const height = Math.ceil(frame.rows * cellHeight + padding * 2);

  return { width, height, cellWidth, cellHeight };
}

/**
 * Render an AsciiFrame onto an HTMLCanvasElement with high-DPI scaling.
 */
export function renderAsciiToCanvas(
  canvas: HTMLCanvasElement,
  frame: AsciiFrame,
  options: CanvasRenderOptions
): CanvasMetrics {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D canvas context');
  }

  const dpr = options.dpr ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
  const fontSize = Math.max(4, options.fontSize);
  const fontFamily = options.fontFamily ?? DEFAULT_FONT_FAMILY;
  const padding = options.padding ?? 12;

  const metrics = measureFrameCanvas(ctx, frame, options);

  const pixelW = Math.max(1, Math.round(metrics.width * dpr));
  const pixelH = Math.max(1, Math.round(metrics.height * dpr));

  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW;
    canvas.height = pixelH;
  }

  ctx.save();
  ctx.scale(dpr, dpr);

  // Fill background
  ctx.fillStyle = frame.background;
  ctx.fillRect(0, 0, metrics.width, metrics.height);

  // Configure crisp monospace typography
  ctx.font = `500 ${fontSize}px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  if (options.crtGlow) {
    ctx.shadowBlur = Math.max(4, fontSize * 0.45);
  }

  let lastColor = '';
  const { cols, rows, cells } = frame;
  const { cellWidth, cellHeight } = metrics;

  for (let row = 0; row < rows; row++) {
    const y = padding + row * cellHeight;
    const rowOffset = row * cols;

    let col = 0;
    while (col < cols) {
      const cell = cells[rowOffset + col];
      if (!cell || cell.char === ' ' || cell.char === '\u2800') {
        col++;
        continue;
      }

      const runColor = cell.hex;
      const startCol = col;
      let runText = cell.char;
      col++;

      // Batch consecutive cells sharing the exact same color into a single draw call
      while (col < cols) {
        const next = cells[rowOffset + col];
        if (!next || next.char === ' ' || next.char === '\u2800' || next.hex !== runColor) {
          break;
        }
        runText += next.char;
        col++;
      }

      if (runColor !== lastColor) {
        ctx.fillStyle = runColor;
        if (options.crtGlow) {
          ctx.shadowColor = runColor;
        }
        lastColor = runColor;
      }

      ctx.fillText(runText, padding + startCol * cellWidth, y);
    }
  }

  if (options.crtGlow) {
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }

  if (options.crtScanlines) {
    drawCrtOverlay(ctx, metrics.width, metrics.height);
  }

  ctx.restore();
  return metrics;
}

/**
 * Draw subtle CRT horizontal scanlines and radial corner vignette.
 */
function drawCrtOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let y = 0; y < height; y += 3) {
    ctx.fillRect(0, y, width, 1);
  }

  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.sqrt(cx * cx + cy * cy);
  const vignette = ctx.createRadialGradient(cx, cy, maxRadius * 0.55, cx, cy, maxRadius);
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
