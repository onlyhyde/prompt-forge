import techniquesData from "@/data/techniques.json";

export type TaskType =
  | "summarization"
  | "classification"
  | "code_generation"
  | "reasoning"
  | "creative"
  | "extraction"
  | "translation"
  | "conversation"
  | "agent"
  | "general";

export interface TechniqueRecommendation {
  techniqueId: string;
  relevanceScore: number;
  reason: string;
}

type Technique = {
  id: string;
  modelCompatibility: {
    openai?: string;
    claude?: string;
    gemini?: string;
    [key: string]: string | undefined;
  };
};

const techniques = techniquesData as Technique[];

const TASK_KEYWORDS: Record<TaskType, string[]> = {
  summarization: ["summarize", "summary", "요약", "condense", "brief", "tl;dr", "key points"],
  classification: ["classify", "categorize", "label", "sentiment", "spam", "detect", "분류"],
  code_generation: ["code", "function", "program", "implement", "write a script", "코드", "debug", "python", "javascript"],
  reasoning: ["solve", "calculate", "step by step", "explain why", "prove", "math", "logic", "추론", "단계별"],
  creative: ["story", "poem", "creative", "imagine", "write a", "compose", "창작", "이야기"],
  extraction: ["extract", "find", "identify", "names", "entities", "parse", "추출"],
  translation: ["translate", "번역", "convert to", "in korean", "in english", "한국어로"],
  conversation: ["chat", "conversation", "customer service", "help the user", "대화", "상담"],
  agent: ["search", "tool", "browse", "api", "call", "action", "execute", "use the", "도구", "에이전트"],
  general: [],
};

// Task type order for tie-breaking (index = priority, lower = higher priority)
const TASK_ORDER: TaskType[] = [
  "summarization",
  "classification",
  "code_generation",
  "reasoning",
  "creative",
  "extraction",
  "translation",
  "conversation",
  "agent",
  "general",
];

const DECISION_MATRIX: Record<TaskType, Array<{ id: string; score: number; reason: string }>> = {
  summarization: [
    { id: "zero-shot", score: 0.9, reason: "요약 작업은 별도 예시 없이도 모델의 기본 능력으로 충분히 처리 가능합니다." },
    { id: "few-shot", score: 0.7, reason: "예시를 제공하면 원하는 요약 형식과 길이를 더 정확하게 지정할 수 있습니다." },
    { id: "chain-of-thought", score: 0.5, reason: "단계별 추론을 통해 핵심 내용을 체계적으로 추출하고 요약할 수 있습니다." },
  ],
  classification: [
    { id: "few-shot", score: 0.95, reason: "분류 작업은 예시를 통해 모델에게 분류 기준과 레이블을 명확히 전달할 때 가장 효과적입니다." },
    { id: "zero-shot", score: 0.7, reason: "간단한 분류는 예시 없이도 모델이 수행할 수 있습니다." },
    { id: "chain-of-thought", score: 0.5, reason: "단계별 추론으로 분류 근거를 명확히 하여 정확도를 높일 수 있습니다." },
  ],
  code_generation: [
    { id: "chain-of-thought", score: 0.9, reason: "코드 생성 전 로직을 단계별로 계획하면 더 정확하고 구조적인 코드를 작성할 수 있습니다." },
    { id: "few-shot", score: 0.7, reason: "코드 예시를 제공하면 원하는 스타일, 패턴, 구조를 모델에게 명확히 전달할 수 있습니다." },
    { id: "program-aided", score: 0.6, reason: "프로그램 보조 기법으로 계산 로직을 정확하게 처리하고 실행 가능한 코드를 생성할 수 있습니다." },
  ],
  reasoning: [
    { id: "chain-of-thought", score: 0.95, reason: "추론 작업에서 단계별 사고 과정을 명시하면 복잡한 문제도 체계적으로 해결할 수 있습니다." },
    { id: "self-consistency", score: 0.8, reason: "여러 추론 경로를 생성하고 다수결로 답을 결정해 정확도를 크게 향상시킬 수 있습니다." },
    { id: "tree-of-thoughts", score: 0.7, reason: "여러 추론 경로를 트리 형태로 탐색하여 최적의 해결책을 찾을 수 있습니다." },
  ],
  creative: [
    { id: "zero-shot", score: 0.8, reason: "창의적 글쓰기는 모델이 자유롭게 상상력을 발휘하도록 간결한 지시만 제공하는 것이 효과적입니다." },
    { id: "few-shot", score: 0.6, reason: "창작물 예시를 제공하면 원하는 문체, 톤, 구조를 모델에게 전달할 수 있습니다." },
    { id: "directional-stimulus", score: 0.5, reason: "키워드나 힌트를 제공하여 창작 방향을 특정 스타일이나 주제로 유도할 수 있습니다." },
  ],
  extraction: [
    { id: "few-shot", score: 0.9, reason: "추출 작업은 예시를 통해 원하는 출력 형식과 추출 대상을 명확히 지정할 때 가장 효과적입니다." },
    { id: "zero-shot", score: 0.7, reason: "명확한 추출 대상이 있는 경우 예시 없이도 효과적으로 수행할 수 있습니다." },
    { id: "chain-of-thought", score: 0.5, reason: "단계별로 텍스트를 분석하여 정보를 체계적으로 추출할 수 있습니다." },
  ],
  translation: [
    { id: "zero-shot", score: 0.9, reason: "번역 작업은 모델의 언어 능력만으로 높은 품질의 결과를 얻을 수 있습니다." },
    { id: "few-shot", score: 0.8, reason: "예시를 통해 원하는 번역 스타일, 어조, 특수 용어 처리 방식을 지정할 수 있습니다." },
  ],
  conversation: [
    { id: "zero-shot", score: 0.8, reason: "대화형 작업은 명확한 역할과 지시만으로 자연스러운 대화를 이끌어낼 수 있습니다." },
    { id: "few-shot", score: 0.6, reason: "대화 예시를 제공하면 원하는 응대 방식과 톤을 모델에게 전달할 수 있습니다." },
    { id: "chain-of-thought", score: 0.4, reason: "복잡한 상담 상황에서 단계별 추론으로 더 적절한 응답을 생성할 수 있습니다." },
  ],
  agent: [
    { id: "react", score: 0.95, reason: "에이전트 작업에서 추론과 행동을 번갈아 수행하는 ReAct 프레임워크가 도구 사용에 가장 적합합니다." },
    { id: "chain-of-thought", score: 0.7, reason: "각 도구 호출 전 추론 과정을 명시하면 더 정확하고 효율적인 에이전트 동작을 유도할 수 있습니다." },
    { id: "reflexion", score: 0.5, reason: "이전 시도의 결과를 반성하고 개선하는 방식으로 에이전트의 성능을 점진적으로 향상시킬 수 있습니다." },
  ],
  general: [
    { id: "zero-shot", score: 0.8, reason: "일반 작업은 명확한 지시만으로 충분한 결과를 얻을 수 있습니다." },
    { id: "few-shot", score: 0.6, reason: "예시를 통해 원하는 출력 형식과 스타일을 지정하면 더 나은 결과를 얻을 수 있습니다." },
    { id: "chain-of-thought", score: 0.5, reason: "단계별 추론을 통해 복잡한 작업도 체계적으로 처리할 수 있습니다." },
  ],
};

export function classifyTaskType(prompt: string): TaskType {
  const lowerPrompt = prompt.toLowerCase();
  const scores: Partial<Record<TaskType, number>> = {};

  for (const [taskType, keywords] of Object.entries(TASK_KEYWORDS)) {
    if (taskType === "general") continue;

    let count = 0;
    for (const keyword of keywords) {
      if (lowerPrompt.includes(keyword.toLowerCase())) {
        count++;
      }
    }
    if (count > 0) {
      scores[taskType as TaskType] = count;
    }
  }

  if (Object.keys(scores).length === 0) {
    return "general";
  }

  // Find highest score, break ties by order defined in TASK_ORDER
  let bestType: TaskType = "general";
  let bestScore = 0;
  let bestOrder = Infinity;

  for (const [taskType, score] of Object.entries(scores)) {
    const order = TASK_ORDER.indexOf(taskType as TaskType);
    if (
      score > bestScore ||
      (score === bestScore && order < bestOrder)
    ) {
      bestScore = score;
      bestType = taskType as TaskType;
      bestOrder = order;
    }
  }

  return bestType;
}

export function recommendTechniques(
  prompt: string,
  options?: { model?: string }
): TechniqueRecommendation[] {
  const taskType = classifyTaskType(prompt);
  const lowerPrompt = prompt.toLowerCase();

  // Build recommendations map (id -> {score, reason})
  const recMap = new Map<string, { score: number; reason: string }>();

  const baseRecs = DECISION_MATRIX[taskType];
  for (const rec of baseRecs) {
    recMap.set(rec.id, { score: rec.score, reason: rec.reason });
  }

  // RAG boost: add rag if relevant keywords present
  if (
    lowerPrompt.includes("documents") ||
    lowerPrompt.includes("knowledge base") ||
    lowerPrompt.includes("rag") ||
    lowerPrompt.includes("검색")
  ) {
    recMap.set("rag", {
      score: 0.85,
      reason: "외부 문서나 지식베이스를 활용하는 RAG 기법으로 정확하고 근거 있는 답변을 생성할 수 있습니다.",
    });
  }

  // Chain-of-thought boost for step-by-step mentions
  if (lowerPrompt.includes("step by step") || lowerPrompt.includes("단계별")) {
    const cot = recMap.get("chain-of-thought");
    if (cot) {
      recMap.set("chain-of-thought", {
        score: Math.min(1.0, cot.score + 0.1),
        reason: cot.reason,
      });
    }
  }

  // Filter by model compatibility if model option provided
  let recommendations = Array.from(recMap.entries()).map(([id, { score, reason }]) => ({
    techniqueId: id,
    relevanceScore: score,
    reason,
  }));

  if (options?.model) {
    const modelKey = options.model.toLowerCase();
    recommendations = recommendations.filter((rec) => {
      const technique = techniques.find((t) => t.id === rec.techniqueId);
      if (!technique) return false;
      const compatibility = technique.modelCompatibility[modelKey];
      return compatibility !== undefined && compatibility !== "low";
    });
  }

  // Sort by relevance score descending
  recommendations.sort((a, b) => b.relevanceScore - a.relevanceScore);

  // Cap at 5
  return recommendations.slice(0, 5);
}
