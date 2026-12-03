import { useEffect, useState } from 'react';

interface ViewportState {
  width: number;
  height: number;
  /** True when the viewport is taller than it is wide. */
  isPortrait: boolean;
  /** True when the short edge is below the tactical breakpoint. */
  isNarrow: boolean;
}

function read(): ViewportState {
  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    isPortrait: height > width,
    isNarrow: Math.min(width, height) < 500,
  };
}

/**
 * Tracks viewport orientation for the landscape-first game shell.
 * Uses matchMedia for orientation changes plus resize for safety.
 */
export function useLandscape(): ViewportState {
  const [state, setState] = useState<ViewportState>(() =>
    typeof window === 'undefined'
      ? { width: 0, height: 0, isPortrait: false, isNarrow: false }
      : read(),
  );

  useEffect(() => {
    const update = () => setState(read());

    const orientationQuery = window.matchMedia('(orientation: portrait)');
    orientationQuery.addEventListener('change', update);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);

    return () => {
      orientationQuery.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return state;
}