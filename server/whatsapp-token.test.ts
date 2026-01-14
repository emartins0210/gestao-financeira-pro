import { describe, it, expect } from "vitest";

/**
 * Teste para validar token do WhatsApp
 */
describe("WhatsApp Token Validation", () => {
  it("deve validar token do WhatsApp com sucesso", async () => {
    const token = process.env.WHATSAPP_ACCESS_TOKEN;
    
    expect(token).toBeDefined();
    expect(token).toBeTruthy();
    expect(token?.length).toBeGreaterThan(100);
    
    // Tentar fazer uma chamada simples à API do WhatsApp para validar o token
    try {
      const response = await fetch("https://graph.instagram.com/me?access_token=" + token);
      
      if (response.status === 200) {
        const data = await response.json();
        expect(data).toBeDefined();
        console.log("✅ Token do WhatsApp é válido!");
      } else if (response.status === 400 || response.status === 401) {
        // Token inválido ou expirado
        const error = await response.json();
        console.error("❌ Token inválido ou expirado:", error);
        throw new Error("Token do WhatsApp inválido ou expirado");
      }
    } catch (error) {
      console.error("Erro ao validar token:", error);
      throw error;
    }
  });
});
