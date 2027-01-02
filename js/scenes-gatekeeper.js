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
    selChoice: 0,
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
      this.gem = G.Data.WORLD_GEMS.find((g) => g.id === this.gk.gemId) || G.Data.WORLD_GEMS[0];
      this.coinsEarned = (opts && opts.coinsEarned) || 0;
      this.time = 0;
      this.phase = 'riddle';
      this.nextQTimer = 0;
      this.selChoice = 0;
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
      G.UI.setHints([
        { badge: '◀▶', cls: 'hint-pad', label: '정답 고르기' },
        { badge: '★', cls: 'hint-confirm', label: '정답 외치기! (Enter/터치)' },
        { badge: '↩', cls: 'hint-cancel', label: '보물찾기 맵으로 (Esc)' }
      ]);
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
        // Correct answer! Either advance to next question in the Quiz Set or award Gatekeeper Gem!
        if (this.quizIdx + 1 < this.quizSet.length) {
          this.phase = 'next_q';
          this.nextQTimer = 0;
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
        G.Data.markStageCleared(G.state, st.id);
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
        const nextRunNum = Math.min(3, (adv.rainbowCards || 0) + 1);
        G.UI.setHints([
          {
            badge: '★',
            cls: 'hint-confirm',
            label: this.isFinalLoopClear
              ? `💎 보물섬 ${nextRunNum}회차 엔딩 보러가기! (Enter/터치)`
              : '🎁 커다란 뽑기 보상 받기! (Enter/터치)'
          }
        ]);
      } else {
        // Playful wrong answer -> friendly hint!
        this.wrongTimer = 1.4;
        this.showHint = true;
        G.Audio.sfx.riddleWrong();
        G.Input.vibrate(140, 0.35, 0.25);
      }
    },

    proceedAfterGift() {
      if (this.phase !== 'gift') return;
      const minWait = this.gk.isWeepingClam ? 2.1 : 1.1;
      if (this.giftTimer < minWait) return;
      G.Audio.sfx.uiOk();
      if (this.isFinalLoopClear) {
        G.switchScene('ending', { replay: false, loopClear: true });
      } else {
        G.switchScene('gacha', { earnedSoFar: this.totalRewardCoins, clearedStage: this.stage });
      }
    },

    onCanvasClick(cx, cy) {
      if (this.phase === 'riddle') {
        for (let i = 0; i < 3; i++) {
          const bx = 92 + i * 372;
          if (cx >= bx && cx <= bx + 350 && cy >= 584 && cy <= 674) {
            this.selChoice = i;
            this.submitChoice();
            return;
          }
        }
      } else if (this.phase === 'gift') {
        this.proceedAfterGift();
      }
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
          this.selChoice = 0;
          this.showHint = false;
          this.phase = 'riddle';
        }
        return;
      }

      if (this.phase === 'riddle') {
        if (G.Input.menuDir.left || G.Input.menuDir.up) {
          this.selChoice = (this.selChoice + 2) % 3;
          G.Audio.sfx.uiMove();
        } else if (G.Input.menuDir.right || G.Input.menuDir.down) {
          this.selChoice = (this.selChoice + 1) % 3;
          G.Audio.sfx.uiMove();
        } else if (G.Input.justPressed.confirm) {
          this.submitChoice();
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          G.switchScene('worldmap', { focusIndex: this.stage.index });
        }
      } else if (this.phase === 'gift') {
        this.giftTimer += dt;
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

      // Top Safe-Zone Gatekeeper Title Banner (Zero overlap with Energy Bar on left & ⚙️ on right!)
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 500, 14, 540, 50, 25);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`⛩️ ${this.gk.title} — ${this.gk.name}`, 770, 46);
      ctx.restore();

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

      const dalsuJump = ((this.phase === 'gift' && this.caughtGem) || this.phase === 'next_q')
        ? Math.abs(Math.sin(t * 10)) * -14 : 0;
      G.Art.drawDalsu(ctx, 340, 442 + dalsuJump, {
        time: t, scale: 1.55, facing: 1, expression: dalsuExpr
      });

      G.WorldArt.drawGatekeeper(ctx, this.gk.id, 910, 448, t, {
        scale: this.gk.isWeepingClam ? 1.5 : 1.48,
        mood: gkMood,
        hasGem: gkHasGem,
        shellOpen
      });

      // Flying World Gem Arc from Gatekeeper to Dalsu
      if (this.phase === 'gift') {
        const startT = this.gk.isWeepingClam ? 0.42 : 0.25;
        const endT = this.gk.isWeepingClam ? 1.25 : 0.95;
        if (this.giftTimer >= startT && this.giftTimer < endT) {
          const p = (this.giftTimer - startT) / (endT - startT);
          const gx = 910 + (392 - 910) * p;
          const gy = 390 - Math.sin(p * Math.PI) * 165;
          G.WorldArt.drawWorldGem(ctx, this.gem.id, gx, gy, t, 1.2 + Math.sin(p * Math.PI) * 0.45);
        } else if (this.caughtGem) {
          G.WorldArt.drawWorldGem(ctx, this.gem.id, 396, 386 + dalsuJump + Math.sin(t * 6) * 4, t, 1.22);
        }
      }

      // Speech Bubbles
      if (this.phase === 'next_q') {
        G.Art.drawSpeechBubble(ctx, 790, 210, '오호!! 1번 문제 정답이야! 자, 마지막 2번 문제 간다!! 🔥', {
          bg: '#dcfce7', border: '#16a34a', color: '#166534', fontSize: 19
        });
      } else if (this.phase === 'riddle') {
        const defaultLine = this.quizIdx === 0
          ? this.gk.intro
          : '후후~ 이번엔 좀 더 어려운 마지막 문제야! 잘 생각해 봐! 🤔';
        const line = this.showHint ? this.riddle.hint : defaultLine;
        G.Art.drawSpeechBubble(ctx, 790, 215, line, {
          bg: this.showHint ? '#fef9c3' : '#ffffff',
          border: this.showHint ? '#d97706' : '#334155',
          color: this.showHint ? '#92400e' : '#1e293b',
          fontSize: 18
        });
      } else if (this.phase === 'gift') {
        if (this.gk.isWeepingClam && this.giftTimer >= 1.38) {
          G.Art.drawSpeechBubble(ctx, 845, 192, this.gk.tearLine, {
            bg: '#e0f2fe', border: '#0284c7', color: '#0369a1', fontSize: 19
          });
          G.Art.drawSpeechBubble(ctx, 360, 260, this.gk.dalsuThanks, {
            bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 17
          });
        } else {
          const line = this.newlyGotGem ? this.gk.giftLine : this.gk.replayGiftLine;
          G.Art.drawSpeechBubble(ctx, 800, 200, line, {
            bg: '#fef08a', border: '#d97706', color: '#78350f', fontSize: 18
          });
          if (this.caughtGem) {
            G.Art.drawSpeechBubble(ctx, 360, 260, this.gk.dalsuThanks, {
              bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 17
            });
          }
        }
      }

      // ---- BOTTOM PANEL ----
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.97)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, 64, 480, W - 128, 214, 26);
      ctx.fill(); ctx.stroke();

      if (this.phase === 'next_q') {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#16a34a';
        ctx.font = '900 34px "Malgun Gothic", sans-serif';
        ctx.fillText('⭕ 딩동댕~ 정답!! ✨', 640, 575);
        ctx.fillStyle = '#475569';
        ctx.font = '800 20px "Malgun Gothic", sans-serif';
        ctx.fillText('잠시 후 마지막 2번째 수수께끼가 나와요! 두근두근~', 640, 622);
      } else if (this.phase === 'riddle') {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d';
        ctx.font = '900 18px "Malgun Gothic", sans-serif';
        ctx.fillText(
          `❓ ${this.gk.name}의 관문 수수께끼 [문제 ${this.quizIdx + 1} / ${this.quizSet.length}] — 모두 맞추면 「${this.gem.emoji} ${this.gem.name}」 선물!`,
          640, 514
        );

        const qFont = this.riddle.q.length > 44 ? 19.5 : 22;
        ctx.fillStyle = '#1e293b';
        ctx.font = `900 ${qFont}px "Malgun Gothic", sans-serif`;
        ctx.fillText(this.riddle.q, 640, 554);

        // 3 Big Chunky Answer Choice Buttons (auto-scales text so longer answers never clip!)
        this.riddle.choices.forEach((ch, i) => {
          const bx = 92 + i * 372;
          const by = 588;
          const bw = 350;
          const bh = 80;
          const sel = i === this.selChoice;

          ctx.fillStyle = sel ? '#fef08a' : '#f8fafc';
          ctx.strokeStyle = sel ? '#ec4899' : '#94a3b8';
          ctx.lineWidth = sel ? 5 : 3;
          G.Art.drawRoundedRect(ctx, bx, by, bw, bh, 20);
          ctx.fill(); ctx.stroke();

          ctx.fillStyle = sel ? '#be185d' : '#1e293b';
          const label = `${i + 1}. ${ch}`;
          const cFont = label.length > 22 ? 15 : label.length > 16 ? 17.5 : 20.5;
          ctx.font = `900 ${cFont}px "Malgun Gothic", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillText(label, bx + bw / 2, by + 48);
        });
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d';
        ctx.font = '900 27px "Malgun Gothic", sans-serif';
        ctx.fillText(
          this.newlyGotGem
            ? `🎉 수수께끼 올클리어!! 영구 보물 재료 「${this.gem.emoji} ${this.gem.name}」 획득!!`
            : `🎉 수수께끼 올클리어!! 보너스 +50원 포함 총 +${this.totalRewardCoins}원 획득!`,
          640, 530
        );

        ctx.fillStyle = '#334155';
        ctx.font = '800 18px "Malgun Gothic", sans-serif';
        ctx.fillText(
          `✨ 「${this.gem.name}」은 사라지지 않는 영구 재료예요! 뽑기에서 레시피를 얻으면 상점 [🔨 보물공방]에서 무료로 만들 수 있어요!`,
          640, 570
        );

        const minWait = this.gk.isWeepingClam ? 2.1 : 1.1;
        const ready = this.giftTimer >= minWait;
        ctx.fillStyle = ready ? '#10b981' : '#cbd5e1';
        ctx.strokeStyle = ready ? '#065f46' : '#64748b';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 415, 604, 450, 62, 31);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = ready ? '#ffffff' : '#475569';
        ctx.font = '900 22px "Malgun Gothic", sans-serif';
        ctx.fillText(
          !ready
            ? (this.gk.isWeepingClam ? '🫧 진주 받는 중... 두근두근!' : '✨ 선물 받는 중...')
            : this.isFinalLoopClear
              ? '💎 전설의 보물섬 엔딩 보러가기! (★ / 터치)'
              : '🎁 커다란 뽑기 보상 받으러 가기! (★ / 터치)',
          640, 643
        );
      }
      ctx.restore();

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
