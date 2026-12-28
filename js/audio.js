/**
 * Procedural Web Audio synthesizer:
 * - Selectable ambient modes: Music Box, Starlight Waltz, Warm Rooftop Pad
 * - Crystal champagne clink, wheel peg tick, and celebration fanfare
 */
(function () {
  "use strict";

  window.NewYearKeepsake = window.NewYearKeepsake || {};

  let ctx = null;
  let masterGain = null;
  let isAmbientOn = false;
  let ambientTimer = null;
  let currentTrack = "musicbox";
  let stepIndex = 0;

  const TRACKS = {
    musicbox: {
      intervalMs: 1450,
      type: "triangle",
      gain: 0.08,
      duration: 2.3,
      notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 783.99],
    },
    waltz: {
      intervalMs: 1100,
      type: "sine",
      gain: 0.085,
      duration: 2.1,
      notes: [392.0, 493.88, 587.33, 440.0, 523.25, 659.25, 392.0, 587.33, 783.99],
    },
    warmpad: {
      intervalMs: 2800,
      type: "sine",
      gain: 0.06,
      duration: 4.2,
      notes: [261.63, 329.63, 392.0, 293.66, 349.23, 440.0],
    },
  };

  function ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.25;
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, delay, duration, peakGain = 0.12, type = "sine") {
    const audio = ensureContext();
    if (!audio || !masterGain) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playSealChime() {
    [392.0, 493.88, 587.33, 739.99, 987.77].forEach((freq, idx) => {
      playTone(freq, idx * 0.085, 2.2, 0.11, "triangle");
    });
  }

  function playLetterChord() {
    [349.23, 440.0, 523.25, 659.25].forEach((freq, idx) => {
      playTone(freq, idx * 0.1, 2.4, 0.09, "sine");
    });
  }

  function playClinkSound() {
    playTone(1567.98, 0, 1.4, 0.11, "sine");
    playTone(2349.32, 0.015, 1.1, 0.07, "sine");
    playTone(3135.96, 0.03, 0.8, 0.04, "triangle");
  }

  function playWheelTick() {
    playTone(880, 0, 0.08, 0.055, "triangle");
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((freq, idx) => {
      playTone(freq, idx * 0.075, 2.3, 0.1, "triangle");
    });
  }

  function playFireworkSparkle() {
    if (!isAmbientOn) return;
    const pool = TRACKS[currentTrack].notes;
    const base = pool[Math.floor(Math.random() * pool.length)];
    playTone(base, 0, 1.0, 0.045, "sine");
    playTone(base * 1.5, 0.06, 0.8, 0.028, "triangle");
  }

  function scheduleAmbientTick() {
    if (!isAmbientOn) return;
    const track = TRACKS[currentTrack] || TRACKS.musicbox;
    const note = track.notes[stepIndex % track.notes.length];
    stepIndex += 1;

    playTone(note, 0, track.duration, track.gain, track.type);
    if (currentTrack === "warmpad") {
      playTone(note * 1.498, 0.12, track.duration * 0.9, track.gain * 0.65, "sine");
    }

    const jitter = currentTrack === "waltz" ? 0 : Math.random() * 550;
    ambientTimer = window.setTimeout(scheduleAmbientTick, track.intervalMs + jitter);
  }

  function setAmbient(enabled) {
    isAmbientOn = Boolean(enabled);
    if (ambientTimer) {
      clearTimeout(ambientTimer);
      ambientTimer = null;
    }
    if (isAmbientOn) {
      ensureContext();
      stepIndex = 0;
      scheduleAmbientTick();
    }
    return isAmbientOn;
  }

  function setTrack(trackId) {
    if (!TRACKS[trackId]) return currentTrack;
    currentTrack = trackId;
    stepIndex = 0;
    if (isAmbientOn) {
      setAmbient(true);
    }
    return currentTrack;
  }

  function isEnabled() {
    return isAmbientOn;
  }

  function getTrack() {
    return currentTrack;
  }

  window.NewYearKeepsake.Audio = {
    playSealChime,
    playLetterChord,
    playClinkSound,
    playWheelTick,
    playFanfare,
    playFireworkSparkle,
    setAmbient,
    setTrack,
    getTrack,
    isEnabled,
  };
})();
