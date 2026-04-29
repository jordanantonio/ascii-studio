import { Type } from 'lucide-react';
import {
  CHARSET_LIST,
  resolveCharsetChars,
  type CharsetId,
  type LuminanceMode,
  type RenderSettings,
} from '../../engine';
import { SectionCard, SelectControl } from '../Controls';

interface CharsetSectionProps {
  settings: RenderSettings;
  onChange: (patch: Partial<RenderSettings>) => void;
}

const LUMINANCE_OPTIONS: { value: LuminanceMode; label: string }[] = [
  { value: 'rec709', label: 'Rec.709 (Perceptual HD)' },
  { value: 'rec601', label: 'Rec.601 (Classic TV)' },
  { value: 'average', label: 'Average (RGB Mean)' },
];

export function CharsetSection({ settings, onChange }: CharsetSectionProps) {
  const activeRamp = resolveCharsetChars(settings.charset, settings.customCharset);

  return (
    <SectionCard title="Character Ramp" icon={<Type className="h-3.5 w-3.5 text-cyan-400" />}>
      <SelectControl<CharsetId>
        label="Charset Preset"
        value={settings.charset}
        options={[
          ...CHARSET_LIST.map((c) => ({ value: c.id, label: c.name })),
          { value: 'custom', label: 'Custom Ramp...' },
        ]}
        onChange={(charset) => onChange({ charset })}
      />

      {settings.charset === 'custom' && (
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-studio-muted">
            Darkest → Brightest characters
          </label>
          <input
            type="text"
            value={settings.customCharset}
            onChange={(e) => onChange({ customCharset: e.target.value })}
            placeholder=" .:-=+*#%@"
            className="w-full rounded-md bg-studio-bg border border-studio-border px-2.5 py-1.5 font-mono text-xs text-cyan-200 focus:outline-none focus:border-cyan-400"
          />
        </div>
      )}

      {/* Visual Ramp Preview */}
      <div className="rounded bg-studio-bg/90 border border-studio-border/60 px-2 py-1.5 font-mono text-[11px] text-slate-300 truncate tracking-wider">
        {settings.charset === 'braille'
          ? '2×4 Unicode Braille (256 dot combinations)'
          : activeRamp.join('')}
      </div>

      <SelectControl<LuminanceMode>
        label="Luminance Model"
        value={settings.luminanceMode}
        options={LUMINANCE_OPTIONS}
        onChange={(luminanceMode) => onChange({ luminanceMode })}
      />
    </SectionCard>
  );
}
