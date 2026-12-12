export default function Arrow({ direction = "diagonal" }: { direction?: "diagonal" | "left" | "right" }) {
  const path = {
    diagonal: "M6 18 18 6M8 6h10v10",
    left: "M21 12H3m7-7-7 7 7 7",
    right: "M3 12h18m-7-7 7 7-7 7",
  }[direction];
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
