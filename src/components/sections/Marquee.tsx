import type { ReactNode } from "react";
import styles from "./HomeSections.module.css";

export default function Marquee({ className, children }: { className: string; children: (repeat: boolean) => ReactNode }) {
  return (
    <div className={`${styles.marquee} ${className}`}>
      <div className={styles.track}>
        <div className={styles.sequence}>{children(false)}</div>
        <div className={styles.sequence} aria-hidden="true">{children(true)}</div>
      </div>
    </div>
  );
}
