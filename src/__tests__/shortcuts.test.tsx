import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

const handlers = {
  onTogglePlay: vi.fn(),
  onCopyText: vi.fn(),
  onToggleInvert: vi.fn(),
  onZoomIn: vi.fn(),
  onZoomOut: vi.fn(),
  onReset: vi.fn(),
  onToggleHelp: vi.fn(),
};

function Workspace() {
  useKeyboardShortcuts(handlers);
  return <><button>Upload</button><input /></>;
}

function press(key: string, target: Element = document.body, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('studio shortcuts', () => {
  const container = document.createElement('div');
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    document.body.append(container);
    root = createRoot(container);
    act(() => root.render(<Workspace />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('leaves Space available for native button activation', () => {
    expect(press(' ', container.querySelector('button')!)).toBe(false);
    expect(handlers.onTogglePlay).not.toHaveBeenCalled();
    expect(press(' ')).toBe(true);
    expect(handlers.onTogglePlay).toHaveBeenCalledOnce();
  });

  it('ignores text entry, browser commands and IME composition', () => {
    expect(press('c', container.querySelector('input')!)).toBe(false);
    expect(press('c', document.body, { metaKey: true })).toBe(false);
    expect(press('c', document.body, { ctrlKey: true })).toBe(false);
    expect(press('c', document.body, { isComposing: true })).toBe(false);
    expect(handlers.onCopyText).not.toHaveBeenCalled();
  });

  it('opens help with ? and removes the listener when the workspace closes', () => {
    expect(press('?')).toBe(true);
    act(() => root.render(null));
    expect(press('?')).toBe(false);
    expect(handlers.onToggleHelp).toHaveBeenCalledOnce();
  });
});
