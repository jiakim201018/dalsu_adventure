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

  const SHOP_INT_TABS = [
    { id: 'rooms', ownedKey: null, label: '🏗️ 방 확장' },
    ...INT_TABS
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
    rankModalOpen: false,
    expandModalRoom: null,
    visitors: [], // supports 1 random neighbor OR all 5 during a Home / Cooking Party!
    partyActive: false,
    partyTimer: 0,
    partyDish: null,
    photoFlash: 0,
    photoCardTimer: 0,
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
      this.rankModalOpen = false;
      this.expandModalRoom = null;
      this.photoFlash = 0;
      this.photoCardTimer = 0;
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
      this.setRoomHints();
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
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      const canAfford = G.state.money >= rm.price;
      const html = `
        <div class="ui-card" style="max-width:560px;">
          <div class="ui-header">
            <div class="ui-title">🏗️ 새 방 확장 공사: ${rm.emoji} ${rm.name}</div>
            <button class="ui-close-btn" id="exp-close" type="button">○ 닫기</button>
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
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(true);
      this.setRoomHints();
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
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      const rep = G.Data.getHouseReport(G.state.house, G.state);
      const claimed = G.state.houseMilestones || [];
      const html = `
        <div class="ui-card" style="max-width:780px;">
          <div class="ui-header">
            <div class="ui-title">🏆 ${G.state.slotName || '달수'}의 집 등급표 (${rep.score}점 · 방 ${rep.unlockedRoomsCount}/4개)</div>
            <button class="ui-close-btn" id="rank-close" type="button">○ 닫기</button>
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
            '⛲ 반짝 소원 빌기 완료! 달수와 지아 모두 행복하자! 💖',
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
        princess_bed: 999, swan_carriage_bed: 999, castle_bunk_bed: 999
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

    // ---- In-House Owned Interior Decorator Panel (△ button, decorates CURRENT room!) ----
    openDecorator() {
      this.decorOpen = true;
      this.decorSelIdx = 0;
      if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
      this.renderDecorator();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '카테고리 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '선택' },
        { badge: '✕', cls: 'ds-x', label: '현재 방에 적용!' },
        { badge: '○', cls: 'ds-o', label: '꾸미기 닫기 (Esc)' }
      ]);
    },

    closeDecorator() {
      this.decorOpen = false;
      G.UI.hideOverlay();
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
        <div class="ui-card compact-bottom" style="max-width:940px;">
          <div class="ui-header">
            <div class="ui-title">🛋️ [${rm ? `${rm.emoji} ${rm.name}` : '우리 집'}] 꾸미기</div>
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
      if (this.reactTimer > 0) this.reactTimer -= dt;
      if (this.petHappyTimer > 0) this.petHappyTimer -= dt;
      if (this.photoFlash > 0) this.photoFlash = Math.max(0, this.photoFlash - dt);
      if (this.photoCardTimer > 0) this.photoCardTimer = Math.max(0, this.photoCardTimer - dt);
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

      // TRUE 2D FREE MOVEMENT (Keyboard WASD/Arrows + DualShock Stick + 360° Touch Joystick!)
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
      if (G.Input.justPressed.action) { this.takeHousePhoto(); }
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

    getHouseMiniMapTiles() {
      // Visual T-shaped architectural floorplan mini-map in top-right (left of ⚙️)!
      // [🍳 kitchen] — [🛏️ living] — [🧸 playroom]
      //                      |
      //                 [🌸 garden]
      return {
        box: { x: 1034, y: 10, w: 180, h: 104 },
        tiles: [
          { id: 'kitchen',  emoji: '🍳', x: 1044, y: 18, w: 48, h: 38, bg: '#fef3c7', bd: '#f59e0b' },
          { id: 'living',   emoji: '🛏️', x: 1100, y: 18, w: 48, h: 38, bg: '#fce7f3', bd: '#ec4899' },
          { id: 'playroom', emoji: '🧸', x: 1156, y: 18, w: 48, h: 38, bg: '#ede9fe', bd: '#8b5cf6' },
          { id: 'garden',   emoji: '🌸', x: 1100, y: 66, w: 48, h: 38, bg: '#dcfce7', bd: '#10b981' }
        ]
      };
    },

    onCanvasClick(cx, cy) {
      if (this.decorOpen || this.rankModalOpen || this.expandModalRoom) return;
      // 1. Compact Top-Center Action Pills (x: 428..892, y: 10..56)
      if (cy >= 10 && cy <= 58) {
        if (cx >= 428 && cx <= 596) { G.Audio.sfx.uiOk(); this.openRankModal(); return; }
        if (cx >= 604 && cx <= 708) { G.Audio.sfx.uiOk(); this.openDecorator(); return; }
        if (cx >= 716 && cx <= 828) { this.hostHomeParty(); return; }
        if (cx >= 836 && cx <= 894) { this.takeHousePhoto(); return; }
      }
      // 2. Top-Right Visual Cross-Shaped House Floorplan Mini-Map!
      const hm = this.getHouseMiniMapTiles();
      if (cx >= hm.box.x && cx <= hm.box.x + hm.box.w && cy >= hm.box.y && cy <= hm.box.y + hm.box.h) {
        for (const tile of hm.tiles) {
          if (cx >= tile.x - 4 && cx <= tile.x + tile.w + 4 && cy >= tile.y - 4 && cy <= tile.y + tile.h + 4) {
            if (tile.id !== this.roomId) this.switchRoom(tile.id);
            return;
          }
        }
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

      // Speech bubbles above Visitors & Dalsu (always drawn cleanly on top!)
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
          G.Art.drawSpeechBubble(ctx, Math.max(170, Math.min(W - 170, near.x)), Math.max(130, near.y - 118) + Math.sin(t * 6) * 4, `[✕] ${near.label}`, {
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

      // ---- COMPACT TOP-CENTER ACTION PILLS (Sleek & generously spaced from HUD & Mini-Map!) ----
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.92)'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
      G.Art.drawRoundedRect(ctx, 428, 12, 168, 42, 21); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rep.rank.badgeColor; ctx.font = '900 13.5px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`🏆 ${rep.rank.emoji} Lv.${rep.rank.lv} · ${rep.score}점`, 512, 38);

      const drawTopPill = (x, w, bg, col, label) => {
        ctx.fillStyle = bg; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
        G.Art.drawRoundedRect(ctx, x, 12, w, 42, 21); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col; ctx.font = '900 13.5px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(label, x + w / 2, 38);
      };
      drawTopPill(604, 104, '#fce7f3', '#be185d', '🛋️ 꾸미기');
      drawTopPill(716, 112, '#dcfce7', '#166534', '🎉 홈파티');
      drawTopPill(836, 58, '#fef3c7', '#b45309', '📸');
      ctx.restore();

      // ---- TOP-RIGHT VISUAL T-SHAPED HOUSE FLOORPLAN MINI-MAP (Zero bottom bar clutter!) ----
      const hm = this.getHouseMiniMapTiles();
      const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.90)';
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
      ctx.lineWidth = 2.8;
      G.Art.drawRoundedRect(ctx, hm.box.x, hm.box.y, hm.box.w, hm.box.h, 18);
      ctx.fill(); ctx.stroke();

      // Draw doorway connector bridges between Living Hub <-> Kitchen / Playroom / Garden!
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1092, 37); ctx.lineTo(1100, 37); // kitchen <-> living
      ctx.moveTo(1148, 37); ctx.lineTo(1156, 37); // living <-> playroom
      ctx.moveTo(1124, 56); ctx.lineTo(1124, 66); // living <-> garden
      ctx.stroke();

      hm.tiles.forEach((tile) => {
        const isOpen = unlocked.includes(tile.id);
        const isAct = tile.id === this.roomId;
        ctx.fillStyle = isOpen ? tile.bg : '#e2e8f0';
        ctx.strokeStyle = isAct ? '#ec4899' : isOpen ? tile.bd : '#94a3b8';
        ctx.lineWidth = isAct ? 3.4 : 2;
        G.Art.drawRoundedRect(ctx, tile.x, tile.y, tile.w, tile.h, 10);
        ctx.fill(); ctx.stroke();

        // Room icon
        ctx.save();
        ctx.globalAlpha = isOpen ? 1 : 0.45;
        ctx.font = '19px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tile.emoji, tile.x + tile.w / 2, tile.y + tile.h / 2 + 1);
        ctx.restore();

        // Small lock badge on locked rooms
        if (!isOpen) {
          ctx.font = '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔒', tile.x + tile.w - 8, tile.y + 9);
        }

        // Live bouncing pink dot showing Dalsu's real position inside the active room!
        if (isAct) {
          const rx = Math.max(0.15, Math.min(0.85, (this.x - FLOOR_MIN_X) / Math.max(1, FLOOR_MAX_X - FLOOR_MIN_X)));
          const ry = Math.max(0.2, Math.min(0.85, (this.y - FLOOR_MIN_Y) / Math.max(1, FLOOR_MAX_Y - FLOOR_MIN_Y)));
          const dx = tile.x + rx * tile.w;
          const dy = tile.y + ry * tile.h;
          ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
          ctx.beginPath(); ctx.arc(dx, dy, 6.5 + Math.sin(t * 7) * 1.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ec4899';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(dx, dy, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      });
      ctx.restore();

      // Polaroid House Photo Stamp & Camera Flash
      if (this.photoCardTimer > 0) {
        ctx.save(); ctx.globalAlpha = Math.min(1, this.photoCardTimer * 1.4);
        ctx.fillStyle = 'rgba(255, 253, 247, 0.96)'; ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 410, 586, 460, 68, 20); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be185d'; ctx.font = '900 17px "Malgun Gothic", sans-serif';
        ctx.fillText(`📸 ${G.state.slotName || '달수'}의 달수 집 · ${rep.rank.emoji} ${rep.rank.name}`, 640, 615);
        ctx.fillStyle = '#475569'; ctx.font = '800 13.5px "Malgun Gothic", sans-serif';
        ctx.fillText(`아늑함 ${rep.score}점 · 열린 방 ${rep.unlockedRoomsCount}/4 · 가구 ${rep.ownedCount}종 ✨`, 640, 639);
        ctx.restore();
      }
      if (this.photoFlash > 0) {
        ctx.save(); ctx.fillStyle = `rgba(255, 255, 255, ${this.photoFlash * 1.3})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
    }
  };

  /* =====================================================================
   * 2. INTERIOR DESIGN SHOP + ROOM EXPANSION + CONSULTATION ROOM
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
    consultBubble: '어서 오세요! 방 확장부터 럭셔리 인테리어까지 함께 골라봐요! ✨',
    consultPreviewHouse: null,
    consultPreviewTitle: '',

    enter() {
      this.time = 0;
      this.tabIdx = 0;
      this.selIdx = 0;
      const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];
      this.targetRoomId = unlocked.includes(G.state.house.activeRoom) ? G.state.house.activeRoom : 'living';
      this.consultPreviewHouse = null;
      this.consultPreviewTitle = '';
      this.consultBubble = '어서 오세요! 새 방을 확장하거나 방마다 다르게 꾸며보세요! 🏡✨';
      G.Audio.playBgm('shop');
      this.renderOverlay();
      G.UI.setHints([
        { badge: 'L1/R1', cls: 'ds-dpad', label: '카테고리 (Q/E)' },
        { badge: '▲▼◀▶', cls: 'ds-dpad', label: '상하좌우 선택' },
        { badge: '✕', cls: 'ds-x', label: '사기 / 바로 적용 (Enter)' },
        { badge: '□', cls: 'ds-sq', label: '상담실 추천 받기 (X)' },
        { badge: '○', cls: 'ds-o', label: '마을로 나가기 (Esc)' }
      ]);
    },

    buildOrderedSections() {
      const tab = SHOP_INT_TABS[this.tabIdx];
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

      const list = G.Data.INTERIOR_CATALOG[tab.id] || [];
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
      const tips = G.Data.DESIGNER_TIPS;
      const tip = tips[this.tipIdx % tips.length];
      this.tipIdx = (this.tipIdx + 1) % tips.length;
      this.consultBubble = `${tip.title} ${tip.line}`;
      const preview = JSON.parse(JSON.stringify(G.state.house));
      if (!preview.rooms) preview.rooms = {};
      preview.rooms[this.targetRoomId] = Object.assign({}, G.Data.getRoomConfig(G.state.house, this.targetRoomId), tip.themeHouse);
      this.consultPreviewHouse = preview;
      this.consultPreviewTitle = `✨ 상담 추천: ${tip.title}`;
      G.Audio.sfx.bookAha();
      this.renderOverlay();
    },

    buyOrApply() {
      const tab = SHOP_INT_TABS[this.tabIdx];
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

    renderOverlay() {
      const { tab, unowned, owned, ordered } = this.buildOrderedSections();
      if (this.selIdx >= ordered.length) this.selIdx = Math.max(0, ordered.length - 1);
      const selEntry = ordered[this.selIdx];
      const selItem = selEntry ? selEntry.item : null;
      const selSt = selEntry ? selEntry.st : null;
      const unlockedRooms = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];

      let ctaCls = 'shop-cta-btn cta-buy';
      let ctaTxt = '✕ 구매하기';
      if (selItem && selSt) {
        if (tab.id === 'rooms') {
          if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = `★ [${selItem.name}] 꾸미는 중!`; }
          else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = `🏡 [${selItem.name}] 꾸미기로 선택 (✕)`; }
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🏗️ ${selItem.price}원으로 새 방 확장! (✕)`; }
          else { ctaCls = 'shop-cta-btn cta-locked'; ctaTxt = `🔒 ${selItem.price - G.state.money}원 더 필요해요`; }
        } else {
          if (selSt.equipped) { ctaCls = 'shop-cta-btn cta-equipped'; ctaTxt = '★ 현재 방에 배치됨'; }
          else if (selSt.owned) { ctaCls = 'shop-cta-btn cta-owned'; ctaTxt = '🏡 이 방에 바로 배치! (✕)'; }
          else if (G.state.money >= selItem.price) { ctaCls = 'shop-cta-btn cta-buy'; ctaTxt = `🛒 ${selItem.price}원에 사고 배치! (✕)`; }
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
            <div class="ui-title">🛋️ 인테리어 가게 <span class="shop-count-pill">수집 ${owned.length}/${ordered.length} · 🪙 ${G.state.money}원</span></div>
            <div class="ui-tabs">
              ${SHOP_INT_TABS.map((tb, i) => `
                <button class="ui-tab ${i === this.tabIdx ? 'active' : ''}" data-tab="${i}" type="button">${tb.label}</button>
              `).join('')}
            </div>
            <button class="ui-close-btn" id="int-close" type="button">○ 나가기</button>
          </div>
          <div class="ui-body shop-body">
            <div class="preview-pane shop-preview interior-left-pane">
              <div class="preview-stage-title">${this.consultPreviewTitle || '🏡 우리 집 구경하기'}</div>
              ${roomPickHtml}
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
      document.querySelectorAll('[data-troom]').forEach((btn) => {
        btn.onclick = () => {
          this.targetRoomId = btn.dataset.troom;
          this.consultPreviewHouse = null;
          this.consultPreviewTitle = '';
          G.Audio.sfx.uiMove();
          this.renderOverlay();
        };
      });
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
        this.tabIdx = (this.tabIdx - 1 + SHOP_INT_TABS.length) % SHOP_INT_TABS.length;
        this.selIdx = 0; this.consultPreviewHouse = null; this.consultPreviewTitle = '';
        G.Audio.sfx.uiMove(); this.renderOverlay();
      } else if (G.Input.justPressed.nextTab) {
        this.tabIdx = (this.tabIdx + 1) % SHOP_INT_TABS.length;
        this.selIdx = 0; this.consultPreviewHouse = null; this.consultPreviewTitle = '';
        G.Audio.sfx.uiMove(); this.renderOverlay();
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
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fef3c7');
      g.addColorStop(1, '#ede9fe');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (this.roomPreviewCtx) {
        const tab = SHOP_INT_TABS[this.tabIdx];
        const entry = this.getSelectedEntry();
        let previewRoomId = this.targetRoomId;
        let previewHouse;
        if (this.consultPreviewHouse) {
          previewHouse = this.consultPreviewHouse;
        } else if (tab.id === 'rooms' && entry) {
          previewRoomId = entry.item.id;
          previewHouse = G.state.house;
        } else {
          previewHouse = JSON.parse(JSON.stringify(G.state.house));
          if (entry) G.Data.setRoomSlot(previewHouse, previewRoomId, tab.id, entry.item.id);
        }
        G.HomeArt.drawHouseRoom2D(this.roomPreviewCtx, previewHouse, previewRoomId, this.time, [], {
          drawMiniDalsu: true,
          dalsuExpr: 'excited'
        });
      }

      if (this.consultCtx) {
        const cctx = this.consultCtx;
        cctx.clearRect(0, 0, 92, 72);
        cctx.fillStyle = '#fef9c3';
        cctx.fillRect(0, 0, 92, 72);
        G.HomeArt.drawDesigner(cctx, 46, 52, this.time, 0.72);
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
