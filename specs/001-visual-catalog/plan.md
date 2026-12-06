# Implementation plan: Visual catalog

**Branch**: `saasmapper/local-catalog` | **Spec**: [spec.md](spec.md)

## Summary

Build a loopback-only browser console using the existing catalog service and
additive version 1 manifest fields. Keep the codename fixed and brand configurable.

## Technical context and constitution check

Node.js 22+, browser APIs and filesystem storage. Zero runtime dependencies.
The operator navigates manually and controls the browser-native source picker.
The console reads one frame, stops sharing and keeps the draft in browser memory
until approval. Validation uses local synthetic fixtures.

## Project structure

- `src/catalog.mjs`: shared storage and static HTML
- `src/server.mjs`, `src/ui/`: local console
- `src/report.mjs`: comparisons and portable export
- `test/`: synthetic regressions and browser walkthrough

## Acceptance by milestone

- P1: Keyboard-operable import, tags, profile editing, coverage and HTML/JSON export.
- P2: Explicit source selection or clipboard, preview, destructive pixel masking,
  cancellation and separate save approval.
- P3: Side-by-side review, exact hash grouping and offline ZIP reproduction.
- P4: Wassenger authorization and manual review checklist.
