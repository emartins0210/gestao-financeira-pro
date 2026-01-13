import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { db } from "../db";
import {
  users,
  transactions,
  platformMetrics,
  administrators,
} from "../../drizzle/schema";
import { eq, gte, lte, and } from "drizzle-orm";
import PDFDocument from "pdfkit";
import { Readable } from "stream";

/**
 * Router para exportação de relatórios em PDF e CSV
 */
export const exportRouter = router({
  /**
   * Exportar relatório em PDF
   */
  exportToPdf: publicProcedure
    .input(
      z.object({
        reportType: z.enum(["daily", "weekly", "monthly"]),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Obter dados para o relatório
        const platformMetricsData = await db
          .select()
          .from(platformMetrics)
          .limit(100);

        const totalUsers = await db.select().from(users);
        const totalTransactions = await db.select().from(transactions);

        // Criar documento PDF
        const doc = new PDFDocument();
        const buffers: Buffer[] = [];

        doc.on("data", (chunk) => buffers.push(chunk));

        // Header
        doc.fontSize(24).font("Helvetica-Bold").text("Gestor Financeiro Pro", 50, 50);
        doc.fontSize(14).font("Helvetica").text(`Relatório ${input.reportType}`, 50, 80);
        doc.fontSize(10).text(`Data: ${new Date().toLocaleDateString("pt-BR")}`, 50, 100);

        // Separador
        doc.moveTo(50, 120).lineTo(550, 120).stroke();

        // Seção de Métricas
        doc.fontSize(14).font("Helvetica-Bold").text("Métricas Principais", 50, 140);

        let yPosition = 170;
        doc.fontSize(11).font("Helvetica");
        doc.text(`Total de Usuários: ${totalUsers.length}`, 50, yPosition);
        yPosition += 20;
        doc.text(`Total de Transações: ${totalTransactions.length}`, 50, yPosition);
        yPosition += 20;

        // Seção de Histórico de Métricas
        doc.fontSize(14).font("Helvetica-Bold").text("Histórico de Métricas", 50, yPosition + 20);
        yPosition += 50;

        doc.fontSize(10);
        doc.text("Tipo", 50, yPosition);
        doc.text("Valor", 200, yPosition);
        doc.text("Período", 300, yPosition);
        doc.text("Data", 400, yPosition);

        yPosition += 20;
        doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
        yPosition += 10;

        platformMetricsData.slice(0, 10).forEach((metric) => {
          doc.text(metric.metricType, 50, yPosition);
          doc.text(metric.metricValue.toString(), 200, yPosition);
          doc.text(metric.period, 300, yPosition);
          doc.text(new Date(metric.timestamp).toLocaleDateString("pt-BR"), 400, yPosition);
          yPosition += 15;
        });

        // Footer
        doc.fontSize(8).text("Relatório gerado automaticamente pelo Gestor Financeiro Pro", 50, 750);

        doc.end();

        return new Promise((resolve, reject) => {
          doc.on("end", () => {
            const pdfBuffer = Buffer.concat(buffers);
            resolve({
              success: true,
              buffer: pdfBuffer.toString("base64"),
              filename: `relatorio-${input.reportType}-${Date.now()}.pdf`,
            });
          });
          doc.on("error", reject);
        });
      } catch (error) {
        throw new Error(`Erro ao exportar PDF: ${error}`);
      }
    }),

  /**
   * Exportar relatório em CSV
   */
  exportToCsv: publicProcedure
    .input(
      z.object({
        reportType: z.enum(["users", "transactions", "metrics"]),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        let csvContent = "";
        let data: any[] = [];

        if (input.reportType === "users") {
          data = await db.select().from(users);
          csvContent = "ID,Nome,Email,Tipo de Usuário,Data de Criação\n";
          data.forEach((user) => {
            csvContent += `${user.id},"${user.name}","${user.email}","${user.userType}","${new Date(user.createdAt).toLocaleDateString("pt-BR")}"\n`;
          });
        } else if (input.reportType === "transactions") {
          data = await db.select().from(transactions);
          csvContent = "ID,Usuário,Tipo,Categoria,Valor,Data,Status\n";
          data.forEach((transaction) => {
            csvContent += `${transaction.id},${transaction.userId},"${transaction.type}","${transaction.category}","${transaction.amount}","${new Date(transaction.date).toLocaleDateString("pt-BR")}","${transaction.status}"\n`;
          });
        } else if (input.reportType === "metrics") {
          data = await db.select().from(platformMetrics);
          csvContent = "Tipo de Métrica,Valor,Período,Data\n";
          data.forEach((metric) => {
            csvContent += `"${metric.metricType}","${metric.metricValue}","${metric.period}","${new Date(metric.timestamp).toLocaleDateString("pt-BR")}"\n`;
          });
        }

        return {
          success: true,
          csv: csvContent,
          filename: `relatorio-${input.reportType}-${Date.now()}.csv`,
        };
      } catch (error) {
        throw new Error(`Erro ao exportar CSV: ${error}`);
      }
    }),

  /**
   * Exportar dados de usuários em CSV
   */
  exportUsersCsv: publicProcedure.mutation(async () => {
    try {
      const users_data = await db.select().from(users);

      let csvContent = "ID,Nome,Email,Tipo de Usuário,Função,Data de Criação,Último Acesso\n";
      users_data.forEach((user) => {
        csvContent += `${user.id},"${user.name}","${user.email}","${user.userType}","${user.role}","${new Date(user.createdAt).toLocaleDateString("pt-BR")}","${new Date(user.lastSignedIn).toLocaleDateString("pt-BR")}"\n`;
      });

      return {
        success: true,
        csv: csvContent,
        filename: `usuarios-${Date.now()}.csv`,
      };
    } catch (error) {
      throw new Error(`Erro ao exportar usuários: ${error}`);
    }
  }),

  /**
   * Exportar dados de transações em CSV
   */
  exportTransactionsCsv: publicProcedure
    .input(
      z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        let query = db.select().from(transactions);

        if (input.startDate && input.endDate) {
          query = query.where(
            and(
              gte(transactions.date, input.startDate),
              lte(transactions.date, input.endDate)
            )
          );
        }

        const transactions_data = await query;

        let csvContent = "ID,Usuário,Tipo,Categoria,Descrição,Valor,Data,Status\n";
        transactions_data.forEach((transaction) => {
          csvContent += `${transaction.id},${transaction.userId},"${transaction.type}","${transaction.category}","${transaction.description}","${transaction.amount}","${new Date(transaction.date).toLocaleDateString("pt-BR")}","${transaction.status}"\n`;
        });

        return {
          success: true,
          csv: csvContent,
          filename: `transacoes-${Date.now()}.csv`,
        };
      } catch (error) {
        throw new Error(`Erro ao exportar transações: ${error}`);
      }
    }),

  /**
   * Exportar dados de métricas em CSV
   */
  exportMetricsCsv: publicProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const daysAgo = new Date(Date.now() - input.days * 24 * 60 * 60 * 1000);

        const metrics_data = await db
          .select()
          .from(platformMetrics)
          .where(gte(platformMetrics.timestamp, daysAgo));

        let csvContent = "Tipo de Métrica,Valor,Período,Data,Hora\n";
        metrics_data.forEach((metric) => {
          const date = new Date(metric.timestamp);
          csvContent += `"${metric.metricType}","${metric.metricValue}","${metric.period}","${date.toLocaleDateString("pt-BR")}","${date.toLocaleTimeString("pt-BR")}"\n`;
        });

        return {
          success: true,
          csv: csvContent,
          filename: `metricas-${Date.now()}.csv`,
        };
      } catch (error) {
        throw new Error(`Erro ao exportar métricas: ${error}`);
      }
    }),
});


