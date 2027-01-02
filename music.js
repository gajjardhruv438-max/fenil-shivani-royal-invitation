/* ==========================================================================
   Royal Indian Wedding Background Music Engine (Web Audio API)
   - Automatically uses assets/audio/wedding-music.mp3 if the family places
     a custom MP3 file there.
   - Otherwise synthesizes a serene, continuous Indian classical-inspired
     instrumental piece (warm tanpura Sa-Pa drone + soft bansuri & plucked
     sitar notes in Raga Bhupali / Yaman) with lush gentle reverb.
   ========================================================================== */

(function () {
  const CUSTOM_AUDIO_CANDIDATES = [
    'assets/audio/wedding-song.m4a?v=2',
    'assets/audio/kanmaniye.mp3',
    'assets/audio/kanmaniye.m4a',
    'assets/audio/wedding-music.mp3',
    'assets/audio/wedding-music.m4a',
  ];

  class RoyalMusicPlayer {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbNode = null;
      this.droneNodes = [];
      this.melodyTimer = null;
      this.isPlaying = false;
      this.customAudio = null;
      this.mode = 'unknown'; // 'custom' | 'synth'
      this.listeners = new Set();
      this.noteIndex = 0;
      this.phraseIndex = 0;
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    emit() {
      this.listeners.forEach((fn) => fn(this.isPlaying));
    }

    async probeCustomAudio() {
      if (this.mode !== 'unknown') return this.mode === 'custom';

      if (location.protocol !== 'file:') {
        for (const path of CUSTOM_AUDIO_CANDIDATES) {
          try {
            const res = await fetch(path, { method: 'HEAD' });
            if (res.ok) {
              this.customAudio = new Audio(path);
              this.customAudio.loop = true;
              this.customAudio.volume = 0.65;
              this.mode = 'custom';
              return true;
            }
          } catch (_) {
            // Try next candidate
          }
        }
        this.mode = 'synth';
        return false;
      }

      // When opened directly via file://, attempt direct Audio load first
      const tryDirect = (src) =>
        new Promise((resolve) => {
          const a = new Audio(src);
          a.loop = true;
          a.volume = 0.65;
          let done = false;
          const finish = (val) => {
            if (done) return;
            done = true;
            clearTimeout(timer);
            a.removeEventListener('canplay', onOk);
            a.removeEventListener('error', onErr);
            resolve(val);
          };
          const onOk = () => finish(a);
          const onErr = () => finish(null);
          const timer = setTimeout(() => finish(null), 1200);
          a.addEventListener('canplay', onOk, { once: true });
          a.addEventListener('error', onErr, { once: true });
          a.load();
        });

      for (const path of CUSTOM_AUDIO_CANDIDATES) {
        const audio = await tryDirect(path);
        if (audio) {
          this.customAudio = audio;
          this.mode = 'custom';
          return true;
        }
      }
      this.mode = 'synth';
      return false;
    }

    ensureSynthContext() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Soft master low-pass to keep the sound warm and intimate
      const toneFilter = this.ctx.createBiquadFilter();
      toneFilter.type = 'lowpass';
      toneFilter.frequency.value = 2600;
      toneFilter.Q.value = 0.6;

      // Create lush algorithmic courtyard reverb impulse
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createReverbImpulse(3.2, 2.4);

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.42;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.72;

      this.masterGain.connect(toneFilter);
      toneFilter.connect(dryGain);
      toneFilter.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);
      dryGain.connect(this.ctx.destination);
      wetGain.connect(this.ctx.destination);
    }

    createReverbImpulse(seconds, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * seconds);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.45;
        }
      }
      return impulse;
    }

    startDrone() {
      this.stopDrone();
      // C3 (Sa), G3 (Pa), C4 (Sa upper) gentle tanpura shimmer
      const freqs = [130.81, 196.0, 261.63];
      freqs.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        sub.type = 'triangle';
        sub.frequency.value = freq * 1.0018;

        filter.type = 'lowpass';
        filter.frequency.value = 520 + idx * 180;
        filter.Q.value = 1.4;

        gain.gain.value = idx === 0 ? 0.042 : idx === 1 ? 0.032 : 0.022;

        // Gentle breathing swell mimicking a resonant tanpura string
        lfo.type = 'sine';
        lfo.frequency.value = 0.14 + idx * 0.06;
        lfoGain.gain.value = gain.gain.value * 0.45;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        sub.start();
        lfo.start();

        this.droneNodes.push(osc, sub, lfo, gain, filter, lfoGain);
      });
    }

    stopDrone() {
      this.droneNodes.forEach((n) => {
        try {
          if (typeof n.stop === 'function') n.stop();
          n.disconnect();
        } catch (_) {}
      });
      this.droneNodes = [];
    }

    playBansuriNote(freq, startTime, duration, volume) {
      const osc = this.ctx.createOscillator();
      const breathOsc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      // Soft second harmonic for wooden flute warmth
      breathOsc.type = 'triangle';
      breathOsc.frequency.setValueAtTime(freq * 2, startTime);

      const breathGain = this.ctx.createGain();
      breathGain.gain.value = 0.08;

      // Delicate delayed vibrato
      vib.type = 'sine';
      vib.frequency.value = 4.6;
      vibGain.gain.setValueAtTime(0, startTime);
      vibGain.gain.linearRampToValueAtTime(freq * 0.008, startTime + duration * 0.45);
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.value = 1850;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.42, duration * 0.28));
      gain.gain.exponentialRampToValueAtTime(volume * 0.72, startTime + duration * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      breathOsc.connect(breathGain);
      breathGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      breathOsc.start(startTime);
      vib.start(startTime);

      const stopAt = startTime + duration + 0.08;
      osc.stop(stopAt);
      breathOsc.stop(stopAt);
      vib.stop(stopAt);
    }

    playPluckNote(freq, startTime, duration, volume) {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      overtone.type = 'sawtooth';
      overtone.frequency.setValueAtTime(freq * 2.002, startTime);

      const otGain = this.ctx.createGain();
      otGain.gain.value = 0.22;

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq * 2.4, startTime);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.1, startTime + duration);
      filter.Q.value = 2.0;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      overtone.connect(otGain);
      otGain.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + duration + 0.06);
      overtone.stop(startTime + duration + 0.06);
    }

    scheduleMelodyLoop() {
      // Auspicious Raga Bhupali (C D E G A) peaceful wedding phrases
      const notes = {
        S4: 261.63,
        R4: 293.66,
        G4: 329.63,
        P4: 392.0,
        D4: 440.0,
        S5: 523.25,
        R5: 587.33,
        G5: 659.25,
        P5: 783.99,
      };

      const phrases = [
        [
          ['G4', 1.8, 'b'], ['R4', 1.1, 'p'], ['S4', 2.1, 'b'],
          ['D4', 1.0, 'p'], ['S4', 1.2, 'p'], ['R4', 1.6, 'b'],
          ['G4', 2.4, 'b'],
        ],
        [
          ['G4', 1.4, 'p'], ['P4', 2.0, 'b'], ['D4', 1.6, 'b'],
          ['P4', 1.1, 'p'], ['G4', 1.2, 'p'], ['R4', 1.6, 'b'],
          ['S4', 2.6, 'b'],
        ],
        [
          ['P4', 1.5, 'p'], ['D4', 1.3, 'p'], ['S5', 2.4, 'b'],
          ['D4', 1.2, 'p'], ['P4', 1.6, 'b'], ['G4', 1.5, 'p'],
          ['P4', 2.2, 'b'],
        ],
        [
          ['S5', 1.7, 'b'], ['R5', 1.3, 'p'], ['G5', 2.2, 'b'],
          ['R5', 1.2, 'p'], ['S5', 1.5, 'b'], ['D4', 1.3, 'p'],
          ['P4', 1.5, 'b'], ['G4', 1.5, 'p'], ['R4', 1.4, 'p'], ['S4', 2.8, 'b'],
        ],
      ];

      const step = () => {
        if (!this.isPlaying || !this.ctx) return;
        const phrase = phrases[this.phraseIndex % phrases.length];
        const [noteKey, dur, inst] = phrase[this.noteIndex];
        const freq = notes[noteKey];
        const now = this.ctx.currentTime + 0.04;

        if (inst === 'b') {
          this.playBansuriNote(freq, now, dur * 1.18, 0.145);
          // Delicate accompanying pluck harmonic on long flute notes
          if (Math.random() > 0.35) {
            this.playPluckNote(freq * 0.5, now + 0.05, dur * 1.1, 0.048);
          }
        } else {
          this.playPluckNote(freq, now, dur * 1.35, 0.105);
        }

        this.noteIndex++;
        let delayMs = dur * 960;
        if (this.noteIndex >= phrase.length) {
          this.noteIndex = 0;
          this.phraseIndex++;
          delayMs += 720; // Peaceful breath between phrases
        }

        this.melodyTimer = setTimeout(step, delayMs);
      };

      step();
    }

    async play() {
      if (this.isPlaying) return;
      const hasCustom = await this.probeCustomAudio();

      if (hasCustom && this.customAudio) {
        try {
          await this.customAudio.play();
          this.isPlaying = true;
          this.emit();
          return;
        } catch (_) {
          // Browser blocked or MP3 missing/corrupt; fallback to synth
          this.mode = 'synth';
        }
      }

      this.ensureSynthContext();
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (_) {}
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.68, now + 1.4);

      this.isPlaying = true;
      this.startDrone();
      if (this.melodyTimer) clearTimeout(this.melodyTimer);
      this.scheduleMelodyLoop();
      this.emit();
    }

    pause() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      if (this.melodyTimer) {
        clearTimeout(this.melodyTimer);
        this.melodyTimer = null;
      }

      if (this.mode === 'custom' && this.customAudio) {
        this.customAudio.pause();
      } else if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        setTimeout(() => {
          if (!this.isPlaying) this.stopDrone();
        }, 500);
      }

      this.emit();
    }

    toggle() {
      if (this.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    }
  }

  window.royalMusic = new RoyalMusicPlayer();
})();
