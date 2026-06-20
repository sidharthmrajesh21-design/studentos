import { useState, useEffect, useCallback } from 'react';

const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
];

export function useKonami(): boolean {
  const [active, setActive] = useState(false);
  const [, setSequence] = useState<string[]>([]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    setSequence(prev => {
      const next = [...prev, e.key].slice(-KONAMI_CODE.length);
      if (next.length === KONAMI_CODE.length && next.every((k, i) => k === KONAMI_CODE[i])) {
        setActive(a => !a);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return active;
}
