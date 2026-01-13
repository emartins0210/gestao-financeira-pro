import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { encryptData, decryptData } from "./crypto";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ FINANCIAL DASHBOARD ============
  
  financial: router({
    getSummary: protectedProcedure.query(async ({ ctx }) => {
      const summary = await db.getFinancialSummary(ctx.user.id);
      const income = Number(summary.totalIncome) || 0;
      const expense = Number(summary.totalExpense) || 0;
      return {
        totalIncome: income,
        totalExpense: expense,
        balance: income - expense,
      };
    }),

    getTransactions: protectedProcedure.query(async ({ ctx }) => {
      const transactions = await db.getTransactionsByUser(ctx.user.id);
      return transactions.map(t => ({
        ...t,
        amount: Number(t.amount),
      }));
    }),

    createTransaction: protectedProcedure
      .input(z.object({
        type: z.enum(["income", "expense", "transfer"]),
        category: z.string(),
        description: z.string().optional(),
        amount: z.number().positive(),
        date: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createTransaction(ctx.user.id, input);
      }),
  }),

  // ============ DEBT MANAGEMENT ============
  
  debts: router({
    getDebts: protectedProcedure.query(async ({ ctx }) => {
      const debts = await db.getDebtsByUser(ctx.user.id);
      return debts.map(d => ({
        ...d,
        originalAmount: Number(d.originalAmount),
        remainingAmount: Number(d.remainingAmount),
        interestRate: Number(d.interestRate),
      }));
    }),

    createDebt: protectedProcedure
      .input(z.object({
        creditor: z.string(),
        originalAmount: z.number().positive(),
        remainingAmount: z.number().positive(),
        interestRate: z.number().optional(),
        dueDate: z.string(),
        installments: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createDebt(ctx.user.id, input);
      }),
  }),

  // ============ VEHICLE MANAGEMENT ============
  
  vehicles: router({
    getVehicles: protectedProcedure.query(async ({ ctx }) => {
      const vehicles = await db.getVehiclesByUser(ctx.user.id);
      return vehicles.map(v => ({
        ...v,
        purchasePrice: v.purchasePrice ? Number(v.purchasePrice) : null,
        currentValue: v.currentValue ? Number(v.currentValue) : null,
      }));
    }),

    createVehicle: protectedProcedure
      .input(z.object({
        brand: z.string(),
        model: z.string(),
        year: z.number(),
        licensePlate: z.string(),
        purchasePrice: z.number().optional(),
        currentValue: z.number().optional(),
        mileage: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createVehicle(ctx.user.id, input);
      }),

    addMaintenance: protectedProcedure
      .input(z.object({
        vehicleId: z.number(),
        type: z.string(),
        description: z.string().optional(),
        cost: z.number().positive(),
        date: z.string(),
        mileage: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.addVehicleMaintenance(input.vehicleId, input);
      }),
  }),

  // ============ AFFILIATE SYSTEM ============
  
  affiliates: router({
    getMyAffiliate: protectedProcedure.query(async ({ ctx }) => {
      return db.getAffiliateByUserId(ctx.user.id);
    }),

    createAffiliate: protectedProcedure
      .input(z.object({
        commissionRate: z.number().min(0).max(100),
        masterAffiliateId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createAffiliate(ctx.user.id, input);
      }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      const affiliate = await db.getAffiliateByUserId(ctx.user.id);
      if (!affiliate) {
        return null;
      }
      
      const clicks = await db.getAffiliateClicksByAffiliateId(affiliate.id);
      const sales = await db.getAffiliateSalesByAffiliateId(affiliate.id);
      
      return {
        affiliateCode: affiliate.affiliateCode,
        commissionRate: Number(affiliate.commissionRate),
        totalClicks: clicks.length,
        totalSales: Number(affiliate.totalSales),
        totalCommission: Number(affiliate.totalCommission),
        status: affiliate.status,
      };
    }),

    recordClick: publicProcedure
      .input(z.object({
        affiliateCode: z.string(),
        ipAddress: z.string().optional(),
        userAgent: z.string().optional(),
        referrer: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const affiliate = await db.getAffiliateByCode(input.affiliateCode);
        if (!affiliate) {
          throw new Error("Affiliate not found");
        }
        
        return db.recordAffiliateClick(affiliate.id, input);
      }),

    recordSale: publicProcedure
      .input(z.object({
        affiliateCode: z.string(),
        saleAmount: z.number().positive(),
        clickId: z.number().optional(),
        cupomCode: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const affiliate = await db.getAffiliateByCode(input.affiliateCode);
        if (!affiliate) {
          throw new Error("Affiliate not found");
        }
        
        return db.recordAffiliateSale({
          affiliateId: affiliate.id,
          saleAmount: input.saleAmount,
          clickId: input.clickId,
          cupomCode: input.cupomCode,
        });
      }),
  }),

  // ============ MASTER AFFILIATES ============
  
  masterAffiliates: router({
    getMyMasterAffiliate: protectedProcedure.query(async ({ ctx }) => {
      return db.getMasterAffiliateByUserId(ctx.user.id);
    }),

    createMasterAffiliate: protectedProcedure
      .input(z.object({
        region: z.string(),
        overridingCommissionRate: z.number().min(0).max(100),
      }))
      .mutation(async ({ ctx, input }) => {
        return db.createMasterAffiliate(ctx.user.id, input);
      }),

    getTeamStats: protectedProcedure.query(async ({ ctx }) => {
      const master = await db.getMasterAffiliateByUserId(ctx.user.id);
      if (!master) {
        return null;
      }
      
      return {
        region: master.region,
        overridingCommissionRate: Number(master.overridingCommissionRate),
        teamSize: master.teamSize,
        totalTeamSales: Number(master.totalTeamSales),
        totalOverridingCommission: Number(master.totalOverridingCommission),
        status: master.status,
      };
    }),
  }),

  // ============ COUPONS ============
  
  coupons: router({
    getMyCoupons: protectedProcedure.query(async ({ ctx }) => {
      const affiliate = await db.getAffiliateByUserId(ctx.user.id);
      if (!affiliate) {
        return [];
      }
      
      const coupons = await db.getCouponsByAffiliateId(affiliate.id);
      return coupons.map(c => ({
        ...c,
        discountPercentage: Number(c.discountPercentage),
      }));
    }),

    createCoupon: protectedProcedure
      .input(z.object({
        discountPercentage: z.number().min(0).max(100),
        maxUses: z.number().optional(),
        expiresAt: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const affiliate = await db.getAffiliateByUserId(ctx.user.id);
        if (!affiliate) {
          throw new Error("User is not an affiliate");
        }
        
        const result = await db.createCoupon(affiliate.id, input);
        return result;
      }),
  }),

  // ============ STRIPE PAYMENTS ============
  
  socialAuth: router({
    loginWithGoogle: publicProcedure
      .input(z.object({
        token: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          const response = await fetch("https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=" + input.token);
          const tokenInfo = await response.json();
          if (!tokenInfo.email) {
            throw new Error("Invalid Google token");
          }
          await db.upsertUser({
            openId: tokenInfo.email,
            name: tokenInfo.name || tokenInfo.email,
            email: tokenInfo.email,
            loginMethod: "google",
          });
          const user = await db.getUserByOpenId(tokenInfo.email);
          if (!user) throw new Error("Failed to create user");
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, user.id, cookieOptions);
          return { success: true, user };
        } catch (error: any) {
          throw new Error(`Google authentication failed: ${error.message}`);
        }
      }),
    loginWithWhatsApp: publicProcedure
      .input(z.object({
        phoneNumber: z.string(),
        verificationCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        try {
          const openId = `whatsapp_${input.phoneNumber}`;
          await db.upsertUser({
            openId,
            name: input.phoneNumber,
            email: undefined,
            loginMethod: "whatsapp",
          });
          const user = await db.getUserByOpenId(openId);
          if (!user) throw new Error("Failed to create user");
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(COOKIE_NAME, user.id, cookieOptions);
          return { success: true, user };
        } catch (error: any) {
          throw new Error(`WhatsApp authentication failed: ${error.message}`);
        }
      }),
  }),

  whatsapp: router({
    sendMessage: protectedProcedure.input(z.object({ phoneNumber: z.string(), message: z.string() })).mutation(async ({ ctx, input }) => ({ success: true, messageId: `msg_${Date.now()}` })),
    sendFinancialReport: protectedProcedure.input(z.object({ phoneNumber: z.string(), reportType: z.enum(["summary", "affiliate"]) })).mutation(async ({ ctx, input }) => ({ success: true, messageId: `msg_${Date.now()}` })),
  }),

  reports: router({
    generateFinancialReport: protectedProcedure
      .input(z.object({
        format: z.enum(["pdf", "excel"]),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const transactions = await db.getTransactionsByUser(ctx.user.id);
        const summary = await db.getFinancialSummary(ctx.user.id);
        return { success: true, data: { transactions, summary } };
      }),
    generateAffiliateReport: protectedProcedure
      .input(z.object({ format: z.enum(["pdf", "excel"]) }))
      .mutation(async ({ ctx, input }) => {
        const affiliate = await db.getAffiliateByUserId(ctx.user.id);
        if (!affiliate) throw new Error("User is not an affiliate");
        return { success: true, data: { affiliate } };
      }),
  }),

  stripe: router({
    createCheckoutSession: protectedProcedure
      .input(z.object({
        amount: z.number().positive(),
        affiliateCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const Stripe = require("stripe").default;
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "brl",
                product_data: {
                  name: "Saque de Comissão",
                  description: `Saque de comissão - Código: ${input.affiliateCode}`,
                },
                unit_amount: Math.round(input.amount * 100),
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          customer_email: ctx.user.email,
          client_reference_id: ctx.user.id.toString(),
          metadata: {
            user_id: ctx.user.id.toString(),
            customer_email: ctx.user.email,
            customer_name: ctx.user.name,
            affiliate_code: input.affiliateCode,
            payout_type: "commission",
          },
          success_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/affiliates?payment=success`,
          cancel_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/affiliates?payment=cancelled`,
          allow_promotion_codes: true,
        });

        return { checkoutUrl: session.url };
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Social authentication procedures

// Reports procedures

// WhatsApp procedures
