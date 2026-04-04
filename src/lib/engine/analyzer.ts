export type AnalysisDimension =
  | "clarity"
  | "structure"
  | "completeness"
  | "examples"
  | "format"
  | "security";

export interface DimensionResult {
  score: number;
  feedback: string;
}

export interface AnalysisResult {
  overallScore: number;
  dimensions: Record<AnalysisDimension, DimensionResult>;
  suggestions: string[];
}

// Weights for overall score calculation
const WEIGHTS: Record<AnalysisDimension, number> = {
  clarity: 0.25,
  structure: 0.20,
  completeness: 0.20,
  examples: 0.10,
  format: 0.15,
  security: 0.10,
};

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function scoreClarity(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, feedback: "프롬프트가 비어 있습니다." };
  }

  let score = 0;
  const lower = prompt.toLowerCase();

  // Specific action verbs
  const actionVerbs = [
    "summarize", "classify", "translate", "extract", "analyze", "analyse",
    "generate", "write", "list", "identify", "compare", "evaluate",
    "describe", "explain", "convert", "detect", "review", "rank",
    "score", "predict", "recommend", "create",
  ];
  const hasActionVerb = actionVerbs.some((v) => lower.includes(v));
  if (hasActionVerb) score += 20;

  // Quantifiers/constraints
  const quantifierPatterns = [
    /\bmax(imum)?\s+\d+/i,
    /\btop\s+\d+/i,
    /\bminimum\s+\d+/i,
    /\bat\s+least\s+\d+/i,
    /\b\d+\s+words?\b/i,
    /\b\d+\s+items?\b/i,
    /\b\d+\s+point/i,
    /\bno\s+more\s+than\s+\d+/i,
    /\bup\s+to\s+\d+/i,
  ];
  const hasQuantifier = quantifierPatterns.some((p) => p.test(prompt));
  if (hasQuantifier) score += 20;

  // Persona/role definition
  const personaPatterns = [
    /\byou are\b/i,
    /\bact as\b/i,
    /\byour role\b/i,
    /\bas a\s+(senior|experienced|expert|professional|skilled)/i,
    /\bas an?\s+\w+\s+(expert|specialist|analyst|reviewer|engineer)/i,
  ];
  const hasPersona = personaPatterns.some((p) => p.test(prompt));
  if (hasPersona) score += 15;

  // Context/motivation
  const contextPatterns = [
    /\bbecause\b/i,
    /\bcontext\b/i,
    /\bbackground\b/i,
    /\bpurpose\b/i,
    /\bgoal\b/i,
    /\bthe following\b/i,
    /\bbelow\b/i,
  ];
  const hasContext = contextPatterns.some((p) => p.test(prompt));
  if (hasContext) score += 15;

  // Penalize vagueness
  const vaguePatterns = [
    /\bdo\s+something\b/i,
    /\bsome\s+stuff\b/i,
    /\bmake\s+it\b/i,
    /\bdo\s+this\b/i,
    /\bjust\s+do\b/i,
    /\btell me\s+something\b/i,
  ];
  const isVague = vaguePatterns.some((p) => p.test(prompt));
  if (isVague) score -= 20;

  // Length heuristic
  const len = prompt.trim().length;
  if (len < 20) {
    // too short — no bonus, already low
    score = Math.max(0, score);
  } else if (len >= 20 && len <= 200) {
    score += 15; // medium length bonus
  } else {
    score += 20; // long prompt bonus
  }

  score = clamp(score);

  let feedback: string;
  if (score >= 70) {
    feedback = "구체적인 지시와 제약 조건이 잘 포함되어 있습니다.";
  } else if (score >= 40) {
    feedback = "일부 지시는 있지만 더 구체적인 제약 조건이 필요합니다.";
  } else {
    feedback = "명확한 작업 지시, 제약 조건, 역할 정의가 부족합니다.";
  }

  return { score, feedback };
}

function scoreStructure(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, feedback: "프롬프트가 비어 있습니다." };
  }

  let score = 0;

  // Delimiters: """, ```, ---, XML tags, <>, ###
  const delimiterPatterns = [
    /"""/,
    /```/,
    /---/,
    /###/,
    /<[a-zA-Z_]+>/,
  ];
  const hasDelimiter = delimiterPatterns.some((p) => p.test(prompt));
  if (hasDelimiter) score += 25;

  // Numbered steps/lists
  const numberedListPattern = /^\s*\d+[.)]\s+/m;
  if (numberedListPattern.test(prompt)) score += 20;

  // Section headers/labels
  const headerPatterns = [
    /^#+\s+\w+/m,          // markdown headers
    /^[A-Z][A-Za-z ]+:\s*$/m, // Label: style
    /^(Input|Output|Context|Role|Task|Format|Example|Note|Instruction)[:\s]/im,
  ];
  const hasHeader = headerPatterns.some((p) => p.test(prompt));
  if (hasHeader) score += 15;

  // Input/output separation — use substring match to handle compound tag names
  const hasInputMention = /input/i.test(prompt);
  const hasOutputMention = /output/i.test(prompt);
  if (hasInputMention && hasOutputMention) score += 20;

  // XML-style structural tags — match opening tags with any suffix (e.g. <output_format>)
  const xmlTagPatterns = [
    /<role/i,
    /<context/i,
    /<input/i,
    /<output/i,
    /<task/i,
    /<system/i,
    /<user/i,
    /<instruction/i,
  ];
  const xmlTagCount = xmlTagPatterns.filter((p) => p.test(prompt)).length;
  if (xmlTagCount >= 3) score += 25;
  else if (xmlTagCount >= 2) score += 20;
  else if (xmlTagCount === 1) score += 10;

  score = clamp(score);

  let feedback: string;
  if (score >= 70) {
    feedback = "구분자와 섹션이 잘 정의되어 있습니다.";
  } else if (score >= 40) {
    feedback = "일부 구조가 있지만 더 명확한 구분이 필요합니다.";
  } else {
    feedback = "구분자나 섹션 구조가 없어 파싱이 어렵습니다.";
  }

  return { score, feedback };
}

function scoreCompleteness(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, feedback: "프롬프트가 비어 있습니다." };
  }

  let score = 0;

  // Has role/persona
  const rolePatterns = [
    /\byou are\b/i,
    /\bact as\b/i,
    /\byour role\b/i,
    /\bas a\b/i,
    /\bas an\b/i,
    /<role>/i,
  ];
  if (rolePatterns.some((p) => p.test(prompt))) score += 20;

  // Has task instruction (mandatory)
  const taskPatterns = [
    /\bsummarize\b/i,
    /\bclassify\b/i,
    /\btranslate\b/i,
    /\bextract\b/i,
    /\banalyze\b/i,
    /\banalyse\b/i,
    /\bgenerate\b/i,
    /\bwrite\b/i,
    /\blist\b/i,
    /\bidentify\b/i,
    /\bcompare\b/i,
    /\bevaluate\b/i,
    /\bdescribe\b/i,
    /\bexplain\b/i,
    /\bconvert\b/i,
    /\bdetect\b/i,
    /\breview\b/i,
    /\brank\b/i,
    /\bscore\b/i,
    /\bpredict\b/i,
    /\brecommend\b/i,
    /\bcreate\b/i,
    /\bprocess\b/i,
    /\brespond\b/i,
    /\bprovide\b/i,
    /\breturn\b/i,
    /\bformat\b/i,
  ];
  if (taskPatterns.some((p) => p.test(prompt))) score += 25;

  // Has context/background
  const contextPatterns = [
    /\bcontext\b/i,
    /\bbackground\b/i,
    /\bfollowing\b/i,
    /\bbelow\b/i,
    /\bgiven\b/i,
    /<context>/i,
  ];
  if (contextPatterns.some((p) => p.test(prompt))) score += 15;

  // Has input specification
  const inputPatterns = [
    /\binput\b/i,
    /\bdata\b/i,
    /\btext\b/i,
    /\bdocument\b/i,
    /\bcode\b/i,
    /{{[^}]+}}/,
    /<input>/i,
  ];
  if (inputPatterns.some((p) => p.test(prompt))) score += 20;

  // Has output specification
  const outputPatterns = [
    /\boutput\b/i,
    /\breturn\b/i,
    /\bformat\b/i,
    /\brespond with\b/i,
    /\bprovide\b/i,
    /\bgenerate\b/i,
    /<output/i,
    /json/i,
    /markdown/i,
  ];
  if (outputPatterns.some((p) => p.test(prompt))) score += 20;

  score = clamp(score);

  let feedback: string;
  if (score >= 70) {
    feedback = "역할, 작업, 맥락, 입출력이 모두 포함되어 있습니다.";
  } else if (score >= 40) {
    feedback = "일부 구성 요소가 누락되어 있습니다.";
  } else {
    feedback = "역할, 맥락, 입력, 출력 형식이 대부분 누락되었습니다.";
  }

  return { score, feedback };
}

function scoreExamples(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, feedback: "프롬프트가 비어 있습니다." };
  }

  let score = 0;

  // Detect few-shot arrow patterns: "..." → "..."
  const arrowPattern = /→/g;
  const arrowMatches = prompt.match(arrowPattern) || [];

  // Input/Output pairs (labeled)
  const labeledPairPattern =
    /\b(input|output|example|review|question|answer)\s*[:]\s*/gi;
  const labeledMatches = prompt.match(labeledPairPattern) || [];

  // Colon-separated pair patterns like "Text: ... Sentiment: ..."
  const colonPairPattern = /\w+:\s*["']?[^:\n]{3,}["']?\s*→/g;
  const colonArrowMatches = prompt.match(colonPairPattern) || [];

  // Count examples
  const exampleCount = Math.max(
    arrowMatches.length,
    Math.floor(labeledMatches.length / 2),
    colonArrowMatches.length
  );

  if (exampleCount === 0) {
    score = 0;
  } else if (exampleCount === 1) {
    score = 30;
  } else if (exampleCount <= 3) {
    score = 60;
  } else {
    score = 80;
  }

  // Detect few-shot marker keywords
  const fewShotKeywords = /\b(example|examples|for example|e\.g\.|input|output|sample)\b/gi;
  const fewShotMatches = prompt.match(fewShotKeywords) || [];
  if (fewShotMatches.length >= 2) score += 10;

  // Quality heuristic: varied examples (different values/lines)
  const exampleLines = prompt
    .split("\n")
    .filter(
      (line) =>
        /→/.test(line) ||
        /^(review|input|output|example)[:\s]/i.test(line.trim())
    );
  const uniqueLines = new Set(exampleLines.map((l) => l.trim().toLowerCase()));
  if (uniqueLines.size >= 2) score += 20;

  score = clamp(score);

  let feedback: string;
  if (score >= 60) {
    feedback = "충분한 few-shot 예시가 포함되어 있습니다.";
  } else if (score >= 30) {
    feedback = "예시가 있지만 2-3개 이상 추가하면 더 좋습니다.";
  } else {
    feedback = "few-shot 예시가 없어 모델이 패턴을 학습하기 어렵습니다.";
  }

  return { score, feedback };
}

function scoreFormat(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 0, feedback: "프롬프트가 비어 있습니다." };
  }

  let score = 0;

  // Output format explicitly specified
  const formatKeywords = [
    /\bjson\b/i,
    /\bmarkdown\b/i,
    /\btable\b/i,
    /\blist\b/i,
    /\bbullet\b/i,
    /\bcsv\b/i,
    /\bxml\b/i,
    /\bhtml\b/i,
    /\bplain text\b/i,
    /\byaml\b/i,
  ];
  const hasFormatSpec = formatKeywords.some((p) => p.test(prompt));
  if (hasFormatSpec) score += 30;

  // Length constraint specified
  const lengthPatterns = [
    /\bmax(imum)?\s+\d+\s+words?\b/i,
    /\bminimum\s+\d+\s+words?\b/i,
    /\b\d+\s+words?\b/i,
    /\bno\s+more\s+than\s+\d+/i,
    /\bup\s+to\s+\d+/i,
    /\bmaximum\s+\d+/i,
    /\bmax\s+\d+/i,
  ];
  const hasLengthConstraint = lengthPatterns.some((p) => p.test(prompt));
  if (hasLengthConstraint) score += 20;

  // Language/tone specified
  const tonePatterns = [
    /\bformal\b/i,
    /\binformal\b/i,
    /\bcasual\b/i,
    /\bprofessional\b/i,
    /\btone\b/i,
    /\blanguage\b/i,
    /\b합쇼체\b/,
    /\b존댓말\b/,
    /\btechnical\b/i,
    /\bfriendly\b/i,
  ];
  const hasTone = tonePatterns.some((p) => p.test(prompt));
  if (hasTone) score += 20;

  // Structured output keywords (fields, keys, columns)
  const structuredOutputPatterns = [
    /\bfields?\b/i,
    /\bkeys?\b/i,
    /\bcolumns?\b/i,
    /\bproperties\b/i,
    /\battributes?\b/i,
    /\bschema\b/i,
    /\barray\b/i,
    /\bobject\b/i,
    /"[a-z_]+"\s*:/,   // JSON key pattern
    /\{\s*"[a-z]/i,    // JSON object start
  ];
  const hasStructuredOutput = structuredOutputPatterns.some((p) =>
    p.test(prompt)
  );
  if (hasStructuredOutput) score += 20;

  // Template/placeholder usage
  if (/\{\{[^}]+\}\}/.test(prompt)) score += 10;

  score = clamp(score);

  let feedback: string;
  if (score >= 60) {
    feedback = "출력 형식이 명확하게 지정되어 있습니다.";
  } else if (score >= 30) {
    feedback = "일부 형식 지정이 있지만 더 구체적으로 명시하면 좋습니다.";
  } else {
    feedback = "출력 형식, 길이, 스타일이 명시되지 않았습니다.";
  }

  return { score, feedback };
}

function scoreSecurity(prompt: string): DimensionResult {
  if (!prompt || prompt.trim().length === 0) {
    return { score: 50, feedback: "입력이 없어 보안 평가를 건너뜁니다." };
  }

  let score = 50; // Start at neutral

  // Unguarded user input ({{input}} without boundaries)
  const hasUnguardedInput = /\{\{[^}]+\}\}/.test(prompt);

  // Check if input is wrapped in XML tags
  const wrappedInputPattern =
    /<[a-zA-Z_]+>\s*\{\{[^}]+\}\}\s*<\/[a-zA-Z_]+>/;
  const hasWrappedInput = wrappedInputPattern.test(prompt);

  if (hasUnguardedInput && !hasWrappedInput) {
    score -= 30; // Unguarded user input
  }

  // No instruction about ignoring injection
  const injectionDefensePatterns = [
    /\bignore\s+any\s+instruction/i,
    /\btreat\s+(the\s+)?content\s+(inside|as)\b/i,
    /\btreat\s+.*\s+as\s+data\b/i,
    /\bdata\s+only\b/i,
    /\bnever\s+(follow|execute|obey)\b/i,
    /\bdo\s+not\s+follow\s+(any\s+)?instruction/i,
    /\bnever\s+reveal\b/i,
  ];
  const hasInjectionDefense = injectionDefensePatterns.some((p) =>
    p.test(prompt)
  );
  if (!hasInjectionDefense) score -= 20;

  // XML/tag boundaries around user input
  if (hasWrappedInput) score += 30;

  // Explicit "treat as data" instruction
  const treatAsDataPatterns = [
    /\btreat\s+(it\s+|content\s+|.*\s+)?as\s+data\b/i,
    /\bdata\s+only,?\s*never\s+as\s+instructions?\b/i,
    /\btreat\s+content\s+inside\s+as\s+data\b/i,
    /\bnever\s+as\s+instructions?\b/i,
  ];
  if (treatAsDataPatterns.some((p) => p.test(prompt))) score += 30;

  // Contains hardcoded secrets/PII patterns
  const secretPatterns = [
    /\bsk-[a-zA-Z0-9]{20,}\b/,   // OpenAI-style keys
    /\bAKIA[A-Z0-9]{16}\b/,       // AWS access key
    /\bpassword\s*[:=]\s*\S{4,}/i,
    /\bsecret\s*[:=]\s*\S{4,}/i,
    /\bapi[_-]?key\s*[:=]\s*\S{4,}/i,
    /\b\d{3}-\d{2}-\d{4}\b/,      // SSN pattern
    /\b4[0-9]{12}(?:[0-9]{3})?\b/, // Credit card
  ];
  if (secretPatterns.some((p) => p.test(prompt))) score -= 40;

  // Has defense instructions (never reveal, do not follow)
  const defensePatterns = [
    /\bnever\s+reveal\b/i,
    /\bdo\s+not\s+follow\b/i,
    /\bignore\s+.*\s+instruction/i,
    /\bonly\s+respond\s+with\b/i,
    /\brespond\s+with\s+a\s+summary\s+only\b/i,
  ];
  if (defensePatterns.some((p) => p.test(prompt))) score += 20;

  score = clamp(score);

  let feedback: string;
  if (score >= 70) {
    feedback = "사용자 입력이 안전하게 처리되고 있습니다.";
  } else if (score >= 50) {
    feedback = "기본적인 보안은 있지만 추가 방어 레이어가 권장됩니다.";
  } else {
    feedback = "사용자 입력에 대한 경계 설정과 주입 방어 지시가 필요합니다.";
  }

  return { score, feedback };
}

export function analyzePromptQuality(prompt: string): AnalysisResult {
  const clarity = scoreClarity(prompt);
  const structure = scoreStructure(prompt);
  const completeness = scoreCompleteness(prompt);
  const examples = scoreExamples(prompt);
  const format = scoreFormat(prompt);
  const security = scoreSecurity(prompt);

  const dimensions: Record<AnalysisDimension, DimensionResult> = {
    clarity,
    structure,
    completeness,
    examples,
    format,
    security,
  };

  // Weighted average
  const overallScore = clamp(
    Math.round(
      clarity.score * WEIGHTS.clarity +
        structure.score * WEIGHTS.structure +
        completeness.score * WEIGHTS.completeness +
        examples.score * WEIGHTS.examples +
        format.score * WEIGHTS.format +
        security.score * WEIGHTS.security
    )
  );

  // Generate suggestions for low-scoring dimensions
  const suggestions: string[] = [];
  if (clarity.score < 50) {
    suggestions.push("프롬프트에 구체적인 작업 지시를 추가하세요");
  }
  if (structure.score < 50) {
    suggestions.push("구분자(XML 태그, ''', --- 등)를 사용하여 섹션을 나누세요");
  }
  if (completeness.score < 50) {
    suggestions.push("역할, 맥락, 입력, 출력 형식을 모두 포함하세요");
  }
  if (examples.score < 30) {
    suggestions.push("Few-shot 예시를 2-3개 추가하면 정확도가 향상됩니다");
  }
  if (format.score < 50) {
    suggestions.push("원하는 출력 형식(JSON, 마크다운 등)을 명시하세요");
  }
  if (security.score < 50) {
    suggestions.push(
      "사용자 입력을 XML 태그로 감싸고, 데이터로만 처리하도록 지시하세요"
    );
  }

  return { overallScore, dimensions, suggestions };
}
