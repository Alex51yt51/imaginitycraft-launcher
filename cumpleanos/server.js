const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
// Vercel empaqueta en la función solo los archivos que "ve" nombrados en el código.
// Sin esta ruta explícita la carpeta img/ se quedaba fuera y las fotos daban 404.
const IMG_DIR = path.join(__dirname, "img");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
  } catch (e) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request");
    return;
  }
  if (urlPath === "/") urlPath = "/index.html";
  if (urlPath.endsWith("/")) urlPath += "index.html";

  const isImg = urlPath.startsWith("/img/");
  const base = isImg ? IMG_DIR : root;
  const filePath = isImg
    ? path.normalize(path.join(IMG_DIR, urlPath.slice("/img/".length)))
    : path.normalize(path.join(root, urlPath));
  if (!filePath.startsWith(base + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<!doctype html><meta charset='utf-8'><h1>404 — no encontrado</h1>");
      return;
    }
    const type = TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type, "Cache-Control": "public, max-age=300" });
    res.end(data);
  });
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log("Cumples server escuchando en el puerto " + port);
});
