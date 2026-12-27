import { useEffect, useState } from "react";
import type { Plan } from "@/types/subscription";
import { demo } from "@/constants/demo";
const key = "subtrack.v1";
export function usePlans() {
  const [plans, set] = useState<Plan[]>();
  const [warning, warn] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      const list = saved ? JSON.parse(saved) : demo(new Date());
      localStorage.setItem(key, JSON.stringify(list));
      set(list);
    } catch {
      warn(true);
      set(demo(new Date()));
    }
  }, []);
  function save(list: Plan[]) {
    set(list);
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      warn(true);
    }
  }
  return { plans, save, warning };
}
