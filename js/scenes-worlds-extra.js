window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  /* =====================================================================
   * 1. WORLD 3 — HIGH-SPEED DOWNHILL SNOW SLED RUNNER (고속 눈썰매 질주!)
   *    - Candy-Red & Gold Snow Sled with Roaring Snow-Spray Rooster Tail & Downhill Slope Feel!
   *    - 100% Wordless Visual Guidance: Snow Launch Ramps + Rainbow Star Arcs (Jump)
   *      & Frosted Ice Tunnels + Pulsing Downward Light Chevrons + Low Star Floor Trails (Duck)!
   *    - Guaranteed Radiant Professor Book -> Super Professor Fever Mega-Dash!
   * ===================================================================== */
  const RUNNER_GROUND_Y = 562;
  const RUNNER_PLAYER_X = 260;

  const SkiRunnerScene = {
    stage: null,
    time: 0,
    distance: 0,
    goalDist: 19200,
    baseSpeed: 505,
    playerY: RUNNER_GROUND_Y,
    vy: 0,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuf: 0,
    jumpLockTimer: 0,
    spinTimer: 0,
    sliding: false,
    tuckBlend: 0,
    wasOnGround: true,
    sprayAccum: 0,
    invuln: 0,
    hurtTimer: 0,
    shootCd: 0,
    combo: 0,
    comboTimer: 0,
    coinsEarned: 0,
    gaps: [],
    obstacles: [],
    items: [],
    projectiles: [],
    particles: [],
    snowSpray: [],
    speedLines: [],
    popTexts: [],
    snowflakes: [],
    lightningFx: [],
    laserFx: null,
    patternCursor: 2620,
    bookDists: [],
    swarmAnnounced: false,
    swarmBannerTimer: 0,
    finished: false,
    finishTimer: 0,
    ambulanceRescue: null,
    cutin: null,
    superTimer: 0,
    superMax: 8,
    superLevel: 1,
    superSkillCd: 0,
    superLaserCd: 0,
    shakeTimer: 0,

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[4];
      this.time = 0;
      this.distance = 0;
      const dc = G.Data.getDifficultyConfig(G.state);
      this.goalDist = this.stage.length || 19200;
      this.baseSpeed = Math.round((this.stage.speed || 505) * dc.speedScale);
      this.playerY = RUNNER_GROUND_Y;
      this.vy = 0;
      this.jumpsLeft = 2;
      this.coyote = 0.14;
      this.jumpBuf = 0;
      this.jumpLockTimer = 0;
      this.spinTimer = 0;
      this.sliding = false;
      this.tuckBlend = 0;
      this.wasOnGround = true;
      this.sprayAccum = 0;
      this.invuln = 0.7;
      this.hurtTimer = 0;
      this.shootCd = 0;
      this.combo = 0;
      this.comboTimer = 0;
      this.coinsEarned = 0;
      this.gaps = [];
      this.obstacles = [];
      this.items = [];
      this.projectiles = [];
      this.particles = [];
      this.snowSpray = [];
      this.popTexts = [];
      this.lightningFx = [];
      this.laserFx = null;
      this.patternCursor = 2620;
      G.Trips.snowSky(this,RUNNER_PLAYER_X,RUNNER_GROUND_Y);
      this.swarmAnnounced = false;
      this.swarmBannerTimer = 0;
      this.moment = null;
      this.finished = false;
      this.finishTimer = 0;
      this.ambulanceRescue = null;
      this.cutin = null;
      this.superTimer = 0;
      this.superMax = 8;
      this.superLevel = G.Data.getProfessorLevel(G.state);
      this.superSkillCd = 0;
      this.superLaserCd = 0;
      this.shakeTimer = 0;

      // Schedule Radiant Professor Book(s) on the long snowy track!
      this.bookDists = this.stage.id === '3-2'
        ? [this.goalDist * 0.44, this.goalDist * 0.76]
        : [this.goalDist * 0.54];

      this.snowflakes = Array.from({ length: this.stage.id === '3-2' ? 82 : 56 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 2 + Math.random() * 4.2,
        spd: 230 + Math.random() * 310
      }));

      this.speedLines = Array.from({ length: 18 }, () => ({
        x: Math.random() * (W + 300),
        y: 95 + Math.random() * (RUNNER_GROUND_Y - 125),
        len: 75 + Math.random() * 145,
        spd: 980 + Math.random() * 680,
        alpha: 0.16 + Math.random() * 0.24
      }));

      // ---- KID-FRIENDLY WORDLESS ONBOARDING OPENING ----
      // 1. Welcoming straight star-candy ribbon!
      for (let i = 0; i < 6; i++) {
        this.items.push({ worldX: 460 + i * 68, y: RUNNER_GROUND_Y - 42, kind: 'candy', colorIdx: i % 5, got: false });
      }
      // 2. Intuitive JUMP intro: sculpted snow ramp + low ice spike + high Rainbow Star Arc!
      this.obstacles.push({ worldX: 1180, w: 58, y: RUNNER_GROUND_Y, kind: 'low_spike', alive: true });
      for (let i = 0; i < 7; i++) {
        const p = i / 6;
        this.items.push({
          worldX: 1015 + i * 54,
          y: RUNNER_GROUND_Y - 48 - Math.sin(p * Math.PI) * 142,
          kind: i === 3 ? 'big_star' : 'candy',
          colorIdx: i % 5,
          got: false
        });
      }
      // 3. Intuitive DUCK/TUCK intro: Frosted Ice Tunnel + cascading downward light chevrons + low snow-floor Star Trail!
      this.obstacles.push({ worldX: 1900, w: 280, y: RUNNER_GROUND_Y - 58, kind: 'high_gate', alive: true });
      for (let i = 0; i < 7; i++) {
        this.items.push({
          worldX: 1790 + i * 62,
          y: RUNNER_GROUND_Y - 22,
          kind: i === 3 ? 'big_star' : 'candy',
          colorIdx: i % 5,
          got: false
        });
      }
      this.ensureTrackGenerated();

      G.UI.hideOverlay();
      G.Audio.playBgm('ski');
      G.UI.setHints([
        { badge: '★', cls: 'hint-confirm', label: '썰매 점프 / 2단 회전 (Space)' },
        { badge: '▼/↩', cls: 'hint-cancel', label: '썰매 쏙 숙이기 (얼음 동굴 통과!)' },
        { badge: '✦', cls: 'hint-action', label: '무기 발사 (X)' },
        { badge: '♥', cls: 'hint-special', label: '구급상자 (C)' }
      ]);
      G.UI.toast(`🛷 별사탕을 따라 달려 봐!`);
    },

    spawnSnowSpray(x, y, count = 4, boost = 1) {
      for (let i = 0; i < count; i++) {
        const isFlake = Math.random() < 0.38;
        this.snowSpray.push({
          x: x - 18 - Math.random() * 24,
          y: y - 2 - Math.random() * 14,
          vx: -(280 + Math.random() * 390) * boost,
          vy: -(75 + Math.random() * 210) * (0.85 + boost * 0.25),
          r: isFlake ? (2.5 + Math.random() * 3.5) : (6 + Math.random() * 10),
          grow: isFlake ? 0 : (14 + Math.random() * 12),
          flake: isFlake,
          tint: Math.random() < 0.35 ? '#e0f2fe' : '#ffffff',
          life: 0.32 + Math.random() * 0.28,
          maxLife: 0.56
        });
      }
      if (this.snowSpray.length > 130) {
        this.snowSpray.splice(0, this.snowSpray.length - 130);
      }
    },

    addPop(x, y, text, color = '#fef08a') {
      this.popTexts.push({ x, y, text, color, life: 1.15 });
    },

    spawnBurst(x, y, color = '#fde047', count = 10) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + G.ArtStyle.fleck() * 0.4;
        const spd = 70 + G.ArtStyle.fleck() * 170;
        this.particles.push({
          x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 60, color, life: 0.55 + G.ArtStyle.fleck() * 0.3
        });
      }
    },

    ensureTrackGenerated() {
      const isAurora = this.stage && this.stage.id === '3-2';
      while (this.patternCursor < this.distance + W + 1100 && this.patternCursor < this.goalDist - 950) {
        const wx = this.patternCursor;
        const sky=this.skies.find(a=>wx>a.foot-890 && wx<a.end+620);
        if(sky) {
          this.patternCursor=sky.end+620;
          continue;
        }
        const prog = wx / this.goalDist;
        const inRush = this.stage.swarmAt > 0 && prog >= this.stage.swarmAt;
        const roll = Math.random();

        // Drop scheduled Radiant Professor Book cleanly along the track!
        if (this.bookDists.length > 0 && wx >= this.bookDists[0]) {
          this.bookDists.shift();
          this.items.push({ worldX: wx + 120, y: RUNNER_GROUND_Y - 125, kind: 'super_book', got: false });
          this.patternCursor += 420;
          continue;
        }

        // Occasional Mystic Peach for mid-run bandage healing!
        if (Math.random() < 0.24) {
          this.items.push({ worldX: wx + 190, y: RUNNER_GROUND_Y - 140, kind: 'peach', got: false });
        }

        if (roll < 0.26) {
          // PATTERN 1: Frosted Ice Tunnel + Low Floor-Hugging Star-Candy Trail (intuitive DUCK lead-in!)
          const gateW = isAurora ? 320 : 270;
          this.obstacles.push({
            worldX: wx + 180, w: gateW, y: RUNNER_GROUND_Y - 58, kind: 'high_gate', alive: true
          });
          for (let i = 0; i < 7; i++) {
            this.items.push({ worldX: wx + 70 + i * 62, y: RUNNER_GROUND_Y - 22, kind: i === 4 ? 'big_star' : 'candy', colorIdx: i % 5, got: false });
          }
          this.patternCursor += gateW + (isAurora ? 390 : 450);
        } else if (roll < 0.50) {
          // PATTERN 2: Snow Launch Ramp + Crevasse Gap + High Rainbow Star-Coin Arc!
          const dc = G.Data.getDifficultyConfig(G.state);
          const gapW = Math.round((isAurora ? 245 : 210) * dc.gapScale);
          this.gaps.push({ startX: wx + 165, endX: wx + 165 + gapW });
          for (let i = 0; i < 7; i++) {
            const p = i / 6;
            const ay = RUNNER_GROUND_Y - 58 - Math.sin(p * Math.PI) * 168;
            this.items.push({
              worldX: wx + 95 + i * 60,
              y: ay,
              kind: i === 3 ? 'big_star' : 'candy',
              colorIdx: i % 5,
              got: false
            });
          }
          this.patternCursor += gapW + (isAurora ? 400 : 460);
        } else if (roll < 0.74) {
          // PATTERN 3: Snow Launch Ramp + Ice Spike + Rainbow Star Arc + Optional Tunnel Combo!
          this.obstacles.push({ worldX: wx + 165, w: 58, y: RUNNER_GROUND_Y, kind: 'low_spike', alive: true });
          for (let i = 0; i < 6; i++) {
            const p = i / 5;
            this.items.push({ worldX: wx + 45 + i * 52, y: RUNNER_GROUND_Y - 50 - Math.sin(p * Math.PI) * 130, kind: 'candy', colorIdx: i % 5, got: false });
          }
          if (isAurora || inRush) {
            // Rhythm combo: Jump spike -> Duck cleanly under Frosted Ice Tunnel!
            this.obstacles.push({ worldX: wx + 540, w: 260, y: RUNNER_GROUND_Y - 58, kind: 'high_gate', alive: true });
            for (let i = 0; i < 6; i++) {
              this.items.push({ worldX: wx + 460 + i * 58, y: RUNNER_GROUND_Y - 22, kind: 'candy', colorIdx: i % 5, got: false });
            }
            this.patternCursor += 960;
          } else {
            this.patternCursor += 580;
          }
        } else {
          // PATTERN 4: Marching Snow Monster Parade (great for stomp, shoot, or Super Professor Fever!)
          const count = inRush ? (isAurora ? 5 : 4) : (isAurora ? 3 : 2);
          for (let i = 0; i < count; i++) {
            this.obstacles.push({
              worldX: wx + 150 + i * 115,
              w: 54,
              y: RUNNER_GROUND_Y,
              kind: 'monster',
              alive: true
            });
            this.items.push({
              worldX: wx + 150 + i * 115,
              y: RUNNER_GROUND_Y - 145,
              kind: i === Math.floor(count / 2) ? 'big_star' : 'candy',
              colorIdx: i % 5,
              got: false
            });
          }
          this.patternCursor += count * 115 + (inRush ? 340 : 440);
        }
      }
    },

    isOverGap(worldX) {
      for (const g of this.gaps) {
        if (worldX > g.startX + 14 && worldX < g.endX - 14) return true;
      }
      return false;
    },

    smashObstacleSuper(ob, label, color = '#fde047', isZap = false) {
      if (!ob.alive) return;
      ob.alive = false;
      this.coinsEarned += 4;
      this.shakeTimer = Math.max(this.shakeTimer, 0.11);
      if (isZap) G.Audio.sfx.zap();
      else G.Audio.sfx.superSmash();
      G.Input.vibrate(85, 0.35, 0.5);
      const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
      this.spawnBurst(sx, ob.y - 35, color, 12);
      this.addPop(sx, ob.y - 80, label || '💥 박사 피버 격파! 🪙 +4개!', color);
    },

    runSuperSkills(dt) {
      const lvl = this.superLevel;
      this.superSkillCd -= dt;
      this.superLaserCd -= dt;

      if (lvl >= 5 && this.superLaserCd <= 0) {
        this.superLaserCd = 1.5;
        this.laserFx = { timer: 0.4, max: 0.4, y: this.playerY - 42 };
        this.shakeTimer = 0.22;
        G.Audio.sfx.superLaser();
        G.Input.vibrate(220, 0.6, 0.8);
        for (const ob of this.obstacles) {
          const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
          if (ob.alive && sx > RUNNER_PLAYER_X && sx < W + 40) {
            this.smashObstacleSuper(ob, '👑 하이퍼 레이저!! 🪙 +15개!', '#38bdf8');
          }
        }
      }

      if (this.superSkillCd > 0) return;
      if (lvl >= 3) {
        this.superSkillCd = lvl >= 5 ? 0.24 : 0.32;
        const targets = this.obstacles
          .filter((ob) => {
            if (!ob.alive) return false;
            const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
            return sx > RUNNER_PLAYER_X + 20 && sx < RUNNER_PLAYER_X + 560;
          })
          .slice(0, lvl >= 5 ? 3 : 2);
        if (targets.length > 0) {
          targets.forEach((ob, i) => {
            const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
            this.lightningFx.push({
              x1: RUNNER_PLAYER_X + 24, y1: this.playerY - 40, x2: sx, y2: ob.y - 30,
              life: 0.25, max: 0.25,
              color: lvl >= 5 ? '#f472b6' : i % 2 === 0 ? '#38bdf8' : '#fde047',
              seed: Math.floor(this.time * 40) + i * 7
            });
            this.smashObstacleSuper(ob, '⚡ 썬더 피버 번개! 🪙 +15개!', '#38bdf8', true);
          });
        } else {
          this.projectiles.push({ x: RUNNER_PLAYER_X + 35, y: this.playerY - 42, vx: 820, vy: 0, kind: 'elec_orb' });
        }
        if (lvl >= 4) {
          this.projectiles.push({ x: RUNNER_PLAYER_X + 280 + Math.random() * 340, y: 80, vx: 180, vy: 560, kind: 'comet' });
        }
      } else {
        this.superSkillCd = 0.36;
        G.Audio.sfx.shoot();
        this.projectiles.push({ x: RUNNER_PLAYER_X + 35, y: this.playerY - 42, vx: 760, vy: 0, kind: 'super_star' });
      }
    },

    shootWeapon() {
      if (this.shootCd > 0) return;
      if (G.state.weapon === 'none') {
        if (G.state.starAmmo > 0) G.state.weapon = 'star_gun';
        else if (G.state.arrows > 0) G.state.weapon = 'bow';
      }
      const w = G.state.weapon;
      if (w === 'bow' && G.state.arrows > 0) {
        G.state.arrows -= 1;
        if (G.state.arrows <= 0) G.state.weapon = G.state.starAmmo > 0 ? 'star_gun' : 'none';
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.arrow();
        this.projectiles.push({ x: RUNNER_PLAYER_X + 34, y: this.playerY - 36, vx: 760, vy: 0, kind: 'arrow' });
        this.shootCd = 0.32;
      } else if (w === 'star_gun' && G.state.starAmmo > 0) {
        G.state.starAmmo -= 1;
        if (G.state.starAmmo <= 0) G.state.weapon = G.state.arrows > 0 ? 'bow' : 'none';
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.shoot();
        this.projectiles.push({ x: RUNNER_PLAYER_X + 34, y: this.playerY - 36, vx: 680, vy: 0, kind: 'star' });
        this.shootCd = 0.32;
      }
    },

    hurtDalsu(dmg, line) {
      if (this.invuln > 0 || this.superTimer > 0) return;
      const dc = G.Data.getDifficultyConfig(G.state);
      const realDmg = Math.max(1, Math.round(dmg * dc.dmgScale));
      G.state.energy = Math.max(0, G.state.energy - realDmg);
      G.Data.saveState(G.state);
      G.UI.updateHUD();
      this.invuln = 1.45 * dc.invulnScale;
      this.hurtTimer = 0.6;
      this.combo = 0;
      this.shakeTimer = 0.16;
      G.Audio.sfx.hurt();
      G.Input.vibrate(190, 0.65, 0.75);
      this.addPop(RUNNER_PLAYER_X, this.playerY - 95, line || '아야!! 얼음에 부딪혔어! 🩹', '#fda4af');
      if (G.state.energy <= 0) {
        this.ambulanceRescue = { timer: 0, x: -100 };
        G.Audio.sfx.ambulance();
        G.UI.toast('🚑 구급차가 출동했어요! 병원으로 이동합니다!');
      }
    },

    update(dt) {
      this.time += dt;
      if (this.cutin) {
        this.cutin.timer += dt;
        if (this.cutin.timer >= this.cutin.duration) {
          this.superLevel = this.cutin.level;
          this.superMax = this.cutin.nextDuration;
          this.superTimer = this.cutin.nextDuration;
          this.superSkillCd = 0.05;
          this.superLaserCd = 0.35;
          this.cutin = null;
          G.Audio.playBgm('super');
          this.addPop(RUNNER_PLAYER_X, this.playerY - 105, `⚡ 슈퍼 박사 Lv.${this.superLevel} 피버 질주!!`, '#fde047');
        }
        return;
      }

      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.swarmBannerTimer > 0) this.swarmBannerTimer -= dt;
      if (this.spinTimer > 0) this.spinTimer -= dt;
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.combo = 0;
      }
      this.lightningFx.forEach((l) => { l.life -= dt; });
      this.lightningFx = this.lightningFx.filter((l) => l.life > 0);
      if (this.laserFx) {
        this.laserFx.timer -= dt;
        if (this.laserFx.timer <= 0) this.laserFx = null;
      }

      for (const s of this.snowflakes) {
        s.x -= (s.spd + this.baseSpeed * 0.85) * dt;
        s.y += 95 * dt;
        if (s.x < -20) { s.x = W + 20; s.y = Math.random() * H; }
        if (s.y > H + 20) s.y = -20;
      }
      // Fast racing wind speed-lines rushing past the sled!
      const windMul = (this.sliding ? 1.38 : 1.0) + (this.superTimer > 0 ? 0.55 : 0);
      for (const wl of this.speedLines) {
        wl.x -= wl.spd * windMul * dt;
        if (wl.x + wl.len < -40) {
          wl.x = W + 40 + Math.random() * 240;
          wl.y = 95 + Math.random() * (RUNNER_GROUND_Y - 125);
        }
      }
      // Roaring powdery snow-spray particles shooting behind sled runners!
      for (const sp of this.snowSpray) {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 460 * dt;
        sp.r += sp.grow * dt;
        sp.life -= dt;
      }
      this.snowSpray = this.snowSpray.filter((sp) => sp.life > 0);
      this.particles.forEach((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 380 * dt; pt.life -= dt; });
      this.particles = this.particles.filter((pt) => pt.life > 0);
      this.popTexts.forEach((tx) => { tx.y -= 44 * dt; tx.life -= dt; });
      this.popTexts = this.popTexts.filter((tx) => tx.life > 0);

      if (this.ambulanceRescue) {
        this.ambulanceRescue.timer += dt;
        this.ambulanceRescue.x += 500 * dt;
        if (this.ambulanceRescue.timer >= 2.2) {
          if (G.handleAdventureDefeat) G.handleAdventureDefeat(this.stage, this.coinsEarned);
          else {
            G.state.energy = 2; G.state.money += this.coinsEarned; G.state.arrivedByAmbulance = true;
            G.Data.saveState(G.state); G.UI.updateHUD(); G.switchScene('hospital');
          }
        }
        return;
      }

      if (this.finished) {
        this.finishTimer += dt;
        if (this.finishTimer >= 2.35) {
          const st = this.stage;
          if (G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id]) {
            G.switchScene('gatekeeper', { stage: st, coinsEarned: this.coinsEarned, moment:this.moment });
          } else {
            const bonus = Math.round((st.clearBonus || 120) * G.Data.getDifficultyConfig(G.state).rewardScale);
            G.Data.markStageCleared(G.state, st.id, this.moment);
            G.state.money += this.coinsEarned + bonus;
            G.Data.saveState(G.state); G.UI.updateHUD();
            G.switchScene('gacha', { earnedSoFar: this.coinsEarned + bonus, clearedStage: st });
          }
        }
        return;
      }

      if (this.superTimer > 0) {
        this.superTimer -= dt;
        this.runSuperSkills(dt);
        if (this.superTimer <= 0) {
          this.superTimer = 0;
          G.Audio.sfx.superEnd();
          G.Audio.playBgm('ski');
          this.addPop(RUNNER_PLAYER_X, this.playerY - 95, '슈퍼 박사 피버 종료! ✨', '#e2e8f0');
        }
      }

      if (this.invuln > 0) this.invuln -= dt;
      if (this.hurtTimer > 0) this.hurtTimer -= dt;
      if (this.shootCd > 0) this.shootCd -= dt;

      // Speed climbs smoothly with distance + aerodynamic tuck boost + blazing Super Professor Fever!
      const speed = this.baseSpeed + Math.min(110, (this.distance / this.goalDist) * 95) + (this.sliding ? 52 : 0) + (this.superTimer > 0 ? 195 : 0);
      this.distance += speed * dt;
      this.ensureTrackGenerated();

      // Climax rush alert!
      const prog = this.distance / this.goalDist;
      if (!this.swarmAnnounced && this.stage.swarmAt > 0 && prog >= this.stage.swarmAt) {
        this.swarmAnnounced = true;
        this.swarmBannerTimer = 2.6;
        G.UI.toast('🛷❄️ 얼음왕국 폭풍 눈썰매 구간!! 신나게 돌파해요! ⚡', 3000);
      }

      const overGap = this.isOverGap(this.distance);
      if (!G.Trips.glide(this,dt)) {
        const isEasyKidsMode = (G.state && G.state.difficulty === 'easy');

        // ---- KID/EASY MODE AUTO-LAUNCH SNOW RAMP TRIGGER! ----
        // In Easy (어린이 추천) mode, riding onto a sculpted snow ramp before any gap or low spike
        // automatically launches Harong's sled cleanly over the obstacle through the star-candy arc!
        if (isEasyKidsMode && !this.finished && !this.ambulanceRescue && this.playerY >= RUNNER_GROUND_Y - 14) {
          let autoLaunch = false;
          for (const g of this.gaps) {
            if (!g.rampLaunched && this.distance >= g.startX - 58 && this.distance <= g.startX + 4) {
              g.rampLaunched = true;
              autoLaunch = true;
              break;
            }
          }
          if (!autoLaunch) {
            for (const ob of this.obstacles) {
              if (ob.alive && ob.kind === 'low_spike' && !ob.rampLaunched && this.distance >= ob.worldX - 88 && this.distance <= ob.worldX - 24) {
                ob.rampLaunched = true;
                autoLaunch = true;
                break;
              }
            }
          }
          if (autoLaunch) {
            this.vy = -705;
            this.jumpsLeft = 1;
            this.coyote = 0;
            this.jumpBuf = 0;
            this.jumpLockTimer = 0.28;
            this.sliding = false;
            G.Audio.sfx.jump();
            G.Input.vibrate(55, 0.22, 0.3);
            this.spawnSnowSpray(RUNNER_PLAYER_X, RUNNER_GROUND_Y, 14, 1.45);
            this.spawnBurst(RUNNER_PLAYER_X + 12, RUNNER_GROUND_Y - 16, '#fde047', 8);
            this.addPop(RUNNER_PLAYER_X + 10, RUNNER_GROUND_Y - 88, '🛷 슝~ 점프! ✨', '#fef08a');
          }
        }

        // ---- CONTROLS: Responsive Double Jump (Confirm / Space / Up) + Slide (Down / Cancel / Shift)! ----
        // Includes 160ms Jump Buffer + 140ms Coyote Time + zero conflict when holding Slide & pressing Jump simultaneously!
        const onGround = this.playerY >= RUNNER_GROUND_Y - 1 && !this.isOverGap(this.distance);
        if (onGround) {
          this.coyote = 0.14;
          this.jumpsLeft = 2;
        } else {
          this.coyote = Math.max(0, this.coyote - dt);
        }
        if (this.jumpLockTimer > 0) this.jumpLockTimer = Math.max(0, this.jumpLockTimer - dt);

        const jumpNow = G.Input.justPressed.confirm || G.Input.justPressed.up;
        if (jumpNow) this.jumpBuf = 0.16;
        else if (this.jumpBuf > 0) this.jumpBuf = Math.max(0, this.jumpBuf - dt);

        if (this.jumpBuf > 0 && this.coyote > 0) {
          // First Jump (always cleanly overrides Slide!)
          this.vy = -675;
          this.jumpsLeft = 1;
          this.coyote = 0;
          this.jumpBuf = 0;
          this.jumpLockTimer = 0.24;
          this.sliding = false;
          G.Audio.sfx.jump();
          this.spawnSnowSpray(RUNNER_PLAYER_X, RUNNER_GROUND_Y, 10, 1.25);
        } else if (jumpNow && this.jumpsLeft > 0) {
          // Second Air Spin Jump!
          this.vy = -610;
          this.jumpsLeft = 0;
          this.jumpBuf = 0;
          this.jumpLockTimer = 0.20;
          this.spinTimer = 0.48;
          this.sliding = false;
          G.Audio.sfx.flutter();
          this.spawnBurst(RUNNER_PLAYER_X, this.playerY - 10, '#bae6fd', 8);
        } else {
          this.sliding = onGround && this.jumpLockTimer <= 0 && (G.Input.held.down || G.Input.held.cancel);
        }

        // Snappy fast-fall ONLY after takeoff peak or on fresh mid-air down/cancel tap (never fights a fresh Jump!)
        const slideHeld = G.Input.held.down || G.Input.held.cancel;
        const slideFresh = G.Input.justPressed.down || G.Input.justPressed.cancel;
        if (!onGround && (slideFresh || (slideHeld && this.jumpLockTimer <= 0 && this.vy > -80)) && this.vy < 520) {
          this.vy += 1400 * dt;
        }

        // Gravity & Ground / Gap Physics (Super Professor floats cleanly over gaps!)
        const prevY = this.playerY;
        this.vy += 1780 * dt;
        this.playerY += this.vy * dt;
        if ((!overGap || this.superTimer > 0) && prevY <= RUNNER_GROUND_Y + 14 && this.playerY >= RUNNER_GROUND_Y && this.vy >= 0) {
          this.playerY = RUNNER_GROUND_Y;
          this.vy = 0;
          this.jumpsLeft = 2;
        }
      }

      if (G.Input.justPressed.action) this.shootWeapon();
      if (G.Input.justPressed.special && G.state.medkits > 0 && G.state.energy < G.state.maxEnergy) {
        G.state.medkits -= 1;
        G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + 8);
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.peach();
        this.addPop(RUNNER_PLAYER_X, this.playerY - 90, '🧰 구급상자! +8 에너지!', '#86efac');
      }

      // Smooth duck-tuck animation & continuous roaring snow-spray rooster tail!
      const nowOnGround = this.playerY >= RUNNER_GROUND_Y - 1 && !overGap;
      this.tuckBlend += ((this.sliding ? 1 : 0) - this.tuckBlend) * Math.min(1, dt * 16);
      if (nowOnGround && !this.wasOnGround) {
        // Big powdery snow splash when sled lands back on the slope!
        this.spawnSnowSpray(RUNNER_PLAYER_X, RUNNER_GROUND_Y, 16, 1.5);
        G.Input.vibrate(45, 0.2, 0.28);
      }
      if (nowOnGround) {
        this.sprayAccum += dt * (this.sliding ? 64 : this.superTimer > 0 ? 58 : 38);
        while (this.sprayAccum >= 1) {
          this.sprayAccum -= 1;
          this.spawnSnowSpray(RUNNER_PLAYER_X, RUNNER_GROUND_Y, 1, this.sliding ? 1.45 : this.superTimer > 0 ? 1.55 : 1.08);
        }
      }
      this.wasOnGround = nowOnGround;
      // Gentle wing rescue from icy crevasse!
      if (this.playerY > H + 60) {
        this.playerY = RUNNER_GROUND_Y - 150;
        this.vy = -340;
        this.jumpsLeft = 1;
        this.hurtDalsu(2, '아야! 날개로 얼음 틈에서 올라왔어! 🪽');
      }

      // Projectiles hitting monsters / low spikes
      for (const pr of this.projectiles) {
        pr.x += pr.vx * dt;
        pr.y += (pr.vy || 0) * dt;
        for (const ob of this.obstacles) {
          if (!ob.alive) continue;
          const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
          if (Math.abs(pr.x - sx) < 62 && Math.abs(pr.y - (ob.y - 30)) < 68) {
            if (pr.kind !== 'star' && pr.kind !== 'arrow') {
              this.smashObstacleSuper(ob, pr.kind === 'comet' ? '🌌 유성 격파! 🪙 +4개' : '💡 박사빔! 🪙 +4개', '#fde047');
              if (pr.kind !== 'comet') pr.dead = true;
            } else if (ob.kind === 'monster' || ob.kind === 'low_spike') {
              ob.alive = false; pr.dead = true;
              this.coinsEarned += 4; G.Audio.sfx.monsterDefeat();
              this.spawnBurst(sx, ob.y - 30, '#fde047', 10);
              this.addPop(sx, ob.y - 68, '눈괴물 뿅! 🪙 +4개 ✨', '#fde047');
            }
          }
        }
      }
      this.projectiles = this.projectiles.filter((pr) => !pr.dead && pr.x < W + 70 && pr.y < H + 40);

      // Obstacles collision (Respects Slide Hitbox for high_gate!)
      const pTop = this.playerY - (this.sliding ? 30 : 72);
      const pBot = this.playerY;
      for (const ob of this.obstacles) {
        if (!ob.alive) continue;
        const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
        if (sx < -360) { ob.alive = false; continue; }

        let hit = false;
        if (ob.kind === 'high_gate') {
          // Overhanging icicle ceiling (y = 200..RUNNER_GROUND_Y - 52): Safe ONLY when sliding!
          if (RUNNER_PLAYER_X + 22 > sx && RUNNER_PLAYER_X - 22 < sx + ob.w && pTop < RUNNER_GROUND_Y - 46) {
            hit = true;
          }
        } else {
          // Ground spike or snow monster
          if (Math.abs(sx - RUNNER_PLAYER_X) < 38 && pBot > ob.y - 54) {
            if (ob.kind === 'monster' && this.vy > 60 && pBot < ob.y - 18) {
              ob.alive = false; this.vy = -520; this.jumpsLeft = 2;
              this.coinsEarned += 4; G.Audio.sfx.monsterDefeat();
              this.spawnBurst(sx, ob.y - 30, '#fde047', 10);
              this.addPop(sx, ob.y - 70, '폴짝 격파! 🪙 +4개!', '#fde047');
              continue;
            }
            hit = true;
          }
        }

        if (hit) {
          if (this.superTimer > 0) {
            this.smashObstacleSuper(ob, '💥 박사 피버 돌파! 🪙 +4개!', '#fde047');
          } else {
            ob.alive = false;
            this.hurtDalsu(3, ob.kind === 'high_gate' ? '❄️ 앗! 쏙 숙여요! 🩹' : '❄️ 아야! 점프 조심! 🩹');
          }
        }
      }
      this.obstacles = this.obstacles.filter((ob) => ob.alive);

      // Collectibles (Star-Candies, Big Stars, Mystic Peaches, Radiant Professor Book!)
      const pyCenter = this.playerY - (this.sliding ? 18 : 38);
      for (const it of this.items) {
        if (it.got) continue;
        const sx = RUNNER_PLAYER_X + (it.worldX - this.distance);
        if (sx < -80) { it.got = true; continue; }
        const magnetR = this.superTimer > 0 ? 150 : 54;
        const d = Math.hypot(sx - RUNNER_PLAYER_X, it.y - pyCenter);
        if (this.superTimer > 0 && d < 220 && it.kind !== 'super_book') {
          it.worldX += (this.distance - it.worldX) * Math.min(1, dt * 10);
          it.y += (pyCenter - it.y) * Math.min(1, dt * 10);
        }
        if (d < magnetR) {
          it.got = true;
          if (it.kind === 'super_book') {
            this.items = this.items.filter((x) => !x.got);
            this.cutin = { timer: 0, duration: 1.15, level: G.Data.getProfessorLevel(G.state), nextDuration: 8 };
            G.Audio.sfx.superTransform();
            G.Input.vibrate(420, 0.75, 0.9);
            return;
          } else if (it.kind === 'peach') {
            const healAmt = 4 + G.Data.getDifficultyConfig(G.state).healBonus;
            G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + healAmt);
            G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.peach();
            this.addPop(sx, it.y - 30, `🍑 신비의 복숭아! +${healAmt}!`, '#fbcfe8');
          } else if (it.kind === 'big_star') {
            this.coinsEarned += 5; this.combo += 1; this.comboTimer = 2.6;
            if (G.Audio.sfx.bigStar) G.Audio.sfx.bigStar(); else G.Audio.sfx.peach();
            this.spawnBurst(sx, it.y, '#fde047', 10);
            this.addPop(sx, it.y - 26, '🌟 대왕 별코인 🪙 +5개!', '#fde047');
          } else {
            this.coinsEarned += 1; this.combo += 1; this.comboTimer = 2.4;
            if (G.Audio.sfx.starCandy) G.Audio.sfx.starCandy(this.combo); else G.Audio.sfx.coin();
            if (this.combo > 0 && this.combo % 20 === 0) {
              this.coinsEarned += 8;
              this.addPop(RUNNER_PLAYER_X, this.playerY - 105, `🔥 ${this.combo} 콤보 보너스 🪙 +8개!!`, '#fb7185');
            }
          }
        }
      }
      this.items = this.items.filter((it) => !it.got);

      if (this.distance >= this.goalDist) {
        this.finished = true;
        this.finishTimer = 0;
        G.Audio.sfx.gachaPop();
        G.Input.vibrate(220, 0.5, 0.6);
        G.Trips.finish(this);
      }
    },

    drawJumpSignpost(ctx, signX, groundY, t) {
      // Crisp Alpine Yellow Diamond Jump Signpost for Normal/Hard mode (ZERO fake auto-ramp illusion!)
      ctx.save();
      ctx.translate(signX, groundY);

      // Sturdy snow-dusted wooden signpost pole planted cleanly into the trackside snow
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.fillRect(-5, -72, 10, 74);
      ctx.strokeRect(-5, -72, 10, 74);
      // Small snow mound at base of pole
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 6, 0, Math.PI, 0);
      ctx.fill();

      // Gentle eye-catching attention pulse on the yellow diamond board!
      const bob = Math.sin(t * 7) * 2.5;
      ctx.translate(0, -86 + bob);

      // Glowing outer aura halo
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 8);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(0, -34); ctx.lineTo(34, 0); ctx.lineTo(0, 34); ctx.lineTo(-34, 0); ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bright Alpine Yellow Diamond Signboard
      const sg = ctx.createLinearGradient(0, -28, 0, 28);
      sg.addColorStop(0, '#fef08a');
      sg.addColorStop(1, '#facc15');
      ctx.fillStyle = sg;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(28, 0); ctx.lineTo(0, 28); ctx.lineTo(-28, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Inner crisp dark border diamond
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -22); ctx.lineTo(22, 0); ctx.lineTo(0, 22); ctx.lineTo(-22, 0); ctx.closePath();
      ctx.stroke();

      // Bold iconic arched JUMP arrow right inside the diamond!
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 10);
      ctx.quadraticCurveTo(-5, -8, 10, -8);
      ctx.stroke();
      // Arrowhead pointing up-right!
      ctx.beginPath();
      ctx.moveTo(3, -15);
      ctx.lineTo(11, -8);
      ctx.lineTo(4, 0);
      ctx.stroke();
      ctx.restore();
    },

    drawJumpIndicator(ctx, x, groundY, t) {
      const isEasyKidsMode = (G.state && G.state.difficulty === 'easy');
      if (isEasyKidsMode) {
        this.drawJumpRampCue(ctx, x, groundY, t);
      } else {
        this.drawJumpSignpost(ctx, x - 24, groundY, t);
      }
    },

    drawJumpRampCue(ctx, rampX, groundY, t) {
      // Sculpted Candy-Blue & Gold Snow Launch Ramp with pulsing upward light chevrons (100% wordless JUMP cue!)
      ctx.save();
      ctx.translate(rampX, groundY);
      const rg = ctx.createLinearGradient(-74, 0, 12, -32);
      rg.addColorStop(0, '#bae6fd');
      rg.addColorStop(0.55, '#38bdf8');
      rg.addColorStop(1, '#fde047');
      ctx.fillStyle = rg;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-78, 2);
      ctx.quadraticCurveTo(-24, -4, 14, -30);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pulsing golden upward chevrons gliding up the snow ramp!
      for (let k = 0; k < 2; k++) {
        const pulse = 0.45 + 0.55 * Math.sin(t * 9 - k * 1.4);
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cx = -36 + k * 24;
        const cy = -8 - k * 9;
        ctx.beginPath();
        ctx.moveTo(cx - 8, cy + 5);
        ctx.lineTo(cx, cy - 5);
        ctx.lineTo(cx + 8, cy + 5);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawSnowSled(ctx, t, opts = {}) {
      const isSuper = !!opts.isSuper;
      const tuck = opts.tuck || 0;
      ctx.save();

      // Gleaming curved golden steel runners carving through snow!
      ctx.strokeStyle = isSuper ? '#fef08a' : '#f59e0b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-48, 0);
      ctx.lineTo(36, 0);
      ctx.quadraticCurveTo(56, 0, 58, -19);
      ctx.stroke();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-48, 2.5);
      ctx.lineTo(36, 2.5);
      ctx.quadraticCurveTo(58, 2.5, 60, -19);
      ctx.stroke();

      // Vertical runner struts
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-30, -2); ctx.lineTo(-26, -15);
      ctx.moveTo(22, -2); ctx.lineTo(26, -15);
      ctx.stroke();

      // Candy-red & gold storybook wooden sled body!
      const bodyG = ctx.createLinearGradient(0, -34, 0, -10);
      bodyG.addColorStop(0, isSuper ? '#fde047' : '#fb7185');
      bodyG.addColorStop(1, isSuper ? '#ec4899' : '#e11d48');
      ctx.fillStyle = bodyG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(-44, -14);
      ctx.lineTo(42, -14);
      ctx.quadraticCurveTo(52, -16, 48, -28);
      ctx.lineTo(28, -28);
      ctx.quadraticCurveTo(18, -20, -24, -22);
      ctx.lineTo(-42, -38);
      ctx.quadraticCurveTo(-50, -38, -48, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bright snow-trim stripe & star badge on sled side!
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-38, -19); ctx.lineTo(40, -19);
      ctx.stroke();
      G.Art.drawStar(ctx, 18, -21, 5, 7, 3, '#fef08a', '#92400e');

      // Aerodynamic shimmering wind-cone over the sled when tucked low!
      if (tuck > 0.15) {
        ctx.save();
        ctx.globalAlpha = tuck * 0.65;
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(64, -16);
        ctx.quadraticCurveTo(22, -48, -52, -34);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(58, -10);
        ctx.quadraticCurveTo(14, -40, -58, -24);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    },

    draw(ctx) {
      const t = this.time;
      const isAurora = this.stage && this.stage.id === '3-2';
      ctx.save();
      if (!G.ArtStyle.still() && this.shakeTimer > 0) ctx.translate((G.ArtStyle.fleck() - 0.5) * 9, (G.ArtStyle.fleck() - 0.5) * 7);

      // Subtle exhilarating downhill slope tilt (+3°) so the player feels like racing DOWN a snow mountain!
      ctx.translate(W * 0.5, H * 0.52);
      ctx.rotate(0.052);
      ctx.translate(-W * 0.5, -H * 0.52);

      // Ice Kingdom Sky & Aurora (oversized bounds so downhill tilt never clips corners!)
      const sky = ctx.createLinearGradient(0, -120, 0, H + 120);
      sky.addColorStop(0, isAurora ? '#1e1b4b' : '#0284c7');
      sky.addColorStop(0.55, isAurora ? '#312e81' : '#7dd3fc');
      sky.addColorStop(1, isAurora ? '#6366f1' : '#e0f2fe');
      ctx.fillStyle = sky; ctx.fillRect(-160, -160, W + 320, H + 320);

      G.Art.drawScenery(ctx, 'ice', -85, -75, W+170, H+30, isAurora ? .36 : 1);
      if (isAurora) {
        ctx.save(); ctx.globalAlpha = 0.45;
        for (let k = 0; k < 3; k++) {
          const ag = ctx.createLinearGradient(-80, 40, W + 80, 240);
          ag.addColorStop(0, '#34d399'); ag.addColorStop(0.5, '#38bdf8'); ag.addColorStop(1, '#f472b6');
          ctx.strokeStyle = ag; ctx.lineWidth = 38;
          ctx.beginPath();
          for (let x = -120; x <= W + 120; x += 64) {
            const y = 95 + k * 34 + Math.sin(x * 0.008 + t * 2 + k) * 32;
            if (x === -120) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Fast Midground Snow-Dusted Pine Trees rushing past for vivid sledding speed!
      for (let i = 0; i < 10; i++) {
        const tx = ((i * 195 - this.distance * 0.52) % (W + 420) + (W + 420)) % (W + 420) - 210;
        const th = 72 + (i % 3) * 24;
        ctx.fillStyle = isAurora ? 'rgba(56, 189, 248, 0.32)' : 'rgba(14, 165, 233, 0.25)';
        ctx.beginPath();
        ctx.moveTo(tx, RUNNER_GROUND_Y - th);
        ctx.lineTo(tx - 34, RUNNER_GROUND_Y + 4);
        ctx.lineTo(tx + 34, RUNNER_GROUND_Y + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        ctx.beginPath();
        ctx.moveTo(tx, RUNNER_GROUND_Y - th);
        ctx.lineTo(tx - 15, RUNNER_GROUND_Y - th * 0.58);
        ctx.lineTo(tx + 15, RUNNER_GROUND_Y - th * 0.58);
        ctx.closePath();
        ctx.fill();
      }

      // Rushing white wind speed-lines across the slope!
      ctx.save();
      ctx.lineCap = 'round';
      for (const wl of this.speedLines) {
        ctx.globalAlpha = wl.alpha * (this.sliding || this.superTimer > 0 ? 1.65 : 1);
        ctx.strokeStyle = this.superTimer > 0 ? '#fef08a' : '#ffffff';
        ctx.lineWidth = this.sliding ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(wl.x, wl.y);
        ctx.lineTo(wl.x + wl.len, wl.y);
        ctx.stroke();
      }
      ctx.restore();

      // ---- 2D SNOWY DOWNHILL SLED TRACK WITH CREVASSE GAPS & LAUNCH RAMPS! ----
      const visibleGaps = this.gaps
        .map((g) => ({ x1: RUNNER_PLAYER_X + (g.startX - this.distance), x2: RUNNER_PLAYER_X + (g.endX - this.distance) }))
        .filter((g) => g.x2 > -140 && g.x1 < W + 180)
        .sort((a, b) => a.x1 - b.x1);

      let drawX = -160;
      const drawGroundStrip = (x1, x2) => {
        if (x2 <= x1) return;
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(x1, RUNNER_GROUND_Y, x2 - x1, H - RUNNER_GROUND_Y + 260);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x1, RUNNER_GROUND_Y, x2 - x1, 24);
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x1, RUNNER_GROUND_Y); ctx.lineTo(x2, RUNNER_GROUND_Y); ctx.stroke();
      };
      for (const g of visibleGaps) {
        drawGroundStrip(drawX, Math.max(drawX, g.x1));
        drawX = Math.max(drawX, g.x2);
      }
      drawGroundStrip(drawX, W + 220);

      // Draw Jump Indicator before every Crevasse Gap (Auto-Ramp in Easy mode | Jump Signpost in Normal/Hard!)
      for (const g of visibleGaps) {
        if (g.x1 > -80 && g.x1 < W + 160) {
          this.drawJumpIndicator(ctx, g.x1 - 12, RUNNER_GROUND_Y, t);
        }
      }

      // Fast speed stripes carved on snow surface
      ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 125 - this.distance) % (W + 280) + (W + 280)) % (W + 280) - 140;
        if (!visibleGaps.some((g) => sx > g.x1 - 20 && sx < g.x2 + 20)) {
          ctx.fillRect(sx, RUNNER_GROUND_Y + 34, 68, 7);
        }
      }

      // Approaching Crystal Winter Festival Finish Arch!
      const rem = this.goalDist - this.distance;
      if (rem < 1150) {
        const gx = RUNNER_PLAYER_X + rem;
        const iceLabel = this.stage.id === '3-2' ? '🐧 펭귄 관문!' : '🏁 GOAL · 골인!';
        if (G.SharedAdventure && G.SharedAdventure.drawIceFinishGate) {
          G.SharedAdventure.drawIceFinishGate(ctx, gx, RUNNER_GROUND_Y, t, iceLabel, this.finished, this.finishTimer);
        }
      }

      G.Trips.drawFlight(ctx,this,t);
      // Collectibles (Pastel Star-Candies, Big Stars, Mystic Peaches, Professor Book!)
      const candyColors = ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#c084fc'];
      for (const it of this.items) {
        const sx = RUNNER_PLAYER_X + (it.worldX - this.distance);
        if (sx < -100 || sx > W + 140) continue;
        if (it.kind === 'super_book') {
          G.Art.drawRadiantProfessorBook(ctx, sx, it.y, t, 1.15);
        } else if (it.kind === 'peach') {
          G.Art.drawMysticPeach(ctx, sx, it.y, t, 1.05);
        } else if (it.kind === 'big_star') {
          G.Art.drawStar(ctx, sx, it.y + Math.sin(t * 7 + sx * 0.02) * 5, 5, 24, 13, '#ffdf36', '#77415c');
        } else {
          G.Art.drawStar(ctx, sx, it.y + Math.sin(t * 6 + sx * 0.03) * 4, 5, 13, 6, candyColors[it.colorIdx || 0], '#1e293b');
        }
      }

      // Obstacles (100% Wordless Visual Guidance: Frosted Ice Tunnels w/ Downward Light Chevrons, Ramp+Spikes, Snow Monsters!)
      for (const ob of this.obstacles) {
        if (!ob.alive) continue;
        const sx = RUNNER_PLAYER_X + (ob.worldX - this.distance);
        if (sx < -380 || sx > W + 180) continue;
        if (ob.kind === 'high_gate') {
          // 1. Bright glowing safe floor-lane light right under the Ice Tunnel (visually pulls eyes LOW!)
          ctx.save();
          const laneG = ctx.createLinearGradient(0, RUNNER_GROUND_Y - 46, 0, RUNNER_GROUND_Y);
          laneG.addColorStop(0, 'rgba(56, 189, 248, 0)');
          laneG.addColorStop(1, 'rgba(56, 189, 248, 0.34)');
          ctx.fillStyle = laneG;
          ctx.fillRect(sx - 64, RUNNER_GROUND_Y - 46, ob.w + 90, 46);

          // 2. Storybook Frosted Ice Tunnel Bridge Roof (ZERO text — pure visual shape!)
          const grad = ctx.createLinearGradient(0, 170, 0, ob.y);
          grad.addColorStop(0, '#0284c7'); grad.addColorStop(0.6, '#38bdf8'); grad.addColorStop(1, '#bae6fd');
          ctx.fillStyle = grad; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, sx, 165, ob.w, ob.y - 165, 22);
          ctx.fill(); ctx.stroke();

          // Fluffy snowdrift cap across tunnel top
          ctx.fillStyle = '#ffffff';
          G.Art.drawRoundedRect(ctx, sx - 6, 154, ob.w + 12, 30, 15);
          ctx.fill(); ctx.stroke();

          // Jagged crystal icicles hanging neatly along the ceiling rim
          ctx.fillStyle = '#e0f2fe';
          for (let ix = sx + 18; ix < sx + ob.w - 14; ix += 34) {
            ctx.beginPath(); ctx.moveTo(ix - 11, ob.y); ctx.lineTo(ix + 11, ob.y); ctx.lineTo(ix, ob.y + 15); ctx.closePath();
            ctx.fill(); ctx.stroke();
          }

          // 3. Three Cascading Animated Downward Light Chevrons (⌄) built cleanly into the tunnel face — ZERO words!
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          const leadX = sx + 38;
          for (let k = 0; k < 3; k++) {
            const wave = 0.25 + 0.75 * Math.max(0, Math.sin(t * 7.5 - k * 1.1));
            const cy = ob.y - 92 + k * 24;
            ctx.globalAlpha = wave;
            ctx.strokeStyle = k === 2 ? '#fef08a' : '#ffffff';
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.moveTo(leadX - 18, cy - 8);
            ctx.lineTo(leadX, cy + 8);
            ctx.lineTo(leadX + 18, cy - 8);
            ctx.stroke();
          }
          ctx.restore();
        } else if (ob.kind === 'low_spike') {
          // Auto-Ramp in Easy mode | Yellow Jump Signpost in Normal/Hard mode + crystal ice spikes!
          this.drawJumpIndicator(ctx, sx - 42, ob.y, t);
          ctx.save();
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(sx - 28, ob.y); ctx.lineTo(sx - 10, ob.y - 54); ctx.lineTo(sx + 6, ob.y - 16);
          ctx.lineTo(sx + 18, ob.y - 46); ctx.lineTo(sx + 30, ob.y); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else {
          G.Art.drawMonster(ctx, sx, ob.y, { time: t, scale: 1.12, variant: 'snow', facing: -1 });
        }
      }

      // ---- ROARING POWDERY SNOW-SPRAY ROOSTER TAIL BLASTING BEHIND THE SLED! ----
      for (const sp of this.snowSpray) {
        const a = Math.max(0, Math.min(1, sp.life / sp.maxLife));
        ctx.save();
        ctx.globalAlpha = a * (sp.flake ? 0.95 : 0.84);
        ctx.fillStyle = sp.tint;
        if (sp.flake) {
          G.Art.drawStar(ctx, sp.x, sp.y, 4, sp.r * 1.4, sp.r * 0.55, '#ffffff');
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // ---- DRAW HARONG RIDING THE CANDY-RED & GOLD SNOW SLED! ----
      if (!(this.invuln > 0 && this.superTimer <= 0 && Math.floor(t * 18) % 2 === 0)) {
        const isSuper = this.superTimer > 0;
        const expr = this.finished ? 'cheer' : isSuper ? 'aha' : this.hurtTimer > 0 ? 'hurt' : 'excited';
        const airPitch = this.ramp ? -Math.atan(284*(this.distance-this.ramp.foot)/(450*450))
          : this.playerY < RUNNER_GROUND_Y - 3
          ? Math.max(-0.34, Math.min(0.24, this.vy * 0.00045))
          : Math.sin(t * 24) * 0.018;
        const tuck = this.tuckBlend || (this.sliding ? 1 : 0);

        ctx.save();
        ctx.translate(RUNNER_PLAYER_X, this.playerY - 16);
        if (this.spinTimer > 0) {
          ctx.rotate((1 - this.spinTimer / 0.48) * Math.PI * 2);
        } else {
          ctx.rotate(airPitch);
        }

        // Draw Harong seated proudly inside the sled (crouches LOW inside when tucking!)
        ctx.save();
        ctx.translate(-4, -14 + tuck * 11);
        ctx.rotate(tuck * 0.28);
        ctx.scale(1 + tuck * 0.08, 1 - tuck * 0.34);
        G.Art.drawDalsu(ctx, 0, 8, {
          time: t, scale: isSuper ? 1.14 : 1.06, facing: 1, skiing: false,
          jumping: this.playerY < RUNNER_GROUND_Y - 2,
          noShadow: true,
          expression: expr, superMode: isSuper, superLevel: this.superLevel,
          showWeapon: !isSuper && tuck < 0.4 && G.state.weapon !== 'none'
        });
        ctx.restore();

        // Draw Candy-Red & Gold Snow Sled around Harong's seat!
        this.drawSnowSled(ctx, t, { isSuper, tuck });
        if(this.flight) G.Trips.wing(ctx,-21,-5,1.05,t);
        ctx.restore();
      }

      // Super Laser, Lightning & Projectiles
      if (this.laserFx) {
        const lf = this.laserFx;
        ctx.save(); ctx.globalAlpha = Math.max(0, lf.timer / lf.max) * 0.9;
        const lg = ctx.createLinearGradient(0, lf.y - 36, 0, lf.y + 36);
        lg.addColorStop(0, '#fb7185'); lg.addColorStop(0.35, '#fde047'); lg.addColorStop(0.7, '#34d399'); lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg; ctx.fillRect(RUNNER_PLAYER_X + 24, lf.y - 36, W, 72);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(RUNNER_PLAYER_X + 24, lf.y - 12, W, 24);
        ctx.restore();
      }
      for (const l of this.lightningFx) {
        ctx.save(); ctx.globalAlpha = Math.max(0, l.life / l.max);
        G.Art.drawLightningBolt(ctx, l.x1, l.y1, l.x2, l.y2, { segments: 8, jitter: 20, color: l.color, width: 5, seed: l.seed });
        ctx.restore();
      }
      for (const pr of this.projectiles) {
        if (pr.kind === 'arrow') {
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(pr.x - 16, pr.y); ctx.lineTo(pr.x + 14, pr.y); ctx.stroke();
          G.Art.drawHeart(ctx, pr.x + 16, pr.y, 7, '#fb7185');
        } else {
          ctx.save();ctx.translate(pr.x,pr.y);ctx.rotate(Math.atan2(pr.vy||0,pr.vx||1));
          G.Book.pen(ctx).path('M-39 0 L-5 -6 V6Z','#f7bfea','#86449a',2);ctx.restore();
          G.Art.drawStar(ctx, pr.x, pr.y, 5, pr.kind === 'comet' ? 18 : 14, 6, pr.kind === 'comet' ? '#e879f9' : '#fde047', '#ec4899');
        }
      }

      if (this.ambulanceRescue) G.Art.drawAmbulance(ctx, this.ambulanceRescue.x, RUNNER_GROUND_Y, t, 1.15, true);

      // Snowflakes, particles & pop texts
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      for (const s of this.snowflakes) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }
      for (const pt of this.particles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, pt.life);
        G.Art.drawStar(ctx, pt.x, pt.y, 4, 7, 3, pt.color); ctx.restore();
      }
      for (const tx of this.popTexts) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, tx.life));
        ctx.font = '900 20px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = '#1e293b'; ctx.strokeText(tx.text, tx.x, tx.y);
        ctx.fillStyle = tx.color; ctx.fillText(tx.text, tx.x, tx.y); ctx.restore();
      }
      ctx.restore();

      // Glowing Combo Badge (top-right below HUD!)
      if (this.combo >= 3) {
        ctx.save();
        const sc = 1 + Math.sin(t * 14) * 0.05;
        ctx.translate(1070, 118); ctx.scale(sc, sc);
        ctx.fillStyle = 'rgba(251, 113, 133, 0.94)'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3.5;
        G.Art.drawRoundedRect(ctx, -95, -24, 190, 48, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`🔥 ${this.combo} COMBO!`, 0, 8);
        ctx.restore();
      }

      if (this.swarmBannerTimer > 0 && Math.floor(t * 8) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(2, 132, 199, 0.92)'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 350, 96, 580, 48, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🛷❄️ 폭풍 눈썰매 구간!! 신나게 돌파해요!! ⚡', 640, 128);
        ctx.restore();
      }

      G.Scenes.cave.drawProgressBar(ctx, Math.min(1, this.distance / this.goalDist), `🛷 ${this.stage.id}`, this.stage.id === '3-2' ? '🐧 수문장!' : '🎁 골인!');
      G.SharedAdventure.drawSuperTimerBar(ctx, this.superTimer, this.superMax, this.superLevel, t);
      if (this.cutin) G.Art.drawSuperTransformCutin(ctx, this.cutin.timer / this.cutin.duration, this.cutin.level, G.state);

      if(this.finished) G.Trips.snapshot(ctx,this);

      // Sleek Floating 360° Virtual Joystick Indicator when dragging directly on the ocean!
      const cs = G.Input && G.Input.canvasStick;
      if (cs && cs.active && !this.levelUpCards) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cs.originX, cs.originY, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.92)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cs.curX, cs.curY, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  };

  /* =====================================================================
   * 2. WORLD 4 — 360° OCEAN SURVIVOR ARENA & AUTO-WEAPON EVOLUTION FINALE!
   *    - Sail freely in 360° across sparkling ocean arena!
   *    - Auto-firing Stackable Weapons: Wave Cannon, Orbiting Stars,
   *      Sky Lightning, Pearl Bubble Nova & Treasure Magnet!
   *    - Magnetic EXP Star-Pearls -> In-Stage 3-Card Level-Up Power-Ups!
   *    - Massive 360° Sea Swarms + Super Professor Mode Dopamine Finale!
   * ===================================================================== */
  const ARENA_W = 2400;
  const ARENA_H = 1600;

  const OCEAN_UPGRADES = [
    { id:'wave_cannon', emoji:'🌊', name:'파도 대포', maxLv:5, effect:lv => `${lv}발 발사!` },
    { id:'orbit_stars', emoji:'⭐', name:'빙글별', maxLv:5, effect:lv => `별 ${lv+1}개로 막아!` },
    { id:'sea_lightning', emoji:'⚡', name:'번개', maxLv:5, effect:lv => `${lv+1}곳에 쾅!` },
    { id:'bubble_nova', emoji:'🫧', name:'거품 파도', maxLv:5, effect:lv => lv === 1 ? '둥글게 펑!' : `방울 ${lv+1}개!` },
    { id:'magnet_sail', emoji:'🧲', name:'보물 자석', maxLv:4, effect:() => '달리며 쏙쏙!' },
    { id:'ocean_peach', emoji:'🍑', name:'복숭아', effect:() => '❤️ +6　🪙 +10' }
  ];

  // Draw a miniature encounter without advancing combat, spawning real shots or granting rewards.
  function drawOceanPreview(c, id, lv, t) {
    c.save();
    c.scale(c.canvas.width / 320, c.canvas.height / 200);
    const {oval, path, stroke} = G.Book.pen(c);
    const sky = c.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, id === 'sea_lightning' ? '#584990' : '#38c5d6');
    sky.addColorStop(1, '#1965a7');
    c.fillStyle = sky;
    c.fillRect(0, 0, 320, 200);
    for (let i = 0; i < 16; i++) {
      const x = 350 - (i * 157 + t * (id === 'magnet_sail' ? 105 : 20)) % 400;
      stroke(`M${x} ${12 + i*51%184} q9 7 17 0 q9 7 17 0`, '#ffffff49', 4);
    }
    const boat = (x, y, scale) => G.WorldArt.drawDalsuBoat(c, x, y, t, { scale, expression:'excited' });
    const monster = (x, y, scale) => G.Art.drawMonster(c, x, y, { time:t, scale, variant:'cave', facing:-1 });
    const p = t % 1;
    if (id === 'wave_cannon') {
      boat(69, 151, .91);
      monster(271, 136, 1.12);
      for (let i = 0; i < lv; i++) {
        const dy = i - (lv - 1) / 2;
        c.save();
        c.translate(120 + p * 118, 100 + dy * (22 + p * 13));
        c.rotate(dy * .14);
        path('M-23 -5 H2 L5 4 L-23 5Z', '#ffffff67', null);
        path('M-10 -15 Q24 0 -10 15 Q2 0 -10 -15Z', lv===5 ? '#f995c5' : lv===4 ? '#ffdb46' : '#78eaff', '#fff', 3);
        c.restore();
      }
    } else if (id === 'orbit_stars' || id === 'bubble_nova') {
      const stars = id === 'orbit_stars';
      const r = stars ? 115 : 62 + p * (38 + lv * 6);
      oval(160, 100, r, r*.64, stars ? null : '#d2faff33', stars ? '#fff7aa88' : '#d6fbff', stars ? 3 : 6);
      boat(160, 145, .87);
      if (stars || lv >= 2) for (let i = 0; i <= lv; i++) {
        const a = i * 2 * Math.PI / (lv+1) + (stars ? t*(1.4+lv*.2) : 0);
        const x = 160 + r*Math.cos(a), y = 100 + r*.64*Math.sin(a);
        if (stars) {
          const color = lv === 5 ? ['#ffa7c2','#ffec63','#75ddff','#84efb3'][i%4] : '#ffe451';
          G.Art.drawStar(c, x, y, 5, 21, 10, color, '#994420');
        } else {
          oval(x,y,14,14,lv >= 4 ? '#ff9ed8' : '#8ce6ff','#fff');
          oval(x-5,y-5,4,4,'#fff',null);
        }
      }
    } else if (id === 'sea_lightning') {
      for (let i = 0; i <= lv; i++) {
        const x = (i+.5)*320/(lv+1);
        const y = 150 + (i%2)*24 - 12*Math.sin(t*6+i);
        monster(x,y,lv>3 ? .65 : .92);
        c.save();
        c.translate(x,y-56);
        c.scale(.78, .8 + .06*Math.sin(t*6+i));
        path('M-4 -88 L21 -88 L4 -54 H23 L-11 0 L-5 -37 H-22Z',
          lv>=4 && i%2 ? '#ffa1cf' : '#ffe446', '#fff', 4);
        c.restore();
      }
    } else if (id === 'magnet_sail') {
      boat(176, 154, 1.06);
      c.font = '58px sans-serif';
      c.textAlign = 'center';
      c.fillText('🧲', 85, 85);
      for (let i = 0; i < 6; i++) {
        const d = 1 - (t * (.65 + .1*lv) + i*.32) % 1;
        const x = 166 + (i%2 ? -1 : 1) * (56 + d*92);
        const y = 112 + (Math.floor(i/2)-1) * (16 + d*60);
        G.Art.drawStar(c,x,y,4,15,7,'#ffe451','#fff');
      }
    } else {
      G.Art.drawMysticPeach(c, 160, 113, t, 2.25);
      for (let i = 0; i < 4; i++) {
        const rise = (p + .25*i) % 1;
        G.Art.drawHeart(c, i%2 ? 63 : 254, 173 - rise*140, 18, '#ff86a7');
      }
    }
    c.restore();
  }

  const OceanArenaScene = {
    stage: null,
    time: 0,
    surviveGoal: 48,
    elapsed: 0,
    px: ARENA_W / 2,
    py: ARENA_H / 2,
    facing: 1,
    camX: ARENA_W / 2 - W / 2,
    camY: ARENA_H / 2 - H / 2,
    invuln: 0,
    hurtTimer: 0,
    shootCd: 0,
    // Survivor progression!
    level: 1,
    exp: 0,
    expNext: 7,
    kills: 0,
    coinsEarned: 0,
    upgrades: null,
    levelUpCards: null,
    selCard: 0,
    // Auto-weapon timers
    waveCd: 0.2,
    boltCd: 1.0,
    novaCd: 2.2,
    novaWaves: [],
    // Entities
    enemies: [],
    gems: [],
    pickups: [],
    projectiles: [],
    enemyProjectiles: [],
    lightningFx: [],
    laserFx: null,
    particles: [],
    popTexts: [],
    spawnTimer: 0.5,
    bookTimes: [],
    bossSpawned: false,
    swarmBannerTimer: 0,
    swarmAnnounced: false,
    finished: false,
    finishTimer: 0,
    ambulanceRescue: null,
    cutin: null,
    superTimer: 0,
    superMax: 8,
    superLevel: 1,
    superSkillCd: 0,
    superLaserCd: 0,
    shakeTimer: 0,

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[6];
      this.time = 0;
      this.surviveGoal = this.stage.length || 48;
      this.elapsed = 0;
      this.px = ARENA_W / 2;
      this.py = ARENA_H / 2;
      G.Trips.rescue(this);
      this.vx = 0;
      this.vy = 0;
      this.headingAng = 0;
      this.facing = 1;
      this.wake = [];
      this.seaDecor = Array.from({ length: 44 }, (_, i) => ({
        x: 140 + ((i * 397) % (ARENA_W - 280)),
        y: 130 + ((i * 271) % (ARENA_H - 260)),
        r: 22 + (i % 4) * 12,
        kind: i % 3 === 0 ? 'coral' : i % 3 === 1 ? 'starfish' : 'ripple',
        color: ['#38bdf8', '#f472b6', '#fde047', '#34d399'][i % 4]
      }));
      this.camX = this.px - W / 2;
      this.camY = this.py - H / 2;
      this.invuln = 1.0;
      this.hurtTimer = 0;
      this.shootCd = 0;
      this.level = 1;
      this.exp = 0;
      this.expNext = 4; // Fast snappy early level-up so players feel dramatic power spikes within seconds!
      this.kills = 0;
      this.coinsEarned = 0;
      this.upgrades = { wave_cannon: 1, orbit_stars: 1, sea_lightning: 0, bubble_nova: 0, magnet_sail: 0 };
      this.levelUpCards = this.previewButtons = null;
      this.selCard = -1;
      this.waveCd = 0.15;
      this.boltCd = 0.4;
      this.novaCd = 0.8;
      this.wakeMineCd = 0;
      this.novaWaves = [];
      this.enemies = [];
      this.gems = [];
      this.pickups = [];
      this.projectiles = [];
      this.enemyProjectiles = [];
      this.lightningFx = [];
      this.laserFx = null;
      this.particles = [];
      this.popTexts = [];
      this.spawnTimer = 0.25;
      this.bossSpawned = false;
      this.boss2Spawned = false;
      this.kraken = null;
      this.tentacleSlams = [];
      this.bossBannerTimer = 0;
      this.bossBannerText = '';
      this.krakenDying = null;
      this.ringWaveDone = false;
      this.swarmAnnounced = false;
      this.swarmBannerTimer = 0;
      this.moment = null;
      this.finished = false;
      this.finishTimer = 0;
      this.ambulanceRescue = null;
      this.cutin = null;
      this.superTimer = 0;
      this.superMax = 8;
      this.superLevel = G.Data.getProfessorLevel(G.state);
      this.superSkillCd = 0;
      this.superLaserCd = 0;
      this.shakeTimer = 0;

      // Seed welcoming opening star-pearls (just outside initial magnet so player sails to scoop them!) & monsters for fast Lv.2!
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        this.gems.push({ x: this.px + Math.cos(a) * 245, y: this.py + Math.sin(a) * 190, val: 1, color: '#38bdf8' });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        this.enemies.push({ x: this.px + Math.cos(a) * 340, y: this.py + Math.sin(a) * 260, kind: 'monster', hp: 1, spd: 120, flash: 0, alive: true });
      }

      // Guaranteed Radiant Professor Book drops right inside the arena!
      this.bookTimes = this.stage.id === '4-2' ? [18, 40] : [20];

      G.UI.hideOverlay();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      G.Audio.playBgm('ocean');
      G.UI.setHints([
        { badge: '360°', cls: 'hint-pad', label: '스틱/화살표/화면 드래그 자유 항해! (무기 자동 발사)' },
        { badge: '✦', cls: 'hint-action', label: '추가 무기 발사 (X)' },
        { badge: '♥', cls: 'hint-special', label: '구급상자 (C)' }
      ]);
      G.UI.toast(`⛵ 손가락으로 배를 움직여 봐!`);
    },

    addPop(x, y, text, color = '#fef08a') {
      this.popTexts.push({ x, y, text, color, life: 1.0 });
    },

    spawnBurst(x, y, color = '#fde047', count = 8) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + G.ArtStyle.fleck() * 0.4;
        const spd = 70 + G.ArtStyle.fleck() * 160;
        this.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life: 0.48 + G.ArtStyle.fleck() * 0.25 });
      }
    },

    damageEnemy(en, dmg, hitColor = '#fde047', label = null) {
      if (!en.alive) return;
      // Cap single-hit burst on Colossal Kraken so Super Mode feels awesome without instant 1-shotting!
      const applied = en.isKraken ? Math.min(dmg, en.isFinalKraken ? 14 : 18) : dmg;
      en.hp -= applied;
      en.flash = 0.12;
      if (en.isKraken && !en.phase2 && en.hp > 0 && en.hp <= en.maxHp * 0.5) {
        en.phase2 = true;
        this.shakeTimer = 0.5;
        this.bossBannerTimer = 3.2;
        this.bossBannerText = en.isFinalKraken
          ? '🔥 심해 대왕 크라켄이 화가 났어요!! 거대 촉수 조심!! 🐙'
          : '🔥 아기 크라켄 대장이 화났다!! 촉수를 피해요!! 🐙';
        G.Audio.sfx.ambulance();
        G.Input.vibrate(320, 0.7, 0.85);
        this.spawnBurst(en.x, en.y, '#ef4444', 28);
        // Fair heroic recovery peaches & escort sea minions on Phase 2!
        for (let i = 0; i < 2; i++) {
          const pa = Math.random() * Math.PI * 2;
          this.pickups.push({
            x: Math.max(150, Math.min(ARENA_W - 150, this.px + Math.cos(pa) * 260)),
            y: Math.max(150, Math.min(ARENA_H - 150, this.py + Math.sin(pa) * 210)),
            kind: 'peach'
          });
        }
        if (en.isFinalKraken) {
          this.pickups.push({
            x: Math.max(180, Math.min(ARENA_W - 180, this.px + (this.px < ARENA_W / 2 ? 290 : -290))),
            y: Math.max(180, Math.min(ARENA_H - 180, this.py)),
            kind: 'super_book'
          });
        }
      }
      if (en.hp <= 0) {
        en.alive = false;
        this.kills += 1;
        if (en.isKraken) this.coinsEarned += en.isFinalKraken ? 60 : 30;
        else if (en.boss) this.coinsEarned += 20;
        else if (this.kills % 4 === 0) this.coinsEarned += 1;
        this.spawnBurst(en.x, en.y, hitColor, en.isKraken ? 44 : en.boss ? 24 : 8);
        if (en.isKraken) {
          this.tentacleSlams = [];
          this.enemyProjectiles = [];
          this.shakeTimer = 0.65;
          G.Audio.sfx.endingFanfare();
          G.Input.vibrate(420, 0.8, 0.9);
          this.addPop(en.x, en.y - 80, en.isFinalKraken ? '👑 심해 대왕 크라켄 완전 격파!! 🪙 +60개!! 💎' : '🐙 크라켄 대장 격파!! 🪙 +30개!! 💎', '#fde047');
          for (let i = 0; i < 16; i++) {
            const a = (Math.PI * 2 * i) / 16;
            this.gems.push({ x: en.x + Math.cos(a) * 52, y: en.y + Math.sin(a) * 52, val: 2, color: '#facc15' });
          }
          if (en.isFinalKraken) {
            // Epic Final Boss Defeat Finale -> Clears 4-2 triumphantly!
            this.krakenDying = { x: en.x, y: en.y, timer: 0, duration: 2.1, phase2: en.phase2 };
            this.kraken = null;
            for (const other of this.enemies) {
              if (other.alive) { other.alive = false; this.spawnBurst(other.x, other.y, '#fde047', 6); }
            }
          } else {
            this.kraken = null;
            this.pickups.push({ x: en.x, y: en.y, kind: 'peach' });
          }
        } else if (en.boss) {
          this.shakeTimer = 0.3;
          G.Audio.sfx.gachaPop();
          this.addPop(en.x, en.y - 45, '👑 대왕 바다괴물 격파!! 🪙 +50개!! 💎', '#fde047');
          for (let i = 0; i < 12; i++) {
            const a = (Math.PI * 2 * i) / 12;
            this.gems.push({ x: en.x + Math.cos(a) * 38, y: en.y + Math.sin(a) * 38, val: 2, color: '#facc15' });
          }
          this.pickups.push({ x: en.x, y: en.y, kind: 'peach' });
        } else {
          if (label) this.addPop(en.x, en.y - 32, label, hitColor);
          if (this.gems.length < 125) {
            this.gems.push({
              x: en.x + (Math.random() - 0.5) * 14,
              y: en.y + (Math.random() - 0.5) * 14,
              val: en.kind === 'octopus' || en.kind === 'shark' ? 2 : 1,
              color: en.kind === 'octopus' ? '#f472b6' : '#38bdf8'
            });
          } else {
            const g0 = this.gems[this.gems.length - 1];
            if (g0) { g0.val += 1; g0.color = '#facc15'; }
          }
          if (Math.random() < 0.036) this.pickups.push({ x: en.x, y: en.y, kind: 'peach' });
        }
      }
    },

    spawnKrakenBoss(isFinalKraken) {
      const dc = G.Data.getDifficultyConfig(G.state);
      const maxHp = isFinalKraken
        ? (dc.id === 'easy' ? 160 : dc.id === 'hard' ? 320 : 235)
        : (dc.id === 'easy' ? 68 : dc.id === 'hard' ? 130 : 95);
      const spawnAng = Math.atan2(ARENA_H / 2 - this.py, ARENA_W / 2 - this.px);
      const kx = Math.max(220, Math.min(ARENA_W - 220, this.px + Math.cos(spawnAng) * 430));
      const ky = Math.max(220, Math.min(ARENA_H - 220, this.py + Math.sin(spawnAng) * 340));
      const kr = {
        x: kx,
        y: ky,
        kind: 'kraken',
        boss: true,
        isKraken: true,
        isFinalKraken: !!isFinalKraken,
        name: isFinalKraken ? '심해 대왕 크라켄' : '아기 크라켄 대장',
        hp: maxHp,
        maxHp,
        spd: (isFinalKraken ? 102 : 96) * dc.enemySpdScale,
        radius: isFinalKraken ? 96 : 68,
        phase2: false,
        attackState: 'chase',
        attackCd: 2.0,
        patternIdx: 0,
        dashVx: 0,
        dashVy: 0,
        dashTimer: 0,
        dashAimX: this.px,
        dashAimY: this.py,
        flash: 0,
        orbitHitCd: 0,
        alive: true
      };
      this.kraken = kr;
      this.enemies.push(kr);
      this.shakeTimer = 0.55;
      this.bossBannerTimer = 3.6;
      this.bossBannerText = isFinalKraken
        ? '⚠️ 최종 보스 출현!! 거대 「🐙 심해 대왕 크라켄」을 격파하라!! ⚠️'
        : '⚠️ 바다 보스 출현!! 「🐙 아기 크라켄 대장」 등장!! ⚠️';
      G.Audio.sfx.ambulance();
      G.Input.vibrate(360, 0.75, 0.9);
      this.spawnBurst(kx, ky, '#c084fc', 32);
      G.UI.toast(this.bossBannerText, 4000);
    },

    updateKrakenAI(kr, dt) {
      if (!kr || !kr.alive) return;
      const dc = G.Data.getDifficultyConfig(G.state);
      const dx = this.px - kr.x;
      const dy = this.py - kr.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (kr.attackState === 'dash_windup') {
        kr.dashTimer -= dt;
        kr.dashAimX = this.px;
        kr.dashAimY = this.py;
        if (kr.dashTimer <= 0) {
          const ddx = kr.dashAimX - kr.x;
          const ddy = kr.dashAimY - kr.y;
          const dd = Math.hypot(ddx, ddy) || 1;
          const dashSpd = (kr.phase2 ? 490 : 410) * dc.enemySpdScale;
          kr.dashVx = (ddx / dd) * dashSpd;
          kr.dashVy = (ddy / dd) * dashSpd;
          kr.attackState = 'dashing';
          kr.dashTimer = 0.78;
          G.Audio.sfx.boatSplash();
          this.shakeTimer = 0.16;
        }
        return;
      }

      if (kr.attackState === 'dashing') {
        kr.x = Math.max(130, Math.min(ARENA_W - 130, kr.x + kr.dashVx * dt));
        kr.y = Math.max(130, Math.min(ARENA_H - 130, kr.y + kr.dashVy * dt));
        kr.dashTimer -= dt;
        if (Math.random() < 0.55) {
          this.particles.push({ x: kr.x + (Math.random() - 0.5) * 70, y: kr.y + (Math.random() - 0.5) * 60, vx: -kr.dashVx * 0.2, vy: -kr.dashVy * 0.2, color: '#c084fc', life: 0.4 });
        }
        if (kr.dashTimer <= 0) {
          kr.attackState = 'chase';
          kr.attackCd = (kr.phase2 ? 1.85 : 2.55) * dc.spawnIntervalScale;
        }
        return;
      }

      // Smooth looming pursuit toward Harong!
      const moveSpd = kr.spd * (kr.phase2 ? 1.18 : 1.0);
      if (dist > 140) {
        kr.x = Math.max(130, Math.min(ARENA_W - 130, kr.x + (dx / dist) * moveSpd * dt));
        kr.y = Math.max(130, Math.min(ARENA_H - 130, kr.y + (dy / dist) * moveSpd * dt));
      }

      kr.attackCd -= dt;
      if (kr.attackCd <= 0) {
        const pat = kr.patternIdx % 3;
        kr.patternIdx += 1;

        if (pat === 0) {
          // PATTERN 1: TENTACLE SLAM TELEGRAPH ZONES!
          const count = kr.isFinalKraken ? (kr.phase2 ? 5 : 3) : (kr.phase2 ? 3 : 2);
          const windup = dc.id === 'easy' ? 1.38 : kr.phase2 ? 1.05 : 1.20;
          for (let i = 0; i < count; i++) {
            const ang = (i * Math.PI * 2) / count + Math.random() * 0.5;
            const spread = i === 0 ? 18 : 115 + Math.random() * 115;
            const tx = Math.max(110, Math.min(ARENA_W - 110, this.px + (i === 0 ? this.vx * 0.35 : Math.cos(ang) * spread)));
            const ty = Math.max(110, Math.min(ARENA_H - 110, this.py + (i === 0 ? this.vy * 0.35 : Math.sin(ang) * spread)));
            this.tentacleSlams.push({
              x: tx, y: ty, r: kr.isFinalKraken ? 68 : 56,
              timer: 0, windup, slamDur: 0.45, hitPlayer: false, erupted: false
            });
          }
          this.addPop(kr.x, kr.y - 95, '🐙 거대 촉수 내려찍기!!', '#f472b6');
          kr.attackCd = (kr.phase2 ? 2.45 : 3.2) * dc.spawnIntervalScale;
        } else if (pat === 1) {
          // PATTERN 2: READABLE INK SPIRAL BARRAGE!
          const orbs = kr.isFinalKraken ? (kr.phase2 ? 14 : 10) : (kr.phase2 ? 10 : 7);
          const spd = (kr.phase2 ? 285 : 240) * dc.enemySpdScale;
          const baseAng = Math.atan2(dy, dx);
          for (let i = 0; i < orbs; i++) {
            const a = baseAng + (i * Math.PI * 2) / orbs;
            this.enemyProjectiles.push({
              x: kr.x + Math.cos(a) * 55, y: kr.y + Math.sin(a) * 45,
              vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
              r: 13, krakenInk: true, life: 3.1
            });
          }
          G.Audio.sfx.boatSplash();
          this.addPop(kr.x, kr.y - 95, '🐙 심해 먹물 소용돌이!!', '#c084fc');
          kr.attackCd = (kr.phase2 ? 2.15 : 2.95) * dc.spawnIntervalScale;
        } else {
          // PATTERN 3: KRAKEN DASH SURGE!
          kr.attackState = 'dash_windup';
          kr.dashTimer = dc.id === 'easy' ? 1.15 : 0.92;
          this.addPop(kr.x, kr.y - 95, '🐙 크라켄 대돌진!! 피해요!!', '#fb7185');
        }
      }
    },

    drawColossalKraken(ctx, kr, t) {
      ctx.save();
      ctx.translate(kr.x, kr.y);
      const sc = kr.isFinalKraken ? 1.0 : 0.72;
      ctx.scale(sc, sc);
      if (kr.flash > 0) ctx.globalAlpha = 0.72;

      const enraged = !!kr.phase2;
      const bodyMain = enraged ? '#be123c' : '#6d28d9';
      const bodyLight = enraged ? '#fb7185' : '#a855f7';
      const bodyDark = enraged ? '#4c0519' : '#3b0764';

      // Dark swirling deep-sea whirlpool aura beneath the Colossal Kraken!
      ctx.save();
      ctx.fillStyle = enraged ? 'rgba(225, 29, 72, 0.24)' : 'rgba(59, 7, 100, 0.30)';
      ctx.beginPath(); ctx.ellipse(0, 26, 175 + Math.sin(t * 4) * 10, 96 + Math.cos(t * 4) * 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = enraged ? 'rgba(251, 113, 133, 0.65)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 4; ctx.setLineDash([22, 16]);
      ctx.beginPath(); ctx.ellipse(0, 26, 152, 82, t * 0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Dash aim telegraph line!
      if (kr.attackState === 'dash_windup') {
        ctx.save();
        ctx.scale(1 / sc, 1 / sc);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 7; ctx.setLineDash([16, 12]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(kr.dashAimX - kr.x, kr.dashAimY - kr.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 8 COLOSSAL UNDULATING TENTACLES WITH SUCTION CUPS!
      for (let i = 0; i < 8; i++) {
        const baseAng = (i * Math.PI * 2) / 8 + Math.sin(t * 1.4) * 0.08;
        const sway = Math.sin(t * (enraged ? 6.5 : 4.2) + i * 1.15) * 32;
        const len = 178 + (i % 2) * 24;
        const mx = Math.cos(baseAng) * (len * 0.52) - Math.sin(baseAng) * sway;
        const my = Math.sin(baseAng) * (len * 0.42) + Math.cos(baseAng) * sway * 0.6 + 14;
        const ex = Math.cos(baseAng) * len + Math.sin(baseAng) * (sway * 0.55);
        const ey = Math.sin(baseAng) * (len * 0.72) - Math.cos(baseAng) * (sway * 0.45) + 18;

        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 24; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(Math.cos(baseAng) * 44, Math.sin(baseAng) * 28 + 12);
        ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();

        ctx.strokeStyle = bodyMain; ctx.lineWidth = 17;
        ctx.beginPath(); ctx.moveTo(Math.cos(baseAng) * 44, Math.sin(baseAng) * 28 + 12);
        ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();

        // Cute-fierce pink suction cups along each tentacle!
        ctx.fillStyle = '#fbcfe8';
        [0.42, 0.68, 0.88].forEach((u) => {
          const sx = (1 - u) * (1 - u) * Math.cos(baseAng) * 44 + 2 * (1 - u) * u * mx + u * u * ex;
          const sy = (1 - u) * (1 - u) * (Math.sin(baseAng) * 28 + 12) + 2 * (1 - u) * u * my + u * u * ey;
          ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Colossal Bulbous Kraken Mantle & Side Fin Crests!
      const bob = Math.sin(t * 4.5) * 6;
      ctx.save(); ctx.translate(0, bob);
      ctx.fillStyle = bodyDark; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 5;
      // Spiked side head fins
      ctx.beginPath();
      ctx.moveTo(-64, -46); ctx.lineTo(-114, -74); ctx.lineTo(-82, -10); ctx.closePath();
      ctx.moveTo(64, -46); ctx.lineTo(114, -74); ctx.lineTo(82, -10); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Main giant Kraken head dome
      const hg = ctx.createRadialGradient(-20, -48, 12, 0, -24, 96);
      hg.addColorStop(0, bodyLight); hg.addColorStop(0.6, bodyMain); hg.addColorStop(1, bodyDark);
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(0, -28, 84, 78, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Golden Deep-Sea Emperor Crown on Top!
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-42, -92); ctx.lineTo(-52, -130); ctx.lineTo(-20, -108);
      ctx.lineTo(0, -142); ctx.lineTo(20, -108); ctx.lineTo(52, -130); ctx.lineTo(42, -92);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = enraged ? '#ef4444' : '#38bdf8';
      ctx.beginPath(); ctx.arc(0, -108, 9, 0, Math.PI * 2); ctx.fill();

      // Fierce Glowing Golden / Blazing-Crimson Eyes!
      [-32, 32].forEach((ex, idx) => {
        ctx.fillStyle = enraged ? '#fef08a' : '#fde047';
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(ex, -16, 20, 16, idx === 0 ? 0.18 : -0.18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Slit predator pupil!
        ctx.fillStyle = enraged ? '#dc2626' : '#0f172a';
        ctx.beginPath(); ctx.ellipse(ex, -16, 6, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(ex - 5, -21, 3.5, 0, Math.PI * 2); ctx.fill();
        // Fierce furrowed brow
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(ex - 22, idx === 0 ? -34 : -26);
        ctx.lineTo(ex + 22, idx === 0 ? -26 : -34);
        ctx.stroke();
      });

      // Menacing Sea-King Beak / Roaring Mouth
      ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 14, 18, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.moveTo(-10, 14); ctx.lineTo(-4, 24); ctx.lineTo(2, 14); ctx.lineTo(8, 24); ctx.lineTo(12, 14); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();
    },

    renderOverlay() {
      if (!this.levelUpCards) return;
      G.UI.showOverlay(`
        <section class="sea-picker">
          <strong>하나 골라 봐!</strong>
          <div class="sea-cards">
            ${this.levelUpCards.map((card, i) => {
              const lv = (this.upgrades[card.id] || 0) + 1;
              return `<button type="button" data-sea="${i}">
                <canvas width="480" height="300" aria-hidden="true"></canvas>
                <b>${card.name}</b><span>${card.effect(lv)}</span>
              </button>`;
            }).join('')}
          </div>
        </section>`);
      this.previewButtons = [...document.querySelectorAll('[data-sea]')];
      this.previewButtons.forEach((btn, i) => {
        btn.onclick = () => this.chooseLevelUpCard(i);
      });
      this.refreshPreviews();
    },

    refreshPreviews() {
      this.previewButtons.forEach((button, i) => {
        button.classList.toggle('chosen', this.selCard === i);
        const card = this.levelUpCards[i];
        const ctx = button.querySelector('canvas').getContext('2d');
        drawOceanPreview(ctx, card.id, (this.upgrades[card.id] || 0) + 1, this.previewTime);
      });
    },

    openLevelUpPicker() {
      const pool = OCEAN_UPGRADES.filter((u) => {
        if (u.id === 'ocean_peach') return G.state.energy < G.state.maxEnergy;
        return (this.upgrades[u.id] || 0) < u.maxLv;
      });
      // When every upgrade is complete, show the peach once.
      const shuffled = pool.slice().sort(() => Math.random() - 0.5);
      const cards = shuffled.slice(0, 3);
      const peach = OCEAN_UPGRADES.find(card => card.id === 'ocean_peach');
      if (cards.length < 3 && !cards.includes(peach)) cards.push(peach);
      this.levelUpCards = cards;
      this.selCard = -1;
      this.previewTime = 0;
      this.renderOverlay();
      if (G.UI && G.UI.setFocusMode) G.UI.setFocusMode(true);
      if (G.Input && G.Input.canvasStick) {
        G.Input.canvasStick.active = false;
        G.Input.canvasStick.x = 0;
        G.Input.canvasStick.y = 0;
      }
      G.Audio.sfx.gachaPop();
      G.Input.vibrate(200, 0.4, 0.6);
      // Push back immediately surrounding enemies gently for fair breathing room!
      for (const en of this.enemies) {
        const d = Math.hypot(en.x - this.px, en.y - this.py);
        if (d < 190 && d > 1) {
          en.x += ((en.x - this.px) / d) * 120;
          en.y += ((en.y - this.py) / d) * 120;
        }
      }
    },

    chooseLevelUpCard(idx) {
      if (!this.levelUpCards) return;
      const card = this.levelUpCards[idx];
      if (!card) return;
      if (card.id === 'ocean_peach') {
        G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + 6);
        this.coinsEarned += 10;
        G.Data.saveState(G.state); G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.addPop(this.px, this.py - 70, card.effect(), '#fbcfe8');
      } else {
        this.upgrades[card.id] = (this.upgrades[card.id] || 0) + 1;
        // Reset upgraded weapon cooldown to 0 so player IMMEDIATELY sees the dramatic new evolution fire!
        if (card.id === 'wave_cannon') this.waveCd = 0;
        else if (card.id === 'sea_lightning') this.boltCd = 0;
        else if (card.id === 'bubble_nova') this.novaCd = 0;
        G.Audio.sfx.craftDone();
        this.shakeTimer = 0.16;
        // Celebratory Power-Up Shockwave clears tight surroundings immediately!
        this.novaWaves.push({ x: this.px, y: this.py - 10, r: 24, maxR: 220, hitSet: new Set(), dmg: 3, color: '#fde047' });
        const nextLv = this.upgrades[card.id];
        this.addPop(this.px, this.py - 78, `${card.emoji} ${card.name} ${card.effect(nextLv)}`, '#fde047');
      }
      this.closePicker();
      this.spawnBurst(this.px, this.py, '#fde047', 24);
    },

    closePicker() {
      this.levelUpCards = this.previewButtons = null;
      G.UI.hideOverlay();
      G.UI.setFocusMode(false);
    },

    spawnArenaWave() {
      const prog = this.elapsed / this.surviveGoal;
      const isFinal = this.stage.id === '4-2';
      const inSwarm = prog >= (this.stage.swarmAt || 0.5);
      const dc = G.Data.getDifficultyConfig(G.state);
      const spdMul = dc.enemySpdScale;
      const batch = Math.max(2, Math.round((inSwarm ? (isFinal ? 14 : 10) : (isFinal ? 7 : 5)) / dc.spawnIntervalScale));

      // Dramatic 360° Encirclement Ring Wave right at the climax rush!
      if (inSwarm && !this.ringWaveDone) {
        this.ringWaveDone = true;
        const ringCount = isFinal ? 18 : 14;
        for (let i = 0; i < ringCount; i++) {
          const a = (i * Math.PI * 2) / ringCount;
          const rx = Math.max(80, Math.min(ARENA_W - 80, this.px + Math.cos(a) * 520));
          const ry = Math.max(80, Math.min(ARENA_H - 80, this.py + Math.sin(a) * 410));
          this.enemies.push({ x: rx, y: ry, kind: 'monster', hp: 2, spd: 145, flash: 0, alive: true });
        }
      }

      for (let i = 0; i < batch; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 620 + Math.random() * 170;
        const ex = Math.max(80, Math.min(ARENA_W - 80, this.px + Math.cos(ang) * dist));
        const ey = Math.max(80, Math.min(ARENA_H - 80, this.py + Math.sin(ang) * dist));
        const roll = Math.random();
        if (roll < 0.17 && prog > 0.18) {
          this.enemies.push({ x: ex, y: ey, kind: 'shark', hp: dc.id === 'easy' ? 1 : 2, spd: (215 + prog * 65) * spdMul, flash: 0, alive: true });
        } else if (roll < 0.30 && prog > 0.15) {
          this.enemies.push({ x: ex, y: ey, kind: 'octopus', hp: dc.id === 'easy' ? 2 : 3, spd: 118 * spdMul, shootCd: 1.9 * dc.spawnIntervalScale, flash: 0, alive: true });
        } else {
          this.enemies.push({ x: ex, y: ey, kind: 'monster', hp: dc.id === 'easy' ? 1 : (prog > 0.65 ? 2 : 1), spd: (128 + prog * 58) * spdMul, flash: 0, alive: true });
        }
      }

      // Spawn Giant Kraken Boss! (4-1: Mini Kraken at 68%; 4-2: COLOSSAL FINAL KRAKEN BOSS at 62%!)
      if (!this.bossSpawned && prog >= (isFinal ? 0.62 : 0.68)) {
        this.bossSpawned = true;
        this.spawnKrakenBoss(isFinal);
      }
    },

    runAutoWeapons(dt) {
      const up = this.upgrades;

      // 1. CLEAN FOCUSED WAVE CANNON (Aimed sleek water-crescent darts — zero 360° bubble clutter!)
      this.waveCd -= dt;
      if (this.waveCd <= 0 && up.wave_cannon > 0) {
        const wLv = up.wave_cannon;
        this.waveCd = [0.72, 0.66, 0.56, 0.48, 0.42, 0.36][wLv] || 0.36;
        const nearest = this.enemies
          .filter((e) => e.alive)
          .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py))[0];
        if (nearest && this.projectiles.length < 36) {
          const baseAng = Math.atan2(nearest.y - this.py, nearest.x - this.px);
          const count = [0, 1, 2, 3, 4, 5][wLv] || 5;
          const spread = 0.14;
          const rad = [9, 9, 10, 11, 12, 13][wLv] || 13;
          const pierce = [1, 1, 2, 2, 3, 3][wLv] || 3;
          const dmg = [1, 1.6, 2.0, 2.4, 2.8, 3.3][wLv] || 3.3;
          const col = wLv >= 5 ? '#f472b6' : wLv >= 4 ? '#fde047' : '#7dd3fc';

          for (let i = 0; i < count; i++) {
            const a = baseAng + (i - (count - 1) / 2) * spread;
            this.projectiles.push({
              x: this.px, y: this.py - 10,
              vx: Math.cos(a) * (630 + wLv * 22), vy: Math.sin(a) * (630 + wLv * 22),
              ang: a, kind: 'wave', r: rad, dmg, color: col, pierce, life: 0.92
            });
          }
          G.Audio.sfx.shoot();
        }
      }

      // 2. CLEAN ORBITING GOLDEN STARS (2 -> 3 -> 4 Splash -> 5 -> 6 Rainbow Stars!)
      const oLv = Math.min(5, up.orbit_stars + (this.superTimer > 0 && this.superLevel >= 2 ? 1 : 0));
      if (oLv > 0) {
        const starCount = [0, 2, 3, 4, 5, 6][oLv] || 6;
        const orbR = 96 + oLv * 8;
        const orbSpd = 3.2 + oLv * 0.35;
        const sz = 14 + oLv * 1.4;
        const splash = oLv >= 3;
        for (let i = 0; i < starCount; i++) {
          const a = this.time * orbSpd + (i * Math.PI * 2) / starCount;
          const sx = this.px + Math.cos(a) * orbR;
          const sy = this.py - 12 + Math.sin(a) * orbR;
          for (const en of this.enemies) {
            const er = en.isKraken ? en.radius + 14 : en.boss ? 58 : 38;
            if (en.alive && (!en.orbitHitCd || en.orbitHitCd <= 0) && Math.hypot(en.x - sx, en.y - sy) < er) {
              en.orbitHitCd = 0.28;
              G.Audio.sfx.superSmash();
              this.damageEnemy(en, oLv >= 4 ? 3 : 2, '#fde047');
              if (splash) {
                this.spawnBurst(sx, sy, '#fde047', 4);
                for (const o2 of this.enemies) {
                  if (o2.alive && o2 !== en && Math.hypot(o2.x - sx, o2.y - sy) < 76) {
                    this.damageEnemy(o2, 1.5, '#facc15');
                  }
                }
              }
            }
          }
        }
      }

      // 3. FOCUSED SKY LIGHTNING STORM (2 -> 3 -> 4 -> 5 -> 6 Thunderbolts!)
      const lLv = Math.min(5, up.sea_lightning + (this.superTimer > 0 && this.superLevel >= 3 ? 1 : 0));
      if (lLv > 0) {
        this.boltCd -= dt;
        if (this.boltCd <= 0) {
          this.boltCd = [1.35, 1.25, 1.08, 0.92, 0.78, 0.65][lLv] || 0.65;
          const inRange = this.enemies.filter((e) => e.alive && Math.hypot(e.x - this.px, e.y - this.py) < 600);
          if (inRange.length > 0) {
            const strikes = Math.min(inRange.length, [0, 2, 3, 4, 5, 6][lLv] || 6);
            const splashR = 68 + lLv * 12;
            G.Audio.sfx.zap();
            this.shakeTimer = Math.max(this.shakeTimer, 0.08);
            for (let i = 0; i < strikes; i++) {
              const target = inRange[i % inRange.length];
              this.lightningFx.push({
                x1: target.x + (Math.random() - 0.5) * 36, y1: target.y - 320,
                x2: target.x, y2: target.y,
                life: 0.24, max: 0.24,
                color: lLv >= 4 ? (i % 2 === 0 ? '#f472b6' : '#38bdf8') : '#38bdf8',
                seed: Math.floor(this.time * 40) + i * 11
              });
              this.damageEnemy(target, 2.5 + lLv * 0.7, '#38bdf8', '⚡');
              for (const near of inRange) {
                if (near.alive && near !== target && Math.hypot(near.x - target.x, near.y - target.y) < splashR) {
                  this.damageEnemy(near, 1.5, '#fde047');
                }
              }
            }
          }
        }
      }

      // 4. CLEAN BALANCED PEARL BUBBLE PULSE (Single translucent ring + aimed mini bubbles — NO 360° clutter!)
      const nLv = up.bubble_nova;
      if (nLv > 0) {
        this.novaCd -= dt;
        if (this.novaCd <= 0) {
          this.novaCd = [3.2, 2.9, 2.6, 2.35, 2.15, 1.95][nLv] || 1.95;
          const maxR = [0, 180, 220, 260, 305, 350][nLv] || 350;
          const col = nLv >= 4 ? '#f472b6' : '#bae6fd';
          this.novaWaves.push({ x: this.px, y: this.py - 10, r: 22, maxR, hitSet: new Set(), dmg: 1.5 + nLv * 0.5, color: col });

          // Aimed translucent mini bubbles directly toward closest enemies (3~6 shots max, NOT 20-way 360° spam!)
          if (nLv >= 2 && this.projectiles.length < 34) {
            const pellets = [0, 0, 3, 4, 5, 6][nLv] || 6;
            const targets = this.enemies
              .filter((e) => e.alive && Math.hypot(e.x - this.px, e.y - this.py) < 620)
              .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py));
            if (targets.length > 0) {
              for (let i = 0; i < pellets; i++) {
                const tg = targets[i % targets.length];
                const jitter = i >= targets.length ? (Math.random() - 0.5) * 0.22 : 0;
                const a = Math.atan2(tg.y - this.py, tg.x - this.px) + jitter;
                this.projectiles.push({
                  x: this.px, y: this.py - 10,
                  vx: Math.cos(a) * 510, vy: Math.sin(a) * 510,
                  kind: 'pearl', r: 7.5 + nLv * 0.4, dmg: 1.5 + nLv * 0.4, color: '#bae6fd', pierce: nLv >= 4 ? 2 : 1, life: 0.78
                });
              }
            }
          }
          G.Audio.sfx.boatSplash();
        }
      }

      // 5. MAGNET SAIL GOLDEN WAKE MINES!
      const mLv = up.magnet_sail;
      if (mLv > 0 && Math.hypot(this.vx, this.vy) > 45 && this.projectiles.length < 36) {
        this.wakeMineCd -= dt;
        if (this.wakeMineCd <= 0) {
          this.wakeMineCd = Math.max(0.28, 0.56 - mLv * 0.08);
          this.projectiles.push({
            x: this.px - Math.cos(this.headingAng) * 32,
            y: this.py + 8 - Math.sin(this.headingAng) * 24,
            vx: 0, vy: 0,
            kind: 'wake_mine', r: 12 + mLv * 3, dmg: 1.5 + mLv, color: '#fde047', pierce: 2, life: 1.15
          });
        }
      }

      // 5. SUPER PROFESSOR EXTRA METEORS & RAINBOW LASER!
      if (this.superTimer > 0) {
        this.superSkillCd -= dt;
        this.superLaserCd -= dt;
        // Vaporize enemy ink projectiles automatically!
        for (const ep of this.enemyProjectiles) {
          if (Math.hypot(ep.x - this.px, ep.y - this.py) < 160) ep.dead = true;
        }
        if (this.superLevel >= 4 && this.superSkillCd <= 0) {
          this.superSkillCd = 0.28;
          const ang = Math.random() * Math.PI * 2;
          const d = 120 + Math.random() * 240;
          this.projectiles.push({
            x: this.px + Math.cos(ang) * d - 120, y: this.py + Math.sin(ang) * d - 240,
            vx: 260, vy: 520, kind: 'comet', pierce: 99, life: 0.9
          });
        }
        if (this.superLevel >= 5 && this.superLaserCd <= 0) {
          this.superLaserCd = 1.6;
          this.laserFx = { timer: 0.42, max: 0.42, dir: this.facing };
          G.Audio.sfx.superLaser();
          this.shakeTimer = 0.22;
          for (const en of this.enemies) {
            if (!en.alive) continue;
            const ahead = this.facing > 0 ? en.x >= this.px - 40 : en.x <= this.px + 40;
            if (ahead && Math.abs(en.y - this.py) < 130 && Math.abs(en.x - this.px) < 700) {
              this.damageEnemy(en, 6, '#f472b6', '👑 레이저!');
            }
          }
        }
      }
    },

    shootBonusShopWeapon() {
      if (this.shootCd > 0) return;
      if (G.state.weapon === 'none') {
        if (G.state.starAmmo > 0) G.state.weapon = 'star_gun';
        else if (G.state.arrows > 0) G.state.weapon = 'bow';
      }
      const w = G.state.weapon;
      if (!w || w === 'none') return;
      const nearest = this.enemies
        .filter((e) => e.alive)
        .sort((a, b) => Math.hypot(a.x - this.px, a.y - this.py) - Math.hypot(b.x - this.px, b.y - this.py))[0];
      const ang = nearest ? Math.atan2(nearest.y - this.py, nearest.x - this.px) : (this.facing > 0 ? 0 : Math.PI);

      if (w === 'bow' && G.state.arrows > 0) {
        G.state.arrows -= 1;
        if (G.state.arrows <= 0) G.state.weapon = G.state.starAmmo > 0 ? 'star_gun' : 'none';
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.arrow();
        [-0.14, 0, 0.14].forEach((off) => {
          this.projectiles.push({ x: this.px, y: this.py - 12, vx: Math.cos(ang + off) * 760, vy: Math.sin(ang + off) * 760, kind: 'arrow', pierce: 3, life: 1.0 });
        });
        this.shootCd = 0.28;
      } else if (w === 'star_gun' && G.state.starAmmo > 0) {
        G.state.starAmmo -= 1;
        if (G.state.starAmmo <= 0) G.state.weapon = G.state.arrows > 0 ? 'bow' : 'none';
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.shoot();
        [-0.18, 0, 0.18].forEach((off) => {
          this.projectiles.push({ x: this.px, y: this.py - 12, vx: Math.cos(ang + off) * 680, vy: Math.sin(ang + off) * 680, kind: 'star', pierce: 2, life: 1.0 });
        });
        this.shootCd = 0.28;
      }
    },

    update(dt) {
      if (this.levelUpCards) {
        // Only preview time advances. Orbiting stars and all combat timers stay paused.
        const frame = Math.floor(this.previewTime * 24);
        this.previewTime += dt;
        const dir = G.Input.menuDir;
        const step = dir.left || dir.up ? -1 : dir.right || dir.down ? 1 : 0;
        const count = this.levelUpCards.length;
        if (step) {
          const from = this.selCard < 0 && step < 0 ? 0 : this.selCard;
          this.selCard = (from + step + count) % count;
          G.Audio.sfx.uiMove();
        } else if (G.Input.justPressed.confirm || G.Input.justPressed.action) {
          if (this.selCard >= 0) return this.chooseLevelUpCard(this.selCard);
          this.selCard = 0;
          this.refreshPreviews();
        }
        if (step || Math.floor(this.previewTime * 24) !== frame) this.refreshPreviews();
        return;
      }
      this.time += dt;

      if (this.cutin) {
        this.cutin.timer += dt;
        if (this.cutin.timer >= this.cutin.duration) {
          this.superLevel = this.cutin.level;
          this.superMax = this.cutin.nextDuration;
          this.superTimer = this.cutin.nextDuration;
          this.superSkillCd = 0.1;
          this.superLaserCd = 0.4;
          this.cutin = null;
          G.Audio.playBgm('super');
          this.addPop(this.px, this.py - 85, `⚡ 슈퍼 박사 Lv.${this.superLevel} 바다 대폭발!!`, '#fde047');
        }
        return;
      }

      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.swarmBannerTimer > 0) this.swarmBannerTimer -= dt;
      if (this.bossBannerTimer > 0) this.bossBannerTimer -= dt;
      this.lightningFx.forEach((l) => { l.life -= dt; });
      this.lightningFx = this.lightningFx.filter((l) => l.life > 0);
      if (this.laserFx) { this.laserFx.timer -= dt; if (this.laserFx.timer <= 0) this.laserFx = null; }
      this.particles.forEach((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; });
      this.particles = this.particles.filter((pt) => pt.life > 0);
      this.popTexts.forEach((tx) => { tx.y -= 38 * dt; tx.life -= dt; });
      this.popTexts = this.popTexts.filter((tx) => tx.life > 0);

      // Epic Colossal Kraken Final Boss Defeat Spectacle!
      if (this.krakenDying) {
        this.krakenDying.timer += dt;
        if (Math.random() < dt * 16) {
          this.spawnBurst(
            this.krakenDying.x + (Math.random() - 0.5) * 220,
            this.krakenDying.y + (Math.random() - 0.5) * 160,
            Math.random() < 0.5 ? '#fde047' : '#f472b6', 10
          );
          this.shakeTimer = 0.14;
        }
        if (this.krakenDying.timer >= this.krakenDying.duration) {
          this.krakenDying = null;
          this.finished = true;
          this.finishTimer = 0;
          G.Trips.finish(this);
        }
        return;
      }

      if (this.ambulanceRescue) {
        this.ambulanceRescue.timer += dt;
        this.ambulanceRescue.x += 500 * dt;
        if (this.ambulanceRescue.timer >= 2.2) {
          if (G.handleAdventureDefeat) G.handleAdventureDefeat(this.stage, this.coinsEarned);
          else {
            G.state.energy = 2; G.state.money += this.coinsEarned; G.state.arrivedByAmbulance = true;
            G.Data.saveState(G.state); G.UI.updateHUD(); G.switchScene('hospital');
          }
        }
        return;
      }

      if (this.finished) {
        this.finishTimer += dt;
        if (this.finishTimer >= 2.35) {
          const st = this.stage;
          if (G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id]) {
            G.switchScene('gatekeeper', { stage: st, coinsEarned: this.coinsEarned, moment:this.moment });
          } else {
            const bonus = Math.round((st.clearBonus || 165) * G.Data.getDifficultyConfig(G.state).rewardScale);
            G.Data.markStageCleared(G.state, st.id, this.moment);
            G.state.money += this.coinsEarned + bonus;
            G.Data.saveState(G.state); G.UI.updateHUD();
            G.switchScene('gacha', { earnedSoFar: this.coinsEarned + bonus, clearedStage: st });
          }
        }
        return;
      }

      if (this.superTimer > 0) {
        this.superTimer -= dt;
        if (this.superTimer <= 0) {
          this.superTimer = 0;
          G.Audio.sfx.superEnd();
          G.Audio.playBgm('ocean');
          this.addPop(this.px, this.py - 80, '슈퍼 박사 모드 종료! ✨', '#e2e8f0');
        }
      }

      if (this.invuln > 0) this.invuln -= dt;
      if (this.hurtTimer > 0) this.hurtTimer -= dt;
      if (this.shootCd > 0) this.shootCd -= dt;

      // ---- DIRECT 1:1 RAZOR-CRISP 360° OCEAN SAILING (Zero Mushy Inertia, Instant Turns!) ----
      const sx = G.Input.stick ? G.Input.stick.x : ((G.Input.held.right ? 1 : 0) - (G.Input.held.left ? 1 : 0));
      const sy = G.Input.stick ? G.Input.stick.y : ((G.Input.held.down ? 1 : 0) - (G.Input.held.up ? 1 : 0));
      const boatSpd = (this.stage.speed || 365) + (this.upgrades.magnet_sail * 34) + (this.superTimer > 0 ? 85 : 0);
      this.vx = sx * boatSpd;
      this.vy = sy * boatSpd;

      this.px = Math.max(95, Math.min(ARENA_W - 95, this.px + this.vx * dt));
      this.py = Math.max(95, Math.min(ARENA_H - 95, this.py + this.vy * dt));

      const spdNow = Math.hypot(this.vx, this.vy);
      if (spdNow > 20) {
        this.headingAng = Math.atan2(this.vy, this.vx);
        if (Math.abs(this.vx) > 22) this.facing = this.vx > 0 ? 1 : -1;
        // Stream crisp bubbly white 360° wake ripples behind the boat!
        if (Math.random() < 0.72) {
          const backAng = this.headingAng + Math.PI + (Math.random() - 0.5) * 0.55;
          this.wake.push({
            x: this.px + Math.cos(backAng) * 26,
            y: this.py + 10 + Math.sin(backAng) * 18,
            r: 5 + Math.random() * 5,
            life: 0.42
          });
        }
      }
      this.wake.forEach((wk) => { wk.r += 28 * dt; wk.life -= dt; });
      this.wake = this.wake.filter((wk) => wk.life > 0);

      // Direct 1:1 Center-Locked Camera (zero rubbery drift on instant 180° turns!)
      this.camX = Math.max(0, Math.min(ARENA_W - W, this.px - W / 2));
      this.camY = Math.max(0, Math.min(ARENA_H - H, this.py - H / 2));

      if (G.Input.justPressed.action) this.shootBonusShopWeapon();
      if (G.Input.justPressed.special && G.state.medkits > 0 && G.state.energy < G.state.maxEnergy) {
        G.state.medkits -= 1;
        G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + 8);
        G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.peach();
        this.addPop(this.px, this.py - 80, '🧰 구급상자! +8 에너지!', '#86efac');
      }

      // Survival Countdown & Escalating Waves!
      this.elapsed += dt;
      G.Trips.sail(this,dt);
      const prog = this.elapsed / this.surviveGoal;
      if (!this.swarmAnnounced && prog >= (this.stage.swarmAt || 0.5)) {
        this.swarmAnnounced = true;
        this.swarmBannerTimer = 3.2;
        G.Audio.sfx.ambulance();
        G.UI.toast('⚠️ 바다 괴물 대군단 총공격!! 풀파워 무기 + 박사책으로 쓸어버려요!! ⚡', 3600);
      }

      // Drop Radiant Professor Book near player so they can always see & grab it!
      if (this.bookTimes.length > 0 && this.elapsed >= this.bookTimes[0]) {
        this.bookTimes.shift();
        const a = Math.random() * Math.PI * 2;
        const bx = Math.max(160, Math.min(ARENA_W - 160, this.px + Math.cos(a) * 280));
        const by = Math.max(160, Math.min(ARENA_H - 160, this.py + Math.sin(a) * 220));
        this.pickups.push({ x: bx, y: by, kind: 'super_book' });
        G.UI.toast('📘 바다 위에 빛나는 슈퍼 박사책이 나타났어요!! 화살표를 따라가 먹어보세요! ⚡', 3400);
      }

      // Spawn Sea Monster Swarms (light escort waves when Giant Kraken is active so the boss is the star!)
      this.spawnTimer -= dt;
      const cap = this.kraken ? 18 : (this.stage.id === '4-2' ? 95 : 72);
      if (this.spawnTimer <= 0 && this.enemies.length < cap) {
        const dc = G.Data.getDifficultyConfig(G.state);
        this.spawnTimer = (this.kraken ? 2.1 : prog > 0.62 ? 0.52 : prog > 0.32 ? 0.64 : 0.78) * dc.spawnIntervalScale;
        this.spawnArenaWave();
      }

      // Run All Auto-Firing Weapons!
      this.runAutoWeapons(dt);

      // Update Kraken Tentacle Slam Telegraph & Eruption Zones!
      for (const sl of this.tentacleSlams) {
        sl.timer += dt;
        if (!sl.erupted && sl.timer >= sl.windup) {
          sl.erupted = true;
          G.Audio.sfx.boatSplash();
          this.shakeTimer = Math.max(this.shakeTimer, 0.16);
          this.spawnBurst(sl.x, sl.y, '#c084fc', 12);
        }
        if (sl.erupted && !sl.hitPlayer && sl.timer < sl.windup + 0.24) {
          if (Math.hypot(this.px - sl.x, this.py - sl.y) < sl.r + 12) {
            sl.hitPlayer = true;
            if (this.superTimer <= 0 && this.invuln <= 0) {
              const dc = G.Data.getDifficultyConfig(G.state);
              G.state.energy = Math.max(0, G.state.energy - Math.max(1, Math.round(3 * dc.dmgScale)));
              G.Data.saveState(G.state); G.UI.updateHUD();
              this.invuln = 1.35 * dc.invulnScale; this.hurtTimer = 0.55; this.shakeTimer = 0.2;
              G.Audio.sfx.hurt(); G.Input.vibrate(220, 0.7, 0.8);
              this.addPop(this.px, this.py - 76, '🐙 크라켄 촉수 강타!! 🩹', '#fda4af');
              if (G.state.energy <= 0) {
                this.ambulanceRescue = { timer: 0, x: this.camX - 100 };
                G.Audio.sfx.ambulance(); G.UI.toast('🚑 구급차가 출동했어요! 병원으로 이동합니다!');
              }
            }
          }
        }
      }
      this.tentacleSlams = this.tentacleSlams.filter((sl) => sl.timer < sl.windup + sl.slamDur);

      // Update Expanding Bubble Nova Shockwaves!
      for (const nw of this.novaWaves) {
        nw.r += 480 * dt;
        for (const en of this.enemies) {
          if (en.alive && !nw.hitSet.has(en) && Math.hypot(en.x - nw.x, en.y - nw.y) < nw.r + 24) {
            nw.hitSet.add(en);
            const d = Math.hypot(en.x - nw.x, en.y - nw.y) || 1;
            en.x += ((en.x - nw.x) / d) * 62;
            en.y += ((en.y - nw.y) / d) * 62;
            this.damageEnemy(en, nw.dmg || 3, nw.color || '#f472b6', '🫧 펑!');
          }
        }
      }
      this.novaWaves = this.novaWaves.filter((nw) => nw.r < nw.maxR);

      // Update Player Projectiles
      for (const pr of this.projectiles) {
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.life -= dt;
        const hitR = pr.kind === 'comet' ? 76 : (pr.r ? pr.r + 22 : 38);
        for (const en of this.enemies) {
          const extraR = en.isKraken ? en.radius : en.boss ? 26 : 0;
          if (en.alive && Math.hypot(pr.x - en.x, pr.y - en.y) < hitR + extraR) {
            this.damageEnemy(en, pr.dmg || (pr.kind === 'comet' ? 5 : 2), pr.color || '#fde047');
            pr.pierce = (pr.pierce || 1) - 1;
            if (pr.pierce <= 0) { pr.life = 0; break; }
          }
        }
      }
      this.projectiles = this.projectiles.filter((pr) => pr.life > 0);

      // Update Enemy Ink Blobs
      for (const ep of this.enemyProjectiles) {
        ep.x += ep.vx * dt; ep.y += ep.vy * dt; ep.life -= dt;
        if (!ep.dead && Math.hypot(ep.x - this.px, ep.y - this.py) < 36) {
          ep.dead = true;
          if (this.superTimer <= 0 && this.invuln <= 0) {
            const dc = G.Data.getDifficultyConfig(G.state);
            G.state.energy = Math.max(0, G.state.energy - Math.max(1, Math.round(2 * dc.dmgScale)));
            G.Data.saveState(G.state); G.UI.updateHUD();
            this.invuln = 1.3 * dc.invulnScale; this.hurtTimer = 0.5; G.Audio.sfx.hurt();
            this.addPop(this.px, this.py - 70, '🐙 먹물 앗 차가워! 🩹', '#fda4af');
            if (G.state.energy <= 0) {
              this.ambulanceRescue = { timer: 0, x: this.camX - 100 };
              G.Audio.sfx.ambulance(); G.UI.toast('🚑 구급차가 출동했어요! 병원으로 이동합니다!');
            }
          }
        }
      }
      this.enemyProjectiles = this.enemyProjectiles.filter((ep) => !ep.dead && ep.life > 0);

      // Update Chasing Sea Enemies & Colossal Kraken Boss!
      for (const en of this.enemies) {
        if (!en.alive) continue;
        if (en.flash > 0) en.flash -= dt;
        if (en.orbitHitCd > 0) en.orbitHitCd -= dt;
        const dx = this.px - en.x;
        const dy = this.py - en.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (en.isKraken) {
          this.updateKrakenAI(en, dt);
        } else {
          en.x += (dx / dist) * en.spd * dt;
          en.y += (dy / dist) * en.spd * dt;
        }

        if (en.kind === 'octopus') {
          en.shootCd -= dt;
          if (en.shootCd <= 0 && dist < 480) {
            en.shootCd = 2.4;
            this.enemyProjectiles.push({ x: en.x, y: en.y, vx: (dx / dist) * 320, vy: (dy / dist) * 320, life: 2.2 });
          }
        }

        const hitDist = en.isKraken ? en.radius * 0.82 : (en.boss ? 58 : 40);
        if (dist < hitDist) {
          if (this.superTimer > 0) {
            if (!en.isKraken || !en.orbitHitCd || en.orbitHitCd <= 0) {
              if (en.isKraken) en.orbitHitCd = 0.45;
              this.damageEnemy(en, en.isKraken ? 12 : 99, '#fde047', en.isKraken ? '⚡ 강타!' : '💥 무적 돌진!');
            }
          } else if (this.invuln <= 0) {
            const dc = G.Data.getDifficultyConfig(G.state);
            if (!en.boss) en.alive = false;
            G.state.energy = Math.max(0, G.state.energy - Math.max(1, Math.round((en.isKraken ? 4 : 3) * dc.dmgScale)));
            G.Data.saveState(G.state); G.UI.updateHUD();
            this.invuln = 1.35 * dc.invulnScale; this.hurtTimer = 0.55; this.shakeTimer = 0.18;
            G.Audio.sfx.hurt(); G.Input.vibrate(190, 0.65, 0.75);
            this.addPop(this.px, this.py - 76, en.isKraken ? '🐙 대왕 크라켄에 부딪혔어!! 🩹' : '아야!! 바다괴물 부딪혔어! 🩹', '#fda4af');
            if (G.state.energy <= 0) {
              this.ambulanceRescue = { timer: 0, x: this.camX - 100 };
              G.Audio.sfx.ambulance(); G.UI.toast('🚑 구급차가 출동했어요! 병원으로 이동합니다!');
            }
          }
        }
      }
      this.enemies = this.enemies.filter((e) => e.alive);

      // Dramatic Magnetic Vacuum for EXP Star-Pearls!
      const magTable = [175, 290, 460, 740, 1650];
      const magRange = (magTable[this.upgrades.magnet_sail] || 1650) + (this.superTimer > 0 ? 220 : 0);
      for (const gm of this.gems) {
        const dx = this.px - gm.x;
        const dy = this.py - gm.y;
        const d = Math.hypot(dx, dy);
        if (d < magRange && d > 1) {
          const pullSpd = 520 + (1 - d / magRange) * 420;
          gm.x += (dx / d) * pullSpd * dt;
          gm.y += (dy / d) * pullSpd * dt;
        }
        if (d < 38) {
          gm.got = true;
          this.exp += gm.val;
          if (G.Audio.sfx.starCandy) G.Audio.sfx.starCandy(); else G.Audio.sfx.coin();
          if (this.exp >= this.expNext) {
            this.exp -= this.expNext;
            this.level += 1;
            this.expNext = Math.round(this.expNext * 1.24 + 3);
            this.openLevelUpPicker();
            break;
          }
        }
      }
      this.gems = this.gems.filter((gm) => !gm.got);
      if (this.levelUpCards) return;

      // Arena Pickups (Mystic Peaches & Radiant Professor Books!)
      for (const pk of this.pickups) {
        if (pk.got) continue;
        if (Math.hypot(pk.x - this.px, pk.y - this.py) < 52) {
          pk.got = true;
          if (pk.kind === 'super_book') {
            this.pickups = this.pickups.filter((x) => !x.got);
            this.cutin = { timer: 0, duration: 1.15, level: G.Data.getProfessorLevel(G.state), nextDuration: 8 };
            G.Audio.sfx.superTransform(); G.Input.vibrate(420, 0.75, 0.9);
            return;
          } else {
            const healAmt = 4 + G.Data.getDifficultyConfig(G.state).healBonus;
            G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + healAmt);
            G.Data.saveState(G.state); G.UI.updateHUD(); G.Audio.sfx.peach();
            this.addPop(this.px, this.py - 70, `🍑 신비의 복숭아! +${healAmt}!`, '#fbcfe8');
          }
        }
      }
      this.pickups = this.pickups.filter((pk) => !pk.got);

      // VICTORY SUPERNOVA when Survival Timer reaches 0 (in 4-2, MUST defeat Final Kraken Boss first!)
      const finalBossAlive = this.stage.id === '4-2' && this.kraken && this.kraken.alive;
      if (this.elapsed >= this.surviveGoal && !finalBossAlive && !this.krakenDying) {
        if (this.stage.id === '4-2' && !this.bossSpawned) {
          this.bossSpawned = true;
          this.spawnKrakenBoss(true);
        } else {
          this.finished = true;
          this.finishTimer = 0;
          this.shakeTimer = 0.35;
          for (const en of this.enemies) {
            en.alive = false;
            this.spawnBurst(en.x, en.y, '#fde047', 6);
          }
          this.enemies = [];
          G.Audio.sfx.endingFanfare();
          G.Input.vibrate(320, 0.6, 0.8);
          G.Trips.finish(this);
        }
      }
    },

    draw(ctx) {
      const t = this.time;
      const isSunset = this.stage && this.stage.id === '4-2';
      ctx.save();
      if (!G.ArtStyle.still() && this.shakeTimer > 0) ctx.translate((G.ArtStyle.fleck() - 0.5) * 9, (G.ArtStyle.fleck() - 0.5) * 7);

      // Deep sparkling ocean floor gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, isSunset ? '#0369a1' : '#0284c7');
      bg.addColorStop(0.5, isSunset ? '#0284c7' : '#38bdf8');
      bg.addColorStop(1, isSunset ? '#312e81' : '#0369a1');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      G.Art.drawScenery(ctx, 'ocean', -this.camX*.06, -this.camY*.05, W+80, H+53, isSunset ? .72 : 1);

      // ---- WORLD CAMERA SPACE ----
      ctx.save();
      ctx.translate(-this.camX, -this.camY);

      // Sparkling wave ripple grid across the 2400x1600 ocean!
      ctx.strokeStyle = isSunset ? 'rgba(254, 240, 138, 0.25)' : 'rgba(255, 255, 255, 0.26)';
      ctx.lineWidth = 3;
      const startGX = Math.floor(this.camX / 160) * 160;
      const startGY = Math.floor(this.camY / 130) * 130;
      for (let gx = startGX; gx < this.camX + W + 160; gx += 160) {
        for (let gy = startGY; gy < this.camY + H + 130; gy += 130) {
          ctx.beginPath();
          ctx.arc(gx + ((gy / 130) % 2) * 80, gy + Math.sin(t * 3 + gx * 0.01) * 5, 22, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }

      // Underwater coral reefs, starfish & sunlit ocean landmarks (gives vivid 360° speed sense!)
      for (const d of this.seaDecor) {
        if (d.x < this.camX - 80 || d.x > this.camX + W + 80 || d.y < this.camY - 80 || d.y > this.camY + H + 80) continue;
        ctx.save();
        ctx.globalAlpha = 0.22;
        if (d.kind === 'coral') {
          ctx.fillStyle = d.color;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(d.x + d.r * 0.65, d.y - d.r * 0.3, d.r * 0.6, 0, Math.PI * 2); ctx.fill();
        } else if (d.kind === 'starfish') {
          G.Art.drawStar(ctx, d.x, d.y, 5, d.r * 0.65, d.r * 0.3, d.color);
        } else {
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r + Math.sin(t * 2 + d.x) * 4, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }

      // Arena Golden Buoy Border
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
      ctx.lineWidth = 6; ctx.setLineDash([18, 16]);
      ctx.strokeRect(65, 65, ARENA_W - 130, ARENA_H - 130);
      ctx.setLineDash([]);

      G.Trips.drawSea(ctx,this,t);
      // Clean Translucent Pearl Bubble Nova Ring!
      for (const nw of this.novaWaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - nw.r / nw.maxR) * 0.48;
        ctx.strokeStyle = nw.color || '#bae6fd'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(nw.x, nw.y, nw.r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(nw.x, nw.y, Math.max(2, nw.r - 4), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Kraken Tentacle Slam Danger Telegraph Zones & Erupting Giant Tentacles!
      for (const sl of this.tentacleSlams) {
        ctx.save();
        if (!sl.erupted) {
          const ratio = Math.min(1, sl.timer / sl.windup);
          ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + ratio * 0.24})`;
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Expanding inner warning ring!
          ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
          ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r * ratio, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('⚠️', sl.x, sl.y + 8);
        } else {
          const progE = Math.min(1, (sl.timer - sl.windup) / sl.slamDur);
          const alpha = 1 - progE;
          ctx.globalAlpha = Math.max(0, alpha);
          // Splash shockwave ring!
          ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r * (0.75 + progE * 0.45), 0, Math.PI * 2); ctx.stroke();
          // Giant Tentacle Pillar erupting from the water!
          const hTent = 128 * (1 - progE * 0.45);
          ctx.fillStyle = '#7c3aed'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(sl.x - 26, sl.y + 8);
          ctx.quadraticCurveTo(sl.x - 16, sl.y - hTent * 0.6, sl.x + 8, sl.y - hTent);
          ctx.quadraticCurveTo(sl.x + 28, sl.y - hTent * 0.55, sl.x + 26, sl.y + 8);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fbcfe8';
          ctx.beginPath(); ctx.arc(sl.x - 4, sl.y - hTent * 0.35, 6, 0, Math.PI * 2); ctx.arc(sl.x + 3, sl.y - hTent * 0.68, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Magnetic EXP Star-Pearls!
      for (const gm of this.gems) {
        if (gm.x < this.camX - 30 || gm.x > this.camX + W + 30 || gm.y < this.camY - 30 || gm.y > this.camY + H + 30) continue;
        G.Art.drawStar(ctx, gm.x, gm.y + Math.sin(t * 6 + gm.x) * 3, 4, gm.val > 1 ? 11 : 8, 4, gm.color, '#ffffff');
      }

      // Pickups (Peaches & Radiant Professor Book!)
      for (const pk of this.pickups) {
        if (pk.kind === 'super_book') G.Art.drawRadiantProfessorBook(ctx, pk.x, pk.y, t, 1.2);
        else G.Art.drawMysticPeach(ctx, pk.x, pk.y, t, 1.05);
      }

      // Enemies & Colossal Kraken Boss!
      for (const en of this.enemies) {
        if (!en.isKraken && (en.x < this.camX - 90 || en.x > this.camX + W + 90 || en.y < this.camY - 90 || en.y > this.camY + H + 90)) continue;
        if (en.isKraken) {
          this.drawColossalKraken(ctx, en, t);
          continue;
        }
        ctx.save();
        if (en.flash > 0) ctx.globalAlpha = 0.6;
        if (en.kind === 'shark') {
          ctx.translate(en.x, en.y);
          ctx.scale(this.px >= en.x ? -1 : 1, 1);
          ctx.fillStyle = '#475569'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-28, 10); ctx.quadraticCurveTo(-6, -34, 18, -20); ctx.quadraticCurveTo(8, -2, 28, 10); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (en.kind === 'octopus') {
          ctx.translate(en.x, en.y);
          ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, -4, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(-7, -4, 5, 0, Math.PI * 2); ctx.arc(7, -4, 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(-7, -4, 2.5, 0, Math.PI * 2); ctx.arc(7, -4, 2.5, 0, Math.PI * 2); ctx.fill();
        } else {
          G.Art.drawMonster(ctx, en.x, en.y + 18, {
            time: t, scale: en.boss ? 1.85 : 0.92, variant: en.boss ? 'bouncy' : 'cave', facing: this.px >= en.x ? 1 : -1
          });
          if (en.boss) {
            ctx.font = '32px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('👑', en.x, en.y - 65);
          }
        }
        ctx.restore();
      }
      if (this.krakenDying) {
        const kd = this.krakenDying;
        ctx.save();
        ctx.globalAlpha = Math.max(0.15, 1 - kd.timer / kd.duration);
        this.drawColossalKraken(ctx, { x: kd.x + (G.ArtStyle.fleck() - 0.5) * 14, y: kd.y + (G.ArtStyle.fleck() - 0.5) * 10, isFinalKraken: true, phase2: kd.phase2, flash: 1 }, t);
        ctx.restore();
      }

      // Clean Orbiting Golden Stars!
      const oLv = Math.min(5, this.upgrades.orbit_stars + (this.superTimer > 0 && this.superLevel >= 2 ? 1 : 0));
      if (oLv > 0) {
        const starCount = [0, 2, 3, 4, 5, 6][oLv] || 6;
        const orbR = 96 + oLv * 8;
        const orbSpd = 3.2 + oLv * 0.35;
        const sz = 14 + oLv * 1.4;
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.24)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(this.px, this.py - 12, orbR, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < starCount; i++) {
          const a = t * orbSpd + (i * Math.PI * 2) / starCount;
          const col = oLv >= 5 ? ['#f472b6', '#fde047', '#38bdf8', '#34d399'][i % 4] : '#fde047';
          G.Art.drawStar(ctx, this.px + Math.cos(a) * orbR, this.py - 12 + Math.sin(a) * orbR, 5, sz, sz * 0.44, col, '#b45309');
        }
      }

      // 360° White Foamy Water Wake Trail streaming behind Harong's Boat!
      for (const wk of this.wake) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, wk.life * 1.45);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(wk.x, wk.y, wk.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Harong's Adventure Boat (subtle 360° pitch/lean + glowing golden 360° heading arrow!)
      if (!(this.invuln > 0 && this.superTimer <= 0 && Math.floor(t * 18) % 2 === 0)) {
        const isSuper = this.superTimer > 0;
        const expr = this.finished ? 'cheer' : isSuper ? 'aha' : this.hurtTimer > 0 ? 'hurt' : 'excited';
        const spdNow = Math.hypot(this.vx, this.vy);
        const tilt = Math.max(-0.18, Math.min(0.18, (this.vy / 420) * 0.16 * this.facing));

        // Crisp 360° Golden Heading Chevron orbiting right in front of the boat when sailing!
        if (spdNow > 25) {
          ctx.save();
          ctx.translate(this.px + Math.cos(this.headingAng) * 58, this.py + Math.sin(this.headingAng) * 46);
          ctx.rotate(this.headingAng);
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(this.px, this.py);
        ctx.rotate(tilt);
        ctx.scale(this.facing, 1);
        G.WorldArt.drawDalsuBoat(ctx, 0, 16, t, {
          scale: 1.05, expression: expr, superMode: isSuper, superLevel: this.superLevel, showWeapon: G.state.weapon !== 'none'
        });
        ctx.restore();
      }

      // Super Professor Rainbow Laser!
      if (this.laserFx) {
        const lf = this.laserFx;
        const lx = lf.dir > 0 ? this.px + 20 : this.px - 700;
        ctx.save(); ctx.globalAlpha = Math.max(0, lf.timer / lf.max) * 0.9;
        const lg = ctx.createLinearGradient(0, this.py - 44, 0, this.py + 24);
        lg.addColorStop(0, '#fb7185'); lg.addColorStop(0.35, '#fde047'); lg.addColorStop(0.7, '#34d399'); lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg; ctx.fillRect(lx, this.py - 44, 680, 68);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(lx, this.py - 22, 680, 24);
        ctx.restore();
      }

      // Sky Lightning Bolts!
      for (const l of this.lightningFx) {
        ctx.save(); ctx.globalAlpha = Math.max(0, l.life / l.max);
        G.Art.drawLightningBolt(ctx, l.x1, l.y1, l.x2, l.y2, { segments: 8, jitter: 22, color: l.color, width: 5.5, seed: l.seed });
        ctx.restore();
      }

      // Player & Enemy Projectiles (sleek, semi-transparent & crystal-clear!)
      for (const pr of this.projectiles) {
        if (pr.kind === 'wave') {
          const r = pr.r || 10;
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(pr.ang || Math.atan2(pr.vy, pr.vx));
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = pr.color || '#7dd3fc'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(-4, 0, r, -0.85, 0.85); ctx.stroke();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(-2, 0, r * 0.72, -0.7, 0.7); ctx.stroke();
          ctx.restore();
        } else if (pr.kind === 'pearl') {
          const r = pr.r || 8;
          ctx.save();
          ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.85)'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.beginPath(); ctx.arc(pr.x - r * 0.3, pr.y - r * 0.3, r * 0.25, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (pr.kind === 'wake_mine') {
          const r = (pr.r || 14) + Math.sin(t * 14) * 2;
          ctx.save(); ctx.globalAlpha = Math.min(0.7, pr.life * 1.1);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.42)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        } else if (pr.kind === 'arrow') {
          G.Art.drawHeart(ctx, pr.x, pr.y, 9, '#fb7185');
        } else {
          ctx.save();ctx.translate(pr.x,pr.y);ctx.rotate(Math.atan2(pr.vy||0,pr.vx||1));
          G.Book.pen(ctx).path('M-39 0 L-5 -6 V6Z','#f7bfea','#86449a',2);ctx.restore();
          G.Art.drawStar(ctx, pr.x, pr.y, 5, pr.kind === 'comet' ? 18 : 13, 6, pr.kind === 'comet' ? '#e879f9' : '#fde047', '#ec4899');
        }
      }
      for (const ep of this.enemyProjectiles) {
        const er = ep.r || 11;
        ctx.fillStyle = ep.krakenInk ? '#4c0519' : '#3b0764';
        ctx.strokeStyle = ep.krakenInk ? '#f472b6' : '#c084fc'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ep.x, ep.y, er, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      if (this.ambulanceRescue) G.Art.drawAmbulance(ctx, this.ambulanceRescue.x, this.py, t, 1.15, true);

      for (const pt of this.particles) {
        ctx.save(); ctx.globalAlpha = Math.max(0, pt.life * 1.8);
        G.Art.drawStar(ctx, pt.x, pt.y, 4, 8, 3.5, pt.color); ctx.restore();
      }
      for (const tx of this.popTexts) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, tx.life));
        ctx.font = '900 23px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = '#1e293b'; ctx.strokeText(tx.text, tx.x, tx.y);
        ctx.fillStyle = tx.color; ctx.fillText(tx.text, tx.x, tx.y); ctx.restore();
      }
      ctx.restore(); // end camera space

      // Off-screen pointer indicator for Radiant Professor Book & Colossal Kraken Boss!
      const book = this.pickups.find((pk) => pk.kind === 'super_book');
      if (book) {
        const bx = book.x - this.camX;
        const by = book.y - this.camY;
        if (bx < 40 || bx > W - 40 || by < 40 || by > H - 40) {
          const ang = Math.atan2(by - H / 2, bx - W / 2);
          const ix = W / 2 + Math.cos(ang) * 280;
          const iy = H / 2 + Math.sin(ang) * 210;
          ctx.save();
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
          G.Art.drawRoundedRect(ctx, ix - 68, iy - 20, 136, 40, 20); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#92400e'; ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('📘 박사책', ix, iy + 6);
          ctx.restore();
        }
      }
      if (this.kraken && this.kraken.alive) {
        const kx = this.kraken.x - this.camX;
        const ky = this.kraken.y - this.camY;
        if (kx < 30 || kx > W - 30 || ky < 30 || ky > H - 30) {
          const ang = Math.atan2(ky - H / 2, kx - W / 2);
          const ix = W / 2 + Math.cos(ang) * 320;
          const iy = H / 2 + Math.sin(ang) * 230;
          ctx.save();
          ctx.fillStyle = '#be123c'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
          G.Art.drawRoundedRect(ctx, ix - 74, iy - 20, 148, 40, 20); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('🐙 크라켄', ix, iy + 6);
          ctx.restore();
        }
      }
      ctx.restore(); // end shake

      // ---- TOP SAFE-ZONE SURVIVAL TIMER + EXP LEVEL BAR + KILLS (Clear of left Energy Bar & right [⏸️ ⚙️]!) ----
      const remSec = Math.max(0, Math.ceil(this.surviveGoal - this.elapsed));
      const inFinalKraken = this.stage && this.stage.id === '4-2' && this.kraken && this.kraken.alive;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)'; ctx.strokeStyle = inFinalKraken ? '#f472b6' : '#fde047'; ctx.lineWidth = 3;
      G.Art.drawRoundedRect(ctx, 496, 12, 450, 56, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '900 23px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(inFinalKraken ? `⛵ LV.${this.level}   🐙 대장   💥 ${this.kills}마리` : `⛵ LV.${this.level}   ⏱️ ${remSec}초   💥 ${this.kills}마리`, 721, 36);
      // EXP progress strip
      ctx.fillStyle = '#1e293b';
      G.Art.drawRoundedRect(ctx, 515, 46, 412, 14, 7); ctx.fill();
      const expRatio = Math.max(0.03, Math.min(1, this.exp / Math.max(1, this.expNext)));
      const eg = ctx.createLinearGradient(515, 0, 927, 0);
      eg.addColorStop(0, '#38bdf8'); eg.addColorStop(0.5, '#f472b6'); eg.addColorStop(1, '#fde047');
      ctx.fillStyle = eg;
      G.Art.drawRoundedRect(ctx, 515, 46, 412 * expRatio, 14, 7); ctx.fill();
      ctx.restore();

      // ---- GIANT COLOSSAL KRAKEN BOSS HP BAR! ----
      if (this.kraken && this.kraken.alive) {
        const kr = this.kraken;
        const hpRatio = Math.max(0, Math.min(1, kr.hp / kr.maxHp));
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = kr.phase2 ? '#ef4444' : '#c084fc'; ctx.lineWidth = 3.5;
        G.Art.drawRoundedRect(ctx, 365, 76, 550, 44, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = kr.phase2 ? '#fca5a5' : '#f5d0fe';
        ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(kr.phase2 ? `🔥 분노의 ${kr.name} [PHASE 2] (${Math.ceil(kr.hp)}/${kr.maxHp})` : `🐙 ${kr.name} (${Math.ceil(kr.hp)}/${kr.maxHp})`, 640, 95);
        ctx.fillStyle = '#1e293b';
        G.Art.drawRoundedRect(ctx, 384, 102, 512, 12, 6); ctx.fill();
        const bgHp = ctx.createLinearGradient(384, 0, 896, 0);
        if (kr.phase2) { bgHp.addColorStop(0, '#fb7185'); bgHp.addColorStop(1, '#dc2626'); }
        else { bgHp.addColorStop(0, '#c084fc'); bgHp.addColorStop(1, '#7c3aed'); }
        ctx.fillStyle = bgHp;
        G.Art.drawRoundedRect(ctx, 384, 102, 512 * hpRatio, 12, 6); ctx.fill();
        ctx.restore();
      }

      if (this.superTimer > 0) {
        ctx.save(); ctx.translate(0, this.kraken && this.kraken.alive ? 66 : 18);
        G.SharedAdventure.drawSuperTimerBar(ctx, this.superTimer, this.superMax, this.superLevel, t);
        ctx.restore();
      }

      if (this.bossBannerTimer > 0 && Math.floor(t * 7) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(159, 18, 57, 0.94)'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 290, 134, 700, 50, 25); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 20px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(this.bossBannerText || '⚠️ 거대 최종 보스 크라켄 출현!! 🐙', 640, 166);
        ctx.restore();
      } else if (this.swarmBannerTimer > 0 && Math.floor(t * 8) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(225, 29, 72, 0.92)'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 355, 134, 570, 48, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 21px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚠️ 바다 대군단 총공격!! 무기 풀진화 + 박사모드로 쓸어버려!! ⚡', 640, 166);
        ctx.restore();
      }

      if (this.cutin) G.Art.drawSuperTransformCutin(ctx, this.cutin.timer / this.cutin.duration, this.cutin.level, G.state);

      if(this.finished) G.Trips.snapshot(ctx,this);

      // Sleek Floating 360° Virtual Joystick Indicator when dragging directly on the ocean!
      const cs = G.Input && G.Input.canvasStick;
      if (cs && cs.active && !this.levelUpCards) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cs.originX, cs.originY, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.92)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cs.curX, cs.curY, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.ski = SkiRunnerScene;
  G.Scenes.boat = OceanArenaScene;
})(window.DalsuGame);
