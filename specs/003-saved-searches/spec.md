# 003 · Saved library searches

As a reviewer I want to name a combination of text, session, device, extent
and tag and reuse it on the current profile without retyping each filter.

## Acceptance criteria

- Save only on explicit request. Trim names and reject blank or duplicate names.
- Keep searches in the current project across reloads and server restarts.
  Allow the same name in another project. Never include them in exports or backups.
- Restore all five controls together and refresh the results. When an option
  is unavailable in the active profile, leave all filters intact and explain why.
- Confirm deletion and keep the active filters and capture records intact.
- Use keyboard-operable controls, localized feedback and synthetic tests.
