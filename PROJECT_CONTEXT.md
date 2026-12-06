# Project context

## Identity

- Codename: SaaSMapper (immutable).
- Organization: EXTUTIL.
- Brand: configurable.
- Mission: reusable visual benchmarking and documented coverage across authorized SaaS demo environments.
- Initial evaluation sequence: Wassenger → Respond.io → WATI.io. Each target starts only after the previous profile is reviewed.

## Product boundaries

The operator signs into the authorized demo account using their normal browser, navigates through visible features, selects the desired view, removes sensitive content, and explicitly approves each screenshot. The application catalogs approved images and metadata. Coverage is an operator-defined checklist, not an assertion that every possible internal state was accessed. Forms and modals may be documented without submitting changes. No programmatic target discovery, credential handling or automatic target navigation.

## Success metrics

- 100% of approved captures have an integrity hash, profile, timestamp, label and section.
- All catalog pages are reproducible offline from their manifests.
- Duplicate content does not create duplicate image blobs.
- No screenshots, sessions, secrets or personal information are committed.
- Coverage reports distinguish captured, skipped and unavailable states.

## Principles

Spec-driven, AI-driven, API-first where applicable, security-first, modular monolith first, offline-first and human authority. PostgreSQL is the preferred source of truth if future multi-user persistence is justified; the MVP uses local JSON manifests. No premature cloud backend.
