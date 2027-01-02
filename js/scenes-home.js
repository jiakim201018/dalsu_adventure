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
   * 1. DALSU'S COZY 2D MULTI-ROOM HOUSE (🏡 2D 자유이동 + 4개 방 + 펫 + 홈파티!)
   * ===================================================================== */
  const FLOOR_MIN_X = 122;
  const FLOOR_MAX_X = 1158;
  const FLOOR_MIN_Y = 312;
  const FLOOR_MAX_Y = 648;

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
    mimiVisit: null, // Live Designer Mimi walking tour & interior tutorial state!
    roomParticles: [],
    celebrationFx: [],

    enter(opts = {}) {
      this.time = 0;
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

      this.jumpZ = 0;
      this.jumpVz = 0;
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
      this.mimiVisit = null;
      this.celebrationFx = [];
      this.visitors = [];
      this.partyActive = false;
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

      // Freshly Cooked Dish Party! (Free celebration with all 5 friends!)
      if (opts.cookingPartyDish) {
        this.startCookingParty(opts.cookingPartyDish);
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
    },

    syncHomeHudBar() {
      const bar = document.getElementById('home-hud-bar');
      if (!bar) return;
      const modalOpen = !!(this.decorOpen || this.rankModalOpen || this.expandModalRoom);
      bar.classList.toggle('hidden', modalOpen);
      const rep = G.Data.getHouseReport(G.state.house, G.state);
      const rankBtn = document.getElementById('home-btn-rank');
      const decorBtn = document.getElementById('home-btn-decor');
      const partyBtn = document.getElementById('home-btn-party');
      const mimiBtn = document.getElementById('home-btn-mimi');
      if (rankBtn) {
        const rankTxt = `🏆 ${rep.rank.emoji} Lv.${rep.rank.lv} · ${rep.score}점`;
        if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(rankBtn, rankTxt);
        else rankBtn.textContent = rankTxt;
        rankBtn.onclick = () => { G.Audio.sfx.uiOk(); this.openRankModal(); };
      }
      if (decorBtn) decorBtn.onclick = () => { G.Audio.sfx.uiOk(); this.openDecorator(); };
      if (partyBtn) partyBtn.onclick = () => { this.hostHomeParty(); };
      if (mimiBtn) {
        const visiting = !!this.mimiVisit;
        const mimiLabel = visiting ? '🎀 미미 안내 중' : '🎀 미미 부르기';
        if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(mimiBtn, mimiLabel);
        else mimiBtn.textContent = mimiLabel;
        mimiBtn.classList.toggle('is-visiting', visiting);
        mimiBtn.onclick = () => {
          if (this.mimiVisit) this.advanceMimiTutorial();
          else this.callDesignerMimi();
        };
      }
      this.syncMimiTourBar();
    },

    syncMimiTourBar() {
      const mimiBar = document.getElementById('home-mimi-bar');
      if (!mimiBar) return;
      const modalOpen = !!(this.decorOpen || this.rankModalOpen || this.expandModalRoom);
      const show = !!(this.mimiVisit && !modalOpen);
      mimiBar.classList.toggle('hidden', !show);
      if (!show) return;
      const mv = this.mimiVisit;
      const nextBtn = document.getElementById('mimi-btn-next');
      const decorBtn = document.getElementById('mimi-btn-decor');
      const studioBtn = document.getElementById('mimi-btn-studio');
      const byeBtn = document.getElementById('mimi-btn-bye');
      if (nextBtn) {
        const stepNum = Math.min(4, (mv.step || 0) + 1);
        const label = mv.step >= 4 ? '✨ 다시 안내' : `▶ 안내 (${stepNum}/4)`;
        if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(nextBtn, label);
        else nextBtn.textContent = label;
        nextBtn.onclick = () => this.advanceMimiTutorial();
      }
      if (decorBtn) decorBtn.onclick = () => { G.Audio.sfx.uiOk(); this.openDecorator(); };
      if (studioBtn) {
        studioBtn.onclick = () => {
          G.Audio.sfx.uiOk();
          G.switchScene('interior', { tipIdx: mv.recTipIdx || 0 });
        };
      }
      if (byeBtn) byeBtn.onclick = () => this.dismissDesignerMimi();
    },

    pickRecommendedThemeIdx() {
      const tips = G.Data.DESIGNER_TIPS || [];
      if (!tips.length) return 0;
      const s = G.state;
      const roomCfg = G.Data.getRoomConfig(s.house, this.roomId);
      let bestIdx = 0;
      let bestScore = -1;
      tips.forEach((tp, idx) => {
        let missing = 0;
        let equipped = 0;
        INT_TABS.forEach((tb) => {
          const itemId = tp.themeHouse && tp.themeHouse[tb.id];
          if (!itemId) return;
          if (!(s.house[tb.ownedKey] || []).includes(itemId)) missing++;
          if (roomCfg[tb.id] === itemId) equipped++;
        });
        // Prefer an unfinished theme that differs from current room look!
        const score = (missing > 0 ? 10 : 2) + (6 - equipped);
        if (score > bestScore) { bestScore = score; bestIdx = idx; }
      });
      return bestIdx;
    },

    callDesignerMimi() {
      const recIdx = this.pickRecommendedThemeIdx();
      const spawnX = Math.max(FLOOR_MIN_X + 36, Math.min(FLOOR_MAX_X - 36, this.x + (this.x > 640 ? -105 : 105)));
      const spawnY = Math.max(FLOOR_MIN_Y + 14, Math.min(FLOOR_MAX_Y - 14, this.y + 8));
      this.mimiVisit = {
        x: spawnX,
        y: spawnY,
        facing: this.x >= spawnX ? 1 : -1,
        walking: false,
        mood: 'cheer',
        moodTimer: 2.8,
        step: 0,
        bubble: '안녕 달수야! 디자이너 미미 왔어요! 같이 걸으며 집 꾸미기 알려줄게요! ✨',
        bubbleTimer: 6.5,
        lastZone: '',
        zoneCooldown: 2.2,
        recTipIdx: recIdx
      };
      this.reactTimer = 2.6;
      this.reactExpr = 'cheer';
      this.reactBubble = '와아~ 미미 실장님 어서 오세요!! 🎀💖';
      this.spawnCelebration(spawnX, spawnY - 40, 28);
      G.Audio.sfx.craftDone();
      G.UI.toast('🎀 디자이너 미미가 집에 놀러 왔어요! 함께 걸어다니며 인테리어 안내를 받아보세요!', 3600);
      this.syncHomeHudBar();
    },

    dismissDesignerMimi() {
      if (!this.mimiVisit) return;
      this.spawnCelebration(this.mimiVisit.x, this.mimiVisit.y - 40, 18);
      this.mimiVisit = null;
      this.reactTimer = 2.2;
      this.reactExpr = 'happy';
      this.reactBubble = '미미 실장님 다음에 또 놀러 오세요! 👋💖';
      G.Audio.sfx.uiBack();
      G.UI.toast('🎀 미미 실장님을 배웅했어요! 언제든 다시 부를 수 있어요!');
      this.syncHomeHudBar();
    },

    advanceMimiTutorial() {
      if (!this.mimiVisit) { this.callDesignerMimi(); return; }
      const mv = this.mimiVisit;
      mv.step = (mv.step % 4) + 1;
      mv.recTipIdx = this.pickRecommendedThemeIdx();
      mv.mood = 'sparkle';
      mv.moodTimer = 3.2;
      mv.bubbleTimer = 7.5;
      mv.zoneCooldown = 4.5;

      const s = G.state;
      const roomCfg = G.Data.getRoomConfig(s.house, this.roomId);
      const rep = G.Data.getHouseReport(s.house, s);
      const wp = (G.Data.INTERIOR_CATALOG.wallpaper || []).find((w) => w.id === roomCfg.wallpaper);
      const bed = (G.Data.INTERIOR_CATALOG.bed || []).find((b) => b.id === roomCfg.bed);
      const furn = (G.Data.INTERIOR_CATALOG.furniture || []).find((f) => f.id === roomCfg.furniture);
      const tips = G.Data.DESIGNER_TIPS || [];
      const rec = tips[mv.recTipIdx] || tips[0];

      if (mv.step === 1) {
        this.walkTarget = { x: 640, y: 435 };
        this.targetAction = null;
        mv.bubble = `1단계! 벽지·바닥이 분위기 핵심이에요! 지금 「${wp ? wp.name : '벽지'}」도 포근하죠? ✨`;
        G.Audio.sfx.bookAha();
      } else if (mv.step === 2) {
        this.walkTarget = { x: 350, y: 455 };
        this.targetAction = null;
        mv.bubble = `2단계! 「${bed ? bed.name : '침대'}」와 「${furn ? furn.name : '가구'}」 멋져요! 아래 [꾸며보기]로 바로 바꿔볼까요? 🛋️`;
        G.Audio.sfx.uiOk();
      } else if (mv.step === 3) {
        this.walkTarget = { x: 780, y: 485 };
        this.targetAction = null;
        mv.mood = 'cheer';
        let missing = 0;
        if (rec && rec.themeHouse) {
          INT_TABS.forEach((tb) => {
            const id = rec.themeHouse[tb.id];
            if (id && !(s.house[tb.ownedKey] || []).includes(id)) missing++;
          });
        }
        mv.bubble = rec
          ? `3단계 추천! 이 방엔 ${rec.emoji} 「${rec.shortName}」 테마 딱이에요! ${missing > 0 ? `(${missing}개 남음 · 세트 10%할인!)` : '(이미 다 모았어요!)'} 💖`
          : '3단계! 인테리어 가게 상담실에서 6가지 추천 테마를 한 번에 구경해 보세요! 💖';
        G.Audio.sfx.peach();
      } else {
        const unlockedCount = (s.house && Array.isArray(s.house.unlockedRooms)) ? s.house.unlockedRooms.length : 1;
        this.walkTarget = { x: 640, y: 565 };
        this.targetAction = null;
        mv.mood = 'cheer';
        mv.bubble = unlockedCount < 4
          ? `4단계! 문으로 방을 최대 4개까지 넓히면 집 등급(현재 Lv.${rep.rank.lv})과 보너스 코인이 쑥쑥 올라요! 🏆`
          : `4단계! 4개 방을 모두 열었네요 최고!! 방마다 다른 테마로 꾸며 Lv.8 드림팰리스 도전해요! 👑`;
        G.Audio.sfx.craftDone();
      }

      this.spawnCelebration(mv.x, mv.y - 45, 16);
      this.syncMimiTourBar();
    },

    interactMimi() {
      if (!this.mimiVisit) return;
      this.advanceMimiTutorial();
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

      // Walk smoothly side-by-side with Dalsu!
      const side = this.facing >= 0 ? -1 : 1;
      const desiredX = Math.max(FLOOR_MIN_X + 26, Math.min(FLOOR_MAX_X - 26, this.x + side * 94));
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

      // Live contextual commentary as Dalsu & Mimi walk together around the room!
      if (!this.decorOpen && !this.rankModalOpen && !this.expandModalRoom && mv.zoneCooldown <= 0) {
        const near = this.getNearbyHotspot();
        if (near && near.id && !near.id.startsWith('visitor_') && near.id !== 'mimi_guide' && near.id !== mv.lastZone) {
          mv.lastZone = near.id;
          mv.zoneCooldown = 5.2;
          mv.mood = 'sparkle';
          mv.moodTimer = 2.6;
          mv.bubbleTimer = 5.5;
          const roomCfg = G.Data.getRoomConfig(G.state.house, this.roomId);
          if (near.id === 'bed') {
            const bed = (G.Data.INTERIOR_CATALOG.bed || []).find((b) => b.id === roomCfg.bed);
            mv.bubble = `🛏️ 「${bed ? bed.name : '침대'}」 자리네요! 고급 침대로 바꾸면 낮잠 회복량도 늘어나요! ✨`;
          } else if (near.id === 'wardrobe') {
            mv.bubble = '👗 옷장 거울 앞이에요! 옷·날개·반려펫까지 예쁘게 코디해 보세요! 💖';
          } else if (near.id === 'kitchen' || near.id === 'pantry') {
            mv.bubble = '🍳 주방 코너네요! 모험에서 모은 재료로 요리하면 이웃 친구들과 요리 파티도 열 수 있어요!';
          } else if (near.id === 'furniture') {
            const f = (G.Data.INTERIOR_CATALOG.furniture || []).find((it) => it.id === roomCfg.furniture);
            mv.bubble = `🪑 「${f ? f.name : '가구'}」 포인트 좋아요! 피아노·자쿠지 같은 가구는 눌러서 놀 수도 있답니다! ✨`;
          } else if (near.id === 'decor') {
            mv.bubble = '🧸 귀여운 소품 구역이에요! 조명·벽장식까지 같이 맞추면 방이 훨씬 화사해져요! 💡';
          } else if (near.id.startsWith('arch_')) {
            mv.bubble = '🚪 옆 방으로 이어지는 문이에요! 같이 들어가 볼까요? 새 방을 열면 집 등급이 확 올라요! 🏗️';
          } else if (near.id === 'swing' || near.id === 'fountain') {
            mv.bubble = '🌸 하늘 정원은 최고의 힐링 공간이에요! 꽃그네랑 분수도 눌러서 즐겨보세요! 🌈';
          } else if (near.id === 'door') {
            mv.bubble = '🛍️ 집 밖 마을 왼쪽이 제 인테리어 가게예요! 놀러 오면 추천 테마 보여드릴게요! 🎀';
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
      // Bring Designer Mimi right into the next room with Dalsu!
      if (this.mimiVisit) {
        this.mimiVisit.x = Math.max(FLOOR_MIN_X + 30, Math.min(FLOOR_MAX_X - 30, this.x - this.facing * 88));
        this.mimiVisit.y = Math.max(FLOOR_MIN_Y + 14, Math.min(FLOOR_MAX_Y - 12, this.y + 8));
        this.mimiVisit.facing = this.facing;
        this.mimiVisit.lastZone = '';
        this.mimiVisit.zoneCooldown = 2.6;
        this.mimiVisit.recTipIdx = this.pickRecommendedThemeIdx();
        this.mimiVisit.mood = 'cheer';
        this.mimiVisit.moodTimer = 2.8;
        this.mimiVisit.bubbleTimer = 6.2;
        const roomTips = {
          living: '🛏️ 아늑한 거실! 벽지·침대·조명을 한 테마로 맞추면 정말 예뻐요! ✨',
          kitchen: '🍳 햇살 주방이에요! 달콤한 디저트 테이블이나 딸기 벽지 추천해요! 🍓',
          playroom: '🧸 별빛 놀이방! 우주·풍선·회전목마 소품으로 꿈의 아지트를 꾸며봐요! 🌈',
          garden: '🌸 하늘 정원 도착! 꽃그네랑 분수에 어울리는 화사한 테마 어때요? 💖'
        };
        this.mimiVisit.bubble = roomTips[nextRoomId] || '✨ 새 방도 같이 구경하고 꾸며봐요! 🎀';
        this.syncMimiTourBar();
      }
      // Bring active party guests into the new room with Dalsu!
      this.visitors.forEach((v, i) => {
        v.x = 340 + (i % 5) * 145;
        v.y = 405 + (i % 2) * 140;
        v.targetX = v.x;
        v.targetY = v.y;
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
        G.UI.toast(`🏆 우리 집 등급 달성!! 「${top.emoji} ${top.name}」 축하 보너스 +${sum}원!! ✨`, 4200);
      }
      this.syncHomeHudBar();
    },

    spawnSingleVisitor() {
      if (!G.Neighbors || !G.Neighbors.LIST.length) return;
      const list = G.Neighbors.LIST;
      const pick = list[Math.floor(Math.random() * list.length)];
      this.visitors = [{
        id: pick.id,
        nb: pick,
        x: 780,
        y: 445,
        facing: -1,
        targetX: 780,
        targetY: 445,
        waitTimer: 1.4,
        walking: false,
        line: G.Neighbors.getHousePraise(pick, G.state),
        lineTimer: 4.0,
        gifted: false,
        partyHat: false
      }];
    },

    hostHomeParty() {
      const COST = 120;
      if (G.state.money < COST) {
        G.Audio.sfx.error();
        G.UI.toast(`🎉 주민 전원 홈파티는 🪙 ${COST}원이 필요해요! (현재 ${G.state.money}원)`);
        return;
      }
      if (!G.Neighbors || !G.Neighbors.LIST.length) return;
      G.state.money -= COST;
      G.state.partiesHosted = (G.state.partiesHosted || 0) + 1;
      G.state.energy = G.state.maxEnergy;

      // Grant 2 rare gourmet cooking ingredients as party housewarming gifts!
      const gifts = [];
      for (let i = 0; i < 2; i++) {
        const ing = G.Data.INGREDIENTS[Math.floor(Math.random() * G.Data.INGREDIENTS.length)];
        if (G.state.kitchen && G.state.kitchen.ingredients) {
          G.state.kitchen.ingredients[ing.id] = (G.state.kitchen.ingredients[ing.id] || 0) + 1;
        }
        gifts.push(`${ing.emoji}${ing.name}`);
      }

      const spots = [[280, 445], [460, 585], [640, 390], [830, 580], [990, 455]];
      const partyLines = [
        '와아!! 달수네 홈파티 최고다!! 🎉💖',
        '케이크랑 과자 너무 맛있어!! 🍰✨',
        '우리 집 진짜 넓고 아늑해!! 🏡🌟',
        '신나게 춤추자!! 모두 만세!! 🥳🎶',
        '달수야 초대해 줘서 고마워!! 💕🎈'
      ];
      this.visitors = G.Neighbors.LIST.map((nb, i) => {
        G.Neighbors.addHeart(G.state, nb.id);
        return {
          id: nb.id,
          nb,
          x: spots[i][0],
          y: spots[i][1],
          facing: spots[i][0] < 640 ? 1 : -1,
          targetX: spots[i][0],
          targetY: spots[i][1],
          waitTimer: 0.8 + Math.random() * 1.6,
          walking: false,
          line: partyLines[i % partyLines.length],
          lineTimer: 4.5 + i * 0.4,
          gifted: false,
          partyHat: true
        };
      });
      this.partyActive = true;
      this.partyTimer = 18;
      this.reactTimer = 3.2;
      this.reactExpr = 'cheer';
      this.reactBubble = '와아!! 친구들 모두 환영해!! 신나는 홈파티!! 🎉🍰';
      this.spawnCelebration(640, 340, 48);
      this.spawnCelebration(360, 420, 24);
      this.spawnCelebration(920, 420, 24);
      G.Data.saveState(G.state, { manual: true });
      G.UI.updateHUD();
      G.Audio.sfx.craftDone();
      G.Input.vibrate(240, 0.5, 0.6);
      this.checkAndCelebrateMilestones();
      G.UI.toast(`🎉 주민 5명 전원 홈파티 시작! 친밀도 ♥ UP · 에너지 풀회복 · 선물 ${gifts.join(', ')}!`, 4500);
    },

    startCookingParty(recipe) {
      if (!recipe || !G.Neighbors || !G.Neighbors.LIST.length) return;
      this.partyDish = recipe;
      G.state.partiesHosted = (G.state.partiesHosted || 0) + 1;
      G.state.energy = G.state.maxEnergy;

      const spots = [[300, 445], [470, 580], [640, 395], [815, 575], [970, 455]];
      const lines = [
        `와아!! 달수가 만든 '${recipe.name}' 너무 맛있어!! ${recipe.emoji}💖`,
        `세상에서 제일 달콤한 요리 파티야!! 🍰✨`,
        `달수 셰프 최고!! 또 초대해 줘!! 🥳👩‍🍳`,
        `냠냠~ 한 입 먹으니 행복이 팡팡 터져!! 💕🎉`,
        `우리 마을 최고의 요리사 달수 만세!! 🌟🎈`
      ];
      this.visitors = G.Neighbors.LIST.map((nb, i) => {
        G.Neighbors.addHeart(G.state, nb.id);
        return {
          id: nb.id,
          nb,
          x: spots[i][0],
          y: spots[i][1],
          facing: spots[i][0] < 640 ? 1 : -1,
          targetX: spots[i][0],
          targetY: spots[i][1],
          waitTimer: 0.9 + Math.random() * 1.5,
          walking: false,
          line: lines[i % lines.length],
          lineTimer: 5.0 + i * 0.4,
          gifted: false,
          partyHat: true
        };
      });
      this.partyActive = true;
      this.partyTimer = 20;
      this.reactTimer = 3.6;
      this.reactExpr = 'cheer';
      this.reactBubble = `친구들아~ 내가 만든 '${recipe.name}' 같이 먹자!! ${recipe.emoji}🎉`;
      this.spawnCelebration(640, 440, 50);
      G.Data.saveState(G.state, { manual: true });
      G.UI.updateHUD();
      G.Audio.sfx.craftDone();
      G.Input.vibrate(240, 0.5, 0.6);
      this.checkAndCelebrateMilestones();
      G.UI.toast(`🎉 「${recipe.emoji} ${recipe.name}」 요리 파티!! 이웃 5명 전원 참석 · 친밀도 ♥ UP · 에너지 만피!! ✨`, 4800);
    },

    interactVisitor(v) {
      if (!v || !G.Neighbors) return;
      const nb = v.nb;
      v.facing = this.x >= v.x ? 1 : -1;
      if (!v.gifted) {
        v.gifted = true;
        const rep = G.Data.getHouseReport(G.state.house, G.state);
        const giftCoins = 8 + rep.rank.lv * 2;
        G.state.money += giftCoins;
        G.Neighbors.addHeart(G.state, nb.id);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.spawnCelebration(v.x, v.y - 50, 20);
        v.line = `집들이 선물이야! +${giftCoins}원! 우리 집 진짜 멋져!! 💖`;
        v.lineTimer = 4.2;
        G.UI.toast(`🎁 ${nb.emoji} ${nb.name}의 집들이 선물 +${giftCoins}원! (친밀도 ♥ UP!)`);
      } else {
        const lines = nb.visitLines || [G.Neighbors.getHousePraise(nb, G.state)];
        v.line = lines[Math.floor(Math.random() * lines.length)];
        v.lineTimer = 3.8;
        G.Audio.sfx.uiOk();
        this.spawnCelebration(v.x, v.y - 50, 10);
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
        this.reactBubble = `${pet ? pet.sound : '멍멍!'} (간식 -20원 · 애정도 ♥${G.state.petHearts[petId]}/5!)`;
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
            <div style="font-size:14.5px;font-weight:800;color:#334155;text-align:center;line-height:1.45;">
              ${rm.desc}<br/>
              <span style="color:#b45309;">✨ 확장하면 집 아늑함 점수 +160점 UP & 이 방도 따로 꾸밀 수 있어요!</span>
            </div>
            <button id="exp-buy-btn" class="shop-cta-btn ${canAfford ? 'cta-buy' : 'cta-locked'}" style="width:100%;font-size:16px;padding:11px;" type="button">
              ${canAfford ? `🏗️ 🪙 ${rm.price}원으로 「${rm.name}」 확장하기!` : `🔒 ${rm.price - G.state.money}원 더 필요해요 (현재 ${G.state.money}원)`}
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
          G.UI.toast(`🪙 돈이 ${rm.price - G.state.money}원 더 필요해요!`);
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
            <div class="ui-title">🏆 ${G.state.slotName || '달수'}의 집 등급표 (${rep.score}점 · 방 ${rep.unlockedRoomsCount}/4개)</div>
            <button class="ui-close-btn" id="rank-close" type="button">닫기</button>
          </div>
          <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
            <div style="background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:10px 14px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:17px;font-weight:900;color:#b45309;">${rep.rank.emoji} 현재 등급: ${rep.rank.name} (Lv.${rep.rank.lv})</div>
                <div style="font-size:12.5px;font-weight:800;color:#475569;">아늑함 <b>${rep.score}점</b> · 열린 방 <b>${rep.unlockedRoomsCount}/4</b> · 가구 <b>${rep.ownedCount}/${rep.totalCatalog}종</b>${rep.matchedSet ? ` · ✨ ${rep.matchedSet.title}` : ''}</div>
              </div>
              <button id="rank-go-interior" class="ui-tab active" type="button">🛋️ 인테리어 가게 가기</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;">
              ${G.Data.HOUSE_RANKS.map((r) => {
                const done = rep.rank.lv >= r.lv;
                const got = claimed.includes(r.lv);
                return `
                  <div style="border:2.5px solid ${done ? r.badgeColor : '#cbd5e1'};background:${done ? '#f0fdf4' : '#f8fafc'};border-radius:14px;padding:8px 10px;">
                    <div style="font-size:13.5px;font-weight:900;color:#1e293b;">${r.emoji} Lv.${r.lv} ${r.name}</div>
                    <div style="font-size:11.5px;font-weight:800;color:#475569;margin-top:2px;">필요 점수: ${r.minScore}점</div>
                    <div style="font-size:11.5px;font-weight:900;color:${done ? '#15803d' : '#b45309'};margin-top:2px;">
                      ${r.reward === 0 ? '✓ 기본 달성!' : got ? `✅ +${r.reward}원 수령!` : `🎁 보상: +${r.reward}원`}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div style="font-size:12px;font-weight:800;color:#64748b;">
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
      // Add Designer Mimi as a live interactive companion when visiting!
      if (this.mimiVisit) {
        list.push({
          id: 'mimi_guide',
          x: this.mimiVisit.x,
          y: this.mimiVisit.y,
          radius: 78,
          label: '🎀 미미에게 인테리어 안내 듣기!',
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
            '⛲ 10원 소원 퐁당! 오늘 모험 대박 행운이 올 거예요! ✨',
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

    interactBed() {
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
        this.reactExpr = 'happy'; this.reactBubble = '타닥타닥~ 벽난로 앞이 너무 따뜻하고 아늑해! 🔥♡'; G.Audio.sfx.peach();
      } else if (id === 'grand_piano') {
        this.reactExpr = 'cheer'; this.reactBubble = '도레미파솔라시도~ 아름다운 피아노 연주! 🎹🎶';
        this.spawnCelebration(this.x, this.y - 55, 18); G.Audio.sfx.craftDone();
      } else if (id === 'bubble_jacuzzi') {
        G.state.energy = G.state.maxEnergy; G.Data.saveState(G.state); G.UI.updateHUD();
        this.reactExpr = 'cheer'; this.reactBubble = '보글보글 무지개 버블 스파! 에너지 풀 회복!! 🛁✨';
        this.spawnCelebration(this.x, this.y - 50, 24); G.Audio.sfx.peach();
      } else if (id === 'legend_arcade_throne') {
        G.state.energy = G.state.maxEnergy; G.Data.saveState(G.state); G.UI.updateHUD();
        this.reactExpr = 'cheer'; this.reactBubble = '👑 홀로그램 별빛 분수 소파!! 에너지 풀 회복!! 🌈✨';
        this.spawnCelebration(this.x, this.y - 50, 28); G.Audio.sfx.craftDone();
      } else if (id === 'cozy_beanbag') {
        this.reactExpr = 'happy'; this.reactBubble = '곰돌이 소파에 폭~ 파묻히니까 천국이야! 🐻♡'; G.Audio.sfx.peach();
      } else if (id === 'aroma_table') {
        this.reactExpr = 'happy'; this.reactBubble = '꽃향기 캔들 냄새가 솔솔~ 마음이 편안해져! 🕯️✨'; G.Audio.sfx.uiOk();
      } else if (id === 'mini_bookshelf') {
        this.reactExpr = 'aha'; this.reactBubble = '재밌는 동화책이 가득 꽂혀 있어! 📚💡'; G.Audio.sfx.bookAha();
      } else {
        this.reactExpr = 'happy'; this.reactBubble = '따뜻한 코코아 한 잔! 우리 집 최고야! ☕♡'; G.Audio.sfx.snack();
      }
    },

    interactDecor() {
      const cfg = G.Data.getRoomConfig(G.state.house, this.roomId);
      const id = cfg.decor;
      this.reactTimer = 2.8;
      this.reactExpr = 'cheer';
      const lines = {
        teddy: '왕곰돌이 친구 꼬옥 안아줄게! 🧸♡',
        flower_pot: '꽃 향기가 솔솔~ 기분이 좋아져! 🌸',
        cat_tower: '쉿! 아기 고양이가 낮잠 자고 있어! 🐱',
        balloons: '와아 파티 풍선이 둥실둥실! 🎈✨',
        trophy_shelf: '내가 모험에서 모은 황금 보물들이야! 🏆✨',
        music_box: '띠링띠링~ 반짝이는 오르골 멜로디 너무 예뻐! 🎵💖',
        lemon_tree: '상큼한 황금 레몬 향기가 방 안 가득해! 🍋✨',
        star_fountain: '반짝반짝 소원 분수 물소리가 시원해! ⛲✨',
        carousel_horse: '이랴~ 집 안에 회전목마가 있다니 꿈만 같아! 🎠💖',
        giant_aquarium: '우와~ 알록달록 물고기들이 인사해! 🐠🫧',
        golden_tree: '황금 별빛 소원나무가 집안을 환하게 비춰줘!! 🌟👑'
      };
      this.reactBubble = lines[id] || '초록 화분에 물 줬어요! 쑥쑥 자라라~ 🌱✨';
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
      const items = this.getOwnedDecorItems();
      const item = items[this.decorSelIdx];
      if (!item) return;
      G.Data.setRoomSlot(G.state.house, this.roomId, tab.id, item.id);
      G.Data.saveState(G.state);
      G.Audio.sfx.buy();
      this.spawnCelebration(640, 380, 20);
      const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.roomId);
      if (this.mimiVisit) {
        this.mimiVisit.mood = 'cheer';
        this.mimiVisit.moodTimer = 3.2;
        this.mimiVisit.bubble = `우와!! 「${item.name}」 완전 찰떡이에요!! 방이 확 살아났어요! 💖`;
        this.mimiVisit.bubbleTimer = 5.5;
        this.spawnCelebration(this.mimiVisit.x, this.mimiVisit.y - 45, 18);
      }
      G.UI.toast(`🏡 [${rm ? rm.name : '방'}]에 '${item.name}' 적용 완료!`);
      this.checkAndCelebrateMilestones();
      this.renderDecorator();
    },

    renderOverlay() {
      if (this.decorOpen) this.renderDecorator();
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
                      <span class="tile-tag ${eq ? 'tag-equipped' : 'tag-owned'}">${eq ? '★ 적용 중' : '✓ 보유'}</span>
                    </div>
                    <canvas class="tile-thumb" id="home-decor-thumb-${i}" width="160" height="120"></canvas>
                    <div class="tile-name">${item.name}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="decor-drawer-foot">
            <span class="decor-foot-tip">✨ 누르면 왼쪽 방에 바로 반영돼요!</span>
            <button id="decor-go-shop" class="decor-shop-btn" type="button">🛍️ 더 사기</button>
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
      if (goShopBtn) goShopBtn.onclick = () => { G.Audio.sfx.uiOk(); this.decorOpen = false; G.switchScene('interior'); };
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
      // Smoothly frame the entire live room into the open left showcase while the Right Decorator Drawer is open!
      const isPortraitView = typeof window !== 'undefined' && window.innerWidth <= 600 && window.innerHeight > window.innerWidth;
      const targetCam = (this.decorOpen && !isPortraitView) ? 1 : 0;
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

      // Update strolling 2D Visitors (single guest or all 5 Home Party guests!)
      for (const v of this.visitors) {
        if (v.lineTimer > 0) v.lineTimer -= dt;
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
            v.targetX = 210 + Math.random() * 860;
            v.targetY = 385 + Math.random() * 225;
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

      // L1 / R1 quick room cycling across unlocked rooms!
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

      this.resolve2DCollisions();

      // Walking Pet Companion follows Dalsu smoothly in 2D!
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
      if (G.Input.justPressed.cancel && this.jumpZ <= 0) {
        this.jumpVz = 390;
        G.Audio.sfx.flutter();
      }
      if (this.jumpZ > 0 || this.jumpVz > 0) {
        this.jumpZ += this.jumpVz * dt;
        this.jumpVz -= 1260 * dt;
        if (this.jumpZ < 0) { this.jumpZ = 0; this.jumpVz = 0; }
      }

      if (G.Input.justPressed.special) { G.Audio.sfx.uiOk(); this.openDecorator(); return; }
      if (G.Input.justPressed.action) {
        if (this.mimiVisit) this.advanceMimiTutorial();
        else this.callDesignerMimi();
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
      if (this.decorOpen || this.rankModalOpen || this.expandModalRoom) return;
      // Tap directly on visiting Designer Mimi!
      if (this.mimiVisit && Math.hypot(cx - this.mimiVisit.x, cy - (this.mimiVisit.y - 36)) < 62) {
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
      const rep = G.Data.getHouseReport(G.state.house, G.state);

      // Build Y-Sorted 2D Actors (Dalsu + Pet Companion + Visiting Neighbors)!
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
        for (const v of this.visitors) {
          actors.push({
            y: v.y,
            render: () => {
              G.Neighbors.drawNeighbor(ctx, v.id, v.x, v.y, {
                time: t, scale: 1.0, facing: v.facing, walking: v.walking, happy: v.lineTimer > 0 || v.partyHat
              });
              if (v.partyHat) {
                ctx.save();
                ctx.fillStyle = '#ec4899'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(v.x - 10, v.y - 74); ctx.lineTo(v.x, v.y - 98); ctx.lineTo(v.x + 10, v.y - 74); ctx.closePath(); ctx.fill(); ctx.stroke();
                G.Art.drawStar(ctx, v.x, v.y - 100, 4, 6, 2.5, '#fde047');
                ctx.restore();
              }
            }
          });
        }
      }

      // 2.2 Live Visiting Designer Mimi walking beside Dalsu!
      if (this.mimiVisit && G.HomeArt && G.HomeArt.drawDesigner) {
        const mv = this.mimiVisit;
        const walkBob = mv.walking ? Math.abs(Math.sin(t * 11)) * -6 : 0;
        actors.push({
          y: mv.y,
          render: () => {
            ctx.save();
            ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
            ctx.beginPath();
            ctx.ellipse(mv.x, mv.y + 4, 24, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            G.HomeArt.drawDesigner(ctx, mv.x, mv.y - 32 + walkBob, t, 1.02, mv.mood);
          }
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

      // 3. Dalsu in 2D!
      const expr = this.reactTimer > 0 ? this.reactExpr : 'happy';
      actors.push({
        y: this.y,
        render: () => {
          G.Art.drawDalsu(ctx, this.x, this.y - this.jumpZ, {
            time: t,
            scale: 1.14,
            facing: this.facing,
            walking: this.walking,
            jumping: this.jumpZ > 2,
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

      // Speech bubbles above Designer Mimi, Visitors & Dalsu (always drawn cleanly on top!)
      if (this.mimiVisit && this.mimiVisit.bubbleTimer > 0 && this.mimiVisit.bubble) {
        const mv = this.mimiVisit;
        G.Art.drawSpeechBubble(ctx, Math.max(220, Math.min(W - 220, mv.x)), Math.max(122, mv.y - 122), `🎀 ${mv.bubble}`, {
          bg: '#fdf2f8', border: '#ec4899', color: '#9d174d', fontSize: 15
        });
      }
      for (const v of this.visitors) {
        if (v.lineTimer > 0 && v.line) {
          G.Art.drawSpeechBubble(ctx, Math.max(190, Math.min(W - 190, v.x)), v.y - 112, `${v.nb.emoji} ${v.line}`, {
            bg: '#fffbeb', border: '#f59e0b', color: '#92400e', fontSize: 14
          });
        }
      }
      if (!this.decorOpen && !this.rankModalOpen && !this.expandModalRoom) {
        const near = this.getNearbyHotspot();
        if (near) {
          G.Art.drawSpeechBubble(ctx, Math.max(170, Math.min(W - 170, near.x)), Math.max(130, near.y - 118) + Math.sin(t * 6) * 4, `[★] ${near.label}`, {
            bg: '#fef08a', border: '#b45309', color: '#78350f', fontSize: 15
          });
        }
      }
      if (this.reactTimer > 0 && this.reactBubble) {
        G.Art.drawSpeechBubble(ctx, Math.max(210, Math.min(W - 210, this.x)), Math.max(115, this.y - this.jumpZ - 114), this.reactBubble, {
          bg: '#fff1f2', border: '#ec4899', color: '#9d174d', fontSize: 15.5
        });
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
    consultCtx: null,
    designerMood: 'welcome',
    designerMoodTimer: 0,
    consultBubble: '안녕! 난 디자이너 미미야! 예쁜 방 골라볼까? ✨',
    consultPreviewHouse: null,
    consultPreviewTitle: '',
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
      const pickedTip = tips[this.tipIdx] || tips[0];
      this.consultBubble = pickedTip ? pickedTip.line : '안녕! 마음에 드는 방을 눌러봐! 💖';
      this.consultPreviewHouse = null;
      this.consultPreviewTitle = '';
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'LB/RB', cls: 'hint-pad', label: '코너 이동 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'hint-pad', label: '테마 · 물건 선택' },
        { badge: '★', cls: 'hint-confirm', label: '사기 / 바로 꾸미기 (Enter)' },
        { badge: '✦', cls: 'hint-action', label: '다른 테마 보기 / 일괄 구입 (X)' },
        { badge: '↩', cls: 'hint-cancel', label: '마을로 나가기 (Esc)' }
      ]);
    },

    getThemeSummary(tip) {
      const s = G.state;
      const roomCfg = G.Data.getRoomConfig(s.house, this.targetRoomId);
      const items = [];
      let rawMissingPrice = 0;
      let missingCount = 0;
      let ownedCount = 0;
      let equippedCount = 0;

      INT_TABS.forEach((tb) => {
        const itemId = tip.themeHouse && tip.themeHouse[tb.id];
        if (!itemId) return;
        const catalog = G.Data.INTERIOR_CATALOG[tb.id] || [];
        const item = catalog.find((it) => it.id === itemId);
        if (!item) return;
        const ownedIds = s.house[tb.ownedKey] || [];
        const owned = ownedIds.includes(item.id);
        const equipped = roomCfg[tb.id] === item.id;
        if (owned) ownedCount++;
        else { missingCount++; rawMissingPrice += item.price; }
        if (equipped) equippedCount++;
        items.push({ catId: tb.id, ownedKey: tb.ownedKey, catLabel: tb.label, item, owned, equipped });
      });

      // Sweet 10% bundle discount when bulk-buying 2+ unowned items together!
      const hasDiscount = missingCount >= 2;
      const bundlePrice = hasDiscount ? Math.max(5, Math.round((rawMissingPrice * 0.9) / 5) * 5) : rawMissingPrice;
      const savedCoins = rawMissingPrice - bundlePrice;
      return { items, rawMissingPrice, bundlePrice, savedCoins, hasDiscount, missingCount, ownedCount, equippedCount, total: items.length };
    },

    selectConsultTheme(idx) {
      const tips = G.Data.DESIGNER_TIPS || [];
      if (!tips.length) return;
      this.tipIdx = ((idx % tips.length) + tips.length) % tips.length;
      const tip = tips[this.tipIdx];
      this.consultBubble = tip.line;
      this.designerMood = 'sparkle';
      this.designerMoodTimer = 2.6;
      G.Audio.sfx.uiOk();
      this.renderOverlay();
    },

    buyOrApplyConsultItem(catId, ownedKey, itemId) {
      const s = G.state;
      const catalog = G.Data.INTERIOR_CATALOG[catId] || [];
      const item = catalog.find((it) => it.id === itemId);
      if (!item) return;
      const ownedIds = s.house[ownedKey] || [];
      const isOwned = ownedIds.includes(item.id);

      if (isOwned) {
        G.Data.setRoomSlot(s.house, this.targetRoomId, catId, item.id);
        G.Data.saveState(s);
        G.Audio.sfx.uiOk();
        this.designerMood = 'cheer';
        this.designerMoodTimer = 2.6;
        this.consultBubble = `짜잔! '${item.name}' 쏙 놓았어요! ✨`;
        this.renderOverlay();
        return;
      }

      if (s.money < item.price) {
        G.Audio.sfx.error();
        this.designerMood = 'shy';
        this.designerMoodTimer = 2.4;
        this.consultBubble = `${item.price - s.money}원만 더 모으면 살 수 있어요! 힘내요! 💪`;
        G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요!`);
        this.renderOverlay();
        return;
      }

      s.money -= item.price;
      ownedIds.push(item.id);
      G.Data.setRoomSlot(s.house, this.targetRoomId, catId, item.id);
      G.Data.saveState(s);
      G.UI.updateHUD();
      G.Audio.sfx.buy();
      this.checkInteriorMilestones();
      this.designerMood = 'cheer';
      this.designerMoodTimer = 3.0;
      this.consultBubble = `우와!! '${item.name}' 완전 예뻐요!! 💖`;
      this.renderOverlay();
    },

    buyOrApplyConsultBundle() {
      const tips = G.Data.DESIGNER_TIPS || [];
      const tip = tips[this.tipIdx % tips.length];
      if (!tip) return;
      const sum = this.getThemeSummary(tip);
      const s = G.state;

      if (sum.missingCount === 0) {
        // Apply ALL items in this theme to the target room for FREE!
        sum.items.forEach((it) => G.Data.setRoomSlot(s.house, this.targetRoomId, it.catId, it.item.id));
        G.Data.saveState(s, { manual: true });
        G.Audio.sfx.craftDone();
        G.Input.vibrate(180, 0.35, 0.5);
        this.designerMood = 'cheer';
        this.designerMoodTimer = 3.5;
        this.consultBubble = tip.cheerLine || '짜잔!! 방 전체 변신 완료!! ✨';
        G.UI.toast(`✨ 「${tip.shortName}」 테마로 방을 한 번에 꾸몄어요!`);
        this.renderOverlay();
        return;
      }

      if (s.money < sum.bundlePrice) {
        G.Audio.sfx.error();
        this.designerMood = 'shy';
        this.designerMoodTimer = 2.6;
        this.consultBubble = `세트는 ${sum.bundlePrice - s.money}원 부족해요! 아래서 1개씩 살 수도 있어요! 💖`;
        G.UI.toast(`🪙 세트 일괄 구입은 ${sum.bundlePrice - s.money}원 더 필요해요! 아래 그림을 눌러 1개씩 사보세요!`);
        this.renderOverlay();
        return;
      }

      // Bulk purchase all missing items at 10% bundle discount & apply entire set!
      s.money -= sum.bundlePrice;
      sum.items.forEach((it) => {
        if (!s.house[it.ownedKey].includes(it.item.id)) s.house[it.ownedKey].push(it.item.id);
        G.Data.setRoomSlot(s.house, this.targetRoomId, it.catId, it.item.id);
      });
      G.Data.saveState(s, { manual: true });
      G.UI.updateHUD();
      G.Audio.sfx.craftDone();
      G.Input.vibrate(260, 0.5, 0.7);
      this.checkInteriorMilestones();
      this.designerMood = 'cheer';
      this.designerMoodTimer = 4.0;
      this.consultBubble = tip.cheerLine || '우와!! 세트 한 번에 완성!! 최고예요!! 🎉';
      G.UI.toast(`🎉 「${tip.shortName}」 ${sum.missingCount}개 일괄 구입 & 방 꾸미기 완료!! ✨`, 4000);
      this.renderOverlay();
    },

    checkInteriorMilestones() {
      const s = G.state;
      const newly = G.Data.claimHouseRankRewards ? G.Data.claimHouseRankRewards(s) : [];
      if (newly.length > 0) {
        G.Data.saveState(s, { manual: true });
        G.UI.updateHUD();
        const top = newly[newly.length - 1];
        const bonus = newly.reduce((acc, r) => acc + r.reward, 0);
        G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 +${bonus}원!! ✨`, 4200);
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
      this.consultCtx = null;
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
        { badge: '★', cls: 'hint-confirm', label: '사기 / 바로 꾸미기 (Enter)' },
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
        this.buyOrApplyConsultBundle();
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
          this.consultBubble = `이제 「${item.emoji} ${item.name}」을(를) 꾸밀 방으로 선택했어요! 옆 탭에서 가구를 골라보세요! ✨`;
          this.renderOverlay();
          return;
        }
        if (s.money < item.price) {
          G.Audio.sfx.error();
          G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요!`);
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
          G.UI.toast(`🏆 집 등급 UP!! 「${top.emoji} ${top.name}」 축하 보너스 +${bonus}원!! ✨`, 4200);
        }
        this.consultBubble = `축하해요!! 「${item.emoji} ${item.name}」 확장 공사 완료!! 이제 달수 집에서 바로 걸어 들어갈 수 있어요! 🎉`;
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
          const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.targetRoomId);
          this.consultBubble = `👑 [${rm ? rm.name : '방'}]에 전설의 '${item.name}' 배치 완료!! ✨`;
          this.renderOverlay();
          return;
        }
        if (s.money < item.price) {
          G.Audio.sfx.error();
          G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요!`);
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
        this.consultBubble = `👑 VIP 레전드 '${item.name}' 구입 & 바로 배치 완료!! ✨`;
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
        const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === this.targetRoomId);
        this.consultBubble = `짜잔! [${rm ? rm.name : '방'}]에 '${item.name}' 배치 완료! 🏡✨`;
        this.renderOverlay();
        return;
      }

      if (s.money < item.price) {
        G.Audio.sfx.error();
        G.UI.toast(`🪙 돈이 ${item.price - s.money}원 더 필요해요!`);
        return;
      }

      s.money -= item.price;
      s.house[tab.ownedKey].push(item.id);
      G.Data.setRoomSlot(s.house, this.targetRoomId, tab.id, item.id);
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
      const rep = G.Data.getHouseReport(s.house, s);
      this.consultBubble = `최고의 선택이에요!! '${item.name}' 배치 완료! (현재 ${rep.rank.emoji} ${rep.rank.name} · ${rep.score}점!) 💖`;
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
        else if (canBuy) tagHtml = `<span class="tile-tag tag-buy">🏗️ ${item.price}원</span>`;
        else tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.price}원</span>`;
      } else {
        if (st.equipped) tagHtml = '<span class="tile-tag tag-equipped">★ 배치 중</span>';
        else if (st.owned) tagHtml = '<span class="tile-tag tag-owned">✓ 보유</span>';
        else if (canBuy) tagHtml = `<span class="tile-tag tag-buy">🪙 ${item.price}원</span>`;
        else tagHtml = `<span class="tile-tag tag-locked">🔒 ${item.price}원</span>`;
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
      const tips = G.Data.DESIGNER_TIPS || [];
      const tip = tips[this.tipIdx % tips.length] || tips[0];
      const sum = this.getThemeSummary(tip);
      const unlockedRooms = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];

      const roomPickHtml = unlockedRooms.length > 1 ? `
        <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;width:100%;">
          ${unlockedRooms.map((rid) => {
            const rm = G.Data.HOUSE_ROOMS.find((r) => r.id === rid);
            if (!rm) return '';
            const act = rid === this.targetRoomId;
            return `<button class="mini-consult-btn" data-troom="${rid}" style="${act ? 'background:#ec4899;color:#fff;border-color:#9d174d;' : ''}" type="button">${rm.emoji} ${rm.name}</button>`;
          }).join('')}
        </div>
      ` : '';

      let bulkCls = 'shop-cta-btn cta-buy';
      let bulkTxt = '';
      let bulkSub = '';
      if (sum.missingCount === 0) {
        if (sum.equippedCount === sum.total) {
          bulkCls = 'shop-cta-btn cta-equipped';
          bulkTxt = '★ 테마 완성 중!';
          bulkSub = `「${tip.shortName}」 모든 구성품이 배치되어 있어요! ✨`;
        } else {
          bulkCls = 'shop-cta-btn cta-owned';
          bulkTxt = '✨ 한번에 꾸미기 (무료)';
          bulkSub = `「${tip.shortName}」 전체 보유 중! 무료로 방을 변신시켜요!`;
        }
      } else if (G.state.money >= sum.bundlePrice) {
        bulkCls = 'shop-cta-btn cta-buy';
        bulkTxt = sum.hasDiscount
          ? `🛒 ${sum.missingCount}종 다 사기 (${sum.bundlePrice}원)`
          : `🛒 1종 사서 완성 (${sum.bundlePrice}원)`;
        bulkSub = sum.hasDiscount
          ? `✨ 세트 10% 할인 적용! ${sum.savedCoins}원 절약 · 한 번에 자동 배치!`
          : `✨ 마지막 1종만 사면 「${tip.shortName}」 테마 완성!`;
      } else {
        bulkCls = 'shop-cta-btn cta-locked';
        bulkTxt = `🔒 ${sum.bundlePrice}원 (${sum.bundlePrice - G.state.money}원 부족)`;
        bulkSub = sum.hasDiscount
          ? `세트 10% 할인 기준 · 위에서 1개씩 먼저 살 수도 있어요!`
          : `조금만 더 모으면 「${tip.shortName}」 완성!`;
      }

      const tabs = getInteriorShopTabs();
      const hasLegend = !!(G.state.adventure && G.state.adventure.legendCard);
      const html = `
        <div class="ui-card shop-card">
          <div class="ui-header">
            <div class="ui-title">🎀 미미의 인테리어 상담실 <span class="shop-count-pill">🪙 ${G.state.money}원</span></div>
            <div class="ui-tabs">
              ${tabs.map((tb, i) => `
                <button class="ui-tab ${tb.id === 'legend' ? `legend-tab${hasLegend ? ' legend-vip-front' : ''}` : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="int-close" type="button">나가기</button>
          </div>
          <div class="ui-body shop-body consult-studio-body">
            <!-- LEFT PANE: Zero-Scroll Pure Visual Preview (Mimi + Full Room Showcase!) -->
            <div class="preview-pane shop-preview consult-left-pane">
              <div class="consult-hero-stage" id="mimi-tap-box" title="미미를 눌러보세요!">
                <canvas id="int-consult-canvas" width="144" height="122" class="consult-hero-canvas"></canvas>
                <div class="consult-hero-bubble">
                  <div class="consult-hero-name">🎀 디자이너 미미</div>
                  <div class="consult-hero-line">${this.consultBubble}</div>
                </div>
              </div>

              ${roomPickHtml}
              <div class="preview-stage-title" style="color:${tip.accent || '#be185d'};">${tip.emoji} ${tip.shortName} 미리보기</div>
              <canvas id="int-room-preview" class="preview-canvas-room" width="280" height="156"></canvas>
            </div>

            <!-- RIGHT COLUMN: Scrollable Themes & Items + Pinned Bottom Bulk-Buy Dock! -->
            <div class="shelf-col">
              <div class="shelf-scroll">
                <div class="shelf-section">
                  <div class="shelf-section-head head-new">
                    <span>✨ 미미의 추천 방 테마 (눌러서 바로 구경!)</span>
                    <span class="shelf-sub-count">${tips.length}종</span>
                  </div>
                  <div class="consult-theme-grid">
                    ${tips.map((tp, idx) => {
                      const st = this.getThemeSummary(tp);
                      const sel = idx === this.tipIdx;
                      const badge = st.missingCount === 0
                        ? '<span class="ct-badge ct-done">✓ 완성!</span>'
                        : `<span class="ct-badge ct-prog">${st.ownedCount}/${st.total}</span>`;
                      return `
                        <button class="consult-theme-card ${sel ? 'selected' : ''}" data-tip-idx="${idx}" type="button"
                          style="--ct-accent:${tp.accent};--ct-bg:${tp.bg};">
                          <span class="ct-emoji">${tp.emoji}</span>
                          <span class="ct-name">${tp.shortName}</span>
                          ${badge}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>

                <div class="shelf-section">
                  <div class="shelf-section-head head-owned">
                    <span>🛍️ 「${tip.shortName}」 구성품 (하나씩 눌러 바로 구입·배치!)</span>
                    <span class="shelf-sub-count">보유 ${sum.ownedCount}/${sum.total}</span>
                  </div>
                  <div class="shelf-grid">
                    ${sum.items.map((it, idx) => {
                      const canBuy = !it.owned && G.state.money >= it.item.price;
                      const cls = ['shelf-tile'];
                      if (it.equipped) cls.push('state-equipped');
                      else if (it.owned) cls.push('state-owned');
                      else if (canBuy) cls.push('state-canbuy');
                      else cls.push('state-locked');
                      const tagHtml = it.equipped
                        ? '<span class="tile-tag tag-equipped">★ 배치 중</span>'
                        : it.owned
                          ? '<span class="tile-tag tag-owned">✓ 바로 배치</span>'
                          : canBuy
                            ? `<span class="tile-tag tag-buy">🪙 ${it.item.price}원</span>`
                            : `<span class="tile-tag tag-locked">🔒 ${it.item.price}원</span>`;
                      return `
                        <button class="${cls.join(' ')}" data-citem-cat="${it.catId}" data-citem-key="${it.ownedKey}" data-citem-id="${it.item.id}" type="button">
                          <div class="tile-top-row">${tagHtml}</div>
                          <canvas class="tile-thumb" id="consult-thumb-${idx}" width="160" height="120"></canvas>
                          <div class="tile-name">${it.item.emoji} ${it.item.name}</div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>

              <div class="shelf-action-dock">
                <div class="dock-info">
                  <div class="dock-title">${tip.emoji} ${tip.shortName} 세트</div>
                  <div class="dock-desc">${bulkSub}</div>
                </div>
                <button id="consult-bulk-btn" class="${bulkCls} dock-cta-btn" type="button">${bulkTxt}</button>
              </div>
            </div>
          </div>
        </div>
      `;
      G.UI.showOverlay(html);

      const rc = document.getElementById('int-room-preview');
      this.roomPreviewCtx = rc ? rc.getContext('2d') : null;
      const cc = document.getElementById('int-consult-canvas');
      this.consultCtx = cc ? cc.getContext('2d') : null;

      // Render crisp miniature illustrations for every item in the recommended set!
      sum.items.forEach((it, idx) => {
        const cv = document.getElementById(`consult-thumb-${idx}`);
        if (cv) G.HomeArt.drawInteriorThumb(cv.getContext('2d'), it.catId, it.item, this.time);
      });

      document.getElementById('int-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('village', { spawnAt: 'interior' });
      };
      document.getElementById('consult-bulk-btn').onclick = () => this.buyOrApplyConsultBundle();
      const mimiBox = document.getElementById('mimi-tap-box');
      if (mimiBox) {
        mimiBox.onclick = () => {
          const lines = [
            '마음에 드는 테마를 눌러봐요! ✨',
            '하나씩 사도 되고 한 번에 사면 10% 할인! 💖',
            '달수 방이 정말 예뻐질 거예요! 🎀',
            '내가 도와줄게! 어떤 색이 좋아? 🎨'
          ];
          this.consultBubble = lines[Math.floor(Math.random() * lines.length)];
          this.designerMood = 'cheer';
          this.designerMoodTimer = 2.2;
          G.Audio.sfx.uiOk();
          this.renderOverlay();
        };
      }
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
      document.querySelectorAll('.consult-theme-card[data-tip-idx]').forEach((btn) => {
        btn.onclick = () => this.selectConsultTheme(Number(btn.dataset.tipIdx));
      });
      document.querySelectorAll('[data-citem-id]').forEach((tile) => {
        tile.onclick = () => this.buyOrApplyConsultItem(tile.dataset.citemCat, tile.dataset.citemKey, tile.dataset.citemId);
      });
      const consTabsEl = document.querySelector('.ui-tabs');
      if (consTabsEl && this.tabIdx <= 1) {
        consTabsEl.scrollLeft = 0;
      } else {
        const activeConsTab = document.querySelector('.ui-tab.active');
        if (activeConsTab && activeConsTab.scrollIntoView) activeConsTab.scrollIntoView({ inline: 'center', block: 'nearest' });
      }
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
              <div class="ui-title">🛋️ 인테리어 가게 <span class="shop-count-pill">🪙 ${G.state.money}원</span></div>
              <div class="ui-tabs">
                ${tabs.map((tb, i) => `
                  <button class="ui-tab ${tb.id === 'legend' ? 'legend-tab' : ''} ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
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
        this.consultCtx = null;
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
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🏗️ ${selItem.price}원으로 새 방 열기!`; }
          else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`; }
        } else {
          if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = '★ 현재 방에 배치됨'; }
          else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = '🏡 이 방에 바로 배치!'; }
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🛒 ${selItem.price}원에 사고 배치!`; }
          else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`; }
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
            <div class="ui-title">${tab.id === 'legend' ? '👑 인테리어 레전드 키오스크' : '🛋️ 인테리어 가게'} <span class="shop-count-pill">수집 ${owned.length}/${ordered.length} · 🪙 ${G.state.money}원</span></div>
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
      this.consultCtx = null;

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
        this.consultPreviewHouse = null;
        this.consultPreviewTitle = '';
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
        if (G.Input.menuDir.left) this.selectConsultTheme(this.tipIdx - 1);
        else if (G.Input.menuDir.right) this.selectConsultTheme(this.tipIdx + 1);
        else if (G.Input.justPressed.confirm || G.Input.justPressed.action) this.buyOrApplyConsultBundle();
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
      if (this.roomPreviewCtx) {
        let previewRoomId = this.targetRoomId;
        let previewHouse;
        if (tab && tab.id === 'consult') {
          const tips = G.Data.DESIGNER_TIPS || [];
          const tip = tips[this.tipIdx % tips.length];
          previewHouse = JSON.parse(JSON.stringify(G.state.house));
          if (tip && tip.themeHouse) {
            if (!previewHouse.rooms) previewHouse.rooms = {};
            previewHouse.rooms[previewRoomId] = Object.assign({}, G.Data.getRoomConfig(G.state.house, previewRoomId), tip.themeHouse);
          }
        } else if (tab && tab.id === 'rooms') {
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

      if (this.consultCtx) {
        const cctx = this.consultCtx;
        const cw = cctx.canvas.width || 144;
        const ch = cctx.canvas.height || 122;
        cctx.clearRect(0, 0, cw, ch);
        const bg = cctx.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#fdf2f8');
        bg.addColorStop(1, '#fef9c3');
        cctx.fillStyle = bg;
        cctx.fillRect(0, 0, cw, ch);
        G.HomeArt.drawDesigner(cctx, cw / 2, ch - 34, this.time, 1.08, this.designerMood);
        // Cozy wooden consultation desk at bottom
        cctx.fillStyle = '#fbbf24';
        cctx.strokeStyle = '#92400e';
        cctx.lineWidth = 2.5;
        cctx.fillRect(6, ch - 18, cw - 12, 16);
        cctx.strokeRect(6, ch - 18, cw - 12, 16);
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.home = HomeScene;
  G.Scenes.interior = InteriorShopScene;
})(window.DalsuGame);
