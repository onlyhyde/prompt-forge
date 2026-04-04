import { NextRequest, NextResponse } from "next/server";
import { recommendTechniques, classifyTaskType } from "@/lib/engine/recommender";
import { z } from "zod";

const recommendSchema = z.object({
  prompt: z.string().min(1, "프롬프트를 입력해주세요").max(50000),
  model: z.enum(["openai", "claude", "gemini"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = recommendSchema.safeParse(body);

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

    const { prompt, model } = parsed.data;
    const taskType = classifyTaskType(prompt);
    const recommendations = recommendTechniques(prompt, model ? { model } : undefined);

    return NextResponse.json({
      success: true,
      data: {
        taskType,
        recommendations,
      },
    });
  } catch (error) {
    console.error("Recommend API error:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "추천 중 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
