/**
 * guitar tuner: pick a string, then tune it to its target note
 *
 * @param {string} selector
 * @param {Tuner} tuner
 * @constructor
 */
const Guitar = function (selector, tuner) {
  this.tuner = tuner;
  this.$root = document.querySelector(selector);
  this.$strings = this.$root.querySelector(".guitar-strings");
  this.$status = this.$root.querySelector(".guitar-status");
  // MIDI note numbers, lowest string to highest
  this.tunings = {
    standard: [40, 45, 50, 55, 59, 64], // E2 A2 D3 G3 B3 E4
  };
  this.tuning = "standard";
  this.selected = 0;
  this.inTuneCount = 0;
  this.tuned = [];
  // once a string is in tune, show "In tune" for this long, then move on
  this.autoSkipDelay = 1000;
  this.skipTimer = null;
  this.createStrings();
};

Guitar.prototype.createStrings = function () {
  const self = this;
  const notes = this.tunings[this.tuning];
  this.$strings.innerHTML = "";
  this.$rows = [];
  this.frequencies = [];
  for (var i = 0; i < notes.length; i += 1) {
    const value = notes[i];
    const frequency = this.tuner.getStandardFrequency(value);
    const $row = document.createElement("div");
    $row.className = "guitar-string";
    $row.dataset.index = i;
    $row.innerHTML =
      '<div class="guitar-string-line" style="height:' +
      (notes.length - i + 2) +
      'px"></div>' +
      '<div class="guitar-string-note">' +
      this.tuner.noteStrings[value % 12] +
      "<sub>" +
      (parseInt(value / 12) - 1) +
      "</sub> " +
      '<span class="guitar-string-frequency">' +
      frequency.toFixed(2) +
      " Hz</span>" +
      '<span class="guitar-string-check">✓</span>' +
      "</div>";
    $row.addEventListener("click", function () {
      self.select(parseInt(this.dataset.index));
    });
    this.$strings.appendChild($row);
    this.$rows.push($row);
    this.frequencies.push(frequency);
  }
  // A4 changed: every string needs tuning again
  this.tuned = [];
  this.select(this.selected);
};

/**
 * @param {number} index
 */
Guitar.prototype.select = function (index) {
  // a manual pick (or mode/A4 change) cancels a pending auto-skip
  clearTimeout(this.skipTimer);
  this.skipTimer = null;
  this.selected = index;
  this.inTuneCount = 0;
  this.$status.textContent = "Play the string";
  this.$status.className = "guitar-status";
  for (var i = 0; i < this.$rows.length; i += 1) {
    this.$rows[i].classList.toggle("selected", i === index);
    this.$rows[i].classList.toggle("tuned", !!this.tuned[i]);
  }
};

/**
 * @param {number} frequency detected frequency
 * @returns {number|null} cents off the selected string (clamped to ±50), or null if ignored
 */
Guitar.prototype.update = function (frequency) {
  // string just tuned: ignore readings until we move to the next one,
  // otherwise the still-ringing string is measured against the next target
  if (this.skipTimer) {
    return null;
  }

  const target = this.frequencies[this.selected];
  const cents = 1200 * Math.log2(frequency / target);

  // too far away: probably noise or another string
  if (Math.abs(cents) > 600) {
    return null;
  }

  if (Math.abs(cents) <= 5) {
    this.inTuneCount += 1;
    this.$status.textContent = "In tune ✓";
    this.$status.className = "guitar-status in-tune";
    if (this.inTuneCount >= 3) {
      this.tuned[this.selected] = true;
      this.$rows[this.selected].classList.add("tuned");
      this.skipToNext();
    }
  } else {
    this.inTuneCount = 0;
    this.$status.textContent =
      (cents < 0 ? "Too low ↑ " : "Too high ↓ ") + Math.round(cents) + " cents";
    this.$status.className = "guitar-status";
  }

  return Math.max(-50, Math.min(50, cents));
};

/**
 * after autoSkipDelay, select the next string (nothing after the last one)
 */
Guitar.prototype.skipToNext = function () {
  const next = this.selected + 1;
  if (next >= this.$rows.length) {
    return;
  }
  const self = this;
  this.skipTimer = setTimeout(function () {
    self.select(next);
  }, this.autoSkipDelay);
};

Guitar.prototype.show = function () {
  this.$root.hidden = false;
};

Guitar.prototype.hide = function () {
  this.$root.hidden = true;
};
