import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { costCenters, costCenterTransactions } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const costCentersRouter = router({
  // Criar novo centro de custos
  createCostCenter: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        department: z.string(),
        budget: z.number().positive(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const result = await db
        .insert(costCenters)
        .values({
          companyId: ctx.user.companyId || 1,
          name: input.name,
          description: input.description,
          department: input.department,
          budget: input.budget.toString(),
          spent: "0",
          isActive: true,
          createdAt: new Date(),
        })
        .$returningId();

      return result;
    }),

  // Listar centros de custos
  getCostCenters: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const centers = await db
      .select()
      .from(costCenters)
      .where(
        and(
          eq(costCenters.companyId, ctx.user.companyId || 1),
          eq(costCenters.isActive, true)
        )
      );

    return centers.map((c) => ({
      ...c,
      budget: parseFloat(c.budget),
      spent: parseFloat(c.spent),
    }));
  }),

  // Atualizar centro de custos
  updateCostCenter: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        budget: z.number().optional(),
        spent: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const updates: Record<string, any> = {};
      if (input.name) updates.name = input.name;
      if (input.budget !== undefined) updates.budget = input.budget.toString();
      if (input.spent !== undefined) updates.spent = input.spent.toString();
      updates.updatedAt = new Date();

      await db
        .update(costCenters)
        .set(updates)
        .where(
          and(
            eq(costCenters.id, input.id),
            eq(costCenters.companyId, ctx.user.companyId || 1)
          )
        );

      return { success: true };
    }),

  // Deletar centro de custos
  deleteCostCenter: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      await db
        .update(costCenters)
        .set({ isActive: false, updatedAt: new Date() })
        .where(
          and(
            eq(costCenters.id, input.id),
            eq(costCenters.companyId, ctx.user.companyId || 1)
          )
        );

      return { success: true };
    }),

  // Alocar despesa a um centro de custos
  allocateExpense: protectedProcedure
    .input(
      z.object({
        costCenterId: z.number(),
        amount: z.number().positive(),
        description: z.string(),
        category: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      // Criar transação de alocação
      await db.insert(costCenterTransactions).values({
        costCenterId: input.costCenterId,
        amount: input.amount.toString(),
        description: input.description,
        category: input.category,
        type: "allocation",
        createdAt: new Date(),
      });

      // Atualizar saldo do centro de custos
      const center = await db
        .select()
        .from(costCenters)
        .where(eq(costCenters.id, input.costCenterId))
        .then((rows) => rows[0]);

      if (center) {
        const newSpent =
          parseFloat(center.spent) + input.amount;
        await db
          .update(costCenters)
          .set({
            spent: newSpent.toString(),
            updatedAt: new Date(),
          })
          .where(eq(costCenters.id, input.costCenterId));
      }

      return { success: true };
    }),

  // Obter análise de rentabilidade
  getRentabilityAnalysis: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    const centers = await db
      .select()
      .from(costCenters)
      .where(
        and(
          eq(costCenters.companyId, ctx.user.companyId || 1),
          eq(costCenters.isActive, true)
        )
      );

    return centers.map((c) => {
      const budget = parseFloat(c.budget);
      const spent = parseFloat(c.spent);
      const remaining = budget - spent;
      const utilization = (spent / budget) * 100;

      return {
        id: c.id,
        name: c.name,
        department: c.department,
        budget,
        spent,
        remaining,
        utilization: utilization.toFixed(2),
        status:
          utilization > 100
            ? "exceeded"
            : utilization > 80
              ? "warning"
              : "ok",
      };
    });
  }),

  // Obter transações de um centro de custos
  getCostCenterTransactions: protectedProcedure
    .input(z.object({ costCenterId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const transactions = await db
        .select()
        .from(costCenterTransactions)
        .where(eq(costCenterTransactions.costCenterId, input.costCenterId));

      return transactions.map((t) => ({
        ...t,
        amount: parseFloat(t.amount),
      }));
    }),
});
