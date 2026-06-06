import { useEffect } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  callback: () => void;
  description?: string;
}

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
  shortcuts: KeyboardShortcut[];
}

/**
 * Custom hook for handling keyboard shortcuts
 * @param options Configuration object with shortcuts and enabled state
 */
export function useKeyboardShortcuts({ enabled = true, shortcuts }: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input, textarea, or contenteditable
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Find matching shortcut
      const shortcut = shortcuts.find(
        (s) =>
          s.key.toLowerCase() === event.key.toLowerCase() &&
          (s.ctrlKey === undefined || s.ctrlKey === event.ctrlKey) &&
          (s.shiftKey === undefined || s.shiftKey === event.shiftKey) &&
          (s.altKey === undefined || s.altKey === event.altKey) &&
          (s.metaKey === undefined || s.metaKey === event.metaKey)
      );

      if (shortcut) {
        event.preventDefault();
        shortcut.callback();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, shortcuts]);
}

/**
 * Hook specifically for hadith navigation shortcuts
 */
export function useHadithNavigationShortcuts(
  hadiths: any[],
  currentIndex: number,
  onNavigate: (index: number) => void
) {
  const shortcuts: KeyboardShortcut[] = [
    {
      key: 'j',
      callback: () => {
        // Next hadith
        if (currentIndex < hadiths.length - 1) {
          onNavigate(currentIndex + 1);
          scrollToHadith(currentIndex + 1);
        }
      },
      description: 'Next hadith',
    },
    {
      key: 'k',
      callback: () => {
        // Previous hadith
        if (currentIndex > 0) {
          onNavigate(currentIndex - 1);
          scrollToHadith(currentIndex - 1);
        }
      },
      description: 'Previous hadith',
    },
    {
      key: 'ArrowDown',
      callback: () => {
        // Next hadith (alternative)
        if (currentIndex < hadiths.length - 1) {
          onNavigate(currentIndex + 1);
          scrollToHadith(currentIndex + 1);
        }
      },
      description: 'Next hadith',
    },
    {
      key: 'ArrowUp',
      callback: () => {
        // Previous hadith (alternative)
        if (currentIndex > 0) {
          onNavigate(currentIndex - 1);
          scrollToHadith(currentIndex - 1);
        }
      },
      description: 'Previous hadith',
    },
  ];

  useKeyboardShortcuts({ shortcuts });
}

function scrollToHadith(index: number) {
  const element = document.querySelector(`[data-hadith-index="${index}"]`);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
