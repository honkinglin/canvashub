import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { mount, type Effect, type MountedEffect } from './index';

export interface CanvasHubProps<T extends object, P extends string> {
  /** The effect to play, imported from `canvashub/effects/<id>`. */
  effect: Effect<T, P>;
  /** Start from this preset instead of the default look. */
  preset?: P;
  /** Values to override, on top of the default config or the preset. */
  config?: Partial<T>;
  /** Backing-store pixels per CSS pixel. Defaults to `window.devicePixelRatio`, capped at `maxPixelRatio`. */
  pixelRatio?: number;
  /** Upper limit for the default `pixelRatio`. Defaults to `2`. */
  maxPixelRatio?: number;
  /** Show a still frame when the visitor asks for reduced motion. Defaults to `true`. */
  respectReducedMotion?: boolean;
  /** Stop drawing while scrolled out of view. Defaults to `true`. */
  pauseOffscreen?: boolean;
  /** Where pointer events are read from. Defaults to `window`. */
  pointerTarget?: Window | HTMLElement;
  className?: string;
  style?: CSSProperties;
}

/**
 * Plays an effect on a canvas that fills its parent element. Give the parent a size, or use
 * `style={{ position: 'fixed', inset: 0, zIndex: -1 }}` for a full-page background.
 */
export function CanvasHub<T extends object, P extends string>({
  effect,
  preset,
  config,
  pixelRatio,
  maxPixelRatio,
  respectReducedMotion,
  pauseOffscreen,
  pointerTarget,
  className,
  style,
}: CanvasHubProps<T, P>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mountedRef = useRef<MountedEffect<T, P> | null>(null);
  // Config objects are often written inline, so compare them by value rather than identity.
  const configKey = JSON.stringify(config ?? {});
  const lookKey = `${preset ?? ''}|${configKey}`;
  const latest = useRef({ preset, config, lookKey });
  // Layout effects run before the effects below, so they always see this render's props.
  useLayoutEffect(() => {
    latest.current = { preset, config, lookKey };
  });
  /** The look the running effect was last given, so an unchanged one is not re-applied. */
  const appliedRef = useRef('');

  // Restart only when the effect or how it is hosted changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { preset: startPreset, config: startConfig, lookKey: startKey } = latest.current;
    const mounted = mount(canvas, effect, {
      preset: startPreset,
      config: startConfig,
      size: 'parent',
      pixelRatio,
      maxPixelRatio,
      respectReducedMotion,
      pauseOffscreen,
      pointerTarget,
    });
    mountedRef.current = mounted;
    appliedRef.current = startKey;
    return () => {
      mounted.destroy();
      mountedRef.current = null;
    };
  }, [effect, pixelRatio, maxPixelRatio, respectReducedMotion, pauseOffscreen, pointerTarget]);

  useEffect(() => {
    const mounted = mountedRef.current;
    if (!mounted || appliedRef.current === lookKey) return;
    appliedRef.current = lookKey;
    const { preset: nextPreset, config: nextConfig } = latest.current;
    mounted.setPreset(nextPreset ?? null, nextConfig);
  }, [lookKey]);

  return (
    <div className={className} style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...style }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}

export default CanvasHub;
