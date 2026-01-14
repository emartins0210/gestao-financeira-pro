import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { db } from "./db";
import { financialGoals, goalProgress } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const goalsRouter = router({
  getGoals: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.financialGoals.findMany({
      where: eq(financialGoals.userId, ctx.user.id),
    });
  }),

  createGoal: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        type: z.enum(["savings", "debt_reduction", "income_increase", "expense_reduction", "investment"]),
        targetAmount: z.number().positive(),
        targetDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.insert(financialGoals).values({
        userId: ctx.user.id,
        name: input.name,
        type: input.type,
        targetAmount: input.targetAmount.toString(),
        startDate: new Date(),
        targetDate: input.targetDate,
        status: "active",
      });
    }),

  updateGoalProgress: protectedProcedure
    .input(
      z.object({
        goalId: z.number(),
        newAmount: z.number().nonnegative(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const goal = await db.query.financialGoals.findFirst({
        where: and(
          eq(financialGoals.id, input.goalId),
          eq(financialGoals.userId, ctx.user.id)
        ),
      });

      if (!goal) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meta não encontrada" });
      }

      const previousAmount = Number(goal.currentAmount);
      const changeAmount = input.newAmount - previousAmount;

      await db.insert(goalProgress).values({
        goalId: input.goalId,
        userId: ctx.user.id,
        previousAmount: previousAmount.toString(),
        newAmount: input.newAmount.toString(),
        changeAmount: changeAmount.toString(),
      });

      const newStatus = input.newAmount >= Number(goal.targetAmount) ? "completed" : "active";

      return await db
        .update(financialGoals)
        .set({
          currentAmount: input.newAmount.toString(),
          status: newStatus,
        })
        .where(eq(financialGoals.id, input.goalId));
    }),

  getGoalsStats: protectedProcedure.query(async ({ ctx }) => {
    const goals = await db.query.financialGoals.findMany({
      where: eq(financialGoals.userId, ctx.user.id),
    });

    const totalGoals = goals.length;
    const completedGoals = goals.filter((g) => g.status === "completed").length;
    const totalTargetAmount = goals.reduce((sum, g) => sum + Number(g.targetAmount), 0);
    const totalCurrentAmount = goals.reduce((sum, g) => sum + Number(g.currentAmount), 0);
    const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;

    return {
      totalGoals,
      completedGoals,
      totalTargetAmount,
      totalCurrentAmount,
      overallProgress,
    };
  }),

  deleteGoal: protectedProcedure
    .input(z.object({ goalId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const goal = await db.query.financialGoals.findFirst({
        where: and(
          eq(financialGoals.id, input.goalId),
          eq(financialGoals.userId, ctx.user.id)
        ),
      });

      if (!goal) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Meta não encontrada" });
      }

      await db.delete(goalProgress).where(eq(goalProgress.goalId, input.goalId));
      return await db.delete(financialGoals).where(eq(financialGoals.id, input.goalId));
    }),
});
