import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { creditCards, creditCardInvoices } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const creditCardsRouter = router({
  createCard: protectedProcedure
    .input(
      z.object({
        cardName: z.string().min(1, "Nome do cartão é obrigatório"),
        cardNumber: z.string().min(13, "Número do cartão inválido"),
        cardBrand: z.enum(["visa", "mastercard", "elo", "amex", "other"]),
        limit: z.number().min(0, "Limite deve ser maior que 0"),
        dueDay: z.number().min(1).max(31, "Dia de vencimento inválido"),
        closingDay: z.number().min(1).max(31, "Dia de fechamento inválido"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await db
        .insert(creditCards)
        .values({
          userId: ctx.user.id,
          cardName: input.cardName,
          cardNumber: input.cardNumber,
          cardBrand: input.cardBrand,
          limit: input.limit,
          dueDay: input.dueDay,
          closingDay: input.closingDay,
          status: "active",
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      return {
        id: result.insertId,
        message: "Cartão adicionado com sucesso",
      };
    }),

  getCards: protectedProcedure.query(async ({ ctx }) => {
    const cards = await db
      .select()
      .from(creditCards)
      .where(eq(creditCards.userId, ctx.user.id));

    return cards.map((card) => ({
      id: card.id,
      cardName: card.cardName,
      cardNumber: card.cardNumber,
      cardBrand: card.cardBrand,
      limit: card.limit,
      dueDay: card.dueDay,
      closingDay: card.closingDay,
      status: card.status,
    }));
  }),

  updateCard: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        cardName: z.string().optional(),
        limit: z.number().optional(),
        dueDay: z.number().optional(),
        closingDay: z.number().optional(),
        status: z.enum(["active", "inactive", "blocked"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;

      await db
        .update(creditCards)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(and(eq(creditCards.id, id), eq(creditCards.userId, ctx.user.id)));

      return { message: "Cartão atualizado com sucesso" };
    }),

  deleteCard: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .delete(creditCards)
        .where(
          and(eq(creditCards.id, input.id), eq(creditCards.userId, ctx.user.id))
        );

      return { message: "Cartão removido com sucesso" };
    }),

  getInvoices: protectedProcedure
    .input(z.object({ cardId: z.number() }))
    .query(async ({ ctx, input }) => {
      const invoices = await db
        .select()
        .from(creditCardInvoices)
        .where(
          and(
            eq(creditCardInvoices.cardId, input.cardId),
            eq(creditCardInvoices.userId, ctx.user.id)
          )
        );

      return invoices.map((invoice) => ({
        id: invoice.id,
        cardId: invoice.cardId,
        month: invoice.month,
        year: invoice.year,
        totalAmount: invoice.totalAmount,
        paidAmount: invoice.paidAmount,
        status: invoice.status,
        dueDate: invoice.dueDate,
      }));
    }),

  getCardStats: protectedProcedure.query(async ({ ctx }) => {
    const cards = await db
      .select()
      .from(creditCards)
      .where(eq(creditCards.userId, ctx.user.id));

    const totalLimit = cards.reduce((sum, card) => sum + card.limit, 0);
    const activeCards = cards.filter((card) => card.status === "active").length;

    return {
      totalCards: cards.length,
      activeCards,
      totalLimit,
      averageLimit: cards.length > 0 ? totalLimit / cards.length : 0,
    };
  }),
});
