import { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { renderAsciiToCanvas, type AsciiFrame, type ImageBuffer, type RenderSettings } from '../engine';
import type { ViewportState } from '../hooks/useViewport';

interface ViewportCanvasProps {
  frame: AsciiFrame | null;
  sourceBuffer: ImageBuffer | null;
  settings: RenderSettings;
  viewport: ViewportState;
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSetZoom: (zoom: number) => void;
  onPanBy: (dx: number, dy: number) => void;
  onResetViewport: () => void;
  onSetSplitPosition: (percent: number) => void;
}

export function ViewportCanvas({
  frame,
  settings,
  viewport,
  canvasRef,
  onZoomIn,
  onZoomOut,
  onSetZoom,
  onPanBy,
  onResetViewport,
}: ViewportCanvasProps) {
  const [canvasDims, setCanvasDims] = useState({ width: 0, height: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!frame || !canvasRef.current) return;
    const metrics = renderAsciiToCanvas(canvasRef.current, frame, {
      fontSize: settings.fontSize,
      lineHeight: settings.lineHeight,
      crtScanlines: settings.crtScanlines,
      crtGlow: settings.crtGlow,
    });
    setCanvasDims({ width: metrics.width, height: metrics.height });
  }, [frame, settings.fontSize, settings.lineHeight, settings.crtScanlines, settings.crtGlow, canvasRef]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    onSetZoom(Math.round(viewport.zoom * factor * 100) / 100);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    onPanBy(dx, dy);
  };

  const handlePointerUp = () => {
    setIsPanning(false);
  };

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative flex-1 overflow-hidden bg-studio-bg flex items-center justify-center select-none ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.08) 1px, transparent 0)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Transformed Canvas Stage */}
      <div
        className="relative shadow-2xl rounded-lg overflow-hidden border border-studio-border/80 transition-shadow"
        style={{
          transform: `translate3d(${viewport.panX}px, ${viewport.panY}px, 0) scale(${viewport.zoom})`,
          transformOrigin: 'center center',
          width: canvasDims.width || undefined,
          height: canvasDims.height || undefined,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: canvasDims.width || undefined,
            height: canvasDims.height || undefined,
            display: 'block',
          }}
        />
      </div>

      {/* Floating Zoom Controls HUD */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-4 right-4 flex items-center gap-1 rounded-lg border border-studio-border bg-studio-panel/90 backdrop-blur px-1.5 py-1 shadow-xl z-20"
      >
        <button
          type="button"
          onClick={onZoomOut}
          title="Zoom out (-)"
          className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-studio-surface transition-colors"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onResetViewport}
          title="Reset view (100%)"
          className="px-2 py-1 font-mono text-[11px] text-cyan-300 hover:bg-studio-surface rounded tabular-nums"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          title="Zoom in (+)"
          className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-studio-surface transition-colors"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <div className="w-px h-4 bg-studio-border mx-0.5" />
        <button
          type="button"
          onClick={onResetViewport}
          title="Fit & center"
          className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-studio-surface transition-colors"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
