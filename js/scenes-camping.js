window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  /* =====================================================================
   * 4-WORLD COZY CAMPING RANDOM EVENT SCENE (별빛 모닥불 캠핑 & 잠자리!)
   * - Randomly appears when moving onto a stage:
   *   "오늘은 시간이 늦어 캠핑하고 가시겠습니까?"
   * - If accepted:
   *   Act 1 (cook):    Theme campfire cooking with sparks & steam!
   *   Act 2 (eat):     Eating the world's special camp dinner happily!
   *   Act 3 (sleep):   Tucked into cozy sleeping bag under starry night + Zzz!
   *   Act 4 (morning): Refreshing sunrise + Full Energy Heal + +25원 bonus -> launch stage!
   * ===================================================================== */
  const CAMP_THEMES = {
    cave: {
      world: 1,
      title: '💎 신비의 수정 동굴 캠핑',
      shelterName: '별빛 수정 텐트',
      dishId: 'cave_fondue',
      dishEmoji: '🍄',
      dishName: '수정 버섯 치즈 전골 & 구운 마시멜로',
      promptSub: '반짝이는 수정 동굴 아지트에서 보글보글 버섯 치즈 전골 먹고 푹 쉴까요?',
      cookLine: '보글보글~ 수정 동굴 모닥불에 버섯 전골이랑 마시멜로 굽는 중! 🔥',
      eatLine: '으음~ 치즈가 쭉 늘어나고 마시멜로가 달콤해!! 🍄✨',
      sleepLine: '수정 불빛이 은은해서 너무 포근해… 잘 자요 하롱이… 💤',
      morningLine: '반짝이는 아침! 에너지 풀 충전 완료! 동굴 탐험 출발!! ⛰️',
      bagColor: '#c084fc',
      bagTrim: '#f5d0fe',
      capColor: '#a855f7',
      skyNight: ['#1e1b4b', '#312e81', '#4c1d95'],
      skySunset: ['#312e81', '#7e22ce', '#f472b6'],
      skyMorning: ['#6366f1', '#f9a8d4', '#fef08a'],
      groundColor: '#475569',
      groundTop: '#64748b'
    },
    mountain: {
      world: 2,
      title: '🌲 별빛 푸른 산 캠핑',
      shelterName: '자동차 캠핑 & 인디언 텐트',
      dishId: 'mountain_bbq',
      dishEmoji: '🍠',
      dishName: '모닥불 달콤 군고구마 & 꼬치 바비큐',
      promptSub: '별 쏟아지는 산속 캠핑장에서 모닥불 군고구마와 꼬치구이 먹고 푹 쉴까요?',
      cookLine: '지글지글~ 장작불에 호일 군고구마랑 알록달록 꼬치 굽는 중! 🔥',
      eatLine: '호호~ 노릇노릇 군고구마랑 소시지 꼬치 진짜 꿀맛이야!! 🍠♥',
      sleepLine: '솔향기 솔솔~ 별빛 보면서 차박 캠핑 너무 행복해… 💤',
      morningLine: '상쾌한 산속 아침! 에너지 꽉 채웠어! 자동차 출발!! 🚗',
      bagColor: '#4ade80',
      bagTrim: '#bbf7d0',
      capColor: '#22c55e',
      skyNight: ['#0f172a', '#1e3a5f', '#312e81'],
      skySunset: ['#4338ca', '#fb7185', '#fdba74'],
      skyMorning: ['#38bdf8', '#fde68a', '#fef9c3'],
      groundColor: '#15803d',
      groundTop: '#22c55e'
    },
    ice: {
      world: 3,
      title: '❄️ 오로라 얼음왕국 이글루 캠핑',
      shelterName: '아늑한 눈꽃 이글루',
      dishId: 'ice_stew',
      dishEmoji: '🍲',
      dishName: '따끈따끈 눈꽃 크림 스튜 & 핫초코',
      promptSub: '오로라가 춤추는 이글루 앞에서 따끈한 크림 스튜와 마시멜로 핫초코 먹을까요?',
      cookLine: '모락모락~ 오로라 아래 화로에 따끈한 크림 스튜 끓이는 중! 🔥',
      eatLine: '호로록~ 마시멜로 핫초코랑 크림 스튜 먹으니까 몸이 사르르 녹아!! ☕♥',
      sleepLine: '폭신한 솜이불 침낭이 따뜻해… 오로라 꿈꿀래… 💤',
      morningLine: '반짝이는 눈꽃 아침! 힘 100%! 눈썰매 타러 슝~ 출발!! 🛷',
      bagColor: '#38bdf8',
      bagTrim: '#e0f2fe',
      capColor: '#0284c7',
      skyNight: ['#0f172a', '#1e1b4b', '#0c4a6e'],
      skySunset: ['#1e1b4b', '#6366f1', '#f9a8d4'],
      skyMorning: ['#0284c7', '#bae6fd', '#fef3c7'],
      groundColor: '#bae6fd',
      groundTop: '#f8fafc'
    },
    ocean: {
      world: 4,
      title: '🌊 달빛 야자수 해변 캠핑',
      shelterName: '야자수 해변 텐트 & 하롱이 배',
      dishId: 'ocean_shrimp',
      dishEmoji: '🦐',
      dishName: '해변 모닥불 버터 새우구이 & 파인애플 주스',
      promptSub: '파도 소리 들리는 모래사장에서 모닥불 버터 새우구이 먹고 별 보며 잘까요?',
      cookLine: '치이익~ 해변 모닥불 석쇠에 통통한 버터 새우 굽는 중! 🔥',
      eatLine: '우와아~ 고소한 버터 새우에 시원한 파인애플 주스 최고야!! 🦐🍍',
      sleepLine: '철썩철썩 파도 소리가 자장가 같아… 달빛 아래 쿨쿨… 💤',
      morningLine: '눈부신 바다 아침! 에너지 만땅! 보물섬 항해 출발!! ⛵',
      bagColor: '#fb7185',
      bagTrim: '#fecdd3',
      capColor: '#f43f5e',
      skyNight: ['#0c4a6e', '#1e3a8a', '#1e1b4b'],
      skySunset: ['#6d28d9', '#f43f5e', '#fbbf24'],
      skyMorning: ['#0ea5e9', '#fdba74', '#fef08a'],
      groundColor: '#f59e0b',
      groundTop: '#fde68a'
    }
  };

  // Track random trigger pacing across the session so camping feels delightful & natural!
  let tripsSinceCamp = 1; // Starts at 1 so first/second departure has a welcoming chance
  let justCampedCooldown = false;

  function shouldTriggerRandomCamping(stage) {
    if (!stage) return false;
    if (justCampedCooldown) {
      justCampedCooldown = false;
      tripsSinceCamp = 0;
      return false;
    }
    tripsSinceCamp += 1;
    // ~42% random chance each departure; gently guarantees by the 3rd trip so players always get to enjoy it!
    const chance = tripsSinceCamp >= 3 ? 1.0 : 0.42;
    if (Math.random() < chance) {
      tripsSinceCamp = 0;
      justCampedCooldown = true;
      return true;
    }
    return false;
  }

  function routeToStage(stage) {
    if (!stage) {
      G.switchScene('worldmap');
      return;
    }
    if (stage.mode === 'walk') G.switchScene('cave', { stage });
    else if (stage.mode === 'car') G.switchScene('ride', { stage });
    else if (stage.mode === 'ski') G.switchScene('ski', { stage });
    else if (stage.mode === 'boat') G.switchScene('boat', { stage });
    else G.switchScene('ride', { stage });
  }

  const CampingScene = {
    stage: null,
    theme: null,
    time: 0,
    phase: 'prompt', // 'prompt' | 'cook' | 'eat' | 'sleep' | 'morning'
    phaseTimer: 0,
    selChoice: 0, // 0 = Yes (Camp!), 1 = No (Go straight!)
    rewardGiven: false,
    stars: [],
    embers: [],
    sparkles: [],
    zzzBubbles: [],
    shootingStar: null,
    previewOnly: false,

    shouldTriggerRandomCamping,
    routeToStage,

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[2];
      const key = (opts && opts.themeKey) || (this.stage && this.stage.theme) || 'mountain';
      this.theme = CAMP_THEMES[key] || CAMP_THEMES.mountain;
      this.previewOnly = !!(opts && opts.previewOnly);
      this.time = 0;
      this.phase = 'prompt';
      this.phaseTimer = 0;
      this.selChoice = 0;
      this.rewardGiven = false;
      this.embers = [];
      this.sparkles = [];
      this.zzzBubbles = [];
      this.shootingStar = null;

      this.stars = Array.from({ length: 55 }, () => ({
        x: Math.random() * W,
        y: 20 + Math.random() * 290,
        r: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2
      }));

      G.UI.hideOverlay();
      G.Audio.playBgm('camping');
      G.UI.setHints([
        { badge: '◀▶', cls: 'hint-pad', label: '선택 이동' },
        { badge: '★', cls: 'hint-confirm', label: '결정 (Enter/터치)' },
        { badge: '↩', cls: 'hint-cancel', label: '바로 출발하기 (Esc)' }
      ]);
    },

    spawnSparkles(x, y, count = 18, palette = ['#fde047', '#fb7185', '#38bdf8', '#ffffff']) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 170;
        this.sparkles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 70,
          color: palette[i % palette.length],
          kind: i % 3 === 0 ? 'heart' : 'star',
          life: 0.9 + Math.random() * 0.6
        });
      }
    },

    grantCampingBenefit() {
      if (this.rewardGiven) return;
      this.rewardGiven = true;
      G.state.energy = G.state.maxEnergy;
      G.state.money += 10;
      G.Data.saveState(G.state);
      G.UI.updateHUD();
    },

    startCamping() {
      this.phase = 'cook';
      this.phaseTimer = 0;
      G.Audio.sfx.campFirePop();
      G.Input.vibrate(140, 0.3, 0.4);
      this.spawnSparkles(640, 480, 16);
      G.UI.setHints([
        { badge: '★', cls: 'hint-confirm', label: '불 지피기 / 다음 장면 (터치)' },
        { badge: '↩', cls: 'hint-cancel', label: '아침으로 바로 넘어가기' }
      ]);
    },

    advancePhase() {
      if (this.phase === 'cook') {
        this.phase = 'eat';
        this.phaseTimer = 0;
        G.Audio.sfx.snack();
        this.grantCampingBenefit();
        this.spawnSparkles(510, 485, 22, ['#fb7185', '#fde047', '#fbcfe8', '#ffffff']);
      } else if (this.phase === 'eat') {
        this.phase = 'sleep';
        this.phaseTimer = 0;
        this.shootingStar = { x: 240, y: 80, timer: 0 };
        G.Audio.sfx.campLullaby();
      } else if (this.phase === 'sleep') {
        this.phase = 'morning';
        this.phaseTimer = 0;
        this.grantCampingBenefit();
        G.Audio.sfx.morningChime();
        G.Input.vibrate(180, 0.35, 0.5);
        this.spawnSparkles(640, 420, 32);
        G.UI.toast('☀️ 꿀잠 자고 에너지 풀 회복 + 아침 보너스 +10원!! 모험 출발!', 3200);
      } else if (this.phase === 'morning') {
        this.finishAndDepart();
      }
    },

    finishAndDepart() {
      this.grantCampingBenefit();
      G.Audio.sfx.uiOk();
      if (this.previewOnly) {
        G.switchScene('worldmap');
      } else {
        routeToStage(this.stage);
      }
    },

    onCanvasClick(cx, cy) {
      if (this.phase === 'prompt') {
        // Button 0: Yes (x: 268..620, y: 308..388)
        if (cy >= 304 && cy <= 394 && cx >= 260 && cx <= 628) {
          this.selChoice = 0;
          this.startCamping();
          return;
        }
        // Button 1: No (x: 660..1012, y: 308..388)
        if (cy >= 304 && cy <= 394 && cx >= 652 && cx <= 1020) {
          this.selChoice = 1;
          G.Audio.sfx.uiBack();
          if (this.previewOnly) G.switchScene('worldmap');
          else routeToStage(this.stage);
          return;
        }
        return;
      }

      if (this.phase === 'cook') {
        // Tapping fans the campfire with sizzling sparks; after 1.1s advances cleanly!
        G.Audio.sfx.campFirePop();
        this.spawnSparkles(640, 520, 10, ['#fde047', '#fb923c', '#ffffff']);
        if (this.phaseTimer >= 1.1) this.advancePhase();
      } else if (this.phase === 'eat') {
        if (this.phaseTimer >= 1.0) this.advancePhase();
      } else if (this.phase === 'sleep') {
        if (this.phaseTimer >= 1.1) this.advancePhase();
      } else if (this.phase === 'morning') {
        if (this.phaseTimer >= 0.45) this.finishAndDepart();
      }
    },

    update(dt) {
      this.time += dt;
      this.phaseTimer += dt;

      // Rising warm campfire embers during evening/cooking/eating/sleeping!
      if (this.phase !== 'morning' && Math.random() < (this.phase === 'sleep' ? 0.14 : 0.45)) {
        this.embers.push({
          x: 640 + (Math.random() - 0.5) * 44,
          y: 540,
          vx: (Math.random() - 0.5) * 24,
          vy: -(48 + Math.random() * 68),
          r: 2.5 + Math.random() * 3,
          color: Math.random() < 0.5 ? '#fde047' : '#fb923c',
          life: 0.9 + Math.random() * 0.7
        });
      }
      this.embers.forEach((em) => {
        em.x += (em.vx + Math.sin(this.time * 5 + em.y * 0.05) * 14) * dt;
        em.y += em.vy * dt;
        em.life -= dt;
      });
      this.embers = this.embers.filter((em) => em.life > 0);

      this.sparkles.forEach((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 210 * dt;
        sp.life -= dt;
      });
      this.sparkles = this.sparkles.filter((sp) => sp.life > 0);

      // Cute floating Zzz bubbles while Harong sleeps peacefully!
      if (this.phase === 'sleep') {
        if (Math.floor(this.phaseTimer * 1.4) !== Math.floor((this.phaseTimer - dt) * 1.4)) {
          this.zzzBubbles.push({ x: 478, y: 505, vy: -34, scale: 0.7, life: 2.1 });
        }
        if (this.shootingStar) {
          this.shootingStar.timer += dt;
          this.shootingStar.x += 480 * dt;
          this.shootingStar.y += 145 * dt;
        }
      }
      this.zzzBubbles.forEach((z) => {
        z.y += z.vy * dt;
        z.x += Math.sin(this.time * 3 + z.y * 0.06) * 14 * dt;
        z.scale = Math.min(1.3, z.scale + dt * 0.25);
        z.life -= dt;
      });
      this.zzzBubbles = this.zzzBubbles.filter((z) => z.life > 0);

      // Input handling
      if (this.phase === 'prompt') {
        if (G.Input.menuDir.left || G.Input.menuDir.right) {
          this.selChoice = this.selChoice === 0 ? 1 : 0;
          G.Audio.sfx.uiMove();
        } else if (G.Input.justPressed.confirm) {
          if (this.selChoice === 0) {
            this.startCamping();
          } else {
            G.Audio.sfx.uiBack();
            if (this.previewOnly) G.switchScene('worldmap');
            else routeToStage(this.stage);
          }
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          if (this.previewOnly) G.switchScene('worldmap');
          else routeToStage(this.stage);
        }
        return;
      }

      // Auto-pacing + interactive confirm/skip during the cozy camping story!
      if (G.Input.justPressed.cancel && this.phase !== 'morning') {
        this.phase = 'morning';
        this.phaseTimer = 0;
        this.grantCampingBenefit();
        G.Audio.sfx.morningChime();
        this.spawnSparkles(640, 420, 26);
        G.UI.toast('☀️ 꿀잠 자고 에너지 풀 회복 + 아침 보너스 +10원!!', 2800);
        return;
      }

      if (this.phase === 'cook') {
        if ((G.Input.justPressed.confirm || G.Input.justPressed.action) && this.phaseTimer >= 0.8) {
          this.advancePhase();
        } else if (this.phaseTimer >= 4.0) {
          this.advancePhase();
        }
      } else if (this.phase === 'eat') {
        if ((G.Input.justPressed.confirm || G.Input.justPressed.action) && this.phaseTimer >= 0.8) {
          this.advancePhase();
        } else if (this.phaseTimer >= 4.1) {
          this.advancePhase();
        }
      } else if (this.phase === 'sleep') {
        if ((G.Input.justPressed.confirm || G.Input.justPressed.action) && this.phaseTimer >= 0.9) {
          this.advancePhase();
        } else if (this.phaseTimer >= 4.3) {
          this.advancePhase();
        }
      } else if (this.phase === 'morning') {
        if ((G.Input.justPressed.confirm || G.Input.justPressed.action) && this.phaseTimer >= 0.45) {
          this.finishAndDepart();
        } else if (this.phaseTimer >= 2.7) {
          this.finishAndDepart();
        }
      }
    },

    /* ---- DRAWING HELPERS ---- */
    drawBackground(ctx, t) {
      const th = this.theme;
      const cols = this.phase === 'morning'
        ? th.skyMorning
        : this.phase === 'prompt'
          ? th.skySunset
          : th.skyNight;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, cols[0]);
      sky.addColorStop(0.55, cols[1]);
      sky.addColorStop(1, cols[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Night Stars & Smiling Crescent Moon (or Bright Sunrise Sun!)
      if (this.phase === 'morning') {
        const sunY = 390 - Math.min(1, this.phaseTimer * 0.9) * 185;
        ctx.save();
        const sg = ctx.createRadialGradient(990, sunY, 16, 990, sunY, 140);
        sg.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        sg.addColorStop(0.5, 'rgba(253, 186, 116, 0.42)');
        sg.addColorStop(1, 'rgba(253, 186, 116, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(990, sunY, 140, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(990, sunY, 54, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        // Twinkling Stars
        const starAlpha = this.phase === 'prompt' ? 0.55 : 0.95;
        for (const s of this.stars) {
          const tw = 0.45 + Math.sin(t * 3.2 + s.phase) * 0.45;
          ctx.fillStyle = `rgba(255, 253, 230, ${tw * starAlpha})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        }
        // Smiling Golden Crescent Moon
        ctx.save();
        ctx.translate(1035, 112);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = cols[0];
        ctx.beginPath(); ctx.arc(16, -10, 36, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Shooting Star during Sleep Act!
        if (this.shootingStar && this.shootingStar.timer < 1.8) {
          const ss = this.shootingStar;
          ctx.save();
          const lg = ctx.createLinearGradient(ss.x - 120, ss.y - 36, ss.x, ss.y);
          lg.addColorStop(0, 'rgba(255,255,255,0)');
          lg.addColorStop(1, '#fef08a');
          ctx.strokeStyle = lg; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(ss.x - 120, ss.y - 36); ctx.lineTo(ss.x, ss.y); ctx.stroke();
          G.Art.drawStar(ctx, ss.x, ss.y, 4, 10, 4, '#ffffff');
          ctx.restore();
        }
      }

      // ---- WORLD-SPECIFIC BACKDROP & SHELTER ----
      if (th.world === 1) {
        // WORLD 1: Sparkling Crystal Cave Arch & Glowing Gems!
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 220);
        ctx.quadraticCurveTo(960, 120, 640, 145);
        ctx.quadraticCurveTo(320, 120, 0, 220);
        ctx.closePath(); ctx.fill();
        // Glowing purple/pink cave crystals hanging & standing!
        const crystals = [[130, 470, '#c084fc', 1.1], [210, 500, '#f472b6', 0.8], [1085, 480, '#a855f7', 1.2], [1165, 510, '#38bdf8', 0.9]];
        crystals.forEach(([cx, cy, col, sc]) => {
          ctx.save();
          ctx.translate(cx, cy); ctx.scale(sc, sc);
          ctx.fillStyle = col; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-22, 42); ctx.lineTo(-14, -46); ctx.lineTo(0, -68); ctx.lineTo(16, -42); ctx.lineTo(22, 42);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.beginPath(); ctx.moveTo(-4, -56); ctx.lineTo(-10, 22); ctx.lineTo(2, 22); ctx.closePath(); ctx.fill();
          ctx.restore();
        });
      } else if (th.world === 2) {
        // WORLD 2: Silhouette Pine Mountain Forest & Harong's Camper Car!
        ctx.fillStyle = this.phase === 'morning' ? '#16a34a' : '#14532d';
        ctx.beginPath();
        ctx.moveTo(0, 510); ctx.lineTo(210, 240); ctx.lineTo(440, 510);
        ctx.moveTo(320, 510); ctx.lineTo(620, 210); ctx.lineTo(940, 510);
        ctx.moveTo(780, 510); ctx.lineTo(1090, 250); ctx.lineTo(1280, 510);
        ctx.closePath(); ctx.fill();
        // Cute Pine Trees
        [95, 195, 1085, 1185].forEach((tx, idx) => {
          const ty = 515 + (idx % 2) * 14;
          ctx.fillStyle = '#78350f'; ctx.fillRect(tx - 9, ty - 26, 18, 30);
          ctx.fillStyle = this.phase === 'morning' ? '#22c55e' : '#166534';
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.moveTo(tx, ty - 130 + k * 28);
            ctx.lineTo(tx - 44 - k * 8, ty - 70 + k * 28);
            ctx.lineTo(tx + 44 + k * 8, ty - 70 + k * 28);
            ctx.closePath(); ctx.fill();
          }
        });
      } else if (th.world === 3) {
        // WORLD 3: Shimmering Aurora Ribbons & Snowy Hills!
        if (this.phase !== 'morning') {
          ctx.save(); ctx.globalAlpha = 0.52;
          for (let k = 0; k < 3; k++) {
            const ag = ctx.createLinearGradient(0, 40, W, 240);
            ag.addColorStop(0, '#34d399'); ag.addColorStop(0.5, '#38bdf8'); ag.addColorStop(1, '#f472b6');
            ctx.strokeStyle = ag; ctx.lineWidth = 34;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 64) {
              const y = 92 + k * 34 + Math.sin(x * 0.008 + t * 1.8 + k) * 28;
              if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.restore();
        }
        // Distant snow peaks
        ctx.fillStyle = this.phase === 'morning' ? '#bae6fd' : '#334155';
        ctx.beginPath();
        ctx.moveTo(0, 520); ctx.lineTo(260, 265); ctx.lineTo(520, 520);
        ctx.moveTo(760, 520); ctx.lineTo(1040, 250); ctx.lineTo(1280, 520);
        ctx.closePath(); ctx.fill();
      } else {
        // WORLD 4: Sparkling Moonlit Ocean Horizon & Swaying Palm Trees!
        ctx.fillStyle = this.phase === 'morning' ? '#0ea5e9' : '#0369a1';
        ctx.fillRect(0, 390, W, 145);
        // Moon / Sun shimmer path on water!
        ctx.fillStyle = 'rgba(254, 240, 138, 0.48)';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(945 + Math.sin(t * 2 + i) * 18, 402 + i * 16, 145 - i * 14, 6);
        }
        // Swaying Palm Trees left & right!
        [[115, 535, 1], [1165, 535, -1]].forEach(([px, py, dir]) => {
          ctx.save();
          ctx.translate(px, py); ctx.scale(dir, 1);
          ctx.strokeStyle = '#92400e'; ctx.lineWidth = 18;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-22, -135, 22, -235); ctx.stroke();
          ctx.fillStyle = this.phase === 'morning' ? '#22c55e' : '#15803d';
          [-1.1, -0.4, 0.2, 0.9, 1.5].forEach((a) => {
            ctx.beginPath(); ctx.ellipse(22 + Math.cos(a) * 42, -235 + Math.sin(a) * 18, 52, 16, a, 0, Math.PI * 2); ctx.fill();
          });
          ctx.restore();
        });
      }

      // Ground Mound
      ctx.fillStyle = th.groundColor;
      ctx.fillRect(0, 515, W, H - 515);
      ctx.fillStyle = th.groundTop;
      ctx.beginPath(); ctx.ellipse(640, 538, 820, 62, 0, Math.PI, 0); ctx.fill();

      // ---- WORLD-THEMED SHELTER (Tent / Car+Teepee / Igloo / Beach Tent + Boat!) ----
      this.drawShelter(ctx, t);
    },

    drawShelter(ctx, t) {
      const th = this.theme;
      if (th.world === 3) {
        // Cozy Glowing Snow Igloo on Right!
        ctx.save();
        ctx.translate(930, 540);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, 0, 128, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ice block brick lines
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-120, -34); ctx.lineTo(120, -34); ctx.moveTo(-98, -74); ctx.lineTo(98, -74); ctx.stroke();
        // Warm glowing doorway!
        ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-44, 0, 44, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else {
        // Cute Pastel A-Frame / Teepee Camp Tent on Right!
        const tentCol = th.world === 1 ? '#a855f7' : th.world === 2 ? '#fb7185' : '#38bdf8';
        const stripeCol = th.world === 1 ? '#f5d0fe' : th.world === 2 ? '#fef08a' : '#fef9c3';
        ctx.save();
        ctx.translate(935, 546);
        // Cute festive camp fairy lights garland!
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-180, -145); ctx.quadraticCurveTo(0, -110, 180, -145); ctx.stroke();
        for (let i = -3; i <= 3; i++) {
          const lx = i * 48;
          const ly = -126 - Math.abs(i) * 4;
          const glow = 0.7 + Math.sin(t * 5 + i) * 0.3;
          ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${glow})` : `rgba(251, 113, 133, ${glow})`;
          ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
        }
        // Tent body
        ctx.fillStyle = tentCol; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(-132, 0); ctx.lineTo(0, -172); ctx.lineTo(132, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Decorative stripe band
        ctx.fillStyle = stripeCol;
        ctx.beginPath(); ctx.moveTo(-98, -42); ctx.lineTo(98, -42); ctx.lineTo(78, -68); ctx.lineTo(-78, -68); ctx.closePath();
        ctx.fill();
        // Cozy warm-lit tent opening
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(0, -96); ctx.lineTo(42, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Parked Harong Car (World 2) or Moored Boat (World 4) on Left!
        if (th.world === 2 && G.WorldArt && G.WorldArt.drawDalsuCar) {
          ctx.save();
          ctx.translate(215, 558);
          ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, -78, -50, 156, 44, 18); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(-44, -4, 18, 0, Math.PI * 2); ctx.arc(44, -4, 18, 0, Math.PI * 2);
          ctx.fillStyle = '#1e293b'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          G.Art.drawRoundedRect(ctx, -46, -86, 92, 42, 16); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (th.world === 4) {
          // Cute anchored sailboat bobbing softly on the moonlight sea!
          ctx.save();
          ctx.translate(230, 455 + Math.sin(t * 2.4) * 5);
          ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(-56, 0); ctx.lineTo(56, 0); ctx.lineTo(42, 24); ctx.lineTo(-42, 24); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -68); ctx.stroke();
          ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(2, -64); ctx.lineTo(44, -10); ctx.lineTo(2, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
    },

    drawCampfire(ctx, x, y, t, lowEmber = false) {
      ctx.save();
      ctx.translate(x, y);

      // Warm radial light halo on ground!
      const rad = lowEmber ? 85 : 155 + Math.sin(t * 9) * 12;
      const glow = ctx.createRadialGradient(0, -14, 10, 0, -14, rad);
      glow.addColorStop(0, lowEmber ? 'rgba(251, 146, 60, 0.35)' : 'rgba(254, 240, 138, 0.52)');
      glow.addColorStop(0.55, lowEmber ? 'rgba(249, 115, 22, 0.12)' : 'rgba(251, 146, 60, 0.22)');
      glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -14, rad, 0, Math.PI * 2); ctx.fill();

      // Campfire stones ring
      ctx.fillStyle = '#94a3b8'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      [-46, -24, 0, 24, 46].forEach((sx, i) => {
        ctx.beginPath(); ctx.ellipse(sx, 12 + (i % 2) * 3, 14, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Crossed firewood logs
      ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      ctx.save(); ctx.rotate(-0.22); G.Art.drawRoundedRect(ctx, -44, -4, 88, 16, 7); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.rotate(0.22); G.Art.drawRoundedRect(ctx, -44, -4, 88, 16, 7); ctx.fill(); ctx.stroke(); ctx.restore();

      // Animated Cozy Flames!
      const hScale = lowEmber ? 0.42 : 1.0 + Math.sin(t * 11) * 0.08;
      const sway = Math.sin(t * 8) * 6;
      ctx.save();
      ctx.scale(1, hScale);
      // Outer orange flame
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-34, 4);
      ctx.quadraticCurveTo(-38, -42, sway, -76);
      ctx.quadraticCurveTo(38, -42, 34, 4);
      ctx.closePath(); ctx.fill();
      // Inner golden flame
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.quadraticCurveTo(-22, -26, sway * 0.6, -50);
      ctx.quadraticCurveTo(22, -26, 20, 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      // Cooking tripod / grill over campfire during cook phase!
      if (this.phase === 'cook') {
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-76, 16); ctx.lineTo(0, -138); ctx.lineTo(76, 16);
        ctx.stroke();
        if (this.theme.world === 1 || this.theme.world === 3) {
          // Hanging cozy iron stew pot bubbling with fragrant steam!
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(0, -138); ctx.lineTo(0, -82); ctx.stroke();
          ctx.fillStyle = '#334155';
          ctx.beginPath(); ctx.arc(0, -64, 34, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = this.theme.world === 1 ? '#fde047' : '#fef3c7';
          ctx.beginPath(); ctx.ellipse(0, -64, 32, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          // Sizzling BBQ Grill Rack with sweet potatoes / shrimp skewers!
          ctx.fillStyle = '#475569';
          G.Art.drawRoundedRect(ctx, -56, -52, 112, 10, 5); ctx.fill();
          ctx.font = '32px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(this.theme.dishEmoji, -24, -56 + Math.sin(t * 9) * 2);
          ctx.fillText(this.theme.world === 2 ? '🍢' : '🦐', 22, -56 + Math.cos(t * 9) * 2);
        }
        // Rising yummy steam puffs!
        for (let i = 0; i < 3; i++) {
          const sy = -90 - ((t * 48 + i * 28) % 72);
          const sx = Math.sin(t * 4 + i * 2) * 14 + (i - 1) * 18;
          ctx.fillStyle = 'rgba(255,255,255,0.65)';
          ctx.beginPath(); ctx.arc(sx, sy, 10 - (sy + 90) * -0.05, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    },

    drawThemedDinnerTable(ctx, x, y, t) {
      ctx.save();
      ctx.translate(x, y);
      // Cute wooden camp table & picnic cloth!
      ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      ctx.fillRect(-52, 16, 12, 34); ctx.strokeRect(-52, 16, 12, 34);
      ctx.fillRect(40, 16, 12, 34); ctx.strokeRect(40, 16, 12, 34);
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, -74, 0, 148, 22, 10); ctx.fill(); ctx.stroke();

      // Main Plate + Custom Illustrated Theme Dish (never covers Harong!)
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(-10, -4, 42, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      const id = this.theme.dishId;
      if (id === 'cave_fondue') {
        // Bubbling golden cheese mushroom pot + marshmallow stick!
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.ellipse(-10, -10, 30, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '32px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍄', -14, -14);
        ctx.fillText('🍡', 42, -8);
      } else if (id === 'mountain_bbq') {
        // Roasted golden sweet potato + colorful BBQ skewer!
        ctx.font = '34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍠', -20, -10);
        ctx.fillText('🍢', 16, -12);
        ctx.fillText('🧃', 48, -8);
      } else if (id === 'ice_stew') {
        // Creamy hot stew bowl + marshmallow hot cocoa mug!
        ctx.font = '34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍲', -14, -10);
        ctx.fillText('☕', 44, -8);
      } else {
        // Grilled butter shrimp + tropical pineapple juice!
        ctx.font = '34px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🦐', -18, -10);
        ctx.fillText('🍤', 14, -10);
        ctx.fillText('🍍', 48, -8);
      }

      // Warm yummy sparkle rising above dish
      G.Art.drawStar(ctx, -10 + Math.sin(t * 4) * 10, -44, 4, 8, 3.5, '#fde047');
      ctx.restore();
    },

    drawSleepingDalsu(ctx, x, y, t) {
      const th = this.theme;
      const breath = Math.sin(t * 2.4) * 3;
      ctx.save();
      ctx.translate(x, y);

      // Soft puffy pillow!
      ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, -98, -28, 74, 44, 18); ctx.fill(); ctx.stroke();

      // Cute sleeping bag tucked snugly over Harong!
      ctx.fillStyle = th.bagColor; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, -38, -32 - breath * 0.5, 148, 56 + breath * 0.5, 26);
      ctx.fill(); ctx.stroke();
      // Cozy blanket cuff trim with stars!
      ctx.fillStyle = th.bagTrim;
      G.Art.drawRoundedRect(ctx, -44, -34 - breath * 0.5, 28, 60 + breath * 0.5, 12);
      ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 25, -4, 5, 11, 5, '#fef08a');
      G.Art.drawStar(ctx, 68, -2, 5, 9, 4, '#ffffff');

      // Harong's adorable peaceful sleeping head resting on the pillow!
      ctx.save();
      ctx.translate(-62, -14);
      // Tiny angel wing peeking gently out!
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(18, -22, 18, 11, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Floating golden halo above sleeping Harong!
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(-18, -36 + Math.sin(t * 2) * 2, 18, 7, -0.2, 0, Math.PI * 2); ctx.stroke();
      // Round fluffy head
      ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cute cozy sleeping nightcap with pom-pom!
      ctx.fillStyle = th.capColor; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-26, -18); ctx.quadraticCurveTo(-48, -42, -56, -8); ctx.lineTo(-10, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-56, -8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Peaceful closed sleeping eyes (˘ ᵕ ˘) + rosy blush + tiny happy smile!
      ctx.fillStyle = 'rgba(253, 164, 175, 0.78)';
      ctx.beginPath(); ctx.ellipse(-16, 10, 7, 4.5, 0, 0, Math.PI * 2); ctx.ellipse(16, 10, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-11, 1, 7, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(11, 1, 7, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 12, 4.5, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.restore();
      ctx.restore();
    },

    draw(ctx) {
      const t = this.time;
      const th = this.theme;
      this.drawBackground(ctx, t);

      // Campfire in center-bottom
      if (this.phase !== 'morning') {
        this.drawCampfire(ctx, 640, 565, t, this.phase === 'sleep');
      }

      // Draw Harong & Props according to current Act!
      if (this.phase === 'prompt') {
        G.Art.drawDalsu(ctx, 455, 608, { time: t, scale: 1.45, facing: 1, expression: 'excited' });

        // ---- CAMPING CHOICE MODAL CARD (cleanly framed above Harong, Campfire & Tent!) ----
        ctx.save();
        ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5.5;
        G.Art.drawRoundedRect(ctx, 220, 92, 840, 314, 30);
        ctx.fill(); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#b45309';
        ctx.font = '900 20px "Malgun Gothic", sans-serif';
        ctx.fillText(`🌅 랜덤 이벤트 · ${th.title}`, 640, 134);

        ctx.fillStyle = '#1e293b';
        ctx.font = '900 32px "Malgun Gothic", sans-serif';
        ctx.fillText('오늘은 시간이 늦어 캠핑하고 가시겠습니까?', 640, 186);

        ctx.fillStyle = '#475569';
        ctx.font = '800 23px "Malgun Gothic", sans-serif';
        ctx.fillText(th.promptSub, 640, 226, 745);

        ctx.fillStyle = '#0f766e';
        ctx.font = '900 24px "Malgun Gothic", sans-serif';
        ctx.fillText(`${th.dishEmoji} ${th.dishName}  ·  ❤️ 가득 🪙 +10원!`, 640, 266);
        ctx.restore();

        // Two Big Tactile Choice Buttons cleanly inside bottom of Card!
        const drawChoiceBtn = (bx, label, active, fillCol, borderCol) => {
          ctx.save();
          ctx.fillStyle = active ? fillCol : '#ffffff';
          ctx.strokeStyle = active ? borderCol : '#64748b';
          ctx.lineWidth = active ? 6 : 3.5;
          G.Art.drawRoundedRect(ctx, bx, 312 - (active ? 4 : 0), 352, 70, 35);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = active ? '#ffffff' : '#334155';
          ctx.font = '900 22px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, bx + 176, 355 - (active ? 4 : 0));
          ctx.restore();
        };
        drawChoiceBtn(268, '🏕️ 네! 캠핑하고 갈래요!', this.selChoice === 0, '#fb7185', '#be185d');
        drawChoiceBtn(660, '🏃 아니요, 바로 출발!', this.selChoice === 1, '#3b82f6', '#1d4ed8');
      } else if (this.phase === 'cook') {
        // Act 1: Harong happily cooking beside the crackling campfire!
        const hop = Math.abs(Math.sin(t * 7)) * -8;
        G.Art.drawDalsu(ctx, 480, 580 + hop, { time: t, scale: 1.48, facing: 1, expression: 'excited' });
        // Cute chef roasting skewer in hand!
        ctx.save();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(524, 520 + hop); ctx.lineTo(605, 502 + Math.sin(t * 8) * 6); ctx.stroke();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(th.world === 1 ? '🍡' : th.dishEmoji, 608, 502 + Math.sin(t * 8) * 6);
        ctx.restore();

        G.Art.drawSpeechBubble(ctx, 640, 152, th.cookLine, {
          bg: '#fffbeb', border: '#f59e0b', color: '#92400e', fontSize: 22
        });
      } else if (this.phase === 'eat') {
        // Act 2: Harong eating the themed camp dinner joyfully right beside the camp table!
        const chew = Math.abs(Math.sin(t * 11)) * -6;
        G.Art.drawDalsu(ctx, 448, 582 + chew, { time: t, scale: 1.5, facing: 1, expression: 'cheer' });
        this.drawThemedDinnerTable(ctx, 560, 535, t);
        // Floating happy pink hearts!
        for (let i = 0; i < 3; i++) {
          const hy = 450 - ((t * 52 + i * 36) % 95);
          G.Art.drawHeart(ctx, 430 + i * 28 + Math.sin(t * 4 + i) * 8, hy, 11, '#fb7185');
        }
        G.Art.drawSpeechBubble(ctx, 640, 152, th.eatLine, {
          bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 22
        });
      } else if (this.phase === 'sleep') {
        // Act 3: Adorable Harong tucked into sleeping bag under starry night sky!
        this.drawSleepingDalsu(ctx, 470, 578, t);
        // Floating Zzz bubbles!
        for (const z of this.zzzBubbles) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, z.life));
          ctx.font = `900 ${Math.round(24 * z.scale)}px "Malgun Gothic", sans-serif`;
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
          ctx.strokeText('Zzz… 🌙', z.x, z.y);
          ctx.fillText('Zzz… 🌙', z.x, z.y);
          ctx.restore();
        }
        G.Art.drawSpeechBubble(ctx, 640, 152, th.sleepLine, {
          bg: 'rgba(238, 242, 255, 0.94)', border: '#6366f1', color: '#312e81', fontSize: 22
        });
      } else if (this.phase === 'morning') {
        // Act 4: Refreshing Sunrise Stretch & Full Energy Departure!
        const jump = Math.abs(Math.sin(t * 9)) * -20;
        G.Art.drawDalsu(ctx, 640, 585 + jump, { time: t, scale: 1.58, facing: 1, expression: 'cheer' });
        G.Art.drawSpeechBubble(ctx, 640, 152, th.morningLine, {
          bg: '#fef08a', border: '#d97706', color: '#92400e', fontSize: 23
        });

        ctx.save();
        ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, 370, 622, 540, 58, 29); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#047857'; ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('❤️ 에너지 풀 회복!  ·  🪙 +10원!  →  모험 출발! (★)', 640, 658);
        ctx.restore();
      }

      // Draw Campfire Embers & Sparkles
      for (const em of this.embers) {
        ctx.save(); ctx.globalAlpha = Math.max(0, em.life);
        ctx.fillStyle = em.color;
        ctx.beginPath(); ctx.arc(em.x, em.y, em.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      for (const sp of this.sparkles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, sp.life);
        if (sp.kind === 'heart') G.Art.drawHeart(ctx, sp.x, sp.y, 10, sp.color);
        else G.Art.drawStar(ctx, sp.x, sp.y, 5, 10, 4.5, sp.color);
        ctx.restore();
      }

      // Top Center Theme Pill
      if (this.phase !== 'prompt') {
        const stepLabels = {
          cook: `🔥 1/3 모닥불 저녁 요리 — ${th.dishName}`,
          eat: `😋 2/3 맛있는 캠핑 식사 — 에너지 회복 중!`,
          sleep: `🌙 3/3 별빛 아래 꿀잠 자는 중…`,
          morning: `☀️ 상쾌한 아침! 모험 출발 준비 끝!`
        };
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
        G.Art.drawRoundedRect(ctx, 500, 14, 570, 44, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 24px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(stepLabels[this.phase] || th.title, 785, 42);
        ctx.restore();
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.camping = CampingScene;
  G.CampThemes = CAMP_THEMES;
})(window.DalsuGame);
