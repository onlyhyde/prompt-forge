import { describe, it, expect } from "vitest";
import {
  recommendTechniques,
  classifyTaskType,
  type TaskType,
  type TechniqueRecommendation,
} from "@/lib/engine/recommender";

describe("Technique Recommender", () => {
  describe("classifyTaskType", () => {
    it("classifies a summarization prompt", () => {
      const result = classifyTaskType("Summarize the following article in 3 bullet points.");
      expect(result).toBe("summarization");
    });

    it("classifies a classification prompt", () => {
      const result = classifyTaskType("Classify this email as spam or not spam.");
      expect(result).toBe("classification");
    });

    it("classifies a code generation prompt", () => {
      const result = classifyTaskType("Write a Python function that sorts a list of dictionaries by key.");
      expect(result).toBe("code_generation");
    });

    it("classifies a reasoning prompt", () => {
      const result = classifyTaskType("If a train travels 120km in 2 hours, what is the average speed? Explain step by step.");
      expect(result).toBe("reasoning");
    });

    it("classifies a creative writing prompt", () => {
      const result = classifyTaskType("Write a short story about a robot learning to paint.");
      expect(result).toBe("creative");
    });

    it("classifies a data extraction prompt", () => {
      const result = classifyTaskType("Extract all names, dates, and locations from this document.");
      expect(result).toBe("extraction");
    });

    it("classifies a translation prompt", () => {
      const result = classifyTaskType("Translate the following English text to Korean.");
      expect(result).toBe("translation");
    });

    it("classifies a conversation/chat prompt", () => {
      const result = classifyTaskType("You are a helpful customer service agent. Help the user with their order inquiry.");
      expect(result).toBe("conversation");
    });

    it("classifies an agent/tool-use prompt", () => {
      const result = classifyTaskType("Search the web for the latest news about AI and summarize the top 3 results using the search tool.");
      expect(result).toBe("agent");
    });

    it("returns 'general' for ambiguous prompts", () => {
      const result = classifyTaskType("Do something with this data.");
      expect(result).toBe("general");
    });
  });

  describe("recommendTechniques", () => {
    it("returns an array of recommendations", () => {
      const result = recommendTechniques("Summarize this article.");
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
      expect(result.length).toBeLessThanOrEqual(5);
    });

    it("each recommendation has required fields", () => {
      const result = recommendTechniques("Classify the sentiment.");
      for (const rec of result) {
        expect(rec.techniqueId).toBeDefined();
        expect(typeof rec.techniqueId).toBe("string");
        expect(rec.relevanceScore).toBeGreaterThanOrEqual(0);
        expect(rec.relevanceScore).toBeLessThanOrEqual(1);
        expect(typeof rec.reason).toBe("string");
        expect(rec.reason.length).toBeGreaterThan(0);
      }
    });

    it("recommends CoT for reasoning tasks", () => {
      const result = recommendTechniques(
        "Solve this math problem step by step: If 3x + 7 = 22, what is x?"
      );
      const techniqueIds = result.map((r) => r.techniqueId);
      expect(techniqueIds).toContain("chain-of-thought");
    });

    it("recommends Few-shot for classification tasks", () => {
      const result = recommendTechniques(
        "Classify the following customer review as positive, negative, or neutral."
      );
      const techniqueIds = result.map((r) => r.techniqueId);
      expect(techniqueIds).toContain("few-shot");
    });

    it("recommends RAG when external knowledge is needed", () => {
      const result = recommendTechniques(
        "Answer questions about our company policies based on the provided documents."
      );
      const techniqueIds = result.map((r) => r.techniqueId);
      expect(techniqueIds).toContain("rag");
    });

    it("recommends ReAct for agent/tool-use tasks", () => {
      const result = recommendTechniques(
        "Search for the current weather in Seoul and provide a detailed forecast using available tools."
      );
      const techniqueIds = result.map((r) => r.techniqueId);
      expect(techniqueIds).toContain("react");
    });

    it("recommends Zero-shot for simple tasks", () => {
      const result = recommendTechniques("Translate 'hello' to French.");
      const techniqueIds = result.map((r) => r.techniqueId);
      expect(techniqueIds).toContain("zero-shot");
    });

    it("results are sorted by relevance score descending", () => {
      const result = recommendTechniques("Analyze this complex dataset and provide insights.");
      for (let i = 1; i < result.length; i++) {
        expect(result[i - 1].relevanceScore).toBeGreaterThanOrEqual(
          result[i].relevanceScore
        );
      }
    });

    it("accepts optional model parameter to filter compatibility", () => {
      const result = recommendTechniques(
        "Analyze this document with XML structure.",
        { model: "claude" }
      );
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
