window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const ACTIONS = ['left', 'right', 'up', 'down', 'confirm', 'action', 'special', 'cancel', 'prevTab', 'nextTab', 'pause'];

  const keyState = {};
  const touchState = {};
  const padState = {};
  const pendingPress = {}; // Latches ultra-fast taps so a press+release between frames is NEVER dropped!
  const held = {};
  const prevHeld = {};
  const justPressed = {};
  const repeatTimers = {};
  const menuDir = { left: false, right: false, up: false, down: false };
  const touchStick = { x: 0, y: 0 };
  const canvasStick = { x: 0, y: 0, active: false, originX: 0, originY: 0, curX: 0, curY: 0 };
  const padStick = { x: 0, y: 0 };
  const stick = { x: 0, y: 0 };
  let mode360 = false;

  let activeGamepadIndex = -1;
  let activeGamepadName = '';
  let gamepadConnected = false;
  let dinputMode = false; // Alternate compatibility mode for D-Input USB/Bluetooth controllers
  let lastRawPad = { buttons: [], axes: [] };
  let onConnectionChange = null;
  let ignoreMouseUntil = 0;

  const KEY_MAP = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'up',
    KeyW: 'up',
    ArrowDown: 'down',
    KeyS: 'down',
    Space: 'confirm',
    Enter: 'confirm',
    KeyZ: 'confirm',
    KeyX: 'action',
    KeyF: 'action',
    KeyC: 'special',
    KeyI: 'special',
    Escape: 'cancel',
    Backspace: 'cancel',
    ShiftLeft: 'cancel',
    ShiftRight: 'cancel',
    KeyQ: 'prevTab',
    KeyE: 'nextTab',
    KeyP: 'pause'
  };

  function latchPress(act) {
    if (act) pendingPress[act] = true;
  }

  const blocked = new Set();
  const releasePointers = [];
  function releaseAll() {
    releasePointers.forEach(reset => reset());
    for (const a of ACTIONS) {
      if (padState[a]) blocked.add(a);
      keyState[a]=touchState[a]=pendingPress[a]=held[a]=prevHeld[a]=justPressed[a]=menuDir[a]=false;
      repeatTimers[a]=0;
    }
    stick.x=stick.y=touchStick.x=touchStick.y=padStick.x=padStick.y=0;
  }

  function init(connectionCb) {
    onConnectionChange = connectionCb;
    ACTIONS.forEach((a) => {
      keyState[a] = false;
      touchState[a] = false;
      padState[a] = false;
      pendingPress[a] = false;
      held[a] = false;
      prevHeld[a] = false;
      justPressed[a] = false;
      repeatTimers[a] = 0;
    });

    // ---- 1. KEYBOARD (supports simultaneous directional + jump + slide + Korean IME Space fallback!) ----
    window.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      G.Audio.unlock();
      const act = KEY_MAP[e.code] || (e.key === ' ' ? 'confirm' : null);
      if (act) {
        if (e.repeat && !keyState[act]) return;
        if (!e.repeat && !keyState[act]) latchPress(act);
        keyState[act] = true;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code) || e.key === ' ') {
          e.preventDefault();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const act = KEY_MAP[e.code] || (e.key === ' ' ? 'confirm' : null);
      if (act) keyState[act] = false;
    });

    // ---- 2. GAMEPAD (Standard XInput / D-Input USB & Bluetooth Controllers) ----
    window.addEventListener('gamepadconnected', (e) => {
      activeGamepadIndex = e.gamepad.index;
      activeGamepadName = e.gamepad.id || 'Game Controller';
      gamepadConnected = true;
      if (e.gamepad.mapping !== 'standard' && /054c|wireless controller/i.test(activeGamepadName)) {
        dinputMode = true;
      }
      if (onConnectionChange) onConnectionChange(true, activeGamepadName);
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      if (e.gamepad.index === activeGamepadIndex) {
        activeGamepadIndex = -1;
        activeGamepadName = '';
        gamepadConnected = false;
        if (onConnectionChange) onConnectionChange(false, '');
      }
    });

    // ---- 3. TRUE MULTI-TOUCH RIGHT ARCADE CLUSTER (Special / Action / Cancel / Confirm) ----
    // Tracks EVERY finger independently by touch.identifier so Left Pad + Right Jump/Slide
    // work 100% simultaneously on mobile webviews, phones, and tablets — with generous hitboxes!
    const touchRightZone = document.querySelector('#touch-controls .touch-right');
    const padCluster = document.querySelector('#touch-controls .pad-cluster');
    const touchBtns = Array.from(document.querySelectorAll('#touch-controls .tbtn'));


    // Map finger id -> currently pressed right-cluster action
    const activeRightTouches = new Map();
    const activeRightPointers = new Map();

    function syncRightButtonsFromMaps() {
      const pressedNow = new Set();
      activeRightTouches.forEach((act) => { if (act) pressedNow.add(act); });
      activeRightPointers.forEach((act) => { if (act) pressedNow.add(act); });

      ['confirm', 'cancel', 'action', 'special'].forEach((act) => {
        const isDown = pressedNow.has(act);
        if (isDown && !touchState[act]) latchPress(act);
        touchState[act] = isDown;
        const el = touchBtns.find(b=>(b.dataset.input || b.dataset.action)===act);
        if (el) el.classList.toggle('active', isDown);
      });
    }

    // Generous hit-test: checks exact button + generous radius so slightly off-center thumbs NEVER miss Jump!
    function resolveRightButtonAt(clientX, clientY) {
      let bestAct = null;
      let bestScore = Infinity;

      for (const btn of touchBtns) {
        const rect = btn.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(clientX - cx, clientY - cy);
        const isJump = btn.dataset.action === 'confirm';
        // Generous hit radius (especially forgiving on Confirm/Jump and Cancel/Slide!)
        const maxR = (rect.width * 0.5) + (isJump ? 24 : 18);
        if (dist <= maxR) {
          // Slight priority boost for Confirm/Jump in tight boundary overlaps
          const score = isJump ? dist - 6 : dist;
          if (score < bestScore) {
            bestScore = score;
            bestAct = btn.classList.contains('unavailable') ? null : (btn.dataset.input || btn.dataset.action);
          }
        }
      }
      return bestAct;
    }

    const rightBindTarget = touchRightZone || padCluster;
    if (rightBindTarget && touchBtns.length > 0) {
      // Native Touch Events with { passive: false } — rock-solid mobile multi-touch!
      rightBindTarget.addEventListener('touchstart', (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        G.Audio.unlock();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          const t = ev.changedTouches[i];
          const act = resolveRightButtonAt(t.clientX, t.clientY);
          if (act) {
            // Immediate latch on touchstart guarantees even 1ms taps trigger Jump!
            latchPress(act);
            activeRightTouches.set(t.identifier, act);
          }
        }
        syncRightButtonsFromMaps();
      }, { passive: false });

      rightBindTarget.addEventListener('touchmove', (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          const t = ev.changedTouches[i];
          if (!activeRightTouches.has(t.identifier)) continue;
          const prevAct = activeRightTouches.get(t.identifier);
          const nextAct = resolveRightButtonAt(t.clientX, t.clientY);
          if (nextAct && nextAct !== prevAct) {
            // Smooth thumb roll (e.g., rolling thumb from Jump straight to Slide!)
            latchPress(nextAct);
            activeRightTouches.set(t.identifier, nextAct);
          } else if (!nextAct) {
            // Keep button held if thumb only drifted slightly, release if far outside cluster
            const cr = rightBindTarget.getBoundingClientRect();
            const farOut = t.clientX < cr.left - 44 || t.clientX > cr.right + 44 || t.clientY < cr.top - 44 || t.clientY > cr.bottom + 44;
            if (farOut) activeRightTouches.delete(t.identifier);
          }
        }
        syncRightButtonsFromMaps();
      }, { passive: false });

      const endRightTouch = (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          activeRightTouches.delete(ev.changedTouches[i].identifier);
        }
        syncRightButtonsFromMaps();
      };
      rightBindTarget.addEventListener('touchend', endRightTouch, { passive: false });
      rightBindTarget.addEventListener('touchcancel', endRightTouch, { passive: false });

      // Pointer fallback for mouse / desktop touch testing (skipped when native touch is active!)
      rightBindTarget.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'touch' || Date.now() < ignoreMouseUntil) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        G.Audio.unlock();
        const act = resolveRightButtonAt(ev.clientX, ev.clientY);
        if (act) {
          latchPress(act);
          activeRightPointers.set(ev.pointerId, act);
          if (rightBindTarget.setPointerCapture) {
            try { rightBindTarget.setPointerCapture(ev.pointerId); } catch (e) {}
          }
          syncRightButtonsFromMaps();
        }
      });

      const endRightPointer = (ev) => {
        if (!activeRightPointers.has(ev.pointerId)) return;
        activeRightPointers.delete(ev.pointerId);
        syncRightButtonsFromMaps();
      };
      rightBindTarget.addEventListener('pointerup', endRightPointer);
      rightBindTarget.addEventListener('pointercancel', endRightPointer);
      rightBindTarget.addEventListener('lostpointercapture', () => {
        activeRightPointers.clear();
        syncRightButtonsFromMaps();
      });
    }

    // ---- 4. TRUE MULTI-TOUCH LEFT CIRCULAR DIRECTIONAL PAD (▲▼◀▶ + 360° Stick) ----
    // Completely independent finger tracking from Right Action Cluster!
    const touchLeftZone = document.querySelector('#touch-controls .touch-left');
    const joyBase = document.getElementById('touch-joystick');
    const leftBindTarget = touchLeftZone || joyBase;
    if (joyBase && leftBindTarget) {
      let joyTouchId = null;
      let joyPointerId = null;
      const thumbDot = document.getElementById('joy-thumb-dot');
      const arrowEls = {
        up: joyBase.querySelector('.joy-up'),
        down: joyBase.querySelector('.joy-down'),
        left: joyBase.querySelector('.joy-left'),
        right: joyBase.querySelector('.joy-right')
      };

      const setJoyDirs = (l, r, u, d) => {
        if (l && !touchState.left) latchPress('left');
        if (r && !touchState.right) latchPress('right');
        if (u && !touchState.up) latchPress('up');
        if (d && !touchState.down) latchPress('down');
        touchState.left = l;
        touchState.right = r;
        touchState.up = u;
        touchState.down = d;
        if (arrowEls.left) arrowEls.left.classList.toggle('lit', l);
        if (arrowEls.right) arrowEls.right.classList.toggle('lit', r);
        if (arrowEls.up) arrowEls.up.classList.toggle('lit', u);
        if (arrowEls.down) arrowEls.down.classList.toggle('lit', d);
      };

      const updateJoystickFromCoords = (clientX, clientY) => {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const deadZone = Math.max(8, rect.width * 0.08);
        const maxR = Math.max(24, rect.width * 0.42);

        if (dist < deadZone) {
          touchStick.x = 0;
          touchStick.y = 0;
          if (thumbDot) thumbDot.style.transform = 'translate(0px, 0px)';
          setJoyDirs(false, false, false, false);
        } else {
          // Crisp constant 100% speed past deadzone so short & long thumb movements respond identically!
          const nx = dx / dist;
          const ny = dy / dist;
          touchStick.x = nx;
          touchStick.y = ny;

          if (thumbDot) {
            const clamped = Math.min(maxR, dist);
            thumbDot.style.transform = `translate(${(nx * clamped).toFixed(1)}px, ${(ny * clamped).toFixed(1)}px)`;
          }

          if (mode360) {
            // In 360° mode, light up diagonal pairs (e.g. ▲+▶) so 360° aiming feels immediately intuitive!
            setJoyDirs(nx < -0.35, nx > 0.35, ny < -0.35, ny > 0.35);
          } else if (Math.abs(dx) >= Math.abs(dy)) {
            setJoyDirs(dx < 0, dx > 0, false, false);
          } else {
            setJoyDirs(false, false, dy < 0, dy > 0);
          }
        }
      };

      const resetJoystick = () => {
        joyTouchId = null;
        joyPointerId = null;
        touchStick.x = 0;
        touchStick.y = 0;
        if (thumbDot) thumbDot.style.transform = 'translate(0px, 0px)';
        joyBase.classList.remove('active');
        setJoyDirs(false, false, false, false);
      };

      // Native Touch Events on Left Pad ({ passive: false }) — NEVER drops when Right Jump is pressed!
      leftBindTarget.addEventListener('touchstart', (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        G.Audio.unlock();
        if (joyTouchId === null && ev.changedTouches.length > 0) {
          const t = ev.changedTouches[0];
          joyTouchId = t.identifier;
          joyBase.classList.add('active');
          updateJoystickFromCoords(t.clientX, t.clientY);
        }
      }, { passive: false });

      leftBindTarget.addEventListener('touchmove', (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          const t = ev.changedTouches[i];
          if (t.identifier === joyTouchId) {
            updateJoystickFromCoords(t.clientX, t.clientY);
            break;
          }
        }
      }, { passive: false });

      const endLeftTouch = (ev) => {
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === joyTouchId) {
            resetJoystick();
            break;
          }
        }
      };
      leftBindTarget.addEventListener('touchend', endLeftTouch, { passive: false });
      leftBindTarget.addEventListener('touchcancel', endLeftTouch, { passive: false });

      // Pointer fallback for mouse / desktop testing
      leftBindTarget.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'touch' || Date.now() < ignoreMouseUntil) return;
        if (joyPointerId !== null) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        G.Audio.unlock();
        joyPointerId = ev.pointerId;
        if (leftBindTarget.setPointerCapture) {
          try { leftBindTarget.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        joyBase.classList.add('active');
        updateJoystickFromCoords(ev.clientX, ev.clientY);
      });

      leftBindTarget.addEventListener('pointermove', (ev) => {
        if (ev.pointerId !== joyPointerId) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        updateJoystickFromCoords(ev.clientX, ev.clientY);
      });

      const endJoyPointer = (ev) => {
        if (ev.pointerId !== joyPointerId) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        resetJoystick();
      };
      leftBindTarget.addEventListener('pointerup', endJoyPointer);
      leftBindTarget.addEventListener('pointercancel', endJoyPointer);
      leftBindTarget.addEventListener('lostpointercapture', () => {
        if (joyPointerId !== null) resetJoystick();
      });

      releasePointers.push(() => {
        resetJoystick();
        activeRightTouches.clear();
        activeRightPointers.clear();
        syncRightButtonsFromMaps();
      });
    }
    window.addEventListener('blur', releaseAll);

    // ---- 5. FLOATING 360° VIRTUAL JOYSTICK ON CANVAS (World 4 Ocean Arena!) ----
    // Touch or click-drag ANYWHERE on the ocean to steer effortlessly in true 360°!
    const canvasEl = document.getElementById('game-canvas');
    if (canvasEl) {
      let cTouchId = null;
      let cPtrId = null;
      let cLastX = 0;
      let cLastY = 0;

      const toCanvasCoords = (clientX, clientY) => {
        const rect = canvasEl.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) / Math.max(1, rect.width)) * canvasEl.width,
          y: ((clientY - rect.top) / Math.max(1, rect.height)) * canvasEl.height
        };
      };

      const startCanvasStick = (clientX, clientY) => {
        const pt = toCanvasCoords(clientX, clientY);
        canvasStick.active = true;
        canvasStick.originX = pt.x;
        canvasStick.originY = pt.y;
        canvasStick.curX = pt.x;
        canvasStick.curY = pt.y;
        cLastX = pt.x;
        cLastY = pt.y;
        canvasStick.x = 0;
        canvasStick.y = 0;
      };

      const moveCanvasStick = (clientX, clientY) => {
        if (!canvasStick.active) return;
        const pt = toCanvasCoords(clientX, clientY);
        const stepX = pt.x - cLastX;
        const stepY = pt.y - cLastY;
        const stepDist = Math.hypot(stepX, stepY);
        cLastX = pt.x;
        cLastY = pt.y;

        // Instant reversal snap: if thumb flips opposite to current heading, pull origin right behind thumb!
        if (stepDist > 5 && (canvasStick.x !== 0 || canvasStick.y !== 0)) {
          const snx = stepX / stepDist;
          const sny = stepY / stepDist;
          const dot = snx * canvasStick.x + sny * canvasStick.y;
          if (dot < -0.32) {
            canvasStick.originX = pt.x - snx * 16;
            canvasStick.originY = pt.y - sny * 16;
          }
        }

        let dx = pt.x - canvasStick.originX;
        let dy = pt.y - canvasStick.originY;
        let dist = Math.hypot(dx, dy);
        const dead = 6;
        const maxR = 42;
        if (dist < dead) {
          canvasStick.x = 0;
          canvasStick.y = 0;
          canvasStick.curX = pt.x;
          canvasStick.curY = pt.y;
        } else {
          const nx = dx / dist;
          const ny = dy / dist;
          // Tight origin follow so reversing direction takes only a tiny flick!
          if (dist > maxR) {
            canvasStick.originX = pt.x - nx * maxR;
            canvasStick.originY = pt.y - ny * maxR;
            dist = maxR;
          }
          canvasStick.curX = canvasStick.originX + nx * dist;
          canvasStick.curY = canvasStick.originY + ny * dist;
          // Constant crisp 100% speed regardless of short vs long drag!
          canvasStick.x = nx;
          canvasStick.y = ny;
        }
      };

      const resetCanvasStick = () => {
        cTouchId = null;
        cPtrId = null;
        canvasStick.active = false;
        canvasStick.x = 0;
        canvasStick.y = 0;
      };

      canvasEl.addEventListener('touchstart', (ev) => {
        if (!mode360) return;
        if (G.UI?.isFocusMode()) return;
        ignoreMouseUntil = Date.now() + 650;
        if (ev.cancelable) ev.preventDefault();
        G.Audio.unlock();
        if (cTouchId === null && ev.changedTouches.length > 0) {
          const t = ev.changedTouches[0];
          cTouchId = t.identifier;
          startCanvasStick(t.clientX, t.clientY);
        }
      }, { passive: false });

      canvasEl.addEventListener('touchmove', (ev) => {
        if (!mode360 || cTouchId === null) return;
        if (ev.cancelable) ev.preventDefault();
        for (let i = 0; i < ev.changedTouches.length; i++) {
          const t = ev.changedTouches[i];
          if (t.identifier === cTouchId) {
            moveCanvasStick(t.clientX, t.clientY);
            break;
          }
        }
      }, { passive: false });

      const endCTouch = (ev) => {
        if (cTouchId === null) return;
        for (let i = 0; i < ev.changedTouches.length; i++) {
          if (ev.changedTouches[i].identifier === cTouchId) {
            resetCanvasStick();
            break;
          }
        }
      };
      canvasEl.addEventListener('touchend', endCTouch, { passive: false });
      canvasEl.addEventListener('touchcancel', endCTouch, { passive: false });

      // Mouse drag on desktop canvas in 360° mode!
      canvasEl.addEventListener('pointerdown', (ev) => {
        if (!mode360 || ev.pointerType === 'touch' || Date.now() < ignoreMouseUntil) return;
        if (G.UI?.isFocusMode()) return;
        cPtrId = ev.pointerId;
        if (canvasEl.setPointerCapture) {
          try { canvasEl.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        startCanvasStick(ev.clientX, ev.clientY);
      });
      canvasEl.addEventListener('pointermove', (ev) => {
        if (ev.pointerId !== cPtrId) return;
        moveCanvasStick(ev.clientX, ev.clientY);
      });
      const endCPtr = (ev) => {
        if (ev.pointerId !== cPtrId) return;
        resetCanvasStick();
      };
      canvasEl.addEventListener('pointerup', endCPtr);
      canvasEl.addEventListener('pointercancel', endCPtr);
      canvasEl.addEventListener('lostpointercapture', resetCanvasStick);
      releasePointers.push(resetCanvasStick);
    }
  }

  function pollGamepad() {
    ACTIONS.forEach((a) => { padState[a] = false; });
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp = activeGamepadIndex >= 0 ? pads[activeGamepadIndex] : null;
    if (!gp) {
      for (let i = 0; i < pads.length; i++) {
        if (pads[i] && pads[i].connected) {
          gp = pads[i];
          activeGamepadIndex = i;
          activeGamepadName = gp.id || 'Game Controller';
          if (!gamepadConnected) {
            gamepadConnected = true;
            if (onConnectionChange) onConnectionChange(true, activeGamepadName);
          }
          break;
        }
      }
    }
    if (!gp || !gp.connected) {
      padStick.x = 0;
      padStick.y = 0;
      lastRawPad = { buttons: [], axes: [] };
      return;
    }

    // Smooth radial deadzone rescaling for controller left analog stick (silky 360° analog!)
    const b = (idx) => !!(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.25));
    const ax0 = gp.axes[0] || 0;
    const ax1 = gp.axes[1] || 0;
    const dead = 0.28;
    const radialDead = 0.13;
    const mag = Math.hypot(ax0, ax1);
    if (mag > radialDead) {
      const rescaled = Math.min(1, (mag - radialDead) / (1 - radialDead));
      padStick.x = (ax0 / mag) * rescaled;
      padStick.y = (ax1 / mag) * rescaled;
    } else {
      padStick.x = 0;
      padStick.y = 0;
    }

    lastRawPad = {
      id: gp.id,
      mapping: gp.mapping || 'raw',
      buttons: gp.buttons.map((btn) => !!(btn && (btn.pressed || btn.value > 0.25))),
      axes: Array.from(gp.axes).map((v) => Math.round(v * 100) / 100)
    };

    if (lastRawPad.buttons.some(Boolean)) {
      G.Audio.unlock();
    }

    // D-pad + Left stick
    padState.left = ax0 < -dead || b(14);
    padState.right = ax0 > dead || b(15);
    padState.up = ax1 < -dead || b(12);
    padState.down = ax1 > dead || b(13);

    // Full 8-way Hat switch fallback in D-Input mode (axis 9 on raw controllers, including diagonals!)
    if (dinputMode && gp.axes.length >= 10) {
      const hat = gp.axes[9];
      if (hat >= -1.05 && hat <= 1.05) {
        if (Math.abs(hat - (-1.0)) < 0.14) { padState.up = true; }
        else if (Math.abs(hat - (-0.71)) < 0.14) { padState.up = true; padState.right = true; }
        else if (Math.abs(hat - (-0.43)) < 0.14) { padState.right = true; }
        else if (Math.abs(hat - (-0.14)) < 0.14) { padState.down = true; padState.right = true; }
        else if (Math.abs(hat - 0.14) < 0.14) { padState.down = true; }
        else if (Math.abs(hat - 0.43) < 0.14) { padState.down = true; padState.left = true; }
        else if (Math.abs(hat - 0.71) < 0.14) { padState.left = true; }
        else if (Math.abs(hat - 1.0) < 0.14) { padState.up = true; padState.left = true; }
      }
    }

    if (!dinputMode) {
      // Standard Gamepad / XInput mapping:
      // 0 = Confirm (Bottom), 1 = Cancel (Right), 2 = Action (Left), 3 = Special (Top)
      padState.confirm = b(0);
      padState.cancel = b(1);
      padState.action = b(2);
      padState.special = b(3);
      padState.prevTab = b(4);
      padState.nextTab = b(5);
      padState.pause = b(9);
    } else {
      // Alternate D-Input compatibility mapping:
      // 0 = Action (Left), 1 = Confirm (Bottom), 2 = Cancel (Right), 3 = Special (Top)
      padState.action = b(0);
      padState.confirm = b(1);
      padState.cancel = b(2);
      padState.special = b(3);
      padState.prevTab = b(4);
      padState.nextTab = b(5);
      padState.pause = b(9);
    }
  }

  function update(dt) {
    pollGamepad();
    ACTIONS.forEach((a) => {
      prevHeld[a] = held[a];
      if (!padState[a]) blocked.delete(a);
      const liveHeld = !blocked.has(a) && !!(keyState[a] || padState[a] || touchState[a]);
      const latched = !!pendingPress[a];
      pendingPress[a] = false;

      // Keep held accurate; if a super-quick tap pressed & released between frames,
      // justPressed[a] is GUARANTEED true on this tick!
      held[a] = liveHeld;
      justPressed[a] = latched || (liveHeld && !prevHeld[a]);

      if (a === 'left' || a === 'right' || a === 'up' || a === 'down') {
        if (justPressed[a]) {
          menuDir[a] = true;
          repeatTimers[a] = 0.28;
        } else if (held[a]) {
          repeatTimers[a] -= dt;
          if (repeatTimers[a] <= 0) {
            menuDir[a] = true;
            repeatTimers[a] = 0.13;
          } else {
            menuDir[a] = false;
          }
        } else {
          menuDir[a] = false;
          repeatTimers[a] = 0;
        }
      }
    });

    // Combine floating 360° canvas drag, circular touch pad, gamepad stick, D-pad & keyboard!
    let sx = (keyState.right ? 1 : 0) - (keyState.left ? 1 : 0);
    let sy = (keyState.down ? 1 : 0) - (keyState.up ? 1 : 0);
    if (sx === 0 && sy === 0) {
      if (canvasStick.active && Math.hypot(canvasStick.x, canvasStick.y) > 0.04) {
        sx = canvasStick.x; sy = canvasStick.y;
      } else if (Math.hypot(touchStick.x, touchStick.y) > 0.04) {
        sx = touchStick.x; sy = touchStick.y;
      } else if (Math.hypot(padStick.x, padStick.y) > 0.04) {
        sx = padStick.x; sy = padStick.y;
      } else {
        sx = (padState.right ? 1 : 0) - (padState.left ? 1 : 0);
        sy = (padState.down ? 1 : 0) - (padState.up ? 1 : 0);
      }
    }
    const sm = Math.hypot(sx, sy);
    stick.x = sm > 1 ? sx / sm : sx;
    stick.y = sm > 1 ? sy / sm : sy;
  }

  function set360Mode(flag) {
    mode360 = !!flag;
    if (!mode360) {
      canvasStick.active = false;
      canvasStick.x = 0;
      canvasStick.y = 0;
    }
    const joyBase = document.getElementById('touch-joystick');
    if (joyBase) joyBase.classList.toggle('mode-360', mode360);
  }

  function vibrate(durationMs = 120, weak = 0.4, strong = 0.4) {
    if(G.ArtStyle.still() || G.prefs?.vibration===false) return;
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = activeGamepadIndex >= 0 ? pads[activeGamepadIndex] : null;
      if (gp && gp.vibrationActuator && typeof gp.vibrationActuator.playEffect === 'function') {
        gp.vibrationActuator.playEffect('dual-rumble', {
          startDelay: 0,
          duration: durationMs,
          weakMagnitude: Math.min(1, Math.max(0, weak)),
          strongMagnitude: Math.min(1, Math.max(0, strong))
        }).catch(() => {});
      } else if(navigator.vibrate && navigator.maxTouchPoints>0) {
        navigator.vibrate(Math.min(90,durationMs));
      }
    } catch (e) {
      // Ignore if browser does not support rumble
    }
  }

  function setDinputMode(flag) {
    dinputMode = !!flag;
  }

  function isDinputMode() {
    return dinputMode;
  }

  function isGamepadConnected() {
    return gamepadConnected;
  }

  function getGamepadName() {
    return activeGamepadName;
  }

  function getRawPad() {
    return lastRawPad;
  }

  G.Input = {
    releaseAll,
    init,
    update,
    held,
    justPressed,
    menuDir,
    stick,
    canvasStick,
    set360Mode,
    vibrate,
    setDinputMode,
    isDinputMode,
    isGamepadConnected,
    getGamepadName,
    getRawPad
  };
})(window.DalsuGame);
