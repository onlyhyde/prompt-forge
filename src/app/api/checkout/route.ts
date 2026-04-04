import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { createCheckoutSession, PLANS } from "@/lib/stripe";

// ─── Schema ───────────────────────────────────────────────────────────────────

const checkoutSchema = z.object({
  planId: z.enum(["pro", "team"]),
});

// ─── POST /api/checkout ───────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // Auth guard
    const session = await getSession();

    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json(
        {
          error: "UNAUTHORIZED",
          message: "이 기능을 사용하려면 로그인이 필요합니다",
        },
        { status: 401 }
      );
    }

    // Prevent users already on a paid plan from double-subscribing via this endpoint
    const currentRole = session.user.role ?? "free";
    if (currentRole !== "free") {
      return NextResponse.json(
        {
          error: "ALREADY_SUBSCRIBED",
          message: "이미 유료 플랜을 이용 중입니다. 구독 관리에서 변경해주세요.",
        },
        { status: 409 }
      );
    }

    // Validate body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "INVALID_JSON", message: "요청 본문이 올바른 JSON 형식이 아닙니다" },
        { status: 400 }
      );
    }

    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: parsed.error.issues[0].message,
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { planId } = parsed.data;
    const plan = PLANS[planId];

    if (!plan.priceId) {
      return NextResponse.json(
        {
          error: "PLAN_NOT_AVAILABLE",
          message: `${plan.name} 플랜은 현재 이용할 수 없습니다`,
        },
        { status: 422 }
      );
    }

    // Create Stripe Checkout session
    const url = await createCheckoutSession(
      session.user.id,
      session.user.email,
      planId
    );

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[checkout] Stripe Checkout session creation error:", error);

    const isStripeError =
      error instanceof Error && error.constructor.name === "StripeError";

    return NextResponse.json(
      {
        error: "CHECKOUT_FAILED",
        message: isStripeError
          ? "결제 세션 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
          : "서버 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
