import { RotateCcw } from 'lucide-react';
import type { ColorSettings, FilterSettings, RenderSettings } from '../../engine';
import { CharsetSection } from './CharsetSection';
import { ColorSection } from './ColorSection';
import { FiltersSection } from './FiltersSection';
import { ResolutionSection } from './ResolutionSection';

interface LeftInspectorProps {
  open: boolean;
  settings: RenderSettings;
  onUpdateSettings: (patch: Partial<RenderSettings>) => void;
  onUpdateFilters: (patch: Partial<FilterSettings>) => void;
  onUpdateColor: (patch: Partial<ColorSettings>) => void;
  onReset: () => void;
}

export function LeftInspector({
  open,
  settings,
  onUpdateSettings,
  onUpdateFilters,
  onUpdateColor,
  onReset,
}: LeftInspectorProps) {
  if (!open) return null;

  return (
    <aside className="w-72 shrink-0 border-r border-studio-border bg-studio-panel flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-studio-border/80">
        <span className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
          Inspector
        </span>
        <button
          type="button"
          onClick={onReset}
          title="Reset all settings (R)"
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-studio-muted hover:text-white hover:bg-studio-surface transition-colors"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3 studio-scroll">
        <CharsetSection settings={settings} onChange={onUpdateSettings} />
        <ResolutionSection settings={settings} onChange={onUpdateSettings} />
        <ColorSection
          settings={settings}
          onChangeColor={onUpdateColor}
          onChangeSettings={onUpdateSettings}
        />
        <FiltersSection filters={settings.filters} onChange={onUpdateFilters} />
      </div>
    </aside>
  );
}
