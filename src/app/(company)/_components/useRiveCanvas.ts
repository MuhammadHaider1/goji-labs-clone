"use client";

import { useEffect, useRef } from "react";
import type { Rive, StateMachineInput } from "@rive-app/canvas";

export type ConnectInputs = (inputs: StateMachineInput[], surface: HTMLCanvasElement) => (() => void) | undefined;

type Artwork = {
  src: string;
  artboard?: string;
  cover?: boolean;
  autoBind?: boolean;
  connectInputs?: ConnectInputs;
};

const stateMachine = "State Machine 1";

export default function useRiveCanvas({ src, artboard, cover = false, autoBind = false, connectInputs }: Artwork) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Rive | undefined;
    let disconnectInputs: (() => void) | undefined;
    let started = false;
    let disposed = false;
    let visible = false;

    async function update() {
      if (!surface || disposed) return;
      if (!visible || document.hidden || motion.matches) {
        disconnectInputs?.();
        disconnectInputs = undefined;
        animation?.pause();
        return;
      }
      if (started) {
        if (animation && surface.hasAttribute("data-ready")) {
          disconnectInputs ??= connectInputs?.(animation.stateMachineInputs(stateMachine) ?? [], surface);
          animation.play();
        }
        return;
      }
      started = true;
      try {
        const { Rive, Layout, Fit, RuntimeLoader } = await import("@rive-app/canvas");
        if (disposed) return;
        if (!visible || document.hidden || motion.matches) {
          started = false;
          return;
        }
        RuntimeLoader.setWasmUrl(new URL("@rive-app/canvas/rive.wasm", import.meta.url).href);
        RuntimeLoader.setWasmFallbackUrl(new URL("@rive-app/canvas/rive_fallback.wasm", import.meta.url).href);
        animation = new Rive({
          canvas: surface, src, artboard, stateMachine, autoBind,
          autoplay: false,
          isTouchScrollEnabled: true,
          layout: new Layout({ fit: cover ? Fit.Cover : Fit.Contain }),
          onLoad: () => {
            if (disposed) return;
            animation?.resizeDrawingSurfaceToCanvas();
            surface.dataset.ready = "";
            void update();
          },
        });
      } catch {
        // Keep the poster if the renderer cannot load.
      }
    }

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void update();
    });
    const size = new ResizeObserver(() => animation?.resizeDrawingSurfaceToCanvas());
    viewport.observe(surface);
    size.observe(surface);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      viewport.disconnect();
      size.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      disconnectInputs?.();
      animation?.cleanup();
      delete surface.dataset.ready;
    };
  }, [src, artboard, cover, autoBind, connectInputs]);

  return canvas;
}
