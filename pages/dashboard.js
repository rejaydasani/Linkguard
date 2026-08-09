import { useState } from "react";
import Head from "next/head";
import Link from "next/link";

function scoreColor(score) {
  if (score === null || score === undefined) return "var(--text-faint)";
  return score >= 80 ? "var(--signal)" : score >= 50 ? "var(--warn)" : "var(--danger)";
}

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");
  const [data, setData] = useState(null);

  async function handleLookup(e) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;

    setStatus("loading");
    setData(null);
    try {
      const res = await fetch(`/api/my-sites?email=${encodeURIComponent(email)}`);
      const json = await res.json();
      if (json.error) {
        setStatus("error");
        setMessage(json.error);
      } else {
        setStatus("success");
        setData(json);
      }
    } catch (err) {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="page">
      <Head>
        <title>Your sites — LinkGuard</title>
      </Head>

      <div className="radar-field">
        <div className="shell">
          <nav className="nav">
            <Link href="/" className="brand" style={{ textDecoration: "none" }}>
              <span className="brand-mark" />
              LinkGuard
            </Link>
          </nav>

          <section className="hero" style={{ paddingBottom: 24 }}>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Your monitored sites
            </span>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}>Look up your reports</h1>
            <p>Enter the email you used to sign up to see your sites and recent scan history.</p>

            <form className="scan-module" onSubmit={handleLookup}>
              <div className="scan-form">
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === "loading"}
                  aria-label="Your email"
                />
                <button type="submit" className="scan-btn" disabled={status === "loading"}>
                  {status === "loading" ? "Looking up…" : "View my sites"}
                </button>
              </div>
            </form>

            {status === "error" && <div className="scan-error">{message}</div>}

            {status === "success" && data && (
              <div className="results" style={{ textAlign: "left" }}>
                <div className="results-header" style={{ border: "none", paddingBottom: 0, marginBottom: 16 }}>
                  <div className="results-meta">
                    <div className="url">{data.account.email}</div>
                    <div className="sub" style={{ textTransform: "capitalize" }}>
                      {data.account.plan} plan · {data.account.status}
                    </div>
                  </div>
                </div>

                {data.sites.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    No sites yet — run a free scan on the homepage and add one.
                  </p>
                ) : (
                  <div className="issue-list">
                    {data.sites.map((site) => (
                      <div key={site.id} className="issue-row" style={{ flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                          <span className="url" style={{ fontSize: "0.9rem" }}>
                            {site.url}
                          </span>
                          <span
                            className="num"
                            style={{
                              fontFamily: "var(--font-mono)",
                              fontWeight: 700,
                              color: scoreColor(site.last_score),
                            }}
                          >
                            {site.last_score ?? "—"}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.78rem", color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
                          {site.last_scanned_at
                            ? `Last scanned ${new Date(site.last_scanned_at).toLocaleDateString()}`
                            : "Not scanned yet — first report is on the way"}
                        </div>
                        {site.history.length > 1 && (
                          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                            {site.history
                              .slice()
                              .reverse()
                              .map((h, i) => (
                                <div
                                  key={i}
                                  title={`${h.score} on ${new Date(h.scanned_at).toLocaleDateString()}`}
                                  style={{
                                    width: 10,
                                    height: 24,
                                    borderRadius: 2,
                                    background: scoreColor(h.score),
                                    opacity: 0.35 + (0.65 * (i + 1)) / site.history.length,
                                  }}
                                />
                              ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
