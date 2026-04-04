'use client';

import { cn } from '@/lib/utils';
import { ScoreMeter } from '@/components/primitives/score-meter';
import { TechniqueTag } from '@/components/primitives/technique-tag';
import type { AnalysisResult, AnalysisDimension } from '@/lib/engine/analyzer';
import type { RecommendData } from '@/hooks/use-prompt-analysis';
import type { SecurityScanResult, VulnerabilityLevel } from '@/lib/engine/security';
import {
  ShieldAlert,
  ShieldCheck,
  Lightbulb,
  ChevronDown,
  AlertTriangle,
  XCircle,
  Info,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TechniqueCategory = 'reasoning' | 'generation' | 'retrieval' | 'security' | 'agent';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  recommendations: RecommendData | null;
  security: SecurityScanResult | null;
  isLoading: boolean;
  onApplyTechnique?: (techniqueId: string) => void;
  className?: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const DIMENSION_LABELS: Record<AnalysisDimension, string> = {
  clarity: '명확성',
  structure: '구조',
  completeness: '완성도',
  examples: '예시',
  format: '형식',
  security: '보안',
};

const TECHNIQUE_CATEGORY_MAP: Record<string, TechniqueCategory> = {
  'zero-shot': 'generation',
  'few-shot': 'generation',
  'chain-of-thought': 'reasoning',
  'self-consistency': 'reasoning',
  'tree-of-thoughts': 'reasoning',
  'react': 'agent',
  'reflexion': 'agent',
  'rag': 'retrieval',
  'program-aided': 'reasoning',
  'directional-stimulus': 'generation',
};

const SEVERITY_CONFIG: Record<VulnerabilityLevel, {
  icon: typeof AlertTriangle;
  label: string;
  classes: string;
}> = {
  low: {
    icon: Info,
    label: '낮음',
    classes: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
  },
  medium: {
    icon: AlertTriangle,
    label: '보통',
    classes: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  },
  high: {
    icon: AlertTriangle,
    label: '높음',
    classes: 'bg-orange-500/10 border-orange-500/30 text-orange-300',
  },
  critical: {
    icon: XCircle,
    label: '위험',
    classes: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
  },
};

// ---------------------------------------------------------------------------
// Score bar color
// ---------------------------------------------------------------------------

function scoreBarColor(score: number): string {
  if (score < 30) return 'bg-rose-500';
  if (score < 60) return 'bg-amber-500';
  if (score < 80) return 'bg-emerald-500';
  return 'bg-indigo-500';
}

function scoreTextColor(score: number): string {
  if (score < 30) return 'text-rose-400';
  if (score < 60) return 'text-amber-400';
  if (score < 80) return 'text-emerald-400';
  return 'text-indigo-400';
}

// ---------------------------------------------------------------------------
// Skeleton
// ---------------------------------------------------------------------------

function AnalysisSkeleton() {
  return (
    <div className="flex flex-col gap-5 p-4 animate-pulse">
      {/* Score circle */}
      <div className="flex flex-col items-center gap-2 py-4">
        <div className="w-24 h-24 rounded-full bg-slate-700/60" />
        <div className="w-28 h-3 rounded bg-slate-700/60" />
      </div>

      {/* Dimension bars */}
      <div className="flex flex-col gap-3">
        <div className="w-20 h-3 rounded bg-slate-700/60" />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <div className="w-14 h-2.5 rounded bg-slate-700/50" />
              <div className="w-8 h-2.5 rounded bg-slate-700/50" />
            </div>
            <div className="h-1.5 rounded-full bg-slate-700/50" />
          </div>
        ))}
      </div>

      {/* Techniques */}
      <div className="flex flex-col gap-2">
        <div className="w-24 h-3 rounded bg-slate-700/60" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-10 rounded-lg bg-slate-700/40" />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function AnalysisPanel({
  analysis,
  recommendations,
  security,
  isLoading,
  onApplyTechnique,
  className,
}: AnalysisPanelProps) {
  const hasData = analysis || recommendations || security;

  return (
    <div
      className={cn(
        'flex flex-col h-full overflow-y-auto bg-[#1E293B] border-l border-white/[0.08]',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] shrink-0">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          실시간 분석
        </span>
        {isLoading && (
          <span className="flex items-center gap-1.5 text-xs text-indigo-400">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            분석 중
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && !hasData ? (
          <AnalysisSkeleton />
        ) : !hasData ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col">
            {/* Overall score */}
            {analysis && (
              <OverallScoreSection score={analysis.overallScore} />
            )}

            {/* Dimensions */}
            {analysis && (
              <DimensionsSection dimensions={analysis.dimensions} />
            )}

            {/* Technique recommendations */}
            {recommendations && recommendations.recommendations.length > 0 && (
              <TechniquesSection
                recommendations={recommendations}
                onApply={onApplyTechnique}
              />
            )}

            {/* Security */}
            {security && (
              <SecuritySection security={security} />
            )}

            {/* Suggestions */}
            {analysis && analysis.suggestions.length > 0 && (
              <SuggestionsSection suggestions={analysis.suggestions} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-sections
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[300px] gap-3 px-6 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
        <Lightbulb className="w-5 h-5 text-slate-500" />
      </div>
      <p className="text-sm text-slate-400">프롬프트를 입력하면</p>
      <p className="text-xs text-slate-500">실시간 품질 분석 결과가 여기에 표시됩니다.</p>
    </div>
  );
}

function OverallScoreSection({ score }: { score: number }) {
  return (
    <div className="flex flex-col items-center gap-2 py-5 px-4 border-b border-white/[0.08]">
      <ScoreMeter score={score} label="종합 점수" size="lg" />
      <ScoreLabel score={score} />
    </div>
  );
}

function ScoreLabel({ score }: { score: number }) {
  if (score >= 80) {
    return <span className="text-xs text-indigo-400 font-medium">우수한 프롬프트입니다</span>;
  }
  if (score >= 60) {
    return <span className="text-xs text-emerald-400 font-medium">양호한 프롬프트입니다</span>;
  }
  if (score >= 30) {
    return <span className="text-xs text-amber-400 font-medium">개선이 필요합니다</span>;
  }
  return <span className="text-xs text-rose-400 font-medium">프롬프트를 보완해 주세요</span>;
}

function DimensionsSection({
  dimensions,
}: {
  dimensions: AnalysisResult['dimensions'];
}) {
  const dimensionKeys = Object.keys(dimensions) as AnalysisDimension[];

  return (
    <div className="px-4 py-4 border-b border-white/[0.08]">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
        차원별 분석
      </p>
      <div className="flex flex-col gap-3">
        {dimensionKeys.map((dim) => {
          const { score, feedback } = dimensions[dim];
          return (
            <div key={dim} className="group">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-300 font-medium">
                  {DIMENSION_LABELS[dim]}
                </span>
                <span className={cn('text-xs font-semibold tabular-nums', scoreTextColor(score))}>
                  {score}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-700/60 overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-700', scoreBarColor(score))}
                  style={{ width: `${score}%` }}
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-500 leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                {feedback}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TechniquesSection({
  recommendations,
  onApply,
}: {
  recommendations: RecommendData;
  onApply?: (id: string) => void;
}) {
  return (
    <div className="px-4 py-4 border-b border-white/[0.08]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
          추천 기법
        </p>
        <span className="text-[10px] text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
          {recommendations.taskType}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {recommendations.recommendations.map((rec) => {
          const category = TECHNIQUE_CATEGORY_MAP[rec.techniqueId] ?? 'generation';
          const displayName = rec.techniqueId
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join('-');

          return (
            <div
              key={rec.techniqueId}
              className="flex flex-col gap-2 rounded-lg bg-slate-800/60 p-3 border border-white/[0.06] hover:border-white/[0.12] transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <TechniqueTag
                  name={displayName}
                  category={category as TechniqueCategory}
                />
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-slate-500 tabular-nums">
                    {Math.round(rec.relevanceScore * 100)}%
                  </span>
                  {onApply && (
                    <button
                      type="button"
                      onClick={() => onApply(rec.techniqueId)}
                      className="text-[10px] font-medium text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400/50 rounded px-1.5 py-0.5 transition-colors focus-ring"
                    >
                      적용
                    </button>
                  )}
                </div>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">{rec.reason}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SecuritySection({ security }: { security: SecurityScanResult }) {
  const hasCritical = security.vulnerabilities.some((v) => v.severity === 'critical');
  const hasHighOrAbove = security.vulnerabilities.some(
    (v) => v.severity === 'critical' || v.severity === 'high'
  );

  return (
    <div className="px-4 py-4 border-b border-white/[0.08]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          {hasHighOrAbove ? (
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          )}
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            보안 스캔
          </p>
        </div>
        <span
          className={cn(
            'text-xs font-semibold tabular-nums',
            scoreTextColor(security.score)
          )}
        >
          {security.score}점
        </span>
      </div>

      {security.vulnerabilities.length === 0 ? (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-xs text-emerald-300">보안 취약점이 발견되지 않았습니다.</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {hasCritical && (
            <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 px-3 py-2 mb-1">
              <p className="text-xs text-rose-300 font-medium">위험 취약점이 발견되었습니다</p>
            </div>
          )}
          {security.vulnerabilities.map((vuln, idx) => {
            const cfg = SEVERITY_CONFIG[vuln.severity];
            const Icon = cfg.icon;
            return (
              <div
                key={idx}
                className={cn(
                  'rounded-lg border px-3 py-2.5 flex flex-col gap-1.5',
                  cfg.classes
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide">
                    {cfg.label}
                  </span>
                  <span className="text-[10px] opacity-70">— {vuln.type}</span>
                </div>
                <p className="text-[10px] leading-relaxed opacity-90">{vuln.description}</p>
                <p className="text-[10px] leading-relaxed opacity-70 border-t border-current/20 pt-1 mt-0.5">
                  {vuln.recommendation}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SuggestionsSection({ suggestions }: { suggestions: string[] }) {
  return (
    <div className="px-4 py-4">
      <div className="flex items-center gap-1.5 mb-3">
        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">개선 제안</p>
      </div>
      <ul className="flex flex-col gap-2">
        {suggestions.map((suggestion, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed"
          >
            <span className="shrink-0 w-4 h-4 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-[9px] font-bold mt-0.5">
              {idx + 1}
            </span>
            {suggestion}
          </li>
        ))}
      </ul>
    </div>
  );
}
