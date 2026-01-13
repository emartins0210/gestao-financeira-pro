import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

export const companiesRouter = router({
  createCompany: protectedProcedure
    .input(
      z.object({
        companyName: z.string(),
        cnpj: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      return { id: 1, message: "Empresa criada com sucesso" };
    }),

  getCompanies: protectedProcedure.query(async ({ ctx }) => {
    return [];
  }),

  updateCompany: protectedProcedure
    .input(z.object({ id: z.number(), companyName: z.string().optional() }))
    .mutation(async ({ input }) => {
      return { message: "Empresa atualizada com sucesso" };
    }),

  deleteCompany: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      return { message: "Empresa removida com sucesso" };
    }),

  getCompanyStats: protectedProcedure.query(async ({ ctx }) => {
    return { totalCompanies: 0, activeCompanies: 0 };
  }),
});
