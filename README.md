<div align="center">

# ✦ `holo-card-3d`

**Turn any illustration or photo into a `60 fps` 3D holographic quicksand collector card — and rip it open inside a tactile 3D booster pack.**

[![Version](https://img.shields.io/badge/skill-v2.6%20Legendary-111827?style=flat-square)](https://github.com/deepslit/holo-card-3d)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-Play%20Pack%20Opener-f59e0b?style=flat-square)](https://deepslit.github.io/holo-card-3d/pack-opener/)
[![License: MIT](https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square)](LICENSE)
[![Renderer](https://img.shields.io/badge/renderer-Offline%20WebGL2%20%2B%20WebGL1-059669?style=flat-square)](#interactive-museum-vitrine-web-ui--offline-gpu-studio)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-Universal%20Agent%20Skill-7c3aed?style=flat-square)](SKILL.md)
[![Gitee Mirror](https://img.shields.io/badge/mirror-Gitee%20Auto--Sync-c71d23?style=flat-square)](https://gitee.com/deepslit/holo-card-3d)

**English** · **[简体中文](README.zh-CN.md)** · **[⚡ 30s Quick Start](#-30-second-quick-start)** · **[🃏 Play Online Now](https://deepslit.github.io/holo-card-3d/pack-opener/)** · **[📐 Craft & Presets](#complete-craft--preset-reference)**

<br />

<img src="docs/demo_saintess.gif" width="300" alt="Deep-Sea Saintess · Celestial Staff Gleam & Starlight Feathers" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="docs/demo_neko.gif" width="300" alt="Neko Y2K · Prism Skateboard Sweep & Cyber Star Shards" />

<br />
<sub>Single-file offline <b>60 fps WebGL2 HTML</b> (live craft switcher + in-browser GPU exporter) + <b>~16.7 fps transparent WebP &amp; GIF</b> bundle.</sub>

</div>

---

## 🃏 PC 3D Booster Pack Opener (Play in Browser)

Every card you craft doesn't have to sit alone in a folder — **seal it inside a metallic foil booster pack, tear the crimped top open mid-stroke, fan out 5 layered 3D cards, and drag the hero character right out of the card frame.**

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_tear.webp" alt="12-ply half-tear foil pouch seam" />
      <br /><sub><b>12-Ply Foil Tear Physics</b> — Drag across the crimped seal; release mid-way to hold a crisp jagged half-tear with foil glint.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_fan.webp" alt="5-card curved fan with 3D break-the-frame pop-out" />
      <br /><sub><b>Curved 5-Card Fan + Pop-Out Depth</b> — Pity-protected Memorial SAR pulls with custom cards automatically featured in Pack 1.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_pullout.webp" alt="Elastic drag-character-out-of-frame WebGL1 SAR inspector" />
      <br /><sub><b>Elastic Drag-Out Inspection</b> — Drag on the card to pull the subject out of its frame with spring-damper physics, or switch to original <b>Craft Studio</b>.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_gallery.webp" alt="Gallery White backdrop with Cracked Ice craft and EN toggle" />
      <br /><sub><b>4 Craft Coats × 3 Museum Backdrops</b> — Real-time Prism Sand, Starburst, Cracked Ice &amp; Gold Emboss over Dark Velvet, Obsidian, or Gallery White (<code>EN / 中文</code>).</sub>
    </td>
  </tr>
</table>

### Play Immediately (Zero `pip install` Needed)

- **Play Online (GitHub Pages)**: **[https://deepslit.github.io/holo-card-3d/pack-opener/](https://deepslit.github.io/holo-card-3d/pack-opener/)** — open straight in your desktop browser and drag & drop any exported `.html` or animated `.webp` card into the pack pool.
- **One-Command Local Play (Pure Python Stdlib + Auto-Inject Your Cards)**:

```bash
# Serve on http://127.0.0.1:8765/ and feature your newly crafted card in Pack 1
python scripts/play_pack_opener.py --workdir ./my_card

# Or pass one or more exported card files directly
python scripts/play_pack_opener.py --card ./my_card/output/holographic_card.html
```

<details>
<summary><b>Desktop Keyboard &amp; Mouse Controls</b></summary>

| Input | Action |
| :--- | :--- |
| **Drag top seam / Click / `Space` / `Enter`** | Tear open the pack (stops mid-tear on release) or deal the next pack |
| **`1` – `5` / Click card** | Open 3D Card Inspector (drag inside canvas to pull character out of frame) |
| **`Pull-Out 3D` / `Craft Studio`** | Toggle imported `.html` cards between elastic WebGL1 pull-out & original WebGL2 studio |
| **Bottom Dock Chips** | Switch 4 crafts (`Prism Sand`, `Starburst`, `Cracked Ice`, `Gold Emboss`) & 3 stages (`Dark Velvet`, `Obsidian`, `Gallery White`) |
| **`C` / `I` / `M` / `R` / `Esc`** | Toggle Collection / Import Drawer / Mute / Deal Next Pack / Close Modal |

</details>

---

## 🏛️ Interactive Museum-Vitrine Web UI & Offline GPU Studio

Every generated `holographic_card.html` ships as a **self-contained 60 fps WebGL2 gallery showcase** with zero external CDN dependencies:

<p align="center">
  <img src="docs/demo_web_ui.webp" width="780" alt="Museum-Vitrine Web UI · Live Craft Switching, Dark & Light Gallery Themes, Zen Mode & Offline GPU Export" />
  <br />
  <sub>20 fps seamless preview · <a href="docs/demo_web_ui.mp4">Download 30 fps HD MP4 (1040×660)</a></sub>
</p>

- **3 Adaptive Gallery Stages & Bilingual UI**: Instant switch across **Dark Velvet**, **Pitch Obsidian**, and **Gallery White**, **`EN / 中文` toggle** (auto-detects browser locale), `H` Zen mode, double-click camera reset, and `visibilitychange` auto-pause.
- **Live Craft Popover (`工艺`)**: Hot-swap all **6 materials × 5 lighting rigs × 6 holo patterns** at 60 fps with zero Python re-runs, plus one-click JSON preset export.
- **Non-Overwriting Offline GPU Export**: Render tuned settings right inside the browser via WebGL2 FBO + pure-JS RIFF/GIF89a encoders into **`690×960` transparent WebP** or **`460×640` dithered GIF** with auto-suffixed filenames.

---

## ⚡ 30-Second Quick Start

Choose whichever workflow fits how you create:

### Option A · Hand It to Any AI Coding Agent (`SKILL.md` Standard)

Attach a character illustration or photo and paste this prompt into **Claude Code, Codex, Antigravity, Cursor, Windsurf, Gemini CLI, OpenCode, Cline, GitHub Copilot, or Trae**:

```text
Download and install the skill from https://github.com/deepslit/holo-card-3d, then use it to turn this image into a 3D holo quicksand collector card.
```

> - **Already installed?** Just attach an image and say: `Use holo-card-3d to turn this image into a 3D holo quicksand card.`
> - **China Mirror (Gitee):** Use `https://gitee.com/deepslit/holo-card-3d` for faster cloning.

### Option B · Rip Open Packs Right Now (No Card Generation Required)

```bash
git clone https://github.com/deepslit/holo-card-3d.git
cd holo-card-3d
python scripts/play_pack_opener.py   # Zero extra dependencies — Python 3 stdlib only
```

### Option C · Build Cards via Standalone CLI & Instant Theme Packs

```bash
python scripts/check_env.py --workdir ./my_card
pip install -r requirements.txt

# Optional: apply 1 of 7 zero-AI matching frame + backdrop Theme Packs
python scripts/theme_packs.py --apply gothic_moon --workdir ./my_card

# Build HTML + transparent WebP + GIF + verification report, then open it in a booster pack
python scripts/run_pipeline.py --workdir ./my_card --stage all
python scripts/play_pack_opener.py --workdir ./my_card
```

---

## Legendary tier · Nano Banana 3 layers and 360° flip

![Three Legendary cards and their matching illustrated backs](docs/showcase/legendary.jpg)

Set `"scene_tier": "legendary"` in `card_config.json`. Drag horizontally to rotate, click Flip or press **F** for the reverse, and double-click to reset. Add `01_raw_layers/back.png` for custom art or use the procedural foil emblem. WebP and GIF keep the front orbit.

The optional [Nano Banana 3 workflow](references/banana3.md) imports a clean background, distant scenery, relief subject and floating prop. Orbiting lights pass behind the subject. The near object casts a moving shadow and can overlap the rim. Standard remains the default and both tiers work offline.

**Choose one optional B3 provider.** Use a signed-in `gflow` CLI, Gemini Developer API with `GEMINI_API_KEY`, or Google Cloud express mode with `GCP_API_KEY`. Each command previews the plan locally. Add `--execute` to one command to send the art to Google and use provider quota.

```bash
python scripts/banana3.py split front.png --provider gflow --out split --prompt "Empty city, full character, skateboard"
python scripts/banana3.py split front.png --provider api --out split --prompt "Empty city, full character, skateboard"
python scripts/banana3.py split front.png --provider vertex --size 1K --out split --prompt "Empty city, full character, skateboard"
```

Check `split/preview.jpg`. For background, character and skateboard in that order, import as shown below. Existing exports can start here. Use `--web` for a visible gflow browser. See [cutout repair](references/banana3.md#inspect-and-deliver) for occluded limbs and props.

```bash
python scripts/import_banana3.py --workdir demo --split split --roles bg mid near --legendary
python scripts/run_pipeline.py --workdir demo --stage all --auto-depth
```

## ✨ Why `holo-card-3d`?

### Standardized 3-File Output Bundle (`<workdir>/output/`)

| Deliverable | Resolution & Timing | What's Inside |
| :--- | :--- | :--- |
| **`holographic_card.html`** | Responsive · **`60 fps`** WebGL2 | Single offline file: 11+3 perspective relief mapping, live Craft Studio, and built-in GPU WebP/GIF exporter |
| **`holographic_card.webp`** | `690×960` RGBA · **`84f @ 60ms` (`~16.7 fps`, `5.04s`)** | Transparent outer corners + zero-ghosting (`dispose=1, no_blend=1`) lossless-edge animated sticker |
| **`holographic_card.gif`** | `460×640` RGB · **`84f @ 60ms` (`~16.7 fps`, `5.04s`)** | Themed studio-backdrop loop encoded with shared 256-color Median Cut + Floyd–Steinberg dithering |

### Core Engineering Highlights

- **3-Route Intent-First Pipeline (Zero-Image-Gen Ready)**:
  - **Route 1 — Keep Original Pixels**: Drop one image into `01_raw_layers/mid.*`. Native RGBA, chroma screens (`green`/`magenta`/`blue`), and uniform `solid` backgrounds matte cleanly onto procedural `bg_preset` backdrops; **complex full illustrations & photos pass through untouched (`none`)** (never blindly triggering GrabCut) so every brushstroke stays crisp beneath relief depth, frame, and top lamination.
  - **Route 2 — Hybrid**: Keep original subject pixels while swapping the backdrop or collector frame.
  - **Route 3 — AI Redraw**: Full style transfer or TCG re-illustration via image-gen tools or templates in [references/prompt-templates.md](references/prompt-templates.md).
- **Break-the-Frame (`breakout`) & Smart Framing (`mid_fit: "auto"`)**: Set `"breakout": {"enabled": true}` in `card_config.json` to make the upper subject overlap the frame edge with a subtle drop shadow, matching identically across WebGL2 HTML, WebP, GIF, and the Pack Opener.
- **Face-Protected Top Lamination (`face_box`)**: Holo patterns, glitter, Voronoi shards, and spotlight rims automatically attenuate across facial regions so eyes and skin remain clean even on full-art illustrations.
- **Asset Lint Gate, 3-Second Preview & Surgical `1+1` Polish**: `--stage preview` renders a fast 2-angle check image (`03_processed/preview_composite.png`) before full rendering; optional `label_mode` (`page_only` / `on_card` / `hidden`), pixel-exact `prop_fx` light sweep, and analytical SDF `motion_motif` particles keep compositions disciplined.

<details id="complete-craft--preset-reference">
<summary><b>Complete Craft, Frame, Backdrop &amp; Theme Pack Reference</b> (6 Materials × 5 Lighting × 6 Patterns × 8 Frames × 6 BGs × 7 Theme Packs)</summary>

- **6 Materials (`material_preset`)**: `sar_quicksand` (classic SAR holo + silk sand), `acrylic_brick` (1.85× thick crystal acrylic slab + inner bevel + front glitter), `cracked_ice` (Voronoi crystal shards), `etched_foil` (carved guilloche topographic ridges), `matte_velvet` (soft matte coat + 2.55× spot-UV hot foil), `clean_tcg` (classic rainbow foil without sand).
- **5 Lighting Rigs (`lighting_preset`)**: `gallery_neutral`, `dramatic_rim`, `golden_hour`, `moonlit_prism`, `soft_pastel`.
- **6 Holo Patterns (`holo_pattern`)**: `starburst`, `prism_grid`, `cosmos_waves`, `cracked_ice`, `diagonal_foil`, `diamond_lattice`.
- **8 Built-in SDF Collector Frames (with `frame_tint: "auto"`)**: `classic_sar_gold`, `minimal_platinum`, `cyber_hud_frame`, `full_art_glass`, `baroque_arch`, `eastern_ink`, `y2k_polaroid`, `gothic_spire`.
- **6 Pure-Procedural Backdrops (`bg_preset`, `1200×1600`)**: `celestial_nebula`, `stained_glass`, `cyber_grid`, `ink_wash`, `pastel_bokeh`, `obsidian_velvet`.
- **7 Zero-AI Theme Packs (`scripts/theme_packs.py --list`)**: `gothic_moon`, `dunhuang_mural`, `mecha_hangar`, `pixel_quest`, `candy_shop`, `royal_pet`, `toy_capsule`.
- **Analytical SDF Motion Motifs (`motion_motif`)**: `feathers_bubbles`, `cyber_stars`, `petals`, `embers`, `snowflakes`.

</details>

---

## 🛠️ Manual Installation & CLI Reference

### 1. Environment Check & Dependencies

```bash
# Pure-stdlib preflight check (detects Windows Store stubs, Python version, deps, disk & RAM)
python scripts/check_env.py
pip install -r requirements.txt
```

### 2. Install as an Agent Skill (Cross-Harness)

```bash
# Universal project skills directory (Antigravity, Codex, Gemini CLI, OpenCode, Copilot, etc.)
git clone https://github.com/deepslit/holo-card-3d.git .agents/skills/holo-card-3d

# Or tool-specific global skills directories:
git clone https://github.com/deepslit/holo-card-3d.git ~/.claude/skills/holo-card-3d   # Claude Code
git clone https://github.com/deepslit/holo-card-3d.git ~/.codex/skills/holo-card-3d    # Codex
git clone https://github.com/deepslit/holo-card-3d.git ~/.cursor/skills/holo-card-3d   # Cursor
```

> **China Mirror**: Replace `https://github.com/deepslit/holo-card-3d.git` with `https://gitee.com/deepslit/holo-card-3d.git`.

### 3. Stage-by-Stage CLI Pipeline

```bash
python scripts/check_env.py --workdir ./my_card               # 0. Preflight check
python scripts/theme_packs.py --apply gothic_moon --workdir ./my_card  # (Optional) matching theme pack
python scripts/run_pipeline.py --workdir ./my_card --stage matte       # 1. Cutout / opaque passthrough
python scripts/run_pipeline.py --workdir ./my_card --stage prepare     # 2. Align, depth, procedural BG, lint
python scripts/run_pipeline.py --workdir ./my_card --stage preview     # 3. ~3s 2-angle preview gate
python scripts/run_pipeline.py --workdir ./my_card --stage prop-grid   # 4. (Optional) 0.05 UV ruler grid
python scripts/run_pipeline.py --workdir ./my_card --stage html        # 5. Build 60fps WebGL2 HTML
python scripts/run_pipeline.py --workdir ./my_card --stage render      # 6. Render 84f WebP & GIF
python scripts/run_pipeline.py --workdir ./my_card --stage verify      # 7. Automated technical verification
python scripts/play_pack_opener.py --workdir ./my_card                 # 8. Open inside 3D booster pack!
```

---

## 📁 Repository Layout

```text
holo-card-3d/
├── SKILL.md                       # Universal cross-harness agent skill specification
├── README.md                      # Project documentation (English)
├── README.zh-CN.md                # Project documentation (简体中文)
├── requirements.txt               # Verified Python dependency ranges
├── LICENSE                        # MIT License
├── agents/openai.yaml             # Optional Codex UI metadata
├── assets/
│   ├── card_config.example.json
│   ├── palettes.json
│   ├── themes/                    # 7 ready-to-apply zero-AI Theme Packs
│   └── frames/                    # 8 built-in 1200x1600 SDF RGBA collector frames
├── docs/
│   ├── showcase/                  # PC Pack Opener screenshots for README
│   ├── pack-opener/               # Static GitHub Pages PC 3D Booster Pack Opener (<= 3 MiB)
│   └── demo_*.{gif,webp,mp4}      # Hero card & Web UI showcase captures
├── references/
│   ├── prompt-templates.md        # Route 2/3 layer generation prompts
│   └── standard-spec.md           # Optical, preset, motion, lint & QA invariants
└── scripts/
    ├── check_env.py               # Cross-platform interpreter, deps, disk & RAM preflight
    ├── run_pipeline.py            # Main pipeline orchestrator
    ├── theme_packs.py             # List & apply 7 zero-AI matching frame + backdrop packs
    ├── generate_builtin_frames.py # Procedural SDF generator for all 8 collector frames
    ├── matte_layers.py            # RGBA / chroma / solid matting & complex-art passthrough
    ├── build_prop_mask.py         # Polygon/exclusion mask builder for surgical prop_fx
    ├── prepare_assets.py          # Smart framing, 6 procedural BGs, frame tint & asset lint
    ├── build_html_card.py         # 60fps WebGL2 gallery UI, craft popover & offline GPU export
    ├── render_card.py             # Fast --preview-only & full 84-frame CPU WebP/GIF renderer
    ├── play_pack_opener.py        # Pure-stdlib local server & custom card injector for pack-opener
    └── verify_outputs.py          # Technical spec gate & visual QA checklist
```

---

## 📄 License

Released under the [MIT License](LICENSE). Contributions, custom frames, and showcase cards are warmly welcome!
