// Tiny backend for the Render demo: serves the page and keeps ratings in memory.
// Note: memory (and any local SQLite file) is wiped whenever a free Render service sleeps or restarts.
const http = require("http"), fs = require("fs"), path = require("path");
const ratings = [];
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
http.createServer((req, res) => {
  if (req.url === "/api/ratings" && req.method === "GET") { res.writeHead(200, { "Content-Type": "application/json" }); return res.end(JSON.stringify(ratings)); }
  if (req.url === "/api/ratings" && req.method === "POST") {
    let b = ""; req.on("data", c => (b += c).length > 2000 && req.destroy());
    req.on("end", () => { try { const r = JSON.parse(b); ratings.push({ day: String(r.day).slice(0, 3), stars: Math.min(5, Math.max(1, +r.stars | 0)), note: String(r.note || "").slice(0, 300) }); res.writeHead(201); res.end("{}"); } catch { res.writeHead(400); res.end(); } });
    return;
  }
  const f = req.url === "/" ? "index.html" : path.basename(req.url.split("?")[0]);
  fs.readFile(path.join(__dirname, f), (e, d) => { if (e) { res.writeHead(404); return res.end("Not found"); } res.writeHead(200, { "Content-Type": types[path.extname(f)] || "text/plain" }); res.end(d); });
}).listen(process.env.PORT || 3000);
