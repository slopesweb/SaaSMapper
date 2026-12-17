# Development and release

Use a dedicated feature worktree. Keep specifications in `specs/`, record
acceptance criteria before implementation and promote reviewed commits with a
fast-forward to `main`. Keep the catalog workspace and exported backups away
from the checkout.

## Local CI release gate

Run from a clean checkout or a fresh extraction of the exact release artifact.
Every command must succeed before promoting a release.

```sh
npm ci --ignore-scripts
npm test
npm run build
npm audit --omit=dev
sha256sum -c SHA256SUMS
```

Build validates runtime module syntax and official
profile templates. The Node suite tests storage, privacy boundaries, exports
and recovery through real loopback requests.

For a release, also run the browser suites with an external QA installation of
Playwright, Chromium, `unzip`, and axe-core.

```sh
export SAASMAPPER_PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs
export SAASMAPPER_AXE=/path/to/node_modules/axe-core/axe.min.js
node scripts/browser-check.mjs
node scripts/project-browser-check.mjs
```

Keep Chromium sandboxing enabled. The tests use synthetic pages, temporary
workspaces and a test MediaStream. The native screen picker, live provider
walkthroughs and screen-reader operation are evaluated by an operator.

## Hosted CI and publication

The GitHub Actions workflow defines build, test and dependency audit checks for
pushes, pull requests and manual triggers. Its hosted job is gated by the
repository variable `SAASMAPPER_HOSTED_CI=enabled`. Enable it when included
compute or an overage block has been confirmed. The local release gate can run
independently of hosted Actions. The workflow uses a standard
Linux runner, a five-minute timeout, and no Actions caches or uploaded artifacts.

Package the approved Git commit with `git archive` and a versioned prefix.
Download the ZIP and checksum from the release into a temporary
workspace. Check the ZIP digest and integrity, extract it, and run the local
CI gate from the extracted directory. Record the artifact digest, tag commit,
commands, and results in the validation log. Verify that the tag is reachable
from the synchronized remote main branch and the package contains no operator data before
marking the release stable. Track [human verification](HUMAN_VALIDATION.md)
separately.
