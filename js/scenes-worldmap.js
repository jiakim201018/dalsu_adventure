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
    desc: '보물 상자를 열어 봐!'
  };

  const WorldMapScene = {
    time: 0,
    selIdx: 0,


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
      this.renderOverlay();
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

    select(idx) {
      if (idx === this.selIdx) return this.launchSelected();
      this.selIdx = idx;
      G.Audio.sfx.uiMove();
      this.renderOverlay();
    },
    renderOverlay() {
      const worlds = ['수정 동굴','구름 산길','눈꽃 썰매','산호 바다'];
      const node = this.getNode(this.selIdx);
      const quest=['별을 따라가자!', '구름 위로!', '눈길도 씽씽!', '보물섬이 보여!', '보물은 뭘까?'][Math.floor(this.selIdx/2)];
      const button = idx => {
        const locked = !this.isUnlocked(idx), clear = this.isCleared(idx);
        const label = idx === 8 ? '보물섬' : G.Data.STAGES[idx].id;
        return `<button data-route="${idx}" aria-pressed="${this.selIdx===idx}"
          aria-label="${label} ${locked?'잠김':clear?'완료':'출발 가능'}">${locked?'🔒':clear?'★':this.selIdx===idx?'▶':''} ${label}</button>`;
      };
      const ready = this.isUnlocked(this.selIdx);
      const hint = ready ? (this.selIdx===8 ? '보물 상자를 열어 봐!' : node.desc) : '앞길부터 가 보자!';
      G.UI.showOverlay(`<section class="dream-map">
        <header><b>${quest}</b>${button(8)}</header>
        <div class="map-worlds">${worlds.map((name,i)=>`
          <article class="${Math.floor(this.selIdx/2)===i?'here':''}">
            <b>${name}</b>
            <button class="route-picture" aria-label="${name} 선택" data-world="${i}">
              <canvas width="380" height="300"></canvas>
            </button>
            <div>${button(i*2)}${button(i*2+1)}</div>
          </article>`).join('')}</div>
        <footer><button id="map-home" class="story-btn">마을로</button>
          <b>${hint}</b><button id="map-go" class="story-btn">${ready ? (this.selIdx===8?'상자 열기':node.id+' 출발!') : '갈 곳 찾기'}</button>
        </footer></section>`);
      for (const b of document.querySelectorAll('[data-route]')) b.onclick = () => this.select(Number(b.dataset.route));
      for (const b of document.querySelectorAll('[data-world]')) b.onclick = () => {
        const start = Number(b.dataset.world)*2;
        const next = this.isCleared(start) && !this.isCleared(start+1) ? start+1 : start;
        if (Math.floor(this.selIdx/2) !== start/2) this.select(next);
        else this.launchSelected();
      };
      document.getElementById('map-home').onclick = () => G.switchScene('village',{spawnAt:'cave'});
      document.getElementById('map-go').onclick = () => ready ? this.launchSelected() : this.select(Math.min(7,G.state.adventure.highestUnlocked));
      this.pictures = [...document.querySelectorAll('.route-picture canvas')].map(cv=>cv.getContext('2d'));
      this.lastPaint = -1;
    },
    update(dt) {
      this.time += dt;
      const dir = G.Input.menuDir;
      const step = dir.left ? -1 : dir.right ? 1 : dir.up ? -2 : dir.down ? 2 : 0;
      if (step) {
        const next = Math.max(0,Math.min(8,this.selIdx+step));
        if (next!==this.selIdx) this.select(next);
      } else if (G.Input.justPressed.confirm) this.launchSelected();
      else if (G.Input.justPressed.cancel) G.switchScene('village',{spawnAt:'cave'});
    },
    draw(ctx) {
      ctx.fillStyle='#93e1ed'; ctx.fillRect(0,0,W,H);
      if(this.time-this.lastPaint<1/24) return;
      this.lastPaint=this.time;
      this.pictures.forEach((c,i)=>this.drawWorld(c,i));
    },
    drawWorld(c,i) {
      const t=this.time, bob=Math.sin(t*3+i)*7;
      // Extend sky and foreground on tall cards, keep vehicles at their natural proportions.
      const cv=c.canvas;
      const height=Math.max(300,Math.round(380*cv.clientHeight/Math.max(1,cv.clientWidth)));
      if (cv.height!==height) cv.height=height;
      c.save();
      const {path,oval,stroke} = G.Book.pen(c,'#313553',5);
      c.fillStyle=['#403e89','#9cdefe','#6e8ed6','#8becff'][i];
      const pad = (height-300)/2;
      c.fillRect(0,0,380,height);
      c.fillStyle=['#957abe','#d38f64','#ecfcff','#4464bc'][i];
      c.fillRect(0,pad+290,380,pad+10);
      if(pad>28) {
        // Continue each landscape into the tall phone cards.
        for(let k=0;k<7;k++) {
          const x=22+k*55,y=height-18-(k*47)%Math.max(32,pad-13);
          if(i===0) G.Art.drawStar(c,x,y,4,10+4*Math.sin(t+k),4,'#ffec97');
          else if(i===1) oval(x,y,14,6,'#edb984',null,0,-.25);
          else if(i===2) oval(x,y,19,5,'#afe2ff',null,0,.15);
          else {
            oval(x,y,6+k%3*4,6+k%3*4,'#93eeff66','#bcedff',2);
            oval(x-2,y-3,3,3,'white',null);
          }
        }
        if(i===1||i===3){
          for(const x of [65,270]) {
            const y=pad*.45+Math.sin(x+t)*8;
            oval(x,y,54,16,'#fff',null);
            oval(x+6,y-10,30,24,'#fff',null);
          }
        }
        if(i===2) for(let k=0;k<20;k++) oval(k*73%380,(k*37+t*32)%pad,5,5,'#fff',null);
      }
      c.translate(0, pad);
      c.beginPath(); c.rect(0,-pad,380,290+pad); c.clip();
      if(i===0){
        c.fillStyle='#7276c3'; c.fillRect(0,-pad,380,pad);
        for(let j=0;j<5;j++) G.Art.drawStar(c,40+j*74,-pad*.56+Math.sin(t+j)*8,4,14,6,'#b7e9ff');
      }


      if (i===0) {
        for(let j=0;j<7;j++) {
          c.save(); c.translate(j*64,0);
          path(`M-32 -1 L0 ${60+34*Math.sin(j*3)} L32 -1`,'#7276c3');
          c.restore();
        }
        oval(190,252,150,205,'#302653');
        oval(190,260,125,173,'#1c1c44');
        path('M-6 273 Q150 183 386 236 V312 H-6Z','#957abe');
        for(const x of [30,88,288,342]){
          c.save();c.translate(x,254);c.rotate(x<150?-.22:.22);
          if(x===88||x===288)c.scale(.6,.6);
          path('M-30 0 L-35 -92 L0 -153 L33 -94 L28 0Z','#51c9ed');
          path('M0 -148 L0 -76 L-31 -92Z','#dfffff',null);
          path('M0 -75 L31 -92 L25 -3 L0 -3Z','#7684ed',null); c.restore();
        }
        G.Art.drawDalsu(c,185,225+bob,{time:t,expression:'excited',scale:1.48,jumping:true});
        G.Art.drawStar(c,247,95+bob,5,30,16,'#ffe453','#bc621e');
      } else if (i===1 || i===2) {
        oval(280,68,43,43,i===1?'#ffe16e':'#fef6dc',null);
        for(const x of [65,210,347]){
          c.save();c.translate(x,x===210?28:65);
          path('M-150 170 L-15 9 Q0 -12 15 9 L150 170Z',i===1?'#6bb49f':'#a6bafa');
          path('M-66 70 L-15 9 Q0 -12 15 9 L69 74 L35 61 L13 80 L-17 52 L-38 69Z','#fff');
          c.restore();
        }
        path('M-20 148 Q167 206 400 168 L400 318 H-20Z',i===1?'#8bd96a':'#ecfcff');
        if(i===1) {
          path('M-6 208 Q100 171 386 214 V302 H-6Z','#d38f64');
          stroke('M0 248 Q186 210 386 252','#ffe6a5',10);
          G.WorldArt.drawDalsuCar(c,192,192+bob,t,{scale:1.7});
        } else {
          c.translate(180,182+bob);c.rotate(.18);
          path('M-210 59 H-38 L-106 74 H-210Z','#74cee9',null);
          stroke('M-78 17 V49 M60 17 V49 M-107 52 H91 Q139 52 135 14','#453456',11);
          path('M-110 -3 H89 Q118 -3 116 -32 Q138 -36 133 -9 Q127 20 88 20 H-110Z','#ff625b');
          G.Art.drawDalsu(c,0,-7,{time:t,expression:'cheer',scale:1.68,noShadow:true});
        }
      } else {
        oval(84,64,44,44,'#ffe085',null);
        for(let j=0;j<3;j++) {
          c.save(); c.translate(0,154+j*62);
          path(`M-8 0 Q72 ${bob-42} 166 0 T395 -3 V103 H-8Z`,['#2fbba9','#369de2','#4464bc'][j]);
          c.restore();
        }
        G.WorldArt.drawDalsuBoat(c,180,190,t,{scale:1.5});
        for(let j=0;j<6;j++) oval(38+j*63,268+Math.sin(j+t)*8,16,5,'#a0edff',null);
      }
      c.restore();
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
            ['하루가 더 길면 좋겠다고 했지?', '네가 켠 별 네 개로 집이 환해졌어.'],
            ['엄마 아빠의 보물은 바로 너야.', '눈을 떠도 꼭 안아 줄게.']
          ],
          [
            ['어머, 벌써 두 번째 보물 상자야?', '놀라서 아빠 안경이 삐뚤어졌어!'],
            ['한 장 더 읽어 달라던 우리 보물,', '내일도 같이 모험을 떠나자!']
          ],
          [
            ['세 번이나 이 먼 길을 왔구나.', '넘어져도 다시 일어나던 네 모습, 기억나?'],
            ['꿈에서 깨어나도 잊지 마.', '엄마 아빠는 언제나 네 편이야.']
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
        const labels = ['보물 상자 열기', '편지 읽기', '', '상자 속 비밀', this.rainbowCount >= 3 ? '카드 합치기' : '눈을 뜨면', '눈을 뜨면', '꿈으로 돌아가기'];
        const captions = [
          ['드디어 보물섬이야!', '우리 다시 만났네!', '마지막 보물 상자야!'][this.runNum - 1],
          '엄마 아빠가 보낸 편지야!', '',
          ['엄마, 아빠! 나도 사랑해요!', '다음엔 우리 같이 가요!', '우리 가족이 내 최고의 보물이야!'][this.runNum - 1],
          `🌈 무지개 카드 ${this.rainbowCount} / 3`,
          '👑 나만의 레전드 카드', '엄마, 오늘 밤에도 한 장 더!'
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

    wakeUp() {
      this.act=6;
      this.actTimer=0;
      this.confetti=[];
      this.flashAlpha=1;
      G.Audio.sfx.peach();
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
          this.wakeUp();
        }
      } else if (this.act === 5 && this.actTimer > 1.35) {
        this.wakeUp();
      } else if (this.act === 6 && this.actTimer > 1.15) {
        G.Audio.sfx.uiOk();
        G.switchScene('village', { spawnAt: this.rainbowCount>=3 ? 'shop' : 'home' });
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
      if (this.act === 6) G.Book.dream(ctx,6,this.actTimer,t);
      else if (this.act === 4) this.drawAct4RainbowCard(ctx, t);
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
