import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const clientsRouter = router({
  createClient: protectedProcedure
    .input(
      z.object({
        clientName: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      return { id: 1, message: "Cliente criado com sucesso" };
    }),

  getClients: protectedProcedure.query(async ({ ctx }) => {
    return [];
  }),

  updateClient: protectedProcedure
    .input(z.object({ id: z.number(), clientName: z.string().optional() }))
    .mutation(async ({ input }) => {
      return { message: "Cliente atualizado com sucesso" };
    }),

  deleteClient: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Cliente removido com sucesso" };
    }),

  getClientStats: protectedProcedure.query(async ({ ctx }) => {
    return { totalClients: 0, activeClients: 0 };
  }),
});
