import Image from "next/image";
import icon from "@/app/icon.svg";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
export function BrandMark() {
  return <Image alt="" src={icon} width={36} height={36} unoptimized />;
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
  const shadow = useTransform(
    scrollY,
    [0, 72],
    ["0 8px 24px #05382f00", "0 8px 24px #05382f18"],
  );
  const reduce = useReducedMotion();
  return (
    <motion.header
      className={className}
      style={{ boxShadow: reduce || minimize ? undefined : shadow }}
    >
      {children}
    </motion.header>
  );
}
