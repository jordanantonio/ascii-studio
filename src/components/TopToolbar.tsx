import { useRef } from 'react';
import {
  Camera,
  CameraOff,
  Columns2,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import { BUILTIN_SAMPLES, type ActiveMediaSource, type SampleId } from '../media';
import type { StudioPreset } from '../presets';
import { ExportMenu } from './ExportMenu';

interface TopToolbarProps {
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  activeMedia: ActiveMediaSource;
  webcamActive: boolean;
  splitEnabled: boolean;
  onToggleSplit: () => void;
  onUploadFile: (file: File) => void;
  onSelectSample: (sampleId: SampleId) => void;
  onToggleWebcam: () => void;
  presets: StudioPreset[];
  activePresetId: string | null;
  onSelectPreset: (preset: StudioPreset) => void;
  onOpenPresetsDrawer: () => void;
  onOpenShortcuts: () => void;
  hasFrame: boolean;
  isRecording: boolean;
  onCopyText: () => void;
  onDownloadTxt: () => void;
  onDownloadAnsi: () => void;
  onCopyAnsi: () => void;
  onDownloadHtml: () => void;
  onDownloadPng: () => void;
  onToggleRecordWebm: () => void;
}

export function TopToolbar({
  inspectorOpen,
  onToggleInspector,
  activeMedia,
  webcamActive,
  splitEnabled,
  onToggleSplit,
  onUploadFile,
  onSelectSample,
  onToggleWebcam,
  presets,
  activePresetId,
  onSelectPreset,
  onOpenPresetsDrawer,
  onOpenShortcuts,
  hasFrame,
  isRecording,
  onCopyText,
  onDownloadTxt,
  onDownloadAnsi,
  onCopyAnsi,
  onDownloadHtml,
  onDownloadPng,
  onToggleRecordWebm,
}: TopToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="h-12 shrink-0 border-b border-studio-border bg-studio-panel/95 backdrop-blur flex items-center justify-between px-3 gap-2 z-30">
      {/* Left: Brand & Inspector Toggle */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleInspector}
          title={inspectorOpen ? 'Collapse inspector' : 'Expand inspector'}
          className="p-1.5 rounded-md text-studio-muted hover:text-white hover:bg-studio-surface transition-colors"
        >
          {inspectorOpen ? (
            <PanelLeftClose className="h-4 w-4" />
          ) : (
            <PanelLeftOpen className="h-4 w-4" />
          )}
        </button>

        <div className="flex items-center gap-2 pr-2 border-r border-studio-border/80">
          <div className="h-6 w-6 rounded bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center font-mono text-xs font-bold text-cyan-300">
            #
          </div>
          <span className="font-semibold text-sm tracking-tight text-white hidden md:inline">
            ASCII Studio
          </span>
        </div>

        {/* Upload Media */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadFile(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-md border border-studio-border bg-studio-surface px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60 hover:text-white transition-colors"
        >
          <Upload className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* Built-in Samples */}
        <div className="hidden lg:flex items-center rounded-md border border-studio-border bg-studio-surface p-0.5">
          {BUILTIN_SAMPLES.map((sample) => {
            const active = activeMedia.kind === 'sample' && activeMedia.sampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => onSelectSample(sample.id)}
                title={sample.description}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                    : 'text-studio-muted hover:text-slate-100'
                }`}
              >
                {sample.name.split(' ')[1] ?? sample.name}
              </button>
            );
          })}
        </div>

        {/* Webcam Toggle */}
        <button
          type="button"
          onClick={onToggleWebcam}
          title={webcamActive ? 'Stop webcam' : 'Start live webcam ASCII'}
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            webcamActive
              ? 'border-rose-500/60 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
              : 'border-studio-border bg-studio-surface text-slate-200 hover:border-slate-500 hover:text-white'
          }`}
        >
          {webcamActive ? (
            <CameraOff className="h-3.5 w-3.5 text-rose-400" />
          ) : (
            <Camera className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span className="hidden sm:inline">{webcamActive ? 'Stop Cam' : 'Webcam'}</span>
        </button>
      </div>

      {/* Center: Quick Preset Selector */}
      <div className="hidden xl:flex items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-cyan-400/80" />
        <select
          aria-label="Studio preset"
          value={activePresetId ?? ''}
          onChange={(e) => {
            const preset = presets.find((p) => p.id === e.target.value);
            if (preset) onSelectPreset(preset);
          }}
          className="rounded-md bg-studio-surface border border-studio-border px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 max-w-[180px]"
        >
          <option value="" disabled className="bg-studio-panel">
            Custom Settings...
          </option>
          {presets.map((p) => (
            <option key={p.id} value={p.id} className="bg-studio-panel">
              {p.builtin ? p.name : `★ ${p.name}`}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onOpenPresetsDrawer}
          title="Manage & save presets"
          className="inline-flex items-center gap-1 rounded-md border border-studio-border bg-studio-surface px-2 py-1.5 text-xs text-slate-300 hover:text-white hover:border-slate-500 transition-colors"
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Presets</span>
        </button>
      </div>

      {/* Right: Split Compare, Shortcuts Help, Export */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleSplit}
          title="Toggle before/after split comparison"
          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
            splitEnabled
              ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
              : 'border-studio-border bg-studio-surface text-slate-300 hover:text-white hover:border-slate-500'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Compare</span>
        </button>

        <button
          type="button"
          onClick={onOpenShortcuts}
          title="Keyboard shortcuts (?)"
          className="p-1.5 rounded-md border border-studio-border bg-studio-surface text-studio-muted hover:text-white hover:border-slate-500 transition-colors"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>

        <ExportMenu
          disabled={!hasFrame}
          isRecording={isRecording}
          onCopyText={onCopyText}
          onDownloadTxt={onDownloadTxt}
          onDownloadAnsi={onDownloadAnsi}
          onCopyAnsi={onCopyAnsi}
          onDownloadHtml={onDownloadHtml}
          onDownloadPng={onDownloadPng}
          onToggleRecordWebm={onToggleRecordWebm}
        />
      </div>
    </header>
  );
}
