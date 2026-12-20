# 006 · CSV feature matrix

As a reviewer I want to open a project's saved coverage matrix in a local
spreadsheet without exporting screenshots or importing the whole backup.

## Acceptance criteria

- A keyboard-accessible download in Compare screenshots follows the active
  project and language. Localize the first header and status names in
  English and Brazilian Portuguese. Preserve operator text.
- Reuse the existing Unicode grouping, feature order and profile order.
  Keep all statuses and notes for repeated items. Missing entries are
  blank. An empty checklist produces headers only.
- Use UTF-8 with BOM, commas, CRLF records, double-quoted fields and
  doubled embedded quotes. Preserve multiline content.
- Neutralize spreadsheet formula prefixes in every cell, including profile
  headers and labels with leading whitespace or invisible controls.
- Include only saved matrix data. No captures, searches, favorites, other
  projects, writes, schema changes or new dependencies.
