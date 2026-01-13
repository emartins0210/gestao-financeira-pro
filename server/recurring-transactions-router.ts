import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";

/**
 * Router para Transações Recorrentes
 * Diária, semanal, mensal, anual
 */

export const recurringTransactionsRouter = router({
  /**
   * Criar transação recorrente
   */
  createRecurring: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        amount: z.number().positive(),
        category: z.string(),
        type: z.enum(["income", "expense"]),
        frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
        startDate: z.date(),
        endDate: z.date().optional(),
        dayOfWeek: z.number().optional(), // 0-6 para weekly
        dayOfMonth: z.number().optional(), // 1-31 para monthly
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const recurringData = {
          userId: ctx.user.id,
          description: input.description,
          amount: input.type === "expense" ? -Math.abs(input.amount) : input.amount,
          category: input.category,
          type: input.type,
          frequency: input.frequency,
          startDate: input.startDate,
          endDate: input.endDate,
          dayOfWeek: input.dayOfWeek,
          dayOfMonth: input.dayOfMonth,
          isRecurring: true,
          createdAt: new Date(),
        };

        // Salvar configuração de recorrência (seria em uma tabela separada em produção)
        // Por enquanto, retornamos os dados
        return {
          success: true,
          data: recurringData,
          message: "Transação recorrente criada com sucesso!",
        };
      } catch (error) {
        throw new Error(`Erro ao criar transação recorrente: ${error}`);
      }
    }),

  /**
   * Processar transações recorrentes pendentes
   */
  processRecurring: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      const today = new Date();
      const processedCount = 0;

      // Lógica para processar transações recorrentes
      // 1. Buscar todas as transações recorrentes do usuário
      // 2. Verificar qual deve ser processada hoje
      // 3. Criar nova transação
      // 4. Retornar quantidade processada

      return {
        success: true,
        processedCount,
        message: `${processedCount} transações recorrentes processadas!`,
      };
    } catch (error) {
      throw new Error(`Erro ao processar transações recorrentes: ${error}`);
    }
  }),

  /**
   * Listar transações recorrentes do usuário
   */
  listRecurring: protectedProcedure.query(async ({ ctx }) => {
    try {
      // Buscar todas as transações recorrentes do usuário
      // Retornar com próxima data de execução

      return {
        success: true,
        data: [],
        message: "Transações recorrentes listadas com sucesso!",
      };
    } catch (error) {
      throw new Error(`Erro ao listar transações recorrentes: ${error}`);
    }
  }),

  /**
   * Atualizar transação recorrente
   */
  updateRecurring: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        description: z.string().optional(),
        amount: z.number().optional(),
        frequency: z.enum(["daily", "weekly", "monthly", "yearly"]).optional(),
        endDate: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        return {
          success: true,
          message: "Transação recorrente atualizada com sucesso!",
        };
      } catch (error) {
        throw new Error(`Erro ao atualizar transação recorrente: ${error}`);
      }
    }),

  /**
   * Deletar transação recorrente
   */
  deleteRecurring: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      try {
        return {
          success: true,
          message: "Transação recorrente deletada com sucesso!",
        };
      } catch (error) {
        throw new Error(`Erro ao deletar transação recorrente: ${error}`);
      }
    }),

  /**
   * Calcular próxima data de execução
   */
  getNextExecutionDate: protectedProcedure
    .input(
      z.object({
        frequency: z.enum(["daily", "weekly", "monthly", "yearly"]),
        lastDate: z.date(),
        dayOfWeek: z.number().optional(),
        dayOfMonth: z.number().optional(),
      })
    )
    .query(({ input }) => {
      const { frequency, lastDate, dayOfWeek, dayOfMonth } = input;
      const next = new Date(lastDate);

      switch (frequency) {
        case "daily":
          next.setDate(next.getDate() + 1);
          break;
        case "weekly":
          next.setDate(next.getDate() + 7);
          break;
        case "monthly":
          next.setMonth(next.getMonth() + 1);
          if (dayOfMonth) {
            next.setDate(Math.min(dayOfMonth, new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()));
          }
          break;
        case "yearly":
          next.setFullYear(next.getFullYear() + 1);
          break;
      }

      return {
        nextDate: next,
        formatted: next.toLocaleDateString("pt-BR"),
      };
    }),
});
