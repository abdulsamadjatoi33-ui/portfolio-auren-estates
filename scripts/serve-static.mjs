import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "out");
const port = Number(process.env.PORT ?? 3111);
const host = process.env.HOST ?? "127.0.0.1";

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

function resolveFile(pathname) {
  const cleanPath = decodeURIComponent(pathname.split("?")[0]).replace(/^\/+/, "");
  const candidates = cleanPath
    ? [cleanPath, `${cleanPath}.html`, join(cleanPath, "index.html")]
    : ["index.html"];

  for (const candidate of candidates) {
    const absolutePath = normalize(join(root, candidate));
    if (!absolutePath.startsWith(root) || !existsSync(absolutePath)) continue;
    if (statSync(absolutePath).isFile()) return absolutePath;
  }

  return null;
}

createServer((request, response) => {
  const filePath = resolveFile(request.url ?? "/");

  if (!filePath) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, {
    "cache-control": "no-store",
    "content-type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
  });
  createReadStream(filePath).pipe(response);
}).listen(port, host, () => {
  console.log(`Nuraya preview: http://${host}:${port}`);
});
