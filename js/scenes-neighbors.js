window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const OUTLINE = '#334155';

  /* =====================================================================
   * VILLAGE NEIGHBOR FRIENDS (마을 이웃 주민 5명 — 산책 · 대화 · 집들이 방문!)
   * Original adorable characters who live in Harong's sunny village,
   * stroll around, notice Harong's outfit/house/adventures, and share gifts!
   * ===================================================================== */
  const NEIGHBOR_LIST = [
    {
      id: 'tori',
      name: '토리',
      emoji: '🐰',
      role: '꽃밭 패션 친구',
      homeX: 830,
      minX: 730,
      maxX: 935,
      speed: 44,
      chats: [
        '하롱이야 안녕! 오늘 구름이 꼭 솜사탕 같지 않아? ☁️🎀',
        '상점에 새 옷이랑 날개가 들어왔대! 어떤 코디가 제일 예쁠까? ✨',
        '하롱이가 지나갈 때마다 마을 꽃들이 더 활짝 피는 것 같아! 🌸',
        '내 핑크 리본 어때? 오늘 아침에 예쁘게 묶고 나왔어~ 🐰💕'
      ],
      visitLines: [
        '우와아~ 하롱이네 집 진짜 잡지에 나올 것처럼 예쁘다!! 📸💖',
        '나중에 나랑 여기서 딸기 티타임 꼭 하자!! 🍰🎀'
      ],
      legendChats: [
        '우와아아!! {NAME}님!! 반짝반짝 레전드 카드 진짜예요?! 눈이 부셔요!! 👑✨',
        '레전드 VIP 키오스크에 무지개 레전드 망토랑 불사조 날개가 나왔대요! 사인해 주세요!! 🐰💖',
        '우리 마을에 진짜 레전드 영웅이 살다니!! 오늘부터 {NAME}님 팬클럽 회장 할래요!! 🎀🏆'
      ]
    },
    {
      id: 'bori',
      name: '보리',
      emoji: '🐻',
      role: '달콤 빵굽기 친구',
      homeX: 1230,
      minX: 1135,
      maxX: 1330,
      speed: 38,
      chats: [
        '안녕 하롱이야! 오늘 아침에 구운 꿀 팬케이크 냄새가 온 마을에 솔솔~ 🥞🍯',
        '집 주방에서 요리하면 에너지도 차고 용돈도 생긴대! 나도 초대해 줘~ 😋',
        '동굴 탐험하다 배고프면 신비의 복숭아 꼭 챙겨 먹어! 🍑',
        '으음~ 오늘은 딸기 케이크랑 구름 푸딩 중에 뭘 먹을까? 🐻🍰'
      ],
      visitLines: [
        '하롱이네 집에서 달콤한 빵 냄새가 나는 것 같아! 너무 포근해~ 🐻🍯',
        '침대가 너무 폭신해 보여서 나도 잠깐 낮잠 자고 싶어져! 💤'
      ],
      legendChats: [
        '헉!! {NAME}님 주머니에서 무지개빛이 쏟아져요!! 그게 바로 전설의 레전드 카드?! 👑🐻',
        '레전드 키오스크에서 [전설의 무지개 왕관 케이크] 레시피를 살 수 있대요! 구우면 한 입만요~ 🎂✨',
        '보물섬을 세 번이나 정복한 {NAME}님을 위해 특별 특대 팬케이크를 구워드려야겠어!! 🥞🏆'
      ]
    },
    {
      id: 'mochi',
      name: '모찌',
      emoji: '🐱',
      role: '인테리어 감성 친구',
      homeX: 430,
      minX: 335,
      maxX: 525,
      speed: 42,
      chats: [
        '냥~ 인테리어 가게 상담실에 가면 멋진 방 조합을 추천해 준대! 🛋️✨',
        '벽지랑 바닥, 침대를 같은 테마로 맞추면 집 점수가 쑥쑥 올라간다냥! 🐱💡',
        '햇살 좋은 창가에 앉아서 낮잠 자는 게 세상에서 제일 행복해~ ☀️',
        '하롱이네 집이 마을에서 제일 아늑하다고 다들 칭찬하더라냥! 🏡💖'
      ],
      visitLines: [
        '우와냥!! 인테리어 센스가 장난 아닌데?! 별 다섯 개 주고 싶어! ⭐⭐⭐⭐⭐',
        '우리 집도 하롱이처럼 예쁘게 꾸며봐야겠다냥~ 🐱✨'
      ],
      legendChats: [
        '우와냥!! 진짜 빛나는 레전드 카드다냥!! {NAME}님 얼굴이 카드에 딱 박혀 있어!! 🃏👑',
        '인테리어 가게 [👑 레전드 키오스크]에 카드를 쓱 넣으면 비밀 궁전 가구랑 카드 액자가 열린대냥!! ✨',
        '벽에 진짜 레전드 카드 황금 액자를 걸어두면 전 세계에서 제일 멋진 집이 될 거야냥!! 🐱💖'
      ]
    },
    {
      id: 'kong',
      name: '콩이',
      emoji: '🐶',
      role: '용감한 탐험 친구',
      homeX: 1605,
      minX: 1515,
      maxX: 1695,
      speed: 54,
      chats: [
        '멍멍! 산길에서 자동차 점프대 타봤어?! 공중에서 빙글 돌 때 최고야! 🚗💨',
        '얼음왕국에서 얼음 동굴이 나오면 썰매에 쏙 숙여서 통과해 봐! 🛷',
        '바다 세계에서는 보석을 모아서 무기를 진화시키면 괴물들이 팡팡 터진대! ⛵⚡',
        '수문장 아저씨들 수수께끼를 맞히면 사라지지 않는 영구 보물을 준대! 💎🐶'
      ],
      visitLines: [
        '멍멍!! 모험 영웅 하롱이의 비밀 아지트다!! 너무 멋져!! 🐶🏆',
        '다음 모험 다녀오면 보물 이야기 또 들려줘!! ✨'
      ],
      legendChats: [
        '충성!! 멍멍!! 무지개 카드 3장을 다 모은 전설의 대장 {NAME}님께 경례!! 🫡👑',
        '하늘에서 레전드 카드가 내려오는 거 온 마을에서 다 봤어요!! 진짜 소름 돋게 멋졌어요!! 🌈⚡',
        '상점 레전드 키오스크에 황금 페가수스 루미도 기다리고 있대요! 역시 {NAME}님 최고!! 🦄🐶'
      ]
    },
    {
      id: 'lulu',
      name: '루루',
      emoji: '🦊',
      role: '별빛 캠핑 이야기꾼',
      homeX: 115,
      minX: 75,
      maxX: 165,
      speed: 40,
      chats: [
        '어젯밤 하늘에 별똥별이 떨어졌어! 하롱이가 행복하라고 소원 빌었지~ 🌠🦊',
        '모험 떠나다가 노을이 지면 캠핑하고 가 봐! 모닥불 저녁이 진짜 꿀맛이야! 🏕️🔥',
        '바다 수문장 울보 조개님이 진주 주고 펑펑 운다는 소문이 진짜야?! 🐚💧',
        '오늘도 하롱이의 하루가 반짝반짝 빛나길 응원할게! ✨💛'
      ],
      visitLines: [
        '와아~ 하롱이네 집은 별빛처럼 따뜻하고 아늑하네! 🦊🌙',
        '캠핑도 좋지만 이렇게 예쁜 하롱이 집에서 쉬는 것도 최고다! 💖'
      ],
      legendChats: [
        '어머나!! 별똥별보다 더 찬란하게 빛나는 {NAME}님의 레전드 카드!! 옛 전설이 진짜였어!! 🌠👑',
        '3회차 진엔딩을 끝낸 진정한 영웅 이야기는 내가 온 세상 캠핑장에서 노래로 들려줄게! 🦊🎶',
        '엄마 아빠랑 세 번이나 보물섬에서 만났다며?! 정말 세상에서 제일 행복한 전설이야!! 💖🌈'
      ]
    }
  ];

  // Track once-per-session gift cooldown per neighbor so gifts stay special & generous
  const sessionGifted = {};

  function getHearts(state, nbId) {
    if (!state || !state.neighbors || !state.neighbors.hearts) return 1;
    return Math.max(1, Math.min(5, Number(state.neighbors.hearts[nbId]) || 1));
  }

  function addHeart(state, nbId) {
    if (!state) return 1;
    if (!state.neighbors) state.neighbors = { hearts: {}, giftGiven: {} };
    if (!state.neighbors.hearts) state.neighbors.hearts = {};
    const next = Math.min(5, getHearts(state, nbId) + 1);
    state.neighbors.hearts[nbId] = next;
    return next;
  }

  function getContextualGreeting(nb, state) {
    const s = state || G.state;
    const name = (s && s.slotName) ? s.slotName : '하롱이';
    const inj = G.Data.getInjuryLevel(s);
    if (inj >= 2) {
      return `어머 ${name}야, 얼굴에 밴드가 많네! 🩹 아프지 않게 얼른 병원에서 치료받고 와!`;
    }
    // Special awe-struck Village Neighbor reactions when the player holds the Legend Card!
    if (s.adventure && s.adventure.legendCard && Array.isArray(nb.legendChats) && nb.legendChats.length > 0) {
      const pick = nb.legendChats[Math.floor(Math.random() * nb.legendChats.length)];
      return pick.replace(/\{NAME\}/g, name);
    }
    const outfit = G.Data.OUTFITS.find((o) => o.id === s.outfit);
    const acc = G.Data.ACCESSORIES.find((a) => a.id === s.accessory);
    if (nb.id === 'tori' && outfit && outfit.id !== 'none') {
      return `우와 ${name}야!! '${outfit.name}' 진짜 너무 잘 어울려!! 오늘 마을 최고의 패셔니스타야! ✨`;
    }
    if (acc && (acc.id === 'pearl_necklace' || acc.id === 'craft_pearl_necklace')) {
      return `와아~ 그 반짝이는 진주 목걸이 직접 만든 거야?! 너무 우아하고 예쁘다!! 🫧💖`;
    }
    const rep = G.Data.getHouseReport(s.house);
    if (nb.id === 'mochi' && rep.rank.lv >= 3) {
      return `냥~! ${name}네 집이 벌써 '${rep.rank.emoji} ${rep.rank.name}'(${rep.score}점)이래!! 대단해냥! 🏡✨`;
    }
    const cleared = (s.adventure && s.adventure.clearedStages) ? s.adventure.clearedStages.length : 0;
    if (nb.id === 'kong' && cleared >= 4) {
      return `멍멍!! 벌써 모험 스테이지 ${cleared}개나 깼구나!! 진짜 용감한 대장 ${name}야!! 🏆`;
    }
    return nb.chats[Math.floor(Math.random() * nb.chats.length)];
  }

  function getHousePraise(nb, state) {
    const s = state || G.state;
    const rep = G.Data.getHouseReport(s.house);
    const activeCfg = G.Data.getRoomConfig ? G.Data.getRoomConfig(s.house, s.house.activeRoom || 'living') : s.house;
    if (activeCfg && activeCfg.wallart === 'legend_card_frame') {
      return `우와아!! 벽에 진짜 [🃏 나의 레전드 카드 황금 액자]가 걸려 있어!! 여기가 바로 전설의 VIP 하우스구나!! (${rep.rank.emoji} ${rep.rank.name} · ${rep.score}점!) 👑✨`;
    }
    const bed = G.Data.INTERIOR_CATALOG.bed.find((b) => b.id === s.house.bed);
    const furn = G.Data.INTERIOR_CATALOG.furniture.find((f) => f.id === s.house.furniture);
    const decor = G.Data.INTERIOR_CATALOG.decor.find((d) => d.id === s.house.decor);

    const highlights = [];
    if (bed && bed.price > 0) highlights.push(bed.name);
    if (furn && furn.price > 0) highlights.push(furn.name);
    if (decor && decor.price > 0) highlights.push(decor.name);

    if (highlights.length === 0) {
      return `지금은 '${rep.rank.emoji} ${rep.rank.name}'(${rep.score}점)이구나! 인테리어 가게에서 침대나 소품 하나만 놓아도 확 달라질 거야! 🏡`;
    }
    const pick = highlights[Math.floor(Math.random() * highlights.length)];
    if (rep.matchedSet) {
      return `우와!! '${rep.matchedSet.title}' 세트까지 맞췄어?! '${pick}' 정말 최고야! (${rep.rank.emoji} ${rep.rank.name} · ${rep.score}점!) 💖`;
    }
    return `우와~ 하롱이네 '${pick}' 진짜 너무 예쁘다!! 벌써 '${rep.rank.emoji} ${rep.rank.name}'(${rep.score}점)이라니 나도 놀러 가고 싶어!! 🏡✨`;
  }

  function canGiveGift(nbId) {
    return !sessionGifted[nbId];
  }

  function grantNeighborGift(nb, state) {
    const s = state || G.state;
    const hearts = addHeart(s, nb.id);
    if (sessionGifted[nb.id]) {
      G.Data.saveState(s);
      return {
        gifted: false,
        hearts,
        line: `헤헤~ 아까 선물 맛있게 받았지? 언제든 또 놀러 와 하롱이야! 화이팅!! 💕`
      };
    }
    sessionGifted[nb.id] = true;

    const roll = Math.random();
    const hasLegend = !!(s.adventure && s.adventure.legendCard);
    let msg = '';
    if (roll < 0.45) {
      const coins = 8 + hearts * 2 + (hasLegend ? 5 : 0);
      s.money += coins;
      msg = hasLegend
        ? `👑 레전드 VIP 영웅 응원 용돈 +${coins}원 챙겨가세요!! 레전드 키오스크에서 써 봐요! 🪙✨`
        : `하롱이야 반가워! 이웃 응원 용돈 +${coins}원 챙겨가~ 예쁜 옷이나 가구 사! 🪙✨`;
    } else if (roll < 0.80) {
      const normalIngs = G.Data.INGREDIENTS.filter((x) => !x.legendOnly);
      const ing = normalIngs[Math.floor(Math.random() * normalIngs.length)];
      if (s.kitchen && s.kitchen.ingredients) {
        s.kitchen.ingredients[ing.id] = (s.kitchen.ingredients[ing.id] || 0) + 1;
      }
      msg = `집에서 맛있는 요리 만들라고 '${ing.emoji} ${ing.name}' 하나 챙겨왔어! 맛있게 만들어 먹어! 🍳💖`;
    } else {
      s.energy = Math.min(s.maxEnergy, s.energy + 4);
      msg = `내가 만든 따끈한 이웃 간식 먹어봐! (❤️ 에너지 +4 회복!) 힘 불끈!! 🍪✨`;
    }
    G.Data.saveState(s);
    G.UI.updateHUD();
    return { gifted: true, hearts, line: msg };
  }

  /* =====================================================================
   * ADORABLE HAND-DRAWN NEIGHBOR RENDERER (5 Distinct Cute Animal Friends!)
   * ===================================================================== */
  function drawNeighbor(ctx, id, x, y, opts = {}) {
    const t = opts.time || 0;
    const scale = opts.scale || 1.05;
    const facing = opts.facing || 1;
    const walking = !!opts.walking;
    const happy = !!opts.happy;
    const bob = walking ? Math.abs(Math.sin(t * 9)) * -6 : Math.sin(t * 3 + x * 0.01) * -2;
    const hop = happy ? Math.abs(Math.sin(t * 11)) * -10 : 0;

    ctx.save();
    ctx.translate(x, y);
    // Soft shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(0, 4, 24 * scale, 7 * scale, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(0, bob + hop);
    ctx.scale(scale * facing, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const styles = {
      tori:  { fur: '#fffdf7', accent: '#fbcfe8', shirt: '#fb7185', cheek: '#fda4af' },
      bori:  { fur: '#d97706', accent: '#fef3c7', shirt: '#38bdf8', cheek: '#fb7185' },
      mochi: { fur: '#fdba74', accent: '#fffbeb', shirt: '#a78bfa', cheek: '#fda4af' },
      kong:  { fur: '#fef3c7', accent: '#b45309', shirt: '#22c55e', cheek: '#fda4af' },
      lulu:  { fur: '#fb923c', accent: '#fffdf7', shirt: '#f472b6', cheek: '#fda4af' }
    };
    const st = styles[id] || styles.tori;

    // Cute Tail behind body!
    if (id === 'mochi' || id === 'lulu') {
      ctx.save();
      ctx.rotate(Math.sin(t * 5) * 0.18);
      ctx.fillStyle = st.fur;
      ctx.beginPath(); ctx.ellipse(-20, -20, 14, 7, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (id === 'lulu') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-30, -26, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (id === 'tori' || id === 'kong') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-18, -16, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Little Feet
    const footL = walking ? Math.sin(t * 9) * 4 : 0;
    ctx.fillStyle = st.fur;
    ctx.beginPath(); ctx.ellipse(-8, -2 + footL, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(8, -2 - footL, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cozy Outfit Body
    ctx.fillStyle = st.shirt;
    G.Art.drawRoundedRect(ctx, -18, -36, 36, 32, 14);
    ctx.fill(); ctx.stroke();
    // Cute little belly button / pocket detail
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, -18, 6, 0, Math.PI * 2); ctx.fill();

    // Little waving arms
    const wave = happy ? -0.9 + Math.sin(t * 14) * 0.35 : Math.sin(t * 4) * 0.12;
    ctx.save(); ctx.translate(16, -26); ctx.rotate(wave);
    ctx.fillStyle = st.fur;
    ctx.beginPath(); ctx.ellipse(6, 0, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = st.fur;
    ctx.beginPath(); ctx.ellipse(-18, -24, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Species Ears!
    if (id === 'tori') {
      // Tall Bunny Ears + Pink Ribbon!
      [-10, 10].forEach((ex, idx) => {
        ctx.fillStyle = st.fur;
        ctx.beginPath(); ctx.ellipse(ex, -80, 7, 19, idx === 0 ? -0.15 : 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = st.accent;
        ctx.beginPath(); ctx.ellipse(ex, -80, 3.5, 12, idx === 0 ? -0.15 : 0.15, 0, Math.PI * 2); ctx.fill();
      });
      // Cute ribbon on ear
      ctx.fillStyle = '#ec4899';
      ctx.beginPath(); ctx.arc(-11, -67, 5, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'bori') {
      // Round Bear Ears!
      [-16, 16].forEach((ex) => {
        ctx.fillStyle = st.fur;
        ctx.beginPath(); ctx.arc(ex, -68, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = st.accent;
        ctx.beginPath(); ctx.arc(ex, -68, 4.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'mochi' || id === 'lulu') {
      // Pointy Cat / Fox Ears!
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = st.fur;
        ctx.beginPath();
        ctx.moveTo(dir * 6, -66); ctx.lineTo(dir * 20, -84); ctx.lineTo(dir * 22, -58);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.moveTo(dir * 10, -66); ctx.lineTo(dir * 18, -77); ctx.lineTo(dir * 19, -62);
        ctx.closePath(); ctx.fill();
      });
    } else if (id === 'kong') {
      // Floppy Puppy Ears!
      [-22, 22].forEach((ex, idx) => {
        ctx.fillStyle = st.accent;
        ctx.beginPath(); ctx.ellipse(ex, -50, 8, 15, idx === 0 ? 0.25 : -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    }

    // Round Adorable Head!
    ctx.fillStyle = st.fur;
    ctx.beginPath(); ctx.arc(0, -52, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Soft muzzle for bear/puppy/fox
    if (id === 'bori' || id === 'kong' || id === 'lulu') {
      ctx.fillStyle = st.accent;
      ctx.beginPath(); ctx.ellipse(2, -45, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Rosy Blush
    ctx.fillStyle = st.cheek;
    ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.ellipse(-12, -46, 5, 3, 0, 0, Math.PI * 2); ctx.ellipse(14, -46, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    // Sparkly Eyes & Smile
    if (happy) {
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(-6, -54, 4, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, -54, 4, Math.PI, 0); ctx.stroke();
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-6, -54, 3.6, 0, Math.PI * 2); ctx.arc(10, -54, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-5, -55.3, 1.3, 0, Math.PI * 2); ctx.arc(11, -55.3, 1.3, 0, Math.PI * 2); ctx.fill();
    }

    // Cute glasses for Mochi, star hairpin for Lulu, scarf for Bori, bandana for Kong!
    if (id === 'mochi') {
      ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-6, -54, 6.5, 0, Math.PI * 2); ctx.arc(10, -54, 6.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.5, -54); ctx.lineTo(3.5, -54); ctx.stroke();
    } else if (id === 'lulu') {
      G.Art.drawStar(ctx, -14, -68, 5, 7, 3, '#fde047', '#d97706');
    } else if (id === 'bori') {
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
      G.Art.drawRoundedRect(ctx, -14, -36, 28, 7, 3.5); ctx.fill(); ctx.stroke();
    } else if (id === 'kong') {
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-14, -34); ctx.lineTo(14, -34); ctx.lineTo(2, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Cute nose & happy mouth
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(2, -49, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(2, -46, 4.5, 0.15, Math.PI - 0.15); ctx.stroke();

    ctx.restore();
  }

  G.Neighbors = {
    LIST: NEIGHBOR_LIST,
    getHearts,
    addHeart,
    getContextualGreeting,
    getHousePraise,
    canGiveGift,
    grantNeighborGift,
    drawNeighbor
  };
})(window.DalsuGame);
