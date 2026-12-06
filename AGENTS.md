# Agent operating instructions

- Follow `PROJECT_CONTEXT.md`, `constitution.md`, and `specs/001-visual-catalog/` before modifying code.
- Use English for technical documentation, code, tests and commits; user-facing reports in pt-BR. Design UI for i18n.
- Initialize local Git and a private GitHub repository after confirming owner/name and availability. Never push captures or secrets. Preserve user edits.
- Use GitHub Spec Kit (official distribution, verified at execution time). Establish the specification, plan, tasks and acceptance criteria before implementation. Do not overwrite this kit blindly.
- Work autonomously on local implementation and synthetic fixtures; run tests after each milestone. Pause for real-world account access, external writes, scope changes, paid services, or uncertain authorization.
- This is a visual catalog, not a crawler, reconnaissance tool, security scanner or account automation. Target navigation is human-controlled. Never discover hidden routes, inspect private APIs, enumerate resources, bypass controls, use anti-detection, export session state, interact with operational controls, or capture unapproved data. No unattended third-party runs.
- Support screenshot import and operator-triggered capture only. Use demo/test accounts and synthetic content. Prefer manual redaction before saving. Never transmit images by default.
- Keep the core offline, modular and deterministic. Add dependencies only with a documented need. Write regression tests using local synthetic fixtures. Do not claim live target validation without evidence.
- Keep `CHANGELOG.md` and `VALIDATION.md` current. Checkpoint each validated milestone; include SHA-256 when releasing artifacts.
