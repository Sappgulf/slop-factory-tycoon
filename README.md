# Slop Factory Tycoon

> **An unhinged, cursed Retro-Web OS tycoon where you scale an AI-slop empire until the Dead Internet hits `99.99%` and your own bots start selling each other `$997` PDF courses.**

## Highlights
- **8 Mutating OS Eras (`0% → 99.99%`):** Win95 teal → Win98 → Bliss-parody XP → Adware Hell → Bloomberg-98 → Corrupt OS → CRT Mirror → Dead Internet Singularity.
- **Draggable & Resizable `.EXE` Windows** on desktop / **Pocket-PC taskbar shell** on mobile:
  - `NOTEPAD_POST.TXT` — main `GENERATE SLOP` core (`Spacebar` supported!), combos, modes, Compute/Heat/Coherence meters
  - `FACTORY_CAM.EXE` — playable dispatch desk with four real buffers: Ingest → Generate → Moderate → Ship. Move the spare crew to a bottleneck to ship more freight.
  - `SLOP_FORUMS.EXE` — delayed bot-on-bot reply chains, `AMPLIFY`/`RATIO`/`FACT`/`PIN`, `REAL HUMAN DETECTED!` raids, Era 6 fourth-wall roasts
  - `DOWNLOAD_BOTS.EXE` — 5 eras of bots & Compute infrastructure (`1x`/`10x`/`MAX`)
  - `PIPELINE_AMP.DLL` — Ingest / Winamp Flavor Equalizer / Amplifiers / Outlets + rotating Discourse Weather
  - `TASK_MGR.EXE` — 5 rival factions, contested Feed/Sponsors/Compute leases, and Era 5 Bot Mutiny
  - `NOTHING.EXE` — glowing ECG oscilloscope, prediction market, Controlled Panic button, Chud Oracle streak
  - `NETSCAPE_GRAVEYARD.HTML` — acquire 8 dead platforms (*Gut* vs *Enshittify*)
  - `ENCARTA_SLOP.CHM`, `AIM_SLOP.EXE`, `MRR_PAINT.BMP`, `STATS_WRAPPED.EXE`, `CAP_TABLE.XLS`
- **Replayability:** 5 Founder Classes, 5 Alternate Timelines (with custom skins & seeded runs), **24 Balatro-style foil Relic Drafts**, 4-branch prestige perk tree, **40 achievements**, **3 endings**, and copyable **Slop Wrapped** share card.
- **Extra Chaos:** *Sloppy* the sweating goblin-paperclip mascot (desktop + mobile mini bar), marching taskbar protest bots, Era 3+ Adware spam popups, playable `SUBWAY_FOCUS.EXE` 3-lane runner, `VC_PITCH_BINGO.EXE`, BSOD Shadowban Apology QTE, Spot the Human Captcha, procedural Web Audio + optional Ambient CRT hum, and haptic mobile bursts.
- **Hotkeys:** `Space` Post Slop · `1`–`4` Content Mode · `O` Overclock · `T` Tile Windows · `M` Mute.

## Factory Shift
Select **Play Factory Shift** on boot or in the Start menu, or open `/#factory-shift` directly.
This is a five-minute factory run, separate from your Career and Cursed Shift saves.
Move actual batches through press, pack, and dispatch. Route power to the stage you need,
watch batch freshness and quality, and compare your delivery receipt to the rival.

## Run the floor
1. Boot and open **Shift memo** in Notepad. Pick discounted bots, faster belts, or stronger manual posts. Each era adds one permanent decision for the current run.
2. Open **Factory Cam** (on phones: **SLOP → FACTORY_CAM.EXE**). Watch where crates pile up. Boost that station, or split the crew evenly to avoid creating the next bottleneck.
3. Compare a relic's live forecast before installing it. At Era 3, the Market opens one temporary rival lease at a time.
4. Check **Exits** to plan a run around booked revenue, real readers, or machine shipments. Existing saves keep their original exit gates; new founders use the new targets.

Open **Ops** for rush contracts, construction, and maintenance. Contracts count reviewed lots leaving the dock, not clicks or backlogged crates. Watch press stress under high Heat: throwing extra power at an overloaded floor can blow the press. After a missed contract, settle with the burned client or back its rival. Their history changes future lease fees.

Use **New Run / Class → Cursed Shift of the Day** for a 3-minute run with a UTC replay code, one socket, and no investors. It's saved separately. Endings hand the next normal founder a board seat, loyal readers, or a free wrapper, each with a corresponding obligation or penalty.

**Feed → Meme Press** turns a post into a piece of internet debris. Receipts create human-sourced cargo, Bot Loop adds machine cargo, and Deep Fry skips review for Slop and Heat. Follow the trend for one extra lot. Printed memes stick around in your folder and can be downloaded as PNGs.

Autosave keeps a previous working checkpoint alongside the active save. **Settings & Save** can export a portable copy.

## Local Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build         # Standard Vite bundle -> dist/
npm run build:single  # Standalone portable HTML -> dist-single/index.html
```

### Browser regressions

Install the test browsers with `npx playwright install chromium webkit`. Start a local copy with
`npm run dev -- --host 127.0.0.1 --port 9084`, then run `npm run test:browser` `npm run test:daily`, and `npm run test:memes`.
Override the target with `SLOP_URL`, or set `SLOP_SCREENSHOTS` to record screenshots.
Tests use disposable browsers and do not touch your own saves.
