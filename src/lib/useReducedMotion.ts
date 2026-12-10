import { useSyncExternalStore } from 'react';
import { REDUCED_MOTION_QUERY } from '../runtime/still';

const query = () => window.matchMedia(REDUCED_MOTION_QUERY);

const subscribe = (onChange: () => void) => {
  const list = query();
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
};

/** Whether the visitor has asked the system for reduced motion; follows changes live. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => query().matches, () => false);
}
