import "server-only";
import { createHash } from "node:crypto";
import { database, databaseConfigured } from "../db";

export type QuotaKind = "ai" | "handoff";

export type QuotaResult = {
  allowed: boolean;
  reason?: "hour" | "day" | "global";
  retryAfter?: number;
};

const limits: Record<QuotaKind, { hour: number; day: number }> = {
  ai: { hour: 25, day: 80 },
  handoff: { hour: 2, day: 3 },
};

const globalDailyAiLimit = Number(process.env.CHAT_DAILY_AI_LIMIT) || 250;

export function visitorHash(ip: string) {
  const salt = process.env.CHAT_RATE_SALT ?? "goji-labs-phil";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 40);
}

export function requestIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Counts recent chat requests before recording the new one. If the database is
 * unavailable the chat keeps working; the free provider's own limits still apply.
 */
export async function checkQuota(ipHash: string, kind: QuotaKind): Promise<QuotaResult> {
  if (!databaseConfigured()) return { allowed: true };
  const limit = limits[kind];
  try {
    const db = database();
    const { rows: [counts] } = await db.query<{ hour: number; day: number; global_day: number }>(`
      SELECT
        count(*) FILTER (WHERE created_at > now() - interval '1 hour')::int AS hour,
        count(*) FILTER (WHERE created_at > now() - interval '1 day')::int AS day,
        (SELECT count(*) FROM site_chat.requests WHERE kind = 'ai' AND created_at > now() - interval '1 day')::int AS global_day
      FROM site_chat.requests
      WHERE ip_hash = $1 AND kind = $2`, [ipHash, kind]);

    if (counts.hour >= limit.hour) return { allowed: false, reason: "hour", retryAfter: 900 };
    if (counts.day >= limit.day) return { allowed: false, reason: "day", retryAfter: 3600 };
    if (kind === "ai" && counts.global_day >= globalDailyAiLimit) return { allowed: false, reason: "global", retryAfter: 3600 };

    await db.query("INSERT INTO site_chat.requests (ip_hash, kind) VALUES ($1, $2)", [ipHash, kind]);
    if (Math.random() < 0.03) {
      await db.query("DELETE FROM site_chat.requests WHERE created_at < now() - interval '7 days'").catch(() => undefined);
    }
    return { allowed: true };
  } catch (error) {
    console.error("Chat quota check failed; allowing the request", {
      reason: error instanceof Error ? error.message : "unknown",
    });
    return { allowed: true };
  }
}
