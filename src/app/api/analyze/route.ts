import { NextRequest, NextResponse } from "next/server";
import { analyzePromptQuality } from "@/lib/engine/analyzer";
import { z } from "zod";

const analyzeSchema = z.object({
  prompt: z.string().min(1, "프롬프트를 입력해주세요").max(50000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = analyzeSchema.safeParse(body);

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

    const result = analyzePromptQuality(parsed.data.prompt);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Analyze API error:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "분석 중 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
