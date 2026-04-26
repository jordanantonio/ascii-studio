import { useEffect, useRef, useState } from 'react';
import { convertImageToAscii } from '../engine/converter';
import type { AsciiFrame, ImageBuffer, RenderSettings } from '../engine/types';

export interface RenderTelemetry {
  renderMs: number;
  fps: number;
}

/**
 * Converts the current ImageBuffer into an AsciiFrame whenever the source frame
 * or RenderSettings change, and tracks render latency and smoothed FPS.
 */
export function useAsciiRenderer(
  sourceBuffer: ImageBuffer | null,
  settings: RenderSettings
): { frame: AsciiFrame | null; telemetry: RenderTelemetry } {
  const [frame, setFrame] = useState<AsciiFrame | null>(null);
  const [telemetry, setTelemetry] = useState<RenderTelemetry>({ renderMs: 0, fps: 0 });
  const frameTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!sourceBuffer) {
      setFrame(null);
      return;
    }

    const t0 = performance.now();
    const nextFrame = convertImageToAscii(sourceBuffer, settings);
    const t1 = performance.now();

    const now = t1;
    const history = frameTimestampsRef.current;
    history.push(now);
    // Keep timestamps within the last 1 second window
    while (history.length > 0 && now - history[0] > 1000) {
      history.shift();
    }

    setFrame(nextFrame);
    setTelemetry({
      renderMs: Math.round((t1 - t0) * 10) / 10,
      fps: history.length,
    });
  }, [sourceBuffer, settings]);

  return { frame, telemetry };
}
