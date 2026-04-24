import type { ImageBuffer } from '../engine/types';

export type FpsCap = 10 | 15 | 24 | 30;

export const FPS_CAP_OPTIONS: FpsCap[] = [10, 15, 24, 30];

export interface VideoState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  loop: boolean;
  fpsCap: FpsCap;
  width: number;
  height: number;
}

/**
 * Manages an offscreen HTML5 <video> element and extracts RGBA ImageBuffers
 * throttled to the configured FPS cap.
 */
export class VideoFrameEngine {
  private video: HTMLVideoElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private objectUrl: string | null = null;
  private rafId: number | null = null;
  private lastFrameTime = 0;
  private fpsCap: FpsCap = 24;
  private onFrameCallback: ((buffer: ImageBuffer, state: VideoState) => void) | null = null;
  private onStateChange: ((state: VideoState) => void) | null = null;

  constructor() {
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.playsInline = true;
    this.video.crossOrigin = 'anonymous';
    this.video.loop = true;

    this.canvas = document.createElement('canvas');
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not acquire 2D canvas context for video frame extraction');
    }
    this.ctx = ctx;

    this.video.addEventListener('ended', () => {
      this.emitState();
    });
    this.video.addEventListener('seeked', () => {
      this.captureCurrentFrame();
    });
    this.video.addEventListener('timeupdate', () => {
      this.emitState();
    });
  }

  public async loadFile(file: File): Promise<VideoState> {
    this.stopLoop();
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
    }

    const url = URL.createObjectURL(file);
    this.objectUrl = url;
    this.video.src = url;

    await new Promise<void>((resolve, reject) => {
      const onLoaded = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Failed to load video file. Try MP4 or WebM format.'));
      };
      const cleanup = () => {
        this.video.removeEventListener('loadeddata', onLoaded);
        this.video.removeEventListener('error', onError);
      };
      this.video.addEventListener('loadeddata', onLoaded);
      this.video.addEventListener('error', onError);
      this.video.load();
    });

    const maxW = 640;
    const vw = this.video.videoWidth || 640;
    const vh = this.video.videoHeight || 360;
    const scale = vw > maxW ? maxW / vw : 1;
    this.canvas.width = Math.max(1, Math.round(vw * scale));
    this.canvas.height = Math.max(1, Math.round(vh * scale));

    this.video.currentTime = 0;
    this.captureCurrentFrame();
    return this.getState();
  }

  public setCallbacks(
    onFrame: (buffer: ImageBuffer, state: VideoState) => void,
    onStateChange?: (state: VideoState) => void
  ): void {
    this.onFrameCallback = onFrame;
    this.onStateChange = onStateChange ?? null;
  }

  public async play(): Promise<void> {
    try {
      await this.video.play();
      this.startLoop();
      this.emitState();
    } catch {
      // Autoplay or playback interrupted
    }
  }

  public pause(): void {
    this.video.pause();
    this.stopLoop();
    this.emitState();
  }

  public togglePlay(): void {
    if (this.video.paused) {
      void this.play();
    } else {
      this.pause();
    }
  }

  public seek(timeSeconds: number): void {
    if (!Number.isFinite(this.video.duration) || this.video.duration <= 0) return;
    const clamped = Math.max(0, Math.min(this.video.duration, timeSeconds));
    this.video.currentTime = clamped;
    this.emitState();
  }

  public setLoop(loop: boolean): void {
    this.video.loop = loop;
    this.emitState();
  }

  public setFpsCap(fps: FpsCap): void {
    this.fpsCap = fps;
    this.emitState();
  }

  public getState(): VideoState {
    return {
      isPlaying: !this.video.paused && !this.video.ended,
      currentTime: this.video.currentTime || 0,
      duration: Number.isFinite(this.video.duration) ? this.video.duration : 0,
      loop: this.video.loop,
      fpsCap: this.fpsCap,
      width: this.video.videoWidth || this.canvas.width,
      height: this.video.videoHeight || this.canvas.height,
    };
  }

  public captureCurrentFrame(): ImageBuffer | null {
    if (this.video.readyState < 2 || this.canvas.width === 0 || this.canvas.height === 0) {
      return null;
    }
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
    const imgData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
    const buffer: ImageBuffer = {
      width: this.canvas.width,
      height: this.canvas.height,
      data: imgData.data,
    };
    this.onFrameCallback?.(buffer, this.getState());
    return buffer;
  }

  private startLoop(): void {
    this.stopLoop();
    const tick = (now: number) => {
      const interval = 1000 / this.fpsCap;
      if (now - this.lastFrameTime >= interval) {
        this.lastFrameTime = now;
        this.captureCurrentFrame();
      }
      if (!this.video.paused && !this.video.ended) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private emitState(): void {
    this.onStateChange?.(this.getState());
  }

  public dispose(): void {
    this.stopLoop();
    this.video.pause();
    this.video.removeAttribute('src');
    this.video.load();
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.onFrameCallback = null;
    this.onStateChange = null;
  }
}
