# Contributing to SaaSMapper

Help us improve offline product research. For a small fix, open a focused pull request. For a larger change, describe the workflow, constraints and acceptance criteria in a feature request first.

1. Start a topic branch from current main. Use a separate local workspace and synthetic fixtures.
2. Read [project boundaries](PROJECT_CONTEXT.md) and the [architecture](docs/ARCHITECTURE.md). Preserve manual navigation, explicit approval and project isolation.
3. Write technical material in English. Include English and Brazilian Portuguese labels for interface changes. Check keyboard navigation, narrow screens and both themes.
4. Add a regression test, then run `npm ci --ignore-scripts`, `npm test` and `npm run build`. Follow [development checks](docs/DEVELOPMENT.md) for browser or release work.
5. Document behavior changes in [the changelog](CHANGELOG.md). Include results, limitations and reproducible steps in your pull request.

Use only material you can contribute under the [MIT License](LICENSE). Keep real screenshots, customer records, credentials, backups and workspace contents out of commits and issues. Use the [private reporting process](SECURITY.md) for vulnerabilities.
