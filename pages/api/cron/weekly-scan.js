import { supabase } from "@/lib/supabase";
import { runScan } from "@/lib/scanEngine";
import { sendReportEmail } from "@/lib/email";

// Free-tier sites are only rescanned/emailed roughly once a month, even
// though this cron itself runs weekly — this keeps free usage light while
// still using one shared schedule instead of two separate crons.
const FREE_TIER_INTERVAL_DAYS = 28;

function daysSince(dateString) {
  if (!dateString) return Infinity;
  return (Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24);
}

export default async function handler(req, res) {
  // Vercel automatically sends this header when it triggers a cron job —
  // verifying it stops anyone else from hitting this URL and burning your
  // scan/email quota.
  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { data: sites, error } = await supabase
    .from("sites")
    .select("id, email, url, last_scanned_at, accounts!inner(plan, status)");

  if (error) {
    console.error("Failed to load sites:", error);
    return res.status(500).json({ error: "Failed to load sites" });
  }

  const results = { scanned: 0, skipped: 0, failed: 0 };

  for (const site of sites) {
    const plan = site.accounts?.plan || "free";
    const status = site.accounts?.status || "active";

    if (status !== "active") {
      results.skipped += 1;
      continue;
    }

    // Free plan: only rescan roughly monthly. Starter/Agency: every run (weekly).
    if (plan === "free" && daysSince(site.last_scanned_at) < FREE_TIER_INTERVAL_DAYS) {
      results.skipped += 1;
      continue;
    }

    try {
      const scanResult = await runScan(site.url);

      if (scanResult.error) {
        results.failed += 1;
        continue;
      }

      await supabase
        .from("sites")
        .update({ last_scanned_at: new Date().toISOString(), last_score: scanResult.score })
        .eq("id", site.id);

      await supabase.from("scans").insert({
        site_id: site.id,
        score: scanResult.score,
        issues: scanResult.issues,
      });

      await sendReportEmail({ to: site.email, siteUrl: site.url, result: scanResult, plan });

      results.scanned += 1;
    } catch (err) {
      console.error(`Scan failed for ${site.url}:`, err);
      results.failed += 1;
    }
  }

  return res.status(200).json(results);
}
