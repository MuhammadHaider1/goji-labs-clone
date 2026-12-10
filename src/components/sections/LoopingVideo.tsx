"use client";

import { useEffect, useRef } from "react";

export type VideoAsset = { src: string; width: number; height: number; poster: string };

export default function LoopingVideo({ video, label }: { video: VideoAsset; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const update = () => {
      if (visible && !motion.matches) {
        void element.play().catch(() => { /* The poster is also a still preview. */ });
      } else {
        element.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      element.pause();
    };
  }, [video.src]);

  return <video ref={ref} {...video} muted playsInline loop preload="none" aria-label={label} />;
}
