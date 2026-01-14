import { describe, it, expect } from "vitest";
import { notificationsRouter } from "./notifications-router";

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

describe("Notifications Router", () => {
  describe("sendSpendingAlert", () => {
    it("deve enviar alerta de gasto com 75% do limite", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSpendingAlert({
        goalId: 1,
        currentAmount: 750,
        limit: 1000,
        percentage: 75,
      });

      expect(result.success).toBe(true);
      expect(result.notification).toBeDefined();
      expect(result.notification.type).toBe("spending_alert");
      expect(result.notification.title).toContain("Alerta");
      expect(result.notification.message).toContain("75%");
    });

    it("deve marcar como crítico quando atinge 90%", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSpendingAlert({
        goalId: 1,
        currentAmount: 900,
        limit: 1000,
        percentage: 90,
      });

      expect(result.notification.requiresInteraction).toBe(true);
    });

    it("deve incluir valores formatados na mensagem", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSpendingAlert({
        goalId: 1,
        currentAmount: 500.50,
        limit: 1000,
        percentage: 50,
      });

      expect(result.notification.message).toContain("500.50");
      expect(result.notification.message).toContain("1000.00");
    });
  });

  describe("sendGoalAchieved", () => {
    it("deve enviar notificação de meta atingida", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendGoalAchieved({
        goalName: "Economizar para Férias",
        targetAmount: 5000,
        achievedAmount: 5000,
        category: "Poupança",
      });

      expect(result.success).toBe(true);
      expect(result.notification.type).toBe("goal_achieved");
      expect(result.notification.title).toContain("Meta Atingida");
      expect(result.notification.message).toContain("Economizar para Férias");
    });

    it("deve incluir emoji de celebração", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendGoalAchieved({
        goalName: "Meta",
        targetAmount: 1000,
        achievedAmount: 1000,
        category: "Poupança",
      });

      expect(result.notification.title).toContain("🎉");
    });

    it("deve marcar como interativo", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendGoalAchieved({
        goalName: "Meta",
        targetAmount: 1000,
        achievedAmount: 1000,
        category: "Poupança",
      });

      expect(result.notification.requiresInteraction).toBe(true);
    });
  });

  describe("sendFinancialRecommendation", () => {
    it("deve enviar recomendação de gastos altos", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendFinancialRecommendation({
        type: "high_spending",
        title: "Gastos Elevados",
        message: "Seus gastos estão acima da média",
      });

      expect(result.success).toBe(true);
      expect(result.notification.type).toBe("financial_recommendation");
      expect(result.notification.icon).toBe("📊");
    });

    it("deve enviar recomendação de economia baixa", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendFinancialRecommendation({
        type: "low_savings",
        title: "Economia Baixa",
        message: "Tente economizar mais",
      });

      expect(result.notification.icon).toBe("💡");
    });

    it("deve enviar recomendação de oportunidade de investimento", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendFinancialRecommendation({
        type: "investment_opportunity",
        title: "Investimento",
        message: "Você tem recursos disponíveis",
      });

      expect(result.notification.icon).toBe("📈");
    });

    it("deve enviar recomendação de redução de dívidas", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendFinancialRecommendation({
        type: "debt_reduction",
        title: "Redução de Dívidas",
        message: "Priorize o pagamento",
      });

      expect(result.notification.icon).toBe("🎯");
    });
  });

  describe("sendBudgetExceeded", () => {
    it("deve enviar alerta de orçamento excedido", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendBudgetExceeded({
        category: "Alimentação",
        budget: 500,
        spent: 650,
        excess: 150,
      });

      expect(result.success).toBe(true);
      expect(result.notification.type).toBe("budget_exceeded");
      expect(result.notification.title).toContain("Orçamento Excedido");
      expect(result.notification.message).toContain("150.00");
    });

    it("deve incluir informações de categoria", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendBudgetExceeded({
        category: "Transporte",
        budget: 300,
        spent: 400,
        excess: 100,
      });

      expect(result.notification.message).toContain("Transporte");
    });

    it("deve marcar como crítico", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendBudgetExceeded({
        category: "Saúde",
        budget: 200,
        spent: 300,
        excess: 100,
      });

      expect(result.notification.requiresInteraction).toBe(true);
    });
  });

  describe("sendSavingsMilestone", () => {
    it("deve enviar notificação de marco de economia", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSavingsMilestone({
        milestone: 10000,
        current: 5000,
        percentage: 50,
      });

      expect(result.success).toBe(true);
      expect(result.notification.type).toBe("savings_milestone");
      expect(result.notification.message).toContain("5000.00");
    });

    it("deve incluir progresso em porcentagem", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSavingsMilestone({
        milestone: 10000,
        current: 7500,
        percentage: 75,
      });

      expect(result.notification.message).toContain("75%");
    });

    it("deve marcar como interativo", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.sendSavingsMilestone({
        milestone: 10000,
        current: 5000,
        percentage: 50,
      });

      expect(result.notification.requiresInteraction).toBe(true);
    });
  });

  describe("generateRecommendations", () => {
    it("deve gerar recomendações com sucesso", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.generateRecommendations();

      expect(result.success).toBe(true);
      expect(result.recommendations).toBeDefined();
      expect(Array.isArray(result.recommendations)).toBe(true);
      expect(result.analysis).toBeDefined();
    });

    it("deve incluir análise financeira", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.generateRecommendations();

      expect(result.analysis).toHaveProperty("totalIncome");
      expect(result.analysis).toHaveProperty("totalExpenses");
      expect(result.analysis).toHaveProperty("savings");
      expect(result.analysis).toHaveProperty("expenseRatio");
      expect(result.analysis).toHaveProperty("savingsRatio");
    });
  });

  describe("checkSpendingAlerts", () => {
    it("deve verificar alertas de gasto", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.checkSpendingAlerts();

      expect(result.success).toBe(true);
      expect(result.alerts).toBeDefined();
      expect(Array.isArray(result.alerts)).toBe(true);
      expect(result.totalAlerts).toBe(result.alerts.length);
    });

    it("deve retornar alertas com informações completas", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.checkSpendingAlerts();

      if (result.alerts.length > 0) {
        const alert = result.alerts[0];
        expect(alert).toHaveProperty("goalId");
        expect(alert).toHaveProperty("category");
        expect(alert).toHaveProperty("spent");
        expect(alert).toHaveProperty("limit");
        expect(alert).toHaveProperty("percentage");
        expect(alert).toHaveProperty("shouldAlert");
      }
    });
  });

  describe("updateNotificationPreferences", () => {
    it("deve atualizar preferências de notificação", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.updateNotificationPreferences({
        enableSpendingAlerts: true,
        enableGoalNotifications: true,
        enableRecommendations: false,
      });

      expect(result.success).toBe(true);
      expect(result.preferences).toBeDefined();
      expect(result.preferences.enableSpendingAlerts).toBe(true);
      expect(result.preferences.enableRecommendations).toBe(false);
    });

    it("deve usar valores padrão se não fornecidos", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.updateNotificationPreferences({});

      expect(result.preferences.enableSpendingAlerts).toBe(true);
      expect(result.preferences.enableGoalNotifications).toBe(true);
      expect(result.preferences.alertThreshold).toBe(80);
    });

    it("deve validar limiar de alerta", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.updateNotificationPreferences({
        alertThreshold: 90,
      });

      expect(result.preferences.alertThreshold).toBe(90);
    });

    it("deve incluir timestamp de atualização", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      const result = await caller.updateNotificationPreferences({});

      expect(result.preferences.updatedAt).toBeDefined();
      expect(result.preferences.updatedAt instanceof Date).toBe(true);
    });
  });

  describe("Integração de notificações", () => {
    it("deve gerar fluxo completo de notificações", async () => {
      const caller = notificationsRouter.createCaller(mockContext);

      // 1. Verificar alertas
      const alerts = await caller.checkSpendingAlerts();
      expect(alerts.success).toBe(true);

      // 2. Gerar recomendações
      const recommendations = await caller.generateRecommendations();
      expect(recommendations.success).toBe(true);

      // 3. Atualizar preferências
      const preferences = await caller.updateNotificationPreferences({
        enableSpendingAlerts: true,
      });
      expect(preferences.success).toBe(true);
    });
  });
});
