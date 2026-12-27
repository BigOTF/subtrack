import { loadWorkspace } from "@/lib/workspace";
import { useEffect, useState } from "react";
import { demo } from "@/constants/demo";
import type { Plan } from "@/types/subscription";
export const planKeys = { demo: "subtrack.v1", personal: "subtrack.personal" };
export type Space = keyof typeof planKeys;
export function usePlans() {
  const [cloud, connect] =
    useState<Awaited<ReturnType<typeof loadWorkspace>>>();
  const [failed, fail] = useState(false);
  const [plans, set] = useState<Plan[]>();
  const [warning, warn] = useState(false);
  const [space, select] = useState<Space>("demo");
  useEffect(() => {
    try {
      const requested = new URLSearchParams(location.search).get("workspace");
      if ((requested ?? sessionStorage.getItem("subtrack.mode")) === "cloud") {
        sessionStorage.setItem("subtrack.mode", "cloud");
        loadWorkspace()
          .then((data) => {
            connect(data);
            set(data.plans);
            if (requested) history.replaceState(null, "", location.pathname);
          })
          .catch(() => fail(true));
        return;
      }
      sessionStorage.removeItem("subtrack.mode");
      const personal =
        (requested ?? localStorage.getItem("subtrack.workspace")) ===
        "personal";
      const workspace = personal ? "personal" : "demo";
      if (personal && !localStorage.getItem("subtrack.profile")) {
        location.replace("/onboarding");
        return;
      }
      const key = planKeys[workspace];
      const raw = localStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : personal ? [] : demo(new Date());
      if (!Array.isArray(list)) throw Error("Invalid plans");
      select(workspace);
      set(list);
      if (!raw) localStorage.setItem(key, JSON.stringify(list));
      localStorage.setItem("subtrack.workspace", workspace);
      if (requested) history.replaceState(null, "", location.pathname);
    } catch {
      warn(true);
      set((current) => current ?? demo(new Date()));
    }
  }, []);
  function save(list: Plan[]) {
    set(list);
    if (cloud) return;
    try {
      localStorage.setItem(planKeys[space], JSON.stringify(list));
    } catch {
      warn(true);
    }
  }
  return { plans, save, warning, space, cloud, failed };
}
