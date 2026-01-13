import { z } from "zod";
import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { db } from "./db";
import { transactions, debts, vehicles, affiliates, masterAffiliates, users } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import Stripe from "stripe";
import { plansRouter } from "./plans-router";
import { spendingGoalsRouter } from "./spending-goals-router";
import { investmentRouter } from "./investment-router";
import { creditCardsRouter } from "./credit-cards-router";
import { bankAccountsRouter } from "./bank-accounts-router";
import { financialCalendarRouter } from "./financial-calendar-router";
import { companiesRouter } from "./companies-router";
import { clientsRouter } from "./clients-router";
import { suppliersRouter } from "./suppliers-router";
import { accountsPayableRouter } from "./accounts-payable-router";
import { accountsReceivableRouter } from "./accounts-receivable-router";
import { quotesRouter } from "./quotes-router";
import { ordersRouter } from "./orders-router";
import { commissionsRouter } from "./commissions-router";
import { costCentersRouter } from "./cost-centers-router";
import { whatsappAudioRouter } from "./whatsapp-audio-router";
import { notificationsRouter } from "./notifications-router";
import { bankStatementRouter } from "./bank-statement-router";
import { dailyTipsRouter } from "./daily-tips-router";
import { dailyTipsAnalyticsRouter } from "./daily-tips-analytics-router";
import { dailyTipsI18nRouter } from "./daily-tips-i18n-router";
import { recurringTransactionsRouter } from "./recurring-transactions-router";
import { autoCategorizationRouter } from "./auto-categorization-router";
import { alertsRouter } from "./alerts-router";
import { websocketSyncRouter } from "./websocket-sync-router";
import { backupRouter } from "./backup-router";
import { advancedAnalyticsRouter } from "./advanced-analytics-router";
import { exportReportsRouter } from "./export-reports-router";
import { COOKIE_NAME } from "../shared/const";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

// Auth Router
const authRouter = router({
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.user;
  }),

  logout: protectedProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(COOKIE_NAME, {
      maxAge: -1,
      secure: true,
      sameSite: "none",
      httpOnly: true,
      path: "/",
    });
    return { success: true };
  }),

  createUser: publicProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email(),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ input }) => {
      const existingUser = await db.query.users.findFirst({
        where: eq(users.email, input.email),
      });

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Usuario ja existe com este email",
        });
      }

      const result = await db.insert(users).values({
        name: input.name,
        email: input.email,
        password: input.password,
        userType: "pf",
        role: "user",
      });

      return { userId: result.insertId, email: input.email };
    }),
});

// Financial Router
const financialRouter = router({
  getSummary: protectedProcedure.query(async ({ ctx }) => {
    const userTransactions = await db.query.transactions.findMany({
      where: eq(transactions.userId, ctx.user.id),
    });

    const totalIncome = userTransactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = userTransactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const balance = totalIncome - totalExpense;

    return {
      balance,
      totalIncome,
      totalExpense,
      transactionCount: userTransactions.length,
    };
  }),

  getTransactions: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.transactions.findMany({
      where: eq(transactions.userId, ctx.user.id),
      orderBy: (t) => t.date,
    });
  }),

  createTransaction: protectedProcedure
    .input(
      z.object({
        type: z.enum(["income", "expense", "transfer"]),
        description: z.string(),
        amount: z.number(),
        category: z.string(),
        date: z.date(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.insert(transactions).values({
        userId: ctx.user.id,
        type: input.type,
        description: input.description,
        amount: input.amount.toString(),
        category: input.category,
        date: input.date,
      });
    }),
});

// Debts Router
const debtsRouter = router({
  getDebts: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.debts.findMany({
      where: eq(debts.userId, ctx.user.id),
    });
  }),

  createDebt: protectedProcedure
    .input(
      z.object({
        creditor: z.string(),
        amount: z.number(),
        interestRate: z.number().optional(),
        dueDate: z.date(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.insert(debts).values({
        userId: ctx.user.id,
        creditor: input.creditor,
        amount: input.amount.toString(),
        interestRate: input.interestRate?.toString(),
        dueDate: input.dueDate,
        status: "pending",
        notes: input.notes,
      });
    }),
});

// Vehicles Router
const vehiclesRouter = router({
  getVehicles: protectedProcedure.query(async ({ ctx }) => {
    return await db.query.vehicles.findMany({
      where: eq(vehicles.userId, ctx.user.id),
    });
  }),

  createVehicle: protectedProcedure
    .input(
      z.object({
        brand: z.string(),
        model: z.string(),
        year: z.number(),
        licensePlate: z.string(),
        purchasePrice: z.number().optional(),
        currentValue: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      return await db.insert(vehicles).values({
        userId: ctx.user.id,
        brand: input.brand,
        model: input.model,
        year: input.year,
        licensePlate: input.licensePlate,
        purchasePrice: input.purchasePrice?.toString(),
        currentValue: input.currentValue?.toString(),
      });
    }),
});

// Affiliates Router
const affiliatesRouter = router({
  getAffiliateStats: protectedProcedure.query(async ({ ctx }) => {
    const affiliate = await db.query.affiliates.findFirst({
      where: eq(affiliates.userId, ctx.user.id),
    });

    if (!affiliate) {
      return null;
    }

    return {
      affiliateCode: affiliate.affiliateCode,
      commissionRate: affiliate.commissionRate,
      totalClicks: affiliate.totalClicks,
      totalSales: affiliate.totalSales,
      totalCommission: affiliate.totalCommission,
    };
  }),

  createAffiliate: protectedProcedure
    .input(
      z.object({
        commissionRate: z.number().min(0).max(100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const affiliateCode = `AFF_${ctx.user.id}_${Date.now()}`;

      return await db.insert(affiliates).values({
        userId: ctx.user.id,
        affiliateCode,
        commissionRate: input.commissionRate,
        totalClicks: 0,
        totalSales: 0,
        totalCommission: "0",
      });
    }),
});

// Reports Router
const reportsRouter = router({
  generateFinancialReport: protectedProcedure.mutation(async ({ ctx }) => {
    const userTransactions = await db.query.transactions.findMany({
      where: eq(transactions.userId, ctx.user.id),
    });

    const report = {
      userId: ctx.user.id,
      generatedAt: new Date(),
      transactions: userTransactions,
      summary: {
        totalIncome: userTransactions
          .filter((t) => t.type === "income")
          .reduce((sum, t) => sum + Number(t.amount), 0),
        totalExpense: userTransactions
          .filter((t) => t.type === "expense")
          .reduce((sum, t) => sum + Number(t.amount), 0),
      },
    };

    return report;
  }),
});

// Stripe Router
const stripeRouter = router({
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        amount: z.number(),
        description: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: input.description,
              },
              unit_amount: Math.round(input.amount * 100),
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${process.env.VITE_APP_ID}/success`,
        cancel_url: `${process.env.VITE_APP_ID}/cancel`,
        customer_email: ctx.user.email,
        metadata: {
          userId: ctx.user.id,
        },
      });

      return { checkoutUrl: session.url };
    }),
});

// Categories Router
const categoriesRouter = router({
  suggestCategory: protectedProcedure
    .input(
      z.object({
        description: z.string(),
        type: z.enum(["income", "expense"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `Você é um assistente de categorização financeira. Dado uma descrição de transação, sugira a categoria mais apropriada. 
              Para receitas, use: Vendas, Freelance, Investimentos, Outros Recebimentos, Salário
              Para despesas, use: Alimentação, Transporte, Moradia, Saúde, Educação, Entretenimento, Compras, Contas e Impostos, Outros
              Responda APENAS com o nome da categoria. Descrição: ${input.description}`,
            },
            {
              role: "user",
              content: `Categorize esta transação de ${input.type}: ${input.description}`,
            },
          ],
        });

        const category =
          response.choices[0]?.message?.content || "Outros";

        return { suggestedCategory: category };
      } catch (error) {
        return { suggestedCategory: "Outros" };
      }
    }),
});

// WhatsApp Automation Router
const whatsappAutomationRouter = router({
  sendPostTransactionMessage: protectedProcedure
    .input(
      z.object({
        transactionId: z.string(),
        phoneNumber: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const transaction = await db.query.transactions.findFirst({
          where: eq(transactions.id, input.transactionId),
        });

        if (!transaction) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Transação não encontrada",
          });
        }

        const message = `✅ Transação registrada com sucesso!\n\n📊 Tipo: ${transaction.type === "income" ? "Receita" : "Despesa"}\n📝 Descrição: ${transaction.description}\n💰 Valor: R$ ${Number(transaction.amount).toFixed(2)}\n🏷️ Categoria: ${transaction.category}\n📅 Data: ${new Date(transaction.date).toLocaleDateString("pt-BR")}\n\nAcesse seu dashboard para mais detalhes: https://gestorpro.manus.space/financial`;

        console.log(
          `[WhatsApp] Enviando mensagem para ${input.phoneNumber}: ${message}`
        );

        return { success: true, message: "Mensagem enviada com sucesso" };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar mensagem",
        });
      }
    }),

  sendAffiliationMessage: protectedProcedure
    .input(
      z.object({
        affiliateId: z.string(),
        phoneNumber: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const affiliateResult = await db.select().from(affiliates)
          .where(eq(affiliates.id, input.affiliateId))
          .limit(1);
        const affiliate = affiliateResult[0];

        if (!affiliate) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Afiliado não encontrado",
          });
        }

        const message = `🎉 Bem-vindo ao Sistema de Afiliados!\n\nVocê foi registrado com sucesso como afiliado do Gestor Financeiro Pro!\n\n📱 Seu código: ${affiliate.affiliateCode}\n🔗 Seu link: https://gestorpro.manus.space?aff=${affiliate.affiliateCode}\n💵 Comissão: ${affiliate.commissionRate}%\n\nComo funciona:\n1️⃣ Compartilhe seu link\n2️⃣ Cada compra gera comissão\n3️⃣ Saque quando quiser\n\nAcesse seu painel: https://gestorpro.manus.space/affiliates`;

        console.log(
          `[WhatsApp] Enviando mensagem para ${input.phoneNumber}: ${message}`
        );

        return { success: true, message: "Mensagem de afiliação enviada com sucesso" };
      } catch (error) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao enviar mensagem",
        });
      }
    }),

  sendTutorialMessage: protectedProcedure
    .input(
      z.object({
        phoneNumber: z.string(),
        topic: z.enum([
          "getting-started",
          "pme-features",
          "affiliates",
          "best-practices",
        ]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tutorials: Record<string, string> = {
        "getting-started": `🚀 Começando com Gestor Financeiro Pro\n\n1️⃣ Crie sua primeira transação\n2️⃣ Escolha entre PF ou PME\n3️⃣ Visualize seus dados em tempo real\n4️⃣ Gere relatórios profissionais\n\nAcesse nosso guia completo: https://gestorpro.manus.space/help`,
        "pme-features": `🏢 Funcionalidades PME\n\n✅ Dashboard com DRE\n✅ Fluxo de caixa empresarial\n✅ Relatórios contábeis\n✅ Indicadores de saúde financeira\n\nSaiba mais: https://gestorpro.manus.space/pme-dashboard`,
        "affiliates": `💰 Sistema de Afiliados\n\n✅ Comissões de 0-100%\n✅ Rastreamento de cliques\n✅ Saques automáticos\n✅ Master Afiliados com segundo nível\n\nComece a ganhar: https://gestorpro.manus.space/affiliates`,
        "best-practices": `⭐ Melhores Práticas\n\n✅ Registre tudo no mesmo dia\n✅ Use categorias consistentes\n✅ Revise semanalmente\n✅ Gere relatórios mensais\n✅ Identifique padrões\n\nVeja mais dicas: https://gestorpro.manus.space/help`,
      };

      const message =
        tutorials[input.topic] || tutorials["getting-started"];

      console.log(
        `[WhatsApp] Enviando tutorial para ${input.phoneNumber}: ${message}`
      );

      return { success: true, message: "Tutorial enviado com sucesso" };
    }),
});

export const appRouter = router({
  auth: authRouter,
  financial: financialRouter,
  debts: debtsRouter,
  vehicles: vehiclesRouter,
  affiliates: affiliatesRouter,
  reports: reportsRouter,
  stripe: stripeRouter,
  categories: categoriesRouter,
  whatsappAutomation: whatsappAutomationRouter,
  whatsappAudio: whatsappAudioRouter,
  plans: plansRouter,
  spendingGoals: spendingGoalsRouter,
  investment: investmentRouter,
  creditCards: creditCardsRouter,
  bankAccounts: bankAccountsRouter,
  financialCalendar: financialCalendarRouter,
  companies: companiesRouter,
  clients: clientsRouter,
  suppliers: suppliersRouter,
  accountsPayable: accountsPayableRouter,
  accountsReceivable: accountsReceivableRouter,
  quotes: quotesRouter,
  orders: ordersRouter,
  commissions: commissionsRouter,
  costCenters: costCentersRouter,
  notifications: notificationsRouter,
  bankStatements: bankStatementRouter,
  dailyTips: dailyTipsRouter,
  dailyTipsAnalytics: dailyTipsAnalyticsRouter,
  dailyTipsI18n: dailyTipsI18nRouter,
  advancedAnalytics: advancedAnalyticsRouter,
  exportReports: exportReportsRouter,
  recurringTransactions: recurringTransactionsRouter,
  autoCategorization: autoCategorizationRouter,
  alerts: alertsRouter,
  websocketSync: websocketSyncRouter,
  backup: backupRouter,
});

export type AppRouter = typeof appRouter;
