# Changelog

## Unreleased

- Compare two selected screenshots with a draggable before and after divider. Use arrow keys, Home or End and read the visible percentages in English or Brazilian Portuguese.

- Synchronize vertical scrolling between two tall screenshots. Scroll either pane by keyboard or pointer to compare relative positions across different page heights.

- Download a Markdown review checklist grouped by profile for the active project. Separate pending reviews from captured items that need an evidence link.

- Filter captured checklist items that need an evidence link. The count follows draft edits and the filter leaves coverage statuses and reports unchanged.

- Link each checklist item to an approved capture in the same project and profile. Preview or clear the link independently of coverage status. Backups preserve links and reusable templates omit them.

- Download the active project's saved feature matrix as a localized UTF-8 CSV with quoted fields and spreadsheet formula protection.

- Filter the coverage checklist to pending items while preserving hidden edits and saving every entry.

- Star individual captures per project and profile. Combine **Favorites only** with other library filters and saved searches.

- Save, restore and delete named library searches per project. Search terms stay local and are excluded from reports and backups.

- Add official EXTUTIL support contacts and private vulnerability reporting links to the website, both READMEs and the security policy.
- Publish the EXTUTIL identity, bilingual quick start, synthetic report examples, contributor and security guidance, issue forms and [versioning policy](docs/VERSIONING.md).
- Adopt the MIT License for the current source tree.

## 0.1.0

- Initial offline visual catalog seed, operator guide, project constitution, profile placeholders and Codex kickoff instructions.

## 0.2.0

- P1: Add the local catalog console with configurable brand, approved import,
  tags, profile editing, coverage, and HTML/JSON reports.
- P2: Add operator-triggered single-frame capture, clipboard input, local opaque
  masks and explicit reapproval after editing.
- P3: Add cross-profile comparison, exact hash grouping, coverage summary and
  reproducible offline ZIP export with image integrity checks.
- P4 preparation: Document Wassenger authorization, manual walkthrough and
  approval gates before moving to the subsequent providers.

## 1.0.0

- Add isolated projects, project dashboards, reusable platform templates and
  named capture sessions with open/closed state.
- Classify screenshots by device, extent, module, feature and category. Add
  text annotations, searchable history and combinable filters.
- Add cross-platform coverage matrices, Markdown and localized offline reports.
- Add project backup and validated restore into a new project, configurable
  workspace storage and shared image blobs on filesystems with hardlinks.
- Add pt-BR and en-US console localization, persistent theme preferences,
  distribution guides and synthetic end-to-end release checks.
