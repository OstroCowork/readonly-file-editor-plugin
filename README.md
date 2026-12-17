# Read-Only File Editor (`readonly-file-editor-plugin`)

[![License](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)
[![Version](https://img.shields.io/badge/Version-v1.0.0-emerald.svg)](https://github.com/OstroCowork/readonly-file-editor-plugin)
[![Type](https://img.shields.io/badge/Type-plugins-violet.svg)](https://marketplace.ostrojs.com/plugins/readonly-file-editor-plugin)
[![Category](https://img.shields.io/badge/Category-system-sky.svg)](https://marketplace.ostrojs.com/plugins/readonly-file-editor-plugin)
[![Marketplace](https://img.shields.io/badge/Marketplace-Ostro%20Cowork-0ea5e9.svg)](https://marketplace.ostrojs.com/plugins/readonly-file-editor-plugin)
[![Team](https://img.shields.io/badge/Team-%40OstroCowork%2Fplugins-slate.svg)](https://github.com/orgs/OstroCowork/teams/plugins)

## Overview & Features

System default plugin (`isSystem: true`, `removable: false`, `audience: system_only`, `trustStatus: verified_official`) providing a docked read-only code, diff, rich-preview, and directory explorer in the right chat drawer.

- **Workspace-Safe File & Directory Reading**: Resolves symlinks via `fs.realpath`, restricts reads to the active workspace, blocks sensitive system/app paths (`ostro-cowork.db`, `ostro-data`, `.asar`, `.ssh`/`.aws`/`.gnupg`/`.gemini`, `/etc/shadow|passwd|sudoers`), caps text reads at 120 KB, images at 5 MB base64, and directory listings at 250 entries.
- **PrismJS Syntax Highlighting & Line Ranges**: Parses `#L10-L25` or `:10-25` line ranges, scrolls directly to highlighted ranges, and renders multi-line PrismJS tokens safely.
- **Git & Synthetic Unified Diff Viewer**: Computes `git diff` / `git status` for untracked files or generates synthetic unified diffs from `editTarget`/`editReplacement`, with collapsible context gaps (`▲ +10 before`, `+{n} more lines`, `▼ +10 after`) and `Diff`/`Full` toggles.
- **Rich File Previews & Breadcrumb Explorer**: Includes `Preview`/`Raw` modes for Markdown, CSV/TSV (up to 500 rows), SVG, sandboxed HTML (`sandbox=""`), raster images, and collapsible JSON trees, plus an interactive directory-tree popup from any breadcrumb segment.

## Architecture & Files

| File | Responsibility |
| :--- | :--- |
| [`package.json`](./package.json) | Plugin manifest, launcher, `chat.drawer` view, commands, `readonly-editor` service, and permissions. |
| [`extension.js`](./extension.js) | Main-process file/directory reader, path-security guard, Git/synthetic diff generator, command handlers, and `readonly-editor` service provider. |
| [`ui.tsx`](./ui.tsx) | React drawer container (`chat.drawer` / `readonly-file-editor`) with raw/diff/directory/preview rendering and expandable gap controls. |
| [`src/BreadcrumbTreePopup.tsx`](./src/BreadcrumbTreePopup.tsx) | Breadcrumb bar with expandable folder tree popup and `Diff`/`Full` + `Preview`/`Raw` mode switchers. |
| [`src/PreviewRenderers.tsx`](./src/PreviewRenderers.tsx) | Rich preview renderers (`FileRichPreview`) for Markdown, CSV/TSV tables, SVG, sandboxed HTML, images, and JSON nodes. |
| [`src/codeHelpers.ts`](./src/codeHelpers.ts) | PrismJS line highlighter (`highlightPrismLines`), unified diff parser (`parseUnifiedDiff`), hunk context planner (`buildContextPlan`), and breadcrumb builder. |
| [`ui.js`](./ui.js) | Compiled CommonJS UI bundle loaded by the renderer. |
| [`README.md`](./README.md) | Plugin documentation. |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release history. |

## Contributed Slots, Settings Menu & Commands

- **UI Slot**: `chat.drawer` (`viewId`: `readonly-file-editor`, title: `Read-Only File Editor`)
- **Right Section / Tray**: `rightSection: true`, `tray: false`
- **Launcher**: `Open File` (icon: `file`, primary: `true`, command: `readonly-editor.openFile`, defaultArgs: `{ "relativePath": ".", "mode": "explore" }`)
- **Provided Service**: `readonly-editor` (`{ openFile, listDir }`)

| Command | Description |
| :--- | :--- |
| `readonly-editor.openFile` | Opens a workspace file, directory, image, or diff inside the `readonly-file-editor` chat drawer. |
| `readonly-editor.listDir` | Lists non-hidden directory entries (excluding `.git`, `.DS_Store`, `node_modules`, `dist`) within the active workspace. |
| `file-viewer.openFile` | Optional legacy alias mapped to `openFile`. |

## Permissions & Database Schema

### Permissions
- `fs.read`
- `shell`
- `ui.drawer`

### Database Schema
None — this plugin does not declare any SQLite migrations.

## Configuration

This plugin does not declare a `settingsSchema`.

## Installation & Copyright

Install directly inside Ostro Cowork via deep link:

```text
ostro-cowork://install?type=plugins&slug=readonly-file-editor-plugin&repo=https://github.com/OstroCowork/readonly-file-editor-plugin
```

Copyright © 2026 Amar Kumar Singh (OstroJS / Ostro Cowork) — Apache-2.0
