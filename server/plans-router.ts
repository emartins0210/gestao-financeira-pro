import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getSubscriptionPlans,
  getSubscriptionPlanById,
  getPlanFeatures,
  getUserSubscription,
  createUserSubscription,
  updateUserSubscription,
  createBillingRecord,
  getBillingHistory,
} from "./db";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-12-27.acacia",
});

export const plansRouter = router({
  // Listar todos os planos disponíveis
  getPlans: publicProcedure.query(async () => {
    return await getSubscriptionPlans();
  }),

  // Obter detalhes de um plano específico
  getPlanDetails: publicProcedure
    .input(z.object({ planId: z.number() }))
    .query(async ({ input }) => {
      const plan = await getSubscriptionPlanById(input.planId);
      if (!plan || plan.length === 0) throw new Error("Plano não encontrado");

      const features = await getPlanFeatures(input.planId);
      return { ...plan[0], features };
    }),

  // Obter plano atual do usuário
  getCurrentPlan: protectedProcedure.query(async ({ ctx }) => {
    const subscription = await getUserSubscription(ctx.user.id);
    if (!subscription || subscription.length === 0) {
      return null;
    }

    const plan = await getSubscriptionPlanById(subscription[0].planId);
    const features = await getPlanFeatures(subscription[0].planId);

    return {
      subscription: subscription[0],
      plan: plan[0],
      features,
    };
  }),

  // Criar nova subscription (após checkout bem-sucedido)
  createSubscription: protectedProcedure
    .input(
      z.object({
        planId: z.number(),
        stripeSubscriptionId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verificar se usuário já tem subscription ativa
      const existing = await getUserSubscription(ctx.user.id);
      if (existing && existing.length > 0) {
        throw new Error("Usuário já possui uma subscription ativa");
      }

      // Criar subscription no banco
      await createUserSubscription({
        userId: ctx.user.id,
        planId: input.planId,
        stripeSubscriptionId: input.stripeSubscriptionId,
      });

      // Criar registro de billing
      const plan = await getSubscriptionPlanById(input.planId);
      if (plan && plan.length > 0) {
        await createBillingRecord({
          userId: ctx.user.id,
          planId: input.planId,
          amount: plan[0].monthlyPrice,
          status: "paid",
          description: `Primeira cobrança do plano ${plan[0].name}`,
        });
      }

      return { success: true };
    }),

  // Upgrade de plano
  upgradePlan: protectedProcedure
    .input(
      z.object({
        newPlanId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const currentSubscription = await getUserSubscription(ctx.user.id);
      if (!currentSubscription || currentSubscription.length === 0) {
        throw new Error("Usuário não possui subscription ativa");
      }

      const currentPlan = await getSubscriptionPlanById(
        currentSubscription[0].planId
      );
      const newPlan = await getSubscriptionPlanById(input.newPlanId);

      if (!currentPlan || !newPlan || currentPlan.length === 0 || newPlan.length === 0) {
        throw new Error("Plano não encontrado");
      }

      const currentPrice = parseFloat(currentPlan[0].monthlyPrice.toString());
      const newPrice = parseFloat(newPlan[0].monthlyPrice.toString());
      const priceDifference = newPrice - currentPrice;

      // Se for upgrade, cobrar a diferença
      if (priceDifference > 0) {
        // Criar cobrança imediata no Stripe
        if (currentSubscription[0].stripeSubscriptionId) {
          await stripe.invoices.create({
            customer: ctx.user.stripeCustomerId || "",
            subscription: currentSubscription[0].stripeSubscriptionId,
            description: `Upgrade de ${currentPlan[0].name} para ${newPlan[0].name}`,
          });
        }

        // Registrar cobrança no banco
        await createBillingRecord({
          userId: ctx.user.id,
          subscriptionId: currentSubscription[0].id,
          planId: input.newPlanId,
          amount: priceDifference,
          status: "pending",
          description: `Upgrade: ${currentPlan[0].name} → ${newPlan[0].name}`,
        });
      }

      // Atualizar subscription
      await updateUserSubscription(currentSubscription[0].id, {
        planId: input.newPlanId,
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      });

      return {
        success: true,
        message: `Plano atualizado para ${newPlan[0].name}`,
        priceDifference,
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };
    }),

  // Obter histórico de cobranças
  getBillingHistory: protectedProcedure.query(async ({ ctx }) => {
    return await getBillingHistory(ctx.user.id);
  }),

  // Criar sessão de checkout do Stripe
  createCheckoutSession: protectedProcedure
    .input(
      z.object({
        planId: z.number(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const plan = await getSubscriptionPlanById(input.planId);
      if (!plan || plan.length === 0) throw new Error("Plano não encontrado");

      const session = await stripe.checkout.sessions.create({
        customer_email: ctx.user.email,
        payment_method_types: ["card"] as any,
        line_items: [
          {
            price_data: {
              currency: "brl",
              product_data: {
                name: plan[0].name,
                description: plan[0].description || "",
              },
              unit_amount: Math.round(parseFloat(plan[0].monthlyPrice.toString()) * 100),
              recurring: {
                interval: "month",
              },
            },
            quantity: 1,
          },
        ],
        mode: "subscription",
        success_url: `${ctx.req.headers.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${ctx.req.headers.origin}/plans`,
        metadata: {
          userId: ctx.user.id.toString(),
          planId: input.planId.toString(),
        },
      });

      return { checkoutUrl: session.url };
    }),
});
