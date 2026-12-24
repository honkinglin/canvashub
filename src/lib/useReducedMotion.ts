import { useSyncExternalStore } from 'react';
import { REDUCED_MOTION_QUERY } from '../runtime/still';

const MOTION_KEY = 'canvashub-motion';
type Choice = 'paused' | 'playing' | null;

const parse = (raw: string | null): Choice => (raw === 'paused' || raw === 'playing' ? raw : null);

const load = () => {
  try {
    return parse(localStorage.getItem(MOTION_KEY));
  } catch {
    return null;
  }
};

let choice: Choice = load();
const listeners = new Set<() => void>();
const set = (next: Choice) => {
  choice = next;
  listeners.forEach((listener) => listener());
};

// Keep other open tabs in step. `key` is null when the whole storage is cleared.
window.addEventListener('storage', (event) => {
  if (event.key === MOTION_KEY || event.key === null) set(parse(event.newValue));
});

/** The header's pause button. Kept in this browser, and wins over the system setting. */
export function setMotionPaused(paused: boolean) {
  const next = paused ? 'paused' : 'playing';
  try {
    localStorage.setItem(MOTION_KEY, next);
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
  set(next);
}

const query = () => window.matchMedia(REDUCED_MOTION_QUERY);

const subscribe = (onChange: () => void) => {
  const list = query();
  list.addEventListener('change', onChange);
  listeners.add(onChange);
  return () => {
    list.removeEventListener('change', onChange);
    listeners.delete(onChange);
  };
};

/** Whether effects should hold still: the visitor paused them, or the system asks for reduced motion. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => (choice ? choice === 'paused' : query().matches), () => false);
}

/** For an effect the visitor opened on purpose: only the pause button stops it, not the system setting. */
export function useMotionPaused() {
  return useSyncExternalStore(subscribe, () => choice === 'paused', () => false);
}
