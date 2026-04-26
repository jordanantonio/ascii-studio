import { DEFAULT_RENDER_SETTINGS } from '../engine/defaults';
import type { RenderSettings } from '../engine/types';
import { BUILTIN_PRESETS, type StudioPreset } from './builtinPresets';

const STORAGE_KEY = 'ascii-studio.custom-presets.v1';

/**
 * Safely read custom presets from localStorage.
 */
export function loadCustomPresets(storage: Storage | undefined = getStorage()): StudioPreset[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is StudioPreset => isValidPreset(item))
      .map((item) => ({
        ...item,
        builtin: false,
        settings: mergeWithDefaults(item.settings),
      }));
  } catch {
    return [];
  }
}

/**
 * Save a new custom preset and persist to localStorage.
 */
export function saveCustomPreset(
  name: string,
  settings: RenderSettings,
  description: string = 'Custom user preset',
  storage: Storage | undefined = getStorage()
): StudioPreset {
  const trimmedName = name.trim() || 'Untitled Preset';
  const preset: StudioPreset = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmedName,
    description: description.trim() || 'Custom user preset',
    builtin: false,
    createdAt: Date.now(),
    settings: structuredCloneSettings(settings),
  };

  const existing = loadCustomPresets(storage);
  const updated = [preset, ...existing];
  persistCustomPresets(updated, storage);
  return preset;
}

/**
 * Delete a custom preset by ID. Built-in presets cannot be deleted.
 */
export function deleteCustomPreset(
  id: string,
  storage: Storage | undefined = getStorage()
): StudioPreset[] {
  const existing = loadCustomPresets(storage);
  const updated = existing.filter((p) => p.id !== id);
  persistCustomPresets(updated, storage);
  return updated;
}

/**
 * Return all presets (built-in first, then user custom presets).
 */
export function getAllPresets(storage: Storage | undefined = getStorage()): StudioPreset[] {
  return [...BUILTIN_PRESETS, ...loadCustomPresets(storage)];
}

/**
 * Deep clone RenderSettings safely without relying on non-standard globals.
 */
export function structuredCloneSettings(settings: RenderSettings): RenderSettings {
  return {
    ...settings,
    filters: { ...settings.filters },
    color: { ...settings.color },
  };
}

function mergeWithDefaults(partial: Partial<RenderSettings> | undefined): RenderSettings {
  return {
    ...DEFAULT_RENDER_SETTINGS,
    ...partial,
    filters: {
      ...DEFAULT_RENDER_SETTINGS.filters,
      ...(partial?.filters ?? {}),
    },
    color: {
      ...DEFAULT_RENDER_SETTINGS.color,
      ...(partial?.color ?? {}),
    },
  };
}

function persistCustomPresets(
  presets: StudioPreset[],
  storage: Storage | undefined
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch {
    // Ignore quota exceeded errors gracefully
  }
}

function isValidPreset(value: unknown): value is StudioPreset {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.settings === 'object' &&
    candidate.settings !== null
  );
}

function getStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}
