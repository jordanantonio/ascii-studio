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

  let lastColor = '';
  const { cols, rows, cells } = frame;
  const { cellWidth, cellHeight } = metrics;

  for (let row = 0; row < rows; row++) {
    const y = padding + row * cellHeight;
    const rowOffset = row * cols;

    for (let col = 0; col < cols; col++) {
      const cell = cells[rowOffset + col];
      if (!cell || cell.char === ' ' || cell.char === '\u2800') {
        continue;
      }

      if (cell.hex !== lastColor) {
        ctx.fillStyle = cell.hex;
        lastColor = cell.hex;
      }

      ctx.fillText(cell.char, padding + col * cellWidth, y);
    }
  }

  ctx.restore();
  return metrics;
}
