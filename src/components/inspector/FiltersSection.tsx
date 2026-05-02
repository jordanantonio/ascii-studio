import { SlidersHorizontal } from 'lucide-react';
import type { FilterSettings } from '../../engine';
import { SectionCard, SliderControl, ToggleControl } from '../Controls';

interface FiltersSectionProps {
  filters: FilterSettings;
  onChange: (patch: Partial<FilterSettings>) => void;
}

export function FiltersSection({ filters, onChange }: FiltersSectionProps) {
  return (
    <SectionCard
      title="Image Filters"
      icon={<SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />}
    >
      <SliderControl
        label="Brightness"
        value={filters.brightness}
        min={-100}
        max={100}
        step={1}
        onChange={(brightness) => onChange({ brightness })}
      />

      <SliderControl
        label="Contrast"
        value={filters.contrast}
        min={-100}
        max={100}
        step={1}
        onChange={(contrast) => onChange({ contrast })}
      />

      <SliderControl
        label="Saturation"
        value={filters.saturation}
        min={-100}
        max={100}
        step={1}
        onChange={(saturation) => onChange({ saturation })}
      />

      <SliderControl
        label="Gamma"
        value={filters.gamma}
        min={0.3}
        max={2.6}
        step={0.05}
        onChange={(gamma) => onChange({ gamma })}
      />

      <div className="pt-1 border-t border-studio-border/60 space-y-2.5">
        <ToggleControl
          label="Invert Luminance"
          description="Swap light and dark ramps (shortcut: I)"
          checked={filters.invert}
          onChange={(invert) => onChange({ invert })}
        />

        <ToggleControl
          label="Sobel Edge Outline"
          description="Extract directional contour glyphs (| - / \\)"
          checked={filters.edgeDetection}
          onChange={(edgeDetection) => onChange({ edgeDetection })}
        />

        {filters.edgeDetection && (
          <SliderControl
            label="Edge Threshold"
            value={filters.edgeThreshold}
            min={10}
            max={200}
            step={1}
            onChange={(edgeThreshold) => onChange({ edgeThreshold })}
          />
        )}

        <ToggleControl
          label="Floyd-Steinberg Dither"
          description="Error-diffusion halftone quantization"
          checked={filters.dithering}
          onChange={(dithering) => onChange({ dithering })}
        />
      </div>
    </SectionCard>
  );
}
