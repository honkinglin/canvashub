import type { BackgroundModule, CanvasRenderFunction, ConfigRecord } from '../types';

type Effect = Pick<BackgroundModule<ConfigRecord>, 'id' | 'loadRender'>;
type Render = CanvasRenderFunction<ConfigRecord>;

const loaded = new Map<string, Render>();
const loading = new Map<string, Promise<Render>>();

/** The effect's drawing code if it is already here, so an effect seen before starts without a gap. */
export const getLoadedRender = (effect: Effect) => loaded.get(effect.id);

/** Downloads the effect's drawing code once. A failed download is forgotten, so it can be tried again. */
export const loadRender = (effect: Effect): Promise<Render> => {
  const pending = loading.get(effect.id);
  if (pending) return pending;
  const promise = effect.loadRender().then(
    (render) => {
      loaded.set(effect.id, render);
      return render;
    },
    (error) => {
      loading.delete(effect.id);
      throw error;
    }
  );
  loading.set(effect.id, promise);
  return promise;
};

/** Fetches effects likely to be shown next. Failing is fine: they load again when shown. */
export const preloadRenders = (effects: Effect[]) => {
  for (const effect of effects) loadRender(effect).catch(() => {});
};
