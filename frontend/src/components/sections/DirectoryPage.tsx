import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { NavLink } from "@/data/gojiData";
import ContentPage from "@/components/layout/ContentPage";
import Arrow from "@/components/ui/Arrow";
import LoopingVideo from "@/components/ui/LoopingVideo";
import ClientStrip from "./ClientStrip";
import styles from "./DirectoryPage.module.css";

export default function DirectoryPage({ children }: { children: ReactNode }) {
  return <ContentPage className={styles.page}>{children}</ContentPage>;
}

export function DirectoryHero({ heading, intro, children }: { heading: ReactNode; intro: string; children?: ReactNode }) {
  return (
    <header className={children ? `${styles.hero} ${styles.withMedia}` : styles.hero}>
      <div className={`${styles.inner} ${styles.intro}`}>
        <div className={styles.copy}>
          <h1 id="h-page-title">{heading}</h1>
          <p>{intro}</p>
        </div>
        {children}
      </div>
      <ClientStrip />
    </header>
  );
}

export function DirectoryReel({ className, ...videoProps }: ComponentProps<typeof LoopingVideo> & { className: string }) {
  return (
    <figure className={`${styles.reel} ${className}`}>
      <div className={styles.inner}><LoopingVideo {...videoProps} /></div>
    </figure>
  );
}

type DirectoryCardProps = { item: NavLink & { description: string }; tile?: boolean };

export function DirectoryCard({ item: { href, label, description }, tile }: DirectoryCardProps) {
  return (
    <Link
      href={href}
      className={tile ? `${styles.card} ${styles.tile}` : styles.card}
      prefetch={false}
      aria-label={`Learn more about ${label}`}
    >
      <h2>{label}</h2>
      <div className={styles.cardCopy}>
        <p>{description}</p>
        <div className={styles.action}><span>Learn more <Arrow /></span></div>
      </div>
    </Link>
  );
}
