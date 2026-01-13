import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const suppliersRouter = router({
  createSupplier: protectedProcedure
    .input(
      z.object({
        companyId: z.number(),
        supplierName: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      return { id: 1, message: "Fornecedor criado com sucesso" };
    }),

  getSuppliers: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return [];
    }),

  updateSupplier: protectedProcedure
    .input(z.object({ id: z.number(), supplierName: z.string().optional() }))
    .mutation(async ({ input }) => {
      return { message: "Fornecedor atualizado com sucesso" };
    }),

  deleteSupplier: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Fornecedor removido com sucesso" };
    }),

  getSupplierStats: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      return { totalSuppliers: 0, activeSuppliers: 0 };
    }),
});
