# Architecture

Modular monolith, local-first. CLI and future local UI call the same catalog service. Profile configuration contains a slug, display name and manually maintained coverage checklist. The capture input is an operator-reviewed PNG/JPEG. A manifest records approved metadata and content hashes. An offline renderer escapes metadata and references local images. No target network client or generic crawler is present.

```mermaid
flowchart TD
  A[Operator navigates demo] --> B[Review and redact screenshot]
  B --> C[Explicit import]
  C --> D[Catalog service]
  D --> E[Local images and manifest]
  E --> F[Offline report and comparison]
```

Storage: `workspace/<profile>/manifest.json`, `images/<sha256>.<ext>`, `index.html`. All excluded from Git. One process per profile in seed; concurrent writes are out of scope. Profile IDs are validated. Render user content as text, never HTML. No network dependencies in the seed.
