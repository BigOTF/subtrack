import {
  createLog,
  getAccounts,
  claimEvent,
  finishEvent,
} from "@/lib/reminderSql";
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";
import { reminderDates, money } from "@/utils/billing";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export async function GET(request: Request) {
  const { CRON_SECRET, DATABASE_URL, RESEND_API_KEY, REMINDER_FROM } =
    process.env;
  if (
    !CRON_SECRET ||
    request.headers.get("authorization") !== "Bearer " + CRON_SECRET
  )
    return new Response(null, { status: 401 });
  if (!DATABASE_URL || !RESEND_API_KEY || !REMINDER_FROM)
    return new Response(null, { status: 503 });
  const sql = neon(DATABASE_URL);
  const now = new Date();
  let sent = 0,
    failed = 0;
  try {
    await sql.query(createLog);
    const accounts = await sql.query(getAccounts);
    for (const account of accounts) {
      const { plans, profile } = account.content;
      if (!profile.reminder) continue;
      for (const { plan, due } of reminderDates(plans, profile.reminder, now)) {
        const key = createHash("sha256")
          .update(JSON.stringify([account.owner_id, plan.id, due]))
          .digest("hex");
        // Claim once, allowing a short retry window for failed or interrupted attempts.
        const claim = await sql.query(claimEvent, [
          key,
          due,
          account.owner_id,
          account.version,
          account.email,
        ]);
        if (!claim.length) continue;
        let id: string | null = null;
        try {
          const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: "Bearer " + RESEND_API_KEY,
              "Content-Type": "application/json",
              "Idempotency-Key": "renewal/" + key,
            },
            signal: AbortSignal.timeout(8000),
            body: JSON.stringify({
              from: REMINDER_FROM,
              to: [account.email],
              subject: "Upcoming subscription renewal",
              text:
                plan.name.replace(/[\r\n]/g, " ") +
                " renews on " +
                due +
                " for " +
                money(plan.price, plan.currency) +
                " " +
                (plan.currency ?? "USD") +
                ".\n\nYou can change renewal emails in Subtrack workspace settings.",
            }),
          });
          if (res.ok) id = (await res.json()).id ?? null;
        } catch {
          /* The provider may have accepted a timed-out request. Retry with the same key. */
        }
        await sql.query(finishEvent, [key, id ? "accepted" : "failed", id]);
        if (id) sent++;
        else failed++;
        await new Promise((resolve) => setTimeout(resolve, 550));
      }
    }
    return Response.json(
      { accepted: sent, failed },
      { status: failed ? 502 : 200 },
    );
  } catch {
    return Response.json(
      { error: "Reminder job unavailable" },
      { status: 503 },
    );
  }
}
