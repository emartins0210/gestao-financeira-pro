import { describe, it, expect, beforeEach, vi } from "vitest";
import { whatsappAudioRouter } from "./whatsapp-audio-router";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { eq } from "drizzle-orm";

// Mock do contexto
const mockContext = {
  user: {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    userType: "pf" as const,
    role: "user" as const,
  },
};

describe("WhatsApp Audio Router", () => {
  describe("classifyTransaction", () => {
    it("deve classificar transação PF corretamente", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.classifyTransaction({
        description: "Gastei cinquenta reais no cinema pessoal",
      });

      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("confidence");
      expect(result).toHaveProperty("reason");
      expect(["pf", "pme"]).toContain(result.type);
    });

    it("deve classificar transação PME corretamente", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.classifyTransaction({
        description: "Recebi dois mil reais de consultoria da empresa",
      });

      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("confidence");
      expect(result).toHaveProperty("reason");
      expect(["pf", "pme"]).toContain(result.type);
    });

    it("deve ter confidence entre 0 e 1", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.classifyTransaction({
        description: "Comprei um notebook",
      });

      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });

  describe("extractTransactionInfo", () => {
    it("deve extrair informações de transação de receita", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.extractTransactionInfo({
        text: "Recebi 1000 reais de freelance",
      });

      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("description");
      expect(result).toHaveProperty("amount");
      expect(result).toHaveProperty("category");
      expect(result.amount).toBeGreaterThan(0);
    });

    it("deve extrair informações de transação de despesa", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.extractTransactionInfo({
        text: "Gastei 50 reais em alimentação",
      });

      expect(result).toHaveProperty("type");
      expect(result).toHaveProperty("description");
      expect(result).toHaveProperty("amount");
      expect(result).toHaveProperty("category");
      expect(result.amount).toBeGreaterThan(0);
    });

    it("deve retornar categoria válida", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.extractTransactionInfo({
        text: "Paguei 200 reais de conta de luz",
      });

      const validCategories = [
        "Alimentação",
        "Transporte",
        "Moradia",
        "Saúde",
        "Educação",
        "Entretenimento",
        "Compras",
        "Contas e Impostos",
        "Salário",
        "Freelance",
        "Investimentos",
        "Vendas",
        "Outros Recebimentos",
        "Outros",
      ];

      expect(validCategories).toContain(result.category);
    });
  });

  describe("saveTransaction", () => {
    it("deve salvar transação de receita", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.saveTransaction({
        type: "income",
        description: "Freelance de desenvolvimento",
        amount: 1500,
        category: "Freelance",
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.message).toContain("sucesso");
    });

    it("deve salvar transação de despesa", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.saveTransaction({
        type: "expense",
        description: "Compra no supermercado",
        amount: 250,
        category: "Alimentação",
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.message).toContain("sucesso");
    });

    it("deve salvar transação com data customizada", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const testDate = new Date("2024-01-15");

      const result = await caller.saveTransaction({
        type: "income",
        description: "Venda de produto",
        amount: 500,
        category: "Vendas",
        date: testDate,
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
    });

    it("deve usar data atual se não fornecida", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.saveTransaction({
        type: "expense",
        description: "Compra rápida",
        amount: 100,
        category: "Compras",
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
    });
  });

  describe("getWhatsAppResponse", () => {
    it("deve retornar resposta para receita de salário", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "income",
        amount: 3000,
        category: "Salário",
      });

      expect(result.message).toBeDefined();
      expect(result.message).toContain("R$");
      expect(result.message).toContain("3000");
    });

    it("deve retornar resposta para despesa de alimentação", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "expense",
        amount: 150,
        category: "Alimentação",
      });

      expect(result.message).toBeDefined();
      expect(result.message).toContain("R$");
      expect(result.message).toContain("150");
    });

    it("deve retornar resposta para despesa de transporte", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "expense",
        amount: 50,
        category: "Transporte",
      });

      expect(result.message).toBeDefined();
      expect(result.message).toContain("R$");
    });

    it("deve retornar resposta para receita de freelance", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "income",
        amount: 2000,
        category: "Freelance",
      });

      expect(result.message).toBeDefined();
      expect(result.message).toContain("R$");
      expect(result.message).toContain("2000");
    });

    it("deve retornar resposta para transferência", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "transfer",
        amount: 500,
        category: "Transferência",
      });

      expect(result.message).toBeDefined();
      expect(result.message).toContain("R$");
      expect(result.message).toContain("500");
    });

    it("deve incluir emoji nas respostas", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "income",
        amount: 1000,
        category: "Salário",
      });

      expect(result.message).toMatch(/[💰✅💸🎯📈🍔🚗🏠💊📚🎬🛍️📋]/);
    });

    it("deve formatar valores monetários corretamente", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.getWhatsAppResponse({
        transactionType: "expense",
        amount: 123.45,
        category: "Compras",
      });

      expect(result.message).toContain("123.45");
    });
  });

  describe("processAudio", () => {
    it("deve processar áudio e retornar transação", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.processAudio({
        audioUrl: "https://example.com/audio.mp3",
        phoneNumber: "+5511999999999",
      });

      expect(result.success).toBe(true);
      expect(result.transactionId).toBeDefined();
      expect(result.classification).toMatch(/pf|pme/);
      expect(result.amount).toBeGreaterThan(0);
      expect(result.description).toBeDefined();
      expect(result.message).toBeDefined();
    });

    it("deve incluir classificação na resposta", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.processAudio({
        audioUrl: "https://example.com/audio.mp3",
        phoneNumber: "+5511999999999",
      });

      expect(["pf", "pme"]).toContain(result.classification);
    });

    it("deve formatar mensagem com emojis", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      const result = await caller.processAudio({
        audioUrl: "https://example.com/audio.mp3",
        phoneNumber: "+5511999999999",
      });

      expect(result.message).toMatch(/✅|💰|📝|🏷️/);
    });
  });

  describe("Integração de fluxo completo", () => {
    it("deve processar fluxo completo: áudio -> classificação -> extração -> salvamento", async () => {
      const caller = whatsappAudioRouter.createCaller(mockContext);

      // 1. Processar áudio
      const audioResult = await caller.processAudio({
        audioUrl: "https://example.com/audio.mp3",
        phoneNumber: "+5511999999999",
      });

      expect(audioResult.success).toBe(true);
      expect(audioResult.transactionId).toBeDefined();

      // 2. Classificar manualmente
      const classificationResult = await caller.classifyTransaction({
        description: audioResult.description,
      });

      expect(classificationResult.type).toMatch(/pf|pme/);

      // 3. Extrair informações
      const extractResult = await caller.extractTransactionInfo({
        text: audioResult.description,
      });

      expect(extractResult.amount).toBeGreaterThan(0);
      expect(extractResult.category).toBeDefined();

      // 4. Obter resposta
      const responseResult = await caller.getWhatsAppResponse({
        transactionType: extractResult.type,
        amount: extractResult.amount,
        category: extractResult.category,
      });

      expect(responseResult.message).toBeDefined();
    });
  });
});
