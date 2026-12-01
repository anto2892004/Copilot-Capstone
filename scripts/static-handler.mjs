// StaticServer logic (local development and verification tooling, NFR-11). No side effects on import.
// Serves only an exact allow-list built once at start-up; no request text ever becomes a file path.

import http from "node:http";
import { readFile as readFileFromDisk } from "node:fs/promises";
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_PORT = 8080;
export const LISTEN_HOST = "127.0.0.1";
export const SRC_NOT_FOUND_CODE = "SRC_NOT_FOUND";

const SRC_NOT_FOUND_MESSAGE = "Source directory not found.";
const SRC_MODULE_NAME = /^[a-z0-9-]+\.js$/;
const PORT_TEXT = /^[0-9]{1,5}$/;
const MAX_PORT = 65535;
const PORT_USAGE = "Use --port <1-65535>.";

const CONTENT_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
});
const TEXT_CONTENT_TYPE = "text/plain; charset=utf-8";
const SECURITY_HEADERS = Object.freeze({
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store",
});

function defaultRootDir() {
  return fileURLToPath(new URL("..", import.meta.url));
}

function createAllowListEntry(rootDir, relativeParts) {
  const filePath = path.join(rootDir, ...relativeParts);
  return { filePath, contentType: CONTENT_TYPES[path.extname(filePath)] };
}

function listSourceModuleNames(rootDir) {
  try {
    return readdirSync(path.join(rootDir, "src"), { withFileTypes: true })
      .filter((entry) => entry.isFile() && SRC_MODULE_NAME.test(entry.name))
      .map((entry) => entry.name);
  } catch {
    const error = new Error(SRC_NOT_FOUND_MESSAGE);
    error.code = SRC_NOT_FOUND_CODE;
    throw error;
  }
}

/** Builds the exact pathname -> { filePath, contentType } map once; throws a short error when `src` is missing. */
export function buildAllowList(rootDir) {
  const allowList = new Map();
  const indexEntry = createAllowListEntry(rootDir, ["index.html"]);
  allowList.set("/", indexEntry);
  allowList.set("/index.html", indexEntry);
  allowList.set("/styles.css", createAllowListEntry(rootDir, ["styles.css"]));
  for (const name of listSourceModuleNames(rootDir)) {
    allowList.set(`/src/${name}`, createAllowListEntry(rootDir, ["src", name]));
  }
  return allowList;
}

function pathnameOf(url) {
  if (typeof url !== "string") return null;
  const end = url.search(/[?#]/);
  return end === -1 ? url : url.slice(0, end);
}

function respond(res, { status, headers, body, isHead }) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(isHead ? undefined : body);
}

function respondWithText(res, status, text, isHead, extraHeaders = {}) {
  respond(res, { status, headers: { "Content-Type": TEXT_CONTENT_TYPE, ...extraHeaders }, body: text, isHead });
}

/** Builds the request handler. `readFile` is injected so tests never touch the disk. Never throws, never leaks a stack. */
export function createRequestHandler({ allowList, readFile }) {
  return async function handleRequest(req, res) {
    const isHead = req.method === "HEAD";
    if (req.method !== "GET" && !isHead) {
      respondWithText(res, 405, "Method Not Allowed", false, { Allow: "GET, HEAD" });
      return;
    }
    const pathname = pathnameOf(req.url);
    const entry = pathname === null ? undefined : allowList.get(pathname);
    if (entry === undefined) {
      respondWithText(res, 404, "Not Found", isHead);
      return;
    }
    let content;
    try {
      content = await readFile(entry.filePath);
    } catch {
      respondWithText(res, 500, "Internal Server Error", isHead);
      return;
    }
    respond(res, {
      status: 200,
      headers: { "Content-Type": entry.contentType, "Content-Length": Buffer.byteLength(content) },
      body: content,
      isHead,
    });
  };
}

function parsePortValue(text) {
  if (!PORT_TEXT.test(text)) return { ok: false, message: `Invalid port. ${PORT_USAGE}` };
  const port = parseInt(text, 10);
  if (port < 1 || port > MAX_PORT) return { ok: false, message: `Port out of range. ${PORT_USAGE}` };
  return { ok: true, port };
}

/** Parses the arguments after the script name: nothing, or exactly `--port <1-65535>`. Returns a result, never throws. */
export function parsePort(argv) {
  if (!Array.isArray(argv)) return { ok: false, message: `Invalid arguments. ${PORT_USAGE}` };
  if (argv.length === 0) return { ok: true, port: DEFAULT_PORT };
  if (argv[0] !== "--port") return { ok: false, message: `Unknown argument. ${PORT_USAGE}` };
  if (argv.length === 1) return { ok: false, message: `Missing port value. ${PORT_USAGE}` };
  if (argv.length > 2) return { ok: false, message: `Too many arguments. ${PORT_USAGE}` };
  return parsePortValue(argv[1]);
}

function listenOnLoopback(server, port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, LISTEN_HOST, () => {
      server.off("error", reject);
      resolve(server);
    });
  });
}

/** Starts the server on the loopback address only. Resolves with the listening server; rejects on a start-up failure. */
export async function startServer({ port = DEFAULT_PORT, rootDir = defaultRootDir() } = {}) {
  const allowList = buildAllowList(rootDir);
  const handler = createRequestHandler({ allowList, readFile: readFileFromDisk });
  return listenOnLoopback(http.createServer(handler), port);
}
