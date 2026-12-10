import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('sumit_portfolio_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  });

  const [isPulling, setIsPulling] = useState(false);
  const [isCordHovered, setIsCordHovered] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('sumit_portfolio_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback((originRect) => {
    if (isTransitioning) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';

    // Calculate the reveal origin from the toggle knob position
    let x = window.innerWidth - 80;
    let y = 40;
    if (originRect) {
      x = originRect.x + originRect.width / 2;
      y = originRect.y + originRect.height / 2;
    }

    // Instant switch if reduced motion or no View Transitions API
    if (prefersReducedMotion || !document.startViewTransition) {
      setTheme(nextTheme);
      return;
    }

    setIsTransitioning(true);

    // Store the origin coordinates for the CSS animation
    document.documentElement.style.setProperty('--reveal-x', `${x}px`);
    document.documentElement.style.setProperty('--reveal-y', `${y}px`);

    const transition = document.startViewTransition(() => {
      // flushSync ensures React commits the DOM update synchronously
      // so the View Transitions API can capture the new state snapshot
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    transition.ready.then(() => {
      // Calculate the maximum radius needed to cover the entire viewport
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      // Animate the NEW state snapshot with an expanding circle clip-path
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 800,
          easing: 'cubic-bezier(0.4, 0, 0.15, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });

    transition.finished.then(() => {
      setIsTransitioning(false);
    });
  }, [theme, isTransitioning]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isPulling,
        setIsPulling,
        isCordHovered,
        setIsCordHovered,
        isTransitioning,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

// Intentional co-located hook export for ThemeProvider consumers
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
