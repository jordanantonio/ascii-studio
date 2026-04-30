import { Palette } from 'lucide-react';
import {
  COLOR_MODES,
  type ColorMode,
  type ColorSettings,
  type RenderSettings,
} from '../../engine';
import { SectionCard, SelectControl, ToggleControl } from '../Controls';

interface ColorSectionProps {
  settings: RenderSettings;
  onChangeColor: (patch: Partial<ColorSettings>) => void;
  onChangeSettings: (patch: Partial<RenderSettings>) => void;
}

export function ColorSection({
  settings,
  onChangeColor,
  onChangeSettings,
}: ColorSectionProps) {
  const { color } = settings;

  const handleModeChange = (mode: ColorMode) => {
    const meta = COLOR_MODES.find((m) => m.id === mode);
    onChangeColor({
      mode,
      background: meta?.defaultBackground ?? color.background,
    });
  };

  return (
    <SectionCard title="Color & CRT" icon={<Palette className="h-3.5 w-3.5 text-cyan-400" />}>
      <SelectControl<ColorMode>
        label="Color Palette"
        value={color.mode}
        options={COLOR_MODES.map((m) => ({ value: m.id, label: m.name }))}
        onChange={handleModeChange}
      />

      <div className="grid grid-cols-2 gap-2">
        {color.mode === 'monochrome' && (
          <ColorPickerField
            label="Foreground"
            value={color.foreground}
            onChange={(foreground) => onChangeColor({ foreground })}
          />
        )}

        {color.mode === 'duotone' && (
          <>
            <ColorPickerField
              label="Shadow"
              value={color.duotoneDark}
              onChange={(duotoneDark) => onChangeColor({ duotoneDark })}
            />
            <ColorPickerField
              label="Highlight"
              value={color.duotoneLight}
              onChange={(duotoneLight) => onChangeColor({ duotoneLight })}
            />
          </>
        )}

        <ColorPickerField
          label="Background"
          value={color.background}
          onChange={(background) => onChangeColor({ background })}
        />
      </div>

      <div className="pt-1 border-t border-studio-border/60 space-y-2">
        <ToggleControl
          label="CRT Scanlines"
          description="Retro horizontal scanlines & vignette"
          checked={settings.crtScanlines}
          onChange={(crtScanlines) => onChangeSettings({ crtScanlines })}
        />
        <ToggleControl
          label="Phosphor Glow"
          description="Soft bloom halo around bright glyphs"
          checked={settings.crtGlow}
          onChange={(crtGlow) => onChangeSettings({ crtGlow })}
        />
      </div>
    </SectionCard>
  );
}

interface ColorPickerFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}

function ColorPickerField({ label, value, onChange }: ColorPickerFieldProps) {
  return (
    <label className="flex flex-col gap-1 cursor-pointer">
      <span className="text-[11px] text-studio-muted">{label}</span>
      <div className="flex items-center gap-1.5 rounded-md border border-studio-border bg-studio-bg px-2 py-1">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-4 w-4 rounded border-0 bg-transparent cursor-pointer p-0"
        />
        <span className="font-mono text-[11px] text-slate-300 uppercase">{value}</span>
      </div>
    </label>
  );
}
