# Calculate Total Bill

Enter an item price and quantity to calculate a total using exact cents. Invalid inputs show messages beside the relevant fields.

## Run

Use Node.js 20 or later. No `npm install` or other install step is needed; there are no dependencies.

```sh
npm start
```

Open `http://127.0.0.1:8080/`. To use another port:

```sh
npm start -- --port 9000
node scripts/serve.mjs --port 9000
```

The application is static files only; any static file host can serve it. Local use requires a static file server: `file://` is not supported because browsers block ES modules there. The development server binds only to `127.0.0.1` and has no `--host` option.

## Test

```sh
npm test
```

The suite uses Node's test runner without external network access; its server smoke test uses loopback. NFR-2 measures the median of 20 runs of the click-to-display logic path only, not browser paint. Browser checks are manual: see [manual checklist](docs/manual-checklist.md).

## Configuration

No environment variables are read by the application or server; there is no `.env.example`. The only server option is `--port`, with a value from 1 to 65535.

## Project structure

```text
index.html
styles.css
package.json
src/
  app.js
  bill-calculator.js
  bill-controller.js
  bill-renderer.js
  input-validator.js
  money-formatter.js
  validation-messages.js
scripts/
  serve.mjs
  static-handler.mjs
tests/
  app.test.js
  bill-calculator.test.js
  bill-controller.test.js
  bill-renderer.test.js
  input-validator.test.js
  money-formatter.test.js
  nfr-reliability.test.js
  nfr-static-checks.test.js
  scenarios.integration.test.js
  static-server.test.js
  validation-messages.test.js
  fixtures/
    fake-dom.js
    invalid-inputs.js
docs/
  architecture.md
  design-review.md
  impl-plan.md
  manual-checklist.md
  requirements.md
  traceability.md
```

## Known limitations

- A-18(a), RK-8 and DR-17: a comma-decimal keypad may enter `19,99`, which is rejected; M-3 does not explain the `.` separator. Its text remains unchanged pending Product Owner decision O-1.
- A-18(b), RK-5 and DR-19: a screen reader may not repeat unchanged messages or may inconsistently announce newly visible errors and totals.
- A-17 and RK-9: mobile and WebKit verification needs a reachable static host or device emulation. Report “not verified on a physical device” when physical-device checks were not performed.
