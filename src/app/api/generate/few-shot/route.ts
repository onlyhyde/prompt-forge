import { NextRequest, NextResponse } from "next/server";
import { generateFewShotExamples } from "@/lib/engine/generator";
import { z } from "zod";

const fewShotSchema = z.object({
  taskDescription: z.string().min(1, "작업 설명을 입력해주세요").max(5000),
  count: z.number().int().min(1).max(10).default(3),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = fewShotSchema.safeParse(body);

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

    const { taskDescription, count } = parsed.data;
    const examples = generateFewShotExamples(taskDescription, { count });

    return NextResponse.json({
      success: true,
      data: { examples },
    });
  } catch (error) {
    console.error("Few-shot API error:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "예시 생성 중 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
