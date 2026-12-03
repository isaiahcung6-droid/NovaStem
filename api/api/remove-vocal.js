export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { url, youtubeId, removeVocal = true } = req.body || {};
  if (!url && !youtubeId) {
    return res.status(400).json({ error: "Missing YouTube url or youtubeId." });
  }

  const apiUrl = process.env.VOCAL_REMOVER_API_URL;
  if (!apiUrl) {
    return res.status(501).json({
      error: "VOCAL_REMOVER_API_URL is not configured in Vercel Environment Variables."
    });
  }

  try {
    const upstreamRes = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.VOCAL_REMOVER_API_KEY
          ? { Authorization: `Bearer ${process.env.VOCAL_REMOVER_API_KEY}` }
          : {})
      },
      body: JSON.stringify({ url, youtubeId, removeVocal })
    });

    const contentType = upstreamRes.headers.get("content-type") || "application/json";
    if (!upstreamRes.ok) {
      const errText = await upstreamRes.text();
      return res.status(upstreamRes.status).json({
        error: errText || `Upstream extractor returned ${upstreamRes.status}`
      });
    }

    if (contentType.includes("application/json")) {
      const data = await upstreamRes.json();
      return res.status(200).json(data);
    }

    const arrayBuffer = await upstreamRes.arrayBuffer();
    res.setHeader("Content-Type", contentType);
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Failed to process vocal removal request."
    });
  }
}
