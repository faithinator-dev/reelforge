const { setCors, sendJson } = require("./http");
const pixabaySearch = require("./pixabay-search");

function clampNumber(value, fallback, min, max) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}

async function handler(req, res, url = new URL(req.url, `http://${req.headers.host || "localhost"}`)) {
  setCors(req, res);
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method !== "GET") return sendJson(res, 405, { ok: false, error: "METHOD_NOT_ALLOWED" });

  const query = (url.searchParams.get("q") || "").trim();
  const orientation = url.searchParams.get("orientation") || "portrait";
  const perPage = clampNumber(url.searchParams.get("per_page"), 8, 1, 12);
  const page = clampNumber(url.searchParams.get("page"), 1, 1, 100);

  if (query.length < 2 || query.length > 90) {
    return sendJson(res, 400, { ok: false, error: "INVALID_QUERY", message: "Search text must be between 2 and 90 characters." });
  }
  if (!["portrait", "landscape", "square"].includes(orientation)) {
    return sendJson(res, 400, { ok: false, error: "INVALID_ORIENTATION", message: "Orientation must be portrait, landscape, or square." });
  }
  if (!process.env.PEXELS_API_KEY) {\n    url.searchParams.set("type", "video");\n    return pixabaySearch(req, res, url);
    return sendJson(res, 503, {
      ok: false,
      error: "PROVIDER_NOT_CONFIGURED",
      provider: "Pexels",
      message: "Pexels search is optional and is not configured. You can still create projects with clips you own or have permission to use."
    });
  }

  const endpoint = new URL("https://api.pexels.com/v1/videos/search");
  endpoint.searchParams.set("query", query);
  endpoint.searchParams.set("orientation", orientation);
  endpoint.searchParams.set("per_page", String(perPage));
  endpoint.searchParams.set("page", String(page));

  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: process.env.PEXELS_API_KEY, Accept: "application/json" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      return sendJson(res, status, { ok: false, error: response.status === 429 ? "PROVIDER_RATE_LIMIT" : "PROVIDER_ERROR", message: `Pexels responded with status ${response.status}. Try again later.` });
    }
    const data = await response.json();
    const videos = (Array.isArray(data.videos) ? data.videos : []).map((video) => {
      const files = Array.isArray(video.video_files) ? video.video_files : [];
      const ranked = [...files].sort((a, b) => {
        const score = (file) => (file.width >= 720 ? 2 : 0) + (file.quality === "hd" ? 1 : 0);
        return score(b) - score(a);
      });
      const preferred = ranked.find((file) => file.file_type === "video/mp4") || ranked[0];
      return {
        id: String(video.id),
        duration: Number(video.duration) || null,
        width: Number(video.width) || null,
        height: Number(video.height) || null,
        thumbnail: video.image || null,
        creator: video.user?.name || "Pexels contributor",
        creatorUrl: video.user?.url || null,
        sourceUrl: video.url || "https://www.pexels.com/",
        downloadUrl: preferred?.link || null,
        fileWidth: Number(preferred?.width) || null,
        fileHeight: Number(preferred?.height) || null
      };
    }).filter((video) => video.downloadUrl);

    return sendJson(res, 200, {
      ok: true,
      provider: "Pexels",
      providerUrl: "https://www.pexels.com/",
      attributionRequiredByApp: "Show a visible Pexels link and credit contributors where possible.",
      page,
      perPage,
      totalResults: Number(data.total_results) || videos.length,
      videos
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    return sendJson(res, 502, { ok: false, error: timedOut ? "PROVIDER_TIMEOUT" : "PROVIDER_UNAVAILABLE", message: "The clip provider could not be reached. Try again later or use your local media library." });
  }
}

module.exports = handler;
