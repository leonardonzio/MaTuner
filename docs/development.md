# Development

## Running locally

```sh
python -m http.server -d app 8000   # open http://localhost:8000
```

- The microphone needs a secure context, so use `localhost` or HTTPS. `file://` won't work.
- To test on a phone, serve the app over HTTPS (for example with a tunnel or a self-signed certificate) or deploy it. A plain-HTTP LAN IP won't get microphone access.
- The page loads its libraries from `cdn.jsdelivr.net`, so you need network access.

## Dependencies

Both libraries load from CDNs in `index.html` and expose globals:

| Library | Global | Used for |
| --- | --- | --- |
| `sweetalert2@9` | `swal` | Welcome dialog (provides the user gesture that unlocks audio), A4 input |
| `aubiojs@0.1.1` | `aubio()` → Promise of the module | `new aubio.Pitch("default", 4096, 1, sampleRate)`, `pitch.do(Float32Array)` → Hz |

The versions are pinned in `index.html`. Upgrading either one may change its API.

## Code conventions

Match the existing style. Simple, dependency-free JS is a goal of the project.

- Use ES5-style constructors: `const X = function (selector, deps) {}` plus `X.prototype.m = function () {}`. No classes, no modules, no build step.
- Each component is a global and takes the CSS selector of its root element.
- `Application` (`app.js`) is the only place that wires components together.
- DOM references start with `$` (`this.$root`, `$note`).
- Callbacks use `const self = this;`. A few newer handlers use arrow functions.
- Formatting is Prettier-like: 2 spaces, double quotes, semicolons, trailing commas in multiline literals.
- Show and hide elements with the `hidden` attribute, not `style.display`.
- Get frequencies from `tuner.getStandardFrequency(midi)`, never hard-coded Hz values, so A4 is respected.
- If you add a file, add its `<script>` tag before `app.js`.

## Testing

There are no automated tests in the repo. Check changes in a real browser.

1. **By hand:** serve `app/` and test with a real instrument. Chrome and Safari/iOS behave differently around `AudioContext` and `getUserMedia`, so test both if you can. iPhone is a target platform.
2. **Scripted (no instrument):** drive the page with Playwright and a fake microphone. This is how guitar mode was verified, using Brave at `/usr/bin/brave`. Install `playwright-core` outside the repo, for example in a temp directory:

```js
const { chromium, devices } = require("playwright-core");
const browser = await chromium.launch({
  executablePath: "/usr/bin/brave",
  headless: true,
  args: ["--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const context = await browser.newContext({ permissions: ["microphone"] }); // or { ...devices["iPhone 13"] }
await context.addInitScript(() => {
  // fake mic: a sawtooth oscillator (guitar-like harmonics) with controllable pitch
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  const dest = ctx.createMediaStreamDestination();
  osc.connect(dest);
  osc.start();
  window.__setFreq = (hz) => { ctx.resume(); osc.frequency.value = hz; };
  navigator.mediaDevices.getUserMedia = async () => { await ctx.resume(); return dest.stream; };
});
const page = await context.newPage();
await page.goto("http://localhost:8000/");
await page.click(".swal2-confirm");                  // welcome dialog → starts audio
await page.evaluate(() => __setFreq(82.41 * 2 ** (-40 / 1200)));
await page.waitForTimeout(1300);                    // ~15 detections
// expect .guitar-status to contain "Too low"
```

Useful selectors: `.guitar-string` (with `.selected` and `.tuned`), `.guitar-status`, `.guitar-toggle`, `.meter-pointer` (read `style.transform`), `.note.active`, and `.a4 span` → `.swal2-input` + `.swal2-confirm`. The global `app` is reachable from `page.evaluate`.

Guitar mode moves to the next string about 1 s after a string is tuned. A test that checks one string at a time should turn that off right after the welcome dialog, with `page.evaluate(() => { app.guitar.autoSkipDelay = 1e9; })`.

Check layouts on short screens too, such as `devices["iPhone SE"]`. The page itself can't scroll. Only the guitar string list can, when it doesn't fit.

## Workflow

- `master` is the main branch. Feature work happens on branches (for example `guitar`).
- The upstream project deploys `app/` to GitHub Pages (`https://qiuxiang.github.io/tuner/app/`).
