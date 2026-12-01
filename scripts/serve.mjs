// StaticServer CLI (local development and verification tooling). Run directly; never imported.
// Usage: node scripts/serve.mjs [--port <1-65535>]. Binds the loopback address only; no other option.

import { LISTEN_HOST, parsePort, startServer, SRC_NOT_FOUND_CODE } from "./static-handler.mjs";

const START_UP_MESSAGES = Object.freeze({
  EADDRINUSE: "That port is already in use. Choose another with --port <1-65535>.",
  EACCES: "Permission denied for that port. Choose another with --port <1-65535>.",
  [SRC_NOT_FOUND_CODE]: "Source directory not found.",
});
const FALLBACK_MESSAGE = "Could not start the server.";

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function messageForStartUpError(error) {
  const code = error === null || typeof error !== "object" ? undefined : error.code;
  return typeof code === "string" && Object.hasOwn(START_UP_MESSAGES, code) ? START_UP_MESSAGES[code] : FALLBACK_MESSAGE;
}

async function main() {
  const parsed = parsePort(process.argv.slice(2));
  if (!parsed.ok) {
    fail(parsed.message);
    return;
  }
  try {
    const server = await startServer({ port: parsed.port });
    console.log(`http://${LISTEN_HOST}:${server.address().port}/`);
  } catch (error) {
    fail(messageForStartUpError(error));
  }
}

await main();
