import type { AsciiFrame } from '../engine';
import type { RenderTelemetry } from '../hooks/useAsciiRenderer';
import type { ActiveMediaSource } from '../media';

interface StatusBarProps {
  activeMedia: ActiveMediaSource;
  frame: AsciiFrame | null;
  telemetry: RenderTelemetry;
}

export function StatusBar({ activeMedia, frame, telemetry }: StatusBarProps) {
  return (
    <footer className="h-7 shrink-0 border-t border-studio-border bg-studio-bg px-3 flex items-center justify-between text-[11px] font-mono text-studio-muted select-none">
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-slate-300 truncate max-w-[200px]">{activeMedia.name}</span>
        {frame && (
          <>
            <span className="text-studio-border">|</span>
            <span>
              Grid: <strong className="text-slate-200">{frame.cols}×{frame.rows}</strong>
            </span>
            <span className="hidden sm:inline text-studio-border">|</span>
            <span className="hidden sm:inline">
              Source: {frame.sourceWidth}×{frame.sourceHeight}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden md:inline text-slate-500">
          Paste image (⌘V) • Space play • C copy • I invert • ? shortcuts
        </span>
        <span className="text-studio-border hidden md:inline">|</span>
        <span className="tabular-nums">
          {telemetry.renderMs.toFixed(1)} ms
        </span>
        <span className="text-cyan-400/90 tabular-nums">
          {telemetry.fps} fps
        </span>
      </div>
    </footer>
  );
}
