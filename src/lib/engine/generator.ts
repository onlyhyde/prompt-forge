import { classifyTaskType } from "./recommender";

export type GeneratedExample = {
  input: string;
  output: string;
};

export type AppliedPrompt = {
  modifiedPrompt: string;
  techniqueId: string;
};

// ---------------------------------------------------------------------------
// Task-type example pools
// ---------------------------------------------------------------------------

const CLASSIFICATION_EXAMPLES: GeneratedExample[] = [
  { input: "이 제품은 정말 훌륭합니다! 다음에도 꼭 구매할 거예요.", output: "긍정" },
  { input: "배송이 너무 늦고 포장 상태도 엉망이었어요.", output: "부정" },
  { input: "그냥 보통이에요. 특별히 좋지도 나쁘지도 않아요.", output: "중립" },
  { input: "품질이 기대 이하였고 환불을 요청했습니다.", output: "부정" },
  { input: "가격 대비 성능이 매우 우수합니다. 추천합니다!", output: "긍정" },
  { input: "평균적인 제품입니다. 크게 불만은 없어요.", output: "중립" },
  { input: "직원이 매우 친절하고 응대가 빨랐습니다.", output: "긍정" },
  { input: "기능이 설명과 달라 실망했습니다.", output: "부정" },
];

const TRANSLATION_EXAMPLES: GeneratedExample[] = [
  { input: "Hello, how are you?", output: "안녕하세요, 잘 지내고 계신가요?" },
  { input: "The weather is nice today.", output: "오늘 날씨가 좋네요." },
  { input: "I love learning new languages.", output: "저는 새로운 언어를 배우는 것을 좋아합니다." },
  { input: "Please send me the report by Friday.", output: "금요일까지 보고서를 보내주세요." },
  { input: "Thank you for your help.", output: "도와주셔서 감사합니다." },
  { input: "Can you recommend a good restaurant?", output: "좋은 식당을 추천해 주실 수 있나요?" },
  { input: "I need to finish this project soon.", output: "저는 이 프로젝트를 곧 완료해야 합니다." },
  { input: "Let's meet tomorrow at 10am.", output: "내일 오전 10시에 만납시다." },
];

const SUMMARIZATION_EXAMPLES: GeneratedExample[] = [
  {
    input: "인공지능 기술은 최근 급격한 발전을 이루었으며, 의료, 교육, 금융 등 다양한 산업 분야에서 활발히 적용되고 있습니다. 특히 대형 언어 모델의 등장으로 자연어 처리 능력이 크게 향상되었습니다.",
    output: "AI 기술이 빠르게 발전하며 여러 산업에 적용되고 있으며, 대형 언어 모델이 자연어 처리를 혁신하고 있습니다.",
  },
  {
    input: "기후 변화는 전 세계적으로 심각한 문제로 대두되고 있습니다. 이산화탄소 배출량 증가로 인한 지구 온난화는 해수면 상승, 이상 기후 현상, 생물 다양성 감소 등 다양한 환경 문제를 야기하고 있습니다.",
    output: "기후 변화로 인해 지구 온난화가 심화되어 해수면 상승 및 이상 기후 등 환경 문제가 심각해지고 있습니다.",
  },
  {
    input: "스마트폰의 보급으로 현대인의 생활 방식이 크게 변화했습니다. 소셜 미디어 사용 증가, 온라인 쇼핑 확산, 모바일 결제 활성화 등이 그 예입니다.",
    output: "스마트폰 보급으로 소셜 미디어, 온라인 쇼핑, 모바일 결제 등 생활 전반이 디지털화되었습니다.",
  },
  {
    input: "운동은 신체적 건강뿐만 아니라 정신적 건강에도 매우 중요합니다. 규칙적인 운동은 심혈관 질환 예방, 스트레스 해소, 수면의 질 향상 등 다양한 이점을 제공합니다.",
    output: "규칙적인 운동은 심혈관 건강, 스트레스 감소, 수면 개선 등 신체적·정신적 건강 전반에 유익합니다.",
  },
  {
    input: "전기차 시장이 빠르게 성장하고 있습니다. 배터리 기술 발전과 충전 인프라 확대로 전기차의 실용성이 높아지고, 환경 규제 강화로 인해 자동차 제조사들이 전기차 라인업을 확대하고 있습니다.",
    output: "배터리 발전과 인프라 확충, 환경 규제로 전기차 시장이 빠르게 성장 중입니다.",
  },
];

const GENERAL_EXAMPLES: GeneratedExample[] = [
  { input: "파이썬으로 리스트를 정렬하는 방법은?", output: "list.sort() 또는 sorted(list)를 사용하세요." },
  { input: "좋은 습관을 만드는 방법은?", output: "작은 목표부터 시작해 꾸준히 반복하고 긍정적 보상을 설정하세요." },
  { input: "효율적인 회의 진행 방법은?", output: "명확한 안건을 미리 공유하고 시간 제한을 두어 집중적으로 진행하세요." },
  { input: "건강한 식습관을 위한 팁은?", output: "다양한 채소와 통곡물을 섭취하고, 가공식품과 당분을 줄이세요." },
  { input: "독서 습관을 기르는 방법은?", output: "매일 일정 시간을 정해 독서하고 관심 있는 주제부터 시작하세요." },
  { input: "스트레스를 효과적으로 관리하는 방법은?", output: "규칙적인 운동, 충분한 수면, 명상 등을 통해 스트레스를 해소하세요." },
  { input: "시간 관리를 잘하는 방법은?", output: "우선순위를 정하고 할 일 목록을 작성하여 중요한 일부터 처리하세요." },
  { input: "효과적으로 외국어를 배우는 방법은?", output: "매일 꾸준히 연습하고, 원어민과 대화하며 실전 경험을 쌓으세요." },
];

// ---------------------------------------------------------------------------
// generateFewShotExamples
// ---------------------------------------------------------------------------

export function generateFewShotExamples(
  taskDescription: string,
  options: { count: number }
): GeneratedExample[] {
  const taskType = classifyTaskType(taskDescription);
  const count = options.count;

  let pool: GeneratedExample[];

  switch (taskType) {
    case "classification":
      pool = CLASSIFICATION_EXAMPLES;
      break;
    case "translation":
      pool = TRANSLATION_EXAMPLES;
      break;
    case "summarization":
      pool = SUMMARIZATION_EXAMPLES;
      break;
    default:
      pool = GENERAL_EXAMPLES;
      break;
  }

  // Cycle through pool to fulfill count, ensuring diversity
  const result: GeneratedExample[] = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[i % pool.length]);
  }

  return result;
}

// ---------------------------------------------------------------------------
// applyTechnique
// ---------------------------------------------------------------------------

export function applyTechnique(prompt: string, techniqueId: string): AppliedPrompt {
  switch (techniqueId) {
    case "chain-of-thought": {
      const modifiedPrompt =
        `단계별로 생각해봅시다:\n\n` +
        `${prompt}\n\n` +
        `1단계: 문제를 이해하고 핵심 요소를 파악합니다.\n` +
        `2단계: 관련 정보와 접근 방법을 검토합니다.\n` +
        `3단계: 논리적으로 추론하여 결론을 도출합니다.`;
      return { modifiedPrompt, techniqueId };
    }

    case "few-shot": {
      const examples = generateFewShotExamples(prompt, { count: 2 });
      const exampleBlock = examples
        .map((ex) => `입력: ${ex.input}\n→ 출력: ${ex.output}`)
        .join("\n\n");
      const modifiedPrompt = `다음 예시를 참고하세요:\n\n${exampleBlock}\n\n${prompt}`;
      return { modifiedPrompt, techniqueId };
    }

    case "zero-shot": {
      const modifiedPrompt =
        `다음 지시를 명확하게 수행하세요:\n\n` +
        `${prompt}\n\n` +
        `출력 형식: 간결하고 명확하게 답변하세요. 불필요한 내용은 포함하지 마세요.`;
      return { modifiedPrompt, techniqueId };
    }

    case "react": {
      const modifiedPrompt =
        `${prompt}\n\n` +
        `다음 ReAct 프레임워크에 따라 단계별로 수행하세요:\n\n` +
        `Thought: 현재 상황을 분석하고 어떤 행동이 필요한지 생각합니다.\n` +
        `Action: 필요한 도구나 행동을 실행합니다.\n` +
        `Observation: 행동의 결과를 관찰하고 기록합니다.\n` +
        `(필요한 경우 위 과정을 반복합니다)\n` +
        `Final Answer: 최종 답변을 제시합니다.`;
      return { modifiedPrompt, techniqueId };
    }

    case "self-consistency": {
      const modifiedPrompt =
        `${prompt}\n\n` +
        `여러 관점에서 분석하고 가장 일관된 답을 선택하세요:\n` +
        `- 관점 1: 첫 번째 추론 경로로 접근합니다.\n` +
        `- 관점 2: 다른 방법으로 동일한 문제를 해결합니다.\n` +
        `- 관점 3: 세 번째 각도에서 검토합니다.\n` +
        `세 관점의 결과를 비교하여 가장 일관된 답변을 선택하세요.`;
      return { modifiedPrompt, techniqueId };
    }

    case "tree-of-thoughts": {
      const modifiedPrompt =
        `${prompt}\n\n` +
        `여러 전문가 관점에서 접근하세요:\n\n` +
        `[전문가 A의 관점]: 이 문제를 어떻게 접근하시겠습니까?\n` +
        `[전문가 B의 관점]: 다른 각도에서 보면 어떻습니까?\n` +
        `[전문가 C의 관점]: 또 다른 접근 방식은 무엇입니까?\n\n` +
        `각 전문가의 의견을 종합하여 최적의 결론을 도출하세요.`;
      return { modifiedPrompt, techniqueId };
    }

    case "rag": {
      const modifiedPrompt =
        `${prompt}\n\n` +
        `다음 참고 문서를 활용하여 답변하세요:\n\n` +
        `<documents>\n` +
        `{{retrieved_documents}}\n` +
        `</documents>\n\n` +
        `위 문서를 기반으로 정확하고 근거 있는 답변을 제공하세요.`;
      return { modifiedPrompt, techniqueId };
    }

    case "reflexion": {
      const modifiedPrompt =
        `${prompt}\n\n` +
        `답변 후 다음 자기 검토 단계를 수행하세요:\n\n` +
        `[자기 검토]\n` +
        `1. 답변이 질문의 요구사항을 충족하는가?\n` +
        `2. 논리적 오류나 누락된 정보가 있는가?\n` +
        `3. 더 나은 답변을 위해 무엇을 개선할 수 있는가?\n\n` +
        `검토 결과를 반영하여 개선된 최종 답변을 제시하세요.`;
      return { modifiedPrompt, techniqueId };
    }

    default: {
      return { modifiedPrompt: prompt, techniqueId };
    }
  }
}

// ---------------------------------------------------------------------------
// convertToXmlStructure
// ---------------------------------------------------------------------------

export function convertToXmlStructure(prompt: string): string {
  const sentences = splitIntoSegments(prompt);
  const parts: string[] = [];

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (isRoleStatement(trimmed)) {
      parts.push(`<role>${trimmed}</role>`);
    } else if (hasInputVariable(trimmed)) {
      parts.push(`<input>${trimmed}</input>`);
    } else if (isOutputFormat(trimmed)) {
      parts.push(`<output_format>${trimmed}</output_format>`);
    } else if (isContext(trimmed)) {
      parts.push(`<context>${trimmed}</context>`);
    } else {
      parts.push(`<instructions>${trimmed}</instructions>`);
    }
  }

  return parts.join("\n");
}

// ---------------------------------------------------------------------------
// Helpers for convertToXmlStructure
// ---------------------------------------------------------------------------

function splitIntoSegments(text: string): string[] {
  // Split on sentence boundaries while preserving content
  return text
    .split(/(?<=[.!?])\s+/)
    .flatMap((s) => s.split(/\n+/))
    .filter((s) => s.trim().length > 0);
}

function isRoleStatement(text: string): boolean {
  const lower = text.toLowerCase();
  return lower.startsWith("you are") || lower.startsWith("당신은") || lower.startsWith("너는");
}

function hasInputVariable(text: string): boolean {
  return /\{\{[^}]+\}\}/.test(text);
}

function isOutputFormat(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("output format") ||
    lower.includes("출력 형식") ||
    lower.includes("형식으로 출력") ||
    lower.includes("bullet point") ||
    lower.includes("번호를 매겨") ||
    /in \d+/.test(lower) ||
    lower.includes("format:") ||
    lower.includes("respond in") ||
    lower.includes("answer in")
  );
}

function isContext(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.startsWith("given") ||
    lower.startsWith("context:") ||
    lower.startsWith("background:") ||
    lower.startsWith("배경:") ||
    lower.includes("the following context") ||
    lower.includes("the following background")
  );
}
