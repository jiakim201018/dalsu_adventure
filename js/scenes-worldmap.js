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
        { badge: '◀▶', cls: 'hint-pad', label: '스테이지 선택 (한 칸씩 이동)' },
        { badge: '★', cls: 'hint-confirm', label: '모험 출발! (Enter/터치)' },
        { badge: '↩', cls: 'hint-cancel', label: '마을로 돌아가기 (Esc)' }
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
        const adv = G.state.adventure || G.Data.createDefaultAdventure();
        // If player cleared 4-2 on an earlier version (or hasn't earned Legend Card yet), award the loop's Rainbow Card cleanly!
        const shouldAwardLoop = !adv.legendCard && adv.clearedStages.includes('4-2');
        G.switchScene('ending', { replay: !shouldAwardLoop, loopClear: shouldAwardLoop });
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
        { x: 740, text: '3. ❄️ 얼음왕국 (🛷 썰매)', bg: '#e0f2fe', col: '#075985' },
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

      // ---- TOP-RIGHT-SHIFTED TREASURE HUNT PROGRESS + LOOP/LEGEND BADGE (Zero overlap with left Energy Bar & right ⚙️!) ----
      const clearedCnt = adv.clearedStages.length;
      const rCards = adv.rainbowCards || 0;
      const hasLegend = !!adv.legendCard;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.strokeStyle = hasLegend ? '#f59e0b' : '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 496, 12, 634, 50, 25);
      ctx.fill(); ctx.stroke();

      // Stage progress meter (left half)
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.4;
      G.Art.drawRoundedRect(ctx, 510, 23, 152, 28, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      G.Art.drawRoundedRect(ctx, 513, 26, Math.max(12, 146 * (clearedCnt / 8)), 22, 11);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 15.5px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`🗺️ ${clearedCnt}/8`, 672, 43);

      // Playthrough & Rainbow Card / Legend Card Badge (right half!)
      if (hasLegend) {
        const lg = ctx.createLinearGradient(762, 19, 1116, 53);
        lg.addColorStop(0, '#fef08a'); lg.addColorStop(0.5, '#f472b6'); lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg;
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2.6;
        G.Art.drawRoundedRect(ctx, 762, 19, 354, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e1b4b';
        ctx.font = '900 15px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👑 레전드 VIP 보유 · 전 스테이지 자유 탐험!', 939, 42);
      } else {
        const loopNum = Math.min(3, rCards + 1);
        ctx.fillStyle = rCards > 0 ? '#fdf2f8' : '#eef2ff';
        ctx.strokeStyle = rCards > 0 ? '#ec4899' : '#6366f1';
        ctx.lineWidth = 2.4;
        G.Art.drawRoundedRect(ctx, 762, 19, 354, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = rCards > 0 ? '#be185d' : '#3730a3';
        ctx.font = '900 14.5px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(rCards > 0 ? `🌈 ${loopNum}회차 모험` : '🌟 1회차 모험', 778, 42);
        // 3 mini Rainbow Card slots!
        for (let i = 0; i < 3; i++) {
          const px = 944 + i * 54;
          const got = i < rCards;
          ctx.fillStyle = got ? '#fde047' : '#e2e8f0';
          ctx.strokeStyle = got ? '#d97706' : '#94a3b8';
          ctx.lineWidth = 2;
          G.Art.drawRoundedRect(ctx, px, 24, 46, 26, 9);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = got ? '#92400e' : '#64748b';
          ctx.font = '900 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(got ? '🌈' : '🔒', px + 23, 42);
        }
      }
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
      let nodeDesc = selNode.desc;
      if (selNode.index === 8) {
        if (adv.legendCard) {
          nodeDesc = '👑 3회차 진엔딩 완결! 전설의 보물섬 진엔딩과 레전드 카드 강림을 언제든 다시 볼 수 있어요!';
        } else if (adv.clearedStages.includes('4-2')) {
          nodeDesc = `💎 ${Math.min(3, (adv.rainbowCards || 0) + 1)}회차 보물 상자가 기다려요! 열어보면 놀라운 무지개 비밀이?!`;
        } else {
          nodeDesc = `🌈 ${Math.min(3, (adv.rainbowCards || 0) + 1)}회차 모험! 4-2까지 깨고 보물섬 상자를 열어 무지개 카드를 모아보세요! (${adv.rainbowCards || 0}/3)`;
        }
      }
      const statusTxt = !selUnlocked
        ? '🔒 앞 스테이지를 먼저 깨고 한 칸씩 전진해 보세요!'
        : selCleared && selNode.index !== 8
          ? `★ 클리어 완료! — ${nodeDesc}`
          : nodeDesc;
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
      ctx.fillText(selNode.index === 8 ? '💎 엔딩 보기' : '▶ 출발하기!', 917, 654);

      // Back to Village Button
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, 1052, 618, 172, 58, 29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 19px "Malgun Gothic", sans-serif';
      ctx.fillText('🏡 마을로', 1138, 654);
      ctx.restore();
    }
  };

  /* =====================================================================
   * 2. MULTI-PLAYTHROUGH ENDING SCENE (1~3회차 엄마아빠 변화 + 무지개 카드 "앗!!" + 레전드 카드 하늘 강림!)
   *   Act 0: Closed Treasure Chest
   *   Act 1: Chest opens (pearls, jewels & letter rise)
   *   Act 2: Reading Letter (1회차 감동 / 2회차 폭소 코믹 / 3회차 진엔딩 대완결!)
   *   Act 3: Mom & Dad Hug Celebration (changes dramatically across playthroughs 1, 2, 3!)
   *   Act 4: Full-Screen "앗!!" Rainbow Card Discovery + Visual 3-Slot Hint Board!
   *   Act 5: (3rd Completion / Legend Replay) Radiant Personalized Legend Card Descending from the Sky!
   * ===================================================================== */
  const EndingScene = {
    time: 0,
    act: 0,
    actTimer: 0,
    isReplay: false,
    runNum: 1,         // 1, 2, or 3
    rainbowCount: 1,   // 1, 2, or 3
    gotLegendNow: false,
    rewardCoins: 0,
    confetti: [],
    flashAlpha: 0,

    enter(opts = {}) {
      this.time = 0;
      this.act = 0;
      this.actTimer = 0;
      this.confetti = [];
      this.flashAlpha = 0;

      const adv = G.state.adventure || G.Data.createDefaultAdventure();
      const isLoopClear = !!opts.loopClear || (!opts.replay && !adv.legendCard && adv.clearedStages.includes('4-2'));
      this.isReplay = !isLoopClear;

      if (isLoopClear) {
        const res = G.Data.completePlaythroughLoop(G.state);
        this.runNum = res.runNum;
        this.rainbowCount = res.rainbowCards;
        this.gotLegendNow = res.newlyGotLegend || res.rainbowCards >= 3;
        this.rewardCoins = this.runNum === 3 ? 350 : this.runNum === 2 ? 200 : 150;
        G.state.money += this.rewardCoins;
        G.Data.rollCookingGachaBonus(G.state);
        G.Data.saveState(G.state, { manual: true });
        G.UI.updateHUD();
      } else {
        // Pure replay after Legend Card (or rewatching)
        this.runNum = adv.legendCard ? 3 : Math.max(1, adv.rainbowCards || 1);
        this.rainbowCount = adv.rainbowCards || (adv.legendCard ? 3 : 1);
        this.gotLegendNow = !!adv.legendCard;
        this.rewardCoins = 0;
      }

      G.UI.hideOverlay();
      G.Audio.playBgm('ending');
      G.UI.setHints([
        { badge: '★', cls: 'hint-confirm', label: '보물 상자 열기 / 다음 (Enter/터치)' }
      ]);
    },

    spawnCelebration(count = 45, originY = 380) {
      const cols = ['#facc15', '#fb7185', '#38bdf8', '#34d399', '#f472b6', '#ffffff', '#c084fc'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 85 + Math.random() * 310;
        this.confetti.push({
          x: 640 + (Math.random() - 0.5) * 180,
          y: originY + (Math.random() - 0.5) * 80,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 170,
          color: cols[i % cols.length],
          kind: i % 3 === 0 ? 'heart' : 'star',
          life: 2.5 + Math.random() * 1.6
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
      } else if (this.act === 1 && this.actTimer > 0.55) {
        this.act = 2;
        this.actTimer = 0;
        G.Audio.sfx.peach();
      } else if (this.act === 2 && this.actTimer > 0.75) {
        this.act = 3;
        this.actTimer = 0;
        G.Audio.sfx.endingFanfare();
        G.Input.vibrate(260, 0.4, 0.5);
        this.spawnCelebration(70);
        G.UI.setHints([
          { badge: '★', cls: 'hint-confirm', label: '✨ 어? 상자 안에 뭔가 더?! (Enter/터치)' }
        ]);
      } else if (this.act === 3 && this.actTimer > 1.1) {
        // Trigger Full-Screen "앗!!" Rainbow Card Discovery Cutscene!
        this.act = 4;
        this.actTimer = 0;
        this.flashAlpha = 0.95;
        G.Audio.sfx.gachaPop();
        G.Audio.sfx.bookAha();
        G.Input.vibrate(300, 0.65, 0.8);
        this.spawnCelebration(75, 360);
        G.UI.setHints([
          {
            badge: '★',
            cls: 'hint-confirm',
            label: this.rainbowCount >= 3
              ? '👑 무지개 카드 3장 합체!! (Enter/터치)'
              : '🏡 마을로 돌아가 다음 회차 출발! (Enter/터치)'
          }
        ]);
      } else if (this.act === 4 && this.actTimer > 1.0) {
        if (this.rainbowCount >= 3 || this.gotLegendNow) {
          // Grand Act 5: Radiant Personalized Legend Card Descending from Heaven!!
          this.act = 5;
          this.actTimer = 0;
          this.flashAlpha = 1.0;
          G.Audio.sfx.endingFanfare();
          G.Audio.sfx.craftDone();
          G.Input.vibrate(420, 0.8, 1.0);
          this.spawnCelebration(110, 260);
          G.UI.setHints([
            { badge: '★', cls: 'hint-confirm', label: '👑 마을로 가서 레전드 키오스크 써보기! (Enter/터치)' }
          ]);
        } else {
          G.Audio.sfx.uiOk();
          G.switchScene('village', { spawnAt: 'home' });
        }
      } else if (this.act === 5 && this.actTimer > 1.35) {
        G.Audio.sfx.uiOk();
        G.switchScene('village', { spawnAt: 'shop' });
      }
    },

    onCanvasClick() {
      this.advanceAct();
    },

    update(dt) {
      this.time += dt;
      this.actTimer += dt;
      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);

      this.confetti.forEach((c) => {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 260 * dt;
        c.life -= dt;
      });
      this.confetti = this.confetti.filter((c) => c.life > 0);

      // Gentle sparkles raining continuously in Act 5!
      if (this.act === 5 && Math.random() < dt * 8) {
        const cols = ['#fef08a', '#f472b6', '#38bdf8', '#34d399', '#ffffff'];
        this.confetti.push({
          x: 240 + Math.random() * 800,
          y: -10,
          vx: (Math.random() - 0.5) * 40,
          vy: 40 + Math.random() * 75,
          color: cols[Math.floor(Math.random() * cols.length)],
          kind: Math.random() < 0.35 ? 'heart' : 'star',
          life: 2.2
        });
      }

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

    getLetterContent(name) {
      if (this.runNum === 2) {
        return {
          title: `💌 어?! 우리 ${name}… 또 왔니?! 😂`,
          border: '#f59e0b',
          para1: [
            '아니 글쎄, 동굴·산·얼음왕국·바다를',
            '한 번 더 뚫고 보물을 또 찾아오다니!!',
            '엄마 아빠 깜짝 놀라서 뒤로 넘어갈 뻔했잖니 ㅋㅋㅋ',
            `우리 ${name} 보물찾기 프로 선수 다 됐네~!`
          ],
          para2: [
            '2번이나 끝까지 온 건 정말정말 대단해!',
            '그나저나… 보물 상자 바닥을 잘 살펴보렴!',
            '혹시 반짝이는 비밀 카드가 또 있지 않을까?! 👀✨'
          ],
          sign: '— 웃다가 배꼽 빠진 엄마, 아빠가 😂♥ —'
        };
      }
      if (this.runNum >= 3) {
        return {
          title: `🏆 전설의 대완결!! 영웅 ${name}에게 👑`,
          border: '#a855f7',
          para1: [
            '세 번이나 모든 세계를 정복하고 돌아온 우리 영웅!',
            '이제 정말 진짜 전설의 대모험 완결이야!!',
            '세상 어디를 가도 너보다 멋지고 용감한',
            '모험가는 절대 없을 거야!! 만세만세 만만세!! 🎉'
          ],
          para2: [
            '엄마 아빠가 평생 응원하고 세상에서 제일 사랑해!',
            '자, 이제 보물 상자 바닥의 마지막 무지개 카드로',
            '하늘에서 내려오는 전설의 기적을 만나 보렴!! 🌈👑'
          ],
          sign: '— 세상에서 제일 자랑스러운 엄마, 아빠가 🏆♥ —'
        };
      }
      return {
        title: `💌 사랑하는 우리 ${name}에게`,
        border: '#f472b6',
        para1: [
          '어두운 동굴도, 높은 산길도,',
          '차가운 얼음왕국과 넓은 바다까지',
          `끝까지 용기 내서 건너온 우리 ${name},`,
          '정말 대단하고 너무너무 자랑스러워!'
        ],
        para2: [
          '세상에서 제일 빛나는 진짜 보물은',
          '진주도, 반짝이는 보석도 아니라…',
          `바로 사랑스러운 우리 ${name}란다! ♥`
        ],
        sign: '— 세상에서 제일 사랑하는 엄마, 아빠가 ♥ —'
      };
    },

    drawAct4RainbowCard(ctx, t, name) {
      // Dramatic Cosmic-Sunset "앗!!" Full-Screen Rainbow Card Discovery Scene!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e1b4b');
      bg.addColorStop(0.45, '#4c1d95');
      bg.addColorStop(1, '#be185d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Spinning Rainbow Spotlight Rays!
      ctx.save();
      ctx.translate(W / 2, 340);
      ctx.rotate(t * 0.45);
      const rayCols = ['rgba(254,240,138,0.12)', 'rgba(244,114,182,0.12)', 'rgba(56,189,248,0.12)'];
      for (let i = 0; i < 15; i++) {
        ctx.rotate((Math.PI * 2) / 15);
        ctx.fillStyle = rayCols[i % rayCols.length];
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, -850); ctx.lineTo(42, -850); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      // Giant Comic-Style "앗!! 잠깐만!!" Header Burst!
      const pop = Math.min(1, this.actTimer * 3.8);
      ctx.save();
      ctx.translate(W / 2, 74);
      ctx.scale(0.65 + pop * 0.35, 0.65 + pop * 0.35);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      G.Art.drawRoundedRect(ctx, -370, -40, 740, 78, 39);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#be185d';
      ctx.font = '900 32px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.rainbowCount >= 3
          ? '⚡ 앗!! 마지막 3번째 무지개 카드 발견!! 🌈🌈🌈'
          : `⚡ 앗!! 상자 바닥에 무지개 카드 #${this.rainbowCount} 발견!! 🌈`,
        0, 12
      );
      ctx.restore();

      // Open glowing chest & shocked-excited Dalsu on bottom-left!
      G.WorldArt.drawTreasureChest(ctx, 180, 560, 1, t, 0.78);
      const hop = Math.abs(Math.sin(t * 10)) * -14;
      G.Art.drawDalsu(ctx, 118, 598 + hop, { time: t, scale: 1.25, facing: 1, expression: 'excited' });

      // ---- ULTRA-INTUITIVE 3-SLOT RAINBOW CARD COLLECTION BOARD ----
      const boardX = 685;
      const boardY = 328;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, boardX - 365, boardY - 178, 730, 356, 30);
      ctx.fill(); ctx.stroke();

      // Board Title
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🌈 무지개 카드 컬렉션 (${this.rainbowCount} / 3)`, boardX, boardY - 134);

      // Draw all 3 Rainbow Card Slots side by side!
      const slotXs = [boardX - 210, boardX, boardX + 210];
      for (let i = 0; i < 3; i++) {
        const slotNum = i + 1;
        const unlocked = slotNum <= this.rainbowCount;
        const isNewest = slotNum === this.rainbowCount;
        // When all 3 collected, they pulse & float slightly together!
        const lift = isNewest ? Math.sin(t * 7) * -10 : unlocked ? Math.sin(t * 4 + i) * -4 : 0;
        const sc = isNewest ? (1.06 + Math.sin(t * 8) * 0.04) : 0.96;
        G.WorldArt.drawRainbowCardPiece(ctx, slotXs[i], boardY - 10 + lift, slotNum, unlocked, t, sc);

        if (isNewest) {
          ctx.fillStyle = '#fb7185';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          G.Art.drawRoundedRect(ctx, slotXs[i] - 48, boardY - 120 + lift, 96, 28, 14);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 14px "Malgun Gothic", sans-serif';
          ctx.fillText('✨ NEW!!', slotXs[i], boardY - 101 + lift);
        }
      }

      // Super-clear Kid-Friendly Next-Goal Hint inside bottom of board!
      ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
      G.Art.drawRoundedRect(ctx, boardX - 332, boardY + 102, 664, 58, 18);
      ctx.fill();
      ctx.textAlign = 'center';
      if (this.rainbowCount === 1) {
        ctx.fillStyle = '#be185d';
        ctx.font = '900 19px "Malgun Gothic", sans-serif';
        ctx.fillText('🌈 무지개 카드 3장을 다 모으면 전설의 비밀이 열려요!!', boardX, boardY + 127);
        ctx.fillStyle = '#334155';
        ctx.font = '800 14.5px "Malgun Gothic", sans-serif';
        ctx.fillText('다시 1-1부터 2회차 모험 출발! (돈·옷·날개·집·보물은 100% 그대로 유지!)', boardX, boardY + 150);
      } else if (this.rainbowCount === 2) {
        ctx.fillStyle = '#c2410c';
        ctx.font = '900 19px "Malgun Gothic", sans-serif';
        ctx.fillText('🔥 우와!! 이제 무지개 카드 딱 1장 남았다!!', boardX, boardY + 127);
        ctx.fillStyle = '#334155';
        ctx.font = '800 14.5px "Malgun Gothic", sans-serif';
        ctx.fillText('마지막 3회차 모험을 클리어하면 하늘에서 엄청난 전설의 카드가…!!', boardX, boardY + 150);
      } else {
        ctx.fillStyle = '#7c3aed';
        ctx.font = '900 20px "Malgun Gothic", sans-serif';
        ctx.fillText('👑 무지개 카드 3장 완전 수집!! 세 카드가 눈부신 빛으로 합쳐진다!!', boardX, boardY + 127);
        ctx.fillStyle = '#be185d';
        ctx.font = '900 15px "Malgun Gothic", sans-serif';
        ctx.fillText(`✨ ${name}님만을 위한 전설의 기적이 지금 하늘에서 내려옵니다!! ✨`, boardX, boardY + 150);
      }
      ctx.restore();

      // Big Bottom CTA Button!
      ctx.save();
      ctx.fillStyle = this.rainbowCount >= 3 ? '#f59e0b' : '#10b981';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 415, 616, 450, 62, 31);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.rainbowCount >= 3
          ? '👑 전설의 카드 소환하기!! (★ / 터치)'
          : `🏡 마을로 가서 ${this.rainbowCount + 1}회차 준비! (★ / 터치)`,
        W / 2, 655
      );
      ctx.restore();
    },

    drawAct5LegendCardDescent(ctx, t, name) {
      // ---- ACT 5: RADIANT PERSONALIZED LEGEND CARD DESCENDING FROM THE SKY!! ----
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(0.38, '#312e81');
      sky.addColorStop(0.74, '#7c3aed');
      sky.addColorStop(1, '#f472b6');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Twinkling heavenly starfield
      for (let i = 0; i < 36; i++) {
        const sx = (i * 179 + 45) % W;
        const sy = (i * 83 + 25) % 480;
        ctx.globalAlpha = 0.45 + 0.55 * Math.sin(t * 4 + i);
        G.Art.drawStar(ctx, sx, sy, 4, i % 3 === 0 ? 7 : 4, 2, i % 2 === 0 ? '#fef08a' : '#bae6fd');
      }
      ctx.globalAlpha = 1;

      // Colossal Heavenly Golden-Rainbow Light Pillar beaming down from the sky!
      const beamW = 290 + Math.sin(t * 4) * 18;
      const beam = ctx.createLinearGradient(W / 2 - beamW, 0, W / 2 + beamW, 0);
      beam.addColorStop(0, 'rgba(254, 240, 138, 0)');
      beam.addColorStop(0.28, 'rgba(254, 240, 138, 0.25)');
      beam.addColorStop(0.5, 'rgba(255, 255, 255, 0.58)');
      beam.addColorStop(0.72, 'rgba(244, 114, 182, 0.25)');
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(W / 2 - beamW, 0, beamW * 2, H);

      // Top Proclamation Ribbon
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 5;
      G.Art.drawRoundedRect(ctx, 270, 22, 740, 68, 34);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#be185d';
      ctx.font = '900 30px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`👑 하늘에서 내려온 「${name}」의 레전드 카드!! 👑`, W / 2, 66);
      ctx.restore();

      // Smooth majestic descent from heaven (0..1.55s) + gentle floating hover!
      const descP = Math.min(1, this.actTimer / 1.55);
      const easeOut = 1 - Math.pow(1 - descP, 3);
      const cardY = -140 + (278 - (-140)) * easeOut + (descP >= 1 ? Math.sin(t * 3.2) * 9 : 0);
      const tilt = Math.sin(t * 2.2) * 0.035;

      G.WorldArt.drawLegendCard(ctx, W / 2, cardY, G.state, t, { scale: 1.16, tilt });

      // Cheering Family admiring the Legend Card from below!
      const hop = Math.abs(Math.sin(t * 8.5)) * -12;
      G.WorldArt.drawParentDalsu(ctx, 'mom', 200, 625, t, { scale: 1.25, facing: 1, hugging: false });
      G.WorldArt.drawParentDalsu(ctx, 'dad', 1080, 625, t, { scale: 1.3, facing: -1, hugging: false });
      G.Art.drawDalsu(ctx, 310, 635 + hop, { time: t, scale: 1.2, facing: 1, expression: 'cheer' });

      // VIP Qualification Announcement Card!
      ctx.save();
      ctx.fillStyle = 'rgba(30, 27, 75, 0.90)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 370, 466, 540, 126, 24);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 21px "Malgun Gothic", sans-serif';
      ctx.fillText('✨ 엄청난 VIP 자격이 주어졌어요!! ✨', W / 2, 502);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 16.5px "Malgun Gothic", sans-serif';
      ctx.fillText('🛍️ 상점 & 🛋️ 인테리어 가게의 [👑 레전드 키오스크] 오픈!', W / 2, 534);
      ctx.fillStyle = '#bae6fd';
      ctx.font = '800 15.5px "Malgun Gothic", sans-serif';
      ctx.fillText('💬 마을 친구들도 레전드 카드를 보고 깜짝 놀랄 거예요! (모든 스테이지 자유 탐험!)', W / 2, 566);
      ctx.restore();

      // Big Golden-Emerald CTA Button!
      ctx.save();
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, 400, 616, 480, 64, 32);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e1b4b';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👑 마을로 가서 레전드 키오스크 열기! (★ / 터치)', W / 2, 656);
      ctx.restore();
    },

    draw(ctx) {
      const t = this.time;
      const name = (G.state && G.state.slotName) ? G.state.slotName : '달수';

      if (this.act === 4) {
        this.drawAct4RainbowCard(ctx, t, name);
      } else if (this.act === 5) {
        this.drawAct5LegendCardDescent(ctx, t, name);
      } else {
        // Warm glowing golden sunset over Treasure Island Beach! (Acts 0..3)
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, '#f472b6');
        sky.addColorStop(0.42, '#fdba74');
        sky.addColorStop(0.66, '#fef08a');
        sky.addColorStop(0.68, '#38bdf8');
        sky.addColorStop(1, '#fde68a');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = 'rgba(255, 251, 235, 0.88)';
        ctx.beginPath(); ctx.arc(640, 465, 115, Math.PI, 0); ctx.fill();

        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(0, 465, W, 68);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
        for (let i = 0; i < 8; i++) {
          ctx.fillRect(540 + Math.sin(t * 2 + i) * 35, 474 + i * 7, 200 - i * 16, 4);
        }

        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(640, 690, 860, 195, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(0, 560, W, 160);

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

        const openP = this.act === 0 ? 0 : Math.min(1, this.act === 1 ? this.actTimer * 1.4 : 1);
        const chestX = this.act === 3 ? 980 : 640;
        const chestY = this.act === 3 ? 590 : 548;
        const chestScale = this.act === 3 ? 0.92 : 1.28;
        G.WorldArt.drawTreasureChest(ctx, chestX, chestY, openP, t, chestScale);

        if (this.act === 0) {
          G.Art.drawDalsu(ctx, 435, 590, { time: t, scale: 1.5, facing: 1, expression: 'excited' });
          const openMsg = this.runNum === 2
            ? '히히!! 두 번째 보물 상자도 또 찾았다!! ✨'
            : this.runNum >= 3
              ? '드디어 세 번째!! 마지막 전설의 보물 상자야!! 👑✨'
              : '우와!! 전설의 보물 상자를 찾았어!! ✨';
          G.Art.drawSpeechBubble(ctx, 435, 430, openMsg, {
            bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 22
          });
          ctx.save();
          ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, 465, 622, 350, 58, 29); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('💎 보물 상자 열기! (★ / 터치)', 640, 658);
          ctx.restore();
        } else if (this.act === 1) {
          G.Art.drawDalsu(ctx, 415, 590 - Math.abs(Math.sin(t * 10)) * 18, { time: t, scale: 1.55, facing: 1, expression: 'cheer' });
          const ly = 440 - Math.min(1, this.actTimer / 1.4) * 145 + Math.sin(t * 5) * 6;
          ctx.save();
          ctx.translate(640, ly);
          ctx.fillStyle = '#fffdf7'; ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, -46, -30, 92, 60, 10); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-44, -28); ctx.lineTo(0, 6); ctx.lineTo(44, -28); ctx.stroke();
          G.Art.drawHeart(ctx, 0, 2, 11, '#fb7185');
          ctx.restore();
          const letterNotice = this.runNum === 2
            ? '우와 보석들… 어?! 엄마 아빠가 또 편지를 넣어두셨어!! 💌😆'
            : this.runNum >= 3
              ? '황금 보석들이 눈부셔!! 마지막 황금 편지가 들어있어!! 💌👑'
              : '진주랑 반짝이는 보석들... 어? 편지가 들어있어!! 💌';
          G.Art.drawSpeechBubble(ctx, 640, 160, letterNotice, {
            bg: '#fef08a', border: '#b45309', color: '#78350f', fontSize: 23
          });
        } else if (this.act === 2) {
          // ---- PLAYTHROUGH-SPECIFIC LETTER (1회차 감동 / 2회차 폭소 / 3회차 대완결!) ----
          const letter = this.getLetterContent(name);
          G.Art.drawDalsu(ctx, 290, 600, { time: t, scale: 1.55, facing: 1, expression: 'excited' });

          const pop = Math.min(1, this.actTimer * 4);
          ctx.save();
          ctx.translate(675, 315);
          ctx.scale(pop, pop);
          ctx.fillStyle = '#fffdf7';
          ctx.strokeStyle = letter.border;
          ctx.lineWidth = 6;
          G.Art.drawRoundedRect(ctx, -330, -238, 660, 476, 28);
          ctx.fill(); ctx.stroke();

          ctx.save();
          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 6]);
          G.Art.drawRoundedRect(ctx, -314, -222, 628, 444, 20);
          ctx.stroke();
          ctx.restore();

          G.Art.drawHeart(ctx, -282, -190, 13, '#fb7185');
          G.Art.drawHeart(ctx, 282, -190, 13, '#fb7185');

          ctx.textAlign = 'center';
          ctx.fillStyle = '#be185d';
          ctx.font = '900 25.5px "Malgun Gothic", sans-serif';
          ctx.fillText(letter.title, 0, -172);

          ctx.strokeStyle = '#fbcfe8';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(-220, -146); ctx.lineTo(220, -146); ctx.stroke();

          ctx.font = '800 19.5px "Malgun Gothic", sans-serif';
          ctx.fillStyle = '#334155';
          letter.para1.forEach((ln, i) => {
            ctx.fillText(ln, 0, -104 + i * 34);
          });

          letter.para2.forEach((ln, i) => {
            ctx.font = i === 2 ? '900 21px "Malgun Gothic", sans-serif' : '800 19.5px "Malgun Gothic", sans-serif';
            ctx.fillStyle = i >= 1 ? '#e11d48' : '#334155';
            ctx.fillText(ln, 0, 44 + i * 36);
          });

          ctx.strokeStyle = '#e9d5ff';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-190, 152); ctx.lineTo(190, 152); ctx.stroke();

          ctx.fillStyle = '#7c3aed';
          ctx.font = '900 20.5px "Malgun Gothic", sans-serif';
          ctx.fillText(letter.sign, 0, 194);
          ctx.restore();

          ctx.save();
          ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, 515, 622, 250, 54, 27); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '900 20px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('▶ 다음으로 (★ / 터치)', 640, 656);
          ctx.restore();
        } else if (this.act === 3) {
          // ---- ACT 3: MOM & DAD HUG (1회차 감동 / 2회차 코믹 / 3회차 대완결!) ----
          const hugP = Math.min(1, this.actTimer / 1.1);
          const ease = 1 - Math.pow(1 - hugP, 3);
          const momX = 240 + (545 - 240) * ease;
          const dadX = 1040 - (1040 - 735) * ease;
          const hugged = hugP >= 0.92;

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

          G.WorldArt.drawParentDalsu(ctx, 'mom', momX, 595, t, { scale: 1.5, facing: 1, hugging: hugged });
          G.WorldArt.drawParentDalsu(ctx, 'dad', dadX, 595, t, { scale: 1.55, facing: -1, hugging: hugged });
          G.Art.drawDalsu(ctx, 640, 598 - (hugged ? Math.abs(Math.sin(t * 7)) * 8 : 0), {
            time: t, scale: 1.4, facing: 1, expression: 'cheer'
          });

          if (hugged) {
            for (let i = 0; i < 6; i++) {
              const hy = 420 - ((t * 50 + i * 38) % 160);
              const hx = 480 + i * 64 + Math.sin(t * 3 + i) * 14;
              G.Art.drawHeart(ctx, hx, hy, 14, i % 2 === 0 ? '#fb7185' : '#f472b6');
            }
            const momLine = this.runNum === 2
              ? '어?! 또 왔어?! 보물 또 찾은 거야?! 😂♥'
              : this.runNum >= 3
                ? '세 번이나 끝까지!! 진짜 전설 완결이야!! 🏆💖'
                : `우리 ${name} 너무 사랑해!! ♥`;
            const dadLine = this.runNum === 2
              ? '우리 달수 보물찾기 중독인가 봐요~ ㅋㅋ 🏆'
              : this.runNum >= 3
                ? `우리 ${name}가 우주 최고 전설 영웅!! 만세!! 🎉`
                : '정말 대견하고 자랑스러워!! ♥';
            const kidLine = this.runNum === 2
              ? '히히~ 모험이 너무 재밌어서 또 왔어요!! 😆✨'
              : this.runNum >= 3
                ? '야호!! 진짜 전설의 대모험 완결이에요!! 🌈👑'
                : '엄마!! 아빠!! 사랑해요!! ♥';

            G.Art.drawSpeechBubble(ctx, 410, 385, momLine, {
              bg: '#fff1f2', border: '#f472b6', color: '#be185d', fontSize: 17.5
            });
            G.Art.drawSpeechBubble(ctx, 875, 385, dadLine, {
              bg: '#e0f2fe', border: '#38bdf8', color: '#0369a1', fontSize: 17.5
            });
            G.Art.drawSpeechBubble(ctx, 640, 312, kidLine, {
              bg: '#fef08a', border: '#d97706', color: '#92400e', fontSize: 20
            });
          }

          // Playthrough-specific Ending Banner!
          const bannerTitle = this.runNum === 2
            ? '😂 2회차 보물찾기 대성공 — 또 왔어요 엔딩!! 🎉'
            : this.runNum >= 3
              ? '👑 3회차 진엔딩 완결 — 전설의 대모험 정복!! 🏆'
              : '🎉 달수의 보물찾기 대성공 — HAPPY ENDING 🎉';
          const bannerSub = this.rewardCoins > 0
            ? `💎 보물 상자 보상 +${this.rewardCoins}원 지급!! 어라? 상자 안에서 뭔가 반짝여요!! ✨`
            : '👑 전설의 보물 상자 속 비밀을 다시 확인해 볼까요?! ✨';

          ctx.save();
          ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
          ctx.strokeStyle = this.runNum >= 3 ? '#a855f7' : '#f59e0b';
          ctx.lineWidth = 5;
          G.Art.drawRoundedRect(ctx, 260, 54, 760, 118, 28);
          ctx.fill(); ctx.stroke();
          ctx.textAlign = 'center';
          ctx.fillStyle = '#be185d';
          ctx.font = '900 31px "Malgun Gothic", sans-serif';
          ctx.fillText(bannerTitle, 640, 104);
          ctx.fillStyle = '#1e293b';
          ctx.font = '800 18px "Malgun Gothic", sans-serif';
          ctx.fillText(bannerSub, 640, 144);

          // Dramatic next button hinting at the secret inside the chest!
          ctx.fillStyle = '#ec4899'; ctx.strokeStyle = '#831843'; ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, 415, 624, 450, 58, 29); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.font = '900 22px "Malgun Gothic", sans-serif';
          ctx.fillText('✨ 어? 상자 바닥에 뭔가 반짝여!! (★ / 터치)', 640, 660);
          ctx.restore();
        }
      }

      // Celebration hearts & stars across all acts
      this.confetti.forEach((c) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        if (c.kind === 'heart') G.Art.drawHeart(ctx, c.x, c.y, 11, c.color);
        else G.Art.drawStar(ctx, c.x, c.y, 5, 10, 4.5, c.color);
        ctx.restore();
      });

      // Dramatic white-gold transition flash for Act 4 & Act 5!
      if (this.flashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 253, 240, ${this.flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.worldmap = WorldMapScene;
  G.Scenes.ending = EndingScene;
})(window.DalsuGame);
