'use client';

import { cn } from "@/lib/utils";

type TechniqueCategory =
  | "reasoning"
  | "generation"
  | "retrieval"
  | "security"
  | "agent";

interface TechniqueTagProps {
  /** Display name of the technique */
  name: string;
  /** Category determines color scheme */
  category: TechniqueCategory;
  onClick?: () => void;
  className?: string;
}

const categoryStyles: Record<TechniqueCategory, string> = {
  reasoning:  "bg-violet-500/15 text-violet-300 border-violet-500/30 hover:bg-violet-500/25",
  generation: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25",
  retrieval:  "bg-cyan-500/15   text-cyan-300   border-cyan-500/30   hover:bg-cyan-500/25",
  security:   "bg-rose-500/15   text-rose-300   border-rose-500/30   hover:bg-rose-500/25",
  agent:      "bg-amber-500/15  text-amber-300  border-amber-500/30  hover:bg-amber-500/25",
};

const categoryLabels: Record<TechniqueCategory, string> = {
  reasoning:  "추론",
  generation: "생성",
  retrieval:  "검색",
  security:   "보안",
  agent:      "에이전트",
};

export function TechniqueTag({ name, category, onClick, className }: TechniqueTagProps) {
  const isInteractive = typeof onClick === "function";

  const baseStyles = cn(
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5",
    "text-xs font-medium leading-none select-none",
    "transition-colors duration-150",
    categoryStyles[category],
    isInteractive && "cursor-pointer",
    className,
  );

  if (isInteractive) {
    return (
      <button
        type="button"
        className={baseStyles}
        onClick={onClick}
        aria-label={`${name} (${categoryLabels[category]})`}
      >
        <span className="opacity-70 text-[10px] uppercase tracking-wide">
          {categoryLabels[category]}
        </span>
        <span>{name}</span>
      </button>
    );
  }

  return (
    <span className={baseStyles} aria-label={`${name} (${categoryLabels[category]})`}>
      <span className="opacity-70 text-[10px] uppercase tracking-wide">
        {categoryLabels[category]}
      </span>
      <span>{name}</span>
    </span>
  );
}
