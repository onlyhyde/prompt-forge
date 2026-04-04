import { NextRequest, NextResponse } from "next/server";
import {
  scanSecurityVulnerabilities,
  generateDefenseWrapper,
} from "@/lib/engine/security";
import { z } from "zod";

const scanSchema = z.object({
  prompt: z.string().min(1, "프롬프트를 입력해주세요").max(50000),
  includeWrapper: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = scanSchema.safeParse(body);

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

    const { prompt, includeWrapper } = parsed.data;
    const scanResult = scanSecurityVulnerabilities(prompt);

    const response: Record<string, unknown> = {
      success: true,
      data: scanResult,
    };

    if (includeWrapper && scanResult.score < 70) {
      response.defenseWrapper = generateDefenseWrapper(prompt);
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("Security scan API error:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "보안 스캔 중 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
