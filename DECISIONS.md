# Decisions

## Phase 1

- The title screen uses an original SVG of a London street viewed through rain. Gradients, grain, and oversized type carry the visual style without a raster download.
- Sound is opt-in and remains silent until a trusted click or key press, even when the browser has a saved sound preference. The audio manager currently synthesizes and plays rain, clock ticks, paper, and lock sounds with Web Audio. The npm registry is blocked and Howler is absent from the local package cache.
- The requested display, print, case-note, and code fonts use a browser stylesheet with system font fallbacks. The title screen does not need network access to render.
- The theme honors the system's reduced-motion setting. Players can also request reduced motion and a plain, wider-spaced reading font in Settings.
- The Case Files and Study routes are landing pages until their gameplay systems are in place.
- The workspace's `.git` directory rejects staging writes. Phase commits are recorded in the workspace's separate `.phase-history` Git directory. Inspect them with `git --git-dir=.phase-history --work-tree=. log --oneline`.

## Phase 2

- JSON case files can be drafts or playable investigations. A playable case must supply complete rooms and a separate accusation puzzle. Drafts appear as pending in Case Files.
- The validator and game share their progression rules. To check reachability, the validator repeatedly awards clues from newly eligible puzzles and verifies that every room and puzzle can be reached.
- Unlocks, Insight, XP, and notes persist behind the browser storage adapter. Scoring happens once per puzzle, and incorrect submissions leave collected clues in place.
