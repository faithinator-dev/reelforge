const { setCors, sendJson } = require("./http");

async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET") return sendJson(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" });
  return sendJson(res, 200, {
    ok: true,
    service: "reelforge-api",
    version: "0.1.0",
    features: {
      pexelsSearch: Boolean(process.env.PEXELS_API_KEY),
      pixabaySearch: Boolean(process.env.PIXABAY_API_KEY),
      unsplashSearch: Boolean(process.env.UNSPLASH_ACCESS_KEY),
      unsplashDownloadTracking: Boolean(process.env.UNSPLASH_ACCESS_KEY),
      paidAiRequired: false,
      publishing: "manual-only"
    },
    timestamp: new Date().toISOString()
  });
}

module.exports = handler;
