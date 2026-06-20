import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((prev: T) => T)) => {
    setStoredValue(prev => {
      const valueToStore = value instanceof Function ? value(prev) : value;
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      return valueToStore;
    });
  }, [key]);

  return [storedValue, setValue];
}

export function useAutoReset(callback: () => void) {
  useEffect(() => {
    const lastReset = localStorage.getItem('studentos_last_reset');
    const today = new Date().toISOString().split('T')[0];
    if (lastReset !== today) {
      callback();
      localStorage.setItem('studentos_last_reset', today);
    }

    const checkMidnight = setInterval(() => {
      const now = new Date();
      if (now.getHours() === 0 && now.getMinutes() === 0) {
        callback();
        localStorage.setItem('studentos_last_reset', now.toISOString().split('T')[0]);
      }
    }, 30000);

    return () => clearInterval(checkMidnight);
  }, [callback]);
}
