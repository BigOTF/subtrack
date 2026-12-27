import { LoaderCircle } from "lucide-react";
import { useEffect, useRef } from "react";
export function ActionSpinner() {
  return (
    <LoaderCircle
      aria-hidden
      size={16}
      className="inline-block align-middle motion-safe:animate-spin"
    />
  );
}
export function ActionMessage({ message }: { message: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (message) ref.current?.scrollIntoView({ block: "nearest" });
  }, [message]);
  return message ? (
    <p ref={ref} role="alert" className="text-sm font-medium text-rose-800">
      {message}
    </p>
  ) : null;
}
