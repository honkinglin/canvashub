import { useEffect, useRef, useState } from 'react';
import type { CanvasRenderFunction, ConfigRecord, EffectInteraction } from '../types';
import { startAutoplay } from '../lib/autoplay';

interface CanvasBackgroundProps<T = ConfigRecord> {
  config: T;
  renderFn: CanvasRenderFunction<T>;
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
}

export default function CanvasBackground<T>({
  config,
  renderFn,
  className = '',
  pauseWhenOffscreen = false,
  offscreenRootMargin = '220px',
  autoplay,
  renderScale = 1,
}: CanvasBackgroundProps<T>) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<{ cleanup: () => void; updateConfig: (newConfig: T) => void } | null>(null);
  const [isVisible, setIsVisible] = useState(!pauseWhenOffscreen);
  const shouldRun = !pauseWhenOffscreen || isVisible;

  useEffect(() => {
    if (!pauseWhenOffscreen) {
      setIsVisible(true);
      return;
    }

    const element = wrapperRef.current;
    if (!element) return;

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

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
    });

    const parent = canvas.parentElement;
    if (parent) {
      resizeObserver.observe(parent);
    }

    if (!shouldRun) {
      if (controllerRef.current) {
        controllerRef.current.cleanup();
        controllerRef.current = null;
      }
      return () => {
        resizeObserver.disconnect();
      };
    }

    // Thumbnails listen on a private target: real pointer events from this card and the
    // simulated ones are forwarded into it in scene coordinates, and nothing else reaches it.
    const pointerTarget = thumbnail ? new EventTarget() : undefined;
    const controller = renderFn(canvas, ctx, config, thumbnail ? { pointerTarget, pixelRatio } : undefined);
    controllerRef.current = controller;

    const wrapper = wrapperRef.current;
    const driver = autoplay && pointerTarget ? startAutoplay(canvas, autoplay, pointerTarget, scale) : null;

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
      driver?.stop();
      if (wrapper) {
        wrapper.removeEventListener('mouseenter', onEnter);
        wrapper.removeEventListener('mouseleave', onLeave);
        for (const type of forwarded) wrapper.removeEventListener(type, forward);
      }
      controller.cleanup();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderFn, shouldRun, autoplay, renderScale]);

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
