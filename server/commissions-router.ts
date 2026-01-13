import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { salesCommissions, orders } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const commissionsRouter = router({
  createCommission: protectedProcedure
    .input(
      z.object({
        orderId: z.number(),
        vendorId: z.number(),
        percentage: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();

      // Get order to calculate commission amount
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.orderId));

      if (!order || order.length === 0) {
        throw new Error("Order not found");
      }

      const amount = (order[0].amount || 0) * (input.percentage / 100);

      const result = await db
        .insert(salesCommissions)
        .values({
          orderId: input.orderId,
          vendorId: input.vendorId,
          companyId: ctx.user.companyId || ctx.user.id,
          percentage: input.percentage,
          amount,
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      return { id: result.insertId, amount };
    }),

  getCommissions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(salesCommissions)
      .where(
        eq(salesCommissions.companyId, ctx.user.companyId || ctx.user.id)
      );
    return result || [];
  }),

  calculateCommission: protectedProcedure
    .input(
      z.object({
        orderId: z.number(),
        percentage: z.number(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();

      // Get order
      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.orderId));

      if (!order || order.length === 0) {
        throw new Error("Order not found");
      }

      const amount = (order[0].amount || 0) * (input.percentage / 100);

      return {
        orderAmount: order[0].amount,
        percentage: input.percentage,
        commissionAmount: amount,
      };
    }),

  getCommissionStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(salesCommissions)
      .where(
        eq(salesCommissions.companyId, ctx.user.companyId || ctx.user.id)
      );

    const total = result.reduce((sum, c) => sum + (c.amount || 0), 0);
    const pending = result
      .filter((c) => c.status === "pending")
      .reduce((sum, c) => sum + (c.amount || 0), 0);
    const paid = result
      .filter((c) => c.status === "paid")
      .reduce((sum, c) => sum + (c.amount || 0), 0);

    return {
      total,
      pending,
      paid,
      count: result.length,
      averageCommission: result.length > 0 ? total / result.length : 0,
    };
  }),

  markAsPaid: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .update(salesCommissions)
        .set({ status: "paid", updatedAt: new Date() })
        .where(
          and(
            eq(salesCommissions.id, input.id),
            eq(salesCommissions.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),
});
