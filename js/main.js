window.DalsuGame = window.DalsuGame || {};

(function (G) {
  let canvas = null;
  let ctx = null;
  let currentSceneName = 'title';
  let currentScene = null;
  let lastTs = 0;
  let toastTimer = null;
  let autosaveTimer = null;
  let playTimeAccum = 0;
  let autoFlushAccum = 0;
  let padModalOpen = false;
  let padModalTimer = null;
  let settingsModalOpen = false;
  let pauseModalOpen = false;
  let defeatAdviceOpen = false;
  let iosFsModalOpen = false;
  let newGameModalOpen = false;
  let nameCreateModalOpen = false;
  let mapModalOpen = false;
  let touchControlsPref = false;
  let localDevMode = false;
  let dynamicFocusMode = false;
  let lastFsToggleTs = 0;
  let swRegistration = null;

  // Explicit Focus-Mode allowlist (pure screen-focus / tap-only selection screens).
  // ALL movement & action scenes (village, home, cave, ride, ski, boat) stay FALSE by default
  // so virtual controls can NEVER accidentally vanish during active play!
  const FOCUS_MODE_SCENES = new Set([
    'title',
    'ending',
    'gatekeeper',
    'gacha',
    'camping',
    'worldmap',
    'hospital',
    'cooking',
    'shop',
    'interior',
    'wardrobe'
  ]);

  G.stageFailCounts = {};

  function isAdventureScene(name) {
    return name === 'cave' || name === 'ride' || name === 'ski' || name === 'boat';
  }

  function isFocusModeActive() {
    return FOCUS_MODE_SCENES.has(currentSceneName) || dynamicFocusMode;
  }

  function syncFocusModeUI() {
    const active = isFocusModeActive();
    const touchEl = document.getElementById('touch-controls');
    const hintsEl = document.getElementById('control-hints');
    const stageEl = document.getElementById('stage-wrap');
    if (stageEl) stageEl.classList.toggle('focus-mode', active);
    if (touchEl) {
      touchEl.classList.toggle('hidden', active || !touchControlsPref);
    }
    if (hintsEl) {
      hintsEl.classList.toggle('focus-hidden', active);
    }
  }

  function setFocusMode(enabled) {
    dynamicFocusMode = !!enabled;
    syncFocusModeUI();
  }

  function drawCanvasEnergyBar(pct, isFull) {
    const cv = document.getElementById('hud-energy-canvas');
    if (!cv || !cv.getContext) return;
    const c = cv.getContext('2d');
    const w = cv.width || 118;
    const h = cv.height || 16;
    c.clearRect(0, 0, w, h);

    // Light slate track (rendered in canvas pixels so mobile Force Dark NEVER turns it black!)
    c.fillStyle = '#e2e8f0';
    c.fillRect(0, 0, w, h);

    const fillW = Math.max(0, Math.min(w, (pct / 100) * w));
    if (fillW > 0.5) {
      let c1 = '#22c55e', c2 = '#10b981';
      if (pct <= 35) { c1 = '#fb7185'; c2 = '#e11d48'; }
      else if (pct <= 69) { c1 = '#fb923c'; c2 = '#f97316'; }
      else if (!isFull) { c1 = '#a3e635'; c2 = '#facc15'; }

      const grad = c.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      c.fillStyle = grad;
      c.fillRect(0, 0, fillW, h);

      // Glossy top shine strip
      c.fillStyle = 'rgba(255, 255, 255, 0.34)';
      c.fillRect(0, 1, fillW, Math.max(3, h * 0.32));
    }
    cv.classList.toggle('low-pulse', pct <= 35);
  }

  function setElIcons(el, text) {
    if (!el) return;
    if (G.Icons && G.Icons.setHtmlWithIcons) G.Icons.setHtmlWithIcons(el, text);
    else el.textContent = text;
  }

  function syncHudVisibility(sceneName) {
    const leftHud = document.getElementById('hud-top-left');
    const rightHud = document.getElementById('hud-top-right');
    const pauseBtn = document.getElementById('btn-pause');
    const mapBtn = document.getElementById('btn-map');
    const homeBar = document.getElementById('home-hud-bar');
    const mimiBar = document.getElementById('home-mimi-bar');
    const isMenuOnlyScene = sceneName === 'title' || sceneName === 'ending';
    const isHospitalMenuOpen = sceneName === 'hospital' && G.Scenes && G.Scenes.hospital && !G.Scenes.hospital.anim;
    const hideLeft = isMenuOnlyScene || isHospitalMenuOpen;
    const hideRight = sceneName === 'ending';
    if (leftHud) leftHud.classList.toggle('hud-hidden', hideLeft);
    if (rightHud) rightHud.classList.toggle('hud-hidden', hideRight);
    if (pauseBtn) pauseBtn.classList.toggle('hidden', !isAdventureScene(sceneName));
    if (homeBar) homeBar.classList.toggle('hidden', sceneName !== 'home');
    if (mimiBar && sceneName !== 'home') mimiBar.classList.add('hidden');
    if (mapBtn) {
      const showMap = sceneName === 'village' || sceneName === 'home';
      mapBtn.classList.toggle('hidden', !showMap);
      if (showMap) {
        setElIcons(mapBtn, sceneName === 'home' ? '🗺️ 집 지도' : '🗺️ 마을 지도');
      }
    }
    syncFullscreenUI();
    syncFocusModeUI();
  }

  function updateHUD() {
    const s = G.state;
    const moneyEl = document.getElementById('hud-money-val');
    const fillEl = document.getElementById('hud-energy-fill');
    const stateEl = document.getElementById('hud-energy-state');
    const numEl = document.getElementById('hud-energy-num');
    const weaponEl = document.getElementById('hud-weapon-pill');
    const medkitEl = document.getElementById('hud-medkit-pill');
    const inAdv = isAdventureScene(currentSceneName);

    if (moneyEl) moneyEl.textContent = `${s.money}`;
    const pct = Math.max(0, Math.min(100, (s.energy / s.maxEnergy) * 100));
    const isFull = s.energy >= s.maxEnergy;
    drawCanvasEnergyBar(pct, isFull);
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
      fillEl.classList.remove('hurt1', 'mid', 'low');
      if (pct <= 35) {
        fillEl.classList.add('low');
        fillEl.style.background = 'linear-gradient(90deg, #fb7185, #e11d48)';
      } else if (pct <= 69) {
        fillEl.classList.add('mid');
        fillEl.style.background = 'linear-gradient(90deg, #fb923c, #f97316)';
      } else if (!isFull) {
        fillEl.classList.add('hurt1');
        fillEl.style.background = 'linear-gradient(90deg, #a3e635, #facc15)';
      } else {
        fillEl.style.background = 'linear-gradient(90deg, #22c55e, #10b981)';
      }
    }
    if (stateEl) {
      stateEl.textContent = isFull ? '풀' : '밴드';
      stateEl.classList.toggle('hurt', !isFull);
    }
    if (numEl) numEl.textContent = `${s.energy}/${s.maxEnergy}`;

    // Keep adventure item pills visible ONLY during adventure scenes so peaceful scenes stay super clean!
    if (weaponEl) {
      if (inAdv && s.weapon === 'star_gun' && s.starAmmo > 0) {
        setElIcons(weaponEl, `🔫 물총 ${s.starAmmo}`);
        weaponEl.classList.remove('hidden');
      } else if (inAdv && s.weapon === 'bow' && s.arrows > 0) {
        setElIcons(weaponEl, `🏹 화살 ${s.arrows}`);
        weaponEl.classList.remove('hidden');
      } else {
        weaponEl.classList.add('hidden');
      }
    }
    if (medkitEl) {
      if (inAdv && s.medkits > 0) {
        setElIcons(medkitEl, `🧰 ${s.medkits}`);
        medkitEl.classList.remove('hidden');
      } else {
        medkitEl.classList.add('hidden');
      }
    }
  }

  function toast(msg, durationMs = 2800) {
    const box = document.getElementById('toast-box');
    if (!box) return;
    setElIcons(box, msg);
    box.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      box.classList.add('hidden');
    }, durationMs);
  }

  function formatHintBadge(it) {
    const raw = String((it && it.badge) || '').trim();
    const uiG = G.Icons && G.Icons.uiGlyph ? G.Icons.uiGlyph : null;
    if (uiG) {
      if (raw === '★' || raw === 'confirm') return uiG('confirm', 'hint-glyph');
      if (raw === '↩' || raw === 'cancel') return uiG('cancel', 'hint-glyph');
      if (raw === '✦' || raw === 'action') return uiG('action', 'hint-glyph');
      if (raw === '♥' || raw === 'special') return uiG('special', 'hint-glyph');
    }
    return G.Icons ? G.Icons.replaceHtml(raw) : raw;
  }

  function setHints(items) {
    const el = document.getElementById('control-hints');
    if (!el) return;
    if (!items || items.length === 0) {
      el.innerHTML = '';
      el.classList.add('hidden');
      return;
    }
    el.classList.remove('hidden');
    el.innerHTML = items.map((it) => `
      <span class="hint-item">
        <span class="hint-badge ${it.cls || 'hint-pad'}">${formatHintBadge(it)}</span>
        <span>${G.Icons ? G.Icons.replaceHtml(it.label) : it.label}</span>
      </span>
    `).join('');
  }

  function showOverlay(html) {
    const el = document.getElementById('ui-overlay');
    if (!el) return;
    el.innerHTML = G.Icons ? G.Icons.replaceHtml(html) : html;
    el.classList.remove('hidden');
  }

  function hideOverlay() {
    const el = document.getElementById('ui-overlay');
    if (!el) return;
    el.innerHTML = '';
    el.classList.add('hidden');
  }

  // Keep both prize screens independent of the 1280px stage's display scale.
  function showPrizes(grade, receipt, cards, actions) {
    showOverlay(`
      <section class="prize-sheet">
        <header><strong>${grade}</strong><span>${receipt}</span></header>
        <div class="prize-body">
          ${cards.map(card => `
            <article>
              <div class="prize-icon ${card.smallEmoji ? 'multiple' : ''}">${card.emoji}</div>
              <strong>${card.big}</strong>
              <span>${card.sub}</span>
              <b>${card.tag}</b>
            </article>`).join('')}
        </div>
        <footer>${actions.map(b => `<button class="story-btn" data-prize="${b.id}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`).join('')}</footer>
      </section>`);
    document.querySelectorAll('[data-prize]').forEach((b, i) => { b.onclick = actions[i].onClick; });
  }

  G.UI = {
    showPrizes,
    updateHUD,
    toast,
    setHints,
    showOverlay,
    hideOverlay,
    setFocusMode,
    isFocusMode: isFocusModeActive,
    usesTouchPad: () => touchControlsPref && !isFocusModeActive(),
    syncHud: () => syncHudVisibility(currentSceneName),
    FOCUS_MODE_SCENES
  };

  function flashAutoSave(manual) {
    const el = document.getElementById('autosave-badge');
    if (!el) return;
    setElIcons(el, manual ? '💾 저장 완료!' : '💾 자동 저장됨');
    el.classList.remove('hidden');
    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      el.classList.add('hidden');
    }, 1700);
  }

  function restoreSceneOverlay() {
    if (!currentScene) return;
    if (typeof currentScene.renderOverlay === 'function') currentScene.renderOverlay();
    else if (typeof currentScene.renderBar === 'function') currentScene.renderBar();
  }

  function openSaveManager() {
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNewGameModal(true);
    closeNameCreateModal(true);
    closeInteractiveMapModal(true);
    if (G.SaveUI) {
      G.SaveUI.open(() => restoreSceneOverlay());
    }
  }

  G.openSaveManager = openSaveManager;

  function openPauseModal() {
    if (!isAdventureScene(currentSceneName)) return;
    closePadModal(true);
    closeSettingsModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    pauseModalOpen = true;
    const dc = G.Data.getDifficultyConfig(G.state);
    const html = `
      <div class="ui-card" style="max-width:520px;">
        <div class="ui-header">
          <div class="ui-title">⏸️ 모험 일시정지</div>
          <button class="ui-close-btn" id="pause-resume-x" type="button">계속</button>
        </div>
        <div style="padding:18px 20px;display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:16px;font-weight:800;color:#475569;text-align:center;">
            난이도 <b>${dc.emoji} ${dc.name}</b>
          </div>
          <button id="pause-resume-btn" class="shop-cta-btn cta-owned" style="font-size:17px;padding:12px;" type="button">
            ▶ 계속 모험하기!
          </button>
          <button id="pause-settings-btn" class="shop-cta-btn cta-buy" style="font-size:16px;padding:10px;" type="button">
            ⚙️ 난이도 · 설정 바꾸기
          </button>
          <button id="pause-giveup-btn" class="ui-close-btn" style="font-size:16px;padding:10px;text-align:center;" type="button">
            🏡 모험을 멈추고 마을로
          </button>
        </div>
      </div>
    `;
    showOverlay(html);
    document.getElementById('pause-resume-x').onclick = () => { G.Audio.sfx.uiOk(); closePauseModal(); };
    document.getElementById('pause-resume-btn').onclick = () => { G.Audio.sfx.uiOk(); closePauseModal(); };
    document.getElementById('pause-settings-btn').onclick = () => { G.Audio.sfx.uiOk(); openSettingsModal(); };
    document.getElementById('pause-giveup-btn').onclick = () => {
      G.Audio.sfx.uiBack();
      closePauseModal(true);
      G.Data.saveState(G.state);
      switchScene('village', { spawnAt: 'cave' });
      toast('🏡 모험을 멈추고 마을로 돌아왔어요! 언제든 다시 도전해요!');
    };
  }

  function closePauseModal(silent = false) {
    if (!pauseModalOpen) return;
    pauseModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  G.openPauseModal = openPauseModal;

  function openDefeatAdviceModal(stage, failCount) {
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    defeatAdviceOpen = true;
    const curDiff = (G.state && G.state.difficulty) || 'normal';
    const stageName = (stage && stage.name) ? stage.name : '이 스테이지';
    const isEasyAlready = curDiff === 'easy';

    const html = `
      <div class="ui-card" style="max-width:580px;">
        <div class="ui-header">
          <div class="ui-title">🚑 ${isEasyAlready ? '조금만 더 힘내봐요!' : '난이도를 조금 낮춰볼까요?'}</div>
        </div>
        <div style="padding:18px 20px;display:flex;flex-direction:column;gap:12px;">
          <div style="background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:12px 14px;font-size:16px;font-weight:800;color:#1e293b;line-height:1.5;">
            ${isEasyAlready
              ? `🩹 <b>${stageName}</b>에서 벌써 <b>${failCount}번</b> 병원에 실려 왔어요.<br/>병원에서 에너지를 꽉 채우고 상점에서 🔫 별빛 물총·🧰 구급상자를 챙겨가면 훨씬 쉬워져요! 💖`
              : `🩹 <b>${stageName}</b>에서 같은 스테이지 <b>${failCount}번</b> 병원에 실려 왔어요!<br/><b>🌱 쉬움 (어린이 추천)</b>으로 낮추면 괴물 피해가 절반으로 줄고 속도가 부드러워져서 훨씬 재미있게 깰 수 있어요! ✨`}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${!isEasyAlready ? `
              <button id="advice-easy-btn" class="shop-cta-btn cta-owned" style="font-size:16px;padding:12px;" type="button">
                🌱 쉬움 (어린이 추천)으로 바꾸고 병원 가기!
              </button>
            ` : ''}
            ${curDiff === 'hard' ? `
              <button id="advice-normal-btn" class="shop-cta-btn cta-buy" style="font-size:16px;padding:10px;" type="button">
                ⭐ 보통 난이도로 낮추고 병원 가기
              </button>
            ` : ''}
            <button id="advice-keep-btn" class="ui-tab" style="font-size:16px;padding:10px;text-align:center;" type="button">
              ${isEasyAlready ? '🏥 병원에서 치료받기!' : '💪 지금 난이도 그대로 병원 가기'}
            </button>
          </div>
        </div>
      </div>
    `;
    showOverlay(html);

    const finishToHospital = () => {
      closeDefeatAdviceModal(true);
      restoreSceneOverlay();
    };
    const easyBtn = document.getElementById('advice-easy-btn');
    if (easyBtn) {
      easyBtn.onclick = () => {
        G.state.difficulty = 'easy';
        if (stage && stage.id) G.stageFailCounts[stage.id] = 0;
        G.Data.saveState(G.state, { manual: true });
        updateHUD();
        G.Audio.sfx.buy();
        toast('🌱 쉬움 (어린이 추천) 난이도로 변경했어요! 병원 치료 후 다시 출발해요!');
        finishToHospital();
      };
    }
    const normBtn = document.getElementById('advice-normal-btn');
    if (normBtn) {
      normBtn.onclick = () => {
        G.state.difficulty = 'normal';
        if (stage && stage.id) G.stageFailCounts[stage.id] = 0;
        G.Data.saveState(G.state, { manual: true });
        updateHUD();
        G.Audio.sfx.uiOk();
        toast('⭐ 보통 난이도로 낮췄어요! 병원 치료 후 다시 도전해요!');
        finishToHospital();
      };
    }
    const keepBtn = document.getElementById('advice-keep-btn');
    if (keepBtn) {
      keepBtn.onclick = () => {
        G.Audio.sfx.uiOk();
        finishToHospital();
      };
    }
  }

  function closeDefeatAdviceModal(silent = false) {
    if (!defeatAdviceOpen) return;
    defeatAdviceOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  function handleAdventureDefeat(stage, coinsEarned = 0) {
    G.state.energy = 2;
    G.state.money += (coinsEarned || 0);
    G.state.arrivedByAmbulance = true;
    G.Data.saveState(G.state);
    updateHUD();

    const stId = (stage && stage.id) || 'unknown';
    G.stageFailCounts[stId] = (G.stageFailCounts[stId] || 0) + 1;
    const count = G.stageFailCounts[stId];

    switchScene('hospital');
    if (count >= 2) {
      openDefeatAdviceModal(stage, count);
    }
  }

  G.handleAdventureDefeat = handleAdventureDefeat;

  function isIOSDevice() {
    const ua = (navigator && navigator.userAgent) || '';
    const plat = (navigator && navigator.platform) || '';
    return /iPhone|iPod|iPad/i.test(ua) || (plat === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
  }

  function isAndroidDevice() {
    const ua = (navigator && navigator.userAgent) || '';
    return /Android/i.test(ua);
  }

  /**
   * True ONLY when the browser tab is currently in DOM Fullscreen API mode (requestFullscreen).
   * Kept strictly separate from installed App Mode so exiting fullscreen is NEVER blocked!
   */
  function isDomFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }

  /**
   * Detects installed App Mode (iOS/Android Home-Screen PWA, Capacitor/Cordova Store build, or Android TWA).
   * IMPORTANT: Intentionally does NOT check `(display-mode: fullscreen)` because normal Android/Desktop
   * browsers match `(display-mode: fullscreen)` while in DOM Fullscreen API mode (`requestFullscreen`),
   * which would falsely hide the Exit Fullscreen button! Our manifest uses `display: standalone`.
   */
  function isStandaloneApp() {
    const isCapacitorNative = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
    const isCordovaNative = !!window.cordova;
    const isIosPwa = !!(window.navigator && window.navigator.standalone === true);
    const isDisplayStandalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    const isAndroidTwa = !!(document.referrer && document.referrer.startsWith('android-app://'));
    return isCapacitorNative || isCordovaNative || isIosPwa || isDisplayStandalone || isAndroidTwa;
  }

  /**
   * Safety-first visibility rule for browser fullscreen buttons:
   * Shown in normal browsers, hidden in installed PWA/Store apps — AND ALWAYS shown if DOM fullscreen
   * is currently active so a player can NEVER be trapped without an Exit Fullscreen button!
   */
  function shouldShowFullscreenButton() {
    return isDomFullscreen() || !isStandaloneApp();
  }

  function isFullscreenActive() {
    return isDomFullscreen() || isStandaloneApp();
  }

  function syncFullscreenUI() {
    if (settingsModalOpen) {
      openSettingsModal();
    }
  }

  function openIosFullscreenModal() {
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeNewGameModal(true);
    closeNameCreateModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    const isIOS = isIOSDevice();
    const isAndroid = isAndroidDevice();
    if (!isIOS && !isAndroid) {
      toast('💡 키보드 F11 키나 브라우저 메뉴로 전체화면을 켜고 끌 수 있어요!', 3400);
      return;
    }
    iosFsModalOpen = true;
    const html = isIOS ? `
      <div class="ui-card" style="max-width:560px;">
        <div class="ui-header">
          <div class="ui-title">📱 모바일 화면 최대화 방법!</div>
          <button class="ui-close-btn" id="ios-fs-close-x" type="button">닫기</button>
        </div>
        <div style="padding:16px 20px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;">
          <div style="background:#f0f9ff;border:2.5px solid #38bdf8;border-radius:16px;padding:12px 14px;font-size:16px;font-weight:800;color:#0c4a6e;line-height:1.5;">
            현재 모바일 브라우저에서는 딱 한 번만 <b>홈 화면에 추가</b>해두면 주소창 없이 <b>화면 가득 꽉 차게</b> 즐길 수 있어요! ✨
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div style="display:flex;align-items:center;gap:12px;background:#fffbeb;border:2.5px solid #f59e0b;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">⬆️</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#b45309;">1단계.</b> 브라우저 맨 아래(또는 위)의 <b>공유 버튼 [⬆️]</b>을 눌러주세요!
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;background:#fdf2f8;border:2.5px solid #f472b6;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">➕</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#be185d;">2단계.</b> 메뉴를 살짝 올려 <b>[홈 화면에 추가]</b> → 오른쪽 위 <b>[추가]</b>를 눌러주세요!
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;background:#f0fdf4;border:2.5px solid #22c55e;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">📱</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#15803d;">3단계.</b> 바탕화면에 생긴 <b>하롱이의 모험 아이콘</b>을 눌러 열면 진짜 전체화면 완성! 🎉
              </div>
            </div>
          </div>
          <div style="font-size:16px;font-weight:800;color:#64748b;line-height:1.4;">
            💡 메신저나 다른 앱에서 열었다면, 오른쪽 아래 메뉴에서 <b>[기본 브라우저로 열기]</b>로 먼저 연 다음 따라해 주세요!
          </div>
          <button id="ios-fs-ok" class="shop-cta-btn cta-owned" style="font-size:16px;padding:11px;" type="button">
            👍 알겠어요! 닫기
          </button>
        </div>
      </div>
    ` : `
      <div class="ui-card" style="max-width:560px;">
        <div class="ui-header">
          <div class="ui-title">📱 모바일 화면 최대화 · 앱 설치!</div>
          <button class="ui-close-btn" id="ios-fs-close-x" type="button">닫기</button>
        </div>
        <div style="padding:16px 20px;display:flex;flex-direction:column;gap:12px;overflow-y:auto;">
          <div style="background:#f0f9ff;border:2.5px solid #38bdf8;border-radius:16px;padding:12px 14px;font-size:16px;font-weight:800;color:#0c4a6e;line-height:1.5;">
            지금 열린 앱 내 브라우저에서는 전체화면이 제한되어 있어요. <b>기본 모바일 웹 브라우저</b>에서 <b>홈 화면에 추가</b>하면 앱처럼 꽉 찬 화면으로 즐길 수 있어요! ✨
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div style="display:flex;align-items:center;gap:12px;background:#fffbeb;border:2.5px solid #f59e0b;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">🌐</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#b45309;">1단계.</b> 오른쪽 위/아래 메뉴에서 <b>[기본 브라우저로 열기]</b>를 눌러주세요!
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;background:#fdf2f8;border:2.5px solid #f472b6;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">➕</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#be185d;">2단계.</b> 브라우저 메뉴 <b>[⋮]</b> → <b>[홈 화면에 추가]</b> 또는 <b>[앱 설치]</b>를 눌러주세요!
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;background:#f0fdf4;border:2.5px solid #22c55e;border-radius:15px;padding:10px 13px;">
              <div style="font-size:28px;flex-shrink:0;">📱</div>
              <div style="font-size:16px;font-weight:800;color:#1e293b;line-height:1.4;">
                <b style="color:#15803d;">3단계.</b> 홈 화면에 생긴 <b>하롱이의 모험 앱</b>으로 열면 주소창 없이 꽉 찬 화면 완성! 🎉
              </div>
            </div>
          </div>
          <button id="ios-fs-ok" class="shop-cta-btn cta-owned" style="font-size:16px;padding:11px;" type="button">
            👍 알겠어요! 닫기
          </button>
        </div>
      </div>
    `;
    showOverlay(html);
    document.getElementById('ios-fs-close-x').onclick = () => { G.Audio.sfx.uiBack(); closeIosFullscreenModal(); };
    document.getElementById('ios-fs-ok').onclick = () => { G.Audio.sfx.uiOk(); closeIosFullscreenModal(); };
  }

  function closeIosFullscreenModal(silent = false) {
    if (!iosFsModalOpen) return;
    iosFsModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  function openNewGameModal() {
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNameCreateModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    newGameModalOpen = true;
    const slots = G.Data.getAllSlots();
    const curDiff = (G.state && G.state.difficulty) || 'normal';
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const rowsHtml = slots.map((sl, i) => {
      if (!sl) {
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f0fdf4;border:2.5px solid #22c55e;border-radius:16px;padding:11px 14px;">
            <div>
              <div style="font-size:16px;font-weight:900;color:#166534;">✨ ${i + 1}번 칸 (비어 있음)</div>
              <div style="font-size:16px;font-weight:800;color:#475569;">기존 기록을 지우지 않고 여기서 바로 새로 시작해요!</div>
            </div>
            <button class="shop-cta-btn cta-owned newgame-start-btn" data-slot="${i}" data-empty="1" style="width:auto;padding:9px 16px;font-size:16px;white-space:nowrap;" type="button">
              ✨ 새로 시작!
            </button>
          </div>
        `;
      }
      const cleared = (sl.adventure && Array.isArray(sl.adventure.clearedStages)) ? sl.adventure.clearedStages.length : 0;
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fffbeb;border:2.5px solid #f59e0b;border-radius:16px;padding:11px 14px;">
          <div style="min-width:0;">
            <div style="font-size:16px;font-weight:900;color:#1e293b;">📖 ${i + 1}번 칸 · ${esc(sl.slotName || `하롱이 ${i + 1}`)}</div>
            <div style="font-size:16px;font-weight:800;color:#64748b;">🪙 ${sl.money}원 · 모험 ${cleared}/8 완료</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0;">
            <button class="ui-tab newgame-cont-btn" data-slot="${i}" style="font-size:16px;padding:7px 11px;" type="button">▶ 이어하기</button>
            <button class="ui-close-btn newgame-start-btn" data-slot="${i}" data-empty="0" style="font-size:16px;padding:7px 11px;" type="button">🔄 새로 시작</button>
          </div>
        </div>
      `;
    }).join('');

    const html = `
      <div class="ui-card" style="max-width:580px;">
        <div class="ui-header">
          <div class="ui-title">✨ 새로 하기 — 어느 칸에서 시작할까요?</div>
          <button class="ui-close-btn" id="newgame-close" type="button">닫기</button>
        </div>
        <div style="padding:16px 18px;display:flex;flex-direction:column;gap:10px;overflow-y:auto;">
          ${rowsHtml}
          <div style="display:flex;justify-content:flex-end;padding-top:4px;">
            <button id="newgame-open-save" class="ui-tab" style="font-size:16px;" type="button">💾 저장 관리 열기</button>
          </div>
        </div>
      </div>
    `;
    showOverlay(html);

    document.getElementById('newgame-close').onclick = () => { G.Audio.sfx.uiBack(); closeNewGameModal(); };
    document.getElementById('newgame-open-save').onclick = () => { G.Audio.sfx.uiOk(); closeNewGameModal(true); openSaveManager(); };
    document.querySelectorAll('.newgame-cont-btn').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.slot);
        G.state = G.Data.loadState(idx);
        G.state.difficulty = curDiff;
        G.Data.saveState(G.state, { slotIdx: idx, silent: true });
        updateHUD();
        G.Audio.sfx.uiOk();
        closeNewGameModal(true);
        switchScene('village');
      };
    });
    document.querySelectorAll('.newgame-start-btn').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.slot);
        const isEmpty = btn.dataset.empty === '1';
        if (!isEmpty) {
          const existing = G.Data.getAllSlots()[idx];
          const label = existing ? existing.slotName : `하롱이 ${idx + 1}`;
          if (!window.confirm(`'${label}'의 기록을 지우고 처음부터 새로 시작할까요?`)) return;
        }
        G.Audio.sfx.uiOk();
        closeNewGameModal(true);
        openNameCreateModal(idx, false);
      };
    });
  }

  function closeNewGameModal(silent = false) {
    if (!newGameModalOpen) return;
    newGameModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  function openNameCreateModal(slotIdx = 0, isFirstTime = false) {
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNewGameModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    nameCreateModalOpen = true;
    const curDiff = (G.state && G.state.difficulty) || 'normal';
    const suggestions = ['하롱이', '지아', '별이', '하늘이', '복숭아'];

    const html = `
      <div class="ui-card" style="max-width:520px;">
        <div class="ui-header">
          <div class="ui-title">✨ 캐릭터 이름 정하기!</div>
          <button class="ui-close-btn" id="name-create-back" type="button">${isFirstTime ? '닫기' : '뒤로'}</button>
        </div>
        <div style="padding:18px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;overflow-y:auto;">
          <canvas id="name-create-dalsu" width="120" height="116" style="width:110px;height:106px;border-radius:20px;background:linear-gradient(180deg,#e0f2fe 0%,#fef9c3 100%);border:3px solid #f59e0b;"></canvas>
          <div style="font-size:16px;font-weight:900;color:#1e293b;text-align:center;">
            하롱이를 뭐라고 부를까요?
          </div>
          <input id="char-name-input" type="text" maxlength="12" placeholder="하롱이" autocomplete="off"
            style="width:100%;max-width:340px;padding:12px 16px;font-size:20px;font-weight:900;text-align:center;border:3.5px solid #ec4899;border-radius:18px;background:#fffdf7;color:#1e293b;outline:none;font-family:var(--font-main);" />
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:7px;">
            ${suggestions.map((nm) => `
              <button class="ui-tab name-chip-btn" data-name="${nm}" style="font-size:16px;padding:6px 12px;" type="button">✨ ${nm}</button>
            `).join('')}
          </div>
          <button id="name-create-go" class="shop-cta-btn cta-owned" style="width:100%;max-width:340px;font-size:18px;padding:13px;margin-top:2px;" type="button">
            🚀 이 이름으로 모험 출발!
          </button>
        </div>
      </div>
    `;
    showOverlay(html);

    // Draw cute live Harong portrait on the name creator card!
    const cv = document.getElementById('name-create-dalsu');
    if (cv && cv.getContext && G.Art && G.Art.drawDalsu) {
      const pctx = cv.getContext('2d');
      pctx.clearRect(0, 0, cv.width, cv.height);
      G.Art.drawDalsu(pctx, 60, 96, {
        state: G.Data.createDefaultState(),
        time: 0.4,
        scale: 1.0,
        facing: 1,
        expression: 'cheer',
        showWeapon: false
      });
    }

    const inputEl = document.getElementById('char-name-input');
    if (inputEl && inputEl.focus) inputEl.focus();

    const submitName = () => {
      const raw = inputEl ? String(inputEl.value || '').trim() : '';
      const chosen = (raw || '하롱이').slice(0, 12);
      const fresh = G.Data.createDefaultState(chosen);
      fresh.difficulty = curDiff;
      G.state = fresh;
      G.Data.saveState(G.state, { slotIdx, manual: true });
      updateHUD();
      G.Audio.sfx.buy();
      closeNameCreateModal(true);
      switchScene('village');
      toast(`✨ '${chosen}'의 새 모험이 시작되었어요!`);
    };

    document.getElementById('name-create-back').onclick = () => {
      G.Audio.sfx.uiBack();
      closeNameCreateModal(true);
      if (!isFirstTime && G.Data.hasAnySave()) openNewGameModal();
      else restoreSceneOverlay();
    };
    document.querySelectorAll('.name-chip-btn').forEach((chip) => {
      chip.onclick = () => {
        if (inputEl) inputEl.value = chip.dataset.name || '';
        G.Audio.sfx.uiMove();
      };
    });
    document.getElementById('name-create-go').onclick = submitName;
    if (inputEl) {
      inputEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          submitName();
        }
      });
    }
  }

  function closeNameCreateModal(silent = false) {
    if (!nameCreateModalOpen) return;
    nameCreateModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  function toggleFullscreen() {
    const now = Date.now();
    if (now - lastFsToggleTs < 240) return;
    lastFsToggleTs = now;

    // 1. ALWAYS allow exiting DOM fullscreen first — even in hybrid environments!
    if (isDomFullscreen()) {
      const finishExit = () => {
        syncFullscreenUI();
        toast('↙️ 원래 화면 크기로 돌아왔어요!');
      };
      try {
        if (document.exitFullscreen) {
          Promise.resolve(document.exitFullscreen()).then(finishExit).catch(() => syncFullscreenUI());
        } else if (document.webkitExitFullscreen) {
          Promise.resolve(document.webkitExitFullscreen()).then(finishExit).catch(() => syncFullscreenUI());
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
          finishExit();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
          finishExit();
        }
      } catch (e) {
        syncFullscreenUI();
      }
      return;
    }

    // 2. In installed PWA / native App Store / Play Store mode, fullscreen is already managed natively by the OS.
    if (isStandaloneApp()) {
      return;
    }

    const el = document.documentElement;
    if (isIOSDevice()) {
      openIosFullscreenModal();
      return;
    }

    const finishEnter = () => {
      syncFullscreenUI();
      toast('⛶ 화면 최대화 완료! 시원하게 즐겨보세요! (⚙️ 설정에서 언제든 원래 화면으로!) ✨', 3200);
    };
    try {
      if (el.requestFullscreen) {
        Promise.resolve(el.requestFullscreen()).then(finishEnter).catch(() => {
          openIosFullscreenModal();
        });
      } else if (el.webkitRequestFullscreen) {
        Promise.resolve(el.webkitRequestFullscreen()).then(finishEnter).catch(() => {
          openIosFullscreenModal();
        });
      } else if (el.mozRequestFullScreen) {
        el.mozRequestFullScreen();
        finishEnter();
      } else if (el.msRequestFullscreen) {
        el.msRequestFullscreen();
        finishEnter();
      } else {
        openIosFullscreenModal();
      }
    } catch (e) {
      openIosFullscreenModal();
    }
  }

  G.toggleFullscreen = toggleFullscreen;
  G.isStandaloneApp = isStandaloneApp;
  G.isDomFullscreen = isDomFullscreen;
  G.shouldShowFullscreenButton = shouldShowFullscreenButton;
  G.isFullscreenActive = isFullscreenActive;
  G.openIosFullscreenModal = openIosFullscreenModal;
  G.openNewGameModal = openNewGameModal;
  G.openNameCreateModal = openNameCreateModal;

  function openInteractiveMapModal() {
    if (currentSceneName !== 'village' && currentSceneName !== 'home') return;
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNewGameModal(true);
    closeNameCreateModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    mapModalOpen = true;

    if (currentSceneName === 'village') {
      const vx = (G.Scenes.village && typeof G.Scenes.village.x === 'number') ? G.Scenes.village.x : 620;
      const spots = [
        { id: 'interior', x: 240,  emoji: '🛋️', name: '인테리어 가게', sub: '방 열기 · 꾸미기', scene: 'interior' },
        { id: 'home',     x: 620,  emoji: '🏡', name: '우리 집',       sub: '옷장 · 요리 · 휴식', scene: 'home' },
        { id: 'cave',     x: 1040, emoji: '⛰️', name: '보물찾기 모험', sub: '4개 세계 탐험!',    scene: 'worldmap' },
        { id: 'shop',     x: 1420, emoji: '🛍️', name: '하롱이 상점',     sub: '옷 · 책 · 펫 · 뽑기', scene: 'shop' },
        { id: 'hospital', x: 1790, emoji: '🏥', name: '튼튼 병원',     sub: '치료 · 간호방 요리', scene: 'hospital' }
      ];
      let nearestId = spots[1].id;
      let bestDist = Infinity;
      spots.forEach((sp) => {
        const d = Math.abs(vx - sp.x);
        if (d < bestDist) { bestDist = d; nearestId = sp.id; }
      });

      const html = `
        <div class="ui-card" style="max-width:780px;">
          <div class="ui-header">
            <div class="ui-title">🗺️ 하롱이 마을 지도</div>
            <button class="ui-close-btn" id="bigmap-close" type="button">닫기</button>
          </div>
          <div class="bigmap-body">
            <div class="bigmap-hint">가고 싶은 곳을 눌러 봐!</div>
            <div class="town-map-road-wrap">
              <div class="town-map-road-line" aria-hidden="true"></div>
              ${spots.map((sp) => {
                const here = sp.id === nearestId;
                return `
                  <button class="map-node-btn ${here ? 'is-here' : ''}" data-spot-scene="${sp.scene}" data-spot-id="${sp.id}" type="button">
                    <span class="map-node-emoji">${sp.emoji}</span>
                    <span class="map-node-name">${sp.name}</span>
                    <span class="map-node-sub">${sp.sub}</span>
                    ${here ? '<span class="map-here-badge">👼 지금 여기!</span>' : '<span class="map-go-badge">바로 가기 →</span>'}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;
      showOverlay(html);
      document.getElementById('bigmap-close').onclick = () => { G.Audio.sfx.uiBack(); closeInteractiveMapModal(); };
      document.querySelectorAll('.map-node-btn[data-spot-scene]').forEach((btn) => {
        btn.onclick = () => {
          const targetScene = btn.dataset.spotScene;
          G.Audio.sfx.uiOk();
          closeInteractiveMapModal(true);
          if (targetScene) switchScene(targetScene);
        };
      });
      return;
    }

    // Home Scene: Large Visual T-Shaped Architectural Floorplan Map!
    const curRoom = (G.Scenes.home && G.Scenes.home.roomId) || 'living';
    const unlocked = (G.state.house && Array.isArray(G.state.house.unlockedRooms)) ? G.state.house.unlockedRooms : ['living'];
    const roomMeta = [
      { id: 'kitchen',  cls: 'fp-room-kitchen',  emoji: '🍳', name: '햇살 주방',   sub: '요리 · 식사',   price: 320 },
      { id: 'living',   cls: 'fp-room-living',   emoji: '🛏️', name: '아늑한 거실', sub: '침대 · 옷장',   price: 0 },
      { id: 'playroom', cls: 'fp-room-playroom', emoji: '🧸', name: '별빛 놀이방', sub: '보물 · 아지트', price: 620 },
      { id: 'garden',   cls: 'fp-room-garden',   emoji: '🌸', name: '하늘 정원',   sub: '꽃그네 · 분수', price: 1000 }
    ];

    const html = `
      <div class="ui-card" style="max-width:740px;">
        <div class="ui-header">
          <div class="ui-title">🗺️ 우리 집 지도 <span class="shop-count-pill">방 ${unlocked.length}/4개</span></div>
          <button class="ui-close-btn" id="bigmap-close" type="button">닫기</button>
        </div>
        <div class="bigmap-body">
          <div class="bigmap-hint">가고 싶은 방을 눌러 봐!</div>
          <div class="house-floorplan-grid">
            ${roomMeta.map((rm) => {
              const isOpen = unlocked.includes(rm.id);
              const here = rm.id === curRoom;
              return `
                <button class="map-node-btn ${rm.cls} ${here ? 'is-here' : ''} ${!isOpen ? 'is-locked' : ''}" data-room-id="${rm.id}" type="button">
                  <span class="map-node-emoji">${rm.emoji}</span>
                  <span class="map-node-name">${rm.name}</span>
                  <span class="map-node-sub">${rm.sub}</span>
                  ${here
                    ? '<span class="map-here-badge">👼 지금 여기!</span>'
                    : isOpen
                      ? '<span class="map-go-badge">바로 이동 →</span>'
                      : `<span class="map-lock-badge">🔒 열기 (${rm.price}원)</span>`}
                </button>
              `;
            }).join('')}
            <div class="fp-conn-h fp-conn-west" aria-hidden="true"></div>
            <div class="fp-conn-h fp-conn-east" aria-hidden="true"></div>
            <div class="fp-conn-v fp-conn-south" aria-hidden="true"></div>
          </div>
          <div style="display:flex;justify-content:center;padding-top:4px;">
            <button id="bigmap-go-village" class="ui-tab" style="background:#dcfce7;border-color:#16a34a;color:#166534;padding:8px 18px;font-size:16px;" type="button">
              🌳 마을로
            </button>
          </div>
        </div>
      </div>
    `;
    showOverlay(html);
    document.getElementById('bigmap-close').onclick = () => { G.Audio.sfx.uiBack(); closeInteractiveMapModal(); };
    document.getElementById('bigmap-go-village').onclick = () => {
      G.Audio.sfx.uiOk();
      closeInteractiveMapModal(true);
      switchScene('village', { spawnAt: 'home' });
    };
    document.querySelectorAll('.map-node-btn[data-room-id]').forEach((btn) => {
      btn.onclick = () => {
        const rid = btn.dataset.roomId;
        G.Audio.sfx.uiOk();
        closeInteractiveMapModal(true);
        if (G.Scenes.home && G.Scenes.home.switchRoom && rid !== curRoom) {
          G.Scenes.home.switchRoom(rid);
        }
      };
    });
  }

  function closeInteractiveMapModal(silent = false) {
    if (!mapModalOpen) return;
    mapModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  G.openInteractiveMapModal = openInteractiveMapModal;

  function openSettingsModal() {
    closePadModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNewGameModal(true);
    closeNameCreateModal(true);
    closeInteractiveMapModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    settingsModalOpen = true;
    const curDiff = (G.state && G.state.difficulty) || 'normal';
    const soundOn = G.Audio.isEnabled();
    const touchShown = touchControlsPref;
    const padConnected = G.Input && G.Input.isGamepadConnected && G.Input.isGamepadConnected();
    const diffList = (G.Data && G.Data.DIFFICULTIES) ? G.Data.DIFFICULTIES : [];
    const curDiffCfg = (G.Data && G.Data.getDifficultyConfig) ? G.Data.getDifficultyConfig(G.state) : (diffList[1] || { desc: '' });
    const inAdv = isAdventureScene(currentSceneName);
    const isFs = isDomFullscreen();
    const onTitle = currentSceneName === 'title';
    const showFsBtn = shouldShowFullscreenButton();
    const showTitleBtn = !onTitle;
    const heroBtnCount = (showTitleBtn ? 1 : 0) + (showFsBtn ? 1 : 0);

    const html = `
      <div class="ui-card" style="max-width:660px;">
        <div class="ui-header">
          <div class="ui-title">⚙️ 설정 <span class="shop-count-pill">v${(G.Data && G.Data.APP_VERSION) || '1.6'}</span></div>
          <button class="ui-close-btn" id="settings-close" type="button">닫기</button>
        </div>
        <div style="padding:14px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:12px;">
          ${heroBtnCount > 0 ? `
            <!-- 1. TOP PRIMARY HERO ACTIONS: 메인화면 돌아가기 + (브라우저 전용) 화면 최대화 -->
            <div class="settings-hero-row ${heroBtnCount === 1 ? 'single-hero' : ''}">
              ${showTitleBtn ? `
                <button id="set-title-btn" class="settings-hero-btn hero-home" type="button">
                  <span class="hero-ico">🏠</span>
                  <span class="hero-txt">첫 화면</span>
                </button>
              ` : ''}
              ${showFsBtn ? `
                <button id="set-fs-btn" class="settings-hero-btn ${isFs ? 'hero-fs-on' : 'hero-fs'}" type="button">
                  <span class="hero-ico">${isFs ? '↙️' : '⛶'}</span>
                  <span class="hero-txt">${isFs ? '전체화면 끄기' : '전체화면'}</span>
                </button>
              ` : ''}
            </div>
          ` : ''}
          ${inAdv ? `
            <button id="set-village-btn" class="settings-sub-hero-btn" type="button">
              🏡 마을로 가기
            </button>
          ` : ''}

          <!-- 2. COMPACT DIFFICULTY ADJUSTMENT -->
          <div class="settings-diff-box">
            <div style="font-size:16px;font-weight:900;color:#334155;margin-bottom:7px;">🎯 난이도</div>
            <div class="diff-pill-row">
              ${diffList.map((d) => {
                const active = d.id === curDiff;
                const shortName = d.id === 'easy' ? '쉬움' : d.id === 'normal' ? '보통' : '도전';
                return `
                  <button class="diff-pill-btn ${active ? 'active' : ''}" data-diff="${d.id}" type="button"
                    style="${active ? `border-color:${d.color};background:${d.bg};color:${d.color};` : ''}">
                    ${active ? '✓ ' : ''}${d.emoji} ${shortName}
                  </button>
                `;
              }).join('')}
            </div>
            <div class="diff-cur-desc">${curDiffCfg.emoji || ''} ${curDiffCfg.desc || ''}</div>
          </div>

          <!-- 3. SECONDARY UTILITIES -->
          <div style="display:flex;flex-wrap:wrap;gap:7px;padding-top:8px;border-top:2px dashed #cbd5e1;">
            <button id="set-sound-btn" class="ui-tab ${soundOn ? 'active' : ''}" type="button">
              ${soundOn ? '🔊 소리: 켜짐' : '🔇 소리: 꺼짐'}
            </button>
            <button id="set-save-btn" class="ui-tab" type="button">💾 저장 기록</button>
            <button id="set-touch-btn" class="ui-tab ${touchShown ? 'active' : ''}" type="button">
              ${touchShown ? '📱 버튼 켜짐' : '📱 버튼 숨김'}
            </button>
            <button id="set-pad-btn" class="ui-tab ${padConnected ? 'active' : ''}" type="button">
              ${padConnected ? '🎮 게임패드 연결됨' : '🎮 게임패드 설정'}
            </button>
          </div>
          <div style="text-align:right;font-size:16px;font-weight:900;color:#64748b;">
            🌟 하롱이의 모험 v${(G.Data && G.Data.APP_VERSION) || '1.6'}
          </div>
        </div>
      </div>
    `;
    showOverlay(html);

    document.getElementById('settings-close').onclick = () => { G.Audio.sfx.uiBack(); closeSettingsModal(); };
    document.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.onclick = () => {
        const nextId = btn.dataset.diff;
        G.state.difficulty = nextId;
        if (nextId === 'easy') G.stageFailCounts = {};
        if (G.Data.hasAnySave()) G.Data.saveState(G.state, { manual: true });
        updateHUD();
        const cfg = G.Data.getDifficultyConfig(G.state);
        G.Audio.sfx.buy();
        toast(`${cfg.emoji} 난이도를 '${cfg.name}'으로 바꿨어요!`);
        openSettingsModal();
      };
    });
    document.getElementById('set-sound-btn').onclick = () => {
      const next = !G.Audio.isEnabled();
      G.Audio.setEnabled(next);
      G.state.soundOn = next;
      G.Data.saveState(G.state);
      if (next) { G.Audio.unlock(); G.Audio.sfx.uiOk(); }
      openSettingsModal();
    };
    const setFsBtn = document.getElementById('set-fs-btn');
    if (setFsBtn) {
      setFsBtn.onclick = () => {
        G.Audio.sfx.uiOk();
        closeSettingsModal(true);
        toggleFullscreen();
      };
    }
    document.getElementById('set-touch-btn').onclick = () => {
      touchControlsPref = !touchControlsPref;
      syncHudVisibility(currentSceneName);
      G.Audio.sfx.uiOk();
      openSettingsModal();
    };
    document.getElementById('set-pad-btn').onclick = () => { G.Audio.sfx.uiOk(); openPadModal(); };
    document.getElementById('set-save-btn').onclick = () => { G.Audio.sfx.uiOk(); openSaveManager(); };
    const vilBtn = document.getElementById('set-village-btn');
    if (vilBtn) {
      vilBtn.onclick = () => {
        G.Audio.sfx.uiBack();
        closeSettingsModal(true);
        G.Data.saveState(G.state);
        switchScene('village', { spawnAt: 'cave' });
      };
    }
    const titleBtn = document.getElementById('set-title-btn');
    if (titleBtn) {
      titleBtn.onclick = () => {
        G.Audio.sfx.uiBack();
        closeSettingsModal(true);
        if (G.Data.hasAnySave()) G.Data.saveState(G.state, { silent: true });
        switchScene('title');
      };
    }
  }

  function closeSettingsModal(silent = false) {
    if (!settingsModalOpen) return;
    settingsModalOpen = false;
    hideOverlay();
    if (!silent) restoreSceneOverlay();
  }

  G.openSettingsModal = openSettingsModal;

  function switchScene(name, opts) {
    const next = G.Scenes[name];
    if (!next) return;
    closePadModal(true);
    closeSettingsModal(true);
    closePauseModal(true);
    closeDefeatAdviceModal(true);
    closeIosFullscreenModal(true);
    closeNewGameModal(true);
    closeNameCreateModal(true);
    closeInteractiveMapModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    if (G.Input && G.Input.set360Mode) G.Input.set360Mode(false);
    // Safety-first: ALWAYS clear any temporary dynamic Focus Mode before entering the next scene!
    dynamicFocusMode = false;
    document.getElementById('app').dataset.scene = name;
    if (toastTimer && currentSceneName) {
      clearTimeout(toastTimer);
      toastTimer = null;
      document.getElementById('toast-box').classList.add('hidden');
    }
    currentSceneName = name;
    currentScene = next;
    syncHudVisibility(name);
    updateHUD();
    if (typeof currentScene.enter === 'function') {
      currentScene.enter(opts || {});
    }
  }

  G.switchScene = switchScene;

  function openPadModal() {
    closeSettingsModal(true);
    if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close(true);
    padModalOpen = true;
    const isDinput = G.Input.isDinputMode();
    const inAdventure = currentSceneName === 'cave' || currentSceneName === 'ride' || currentSceneName === 'ski' || currentSceneName === 'boat';
    const html = `
      <div class="ui-card" style="max-width:720px;">
        <div class="ui-header">
          <div class="ui-title">🎮 게임패드 테스트 & 설정</div>
          <button class="ui-close-btn" id="pad-modal-close" type="button">닫기</button>
        </div>
        <div style="padding:16px 20px;overflow-y:auto;">
          <div id="pad-info-line" style="font-weight:800;font-size:16px;margin-bottom:8px;">
            연결된 컨트롤러 확인 중... (게임패드 버튼을 아무거나 한 번 눌러보세요!)
          </div>
          <div style="font-size:16px;color:#475569;line-height:1.5;margin-bottom:10px;">
            • 대부분의 USB·블루투스 게임패드는 기본 <b>표준 모드 (XInput)</b>에서 바로 동작해요.<br/>
            • 만약 확인/공격 버튼 위치가 다르게 눌린다면 아래 <b>모드 전환</b> 버튼을 눌러보세요!
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <button id="btn-rumble-test" class="ui-tab active" type="button">📳 게임패드 진동 테스트</button>
            <button id="btn-dinput-toggle" class="ui-tab" type="button">🔄 현재 모드: ${isDinput ? '호환 모드 (D-Input)' : '표준 모드 (XInput)'}</button>
            ${inAdventure || currentSceneName === 'worldmap' || currentSceneName === 'gatekeeper' || currentSceneName === 'camping' ? '<button id="btn-go-village" class="ui-tab" type="button">🏡 마을로 돌아가기</button>' : ''}
            ${localDevMode ? '<button id="btn-dev-money" class="ui-tab" style="background:#fef3c7;border-color:#d97706;color:#92400e;" type="button">🧪 테스트 +5,000원</button><button id="btn-dev-hurt" class="ui-tab" style="background:#ffe4e6;border-color:#e11d48;color:#9f1239;" type="button">🩹 테스트 다치기(-4)</button><button id="btn-dev-cook" class="ui-tab" style="background:#fce7f3;border-color:#db2777;color:#9d174d;" type="button">🍓 요리 재료·레시피 채우기</button><button id="btn-dev-unlock" class="ui-tab" style="background:#dcfce7;border-color:#16a34a;color:#166534;" type="button">🗺️ 모든 스테이지·엔딩 해금</button><button id="btn-dev-craft" class="ui-tab" style="background:#f3e8ff;border-color:#9333ea;color:#6b21a8;" type="button">💎 보물재료·공방레시피 채우기</button><button id="btn-dev-clam" class="ui-tab" style="background:#e0f2fe;border-color:#0284c7;color:#0369a1;" type="button">🐚 울보조개 수문장 바로가기</button><button id="btn-dev-camp" class="ui-tab" style="background:#fef9c3;border-color:#ca8a04;color:#854d0e;" type="button">🏕️ 캠핑 이벤트 바로보기</button>' : ''}
            ${localDevMode && inAdventure ? '<button id="btn-dev-super" class="ui-tab" style="background:#e0f2fe;border-color:#0284c7;color:#0369a1;" type="button">⚡ 슈퍼 박사 변신 테스트</button>' : ''}
            <button id="btn-reset-save" class="ui-close-btn" type="button" style="margin-left:auto;">🗑️ 처음부터 다시 시작</button>
          </div>
          <div class="pad-grid" id="pad-live-grid">
            <div class="pad-cell" data-act="up">▲ 위</div>
            <div class="pad-cell" data-act="down">▼ 아래</div>
            <div class="pad-cell" data-act="left">◀ 왼쪽</div>
            <div class="pad-cell" data-act="right">▶ 오른쪽</div>
            <div class="pad-cell" data-act="confirm">★ 확인/점프</div>
            <div class="pad-cell" data-act="cancel">↩ 뒤로/슬라이드</div>
            <div class="pad-cell" data-act="action">✨ 무기/포즈</div>
            <div class="pad-cell" data-act="special">♥ 회복/우리집</div>
            <div class="pad-cell" data-act="prevTab">LB 이전탭</div>
            <div class="pad-cell" data-act="nextTab">RB 다음탭</div>
          </div>
          <div id="pad-raw-debug" style="margin-top:10px;font-size:16px;color:#64748b;"></div>
        </div>
      </div>
    `;
    showOverlay(html);

    document.getElementById('pad-modal-close').onclick = () => closePadModal();
    document.getElementById('btn-rumble-test').onclick = () => {
      G.Input.vibrate(320, 0.6, 0.8);
      G.Audio.sfx.uiOk();
      toast('📳 게임패드 진동 신호를 보냈어요!');
    };
    document.getElementById('btn-dinput-toggle').onclick = () => {
      G.Input.setDinputMode(!G.Input.isDinputMode());
      G.Audio.sfx.uiOk();
      openPadModal();
    };
    const goVillageBtn = document.getElementById('btn-go-village');
    if (goVillageBtn) {
      goVillageBtn.onclick = () => {
        G.Audio.sfx.uiBack();
        closePadModal(true);
        switchScene('village', { spawnAt: 'cave' });
      };
    }
    const devMoneyBtn = document.getElementById('btn-dev-money');
    if (devMoneyBtn) {
      devMoneyBtn.onclick = () => {
        G.state.money += 5000;
        G.Data.saveState(G.state, { manual: true });
        updateHUD();
        G.Audio.sfx.buy();
        toast(`🧪 테스트 자금 +5,000원 지급! (보유 ${G.state.money}원)`);
      };
    }
    const devHurtBtn = document.getElementById('btn-dev-hurt');
    if (devHurtBtn) {
      devHurtBtn.onclick = () => {
        G.state.energy = Math.max(1, G.state.energy - 4);
        G.Data.saveState(G.state);
        updateHUD();
        G.Audio.sfx.hurt();
        toast(`🩹 밴드/병원 테스트용으로 에너지를 -4 줄였어요! (${G.state.energy}/${G.state.maxEnergy})`);
      };
    }
    const devCookBtn = document.getElementById('btn-dev-cook');
    if (devCookBtn) {
      devCookBtn.onclick = () => {
        const k = G.state.kitchen;
        G.Data.INGREDIENTS.forEach((ing) => { k.ingredients[ing.id] = (k.ingredients[ing.id] || 0) + 3; });
        G.Data.RECIPES.forEach((r) => { if (!k.unlockedRecipes.includes(r.id)) k.unlockedRecipes.push(r.id); });
        G.Data.saveState(G.state, { manual: true });
        G.Audio.sfx.buy();
        toast('🍓 모든 요리 레시피와 재료(+3개씩)를 테스트용으로 채웠어요!');
      };
    }
    const devUnlockBtn = document.getElementById('btn-dev-unlock');
    if (devUnlockBtn) {
      devUnlockBtn.onclick = () => {
        const adv = G.state.adventure;
        adv.highestUnlocked = G.Data.STAGES.length - 1;
        adv.clearedStages = G.Data.STAGES.map((st) => st.id);
        G.Data.saveState(G.state, { manual: true });
        G.Audio.sfx.buy();
        toast('🗺️ 4개 세계 8개 스테이지와 보물섬 엔딩, Lv.1~5 박사책을 모두 해금했어요!');
      };
    }
    const devCraftBtn = document.getElementById('btn-dev-craft');
    if (devCraftBtn) {
      devCraftBtn.onclick = () => {
        G.Data.WORLD_GEMS.forEach((g) => G.Data.grantWorldGem(G.state, g.id));
        G.Data.CRAFT_RECIPES.forEach((r) => {
          if (!G.state.crafting.unlockedRecipes.includes(r.id)) G.state.crafting.unlockedRecipes.push(r.id);
        });
        G.Data.saveState(G.state, { manual: true });
        G.Audio.sfx.craftDone();
        toast('💎 영구 보물 재료 4종 + 보물 공방 레시피 12종을 모두 채웠어요! 상점 [🔨 보물공방]에서 바로 만들어 보세요!');
      };
    }
    const devClamBtn = document.getElementById('btn-dev-clam');
    if (devClamBtn) {
      devClamBtn.onclick = () => {
        closePadModal(true);
        G.Audio.sfx.uiOk();
        switchScene('gatekeeper', { stage: G.Data.STAGES[7], coinsEarned: 50 });
      };
    }
    const devCampBtn = document.getElementById('btn-dev-camp');
    if (devCampBtn) {
      devCampBtn.onclick = () => {
        closePadModal(true);
        G.Audio.sfx.uiOk();
        const st = G.Data.STAGES[Math.floor(Math.random() * G.Data.STAGES.length)];
        switchScene('camping', { stage: st, previewOnly: true });
      };
    }
    const devSuperBtn = document.getElementById('btn-dev-super');
    if (devSuperBtn) {
      devSuperBtn.onclick = () => {
        closePadModal(true);
        if (currentSceneName === 'cave' && G.Scenes.cave.triggerSuperCutin) {
          G.Scenes.cave.triggerSuperCutin();
        } else if (currentSceneName === 'ride' || currentSceneName === 'ski' || currentSceneName === 'boat') {
          const evolved = G.state.smartLevel;
          const sc = G.Scenes[currentSceneName];
          if (sc.seatbeltCutin !== undefined) sc.seatbeltCutin = null;
          if (sc.levelUpCards !== undefined) sc.levelUpCards = null;
          sc.cutin = { timer: 0, duration: 1.15, level: Math.max(1, evolved), nextDuration: 8 };
          G.Audio.sfx.superTransform();
          G.Input.vibrate(420, 0.75, 0.9);
        }
      };
    }
    document.getElementById('btn-reset-save').onclick = () => {
      if (window.confirm('하롱이의 돈, 옷, 책 기록을 모두 초기화하고 처음부터 시작할까요?')) {
        G.state = G.Data.resetState();
        updateHUD();
        closePadModal(true);
        switchScene('title');
        toast('✨ 처음부터 새로 시작합니다!');
      }
    };

    if (padModalTimer) clearInterval(padModalTimer);
    padModalTimer = setInterval(() => {
      if (!padModalOpen) return;
      const info = document.getElementById('pad-info-line');
      const raw = G.Input.getRawPad();
      if (info) {
        setElIcons(info, G.Input.isGamepadConnected()
          ? `✅ 연결됨: ${G.Input.getGamepadName()}`
          : '🔌 컨트롤러 대기 중... 게임패드의 아무 버튼이나 눌러보세요!');
      }
      document.querySelectorAll('#pad-live-grid .pad-cell').forEach((cell) => {
        const act = cell.dataset.act;
        cell.classList.toggle('lit', !!G.Input.held[act]);
      });
      const dbg = document.getElementById('pad-raw-debug');
      if (dbg && raw.buttons && raw.buttons.length) {
        const pressed = raw.buttons.map((v, i) => (v ? `B${i}` : null)).filter(Boolean);
        dbg.textContent = `눌린 버튼 번호: ${pressed.length ? pressed.join(', ') : '없음'} | 스틱: [${(raw.axes || []).slice(0, 2).join(', ')}]`;
      }
    }, 60);
  }

  function closePadModal(silent = false) {
    if (!padModalOpen) return;
    padModalOpen = false;
    if (padModalTimer) {
      clearInterval(padModalTimer);
      padModalTimer = null;
    }
    hideOverlay();
    // Re-render scene overlay if Shop, Hospital, or Wardrobe was open!
    if (!silent) restoreSceneOverlay();
  }

  function bindHudTap(el, handler) {
    if (!el) return;
    let lastTap = 0;
    const fire = (ev) => {
      const now = Date.now();
      if (now - lastTap < 280) return;
      lastTap = now;
      if (ev && ev.stopPropagation) ev.stopPropagation();
      G.Audio.unlock();
      handler();
    };
    el.addEventListener('touchend', (ev) => {
      if (ev.cancelable) ev.preventDefault();
      fire(ev);
    }, { passive: false });
    el.addEventListener('click', fire);
  }

  function setupTopButtons() {
    const mapBtn = document.getElementById('btn-map');
    const pauseBtn = document.getElementById('btn-pause');
    const settingsBtn = document.getElementById('btn-settings');
    const saveBtn = document.getElementById('btn-save');
    const soundBtn = document.getElementById('btn-sound');
    const padBtn = document.getElementById('btn-pad-test');
    const touchBtn = document.getElementById('btn-touch-toggle');
    const touchEl = document.getElementById('touch-controls');

    bindHudTap(mapBtn, () => {
      if (mapModalOpen) closeInteractiveMapModal();
      else openInteractiveMapModal();
    });

    bindHudTap(pauseBtn, () => {
      if (pauseModalOpen) closePauseModal();
      else openPauseModal();
    });

    bindHudTap(settingsBtn, () => {
      if (settingsModalOpen) closeSettingsModal();
      else openSettingsModal();
    });

    bindHudTap(saveBtn, () => {
      if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close();
      else openSaveManager();
    });

    const syncSoundIcon = () => {
      if (soundBtn) setElIcons(soundBtn, G.Audio.isEnabled() ? '🔊' : '🔇');
    };
    G.Audio.setEnabled(G.state.soundOn !== false);
    syncSoundIcon();

    if (soundBtn) {
      soundBtn.onclick = () => {
        const next = !G.Audio.isEnabled();
        G.Audio.setEnabled(next);
        G.state.soundOn = next;
        G.Data.saveState(G.state);
        syncSoundIcon();
        if (next) {
          G.Audio.unlock();
          G.Audio.sfx.uiOk();
        }
        toast(next ? '🔊 소리가 켜졌어요!' : '🔇 소리가 꺼졌어요!');
      };
    }

    if (padBtn) {
      padBtn.onclick = () => {
        G.Audio.unlock();
        if (padModalOpen) closePadModal();
        else openPadModal();
      };
    }

    // Auto-enable touch controls preference on mobile/tablet touch devices (hidden on Title/Ending!)
    const isTouchDevice = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints > 0);
    touchControlsPref = !!isTouchDevice;
    if (touchBtn && touchEl) {
      touchBtn.onclick = () => {
        touchControlsPref = !touchControlsPref;
        syncHudVisibility(currentSceneName);
        toast(touchControlsPref ? '📱 화면 버튼 켜짐!' : '📱 화면 버튼 숨김!');
      };
    }
  }

  function updateGamepadStatusChip(connected, name) {
    const chip = document.getElementById('gamepad-status');
    const txt = document.getElementById('gamepad-status-text');
    if (chip && txt) {
      chip.classList.toggle('connected', connected);
      chip.classList.toggle('disconnected', !connected);
      setElIcons(txt, connected ? '🎮 게임패드 연결됨' : '키보드 / 터치');
    }
    if (connected) {
      toast(`🎮 게임패드가 연결되었어요! (${name.slice(0, 22)})`);
    } else {
      toast('🔌 게임패드 연결이 끊겼어요. 키보드나 화면 터치로 계속할 수 있어요!');
    }
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    G.Input.update(dt);

    if (G.Input.justPressed.pause) {
      if (G.SaveUI && G.SaveUI.isOpen()) G.SaveUI.close();
      else if (mapModalOpen) closeInteractiveMapModal();
      else if (iosFsModalOpen) closeIosFullscreenModal();
      else if (nameCreateModalOpen) closeNameCreateModal();
      else if (newGameModalOpen) closeNewGameModal();
      else if (defeatAdviceOpen) closeDefeatAdviceModal();
      else if (pauseModalOpen) closePauseModal();
      else if (settingsModalOpen) closeSettingsModal();
      else if (padModalOpen) closePadModal();
      else if (isAdventureScene(currentSceneName)) openPauseModal();
      else openSettingsModal();
    }

    const modalBlocking = padModalOpen || settingsModalOpen || pauseModalOpen || defeatAdviceOpen || iosFsModalOpen || newGameModalOpen || nameCreateModalOpen || mapModalOpen || (G.SaveUI && G.SaveUI.isOpen());
    if (G.SaveUI && G.SaveUI.isOpen()) {
      G.SaveUI.updateInput();
    } else if (!modalBlocking && currentScene) {
      if (typeof currentScene.update === 'function') currentScene.update(dt);
      // Track play time gently while in-game
      if (currentSceneName !== 'title' && G.state) {
        playTimeAccum += dt;
        autoFlushAccum += dt;
        if (playTimeAccum >= 1) {
          const whole = Math.floor(playTimeAccum);
          G.state.playTimeSec = (G.state.playTimeSec || 0) + whole;
          playTimeAccum -= whole;
        }
        if (autoFlushAccum >= 30) {
          autoFlushAccum = 0;
          G.Data.saveState(G.state, { silent: true });
        }
      }
    }

    if (ctx && currentScene && typeof currentScene.draw === 'function') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      currentScene.draw(ctx);
    }

    requestAnimationFrame(tick);
  }

  function boot() {
    if (G.Icons && G.Icons.installCanvasHook) G.Icons.installCanvasHook();
    G.state = G.Data.peekState();
    G.Data.setOnSaveListener((slotIdx, saved, manual) => {
      flashAutoSave(manual);
    });
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    if (G.Icons && G.Icons.upgradeDomElement) {
      G.Icons.upgradeDomElement(document.getElementById('stage-wrap'));
    }
    G.Input.init(updateGamepadStatusChip);
    setupTopButtons();
    updateHUD();
    if (G.Data.consumePreV1MigrationNotice && G.Data.consumePreV1MigrationNotice()) {
      toast(`✨ 하롱이의 모험 v${G.Data.APP_VERSION} 정식 업데이트! 새로운 돈 밸런스에 맞춰 기존 보유 돈이 200원으로 초기화되었어요!`, 4600);
    }

    // Protect progress when closing tab or switching apps on mobile (only if actively saved!)
    window.addEventListener('beforeunload', () => {
      if (G.state && currentSceneName !== 'title' && G.Data.hasAnySave()) G.Data.saveState(G.state, { silent: true });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && G.state && currentSceneName !== 'title' && G.Data.hasAnySave()) {
        G.Data.saveState(G.state, { silent: true });
      } else if (document.visibilityState === 'visible') {
        syncFullscreenUI();
        if (swRegistration && currentSceneName === 'title' && typeof swRegistration.update === 'function') {
          swRegistration.update().catch(() => {});
        }
      }
    });

    // Keep Exit-Fullscreen pill & open Settings modal strictly in sync with browser fullscreen state!
    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((evName) => {
      document.addEventListener(evName, () => {
        syncFullscreenUI();
      });
    });

    // Pointer / tap support on canvas
    canvas.addEventListener('pointerdown', (ev) => {
      G.Audio.unlock();
      if (padModalOpen || settingsModalOpen || pauseModalOpen || defeatAdviceOpen || iosFsModalOpen || newGameModalOpen || nameCreateModalOpen || mapModalOpen || (G.SaveUI && G.SaveUI.isOpen())) return;
      const rect = canvas.getBoundingClientRect();
      const cx = ((ev.clientX - rect.left) / rect.width) * canvas.width;
      const cy = ((ev.clientY - rect.top) / rect.height) * canvas.height;
      if (currentScene && typeof currentScene.onCanvasClick === 'function') {
        currentScene.onCanvasClick(cx, cy);
      }
    });

    // Register offline PWA service worker when hosted over http/https (updateViaCache: 'none' avoids stale SW!)
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => { swRegistration = reg; })
        .catch(() => {});
    }

    // Check if running on local home dev server (enables dev test helpers; hidden on public static hosting)
    G.Data.checkLanSyncAvailable().then((avail) => {
      localDevMode = !!avail;
      if (!avail) return;
      // One-time test fund & cooking pantry grant for Save Slot 2 (index 1) on local dev server!
      const slots = G.Data.getAllSlots();
      const s2 = slots[1];
      if (s2 && (!s2.extra || !s2.extra.testGrant1 || !s2.extra.testGrantKitchen)) {
        if (!s2.extra || !s2.extra.testGrant1) s2.money = Math.max(s2.money, 10000);
        if (!s2.extra || !s2.extra.testGrantKitchen) {
          G.Data.INGREDIENTS.forEach((ing) => { s2.kitchen.ingredients[ing.id] = Math.max(3, s2.kitchen.ingredients[ing.id] || 0); });
          G.Data.RECIPES.forEach((r) => { if (!s2.kitchen.unlockedRecipes.includes(r.id)) s2.kitchen.unlockedRecipes.push(r.id); });
        }
        s2.extra = Object.assign({}, s2.extra, { testGrant1: true, testGrantKitchen: true });
        G.Data.saveState(s2, { slotIdx: 1, silent: true, keepActiveSlot: true });
        if (G.Data.getActiveSlotIndex() === 1) {
          G.state = G.Data.loadState(1);
          updateHUD();
          toast('🧪 2번 테스트 슬롯에 테스트 자금과 요리 재료·레시피가 준비되었어요!');
        }
      }
    });

    switchScene('title');
    requestAnimationFrame(tick);
  }

  window.addEventListener('DOMContentLoaded', boot);
})(window.DalsuGame);
