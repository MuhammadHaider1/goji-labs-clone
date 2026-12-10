"use client";

import Image from "next/image";
import useRiveCanvas, { type ConnectInputs } from "../_components/useRiveCanvas";
import styles from "./Careers.module.css";

const followScroll: ConnectInputs = (inputs, canvas) => {
  const progress = inputs.find((input) => input.name === "progress");
  if (!progress) return;

  const update = () => {
    const { top, height } = canvas.getBoundingClientRect();
    const fraction = (window.innerHeight / 2 - top) / height;
    progress.value = Math.max(0, Math.min(1, fraction)) * 100;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  return () => {
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
  };
};

const followHover: ConnectInputs = (inputs, canvas) => {
  const hover = inputs.find((input) => input.name === "Boolean 1");
  const banner = canvas.closest("section");
  if (!hover || !banner) return;

  let hovering = window.matchMedia("(hover: hover)").matches && banner.matches(":hover");
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    hovering = event.type === "pointerenter";
    hover.value = hovering || banner.matches(":focus-within");
  };

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  hover.value = hovering || banner.matches(":focus-within");
  banner.addEventListener("pointerenter", onPointer, options);
  banner.addEventListener("pointerleave", onPointer, options);
  banner.addEventListener("focusin", () => { hover.value = true; }, options);
  banner.addEventListener("focusout", ({ relatedTarget }) => {
    hover.value = hovering || (relatedTarget instanceof Node && banner.contains(relatedTarget));
  }, options);
  return () => listeners.abort();
};

export default function CareersArtwork({ name }: { name: "photo-collage" | "join-team" }) {
  const collage = name === "photo-collage";
  const canvas = useRiveCanvas({
    src: `/careers/${name}.riv`,
    artboard: collage ? "production" : undefined,
    connectInputs: collage ? followScroll : followHover,
  });

  return (
    <div className={collage ? styles.collage : styles.cubes} role={collage ? "img" : undefined}
      aria-label={collage ? "Goji teammates at work, traveling and spending time together" : undefined} aria-hidden={!collage || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      <Image src={`/careers/${name}.webp`} alt="" width={collage ? 1440 : 600} height={collage ? 1100 : 400}
        loading={collage ? "eager" : "lazy"} unoptimized />
    </div>
  );
}
