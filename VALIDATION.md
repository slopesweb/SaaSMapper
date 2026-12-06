# Validation

Seed validated on 2026-12-05 with Node.js 24.22.3: `npm test` succeeded (2 tests, 0 failures). Tests cover content hashing/deduplication, report output escaping, approval gate, invalid profile rejection and invalid image signature rejection. No live service was contacted. Image checks are signature-based, not complete decoding; the operator reviews and redacts images before import. Checklist management, GUI, interactive capture, GitHub remote creation, official Spec Kit initialization and live pilots remain future milestones.

## Kickoff baseline

On 2026-12-06, Node.js 22.23.1 ran `npm test`: 2 passed, 0 failed.
`sha256sum -c SHA256SUMS` verified all 21 seed entries. Git was initialized
locally with a dedicated implementation worktree. Specify CLI 1.4.6 matched
the official annotated tag's commit
`0595db95189247d4b8fc913c3a9acb2346d15fd1`. The Codex integration was initialized
and the approved constitution was copied to Spec Kit memory.

## P1

`npm test`: 2 passed. `node scripts/browser-check.mjs` with Playwright
1.65.2 and sandboxed Chromium passed the synthetic 400 px viewport walkthrough,
keyboard skip link, profile and coverage edit, approval gate, tag filtering,
HTML/JSON retrieval and browser request origin checks.

## P2

`npm test`: 2 passed. The sandboxed Chromium walkthrough exercised capture
through the operator button with a synthetic MediaStream, checked that the
track stopped, discarded a draft without storage, then checked that an opaque
black mask replaced the selected pixels on disk and forced renewed approval.
The native operating-system source chooser requires an interactive desktop.

## P3

`npm test`: 5 passed, 0 failed. Coverage includes local origin enforcement,
approval, checklist reasons, exact hash grouping, reproducible ZIP output and
rejection of altered image bytes. The sandboxed Chromium run passed P1–P3,
including synthetic clipboard paste, side-by-side comparison across profiles,
`unzip -t`, byte comparison against the fixture and opening the extracted
report and screenshot in an offline browser context.
