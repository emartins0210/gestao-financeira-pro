import nodemailer from "nodemailer";
import { db } from "../db";
import { users, stripeSubscriptions } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

interface PurchaseData {
  customerId: number;
  planId: string;
  planName: string;
  amount: number;
  subscriptionId: string;
  accessEmail: string;
  accessPassword: string;
}

// Configurar transporter de email
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

/**
 * Gerar template de email pós-compra por plano
 */
export function generateEmailTemplate(
  purchaseData: PurchaseData
): EmailTemplate {
  const { planName, accessEmail, accessPassword } = purchaseData;

  const templates: Record<string, EmailTemplate> = {
    essencial: {
      subject: "🎉 Bem-vindo ao Gestor Financeiro Pro - Plano Essencial",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Bem-vindo ao Gestor Financeiro Pro!</h1>
          
          <p>Obrigado por escolher o <strong>Plano Essencial</strong>! 🎊</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">Seus Dados de Acesso</h2>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Email:</strong> ${accessEmail}</p>
            <p><strong>Senha:</strong> ${accessPassword}</p>
            <p style="font-size: 12px; color: #666;">Recomendamos alterar sua senha após o primeiro acesso.</p>
          </div>
          
          <h2 style="color: #1e40af; margin-top: 30px;">🚀 Primeiros Passos</h2>
          <ol style="line-height: 1.8;">
            <li><strong>Acesse a plataforma:</strong> https://gestorfin.com.br</li>
            <li><strong>Faça login</strong> com seus dados acima</li>
            <li><strong>Complete seu perfil</strong> com informações pessoais</li>
            <li><strong>Comece a registrar</strong> suas transações financeiras</li>
            <li><strong>Explore o dashboard</strong> para visualizar suas métricas</li>
          </ol>
          
          <h2 style="color: #1e40af; margin-top: 30px;">📱 Funcionalidades Incluídas</h2>
          <ul style="line-height: 1.8;">
            <li>✅ Dashboard Financeiro Completo</li>
            <li>✅ Gestão de Dívidas</li>
            <li>✅ Gestão de Veículos</li>
            <li>✅ Relatórios Básicos</li>
            <li>✅ Integração WhatsApp com IA</li>
            <li>✅ Exportação CSV</li>
          </ul>
          
          <h2 style="color: #1e40af; margin-top: 30px;">💡 Dicas Importantes</h2>
          <p>1. <strong>Segurança:</strong> Nunca compartilhe sua senha com ninguém</p>
          <p>2. <strong>Backup:</strong> Exporte seus dados regularmente</p>
          <p>3. <strong>WhatsApp:</strong> Use o comando "relatório" para receber análises automáticas</p>
          <p>4. <strong>Suporte:</strong> Entre em contato conosco via WhatsApp (19) 95871-0113</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">❓ Dúvidas?</h2>
          <p>Estamos aqui para ajudar! Entre em contato:</p>
          <ul>
            <li>📧 Email: suporte@gestorfin.com.br</li>
            <li>💬 WhatsApp: (19) 95871-0113</li>
            <li>🌐 Site: https://gestorfin.com.br</li>
          </ul>
          
          <p style="margin-top: 40px; color: #666; font-size: 12px;">
            Este é um email automático. Não responda diretamente. Use os canais de suporte acima.
          </p>
        </div>
      `,
      text: `Bem-vindo ao Gestor Financeiro Pro!

Seus Dados de Acesso:
Email: ${accessEmail}
Senha: ${accessPassword}

Primeiros Passos:
1. Acesse https://gestorfin.com.br
2. Faça login com seus dados
3. Complete seu perfil
4. Comece a registrar suas transações
5. Explore o dashboard

Funcionalidades Incluídas:
- Dashboard Financeiro Completo
- Gestão de Dívidas
- Gestão de Veículos
- Relatórios Básicos
- Integração WhatsApp com IA
- Exportação CSV

Dúvidas? Entre em contato:
Email: suporte@gestorfin.com.br
WhatsApp: (19) 95871-0113`,
    },
    profissional: {
      subject: "🎉 Bem-vindo ao Gestor Financeiro Pro - Plano Profissional",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Bem-vindo ao Gestor Financeiro Pro!</h1>
          
          <p>Obrigado por escolher o <strong>Plano Profissional</strong>! 🎊</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">Seus Dados de Acesso</h2>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Email:</strong> ${accessEmail}</p>
            <p><strong>Senha:</strong> ${accessPassword}</p>
            <p style="font-size: 12px; color: #666;">Recomendamos alterar sua senha após o primeiro acesso.</p>
          </div>
          
          <h2 style="color: #1e40af; margin-top: 30px;">🚀 Primeiros Passos</h2>
          <ol style="line-height: 1.8;">
            <li><strong>Acesse a plataforma:</strong> https://gestorfin.com.br</li>
            <li><strong>Faça login</strong> com seus dados acima</li>
            <li><strong>Complete seu perfil</strong> (PF e PME)</li>
            <li><strong>Configure suas empresas</strong> no módulo PME</li>
            <li><strong>Comece a registrar</strong> transações pessoais e comerciais</li>
            <li><strong>Explore análises avançadas</strong> e relatórios personalizados</li>
          </ol>
          
          <h2 style="color: #1e40af; margin-top: 30px;">📱 Funcionalidades Incluídas</h2>
          <ul style="line-height: 1.8;">
            <li>✅ Dashboard Financeiro Completo (PF + PME)</li>
            <li>✅ Módulo PME (Pessoa Jurídica)</li>
            <li>✅ Gestão Comercial (Pedidos, Clientes, Fornecedores)</li>
            <li>✅ Análise Avançada com Gráficos</li>
            <li>✅ Relatórios Avançados e Personalizados</li>
            <li>✅ Integração WhatsApp com IA</li>
            <li>✅ Exportação PDF, CSV e Excel</li>
          </ul>
          
          <h2 style="color: #1e40af; margin-top: 30px;">💡 Dicas Importantes</h2>
          <p>1. <strong>Módulo PME:</strong> Configure suas empresas para rastrear vendas e custos</p>
          <p>2. <strong>Relatórios Avançados:</strong> Use a análise de tendências para tomar decisões</p>
          <p>3. <strong>WhatsApp:</strong> Envie fotos de extratos para processamento automático</p>
          <p>4. <strong>Suporte Prioritário:</strong> Contato direto via WhatsApp (19) 95871-0113</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">❓ Dúvidas?</h2>
          <p>Estamos aqui para ajudar! Entre em contato:</p>
          <ul>
            <li>📧 Email: suporte@gestorfin.com.br</li>
            <li>💬 WhatsApp: (19) 95871-0113</li>
            <li>🌐 Site: https://gestorfin.com.br</li>
          </ul>
          
          <p style="margin-top: 40px; color: #666; font-size: 12px;">
            Este é um email automático. Não responda diretamente. Use os canais de suporte acima.
          </p>
        </div>
      `,
      text: `Bem-vindo ao Gestor Financeiro Pro!

Seus Dados de Acesso:
Email: ${accessEmail}
Senha: ${accessPassword}

Primeiros Passos:
1. Acesse https://gestorfin.com.br
2. Faça login com seus dados
3. Complete seu perfil (PF e PME)
4. Configure suas empresas
5. Comece a registrar transações
6. Explore análises avançadas

Funcionalidades Incluídas:
- Dashboard Financeiro Completo (PF + PME)
- Módulo PME (Pessoa Jurídica)
- Gestão Comercial
- Análise Avançada
- Relatórios Personalizados
- Integração WhatsApp com IA
- Exportação PDF, CSV e Excel

Dúvidas? Entre em contato:
Email: suporte@gestorfin.com.br
WhatsApp: (19) 95871-0113`,
    },
    premium: {
      subject: "🎉 Bem-vindo ao Gestor Financeiro Pro - Plano Premium",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Bem-vindo ao Gestor Financeiro Pro Premium!</h1>
          
          <p>Obrigado por escolher o <strong>Plano Premium</strong>! 🎊</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">Seus Dados de Acesso</h2>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p><strong>Email:</strong> ${accessEmail}</p>
            <p><strong>Senha:</strong> ${accessPassword}</p>
            <p style="font-size: 12px; color: #666;">Recomendamos alterar sua senha após o primeiro acesso.</p>
          </div>
          
          <h2 style="color: #1e40af; margin-top: 30px;">🚀 Primeiros Passos</h2>
          <ol style="line-height: 1.8;">
            <li><strong>Acesse a plataforma:</strong> https://gestorfin.com.br</li>
            <li><strong>Faça login</strong> com seus dados acima</li>
            <li><strong>Complete seu perfil</strong> (PF e PME)</li>
            <li><strong>Configure suas empresas</strong> e integrações</li>
            <li><strong>Ative webhooks</strong> para automações</li>
            <li><strong>Explore API avançada</strong> para integrações customizadas</li>
          </ol>
          
          <h2 style="color: #1e40af; margin-top: 30px;">📱 Funcionalidades Incluídas</h2>
          <ul style="line-height: 1.8;">
            <li>✅ Tudo do Plano Profissional</li>
            <li>✅ Suporte Prioritário 24h via Chat</li>
            <li>✅ API Avançada para Integrações</li>
            <li>✅ Webhooks Customizados</li>
            <li>✅ Limite de Transações Ilimitado</li>
            <li>✅ Múltiplos Usuários na Conta</li>
            <li>✅ Análise com IA Avançada</li>
            <li>✅ Relatórios Executivos Personalizados</li>
          </ul>
          
          <h2 style="color: #1e40af; margin-top: 30px;">💡 Recursos Exclusivos Premium</h2>
          <p>1. <strong>Suporte Prioritário:</strong> Atendimento 24h via chat e WhatsApp</p>
          <p>2. <strong>API Avançada:</strong> Integre com seus sistemas</p>
          <p>3. <strong>Webhooks:</strong> Automações customizadas</p>
          <p>4. <strong>Múltiplos Usuários:</strong> Adicione sua equipe</p>
          <p>5. <strong>IA Avançada:</strong> Análises preditivas e insights</p>
          
          <h2 style="color: #1e40af; margin-top: 30px;">📚 Documentação e Recursos</h2>
          <ul>
            <li>🔗 API Docs: https://api.gestorfin.com.br/docs</li>
            <li>📖 Guia Completo: https://gestorfin.com.br/guia</li>
            <li>🎓 Webinars: https://gestorfin.com.br/webinars</li>
            <li>💬 Comunidade: https://gestorfin.com.br/comunidade</li>
          </ul>
          
          <h2 style="color: #1e40af; margin-top: 30px;">❓ Dúvidas?</h2>
          <p>Você tem acesso a suporte prioritário! Entre em contato:</p>
          <ul>
            <li>📧 Email: premium@gestorfin.com.br</li>
            <li>💬 WhatsApp: (19) 95871-0113 (Prioridade)</li>
            <li>💻 Chat: https://gestorfin.com.br/chat</li>
            <li>🌐 Site: https://gestorfin.com.br</li>
          </ul>
          
          <p style="margin-top: 40px; color: #666; font-size: 12px;">
            Este é um email automático. Não responda diretamente. Use os canais de suporte acima.
          </p>
        </div>
      `,
      text: `Bem-vindo ao Gestor Financeiro Pro Premium!

Seus Dados de Acesso:
Email: ${accessEmail}
Senha: ${accessPassword}

Primeiros Passos:
1. Acesse https://gestorfin.com.br
2. Faça login com seus dados
3. Complete seu perfil
4. Configure suas empresas
5. Ative webhooks
6. Explore API avançada

Funcionalidades Incluídas:
- Tudo do Plano Profissional
- Suporte Prioritário 24h
- API Avançada
- Webhooks Customizados
- Limite Ilimitado
- Múltiplos Usuários
- IA Avançada
- Relatórios Executivos

Recursos Exclusivos:
- Suporte 24h
- Integrações Customizadas
- Automações
- Análises Preditivas

Documentação:
- API Docs: https://api.gestorfin.com.br/docs
- Guia: https://gestorfin.com.br/guia
- Webinars: https://gestorfin.com.br/webinars

Dúvidas? Suporte Prioritário:
Email: premium@gestorfin.com.br
WhatsApp: (19) 95871-0113`,
    },
  };

  return templates[planName.toLowerCase()] || templates.essencial;
}

/**
 * Enviar email pós-compra
 */
export async function sendPurchaseEmail(purchaseData: PurchaseData): Promise<boolean> {
  try {
    const template = generateEmailTemplate(purchaseData);

    const mailOptions = {
      from: process.env.SMTP_FROM || "noreply@gestorfin.com.br",
      to: purchaseData.accessEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
    };

    await transporter.sendMail(mailOptions);

    // Registrar envio no banco de dados
    // TODO: Implementar tabela de email_logs

    return true;
  } catch (error) {
    console.error("Erro ao enviar email:", error);
    return false;
  }
}

/**
 * Enviar email de boas-vindas
 */
export async function sendWelcomeEmail(email: string, name: string): Promise<boolean> {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || "noreply@gestorfin.com.br",
      to: email,
      subject: "Bem-vindo ao Gestor Financeiro Pro!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Bem-vindo, ${name}!</h1>
          <p>Estamos felizes em tê-lo conosco. Sua conta foi criada com sucesso.</p>
          <p>Em breve você receberá um email com seus dados de acesso e instruções de uso.</p>
          <p>Qualquer dúvida, entre em contato conosco!</p>
        </div>
      `,
      text: `Bem-vindo, ${name}!\n\nEstamos felizes em tê-lo conosco. Sua conta foi criada com sucesso.\n\nEm breve você receberá um email com seus dados de acesso e instruções de uso.`,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Erro ao enviar email de boas-vindas:", error);
    return false;
  }
}

/**
 * Enviar email de recuperação de senha
 */
export async function sendPasswordResetEmail(
  email: string,
  resetLink: string
): Promise<boolean> {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM || "noreply@gestorfin.com.br",
      to: email,
      subject: "Recuperar Senha - Gestor Financeiro Pro",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2563eb;">Recuperar Senha</h1>
          <p>Você solicitou a recuperação de senha. Clique no link abaixo para redefinir sua senha:</p>
          <a href="${resetLink}" style="display: inline-block; background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 20px 0;">
            Redefinir Senha
          </a>
          <p>Este link expira em 24 horas.</p>
          <p>Se você não solicitou esta recuperação, ignore este email.</p>
        </div>
      `,
      text: `Recuperar Senha\n\nVocê solicitou a recuperação de senha. Acesse este link para redefinir sua senha:\n${resetLink}\n\nEste link expira em 24 horas.`,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Erro ao enviar email de recuperação:", error);
    return false;
  }
}
