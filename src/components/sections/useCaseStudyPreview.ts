"use client";

import { useEffect, useRef, type FocusEvent } from "react";
import type { Rive } from "@rive-app/canvas";
import type { CaseStudy } from "@/data/homeContent";

export default function useCaseStudyPreview(metrics: CaseStudy["metrics"], wideCard: boolean) {
  const media = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef<Rive | null>(null);
  const hovered = useRef(false);

  useEffect(() => {
    const surface = canvas.current;
    const player = video.current;
    if (!surface) return;
    const small = window.matchMedia("(max-width: 550px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let generation = 0;
    let instance: Rive | undefined;

    function dispose() {
      generation++;
      animation.current = null;
      instance?.cleanup();
      instance = undefined;
    }

    async function load() {
      dispose();
      if (!visible || !surface || reducedMotion.matches) {
        player?.pause();
        return;
      }
      const current = generation;
      const { Rive, Layout, Fit, Alignment, RuntimeLoader } = await import("@rive-app/canvas");
      if (current !== generation) return;
      RuntimeLoader.setWasmUrl(new URL("@rive-app/canvas/rive.wasm", import.meta.url).href);
      RuntimeLoader.setWasmFallbackUrl(new URL("@rive-app/canvas/rive_fallback.wasm", import.meta.url).href);
      const wide = wideCard && !small.matches;
      const displayedMetrics = wide ? metrics : metrics.slice(0, 1);
      const rive = new Rive({
        src: `/home/work/metrics-${wide ? "wide" : "square"}.riv`, canvas: surface, autoplay: false,
        layout: new Layout({ fit: small.matches ? Fit.Contain : Fit.FitHeight, alignment: Alignment.BottomLeft }),
        onLoad: () => {
          if (current !== generation) return;
          rive.resizeDrawingSurfaceToCanvas();
          displayedMetrics.forEach(({ value, copy }, index) => {
            const suffix = wide ? `-${index + 1}` : "";
            rive.setTextRunValue(`Metrics${suffix}`, value);
            rive.setTextRunValue(`Main Text${suffix}`, copy);
          });
          animation.current = rive;
          rive.play(hovered.current || window.matchMedia("(hover: none)").matches ? "IN" : "OUT");
        },
      });
      instance = rive;
    }

    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void load();
    }, { rootMargin: "120px" });
    const resize = new ResizeObserver(() => animation.current?.resizeDrawingSurfaceToCanvas());
    inView.observe(surface);
    resize.observe(surface);
    small.addEventListener("change", load);
    reducedMotion.addEventListener("change", load);
    return () => {
      inView.disconnect();
      resize.disconnect();
      small.removeEventListener("change", load);
      reducedMotion.removeEventListener("change", load);
      dispose();
    };
  }, [metrics, wideCard]);

  function preview(active: boolean) {
    hovered.current = active;
    if (window.matchMedia("(hover: none), (prefers-reduced-motion: reduce)").matches) return;
    animation.current?.stop();
    animation.current?.play(active ? "IN" : "OUT");
    if (active) void video.current?.play().catch(() => { /* Keep the poster when autoplay is unavailable. */ });
    else video.current?.pause();
  }

  return {
    media,
    canvas,
    hoverHandlers: {
      onMouseEnter: () => preview(true),
      onMouseLeave: () => preview(false),
    },
    focusHandlers: {
      onFocus: (event: FocusEvent<HTMLAnchorElement>) => {
        if (event.currentTarget.matches(":focus-visible")) preview(true);
      },
      onBlur: () => preview(false),
    },
    videoProps: {
      ref: video,
      loop: true,
      muted: true,
      playsInline: true,
      preload: "none",
      "aria-hidden": true,
      onPlaying: () => media.current?.setAttribute("data-playing", ""),
      onPause: () => media.current?.removeAttribute("data-playing"),
    },
  } as const;
}
