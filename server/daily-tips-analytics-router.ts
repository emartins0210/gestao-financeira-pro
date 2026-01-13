import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

/**
 * Analytics para Dicas do Dia
 * Rastreia engajamento, leitura, cliques e compartilhamentos
 */
interface TipAnalytics {
  tipId: string;
  date: Date;
  sent: number;
  read: number;
  clicked: number;
  shared: number;
  engagementRate: number;
}

// Simulado em memória (em produção, seria no banco de dados)
const analyticsStore: Map<string, TipAnalytics> = new Map();

export const dailyTipsAnalyticsRouter = router({
  /**
   * Registrar envio de dica
   */
  trackTipSent: protectedProcedure
    .input(
      z.object({
        tipId: z.string(),
        phoneNumber: z.string(),
        category: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const key = `${input.tipId}-${new Date().toISOString().split("T")[0]}`;
      const current = analyticsStore.get(key) || {
        tipId: input.tipId,
        date: new Date(),
        sent: 0,
        read: 0,
        clicked: 0,
        shared: 0,
        engagementRate: 0,
      };

      current.sent += 1;
      analyticsStore.set(key, current);

      return { success: true, message: "Envio registrado" };
    }),

  /**
   * Registrar leitura de dica
   */
  trackTipRead: publicProcedure
    .input(
      z.object({
        tipId: z.string(),
        readTime: z.number().optional(), // em segundos
      })
    )
    .mutation(async ({ input }) => {
      const key = `${input.tipId}-${new Date().toISOString().split("T")[0]}`;
      const current = analyticsStore.get(key);

      if (current) {
        current.read += 1;
        current.engagementRate = (current.read / current.sent) * 100;
        analyticsStore.set(key, current);
      }

      return { success: true, message: "Leitura registrada" };
    }),

  /**
   * Registrar clique em dica
   */
  trackTipClick: publicProcedure
    .input(
      z.object({
        tipId: z.string(),
        actionType: z.enum(["link", "button", "share"]),
      })
    )
    .mutation(async ({ input }) => {
      const key = `${input.tipId}-${new Date().toISOString().split("T")[0]}`;
      const current = analyticsStore.get(key);

      if (current) {
        current.clicked += 1;
        current.engagementRate = ((current.read + current.clicked) / current.sent) * 100;
        analyticsStore.set(key, current);
      }

      return { success: true, message: "Clique registrado" };
    }),

  /**
   * Registrar compartilhamento de dica
   */
  trackTipShare: publicProcedure
    .input(
      z.object({
        tipId: z.string(),
        platform: z.enum(["whatsapp", "facebook", "twitter", "email"]),
      })
    )
    .mutation(async ({ input }) => {
      const key = `${input.tipId}-${new Date().toISOString().split("T")[0]}`;
      const current = analyticsStore.get(key);

      if (current) {
        current.shared += 1;
        analyticsStore.set(key, current);
      }

      return { success: true, message: "Compartilhamento registrado" };
    }),

  /**
   * Obter analytics de uma dica específica
   */
  getTipAnalytics: protectedProcedure
    .input(z.object({ tipId: z.string() }))
    .query(async ({ input }) => {
      const analytics: TipAnalytics[] = [];

      for (const [, value] of analyticsStore) {
        if (value.tipId === input.tipId) {
          analytics.push(value);
        }
      }

      return {
        tipId: input.tipId,
        totalSent: analytics.reduce((sum, a) => sum + a.sent, 0),
        totalRead: analytics.reduce((sum, a) => sum + a.read, 0),
        totalClicked: analytics.reduce((sum, a) => sum + a.clicked, 0),
        totalShared: analytics.reduce((sum, a) => sum + a.shared, 0),
        avgEngagementRate: analytics.length > 0 ? analytics.reduce((sum, a) => sum + a.engagementRate, 0) / analytics.length : 0,
        data: analytics,
      };
    }),

  /**
   * Obter analytics por período
   */
  getAnalyticsByPeriod: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ input }) => {
      const filtered: TipAnalytics[] = [];

      for (const [, value] of analyticsStore) {
        if (value.date >= input.startDate && value.date <= input.endDate) {
          filtered.push(value);
        }
      }

      return {
        period: {
          start: input.startDate,
          end: input.endDate,
        },
        totalSent: filtered.reduce((sum, a) => sum + a.sent, 0),
        totalRead: filtered.reduce((sum, a) => sum + a.read, 0),
        totalClicked: filtered.reduce((sum, a) => sum + a.clicked, 0),
        totalShared: filtered.reduce((sum, a) => sum + a.shared, 0),
        avgEngagementRate: filtered.length > 0 ? filtered.reduce((sum, a) => sum + a.engagementRate, 0) / filtered.length : 0,
        data: filtered,
      };
    }),

  /**
   * Obter top dicas por engajamento
   */
  getTopTips: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      const tipsMap = new Map<string, TipAnalytics>();

      for (const [, value] of analyticsStore) {
        const existing = tipsMap.get(value.tipId);
        if (existing) {
          existing.sent += value.sent;
          existing.read += value.read;
          existing.clicked += value.clicked;
          existing.shared += value.shared;
          existing.engagementRate = ((existing.read + existing.clicked) / existing.sent) * 100;
        } else {
          tipsMap.set(value.tipId, { ...value });
        }
      }

      return Array.from(tipsMap.values())
        .sort((a, b) => b.engagementRate - a.engagementRate)
        .slice(0, input.limit);
    }),

  /**
   * Obter estatísticas gerais
   */
  getOverallStats: protectedProcedure.query(async () => {
    let totalSent = 0;
    let totalRead = 0;
    let totalClicked = 0;
    let totalShared = 0;

    for (const [, value] of analyticsStore) {
      totalSent += value.sent;
      totalRead += value.read;
      totalClicked += value.clicked;
      totalShared += value.shared;
    }

    const engagementRate = totalSent > 0 ? ((totalRead + totalClicked) / totalSent) * 100 : 0;

    return {
      totalSent,
      totalRead,
      totalClicked,
      totalShared,
      engagementRate,
      readRate: totalSent > 0 ? (totalRead / totalSent) * 100 : 0,
      clickRate: totalSent > 0 ? (totalClicked / totalSent) * 100 : 0,
      shareRate: totalSent > 0 ? (totalShared / totalSent) * 100 : 0,
    };
  }),
});
