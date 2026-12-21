# Moriarty the Patriot

*Every lock is a lesson. Every lesson is a clue.*

Investigate impossible crimes in Victorian London, follow the evidence, and learn to program by opening locks with Python. Seven investigations take you from **The Missing Ledger** to **Moriarty’s Loop**. Each has three rooms, a runnable briefing, calling cards, and a final accusation. At Tower Hill, complete a three-stage docket challenge and decide whether to arrest Moriarty or send the evidence to press.

## Run locally

Use Node.js 22.18 or later and npm. A local Python installation is optional because the game runs Python in the browser.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Choose **New Investigation** to start at the counting house. **Study** is a separate Python and JavaScript workspace. Case progress, editor drafts, preferences, and evidence pins are stored in your browser. Sound starts muted.

```sh
npm run validate:content
npm run lint
npm test
npm run build
npm start
```

The build serves Monaco from local assets in the generated `public/editor` directory. The first Python run downloads the pinned Pyodide runtime. Subsequent runs can use the browser cache. The application has no account or database requirement. [Pyodide worker documentation](https://pyodide.org/en/0.27.7/usage/webworker.html)

### Serve Python from your own deployment

Extract the Pyodide 0.27.7 core release, then set `PYODIDE_DIST` to the directory containing `pyodide.js` before running `npm run dev` or `npm run build`. On PowerShell, use `$env:PYODIDE_DIST = 'C:\path\to\pyodide'`. The asset script checks and copies the five runtime files. The browser then loads Python from the app itself, so the first run works on networks where the CDN is blocked. [Pyodide deployment guide](https://pyodide.org/en/0.27.7/usage/downloading-and-deploying.html)

### Run the browser checks

```sh
npx playwright install chromium
npm run test:e2e
```

The suite builds and starts the app, plays through The Missing Ledger and Cases 3–7, and checks that both endings persist and that Study recovers after an infinite loop in either language. The Python tests need access to the CDN or a local Pyodide distribution. Run `npm run test:e2e -- --grep @campaign` for the later cases, `--grep @javascript` for the JavaScript check, or `--grep @paper` to verify the first room's clues without Python.

## Add a case

Create a JSON file in [content/cases](content/cases) with a unique case ID and case number. Use [The Missing Ledger](content/cases/missing-ledger.json) as a reference for a playable investigation or [Moriarty’s Loop](content/cases/moriartys-loop.json) for a case with multiple endings. Run the validator whenever you add a room or a clue dependency. See [CONTRIBUTING](CONTRIBUTING.md) for the fields, puzzle formats, and progression rules.

## Capture screenshots

1. Build and start the game, then open it in a fresh browser profile so previous clues and settings do not appear.
2. Capture the title screen at **1440 × 900** after the title reveal. Capture a mobile view at **390 × 844**, with the action buttons visible.
3. Open **The Missing Ledger**. Capture its first room, an examined dossier, and a lab report after a completed code check. Use the same viewport for the three desktop frames.
4. Capture the Case Board after collecting at least two linked clues. Keep the final accusation, hidden tests, and decoded letters out of public screenshots.

Use the browser’s screenshot command and save original PNGs with descriptive names such as `title-desktop.png` and `ledger-lab-report.png`. Add concise alt text wherever a screenshot is published.

## Deploy to Vercel

1. Push the project and `package-lock.json` to a Git repository. Import its branch into a new Vercel project and choose the Next.js preset with the project root at this directory. [Vercel Git deployment](https://vercel.com/docs/git)
2. Select Node.js **22.x** or a newer supported version that satisfies `package.json`. Use `npm run build` so Monaco's browser assets are prepared during deployment. No application environment variables are required. [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
3. Open the preview deployment and verify it can serve the script at `/editor/vs/loader.js` and run the Python example in Study before promoting the deployment. [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)

For the phase history in this workspace, use `git --git-dir=.phase-history --work-tree=. log --oneline`. [DECISIONS](DECISIONS.md) records the build choices and environment limitations.
