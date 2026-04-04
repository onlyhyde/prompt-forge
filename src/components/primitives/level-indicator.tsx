import { cn } from "@/lib/utils";

type Level = 1 | 2 | 3 | 4 | 5;

interface LevelIndicatorProps {
  /** Learning level 1–5 */
  level: Level;
  /** Progress within the current level, 0–100 */
  progress?: number;
  /** Show level label and name */
  showLabel?: boolean;
  className?: string;
}

const levelConfig: Record<
  Level,
  { colorVar: string; name: string; description: string }
> = {
  1: { colorVar: "var(--level-1)", name: "입문",   description: "Beginner" },
  2: { colorVar: "var(--level-2)", name: "초급",   description: "Elementary" },
  3: { colorVar: "var(--level-3)", name: "중급",   description: "Intermediate" },
  4: { colorVar: "var(--level-4)", name: "고급",   description: "Advanced" },
  5: { colorVar: "var(--level-5)", name: "전문가", description: "Expert" },
};

/** Five pip indicators — filled up to current level */
function LevelPips({ level, colorVar }: { level: Level; colorVar: string }) {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {([1, 2, 3, 4, 5] as Level[]).map((pip) => (
        <span
          key={pip}
          className="h-1.5 w-5 rounded-full transition-all duration-300"
          style={
            pip <= level
              ? { backgroundColor: colorVar }
              : { backgroundColor: "var(--border)" }
          }
        />
      ))}
    </div>
  );
}

export function LevelIndicator({
  level,
  progress = 0,
  showLabel = true,
  className,
}: LevelIndicatorProps) {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const { colorVar, name, description } = levelConfig[level];

  return (
    <div
      className={cn("flex flex-col gap-1.5", className)}
      role="status"
      aria-label={`Level ${level}: ${name} (${description}), ${clampedProgress}% progress`}
    >
      {showLabel && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: colorVar }}
              aria-hidden="true"
            >
              {level}
            </span>
            <span className="text-sm font-medium" style={{ color: colorVar }}>
              {name}
            </span>
            <span className="text-xs text-[color:var(--text-tertiary)]">
              {description}
            </span>
          </div>
          <span className="text-xs tabular-nums text-[color:var(--text-secondary)]">
            {clampedProgress}%
          </span>
        </div>
      )}

      {/* Pip indicators */}
      <LevelPips level={level} colorVar={colorVar} />

      {/* Progress bar within current level */}
      <div
        className="h-1 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: "var(--border)" }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${clampedProgress}%`,
            backgroundColor: colorVar,
            opacity: 0.8,
          }}
        />
      </div>
    </div>
  );
}
