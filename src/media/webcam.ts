import type { ImageBuffer } from '../engine/types';
import type { FpsCap } from './videoEngine';

export interface WebcamError {
  code: 'unsupported' | 'permission_denied' | 'not_found' | 'unknown';
  message: string;
}

/**
 * Captures frames from navigator.mediaDevices.getUserMedia with optional horizontal mirroring.
 */
export class WebcamEngine {
  private video: HTMLVideoElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private stream: MediaStream | null = null;
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private fpsCap: FpsCap = 24;
  private mirrored = true;
  private onFrameCallback: ((buffer: ImageBuffer) => void) | null = null;

  constructor() {
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.playsInline = true;

    this.canvas = document.createElement('canvas');
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for webcam capture');
    }
    this.ctx = ctx;
  }

  public async start(
    onFrame: (buffer: ImageBuffer) => void,
    fpsCap: FpsCap = 24
  ): Promise<void> {
    this.stop();
    this.fpsCap = fpsCap;
    this.onFrameCallback = onFrame;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      throw this.createError(
        'unsupported',
        'Webcam capture is not supported in this browser or requires HTTPS.'
      );
    }

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user',
        },
        audio: false,
      });
    } catch (err) {
      throw this.normalizeMediaError(err);
    }

    this.video.srcObject = this.stream;
    await this.video.play();

    const vw = this.video.videoWidth || 640;
    const vh = this.video.videoHeight || 480;
    const maxW = 480;
    const scale = vw > maxW ? maxW / vw : 1;
    this.canvas.width = Math.max(1, Math.round(vw * scale));
    this.canvas.height = Math.max(1, Math.round(vh * scale));

    this.startLoop();
  }

  public setFpsCap(fps: FpsCap): void {
    this.fpsCap = fps;
  }

  public setMirrored(mirrored: boolean): void {
    this.mirrored = mirrored;
  }

  public isActive(): boolean {
    return this.stream !== null;
  }

  private startLoop(): void {
    const tick = (now: number) => {
      const interval = 1000 / this.fpsCap;
      if (now - this.lastFrameTime >= interval && this.video.readyState >= 2) {
        this.lastFrameTime = now;
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.ctx.save();
        if (this.mirrored) {
          this.ctx.translate(w, 0);
          this.ctx.scale(-1, 1);
        }
        this.ctx.drawImage(this.video, 0, 0, w, h);
        this.ctx.restore();

        const imgData = this.ctx.getImageData(0, 0, w, h);
        this.onFrameCallback?.({ width: w, height: h, data: imgData.data });
      }

      if (this.stream) {
        this.rafId = requestAnimationFrame(tick);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    this.video.pause();
    this.video.srcObject = null;
    this.onFrameCallback = null;
  }

  private createError(code: WebcamError['code'], message: string): WebcamError {
    return { code, message };
  }

  private normalizeMediaError(err: unknown): WebcamError {
    if (err instanceof DOMException) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        return this.createError(
          'permission_denied',
          'Camera access was denied. Allow camera permissions in your browser settings and try again.'
        );
      }
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        return this.createError(
          'not_found',
          'No camera device was detected on this machine.'
        );
      }
    }
    return this.createError(
      'unknown',
      err instanceof Error ? err.message : 'Unable to start webcam capture.'
    );
  }
}
