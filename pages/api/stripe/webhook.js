import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";

// Stripe needs the raw request body to verify the webhook signature,
// so we disable Next.js's automatic JSON body parsing for this route.
export const config = {
  api: { bodyParser: false },
};

// Small local helper to read the raw request body as a Buffer
// (avoids pulling in an extra dependency just for this one line).
function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method not allowed");
  }

  const sig = req.headers["stripe-signature"];
  let event;

  try {
    const rawBody = await readRawBody(req);
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const email = session.metadata?.email || session.customer_details?.email;
        const plan = session.metadata?.plan;

        if (email && plan) {
          await supabase
            .from("accounts")
            .update({
              plan,
              status: "active",
              stripe_customer_id: session.customer,
              stripe_subscription_id: session.subscription,
            })
            .eq("email", email);
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object;
        const email = sub.metadata?.email;
        if (email) {
          await supabase
            .from("accounts")
            .update({
              status: sub.status === "active" ? "active" : sub.status === "past_due" ? "past_due" : "active",
            })
            .eq("email", email);
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object;
        // Fall back to matching by subscription ID if metadata is missing
        // (e.g. subscription canceled directly from the Stripe dashboard).
        const email = sub.metadata?.email;
        const query = supabase.from("accounts").update({ plan: "free", status: "canceled" });

        if (email) {
          await query.eq("email", email);
        } else {
          await query.eq("stripe_subscription_id", sub.id);
        }
        break;
      }

      default:
        // Unhandled event types are fine to ignore.
        break;
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("Webhook handler error:", err);
    return res.status(500).json({ error: "Webhook handler failed" });
  }
}
