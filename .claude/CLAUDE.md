# PromptForge Project Rules

## Commit Rules
- Auto-commit after each Wave/feature completion
- Conventional Commits format in English
- No technical jargon in commit messages (no "refactor", "implement", etc.)
- No Co-Authored-By lines
- Example: `feat: add prompt quality scoring system`

## Development Rules
- TDD: Write failing tests first (Red), then make them pass (Green)
- No skipping incomplete features
- No placeholder/TODO/stub implementations
- All features must be fully working before marking complete
- Commercial product quality standard

## Tech Stack
- Next.js 15+ (App Router), TypeScript strict
- Tailwind CSS, shadcn/ui
- Drizzle ORM, PostgreSQL (Neon), Redis (Upstash)
- NextAuth v5, Stripe
- AI SDK (Vercel), Claude/GPT-4o
- Vitest for testing
