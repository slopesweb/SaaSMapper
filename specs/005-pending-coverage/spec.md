# 005 · Pending coverage filter

As a reviewer I want to focus on pending checklist entries without losing
work on other entries or changing the scope of a report.

## Acceptance criteria

- A single native checkbox toggles pending items in English and pt-BR.
  Default to all items and reset on project or profile change.
- Reflect edits, additions and removals. Keep the focused row available
  for finishing a reason. Announce when no pending items remain.
- Preserve hidden values, order, validation, and all statuses on save.
  Keep filtering when saving the same profile or switching languages.
- Filtering is local to the editor. Do not change stored schemas, reports
  or captures, or infer availability from an empty list.
