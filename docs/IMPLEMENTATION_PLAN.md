# PromptForge Implementation Plan

> **프로젝트**: PromptForge - 프롬프트 품질 검사 및 자동 최적화 플랫폼  
> **작성일**: 2026-04-04  
> **프로젝트 위치**: /Users/kevin/work/github/onlyhyde/prompt-forge  
> **총 규모**: 22 Features, 98 Tasks, 6 Waves, 10주

## Wave 실행 요약

| Wave | 기간 | 핵심 마일스톤 |
|------|------|-------------|
| **Wave 0** | 1주 | 프로젝트 부트스트랩, 환경 구축, 데이터 설계 |
| **Wave 1** | 2주 | 디자인 시스템, DB, 인증, i18n, 에러 처리 |
| **Wave 2** | 3주 | 분석/추천/생성 엔진, 에디터, 대시보드 |
| **Wave 3** | 2주 | 랜딩, 결제, 학습, 라이브러리, 평가, 커뮤니티 |
| **Wave 4** | 1주 | 통합 QA, 접근성, 성능 최적화 |
| **Wave 5** | 1주 | 베타 출시 |

## 기술 스택

- **Frontend**: Next.js 15+ (App Router), Tailwind CSS, shadcn/ui, Monaco Editor
- **Backend**: Next.js API Routes, AI SDK (Vercel), Drizzle ORM
- **AI**: Claude Sonnet 4.6, GPT-4o
- **DB**: PostgreSQL (Neon), Redis (Upstash)
- **Auth**: NextAuth.js
- **Payment**: Stripe
- **i18n**: next-intl
- **Infra**: Vercel, GitHub Actions, Sentry

## 디렉터리 구조

```
prompt-forge/
├── src/
│   ├── app/
│   │   ├── (auth)/login,signup,onboarding
│   │   ├── (main)/dashboard,editor,learn,evaluate,library
│   │   ├── (marketing)/landing
│   │   └── api/analyze,recommend,generate,security,evaluate,auth,webhooks
│   ├── components/ui,primitives,compositions,patterns,editor,layouts
│   ├── lib/engine,db,auth,stripe,rate-limit,i18n
│   ├── data/techniques,model-guides,security-rules,patterns
│   └── messages/ko,en
├── tests/e2e,integration,unit
├── drizzle/migrations
├── docs/
└── public/
```
