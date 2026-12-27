import { createContext, useContext } from "react";
import type { Plan, Currency, Rates } from "@/types/subscription";
export const DashboardContext = createContext<{
  plans: Plan[];
  budget?: number;
  currency?: Currency;
  rates?: Rates;
  settings?: () => void;
  open: (plan: Plan) => void;
} | null>(null);
export function useDashboard() {
  const value = useContext(DashboardContext);
  if (!value) throw Error("Missing dashboard layout");
  return value;
}
