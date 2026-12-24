import { JOURNEY_CONFIG } from '../config/content.js';

/**
 * Procedural Web Audio Engine tailored for iOS Safari & Android Chrome:
 * - Unlocks cleanly on first user tap ("دوسي عشان تسمعي")
 * - Instantly recognizable cozy Christmas soundtrack:
 *   Jingle Bells (with gentle sleigh-bell shimmer, warm Rhodes/celesta lead,
 *   lush chord pads & acoustic bass) flowing smoothly into
 *   We Wish You a Merry Christmas!
 * - Also supports dropping in any custom MP3 via JOURNEY_CONFIG.customMusicUrl.
 * - Real-time lowpass filter: muffled behind closed door (420Hz) -> sparkling clear inside (18kHz)
 * - Abrupt pause/freeze when she knocks ("الأغنية تقف لحظة كأن حد جوه سمع")
 * - Winter wind outside -> fades out as fireplace wood crackling fades in
 * - Foley SFX: wooden double knock ("تك تك"), paper slide, doorknob click + creak, card flip, gift chime
 */

// Cozy Chord Voicings (MIDI)
const CHORDS = {
  C:   [48, 55, 60, 64],
  F:   [41, 53, 57, 60],
  G7:  [43, 53, 55, 59],
  D7:  [50, 54, 57, 60],
  Dm7: [50, 53, 57, 60],
  Am:  [45, 52, 57, 60],
  E7:  [40, 52, 56, 59]
};

// Full iconic public-domain Christmas Medley in C Major
// Format: [melodyMidi, chordNameOrNull, durationBeats, sleighBell (bool)]
const CHRISTMAS_MEDLEY = [
  // === JINGLE BELLS (Chorus Part 1) ===
  [76, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 2.0, true],
  [76, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 2.0, true],
  [76, 'C',  1.0, true],  [79, null, 1.0, true],  [72, null, 1.5, true], [74, null, 0.5, false],
  [76, 'C',  4.0, true],

  [77, 'F',  1.0, true],  [77, null, 1.0, true],  [77, null, 1.5, true], [77, null, 0.5, false],
  [77, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 1.0, true], [76, null, 0.5, false], [76, null, 0.5, false],
  [76, 'D7', 1.0, true],  [74, null, 1.0, true],  [74, null, 1.0, true], [76, null, 1.0, true],
  [74, 'G7', 2.0, true],  [79, null, 2.0, true],

  // === JINGLE BELLS (Chorus Part 2 — iconic resolution) ===
  [76, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 2.0, true],
  [76, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 2.0, true],
  [76, 'C',  1.0, true],  [79, null, 1.0, true],  [72, null, 1.5, true], [74, null, 0.5, false],
  [76, 'C',  4.0, true],

  [77, 'F',  1.0, true],  [77, null, 1.0, true],  [77, null, 1.5, true], [77, null, 0.5, false],
  [77, 'C',  1.0, true],  [76, null, 1.0, true],  [76, null, 1.0, true], [76, null, 0.5, false], [76, null, 0.5, false],
  [79, 'G7', 1.0, true],  [79, null, 1.0, true],  [77, null, 1.0, true], [74, null, 1.0, true],
  [72, 'C',  3.5, true],  [null, null, 0.5, false],

  // === WE WISH YOU A MERRY CHRISTMAS (Cozy transition) ===
  [67, null, 1.0, false],
  [72, 'C',  1.0, true],  [72, null, 0.5, false], [74, null, 0.5, false], [72, null, 0.5, false], [71, null, 0.5, false],
  [69, 'F',  1.0, true],  [69, null, 1.0, true],  [69, null, 1.0, false],
  [74, 'D7', 1.0, true],  [74, null, 0.5, false], [76, null, 0.5, false], [74, null, 0.5, false], [72, null, 0.5, false],
  [71, 'G7', 1.0, true],  [67, null, 1.0, true],  [67, null, 1.0, false],
  [76, 'E7', 1.0, true],  [76, null, 0.5, false], [77, null, 0.5, false], [76, null, 0.5, false], [74, null, 0.5, false],
  [72, 'Am', 1.0, true],  [69, null, 1.0, true],  [67, null, 0.5, false], [67, null, 0.5, false],
  [69, 'Dm7',1.0, true],  [74, 'G7', 1.0, true],  [71, null, 1.0, true],
  [72, 'C',  3.5, true],  [null, null, 1.5, false]
];

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicFilter = null;
    this.musicVolumeGain = null;
    this.musicPauseGain = null;
    this.padFilter = null;
    this.windGain = null;
    this.fireGain = null;
    this.sfxGain = null;

    this.isUnlocked = false;
    this.isMuted = false;
    this.isInside = false;
    this.musicTimer = null;
    this.fireCrackleTimer = null;
    this.noteIndex = 0;
    this.customAudioEl = null;
    this.sleighNoiseBuffer = null;
  }

  unlock() {
    if (this.isUnlocked && this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // Pre-build short crisp buffer for sleigh-bell shimmer
    this.sleighNoiseBuffer = this._makeNoiseBuffer(0.14);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : 0.92;
    this.masterGain.connect(this.ctx.destination);

    // SFX bus
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.95;
    this.sfxGain.connect(this.masterGain);

    // Music bus: [instruments] -> musicPauseGain -> musicFilter (lowpass) -> musicVolumeGain -> master
    this.musicPauseGain = this.ctx.createGain();
    this.musicPauseGain.gain.value = 1.0;

    // Dedicated warm filter for background string/pad chords
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    this.padFilter.frequency.value = 1350;
    this.padFilter.connect(this.musicPauseGain);

    // Cabin door acoustic occlusion filter: muffled outside -> bright & cozy inside!
    this.musicFilter = this.ctx.createBiquadFilter();
    this.musicFilter.type = 'lowpass';
    this.musicFilter.frequency.value = 430;
    this.musicFilter.Q.value = 1.3;

    // Gentle holiday room shimmer echo
    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.24;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayMix = this.ctx.createGain();
    delayMix.gain.value = 0.20;

    this.musicVolumeGain = this.ctx.createGain();
    this.musicVolumeGain.gain.value = 0.50;

    this.musicPauseGain.connect(this.musicFilter);
    this.musicFilter.connect(this.musicVolumeGain);
    this.musicFilter.connect(this.delayNode);
    this.delayNode.connect(delayFeedback);
    delayFeedback.connect(this.delayNode);
    this.delayNode.connect(delayMix);
    delayMix.connect(this.musicVolumeGain);
    this.musicVolumeGain.connect(this.masterGain);

    // Ambient Wind + Fireplace buses
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.001;
    this.windGain.connect(this.masterGain);

    this.fireGain = this.ctx.createGain();
    this.fireGain.gain.value = 0.001;
    this.fireGain.connect(this.masterGain);

    this._startWindAmbience();
    this._startFireplaceAmbience();
    this._startChristmasMusic();

    this.isUnlocked = true;
    this.setEnvironment('outside');
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : 0.92, now, 0.08);
    }
    return this.isMuted;
  }

  /**
   * Transitions acoustic environment smoothly:
   * - 'outside': muffled Jingle Bells behind door (430Hz) + winter wind, no fireplace
   * - 'inside': crystal-clear Jingle Bells + sparkling sleigh bells (18kHz) + warm fireplace crackling
   * - 'gift': lowers music gently for intimate gift reveal + keeps cozy fireplace
   */
  setEnvironment(mode) {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;

    if (mode === 'outside') {
      this.isInside = false;
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicFilter.frequency.setTargetAtTime(430, now, 0.45);
      this.musicVolumeGain.gain.cancelScheduledValues(now);
      this.musicVolumeGain.gain.setTargetAtTime(0.48, now, 0.45);
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.28, now, 0.7);
      this.fireGain.gain.cancelScheduledValues(now);
      this.fireGain.gain.setTargetAtTime(0.001, now, 0.4);
    } else if (mode === 'inside') {
      this.isInside = true;
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicFilter.frequency.exponentialRampToValueAtTime(18000, now + 1.35);
      this.musicVolumeGain.gain.cancelScheduledValues(now);
      this.musicVolumeGain.gain.setTargetAtTime(0.80, now, 0.5);
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.016, now, 0.9);
      this.fireGain.gain.cancelScheduledValues(now);
      this.fireGain.gain.setTargetAtTime(0.55, now, 0.85);
    } else if (mode === 'gift') {
      this.isInside = true;
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicFilter.frequency.setTargetAtTime(12500, now, 0.5);
      this.musicVolumeGain.gain.cancelScheduledValues(now);
      this.musicVolumeGain.gain.setTargetAtTime(0.22, now, 0.8);
      this.windGain.gain.cancelScheduledValues(now);
      this.windGain.gain.setTargetAtTime(0.014, now, 0.6);
      this.fireGain.gain.cancelScheduledValues(now);
      this.fireGain.gain.setTargetAtTime(0.62, now, 0.7);
    }
  }

  // --- Stage 2: "تك تك" wooden double knock + music pauses briefly as if someone inside heard ---
  playKnockAndPauseMusic() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;

    this._triggerWoodKnock(now + 0.01, 1.0);
    this._triggerWoodKnock(now + 0.24, 0.86);

    // Music abruptly freezes right after the knocks, then gently resumes!
    this.musicPauseGain.gain.cancelScheduledValues(now);
    this.musicPauseGain.gain.setValueAtTime(this.musicPauseGain.gain.value, now);
    this.musicPauseGain.gain.linearRampToValueAtTime(0.001, now + 0.34);
    this.musicPauseGain.gain.setValueAtTime(0.001, now + 1.55);
    this.musicPauseGain.gain.linearRampToValueAtTime(1.0, now + 2.35);

    setTimeout(() => this.playPaperSlide(), 780);
  }

  _triggerWoodKnock(time, amp = 1) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, time);
    osc.frequency.exponentialRampToValueAtTime(72, time + 0.085);
    g.gain.setValueAtTime(0.65 * amp, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + 0.12);

    const buf = this._makeNoiseBuffer(0.06);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 2.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.55 * amp, time);
    ng.gain.exponentialRampToValueAtTime(0.001, time + 0.055);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(time);
  }

  playPaperSlide() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;
    const buf = this._makeNoiseBuffer(0.45);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1800, now);
    bp.frequency.linearRampToValueAtTime(2800, now + 0.35);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  // --- Stage 3: Brass handle click + slow wooden cabin door creak ---
  playDoorOpen() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;

    const latch = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    latch.type = 'square';
    latch.frequency.setValueAtTime(620, now + 0.12);
    latch.frequency.exponentialRampToValueAtTime(190, now + 0.19);
    lg.gain.setValueAtTime(0.16, now + 0.12);
    lg.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    latch.connect(lg);
    lg.connect(this.sfxGain);
    latch.start(now + 0.12);
    latch.stop(now + 0.22);

    const creakStart = now + 0.45;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const cg = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(290, creakStart);
    osc1.frequency.linearRampToValueAtTime(415, creakStart + 0.42);
    osc1.frequency.linearRampToValueAtTime(340, creakStart + 0.78);
    osc1.frequency.linearRampToValueAtTime(465, creakStart + 1.15);

    osc2.frequency.setValueAtTime(295, creakStart);
    osc2.frequency.linearRampToValueAtTime(421, creakStart + 0.42);
    osc2.frequency.linearRampToValueAtTime(346, creakStart + 0.78);
    osc2.frequency.linearRampToValueAtTime(472, creakStart + 1.15);

    bp.type = 'bandpass';
    bp.frequency.value = 880;
    bp.Q.value = 5.5;

    cg.gain.setValueAtTime(0.001, creakStart);
    cg.gain.linearRampToValueAtTime(0.11, creakStart + 0.16);
    cg.gain.linearRampToValueAtTime(0.055, creakStart + 0.65);
    cg.gain.linearRampToValueAtTime(0.09, creakStart + 0.92);
    cg.gain.exponentialRampToValueAtTime(0.001, creakStart + 1.25);

    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(cg);
    cg.connect(this.sfxGain);
    osc1.start(creakStart);
    osc2.start(creakStart);
    osc1.stop(creakStart + 1.28);
    osc2.stop(creakStart + 1.28);
  }

  playCardRustle() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;
    const buf = this._makeNoiseBuffer(0.24);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  playGiftShimmer() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;
    const chord = [60, 64, 67, 72, 76, 79, 84]; // C major 9 celestial shimmer
    chord.forEach((midi, idx) => {
      const t = now + idx * 0.10;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.9);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 2.0);
    });
  }

  // Hilarious classic cartoon brick "طاخ!" bonk + dizzy little cartoon birds warble!
  playBrickBonk() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;

    // 1. Hollow comedic coconut/cartoon BONK impact
    const bonk = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bonk.type = 'triangle';
    bonk.frequency.setValueAtTime(420, now);
    bonk.frequency.exponentialRampToValueAtTime(115, now + 0.12);
    bg.gain.setValueAtTime(0.65, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    bonk.connect(bg);
    bg.connect(this.sfxGain);
    bonk.start(now);
    bonk.stop(now + 0.18);

    // 2. Crisp slap transient
    const buf = this._makeNoiseBuffer(0.09);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150;
    bp.Q.value = 1.6;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.45, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);

    // 3. Cute dizzy cartoon birds / spring wobble right after bonk
    const dizzy = this.ctx.createOscillator();
    const dg = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoG = this.ctx.createGain();
    dizzy.type = 'sine';
    dizzy.frequency.setValueAtTime(980, now + 0.12);
    dizzy.frequency.exponentialRampToValueAtTime(640, now + 0.72);
    lfo.frequency.value = 14;
    lfoG.gain.value = 85;
    lfo.connect(lfoG);
    lfoG.connect(dizzy.frequency);
    dg.gain.setValueAtTime(0.001, now + 0.12);
    dg.gain.linearRampToValueAtTime(0.11, now + 0.18);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
    dizzy.connect(dg);
    dg.connect(this.sfxGain);
    dizzy.start(now + 0.12);
    lfo.start(now + 0.12);
    dizzy.stop(now + 0.78);
    lfo.stop(now + 0.78);
  }

  // Soft retro cartoon smoke cloud "poof!" whoosh
  playSmokePoof() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;
    const buf = this._makeNoiseBuffer(0.36);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, now);
    lp.frequency.exponentialRampToValueAtTime(260, now + 0.34);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
  }

  // Subtle hand-sketching graphite pencil scribble sound when a panel draws itself!
  playPencilScribble() {
    if (!this.ctx || !this.isUnlocked) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.11;
      const buf = this._makeNoiseBuffer(0.09);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2400 + i * 280;
      bp.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      src.start(t);
    }
  }

  // =========================================================================
  // INTERNAL AMBIENCE & COZY CHRISTMAS MEDLEY (JINGLE BELLS + WE WISH YOU)
  // =========================================================================
  _makeNoiseBuffer(seconds) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _startWindAmbience() {
    const buf = this._makeNoiseBuffer(4.0);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < data.length; i++) {
      const white = data[i];
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 1.4;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 1.8;

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 210;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(this.windGain);
    src.start();
    lfo.start();
  }

  _startFireplaceAmbience() {
    const buf = this._makeNoiseBuffer(3.0);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.025 * data[i]) / 1.025;
      data[i] = last * 3.8;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 190;
    src.connect(lp);
    lp.connect(this.fireGain);
    src.start();

    const scheduleCrackle = () => {
      if (this.ctx && this.isInside && !this.isMuted) {
        const now = this.ctx.currentTime;
        const popCount = Math.random() > 0.65 ? 2 : 1;
        for (let p = 0; p < popCount; p++) {
          const t = now + p * (0.04 + Math.random() * 0.09);
          const popBuf = this._makeNoiseBuffer(0.022);
          const popSrc = this.ctx.createBufferSource();
          popSrc.buffer = popBuf;
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 1600 + Math.random() * 2600;
          bp.Q.value = 2.8;
          const g = this.ctx.createGain();
          const peak = 0.12 + Math.random() * 0.24;
          g.gain.setValueAtTime(peak, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
          popSrc.connect(bp);
          bp.connect(g);
          g.connect(this.fireGain);
          popSrc.start(t);
        }
      }
      this.fireCrackleTimer = setTimeout(scheduleCrackle, 140 + Math.random() * 440);
    };
    scheduleCrackle();
  }

  _startChristmasMusic() {
    if (JOURNEY_CONFIG.customMusicUrl) {
      this.customAudioEl = new Audio(JOURNEY_CONFIG.customMusicUrl);
      this.customAudioEl.loop = true;
      this.customAudioEl.crossOrigin = 'anonymous';
      const src = this.ctx.createMediaElementSource(this.customAudioEl);
      src.connect(this.musicPauseGain);
      this.customAudioEl.play().catch(() => {});
      return;
    }

    // Cozy warm Christmas Eve tempo (~112 BPM -> 0.535s per quarter beat)
    const beatSec = 0.52;

    const playNextEvent = () => {
      if (!this.ctx) return;
      const [melMidi, chordName, beats, hasSleighBell] =
        CHRISTMAS_MEDLEY[this.noteIndex % CHRISTMAS_MEDLEY.length];
      this.noteIndex++;

      const now = this.ctx.currentTime + 0.025;
      const dur = beats * beatSec;

      // 1. Warm Rhodes / Holiday Music-Box Lead Melody
      if (melMidi !== null) {
        this._playHolidayLead(melMidi, now, Math.min(dur * 1.35, 2.2));
      }

      // 2. Lush Cozy Strings Pad + Acoustic Plucked Bass on chord changes
      if (chordName && CHORDS[chordName]) {
        const chordNotes = CHORDS[chordName];
        this._playWarmBass(chordNotes[0], now, Math.max(1.4, dur * 1.8));
        this._playCozyChordPad(chordNotes.slice(1), now, Math.max(1.7, beatSec * 3.8));
      }

      // 3. Subtle Iconic Sleigh Bells ("شخشخة أجراس الكريسماس")
      // Muffled behind the cabin door outside, then sparkles warmly when the door opens!
      if (hasSleighBell) {
        this._playSleighBell(now, 0.075);
        if (beats >= 2.0) {
          this._playSleighBell(now + beatSec, 0.055);
        }
      }

      this.musicTimer = setTimeout(playNextEvent, dur * 1000);
    };

    playNextEvent();
  }

  // Lush warm Rhodes-celesta hybrid lead voice
  _playHolidayLead(midi, time, dur) {
    const freq = midiToFreq(midi);

    // Warm fundamental body
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0005, time);
    g1.gain.linearRampToValueAtTime(0.18, time + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc1.connect(g1);
    g1.connect(this.musicPauseGain);
    osc1.start(time);
    osc1.stop(time + dur + 0.05);

    // Soft warm Rhodes overtone (2x harmonic with shorter bell decay)
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);
    osc2.detune.value = 3;
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0005, time);
    g2.gain.linearRampToValueAtTime(0.048, time + 0.01);
    g2.gain.exponentialRampToValueAtTime(0.0005, time + Math.min(dur * 0.6, 0.65));
    osc2.connect(g2);
    g2.connect(this.musicPauseGain);
    osc2.start(time);
    osc2.stop(time + Math.min(dur * 0.65, 0.7));

    // Tiny music-box crystal ping (3x harmonic)
    const osc3 = this.ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, time);
    const g3 = this.ctx.createGain();
    g3.gain.setValueAtTime(0.0003, time);
    g3.gain.linearRampToValueAtTime(0.016, time + 0.006);
    g3.gain.exponentialRampToValueAtTime(0.0003, time + 0.22);
    osc3.connect(g3);
    g3.connect(this.musicPauseGain);
    osc3.start(time);
    osc3.stop(time + 0.25);
  }

  _playWarmBass(midi, time, dur) {
    const freq = midiToFreq(midi);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(0.14, time + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(this.padFilter);
    osc.start(time);
    osc.stop(time + dur + 0.06);
  }

  _playCozyChordPad(midis, time, dur) {
    midis.forEach((m) => {
      const freq = midiToFreq(m);
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.value = (Math.random() - 0.5) * 6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, time);
      g.gain.linearRampToValueAtTime(0.046, time + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      osc.connect(g);
      g.connect(this.padFilter);
      osc.start(time);
      osc.stop(time + dur + 0.08);
    });
  }

  _playSleighBell(time, amp = 0.07) {
    if (!this.sleighNoiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.sleighNoiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 6800 + Math.random() * 1200;
    hp.Q.value = 3.2;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0005, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0005, time + 0.13);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicPauseGain);
    src.start(time);
  }
}
