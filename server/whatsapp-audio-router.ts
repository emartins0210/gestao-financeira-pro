import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { invokeLLM } from "./_core/llm";

// Router para processar áudio do WhatsApp
export const whatsappAudioRouter = router({
  // Processar áudio e converter para texto
  processAudio: protectedProcedure
    .input(
      z.object({
        audioUrl: z.string(),
        phoneNumber: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Aqui você integraria com um serviço de speech-to-text
        // Por enquanto, simulamos a transcrição
        const transcription = await transcribeAudio(input.audioUrl);

        // Classificar automaticamente como PF ou PME
        const classification = await classifyTransaction(transcription);

        // Extrair informações da transação
        const transactionData = await extractTransactionData(
          transcription,
          classification
        );

        // Salvar transação no banco
        const result = await db.insert(transactions).values({
          userId: ctx.user.id,
          type: transactionData.type,
          description: transactionData.description,
          amount: transactionData.amount.toString(),
          category: transactionData.category,
          date: new Date(),
        });

        return {
          success: true,
          transactionId: result.insertId,
          classification: classification.type,
          amount: transactionData.amount,
          description: transactionData.description,
          message: `✅ Transação registrada!\n\n💰 ${transactionData.type === "income" ? "Receita" : "Despesa"}: R$ ${transactionData.amount.toFixed(2)}\n📝 ${transactionData.description}\n🏷️ ${transactionData.category}`,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao processar áudio",
        });
      }
    }),

  // Classificar transação como PF ou PME
  classifyTransaction: protectedProcedure
    .input(
      z.object({
        description: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const classification = await classifyTransaction(input.description);

        return {
          type: classification.type,
          confidence: classification.confidence,
          reason: classification.reason,
        };
      } catch (error) {
        return {
          type: "pf",
          confidence: 0.5,
          reason: "Classificação padrão por erro",
        };
      }
    }),

  // Extrair informações de transação de texto livre
  extractTransactionInfo: protectedProcedure
    .input(
      z.object({
        text: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const transactionData = await extractTransactionData(input.text, {
          type: "pf",
          confidence: 1,
          reason: "Manual",
        });

        return transactionData;
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao extrair informações",
        });
      }
    }),

  // Salvar transação manualmente
  saveTransaction: protectedProcedure
    .input(
      z.object({
        type: z.enum(["income", "expense", "transfer"]),
        description: z.string(),
        amount: z.number(),
        category: z.string(),
        date: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const result = await db.insert(transactions).values({
          userId: ctx.user.id,
          type: input.type,
          description: input.description,
          amount: input.amount.toString(),
          category: input.category,
          date: input.date || new Date(),
        });

        return {
          success: true,
          transactionId: result.insertId,
          message: `✅ Transação salva com sucesso!`,
        };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao salvar transação",
        });
      }
    }),

  // Obter sugestões de resposta para WhatsApp
  getWhatsAppResponse: protectedProcedure
    .input(
      z.object({
        transactionType: z.enum(["income", "expense", "transfer"]),
        amount: z.number(),
        category: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const responses: Record<string, Record<string, string>> = {
        income: {
          Salário: `💰 Ótimo! Recebi sua receita de R$ ${input.amount.toFixed(2)} em ${input.category}. Seu saldo foi atualizado!`,
          Freelance: `🎯 Excelente! Registrei seu ganho de R$ ${input.amount.toFixed(2)} de ${input.category}. Parabéns!`,
          Investimentos: `📈 Ótimo retorno! Sua receita de R$ ${input.amount.toFixed(2)} foi registrada em ${input.category}.`,
          "Outros Recebimentos": `✅ Recebi R$ ${input.amount.toFixed(2)} em ${input.category}. Transação salva!`,
        },
        expense: {
          Alimentação: `🍔 Registrei sua despesa de R$ ${input.amount.toFixed(2)} em ${input.category}. Cuidado com os gastos!`,
          Transporte: `🚗 Anotei R$ ${input.amount.toFixed(2)} em ${input.category}. Boa viagem!`,
          Moradia: `🏠 Registrei R$ ${input.amount.toFixed(2)} em ${input.category}.`,
          Saúde: `💊 Anotei R$ ${input.amount.toFixed(2)} em ${input.category}. Cuide-se!`,
          Educação: `📚 Registrei R$ ${input.amount.toFixed(2)} em ${input.category}. Investimento no conhecimento!`,
          Entretenimento: `🎬 Anotei R$ ${input.amount.toFixed(2)} em ${input.category}. Aproveite!`,
          Compras: `🛍️ Registrei R$ ${input.amount.toFixed(2)} em ${input.category}.`,
          "Contas e Impostos": `📋 Anotei R$ ${input.amount.toFixed(2)} em ${input.category}.`,
          Outros: `✅ Registrei R$ ${input.amount.toFixed(2)} em ${input.category}.`,
        },
        transfer: {
          "Transferência": `💸 Registrei transferência de R$ ${input.amount.toFixed(2)}. Transação concluída!`,
        },
      };

      const typeResponses = responses[input.transactionType];
      const response =
        typeResponses?.[input.category] ||
        `✅ Registrei R$ ${input.amount.toFixed(2)} em ${input.category}.`;

      return { message: response };
    }),
});

// Funções auxiliares

async function transcribeAudio(audioUrl: string): Promise<string> {
  // Simulação de transcrição
  // Em produção, você usaria um serviço como Google Speech-to-Text ou Deepgram
  console.log(`[Audio] Transcrevendo: ${audioUrl}`);

  // Simulamos uma transcrição
  const transcriptions = [
    "Recebi dois mil reais de consultoria da empresa",
    "Gastei cinquenta reais no cinema pessoal",
    "Vendi um produto por quinhentos reais",
    "Comprei material de escritório por duzentos reais",
  ];

  return transcriptions[Math.floor(Math.random() * transcriptions.length)];
}

interface ClassificationResult {
  type: "pf" | "pme";
  confidence: number;
  reason: string;
}

async function classifyTransaction(
  description: string
): Promise<ClassificationResult> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `Você é um assistente de classificação financeira. Analise a descrição da transação e classifique como:
          - "pf" (Pessoa Física): transações pessoais, compras pessoais, gastos do dia a dia
          - "pme" (PME/Pessoa Jurídica): transações comerciais, vendas, compras para negócio, receitas de empresa
          
          Responda em JSON: {"type": "pf" ou "pme", "confidence": 0-1, "reason": "explicação"}
          
          Descrição: ${description}`,
        },
        {
          role: "user",
          content: `Classifique esta transação: ${description}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content || "{}";

    try {
      const parsed = JSON.parse(content);
      return {
        type: parsed.type || "pf",
        confidence: parsed.confidence || 0.5,
        reason: parsed.reason || "Classificação automática",
      };
    } catch {
      // Se não conseguir fazer parse, tenta detectar palavras-chave
      const pmeKeywords = [
        "empresa",
        "negócio",
        "venda",
        "cliente",
        "fornecedor",
        "fatura",
        "nota fiscal",
        "cnpj",
        "comercial",
        "produto",
      ];
      const isPME = pmeKeywords.some((keyword) =>
        description.toLowerCase().includes(keyword)
      );

      return {
        type: isPME ? "pme" : "pf",
        confidence: 0.7,
        reason: "Classificação por palavras-chave",
      };
    }
  } catch (error) {
    console.error("Erro ao classificar:", error);
    return {
      type: "pf",
      confidence: 0.5,
      reason: "Erro na classificação, usando padrão",
    };
  }
}

interface TransactionData {
  type: "income" | "expense" | "transfer";
  description: string;
  amount: number;
  category: string;
}

async function extractTransactionData(
  description: string,
  classification: ClassificationResult
): Promise<TransactionData> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `Você é um assistente de extração de dados financeiros. Analise a descrição e extraia:
          - type: "income" (receita), "expense" (despesa) ou "transfer" (transferência)
          - amount: valor numérico em reais
          - category: categoria apropriada
          
          Para receitas: Salário, Freelance, Investimentos, Vendas, Outros Recebimentos
          Para despesas: Alimentação, Transporte, Moradia, Saúde, Educação, Entretenimento, Compras, Contas e Impostos, Outros
          
          Responda em JSON: {"type": "income/expense/transfer", "amount": número, "category": "categoria"}
          
          Descrição: ${description}`,
        },
        {
          role: "user",
          content: `Extraia os dados: ${description}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content || "{}";

    try {
      const parsed = JSON.parse(content);
      return {
        type: parsed.type || "expense",
        description: description,
        amount: parsed.amount || 0,
        category: parsed.category || "Outros",
      };
    } catch {
      // Fallback: tentar extrair valor com regex
      const amountMatch = description.match(/(\d+(?:[.,]\d{2})?)/);
      const amount = amountMatch ? parseFloat(amountMatch[1].replace(",", ".")) : 0;

      return {
        type: classification.type === "pme" ? "income" : "expense",
        description: description,
        amount: amount,
        category: "Outros",
      };
    }
  } catch (error) {
    console.error("Erro ao extrair dados:", error);
    return {
      type: "expense",
      description: description,
      amount: 0,
      category: "Outros",
    };
  }
}
