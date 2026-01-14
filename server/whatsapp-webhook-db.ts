import { Router } from "express";
import { getDb } from "./db";
import { transactions } from "../drizzle/schema";

const router = Router();

interface WhatsAppMessage {
  object: string;
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        messages?: Array<{
          from: string;
          id: string;
          timestamp: string;
          type: string;
          text?: {
            body: string;
          };
        }>;
      };
    }>;
  }>;
}

// Classificar transação como PF ou PJ
function classifyTransaction(text: string): "pf" | "pme" {
  const pjKeywords = [
    "empresa",
    "consultoria",
    "cliente",
    "fatura",
    "venda",
    "fornecedor",
    "comercial",
  ];
  const pfKeywords = [
    "pessoal",
    "cinema",
    "lazer",
    "meu",
    "minha",
    "particular",
  ];

  const lowerText = text.toLowerCase();
  const pjCount = pjKeywords.filter((kw) => lowerText.includes(kw)).length;
  const pfCount = pfKeywords.filter((kw) => lowerText.includes(kw)).length;

  return pjCount > pfCount ? "pme" : "pf";
}

// Extrair informações da mensagem
function extractTransactionInfo(text: string) {
  const amountMatch = text.match(/(\d+(?:[.,]\d{2})?)/);
  const amount = amountMatch ? parseFloat(amountMatch[1].replace(",", ".")) : 0;

  const isIncome = /recebi|ganho|entrada|crédito|venda|receita/i.test(text);
  const type = isIncome ? "income" : "expense";

  const categoryMatch = text.match(/(?:de|em|para)\s+(\w+(?:\s+\w+)?)/i);
  const category = categoryMatch ? categoryMatch[1] : "Geral";

  return {
    amount,
    type,
    category,
    description: text.substring(0, 100),
  };
}

// POST /webhook/whatsapp
router.post("/webhook/whatsapp", async (req, res) => {
  try {
    const body: WhatsAppMessage = req.body;

    if (body.object !== "whatsapp_business_account") {
      res.status(400).send("Invalid webhook object");
      return;
    }

    // Processar mensagens
    for (const entry of body.entry) {
      for (const change of entry.changes) {
        const messages = change.value.messages;

        if (!messages) continue;

        for (const message of messages) {
          const messageText = message.text?.body || "";

          if (!messageText) continue;

          // Classificar transação
          const userType = classifyTransaction(messageText);

          // Extrair informações
          const transactionInfo = extractTransactionInfo(messageText);

          // Salvar no banco de dados
          const db = await getDb();
          if (!db) {
            console.error("Database connection failed");
            continue;
          }

          // Mapear para userId (por enquanto, usar userId = 1)
          const userId = 1;

          try {
            await db.insert(transactions).values({
              userId,
              description: transactionInfo.description || messageText,
              amount: (transactionInfo.amount || 0).toString(),
              type: transactionInfo.type || "expense",
              category: transactionInfo.category || "Geral",
              date: new Date(),
              createdAt: new Date(),
            });

            console.log("Transaction saved from WhatsApp:", {
              userId,
              amount: transactionInfo.amount,
              type: transactionInfo.type,
              category: transactionInfo.category,
              userType,
            });
          } catch (error) {
            console.error("Error saving transaction:", error);
          }
        }
      }
    }

    res.status(200).send("ok");
  } catch (error) {
    console.error("Webhook error:", error);
    res.status(500).send("Internal server error");
  }
});

// GET /webhook/whatsapp (para validação do webhook)
router.get("/webhook/whatsapp", (req, res) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "your-verify-token";
  const token = req.query.hub_verify_token;
  const challenge = req.query.hub_challenge;

  if (token === verifyToken) {
    res.status(200).send(challenge);
  } else {
    res.status(403).send("Invalid verify token");
  }
});

export default router;
