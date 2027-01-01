window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  /* =====================================================================
   * 1. 4-WORLD / 8-STAGE TREASURE HUNT FIELD MAP (보물찾기 월드맵)
   * ===================================================================== */
  const TREASURE_NODE = {
    index: 8,
    id: 'treasure',
    world: 5,
    name: '💎 전설의 보물섬 (최종 엔딩)',
    desc: '8개 스테이지를 모두 돌파했어요! 전설의 보물 상자와 감동 엔딩을 다시 볼 수 있어요!',
    mapX: 1178,
    mapY: 400
  };

  const WorldMapScene = {
    time: 0,
    selIdx: 0,
    dalsuX: 135,
    dalsuY: 445,

    enter(opts = {}) {
      this.time = 0;
      const adv = G.state.adventure;
      if (opts.focusIndex !== undefined) {
        this.selIdx = Math.max(0, Math.min(8, opts.focusIndex));
      } else if (adv.clearedStages.includes('4-2')) {
        this.selIdx = 8;
      } else {
        this.selIdx = Math.max(0, Math.min(7, adv.highestUnlocked));
      }
      const node = this.getNode(this.selIdx);
      this.dalsuX = node.mapX;
      this.dalsuY = node.mapY;

      G.UI.hideOverlay();
      G.Audio.playBgm('village');
      G.UI.setHints([
        { badge: '◀▶', cls: 'ds-dpad', label: '스테이지 선택 (한 칸씩 이동)' },
        { badge: '✕', cls: 'ds-x', label: '모험 출발! (Enter/터치)' },
        { badge: '○', cls: 'ds-o', label: '마을로 돌아가기 (Esc)' }
      ]);
    },

    getAllNodes() {
      return G.Data.STAGES.concat([TREASURE_NODE]);
    },

    getNode(idx) {
      return this.getAllNodes()[idx] || G.Data.STAGES[0];
    },

    isUnlocked(idx) {
      const adv = G.state.adventure;
      if (idx === 8) return adv.clearedStages.includes('4-2');
      return idx <= adv.highestUnlocked;
    },

    isCleared(idx) {
      const adv = G.state.adventure;
      if (idx === 8) return !!adv.endingSeen;
      const st = G.Data.STAGES[idx];
      return st ? adv.clearedStages.includes(st.id) : false;
    },

    launchSelected() {
      if (!this.isUnlocked(this.selIdx)) {
        G.Audio.sfx.error();
        G.UI.toast('🔒 앞 스테이지를 먼저 클리어해야 한 칸씩 전진할 수 있어요!');
        return;
      }
      G.Audio.sfx.uiOk();
      if (this.selIdx === 8) {
        G.switchScene('ending', { replay: true });
        return;
      }
      const stage = G.Data.STAGES[this.selIdx];
      // Random cozy world-themed camping event when heading into a stage!
      if (G.Scenes.camping && G.Scenes.camping.shouldTriggerRandomCamping(stage)) {
        G.switchScene('camping', { stage });
        return;
      }
      if (stage.mode === 'walk') {
        G.switchScene('cave', { stage });
      } else if (stage.mode === 'car') {
        G.switchScene('ride', { stage });
      } else if (stage.mode === 'ski') {
        G.switchScene('ski', { stage });
      } else if (stage.mode === 'boat') {
        G.switchScene('boat', { stage });
      } else {
        G.switchScene('ride', { stage });
      }
    },

    onCanvasClick(cx, cy) {
      // Bottom action buttons
      if (cy >= 618 && cy <= 682) {
        if (cx >= 795 && cx <= 1035) {
          this.launchSelected();
          return;
        }
        if (cx >= 1050 && cx <= 1245) {
          G.Audio.sfx.uiBack();
          G.switchScene('village', { spawnAt: 'cave' });
          return;
        }
      }
      // Click directly on any map node!
      const nodes = this.getAllNodes();
      for (const nd of nodes) {
        if (Math.hypot(cx - nd.mapX, cy - nd.mapY) < 48) {
          if (this.selIdx === nd.index) {
            this.launchSelected();
          } else {
            this.selIdx = nd.index;
            G.Audio.sfx.uiMove();
          }
          return;
        }
      }
    },

    update(dt) {
      this.time += dt;
      const nodes = this.getAllNodes();
      if (G.Input.menuDir.left) {
        this.selIdx = Math.max(0, this.selIdx - 1);
        G.Audio.sfx.uiMove();
      } else if (G.Input.menuDir.right) {
        this.selIdx = Math.min(nodes.length - 1, this.selIdx + 1);
        G.Audio.sfx.uiMove();
      } else if (G.Input.justPressed.confirm) {
        this.launchSelected();
      } else if (G.Input.justPressed.cancel) {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'cave' });
      }

      const target = this.getNode(this.selIdx);
      this.dalsuX += (target.mapX - this.dalsuX) * Math.min(1, dt * 11);
      this.dalsuY += (target.mapY - this.dalsuY) * Math.min(1, dt * 11);
    },

    draw(ctx) {
      const t = this.time;
      const adv = G.state.adventure;

      // ---- 4-WORLD PANORAMIC ILLUSTRATED TREASURE MAP ----
      // Sky gradient across top
      const sky = ctx.createLinearGradient(0, 0, W, 0);
      sky.addColorStop(0, '#312e81');    // World 1 Cave twilight
      sky.addColorStop(0.28, '#38bdf8'); // World 2 Sunny Mountain
      sky.addColorStop(0.58, '#7dd3fc'); // World 3 Ice Kingdom
      sky.addColorStop(1, '#0284c7');    // World 4 Sparkling Ocean
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 240);

      // Region 1: Cave Hills (0..320)
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 200, 330, 520);
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.ellipse(155, 235, 190, 90, 0, Math.PI, 0); ctx.fill();
      G.Art.drawCaveEntrance(ctx, 130, 230, t, 0.56);

      // Region 2: Lush Green Mountains (320..600)
      ctx.fillStyle = '#86efac';
      ctx.fillRect(320, 200, 285, 520);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.moveTo(310, 270); ctx.lineTo(425, 120); ctx.lineTo(540, 270);
      ctx.moveTo(435, 270); ctx.lineTo(540, 145); ctx.lineTo(630, 270);
      ctx.closePath(); ctx.fill();

      // Region 3: Sparkling Ice Kingdom (600..875)
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(600, 200, 280, 520);
      // Shimmering Ice Palace Spires!
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      [[685, 195, 26, 75], [735, 165, 36, 105], [785, 195, 26, 75]].forEach(([ix, iy, iw, ih]) => {
        ctx.fillRect(ix - iw / 2, iy, iw, ih);
        ctx.strokeRect(ix - iw / 2, iy, iw, ih);
        ctx.beginPath(); ctx.moveTo(ix - iw / 2 - 4, iy); ctx.lineTo(ix, iy - 34); ctx.lineTo(ix + iw / 2 + 4, iy); ctx.closePath();
        ctx.fillStyle = '#38bdf8'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#bae6fd';
      });

      // Region 4: Sparkling Ocean & Sandy Treasure Island (875..1280)
      const sea = ctx.createLinearGradient(875, 200, 1280, 720);
      sea.addColorStop(0, '#38bdf8');
      sea.addColorStop(1, '#0369a1');
      ctx.fillStyle = sea;
      ctx.fillRect(875, 200, 405, 520);
      // Gentle wave sparkles
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const wy = 260 + i * 52;
        const wx = 910 + ((i * 53 + Math.sin(t * 2 + i) * 14) % 210);
        ctx.beginPath(); ctx.arc(wx, wy, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
      // Golden Sandy Treasure Island!
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(1178, 418, 92, 62, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cute Palm Tree on Treasure Island
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(1224, 386); ctx.quadraticCurveTo(1234, 336, 1218, 304); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      [-0.8, -0.2, 0.4, 1.0].forEach((a) => {
        ctx.beginPath(); ctx.ellipse(1218 + Math.cos(a) * 18, 304 + Math.sin(a) * 8, 22, 8, a, 0, Math.PI * 2); ctx.fill();
      });
      // Mini Gleaming Treasure Chest on Treasure Island!
      G.WorldArt.drawTreasureChest(ctx, 1178, 388, adv.clearedStages.includes('4-2') ? 0.7 : 0, t, 0.42);

      // World Theme Labels across top of each region!
      const labels = [
        { x: 165, text: '1. ⛰️ 동굴 (걷기)', bg: '#e0e7ff', col: '#3730a3' },
        { x: 460, text: '2. 🏔️ 산 (🚗 자동차)', bg: '#dcfce7', col: '#166534' },
        { x: 740, text: '3. ❄️ 얼음왕국 (⛷️ 스키)', bg: '#e0f2fe', col: '#075985' },
        { x: 1065, text: '4. 🌊 바다 (⛵ 배 → 💎)', bg: '#fef3c7', col: '#92400e' }
      ];
      labels.forEach((lb) => {
        ctx.save();
        ctx.fillStyle = lb.bg;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        G.Art.drawRoundedRect(ctx, lb.x - 108, 102, 216, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = lb.col;
        ctx.font = '900 15px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lb.text, lb.x, 126);
        ctx.restore();
      });

      // ---- WINDING STEPPING-STONE TRAIL CONNECTING ALL 8 STAGES -> TREASURE ISLAND ----
      const nodes = this.getAllNodes();
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const lit = this.isCleared(i);
        ctx.save();
        ctx.strokeStyle = lit ? '#facc15' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = lit ? 9 : 6;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(a.mapX, a.mapY);
        ctx.lineTo(b.mapX, b.mapY);
        ctx.stroke();
        ctx.restore();
      }

      // ---- DRAW ALL 9 NODES (8 STAGES + TREASURE ISLAND) ----
      nodes.forEach((nd) => {
        const unlocked = this.isUnlocked(nd.index);
        const cleared = this.isCleared(nd.index);
        const selected = this.selIdx === nd.index;
        const pulse = selected ? (1 + Math.sin(t * 7) * 0.08) : 1;

        ctx.save();
        ctx.translate(nd.mapX, nd.mapY);
        ctx.scale(pulse, pulse);

        if (selected) {
          ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
          ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
        }

        ctx.fillStyle = cleared ? '#fde047' : unlocked ? '#ffffff' : '#cbd5e1';
        ctx.strokeStyle = selected ? '#ec4899' : cleared ? '#b45309' : '#334155';
        ctx.lineWidth = selected ? 5.5 : 4;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (!unlocked) {
          ctx.font = '24px sans-serif';
          ctx.fillText('🔒', 0, 2);
        } else if (nd.index === 8) {
          ctx.font = '26px sans-serif';
          ctx.fillText('💎', 0, 2);
        } else {
          ctx.fillStyle = cleared ? '#78350f' : '#1e293b';
          ctx.font = '900 18px "Malgun Gothic", sans-serif';
          ctx.fillText(nd.id, 0, 2);
        }

        // Gold Star crown above cleared stages!
        if (cleared) {
          G.Art.drawStar(ctx, 22, -22, 5, 12, 5, '#facc15', '#b45309');
        }
        ctx.restore();
      });

      // ---- HOPPING MINI DALSU ON SELECTED STAGE NODE! ----
      const hop = Math.abs(Math.sin(t * 6)) * -9;
      G.Art.drawDalsu(ctx, this.dalsuX, this.dalsuY - 12 + hop, {
        time: t, scale: 0.92, facing: 1, expression: 'excited'
      });

      // ---- TOP-CENTER OVERALL TREASURE HUNT PROGRESS BAR ----
      const clearedCnt = adv.clearedStages.length;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 415, 14, 450, 48, 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, 430, 24, 240, 28, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      G.Art.drawRoundedRect(ctx, 433, 27, Math.max(12, 234 * (clearedCnt / 8)), 22, 11);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 16px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`🗺️ 보물찾기 ${clearedCnt} / 8 완료!`, 682, 44);
      ctx.restore();

      // ---- BOTTOM SELECTED STAGE INFO & ACTION BAR ----
      const selNode = this.getNode(this.selIdx);
      const selUnlocked = this.isUnlocked(this.selIdx);
      const selCleared = this.isCleared(this.selIdx);
      const worldObj = G.Data.WORLDS.find((w) => w.id === selNode.world);

      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 36, 560, 1208, 136, 24);
      ctx.fill(); ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#be185d';
      ctx.font = '900 26px "Malgun Gothic", sans-serif';
      const titleLine = worldObj
        ? `${worldObj.emoji} ${selNode.name}  [${worldObj.vehicleEmoji} ${worldObj.vehicleName}]`
        : selNode.name;
      ctx.fillText(titleLine, 68, 608);

      ctx.fillStyle = '#334155';
      ctx.font = '800 18px "Malgun Gothic", sans-serif';
      const statusTxt = !selUnlocked
        ? '🔒 앞 스테이지를 먼저 깨고 한 칸씩 전진해 보세요!'
        : selCleared
          ? `★ 클리어 완료! — ${selNode.desc}`
          : selNode.desc;
      ctx.fillText(statusTxt, 68, 648);

      // Launch Button
      ctx.fillStyle = selUnlocked ? '#fb7185' : '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 800, 618, 235, 58, 29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = selUnlocked ? '#ffffff' : '#64748b';
      ctx.font = '900 21px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(selNode.index === 8 ? '💎 엔딩 보기 (✕)' : '▶ 출발하기! (✕)', 917, 654);

      // Back to Village Button
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, 1052, 618, 172, 58, 29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 19px "Malgun Gothic", sans-serif';
      ctx.fillText('🏡 마을로 (○)', 1138, 654);
      ctx.restore();
    }
  };

  /* =====================================================================
   * 2. FINAL TREASURE & HAPPY FAMILY HUG ENDING SCENE (보물 상자 · 편지 · 엄마아빠 포옹!)
   * ===================================================================== */
  const EndingScene = {
    time: 0,
    act: 0, // 0: closed chest, 1: chest opens (pearls & jewels + letter rises), 2: reading letter, 3: Mom & Dad hug finale!
    actTimer: 0,
    isReplay: false,
    confetti: [],

    enter(opts = {}) {
      this.time = 0;
      this.act = 0;
      this.actTimer = 0;
      this.isReplay = !!opts.replay;
      this.confetti = [];
      G.UI.hideOverlay();
      G.Audio.playBgm('ending');
      G.UI.setHints([
        { badge: '✕', cls: 'ds-x', label: '보물 상자 열기 / 다음 (Enter/터치)' }
      ]);

      // First-time completion reward (+500원 + cooking ingredients & recipe!)
      if (!G.state.adventure.endingSeen) {
        G.state.adventure.endingSeen = true;
        G.state.money += 500;
        G.Data.rollCookingGachaBonus(G.state);
        G.Data.saveState(G.state, { manual: true });
        G.UI.updateHUD();
      }
    },

    spawnCelebration(count = 45) {
      const cols = ['#facc15', '#fb7185', '#38bdf8', '#34d399', '#f472b6', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 280;
        this.confetti.push({
          x: 640 + (Math.random() - 0.5) * 140,
          y: 380 + (Math.random() - 0.5) * 60,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 160,
          color: cols[i % cols.length],
          kind: i % 3 === 0 ? 'heart' : 'star',
          life: 2.5 + Math.random() * 1.5
        });
      }
    },

    advanceAct() {
      if (this.act === 0) {
        this.act = 1;
        this.actTimer = 0;
        G.Audio.sfx.endingFanfare();
        G.Input.vibrate(320, 0.5, 0.7);
        this.spawnCelebration(55);
      } else if (this.act === 1 && this.actTimer > 0.6) {
        this.act = 2;
        this.actTimer = 0;
        G.Audio.sfx.peach();
      } else if (this.act === 2 && this.actTimer > 0.8) {
        this.act = 3;
        this.actTimer = 0;
        G.Audio.sfx.endingFanfare();
        G.Input.vibrate(260, 0.4, 0.5);
        this.spawnCelebration(70);
        G.UI.setHints([
          { badge: '✕', cls: 'ds-x', label: '마을로 돌아가서 계속 놀기! (Enter/터치)' }
        ]);
      } else if (this.act === 3 && this.actTimer > 1.2) {
        G.Audio.sfx.uiOk();
        G.switchScene('village', { spawnAt: 'home' });
      }
    },

    onCanvasClick() {
      this.advanceAct();
    },

    update(dt) {
      this.time += dt;
      this.actTimer += dt;

      this.confetti.forEach((c) => {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 260 * dt;
        c.life -= dt;
      });
      this.confetti = this.confetti.filter((c) => c.life > 0);

      // Gentle auto-advance from Act 1 (chest open) to Act 2 (letter) after 2.8s
      if (this.act === 1 && this.actTimer >= 2.9) {
        this.act = 2;
        this.actTimer = 0;
        G.Audio.sfx.peach();
      }

      if (G.Input.justPressed.confirm || G.Input.justPressed.action) {
        this.advanceAct();
      }
    },

    draw(ctx) {
      const t = this.time;
      // Warm glowing golden sunset over Treasure Island Beach!
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#f472b6');
      sky.addColorStop(0.42, '#fdba74');
      sky.addColorStop(0.66, '#fef08a');
      sky.addColorStop(0.68, '#38bdf8');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Glowing sunset sun on horizon
      ctx.fillStyle = 'rgba(255, 251, 235, 0.88)';
      ctx.beginPath(); ctx.arc(640, 465, 115, Math.PI, 0); ctx.fill();

      // Sparkling ocean band
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(0, 465, W, 68);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(540 + Math.sin(t * 2 + i) * 35, 474 + i * 7, 200 - i * 16, 4);
      }

      // Warm golden sandy beach!
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(640, 690, 860, 195, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(0, 560, W, 160);

      // Framing palm trees on left & right!
      [[105, 580, 1], [1175, 580, -1]].forEach(([px, py, dir]) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(dir, 1);
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-24, -140, 20, -250); ctx.stroke();
        ctx.fillStyle = '#22c55e';
        [-1.1, -0.4, 0.2, 0.9, 1.6].forEach((a) => {
          ctx.beginPath(); ctx.ellipse(20 + Math.cos(a) * 44, -250 + Math.sin(a) * 20, 54, 18, a, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      });

      // ---- TREASURE CHEST WITH PEARLS & JEWELS ----
      const openP = this.act === 0 ? 0 : Math.min(1, this.act === 1 ? this.actTimer * 1.4 : 1);
      const chestX = this.act === 3 ? 980 : 640;
      const chestY = this.act === 3 ? 590 : 548;
      const chestScale = this.act === 3 ? 0.92 : 1.28;
      G.WorldArt.drawTreasureChest(ctx, chestX, chestY, openP, t, chestScale);

      if (this.act === 0) {
        G.Art.drawDalsu(ctx, 435, 590, { time: t, scale: 1.5, facing: 1, expression: 'excited' });
        G.Art.drawSpeechBubble(ctx, 435, 430, '우와!! 전설의 보물 상자를 찾았어!! ✨', {
          bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 22
        });
        // Open button prompt
        ctx.save();
        ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 465, 622, 350, 58, 29); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('💎 보물 상자 열기! (✕ / 터치)', 640, 658);
        ctx.restore();
      } else if (this.act === 1) {
        // Chest burst open! Pearls, Jewels & Glowing Heart Letter float up!
        G.Art.drawDalsu(ctx, 415, 590 - Math.abs(Math.sin(t * 10)) * 18, { time: t, scale: 1.55, facing: 1, expression: 'cheer' });
        // Floating glowing Letter!
        const ly = 440 - Math.min(1, this.actTimer / 1.4) * 145 + Math.sin(t * 5) * 6;
        ctx.save();
        ctx.translate(640, ly);
        ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, -46, -30, 92, 60, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-44, -28); ctx.lineTo(0, 6); ctx.lineTo(44, -28); ctx.stroke();
        G.Art.drawHeart(ctx, 0, 2, 11, '#fb7185');
        ctx.restore();
        G.Art.drawSpeechBubble(ctx, 640, 160, '진주랑 반짝이는 보석들... 어? 편지가 들어있어!! 💌', {
          bg: '#fef08a', border: '#b45309', color: '#78350f', fontSize: 24
        });
      } else if (this.act === 2) {
        // ---- DALSU READING THE HEARTWARMING LETTER! ----
        G.Art.drawDalsu(ctx, 290, 600, { time: t, scale: 1.55, facing: 1, expression: 'excited' });

        // Warm illustrated stationery paper in center!
        const pop = Math.min(1, this.actTimer * 4);
        ctx.save();
        ctx.translate(675, 315);
        ctx.scale(pop, pop);
        ctx.fillStyle = '#fffdf7';
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 6;
        G.Art.drawRoundedRect(ctx, -330, -238, 660, 476, 28);
        ctx.fill(); ctx.stroke();

        // Soft inner stationery frame
        ctx.save();
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        G.Art.drawRoundedRect(ctx, -314, -222, 628, 444, 20);
        ctx.stroke();
        ctx.restore();

        // Decorative corner hearts
        G.Art.drawHeart(ctx, -282, -190, 13, '#fb7185');
        G.Art.drawHeart(ctx, 282, -190, 13, '#fb7185');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d';
        ctx.font = '900 27px "Malgun Gothic", sans-serif';
        ctx.fillText(`💌 사랑하는 우리 ${G.state.slotName || '달수'}에게`, 0, -172);

        // Gentle header divider
        ctx.strokeStyle = '#fbcfe8';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-220, -146); ctx.lineTo(220, -146); ctx.stroke();

        // Paragraph 1 (spacious 34px line height)
        const para1 = [
          '어두운 동굴도, 높은 산길도,',
          '차가운 얼음왕국과 넓은 바다까지',
          '끝까지 용기 내서 건너온 우리 달수,',
          '정말 대단하고 너무너무 자랑스러워!'
        ];
        ctx.font = '800 20px "Malgun Gothic", sans-serif';
        ctx.fillStyle = '#334155';
        para1.forEach((ln, i) => {
          ctx.fillText(ln, 0, -104 + i * 34);
        });

        // Paragraph 2 (clear stanza break + warm emphasis)
        const para2 = [
          '세상에서 제일 빛나는 진짜 보물은',
          '진주도, 반짝이는 보석도 아니라…',
          '바로 사랑스러운 우리 달수란다! ♥'
        ];
        para2.forEach((ln, i) => {
          ctx.font = i === 2 ? '900 22px "Malgun Gothic", sans-serif' : '800 20px "Malgun Gothic", sans-serif';
          ctx.fillStyle = i >= 1 ? '#e11d48' : '#334155';
          ctx.fillText(ln, 0, 44 + i * 36);
        });

        // Generous breathing space + signature line (76px below last body line!)
        ctx.strokeStyle = '#e9d5ff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-190, 152); ctx.lineTo(190, 152); ctx.stroke();

        ctx.fillStyle = '#7c3aed';
        ctx.font = '900 21px "Malgun Gothic", sans-serif';
        ctx.fillText('— 세상에서 제일 사랑하는 엄마, 아빠가 ♥ —', 0, 194);
        ctx.restore();

        // Continue button
        ctx.save();
        ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 515, 622, 250, 54, 27); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 20px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('▶ 다음으로 (✕ / 터치)', 640, 656);
        ctx.restore();
      } else if (this.act === 3) {
        // ---- ACT 3: MOM & DAD APPEAR AND HUG DALSU WARMLY!! ----
        const hugP = Math.min(1, this.actTimer / 1.1);
        const ease = 1 - Math.pow(1 - hugP, 3);
        const momX = 240 + (545 - 240) * ease;
        const dadX = 1040 - (1040 - 735) * ease;
        const hugged = hugP >= 0.92;

        // Big warm radiant heart halo behind the hugging family!
        if (hugged) {
          ctx.save();
          const hg = ctx.createRadialGradient(640, 495, 25, 640, 495, 230);
          hg.addColorStop(0, 'rgba(255, 241, 242, 0.85)');
          hg.addColorStop(0.55, 'rgba(251, 113, 133, 0.35)');
          hg.addColorStop(1, 'rgba(251, 113, 133, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath(); ctx.arc(640, 495, 230, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Mom Dalsu (left), Dad Dalsu (right), and Dalsu hugged lovingly in the middle!
        G.WorldArt.drawParentDalsu(ctx, 'mom', momX, 595, t, { scale: 1.5, facing: 1, hugging: hugged });
        G.WorldArt.drawParentDalsu(ctx, 'dad', dadX, 595, t, { scale: 1.55, facing: -1, hugging: hugged });
        G.Art.drawDalsu(ctx, 640, 598 - (hugged ? Math.abs(Math.sin(t * 7)) * 8 : 0), {
          time: t, scale: 1.4, facing: 1, expression: 'cheer'
        });

        // Floating loving hearts rising above the hugging family!
        if (hugged) {
          for (let i = 0; i < 6; i++) {
            const hy = 420 - ((t * 50 + i * 38) % 160);
            const hx = 480 + i * 64 + Math.sin(t * 3 + i) * 14;
            G.Art.drawHeart(ctx, hx, hy, 14, i % 2 === 0 ? '#fb7185' : '#f472b6');
          }
          G.Art.drawSpeechBubble(ctx, 430, 385, '우리 달수 너무 사랑해!! ♥', {
            bg: '#fff1f2', border: '#f472b6', color: '#be185d', fontSize: 18
          });
          G.Art.drawSpeechBubble(ctx, 855, 385, '정말 대견하고 자랑스러워!! ♥', {
            bg: '#e0f2fe', border: '#38bdf8', color: '#0369a1', fontSize: 18
          });
          G.Art.drawSpeechBubble(ctx, 640, 315, '엄마!! 아빠!! 사랑해요!! ♥', {
            bg: '#fef08a', border: '#d97706', color: '#92400e', fontSize: 21
          });
        }

        // Grand Happy Ending Title Banner!
        ctx.save();
        ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        G.Art.drawRoundedRect(ctx, 290, 54, 700, 118, 28);
        ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d';
        ctx.font = '900 34px "Malgun Gothic", sans-serif';
        ctx.fillText('🎉 달수의 보물찾기 대성공 — HAPPY ENDING 🎉', 640, 104);
        ctx.fillStyle = '#1e293b';
        ctx.font = '800 18px "Malgun Gothic", sans-serif';
        ctx.fillText(
          this.isReplay
            ? '언제든 다시 놀러 오세요! 지아의 달수 이야기는 계속됩니다 ✨'
            : '💎 보물 상자 보상 +500원 지급! 마을로 돌아가서 계속 꾸미고 놀 수 있어요! ✨',
          640, 144
        );

        // Continue Playing Button!
        ctx.fillStyle = '#10b981'; ctx.strokeStyle = '#065f46'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 430, 624, 420, 58, 29); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Malgun Gothic", sans-serif';
        ctx.fillText('🏡 마을로 돌아가서 계속 놀기! (✕ / 터치)', 640, 660);
        ctx.restore();
      }

      // Draw celebration hearts & stars
      this.confetti.forEach((c) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        if (c.kind === 'heart') G.Art.drawHeart(ctx, c.x, c.y, 11, c.color);
        else G.Art.drawStar(ctx, c.x, c.y, 5, 10, 4.5, c.color);
        ctx.restore();
      });
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.worldmap = WorldMapScene;
  G.Scenes.ending = EndingScene;
})(window.DalsuGame);
