import { useState } from 'react';
import { BookmarkPlus, Check, Sparkles, Trash2, X } from 'lucide-react';
import type { StudioPreset } from '../presets';

interface PresetManagerDrawerProps {
  open: boolean;
  presets: StudioPreset[];
  activePresetId: string | null;
  onClose: () => void;
  onApply: (preset: StudioPreset) => void;
  onSave: (name: string, description: string) => void;
  onDelete: (id: string) => void;
}

export function PresetManagerDrawer({
  open,
  presets,
  activePresetId,
  onClose,
  onApply,
  onSave,
  onDelete,
}: PresetManagerDrawerProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!open) return null;

  const builtinPresets = presets.filter((p) => p.builtin);
  const customPresets = presets.filter((p) => !p.builtin);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), description.trim());
    setName('');
    setDescription('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-sm bg-studio-panel border-l border-studio-border h-full flex flex-col shadow-2xl">
        <header className="flex items-center justify-between px-4 py-3 border-b border-studio-border">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">Studio Presets</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-studio-muted hover:text-white hover:bg-studio-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Save current settings as custom preset */}
        <form
          onSubmit={handleCreate}
          className="p-4 border-b border-studio-border/80 bg-studio-surface/40 space-y-2.5"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-studio-muted">
            Save Current Settings
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Preset name (e.g. Cyberpunk Braille)"
            className="w-full rounded-md bg-studio-bg border border-studio-border px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional short description"
            className="w-full rounded-md bg-studio-bg border border-studio-border px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save Preset</span>
          </button>
        </form>

        {/* Preset Lists */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 studio-scroll">
          {customPresets.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-studio-muted">
                Saved Custom Presets ({customPresets.length})
              </div>
              <div className="space-y-2">
                {customPresets.map((preset) => (
                  <PresetCard
                    key={preset.id}
                    preset={preset}
                    active={activePresetId === preset.id}
                    onApply={() => onApply(preset)}
                    onDelete={() => onDelete(preset.id)}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-studio-muted">
              Curated Built-in Presets
            </div>
            <div className="space-y-2">
              {builtinPresets.map((preset) => (
                <PresetCard
                  key={preset.id}
                  preset={preset}
                  active={activePresetId === preset.id}
                  onApply={() => onApply(preset)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PresetCardProps {
  preset: StudioPreset;
  active: boolean;
  onApply: () => void;
  onDelete?: () => void;
}

function PresetCard({ preset, active, onApply, onDelete }: PresetCardProps) {
  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        active
          ? 'border-cyan-400/70 bg-cyan-500/10'
          : 'border-studio-border bg-studio-surface/50 hover:border-slate-500'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onApply}
          className="text-left flex-1 min-w-0"
        >
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-white truncate">
              {preset.name}
            </span>
            {active && <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />}
          </div>
          <p className="text-[11px] text-studio-muted mt-0.5 leading-snug">
            {preset.description}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px] text-slate-400">
            <span className="rounded bg-studio-bg px-1.5 py-0.5 border border-studio-border/60">
              {preset.settings.charset}
            </span>
            <span className="rounded bg-studio-bg px-1.5 py-0.5 border border-studio-border/60">
              {preset.settings.color.mode}
            </span>
            <span className="rounded bg-studio-bg px-1.5 py-0.5 border border-studio-border/60">
              {preset.settings.cols}ch
            </span>
          </div>
        </button>

        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            title="Delete custom preset"
            className="p-1.5 rounded text-studio-muted hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
