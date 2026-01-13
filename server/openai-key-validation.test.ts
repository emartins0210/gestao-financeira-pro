import { describe, it, expect } from "vitest";

describe("OpenAI API Key Validation", () => {
  it("should validate OpenAI API key", async () => {
    const apiKey = process.env.OPENAI_API_KEY;
    
    expect(apiKey).toBeDefined();
    expect(apiKey).toMatch(/^sk-proj-/);
    
    // Test with a simple API call
    try {
      const response = await fetch("https://api.openai.com/v1/models", {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
        },
      });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
    } catch (error) {
      throw new Error(`OpenAI API validation failed: ${error}`);
    }
  });

  it("should translate a simple text with OpenAI", async () => {
    const apiKey = process.env.OPENAI_API_KEY;
    
    expect(apiKey).toBeDefined();
    
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: "Translate to English: 'Olá, mundo'",
            },
          ],
          max_tokens: 100,
        }),
      });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.choices).toBeDefined();
      expect(data.choices[0].message).toBeDefined();
      expect(data.choices[0].message.content).toBeDefined();
    } catch (error) {
      throw new Error(`OpenAI translation test failed: ${error}`);
    }
  });
});
