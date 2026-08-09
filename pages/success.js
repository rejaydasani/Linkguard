import Head from "next/head";
import Link from "next/link";

export default function Success() {
  return (
    <div className="page radar-field" style={{ minHeight: "100vh", display: "flex", alignItems: "center" }}>
      <Head>
        <title>You're all set — LinkGuard</title>
      </Head>
      <div className="shell" style={{ textAlign: "center" }}>
        <div className="eyebrow">
          <span className="eyebrow-dot" />
          Subscription active
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", margin: "0 0 16px" }}>
          You&rsquo;re all set.
        </h1>
        <p style={{ color: "var(--text-muted)", maxWidth: 480, margin: "0 auto 32px" }}>
          Your subscription is active. Head back to the homepage and add your site&rsquo;s URL to the
          free scan box — once it&rsquo;s saved, your weekly reports will start automatically.
        </p>
        <Link href="/" className="scan-btn" style={{ textDecoration: "none", display: "inline-block" }}>
          Back to LinkGuard
        </Link>
      </div>
    </div>
  );
}
