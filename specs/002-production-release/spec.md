# Feature 002: Reusable production visual catalog

## User stories and acceptance

1. An operator creates independent projects, configures any number of platform
   profiles, starts named capture sessions and saves approved visual evidence.
   The default project reads existing v0.2.0 manifests without migration.
2. An operator can enter profile metadata, modules, categories, coverage,
   documentation and a local logo, then export and reimport the profile definition.
3. An analyst can search and filter history by session, tags, device, and capture
   extent, compare platforms, and export a coverage matrix offline.
4. An operator can back up a project and restore it to a new ID. Corrupt or
   incomplete input must leave existing projects untouched.
5. Operators can switch language and theme, complete core tasks with a keyboard,
   and install from a verified private release on Windows, macOS or Linux.

## Constraints

Trusted workstation, loopback only, no target network client, no remote images
in the UI, no automatic navigation or target account actions. The operator
selects visual sources and approves storage. Provider templates describe
operator-defined scope without claiming verified features.
