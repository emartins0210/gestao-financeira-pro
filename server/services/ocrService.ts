import axios from "axios";
import * as fs from "fs";
import * as path from "path";

export interface ExtractedTransaction {
  date: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  category?: string;
}

/**
 * Processar imagem de extrato usando Vision API
 */
export async function processExtractImage(imageUrl: string): Promise<ExtractedTransaction[]> {
  try {
    // Baixar imagem
    const imageBuffer = await downloadFile(imageUrl);
    const base64Image = imageBuffer.toString("base64");

    // Enviar para OpenAI Vision API
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4-vision-preview",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
              {
                type: "text",
                text: `Analise esta imagem de extrato bancário e extraia as transações em formato JSON.
                
Retorne um array JSON com as seguintes informações para cada transação:
{
  "date": "DD/MM/YYYY",
  "description": "descrição da transação",
  "amount": número (sem símbolos),
  "type": "income" ou "expense",
  "category": "categoria estimada"
}

Responda APENAS com o JSON, sem explicações adicionais.`,
              },
            ],
          },
        ],
        max_tokens: 2000,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    // Parsear resposta
    const content = response.data.choices[0].message.content;
    const transactions = JSON.parse(content);

    return transactions;
  } catch (error) {
    console.error("Erro ao processar imagem:", error);
    throw new Error("Falha ao processar imagem de extrato");
  }
}

/**
 * Validar transações extraídas
 */
export function validateTransactions(transactions: ExtractedTransaction[]): {
  valid: ExtractedTransaction[];
  invalid: Array<{ transaction: ExtractedTransaction; reason: string }>;
} {
  const valid: ExtractedTransaction[] = [];
  const invalid: Array<{ transaction: ExtractedTransaction; reason: string }> = [];

  transactions.forEach((transaction) => {
    // Validar data
    if (!isValidDate(transaction.date)) {
      invalid.push({
        transaction,
        reason: "Data inválida",
      });
      return;
    }

    // Validar descrição
    if (!transaction.description || transaction.description.trim().length === 0) {
      invalid.push({
        transaction,
        reason: "Descrição vazia",
      });
      return;
    }

    // Validar valor
    if (transaction.amount <= 0) {
      invalid.push({
        transaction,
        reason: "Valor inválido",
      });
      return;
    }

    // Validar tipo
    if (!["income", "expense"].includes(transaction.type)) {
      invalid.push({
        transaction,
        reason: "Tipo de transação inválido",
      });
      return;
    }

    valid.push(transaction);
  });

  return { valid, invalid };
}

/**
 * Categorizar transação automaticamente
 */
export function categorizeTransaction(description: string): string {
  const lowerDescription = description.toLowerCase();

  // Alimentação
  if (
    lowerDescription.includes("restaurante") ||
    lowerDescription.includes("comida") ||
    lowerDescription.includes("supermercado") ||
    lowerDescription.includes("padaria")
  ) {
    return "Alimentação";
  }

  // Transporte
  if (
    lowerDescription.includes("uber") ||
    lowerDescription.includes("táxi") ||
    lowerDescription.includes("ônibus") ||
    lowerDescription.includes("combustível")
  ) {
    return "Transporte";
  }

  // Saúde
  if (
    lowerDescription.includes("farmácia") ||
    lowerDescription.includes("médico") ||
    lowerDescription.includes("hospital") ||
    lowerDescription.includes("saúde")
  ) {
    return "Saúde";
  }

  // Educação
  if (
    lowerDescription.includes("escola") ||
    lowerDescription.includes("curso") ||
    lowerDescription.includes("educação") ||
    lowerDescription.includes("livro")
  ) {
    return "Educação";
  }

  // Entretenimento
  if (
    lowerDescription.includes("cinema") ||
    lowerDescription.includes("netflix") ||
    lowerDescription.includes("spotify") ||
    lowerDescription.includes("jogo")
  ) {
    return "Entretenimento";
  }

  // Utilidades
  if (
    lowerDescription.includes("água") ||
    lowerDescription.includes("luz") ||
    lowerDescription.includes("internet") ||
    lowerDescription.includes("telefone")
  ) {
    return "Utilidades";
  }

  // Moradia
  if (
    lowerDescription.includes("aluguel") ||
    lowerDescription.includes("condomínio") ||
    lowerDescription.includes("imóvel")
  ) {
    return "Moradia";
  }

  return "Outros";
}

/**
 * Baixar arquivo de URL
 */
async function downloadFile(url: string): Promise<Buffer> {
  const response = await axios.get(url, {
    responseType: "arraybuffer",
  });
  return Buffer.from(response.data);
}

/**
 * Validar formato de data
 */
function isValidDate(dateString: string): boolean {
  const dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;
  if (!dateRegex.test(dateString)) {
    return false;
  }

  const [day, month, year] = dateString.split("/").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}
