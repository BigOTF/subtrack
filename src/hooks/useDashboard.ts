import { createContext, useContext } from "react";
import type { Plan } from "@/types/subscription";
export const DashboardContext = createContext<{
  plans: Plan[];
  budget?: number;
  open: (plan: Plan) => void;
} | null>(null);
export function useDashboard() {
  const value = useContext(DashboardContext);
  if (!value) throw Error("Missing dashboard layout");
  return value;
}
