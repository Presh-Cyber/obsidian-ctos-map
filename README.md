# <img src="images/icons/diamond.svg" width="32" height="32" align="top" alt="">&nbsp; CTOS Map

> Your notes, but make it a surveillance-grid city. No hoodie required.

Most graph views look like a bowl of spaghetti someone dropped on the floor. This one looks like you're **hacking into your own brain**. Every note is a node, every folder is a hub, every link is a live wire, and the whole thing hums away on a black screen like it knows something you don't.

A little chaotic, a lot of fun, and it actually works.

<p align="center">
  <img src="images/screenshots/map-tiles-holo.jpg" alt="CTOS Map showing icon tile nodes over the Holo City background" width="900">
</p>
<p align="center"><sub>Icon tiles over the Holo City background. Sample vault with made-up notes.</sub></p>

---

## <img src="images/icons/net.svg" width="24" height="24" align="top" alt="">&nbsp; What you get

- <img src="images/icons/net.svg" width="18" height="18" align="top" alt="">&nbsp; **Network map** of your vault. Group by folder or tag, force or radial layout, capped node count so big vaults don't melt.
- <img src="images/icons/diamond.svg" width="18" height="18" align="top" alt="">&nbsp; **Two node styles.** Classic glowing **diamonds**, or **icon tiles**: black squares with pixel-dot icons and `//NAME` tags.
- <img src="images/icons/search.svg" width="18" height="18" align="top" alt="">&nbsp; **Search** (`/`) with a camera fly-to. Everything that isn't a match fades out.
- <img src="images/icons/play.svg" width="18" height="18" align="top" alt="">&nbsp; **Tour mode** (`A`). Sit back while the camera hops from hub to hub.
- <img src="images/icons/target.svg" width="18" height="18" align="top" alt="">&nbsp; **Live panels.** Recent edits, a 14-day activity line, vault stats and folder usage bars. Click any panel header to collapse it, and it remembers.
- <img src="images/icons/ping.svg" width="18" height="18" align="top" alt="">&nbsp; **Pings.** Edit a note and its node flashes. Notes touched in the last day keep pulsing.
- <img src="images/icons/sliders.svg" width="18" height="18" align="top" alt="">&nbsp; **A proper settings panel.** Gear icon or `S`. Sliders with `-` / `+` buttons, toggles, palettes, the lot.
- <img src="images/icons/glitch.svg" width="18" height="18" align="top" alt="">&nbsp; **Effects you can kill.** Scanlines, vignette, signal glitch, data packets, spinning hub brackets.

## <img src="images/icons/cross.svg" width="24" height="24" align="top" alt="">&nbsp; Controls

| Key | Does |
| --- | --- |
| `/` | Search notes |
| `O` | Flip layout between network and radial |
| `A` | Start / stop the tour |
| `N` | Show all names / back to default |
| `R` | Reticle lines (crosshair axes and rings) |
| `S` | Settings |
| `P` | Collapse / expand the side panels |
| `F` | Fit and centre the map on screen (also the **FIT** button) |
| `H` | Hide the whole interface |
| `?` | Help |

Drag to pan, scroll to zoom, click a note to open it. Run **Open map** from the command palette, or use the ribbon icon.

## <img src="images/icons/eye.svg" width="24" height="24" align="top" alt="">&nbsp; Backgrounds

| Background | Vibe |
| --- | --- |
| **Black** / **Navy** | Plain and moody |
| **CTOS Grid** | Fixed, faint grid with an X in every cell. It doesn't zoom, so it stays out of the way (strength slider included) |
| **Holo City** | See-through glowing wireframe skyline with floor lines, rising beams and a scan wave |
| **Holo Map** | Top-down glowing city map made of thousands of little building footprints |
| **Milan Map** | Your own map image, with a radar sweep on top (see below) |
| **Solid City** | Dark extruded blocks, cyan districts, red alert markers |

<p align="center">
  <img src="images/screenshots/map-diamond.png" alt="CTOS Map showing diamond nodes over the CTOS Grid, with a hub highlighted" width="900">
</p>
<p align="center"><sub>Diamond nodes over the CTOS Grid, hovering a hub to light up its links. Same sample vault.</sub></p>

## <img src="images/icons/diamond.svg" width="24" height="24" align="top" alt="">&nbsp; Palettes

CTOS cyan · Ice · Alert · Terminal · Amber · Mono · Greyscale · Blume · Hologram · Violet

## <img src="images/icons/folder.svg" width="24" height="24" align="top" alt="">&nbsp; Bring your own map

The **Milan Map** background draws an image **you** supply. Drop a file named `milan.jpg` into `.obsidian/plugins/ctos-map/`, or set a path in Settings, Display. I do **not** ship any image with the plugin, so use one you have the rights to. No image yet? It quietly falls back to the generated **Holo Map**.

## <img src="images/icons/lock.svg" width="24" height="24" align="top" alt="">&nbsp; Privacy (the boring but important bit)

- No network calls. No accounts. No payments. No ads. No telemetry.
- It only reads note names, links, tags and modified dates to draw the map. Nothing leaves your machine.
- Settings live in the plugin's own `data.json`.

## <img src="images/icons/chip.svg" width="24" height="24" align="top" alt="">&nbsp; Install

**From Obsidian:** Settings → Community plugins → Browse → search **CTOS Map**.

**By hand:** grab `main.js`, `manifest.json` and `styles.css` from the latest release and drop them in `<vault>/.obsidian/plugins/ctos-map/`, then enable the plugin.

## <img src="images/icons/doc.svg" width="24" height="24" align="top" alt="">&nbsp; Licence

**PolyForm Strict 1.0.0.** Free to use for noncommercial purposes. Not free to redistribute or remix. Full text in [LICENSE](LICENSE). Copyright (c) 2026 Precious Olives.

---

*Not affiliated with or endorsed by Obsidian, or any game or media franchise. Just a note-taker with a theme problem.*
