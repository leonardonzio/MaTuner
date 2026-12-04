# File reference

Everything lives in `app/`. Each JS file defines one global constructor. All files use the same pattern: `const X = function (selector, ...) {}` plus `X.prototype.method = ...`.

## `index.html`

Static markup and the script tags.

| Element | Owner |
| --- | --- |
| `canvas.frequency-bars` | `FrequencyBars` |
| `.logo-bg` (blurred background logo, CSS only) | `style.css` |
| `.meter` (`.meter-dot`, `.meter-pointer`; the tick marks are added by JS) | `Meter` |
| `.notes` (`.notes-list`, `.frequency`) | `Notes` |
| `.guitar` (`.guitar-status`, `.guitar-strings`), starts `hidden` | `Guitar` |
| `.a4 span` (A4 value, clickable) | `Application` |
| `button.guitar-toggle` | `Application` |
| `label.auto` with checkbox | `Application` → `Notes.toggleAutoMode` |

Script order: SweetAlert2 → aubio → `tuner.js` → `meter.js` → `frequency-bars.js` → `notes.js` → `guitar.js` → `app.js`. **A new component file must go before `app.js`.**

## `tuner.js`: `Tuner(a4)`

Audio input, pitch detection, note math and the reference oscillator. It has no DOM of its own.

| Member | Purpose |
| --- | --- |
| `middleA` | A4 reference in Hz (set from `Application`) |
| `semitone` | `69`, the MIDI number of A4 |
| `bufferSize` | `4096` samples per analysis |
| `noteStrings` | `["C","C♯",…,"B"]` (Unicode `♯`) |
| `initGetUserMedia()` | Fallbacks for old `webkit`/`moz` `getUserMedia` and `webkitAudioContext` |
| `init()` | Creates the AudioContext, analyser and processor, loads aubio, then calls `startRecord()` |
| `startRecord()` | Requests the mic, connects the graph, fires `onNoteDetected` |
| `onNoteDetected` | Callback set by `Application`; receives the note object |
| `getNote(hz)` | Nearest MIDI number |
| `getStandardFrequency(midi)` | Exact frequency of a note for the current A4 |
| `getCents(hz, midi)` | Cents offset from that note (`Math.round`) |
| `play(hz)` / `stopOscillator()` | One shared sine `OscillatorNode` (chromatic manual mode) |

See [pitch-and-notes.md](pitch-and-notes.md) for the formulas.

## `notes.js`: `Notes(selector, tuner)`

The horizontal scrolling strip of notes used in chromatic mode.

- `createNotes()` builds one `.note` for every note in octaves 1–8 (96 in total). Each stores `data-name`, `data-value` (MIDI number), `data-octave` and `data-frequency` (strings, because they are `dataset` values). It fills `$notesMap[value]` and binds click handlers. In manual mode a click plays the note, and clicking the active note again stops the tone.
- `update(note)` highlights the note via `active()` and writes the frequency readout. It returns `false` and changes nothing for notes outside the map (octaves 1–8). `Application.update` then leaves the meter alone too.
- `active($note)` / `clearActive()` move the `.active` class. `active()` also scrolls the strip so the note is centred.
- `toggleAutoMode()` flips `isAutoMode` (default `true`), clears the highlight and stops the oscillator when leaving manual mode.

## `guitar.js`: `Guitar(selector, tuner)`

Guitar mode. See [guitar-mode.md](guitar-mode.md).

| Member | Purpose |
| --- | --- |
| `tunings` / `tuning` | `{ standard: [40,45,50,55,59,64] }`, MIDI numbers from the lowest string up / the key of the active tuning |
| `selected` | Index of the string being tuned (default `0`, low E) |
| `frequencies` | Target Hz for each string, computed in `createStrings()` |
| `tuned` | Array of booleans for the ✓ marks |
| `autoSkipDelay` / `skipTimer` | How long to show "In tune" before moving to the next string (1000 ms) / the pending `setTimeout`, or `null` |
| `createStrings()` | Rebuilds the rows from the current tuning and A4, and clears the ✓ marks |
| `select(i)` | Makes string `i` the target, resets the status and cancels any pending auto-skip |
| `update(hz)` | Updates the status and ✓ marks, and starts the auto-skip once a string is tuned; returns clamped cents, or `null` if the reading was ignored (including during the auto-skip pause) |
| `skipToNext()` | Schedules `select(selected + 1)` after `autoSkipDelay`; does nothing on the last string |
| `show()` / `hide()` | Toggles the `hidden` attribute |

## `meter.js`: `Meter(selector)`

- `init()` adds 11 `.meter-scale` ticks, 9° apart from −45° to +45°. Ticks 0, 5 and 10 get `.meter-scale-strong`.
- `update(deg)` rotates `.meter-pointer`. CSS animates the movement over 0.5 s.

## `frequency-bars.js`: `FrequencyBars(selector)`

The canvas fills the body width and half its height. `resize()` sets that at construction and again on every window `resize` (including phone rotation). `update(uint8Array)` draws 64 bars in `#ecf0f1`.

## `app.js`: `Application`

The glue between the components. Its job is described in [architecture.md](architecture.md).

| Member | Purpose |
| --- | --- |
| `initA4()` | Reads A4 from `localStorage` and writes the label |
| `start()` | Binds all events, opens the welcome dialog, starts the bars loop, enters guitar mode |
| A4 click handler | SweetAlert number input → `parseInt` → updates `tuner.middleA`, rebuilds the notes and the guitar strings, saves to `localStorage` |
| `toggleGuitarMode()` | Flips `isGuitarMode`, stops the oscillator, shows or hides `.notes`, `.auto` and `.guitar`, sets the button text, resets the meter |
| `update(note)` | Chromatic display update. The meter only moves if `notes.update` accepted the note |
| `updateFrequencyBars()` | rAF loop |

## `style.css`

- The body is `position: fixed`, so the page **never scrolls**. Everything has to fit on screen. The exception is `.guitar`, which runs from the vertical centre to the bottom of the screen and scrolls itself (`overflow-y: auto`, with a sticky `.guitar-status`) when the strings don't fit.
- The meter sits above the vertical centre (`bottom: 50%`). `.notes` and `.guitar` sit below it (`top: 50%`), 400 px wide on desktop and full width at ≤ 768 px.
- `[hidden] { display: none !important }` makes the `hidden` attribute work on elements that have a `display` rule.
- `@media (max-height: 620px)` shrinks the guitar rows so all six strings fit on short phones such as the iPhone SE without scrolling.
- `.swal2-popup .swal2-styled.swal2-confirm` recolours the SweetAlert2 button. The extra `.swal2-popup` is needed because SweetAlert2 injects its own CSS after `style.css` with the same specificity.
- `.logo-bg` shows `logo.png` blurred across the whole screen. Its filter is `invert(1) hue-rotate(180deg) brightness(1.1) blur(6px)` at `opacity: 0.35`: the logo has a black background, so it is inverted to blend into the white page while keeping its hues. It comes right after the bars canvas in `<body>`, so it paints above the bars and below every control, and it has `pointer-events: none` so it never takes clicks or taps.
- `.guitar-status` has no background, so it doesn't cut a band through the logo. It only gets `#fff` at `max-height: 500px`, where the string list scrolls under it.
- Palette: `#2c3e50` text/needle, `#e74c3c` accent (active note, selected string, A4 value), `#27ae60` in tune, `#ecf0f1` bars, `#34495e` unselected strings (with a 1 px white outline, so they stay visible over the background logo).

## `logo.png`

A 512 px web copy of the project logo `MaTuner-logo.png` (repo root, 1254 px, about 1.1 MB), used by `.logo-bg`. If the logo changes, regenerate it:

```sh
magick MaTuner-logo.png -resize 512x512 -strip -define png:compression-level=9 app/logo.png
```
