import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { accountsPayable } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const accountsPayableRouter = router({
  createPayable: protectedProcedure
    .input(
      z.object({
        companyId: z.number(),
        description: z.string().min(1, "Descrição é obrigatória"),
        amount: z.number().positive("Valor deve ser positivo"),
        dueDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(accountsPayable).values({
        companyId: input.companyId,
        description: input.description,
        amount: input.amount,
        dueDate: input.dueDate,
        isPaid: false,
      });

      return { id: 1, message: "Conta a pagar criada com sucesso" };
    }),

  getPayables: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const result = await db.select().from(accountsPayable).where(eq(accountsPayable.companyId, input.companyId));
      return result || [];
    }),

  updatePayable: protectedProcedure
    .input(z.object({ id: z.number(), description: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db.update(accountsPayable).set({
        ...updateData,
        updatedAt: new Date(),
      }).where(eq(accountsPayable.id, id));

      return { message: "Conta a pagar atualizada com sucesso" };
    }),

  deletePayable: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(accountsPayable).where(eq(accountsPayable.id, input.id));

      return { message: "Conta a pagar removida com sucesso" };
    }),

  markAsPaid: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.update(accountsPayable).set({
        isPaid: true,
        paidAt: new Date(),
        updatedAt: new Date(),
      }).where(eq(accountsPayable.id, input.id));

      return { message: "Conta marcada como paga" };
    }),

  getPayableStats: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { totalPayables: 0, pendingPayables: 0, totalAmount: 0 };

      const result = await db.select().from(accountsPayable).where(eq(accountsPayable.companyId, input.companyId));

      const totalPayables = result?.length || 0;
      const pendingPayables = result?.filter((p: any) => !p.isPaid).length || 0;
      const totalAmount = result?.reduce((sum: number, p: any) => sum + Number(p.amount), 0) || 0;

      return { totalPayables, pendingPayables, totalAmount };
    }),
});
