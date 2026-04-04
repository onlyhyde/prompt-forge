import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen px-6 py-24 text-center">
      {/* Background grid decoration */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Radial glow */}
        <div
          className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, var(--brand-primary) 0%, var(--brand-accent) 60%, transparent 100%)",
          }}
        />
      </div>

      {/* Logo mark */}
      <div className="mb-8 flex items-center justify-center">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-black text-white shadow-lg"
          style={{
            background:
              "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
          }}
          aria-hidden="true"
        >
          PF
        </div>
      </div>

      {/* Heading */}
      <h1 className="mb-4 text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
        <span
          style={{
            background:
              "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          PromptForge
        </span>
      </h1>

      {/* Tagline */}
      <p
        className="mb-3 text-lg font-medium sm:text-xl"
        style={{ color: "var(--text-primary)" }}
      >
        AI 프롬프트의 품질을 분석하고 자동으로 최적화하세요
      </p>
      <p
        className="mb-12 max-w-xl text-base leading-relaxed"
        style={{ color: "var(--text-secondary)" }}
      >
        Analyze prompt quality across models, apply proven techniques, and
        iterate faster with AI-powered suggestions.
      </p>

      {/* CTA buttons */}
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Link
          href="/dashboard"
          className="inline-flex h-12 items-center justify-center rounded-lg px-8 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            background:
              "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
          }}
        >
          무료로 시작하기
        </Link>

        <Link
          href="/about"
          className="inline-flex h-12 items-center justify-center rounded-lg border px-8 text-sm font-semibold transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            borderColor: "var(--border)",
            color: "var(--text-primary)",
          }}
        >
          더 알아보기
        </Link>
      </div>

      {/* Social proof / feature hints */}
      <div
        className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-3 max-w-2xl w-full text-left"
      >
        {[
          {
            icon: "⚡",
            title: "실시간 분석",
            desc: "프롬프트 입력 즉시 품질 점수와 개선 제안을 확인하세요.",
          },
          {
            icon: "🔬",
            title: "기법 추천",
            desc: "Chain-of-Thought, RAG 등 검증된 프롬프트 기법을 자동 추천합니다.",
          },
          {
            icon: "📊",
            title: "모델 비교",
            desc: "OpenAI, Claude, Gemini 응답을 나란히 비교 분석하세요.",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="rounded-xl border p-5"
            style={{
              borderColor: "var(--border)",
              backgroundColor: "color-mix(in srgb, var(--surface) 60%, transparent)",
            }}
          >
            <div className="mb-2 text-xl" aria-hidden="true">
              {feature.icon}
            </div>
            <h2
              className="mb-1 text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {feature.title}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {feature.desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
