import test from "node:test";
import assert from "node:assert/strict";
import {
  reminderDates,
  cashFlow,
  chargesInMonth,
  renewal,
  dayKey,
  total,
} from "../utils/billing.ts";
test("short months preserve the original day", () => {
  const p = { date: "2026-01-31" };
  assert.equal(dayKey(renewal(p, new Date(2026, 1, 1))), "2026-02-28");
  assert.equal(dayKey(renewal(p, new Date(2026, 2, 1))), "2026-03-31");
});
test("annual leap day and payments due today", () => {
  const p = { date: "2024-02-29", annual: true };
  assert.equal(dayKey(renewal(p, new Date(2025, 1, 28))), "2025-02-28");
  assert.equal(dayKey(renewal(p, new Date(2028, 1, 1))), "2028-02-29");
});
test("annual costs are prorated and paused costs excluded", () => {
  assert.equal(
    total([
      { price: 120, annual: true },
      { price: 12 },
      { price: 55, paused: true },
    ]),
    22,
  );
  assert.equal(total([]), 0);
});

test("calendar clamps dates and groups same-day charges", () => {
  const plans = [
    { date: "2024-01-31" },
    { date: "2024-02-29", annual: true },
    { date: "2024-02-12", paused: true },
    { date: "2028-02-12" },
  ];
  const days = (y, m) =>
    chargesInMonth(plans, new Date(y, m, 1)).map((b) => b.day);
  assert.deepEqual(days(2024, 1), [29, 29]);
  assert.deepEqual(days(2025, 1), [28, 28]);
  assert.deepEqual(days(2025, 2), [31]);
});

test("annual bill counts once and averages across the year", () => {
  const plan = { date: "2025-02-10", annual: true, price: 120 };
  assert.deepEqual(cashFlow([plan], new Date(2026, 1, 1)), {
    average: 10,
    scheduled: 120,
  });
  assert.deepEqual(cashFlow([plan], new Date(2026, 2, 1)), {
    average: 10,
    scheduled: 0,
  });
});

import {
  latestQuotes,
  relativeRates,
  usable,
  snapshot,
} from "../utils/exchange.ts";
test("CBN common publication date, cross rates and expiry", () => {
  const now = Date.parse("2026-12-27");
  const usd = [
    { ratedate: "December-24-2026", weightedAvgRate: "1500" },
    { ratedate: "December-25-2026", weightedAvgRate: "1600" },
  ];
  const others = [
    { ratedate: "2026-12-24", currency: "EURO", centralrate: "1650" },
    {
      ratedate: "2026-12-24",
      currency: "POUNDS STERLING",
      centralrate: "1800",
    },
  ];
  const q = latestQuotes(usd, others, now);
  assert.equal(q.date, "2026-12-24");
  assert.equal(relativeRates(q, "NGN").USD.value, 1500);
  assert.equal(relativeRates(q, "USD").GBP.value, 1.2);
  assert.equal(latestQuotes(usd, [], now), null);
  assert.equal(usable(snapshot, now + 10 * 86400000), false);
});

test("renewal window uses account date, excludes paused and catches up before due", () => {
  const plans = [
    { date: "2026-01-31" },
    { date: "2026-02-28", paused: true },
    { date: "2026-03-02" },
  ];
  const now = new Date("2026-02-24T23:30Z");
  const run = (zone, date = now) =>
    reminderDates(plans, { zone, days: 3 }, date);
  assert.deepEqual(run("UTC"), []);
  assert.deepEqual(
    run("Africa/Lagos").map((r) => r.due),
    ["2026-02-28"],
  );
  assert.equal(run("UTC", new Date("2026-02-27T12:00Z"))[0].due, "2026-02-28");
  assert.ok(
    !run("UTC", new Date("2026-02-28T09:00Z")).some(
      (r) => r.due === "2026-02-28",
    ),
  );
});
