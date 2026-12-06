# Implementation plan

**Branch**: release/production | **Spec**: [spec.md](spec.md)

Keep the modular Node.js application and version 1 manifests. Add a workspace
service for project roots, typed profile settings for sessions and taxonomy,
and additive capture metadata. Keep project reports and recovery portable.
Extend the existing console with project selection, review controls, filters,
matrix, locale and theme. Validate with synthetic Node.js and browser tests
before promotion. Use a source-only versioned distribution with local SHA-256.

## Constitution check

Capture remains operator-controlled. All project assets reside locally.
Only source/test fixtures and distribution artifacts go to private GitHub.
