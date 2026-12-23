/**
 * Loopback server for a built Cue app, used by the night shift and the repair
 * loop. Every file in the build is indexed once at startup and requests are
 * matched against that index, so request input never reaches a filesystem call.
 * Unknown paths get index.html, as a single-page app host would serve them.
 */
import { createServer, type Server } from "node:http";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".ico": "image/x-icon",
};

/**
 * Index every file in the built app once, keyed by its URL path.
 * @param {string} root Absolute path of the build output folder.
 * @returns {Map<string, string>} URL path to absolute file path.
 */
export function indexBuild(root: string): Map<string, string> {
  const files = new Map<string, string>();
  if (!existsSync(root)) return files;
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const abs = join(entry.parentPath, entry.name);
    files.set(`/${relative(root, abs).split(sep).join("/")}`, abs);
  }
  return files;
}

/**
 * Serve a built app on 127.0.0.1 when the port is free.
 * @param {string} root Absolute path of the build output folder.
 * @param {number} port Loopback port.
 * @returns {Promise<Server | null>} The server, or null when the port is taken.
 */
export function serveBuild(root: string, port: number): Promise<Server | null> {
  const files = indexBuild(root);
  const fallback = files.get("/index.html");
  const origin = `http://127.0.0.1:${port}`;
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const { pathname } = new URL(req.url ?? "/", origin);
      const file = files.get(pathname) ?? fallback;
      if (!file) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Cue web build not found: run `pnpm build` first.");
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
      res.end(readFileSync(file));
    });
    server.on("error", () => resolvePromise(null));
    server.listen(port, "127.0.0.1", () => resolvePromise(server));
  });
}
