'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { AnalysisResult } from '@/lib/engine/analyzer';
import type { TechniqueRecommendation, TaskType } from '@/lib/engine/recommender';
import type { SecurityScanResult } from '@/lib/engine/security';

export type ModelId = 'openai' | 'claude' | 'gemini';

export interface RecommendData {
  taskType: TaskType;
  recommendations: TechniqueRecommendation[];
}

export interface PromptAnalysisState {
  analysis: AnalysisResult | null;
  recommendations: RecommendData | null;
  security: SecurityScanResult | null;
  isLoading: boolean;
  error: string | null;
}

const INITIAL_STATE: PromptAnalysisState = {
  analysis: null,
  recommendations: null,
  security: null,
  isLoading: false,
  error: null,
};

export function usePromptAnalysis(
  prompt: string,
  model?: ModelId,
  debounceMs = 500
): PromptAnalysisState {
  const [state, setState] = useState<PromptAnalysisState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const analyze = useCallback(
    async (text: string, selectedModel?: ModelId) => {
      // Cancel any in-flight requests
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const [analysisRes, recommendRes, securityRes] = await Promise.all([
          fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text }),
            signal: controller.signal,
          }),
          fetch('/api/recommend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text, model: selectedModel }),
            signal: controller.signal,
          }),
          fetch('/api/security/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: text }),
            signal: controller.signal,
          }),
        ]);

        const [analysisJson, recommendJson, securityJson] = await Promise.all([
          analysisRes.json(),
          recommendRes.json(),
          securityRes.json(),
        ]);

        if (controller.signal.aborted) return;

        setState({
          analysis: analysisJson.success ? (analysisJson.data as AnalysisResult) : null,
          recommendations: recommendJson.success ? (recommendJson.data as RecommendData) : null,
          security: securityJson.success ? (securityJson.data as SecurityScanResult) : null,
          isLoading: false,
          error: null,
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: '분석 중 오류가 발생했습니다.',
        }));
      }
    },
    []
  );

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (!prompt || prompt.trim().length < 3) {
      setState(INITIAL_STATE);
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true }));
    timerRef.current = setTimeout(() => {
      analyze(prompt, model);
    }, debounceMs);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [prompt, model, debounceMs, analyze]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return state;
}
