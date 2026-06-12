import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_RENDER_SETTINGS } from '../engine/defaults';
import {
  BUILTIN_PRESETS,
  deleteCustomPreset,
  getAllPresets,
  loadCustomPresets,
  saveCustomPreset,
} from '../presets';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('presets', () => {
  let storage: Storage;

  beforeEach(() => {
    storage = createMemoryStorage();
  });

  it('includes all curated built-in studio presets', () => {
    const names = BUILTIN_PRESETS.map((p) => p.name);
    expect(names).toContain('Retro CRT');
    expect(names).toContain('Blueprint Edge');
    expect(names).toContain('Braille High-Res');
    expect(names).toContain('Newspaper Dither');
    expect(names).toContain('Neon Matrix');
  });

  it('saves, loads, and deletes custom presets in storage', () => {
    const saved = saveCustomPreset(
      'My Vaporwave',
      {
        ...DEFAULT_RENDER_SETTINGS,
        cols: 140,
        charset: 'blocks',
      },
      'Custom vaporwave blocks',
      storage
    );

    expect(saved.builtin).toBe(false);
    expect(saved.name).toBe('My Vaporwave');

    const loaded = loadCustomPresets(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].settings.cols).toBe(140);
    expect(loaded[0].settings.charset).toBe('blocks');

    const all = getAllPresets(storage);
    expect(all.length).toBe(BUILTIN_PRESETS.length + 1);

    deleteCustomPreset(saved.id, storage);
    expect(loadCustomPresets(storage)).toHaveLength(0);
  });

  it('recovers gracefully from corrupted storage data', () => {
    storage.setItem('ascii-studio.custom-presets.v1', '{not-valid-json');
    expect(loadCustomPresets(storage)).toEqual([]);
  });
});
