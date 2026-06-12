import { Pause, Play, Repeat } from 'lucide-react';
import { FPS_CAP_OPTIONS, type ActiveMediaSource, type FpsCap, type VideoState } from '../media';

interface VideoTransportBarProps {
  activeMedia: ActiveMediaSource;
  videoState: VideoState | null;
  samplePlaying: boolean;
  fpsCap: FpsCap;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onToggleLoop: () => void;
  onChangeFpsCap: (fps: FpsCap) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function VideoTransportBar({
  activeMedia,
  videoState,
  samplePlaying,
  fpsCap,
  onTogglePlay,
  onSeek,
  onToggleLoop,
  onChangeFpsCap,
}: VideoTransportBarProps) {
  if (activeMedia.kind === 'image') {
    return null;
  }

  const isVideo = activeMedia.kind === 'video' && videoState !== null;
  const isWebcam = activeMedia.kind === 'webcam';
  const isPlaying = isVideo ? videoState.isPlaying : samplePlaying;

  return (
    <div className="h-12 shrink-0 border-t border-studio-border bg-studio-panel/95 px-4 flex items-center gap-3 z-20">
      {/* Play / Pause (Video or Procedural Sample) */}
      {!isWebcam ? (
        <button
          type="button"
          onClick={onTogglePlay}
          title="Play / Pause (Space)"
          className="h-8 w-8 rounded-md bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 hover:bg-cyan-500/25 flex items-center justify-center transition-colors shrink-0"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
          )}
        </button>
      ) : (
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-rose-500/15 border border-rose-500/40">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
          <span className="font-mono text-[11px] font-semibold text-rose-300 uppercase">
            Live Webcam
          </span>
        </div>
      )}

      {/* Timeline Scrubber (Video) or Procedural Status */}
      {isVideo ? (
        <div className="flex-1 flex items-center gap-3 min-w-0">
          <span className="font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
            {formatTime(videoState.currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0.1, videoState.duration)}
            step={0.05}
            value={videoState.currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            aria-label="Video timeline scrubber"
            className="studio-slider flex-1"
          />
          <span className="font-mono text-[11px] text-studio-muted tabular-nums shrink-0">
            {formatTime(videoState.duration)}
          </span>
        </div>
      ) : (
        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="text-xs text-slate-300 truncate font-medium">
            {activeMedia.name}
          </span>
          {activeMedia.kind === 'sample' && (
            <span className="text-[11px] text-studio-muted hidden sm:inline">
              Procedural real-time shader • Press Space to {samplePlaying ? 'pause' : 'resume'}
            </span>
          )}
        </div>
      )}

      {/* Loop Toggle (Video) */}
      {isVideo && (
        <button
          type="button"
          onClick={onToggleLoop}
          title={videoState.loop ? 'Loop enabled' : 'Loop disabled'}
          className={`p-1.5 rounded-md border transition-colors ${
            videoState.loop
              ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300'
              : 'border-studio-border bg-studio-surface text-studio-muted hover:text-white'
          }`}
        >
          <Repeat className="h-3.5 w-3.5" />
        </button>
      )}

      {/* FPS Cap Selector */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-studio-muted hidden sm:inline">
          FPS Cap
        </span>
        <div className="flex items-center rounded-md border border-studio-border bg-studio-surface p-0.5">
          {FPS_CAP_OPTIONS.map((fps) => (
            <button
              key={fps}
              type="button"
              onClick={() => onChangeFpsCap(fps)}
              className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors ${
                fpsCap === fps
                  ? 'bg-cyan-500/20 text-cyan-200 font-semibold'
                  : 'text-studio-muted hover:text-slate-200'
              }`}
            >
              {fps}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
