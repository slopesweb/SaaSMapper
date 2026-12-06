# Architecture

The Node.js CLI and the browser console share a filesystem-backed catalog. The
console serves static UI files and a JSON API on IPv4 loopback. It accepts writes
from its own browser origin. Browser draft previews and masks stay in memory
until approval. Screen sharing uses a user-selected browser source and stops
after one frame. The application's network boundary is the loopback console.

```mermaid
flowchart TD
  A[Operator navigates demo] --> B[Select and review screenshot]
  B --> C[Approve local storage]
  C --> D[Catalog service]
  D --> E[Images and manifests]
  E --> F[Offline reports and comparison]
```

## Local data

- `workspace/<profile>/manifest.json` stores version 1 capture records. Tags
  are optional for older records.
- `images/<sha256>.<ext>` holds content-addressed files within each profile.
  Manifest updates use an atomic rename and a per-profile writer lock.
- `profile.json` holds the operator-edited profile name and checklist. Bundled
  profiles are defaults. Items contain only a label, status and note.
- `index.html` is also available through the existing CLI build command.
- The ZIP contains an index, coverage and exact duplicate summary, per-profile
  HTML/JSON and referenced assets. It verifies hashes during export. Each
  extracted profile is self-contained, including shared images when relevant.

The loopback console assumes a trusted workstation user. A scope or checklist
entry conveys the operator's assertion about coverage. The report compares
hashes for equality and displays images for human visual review.

## Projects and recovery

The configured workspace root also stores the default project for compatibility
with v0.2.0. Other projects use `.projects/<id>/` and contain their own profiles.
Only committed project directories appear in the project picker. Restore first
builds a validated project in a private staging directory, then renames it into
place. A conflicting project ID cannot replace its destination.

New captures share SHA-256 image blobs within the project on filesystems with
hardlink support. Per-profile paths and version 1 manifests remain compatible
with earlier CLI reports; existing files are read in place. On other
filesystems, the service falls back to private profile-local files. Backup
deduplicates at the bundle level, and offline ZIP restores each profile's
relative image paths.

Profile settings store typed metadata, sessions, approved coverage and optional
local logos. Portable profile templates omit sessions. Captures extend version
1 records with session, taxonomy, device, extent and annotation fields.
