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

## Phase 3

- Study uses the same executor as the puzzle harness. It saves one draft per language in local storage and currently uses a plain text editor.
- Execution creates a worker in a sandboxed frame with an opaque origin. The JavaScript frame blocks network connections. The Python frame permits only the pinned Pyodide distribution path for runtime assets. The worker loads on demand, and the startup deadline is separate from the 2.8-second execution budget shared by a submission's tests.
- The lab report shows expected and actual values for visible tests. Sealed tests report their outcome without displaying their inputs or expected values. All case data is shipped to the browser.

## Phase 4

- Room coordinates use percentage positions over an original SVG scene. The object list mirrors the visual hotspots so rooms remain usable with a keyboard, screen reader, or narrow viewport.
- The dossier uses the browser's modal dialog for focus trapping and Escape. The Notebook derives its learned concepts from completed puzzles and saves the player's notes separately.

## Phase 5

- The game and Study share a lazy-loaded, locally served Monaco editor with a plain text option. The build copies Monaco's supplied browser distribution into an ignored public directory.
- Every puzzle uses its case JSON for prompts, answers, hints, and feedback. Fill and ordering puzzles support drag and drop and equivalent button controls.

## Phase 6

- The first two files are playable. Each has a lesson briefing, three rooms, a separate accusation, and a calling card for every room. The master lock opens the next room, and the final accusation requires the evidence from all three cards.
- Calling cards have a supplied function signature and ask beginners to rearrange words using text operations. Case 4 introduces functions formally.
- New Investigation opens Case 1 without deleting progress. Cases 3–7 are marked as drafts in the case list.

## Phase 7

- The Case Board derives relationships from evidence links in JSON. Players can drag pins or move them with arrow keys. Their placements are local saves.
- A Daily Case depends on the browser's local calendar date. Cold Cases are remixed room challenges, and spaced review starts two days after the first successful exercise on a concept with a three-day interval between reviews.
- Replaying a solved room leaves its investigation score and evidence intact. The optional timer records the shortest successful master-lock attempt, including replay attempts.

## Phase 8

- Added a skip link, explicit modal focus and restoration, route loading and recovery, door and dossier animations, and gentle incorrect-answer feedback. The operating system or the player's setting can reduce motion.
- Checked 13 defined foreground/background pairs on the title, controls, paper, feedback, and editors. They ranged from 6.46:1 to 15.80:1 against the [WCAG 2.2 minimum contrast criteria](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Browser interaction and assistive-technology testing are still pending.
- The case engine supports choosing an authored ending after the accusation. The finale remains a draft and has no playable ending yet.

## Phase 9

- The README covers local setup, gameplay, screenshot capture, and Vercel deployment. The contributor guide explains room progression, JSON puzzle formats, and content checks.
- Browser route and asset checks returned HTTP 200, and CPython confirmed 40 reference outputs from the two authored cases. Browser end-to-end completion and the worker deadline still need verification on a browser that can start and load Pyodide.

## Browser verification follow-up

- Added a Playwright playthrough for The Missing Ledger and timeout/recovery scenarios for both Study languages. Study distinguishes runtime startup from active code execution, so the deadline can be checked after execution begins.
- Kept the pinned CDN as the default runtime and added `PYODIDE_DIST` for serving the same release from the application. The build checks the required files, and CORS is exposed only for that public runtime path.
- Verified in Chromium that the first room enforces clue dependencies, restores focus after closing the dossier, and retains evidence after a reload. The JavaScript timeout check measured visible feedback within three seconds of active execution and confirmed that a subsequent run worked. The Python scenarios reached the runner, but this workspace denied the CDN request. Local asset staging and header configuration passed with fixture files.

## Local Pyodide verification

- The supplied Pyodide 0.27.7 distribution in `pyodide/` is excluded from source control and project lint and type checks. The app serves copies of the core files when `PYODIDE_DIST` identifies that distribution.
- A cold Python briefing exceeded the 25-second startup allowance despite all runtime files loading. Python now has up to 60 seconds to initialize. Learner code has a separate 2.8-second execution deadline.
- All four Chromium tests passed with the local distribution. The Missing Ledger playthrough covered all three rooms, the final accusation, and resume after reload. The Study tests verified the timeout and a successful follow-up run in both Python and JavaScript.

## Title screen animation

- The London scene uses two independently timed layers of falling rain and a slower layer of droplets that slide down the glass. Fog, gaslight, and puddle rings animate with CSS. Reduced-motion settings keep the water on the pane still and hide the falling streaks.

## Evidence board and interface polish

- The evidence board pairs a hand-drawn London schematic with pinned exhibits and red threads. Hover or focus traces the links already discovered by the player. The layout takes inspiration from pinned maps and paper evidence in Pinterest image previews. [Map and red thread](https://www.pinterest.com/pin/227924431134418126/) · [Evidence tags and focused lighting](https://www.pinterest.com/pin/295267319337755873/)
- Manrope is used for navigation and labels, while Playfair Display and IM Fell carry titles and story text. The game marks ready, locked, and solved objects in the room scene, and the evidence board can be opened from the title menu.

## Cases 3 and 4

- The Clockmaker’s Cipher establishes the timing of the relief coach’s departure. The Forger’s Workshop separates the person who copied the warrant from the official who signed it. Both continue the forged-seal thread from The Locked Study.
- Case Files still lets a learner open any published case. When an accusation closes an investigation, its last room links to the next published case in number order. Each case supplies the evidence needed for its own accusation so a learner can revisit a topic independently.
- New room illustrations use the data-driven scene field. The campaign browser tests solve each room and exercise its Python solutions, cards, and bonus blackboard with an empty save.

## Cases 5 and 6

- The archive uses lists of payment records and dictionary lookups to investigate the relief accounts. The Limehouse case follows a genuine software error, a falsified attribution, and a signed revision.
- The Limehouse briefing includes an intentional NameError for learners to fix. Its challenges treat empty and missing authors as unidentified so the player can distinguish a gap in the evidence from a known attribution.
- The scene art also appears in the new lesson briefings. Each lesson’s explanation and runnable examples stay in the case JSON.

## Campaign finale

- Tower Hill gives both endings the same prerequisites. The player verifies exhibit IDs, writes a caption formatter, then assembles a checked docket. The accusation establishes what the papers support, and the ending records the player’s decision in their save.
- Closing the finale requires a valid ending choice. The save retains the first choice and shows it when the final dossier reopens. The browser check takes both paths from a saved copy of the same completed accusation.
- Cases 3–7 each add a Cold Case and a spaced-review question. The atlas marks the seven case districts. The dated Daily Case pool retains its existing rotation.
- Room and dossier grid tracks can shrink to the device width. A 390 px regression check covers the illustrated briefing and the first deduction at Tower Hill.

## Interface redesign

- The title screen uses a large illustrated film still beside the title and three task tiles. The cinematic crop, restrained frame, and clear type hierarchy take inspiration from Pinterest’s editorial design guides. All scene art is original SVG. [Cinematic framing](https://guide.pinterest.com/design/frame-film-reel-frame/) · [Poster typography](https://guide.pinterest.com/design/new-creative-deformation/)
- Instrument Serif is used for display type, Geist for controls, and JetBrains Mono for evidence labels and code. Geist is served locally. The other theme fonts have system fallbacks.
- The home tiles, Case Files, and Case Board use a local adaptation of React Bits’ Spotlight Card built on shadcn/ui’s Card slots. Pointer lighting runs on mouse movement and respects the system and in-game reduced-motion preferences. [React Bits Spotlight Card](https://reactbits.dev/components/spotlight-card) · [shadcn/ui Card](https://ui.shadcn.com/docs/components/card)
- Case Files gives the active investigation priority and provides filters for open work and closed cases. The map and exhibit index have separate views on narrow screens. Room objects share their highlight with the corresponding illustrated marker, including when an investigator reaches it with the keyboard.

## Landing page restoration

- Restored the full-window London street, animated title, and brass menu from the campaign release. The original landing colors and fonts apply only to that screen. Shared controls on the records, room, and Study screens keep their redesign styles.
