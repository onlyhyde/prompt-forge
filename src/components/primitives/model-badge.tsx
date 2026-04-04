import { cn } from "@/lib/utils";

type ModelId = "openai" | "claude" | "gemini";
type BadgeVariant = "solid" | "subtle" | "outline";

interface ModelBadgeProps {
  model: ModelId;
  /** Override the display name. Defaults to canonical model name. */
  name?: string;
  variant?: BadgeVariant;
  className?: string;
}

const modelDefaults: Record<ModelId, { label: string; colorVar: string }> = {
  openai: { label: "OpenAI",  colorVar: "var(--model-openai)" },
  claude: { label: "Claude",  colorVar: "var(--model-claude)" },
  gemini: { label: "Gemini",  colorVar: "var(--model-gemini)" },
};

/** Small dot icon using the model's brand color */
function ModelDot({ colorVar }: { colorVar: string }) {
  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-shrink-0"
      style={{ backgroundColor: colorVar }}
      aria-hidden="true"
    />
  );
}

export function ModelBadge({ model, name, variant = "subtle", className }: ModelBadgeProps) {
  const { label, colorVar } = modelDefaults[model];
  const displayName = name ?? label;

  const variantStyles: Record<BadgeVariant, string> = {
    solid: "text-white border-transparent",
    subtle: "border",
    outline: "bg-transparent border",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5",
        "text-xs font-medium leading-none",
        variantStyles[variant],
        className,
      )}
      style={
        variant === "solid"
          ? { backgroundColor: colorVar, borderColor: colorVar }
          : variant === "subtle"
          ? {
              backgroundColor: `color-mix(in srgb, ${colorVar} 12%, transparent)`,
              borderColor: `color-mix(in srgb, ${colorVar} 30%, transparent)`,
              color: colorVar,
            }
          : { borderColor: colorVar, color: colorVar }
      }
      aria-label={`Model: ${displayName}`}
    >
      <ModelDot colorVar={colorVar} />
      {displayName}
    </span>
  );
}
