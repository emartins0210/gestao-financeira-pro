import nodemailer from "nodemailer";
import { db } from "../db";
import { administrators, scheduledReports } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Serviço de email para enviar resumos automáticos
 */

// Configurar transporter de email
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "seu-email@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "sua-senha-app",
  },
});

/**
 * Enviar resumo diário por email
 */
export async function sendDailySummaryEmail(
  recipientEmail: string,
  metrics: {
    totalUsers: number;
    activeUsers: number;
    totalTransactions: number;
    totalTransactionValue: number;
    mrr: number;
    arr: number;
    churnRate: number;
    retentionRate: number;
  }
) {
  try {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
            .header h1 { margin: 0; font-size: 24px; }
            .content { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
            .metric { display: inline-block; width: 48%; margin: 1%; padding: 15px; background: white; border-left: 4px solid #22c55e; border-radius: 4px; }
            .metric h3 { margin: 0 0 10px 0; font-size: 14px; color: #666; }
            .metric .value { font-size: 24px; font-weight: bold; color: #22c55e; }
            .footer { text-align: center; padding: 20px; color: #999; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>📊 Resumo Diário - Gestor Financeiro Pro</h1>
              <p style="margin: 10px 0 0 0;">${new Date().toLocaleDateString("pt-BR")}</p>
            </div>
            <div class="content">
              <h2 style="color: #22c55e;">Métricas Principais</h2>
              
              <div class="metric">
                <h3>Total de Usuários</h3>
                <div class="value">${metrics.totalUsers}</div>
                <p style="margin: 5px 0 0 0; color: #22c55e; font-size: 12px;">${metrics.activeUsers} ativos</p>
              </div>
              
              <div class="metric">
                <h3>Transações</h3>
                <div class="value">${metrics.totalTransactions}</div>
                <p style="margin: 5px 0 0 0; color: #0ea5e9; font-size: 12px;">R$ ${Number(metrics.totalTransactionValue).toLocaleString("pt-BR")}</p>
              </div>
              
              <div class="metric">
                <h3>MRR</h3>
                <div class="value">R$ ${Number(metrics.mrr).toLocaleString("pt-BR")}</div>
              </div>
              
              <div class="metric">
                <h3>ARR</h3>
                <div class="value">R$ ${Number(metrics.arr).toLocaleString("pt-BR")}</div>
              </div>
              
              <div class="metric">
                <h3>Taxa de Retenção</h3>
                <div class="value">${metrics.retentionRate}%</div>
              </div>
              
              <div class="metric">
                <h3>Churn Rate</h3>
                <div class="value">${metrics.churnRate}%</div>
              </div>
              
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
              
              <p style="text-align: center; color: #666;">
                <a href="${process.env.VITE_APP_ID}/admin" style="color: #22c55e; text-decoration: none; font-weight: bold;">
                  Acessar Painel Administrativo →
                </a>
              </p>
            </div>
            <div class="footer">
              <p>Este é um email automático do Gestor Financeiro Pro. Não responda este email.</p>
              <p>© 2026 Gestor Financeiro Pro. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_USER || "seu-email@gmail.com",
      to: recipientEmail,
      subject: `📊 Resumo Diário - ${new Date().toLocaleDateString("pt-BR")}`,
      html: htmlContent,
    });

    console.log(`✅ Email enviado para ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao enviar email: ${error}`);
    throw error;
  }
}

/**
 * Enviar email com relatório em PDF
 */
export async function sendReportEmail(
  recipientEmail: string,
  reportType: string,
  pdfBuffer: Buffer
) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER || "seu-email@gmail.com",
      to: recipientEmail,
      subject: `📋 Relatório ${reportType} - ${new Date().toLocaleDateString("pt-BR")}`,
      html: `
        <p>Olá,</p>
        <p>Segue em anexo o relatório ${reportType} solicitado.</p>
        <p>Acesse o painel administrativo para mais detalhes.</p>
        <p>Atenciosamente,<br>Gestor Financeiro Pro</p>
      `,
      attachments: [
        {
          filename: `relatorio-${reportType}-${Date.now()}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    console.log(`✅ Relatório enviado para ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao enviar relatório: ${error}`);
    throw error;
  }
}

/**
 * Enviar email com CSV
 */
export async function sendCsvEmail(
  recipientEmail: string,
  csvContent: string,
  fileName: string
) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER || "seu-email@gmail.com",
      to: recipientEmail,
      subject: `📊 Exportação de Dados - ${new Date().toLocaleDateString("pt-BR")}`,
      html: `
        <p>Olá,</p>
        <p>Segue em anexo a exportação de dados em formato CSV.</p>
        <p>Acesse o painel administrativo para mais detalhes.</p>
        <p>Atenciosamente,<br>Gestor Financeiro Pro</p>
      `,
      attachments: [
        {
          filename: `${fileName}.csv`,
          content: csvContent,
          contentType: "text/csv",
        },
      ],
    });

    console.log(`✅ CSV enviado para ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao enviar CSV: ${error}`);
    throw error;
  }
}

/**
 * Enviar email de boas-vindas para novo admin
 */
export async function sendWelcomeEmail(
  recipientEmail: string,
  adminName: string,
  role: string
) {
  try {
    const roleLabel = role === "master" ? "Administrador Master" : "Administrador Secundário";

    await transporter.sendMail({
      from: process.env.EMAIL_USER || "seu-email@gmail.com",
      to: recipientEmail,
      subject: `🎉 Bem-vindo ao Painel Administrativo - Gestor Financeiro Pro`,
      html: `
        <h2>Bem-vindo, ${adminName}!</h2>
        <p>Você foi adicionado como <strong>${roleLabel}</strong> no Gestor Financeiro Pro.</p>
        <p>Acesse o painel administrativo para visualizar as métricas em tempo real:</p>
        <p>
          <a href="${process.env.VITE_APP_ID}/admin" style="background: #22c55e; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block;">
            Acessar Painel
          </a>
        </p>
        <p>Se tiver dúvidas, entre em contato com o administrador master.</p>
        <p>Atenciosamente,<br>Gestor Financeiro Pro</p>
      `,
    });

    console.log(`✅ Email de boas-vindas enviado para ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao enviar email de boas-vindas: ${error}`);
    throw error;
  }
}

/**
 * Enviar email de confirmação de alteração de senha
 */
export async function sendPasswordChangeEmail(recipientEmail: string) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER || "seu-email@gmail.com",
      to: recipientEmail,
      subject: `🔐 Senha Alterada - Gestor Financeiro Pro`,
      html: `
        <p>Sua senha foi alterada com sucesso.</p>
        <p>Se você não realizou esta ação, entre em contato imediatamente com o administrador master.</p>
        <p>Atenciosamente,<br>Gestor Financeiro Pro</p>
      `,
    });

    console.log(`✅ Email de confirmação enviado para ${recipientEmail}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao enviar email de confirmação: ${error}`);
    throw error;
  }
}
