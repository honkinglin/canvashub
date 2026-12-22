import { useSyncExternalStore } from 'react';

const FAVORITES_KEY = 'canvashub-favorites';

const parse = (raw: string | null): ReadonlySet<string> => {
  try {
    const value: unknown = JSON.parse(raw ?? '[]');
    return new Set(Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
};

const load = () => {
  try {
    return parse(localStorage.getItem(FAVORITES_KEY));
  } catch {
    // Storage can be blocked; favorites then last for this visit only.
    return new Set<string>();
  }
};

let favorites: ReadonlySet<string> = load();
const listeners = new Set<() => void>();

const set = (next: ReadonlySet<string>) => {
  favorites = next;
  listeners.forEach((listener) => listener());
};

// Keep other open tabs in step. `key` is null when the whole storage is cleared.
window.addEventListener('storage', (event) => {
  if (event.key === FAVORITES_KEY || event.key === null) set(parse(event.newValue));
});

export function toggleFavorite(id: string) {
  const next = new Set(favorites);
  if (!next.delete(id)) next.add(id);
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
  } catch {
    // See load().
  }
  set(next);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Ids of the effects the visitor has marked, kept in this browser. */
export function useFavorites() {
  return useSyncExternalStore(subscribe, () => favorites);
}
