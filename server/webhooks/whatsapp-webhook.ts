import { Router, Request, Response } from "express";
import { db } from "../db";
import { transcribeAudio } from "../services/audioService";
import { processExtractImage, categorizeTransaction } from "../services/ocrService";
import { generateReport } from "../services/chartService";

const router = Router();

// Webhook para receber mensagens do WhatsApp
router.post("/webhook", async (req: Request, res: Response) => {
  try {
    const { entry } = req.body;

    // Processar cada entrada
    for (const item of entry) {
      const changes = item.changes || [];

      for (const change of changes) {
        const messages = change.value.messages || [];

        for (const message of messages) {
          const phoneNumber = message.from;
          const messageType = message.type;

          // Processar diferentes tipos de mensagens
          if (messageType === "audio") {
            await handleAudioMessage(message, phoneNumber);
          } else if (messageType === "image") {
            await handleImageMessage(message, phoneNumber);
          } else if (messageType === "text") {
            await handleTextMessage(message, phoneNumber);
          }
        }
      }
    }

    // Responder com sucesso
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Erro ao processar webhook:", error);
    res.status(500).json({ error: "Erro ao processar mensagem" });
  }
});

// Webhook para verificação (GET)
router.get("/webhook", (req: Request, res: Response) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "seu_token_aqui";
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === verifyToken) {
    res.status(200).send(challenge);
  } else {
    res.status(403).json({ error: "Token inválido" });
  }
});

/**
 * Processar mensagem de áudio
 */
async function handleAudioMessage(message: any, phoneNumber: string) {
  try {
    const audioUrl = message.audio.link;

    // Transcrever áudio
    const transcription = await transcribeAudio(audioUrl);

    // Processar comando
    const command = extractCommand(transcription);

    // Gerar resposta
    let response = "";

    if (command === "relatório" || command === "relatorio") {
      // Gerar relatório com gráficos
      response = "📊 Gerando seu relatório financeiro...\n";
      response += "Você receberá em breve um gráfico com análise de seus gastos.";
    } else if (command === "gasto" || command === "despesa") {
      response = "💸 Qual período você quer analisar?\n";
      response += "• Hoje\n• Esta semana\n• Este mês\n• Personalizado";
    } else if (command === "receita" || command === "renda") {
      response = "💰 Sua receita total este mês é de R$ 0,00\n";
      response += "Envie uma imagem de seu extrato para atualizar.";
    } else {
      response = "Não entendi seu comando. Tente:\n";
      response += "• 'relatório' - Ver gráficos de gastos\n";
      response += "• 'gasto' - Consultar despesas\n";
      response += "• 'receita' - Consultar receitas";
    }

    // Enviar resposta
    await sendWhatsAppMessage(phoneNumber, response);
  } catch (error) {
    console.error("Erro ao processar áudio:", error);
    await sendWhatsAppMessage(
      phoneNumber,
      "❌ Erro ao processar seu áudio. Tente novamente."
    );
  }
}

/**
 * Processar mensagem de imagem (extrato)
 */
async function handleImageMessage(message: any, phoneNumber: string) {
  try {
    const imageUrl = message.image.link;

    // Processar imagem
    const transactions = await processExtractImage(imageUrl);

    // Validar e categorizar
    const categorized = transactions.map((t) => ({
      ...t,
      category: categorizeTransaction(t.description),
    }));

    // Salvar no banco de dados
    // TODO: Implementar salvamento

    // Enviar confirmação
    let response = `✅ Extrato processado com sucesso!\n\n`;
    response += `📊 Transações encontradas: ${categorized.length}\n`;
    response += `💰 Total de receitas: R$ 0,00\n`;
    response += `💸 Total de despesas: R$ 0,00\n\n`;
    response += `Envie 'relatório' para ver análise detalhada.`;

    await sendWhatsAppMessage(phoneNumber, response);
  } catch (error) {
    console.error("Erro ao processar imagem:", error);
    await sendWhatsAppMessage(
      phoneNumber,
      "❌ Erro ao processar sua imagem. Certifique-se de que é um extrato bancário válido."
    );
  }
}

/**
 * Processar mensagem de texto
 */
async function handleTextMessage(message: any, phoneNumber: string) {
  try {
    const text = message.text.body;

    // Processar comando
    const command = extractCommand(text);

    let response = "";

    if (command === "relatório" || command === "relatorio") {
      response = "📊 Gerando seu relatório financeiro...\n";
      response += "Você receberá em breve um gráfico com análise de seus gastos.";
    } else if (command === "ajuda" || command === "help") {
      response = "🤖 Como usar o Gestor Financeiro Pro:\n\n";
      response += "📤 Envie um áudio com seus comandos:\n";
      response += "• 'relatório' - Ver gráficos de gastos\n";
      response += "• 'gasto' - Consultar despesas\n";
      response += "• 'receita' - Consultar receitas\n\n";
      response += "📸 Envie uma imagem do seu extrato bancário para registrar transações automaticamente.";
    } else {
      response = "Não entendi seu comando. Digite 'ajuda' para ver as opções disponíveis.";
    }

    await sendWhatsAppMessage(phoneNumber, response);
  } catch (error) {
    console.error("Erro ao processar texto:", error);
    await sendWhatsAppMessage(phoneNumber, "❌ Erro ao processar sua mensagem.");
  }
}

/**
 * Extrair comando da mensagem
 */
function extractCommand(text: string): string {
  const lowerText = text.toLowerCase();

  if (lowerText.includes("relatório") || lowerText.includes("relatorio")) {
    return "relatório";
  }
  if (lowerText.includes("gasto") || lowerText.includes("despesa")) {
    return "gasto";
  }
  if (lowerText.includes("receita") || lowerText.includes("renda")) {
    return "receita";
  }
  if (lowerText.includes("ajuda") || lowerText.includes("help")) {
    return "ajuda";
  }

  return "desconhecido";
}

/**
 * Enviar mensagem via WhatsApp
 */
async function sendWhatsAppMessage(phoneNumber: string, message: string) {
  try {
    const response = await fetch("https://graph.instagram.com/v18.0/me/messages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phoneNumber,
        type: "text",
        text: {
          body: message,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Erro ao enviar mensagem: ${response.statusText}`);
    }

    console.log(`Mensagem enviada para ${phoneNumber}`);
  } catch (error) {
    console.error("Erro ao enviar mensagem WhatsApp:", error);
  }
}

export default router;
