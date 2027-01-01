window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  const INT_TABS = [
    { id: 'wallpaper', ownedKey: 'ownedWallpapers', label: '🎨 벽지' },
    { id: 'floor', ownedKey: 'ownedFloors', label: '🪵 바닥' },
    { id: 'bed', ownedKey: 'ownedBeds', label: '🛏️ 침대' },
    { id: 'window', ownedKey: 'ownedWindows', label: '🪟 창문' },
    { id: 'furniture', ownedKey: 'ownedFurniture', label: '🪑 가구' },
    { id: 'decor', ownedKey: 'ownedDecor', label: '🧸 소품' }
  ];

  function navigateInterior2D(currentIdx, dir, totalCount) {
    if (totalCount <= 1) return 0;
    if (dir === 'left') return (currentIdx - 1 + totalCount) % totalCount;
    if (dir === 'right') return (currentIdx + 1) % totalCount;
    const nodes = Array.from(document.querySelectorAll('.shelf-tile[data-nav-idx]'));
    if (nodes.length < 2) {
      const step = 3;
      return dir === 'down'
        ? Math.min(totalCount - 1, currentIdx + step)
        : Math.max(0, currentIdx - step);
    }
    const boxes = nodes.map((el) => {
      const r = el.getBoundingClientRect();
      return { idx: Number(el.dataset.navIdx), cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
    }).filter((b) => b.w > 0 && b.h > 0);
    const cur = boxes.find((b) => b.idx === currentIdx);
    if (!cur) return dir === 'down' ? Math.min(totalCount - 1, currentIdx + 3) : Math.max(0, currentIdx - 3);
    const wantDown = dir === 'down';
    const cands = boxes.filter((b) => (wantDown ? b.cy > cur.cy + 14 : b.cy < cur.cy - 14));
    if (cands.length > 0) {
      const nearestDy = Math.min(...cands.map((b) => Math.abs(b.cy - cur.cy)));
      const row = cands.filter((b) => Math.abs(Math.abs(b.cy - cur.cy) - nearestDy) < 28);
      row.sort((a, b) => Math.abs(a.cx - cur.cx) - Math.abs(b.cx - cur.cx));
      return row[0].idx;
    }
    const extCy = wantDown ? Math.min(...boxes.map((b) => b.cy)) : Math.max(...boxes.map((b) => b.cy));
    const wrap = boxes.filter((b) => Math.abs(b.cy - extCy) < 28);
    wrap.sort((a, b) => Math.abs(a.cx - cur.cx) - Math.abs(b.cx - cur.cx));
    return wrap[0].idx;
  }

  /* =====================================================================
   * 1. DALSU'S HOUSE SCENE (🏡 달수의 집 — 꾸민 방 + 옷장 + 집 꾸미기!)
   * ===================================================================== */
  const HomeScene = {
    time: 0,
    x: 240,
    y: 590,
    vy: 0,
    facing: 1,
    walking: false,
    walkTarget: null,
    targetAction: null,
    reactTimer: 0,
    reactExpr: 'happy',
    reactBubble: '',
    decorOpen: false,
    decorTabIdx: 0,
    decorSelIdx: 0,
    visitor: null,
    visitorLine: '',
    visitorLineTimer: 0,
    visitorGifted: false,
    photoFlash: 0,
    photoCardTimer: 0,
    rankModalOpen: false,
    roomParticles: [],
    celebrationFx: [],

    enter(opts = {}) {
      this.time = 0;
      this.y = 590;
      this.vy = 0;
      this.walkTarget = null;
      this.targetAction = null;
      this.reactTimer = 0;
      this.decorOpen = false;
      this.rankModalOpen = false;
      this.photoFlash = 0;
      this.photoCardTimer = 0;
      this.celebrationFx = [];
      this.visitor = null;
      this.visitorLine = '';
      this.visitorLineTimer = 0;
      this.visitorGifted = false;
      if (opts.fromWardrobe) this.x = 1050;
      else if (opts.fromCooking) this.x = 520;
      else this.x = 210;

      // Seed gentle floating room ambiance particles!
      this.roomParticles = Array.from({ length: 18 }, () => ({
        x: 90 + Math.random() * (W - 180),
        y: 120 + Math.random() * 440,
        vy: 14 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        r: 4 + Math.random() * 4
      }));

      // Automatically claim any reached House Rank Milestone rewards!
      this.checkAndCelebrateMilestones();

      // At House Lv.2+, a friendly Village Neighbor has a cozy chance to drop by for a visit!
      const rep = G.Data.getHouseReport(G.state.house);
      if (rep.rank.lv >= 2 && G.Neighbors && Math.random() < 0.65) {
        this.spawnVisitor(false);
      }

      G.UI.hideOverlay();
      G.Audio.playBgm('village');
      this.setRoomHints();
    },

    spawnCelebration(x, y, count = 24) {
      const cols = ['#fde047', '#fb7185', '#38bdf8', '#34d399', '#c084fc'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 190;
        this.celebrationFx.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
          color: cols[i % cols.length],
          kind: i % 2 === 0 ? 'heart' : 'star',
          life: 1.0 + Math.random() * 0.6
        });
      }
    },

    checkAndCelebrateMilestones() {
      if (!G.Data.claimHouseRankRewards) return;
      const newly = G.Data.claimHouseRankRewards(G.state);
      if (newly.length > 0) {
        G.Data.saveState(G.state, { manual: true });
        G.UI.updateHUD();
        G.Audio.sfx.craftDone();
        G.Input.vibrate(240, 0.5, 0.6);
        this.spawnCelebration(640, 320, 36);
        const top = newly[newly.length - 1];
        const sum = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 우리 집 등급 달성!! 「${top.emoji} ${top.name}」 축하 보너스 +${sum}원!! ✨`, 4200);
      }
    },

    spawnVisitor(fromButton = true) {
      if (!G.Neighbors || !G.Neighbors.LIST.length) return;
      const list = G.Neighbors.LIST;
      const pick = this.visitor
        ? list[(list.findIndex((n) => n.id === this.visitor.id) + 1) % list.length]
        : list[Math.floor(Math.random() * list.length)];
      this.visitor = {
        id: pick.id,
        nb: pick,
        x: 640,
        y: 590,
        facing: -1,
        targetX: 640,
        waitTimer: 1.2
      };
      this.visitorGifted = false;
      this.visitorLine = G.Neighbors.getHousePraise(pick, G.state);
      this.visitorLineTimer = 4.5;
      if (fromButton) {
        G.Audio.sfx.buy();
        this.spawnCelebration(640, 520, 20);
        G.UI.toast(`🎉 이웃 친구 ${pick.emoji} ${pick.name}(이)가 달수 집에 놀러 왔어요!`);
      }
    },

    interactVisitor() {
      if (!this.visitor || !G.Neighbors) return;
      const nb = this.visitor.nb;
      this.visitor.facing = this.x >= this.visitor.x ? 1 : -1;
      if (!this.visitorGifted) {
        this.visitorGifted = true;
        const rep = G.Data.getHouseReport(G.state.house);
        const giftCoins = 15 + rep.rank.lv * 5;
        G.state.money += giftCoins;
        G.Neighbors.addHeart(G.state, nb.id);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.spawnCelebration(this.visitor.x, 510, 22);
        this.visitorLine = `집들이 선물이야! +${giftCoins}원! 우리 집 진짜 멋져!! 💖`;
        this.visitorLineTimer = 4.2;
        G.UI.toast(`🎁 ${nb.emoji} ${nb.name}의 집들이 선물 +${giftCoins}원! (친밀도 ♥ UP!)`);
      } else {
        const lines = nb.visitLines || [G.Neighbors.getHousePraise(nb, G.state)];
        this.visitorLine = lines[Math.floor(Math.random() * lines.length)];
        this.visitorLineTimer = 3.8;
        G.Audio.sfx.uiOk();
        this.spawnCelebration(this.visitor.x, 510, 10);
      }
    },

    takeHousePhoto() {
      this.photoFlash = 0.55;
      this.photoCardTimer = 3.6;
      this.reactTimer = 2.8;
      this.reactExpr = 'cheer';
      this.reactBubble = '찰칵!! 예쁘게 꾸민 우리 집 기념사진!! 📸✨';
      G.Audio.sfx.camera();
      this.spawnCelebration(this.x, this.y - 60, 24);
    },

    openRankModal() {
      this.rankModalOpen = true;
      const rep = G.Data.getHouseReport(G.state.house);
      const claimed = G.state.houseMilestones || [];
      const html = `
        <div class="ui-card" style="max-width:760px;">
          <div class="ui-header">
            <div class="ui-title">🏆 ${G.state.slotName || '달수'}의 집 꾸미기 등급표 (${rep.score}점)</div>
            <button class="ui-close-btn" id="rank-close" type="button">○ 닫기</button>
          </div>
          <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
            <div style="background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:18px;font-weight:900;color:#b45309;">${rep.rank.emoji} 현재 등급: ${rep.rank.name} (Lv.${rep.rank.lv})</div>
                <div style="font-size:13px;font-weight:800;color:#475569;">아늑함 점수 <b>${rep.score}점</b> · 인테리어 수집 <b>${rep.ownedCount}/${rep.totalCatalog}종</b>${rep.matchedSet ? ` · ✨ <b>${rep.matchedSet.title}</b> (+${rep.setBonus}점!)` : ''}</div>
              </div>
              <button id="rank-go-interior" class="ui-tab active" type="button">🛋️ 인테리어 가게 가기</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;">
              ${G.Data.HOUSE_RANKS.map((r) => {
                const done = rep.rank.lv >= r.lv;
                const got = claimed.includes(r.lv);
                return `
                  <div style="border:2.5px solid ${done ? r.badgeColor : '#cbd5e1'};background:${done ? '#f0fdf4' : '#f8fafc'};border-radius:14px;padding:9px 11px;">
                    <div style="font-size:14px;font-weight:900;color:#1e293b;">${r.emoji} Lv.${r.lv} ${r.name}</div>
                    <div style="font-size:12px;font-weight:800;color:#475569;margin-top:3px;">필요 점수: ${r.minScore}점</div>
                    <div style="font-size:12px;font-weight:900;color:${done ? '#15803d' : '#b45309'};margin-top:3px;">
                      ${r.reward === 0 ? '✓ 기본 달성!' : got ? `✅ 보상 +${r.reward}원 수령 완료!` : `🎁 달성 보상: +${r.reward}원`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div style="font-size:12.5px;font-weight:800;color:#64748b;">
              💡 꿀팁: 인테리어 가게 상담실의 같은 테마 세트(2개 이상)를 맞추면 최대 +220점 보너스와 방 안 반짝이 효과가 켜져요!
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      document.getElementById('rank-close').onclick = () => { G.Audio.sfx.uiBack(); this.closeRankModal(); };
      document.getElementById('rank-go-interior').onclick = () => { G.Audio.sfx.uiOk(); this.rankModalOpen = false; G.switchScene('interior'); };
    },

    closeRankModal() {
      this.rankModalOpen = false;
      G.UI.hideOverlay();
      this.setRoomHints();
    },

    setRoomHints() {
      G.UI.setHints([
        { badge: '◀▶', cls: 'ds-dpad', label: '집 안 이동' },
        { badge: '✕', cls: 'ds-x', label: '놀기 / 옷장 / 나가기' },
        { badge: '△', cls: 'ds-tri', label: '우리집 꾸미기 (C)' },
        { badge: '□', cls: 'ds-sq', label: '귀여운 포즈 (X)' },
        { badge: '○', cls: 'ds-o', label: '점프 (Shift)' }
      ]);
    },

    getHotspots() {
      const h = G.state.house;
      const list = [
        { id: 'door', x: 96, label: '마을로 나가기', action: () => G.switchScene('village', { spawnAt: 'home' }) },
        { id: 'bed', x: 295, label: '침대에서 쉬기', action: () => this.interactBed() },
        { id: 'kitchen', x: 520, label: '요리하기! 🍳', action: () => G.switchScene('cooking') }
      ];
      if (h.furniture !== 'none') {
        list.push({ id: 'furniture', x: 740, label: '가구에서 놀기', action: () => this.interactFurniture() });
      }
      if (h.decor !== 'none') {
        list.push({ id: 'decor', x: 955, label: '소품 구경하기', action: () => this.interactDecor() });
      }
      if (this.visitor) {
        list.push({ id: 'visitor', x: this.visitor.x, label: `${this.visitor.nb.emoji} ${this.visitor.nb.name}랑 인사!`, action: () => this.interactVisitor() });
      }
      list.push({
        id: 'wardrobe',
        x: 1146,
        label: '내 옷장 열기',
        action: () => G.switchScene('wardrobe', { returnTo: 'home' })
      });
      return list;
    },

    getNearbyHotspot() {
      let best = null;
      let minD = 96;
      for (const sp of this.getHotspots()) {
        const d = Math.abs(this.x - sp.x);
        if (d < minD) { minD = d; best = sp; }
      }
      return best;
    },

    interactBed() {
      const bedId = G.state.house.bed;
      const healMap = { simple_bed: 3, berry_bed: 5, cloud_bed: 7, cat_sofa_bed: 9, princess_bed: 999 };
      const heal = healMap[bedId] || 3;
      const wasHurt = G.state.energy < G.state.maxEnergy;
      if (wasHurt) {
        G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + heal);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
      }
      this.reactTimer = 2.8;
      this.reactExpr = 'bed';
      this.reactBubble = wasHurt
        ? (heal >= 999 ? '공주 침대에서 꿀잠! 에너지 풀 회복!! 👑💤' : `폭신한 침대에서 낮잠! 에너지 +${heal} 회복 ♡`)
        : '내 침대 정말 폭신폭신해~ 포근해 ♡';
      this.spawnCelebration(this.x, this.y - 60, 14);
      G.Audio.sfx.peach();
    },

    interactFurniture() {
      const id = G.state.house.furniture;
      this.reactTimer = 2.6;
      if (id === 'game_tv') {
        this.reactExpr = 'excited';
        this.reactBubble = '우와! 집에서 신나게 게임한다! 🎮✨';
        G.Audio.sfx.coin();
      } else if (id === 'berry_table') {
        this.reactExpr = 'eating';
        this.reactBubble = '냠냠! 딸기 케이크 너무 달콤해! 🍰♡';
        G.Audio.sfx.snack();
      } else if (id === 'pink_vanity') {
        this.reactExpr = 'happy';
        this.reactBubble = '거울아 거울아~ 오늘 코디 어때? 🪞✨';
        G.Audio.sfx.uiOk();
      } else {
        this.reactExpr = 'aha';
        this.reactBubble = '재밌는 동화책이 가득 꽂혀 있어! 📚💡';
        G.Audio.sfx.bookAha();
      }
    },

    interactDecor() {
      const id = G.state.house.decor;
      this.reactTimer = 2.6;
      this.reactExpr = 'cheer';
      const lines = {
        teddy: '왕곰돌이 친구 꼬옥 안아줄게! 🧸♡',
        flower_pot: '꽃 향기가 솔솔~ 기분이 좋아져! 🌸',
        cat_tower: '쉿! 아기 고양이가 낮잠 자고 있어! 🐱',
        balloons: '와아 파티 풍선이 둥실둥실! 🎈✨',
        trophy_shelf: '내가 동굴에서 모은 황금 보물들이야! 🏆✨'
      };
      this.reactBubble = lines[id] || '우리 집 정말 예쁘다! ✨';
      G.Audio.sfx.uiOk();
    },

    // ---- In-House Owned Interior Decorator Panel (△ button) ----
    openDecorator() {
      this.decorOpen = true;
      this.decorSelIdx = 0;
      this.renderDecorator();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '카테고리 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '선택' },
        { badge: '✕', cls: 'ds-x', label: '우리집에 적용!' },
        { badge: '○', cls: 'ds-o', label: '꾸미기 닫기 (Esc)' }
      ]);
    },

    closeDecorator() {
      this.decorOpen = false;
      G.UI.hideOverlay();
      this.setRoomHints();
    },

    getOwnedDecorItems() {
      const tab = INT_TABS[this.decorTabIdx];
      const ownedIds = G.state.house[tab.ownedKey] || [];
      return G.Data.INTERIOR_CATALOG[tab.id].filter((it) => ownedIds.includes(it.id));
    },

    applyDecorItem() {
      const tab = INT_TABS[this.decorTabIdx];
      const items = this.getOwnedDecorItems();
      const item = items[this.decorSelIdx];
      if (!item) return;
      G.state.house[tab.id] = item.id;
      G.Data.saveState(G.state);
      G.Audio.sfx.buy();
      this.spawnCelebration(640, 380, 20);
      G.UI.toast(`🏡 '${item.name}'(으)로 우리 집을 꾸몄어요!`);
      this.checkAndCelebrateMilestones();
      this.renderDecorator();
    },

    renderOverlay() {
      if (this.decorOpen) this.renderDecorator();
      else if (this.rankModalOpen) this.openRankModal();
    },

    renderDecorator() {
      const tab = INT_TABS[this.decorTabIdx];
      const items = this.getOwnedDecorItems();
      if (this.decorSelIdx >= items.length) this.decorSelIdx = 0;
      const equippedId = G.state.house[tab.id];

      const html = `
        <div class="ui-card compact-bottom" style="max-width:940px;">
          <div class="ui-header">
            <div class="ui-title">🛋️ 우리 집 꾸미기 (보유 인테리어)</div>
            <div class="ui-tabs">
              ${INT_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.decorTabIdx ? 'active' : ''}" data-dtab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="decor-close" type="button">○ 닫기</button>
          </div>
          <div class="compact-shelf-body">
            <div class="shelf-grid" style="grid-template-columns:repeat(auto-fill,minmax(122px,1fr));">
              ${items.map((item, i) => {
                const eq = item.id === equippedId;
                return `
                  <button class="shelf-tile ${i === this.decorSelIdx ? 'selected' : ''} ${eq ? 'state-equipped' : 'state-owned'}" data-nav-idx="${i}" type="button">
                    <div class="tile-top-row">
                      <span class="tile-tag ${eq ? 'tag-equipped' : 'tag-owned'}">${eq ? '★ 적용 중' : '✓ 보유'}</span>
                    </div>
                    <canvas class="tile-thumb" id="home-decor-thumb-${i}" width="160" height="120"></canvas>
                    <div class="tile-name">${item.name}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      items.forEach((item, i) => {
        const cv = document.getElementById(`home-decor-thumb-${i}`);
        if (cv) G.HomeArt.drawInteriorThumb(cv.getContext('2d'), tab.id, item, this.time);
      });
      document.getElementById('decor-close').onclick = () => { G.Audio.sfx.uiBack(); this.closeDecorator(); };
      document.querySelectorAll('[data-dtab]').forEach((btn) => {
        btn.onclick = () => {
          this.decorTabIdx = Number(btn.dataset.dtab);
          this.decorSelIdx = 0;
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        };
      });
      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((tile) => {
        tile.onclick = () => {
          this.decorSelIdx = Number(tile.dataset.navIdx);
          this.applyDecorItem();
        };
      });
    },

    update(dt) {
      this.time += dt;
      if (this.reactTimer > 0) this.reactTimer -= dt;
      if (this.photoFlash > 0) this.photoFlash = Math.max(0, this.photoFlash - dt);
      if (this.photoCardTimer > 0) this.photoCardTimer = Math.max(0, this.photoCardTimer - dt);
      if (this.visitorLineTimer > 0) this.visitorLineTimer = Math.max(0, this.visitorLineTimer - dt);

      // Update gentle room ambiance particles & celebration bursts!
      for (const rp of this.roomParticles) {
        rp.y += rp.vy * dt;
        rp.x += Math.sin(this.time * 1.8 + rp.phase) * 14 * dt;
        if (rp.y > 580) { rp.y = 110; rp.x = 90 + Math.random() * (W - 180); }
      }
      this.celebrationFx.forEach((c) => {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 260 * dt; c.life -= dt;
      });
      this.celebrationFx = this.celebrationFx.filter((c) => c.life > 0);

      // Visiting neighbor strolling gently around Dalsu's house!
      if (this.visitor) {
        const v = this.visitor;
        const d = v.targetX - v.x;
        if (Math.abs(d) > 8) {
          v.x += Math.sign(d) * 58 * dt;
          v.facing = d > 0 ? 1 : -1;
          v.walking = true;
        } else {
          v.walking = false;
          v.waitTimer -= dt;
          if (v.waitTimer <= 0) {
            v.waitTimer = 2.4 + Math.random() * 2.4;
            v.targetX = 340 + Math.random() * 580;
          }
        }
      }

      if (this.rankModalOpen) {
        if (G.Input.justPressed.cancel || G.Input.justPressed.confirm) {
          G.Audio.sfx.uiBack();
          this.closeRankModal();
        }
        return;
      }

      if (this.decorOpen) {
        const items = this.getOwnedDecorItems();
        if (G.Input.justPressed.prevTab) {
          this.decorTabIdx = (this.decorTabIdx - 1 + INT_TABS.length) % INT_TABS.length;
          this.decorSelIdx = 0;
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.justPressed.nextTab) {
          this.decorTabIdx = (this.decorTabIdx + 1) % INT_TABS.length;
          this.decorSelIdx = 0;
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.menuDir.left) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'left', items.length);
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.menuDir.right) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'right', items.length);
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.menuDir.down) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'down', items.length);
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.menuDir.up) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'up', items.length);
          G.Audio.sfx.uiMove();
          this.renderDecorator();
        } else if (G.Input.justPressed.confirm) {
          this.applyDecorItem();
        } else if (G.Input.justPressed.cancel || G.Input.justPressed.special) {
          G.Audio.sfx.uiBack();
          this.closeDecorator();
        }
        return;
      }

      let move = 0;
      if (G.Input.held.left) move -= 1;
      if (G.Input.held.right) move += 1;
      if (move !== 0) {
        this.walkTarget = null;
        this.targetAction = null;
        this.x += move * 320 * dt;
        this.facing = move > 0 ? 1 : -1;
        this.walking = true;
      } else if (this.walkTarget !== null) {
        const diff = this.walkTarget - this.x;
        if (Math.abs(diff) < 12) {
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
          this.x += dir * 380 * dt;
          this.facing = dir;
          this.walking = true;
        }
      } else {
        this.walking = false;
      }
      this.x = Math.max(92, Math.min(W - 92, this.x));

      if (G.Input.justPressed.cancel && this.y >= 590) {
        this.vy = -420;
        G.Audio.sfx.flutter();
      }
      this.vy += 1280 * dt;
      this.y += this.vy * dt;
      if (this.y > 590) { this.y = 590; this.vy = 0; }

      if (G.Input.justPressed.special) {
        G.Audio.sfx.uiOk();
        this.openDecorator();
        return;
      }

      if (G.Input.justPressed.action) {
        this.takeHousePhoto();
      }

      if (G.Input.justPressed.confirm) {
        const near = this.getNearbyHotspot();
        if (near) {
          G.Audio.sfx.uiOk();
          near.action();
        } else {
          G.UI.toast('침대, 가구, 소품, 내 옷장 또는 문 앞으로 걸어가 보세요!');
        }
      }
    },

    onCanvasClick(cx, cy) {
      if (this.decorOpen || this.rankModalOpen) return;
      // Top-center Pride Bar Buttons: [🏆 등급표] [🛋️ 꾸미기] [🎉 친구초대] [📸 자랑]
      if (cy >= 12 && cy <= 64) {
        if (cx >= 340 && cx <= 595) {
          G.Audio.sfx.uiOk();
          this.openRankModal();
          return;
        }
        if (cx >= 602 && cx <= 724) {
          G.Audio.sfx.uiOk();
          this.openDecorator();
          return;
        }
        if (cx >= 730 && cx <= 854) {
          this.spawnVisitor(true);
          return;
        }
        if (cx >= 860 && cx <= 964) {
          this.takeHousePhoto();
          return;
        }
      }
      for (const sp of this.getHotspots()) {
        if (Math.abs(cx - sp.x) < 105 && cy > 250 && cy < 620) {
          if (Math.abs(this.x - sp.x) < 100) {
            G.Audio.sfx.uiOk();
            sp.action();
          } else {
            this.walkTarget = sp.x;
            this.targetAction = sp.action;
            G.Audio.sfx.uiMove();
          }
          return;
        }
      }
      this.walkTarget = Math.max(92, Math.min(W - 92, cx));
      this.targetAction = null;
    },

    draw(ctx) {
      const t = this.time;
      G.HomeArt.drawHouseRoom(ctx, G.state.house, t);

      const rep = G.Data.getHouseReport(G.state.house);

      // Dreamy Room Ambiance Particles (floating petals / galaxy stars / golden sparkles for proud decorated rooms!)
      if (rep.ambiance !== 'none') {
        for (const rp of this.roomParticles) {
          ctx.save();
          ctx.globalAlpha = 0.68;
          if (rep.ambiance === 'stars') {
            G.Art.drawStar(ctx, rp.x, rp.y, 4, rp.r + 2, rp.r * 0.45, '#fde047');
          } else if (rep.ambiance === 'petals') {
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r + 2, rp.r * 0.6, t + rp.phase, 0, Math.PI * 2); ctx.fill();
          } else if (rep.ambiance === 'blossoms') {
            G.Art.drawHeart(ctx, rp.x, rp.y, rp.r + 1, '#f9a8d4');
          } else {
            G.Art.drawStar(ctx, rp.x, rp.y, 4, rp.r + 1, rp.r * 0.4, '#fef08a');
          }
          ctx.restore();
        }
      }

      // Top-Center House Pride Rank Bar + Quick Action Pills!
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.95)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.2;
      G.Art.drawRoundedRect(ctx, 340, 14, 255, 48, 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = rep.rank.badgeColor;
      ctx.font = '900 14.5px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${rep.rank.emoji} ${rep.rank.name} · ${rep.score}점`, 467, 36);
      ctx.fillStyle = '#475569';
      ctx.font = '800 11.5px "Malgun Gothic", sans-serif';
      ctx.fillText(rep.matchedSet ? `✨ ${rep.matchedSet.title}` : '🏆 터치해서 등급표 보기', 467, 53);

      const drawTopPill = (x, w, bg, col, label) => {
        ctx.fillStyle = bg; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
        G.Art.drawRoundedRect(ctx, x, 16, w, 44, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col; ctx.font = '900 14px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, 43);
      };
      drawTopPill(602, 122, '#fce7f3', '#be185d', '🛋️ 꾸미기(△)');
      drawTopPill(730, 124, '#dcfce7', '#166534', '🎉 친구초대');
      drawTopPill(860, 104, '#fef3c7', '#b45309', '📸 자랑(□)');
      ctx.restore();

      // Draw Visiting Village Neighbor inside Dalsu's House!
      if (this.visitor && G.Neighbors) {
        const v = this.visitor;
        G.Neighbors.drawNeighbor(ctx, v.id, v.x, v.y, {
          time: t, scale: 1.15, facing: v.facing, walking: v.walking, happy: this.visitorLineTimer > 0
        });
        if (this.visitorLineTimer > 0 && this.visitorLine) {
          G.Art.drawSpeechBubble(ctx, v.x, v.y - 122, `${v.nb.emoji} ${this.visitorLine}`, {
            bg: '#fffbeb', border: '#f59e0b', color: '#92400e', fontSize: 15
          });
        }
      }

      // Prompt above nearest interactive object
      if (!this.decorOpen) {
        const near = this.getNearbyHotspot();
        if (near) {
          G.Art.drawSpeechBubble(ctx, near.x, 305 + Math.sin(t * 6) * 5, `[✕] ${near.label}`, {
            bg: '#fef08a', border: '#b45309', color: '#78350f', fontSize: 16
          });
        }
      }

      // Draw Dalsu walking inside her cozy house!
      const expr = this.reactTimer > 0 ? this.reactExpr : 'happy';
      G.Art.drawDalsu(ctx, this.x, this.y, {
        time: t,
        scale: 1.32,
        facing: this.facing,
        walking: this.walking,
        jumping: this.y < 588,
        expression: expr
      });

      if (this.reactTimer > 0 && this.reactBubble) {
        G.Art.drawSpeechBubble(ctx, this.x, this.y - 126, this.reactBubble, {
          bg: '#fff1f2', border: '#ec4899', color: '#9d174d', fontSize: 16
        });
      }

      // Celebration sparkles/hearts burst!
      for (const c of this.celebrationFx) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        if (c.kind === 'heart') G.Art.drawHeart(ctx, c.x, c.y, 10, c.color);
        else G.Art.drawStar(ctx, c.x, c.y, 5, 10, 4.5, c.color);
        ctx.restore();
      }

      // Cute Polaroid Pride Stamp & Camera Flash when snapping a House Photo!
      if (this.photoCardTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, this.photoCardTimer * 1.4);
        ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
        ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, 410, 624, 460, 68, 20); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d'; ctx.font = '900 18px "Malgun Gothic", sans-serif';
        ctx.fillText(`📸 ${G.state.slotName || '달수'}의 달수 집 · ${rep.rank.emoji} ${rep.rank.name}`, 640, 653);
        ctx.fillStyle = '#475569'; ctx.font = '800 14px "Malgun Gothic", sans-serif';
        ctx.fillText(`아늑함 ${rep.score}점 · 인테리어 ${rep.ownedCount}종 수집 ✨`, 640, 677);
        ctx.restore();
      }
      if (this.photoFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${this.photoFlash * 1.3})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  };

  /* =====================================================================
   * 2. INTERIOR DESIGN SHOP + CONSULTATION ROOM (🛋️ 인테리어 가게 & 상담실)
   * ===================================================================== */
  const InteriorShopScene = {
    time: 0,
    tabIdx: 0,
    selIdx: 0,
    tipIdx: 0,
    orderedEntries: [],
    roomPreviewCtx: null,
    consultCtx: null,
    consultBubble: '어서 오세요! 상담실에서 예쁜 방을 같이 골라봐요! ✨',
    consultPreviewHouse: null,
    consultPreviewTitle: '',

    enter() {
      this.time = 0;
      this.tabIdx = 0;
      this.selIdx = 0;
      this.consultPreviewHouse = null;
      this.consultPreviewTitle = '';
      this.consultBubble = '어서 오세요! 달수의 집을 어떻게 꾸며볼까요? 🏡✨';
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '인테리어 종류 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '사기 / 바로 적용 (Enter)' },
        { badge: '□', cls: 'ds-sq', label: '상담실 추천 받기 (X)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },

    buildOrderedSections() {
      const tab = INT_TABS[this.tabIdx];
      const list = G.Data.INTERIOR_CATALOG[tab.id] || [];
      const ownedIds = G.state.house[tab.ownedKey] || [];
      const eqId = G.state.house[tab.id];
      const unowned = [];
      const owned = [];
      list.forEach((item) => {
        const isOwned = ownedIds.includes(item.id);
        const st = { owned: isOwned, equipped: eqId === item.id };
        if (isOwned) owned.push({ item, st });
        else unowned.push({ item, st });
      });
      const ordered = [];
      unowned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
      owned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
      this.orderedEntries = ordered;
      return { tab, unowned, owned, ordered };
    },

    getSelectedEntry() {
      if (!this.orderedEntries.length) this.buildOrderedSections();
      return this.orderedEntries[this.selIdx] || this.orderedEntries[0];
    },

    consultDesigner() {
      const tips = G.Data.DESIGNER_TIPS;
      const tip = tips[this.tipIdx % tips.length];
      this.tipIdx = (this.tipIdx + 1) % tips.length;
      this.consultBubble = `${tip.title} ${tip.line}`;
      // Show full coordinated room concept in preview WITHOUT switching user's current tab!
      this.consultPreviewHouse = Object.assign({}, G.state.house, tip.themeHouse);
      this.consultPreviewTitle = `✨ 상담 추천: ${tip.title}`;
      G.Audio.sfx.bookAha();
      this.renderOverlay();
    },

    buyOrApply() {
      const tab = INT_TABS[this.tabIdx];
      const entry = this.getSelectedEntry();
      if (!entry) return;
      const { item, st } = entry;
      const s = G.state;

      if (st.owned) {
        s.house[tab.id] = item.id;
        G.Data.saveState(s);
        G.Audio.sfx.uiOk();
        this.consultBubble = `짜잔! '${item.name}'(으)로 달수 집을 바꿨어요! 🏡✨`;
        this.renderOverlay();
        return;
      }

      if (s.money < item.price) {
        G.Audio.sfx.error();
        G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요! 동굴 모험에서 모아볼까요?`);
        return;
      }

      s.money -= item.price;
      s.house[tab.ownedKey].push(item.id);
      s.house[tab.id] = item.id;
      this.consultPreviewHouse = null;
      this.consultPreviewTitle = '';
      G.Data.saveState(s);
      G.UI.updateHUD();
      G.Audio.sfx.buy();
      const newly = G.Data.claimHouseRankRewards ? G.Data.claimHouseRankRewards(s) : [];
      if (newly.length > 0) {
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        const top = newly[newly.length - 1];
        const bonus = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 +${bonus}원!! ✨`, 4200);
      }
      const rep = G.Data.getHouseReport(s.house);
      this.consultBubble = `최고의 선택이에요!! '${item.name}' 배치 완료! (현재 ${rep.rank.emoji} ${rep.rank.name} · ${rep.score}점!) 💖`;
      this.renderOverlay();
      const newIdx = this.orderedEntries.findIndex((e) => e.item.id === item.id);
      if (newIdx >= 0 && newIdx !== this.selIdx) {
        this.selIdx = newIdx;
        this.renderOverlay();
      }
    },

    renderTileHtml(entry) {
      const { item, st, navIdx } = entry;
      const canBuy = !st.owned && G.state.money >= item.price;
      const cls = ['shelf-tile'];
      if (navIdx === this.selIdx) cls.push('selected');
      if (st.equipped) cls.push('state-equipped');
      else if (st.owned) cls.push('state-owned');
      else if (canBuy) cls.push('state-canbuy');
      else cls.push('state-locked');

      let tagHtml = '';
      if (st.equipped) tagHtml = '<span class="tile-tag tag-equipped">★ 배치 중</span>';
      else if (st.owned) tagHtml = '<span class="tile-tag tag-owned">✓ 보유</span>';
      else if (canBuy) tagHtml = `<span class="tile-tag tag-buy">🪙 ${item.price}원</span>`;
      else tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.price}원</span>`;

      return `
        <button class="${cls.join(' ')}" data-nav-idx="${navIdx}" type="button">
          <div class="tile-top-row">${tagHtml}</div>
          <canvas class="tile-thumb" id="int-thumb-${navIdx}" width="160" height="120"></canvas>
          <div class="tile-name">${item.name}</div>
        </button>
      `;
    },

    renderOverlay() {
      const { tab, unowned, owned, ordered } = this.buildOrderedSections();
      if (this.selIdx >= ordered.length) this.selIdx = Math.max(0, ordered.length - 1);
      const selEntry = ordered[this.selIdx];
      const selItem = selEntry ? selEntry.item : null;
      const selSt = selEntry ? selEntry.st : null;

      let ctaCls = 'shop-cta-btn cta-buy';
      let ctaTxt = '✕ 구매하기';
      if (selItem && selSt) {
        if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = '★ 지금 달수 집에 배치됨'; }
        else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = '🏡 달수 집에 바로 배치! (✕)'; }
        else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🛒 ${selItem.price}원에 사고 배치! (✕)`; }
        else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`; }
      }

      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">🛋️ 인테리어 가게 <span class="shop-count-pill">수집 ${owned.length}/${ordered.length} · 🪙 ${G.state.money}원</span></div>
            <div class="ui-tabs">
              ${INT_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="int-close" type="button">○ 나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview interior-left-pane">
              <div class="preview-stage-title">${this.consultPreviewTitle || '🏡 달수의 집 미리보기'}</div>
              <canvas id="int-room-preview" class="preview-canvas-room" width="260" height="146"></canvas>

              <div class="preview-meta-col">
                <div class="preview-detail-box" style="padding:5px 7px;">
                  <div class="preview-item-title">${selItem ? `${selItem.emoji} ${selItem.name}` : ''}</div>
                  <div class="preview-item-desc">${selItem ? selItem.desc : ''}</div>
                </div>
              </div>

              <div class="consult-box">
                <div class="consult-head">
                  <span>💬 인테리어 상담실</span>
                  <button id="int-consult-btn" class="mini-consult-btn" type="button">추천 듣기 (□)</button>
                </div>
                <div class="consult-row">
                  <canvas id="int-consult-canvas" width="92" height="72" class="consult-canvas"></canvas>
                  <div class="consult-speech">${this.consultBubble}</div>
                </div>
              </div>

              <button id="int-buy-btn" class="${ctaCls}" type="button">${ctaTxt}</button>
            </div>

            <div class="shelf-scroll">
              <div class="shelf-section">
                <div class="shelf-section-head head-new">
                  <span>🛋️ 인테리어 쇼룸 (새 상품)</span>
                  <span class="shelf-sub-count">${unowned.length}개</span>
                </div>
                ${unowned.length > 0 ? `
                  <div class="shelf-grid">
                    ${unowned.map((e) => this.renderTileHtml(e)).join('')}
                  </div>
                ` : '<div class="shelf-all-done">🎉 이 코너의 인테리어를 모두 모았어요! ✨</div>'}
              </div>

              ${owned.length > 0 ? `
                <div class="shelf-section">
                  <div class="shelf-section-head head-owned">
                    <span>✅ 내가 가진 인테리어 (누르면 바로 배치!)</span>
                    <span class="shelf-sub-count">${owned.length}개 보유</span>
                  </div>
                  <div class="shelf-grid">
                    ${owned.map((e) => this.renderTileHtml(e)).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      const rc = document.getElementById('int-room-preview');
      this.roomPreviewCtx = rc ? rc.getContext('2d') : null;
      const cc = document.getElementById('int-consult-canvas');
      this.consultCtx = cc ? cc.getContext('2d') : null;

      ordered.forEach((e) => {
        const cv = document.getElementById(`int-thumb-${e.navIdx}`);
        if (cv) G.HomeArt.drawInteriorThumb(cv.getContext('2d'), tab.id, e.item, this.time);
      });

      document.getElementById('int-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'interior' });
      };
      document.getElementById('int-buy-btn').onclick = () => this.buyOrApply();
      document.getElementById('int-consult-btn').onclick = () => this.consultDesigner();
      document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
        btn.onclick = () => {
          this.tabIdx = Number(btn.dataset.tab);
          this.selIdx = 0;
          this.consultPreviewHouse = null;
          this.consultPreviewTitle = '';
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        };
      });
      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((tile) => {
        tile.onclick = () => {
          const idx = Number(tile.dataset.navIdx);
          this.consultPreviewHouse = null;
          this.consultPreviewTitle = '';
          if (this.selIdx === idx) this.buyOrApply();
          else {
            this.selIdx = idx;
            G.Audio.sfx.uiMove();
            this.renderOverlay();
          }
        };
      });
      const actTile = document.querySelector('.shelf-tile.selected');
      if (actTile) actTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },

    moveSelection(dir) {
      const total = this.orderedEntries.length;
      if (total <= 1) return;
      const next = navigateInterior2D(this.selIdx, dir, total);
      if (next !== this.selIdx) {
        this.selIdx = next;
        this.consultPreviewHouse = null;
        this.consultPreviewTitle = '';
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      }
    },

    update(dt) {
      this.time += dt;
      if (G.Input.justPressed.prevTab) {
        this.tabIdx = (this.tabIdx - 1 + INT_TABS.length) % INT_TABS.length;
        this.selIdx = 0;
        this.consultPreviewHouse = null;
        this.consultPreviewTitle = '';
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      } else if (G.Input.justPressed.nextTab) {
        this.tabIdx = (this.tabIdx + 1) % INT_TABS.length;
        this.selIdx = 0;
        this.consultPreviewHouse = null;
        this.consultPreviewTitle = '';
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
        this.buyOrApply();
      } else if (G.Input.justPressed.action) {
        this.consultDesigner();
      } else if (G.Input.justPressed.cancel) {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'interior' });
      }
    },

    draw(ctx) {
      // Cozy pastel Interior Studio wallpaper behind modal
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(1, '#ede9fe');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Live Miniature Dalsu's House Preview (shows full Designer Concept or currently highlighted item!)
      if (this.roomPreviewCtx) {
        let previewHouse;
        if (this.consultPreviewHouse) {
          previewHouse = this.consultPreviewHouse;
        } else {
          const tab = INT_TABS[this.tabIdx];
          const entry = this.getSelectedEntry();
          previewHouse = Object.assign({}, G.state.house);
          if (entry) previewHouse[tab.id] = entry.item.id;
        }
        G.HomeArt.drawHouseRoom(this.roomPreviewCtx, previewHouse, this.time, {
          drawMiniDalsu: true,
          dalsuExpr: 'excited'
        });
      }

      // Live Mini Consultation Room showing Designer 선생님 at desk!
      if (this.consultCtx) {
        const cctx = this.consultCtx;
        cctx.clearRect(0, 0, 92, 72);
        cctx.fillStyle = '#fef9c3';
        cctx.fillRect(0, 0, 92, 72);
        G.HomeArt.drawDesigner(cctx, 46, 52, this.time, 0.72);
        // Consultation desk front
        cctx.fillStyle = '#d97706';
        cctx.fillRect(4, 58, 84, 14);
        cctx.strokeStyle = '#334155';
        cctx.lineWidth = 2;
        cctx.strokeRect(4, 58, 84, 14);
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.home = HomeScene;
  G.Scenes.interior = InteriorShopScene;
})(window.DalsuGame);
