import { runScan } from "@/lib/scanEngine";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { url } = req.body || {};
  const result = await runScan(url);
  return res.status(200).json(result);
}
