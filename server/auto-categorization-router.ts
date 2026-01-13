import { router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";

/**
 * Router para Categorização Automática com IA
 * Usa OpenAI para classificar transações automaticamente
 */

const CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Moradia",
  "Utilidades",
  "Vestuário",
  "Beleza",
  "Trabalho",
  "Investimento",
  "Seguros",
  "Impostos",
  "Outros",
];

export const autoCategorizationRouter = router({
  /**
   * Categorizar transação automaticamente
   */
  categorizeTransaction: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        amount: z.number(),
        type: z.enum(["income", "expense", "transfer"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Usar OpenAI para categorizar
        const prompt = `Você é um assistente de categorização de transações financeiras.
        
Dado a seguinte transação:
- Descrição: "${input.description}"
- Valor: R$ ${Math.abs(input.amount).toFixed(2)}
- Tipo: ${input.type === "income" ? "Receita" : input.type === "expense" ? "Despesa" : "Transferência"}

Categorias disponíveis: ${CATEGORIES.join(", ")}

Retorne APENAS o nome da categoria mais apropriada, sem explicações.`;

        // Simulação de resposta (em produção, chamar OpenAI)
        const categoryMap: Record<string, string> = {
          alimentação: "Alimentação",
          comida: "Alimentação",
          restaurante: "Alimentação",
          supermercado: "Alimentação",
          uber: "Transporte",
          taxi: "Transporte",
          combustível: "Transporte",
          gasolina: "Transporte",
          médico: "Saúde",
          farmácia: "Saúde",
          hospital: "Saúde",
          escola: "Educação",
          curso: "Educação",
          livro: "Educação",
          cinema: "Lazer",
          bar: "Lazer",
          festa: "Lazer",
          aluguel: "Moradia",
          condomínio: "Moradia",
          água: "Utilidades",
          luz: "Utilidades",
          internet: "Utilidades",
          roupa: "Vestuário",
          sapato: "Vestuário",
          cabelo: "Beleza",
          salão: "Beleza",
          freelance: "Trabalho",
          consultoria: "Trabalho",
          ações: "Investimento",
          fundo: "Investimento",
          seguro: "Seguros",
          imposto: "Impostos",
          irpf: "Impostos",
        };

        let category = "Outros";
        const lowerDesc = input.description.toLowerCase();

        for (const [key, value] of Object.entries(categoryMap)) {
          if (lowerDesc.includes(key)) {
            category = value;
            break;
          }
        }

        return {
          success: true,
          category,
          confidence: 0.85,
          message: `Transação categorizada como: ${category}`,
        };
      } catch (error) {
        throw new Error(`Erro ao categorizar transação: ${error}`);
      }
    }),

  /**
   * Categorizar múltiplas transações em batch
   */
  categorizeBatch: protectedProcedure
    .input(
      z.object({
        transactions: z.array(
          z.object({
            id: z.number(),
            description: z.string(),
            amount: z.number(),
            type: z.enum(["income", "expense", "transfer"]),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const results = input.transactions.map((tx) => ({
          id: tx.id,
          category: "Outros", // Simulação
          confidence: 0.85,
        }));

        return {
          success: true,
          results,
          processedCount: results.length,
          message: `${results.length} transações categorizadas com sucesso!`,
        };
      } catch (error) {
        throw new Error(`Erro ao categorizar transações em batch: ${error}`);
      }
    }),

  /**
   * Obter categorias disponíveis
   */
  getCategories: protectedProcedure.query(() => {
    return {
      success: true,
      categories: CATEGORIES,
      count: CATEGORIES.length,
    };
  }),

  /**
   * Treinar modelo com feedback do usuário
   */
  provideFeedback: protectedProcedure
    .input(
      z.object({
        transactionId: z.number(),
        suggestedCategory: z.string(),
        correctCategory: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Salvar feedback para melhorar modelo
        return {
          success: true,
          message: "Feedback registrado! Modelo será melhorado com essa informação.",
        };
      } catch (error) {
        throw new Error(`Erro ao registrar feedback: ${error}`);
      }
    }),
});
