import type { Plan } from "@/types/subscription";
import { money, total, chargesInMonth } from "@/utils/billing";
export function monthlyReport(plans: Plan[], now: Date) {
  if (now.getUTCDate() !== 1) return;
  const due = now.toISOString().slice(0, 10);
  const active = plans.filter((p) => !p.paused);
  const month = new Date(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const subject =
    "Subtrack | " +
    month.toLocaleString("en", { month: "long", year: "numeric" }) +
    " spending outlook";
  const lines = Array.from(
    new Set(active.map((p) => p.currency ?? "USD")),
    (currency) => {
      const group = active.filter((p) => (p.currency ?? "USD") === currency);
      const bills = chargesInMonth(group, month);
      return (
        currency +
        " | " +
        bills.length +
        " scheduled: " +
        money(
          bills.reduce((n, b) => n + b.plan.price, 0),
          currency,
        ) +
        " / Monthly average: " +
        money(total(group), currency)
      );
    },
  );
  const intro = active.length + " active subscriptions";
  const footer =
    "Estimates reflect your share of shared bills. Manage monthly emails in Personal settings.";
  return {
    due,
    email: {
      subject,
      text: [subject, intro, ...lines, footer].join("\n"),
      html:
        '<div style="max-width:540px;background:#f1faf7;padding:32px;color:#063f38;font:16px Arial"><b>Subtrack</b><h2>' +
        subject.split("| ")[1] +
        "</h2><p>" +
        intro +
        "</p>" +
        lines
          .map(
            (line) =>
              '<p style="background:white;padding:16px;border-radius:12px">' +
              line.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
              "</p>",
          )
          .join("") +
        "<small>" +
        footer +
        "</small></div>",
    },
  };
}
