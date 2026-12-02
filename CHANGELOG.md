# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Added model preferences and a token-conscious delegation policy for the SDLC agents.

### Added

- A single-page bill calculator (`index.html`, `styles.css`): enter an item price and an item quantity, press **Calculate Total**, and see `Total Amount: 300.00`; invalid or empty input shows the matching message next to the field and removes any earlier total.
- A local static file server for running the page (`npm start`, optional `--port <1-65535>`, default 8080), bound to `127.0.0.1` only.
- Validation rules for the item price (positive, up to 2 decimal places, at most 1,000,000.00) and the item quantity (whole number, 1 to 10,000), with the six exact messages for empty, malformed and above-maximum input.
- Exact money calculation in whole cents (no floating-point rounding) and total formatting such as `1,234.50`, independent of the browser locale.
### Security

- Content Security Policy and plain-text rendering of messages and totals.
- The local static server listens on loopback only.
