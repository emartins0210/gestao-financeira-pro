import { router, publicProcedure, protectedProcedure } from "../trpc";
import { z } from "zod";
import { db } from "../db";
import { affiliates, affiliateLinks, affiliateSales, stripeCoupons } from "../../drizzle/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import crypto from "crypto";

export const affiliateSystemRouter = router({
  // Criar link de afiliado
  createAffiliateLink: protectedProcedure
    .input(
      z.object({
        type: z.enum(["indication", "affiliate"]),
        commissionRate: z.number().min(0).max(49),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const linkCode = crypto.randomBytes(8).toString("hex");

      const result = await db.insert(affiliateLinks).values({
        affiliateId: ctx.user.id,
        linkCode,
        type: input.type,
        commissionRate: input.commissionRate,
        createdAt: new Date(),
      });

      return {
        linkCode,
        type: input.type,
        url: `${process.env.VITE_APP_URL}?ref=${linkCode}`,
      };
    }),

  // Obter links do afiliado
  getAffiliateLinks: protectedProcedure.query(async ({ ctx }) => {
    const links = await db
      .select()
      .from(affiliateLinks)
      .where(eq(affiliateLinks.affiliateId, ctx.user.id));

    return links.map((link) => ({
      ...link,
      url: `${process.env.VITE_APP_URL}?ref=${link.linkCode}`,
    }));
  }),

  // Registrar clique no link
  trackClick: publicProcedure
    .input(z.object({ linkCode: z.string() }))
    .mutation(async ({ input }) => {
      const link = await db
        .select()
        .from(affiliateLinks)
        .where(eq(affiliateLinks.linkCode, input.linkCode))
        .limit(1);

      if (!link.length) {
        throw new Error("Link inválido");
      }

      // Registrar clique (implementar tabela de clicks se necessário)
      return { success: true };
    }),

  // Registrar venda
  recordSale: protectedProcedure
    .input(
      z.object({
        linkCode: z.string(),
        customerId: z.number(),
        amount: z.number(),
        planId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const link = await db
        .select()
        .from(affiliateLinks)
        .where(eq(affiliateLinks.linkCode, input.linkCode))
        .limit(1);

      if (!link.length) {
        throw new Error("Link inválido");
      }

      const commission = (input.amount * link[0].commissionRate) / 100;

      const result = await db.insert(affiliateSales).values({
        affiliateId: link[0].affiliateId,
        customerId: input.customerId,
        amount: input.amount,
        commission,
        commissionRate: link[0].commissionRate,
        status: "pending",
        createdAt: new Date(),
      });

      return {
        saleId: result.insertId,
        commission,
      };
    }),

  // Obter estatísticas do afiliado
  getAffiliateStats: protectedProcedure.query(async ({ ctx }) => {
    const sales = await db
      .select()
      .from(affiliateSales)
      .where(eq(affiliateSales.affiliateId, ctx.user.id));

    const totalClicks = sales.length; // Simplificado
    const totalSales = sales.filter((s) => s.status === "completed").length;
    const totalCommission = sales.reduce((sum, s) => sum + (s.commission || 0), 0);
    const pendingCommission = sales
      .filter((s) => s.status === "pending")
      .reduce((sum, s) => sum + (s.commission || 0), 0);

    return {
      totalClicks,
      totalSales,
      totalCommission,
      pendingCommission,
      conversionRate: totalClicks > 0 ? (totalSales / totalClicks) * 100 : 0,
    };
  }),

  // Obter histórico de vendas
  getSalesHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(10),
        offset: z.number().default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const sales = await db
        .select()
        .from(affiliateSales)
        .where(eq(affiliateSales.affiliateId, ctx.user.id))
        .orderBy(desc(affiliateSales.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return sales;
    }),

  // Solicitar saque de comissão
  requestWithdrawal: protectedProcedure
    .input(
      z.object({
        amount: z.number().min(50),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const affiliate = await db
        .select()
        .from(affiliates)
        .where(eq(affiliates.userId, ctx.user.id))
        .limit(1);

      if (!affiliate.length) {
        throw new Error("Afiliado não encontrado");
      }

      const balance = affiliate[0].balance || 0;

      if (balance < input.amount) {
        throw new Error("Saldo insuficiente");
      }

      // Criar registro de saque
      // TODO: Implementar tabela de withdrawals

      return {
        success: true,
        message: "Saque solicitado com sucesso",
      };
    }),

  // Obter cupom único do afiliado
  getAffiliateCoupon: protectedProcedure.query(async ({ ctx }) => {
    const coupon = await db
      .select()
      .from(stripeCoupons)
      .where(eq(stripeCoupons.affiliateId, ctx.user.id))
      .limit(1);

    if (coupon.length) {
      return coupon[0];
    }

    // Criar novo cupom se não existir
    const newCoupon = await db.insert(stripeCoupons).values({
      code: `AFF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      discountPercent: 0,
      affiliateId: ctx.user.id,
      isActive: true,
      createdAt: new Date(),
    });

    return {
      code: `AFF-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      affiliateId: ctx.user.id,
    };
  }),

  // Atualizar comissão (Admin)
  updateCommissionRate: protectedProcedure
    .input(
      z.object({
        affiliateId: z.number(),
        newRate: z.number().min(0).max(49),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verificar se é admin
      if (ctx.user.role !== "admin") {
        throw new Error("Não autorizado");
      }

      const result = await db
        .update(affiliates)
        .set({ commissionRate: input.newRate })
        .where(eq(affiliates.userId, input.affiliateId));

      return { success: true };
    }),

  // Obter todos os afiliados (Admin)
  getAllAffiliates: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user.role !== "admin") {
      throw new Error("Não autorizado");
    }

    const allAffiliates = await db.select().from(affiliates);
    return allAffiliates;
  }),
});
