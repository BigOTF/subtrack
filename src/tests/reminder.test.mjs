import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
test("cron denies guests and sends the original bill with a stable provider key", async (t) => {
  const hooks = registerHooks({
    resolve(name, ctx, next) {
      if (name.startsWith("@/"))
        return {
          shortCircuit: true,
          url: new URL("../" + name.slice(2) + ".ts", import.meta.url).href,
        };
      if (name === "@neondatabase/serverless")
        return {
          shortCircuit: true,
          url: "data:text/javascript,export const neon=()=>globalThis.mockDb",
        };
      return next(name, ctx);
    },
  });
  const old = process.env;
  process.env = {
    ...old,
    CRON_SECRET: "local-test",
    DATABASE_URL: "mock",
    REMINDER_FROM: "test@example.invalid",
    RESEND_API_KEY: "mock",
  };
  t.after(() => {
    hooks.deregister();
    process.env = old;
    delete globalThis.mockDb;
  });
  const { GET } = await import("../app/api/cron/renewals/route.ts");
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const account = {
    owner_id: "test",
    email: "recipient@example.invalid",
    version: 1,
    content: {
      profile: { reminder: { zone: "UTC", days: 1 } },
      plans: [
        {
          id: "one",
          date: tomorrow,
          name: "Annual",
          annual: true,
          price: 12000,
          currency: "NGN",
        },
      ],
    },
  };
  const events = [];
  globalThis.mockDb = {
    query: async (q, params) => {
      if (q.startsWith("SELECT")) return [account];
      if (q.startsWith("INSERT")) return [{}];
      if (q.startsWith("UPDATE")) events.push(params);
      return [];
    },
  };
  const send = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ id: "test-id" }),
  );
  const url = "http://localhost/api/cron/renewals";
  assert.equal((await GET(new Request(url))).status, 401);
  assert.equal(send.mock.calls.length, 0);
  const run = () =>
    GET(new Request(url, { headers: { authorization: "Bearer local-test" } }));
  for (let i = 0; i < 2; i++) assert.equal((await run()).status, 200);
  const [a, b] = send.mock.calls.map((c) => c.arguments[1]);
  assert.equal(a.headers["Idempotency-Key"], b.headers["Idempotency-Key"]);
  const body = JSON.parse(a.body);
  assert.deepEqual(body.to, [account.email]);
  assert.ok(body.text.includes("12,000.00 NGN"));
  assert.ok(body.text.includes(tomorrow));
  assert.equal(events[0][1], "accepted");
});
