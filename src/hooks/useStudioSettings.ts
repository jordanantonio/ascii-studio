import { useCallback, useState } from 'react';
import { DEFAULT_RENDER_SETTINGS } from '../engine/defaults';
import type { ColorSettings, FilterSettings, RenderSettings } from '../engine/types';
import {
  BUILTIN_PRESETS,
  deleteCustomPreset,
  getAllPresets,
  saveCustomPreset,
  structuredCloneSettings,
  type StudioPreset,
} from '../presets';

export function useStudioSettings() {
  const [settings, setSettings] = useState<RenderSettings>(() =>
    structuredCloneSettings(DEFAULT_RENDER_SETTINGS)
  );
  const [presets, setPresets] = useState<StudioPreset[]>(() => getAllPresets());
  const [activePresetId, setActivePresetId] = useState<string | null>(
    BUILTIN_PRESETS[0].id
  );

  const updateSettings = useCallback((patch: Partial<RenderSettings>) => {
    setActivePresetId(null);
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateFilters = useCallback((patch: Partial<FilterSettings>) => {
    setActivePresetId(null);
    setSettings((prev) => ({
      ...prev,
      filters: { ...prev.filters, ...patch },
    }));
  }, []);

  const updateColor = useCallback((patch: Partial<ColorSettings>) => {
    setActivePresetId(null);
    setSettings((prev) => ({
      ...prev,
      color: { ...prev.color, ...patch },
    }));
  }, []);

  const toggleInvert = useCallback(() => {
    setActivePresetId(null);
    setSettings((prev) => ({
      ...prev,
      filters: { ...prev.filters, invert: !prev.filters.invert },
    }));
  }, []);

  const applyPreset = useCallback((preset: StudioPreset) => {
    setSettings(structuredCloneSettings(preset.settings));
    setActivePresetId(preset.id);
  }, []);

  const savePreset = useCallback(
    (name: string, description?: string) => {
      const created = saveCustomPreset(name, settings, description);
      setPresets(getAllPresets());
      setActivePresetId(created.id);
      return created;
    },
    [settings]
  );

  const removePreset = useCallback((id: string) => {
    deleteCustomPreset(id);
    setPresets(getAllPresets());
    setActivePresetId((prev) => (prev === id ? null : prev));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(structuredCloneSettings(DEFAULT_RENDER_SETTINGS));
    setActivePresetId(BUILTIN_PRESETS[0].id);
  }, []);

  return {
    settings,
    presets,
    activePresetId,
    updateSettings,
    updateFilters,
    updateColor,
    toggleInvert,
    applyPreset,
    savePreset,
    removePreset,
    resetSettings,
  };
}
