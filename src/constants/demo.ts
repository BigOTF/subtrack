import { dayKey } from "@/utils/billing";
import type { Plan } from "@/types/subscription";
export function demo(d: Date): Plan[] {
  return (
    [
      ["Spotify", "Music", 11.99, 1],
      ["Netflix", "Entertainment", 17.99, 3],
      ["Figma", "Design", 16, 5],
      ["Notion", "Productivity", 120, 8],
      ["YouTube", "Entertainment", 13.99, 11],
      ["Dropbox", "Storage", 11.99, 14],
      ["GitHub", "Development", 4, 18],
      ["Adobe CC", "Design", 59.99, 21],
    ] as const
  ).map(([name, category, price, days]) => ({
    id: name,
    name,
    category,
    price,
    date: dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)),
    annual: name === "Notion",
    paused: false,
  }));
}
