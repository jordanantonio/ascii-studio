import { Grid3X3 } from 'lucide-react';
import type { RenderSettings } from '../../engine';
import { SectionCard, SliderControl } from '../Controls';

interface ResolutionSectionProps {
  settings: RenderSettings;
  onChange: (patch: Partial<RenderSettings>) => void;
}

export function ResolutionSection({ settings, onChange }: ResolutionSectionProps) {
  return (
    <SectionCard title="Grid & Typography" icon={<Grid3X3 className="h-3.5 w-3.5 text-cyan-400" />}>
      <SliderControl
        label="Resolution (Columns)"
        value={settings.cols}
        min={24}
        max={240}
        step={2}
        suffix=" ch"
        onChange={(cols) => onChange({ cols })}
      />

      <SliderControl
        label="Font Size"
        value={settings.fontSize}
        min={6}
        max={22}
        step={1}
        suffix=" px"
        onChange={(fontSize) => onChange({ fontSize })}
      />

      <SliderControl
        label="Char Aspect Ratio"
        value={settings.charAspectRatio}
        min={0.35}
        max={0.85}
        step={0.02}
        onChange={(charAspectRatio) => onChange({ charAspectRatio })}
      />

      <SliderControl
        label="Line Height"
        value={settings.lineHeight}
        min={0.9}
        max={1.4}
        step={0.02}
        onChange={(lineHeight) => onChange({ lineHeight })}
      />
    </SectionCard>
  );
}
