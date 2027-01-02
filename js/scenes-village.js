window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  /* =====================================================================
   * 1. TITLE SCREEN (inspired by Jia's Photo #1)
   * ===================================================================== */
  const TitleScene = {
    time: 0,
    enter() {
      this.time = 0;
      G.UI.hideOverlay();
      // Keep main title screen super clean — no cluttered bottom control hint bar!
      G.UI.setHints([]);
    },
    cycleDifficulty(delta) {
      const list = G.Data.DIFFICULTIES || [];
      if (!list.length) return;
      const curIdx = Math.max(0, list.findIndex((d) => d.id === (G.state.difficulty || 'normal')));
      const next = list[(curIdx + delta + list.length) % list.length];
      this.selectDifficulty(next.id);
    },
    selectDifficulty(id) {
      if (!G.Data.DIFFICULTIES || !G.Data.DIFFICULTIES.some((d) => d.id === id)) return;
      G.state.difficulty = id;
      if (G.Data.hasAnySave()) G.Data.saveState(G.state, { silent: true });
      G.UI.updateHUD();
      const cfg = G.Data.getDifficultyConfig(G.state);
      G.Audio.sfx.uiOk();
      G.UI.toast(`${cfg.emoji} 난이도: ${cfg.name} 선택!`);
    },
    startContinue() {
      G.Audio.unlock();
      G.Audio.sfx.uiOk();
      if (!G.Data.hasAnySave()) G.Data.saveState(G.state, { slotIdx: 0, silent: true });
      G.switchScene('village');
    },
    startNewGame() {
      G.Audio.unlock();
      G.Audio.sfx.uiOk();
      if (!G.Data.hasAnySave()) {
        if (G.openNameCreateModal) {
          G.openNameCreateModal(0, true);
          return;
        }
        const curDiff = (G.state && G.state.difficulty) || 'normal';
        G.state = G.Data.createDefaultState('달수');
        G.state.difficulty = curDiff;
        G.Data.saveState(G.state, { slotIdx: 0, manual: true });
        G.UI.updateHUD();
        G.switchScene('village');
        return;
      }
      if (G.openNewGameModal) G.openNewGameModal();
      else G.openSaveManager();
    },
    update(dt) {
      this.time += dt;
      if (G.Input.menuDir.left || G.Input.justPressed.prevTab) {
        G.Audio.unlock();
        this.cycleDifficulty(-1);
      } else if (G.Input.menuDir.right || G.Input.justPressed.nextTab) {
        G.Audio.unlock();
        this.cycleDifficulty(1);
      } else if (G.Input.justPressed.confirm) {
        this.startContinue();
      } else if (G.Input.justPressed.action) {
        this.startNewGame();
      } else if (G.Input.justPressed.special) {
        const showFs = G.shouldShowFullscreenButton ? G.shouldShowFullscreenButton() : !(G.isStandaloneApp && G.isStandaloneApp());
        if (showFs) {
          G.Audio.unlock();
          G.Audio.sfx.uiOk();
          if (G.toggleFullscreen) G.toggleFullscreen();
        }
      }
    },
    onCanvasClick(cx, cy) {
      G.Audio.unlock();
      // 1. Big 3-Button Difficulty Picker Bar (x: 295..985, y: 198..272)
      if (cy >= 198 && cy <= 272 && cx >= 295 && cx <= 985) {
        if (cx < 525) this.selectDifficulty('easy');
        else if (cx < 755) this.selectDifficulty('normal');
        else this.selectDifficulty('hard');
        return;
      }
      const showFs = G.shouldShowFullscreenButton ? G.shouldShowFullscreenButton() : !(G.isStandaloneApp && G.isStandaloneApp());
      const mainBtnTop = showFs ? 552 : 580;
      const mainBtnBot = showFs ? 630 : 662;
      // 2. Big Primary Row: [▶ 이어하기] & [✨ 새로 하기]
      const hasSave = G.Data.hasAnySave();
      if (cy >= mainBtnTop && cy <= mainBtnBot) {
        if (hasSave) {
          if (cx >= 260 && cx <= 628) { this.startContinue(); return; }
          if (cx >= 652 && cx <= 1020) { this.startNewGame(); return; }
        } else if (cx >= 375 && cx <= 905) {
          this.startNewGame();
          return;
        }
      }
      // 3. Big Fullscreen Toggle Button (Browser mode OR active DOM fullscreen — hidden in installed PWA/Store App!)
      if (showFs && cy >= 636 && cy <= 702 && cx >= 410 && cx <= 870) {
        G.Audio.sfx.uiOk();
        if (G.toggleFullscreen) G.toggleFullscreen();
        return;
      }
    },
    drawMiniGacha(ctx, x, y, t) {
      ctx.save();
      ctx.translate(x, y);
      // Machine body
      ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, -46, -112, 92, 114, 18); ctx.fill(); ctx.stroke();
      // Glass dome
      ctx.fillStyle = '#e0f2fe';
      G.Art.drawRoundedRect(ctx, -36, -100, 72, 54, 12); ctx.fill(); ctx.stroke();
      // Colorful bouncing capsules inside!
      const caps = [[-18, -62, '#fde047'], [2, -64, '#38bdf8'], [20, -60, '#f472b6'], [-8, -80, '#34d399'], [14, -79, '#c084fc']];
      caps.forEach(([cx, cy, col], i) => {
        const bob = Math.sin(t * 4 + i * 1.3) * 2.5;
        ctx.fillStyle = col; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy + bob, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(cx, cy + bob, 10, Math.PI, 0); ctx.fill();
      });
      // Glowing turn dial & slot
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, -24, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      G.Art.drawRoundedRect(ctx, 20, -32, 18, 22, 5); ctx.fill();
      ctx.restore();
    },
    drawMiniCamp(ctx, x, y, t) {
      ctx.save();
      ctx.translate(x, y);
      // Cute pastel tent
      ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(0, -58); ctx.lineTo(44, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, -32); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Tiny flickering campfire beside tent!
      ctx.fillStyle = '#78350f'; ctx.fillRect(46, -6, 24, 6);
      const fh = 18 + Math.sin(t * 11) * 3;
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(48, -4); ctx.quadraticCurveTo(58, -4 - fh, 68, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(52, -4); ctx.quadraticCurveTo(58, -4 - fh * 0.65, 64, -4); ctx.closePath(); ctx.fill();
      ctx.restore();
    },
    draw(ctx) {
      const t = this.time;
      // ---- 1. RADIANT ADVENTURE SKY + SUNBEAMS ----
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.45, '#bae6fd');
      sky.addColorStop(0.82, '#fef3c7');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Soft rotating golden sunbeams radiating from behind the title!
      ctx.save();
      ctx.translate(640, 260);
      ctx.rotate(t * 0.14);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34, -820); ctx.lineTo(34, -820); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Drifting fluffy clouds
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      [[150, 118, 0.95], [470, 88, 0.8], [890, 108, 1.0], [1160, 128, 0.78]].forEach(([cx, cy, s]) => {
        const dx = ((cx + t * 14 * s) % (W + 180)) - 90;
        ctx.beginPath();
        ctx.arc(dx, cy, 32 * s, 0, Math.PI * 2);
        ctx.arc(dx + 30 * s, cy - 10 * s, 38 * s, 0, Math.PI * 2);
        ctx.arc(dx + 64 * s, cy, 30 * s, 0, Math.PI * 2);
        ctx.fill();
      });

      // ---- 2. FOUR-WORLD PANORAMIC HORIZON SHOWCASE! ----
      // World 2 Mountain Peaks (mid-left)
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.moveTo(190, 520); ctx.lineTo(340, 285); ctx.lineTo(490, 520);
      ctx.moveTo(350, 520); ctx.lineTo(490, 320); ctx.lineTo(640, 520);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(340, 285); ctx.lineTo(308, 336); ctx.lineTo(372, 336); ctx.closePath(); ctx.fill();

      // World 3 Shimmering Ice Palace Spires (mid-right)
      ctx.save();
      ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
      [[825, 365, 28, 115], [872, 320, 38, 160], [918, 365, 28, 115]].forEach(([ix, iy, iw, ih]) => {
        ctx.fillRect(ix - iw / 2, iy, iw, ih); ctx.strokeRect(ix - iw / 2, iy, iw, ih);
        ctx.beginPath(); ctx.moveTo(ix - iw / 2 - 4, iy); ctx.lineTo(ix, iy - 34); ctx.lineTo(ix + iw / 2 + 4, iy); ctx.closePath();
        ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#bae6fd';
      });
      ctx.restore();

      // World 4 Sparkling Ocean Bay & Golden Treasure Island (far-right!)
      const sea = ctx.createLinearGradient(960, 415, 1280, 565);
      sea.addColorStop(0, '#38bdf8'); sea.addColorStop(1, '#0284c7');
      ctx.fillStyle = sea;
      ctx.beginPath(); ctx.ellipse(1155, 515, 250, 92, 0, Math.PI, 0); ctx.fill();
      // Mini Sailboat cruising gently on the sparkling bay!
      const boatX = 1045 + Math.sin(t * 1.4) * 26;
      const boatY = 468 + Math.sin(t * 3.2) * 3;
      ctx.save(); ctx.translate(boatX, boatY);
      ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(18, 12); ctx.lineTo(-18, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.lineTo(22, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Mini Golden Treasure Chest gleaming on Treasure Island!
      ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(1185, 492, 72, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (G.WorldArt && G.WorldArt.drawTreasureChest) {
        G.WorldArt.drawTreasureChest(ctx, 1185, 476, 0.55 + Math.sin(t * 2) * 0.12, t, 0.44);
      }

      // World 1 Crystal Cave Entrance (far-left!)
      G.Art.drawCaveEntrance(ctx, 125, 478, t, 0.78);

      // ---- 3. LUSH FOREGROUND MEADOW STAGE ----
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.ellipse(320, 685, 560, 190, 0, Math.PI, 0);
      ctx.ellipse(970, 695, 580, 195, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, 568, W, 152);

      // Little Sunny Adventure Path curving from Dalsu to the 4 Worlds!
      ctx.save();
      ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.setLineDash([22, 16]);
      ctx.beginPath(); ctx.moveTo(150, 540); ctx.quadraticCurveTo(640, 610, 1140, 530); ctx.stroke();
      ctx.restore();

      // Cute Cruising Mini Car on the mountain hillside!
      const carX = 425 + Math.sin(t * 1.6) * 32;
      ctx.save(); ctx.translate(carX, 502 + Math.sin(t * 9) * 1.5);
      ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      G.Art.drawRoundedRect(ctx, -36, -24, 72, 22, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; G.Art.drawRoundedRect(ctx, -20, -40, 40, 18, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-20, -2, 8, 0, Math.PI * 2); ctx.arc(20, -2, 8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Mini Campfire & Tent (left-mid) + Giant Capsule Gacha Machine (left foreground!)
      this.drawMiniCamp(ctx, 105, 578, t);
      this.drawMiniGacha(ctx, 255, 578, t);
      G.Art.drawMysticPeach(ctx, 352, 438 + Math.sin(t * 3.5) * 6, t, 1.05);

      // Playful Cave Monster + Radiant Professor Book (right foreground!)
      G.Art.drawMonster(ctx, 1030, 566, { time: t, scale: 1.24, variant: 'cave', facing: -1 });
      if (G.Art.drawRadiantProfessorBook) {
        G.Art.drawRadiantProfessorBook(ctx, 912, 444 + Math.sin(t * 4) * 7, t, 0.95);
      }

      // ---- 4. HERO DALSU CENTER STAGE + 4 WORLD GEMS ORBITING! ----
      const heroHop = Math.abs(Math.sin(t * 4.2)) * -11;
      // Soft golden spotlight ring beneath Hero Dalsu (cleanly above bottom buttons!)
      ctx.save();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.beginPath(); ctx.ellipse(640, 526, 84, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 4 World Treasure Gems floating in a sparkling semicircle around Hero Dalsu!
      const gems = ['💎', '🌰', '❄️', '🫧'];
      gems.forEach((em, idx) => {
        const ang = Math.PI * 1.15 + (idx / 3) * Math.PI * 0.7;
        const gx = 640 + Math.cos(ang) * 144;
        const gy = 456 + Math.sin(ang) * 80 + Math.sin(t * 4 + idx * 1.4) * 6;
        ctx.save();
        ctx.fillStyle = 'rgba(255, 253, 247, 0.92)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(gx, gy, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '23px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(em, gx, gy + 1);
        ctx.restore();
      });

      G.Art.drawDalsu(ctx, 640, 522 + heroHop, { time: t, scale: 1.62, facing: 1, expression: 'cheer' });

      // ---- 5. CLEAN STORYBOOK TITLE LOGO + BIG DIFFICULTY PICKER ----
      ctx.save();
      ctx.textAlign = 'center';
      const titleY = 132 + Math.sin(t * 2.6) * 4;
      G.Art.drawStar(ctx, 378, titleY - 26, 5, 18, 8, '#fef08a', '#d97706');
      G.Art.drawStar(ctx, 902, titleY - 26, 5, 18, 8, '#fef08a', '#d97706');

      ctx.font = '900 76px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText('달수의 모험', 640, titleY);
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#334155';
      ctx.strokeText('달수의 모험', 640, titleY);
      const tg = ctx.createLinearGradient(0, titleY - 68, 0, titleY + 12);
      tg.addColorStop(0, '#fef08a');
      tg.addColorStop(0.5, '#fb7185');
      tg.addColorStop(1, '#ec4899');
      ctx.fillStyle = tg;
      ctx.fillText('달수의 모험', 640, titleY);

      ctx.font = '900 21px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText('✨ 지아가 만든 보물찾기 대모험 ✨', 640, 178);

      // Big, chunky 3-button Difficulty Selector (y = 202..268)
      const curDiff = (G.state && G.state.difficulty) || 'normal';
      const diffBtns = [
        { id: 'easy', x: 308, w: 214, label: '🌱 쉬움 (어린이)', activeBg: '#22c55e', activeBd: '#14532d' },
        { id: 'normal', x: 533, w: 214, label: '⭐ 보통', activeBg: '#3b82f6', activeBd: '#1e3a8a' },
        { id: 'hard', x: 758, w: 214, label: '🔥 도전', activeBg: '#ef4444', activeBd: '#7f1d1d' }
      ];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.92)';
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 296, 202, 688, 66, 33); ctx.fill(); ctx.stroke();
      diffBtns.forEach((db) => {
        const isAct = db.id === curDiff;
        ctx.fillStyle = isAct ? db.activeBg : '#f8fafc';
        ctx.strokeStyle = isAct ? db.activeBd : '#cbd5e1';
        ctx.lineWidth = isAct ? 3.5 : 2.2;
        G.Art.drawRoundedRect(ctx, db.x, 211, db.w, 48, 24); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isAct ? '#ffffff' : '#334155';
        ctx.font = '900 18.5px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.fillText(isAct ? `✓ ${db.label}` : db.label, db.x + db.w / 2, 242);
      });
      ctx.restore();

      // ---- 6. ULTRA-CLEAN BIG ACTION BUTTONS: [▶ 이어하기] · [✨ 새로 하기] · (Browser Only: [⛶ 화면 최대화]) ----
      const pulse = 1 + Math.sin(t * 5) * 0.025;
      const hasSave = G.Data.hasAnySave();
      const showFs = G.shouldShowFullscreenButton ? G.shouldShowFullscreenButton() : !(G.isStandaloneApp && G.isStandaloneApp());
      const btnCenterY = showFs ? 591 : 622;

      if (hasSave) {
        // Left Big Button: ▶ 이어하기
        ctx.save();
        ctx.translate(445, btnCenterY);
        ctx.scale(pulse, pulse);
        const contGrad = ctx.createLinearGradient(0, -34, 0, 34);
        contGrad.addColorStop(0, '#fb7185');
        contGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = contGrad;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, -180, -34, 360, 68, 34);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 28px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.fillText('▶ 이어하기', 0, 10);
        ctx.restore();

        // Right Big Button: ✨ 새로 하기
        ctx.save();
        ctx.translate(835, btnCenterY);
        const newGrad = ctx.createLinearGradient(0, -34, 0, 34);
        newGrad.addColorStop(0, '#38bdf8');
        newGrad.addColorStop(1, '#0284c7');
        ctx.fillStyle = newGrad;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, -180, -34, 360, 68, 34);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 28px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.fillText('✨ 새로 하기', 0, 10);
        ctx.restore();
      } else {
        // First time: Single Extra-Big Button: ✨ 새로 시작하기!
        ctx.save();
        ctx.translate(640, btnCenterY);
        ctx.scale(pulse, pulse);
        const startGrad = ctx.createLinearGradient(0, -35, 0, 35);
        startGrad.addColorStop(0, '#fb7185');
        startGrad.addColorStop(1, '#ec4899');
        ctx.fillStyle = startGrad;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, -260, -35, 520, 70, 35);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 30px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.fillText('✨ 새로 시작하기!', 0, 11);
        ctx.restore();
      }

      // Row 2: Big Prominent Fullscreen Toggle Button (Browser mode OR active DOM fullscreen — hidden in installed PWA/Store App!)
      if (showFs) {
        const isFs = G.isDomFullscreen ? G.isDomFullscreen() : (G.isFullscreenActive && G.isFullscreenActive());
        ctx.save();
        ctx.translate(640, 668);
        ctx.fillStyle = isFs ? '#10b981' : '#fde047';
        ctx.strokeStyle = isFs ? '#065f46' : '#92400e';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, -220, -28, 440, 56, 28);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = isFs ? '#ffffff' : '#78350f';
        ctx.font = '900 22px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.fillText(isFs ? '↙️ 전체화면 끄기 (원래 화면)' : '⛶ 화면 최대화 (꽉 찬 화면!)', 0, 8);
        ctx.restore();
      }

      // Quiet tiny version tag in far bottom-right corner
      const verStr = `v${(G.Data && G.Data.APP_VERSION) || '1.3'}`;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.78)';
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
      ctx.lineWidth = 2;
      G.Art.drawRoundedRect(ctx, 1184, 676, 80, 30, 15);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.font = '900 13.5px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(verStr, 1224, 696);
      ctx.restore();

      ctx.restore();
    }
  };

  /* =====================================================================
   * 2. SUNNY VILLAGE HUB (마을: 인테리어 가게 + 달수의 집 + 동굴 + 상점 + 병원)
   * ===================================================================== */
  const VILLAGE_W = 2100;
  const LANDMARKS = [
    { id: 'interior', x: 240, short: '🛋️ 인테리어', label: '인테리어 가게', sub: '상담실 & 방 확장·꾸미기', action: () => G.switchScene('interior') },
    { id: 'home', x: 620, short: '🏡 집', label: '달수의 집', sub: '우리 집 & 내 옷장', action: () => G.switchScene('home') },
    { id: 'cave', x: 1040, short: '🗺️ 보물모험', label: '보물찾기 모험', sub: '동굴·산·얼음·바다!', action: () => G.switchScene('worldmap') },
    { id: 'shop', x: 1420, short: '🛍️ 상점', label: '상점', sub: '옷·날개·책·반려펫·뽑기', action: () => G.switchScene('shop') },
    { id: 'hospital', x: 1790, short: '🏥 병원', label: '병원 +', sub: '치료 & 간호방 요리', action: () => G.switchScene('hospital') }
  ];

  const VillageScene = {
    time: 0,
    x: 620,
    y: 590,
    vy: 0,
    camX: 0,
    facing: 1,
    walking: false,
    petX: 550,
    petFacing: 1,
    poseTimer: 0,
    poseType: 'happy',
    poseBubble: '',
    walkTarget: null,
    targetAction: null,
    neighbors: [],
    chatNeighbor: null,
    chatText: '',
    chatSel: 0,
    enter(opts = {}) {
      this.time = 0;
      this.y = 590;
      this.vy = 0;
      this.walkTarget = null;
      this.targetAction = null;
      this.chatNeighbor = null;
      this.chatText = '';
      this.chatSel = 0;
      // Initialize strolling friendly village neighbors!
      this.neighbors = (G.Neighbors && G.Neighbors.LIST ? G.Neighbors.LIST : []).map((nb) => ({
        nb,
        x: nb.homeX,
        y: 594,
        facing: Math.random() < 0.5 ? 1 : -1,
        targetX: nb.homeX,
        waitTimer: 1.0 + Math.random() * 2.5,
        walking: false,
        happyTimer: 0
      }));
      if (opts.spawnAt === 'interior') this.x = 240;
      else if (opts.spawnAt === 'home') this.x = 620;
      else if (opts.spawnAt === 'cave') this.x = 1040;
      else if (opts.spawnAt === 'shop') this.x = 1420;
      else if (opts.spawnAt === 'hospital') this.x = 1790;
      this.petX = Math.max(70, this.x - 68);
      this.petFacing = this.facing;
      this.camX = Math.max(0, Math.min(VILLAGE_W - W, this.x - W / 2));
      G.UI.hideOverlay();
      G.Audio.playBgm('village');
      G.UI.setHints([
        { badge: '◀▶', cls: 'ds-dpad', label: '마을 산책' },
        { badge: '✕', cls: 'ds-x', label: '들어가기 / 주민 대화' },
        { badge: '□', cls: 'ds-sq', label: '귀여운 포즈 (X)' },
        { badge: '△', cls: 'ds-tri', label: '달수의 집 바로가기 (C)' },
        { badge: '○', cls: 'ds-o', label: '팔짝 점프 (Shift)' }
      ]);

      if (G.Data.getInjuryLevel(G.state) > 0 && opts.fromCave) {
        G.UI.toast('🩹 달수가 다쳤어요! 오른쪽 병원에서 치료해 줄까요?');
      }
    },
    getNearbyNeighbor() {
      let best = null;
      let minD = 92;
      for (const n of this.neighbors) {
        const d = Math.abs(this.x - n.x);
        if (d < minD) { minD = d; best = n; }
      }
      return best;
    },
    openNeighborChat(nObj) {
      if (!nObj || !G.Neighbors) return;
      this.chatNeighbor = nObj;
      this.chatSel = 0;
      nObj.facing = this.x >= nObj.x ? 1 : -1;
      this.facing = nObj.x >= this.x ? 1 : -1;
      nObj.happyTimer = 2.4;
      this.chatText = G.Neighbors.getContextualGreeting(nObj.nb, G.state);
      G.Audio.sfx.uiOk();
      this.renderNeighborChat();
    },
    closeNeighborChat() {
      this.chatNeighbor = null;
      G.UI.hideOverlay();
      G.UI.setHints([
        { badge: '◀▶', cls: 'ds-dpad', label: '마을 산책' },
        { badge: '✕', cls: 'ds-x', label: '들어가기 / 주민 대화' },
        { badge: '□', cls: 'ds-sq', label: '귀여운 포즈 (X)' },
        { badge: '△', cls: 'ds-tri', label: '달수의 집 바로가기 (C)' },
        { badge: '○', cls: 'ds-o', label: '팔짝 점프 (Shift)' }
      ]);
    },
    runNeighborAction(idx) {
      const nObj = this.chatNeighbor;
      if (!nObj || !G.Neighbors) return;
      const nb = nObj.nb;
      nObj.happyTimer = 2.6;
      if (idx === 0) {
        // Cozy chat + Friendship Heart!
        const nextLine = nb.chats[Math.floor(Math.random() * nb.chats.length)];
        G.Neighbors.addHeart(G.state, nb.id);
        G.Data.saveState(G.state);
        this.chatText = nextLine;
        G.Audio.sfx.uiOk();
        this.renderNeighborChat();
      } else if (idx === 1) {
        // Brag about Dalsu's decorated House!
        G.Neighbors.addHeart(G.state, nb.id);
        G.Data.saveState(G.state);
        this.chatText = G.Neighbors.getHousePraise(nb, G.state);
        G.Audio.sfx.peach();
        this.renderNeighborChat();
      } else if (idx === 2) {
        // Friendly gift / cheer!
        const res = G.Neighbors.grantNeighborGift(nb, G.state);
        this.chatText = res.line;
        if (res.gifted) G.Audio.sfx.buy();
        else G.Audio.sfx.uiOk();
        this.renderNeighborChat();
      } else {
        G.Audio.sfx.uiBack();
        this.closeNeighborChat();
      }
    },
    renderOverlay() {
      if (this.chatNeighbor) this.renderNeighborChat();
    },
    renderNeighborChat() {
      const nObj = this.chatNeighbor;
      if (!nObj || !G.Neighbors) return;
      const nb = nObj.nb;
      const hCount = G.Neighbors.getHearts(G.state, nb.id);
      const heartsStr = '♥'.repeat(hCount) + '♡'.repeat(5 - hCount);
      const giftReady = G.Neighbors.canGiveGift(nb.id);
      const opts = [
        '💬 신나는 수다 떨기',
        '🏡 우리 집 자랑하기',
        giftReady ? '🎁 이웃 선물 받기!' : '💛 응원 인사 나누기',
        '👋 다음에 또 봐!'
      ];
      const html = `
        <div class="ui-card neighbor-chat-right">
          <div class="ui-header">
            <div class="ui-title">${nb.emoji} ${nb.name} <span class="shop-count-pill">${heartsStr}</span></div>
            <button class="ui-close-btn" id="nb-close" type="button">○ 닫기</button>
          </div>
          <div class="neighbor-chat-body">
            <div style="font-size:12px;font-weight:800;color:#64748b;">✨ ${nb.role}</div>
            <div class="neighbor-bubble">${this.chatText}</div>
            <div class="neighbor-actions">
              ${opts.map((label, i) => `
                <button class="neighbor-btn ${i === this.chatSel ? 'selected' : ''}" data-nb-act="${i}" type="button">${label}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      document.getElementById('nb-close').onclick = () => { G.Audio.sfx.uiBack(); this.closeNeighborChat(); };
      document.querySelectorAll('[data-nb-act]').forEach((btn) => {
        btn.onclick = () => {
          this.chatSel = Number(btn.dataset.nbAct);
          this.runNeighborAction(this.chatSel);
        };
      });
    },
    getNearbyLandmark() {
      let best = null;
      let minDist = 128;
      for (const lm of LANDMARKS) {
        const d = Math.abs(this.x - lm.x);
        if (d < minDist) {
          minDist = d;
          best = lm;
        }
      }
      return best;
    },
    triggerPose() {
      this.poseTimer = 2.2;
      if (G.state.accessory === 'phone') {
        this.poseType = 'phone';
        this.poseBubble = '찰칵! 예쁘게 찍혔어! 📱♡';
        G.Audio.sfx.camera();
      } else if (G.state.smartLevel > 0) {
        this.poseType = 'aha';
        this.poseBubble = '아하! 난 진화하는 슈퍼 달수야! 💡';
        G.Audio.sfx.bookAha();
      } else if (G.Data.getInjuryLevel(G.state) >= 2) {
        this.poseType = 'scared';
        this.poseBubble = '밴드가 많아... 병원에 갈래! 🩹';
        G.Audio.sfx.uiMove();
      } else {
        this.poseType = 'cheer';
        this.poseBubble = '안녕 지아야! 우리 집이랑 가게 구경하자! ✨';
        G.Audio.sfx.jump();
      }
    },
    update(dt) {
      this.time += dt;
      if (this.poseTimer > 0) this.poseTimer -= dt;

      // Update strolling Village Neighbors!
      for (const n of this.neighbors) {
        if (n.happyTimer > 0) n.happyTimer -= dt;
        if (this.chatNeighbor === n) {
          n.walking = false;
          continue;
        }
        const d = n.targetX - n.x;
        if (Math.abs(d) > 8) {
          n.x += Math.sign(d) * n.nb.speed * dt;
          n.facing = d > 0 ? 1 : -1;
          n.walking = true;
        } else {
          n.walking = false;
          n.waitTimer -= dt;
          if (n.waitTimer <= 0) {
            n.waitTimer = 2.0 + Math.random() * 3.0;
            n.targetX = n.nb.minX + Math.random() * (n.nb.maxX - n.nb.minX);
          }
        }
      }

      if (this.chatNeighbor) {
        // Gently frame Dalsu & Neighbor in the LEFT half of screen so Right-Side Chat Dock NEVER covers them!
        const midX = (this.x + this.chatNeighbor.x) * 0.5;
        const chatCam = Math.max(0, Math.min(VILLAGE_W - W, midX - W * 0.28));
        this.camX += (chatCam - this.camX) * Math.min(1, dt * 8);

        if (G.Input.menuDir.up || G.Input.menuDir.left) {
          this.chatSel = (this.chatSel + 3) % 4;
          G.Audio.sfx.uiMove();
          this.renderNeighborChat();
        } else if (G.Input.menuDir.down || G.Input.menuDir.right) {
          this.chatSel = (this.chatSel + 1) % 4;
          G.Audio.sfx.uiMove();
          this.renderNeighborChat();
        } else if (G.Input.justPressed.confirm) {
          this.runNeighborAction(this.chatSel);
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          this.closeNeighborChat();
        }
        return;
      }

      let move = 0;
      if (G.Input.held.left) move -= 1;
      if (G.Input.held.right) move += 1;

      if (move !== 0) {
        this.walkTarget = null;
        this.targetAction = null;
        this.x += move * 360 * dt;
        this.facing = move > 0 ? 1 : -1;
        this.walking = true;
      } else if (this.walkTarget !== null) {
        const diff = this.walkTarget - this.x;
        if (Math.abs(diff) < 14) {
          this.x = this.walkTarget;
          this.walkTarget = null;
          this.walking = false;
          if (this.targetAction) {
            const act = this.targetAction;
            this.targetAction = null;
            G.Audio.sfx.uiOk();
            act();
            return;
          }
        } else {
          const dir = Math.sign(diff);
          this.x += dir * 460 * dt;
          this.facing = dir;
          this.walking = true;
        }
      } else {
        this.walking = false;
      }

      this.x = Math.max(85, Math.min(VILLAGE_W - 85, this.x));
      const targetCam = Math.max(0, Math.min(VILLAGE_W - W, this.x - W / 2));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 8);

      // Adopted Pet Companion happily trots behind Dalsu in the Village!
      const desiredPetX = this.x - this.facing * 72;
      const petDx = desiredPetX - this.petX;
      if (Math.abs(petDx) > 8) {
        this.petX += Math.sign(petDx) * Math.min(Math.abs(petDx), 280 * dt);
        this.petFacing = petDx >= 0 ? 1 : -1;
      } else {
        this.petFacing = this.facing;
      }

      // Cute hop on Circle button
      if (G.Input.justPressed.cancel && this.y >= 590) {
        this.vy = -440;
        G.Audio.sfx.flutter();
      }
      this.vy += 1280 * dt;
      this.y += this.vy * dt;
      if (this.y > 590) {
        this.y = 590;
        this.vy = 0;
      }

      // Square = Cute pose
      if (G.Input.justPressed.action) {
        this.triggerPose();
      }

      // Triangle = Quick visit Dalsu's House (where Wardrobe & Room Decor live!)
      if (G.Input.justPressed.special) {
        G.Audio.sfx.uiOk();
        G.switchScene('home');
        return;
      }

      // Cross / Confirm = Chat with nearby Neighbor OR enter nearest landmark!
      if (G.Input.justPressed.confirm) {
        const nearNb = this.getNearbyNeighbor();
        const nearLm = this.getNearbyLandmark();
        if (nearNb && (!nearLm || Math.abs(this.x - nearNb.x) <= Math.abs(this.x - nearLm.x))) {
          this.openNeighborChat(nearNb);
        } else if (nearLm) {
          G.Audio.sfx.uiOk();
          nearLm.action();
        } else {
          G.UI.toast('이웃 친구들에게 말을 걸거나 건물 앞으로 가보세요!');
        }
      }
    },
    onCanvasClick(cx, cy) {
      if (this.chatNeighbor) return;

      const worldX = cx + this.camX;
      // Tap directly on any Village Neighbor to walk over and chat!
      for (const n of this.neighbors) {
        if (Math.abs(worldX - n.x) < 52 && cy > 470 && cy < 625) {
          if (Math.abs(this.x - n.x) < 95) {
            this.openNeighborChat(n);
          } else {
            this.walkTarget = n.x + (this.x < n.x ? -58 : 58);
            this.targetAction = () => this.openNeighborChat(n);
            G.Audio.sfx.uiMove();
          }
          return;
        }
      }
      // Tap directly on any building to walk there & enter!
      for (const lm of LANDMARKS) {
        if (Math.abs(worldX - lm.x) < 130 && cy > 250 && cy < 620) {
          if (Math.abs(this.x - lm.x) < 115) {
            G.Audio.sfx.uiOk();
            lm.action();
          } else {
            this.walkTarget = lm.x;
            this.targetAction = lm.action;
            G.Audio.sfx.uiMove();
          }
          return;
        }
      }
      // Tap Dalsu for a cute pose!
      if (Math.abs(worldX - this.x) < 60 && Math.abs(cy - (this.y - 40)) < 75) {
        this.triggerPose();
        return;
      }
      // Otherwise walk to tapped world position
      this.walkTarget = Math.max(85, Math.min(VILLAGE_W - 85, worldX));
      this.targetAction = null;
    },
    draw(ctx) {
      const t = this.time;
      // Bright cheerful sunny sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#60a5fa');
      sky.addColorStop(0.55, '#bae6fd');
      sky.addColorStop(1, '#fef9c3');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Smiling sun
      ctx.save();
      ctx.translate(1150, 110);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = t * 0.4 + (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
        ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66);
        ctx.stroke();
      }
      ctx.restore();

      // Parallax puffy clouds
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      [[180, 110, 0.9], [520, 88, 1.05], [880, 120, 0.85], [1220, 96, 1.0]].forEach(([cx, cy, s]) => {
        const dx = (((cx + t * 10 * s - this.camX * 0.2) % (W + 220)) + (W + 220)) % (W + 220) - 110;
        ctx.beginPath();
        ctx.arc(dx, cy, 32 * s, 0, Math.PI * 2);
        ctx.arc(dx + 32 * s, cy - 12 * s, 38 * s, 0, Math.PI * 2);
        ctx.arc(dx + 66 * s, cy, 30 * s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Parallax distant pastel hills
      ctx.save();
      ctx.translate(-this.camX * 0.35, 0);
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath();
      ctx.ellipse(260, 560, 420, 150, 0, Math.PI, 0);
      ctx.ellipse(780, 570, 460, 170, 0, Math.PI, 0);
      ctx.ellipse(1320, 560, 440, 160, 0, Math.PI, 0);
      ctx.ellipse(1800, 565, 420, 155, 0, Math.PI, 0);
      ctx.fill();
      ctx.restore();

      // ---- SCROLLING VILLAGE WORLD ----
      ctx.save();
      ctx.translate(-this.camX, 0);

      // Grass meadow & village cobblestone road
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(0, 520, VILLAGE_W, 200);
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 3;
      ctx.fillRect(0, 560, VILLAGE_W, 92);
      ctx.beginPath();
      ctx.moveTo(0, 560); ctx.lineTo(VILLAGE_W, 560);
      ctx.moveTo(0, 652); ctx.lineTo(VILLAGE_W, 652);
      ctx.stroke();

      // Cozy flowers & white picket fence posts along meadow
      for (let fx = 65; fx < VILLAGE_W; fx += 155) {
        const fy = 540 + (fx % 2) * 6;
        ctx.fillStyle = (fx % 3 === 0) ? '#fb7185' : '#facc15';
        ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      }

      // ---- LANDMARK 1: INTERIOR DESIGN SHOP (🛋️ 인테리어 가게 & 상담실!) ----
      ctx.save();
      ctx.translate(240, 545);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.fillStyle = '#f5f3ff';
      G.Art.drawRoundedRect(ctx, -106, -180, 212, 180, 14);
      ctx.fill(); ctx.stroke();
      // Chic lavender & cream striped awning
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#a78bfa' : '#fef3c7';
        ctx.fillRect(-114 + i * 38, -204, 38, 32);
        ctx.strokeRect(-114 + i * 38, -204, 38, 32);
      }
      // Signboard
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -88, -248, 176, 44, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6d28d9';
      ctx.font = '900 20px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛋️ 인테리어', 0, -219);
      // Showroom window with sofa, lamp & "상담실" badge!
      ctx.fillStyle = '#fef9c3';
      G.Art.drawRoundedRect(ctx, -88, -148, 94, 68, 10);
      ctx.fill(); ctx.stroke();
      ctx.font = '25px sans-serif';
      ctx.fillText('🛏️🪴🧸', -41, -106);
      // Consultation Room tag
      ctx.fillStyle = '#dcfce7';
      G.Art.drawRoundedRect(ctx, -84, -70, 86, 26, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#166534';
      ctx.font = '900 13px "Malgun Gothic", sans-serif';
      ctx.fillText('💬 상담실', -41, -52);
      // Door
      ctx.fillStyle = '#ddd6fe';
      G.Art.drawRoundedRect(ctx, 24, -96, 58, 96, 10);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // ---- LANDMARK 2: DALSU'S HOUSE (🏡 달수의 집 — 우리 집 & 내 옷장!) ----
      ctx.save();
      ctx.translate(620, 548);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      // Chimney with cute puffing heart smoke!
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(54, -238, 28, 56);
      ctx.strokeRect(54, -238, 28, 56);
      G.Art.drawHeart(ctx, 68 + Math.sin(t * 2.5) * 6, -254 - ((t * 22) % 30), 8, 'rgba(251, 113, 133, 0.72)');
      // House walls (wider cozy facade as rooms expand!)
      const unlockedRoomCnt = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms.length : 1;
      ctx.fillStyle = '#fffbeb';
      G.Art.drawRoundedRect(ctx, -108, -172, 216, 172, 14);
      ctx.fill(); ctx.stroke();
      // Cute pitched pink roof!
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-128, -162);
      ctx.lineTo(0, -256);
      ctx.lineTo(128, -162);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Round golden attic window
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, -198, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      G.Art.drawHeart(ctx, 0, -197, 8, '#fb7185');
      // Nameplate signboard with proud live House Rank & Room Count!
      const hRep = G.Data.getHouseReport ? G.Data.getHouseReport(G.state.house, G.state) : null;
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -102, -286, 204, 40, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#be185d';
      ctx.font = '900 15.5px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hRep ? `🏡 달수의 집 ${hRep.rank.emoji}Lv.${hRep.rank.lv} (방 ${unlockedRoomCnt}개)` : '🏡 달수의 집', 0, -260);
      // Flower windows & cozy front door
      ctx.fillStyle = '#bae6fd';
      G.Art.drawRoundedRect(ctx, -86, -124, 50, 44, 10); ctx.fill(); ctx.stroke();
      G.Art.drawRoundedRect(ctx, 36, -124, 50, 44, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fcd34d';
      G.Art.drawRoundedRect(ctx, -26, -94, 52, 94, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(15, -46, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // ---- LANDMARK 3: TREASURE HUNT ADVENTURE GATE (🗺️ 보물찾기 모험) ----
      G.Art.drawCaveEntrance(ctx, 1040, 520, t, 1.08);
      ctx.save();
      const clearedCnt = (G.state.adventure && G.state.adventure.clearedStages) ? G.state.adventure.clearedStages.length : 0;
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      G.Art.drawRoundedRect(ctx, 942, 362, 196, 34, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 16px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(clearedCnt >= 8 ? '💎 보물찾기 (8/8★)' : `🗺️ 보물찾기 (${clearedCnt}/8)`, 1040, 385);
      ctx.restore();

      // ---- LANDMARK 4: SHOP (🛍️ 상점 — Photo #4) ----
      ctx.save();
      ctx.translate(1420, 545);
      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, -98, -175, 196, 175, 14);
      ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#fef08a';
        ctx.fillRect(-108 + i * 36, -198, 36, 32);
        ctx.strokeRect(-108 + i * 36, -198, 36, 32);
      }
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -58, -242, 116, 44, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#be185d';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛍️ 상점', 0, -212);
      ctx.fillStyle = '#fef9c3';
      G.Art.drawRoundedRect(ctx, -80, -142, 86, 62, 10);
      ctx.fill(); ctx.stroke();
      ctx.font = '24px sans-serif';
      ctx.fillText('👗🐾🎁', -37, -103);
      ctx.fillStyle = '#fbcfe8';
      G.Art.drawRoundedRect(ctx, 22, -92, 56, 92, 10);
      ctx.fill(); ctx.stroke();
      ctx.restore();

      // ---- LANDMARK 5: HOSPITAL (🏥 병원 + & 주차장 구급차) ----
      ctx.save();
      ctx.translate(1790, 545);
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, -105, -185, 210, 185, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6ee7b7';
      G.Art.drawRoundedRect(ctx, -116, -210, 232, 36, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -56, -252, 112, 46, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('병원', -14, -221);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(22, -242, 8, 26);
      ctx.fillRect(13, -233, 26, 8);
      ctx.fillStyle = '#bae6fd';
      G.Art.drawRoundedRect(ctx, -84, -152, 54, 42, 8); ctx.fill(); ctx.stroke();
      G.Art.drawRoundedRect(ctx, 30, -152, 54, 42, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      G.Art.drawRoundedRect(ctx, -28, -90, 56, 90, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
      G.Art.drawAmbulance(ctx, 1955, 558, t, 0.72, G.Data.getInjuryLevel(G.state) >= 3);

      // Highlight prompt above nearest landmark!
      const near = this.getNearbyLandmark();
      // Draw Strolling Friendly Village Neighbors!
      const nearNb = this.getNearbyNeighbor();
      if (G.Neighbors) {
        for (const n of this.neighbors) {
          G.Neighbors.drawNeighbor(ctx, n.nb.id, n.x, n.y, {
            time: t, scale: 1.08, facing: n.facing, walking: n.walking,
            happy: n.happyTimer > 0 || this.chatNeighbor === n
          });
          // Cute name tag below feet
          ctx.save();
          ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
          G.Art.drawRoundedRect(ctx, n.x - 36, n.y + 8, 72, 22, 11); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b'; ctx.font = '900 12px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(`${n.nb.emoji} ${n.nb.name}`, n.x, n.y + 23);
          ctx.restore();
          // Floating heart sparkle if chatting!
          if (this.chatNeighbor === n) {
            G.Art.drawHeart(ctx, n.x, n.y - 102 + Math.sin(t * 6) * 5, 11, '#fb7185');
          }
        }
      }

      if (!this.chatNeighbor) {
        if (nearNb && (!near || Math.abs(this.x - nearNb.x) <= Math.abs(this.x - near.x))) {
          const floatY = Math.sin(t * 6) * 5;
          G.Art.drawSpeechBubble(ctx, nearNb.x, nearNb.y - 115 + floatY, `[✕] ${nearNb.nb.emoji} ${nearNb.nb.name}랑 얘기하기!`, {
            bg: '#fce7f3', border: '#ec4899', color: '#9d174d', fontSize: 16
          });
        } else if (near) {
          const floatY = Math.sin(t * 6) * 5;
          G.Art.drawSpeechBubble(ctx, near.x, 318 + floatY, `[✕] ${near.label} 들어가기!`, {
            bg: '#fef08a',
            border: '#b45309',
            color: '#78350f',
            fontSize: 17
          });
        }
      }

      // Draw Adopted Pet Companion trotting behind Dalsu!
      if (G.state && G.state.pet && G.state.pet !== 'none' && G.HomeArt && G.HomeArt.drawPet) {
        G.HomeArt.drawPet(ctx, G.state.pet, this.petX, 594, {
          time: t, scale: 1.0, facing: this.petFacing, walking: Math.abs(this.x - this.petX) > 78
        });
      }

      // Draw Dalsu!
      const expr = this.poseTimer > 0 ? this.poseType : 'happy';
      G.Art.drawDalsu(ctx, this.x, this.y, {
        time: t,
        scale: 1.28,
        facing: this.facing,
        walking: this.walking,
        jumping: this.y < 588,
        expression: expr,
        superMode: this.poseTimer > 0 && expr === 'aha' && G.state.smartLevel > 0,
        superLevel: Math.max(1, G.state.smartLevel)
      });

      if (this.poseTimer > 0 && this.poseBubble) {
        G.Art.drawSpeechBubble(ctx, this.x, this.y - 122, this.poseBubble, {
          bg: '#fff1f2',
          border: '#ec4899',
          color: '#9d174d',
          fontSize: 16
        });
      }
      ctx.restore(); // end scrolling world (Village sky stays 100% open; Map opens via crisp top-right [🗺️ 마을 지도] button!)
    }
  };

  /* =====================================================================
   * 3. HOSPITAL SCENE (병원 — 상점과 100% 일관된 선택 UI + 풀스크린 치료 쇼!)
   * ===================================================================== */
  const HOSP_TABS = [
    { id: 'all', label: '🏥 전체 메뉴' },
    { id: 'medical', label: '🩹 치료·레이저' },
    { id: 'food', label: '🍲 간식·간호방 요리' }
  ];

  const HospitalScene = {
    time: 0,
    tabIdx: 0,
    selectedIdx: 0,
    anim: null, // { treat, timer, duration, healed }
    ambulanceHonk: 0,
    teddyCheer: 0,
    particles: [],
    previewCanvas: null,
    previewCtx: null,
    enter() {
      this.time = 0;
      this.tabIdx = 0;
      this.selectedIdx = 0;
      this.anim = null;
      this.ambulanceHonk = 0;
      this.teddyCheer = 0;
      this.particles = [];
      this.previewCanvas = null;
      this.previewCtx = null;
      G.Audio.playBgm('hospital');
      if (G.state.arrivedByAmbulance) {
        G.state.arrivedByAmbulance = false;
        this.ambulanceHonk = 2.6;
        G.Data.saveState(G.state);
        G.UI.toast('🚑 구급차로 병원에 무사히 도착했어요! 치료를 받아보아요!');
      }
      this.renderBar();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '치료 선택' },
        { badge: '✕', cls: 'ds-x', label: '치료 받기 (Enter/터치)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },
    getAllTreatments() {
      const list = G.Data.TREATMENTS.slice();
      if (G.state.money < 15 && G.state.energy < G.state.maxEnergy) {
        list.unshift({
          id: 'free_water',
          name: '응원 물 (무료)',
          emoji: '💧',
          price: 0,
          heal: 5,
          desc: '돈이 부족할 땐 무료로 시원한 물과 응원을 줘요!',
          nurseLine: '힘내요 달수! 시원한 물 마시고 기운 내요!',
          dalsuLine: '꿀꺽꿀꺽! 간호사 선생님 고마워요! ♡'
        });
      }
      return list;
    },
    getTreatmentsList() {
      const all = this.getAllTreatments();
      const tab = HOSP_TABS[this.tabIdx] || HOSP_TABS[0];
      if (tab.id === 'medical') {
        return all.filter((tr) => tr.id === 'disinfect' || tr.id === 'iv' || tr.id === 'laser');
      }
      if (tab.id === 'food') {
        return all.filter((tr) => tr.id === 'free_water' || tr.id === 'snack' || tr.id === 'meal');
      }
      return all;
    },
    switchTab(nextIdx) {
      this.tabIdx = ((nextIdx % HOSP_TABS.length) + HOSP_TABS.length) % HOSP_TABS.length;
      this.selectedIdx = 0;
      G.Audio.sfx.uiMove();
      this.renderBar();
    },
    drawTreatmentThumb(ctx, tr) {
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;
      ctx.clearRect(0, 0, w, h);
      const themes = {
        free_water: ['#e0f2fe', '#38bdf8', '💧'],
        disinfect:  ['#fce7f3', '#f472b6', '🩹'],
        snack:      ['#fef3c7', '#f59e0b', '🧃'],
        meal:       ['#ffedd5', '#fb923c', '🍳'],
        iv:         ['#ede9fe', '#8b5cf6', '💉'],
        laser:      ['#dcfce7', '#10b981', '⚡']
      };
      const [bgCol, ringCol] = themes[tr.id] || ['#f0f9ff', '#38bdf8'];
      const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 68);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, bgCol);
      ctx.fillStyle = g;
      G.Art.drawRoundedRect(ctx, 6, 6, w - 12, h - 12, 16);
      ctx.fill();

      // Soft emblem halo behind treatment emoji
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = ringCol;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = '44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tr.emoji, w / 2, h / 2 + 2);
      ctx.textBaseline = 'alphabetic';

      // Cute sparkles around icon
      G.Art.drawStar(ctx, 26, 26, 4, 7, 3, '#fde047');
      G.Art.drawStar(ctx, w - 26, h - 24, 4, 6, 2.5, ringCol);
    },
    drawLiveHospitalPreview(ctx, tr) {
      const w = ctx.canvas.width;
      const h = ctx.canvas.height;
      const t = this.time;
      ctx.clearRect(0, 0, w, h);

      // Pastel hospital clinic backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#ecfdf5');
      bg.addColorStop(0.66, '#f0f9ff');
      bg.addColorStop(1, '#dbeafe');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Floor strip
      ctx.fillStyle = '#bfdbfe';
      ctx.fillRect(0, 142, w, h - 142);
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, 142); ctx.lineTo(w, 142); ctx.stroke();

      // Sunny clinic window with tiny red-cross badge
      ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
      G.Art.drawRoundedRect(ctx, 14, 16, 68, 52, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#86efac'; ctx.fillRect(16, 52, 64, 14);
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(44, 34, 9, 0, Math.PI * 2); ctx.arc(54, 34, 7, 0, Math.PI * 2); ctx.fill();

      // Cozy Hospital Bed + Expressive Dalsu (with real bandages!)
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
      G.Art.drawRoundedRect(ctx, 18, 128, 122, 26, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      G.Art.drawRoundedRect(ctx, 64, 126, 76, 28, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, 22, 118, 34, 14, 6); ctx.fill(); ctx.stroke();

      const inj = G.Data.getInjuryLevel(G.state);
      const bob = Math.sin(t * 4) * 2;
      G.Art.drawDalsu(ctx, 76, 122 + bob, {
        time: t, scale: 0.78, facing: 1, expression: inj > 0 ? 'bed' : 'happy', noShadow: true
      });

      // Friendly Nurse waving beside bed!
      const nurseProp = tr && (tr.id === 'meal' ? 'pan' : tr.id === 'iv' ? 'syringe' : (tr.id === 'snack' || tr.id === 'free_water') ? 'snack' : null);
      G.Art.drawNurse(ctx, 200, 152 + Math.sin(t * 5) * -2, t, { scale: 0.82, prop: nurseProp });

      // Floating Selected Treatment Badge in upper right!
      if (tr) {
        const hop = Math.sin(t * 5.5) * 4;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(198, 44 + hop, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tr.emoji, 198, 45 + hop);
        ctx.textBaseline = 'alphabetic';
      }
    },
    renderBar() {
      if (this.anim) {
        // Hide overlay completely during treatment animation so 100% of the funny 2-room show is unobstructed!
        this.previewCanvas = null;
        this.previewCtx = null;
        G.UI.hideOverlay();
        return;
      }
      const list = this.getTreatmentsList();
      if (this.selectedIdx < 0 || this.selectedIdx >= list.length) this.selectedIdx = 0;
      const sel = list[this.selectedIdx] || list[0];
      const isFull = G.state.energy >= G.state.maxEnergy;
      const energyBadge = isFull
        ? `💚 에너지 풀 (${G.state.energy}/${G.state.maxEnergy})`
        : `🩹 에너지 ${G.state.energy}/${G.state.maxEnergy}`;

      let ctaCls = 'shop-cta-btn cta-buy';
      let ctaTxt = '🩺 치료 받기! (✕)';
      if (sel) {
        const isFoodOrSnack = sel.id === 'snack' || sel.id === 'meal';
        const isFullMedical = isFull && !isFoodOrSnack;
        const canAfford = G.state.money >= sel.price;
        if (isFullMedical) {
          ctaCls = 'shop-cta-btn cta-equipped';
          ctaTxt = '✨ 이미 만피예요! (간식·요리는 가능!)';
        } else if (!canAfford) {
          ctaCls = 'shop-cta-btn cta-locked';
          ctaTxt = `🔒 ${sel.price - G.state.money}원 더 필요해요`;
        } else if (sel.price === 0) {
          ctaCls = 'shop-cta-btn cta-owned';
          ctaTxt = '💧 무료 응원 물 받기! (✕)';
        } else if (isFoodOrSnack) {
          ctaCls = 'shop-cta-btn cta-buy';
          ctaTxt = `🍲 ${sel.price}원으로 맛있게 먹기! (✕)`;
        } else {
          ctaCls = 'shop-cta-btn cta-buy';
          ctaTxt = `🩺 ${sel.price}원으로 치료 받기! (✕)`;
        }
      }

      const selHealTxt = sel ? (sel.heal >= 999 ? '에너지 100% 만피!' : `에너지 +${sel.heal} 회복`) : '';
      const selPriceTxt = sel ? (sel.price === 0 ? '무료!' : `${sel.price}원`) : '';

      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">🏥 튼튼 병원 <span class="shop-count-pill">${energyBadge} · 🪙 ${G.state.money}원</span></div>
            <div class="ui-tabs">
              ${HOSP_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.tabIdx ? 'active' : ''}" data-htab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="hosp-close" type="button">○ 나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview">
              <div class="preview-stage-title">🩺 달수 진료실 미리보기 🩺</div>
              <canvas id="hosp-preview-canvas" class="preview-canvas-dalsu" width="260" height="190"></canvas>
              <div class="preview-meta-col">
                <div class="preview-detail-box">
                  <div class="preview-item-title">${sel ? `${sel.emoji} ${sel.name}` : ''}</div>
                  <div class="preview-item-desc">
                    ${sel ? `${sel.desc}<br/><b style="color:#047857;">💚 ${selHealTxt}</b> · <b style="color:#b45309;">🪙 ${selPriceTxt}</b>` : ''}
                  </div>
                </div>
              </div>
              <button id="hosp-go-btn" class="${ctaCls}" type="button">${ctaTxt}</button>
            </div>

            <div class="shelf-scroll">
              <div class="shelf-section">
                <div class="shelf-section-head head-shop">
                  <span>✨ 원하는 치료나 요리를 골라보세요!</span>
                  <span class="shelf-sub-count">${list.length}개 메뉴</span>
                </div>
                <div class="shelf-grid">
                  ${list.map((tr, i) => {
                    const isSel = i === this.selectedIdx;
                    const priceLabel = tr.price === 0 ? '무료!' : `🪙 ${tr.price}원`;
                    const healLabel = tr.heal >= 999 ? '💚 만피!' : `💚 +${tr.heal}`;
                    const canAfford = G.state.money >= tr.price;
                    const tagCls = tr.price === 0 ? 'tag-owned' : canAfford ? 'tag-buy' : 'tag-locked';
                    return `
                      <button class="shelf-tile ${isSel ? 'selected' : ''} ${canAfford ? 'state-buy' : 'state-locked'}" data-nav-idx="${i}" type="button">
                        <div class="tile-top-row">
                          <span class="tile-tag ${tagCls}">${priceLabel}</span>
                          <span class="tile-qty">${healLabel}</span>
                        </div>
                        <canvas class="tile-thumb" id="hosp-thumb-${i}" width="160" height="106"></canvas>
                        <div class="tile-name">${tr.name}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);

      this.previewCanvas = document.getElementById('hosp-preview-canvas');
      this.previewCtx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;
      if (this.previewCtx && sel) this.drawLiveHospitalPreview(this.previewCtx, sel);

      list.forEach((tr, i) => {
        const cv = document.getElementById(`hosp-thumb-${i}`);
        if (cv) this.drawTreatmentThumb(cv.getContext('2d'), tr);
      });

      const closeBtn = document.getElementById('hosp-close');
      if (closeBtn) closeBtn.onclick = () => { G.Audio.sfx.uiBack(); G.switchScene('village', { spawnAt: 'hospital' }); };
      const goBtn = document.getElementById('hosp-go-btn');
      if (goBtn) goBtn.onclick = () => this.startTreatment();

      document.querySelectorAll('.ui-tab[data-htab]').forEach((btn) => {
        btn.onclick = () => this.switchTab(Number(btn.dataset.htab));
      });
      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((tile) => {
        tile.onclick = () => {
          const idx = Number(tile.dataset.navIdx);
          if (this.selectedIdx === idx) {
            this.startTreatment();
          } else {
            this.selectedIdx = idx;
            G.Audio.sfx.uiMove();
            this.renderBar();
          }
        };
      });

      const tabsEl = document.querySelector('.ui-tabs');
      if (tabsEl && this.tabIdx === 0) tabsEl.scrollLeft = 0;
      const actTile = document.querySelector('.shelf-tile.selected');
      if (actTile && actTile.scrollIntoView) actTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    startTreatment() {
      if (this.anim) return;
      const list = this.getTreatmentsList();
      const tr = list[this.selectedIdx];
      if (!tr) return;
      if (G.state.energy >= G.state.maxEnergy && tr.id !== 'snack' && tr.id !== 'meal') {
        G.UI.toast('✨ 달수는 이미 에너지가 풀(만피)이에요! 간식이나 간호방 요리는 먹을 수 있어요!');
        G.Audio.sfx.uiMove();
        return;
      }
      if (G.state.money < tr.price) {
        G.UI.toast(`🪙 돈이 조금 부족해요! (${tr.price}원 필요)`);
        G.Audio.sfx.error();
        return;
      }
      G.state.money -= tr.price;
      G.Data.saveState(G.state);
      G.UI.updateHUD();

      if (tr.id === 'disinfect') G.Audio.sfx.disinfect();
      else if (tr.id === 'snack' || tr.id === 'free_water') G.Audio.sfx.snack();
      else if (tr.id === 'meal') G.Audio.sfx.sizzle();
      else if (tr.id === 'iv') G.Audio.sfx.syringe();
      else if (tr.id === 'laser') {
        G.Audio.sfx.laser();
        this.ambulanceHonk = 2.4;
      }

      G.Input.vibrate(140, 0.25, 0.35);

      this.anim = {
        treat: tr,
        timer: 0,
        duration: 3.1,
        healed: false
      };
      // Hide menu overlay so 100% of the full-screen 2-room treatment show plays cleanly!
      this.previewCanvas = null;
      this.previewCtx = null;
      G.UI.hideOverlay();
    },
    onCanvasClick(cx, cy) {
      if (this.anim) return;
      // Tap Nurse's Room (right half) -> Friendly Nurse wave & kitchen sizzle!
      if (cx >= 650 && cx <= 1226 && cy >= 74 && cy <= 534) {
        this.teddyCheer = 2.2;
        G.Audio.sfx.uiOk();
        this.spawnSparkles(930, 320, 12);
        return;
      }
      // Tap Sunny Hospital Window (top-left of Dalsu's Room) -> Friendly Ambulance cheer outside!
      if (cx >= 90 && cx <= 310 && cy >= 120 && cy <= 265) {
        this.ambulanceHonk = 2.2;
        G.Audio.sfx.ambulance();
        this.spawnSparkles(200, 195, 10);
      }
    },
    spawnSparkles(x, y, count = 14) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 110,
          y: y + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 90,
          vy: -45 - Math.random() * 85,
          life: 1.0 + Math.random() * 0.5,
          kind: Math.random() > 0.45 ? 'heart' : 'star'
        });
      }
    },
    update(dt) {
      this.time += dt;
      if (this.ambulanceHonk > 0) this.ambulanceHonk -= dt;
      if (this.teddyCheer > 0) this.teddyCheer -= dt;

      this.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      });
      this.particles = this.particles.filter((p) => p.life > 0);

      if (this.anim) {
        this.anim.timer += dt;
        if (!this.anim.healed && this.anim.timer >= 1.55) {
          this.anim.healed = true;
          const prev = G.state.energy;
          G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + this.anim.treat.heal);
          G.Data.saveState(G.state);
          G.UI.updateHUD();
          this.spawnSparkles(400, 390, 22);
          G.Audio.sfx.peach();
          if (G.state.energy === G.state.maxEnergy && prev < G.state.maxEnergy) {
            G.UI.toast('✨ 와아! 에너지가 풀(만피)이 되어서 밴드가 싹 사라졌어요!');
          }
        }
        if (this.anim.timer >= this.anim.duration) {
          this.anim = null;
          this.renderBar();
        }
        return;
      }

      const list = this.getTreatmentsList();
      if (G.Input.justPressed.prevTab) {
        this.switchTab(this.tabIdx - 1);
      } else if (G.Input.justPressed.nextTab) {
        this.switchTab(this.tabIdx + 1);
      } else if (G.Input.menuDir.left) {
        this.selectedIdx = navigateShelf2D(this.selectedIdx, 'left', list.length);
        G.Audio.sfx.uiMove();
        this.renderBar();
      } else if (G.Input.menuDir.right) {
        this.selectedIdx = navigateShelf2D(this.selectedIdx, 'right', list.length);
        G.Audio.sfx.uiMove();
        this.renderBar();
      } else if (G.Input.menuDir.up) {
        this.selectedIdx = navigateShelf2D(this.selectedIdx, 'up', list.length);
        G.Audio.sfx.uiMove();
        this.renderBar();
      } else if (G.Input.menuDir.down) {
        this.selectedIdx = navigateShelf2D(this.selectedIdx, 'down', list.length);
        G.Audio.sfx.uiMove();
        this.renderBar();
      } else if (G.Input.justPressed.confirm) {
        this.startTreatment();
      } else if (G.Input.justPressed.cancel) {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'hospital' });
      }
    },
    draw(ctx) {
      const t = this.time;
      // Live mini Hospital Clinic preview while Shop-style menu overlay is open!
      if (!this.anim && this.previewCtx) {
        const list = this.getTreatmentsList();
        const sel = list[this.selectedIdx] || list[0];
        this.drawLiveHospitalPreview(this.previewCtx, sel);
      }
      // Clean sunny pastel hospital background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#ecfdf5');
      bg.addColorStop(0.55, '#f0f9ff');
      bg.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Top Safe-Zone Signboard ("병원 +", cleanly centered with zero HUD overlap!)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 525, 12, 230, 46, 20);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 25px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('병  원', 620, 43);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(686, 21, 9, 26);
      ctx.fillRect(677.5, 29.5, 26, 9);

      // =====================================================================
      // CLEAN 2-ROOM HOSPITAL STAGE: LEFT = 달수 침대 | RIGHT = 간호사방 (strictly below HUD y>=78!)
      // =====================================================================

      // ---- LEFT ROOM (x: 54..634, y: 78..548): 🛏️ 달수 침대 (진료실) ----
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 54, 78, 580, 470, 26);
      ctx.fill(); ctx.stroke();

      // Clip interior wall + floor band
      ctx.save();
      G.Art.drawRoundedRect(ctx, 58, 82, 572, 462, 22);
      ctx.clip();
      const lWall = ctx.createLinearGradient(0, 82, 0, 414);
      lWall.addColorStop(0, '#f0f9ff');
      lWall.addColorStop(1, '#ffffff');
      ctx.fillStyle = lWall;
      ctx.fillRect(58, 82, 572, 340);
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(58, 416, 572, 130);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(58, 412, 572, 6);
      ctx.restore();

      // Left Room Header Pill (strictly below HUD safe zone!)
      ctx.fillStyle = '#dbeafe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.8;
      G.Art.drawRoundedRect(ctx, 76, 94, 174, 38, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0369a1';
      ctx.font = '900 17px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛏️ 달수 침대', 163, 119);

      // Clean Sunny Window on left wall (with cheerful ambulance peeking outside when honked!)
      ctx.save();
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 88, 146, 176, 118, 18);
      ctx.fill(); ctx.stroke();
      ctx.save();
      G.Art.drawRoundedRect(ctx, 91, 149, 170, 112, 15);
      ctx.clip();
      // Sky + clouds + meadow outside window
      ctx.fillStyle = '#7dd3fc'; ctx.fillRect(91, 149, 170, 82);
      ctx.fillStyle = '#86efac'; ctx.fillRect(91, 224, 170, 38);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(135, 178, 15, 0, Math.PI * 2); ctx.arc(152, 174, 18, 0, Math.PI * 2); ctx.arc(169, 178, 14, 0, Math.PI * 2); ctx.fill();
      if (this.ambulanceHonk > 0) {
        const ambHop = Math.abs(Math.sin(t * 14)) * -8;
        G.Art.drawAmbulance(ctx, 178, 242 + ambHop, t, 0.56, true);
      }
      ctx.restore();
      // Window frame crossbars
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(176, 148); ctx.lineTo(176, 262); ctx.moveTo(90, 206); ctx.lineTo(262, 206); ctx.stroke();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 88, 146, 176, 118, 18); ctx.stroke();
      if (this.ambulanceHonk > 0) {
        G.Art.drawSpeechBubble(ctx, 184, 134, '삐뽀삐뽀~ 달수 힘내! 🚑', {
          bg: '#fef08a', border: '#ef4444', color: '#991b1b', fontSize: 13.5
        });
      }
      ctx.restore();

      // Overhead Sleek Rainbow Laser Pod mounted cleanly above Dalsu's Bed!
      ctx.save();
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3.2;
      G.Art.drawRoundedRect(ctx, 304, 78, 108, 30, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = (this.anim && this.anim.treat.id === 'laser') ? '#fde047' : '#e0f2fe';
      ctx.beginPath(); ctx.arc(358, 108, 15, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.restore();

      // ONE BIG, COZY DALSU HOSPITAL BED (Centered cleanly in Left Room!)
      ctx.save();
      ctx.translate(358, 424);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      // Soft floor shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.beginPath(); ctx.ellipse(0, 56, 198, 22, 0, 0, Math.PI * 2); ctx.fill();
      // Bed legs
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-176, 22, 16, 36); ctx.strokeRect(-176, 22, 16, 36);
      ctx.fillRect(156, 22, 16, 36); ctx.strokeRect(156, 22, 16, 36);
      // Sky-blue headboard
      ctx.fillStyle = '#7dd3fc';
      G.Art.drawRoundedRect(ctx, -190, -96, 32, 122, 12); ctx.fill(); ctx.stroke();
      // Fluffy mattress
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -162, -34, 336, 62, 16); ctx.fill(); ctx.stroke();
      // Cozy pastel pink blanket
      ctx.fillStyle = '#fbcfe8';
      G.Art.drawRoundedRect(ctx, -56, -38, 232, 66, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-56, -38, 24, 66); ctx.strokeRect(-56, -38, 24, 66);
      // Soft cream pillow
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, -152, -56, 86, 32, 14); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.restore(); // end Left Room

      // ---- RIGHT ROOM (x: 646..1226, y: 78..548): 👩‍⚕️ 간호사방 ----
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 646, 78, 580, 470, 26);
      ctx.fill(); ctx.stroke();

      // Clip interior warm cream wall + floor
      ctx.save();
      G.Art.drawRoundedRect(ctx, 650, 82, 572, 462, 22);
      ctx.clip();
      const rWall = ctx.createLinearGradient(0, 82, 0, 414);
      rWall.addColorStop(0, '#fffbeb');
      rWall.addColorStop(1, '#fff7ed');
      ctx.fillStyle = rWall;
      ctx.fillRect(650, 82, 572, 340);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(650, 416, 572, 130);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(650, 412, 572, 6);
      ctx.restore();

      // Right Room Header Pill (strictly below HUD safe zone!)
      ctx.fillStyle = '#fed7aa';
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.8;
      G.Art.drawRoundedRect(ctx, 668, 94, 174, 38, 19);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9a3412';
      ctx.font = '900 17px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👩‍⚕️ 간호사방', 755, 119);

      // Clean Wall Medicine Cabinet with Big Red Cross (Top-right of Nurse's Room)
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 976, 126, 204, 114, 18);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fee2e2';
      ctx.beginPath(); ctx.arc(1078, 183, 36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(1070, 159, 16, 48);
      ctx.fillRect(1054, 175, 48, 16);
      ctx.restore();

      // Big, Clean Nurse Cooking & Treatment Counter (Bottom-right of Nurse's Room)
      const cookingNow = this.anim && this.anim.treat.id === 'meal' && this.anim.timer < 1.1;
      const rattle = cookingNow ? Math.sin(t * 28) * 3.5 : 0;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.8;
      G.Art.drawRoundedRect(ctx, 926, 336, 268, 122, 18);
      ctx.fill(); ctx.stroke();
      // Countertop wood slab
      ctx.fillStyle = '#fbbf24';
      G.Art.drawRoundedRect(ctx, 916, 322, 288, 28, 12);
      ctx.fill(); ctx.stroke();
      // Neat cabinet doors
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
      G.Art.drawRoundedRect(ctx, 944, 364, 108, 76, 10); ctx.stroke();
      G.Art.drawRoundedRect(ctx, 1068, 364, 108, 76, 10); ctx.stroke();
      // Big clear Pot & Frying Pan sitting on counter!
      ctx.textAlign = 'center';
      ctx.font = '50px sans-serif';
      ctx.fillText('🍲', 1002, 314 + rattle);
      ctx.fillText('🍳', 1118, 314 - rattle);
      if (cookingNow) {
        ctx.font = '24px sans-serif';
        ctx.fillText('🔥🔥', 1060, 344);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(1002, 260 - ((t * 40) % 24), 11, 0, Math.PI * 2);
        ctx.arc(1118, 256 - ((t * 46) % 24), 12, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.restore(); // end Right Room

      // ---- DALSU & NURSE EXPRESSIVE TREATMENT SHOW (Crosses smoothly from Right Nurse's Room to Left Bed!) ----
      let dalsuExpr = G.Data.getInjuryLevel(G.state) > 0 ? 'bed' : 'happy';
      let dalsuFloatY = 0;
      let dalsuShakeX = 0;
      let dalsuRot = 0;
      let nurseX = 800; // Stands proudly inside Right Nurse's Room when idle!
      let nurseY = 442;
      let nurseScale = 1.44;
      let nurseProp = null;

      if (this.anim) {
        const at = this.anim.timer;
        const tid = this.anim.treat.id;
        // Smooth dash from Right Nurse's Room (800) to beside Left Dalsu's Bed (562)!
        const dashP = Math.min(1, at / 0.55);
        const ease = 1 - Math.pow(1 - dashP, 3);
        nurseX = 800 + (562 - 800) * ease;
        nurseY = 442;

        if (tid === 'disinfect') {
          dalsuExpr = at < 1.35 ? 'hurt' : 'cheer';
          if (at < 1.35 && at > 0.45) {
            dalsuFloatY = -Math.abs(Math.sin(at * 14)) * 20;
            dalsuShakeX = Math.sin(at * 34) * 5;
          }
        } else if (tid === 'snack' || tid === 'free_water') {
          dalsuExpr = at < 1.9 ? 'eating' : 'cheer';
          nurseProp = 'snack';
        } else if (tid === 'meal') {
          dalsuExpr = at < 1.05 ? 'excited' : at < 2.15 ? 'eating' : 'cheer';
          nurseProp = 'pan';
          if (at < 1.05) {
            // Nurse cooks briefly at counter then sprints over carrying sizzling pan!
            const p = Math.max(0, (at - 0.35) / 0.7);
            nurseX = 940 + (562 - 940) * p;
          }
        } else if (tid === 'iv') {
          nurseProp = 'syringe';
          if (at < 1.45) {
            dalsuExpr = 'scared';
            dalsuFloatY = -36 - Math.abs(Math.sin(at * 16)) * 24;
            dalsuShakeX = Math.sin(at * 40) * 6;
          } else {
            dalsuExpr = 'cheer';
            dalsuFloatY = -Math.abs(Math.sin((at - 1.45) * 10)) * 16;
          }
        } else if (tid === 'laser') {
          dalsuExpr = at < 1.6 ? 'excited' : 'cheer';
          dalsuFloatY = -36 + Math.sin(at * 6) * -18;
          if (at < 2.0) dalsuRot = Math.sin(at * 5) * 0.26;
        }
      }

      // Rainbow Laser Beam shining down from overhead Laser Pod onto Dalsu!
      if (this.anim && this.anim.treat.id === 'laser' && this.anim.timer < 2.2) {
        ctx.save();
        const grad = ctx.createLinearGradient(358, 108, 358, 430);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.78)');
        grad.addColorStop(0.45, 'rgba(244, 114, 182, 0.65)');
        grad.addColorStop(1, 'rgba(250, 204, 21, 0.78)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(324, 108); ctx.lineTo(392, 108);
        ctx.lineTo(476, 430); ctx.lineTo(240, 430);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Clean IV Drip Stand beside Dalsu's Bed during IV treatment
      if (this.anim && this.anim.treat.id === 'iv') {
        ctx.save();
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(148, 470); ctx.lineTo(148, 252); ctx.lineTo(188, 252); ctx.stroke();
        ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
        G.Art.drawRoundedRect(ctx, 170, 260, 38, 56, 10); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Draw BIG Expressive Dalsu on Left Bed!
      ctx.save();
      ctx.translate(358 + dalsuShakeX, 404 + dalsuFloatY);
      ctx.rotate(dalsuRot);
      G.Art.drawDalsu(ctx, 0, 0, {
        time: t, scale: 1.66, facing: 1, expression: dalsuExpr, noShadow: true
      });
      ctx.restore();

      // Draw BIG Friendly Nurse (in Right Nurse's Room when idle, dashing to Dalsu during treatment!)
      const nurseBounce = this.teddyCheer > 0 ? Math.abs(Math.sin(t * 10)) * -12 : 0;
      G.Art.drawNurse(ctx, nurseX, nurseY + nurseBounce, t, { scale: nurseScale, prop: nurseProp });

      if (this.anim) {
        const at = this.anim.timer;
        const tr = this.anim.treat;
        if (tr.id === 'iv' && at < 1.55) {
          ctx.save();
          ctx.font = '52px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('💉', nurseX - 48, nurseY - 18 + Math.sin(t * 16) * 5);
          ctx.restore();
        } else if (tr.id === 'disinfect' && at < 1.35 && at > 0.4) {
          ctx.save();
          ctx.fillStyle = 'rgba(186, 230, 253, 0.88)';
          for (let i = 0; i < 6; i++) {
            const p = (at * 3 + i * 0.2) % 1;
            ctx.beginPath(); ctx.arc(465 - p * 85, 345 + Math.sin(i * 2) * 24, 8 * (1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        if (at < 1.55) {
          G.Art.drawSpeechBubble(ctx, Math.min(720, nurseX), nurseY - 108, tr.nurseLine, {
            bg: '#ffffff', border: '#10b981', color: '#065f46', fontSize: 18
          });
        } else {
          G.Art.drawSpeechBubble(ctx, 358, 254, tr.dalsuLine, {
            bg: '#fff1f2', border: '#ec4899', color: '#9d174d', fontSize: 19
          });
        }
      } else {
        const inj = G.Data.getInjuryLevel(G.state);
        const line = inj === 0
          ? '난 지금 완전 건강해! 맛있는 요리 먹을까? ✨'
          : inj === 1
            ? '얼굴에 밴드가 붙었어... 치료해 줘! 🩹'
            : '으앙 많이 다쳤어! 간호사 선생님 도와줘요! 🩹';
        G.Art.drawSpeechBubble(ctx, 358, 256, line, {
          bg: '#ffffff', border: '#334155', color: '#1e293b', fontSize: 17
        });
        if (this.teddyCheer > 0) {
          G.Art.drawSpeechBubble(ctx, 800, 316, '어디가 아파요? 바로 치료해 줄게요! 💖', {
            bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 16.5
          });
        }
      }

      // Draw healing sparkles & hearts!
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        if (p.kind === 'heart') G.Art.drawHeart(ctx, p.x, p.y, 12, '#fb7185');
        else G.Art.drawStar(ctx, p.x, p.y, 5, 11, 5, '#facc15', '#b45309');
        ctx.restore();
      });
    }
  };

  /* =====================================================================
   * SHARED 2D GRID NAVIGATION HELPER (supports ▲ ▼ ◀ ▶ across grouped shelves!)
   * ===================================================================== */
  function navigateShelf2D(currentIdx, dir, totalCount) {
    if (totalCount <= 1) return 0;
    if (dir === 'left') return (currentIdx - 1 + totalCount) % totalCount;
    if (dir === 'right') return (currentIdx + 1) % totalCount;

    const nodes = Array.from(document.querySelectorAll('.shelf-tile[data-nav-idx]'));
    if (nodes.length < 2) {
      const step = 3;
      if (dir === 'down') return (currentIdx + step < totalCount) ? currentIdx + step : currentIdx % step;
      return (currentIdx - step >= 0) ? currentIdx - step : Math.min(totalCount - 1, currentIdx + step);
    }

    const boxes = nodes.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        idx: Number(el.dataset.navIdx),
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2,
        w: r.width,
        h: r.height
      };
    }).filter((b) => b.w > 0 && b.h > 0);

    const cur = boxes.find((b) => b.idx === currentIdx);
    if (!cur) {
      const step = 3;
      return dir === 'down'
        ? Math.min(totalCount - 1, currentIdx + step)
        : Math.max(0, currentIdx - step);
    }

    const wantDown = dir === 'down';
    const candidates = boxes.filter((b) => (wantDown ? b.cy > cur.cy + 14 : b.cy < cur.cy - 14));

    if (candidates.length > 0) {
      // Pick closest vertical row first, then closest horizontal column inside that row!
      const nearestDy = Math.min(...candidates.map((b) => Math.abs(b.cy - cur.cy)));
      const rowPeers = candidates.filter((b) => Math.abs(Math.abs(b.cy - cur.cy) - nearestDy) < 28);
      rowPeers.sort((a, b) => Math.abs(a.cx - cur.cx) - Math.abs(b.cx - cur.cx));
      return rowPeers[0].idx;
    }

    // Wrap vertically between top and bottom rows cleanly!
    const extremeCy = wantDown
      ? Math.min(...boxes.map((b) => b.cy))
      : Math.max(...boxes.map((b) => b.cy));
    const wrapRow = boxes.filter((b) => Math.abs(b.cy - extremeCy) < 28);
    wrapRow.sort((a, b) => Math.abs(a.cx - cur.cx) - Math.abs(b.cx - cur.cx));
    return wrapRow[0].idx;
  }

  /* =====================================================================
   * 4. SHOP SCENE (상점 — 진열대 구역 분리 + 미니 일러스트 + 2D 상하좌우 이동!)
   * ===================================================================== */
  const SHOP_TABS_BASE = [
    { id: 'outfits', label: '👗 옷' },
    { id: 'wings', label: '🪽 날개' },
    { id: 'accessories', label: '📱 악세서리' },
    { id: 'books', label: '📘 책(진화)' },
    { id: 'gear', label: '🔫 물건' },
    { id: 'pets', label: '🐾 반려펫' },
    { id: 'gold_gacha', label: '🎁 황금뽑기' },
    { id: 'craft', label: '🔨 보물공방' }
  ];
  const SHOP_LEGEND_TAB = { id: 'legend', label: '👑 레전드' };

  function getShopTabs() {
    const hasLegend = !!(G.state && G.state.adventure && G.state.adventure.legendCard);
    return hasLegend
      ? [SHOP_LEGEND_TAB, ...SHOP_TABS_BASE]
      : [...SHOP_TABS_BASE, SHOP_LEGEND_TAB];
  }

  const GOLD_GACHA_ITEM = {
    id: 'gold_capsule',
    name: '황금 럭키 캡슐 (140원)',
    emoji: '🎁',
    price: 140,
    desc: '모은 돈으로 바로 뽑기! 희귀 보물공방·요리 레시피, 고급 요리재료 x3, 슈퍼 탐험 보급 팩이 나와요!'
  };

  const ShopScene = {
    time: 0,
    tabIdx: 0,
    selIdx: 0,
    orderedEntries: [],
    previewCanvas: null,
    previewCtx: null,
    reactionTimer: 0,
    reactionExpr: 'happy',
    reactionText: '',
    goldReveal: null,
    kioskAnim: null,
    petSubTab: 'adopt', // 'adopt' | 'dress'
    enter() {
      this.time = 0;
      const tabs = getShopTabs();
      const outfitIdx = tabs.findIndex((tb) => tb.id === 'outfits');
      this.tabIdx = outfitIdx >= 0 ? outfitIdx : 0;
      this.selIdx = 0;
      this.reactionTimer = 0;
      this.reactionExpr = 'happy';
      this.reactionText = '';
      this.goldReveal = null;
      this.kioskAnim = null;
      this.petSubTab = 'adopt';
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '사기 / 바로 착용 (Enter/터치)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },
    getTabs() {
      return getShopTabs();
    },
    switchTab(nextIdx) {
      const tabs = getShopTabs();
      this.tabIdx = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
      this.selIdx = 0;
      this.reactionTimer = 0;
      const tb = tabs[this.tabIdx];
      if (tb && tb.id === 'legend' && G.state.adventure && G.state.adventure.legendCard) {
        this.startLegendKioskAnim();
      } else {
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      }
    },
    startLegendKioskAnim() {
      this.kioskAnim = { timer: 0, duration: 1.45, scanned: false, verified: false };
      this.previewCanvas = null;
      this.previewCtx = null;
      G.UI.hideOverlay();
      G.Audio.sfx.uiOk();
      G.Input.vibrate(120, 0.3, 0.45);
      G.UI.setHints([
        { badge: '✕', cls: 'ds-x', label: '레전드 키오스크 바로 열기 (Enter/터치)' }
      ]);
    },
    finishLegendKioskAnim() {
      this.kioskAnim = null;
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '사기 / 바로 착용 (Enter/터치)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },
    getItemsForTab() {
      const tabs = getShopTabs();
      const id = (tabs[this.tabIdx] || tabs[0]).id;
      if (id === 'outfits') return G.Data.OUTFITS.filter((o) => !o.craftOnly && !o.legendOnly);
      if (id === 'wings') return G.Data.WINGS.filter((w) => !w.craftOnly && !w.legendOnly);
      if (id === 'accessories') return G.Data.ACCESSORIES.filter((a) => !a.craftOnly && !a.legendOnly);
      if (id === 'books') return G.Data.BOOKS;
      if (id === 'pets') return this.petSubTab === 'dress' ? G.Data.PET_ACCESSORIES : G.Data.PETS.filter((p) => !p.legendOnly);
      if (id === 'gold_gacha') return [GOLD_GACHA_ITEM];
      if (id === 'craft') return G.Data.CRAFT_RECIPES;
      if (id === 'legend') return (G.state.adventure && G.state.adventure.legendCard) ? G.Data.LEGEND_SHOP_ITEMS : [];
      return G.Data.GEAR;
    },
    getItemStatus(tabId, item) {
      const s = G.state;
      if (tabId === 'outfits') {
        return { owned: s.ownedOutfits.includes(item.id), equipped: s.outfit === item.id, consumable: false };
      }
      if (tabId === 'wings') {
        return { owned: s.ownedWings.includes(item.id), equipped: s.wings === item.id, consumable: false };
      }
      if (tabId === 'accessories') {
        return { owned: s.ownedAccessories.includes(item.id), equipped: s.accessory === item.id, consumable: false };
      }
      if (tabId === 'books') {
        return { owned: s.ownedBooks.includes(item.id), equipped: false, consumable: false };
      }
      if (tabId === 'pets') {
        if (this.petSubTab === 'dress') {
          const ownedAcc = Array.isArray(s.ownedPetAccessories) ? s.ownedPetAccessories : ['none'];
          return { owned: ownedAcc.includes(item.id), equipped: (s.petAccessory || 'none') === item.id, consumable: false };
        }
        const ownedPets = Array.isArray(s.ownedPets) ? s.ownedPets : ['none'];
        return { owned: ownedPets.includes(item.id), equipped: (s.pet || 'none') === item.id, consumable: false };
      }
      if (tabId === 'gold_gacha') {
        return { owned: false, equipped: false, consumable: true, count: Math.floor((s.money || 0) / 140) };
      }
      if (tabId === 'legend') {
        if (item.kind === 'outfit') {
          return { owned: s.ownedOutfits.includes(item.itemId), equipped: s.outfit === item.itemId, consumable: false };
        }
        if (item.kind === 'wings') {
          return { owned: s.ownedWings.includes(item.itemId), equipped: s.wings === item.itemId, consumable: false };
        }
        if (item.kind === 'accessory') {
          return { owned: s.ownedAccessories.includes(item.itemId), equipped: s.accessory === item.itemId, consumable: false };
        }
        if (item.kind === 'pet') {
          const ownedPets = Array.isArray(s.ownedPets) ? s.ownedPets : ['none'];
          return { owned: ownedPets.includes(item.itemId), equipped: (s.pet || 'none') === item.itemId, consumable: false };
        }
        if (item.kind === 'recipe') {
          const unlocked = !!(s.kitchen && s.kitchen.unlockedRecipes && s.kitchen.unlockedRecipes.includes(item.itemId));
          return { owned: unlocked, equipped: false, consumable: false };
        }
        const qty = (s.kitchen && s.kitchen.ingredients && s.kitchen.ingredients[item.ingredientId]) || 0;
        return { owned: false, equipped: false, consumable: true, count: qty };
      }
      if (tabId === 'craft') {
        const cr = s.crafting || G.Data.createDefaultCrafting();
        const hasRecipe = cr.unlockedRecipes.includes(item.id);
        const hasGem = cr.ownedGems.includes(item.gemId);
        const crafted = cr.craftedItems.includes(item.id);
        const eq = (item.slot === 'outfits' && s.outfit === item.itemId)
          || (item.slot === 'wings' && s.wings === item.itemId)
          || (item.slot === 'accessories' && s.accessory === item.itemId);
        return { owned: crafted, equipped: eq, consumable: false, hasRecipe, hasGem, canCraft: !crafted && hasRecipe && hasGem };
      }
      if (item.type === 'ammo_weapon') {
        const count = item.id === 'star_gun' ? s.starAmmo : s.arrows;
        return { owned: false, equipped: s.weapon === item.id && count > 0, consumable: true, count };
      }
      const count = s.medkits;
      return { owned: false, equipped: false, consumable: true, count };
    },
    buildOrderedSections() {
      const tabs = getShopTabs();
      const tabId = (tabs[this.tabIdx] || tabs[0]).id;
      const rawItems = this.getItemsForTab();
      const unowned = [];
      const owned = [];
      rawItems.forEach((item) => {
        const st = this.getItemStatus(tabId, item);
        if (st.owned) owned.push({ item, st });
        else unowned.push({ item, st });
      });
      if (tabId === 'craft') {
        // Sort uncrafted recipes so ready-to-craft bubble to top, then recipe-owned, then locked!
        const rank = (e) => (e.st.canCraft ? 0 : e.st.hasRecipe ? 1 : e.st.hasGem ? 2 : 3);
        unowned.sort((a, b) => rank(a) - rank(b));
      }
      // Combined navigation order: Shop Display Shelf first, then Owned Shelf below!
      const ordered = [];
      unowned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
      owned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
      this.orderedEntries = ordered;
      return { tabId, unowned, owned, ordered };
    },
    getSelectedEntry() {
      if (!this.orderedEntries.length) this.buildOrderedSections();
      return this.orderedEntries[this.selIdx] || this.orderedEntries[0];
    },
    buyOrEquip() {
      const tabs = getShopTabs();
      const tabId = (tabs[this.tabIdx] || tabs[0]).id;
      const entry = this.getSelectedEntry();
      if (!entry) return;
      const { item, st } = entry;
      const s = G.state;

      // Equip if already owned!
      if (st.owned) {
        if (tabId === 'outfits') s.outfit = item.id;
        else if (tabId === 'wings') s.wings = item.id;
        else if (tabId === 'accessories') s.accessory = item.id;
        else if (tabId === 'pets') {
          if (this.petSubTab === 'dress') s.petAccessory = item.id;
          else s.pet = item.id;
        }
        else if (tabId === 'legend') {
          if (item.kind === 'outfit') s.outfit = item.itemId;
          else if (item.kind === 'wings') s.wings = item.itemId;
          else if (item.kind === 'accessory') s.accessory = item.itemId;
          else if (item.kind === 'pet') s.pet = item.itemId;
          else if (item.kind === 'recipe') {
            G.Audio.sfx.uiOk();
            G.switchScene('cooking');
            return;
          }
        }
        else if (tabId === 'craft') {
          if (item.slot === 'outfits') s.outfit = item.itemId;
          else if (item.slot === 'wings') s.wings = item.itemId;
          else if (item.slot === 'accessories') s.accessory = item.itemId;
        }
        else if (tabId === 'gear' && item.type === 'weapon') s.weapon = item.id;
        else if (tabId === 'books') {
          this.reactionExpr = 'aha';
          this.reactionTimer = 2.6;
          this.reactionText = item.ahaLine;
          G.Audio.sfx.bookAha();
          this.renderOverlay();
          return;
        }
        G.Data.saveState(s);
        G.UI.updateHUD();
        G.Audio.sfx.uiOk();
        this.reactionExpr = item.id === 'phone' ? 'phone' : 'excited';
        this.reactionTimer = 2.2;
        this.reactionText = `짜잔! '${item.name}' 착용 완료! ✨`;
        this.renderOverlay();
        return;
      }

      // Free Treasure Workshop Crafting! (Permanent World Gem is NEVER consumed!)
      if (tabId === 'craft') {
        const gem = G.Data.WORLD_GEMS.find((g) => g.id === item.gemId);
        if (!st.hasRecipe) {
          G.UI.toast(`📜 '${item.name}' 레시피가 아직 없어요! 모험 후 커다란 뽑기에서 뽑아보세요!`);
          G.Audio.sfx.error();
          return;
        }
        if (!st.hasGem) {
          G.UI.toast(`🔒 ${gem ? `${gem.world}세계 수문장에게 「${gem.emoji} ${gem.name}」` : '보물 재료'}를 먼저 받아오세요!`);
          G.Audio.sfx.error();
          return;
        }
        if (!s.crafting.craftedItems.includes(item.id)) s.crafting.craftedItems.push(item.id);
        if (item.slot === 'outfits') {
          if (!s.ownedOutfits.includes(item.itemId)) s.ownedOutfits.push(item.itemId);
          s.outfit = item.itemId;
        } else if (item.slot === 'wings') {
          if (!s.ownedWings.includes(item.itemId)) s.ownedWings.push(item.itemId);
          s.wings = item.itemId;
        } else if (item.slot === 'accessories') {
          if (!s.ownedAccessories.includes(item.itemId)) s.ownedAccessories.push(item.itemId);
          s.accessory = item.itemId;
        }
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        G.Audio.sfx.craftDone();
        G.Input.vibrate(220, 0.4, 0.6);
        this.reactionExpr = 'cheer';
        this.reactionTimer = 3.0;
        this.reactionText = `우와!! 「${item.emoji} ${item.name}」 완성! (${gem ? gem.name : '보물'}은 안 사라졌어요!) ✨`;
        G.UI.toast(`🔨 「${item.emoji} ${item.name}」 제작 완료 & 바로 착용! 보물 재료는 계속 쓸 수 있어요! ✨`);
        this.renderOverlay();
        const newIdx = this.orderedEntries.findIndex((e) => e.item.id === item.id);
        if (newIdx >= 0 && newIdx !== this.selIdx) {
          this.selIdx = newIdx;
          this.renderOverlay();
        }
        return;
      }

      // Theme world-clear & sequential book checks!
      if (tabId === 'books') {
        if (item.requiredWorld > 0 && !G.Data.isWorldCleared(s, item.requiredWorld)) {
          G.UI.toast(`🔒 ${item.requiredLabel}! 보물찾기 모험에서 해당 테마를 클리어해 보세요!`);
          G.Audio.sfx.error();
          return;
        }
        if (item.level > s.smartLevel + 1) {
          G.UI.toast(`📘 먼저 Lv.${s.smartLevel + 1} 책부터 읽으면 순서대로 더 똑똑해져요!`);
          G.Audio.sfx.error();
          return;
        }
      }

      // Money check
      if (s.money < item.price) {
        G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요! 보물찾기 모험에서 모아볼까요?`);
        G.Audio.sfx.error();
        return;
      }

      s.money -= item.price;

      if (tabId === 'outfits') {
        s.ownedOutfits.push(item.id);
        s.outfit = item.id;
        this.reactionExpr = 'cheer';
        this.reactionTimer = 2.6;
        this.reactionText = `우와!! '${item.name}' 너무 예뻐!! ✨`;
        G.Audio.sfx.buy();
      } else if (tabId === 'wings') {
        s.ownedWings.push(item.id);
        s.wings = item.id;
        this.reactionExpr = 'excited';
        this.reactionTimer = 2.6;
        this.reactionText = `와아! '${item.name}'로 하늘을 날 것 같아! 🪽`;
        G.Audio.sfx.buy();
      } else if (tabId === 'accessories') {
        s.ownedAccessories.push(item.id);
        s.accessory = item.id;
        this.reactionExpr = item.id === 'phone' ? 'phone' : 'excited';
        this.reactionTimer = 2.6;
        this.reactionText = item.id === 'phone'
          ? '찰칵! 반짝 스마트폰 너무 좋아! 📱♡'
          : `짜잔! '${item.name}' 딱 어울려! ✨`;
        if (item.id === 'phone') G.Audio.sfx.camera();
        else G.Audio.sfx.buy();
      } else if (tabId === 'books') {
        s.ownedBooks.push(item.id);
        s.smartLevel = Math.max(s.smartLevel, item.level);
        s.showSmartGear = true;
        s.maxEnergy += item.energyBonus;
        s.energy = Math.min(s.maxEnergy, s.energy + item.energyBonus);
        this.reactionExpr = 'aha';
        this.reactionTimer = 3.5;
        this.reactionText = item.ahaLine;
        G.Audio.sfx.bookAha();
        G.Input.vibrate(180, 0.3, 0.5);
        G.UI.toast(`💡 지식 Lv.${s.smartLevel}! 최대 에너지 +${item.energyBonus} (${s.maxEnergy})`);
      } else if (tabId === 'gear') {
        if (item.id === 'star_gun') {
          s.starAmmo += item.ammoPerBuy || 14;
          s.weapon = 'star_gun';
          this.reactionExpr = 'cheer';
          this.reactionTimer = 2.5;
          this.reactionText = `별빛 물총 14발 장착 완료! (현재 ${s.starAmmo}발) 🔫✨`;
          G.Audio.sfx.buy();
        } else if (item.id === 'bow') {
          s.arrows += item.ammoPerBuy || 14;
          s.weapon = 'bow';
          this.reactionExpr = 'cheer';
          this.reactionTimer = 2.5;
          this.reactionText = `하트 활 + 반짝 화살 14발 장착! (현재 ${s.arrows}발) 🏹✨`;
          G.Audio.sfx.buy();
        } else if (item.id === 'medkit') {
          s.medkits += 1;
          this.reactionExpr = 'excited';
          this.reactionTimer = 2.0;
          this.reactionText = `구급상자 챙겼어요! (현재 ${s.medkits}개) 🧰`;
          G.Audio.sfx.buy();
        }
      } else if (tabId === 'pets') {
        if (this.petSubTab === 'dress') {
          if (!Array.isArray(s.ownedPetAccessories)) s.ownedPetAccessories = ['none'];
          if (!s.ownedPetAccessories.includes(item.id)) s.ownedPetAccessories.push(item.id);
          s.petAccessory = item.id;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.0;
          this.reactionText = (s.pet && s.pet !== 'none')
            ? `🎀 펫에게 '${item.name}' 꾸며줬어요!! 너무너무 귀여워!! ✨`
            : `🎀 '${item.name}' 구입 완료! '펫 친구 입양'에서 펫을 데려오면 바로 써요! ✨`;
          G.Audio.sfx.buy();
          G.Input.vibrate(180, 0.35, 0.5);
          G.UI.toast(`🎀 펫 꾸미기 '${item.emoji} ${item.name}' 착용 완료! ✨`, 3200);
        } else {
          if (!Array.isArray(s.ownedPets)) s.ownedPets = ['none'];
          if (!s.ownedPets.includes(item.id)) s.ownedPets.push(item.id);
          s.pet = item.id;
          if (!s.petHearts) s.petHearts = {};
          if (!s.petHearts[item.id]) s.petHearts[item.id] = 1;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.2;
          this.reactionText = `우와!! 새 가족 '${item.name}' 입양 완료!! 마을이랑 집에서 같이 다녀요! 🐾💖`;
          G.Audio.sfx.craftDone();
          G.Input.vibrate(220, 0.4, 0.6);
          if (G.Data.claimHouseRankRewards) G.Data.claimHouseRankRewards(s);
          G.UI.toast(`🐾 '${item.emoji} ${item.name}' 입양 성공! 집 아늑함 점수 +75점 UP! ✨`, 3800);
        }
      } else if (tabId === 'gold_gacha') {
        const res = G.Data.rollGoldShopGacha(s);
        G.Data.saveState(s);
        G.UI.updateHUD();
        this.startGoldReveal(res, item.price);
        return;
      } else if (tabId === 'legend') {
        if (item.kind === 'outfit') {
          if (!s.ownedOutfits.includes(item.itemId)) s.ownedOutfits.push(item.itemId);
          s.outfit = item.itemId;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.0;
          this.reactionText = `👑 VIP 레전드 망토 착용!! 눈부시게 멋져요!! ✨`;
          G.Audio.sfx.craftDone();
        } else if (item.kind === 'wings') {
          if (!s.ownedWings.includes(item.itemId)) s.ownedWings.push(item.itemId);
          s.wings = item.itemId;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.0;
          this.reactionText = `🔥 무지개 불사조 날개 장착!! 하늘 끝까지 날아가자!! ✨`;
          G.Audio.sfx.craftDone();
        } else if (item.kind === 'accessory') {
          if (!s.ownedAccessories.includes(item.itemId)) s.ownedAccessories.push(item.itemId);
          s.accessory = item.itemId;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.0;
          this.reactionText = `👑 전설의 다이아 왕관 착용!! 진정한 영웅의 빛!! ✨`;
          G.Audio.sfx.craftDone();
        } else if (item.kind === 'pet') {
          if (!Array.isArray(s.ownedPets)) s.ownedPets = ['none'];
          if (!s.ownedPets.includes(item.itemId)) s.ownedPets.push(item.itemId);
          s.pet = item.itemId;
          if (!s.petHearts) s.petHearts = {};
          if (!s.petHearts[item.itemId]) s.petHearts[item.itemId] = 3;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.2;
          this.reactionText = `🦄 황금 페가수스 루미 입양 완료!! 마을이랑 집에서 함께 날아요! ✨`;
          G.Audio.sfx.craftDone();
          if (G.Data.claimHouseRankRewards) G.Data.claimHouseRankRewards(s);
          G.UI.toast(`🦄 '황금 페가수스 루미' 입양 성공!! 집 아늑함 점수 +75점 UP! ✨`, 3800);
        } else if (item.kind === 'recipe') {
          if (!s.kitchen) s.kitchen = G.Data.createDefaultKitchen();
          if (!s.kitchen.unlockedRecipes.includes(item.itemId)) s.kitchen.unlockedRecipes.push(item.itemId);
          // Gift 1 free stardust so player can try baking right away!
          s.kitchen.ingredients.legend_stardust = (s.kitchen.ingredients.legend_stardust || 0) + 1;
          this.reactionExpr = 'cheer';
          this.reactionTimer = 3.2;
          this.reactionText = `🎂 전설의 왕관 케이크 레시피 해금!! (서비스 별빛 가루 +1개 증정!) ✨`;
          G.Audio.sfx.craftDone();
          G.UI.toast(`🎂 집 주방에서 '전설의 무지개 왕관 케이크'를 구울 수 있어요! (별빛 가루 +1 서비스!) ✨`, 4000);
        } else if (item.kind === 'ingredient_pack') {
          if (!s.kitchen) s.kitchen = G.Data.createDefaultKitchen();
          const cur = s.kitchen.ingredients[item.ingredientId] || 0;
          s.kitchen.ingredients[item.ingredientId] = cur + (item.qty || 3);
          this.reactionExpr = 'excited';
          this.reactionTimer = 2.6;
          this.reactionText = `✨ 전설의 별빛 가루 +${item.qty || 3}개 획득! (현재 ${s.kitchen.ingredients[item.ingredientId]}개) 🎂`;
          G.Audio.sfx.buy();
        }
        G.Input.vibrate(200, 0.4, 0.6);
      }

      G.Data.saveState(s);
      G.UI.updateHUD();
      // Keep selection focused cleanly on the next available item or same item
      this.renderOverlay();
      const newIdx = this.orderedEntries.findIndex((e) => e.item.id === item.id);
      if (newIdx >= 0 && newIdx !== this.selIdx) {
        this.selIdx = newIdx;
        this.renderOverlay();
      }
    },
    startGoldReveal(res, spentPrice = 140) {
      this.goldReveal = {
        phase: 'spinning',
        timer: 0,
        tickAccum: 0,
        spentPrice,
        res: res || { emoji: '🎁', grade: '🎉 럭키 획득!!', title: '황금 선물!', desc: '', cards: [] },
        confetti: [],
        flash: 0
      };
      this.previewCanvas = null;
      this.previewCtx = null;
      G.UI.hideOverlay();
      G.Audio.sfx.uiOk();
      G.Input.vibrate(240, 0.35, 0.5);
      G.UI.setHints([
        { badge: '✕', cls: 'ds-x', label: '바로 열기 / 상점으로 돌아가기' },
        { badge: '□', cls: 'ds-sq', label: '한 번 더 뽑기! (140원)' }
      ]);
    },
    popGoldReveal() {
      const gr = this.goldReveal;
      if (!gr || gr.phase === 'revealed') return;
      gr.phase = 'revealed';
      gr.timer = 0;
      gr.flash = 1.0;
      G.Audio.sfx.gachaPop();
      G.Audio.sfx.craftDone();
      G.Input.vibrate(340, 0.7, 0.9);
      const colors = ['#facc15', '#fb7185', '#38bdf8', '#34d399', '#c084fc', '#fb923c', '#ffffff'];
      for (let i = 0; i < 82; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 150 + Math.random() * 400;
        gr.confetti.push({
          x: W / 2,
          y: 330,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 210,
          color: colors[i % colors.length],
          size: 8 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          life: 2.6 + Math.random() * 1.4
        });
      }
    },
    closeGoldReveal() {
      this.goldReveal = null;
      G.Audio.sfx.uiOk();
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '사기 / 바로 착용 (Enter/터치)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },
    pullGoldAgain() {
      const price = GOLD_GACHA_ITEM.price || 140;
      if (G.state.money < price) {
        G.Audio.sfx.uiBack();
        G.UI.toast(`🪙 돈이 ${price - G.state.money}원 더 필요해요! 모험에서 모아볼까요?`);
        return;
      }
      G.state.money -= price;
      const res = G.Data.rollGoldShopGacha(G.state);
      G.Data.saveState(G.state);
      G.UI.updateHUD();
      this.startGoldReveal(res, price);
    },
    getGoldRevealButtons() {
      const gr = this.goldReveal;
      if (!gr) return [];
      const res = gr.res || {};
      const canAgain = G.state.money >= (GOLD_GACHA_ITEM.price || 140);
      const btns = [];
      btns.push({
        id: 'again',
        label: canAgain ? `🎰 한 번 더! (${GOLD_GACHA_ITEM.price}원)` : `🔒 돈 부족 (${GOLD_GACHA_ITEM.price}원)`,
        bg: canAgain ? '#f59e0b' : '#94a3b8',
        border: canAgain ? '#78350f' : '#475569',
        color: '#ffffff',
        onClick: () => this.pullGoldAgain()
      });
      if (res.jumpTab || res.jumpScene) {
        btns.push({
          id: 'jump',
          label: res.jumpLabel || '✨ 바로 보기!',
          bg: '#38bdf8',
          border: '#075985',
          color: '#ffffff',
          onClick: () => {
            this.goldReveal = null;
            G.Audio.sfx.uiOk();
            if (res.jumpTab) {
              const ti = getShopTabs().findIndex((tb) => tb.id === res.jumpTab);
              if (ti >= 0) { this.tabIdx = ti; this.selIdx = 0; }
              this.renderOverlay();
            } else if (res.jumpScene) {
              G.switchScene(res.jumpScene);
            }
          }
        });
      }
      btns.push({
        id: 'back',
        label: '🛍️ 상점으로 돌아가기',
        bg: '#10b981',
        border: '#065f46',
        color: '#ffffff',
        onClick: () => this.closeGoldReveal()
      });
      const bw = btns.length === 3 ? 252 : 292;
      const gap = 16;
      const totalW = btns.length * bw + (btns.length - 1) * gap;
      const startX = W / 2 - totalW / 2;
      return btns.map((b, i) => ({ ...b, x: startX + i * (bw + gap), y: 582, w: bw, h: 58 }));
    },
    onCanvasClick(cx, cy) {
      if (this.kioskAnim) {
        if (this.kioskAnim.timer > 0.25) this.finishLegendKioskAnim();
        return;
      }
      const gr = this.goldReveal;
      if (!gr) return;
      if (gr.phase === 'spinning') {
        if (gr.timer > 0.3) this.popGoldReveal();
        return;
      }
      if (gr.phase === 'revealed' && gr.timer > 0.35) {
        for (const b of this.getGoldRevealButtons()) {
          if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
            b.onClick();
            return;
          }
        }
      }
    },
    renderTileHtml(entry, tabId) {
      const { item, st, navIdx } = entry;
      const worldLocked = tabId === 'books' && !st.owned && item.requiredWorld > 0 && !G.Data.isWorldCleared(G.state, item.requiredWorld);
      const isBookLocked = tabId === 'books' && !st.owned && !worldLocked && item.level > G.state.smartLevel + 1;
      const canBuy = tabId === 'craft'
        ? !!st.canCraft
        : (!st.owned && G.state.money >= item.price && !worldLocked && !isBookLocked);
      const cls = ['shelf-tile'];
      if (navIdx === this.selIdx) cls.push('selected');
      if (st.equipped) cls.push('state-equipped');
      else if (st.owned) cls.push('state-owned');
      else if (canBuy) cls.push('state-canbuy');
      else cls.push('state-locked');

      let tagHtml = '';
      if (tabId === 'craft') {
        const gem = G.Data.WORLD_GEMS.find((g) => g.id === item.gemId);
        if (st.equipped) {
          tagHtml = '<span class="tile-tag tag-equipped">★ 착용 중</span>';
        } else if (st.owned) {
          tagHtml = '<span class="tile-tag tag-owned">✓ 제작 완료</span>';
        } else if (st.canCraft) {
          tagHtml = '<span class="tile-tag tag-craft">🔨 무료 제작!</span>';
        } else if (!st.hasRecipe) {
          tagHtml = '<span class="tile-tag tag-locked">❓ 뽑기 레시피</span>';
        } else {
          tagHtml = `<span class="tile-tag tag-locked">🔒 ${gem ? `${gem.emoji} ${gem.name}` : '보물'} 필요</span>`;
        }
      } else if (st.consumable) {
        if (st.equipped) {
          tagHtml = `<span class="tile-tag tag-equipped">★ 장착 · 🪙 ${item.price}원</span>`;
        } else if (canBuy) {
          tagHtml = `<span class="tile-tag tag-buy">🪙 ${item.price}원</span>`;
        } else {
          tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.price}원</span>`;
        }
      } else if (st.equipped) {
        tagHtml = '<span class="tile-tag tag-equipped">★ 착용 중</span>';
      } else if (st.owned) {
        tagHtml = `<span class="tile-tag tag-owned">${tabId === 'books' ? '✓ 읽음' : '✓ 보유'}</span>`;
      } else if (worldLocked) {
        tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.requiredLabel}</span>`;
      } else if (isBookLocked) {
        tagHtml = `<span class="tile-tag tag-locked">🔒 Lv.${item.level - 1} 먼저</span>`;
      } else if (canBuy) {
        tagHtml = `<span class="tile-tag tag-buy">🪙 ${item.price}원</span>`;
      } else {
        tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.price}원</span>`;
      }

      const gemMeta = tabId === 'craft' ? G.Data.WORLD_GEMS.find((g) => g.id === item.gemId) : null;
      const qtyHtml = st.consumable
        ? (tabId === 'gold_gacha'
          ? `<span class="tile-qty">${st.count}회 가능</span>`
          : tabId === 'legend'
            ? `<span class="tile-qty">보유 ${st.count}개</span>`
            : `<span class="tile-qty">보유 ${st.count}${item.id === 'medkit' ? '개' : '발'}</span>`)
        : gemMeta
          ? `<span class="tile-qty">${gemMeta.emoji}</span>`
          : '';

      return `
        <button class="${cls.join(' ')}" data-nav-idx="${navIdx}" type="button">
          <div class="tile-top-row">${tagHtml}${qtyHtml}</div>
          <canvas class="tile-thumb" id="shop-thumb-${navIdx}" width="160" height="120"></canvas>
          <div class="tile-name">${item.name}</div>
        </button>
      `;
    },
    renderOverlay() {
      const tabs = getShopTabs();
      if (this.tabIdx < 0 || this.tabIdx >= tabs.length) this.tabIdx = 0;
      const activeTabId = tabs[this.tabIdx] ? tabs[this.tabIdx].id : 'outfits';
      const hasLegend = !!(G.state.adventure && G.state.adventure.legendCard);

      // Locked Legend Kiosk Teaser Panel (before collecting 3 Rainbow Cards -> Legend Card!)
      if (activeTabId === 'legend' && !hasLegend) {
        this.orderedEntries = [];
        const rCards = (G.state.adventure && G.state.adventure.rainbowCards) || 0;
        const html = `
          <div class="ui-card shop-card">
            <div class="ui-header">
              <div class="ui-title">🛍️ 달수 상점 <span class="shop-count-pill">🪙 ${G.state.money}원</span></div>
              <div class="ui-tabs">
                ${tabs.map((tb, i) => `
                  <button class="ui-tab ${tb.id === 'legend' ? 'legend-tab' : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
                `).join('')}
              </div>
              <button class="ui-close-btn" id="shop-close" type="button">○ 나가기</button>
            </div>
            <div class="legend-locked-box">
              <div class="legend-locked-icon">👑🔒</div>
              <div class="legend-locked-title">비밀 레전드 VIP 키오스크</div>
              <div class="legend-locked-desc">
                보물섬 엔딩을 <strong>3번</strong> 클리어하고 <strong>🌈 무지개 카드 3장</strong>을 모아<br/>
                하늘에서 내려오는 <strong>[👑 나만의 레전드 카드]</strong>를 꽂아야 열리는 초특급 VIP 키오스크예요!
              </div>
              <div class="legend-locked-pips">
                ${[1, 2, 3].map((n) => `<span class="legend-pip ${n <= rCards ? 'got' : ''}">${n <= rCards ? `🌈 카드 #${n} 획득!` : `🔒 비밀 카드 #${n}`}</span>`).join('')}
              </div>
              <div class="legend-locked-hint">✨ 레전드 카드가 열리면 전설의 망토·불사조 날개·다이아 왕관·황금 페가수스·비밀 케이크가 등장해요!</div>
            </div>
          </div>
        `;
        G.UI.showOverlay(html);
        this.previewCanvas = null;
        this.previewCtx = null;
        document.getElementById('shop-close').onclick = () => {
          G.Audio.sfx.uiBack();
          G.switchScene('village', { spawnAt: 'shop' });
        };
        document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
          btn.onclick = () => this.switchTab(Number(btn.dataset.tab));
        });
        return;
      }

      const { tabId, unowned, owned, ordered } = this.buildOrderedSections();
      if (this.selIdx >= ordered.length) this.selIdx = Math.max(0, ordered.length - 1);
      const selEntry = ordered[this.selIdx];
      const selItem = selEntry ? selEntry.item : null;
      const selSt = selEntry ? selEntry.st : null;

      // Action button state in left Fitting Room
      let actionBtnCls = 'shop-cta-btn cta-buy';
      let actionBtnTxt = '✕ 구매하기';
      if (selItem && selSt) {
        if (tabId === 'craft') {
          const gem = G.Data.WORLD_GEMS.find((g) => g.id === selItem.gemId);
          if (selSt.equipped) {
            actionBtnCls = 'shop-cta-btn cta-equipped';
            actionBtnTxt = '★ 현재 착용 중이에요';
          } else if (selSt.owned) {
            actionBtnCls = 'shop-cta-btn cta-owned';
            actionBtnTxt = '✨ 바로 갈아입기 (✕)';
          } else if (selSt.canCraft) {
            actionBtnCls = 'shop-cta-btn cta-buy';
            actionBtnTxt = `🔨 ${gem ? gem.emoji : '✨'} 무료로 만들기! (재료 유지 · ✕)`;
          } else if (!selSt.hasRecipe) {
            actionBtnCls = 'shop-cta-btn cta-locked';
            actionBtnTxt = '❓ 뽑기에서 레시피를 뽑아보세요!';
          } else {
            actionBtnCls = 'shop-cta-btn cta-locked';
            actionBtnTxt = `🔒 ${gem ? `${gem.world}세계 수문장 「${gem.emoji} ${gem.name}」` : '보물'} 필요`;
          }
        } else if (selSt.consumable) {
          if (G.state.money >= selItem.price) {
            actionBtnCls = 'shop-cta-btn cta-buy';
            actionBtnTxt = tabId === 'gold_gacha'
              ? `🎰 140원으로 황금 캡슐 뽑기! (✕)`
              : selItem.ammoPerBuy
                ? `🛒 ${selItem.price}원에 +${selItem.ammoPerBuy}발 사기! (✕)`
                : `🛒 ${selItem.price}원에 사기! (✕)`;
          } else {
            actionBtnCls = 'shop-cta-btn cta-locked';
            actionBtnTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`;
          }
        } else if (selSt.equipped) {
          actionBtnCls = 'shop-cta-btn cta-equipped';
          actionBtnTxt = '★ 현재 착용 중이에요';
        } else if (selSt.owned) {
          actionBtnCls = 'shop-cta-btn cta-owned';
          actionBtnTxt = tabId === 'books'
            ? '⚡ 진화 완료! (박사책으로 변신!)'
            : (tabId === 'legend' && selItem.kind === 'recipe')
              ? '🍳 집 주방으로 요리하러 가기! (✕)'
              : '✨ 바로 갈아입기 (✕)';
        } else if (tabId === 'books' && selItem.requiredWorld > 0 && !G.Data.isWorldCleared(G.state, selItem.requiredWorld)) {
          actionBtnCls = 'shop-cta-btn cta-locked';
          actionBtnTxt = `🔒 ${selItem.requiredLabel}`;
        } else if (tabId === 'books' && selItem.level > G.state.smartLevel + 1) {
          actionBtnCls = 'shop-cta-btn cta-locked';
          actionBtnTxt = `🔒 Lv.${selItem.level - 1} 책부터 읽어요`;
        } else if (G.state.money >= selItem.price) {
          actionBtnCls = 'shop-cta-btn cta-buy';
          actionBtnTxt = `🛒 ${selItem.price}원에 사기! (✕)`;
        } else {
          actionBtnCls = 'shop-cta-btn cta-locked';
          actionBtnTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`;
        }
      }

      const collectibleCount = ordered.filter((e) => !e.st.consumable).length;
      const ownedCount = owned.length;
      const crState = G.state.crafting || G.Data.createDefaultCrafting();
      const countBadge = tabId === 'gear' || tabId === 'gold_gacha'
        ? `🪙 내 돈: ${G.state.money}원`
        : tabId === 'craft'
          ? `보물 ${crState.ownedGems.length}/4 · 레시피 ${crState.unlockedRecipes.length}/12 · 완성 ${ownedCount}/12`
          : `수집 ${ownedCount} / ${collectibleCount} · 🪙 ${G.state.money}원`;

      const gemTrayHtml = tabId === 'craft' ? `
        <div class="gem-tray">
          <div class="gem-tray-title">✨ 내 영구 보물 재료 (한 번 얻으면 안 사라져요! 레시피만 있으면 무료 제작!)</div>
          <div class="gem-chips">
            ${G.Data.WORLD_GEMS.map((g) => {
              const has = crState.ownedGems.includes(g.id);
              return `<span class="gem-chip ${has ? 'owned' : 'locked'}">${g.emoji} ${g.name} ${has ? '✅' : `🔒(${g.world}세계)`}</span>`;
            }).join('')}
          </div>
        </div>
      ` : '';

      const petSubHtml = tabId === 'pets' ? `
        <div class="pet-sub-switch">
          <button class="pet-sub-btn ${this.petSubTab === 'adopt' ? 'active' : ''}" data-petsub="adopt" type="button">🐾 펫 친구 입양 (${G.Data.PETS.filter((p) => !p.legendOnly && p.id !== 'none').length}종)</button>
          <button class="pet-sub-btn ${this.petSubTab === 'dress' ? 'active' : ''}" data-petsub="dress" type="button">🎀 펫 꾸미기 (${G.Data.PET_ACCESSORIES.length - 1}종)</button>
        </div>
      ` : '';

      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">${tabId === 'legend' ? '👑 레전드 VIP 키오스크' : '🛍️ 달수 상점'} <span class="shop-count-pill">${countBadge}</span></div>
            <div class="ui-tabs">
              ${tabs.map((tb, i) => `
                <button class="ui-tab ${tb.id === 'legend' ? `legend-tab${hasLegend ? ' legend-vip-front' : ''}` : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="shop-close" type="button">○ 나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview">
              <div class="preview-stage-title">${tabId === 'gear' ? '⛰️ 동굴에서 써보기 ⛰️' : tabId === 'books' ? '⚡ 슈퍼 박사 변신 보기 ⚡' : tabId === 'pets' ? (this.petSubTab === 'dress' ? '🎀 우리 펫 꾸며보기 🎀' : '🐾 귀여운 반려 펫 친구 🐾') : tabId === 'gold_gacha' ? '🎰 황금 럭키 뽑기 🎰' : tabId === 'craft' ? '🔨 보물 공방 무료 제작 🔨' : tabId === 'legend' ? `👑 ${G.state.slotName || '달수'}님 VIP 전용 👑` : '✨ 달수 입어보기 ✨'}</div>
              <canvas id="shop-preview-canvas" class="preview-canvas-dalsu" width="260" height="210"></canvas>
              <div class="preview-meta-col">
                <div class="preview-detail-box">
                  <div class="preview-item-title">${selItem ? `${selItem.emoji} ${selItem.name}` : ''}</div>
                  <div id="shop-preview-caption" class="preview-item-desc">
                    ${this.reactionTimer > 0 && this.reactionText ? this.reactionText : (selItem ? selItem.desc : '')}
                  </div>
                </div>
              </div>
              <button id="shop-buy-btn" class="${actionBtnCls}" type="button">${actionBtnTxt}</button>
            </div>

            <div class="shelf-scroll">
              ${gemTrayHtml}
              ${petSubHtml}
              <div class="shelf-section">
                <div class="shelf-section-head head-new">
                  <span>${tabId === 'craft' ? '🔨 보물 제작 레시피 (뽑기에서 획득!)' : (tabId === 'pets' && this.petSubTab === 'dress') ? '🎀 새로 꾸며줄 펫 아이템' : '🛍️ 상점 진열대 (새 상품)'}</span>
                  <span class="shelf-sub-count">${unowned.length}개</span>
                </div>
                ${unowned.length > 0 ? `
                  <div class="shelf-grid">
                    ${unowned.map((e) => this.renderTileHtml(e, tabId)).join('')}
                  </div>
                ` : `
                  <div class="shelf-all-done">🎉 이 코너의 상품을 모두 완성했어요! 최고예요! ✨</div>
                `}
              </div>

              ${owned.length > 0 ? `
                <div class="shelf-section">
                  <div class="shelf-section-head head-owned">
                    <span>${tabId === 'craft' ? '✅ 완성한 보물 아이템 (누르면 바로 착용!)' : '✅ 내가 가진 상품 (누르면 바로 착용!)'}</span>
                    <span class="shelf-sub-count">${owned.length}개 보유</span>
                  </div>
                  <div class="shelf-grid">
                    ${owned.map((e) => this.renderTileHtml(e, tabId)).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      this.previewCanvas = document.getElementById('shop-preview-canvas');
      this.previewCtx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;

      // Render crisp miniature illustrations onto each shelf tile!
      ordered.forEach((e) => {
        const cv = document.getElementById(`shop-thumb-${e.navIdx}`);
        if (cv) {
          if (tabId === 'craft') {
            const meta = G.Data.getCraftItemMeta(e.item) || { id: e.item.itemId, emoji: e.item.emoji };
            G.Art.drawShopThumb(cv.getContext('2d'), e.item.slot, meta, this.time);
          } else if (tabId === 'pets' && G.HomeArt && G.HomeArt.drawInteriorThumb) {
            G.HomeArt.drawInteriorThumb(cv.getContext('2d'), this.petSubTab === 'dress' ? 'pet_acc' : 'pets', e.item, this.time);
          } else if (tabId === 'legend') {
            const it = e.item;
            if (it.kind === 'outfit') {
              const meta = G.Data.OUTFITS.find((o) => o.id === it.itemId) || it;
              G.Art.drawShopThumb(cv.getContext('2d'), 'outfits', meta, this.time);
            } else if (it.kind === 'wings') {
              const meta = G.Data.WINGS.find((w) => w.id === it.itemId) || it;
              G.Art.drawShopThumb(cv.getContext('2d'), 'wings', meta, this.time);
            } else if (it.kind === 'accessory') {
              const meta = G.Data.ACCESSORIES.find((a) => a.id === it.itemId) || it;
              G.Art.drawShopThumb(cv.getContext('2d'), 'accessories', meta, this.time);
            } else if (it.kind === 'pet' && G.HomeArt && G.HomeArt.drawInteriorThumb) {
              const meta = G.Data.PETS.find((p) => p.id === it.itemId) || it;
              G.HomeArt.drawInteriorThumb(cv.getContext('2d'), 'pets', meta, this.time);
            } else if (it.kind === 'recipe' && G.HomeArt && G.HomeArt.drawDish) {
              const lctx = cv.getContext('2d');
              lctx.clearRect(0, 0, cv.width, cv.height);
              G.HomeArt.drawDish(lctx, it.itemId, 80, 88, 0.85, this.time);
            } else {
              const lctx = cv.getContext('2d');
              lctx.clearRect(0, 0, cv.width, cv.height);
              lctx.fillStyle = '#fef08a'; lctx.strokeStyle = '#b45309'; lctx.lineWidth = 3.5;
              G.Art.drawRoundedRect(lctx, 48, 30, 64, 72, 16); lctx.fill(); lctx.stroke();
              lctx.fillStyle = '#f59e0b'; G.Art.drawRoundedRect(lctx, 56, 18, 48, 16, 6); lctx.fill(); lctx.stroke();
              G.Art.drawStar(lctx, 80, 66, 5, 18, 8, '#ffffff', '#f59e0b');
              G.Art.drawStar(lctx, 42, 36, 4, 8, 3, '#fde047');
              G.Art.drawStar(lctx, 118, 42, 4, 8, 3, '#f472b6');
            }
          } else if (tabId === 'gold_gacha') {
            const gctx = cv.getContext('2d');
            gctx.clearRect(0, 0, cv.width, cv.height);
            gctx.fillStyle = '#facc15'; gctx.strokeStyle = '#334155'; gctx.lineWidth = 4;
            gctx.beginPath(); gctx.arc(80, 62, 34, 0, Math.PI * 2); gctx.fill(); gctx.stroke();
            gctx.fillStyle = '#ffffff'; gctx.beginPath(); gctx.arc(80, 62, 34, Math.PI, 0); gctx.fill(); gctx.stroke();
            G.Art.drawStar(gctx, 80, 46, 5, 13, 5.5, '#fde047', '#b45309');
          } else {
            G.Art.drawShopThumb(cv.getContext('2d'), tabId, e.item, this.time);
          }
        }
      });

      document.getElementById('shop-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'shop' });
      };
      const buyBtn = document.getElementById('shop-buy-btn');
      if (buyBtn) buyBtn.onclick = () => this.buyOrEquip();

      document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
        btn.onclick = () => this.switchTab(Number(btn.dataset.tab));
      });
      document.querySelectorAll('[data-petsub]').forEach((btn) => {
        btn.onclick = () => {
          this.petSubTab = btn.dataset.petsub;
          this.selIdx = 0;
          this.reactionTimer = 0;
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        };
      });

      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((tile) => {
        tile.onclick = () => {
          const idx = Number(tile.dataset.navIdx);
          if (this.selIdx === idx) {
            this.buyOrEquip();
          } else {
            this.selIdx = idx;
            this.reactionTimer = 0;
            G.Audio.sfx.uiMove();
            this.renderOverlay();
          }
        };
      });

      const tabsEl = document.querySelector('.ui-tabs');
      if (tabsEl && this.tabIdx <= 1) {
        tabsEl.scrollLeft = 0;
      } else {
        const activeShopTabEl = document.querySelector('.ui-tab.active');
        if (activeShopTabEl && activeShopTabEl.scrollIntoView) activeShopTabEl.scrollIntoView({ inline: 'center', block: 'nearest' });
      }
      const activeTile = document.querySelector('.shelf-tile.selected');
      if (activeTile) activeTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    moveSelection(dir) {
      const total = this.orderedEntries.length;
      if (total <= 1) return;
      const next = navigateShelf2D(this.selIdx, dir, total);
      if (next !== this.selIdx) {
        this.selIdx = next;
        this.reactionTimer = 0;
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      }
    },
    update(dt) {
      this.time += dt;
      if (this.reactionTimer > 0) this.reactionTimer -= dt;

      // Legend Card Kiosk Insertion Animation!
      if (this.kioskAnim) {
        const ka = this.kioskAnim;
        ka.timer += dt;
        const p = ka.timer / ka.duration;
        if (!ka.scanned && p >= 0.42) {
          ka.scanned = true;
          G.Audio.sfx.coin();
          G.Input.vibrate(70, 0.25, 0.4);
        }
        if (!ka.verified && p >= 0.62) {
          ka.verified = true;
          G.Audio.sfx.craftDone();
          G.Input.vibrate(180, 0.5, 0.7);
        }
        if (ka.timer >= ka.duration || (ka.timer > 0.25 && (G.Input.justPressed.confirm || G.Input.justPressed.cancel))) {
          this.finishLegendKioskAnim();
        }
        return;
      }

      // Full-screen Golden Capsule Reveal Show update!
      if (this.goldReveal) {
        const gr = this.goldReveal;
        gr.timer += dt;
        if (gr.flash > 0) gr.flash = Math.max(0, gr.flash - dt * 2.4);
        if (gr.phase === 'spinning') {
          gr.tickAccum += dt;
          const interval = Math.max(0.055, 0.16 - gr.timer * 0.08);
          if (gr.tickAccum >= interval) {
            gr.tickAccum = 0;
            G.Audio.sfx.gachaTick(1.0 + gr.timer * 0.55);
            G.Input.vibrate(40, 0.25, 0.35);
          }
          if (gr.timer >= 1.15 || (gr.timer > 0.3 && G.Input.justPressed.confirm)) {
            this.popGoldReveal();
          }
        } else if (gr.phase === 'revealed') {
          gr.confetti.forEach((cf) => {
            cf.x += cf.vx * dt;
            cf.y += cf.vy * dt;
            cf.vy += 460 * dt;
            cf.rot += 6 * dt;
            cf.life -= dt;
          });
          gr.confetti = gr.confetti.filter((cf) => cf.life > 0);
          if (gr.timer > 0.4) {
            if (G.Input.justPressed.action) {
              this.pullGoldAgain();
            } else if (G.Input.justPressed.confirm || G.Input.justPressed.cancel) {
              this.closeGoldReveal();
            }
          }
        }
        return;
      }

      if (G.Input.justPressed.prevTab) {
        this.switchTab(this.tabIdx - 1);
      } else if (G.Input.justPressed.nextTab) {
        this.switchTab(this.tabIdx + 1);
      } else if (G.Input.menuDir.left) {
        this.moveSelection('left');
      } else if (G.Input.menuDir.right) {
        this.moveSelection('right');
      } else if (G.Input.menuDir.down) {
        this.moveSelection('down');
      } else if (G.Input.menuDir.up) {
        this.moveSelection('up');
      } else if (G.Input.justPressed.confirm) {
        this.buyOrEquip();
      } else if (G.Input.justPressed.cancel) {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'shop' });
      }
    },
    drawGoldRevealShow(ctx) {
      const gr = this.goldReveal;
      const t = this.time;
      const res = gr.res || {};

      // 1. Radiant Full-Screen Golden Celebration Sky!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#92400e');
      bg.addColorStop(0.42, '#f59e0b');
      bg.addColorStop(1, '#fef08a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Spinning golden spotlight sunbeams!
      ctx.save();
      ctx.translate(W / 2, 340);
      ctx.rotate(t * (gr.phase === 'spinning' ? 2.2 : 0.35));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-38, -860);
        ctx.lineTo(38, -860);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Floor spotlight stage
      ctx.fillStyle = 'rgba(255, 253, 240, 0.85)';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(W / 2, 626, 460, 74, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Top Center Purchase Receipt Pill (100% clear you just bought it!)
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 415, 16, 450, 48, 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = '900 18px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🎰 황금 뽑기 완료! (-${gr.spentPrice}원 · 남은 돈 ${G.state.money}원)`, W / 2, 46);
      ctx.restore();

      if (gr.phase === 'spinning') {
        // Giant Shaking Golden Capsule in center!
        const intensity = 6 + gr.timer * 14;
        const sx = (Math.random() - 0.5) * intensity;
        const sy = (Math.random() - 0.5) * intensity;
        const rot = Math.sin(t * 36) * 0.22;
        const grow = 1 + gr.timer * 0.14;

        ctx.save();
        ctx.translate(W / 2 + sx, 345 + sy);
        ctx.rotate(rot);
        ctx.scale(grow, grow);

        // Glowing golden halo
        const halo = ctx.createRadialGradient(0, 0, 30, 0, 0, 150);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        halo.addColorStop(0.55, 'rgba(254, 240, 138, 0.55)');
        halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();

        // Top clear crystal dome
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath(); ctx.arc(0, 0, 96, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Bottom glittering gold half
        const gGrad = ctx.createLinearGradient(0, 0, 0, 96);
        gGrad.addColorStop(0, '#fde047'); gGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = gGrad;
        ctx.beginPath(); ctx.arc(0, 0, 96, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Center golden latch button
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        G.Art.drawStar(ctx, 0, 0, 5, 14, 6, '#facc15', '#92400e');
        ctx.restore();

        // Excited jumping Dalsu watching!
        const hop = Math.abs(Math.sin(t * 11)) * -20;
        G.Art.drawDalsu(ctx, 290, 560 + hop, { time: t, scale: 1.5, facing: 1, expression: 'excited' });

        // Anticipation Banner
        ctx.save();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 410, 505, 460, 62, 31); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#b45309'; ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✨ 황금 캡슐이 열리고 있어요!! ✨', W / 2, 545);
        ctx.restore();
      } else {
        // ---- REVEALED GRAND PRIZE SHOW! ----
        const rawP = Math.min(1, gr.timer * 4.2);
        const popScale = rawP < 1 ? 0.52 + Math.sin(rawP * Math.PI * 0.68) * 0.54 : 1;
        const cards = (res.cards && res.cards.length > 0)
          ? res.cards
          : [{ emoji: res.emoji || '🎁', big: res.title || '황금 선물!', sub: res.desc || '', tag: '✨ 획득 완료!', bg: '#fffbeb', border: '#f59e0b', titleCol: '#b45309', tagBg: '#fef3c7', tagCol: '#92400e' }];

        // Cheering Dalsu on left side celebrating (wearing newly won dress-up if dress-up!)
        const hop = Math.abs(Math.sin(t * 9)) * -18;
        G.Art.drawDalsu(ctx, 182, 540 + hop, { time: t, scale: 1.48, facing: 1, expression: 'cheer' });

        ctx.save();
        ctx.translate(W / 2 + 44, 336);
        ctx.scale(popScale, popScale);

        const panelW = cards.length >= 3 ? 760 : 580;
        ctx.fillStyle = 'rgba(255, 253, 246, 0.98)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6.5;
        G.Art.drawRoundedRect(ctx, -panelW / 2, -194, panelW, 388, 36);
        ctx.fill(); ctx.stroke();

        // Huge Glowing Grade Ribbon!
        const ribGrad = ctx.createLinearGradient(0, -230, 0, -162);
        ribGrad.addColorStop(0, '#fde047');
        ribGrad.addColorStop(1, '#f59e0b');
        ctx.fillStyle = ribGrad;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, -210, -228, 420, 66, 33);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.font = '900 32px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(res.grade || '👑 황금 대박!!', 0, -184);

        // Big Visual Icon Cards!
        const gap = 18;
        const cardW = cards.length === 1 ? 420 : cards.length === 2 ? 256 : 222;
        const totalW = cards.length * cardW + (cards.length - 1) * gap;
        const startX = -totalW / 2;

        cards.forEach((card, idx) => {
          const cx = startX + idx * (cardW + gap);
          const midX = cx + cardW / 2;
          const bob = Math.sin(t * 5 + idx * 1.4) * 5;

          ctx.fillStyle = card.bg || '#fffbeb';
          ctx.strokeStyle = card.border || '#f59e0b';
          ctx.lineWidth = 4.5;
          G.Art.drawRoundedRect(ctx, cx, -138, cardW, 256, 26);
          ctx.fill(); ctx.stroke();

          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath(); ctx.arc(midX, -58 + bob, 50, 0, Math.PI * 2); ctx.fill();

          ctx.font = '72px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(card.emoji, midX, -56 + bob);
          ctx.textBaseline = 'alphabetic';

          ctx.fillStyle = card.titleCol || '#b45309';
          ctx.font = '900 26px "Malgun Gothic", sans-serif';
          ctx.fillText(card.big, midX, 34);

          ctx.fillStyle = '#1e293b';
          ctx.font = '900 17px "Malgun Gothic", sans-serif';
          const subTxt = String(card.sub || '');
          ctx.fillText(subTxt.length > 14 ? `${subTxt.slice(0, 13)}…` : subTxt, midX, 64);

          ctx.fillStyle = card.tagBg || '#fef3c7';
          G.Art.drawRoundedRect(ctx, cx + 16, 78, cardW - 32, 30, 15);
          ctx.fill();
          ctx.fillStyle = card.tagCol || '#92400e';
          ctx.font = '900 14px "Malgun Gothic", sans-serif';
          ctx.fillText(card.tag || '✨ 획득 완료!', midX, 98);
        });

        // Friendly 1-line bottom summary inside frame
        ctx.fillStyle = '#475569';
        ctx.font = '900 15.5px "Malgun Gothic", sans-serif';
        ctx.fillText(res.desc || '황금 캡슐 보상을 가방에 쏙 넣었어요!', 0, 154);

        ctx.restore();

        // Big Chunky Bottom Action Buttons!
        for (const b of this.getGoldRevealButtons()) {
          ctx.save();
          ctx.fillStyle = b.bg;
          ctx.strokeStyle = b.border;
          ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, b.x, b.y, b.w, b.h, 29);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = b.color;
          ctx.font = '900 19px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(b.label, b.x + b.w / 2, b.y + 36);
          ctx.restore();
        }
      }

      // Golden Confetti burst!
      for (const cf of gr.confetti) {
        ctx.save();
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        ctx.fillStyle = cf.color;
        ctx.fillRect(-cf.size / 2, -cf.size / 2, cf.size, cf.size * 0.65);
        ctx.restore();
      }

      // Bright camera/burst flash on pop!
      if (gr.flash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${gr.flash * 0.85})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    },
    draw(ctx) {
      if (this.kioskAnim) {
        const p = Math.min(1, this.kioskAnim.timer / this.kioskAnim.duration);
        G.WorldArt.drawLegendKioskAnim(ctx, G.state, p, this.time, '👑 상점 레전드 VIP 키오스크');
        return;
      }
      if (this.goldReveal) {
        this.drawGoldRevealShow(ctx);
        return;
      }
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fce7f3');
      g.addColorStop(1, '#fef9c3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (this.previewCtx) {
        const pctx = this.previewCtx;
        const tabs = getShopTabs();
        const tabId = (tabs[this.tabIdx] || tabs[0]).id;
        const entry = this.getSelectedEntry();
        const item = entry ? entry.item : null;

        // Live Animated Cave Shooting / Healing Demo when previewing Gear (Star Gun, Bow, Arrows, Medkit)!
        if (tabId === 'gear' && item) {
          G.Art.drawGearCaveDemo(pctx, item.id, this.time, G.state);
          return;
        }
        // Live Animated Super Professor Evolution Demo when previewing Books (Lv.1 ~ Lv.5)!
        if (tabId === 'books' && item) {
          G.Art.drawBookSuperDemo(pctx, item.level, this.time, G.state);
          return;
        }
        // Sparkling Golden Capsule Gacha Machine Preview!
        if (tabId === 'gold_gacha') {
          pctx.clearRect(0, 0, pctx.canvas.width, pctx.canvas.height);
          const bg = pctx.createLinearGradient(0, 0, 0, 210);
          bg.addColorStop(0, '#fef08a'); bg.addColorStop(1, '#fde68a');
          pctx.fillStyle = bg; pctx.fillRect(0, 0, 260, 210);
          pctx.fillStyle = '#f59e0b'; pctx.strokeStyle = '#334155'; pctx.lineWidth = 4;
          G.Art.drawRoundedRect(pctx, 72, 26, 116, 158, 22); pctx.fill(); pctx.stroke();
          pctx.fillStyle = '#e0f2fe'; G.Art.drawRoundedRect(pctx, 84, 38, 92, 74, 14); pctx.fill(); pctx.stroke();
          [[-20, 88, '#fb7185'], [0, 84, '#facc15'], [22, 90, '#38bdf8'], [-8, 64, '#c084fc'], [14, 66, '#34d399']].forEach(([dx, cy, col], i) => {
            const bob = Math.sin(this.time * 5 + i) * 3;
            pctx.fillStyle = col; pctx.lineWidth = 2.5;
            pctx.beginPath(); pctx.arc(130 + dx, cy + bob, 13, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
          });
          pctx.fillStyle = '#fef08a'; pctx.lineWidth = 3;
          pctx.beginPath(); pctx.arc(130, 144, 18, 0, Math.PI * 2); pctx.fill(); pctx.stroke();
          G.Art.drawStar(pctx, 42, 48 + Math.sin(this.time * 5) * 5, 5, 13, 6, '#ffffff', '#d97706');
          G.Art.drawStar(pctx, 218, 66 + Math.cos(this.time * 5) * 5, 5, 12, 5, '#fde047', '#b45309');
          return;
        }

        pctx.clearRect(0, 0, pctx.canvas.width, pctx.canvas.height);
        const previewOpts = {
          time: this.time,
          scale: tabId === 'pets' ? 1.24 : 1.44,
          facing: 1,
          expression: this.reactionTimer > 0 ? this.reactionExpr : 'happy',
          showWeapon: false
        };
        if (item) {
          if (tabId === 'outfits') previewOpts.outfit = item.id;
          else if (tabId === 'wings') previewOpts.wings = item.id;
          else if (tabId === 'accessories') {
            previewOpts.accessory = item.id;
            if (item.id === 'phone' && this.reactionTimer <= 0) previewOpts.expression = 'phone';
          } else if (tabId === 'craft') {
            if (item.slot === 'outfits') previewOpts.outfit = item.itemId;
            else if (item.slot === 'wings') previewOpts.wings = item.itemId;
            else if (item.slot === 'accessories') previewOpts.accessory = item.itemId;
          } else if (tabId === 'legend') {
            if (item.kind === 'recipe' && G.HomeArt && G.HomeArt.drawDish) {
              const bg = pctx.createLinearGradient(0, 0, 0, 210);
              bg.addColorStop(0, '#fdf2f8'); bg.addColorStop(1, '#fef9c3');
              pctx.fillStyle = bg; pctx.fillRect(0, 0, 260, 210);
              G.HomeArt.drawDish(pctx, item.itemId, 130, 146, 1.32, this.time);
              return;
            }
            if (item.kind === 'ingredient_pack') {
              const bg = pctx.createLinearGradient(0, 0, 0, 210);
              bg.addColorStop(0, '#312e81'); bg.addColorStop(1, '#7c3aed');
              pctx.fillStyle = bg; pctx.fillRect(0, 0, 260, 210);
              [-54, 0, 54].forEach((dx, idx) => {
                const by = 116 + Math.sin(this.time * 4 + idx) * 6;
                pctx.fillStyle = '#fef08a'; pctx.strokeStyle = '#b45309'; pctx.lineWidth = 3.5;
                G.Art.drawRoundedRect(pctx, 130 + dx - 22, by - 28, 44, 56, 12); pctx.fill(); pctx.stroke();
                G.Art.drawStar(pctx, 130 + dx, by, 5, 13, 6, '#ffffff', '#f59e0b');
              });
              return;
            }
            if (item.kind === 'outfit') previewOpts.outfit = item.itemId;
            else if (item.kind === 'wings') previewOpts.wings = item.itemId;
            else if (item.kind === 'accessory') previewOpts.accessory = item.itemId;
            else if (item.kind === 'pet') previewOpts.scale = 1.24;
          }
        }
        const showPetSide = (tabId === 'pets' && (this.petSubTab === 'dress' || (item && item.id !== 'none')))
          || (tabId === 'legend' && item && item.kind === 'pet');
        G.Art.drawDalsu(pctx, showPetSide ? 92 : pctx.canvas.width / 2, 186, previewOpts);
        if (showPetSide && G.HomeArt && G.HomeArt.drawPet) {
          const petDrawId = tabId === 'legend'
            ? item.itemId
            : this.petSubTab === 'dress'
              ? ((G.state.pet && G.state.pet !== 'none') ? G.state.pet : 'cloud_pup')
              : item.id;
          const petAccId = (tabId === 'pets' && this.petSubTab === 'dress' && item)
            ? item.id
            : (G.state.petAccessory || 'none');
          G.HomeArt.drawPet(pctx, petDrawId, 188, 186, { time: this.time, scale: 1.35, facing: -1, happy: true, petAccessory: petAccId });
        }
      }
    }
  };

  /* =====================================================================
   * 5. WARDROBE / DRESS-UP ROOM (꾸미기 거울 — 2D 상하좌우 + 미니 일러스트!)
   * ===================================================================== */
  const WARDROBE_TABS = [
    { id: 'outfits', label: '👗 내 옷장' },
    { id: 'wings', label: '🪽 내 날개' },
    { id: 'accessories', label: '📱 내 악세서리' },
    { id: 'pets', label: '🐾 내 펫' },
    { id: 'pet_acc', label: '🎀 펫 꾸미기' },
    { id: 'weapons', label: '🔫 내 무기' }
  ];

  const WardrobeScene = {
    time: 0,
    tabIdx: 0,
    selIdx: 0,
    poseIdx: 0,
    poses: [
      { expr: 'happy', line: '윙크 달수! 어때요? >ω•' },
      { expr: 'phone', line: '찰칵! 셀카 타임! 📱♡' },
      { expr: 'aha', line: '아하!! 똑똑한 박사님 포즈! 💡' },
      { expr: 'cheer', line: '만세!! 오늘 코디 최고! ✨' }
    ],
    previewCtx: null,
    enter() {
      this.time = 0;
      const tabs = getShopTabs();
      const outfitIdx = tabs.findIndex((tb) => tb.id === 'outfits');
      this.tabIdx = outfitIdx >= 0 ? outfitIdx : 0;
      this.selIdx = 0;
      this.poseIdx = 0;
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '탭 전환 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '갈아입기 (Enter/터치)' },
        { badge: '□', cls: 'ds-sq', label: '포즈 바꾸기 (X)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },
    getOwnedItems() {
      const id = WARDROBE_TABS[this.tabIdx].id;
      const s = G.state;
      if (id === 'outfits') return G.Data.OUTFITS.filter((o) => s.ownedOutfits.includes(o.id));
      if (id === 'wings') return G.Data.WINGS.filter((w) => s.ownedWings.includes(w.id));
      if (id === 'accessories') return G.Data.ACCESSORIES.filter((a) => s.ownedAccessories.includes(a.id));
      if (id === 'pets') {
        const ownedPets = Array.isArray(s.ownedPets) ? s.ownedPets : ['none'];
        return G.Data.PETS.filter((p) => ownedPets.includes(p.id));
      }
      if (id === 'pet_acc') {
        const ownedAcc = Array.isArray(s.ownedPetAccessories) ? s.ownedPetAccessories : ['none'];
        return G.Data.PET_ACCESSORIES.filter((a) => ownedAcc.includes(a.id));
      }
      const list = [
        { id: 'weapon_none', name: '무기 내려놓기', emoji: '🙌', desc: '맨손으로 동굴 탐험!' }
      ];
      if (s.starAmmo > 0) {
        list.push({ id: 'star_gun', name: `별빛 물총 (${s.starAmmo}발)`, emoji: '🔫', desc: `남은 별탄 ${s.starAmmo}발! 동굴·스키에서 □ 버튼으로 발사!` });
      }
      if (s.arrows > 0) {
        list.push({ id: 'bow', name: `하트 활 (${s.arrows}발)`, emoji: '🏹', desc: `남은 하트 화살 ${s.arrows}발! 동굴·스키에서 □ 버튼으로 발사!` });
      }
      return list;
    },
    applySelected() {
      const tabId = WARDROBE_TABS[this.tabIdx].id;
      const items = this.getOwnedItems();
      const item = items[this.selIdx];
      if (!item) return;
      const s = G.state;
      if (tabId === 'outfits') s.outfit = item.id;
      else if (tabId === 'wings') s.wings = item.id;
      else if (tabId === 'accessories') s.accessory = item.id;
      else if (tabId === 'pets') s.pet = item.id;
      else if (tabId === 'pet_acc') s.petAccessory = item.id;
      else if (tabId === 'weapons') {
        if (item.id === 'toggle_smart') s.showSmartGear = !s.showSmartGear;
        else if (item.id === 'weapon_none') s.weapon = 'none';
        else s.weapon = item.id;
      }
      G.Data.saveState(s);
      G.UI.updateHUD();
      G.Audio.sfx.uiOk();
      this.renderOverlay();
    },
    nextPose() {
      this.poseIdx = (this.poseIdx + 1) % this.poses.length;
      const p = this.poses[this.poseIdx];
      if (p.expr === 'phone') G.Audio.sfx.camera();
      else if (p.expr === 'aha') G.Audio.sfx.bookAha();
      else G.Audio.sfx.jump();
      const cap = document.getElementById('wardrobe-caption');
      if (cap) cap.textContent = p.line;
    },
    renderOverlay() {
      const tabId = WARDROBE_TABS[this.tabIdx].id;
      const items = this.getOwnedItems();
      if (this.selIdx >= items.length) this.selIdx = 0;
      const s = G.state;
      const selItem = items[this.selIdx];

      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">✨ 달수의 꾸미기 거울</div>
            <div class="ui-tabs">
              ${WARDROBE_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="wardrobe-close" type="button">○ 나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview">
              <div class="preview-stage-title">✨ 달수 거울 ✨</div>
              <canvas id="wardrobe-preview-canvas" class="preview-canvas-dalsu" width="260" height="210"></canvas>
              <div class="preview-meta-col">
                <div class="preview-detail-box">
                  <div class="preview-item-title">${selItem ? `${selItem.emoji} ${selItem.name}` : ''}</div>
                  <div id="wardrobe-caption" class="preview-item-desc">${this.poses[this.poseIdx].line}</div>
                </div>
              </div>
              <button id="btn-pose" class="shop-cta-btn cta-buy" type="button">📸 포즈 바꾸기 (□)</button>
            </div>
            <div class="shelf-scroll">
              <div class="shelf-section">
                <div class="shelf-section-head head-owned">
                  <span>✨ 내가 보유한 아이템</span>
                  <span class="shelf-sub-count">${items.length}개</span>
                </div>
                <div class="shelf-grid">
                  ${items.map((item, i) => {
                    let eq = false;
                    if (tabId === 'outfits') eq = s.outfit === item.id;
                    else if (tabId === 'wings') eq = s.wings === item.id;
                    else if (tabId === 'accessories') eq = s.accessory === item.id;
                    else if (tabId === 'pets') eq = (s.pet || 'none') === item.id;
                    else if (tabId === 'pet_acc') eq = (s.petAccessory || 'none') === item.id;
                    else if (item.id === 'weapon_none') eq = s.weapon === 'none';
                    else if (item.id === 'toggle_smart') eq = s.showSmartGear;
                    else eq = s.weapon === item.id;
                    return `
                      <button class="shelf-tile ${i === this.selIdx ? 'selected' : ''} ${eq ? 'state-equipped' : 'state-owned'}" data-nav-idx="${i}" type="button">
                        <div class="tile-top-row">
                          <span class="tile-tag ${eq ? 'tag-equipped' : 'tag-owned'}">${eq ? '★ 착용 중' : '✓ 보유'}</span>
                        </div>
                        <canvas class="tile-thumb" id="wardrobe-thumb-${i}" width="160" height="120"></canvas>
                        <div class="tile-name">${item.name}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      const cv = document.getElementById('wardrobe-preview-canvas');
      this.previewCtx = cv ? cv.getContext('2d') : null;

      const thumbTab = tabId === 'weapons' ? 'gear' : tabId;
      items.forEach((item, i) => {
        const tcv = document.getElementById(`wardrobe-thumb-${i}`);
        if (!tcv) return;
        if ((tabId === 'pets' || tabId === 'pet_acc') && G.HomeArt && G.HomeArt.drawInteriorThumb) {
          G.HomeArt.drawInteriorThumb(tcv.getContext('2d'), tabId, item, this.time);
        } else {
          G.Art.drawShopThumb(tcv.getContext('2d'), thumbTab, item, this.time);
        }
      });

      document.getElementById('wardrobe-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('home', { fromWardrobe: true });
      };
      document.getElementById('btn-pose').onclick = () => this.nextPose();
      document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
        btn.onclick = () => {
          this.tabIdx = Number(btn.dataset.tab);
          this.selIdx = 0;
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        };
      });
      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((card) => {
        card.onclick = () => {
          this.selIdx = Number(card.dataset.navIdx);
          this.applySelected();
        };
      });
      const activeWTab = document.querySelector('.ui-tab.active');
      if (activeWTab && activeWTab.scrollIntoView) activeWTab.scrollIntoView({ inline: 'center', block: 'nearest' });
      const activeTile = document.querySelector('.shelf-tile.selected');
      if (activeTile) activeTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
    moveSelection(dir) {
      const items = this.getOwnedItems();
      if (items.length <= 1) return;
      const next = navigateShelf2D(this.selIdx, dir, items.length);
      if (next !== this.selIdx) {
        this.selIdx = next;
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      }
    },
    update(dt) {
      this.time += dt;
      if (G.Input.justPressed.prevTab) {
        this.tabIdx = (this.tabIdx - 1 + WARDROBE_TABS.length) % WARDROBE_TABS.length;
        this.selIdx = 0;
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      } else if (G.Input.justPressed.nextTab) {
        this.tabIdx = (this.tabIdx + 1) % WARDROBE_TABS.length;
        this.selIdx = 0;
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      } else if (G.Input.menuDir.left) {
        this.moveSelection('left');
      } else if (G.Input.menuDir.right) {
        this.moveSelection('right');
      } else if (G.Input.menuDir.down) {
        this.moveSelection('down');
      } else if (G.Input.menuDir.up) {
        this.moveSelection('up');
      } else if (G.Input.justPressed.confirm) {
        this.applySelected();
      } else if (G.Input.justPressed.action) {
        this.nextPose();
      } else if (G.Input.justPressed.cancel || G.Input.justPressed.special) {
        G.Audio.sfx.uiBack();
        G.switchScene('home', { fromWardrobe: true });
      }
    },
    draw(ctx) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#e0e7ff');
      g.addColorStop(1, '#fce7f3');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (this.previewCtx) {
        const pctx = this.previewCtx;
        pctx.clearRect(0, 0, pctx.canvas.width, pctx.canvas.height);
        const curExpr = this.poses[this.poseIdx].expr;
        const isSuperPose = curExpr === 'aha';
        const curTabId = WARDROBE_TABS[this.tabIdx] ? WARDROBE_TABS[this.tabIdx].id : 'outfits';
        const hasPet = G.state.pet && G.state.pet !== 'none';
        const showPetInMirror = hasPet || curTabId === 'pets' || curTabId === 'pet_acc';
        G.Art.drawDalsu(pctx, showPetInMirror ? 94 : pctx.canvas.width / 2, 186, {
          time: this.time,
          scale: showPetInMirror ? 1.24 : 1.48,
          facing: 1,
          expression: curExpr,
          superMode: isSuperPose && G.state.smartLevel > 0,
          superLevel: Math.max(1, G.state.smartLevel),
          forceSmartGear: isSuperPose,
          showWeapon: !isSuperPose && G.state.weapon !== 'none'
        });
        if (showPetInMirror && G.HomeArt && G.HomeArt.drawPet) {
          const drawPetId = hasPet ? G.state.pet : 'cloud_pup';
          G.HomeArt.drawPet(pctx, drawPetId, 188, 186, {
            time: this.time,
            scale: 1.32,
            facing: -1,
            happy: true,
            petAccessory: G.state.petAccessory || 'none'
          });
        }
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.title = TitleScene;
  G.Scenes.village = VillageScene;
  G.Scenes.hospital = HospitalScene;
  G.Scenes.shop = ShopScene;
  G.Scenes.wardrobe = WardrobeScene;
})(window.DalsuGame);
