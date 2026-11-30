const http = require("node:http");
const health = require("./health");
const clipSearch = require("./clip-search");
const photoSearch = require("./unsplash-search");
const pixabaySearch = require("./pixabay-search");
const photoDownload = require("./unsplash-download");
const port = Number(process.env.API_PORT || 4100);

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/api/health") return health(req, res);
  if (url.pathname === "/api/clips/search") return clipSearch(req, res, url);
  if (url.pathname === "/api/photos/search") return photoSearch(req, res, url);
  if (url.pathname === "/api/pixabay/search") return pixabaySearch(req, res, url);
  if (url.pathname === "/api/photos/download") return photoDownload(req, res);
  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ ok: false, error: "NOT_FOUND" }));
}).listen(port, () => console.log(`ReelForge API → http://localhost:${port}`));
