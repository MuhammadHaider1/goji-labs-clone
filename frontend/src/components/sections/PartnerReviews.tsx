import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/ui/Arrow";
import SectionCarousel from "@/components/ui/SectionCarousel";
import { testimonials } from "@/data/homeContent";
import layout from "@/components/layout/ContentPage.module.css";
import styles from "./PartnerReviews.module.css";

export default function PartnerReviews() {
  return (
    <section aria-labelledby="h-partners" className={styles.partners}>
      <div className={`${layout.wide} ${layout.headingRow}`}>
        <h2 id="h-partners" data-reveal="">What Our Partners Are Saying:</h2>
        <Link href="#partner-reviews" className={styles.rating} aria-label="Rated 5 out of 5 on Clutch, 93 reviews. Read partner testimonials.">
          <span>Reviewed on<Image src="/home/partners/clutch.svg" alt="Clutch" width={82} height={23} unoptimized /></span>
          <span><span className={styles.stars} aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <svg key={index} width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="m8 .6 2.3 4.6 5.1.8-3.7 3.6.9 5.1L8 12.3l-4.6 2.4.9-5.1L.6 6l5.1-.8z" /></svg>
            ))}
          </span>93 reviews</span>
        </Link>
      </div>
      <div id="partner-reviews">
        <SectionCarousel variant="reviews" label="partner testimonial">
          {testimonials.map(({ label, name, title, logo, logoWidth, avatar, quote, href }) => (
            <figure key={label} className={styles.review}>
              <Image className={styles.partnerLogo} src={`/home/partners/${logo}`} alt={label} width={logoWidth} height={38} unoptimized />
              <blockquote>“{quote}”</blockquote>
              <figcaption>
                <Image src={`/home/partners/${avatar}`} alt="" width={50} height={50} unoptimized />
                <span>{name}<span>{title}</span></span>
              </figcaption>
              <Link href={href} prefetch={false}>Learn More<span className="sr-only"> about the {label} case study</span> <Arrow /></Link>
            </figure>
          ))}
        </SectionCarousel>
      </div>
    </section>
  );
}
