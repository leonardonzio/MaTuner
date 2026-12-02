const Application = function () {
  this.initA4();
  this.tuner = new Tuner(this.a4);
  this.notes = new Notes(".notes", this.tuner);
  this.meter = new Meter(".meter");
  this.frequencyBars = new FrequencyBars(".frequency-bars");
  this.guitar = new Guitar(".guitar", this.tuner);
  this.isGuitarMode = false;
  this.update({
    name: "A",
    frequency: this.a4,
    octave: 4,
    value: 69,
    cents: 0,
  });
};

Application.prototype.initA4 = function () {
  this.$a4 = document.querySelector(".a4 span");
  this.a4 = parseInt(localStorage.getItem("a4")) || 440;
  this.$a4.innerHTML = this.a4;
};

Application.prototype.start = function () {
  const self = this;

  this.tuner.onNoteDetected = function (note) {
    if (self.isGuitarMode) {
      const cents = self.guitar.update(note.frequency);
      if (cents !== null) {
        self.meter.update((cents / 50) * 45);
      }
    } else if (self.notes.isAutoMode) {
      if (self.lastNote === note.name) {
        self.update(note);
      } else {
        self.lastNote = note.name;
      }
    }
  };

  swal.fire("Welcome to online tuner!").then(function () {
    self.tuner.init();
    self.frequencyData = new Uint8Array(self.tuner.analyser.frequencyBinCount);
  });

  this.$a4.addEventListener("click", function () {
    swal
      .fire({ input: "number", inputValue: self.a4 })
      .then(function ({ value }) {
        const a4 = parseInt(value);
        if (!a4 || a4 === self.a4) {
          return;
        }
        self.a4 = a4;
        self.$a4.innerHTML = a4;
        self.tuner.middleA = a4;
        self.notes.createNotes();
        self.guitar.createStrings();
        self.update({
          name: "A",
          frequency: self.a4,
          octave: 4,
          value: 69,
          cents: 0,
        });
        localStorage.setItem("a4", a4);
      });
  });

  this.updateFrequencyBars();

  document.querySelector(".auto input").addEventListener("change", () => {
    this.notes.toggleAutoMode();
  });

  this.$guitarToggle = document.querySelector(".guitar-toggle");
  this.$guitarToggle.addEventListener("click", () => {
    this.toggleGuitarMode();
  });

  // guitar mode is the default
  this.toggleGuitarMode();
};

Application.prototype.toggleGuitarMode = function () {
  this.isGuitarMode = !this.isGuitarMode;
  this.tuner.stopOscillator();
  this.notes.clearActive();
  document.querySelector(".notes").hidden = this.isGuitarMode;
  document.querySelector(".auto").hidden = this.isGuitarMode;
  if (this.isGuitarMode) {
    this.guitar.show();
    this.guitar.select(this.guitar.selected);
    this.$guitarToggle.textContent = "Chromatic";
  } else {
    this.guitar.hide();
    this.$guitarToggle.textContent = "Guitar";
  }
  this.meter.update(0);
};

Application.prototype.updateFrequencyBars = function () {
  if (this.tuner.analyser) {
    this.tuner.analyser.getByteFrequencyData(this.frequencyData);
    this.frequencyBars.update(this.frequencyData);
  }
  requestAnimationFrame(this.updateFrequencyBars.bind(this));
};

Application.prototype.update = function (note) {
  // don't move the meter for a note the strip can't show
  if (this.notes.update(note)) {
    this.meter.update((note.cents / 50) * 45);
  }
};

const app = new Application();
app.start();
