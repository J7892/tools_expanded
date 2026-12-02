import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';

const THEME_KEY = 'localkit-theme';
const FAV_KEY = 'localkit-favorites';
const DISABLED_KEY = 'localkit-disabled-tools';

function readJsonArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function applyThemeChoice(choice: ThemeChoice): void {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // ignore
  }
  const dark =
    choice === 'dark' ||
    (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function useAppPreferences() {
  const [theme, setThemeState] = useState<ThemeChoice>(() => {
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (v === 'light' || v === 'dark' || v === 'system') return v;
    } catch {
      // ignore
    }
    return 'system';
  });

  const [favorites, setFavorites] = useState<string[]>(() => readJsonArray(FAV_KEY));
  const [disabledTools, setDisabledTools] = useState<string[]>(() => readJsonArray(DISABLED_KEY));

  useEffect(() => {
    applyThemeChoice(theme);
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeChoice('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const setTheme = useCallback((next: ThemeChoice) => {
    setThemeState(next);
  }, []);

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleToolEnabled = useCallback((toolId: string) => {
    setDisabledTools((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      try {
        localStorage.setItem(DISABLED_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const resetPreferences = useCallback(() => {
    setFavorites([]);
    setDisabledTools([]);
    setThemeState('system');
    try {
      localStorage.removeItem(FAV_KEY);
      localStorage.removeItem(DISABLED_KEY);
      localStorage.removeItem(THEME_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    theme,
    setTheme,
    favorites,
    toggleFavorite,
    disabledTools,
    disabledSet: new Set(disabledTools),
    toggleToolEnabled,
    resetPreferences,
  };
}
