window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  // Free visits share a gift allowance per friend for the current play session.
  const visitGifts = new WeakMap();

  const INT_TABS = [
    { id: 'wallpaper', ownedKey: 'ownedWallpapers', label: '🎨 벽지' },
    { id: 'floor', ownedKey: 'ownedFloors', label: '🪵 바닥' },
    { id: 'bed', ownedKey: 'ownedBeds', label: '🛏️ 침대' },
    { id: 'window', ownedKey: 'ownedWindows', label: '🪟 창문' },
    { id: 'furniture', ownedKey: 'ownedFurniture', label: '🪑 가구' },
    { id: 'decor', ownedKey: 'ownedDecor', label: '🧸 소품' },
    { id: 'light', ownedKey: 'ownedLights', label: '💡 조명' },
    { id: 'wallart', ownedKey: 'ownedWallarts', label: '🖼️ 벽장식' }
  ];

  const SHOP_INT_TABS_BASE = [
    { id: 'consult', ownedKey: null, label: '🎀 상담실' },
    { id: 'rooms', ownedKey: null, label: '🏗️ 방 확장' },
    ...INT_TABS
  ];
  const SHOP_INT_LEGEND_TAB = { id: 'legend', ownedKey: null, label: '👑 레전드' };

  function getInteriorShopTabs() {
    const hasLegend = !!(G.state && G.state.adventure && G.state.adventure.legendCard);
    return hasLegend
      ? [SHOP_INT_LEGEND_TAB, ...SHOP_INT_TABS_BASE]
      : [...SHOP_INT_TABS_BASE, SHOP_INT_LEGEND_TAB];
  }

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
   * 1. HARONG'S COZY 2D MULTI-ROOM HOUSE (🏡 2D 자유이동 + 4개 방 + 펫 + 홈파티!)
   * ===================================================================== */
  const FLOOR_MIN_X = 122;
  const FLOOR_MAX_X = 1158;
  const FLOOR_MIN_Y = 312;
  const FLOOR_MAX_Y = 648;


  // One room plan for the studio, house visit and checkout. Never change a save to preview it.
  function roomPlan(roomId, tipIdx, catalogTab = null) {
    const { house } = G.state;
    const tip = G.Data.DESIGNER_TIPS[tipIdx];
    const cfg = G.Data.getRoomConfig(house, roomId);
    const items = [];
    for (const tab of catalogTab ? [catalogTab] : INT_TABS) {
      if (tab.id === 'bed' && roomId !== 'living') continue;
      for (const item of G.Data.INTERIOR_CATALOG[tab.id]) {
        if (item.legendOnly || (!catalogTab && item.id !== tip.themeHouse[tab.id])) continue;
        const equipped = cfg[tab.id] === item.id;
        const owned = equipped || house[tab.ownedKey].includes(item.id);
        items.push({ tab, item, equipped, price: owned ? 0 : item.price });
      }
    }
    // The decorator browses alternatives in one category. Never offer them as a bundle.
    if (catalogTab) return { tip, items };
    const missing = items.filter(it => it.price > 0);
    const total = missing.reduce((n, it) => n + it.price, 0);
    const price = missing.length >= 2 ? Math.max(5, Math.round(total * 0.9 / 5) * 5) : total;
    return { tip, items, price, saved: total - price, count: missing.length };
  }

  function showMimiPreview({ roomId, plan, header, line, actions, single, move }) {
    const room = G.Data.HOUSE_ROOMS.find(r => r.id === roomId);
    const { house } = G.state;
    const cfg = G.Data.getRoomConfig(house, roomId);
    for (const { tab, item } of single ? [single] : plan.items) cfg[tab.id] = item.id;
    const preview = { ...house, rooms: { ...house.rooms, [roomId]: cfg } };
    const title = single ? single.item.name : plan.tip.shortName;
    G.UI.showOverlay(`
      <div class="ui-card mimi-card">
        <div class="ui-header">${header}</div>
        <div class="mimi-body">
          <div class="mimi-stage">
            <canvas id="mimi-room" width="1024" height="576" aria-label="${room.name} 미리보기"></canvas>
            <div class="mimi-picker">
              <button id="mimi-prev" aria-label="이전" type="button">◀</button>
              <strong>${single ? single.tab.label : plan.tip.emoji} ${title}</strong>
              <button id="mimi-next" aria-label="다음" type="button">▶</button>
            </div>
          </div>
          <div class="mimi-guide">
            <canvas id="mimi-face" width="540" height="495" aria-label="미미 실장"></canvas>
            <div class="mimi-speech" aria-live="polite">${line}</div>
            <div class="mimi-actions">${actions}</div>
          </div>
        </div>
      </div>`);
    document.getElementById('mimi-prev').onclick = () => move(-1);
    document.getElementById('mimi-next').onclick = () => move(1);
    const face = document.getElementById('mimi-face').getContext('2d');
    const scene = document.getElementById('mimi-room').getContext('2d');
    return (time, mood) => {
      if (scene.canvas.isConnected === false) return;
      face.clearRect(0, 0, 540, 495);
      G.HomeArt.drawMimiPortrait(face, time, mood);
      const actors = [{ y: 560, render: () => G.HomeArt.drawDesigner(scene, 345, 520, time, 1.26, mood) }];
      G.HomeArt.drawHouseRoom2D(scene, preview, roomId, time, actors, { drawMiniDalsu: true });
    };
  }

  const HomeScene = {
    time: 0,
    roomId: 'living',
    x: 240,
    y: 440,
    jumpZ: 0,
    jumpVz: 0,
    facing: 1,
    walking: false,
    walkTarget: null, // { x, y }
    targetAction: null,
    petX: 295,
    petY: 465,
    petFacing: 1,
    petHappyTimer: 0,
    reactTimer: 0,
    reactExpr: 'happy',
    reactBubble: '',
    decorOpen: false,
    decorTabIdx: 0,
    decorSelIdx: 0,
    decorCamT: 0,
    rankModalOpen: false,
    expandModalRoom: null,
    visitors: [], // supports 1 random neighbor OR all 5 during a Home / Cooking Party!
    partyActive: false,
    partyTimer: 0,
    partyDish: null,
    mimiVisit: null, // Mimi walks with the player between decorating sessions.
    roomParticles: [],
    celebrationFx: [],

    enter(opts = {}) {
      this.time = 0;
      this.albumWorld = 0;
      this.reading = null;
      const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms))
        ? G.state.house.unlockedRooms : ['living'];
      if (opts.roomId && unlocked.includes(opts.roomId)) {
        this.roomId = opts.roomId;
      } else if (opts.fromWardrobe) {
        this.roomId = 'living';
      } else if (opts.fromCooking) {
        this.roomId = unlocked.includes('kitchen') ? 'kitchen' : 'living';
      } else {
        this.roomId = (G.state.house && unlocked.includes(G.state.house.activeRoom))
          ? G.state.house.activeRoom : 'living';
      }
      if (G.state.house) G.state.house.activeRoom = this.roomId;

      if (opts.fromWardrobe) { this.x = 1040; this.y = 400; }
      else if (opts.fromCooking) { this.x = this.roomId === 'kitchen' ? 370 : 640; this.y = 400; }
      else if (opts.cookingPartyDish) { this.x = 490; this.y = 510; }
      else if (opts.spawnSide === 'west' || opts.spawnSide === 'left') { this.x = 200; this.y = 502; }
      else if (opts.spawnSide === 'east' || opts.spawnSide === 'right') { this.x = 1080; this.y = 502; }
      else if (opts.spawnSide === 'south') { this.x = 640; this.y = 582; }
      else if (opts.spawnSide === 'north') { this.x = 640; this.y = 365; }
      else { this.x = 250; this.y = 415; }

      this.landed=this.takeoff=-1;
      this.jumpZ = 0;
      this.jumpVz = 0;
      this.hopQueued = false;
      this.walkTarget = null;
      this.targetAction = null;
      this.petX = Math.max(FLOOR_MIN_X + 20, this.x - 54);
      this.petY = Math.min(FLOOR_MAX_Y - 12, this.y + 24);
      this.petFacing = this.facing;
      this.petHappyTimer = 0;
      this.reactTimer = 0;
      this.decorOpen = false;
      this.decorCamT = 0;
      this.rankModalOpen = false;
      this.expandModalRoom = null;
      this.drawRecommendation = null;
      this.mimiVisit = null;
      this.celebrationFx = [];
      this.visitors = [];
      this.farewell = null;
      this.itemEffect = null;
      this.partyActive = false;
      this.partyWelcome = false;
      this.partyTimer = 0;
      this.partyDish = null;

      // Seed cozy floating ambiance particles!
      this.roomParticles = Array.from({ length: 18 }, () => ({
        x: 110 + Math.random() * 1060,
        y: 120 + Math.random() * 480,
        vy: 14 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        r: 4 + Math.random() * 4
      }));

      this.checkAndCelebrateMilestones();

      const invited = G.Neighbors?.LIST.find(nb => nb.id === opts.invitedId);
      if (opts.cookingPartyDish) {
        this.startCookingParty(opts.cookingPartyDish);
      } else if (invited) {
        this.facing = 1;
        this.spawnSingleVisitor(invited);
        this.spawnCelebration(475, 345, 16);
      } else {
        // At House Lv.2+, a friendly Village Neighbor drops by for a cozy visit!
        const rep = G.Data.getHouseReport(G.state.house, G.state);
        if (rep.rank.lv >= 2 && G.Neighbors && Math.random() < 0.65) {
          this.spawnSingleVisitor();
        }
      }

      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      G.UI.hideOverlay();
      G.Audio.playBgm('village');
      this.syncHomeHudBar();
      this.setRoomHints();
      if (opts.album) G.Trips.album(this);
      else if (G.Data.DESIGNER_TIPS[opts.tipIdx]) this.callDesignerMimi(opts.tipIdx);
    },

    syncHomeHudBar() {
      const bar = document.getElementById('home-hud-bar');
      if (!bar) return;
      const modalOpen = !!(this.albumWorld || this.decorOpen || this.rankModalOpen || this.expandModalRoom);
      bar.classList.toggle('hidden', modalOpen);
      const rep = G.Data.getHouseReport(G.state.house, G.state);
      const rankBtn = document.getElementById('home-btn-rank');
      const decorBtn = document.getElementById('home-btn-decor');
      const partyBtn = document.getElementById('home-btn-party');
      const mimiBtn = document.getElementById('home-btn-mimi');
      if (rankBtn) {
        const rankTxt = `🏆 집 등급 ${rep.rank.lv}`;
        if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(rankBtn, rankTxt);
        else rankBtn.textContent = rankTxt;
        rankBtn.onclick = () => { G.Audio.sfx.uiOk(); this.openRankModal(); };
      }
      if (decorBtn) decorBtn.onclick = () => { G.Audio.sfx.uiOk(); this.openDecorator(); };
      if (partyBtn) partyBtn.onclick = () => { this.hostHomeParty(); };
      if (mimiBtn) {
        const visiting = !!this.mimiVisit;
        const mimiLabel = visiting ? '🎀 미미 추천' : '🎀 미미 부르기';
        if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(mimiBtn, mimiLabel);
        else mimiBtn.textContent = mimiLabel;
        mimiBtn.classList.toggle('is-visiting', visiting);
        mimiBtn.onclick = () => {
          if (this.mimiVisit) this.interactMimi();
          else this.callDesignerMimi();
        };
      }
      this.syncGuestButton();
      this.syncMimiTourBar();
    },

    syncGuestButton() {
      const bye = document.getElementById('home-btn-bye');
      if (!bye) return;
      bye.classList.toggle('hidden', !this.visitors.length);
      if (!this.visitors.length) return;
      const who = this.partyActive ? '모두' : this.visitors[0].nb.name;
      G.Icons.setHtmlWithIcons(bye, `👋 ${who} 배웅`);
      bye.onclick = () => this.sendGuestsHome();
    },

    sendGuestsHome() {
      if (!this.visitors.length) return;
      this.walkTarget = this.targetAction = null;
      this.farewell = { guests: this.visitors, time: 0 };
      this.visitors = [];
      this.partyActive = this.partyWelcome = false;
      this.partyTimer = 0;
      this.partyDish = null;
      this.reactTimer = 1.25;
      this.reactExpr = 'cheer';
      this.reactBubble = '또 놀러 와!';
      this.syncGuestButton();
      G.Audio.sfx.uiOk();
    },

    syncMimiTourBar() {
      const mimiBar = document.getElementById('home-mimi-bar');
      if (!mimiBar) return;
      const modalOpen = !!(this.albumWorld || this.decorOpen || this.rankModalOpen || this.expandModalRoom);
      const show = !!(this.mimiVisit && !modalOpen);
      mimiBar.classList.toggle('hidden', !show);
      if (!show) return;
      document.getElementById('mimi-btn-next').onclick = () => this.interactMimi();
      document.getElementById('mimi-btn-decor').onclick = () => this.openDecorator();
      document.getElementById('mimi-btn-bye').onclick = () => this.dismissDesignerMimi();
    },

    pickRecommendedThemeIdx() {
      // Prefer a room the player can finish, then one with affordable changes.
      const scores = G.Data.DESIGNER_TIPS.map((_, i) => {
        const { items, price } = roomPlan(this.roomId, i);
        const changes = items.filter(it => !it.equipped);
        if (!changes.length) return -1;
        return (price <= G.state.money ? 10 : 0) + changes.filter(it => it.price <= G.state.money).length;
      });
      return scores.indexOf(Math.max(...scores));
    },

    callDesignerMimi(tipIdx = this.mimiVisit?.recTipIdx ?? this.pickRecommendedThemeIdx(), catalogTab = null) {
      if (!this.mimiVisit) {
        const x = this.x + (this.x > 640 ? -105 : 105);
        this.mimiVisit = {
          x, y: this.y, walking: false, mood: 'cheer', moodTimer: 2.8,
          bubbleTimer: 0, lastZone: '', zoneCooldown: 2, recTipIdx: tipIdx
        };
        this.spawnCelebration(x, this.y - 40, 22);
        G.Audio.sfx.craftDone();
      }
      this.walkTarget = this.targetAction = null;
      this.reactTimer = 0;
      this.decorOpen = true;
      G.UI.setFocusMode(true);
      G.Input.set360Mode(false);
      this.syncHomeHudBar();
      if (catalogTab) {
        const mv = this.mimiVisit;
        const { tip, items } = roomPlan(this.roomId, mv.recTipIdx, catalogTab);
        if (items.length) {
          mv.catalogTab = catalogTab;
          const index = items.findIndex(it => it.item.id === tip.themeHouse[catalogTab.id]);
          return this.showRecommendation('single', Math.max(0, index));
        }
      }
      this.showRecommendation('theme');
    },

    interactMimi() {
      this.callDesignerMimi(this.mimiVisit.recTipIdx);
    },

    showRecommendation(mode, itemIdx = 0) {
      const mv = this.mimiVisit;
      if (mode !== 'single') mv.catalogTab = null;
      const plan = roomPlan(this.roomId, mv.recTipIdx, mv.catalogTab);
      mv.mode = mode;
      mv.itemIdx = (itemIdx + plan.items.length) % plan.items.length;
      const single = mode === 'single' ? plan.items[mv.itemIdx] : null;
      const room = G.Data.HOUSE_ROOMS.find(r => r.id === this.roomId);
      const price = single ? single.price : plan.price;
      const applied = single ? single.equipped : plan.items.every(it => it.equipped);
      const shortfall = price - G.state.money;
      const choosing = mode === 'theme';
      const recommended = plan.items.findIndex(it => !it.equipped && it.price <= G.state.money);
      const first = Math.max(0, recommended);
      let line = '어떻게 꾸며 볼까?';
      if (choosing && applied) line = '완성! 다른 방도 볼까?';
      if (choosing && shortfall > 0 && recommended >= 0) line = '하나씩 골라 볼까?';
      if (!choosing) {
        if (applied) line = '이미 꾸몄어!';
        else if (shortfall > 0) line = `🪙 ${shortfall}개 더 필요해!`;
        else if (single) line = price ? '이것만 살까?' : '내 물건이야. 놓아 볼까?';
        else line = price ? `${plan.count}개를 살까?${plan.saved ? ' ' + plan.saved + '개 할인!' : ''}` : '모두 갖고 있어!';
      }
      const useSingle = choosing && shortfall > 0;
      const unavailable = applied || shortfall > 0;
      const confirm = applied ? '사용 중' : price ? `🪙 ${price}개에 사기` : '무료로 꾸미기';
      const actions = choosing ? `
        <button id="mimi-all" class="${useSingle ? '' : 'suggest'}">방 전체 꾸미기</button>
        <button id="mimi-one" class="${useSingle ? 'suggest' : ''}">하나씩 고르기</button>` : `
        <button id="mimi-apply" class="${unavailable ? '' : 'suggest'}" ${unavailable ? 'disabled' : ''}>${confirm}</button>
        <button id="mimi-back" class="${unavailable ? 'suggest' : ''}">${single ? '다른 테마 보기' : '하나씩 고르기'}</button>`;
      this.drawRecommendation = showMimiPreview({
        roomId: this.roomId, plan, single, line, actions,
        header: `<div class="ui-title">🎀 미미 실장 추천</div>
          <span class="mimi-room-name">${room.name}</span><b>🪙 ${G.state.money}개</b>
          <button class="ui-close-btn" id="mimi-close">닫기</button>`,
        move: dir => this.moveRecommendation(dir)
      });
      document.getElementById('mimi-close').onclick = () => this.closeDecorator();
      if (choosing) {
        document.getElementById('mimi-all').onclick = () => this.showRecommendation('bundle');
        document.getElementById('mimi-one').onclick = () => this.showRecommendation('single', first);
      } else {
        document.getElementById('mimi-back').onclick = () => this.showRecommendation(single ? 'theme' : 'single', first);
        document.getElementById('mimi-apply').onclick = () => this.applyRecommendation();
      }
      G.UI.setHints([]);
    },

    moveRecommendation(dir) {
      const mv = this.mimiVisit;
      G.Audio.sfx.uiMove();
      if (mv.mode === 'single') return this.showRecommendation('single', mv.itemIdx + dir);
      const count = G.Data.DESIGNER_TIPS.length;
      mv.recTipIdx = (mv.recTipIdx + dir + count) % count;
      this.showRecommendation('theme');
    },

    applyRecommendation() {
      const mv = this.mimiVisit;
      if (!mv || !['single', 'bundle'].includes(mv.mode)) return;
      const plan = roomPlan(this.roomId, mv.recTipIdx, mv.catalogTab);
      if (mv.mode === 'single' && !plan.items[mv.itemIdx]) return;
      const single = mv.mode === 'single' && plan.items[mv.itemIdx];
      const items = single ? [single] : plan.items;
      const cost = single ? single.price : plan.price;
      const s = G.state;
      if (s.money < cost || items.every(it => it.equipped)) return;
      s.money -= cost;
      for (const { tab, item, equipped } of items) {
        if (equipped) continue;
        const owned = s.house[tab.ownedKey];
        if (!owned.includes(item.id)) owned.push(item.id);
        G.Data.setRoomSlot(s.house, this.roomId, tab.id, item.id);
      }
      G.Data.saveState(s, { manual: true });
      G.UI.updateHUD();
      G.Audio.sfx.craftDone();
      mv.mood = 'cheer';
      mv.moodTimer = 3;
      mv.bubble = '짜잔! 멋지게 꾸몄어!';
      mv.bubbleTimer = 4;
      this.spawnCelebration(this.x, this.y - 60, 24);
      this.checkAndCelebrateMilestones();
      if (single) this.showRecommendation('single', mv.itemIdx);
      else this.closeDecorator();
    },

    dismissDesignerMimi() {
      if (!this.mimiVisit) return;
      this.spawnCelebration(this.mimiVisit.x, this.mimiVisit.y - 40, 18);
      this.drawRecommendation = null;
      this.mimiVisit = null;
      this.reactTimer = 2.2;
      this.reactExpr = 'happy';
      this.reactBubble = '미미 실장님 다음에 또 놀러 오세요! 👋💖';
      G.Audio.sfx.uiBack();
      G.UI.toast('🎀 미미야, 또 놀러 와!');
      this.syncHomeHudBar();
    },

    updateMimiVisit(dt) {
      const mv = this.mimiVisit;
      if (!mv) return;
      if (mv.moodTimer > 0) {
        mv.moodTimer -= dt;
        if (mv.moodTimer <= 0) mv.mood = 'welcome';
      }
      if (mv.bubbleTimer > 0) mv.bubbleTimer -= dt;
      if (mv.zoneCooldown > 0) mv.zoneCooldown -= dt;

      // Walk smoothly side-by-side with Harong!
      const side = this.x < FLOOR_MIN_X + 170 ? 1 : this.x > FLOOR_MAX_X - 170 ? -1 : -this.facing;
      const desiredX = Math.max(FLOOR_MIN_X + 26, Math.min(FLOOR_MAX_X - 26, this.x + side * 140));
      const desiredY = Math.max(FLOOR_MIN_Y + 14, Math.min(FLOOR_MAX_Y - 12, this.y + 8));
      const dx = desiredX - mv.x;
      const dy = desiredY - mv.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const spd = dist > 180 ? 290 : 225;
        mv.x += (dx / dist) * Math.min(dist, spd * dt);
        mv.y += (dy / dist) * Math.min(dist, spd * dt);
        if (Math.abs(dx) > 4) mv.facing = dx >= 0 ? 1 : -1;
        mv.walking = true;
      } else {
        mv.walking = false;
        mv.facing = this.x >= mv.x ? 1 : -1;
      }

      // Live contextual commentary as Harong & Mimi walk together around the room!
      if (!this.decorOpen && !this.rankModalOpen && !this.expandModalRoom && mv.zoneCooldown <= 0) {
        const near = this.getNearbyHotspot();
        if (near && near.id && !near.id.startsWith('visitor_') && near.id !== 'mimi_guide' && near.id !== mv.lastZone) {
          mv.lastZone = near.id;
          mv.zoneCooldown = 5.2;
          mv.mood = 'sparkle';
          mv.moodTimer = 2.6;
          mv.bubbleTimer = 5.5;
          if (near.id === 'bed') {
            mv.bubble = '침대에서 푹 쉬어 봐!';
          } else if (near.id === 'wardrobe') {
            mv.bubble = '옷장에서 옷을 골라 봐!';
          } else if (near.id === 'kitchen' || near.id === 'pantry') {
            mv.bubble = '요리를 만들어 친구를 초대해 봐!';
          } else if (near.id === 'furniture') {
            mv.bubble = '가구를 눌러서 놀아 봐!';
          } else if (near.id === 'decor') {
            mv.bubble = '소품에 어울리는 조명을 골라 봐!';
          } else if (near.id.startsWith('arch_')) {
            mv.bubble = '옆방도 같이 가 볼까?';
          } else if (near.id === 'swing' || near.id === 'fountain') {
            mv.bubble = '꽃그네를 타 볼까?';
          } else if (near.id === 'door') {
            mv.bubble = '마을로 나가는 문이야!';
          }
        }
      }
    },

    switchRoom(nextRoomId, spawnSide = null) {
      const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms))
        ? G.state.house.unlockedRooms : ['living'];
      if (!unlocked.includes(nextRoomId)) {
        this.openExpandRoomModal(nextRoomId);
        return;
      }
      this.itemEffect = null;
      this.roomId = nextRoomId;
      G.state.house.activeRoom = nextRoomId;
      this.walkTarget = null;
      this.targetAction = null;
      if (spawnSide === 'west' || spawnSide === 'left') { this.x = 205; this.y = 502; this.facing = 1; }
      else if (spawnSide === 'east' || spawnSide === 'right') { this.x = 1075; this.y = 502; this.facing = -1; }
      else if (spawnSide === 'south') { this.x = 640; this.y = 582; this.facing = 1; }
      else if (spawnSide === 'north') { this.x = 640; this.y = 365; this.facing = 1; }
      else { this.x = 460; this.y = 470; }
      this.petX = Math.max(FLOOR_MIN_X + 20, this.x - this.facing * 52);
      this.petY = this.y + 18;
      // Bring Designer Mimi right into the next room with Harong!
      if (this.mimiVisit) {
        this.mimiVisit.x = Math.max(FLOOR_MIN_X + 30, Math.min(FLOOR_MAX_X - 30, this.x - this.facing * 88));
        this.mimiVisit.y = Math.max(FLOOR_MIN_Y + 14, Math.min(FLOOR_MAX_Y - 12, this.y + 8));
        this.mimiVisit.facing = this.facing;
        this.mimiVisit.lastZone = '';
        this.mimiVisit.zoneCooldown = 2.6;
        this.mimiVisit.recTipIdx = this.pickRecommendedThemeIdx();
        this.mimiVisit.mood = 'cheer';
        this.mimiVisit.moodTimer = 2.8;
        this.mimiVisit.bubbleTimer = 4;
        const roomTips = {
          living: '침대에 맞춰 조명을 골라 볼까?',
          kitchen: '달콤한 식탁을 놓아 볼까?',
          playroom: '풍선으로 꾸며 볼까?',
          garden: '꽃그네 옆에 나무는 어때?'
        };
        this.mimiVisit.bubble = roomTips[nextRoomId] || '✨ 새 방도 같이 구경하고 꾸며봐요! 🎀';
        this.syncMimiTourBar();
      }
      this.partyDish = null;
      this.farewell = null;
      this.partyWelcome = this.partyActive;
      // Bring active party guests into the new room with Harong!
      this.visitors.forEach((v, i) => {
        // Leave the north entrance free for Harong in the garden.
        const garden = nextRoomId === 'garden';
        v.x = garden ? [335,460,790,910,1030][i] : 320 + i * 160;
        v.y = garden ? [452,575,420,572,455][i] : 405 + (i % 2) * 140;
        v.homeX = v.targetX = v.x;
        v.homeY = v.targetY = v.y;
      });
      G.Data.saveState(G.state, { silent: true });
      G.Audio.sfx.uiOk();
      const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === nextRoomId);
      if (rm) G.UI.toast(`${rm.emoji} 「${rm.name}」으로 이동했어요!`, 1800);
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
          life: 1.0 + Math.random() * 0.65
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
        this.spawnCelebration(640, 340, 36);
        const top = newly[newly.length - 1];
        const sum = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 우리 집 등급 달성!! 「${top.emoji} ${top.name}」 축하 보너스 🪙 +${sum}개!! ✨`, 4200);
      }
      this.syncHomeHudBar();
    },

    spawnSingleVisitor(invited) {
      if (!G.Neighbors || !G.Neighbors.LIST.length) return;
      const list = G.Neighbors.LIST;
      const pick = invited || list[Math.floor(Math.random() * list.length)];
      if (!visitGifts.has(G.state)) visitGifts.set(G.state, new Set());
      const x = invited ? 475 : 780;
      this.visitors = [{
        id: pick.id,
        nb: pick,
        x,
        y: 445,
        facing: -1,
        targetX: x,
        targetY: 445,
        waitTimer: 1.4,
        walking: false,
        line: '놀러 왔어!',
        lineTimer: 4.0,
        gifted: visitGifts.get(G.state).has(pick.id),
        partyHat: false
      }];
    },

    partyTheme() {
      return this.partyDish ? 'kitchen' : this.roomId;
    },
    inviteFriends(recipe) {
      this.farewell = null;
      this.partyDish = recipe;
      this.partyActive = true;
      this.partyTimer = recipe ? 20 : 18;
      this.x=642; this.y=564;
      this.partyWelcome=true;
      this.walkTarget=this.targetAction=null;
      const spots = [[309,434],[480,561],[640,385],[812,560],[961,442]];
      this.visitors = G.Neighbors.LIST.map((nb,i) => {
        const [x,y] = spots[i];
        G.Neighbors.addHeart(G.state,nb.id);
        return {id:nb.id,nb,x,y,index:i,homeX:x,homeY:y,facing:x<640?1:-1,
          targetX:x,targetY:y,waitTimer:1+i*.3,walking:false,line:'',lineTimer:0,gifted:false,partyHat:true};
      });
      this.syncGuestButton();
      this.reactTimer=2.5; this.reactExpr='cheer';
      this.reactBubble={living:'파자마 파티!',kitchen:'같이 먹자!',garden:'꽃놀이하자!',playroom:'별을 잡아 봐!'}[this.partyTheme()];
      this.spawnCelebration(640,340,46);
      G.Data.saveState(G.state,{manual:true});
      G.UI.updateHUD();
      G.Audio.sfx.craftDone();
      G.Input.vibrate(240,.5,.6);
      this.checkAndCelebrateMilestones();
      G.UI.toast('친구를 톡 눌러 봐!',1800);
    },
    hostHomeParty() {
      if (this.partyActive) {
        this.visitors.forEach(v=>{v.play=1.75;});
        this.spawnCelebration(640,405);
        G.Audio.sfx.jump();
        return;
      }
      const COST = 120;
      if (G.state.money < COST) {
        G.Audio.sfx.error();
        G.UI.toast(`🎉 주민 전원 홈파티는 🪙 ${COST}개가 필요해요! (현재 🪙 ${G.state.money}개)`);
        return;
      }
      if (!G.Neighbors || !G.Neighbors.LIST.length) return;
      G.state.money -= COST;
      G.state.partiesHosted = (G.state.partiesHosted || 0) + 1;
      G.state.energy = G.state.maxEnergy;

      // Grant 2 rare gourmet cooking ingredients as party housewarming gifts!

      for (let i = 0; i < 2; i++) {
        const ing = G.Data.INGREDIENTS[Math.floor(Math.random() * G.Data.INGREDIENTS.length)];
        if (G.state.kitchen && G.state.kitchen.ingredients) {
          G.state.kitchen.ingredients[ing.id] = (G.state.kitchen.ingredients[ing.id] || 0) + 1;
        }

      }

      this.inviteFriends(null);
    },

    startCookingParty(recipe) {
      if (!recipe || !G.Neighbors || !G.Neighbors.LIST.length) return;
      G.state.partiesHosted = (G.state.partiesHosted || 0) + 1;
      G.state.energy = G.state.maxEnergy;

      this.inviteFriends(recipe);
    },

    interactVisitor(v) {
      if (!this.visitors.includes(v) || !G.Neighbors) return;
      const nb = v.nb;
      v.facing = this.x >= v.x ? 1 : -1;
      this.visitors.forEach(guest=>{guest.lineTimer=0;guest.play=0;});
      v.play = 1.75;
      this.reactTimer = 1.75;
      this.reactBubble = '';
      this.reactExpr = this.partyTheme()==='kitchen' ? 'eating' : 'cheer';
      if (!v.gifted) {
        v.gifted = true;
        if (!v.partyHat) visitGifts.get(G.state).add(nb.id);
        const rep = G.Data.getHouseReport(G.state.house, G.state);
        const giftCoins = 8 + rep.rank.lv * 2;
        G.state.money += giftCoins;
        G.Neighbors.addHeart(G.state, nb.id);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.spawnCelebration(v.x, v.y - 50, 20);
        G.UI.toast(`${v.nb.name}의 선물 🪙 +${giftCoins}개`,1400);
      } else {
        G.Audio.sfx.jump();
        this.spawnCelebration(v.x,v.y-80,14);
      }
    },

    interactPet() {
      const petId = G.state.pet;
      if (!petId || petId === 'none') {
        this.reactTimer = 2.8;
        this.reactExpr = 'happy';
        this.reactBubble = '상점 [🐾 반려펫]에서 귀여운 강아지·고양이를 입양할 수 있대요! 🐾';
        G.Audio.sfx.uiOk();
        G.UI.toast('🐾 상점 [반려펫] 탭에서 집과 마을을 같이 산책할 펫을 입양해 보세요!');
        return;
      }
      const pet = G.Data.PETS.find((p) => p.id === petId);
      this.petHappyTimer = 3.0;
      const curH = (G.state.petHearts && G.state.petHearts[petId]) || 1;
      if (G.state.money >= 20 && curH < 5) {
        G.state.money -= 20;
        if (!G.state.petHearts) G.state.petHearts = {};
        G.state.petHearts[petId] = Math.min(5, curH + 1);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.spawnCelebration(this.petX, this.petY - 30, 22);
        this.reactTimer = 2.8;
        this.reactExpr = 'cheer';
        this.reactBubble = `${pet ? pet.sound : '멍멍!'} (간식 🪙 -20개 · 애정도 ♥${G.state.petHearts[petId]}/5!)`;
        G.UI.toast(`🍖 ${pet ? pet.name : '펫'}에게 맛있는 간식을 줬어요! (애정도 ♥${G.state.petHearts[petId]}/5)`);
      } else {
        G.Audio.sfx.jump();
        this.spawnCelebration(this.petX, this.petY - 30, 14);
        this.reactTimer = 2.6;
        this.reactExpr = 'cheer';
        this.reactBubble = `${pet ? pet.sound : '멍멍!'} (♥${curH}/5 쓰담쓰담!)`;
      }
    },

    openExpandRoomModal(roomId) {
      const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === roomId);
      if (!rm) return;
      this.expandModalRoom = rm;
      this.syncHomeHudBar();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      const canAfford = G.state.money >= rm.price;
      const html = `
        <div class="ui-card" style="max-width:560px;">
          <div class="ui-header">
            <div class="ui-title">🏗️ 새 방 확장 공사: ${rm.emoji} ${rm.name}</div>
            <button class="ui-close-btn" id="exp-close" type="button">닫기</button>
          </div>
          <div style="padding:14px 18px;display:flex;flex-direction:column;align-items:center;gap:10px;">
            <canvas id="exp-room-preview" width="320" height="180" style="width:100%;max-width:340px;border-radius:14px;border:3px solid #334155;"></canvas>
            <div style="font-size:16px;font-weight:800;color:#334155;text-align:center;line-height:1.45;">
              ${rm.desc}<br/>
              <span style="color:#b45309;">✨ 확장하면 집 아늑함 점수 +160점 UP & 이 방도 따로 꾸밀 수 있어요!</span>
            </div>
            <button id="exp-buy-btn" class="shop-cta-btn ${canAfford ? 'cta-buy' : 'cta-locked'}" style="width:100%;font-size:16px;padding:11px;" type="button">
              ${canAfford ? `🏗️ 🪙 ${rm.price}개로 「${rm.name}」 확장하기!` : `🔒 🪙 ${rm.price - G.state.money}개 더 필요해요 (현재 🪙 ${G.state.money}개)`}
            </button>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      const cv = document.getElementById('exp-room-preview');
      if (cv) G.HomeArt.drawHouseRoom2D(cv.getContext('2d'), G.state.house, rm.id, this.time, [], { width: 320, height: 180 });
      document.getElementById('exp-close').onclick = () => { G.Audio.sfx.uiBack(); this.closeExpandRoomModal(); };
      document.getElementById('exp-buy-btn').onclick = () => {
        if (G.state.money < rm.price) {
          G.Audio.sfx.error();
          G.UI.toast(`🪙 동전 ${rm.price - G.state.money}개 더 필요해요!`);
          return;
        }
        G.state.money -= rm.price;
        if (!Array.isArray(G.state.house.unlockedRooms)) G.state.house.unlockedRooms = ['living'];
        if (!G.state.house.unlockedRooms.includes(rm.id)) G.state.house.unlockedRooms.push(rm.id);
        G.Data.saveState(G.state, { manual: true });
        G.UI.updateHUD();
        G.Audio.sfx.craftDone();
        G.Input.vibrate(280, 0.6, 0.7);
        this.closeExpandRoomModal();
        this.switchRoom(rm.id, 'left');
        this.spawnCelebration(640, 360, 44);
        this.checkAndCelebrateMilestones();
        G.UI.toast(`🎉 「${rm.emoji} ${rm.name}」 확장 완료!! 새 방을 마음껏 구경하고 꾸며보세요! ✨`, 4000);
      };
    },

    closeExpandRoomModal() {
      this.expandModalRoom = null;
      G.UI.hideOverlay();
      this.syncHomeHudBar();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      this.setRoomHints();
    },

    openRankModal() {
      this.rankModalOpen = true;
      this.syncHomeHudBar();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      const rep = G.Data.getHouseReport(G.state.house, G.state);
      const claimed = G.state.houseMilestones || [];
      const html = `
        <div class="ui-card" style="max-width:780px;">
          <div class="ui-header">
            <div class="ui-title">🏆 ${G.state.slotName || '하롱이'}의 집 등급표 (${rep.score}점 · 방 ${rep.unlockedRoomsCount}/4개)</div>
            <button class="ui-close-btn" id="rank-close" type="button">닫기</button>
          </div>
          <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
            <div style="background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:17px;font-weight:900;color:#b45309;">${rep.rank.emoji} 현재 등급: ${rep.rank.name} (Lv.${rep.rank.lv})</div>
                <div style="font-size:16px;font-weight:800;color:#475569;">아늑함 <b>${rep.score}점</b> · 열린 방 <b>${rep.unlockedRoomsCount}/4</b> · 가구 <b>${rep.ownedCount}/${rep.totalCatalog}종</b>${rep.matchedSet ? ` · ✨ ${rep.matchedSet.title}` : ''}</div>
              </div>
              <button id="rank-go-interior" class="ui-tab active" type="button">🛋️ 인테리어 가게 가기</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;">
              ${G.Data.HOUSE_RANKS.map((r) => {
                const done = rep.rank.lv >= r.lv;
                const got = claimed.includes(r.lv);
                return `
                  <div style="border:2.5px solid ${done ? r.badgeColor : '#cbd5e1'};background:${done ? '#f0fdf4' : '#f8fafc'};border-radius:14px;padding:8px 10px;">
                    <div style="font-size:16px;font-weight:900;color:#1e293b;">${r.emoji} Lv.${r.lv} ${r.name}</div>
                    <div style="font-size:16px;font-weight:800;color:#475569;margin-top:2px;">필요 점수: ${r.minScore}점</div>
                    <div style="font-size:16px;font-weight:900;color:${done ? '#15803d' : '#b45309'};margin-top:2px;">
                      🪙 ${r.reward === 0 ? '✓ 기본 달성!' : got ? `✅ +${r.reward}개 수령!` : `🎁 보상: 🪙 +${r.reward}개`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div style="font-size:16px;font-weight:800;color:#64748b;">
              💡 꿀팁: 새 방 확장(+160점), 각 방 꾸미기, 반려 펫 입양(+75점), 홈파티(+30점)로 최고 Lv.8 드림팰리스에 도전해 봐요!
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
      this.syncHomeHudBar();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      this.setRoomHints();
    },

    setRoomHints() {
      // Bottom room-switcher bar sits cleanly at y=670..712; keep bottom bar unobstructed!
      G.UI.setHints([]);
    },

    getInteractiveHotspots() {
      const layout = G.HomeArt.getRoomLayout(G.state.house, this.roomId);
      const list = layout.hotspots.map((hs) => ({
        ...hs,
        action: () => this.runHotspotAction(hs)
      }));
      if(this.roomId==='living') list.push({
        id:'album', x:489, y:326, radius:74, label:'모험책 펼치기', action:()=>G.Trips.album(this)
      });
      // Add Designer Mimi as a live interactive companion when visiting!
      if (this.mimiVisit) {
        list.push({
          id: 'mimi_guide',
          x: this.mimiVisit.x,
          y: this.mimiVisit.y,
          radius: 78,
          label: '🎀 미미 추천',
          action: () => this.interactMimi()
        });
      }
      // Add visiting neighbors as interactive 2D spots!
      this.visitors.forEach((v, idx) => {
        list.push({
          id: `visitor_${idx}`,
          x: v.x,
          y: v.y,
          radius: 72,
          label: `${v.nb.emoji} ${v.nb.name}랑 인사하기!`,
          action: () => this.interactVisitor(v)
        });
      });
      return list;
    },

    getNearbyHotspot() {
      let best = null;
      let bestDist = Infinity;
      for (const sp of this.getInteractiveHotspots()) {
        const d = Math.hypot(this.x - sp.x, this.y - sp.y);
        if (d < (sp.radius || 84) && d < bestDist) {
          bestDist = d;
          best = sp;
        }
      }
      return best;
    },

    runHotspotAction(hs) {
      if (hs.id === 'door') {
        G.switchScene('village', { spawnAt: 'home' });
      } else if (hs.id === 'bed') {
        this.interactBed();
      } else if (hs.id === 'kitchen' || hs.id === 'pantry') {
        G.switchScene('cooking');
      } else if (hs.id === 'wardrobe') {
        G.switchScene('wardrobe', { returnTo: 'home' });
      } else if (hs.id === 'furniture') {
        this.interactFurniture();
      } else if (hs.id === 'decor') {
        this.interactDecor();
      } else if (hs.id === 'sofa') {
        this.reactTimer = 2.6; this.reactExpr = 'happy';
        this.reactBubble = '폭신한 소파에 앉으니 정말 아늑해~ 🛋️♡';
        G.Audio.sfx.uiOk();
      } else if (hs.id === 'pet_bed') {
        this.interactPet();
      } else if (hs.id === 'arch_west' || hs.id === 'arch_east' || hs.id === 'arch_south' || hs.id === 'arch_north' || hs.id === 'arch_left' || hs.id === 'arch_right') {
        this.switchRoom(hs.targetRoom, hs.spawnSide || null);
      } else if (hs.id === 'tent') {
        this.reactTimer = 2.8; this.reactExpr = 'cheer';
        this.reactBubble = '별빛 텐트 안은 나만의 비밀 아지트야! ⛺✨';
        this.spawnCelebration(this.x, this.y - 40, 14);
        G.Audio.sfx.uiOk();
      } else if (hs.id === 'gallery') {
        const owned = (G.state.crafting && G.state.crafting.ownedGems) ? G.state.crafting.ownedGems.length : 0;
        this.reactTimer = 3.0; this.reactExpr = 'excited';
        this.reactBubble = owned >= 4
          ? '우와!! 4개 세계의 영구 보물을 모두 모았어!! 🏆💎'
          : `지금까지 모은 세계 보물 ${owned}/4개! 모험에서 더 모아보자! 💎`;
        G.Audio.sfx.bookAha();
      } else if (hs.id === 'swing') {
        G.state.energy = G.state.maxEnergy;
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        this.reactTimer = 3.0; this.reactExpr = 'cheer';
        this.reactBubble = '하늘 정원 꽃그네 최고!! 에너지 풀 회복!! 🌸✨';
        this.spawnCelebration(this.x, this.y - 45, 22);
        G.Audio.sfx.peach();
      } else if (hs.id === 'fountain') {
        if (G.state.money >= 10) {
          G.state.money -= 10;
          G.Data.saveState(G.state);
          G.UI.updateHUD();
          this.spawnCelebration(640, 440, 32);
          G.Audio.sfx.coin();
          const wishes = [
            '⛲ 🪙 10개 소원 퐁당! 오늘 모험 대박 행운이 올 거예요! ✨',
            '⛲ 반짝 소원 빌기 완료! 우리 모두 행복하자! 💖',
            '⛲ 무지개 물보라가 반짝!! 기분 최고야!! 🌈'
          ];
          this.reactTimer = 3.0; this.reactExpr = 'cheer';
          this.reactBubble = wishes[Math.floor(Math.random() * wishes.length)];
        } else {
          this.interactDecor();
        }
      } else if (hs.id === 'party_spot') {
        this.hostHomeParty();
      }
    },

    showItemEffect(category) {
      const cfg=G.Data.getRoomConfig(G.state.house,this.roomId);
      const item=G.Data.INTERIOR_CATALOG[category].find(it=>it.id===cfg[category]);
      const prop=G.HomeArt.getRoomLayout(G.state.house,this.roomId).props.find(it=>it.id===category);
      if(!item||!prop) return;
      const icon = item.id==='none' ? (category==='decor'?'💧':'☕') : item.emoji;
      this.itemEffect = { start:this.time, x:prop.x, y:prop.y-58, icon };
    },
    interactBed() {
      this.showItemEffect('bed');
      const cfg = G.Data.getRoomConfig(G.state.house, this.roomId);
      const bedId = cfg.bed;
      const healMap = {
        simple_bed: 3, berry_bed: 5, cloud_bed: 7, cat_sofa_bed: 9,
        princess_bed: 999, swan_carriage_bed: 999, castle_bunk_bed: 999, legend_star_bed: 999
      };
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
        ? (heal >= 999 ? '드림 침대에서 꿀잠! 에너지 풀 회복!! 👑💤' : `폭신한 침대에서 낮잠! 에너지 +${heal} 회복 ♡`)
        : '내 침대 정말 폭신폭신해~ 포근해 ♡';
      this.spawnCelebration(this.x, this.y - 60, 14);
      G.Audio.sfx.peach();
    },

    interactFurniture() {
      this.showItemEffect('furniture');
      const cfg = G.Data.getRoomConfig(G.state.house, this.roomId);
      const id = cfg.furniture;
      this.reactTimer = 2.8;
      if (id === 'game_tv') {
        this.reactExpr = 'excited'; this.reactBubble = '우와! 집에서 신나게 게임한다! 🎮✨'; G.Audio.sfx.coin();
      } else if (id === 'berry_table' || id === 'dessert_bar') {
        this.reactExpr = 'eating'; this.reactBubble = '냠냠! 달콤한 케이크랑 마카롱 최고야! 🧁♡'; G.Audio.sfx.snack();
      } else if (id === 'pink_vanity') {
        this.reactExpr = 'happy'; this.reactBubble = '거울아 거울아~ 오늘 코디 어때? 🪞✨'; G.Audio.sfx.uiOk();
      } else if (id === 'cozy_fireplace') {
        this.reactExpr = 'happy'; this.reactBubble = '타닥타닥, 따뜻해! 🔥♡'; G.Audio.sfx.peach();
      } else if (id === 'grand_piano') {
        this.reactExpr = 'cheer'; this.reactBubble = '딩동댕! 🎹🎶';
        this.spawnCelebration(this.x, this.y - 55, 18); G.Audio.sfx.craftDone();
      } else if (id === 'bubble_jacuzzi') {
        G.state.energy = G.state.maxEnergy; G.Data.saveState(G.state); G.UI.updateHUD();
        this.reactExpr = 'cheer'; this.reactBubble = '보글보글, 힘이 나! 🛁✨';
        this.spawnCelebration(this.x, this.y - 50, 24); G.Audio.sfx.peach();
      } else if (id === 'legend_arcade_throne') {
        G.state.energy = G.state.maxEnergy; G.Data.saveState(G.state); G.UI.updateHUD();
        this.reactExpr = 'cheer'; this.reactBubble = '👑 별빛이 퐁퐁! 🌈✨';
        this.spawnCelebration(this.x, this.y - 50, 28); G.Audio.sfx.craftDone();
      } else if (id === 'cozy_beanbag') {
        this.reactExpr = 'happy'; this.reactBubble = '곰돌이 품에 쏙! 🐻♡'; G.Audio.sfx.peach();
      } else if (id === 'aroma_table') {
        this.reactExpr = 'happy'; this.reactBubble = '꽃향기가 솔솔! 🕯️✨'; G.Audio.sfx.uiOk();
      } else if (id === 'mini_bookshelf') {
        this.reactExpr = 'aha'; this.reactBubble = '엄마랑 한 장 더! 📚💡'; G.Audio.sfx.bookAha();
      } else {
        this.reactExpr = 'happy'; this.reactBubble = '따끈한 코코아! ☕♡'; G.Audio.sfx.snack();
      }
    },

    interactDecor() {
      this.showItemEffect('decor');
      const cfg = G.Data.getRoomConfig(G.state.house, this.roomId);
      const id = cfg.decor;
      this.reactTimer = 2.8;
      this.reactExpr = 'cheer';
      const lines = {
        teddy: '왕곰돌이 친구 꼬옥 안아줄게! 🧸♡',
        flower_pot: '꽃 향기가 솔솔~ 기분이 좋아져! 🌸',
        cat_tower: '쉿! 고양이가 자고 있어! 🐱',
        balloons: '와아 파티 풍선이 둥실둥실! 🎈✨',
        trophy_shelf: '내가 모험에서 모은 황금 보물들이야! 🏆✨',
        music_box: '띠링띠링! 🎵💖',
        lemon_tree: '상큼한 황금 레몬 향기가 방 안 가득해! 🍋✨',
        star_fountain: '반짝반짝 소원 분수 물소리가 시원해! ⛲✨',
        carousel_horse: '이랴, 달려라! 🎠💖',
        giant_aquarium: '우와~ 알록달록 물고기들이 인사해! 🐠🫧',
        golden_tree: '내 소원은 한 장 더! 🌟👑'
      };
      this.reactBubble = lines[id] || '쑥쑥 자라라! 🌱✨';
      this.spawnCelebration(this.x, this.y - 50, 14);
      G.Audio.sfx.uiOk();
    },

    // ---- In-House Owned Interior Decorator Panel (decorates CURRENT room!) ----
    openDecorator() {
      this.decorOpen = true;
      this.decorSelIdx = 0;
      this.syncHomeHudBar();
      if (G.UI.setFocusMode) G.UI.setFocusMode(true);
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      this.renderDecorator();
      G.UI.setHints([
        { badge: 'LB/RB', cls: 'hint-pad', label: '카테고리 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'hint-pad', label: '선택' },
        { badge: '★', cls: 'hint-confirm', label: '현재 방에 적용!' },
        { badge: '↩', cls: 'hint-cancel', label: '꾸미기 닫기 (Esc)' }
      ]);
    },

    closeDecorator() {
      this.decorOpen = false;
      this.drawRecommendation = null;
      if (this.mimiVisit) {
        this.mimiVisit.mode = null;
        this.mimiVisit.catalogTab = null;
      }
      G.UI.hideOverlay();
      if (G.UI.setFocusMode) G.UI.setFocusMode(false);
      this.syncHomeHudBar();
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      this.setRoomHints();
    },

    getOwnedDecorItems() {
      const tab = INT_TABS[this.decorTabIdx];
      const ownedIds = G.state.house[tab.ownedKey] || [];
      return G.Data.INTERIOR_CATALOG[tab.id].filter((it) => ownedIds.includes(it.id));
    },

    applyDecorItem() {
      const tab = INT_TABS[this.decorTabIdx];
      if (tab.id === 'bed' && this.roomId !== 'living') {
        G.UI.toast('침대는 거실에 놓아요!');
        return;
      }
      const items = this.getOwnedDecorItems();
      const item = items[this.decorSelIdx];
      if (!item) return;
      G.Data.setRoomSlot(G.state.house, this.roomId, tab.id, item.id);
      G.Data.saveState(G.state);
      G.Audio.sfx.buy();
      const prop = G.HomeArt.getRoomLayout(G.state.house,this.roomId).props.find(o=>o.id===tab.id);
      this.spawnCelebration(prop?.x||640,prop?.y||380,20);
      const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.roomId);
      if (this.mimiVisit) {
        this.mimiVisit.mood = 'cheer';
        this.mimiVisit.moodTimer = 3.2;
        this.mimiVisit.bubble = '정말 잘 어울려! 💖';
        this.mimiVisit.bubbleTimer = 5.5;
        this.spawnCelebration(this.mimiVisit.x, this.mimiVisit.y - 45, 18);
      }
      G.UI.toast(`🏡 [${rm ? rm.name : '방'}]에 '${item.name}' 적용 완료!`);
      this.checkAndCelebrateMilestones();
      this.renderDecorator();
    },

    renderOverlay() {
      if (this.reading!=null) G.Trips.readAlong(this,this.reading);
      else if (this.albumWorld) G.Trips.album(this,this.albumWorld);
      else if (this.drawRecommendation) this.showRecommendation(this.mimiVisit.mode, this.mimiVisit.itemIdx);
      else if (this.decorOpen) this.renderDecorator();
      else if (this.rankModalOpen) this.openRankModal();
      else if (this.expandModalRoom) this.openExpandRoomModal(this.expandModalRoom.id);
    },

    renderDecorator() {
      const tab = INT_TABS[this.decorTabIdx];
      const items = this.getOwnedDecorItems();
      if (this.decorSelIdx >= items.length) this.decorSelIdx = 0;
      const roomCfg = G.Data.getRoomConfig(G.state.house, this.roomId);
      const equippedId = roomCfg[tab.id];
      const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.roomId);

      const html = `
        <div class="ui-card home-decor-drawer">
          <div class="ui-header">
            <div class="ui-title">🛋️ ${rm ? `${rm.emoji} ${rm.name}` : '우리 집'} 꾸미기</div>
            <div class="ui-tabs">
              ${INT_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.decorTabIdx ? 'active' : ''}" data-dtab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="decor-close" type="button">닫기</button>
          </div>
          <div class="decor-drawer-body">
            <div class="shelf-grid decor-drawer-grid">
              ${items.map((item, i) => {
                const eq = item.id === equippedId;
                return `
                  <button class="shelf-tile ${i === this.decorSelIdx ? 'selected' : ''} ${eq ? 'state-equipped' : 'state-owned'}" data-nav-idx="${i}" type="button">
                    <div class="tile-top-row">
                      <span class="tile-tag ${eq ? 'tag-equipped' : 'tag-owned'}">${eq ? '★ 놓았어' : '✓ 내 물건'}</span>
                    </div>
                    <canvas class="tile-thumb" id="home-decor-thumb-${i}" width="160" height="120"></canvas>
                    <div class="tile-name">${item.name}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="decor-drawer-foot">
            <span class="decor-foot-tip">눌러서 꾸미기</span>
            <button id="decor-go-shop" class="decor-shop-btn" type="button">🎀 더 사기</button>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      items.forEach((item, i) => {
        const cv = document.getElementById(`home-decor-thumb-${i}`);
        if (cv) G.HomeArt.drawInteriorThumb(cv.getContext('2d'), tab.id, item, this.time);
      });
      document.getElementById('decor-close').onclick = () => { G.Audio.sfx.uiBack(); this.closeDecorator(); };
      const goShopBtn = document.getElementById('decor-go-shop');
      if (goShopBtn) goShopBtn.onclick = () => {
        G.Audio.sfx.uiOk();
        this.callDesignerMimi(undefined, tab);
      };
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
      const activeDecorTab = document.querySelector('.ui-tab.active');
      if (activeDecorTab && activeDecorTab.scrollIntoView) activeDecorTab.scrollIntoView({ inline: 'center', block: 'nearest' });
    },

    resolve2DCollisions() {
      this.x = Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, this.x));
      this.y = Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, this.y));
      const layout = G.HomeArt.getRoomLayout(G.state.house, this.roomId);
      for (const p of layout.props) {
        if (!p.solid) continue;
        const hw = (p.hw || 56) + 18;
        const hh = (p.hh || 24) + 14;
        const dx = this.x - p.x;
        const dy = this.y - p.y;
        if (Math.abs(dx) < hw && Math.abs(dy) < hh) {
          const ox = hw - Math.abs(dx);
          const oy = hh - Math.abs(dy);
          if (ox < oy) this.x += dx >= 0 ? ox : -ox;
          else this.y += dy >= 0 ? oy : -oy;
        }
      }
      this.x = Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, this.x));
      this.y = Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, this.y));
    },

    update(dt) {
      this.time += dt;
      if(this.albumWorld) {
        const input=G.Input;
        if(this.reading!=null){
          const button=input.justPressed.cancel?'album-close':input.menuDir.left?'book-prev':
            input.menuDir.right||input.justPressed.confirm||input.justPressed.action?'book-next':null;
          if(button) document.getElementById(button)?.click();
          return;
        }
        if(input.justPressed.cancel) document.getElementById('album-close')?.click();
        else if(input.justPressed.confirm) (document.getElementById('album-pin') || document.getElementById('album-go'))?.click();
        else if(input.justPressed.action) document.getElementById('album-go')?.click();
        else if(input.menuDir.left || input.menuDir.right || input.menuDir.up || input.menuDir.down) {
          const delta=input.menuDir.left?3:input.menuDir.right?1:2;
          G.Trips.album(this,(this.albumWorld-1+delta)%4+1);
        }
        return;
      }
      // Smoothly frame the entire live room into the open left showcase while the Right Decorator Drawer is open!
      const isPortraitView = typeof window !== 'undefined' && window.innerWidth <= 600 && window.innerHeight > window.innerWidth;
      const targetCam = (this.decorOpen && !this.drawRecommendation && !isPortraitView) ? 1 : 0;
      this.decorCamT += (targetCam - this.decorCamT) * Math.min(1, dt * 12);
      if (Math.abs(targetCam - this.decorCamT) < 0.004) this.decorCamT = targetCam;
      if (this.reactTimer > 0) this.reactTimer -= dt;
      if (this.petHappyTimer > 0) this.petHappyTimer -= dt;
      this.updateMimiVisit(dt);
      if (this.partyTimer > 0) {
        this.partyTimer -= dt;
        if (Math.random() < dt * 2.5) this.spawnCelebration(180 + Math.random() * 920, 160 + Math.random() * 240, 3);
      }

      for (const rp of this.roomParticles) {
        rp.y += rp.vy * dt;
        rp.x += Math.sin(this.time * 1.8 + rp.phase) * 14 * dt;
        if (rp.y > 620) { rp.y = 110; rp.x = 110 + Math.random() * 1060; }
      }
      this.celebrationFx.forEach((c) => {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 260 * dt; c.life -= dt;
      });
      this.celebrationFx = this.celebrationFx.filter((c) => c.life > 0);

      if (this.farewell && (this.farewell.time += dt) >= 1) this.farewell = null;

      // Update strolling 2D Visitors (single guest or all 5 Home Party guests!)
      for (const v of this.visitors) {
        if (v.lineTimer > 0) v.lineTimer -= dt;
        if (v.play>0) { v.play-=dt; v.walking=false; continue; }
        const dx = v.targetX - v.x;
        const dy = v.targetY - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          v.x += (dx / dist) * 68 * dt;
          v.y += (dy / dist) * 68 * dt;
          v.facing = dx >= 0 ? 1 : -1;
          v.walking = true;
        } else {
          v.walking = false;
          v.waitTimer -= dt;
          if (v.waitTimer <= 0) {
            v.waitTimer = 1.8 + Math.random() * 2.4;
            v.targetX = v.partyHat ? v.homeX + Math.random()*96-48 : 210+Math.random()*860;
            v.targetY = v.partyHat ? v.homeY + Math.random()*66-33 : 385+Math.random()*225;
          }
        }
      }

      if (this.expandModalRoom) {
        if (G.Input.justPressed.cancel) { G.Audio.sfx.uiBack(); this.closeExpandRoomModal(); }
        return;
      }
      if (this.rankModalOpen) {
        if (G.Input.justPressed.cancel || G.Input.justPressed.confirm) {
          G.Audio.sfx.uiBack();
          this.closeRankModal();
        }
        return;
      }
      if (this.drawRecommendation) {
        const mv = this.mimiVisit;
        const { menuDir, justPressed } = G.Input;
        if (menuDir.left || menuDir.right) this.moveRecommendation(menuDir.left ? -1 : 1);
        else if (justPressed.cancel) {
          if (mv.mode === 'theme') this.closeDecorator();
          else this.showRecommendation('theme');
        } else if (justPressed.action) {
          document.querySelector('#mimi-one, #mimi-back')?.click();
        } else if (justPressed.confirm) {
          document.querySelector('#mimi-all, #mimi-apply')?.click();
        }
        return;
      }
      if (this.decorOpen) {
        const items = this.getOwnedDecorItems();
        if (G.Input.justPressed.prevTab) {
          this.decorTabIdx = (this.decorTabIdx - 1 + INT_TABS.length) % INT_TABS.length;
          this.decorSelIdx = 0; G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.justPressed.nextTab) {
          this.decorTabIdx = (this.decorTabIdx + 1) % INT_TABS.length;
          this.decorSelIdx = 0; G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.menuDir.left) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'left', items.length); G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.menuDir.right) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'right', items.length); G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.menuDir.down) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'down', items.length); G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.menuDir.up) {
          this.decorSelIdx = navigateInterior2D(this.decorSelIdx, 'up', items.length); G.Audio.sfx.uiMove(); this.renderDecorator();
        } else if (G.Input.justPressed.confirm) {
          this.applyDecorItem();
        } else if (G.Input.justPressed.cancel || G.Input.justPressed.special) {
          G.Audio.sfx.uiBack(); this.closeDecorator();
        }
        return;
      }

      // LB / RB quick room cycling across unlocked rooms!
      if (G.Input.justPressed.prevTab || G.Input.justPressed.nextTab) {
        const rooms = G.Data.HOUSE_ROOMS;
        const curIdx = rooms.findIndex((r) => r.id === this.roomId);
        const step = G.Input.justPressed.nextTab ? 1 : -1;
        const nextRm = rooms[(curIdx + step + rooms.length) % rooms.length];
        if (nextRm && nextRm.id !== this.roomId) this.switchRoom(nextRm.id);
        return;
      }

      // TRUE 2D FREE MOVEMENT (Keyboard WASD/Arrows + Gamepad Stick + 360° Touch Joystick!)
      let mx = 0;
      let my = 0;
      if (G.Input.moveVec && (Math.abs(G.Input.moveVec.x) > 0.1 || Math.abs(G.Input.moveVec.y) > 0.1)) {
        mx = G.Input.moveVec.x;
        my = G.Input.moveVec.y;
      } else {
        if (G.Input.held.left) mx -= 1;
        if (G.Input.held.right) mx += 1;
        if (G.Input.held.up) my -= 1;
        if (G.Input.held.down) my += 1;
        const len = Math.hypot(mx, my);
        if (len > 1) { mx /= len; my /= len; }
      }

      if (Math.hypot(mx, my) > 0.08) {
        this.walkTarget = null;
        this.targetAction = null;
        this.x += mx * 290 * dt;
        this.y += my * 245 * dt;
        if (Math.abs(mx) > 0.12) this.facing = mx > 0 ? 1 : -1;
        this.walking = true;
      } else if (this.walkTarget) {
        const dx = this.walkTarget.x - this.x;
        const dy = this.walkTarget.y - this.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 18) {
          this.x = this.walkTarget.x;
          this.y = this.walkTarget.y;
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
          this.x += (dx / dist) * 340 * dt;
          this.y += (dy / dist) * 290 * dt;
          if (Math.abs(dx) > 4) this.facing = dx >= 0 ? 1 : -1;
          this.walking = true;
        }
      } else {
        this.walking = false;
      }

      if (this.walking) this.partyWelcome=false;
      this.resolve2DCollisions();

      // Walking Pet Companion follows Harong smoothly in 2D!
      const desiredPetX = Math.max(FLOOR_MIN_X + 16, Math.min(FLOOR_MAX_X - 16, this.x - this.facing * 64));
      const desiredPetY = Math.max(FLOOR_MIN_Y + 12, Math.min(FLOOR_MAX_Y - 8, this.y + 16));
      const pdx = desiredPetX - this.petX;
      const pdy = desiredPetY - this.petY;
      const pDist = Math.hypot(pdx, pdy);
      if (pDist > 12) {
        this.petX += (pdx / pDist) * Math.min(pDist, 220 * dt);
        this.petY += (pdy / pDist) * Math.min(pDist, 190 * dt);
        if (Math.abs(pdx) > 3) this.petFacing = pdx >= 0 ? 1 : -1;
      }

      // Cute playful hop in 2D!
      if (G.Input.justPressed.cancel) this.hopQueued = true;
      if (this.jumpZ <= 0 && (this.hopQueued || G.Input.held.cancel)) {
        this.hopQueued = false;
        this.takeoff=this.time;
        this.jumpVz = 390;
        G.Audio.sfx.flutter();
      }
      if (this.jumpZ > 0 || this.jumpVz > 0) {
        this.jumpZ += this.jumpVz * dt;
        this.jumpVz -= 1260 * dt;
        if (this.jumpZ < 0) { this.landed=this.time; this.jumpZ = 0; this.jumpVz = 0; }
      }

      if (G.Input.justPressed.special) { G.Audio.sfx.uiOk(); this.openDecorator(); return; }
      if (G.Input.justPressed.action) {
        if (this.mimiVisit) this.interactMimi();
        else this.callDesignerMimi();
        return;
      }
      if (G.Input.justPressed.confirm) {
        const near = this.getNearbyHotspot();
        if (near) {
          G.Audio.sfx.uiOk();
          near.action();
        } else if (G.state.pet && G.state.pet !== 'none' && Math.hypot(this.x - this.petX, this.y - this.petY) < 92) {
          this.interactPet();
        } else {
          G.UI.toast('침대, 가구, 옷장이나 옆 방 문으로 걸어가 보세요!');
        }
      }
    },

    onCanvasClick(cx, cy) {
      if (this.albumWorld || this.decorOpen || this.rankModalOpen || this.expandModalRoom) return;
      if (this.roomId==='living' && Math.abs(cx-489)<80 && Math.abs(cy-238)<54) return G.Trips.album(this);
      const visitor = this.visitors.find(v=>Math.hypot(cx-v.x,cy-(v.y-55))<67);
      if (visitor) {
        this.walkTarget = this.targetAction = null;
        this.interactVisitor(visitor);
        return;
      }
      // Tap directly on visiting Designer Mimi!
      if (this.mimiVisit && Math.hypot(cx - this.mimiVisit.x, cy - (this.mimiVisit.y - 62)) < 71) {
        this.interactMimi();
        return;
      }
      // Tap directly on Pet Companion!
      if (G.state.pet && G.state.pet !== 'none' && Math.hypot(cx - this.petX, cy - (this.petY - 24)) < 54) {
        this.interactPet();
        return;
      }
      // Tap directly on any 2D Hotspot!
      for (const sp of this.getInteractiveHotspots()) {
        if (Math.hypot(cx - sp.x, cy - (sp.y - 24)) < Math.max(76, (sp.radius || 76) * 0.92)) {
          if (Math.hypot(this.x - sp.x, this.y - sp.y) < (sp.radius || 84) + 18) {
            G.Audio.sfx.uiOk();
            sp.action();
          } else {
            this.walkTarget = { x: Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, sp.x)), y: Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, sp.y)) };
            this.targetAction = sp.action;
            G.Audio.sfx.uiMove();
          }
          return;
        }
      }
      // Tap anywhere on the 2D floor to walk right there!
      this.walkTarget = {
        x: Math.max(FLOOR_MIN_X, Math.min(FLOOR_MAX_X, cx)),
        y: Math.max(FLOOR_MIN_Y, Math.min(FLOOR_MAX_Y, cy))
      };
      this.targetAction = null;
    },

    draw(ctx) {
      const t = this.time;
      if (this.drawRecommendation) {
        this.drawRecommendation(t, this.mimiVisit.mood);
        return;
      }
      const rep = G.Data.getHouseReport(G.state.house, G.state);

      // Build Y-Sorted 2D Actors (Harong + Pet Companion + Visiting Neighbors)!
      const actors = [];

      // 1. Adopted Pet Companion!
      if (G.state.pet && G.state.pet !== 'none' && G.HomeArt.drawPet) {
        const petWalking = Math.hypot(this.x - this.petX, this.y - this.petY) > 76;
        actors.push({
          y: this.petY,
          render: () => {
            G.HomeArt.drawPet(ctx, G.state.pet, this.petX, this.petY, {
              time: t, scale: 0.95, facing: this.petFacing, walking: petWalking, happy: this.petHappyTimer > 0 || this.partyActive
            });
          }
        });
      }

      // 2. Visiting Neighbors (single friend OR all 5 wearing party hats!)
      if (G.Neighbors) {
        if (this.farewell) {
          const p = this.farewell.time;
          for (const v of this.farewell.guests) {
            actors.push({ y: v.y, render: () => {
              ctx.save();
              ctx.globalAlpha *= Math.min(1, (1 - p) * 3);
              ctx.translate(v.x, v.y - 25 * Math.abs(Math.sin(p * Math.PI * 2)));
              ctx.rotate(.18 * Math.sin(p * Math.PI * 5));
              G.Neighbors.drawNeighbor(ctx, v.id, 0, 0, { time:t, scale:1.08, facing:v.facing, happy:true });
              G.Art.drawHeart(ctx, 0, -108 - 44*p, 18, '#fb5680');
              ctx.restore();
            } });
          }
        }
        for (const v of this.visitors) {
          actors.push({
            y: v.y,
            render: () => {
              const hop = v.play>0 ? Math.abs(Math.sin(v.play*9))*34 : 0;
              ctx.save();ctx.translate(v.x,v.y-hop);
              ctx.rotate(v.play>0 ? Math.sin(v.play*14)*.19 : 0);
              G.Neighbors.drawNeighbor(ctx,v.id,0,0,{
                time:t,scale:1.08,facing:v.facing,walking:v.walking,happy:v.play>0 || v.lineTimer>0
              });
              if (v.partyHat) G.Book.costume(ctx,this.partyTheme(),v,t,v.index);
              ctx.restore();
            }
          });
        }
      }

      // 2.2 Live Visiting Designer Mimi walking beside Harong!
      if (this.mimiVisit && G.HomeArt && G.HomeArt.drawDesigner) {
        const mv = this.mimiVisit;
        actors.push({
          y: mv.y,
          render: () => G.HomeArt.drawDesigner(ctx, mv.x, mv.y - 34, t, 1.05, mv.mood, mv.walking)
        });
      }

      // 2.5 Freshly Cooked Party Dish placed proudly on the center table during Cooking Party!
      if (this.partyDish && G.HomeArt.drawDish) {
        actors.push({
          y: 492,
          render: () => {
            G.HomeArt.drawDish(ctx, this.partyDish.id, 640, 444, 0.92, t, 0);
          }
        });
      }

      // 3. Harong in 2D!
      const expr = this.reactTimer > 0 ? this.reactExpr : 'happy';
      actors.push({
        y: this.y,
        render: () => {
          G.Art.drawDalsu(ctx, this.x, this.y - this.jumpZ, {
            time: t,
            scale: 1.14,
            facing: this.facing,
            walking: this.walking,
            jumping: this.jumpZ > 2, floorY:this.y,
            ...G.ArtStyle.hop(t,this),
            expression: expr
          });
        }
      });

      // Smooth Left-Viewport Live Room Framing while Right Decorator Drawer is open!
      const camP = this.decorCamT || 0;
      if (camP > 0.004) {
        const bgG = ctx.createLinearGradient(0, 0, 0, H);
        bgG.addColorStop(0, '#fef3c7');
        bgG.addColorStop(1, '#fed7aa');
        ctx.fillStyle = bgG;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.save();
      if (camP > 0.004) {
        // Fit the entire 1280x720 room cleanly inside the left 58% showcase (x: 10..750, y: 156..574)!
        const sc = 1 - 0.42 * camP;
        const tx = 10 * camP;
        const ty = 156 * camP;
        ctx.translate(tx, ty);
        ctx.scale(sc, sc);
      }

      // Draw full 2D Cozy Room with Y-sorted props + actors!
      G.HomeArt.drawHouseRoom2D(ctx, G.state.house, this.roomId, t, actors);

      // Dreamy Room Ambiance Particles
      if (rep.ambiance !== 'none') {
        for (const rp of this.roomParticles) {
          ctx.save(); ctx.globalAlpha = 0.65;
          if (rep.ambiance === 'stars') G.Art.drawStar(ctx, rp.x, rp.y, 4, rp.r + 2, rp.r * 0.45, '#fde047');
          else if (rep.ambiance === 'petals') { ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r + 2, rp.r * 0.6, t + rp.phase, 0, Math.PI * 2); ctx.fill(); }
          else if (rep.ambiance === 'blossoms') G.Art.drawHeart(ctx, rp.x, rp.y, rp.r + 1, '#f9a8d4');
          else G.Art.drawStar(ctx, rp.x, rp.y, 4, rp.r + 1, rp.r * 0.4, '#fef08a');
          ctx.restore();
        }
      }

      // Speech bubbles above Designer Mimi, Visitors & Harong (always drawn cleanly on top!)
      if (!this.decorOpen && this.mimiVisit && this.mimiVisit.bubbleTimer > 0 && this.mimiVisit.bubble) {
        const mv = this.mimiVisit;
        G.Art.drawSpeechBubble(ctx, Math.max(220, Math.min(W - 220, mv.x)), Math.max(122, mv.y - 153), `🎀 ${mv.bubble}`, {
          bg: '#fdf2f8', border: '#ec4899', color: '#9d174d', fontSize: 27
        });
      }
      for (const v of this.visitors) {
        if(v.play>0) {
          const kind = this.partyTheme();
          const progress=1-v.play/1.75;
          if (kind==='kitchen') {
            const p=.5-.5*Math.cos(progress*Math.PI*2);
            G.HomeArt.drawDish(ctx,this.partyDish?.id || 'pancake',v.x+(this.x-v.x)*p,
              v.y-108+(this.y-v.y)*p-Math.sin(Math.PI*p)*64,.58,t);
          } else G.Book.exchange(ctx,kind==='playroom'?1:kind,v.x,v.y-117,this.x,this.y-103,progress,26);
        } else if (v.lineTimer > 0 && v.line) {
          G.Art.drawSpeechBubble(ctx, Math.max(190, Math.min(W - 190, v.x)), v.y - 112, `${v.nb.emoji} ${v.line}`, {
            bg: '#fffbeb', border: '#f59e0b', color: '#92400e', fontSize: 24
          });
        }
      }
      if (!this.partyWelcome && !this.visitors.some(v=>v.play>0) && !this.decorOpen && !this.rankModalOpen && !this.expandModalRoom && !(this.mimiVisit?.bubbleTimer > 0) && !(this.reactTimer > 0)) {
        const near = this.getNearbyHotspot();
        if (near) {
          G.Art.drawSpeechBubble(ctx, Math.max(170, Math.min(W - 170, near.x)), Math.max(130, near.y - (near.id === 'mimi_guide' ? 152 : 118)) + Math.sin(t * 6) * 4, near.label, {
            bg: '#fef08a', border: '#b45309', color: '#78350f', fontSize: 27
          });
        }
      }
      if (this.reactTimer > 0 && this.reactBubble) {
        G.Art.drawSpeechBubble(ctx, Math.max(210, Math.min(W - 210, this.x)), Math.max(115, this.y - this.jumpZ - 114), this.reactBubble, {
          bg: '#fff1f2', border: '#ec4899', color: '#9d174d', fontSize: 25
        });
      }

      if (this.itemEffect) {
        const {start,x,y,icon}=this.itemEffect;
        const age=this.time-start;
        if(age>1.7) this.itemEffect=null;
        else {
          ctx.save();
          ctx.textAlign='center';
          for(let i=-1;i<=1;i++){
            const p=Math.max(0,Math.min(1,(age-.18*Math.abs(i))/1.5));
            ctx.globalAlpha=Math.sin(p*Math.PI);
            ctx.font=(i?'38':'60')+'px sans-serif';
            ctx.fillText(i?'✨':icon,x+105*i*p,y-p*(i?86:130));
          }
          ctx.restore();
        }
      }
      // Celebration sparkles/hearts
      for (const c of this.celebrationFx) {
        ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
        if (c.kind === 'heart') G.Art.drawHeart(ctx, c.x, c.y, 10, c.color);
        else G.Art.drawStar(ctx, c.x, c.y, 5, 10, 4.5, c.color);
        ctx.restore();
      }
      ctx.restore(); // end live room showcase transform

      // Live Room Showcase Header Badge above the framed room while decorating!
      if (camP > 0.35) {
        const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.roomId);
        ctx.save();
        ctx.globalAlpha = Math.min(1, (camP - 0.35) / 0.55);
        ctx.fillStyle = 'rgba(255, 253, 247, 0.96)';
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 3.5;
        G.Art.drawRoundedRect(ctx, 112, 92, 540, 48, 24);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#be185d';
        ctx.font = '900 18px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`✨ 실시간 미리보기 · ${rm ? `${rm.emoji} ${rm.name}` : '우리 집'} (${rep.rank.emoji} ${rep.score}점)`, 382, 123);
        ctx.restore();
      }

      // (Home Action Pills live cleanly in #home-hud-bar & #home-mimi-bar DOM -> ZERO overlap!)
    }
  };

  /* =====================================================================
   * 2. INTERIOR DESIGN SHOP + DEDICATED VISUAL CONSULTATION STUDIO (미미 상담실!)
   * ===================================================================== */
  const InteriorShopScene = {
    time: 0,
    tabIdx: 0,
    selIdx: 0,
    targetRoomId: 'living',
    tipIdx: 0,
    orderedEntries: [],
    roomPreviewCtx: null,
    designerMood: 'welcome',
    designerMoodTimer: 0,
    kioskAnim: null,

    enter(opts = {}) {
      this.time = 0;
      const tabs = getInteriorShopTabs();
      const consultIdx = tabs.findIndex((tb) => tb.id === 'consult');
      this.tabIdx = consultIdx >= 0 ? consultIdx : 0; // Opens directly into 🎀 상담실 (with 👑 레전드 gleaming at far left once unlocked!)
      this.selIdx = 0;
      const tips = G.Data.DESIGNER_TIPS || [];
      this.tipIdx = (typeof opts.tipIdx === 'number' && tips.length) ? ((opts.tipIdx % tips.length) + tips.length) % tips.length : 0;
      this.kioskAnim = null;
      const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];
      this.targetRoomId = unlocked.includes(G.state.house.activeRoom) ? G.state.house.activeRoom : 'living';
      this.designerMood = 'sparkle';
      this.designerMoodTimer = 2.4;
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'LB/RB', cls: 'hint-pad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'hint-pad', label: '테마 · 물건 선택' },
        { badge: '★', cls: 'hint-confirm', label: '선택 (Enter)' },
        { badge: '✦', cls: 'hint-action', label: '미미와 집으로 (X)' },
        { badge: '↩', cls: 'hint-cancel', label: '마을로 나가기 (Esc)' }
      ]);
    },

    selectConsultTheme(idx) {
      const tips = G.Data.DESIGNER_TIPS || [];
      if (!tips.length) return;
      this.tipIdx = ((idx % tips.length) + tips.length) % tips.length;
      this.designerMood = 'sparkle';
      this.designerMoodTimer = 2.6;
      G.Audio.sfx.uiOk();
      this.renderOverlay();
    },

    visitHome() {
      G.Audio.sfx.uiOk();
      G.switchScene('home', { roomId: this.targetRoomId, tipIdx: this.tipIdx });
    },

    checkInteriorMilestones() {
      const s = G.state;
      const newly = G.Data.claimHouseRankRewards ? G.Data.claimHouseRankRewards(s) : [];
      if (newly.length > 0) {
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        const top = newly[newly.length - 1];
        const bonus = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 🪙 +${bonus}개!! ✨`, 4200);
      }
    },

    getTabs() {
      return getInteriorShopTabs();
    },

    switchTab(nextIdx) {
      const tabs = getInteriorShopTabs();
      this.tabIdx = ((nextIdx % tabs.length) + tabs.length) % tabs.length;
      this.selIdx = 0;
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
      this.roomPreviewCtx = null;
      G.UI.hideOverlay();
      G.Audio.sfx.uiOk();
      G.Input.vibrate(120, 0.3, 0.45);
      G.UI.setHints([
        { badge: '★', cls: 'hint-confirm', label: '인테리어 레전드 키오스크 바로 열기 (Enter/터치)' }
      ]);
    },

    finishLegendKioskAnim() {
      this.kioskAnim = null;
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'LB/RB', cls: 'hint-pad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'hint-pad', label: '테마 · 물건 선택' },
        { badge: '★', cls: 'hint-confirm', label: '선택 (Enter)' },
        { badge: '↩', cls: 'hint-cancel', label: '마을로 나가기 (Esc)' }
      ]);
    },

    onCanvasClick() {
      if (this.kioskAnim && this.kioskAnim.timer > 0.25) {
        this.finishLegendKioskAnim();
      }
    },

    buildOrderedSections() {
      const tabs = getInteriorShopTabs();
      const tab = tabs[this.tabIdx] || tabs[0];
      if (tab.id === 'consult') {
        this.orderedEntries = [];
        return { tab, unowned: [], owned: [], ordered: [] };
      }
      if (tab.id === 'legend') {
        if (!(G.state.adventure && G.state.adventure.legendCard)) {
          this.orderedEntries = [];
          return { tab, unowned: [], owned: [], ordered: [] };
        }
        const roomCfg = G.Data.getRoomConfig(G.state.house, this.targetRoomId);
        const unowned = [];
        const owned = [];
        (G.Data.LEGEND_INTERIOR_ITEMS || []).forEach((meta) => {
          const catList = G.Data.INTERIOR_CATALOG[meta.catId] || [];
          const item = catList.find((x) => x.id === meta.itemId);
          if (!item) return;
          const ownedIds = G.state.house[meta.ownedKey] || [];
          const isOwned = ownedIds.includes(item.id);
          const entry = {
            item,
            meta,
            st: { owned: isOwned, equipped: roomCfg[meta.catId] === item.id }
          };
          if (isOwned) owned.push(entry);
          else unowned.push(entry);
        });
        const ordered = [];
        unowned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
        owned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
        this.orderedEntries = ordered;
        return { tab, unowned, owned, ordered };
      }
      if (tab.id === 'rooms') {
        const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];
        const unowned = [];
        const owned = [];
        G.Data.HOUSE_ROOMS.forEach((rm) => {
          const isOpen = unlocked.includes(rm.id);
          const st = { owned: isOpen, equipped: this.targetRoomId === rm.id };
          if (isOpen) owned.push({ item: rm, st });
          else unowned.push({ item: rm, st });
        });
        const ordered = [];
        unowned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
        owned.forEach((e) => { e.navIdx = ordered.length; ordered.push(e); });
        this.orderedEntries = ordered;
        return { tab, unowned, owned, ordered };
      }

      const list = (G.Data.INTERIOR_CATALOG[tab.id] || []).filter((it) => !it.legendOnly);
      const ownedIds = G.state.house[tab.ownedKey] || [];
      const roomCfg = G.Data.getRoomConfig(G.state.house, this.targetRoomId);
      const eqId = roomCfg[tab.id];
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
      const tabs = getInteriorShopTabs();
      const consultIdx = tabs.findIndex((tb) => tb.id === 'consult');
      this.tabIdx = consultIdx >= 0 ? consultIdx : 0;
      this.selectConsultTheme(this.tipIdx + 1);
    },

    buyOrApply() {
      const tabs = getInteriorShopTabs();
      const tab = tabs[this.tabIdx] || tabs[0];
      if (tab.id === 'consult') {
        this.visitHome();
        return;
      }
      const entry = this.getSelectedEntry();
      if (!entry) return;
      const { item, st } = entry;
      const s = G.state;

      if (tab.id === 'rooms') {
        if (st.owned) {
          this.targetRoomId = item.id;
          s.house.activeRoom = item.id;
          G.Data.saveState(s, { silent: true });
          G.Audio.sfx.uiOk();
          this.renderOverlay();
          return;
        }
        if (s.money < item.price) {
          G.Audio.sfx.error();
          G.UI.toast(`🪙 동전 ${item.price - s.money}개 더 필요해요!`);
          return;
        }
        s.money -= item.price;
        if (!Array.isArray(s.house.unlockedRooms)) s.house.unlockedRooms = ['living'];
        if (!s.house.unlockedRooms.includes(item.id)) s.house.unlockedRooms.push(item.id);
        this.targetRoomId = item.id;
        s.house.activeRoom = item.id;
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        G.Audio.sfx.craftDone();
        const newly = G.Data.claimHouseRankRewards ? G.Data.claimHouseRankRewards(s) : [];
        if (newly.length > 0) {
          G.Data.saveState(s, { manual: true }); G.UI.updateHUD();
          const top = newly[newly.length - 1];
          const bonus = newly.reduce((acc, r) => acc + r.reward, 0);
          G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 🪙 +${bonus}개!! ✨`, 4200);
        }
        this.renderOverlay();
        return;
      }

      if (tab.id === 'legend') {
        const meta = entry.meta;
        if (!meta) return;
        if (st.owned) {
          G.Data.setRoomSlot(s.house, this.targetRoomId, meta.catId, item.id);
          G.Data.saveState(s);
          G.Audio.sfx.uiOk();
          this.renderOverlay();
          return;
        }
        if (s.money < item.price) {
          G.Audio.sfx.error();
          G.UI.toast(`🪙 동전 ${item.price - s.money}개 더 필요해요!`);
          return;
        }
        s.money -= item.price;
        if (!s.house[meta.ownedKey].includes(item.id)) s.house[meta.ownedKey].push(item.id);
        G.Data.setRoomSlot(s.house, this.targetRoomId, meta.catId, item.id);
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        G.Audio.sfx.craftDone();
        G.Input.vibrate(220, 0.45, 0.65);
        this.checkInteriorMilestones();
        this.renderOverlay();
        const newIdx = this.orderedEntries.findIndex((e) => e.item.id === item.id);
        if (newIdx >= 0 && newIdx !== this.selIdx) {
          this.selIdx = newIdx;
          this.renderOverlay();
        }
        return;
      }

      if (st.owned) {
        G.Data.setRoomSlot(s.house, this.targetRoomId, tab.id, item.id);
        G.Data.saveState(s);
        G.Audio.sfx.uiOk();
        this.renderOverlay();
        return;
      }

      if (s.money < item.price) {
        G.Audio.sfx.error();
        G.UI.toast(`🪙 동전 ${item.price - s.money}개 더 필요해요!`);
        return;
      }

      s.money -= item.price;
      s.house[tab.ownedKey].push(item.id);
      G.Data.setRoomSlot(s.house, this.targetRoomId, tab.id, item.id);
      G.Data.saveState(s);
      G.UI.updateHUD();
      G.Audio.sfx.buy();
      const newly = G.Data.claimHouseRankRewards ? G.Data.claimHouseRankRewards(s) : [];
      if (newly.length > 0) {
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        const top = newly[newly.length - 1];
        const bonus = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 🪙 +${bonus}개!! ✨`, 4200);
      }
      this.renderOverlay();
      const newIdx = this.orderedEntries.findIndex((e) => e.item.id === item.id);
      if (newIdx >= 0 && newIdx !== this.selIdx) {
        this.selIdx = newIdx;
        this.renderOverlay();
      }
    },

    renderTileHtml(entry, tabId) {
      const { item, st, navIdx } = entry;
      const canBuy = !st.owned && G.state.money >= item.price;
      const cls = ['shelf-tile'];
      if (navIdx === this.selIdx) cls.push('selected');
      if (st.equipped) cls.push('state-equipped');
      else if (st.owned) cls.push('state-owned');
      else if (canBuy) cls.push('state-canbuy');
      else cls.push('state-locked');

      let tagHtml = '';
      if (tabId === 'rooms') {
        if (st.equipped) tagHtml = '<span class="tile-tag tag-equipped">★ 선택 중</span>';
        else if (st.owned) tagHtml = '<span class="tile-tag tag-owned">✓ 확장 완료</span>';
        else if (canBuy) tagHtml = `<span class="tile-tag tag-buy">🏗️ 🪙 ${item.price}개</span>`;
        else tagHtml = `<span class="tile-tag tag-locked">🔒 🪙 ${item.price}개</span>`;
      } else {
        if (st.equipped) tagHtml = '<span class="tile-tag tag-equipped">★ 놓았어</span>';
        else if (st.owned) tagHtml = '<span class="tile-tag tag-owned">✓ 내 물건</span>';
        else if (canBuy) tagHtml = `<span class="tile-tag tag-buy">🪙 ${item.price}개</span>`;
        else tagHtml = `<span class="tile-tag tag-locked">🔒 🪙 ${item.price}개</span>`;
      }

      return `
        <button class="${cls.join(' ')}" data-nav-idx="${navIdx}" type="button">
          <div class="tile-top-row">${tagHtml}</div>
          <canvas class="tile-thumb" id="int-thumb-${navIdx}" width="160" height="120"></canvas>
          <div class="tile-name">${item.emoji} ${item.name}</div>
        </button>
      `;
    },

    renderConsultStudioOverlay() {
      const tabs = getInteriorShopTabs();
      const rooms = G.state.house.unlockedRooms;
      const room = G.Data.HOUSE_ROOMS.find(r => r.id === this.targetRoomId);
      const plan = roomPlan(this.targetRoomId, this.tipIdx);
      this.roomPreviewCtx = null;
      this.drawStudio = showMimiPreview({
        roomId: this.targetRoomId, plan,
        header: `<div class="ui-title">🎀 미미 상담실</div>
          <div class="ui-tabs">
            ${tabs.map((tb, i) => `
              <button class="ui-tab ${tb.id === 'legend' ? (i === 0 ? 'legend-tab legend-vip-front' : 'legend-tab') : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}">${tb.label}</button>
            `).join('')}
          </div>
          <button class="ui-close-btn" id="int-close">나가기</button>`,
        line: '우리 집에서 볼까?',
        actions: `${rooms.length > 1 ? `<button id="mimi-room-change">${room.emoji} ${room.name} ▶</button>` : ''}
          <button id="mimi-visit" class="suggest">미미와 집으로</button>`,
        move: dir => this.selectConsultTheme(this.tipIdx + dir)
      });
      document.getElementById('int-close').onclick = () => G.switchScene('village', { spawnAt: 'interior' });
      document.getElementById('mimi-visit').onclick = () => this.visitHome();
      const change = document.getElementById('mimi-room-change');
      if (change) change.onclick = () => {
        this.targetRoomId = rooms[(rooms.indexOf(this.targetRoomId) + 1) % rooms.length];
        this.renderOverlay();
      };
      document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.onclick = () => this.switchTab(Number(btn.dataset.tab));
      });
    },

    renderOverlay() {
      const tabs = getInteriorShopTabs();
      if (this.tabIdx < 0 || this.tabIdx >= tabs.length) this.tabIdx = 0;
      const activeTab = tabs[this.tabIdx];
      if (activeTab && activeTab.id === 'consult') {
        this.renderConsultStudioOverlay();
        return;
      }

      // Locked Legend Kiosk screen inside Interior Shop!
      const hasLegend = !!(G.state.adventure && G.state.adventure.legendCard);
      if (activeTab && activeTab.id === 'legend' && !hasLegend) {
        this.orderedEntries = [];
        const rCards = (G.state.adventure && G.state.adventure.rainbowCards) || 0;
        const html = `
          <div class="ui-card shop-card">
            <div class="ui-header">
              <div class="ui-title">🛋️ 인테리어 가게 <span class="shop-count-pill">🪙 ${G.state.money}개</span></div>
              <div class="ui-tabs">
                ${tabs.map((tb, i) => `
                  <button class="ui-tab ${tb.id === 'legend' ? (i === 0 ? 'legend-tab legend-vip-front' : 'legend-tab') : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
                `).join('')}
              </div>
              <button class="ui-close-btn" id="int-close" type="button">나가기</button>
            </div>
            <div class="legend-locked-box">
              <div class="legend-locked-inner">
                <div class="legend-locked-icon">👑🏡🔒</div>
                <div class="legend-locked-title">인테리어 레전드 VIP 키오스크</div>
                <div class="legend-locked-desc">
                  보물섬 엔딩 <strong>3회차</strong>를 클리어하고 <strong>🌈 무지개 카드 3장</strong>으로<br/>
                  <strong>[👑 나만의 레전드 카드]</strong>를 받으면 열리는 비밀 VIP 인테리어 키오스크예요!
                </div>
                <div class="legend-locked-pips">
                  ${[1, 2, 3].map((n) => `<span class="legend-pip ${n <= rCards ? 'got' : ''}">${n <= rCards ? `🌈 카드 #${n} 획득!` : `🔒 비밀 카드 #${n}`}</span>`).join('')}
                </div>
                <div class="legend-locked-hint">✨ 다이아 궁전 벽지 · 무지개 왕좌 침대 · 오로라 샹들리에 · [나의 레전드 카드 황금 액자]가 기다려요!</div>
              </div>
            </div>
          </div>
        `;
        G.UI.showOverlay(html);
        this.roomPreviewCtx = null;
        document.getElementById('int-close').onclick = () => {
          G.Audio.sfx.uiBack();
          G.switchScene('village', { spawnAt: 'interior' });
        };
        document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
          btn.onclick = () => this.switchTab(Number(btn.dataset.tab));
        });
        return;
      }

      const { tab, unowned, owned, ordered } = this.buildOrderedSections();
      if (this.selIdx >= ordered.length) this.selIdx = Math.max(0, ordered.length - 1);
      const selEntry = ordered[this.selIdx];
      const selItem = selEntry ? selEntry.item : null;
      const selSt = selEntry ? selEntry.st : null;
      const unlockedRooms = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];

      let ctaCls = 'shop-cta-btn cta-buy';
      let ctaTxt = '🛒 구매하기';
      if (selItem && selSt) {
        if (tab.id === 'rooms') {
          if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = `★ [${selItem.name}] 꾸미는 중!`; }
          else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = `🏡 [${selItem.name}] 꾸미기로 선택`; }
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🏗️ 🪙 ${selItem.price}개로 새 방 열기!`; }
          else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 🪙 ${selItem.price - G.state.money}개 더 필요해요`; }
        } else {
          if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = '★ 현재 방에 배치됨'; }
          else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = '🏡 이 방에 바로 배치!'; }
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🛒 🪙 ${selItem.price}개에 사고 배치!`; }
          else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 🪙 ${selItem.price - G.state.money}개 더 필요해요`; }
        }
      }

      const roomPickHtml = unlockedRooms.length > 1 ? `
        <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;width:100%;">
          ${unlockedRooms.map((rid) => {
            const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === rid);
            if (!rm) return '';
            const act = rid === this.targetRoomId;
            return `<button class="mini-consult-btn" data-troom="${rid}" style="${act ? 'background:#ec4899;color:#fff;border-color:#9d174d;' : ''}" type="button">${rm.emoji}${rm.name}</button>`;
          }).join('')}
        </div>
      ` : '';

      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">${tab.id === 'legend' ? '👑 인테리어 레전드 키오스크' : '🛋️ 인테리어 가게'} <span class="shop-count-pill">수집 ${owned.length}/${ordered.length} · 🪙 ${G.state.money}개</span></div>
            <div class="ui-tabs">
              ${tabs.map((tb, i) => `
                <button class="ui-tab ${tb.id === 'legend' ? `legend-tab${hasLegend ? ' legend-vip-front' : ''}` : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="int-close" type="button">나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview interior-left-pane">
              <div class="preview-stage-title">🏡 우리 집 미리보기</div>
              ${roomPickHtml}
              <canvas id="int-room-preview" class="preview-canvas-room" width="260" height="146"></canvas>
              <div class="preview-name-pill">${selItem ? `${selItem.emoji} ${selItem.name}` : ''}</div>
            </div>

            <div class="shelf-col">
              <div class="shelf-scroll">
                <div class="shelf-section">
                  <div class="shelf-section-head head-new">
                    <span>${tab.id === 'rooms' ? '🏗️ 새로 열 수 있는 방' : '🛋️ 새로 꾸밀 물건'}</span>
                    <span class="shelf-sub-count">${unowned.length}개</span>
                  </div>
                  ${unowned.length > 0 ? `
                    <div class="shelf-grid">
                      ${unowned.map((e) => this.renderTileHtml(e, tab.id)).join('')}
                    </div>
                  ` : '<div class="shelf-all-done">🎉 이 코너를 모두 완성했어요! 최고예요! ✨</div>'}
                </div>

                ${owned.length > 0 ? `
                  <div class="shelf-section">
                    <div class="shelf-section-head head-owned">
                      <span>${tab.id === 'rooms' ? '✅ 열린 우리 집 방 (누르면 꾸밀 방 전환!)' : '✅ 내가 가진 인테리어 (누르면 바로 배치!)'}</span>
                      <span class="shelf-sub-count">${owned.length}개 보유</span>
                    </div>
                    <div class="shelf-grid">
                      ${owned.map((e) => this.renderTileHtml(e, tab.id)).join('')}
                    </div>
                  </div>
                ` : ''}
              </div>

              <div class="shelf-action-dock">
                <div class="dock-info">
                  <div class="dock-title">${selItem ? `${selItem.emoji} ${selItem.name}` : ''}</div>
                  <div class="dock-desc">${selItem ? selItem.desc : ''}</div>
                </div>
                <button id="int-buy-btn" class="${ctaCls} dock-cta-btn" type="button">${ctaTxt}</button>
              </div>
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);
      const rc = document.getElementById('int-room-preview');
      this.roomPreviewCtx = rc ? rc.getContext('2d') : null;

      ordered.forEach((e) => {
        const cv = document.getElementById(`int-thumb-${e.navIdx}`);
        if (cv) G.HomeArt.drawInteriorThumb(cv.getContext('2d'), (tab.id === 'legend' && e.meta) ? e.meta.catId : tab.id, e.item, this.time);
      });

      document.getElementById('int-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'interior' });
      };
      document.getElementById('int-buy-btn').onclick = () => this.buyOrApply();
      const openCons = document.getElementById('int-open-consult');
      if (openCons) openCons.onclick = () => {
        const ci = getInteriorShopTabs().findIndex((tb) => tb.id === 'consult');
        this.tabIdx = ci >= 0 ? ci : 0;
        G.Audio.sfx.uiOk();
        this.renderOverlay();
      };
      document.querySelectorAll('[data-troom]').forEach((btn) => {
        btn.onclick = () => {
          this.targetRoomId = btn.dataset.troom;
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        };
      });
      document.querySelectorAll('.ui-tab[data-tab]').forEach((btn) => {
        btn.onclick = () => this.switchTab(Number(btn.dataset.tab));
      });
      document.querySelectorAll('.shelf-tile[data-nav-idx]').forEach((tile) => {
        tile.onclick = () => {
          const idx = Number(tile.dataset.navIdx);
          if (this.selIdx === idx) this.buyOrApply();
          else {
            this.selIdx = idx;
            G.Audio.sfx.uiMove();
            this.renderOverlay();
          }
        };
      });
      const intTabsEl = document.querySelector('.ui-tabs');
      if (intTabsEl && this.tabIdx <= 1) {
        intTabsEl.scrollLeft = 0;
      } else {
        const activeIntTab = document.querySelector('.ui-tab.active');
        if (activeIntTab && activeIntTab.scrollIntoView) activeIntTab.scrollIntoView({ inline: 'center', block: 'nearest' });
      }
      const actTile = document.querySelector('.shelf-tile.selected');
      if (actTile) actTile.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },

    moveSelection(dir) {
      const total = this.orderedEntries.length;
      if (total <= 1) return;
      const next = navigateInterior2D(this.selIdx, dir, total);
      if (next !== this.selIdx) {
        this.selIdx = next;
        G.Audio.sfx.uiMove();
        this.renderOverlay();
      }
    },

    update(dt) {
      this.time += dt;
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
      if (this.designerMoodTimer > 0) {
        this.designerMoodTimer -= dt;
        if (this.designerMoodTimer <= 0) this.designerMood = 'welcome';
      }
      const curTab = getInteriorShopTabs()[this.tabIdx];
      if (G.Input.justPressed.prevTab) {
        this.switchTab(this.tabIdx - 1);
      } else if (G.Input.justPressed.nextTab) {
        this.switchTab(this.tabIdx + 1);
      } else if (curTab && curTab.id === 'consult') {
        if (G.Input.menuDir.up || G.Input.menuDir.down) document.getElementById('mimi-room-change')?.click();
        else if (G.Input.menuDir.left) this.selectConsultTheme(this.tipIdx - 1);
        else if (G.Input.menuDir.right) this.selectConsultTheme(this.tipIdx + 1);
        else if (G.Input.justPressed.confirm || G.Input.justPressed.action) this.visitHome();
        else if (G.Input.justPressed.cancel) { G.Audio.sfx.uiBack(); G.switchScene('village', { spawnAt: 'interior' }); }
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
      if (this.kioskAnim) {
        const p = Math.min(1, this.kioskAnim.timer / this.kioskAnim.duration);
        G.WorldArt.drawLegendKioskAnim(ctx, G.state, p, this.time, '👑 인테리어 레전드 VIP 키오스크');
        return;
      }
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(1, '#ede9fe');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      const tab = getInteriorShopTabs()[this.tabIdx];
      if (tab && tab.id === 'consult') {
        this.drawStudio(this.time, this.designerMood);
        return;
      }
      if (this.roomPreviewCtx) {
        let previewRoomId = this.targetRoomId;
        let previewHouse;
        if (tab && tab.id === 'rooms') {
          const entry = this.getSelectedEntry();
          if (entry) previewRoomId = entry.item.id;
          previewHouse = G.state.house;
        } else if (tab && tab.id === 'legend') {
          const entry = this.getSelectedEntry();
          previewHouse = JSON.parse(JSON.stringify(G.state.house));
          if (entry && entry.meta) G.Data.setRoomSlot(previewHouse, previewRoomId, entry.meta.catId, entry.item.id);
        } else {
          const entry = this.getSelectedEntry();
          previewHouse = JSON.parse(JSON.stringify(G.state.house));
          if (entry && tab) G.Data.setRoomSlot(previewHouse, previewRoomId, tab.id, entry.item.id);
        }
        G.HomeArt.drawHouseRoom2D(this.roomPreviewCtx, previewHouse, previewRoomId, this.time, [], {
          drawMiniDalsu: true,
          dalsuExpr: this.designerMood === 'cheer' ? 'cheer' : 'excited'
        });
      }

    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.home = HomeScene;
  G.Scenes.interior = InteriorShopScene;
})(window.DalsuGame);
