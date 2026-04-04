import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import type { PlanId } from "@/lib/stripe";

// ─── Redis Client ─────────────────────────────────────────────────────────────

let redis: Redis | null = null;

function getRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redis;
}

// ─── Rate Limiters ────────────────────────────────────────────────────────────

const rateLimiterCache = new Map<string, Ratelimit>();

export function createRateLimiter(plan: PlanId): Ratelimit {
  const cached = rateLimiterCache.get(plan);
  if (cached) return cached;

  const r = getRedis();
  let limiter: Ratelimit;

  if (plan === "free") {
    // Free: 10 requests per day (sliding window)
    limiter = new Ratelimit({
      redis: r,
      limiter: Ratelimit.slidingWindow(10, "1 d"),
      prefix: `pf:rl:${plan}`,
      analytics: true,
    });
  } else {
    // Pro / Team / Enterprise: 1000 per minute — effectively unlimited, but still tracked
    limiter = new Ratelimit({
      redis: r,
      limiter: Ratelimit.slidingWindow(1000, "1 m"),
      prefix: `pf:rl:${plan}`,
      analytics: true,
    });
  }

  rateLimiterCache.set(plan, limiter);
  return limiter;
}

// ─── Rate Limit Check ─────────────────────────────────────────────────────────

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp (ms)
}

export async function checkRateLimit(
  userId: string,
  plan: PlanId
): Promise<RateLimitResult> {
  try {
    const limiter = createRateLimiter(plan);
    const result = await limiter.limit(userId);

    return {
      success: result.success,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
    };
  } catch (error) {
    // If Redis is unavailable, fail open for paid plans to avoid blocking paying users
    console.error("[rate-limit] Redis error:", error);
    if (plan === "free") {
      return { success: false, limit: 10, remaining: 0, reset: Date.now() + 86_400_000 };
    }
    return { success: true, limit: 1000, remaining: 999, reset: Date.now() + 60_000 };
  }
}

// ─── Usage Tracking ───────────────────────────────────────────────────────────

export type UsageAction = "analyze" | "generate" | "evaluate";

export interface TrackUsageOptions {
  userId: string;
  action: UsageAction;
  tokens?: number;
  cost?: number; // microcents
}

export async function trackUsage(options: TrackUsageOptions): Promise<void> {
  const { userId, action, tokens = 0, cost = 0 } = options;

  try {
    const r = getRedis();
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const key = `pf:usage:${userId}:${today}:${action}`;
    const TTL = 60 * 60 * 24 * 8; // 8 days

    const pipeline = r.pipeline();
    pipeline.incr(key);
    pipeline.expire(key, TTL);

    if (tokens > 0) {
      pipeline.incrby(`pf:tokens:${userId}:${today}`, tokens);
      pipeline.expire(`pf:tokens:${userId}:${today}`, TTL);
    }

    if (cost > 0) {
      pipeline.incrby(`pf:cost:${userId}:${today}`, cost);
      pipeline.expire(`pf:cost:${userId}:${today}`, TTL);
    }

    await pipeline.exec();
  } catch (error) {
    // Non-fatal — usage tracking failure should not block the request
    console.error("[rate-limit] trackUsage error:", error);
  }
}

// ─── Usage Summary ────────────────────────────────────────────────────────────

export interface DailyUsageSummary {
  date: string;
  analyze: number;
  generate: number;
  evaluate: number;
  total: number;
}

export async function getUserUsageHistory(
  userId: string,
  days = 7
): Promise<DailyUsageSummary[]> {
  try {
    const r = getRedis();
    const summaries: DailyUsageSummary[] = [];

    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().slice(0, 10);

      const [analyze, generate, evaluate] = await Promise.all([
        r.get<number>(`pf:usage:${userId}:${dateStr}:analyze`),
        r.get<number>(`pf:usage:${userId}:${dateStr}:generate`),
        r.get<number>(`pf:usage:${userId}:${dateStr}:evaluate`),
      ]);

      const a = analyze ?? 0;
      const g = generate ?? 0;
      const e = evaluate ?? 0;

      summaries.push({ date: dateStr, analyze: a, generate: g, evaluate: e, total: a + g + e });
    }

    return summaries.reverse();
  } catch (error) {
    console.error("[rate-limit] getUserUsageHistory error:", error);
    return [];
  }
}
