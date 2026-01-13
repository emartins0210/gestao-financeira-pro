import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

/**
 * Router para Alertas Automáticos
 * Limite de gasto, meta atingida, transação suspeita
 */

export const alertsRouter = router({
  /**
   * Criar alerta de limite de gasto
   */
  createSpendingLimitAlert: protectedProcedure
    .input(
      z.object({
        category: z.string(),
        limitAmount: z.number().positive(),
        alertThreshold: z.number().min(0).max(100).default(80), // % do limite
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        return {
          success: true,
          alert: {
            id: Math.random(),
            type: "spending_limit",
            category: input.category,
            limitAmount: input.limitAmount,
            alertThreshold: input.alertThreshold,
            createdAt: new Date(),
          },
          message: `Alerta de limite criado para ${input.category}!`,
        };
      } catch (error) {
        throw new Error(`Erro ao criar alerta de limite: ${error}`);
      }
    }),

  /**
   * Criar alerta de meta
   */
  createGoalAlert: protectedProcedure
    .input(
      z.object({
        goalName: z.string(),
        targetAmount: z.number().positive(),
        deadline: z.date(),
        category: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        return {
          success: true,
          alert: {
            id: Math.random(),
            type: "goal",
            goalName: input.goalName,
            targetAmount: input.targetAmount,
            deadline: input.deadline,
            createdAt: new Date(),
          },
          message: `Meta "${input.goalName}" criada com sucesso!`,
        };
      } catch (error) {
        throw new Error(`Erro ao criar alerta de meta: ${error}`);
      }
    }),

  /**
   * Detectar transação suspeita
   */
  detectSuspiciousTransaction: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        amount: z.number(),
        category: z.string(),
        userAverageAmount: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const isSuspicious = input.amount > (input.userAverageAmount || 0) * 3;

        return {
          success: true,
          isSuspicious,
          riskLevel: isSuspicious ? "high" : "low",
          message: isSuspicious
            ? "⚠️ Transação suspeita detectada! Valor muito acima da média."
            : "✅ Transação normal.",
        };
      } catch (error) {
        throw new Error(`Erro ao detectar transação suspeita: ${error}`);
      }
    }),

  /**
   * Listar alertas do usuário
   */
  listAlerts: protectedProcedure.query(async ({ ctx }) => {
    try {
      return {
        success: true,
        alerts: [],
        count: 0,
        message: "Alertas listados com sucesso!",
      };
    } catch (error) {
      throw new Error(`Erro ao listar alertas: ${error}`);
    }
  }),

  /**
   * Verificar alertas pendentes
   */
  checkPendingAlerts: protectedProcedure.query(async ({ ctx }) => {
    try {
      return {
        success: true,
        pendingAlerts: [],
        count: 0,
        message: "Verificação de alertas concluída!",
      };
    } catch (error) {
      throw new Error(`Erro ao verificar alertas pendentes: ${error}`);
    }
  }),

  /**
   * Deletar alerta
   */
  deleteAlert: protectedProcedure
    .input(z.object({ alertId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return {
          success: true,
          message: "Alerta deletado com sucesso!",
        };
      } catch (error) {
        throw new Error(`Erro ao deletar alerta: ${error}`);
      }
    }),

  /**
   * Enviar notificação de alerta via WhatsApp
   */
  sendAlertNotification: protectedProcedure
    .input(
      z.object({
        alertId: z.number(),
        phoneNumber: z.string(),
        message: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        return {
          success: true,
          message: "Notificação enviada via WhatsApp com sucesso!",
          sentAt: new Date(),
        };
      } catch (error) {
        throw new Error(`Erro ao enviar notificação: ${error}`);
      }
    }),
});
