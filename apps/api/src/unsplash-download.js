const { setCors, sendJson } = require("./http");

async function handler(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "POST") return sendJson(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" });
  if (!process.env.UNSPLASH_ACCESS_KEY) return sendJson(res, 503, { ok: false, error: "PROVIDER_NOT_CONFIGURED" });

  let body = {};
  try {
    if (req.body && typeof req.body === "object") {
      body = req.body;
    } else {
      let raw = "";
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4096) return sendJson(res, 413, { ok: false, error: "PAYLOAD_TOO_LARGE" });
      }
      body = raw ? JSON.parse(raw) : {};
    }
  } catch {
    return sendJson(res, 400, { ok: false, error: "INVALID_JSON" });
  }
  const photoId = String(body.photoId || "");
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(photoId)) {
    return sendJson(res, 400, { ok: false, error: "INVALID_PHOTO_ID" });
  }

  try {
    const headers = { Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`, "Accept-Version": "v1" };
    const photoResponse = await fetch(`https://api.unsplash.com/photos/${encodeURIComponent(photoId)}`, {
      headers, signal: AbortSignal.timeout(10000)
    });
    if (!photoResponse.ok) return sendJson(res, 502, { ok: false, error: "PHOTO_LOOKUP_FAILED" });
    const photo = await photoResponse.json();
    const target = new URL(photo.links?.download_location || "");
    if (target.origin !== "https://api.unsplash.com") {
      return sendJson(res, 502, { ok: false, error: "INVALID_DOWNLOAD_ENDPOINT" });
    }
    const tracked = await fetch(target, { headers, signal: AbortSignal.timeout(10000) });
    if (!tracked.ok) return sendJson(res, 502, { ok: false, error: "DOWNLOAD_TRACKING_FAILED" });
    return sendJson(res, 200, { ok: true, tracked: true });
  } catch {
    return sendJson(res, 502, { ok: false, error: "DOWNLOAD_TRACKING_UNAVAILABLE" });
  }
}

module.exports = handler;
