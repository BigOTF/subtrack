import { z } from "zod";
import type { Plan } from "@/types/subscription";
const columns =
  "name,category,price,currency,annual,date,paused,trial,split,payment";
function escapeCell(value: string | number | boolean) {
  const text = String(value)
    .replace(/[\r\n]+/g, " ")
    .replace(/^\s*[-+=@]/, "'$&");
  return '"' + text.replaceAll('"', '""') + '"';
}
export function exportCSV(plans: Plan[]) {
  return [
    columns,
    ...plans.map((p) =>
      [
        p.name,
        p.category,
        p.price,
        p.currency ?? "USD",
        p.annual,
        p.date,
        p.paused,
        !!p.trial,
        p.split ?? 1,
        p.payment ?? "",
      ]
        .map(escapeCell)
        .join(","),
    ),
  ].join("\r\n");
}
const bool = z.enum(["true", "false"]).transform((x) => x === "true");
const schema = z.tuple([
  z.string().trim().min(1).max(40),
  z.string().trim().min(1).max(30),
  z.coerce.number().positive().max(99999999),
  z.enum(["USD", "NGN", "GBP", "EUR"]),
  bool,
  z.iso
    .date()
    .min(10)
    .refine((s) => s >= "1900-01-01"),
  bool,
  bool,
  z.coerce.number().int().min(1).max(100),
  z.enum(["", "Bank", "Card", "Virtual dollar card", "Wallet", "Other"]),
]);
export function importCSV(text: string): Plan[] {
  const [header, ...rows] = text
    .replace(/^\uFEFF/, "")
    .trim()
    .split(/\r?\n/);
  if (header !== columns || !rows.length || rows.length > 1000)
    throw Error("Use the exported column headers and 1 to 1,000 plans.");
  return rows.map((line, i) => {
    const cells: string[] = [];
    const token = /(?:"((?:[^"]|"")*)"|([^",]*)),/gy;
    let match;
    while ((match = token.exec(line + ","))) {
      cells.push(
        (match[1] ?? match[2])
          .replaceAll('""', '"')
          .replace(/^'(?=\s*[-+=@])/, ""),
      );
      if (token.lastIndex === line.length + 1) break;
    }
    const result = schema.safeParse(cells);
    if (!match || !result.success || result.data[2] * result.data[8] > 99999999)
      throw Error("Invalid CSV at row " + (i + 2));
    const [
      name,
      category,
      price,
      currency,
      annual,
      date,
      paused,
      trial,
      split,
      payment,
    ] = result.data;
    return {
      id: crypto.randomUUID(),
      name,
      category,
      price,
      currency,
      annual,
      date,
      paused,
      trial,
      split,
      payment: payment || undefined,
    };
  });
}
