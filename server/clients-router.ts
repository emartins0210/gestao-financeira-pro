import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { clients } from "../drizzle/schema";
import { eq } from "drizzle-orm";

export const clientsRouter = router({
  createClient: protectedProcedure
    .input(
      z.object({
        clientName: z.string().min(1, "Nome do cliente é obrigatório"),
        email: z.string().email("Email inválido"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db.insert(clients).values({
        userId: ctx.user.id,
        clientName: input.clientName,
        email: input.email,
        isActive: true,
      });

      return { id: 1, message: "Cliente criado com sucesso" };
    }),

  getClients: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    const result = await db.select().from(clients).where(eq(clients.userId, ctx.user.id));
    return result || [];
  }),

  updateClient: protectedProcedure
    .input(z.object({ id: z.number(), clientName: z.string().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { id, ...updateData } = input;

      await db.update(clients).set({
        ...updateData,
        updatedAt: new Date(),
      }).where(eq(clients.id, id));

      return { message: "Cliente atualizado com sucesso" };
    }),

  deleteClient: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.delete(clients).where(eq(clients.id, input.id));

      return { message: "Cliente removido com sucesso" };
    }),

  getClientStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return { totalClients: 0, activeClients: 0 };

    const result = await db.select().from(clients).where(eq(clients.userId, ctx.user.id));

    const totalClients = result?.length || 0;
    const activeClients = result?.filter((c: any) => c.isActive).length || 0;

    return { totalClients, activeClients };
  }),
});
