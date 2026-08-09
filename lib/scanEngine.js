import * as cheerio from "cheerio";

// How many links we actually test for "broken" status.
// Kept low so a single scan finishes inside a serverless function's time limit.
const MAX_LINKS_TO_CHECK = 15;
const FETCH_TIMEOUT_MS = 4500;

function normalizeUrl(input) {
  let url = input.trim();
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }
  return url;
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

async function checkLink(url) {
  try {
    // HEAD first (cheap); some servers reject HEAD, so fall back to GET.
    let res = await fetchWithTimeout(url, { method: "HEAD", redirect: "follow" });
    if (res.status === 405 || res.status === 501) {
      res = await fetchWithTimeout(url, { method: "GET", redirect: "follow" });
    }
    return { url, ok: res.status < 400, status: res.status };
  } catch (err) {
    return { url, ok: false, status: null, error: "unreachable" };
  }
}

function resolveUrl(base, href) {
  try {
    return new URL(href, base).href;
  } catch {
    return null;
  }
}

/**
 * Runs a full scan of a URL and returns either:
 *   { error: string }
 * or the full result object:
 *   { url, scannedAt, score, loadTimeMs, linksChecked, totalLinksFound, imagesFound, issues }
 */
export async function runScan(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { error: "Please provide a website URL." };
  }

  const targetUrl = normalizeUrl(rawUrl);

  let html;
  let loadTimeMs;
  try {
    const start = Date.now();
    const pageRes = await fetchWithTimeout(targetUrl, {
      headers: { "User-Agent": "LinkGuardBot/1.0 (+https://linkguard.app)" },
      redirect: "follow",
    });
    loadTimeMs = Date.now() - start;

    if (!pageRes.ok) {
      return {
        error: `We couldn't load that page (server responded with status ${pageRes.status}). Double-check the URL and try again.`,
      };
    }
    html = await pageRes.text();
  } catch (err) {
    return {
      error:
        "We couldn't reach that site. Make sure the URL is correct and the site is publicly accessible.",
    };
  }

  const $ = cheerio.load(html);
  const issues = [];

  // --- Title tag ---
  const title = $("title").first().text().trim();
  if (!title) {
    issues.push({
      category: "SEO",
      severity: "high",
      message: "Missing a <title> tag — this is one of the strongest signals search engines use.",
    });
  } else if (title.length > 60) {
    issues.push({
      category: "SEO",
      severity: "low",
      message: `Title tag is ${title.length} characters — search engines usually truncate past ~60.`,
    });
  }

  // --- Meta description ---
  const metaDescription = $('meta[name="description"]').attr("content");
  if (!metaDescription || !metaDescription.trim()) {
    issues.push({
      category: "SEO",
      severity: "medium",
      message: "Missing a meta description — search engines will auto-generate a snippet instead.",
    });
  }

  // --- Images missing alt text ---
  const images = $("img");
  let missingAlt = 0;
  images.each((_, el) => {
    const alt = $(el).attr("alt");
    if (alt === undefined || alt.trim() === "") missingAlt += 1;
  });
  if (missingAlt > 0) {
    issues.push({
      category: "Accessibility",
      severity: missingAlt > 5 ? "high" : "medium",
      message: `${missingAlt} image${missingAlt === 1 ? "" : "s"} missing alt text — hurts accessibility and image SEO.`,
    });
  }

  // --- Broken links ---
  const linkHrefs = new Set();
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
      return;
    }
    const resolved = resolveUrl(targetUrl, href);
    if (resolved) linkHrefs.add(resolved);
  });

  const linksArray = Array.from(linkHrefs).slice(0, MAX_LINKS_TO_CHECK);
  const linkResults = await Promise.all(linksArray.map(checkLink));
  const brokenLinks = linkResults.filter((l) => !l.ok);

  if (brokenLinks.length > 0) {
    issues.push({
      category: "Links",
      severity: brokenLinks.length > 3 ? "high" : "medium",
      message: `${brokenLinks.length} broken link${brokenLinks.length === 1 ? "" : "s"} found (checked ${linksArray.length} of ${linkHrefs.size} total links on this page).`,
      details: brokenLinks.map((l) => ({ url: l.url, status: l.status })),
    });
  }

  // --- Page speed (rough proxy: server response time) ---
  let speedSeverity = null;
  if (loadTimeMs > 3000) {
    speedSeverity = "high";
  } else if (loadTimeMs > 1500) {
    speedSeverity = "medium";
  }
  if (speedSeverity) {
    issues.push({
      category: "Speed",
      severity: speedSeverity,
      message: `Page took ${(loadTimeMs / 1000).toFixed(1)}s to respond — aim for under 1.5s.`,
    });
  }

  // --- Viewport / mobile meta tag ---
  const viewport = $('meta[name="viewport"]').attr("content");
  if (!viewport) {
    issues.push({
      category: "Mobile",
      severity: "medium",
      message: "Missing a viewport meta tag — the page may not render correctly on mobile devices.",
    });
  }

  // --- Score calculation ---
  const weights = { high: 15, medium: 8, low: 3 };
  let score = 100;
  for (const issue of issues) {
    score -= weights[issue.severity] || 5;
  }
  score = Math.max(0, Math.min(100, score));

  return {
    url: targetUrl,
    scannedAt: new Date().toISOString(),
    score,
    loadTimeMs,
    linksChecked: linksArray.length,
    totalLinksFound: linkHrefs.size,
    imagesFound: images.length,
    issues,
  };
}
