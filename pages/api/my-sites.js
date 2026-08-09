import { supabase } from "@/lib/supabase";

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { email } = req.query;

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "Please provide a valid email address." });
  }

  const { data: account, error: accountError } = await supabase
    .from("accounts")
    .select("email, plan, status")
    .eq("email", email)
    .maybeSingle();

  if (accountError) {
    console.error("account lookup failed:", accountError);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }

  if (!account) {
    return res.status(404).json({ error: "No account found for that email." });
  }

  const { data: sites, error: sitesError } = await supabase
    .from("sites")
    .select("id, url, last_scanned_at, last_score")
    .eq("email", email)
    .order("created_at", { ascending: true });

  if (sitesError) {
    console.error("sites lookup failed:", sitesError);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }

  // Pull the last 5 scans per site for a lightweight history view.
  const sitesWithHistory = await Promise.all(
    (sites || []).map(async (site) => {
      const { data: history } = await supabase
        .from("scans")
        .select("score, scanned_at")
        .eq("site_id", site.id)
        .order("scanned_at", { ascending: false })
        .limit(5);
      return { ...site, history: history || [] };
    })
  );

  return res.status(200).json({ account, sites: sitesWithHistory });
}
