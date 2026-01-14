import { describe, it, expect } from "vitest";
import { invokeLLM } from "./_core/llm";

describe("OpenAI API Key Validation", () => {
  it("should validate OpenAI API key by making a test translation", async () => {
    const testText = "Hello, World!";

    try {
      const response = await invokeLLM({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: `Translate this to Portuguese: "${testText}". Return only the translation.`,
          },
        ],
      });

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.content[0].type).toBe("text");

      const translatedText = response.content[0].type === "text" ? response.content[0].text : "";
      expect(translatedText.length).toBeGreaterThan(0);

      console.log("✅ OpenAI API Key is valid!");
      console.log(`Translation: "${testText}" → "${translatedText}"`);
    } catch (error) {
      console.error("❌ OpenAI API Key validation failed:", error);
      throw new Error("Invalid OpenAI API Key or API error");
    }
  });
});
