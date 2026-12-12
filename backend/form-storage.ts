import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import type { FormKind } from "./form-options";

let pool: Pool | undefined;

function database() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("Form database is not configured");
    pool = new Pool({ connectionString, max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
    pool.on("error", () => console.error("Idle form database connection closed unexpectedly"));
    attachDatabasePool(pool);
  }
  return pool;
}

type Submission = { id: string; kind: FormKind; fields: Record<string, string | undefined>; sourcePath: string | null };

export async function saveSubmission({ id, kind, fields, sourcePath }: Submission, notify: () => Promise<void>) {
  const db = database();
  const values = [id, kind, JSON.stringify(fields)];
  // Commit the submission before contacting the mail provider. Only one request
  // claims delivery; a retry can reclaim it if a previous process stopped.
  const claim = await db.query<{ started: string }>(`
    INSERT INTO site_forms.submissions AS s (id, form_type, fields, source_path, notification_started_at)
    VALUES ($1, $2, $3::jsonb, $4, now())
    ON CONFLICT (id) DO UPDATE SET notification_started_at = now()
      WHERE s.form_type = EXCLUDED.form_type AND s.fields = EXCLUDED.fields AND s.notified_at IS NULL
        AND (s.notification_started_at IS NULL OR s.notification_started_at < now() - interval '2 minutes')
    RETURNING notification_started_at::text AS started`, [...values, sourcePath]);

  if (!claim.rowCount) {
    const { rows: [existing] } = await db.query<{ matches: boolean; notified: boolean }>(`
      SELECT form_type = $2 AND fields = $3::jsonb AS matches, notified_at IS NOT NULL AS notified
      FROM site_forms.submissions WHERE id = $1`, values);
    if (!existing?.matches) return "conflict";
    return existing.notified ? "sent" : "in-progress";
  }

  let sent = false;
  try {
    await notify();
    sent = true;
  } finally {
    // A failed delivery leaves the saved row eligible for another attempt.
    await db.query(`UPDATE site_forms.submissions SET notification_started_at = NULL,
      notified_at = CASE WHEN $3::boolean THEN now() ELSE NULL END
      WHERE id = $1 AND notification_started_at = $2::timestamptz`, [id, claim.rows[0].started, sent]);
  }
  return "sent";
}
