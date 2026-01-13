import axios from "axios";

interface WhatsAppMessage {
  phoneNumber: string;
  planName: string;
  accessEmail: string;
  accessPassword: string;
}

interface WhatsAppTemplate {
  body: string;
  footer?: string;
}

/**
 * Gerar template de mensagem WhatsApp pós-compra por plano
 */
export function generateWhatsAppTemplate(message: WhatsAppMessage): WhatsAppTemplate {
  const { planName, accessEmail, accessPassword } = message;

  const templates: Record<string, WhatsAppTemplate> = {
    essencial: {
      body: `🎉 *Bem-vindo ao Gestor Financeiro Pro!*

Obrigado por escolher o *Plano Essencial*! 

📱 *Seus Dados de Acesso:*
Email: ${accessEmail}
Senha: ${accessPassword}

🚀 *Primeiros Passos:*
1️⃣ Acesse: https://gestorfin.com.br
2️⃣ Faça login com seus dados
3️⃣ Complete seu perfil
4️⃣ Comece a registrar suas transações
5️⃣ Explore o dashboard

✨ *Funcionalidades Incluídas:*
✅ Dashboard Financeiro
✅ Gestão de Dívidas
✅ Gestão de Veículos
✅ Relatórios Básicos
✅ Integração WhatsApp com IA
✅ Exportação CSV

💡 *Dica:* Use o comando "relatório" para receber análises automáticas!

❓ Dúvidas? Estou aqui para ajudar!
📧 suporte@gestorfin.com.br
💬 (19) 95871-0113`,
      footer: "Gestor Financeiro Pro",
    },
    profissional: {
      body: `🎉 *Bem-vindo ao Gestor Financeiro Pro!*

Obrigado por escolher o *Plano Profissional*! 

📱 *Seus Dados de Acesso:*
Email: ${accessEmail}
Senha: ${accessPassword}

🚀 *Primeiros Passos:*
1️⃣ Acesse: https://gestorfin.com.br
2️⃣ Faça login com seus dados
3️⃣ Configure seu perfil (PF e PME)
4️⃣ Adicione suas empresas
5️⃣ Comece a registrar transações
6️⃣ Explore análises avançadas

✨ *Funcionalidades Incluídas:*
✅ Dashboard Financeiro (PF + PME)
✅ Módulo PME (Pessoa Jurídica)
✅ Gestão Comercial
✅ Análise Avançada com Gráficos
✅ Relatórios Personalizados
✅ Integração WhatsApp com IA
✅ Exportação PDF, CSV e Excel

💡 *Dicas:*
• Envie fotos de extratos para processamento automático
• Use "relatório" para análises
• Configure suas empresas no módulo PME

❓ Dúvidas? Suporte Prioritário:
📧 suporte@gestorfin.com.br
💬 (19) 95871-0113`,
      footer: "Gestor Financeiro Pro",
    },
    premium: {
      body: `🎉 *Bem-vindo ao Gestor Financeiro Pro Premium!*

Obrigado por escolher o *Plano Premium*! 

📱 *Seus Dados de Acesso:*
Email: ${accessEmail}
Senha: ${accessPassword}

🚀 *Primeiros Passos:*
1️⃣ Acesse: https://gestorfin.com.br
2️⃣ Faça login com seus dados
3️⃣ Configure seu perfil completo
4️⃣ Ative webhooks e integrações
5️⃣ Explore a API avançada
6️⃣ Configure múltiplos usuários

✨ *Funcionalidades Incluídas:*
✅ Tudo do Plano Profissional
✅ Suporte Prioritário 24h
✅ API Avançada
✅ Webhooks Customizados
✅ Limite Ilimitado
✅ Múltiplos Usuários
✅ IA Avançada
✅ Relatórios Executivos

🌟 *Recursos Exclusivos Premium:*
• Suporte 24h via chat e WhatsApp
• Integrações customizadas
• Automações com webhooks
• Análises preditivas com IA
• Relatórios executivos personalizados

📚 *Documentação:*
🔗 API Docs: https://api.gestorfin.com.br/docs
📖 Guia: https://gestorfin.com.br/guia
🎓 Webinars: https://gestorfin.com.br/webinars

❓ Dúvidas? Suporte Prioritário:
📧 premium@gestorfin.com.br
💬 (19) 95871-0113 (Prioridade)
💻 Chat: https://gestorfin.com.br/chat`,
      footer: "Gestor Financeiro Pro Premium",
    },
  };

  return templates[planName.toLowerCase()] || templates.essencial;
}

/**
 * Enviar mensagem WhatsApp pós-compra
 */
export async function sendPurchaseWhatsAppMessage(message: WhatsAppMessage): Promise<boolean> {
  try {
    const template = generateWhatsAppTemplate(message);

    // Usar API do WhatsApp Business
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = "v18.0";

    const url = `https://graph.instagram.com/${apiVersion}/${phoneNumberId}/messages`;

    // Formatar número de telefone (remover caracteres especiais)
    const formattedPhone = message.phoneNumber.replace(/\D/g, "");
    const phoneWithCountry = formattedPhone.startsWith("55") ? formattedPhone : `55${formattedPhone}`;

    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: phoneWithCountry,
      type: "text",
      text: {
        body: template.body,
      },
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Mensagem WhatsApp enviada com sucesso:", response.data);
    return true;
  } catch (error) {
    console.error("Erro ao enviar mensagem WhatsApp:", error);
    return false;
  }
}

/**
 * Enviar mensagem de boas-vindas via WhatsApp
 */
export async function sendWelcomeWhatsAppMessage(
  phoneNumber: string,
  name: string
): Promise<boolean> {
  try {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = "v18.0";

    const url = `https://graph.instagram.com/${apiVersion}/${phoneNumberId}/messages`;

    const formattedPhone = phoneNumber.replace(/\D/g, "");
    const phoneWithCountry = formattedPhone.startsWith("55") ? formattedPhone : `55${formattedPhone}`;

    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: phoneWithCountry,
      type: "text",
      text: {
        body: `Olá ${name}! 👋\n\nBem-vindo ao Gestor Financeiro Pro!\n\nEm breve você receberá um email com seus dados de acesso e instruções de uso.\n\nQualquer dúvida, estou aqui para ajudar! 😊`,
      },
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Mensagem de boas-vindas enviada com sucesso:", response.data);
    return true;
  } catch (error) {
    console.error("Erro ao enviar mensagem de boas-vindas:", error);
    return false;
  }
}

/**
 * Enviar notificação de suporte via WhatsApp
 */
export async function sendSupportNotification(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  try {
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const apiVersion = "v18.0";

    const url = `https://graph.instagram.com/${apiVersion}/${phoneNumberId}/messages`;

    const formattedPhone = phoneNumber.replace(/\D/g, "");
    const phoneWithCountry = formattedPhone.startsWith("55") ? formattedPhone : `55${formattedPhone}`;

    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: phoneWithCountry,
      type: "text",
      text: {
        body: message,
      },
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Notificação de suporte enviada com sucesso:", response.data);
    return true;
  } catch (error) {
    console.error("Erro ao enviar notificação de suporte:", error);
    return false;
  }
}
