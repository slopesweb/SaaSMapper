# Versioning policy

SaaSMapper uses MAJOR.MINOR.PATCH for releases. The compatibility surface includes documented CLI flags, environment variables, supported Node.js versions, project data, backups and machine-readable exports.

- MAJOR introduces incompatible changes. Document migration, backup and recovery before release.
- MINOR adds backward-compatible capabilities.
- PATCH fixes defects without breaking compatibility.

Use prereleases such as 1.1.0-rc.1 for review. Keep unreleased work in the changelog until release approval. Documentation and branding edits alone do not require a new application version. Keep package metadata, lockfile, version badge, changelog, tag and archive version aligned at release time. Revalidate checksums and regenerate the local test badge after testing. Never replace an existing release archive or move its tag.
