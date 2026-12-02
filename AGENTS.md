# AGENTS.md

A tuner that runs in the browser, using the Web Audio API and aubio.js (WASM) for pitch detection. It has a guitar mode and a chromatic mode.
This repository is a fork of `https://github.com/qiuxiang/tuner`.

The full documentation is in [`docs/`](docs/README.md). Read the relevant page before you change anything.

## Essentials

- The app is plain static files in `app/`. There is **no build step, no `package.json`, no tests and no linter**.
- Run it with `python -m http.server -d app 8000`. The microphone needs `localhost` or HTTPS, and the CDN libraries need network access.
- Scripts are globals loaded in order by `index.html`. A new file goes **before `app.js`**.
- Get frequencies from `tuner.getStandardFrequency(midi)` so the A4 setting is respected.
- Use simple ES5-style constructors and match the existing style. Simplicity is a project goal.
- Check changes in a real browser (desktop and iPhone are both targets).

## Where to look

| Topic | Doc |
| --- | --- |
| Boot sequence, audio pipeline, how a detection is routed | [docs/architecture.md](docs/architecture.md) |
| What each file and component does, the DOM each one owns | [docs/files.md](docs/files.md) |
| MIDI numbering, frequency/cents formulas, A4 | [docs/pitch-and-notes.md](docs/pitch-and-notes.md) |
| Guitar mode logic, adding tunings, layout | [docs/guitar-mode.md](docs/guitar-mode.md) |
| Running, conventions, dependencies, scripted browser testing (Brave + Playwright), workflow | [docs/development.md](docs/development.md) |
| Quirks, leaks and limitations | [docs/known-issues.md](docs/known-issues.md) |

Keep `docs/` up to date when behavior changes.
