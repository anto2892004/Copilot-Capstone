# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Validation rules for the item price (positive, up to 2 decimal places, at most 1,000,000.00) and the item quantity (whole number, 1 to 10,000), with the six exact messages for empty, malformed and above-maximum input.
- Exact money calculation in whole cents (no floating-point rounding) and total formatting such as `1,234.50`, independent of the browser locale.
