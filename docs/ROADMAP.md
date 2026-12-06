# Roadmap

| Phase | Deliverables | Gate |
|---|---|---|
| P0 | CLI import, hash, manifest, local HTML, tests, context | All seed tests pass |
| P1 | Local UI import/review, profile editor, checklist, tags, export | Accessibility and local synthetic E2E |
| P2 | Explicit per-image operator capture workflow, preview, cancel and redaction UX | No target automation; synthetic E2E |
| P3 | Side-by-side visual comparisons, duplicate grouping, reports, portable ZIP | Offline reproduction and review |
| P4 | Wassenger operator walkthrough, then Respond.io, then WATI.io | Separate scope and approval per target |

Future: optional local vision analysis and multi-user storage only after ADR and privacy approval. No collection of credentials, customer messages or billing details.

## Production release

See [Feature 002](../specs/002-production-release/spec.md) for project isolation,
platform templates, annotated capture history, matrices, backup/restore and
distribution gates. The P4 human pilot sequence remains separate.
