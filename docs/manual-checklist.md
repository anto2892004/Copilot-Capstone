# Manual Checklist — Calculate Total Bill

Based on: requirements.md v2 and architecture.md v2.1   Version: 1   Status: Draft

Record browser, version, operating system, device or emulation, and actual results in the verification report. Start the page using `npm start` unless a reachable static host is needed.

| Check | Requirement | Steps | Expected | Result |
|-------|-------------|-------|----------|--------|
| Layout | NFR-4 | Inspect at 320, 375, 768, 1280 and 1920 CSS px, spanning 320–1920 px. | No horizontal scroll, overlap or clipping; text at least 16 CSS px; button at least 44 × 44 CSS px. | Not run |
| Keyboard | NFR-13 | Use Tab from the page start; activate the button with Enter, then Space. | Focus goes price, quantity, button; each focus ring is visible; both keys calculate without mouse actions. | Not run |
| Browser engines | NFR-11 | Use one browser per engine: Chromium, Gecko and WebKit. Serve with `npm start` where available; run scenarios 1–6 below. Record versions. | Each scenario passes in each engine. | Not run |
| Mobile | NFR-11, A-17, DR-7 | Run scenarios 1–6 in Chrome Android and Safari iOS using a static host reachable from each phone or browser device emulation. Record the method and whether physical devices were used. | Scenarios pass; report “not verified on a physical device” when physical-device verification was not performed, including when neither option is available. | Not run |
| Network | NFR-8 | Open browser network tools, load the page, then clear the request list and calculate. | Zero requests after load and during calculation. | Not run |
| Console | NFR-6, RK-3 | Inspect the console on load and after invalid and valid calculations, including the `data:,` favicon. | Zero console errors. | Not run |
| Perceived delay | NFR-2 | In a real browser, calculate with maximum valid values and a 1,000-digit invalid input; observe click to display and browser paint. | No noticeable delay; confirm perceived response and paint by manual spot check. | Not run |
| Readability (optional) | NFR-5 | Read the total on screen at the layout widths. | Total is readable and formatted with two decimal places. | Not run |
| Comma locale | FR-7, NFR-3, DR-17 | On a comma-decimal locale device, enter `19,99` as price and `1` as quantity. | M-3 is displayed; the accepted message does not identify `.` as the separator. | Not run |
| Screen reader | NFR-3, DR-19 | With a screen reader, submit invalid inputs, repeat unchanged, then submit valid inputs and repeat; listen for error and total messages. | Record what is announced, including missed or repeated announcements; messages remain visible. | Not run |
| Server working directory | NFR-11, DR-20 | From a different working directory, run `node` with the path to this project's `scripts/serve.mjs`, then load its printed URL. | Page is served successfully. | Not run |
| Port in use | NFR-11, DR-23 | Start a server on a port, then start a second server with `--port` for the same port. | Second process exits with code 1 and a short message, without a stack trace. | Not run |

## Scenarios 1–6

1. Price `100`, quantity `3`: calculate and check `Total Amount: 300.00`.
2. Empty price, quantity `3`: calculate and check the price message and no total.
3. Price `100`, empty quantity: calculate and check the quantity message and no total.
4. Enter a negative price, then a negative quantity: each is rejected with its message and no total.
5. Price `100`, quantity `2.5`: check the quantity message and no total.
6. Calculate `100` × `3`, then change quantity to `4` and calculate again: check `Total Amount: 400.00`.

## Accepted limitations and reporting

- A-17 / DR-7 / RK-9: the local server is loopback-only; mobile and WebKit checks need a reachable static host or device emulation. Record “not verified on a physical device” if physical devices were not tested.
- A-18(a) / DR-17 / RK-8: comma-decimal keypads can lead to rejected `19,99`; M-3 does not explain the `.` separator.
- A-18(b) / DR-19 / RK-5: screen readers may not repeat unchanged messages or may inconsistently announce newly visible errors and totals.
- The verification report must repeat these limitations and describe the NFR-2 automated result as the **median of 20 runs**. Browser paint and perceived delay are separate manual checks.
