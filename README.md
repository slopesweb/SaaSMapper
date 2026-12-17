# SaaSMapper

SaaSMapper is an offline workspace for documenting and comparing SaaS products.
Organize screenshots by project and session, redact sensitive details before
saving, and compare workflows side by side. Track feature coverage with
checklists and share your findings as HTML reports, Markdown, JSON, or a
portable ZIP.

The app runs locally with no npm runtime dependencies. You choose what to
capture and approve each image before it enters your library.

## Install and start

1. Install a supported Node.js LTS release (Node.js 22.2 or later). Verify
   `node --version` and `npm --version`.
2. Download the versioned ZIP and SHA-256 file from [GitHub Releases](https://github.com/slopesweb/SaaSMapper/releases).
   Verify the ZIP hash before extracting it. See
   [platform-specific instructions](docs/INSTALLATION.md).
3. Open a terminal in the extracted directory and run:

   ```sh
   npm run ui
   ```

4. Open the address printed in the terminal, normally
   `http://127.0.0.1:4317`. Select English or Portuguese and a light or dark theme.

Keep your project data in a separate directory when upgrading.

## Document a platform

- Select a project or create an isolated one. The default project opens existing
  v0.2.0 workspace data.
- Select a bundled profile or create your own. Record the official website,
  environment, modules, categories and the authorized feature checklist. Add a
  capture session and save the profile before importing images.
- Navigate the authorized demo environment manually in your own browser.
  Pick a tab, window or display through the console, paste a system screenshot,
  or import a PNG/JPEG. For an entire page, use your browser's own full-page
  screenshot tool, then import and select **Full page**.
- Review the preview, apply black masks over sensitive pixels, and add
  annotations if useful. Classify the screenshot and explicitly approve storage.
- Search and filter the library by device, session, extent and tag. Record
  coverage by marking checklist items and explaining skipped or unavailable
  items. Select two screenshots under **Compare** to review them side by side.

See the [operator checklist](docs/OPERATOR.md) for the staged pilot sequence.

## Export, back up, and recover

- The library provides a profile HTML report and JSON manifest. Compare provides
  the project Markdown/JSON and portable ZIP, including a feature matrix. Extract
  the ZIP and open its `index.html`.
- Export or import profile templates to reuse platform definitions. An import
  creates a profile with a new ID within the selected project.
- **Download project backup** writes a JSON recovery bundle with profile
  settings, capture records, and deduplicated image bytes. **Restore backup to
  a new project** verifies the contents and creates a separate project.
- Keep exports and backups under operator control. They can contain images and
  metadata even when the repository contains only source.

See the [operator guide](docs/USER_GUIDE.md) for the full workflow and
[architecture](docs/ARCHITECTURE.md) for the storage model.

## Development

```sh
npm ci --ignore-scripts
npm test
npm run build
npm audit --omit=dev
```

Use synthetic assets and release branches targeting `main`. The Spec Kit
[production spec](specs/002-production-release/spec.md), [validation](VALIDATION.md)
and [changelog](CHANGELOG.md) describe the release criteria and evidence.
