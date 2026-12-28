import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
test("cron denies guests and sends the original bill with a stable Gmail Message-ID", async (t) => {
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
    GMAIL_USER: "test@example.invalid",
    GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop",
  };
  t.after(() => {
    hooks.deregister();
    process.env = old;
    delete globalThis.mockDb;
  });
  const { default: nodemailer } = await import("nodemailer");
  const send = t.mock.fn(async (message) => ({ messageId: message.messageId }));
  const create = t.mock.method(nodemailer, "createTransport", () => ({
    sendMail: send,
  }));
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
          name: "Annual <img>",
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
  const url = "http://localhost/api/cron/renewals";
  assert.equal((await GET(new Request(url))).status, 401);
  assert.equal(send.mock.calls.length, 0);
  const run = () =>
    GET(new Request(url, { headers: { authorization: "Bearer local-test" } }));
  for (let i = 0; i < 2; i++) assert.equal((await run()).status, 200);
  account.content.profile.payments = [{ planId: "one", due: tomorrow }];
  await run();
  assert.equal(send.mock.calls.length, 2);
  delete account.content.profile.payments;
  const [body, b] = send.mock.calls.map((c) => c.arguments[0]);
  assert.equal(body.messageId, b.messageId);
  assert.equal(body.to.address, account.email);
  const smtp = create.mock.calls[0].arguments[0];
  assert.equal(smtp.host, "smtp.gmail.com");
  assert.equal(smtp.secure, true);
  assert.equal(smtp.port, 465);
  assert.equal(smtp.auth.pass, "abcdefghijklmnop");
  assert.ok(body.text.includes("12,000.00 NGN"));
  assert.ok(body.text.includes(tomorrow));
  assert.ok(body.html.includes("Annual &lt;img&gt;"));
  assert.ok(body.html.includes("12,000.00 NGN"));
  assert.equal(events[0][1], "accepted");
  for (const [error, status] of [
    [{ responseCode: 450 }, "rejected"],
    [{ code: "ETIMEDOUT" }, "unknown"],
  ]) {
    send.mock.mockImplementationOnce(async () => {
      throw error;
    });
    assert.equal((await run()).status, 502);
    assert.equal(events.at(-1)[1], status);
  }
  const { monthlyReport } = await import("../lib/monthlyReport.ts");
  assert.equal(monthlyReport([], new Date("2027-02-02T00:00Z")), undefined);
  const report = monthlyReport(
    [{ ...account.content.plans[0], date: "2027-02-01" }],
    new Date("2027-02-01T08:00Z"),
  );
  assert.match(report.email.text, /12,000.00/);
  assert.match(report.email.text, /1,000.00/);
  t.mock.timers.enable({
    apis: ["Date"],
    now: new Date("2027-02-01T08:00:00Z"),
  });
  account.content.profile = { reports: true };
  const count = send.mock.calls.length;
  assert.equal((await run()).status, 200);
  assert.equal(send.mock.calls.length, count + 1);
  assert.match(send.mock.calls.at(-1).arguments[0].subject, /February 2027/);
  account.content.profile.reports = false;
  await run();
  assert.equal(send.mock.calls.length, count + 1);
  delete process.env.GMAIL_APP_PASSWORD;
  assert.equal((await run()).status, 503);
});
