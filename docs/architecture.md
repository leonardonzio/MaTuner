# Architecture

## Overview

```
                 ┌──────────── Application (app.js) ─────────────┐
 microphone ──▶  │ Tuner ──onNoteDetected──▶ guitar mode? ─┬─▶ Guitar.update ─▶ Meter
 (getUserMedia)  │  │                                      └─▶ Notes.update  ─▶ Meter
                 │  └─analyser──(rAF loop)──▶ FrequencyBars │
                 └───────────────────────────────────────────────┘
```

`Application` owns one instance of each component and is the only place where they talk to each other. The components don't know about each other. The exception is that `Notes` and `Guitar` both hold a reference to the `Tuner` so they can use its note math (and, for `Notes`, its oscillator).

## Boot sequence

1. `index.html` loads SweetAlert2 and aubio.js from CDNs. It then loads `tuner.js`, `meter.js`, `frequency-bars.js`, `notes.js`, `guitar.js`, and finally `app.js`.
2. The last lines of `app.js` run `const app = new Application(); app.start();`.
3. The `Application` constructor:
   - reads A4 from `localStorage` (default `440`) and writes it into the `.a4 span` label;
   - creates `Tuner`, `Notes`, `Meter`, `FrequencyBars` and `Guitar`. `Tuner` only installs `getUserMedia` fallbacks at this point and touches no audio yet;
   - shows A4 as the initial note.
4. `start()`:
   - sets the `tuner.onNoteDetected` callback;
   - opens the "Welcome to Matis Tuner!" SweetAlert dialog;
   - binds the A4 label, the Auto checkbox and the Guitar/Chromatic button;
   - starts the `requestAnimationFrame` loop that draws the frequency bars;
   - calls `toggleGuitarMode()`, so the app **opens in guitar mode**.
5. When the Welcome dialog is dismissed, `tuner.init()` runs. Browsers only allow an `AudioContext` to start after a user gesture, which is the reason for the dialog.

## Audio pipeline (`tuner.js`)

```
MediaStreamSource(mic) ─▶ AnalyserNode ─▶ ScriptProcessorNode(4096, 1 in, 1 out) ─▶ destination
                              │                      │
                              ▼                      ▼
                   FFT data for the bars    "audioprocess" event → aubio.Pitch.do(buffer) → Hz
```

- `tuner.init()` creates the `AudioContext`, the analyser and the script processor. It then waits for `aubio()` (WASM loads asynchronously), creates `aubio.Pitch("default", 4096, 1, sampleRate)`, and calls `startRecord()`.
- `startRecord()` requests the microphone and connects the graph. The processor has to be connected to `destination`, or some browsers never fire `audioprocess`. Nothing is written to its output, so it is silent.
- Each `audioprocess` event (4096 samples, about 85 ms at 48 kHz) runs aubio on the buffer. When aubio returns a frequency (0 means none was found), the tuner builds a **note object** and calls `onNoteDetected(note)`:

```js
{ name: "A", value: 69, cents: 0, octave: 4, frequency: 440.0 }
// name: from noteStrings (uses "♯")   value: MIDI number
// cents: offset from the NEAREST note  frequency: raw detected Hz
```

## Routing a detection (`Application.start`)

| State | What happens |
| --- | --- |
| Guitar mode | `guitar.update(note.frequency)` compares the frequency with the **selected string**. If it returns a number, it is the cents offset (clamped to ±50) and goes to the meter. `null` means the reading was ignored. |
| Chromatic + Auto | The reading is debounced: the UI updates only when **two consecutive detections have the same note name** (`this.lastNote`). Then `update(note)` highlights the note in the strip and moves the meter. A note outside octaves 1–8 is ignored, so neither the strip nor the meter changes. |
| Chromatic + Manual | Detections are ignored. Clicking a note plays it through the oscillator instead. |

Meter angle = `cents / 50 * 45` degrees, so ±50 cents maps to the ±45° ends of the dial.

## Frequency bars

`updateFrequencyBars()` runs on every animation frame. Once `tuner.analyser` exists, it copies `getByteFrequencyData` into `this.frequencyData` and `FrequencyBars` draws the first 64 bins (the low frequencies) onto the background canvas.

## State that persists

Only A4 persists, in `localStorage["a4"]`. Everything else (mode, selected string, ✓ marks) resets when the page reloads.
