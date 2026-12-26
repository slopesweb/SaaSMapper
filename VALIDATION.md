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

## Local release checkpoint 0.2.0

Checks: `npm test`, browser regression with existing Playwright 1.65.2,
Spec Kit prerequisites, Git whitespace, CLI import/build with a configurable
brand, and `sha256sum -c SHA256SUMS`. The checksum manifest covers the tracked
release files other than itself.

- Validation used synthetic fixtures, sandboxed Chromium and loopback storage.
  The native browser source picker and assistive technologies need human review.
- The CLI checks format signatures and size. The console also decodes the
  preview in the browser. The operator reviews content before approval.
- Captures are capped at 20 MiB. Export assembles up to 128 MiB of file payloads
  in memory and supports up to 10,000 entries.
- An interrupted writer can leave a profile's `.capture-lock` directory.
  Recover only after verifying all writers are stopped. Settings use atomic
  replacement and assume one active editor per profile.
- No pilot or remote publication was performed. The next action is human scope
  approval for Wassenger. GitHub creation/push separately requires owner, name,
  availability and authorization.

## Production feature validation

- On Node.js 22.23.1, the untouched v0.2.0 baseline passed all 5 tests. Its
  release tag and main ref were verified in the private GitHub repository.
- The 1.0.0 Node.js suite passed 10 tests. It covers legacy default storage,
  project isolation, local approval and origin checks, closed sessions, profile
  validation, coverage matrices, deterministic reports, integrity rejection and
  recovery into a new project without overwriting another project.
- The production browser walkthrough used Playwright 1.65.2, sandboxed Chromium
  and a synthetic full-page screenshot. It exercised profile metadata, logo,
  taxonomy, session classification, annotation, reapproval, search, filters,
  localized Markdown, matrix, backup/restore, locality, language and theme.
- Responsive checks passed at 320, 400, 768 and 1440 px. axe-core 4.14.1 found
  zero violations for the tested WCAG 2.0 A/AA and 2.1 AA rules in both themes.
  Native picker behavior and manual screen-reader validation remain human checks.

## Production release evidence

- A fresh extraction of the source ZIP on Linux passed `npm ci --ignore-scripts`,
  `npm test`, `npm run build`, `npm audit --omit=dev` (0 vulnerabilities),
  and a loopback startup smoke test using a separate storage directory.
- Versioned archive paths and CRCs were inspected and relative documentation
  links verified. The ZIP contains the tracked source tree; workspace,
  credentials, browser sessions, screenshots and operator exports are excluded.
- Windows and macOS installation instructions are documented. Fresh
  installation was executed on Linux. OS picker and screen-reader behavior
  still need hands-on checks on each supported desktop.
- The private GitHub CI workflow was registered. Its hosted job skipped on the
  release branch because the Actions allowance or overage block is unverified.
  Local test/build/audit results do not establish hosted-runner execution.
- No authenticated or live review was performed for any bundled provider.

## Stable promotion via local CI

The operator accepted the documented local gate for stable promotion. The
private v1.0.0 ZIP was downloaded from GitHub and checked against the published
SHA-256 `69afa3dab138dc92d6fe9faabdb107be6dfd953183718638375076b6316a4ca4`.
Its archive comment matched tag commit `b4eb52283a0b5dca58306a1b52d1108e69764d2c`.
ZIP CRCs, archive paths and all 77 packaged file hashes passed.

From a clean extraction, `npm ci --ignore-scripts`, `npm test` (10 passed),
`npm run build`, `npm audit --omit=dev` (0 reported vulnerabilities), the
isolated loopback startup smoke test, and both sandboxed Chromium suites passed.
The production suite passed its four responsive widths and the axe-core
checks in both themes. Hosted Actions remains configured with its job gated
off. See [human validation](docs/HUMAN_VALIDATION.md) for remaining checks.

## 2026-12-17 · Public presentation

Verified the application source against the GitHub file hashes at 5955c2c.
Node.js 24.24.0 ran npm ci --ignore-scripts --offline, npm test (10 passed,
zero failures) and npm run build. The local test badge is a snapshot of
this run. It does not represent a hosted CI workflow.

The demo uses fictional Opal and Cove charts. SaaSMapper generated a
portable ZIP, from which the two example HTML profiles and their images
were extracted. The README previews use a static HTML renderer with
layout adjustments. The GIF illustrates the workflow. No customer data
or live product accounts were used. The console browser suite was not
rerun for this documentation change because the local Chromium executable
was unavailable. Existing release artifacts and tags are unchanged.

GitHub Pages served the landing page, all six image elements and the two
sample reports. The live Opal report showed a pending export review and
Cove showed a skipped export review. GitHub identified the MIT license.

## 2026-12-17 · Contact and reporting channels

Verified the email, phone, WhatsApp and private reporting targets in both
READMEs, the landing page and SECURITY.md. GitHub showed private reporting
as enabled. The advisory form opened under the maintainer account.
No messages or test advisories were sent.

## 2026-12-17 · Project-scoped saved searches

Base d619325 on main. Node.js 24.24.0 installed the locked project offline
with npm ci --ignore-scripts --offline. npm test passed 13 tests and npm run
build passed. New checks exercise loopback HTTP, restart persistence, project
isolation, same-name conflicts, concurrent saves, invalid input, deletion,
export exclusion and restoration with unavailable filters.

A temporary simulated DOM connected to the real loopback server exercised
saving, restoring, switching projects, translated controls and both cancel
and confirm paths for deletion. The updated project browser script passed
node --check. Playwright could not launch Chromium because its executable
was absent. Real browser rendering, keyboard and viewport checks remain
pending. All fixtures were synthetic.

## 2026-12-18 · Capture favorites

Based on feature/daily-improvements at 3f5fd05. Node.js 24.24.0 passed all
17 tests with npm test. npm run build passed. Four new synthetic tests
cover identical images with separate IDs, restart persistence, project and
profile boundaries, concurrent writes, invalid requests, damaged preferences,
saved search compatibility and byte-identical ZIP and backup output.

A temporary simulated DOM exercised both languages against the loopback
server, including filtering, saving and restoring searches, switching
projects and returning focus after removal. The expanded project browser
script passed node --check. Playwright could not launch because its Chromium
executable was missing. The separate browser could not reach the loopback
server (ERR_CONNECTION_REFUSED). Real keyboard, rendering and responsive
checks remain pending.

## 2026-12-19 · Pending coverage filter

Base dcd034d on feature/daily-improvements. The pinned SHA256SUMS blob,
all 110 entries and the complete Git tree matched the isolated snapshot.
Spec Kit 1.4.6 found the specification, plan and tasks for feature 005.
Node.js 24.24.0 passed npm ci --ignore-scripts --offline, all 21 tests
and npm run build. The four new synthetic tests cover a profile round trip
with hidden edits, duplicate labels, all statuses, empty results, adding
and removing rows, focus changes, click timing and validation recovery.

A temporary simulated DOM using the local HTTP server exercised both
languages, filtered saving, project switching, removal and empty feedback,
plus saved searches and favorites. The expanded project browser script
passed node --check. Playwright could not launch before or after the
changes because chromium_headless_shell-1200 was absent. The system
Chromium launcher also lacked its binary. Keyboard operation, native
validation focus and layout in a real browser still need verification.

## 2026-12-20 · CSV feature matrix

Verified the isolated snapshot against feature/daily-improvements at
745cad4, including all 115 SHA-256 entries. Spec Kit 1.4.6 found the
specification, plan and tasks for feature 006. Node.js 24.24.0 passed
npm ci --ignore-scripts --offline, npm test (25 tests) and npm run build.

Four new synthetic tests cover UTF-8 BOM, CRLF records, multilingual labels,
Unicode grouping, repeated statuses, sparse cells, multiline quoting,
formula-like prefixes, empty input and the scoped attachment endpoint.
The HTTP test checks project isolation and exclusion of capture, session
and documentation text. Python's strict CSV reader independently recovered
1,000 generated rows in each locale, including embedded CR, LF and quotes.

A simulated DOM using the loopback server verified the link and CSV content
after project and language changes. The updated keyboard download scenario
passed node --check. Playwright could not launch before or after the change
because chromium_headless_shell-1200 and the system Chromium binary were
missing. Real browser downloads and spreadsheet application behavior remain
unverified.

## 2026-12-21 · Checklist evidence

Verified the isolated snapshot against feature/daily-improvements at
0613ef9, including all 119 SHA-256 entries and the full Git tree. Spec Kit
1.4.6 found the specification, plan and tasks for feature 007. Node.js
24.24.0 passed npm ci --ignore-scripts --offline, npm test (28 tests)
and npm run build.

Three new synthetic tests cover distinct records sharing one image, hidden
rows, optional IDs, unlinking, project and profile isolation, HTTP rejection
without overwriting saved links, reusable templates, full restore and
rollback on a foreign reference. A temporary simulated DOM connected to
the local HTTP server exercised selection, preview metadata, replacement,
filtered saving, switching projects, English and pt-BR, reload and unlinking.

The extended keyboard and preview scenario passed node --check. Playwright
could not start before or after the changes because chromium_headless_shell-1200
was missing and the system Chromium launcher had no binary. Native keyboard
behavior, image rendering and responsive layout remain unverified.

## 2026-12-22 · Captured items without linked evidence

The isolated snapshot matched feature/daily-improvements at c407893,
including the full Git tree and all 123 SHA-256 entries. Spec Kit 1.4.6
found the specification, plan and tasks for feature 008. Node.js 24.24.0
passed npm ci --ignore-scripts --offline, npm test (31 tests) and
npm run build.

All seven coverage filter tests passed. Three new synthetic cases cover
missing and unresolved links, valid records, all four statuses, filter
switching, draft preservation, focus transitions, refreshed records and
validation recovery. A temporary simulated DOM using the real loopback
server checked both languages, filtered saves, creating a pending item,
project switching, and the zero-result count.

The expanded Playwright script passed node --check. Both launch attempts
stopped before the browser opened because chromium_headless_shell-1200
was missing and the system Chromium launcher had no executable. Native
keyboard behavior, screen layout and image rendering remain unverified.

## 2026-12-24 · Markdown review checklist

The isolated checkout matched the Git tree at 6e0e98b on
feature/daily-improvements and all 126 original SHA-256 entries. Verified
the installed Spec Kit 1.4.6 files and feature 009 prerequisites. Node.js
24.24.0 passed npm ci --ignore-scripts --offline, npm test (35 tests)
and npm run build.

Four new tests cover task selection, duplicate labels, missing and foreign
references, both languages, escaped Markdown and HTML, empty output,
project isolation, origin checks and excluded content.

A temporary offscreen Qt WebEngine 5.15.2 browser used the loopback server
with synthetic projects. The test harness supplied Object.hasOwn,
replaceChildren and toReversed for the older engine. Checked both link
labels and responses, switched projects and activated the Portuguese link
with Enter. The saved review-checklist.md matched the expected UTF-8 bytes.
No browser harness or compatibility code ships with the application.

The expanded Playwright scenario passed node --check. Both launch attempts
stopped before startup because chromium_headless_shell-1200 was missing
and the system Chromium launcher had no executable. The full walkthrough
and visual layout in a current browser remain unverified.

## 2026-12-25 · Synchronized screenshot scrolling

Verified the complete tree at f8e2381 and 130 original SHA-256 entries.
Checked Spec Kit 1.4.6 against its manifest and ran the prerequisites for
feature 010. Node.js 24.24.0 passed npm ci --ignore-scripts --offline,
npm test (40 tests) and npm run build.

Five tests cover bidirectional progress, rounding, bounds, image loading,
resize, independent scrolling and cleanup. A temporary simulated DOM
exercised the comparison handler with the loopback server and synthetic
PNGs of heights 1500, 3060 and 60 pixels. Checked the two scroll directions,
hash feedback, selection changes, reload and project isolation.

Both Playwright scripts passed syntax checks. Launch attempts stopped
because chromium_headless_shell-1200 was missing. A partial offscreen
browser check showed the checkbox staying disabled after image loading
without a resize notification. Added an explicit load handler and verified
it with synthetic tests. The fallback browser host attempted an external
connection and was blocked. No browser host or test harness is
part of the product. Native keyboard scrolling and responsive layout in
the final build remain unverified.

## 2026-12-26 · Before and after divider

The isolated checkout matched the full Git tree at 5247c8d and all 135
original SHA-256 entries. Verified the Spec Kit 1.4.6 installation against
its manifest and checked prerequisites for feature 011. Node.js 24.24.0
passed npm ci --ignore-scripts --offline, npm test (44 tests) and npm run build.

Four new synthetic tests cover pair selection, loading and failure, safe
titles, slider values at both ends, accessible text, reopening, reset and
late events. A temporary simulated DOM exercised the comparison handler
with the real loopback API. Confirmed English and Brazilian Portuguese
values, project isolation, hash feedback, independent scrolling and
synchronized scrolling with unequal heights.

Both browser scripts passed syntax checks. The expanded walkthrough covers
pointer dragging, Home, End, arrow keys, reset and both languages. Launch
attempts stopped before the UI opened because the Playwright Chromium
headless shell (build 1200) and system Chromium executable were absent.
Native pointer and keyboard interaction, responsive layout and theme
appearance remain unverified, including the previous scrolling walkthrough.
