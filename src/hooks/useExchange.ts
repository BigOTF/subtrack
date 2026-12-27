import { useEffect, useState } from "react";
import { relativeRates, usable, type Quotes } from "@/utils/exchange";
import type { Currency } from "@/types/subscription";
type Publication = Quotes & { cached?: boolean };
export function useExchange(base: Currency, needed: boolean) {
  const [quote, set] = useState<Publication>();
  const [loading, wait] = useState(true);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!needed) return;
    const controller = new AbortController();
    async function update() {
      wait(true);
      try {
        const response = await fetch("/api/rates", {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const next: Publication = await response.json();
        if (!usable(next)) throw Error();
        set(next);
      } catch {
        if (!controller.signal.aborted)
          set((last) =>
            last && usable(last) ? { ...last, cached: true } : undefined,
          );
      } finally {
        if (!controller.signal.aborted) wait(false);
      }
    }
    void update();
    const timer = setInterval(update, 3600000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [needed, attempt]);
  return {
    quote,
    rates: quote ? relativeRates(quote, base) : undefined,
    loading,
    refresh: () => retry((n) => n + 1),
  };
}
