import { useEffect, useRef } from 'react';
import { shortcutId } from '../lib/keys';

export interface Shortcut {
  press: () => void;
  /** Para atajos que actúan mientras se mantiene la tecla. */
  release?: () => void;
  /** Repetir si la tecla se deja pulsada. */
  repeat?: boolean;
}

export function useShortcuts(shortcuts: Record<string, Shortcut>) {
  const latest = useRef(shortcuts);
  latest.current = shortcuts;

  useEffect(() => {
    // Por tecla física: al soltar AltGr antes, e.key ya no coincide.
    const held = new Map<string, () => void>();

    const down = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      const id = shortcutId(
        {
          key: e.key,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          altKey: e.altKey,
          shiftKey: e.shiftKey,
          altGraph: e.getModifierState('AltGraph'),
        },
        {
          tag: el.tagName,
          type: (el as HTMLInputElement).type,
          editable: el.isContentEditable,
          scrollsSideways: el.hasAttribute('data-scrollable') && el.scrollWidth > el.clientWidth,
        },
      );
      const shortcut = id === null ? undefined : latest.current[id];
      if (!shortcut) return;
      e.preventDefault();
      if (e.repeat && !shortcut.repeat) return;
      shortcut.press();
      if (shortcut.release) held.set(e.code, shortcut.release);
    };

    const up = (e: KeyboardEvent) => {
      held.get(e.code)?.();
      held.delete(e.code);
    };

    const releaseAll = () => {
      held.forEach((release) => release());
      held.clear();
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', releaseAll);
    };
  }, []);
}
