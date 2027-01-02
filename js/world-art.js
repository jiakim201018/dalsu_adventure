window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const OUTLINE = '#334155';

  /**
   * Draws Harong driving her adorable pastel convertible adventure car (World 2: Mountain)!
   */
  function drawDalsuCar(ctx, x, y, time, opts = {}) {
    const scale = opts.scale || 1;
    const isSuper = !!opts.superMode;
    const bounce = Math.sin(time * 22) * 2;
    ctx.save();
    ctx.translate(x, y + bounce);
    ctx.scale(scale, scale);

    // Harong sitting happily inside the convertible cockpit!
    G.Art.drawDalsu(ctx, -4, -14, {
      time,
      scale: 0.94,
      facing: 1,
      expression: opts.expression || 'excited',
      superMode: isSuper,
      superLevel: opts.superLevel || 1,
      showWeapon: !isSuper && opts.showWeapon,
      noShadow: true
    });

    // Visible diagonal safety seatbelt across Harong!
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-18, -42);
    ctx.lineTo(12, -16);
    ctx.stroke();

    // Cute pastel pink & sky adventure car body!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    // Rear exhaust cute puffs
    ctx.fillStyle = isSuper ? 'rgba(56,189,248,0.65)' : 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const px = -68 - ((time * 90 + i * 22) % 44);
      ctx.beginPath(); ctx.arc(px, -12 + Math.sin(time * 12 + i) * 3, 7 - i * 1.5, 0, Math.PI * 2); ctx.fill();
    }
    // Lower chassis
    const cg = ctx.createLinearGradient(0, -40, 0, -2);
    const skyCar = opts.form === 'cloud' || opts.form === 'sky';
    cg.addColorStop(0, isSuper ? '#fde047' : skyCar ? '#ccfcff' : '#fb7185');
    cg.addColorStop(1, isSuper || skyCar ? '#38bdf8' : opts.form === 'berry' ? '#d62355' : '#f472b6');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-58, -10);
    ctx.lineTo(-56, -34);
    ctx.quadraticCurveTo(-50, -42, -32, -40);
    ctx.lineTo(24, -40);
    ctx.quadraticCurveTo(56, -38, 64, -22);
    ctx.lineTo(64, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Windshield glass
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.beginPath();
    ctx.moveTo(22, -40);
    ctx.lineTo(36, -64);
    ctx.lineTo(44, -62);
    ctx.lineTo(34, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heart emblem & glowing headlight
    G.Art.drawHeart(ctx, 10, -23, 8, '#fef08a');
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.ellipse(60, -24, 5, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Spinning cute wheels!
    [-34, 34].forEach((wx) => {
      ctx.save();
      ctx.translate(wx, -6);
      ctx.rotate(time * 16);
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }

  /**
   * Draws Harong sailing her adorable ocean adventure boat (World 4: Ocean)!
   */
  function drawDalsuBoat(ctx, x, y, time, opts = {}) {
    const scale = opts.scale || 1;
    const isSuper = !!opts.superMode;
    const rock = Math.sin(time * 5.5) * 0.05;
    const bob = Math.sin(time * 5.5) * 4;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(rock);
    ctx.scale(scale, scale);

    // Foamy turquoise water wake behind boat
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    for (let i = 0; i < 4; i++) {
      const wx = -64 - ((time * 95 + i * 20) % 52);
      ctx.beginPath(); ctx.ellipse(wx, -2 + Math.sin(time * 10 + i) * 3, 12 - i * 2, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Mast & fluttering pastel heart sail behind Harong!
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(-22, -112); ctx.stroke();
    ctx.fillStyle = isSuper ? '#fef08a' : '#fff1f2';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, -108);
    ctx.quadraticCurveTo(22, -84, 16, -42);
    ctx.lineTo(-20, -42);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    G.Art.drawHeart(ctx, -4, -72, 9, '#fb7185');
    // Top waving pennant flag
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-22, -112);
    ctx.lineTo(-46, -104 + Math.sin(time * 12) * 3);
    ctx.lineTo(-22, -96);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Harong standing proudly aboard the boat!
    G.Art.drawDalsu(ctx, 14, -18, {
      time,
      scale: 0.94,
      facing: 1,
      expression: opts.expression || 'excited',
      superMode: isSuper,
      superLevel: opts.superLevel || 1,
      showWeapon: !isSuper && opts.showWeapon,
      noShadow: true
    });

    if (opts.holdScarf) G.Book.pen(ctx,OUTLINE,3).oval(-1,-49,7,6,'#fffdf7');
    // Boat hull in front
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.fillStyle = isSuper ? '#38bdf8' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-64, -26);
    ctx.lineTo(68, -26);
    ctx.quadraticCurveTo(56, 4, 34, 4);
    ctx.lineTo(-44, 4);
    ctx.quadraticCurveTo(-58, 0, -64, -26);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Cute pink stripe & porthole on hull
    ctx.fillStyle = isSuper ? '#facc15' : '#fb7185';
    ctx.fillRect(-54, -20, 110, 9);
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.arc(28, -11, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  /**
   * FULL-SCREEN (1280x720) SEATBELT BUCKLE & START CUT-IN (World 2: Mountain Drive)!
   * Giant close-up of Harong fastening her safety seatbelt -> "딸깍! ✅" -> "부릉부릉 출발!!"
   */
  function drawSeatbeltCutin(ctx, progress, state) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const p = Math.max(0, Math.min(1, progress));

    ctx.save();
    // 1. Sunny Mountain Road seen right through the front windshield!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.55, '#bae6fd');
    sky.addColorStop(1, '#dcfce7');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    G.Art.drawScenery(ctx, 'mountain');

    // Car Interior Roof Frame & Rearview Mirror!
    ctx.fillStyle = '#fbcfe8';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8;
    ctx.fillRect(0, 0, W, 56);
    ctx.strokeRect(-10, -10, W + 20, 66);
    // Cute heart charm hanging from rearview mirror
    ctx.fillStyle = '#334155';
    G.Art.drawRoundedRect(ctx, 560, 42, 160, 42, 14); ctx.fill(); ctx.stroke();
    G.Art.drawHeart(ctx, 640, 108 + Math.sin(p * 14) * 4, 14, '#fb7185');

    // Speed lines once engine revs (p >= 0.68)!
    if (p >= 0.66) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(p * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      for (let i = 0; i < 24; i++) {
        ctx.rotate(Math.PI / 12);
        ctx.beginPath(); ctx.moveTo(280, 0); ctx.lineTo(780, -12); ctx.lineTo(780, 12); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // 2. Plush Driver Seat Backrest behind giant Harong!
    const vibY = p >= 0.68 ? Math.sin(p * 90) * 5 : 0;
    ctx.save();
    ctx.translate(W / 2, H / 2 + 125 + vibY);
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 8;
    G.Art.drawRoundedRect(ctx, -210, -355, 420, 430, 90);
    ctx.fill(); ctx.stroke();
    // Seat headrest cushion
    ctx.fillStyle = '#fde68a';
    G.Art.drawRoundedRect(ctx, -135, -425, 270, 92, 42);
    ctx.fill(); ctx.stroke();

    // 3. GIANT ADORABLE HARONG FILLING THE DRIVER'S SEAT!
    const expr = p >= 0.66 ? 'cheer' : p >= 0.44 ? 'excited' : 'happy';
    G.Art.drawDalsu(ctx, 0, 140, {
      state,
      time: p * 4,
      scale: 4.55,
      facing: 1,
      expression: expr,
      noShadow: true
    });

    // 4. ANIMATED SAFETY SEATBELT PULLING ACROSS CHEST -> "딸깍!!"
    const pullT = Math.min(1, p / 0.42);
    const easePull = 1 - Math.pow(1 - pullT, 3);
    const buckled = p >= 0.42;

    // Buckle receptacle on right hip
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 6;
    G.Art.drawRoundedRect(ctx, 118, 42, 54, 62, 12);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    G.Art.drawRoundedRect(ctx, 130, 56, 30, 20, 5);
    ctx.fill();

    // Seatbelt strap extending from top-left shoulder (-185, -170) to buckle (142, 62)!
    const tipX = -185 + (142 - (-185)) * easePull;
    const tipY = -170 + (62 - (-170)) * easePull;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-185, -170);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    // Cute safety stripe down center of seatbelt!
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-185, -170);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Silver metal tongue clicking into buckle!
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 5;
    G.Art.drawRoundedRect(ctx, tipX - 18, tipY - 14, 36, 28, 6);
    ctx.fill(); ctx.stroke();

    // Cute Harong paw pulling the belt during 0..0.46!
    if (p < 0.54) {
      ctx.fillStyle = '#fffdf7';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(tipX - 14, tipY + 6, 36, 28, -0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // "딸깍!! (CLICK!)" Starburst at buckle!
    if (buckled && p < 0.78) {
      const sp = (p - 0.42) / 0.36;
      const sc = Math.sin(Math.min(1, sp * 1.4) * Math.PI) * 1.2 + 0.4;
      ctx.save();
      ctx.translate(142, 62);
      ctx.scale(sc, sc);
      G.Art.drawStar(ctx, 0, 0, 5, 62, 24, '#fef08a', '#f59e0b');
      ctx.restore();
    }
    ctx.restore(); // end seat & Harong

    // 5. Cute Car Dashboard & Steering Wheel across bottom foreground!
    ctx.fillStyle = '#f472b6';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H - 108);
    ctx.quadraticCurveTo(W / 2, H - 145, W, H - 108);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Steering Wheel turning slightly as engine starts!
    ctx.save();
    ctx.translate(W / 2, H - 56 + vibY);
    ctx.rotate(p >= 0.66 ? Math.sin(p * 26) * 0.14 : 0);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 5; ctx.stroke();
    G.Art.drawHeart(ctx, 0, 4, 15, '#fef08a');
    ctx.restore();

    // 6. Big Cheerful Safety & Launch Banners!
    ctx.save();
    ctx.textAlign = 'center';
    if (p < 0.42) {
      G.Art.drawSpeechBubble(ctx, W / 2 + 275, 225, '차 탈 땐 안전벨트 먼저! 🚗', {
        bg: '#ffffff', border: '#ec4899', color: '#be185d', fontSize: 26
      });
    } else if (p < 0.68) {
      ctx.fillStyle = '#dcfce7';
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 6;
      G.Art.drawRoundedRect(ctx, W / 2 - 270, 86, 540, 76, 38);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#166534';
      ctx.font = '900 34px "Malgun Gothic", sans-serif';
      ctx.fillText('딸깍! ✅ 안전벨트 착용 완료!', W / 2, 136);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 6;
      G.Art.drawRoundedRect(ctx, W / 2 - 310, 82, 620, 82, 41);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.font = '900 38px "Malgun Gothic", sans-serif';
      ctx.fillText('🚗 부릉부릉~ 산길 모험 출발!! 💨', W / 2, 136);
    }
    ctx.restore();

    // Brief white flash transition out
    if (p >= 0.90) {
      const a = (p - 0.90) / 0.10;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, a)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  /**
   * Draws an ornate Golden Treasure Chest overflowing with Pearls (진주) & Jewels (보석)!
   */
  function drawTreasureChest(ctx, x, y, openP, time, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';

    // Golden light beams radiating out when chest opens!
    if (openP > 0.1) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, openP) * 0.65;
      const g = ctx.createRadialGradient(0, -45, 10, 0, -45, 195);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, '#fef08a');
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -45, 195, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    if(G.Pages.ready('keepsakes')){
      const opened=openP>.42;
      const h=opened?178:148;
      G.Pages.stamp(ctx,opened?'opened':'chest',-88,40-h,176,h);
      if(opened) G.Pages.gleam(ctx,25,-68,39,.67+.3*Math.sin(time*3));
      ctx.restore();
      return;
    }

    // Back open lid!
    const lidH = 54 * (1 - openP * 0.45);
    ctx.fillStyle = '#92400e';
    G.Art.drawRoundedRect(ctx, -84, -74 - openP * 48, 168, lidH, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-84, -56 - openP * 48, 168, 12);

    // Overflowing Pearls (진주) & Colorful Sparkling Jewels (보석들) inside!
    if (openP > 0.15) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (openP - 0.15) / 0.45);
      // Luminous white & pink pearls!
      [[-50, -44], [-34, -54], [-14, -46], [8, -56], [28, -46], [48, -42], [-22, -38], [18, -38]].forEach(([px, py]) => {
        const pg = ctx.createRadialGradient(px - 3, py - 3, 1, px, py, 10);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.7, '#fce7f3');
        pg.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2; ctx.stroke();
      });
      // Sparkling faceted gems (ruby, sapphire, emerald, amethyst, diamond)!
      const gems = [
        [-40, -64, '#ef4444'], [-12, -72, '#38bdf8'], [18, -70, '#34d399'],
        [42, -62, '#a855f7'], [0, -58, '#f472b6']
      ];
      gems.forEach(([gx, gy, col], i) => {
        ctx.fillStyle = col;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(gx, gy - 14);
        ctx.lineTo(gx + 12, gy);
        ctx.lineTo(gx, gy + 12);
        ctx.lineTo(gx - 12, gy);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (Math.sin(time * 6 + i) > 0.2) {
          G.Art.drawStar(ctx, gx + 4, gy - 10, 4, 7, 2.5, '#ffffff');
        }
      });
      ctx.restore();
    }

    // Chest front base box
    ctx.fillStyle = '#b45309';
    ctx.lineWidth = 4;
    G.Art.drawRoundedRect(ctx, -84, -44, 168, 78, 12);
    ctx.fill(); ctx.stroke();
    // Golden trim bands & heart keyhole lock!
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-84, -44, 168, 14); ctx.strokeRect(-84, -44, 168, 14);
    ctx.fillRect(-58, -44, 16, 78); ctx.strokeRect(-58, -44, 16, 78);
    ctx.fillRect(42, -44, 16, 78); ctx.strokeRect(42, -44, 16, 78);
    G.Art.drawRoundedRect(ctx, -18, -36, 36, 36, 10);
    ctx.fill(); ctx.stroke();
    G.Art.drawHeart(ctx, 0, -16, 9, '#fb7185');

    ctx.restore();
  }

  /**
   * Warm loving Winged Angel Mom & Dad Harong for the Happy Family Ending!
   */
  function drawParentDalsu(ctx, role, x, y, time, opts = {}) {
    const scale = opts.scale || 1.25;
    const facing = opts.facing || 1;
    const hugging = !!opts.hugging;
    const isMom = role === 'mom';
    const bob = Math.sin(time * 3 + (isMom ? 0 : 1.5)) * -2;

    ctx.save();
    ctx.translate(x, y - 42 * scale + bob * scale);
    ctx.scale(scale * facing, scale);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath(); ctx.ellipse(0, 42 - bob, 26, 7, 0, 0, Math.PI * 2); ctx.fill();

    // Soft angel wings
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.translate(-20, 4);
      ctx.rotate(-0.15 + Math.sin(time * 4) * 0.14);
      ctx.fillStyle = isMom ? '#fff1f2' : '#f0f9ff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(-28, -32, -52, -14, -36, 6);
      ctx.bezierCurveTo(-50, 16, -38, 34, -20, 24);
      ctx.bezierCurveTo(-22, 36, -4, 34, 4, 14);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    });

    // Legs & taller cozy body
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath(); ctx.ellipse(-10, 36, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(10, 36, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (isMom) {
      // Mom's warm flowing pastel coral-pink dress!
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.moveTo(-18, -4); ctx.lineTo(18, -4); ctx.lineTo(28, 36);
      ctx.quadraticCurveTo(0, 42, -28, 36); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-19, 8, 38, 6);
      G.Art.drawHeart(ctx, 0, 11, 6, '#fef08a');
    } else {
      // Dad's cozy sky-blue cardigan & warm golden scarf!
      ctx.fillStyle = '#60a5fa';
      G.Art.drawRoundedRect(ctx, -22, -4, 44, 38, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      G.Art.drawRoundedRect(ctx, -20, -6, 40, 10, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillRect(6, 2, 9, 18); ctx.strokeRect(6, 2, 9, 18);
    }

    // Loving arms (reach forward warmly when hugging Harong!)
    ctx.fillStyle = '#fffdf7';
    if (hugging && !opts.frontArms) {
      ctx.beginPath(); ctx.ellipse(26, 8, 16, 7, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (!hugging) {
      ctx.beginPath(); ctx.ellipse(-22, 10, 8, 6, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(22, 10, 8, 6, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath(); ctx.arc(0, -28, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Rosy cheeks & loving gentle smiling face `^ ω ^`!
    ctx.fillStyle = '#fda4af';
    ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.ellipse(-18, -21, 6, 3.5, 0, 0, Math.PI * 2); ctx.ellipse(18, -21, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-10, -29, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -29, 5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, -18); ctx.quadraticCurveTo(-3.5, -13, 0, -18); ctx.quadraticCurveTo(3.5, -13, 7, -18);
    ctx.stroke();

    // Mom's cute flower ribbon OR Dad's cute glasses!
    if (isMom) {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(16, -50, 10, 6, 0.3, 0, Math.PI * 2); ctx.ellipse(24, -44, 10, 6, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(20, -47, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(-10, -29, 9, 0, Math.PI * 2); ctx.arc(10, -29, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -29); ctx.lineTo(1, -29); ctx.stroke();
    }

    // Golden family angel halo!
    ctx.strokeStyle = '#b45309'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(0, -64, 18, 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4.8;
    ctx.beginPath(); ctx.ellipse(0, -64, 18, 6, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.restore();
  }

  /**
   * Draws one of the 4 permanent (non-consumable) World Treasure Materials!
   */
  function drawWorldGem(ctx, gemId, x, y, time, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';

    if (gemId === 'cave_crystal') {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      g.addColorStop(0, 'rgba(192, 132, 252, 0.7)');
      g.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      // Left shard
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(-12, 12); ctx.lineTo(-18, -8); ctx.lineTo(-6, -14); ctx.lineTo(-2, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Right shard
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.moveTo(2, 12); ctx.lineTo(8, -12); ctx.lineTo(18, -4); ctx.lineTo(12, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Main center amethyst prism
      ctx.fillStyle = '#a855f7';
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(11, -6); ctx.lineTo(7, 14); ctx.lineTo(-7, 14); ctx.lineTo(-11, -6); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(5, -6); ctx.lineTo(0, 10); ctx.lineTo(-4, -6); ctx.closePath(); ctx.fill();
      G.Art.drawStar(ctx, 8, -18, 4, 7 + Math.sin(time * 6) * 2, 2.5, '#ffffff');
    } else if (gemId === 'mountain_amber') {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      g.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      // Golden Acorn Jewel body!
      const ag = ctx.createLinearGradient(-12, -8, 12, 18);
      ag.addColorStop(0, '#fef08a'); ag.addColorStop(0.5, '#f59e0b'); ag.addColorStop(1, '#b45309');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-15, 16, 0, 22); ctx.quadraticCurveTo(15, 16, 14, -4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Acorn cap + stem + leaf!
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(0, -5, 17, 9, 0, Math.PI, 0); ctx.lineTo(17, -2); ctx.quadraticCurveTo(0, 3, -17, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(4, -22); ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(12, -16, 8, 4.5, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, -6, 4, 4, 6 + Math.sin(time * 6) * 1.5, 2.2, '#ffffff');
    } else if (gemId === 'ice_snowgem') {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      g.addColorStop(0, 'rgba(56, 189, 248, 0.72)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.rotate(Math.sin(time * 2) * 0.12);
      // 6-point Snowflake Diamond!
      ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(14, 0); ctx.lineTo(0, 16); ctx.lineTo(-14, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(7, 0); ctx.lineTo(0, 9); ctx.lineTo(-7, 0); ctx.closePath();
      ctx.fill();
      ctx.restore();
      G.Art.drawStar(ctx, 10, -14, 4, 6.5, 2.4, '#ffffff');
    } else {
      // Luminous Ocean Pearl (진주) with iridescent pink-white sheen!
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      g.addColorStop(0.55, 'rgba(244, 114, 182, 0.45)');
      g.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
      const pg = ctx.createRadialGradient(-6, -7, 2, 0, 0, 19);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.45, '#fff1f2');
      pg.addColorStop(0.82, '#fbcfe8');
      pg.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glossy specular shine!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-6, -7, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 12, -13, 4, 7 + Math.sin(time * 7) * 2, 2.5, '#fef08a', '#f472b6');
    }
    ctx.restore();
  }

  /**
   * Draws each World's Quirky Cute Gatekeeper!
   * - 'mole': 보석 두더지 모구 (World 1 Cave)
   * - 'squirrel': 다람쥐 대장 토리 (World 2 Mountain)
   * - 'penguin': 눈꽃 펭귄 핑핑 (World 3 Ice Kingdom)
   * - 'clam': 울보 진주조개 뽀글이 (World 4 Ocean — with Jia's special Pearl-in-Shell & Waterfall Tears animation!)
   */
  function drawGatekeeper(ctx, gkId, x, y, time, opts = {}) {
    const scale = opts.scale || 1.25;
    const mood = opts.mood || 'idle'; // 'idle' | 'wrong' | 'happy' | 'opening' | 'crying'
    const hasGem = opts.hasGem !== false;
    const shellOpen = opts.shellOpen !== undefined ? opts.shellOpen : (mood === 'opening' || mood === 'crying' ? 1 : 0.42);

    ctx.save();
    const wobbleX = mood === 'crying' ? Math.sin(time * 38) * 4.5 : mood === 'wrong' ? Math.sin(time * 30) * 6 : 0;
    const bounceY = mood === 'happy' ? -Math.abs(Math.sin(time * 10)) * 16 : Math.sin(time * 3.2) * -3;
    ctx.translate(x + wobbleX, y + bounceY * scale);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath(); ctx.ellipse(0, 6, 48, 12, 0, 0, Math.PI * 2); ctx.fill();

    if (gkId === 'mole') {
      // ---- 1. 보석 두더지 모구 (Cave Crystal Mole) ----
      // Cute dirt mound base
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.ellipse(0, 2, 52, 16, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Round chubby body
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(0, -34, 38, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cream belly
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(0, -20, 24, 24, 0, 0, Math.PI * 2); ctx.fill();
      // Cute pink paws
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.ellipse(-34, -26, 12, 8, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(34, -26, 12, 8, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Yellow Miner Safety Helmet + Glowing Headlamp!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(0, -56, 34, Math.PI, 0); ctx.lineTo(38, -54); ctx.lineTo(-38, -54); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.arc(0, -72, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
      ctx.beginPath(); ctx.arc(0, -72, 22 + Math.sin(time * 6) * 3, 0, Math.PI * 2); ctx.fill();
      // Face: big pink oval nose + cute eyes + whiskers!
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(0, -40, 10, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (mood === 'happy') {
        ctx.beginPath(); ctx.arc(-15, -48, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(15, -48, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else {
        ctx.fillStyle = OUTLINE;
        ctx.beginPath(); ctx.arc(-15, -48, 4.5, 0, Math.PI * 2); ctx.arc(15, -48, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-13.5, -49.5, 1.6, 0, Math.PI * 2); ctx.arc(16.5, -49.5, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      // Cute bucktooth smile
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -32, 8, 6); ctx.strokeRect(-4, -32, 8, 6);
      if (hasGem) drawWorldGem(ctx, 'cave_crystal', -36, -42 + Math.sin(time * 5) * 3, time, 0.78);
    } else if (gkId === 'squirrel') {
      // ---- 2. 다람쥐 대장 토리 (Mountain Acorn Squirrel) ----
      // Giant fluffy swirly tail behind!
      ctx.save();
      ctx.translate(28, -28);
      ctx.rotate(Math.sin(time * (mood === 'happy' ? 14 : 4)) * 0.14);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.bezierCurveTo(44, 18, 56, -54, 18, -62);
      ctx.bezierCurveTo(-4, -66, -12, -36, 8, -28);
      ctx.bezierCurveTo(22, -24, 16, 4, 0, 16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.arc(22, -40, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Ears
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.ellipse(-20, -76, 8, 13, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(20, -76, 8, 13, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Body & emerald ranger cape
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.ellipse(0, -24, 30, 32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(0, -20, 18, 21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#10b981';
      G.Art.drawRoundedRect(ctx, -26, -42, 52, 13, 6); ctx.fill(); ctx.stroke();
      // Round head + puffy cheeks
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(0, -58, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.ellipse(-18, -50, 9, 7, 0, 0, Math.PI * 2); ctx.ellipse(18, -50, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
      // Cute Acorn Cap beret!
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(0, -82, 26, 12, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -94); ctx.lineTo(4, -104); ctx.stroke();
      // Eyes & happy mouth
      if (mood === 'happy') {
        ctx.beginPath(); ctx.arc(-11, -60, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(11, -60, 5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else {
        ctx.fillStyle = OUTLINE;
        ctx.beginPath(); ctx.arc(-11, -60, 4.5, 0, Math.PI * 2); ctx.arc(11, -60, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-9.5, -61.5, 1.8, 0, Math.PI * 2); ctx.arc(12.5, -61.5, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.arc(0, -53, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -47); ctx.quadraticCurveTo(0, -42, 6, -47); ctx.stroke();
      if (hasGem) drawWorldGem(ctx, 'mountain_amber', -38, -32 + Math.sin(time * 5) * 3, time, 0.8);
    } else if (gkId === 'penguin') {
      // ---- 3. 눈꽃 펭귄 핑핑 (Ice Kingdom Crown Penguin) ----
      // Cute webbed orange feet
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.ellipse(-15, 0, 13, 7, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(15, 0, 13, 7, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Flapping flippers
      const flap = Math.sin(time * (mood === 'happy' ? 16 : 5)) * 0.35;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.translate(dir * 32, -40);
        ctx.rotate(dir * (0.4 + flap));
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(0, 10, 10, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      // Round chubby pastel blue body & snowy white belly
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(0, -42, 36, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -34, 26, 33, 0, 0, Math.PI * 2); ctx.fill();
      // Warm coral-red winter scarf!
      ctx.fillStyle = '#fb7185';
      G.Art.drawRoundedRect(ctx, -28, -50, 56, 12, 6); ctx.fill(); ctx.stroke();
      ctx.fillRect(10, -40, 11, 20); ctx.strokeRect(10, -40, 11, 20);
      // Golden Ice Crown!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(-17, -98); ctx.lineTo(-6, -90); ctx.lineTo(0, -102); ctx.lineTo(6, -90); ctx.lineTo(17, -98); ctx.lineTo(14, -84); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Rosy cheeks, yellow beak & sparkling eyes!
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.ellipse(-18, -62, 6, 3.5, 0, 0, Math.PI * 2); ctx.ellipse(18, -62, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(-8, -64); ctx.lineTo(8, -64); ctx.lineTo(0, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (mood === 'happy') {
        ctx.beginPath(); ctx.arc(-12, -70, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(12, -70, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else {
        ctx.fillStyle = OUTLINE;
        ctx.beginPath(); ctx.arc(-12, -70, 4.5, 0, Math.PI * 2); ctx.arc(12, -70, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-10.5, -71.5, 1.8, 0, Math.PI * 2); ctx.arc(13.5, -71.5, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      if (hasGem) drawWorldGem(ctx, 'ice_snowgem', -42, -46 + Math.sin(time * 5) * 3, time, 0.82);
    } else {
      // ---- 4. 울보 진주조개 뽀글이 (JIA'S SPECIAL WEEPING PEARL CLAM!!) ----
      // Tear puddles on seafloor when crying!
      if (mood === 'crying') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.beginPath(); ctx.ellipse(-58, 6, 34 + Math.sin(time * 8) * 4, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(58, 6, 34 + Math.cos(time * 8) * 4, 10, 0, 0, Math.PI * 2); ctx.fill();
      }

      // Lower Scalloped Clam Shell Base
      const botGrad = ctx.createLinearGradient(0, -30, 0, 12);
      botGrad.addColorStop(0, '#f9a8d4');
      botGrad.addColorStop(1, '#c084fc');
      ctx.fillStyle = botGrad;
      ctx.beginPath();
      ctx.moveTo(-64, -22);
      ctx.quadraticCurveTo(-56, 12, 0, 12);
      ctx.quadraticCurveTo(56, 12, 64, -22);
      ctx.quadraticCurveTo(32, -8, 0, -10);
      ctx.quadraticCurveTo(-32, -8, -64, -22);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Plush Pink Velvet Cushion Inside Shell!
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.ellipse(0, -24, 54, 22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffe4e6';
      ctx.beginPath();
      ctx.ellipse(0, -24, 34, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // INSIDE SHELL: Either the Luminous Pearl nestled safely OR an empty comic outline!
      if (hasGem) {
        drawWorldGem(ctx, 'ocean_pearl', 0, -30 + Math.sin(time * 4) * 1.5, time, 1.15);
      } else {
        // Comical dashed empty spot where the pearl USED to be!
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, -26, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#9f1239';
        ctx.font = '900 11px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('텅~', 0, -22);
        ctx.restore();
      }

      // Upper Hinged Scalloped Clam Lid (opens wider when giving pearl or crying!)
      const lidLift = 26 + shellOpen * 44;
      const lidTilt = mood === 'crying' ? Math.sin(time * 24) * 0.08 : 0;
      ctx.save();
      ctx.translate(0, -26);
      ctx.rotate(lidTilt);

      const topGrad = ctx.createLinearGradient(0, -lidLift - 38, 0, -lidLift + 26);
      topGrad.addColorStop(0, '#f472b6');
      topGrad.addColorStop(0.55, '#fbcfe8');
      topGrad.addColorStop(1, '#d8b4fe');
      ctx.fillStyle = topGrad;
      ctx.beginPath();
      ctx.moveTo(-66, -lidLift + 16);
      ctx.bezierCurveTo(-68, -lidLift - 48, -28, -lidLift - 62, 0, -lidLift - 58);
      ctx.bezierCurveTo(28, -lidLift - 62, 68, -lidLift - 48, 66, -lidLift + 16);
      // Cute scalloped wavy lip!
      ctx.quadraticCurveTo(44, -lidLift + 26, 22, -lidLift + 16);
      ctx.quadraticCurveTo(0, -lidLift + 28, -22, -lidLift + 16);
      ctx.quadraticCurveTo(-44, -lidLift + 26, -66, -lidLift + 16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Shell ridges
      ctx.strokeStyle = 'rgba(147, 51, 234, 0.35)';
      ctx.lineWidth = 2.4;
      [-32, -16, 0, 16, 32].forEach((rx) => {
        ctx.beginPath(); ctx.moveTo(rx * 0.45, -lidLift - 50); ctx.lineTo(rx * 1.45, -lidLift + 12); ctx.stroke();
      });

      // Clam's Expressive Face right on the upper lid!
      const faceY = -lidLift - 16;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.2;

      if (mood === 'crying') {
        // ---- HILARIOUS WATERFALL TEARS CRYING FACE!! ----
        // Giant wobbling blue waterfall tear streams gushing from BOTH eyes!
        [-1, 1].forEach((dir) => {
          const ex = dir * 20;
          ctx.save();
          const tg = ctx.createLinearGradient(ex, faceY, ex + dir * 42, 34);
          tg.addColorStop(0, '#bae6fd');
          tg.addColorStop(0.5, '#38bdf8');
          tg.addColorStop(1, 'rgba(56, 189, 248, 0.55)');
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.moveTo(ex - dir * 5, faceY + 4);
          ctx.quadraticCurveTo(ex + dir * 28, faceY + 18, ex + dir * 44, 34);
          ctx.lineTo(ex + dir * 26, 34);
          ctx.quadraticCurveTo(ex + dir * 14, faceY + 20, ex + dir * 5, faceY + 4);
          ctx.closePath();
          ctx.fill();
          // Animated falling white water streaks inside tear waterfall!
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 2.2;
          const dropOff = (time * 85) % 24;
          ctx.beginPath();
          ctx.moveTo(ex + dir * 12, faceY + 12 + dropOff * 0.6);
          ctx.lineTo(ex + dir * 20, faceY + 26 + dropOff * 0.6);
          ctx.stroke();
          // Flying splash teardrop!
          const spl = (time * 5 + (dir > 0 ? 0.5 : 0)) % 1;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(ex + dir * (22 + spl * 34), faceY - 4 - Math.sin(spl * Math.PI) * 20, 4.5 * (1 - spl * 0.4), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Squeezed comical crying eyes `> <` with teary rim!
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(-27, faceY - 8); ctx.lineTo(-14, faceY - 1); ctx.lineTo(-27, faceY + 6);
        ctx.moveTo(27, faceY - 8); ctx.lineTo(14, faceY - 1); ctx.lineTo(27, faceY + 6);
        ctx.stroke();

        // Big open wailing comical mouth!
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.ellipse(0, faceY + 13, 12 + Math.sin(time * 20) * 2, 9 + Math.cos(time * 20) * 1.5, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else {
        // Proud / cute clam eyes + rosy cheeks!
        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.ellipse(-34, faceY + 8, 7, 4, 0, 0, Math.PI * 2); ctx.ellipse(34, faceY + 8, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = OUTLINE;
        ctx.beginPath(); ctx.arc(-19, faceY, 5.5, 0, Math.PI * 2); ctx.arc(19, faceY, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-17, faceY - 2, 2.2, 0, Math.PI * 2); ctx.arc(21, faceY - 2, 2.2, 0, Math.PI * 2); ctx.fill();
        // Cute smug smile
        ctx.beginPath(); ctx.moveTo(-8, faceY + 10); ctx.quadraticCurveTo(0, faceY + 16, 8, faceY + 10); ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* =====================================================================
   * RAINBOW CARD PIECE (🌈 1 / 2 / 3) & PERSONALIZED LEGEND VIP CARD (👑)
   * + LEGEND KIOSK CARD-INSERTION ANIMATION!
   * ===================================================================== */
  function drawRainbowCardPiece(ctx, x, y, slotNum, unlocked, time = 0, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const w = 136;
    const h = 186;
    if (unlocked) {
      // Shimmering aura glow
      const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 118);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.78)');
      glow.addColorStop(0.55, 'rgba(244, 114, 182, 0.35)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();

      // Prismatic Rainbow Card body!
      const rg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      const shift = (Math.sin(time * 2.5 + slotNum) + 1) * 0.12;
      rg.addColorStop(0, '#fb7185');
      rg.addColorStop(Math.min(0.95, 0.22 + shift), '#fde047');
      rg.addColorStop(Math.min(0.96, 0.48 + shift * 0.5), '#34d399');
      rg.addColorStop(Math.min(0.97, 0.74), '#38bdf8');
      rg.addColorStop(1, '#c084fc');
      ctx.fillStyle = rg;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 5;
      G.Art.drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
      ctx.fill(); ctx.stroke();

      // Inner crisp frame
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      G.Art.drawRoundedRect(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 12);
      ctx.stroke();

      // Animated holographic sheen sweep
      ctx.save();
      G.Art.drawRoundedRect(ctx, -w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 14);
      ctx.clip();
      const sx = -150 + ((time * 130 + slotNum * 85) % 340);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.beginPath();
      ctx.moveTo(sx, -h / 2); ctx.lineTo(sx + 34, -h / 2);
      ctx.lineTo(sx - 20, h / 2); ctx.lineTo(sx - 54, h / 2);
      ctx.closePath(); ctx.fill();
      ctx.restore();

      // Glowing Rainbow Emblem Circle
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -16, 40, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🌈', 0, -15);
      ctx.textBaseline = 'alphabetic';

      // Slot number pill
      ctx.fillStyle = 'rgba(30, 27, 75, 0.86)';
      G.Art.drawRoundedRect(ctx, -46, 36, 92, 30, 15);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 25px "Malgun Gothic", sans-serif';
      ctx.fillText(`${slotNum}번`, 0, 60);

      // Corner stars
      G.Art.drawStar(ctx, -w / 2 + 20, -h / 2 + 20, 4, 7, 3, '#ffffff');
      G.Art.drawStar(ctx, w / 2 - 20, -h / 2 + 20, 4, 7, 3, '#fef08a');
    } else {
      // Locked mysterious silhouette card slot!
      ctx.fillStyle = 'rgba(30, 41, 59, 0.62)';
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([9, 7]);
      G.Art.drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 18);
      ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath(); ctx.arc(0, -16, 36, 0, Math.PI * 2); ctx.fill();
      ctx.font = '38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔒', 0, -15);
      ctx.textBaseline = 'alphabetic';

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '900 25px "Malgun Gothic", sans-serif';
      ctx.fillText(`${slotNum}번`, 0, 52);
    }

    ctx.restore();
  }

  /**
   * Personalized Holographic Rainbow-Gold LEGEND VIP CARD!
   * Draws the player's ACTUAL current Harong (outfit, wings, accessory) & custom character name!
   */
  function drawLegendCard(ctx, x, y, state, time = 0, opts = {}) {
    const scale = opts.scale !== undefined ? opts.scale : 1;
    const tilt = opts.tilt || 0;
    const s = state || G.state || {};
    const playerName = (s.slotName && String(s.slotName).trim()) ? String(s.slotName).trim().replace(/^하롱이 [123]$/, '하롱이') : '하롱이';
    const w = 396;
    const h = 236;

    ctx.save();
    ctx.translate(x, y);
    if (tilt) ctx.rotate(tilt);
    ctx.scale(scale, scale);

    // Radiant golden-rainbow halo behind card
    if (!opts.noGlow) {
      const hg = ctx.createRadialGradient(0, 0, 40, 0, 0, 260);
      hg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      hg.addColorStop(0.5, 'rgba(244, 114, 182, 0.34)');
      hg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.ellipse(0, 0, 260, 180, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    G.Art.drawRoundedRect(ctx, -w / 2 + 6, -h / 2 + 10, w, h, 24);
    ctx.fill();

    // Base Holographic Gold + Prismatic Rainbow Gradient!
    const bg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.24, '#f472b6');
    bg.addColorStop(0.52, '#38bdf8');
    bg.addColorStop(0.76, '#c084fc');
    bg.addColorStop(1, '#facc15');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 6.5;
    G.Art.drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 24);
    ctx.fill(); ctx.stroke();

    // Royal Dark-Gold Outer Outline & Inner Filigree Border
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    G.Art.drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 24);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.4;
    G.Art.drawRoundedRect(ctx, -w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 17);
    ctx.stroke();

    // Soft glass overlay plate for crisp legibility
    ctx.fillStyle = 'rgba(255, 253, 247, 0.24)';
    G.Art.drawRoundedRect(ctx, -w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 15);
    ctx.fill();

    // Animated diagonal holographic sheen sweep!
    ctx.save();
    G.Art.drawRoundedRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 18);
    ctx.clip();
    const sweep = -340 + ((time * 210) % 760);
    const sg = ctx.createLinearGradient(sweep, -h / 2, sweep + 90, h / 2);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.52)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sweep, -h / 2); ctx.lineTo(sweep + 95, -h / 2);
    ctx.lineTo(sweep + 15, h / 2); ctx.lineTo(sweep - 80, h / 2);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // ---- LEFT GILDED PORTRAIT FRAME WITH PLAYER'S ACTUAL LIVE HARONG! ----
    const fx = -114;
    const fy = 6;
    ctx.save();
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4.5;
    G.Art.drawRoundedRect(ctx, fx - 58, fy - 76, 116, 146, 18);
    ctx.fill(); ctx.stroke();

    // Soft pastel starry backdrop inside portrait frame
    ctx.save();
    G.Art.drawRoundedRect(ctx, fx - 54, fy - 72, 108, 138, 14);
    ctx.clip();
    const pg = ctx.createLinearGradient(fx, fy - 72, fx, fy + 66);
    pg.addColorStop(0, '#fdf2f8');
    pg.addColorStop(0.55, '#fef9c3');
    pg.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = pg;
    ctx.fillRect(fx - 54, fy - 72, 108, 138);
    G.Art.drawStar(ctx, fx - 34, fy - 50, 4, 6, 2.5, '#facc15');
    G.Art.drawStar(ctx, fx + 34, fy - 46, 4, 5.5, 2.2, '#f472b6');
    // Draw Player's ACTUAL Harong (current outfit, wings, accessory)!
    G.Art.drawDalsu(ctx, fx, fy + 48, {
      state: s,
      time,
      scale: 0.92,
      facing: 1,
      expression: 'cheer',
      showWeapon: false,
      injuryLevel: 0
    });
    ctx.restore();
    ctx.restore();

    // ---- RIGHT PERSONALIZED VIP TEXT & SMART GOLD CHIP ----
    ctx.save();
    // Top Royal Header Pill
    ctx.fillStyle = 'rgba(30, 27, 75, 0.88)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.6;
    G.Art.drawRoundedRect(ctx, -38, -94, 214, 34, 17);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 23px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('👑 레전드 👑', 69, -71);

    // Metallic Gold IC Chip (just like a real VIP kiosk pass!)
    const chipX = -32;
    const chipY = -44;
    const cg = ctx.createLinearGradient(chipX, chipY, chipX + 42, chipY + 30);
    cg.addColorStop(0, '#fef08a'); cg.addColorStop(0.5, '#f59e0b'); cg.addColorStop(1, '#fde047');
    ctx.fillStyle = cg;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    G.Art.drawRoundedRect(ctx, chipX, chipY, 42, 30, 6);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(chipX + 14, chipY); ctx.lineTo(chipX + 14, chipY + 30);
    ctx.moveTo(chipX + 28, chipY); ctx.lineTo(chipX + 28, chipY + 30);
    ctx.moveTo(chipX, chipY + 15); ctx.lineTo(chipX + 42, chipY + 15);
    ctx.stroke();

    // 3 Mini Rainbow Gem Dots next to chip
    ['#fb7185', '#fde047', '#38bdf8'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(34 + i * 24, -29, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Big Personalized Character Name Plaque!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.6;
    G.Art.drawRoundedRect(ctx, -38, -2, 214, 52, 14);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e1b4b';
    ctx.font = '900 25px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    const dispName = playerName.length > 8 ? `${playerName.slice(0, 7)}…` : playerName;
    ctx.fillText(`${dispName} 님`, 69, 32, 198);

    ctx.fillStyle = '#fff7af';
    ctx.font = '900 23px "Malgun Gothic", sans-serif';
    ctx.fillText('✨ 모험의 전설 ✨', 69, 86);
    ctx.restore();

    // Corner Sparkle Stars
    G.Art.drawStar(ctx, -w / 2 + 22, -h / 2 + 22, 4, 8, 3, '#ffffff');
    G.Art.drawStar(ctx, w / 2 - 22, -h / 2 + 22, 4, 8, 3, '#fef08a');
    G.Art.drawStar(ctx, w / 2 - 22, h / 2 - 22, 4, 7, 2.8, '#ffffff');

    ctx.restore();
  }

  /**
   * Sleek Full-Screen Legend Card Kiosk Insertion Animation!
   * Used when entering the [👑 레전드] Kiosk in ShopScene & InteriorShopScene!
   * progress: 0..1 (~1.45s)
   */
  function drawLegendKioskAnim(ctx, state, progress, time, title = '👑 레전드 VIP 키오스크') {
    const W = 1280;
    const H = 720;
    const p = Math.max(0, Math.min(1, progress));
    const s = state || G.state || {};
    const playerName = (s.slotName && String(s.slotName).trim()) ? String(s.slotName).trim().replace(/^하롱이 [123]$/, '하롱이') : '하롱이';

    // Royal deep indigo + golden spotlight backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.55, '#312e81');
    bg.addColorStop(1, '#581c87');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Spinning faint golden rays behind kiosk
    ctx.save();
    ctx.translate(W / 2, 340);
    ctx.rotate(time * 0.45);
    ctx.fillStyle = 'rgba(254, 240, 138, 0.08)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate((Math.PI * 2) / 12);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-42, -780); ctx.lineTo(42, -780); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    // ---- GOLDEN VIP KIOSK TERMINAL BODY ----
    const kx = W / 2;
    const ky = 305;
    const verified = p >= 0.62;
    const scanning = p >= 0.42 && p < 0.62;

    ctx.save();
    ctx.translate(kx, ky);

    // Kiosk Stand Pedestal
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    G.Art.drawRoundedRect(ctx, -120, 190, 240, 160, 18);
    ctx.fill(); ctx.stroke();

    // Main Kiosk Cabinet
    const cabG = ctx.createLinearGradient(-230, -230, 230, 220);
    cabG.addColorStop(0, '#fef08a');
    cabG.addColorStop(0.28, '#f59e0b');
    cabG.addColorStop(0.75, '#d97706');
    cabG.addColorStop(1, '#92400e');
    ctx.fillStyle = cabG;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 6;
    G.Art.drawRoundedRect(ctx, -235, -235, 470, 445, 34);
    ctx.fill(); ctx.stroke();

    // Kiosk Header Marquee
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.5;
    G.Art.drawRoundedRect(ctx, -195, -214, 390, 48, 22);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 22px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 0, -182);

    // Kiosk Digital Display Screen
    const scrBg = verified ? '#064e3b' : scanning ? '#0c4a6e' : '#0f172a';
    ctx.fillStyle = scrBg;
    ctx.strokeStyle = verified ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 4.5;
    G.Art.drawRoundedRect(ctx, -195, -148, 390, 204, 20);
    ctx.fill(); ctx.stroke();

    // Screen Content by Phase!
    if (!verified && !scanning) {
      ctx.fillStyle = '#bae6fd';
      ctx.font = '900 24px "Malgun Gothic", sans-serif';
      ctx.fillText('💳 레전드 카드를 넣어주세요!', 0, -64);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 32px sans-serif';
      ctx.fillText('⬇  쓱— 투입 중!  ⬇', 0, -12 + Math.sin(time * 10) * 6);
    } else if (scanning) {
      const scanP = (p - 0.42) / 0.20;
      ctx.fillStyle = '#38bdf8';
      ctx.font = '900 26px "Malgun Gothic", sans-serif';
      ctx.fillText('✨ VIP 홀로그램 확인 중…', 0, -62);
      // Glowing cyan scan bar sweeping across screen!
      ctx.fillStyle = '#0ea5e9';
      G.Art.drawRoundedRect(ctx, -140, -24, 280, 26, 13); ctx.fill();
      ctx.fillStyle = '#fde047';
      G.Art.drawRoundedRect(ctx, -136, -20, Math.max(18, 272 * scanP), 18, 9); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 16px "Malgun Gothic", sans-serif';
      ctx.fillText('삐빅! 카드 인식 완료!', 0, 32);
    } else {
      // Verified! Green/Rainbow celebration!
      const vPop = Math.min(1, (p - 0.62) / 0.14);
      ctx.save();
      ctx.scale(0.85 + vPop * 0.15, 0.85 + vPop * 0.15);
      ctx.fillStyle = '#34d399';
      ctx.beginPath(); ctx.arc(0, -86, 36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-16, -86); ctx.lineTo(-4, -73); ctx.lineTo(18, -99); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 26px "Malgun Gothic", sans-serif';
      ctx.fillText('✅ VIP 인증 완료!!', 0, -18);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.fillText(`어서 오세요, ${playerName} 님! 👑`, 0, 22, 450);
      ctx.restore();
    }

    // ---- GLOWING CARD READER SLOT & SLIDING PERSONALIZED LEGEND CARD! ----
    const slotY = 112;
    // Reader bezel
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = verified ? '#34d399' : '#facc15';
    ctx.lineWidth = 4;
    G.Art.drawRoundedRect(ctx, -162, slotY - 22, 324, 56, 16);
    ctx.fill(); ctx.stroke();

    // Glowing dark slit where card slides in!
    ctx.fillStyle = '#020617';
    G.Art.drawRoundedRect(ctx, -138, slotY - 7, 276, 16, 8);
    ctx.fill();
    // LED indicator light next to slot
    ctx.fillStyle = verified ? '#4ade80' : scanning ? '#38bdf8' : '#facc15';
    ctx.beginPath(); ctx.arc(146, slotY + 2, 7, 0, Math.PI * 2); ctx.fill();

    // Clip BELOW the slit so the Legend Card literally disappears INSIDE the slot!
    const insertP = Math.min(1, p / 0.48);
    const easeIn = insertP * insertP * (3 - 2 * insertP);
    if (p < 0.72) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-340, slotY + 1, 680, 500);
      ctx.clip();
      const cardY = (slotY + 235) - easeIn * 238; // slides smoothly UP right into the slot!
      drawLegendCard(ctx, 0, cardY, s, time, { scale: 0.64, noGlow: true });
      ctx.restore();
    }

    // Sparkles bursting out when verified!
    if (verified) {
      const vp = (p - 0.62) / 0.38;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + time * 1.4;
        const dist = 90 + vp * 195;
        G.Art.drawStar(ctx, Math.cos(a) * dist, -40 + Math.sin(a) * dist * 0.65, 5, 13 * (1 - vp * 0.4), 5.5,
          i % 2 === 0 ? '#fef08a' : '#f472b6', '#ffffff');
      }
    }

    ctx.restore();

    // Bottom subtle skip hint
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '800 16px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(verified ? '✨ 비밀 레전드 상품 진열대가 열립니다!! ✨' : '💳 레전드 카드 투입 중… (터치 / ★ 바로 열기)', W / 2, H - 30);
    ctx.restore();
  }

  // One shared pose for the island and the printed spread. The last frame holds.
  function drawHug(c,x,y,age,scale,child={}) {
    const t=G.ArtStyle.still()?1.7:Math.min(1.7,age);
    const p=Math.min(1,t/1.45), ease=p*p*(3-2*p);
    const gap=137-81*ease;
    const {oval,stroke}=G.Book.pen(c,G.ArtStyle.ink,3);
    c.save();c.translate(x,y);c.scale(scale,scale);
    oval(0,0,115,10,'#78385333',null);
    for(const side of [-1,1]) {
      c.save();c.translate(gap*side,-12);c.rotate(-side*.16*ease);
      drawParentDalsu(c,side<0?'mom':'dad',0,0,t,{scale:1,facing:-side,hugging:p>.62,frontArms:true});
      c.restore();
    }
    G.Art.drawDalsu(c,0,4,{time:t,scale:.88,expression:p>.72?'bed':'cheer',...child});
    if(p>.62) {
      for(const side of [-1,1]) {
        c.save();c.scale(side,1);c.translate(gap,-36);
        c.rotate(.75*(1-ease));
        const sleeve=side<0?'#f9a8d4':'#60a5fa';
        stroke('M-8 0 Q-15 10 -29 12',G.ArtStyle.ink,18);
        stroke('M-8 0 Q-15 10 -29 12',sleeve,12);
        oval(-35,13,10,7,'#fffdf7');c.restore();
      }
      G.Art.drawHeart(c,0,-114,11*ease,'#f65470');
    }
    c.restore();
  }

  G.WorldArt = {
    drawHug,
    drawDalsuCar,
    drawDalsuBoat,
    drawSeatbeltCutin,
    drawTreasureChest,
    drawParentDalsu,
    drawWorldGem,
    drawGatekeeper,
    drawRainbowCardPiece,
    drawLegendCard,
    drawLegendKioskAnim
  };
})(window.DalsuGame);
