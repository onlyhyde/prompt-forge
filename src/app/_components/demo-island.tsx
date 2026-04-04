'use client';

import { useEffect, useState } from "react";
import { ScoreMeter } from "@/components/primitives/score-meter";
import { TechniqueTag } from "@/components/primitives/technique-tag";

const PROMPT_TEXT =
  `당신은 전문 코드 리뷰어입니다. 아래 Python 함수를 검토하고
버그, 성능 문제, 코드 스타일을 분석해 주세요.

함수:
\`\`\`python
def calculate_total(items):
    total = 0
    for i in items:
        total = total + i['price']
    return total
\`\`\``;

const TECHNIQUES: Array<{ name: string; category: "reasoning" | "generation" | "retrieval" | "security" | "agent" }> = [
  { name: "Chain-of-Thought", category: "reasoning" },
  { name: "역할 부여", category: "generation" },
  { name: "구조화 출력", category: "generation" },
  { name: "Few-Shot", category: "reasoning" },
];

const DIMENSIONS = [
  { label: "명확성", value: 88 },
  { label: "구체성", value: 82 },
  { label: "맥락", value: 76 },
  { label: "안전성", value: 95 },
  { label: "효율성", value: 80 },
  { label: "일관성", value: 84 },
];

export function DemoIsland() {
  const [score, setScore] = useState(0);
  const [visibleTags, setVisibleTags] = useState(0);
  const [dimVisible, setDimVisible] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setStarted(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!started) return;

    // Animate score from 0 to 85 over ~1.2s
    const target = 85;
    const duration = 1200;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setScore(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };

    const scoreRaf = requestAnimationFrame(tick);

    // Fade in dimension bars after short delay
    const dimTimer = setTimeout(() => setDimVisible(true), 400);

    // Reveal technique tags one by one
    const tagTimers = TECHNIQUES.map((_, i) =>
      setTimeout(() => setVisibleTags(i + 1), 800 + i * 180)
    );

    return () => {
      cancelAnimationFrame(scoreRaf);
      clearTimeout(dimTimer);
      tagTimers.forEach(clearTimeout);
    };
  }, [started]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden border"
      style={{ borderColor: "var(--border)" }}>

      {/* Left: fake editor */}
      <div className="bg-[#0D1117] p-6 font-mono text-sm leading-relaxed">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-3 h-3 rounded-full bg-[#FF5F57]" />
          <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
          <span className="w-3 h-3 rounded-full bg-[#28C840]" />
          <span className="ml-2 text-xs" style={{ color: "var(--text-tertiary)" }}>
            prompt.txt
          </span>
        </div>
        <pre className="whitespace-pre-wrap" style={{ color: "var(--text-secondary)" }}>
          <span style={{ color: "#79C0FF" }}>당신은</span>
          <span style={{ color: "var(--text-primary)" }}> 전문 코드 리뷰어입니다. 아래 Python 함수를 검토하고{"\n"}버그, 성능 문제, 코드 스타일을 분석해 주세요.{"\n\n"}</span>
          <span style={{ color: "#79C0FF" }}>함수:</span>
          <span style={{ color: "var(--text-primary)" }}>{"\n"}</span>
          <span style={{ color: "#A5D6FF" }}>{"`\`\`python"}</span>
          <span style={{ color: "var(--text-secondary)" }}>{"\n"}def </span>
          <span style={{ color: "#D2A8FF" }}>calculate_total</span>
          <span style={{ color: "var(--text-secondary)" }}>(items):{"\n"}    total = 0{"\n"}    for i in items:{"\n"}        total = total + i[</span>
          <span style={{ color: "#A5D6FF" }}>'price'</span>
          <span style={{ color: "var(--text-secondary)" }}>]{"\n"}    return total{"\n"}</span>
          <span style={{ color: "#A5D6FF" }}>{"`\`\`"}</span>
        </pre>

        {/* Simulated cursor blink */}
        <span
          className="inline-block w-2 h-4 mt-1"
          style={{
            backgroundColor: "var(--brand-primary)",
            animation: "pulse 1s step-start infinite",
          }}
          aria-hidden="true"
        />
      </div>

      {/* Right: analysis panel */}
      <div className="p-6 flex flex-col gap-5"
        style={{ backgroundColor: "var(--surface)" }}>

        {/* Score + label */}
        <div className="flex items-center gap-4">
          <ScoreMeter score={score} size="lg" label="종합 점수" />
          <div>
            <p className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
              프롬프트 분석 완료
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              6개 차원을 기반으로 평가했습니다
            </p>
          </div>
        </div>

        {/* Dimension bars */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {DIMENSIONS.map((dim, i) => (
            <div key={dim.label}>
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: "var(--text-secondary)" }}>{dim.label}</span>
                <span style={{ color: "var(--brand-primary)" }}>{dim.value}</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: "var(--border)" }}>
                <div
                  className="h-full rounded-full"
                  style={{
                    width: dimVisible ? `${dim.value}%` : "0%",
                    backgroundColor: "var(--brand-primary)",
                    transition: `width 0.7s ease ${i * 80}ms`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Technique recommendations */}
        <div>
          <p className="text-xs font-medium mb-2" style={{ color: "var(--text-tertiary)" }}>
            추천 기법
          </p>
          <div className="flex flex-wrap gap-2">
            {TECHNIQUES.slice(0, visibleTags).map((t) => (
              <TechniqueTag key={t.name} name={t.name} category={t.category} />
            ))}
          </div>
        </div>

        {/* Suggestion callout */}
        <div className="rounded-lg p-3 text-xs leading-relaxed"
          style={{
            backgroundColor: "rgba(99,102,241,0.1)",
            borderLeft: "3px solid var(--brand-primary)",
            color: "var(--text-secondary)",
          }}>
          <span style={{ color: "var(--brand-primary)", fontWeight: 600 }}>개선 제안: </span>
          Chain-of-Thought 기법을 추가하면 분석 품질이 약 15% 향상될 수 있습니다.
        </div>
      </div>
    </div>
  );
}
