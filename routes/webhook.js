import express from "express";
import Stripe from "stripe";
import db from "../db.js";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, "SUA_CHAVE_WEBHOOK_DO_STRIPE");
  } catch (err) {
    console.log(err);
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const userId = paymentIntent.metadata.userId;

    // Atualiza o usuário para paid = TRUE
    await db.execute("UPDATE users SET paid = TRUE WHERE id = ?", [userId]);
    console.log(`Usuário ${userId} pagou!`);
  }

  res.json({ received: true });
});

export default router;
