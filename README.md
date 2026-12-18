![SaaSMapper by EXTUTIL — Compare SaaS workflows offline](docs/assets/banner.png)

# SaaSMapper

[![Version 1.0.0 · Node 22.2+ · MIT · 10 local tests passed](docs/assets/badges.svg)](VALIDATION.md)

**Compare how different SaaS products handle the same task.** Collect screenshots you approve, hide sensitive details and record exactly what you reviewed. Share the result as a report that opens offline.

[**Explore the live demo**](https://slopesweb.github.io/SaaSMapper/) · [Português brasileiro](README.pt-BR.md) · [Installation](docs/INSTALLATION.md) · [Operator guide](docs/USER_GUIDE.md) · [Releases](https://github.com/slopesweb/SaaSMapper/releases) · [MIT](LICENSE)

## Start in three commands

Install Git and a supported [Node.js](https://nodejs.org/) LTS version (22.2 or newer). The console has zero npm runtime dependencies.

```sh
git clone https://github.com/slopesweb/SaaSMapper.git
cd SaaSMapper
npm run ui
```

Open the address printed in the terminal, normally **http://127.0.0.1:4317**. The default title is **Visual Catalog**. Choose English or Brazilian Portuguese and switch between light and dark themes. Stop the server with Ctrl+C.

Prefer a ZIP? Follow the [download and checksum instructions](docs/INSTALLATION.md). To explore the included sample without running Node, open [docs/index.html](docs/index.html) in a browser after downloading the repository.

## Try a five-minute review

Imagine comparing monthly revenue reports in two products. Which screens show the total? Did you check how to export it?

1. **Set the scope.** Create a project and add two profiles. Give each the same checklist labels, such as “Monthly overview” and “Export options”.
2. **Collect evidence.** Navigate a demo you have permission to use. Import a PNG or JPEG, paste a screenshot or select a window with the browser picker.
3. **Review before saving.** Mask private details first, then add annotations. Approve the final image and save it. Editing clears approval.
4. **Compare.** Under **Compare**, load the screenshots and pick one for each side. Update the checklist manually. A pending item means the reviewer still has work to do.
5. **Share.** Download the portable ZIP, extract it and open its index.html. The report includes a feature matrix and per-profile evidence.

![Illustrated walkthrough using synthetic examples, from import through comparison and export](docs/assets/walkthrough.gif)

## Read the evidence

These are rendered previews of HTML reports generated from **fictional products**. Both reviews cover the dashboard. Opal’s export options are pending, while Cove’s were deliberately skipped. Neither result establishes whether exports are available.

| [Opal report](https://slopesweb.github.io/SaaSMapper/demo/profiles/opal/index.html) | [Cove report](https://slopesweb.github.io/SaaSMapper/demo/profiles/cove/index.html) |
| --- | --- |
| ![Opal report with export review pending](docs/assets/opal.png) | ![Cove report with export review skipped](docs/assets/cove.png) |

## Choose an output

| Goal | Format |
| --- | --- |
| Read findings in a browser | Profile HTML or portable project ZIP |
| Include results in a design review | Markdown with a feature matrix |
| Process the catalog in another tool | JSON manifest or project JSON |
| Reuse a checklist without screenshots | Profile template JSON |
| Restore a project with its images | Project backup JSON |

## Keep your research private

The console binds to loopback. You navigate the product yourself and approve every capture. The app stores data locally in `workspace/` by default. Set `SAASMAPPER_STORAGE` to keep projects outside the checkout and `SAASMAPPER_BRAND` to customize the title.

Reports and backups may include screenshots and metadata. Check them before sharing. Use project backups for recovery. A portable report ZIP is for reading. See the [security policy](SECURITY.md) and [storage model](docs/ARCHITECTURE.md).

## Contact EXTUTIL

For support or product questions, reach us in Brazil.

[extutil.com](https://extutil.com/) · [slopesweb@gmail.com](mailto:slopesweb@gmail.com) · [+55 (77) 99944-8117](tel:+5577999448117) · [WhatsApp](https://wa.me/5577999448117)

[Report a vulnerability privately on GitHub](https://github.com/slopesweb/SaaSMapper/security/advisories/new). Keep security details out of public issues and WhatsApp. See our [security policy](SECURITY.md) for an email alternative.

## Develop and contribute

```sh
npm ci --ignore-scripts
npm test
npm run build
```

[Contributing](CONTRIBUTING.md) · [Validation evidence](VALIDATION.md) · [Changelog](CHANGELOG.md) · [Versioning](docs/VERSIONING.md) · [Roadmap](docs/ROADMAP.md) · [Brand assets](docs/assets/mark.svg)

Developed by **EXTUTIL** and distributed under the [MIT License](LICENSE).
