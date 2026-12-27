import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
export function Modal({
  busy,
  error,
  label,
  close,
  children,
}: {
  busy?: boolean;
  error?: string;
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const outside = useRef(false);
  const [size, set] = useState(1);
  const { scrollYProgress } = useScroll({ container: panel });
  const y = useTransform(
    scrollYProgress,
    (n) => n * (1 / size - 1) * 100 + "%",
  );
  useLayoutEffect(() => {
    const modal = dialog.current!,
      body = panel.current!;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    modal.showModal();
    if (label === "Subscription details") modal.querySelector("input")?.focus();
    const measure = () =>
      set(
        Math.max(
          0.08,
          Math.min(1, body.clientHeight / Math.max(1, body.scrollHeight)),
        ),
      );
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    observer.observe(body.firstElementChild!);
    measure();
    return () => {
      observer.disconnect();
      modal.close();
      document.body.style.overflow = original;
    };
  }, [label]);
  return (
    <dialog
      aria-label={label}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onPointerDown={(e) => {
        outside.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (outside.current && e.target === e.currentTarget) close();
      }}
      className="m-auto w-[min(92vw,480px)] max-h-none overflow-hidden rounded-3xl bg-white bg-[url(./grain.svg)] text-neutral-900 shadow-2xl backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <motion.div
        ref={panel}
        layoutScroll
        className="max-h-[88dvh] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div inert={busy}>{children}</div>
        {(busy || error) && (
          <p
            role="status"
            className="sticky bottom-0 bg-slate-900 p-3 text-center text-white"
          >
            {busy ? "Saving..." : error}
          </p>
        )}
      </motion.div>
      {size < 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-5 right-1.5 w-1 rounded-full bg-black/5"
        >
          <motion.div
            className="rounded-full bg-teal-800/55"
            style={{ height: size * 100 + "%", y }}
          />
        </div>
      )}
    </dialog>
  );
}
