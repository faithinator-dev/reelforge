const http = require("node:http");
const health = require("./health");
const clipSearch = require("./clip-search");
const port = Number(process.env.API_PORT || 4100);

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname === "/api/health") return health(req, res);
  if (url.pathname === "/api/clips/search") return clipSearch(req, res, url);
  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ ok: false, error: "NOT_FOUND" }));
}).listen(port, () => console.log(`ReelForge API → http://localhost:${port}`));
