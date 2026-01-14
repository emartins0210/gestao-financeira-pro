import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { suppliers } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const suppliersRouter = router({
  createSupplier: protectedProcedure
    .input(
      z.object({
        companyId: z.number(),
        supplierName: z.string().min(1, "Nome do fornecedor é obrigatório"),
        email: z.string().email("Email inválido"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(suppliers).values({
        companyId: input.companyId,
        supplierName: input.supplierName,
        email: input.email,
        isActive: true,
      });

      return { id: 1, message: "Fornecedor criado com sucesso" };
    }),

  getSuppliers: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const result = await db.select().from(suppliers).where(eq(suppliers.companyId, input.companyId));
      return result || [];
    }),

  updateSupplier: protectedProcedure
    .input(z.object({ id: z.number(), supplierName: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db.update(suppliers).set({
        ...updateData,
        updatedAt: new Date(),
      }).where(eq(suppliers.id, id));

      return { message: "Fornecedor atualizado com sucesso" };
    }),

  deleteSupplier: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(suppliers).where(eq(suppliers.id, input.id));

      return { message: "Fornecedor removido com sucesso" };
    }),

  getSupplierStats: protectedProcedure
    .input(z.object({ companyId: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return { totalSuppliers: 0, activeSuppliers: 0 };

      const result = await db.select().from(suppliers).where(eq(suppliers.companyId, input.companyId));

      const totalSuppliers = result?.length || 0;
      const activeSuppliers = result?.filter((s: any) => s.isActive).length || 0;

      return { totalSuppliers, activeSuppliers };
    }),
});
