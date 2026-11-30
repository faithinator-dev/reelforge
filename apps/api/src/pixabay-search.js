const { setCors, sendJson } = require("./http");
const cache = new Map();
const TTL = 24 * 60 * 60 * 1000;
function clamp(value, fallback, min, max) {
  const number = Number.parseInt(value, 10);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}
async function handler(req, res, url = new URL(req.url, `http://${req.headers.host || "localhost"}`)) {
  setCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET") return sendJson(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" });
  const query = (url.searchParams.get("q") || "").trim();
  const orientation = url.searchParams.get("orientation") || "portrait";
  const type = url.searchParams.get("type") === "image" ? "image" : "video";
  const page = clamp(url.searchParams.get("page"), 1, 1, 100);
  const perPage = clamp(url.searchParams.get("per_page"), 9, 3, 20);
  if (query.length < 2 || query.length > 100) return sendJson(res, 400, { ok: false, error: "INVALID_QUERY", message: "Search text must be between 2 and 100 characters." });
  if (!["portrait", "landscape", "square"].includes(orientation)) return sendJson(res, 400, { ok: false, error: "INVALID_ORIENTATION", message: "Orientation must be portrait, landscape, or square." });
  if (!process.env.PIXABAY_API_KEY) return sendJson(res, 503, { ok: false, error: "PROVIDER_NOT_CONFIGURED", provider: "Pixabay", message: "Add PIXABAY_API_KEY to the API environment to enable Pixabay search." });
  const cacheKey = [type, query.toLowerCase(), orientation, page, perPage].join(":");
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return sendJson(res, 200, { ...cached.payload, cached: true });
  }
  const endpoint = new URL(type === "image" ? "https://pixabay.com/api/" : "https://pixabay.com/api/videos/");
  endpoint.searchParams.set("key", process.env.PIXABAY_API_KEY);
  endpoint.searchParams.set("q", query);
  endpoint.searchParams.set("page", String(page));
  endpoint.searchParams.set("per_page", String(perPage));
  endpoint.searchParams.set("safesearch", "true");
  endpoint.searchParams.set("orientation", orientation === "square" ? "all" : orientation === "portrait" ? "vertical" : "horizontal");
  if (type === "image") endpoint.searchParams.set("image_type", "photo");
  try {
    const response = await fetch(endpoint, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) {
      const limited = response.status === 429;
      return sendJson(res, limited ? 429 : 502, { ok: false, error: limited ? "PROVIDER_RATE_LIMIT" : "PROVIDER_ERROR", message: limited ? "Pixabay rate limit reached. Try again after the limit resets." : `Pixabay responded with status ${response.status}. Try again later.` });
    }
    const data = await response.json();
    const hits = Array.isArray(data.hits) ? data.hits : [];
    const results = type === "image" ? hits.map((hit) => ({
      id: String(hit.id), provider: "Pixabay", creator: hit.user || "Pixabay contributor",
      creatorUrl: hit.user_id ? `https://pixabay.com/users/${encodeURIComponent(hit.user)}-${hit.user_id}/` : null,
      sourceUrl: hit.pageURL || "https://pixabay.com/", thumbnail: hit.webformatURL || hit.previewURL,
      previewUrl: hit.previewURL, downloadUrl: hit.largeImageURL || hit.webformatURL || null,
      width: Number(hit.webformatWidth || hit.previewWidth) || null,
      height: Number(hit.webformatHeight || hit.previewHeight) || null, duration: null
    })).filter((item) => item.thumbnail) : hits.map((hit) => {
      const rendition = hit.videos?.medium?.url ? hit.videos.medium : hit.videos?.small;
      return {
        id: String(hit.id), provider: "Pixabay", creator: hit.user || "Pixabay contributor",
        creatorUrl: hit.user_id ? `https://pixabay.com/users/${encodeURIComponent(hit.user)}-${hit.user_id}/` : null,
        sourceUrl: hit.pageURL || "https://pixabay.com/", thumbnail: rendition?.thumbnail || null,
        downloadUrl: rendition?.url || null, width: Number(rendition?.width) || null,
        height: Number(rendition?.height) || null, duration: Number(hit.duration) || null
      };
    }).filter((item) => item.thumbnail && item.downloadUrl);
    const payload = { ok: true, provider: "Pixabay", providerUrl: "https://pixabay.com/",
      attributionRequiredByApp: "Display Pixabay as the source and credit the contributor where possible.",
      page, perPage, totalResults: Number(data.totalHits) || results.length,
      ...(type === "image" ? { images: results } : { videos: results }) };
    cache.set(cacheKey, { expiresAt: Date.now() + TTL, payload });
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=86400");
    return sendJson(res, 200, payload);
  } catch (error) {
    return sendJson(res, 502, { ok: false, error: error?.name === "TimeoutError" ? "PROVIDER_TIMEOUT" : "PROVIDER_UNAVAILABLE", message: "Pixabay could not be reached. Try again later or use your local media library." });
  }
}
module.exports = handler;
