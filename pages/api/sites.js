import { supabase } from "@/lib/supabase";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizeUrl(input) {
  let url = input.trim();
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  return url;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email, url } = req.body || {};

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }
  if (!url || typeof url !== "string" || !url.trim()) {
    return res.status(400).json({ error: "Please provide a website URL." });
  }

  const normalizedUrl = normalizeUrl(url);

  // Make sure the account row exists (defaults to the free plan).
  const { error: accountError } = await supabase
    .from("accounts")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });

  if (accountError) {
    console.error("accounts upsert failed:", accountError);
    return res.status(500).json({ error: "Something went wrong saving your account. Please try again." });
  }

  // Add the site, ignoring if this email is already monitoring this exact URL.
  const { error: siteError } = await supabase
    .from("sites")
    .upsert({ email, url: normalizedUrl }, { onConflict: "email,url", ignoreDuplicates: true });

  if (siteError) {
    console.error("sites upsert failed:", siteError);
    return res.status(500).json({ error: "Something went wrong saving your site. Please try again." });
  }

  return res.status(200).json({ ok: true });
}
