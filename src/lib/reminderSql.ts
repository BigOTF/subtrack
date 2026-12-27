export const createLog =
  "CREATE TABLE IF NOT EXISTS subtrack_reminder_log (event_key text primary key, due date not null, status text not null, attempted_at timestamptz not null default now(), started_at timestamptz not null default now(), provider_id text)";
export const getAccounts = `SELECT w.owner_id,w.version,w.content,u.email FROM subtrack_workspaces w JOIN neon_auth."user" u ON u.id::text=w.owner_id WHERE w.content->'profile'->'reminder' IS NOT NULL AND u."emailVerified" AND NOT coalesce(u.banned,false)`;
export const claimEvent = `INSERT INTO subtrack_reminder_log AS log(event_key,due,status)
SELECT $1,$2,'sending' FROM subtrack_workspaces w JOIN neon_auth."user" u ON u.id::text=w.owner_id
WHERE w.owner_id=$3 AND w.version=$4 AND u.email=$5 AND u."emailVerified" AND NOT coalesce(u.banned,false)
ON CONFLICT(event_key) DO UPDATE SET status='sending',attempted_at=now()
WHERE log.status IN ('sending','failed') AND log.attempted_at<now()-interval '5 minutes'
AND log.started_at>now()-interval '23 hours' RETURNING event_key`;
export const finishEvent =
  "UPDATE subtrack_reminder_log SET status=$2,provider_id=$3 WHERE event_key=$1";
