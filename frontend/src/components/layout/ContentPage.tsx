import type { ReactNode } from "react";
import PageMain from "./PageMain";
import SiteFooter from "./SiteFooter";
import styles from "./ContentPage.module.css";

export default function ContentPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `${styles.page} ${className}` : styles.page}>
      <PageMain>{children}</PageMain>
      <SiteFooter />
    </div>
  );
}
