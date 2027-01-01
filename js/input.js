window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const ACTIONS = ['left', 'right', 'up', 'down', 'confirm', 'action', 'special', 'cancel', 'prevTab', 'nextTab', 'pause'];

  const keyState = {};
  const touchState = {};
  const padState = {};
  const held = {};
  const prevHeld = {};
  const justPressed = {};
  const repeatTimers = {};
  const menuDir = { left: false, right: false, up: false, down: false };
  const touchStick = { x: 0, y: 0 };
  const padStick = { x: 0, y: 0 };
  const stick = { x: 0, y: 0 };

  let activeGamepadIndex = -1;
  let activeGamepadName = '';
  let gamepadConnected = false;
  let dinputMode = false; // Fallback mode if 8BitDo adapter is set to D-Input instead of XInput
  let lastRawPad = { buttons: [], axes: [] };
  let onConnectionChange = null;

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

  function init(connectionCb) {
    onConnectionChange = connectionCb;
    ACTIONS.forEach((a) => {
      held[a] = false;
      prevHeld[a] = false;
      justPressed[a] = false;
      repeatTimers[a] = 0;
    });

    window.addEventListener('keydown', (e) => {
      G.Audio.unlock();
      const act = KEY_MAP[e.code];
      if (act) {
        keyState[act] = true;
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const act = KEY_MAP[e.code];
      if (act) keyState[act] = false;
    });

    window.addEventListener('blur', () => {
      ACTIONS.forEach((a) => {
        keyState[a] = false;
        touchState[a] = false;
      });
    });

    window.addEventListener('gamepadconnected', (e) => {
      activeGamepadIndex = e.gamepad.index;
      activeGamepadName = e.gamepad.id || 'DualShock 4';
      gamepadConnected = true;
      // Auto-detect raw DualShock / D-Input controllers if mapping isn't standard
      if (e.gamepad.mapping !== 'standard' && /054c|dualshock|wireless controller/i.test(activeGamepadName)) {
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

    // Touch action buttons binding (△ □ ○ ✕) with pointer capture for reliable multi-touch
    const touchBtns = document.querySelectorAll('#touch-controls .tbtn');
    touchBtns.forEach((btn) => {
      const act = btn.dataset.action;
      let activePid = null;
      const press = (ev) => {
        ev.preventDefault();
        G.Audio.unlock();
        activePid = ev.pointerId;
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        touchState[act] = true;
        btn.classList.add('active');
      };
      const release = (ev) => {
        if (activePid !== null && ev.pointerId !== undefined && ev.pointerId !== activePid) return;
        ev.preventDefault();
        activePid = null;
        touchState[act] = false;
        btn.classList.remove('active');
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', () => {
        activePid = null;
        touchState[act] = false;
        btn.classList.remove('active');
      });
    });

    // Circular Pure 4-Way Touch-and-Slide Directional Pad (NO center confirm button, pure ▲▼◀▶!)
    const joyBase = document.getElementById('touch-joystick');
    if (joyBase) {
      let joyPid = null;
      const arrowEls = {
        up: joyBase.querySelector('.joy-up'),
        down: joyBase.querySelector('.joy-down'),
        left: joyBase.querySelector('.joy-left'),
        right: joyBase.querySelector('.joy-right')
      };

      const setJoyDirs = (l, r, u, d) => {
        touchState.left = l;
        touchState.right = r;
        touchState.up = u;
        touchState.down = d;
        if (arrowEls.left) arrowEls.left.classList.toggle('lit', l);
        if (arrowEls.right) arrowEls.right.classList.toggle('lit', r);
        if (arrowEls.up) arrowEls.up.classList.toggle('lit', u);
        if (arrowEls.down) arrowEls.down.classList.toggle('lit', d);
      };

      const updateJoystickFromEvent = (ev) => {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = ev.clientX - cx;
        const dy = ev.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const deadZone = Math.max(12, rect.width * 0.11);

        if (dist < deadZone) {
          touchStick.x = 0;
          touchStick.y = 0;
          setJoyDirs(false, false, false, false);
        } else {
          // Smooth 360° analog vector (used by World 4 Ocean Arena!)
          touchStick.x = dx / dist;
          touchStick.y = dy / dist;
          if (Math.abs(dx) >= Math.abs(dy)) {
            // Pure horizontal slide for menus/Village/Cave/Car/Ski (never leaks into up/down!)
            setJoyDirs(dx < 0, dx > 0, false, false);
          } else {
            // Pure vertical slide (never leaks into left/right!)
            setJoyDirs(false, false, dy < 0, dy > 0);
          }
        }
      };

      const resetJoystick = () => {
        joyPid = null;
        touchStick.x = 0;
        touchStick.y = 0;
        joyBase.classList.remove('active');
        setJoyDirs(false, false, false, false);
      };

      joyBase.addEventListener('pointerdown', (ev) => {
        if (joyPid !== null) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        G.Audio.unlock();
        joyPid = ev.pointerId;
        if (joyBase.setPointerCapture) {
          try { joyBase.setPointerCapture(ev.pointerId); } catch (e) {}
        }
        joyBase.classList.add('active');
        updateJoystickFromEvent(ev);
      });

      joyBase.addEventListener('pointermove', (ev) => {
        if (ev.pointerId !== joyPid) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        updateJoystickFromEvent(ev);
      });

      const endJoy = (ev) => {
        if (ev.pointerId !== joyPid) return;
        ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        resetJoystick();
      };
      joyBase.addEventListener('pointerup', endJoy);
      joyBase.addEventListener('pointercancel', endJoy);
      joyBase.addEventListener('lostpointercapture', resetJoystick);
      window.addEventListener('blur', resetJoystick);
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
          activeGamepadName = gp.id || 'DualShock 4';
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

    const b = (idx) => !!(gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.45));
    const ax0 = gp.axes[0] || 0;
    const ax1 = gp.axes[1] || 0;
    const dead = 0.35;
    const mag = Math.hypot(ax0, ax1);
    padStick.x = mag > 0.22 ? ax0 : 0;
    padStick.y = mag > 0.22 ? ax1 : 0;

    lastRawPad = {
      id: gp.id,
      mapping: gp.mapping || 'raw',
      buttons: gp.buttons.map((btn) => !!(btn && (btn.pressed || btn.value > 0.45))),
      axes: Array.from(gp.axes).map((v) => Math.round(v * 100) / 100)
    };

    // Any button press unlocks Web Audio on desktop browsers
    if (lastRawPad.buttons.some(Boolean)) {
      G.Audio.unlock();
    }

    // D-pad + Left stick
    padState.left = ax0 < -dead || b(14);
    padState.right = ax0 > dead || b(15);
    padState.up = ax1 < -dead || b(12);
    padState.down = ax1 > dead || b(13);

    // Hat switch fallback in D-Input mode (axis 9 on raw DS4)
    if (dinputMode && gp.axes.length >= 10) {
      const hat = gp.axes[9];
      if (hat >= -1.05 && hat <= 1.05) {
        if (Math.abs(hat - (-1)) < 0.15) padState.up = true;
        if (Math.abs(hat - (-0.43)) < 0.18) padState.right = true;
        if (Math.abs(hat - 0.14) < 0.18) padState.down = true;
        if (Math.abs(hat - 0.71) < 0.18) padState.left = true;
      }
    }

    if (!dinputMode) {
      // Standard XInput / 8BitDo XInput / Bluetooth DS4 mapping:
      // 0 = Cross (✕), 1 = Circle (○), 2 = Square (□), 3 = Triangle (△)
      padState.confirm = b(0);
      padState.cancel = b(1);
      padState.action = b(2);
      padState.special = b(3);
      padState.prevTab = b(4);
      padState.nextTab = b(5);
      padState.pause = b(9);
    } else {
      // Raw D-Input DualShock 4 mapping:
      // 0 = Square (□), 1 = Cross (✕), 2 = Circle (○), 3 = Triangle (△)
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
      held[a] = !!(keyState[a] || padState[a] || touchState[a]);
      justPressed[a] = held[a] && !prevHeld[a];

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

    // Combine keyboard, gamepad stick, and circular touch pad into smooth 360° vector (stick.x, stick.y)
    let sx = (keyState.right ? 1 : 0) - (keyState.left ? 1 : 0);
    let sy = (keyState.down ? 1 : 0) - (keyState.up ? 1 : 0);
    if (sx === 0 && sy === 0) {
      if (Math.hypot(touchStick.x, touchStick.y) > 0.15) {
        sx = touchStick.x; sy = touchStick.y;
      } else if (Math.hypot(padStick.x, padStick.y) > 0.15) {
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

  function vibrate(durationMs = 120, weak = 0.4, strong = 0.4) {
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
    init,
    update,
    held,
    justPressed,
    menuDir,
    stick,
    vibrate,
    setDinputMode,
    isDinputMode,
    isGamepadConnected,
    getGamepadName,
    getRawPad
  };
})(window.DalsuGame);
