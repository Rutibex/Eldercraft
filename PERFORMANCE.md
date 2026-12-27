# GP02 — Smooth traversal update

The source is the authenticated GP01 public release. This is a performance-only patch: no settings reset, terrain seed change, authored content removal, or draw-distance reduction. Existing GP01 manual saves, named snapshots and portable exports load unchanged; GP02 also reads its compact recovery snapshots. Manual saves and exported JSON remain self-contained.

## Causes measured
1. Existing periodic quest and other recovery checkpoints serialized about 16.7 MB of static world data on the main thread, even if only a visited-tile flag changed. Normal recovery now caches the fixed generated graph and writes a small mutable envelope plus a graph reference in a transactional IndexedDB record. The graph is written only when changed; old full recovery strings are still read.
2. Optional wildlife placement, botanical presentation and streamed utility fixtures could trigger synchronous native terrain generation. Base-only and plant-only terrain worker jobs now prepare exact immutable chunks/plant records. Optional placement waits for authoritative data; unknown terrain is never treated as safe. The player, collision, edits, gameplay clocks and spawn caps retain their rules.
3. City machinery geometry was rebuilt as one large nearby mesh when any fixture or circuit changed. Device graphics now retain smaller per-chunk meshes, including neighboring visual dependencies, and fixture admission is budgeted per frame.
4. Lighting brick preparation now counts against the upload time budget. Idle NPC pose rebuilds are less frequent and equipped model updates respect a frame-time limit; moving positions and close motion state are preserved. Unchanged object bounds no longer rebuild the same detailed furniture geometry.

## Comparative Chromium measurements
Same GP01 saved seed 824719, default Balanced quality, 64m draw distance, 960x540. Headless Chromium uses software GPU rendering; these measurements concern CPU frame work and individual checkpoints, not the player's GPU or expected FPS. Captures are short real-time samples, not matched-frame replay. Workload, streaming and process scheduling vary. The last comparison preceded a small follow-up to make deferred wildlife/plant jobs fairer.

| Test | GP01 | GP02 comparison |
|---|---:|---:|
| Repeated recovery checkpoint mean | 413.7 ms | 10.9 ms |
| Repeated recovery worst checkpoint | 460.1 ms | 13.9 ms |
| City idle worst frame CPU | 539.8 ms | 156.0 ms |
| City walk mean frame CPU | 50.6 ms | 26.1 ms |
| Wilderness walk p95 frame CPU | 111.5 ms | 67.0 ms |
| Wilderness walk worst frame CPU | 1125.2 ms | 135.7 ms |

The first measured compact recovery body was roughly 147 KB while the old full envelope was about 16.7 MB. The fixed graph is still preserved. In a repeated save test, checkpoint time fell by around 97%. GPU-bound FPS did not improve uniformly under software rendering; actual Windows/device performance should be playtested.

Validation includes real browser startup from the old manual save, full original population and location counts (2,372 census residents, 2,307 baked POIs), soundtrack, named/manual/recovery format compatibility, exact native base and botanical worker parity, lighting and ecology regressions, and live recovery reconstruction. No assets or music were pruned. The original GP01 archive is retained separately.

## Player notes
If frame pacing is still poor on a particular machine, check Options → Graphics (Economy preset or adaptive quality) and send reproducible location/seed details. Different GPU/drivers, busy tabs and browser extensions can also affect display timing. Export a save before clearing browser data.
