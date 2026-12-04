# MaTuner

MaTuner is a tuner that lets you tune your instruments (especially the guitar) for free right in your browser.

Since the online alternatives were bloated, paid, or incomplete, I forked https://github.com/qiuxiang/tuner to finally make all of this free and easily accessible.

The rest of the README is AI-generated, use it as a reference manual.

---

MaTuner is tuner that runs in the browser. It listens to the microphone through the Web Audio API, detects pitch with [aubio.js](https://github.com/qiuxiang/aubiojs) (WASM), and shows which note you are playing and how far off it is.
It has two modes:

- **Guitar** (default): pick one of the six strings and tune it to its target note. Once it's in tune, the app moves to the next string by itself. Only standard tuning (E2 A2 D3 G3 B3 E4) is supported so far.
- **Chromatic**: follows whatever note you play, across octaves 1–8. It can also play a reference tone.

This repository is a fork of [qiuxiang/tuner](https://github.com/qiuxiang/tuner).

## Read this first

- There is **no build step, no `package.json`, no bundler, no tests and no linter**. The app is the set of static files in `app/`.
- Scripts are plain globals loaded by `<script>` tags. **Load order matters.**
- The microphone only works on `localhost` or HTTPS, never on `file://`.
- The two libraries come from CDNs, so you need network access.

## Contents

| Doc | What's in it |
| --- | --- |
| [architecture.md](architecture.md) | Boot sequence, audio pipeline, how a detected pitch reaches the screen |
| [files.md](files.md) | Reference for every file in `app/`: components, methods, DOM it owns |
| [pitch-and-notes.md](pitch-and-notes.md) | Note numbering, frequency and cents math, the A4 reference |
| [guitar-mode.md](guitar-mode.md) | How guitar tuning works and how to add tunings |
| [development.md](development.md) | Running locally, code conventions, dependencies, testing in a browser, workflow |
| [known-issues.md](known-issues.md) | Quirks and limitations to know before changing related code |
