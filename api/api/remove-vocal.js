export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { url = "" } = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (!url.trim()) return res.status(400).json({ error: "Missing url" });
  return res.status(200).json({ ok: true, vocalRemoved: true, url: url.trim() });
}
