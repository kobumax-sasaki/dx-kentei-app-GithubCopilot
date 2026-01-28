import { useEffect, useState } from 'react';

const STORAGE_PREFIX = 'dx-cert-app';

export function useStorage<T>(key: string, initialValue: T) {
  const storageKey = `${STORAGE_PREFIX}-${key}`;

  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(storageKey);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(storageKey, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error saving ${key} to localStorage:`, error);
    }
  };

  const removeValue = () => {
    try {
      window.localStorage.removeItem(storageKey);
      setStoredValue(initialValue);
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
    }
  };

  return [storedValue, setValue, removeValue] as const;
}

export function useQuizSession() {
  return useStorage('current-quiz', null);
}

export function useQuizHistory() {
  return useStorage('quiz-history', []);
}

export function useUserStats() {
  return useStorage('user-stats', {
    totalAttempts: 0,
    lastScore: 0,
    averageScore: 0,
    bestScore: 0,
  });
}

export function useSyllabusCustomization() {
  return useStorage('syllabus-custom', {});
}
