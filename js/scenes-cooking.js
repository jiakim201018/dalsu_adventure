window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  const CookingScene = {
    time: 0,
    phase: 'select', // 'select' | 'cooking' | 'eating' | 'done'
    phaseTimer: 0,
    selIdx: 0,
    activeRecipe: null,
    activeIngredients: [],
    particles: [],
    bitesDone: 0,
    rewardApplied: false,
    stirBoost: 0,

    enter() {
      this.time = 0;
      this.phase = 'select';
      this.phaseTimer = 0;
      this.activeRecipe = null;
      this.activeIngredients = [];
      this.particles = [];
      this.bitesDone = 0;
      this.rewardApplied = false;
      this.stirBoost = 0;
      G.Audio.playBgm('shop');
      this.renderRecipeBar();
      G.UI.setHints([
        { badge: '◀▶', cls: 'hint-pad', label: '레시피 선택' },
        { badge: '★', cls: 'hint-confirm', label: '요리 시작! (Enter/터치)' },
        { badge: '↩', cls: 'hint-cancel', label: '하롱이의 집으로 (Esc)' }
      ]);
    },

    canCook(recipe) {
      const k = G.state.kitchen;
      if (!k || !k.unlockedRecipes.includes(recipe.id)) return false;
      return Object.entries(recipe.needs).every(([ingId, qty]) => (k.ingredients[ingId] || 0) >= qty);
    },

    isUnlocked(recipe) {
      return !!(G.state.kitchen && G.state.kitchen.unlockedRecipes.includes(recipe.id));
    },

    getVisibleRecipes() {
      const hasLegend = !!(G.state.adventure && G.state.adventure.legendCard);
      return G.Data.RECIPES.filter((r) => !r.legendOnly || this.isUnlocked(r) || hasLegend);
    },

    spawnSparkles(x, y, count = 14, kind = 'mix') {
      const cols = ['#fde047', '#fb7185', '#38bdf8', '#34d399', '#f472b6'];
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 150;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
          color: cols[i % cols.length],
          kind: kind === 'heart' ? 'heart' : (i % 2 === 0 ? 'heart' : 'star'),
          life: 1.0 + Math.random() * 0.6
        });
      }
    },

    startCooking() {
      const recipes = this.getVisibleRecipes();
      const recipe = recipes[this.selIdx];
      if (!recipe) return;
      if (!this.isUnlocked(recipe)) {
        G.Audio.sfx.error();
        G.UI.toast(recipe.legendOnly
          ? '👑 상점 [레전드 키오스크]에서 전설의 왕관 케이크 레시피를 살 수 있어요!'
          : '🔒 동굴 스테이지를 클리어하고 뽑기를 돌리면 새 레시피가 열려요!');
        return;
      }
      if (!this.canCook(recipe)) {
        G.Audio.sfx.error();
        G.UI.toast('🍓 요리 재료가 부족해요! 동굴 클리어 뽑기에서 재료를 모아보세요!');
        return;
      }

      // Consume required ingredients & prepare flying ingredient visuals!
      const k = G.state.kitchen;
      this.activeIngredients = [];
      Object.entries(recipe.needs).forEach(([ingId, qty]) => {
        k.ingredients[ingId] = Math.max(0, (k.ingredients[ingId] || 0) - qty);
        const ing = G.Data.INGREDIENTS.find((x) => x.id === ingId);
        if (ing) this.activeIngredients.push(ing);
      });
      G.Data.saveState(G.state);

      this.activeRecipe = recipe;
      this.phase = 'cooking';
      this.phaseTimer = 0;
      this.bitesDone = 0;
      this.rewardApplied = false;
      this.stirBoost = 0;
      G.UI.hideOverlay();
      G.Audio.sfx.sizzle();
      G.Input.vibrate(150, 0.3, 0.4);
      G.UI.setHints([
        { badge: '★', cls: 'hint-confirm', label: '반짝 맛 더하기! (Space/터치)' }
      ]);
    },

    applyDishReward() {
      if (this.rewardApplied || !this.activeRecipe) return;
      this.rewardApplied = true;
      const r = this.activeRecipe;
      const s = G.state;
      s.energy = Math.min(s.maxEnergy, s.energy + r.heal);
      s.money += r.bonusMoney;
      s.kitchen.dishesCooked[r.id] = (s.kitchen.dishesCooked[r.id] || 0) + 1;
      G.Data.saveState(s);
      G.UI.updateHUD();
      G.Audio.sfx.peach();
      G.Input.vibrate(240, 0.5, 0.7);
      this.spawnSparkles(640, 390, 26, 'mix');
      const healTxt = r.heal >= 999 ? '에너지 풀(만피)!' : `에너지 +${r.heal}`;
      G.UI.toast(`🍰 '${r.name}' 꿀맛!! ${healTxt} & 보너스 🪙 +${r.bonusMoney}개!`);
    },

    renderRecipeBar() {
      const recipes = this.getVisibleRecipes();
      const k = G.state.kitchen;
      if (this.selIdx >= recipes.length) this.selIdx = 0;

      const html = `
        <div class="ui-card compact-bottom hospital-dock" style="max-width:1000px;">
          <div class="ui-header">
            <div class="ui-title">🍳 하롱이의 요리 레시피 북</div>
            <button class="ui-close-btn" id="cook-close" type="button">하롱이 집으로</button>
          </div>
          <div class="hospital-bar">
            ${recipes.map((r, i) => {
              const unlocked = this.isUnlocked(r);
              const ready = this.canCook(r);
              const sel = i === this.selIdx ? 'selected' : '';
              const cookedCnt = (k.dishesCooked && k.dishesCooked[r.id]) || 0;
              const reqHtml = unlocked
                ? Object.entries(r.needs).map(([id, qty]) => {
                    const ing = G.Data.INGREDIENTS.find((x) => x.id === id);
                    const have = k.ingredients[id] || 0;
                    const ok = have >= qty;
                    return `<span class="cook-req ${ok ? 'ok' : 'no'}">${ing ? ing.emoji : ''}${have}/${qty}</span>`;
                  }).join('')
                : `<span class="cook-req no">${r.legendOnly ? '👑 레전드 키오스크!' : '뽑기에서 레시피 해금!'}</span>`;
              return `
                <button class="treat-card cook-card ${sel} ${ready ? 'ready' : unlocked ? 'need' : 'locked'}" data-idx="${i}" type="button">
                  <div class="item-top">
                    <span class="tile-tag ${ready ? 'tag-buy' : unlocked ? 'tag-locked' : 'tag-locked'}">${ready ? '🍳 요리 가능!' : unlocked ? '재료 부족' : '🔒 잠김'}</span>
                    ${cookedCnt > 0 ? `<span class="tile-qty">★${cookedCnt}회</span>` : ''}
                  </div>
                  <canvas class="cook-thumb" id="cook-thumb-${i}" width="120" height="80"></canvas>
                  <div class="item-name" style="text-align:center;">${unlocked ? r.name : '??? 비밀 레시피'}</div>
                  <div class="cook-req-row">${reqHtml}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
      G.UI.showOverlay(html);

      recipes.forEach((r, i) => {
        const cv = document.getElementById(`cook-thumb-${i}`);
        if (!cv) return;
        const c = cv.getContext('2d');
        c.clearRect(0, 0, 120, 80);
        if (this.isUnlocked(r)) {
          G.HomeArt.drawDish(c, r.id, 60, 52, 0.72, this.time);
        } else {
          c.fillStyle = '#94a3b8';
          c.font = '900 32px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('❓', 60, 40);
        }
      });

      document.getElementById('cook-close').onclick = () => {
        G.Audio.sfx.uiBack();
        G.switchScene('home', { fromCooking: true });
      };
      document.querySelectorAll('.cook-card').forEach((el) => {
        el.onclick = () => {
          const idx = Number(el.dataset.idx);
          if (this.selIdx === idx) this.startCooking();
          else {
            this.selIdx = idx;
            G.Audio.sfx.uiMove();
            this.renderRecipeBar();
          }
        };
      });
    },

    onCanvasClick(cx, cy) {
      if (this.phase === 'cooking' && this.phaseTimer < 2.5) {
        this.stirBoost += 1;
        G.Audio.sfx.coin();
        this.spawnSparkles(640, 390, 8, 'mix');
        G.Input.vibrate(45, 0.2, 0.3);
      } else if (this.phase === 'done') {
        if (cy >= 565 && cy <= 645) {
          if (cx >= 185 && cx <= 475) {
            this.inviteFriendsParty();
            return;
          }
          if (cx >= 495 && cx <= 775) {
            G.Audio.sfx.uiOk();
            this.phase = 'select';
            this.renderRecipeBar();
            return;
          }
          if (cx >= 795 && cx <= 1075) {
            G.Audio.sfx.uiBack();
            G.switchScene('home', { fromCooking: true });
            return;
          }
        }
      }
    },

    inviteFriendsParty() {
      if (!this.activeRecipe) return;
      G.Audio.sfx.craftDone();
      const targetRoom = (G.state.house && Array.isArray(G.state.house.unlockedRooms) && G.state.house.unlockedRooms.includes('kitchen'))
        ? 'kitchen' : 'living';
      G.switchScene('home', { roomId: targetRoom, cookingPartyDish: this.activeRecipe });
    },

    update(dt) {
      this.time += dt;
      this.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
      });
      this.particles = this.particles.filter((p) => p.life > 0);

      if (this.phase === 'select') {
        const len = this.getVisibleRecipes().length;
        if (G.Input.menuDir.left) {
          this.selIdx = (this.selIdx - 1 + len) % len;
          G.Audio.sfx.uiMove();
          this.renderRecipeBar();
        } else if (G.Input.menuDir.right) {
          this.selIdx = (this.selIdx + 1) % len;
          G.Audio.sfx.uiMove();
          this.renderRecipeBar();
        } else if (G.Input.justPressed.confirm) {
          this.startCooking();
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          G.switchScene('home', { fromCooking: true });
        }
        return;
      }

      this.phaseTimer += dt;

      if (this.phase === 'cooking') {
        // Fun interactive sparkle tap while stirring!
        if ((G.Input.justPressed.confirm || G.Input.justPressed.action) && this.phaseTimer < 1.55) {
          this.stirBoost += 1;
          G.Audio.sfx.coin();
          this.spawnSparkles(650, 380, 8, 'mix');
          G.Input.vibrate(45, 0.2, 0.3);
        }
        // Sound cues during pot bubbling -> grand reveal!
        if (this.phaseTimer >= 0.62 && this.phaseTimer - dt < 0.62) {
          G.Audio.sfx.sizzle();
          this.spawnSparkles(650, 380, 12, 'mix');
        }
        if (this.phaseTimer >= 1.55 && this.phaseTimer - dt < 1.55) {
          G.Audio.sfx.gachaPop();
          G.Input.vibrate(240, 0.55, 0.75);
          this.spawnSparkles(680, 320, 26, 'mix');
        }
        if (this.phaseTimer >= 2.35) {
          this.phase = 'eating';
          this.phaseTimer = 0;
          this.bitesDone = 0;
          G.UI.setHints([{ badge: '🍰', cls: 'hint-confirm', label: '하롱이가 맛있게 먹는 중!' }]);
        }
      } else if (this.phase === 'eating') {
        // 3 snappy adorable munching bites -> joy & heal!
        const biteTimes = [0.32, 0.82, 1.32];
        if (this.bitesDone < biteTimes.length && this.phaseTimer >= biteTimes[this.bitesDone]) {
          this.bitesDone += 1;
          G.Audio.sfx.snack();
          this.spawnSparkles(640, 410, 10, 'heart');
          G.Input.vibrate(55, 0.2, 0.25);
        }
        if (this.phaseTimer >= 1.5 && !this.rewardApplied) {
          this.applyDishReward();
        }
        if (this.phaseTimer >= 2.15) {
          this.phase = 'done';
          this.phaseTimer = 0;
          G.UI.setHints([
            { badge: '✦', cls: 'hint-action', label: '🎉 친구들 초대 요리파티! (X)' },
            { badge: '★', cls: 'hint-confirm', label: '또 요리하기 (Enter)' },
            { badge: '↩', cls: 'hint-cancel', label: '하롱이의 집으로 (Esc)' }
          ]);
        }
      } else if (this.phase === 'done') {
        if (G.Input.justPressed.action) {
          this.inviteFriendsParty();
        } else if (G.Input.justPressed.confirm) {
          G.Audio.sfx.uiOk();
          this.phase = 'select';
          this.renderRecipeBar();
        } else if (G.Input.justPressed.cancel) {
          G.Audio.sfx.uiBack();
          G.switchScene('home', { fromCooking: true });
        }
      }
    },

    drawPantryBar(ctx) {
      const k = G.state.kitchen;
      const hasLegend = !!(G.state.adventure && G.state.adventure.legendCard);
      const visibleIngs = G.Data.INGREDIENTS.filter((ing) => !ing.legendOnly || hasLegend || ((k && k.ingredients[ing.id]) || 0) > 0);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 247, 0.94)';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      // Positioned cleanly at y=68 (strictly below top HUD Energy Bar & ⚙️ on every screen!)
      G.Art.drawRoundedRect(ctx, 355, 68, 570, 44, 22);
      ctx.fill(); ctx.stroke();

      ctx.font = '900 23px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#334155';
      const step = 540 / visibleIngs.length;
      visibleIngs.forEach((ing, i) => {
        const cnt = (k && k.ingredients[ing.id]) || 0;
        const x = 370 + step * (i + 0.5);
        ctx.fillStyle = cnt > 0 ? (ing.legendOnly ? '#b45309' : '#1e293b') : '#94a3b8';
        ctx.fillText(`${ing.emoji} ${cnt}`, x, 96);
      });
      ctx.restore();
    },

    draw(ctx) {
      const t = this.time;
      // Warm sunlit pastel kitchen studio backdrop!
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#fff7ed');
      bg.addColorStop(0.6, '#fef3c7');
      bg.addColorStop(1, '#fbcfe8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Cute checkered backsplash tiles
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      for (let y = 80; y < 440; y += 60) {
        for (let x = 0; x < W; x += 60) {
          if ((Math.floor(x / 60) + Math.floor(y / 60)) % 2 === 0) {
            ctx.fillRect(x, y, 60, 60);
          }
        }
      }

      // Kitchen countertop table across lower half
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.fillRect(0, 445, W, 275);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(0, 430, W, 28);
      ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(W, 430); ctx.moveTo(0, 458); ctx.lineTo(W, 458); ctx.stroke();

      this.drawPantryBar(ctx);

      if (this.phase === 'select') {
        // Chef Harong happily standing behind kitchen counter with big pink pot!
        G.Art.drawDalsu(ctx, 470, 435, { time: t, scale: 1.5, facing: 1, expression: 'happy', noShadow: true });
        G.HomeArt.drawChefHat(ctx, 470, 294 + Math.sin(t * 3.2) * -3, 1.35);

        // Big pink pot on right
        ctx.save();
        ctx.translate(740, 430);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
        ctx.fillStyle = '#fb7185';
        G.Art.drawRoundedRect(ctx, -78, -86, 156, 86, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fda4af';
        G.Art.drawRoundedRect(ctx, -86, -104, 172, 22, 11); ctx.fill(); ctx.stroke();
        ctx.restore();

        const recipes = this.getVisibleRecipes();
        const selRec = recipes[this.selIdx] || recipes[0];
        const bubble = this.canCook(selRec)
          ? `와아! '${selRec.name}' 맛있게 만들어 볼까? 🍳`
          : this.isUnlocked(selRec)
            ? (selRec.legendOnly ? '전설의 별빛 가루는 상점 레전드 키오스크에 있어요! ✨' : '재료가 부족해~ 동굴 뽑기에서 구해오자! 🍓')
            : (selRec.legendOnly ? '상점 [👑 레전드 키오스크]에서 해금하는 비밀 케이크야! 🎂' : '비밀 레시피야! 동굴 클리어 뽑기에서 찾아보자! 📜');
        G.Art.drawSpeechBubble(ctx, 470, 240, bubble, {
          bg: '#ffffff', border: '#ec4899', color: '#9d174d', fontSize: 18
        });
      } else if (this.phase === 'cooking') {
        const pt = this.phaseTimer;
        const revealed = pt >= 1.55;

        // Spinning celebration rays once dish is revealed!
        if (revealed) {
          ctx.save();
          ctx.translate(690, 320);
          ctx.rotate(t * 1.4);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          for (let i = 0; i < 12; i++) {
            ctx.rotate(Math.PI / 6);
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -320); ctx.lineTo(22, -320); ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        }

        // Chef Harong excitedly cooking beside the pot (clearly visible on left!)
        const jump = revealed ? Math.abs(Math.sin(t * 11)) * -18 : Math.abs(Math.sin(t * 14)) * -6;
        G.Art.drawDalsu(ctx, 410, 442 + jump, {
          time: t, scale: 1.48, facing: 1,
          expression: revealed ? 'cheer' : 'excited',
          noShadow: true
        });
        G.HomeArt.drawChefHat(ctx, 410, 302 + jump, 1.32);

        // Big Cooking Pot bouncing & bubbling!
        const shakeX = (!revealed && pt >= 0.62) ? Math.sin(t * 42) * 8 : 0;
        const bounceY = (!revealed && pt >= 0.62) ? Math.abs(Math.sin(t * 18)) * -10 : 0;
        ctx.save();
        ctx.translate(690 + shakeX, 438 + bounceY);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4.5;
        if (!revealed) {
          ctx.fillStyle = '#fb923c';
          [-40, 0, 40].forEach((fx, i) => {
            ctx.beginPath();
            ctx.arc(fx, 4, 13 + Math.sin(t * 20 + i) * 4, Math.PI, 0);
            ctx.fill();
          });
        }
        ctx.fillStyle = '#fb7185';
        G.Art.drawRoundedRect(ctx, -84, -92, 168, 92, 22); ctx.fill(); ctx.stroke();
        // Pot lid lifts gently (hidden once dish pops out so it doesn't clutter)
        if (!revealed) {
          const lidLift = pt >= 0.62 ? Math.abs(Math.sin(t * 16)) * -16 : -44;
          ctx.save();
          ctx.translate(0, lidLift);
          ctx.fillStyle = '#fda4af';
          G.Art.drawRoundedRect(ctx, -92, -110, 184, 22, 11); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -116, 15, Math.PI, 0); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Phase 1 (0~0.62s): Ingredients arcing into the pot!
        if (pt < 0.62) {
          const ip = pt / 0.62;
          this.activeIngredients.forEach((ing, i) => {
            const sx = 890 + i * 75;
            const sy = 215 + i * 22;
            const ix = sx + (690 - sx) * ip;
            const iy = sy + (345 - sy) * ip - Math.sin(ip * Math.PI) * 120;
            ctx.font = '44px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ing.emoji, ix, iy);
          });
          G.Art.drawSpeechBubble(ctx, 410, 225, '특별한 재료 퐁당~!! 🍓🥛', {
            bg: '#ffffff', border: '#ec4899', color: '#9d174d', fontSize: 19
          });
        } else if (!revealed) {
          // Steam puffs & joyful stirring prompt!
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          for (let i = 0; i < 4; i++) {
            const sy = 315 - ((t * 95 + i * 36) % 120);
            ctx.beginPath();
            ctx.arc(640 + i * 34 + Math.sin(t * 6 + i) * 10, sy, 16, 0, Math.PI * 2);
            ctx.fill();
          }
          const stirText = this.stirBoost > 0
            ? `보글보글~ 더 맛있어져라!! (✨x${this.stirBoost})`
            : '보글보글~ 지글지글~ [★] 눌러서 맛 더하기! 🍳';
          G.Art.drawSpeechBubble(ctx, 640, 165, stirText, {
            bg: '#fef08a', border: '#d97706', color: '#78350f', fontSize: 19
          });
        } else if (this.activeRecipe) {
          // CRISP FINISHED DISH REVEAL right above the pot!
          const pop = Math.min(1, (pt - 1.55) * 5);
          G.HomeArt.drawDish(ctx, this.activeRecipe.id, 690, 315, 1.42 * pop, t, 0);
          G.Art.drawSpeechBubble(ctx, 640, 145, `🎉 짜잔!! '${this.activeRecipe.name}' 완성!! 🎉`, {
            bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 22
          });
        }
      } else if (this.phase === 'eating' || this.phase === 'done') {
        // ---- HAPPY EATING CELEBRATION SCENE!! ----
        const et = this.phase === 'done' ? 3 : this.phaseTimer;
        const finishedEating = this.phase === 'done' || et >= 1.5;
        const biteProg = this.phase === 'done' ? 1 : Math.min(1, et / 1.45);

        // Happy Harong standing clearly on left-center beside dining plate!
        const happyBounce = finishedEating ? Math.abs(Math.sin(t * 9)) * -15 : 0;
        G.Art.drawDalsu(ctx, 485, 444 + happyBounce, {
          time: t,
          scale: 1.52,
          facing: 1,
          expression: finishedEating ? 'cheer' : 'eating',
          noShadow: true
        });
        G.HomeArt.drawChefHat(ctx, 485, 300 + happyBounce, 1.35);

        // Properly scaled delicious dish right in front of Harong (passes activeRecipe.id!)
        if (this.activeRecipe) {
          G.HomeArt.drawDish(ctx, this.activeRecipe.id, 745, 456, 1.38, t, biteProg);
        }

        // Cute floating hearts while eating happily!
        for (let i = 0; i < 4; i++) {
          const hy = 355 - ((t * 58 + i * 42) % 130);
          const hx = 420 + i * 118 + Math.sin(t * 4 + i) * 12;
          G.Art.drawHeart(ctx, hx, hy, 11, i % 2 === 0 ? '#fb7185' : '#f472b6');
        }

        // Expressive Happy Eating Speech Bubble!
        const bubbleText = finishedEating
          ? '완전 꿀맛이야!! 기운이 불끈 솟아나!! ★▽★'
          : (this.activeRecipe ? this.activeRecipe.eatLine : '냠냠! 너무 맛있어!! ♡');
        G.Art.drawSpeechBubble(ctx, 620, 195, bubbleText, {
          bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 21
        });

        // Done action buttons (3 big joyful choices incl. Free Cooking Party with All 5 Friends!)
        if (this.phase === 'done') {
          ctx.save();
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 4;
          ctx.textAlign = 'center';

          // Invite All 5 Friends to Cooking Party!
          ctx.fillStyle = '#10b981';
          G.Art.drawRoundedRect(ctx, 190, 576, 285, 58, 29);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 24px "Malgun Gothic", sans-serif';
          ctx.fillText('🎉 친구 초대', 332, 612);

          // Cook Again button
          ctx.fillStyle = '#fb7185';
          G.Art.drawRoundedRect(ctx, 495, 576, 280, 58, 29);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.fillText('🍳 또 요리하기', 635, 612);

          // Back to House button
          ctx.fillStyle = '#ffffff';
          G.Art.drawRoundedRect(ctx, 795, 576, 280, 58, 29);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b';
          ctx.fillText('🏡 하롱이 집으로', 935, 612);
          ctx.restore();
        }
      }

      // Draw celebration sparkles & hearts
      this.particles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        if (p.kind === 'heart') G.Art.drawHeart(ctx, p.x, p.y, 11, p.color);
        else G.Art.drawStar(ctx, p.x, p.y, 5, 10, 4.5, p.color, '#b45309');
        ctx.restore();
      });
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.cooking = CookingScene;
})(window.DalsuGame);
