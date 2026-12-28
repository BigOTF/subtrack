"use server";
import { gmailConfig } from "./gmail";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";
import { getAuth } from "./auth";
import { currencies } from "@/types/subscription";
const currency = z.enum(currencies);
const workspace = z.object({
  profile: z.object({
    payments: z
      .array(
        z.object({
          planId: z.string().min(1).max(64),
          name: z.string().trim().min(1).max(40),
          due: z.iso.date(),
          paid: z.iso
            .date()
            .refine(
              (d) =>
                d <=
                new Date(Date.now() + 14 * 3600000).toISOString().slice(0, 10),
            ),
          amount: z.number().positive().max(99999999),
          currency,
        }),
      )
      .max(4000)
      .refine(
        (items) =>
          new Set(items.map((p) => JSON.stringify([p.planId, p.due]))).size ===
          items.length,
      )
      .optional(),
    timeline: z
      .array(
        z.object({
          month: z.string().regex(/^\d{4}-\d{2}$/),
          totals: z.partialRecord(currency, z.number().nonnegative()),
        }),
      )
      .max(12)
      .optional(),
    name: z.string().trim().min(1).max(32),
    budget: z.number().nonnegative().max(99999999),
    currency: currency.optional(),
    reports: z.boolean().optional(),
    reduce: z.boolean().optional(),
    reminder: z
      .object({
        days: z.union([z.literal(1), z.literal(3), z.literal(7)]),
        zone: z
          .string()
          .max(80)
          .refine((zone) => {
            try {
              new Intl.DateTimeFormat("en", { timeZone: zone });
              return true;
            } catch {
              return false;
            }
          }),
      })
      .optional(),
    rates: z
      .partialRecord(
        currency,
        z.object({
          value: z.number().positive().max(10000000),
          date: z.iso.date(),
        }),
      )
      .optional(),
  }),
  plans: z
    .array(
      z.object({
        history: z
          .array(
            z.object({
              date: z.iso.date(),
              price: z.number().positive(),
              currency,
              annual: z.boolean(),
            }),
          )
          .max(12)
          .optional(),
        logo: z
          .string()
          .max(6000)
          .regex(/^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+=*$/)
          .optional(),
        split: z.number().int().min(1).max(100).optional(),
        payment: z
          .enum(["Bank", "Card", "Virtual dollar card", "Wallet", "Other"])
          .optional(),
        trial: z.boolean().optional(),
        id: z.string().min(1).max(64),
        name: z.string().trim().min(1).max(40),
        category: z.string().trim().min(1).max(30),
        price: z.number().positive().max(99999999),
        currency: currency.optional(),
        annual: z.boolean(),
        paused: z.boolean(),
        date: z.iso
          .date()
          .min(10)
          .refine((d) => d >= "1900-01-01"),
      }),
    )
    .max(1000),
});
async function connection() {
  const auth = getAuth();
  const user = auth ? (await auth.getSession()).data?.user : null;
  if (!user || !process.env.DATABASE_URL) throw Error("Account unavailable");
  return { sql: neon(process.env.DATABASE_URL), user };
}
export async function loadWorkspace() {
  const { sql, user } = await connection();
  await sql`CREATE TABLE IF NOT EXISTS subtrack_workspaces (owner_id text primary key, version integer not null, content jsonb not null)`;
  const [row] =
    await sql`SELECT version,content FROM subtrack_workspaces WHERE owner_id=${user.id}`;
  const data = workspace.parse(
    row?.content ?? {
      profile: {
        name: user.name?.slice(0, 32) || "Personal",
        budget: 0,
        currency: "NGN",
      },
      plans: [],
    },
  );
  return {
    ...data,
    owner: user.id,
    email: user.email,
    needsVerification: !user.emailVerified,
    reminderStatus: !user.emailVerified
      ? "Verify your account email to receive reminders."
      : gmailConfig() && process.env.CRON_SECRET
        ? ""
        : "Email delivery is not configured yet.",
    version: Number(row?.version ?? 0),
    profile: {
      ...data.profile,
      name: user.name?.slice(0, 32) || data.profile.name,
    },
  };
}
export async function storeWorkspace(
  owner: string,
  version: number,
  value: unknown,
) {
  const { sql, user } = await connection();
  if (owner !== user.id) throw Error("Account changed");
  const content = JSON.stringify(workspace.parse(value));
  const rows =
    version === 0
      ? await sql`INSERT INTO subtrack_workspaces(owner_id,version,content) VALUES (${user.id},1,${content}::jsonb) ON CONFLICT DO NOTHING RETURNING version`
      : await sql`UPDATE subtrack_workspaces SET version=version+1,content=${content}::jsonb WHERE owner_id=${user.id} AND version=${version} RETURNING version`;
  return rows.length ? Number(rows[0].version) : null;
}
