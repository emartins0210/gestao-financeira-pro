import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { quotes, orders } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const quotesRouter = router({
  createQuote: protectedProcedure
    .input(
      z.object({
        clientId: z.number(),
        description: z.string(),
        amount: z.number(),
        validityDays: z.number().default(30),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      const result = await db
        .insert(quotes)
        .values({
          clientId: input.clientId,
          companyId: ctx.user.companyId || ctx.user.id,
          description: input.description,
          amount: input.amount,
          validityDays: input.validityDays,
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      return { id: result.insertId, ...input };
    }),

  getQuotes: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(quotes)
      .where(eq(quotes.companyId, ctx.user.companyId || ctx.user.id));
    return result || [];
  }),

  updateQuote: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        description: z.string().optional(),
        amount: z.number().optional(),
        validityDays: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .update(quotes)
        .set({
          description: input.description,
          amount: input.amount,
          validityDays: input.validityDays,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(quotes.id, input.id),
            eq(quotes.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),

  deleteQuote: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      await db
        .delete(quotes)
        .where(
          and(
            eq(quotes.id, input.id),
            eq(quotes.companyId, ctx.user.companyId || ctx.user.id)
          )
        );
      return { success: true };
    }),

  convertToOrder: protectedProcedure
    .input(z.object({ quoteId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();

      // Get quote
      const quote = await db
        .select()
        .from(quotes)
        .where(eq(quotes.id, input.quoteId));

      if (!quote || quote.length === 0) {
        throw new Error("Quote not found");
      }

      const q = quote[0];

      // Create order
      const result = await db
        .insert(orders)
        .values({
          clientId: q.clientId,
          companyId: q.companyId,
          description: q.description,
          amount: q.amount,
          status: "pending",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      // Update quote status
      await db
        .update(quotes)
        .set({ status: "converted", updatedAt: new Date() })
        .where(eq(quotes.id, input.quoteId));

      return { orderId: result.insertId };
    }),

  getQuoteStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    const result = await db
      .select()
      .from(quotes)
      .where(eq(quotes.companyId, ctx.user.companyId || ctx.user.id));

    const total = result.reduce((sum, q) => sum + (q.amount || 0), 0);
    const pending = result.filter((q) => q.status === "pending").length;
    const converted = result.filter((q) => q.status === "converted").length;

    return {
      total,
      count: result.length,
      pending,
      converted,
      conversionRate: result.length > 0 ? (converted / result.length) * 100 : 0,
    };
  }),
});
