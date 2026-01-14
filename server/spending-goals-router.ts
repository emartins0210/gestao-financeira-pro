import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import {
  getSpendingGoals,
  createSpendingGoal,
  updateSpendingGoalSpent,
  getSpendingAlerts,
  createSpendingAlert,
  checkSpendingLimits,
} from "./db";

export const spendingGoalsRouter = router({
  getMonthlyGoals: protectedProcedure.query(async ({ ctx }) => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    try {
      const goals = await getSpendingGoals(ctx.user.id, month, year);
      
      return goals.map((goal: any) => ({
        ...goal,
        percentageUsed: Math.round(
          (Number(goal.currentSpent) / Number(goal.monthlyLimit)) * 100
        ),
        remainingBudget: Number(goal.monthlyLimit) - Number(goal.currentSpent),
        status: Number(goal.currentSpent) >= Number(goal.monthlyLimit) 
          ? "exceeded" 
          : Number(goal.currentSpent) / Number(goal.monthlyLimit) >= (goal.alertThreshold / 100)
          ? "warning"
          : "ok",
      }));
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao buscar metas de gasto",
      });
    }
  }),

  createGoal: protectedProcedure
    .input(
      z.object({
        category: z.string().min(1),
        monthlyLimit: z.number().positive(),
        alertThreshold: z.number().min(1).max(100).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const today = new Date();
      const month = today.getMonth() + 1;
      const year = today.getFullYear();

      try {
        const result = await createSpendingGoal({
          userId: ctx.user.id,
          category: input.category,
          monthlyLimit: input.monthlyLimit,
          currentMonth: month,
          currentYear: year,
          alertThreshold: input.alertThreshold || 80,
        });

        return { success: true };
      } catch (error) {
        console.error("Error creating spending goal:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao criar meta de gasto",
        });
      }
    }),

  updateSpent: protectedProcedure
    .input(
      z.object({
        goalId: z.number(),
        amount: z.number().positive(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        await updateSpendingGoalSpent(input.goalId, input.amount);
        const alerts = await checkSpendingLimits(ctx.user.id);
        
        return { 
          success: true, 
          alerts: alerts.length > 0 ? alerts : null 
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao atualizar gasto",
        });
      }
    }),

  getAlerts: protectedProcedure.query(async ({ ctx }) => {
    try {
      const alerts = await getSpendingAlerts(ctx.user.id);
      return alerts.map((alert: any) => ({
        ...alert,
        severity: alert.alertType === "critical" ? "high" : "medium",
      }));
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao buscar alertas",
      });
    }
  }),

  checkLimits: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const alerts = await checkSpendingLimits(ctx.user.id);

      for (const alert of alerts) {
        const percentageUsed = (Number(alert.goal.currentSpent) / Number(alert.goal.monthlyLimit)) * 100;
        
        await createSpendingAlert({
          userId: ctx.user.id,
          goalId: alert.goal.id,
          category: alert.goal.category,
          percentageReached: Math.round(percentageUsed),
          currentSpent: alert.goal.currentSpent,
          monthlyLimit: alert.goal.monthlyLimit,
          alertType: alert.type,
          sentVia: "email",
        });
      }

      return { 
        success: true, 
        alertsSent: alerts.length 
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao verificar limites",
      });
    }
  }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    try {
      const goals = await getSpendingGoals(ctx.user.id, month, year);

      const totalBudget = goals.reduce((sum: number, g: any) => sum + Number(g.monthlyLimit), 0);
      const totalSpent = goals.reduce((sum: number, g: any) => sum + Number(g.currentSpent), 0);
      const percentageUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

      const categoriesStatus = goals.map((goal: any) => ({
        category: goal.category,
        limit: Number(goal.monthlyLimit),
        spent: Number(goal.currentSpent),
        percentage: Math.round((Number(goal.currentSpent) / Number(goal.monthlyLimit)) * 100),
        status: Number(goal.currentSpent) >= Number(goal.monthlyLimit) 
          ? "exceeded" 
          : Number(goal.currentSpent) / Number(goal.monthlyLimit) >= (goal.alertThreshold / 100)
          ? "warning"
          : "ok",
      }));

      return {
        totalBudget,
        totalSpent,
        remainingBudget: totalBudget - totalSpent,
        percentageUsed: Math.round(percentageUsed),
        categoriesCount: goals.length,
        categories: categoriesStatus,
      };
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Erro ao buscar estatísticas",
      });
    }
  }),
});
