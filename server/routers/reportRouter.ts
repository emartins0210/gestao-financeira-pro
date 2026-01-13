import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { db } from "../db";
import { transactions } from "../../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import {
  generatePieChart,
  generateBarChart,
  generateLineChart,
  generateTextSummary,
  generateRecommendations,
} from "../services/chartService";

export const reportRouter = router({
  // Gerar relatório com gráficos
  generateReport: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        format: z.enum(["pie", "bar", "line", "all"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Buscar transações do usuário no período
      const userTransactions = await db
        .select()
        .from(transactions)
        .where(
          and(
            eq(transactions.userId, ctx.user.id),
            gte(transactions.date, input.startDate),
            lte(transactions.date, input.endDate)
          )
        );

      if (userTransactions.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Nenhuma transação encontrada no período",
        });
      }

      // Calcular totais
      const totalIncome = userTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const totalExpense = userTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      // Agrupar por categoria
      const categoriesMap = new Map<string, number>();
      userTransactions
        .filter((t) => t.type === "expense")
        .forEach((t) => {
          const category = t.category || "Sem categoria";
          categoriesMap.set(category, (categoriesMap.get(category) || 0) + Number(t.amount));
        });

      const categories = Array.from(categoriesMap.entries()).map(([name, amount]) => ({
        name,
        amount,
      }));

      // Cores para gráficos
      const colors = [
        "#10b981",
        "#3b82f6",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#ec4899",
        "#14b8a6",
        "#f97316",
      ];

      // Gerar gráficos
      const charts: Record<string, string> = {};

      if (input.format === "pie" || input.format === "all") {
        charts.pie = generatePieChart({
          labels: categories.map((c) => c.name),
          data: categories.map((c) => c.amount),
          colors: colors.slice(0, categories.length),
        });
      }

      if (input.format === "bar" || input.format === "all") {
        charts.bar = generateBarChart({
          labels: categories.map((c) => c.name),
          datasets: [
            {
              label: "Despesas",
              data: categories.map((c) => c.amount),
              backgroundColor: "#3b82f6",
            },
          ],
        });
      }

      if (input.format === "line" || input.format === "all") {
        // Agrupar por dia
        const dailyMap = new Map<string, number>();
        userTransactions
          .filter((t) => t.type === "expense")
          .forEach((t) => {
            const date = new Date(t.date).toLocaleDateString("pt-BR");
            dailyMap.set(date, (dailyMap.get(date) || 0) + Number(t.amount));
          });

        const sortedDates = Array.from(dailyMap.keys()).sort(
          (a, b) => new Date(a).getTime() - new Date(b).getTime()
        );

        charts.line = generateLineChart({
          labels: sortedDates,
          datasets: [
            {
              label: "Despesas Diárias",
              data: sortedDates.map((date) => dailyMap.get(date) || 0),
              borderColor: "#ef4444",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
            },
          ],
        });
      }

      // Gerar resumo em texto
      const textSummary = generateTextSummary(totalIncome, totalExpense, categories);
      const recommendations = generateRecommendations(categories, totalExpense);

      return {
        success: true,
        charts,
        textSummary,
        recommendations,
        stats: {
          totalIncome,
          totalExpense,
          balance: totalIncome - totalExpense,
          transactionCount: userTransactions.length,
          categoryCount: categories.length,
        },
      };
    }),

  // Obter relatórios salvos
  getSavedReports: protectedProcedure.query(async ({ ctx }) => {
    // TODO: Implementar tabela de relatórios salvos
    return [];
  }),

  // Salvar relatório
  saveReport: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        startDate: z.date(),
        endDate: z.date(),
        format: z.enum(["pie", "bar", "line", "all"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Implementar salvamento de relatórios
      return {
        success: true,
        reportId: "report_" + Date.now(),
      };
    }),

  // Exportar relatório como PDF
  exportReportPDF: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Implementar exportação para PDF
      return {
        success: true,
        pdfUrl: "/reports/report_" + Date.now() + ".pdf",
      };
    }),

  // Exportar relatório como CSV
  exportReportCSV: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Implementar exportação para CSV
      return {
        success: true,
        csvUrl: "/reports/report_" + Date.now() + ".csv",
      };
    }),

  // Processar mensagem de áudio do WhatsApp
  processAudioMessage: protectedProcedure
    .input(
      z.object({
        audioUrl: z.string(),
        phoneNumber: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Implementar transcrição de áudio com IA
      // 1. Baixar arquivo de áudio
      // 2. Transcrever com Whisper ou similar
      // 3. Processar comando (ex: "relatório de gastos")
      // 4. Gerar gráfico
      // 5. Enviar resposta via WhatsApp

      return {
        success: true,
        message: "Áudio processado com sucesso",
        transcription: "Relatório de gastos do mês",
      };
    }),

  // Processar imagem de extrato do WhatsApp
  processExtractImage: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string(),
        phoneNumber: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Implementar OCR de extratos com IA
      // 1. Baixar imagem
      // 2. Processar com OCR (Tesseract ou Vision API)
      // 3. Extrair dados de transações
      // 4. Salvar no banco de dados
      // 5. Enviar confirmação via WhatsApp

      return {
        success: true,
        message: "Extrato processado com sucesso",
        transactionsExtracted: 0,
      };
    }),
});
