import test from "node:test";
import assert from "node:assert/strict";
import { renewal, dayKey, total } from "../utils/billing.ts";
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
