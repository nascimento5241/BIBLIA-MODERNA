import { useState, useEffect, useLayoutEffect } from 'react';

type Theme = 'light' | 'dark' | 'system';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;


export function useTheme() {
  const [theme, setTheme] = useState<Theme>('system');
  
  // Set initial theme from localStorage on client
  useIsomorphicLayoutEffect(() => {
     setTheme((localStorage.getItem('theme') as Theme) || 'system');
  }, [])


  useIsomorphicLayoutEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (t: Theme) => {
        if (t === 'system') {
            if (prefersDark.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        } else if (t === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }

    applyTheme(theme);
    localStorage.setItem('theme', theme);

    const onMediaChange = () => {
        if (theme === 'system') {
            applyTheme('system');
        }
    }
    
    prefersDark.addEventListener('change', onMediaChange);
    return () => prefersDark.removeEventListener('change', onMediaChange);

  }, [theme]);

  return { theme, setTheme };
}
