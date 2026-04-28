import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type ColorTheme = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'cyan' | 'red' | 'yellow';
export type Mode = 'light' | 'dark';

interface ThemeContextType {
  colorTheme: ColorTheme;
  mode: Mode;
  setColorTheme: (theme: ColorTheme) => void;
  setMode: (mode: Mode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themeColors: Record<ColorTheme, { primary: string; secondary: string; accent: string }> = {
  blue: { primary: '59, 130, 246', secondary: '99, 102, 241', accent: '14, 165, 233' },
  purple: { primary: '139, 92, 246', secondary: '168, 85, 247', accent: '192, 132, 252' },
  green: { primary: '34, 197, 94', secondary: '16, 185, 129', accent: '52, 211, 153' },
  orange: { primary: '249, 115, 22', secondary: '245, 158, 11', accent: '251, 191, 36' },
  pink: { primary: '236, 72, 153', secondary: '244, 114, 182', accent: '251, 113, 133' },
  cyan: { primary: '6, 182, 212', secondary: '34, 211, 238', accent: '103, 232, 249' },
  red: { primary: '239, 68, 68', secondary: '248, 113, 113', accent: '252, 165, 165' },
  yellow: { primary: '234, 179, 8', secondary: '250, 204, 21', accent: '253, 224, 71' },
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [colorTheme, setColorTheme] = useState<ColorTheme>(() => {
    const saved = localStorage.getItem('colorTheme');
    return (saved as ColorTheme) || 'blue';
  });

  const [mode, setMode] = useState<Mode>(() => {
    const saved = localStorage.getItem('mode');
    if (saved) return saved as Mode;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    localStorage.setItem('colorTheme', colorTheme);
    localStorage.setItem('mode', mode);

    const root = document.documentElement;
    const colors = themeColors[colorTheme];

    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-secondary', colors.secondary);
    root.style.setProperty('--color-accent', colors.accent);

    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [colorTheme, mode]);

  const toggleMode = () => setMode(m => m === 'light' ? 'dark' : 'light');

  return (
    <ThemeContext.Provider value={{ colorTheme, mode, setColorTheme, setMode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
