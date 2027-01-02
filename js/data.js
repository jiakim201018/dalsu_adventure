window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const LEGACY_SAVE_KEY = 'dalsu_jia_game_save_v1';
  const SAVE_STORE_KEY = 'dalsu_jia_game_slots_v2';
  const APP_VERSION = '4.9';
  const SCHEMA_VERSION = 2;
  const SLOT_COUNT = 3;
  const DEFAULT_SLOT_NAMES = ['하롱이 1', '하롱이 2', '하롱이 3'];
  let onSaveListener = null;
/* dev:start */  const development = !!window.document?.querySelector?.('meta[name="harong-dev"][content="enabled"]') &&
    !window.Capacitor?.isNativePlatform?.();
/* dev:end */  let lanSyncAvailable = null;
  let migratedPreV1Notice = false;

  const OUTFITS = [
    { id: 'none', name: '기본 하롱이 (옷 없음)', emoji: '👼', price: 0, desc: '처음 모습 그대로의 귀여운 날개 하롱이!' },
    { id: 'berry_overalls', name: '딸기 멜빵바지', emoji: '🍓', price: 60, desc: '빨간 딸기 주머니가 달린 발랄한 멜빵바지!' },
    { id: 'rainbow_hoodie', name: '무지개 구름 후드', emoji: '🌈', price: 90, desc: '포근한 파스텔 무지개 후드티!' },
    { id: 'bunny_hoodie', name: '핑크 토끼 후드티', emoji: '🐰', price: 110, desc: '쫑긋 귀여운 토끼 귀와 방울이 달린 폭신 후드티!' },
    { id: 'pink_dress', name: '핑크 공주 드레스', emoji: '👗', price: 130, desc: '반짝이는 리본과 프릴이 달린 공주님 드레스!' },
    { id: 'cat_pajama', name: '아기 고양이 잠옷', emoji: '🐱', price: 150, desc: '보들보들 노랑 아기 고양이 원피스 잠옷!' },
    { id: 'sailor_dress', name: '마린 세일러 원피스', emoji: '⚓', price: 160, desc: '시원한 바다빛 세일러 카라와 빨간 리본 원피스!' },
    { id: 'ski_parka', name: '눈꽃 스키 점퍼', emoji: '🧥', price: 170, desc: '폭신한 털모자와 목도리가 달린 겨울 점퍼!' },
    { id: 'star_mage', name: '별빛 마법사 망토', emoji: '🪄', price: 210, desc: '밤하늘 반짝이 별이 수놓인 신비한 망토!' },
    { id: 'hanbok_pink', name: '봄꽃 파스텔 한복', emoji: '🌸', price: 230, desc: '화사한 노랑 저고리와 연분홍 치마가 예쁜 명절 한복!' },
    { id: 'idol_stage', name: '반짝 아이돌 의상', emoji: '🎤', price: 260, desc: '무대 위 주인공처럼 빛나는 별 리본 의상!' },
    { id: 'fairy_ballet', name: '요정 발레리나 튜튜', emoji: '🩰', price: 280, desc: '하늘하늘 겹겹이 레이스가 빛나는 발레리나 드레스!' },
    { id: 'space_suit', name: '우주 탐험 슈트', emoji: '🚀', price: 320, desc: '별나라를 날아다닐 멋진 우주비행사 슈트!' },
    { id: 'royal_cape', name: '황금 왕실 드레스 망토', emoji: '👑', price: 420, desc: '눈부신 황금 장식이 빛나는 최고급 의상!' },
    { id: 'angel_queen_dress', name: '별빛 천사 여왕 드레스', emoji: '👸', price: 420, desc: '무지개 리본과 별빛 가루가 흩날리는 최고급 천사 여왕 드레스!' },
    // ---- Craft-only Treasure Outfits (made at Shop Workshop with World Gems + Gacha Recipes!) ----
    { id: 'craft_crystal_dress', craftOnly: true, name: '수정 요정 원피스', emoji: '🔮', price: 0, desc: '별빛 수정으로 만든 반짝이는 보랏빛 요정 원피스!' },
    { id: 'craft_forest_cape', craftOnly: true, name: '숲속 다람쥐 망토', emoji: '🍂', price: 0, desc: '황금 도토리 보석으로 만든 포근한 산골 망토!' },
    { id: 'craft_ice_princess', craftOnly: true, name: '얼음공주 눈꽃 드레스', emoji: '❄️', price: 0, desc: '눈꽃 다이아로 만든 반짝반짝 얼음왕국 드레스!' },
    { id: 'craft_mermaid_dress', craftOnly: true, name: '진주 인어공주 드레스', emoji: '🧜‍♀️', price: 0, desc: '바다 진주로 만든 영롱한 바다빛 인어공주 드레스!' },
    // ---- Legend Card Kiosk Exclusive Outfit! ----
    { id: 'legend_emperor_robe', legendOnly: true, name: '무지개 레전드 망토', emoji: '👑', price: 280, desc: '[레전드 키오스크 전용] 찬란한 무지개 별빛이 흐르는 전설의 영웅 망토!' }
  ];

  const WINGS = [
    { id: 'angel', name: '기본 천사 날개', emoji: '🪽', price: 0, desc: '폭신폭신 하얀 하롱이의 천사 날개!' },
    { id: 'pink_heart', name: '핑크 하트 날개', emoji: '🩷', price: 85, desc: '사랑스러운 핑크빛 하트 모양 날개!' },
    { id: 'cloud_wings', name: '몽실 구름 날개', emoji: '☁️', price: 115, desc: '하늘 솜사탕처럼 포근하고 폭신한 구름 날개!' },
    { id: 'butterfly', name: '무지개 나비 날개', emoji: '🦋', price: 145, desc: '알록달록 반짝이는 예쁜 나비 날개!' },
    { id: 'bee_wings', name: '꿀벌 반짝 날개', emoji: '🐝', price: 165, desc: '노란 꿀방울처럼 붕붕 귀여운 투명 꿀벌 날개!' },
    { id: 'fairy_star', name: '별빛 요정 날개', emoji: '✨', price: 200, desc: '투명하게 반짝반짝 빛나는 요정 날개!' },
    { id: 'bat_ribbon_wings', name: '리본 꼬마박쥐 날개', emoji: '🦇', price: 215, desc: '보랏빛 날개에 핑크 리본이 달린 귀여운 박쥐 날개!' },
    { id: 'mint_dragon', name: '민트 아기용 날개', emoji: '🐉', price: 240, desc: '귀엽고 씩씩한 민트빛 아기 드래곤 날개!' },
    { id: 'aurora_wings', name: '오로라 크리스털 날개', emoji: '🌌', price: 340, desc: '신비로운 오로라 물결이 반짝이는 환상 날개!' },
    { id: 'golden_angel', name: '황금 천사 날개', emoji: '🌟', price: 380, desc: '눈부신 황금 가루가 흩날리는 전설의 날개!' },
    { id: 'pegasus_wings', name: '무지개 페가수스 날개', emoji: '🦄', price: 540, desc: '파스텔 무지개 깃털이 찬란하게 빛나는 꿈의 페가수스 날개!' },
    // ---- Craft-only Treasure Wings ----
    { id: 'craft_crystal_wings', craftOnly: true, name: '수정 프리즘 날개', emoji: '💎', price: 0, desc: '별빛 수정으로 만든 투명하고 눈부신 프리즘 날개!' },
    { id: 'craft_leaf_wings', craftOnly: true, name: '황금 나뭇잎 날개', emoji: '🍃', price: 0, desc: '황금 도토리 보석으로 만든 반짝이는 황금 잎사귀 날개!' },
    { id: 'craft_frost_wings', craftOnly: true, name: '서리 눈꽃 날개', emoji: '❄️', price: 0, desc: '눈꽃 다이아로 만든 얼음 결정 요정 날개!' },
    // ---- Legend Card Kiosk Exclusive Wings! ----
    { id: 'legend_phoenix_wings', legendOnly: true, name: '무지개 불사조 날개', emoji: '🔥', price: 260, desc: '[레전드 키오스크 전용] 황금빛과 무지개 불꽃이 춤추는 전설의 불사조 날개!' }
  ];

  const ACCESSORIES = [
    { id: 'none', name: '악세서리 없음', emoji: '✨', price: 0, desc: '깔끔한 기본 모습!' },
    { id: 'ribbon', name: '왕리본 머리띠', emoji: '🎀', price: 55, desc: '귀여운 핑크 왕리본이 톡!' },
    { id: 'flower_crown', name: '봄꽃 화관', emoji: '💐', price: 80, desc: '알록달록 데이지와 장미가 피어난 화사한 꽃 화관!' },
    { id: 'cat_ears', name: '야옹 고양이 귀', emoji: '🐾', price: 95, desc: '쫑긋! 귀여운 핑크 고양이 귀 머리띠!' },
    { id: 'phone', name: '반짝 스마트폰', emoji: '📱', price: 110, desc: '하롱이가 손에 들고 찰칵! 하트를 띄워요!' },
    { id: 'star_sunglasses', name: '별모양 선글라스', emoji: '🕶️', price: 125, desc: '반짝 노란 별 모양으로 멋쟁이가 되는 선글라스!' },
    { id: 'heart_bag', name: '하트 크로스백', emoji: '👜', price: 135, desc: '외출할 때 딱 좋은 사랑스러운 하트 가방!' },
    { id: 'plush_backpack', name: '곰돌이 미니 백팩', emoji: '🎒', price: 160, desc: '귀여운 아기 곰돌이가 얼굴을 쏙 내미는 미니 가방!' },
    { id: 'angel_halo_gold', name: '쌍무지개 황금 링', emoji: '💫', price: 195, desc: '머리 위에서 무지개 별이 빙글빙글 도는 천사 링!' },
    { id: 'crown', name: '반짝 미니 왕관', emoji: '👑', price: 220, desc: '보석이 박힌 반짝반짝 미니 왕관!' },
    { id: 'diamond_wand', name: '다이아 요정 마법봉', emoji: '🪄', price: 380, desc: '손에 들면 다이아 별빛이 반짝반짝 피어나는 요정 마법봉!' },
    // ---- Craft-only Treasure Accessories (incl. Pearl Necklace & Pearl Earrings!) ----
    { id: 'craft_crystal_tiara', craftOnly: true, name: '별빛 수정 머리핀', emoji: '💎', price: 0, desc: '별빛 수정이 반짝이는 귀여운 수정 별 머리핀!' },
    { id: 'craft_acorn_beret', craftOnly: true, name: '황금 도토리 베레모', emoji: '🌰', price: 0, desc: '황금 도토리 보석으로 만든 귀여운 산골 베레모!' },
    { id: 'craft_snow_crown', craftOnly: true, name: '눈꽃 여왕 티아라', emoji: '❄️', price: 0, desc: '눈꽃 다이아가 반짝이는 우아한 얼음 여왕 티아라!' },
    { id: 'craft_pearl_necklace', craftOnly: true, name: '진주 목걸이', emoji: '🫧', price: 0, desc: '울보 조개가 준 바다 진주로 만든 영롱한 진주 목걸이!' },
    { id: 'craft_pearl_earrings', craftOnly: true, name: '진주 귀걸이', emoji: '✨', price: 0, desc: '양 볼 옆에서 찰랑찰랑 빛나는 사랑스러운 진주 귀걸이!' },
    // ---- Legend Card Kiosk Exclusive Accessory! ----
    { id: 'legend_crown', legendOnly: true, name: '전설의 다이아 왕관', emoji: '👑', price: 220, desc: '[레전드 키오스크 전용] 무지개 다이아가 반짝이는 전설의 영웅 전용 왕관!' }
  ];

  const BOOKS = [
    {
      id: 'book_1',
      level: 1,
      requiredWorld: 0,
      requiredLabel: '',
      name: '똑똑 그림책 (진화 Lv.1)',
      emoji: '📘',
      price: 70,
      energyBonus: 3,
      superTitle: '슈퍼 박사 Lv.1',
      smartReward: '슈퍼 박사 진화 Lv.1 해금!',
      desc: '최대 에너지 +3! 빛나는 박사책 획득 시 8초 무적 + 자동 전구 별탄 발사!',
      ahaLine: '진화 Lv.1! 박사책을 먹으면 슈퍼 박사로 변신해! 💡'
    },
    {
      id: 'book_2',
      level: 2,
      requiredWorld: 1,
      requiredLabel: '동굴(1-2) 클리어 필요',
      name: '동굴 탐험 도감 (진화 Lv.2)',
      emoji: '📗',
      price: 130,
      energyBonus: 4,
      superTitle: '별빛 박사 Lv.2',
      smartReward: '회전 별빛 궤도 + 3방향 웨이브!',
      desc: '최대 에너지 +4! [동굴 테마 클리어 해금] 회전 별 궤도 & 3방향 별빛 웨이브!',
      ahaLine: '진화 Lv.2! 반짝 별빛 궤도로 괴물들을 쓸어버려! 🌟'
    },
    {
      id: 'book_3',
      level: 3,
      requiredWorld: 2,
      requiredLabel: '산(2-2) 클리어 필요',
      name: '신비 복숭아 백과 (진화 Lv.3)',
      emoji: '📕',
      price: 200,
      energyBonus: 5,
      superTitle: '⚡ 썬더 박사 Lv.3 ⚡',
      smartReward: '⚡ 전기 오로라 & 자동 연쇄 번개!',
      desc: '최대 에너지 +5! [산 테마 클리어 해금] 전기 오로라 & 자동 연쇄 번개 발사!',
      ahaLine: '진화 Lv.3!! 찌릿찌릿 전기 오로라 & 번개 각성!! ⚡'
    },
    {
      id: 'book_4',
      level: 4,
      requiredWorld: 3,
      requiredLabel: '얼음왕국(3-2) 클리어 필요',
      name: '우주 마법 과학서 (진화 Lv.4)',
      emoji: '📙',
      price: 290,
      energyBonus: 6,
      superTitle: '🌌 우주 천재 박사 Lv.4',
      smartReward: '🌌 우주 유성 폭격 + 강화 번개!',
      desc: '최대 에너지 +6! [얼음왕국 클리어 해금] 강화 번개 + 하늘에서 우주 유성 폭격!',
      ahaLine: '진화 Lv.4!! 우주 유성과 번개가 함께 쏟아진다!! 🌌⚡'
    },
    {
      id: 'book_5',
      level: 5,
      requiredWorld: 4,
      requiredLabel: '바다(4-2) 클리어 필요',
      name: '하롱이 박사의 대백과 (MAX Lv.5)',
      emoji: '📚',
      price: 400,
      energyBonus: 7,
      superTitle: '👑 하이퍼 하롱이 박사 MAX',
      smartReward: '👑 무지개 번개 폭풍 & 슈퍼 레이저!',
      desc: '최대 에너지 +7 (총 40)! [바다 테마 클리어 해금] 무지개 번개 폭풍 & 슈퍼 레이저!',
      ahaLine: '최종 진화 MAX!! 무적의 하이퍼 하롱이 박사 완성!! 👑⚡'
    }
  ];

  const GEAR = [
    {
      id: 'star_gun',
      type: 'ammo_weapon',
      ammoPerBuy: 14,
      name: '별빛 물총 (14발)',
      emoji: '🔫',
      price: 55,
      desc: '동굴·썰매에서 공격 버튼으로 반짝 별탄을 14번 쏠 수 있는 소비형 무기! (재구매로 충전)'
    },
    {
      id: 'bow',
      type: 'ammo_weapon',
      ammoPerBuy: 14,
      name: '하트 활 + 화살 (14발)',
      emoji: '🏹',
      price: 65,
      desc: '하트 활과 반짝 화살 14발 세트! 빠르고 강력한 하트 화살을 14번 쏠 수 있어요!'
    },
    {
      id: 'medkit',
      type: 'consumable',
      name: '휴대용 구급상자',
      emoji: '🧰',
      price: 50,
      desc: '동굴·썰매 탐험 중 회복 버튼으로 언제든 에너지 +8 즉시 회복!'
    }
  ];

  const TREATMENTS = [
    {
      id: 'disinfect',
      name: '소독하기',
      emoji: '🩹',
      price: 15,
      heal: 5,
      desc: '소독약 톡톡, 깨끗한 거즈로 상처를 치료해요!',
      nurseLine: '자, 소독약 바를게요~ 톡톡!',
      dalsuLine: '따끔!! >_< 어, 금방 시원해졌어!'
    },
    {
      id: 'snack',
      name: '과자와 주스',
      emoji: '🧃',
      price: 20,
      heal: 6,
      desc: '바삭바삭 스낵과 달콤한 주스·시원한 물로 기운 충전!',
      nurseLine: '맛있는 스낵이랑 주스 드세요~!',
      dalsuLine: '냠냠! 꿀꺽꿀꺽! 너무 맛있어 ♡'
    },
    {
      id: 'meal',
      name: '따뜻한 요리',
      emoji: '🍳',
      price: 35,
      heal: 10,
      desc: '간호사 선생님이 간호방에서 직접 끓여주는 따뜻한 특제 요리!',
      nurseLine: '보글보글~ 지글지글~ 맛있는 영양식 완성!',
      dalsuLine: '와아~ 따끈따끈 최고야! ★▽★'
    },
    {
      id: 'iv',
      name: '주사 맞기',
      emoji: '💉',
      price: 45,
      heal: 14,
      desc: '조금 떨리지만 씩씩하게 맞으면 힘이 불끈 솟아나요!',
      nurseLine: '하나, 둘~ 따끔! 아주 씩씩하네요!',
      dalsuLine: '으앙 주사 무서워 >△< ...어? 힘 불끈!'
    },
    {
      id: 'laser',
      name: '레이저 치료',
      emoji: '⚡',
      price: 65,
      heal: 999,
      desc: '반짝이는 무지개 레이저로 에너지 풀(만피) 회복 & 밴드 싹 제거!',
      nurseLine: '무지개 힐링 레이저~ 스캔 시작!',
      dalsuLine: '우와 반짝반짝!! 완전 쌩쌩해졌어! ✨'
    }
  ];

  const GACHA_POOL = [
    { id: 'coins_mid', weight: 22, color: '#38bdf8', emoji: '💰', title: '반짝 돈 주머니!', desc: '🪙 +25개 획득!', money: 25, arrows: 0, medkits: 0, fullHeal: false },
    { id: 'coins_big', weight: 16, color: '#f472b6', emoji: '💵', title: '대박 돈다발!!', desc: '우와! 🪙 +45개 획득!', money: 45, arrows: 0, medkits: 0, fullHeal: false },
    { id: 'gold_bar', weight: 14, color: '#facc15', emoji: '🥇', title: '반짝이는 황금(금)!!', desc: '귀한 금을 뽑았어요! 🪙 +70개 보너스!', money: 70, arrows: 0, medkits: 0, fullHeal: false },
    { id: 'arrows_drop', weight: 18, color: '#fb923c', emoji: '🏹', title: '반짝 화살 다발!', desc: '화살 +10개 & 보너스 🪙 +15개!', money: 15, arrows: 10, medkits: 0, fullHeal: false },
    { id: 'golden_peach', weight: 15, color: '#fb7185', emoji: '🍑', title: '황금 신비의 복숭아!', desc: '에너지 풀(만피) 회복 + 🪙 +20개!', money: 20, arrows: 0, medkits: 0, fullHeal: true },
    { id: 'lucky_kit', weight: 15, color: '#34d399', emoji: '🧰', title: '행운의 구급상자!', desc: '구급상자 +1개 & 보너스 🪙 +20개!', money: 20, arrows: 0, medkits: 1, fullHeal: false }
  ];

  const INTERIOR_CATALOG = {
    wallpaper: [
      { id: 'cream', name: '포근 크림 벽지', emoji: '🎨', price: 0, desc: '따뜻하고 깔끔한 기본 크림색 벽지예요!' },
      { id: 'pink_ribbon', name: '딸기 핑크 리본 벽지', emoji: '🎀', price: 85, desc: '사랑스러운 핑크 스트라이프와 리본 무늬 벽지!' },
      { id: 'sky_cloud', name: '하늘 뭉게구름 벽지', emoji: '☁️', price: 105, desc: '맑은 하늘에 폭신한 구름이 떠다니는 벽지!' },
      { id: 'mint_garden', name: '민트 숲속 꽃 벽지', emoji: '🌸', price: 130, desc: '상쾌한 민트빛에 아기자기한 꽃이 피어난 벽지!' },
      { id: 'star_galaxy', name: '반짝 밤하늘 우주 벽지', emoji: '🌌', price: 180, desc: '보랏빛 밤하늘에 금빛 별이 반짝이는 신비한 벽지!' },
      { id: 'royal_gold', name: '핑크 골드 공주 궁전 벽지', emoji: '👑', price: 250, desc: '화려한 황금 문양이 빛나는 최고급 공주님 벽지!' },
      { id: 'aurora_dream', name: '오로라 별빛 드림 벽지', emoji: '🌌', price: 240, desc: '신비로운 파스텔 오로라가 은은하게 흐르는 럭셔리 벽지!' },
      { id: 'sakura_palace', name: '벚꽃 유리정원 벽지', emoji: '🌸', price: 340, desc: '봄바람에 벚꽃잎이 흩날리는 화사한 유리정원 벽지!' },
      { id: 'legend_palace_wall', legendOnly: true, name: '레전드 다이아 궁전 벽지', emoji: '👑', price: 240, desc: '[레전드 키오스크 전용] 오로라 무지개와 황금 다이아 문양이 빛나는 궁전 벽지!' }
    ],
    floor: [
      { id: 'wood', name: '따뜻한 원목 바닥', emoji: '🪵', price: 0, desc: '아늑한 기본 나무 마루 바닥이에요!' },
      { id: 'pastel_tile', name: '파스텔 체크 타일', emoji: '🟨', price: 75, desc: '상큼한 민트와 크림색 파스텔 체크 바닥!' },
      { id: 'pink_carpet', name: '폭신 핑크 하트 카펫', emoji: '🩷', price: 115, desc: '발이 폭신폭신! 커다란 핑크 하트 러그가 깔려요!' },
      { id: 'cloud_rug', name: '몽실 구름 카펫', emoji: '☁️', price: 155, desc: '하늘 위를 걷는 것처럼 부드러운 구름 러그!' },
      { id: 'star_marble', name: '반짝 별빛 대리석 바닥', emoji: '✨', price: 220, desc: '별빛이 반사되는 고급스러운 반짝 대리석 바닥!' },
      { id: 'rainbow_velvet', name: '무지개 벨벳 대형 러그', emoji: '🌈', price: 250, desc: '방 가운데가 화사하게 빛나는 포근한 무지개 벨벳 러그!' },
      { id: 'flower_lawn', name: '반짝 꽃잔디 테라스 바닥', emoji: '🌼', price: 320, desc: '예쁜 데이지 꽃이 핀 보송보송 정원 잔디 바닥!' }
    ],
    bed: [
      { id: 'simple_bed', name: '포근 기본 침대', emoji: '🛏️', price: 0, desc: '깔끔하고 아늑한 하롱이의 첫 침대예요!' },
      { id: 'berry_bed', name: '딸기 케이크 침대', emoji: '🍓', price: 120, desc: '달콤한 생크림과 빨간 딸기가 장식된 귀여운 침대!' },
      { id: 'cloud_bed', name: '하늘 구름 침대', emoji: '☁️', price: 165, desc: '폭신한 구름 쿠션에 쏙 파묻히는 꿈의 침대!' },
      { id: 'cat_sofa_bed', name: '아기 고양이 침대', emoji: '🐱', price: 220, desc: '귀여운 고양이 귀 머리판이 달린 노랑 포근 침대!' },
      { id: 'princess_bed', name: '핑크 공주님 왕관 침대', emoji: '👑', price: 310, desc: '하늘하늘 핑크 커튼과 황금 왕관이 빛나는 드림 침대!' },
      { id: 'swan_carriage_bed', name: '백조 마차 드림 침대', emoji: '🦢', price: 360, desc: '우아한 하얀 백조와 금빛 바퀴가 달린 동화 속 침대! (풀 회복)' },
      { id: 'castle_bunk_bed', name: '동화 성 2층 아지트 침대', emoji: '🏰', price: 480, desc: '미끄럼틀과 비밀 다락이 있는 꿈의 동화 성 침대! (풀 회복)' },
      { id: 'legend_star_bed', legendOnly: true, name: '무지개 왕좌 드림 침대', emoji: '🌟', price: 320, desc: '[레전드 키오스크 전용] 무지개 캐노피와 별빛 구름이 감싸는 전설의 침대! (풀 회복)' }
    ],
    window: [
      { id: 'basic_win', name: '햇살 나무 창문', emoji: '🪟', price: 0, desc: '따뜻한 햇살이 들어오는 기본 나무 창문이에요!' },
      { id: 'heart_win', name: '핑크 하트 창문', emoji: '💖', price: 90, desc: '사랑스러운 핑크 하트 모양 프레임 창문!' },
      { id: 'rainbow_win', name: '무지개 아치 창문', emoji: '🌈', price: 145, desc: '창밖에 무지개가 뜨는 동화 속 아치 창문!' },
      { id: 'moon_lamp', name: '초승달 별빛 무드등 창문', emoji: '🌙', price: 190, desc: '반짝이는 초승달 조명과 별이 걸린 낭만 창문!' },
      { id: 'chandelier', name: '황금 샹들리에 궁전 창문', emoji: '💎', price: 270, desc: '반짝이는 크리스털 샹들리에와 커튼이 달린 창문!' },
      { id: 'aquarium_win', name: '바닷속 수족관 파노라마 창', emoji: '🐠', price: 310, desc: '형형색색 열대어가 헤엄치는 신비한 바닷속 유리창!' },
      { id: 'aurora_dome_win', name: '별빛 천문대 돔 창문', emoji: '🌠', price: 420, desc: '별똥별과 오로라가 쏟아지는 초대형 천문대 창문!' }
    ],
    furniture: [
      { id: 'none', name: '코코아 찻상', emoji: '✨', price: 0, desc: '따뜻한 코코아와 하트 방석 두 개!' },
      { id: 'berry_table', name: '딸기 티타임 테이블', emoji: '🍰', price: 100, desc: '달콤한 케이크와 주스가 놓인 아기자기한 테이블!' },
      { id: 'pink_vanity', name: '반짝 핑크 화장대', emoji: '🪞', price: 150, desc: '하트 거울과 리본이 달린 공주님 화장대!' },
      { id: 'mini_bookshelf', name: '하롱이의 미니 책장', emoji: '📚', price: 175, desc: '알록달록 동화책과 박사책이 가득 꽂힌 책장!' },
      { id: 'cozy_beanbag', name: '푹신 곰돌이 소파', emoji: '🐻', price: 190, desc: '폭신폭신 몸이 쏙 안기는 커다란 곰돌이 쿠션 소파!' },
      { id: 'aroma_table', name: '향기 캔들 티테이블', emoji: '🕯️', price: 240, desc: '은은한 꽃 향기 캔들과 다과가 놓인 포근한 테이블!' },
      { id: 'game_tv', name: '반짝 게임기 TV', emoji: '🎮', price: 260, desc: '집에서도 신나게 게임을 즐길 수 있는 레트로 TV 세트!' },
      { id: 'cozy_fireplace', name: '타닥타닥 핑크 벽난로', emoji: '🔥', price: 270, desc: '따뜻한 모닥불과 마시멜로 향기가 감도는 아늑한 벽난로!' },
      { id: 'dessert_bar', name: '달콤 디저트 카페 바', emoji: '🧁', price: 330, desc: '마카롱과 컵케이크가 가득 진열된 나만의 홈카페 바!' },
      { id: 'grand_piano', name: '황금 그랜드 피아노', emoji: '🎹', price: 420, desc: '건반을 누르면 아름다운 음표가 둥실 떠다니는 그랜드 피아노!' },
      { id: 'bubble_jacuzzi', name: '별빛 버블 미니 스파', emoji: '🛁', price: 540, desc: '보글보글 무지개 거품이 피어오르는 최고급 힐링 스파! (풀 회복)' },
      { id: 'legend_arcade_throne', legendOnly: true, name: '홀로그램 별빛 분수 소파', emoji: '👑', price: 300, desc: '[레전드 키오스크 전용] 앉으면 무지개 별빛 분수가 솟아나는 황금 라운지 소파! (풀 회복)' }
    ],
    decor: [
      { id: 'none', name: '웃는 화분', emoji: '✨', price: 0, desc: '싱긋 웃는 잎사귀 친구!' },
      { id: 'teddy', name: '왕곰돌이 인형', emoji: '🧸', price: 85, desc: '안아주면 기분이 좋아지는 커다란 곰돌이 친구!' },
      { id: 'flower_pot', name: '반짝 꽃 화분 나무', emoji: '🌷', price: 110, desc: '집 안을 화사하게 밝혀주는 예쁜 꽃나무 화분!' },
      { id: 'cat_tower', name: '아기 고양이 캣타워', emoji: '🐾', price: 160, desc: '귀여운 아기 고양이가 낮잠 자는 포근한 캣타워!' },
      { id: 'balloons', name: '무지개 파티 풍선', emoji: '🎈', price: 140, desc: '알록달록 둥실둥실 떠있는 즐거운 파티 풍선!' },
      { id: 'music_box', name: '회전 오르골 보석함', emoji: '🎵', price: 195, desc: '빙글빙글 돌며 예쁜 오르골 멜로디가 흐르는 보석함!' },
      { id: 'trophy_shelf', name: '황금 뽑기 장식장', emoji: '🏆', price: 240, desc: '동굴에서 모은 황금과 캡슐을 전시하는 반짝 장식장!' },
      { id: 'lemon_tree', name: '상큼 황금 레몬나무', emoji: '🍋', price: 260, desc: '노란 레몬이 주렁주렁 열린 상큼하고 아늑한 실내 나무!' },
      { id: 'star_fountain', name: '반짝 미니 소원 분수', emoji: '⛲', price: 280, desc: '시원한 별빛 물줄기가 반짝이는 아기자기한 실내 분수!' },
      { id: 'carousel_horse', name: '꿈의 회전목마 인형', emoji: '🎠', price: 380, desc: '동화 속 놀이공원처럼 위아래로 움직이는 핑크 회전목마!' },
      { id: 'giant_aquarium', name: '무지개 물고기 어항', emoji: '🐟', price: 460, desc: '귀여운 니모와 별빛 해파리가 헤엄치는 초대형 아쿠아리움!' },
      { id: 'golden_tree', name: '황금 별빛 소원나무', emoji: '🌟', price: 620, desc: '황금 잎사귀와 소원 별이 주렁주렁 열리는 전설의 나무!' }
    ],
    light: [
      { id: 'fairy_basic', name: '따뜻한 기본 알전구', emoji: '💡', price: 0, desc: '천장에 아늑하게 걸려있는 반짝 알전구 조명이에요!' },
      { id: 'heart_garland', name: '핑크 하트 가랜드 조명', emoji: '🩷', price: 95, desc: '사랑스러운 핑크 하트 전구가 반짝반짝 빛나는 가랜드!' },
      { id: 'rainbow_flags', name: '무지개 파티 깃발', emoji: '🎏', price: 130, desc: '매일매일이 생일 파티처럼 신나는 무지개 천장 깃발!' },
      { id: 'star_pendant', name: '반짝 별빛 드롭 조명', emoji: '⭐', price: 145, desc: '금빛 별 모양 조명이 방 안을 환하게 밝혀줘요!' },
      { id: 'cloud_moon_light', name: '구름 초승달 무드등', emoji: '🌙', price: 210, desc: '폭신한 구름과 노란 초승달이 천장에서 은은하게 빛나요!' },
      { id: 'golden_lanterns', name: '황금 요정 랜턴 조명', emoji: '🏮', price: 290, desc: '동화 속 궁전처럼 반짝이는 최고급 황금 요정 랜턴!' },
      { id: 'legend_aurora_chandelier', legendOnly: true, name: '전설의 오로라 샹들리에', emoji: '💎', price: 260, desc: '[레전드 키오스크 전용] 천장에서 무지개 보석 빛이 쏟아지는 궁극의 샹들리에!' }
    ],
    wallart: [
      { id: 'heart_clock', name: '기본 하트 액자 & 시계', emoji: '🖼️', price: 0, desc: '귀여운 하트 액자와 둥근 파스텔 벽시계 세트!' },
      { id: 'family_frame', name: '하롱이 가족 행복 액자', emoji: '👨‍👩‍👧', price: 90, desc: '엄마 아빠와 하롱이가 환하게 웃는 따뜻한 가족 액자!' },
      { id: 'cat_clock', name: '야옹 고양이 벽시계', emoji: '🐱', price: 135, desc: '꼬리가 흔들흔들 움직이는 귀여운 고양이 벽시계!' },
      { id: 'plush_shelf', name: '무지개 인형 벽선반', emoji: '🧸', price: 175, desc: '귀여운 미니 인형과 화분이 줄지어 놓인 예쁜 벽선반!' },
      { id: 'star_map', name: '반짝 야광 별자리 지도', emoji: '🌌', price: 220, desc: '밤하늘 반짝이는 별자리가 그려진 신비한 벽 지도!' },
      { id: 'royal_mirror', name: '황금 왕관 대형 벽거울', emoji: '🪞', price: 310, desc: '황금 왕관 장식이 반짝이는 우아한 공주님 벽거울!' },
      { id: 'legend_card_frame', legendOnly: true, name: '나의 레전드 카드 황금 액자', emoji: '🃏', price: 180, desc: '[레전드 키오스크 전용] 내 이름과 얼굴이 담긴 진짜 레전드 카드를 집 벽에 멋지게 전시!' }
    ]
  };

  const HOUSE_ROOMS = [
    {
      id: 'living',
      name: '침실·거실',
      emoji: '🛏️',
      price: 0,
      color: '#ec4899',
      desc: '폭신한 침대·포근한 라운지·내 옷장이 있는 하롱이의 아늑한 기본 방!',
      defaults: { wallpaper: 'cream', floor: 'wood', bed: 'simple_bed', window: 'basic_win', furniture: 'none', decor: 'none', light: 'fairy_basic', wallart: 'heart_clock' }
    },
    {
      id: 'kitchen',
      name: '햇살 주방',
      emoji: '🍳',
      price: 320,
      color: '#f59e0b',
      desc: '나만의 요리 주방 & 달콤 다이닝 테이블 방! 베이커리 카페처럼 꾸밀 수 있어요!',
      defaults: { wallpaper: 'mint_garden', floor: 'pastel_tile', bed: 'simple_bed', window: 'basic_win', furniture: 'berry_table', decor: 'flower_pot', light: 'heart_garland', wallart: 'cat_clock' }
    },
    {
      id: 'playroom',
      name: '별빛 놀이방',
      emoji: '🧸',
      price: 620,
      color: '#8b5cf6',
      desc: '보물 전시관·아지트 텐트·럭키 놀이대가 있는 신나는 비밀 아지트 방!',
      defaults: { wallpaper: 'sky_cloud', floor: 'cloud_rug', bed: 'cloud_bed', window: 'rainbow_win', furniture: 'game_tv', decor: 'teddy', light: 'rainbow_flags', wallart: 'plush_shelf' }
    },
    {
      id: 'garden',
      name: '하늘 정원',
      emoji: '🌸',
      price: 1000,
      color: '#10b981',
      desc: '소원 분수·나비 꽃밭·그네·야외 파티 테이블이 있는 꿈의 하늘 정원!',
      defaults: { wallpaper: 'sakura_palace', floor: 'flower_lawn', bed: 'swan_carriage_bed', window: 'rainbow_win', furniture: 'dessert_bar', decor: 'star_fountain', light: 'golden_lanterns', wallart: 'royal_mirror' }
    }
  ];

  const PETS = [
    { id: 'none', name: '반려 펫 쉬기', emoji: '🐾', price: 0, color: '#94a3b8', desc: '혼자 가볍게 산책할래요!', sound: '따뜻한 하루~' },
    { id: 'cotton_hamster', name: '솜사탕 햄스터 몽글이', emoji: '🐹', price: 210, color: '#f59e0b', desc: '볼이 빵빵! 해바라기씨를 꼭 안고 종종 따라오는 귀여운 아기 햄스터!', sound: '찍찍! 해바라기씨 같이 먹자! 🐹💛' },
    { id: 'cloud_pup', name: '구름 강아지 몽이', emoji: '☁️', price: 260, color: '#38bdf8', desc: '폭신한 솜사탕 털! 하롱이 뒤를 쪼르르 따라다니는 애교쟁이 강아지!', sound: '멍멍! 하롱이 최고! 🐾' },
    { id: 'mint_penguin', name: '눈꽃 아기펭귄 포롱이', emoji: '🐧', price: 310, color: '#0ea5e9', desc: '뒤뚱뒤뚱 날개를 흔들며 산책하는 동글동글 귀여운 아기 펭귄!', sound: '뒤뚱뒤뚱! 같이 걸어서 신나! 🐧❄️' },
    { id: 'cheese_cat', name: '치즈 고양이 치즈', emoji: '🐱', price: 350, color: '#f59e0b', desc: '골골송을 부르며 집안과 마을을 함께 산책하는 노랑 아기 고양이!', sound: '야옹~ 골골골 ♡' },
    { id: 'peach_fox', name: '복숭아 아기여우 콩콩이', emoji: '🦊', price: 400, color: '#fb923c', desc: '커다란 쫑긋 귀와 폭신한 꼬리가 사랑스러운 복숭아빛 아기 여우!', sound: '콩콩! 복숭아처럼 상큼한 하루~ 🦊🍑' },
    { id: 'berry_bunny', name: '딸기 토끼 뽀삐', emoji: '🐰', price: 440, color: '#fb7185', desc: '깡총깡총 리본을 흔들며 따라오는 사랑스러운 핑크 토끼 친구!', sound: '깡총! 같이 놀자! 🍓' },
    { id: 'bamboo_panda', name: '대나무 아기판다 판판이', emoji: '🐼', price: 490, color: '#22c55e', desc: '대나무 잎을 들고 데굴데굴 귀엽게 따라오는 동그란 아기 판다!', sound: '데굴데굴~ 하롱이 옆이 제일 좋아! 🐼🎋' },
    { id: 'crown_duck', name: '왕관 아기오리 삐약이', emoji: '🐥', price: 560, color: '#eab308', desc: '반짝 미니 왕관을 쓰고 뒤뚱뒤뚱 따라오는 귀여운 황금 오리!', sound: '삐약삐약! 반짝반짝! 👑' },
    { id: 'star_alpaca', name: '별빛 알파카 보슬이', emoji: '🦙', price: 640, color: '#a855f7', desc: '보슬보슬 파스텔 구름 털이 반짝이는 포근한 아기 알파카!', sound: '보슬보슬~ 폭신한 구름 같지? 🦙✨' },
    { id: 'star_dragon', name: '별빛 유니콘용 아리', emoji: '🐉', price: 780, color: '#a855f7', desc: '무지개 별가루를 흩날리며 둥실 날아다니는 전설의 미니 펫 친구!', sound: '크앙♡ 별빛 마법! ✨' },
    { id: 'legend_pegasus', legendOnly: true, name: '황금 페가수스 루미', emoji: '🦄', price: 380, color: '#f59e0b', desc: '[레전드 키오스크 전용] 황금 날개를 펄럭이며 무지개 가루를 뿌리는 전설의 페가수스!', sound: '히잉~ 레전드 하롱이님 최고! 🦄✨' }
  ];

  // Ultra-simple 1-slot Pet Dress-Up Accessories (wearable on ANY adopted pet!)
  const PET_ACCESSORIES = [
    { id: 'none', name: '꾸미기 없음 (기본)', emoji: '✨', price: 0, desc: '꾸미지 않은 자연 그대로의 귀여운 펫 모습!' },
    { id: 'pink_ribbon', name: '핑크 왕리본', emoji: '🎀', price: 45, desc: '펫 머리 위에 톡! 사랑스러운 핑크 왕리본!' },
    { id: 'bell_scarf', name: '딸랑 방울 목도리', emoji: '🧣', price: 55, desc: '포근한 빨간 목도리에 반짝 황금 방울이 딸랑!' },
    { id: 'flower_wreath', name: '봄꽃 화관', emoji: '🌸', price: 65, desc: '알록달록 봄꽃이 피어난 화사한 미니 화관!' },
    { id: 'strawberry_hat', name: '딸기 베레모', emoji: '🍓', price: 75, desc: '폭신폭신 빨간 딸기 모양의 귀여운 아기 모자!' },
    { id: 'star_sunglasses', name: '별빛 선글라스', emoji: '🕶️', price: 85, desc: '노란 별 모양 선글라스로 단숨에 멋쟁이 펫!' },
    { id: 'mini_crown', name: '반짝 황금 왕관', emoji: '👑', price: 100, desc: '보석이 반짝이는 귀여운 미니 왕자·공주 왕관!' },
    { id: 'angel_wings', name: '꼬마 천사 날개', emoji: '🪽', price: 120, desc: '하롱이처럼 파닥파닥! 펫 등 뒤에 달리는 하얀 천사 날개!' }
  ];

  const DESIGNER_TIPS = [
    {
      id: 'princess',
      emoji: '🌸',
      shortName: '딸기 공주방',
      title: '🌸 딸기 공주방',
      accent: '#ec4899',
      bg: '#fdf2f8',
      line: '핑크 리본 공주방 어때요? 완전 찰떡!! 💖',
      cheerLine: '와아!! 반짝 공주방 완성!! 너무 예뻐요!! 👑💖',
      themeHouse: { wallpaper: 'pink_ribbon', floor: 'pink_carpet', bed: 'princess_bed', window: 'heart_win', furniture: 'pink_vanity', decor: 'teddy', light: 'heart_garland', wallart: 'royal_mirror' }
    },
    {
      id: 'cloud',
      emoji: '☁️',
      shortName: '구름 나라',
      title: '☁️ 폭신 구름 나라',
      accent: '#0284c7',
      bg: '#f0f9ff',
      line: '둥실둥실 구름 위에서 꿀잠 자볼까요? ☁️✨',
      cheerLine: '구름 나라 완성!! 포근포근 최고예요!! ☁️🌈',
      themeHouse: { wallpaper: 'sky_cloud', floor: 'cloud_rug', bed: 'cloud_bed', window: 'rainbow_win', furniture: 'cozy_beanbag', decor: 'balloons', light: 'cloud_moon_light', wallart: 'plush_shelf' }
    },
    {
      id: 'space',
      emoji: '🌌',
      shortName: '우주 아지트',
      title: '🌌 반짝 우주방',
      accent: '#7c3aed',
      bg: '#f5f3ff',
      line: '반짝반짝 별빛 우주 아지트 출발!! 🚀🌟',
      cheerLine: '우주 아지트 완성!! 별들이 쏟아져요!! 🌌✨',
      themeHouse: { wallpaper: 'star_galaxy', floor: 'star_marble', bed: 'cloud_bed', window: 'moon_lamp', furniture: 'game_tv', decor: 'trophy_shelf', light: 'star_pendant', wallart: 'star_map' }
    },
    {
      id: 'cat',
      emoji: '🐱',
      shortName: '고양이 방',
      title: '🐱 포근 고양이방',
      accent: '#d97706',
      bg: '#fffbeb',
      line: '야옹~ 아기 고양이랑 노는 포근한 방!! 🐾💛',
      cheerLine: '야옹!! 귀여운 고양이 방 완성!! 🐱💛',
      themeHouse: { wallpaper: 'mint_garden', floor: 'pastel_tile', bed: 'cat_sofa_bed', window: 'basic_win', furniture: 'mini_bookshelf', decor: 'cat_tower', light: 'rainbow_flags', wallart: 'cat_clock' }
    },
    {
      id: 'royal',
      emoji: '👑',
      shortName: '황금 궁전',
      title: '👑 황금 궁전방',
      accent: '#b45309',
      bg: '#fefce8',
      line: '눈부신 황금 샹들리에 궁전 어때요? 👑✨',
      cheerLine: '우와아!! 전설의 황금 궁전 완성!! 👑🎉',
      themeHouse: { wallpaper: 'royal_gold', floor: 'star_marble', bed: 'berry_bed', window: 'chandelier', furniture: 'aroma_table', decor: 'music_box', light: 'golden_lanterns', wallart: 'royal_mirror' }
    },
    {
      id: 'sakura',
      emoji: '🌷',
      shortName: '벚꽃 정원',
      title: '🌷 향긋 벚꽃방',
      accent: '#16a34a',
      bg: '#f0fdf4',
      line: '꽃향기 솔솔~ 봄날 벚꽃 정원 방이에요! 🌷🌿',
      cheerLine: '봄꽃 가득!! 향기로운 벚꽃방 완성!! 🌸✨',
      themeHouse: { wallpaper: 'sakura_palace', floor: 'flower_lawn', bed: 'swan_carriage_bed', window: 'rainbow_win', furniture: 'dessert_bar', decor: 'lemon_tree', light: 'heart_garland', wallart: 'family_frame' }
    }
  ];

  const INGREDIENTS = [
    { id: 'berry', name: '반짝 딸기', emoji: '🍓', color: '#fb7185' },
    { id: 'milk', name: '구름 우유', emoji: '🥛', color: '#bae6fd' },
    { id: 'honey', name: '황금 꿀', emoji: '🍯', color: '#facc15' },
    { id: 'peach_jam', name: '신비 복숭아 잼', emoji: '🍑', color: '#fda4af' },
    { id: 'star_sugar', name: '별빛 설탕', emoji: '⭐', color: '#fde047' },
    { id: 'choco', name: '달콤 초코', emoji: '🍫', color: '#92400e' },
    { id: 'legend_stardust', legendOnly: true, name: '전설의 별빛 가루', emoji: '✨', color: '#facc15' }
  ];

  const RECIPES = [
    {
      id: 'strawberry_cake',
      name: '딸기 생크림 케이크',
      emoji: '🍰',
      needs: { berry: 1, milk: 1 },
      heal: 8,
      bonusMoney: 8,
      desc: '폭신한 생크림에 반짝 딸기를 얹은 달콤한 케이크! (에너지 +8, 🪙 +8개)',
      eatLine: '냠냠! 생크림이 입안에서 사르르 녹아! 🍰♡'
    },
    {
      id: 'peach_pancake',
      name: '신비 복숭아 팬케이크',
      emoji: '🥞',
      needs: { peach_jam: 1, honey: 1 },
      heal: 10,
      bonusMoney: 12,
      desc: '향긋한 복숭아 잼과 황금 꿀이 듬뿍 올라간 팬케이크! (에너지 +10, 🪙 +12개)',
      eatLine: '와아~ 달콤한 꿀이랑 복숭아가 최고야! 🥞★'
    },
    {
      id: 'star_pudding',
      name: '별빛 구름 푸딩',
      emoji: '🍮',
      needs: { milk: 1, star_sugar: 1 },
      heal: 10,
      bonusMoney: 15,
      desc: '탱글탱글 흔들릴 때마다 별가루가 반짝이는 구름 푸딩! (에너지 +10, 🪙 +15개)',
      eatLine: '탱글탱글! 별빛처럼 반짝이는 맛이야! 🍮✨'
    },
    {
      id: 'choco_donut',
      name: '반짝 초코 도넛',
      emoji: '🍩',
      needs: { choco: 1, star_sugar: 1 },
      heal: 12,
      bonusMoney: 18,
      desc: '진한 달콤 초코에 별빛 스프링클이 솔솔 뿌려진 도넛! (에너지 +12, 🪙 +18개)',
      eatLine: '바삭 달콤! 초코 도넛 너무 맛있어!! 🍩♡'
    },
    {
      id: 'honey_parfait',
      name: '딸기 황금 꿀 파르페',
      emoji: '🍨',
      needs: { berry: 1, honey: 1 },
      heal: 14,
      bonusMoney: 20,
      desc: '아이스크림과 반짝 딸기, 황금 꿀이 층층이 쌓인 파르페! (에너지 +14, 🪙 +20개)',
      eatLine: '시원하고 달콤해! 기분이 하늘로 날아갈 것 같아! 🍨✨'
    },
    {
      id: 'royal_feast',
      name: '하롱이의 무지개 스페셜 케이크',
      emoji: '🎂',
      needs: { peach_jam: 1, choco: 1, star_sugar: 1 },
      heal: 999,
      bonusMoney: 35,
      desc: '전설의 재료로 만드는 최고급 3단 무지개 케이크! (에너지 풀 회복 + 🪙 35개!)',
      eatLine: '우와아!! 세상에서 제일 맛있는 스페셜 케이크야!! 🎂👑'
    },
    {
      id: 'legend_rainbow_cake',
      legendOnly: true,
      price: 160,
      name: '전설의 무지개 왕관 케이크',
      emoji: '🎂',
      needs: { legend_stardust: 1, berry: 1, star_sugar: 1 },
      heal: 999,
      bonusMoney: 55,
      desc: '[레전드 키오스크 전용] 전설의 별빛 가루로 굽는 궁극의 4단 무지개 왕관 케이크! (풀 회복 + 🪙 55개!)',
      eatLine: '우와아아!! 입안에서 무지개 별이 터지는 전설의 맛이야!! 🎂👑✨'
    }
  ];

  /* =====================================================================
   * LEGEND CARD KIOSK EXCLUSIVE CATALOGS (Shop & Interior VIP Terminals!)
   * ===================================================================== */
  const LEGEND_SHOP_ITEMS = [
    { id: 'legend_emperor_robe', kind: 'outfit', itemId: 'legend_emperor_robe', name: '무지개 레전드 망토', emoji: '👑', price: 280, desc: '[레전드 키오스크 전용] 찬란한 무지개 별빛이 흐르는 전설의 영웅 망토!' },
    { id: 'legend_phoenix_wings', kind: 'wings', itemId: 'legend_phoenix_wings', name: '무지개 불사조 날개', emoji: '🔥', price: 260, desc: '[레전드 키오스크 전용] 황금빛과 무지개 불꽃이 춤추는 전설의 불사조 날개!' },
    { id: 'legend_crown', kind: 'accessory', itemId: 'legend_crown', name: '전설의 다이아 왕관', emoji: '👑', price: 220, desc: '[레전드 키오스크 전용] 무지개 다이아가 반짝이는 전설의 영웅 전용 왕관!' },
    { id: 'legend_pegasus', kind: 'pet', itemId: 'legend_pegasus', name: '황금 페가수스 루미', emoji: '🦄', price: 380, desc: '[레전드 키오스크 전용] 황금 날개를 펄럭이며 무지개 가루를 뿌리는 전설의 페가수스!' },
    { id: 'legend_rainbow_cake', kind: 'recipe', itemId: 'legend_rainbow_cake', name: '전설의 왕관 케이크 레시피', emoji: '🎂', price: 160, desc: '[레전드 키오스크 전용] 집 주방에서 궁극의 4단 무지개 왕관 케이크를 굽는 비밀 레시피!' },
    { id: 'legend_stardust_pack', kind: 'ingredient_pack', ingredientId: 'legend_stardust', qty: 3, name: '전설의 별빛 가루 ×3', emoji: '✨', price: 45, desc: '[레전드 키오스크 전용] 무지개 왕관 케이크를 구울 때 쓰는 반짝 별빛 가루 3개 묶음!' }
  ];

  const LEGEND_INTERIOR_ITEMS = [
    { catId: 'wallpaper', ownedKey: 'ownedWallpapers', itemId: 'legend_palace_wall' },
    { catId: 'bed', ownedKey: 'ownedBeds', itemId: 'legend_star_bed' },
    { catId: 'furniture', ownedKey: 'ownedFurniture', itemId: 'legend_arcade_throne' },
    { catId: 'light', ownedKey: 'ownedLights', itemId: 'legend_aurora_chandelier' },
    { catId: 'wallart', ownedKey: 'ownedWallarts', itemId: 'legend_card_frame' }
  ];

  const WORLDS = [
    { id: 1, key: 'cave', name: '신비의 동굴', emoji: '⛰️', vehicleName: '걸어서 탐험', vehicleEmoji: '🚶', color: '#818cf8' },
    { id: 2, key: 'mountain', name: '푸른 산악 길', emoji: '🏔️', vehicleName: '하롱이 자동차', vehicleEmoji: '🚗', color: '#4ade80' },
    { id: 3, key: 'ice', name: '얼음 왕국', emoji: '❄️', vehicleName: '눈꽃 썰매', vehicleEmoji: '🛷', color: '#38bdf8' },
    { id: 4, key: 'ocean', name: '반짝 바다', emoji: '🌊', vehicleName: '모험 배', vehicleEmoji: '⛵', color: '#0ea5e9' }
  ];

  const STAGES = [
    {
      index: 0, id: '1-1', world: 1, theme: 'cave', mode: 'walk', subTheme: 'crystal',
      name: '1-1 반짝 수정 동굴', desc: '점프해서 별을 모아 봐!',
      clearBonus: 25, length: 6200, speed: 0, difficulty: 1, swarmAt: -1, guaranteeBook: false, mapX: 135, mapY: 445
    },
    {
      index: 1, id: '1-2', world: 1, theme: 'cave', mode: 'walk', subTheme: 'deep',
      name: '1-2 깊은 으앙 동굴', desc: '박쥐와 떨어지는 돌을 피해 봐!',
      clearBonus: 35, length: 8400, speed: 0, difficulty: 2, swarmAt: 0.62, guaranteeBook: true, mapX: 255, mapY: 345
    },
    {
      index: 2, id: '2-1', world: 2, theme: 'mountain', mode: 'car', subTheme: 'sunny',
      name: '2-1 햇살 산길 점프 레이싱', desc: '점프대에서 한 바퀴 돌아 봐!',
      clearBonus: 40, length: 12200, speed: 425, difficulty: 2, swarmAt: 0.62, guaranteeBook: true, mapX: 395, mapY: 430
    },
    {
      index: 3, id: '2-2', world: 2, theme: 'mountain', mode: 'car', subTheme: 'sunset',
      name: '2-2 구름 고개 스턴트 대격돌', desc: '공중에서 한 번 더 눌러 봐!',
      clearBonus: 50, length: 16200, speed: 475, difficulty: 3, swarmAt: 0.50, guaranteeBook: true, mapX: 525, mapY: 315
    },
    {
      index: 4, id: '3-1', world: 3, theme: 'ice', mode: 'ski', subTheme: 'day',
      name: '3-1 눈꽃 하이 스피드 눈썰매', desc: '별을 따라 오로라를 그려 봐!',
      clearBonus: 55, length: 19200, speed: 505, difficulty: 3, swarmAt: 0.58, guaranteeBook: true, mapX: 670, mapY: 410
    },
    {
      index: 5, id: '3-2', world: 3, theme: 'ice', mode: 'ski', subTheme: 'aurora',
      name: '3-2 오로라 눈썰매 폭풍 질주', desc: '별 세 개로 눈꽃을 피워 봐!',
      clearBonus: 65, length: 25600, speed: 555, difficulty: 4, swarmAt: 0.50, guaranteeBook: true, mapX: 795, mapY: 295
    },
    {
      index: 6, id: '4-1', world: 4, theme: 'ocean', mode: 'boat', subTheme: 'day',
      name: '4-1 산호 바다 대항해 서바이벌', desc: '아기 고래를 엄마에게 데려다줘!',
      clearBonus: 70, length: 48, speed: 340, difficulty: 4, swarmAt: 0.55, guaranteeBook: true, mapX: 930, mapY: 420
    },
    {
      index: 7, id: '4-2', world: 4, theme: 'ocean', mode: 'boat', subTheme: 'sunset',
      name: '4-2 전설의 보물섬 최종 대격돌', desc: '거대한 크라켄을 물리쳐 봐!',
      clearBonus: 90, length: 62, speed: 360, difficulty: 5, swarmAt: 0.45, guaranteeBook: true, mapX: 1055, mapY: 325
    }
  ];

  function createDefaultAdventure() {
    return {
      highestUnlocked: 0,
      clearedStages: [],
      endingSeen: false,
      rainbowCards: 0,
      loopCount: 0,
      legendCard: false,
      legendObtainedAt: null
    };
  }

  function isWorldCleared(state, worldNum) {
    if (worldNum <= 0) return true;
    const adv = state && state.adventure;
    if (!adv) return false;
    // Once a player finishes a loop (or earns Legend Card), all world book tiers stay permanently unlocked!
    if ((adv.loopCount || 0) >= 1 || (adv.rainbowCards || 0) >= 1 || adv.legendCard || adv.endingSeen) return true;
    if (!Array.isArray(adv.clearedStages)) return false;
    return adv.clearedStages.includes(`${worldNum}-2`);
  }

  function completePlaythroughLoop(state) {
    if (!state) return { runNum: 1, newlyGotLegend: false, rainbowCards: 0, legendCard: false };
    if (!state.adventure) state.adventure = createDefaultAdventure();
    const adv = state.adventure;
    adv.endingSeen = true;
    adv.loopCount = (adv.loopCount || 0) + 1;

    let newlyGotLegend = false;
    let runNum = Math.min(3, (adv.rainbowCards || 0) + 1);

    if ((adv.rainbowCards || 0) < 3) {
      adv.rainbowCards = (adv.rainbowCards || 0) + 1;
      runNum = adv.rainbowCards;
      if (adv.rainbowCards >= 3) {
        if (!adv.legendCard) newlyGotLegend = true;
        adv.legendCard = true;
        adv.legendObtainedAt = adv.legendObtainedAt || Date.now();
        // True Ending complete -> unlock all 8 stages freely for anytime replay!
        adv.highestUnlocked = STAGES.length - 1;
        adv.clearedStages = STAGES.map((s) => s.id);
      } else {
        // Playthrough 1 or 2 complete -> reset ONLY stage progression back to 1-1 for next sequential loop!
        // All money, outfits, wings, accessories, books, pets, house rooms/furniture, recipes & gems stay 100% preserved!
        adv.highestUnlocked = 0;
        adv.clearedStages = [];
      }
    } else {
      runNum = 3;
      adv.legendCard = true;
      adv.highestUnlocked = STAGES.length - 1;
      adv.clearedStages = STAGES.map((s) => s.id);
    }

    return {
      runNum,
      newlyGotLegend,
      rainbowCards: adv.rainbowCards,
      legendCard: !!adv.legendCard,
      loopCount: adv.loopCount
    };
  }

  function markStageCleared(state, stageId, moment) {
    const st = STAGES.find((s) => s.id === stageId);
    if (!st) return;
    for (const key of ['stunt','aurora','reunion']) if (moment?.[key]) state.memories[key]=true;
    if (!state.adventure) state.adventure = createDefaultAdventure();
    if (!state.adventure.clearedStages.includes(stageId)) {
      state.adventure.clearedStages.push(stageId);
    }
    if (st.index + 1 > state.adventure.highestUnlocked && st.index + 1 < STAGES.length) {
      state.adventure.highestUnlocked = st.index + 1;
    }
    if (G.stageFailCounts && stageId) G.stageFailCounts[stageId] = 0;
    state.cavesCleared = (state.cavesCleared || 0) + 1;
  }

  /* =====================================================================
   * WORLD GATEKEEPERS, RIDDLES, PERMANENT GEMS & CRAFT RECIPES
   * ===================================================================== */
  const WORLD_GEMS = [
    {
      id: 'cave_crystal',
      world: 1,
      stageId: '1-2',
      name: '별빛 수정',
      emoji: '💎',
      color: '#a855f7',
      gatekeeperId: 'mole',
      desc: '동굴 수문장 두더지 모구가 준 영구 보물! 사라지지 않아서 레시피만 있으면 수정 아이템을 마음껏 만들 수 있어요!'
    },
    {
      id: 'mountain_amber',
      world: 2,
      stageId: '2-2',
      name: '황금 도토리 보석',
      emoji: '🌰',
      color: '#f59e0b',
      gatekeeperId: 'squirrel',
      desc: '산길 수문장 다람쥐 토리가 준 영구 보물! 사라지지 않아서 레시피만 있으면 숲속 아이템을 마음껏 만들 수 있어요!'
    },
    {
      id: 'ice_snowgem',
      world: 3,
      stageId: '3-2',
      name: '눈꽃 다이아',
      emoji: '❄️',
      color: '#38bdf8',
      gatekeeperId: 'penguin',
      desc: '얼음왕국 수문장 펭귄 핑핑이가 준 영구 보물! 사라지지 않아서 레시피만 있으면 얼음공주 아이템을 만들 수 있어요!'
    },
    {
      id: 'ocean_pearl',
      world: 4,
      stageId: '4-2',
      name: '바다 진주',
      emoji: '🫧',
      color: '#f472b6',
      gatekeeperId: 'clam',
      desc: '울보 조개님이 눈물 흘리며 꺼내 준 영구 보물! 레시피만 있으면 진주 목걸이·귀걸이·인어 드레스를 만들 수 있어요!'
    }
  ];

  const GATEKEEPERS = {
    '1-2': {
      id: 'mole',
      world: 1,
      stageId: '1-2',
      name: '보석 두더지 모구',
      title: '1세계 동굴 수문장',
      gemId: 'cave_crystal',
      theme: 'cave',
      quizCount: 2,
      intro: '잠깐 멈춰! 난 동굴 수문장 보석 두더지 모구야! 내 수수께끼 2문제를 모두 맞춰야 산길로 나갈 수 있어!',
      giftLine: '우와!! 두 문제 다 맞추다니 정말 천재다! 약속대로 「💎 별빛 수정」을 줄게! 상점 공방에서 써 봐!',
      replayGiftLine: '이미 별빛 수정이 있네! 그래도 멋지게 다 맞췄으니까 동전 20개 줄게!',
      dalsuThanks: '고마워 모구야!! 이제 자동차 타고 산길 레이싱 출발해 볼게! 🚗✨',
      riddles: [
        {
          q: '파면 팔수록 점점 더 커지는 신기한 것은 무엇일까?',
          choices: ['구멍(동굴) 🕳️', '감자 🥔', '눈덩이 ⛄'],
          ans: 0,
          hint: '힌트: 흙을 자꾸 파내면 안쪽 빈 공간이 점점 커지지!'
        },
        {
          q: '앞으로 읽어도 똑같고, 거꾸로 읽어도 이름이 똑같은 빨간 채소(과일)는?',
          choices: ['토마토 🍅', '바나나 🍌', '딸기 🍓'],
          ans: 0,
          hint: '힌트: 세 글자 이름을 뒤에서부터 거꾸로 읽어 봐!'
        },
        {
          q: '낮에는 동굴 천장에 거꾸로 매달려 자고, 밤에 날아다니는 동물은?',
          choices: ['박쥐 🦇', '다람쥐 🐿️', '참새 🐦'],
          ans: 0,
          hint: '힌트: 어두운 동굴을 좋아하고 날개가 달린 동물이야!'
        },
        {
          q: '톡톡 튀길수록 신나게 통통! 높이 뛰어오르는 동그란 것은?',
          choices: ['농구공 🏀', '유리컵 🥛', '딱딱한 돌 🪨'],
          ans: 0,
          hint: '힌트: 운동장에서 손으로 톡톡 튕기며 노는 공이야!'
        },
        {
          q: '나를 꼭 따라다니는 까만 그림자! 그림자가 생기려면 꼭 필요한 것은?',
          choices: ['빛(햇빛·불빛) 💡', '시원한 바람 💨', '커다란 우산 ☂️'],
          ans: 0,
          hint: '힌트: 방 불을 완전히 끄면 그림자도 사라져 버려!'
        },
        {
          q: '눈도 없고 발도 없는데, 동굴 천장에서 똑똑똑 소리를 내며 떨어지는 것은?',
          choices: ['물방울 💧', '연필 ✏️', '털양말 🧦'],
          ans: 0,
          hint: '힌트: 비 온 뒤 동굴 바위 틈에서 또르르 떨어져!'
        },
        {
          q: '어두울수록 더 밝게 보이고, 해가 뜨면 숨어버리는 밤하늘의 반짝이는 친구는?',
          choices: ['밤하늘의 별 ⭐', '뭉게구름 ☁️', '무지개 🌈'],
          ans: 0,
          hint: '힌트: 깜깜한 밤에 하늘을 올려다보면 반짝반짝 빛나!'
        },
        {
          q: '아주 옛날 지구에 살았던 공룡 중, 몸집이 크고 날카로운 이빨을 가진 유명한 육식 공룡은?',
          choices: ['티라노사우루스 🦖', '아기 병아리 🐥', '귀여운 토끼 🐰'],
          ans: 0,
          hint: '힌트: "티라노~" 하고 부르는 아주 유명한 대장 공룡이야!'
        },
        {
          q: '비가 그치고 햇님이 반짝 나오면 하늘에 뜨는 알록달록 7가지 색깔 다리는?',
          choices: ['무지개 🌈', '구름 사다리 🪜', '별똥별 🌠'],
          ans: 0,
          hint: '힌트: 빨·주·노·초·파·남·보 일곱 빛깔로 하늘에 떠!'
        },
        {
          q: '겉은 초록색 줄무늬인데, 칼로 쓱 자르면 속은 새빨갛고 달콤한 여름 과일은?',
          choices: ['수박 🍉', '바나나 🍌', '레몬 🍋'],
          ans: 0,
          hint: '힌트: 까만 씨가 콕콕 박혀 있고 시원해서 여름에 먹어!'
        },
        {
          q: '배고픈 아기 애벌레가 번데기 속에서 쿨쿨 자고 나면 예쁜 무엇으로 변할까?',
          choices: ['팔랑팔랑 나비 🦋', '개구리 🐸', '다람쥐 🐿️'],
          ans: 0,
          hint: '힌트: 알록달록 예쁜 날개를 달고 꽃밭을 날아다녀!'
        },
        {
          q: '옥수수 알갱이를 뜨거운 냄비에 넣고 볶으면 "펑! 펑!" 하얗게 터져서 무엇이 될까?',
          choices: ['팝콘 🍿', '아이스크림 🍦', '김밥 🍙'],
          ans: 0,
          hint: '힌트: 영화관에서 바삭바삭 맛있게 먹는 하얀 간식이야!'
        },
        {
          q: '땅속에서 앞발로 흙을 쓱싹쓱싹 파고 다니며 동굴 집을 짓는 동물은?',
          choices: ['두더지 🦫', '기린 🦒', '독수리 🦅'],
          ans: 0,
          hint: '힌트: 바로 나! 보석 두더지 모구랑 똑같은 동물이야!'
        },
        {
          q: '동화 속 신데렐라가 무도회에서 급히 뛰어가다 계단에 두고 간 반짝이는 신발은?',
          choices: ['유리 구두 👠', '빨간 장화 🥾', '털 슬리퍼 🩴'],
          ans: 0,
          hint: '힌트: 투명하게 반짝반짝 빛나는 공주님 구두야!'
        },
        {
          q: '보름달이 둥글게 떴다가 며칠 지나면 바나나처럼 뾰족하게 변하는 달은?',
          choices: ['초승달 🌙', '태양 ☀️', '구름 ☁️'],
          ans: 0,
          hint: '힌트: 눈썹처럼 날씬하게 휘어진 예쁜 달 모양이야!'
        }
      ]
    },
    '2-2': {
      id: 'squirrel',
      world: 2,
      stageId: '2-2',
      name: '다람쥐 대장 토리',
      title: '2세계 산길 수문장',
      gemId: 'mountain_amber',
      theme: 'mountain',
      quizCount: 2,
      intro: '충성! 산길 관문 지킴이 다람쥐 대장 토리다! 내 수수께끼 2문제를 맞춰야 얼음왕국으로 통과할 수 있지!',
      giftLine: '대합격!! 충성!! 내 보물 「🌰 황금 도토리 보석」을 선물할게! 상점 공방에서 예쁜 아이템을 만들어 봐!',
      replayGiftLine: '이미 황금 도토리 보석을 가지고 있군! 보너스 동전 20개다!',
      dalsuThanks: '와아~ 고마워 토리 대장! 이제 눈썰매 타고 얼음왕국으로 갈게! 🛷✨',
      riddles: [
        {
          q: '세상에서 가장 빠른 새는 무엇일까? (재밌는 말장난!)',
          choices: ['눈 깜짝할 새 👀', '황금 독수리 🦅', '빠른 제비 🐦'],
          ans: 0,
          hint: '힌트: 아주 잠깐 사이에 지나가는 시간을 "○○○할 새"라고 하지!'
        },
        {
          q: '바나나가 기분이 좋아서 "킥킥!" 웃으면 무엇이 될까? (재밌는 말장난!)',
          choices: ['바나나킥! 🍌', '바나나우유 🥛', '바나나보트 🚤'],
          ans: 0,
          hint: '힌트: 웃음소리 "킥!"을 바나나 뒤에 붙여 봐!'
        },
        {
          q: '가을이 되면 초록 잎이 빨갛고 노랗게 예쁜 옷으로 갈아입는 숲속 친구는?',
          choices: ['단풍나무 🍁', '신호등 🚦', '바위 🪨'],
          ans: 0,
          hint: '힌트: 가을 산에 가면 잎사귀가 알록달록 물들어!'
        },
        {
          q: '다리도 없고 신발도 없는데, 높은 산에서 바다까지 졸졸졸 흘러가는 것은?',
          choices: ['시냇물(강물) 🏞️', '증기기관차 🚂', '달팽이 🐌'],
          ans: 0,
          hint: '힌트: 맑고 시원한 물이 계곡을 따라 아래로 흘러내려가!'
        },
        {
          q: '볼이 빵빵하게 도토리를 숨겨 다니고, 폭신한 꼬리가 큰 숲속 친구는?',
          choices: ['다람쥐 🐿️', '고슴도치 🦔', '개구리 🐸'],
          ans: 0,
          hint: '힌트: 나무 위를 쪼르르 타고 도토리를 아주 좋아해!'
        },
        {
          q: '빨간 불에는 멈추고, 초록 불에는 출발! 횡단보도에서 우리를 지켜주는 것은?',
          choices: ['신호등 🚦', '가로등 💡', '망원경 🔭'],
          ans: 0,
          hint: '힌트: 빨강·노랑·초록 세 가지 불이 번갈아 켜져!'
        },
        {
          q: '자동차가 비 오는 날 앞을 잘 보도록 유리창의 빗물을 쓱싹쓱싹 닦아주는 것은?',
          choices: ['와이퍼 🚘', '사이드미러 🪞', '빵빵 경적 📢'],
          ans: 0,
          hint: '힌트: 앞유리에서 좌우로 왔다 갔다 움직이는 막대기야!'
        },
        {
          q: '목이 아주아주 길어서 높은 나무 꼭대기의 나뭇잎도 냠냠 따 먹는 동물은?',
          choices: ['기린 🦒', '햄스터 🐹', '고양이 🐱'],
          ans: 0,
          hint: '힌트: 동물원에서 키가 제일 크고 노란 무늬가 있어!'
        },
        {
          q: '배에 폭신한 주머니가 있어서 아기를 쏙 넣고 깡총깡총 뛰어다니는 동물은?',
          choices: ['캥거루 🦘', '코끼리 🐘', '거북이 🐢'],
          ans: 0,
          hint: '힌트: 뒷다리가 아주 튼튼해서 멀리 점프하는 동물이야!'
        },
        {
          q: '긴 코를 호스처럼 써서 물을 "푸우~!" 뿜어 샤워도 하고 먹이도 집는 동물은?',
          choices: ['코끼리 🐘', '토끼 🐰', '강아지 🐶'],
          ans: 0,
          hint: '힌트: 귀도 아주 크고 몸집도 커다란 회색 동물이야!'
        },
        {
          q: '꽃에서 달콤한 꿀을 모아서 벌집에 차곡차곡 저장하는 부지런한 곤충은?',
          choices: ['꿀벌 🐝', '개미 🐜', '잠자리 🪰'],
          ans: 0,
          hint: '힌트: "윙윙~" 날아다니며 노란 줄무늬 옷을 입고 있어!'
        },
        {
          q: '주변 색깔에 맞춰서 초록색·갈색으로 몸 색깔을 짠! 바꾸는 숨바꼭질 대장 도마뱀은?',
          choices: ['카멜레온 🦎', '판다 🐼', '얼룩말 🦓'],
          ans: 0,
          hint: '힌트: 나뭇잎 위에 올라가면 초록색으로 감쪽같이 변해!'
        },
        {
          q: '꼬물꼬물 꼬리가 있던 올챙이가 쑥쑥 자라서 다리가 생기면 무엇이 될까?',
          choices: ['개굴개굴 개구리 🐸', '아기 오리 🦆', '병아리 🐥'],
          ans: 0,
          hint: '힌트: 비 오는 날 연못에서 "개굴개굴~" 노래를 불러!'
        },
        {
          q: '불이 났을 때 "삐용삐용~" 사이렌을 울리며 빨간 차를 타고 출동해 불을 끄는 차는?',
          choices: ['소방차 🚒', '아이스크림 트럭 🍦', '스쿨버스 🚌'],
          ans: 0,
          hint: '힌트: 긴 사다리와 물 호스가 달린 멋진 빨간 차야!'
        },
        {
          q: '귀가 쫑긋 길고 당근을 아삭아삭 좋아하며 깡총깡총 뛰는 귀여운 동물은?',
          choices: ['토끼 🐰', '사자 🦁', '악어 🐊'],
          ans: 0,
          hint: '힌트: 동글동글 하얀 꼬리를 흔들며 깡총 뛰어다녀!'
        }
      ]
    },
    '3-2': {
      id: 'penguin',
      world: 3,
      stageId: '3-2',
      name: '눈꽃 펭귄 핑핑',
      title: '3세계 얼음왕국 수문장',
      gemId: 'ice_snowgem',
      theme: 'ice',
      quizCount: 2,
      intro: '뒤뚱뒤뚱~ 안녕! 난 얼음왕국 수문장 펭귄 핑핑이야! 내 수수께끼 2문제를 모두 맞춰야 바다로 나갈 수 있어!',
      giftLine: '뒤뚱뒤뚱 만세!! 정답이야! 반짝이는 「❄️ 눈꽃 다이아」를 줄게! 상점 공방에서 얼음공주 아이템을 만들어 봐!',
      replayGiftLine: '눈꽃 다이아는 이미 있구나! 멋지게 맞췄으니까 반짝 동전 20개 줄게!',
      dalsuThanks: '고마워 핑핑아!! 이제 모험 배를 타고 바다로 출발할게! ⛵✨',
      riddles: [
        {
          q: '세상에서 가장 추운 바다는 어디일까? (재밌는 말장난!)',
          choices: ['썰렁해~ 🥶', '시원한 동해 🌊', '푸른 남해 🏖️'],
          ans: 0,
          hint: '힌트: 추운 농담을 들었을 때 "으으~ ○○해!"라고 하잖아!'
        },
        {
          q: '길 가던 아이스크림이 놀랐어! 왜일까?',
          choices: ['차가 와서! 🍦', '너무 달콤해서 🍬', '콘이 부서져서 🧇'],
          ans: 0,
          hint: '힌트: 아이스크림은 차갑지? "차가 와서"를 빠르게 읽어 봐!'
        },
        {
          q: '추운 겨울에 "호~" 하고 입김을 불면 왜 하얀 김이 보일까?',
          choices: ['숨이 식어 물방울이 돼서 🌫️', '솜사탕을 먹어서 🍭', '눈송이를 삼켜서 ❄️'],
          ans: 0,
          hint: '힌트: 뜨거운 국물 위에서 하얀 김이 나는 것과 비슷해!'
        },
        {
          q: '눈으로 지은 집 이글루! 안은 밖보다 어떨까?',
          choices: ['더 따뜻해! 🏠', '더 추워! 🧊', '눈보라가 쳐! 🌨️'],
          ans: 0,
          hint: '힌트: 얼음 벽이 매서운 바람을 튼튼하게 막아 줘!'
        },
        {
          q: '물컵에 얼음 조각을 퐁당! 넣으면 얼음은 어떻게 될까?',
          choices: ['동동 떠! 🧊', '가라앉아! ⬇️', '분홍색이 돼! 🩷'],
          ans: 0,
          hint: '힌트: 시원한 음료수 위에 얼음이 동동 떠 있잖아!'
        },
        {
          q: '겨울에 곰이나 개구리가 추위를 피해 굴속에서 쿨쿨 오래 자는 잠은?',
          choices: ['겨울잠 🐻', '낮잠 타임 😴', '봄소풍 🧺'],
          ans: 0,
          hint: '힌트: 추운 겨울 동안 푹 자고 따뜻한 봄에 깨어나!'
        },
        {
          q: '별 모양 눈꽃에는 가지가 몇 개일까?',
          choices: ['여섯 개 ❄️', '두 개 ⚪', '네 개 ⬜'],
          ans: 0,
          hint: '힌트: 눈꽃 그림(❄️)을 세어 보면 가지가 6개야!'
        },
        {
          q: '하늘에서 소리 없이 내려오지만, 따뜻한 손바닥 위에 올리면 금방 녹아 사라지는 것은?',
          choices: ['눈송이 ❄️', '하얀 깃털 🪶', '종이비행기 ✈️'],
          ans: 0,
          hint: '힌트: 따뜻한 손에 닿으면 바로 투명한 물방울이 돼!'
        },
        {
          q: '날개는 있지만 하늘을 날지 못하고, 대신 바닷속에서 슝슝 수영을 아주 잘하는 새는?',
          choices: ['펭귄 🐧', '참새 🐦', '비둘기 🕊️'],
          ans: 0,
          hint: '힌트: 바로 나! 빙판 위를 뒤뚱뒤뚱 걷는 얼음왕국 친구야!'
        },
        {
          q: '하얀 눈을 동글동글 굴려서 큰 공 위에 작은 공을 올리고 당근 코를 붙이면 완성되는 친구는?',
          choices: ['눈사람 ⛄', '허수아비 🌾', '모래성 🏰'],
          ans: 0,
          hint: '힌트: 겨울에 눈이 펑펑 오면 목도리도 둘러주고 만들지!'
        },
        {
          q: '산타 할아버지가 크리스마스 밤에 선물 보따리를 싣고 타는 썰매를 끄는 동물은?',
          choices: ['루돌프 사슴 🦌', '달팽이 🐌', '아기 고양이 🐱'],
          ans: 0,
          hint: '힌트: 반짝반짝 빨간 코가 아주 유명한 사슴 친구야!'
        },
        {
          q: '추운 북극 눈밭에 살며, 하얗고 두꺼운 털옷을 입고 수영도 잘하는 커다란 곰은?',
          choices: ['북극곰 🐻‍❄️', '아기 판다 🐼', '코알라 🐨'],
          ans: 0,
          hint: '힌트: 눈처럼 새하얀 털을 가진 북극의 대장 곰이야!'
        },
        {
          q: '추운 겨울에 손을 따뜻하게 감싸주는데, 엄지손가락만 따로 떨어져 있는 귀여운 장갑은?',
          choices: ['벙어리장갑 🧤', '양말 🧦', '모자 🧢'],
          ans: 0,
          hint: '힌트: 손가락 네 개가 폭신하게 모여 있어서 아주 따뜻해!'
        },
        {
          q: '눈 덮인 하얀 언덕에서 발에 길쭉한 판 두 개를 신고 슝~ 내려오는 신나는 겨울 스포츠는?',
          choices: ['스키 ⛷️', '수영 🏊', '줄넘기 🪢'],
          ans: 0,
          hint: '힌트: 양손에 막대를 하나씩 잡고 타요!'
        },
        {
          q: '지붕 끝에서 녹던 눈물이 추운 바람에 꽁꽁 얼어서 뾰족하게 매달린 얼음 막대는?',
          choices: ['고드름 🧊', '막대사탕 🍭', '연필 ✏️'],
          ans: 0,
          hint: '힌트: 겨울 아침 처마 밑에 뾰족뾰족 매달려 반짝거려!'
        }
      ]
    },
    '4-2': {
      id: 'clam',
      world: 4,
      stageId: '4-2',
      name: '울보 진주조개 뽀글이',
      title: '4세계 바다 수문장',
      gemId: 'ocean_pearl',
      theme: 'ocean',
      quizCount: 2,
      isWeepingClam: true,
      intro: '뽀글뽀글~ 난 바다 마지막 수문장 진주조개야! 내 진주가 탐나면 재미있는 수수께끼 2문제를 맞춰보시지!',
      giftLine: '으윽... 두 문제 다 맞추다니! 약속은 약속이니까 내 소중한 진주 여기 있어... 🫧',
      tearLine: '으아아앙~ 😭 나 이제 진주 없어어어!! 입속이 텅 비었어!! ㅠㅠ (그래도 예쁘게 써... 훌쩍!)',
      replayGiftLine: '어? 이미 내 진주 가져갔잖아! 그래도 잘 맞췄으니까 동전 20개 줄게~ 훌쩍!',
      dalsuThanks: '고마워 조개야~ 울지 마! 상점에서 진주 목걸이랑 귀걸이 만들어서 꼭 보여줄게! 🫧✨',
      riddles: [
        {
          q: '아빠 해마와 엄마 해마 중에서, 아기 해마를 배 주머니에 품고 낳는 건 누구일까?',
          choices: ['아빠 해마 🐴', '엄마 해마 💛', '삼촌 해마 🎩'],
          ans: 0,
          hint: '힌트: 바닷속 정말 신기한 동물! 엄마가 아니라 ○○ 해마가 배에 품어!'
        },
        {
          q: '문어는 다리가 8개지! 그럼 오징어의 다리는 모두 몇 개일까?',
          choices: ['10개 🦑', '8개 🐙', '6개 🐜'],
          ans: 0,
          hint: '힌트: 문어보다 긴 다리가 2개 더 있어서 열 개야!'
        },
        {
          q: '조개 속에 모래알이 들어가면, 조개가 반짝반짝 감싸서 만드는 예쁜 하얀 보석은?',
          choices: ['바다 진주 🫧', '루비 보석 ❤️', '황금 금괴 🥇'],
          ans: 0,
          hint: '힌트: 지금 내 입속에서 동글동글 반짝이고 있는 하얀 보석!'
        },
        {
          q: '물속에 살지만 숨을 쉬러 올라와 머리 위로 "푸우~!" 물기둥을 뿜는 바다의 거인은?',
          choices: ['고래 🐳', '해파리 🪼', '불가사리 ⭐'],
          ans: 0,
          hint: '힌트: 세상에서 가장 큰 바다 동물이야!'
        },
        {
          q: '소라게는 자기 몸이 쑥쑥 자라서 집이 좁아지면 어떻게 할까?',
          choices: ['큰 껍데기로 이사해! 🐚', '집을 버려! 🦀', '물고기를 타! 🐟'],
          ans: 0,
          hint: '힌트: 자기한테 딱 맞는 더 큰 소라 집을 찾아 쏙 옮겨 타!'
        },
        {
          q: '바닷물이 강물과 달리 짠맛이 나는 이유는 무엇 때문일까?',
          choices: ['소금이 녹아서! 🧂', '설탕이 많아서! 🍬', '간장을 쏟아서! 🐳'],
          ans: 0,
          hint: '힌트: 바닷물을 햇볕에 말리면 하얀 소금이 만들어져!'
        },
        {
          q: '앞으로 걷지 않고 집게발을 흔들며 "옆으로 총총!" 걸어가는 바닷가 친구는?',
          choices: ['꽃게 🦀', '돌고래 🐬', '거북이 🐢'],
          ans: 0,
          hint: '힌트: 갯벌에서 옆으로 쓱쓱 기어가는 빨간 친구야!'
        },
        {
          q: '바닷속에 별 모양처럼 팔이 5개로 뻗어 있는 반짝이는 바다 동물은?',
          choices: ['불가사리 ⭐', '상어 🦈', '물개 🦭'],
          ans: 0,
          hint: '힌트: 하늘의 별(⭐)이랑 똑같이 생긴 바다 친구야!'
        },
        {
          q: '위험한 적이 나타나면 까만 먹물을 "쉭!" 뿜고 도망가는 다리 8개 바다 친구는?',
          choices: ['문어 🐙', '고래 🐳', '해마 🐴'],
          ans: 0,
          hint: '힌트: 머리가 동글동글하고 빨판이 붙은 다리가 8개야!'
        },
        {
          q: '위험하면 몸에 물이나 공기를 가득 넣어서 풍선처럼 빵빵하게 부풀리는 물고기는?',
          choices: ['복어 🐡', '금붕어 🐠', '멸치 🐟'],
          ans: 0,
          hint: '힌트: 가시 달린 동그란 공처럼 뽈록 커지는 물고기야!'
        },
        {
          q: '등에 단단한 등껍질을 지고 다니며, 바닷속을 우아하게 헤엄치고 아주 오래 사는 동물은?',
          choices: ['바다거북 🐢', '개구리 🐸', '오리 🦆'],
          ans: 0,
          hint: '힌트: 육지에서는 느리지만 바닷속에서는 아주 잘 헤엄쳐!'
        },
        {
          q: '똑똑하고 장난꾸러기라서 파도 위로 점프하며 "끼익끼익~" 노래하는 바다 친구는?',
          choices: ['돌고래 🐬', '문어 🐙', '소라게 🐚'],
          ans: 0,
          hint: '힌트: 수족관에서 링 통과 점프도 잘하는 귀여운 고래 친구야!'
        },
        {
          q: '투명한 우산처럼 생겨서 바닷속을 하늘하늘 둥실둥실 떠다니는 신기한 동물은?',
          choices: ['해파리 🪼', '꽃게 🦀', '상어 🦈'],
          ans: 0,
          hint: '힌트: 젤리처럼 말랑말랑하고 긴 촉수가 하늘거려!'
        },
        {
          q: '깜깜한 밤바다에서 배가 길을 잃지 않도록 높은 탑 위에서 빙글빙글 빛을 비춰주는 것은?',
          choices: ['등대 🗼', '모래성 🏰', '파라솔 ⛱️'],
          ans: 0,
          hint: '힌트: 바닷가 언덕에 서서 밤마다 반짝반짝 불빛을 돌려줘!'
        },
        {
          q: '동화 속 바닷속 왕국에 살며, 다리 대신 반짝이는 물고기 꼬리를 가진 공주님은?',
          choices: ['인어공주 🧜‍♀️', '백설공주 🍎', '잠자는 공주 👑'],
          ans: 0,
          hint: '힌트: 바닷속에서 아름다운 목소리로 노래를 부르는 공주님이야!'
        }
      ]
    }
  };

  const CRAFT_RECIPES = [
    // World 1: 별빛 수정 (cave_crystal)
    { id: 'rec_crystal_tiara', gemId: 'cave_crystal', slot: 'accessories', itemId: 'craft_crystal_tiara', name: '별빛 수정 머리핀', emoji: '💎', desc: '별빛 수정으로 반짝이는 동굴 수정 머리핀을 만들어요!' },
    { id: 'rec_crystal_dress', gemId: 'cave_crystal', slot: 'outfits', itemId: 'craft_crystal_dress', name: '수정 요정 원피스', emoji: '🔮', desc: '별빛 수정으로 신비한 보랏빛 요정 원피스를 만들어요!' },
    { id: 'rec_crystal_wings', gemId: 'cave_crystal', slot: 'wings', itemId: 'craft_crystal_wings', name: '수정 프리즘 날개', emoji: '💎', desc: '별빛 수정으로 투명하게 빛나는 수정 프리즘 날개를 만들어요!' },
    // World 2: 황금 도토리 보석 (mountain_amber)
    { id: 'rec_acorn_beret', gemId: 'mountain_amber', slot: 'accessories', itemId: 'craft_acorn_beret', name: '황금 도토리 베레모', emoji: '🌰', desc: '황금 도토리 보석으로 귀여운 산골 베레모를 만들어요!' },
    { id: 'rec_forest_cape', gemId: 'mountain_amber', slot: 'outfits', itemId: 'craft_forest_cape', name: '숲속 다람쥐 망토', emoji: '🍂', desc: '황금 도토리 보석으로 포근한 숲속 다람쥐 망토를 만들어요!' },
    { id: 'rec_leaf_wings', gemId: 'mountain_amber', slot: 'wings', itemId: 'craft_leaf_wings', name: '황금 나뭇잎 날개', emoji: '🍃', desc: '황금 도토리 보석으로 반짝이는 황금 나뭇잎 날개를 만들어요!' },
    // World 3: 눈꽃 다이아 (ice_snowgem)
    { id: 'rec_snow_crown', gemId: 'ice_snowgem', slot: 'accessories', itemId: 'craft_snow_crown', name: '눈꽃 여왕 티아라', emoji: '❄️', desc: '눈꽃 다이아로 반짝이는 얼음 여왕 티아라를 만들어요!' },
    { id: 'rec_ice_princess', gemId: 'ice_snowgem', slot: 'outfits', itemId: 'craft_ice_princess', name: '얼음공주 눈꽃 드레스', emoji: '❄️', desc: '눈꽃 다이아로 우아한 얼음공주 눈꽃 드레스를 만들어요!' },
    { id: 'rec_frost_wings', gemId: 'ice_snowgem', slot: 'wings', itemId: 'craft_frost_wings', name: '서리 눈꽃 날개', emoji: '❄️', desc: '눈꽃 다이아로 반짝이는 서리 눈꽃 날개를 만들어요!' },
    // World 4: 바다 진주 (ocean_pearl)
    { id: 'rec_pearl_necklace', gemId: 'ocean_pearl', slot: 'accessories', itemId: 'craft_pearl_necklace', name: '진주 목걸이', emoji: '🫧', desc: '바다 진주로 목에 영롱하게 빛나는 진주 목걸이를 만들어요!' },
    { id: 'rec_pearl_earrings', gemId: 'ocean_pearl', slot: 'accessories', itemId: 'craft_pearl_earrings', name: '진주 귀걸이', emoji: '✨', desc: '바다 진주로 찰랑찰랑 예쁜 진주 귀걸이를 만들어요!' },
    { id: 'rec_mermaid_dress', gemId: 'ocean_pearl', slot: 'outfits', itemId: 'craft_mermaid_dress', name: '진주 인어공주 드레스', emoji: '🧜‍♀️', desc: '바다 진주로 반짝이는 바다빛 인어공주 드레스를 만들어요!' }
  ];

  function createDefaultCrafting() {
    return {
      ownedGems: [],
      unlockedRecipes: [],
      craftedItems: []
    };
  }

  function grantWorldGem(state, gemId) {
    if (!state.crafting) state.crafting = createDefaultCrafting();
    if (!WORLD_GEMS.some((g) => g.id === gemId)) return false;
    if (state.crafting.ownedGems.includes(gemId)) return false;
    state.crafting.ownedGems.push(gemId);
    return true;
  }

  function rollCraftRecipeBonus(state) {
    if (!state.crafting) state.crafting = createDefaultCrafting();
    const locked = CRAFT_RECIPES.filter((r) => !state.crafting.unlockedRecipes.includes(r.id));
    if (locked.length === 0) return null;
    // Prefer recipes matching gems already owned, then randomize across remaining!
    const forOwnedGems = locked.filter((r) => state.crafting.ownedGems.includes(r.gemId));
    const pool = forOwnedGems.length > 0 && Math.random() < 0.65 ? forOwnedGems : locked;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    state.crafting.unlockedRecipes.push(picked.id);
    return picked;
  }

  function getCraftItemMeta(recipe) {
    if (!recipe) return null;
    if (recipe.slot === 'outfits') return OUTFITS.find((o) => o.id === recipe.itemId);
    if (recipe.slot === 'wings') return WINGS.find((w) => w.id === recipe.itemId);
    return ACCESSORIES.find((a) => a.id === recipe.itemId);
  }

  function createDefaultKitchen() {
    return {
      unlockedRecipes: ['strawberry_cake'],
      ingredients: {
        berry: 1,
        milk: 1,
        honey: 0,
        peach_jam: 0,
        star_sugar: 0,
        choco: 0
      },
      dishesCooked: {}
    };
  }

  function rollCookingGachaBonus(state) {
    const k = state.kitchen || createDefaultKitchen();
    const normalIngs = INGREDIENTS.filter((x) => !x.legendOnly);
    // Pick 2 special cooking ingredients!
    const pickedIngs = [];
    for (let i = 0; i < 2; i++) {
      const ing = normalIngs[Math.floor(Math.random() * normalIngs.length)];
      k.ingredients[ing.id] = (k.ingredients[ing.id] || 0) + 1;
      pickedIngs.push(ing);
    }
    // Guarantee unlocking 1 new normal recipe if any remain locked!
    const locked = RECIPES.filter((r) => !r.legendOnly && !k.unlockedRecipes.includes(r.id));
    let newRecipe = null;
    if (locked.length > 0) {
      newRecipe = locked[0];
      k.unlockedRecipes.push(newRecipe.id);
    } else {
      // All recipes unlocked -> extra 3rd rare ingredient!
      const extraIng = normalIngs[Math.floor(Math.random() * normalIngs.length)];
      k.ingredients[extraIng.id] = (k.ingredients[extraIng.id] || 0) + 1;
      pickedIngs.push(extraIng);
    }
    state.kitchen = k;
    return { ingredients: pickedIngs, newRecipe };
  }

  const DIFFICULTIES = [
    {
      id: 'easy',
      name: '쉬움 (어린이 추천)',
      emoji: '🌱',
      color: '#16a34a',
      bg: '#dcfce7',
      desc: '괴물 피해 절반 · 속도 20% 천천히 · 무적 시간 길게 · 복숭아 회복 +2 보너스!',
      dmgScale: 0.5,
      speedScale: 0.80,
      enemySpdScale: 0.76,
      spawnIntervalScale: 1.38,
      invulnScale: 1.45,
      healBonus: 2,
      gapScale: 0.78,
      rewardScale: 1.0,
      oceanExpScale: 0.80
    },
    {
      id: 'normal',
      name: '보통 (기본)',
      emoji: '⭐',
      color: '#2563eb',
      bg: '#dbeafe',
      desc: '신나게 모험을 떠나요!',
      dmgScale: 1.0,
      speedScale: 1.0,
      enemySpdScale: 1.0,
      spawnIntervalScale: 1.0,
      invulnScale: 1.0,
      healBonus: 0,
      gapScale: 1.0,
      rewardScale: 1.0,
      oceanExpScale: 1.0
    },
    {
      id: 'hard',
      name: '도전 (고수용)',
      emoji: '🔥',
      color: '#dc2626',
      bg: '#fee2e2',
      desc: '괴물이 더 빠르고 많이 등장! 스테이지 클리어 보너스 돈 +30%!',
      dmgScale: 1.25,
      speedScale: 1.10,
      enemySpdScale: 1.16,
      spawnIntervalScale: 0.82,
      invulnScale: 0.88,
      healBonus: 0,
      gapScale: 1.08,
      rewardScale: 1.30,
      oceanExpScale: 1.0
    }
  ];

  function getDifficultyConfig(state) {
    const id = (state && state.difficulty) || 'normal';
    return DIFFICULTIES.find((d) => d.id === id) || DIFFICULTIES[1];
  }

  const HOUSE_RANKS = [
    { lv: 1, minScore: 0,    name: '포근 새싹집',         emoji: '🌱', reward: 0,   badgeColor: '#22c55e' },
    { lv: 2, minScore: 150,  name: '아기자기 다락방',     emoji: '🌼', reward: 25,  badgeColor: '#38bdf8' },
    { lv: 3, minScore: 320,  name: '반짝 햇살하우스',     emoji: '☀️', reward: 40,  badgeColor: '#f59e0b' },
    { lv: 4, minScore: 520,  name: '꿈꾸는 동화별장',     emoji: '🎀', reward: 60,  badgeColor: '#ec4899' },
    { lv: 5, minScore: 740,  name: '환상의 드림캐슬',     emoji: '🏰', reward: 90,  badgeColor: '#a855f7' },
    { lv: 6, minScore: 950,  name: '전설의 별빛 대저택',   emoji: '👑', reward: 130, badgeColor: '#eab308' },
    { lv: 7, minScore: 1280, name: '반짝 큰 저택',   emoji: '💎', reward: 170, badgeColor: '#0284c7' },
    { lv: 8, minScore: 1620, name: '무지개 로열 드림팰리스', emoji: '🌟', reward: 250, badgeColor: '#db2777' }
  ];

  function getRoomConfig(house, roomId) {
    const rid = roomId || (house && house.activeRoom) || 'living';
    const meta = HOUSE_ROOMS.find((r) => r.id === rid) || HOUSE_ROOMS[0];
    if (!house) return Object.assign({}, meta.defaults);
    if (house.rooms && house.rooms[rid]) {
      return Object.assign({}, meta.defaults, house.rooms[rid]);
    }
    if (rid === 'living') {
      return {
        wallpaper: house.wallpaper || 'cream',
        floor: house.floor || 'wood',
        bed: house.bed || 'simple_bed',
        window: house.window || 'basic_win',
        furniture: house.furniture || 'none',
        decor: house.decor || 'none',
        light: house.light || 'fairy_basic',
        wallart: house.wallart || 'heart_clock'
      };
    }
    return Object.assign({}, meta.defaults);
  }

  function setRoomSlot(house, roomId, catId, itemId) {
    if (!house) return;
    const rid = roomId || house.activeRoom || 'living';
    if (!house.rooms) house.rooms = {};
    if (!house.rooms[rid]) {
      house.rooms[rid] = getRoomConfig(house, rid);
    }
    house.rooms[rid][catId] = itemId;
    if (rid === 'living') {
      house[catId] = itemId;
    }
  }

  function getHouseReport(house, state) {
    if (!house) {
      return { score: 0, rank: HOUSE_RANKS[0], nextRank: HOUSE_RANKS[1], stars: 1, matchedSet: null, setBonus: 0, ownedCount: 0, totalCatalog: 46, unlockedRoomsCount: 1, ambiance: 'none' };
    }
    const cats = ['wallpaper', 'floor', 'bed', 'window', 'furniture', 'decor', 'light', 'wallart'];
    const ownedKeys = ['ownedWallpapers', 'ownedFloors', 'ownedBeds', 'ownedWindows', 'ownedFurniture', 'ownedDecor', 'ownedLights', 'ownedWallarts'];
    const unlockedRooms = Array.isArray(house.unlockedRooms) && house.unlockedRooms.length ? house.unlockedRooms : ['living'];

    let itemScore = 0;
    let equippedCustom = 0;
    const livingCfg = getRoomConfig(house, 'living');
    // Score all unlocked rooms! (Living 100%, extra rooms add cozy expansion + decor score!)
    unlockedRooms.forEach((rid, rIdx) => {
      const cfg = getRoomConfig(house, rid);
      const weight = rIdx === 0 ? 1.0 : 0.42;
      cats.forEach((cat) => {
        const list = INTERIOR_CATALOG[cat] || [];
        const item = list.find((it) => it.id === cfg[cat]);
        if (item && item.price > 0) {
          if (rIdx === 0) equippedCustom += 1;
          itemScore += Math.round((42 + Math.min(450, item.price) * 0.44) * weight);
        }
      });
    });

    // Multi-room expansion bonus (+160 pts per expanded extra room!)
    const roomBonus = Math.max(0, unlockedRooms.length - 1) * 160;

    // Collection pride bonus (+14 pts per owned non-default interior item!)
    let ownedCount = 0;
    let totalCatalog = 0;
    cats.forEach((cat, idx) => {
      const list = INTERIOR_CATALOG[cat] || [];
      totalCatalog += list.filter((it) => it.price > 0).length;
      const owned = Array.isArray(house[ownedKeys[idx]]) ? house[ownedKeys[idx]] : [];
      owned.forEach((id) => {
        const it = list.find((x) => x.id === id);
        if (it && it.price > 0) ownedCount += 1;
      });
    });
    const collectBonus = Math.min(360, ownedCount * 14);

    // Adopted Pet & Home Party cozy bonuses!
    const st = state || G.state;
    const ownedPetsCount = st && Array.isArray(st.ownedPets) ? st.ownedPets.filter((p) => p !== 'none').length : 0;
    const petBonus = ownedPetsCount * 75;
    const partyBonus = st ? Math.min(120, (st.partiesHosted || 0) * 30) : 0;

    // Check Designer Theme Set Combo matching across active room or living room!
    const activeCfg = getRoomConfig(house, house.activeRoom || 'living');
    let matchedSet = null;
    let bestMatches = 0;
    DESIGNER_TIPS.forEach((tip) => {
      let matches = 0;
      cats.forEach((cat) => {
        if (tip.themeHouse && livingCfg[cat] === tip.themeHouse[cat] && livingCfg[cat] !== 'none' && livingCfg[cat] !== 'cream' && livingCfg[cat] !== 'wood' && livingCfg[cat] !== 'simple_bed' && livingCfg[cat] !== 'basic_win') {
          matches += 1;
        }
      });
      if (matches >= 2 && matches > bestMatches) {
        bestMatches = matches;
        matchedSet = { title: tip.title, matches };
      }
    });
    const setBonus = bestMatches >= 4 ? 220 : bestMatches === 3 ? 130 : bestMatches === 2 ? 65 : 0;

    const score = Math.min(2000, itemScore + roomBonus + collectBonus + setBonus + petBonus + partyBonus);
    let rank = HOUSE_RANKS[0];
    for (const r of HOUSE_RANKS) {
      if (score >= r.minScore) rank = r;
    }
    const nextRank = HOUSE_RANKS.find((r) => r.lv === rank.lv + 1) || null;
    const stars = Math.min(5, Math.max(1, Math.ceil(rank.lv * 0.75)));

    // Special room ambiance particles based on active room!
    let ambiance = 'none';
    if (activeCfg.wallpaper === 'star_galaxy' || activeCfg.wallpaper === 'aurora_dream' || activeCfg.wallpaper === 'legend_palace_wall' || activeCfg.window === 'moon_lamp' || activeCfg.window === 'aurora_dome_win') ambiance = 'stars';
    else if (activeCfg.wallpaper === 'pink_ribbon' || activeCfg.wallpaper === 'royal_gold' || activeCfg.wallpaper === 'sakura_palace' || activeCfg.bed === 'princess_bed' || activeCfg.bed === 'legend_star_bed') ambiance = 'petals';
    else if (activeCfg.wallpaper === 'mint_garden' || activeCfg.floor === 'flower_lawn' || activeCfg.decor === 'flower_pot') ambiance = 'blossoms';
    else if (rank.lv >= 3) ambiance = 'sparkles';

    return { score, rank, nextRank, stars, matchedSet, setBonus, equippedCustom, ownedCount, totalCatalog, unlockedRoomsCount: unlockedRooms.length, ambiance };
  }

  function rollGoldShopGacha(state) {
    if (!state) return null;
    // Exciting 140-coin Luxury Shop Capsule: structured visual cards for full-screen reveal!
    const lockedCraft = CRAFT_RECIPES.filter((r) => !(state.crafting && state.crafting.unlockedRecipes.includes(r.id)));
    const lockedCook = RECIPES.filter((r) => !r.legendOnly && !(state.kitchen && state.kitchen.unlockedRecipes.includes(r.id)));
    const unownedDressups = [
      ...OUTFITS.filter((o) => !o.craftOnly && !o.legendOnly && o.price > 0 && o.price <= 180 && !state.ownedOutfits.includes(o.id)).map((item) => ({ slot: 'outfits', item })),
      ...WINGS.filter((w) => !w.craftOnly && !w.legendOnly && w.price > 0 && w.price <= 180 && !state.ownedWings.includes(w.id)).map((item) => ({ slot: 'wings', item })),
      ...ACCESSORIES.filter((a) => !a.craftOnly && !a.legendOnly && a.price > 0 && a.price <= 180 && !state.ownedAccessories.includes(a.id)).map((item) => ({ slot: 'accessories', item }))
    ];
    const roll = Math.random();

    // 1. Surprise Dress-Up Jackpot (auto-owned & immediately worn by Harong!)
    if (unownedDressups.length > 0 && roll < 0.24) {
      const pick = unownedDressups[Math.floor(Math.random() * unownedDressups.length)];
      if (pick.slot === 'outfits') { state.ownedOutfits.push(pick.item.id); state.outfit = pick.item.id; }
      else if (pick.slot === 'wings') { state.ownedWings.push(pick.item.id); state.wings = pick.item.id; }
      else { state.ownedAccessories.push(pick.item.id); state.accessory = pick.item.id; }
      const slotLabel = pick.slot === 'outfits' ? '새 옷 바로 착용!' : pick.slot === 'wings' ? '새 날개 바로 착용!' : '새 악세사리 착용!';
      return {
        kind: 'dressup',
        grade: '👑 초특급 대박!!',
        emoji: pick.item.emoji,
        title: pick.item.name,
        desc: `짜잔! '${pick.item.name}'을 뽑아서 하롱이가 바로 착용했어요!`,
        cards: [{
          emoji: pick.item.emoji,
          big: slotLabel,
          sub: pick.item.name,
          tag: '✨ 바로 입었어요!',
          bg: '#fdf2f8', border: '#ec4899', titleCol: '#be185d', tagBg: '#fce7f3', tagCol: '#9d174d'
        }]
      };
    }

    // 2. Treasure Workshop Craft Recipe
    if (lockedCraft.length > 0 && roll < 0.56) {
      const picked = lockedCraft[Math.floor(Math.random() * lockedCraft.length)];
      if (!state.crafting) state.crafting = createDefaultCrafting();
      state.crafting.unlockedRecipes.push(picked.id);
      const gem = WORLD_GEMS.find((g) => g.id === picked.gemId);
      return {
        kind: 'craft_recipe',
        grade: '👑 초특급 대박!!',
        emoji: picked.emoji,
        title: picked.name,
        desc: '상점 [🔨 보물공방]에서 무료로 만들 수 있는 희귀 레시피를 뽑았어요!',
        jumpTab: 'craft',
        jumpLabel: '🔨 보물공방 보기',
        cards: [{
          emoji: picked.emoji,
          big: '공방 레시피!',
          sub: picked.name,
          tag: gem ? `${gem.emoji} 무료 제작!` : '🔨 보물공방!',
          bg: '#f0f9ff', border: '#0284c7', titleCol: '#0369a1', tagBg: '#e0f2fe', tagCol: '#075985'
        }]
      };
    }

    // 3. Golden Cooking Recipe
    if (lockedCook.length > 0 && roll < 0.74) {
      const picked = lockedCook[0];
      if (!state.kitchen) state.kitchen = createDefaultKitchen();
      state.kitchen.unlockedRecipes.push(picked.id);
      return {
        kind: 'cook_recipe',
        grade: '🌟 대박 당첨!!',
        emoji: picked.emoji,
        title: picked.name,
        desc: '하롱이 집 주방에서 바로 만들 수 있는 새 요리 레시피를 뽑았어요!',
        jumpScene: 'cooking',
        jumpLabel: '🍳 요리하러 가기',
        cards: [{
          emoji: picked.emoji,
          big: '새 요리 레시피!',
          sub: picked.name,
          tag: '🍳 집 주방으로!',
          bg: '#fff1f2', border: '#fb7185', titleCol: '#be185d', tagBg: '#ffe4e6', tagCol: '#9f1239'
        }]
      };
    }

    // 4. Gourmet Ingredient Basket x3 (3 big visual ingredient cards!)
    if (roll < 0.87) {
      if (!state.kitchen) state.kitchen = createDefaultKitchen();
      const normalIngs = INGREDIENTS.filter((x) => !x.legendOnly);
      const got = [];
      const cards = [];
      for (let i = 0; i < 3; i++) {
        const ing = normalIngs[Math.floor(Math.random() * normalIngs.length)];
        state.kitchen.ingredients[ing.id] = (state.kitchen.ingredients[ing.id] || 0) + 1;
        got.push(`${ing.emoji}${ing.name}`);
        cards.push({
          emoji: ing.emoji,
          big: '+1개 획득!',
          sub: ing.name,
          tag: '🍳 요리 재료',
          bg: '#fff7ed', border: '#fb923c', titleCol: '#c2410c', tagBg: '#ffedd5', tagCol: '#9a3412'
        });
      }
      return {
        kind: 'ingredients',
        grade: '🎉 럭키 획득!!',
        emoji: '🧺',
        title: '요리 재료 바구니 ×3!',
        desc: `${got.join(' · ')} 획득! 주방에서 맛있는 요리를 만들어요!`,
        jumpScene: 'cooking',
        jumpLabel: '🍳 주방으로 가기',
        cards
      };
    }

    // 5. Super Explorer Gear Pack (3 big visual gear cards!)
    state.medkits = (state.medkits || 0) + 2;
    state.starAmmo = (state.starAmmo || 0) + 10;
    state.arrows = (state.arrows || 0) + 10;
    state.energy = state.maxEnergy;
    return {
      kind: 'gear_pack',
      grade: '🌟 대박 보급!!',
      emoji: '🎁',
      title: '슈퍼 탐험가 보급 팩!!',
      desc: '별빛 물총 +10발 · 하트 화살 +10발 · 구급상자 +2개 · 체력 풀 회복!!',
      jumpScene: 'worldmap',
      jumpLabel: '🗺️ 모험 떠나기',
      cards: [
        { emoji: '🔫', big: '물총 +10발', sub: '별빛 물총', tag: '✨ 팡팡 발사!', bg: '#f0f9ff', border: '#38bdf8', titleCol: '#0369a1', tagBg: '#e0f2fe', tagCol: '#075985' },
        { emoji: '🏹', big: '화살 +10발', sub: '하트 화살', tag: '💖 모험 준비!', bg: '#fdf2f8', border: '#f472b6', titleCol: '#be185d', tagBg: '#fce7f3', tagCol: '#9d174d' },
        { emoji: '🧰', big: '구급 +2개', sub: '체력 100% 회복', tag: '💚 에너지 풀!', bg: '#f0fdf4', border: '#22c55e', titleCol: '#15803d', tagBg: '#dcfce7', tagCol: '#166534' }
      ]
    };
  }

  function claimHouseRankRewards(state) {
    if (!state || !state.house) return [];
    const rep = getHouseReport(state.house, state);
    if (!Array.isArray(state.houseMilestones)) state.houseMilestones = [];
    const newlyClaimed = [];
    for (const r of HOUSE_RANKS) {
      if (r.reward > 0 && rep.rank.lv >= r.lv && !state.houseMilestones.includes(r.lv)) {
        state.houseMilestones.push(r.lv);
        state.money += r.reward;
        newlyClaimed.push(r);
      }
    }
    return newlyClaimed;
  }

  function createDefaultHouse() {
    return {
      wallpaper: 'cream',
      floor: 'wood',
      bed: 'simple_bed',
      window: 'basic_win',
      furniture: 'none',
      decor: 'none',
      light: 'fairy_basic',
      wallart: 'heart_clock',
      unlockedRooms: ['living'],
      activeRoom: 'living',
      rooms: {
        living: Object.assign({}, HOUSE_ROOMS[0].defaults),
        kitchen: Object.assign({}, HOUSE_ROOMS[1].defaults),
        playroom: Object.assign({}, HOUSE_ROOMS[2].defaults),
        garden: Object.assign({}, HOUSE_ROOMS[3].defaults)
      },
      ownedWallpapers: ['cream'],
      ownedFloors: ['wood'],
      ownedBeds: ['simple_bed'],
      ownedWindows: ['basic_win'],
      ownedFurniture: ['none'],
      ownedDecor: ['none'],
      ownedLights: ['fairy_basic'],
      ownedWallarts: ['heart_clock']
    };
  }

  // Learning unlocks the next book permanently. Only the transformation is selectable.
  function getProfessorLevel(state) {
    const chosen = BOOKS.find(book => book.id === state.professorBook &&
      book.level <= state.smartLevel && state.ownedBooks.includes(book.id));
    return chosen ? chosen.level : Math.max(1, Math.min(BOOKS.length, state.smartLevel));
  }

  function createDefaultState(slotName = '하롱이 1') {
    const now = Date.now();
    return {
      schemaVersion: SCHEMA_VERSION,
      gameVersion: APP_VERSION,
      slotName,
      createdAt: now,
      updatedAt: now,
      playTimeSec: 0,
      money: 40,
      energy: 15,
      maxEnergy: 15,
      smartLevel: 0,
      professorBook: null,
      showSmartGear: true,
      outfit: 'none',
      wings: 'angel',
      accessory: 'none',
      weapon: 'none',
      pet: 'none',
      petAccessory: 'none',
      ownedOutfits: ['none'],
      ownedWings: ['angel'],
      ownedAccessories: ['none'],
      ownedPets: ['none'],
      ownedPetAccessories: ['none'],
      petHearts: {},
      partiesHosted: 0,
      ownedBooks: [],
      ownedWeapons: [],
      starAmmo: 0,
      arrows: 0,
      medkits: 0,
      cavesCleared: 0,
      goldFound: 0,
      soundOn: true,
      difficulty: 'normal',
      arrivedByAmbulance: false,
      unlockedStages: ['cave_1'],
      achievements: [],
      houseMilestones: [],
      neighbors: { hearts: {}, giftGiven: {} },
      house: createDefaultHouse(),
      kitchen: createDefaultKitchen(),
      adventure: createDefaultAdventure(),
      memories: { pinned:0, stunt:false, aurora:false, reunion:false },
      crafting: createDefaultCrafting(),
      extra: {}
    };
  }

  function uniqArr(arr, required = []) {
    const set = new Set(Array.isArray(arr) ? arr : []);
    required.forEach((r) => set.add(r));
    return Array.from(set);
  }

  function parseVerTuple(v) {
    const parts = String(v || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    return [parts[0] || 0, parts[1] || 0];
  }
  function isVerAtLeast(v, target) {
    const a = parseVerTuple(v);
    const b = parseVerTuple(target);
    return a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]);
  }

  function migrateState(raw, fallbackName = '지아') {
    const base = createDefaultState(fallbackName);
    if (!raw || typeof raw !== 'object') return base;
    const m = Object.assign(base, raw);
    m.schemaVersion = SCHEMA_VERSION;
    const isPreV1 = raw.gameVersion === undefined || raw.gameVersion === null || !isVerAtLeast(raw.gameVersion, '1.0');
    if (isPreV1) {
      // One-time v1.0 economy reset for pre-v1.0 saves: initialize money cleanly to 🪙 200개!
      m.money = 200;
      m.gameVersion = APP_VERSION;
    } else {
      m.money = Math.max(0, Math.floor(Number(m.money) || 0));
      m.gameVersion = isVerAtLeast(raw.gameVersion, APP_VERSION) ? String(raw.gameVersion).replace(/^v/i, '') : APP_VERSION;
    }
    m.slotName = typeof m.slotName === 'string' && m.slotName.trim()
      ? m.slotName.trim().slice(0, 14)
      : fallbackName;
    // Only rename the former built-in names. Keep player-chosen nicknames intact.
    if (!isVerAtLeast(raw.gameVersion || '0', '4.2')) {
      m.slotName = m.slotName.replace(/^달수(?= [123]$|$)/, '하롱이');
    }
    m.createdAt = Number.isFinite(Number(m.createdAt)) ? Number(m.createdAt) : Date.now();
    m.updatedAt = Number.isFinite(Number(m.updatedAt)) ? Number(m.updatedAt) : Date.now();
    m.playTimeSec = Math.max(0, Math.floor(Number(m.playTimeSec) || 0));
    m.maxEnergy = Math.max(15, Math.min(200, Math.floor(Number(m.maxEnergy) || 15)));
    const rawEnergy = Number(m.energy);
    m.energy = Number.isFinite(rawEnergy)
      ? Math.max(1, Math.min(m.maxEnergy, Math.floor(rawEnergy)))
      : m.maxEnergy;
    m.smartLevel = Math.max(0, Math.min(20, Math.floor(Number(m.smartLevel) || 0)));
    // Migrate previously purchased infinite star_gun into 14 shots cleanly
    if (raw.starAmmo === undefined && Array.isArray(raw.ownedWeapons) && raw.ownedWeapons.includes('star_gun')) {
      m.starAmmo = 14;
    } else {
      m.starAmmo = Math.max(0, Math.floor(Number(m.starAmmo) || 0));
    }
    m.arrows = Math.max(0, Math.floor(Number(m.arrows) || 0));
    m.medkits = Math.max(0, Math.floor(Number(m.medkits) || 0));
    m.cavesCleared = Math.max(0, Math.floor(Number(m.cavesCleared) || 0));
    m.goldFound = Math.max(0, Math.floor(Number(m.goldFound) || 0));

    m.ownedOutfits = uniqArr(m.ownedOutfits, ['none']);
    m.ownedWings = uniqArr(m.ownedWings, ['angel']);
    m.ownedAccessories = uniqArr(m.ownedAccessories, ['none']);
    m.ownedBooks = uniqArr(m.ownedBooks, []);
    const activeBook = BOOKS.find(book => book.level === getProfessorLevel(m));
    m.professorBook = activeBook && m.smartLevel >= activeBook.level && m.ownedBooks.includes(activeBook.id)
      ? activeBook.id : null;
    m.ownedWeapons = uniqArr(m.ownedWeapons, []);
    m.unlockedStages = uniqArr(m.unlockedStages, ['cave_1']);
    m.achievements = uniqArr(m.achievements, []);
    m.difficulty = DIFFICULTIES.some((d) => d.id === m.difficulty) ? m.difficulty : 'normal';
    m.houseMilestones = Array.isArray(m.houseMilestones)
      ? Array.from(new Set(m.houseMilestones.map(Number).filter((n) => n >= 2 && n <= 8)))
      : [];
    m.ownedPets = uniqArr(m.ownedPets, ['none']).filter((id) => PETS.some((p) => p.id === id));
    m.pet = PETS.some((p) => p.id === m.pet) && m.ownedPets.includes(m.pet) ? m.pet : 'none';
    m.ownedPetAccessories = uniqArr(m.ownedPetAccessories, ['none']).filter((id) => PET_ACCESSORIES.some((a) => a.id === id));
    m.petAccessory = PET_ACCESSORIES.some((a) => a.id === m.petAccessory) && m.ownedPetAccessories.includes(m.petAccessory) ? m.petAccessory : 'none';
    m.petHearts = (m.petHearts && typeof m.petHearts === 'object') ? Object.assign({}, m.petHearts) : {};
    m.partiesHosted = Math.max(0, Math.floor(Number(m.partiesHosted) || 0));
    const nbRaw = (m.neighbors && typeof m.neighbors === 'object') ? m.neighbors : {};
    m.neighbors = {
      hearts: (nbRaw.hearts && typeof nbRaw.hearts === 'object') ? Object.assign({}, nbRaw.hearts) : {},
      giftGiven: (nbRaw.giftGiven && typeof nbRaw.giftGiven === 'object') ? Object.assign({}, nbRaw.giftGiven) : {}
    };
    if (!m.extra || typeof m.extra !== 'object') m.extra = {};

    // Migrate & validate customizable Harong's House state
    const hBase = createDefaultHouse();
    const hRaw = (m.house && typeof m.house === 'object') ? m.house : {};
    const h = Object.assign(hBase, hRaw);
    h.ownedWallpapers = uniqArr(h.ownedWallpapers, ['cream']);
    h.ownedFloors = uniqArr(h.ownedFloors, ['wood']);
    h.ownedBeds = uniqArr(h.ownedBeds, ['simple_bed']);
    h.ownedWindows = uniqArr(h.ownedWindows, ['basic_win']);
    h.ownedFurniture = uniqArr(h.ownedFurniture, ['none']);
    h.ownedDecor = uniqArr(h.ownedDecor, ['none']);
    h.ownedLights = uniqArr(h.ownedLights, ['fairy_basic']);
    h.ownedWallarts = uniqArr(h.ownedWallarts, ['heart_clock']);
    if (!INTERIOR_CATALOG.wallpaper.some((i) => i.id === h.wallpaper)) h.wallpaper = 'cream';
    if (!INTERIOR_CATALOG.floor.some((i) => i.id === h.floor)) h.floor = 'wood';
    if (!INTERIOR_CATALOG.bed.some((i) => i.id === h.bed)) h.bed = 'simple_bed';
    if (!INTERIOR_CATALOG.window.some((i) => i.id === h.window)) h.window = 'basic_win';
    if (!INTERIOR_CATALOG.furniture.some((i) => i.id === h.furniture)) h.furniture = 'none';
    if (!INTERIOR_CATALOG.decor.some((i) => i.id === h.decor)) h.decor = 'none';
    if (!INTERIOR_CATALOG.light.some((i) => i.id === h.light)) h.light = 'fairy_basic';
    if (!INTERIOR_CATALOG.wallart.some((i) => i.id === h.wallart)) h.wallart = 'heart_clock';
    h.unlockedRooms = uniqArr(h.unlockedRooms, ['living']).filter((rid) => HOUSE_ROOMS.some((r) => r.id === rid));
    h.activeRoom = h.unlockedRooms.includes(h.activeRoom) ? h.activeRoom : 'living';
    const rawRooms = (hRaw.rooms && typeof hRaw.rooms === 'object') ? hRaw.rooms : {};
    h.rooms = {};
    HOUSE_ROOMS.forEach((rm) => {
      const src = rawRooms[rm.id] && typeof rawRooms[rm.id] === 'object' ? rawRooms[rm.id] : {};
      const baseRm = rm.id === 'living'
        ? { wallpaper: h.wallpaper, floor: h.floor, bed: h.bed, window: h.window, furniture: h.furniture, decor: h.decor, light: h.light, wallart: h.wallart }
        : Object.assign({}, rm.defaults);
      const merged = Object.assign({}, baseRm, src);
      if (!INTERIOR_CATALOG.wallpaper.some((i) => i.id === merged.wallpaper)) merged.wallpaper = rm.defaults.wallpaper;
      if (!INTERIOR_CATALOG.floor.some((i) => i.id === merged.floor)) merged.floor = rm.defaults.floor;
      if (!INTERIOR_CATALOG.bed.some((i) => i.id === merged.bed)) merged.bed = rm.defaults.bed;
      if (!INTERIOR_CATALOG.window.some((i) => i.id === merged.window)) merged.window = rm.defaults.window;
      if (!INTERIOR_CATALOG.furniture.some((i) => i.id === merged.furniture)) merged.furniture = rm.defaults.furniture;
      if (!INTERIOR_CATALOG.decor.some((i) => i.id === merged.decor)) merged.decor = rm.defaults.decor;
      if (!INTERIOR_CATALOG.light.some((i) => i.id === merged.light)) merged.light = rm.defaults.light;
      if (!INTERIOR_CATALOG.wallart.some((i) => i.id === merged.wallart)) merged.wallart = rm.defaults.wallart;
      h.rooms[rm.id] = merged;
    });
    // Keep top-level living fields synced with rooms.living
    Object.assign(h, h.rooms.living);
    m.house = h;

    // Migrate & validate kitchen (recipes + special ingredients)
    const kBase = createDefaultKitchen();
    const kRaw = (m.kitchen && typeof m.kitchen === 'object') ? m.kitchen : {};
    const k = {
      unlockedRecipes: uniqArr(kRaw.unlockedRecipes, ['strawberry_cake']),
      ingredients: Object.assign({}, kBase.ingredients),
      dishesCooked: (kRaw.dishesCooked && typeof kRaw.dishesCooked === 'object') ? Object.assign({}, kRaw.dishesCooked) : {}
    };
    if (kRaw.ingredients && typeof kRaw.ingredients === 'object') {
      INGREDIENTS.forEach((ing) => {
        if (kRaw.ingredients[ing.id] !== undefined) {
          k.ingredients[ing.id] = Math.max(0, Math.floor(Number(kRaw.ingredients[ing.id]) || 0));
        }
      });
    }
    m.kitchen = k;

    // Migrate & validate 4-world / 8-stage adventure progression + Multi-Playthrough Rainbow/Legend Cards!
    const aRaw = (m.adventure && typeof m.adventure === 'object') ? m.adventure : {};
    const cleared = uniqArr(aRaw.clearedStages, []).filter((id) => STAGES.some((s) => s.id === id));
    let highest = Math.max(0, Math.min(STAGES.length - 1, Math.floor(Number(aRaw.highestUnlocked) || 0)));
    cleared.forEach((id) => {
      const st = STAGES.find((s) => s.id === id);
      if (st && st.index + 1 < STAGES.length) highest = Math.max(highest, st.index + 1);
    });
    const rainbowCards = Math.max(0, Math.min(3, Math.floor(Number(aRaw.rainbowCards) || 0)));
    const legendCard = !!aRaw.legendCard || rainbowCards >= 3;
    const loopCount = Math.max(rainbowCards, Math.floor(Number(aRaw.loopCount) || 0));
    m.adventure = {
      highestUnlocked: legendCard ? STAGES.length - 1 : highest,
      clearedStages: legendCard ? STAGES.map((s) => s.id) : cleared,
      endingSeen: !!aRaw.endingSeen || loopCount > 0,
      rainbowCards: legendCard ? 3 : rainbowCards,
      loopCount,
      legendCard,
      legendObtainedAt: aRaw.legendObtainedAt ? Number(aRaw.legendObtainedAt) : null
    };

    const memories = raw.memories || {};
    const pin = Number(memories.pinned);
    m.memories = {
      pinned: [1,2,3,4].includes(pin) && (isWorldCleared(m,pin) || cleared.includes(pin+'-1')) ? pin : 0,
      stunt: memories.stunt === true, aurora: memories.aurora === true, reunion: memories.reunion === true
    };

    // Migrate & validate permanent World Gems & Gacha Craft Recipes!
    const cRaw = (m.crafting && typeof m.crafting === 'object') ? m.crafting : {};
    m.crafting = {
      ownedGems: uniqArr(cRaw.ownedGems, []).filter((id) => WORLD_GEMS.some((g) => g.id === id)),
      unlockedRecipes: uniqArr(cRaw.unlockedRecipes, []).filter((id) => CRAFT_RECIPES.some((r) => r.id === id)),
      craftedItems: uniqArr(cRaw.craftedItems, []).filter((id) => CRAFT_RECIPES.some((r) => r.id === id))
    };

    if (!OUTFITS.some((o) => o.id === m.outfit)) m.outfit = 'none';
    if (!WINGS.some((w) => w.id === m.wings)) m.wings = 'angel';
    if (!ACCESSORIES.some((a) => a.id === m.accessory)) m.accessory = 'none';
    if (m.weapon === 'star_gun' && m.starAmmo <= 0) m.weapon = m.arrows > 0 ? 'bow' : 'none';
    else if (m.weapon === 'bow' && m.arrows <= 0) m.weapon = m.starAmmo > 0 ? 'star_gun' : 'none';
    else if (m.weapon !== 'none' && m.weapon !== 'star_gun' && m.weapon !== 'bow') m.weapon = 'none';
    return m;
  }

  function createEmptyStore() {
    return {
      schemaVersion: SCHEMA_VERSION,
      activeSlot: 0,
      slots: [null, null, null]
    };
  }

  function getSaveStore() {
    try {
      const raw = localStorage.getItem(SAVE_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const store = createEmptyStore();
        store.activeSlot = Math.max(0, Math.min(SLOT_COUNT - 1, Number(parsed.activeSlot) || 0));
        let needsPersist = false;
        if (Array.isArray(parsed.slots)) {
          for (let i = 0; i < SLOT_COUNT; i++) {
            const rawSlot = parsed.slots[i];
            if (rawSlot) {
              const rv = rawSlot.gameVersion !== undefined ? parseFloat(String(rawSlot.gameVersion).replace(/^v/i, '')) : 0;
              if (!Number.isFinite(rv) || rv < 1.0) {
                needsPersist = true;
                migratedPreV1Notice = true;
              }
              store.slots[i] = migrateState(rawSlot, DEFAULT_SLOT_NAMES[i]);
            } else {
              store.slots[i] = null;
            }
          }
        }
        if (needsPersist) writeSaveStore(store);
        return store;
      }

      // Automatic one-time migration from legacy v1 single save into Slot 0 ('지아')
      const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
      const store = createEmptyStore();
      if (legacyRaw) {
        const migrated = migrateState(JSON.parse(legacyRaw), DEFAULT_SLOT_NAMES[0]);
        store.slots[0] = migrated;
        store.activeSlot = 0;
        writeSaveStore(store);
      }
      return store;
    } catch (e) {
      return createEmptyStore();
    }
  }

  function writeSaveStore(store) {
    try {
      localStorage.setItem(SAVE_STORE_KEY, JSON.stringify(store));
      return true;
    } catch (e) {
      G.UI?.toast?.('저장하지 못했어요. 저장 공간을 확인해 주세요.');
      return false;
    }
  }

  function getActiveSlotIndex() {
    return getSaveStore().activeSlot;
  }

  function getAllSlots() {
    return getSaveStore().slots;
  }

  function hasAnySave() {
    return getSaveStore().slots.some(Boolean);
  }

  function peekState() {
    const store = getSaveStore();
    const cur = store.slots[store.activeSlot];
    if (cur) return migrateState(cur, DEFAULT_SLOT_NAMES[store.activeSlot]);
    const firstIdx = store.slots.findIndex(Boolean);
    if (firstIdx >= 0) {
      store.activeSlot = firstIdx;
      writeSaveStore(store);
      return migrateState(store.slots[firstIdx], DEFAULT_SLOT_NAMES[firstIdx]);
    }
    return createDefaultState(DEFAULT_SLOT_NAMES[0]);
  }

  function loadState(slotIdx) {
    const store = getSaveStore();
    const idx = slotIdx !== undefined
      ? Math.max(0, Math.min(SLOT_COUNT - 1, Number(slotIdx) || 0))
      : store.activeSlot;
    store.activeSlot = idx;
    if (!store.slots[idx]) {
      store.slots[idx] = createDefaultState(DEFAULT_SLOT_NAMES[idx]);
      writeSaveStore(store);
    } else {
      writeSaveStore(store);
    }
    return migrateState(store.slots[idx], DEFAULT_SLOT_NAMES[idx]);
  }

  function saveState(state, opts = {}) {
    if (!state) return false;
    const store = getSaveStore();
    const idx = opts.slotIdx !== undefined
      ? Math.max(0, Math.min(SLOT_COUNT - 1, Number(opts.slotIdx) || 0))
      : store.activeSlot;
    state.updatedAt = Date.now();
    state.schemaVersion = SCHEMA_VERSION;
    const clean = migrateState(state, state.slotName || DEFAULT_SLOT_NAMES[idx]);
    store.slots[idx] = clean;
    if (!opts.keepActiveSlot) store.activeSlot = idx;
    const ok = writeSaveStore(store);
    if (ok && onSaveListener && !opts.silent) {
      onSaveListener(idx, clean, !!opts.manual);
    }
    return ok;
  }

  function renameSlot(slotIdx, newName) {
    const store = getSaveStore();
    const idx = Math.max(0, Math.min(SLOT_COUNT - 1, Number(slotIdx) || 0));
    const trimmed = String(newName || '').trim().slice(0, 14);
    if (!trimmed) return false;
    if (!store.slots[idx]) {
      store.slots[idx] = createDefaultState(trimmed);
    } else {
      store.slots[idx].slotName = trimmed;
      store.slots[idx].updatedAt = Date.now();
    }
    if (!writeSaveStore(store)) return false;
    if (idx === store.activeSlot && G.state) {
      G.state.slotName = trimmed;
    }
    return true;
  }

  function copySlot(fromIdx, toIdx) {
    const store = getSaveStore();
    if (!store.slots[fromIdx]) return false;
    if (fromIdx === toIdx || toIdx < 0 || toIdx >= SLOT_COUNT) return false;
    const clone = migrateState(JSON.parse(JSON.stringify(store.slots[fromIdx])), DEFAULT_SLOT_NAMES[toIdx]);
    clone.slotName = `${clone.slotName.slice(0, 10)} 복사`;
    clone.updatedAt = Date.now();
    store.slots[toIdx] = clone;
    return writeSaveStore(store);
  }

  function deleteSlot(slotIdx) {
    const store = getSaveStore();
    const idx = Math.max(0, Math.min(SLOT_COUNT - 1, Number(slotIdx) || 0));
    store.slots[idx] = null;
    if (store.activeSlot === idx) {
      const nextFilled = store.slots.findIndex(Boolean);
      store.activeSlot = nextFilled >= 0 ? nextFilled : 0;
    }
    return writeSaveStore(store);
  }

  function resetState() {
    const store = getSaveStore();
    const idx = store.activeSlot;
    const keepName = (store.slots[idx] && store.slots[idx].slotName) || DEFAULT_SLOT_NAMES[idx];
    const fresh = createDefaultState(keepName);
    store.slots[idx] = fresh;
    writeSaveStore(store);
    return fresh;
  }

  // ---- Compact Backup Code & JSON Import/Export (100% static web friendly!) ----
  function simpleChecksum(str) {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return ((hash >>> 0) % 65536).toString(16).padStart(4, '0').toUpperCase();
  }

  function toBase64Utf8(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromBase64Utf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function exportSlotCode(slotIdx) {
    const store = getSaveStore();
    const slot = store.slots[slotIdx];
    if (!slot) return '';
    const json = JSON.stringify(slot);
    const b64 = toBase64Utf8(json);
    const sum = simpleChecksum(b64);
    return `HARONG2-${sum}-${b64}`;
  }

  function importSlotCode(rawCode, targetSlotIdx) {
    try {
      const cleaned = String(rawCode || '').trim().replace(/\s+/g, '');
      const m = cleaned.match(/^(?:HARONG2|DALSU2)-([0-9A-Fa-f]{4})-(.+)$/);
      if (!m) return { ok: false, error: '올바른 하롱이 백업 코드 형식이 아니에요! (HARONG2-...)' };
      const [, sum, b64] = m;
      if (simpleChecksum(b64) !== sum.toUpperCase()) {
        return { ok: false, error: '백업 코드 일부가 빠졌거나 잘못되었어요! 전체를 복사해 주세요.' };
      }
      const parsed = JSON.parse(fromBase64Utf8(b64));
      return importSlotObject(parsed, targetSlotIdx);
    } catch (e) {
      return { ok: false, error: '백업 코드를 읽을 수 없어요.' };
    }
  }

  function exportSlotJson(slotIdx) {
    const store = getSaveStore();
    const slot = store.slots[slotIdx];
    if (!slot) return '';
    return JSON.stringify({ game: 'harong-adventure', schemaVersion: SCHEMA_VERSION, exportedAt: Date.now(), slot }, null, 2);
  }

  function importSlotObject(obj, targetSlotIdx) {
    const candidate = obj && obj.slot ? obj.slot : obj;
    if (!candidate || typeof candidate !== 'object' || typeof candidate.money !== 'number' || !Number.isFinite(candidate.money) || candidate.money < 0) {
      return { ok: false, error: '하롱이의 모험 세이브 파일이 아닌 것 같아요!' };
    }
    const idx = Math.max(0, Math.min(SLOT_COUNT - 1, Number(targetSlotIdx) || 0));
    const migrated = migrateState(candidate, candidate.slotName || DEFAULT_SLOT_NAMES[idx]);
    migrated.updatedAt = Date.now();
    const store = getSaveStore();
    store.slots[idx] = migrated;
    if (!writeSaveStore(store)) return {ok:false,error:'저장 공간이 부족해요. 기록은 그대로예요.'};
    return { ok: true, state: migrated };
  }

  function importSlotJson(jsonText, targetSlotIdx) {
    try {
      const parsed = JSON.parse(String(jsonText || ''));
      return importSlotObject(parsed, targetSlotIdx);
    } catch (e) {
      return { ok: false, error: 'JSON 세이브 파일 형식이 올바르지 않아요.' };
    }
  }

/* dev:start */  // ---- Optional Local Home Wi-Fi Server Sync (gracefully hidden on public static hosting) ----
  async function checkLanSyncAvailable() {
    if (!development) return false;
    if (lanSyncAvailable !== null) return lanSyncAvailable;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      lanSyncAvailable = false;
      return false;
    }
    try {
      const res = await fetch('./api/saves', { method: 'GET', cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      lanSyncAvailable = res.ok && ct.includes('application/json');
    } catch (e) {
      lanSyncAvailable = false;
    }
    return lanSyncAvailable;
  }

  async function pushLanSaves() {
    if (!development) return false;
    const store = getSaveStore();
    const res = await fetch('./api/saves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(store)
    });
    if (!res.ok) throw new Error('서버 저장 실패');
    return true;
  }

  async function pullLanSaves() {
    if (!development) return false;
    const res = await fetch('./api/saves', { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error('서버 불러오기 실패');
    const data = await res.json();
    if (!data || !Array.isArray(data.slots)) throw new Error('서버에 저장된 슬롯이 없어요');
    const store = createEmptyStore();
    store.activeSlot = Math.max(0, Math.min(SLOT_COUNT - 1, Number(data.activeSlot) || 0));
    for (let i = 0; i < SLOT_COUNT; i++) {
      store.slots[i] = data.slots[i] ? migrateState(data.slots[i], DEFAULT_SLOT_NAMES[i]) : null;
    }
    writeSaveStore(store);
    return store;
  }

/* dev:end */  function formatSaveTime(ts) {
    if (!ts) return '저장 기록 없음';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return '방금 전';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}분 전`;
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatPlayTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    if (s < 60) return `${s}초`;
    const m = Math.floor(s / 60);
    if (m < 60) return `${m}분`;
    const h = Math.floor(m / 60);
    return `${h}시간 ${m % 60}분`;
  }

  function setOnSaveListener(fn) {
    onSaveListener = fn;
  }

  function getInjuryLevel(state) {
    if (state.energy >= state.maxEnergy) return 0; // Full / spotless!
    const ratio = state.energy / state.maxEnergy;
    if (ratio >= 0.72) return 1; // 1 cute cheek band-aid
    if (ratio >= 0.48) return 2; // Cheek band-aid + forehead X band-aid
    if (ratio >= 0.25) return 3; // + head wrap bandage + wing band-aid
    return 4; // + belly bandage + cute teary/dizzy stars!
  }

  function rollGachaReward() {
    const total = GACHA_POOL.reduce((s, r) => s + r.weight, 0);
    let r = Math.random() * total;
    for (const item of GACHA_POOL) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return GACHA_POOL[0];
  }

  function getHouseScore(house) {
    if (!house) return 0;
    let pts = 0;
    if (house.wallpaper !== 'cream') pts += 1;
    if (house.floor !== 'wood') pts += 1;
    if (house.bed !== 'simple_bed') pts += 1;
    if (house.window !== 'basic_win') pts += 1;
    if (house.furniture !== 'none') pts += 1;
    if (house.decor !== 'none') pts += 1;
    return pts;
  }

  function consumePreV1MigrationNotice() {
    const val = migratedPreV1Notice;
    migratedPreV1Notice = false;
    return val;
  }

  G.Data = {
    APP_VERSION,
    SCHEMA_VERSION,
    consumePreV1MigrationNotice,
    SLOT_COUNT,
    DEFAULT_SLOT_NAMES,
    OUTFITS,
    WINGS,
    ACCESSORIES,
    BOOKS,
    getProfessorLevel,
    GEAR,
    TREATMENTS,
    GACHA_POOL,
    INTERIOR_CATALOG,
    HOUSE_ROOMS,
    PETS,
    PET_ACCESSORIES,
    DESIGNER_TIPS,
    DIFFICULTIES,
    HOUSE_RANKS,
    getDifficultyConfig,
    getRoomConfig,
    setRoomSlot,
    getHouseReport,
    claimHouseRankRewards,
    rollGoldShopGacha,
    INGREDIENTS,
    RECIPES,
    LEGEND_SHOP_ITEMS,
    LEGEND_INTERIOR_ITEMS,
    WORLDS,
    STAGES,
    WORLD_GEMS,
    GATEKEEPERS,
    CRAFT_RECIPES,
    createDefaultHouse,
    createDefaultKitchen,
    createDefaultAdventure,
    createDefaultCrafting,
    grantWorldGem,
    rollCraftRecipeBonus,
    getCraftItemMeta,
    isWorldCleared,
    markStageCleared,
    completePlaythroughLoop,
    rollCookingGachaBonus,
    getHouseScore,
    createDefaultState,
    migrateState,
    getSaveStore,
    getActiveSlotIndex,
    getAllSlots,
    hasAnySave,
    peekState,
    loadState,
    saveState,
    renameSlot,
    copySlot,
    deleteSlot,
    resetState,
    exportSlotCode,
    importSlotCode,
    exportSlotJson,
    importSlotJson,
/* dev:start */    development,
    checkLanSyncAvailable,
    pushLanSaves,
    pullLanSaves,/* dev:end */
    formatSaveTime,
    formatPlayTime,
    setOnSaveListener,
    getInjuryLevel,
    rollGachaReward
  };
})(window.DalsuGame);
