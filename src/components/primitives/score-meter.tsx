import { cn } from "@/lib/utils";

type ScoreRange = "danger" | "warning" | "success" | "primary";
type MeterSize = "sm" | "md" | "lg";

interface ScoreMeterProps {
  /** Score value between 0 and 100 */
  score: number;
  /** Optional label shown below the score */
  label?: string;
  /** Visual size variant */
  size?: MeterSize;
  className?: string;
}

const sizeConfig: Record<MeterSize, { viewBox: number; strokeWidth: number; textSize: string; labelSize: string; wrapper: string }> = {
  sm: {
    viewBox: 60,
    strokeWidth: 5,
    textSize: "text-lg",
    labelSize: "text-[9px]",
    wrapper: "w-14 h-14",
  },
  md: {
    viewBox: 80,
    strokeWidth: 6,
    textSize: "text-2xl",
    labelSize: "text-[11px]",
    wrapper: "w-20 h-20",
  },
  lg: {
    viewBox: 120,
    strokeWidth: 8,
    textSize: "text-4xl",
    labelSize: "text-sm",
    wrapper: "w-32 h-32",
  },
};

function getScoreRange(score: number): ScoreRange {
  if (score < 30) return "danger";
  if (score < 60) return "warning";
  if (score < 80) return "success";
  return "primary";
}

const rangeColors: Record<ScoreRange, { stroke: string; text: string }> = {
  danger:  { stroke: "var(--danger)",        text: "text-[color:var(--danger)]" },
  warning: { stroke: "var(--warning)",       text: "text-[color:var(--warning)]" },
  success: { stroke: "var(--success)",       text: "text-[color:var(--success)]" },
  primary: { stroke: "var(--brand-primary)", text: "text-[color:var(--brand-primary)]" },
};

export function ScoreMeter({ score, label, size = "md", className }: ScoreMeterProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const range = getScoreRange(clampedScore);
  const { stroke, text } = rangeColors[range];
  const cfg = sizeConfig[size];

  const center = cfg.viewBox / 2;
  const radius = center - cfg.strokeWidth - 2;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - clampedScore) / 100) * circumference;

  return (
    <div className={cn("inline-flex flex-col items-center gap-1", className)}>
      <div className={cn("relative", cfg.wrapper)}>
        <svg
          viewBox={`0 0 ${cfg.viewBox} ${cfg.viewBox}`}
          className="w-full h-full -rotate-90"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={cfg.strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={cfg.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            style={{ transition: "stroke-dashoffset 0.6s ease" }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn("font-bold leading-none tabular-nums", cfg.textSize, text)}
            role="text"
            aria-label={`Score: ${clampedScore}`}
          >
            {clampedScore}
          </span>
        </div>
      </div>

      {label && (
        <span className={cn("font-medium text-[color:var(--text-secondary)] text-center", cfg.labelSize)}>
          {label}
        </span>
      )}
    </div>
  );
}
