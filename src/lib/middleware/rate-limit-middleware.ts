import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { checkRateLimit, trackUsage, type UsageAction } from "@/lib/rate-limit";
import type { PlanId } from "@/lib/stripe";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface WithRateLimitOptions {
  action?: UsageAction;
}

// ─── Middleware ───────────────────────────────────────────────────────────────

export async function withRateLimit(
  request: NextRequest,
  handler: () => Promise<NextResponse>,
  options: WithRateLimitOptions = {}
): Promise<NextResponse> {
  // Resolve user session
  const session = await getSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      {
        error: "UNAUTHORIZED",
        message: "이 기능을 사용하려면 로그인이 필요합니다",
      },
      { status: 401 }
    );
  }

  const userId = session.user.id;
  const plan = (session.user.role ?? "free") as PlanId;

  // Check rate limit
  const rateLimitResult = await checkRateLimit(userId, plan);

  if (!rateLimitResult.success) {
    const resetDate = new Date(rateLimitResult.reset);
    const retryAfterSeconds = Math.ceil(
      (rateLimitResult.reset - Date.now()) / 1000
    );

    return NextResponse.json(
      {
        error: "RATE_LIMIT_EXCEEDED",
        message:
          plan === "free"
            ? `일일 사용량(${rateLimitResult.limit}회)을 초과했습니다. 내일 다시 시도하거나 플랜을 업그레이드하세요.`
            : "요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.",
        limit: rateLimitResult.limit,
        remaining: rateLimitResult.remaining,
        reset: resetDate.toISOString(),
        upgradeUrl: plan === "free" ? "/settings" : undefined,
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Limit": String(rateLimitResult.limit),
          "X-RateLimit-Remaining": String(rateLimitResult.remaining),
          "X-RateLimit-Reset": String(rateLimitResult.reset),
          "Retry-After": String(retryAfterSeconds),
        },
      }
    );
  }

  // Execute the actual handler
  const response = await handler();

  // Track usage on success (non-blocking)
  if (options.action && response.status >= 200 && response.status < 300) {
    trackUsage({ userId, action: options.action }).catch((err: unknown) => {
      console.error("[rate-limit-middleware] trackUsage failed:", err);
    });
  }

  // Attach rate limit headers to successful responses
  response.headers.set("X-RateLimit-Limit", String(rateLimitResult.limit));
  response.headers.set(
    "X-RateLimit-Remaining",
    String(rateLimitResult.remaining - 1)
  );
  response.headers.set("X-RateLimit-Reset", String(rateLimitResult.reset));

  return response;
}
