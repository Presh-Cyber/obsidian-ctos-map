# 🛰️ CTOS Map

> Your notes, but make it a surveillance-grid city. No hoodie required. 🏴‍☠️

Most graph views look like a bowl of spaghetti someone dropped on the floor. This one looks like you're **hacking into your own brain**. Every note is a node, every folder is a hub, every link is a live wire, and the whole thing hums away on a black screen like it knows something you don't.

A little chaotic, a lot of fun, and it actually works. 🎯

---

## ⚡ What you get

- 🕸️ **Network map** of your vault. Group by folder or tag, force or radial layout, capped node count so big vaults don't melt.
- 💎 **Two node styles.** Classic glowing **diamonds**, or **icon tiles**: black squares with pixel-dot icons and `//NAME` tags.
- 🔍 **Search** (`/`) with a camera fly-to. Everything that isn't a match fades out.
- 🎬 **Tour mode** (`A`). Sit back while the camera hops from hub to hub.
- 📡 **Live panels.** Recent edits, a 14-day activity line, vault stats and folder usage bars. Click any panel header to collapse it, and it remembers.
- 💥 **Pings.** Edit a note and its node flashes. Notes touched in the last day keep pulsing.
- 🎛️ **A proper settings panel.** Gear icon or `S`. Sliders with `-` / `+` buttons, toggles, palettes, the lot.
- 🧪 **Effects you can kill.** Scanlines, vignette, signal glitch, data packets, spinning hub brackets.

## 🎮 Controls

| Key | Does |
| --- | --- |
| `/` | Search notes |
| `O` | Flip layout between network and radial |
| `A` | Start / stop the tour |
| `N` | Show all names / back to default |
| `R` | Reticle lines (crosshair axes and rings) |
| `S` | Settings |
| `P` | Collapse / expand the side panels |
| `H` | Hide the whole interface |
| `?` | Help |

Drag to pan, scroll to zoom, click a note to open it. Open **CTOS map** from the command palette or the ribbon icon.

## 🌆 Backgrounds

| Background | Vibe |
| --- | --- |
| **Black** / **Navy** | Plain and moody |
| **CTOS Grid** | Fixed, faint grid with an X in every cell. It doesn't zoom, so it stays out of the way (strength slider included) |
| **Holo City** | See-through glowing wireframe skyline with floor lines, rising beams and a scan wave |
| **Holo Map** | Top-down glowing city map made of thousands of little building footprints |
| **Milan Map** | Your own map image, with a radar sweep on top (see below) |
| **Solid City** | Dark extruded blocks, cyan districts, red alert markers |

## 🎨 Palettes

CTOS cyan · Ice · Alert · Terminal · Amber · Mono · Greyscale · Blume · Hologram · Violet

## 🗺️ Bring your own map

The **Milan Map** background draws an image **you** supply. Drop a file named `milan.jpg` into `.obsidian/plugins/ctos-map/`, or set a path in Settings, Display. I do **not** ship any image with the plugin, so use one you have the rights to. No image yet? It quietly falls back to the generated **Holo Map**. 😎

## 🔒 Privacy (the boring but important bit)

- No network calls. No accounts. No payments. No ads. No telemetry.
- It only reads note names, links, tags and modified dates to draw the map. Nothing leaves your machine.
- Settings live in the plugin's own `data.json`.

## 📦 Install

**From Obsidian:** Settings → Community plugins → Browse → search **CTOS Map**.

**By hand:** grab `main.js`, `manifest.json` and `styles.css` from the latest release and drop them in `<vault>/.obsidian/plugins/ctos-map/`, then enable the plugin.

## 📜 Licence

**PolyForm Strict 1.0.0.** Free to use for noncommercial purposes. Not free to redistribute or remix. Full text in [LICENSE](LICENSE). Copyright (c) 2026 Precious Olives.

---

*Not affiliated with or endorsed by Obsidian, or any game or media franchise. Just a note-taker with a theme problem.*
