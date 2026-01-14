import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { accountsReceivable } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const accountsReceivableRouter = router({
  createReceivable: protectedProcedure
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

      const result = await db.insert(accountsReceivable).values({
        companyId: input.companyId,
        description: input.description,
        amount: input.amount,
        dueDate: input.dueDate,
        isReceived: false,
      });

      return { id: 1, message: "Conta a receber criada com sucesso" };
    }),

  getReceivables: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const result = await db.select().from(accountsReceivable).where(eq(accountsReceivable.companyId, input.companyId));
      return result || [];
    }),

  updateReceivable: protectedProcedure
    .input(z.object({ id: z.number(), description: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db.update(accountsReceivable).set({
        ...updateData,
        updatedAt: new Date(),
      }).where(eq(accountsReceivable.id, id));

      return { message: "Conta a receber atualizada com sucesso" };
    }),

  deleteReceivable: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(accountsReceivable).where(eq(accountsReceivable.id, input.id));

      return { message: "Conta a receber removida com sucesso" };
    }),

  markAsReceived: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.update(accountsReceivable).set({
        isReceived: true,
        receivedAt: new Date(),
        updatedAt: new Date(),
      }).where(eq(accountsReceivable.id, input.id));

      return { message: "Conta marcada como recebida" };
    }),

  getReceivableStats: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { totalReceivables: 0, pendingReceivables: 0, totalAmount: 0 };

      const result = await db.select().from(accountsReceivable).where(eq(accountsReceivable.companyId, input.companyId));

      const totalReceivables = result?.length || 0;
      const pendingReceivables = result?.filter((r: any) => !r.isReceived).length || 0;
      const totalAmount = result?.reduce((sum: number, r: any) => sum + Number(r.amount), 0) || 0;

      return { totalReceivables, pendingReceivables, totalAmount };
    }),
});
