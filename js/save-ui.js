window.DalsuGame = window.DalsuGame || {};

(function (G) {
  let open = false;
  let selectedSlot = 0;
  let confirmDeleteSlot = -1;
  let lanReady = false;
  let animRaf = null;
  let animTime = 0;
  let onCloseCallback = null;

  function isOpen() {
    return open;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function drawSlotPortraits() {
    if (!open) return;
    animTime += 0.035;
    const slots = G.Data.getAllSlots();
    for (let i = 0; i < G.Data.SLOT_COUNT; i++) {
      const cv = document.getElementById(`save-slot-canvas-${i}`);
      if (!cv) continue;
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, cv.width, cv.height);
      const st = slots[i];
      if (st) {
        G.Art.drawDalsu(ctx, 56, 98, {
          state: st,
          time: animTime + i,
          scale: 0.78,
          facing: 1,
          expression: i === selectedSlot ? 'cheer' : 'happy',
          showWeapon: st.weapon && st.weapon !== 'none'
        });
      } else {
        ctx.save();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '900 32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✨', 56, 46);
        ctx.font = '800 13px "Malgun Gothic", sans-serif';
        ctx.fillText('빈 슬롯', 56, 78);
        ctx.restore();
      }
    }
    animRaf = requestAnimationFrame(drawSlotPortraits);
  }

  function stopPortraitLoop() {
    if (animRaf) {
      cancelAnimationFrame(animRaf);
      animRaf = null;
    }
  }

  function render() {
    const store = G.Data.getSaveStore();
    const activeIdx = store.activeSlot;
    const slots = store.slots;
    const selData = slots[selectedSlot];

    const slotCardsHtml = slots.map((st, idx) => {
      const isAct = !!st && idx === activeIdx;
      const isSel = idx === selectedSlot;
      const dressCount = st
        ? (st.ownedOutfits.length - 1) + (st.ownedWings.length - 1) + (st.ownedAccessories.length - 1)
        : 0;
      return `
        <button class="save-slot-card ${isSel ? 'selected' : ''} ${isAct ? 'active-slot' : ''} ${!st ? 'empty-slot' : ''}" data-slot="${idx}" type="button">
          <div class="save-slot-top">
            <span class="save-slot-num">슬롯 ${idx + 1}</span>
            ${isAct ? '<span class="save-badge-active">플레이 중</span>' : st ? `<span class="save-badge-time">${G.Data.formatSaveTime(st.updatedAt)}</span>` : '<span class="save-badge-empty">비어 있음</span>'}
          </div>
          <div class="save-slot-main">
            <canvas id="save-slot-canvas-${idx}" class="save-slot-canvas" width="112" height="112"></canvas>
            <div class="save-slot-info">
              <div class="save-slot-name">${st ? escapeHtml(st.slotName) : G.Data.DEFAULT_SLOT_NAMES[idx]}</div>
              ${st ? `
                <div class="save-stat-grid">
                  <span>🪙 ${st.money}개</span>
                  <span>💚 ${st.energy}/${st.maxEnergy}</span>
                  <span>💡 Lv.${st.smartLevel}</span>
                  <span>⛰️ ${st.cavesCleared}회</span>
                  <span>👗 ${dressCount}개</span>
                  <span>⏱️ ${G.Data.formatPlayTime(st.playTimeSec)}</span>
                </div>
              ` : `
                <div class="save-empty-desc">새 모험 시작</div>
              `}
            </div>
          </div>
        </button>
      `;
    }).join('');

    const html = `
      <div class="ui-card save-card">
        <div class="ui-header">
          <div class="ui-title">💾 저장 기록</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="ui-tab active" id="save-quick-now" type="button">💾 지금 저장</button>
            <button class="ui-close-btn" id="save-modal-close" type="button">닫기</button>
          </div>
        </div>
        <div class="save-body">
          <div class="save-slots-row">
            ${slotCardsHtml}
          </div>

          <div class="save-actions-panel">
            <div class="save-actions-group">
              <button class="ui-tab active" id="save-act-play" type="button">
                ${selData ? `▶ 슬롯 ${selectedSlot + 1} (${escapeHtml(selData.slotName)}) 플레이` : `✨ 슬롯 ${selectedSlot + 1} 새 모험 시작`}
              </button>
              <button class="ui-tab" id="save-act-write" type="button">💾 슬롯 ${selectedSlot + 1}에 지금 상태 저장</button>
              <button class="ui-tab" id="save-act-rename" type="button">✏️ 이름 바꾸기</button>
              ${selData ? '<button class="ui-tab" id="save-act-copy" type="button">📋 다른 슬롯에 복사</button>' : ''}
              ${selData ? `<button class="ui-close-btn" id="save-act-delete" type="button" ${confirmDeleteSlot === selectedSlot ? 'style="background:#dc2626;color:#fff;border-color:#7f1d1d;"' : ''}>${confirmDeleteSlot === selectedSlot ? '⚠️ 정말 삭제? (한 번 더 누르기!)' : '🗑️ 슬롯 비우기'}</button>` : ''}
            </div>

            <div class="save-transfer-bar">
              <span class="save-transfer-label">📦 기록 옮기기</span>
              <button class="mini-act-btn" id="save-export-file" type="button" ${selData ? '' : 'disabled'}>📥 파일 저장 (.json)</button>
              <button class="mini-act-btn" id="save-import-file" type="button">📤 파일 불러오기</button>
              <button class="mini-act-btn" id="save-export-code" type="button" ${selData ? '' : 'disabled'}>🔑 백업 코드 복사</button>
              <button class="mini-act-btn" id="save-import-code" type="button">📋 코드 불러오기</button>
${"" /* dev:start */}              ${lanReady ? `
                <button class="mini-act-btn lan-btn" id="save-lan-push" type="button">☁️ 집 Wi-Fi 서버에 저장</button>
                <button class="mini-act-btn lan-btn" id="save-lan-pull" type="button">☁️ 집 Wi-Fi 서버에서 가져오기</button>
              ` : ''}
${"" /* dev:end */}              <input id="save-file-input" type="file" accept=".json,application/json" style="display:none;" />
            </div>
          </div>
        </div>
      </div>
    `;

    G.UI.showOverlay(html);
    stopPortraitLoop();
    drawSlotPortraits();
    bindEvents();
  }

  function bindEvents() {
    const closeBtn = document.getElementById('save-modal-close');
    if (closeBtn) closeBtn.onclick = () => close();

    const quickNow = document.getElementById('save-quick-now');
    if (quickNow) {
      quickNow.onclick = () => {
        if (!G.Data.saveState(G.state, { manual: true })) return;
        G.Audio.sfx.buy();
        G.UI.toast(`💾 슬롯 ${G.Data.getActiveSlotIndex() + 1} (${G.state.slotName}) 저장 완료!`);
        render();
      };
    }

    document.querySelectorAll('.save-slot-card').forEach((card) => {
      card.onclick = () => {
        const idx = Number(card.dataset.slot);
        if (selectedSlot === idx) {
          playSelectedSlot();
        } else {
          selectedSlot = idx;
          confirmDeleteSlot = -1;
          G.Audio.sfx.uiMove();
          render();
        }
      };
    });

    const playBtn = document.getElementById('save-act-play');
    if (playBtn) playBtn.onclick = () => playSelectedSlot();

    const writeBtn = document.getElementById('save-act-write');
    if (writeBtn) writeBtn.onclick = () => saveCurrentIntoSelected();

    const renameBtn = document.getElementById('save-act-rename');
    if (renameBtn) {
      renameBtn.onclick = () => {
        const cur = G.Data.getAllSlots()[selectedSlot];
        const currentName = cur ? cur.slotName : G.Data.DEFAULT_SLOT_NAMES[selectedSlot];
        const next = window.prompt(`슬롯 ${selectedSlot + 1}의 이름을 입력해 주세요 (최대 14글자):`, currentName);
        if (next && next.trim()) {
          if (!G.Data.renameSlot(selectedSlot, next)) return;
          G.Audio.sfx.uiOk();
          G.UI.toast(`✏️ 슬롯 이름이 '${next.trim()}'(으)로 바뀌었어요!`);
          G.UI.updateHUD();
          render();
        }
      };
    }

    const copyBtn = document.getElementById('save-act-copy');
    if (copyBtn) {
      copyBtn.onclick = () => {
        const targets = [0, 1, 2].filter((i) => i !== selectedSlot);
        const pick = window.prompt(
          `슬롯 ${selectedSlot + 1}을 몇 번 슬롯에 복사할까요? (${targets.map((i) => i + 1).join(' 또는 ')})`,
          String(targets[0] + 1)
        );
        const tIdx = Number(pick) - 1;
        if (!targets.includes(tIdx)) return;
        const existing = G.Data.getAllSlots()[tIdx];
        if (existing && !window.confirm(`슬롯 ${tIdx + 1} (${existing.slotName})의 기록을 덮어쓸까요?`)) return;
        if (G.Data.copySlot(selectedSlot, tIdx)) {
          G.Audio.sfx.buy();
          G.UI.toast(`📋 슬롯 ${selectedSlot + 1}을 슬롯 ${tIdx + 1}에 복사했어요!`);
          render();
        }
      };
    }

    const delBtn = document.getElementById('save-act-delete');
    if (delBtn) {
      delBtn.onclick = () => {
        const cur = G.Data.getAllSlots()[selectedSlot];
        if (!cur) return;
        // Two-tap in-app confirmation (100% reliable across mobile webviews, PWA & desktop!)
        if (confirmDeleteSlot !== selectedSlot) {
          confirmDeleteSlot = selectedSlot;
          G.Audio.sfx.uiMove();
          G.UI.toast(`⚠️ 슬롯 ${selectedSlot + 1} (${cur.slotName})을 정말 삭제하려면 버튼을 한 번 더 누르세요!`);
          render();
          return;
        }
        confirmDeleteSlot = -1;
        if (!G.Data.deleteSlot(selectedSlot)) return;
        G.Audio.sfx.uiBack();
        // Keep the deleted slot genuinely EMPTY! Switch to remaining slot or clean in-memory state.
        G.state = G.Data.peekState();
        G.UI.updateHUD();
        G.UI.toast(`🗑️ 슬롯 ${selectedSlot + 1}을 깨끗하게 비웠어요!`);
        render();
      };
    }

    // Export JSON file
    const expFile = document.getElementById('save-export-file');
    if (expFile) {
      expFile.onclick = async () => {
        const json = G.Data.exportSlotJson(selectedSlot);
        if (!json) return;
        const backup=window.Capacitor?.Plugins?.HarongBackup;
        if(window.Capacitor?.getPlatform?.()==='android' && backup) {
          try {
            const result=await backup.write({json});
            if(result.saved) G.UI.toast('📥 백업을 저장했어요!');
          } catch {G.UI.toast('백업을 저장하지 못했어요.');}
          return;
        }
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `harong-save-${selectedSlot+1}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        G.Audio.sfx.buy();
        G.UI.toast('📥 세이브 파일을 다운로드했어요!');
      };
    }

    // Import JSON file
    const impFileBtn = document.getElementById('save-import-file');
    const fileInput = document.getElementById('save-file-input');
    if (impFileBtn && fileInput) {
      impFileBtn.onclick = () => fileInput.click();
      fileInput.onchange = (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = G.Data.importSlotJson(reader.result, selectedSlot);
          if (!res.ok) {
            G.Audio.sfx.error();
            G.UI.toast(`❌ ${res.error}`);
            return;
          }
          if (selectedSlot === G.Data.getActiveSlotIndex()) {
            G.state = G.Data.loadState(selectedSlot);
            G.UI.updateHUD();
          }
          G.Audio.sfx.buy();
          G.UI.toast(`📤 슬롯 ${selectedSlot + 1}에 세이브 파일을 불러왔어요!`);
          render();
        };
        reader.readAsText(file, 'utf-8');
      };
    }

    // Export Backup Code
    const expCode = document.getElementById('save-export-code');
    if (expCode) {
      expCode.onclick = async () => {
        const code = G.Data.exportSlotCode(selectedSlot);
        if (!code) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(code);
            G.Audio.sfx.buy();
            G.UI.toast('🔑 백업 코드를 복사했어요! 메모장이나 메시지에 붙여넣어 보관하세요!');
            return;
          }
        } catch (e) {
          // Fallback to prompt dialog
        }
        window.prompt('아래 백업 코드를 전체 복사해 주세요:', code);
      };
    }

    // Import Backup Code
    const impCode = document.getElementById('save-import-code');
    if (impCode) {
      impCode.onclick = () => {
        const raw = window.prompt(`슬롯 ${selectedSlot + 1}에 넣을 백업 코드 (HARONG2-...)를 붙여넣어 주세요:`);
        if (!raw) return;
        const res = G.Data.importSlotCode(raw, selectedSlot);
        if (!res.ok) {
          G.Audio.sfx.error();
          G.UI.toast(`❌ ${res.error}`);
          return;
        }
        if (selectedSlot === G.Data.getActiveSlotIndex()) {
          G.state = G.Data.loadState(selectedSlot);
          G.UI.updateHUD();
        }
        G.Audio.sfx.buy();
        G.UI.toast(`📋 백업 코드로 슬롯 ${selectedSlot + 1} 복원 완료!`);
        render();
      };
    }

/* dev:start */    // Optional Home Wi-Fi LAN sync buttons
    const lanPush = document.getElementById('save-lan-push');
    if (lanPush) {
      lanPush.onclick = async () => {
        try {
          if (!G.Data.saveState(G.state, { silent: true })) return;
          await G.Data.pushLanSaves();
          G.Audio.sfx.buy();
          G.UI.toast('☁️ 집 Wi-Fi 서버에 3개 슬롯을 모두 저장했어요! 다른 기기에서 가져오세요!');
        } catch (e) {
          G.Audio.sfx.error();
          G.UI.toast('❌ 집 서버 저장에 실패했어요.');
        }
      };
    }

    const lanPull = document.getElementById('save-lan-pull');
    if (lanPull) {
      lanPull.onclick = async () => {
        if (!window.confirm('집 Wi-Fi 서버에 저장된 슬롯 기록을 이 기기로 가져올까요?')) return;
        try {
          const pulled = await G.Data.pullLanSaves();
          G.state = G.Data.loadState(pulled.activeSlot);
          selectedSlot = pulled.activeSlot;
          G.UI.updateHUD();
          G.Audio.sfx.buy();
          G.UI.toast('☁️ 집 Wi-Fi 서버에서 하롱이 기록을 가져왔어요!');
          render();
        } catch (e) {
          G.Audio.sfx.error();
          G.UI.toast('❌ 집 서버에서 기록을 불러오지 못했어요.');
        }
      };
    }
/* dev:end */  }

  function playSelectedSlot() {
    const existing = G.Data.getAllSlots()[selectedSlot];
    if (!existing) {
      const name = window.prompt(
        `새 모험을 시작할 친구 이름을 적어주세요! (취소 시 '${G.Data.DEFAULT_SLOT_NAMES[selectedSlot]}')`,
        G.Data.DEFAULT_SLOT_NAMES[selectedSlot]
      );
      const finalName = (name && name.trim()) ? name.trim().slice(0, 14) : G.Data.DEFAULT_SLOT_NAMES[selectedSlot];
      G.state = G.Data.createDefaultState(finalName);
      if (!G.Data.saveState(G.state, { slotIdx: selectedSlot, manual: true })) return;
      G.Audio.sfx.buy();
      G.UI.toast(`✨ '${finalName}'의 새 모험이 시작되었어요!`);
    } else {
      G.state = G.Data.loadState(selectedSlot);
      G.Audio.sfx.uiOk();
      G.UI.toast(`🎮 슬롯 ${selectedSlot + 1} (${G.state.slotName}) 불러오기 완료!`);
    }
    G.UI.updateHUD();
    close(true);
    G.switchScene('village', existing ? {} : {opening:true,spawnAt:'home'});
  }

  function saveCurrentIntoSelected() {
    const existing = G.Data.getAllSlots()[selectedSlot];
    const activeIdx = G.Data.getActiveSlotIndex();
    if (existing && selectedSlot !== activeIdx) {
      if (!window.confirm(`슬롯 ${selectedSlot + 1} (${existing.slotName})에 현재 하롱이(${G.state.slotName})를 덮어쓸까요?`)) {
        return;
      }
    }
    if (!G.Data.saveState(G.state, { slotIdx: selectedSlot, manual: true })) return;
    G.Audio.sfx.buy();
    G.UI.toast(`💾 슬롯 ${selectedSlot + 1} (${G.state.slotName})에 저장했어요!`);
    render();
  }

  function openManager(closeCb) {
    open = true;
    confirmDeleteSlot = -1;
    onCloseCallback = closeCb || null;
    selectedSlot = G.Data.getActiveSlotIndex();
    render();
/* dev:start */    if (G.Data.development) G.Data.checkLanSyncAvailable().then((avail) => {
      if (avail !== lanReady) {
        lanReady = avail;
        if (open) render();
      }
    });
/* dev:end */  }

  function close(silent = false) {
    if (!open) return;
    open = false;
    stopPortraitLoop();
    G.UI.hideOverlay();
    if (!silent && onCloseCallback) {
      const cb = onCloseCallback;
      onCloseCallback = null;
      cb();
    } else {
      onCloseCallback = null;
    }
  }

  function updateInput() {
    if (!open) return;
    if (G.Input.menuDir.left) {
      selectedSlot = (selectedSlot - 1 + G.Data.SLOT_COUNT) % G.Data.SLOT_COUNT;
      confirmDeleteSlot = -1;
      G.Audio.sfx.uiMove();
      render();
    } else if (G.Input.menuDir.right) {
      selectedSlot = (selectedSlot + 1) % G.Data.SLOT_COUNT;
      confirmDeleteSlot = -1;
      G.Audio.sfx.uiMove();
      render();
    } else if (G.Input.justPressed.confirm) {
      playSelectedSlot();
    } else if (G.Input.justPressed.action) {
      saveCurrentIntoSelected();
    } else if (G.Input.justPressed.cancel) {
      G.Audio.sfx.uiBack();
      close();
    }
  }

  G.SaveUI = {
    isOpen,
    open: openManager,
    close,
    updateInput
  };
})(window.DalsuGame);
