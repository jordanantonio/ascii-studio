import type { ImageBuffer } from '../engine/types';
import { generateSampleFrame, type SampleId } from './samples';
import type { FpsCap } from './videoEngine';

/**
 * Drives real-time animated procedural sample frames at a configurable FPS cap.
 */
export class ProceduralSampleLoop {
  private sampleId: SampleId = 'sphere';
  private rafId: number | null = null;
  private running = false;
  private elapsedSeconds = 0;
  private lastTickTime = 0;
  private lastRenderTime = 0;
  private fpsCap: FpsCap = 24;
  private onFrame: ((buffer: ImageBuffer) => void) | null = null;

  public start(
    sampleId: SampleId,
    onFrame: (buffer: ImageBuffer) => void,
    fpsCap: FpsCap = 24
  ): void {
    this.sampleId = sampleId;
    this.onFrame = onFrame;
    this.fpsCap = fpsCap;
    this.running = true;
    this.lastTickTime = performance.now();
    this.lastRenderTime = 0;

    // Emit initial frame immediately
    this.emitFrame();
    this.scheduleNext();
  }

  public setSample(sampleId: SampleId): void {
    this.sampleId = sampleId;
    this.emitFrame();
  }

  public setFpsCap(fps: FpsCap): void {
    this.fpsCap = fps;
  }

  public pause(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resume(): void {
    if (this.running) return;
    this.running = true;
    this.lastTickTime = performance.now();
    this.scheduleNext();
  }

  public isRunning(): boolean {
    return this.running;
  }

  public stop(): void {
    this.pause();
    this.onFrame = null;
  }

  private emitFrame(): void {
    const buffer = generateSampleFrame(this.sampleId, 240, 150, this.elapsedSeconds);
    this.onFrame?.(buffer);
  }

  private scheduleNext(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    const tick = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.1, (now - this.lastTickTime) / 1000);
      this.lastTickTime = now;
      this.elapsedSeconds += dt;

      const interval = 1000 / this.fpsCap;
      if (now - this.lastRenderTime >= interval) {
        this.lastRenderTime = now;
        this.emitFrame();
      }

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
