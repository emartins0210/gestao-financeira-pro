import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { db } from "./db";
import { transactions } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Router para gerenciar uploads de extratos bancários e boletos
 * Usa transações com metadados para armazenar informações
 */
export const bankStatementRouter = router({
  /**
   * Upload de extrato bancário (foto ou PDF)
   * Processa automaticamente e extrai transações
   */
  uploadStatement: publicProcedure
    .input(
      z.object({
        fileName: z.string(),
        fileData: z.string(), // base64
        fileType: z.enum(["pdf", "jpg", "png"]),
        bankName: z.string(),
        statementDate: z.date(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Criar transação de referência para o extrato
        const [statement] = await db
          .insert(transactions)
          .values({
            type: "transfer",
            amount: 0,
            description: `Extrato ${input.bankName} - ${input.statementDate.toLocaleDateString("pt-BR")}`,
            date: input.statementDate,
            category: "Extratos Bancários",
            createdAt: new Date(),
          })
          .returning();

        // Simular extração de dados (em produção usar OCR real)
        const extractedData = await extractStatementData(input.fileType);

        // Inserir transações extraídas
        for (const txn of extractedData.transactions) {
          await db.insert(transactions).values({
            type: txn.type as "income" | "expense" | "transfer",
            amount: txn.amount,
            description: txn.description,
            date: txn.date,
            category: txn.category || "Outros",
            createdAt: new Date(),
          });
        }

        return {
          success: true,
          statementId: statement.id,
          transactionsCount: extractedData.transactions.length,
          message: "Extrato processado com sucesso",
        };
      } catch (error) {
        console.error("Erro ao processar extrato:", error);
        throw new Error("Falha ao processar extrato bancário");
      }
    }),

  /**
   * Extrair dados de boleto (código de barras)
   * Processa boleto e cria transação com alerta
   */
  processBoleto: publicProcedure
    .input(
      z.object({
        boletoCode: z.string(), // Código de barras do boleto
        amount: z.number(),
        dueDate: z.date(),
        creditor: z.string(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Validar código de barras (formato brasileiro)
        const isValid = validateBoletoCode(input.boletoCode);
        if (!isValid) {
          throw new Error("Código de boleto inválido");
        }

        // Criar transação com tipo "boleto"
        const [transaction] = await db
          .insert(transactions)
          .values({
            type: "expense",
            amount: input.amount,
            description: `Boleto - ${input.creditor}: ${input.description || ""}`,
            date: input.dueDate,
            category: "Boletos",
            createdAt: new Date(),
          })
          .returning();

        // Criar alerta automático para 1 dia antes do vencimento
        const alertDate = new Date(input.dueDate);
        alertDate.setDate(alertDate.getDate() - 1);

        await db.insert(transactions).values({
          type: "expense",
          amount: input.amount,
          description: `⏰ ALERTA: Boleto de R$ ${input.amount.toFixed(2)} vence amanhã`,
          date: alertDate,
          category: "Alertas",
          createdAt: new Date(),
        });

        return {
          success: true,
          transactionId: transaction.id,
          message: "Boleto registrado com alerta automático",
          alertDate: alertDate.toISOString(),
        };
      } catch (error) {
        console.error("Erro ao processar boleto:", error);
        throw new Error("Falha ao processar boleto");
      }
    }),

  /**
   * Listar extratos processados
   */
  listStatements: publicProcedure.query(async () => {
    return await db.query.transactions.findMany({
      where: eq(transactions.category, "Extratos Bancários"),
      orderBy: (t) => t.date,
    });
  }),

  /**
   * Listar boletos pendentes
   */
  listBoletos: publicProcedure.query(async () => {
    return await db.query.transactions.findMany({
      where: eq(transactions.category, "Boletos"),
      orderBy: (t) => t.date,
    });
  }),

  /**
   * Listar alertas de pagamento
   */
  listAlerts: publicProcedure.query(async () => {
    return await db.query.transactions.findMany({
      where: eq(transactions.category, "Alertas"),
      orderBy: (t) => t.date,
    });
  }),
});

/**
 * Funções auxiliares
 */

/**
 * Extrair dados de um extrato bancário usando OCR
 * Em produção, usar Tesseract.js ou AWS Textract
 */
async function extractStatementData(fileType: string): Promise<{
  transactions: Array<{
    date: Date;
    description: string;
    amount: number;
    type: "income" | "expense" | "transfer";
    category?: string;
  }>;
}> {
  // Simulação - em produção implementar OCR real
  // Exemplo de retorno estruturado
  return {
    transactions: [
      {
        date: new Date(),
        description: "Transação exemplo do extrato",
        amount: 100.0,
        type: "expense",
        category: "Diversos",
      },
    ],
  };
}

/**
 * Validar código de barras de boleto brasileiro
 * Formato: 5 dígitos banco + 4 dígitos sequência + 1 dígito verificador + 10 dígitos data + 10 dígitos valor + 10 dígitos nosso número
 */
function validateBoletoCode(code: string): boolean {
  // Remover caracteres especiais
  const cleanCode = code.replace(/[^0-9]/g, "");

  // Validar comprimento (47 dígitos)
  if (cleanCode.length !== 47) {
    return false;
  }

  // Validar dígito verificador (posição 4)
  const verifierDigit = parseInt(cleanCode[4]);
  const calculatedDigit = calculateBoletoVerifierDigit(cleanCode);

  return verifierDigit === calculatedDigit;
}

/**
 * Calcular dígito verificador de boleto
 * Usa módulo 11 com sequência 2-7
 */
function calculateBoletoVerifierDigit(code: string): number {
  const sequence = "2379865432797865432797865432797865432797865432";
  let sum = 0;

  for (let i = 0; i < 47; i++) {
    if (i !== 4) {
      // Pular posição do dígito verificador
      sum += parseInt(code[i]) * parseInt(sequence[i]);
    }
  }

  const remainder = sum % 11;
  const digit = 11 - remainder;

  return digit === 0 || digit === 10 ? 0 : digit;
}

/**
 * Extrair informações do código de barras
 */
export function parseBoletoCode(code: string) {
  const cleanCode = code.replace(/[^0-9]/g, "");

  if (cleanCode.length !== 47) {
    throw new Error("Código de boleto inválido");
  }

  return {
    banco: cleanCode.substring(0, 3),
    sequencia: cleanCode.substring(3, 8),
    dv: cleanCode.substring(4, 5),
    dataVencimento: cleanCode.substring(33, 37),
    valor: parseInt(cleanCode.substring(37, 47)) / 100,
    nossoNumero: cleanCode.substring(37, 47),
  };
}
