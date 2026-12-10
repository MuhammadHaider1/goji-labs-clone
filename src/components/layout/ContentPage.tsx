import type { ReactNode } from "react";
import HomeFooter from "@/components/sections/HomeFooter";
import HomeMain from "@/components/sections/HomeMain";
import styles from "@/components/sections/HomeSections.module.css";

export default function ContentPage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `${styles.home} ${className}` : styles.home}>
      <HomeMain>{children}</HomeMain>
      <HomeFooter />
    </div>
  );
}
