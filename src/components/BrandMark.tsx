import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
export function BrandMark() {
  return (
    <svg
      aria-hidden
      className="size-9 shrink-0"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
    >
      <rect width="40" height="40" rx="12" fill="#063f38" />
      <path
        d="M30 10H17a7 7 0 0 0 0 14h6"
        fill="none"
        stroke="#7de9cb"
        strokeWidth="5"
      />
      <path
        d="M10 30h13a7 7 0 0 0 0-14h-6"
        fill="none"
        stroke="white"
        strokeWidth="5"
      />
    </svg>
  );
}
export function StickyHeader({
  children,
  className,
  minimize,
}: {
  children: React.ReactNode;
  className: string;
  minimize?: boolean;
}) {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const opacity = useTransform(
    scrollY,
    [0, 72],
    [0, reduce || minimize ? 0 : 1],
  );
  return (
    <header className={className}>
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 shadow-[0_8px_24px_#05382f18]"
        style={{ opacity }}
      />
      {children}
    </header>
  );
}
