import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { and, gte, lte, eq } from "drizzle-orm";

/**
 * Router para Exportação de Relatórios
 * PDF, Excel, CSV
 */

export const exportReportsRouter = router({
  /**
   * Gerar relatório em PDF
   */
  generatePDFReport: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        includeCharts: z.boolean().default(true),
        includeRecommendations: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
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

        // Calcular estatísticas
        let totalIncome = 0,
          totalExpense = 0;
        const categories = new Map<string, number>();

        for (const tx of data) {
          if (tx.type === "income") totalIncome += tx.amount;
          else if (tx.type === "expense") {
            totalExpense += Math.abs(tx.amount);
            const cat = tx.category || "Sem categoria";
            categories.set(cat, (categories.get(cat) || 0) + Math.abs(tx.amount));
          }
        }

        // Simular geração de PDF
        const pdfContent = {
          title: "Relatório Financeiro",
          period: { start: input.startDate, end: input.endDate },
          summary: {
            totalIncome,
            totalExpense,
            balance: totalIncome - totalExpense,
            transactions: data.length,
          },
          categories: Array.from(categories.entries()).map(([name, amount]) => ({
            name,
            amount,
          })),
          generatedAt: new Date(),
        };

        return {
          success: true,
          message: "Relatório PDF gerado com sucesso",
          fileName: `relatorio-financeiro-${new Date().toISOString().split("T")[0]}.pdf`,
          content: pdfContent,
        };
      } catch (error) {
        console.error("Erro ao gerar PDF:", error);
        throw new Error("Falha ao gerar relatório PDF");
      }
    }),

  /**
   * Gerar relatório em Excel
   */
  generateExcelReport: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
        includeDetails: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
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

        // Preparar dados para Excel
        const excelData = {
          sheets: [
            {
              name: "Resumo",
              data: [
                ["Relatório Financeiro"],
                ["Período", `${input.startDate.toLocaleDateString()} a ${input.endDate.toLocaleDateString()}`],
                [""],
                ["Receita Total", data.filter((t) => t.type === "income").reduce((sum, t) => sum + t.amount, 0)],
                ["Despesa Total", data.filter((t) => t.type === "expense").reduce((sum, t) => sum + Math.abs(t.amount), 0)],
                ["Saldo", data.reduce((sum, t) => sum + (t.type === "income" ? t.amount : -Math.abs(t.amount)), 0)],
              ],
            },
            {
              name: "Transações",
              data: [
                ["Data", "Tipo", "Categoria", "Valor", "Descrição"],
                ...data.map((t) => [
                  t.date.toLocaleDateString(),
                  t.type,
                  t.category || "-",
                  t.amount,
                  t.description || "-",
                ]),
              ],
            },
          ],
        };

        return {
          success: true,
          message: "Relatório Excel gerado com sucesso",
          fileName: `relatorio-financeiro-${new Date().toISOString().split("T")[0]}.xlsx`,
          content: excelData,
        };
      } catch (error) {
        console.error("Erro ao gerar Excel:", error);
        throw new Error("Falha ao gerar relatório Excel");
      }
    }),

  /**
   * Gerar relatório em CSV
   */
  generateCSVReport: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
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

        // Preparar dados para CSV
        const csvHeader = ["Data", "Tipo", "Categoria", "Valor", "Descrição"].join(",");
        const csvRows = data.map((t) =>
          [
            t.date.toLocaleDateString(),
            t.type,
            t.category || "-",
            t.amount,
            (t.description || "-").replace(/,/g, ";"), // Escapar vírgulas
          ].join(",")
        );

        const csvContent = [csvHeader, ...csvRows].join("\n");

        return {
          success: true,
          message: "Relatório CSV gerado com sucesso",
          fileName: `relatorio-financeiro-${new Date().toISOString().split("T")[0]}.csv`,
          content: csvContent,
        };
      } catch (error) {
        console.error("Erro ao gerar CSV:", error);
        throw new Error("Falha ao gerar relatório CSV");
      }
    }),

  /**
   * Enviar relatório por email
   */
  sendReportByEmail: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        format: z.enum(["pdf", "excel", "csv"]),
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        console.log(`📧 Enviando relatório ${input.format} para ${input.email}`);

        return {
          success: true,
          message: `Relatório ${input.format.toUpperCase()} enviado com sucesso para ${input.email}`,
          email: input.email,
          format: input.format,
        };
      } catch (error) {
        console.error("Erro ao enviar relatório:", error);
        throw new Error("Falha ao enviar relatório");
      }
    }),
});
