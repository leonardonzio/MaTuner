# Pitch and note math

All of this is in `app/tuner.js`. Any new feature should use these helpers instead of hard-coding frequencies, so that the A4 setting is respected.

## Note numbers are MIDI numbers

A note is identified by its MIDI number (`note.value`, `data-value`):

- A4 = **69** (`tuner.semitone`)
- C of a given octave = `12 * (octave + 1)`, so C4 = 60 and E2 = 40
- name = `noteStrings[value % 12]`
- octave = `parseInt(value / 12) - 1`

Note names use the Unicode sharp **`♯` (U+266F)**, not `#`. Compare against `tuner.noteStrings` rather than typing literals.

## Formulas

| Helper | Formula |
| --- | --- |
| `getStandardFrequency(n)` | `A4 · 2^((n − 69) / 12)` |
| `getNote(f)` | `round(12 · log2(f / A4)) + 69`, the nearest note |
| `getCents(f, n)` | `floor(1200 · log2(f / getStandardFrequency(n)))` |

- 100 cents = 1 semitone. The value of `getNote` always lies within ±50 cents of `f`.
- `getCents` uses `Math.floor`, so readings lean about 0.5 cent flat. Guitar mode computes its own unrounded cents (see [guitar-mode.md](guitar-mode.md)).

## The A4 reference

- It is stored in `localStorage["a4"]` and defaults to `440`. Clicking the A4 label in the top-left corner changes it.
- `Application` keeps it in `this.a4`, and the `Tuner` keeps it in `tuner.middleA`. Both are **numbers**, because the input value goes through `parseInt`.
- After a change, anything that stores precomputed frequencies has to be rebuilt. Today that means `notes.createNotes()` and `guitar.createStrings()`. A new component that caches frequencies needs the same call in the A4 handler in `app.js`.

## Reference values at A4 = 440

| Note | MIDI | Hz |
| --- | --- | --- |
| E2 | 40 | 82.41 |
| A2 | 45 | 110.00 |
| D3 | 50 | 146.83 |
| G3 | 55 | 196.00 |
| B3 | 59 | 246.94 |
| E4 | 64 | 329.63 |
| A4 | 69 | 440.00 |

At A4 = 432, E2 is 80.91 Hz.
