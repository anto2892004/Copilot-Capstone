// Tests scripts/static-handler.mjs and scripts/serve.mjs (StaticServer, NFR-11 supporting tooling).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildAllowList,
  createRequestHandler,
  DEFAULT_PORT,
  LISTEN_HOST,
  parsePort,
  startServer,
} from "../scripts/static-handler.mjs";

const ROOT_DIR = fileURLToPath(new URL("..", import.meta.url));
const SRC_MODULE_NAME = /^[a-z0-9-]+\.js$/;
const SHORT_ERROR = "Source directory not found.";

let scratchDir;

before(() => {
  scratchDir = mkdtempSync(path.join(tmpdir(), "static-server-test-"));
});

after(() => {
  rmSync(scratchDir, { recursive: true, force: true });
});

function makeRootWithSrcFiles(name, fileNames) {
  const rootDir = mkdtempSync(path.join(scratchDir, `${name}-`));
  mkdirSync(path.join(rootDir, "src"));
  for (const fileName of fileNames) writeFileSync(path.join(rootDir, "src", fileName), "x");
  return rootDir;
}

test("NFR-11 DEFAULT_PORT is 8080", () => {
  assert.equal(DEFAULT_PORT, 8080);
});

test("NFR-11 the allow-list for the real root has exactly the page files and the src modules", () => {
  const sourceModules = readdirSync(path.join(ROOT_DIR, "src")).filter((name) => SRC_MODULE_NAME.test(name));
  const expected = ["/", "/index.html", "/styles.css", ...sourceModules.map((name) => `/src/${name}`)];
  assert.deepEqual([...buildAllowList(ROOT_DIR).keys()].sort(), expected.sort());
  assert.ok(sourceModules.includes("app.js"));
});

test("NFR-11 tests, docs, scripts and package.json are never allow-list keys", () => {
  const keys = [...buildAllowList(ROOT_DIR).keys()];
  for (const forbidden of ["tests", "docs", "scripts", "package.json", ".github", ".sdlc"]) {
    assert.equal(keys.some((key) => key.includes(forbidden)), false, forbidden);
  }
});

test("NFR-11 the allow-list pins the content type by extension and maps / to index.html", () => {
  const allowList = buildAllowList(ROOT_DIR);
  assert.equal(allowList.get("/").filePath, path.join(ROOT_DIR, "index.html"));
  assert.equal(allowList.get("/").contentType, "text/html; charset=utf-8");
  assert.equal(allowList.get("/index.html").contentType, "text/html; charset=utf-8");
  assert.equal(allowList.get("/styles.css").contentType, "text/css; charset=utf-8");
  assert.equal(allowList.get("/src/app.js").contentType, "text/javascript; charset=utf-8");
  assert.equal(allowList.get("/src/app.js").filePath, path.join(ROOT_DIR, "src", "app.js"));
});

test("NFR-11 a src listing keeps only kebab-case .js names", () => {
  const rootDir = makeRootWithSrcFiles("filter", ["app.js", "bill-controller.js", "Upper.js", "snake_case.js", "data.json", "notes.txt"]);
  const keys = [...buildAllowList(rootDir).keys()].filter((key) => key.startsWith("/src/")).sort();
  assert.deepEqual(keys, ["/src/app.js", "/src/bill-controller.js"]);
});

test("NFR-11 a root without a src directory throws the short error with no path", () => {
  const emptyRoot = mkdtempSync(path.join(scratchDir, "empty-"));
  assert.throws(
    () => buildAllowList(emptyRoot),
    (error) => error instanceof Error && error.message === SHORT_ERROR && !error.message.includes(emptyRoot),
  );
});

// ---- createRequestHandler (T-22): fake req/res, injected readFile, no socket ----

const FILE_BODY = Buffer.from("file-body");
const NO_STORE = "no-store";
const NOSNIFF = "nosniff";

function createFakeResponse() {
  const response = { status: null, headers: null, body: undefined, endCount: 0 };
  response.writeHead = (status, headers) => {
    response.status = status;
    response.headers = headers;
  };
  response.end = (body) => {
    response.endCount += 1;
    response.body = body;
  };
  return response;
}

function createRecordingReader(behaviour = () => FILE_BODY) {
  const reads = [];
  const readFile = async (filePath) => {
    reads.push(filePath);
    return behaviour(filePath);
  };
  return { reads, readFile };
}

async function request(method, url, reader = createRecordingReader()) {
  const handler = createRequestHandler({ allowList: buildAllowList(ROOT_DIR), readFile: reader.readFile });
  const res = createFakeResponse();
  await handler({ method, url }, res);
  return res;
}

function assertSecurityHeaders(res) {
  assert.equal(res.headers["X-Content-Type-Options"], NOSNIFF);
  assert.equal(res.headers["Cache-Control"], NO_STORE);
}

test("NFR-11 GET of the four allow-listed paths returns 200 with the pinned content type", async () => {
  const cases = [
    ["/", "text/html; charset=utf-8"],
    ["/index.html", "text/html; charset=utf-8"],
    ["/styles.css", "text/css; charset=utf-8"],
    ["/src/app.js", "text/javascript; charset=utf-8"],
  ];
  for (const [url, contentType] of cases) {
    const res = await request("GET", url);
    assert.equal(res.status, 200, url);
    assert.equal(res.headers["Content-Type"], contentType, url);
    assert.equal(res.body, FILE_BODY, url);
    assertSecurityHeaders(res);
  }
});

test("NFR-11 every src module is served as text/javascript", async () => {
  for (const key of buildAllowList(ROOT_DIR).keys()) {
    if (!key.startsWith("/src/")) continue;
    const res = await request("GET", key);
    assert.equal(res.headers["Content-Type"], "text/javascript; charset=utf-8", key);
  }
});

test("NFR-11 a query string or fragment is ignored and the path still matches", async () => {
  for (const url of ["/index.html?v=1", "/index.html?", "/?x=1", "/index.html#top", "/src/app.js?v=2#x"]) {
    assert.equal((await request("GET", url)).status, 200, url);
  }
});

test("NFR-11 the query string never selects a different file", async () => {
  const reader = createRecordingReader();
  assert.equal((await request("GET", "/package.json?/index.html", reader)).status, 404);
  assert.equal((await request("GET", "/index.html?/../package.json", reader)).status, 200);
  assert.deepEqual(reader.reads, [path.join(ROOT_DIR, "index.html")]);
});

const REJECTED_URLS = [
  "/package.json",
  "/tests/x.js",
  "/tests/static-server.test.js",
  "/docs/requirements.md",
  "/scripts/serve.mjs",
  "/src/../package.json",
  "/src/%2e%2e/package.json",
  "/%2e%2e/package.json",
  "/..%2fpackage.json",
  "/src/a%2fb.js",
  "/src/app%2ejs",
  "/%69ndex.html",
  "/src/con.js",
  "/src/nul.js",
  "/src/aux.js",
  "/src/CON.js",
  "/src/APP.js",
  "/INDEX.HTML",
  "/Styles.css",
  "/src\\app.js",
  "\\index.html",
  "/src/app.js%00",
  "/src/",
  "/src",
  "//index.html",
  "/index.html/",
  "/index.html ",
  "http://127.0.0.1/index.html",
  "*",
  "",
  "/__proto__",
  "/constructor",
  "/toString",
  "/favicon.ico",
];

test("NFR-11 traversal, device-name, case, backslash and percent-encoded paths get 404", async () => {
  for (const url of REJECTED_URLS) {
    const res = await request("GET", url);
    assert.equal(res.status, 404, JSON.stringify(url));
    assert.equal(res.body, "Not Found", JSON.stringify(url));
    assertSecurityHeaders(res);
  }
});

test("NFR-11 a missing or non-string url gets 404", async () => {
  for (const url of [undefined, null, 42, {}, ["/index.html"]]) {
    assert.equal((await request("GET", url)).status, 404, String(url));
  }
});

test("NFR-11 nothing outside the allow-list is ever read", async () => {
  const allowedFiles = new Set([...buildAllowList(ROOT_DIR).values()].map((entry) => entry.filePath));
  const reader = createRecordingReader();
  for (const url of [...REJECTED_URLS, "/", "/index.html", "/styles.css", "/src/app.js"]) {
    await request("GET", url, reader);
    await request("HEAD", url, reader);
  }
  assert.ok(reader.reads.length > 0);
  for (const filePath of reader.reads) assert.ok(allowedFiles.has(filePath), filePath);
  const rejectedReader = createRecordingReader();
  for (const url of REJECTED_URLS) await request("GET", url, rejectedReader);
  assert.deepEqual(rejectedReader.reads, []);
});

test("NFR-11 POST and other methods get 405 with Allow: GET, HEAD and no file read", async () => {
  for (const method of ["POST", "PUT", "DELETE", "OPTIONS", "PATCH", "get", undefined]) {
    const reader = createRecordingReader();
    const res = await request(method, "/index.html", reader);
    assert.equal(res.status, 405, String(method));
    assert.equal(res.headers.Allow, "GET, HEAD");
    assertSecurityHeaders(res);
    assert.deepEqual(reader.reads, []);
  }
});

test("NFR-11 HEAD returns the same headers as GET and an empty body", async () => {
  const getResponse = await request("GET", "/styles.css");
  const headResponse = await request("HEAD", "/styles.css");
  assert.equal(headResponse.status, 200);
  assert.deepEqual(headResponse.headers, getResponse.headers);
  assert.equal(headResponse.body, undefined);
  assert.equal(headResponse.endCount, 1);
  const headMiss = await request("HEAD", "/package.json");
  assert.equal(headMiss.status, 404);
  assert.equal(headMiss.body, undefined);
});

test("NFR-11 a read error returns 500 with a plain body, no stack text and no path", async () => {
  const secretPath = path.join(ROOT_DIR, "index.html");
  const failing = createRecordingReader(() => {
    const error = new Error(`EACCES: permission denied, open '${secretPath}'`);
    error.code = "EACCES";
    throw error;
  });
  const res = await request("GET", "/index.html", failing);
  assert.equal(res.status, 500);
  assert.equal(res.body, "Internal Server Error");
  assert.equal(res.body.includes("at "), false);
  assert.equal(res.body.includes(secretPath), false);
  assert.equal(res.body.includes("EACCES"), false);
  assert.equal(JSON.stringify(res.headers).includes(secretPath), false);
  assertSecurityHeaders(res);
  assert.equal(res.endCount, 1);
});

test("NFR-11 a rejecting readFile also returns 500 and the handler itself does not reject", async () => {
  const rejecting = { reads: [], readFile: () => Promise.reject(new Error("boom")) };
  const res = await request("GET", "/src/app.js", rejecting);
  assert.equal(res.status, 500);
  assert.equal(res.body, "Internal Server Error");
});

test("NFR-11 the handler never writes a response twice", async () => {
  for (const [method, url] of [["GET", "/"], ["GET", "/x"], ["POST", "/"], ["HEAD", "/"]]) {
    assert.equal((await request(method, url)).endCount, 1, `${method} ${url}`);
  }
});

// ---- parsePort (T-23, DR-23) ----

function assertOneLineMessage(result, label) {
  assert.equal(result.ok, false, label);
  assert.equal(typeof result.message, "string", label);
  assert.ok(result.message.length > 0, label);
  assert.equal(/[\r\n]/.test(result.message), false, label);
  assert.equal(result.message.includes("at "), false, label);
  assert.equal("port" in result, false, label);
}

test("NFR-11 parsePort with no arguments returns the default port 8080", () => {
  assert.deepEqual(parsePort([]), { ok: true, port: 8080 });
  assert.deepEqual(parsePort([]), { ok: true, port: DEFAULT_PORT });
});

test("NFR-11 parsePort accepts 1, 80, 00080 and 65535", () => {
  assert.deepEqual(parsePort(["--port", "1"]), { ok: true, port: 1 });
  assert.deepEqual(parsePort(["--port", "80"]), { ok: true, port: 80 });
  assert.deepEqual(parsePort(["--port", "00080"]), { ok: true, port: 80 });
  assert.deepEqual(parsePort(["--port", "65535"]), { ok: true, port: 65535 });
});

test("NFR-11 parsePort rejects values that are not 1 to 65535 written as 1 to 5 digits", () => {
  const badValues = ["0", "00000", "65536", "99999", "abc", "", "1e3", "0x50", "8080.5", "-1", "+80", " 80", "80 ", "80\n", "000080", "١٢٣"];
  for (const value of badValues) assertOneLineMessage(parsePort(["--port", value]), JSON.stringify(value));
});

test("NFR-11 parsePort rejects a missing value, unknown options, a repeated --port and extra arguments", () => {
  const badArgv = [
    ["--port"],
    ["--host"],
    ["--host", "0.0.0.0"],
    ["--port", "9000", "extra"],
    ["--port", "1", "--port", "2"],
    ["9000"],
    ["--PORT", "9000"],
    ["--port=9000"],
    ["-p", "9000"],
    [""],
  ];
  for (const argv of badArgv) assertOneLineMessage(parsePort(argv), JSON.stringify(argv));
});

test("NFR-11 parsePort never throws and returns a result for non-array input", () => {
  for (const argv of [undefined, null, "--port", 8080, {}]) assertOneLineMessage(parsePort(argv), String(argv));
});

test("NFR-11 a parsePort message never repeats the user's text", () => {
  const result = parsePort(["--port", "secret-token-123"]);
  assert.equal(result.message.includes("secret-token-123"), false);
  assert.equal(parsePort(["--host", "secret-host"]).message.includes("secret-host"), false);
});

// ---- LISTEN_HOST and startServer (T-24, DR-20) ----

const HANDLER_PATH = fileURLToPath(new URL("../scripts/static-handler.mjs", import.meta.url));
const SERVE_PATH = fileURLToPath(new URL("../scripts/serve.mjs", import.meta.url));

function getFromLoopback(port, urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host: "127.0.0.1", port, path: urlPath, agent: false, headers: { Connection: "close" } }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({ statusCode: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject);
  });
}

function closeServer(server) {
  return new Promise((resolve) => {
    server.close(() => resolve());
    server.closeAllConnections();
  });
}

test("NFR-11 LISTEN_HOST is the literal 127.0.0.1", () => {
  assert.equal(LISTEN_HOST, "127.0.0.1");
});

test("NFR-11 loopback smoke test: binds 127.0.0.1 on an ephemeral port, serves GET /, and reports a port in use", async () => {
  const servers = [];
  try {
    const server = await startServer({ port: 0 });
    servers.push(server);
    const address = server.address();
    assert.equal(address.address, "127.0.0.1");
    assert.ok(address.port > 0);
    const response = await getFromLoopback(address.port, "/");
    assert.equal(response.statusCode, 200);
    assert.equal(response.headers["content-type"], "text/html; charset=utf-8");
    assert.equal(response.headers["x-content-type-options"], "nosniff");
    assert.match(response.body, /Calculate Total Bill/);
    assert.equal((await getFromLoopback(address.port, "/package.json")).statusCode, 404);
    await assert.rejects(startServer({ port: address.port }), { code: "EADDRINUSE" });
  } finally {
    await Promise.all(servers.map(closeServer));
  }
});

test("NFR-11 startServer with a root that has no src directory rejects with the short error and opens no socket", async () => {
  const emptyRoot = mkdtempSync(path.join(scratchDir, "no-src-"));
  await assert.rejects(
    startServer({ port: 0, rootDir: emptyRoot }),
    (error) => error.message === SHORT_ERROR && !error.message.includes(emptyRoot),
  );
});

test("NFR-11 source scan: no wildcard bind address, no process.cwd, listen only with LISTEN_HOST, none in serve.mjs", () => {
  const handlerSource = readFileSync(HANDLER_PATH, "utf8");
  const serveSource = readFileSync(SERVE_PATH, "utf8");
  for (const source of [handlerSource, serveSource]) {
    assert.equal(source.includes("0.0.0.0"), false);
    assert.equal(source.includes("process.cwd"), false);
    assert.equal(/["'`]::["'`]/.test(source), false);
  }
  assert.equal(serveSource.includes("listen("), false);
  assert.match(handlerSource, /export const LISTEN_HOST = "127\.0\.0\.1";/);
  const listenCalls = [...handlerSource.matchAll(/listen\(/g)];
  assert.ok(listenCalls.length >= 1);
  for (const call of listenCalls) {
    assert.ok(handlerSource.slice(call.index, call.index + 40).includes("LISTEN_HOST"), "listen( must pass LISTEN_HOST");
  }
});

// ---- CLI argument errors (T-25): spawned without a shell, they fail before any socket is opened ----

function runServeCli(args) {
  return spawnSync(process.execPath, [SERVE_PATH, ...args], {
    encoding: "utf8",
    timeout: 15000,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function assertShortSecretFreeFailure(result, label) {
  assert.equal(result.error, undefined, label);
  assert.equal(result.status, 1, label);
  assert.equal(result.stdout, "", label);
  const lines = result.stderr.split(/\r?\n/).filter((line) => line.trim() !== "");
  assert.equal(lines.length, 1, `${label}: one stderr line`);
  assert.equal(/^\s+at /m.test(result.stderr), false, `${label}: no stack lines`);
  const repoPaths = [ROOT_DIR, ROOT_DIR.replaceAll("\\", "/"), ROOT_DIR.replace(/[\\/]+$/, "")];
  for (const repoPath of repoPaths) assert.equal(result.stderr.toLowerCase().includes(repoPath.toLowerCase()), false, `${label}: no path`);
}

test("NFR-11 serve.mjs exits 1 with one short stderr line and no stdout for bad arguments", () => {
  const badArgs = [
    ["--port", "abc"],
    ["--port", "0"],
    ["--port", "65536"],
    ["--port"],
    ["--host", "0.0.0.0"],
    ["--port", "9000", "extra"],
    ["--port", "1", "--port", "2"],
  ];
  for (const args of badArgs) assertShortSecretFreeFailure(runServeCli(args), JSON.stringify(args));
});

test("NFR-11 serve.mjs prints the parsePort message and nothing else on a bad port", () => {
  const result = runServeCli(["--port", "abc"]);
  assert.equal(result.stderr.trim(), parsePort(["--port", "abc"]).message);
});
