import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { orders } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const ordersRouter = router({
  createOrder: protectedProcedure
    .input(
      z.object({
        clientId: z.number(),
        description: z.string(),
        amount: z.number(),
        status: z.string().default("pending"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      const result = await db
        .insert(orders)
        .values({
          clientId: input.clientId,
          companyId: ctx.user.companyId || ctx.user.id,
          description: input.description,
          amount: input.amount,
          status: input.status,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      return { id: result.insertId, ...input };
    }),

  getOrders: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(orders)
      .where(eq(orders.companyId, ctx.user.companyId || ctx.user.id));
    return result || [];
  }),

  updateOrder: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        description: z.string().optional(),
        amount: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .update(orders)
        .set({
          description: input.description,
          amount: input.amount,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(orders.id, input.id),
            eq(orders.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),

  deleteOrder: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .delete(orders)
        .where(
          and(
            eq(orders.id, input.id),
            eq(orders.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),

  updateOrderStatus: protectedProcedure
    .input(z.object({ id: z.number(), status: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .update(orders)
        .set({ status: input.status, updatedAt: new Date() })
        .where(
          and(
            eq(orders.id, input.id),
            eq(orders.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),

  getOrderStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(orders)
      .where(eq(orders.companyId, ctx.user.companyId || ctx.user.id));

    const total = result.reduce((sum, o) => sum + (o.amount || 0), 0);
    const pending = result.filter((o) => o.status === "pending").length;
    const completed = result.filter((o) => o.status === "completed").length;
    const cancelled = result.filter((o) => o.status === "cancelled").length;

    return {
      total,
      count: result.length,
      pending,
      completed,
      cancelled,
      completionRate:
        result.length > 0 ? (completed / result.length) * 100 : 0,
    };
  }),
});
