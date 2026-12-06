# Development and release

Use a dedicated feature worktree. Keep specifications in `specs/`, record
acceptance criteria before implementation and promote reviewed commits with a
fast-forward to `main`. Keep the catalog workspace and exported backups away
from the checkout.

## Checks

Run `npm ci --ignore-scripts`, `npm test`, `npm run build` and
`npm audit --omit=dev`. Build validates runtime module syntax and official
profile templates. The Node suite tests storage, privacy boundaries, exports
and recovery through real loopback requests.

The optional browser checks use an external QA installation of Playwright,
Chromium and `unzip`. The production walkthrough can additionally use axe-core.

```sh
export SAASMAPPER_PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs
export SAASMAPPER_AXE=/path/to/node_modules/axe-core/axe.min.js
node scripts/browser-check.mjs
node scripts/project-browser-check.mjs
```

Keep Chromium sandboxing enabled. The tests use synthetic pages, temporary
workspaces and a test MediaStream. The native screen picker, live provider
walkthroughs and screen-reader operation are evaluated by an operator.

## CI and release

The GitHub Actions workflow defines build, test and dependency audit checks for
pushes, pull requests and manual triggers. Its hosted job is gated by the
repository variable `SAASMAPPER_HOSTED_CI=enabled`. Enable it when included
compute or an overage block has been confirmed. The workflow uses a standard
Linux runner, a five-minute timeout, and no Actions caches or uploaded artifacts.

Package the approved Git commit with `git archive` and a versioned prefix.
Verify the ZIP in a new temporary workspace, publish the checksum alongside
the artifact, and verify tag and repository visibility before handing off.
