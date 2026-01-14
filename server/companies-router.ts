import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { companies } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const companiesRouter = router({
  createCompany: protectedProcedure
    .input(
      z.object({
        companyName: z.string().min(1, "Nome da empresa é obrigatório"),
        cnpj: z.string().min(14, "CNPJ inválido"),
        email: z.string().email("Email inválido"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(companies).values({
        userId: ctx.user.id,
        companyName: input.companyName,
        cnpj: input.cnpj,
        email: input.email,
        isActive: true,
      });

      return { id: 1, message: "Empresa criada com sucesso" };
    }),

  getCompanies: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const result = await db.select().from(companies).where(eq(companies.userId, ctx.user.id));
    return result || [];
  }),

  updateCompany: protectedProcedure
    .input(z.object({ id: z.number(), companyName: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db.update(companies).set({
        ...updateData,
        updatedAt: new Date(),
      }).where(eq(companies.id, id));

      return { message: "Empresa atualizada com sucesso" };
    }),

  deleteCompany: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(companies).where(eq(companies.id, input.id));

      return { message: "Empresa removida com sucesso" };
    }),

  getCompanyStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { totalCompanies: 0, activeCompanies: 0 };

    const result = await db.select().from(companies).where(eq(companies.userId, ctx.user.id));

    const totalCompanies = result?.length || 0;
    const activeCompanies = result?.filter((c: any) => c.isActive).length || 0;

    return { totalCompanies, activeCompanies };
  }),
});
