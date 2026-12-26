# 004 · Capture favorites

As a reviewer, I want a short list of important captures so I can revisit
them without changing the evidence or adding tags to a shared report.

## Acceptance criteria

- A keyboard-accessible toggle marks or unmarks each approved capture.
  Expose its state and title in English and Brazilian Portuguese.
- Persist marks across restarts within the project and profile. Two records
  with identical pixels remain independent. Reject unknown capture IDs.
- Favorites only intersects with all library filters. Saved searches retain
  this choice and old searches restore with the filter off.
- Clear the filter on project change. Removing a filtered card leaves focus
  in the library. Never modify captures, exports, templates or backups.
