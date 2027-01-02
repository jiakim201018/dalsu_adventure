window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  // Remember recently asked riddles per gatekeeper so replays always feel fresh!
  const recentRiddleIndices = {};

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /**
   * Builds a fresh multi-riddle Quiz Set with RANDOMIZED 1/2/3 answer positions on every question!
   */
  function buildShuffledQuizSet(gk) {
    const total = gk.riddles.length;
    const count = Math.min(total, gk.quizCount || 2);
    const recent = recentRiddleIndices[gk.id] || [];

    // Prefer riddles NOT asked in the previous encounter!
    let freshPool = [];
    for (let i = 0; i < total; i++) {
      if (!recent.includes(i)) freshPool.push(i);
    }
    if (freshPool.length < count) {
      freshPool = Array.from({ length: total }, (_, i) => i);
    }

    const pickedIndices = shuffleArray(freshPool).slice(0, count);
    recentRiddleIndices[gk.id] = pickedIndices;

    return pickedIndices.map((origIdx) => {
      const raw = gk.riddles[origIdx];
      // Shuffle choice order randomly so correct answer is evenly distributed across 0, 1, 2!
      const order = shuffleArray([0, 1, 2]);
      const shuffledChoices = order.map((idx) => raw.choices[idx]);
      const shuffledAns = order.indexOf(raw.ans);
      return {
        origIdx,
        q: raw.q,
        choices: shuffledChoices,
        ans: shuffledAns,
        hint: raw.hint
      };
    });
  }

  /* =====================================================================
   * WORLD GATEKEEPER RIDDLE & TREASURE GIFT SCENE (4세계 관문 수문장!)
   * - Multi-riddle Quiz Sets (2 fresh shuffled riddles per encounter)
   * - Randomized 1/2/3 answer positions every time!
   * - 4-2: Jia's special Weeping Clam Waterfall Tears scene!
   * ===================================================================== */
  const GatekeeperScene = {
    stage: null,
    gk: null,
    gem: null,
    quizSet: [],
    quizIdx: 0,
    riddle: null,
    coinsEarned: 0,
    time: 0,
    phase: 'riddle', // 'riddle' | 'next_q' | 'gift'
    nextQTimer: 0,
    selChoice: -1,
    wrongTimer: 0,
    showHint: false,
    giftTimer: 0,
    caughtGem: false,
    cried: false,
    newlyGotGem: false,
    isFinalLoopClear: false,
    totalRewardCoins: 0,
    particles: [],

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[1];
      this.gk = G.Data.GATEKEEPERS[this.stage.id] || G.Data.GATEKEEPERS['1-2'];
      G.Icons.setHtmlWithIcons(document.getElementById('keeper-name'), this.gk.name);
      this.gem = G.Data.WORLD_GEMS.find((g) => g.id === this.gk.gemId) || G.Data.WORLD_GEMS[0];
      this.moment = opts.moment || null;
      this.coinsEarned = (opts && opts.coinsEarned) || 0;
      this.time = 0;
      this.phase = 'riddle';
      this.nextQTimer = 0;
      this.selChoice = -1;
      this.wrongTimer = 0;
      this.showHint = false;
      this.giftTimer = 0;
      this.caughtGem = false;
      this.cried = false;
      this.newlyGotGem = false;
      this.isFinalLoopClear = false;
      this.totalRewardCoins = 0;
      this.particles = [];

      // Deal a fresh randomized 2-riddle quiz set with randomized answer positions!
      this.quizSet = buildShuffledQuizSet(this.gk);
      this.quizIdx = 0;
      this.riddle = this.quizSet[0];

      G.UI.hideOverlay();
      const bgmMap = { cave: 'cave', mountain: 'mountain', ice: 'ski', ocean: 'ocean' };
      G.Audio.playBgm(bgmMap[this.gk.theme] || 'village');
      G.UI.setHints([]);
      this.renderOverlay();
    },

    giftReady() {
      return this.giftTimer >= (this.gk.isWeepingClam ? 2.1 : 1.1);
    },

    renderOverlay() {
      if (this.phase !== 'riddle') {
        const gift = this.phase === 'gift';
        const ready = this.giftReady();
        const heading = this.newlyGotGem ? `${this.gem.emoji} ${this.gem.name} 획득!` : '🎉 두 문제 성공!';
        const label = !ready ? '선물 받는 중…' : this.isFinalLoopClear ? '💎 보물섬으로' : '🎁 보상 뽑기';
        G.UI.showOverlay(`
          <section class="quiz-panel quiz-success" role="status">
            ${gift ? `<div>${heading} · 책갈피 ${[1,2,3,4].filter(i=>G.Data.isWorldCleared(G.state,i)).length}개! <b>🪙 +${this.totalRewardCoins}개</b></div>
              <button class="story-btn" id="quiz-reward" ${ready ? '' : 'disabled'}>${label}</button>`
              : '✨ 정답! 한 문제 남았어!'}
          </section>`);
        if (gift) document.getElementById('quiz-reward').onclick = () => this.proceedAfterGift();
        return;
      }
      const { q, choices, hint } = this.riddle;
      G.UI.showOverlay(`
        <section class="quiz-panel">
          <div class="quiz-question"><b>${this.quizIdx + 1} / ${this.quizSet.length}</b> ${q}</div>
          ${this.showHint ? `<div class="quiz-hint" role="status">💡 ${hint.replace(/^힌트: ?/, '')}</div>` : ''}
          <div class="quiz-options">${choices.map((ch, i) =>
            `<button class="${i === this.selChoice ? 'chosen' : ''}" data-answer="${i}">${ch}</button>`
          ).join('')}</div>
        </section>`);
      document.querySelectorAll('[data-answer]').forEach(btn => {
        btn.onclick = () => {
          this.selChoice = Number(btn.dataset.answer);
          this.submitChoice();
        };
      });
    },

    spawnSparkles(x, y, count = 24) {
      const cols = ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
          color: cols[i % cols.length],
          life: 1.0 + Math.random() * 0.7
        });
      }
    },

    submitChoice() {
      if (this.phase !== 'riddle' || !this.riddle) return;
      if (this.selChoice === this.riddle.ans) {
        G.UI.hideOverlay();
        // Correct answer! Either advance to next question in the Quiz Set or award Gatekeeper Gem!
        if (this.quizIdx + 1 < this.quizSet.length) {
          this.phase = 'next_q';
          this.nextQTimer = 0;
          this.renderOverlay();
          this.showHint = false;
          G.Audio.sfx.peach();
          G.Input.vibrate(140, 0.35, 0.45);
          this.spawnSparkles(640, 360, 22);
          return;
        }

        // ALL RIDDLES IN SET SOLVED! Unlock next world & grant permanent World Gem!
        const st = this.stage;
        const adv = G.state.adventure || G.Data.createDefaultAdventure();
        // On playthroughs 1, 2, and 3 (until Legend Card is earned!), clearing 4-2 always leads to Treasure Island Ending!
        this.isFinalLoopClear = st.id === '4-2' && !adv.legendCard;
        G.Data.markStageCleared(G.state, st.id, this.moment);
        this.newlyGotGem = G.Data.grantWorldGem(G.state, this.gk.gemId);
        const clearBonus = (st.clearBonus || 40) + (this.newlyGotGem ? 0 : 20);
        this.totalRewardCoins = this.coinsEarned + clearBonus;
        G.state.money += this.totalRewardCoins;
        G.Data.saveState(G.state, { manual: true });
        G.UI.updateHUD();

        this.phase = 'gift';
        this.giftTimer = 0;
        this.caughtGem = false;
        this.cried = false;
        G.Audio.sfx.gachaPop();
        G.Input.vibrate(240, 0.5, 0.65);
        this.spawnSparkles(910, 390, 28);
        this.renderOverlay();
      } else {
        // Playful wrong answer -> friendly hint!
        this.selChoice = -1;
        this.wrongTimer = 1.4;
        this.showHint = true;
        this.renderOverlay();
        G.Audio.sfx.riddleWrong();
        G.Input.vibrate(140, 0.35, 0.25);
      }
    },

    proceedAfterGift() {
      if (this.phase !== 'gift') return;
      if (!this.giftReady()) return;
      this.phase = 'leaving';
      G.Audio.sfx.uiOk();
      if (this.isFinalLoopClear) {
        G.switchScene('ending', { replay: false, loopClear: true });
      } else {
        G.switchScene('gacha', { earnedSoFar: this.totalRewardCoins, clearedStage: this.stage });
      }
    },

    onCanvasClick() {
      if (this.phase === 'gift') this.proceedAfterGift();
    },

    update(dt) {
      this.time += dt;
      if (this.wrongTimer > 0) this.wrongTimer -= dt;

      this.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 320 * dt;
        p.life -= dt;
      });
      this.particles = this.particles.filter((p) => p.life > 0);

      if (this.phase === 'next_q') {
        this.nextQTimer += dt;
        if (this.nextQTimer >= 1.15) {
          this.quizIdx += 1;
          this.riddle = this.quizSet[this.quizIdx];
          this.selChoice = -1;
          this.showHint = false;
          this.phase = 'riddle';
          this.renderOverlay();
        }
        return;
      }

      if (this.phase === 'riddle') {
        if (G.Input.menuDir.left || G.Input.menuDir.up) {
          this.selChoice = this.selChoice < 0 ? 2 : (this.selChoice + 2) % 3;
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        } else if (G.Input.menuDir.right || G.Input.menuDir.down) {
          this.selChoice = (this.selChoice + 1) % 3;
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        } else if (G.Input.justPressed.confirm) {
          if (this.selChoice < 0) {
            this.selChoice = 0;
            this.renderOverlay();
          } else this.submitChoice();
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          G.switchScene('worldmap', { focusIndex: this.stage.index });
        }
      } else if (this.phase === 'gift') {
        const waiting = !this.giftReady();
        this.giftTimer += dt;
        if (waiting && this.giftReady()) this.renderOverlay();
        const catchAt = this.gk.isWeepingClam ? 1.25 : 0.95;
        if (!this.caughtGem && this.giftTimer >= catchAt) {
          this.caughtGem = true;
          G.Audio.sfx.peach();
          this.spawnSparkles(385, 385, 24);
        }
        if (this.gk.isWeepingClam && !this.cried && this.giftTimer >= 1.42) {
          this.cried = true;
          G.Audio.sfx.clamCry();
          G.Input.vibrate(280, 0.4, 0.5);
        }
        if (G.Input.justPressed.confirm || G.Input.justPressed.action) {
          this.proceedAfterGift();
        }
      }
    },

    drawBackground(ctx, t) {
      const theme = this.gk.theme;
      if (G.Art.drawScenery(ctx, theme)) return;
      if (theme === 'cave') {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#3b0764'); bg.addColorStop(0.6, '#581c87'); bg.addColorStop(1, '#312e81');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath(); ctx.ellipse(640, 440, 290, 230, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#475569'; ctx.fillRect(0, 430, W, 290);
        ctx.fillStyle = '#a855f7'; ctx.fillRect(0, 430, W, 12);
      } else if (theme === 'mountain') {
        const bg = ctx.createLinearGradient(0, 0, 0, 450);
        bg.addColorStop(0, '#fb7185'); bg.addColorStop(0.55, '#fdba74'); bg.addColorStop(1, '#fef08a');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 450);
        ctx.fillStyle = '#22c55e'; ctx.fillRect(0, 425, W, 295);
        ctx.fillStyle = '#fde68a'; ctx.fillRect(0, 435, W, 62);
        ctx.fillStyle = '#4ade80';
        ctx.beginPath(); ctx.moveTo(60, 430); ctx.lineTo(260, 190); ctx.lineTo(460, 430); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(820, 430); ctx.lineTo(1040, 175); ctx.lineTo(1240, 430); ctx.closePath(); ctx.fill();
      } else if (theme === 'ice') {
        const bg = ctx.createLinearGradient(0, 0, 0, 450);
        bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(0.55, '#0284c7'); bg.addColorStop(1, '#bae6fd');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 450);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.25)';
        ctx.beginPath(); ctx.ellipse(640, 130 + Math.sin(t * 1.5) * 12, 460, 52, -0.05, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f0f9ff'; ctx.fillRect(0, 425, W, 295);
        ctx.fillStyle = '#7dd3fc'; ctx.fillRect(0, 425, W, 10);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, 455);
        bg.addColorStop(0, '#0284c7'); bg.addColorStop(0.55, '#38bdf8'); bg.addColorStop(1, '#a5f3fc');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 455);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5;
        for (let i = 0; i < 12; i++) {
          const bx = (i * 117 + Math.sin(t * 2 + i) * 18) % W;
          const by = 430 - ((t * (35 + (i % 4) * 14) + i * 55) % 410);
          ctx.beginPath(); ctx.arc(bx, by, 6 + (i % 3) * 4, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = '#fde68a'; ctx.fillRect(0, 425, W, 295);
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.ellipse(150, 430, 58, 22, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#c084fc';
        ctx.beginPath(); ctx.ellipse(1130, 430, 62, 24, 0, Math.PI, 0); ctx.fill();
      }
    },

    draw(ctx) {
      const t = this.time;
      this.drawBackground(ctx, t);

      let gkMood = 'idle';
      let gkHasGem = true;
      let shellOpen = 0.48 + Math.sin(t * 2.5) * 0.08;
      let dalsuExpr = 'happy';

      if (this.phase === 'riddle') {
        if (this.wrongTimer > 0) {
          gkMood = 'wrong';
          dalsuExpr = 'scared';
        }
      } else if (this.phase === 'next_q') {
        gkMood = 'happy';
        dalsuExpr = 'cheer';
      } else if (this.phase === 'gift') {
        if (this.gk.isWeepingClam) {
          shellOpen = Math.min(1, 0.48 + this.giftTimer * 1.4);
          gkHasGem = this.giftTimer < 0.42;
          gkMood = this.giftTimer >= 1.38 ? 'crying' : 'opening';
          dalsuExpr = this.caughtGem ? 'cheer' : 'excited';
        } else {
          gkMood = 'happy';
          gkHasGem = this.giftTimer < 0.25;
          dalsuExpr = this.caughtGem ? 'cheer' : 'excited';
        }
      }

      // Use the real top of the wrapping question (including hints), in stage units.
      const panel = document.querySelector('.quiz-panel');
      const rect = ctx.canvas.getBoundingClientRect();
      const edge = panel && rect.height ? (panel.getBoundingClientRect().top - rect.top) * H / rect.height : H;
      // Reserve the nameplate, the current question and the tallest point of each pose.
      const title = document.getElementById('keeper-name').getBoundingClientRect();
      const top = rect.height ? (title.bottom - rect.top) * H / rect.height + 14 : 92;
      const floor = Math.min(630, edge - 16);
      const jumping = this.phase !== 'riddle';
      const keeperHeight = this.gk.isWeepingClam ? (jumping ? 166 : 143) : (jumping ? 125 : 110);
      const keeperScale = Math.max(.3, Math.min(3.18, (floor - top) / (keeperHeight + 23)));
      const baseline = floor - 23 * keeperScale;
      const heroScale = Math.max(.3, Math.min(3.18, (baseline - top - (jumping ? 20 : 6)) / 110));
      const scale = heroScale / 1.55;
      const dalsuJump = ((this.phase === 'gift' && this.caughtGem) || this.phase === 'next_q')
        ? Math.abs(Math.sin(t * 10)) * -14 : 0;
      G.Art.drawDalsu(ctx, 340, baseline - 6 + dalsuJump, {
        time: t, scale: heroScale, facing: 1, expression: dalsuExpr
      });
      G.WorldArt.drawGatekeeper(ctx, this.gk.id, 910, baseline, t, {
        scale: keeperScale,
        mood: gkMood, hasGem: gkHasGem, shellOpen
      });

      // Flying World Gem Arc from Gatekeeper to Harong
      if (this.phase === 'gift') {
        const startT = this.gk.isWeepingClam ? 0.42 : 0.25;
        const endT = this.gk.isWeepingClam ? 1.25 : 0.95;
        if (this.giftTimer >= startT && this.giftTimer < endT) {
          const p = (this.giftTimer - startT) / (endT - startT);
          const gx = 910 + (392 - 910) * p;
          const gy = baseline - (58 + Math.sin(p * Math.PI) * 95) * scale;
          G.WorldArt.drawWorldGem(ctx, this.gem.id, gx, gy, t, 1.2 + Math.sin(p * Math.PI) * 0.45);
        } else if (this.caughtGem) {
          G.WorldArt.drawWorldGem(ctx, this.gem.id, 396, baseline - 62 * scale + dalsuJump + Math.sin(t * 6) * 4, t, 1.22);
        }
      }

      if (this.phase === 'gift' && (this.caughtGem || this.giftTimer < .25)) {
        const tear = this.gk.isWeepingClam && this.cried;
        const line = this.caughtGem ? (tear ? '울지 마, 고마워!' : '고마워!') : '선물이야!';
        G.Art.drawSpeechBubble(ctx, 638, baseline - 44 * scale, line, {
          bg: '#fff8dc', border: '#c47720', color: '#6c3411', fontSize: 36
        });
      }

      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        G.Art.drawStar(ctx, p.x, p.y, 4, 8, 3.2, p.color);
        ctx.restore();
      });
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.gatekeeper = GatekeeperScene;
})(window.DalsuGame);
