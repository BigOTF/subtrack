import {
  createLog,
  getAccounts,
  claimEvent,
  finishEvent,
} from "../lib/reminderSql.ts";
import { neon } from "@neondatabase/serverless";
import env from "@next/env";
import assert from "node:assert/strict";
env.loadEnvConfig(process.cwd());
async function check(label, run) {
  try {
    await run();
    console.log("PASS", label);
  } catch (err) {
    console.error("FAIL", label, err.cause?.code ?? err.code ?? err.name);
    process.exitCode = 1;
  }
}
await check("Auth configuration and anonymous session", async () => {
  assert.ok(process.env.NEON_AUTH_COOKIE_SECRET?.length >= 32);
  const url = new URL(
    process.env.NEON_AUTH_BASE_URL.replace(/\/$/, "") + "/get-session",
  );
  assert.equal(url.protocol, "https:");
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  console.log("Anonymous endpoint HTTP", response.status);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.ok(data === null || data?.session === null);
});
await check("Workspace schema and permissions", async () => {
  const sql = neon(process.env.DATABASE_URL);
  const [row] = await sql.query(
    "select to_regclass('public.subtrack_workspaces') is not null as present, to_regclass('neon_auth.user') is not null as auth",
  );
  console.log(
    "Workspace table present",
    row.present,
    "Neon Auth user table present",
    row.auth,
  );
  assert.ok(row.present && row.auth);
  await sql.query(
    "select owner_id, version, content from public.subtrack_workspaces limit 0",
  );
  const [access] = await sql.query(
    "select has_table_privilege('public.subtrack_workspaces','SELECT') and has_table_privilege('public.subtrack_workspaces','INSERT') and has_table_privilege('public.subtrack_workspaces','UPDATE') as ok",
  );
  assert.ok(access.ok);
});
await check(
  "Temporary workspace round trip, owner filter and stale revision",
  async () => {
    const sql = neon(process.env.DATABASE_URL);
    const results = await sql.transaction([
      sql.query(
        "create temporary table probe_workspace (like public.subtrack_workspaces including indexes) on commit drop",
      ),
      sql.query(
        "insert into pg_temp.probe_workspace values ('one',1,$1::jsonb),('two',1,$2::jsonb)",
        [
          JSON.stringify({ plans: [{ price: 1600 }] }),
          JSON.stringify({ plans: [] }),
        ],
      ),
      sql.query(
        "update pg_temp.probe_workspace set version=version+1 where owner_id='one' and version=1 returning content",
      ),
      sql.query(
        "update pg_temp.probe_workspace set version=version+1 where owner_id='one' and version=1 returning version",
      ),
      sql.query(
        "select version,content from pg_temp.probe_workspace where owner_id='two'",
      ),
    ]);
    assert.equal(results[2][0].content.plans[0].price, 1600);
    assert.equal(results[3].length, 0);
    assert.deepEqual(results[4], [{ version: 1, content: { plans: [] } }]);
  },
);

await check(
  "Temporary reminder job: eligibility, duplicate and retry claims",
  async () => {
    const sql = neon(process.env.DATABASE_URL);
    function local(query, params = []) {
      return sql.query(
        query
          .replace("CREATE TABLE IF NOT EXISTS", "CREATE TEMPORARY TABLE")
          .replaceAll("subtrack_reminder_log", "pg_temp.test_log")
          .replaceAll("subtrack_workspaces", "pg_temp.test_plans")
          .replaceAll('neon_auth."user"', "pg_temp.test_users"),
        params,
      );
    }
    const args = ["demo", "2027-01-01", "a", 1, "test@example.invalid"];
    const claim = () => local(claimEvent, args);
    const result = await sql.transaction([
      sql.query(
        'create temporary table test_users(id text,email text,"emailVerified" boolean,banned boolean) on commit drop',
      ),
      sql.query(
        "create temporary table test_plans(owner_id text,version int,content jsonb) on commit drop",
      ),
      sql.query(
        "insert into pg_temp.test_users values ('a','test@example.invalid',true,false),('b','other@example.invalid',false,false)",
      ),
      sql.query(
        "insert into pg_temp.test_plans select id,1,$1::jsonb from pg_temp.test_users",
        [
          JSON.stringify({
            profile: { reminder: { days: 3, zone: "Africa/Lagos" } },
          }),
        ],
      ),
      local(createLog + " ON COMMIT DROP"),
      local(getAccounts),
      claim(),
      claim(),
      local(finishEvent, ["demo", "rejected", null]),
      sql.query(
        "update pg_temp.test_log set attempted_at=now()-interval '6 minutes'",
      ),
      claim(),
      local(finishEvent, ["demo", "accepted", "simulated"]),
      sql.query(
        "update pg_temp.test_log set attempted_at=now()-interval '6 minutes'",
      ),
      claim(),
    ]);
    assert.deepEqual(
      [5, 6, 7, 10, 13].map((i) => result[i].length),
      [1, 1, 0, 1, 0],
    );
  },
);
