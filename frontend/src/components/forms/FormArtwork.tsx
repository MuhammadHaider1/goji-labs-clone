"use client";

import { useEffect, useRef } from "react";
import type { Rive } from "@rive-app/webgl2";
import styles from "./SplitFormPage.module.css";

export default function FormArtwork() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || !window.WebGL2RenderingContext) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Rive | undefined;
    let loading = false;
    let disposed = false;
    let visible = false;

    async function update() {
      if (!surface || disposed) return;
      if (!visible || document.hidden || motion.matches) {
        animation?.pause();
        return;
      }
      if (animation) {
        animation.play();
        return;
      }
      if (loading) return;
      loading = true;
      try {
        const context = document.createElement("canvas").getContext("webgl2");
        if (!context) return;
        context.getExtension("WEBGL_lose_context")?.loseContext();
        const { Rive, RuntimeLoader, Layout, Fit, Alignment } = await import("@rive-app/webgl2");
        if (disposed) return;
        RuntimeLoader.setWasmUrl(new URL("@rive-app/webgl2/rive.wasm", import.meta.url).href);
        RuntimeLoader.setWasmFallbackUrl(new URL("@rive-app/webgl2/rive_fallback.wasm", import.meta.url).href);
        animation = new Rive({
          src: "/brand/goji-contact.riv",
          canvas: surface,
          stateMachine: "State Machine 1",
          enableGPUCanvas: true,
          autoplay: false,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
          onLoad: () => {
            if (disposed) return;
            animation?.resizeDrawingSurfaceToCanvas();
            surface.dataset.ready = "";
            void update();
          },
          onLoadError: () => { delete surface.dataset.ready; },
        });
      } catch {
        // The SVG remains visible when the GPU renderer is unavailable.
      }
    }

    function followPointer(event: PointerEvent) {
      if (!surface || !visible || motion.matches || !animation?.isPlaying) return;
      const box = surface.getBoundingClientRect();
      const centerX = box.left + box.width / 2;
      const centerY = box.top + box.height / 2;
      const x = Math.max(-1, Math.min(1, (event.clientX - centerX) / (window.innerWidth / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - centerY) / (window.innerHeight / 2)));
      surface.dispatchEvent(new MouseEvent("mousemove", {
        clientX: centerX + x * box.width * .49,
        clientY: centerY + y * box.height * .49,
      }));
    }

    const resetPointer = () => surface.dispatchEvent(new MouseEvent("mouseout"));
    const resize = new ResizeObserver(() => animation?.resizeDrawingSurfaceToCanvas());
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      void update();
    });
    resize.observe(surface);
    intersection.observe(surface);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pointermove", followPointer, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetPointer);
    window.addEventListener("blur", resetPointer);
    return () => {
      disposed = true;
      resize.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pointermove", followPointer);
      document.documentElement.removeEventListener("mouseleave", resetPointer);
      window.removeEventListener("blur", resetPointer);
      animation?.cleanup();
    };
  }, []);

  return <div className={styles.art} aria-hidden="true"><canvas ref={canvas} /></div>;
}
