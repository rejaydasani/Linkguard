import { useState } from "react";
import Head from "next/head";

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 };

function ScoreGauge({ score }) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "var(--signal)" : score >= 50 ? "var(--warn)" : "var(--danger)";

  return (
    <div className="gauge-wrap">
      <svg width="108" height="108" viewBox="0 0 108 108">
        <circle cx="54" cy="54" r={radius} fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          cx="54"
          cy="54"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 54 54)"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="gauge-score">
        <span className="num" style={{ color }}>
          {score}
        </span>
        <span className="denom">/ 100</span>
      </div>
    </div>
  );
}

function PricingCard({ plan, name, price, desc, features, featured, bars, onCheckout }) {
  const [expanded, setExpanded] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || loading) return;
    setLoading(true);
    setError(null);
    const err = await onCheckout(plan, email);
    if (err) {
      setError(err);
      setLoading(false);
    }
    // On success the browser is redirected to Stripe, so no need to reset loading.
  }

  return (
    <div className={`price-card ${featured ? "featured" : ""}`}>
      <div className="signal-bars">
        <span className={`bar-1 ${bars >= 1 ? "active" : ""}`} />
        <span className={`bar-2 ${bars >= 2 ? "active" : ""}`} />
        <span className={`bar-3 ${bars >= 3 ? "active" : ""}`} />
      </div>
      <h3>{name}</h3>
      <div className="price">
        {price}
        <span>/mo</span>
      </div>
      <p className="desc">{desc}</p>
      <ul>
        {features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      {plan === "free" ? (
        <a className="price-card-btn" href="#top">
          Start free
        </a>
      ) : expanded ? (
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            type="email"
            required
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            style={{
              background: "var(--bg-panel-alt)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: "10px 12px",
              color: "var(--text-primary)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.85rem",
            }}
          />
          <button type="submit" className="price-card-btn" disabled={loading}>
            {loading ? "Redirecting…" : "Continue to checkout"}
          </button>
          {error && <span style={{ color: "var(--danger)", fontSize: "0.78rem" }}>{error}</span>}
        </form>
      ) : (
        <button type="button" className="price-card-btn" onClick={() => setExpanded(true)}>
          Get started
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const [monitorEmail, setMonitorEmail] = useState("");
  const [monitorStatus, setMonitorStatus] = useState("idle"); // idle | loading | success | error
  const [monitorMessage, setMonitorMessage] = useState("");

  async function handleScan(e) {
    e.preventDefault();
    if (!url.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);
    setMonitorStatus("idle");

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError("Something went wrong reaching our scanner. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleMonitorSignup(e) {
    e.preventDefault();
    if (!monitorEmail.trim() || monitorStatus === "loading") return;

    setMonitorStatus("loading");
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: monitorEmail, url: result.url }),
      });
      const data = await res.json();
      if (data.error) {
        setMonitorStatus("error");
        setMonitorMessage(data.error);
      } else {
        setMonitorStatus("success");
        setMonitorMessage("You're set — we'll email you when this site needs attention.");
      }
    } catch (err) {
      setMonitorStatus("error");
      setMonitorMessage("Something went wrong. Please try again.");
    }
  }

  async function handleCheckout(plan, email) {
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, email }),
      });
      const data = await res.json();
      if (data.error) return data.error;
      if (data.url) {
        window.location.href = data.url;
        return null;
      }
      return "Something went wrong starting checkout.";
    } catch (err) {
      return "Something went wrong starting checkout.";
    }
  }

  const sortedIssues = result?.issues
    ? [...result.issues].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])
    : [];

  return (
    <div className="page" id="top">
      <Head>
        <title>LinkGuard — Find out what's quietly breaking on your site</title>
        <meta
          name="description"
          content="LinkGuard scans your website for broken links, missing alt text, and slow pages — then emails you a plain-English report every week."
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="LinkGuard — Find out what's quietly breaking on your site" />
        <meta
          property="og:description"
          content="Free instant website health scan — broken links, missing alt text, slow pages. Automated weekly reports for sites you depend on."
        />
        <meta property="og:image" content="/og.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="LinkGuard — Find out what's quietly breaking on your site" />
        <meta
          name="twitter:description"
          content="Free instant website health scan — broken links, missing alt text, slow pages."
        />
        <meta name="twitter:image" content="/og.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "LinkGuard",
              applicationCategory: "BusinessApplication",
              description:
                "Automated website health monitoring — broken link detection, accessibility checks, and page speed alerts delivered by email.",
              offers: [
                { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
                { "@type": "Offer", name: "Starter", price: "9", priceCurrency: "USD" },
                { "@type": "Offer", name: "Agency", price: "29", priceCurrency: "USD" },
              ],
            }),
          }}
        />
      </Head>

      <div className="radar-field">
        <div className="shell">
          <nav className="nav">
            <div className="brand">
              <span className="brand-mark" />
              LinkGuard
            </div>
            <div className="nav-links">
              <a href="#how-it-works">How it works</a>
              <a href="#pricing">Pricing</a>
              <a href="/dashboard">My sites</a>
            </div>
          </nav>

          <section className="hero">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Live site diagnostic
            </span>
            <h1>
              Find out what&rsquo;s <span className="accent">quietly breaking</span> on your site.
            </h1>
            <p>
              Paste your URL for a free, instant scan for broken links, missing alt text, and slow
              pages. No signup required to see your first report.
            </p>

            <form className={`scan-module ${loading ? "is-scanning" : ""}`} onSubmit={handleScan}>
              <div className="scan-form">
                <input
                  type="text"
                  placeholder="yourwebsite.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={loading}
                  aria-label="Website URL to scan"
                />
                <button type="submit" className="scan-btn" disabled={loading}>
                  {loading ? "Scanning…" : "Scan now"}
                </button>
              </div>
            </form>
            <div className="scan-hint">$ takes about 5–10 seconds · checks up to 15 links per scan</div>

            {error && <div className="scan-error">{error}</div>}

            {result && (
              <div className="results">
                <div className="results-header">
                  <ScoreGauge score={result.score} />
                  <div className="results-meta">
                    <div className="url">{result.url}</div>
                    <div className="sub">
                      {sortedIssues.length === 0
                        ? "No issues found in this scan."
                        : `${sortedIssues.length} issue${sortedIssues.length === 1 ? "" : "s"} found`}
                    </div>
                    <div className="stats">
                      <span>
                        Load time: <strong>{(result.loadTimeMs / 1000).toFixed(1)}s</strong>
                      </span>
                      <span>
                        Links checked: <strong>{result.linksChecked}</strong>
                      </span>
                      <span>
                        Images found: <strong>{result.imagesFound}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {sortedIssues.length === 0 ? (
                  <div className="all-clear">✓ Everything we checked came back clean.</div>
                ) : (
                  <div className="issue-list">
                    {sortedIssues.map((issue, i) => (
                      <div className="issue-row" key={i}>
                        <span className={`status-dot ${issue.severity}`} />
                        <div className="issue-text">
                          <div className="category">{issue.category}</div>
                          <div className="message">{issue.message}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div
                  style={{
                    marginTop: 24,
                    paddingTop: 20,
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  {monitorStatus === "success" ? (
                    <div className="all-clear">✓ {monitorMessage}</div>
                  ) : (
                    <form
                      onSubmit={handleMonitorSignup}
                      style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}
                    >
                      <span style={{ fontSize: "0.88rem", color: "var(--text-muted)", flexBasis: "100%" }}>
                        Want this checked automatically every month, free?
                      </span>
                      <input
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={monitorEmail}
                        onChange={(e) => setMonitorEmail(e.target.value)}
                        disabled={monitorStatus === "loading"}
                        style={{
                          flex: 1,
                          minWidth: 200,
                          background: "var(--bg-panel-alt)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          padding: "10px 12px",
                          color: "var(--text-primary)",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.85rem",
                        }}
                      />
                      <button type="submit" className="scan-btn" disabled={monitorStatus === "loading"}>
                        {monitorStatus === "loading" ? "Saving…" : "Start monitoring"}
                      </button>
                      {monitorStatus === "error" && (
                        <span style={{ color: "var(--danger)", fontSize: "0.78rem", flexBasis: "100%" }}>
                          {monitorMessage}
                        </span>
                      )}
                    </form>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="section" id="how-it-works">
        <div className="shell">
          <div className="section-head">
            <div className="kicker">How it works</div>
            <h2>Three steps. Zero dashboards to babysit.</h2>
            <p>LinkGuard runs in the background and only shows up when something needs your attention.</p>
          </div>
          <div className="steps">
            <div className="step-card">
              <div className="step-num">1</div>
              <h3>Add your site</h3>
              <p>Paste your URL once. No plugin to install, no code to add to your site.</p>
            </div>
            <div className="step-card">
              <div className="step-num">2</div>
              <h3>We scan on a schedule</h3>
              <p>
                Broken links, missing alt text, slow pages, missing meta tags — checked automatically,
                on repeat.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">3</div>
              <h3>You get a plain-English report</h3>
              <p>Straight to your inbox. Only what changed, only what matters.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="shell">
          <div className="section-head">
            <div className="kicker">Pricing</div>
            <h2>Start free. Upgrade when it's saving you real time.</h2>
            <p>No contracts. Cancel anytime.</p>
          </div>
          <div className="pricing-grid">
            <PricingCard
              plan="free"
              name="Free"
              price="$0"
              desc="One site, scanned monthly. Great for a personal site or a single client."
              features={["1 website", "Monthly email report", "Broken link + alt text checks"]}
              bars={1}
              onCheckout={handleCheckout}
            />
            <PricingCard
              plan="starter"
              name="Starter"
              price="$9"
              desc="For a site you actually depend on for business."
              features={["1 website", "Weekly scans", "Instant downtime alerts", "Full issue history"]}
              featured
              bars={2}
              onCheckout={handleCheckout}
            />
            <PricingCard
              plan="agency"
              name="Agency"
              price="$29"
              desc="Manage every client site from one place."
              features={["Up to 10 websites", "Weekly scans + alerts", "White-label PDF reports", "Priority support"]}
              bars={3}
              onCheckout={handleCheckout}
            />
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="shell" style={{ display: "flex", justifyContent: "space-between", width: "100%", flexWrap: "wrap", gap: 12 }}>
          <span>LinkGuard — automated site health monitoring.</span>
          <span>Built with Next.js, deployed on Vercel.</span>
        </div>
      </footer>
    </div>
  );
}
