# Installation and update

## Download and verify

Download `SaaSMapper-<version>.zip` and its SHA-256 checksum from the
[GitHub Releases page](https://github.com/slopesweb/SaaSMapper/releases). The console needs
Node.js 22.2 or later. Install a supported LTS from [Node.js](https://nodejs.org/en/download)
using the distribution appropriate to your OS.

### Windows PowerShell

```powershell
Get-FileHash .\SaaSMapper-1.0.0.zip -Algorithm SHA256
Expand-Archive .\SaaSMapper-1.0.0.zip -DestinationPath .
Set-Location .\SaaSMapper-1.0.0
$env:SAASMAPPER_STORAGE = "$env:LOCALAPPDATA\SaaSMapper\workspace"
$env:SAASMAPPER_BRAND = 'Visual Catalog'
$env:SAASMAPPER_PORT = '4317'
npm.cmd run ui
```

Compare the resulting ZIP hash against the published checksum before extraction.
Use `npm.cmd` if PowerShell's execution policy blocks the `npm.ps1` shim.

### macOS

```sh
shasum -a 256 -c SaaSMapper-1.0.0.zip.sha256
unzip SaaSMapper-1.0.0.zip
cd SaaSMapper-1.0.0
export SAASMAPPER_STORAGE="$HOME/Library/Application Support/SaaSMapper/workspace"
export SAASMAPPER_BRAND='Visual Catalog'
export SAASMAPPER_PORT=4317
npm run ui
```

Grant screen-recording permission to your browser via macOS settings if required
for its native capture picker. File import remains available on compatible
browsers regardless of screen-recording permissions.

### Linux

```sh
sha256sum -c SaaSMapper-1.0.0.zip.sha256
unzip SaaSMapper-1.0.0.zip
cd SaaSMapper-1.0.0
export SAASMAPPER_STORAGE="${XDG_DATA_HOME:-$HOME/.local/share}/saasmapper/workspace"
export SAASMAPPER_BRAND='Visual Catalog'
export SAASMAPPER_PORT=4317
npm run ui
```

A desktop portal may be necessary for screen capture on Wayland. The browser
source picker, system screenshot paste and PNG/JPEG import are separate choices.

## Environment configuration

Set environment variables in your terminal before launch.

| Variable | Default | Purpose |
|---|---|---|
| `SAASMAPPER_STORAGE` | `workspace` under the current directory | Workspace root for console and CLI |
| `SAASMAPPER_BRAND` | Visual Catalog | Display name in UI and reports |
| `SAASMAPPER_PORT` | 4317 | Local HTTP port on `127.0.0.1` |

Prefer a storage directory outside any Git checkout. Start the console as your
normal workstation user. Local storage and exports inherit the protections of
that workstation; use a protected account and protected disk storage.

## Update or roll back

1. Export a backup of each project and confirm you can access the backup.
2. Stop the console. Download and verify the new ZIP.
3. Extract to a new directory, point `SAASMAPPER_STORAGE` at the existing
   workspace and start the new copy. The default v0.2.0 project opens in place.
4. Retain the prior application directory and backups. For a clean rollback,
   use the older application with its prior data copy. A v1.0.0 backup can be
   restored as a new project in v1.0.0.

## Test installation

From a fresh extract, use `npm ci --ignore-scripts`, `npm test`,
`npm run build` and `npm run ui`. Open the printed URL to check the local server.
