/**
 * Minimal static server for the exported site in /out.
 * No dependencies, no framework: `npm run build && npm start`.
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../out", import.meta.url)));
const port = Number(process.env.PORT ?? 3000);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
  // Resolve inside /out only — no path traversal.
  let file = normalize(join(root, pathname));

  if (!file.startsWith(root)) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  if (existsSync(file) && statSync(file).isDirectory()) {
    file = join(file, "index.html");
  }

  // Statically exported locale routes are directories: `/en` → `/en/index.html`.
  // `trailingSlash: true` means the request usually arrives as `/en/`, but a
  // bare `/en` still needs this fallback.
  if (!existsSync(file) && !extname(pathname)) {
    const indexed = join(`${file}.html`);
    const nested = join(file, "index.html");
    if (existsSync(indexed)) file = indexed;
    else if (existsSync(nested)) file = nested;
  }

  if (!existsSync(file)) {
    // Missing asset (has a file extension): return a plain 404, not HTML.
    if (extname(pathname)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
      return;
    }
    file = join(root, "404.html");
    if (!existsSync(file)) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(404, { "Content-Type": types[".html"] });
    createReadStream(file).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Type": types[extname(file)] ?? "application/octet-stream",
    // Hashed assets are immutable; page HTML should revalidate.
    "Cache-Control": /\.[0-9a-f]{8,}\./.test(file)
      ? "public, max-age=31536000, immutable"
      : "no-cache",
  });
  createReadStream(file).pipe(res);
});

server.listen(port, () => {
  console.log(`Kodiaway preview → http://localhost:${port}`);
});
