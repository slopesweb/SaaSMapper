# 008 · Review captured items without linked evidence

As a reviewer I want to find captured checklist items that still need a
link to a local approved record so I can finish documenting the review.

## Acceptance criteria

- Provide a keyboard-operable filter in English and Brazilian Portuguese.
  Show only captured rows with no link or an ID that does not resolve in
  the current profile. Do not infer feature availability from the result.
- Announce the number of matching rows, including zero. Switching between
  this filter and Pending only clears the previous choice. Clearing the
  active filter shows all rows.
- Retain focus on a row while editing. Update counts as links and statuses
  change and remove resolved rows when focus leaves. Keep new rows visible.
- Preserve all draft values, row order and hidden-row validation. Keep
  the view on same-profile save and locale change. Reset on profile or
  project switch. Do not change storage, exports or reports.
