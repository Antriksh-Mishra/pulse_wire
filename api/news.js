module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ status: "error", message: "Method not allowed" });
  }

  const apiKey = (process.env.NEWSDATA_API_KEY || "").trim();
  if (!apiKey) {
    return res.status(500).json({
      status: "error",
      message: "NEWSDATA_API_KEY is not configured in Vercel Environment Variables."
    });
  }

  const allowedParams = ["language", "category", "country", "q", "size", "page"];
  const params = new URLSearchParams();
  params.set("apikey", apiKey);

  for (const key of allowedParams) {
    const val = req.query?.[key];
    if (typeof val === "string" && val.trim() !== "") {
      params.set(key, val.trim());
    }
  }

  try {
    const upstream = await fetch(`https://newsdata.io/api/1/latest?${params.toString()}`);
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(502).json({
      status: "error",
      message: `Failed to reach NewsData.io: ${err.message}`
    });
  }
};
