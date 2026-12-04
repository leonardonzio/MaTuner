# Guitar mode

The app opens in this mode. `start()` ends with `this.toggleGuitarMode()`. The button at the top centre reads **Chromatic** while you are in guitar mode and **Guitar** while you are in chromatic mode.

## Using it

1. Tap a string. It turns red and becomes the target. Low E (the top row) is selected by default.
2. Play that string. The status line shows `Too low ↑ -N cents`, `Too high ↓ N cents` or `In tune ✓`, and the meter shows the offset.
3. When the string stays in tune, a green ✓ appears next to it. After 1 second the app **moves to the next string by itself**, so you can work through all six without touching the screen. It stops at high E. You can still tap any string at any time, for example to go back and re-check one.

The strings are listed from the lowest (thickest line, E2) to the highest (thinnest line, E4). Each row shows the note name, its octave and its target frequency for the current A4.

## How it decides

The logic is in `Guitar.prototype.update(frequency)` in `app/guitar.js`:

1. `cents = 1200 · log2(frequency / target)`, where `target` is the **selected string's** frequency, **not the nearest note**. A string tuned far down still reads as "too low" for its own note, instead of jumping to whichever note is closest. This is the key difference from chromatic mode.
2. If `|cents| > 600` (more than half an octave), the reading is ignored and `update` returns `null`. This filters out noise and other strings ringing.
3. If `|cents| ≤ 5`, the reading is **in tune**. After **3 consecutive** in-tune readings, the string is marked tuned (`.tuned`, ✓). Any out-of-tune reading resets the counter.
4. When a string gets marked tuned, `skipToNext()` starts a timer (`autoSkipDelay`, 1000 ms) that selects the next string. There is no timer after the last string. While the timer is pending, `update` returns `null` and ignores readings: "In tune ✓" stays on screen and the meter holds still, and the string you just tuned, which is still ringing, isn't judged against the next string's note. `select()` always cancels a pending timer, so a manual tap, a mode switch or an A4 change wins over the auto-skip.
5. The return value is cents clamped to ±50. `Application` turns it into a meter angle (`/ 50 * 45`).

Guitar mode deliberately skips the chromatic "two readings with the same name" debounce. While a string is badly out of tune, the nearest note name can keep changing.

The ✓ marks are cleared when A4 changes. Re-selecting a string keeps its ✓ but resets the in-tune counter. Re-tuning it also auto-skips to the string after it.

## Adding a tuning

Tunings are MIDI-number arrays listed from the lowest string up:

```js
this.tunings = {
  standard: [40, 45, 50, 55, 59, 64], // E2 A2 D3 G3 B3 E4
  // dropD:  [38, 45, 50, 55, 59, 64], // D2 A2 D3 G3 B3 E4
};
this.tuning = "standard";
```

To support another tuning:

1. Add an entry to `tunings`.
2. Add UI that sets `guitar.tuning` and then calls `guitar.createStrings()`. There is no tuning selector yet.
3. Keep six entries, or check the CSS. The line thickness is `notes.length - i + 2` px (8 px down to 3 px), and the row heights are sized to fit six strings on a phone.

## Layout

- On desktop the block is 400 px wide, and full width at ≤ 768 px. Rows are 44 px tall, which makes good touch targets.
- Below 620 px of height, the rows shrink to 36 px so that all six fit (iPhone SE).
- On screens that are still too short, such as landscape phones (around 340 px tall), the string list scrolls inside `.guitar`. The status line stays pinned at the top. The rest of the page can't scroll, because the body is `position: fixed`.
