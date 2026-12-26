// ==========================================
// Rate limit stored in MongoDB (server only), so it survives restarts and is shared by
// every serverless instance. Keys (user id, network address) are hashed, never stored as is.
// Without a database it falls back to memory.
// ==========================================

import { createHash } from "node:crypto";
import { db, isDbConfigured } from "@/lib/mongodb";

interface Bucket {
  _id: string;
  count: number;
  expireAt: Date;
}

const buckets = () => db.collection<Bucket>("rate_limits");

let indexReady: Promise<unknown> | null = null;
const ensureIndex = () =>
  (indexReady ??= buckets()
    .createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 })
    .catch(() => {
      indexReady = null;
    }));

const memory = new Map<string, { count: number; expiresAt: number }>();
function hitMemory(id: string, expiresAt: number) {
  const now = Date.now();
  if (memory.size > 5000) {
    for (const [key, value] of memory) if (value.expiresAt <= now) memory.delete(key);
  }
  const entry = memory.get(id) ?? { count: 0, expiresAt };
  entry.count += 1;
  memory.set(id, entry);
  return entry.count;
}

/** Counts one hit and returns true when `key` went over `limit` in the current time window */
export async function isRateLimited(scope: string, key: string, limit: number, windowMs: number) {
  const window = Math.floor(Date.now() / windowMs);
  const hash = createHash("sha256")
    .update(`${process.env.BETTER_AUTH_SECRET ?? ""}:${key}`)
    .digest("hex")
    .slice(0, 32);
  const id = `${scope}:${hash}:${window}`;
  const expiresAt = (window + 1) * windowMs;

  if (isDbConfigured) {
    const hit = () =>
      buckets().findOneAndUpdate(
        { _id: id },
        { $inc: { count: 1 }, $setOnInsert: { expireAt: new Date(expiresAt) } },
        { upsert: true, returnDocument: "after" },
      );
    try {
      await ensureIndex();
      // Two first requests at the same moment can collide on insert: the retry then succeeds
      const bucket = await hit().catch(hit);
      if (bucket) return bucket.count > limit;
    } catch {
      /* database unreachable: use memory below */
    }
  }
  return hitMemory(id, expiresAt) > limit;
}

export const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
