"use client";

import useRiveCanvas from "../_components/useRiveCanvas";
import styles from "./About.module.css";

export default function AboutArtwork({ name }: { name: "cube-grid" | "team-map" }) {
  const isMap = name === "team-map";
  const canvas = useRiveCanvas({ src: `/about/${name}.riv`, artboard: isMap ? undefined : "Cube Grid", cover: !isMap, autoBind: !isMap });

  return (
    <div className={isMap ? styles.mapArt : styles.gridArt} role={isMap ? "img" : undefined}
      aria-label={isMap ? "Goji team locations across the Americas, Europe, Africa and Asia" : undefined} aria-hidden={!isMap || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
