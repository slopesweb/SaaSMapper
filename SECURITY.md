# Security policy

Report suspected vulnerabilities privately through [GitHub private vulnerability reporting](https://github.com/slopesweb/SaaSMapper/security/advisories/new). If the form is unavailable, open a public issue asking only for a private contact route. Keep all vulnerability details private.

Include the affected version or commit, operating system, Node.js version, expected behavior, impact and minimal reproduction with synthetic data. Never attach credentials, session state, live customer screenshots or project backups.

Reports should identify whether the issue affects the current stable release, main or both. Maintainers can use that information to reproduce and assess a fix. No response deadline or support window is guaranteed.

## Local use

Run the console on loopback. Keep the data directory outside shared or synchronized folders. Treat every export as potentially sensitive. Restore backups only from trusted sources into a separate project and check the result before switching.
