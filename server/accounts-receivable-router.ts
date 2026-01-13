import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const accountsReceivableRouter = router({
  createReceivable: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        amount: z.number(),
        dueDate: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      return { id: 1, message: "Conta a receber criada com sucesso" };
    }),

  getReceivables: protectedProcedure.query(async ({ ctx }) => {
    return [];
  }),

  updateReceivable: protectedProcedure
    .input(z.object({ id: z.number(), description: z.string().optional() }))
    .mutation(async ({ input }) => {
      return { message: "Conta a receber atualizada com sucesso" };
    }),

  deleteReceivable: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Conta a receber removida com sucesso" };
    }),

  markAsReceived: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Conta marcada como recebida" };
    }),

  getReceivableStats: protectedProcedure.query(async ({ ctx }) => {
    return { totalReceivables: 0, pendingReceivables: 0, totalAmount: 0 };
  }),
});
