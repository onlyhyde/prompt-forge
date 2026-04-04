import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  Lightbulb,
  Shield,
  Check,
  ArrowRight,
  Zap,
  Users,
  Building2,
  GitFork,
  Globe,
  ChevronRight,
} from "lucide-react";
import { DemoIsland } from "./_components/demo-island";

export const metadata: Metadata = {
  title: "PromptForge — AI 프롬프트 품질 분석 및 최적화",
  description:
    "PromptForge는 실시간 품질 분석, 18가지 기법 추천, 보안 스캐닝으로 AI 프롬프트를 자동 최적화합니다.",
  keywords: [
    "프롬프트 엔지니어링",
    "AI 프롬프트",
    "prompt optimization",
    "LLM",
    "GPT",
    "Claude",
    "Gemini",
    "prompt quality",
  ],
  openGraph: {
    title: "PromptForge — AI 프롬프트 품질 분석 및 최적화",
    description:
      "실시간 품질 분석, 18가지 기법 추천, 보안 스캐닝까지. AI 프롬프트의 모든 것.",
    type: "website",
    locale: "ko_KR",
  },
};

// ─── Data ───────────────────────────────────────────────────────────────────

const FEATURES = [
  {
    icon: BarChart3,
    title: "실시간 품질 분석",
    desc: "6차원 분석으로 프롬프트 점수를 즉시 확인하세요. 명확성, 구체성, 맥락, 안전성, 효율성, 일관성을 종합 평가합니다.",
    color: "var(--brand-primary)",
    bg: "rgba(99,102,241,0.1)",
  },
  {
    icon: Lightbulb,
    title: "스마트 기법 추천",
    desc: "18가지 검증된 기법 중 현재 프롬프트에 최적화된 기법을 자동으로 추천합니다. Chain-of-Thought, RAG, Few-Shot 등.",
    color: "var(--brand-accent)",
    bg: "rgba(6,182,212,0.1)",
  },
  {
    icon: Shield,
    title: "보안 취약점 스캐닝",
    desc: "Prompt Injection, PII 노출, 탈옥 시도 등 11가지 보안 위협을 자동으로 탐지하고 경고합니다.",
    color: "var(--success)",
    bg: "rgba(16,185,129,0.1)",
  },
] as const;

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "프롬프트 입력",
    desc: "에디터에 프롬프트를 작성하세요. 마크다운, 코드 블록, 멀티라인 모두 지원합니다.",
  },
  {
    step: "02",
    title: "AI 분석",
    desc: "실시간으로 품질을 분석하고 6차원 점수와 구체적인 개선안을 즉시 제시합니다.",
  },
  {
    step: "03",
    title: "최적화 적용",
    desc: "원클릭으로 기법을 적용하고 개선 전후를 나란히 비교해 최적의 프롬프트를 완성하세요.",
  },
] as const;

const PRICING = [
  {
    name: "Free",
    price: "₩0",
    period: "/월",
    desc: "개인 탐색에 딱 맞는 플랜",
    icon: Zap,
    features: [
      "일 10회 프롬프트 분석",
      "기본 기법 추천 (5가지)",
      "1개 모델 지원",
      "커뮤니티 지원",
    ],
    cta: "무료로 시작하기",
    ctaHref: "/signup",
    highlight: false,
  },
  {
    name: "Pro",
    price: "₩19,000",
    period: "/월",
    desc: "프롬프트 엔지니어를 위한 완전한 도구셋",
    icon: BarChart3,
    features: [
      "무제한 프롬프트 분석",
      "전체 18가지 기법 추천",
      "3개 모델 지원 (GPT, Claude, Gemini)",
      "보안 취약점 스캐닝",
      "버전 관리 & 히스토리",
      "이메일 지원",
    ],
    cta: "Pro 시작하기",
    ctaHref: "/signup?plan=pro",
    highlight: true,
    badge: "인기",
  },
  {
    name: "Team",
    price: "₩49,000",
    period: "/유저/월",
    desc: "협업하는 팀을 위한 워크스페이스",
    icon: Users,
    features: [
      "Pro 전체 기능 포함",
      "팀 워크스페이스",
      "공유 프롬프트 라이브러리",
      "역할 및 권한 관리",
      "팀 분석 대시보드",
      "우선 지원",
    ],
    cta: "Team 시작하기",
    ctaHref: "/signup?plan=team",
    highlight: false,
  },
  {
    name: "Enterprise",
    price: "문의",
    period: "",
    desc: "대규모 조직을 위한 맞춤형 솔루션",
    icon: Building2,
    features: [
      "Team 전체 기능 포함",
      "자체 호스팅 옵션",
      "SLA 보장",
      "전담 기술 지원",
      "SSO / SAML 연동",
      "커스텀 기법 개발",
    ],
    cta: "영업팀 문의",
    ctaHref: "/contact",
    highlight: false,
  },
] as const;

const STATS = [
  { value: "1,000+", label: "프롬프트 분석 완료" },
  { value: "18가지", label: "검증된 프롬프트 기법" },
  { value: "3개", label: "주요 LLM 지원" },
] as const;

const FOOTER_LINKS = [
  { label: "가격", href: "/#pricing" },
  { label: "문서", href: "/docs" },
  { label: "블로그", href: "/blog" },
  { label: "문의", href: "/contact" },
] as const;

// ─── Sub-components (inline, server-safe) ───────────────────────────────────

function NavBar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        borderColor: "var(--border)",
        backgroundColor: "rgba(15,23,42,0.85)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"
        aria-label="메인 내비게이션">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="PromptForge 홈">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black text-white"
            style={{ background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)" }}
            aria-hidden="true"
          >
            PF
          </div>
          <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
            PromptForge
          </span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-6">
          {[
            { label: "기능", href: "/#features" },
            { label: "작동 방식", href: "/#how-it-works" },
            { label: "가격", href: "/#pricing" },
          ].map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-sm transition-colors hover:text-white"
              style={{ color: "var(--text-secondary)" }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden sm:inline-flex text-sm transition-colors hover:text-white"
            style={{ color: "var(--text-secondary)" }}
          >
            로그인
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-9 items-center justify-center rounded-lg px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)" }}
          >
            무료 시작
          </Link>
        </div>
      </nav>
    </header>
  );
}

function HeroSection() {
  return (
    <section
      className="relative flex flex-col items-center justify-center min-h-screen px-6 pt-24 pb-20 text-center overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Animated gradient background */}
      <div
        className="pointer-events-none absolute inset-0 -z-20"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.25) 0%, transparent 70%)",
        }}
      />

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.035]"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Floating orbs */}
      <div
        className="pointer-events-none absolute -z-10 top-1/4 left-1/4 w-72 h-72 rounded-full blur-3xl opacity-20"
        aria-hidden="true"
        style={{ backgroundColor: "var(--brand-primary)" }}
      />
      <div
        className="pointer-events-none absolute -z-10 bottom-1/4 right-1/4 w-72 h-72 rounded-full blur-3xl opacity-15"
        aria-hidden="true"
        style={{ backgroundColor: "var(--brand-accent)" }}
      />

      {/* Eyebrow badge */}
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
        style={{
          borderColor: "rgba(99,102,241,0.4)",
          backgroundColor: "rgba(99,102,241,0.1)",
          color: "var(--brand-primary)",
        }}>
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: "var(--brand-primary)", animation: "ping 1.5s cubic-bezier(0,0,0.2,1) infinite" }} />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: "var(--brand-primary)" }} />
        </span>
        프롬프트 엔지니어링의 새로운 기준
        <ChevronRight size={12} />
      </div>

      {/* Headline */}
      <h1
        id="hero-heading"
        className="mb-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl max-w-4xl"
        style={{ color: "var(--text-primary)", lineHeight: "1.1" }}
      >
        AI 프롬프트의 품질을{" "}
        <span
          style={{
            background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          분석하고,
        </span>
        <br />
        자동으로 최적화하세요
      </h1>

      {/* Sub-headline */}
      <p
        className="mb-10 max-w-2xl text-lg leading-relaxed sm:text-xl"
        style={{ color: "var(--text-secondary)" }}
      >
        PromptForge는 프롬프트 엔지니어링의 모든 것을 제공합니다.
        실시간 품질 분석, 18가지 기법 추천, 보안 스캐닝까지.
      </p>

      {/* CTA buttons */}
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Link
          href="/signup"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-8 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-indigo-500/30 hover:shadow-xl"
          style={{
            background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
          }}
        >
          무료로 시작하기
          <ArrowRight size={16} />
        </Link>
        <Link
          href="/editor"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-8 text-sm font-semibold transition-colors hover:bg-white/5"
          style={{
            borderColor: "var(--border)",
            color: "var(--text-primary)",
          }}
        >
          에디터 체험하기
        </Link>
      </div>

      {/* Trust footnote */}
      <p className="mt-8 text-xs" style={{ color: "var(--text-tertiary)" }}>
        신용카드 불필요 · 무료 플랜 영구 제공
      </p>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="relative py-24 px-6" aria-labelledby="features-heading">
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3"
            style={{ color: "var(--brand-primary)" }}>
            핵심 기능
          </p>
          <h2
            id="features-heading"
            className="text-3xl font-extrabold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            프롬프트를 과학으로 만드는 도구들
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base" style={{ color: "var(--text-secondary)" }}>
            직관이 아닌 데이터로 프롬프트를 개선하세요. 세 가지 핵심 기능이 최고의 결과를 만들어냅니다.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className="rounded-2xl border p-8 transition-colors hover:border-indigo-500/40"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "rgba(30,41,59,0.5)",
                }}
              >
                <div
                  className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ backgroundColor: f.bg }}
                >
                  <Icon size={22} style={{ color: f.color }} aria-hidden="true" />
                </div>
                <h3
                  className="mb-3 text-lg font-bold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {f.desc}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 px-6" aria-labelledby="how-heading">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3"
            style={{ color: "var(--brand-accent)" }}>
            작동 방식
          </p>
          <h2
            id="how-heading"
            className="text-3xl font-extrabold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            3단계로 완성하는 최적의 프롬프트
          </h2>
        </div>

        <div className="relative grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Connector line (desktop) */}
          <div
            className="hidden md:block absolute top-10 left-1/6 right-1/6 h-px"
            style={{ backgroundColor: "var(--border)" }}
            aria-hidden="true"
          />

          {HOW_IT_WORKS.map((step, i) => (
            <div key={step.step} className="relative flex flex-col items-center text-center px-4">
              {/* Step number bubble */}
              <div
                className="mb-5 flex h-20 w-20 items-center justify-center rounded-full text-2xl font-black z-10"
                style={{
                  background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
                  color: "#fff",
                  boxShadow: "0 0 0 8px rgba(99,102,241,0.12)",
                }}
                aria-hidden="true"
              >
                {i + 1}
              </div>
              <h3
                className="mb-3 text-lg font-bold"
                style={{ color: "var(--text-primary)" }}
              >
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DemoSection() {
  return (
    <section className="py-24 px-6" aria-labelledby="demo-heading">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3"
            style={{ color: "var(--brand-primary)" }}>
            인터랙티브 데모
          </p>
          <h2
            id="demo-heading"
            className="text-3xl font-extrabold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            직접 확인해 보세요
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base" style={{ color: "var(--text-secondary)" }}>
            실제 PromptForge가 프롬프트를 분석하는 모습입니다.
          </p>
        </div>

        {/* Client island for animated demo */}
        <DemoIsland />
      </div>
    </section>
  );
}

function PricingSection() {
  return (
    <section id="pricing" className="py-24 px-6" aria-labelledby="pricing-heading">
      <div className="mx-auto max-w-7xl">
        <div className="text-center mb-16">
          <p className="text-sm font-semibold uppercase tracking-widest mb-3"
            style={{ color: "var(--brand-primary)" }}>
            가격 플랜
          </p>
          <h2
            id="pricing-heading"
            className="text-3xl font-extrabold sm:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            규모에 맞는 플랜을 선택하세요
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-base" style={{ color: "var(--text-secondary)" }}>
            모든 플랜은 14일 무료 체험을 제공합니다. 언제든지 취소할 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {PRICING.map((plan) => {
            const Icon = plan.icon;
            return (
              <article
                key={plan.name}
                className="relative flex flex-col rounded-2xl border p-7"
                style={{
                  borderColor: plan.highlight ? "rgba(99,102,241,0.6)" : "var(--border)",
                  backgroundColor: plan.highlight
                    ? "rgba(99,102,241,0.08)"
                    : "rgba(30,41,59,0.5)",
                  boxShadow: plan.highlight
                    ? "0 0 40px rgba(99,102,241,0.12)"
                    : "none",
                }}
              >
                {/* Popular badge */}
                {"badge" in plan && plan.badge && (
                  <div
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold text-white"
                    style={{
                      background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
                    }}
                  >
                    {plan.badge}
                  </div>
                )}

                {/* Plan header */}
                <div className="mb-6">
                  <div
                    className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: plan.highlight
                        ? "rgba(99,102,241,0.2)"
                        : "rgba(255,255,255,0.05)",
                    }}
                  >
                    <Icon
                      size={18}
                      style={{ color: plan.highlight ? "var(--brand-primary)" : "var(--text-secondary)" }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3
                    className="text-lg font-bold mb-1"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {plan.name}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {plan.desc}
                  </p>
                </div>

                {/* Price */}
                <div className="mb-6">
                  <span
                    className="text-3xl font-extrabold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm ml-1" style={{ color: "var(--text-tertiary)" }}>
                      {plan.period}
                    </span>
                  )}
                </div>

                {/* Features */}
                <ul className="flex-1 space-y-2.5 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm">
                      <Check
                        size={14}
                        className="mt-0.5 shrink-0"
                        style={{ color: plan.highlight ? "var(--brand-primary)" : "var(--success)" }}
                        aria-hidden="true"
                      />
                      <span style={{ color: "var(--text-secondary)" }}>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link
                  href={plan.ctaHref}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-semibold transition-all"
                  style={
                    plan.highlight
                      ? {
                          background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
                          color: "#fff",
                        }
                      : {
                          border: "1px solid var(--border)",
                          color: "var(--text-primary)",
                          backgroundColor: "transparent",
                        }
                  }
                >
                  {plan.cta}
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  return (
    <section
      className="py-20 px-6"
      aria-label="주요 지표"
      style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}
    >
      <div className="mx-auto max-w-4xl">
        <dl className="grid grid-cols-1 gap-10 text-center sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dt
                className="text-4xl font-extrabold tracking-tight mb-2"
                style={{
                  background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {stat.value}
              </dt>
              <dd className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function FinalCTASection() {
  return (
    <section className="relative py-32 px-6 overflow-hidden text-center" aria-labelledby="cta-heading">
      {/* Background gradient */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse 70% 80% at 50% 50%, rgba(99,102,241,0.18) 0%, transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-2xl">
        <h2
          id="cta-heading"
          className="text-3xl font-extrabold sm:text-4xl lg:text-5xl mb-5"
          style={{ color: "var(--text-primary)", lineHeight: "1.15" }}
        >
          지금 바로 프롬프트를{" "}
          <span
            style={{
              background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            개선하세요
          </span>
        </h2>
        <p className="mb-10 text-lg" style={{ color: "var(--text-secondary)" }}>
          무료 플랜으로 시작해 프롬프트 품질의 차이를 직접 경험하세요.
        </p>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/signup"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-xl px-10 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl hover:shadow-indigo-500/30"
            style={{
              background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
            }}
          >
            무료로 시작하기
            <ArrowRight size={18} />
          </Link>
          <Link
            href="/editor"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-xl border px-10 text-base font-semibold transition-colors hover:bg-white/5"
            style={{
              borderColor: "var(--border)",
              color: "var(--text-primary)",
            }}
          >
            에디터 먼저 체험하기
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      className="border-t px-6 py-12"
      style={{ borderColor: "var(--border)" }}
      role="contentinfo"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-between">
          {/* Logo + copyright */}
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <Link href="/" className="flex items-center gap-2" aria-label="PromptForge 홈">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-black text-white"
                style={{
                  background: "linear-gradient(135deg, var(--brand-primary) 0%, var(--brand-accent) 100%)",
                }}
                aria-hidden="true"
              >
                PF
              </div>
              <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                PromptForge
              </span>
            </Link>
            <p className="text-xs" style={{ color: "var(--text-tertiary)" }}>
              &copy; {new Date().getFullYear()} PromptForge. All rights reserved.
            </p>
          </div>

          {/* Nav links */}
          <nav aria-label="푸터 내비게이션">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {FOOTER_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm transition-colors hover:text-white"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Social links */}
          <div className="flex items-center gap-4" aria-label="소셜 링크">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
              style={{ color: "var(--text-tertiary)" }}
              aria-label="GitHub"
            >
              <GitFork size={18} aria-hidden="true" />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
              style={{ color: "var(--text-tertiary)" }}
              aria-label="X (Twitter)"
            >
              <Globe size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ───────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <NavBar />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <DemoSection />
        <PricingSection />
        <FinalCTASection />
      </main>
      <Footer />
    </>
  );
}
