import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_PORT } from "../scripts/static-handler.mjs";

const EXPECTED_TEST_FILES = [
  "validation-messages.test.js", "input-validator.test.js", "bill-calculator.test.js",
  "money-formatter.test.js", "bill-renderer.test.js", "bill-controller.test.js",
  "app.test.js", "scenarios.integration.test.js", "nfr-reliability.test.js",
  "nfr-static-checks.test.js", "static-server.test.js",
];
const EXPECTED_FIXTURES = ["fixtures/fake-dom.js", "fixtures/invalid-inputs.js"];

function findTestFileProblems(entries) {
  const problems = [];
  for (const name of entries) {
    if (!name.startsWith("fixtures/") && !name.endsWith(".test.js")) problems.push(`unexpected: ${name}`);
  }
  for (const name of [...EXPECTED_TEST_FILES, ...EXPECTED_FIXTURES]) {
    if (!entries.includes(name)) problems.push(`missing: ${name}`);
  }
  return problems;
}

function readProjectFile(name) {
  return readFileSync(fileURLToPath(new URL(`../${name}`, import.meta.url)), "utf8");
}

function listTestFiles(relative = "") {
  const directory = fileURLToPath(new URL(`../tests/${relative}`, import.meta.url));
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const name = `${relative}${entry.name}`;
    if (entry.isDirectory()) return listTestFiles(`${name}/`);
    return entry.isFile() ? [name] : [];
  });
}

function sourceFiles() {
  return readdirSync(fileURLToPath(new URL("../src/", import.meta.url)))
    .filter((name) => name.endsWith(".js"))
    .map((name) => readProjectFile(`src/${name}`));
}

test("NFR-1 page has two labelled inputs, one button, one total and at most two messages", () => {
  const html = readProjectFile("index.html");
  const inputs = [...html.matchAll(/<input\b[^>]*>/gi)].map((match) => match[0]);
  const labelTargets = [...html.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["'][^>]*>/gi)]
    .map((match) => match[1]);
  assert.equal(inputs.length, 2);
  assert.equal([...html.matchAll(/<button\b/gi)].length, 1);
  assert.equal([...html.matchAll(/\bid="total-output"/gi)].length, 1);
  assert.ok([...html.matchAll(/\brole="alert"/gi)].length <= 2);
  for (const input of inputs) {
    const id = input.match(/\bid="([^"]+)"/i)?.[1];
    assert.ok(id);
    assert.ok(labelTargets.includes(id));
    assert.doesNotMatch(input, /\svalue\s*=/i);
  }
});

test("FR-1 price label is Item price and input starts empty", () => {
  const html = readProjectFile("index.html");
  assert.match(html, /<label\s+for="price-input"\s*>Item price<\/label>/i);
  assert.match(html, /<input\b(?![^>]*\svalue\s*=)[^>]*\bid="price-input"[^>]*>/i);
});

test("FR-2 quantity label is Item quantity and input starts empty", () => {
  const html = readProjectFile("index.html");
  assert.match(html, /<label\s+for="quantity-input"\s*>Item quantity<\/label>/i);
  assert.match(html, /<input\b(?![^>]*\svalue\s*=)[^>]*\bid="quantity-input"[^>]*>/i);
});

test("FR-3 calculate control is a native button without a form", () => {
  const html = readProjectFile("index.html");
  assert.match(html, /<button\b[^>]*\btype="button"[^>]*>\s*Calculate Total\s*<\/button>/i);
  assert.doesNotMatch(html, /<form\b/i);
});

test("NFR-13 no positive tabindex or source keyboard-trap patterns", () => {
  const html = readProjectFile("index.html");
  for (const match of html.matchAll(/\btabindex\s*=\s*["']?([+-]?\d+)/gi)) {
    assert.ok(Number(match[1]) <= 0);
  }
  for (const source of sourceFiles()) {
    assert.doesNotMatch(source, /\b(?:keydown|keyup|keypress|preventDefault)\b|\.\s*(?:focus|blur)\s*\(/);
  }
});

test("NFR-7 source and page avoid HTML-parsing and execution APIs", () => {
  const forbidden = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|eval)\b|\bdocument\s*\.\s*write\b|\bnew\s+Function\b/;
  for (const source of [...sourceFiles(), readProjectFile("index.html")]) {
    assert.doesNotMatch(source, forbidden);
  }
});

test("NFR-8 page makes no network requests and contains no secret patterns or environment reads", () => {
  for (const source of sourceFiles()) {
    assert.doesNotMatch(source, /\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\b/);
  }
  for (const name of ["index.html", "styles.css"]) {
    assert.doesNotMatch(readProjectFile(name), /https?:\/\//i);
  }
  for (const directory of ["src", "scripts"]) {
    for (const name of readdirSync(fileURLToPath(new URL(`../${directory}/`, import.meta.url)))) {
      const source = readProjectFile(`${directory}/${name}`);
      assert.doesNotMatch(source, /ghp_|AKIA|-----BEGIN/);
      assert.doesNotMatch(source, /\bprocess\s*\.\s*env\b/);
    }
  }
  for (const name of ["index.html", "styles.css", "package.json"]) {
    assert.doesNotMatch(readProjectFile(name), /ghp_|AKIA|-----BEGIN/);
  }
});

test("NFR-8 CSP is exact and first in the head", () => {
  const html = readProjectFile("index.html");
  const expected = "default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  const first = html.match(/<head\b[^>]*>\s*(<[^>]+>)/i)?.[1];
  assert.ok(first);
  assert.match(first, /^<meta\s+http-equiv="Content-Security-Policy"/i);
  assert.equal(first.match(/\bcontent="([^"]*)"/i)?.[1], expected);
});

test("NFR-9 browser source does not persist inputs", () => {
  for (const source of sourceFiles()) {
    assert.doesNotMatch(source, /\b(?:localStorage|sessionStorage|indexedDB)\b|\bdocument\s*\.\s*cookie\b/);
  }
});

test("NFR-4 page has viewport, hidden rule and no inline styles or CSS imports", () => {
  const html = readProjectFile("index.html");
  const css = readProjectFile("styles.css");
  assert.match(html, /<meta\b[^>]*name="viewport"[^>]*content="width=device-width,\s*initial-scale=1"/i);
  assert.match(html, /<link\b[^>]*href="data:,"/i);
  assert.match(css, /\[hidden\]\s*\{[^}]*display\s*:\s*none\s*;?[^}]*\}/i);
  assert.doesNotMatch(html, /\sstyle\s*=|<style\b/i);
  assert.doesNotMatch(css, /@import\b/i);
});

test("NFR-13 focus style remains visible and page has no inline event handlers", () => {
  const html = readProjectFile("index.html");
  const css = readProjectFile("styles.css");
  assert.match(css, /:focus-visible\b[^{]*\{/);
  for (const source of [html, css]) assert.doesNotMatch(source, /outline\s*:\s*(?:none|0)(?:\s*[;}]|\s*$)/i);
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i);
});

test("NFR-11 browser modules use only relative JavaScript imports", () => {
  for (const source of sourceFiles()) {
    assert.doesNotMatch(source, /\brequire\s*\(|\bnode:/);
    const imports = source.matchAll(/\b(?:import|export)\s+(?:[^"';]*?\s+from\s*)?["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']\s*\)/g);
    for (const match of imports) {
      const specifier = match[1] ?? match[2];
      assert.match(specifier, /^\.\/(?!.*(?:^|\/)\.\.\/)[^"']+\.js$/);
      assert.doesNotMatch(specifier, /(?:^|\/)scripts\//);
    }
  }
});

test("NFR-11 page has one module script and no build dependencies or configuration", () => {
  const html = readProjectFile("index.html");
  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((match) => match[0]);
  assert.equal(scripts.length, 1);
  assert.match(scripts[0], /\btype="module"/i);
  assert.match(scripts[0], /\bsrc="(?:\.\/)?src\/app\.js"/i);
  const pkg = JSON.parse(readProjectFile("package.json"));
  assert.equal(pkg.type, "module");
  assert.equal(pkg.engines.node, ">=20");
  assert.equal(Object.hasOwn(pkg, "dependencies"), false);
  assert.equal(Object.hasOwn(pkg, "devDependencies"), false);
  assert.deepEqual(Object.keys(pkg.scripts).sort(), ["start", "test"]);
  const root = readdirSync(fileURLToPath(new URL("../", import.meta.url)));
  assert.deepEqual(root.filter((name) => /^(?:vite|webpack|rollup|babel)\.config\.|^\.babelrc$|^tsconfig\.json$/i.test(name)), []);
});

test("NFR-11 README documents scripts, server, source files and accepted limitations", () => {
  const readme = readProjectFile("README.md");
  const pkg = JSON.parse(readProjectFile("package.json"));
  for (const script of Object.keys(pkg.scripts)) assert.ok(readme.includes(`npm ${script}`));
  assert.ok(readme.includes(String(DEFAULT_PORT)));
  assert.ok(readme.includes("file://"));
  assert.ok(readme.includes("127.0.0.1"));
  for (const name of readdirSync(fileURLToPath(new URL("../src/", import.meta.url))).filter((entry) => entry.endsWith(".js"))) {
    assert.ok(readme.includes(name), `README missing ${name}`);
  }
  assert.ok(readme.includes("docs/manual-checklist.md"));
  assert.ok(existsSync(fileURLToPath(new URL("../docs/manual-checklist.md", import.meta.url))));
  for (const phrase of ["comma", "screen reader", "physical device"]) assert.ok(readme.toLowerCase().includes(phrase));
  assert.match(readme, /no environment variables are read/i);
});

test("NFR-12 changelog has an Unreleased section in Keep a Changelog format", () => {
  const changelog = readProjectFile("CHANGELOG.md");
  assert.match(changelog, /^## \[Unreleased\]\s*$/m);
  assert.match(changelog, /^### (?:Added|Changed|Fixed|Security)\s*$/m);
});

test("NFR-12 test filenames and expected fixtures are present and each test file imports node:test", () => {
  const entries = listTestFiles();
  assert.deepEqual(findTestFileProblems(entries), []);
  for (const name of entries.filter((entry) => entry.endsWith(".test.js") && !entry.startsWith("fixtures/"))) {
    assert.match(readProjectFile(`tests/${name}`), /\bfrom\s+["']node:test["']|\bimport\s*["']node:test["']/);
  }
});

test("NFR-12 filename guard detects unexpected and missing files", () => {
  const valid = [...EXPECTED_TEST_FILES, ...EXPECTED_FIXTURES];
  assert.deepEqual(findTestFileProblems(valid), []);
  assert.ok(findTestFileProblems([...valid, "x.js"]).includes("unexpected: x.js"));
  assert.ok(findTestFileProblems(valid.filter((name) => name !== "app.test.js")).includes("missing: app.test.js"));
});

test("NFR-12 every requirement ID occurs in a test title", () => {
  const titles = [];
  const names = listTestFiles().filter((name) => !name.startsWith("fixtures/") && name.endsWith(".test.js"));
  for (const name of names) {
    const source = readProjectFile(`tests/${name}`);
    for (const match of source.matchAll(/(?<![.\w])(?:test|it)\s*\(\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
      titles.push(match[2]);
    }
  }
  const ids = new Set(titles.flatMap((title) => title.match(/\b(?:NFR|FR)-\d+\b/g) ?? []));
  for (const [prefix, count] of [["FR", 17], ["NFR", 13]]) {
    for (let number = 1; number <= count; number += 1) {
      assert.ok(ids.has(`${prefix}-${number}`), `No test title covers ${prefix}-${number}`);
    }
  }
});

test("NFR-12 tests have no external network URLs or non-loopback network imports", () => {
  for (const name of listTestFiles().filter((entry) => entry !== "nfr-static-checks.test.js")) {
    const source = readProjectFile(`tests/${name}`);
    assert.doesNotMatch(source, /https:\/\//i, name);
    for (const match of source.matchAll(/http:\/\/([^/:\s"'`?#]+)/gi)) {
      assert.equal(match[1], "127.0.0.1", name);
    }
    assert.doesNotMatch(source, /node:(?:https|dns|tls)\b/, name);
    if (name !== "static-server.test.js") assert.doesNotMatch(source, /node:(?:http|net)\b/, name);
  }
});
