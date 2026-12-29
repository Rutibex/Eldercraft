# Maxxia: The Malicite Empire
**Public Demo — RH07A** · Created by Michael Robinson, Witches Mirror Games.

**[Play Maxxia in your browser](https://rutibex.github.io/Eldercraft/)** · Free desktop-browser demo, no installation.

**[Join the Maxxia Discord](https://discord.gg/c6QQsGUF3d)** for community, feedback, and development updates.

An open-world fantasy RPG set in the twelve provinces of the Malicite Empire. Explore a seeded voxel world, delve into the Underworld, join guilds, uncover original stories, learn magic, grow crops, craft equipment, and construct a home. The demo has a 34-track original MIDI score.

## RH07A — Perspective and ancestral spellbook

Arrows and other world-space combat effects now follow the camera actually used to render the game. Racial and Planar Heritage daily powers are regular selectable spellbook entries with ready/cooldown labels and native hotbar assignment. No separate P menu. See [RH07A notes](RH07A_FIX.md).

## RH07 — The Peoples of Maxxia

60 playable peoples, 72 Planar Heritages, variable anatomy and equipment, natural flight, climbing and digging, daily powers, a shared real 3D weapon and character presentation with F4 perspective toggle, and an anatomy proving ground in Developer tools. Racial and Planar Heritage powers appear at the bottom of the spellbook. See [RH07 controls and implementation](RH07_PEOPLES_OF_MAXXIA.md) and the [complete catalogue](RH07_CATALOGUE.md).

## AC09D — Vehicle integrity and safe capsule deployment

Only houses displace terrain, never below their foundation. Vehicles unfold into existing geometry, float on undisturbed water and suffer persistent collision and combat damage. Wrecks retain cargo and can be repaired. See [AC09D notes](AC09D_VEHICLE_INTEGRITY.md).

## AC09C — Chase camera and mouse flight

All capsule vehicles use external third-person chase cameras; flying vehicles climb or dive toward mouse aim. See [AC09C notes](AC09C_CHASE_CAMERA.md).

## AC09B — Vehicle controls

E/Enter reliably dismount, even at the legacy arena counters. Steer with mouse look or A/D. See [AC09B notes](AC09B_VEHICLE_CONTROLS.md).

## AC09 — The Aether Corporation

Native dome dealerships in every capital and regional town, monumental Aeriehold headquarters, paid local capsule dealers and a joinable ten-rank faction with contracts. Existing worlds retain their street plans; new Normal worlds receive the showrooms. See [AC09 instructions](AC09_AETHER_CORPORATION_SHOWROOMS.md).

## AC08B — Proving ground hotfix

Legacy-world capsule issuing and developer grants work correctly; normal Options contains settings only. See [AC08B notes](AC08B_FIX.md).

## AC08 — Aether Corporation

62 reusable vehicle and house capsules with native cargo, Jolt driving, sailing and flight, excavation, portable voxel homes and Worldfold seed travel. The optional developer showroom includes a full proving ground and all 62 designs. See [Aether Corporation instructions](AC08_AETHER_CORPORATION.md).

## PH07B — No More Cardboard Cabbages

Dense piles now retain model-derived 3D geometry instead of grey fallback sprites. Field tools swing as improvised weapons when aimed off blocks, and inventory drops release into free air. See [PH07B notes](PH07B_RENDERING_AND_TOOLS.md).

## PH07 — Living Possessions

Grab and sling objects with momentum, drag field tools and construction materials into the physical world, and test a hundred rolling cabbages in the developer workshop. See [PH07 controls and inventory audit](PH07_LIVING_POSSESSIONS.md).

## PH06 — The Physical World

Nearby objects now collide, tumble, roll, float, sleep and wake with Jolt Physics. Articulated combatant ragdolls retain their loot; terrain modifications invalidate local physical collision surfaces. Options → Developer tools → Physical world / stress workshop offers Low, Balanced, High and legacy detail. The independent [physics workshop](PH_Physics_Workshop.html) supports 1,000-object solver demonstrations. See [PHYSICS.md](PHYSICS.md) for controls, technical scope and test results.

## LV09 — Constellation Atlas

655 connected stars in 65 legible perk districts. No passive skill increases or skill/level gates. Current LV08 allocations refund on first load. See [PERKS.md](PERKS.md) for every native perk, [PERK_RESEARCH.md](PERK_RESEARCH.md) for the Skyrim/New Vegas comparison and [LEVELING.md](LEVELING.md) for migration and testing.

## LV08 — Classes and advancement foundation
Choose one of eight attribute origins or create a custom class. Practice 49 skills, sleep to advance after 10 Major/Minor improvements, and spend 2–6 passive points per level in the connected constellation. Six languages offer new ways to approach creatures. [Read the progression guide](LEVELING.md).

## GP02 — Smooth traversal update
This release avoids rebuilding the entire generated world on automatic recovery saves. Optional terrain probes, wildlife and botanical generation share bounded worker jobs, while fixed machine geometry is cached in smaller cells. Existing characters, named saves, exported JSON, the Discord link, soundtrack, draw distance, and all authored content are retained. See [PERFORMANCE.md](PERFORMANCE.md).

## Play
Open the published GitHub Pages URL in a desktop browser with WebGL 2 and Web Audio support. No account, installation, Python server, or multiplayer service is needed. Choose New game → The Malicite Empire → name and class → Enter Maxxia. The first preparation can take a little while. Click the game to hold the mouse.

- WASD move · Shift sprint · Space jump · Ctrl crouch · E interact
- F ready/sheathe · R select spell · LMB/RMB main/off hand · B guard
- 1–9 or mouse wheel: belt. Slot 9 starts with torches.
- Tab/I inventory and character · V/M maps · J journal · H beginner hints
- Escape pause · F1 help · F9/F11 quick save/load
- Adjust sound and music separately in Options.

## Saves
This static edition stores complete world snapshots locally in your browser using IndexedDB. It never needs the old SQLite/localhost API; there is no account or shared online world. Continue opens the latest manual save (or recovery if there is no manual save); Pause → Load / manage saves → Named saves creates separate snapshots.

**Keep backups:** Pause → Load / manage saves → Export save file. Browser storage belongs to this website and browser profile; clearing it, using private browsing, switching device, or changing the site address can remove or hide saves. To move a world from a previous localhost build, export it there, then Import save file at the published site and save again after loading. Keep the old installation and SQLite archive until you have verified the import.

## Host or develop
See [DEPLOY.md](DEPLOY.md) for a Windows/GitHub Desktop walkthrough. The website is prebuilt and all required resources are included. No npm install, server API, GitHub Actions configuration, or soundfont download is necessary. For optional offline local testing, run Start Maxxia.bat with Python 3 installed.

This is an early demo. Developer controls remain opt-in in Options for testing; standalone obsolete prototype laboratories, authoring inputs, tests and historical reports are not part of the website. The full history and authoring source are archived separately. See [CREDITS.md](CREDITS.md) for third-party notices.
