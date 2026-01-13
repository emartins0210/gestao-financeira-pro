import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { db } from "../db";
import {
  users,
  transactions,
  platformMetrics,
  adminActivityLogs,
  affiliates,
  affiliateSales,
  companies,
  orders,
} from "../../drizzle/schema";
import { eq, and, gte, lte, count, sum, desc } from "drizzle-orm";

/**
 * Router para métricas e analytics da plataforma
 */
export const metricsRouter = router({
  /**
   * Obter métricas gerais da plataforma
   */
  getPlatformMetrics: publicProcedure.query(async () => {
    try {
      // Total de usuários
      const totalUsers = await db
        .select({ count: count() })
        .from(users);

      // Usuários ativos (último login nos últimos 7 dias)
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const activeUsers = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.lastSignedIn, sevenDaysAgo));

      // Total de transações
      const totalTransactions = await db
        .select({ count: count() })
        .from(transactions);

      // Valor total de transações
      const totalTransactionValue = await db
        .select({ total: sum(transactions.amount) })
        .from(transactions);

      // Usuários PF vs PME
      const userTypes = await db
        .select({
          type: users.userType,
          count: count(),
        })
        .from(users)
        .groupBy(users.userType);

      // Transações por tipo
      const transactionTypes = await db
        .select({
          type: transactions.type,
          count: count(),
          total: sum(transactions.amount),
        })
        .from(transactions)
        .groupBy(transactions.type);

      return {
        totalUsers: totalUsers[0]?.count || 0,
        activeUsers: activeUsers[0]?.count || 0,
        totalTransactions: totalTransactions[0]?.count || 0,
        totalTransactionValue: totalTransactionValue[0]?.total || 0,
        userTypes,
        transactionTypes,
        timestamp: new Date(),
      };
    } catch (error) {
      throw new Error(`Erro ao obter métricas: ${error}`);
    }
  }),

  /**
   * Obter métricas de receita (MRR, ARR, churn)
   */
  getRevenueMetrics: publicProcedure.query(async () => {
    try {
      const now = new Date();
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1);

      // Receita do mês atual
      const currentMonthRevenue = await db
        .select({ total: sum(transactions.amount) })
        .from(transactions)
        .where(
          and(
            gte(transactions.date, currentMonth),
            eq(transactions.type, "income")
          )
        );

      // Receita do mês anterior
      const lastMonthRevenue = await db
        .select({ total: sum(transactions.amount) })
        .from(transactions)
        .where(
          and(
            gte(transactions.date, lastMonth),
            lte(transactions.date, currentMonth),
            eq(transactions.type, "income")
          )
        );

      // Receita anual
      const yearlyRevenue = await db
        .select({ total: sum(transactions.amount) })
        .from(transactions)
        .where(
          and(
            gte(transactions.date, lastYear),
            eq(transactions.type, "income")
          )
        );

      const mrr = currentMonthRevenue[0]?.total || 0;
      const arr = (yearlyRevenue[0]?.total || 0);
      const lastMrrValue = lastMonthRevenue[0]?.total || 0;
      const churnRate = lastMrrValue > 0 ? ((lastMrrValue - mrr) / lastMrrValue) * 100 : 0;

      return {
        mrr: Number(mrr),
        arr: Number(arr),
        lastMrr: Number(lastMrrValue),
        churnRate: Number(churnRate.toFixed(2)),
        mrrGrowth: lastMrrValue > 0 ? (((mrr - lastMrrValue) / lastMrrValue) * 100).toFixed(2) : "0",
        timestamp: new Date(),
      };
    } catch (error) {
      throw new Error(`Erro ao obter métricas de receita: ${error}`);
    }
  }),

  /**
   * Obter métricas de engajamento
   */
  getEngagementMetrics: publicProcedure.query(async () => {
    try {
      // Usuários com transações
      const usersWithTransactions = await db
        .select({ userId: transactions.userId })
        .from(transactions)
        .groupBy(transactions.userId);

      // Transações por usuário (média)
      const avgTransactionsPerUser = usersWithTransactions.length > 0
        ? (await db.select({ count: count() }).from(transactions))[0]?.count / usersWithTransactions.length
        : 0;

      // Logins nos últimos 7 dias
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const loginsLastWeek = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.lastSignedIn, sevenDaysAgo));

      // Taxa de retenção (usuários que fizeram login nos últimos 30 dias)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const retainedUsers = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.lastSignedIn, thirtyDaysAgo));

      const totalUsers = await db.select({ count: count() }).from(users);
      const retentionRate = totalUsers[0]?.count > 0
        ? ((retainedUsers[0]?.count / totalUsers[0]?.count) * 100).toFixed(2)
        : "0";

      return {
        usersWithTransactions: usersWithTransactions.length,
        avgTransactionsPerUser: Number(avgTransactionsPerUser.toFixed(2)),
        loginsLastWeek: loginsLastWeek[0]?.count || 0,
        retentionRate: Number(retentionRate),
        timestamp: new Date(),
      };
    } catch (error) {
      throw new Error(`Erro ao obter métricas de engajamento: ${error}`);
    }
  }),

  /**
   * Obter métricas de afiliados
   */
  getAffiliateMetrics: publicProcedure.query(async () => {
    try {
      // Total de afiliados
      const totalAffiliates = await db
        .select({ count: count() })
        .from(affiliates);

      // Afiliados ativos (com vendas no último mês)
      const lastMonth = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const activeAffiliates = await db
        .select({ affiliateId: affiliateSales.affiliateId })
        .from(affiliateSales)
        .where(gte(affiliateSales.createdAt, lastMonth))
        .groupBy(affiliateSales.affiliateId);

      // Total de vendas de afiliados
      const totalAffiliateSales = await db
        .select({ total: sum(affiliateSales.saleAmount) })
        .from(affiliateSales);

      // Total de comissões pagas
      const totalCommissions = await db
        .select({ total: sum(affiliateSales.affiliateCommission) })
        .from(affiliateSales);

      return {
        totalAffiliates: totalAffiliates[0]?.count || 0,
        activeAffiliates: activeAffiliates.length,
        totalAffiliateSales: Number(totalAffiliateSales[0]?.total || 0),
        totalCommissions: Number(totalCommissions[0]?.total || 0),
        timestamp: new Date(),
      };
    } catch (error) {
      throw new Error(`Erro ao obter métricas de afiliados: ${error}`);
    }
  }),

  /**
   * Obter métricas de PME
   */
  getPmeMetrics: publicProcedure.query(async () => {
    try {
      // Total de empresas
      const totalCompanies = await db
        .select({ count: count() })
        .from(companies);

      // Total de pedidos
      const totalOrders = await db
        .select({ count: count() })
        .from(orders);

      // Valor total de pedidos
      const totalOrderValue = await db
        .select({ total: sum(orders.totalAmount) })
        .from(orders);

      // Pedidos por status
      const ordersByStatus = await db
        .select({
          status: orders.status,
          count: count(),
        })
        .from(orders)
        .groupBy(orders.status);

      return {
        totalCompanies: totalCompanies[0]?.count || 0,
        totalOrders: totalOrders[0]?.count || 0,
        totalOrderValue: Number(totalOrderValue[0]?.total || 0),
        ordersByStatus,
        timestamp: new Date(),
      };
    } catch (error) {
      throw new Error(`Erro ao obter métricas de PME: ${error}`);
    }
  }),

  /**
   * Obter atividades recentes
   */
  getRecentActivities: publicProcedure
    .input(
      z.object({
        limit: z.number().default(50),
      })
    )
    .query(async ({ input }) => {
      try {
        const activities = await db
          .select()
          .from(adminActivityLogs)
          .orderBy(desc(adminActivityLogs.createdAt))
          .limit(input.limit);

        return activities;
      } catch (error) {
        throw new Error(`Erro ao obter atividades: ${error}`);
      }
    }),

  /**
   * Salvar métrica para histórico
   */
  saveMetric: publicProcedure
    .input(
      z.object({
        metricType: z.string(),
        metricValue: z.number(),
        period: z.enum(["hourly", "daily", "weekly", "monthly"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        await db.insert(platformMetrics).values({
          metricType: input.metricType,
          metricValue: input.metricValue,
          period: input.period,
          timestamp: new Date(),
        });

        return { success: true };
      } catch (error) {
        throw new Error(`Erro ao salvar métrica: ${error}`);
      }
    }),

  /**
   * Obter histórico de métricas
   */
  getMetricsHistory: publicProcedure
    .input(
      z.object({
        metricType: z.string(),
        period: z.enum(["hourly", "daily", "weekly", "monthly"]),
        days: z.number().default(30),
      })
    )
    .query(async ({ input }) => {
      try {
        const daysAgo = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000);

        const history = await db
          .select()
          .from(platformMetrics)
          .where(
            and(
              eq(platformMetrics.metricType, input.metricType),
              eq(platformMetrics.period, input.period),
              gte(platformMetrics.timestamp, daysAgo)
            )
          )
          .orderBy(desc(platformMetrics.timestamp));

        return history;
      } catch (error) {
        throw new Error(`Erro ao obter histórico: ${error}`);
      }
    }),
});
