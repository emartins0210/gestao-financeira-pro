import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const accountsPayableRouter = router({
  createPayable: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        amount: z.number(),
        dueDate: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      return { id: 1, message: "Conta a pagar criada com sucesso" };
    }),

  getPayables: protectedProcedure.query(async ({ ctx }) => {
    return [];
  }),

  updatePayable: protectedProcedure
    .input(z.object({ id: z.number(), description: z.string().optional() }))
    .mutation(async ({ input }) => {
      return { message: "Conta a pagar atualizada com sucesso" };
    }),

  deletePayable: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Conta a pagar removida com sucesso" };
    }),

  markAsPaid: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Conta marcada como paga" };
    }),

  getPayableStats: protectedProcedure.query(async ({ ctx }) => {
    return { totalPayables: 0, pendingPayables: 0, totalAmount: 0 };
  }),
});
