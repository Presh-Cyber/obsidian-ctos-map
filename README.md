# CTOS Map

Explore your vault as a glowing city network map. Notes become nodes, folders become hubs, and links become live lines, drawn in a sci-fi surveillance-HUD style.

## Features

- **Network map** of your notes, with folder or tag grouping, force or radial layout, and a limit on node count.
- **Two node styles**: diamonds, or black icon tiles with pixel-dot icons and `//NAME` labels.
- **Search** with `/`, a camera fly-to, and automatic dimming of non-matches.
- **Guided tour** (`A`) that flies from group to group.
- **Live panels**: recent edits, 14-day activity, vault statistics and folder bars.
- **Backgrounds**: black, navy, a fixed faint grid, a holographic wireframe city, a generated holographic city map, and an optional image map.
- **Palettes**: CTOS cyan, Ice, Alert, Terminal, Amber, Mono, Greyscale, Blume, Hologram and Violet.
- **Effects** you can switch off: scanlines, vignette, signal glitch, data packets, edit pings.
- A full in-map **settings panel** (gear icon or `S`).

## Use

Run **Open CTOS map** from the command palette, or use the ribbon icon. If Rho Network is also installed, **Switch map** flips between the two.

| Key | Action |
| --- | --- |
| `/` | Search notes |
| `O` | Cycle layout (network / radial) |
| `A` | Tour |
| `N` | Cycle names |
| `R` | Ring guides |
| `S` | Settings |
| `H` | Hide interface |
| `?` | Help |

## Image map background

The **Milan map (image)** background draws an image you provide. Put a file named `milan.jpg` in the plugin folder (`.obsidian/plugins/ctos-map/`), or set a vault path in Settings, Display. **No image is bundled with the plugin.** Use only images you have the rights to use. Without one, the generated holographic map is used instead.

## Privacy and disclosures

- No network access, accounts, payments, ads or telemetry.
- Reads only your vault's note metadata (names, links, tags, modified dates) to draw the map. Nothing leaves your device.
- Stores its settings in the plugin's `data.json`.

## Install

From Obsidian: Settings, Community plugins, Browse, search for "CTOS Map".

Manually: copy `main.js`, `manifest.json` and `styles.css` from a release into `<vault>/.obsidian/plugins/ctos-map/`.

## Licence

PolyForm Strict License 1.0.0. See [LICENSE](LICENSE). You may use the plugin for noncommercial purposes; you may not distribute it or make changes or new works based on it.

This project is not affiliated with or endorsed by Obsidian or any game or media franchise.
