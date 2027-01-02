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
      ctx.fillStyle = '#18385a';
      ctx.fillRect(0, 0, W, H);
      // Cropped vistas share one atlas with the playable routes.
      const edges = [0, 320, 600, 875, W];
      G.Data.WORLDS.forEach(({ key }, i) => {
        const x = edges[i], width = edges[i+1] - x;
        ctx.save();
        ctx.beginPath(); ctx.rect(x + 2, 0, width - 4, H); ctx.clip();
        G.Art.drawScenery(ctx, key, x + width / 2 - 640, -55, W, H, .88);
        const fade = ctx.createLinearGradient(0, 180, 0, 655);
        fade.addColorStop(0, '#102c4c00');
        fade.addColorStop(1, '#102c4c99');
        ctx.fillStyle = fade;
        ctx.fillRect(x, 0, width, H);
        ctx.restore();
      });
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
        { x: 165, text: '1. ⛰️ 동굴', bg: '#e0e7ff', col: '#3730a3' },
        { x: 460, text: '2. 🚗 산길', bg: '#dcfce7', col: '#166534' },
        { x: 740, text: '3. 🛷 얼음 왕국', bg: '#e0f2fe', col: '#075985' },
        { x: 1065, text: '4. ⛵ 바다', bg: '#fef3c7', col: '#92400e' }
      ];
      labels.forEach((lb) => {
        ctx.save();
        ctx.fillStyle = lb.bg;
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 3;
        G.Art.drawRoundedRect(ctx, lb.x - 108, 102, 216, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = lb.col;
        ctx.font = '900 23px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lb.text, lb.x, 129);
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
          ctx.font = '900 24px "Malgun Gothic", sans-serif';
          ctx.fillText(nd.id, 0, 2);
        }

        // Gold Star crown above cleared stages!
        if (cleared) {
          G.Art.drawStar(ctx, 22, -22, 5, 12, 5, '#facc15', '#b45309');
        }
        ctx.restore();
      });

      // ---- HOPPING MINI HARONG ON SELECTED STAGE NODE! ----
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
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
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
        ctx.font = '900 23px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👑 레전드 자유 탐험', 939, 42);
      } else {
        const loopNum = Math.min(3, rCards + 1);
        ctx.fillStyle = rCards > 0 ? '#fdf2f8' : '#eef2ff';
        ctx.strokeStyle = rCards > 0 ? '#ec4899' : '#6366f1';
        ctx.lineWidth = 2.4;
        G.Art.drawRoundedRect(ctx, 762, 19, 354, 36, 18);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = rCards > 0 ? '#be185d' : '#3730a3';
        ctx.font = '900 22px "Malgun Gothic", sans-serif';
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
      ctx.font = '800 25px "Malgun Gothic", sans-serif';
      let nodeDesc = selNode.desc;
      if (selNode.index === 8) {
        nodeDesc = hasLegend ? '👑 전설의 카드를 다시 볼까?'
          : selUnlocked ? '💎 보물 상자를 열어 봐!' : '🌈 바다를 건너 보물섬에 가자!';
      }
      const statusTxt = !selUnlocked
        ? '🔒 앞의 모험부터 끝내자!'
        : selCleared && selNode.index !== 8
          ? `★ ${nodeDesc}`
          : nodeDesc;
      ctx.fillText(statusTxt, 68, 651, 704);

      // Launch Button
      ctx.fillStyle = selUnlocked ? '#fb7185' : '#cbd5e1';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, 800, 618, 235, 58, 29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = selUnlocked ? '#ffffff' : '#64748b';
      ctx.font = '900 26px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(selNode.index === 8 ? '💎 엔딩 보기' : '▶ 출발하기!', 917, 654);

      // Back to Village Button
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, 1052, 618, 172, 58, 29);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.font = '900 24px "Malgun Gothic", sans-serif';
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
  const sunset = new Image();
  const family = new Image();
  sunset.src = 'art/sunset.webp';
  family.src = 'art/family.webp';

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
      this.page = 0;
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

      G.Audio.playBgm('ending');
      G.UI.setHints([]);
      this.renderOverlay();
    },

    renderOverlay() {
      if (this.act === 2) {
        const letters = [
          [
            ['어두운 동굴을 지나 높은 산도 넘었지.', '눈길도, 넓은 바다도 잘 건너왔어.'],
            ['엄마 아빠가 찾은 가장 빛나는 보물은', '바로 너야. 정말 많이 사랑해!']
          ],
          [
            ['어머, 벌써 두 번째 보물 상자야?', '놀라서 아빠 안경이 삐뚤어졌어!'],
            ['또 모험을 떠난 네가 참 멋져.', '우리 다음엔 어디로 가 볼까?']
          ],
          [
            ['세 번이나 이 먼 길을 왔구나.', '넘어져도 다시 일어나던 네 모습, 기억나?'],
            ['앞으로 어떤 길을 걷더라도', '엄마 아빠는 언제나 네 편이야.']
          ]
        ];
        const lines = letters[this.runNum - 1][this.page];
        G.UI.showOverlay(`
          <section class="letter-sheet">
            <div class="letter-paper" aria-live="polite">
              <h2>💌 사랑하는 <span id="letter-name"></span>에게</h2>
              <p>${lines[0]}<br><strong>${lines[1]}</strong></p>
              <div class="letter-sign">엄마 아빠가 ♥</div>
            </div>
            <footer>${this.page ? '<button class="story-btn" id="letter-prev">이전</button>' : ''}
              <span>${this.page + 1} / 2</span>
              <button class="story-btn" id="ending-next">${this.page ? '꼭 안아 주기' : '다음 장 ▶'}</button>
            </footer>
          </section>`);
        // A save slot can have a custom name. Never interpolate it into HTML.
        const name = document.getElementById('letter-name');
        name.textContent = (G.state.slotName || '하롱이').replace(/^하롱이 [123]$/, '하롱이');
        G.Icons.upgradeDomElement(name);
        const prev = document.getElementById('letter-prev');
        if (prev) prev.onclick = () => this.previousPage();
      } else {
        const labels = ['보물 상자 열기', '편지 읽기', '', '상자 속 비밀', this.rainbowCount >= 3 ? '카드 합치기' : '마을로', '상점 앞으로'];
        const captions = [
          ['드디어 보물섬이야!', '우리 다시 만났네!', '마지막 보물 상자야!'][this.runNum - 1],
          '엄마 아빠가 보낸 편지야!', '',
          ['엄마, 아빠! 나도 사랑해요!', '다음엔 우리 같이 가요!', '우리 가족이 내 최고의 보물이야!'][this.runNum - 1],
          `🌈 무지개 카드 ${this.rainbowCount} / 3`,
          '👑 나만의 레전드 카드'
        ];
        const caption = captions[this.act];
        const bonus = this.act === 3 && this.rewardCoins ? `<b>🪙 +${this.rewardCoins}원</b>` : '';
        G.UI.showOverlay(`
          <section class="ending-controls act-${this.act}">
            <div class="ending-caption">${caption}</div>
            <footer>${bonus}<button class="story-btn" id="ending-next">${labels[this.act]}</button></footer>
          </section>`);
      }
      document.getElementById('ending-next').onclick = () => this.advanceAct();
    },

    previousPage() {
      if (this.act === 2 && this.page === 1) {
        this.page = 0;
        this.actTimer = 0;
        this.renderOverlay();
        G.Audio.sfx.uiBack();
      }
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
      const previous = this.act;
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
      } else if (this.act === 2 && this.actTimer > .24) {
        if (!this.page) {
          this.page = 1;
          this.actTimer = 0;
          this.renderOverlay();
          G.Audio.sfx.peach();
          return;
        }
        this.act = 3;
        this.actTimer = 0;
        G.Audio.sfx.endingFanfare();
        G.Input.vibrate(260, 0.4, 0.5);
        this.confetti = [];
      } else if (this.act === 3 && this.actTimer > 1.6) {
        // Trigger Full-Screen "앗!!" Rainbow Card Discovery Cutscene!
        this.act = 4;
        this.actTimer = 0;
        this.flashAlpha = 0.95;
        G.Audio.sfx.gachaPop();
        G.Audio.sfx.bookAha();
        G.Input.vibrate(300, 0.65, 0.8);
        this.spawnCelebration(75, 360);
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
        } else {
          G.Audio.sfx.uiOk();
          G.switchScene('village', { spawnAt: 'home' });
        }
      } else if (this.act === 5 && this.actTimer > 1.35) {
        G.Audio.sfx.uiOk();
        G.switchScene('village', { spawnAt: 'shop' });
      }
      if (previous !== this.act) this.renderOverlay();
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
        this.advanceAct();
      } else if (this.act === 2 && (G.Input.menuDir.left || G.Input.justPressed.cancel)) {
        this.previousPage();
      } else if (G.Input.justPressed.confirm || G.Input.justPressed.action || (this.act === 2 && G.Input.menuDir.right)) {
        this.advanceAct();
      }
    },

    drawAct4RainbowCard(ctx, t) {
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

      // Open glowing chest & shocked-excited Harong on bottom-left!
      G.WorldArt.drawTreasureChest(ctx, 180, 560, 1, t, 0.78);
      const hop = Math.abs(Math.sin(t * 10)) * -14;
      G.Art.drawDalsu(ctx, 118, 598 + hop, { time: t, scale: 1.25, facing: 1, expression: 'excited' });

      // ---- ULTRA-INTUITIVE 3-SLOT RAINBOW CARD COLLECTION BOARD ----
      const boardX = 666;
      const boardY = 345;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, boardX - 365, boardY - 178, 730, 356, 30);
      ctx.fill(); ctx.stroke();

      // Draw all 3 Rainbow Card Slots side by side!
      const slotXs = [boardX - 210, boardX, boardX + 210];
      for (let i = 0; i < 3; i++) {
        const slotNum = i + 1;
        const unlocked = slotNum <= this.rainbowCount;
        const isNewest = slotNum === this.rainbowCount;
        // When all 3 collected, they pulse & float slightly together!
        const lift = isNewest ? Math.sin(t * 7) * -10 : unlocked ? Math.sin(t * 4 + i) * -4 : 0;
        const sc = isNewest ? (1.06 + Math.sin(t * 8) * 0.04) : 0.96;
        G.WorldArt.drawRainbowCardPiece(ctx, slotXs[i], boardY - 23 + lift, slotNum, unlocked, t, sc);

        if (isNewest) {
          ctx.fillStyle = '#fb7185';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          G.Art.drawRoundedRect(ctx, slotXs[i] - 48, boardY - 162 + lift, 96, 36, 18);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 25px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('획득!', slotXs[i], boardY - 135 + lift);
        }
      }

      ctx.fillStyle = '#fffbeb';
      G.Art.drawRoundedRect(ctx, boardX - 338, boardY + 86, 676, 70, 26);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7a2843';
      ctx.font = '900 34px "Malgun Gothic", sans-serif';
      const hint = ['세 장을 모으면 비밀이 열려!', '한 장만 더 모아 보자!', '세 장을 다 모았어!'];
      ctx.fillText(hint[this.rainbowCount - 1], boardX, boardY + 133, 640);
      ctx.restore();
    },

    drawAct5LegendCardDescent(ctx, t) {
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

      ctx.save();
      ctx.fillStyle = '#241b52';
      G.Art.drawRoundedRect(ctx, 318, 450, 644, 108, 30); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff7b1';
      ctx.font = '900 32px "Malgun Gothic", sans-serif';
      ctx.fillText('상점과 인테리어 가게에서', 640, 492);
      ctx.fillText('👑 레전드 코너가 열렸어!', 640, 535);
      ctx.restore();
    },

    drawIsland(ctx, t) {
      if (sunset.naturalWidth) ctx.drawImage(sunset, 0, 0, W, H);
      else G.Art.drawScenery(ctx, 'ocean');
      if (this.act < 2) {
        const p = this.act === 0 ? 0 : Math.min(1, this.actTimer / .7);
        G.WorldArt.drawTreasureChest(ctx, 738, 494, p, t, 1.56);
        G.Art.drawDalsu(ctx, 444, 552 - p * Math.abs(Math.sin(t * 8)) * 18, {
          time: t, scale: 2.05, facing: 1, expression: p ? 'cheer' : 'excited'
        });
        if (p) {
          const lift = Math.min(1, this.actTimer / 1.42);
          ctx.save();
          ctx.translate(738, 387 - (1 - (1-lift)**3) * 189 + Math.sin(t * 4) * 5);
          ctx.rotate(Math.sin(t * 3) * .08);
          ctx.fillStyle = '#fffbeb'; ctx.strokeStyle = '#b7484d'; ctx.lineWidth = 5;
          G.Art.drawRoundedRect(ctx, -76, -50, 152, 100, 13); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-74, -45); ctx.lineTo(0, 11); ctx.lineTo(74, -45); ctx.stroke();
          G.Art.drawHeart(ctx, 0, 6, 22, '#f34868');
          ctx.restore();
        }
      }
      if (this.act === 3) {
        const p = Math.min(1, this.actTimer / 1.05);
        const gap = 92 + 368 * (1 - p)**2;
        const hop = Math.abs(Math.sin(p * Math.PI * 3)) * 22;
        G.WorldArt.drawParentDalsu(ctx, 'mom', 640-gap, 534-hop, t, { scale: 1.9, facing: 1, hugging: p > .7 });
        G.WorldArt.drawParentDalsu(ctx, 'dad', 640+gap, 534-hop, t, { scale: 1.95, facing: -1, hugging: p > .7 });
        G.Art.drawDalsu(ctx, 640, 543, { time: t, scale: 1.7, expression: 'cheer' });
        if (p >= .8 && family.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (this.actTimer - .84) / .65);
          ctx.drawImage(family, 0, 0, W, H);
          ctx.restore();
        }
      }
      // Light motes drift around the illustration without obscuring the faces.
      for (let i = 0; i < 32; i++) {
        const x = (i * 157 + 37) % W + Math.sin(t + i) * 20;
        if (this.act === 3 && x > 205 && x < 1075) continue;
        const y = 708 - (i * 127 + t * (13 + i % 6)) % 700;
        ctx.save();
        ctx.globalAlpha = .5 + .46 * Math.sin(t * 2 + i);
        G.Art.drawStar(ctx, x, y, 4, 5 + (i % 5), 2, '#fff7b3');
        ctx.restore();
      }
    },

    draw(ctx) {
      const t = this.time;
      if (this.act === 4) this.drawAct4RainbowCard(ctx, t);
      else if (this.act === 5) this.drawAct5LegendCardDescent(ctx, t);
      else this.drawIsland(ctx, t);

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
