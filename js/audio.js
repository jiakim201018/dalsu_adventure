window.DalsuGame = window.DalsuGame || {};

(function (G) {
  let ctx = null;
  let masterGain = null;
  let sfxBus = null;
  let bgmBus = null;
  let effectsOutput, musicOutput;
  let musicOn=true, effectsOn=true;
  let enabled = true;
  let currentBgm = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let iosMediaUnlocked = false;
  let silentAudioEl = null;
  let lastStarSfxMs = 0;
  let starPitchStep = 0;
  let lastStarResetMs = 0;

  // Tiny 0.05s silent PCM WAV data URI: switches iOS WebKit to 'playback' media channel!
  const SILENT_WAV_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  // Musical note frequency table (Hz) for rich, tuneful 2-voice hummable melodies!
  const N = {
    _: 0,
    G2: 98.0, A2: 110.0, Bb2: 116.54, B2: 123.47,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Gs4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
    C6: 1046.5, D6: 1174.66, E6: 1318.51
  };

  function activateIOSPlaybackSession() {
    try {
      if (navigator && navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) {}

    if (iosMediaUnlocked) return;
    try {
      if (!silentAudioEl && typeof Audio !== 'undefined') {
        silentAudioEl = new Audio(SILENT_WAV_URI);
        silentAudioEl.setAttribute('playsinline', '');
        silentAudioEl.playsInline = true;
        silentAudioEl.volume = 0.01;
      }
      if (silentAudioEl) {
        const p = silentAudioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            iosMediaUnlocked = true;
            try { silentAudioEl.pause(); silentAudioEl.currentTime = 0; } catch (e) {}
          }).catch(() => {});
        } else {
          iosMediaUnlocked = true;
        }
      }
    } catch (e) {}
  }

  let suspended=false;
  function suspend(flag) {
    suspended=flag;
    if(!ctx) return;
    if(flag) ctx.suspend().catch(()=>{});
    else if(enabled) ctx.resume().catch(()=>{});
  }
  function ensureContext() {
    if(suspended) return null;
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.value = 1.18;

        // Soft limiter / compressor so overlapping stars & skills stay velvety, never harsh!
        let dest = ctx.destination;
        if (typeof ctx.createDynamicsCompressor === 'function') {
          const comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 4;
          comp.attack.value = 0.005;
          comp.release.value = 0.14;
          masterGain.connect(comp);
          comp.connect(dest);
        } else {
          masterGain.connect(dest);
        }

        effectsOutput=ctx.createGain();
        musicOutput=ctx.createGain();
        effectsOutput.gain.value=effectsOn?1:0;
        musicOutput.gain.value=musicOn?1:0;
        effectsOutput.connect(masterGain);
        musicOutput.connect(masterGain);

        // Warm low-pass filters: removes harsh high-frequency buzz on phone & PC speakers!
        if (typeof ctx.createBiquadFilter === 'function') {
          sfxBus = ctx.createBiquadFilter();
          sfxBus.type = 'lowpass';
          sfxBus.frequency.value = 3200;
          sfxBus.Q.value = 0.6;
          sfxBus.connect(effectsOutput);

          bgmBus = ctx.createBiquadFilter();
          bgmBus.type = 'lowpass';
          bgmBus.frequency.value = 1850;
          bgmBus.Q.value = 0.5;
          bgmBus.connect(musicOutput);
        } else {
          sfxBus = effectsOutput;
          bgmBus = musicOutput;
        }
      } catch (e) {
        return null;
      }
    }
    if (ctx.state && ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    if (!enabled || suspended) return;
    // A silent HTML media element competes with our own Android WebView for
    // audio focus on the very first touch. Android only needs Web Audio.
    if (window.Capacitor?.getPlatform?.() !== 'android') activateIOSPlaybackSession();
    const c = ensureContext();
    if (!c) return;
    if (c.state && c.state !== 'running') {
      c.resume().catch(() => {});
    }
    try {
      const buf = c.createBuffer(1, 1, 22050);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(masterGain || c.destination);
      src.start(0);
    } catch (e) {}
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    const gestureUnlock = () => { if (enabled) unlock(); };
    ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'click', 'keydown'].forEach((evName) => {
      window.addEventListener(evName, gestureUnlock, { capture: true, passive: true });
    });
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && !suspended && enabled && ctx && ctx.state !== 'running') {
          ctx.resume().catch(() => {});
        }
      });
    }
    window.addEventListener('pageshow', () => {
      if (!suspended && enabled && ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    });
  }

  function setEnabled(flag) {
    enabled = !!flag;
    if (!enabled) {
      stopBgm();
    } else {
      unlock();
      if (currentBgm) {
        const name = currentBgm;
        currentBgm = null;
        playBgm(name);
      }
    }
  }

  function setMix(music,effects) {
    musicOn=music; effectsOn=effects;
    if(musicOutput) musicOutput.gain.setTargetAtTime(music?1:0,ctx.currentTime,.018);
    if(effectsOutput) effectsOutput.gain.setTargetAtTime(effects?1:0,ctx.currentTime,.018);
    if(enabled !== (music || effects)) setEnabled(music || effects);
  }

  function isEnabled() {
    return enabled;
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.12, delay = 0, slideTo = null, bus = null) {
    const c = ensureContext();
    if (!c || !freq || freq <= 0) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + duration);
    }
    const atk = Math.min(0.018, duration * 0.2);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(bus || sfxBus || masterGain || c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  // Warm bell/marimba note helper for pleasant, non-fatiguing musical chimes!
  function bellTone(freq, duration, gainVal = 0.09, delay = 0, bus = null) {
    tone(freq, duration, 'sine', gainVal, delay, null, bus);
    tone(freq * 2, duration * 0.42, 'sine', gainVal * 0.18, delay, null, bus);
  }

  function noiseBurst(duration, gainVal = 0.07, delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const g = c.createGain();
    const t0 = c.currentTime + delay;
    g.gain.setValueAtTime(gainVal, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(g);
    g.connect(sfxBus || masterGain || c.destination);
    src.start(t0);
  }

  // Pentatonic cozy marimba pitches for satisfying, silky star-candy ribbons (never shrill!)
  const STAR_SCALE = [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, N.A5, N.G5];

  const SFX = {
    uiMove() { tone(520, 0.055, 'sine', 0.075, 0, 600); },
    uiOk() { bellTone(N.D5, 0.10, 0.10, 0); bellTone(N.A5, 0.15, 0.10, 0.055); },
    uiBack() { tone(440, 0.08, 'sine', 0.09, 0, 320); },
    error() { tone(220, 0.12, 'triangle', 0.09, 0, 160); },
    jump() { tone(330, 0.14, 'sine', 0.12, 0, 640); },
    flutter() { tone(520, 0.09, 'sine', 0.085, 0, 740); tone(640, 0.09, 'sine', 0.07, 0.05, 820); },
    // Soft warm marimba-bell coin pickup (replaces harsh high square wave!)
    coin() {
      const now = Date.now();
      if (now - lastStarSfxMs < 42) return;
      lastStarSfxMs = now;
      bellTone(N.E5, 0.09, 0.085, 0);
      bellTone(N.A5, 0.14, 0.08, 0.045);
    },
    // Dreamy ascending crystal-marimba pop for Ice Kingdom star-candies & Ocean star-pearls!
    starCandy(comboHint = 0) {
      const now = Date.now();
      if (now - lastStarSfxMs < 48) return; // Prevents clipping when vacuuming many gems at once!
      if (now - lastStarResetMs > 950) starPitchStep = 0;
      lastStarSfxMs = now;
      lastStarResetMs = now;

      const idx = comboHint > 0
        ? (comboHint - 1) % STAR_SCALE.length
        : (starPitchStep++) % STAR_SCALE.length;
      const baseFreq = STAR_SCALE[idx];
      // Warm silky body + gentle crystal shimmer (zero piercing edge!)
      tone(baseFreq, 0.13, 'sine', 0.095, 0, baseFreq * 1.03);
      tone(baseFreq * 1.5, 0.08, 'sine', 0.032, 0.025);
    },
    bigStar() {
      // Sparkling warm triad bloom for Big Stars!
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bellTone(f, 0.18, 0.09, i * 0.042));
    },
    peach() {
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bellTone(f, 0.16, 0.10, i * 0.055));
    },
    hurt() {
      tone(320, 0.16, 'triangle', 0.11, 0, 140);
      tone(220, 0.18, 'sine', 0.10, 0.08, 115);
    },
    shoot() { tone(740, 0.09, 'sine', 0.085, 0, 420); tone(980, 0.055, 'triangle', 0.055, 0.02, 660); },
    arrow() { noiseBurst(0.07, 0.065); tone(580, 0.09, 'triangle', 0.085, 0, 860); },
    monsterDefeat() {
      tone(320, 0.08, 'triangle', 0.08, 0, 520);
      bellTone(N.G5, 0.13, 0.09, 0.05);
    },
    gachaTick(pitch = 1) {
      tone(380 * pitch, 0.055, 'triangle', 0.10, 0, 460 * pitch);
    },
    gachaBounce() {
      tone(260, 0.11, 'sine', 0.13, 0, 500);
    },
    gachaPop() {
      noiseBurst(0.12, 0.10);
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bellTone(f, 0.24, 0.11, i * 0.065));
    },
    buy() {
      bellTone(N.E5, 0.10, 0.10, 0);
      bellTone(N.A5, 0.11, 0.10, 0.07);
      bellTone(N.D6, 0.20, 0.11, 0.14);
    },
    bookAha() {
      [N.C5, N.E5, N.G5, N.C6, N.D6, N.E6].forEach((f, i) => bellTone(f, 0.19, 0.095, i * 0.06));
    },
    disinfect() {
      noiseBurst(0.07, 0.05, 0);
      tone(640, 0.08, 'sine', 0.08, 0.05, 800);
      tone(520, 0.10, 'triangle', 0.08, 0.18, 660);
    },
    snack() {
      noiseBurst(0.05, 0.07, 0);
      noiseBurst(0.05, 0.07, 0.14);
      bellTone(N.E5, 0.12, 0.09, 0.24);
    },
    sizzle() {
      noiseBurst(0.24, 0.06, 0);
      bellTone(N.C5, 0.12, 0.085, 0.22);
      bellTone(N.G5, 0.17, 0.095, 0.32);
    },
    syringe() {
      tone(720, 0.07, 'sine', 0.075, 0, 540);
      [N.C5, N.G5, N.C6].forEach((f, i) => bellTone(f, 0.15, 0.095, 0.16 + i * 0.09));
    },
    laser() {
      for (let i = 0; i < 8; i++) {
        tone(460 + i * 95, 0.12, 'sine', 0.075, i * 0.055, 580 + i * 105);
      }
    },
    ambulance() {
      tone(740, 0.20, 'sine', 0.095, 0);
      tone(560, 0.20, 'sine', 0.095, 0.21);
      tone(740, 0.20, 'sine', 0.095, 0.42);
      tone(560, 0.20, 'sine', 0.095, 0.63);
    },
    camera() {
      noiseBurst(0.045, 0.09, 0);
      tone(1080, 0.05, 'sine', 0.07, 0.02, 820);
    },
    skiStart() {
      [N.A4, N.Cs5, N.E5, N.A5].forEach((f, i) => bellTone(f, 0.16, 0.10, i * 0.07));
    },
    superTransform() {
      tone(280, 0.26, 'triangle', 0.11, 0, 960);
      noiseBurst(0.14, 0.08, 0.05);
      bellTone(N.G5, 0.16, 0.12, 0.34);
      bellTone(N.C6, 0.22, 0.12, 0.44);
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bellTone(f, 0.26, 0.11, 0.56 + i * 0.05));
    },
    zap() {
      noiseBurst(0.07, 0.09, 0);
      tone(1040, 0.07, 'triangle', 0.09, 0, 360);
      tone(780, 0.08, 'sine', 0.07, 0.03, 1280);
    },
    superSmash() {
      noiseBurst(0.06, 0.075, 0);
      tone(380, 0.08, 'triangle', 0.085, 0, 780);
      bellTone(N.A5, 0.11, 0.08, 0.03);
    },
    superLaser() {
      noiseBurst(0.18, 0.08, 0);
      tone(580, 0.24, 'triangle', 0.09, 0, 1180);
      tone(980, 0.24, 'sine', 0.08, 0.03, 720);
    },
    superEnd() {
      [N.G5, N.E5, N.C5].forEach((f, i) => bellTone(f, 0.16, 0.09, i * 0.08));
    },
    seatbeltClick() {
      tone(980, 0.05, 'triangle', 0.095, 0, 1380);
      bellTone(N.G5, 0.10, 0.10, 0.05);
      bellTone(N.C6, 0.14, 0.09, 0.14);
    },
    carStart() {
      tone(140, 0.20, 'triangle', 0.10, 0, 240);
      tone(180, 0.24, 'triangle', 0.10, 0.18, 310);
      bellTone(N.C5, 0.14, 0.09, 0.42);
      bellTone(N.G5, 0.20, 0.10, 0.50);
    },
    boatSplash() {
      noiseBurst(0.12, 0.075, 0);
      tone(360, 0.14, 'sine', 0.09, 0.04, 600);
    },
    endingFanfare() {
      [N.C5, N.E5, N.G5, N.C6, N.B5, N.C6, N.D6, N.E6].forEach((f, i) => bellTone(f, 0.30, 0.105, i * 0.11));
    },
    riddleWrong() {
      tone(320, 0.14, 'triangle', 0.11, 0, 220);
      tone(210, 0.22, 'sine', 0.10, 0.14, 165);
    },
    clamCry() {
      tone(640, 0.18, 'sine', 0.10, 0, 440);
      tone(560, 0.20, 'sine', 0.10, 0.18, 360);
      tone(500, 0.24, 'sine', 0.10, 0.38, 280);
      tone(420, 0.32, 'triangle', 0.095, 0.62, 220);
      noiseBurst(0.12, 0.05, 0.96);
    },
    craftDone() {
      [N.E5, N.A5, N.C6, N.E6].forEach((f, i) => bellTone(f, 0.24, 0.105, i * 0.075));
    },
    campFirePop() {
      noiseBurst(0.11, 0.05, 0);
      tone(400, 0.09, 'sine', 0.075, 0.04, 520);
      bellTone(N.E5, 0.12, 0.075, 0.10);
    },
    campLullaby() {
      [N.A4, N.G4, N.F4, N.C4, N.F4].forEach((f, i) => bellTone(f, 0.30, 0.085, i * 0.15));
    },
    morningChime() {
      [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bellTone(f, 0.22, 0.10, i * 0.07));
    }
  };

  /* =====================================================================
   * HUMMABLE 32-STEP 2-VOICE ORIGINAL THEME SOUNDTRACKS!
   * Warm melody + gentle acoustic bass routed through soft 1850Hz filter
   * so every world has a distinct, memorable mood that is never noisy!
   * ===================================================================== */
  const BGM_PATTERNS = {
    // 🏡 Sunny Village: Warm cheerful whistle/marimba stroll (C Major)
    village: {
      tempo: 250, wave: 'sine', vol: 0.052, bassVol: 0.036,
      melody: [
        N.G4, N.E4, N.C5, N._,  N.A4, N.G4, N.E4, N._,
        N.F4, N.A4, N.G4, N.E4, N.D4, N._,  N.G4, N._,
        N.G4, N.E4, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4,
        N.G4, N.E4, N.F4, N.D4, N.C4, N._,  N._,  N._
      ],
      bass: [
        N.C3, N._,  N.G3, N._,  N.A2, N._,  N.E3, N._,
        N.F3, N._,  N.C3, N._,  N.G2, N._,  N.D3, N._,
        N.C3, N._,  N.G3, N._,  N.A2, N._,  N.F3, N._,
        N.G2, N._,  N.G3, N._,  N.C3, N._,  N._,  N._
      ]
    },
    // ⛰️ World 1 Crystal Cave: Curious, cute twinkling cavern adventure (A Minor / Dorian)
    cave: {
      tempo: 235, wave: 'triangle', vol: 0.044, bassVol: 0.038,
      melody: [
        N.A4, N._,  N.C5, N.E5, N.D5, N.C5, N.B4, N._,
        N.G4, N._,  N.B4, N.D5, N.C5, N.B4, N.A4, N._,
        N.F4, N.A4, N.C5, N.D5, N.E5, N._,  N.C5, N.A4,
        N.B4, N.C5, N.B4, N.G4, N.A4, N._,  N._,  N._
      ],
      bass: [
        N.A2, N._,  N.E3, N._,  N.A2, N._,  N.E3, N._,
        N.G2, N._,  N.D3, N._,  N.G2, N._,  N.D3, N._,
        N.F3, N._,  N.C3, N._,  N.A2, N._,  N.E3, N._,
        N.E3, N._,  N.G2, N._,  N.A2, N._,  N._,  N._
      ]
    },
    // 🚗 World 2 Sunny Mountain Car: Breezy upbeat road-trip pop! (G Major)
    mountain: {
      tempo: 195, wave: 'triangle', vol: 0.046, bassVol: 0.038,
      melody: [
        N.B4, N.D5, N.G5, N._,  N.E5, N.D5, N.B4, N._,
        N.A4, N.B4, N.C5, N.E5, N.D5, N._,  N._,  N._,
        N.B4, N.D5, N.G5, N.A5, N.G5, N.E5, N.D5, N.B4,
        N.C5, N.E5, N.D5, N.A4, N.G4, N._,  N._,  N._
      ],
      bass: [
        N.G2, N._,  N.D3, N._,  N.E3, N._,  N.B2, N._,
        N.C3, N._,  N.G3, N._,  N.D3, N._,  N.A2, N._,
        N.G2, N._,  N.D3, N._,  N.E3, N._,  N.G3, N._,
        N.C3, N._,  N.D3, N._,  N.G2, N._,  N._,  N._
      ]
    },
    // ⛷️ World 3 Ice Kingdom Ski: Sparkling winter celesta gliding waltz-run! (F Major)
    ski: {
      tempo: 190, wave: 'sine', vol: 0.052, bassVol: 0.036,
      melody: [
        N.C5, N.F5, N.A5, N._,  N.G5, N.F5, N.D5, N._,
        N.C5, N.D5, N.F5, N.A5, N.G5, N._,  N._,  N._,
        N.A5, N.G5, N.F5, N.G5, N.A5, N.F5, N.D5, N.C5,
        N.D5, N.F5, N.G5, N.E5, N.F5, N._,  N._,  N._
      ],
      bass: [
        N.F3, N._,  N.C3, N._,  N.Bb2, N._, N.F3, N._,
        N.A2, N._,  N.D3, N._,  N.C3, N._,  N.G3, N._,
        N.F3, N._,  N.C3, N._,  N.D3, N._,  N.Bb2, N._,
        N.G3, N._,  N.C3, N._,  N.F3, N._,  N._,  N._
      ]
    },
    // ⛵ World 4 Ocean Voyage: Soaring, heroic grand-adventure sea melody! (D Major)
    ocean: {
      tempo: 205, wave: 'triangle', vol: 0.048, bassVol: 0.040,
      melody: [
        N.D5, N._,  N.Fs5, N.A5, N.B5, N.A5, N.Fs5, N._,
        N.G5, N.Fs5, N.E5, N.D5, N.E5, N._,  N._,   N._,
        N.D5, N.Fs5, N.A5, N.B5, N.A5, N.G5, N.Fs5, N.D5,
        N.E5, N.G5,  N.Fs5, N.E5, N.D5, N._, N._,   N._
      ],
      bass: [
        N.D3, N._,  N.A2, N._,  N.B2, N._,  N.Fs3, N._,
        N.G2, N._,  N.D3, N._,  N.A2, N._,  N.E3,  N._,
        N.D3, N._,  N.A2, N._,  N.G2, N._,  N.B2,  N._,
        N.G2, N._,  N.A2, N._,  N.D3, N._,  N._,   N._
      ]
    },
    // ⚡ Super Professor Mode: Bright, exciting heroic rush (smooth bell-synth, never noisy!)
    super: {
      tempo: 150, wave: 'triangle', vol: 0.052, bassVol: 0.040,
      melody: [
        N.C5, N.E5, N.G5, N.C6, N.B5, N.G5, N.A5, N._,
        N.F5, N.A5, N.C6, N.B5, N.A5, N.G5, N._,  N._,
        N.E5, N.G5, N.C6, N.D6, N.C6, N.A5, N.G5, N.E5,
        N.F5, N.A5, N.G5, N.B5, N.C6, N._,  N._,  N._
      ],
      bass: [
        N.C3, N.G3, N.C3, N.G3, N.A2, N.E3, N.A2, N.E3,
        N.F3, N.C3, N.F3, N.C3, N.G2, N.D3, N.G2, N.D3,
        N.C3, N.G3, N.A2, N.E3, N.F3, N.C3, N.G2, N.D3,
        N.F3, N.G3, N.G2, N.D3, N.C3, N._,  N._,  N._
      ]
    },
    // 🏕️ Cozy Campfire Lullaby: Soft warm music-box night melody (F Major)
    camping: {
      tempo: 360, wave: 'sine', vol: 0.046, bassVol: 0.030,
      melody: [
        N.A4, N._,  N.C5, N._,  N.G4, N.A4, N.F4, N._,
        N.D4, N.F4, N.A4, N._,  N.G4, N._,  N._,  N._,
        N.C5, N._,  N.A4, N.G4, N.F4, N.D4, N.C4, N._,
        N.D4, N.G4, N.E4, N._,  N.F4, N._,  N._,  N._
      ],
      bass: [
        N.F3, N._,  N._,  N._,  N.C3, N._,  N._,  N._,
        N.Bb2, N._, N._,  N._,  N.C3, N._,  N._,  N._,
        N.A2, N._,  N._,  N._,  N.D3, N._,  N._,  N._,
        N.G2, N._,  N.C3, N._,  N.F3, N._,  N._,  N._
      ]
    },
    // 🎁 Giant Gacha: Playful bouncy carnival melody!
    gacha: {
      tempo: 225, wave: 'sine', vol: 0.050, bassVol: 0.034,
      melody: [
        N.E5, N._,  N.G5, N._,  N.C5, N.E5, N.G5, N.A5,
        N.G5, N.E5, N.D5, N.F5, N.E5, N._,  N._,  N._,
        N.F5, N.A5, N.G5, N.E5, N.D5, N.F5, N.E5, N.C5,
        N.D5, N.E5, N.G5, N.B4, N.C5, N._,  N._,  N._
      ],
      bass: [
        N.C3, N._,  N.G3, N._,  N.C3, N._,  N.G3, N._,
        N.G2, N._,  N.D3, N._,  N.C3, N._,  N.G3, N._,
        N.F3, N._,  N.C3, N._,  N.G2, N._,  N.C3, N._,
        N.G2, N._,  N.G3, N._,  N.C3, N._,  N._,  N._
      ]
    },
    // 🏥 Hospital: Gentle, warm comforting chime
    hospital: {
      tempo: 330, wave: 'sine', vol: 0.044, bassVol: 0.028,
      melody: [
        N.E4, N.G4, N.C5, N._,  N.B4, N.A4, N.G4, N._,
        N.F4, N.A4, N.G4, N.E4, N.D4, N._,  N._,  N._,
        N.E4, N.G4, N.C5, N.D5, N.C5, N.A4, N.G4, N._,
        N.F4, N.E4, N.D4, N.G4, N.C4, N._,  N._,  N._
      ],
      bass: [
        N.C3, N._,  N._,  N._,  N.E3, N._,  N._,  N._,
        N.F3, N._,  N._,  N._,  N.G2, N._,  N._,  N._,
        N.A2, N._,  N._,  N._,  N.F3, N._,  N._,  N._,
        N.G2, N._,  N.G3, N._,  N.C3, N._,  N._,  N._
      ]
    },
    // 🛍️ Shop & Interior: Jaunty boutique stroll!
    shop: {
      tempo: 255, wave: 'sine', vol: 0.048, bassVol: 0.032,
      melody: [
        N.G4, N.B4, N.D5, N.B4, N.E5, N._,  N.D5, N._,
        N.C5, N.A4, N.B4, N.G4, N.A4, N._,  N._,  N._,
        N.G4, N.B4, N.D5, N.G5, N.E5, N.D5, N.B4, N.A4,
        N.C5, N.B4, N.A4, N.Fs4, N.G4, N._, N._,  N._
      ],
      bass: [
        N.G2, N._,  N.D3, N._,  N.C3, N._,  N.G3, N._,
        N.A2, N._,  N.E3, N._,  N.D3, N._,  N.A2, N._,
        N.G2, N._,  N.D3, N._,  N.C3, N._,  N.E3, N._,
        N.A2, N._,  N.D3, N._,  N.G2, N._,  N._,  N._
      ]
    },
    // 💖 Happy Family Ending: Heartwarming storybook love theme (F Major)
    ending: {
      tempo: 320, wave: 'sine', vol: 0.052, bassVol: 0.034,
      melody: [
        N.C5, N.D5, N.F5, N._,  N.A5, N.G5, N.F5, N._,
        N.D5, N.F5, N.G5, N.A5, N.G5, N._,  N._,  N._,
        N.C5, N.F5, N.A5, N.Bb5, N.A5, N.G5, N.F5, N.D5,
        N.C5, N.F5, N.G5, N.E5, N.F5, N._,  N._,  N._
      ],
      bass: [
        N.F3, N._,  N.C3, N._,  N.D3, N._,  N.A2, N._,
        N.Bb2, N._, N.F3, N._,  N.C3, N._,  N.G3, N._,
        N.F3, N._,  N.A2, N._,  N.Bb2, N._, N.D3, N._,
        N.G2, N._,  N.C3, N._,  N.F3, N._,  N._,  N._
      ]
    }
  };

  function playBgm(name) {
    if (currentBgm === name && bgmTimer) return;
    stopBgm();
    currentBgm = name;
    if (!enabled) return;
    const pat = BGM_PATTERNS[name];
    if (!pat) return;
    bgmStep = 0;
    const len = pat.melody.length;
    bgmTimer = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      const idx = bgmStep % len;
      bgmStep++;
      const stepSec = pat.tempo / 1000;
      const melFreq = pat.melody[idx];
      const bassFreq = pat.bass ? pat.bass[idx] : 0;

      if (melFreq > 0) {
        // Warm expressive melody note + whisper-soft octave shimmer for crystal/winter/camping charm!
        tone(melFreq, stepSec * 1.15, pat.wave || 'sine', pat.vol || 0.048, 0, null, bgmBus);
        if (name === 'ski' || name === 'camping' || name === 'ending') {
          tone(melFreq * 2, stepSec * 0.55, 'sine', (pat.vol || 0.048) * 0.16, 0, null, bgmBus);
        }
      }
      if (bassFreq > 0) {
        // Soft rounded acoustic bass warmth underneath!
        tone(bassFreq, stepSec * 1.75, 'sine', pat.bassVol || 0.034, 0, null, bgmBus);
      }
    }, pat.tempo);
  }

  function stopBgm() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  G.Audio = {
    suspend,
    unlock,
    setEnabled,
    setMix,
    isEnabled,
    sfx: SFX,
    playBgm,
    stopBgm
  };
})(window.DalsuGame);
