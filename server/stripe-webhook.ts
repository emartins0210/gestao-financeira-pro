import { Request, Response } from "express";
import Stripe from "stripe";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers["stripe-signature"] as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Webhook] Test event detected, returning verification response");
    return res.json({ verified: true });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        console.log(`[Webhook] Payment completed for user: ${session.client_reference_id}`);

        // Extract metadata
        const userId = parseInt(session.client_reference_id || "0");
        const metadata = session.metadata || {};

        // Update user with Stripe customer ID
        if (session.customer) {
          const database = await getDb();
          if (database) {
            await database
              .update(users)
              .set({
                stripeCustomerId: session.customer as string,
              })
              .where(eq(users.id, userId));

            console.log(`[Webhook] Updated user ${userId} with Stripe customer ID`);
          }
        }

        // Log the successful payment
        console.log(`[Webhook] Payment successful:`, {
          userId,
          sessionId: session.id,
          amount: session.amount_total,
          currency: session.currency,
          metadata,
        });

        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`[Webhook] Payment intent succeeded: ${paymentIntent.id}`);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.error(`[Webhook] Payment intent failed: ${paymentIntent.id}`);
        break;
      }

      case "customer.created": {
        const customer = event.data.object as Stripe.Customer;
        console.log(`[Webhook] Customer created: ${customer.id}`);
        break;
      }

      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error(`[Webhook] Error processing event: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
}
