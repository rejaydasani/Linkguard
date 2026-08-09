import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_ADDRESS = process.env.EMAIL_FROM || "LinkGuard <reports@linkguard.app>";

const SEVERITY_LABEL = { high: "High", medium: "Medium", low: "Low" };

function renderIssuesHtml(issues) {
  if (!issues || issues.length === 0) {
    return `<p style="color:#2a8f70;font-weight:600;">✓ Everything we checked came back clean this week.</p>`;
  }
  const rows = issues
    .map(
      (issue) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e9f0;">
          <div style="font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#8496b3;margin-bottom:4px;">
            ${issue.category} · ${SEVERITY_LABEL[issue.severity] || issue.severity}
          </div>
          <div style="font-size:14px;color:#1a2233;">${issue.message}</div>
        </td>
      </tr>`
    )
    .join("");
  return `<table width="100%" style="border-collapse:collapse;">${rows}</table>`;
}

/**
 * Sends a scan report email to the site owner.
 * @param {Object} params
 * @param {string} params.to - recipient email
 * @param {string} params.siteUrl - the URL that was scanned
 * @param {Object} params.result - the object returned by runScan()
 * @param {string} [params.plan] - 'free' | 'starter' | 'agency' — when 'free'
 *   and issues were found, the email includes an upgrade nudge. This is the
 *   entire upsell mechanism: no manual follow-up required.
 */
export async function sendReportEmail({ to, siteUrl, result, plan = "free" }) {
  const { score, issues } = result;
  const scoreColor = score >= 80 ? "#3ed9a3" : score >= 50 ? "#f0a83c" : "#ff6b6b";
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "https://linkguard.app";

  const upgradeBlock =
    plan === "free" && issues && issues.length > 0
      ? `
    <div style="margin-top:28px;padding:18px 20px;background:#f5f7fa;border-radius:10px;">
      <p style="margin:0 0 10px;font-size:13px;color:#1a2233;">
        You're on the free monthly plan. Upgrade to <strong>Starter</strong> for weekly scans
        and instant alerts the moment something breaks — before it costs you traffic.
      </p>
      <a href="${siteBase}/#pricing" style="display:inline-block;background:#3ed9a3;color:#06251c;font-weight:600;font-size:13px;padding:9px 16px;border-radius:6px;text-decoration:none;">
        See plans
      </a>
    </div>`
      : "";

  const html = `
  <div style="font-family:-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;margin:0 auto;padding:24px;">
    <div style="font-weight:700;font-size:15px;color:#1a2233;margin-bottom:24px;">LinkGuard</div>
    <h1 style="font-size:20px;color:#1a2233;margin:0 0 6px;">Your weekly site health report</h1>
    <p style="color:#8496b3;font-size:14px;margin:0 0 24px;">${siteUrl}</p>

    <div style="display:inline-block;background:#f5f7fa;border-radius:10px;padding:16px 22px;margin-bottom:24px;">
      <span style="font-size:28px;font-weight:700;color:${scoreColor};">${score}</span>
      <span style="font-size:13px;color:#8496b3;"> / 100 health score</span>
    </div>

    ${renderIssuesHtml(issues)}
    ${upgradeBlock}

    <p style="color:#8496b3;font-size:12px;margin-top:32px;">
      You're receiving this because ${siteUrl} is being monitored on LinkGuard.
    </p>
  </div>`;

  return resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject:
      issues && issues.length > 0
        ? `${issues.length} issue${issues.length === 1 ? "" : "s"} found on ${siteUrl}`
        : `All clear — ${siteUrl} health report`,
    html,
  });
}
