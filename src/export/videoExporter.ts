/**
 * Records an HTMLCanvasElement stream into a WebM video Blob using MediaRecorder.
 */
export class CanvasVideoRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private mimeType = 'video/webm';

  public static isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof MediaRecorder !== 'undefined' &&
      typeof HTMLCanvasElement !== 'undefined' &&
      'captureStream' in HTMLCanvasElement.prototype
    );
  }

  public start(canvas: HTMLCanvasElement, fps: number = 30): void {
    if (!CanvasVideoRecorder.isSupported()) {
      throw new Error('WebM recording is not supported in this browser.');
    }

    this.chunks = [];
    this.stream = canvas.captureStream(fps);

    const preferredTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    this.mimeType =
      preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) ?? 'video/webm';

    this.recorder = new MediaRecorder(this.stream, {
      mimeType: this.mimeType,
      videoBitsPerSecond: 6_000_000,
    });

    this.recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.recorder.start(100);
  }

  public isRecording(): boolean {
    return this.recorder !== null && this.recorder.state === 'recording';
  }

  public async stop(): Promise<Blob> {
    if (!this.recorder) {
      throw new Error('No active recording to stop.');
    }

    const recorder = this.recorder;
    return new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.mimeType });
        this.cleanup();
        resolve(blob);
      };
      recorder.onerror = () => {
        this.cleanup();
        reject(new Error('An error occurred while recording WebM video.'));
      };
      recorder.stop();
    });
  }

  private cleanup(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }
    this.recorder = null;
    this.chunks = [];
  }
}
