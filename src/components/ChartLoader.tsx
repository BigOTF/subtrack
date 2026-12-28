"use client";
import dynamic from "next/dynamic";
export const MonthlyChart = dynamic(
  () => import("./MonthlyChart").then((m) => m.MonthlyChart),
  {
    ssr: false,
    loading: () => (
      <div
        role="status"
        className="mt-5 h-48 rounded-2xl bg-slate-50 motion-safe:animate-pulse"
      >
        <span className="sr-only">Loading chart</span>
      </div>
    ),
  },
);
