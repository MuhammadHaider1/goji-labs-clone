"use client";

import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { bookingCta } from "@/data/gojiData";

export default function useSplitFormPage() {
  const group = useSelectedLayoutSegment();
  const pathname = usePathname();
  return group === "(accounts)" || pathname === bookingCta.href;
}
