'use client';

import { useMemo } from 'react';
import type { ModelId } from '@/hooks/use-prompt-analysis';

// Re-export for consumers that import ModelId from here
export type { ModelId };

// Pricing per 1K input tokens (USD) as of early 2024 — for estimation only
const MODEL_COST_PER_1K: Record<ModelId, number> = {
  openai: 0.005,   // gpt-4o approximate
  claude: 0.003,   // claude-3-haiku approximate
  gemini: 0.00125, // gemini-1.5-flash approximate
};

function estimateTokens(text: string): number {
  if (!text) return 0;

  // Detect Korean characters (Hangul syllables + Jamo blocks)
  const koreanCount = (text.match(/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/g) ?? []).length;
  const nonKoreanCount = text.length - koreanCount;

  // Korean: ~2 chars per token; English/other: ~4 chars per token
  const tokens = Math.ceil(koreanCount / 2) + Math.ceil(nonKoreanCount / 4);
  return Math.max(0, tokens);
}

export function useTokenCounter(text: string): {
  tokens: number;
  estimatedCost: Record<ModelId, number>;
} {
  return useMemo(() => {
    const tokens = estimateTokens(text);
    const estimatedCost = (Object.keys(MODEL_COST_PER_1K) as ModelId[]).reduce(
      (acc, model) => {
        acc[model] = parseFloat(((tokens / 1000) * MODEL_COST_PER_1K[model]).toFixed(6));
        return acc;
      },
      {} as Record<ModelId, number>
    );

    return { tokens, estimatedCost };
  }, [text]);
}
