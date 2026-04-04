import { NextRequest, NextResponse } from "next/server";
import { applyTechnique, convertToXmlStructure } from "@/lib/engine/generator";
import { z } from "zod";

const generateSchema = z.object({
  prompt: z.string().min(1, "프롬프트를 입력해주세요").max(50000),
  action: z.enum(["apply-technique", "convert-xml"]),
  techniqueId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = generateSchema.safeParse(body);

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

    const { prompt, action, techniqueId } = parsed.data;

    if (action === "apply-technique") {
      if (!techniqueId) {
        return NextResponse.json(
          {
            error: "VALIDATION_ERROR",
            message: "기법 ID를 지정해주세요",
          },
          { status: 400 }
        );
      }
      const result = applyTechnique(prompt, techniqueId);
      return NextResponse.json({ success: true, data: result });
    }

    if (action === "convert-xml") {
      const result = convertToXmlStructure(prompt);
      return NextResponse.json({
        success: true,
        data: { convertedPrompt: result },
      });
    }

    return NextResponse.json(
      { error: "INVALID_ACTION", message: "지원하지 않는 작업입니다" },
      { status: 400 }
    );
  } catch (error) {
    console.error("Generate API error:", error);
    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "생성 중 오류가 발생했습니다",
      },
      { status: 500 }
    );
  }
}
