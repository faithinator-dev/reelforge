const { setCors, sendJson } = require("./http");

function clampNumber(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

async function handler(req, res, url = new URL(req.url, `http://${req.headers.host || "localhost"}`)) {
  setCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET") return sendJson(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" });

  const query = (url.searchParams.get("q") || "").trim();
  const orientation = url.searchParams.get("orientation") || "landscape";
  const perPage = clampNumber(url.searchParams.get("per_page"), 9, 1, 12);
  const page = clampNumber(url.searchParams.get("page"), 1, 1, 100);

  if (query.length < 2 || query.length > 90) {
    return sendJson(res, 400, { ok: false, error: "INVALID_QUERY", message: "Search text must be between 2 and 90 characters." });
  }
  if (!["landscape", "portrait", "squarish"].includes(orientation)) {
    return sendJson(res, 400, { ok: false, error: "INVALID_ORIENTATION", message: "Orientation must be landscape, portrait, or square." });
  }
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return sendJson(res, 503, {
    ok: false, error: "PROVIDER_NOT_CONFIGURED", provider: "Unsplash",
    message: "Unsplash search is not configured on the API. Add UNSPLASH_ACCESS_KEY to the API project's environment variables."
  });

  const endpoint = new URL("https://api.unsplash.com/search/photos");
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("orientation", orientation);
  endpoint.searchParams.set("content_filter", "high");
  endpoint.searchParams.set("per_page", String(perPage));
  endpoint.searchParams.set("page", String(page));

  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1", Accept: "application/json" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) {
      return sendJson(res, response.status === 429 ? 429 : 502, {
        ok: false, error: response.status === 429 ? "PROVIDER_RATE_LIMIT" : "PROVIDER_ERROR",
        message: `Unsplash responded with status ${response.status}. Try again later.`
      });
    }
    const data = await response.json();
    const photos = (Array.isArray(data.results) ? data.results : []).map((photo) => {
      const user = photo.user || {};
      const addUtm = (value) => {
        try {
          const target = new URL(value);
          target.searchParams.set("utm_source", "reelforge");
          target.searchParams.set("utm_medium", "referral");
          return target.toString();
        } catch { return "https://unsplash.com/"; }
      };
      return {
        id: String(photo.id),
        description: photo.alt_description || photo.description || "Unsplash photo",
        width: Number(photo.width) || null,
        height: Number(photo.height) || null,
        color: photo.color || null,
        thumbnail: photo.urls?.small || photo.urls?.thumb || null,
        imageUrl: photo.urls?.regular || photo.urls?.small || null,
        creator: user.name || "Unsplash contributor",
        creatorUrl: addUtm(user.links?.html),
        sourceUrl: addUtm(photo.links?.html),
        providerUrl: "https://unsplash.com/"
      };
    }).filter((photo) => photo.imageUrl && photo.thumbnail);

    return sendJson(res, 200, {
      ok: true, provider: "Unsplash", providerUrl: "https://unsplash.com/",
      page, perPage, totalResults: Number(data.total) || photos.length, photos
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return sendJson(res, 502, {
      ok: false, error: timedOut ? "PROVIDER_TIMEOUT" : "PROVIDER_UNAVAILABLE",
      message: "Unsplash could not be reached. Try again in a moment."
    });
  }
}

module.exports = handler;
