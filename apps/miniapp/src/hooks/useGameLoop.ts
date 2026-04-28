import { useEffect, useRef } from 'react';

/**
 * Drives the game tick. Uses requestAnimationFrame so we coast with the UI;
 * pauses cleanly when `running` flips off.
 */
export function useGameLoop(running: boolean, onTick: (deltaMs: number) => void) {
  const lastRef = useRef<number | null>(null);
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (!running) {
      lastRef.current = null;
      return;
    }
    let raf = 0;
    const loop = (t: number) => {
      const last = lastRef.current ?? t;
      lastRef.current = t;
      const dt = t - last;
      if (dt > 0) onTickRef.current(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}
