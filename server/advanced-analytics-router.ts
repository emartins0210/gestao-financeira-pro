import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { and, gte, lte, eq } from "drizzle-orm";

/**
 * Router de Análise Avançada
 * Gráficos, comparação de períodos, análise preditiva, relatórios
 */

interface TransactionData {
  id: number;
  type: "income" | "expense" | "transfer";
  amount: number;
  category: string;
  date: Date;
  description: string;
}

interface CategoryAnalysis {
  category: string;
  total: number;
  percentage: number;
  count: number;
  avgAmount: number;
}

interface PeriodComparison {
  period1: {
    start: Date;
    end: Date;
    income: number;
    expense: number;
    balance: number;
  };
  period2: {
    start: Date;
    end: Date;
    income: number;
    expense: number;
    balance: number;
  };
  comparison: {
    incomeChange: number;
    expenseChange: number;
    balanceChange: number;
  };
}

export const advancedAnalyticsRouter = router({
  /**
   * Análise por categoria
   */
  analyzeByCategory: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        type: z.enum(["income", "expense", "all"]).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const query = db
          .select()
          .from(transactions)
          .where(
            and(
              eq(transactions.userId, ctx.user.id),
              gte(transactions.date, input.startDate),
              lte(transactions.date, input.endDate),
              input.type && input.type !== "all" ? eq(transactions.type, input.type) : undefined
            )
          );

        const data = await query;

        // Agrupar por categoria
        const categoryMap = new Map<string, CategoryAnalysis>();
        let totalAmount = 0;

        for (const tx of data) {
          const category = tx.category || "Sem categoria";
          const existing = categoryMap.get(category) || {
            category,
            total: 0,
            percentage: 0,
            count: 0,
            avgAmount: 0,
          };

          const amount = tx.type === "expense" ? -Math.abs(tx.amount) : tx.amount;
          existing.total += amount;
          existing.count += 1;
          totalAmount += Math.abs(amount);

          categoryMap.set(category, existing);
        }

        // Calcular percentuais e médias
        const categories = Array.from(categoryMap.values()).map((cat) => ({
          ...cat,
          percentage: totalAmount > 0 ? (Math.abs(cat.total) / totalAmount) * 100 : 0,
          avgAmount: cat.count > 0 ? cat.total / cat.count : 0,
        }));

        return {
          period: { start: input.startDate, end: input.endDate },
          categories: categories.sort((a, b) => Math.abs(b.total) - Math.abs(a.total)),
          totalAmount,
        };
      } catch (error) {
        console.error("Erro ao analisar por categoria:", error);
        throw new Error("Falha ao analisar por categoria");
      }
    }),

  /**
   * Comparar dois períodos
   */
  comparePeriods: protectedProcedure
    .input(
      z.object({
        period1Start: z.date(),
        period1End: z.date(),
        period2Start: z.date(),
        period2End: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const getPeriodData = async (start: Date, end: Date) => {
          const data = await db
            .select()
            .from(transactions)
            .where(
              and(
                eq(transactions.userId, ctx.user.id),
                gte(transactions.date, start),
                lte(transactions.date, end)
              )
            );

          let income = 0,
            expense = 0;
          for (const tx of data) {
            if (tx.type === "income") income += tx.amount;
            else if (tx.type === "expense") expense += Math.abs(tx.amount);
          }

          return { income, expense, balance: income - expense };
        };

        const period1 = await getPeriodData(input.period1Start, input.period1End);
        const period2 = await getPeriodData(input.period2Start, input.period2End);

        return {
          period1: { ...period1, start: input.period1Start, end: input.period1End },
          period2: { ...period2, start: input.period2Start, end: input.period2End },
          comparison: {
            incomeChange: ((period2.income - period1.income) / (period1.income || 1)) * 100,
            expenseChange: ((period2.expense - period1.expense) / (period1.expense || 1)) * 100,
            balanceChange: period2.balance - period1.balance,
          },
        };
      } catch (error) {
        console.error("Erro ao comparar períodos:", error);
        throw new Error("Falha ao comparar períodos");
      }
    }),

  /**
   * Análise preditiva (previsão para próximos meses)
   */
  predictiveForecast: protectedProcedure
    .input(
      z.object({
        months: z.number().min(1).max(12).default(3),
        baselineMonths: z.number().min(3).max(12).default(6),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const now = new Date();
        const baselineStart = new Date(now.getFullYear(), now.getMonth() - input.baselineMonths, 1);

        const data = await db
          .select()
          .from(transactions)
          .where(
            and(eq(transactions.userId, ctx.user.id), gte(transactions.date, baselineStart), lte(transactions.date, now))
          );

        // Calcular média mensal
        const monthlyData = new Map<string, { income: number; expense: number }>();

        for (const tx of data) {
          const monthKey = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, "0")}`;
          const existing = monthlyData.get(monthKey) || { income: 0, expense: 0 };

          if (tx.type === "income") existing.income += tx.amount;
          else if (tx.type === "expense") existing.expense += Math.abs(tx.amount);

          monthlyData.set(monthKey, existing);
        }

        // Calcular média
        const avgIncome = Array.from(monthlyData.values()).reduce((sum, m) => sum + m.income, 0) / monthlyData.size;
        const avgExpense = Array.from(monthlyData.values()).reduce((sum, m) => sum + m.expense, 0) / monthlyData.size;

        // Gerar previsões
        const forecast = [];
        for (let i = 1; i <= input.months; i++) {
          const forecastDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
          forecast.push({
            month: `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, "0")}`,
            predictedIncome: avgIncome * (1 + Math.random() * 0.1 - 0.05), // ±5% variação
            predictedExpense: avgExpense * (1 + Math.random() * 0.1 - 0.05),
            predictedBalance: avgIncome - avgExpense,
          });
        }

        return {
          baseline: {
            avgIncome,
            avgExpense,
            avgBalance: avgIncome - avgExpense,
            months: monthlyData.size,
          },
          forecast,
        };
      } catch (error) {
        console.error("Erro ao gerar previsão:", error);
        throw new Error("Falha ao gerar previsão");
      }
    }),

  /**
   * Tendências (últimos 12 meses)
   */
  getTrends: protectedProcedure.query(async ({ ctx }) => {
    try {
      const now = new Date();
      const twelveMonthsAgo = new Date(now.getFullYear() - 1, now.getMonth(), 1);

      const data = await db
        .select()
        .from(transactions)
        .where(
          and(eq(transactions.userId, ctx.user.id), gte(transactions.date, twelveMonthsAgo), lte(transactions.date, now))
        );

      const monthlyTrends = new Map<string, { income: number; expense: number; balance: number }>();

      for (const tx of data) {
        const monthKey = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, "0")}`;
        const existing = monthlyTrends.get(monthKey) || { income: 0, expense: 0, balance: 0 };

        if (tx.type === "income") existing.income += tx.amount;
        else if (tx.type === "expense") existing.expense += Math.abs(tx.amount);

        existing.balance = existing.income - existing.expense;
        monthlyTrends.set(monthKey, existing);
      }

      return Array.from(monthlyTrends.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, data]) => ({ month, ...data }));
    } catch (error) {
      console.error("Erro ao obter tendências:", error);
      throw new Error("Falha ao obter tendências");
    }
  }),

  /**
   * Estatísticas gerais
   */
  getOverallStats: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      try {
        const data = await db
          .select()
          .from(transactions)
          .where(
            and(
              eq(transactions.userId, ctx.user.id),
              gte(transactions.date, input.startDate),
              lte(transactions.date, input.endDate)
            )
          );

        let totalIncome = 0,
          totalExpense = 0,
          totalTransactions = 0;
        const categories = new Set<string>();

        for (const tx of data) {
          if (tx.type === "income") totalIncome += tx.amount;
          else if (tx.type === "expense") totalExpense += Math.abs(tx.amount);
          totalTransactions += 1;
          if (tx.category) categories.add(tx.category);
        }

        return {
          period: { start: input.startDate, end: input.endDate },
          totalIncome,
          totalExpense,
          balance: totalIncome - totalExpense,
          totalTransactions,
          avgTransaction: totalTransactions > 0 ? (totalIncome + totalExpense) / totalTransactions : 0,
          uniqueCategories: categories.size,
        };
      } catch (error) {
        console.error("Erro ao obter estatísticas gerais:", error);
        throw new Error("Falha ao obter estatísticas gerais");
      }
    }),
});
