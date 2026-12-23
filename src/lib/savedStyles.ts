import { useSyncExternalStore } from 'react';
import type { ConfigRecord } from '../types';

const STYLES_KEY = 'canvashub-styles';

/** A look the visitor tuned and kept. `config` is as stored, so check it against the effect's schema before use. */
export interface SavedStyle {
  id: string;
  name: string;
  config: ConfigRecord;
}

type Styles = Readonly<Record<string, SavedStyle[]>>;

const isStyle = (value: unknown): value is SavedStyle => {
  if (typeof value !== 'object' || value === null) return false;
  const { id, name, config } = value as Record<string, unknown>;
  return typeof id === 'string' && typeof name === 'string' && typeof config === 'object' && config !== null;
};

const parse = (raw: string | null): Styles => {
  try {
    const value: unknown = JSON.parse(raw ?? '{}');
    if (typeof value !== 'object' || value === null) return {};
    return Object.fromEntries(Object.entries(value).map(([effect, list]) => [effect, Array.isArray(list) ? list.filter(isStyle) : []]));
  } catch {
    return {};
  }
};

const load = () => {
  try {
    return parse(localStorage.getItem(STYLES_KEY));
  } catch {
    return {};
  }
};

let styles: Styles = load();
const listeners = new Set<() => void>();
const NONE: SavedStyle[] = [];

const set = (next: Styles) => {
  styles = next;
  listeners.forEach((listener) => listener());
};

// Keep other open tabs in step. `key` is null when the whole storage is cleared.
window.addEventListener('storage', (event) => {
  if (event.key === STYLES_KEY || event.key === null) set(parse(event.newValue));
});

/** Replaces an effect's list. False when the browser would not store it; nothing changes then. */
const write = (effect: string, list: SavedStyle[]) => {
  const next = { ...styles, [effect]: list };
  try {
    localStorage.setItem(STYLES_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  set(next);
  return true;
};

const listOf = (effect: string) => styles[effect] ?? NONE;

/** Returns the new style's id, or null when the browser would not store it. */
export const saveStyle = (effect: string, name: string, config: ConfigRecord) => {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return write(effect, [...listOf(effect), { id, name, config: { ...config } }]) ? id : null;
};

export const renameStyle = (effect: string, id: string, name: string) =>
  write(effect, listOf(effect).map((style) => (style.id === id ? { ...style, name } : style)));

export const deleteStyle = (effect: string, id: string) =>
  write(effect, listOf(effect).filter((style) => style.id !== id));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The visitor's own looks for one effect, oldest first, kept in this browser. */
export const useSavedStyles = (effect: string) => useSyncExternalStore(subscribe, () => listOf(effect));
