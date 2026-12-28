# Maxxia: The Malicite Empire
**Public Demo — LV09** · Created by Michael Robinson, Witches Mirror Games.

**[Play Maxxia in your browser](https://rutibex.github.io/Eldercraft/)** · Free desktop-browser demo, no installation.

**[Join the Maxxia Discord](https://discord.gg/c6QQsGUF3d)** for community, feedback, and development updates.

An open-world fantasy RPG set in the twelve provinces of the Malicite Empire. Explore a seeded voxel world, delve into the Underworld, join guilds, uncover original stories, learn magic, grow crops, craft equipment, and construct a home. The demo has a 34-track original MIDI score.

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
