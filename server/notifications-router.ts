import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { db } from "./db";
import { transactions, spendingGoals, users } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

// Tipos de notificações
export type NotificationType = 
  | "spending_alert" 
  | "goal_achieved" 
  | "financial_recommendation" 
  | "budget_exceeded" 
  | "savings_milestone";

interface NotificationPayload {
  type: NotificationType;
  title: string;
  message: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requiresInteraction?: boolean;
}

// Router para notificações push
export const notificationsRouter = router({
  // Enviar notificação de alerta de gasto
  sendSpendingAlert: protectedProcedure
    .input(
      z.object({
        goalId: z.number(),
        currentAmount: z.number(),
        limit: z.number(),
        percentage: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const payload: NotificationPayload = {
          type: "spending_alert",
          title: "⚠️ Alerta de Gasto",
          message: `Você atingiu ${input.percentage}% do seu limite de gasto. R$ ${input.currentAmount.toFixed(2)} de R$ ${input.limit.toFixed(2)}`,
          icon: "💰",
          tag: `spending-${input.goalId}`,
          requiresInteraction: input.percentage >= 90,
        };

        // Aqui você integraria com um serviço de push notifications
        // Por enquanto, simulamos o envio
        console.log(`[Push Notification] Enviando para usuário ${ctx.user.id}:`, payload);

        return {
          success: true,
          notification: payload,
          message: "Notificação de alerta enviada com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar notificação",
        });
      }
    }),

  // Enviar notificação de meta atingida
  sendGoalAchieved: protectedProcedure
    .input(
      z.object({
        goalName: z.string(),
        targetAmount: z.number(),
        achievedAmount: z.number(),
        category: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const payload: NotificationPayload = {
          type: "goal_achieved",
          title: "🎉 Meta Atingida!",
          message: `Parabéns! Você atingiu a meta "${input.goalName}" com R$ ${input.achievedAmount.toFixed(2)} em ${input.category}`,
          icon: "🏆",
          badge: "1",
          tag: `goal-achieved-${Date.now()}`,
          requiresInteraction: true,
        };

        console.log(`[Push Notification] Meta atingida para usuário ${ctx.user.id}:`, payload);

        return {
          success: true,
          notification: payload,
          message: "Notificação de meta atingida enviada com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar notificação",
        });
      }
    }),

  // Enviar recomendação financeira
  sendFinancialRecommendation: protectedProcedure
    .input(
      z.object({
        type: z.enum([
          "high_spending",
          "low_savings",
          "budget_optimization",
          "investment_opportunity",
          "debt_reduction",
        ]),
        title: z.string(),
        message: z.string(),
        action: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const icons: Record<string, string> = {
          high_spending: "📊",
          low_savings: "💡",
          budget_optimization: "✂️",
          investment_opportunity: "📈",
          debt_reduction: "🎯",
        };

        const payload: NotificationPayload = {
          type: "financial_recommendation",
          title: `💡 ${input.title}`,
          message: input.message,
          icon: icons[input.type],
          tag: `recommendation-${input.type}`,
          requiresInteraction: false,
        };

        console.log(`[Push Notification] Recomendação para usuário ${ctx.user.id}:`, payload);

        return {
          success: true,
          notification: payload,
          message: "Recomendação financeira enviada com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar recomendação",
        });
      }
    }),

  // Enviar notificação de orçamento excedido
  sendBudgetExceeded: protectedProcedure
    .input(
      z.object({
        category: z.string(),
        budget: z.number(),
        spent: z.number(),
        excess: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const payload: NotificationPayload = {
          type: "budget_exceeded",
          title: "🚨 Orçamento Excedido",
          message: `Sua categoria "${input.category}" excedeu o orçamento em R$ ${input.excess.toFixed(2)}. Gasto: R$ ${input.spent.toFixed(2)} de R$ ${input.budget.toFixed(2)}`,
          icon: "🚨",
          badge: "1",
          tag: `budget-exceeded-${input.category}`,
          requiresInteraction: true,
        };

        console.log(`[Push Notification] Orçamento excedido para usuário ${ctx.user.id}:`, payload);

        return {
          success: true,
          notification: payload,
          message: "Notificação de orçamento excedido enviada com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar notificação",
        });
      }
    }),

  // Enviar notificação de marco de economia
  sendSavingsMilestone: protectedProcedure
    .input(
      z.object({
        milestone: z.number(),
        current: z.number(),
        percentage: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const payload: NotificationPayload = {
          type: "savings_milestone",
          title: "💰 Marco de Economia Atingido!",
          message: `Você atingiu R$ ${input.current.toFixed(2)} em economia! Você está ${input.percentage}% do caminho para R$ ${input.milestone.toFixed(2)}`,
          icon: "🎊",
          badge: "1",
          tag: `savings-milestone-${input.milestone}`,
          requiresInteraction: true,
        };

        console.log(`[Push Notification] Marco de economia para usuário ${ctx.user.id}:`, payload);

        return {
          success: true,
          notification: payload,
          message: "Notificação de marco de economia enviada com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar notificação",
        });
      }
    }),

  // Gerar recomendações automáticas baseadas em análise
  generateRecommendations: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const userTransactions = await db.query.transactions.findMany({
        where: eq(transactions.userId, ctx.user.id),
      });

      const recommendations = [];

      // Análise 1: Gastos altos
      const totalExpenses = userTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const totalIncome = userTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expenseRatio = totalIncome > 0 ? (totalExpenses / totalIncome) * 100 : 0;

      if (expenseRatio > 80) {
        recommendations.push({
          type: "high_spending",
          title: "Gastos Elevados Detectados",
          message: `Seus gastos representam ${expenseRatio.toFixed(1)}% da sua renda. Considere revisar suas despesas.`,
        });
      }

      // Análise 2: Economia baixa
      const savings = totalIncome - totalExpenses;
      const savingsRatio = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

      if (savingsRatio < 10 && savingsRatio > 0) {
        recommendations.push({
          type: "low_savings",
          title: "Economia Baixa",
          message: `Você está economizando apenas ${savingsRatio.toFixed(1)}% da sua renda. Tente aumentar para 20%.`,
        });
      }

      // Análise 3: Oportunidade de investimento
      if (savings > 1000) {
        recommendations.push({
          type: "investment_opportunity",
          title: "Oportunidade de Investimento",
          message: `Você tem R$ ${savings.toFixed(2)} disponível. Considere investir em um fundo de renda fixa.`,
        });
      }

      // Análise 4: Redução de dívidas
      if (totalExpenses > totalIncome) {
        recommendations.push({
          type: "debt_reduction",
          title: "Foco em Redução de Dívidas",
          message: `Suas despesas excedem sua renda. Priorize o pagamento de dívidas.`,
        });
      }

      return {
        success: true,
        recommendations,
        analysis: {
          totalIncome,
          totalExpenses,
          savings,
          expenseRatio: expenseRatio.toFixed(1),
          savingsRatio: savingsRatio.toFixed(1),
        },
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao gerar recomendações",
      });
    }
  }),

  // Verificar se deve enviar alerta de gasto
  checkSpendingAlerts: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const goals = await db.query.spendingGoals.findMany({
        where: eq(spendingGoals.userId, ctx.user.id),
      });

      const alerts = [];

      for (const goal of goals) {
        // Calcular gastos do mês atual
        const now = new Date();
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        const monthTransactions = await db.query.transactions.findMany({
          where: and(
            eq(transactions.userId, ctx.user.id),
            eq(transactions.category, goal.category || ""),
            gte(transactions.date, firstDay),
            lte(transactions.date, lastDay)
          ),
        });

        const spent = monthTransactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + Number(t.amount), 0);

        const limit = Number(goal.limit);
        const percentage = (spent / limit) * 100;

        // Enviar alerta se atingiu 75%, 90% ou excedeu
        if (percentage >= 75) {
          alerts.push({
            goalId: goal.id,
            category: goal.category,
            spent,
            limit,
            percentage: Math.round(percentage),
            shouldAlert: true,
          });
        }
      }

      return {
        success: true,
        alerts,
        totalAlerts: alerts.length,
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao verificar alertas de gasto",
      });
    }
  }),

  // Registrar preferências de notificação
  updateNotificationPreferences: protectedProcedure
    .input(
      z.object({
        enableSpendingAlerts: z.boolean().optional(),
        enableGoalNotifications: z.boolean().optional(),
        enableRecommendations: z.boolean().optional(),
        enableBudgetAlerts: z.boolean().optional(),
        enableMilestoneNotifications: z.boolean().optional(),
        alertThreshold: z.number().min(0).max(100).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Aqui você salvaria as preferências no banco de dados
        // Por enquanto, retornamos as preferências atualizadas
        const preferences = {
          userId: ctx.user.id,
          enableSpendingAlerts: input.enableSpendingAlerts ?? true,
          enableGoalNotifications: input.enableGoalNotifications ?? true,
          enableRecommendations: input.enableRecommendations ?? true,
          enableBudgetAlerts: input.enableBudgetAlerts ?? true,
          enableMilestoneNotifications: input.enableMilestoneNotifications ?? true,
          alertThreshold: input.alertThreshold ?? 80,
          updatedAt: new Date(),
        };

        console.log(`[Preferences] Atualizadas para usuário ${ctx.user.id}:`, preferences);

        return {
          success: true,
          preferences,
          message: "Preferências de notificação atualizadas com sucesso",
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao atualizar preferências",
        });
      }
    }),
});
