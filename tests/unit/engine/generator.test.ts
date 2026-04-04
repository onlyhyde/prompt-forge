import { describe, it, expect } from "vitest";
import {
  generateFewShotExamples,
  applyTechnique,
  convertToXmlStructure,
  type GeneratedExample,
  type AppliedPrompt,
} from "@/lib/engine/generator";

describe("Prompt Generator", () => {
  describe("generateFewShotExamples", () => {
    it("generates 2-5 examples by default", () => {
      const result = generateFewShotExamples(
        "Classify customer reviews as positive, negative, or neutral.",
        { count: 3 }
      );
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(3);
    });

    it("each example has input and output fields", () => {
      const result = generateFewShotExamples(
        "Translate English to Korean.",
        { count: 2 }
      );
      for (const ex of result) {
        expect(typeof ex.input).toBe("string");
        expect(typeof ex.output).toBe("string");
        expect(ex.input.length).toBeGreaterThan(0);
        expect(ex.output.length).toBeGreaterThan(0);
      }
    });

    it("generates diverse examples (not all identical)", () => {
      const result = generateFewShotExamples(
        "Classify sentiment as positive, negative, or neutral.",
        { count: 4 }
      );
      const inputs = result.map((e) => e.input);
      const unique = new Set(inputs);
      expect(unique.size).toBeGreaterThan(1);
    });

    it("respects the count parameter", () => {
      const result2 = generateFewShotExamples("Summarize text.", { count: 2 });
      expect(result2.length).toBe(2);

      const result5 = generateFewShotExamples("Summarize text.", { count: 5 });
      expect(result5.length).toBe(5);
    });
  });

  describe("applyTechnique", () => {
    it("applies chain-of-thought to a prompt", () => {
      const result = applyTechnique(
        "What is 15% of 230?",
        "chain-of-thought"
      );
      expect(result.modifiedPrompt).toContain("단계");
      expect(result.techniqueId).toBe("chain-of-thought");
      expect(result.modifiedPrompt.length).toBeGreaterThan("What is 15% of 230?".length);
    });

    it("applies few-shot with generated examples", () => {
      const result = applyTechnique(
        "Classify this email as spam or not spam.",
        "few-shot"
      );
      expect(result.modifiedPrompt).toContain("→");
      expect(result.techniqueId).toBe("few-shot");
    });

    it("applies zero-shot by clarifying the instruction", () => {
      const result = applyTechnique(
        "Summarize this.",
        "zero-shot"
      );
      expect(result.modifiedPrompt.length).toBeGreaterThan("Summarize this.".length);
      expect(result.techniqueId).toBe("zero-shot");
    });

    it("applies react pattern for agent tasks", () => {
      const result = applyTechnique(
        "Find the current weather in Seoul.",
        "react"
      );
      expect(
        result.modifiedPrompt.includes("Thought") ||
        result.modifiedPrompt.includes("Action") ||
        result.modifiedPrompt.includes("Observation")
      ).toBe(true);
      expect(result.techniqueId).toBe("react");
    });

    it("returns original prompt with note for unknown technique", () => {
      const result = applyTechnique("Test prompt.", "unknown-technique");
      expect(result.modifiedPrompt).toContain("Test prompt.");
      expect(result.techniqueId).toBe("unknown-technique");
    });
  });

  describe("convertToXmlStructure", () => {
    it("wraps a plain prompt in XML tags", () => {
      const result = convertToXmlStructure(
        "You are a helpful assistant. Summarize the following text: {{text}}"
      );
      expect(result).toContain("<");
      expect(result).toContain(">");
      expect(result).toContain("{{text}}");
    });

    it("identifies and wraps role sections", () => {
      const result = convertToXmlStructure(
        "You are a data analyst. Analyze the sales data and provide insights."
      );
      expect(
        result.includes("<role>") || result.includes("<instructions>")
      ).toBe(true);
    });

    it("wraps input variables in input tags", () => {
      const result = convertToXmlStructure(
        "Translate the following: {{input_text}}"
      );
      expect(
        result.includes("<input>") || result.includes("<user_input>")
      ).toBe(true);
    });

    it("preserves the semantic meaning of the prompt", () => {
      const original = "Summarize this article in 3 bullet points.";
      const result = convertToXmlStructure(original);
      expect(result).toContain("Summarize");
      expect(result).toContain("3");
    });
  });
});
