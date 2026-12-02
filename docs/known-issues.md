# Known issues and limitations

These are existing behaviors. Keep them in mind before you change related code.

## Bugs / leaks

- **`Notes.createNotes()` leaks.** It clears the DOM but never resets `this.$notes`. Each A4 change appends 96 more entries and binds click listeners again on old, detached nodes. `$notesMap` is overwritten correctly, so the behavior is still right.
- **`getCents` rounds down** (`Math.floor`), which biases chromatic readings about 0.5 cent flat.

## Limitations

- `Notes.update` ignores notes outside octaves 1–8. In that case the frequency readout isn't updated either.
- The frequency-bars canvas is sized once, at load. It doesn't follow window resizes or rotation.
- The page can't scroll (`body { position: fixed }`). Guitar mode doesn't fit on landscape phones.
- Chromatic manual mode: `tuner.play()` needs `tuner.audioContext`, which exists only after the Welcome dialog has been dismissed.
- Guitar mode supports standard tuning only, and there is no tuning selector yet.
- Errors (no `AudioContext`, microphone denied) are shown with plain `alert()`.
- There is no favicon, so the browser logs a 404 for `/favicon.ico`.

## Tech debt

- `ScriptProcessorNode` is deprecated. The modern replacement is `AudioWorklet`, which would need a separate worklet file and a way to load aubio inside it.
- The `.swal-button` rule in `style.css` targets SweetAlert v1 and has no effect on v2.
- The libraries come from CDNs with no local fallback, so the app doesn't work offline.
