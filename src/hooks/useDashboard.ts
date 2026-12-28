import { createContext, useContext } from "react";
import type { Plan, Currency } from "@/types/subscription";
export const DashboardContext = createContext<{
  notificationSlot?: HTMLDivElement | null;
  plans: Plan[];
  timeline?: import("@/types/subscription").Snapshot[];
  budget?: number;
  currency?: Currency;

  settings?: () => void;
  open: (plan: Plan | null) => void;
} | null>(null);
export function useDashboard() {
  const value = useContext(DashboardContext);
  if (!value) throw Error("Missing dashboard layout");
  return value;
}
