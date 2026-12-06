# Feature 001: visual catalog

## User stories

- As an operator, I import an approved screenshot with a module and descriptive title into a selected platform profile.
- As an analyst, I browse a complete local catalog and distinguish captured, skipped and unavailable checklist entries.
- As a reviewer, I compare approved images across platform profiles without accessing live accounts.

## Requirements

- FR-01: validate profile, image type and size before storing.
- FR-02: record hash, UTC timestamp, title, section and file path.
- FR-03: deduplicate image blobs by content hash.
- FR-04: generate offline HTML with escaped metadata.
- FR-05: require explicit operator approval per image.
- FR-06: no outbound requests or target automation in seed.
- FR-07: future UI must allow preview, cancel, local redaction and checklist coverage.

## Acceptance

Import of approved synthetic PNG succeeds; input without approval fails; invalid profile or image fails; repeated content uses one blob; malicious HTML metadata is rendered as text; no real target is contacted. Reports never imply exhaustive coverage.

## Local milestone acceptance

- P1: Edit profile labels and checklist items, record scoped coverage with
  notes, import tagged screenshots and export HTML/JSON. Show existing captures.
- P2: Begin capture on explicit action. Hold drafts in memory. Cancel discards
  the image. Apply opaque masks to exported pixels before distinct approval.
- P3: Compare captures across profiles, group exact duplicate hashes and
  extract a portable ZIP with an offline report and its assets.
- P4: Obtain scope approval before Wassenger. Require subsequent reviews and
  separate authorization before each other provider.
