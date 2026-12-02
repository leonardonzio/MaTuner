# Known issues and limitations

These are current behaviors. Keep them in mind before you change related code.

## Limitations

- Guitar mode supports standard tuning only, and there is no tuning selector yet.
- Chromatic mode shows octaves 1–8 only (C1 32.7 Hz to B8 7902 Hz). Notes outside that range are ignored.
- Errors (no `AudioContext`, microphone denied) are shown with plain `alert()`.
- There is no favicon, so the browser logs a 404 for `/favicon.ico`.

## Tech debt

- `ScriptProcessorNode` is deprecated. The modern replacement is `AudioWorklet`, which would need a separate worklet file and a way to load aubio inside it.
- SweetAlert2 and aubio.js load only from `cdn.jsdelivr.net`, with no local copy. The app doesn't work offline or if the CDN is unreachable.

## Fixed (for reference)

- `Notes.createNotes()` didn't reset `$notes`/`$notesMap`, so the internal list grew by 96 entries on every A4 change. This was a memory leak only, with no visible effect.
- `getCents` used `Math.floor`, which biased readings up to 1 cent flat. It now uses `Math.round`.
- An out-of-range chromatic note used to move the meter while the strip still showed the previous note.
- The frequency-bars canvas didn't follow window resizes or phone rotation.
- Guitar mode on landscape phones left the bottom strings off screen with no way to reach them. The list now scrolls.
- The SweetAlert button colour rule targeted v1 (`.swal-button`), so it had no effect. It now targets v2.

Not a bug: chromatic manual mode needs `tuner.audioContext`, which only exists after the Welcome dialog closes. The dialog is modal, so a note can't be clicked before that.
