import Image from "next/image";
import Link from "next/link";
import { recognitionBadges } from "@/data/recognitionBadges";
import Marquee from "@/components/ui/Marquee";
import directory from "./DirectoryPage.module.css";
import styles from "./Recognitions.module.css";

export default function Recognitions() {
  return (
    <section className={styles.recognitions} aria-labelledby="h-awards-amp-recognitions">
      <h2 id="h-awards-amp-recognitions" className={directory.inner}>Awards<br /><span>&amp;</span> Recognitions</h2>
      <Marquee className={styles.badgeStrip}>
        {(repeated) => recognitionBadges.map(({ label, file, width, height, href }) => {
          const badge = <Image src={`/industries/awards/${file}`} alt={label} width={width} height={height} unoptimized />;
          return href ? (
            <Link
              key={file}
              href={href}
              className={styles.badge}
              target="_blank"
              rel="noopener noreferrer"
              prefetch={false}
              tabIndex={repeated ? -1 : undefined}
            >
              {badge}
            </Link>
          ) : <div key={file} className={styles.badge}>{badge}</div>;
        })}
      </Marquee>
    </section>
  );
}
