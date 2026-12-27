import {
  animate,
  useSpring,
  motion,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { useMotionValueEvent } from "framer-motion";
export function ScrollProgress({ minimize = false }: { minimize?: boolean }) {
  const { scrollY, scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [show, set] = useState(false);
  const reduced = useReducedMotion() || minimize;
  useMotionValueEvent(scrollY, "change", (value) => set(value > 240));
  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[#016e61]"
        style={{ scaleX: reduced ? scrollYProgress : smooth }}
      />
      {show && (
        <motion.button
          aria-label="Back to top"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() =>
            reduced
              ? window.scrollTo(0, 0)
              : animate(window.scrollY, 0, {
                  duration: 0.45,
                  ease: "easeOut",
                  onUpdate: (y) => window.scrollTo(0, y),
                })
          }
          className="fixed bottom-4 right-4 z-10 rounded-full bg-[#0d0e0e] bg-[url(./grain.svg)] p-3 text-white shadow-lg"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </>
  );
}
