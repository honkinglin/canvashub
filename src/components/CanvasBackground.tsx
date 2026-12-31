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
  /** Describes the effect to screen readers. Without it the canvas is decoration and is skipped. */
  label?: string;
  /**
   * Show a still frame instead of the animation, for visitors who asked for reduced motion.
   * `'until-hover'` plays it while the pointer is over the element or it holds focus.
   * Config changes redraw a still after a short pause.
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
  label,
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
  const redrawRef = useRef<(() => void) | null>(null);
  /** The effect whose running picture is still on the canvas, so pausing keeps the frame on screen. */
  const pictureRef = useRef<CanvasRenderFunction | null>(null);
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
    let startedAt = 0;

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
      startedAt = performance.now();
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

    const parent = canvas.parentElement;
    const measure = () => {
      const rect = parent?.getBoundingClientRect();
      const ratio = pixelRatio ?? (window.devicePixelRatio || 1);
      const width = (rect?.width ?? 0) * scale;
      const height = (rect?.height ?? 0) * scale;
      return { ratio, width, height, pixelWidth: Math.round(width * ratio), pixelHeight: Math.round(height * ratio) };
    };

    /** Sizes the canvas to its parent, which also clears it. */
    const fit = () => {
      const { ratio, width, height, pixelWidth, pixelHeight } = measure();
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.transform = scale === 1 ? '' : `scale(${1 / scale})`;
      canvas.style.transformOrigin = '0 0';
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const resizeObserver = new ResizeObserver(() => {
      const { pixelWidth, pixelHeight } = measure();
      if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;
      fit();
      // Resizing clears the canvas, so a still is drawn again.
      if (isStill) run();
    });

    if (parent) {
      resizeObserver.observe(parent);
    }

    if (!shouldRun || !renderFn) {
      return () => {
        resizeObserver.disconnect();
      };
    }

    if (frozen && pictureRef.current === renderFn) isStill = true;
    else {
      // Before the first frame: effects spread their particles over the size they start with.
      fit();
      run();
    }
    pictureRef.current = null;
    if (frozen) redrawRef.current = run;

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
      redrawRef.current = null;
      // Long enough to have built up a picture, as in afterWarmup.
      if (!frozen && controller && performance.now() - startedAt > 700) pictureRef.current = renderFn;
      stopRun();
    };
  }, [renderFn, shouldRun, autoplay, renderScale, frozen]);

  useEffect(() => {
    if (!shouldRun) return;
    controllerRef.current?.updateConfig(config);
    // A finished still no longer listens, so draw it again once the changes settle.
    if (controllerRef.current || !redrawRef.current) return;
    const timer = window.setTimeout(() => redrawRef.current?.(), 200);
    return () => window.clearTimeout(timer);
  }, [config, shouldRun]);

  return (
    <div ref={wrapperRef} className={`w-full h-full absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />
    </div>
  );
}
