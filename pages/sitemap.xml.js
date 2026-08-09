export default function Sitemap() {
  return null;
}

export async function getServerSideProps({ res }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const pages = ["", "/dashboard"];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${pages
    .map(
      (path) => `<url>
    <loc>${siteUrl}${path}</loc>
  </url>`
    )
    .join("\n  ")}
</urlset>`;

  res.setHeader("Content-Type", "text/xml");
  res.write(body);
  res.end();

  return { props: {} };
}
