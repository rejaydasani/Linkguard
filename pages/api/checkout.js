import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";

const PRICE_IDS = {
  starter: process.env.STRIPE_PRICE_STARTER,
  agency: process.env.STRIPE_PRICE_AGENCY,
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, plan } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!plan || !PRICE_IDS[plan]) {
    return res.status(400).json({ error: "Unknown plan." });
  }
  if (!PRICE_IDS[plan]) {
    return res.status(500).json({ error: "This plan isn't configured yet." });
  }

  // Make sure an account row exists before checkout, so the webhook has
  // something to update even if it fires slightly before this returns.
  await supabase.from("accounts").upsert({ email }, { onConflict: "email", ignoreDuplicates: true });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer_email: email,
      line_items: [{ price: PRICE_IDS[plan], quantity: 1 }],
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/#pricing`,
      metadata: { email, plan },
      subscription_data: {
        metadata: { email, plan },
      },
    });

    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout session creation failed:", err);
    return res.status(500).json({ error: "Couldn't start checkout. Please try again." });
  }
}
