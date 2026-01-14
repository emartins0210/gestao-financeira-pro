/**
 * Stripe Products Configuration
 * Define all products and prices for the Gestor Financeiro Pro
 */

export const STRIPE_PRODUCTS = {
  COMMISSION_PAYOUT: {
    name: "Saque de Comissão",
    description: "Saque de comissões de afiliado",
    type: "service",
  },
};

export const STRIPE_PRICES = {
  // Commission payout prices are dynamic based on the amount
  // We'll create price objects on-the-fly when processing payouts
};

/**
 * Helper to create a checkout session for commission payout
 */
export async function createCommissionCheckoutSession(
  stripe: any,
  userId: string,
  userEmail: string,
  userName: string,
  amount: number, // in cents
  affiliateCode: string
) {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "brl",
          product_data: {
            name: STRIPE_PRODUCTS.COMMISSION_PAYOUT.name,
            description: `Saque de comissão - Código: ${affiliateCode}`,
          },
          unit_amount: amount,
        },
        quantity: 1,
      },
    ],
    mode: "payment",
    customer_email: userEmail,
    client_reference_id: userId,
    metadata: {
      user_id: userId,
      customer_email: userEmail,
      customer_name: userName,
      affiliate_code: affiliateCode,
      payout_type: "commission",
    },
    success_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/affiliates?payment=success`,
    cancel_url: `${process.env.FRONTEND_URL || "http://localhost:5173"}/affiliates?payment=cancelled`,
    allow_promotion_codes: true,
  });

  return session;
}
