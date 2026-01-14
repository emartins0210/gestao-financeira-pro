import { Request, Response } from "express";
import { TRPCError } from "@trpc/server";
// import { invokeLLM } from "./_core/llm";

interface WhatsAppMessage {
  from: string;
  to: string;
  text?: string;
  type: string;
  timestamp: number;
}

interface WhatsAppWebhookBody {
  messages?: WhatsAppMessage[];
  statuses?: Array<{
    id: string;
    status: string;
    timestamp: number;
  }>;
}

// Classificar se é PF ou PJ baseado no conteúdo da mensagem
async function classifyTransactionType(text: string): Promise<"pf" | "pj"> {
  const pfKeywords = ["pessoal", "meu", "minha", "cinema", "lazer", "compra pessoal", "gasto meu"];
  const pjKeywords = ["empresa", "cliente", "fatura", "consultoria", "serviço", "negócio", "comercial"];

  const lowerText = text.toLowerCase();

  const pfCount = pfKeywords.filter((k) => lowerText.includes(k)).length;
  const pjCount = pjKeywords.filter((k) => lowerText.includes(k)).length;

  if (pjCount > pfCount) return "pj";
  return "pf";
}

// Extrair informações da transação usando IA
async function extractTransactionInfo(text: string) {
  try {
    // Extrair números do texto
    const numbers = text.match(/\d+(?:[.,]\d{2})?/g);
    const amount = numbers ? parseFloat(numbers[0].replace(",", ".")) : 0;

    // Classificar categoria
    let category = "outro";
    if (/aliment|comida|restaurante/.test(text.toLowerCase())) category = "alimentação";
    else if (/transporte|uber|taxi|combustível|passagem/.test(text.toLowerCase())) category = "transporte";
    else if (/educação|curso|escola|livro/.test(text.toLowerCase())) category = "educação";
    else if (/saúde|médico|farmácia|hospital/.test(text.toLowerCase())) category = "saúde";

    // Classificar tipo
    const type = /recebi|ganhei|entrada|depósito/.test(text.toLowerCase()) ? "income" : "expense";

    return {
      description: text,
      amount,
      category,
      type,
    };
  } catch (error) {
    console.error("Erro ao extrair informações:", error);
    return null;
  }
}

// Gerar resposta inteligente baseada no tipo de pergunta
async function generateResponse(text: string, userType: "pf" | "pj"): Promise<string> {
  // Detectar tipo de pergunta
  const isInvestmentQuestion = /juros|investimento|aplicação|rendimento|taxa|composto/.test(text.toLowerCase());
  const isExpenseQuestion = /quanto|gasto|despesa|custo|valor/.test(text.toLowerCase());
  const isReportQuestion = /relatório|resumo|balanço|dre|resultado/.test(text.toLowerCase());

  if (isInvestmentQuestion) {
    return `💰 *Calculadora de Juros Compostos*\n\nPara calcular quanto você terá em um investimento, use a calculadora no Dashboard:\n\n1. Acesse o módulo de Investimentos\n2. Digite o valor inicial\n3. Escolha a taxa de juros mensal\n4. Veja a projeção completa\n\nVocê pode investir uma vez ou mensalmente!`;
  }

  if (isReportQuestion && userType === "pj") {
    return `📊 *Relatório DRE Gerencial*\n\nVocê pode visualizar seu Demonstração de Resultado do Exercício:\n\n1. Acesse o Dashboard PME\n2. Vá para "DRE Gerencial"\n3. Veja receitas, despesas e lucro\n4. Analise margens e tendências\n\nOs dados são atualizados em tempo real!`;
  }

  if (isExpenseQuestion) {
    return `📝 *Registrar Transação*\n\nPara registrar uma despesa ou receita:\n\n1. Envie a mensagem: "Gastei R$ 50 no cinema" ou "Recebi R$ 1000"\n2. O sistema classifica automaticamente\n3. Aparece no seu Dashboard\n4. Contribui para suas metas de gasto\n\nTudo é salvo automaticamente!`;
  }

  // Resposta padrão
  return `👋 *Bem-vindo ao Gestor Financeiro Pro!*\n\nComo posso ajudar?\n\n💬 Você pode:\n• Registrar transações: "Gastei 50 reais"\n• Perguntar sobre investimentos: "Quanto terei em 12 meses?"\n• Solicitar relatórios: "Mostre meu DRE"\n• Gerenciar metas: "Qual minha meta de gasto?"\n\nDigite sua pergunta!`;
}

// Handler principal do webhook
export async function handleWhatsAppWebhook(req: Request, res: Response) {
  try {
    const body: WhatsAppWebhookBody = req.body;

    // Processar mensagens recebidas
    if (body.messages && body.messages.length > 0) {
      for (const message of body.messages) {
        if (message.type === "text" && message.text) {
          // Classificar tipo de transação
          const transactionType = await classifyTransactionType(message.text);

          // Extrair informações
          const transactionInfo = await extractTransactionInfo(message.text);

          // Gerar resposta
          const response = await generateResponse(message.text, transactionType);

          // Log para debug
          console.log(`[WhatsApp] De: ${message.from}, Tipo: ${transactionType}, Mensagem: ${message.text}`);

          // Aqui você integraria com a API da Meta para enviar a resposta
          // await sendWhatsAppMessage(message.from, response);
        }
      }
    }

    // Responder ao webhook com sucesso
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("Erro no webhook WhatsApp:", error);
    res.status(500).json({ error: "Erro ao processar webhook" });
  }
}

// Verificar token do webhook (para validação da Meta)
export async function verifyWhatsAppWebhook(req: Request, res: Response) {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "seu_token_aqui";
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === verifyToken) {
    res.status(200).send(challenge);
  } else {
    res.status(403).json({ error: "Token inválido" });
  }
}

// Enviar mensagem via WhatsApp (integração com Meta API)
export async function sendWhatsAppMessage(phoneNumber: string, message: string) {
  try {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!accessToken || !phoneNumberId) {
      throw new Error("WhatsApp credentials not configured");
    }

    const response = await fetch(
      `https://graph.instagram.com/v18.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: phoneNumber,
          type: "text",
          text: {
            preview_url: true,
            body: message,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Erro ao enviar mensagem WhatsApp:", error);
    throw error;
  }
}
