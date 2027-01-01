window.DalsuGame = window.DalsuGame || {};

(function (G) {
  let ctx = null;
  let masterGain = null;
  let enabled = true;
  let currentBgm = null;
  let bgmTimer = null;
  let bgmStep = 0;
  let iosMediaUnlocked = false;
  let silentAudioEl = null;

  // Tiny 0.05s silent PCM WAV data URI: playing this once on user gesture switches iOS WebKit
  // from 'ambient' (muted by ringer switch) to 'playback' (game/YouTube audio channel)!
  const SILENT_WAV_URI = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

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

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        masterGain = ctx.createGain();
        // Gentle boost for mobile speakers while keeping plenty of headroom
        masterGain.gain.value = 1.25;
        masterGain.connect(ctx.destination);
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
    if (!enabled) return;
    activateIOSPlaybackSession();
    const c = ensureContext();
    if (!c) return;
    if (c.state && c.state !== 'running') {
      c.resume().catch(() => {});
    }
    // Play a 1-sample silent Web Audio buffer synchronously inside the user gesture (iOS Safari requirement!)
    try {
      const buf = c.createBuffer(1, 1, 22050);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(masterGain || c.destination);
      src.start(0);
    } catch (e) {}
  }

  // Global capture-phase gesture unlockers so ANY tap anywhere on iPhone/Android unlocks sound immediately!
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    const gestureUnlock = () => { if (enabled) unlock(); };
    ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'click', 'keydown'].forEach((evName) => {
      window.addEventListener(evName, gestureUnlock, { capture: true, passive: true });
    });
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && enabled && ctx && ctx.state !== 'running') {
          ctx.resume().catch(() => {});
        }
      });
    }
    window.addEventListener('pageshow', () => {
      if (enabled && ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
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

  function isEnabled() {
    return enabled;
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.14, delay = 0, slideTo = null) {
    const c = ensureContext();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainVal, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(masterGain || c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noiseBurst(duration, gainVal = 0.08, delay = 0) {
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
    g.connect(masterGain || c.destination);
    src.start(t0);
  }

  const SFX = {
    uiMove() { tone(520, 0.055, 'sine', 0.08, 0, 620); },
    uiOk() { tone(587, 0.08, 'triangle', 0.12, 0); tone(880, 0.12, 'triangle', 0.12, 0.06); },
    uiBack() { tone(440, 0.08, 'triangle', 0.1, 0, 310); },
    error() { tone(220, 0.12, 'sawtooth', 0.08, 0, 160); },
    jump() { tone(330, 0.14, 'sine', 0.13, 0, 660); },
    flutter() { tone(540, 0.08, 'sine', 0.09, 0, 780); tone(660, 0.08, 'sine', 0.07, 0.05, 860); },
    coin() { tone(987, 0.07, 'square', 0.07, 0); tone(1318, 0.16, 'square', 0.07, 0.06); },
    peach() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.13, 'triangle', 0.12, i * 0.055));
    },
    hurt() {
      tone(340, 0.16, 'sawtooth', 0.11, 0, 130);
      tone(240, 0.18, 'triangle', 0.11, 0.09, 110);
    },
    shoot() { tone(880, 0.1, 'sine', 0.1, 0, 420); tone(1180, 0.06, 'triangle', 0.07, 0.02, 700); },
    arrow() { noiseBurst(0.08, 0.08); tone(620, 0.09, 'triangle', 0.09, 0, 920); },
    monsterDefeat() {
      tone(300, 0.08, 'square', 0.07, 0, 520);
      tone(520, 0.12, 'triangle', 0.11, 0.06, 780);
    },
    gachaTick(pitch = 1) {
      tone(380 * pitch, 0.055, 'triangle', 0.11, 0, 460 * pitch);
    },
    gachaBounce() {
      tone(260, 0.11, 'sine', 0.14, 0, 520);
    },
    gachaPop() {
      noiseBurst(0.14, 0.13);
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.07));
    },
    buy() {
      tone(659, 0.08, 'triangle', 0.12, 0);
      tone(880, 0.09, 'triangle', 0.12, 0.07);
      tone(1174, 0.18, 'triangle', 0.14, 0.14);
    },
    bookAha() {
      [523, 659, 784, 1046, 1174, 1568].forEach((f, i) => tone(f, 0.18, 'sine', 0.12, i * 0.065));
    },
    disinfect() {
      noiseBurst(0.08, 0.06, 0);
      tone(680, 0.08, 'sine', 0.09, 0.05, 840);
      tone(520, 0.1, 'triangle', 0.09, 0.18, 660);
    },
    snack() {
      noiseBurst(0.06, 0.08, 0);
      noiseBurst(0.06, 0.08, 0.14);
      tone(620, 0.1, 'sine', 0.1, 0.26, 880);
    },
    sizzle() {
      noiseBurst(0.28, 0.07, 0);
      tone(523, 0.1, 'triangle', 0.1, 0.25);
      tone(784, 0.16, 'triangle', 0.11, 0.35);
    },
    syringe() {
      tone(760, 0.07, 'sine', 0.08, 0, 560);
      tone(523, 0.1, 'triangle', 0.11, 0.18);
      tone(784, 0.14, 'triangle', 0.11, 0.28);
      tone(1046, 0.18, 'triangle', 0.12, 0.4);
    },
    laser() {
      for (let i = 0; i < 8; i++) {
        tone(480 + i * 110, 0.12, 'sine', 0.09, i * 0.055, 620 + i * 120);
      }
    },
    ambulance() {
      tone(780, 0.22, 'sine', 0.11, 0);
      tone(585, 0.22, 'sine', 0.11, 0.22);
      tone(780, 0.22, 'sine', 0.11, 0.44);
      tone(585, 0.22, 'sine', 0.11, 0.66);
    },
    camera() {
      noiseBurst(0.05, 0.11, 0);
      tone(1200, 0.05, 'sine', 0.08, 0.02, 900);
    },
    skiStart() {
      [440, 554, 659, 880].forEach((f, i) => tone(f, 0.14, 'triangle', 0.13, i * 0.07));
    },
    superTransform() {
      // Speedy anime power-up whoosh -> glasses SHING! -> eye flash BOOM!
      tone(280, 0.28, 'sawtooth', 0.11, 0, 1120);
      noiseBurst(0.18, 0.1, 0.05);
      // Glasses glint SHING!
      tone(1480, 0.14, 'sine', 0.15, 0.34, 2200);
      tone(1975, 0.22, 'triangle', 0.14, 0.44, 2637);
      // Heroic transformation chord burst!
      [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {
        tone(f, 0.26, 'triangle', 0.13, 0.56 + i * 0.045);
      });
      noiseBurst(0.16, 0.12, 0.62);
    },
    zap() {
      noiseBurst(0.09, 0.12, 0);
      tone(1420, 0.07, 'sawtooth', 0.1, 0, 320);
      tone(980, 0.08, 'square', 0.07, 0.03, 1800);
    },
    superSmash() {
      noiseBurst(0.08, 0.1, 0);
      tone(420, 0.09, 'square', 0.09, 0, 960);
      tone(880, 0.12, 'triangle', 0.11, 0.04, 1320);
    },
    superLaser() {
      noiseBurst(0.22, 0.1, 0);
      tone(660, 0.26, 'sawtooth', 0.1, 0, 1560);
      tone(1320, 0.26, 'sine', 0.1, 0.03, 880);
    },
    superEnd() {
      [784, 659, 523].forEach((f, i) => tone(f, 0.13, 'triangle', 0.1, i * 0.08));
    },
    seatbeltClick() {
      // Crisp metallic "딸깍!" buckle snap + cheerful chime!
      tone(1180, 0.055, 'square', 0.11, 0, 1680);
      tone(1680, 0.08, 'triangle', 0.12, 0.05);
      tone(880, 0.12, 'sine', 0.1, 0.16, 1320);
    },
    carStart() {
      // Cute engine purr "부릉부릉!"
      tone(140, 0.22, 'sawtooth', 0.09, 0, 260);
      tone(180, 0.26, 'sawtooth', 0.1, 0.2, 340);
      tone(523, 0.12, 'triangle', 0.1, 0.44);
      tone(784, 0.18, 'triangle', 0.12, 0.52);
    },
    boatSplash() {
      noiseBurst(0.14, 0.09, 0);
      tone(380, 0.14, 'sine', 0.1, 0.04, 660);
    },
    endingFanfare() {
      [523, 659, 784, 1046, 987, 1046, 1318, 1568].forEach((f, i) => {
        tone(f, 0.28, 'triangle', 0.12, i * 0.11);
      });
    },
    riddleWrong() {
      // Cute comical playful "땡~" boing
      tone(320, 0.14, 'triangle', 0.13, 0, 220);
      tone(210, 0.22, 'triangle', 0.12, 0.14, 165);
    },
    clamCry() {
      // Comical cartoon sobbing waterfall sound ("으아아앙~ ㅠㅠ 훌쩍!")
      tone(660, 0.18, 'sine', 0.12, 0, 440);
      tone(580, 0.2, 'sine', 0.12, 0.18, 360);
      tone(520, 0.24, 'sine', 0.12, 0.38, 280);
      tone(440, 0.32, 'triangle', 0.11, 0.62, 220);
      noiseBurst(0.14, 0.06, 0.96); // cute sniffle!
    },
    craftDone() {
      // Magical jewelry workshop sparkle chime!
      [659, 880, 1046, 1318, 1568].forEach((f, i) => {
        tone(f, 0.2, 'triangle', 0.13, i * 0.075);
      });
      tone(2093, 0.32, 'sine', 0.1, 0.38);
    },
    campFirePop() {
      // Warm cozy wood crackle + gentle sizzling pop!
      noiseBurst(0.14, 0.06, 0);
      tone(420, 0.09, 'sine', 0.08, 0.04, 560);
      tone(660, 0.11, 'triangle', 0.08, 0.12, 820);
    },
    campLullaby() {
      // Twinkling music-box sleep chime!
      [659, 587, 523, 392, 523].forEach((f, i) => {
        tone(f, 0.26, 'sine', 0.09, i * 0.14);
      });
    },
    morningChime() {
      // Bright refreshing sunrise wake-up arpeggio!
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        tone(f, 0.2, 'triangle', 0.12, i * 0.07);
      });
    }
  };

  const BGM_PATTERNS = {
    village: { tempo: 340, notes: [523, 659, 784, 659, 587, 659, 523, 0, 440, 523, 659, 523, 587, 0, 523, 0] },
    cave: { tempo: 270, notes: [392, 440, 523, 440, 392, 330, 392, 0, 440, 523, 587, 523, 440, 392, 330, 0] },
    mountain: { tempo: 230, notes: [523, 587, 659, 784, 659, 784, 880, 0, 784, 659, 587, 659, 784, 0, 523, 0] },
    ski: { tempo: 210, notes: [523, 659, 784, 1046, 880, 784, 659, 784, 587, 784, 880, 1046, 784, 659, 523, 0] },
    ocean: { tempo: 240, notes: [440, 523, 659, 784, 880, 784, 659, 523, 587, 659, 784, 659, 523, 440, 523, 0] },
    ending: { tempo: 380, notes: [523, 659, 784, 1046, 880, 784, 659, 0, 587, 659, 784, 659, 523, 0, 523, 0] },
    super: { tempo: 145, notes: [523, 659, 784, 1046, 784, 1046, 1318, 1046, 587, 784, 880, 1174, 880, 1174, 1568, 1318] },
    gacha: { tempo: 260, notes: [523, 0, 659, 0, 784, 659, 880, 784, 659, 784, 1046, 0, 784, 659, 523, 0] },
    hospital: { tempo: 400, notes: [523, 587, 659, 0, 784, 659, 587, 0, 440, 523, 587, 0, 523, 0, 0, 0] },
    camping: { tempo: 440, notes: [523, 659, 784, 0, 659, 587, 523, 0, 440, 523, 659, 0, 587, 523, 392, 0] },
    shop: { tempo: 310, notes: [659, 784, 880, 784, 659, 587, 523, 587, 659, 784, 1046, 880, 784, 0, 659, 0] }
  };

  function playBgm(name) {
    if (currentBgm === name && bgmTimer) return;
    stopBgm();
    currentBgm = name;
    if (!enabled) return;
    const pat = BGM_PATTERNS[name];
    if (!pat) return;
    bgmStep = 0;
    bgmTimer = setInterval(() => {
      if (!enabled || !ctx || ctx.state !== 'running') return;
      const freq = pat.notes[bgmStep % pat.notes.length];
      bgmStep++;
      if (freq > 0) {
        tone(freq, pat.tempo / 1000 * 0.72, 'triangle', 0.062);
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
    unlock,
    setEnabled,
    isEnabled,
    sfx: SFX,
    playBgm,
    stopBgm
  };
})(window.DalsuGame);
