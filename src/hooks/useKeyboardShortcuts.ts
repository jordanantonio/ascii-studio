import { useEffect } from 'react';

export interface StudioShortcutHandlers {
  onTogglePlay: () => void;
  onCopyText: () => void;
  onToggleInvert: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleHelp: () => void;
}

/**
 * Registers global studio keyboard shortcuts while ignoring events targeting form controls.
 */
export function useKeyboardShortcuts(handlers: StudioShortcutHandlers): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      switch (event.key) {
        case ' ':
          if (target?.tagName === 'BUTTON') return;
          event.preventDefault();
          handlers.onTogglePlay();
          break;
        case 'c':
        case 'C':
          event.preventDefault();
          handlers.onCopyText();
          break;
        case 'i':
        case 'I':
          event.preventDefault();
          handlers.onToggleInvert();
          break;
        case '+':
        case '=':
          event.preventDefault();
          handlers.onZoomIn();
          break;
        case '-':
        case '_':
          event.preventDefault();
          handlers.onZoomOut();
          break;
        case 'r':
        case 'R':
          event.preventDefault();
          handlers.onReset();
          break;
        case '?':
          event.preventDefault();
          handlers.onToggleHelp();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
