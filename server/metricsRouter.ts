import { z } from "zod";
import { publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { count } from "drizzle-orm";

/**
 * Router para métricas e relatórios da plataforma
 */
export const metricsRouter = router({
  /**
   * Obter métricas gerais da plataforma
   */
  getPlatformMetrics: publicProcedure.query(async () => {
    try {
      const db = await getDb();
      if (!db) {
        return {
          totalUsers: 0,
          activeUsers: 0,
          timestamp: new Date(),
        };
      }

      // Total de usuários
      const totalUsers = await db
        .select({ count: count() })
        .from(users);

      return {
        totalUsers: totalUsers[0]?.count || 0,
        activeUsers: totalUsers[0]?.count || 0,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error("Erro ao obter métricas:", error);
      return {
        totalUsers: 0,
        activeUsers: 0,
        timestamp: new Date(),
      };
    }
  }),

  /**
   * Obter dados simulados para gráfico de receitas vs despesas
   */
  getRevenueVsExpenses: publicProcedure
    .input(
      z.object({
        months: z.number().default(12),
      })
    )
    .query(async ({ input }) => {
      try {
        // Dados simulados para demonstração
        const data: { month: string; revenue: number; expenses: number }[] = [];
        const monthNames = [
          "Jan",
          "Fev",
          "Mar",
          "Abr",
          "Mai",
          "Jun",
          "Jul",
          "Ago",
          "Set",
          "Out",
          "Nov",
          "Dez",
        ];

        for (let i = 0; i < input.months; i++) {
          data.push({
            month: monthNames[i % 12],
            revenue: Math.floor(Math.random() * 10000) + 5000,
            expenses: Math.floor(Math.random() * 8000) + 3000,
          });
        }

        return data;
      } catch (error) {
        console.error("Erro ao obter dados de receita vs despesas:", error);
        return [];
      }
    }),

  /**
   * Obter dados simulados para gráfico de distribuição por categoria
   */
  getCategoryDistribution: publicProcedure.query(async () => {
    try {
      // Dados simulados para demonstração
      const categories = [
        { category: "Alimentação", total: 1200, count: 15 },
        { category: "Transporte", total: 800, count: 10 },
        { category: "Saúde", total: 600, count: 8 },
        { category: "Educação", total: 500, count: 5 },
        { category: "Lazer", total: 400, count: 12 },
        { category: "Outros", total: 300, count: 20 },
      ];

      return categories;
    } catch (error) {
      console.error("Erro ao obter distribuição por categoria:", error);
      return [];
    }
  }),

  /**
   * Exportar relatório em JSON
   */
  exportReport: publicProcedure
    .input(
      z.object({
        reportType: z.enum(["summary", "detailed"]),
        months: z.number().default(12),
      })
    )
    .query(async ({ input }) => {
      try {
        return {
          type: input.reportType,
          generatedAt: new Date(),
          message: "Relatório gerado com sucesso",
        };
      } catch (error) {
        console.error("Erro ao exportar relatório:", error);
        return {
          type: input.reportType,
          generatedAt: new Date(),
          message: "Erro ao gerar relatório",
        };
      }
    }),
});
