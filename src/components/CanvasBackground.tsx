import { useEffect, useRef, useState } from 'react';
import type { BackgroundModule, CanvasRenderFunction, ConfigRecord, EffectInteraction } from '../types';
import { getLoadedRender, loadRender } from '../lib/effectLoader';
import { startAutoplay } from '../lib/autoplay';
import { afterWarmup } from '../runtime/still';

interface CanvasBackgroundProps {
  config: ConfigRecord;
  /** Its drawing code is downloaded once the element may run; until then the canvas is empty. */
  effect: BackgroundModule<ConfigRecord>;
  onLoadError?: () => void;
  className?: string;
  pauseWhenOffscreen?: boolean;
  offscreenRootMargin?: string;
  /**
   * Thumbnail mode: the effect only listens to pointer events on its own canvas and,
   * while the visitor is not hovering it, is driven by a simulated pointer.
   */
  autoplay?: EffectInteraction;
  /**
   * Render a scene this many times larger than the element and shrink it to fit, so a small
   * card shows the effect roughly as it looks behind a full page. Only used with `autoplay`.
   */
  renderScale?: number;
  /**
   * Show a still frame instead of the animation, for visitors who asked for reduced motion.
   * `'until-hover'` plays it while the pointer is over the element or it holds focus.
   * Config changes are not applied to a still.
   */
  still?: boolean | 'until-hover';
}

export default function CanvasBackground({
  config,
  effect,
  onLoadError,
  className = '',
  pauseWhenOffscreen = false,
  offscreenRootMargin = '220px',
  autoplay,
  renderScale = 1,
  still = false,
}: CanvasBackgroundProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<ReturnType<CanvasRenderFunction> | null>(null);
  const [isVisible, setIsVisible] = useState(!pauseWhenOffscreen);
  const shouldRun = !pauseWhenOffscreen || isVisible || typeof IntersectionObserver === 'undefined';
  const [engaged, setEngaged] = useState(false);
  const frozen = still === true || (still === 'until-hover' && !engaged);
  const configRef = useRef(config);
  useEffect(() => {
    configRef.current = config;
  }, [config]);

  const [fetched, setFetched] = useState<{ effect: typeof effect; render: CanvasRenderFunction } | null>(null);
  const renderFn = fetched?.effect === effect ? fetched.render : getLoadedRender(effect);
  const onLoadErrorRef = useRef(onLoadError);
  useEffect(() => {
    onLoadErrorRef.current = onLoadError;
  }, [onLoadError]);

  useEffect(() => {
    if (!shouldRun || renderFn) return;
    let cancelled = false;
    loadRender(effect).then(
      (render) => {
        if (!cancelled) setFetched({ effect, render });
      },
      (error) => {
        console.error(`Failed to load ${effect.id}`, error);
        if (!cancelled) onLoadErrorRef.current?.();
      }
    );
    return () => {
      cancelled = true;
    };
  }, [effect, renderFn, shouldRun]);

  // 'until-hover': play while the pointer is over the element (or its link holds focus).
  useEffect(() => {
    if (still !== 'until-hover') return;
    const host = wrapperRef.current?.parentElement;
    if (!host) return;
    const on = () => setEngaged(true);
    const off = () => setEngaged(false);
    host.addEventListener('pointerenter', on);
    host.addEventListener('pointerleave', off);
    host.addEventListener('focusin', on);
    host.addEventListener('focusout', off);
    return () => {
      host.removeEventListener('pointerenter', on);
      host.removeEventListener('pointerleave', off);
      host.removeEventListener('focusin', on);
      host.removeEventListener('focusout', off);
    };
  }, [still]);

  useEffect(() => {
    // Without pausing (or without IntersectionObserver) `shouldRun` ignores visibility.
    if (!pauseWhenOffscreen || !('IntersectionObserver' in window)) return;

    const element = wrapperRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsVisible(Boolean(entry?.isIntersecting));
      },
      { root: null, rootMargin: offscreenRootMargin, threshold: 0.01 }
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [pauseWhenOffscreen, offscreenRootMargin]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const thumbnail = Boolean(autoplay);
    const scale = thumbnail ? Math.max(1, renderScale) : 1;
    // Keep the backing store about the size it would be unscaled: a 2x scene on a 2x screen
    // costs the same pixels as before. Never below 0.5 so 1x screens stay reasonably sharp.
    const pixelRatio = scale === 1 ? undefined : Math.max(0.5, (window.devicePixelRatio || 1) / scale);

    // Thumbnails listen on a private target: real pointer events from this card and the
    // simulated ones are forwarded into it in scene coordinates, and nothing else reaches it.
    const pointerTarget = thumbnail ? new EventTarget() : undefined;
    let controller: ReturnType<CanvasRenderFunction> | null = null;
    let driver: ReturnType<typeof startAutoplay> | null = null;
    let cancelWarmup: (() => void) | null = null;
    let isStill = false;

    const stopRun = () => {
      cancelWarmup?.();
      cancelWarmup = null;
      driver?.stop();
      driver = null;
      controller?.cleanup();
      controller = null;
      controllerRef.current = null;
      isStill = false;
    };

    const run = () => {
      if (!renderFn) return;
      stopRun();
      const running = renderFn(canvas, ctx, configRef.current, thumbnail ? { pointerTarget, pixelRatio } : undefined);
      controller = running;
      controllerRef.current = running;
      if (frozen) {
        // Let it build up unseen, then keep the last frame.
        cancelWarmup = afterWarmup(canvas, () => {
          cancelWarmup = null;
          running.cleanup();
          controller = null;
          controllerRef.current = null;
          isStill = true;
        });
      } else if (autoplay && pointerTarget) {
        driver = startAutoplay(canvas, autoplay, pointerTarget, scale);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries.length || !entries[0].target) return;
      const target = entries[0].target as HTMLElement;
      const ratio = pixelRatio ?? (window.devicePixelRatio || 1);
      const rect = target.getBoundingClientRect();
      const width = rect.width * scale;
      const height = rect.height * scale;

      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.transform = scale === 1 ? '' : `scale(${1 / scale})`;
      canvas.style.transformOrigin = '0 0';
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      // Resizing clears the canvas, so a still is drawn again.
      if (isStill) run();
    });

    const parent = canvas.parentElement;
    if (parent) {
      resizeObserver.observe(parent);
    }

    if (!shouldRun || !renderFn) {
      return () => {
        resizeObserver.disconnect();
      };
    }

    run();

    const wrapper = wrapperRef.current;
    const forward = (event: MouseEvent) => {
      if (!pointerTarget) return;
      const rect = canvas.getBoundingClientRect();
      pointerTarget.dispatchEvent(
        new MouseEvent(event.type, {
          clientX: rect.left + (event.clientX - rect.left) * scale,
          clientY: rect.top + (event.clientY - rect.top) * scale,
          buttons: event.buttons,
          cancelable: true,
        })
      );
    };
    const onEnter = (event: MouseEvent) => {
      driver?.pause();
      forward(event);
    };
    const onLeave = (event: MouseEvent) => {
      forward(event);
      driver?.resume();
    };
    const forwarded = ['mousemove', 'mousedown', 'mouseup', 'click'] as const;
    if (pointerTarget && wrapper) {
      wrapper.addEventListener('mouseenter', onEnter);
      wrapper.addEventListener('mouseleave', onLeave);
      for (const type of forwarded) wrapper.addEventListener(type, forward);
    }

    return () => {
      resizeObserver.disconnect();
      if (wrapper) {
        wrapper.removeEventListener('mouseenter', onEnter);
        wrapper.removeEventListener('mouseleave', onLeave);
        for (const type of forwarded) wrapper.removeEventListener(type, forward);
      }
      stopRun();
    };
  }, [renderFn, shouldRun, autoplay, renderScale, frozen]);

  useEffect(() => {
    if (shouldRun && controllerRef.current) {
      controllerRef.current.updateConfig(config);
    }
  }, [config, shouldRun]);

  return (
    <div ref={wrapperRef} className={`w-full h-full absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
