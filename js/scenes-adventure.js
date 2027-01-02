window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const W = 1280;
  const H = 720;

  /* =====================================================================
   * SHARED SUPER PROFESSOR TIMER BAR HUD
   * ===================================================================== */
  function drawSuperTimerBar(ctx, timer, maxDur, level, time) {
    if (timer <= 0) return;
    ctx.save();
    const bx = 485;
    const by = 58;
    const bw = 420;
    const ratio = Math.max(0, Math.min(1, timer / Math.max(1, maxDur)));
    const pulse = timer <= 3 ? (0.65 + 0.35 * Math.sin(time * 18)) : 1;
    ctx.globalAlpha = pulse;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = level >= 3 ? '#38bdf8' : '#facc15';
    ctx.lineWidth = 3;
    G.Art.drawRoundedRect(ctx, bx, by, bw, 30, 15);
    ctx.fill();
    ctx.stroke();

    const grad = ctx.createLinearGradient(bx, by, bx + bw, by);
    if (level >= 5) {
      grad.addColorStop(0, '#fb7185');
      grad.addColorStop(0.35, '#facc15');
      grad.addColorStop(0.7, '#34d399');
      grad.addColorStop(1, '#38bdf8');
    } else if (level >= 3) {
      grad.addColorStop(0, '#0284c7');
      grad.addColorStop(0.5, '#38bdf8');
      grad.addColorStop(1, '#fde047');
    } else {
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(1, '#fef08a');
    }
    ctx.fillStyle = grad;
    G.Art.drawRoundedRect(ctx, bx + 4, by + 4, Math.max(14, (bw - 8) * ratio), 22, 11);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 13px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    const tag = level >= 5 ? '👑 하이퍼 박사 MAX' : level === 4 ? '🌌 우주 박사 Lv.4' : level === 3 ? '⚡ 썬더 박사 Lv.3' : `💡 슈퍼 박사 Lv.${level}`;
    ctx.fillText(`${tag} — 무적 ${timer.toFixed(1)}초!`, bx + bw / 2, by + 20);
    ctx.restore();
  }

  /* =====================================================================
   * SHARED SLEEK THEMED STAGE EXIT GATES & CHECKERED FINISH LINES
   * ===================================================================== */
  function drawCaveExitPortal(ctx, gx, groundY, time, isExitToMtn) {
    ctx.save();
    ctx.translate(gx, groundY);

    // 1. Warm diagonal light beam spilling onto the cave floor ahead of the gate!
    const beam = ctx.createLinearGradient(-150, -10, 40, -160);
    beam.addColorStop(0, isExitToMtn ? 'rgba(254, 240, 138, 0.0)' : 'rgba(186, 230, 253, 0.0)');
    beam.addColorStop(0.55, isExitToMtn ? 'rgba(254, 240, 138, 0.24)' : 'rgba(125, 211, 252, 0.24)');
    beam.addColorStop(1, isExitToMtn ? 'rgba(254, 249, 195, 0.55)' : 'rgba(224, 242, 254, 0.52)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-190, 0);
    ctx.lineTo(-68, -148);
    ctx.lineTo(68, -148);
    ctx.lineTo(74, 0);
    ctx.closePath();
    ctx.fill();

    // 2. Plush royal welcome carpet & animated guiding chevrons on cave floor!
    const carpGrad = ctx.createLinearGradient(-125, 0, 70, 0);
    carpGrad.addColorStop(0, isExitToMtn ? 'rgba(34, 197, 94, 0.15)' : 'rgba(236, 72, 153, 0.15)');
    carpGrad.addColorStop(1, isExitToMtn ? '#22c55e' : '#fb7185');
    ctx.fillStyle = carpGrad;
    G.Art.drawRoundedRect(ctx, -124, -10, 198, 14, 7);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-112, -3); ctx.lineTo(68, -3);
    ctx.stroke();

    // Animated glowing guiding arrows leading into the exit!
    for (let i = 0; i < 3; i++) {
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * 6 - i * 1.1));
      const ax = -126 + i * 24;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ax - 6, -34); ctx.lineTo(ax + 4, -26); ctx.lineTo(ax - 6, -18);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Outer Glowing Halo behind sculpted arch
    const halo = ctx.createRadialGradient(0, -100, 20, 0, -100, 138);
    halo.addColorStop(0, isExitToMtn ? 'rgba(254, 249, 195, 0.82)' : 'rgba(224, 242, 254, 0.82)');
    halo.addColorStop(0.55, isExitToMtn ? 'rgba(74, 222, 128, 0.28)' : 'rgba(168, 85, 247, 0.28)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -100, 138, 0, Math.PI * 2); ctx.fill();

    // 4. Sculpted Double-Rim Storybook Archway Frame
    ctx.fillStyle = isExitToMtn ? '#fef3c7' : '#ede9fe';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, -104, 84, Math.PI, 0);
    ctx.lineTo(84, 0);
    ctx.lineTo(-84, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // 5. Clipped Scenic Portal Interior!
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -100, 64, Math.PI, 0);
    ctx.lineTo(64, 0);
    ctx.lineTo(-64, 0);
    ctx.closePath();
    ctx.clip();

    if (isExitToMtn) {
      // Bright sunlit mountain sky visible right through the cave exit!
      const sky = ctx.createLinearGradient(0, -165, 0, 0);
      sky.addColorStop(0, '#38bdf8');
      sky.addColorStop(0.58, '#bae6fd');
      sky.addColorStop(0.82, '#fef08a');
      sky.addColorStop(1, '#86efac');
      ctx.fillStyle = sky;
      ctx.fillRect(-68, -170, 136, 175);
      // Warm sun & fluffy cloud inside doorway
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(24, -128, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.arc(-24, -118, 13, 0, Math.PI * 2); ctx.arc(-10, -122, 16, 0, Math.PI * 2); ctx.arc(4, -118, 12, 0, Math.PI * 2); ctx.fill();
      // Distant lush mountain silhouette!
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(-18, -74); ctx.lineTo(26, -24); ctx.lineTo(66, -64); ctx.lineTo(66, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(14, -46); ctx.lineTo(66, 0); ctx.closePath(); ctx.fill();
    } else {
      // Pearlescent shimmering starlight portal for 1-1 Clear!
      const pg = ctx.createLinearGradient(0, -166, 0, 0);
      pg.addColorStop(0, '#38bdf8');
      pg.addColorStop(0.45, '#c084fc');
      pg.addColorStop(0.82, '#f472b6');
      pg.addColorStop(1, '#fef08a');
      ctx.fillStyle = pg;
      ctx.fillRect(-68, -170, 136, 175);
      // Shimmering concentric light ripples
      for (let r = 0; r < 3; r++) {
        const rad = 18 + ((time * 28 + r * 26) % 68);
        ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.72 - rad / 95)})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -82, rad, 0, Math.PI * 2); ctx.stroke();
      }
      // Rising golden sparkles inside portal
      for (let s = 0; s < 7; s++) {
        const sx = Math.sin(time * 2.2 + s * 1.9) * 38;
        const sy = -((time * 42 + s * 25) % 150) - 8;
        G.Art.drawStar(ctx, sx, sy, 4, 7, 3, '#fef08a');
      }
    }
    ctx.restore();

    // Inner Arch Crisp Gold Trim Outline
    ctx.strokeStyle = isExitToMtn ? '#f59e0b' : '#a855f7';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -100, 64, Math.PI, 0);
    ctx.lineTo(64, 0);
    ctx.moveTo(-64, 0);
    ctx.lineTo(-64, -100);
    ctx.stroke();

    // Embedded Pastel Crystals along the outer arch curve!
    const gemCols = isExitToMtn ? ['#22c55e', '#facc15', '#38bdf8', '#facc15', '#22c55e'] : ['#f472b6', '#fde047', '#38bdf8', '#fde047', '#f472b6'];
    for (let i = 0; i < 5; i++) {
      const ang = Math.PI * 1.14 + (i / 4) * Math.PI * 0.72;
      const cx = Math.cos(ang) * 74;
      const cy = -104 + Math.sin(ang) * 74;
      ctx.fillStyle = gemCols[i];
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Twin Warm Fairy Lanterns flanking the pillars!
    [-74, 74].forEach((lx, idx) => {
      const sway = Math.sin(time * 3.2 + idx * 1.5) * 2.5;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(lx, -76); ctx.lineTo(lx + sway, -58); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(lx + sway, -50, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
      ctx.beginPath(); ctx.arc(lx + sway, -50, 16 + Math.sin(time * 6 + idx) * 2, 0, Math.PI * 2); ctx.fill();
    });

    // 6. Sleek Crowned Goal Ribbon Crest neatly mounted on arch top!
    const bob = Math.sin(time * 4) * 3;
    ctx.save();
    ctx.translate(0, -206 + bob);
    // Decorative flutter tails behind ribbon
    ctx.fillStyle = isExitToMtn ? '#16a34a' : '#db2777';
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-114, -4); ctx.lineTo(-132, 6); ctx.lineTo(-124, 18); ctx.lineTo(-104, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(114, -4); ctx.lineTo(132, 6); ctx.lineTo(124, 18); ctx.lineTo(104, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Main sleek pill banner
    const rbGrad = ctx.createLinearGradient(0, -22, 0, 22);
    if (isExitToMtn) { rbGrad.addColorStop(0, '#34d399'); rbGrad.addColorStop(1, '#059669'); }
    else { rbGrad.addColorStop(0, '#fb7185'); rbGrad.addColorStop(1, '#ec4899'); }
    ctx.fillStyle = rbGrad;
    G.Art.drawRoundedRect(ctx, -112, -22, 224, 44, 22);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 18.5px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isExitToMtn ? '☀️ 동굴 탈출!' : '🏁 GOAL · 골인!', 0, 7);
    G.Art.drawStar(ctx, -96, -22, 5, 11, 5, '#fde047', '#92400e');
    G.Art.drawStar(ctx, 96, -22, 5, 11, 5, '#fde047', '#92400e');
    ctx.restore();

    ctx.restore();
  }

  function drawRacingFinishGate(ctx, ex, roadTopY, roadBotY, time, label, finished, finishTimer = 0) {
    ctx.save();
    // 1. Crisp 3-Column Checkered Finish Line painted across the full asphalt road!
    const roadH = roadBotY - roadTopY;
    const sq = 18;
    const cols = 3;
    const rows = Math.ceil(roadH / sq);
    ctx.save();
    ctx.beginPath();
    ctx.rect(ex - (cols * sq) / 2, roadTopY + 6, cols * sq, roadH - 12);
    ctx.clip();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#1e293b';
        ctx.fillRect(ex - (cols * sq) / 2 + c * sq, roadTopY + 6 + r * sq, sq, sq);
      }
    }
    ctx.restore();
    // Golden border strips flanking the checkered finish line
    ctx.fillStyle = '#facc15';
    ctx.fillRect(ex - (cols * sq) / 2 - 4, roadTopY + 6, 4, roadH - 12);
    ctx.fillRect(ex + (cols * sq) / 2, roadTopY + 6, 4, roadH - 12);

    // 2. Victory Finish Ribbon Tape across the road (snaps & flutters dramatically when crossed!)
    ctx.save();
    if (!finished) {
      const wave = Math.sin(time * 8) * 5;
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(ex, roadTopY + 12);
      ctx.quadraticCurveTo(ex + wave, (roadTopY + roadBotY) / 2, ex, roadBotY - 12);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(ex, roadTopY + 12);
      ctx.quadraticCurveTo(ex + wave, (roadTopY + roadBotY) / 2, ex, roadBotY - 12);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const snap = Math.min(1, finishTimer * 3.2);
      ctx.globalAlpha = Math.max(0, 1 - snap * 0.8);
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(ex, roadTopY + 12);
      ctx.quadraticCurveTo(ex + 40 * snap, roadTopY + 85, ex + 85 * snap, roadTopY + 135 - 30 * snap);
      ctx.moveTo(ex, roadBotY - 12);
      ctx.quadraticCurveTo(ex + 40 * snap, roadBotY - 85, ex + 85 * snap, roadBotY - 135 + 30 * snap);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Sleek Striped Racing Towers at Top & Bottom Road Curbs (with depth!)
    const drawPillar = (px, topY, botY) => {
      const pw = 20;
      const ph = botY - topY;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, px - pw / 2, topY, pw, ph, 7);
      ctx.fill();
      ctx.save();
      G.Art.drawRoundedRect(ctx, px - pw / 2, topY, pw, ph, 7);
      ctx.clip();
      ctx.fillStyle = '#fb7185';
      for (let sy = topY - 10; sy < botY + 10; sy += 24) {
        ctx.beginPath();
        ctx.moveTo(px - pw / 2 - 4, sy);
        ctx.lineTo(px + pw / 2 + 4, sy - 10);
        ctx.lineTo(px + pw / 2 + 4, sy + 2);
        ctx.lineTo(px - pw / 2 - 4, sy + 12);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      G.Art.drawRoundedRect(ctx, px - pw / 2, topY, pw, ph, 7);
      ctx.stroke();
      // Pedestal foot + golden star finial
      ctx.fillStyle = '#334155';
      G.Art.drawRoundedRect(ctx, px - 16, botY - 10, 32, 12, 5); ctx.fill();
      G.Art.drawStar(ctx, px, topY - 8, 5, 13, 6, '#fde047', '#92400e');
      ctx.restore();
    };
    // Back (top-edge) sleek gantry tower + fluttering checkered flag
    drawPillar(ex - 110, 146, roadTopY + 10);
    drawPillar(ex + 110, 146, roadTopY + 10);

    // 4. Grand Overhead Festival Gantry Arch spanning cleanly above the road!
    ctx.save();
    const archGrad = ctx.createLinearGradient(0, 128, 0, 188);
    archGrad.addColorStop(0, '#fb7185');
    archGrad.addColorStop(1, '#e11d48');
    ctx.fillStyle = archGrad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    G.Art.drawRoundedRect(ctx, ex - 126, 126, 252, 62, 22);
    ctx.fill(); ctx.stroke();

    // Crisp checkered trim stripe along bottom of gantry
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#1e293b';
      ctx.fillRect(ex - 112 + i * 16, 174, 16, 9);
    }

    // Twinkling warm festival bulbs along top of gantry!
    for (let i = 0; i < 9; i++) {
      const lit = (Math.floor(time * 7) + i) % 2 === 0;
      ctx.fillStyle = lit ? '#fef08a' : '#fda4af';
      ctx.beginPath(); ctx.arc(ex - 96 + i * 24, 134, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label || '🏁 GOAL!', ex, 165);

    // Fluttering pastel pennant flags on left & right gantry tips!
    [-126, 126].forEach((dx, idx) => {
      const dir = dx < 0 ? -1 : 1;
      const flutter = Math.sin(time * 9 + idx * 1.8) * 5;
      ctx.fillStyle = idx === 0 ? '#38bdf8' : '#facc15';
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ex + dx, 134);
      ctx.lineTo(ex + dx + dir * 32, 144 + flutter);
      ctx.lineTo(ex + dx, 158);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });
    ctx.restore();

    // Front-edge compact safety bollard at bottom curb (never obscures Dalsu's car!)
    ctx.save();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
    G.Art.drawRoundedRect(ctx, ex - 10, roadBotY - 22, 20, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185'; ctx.fillRect(ex - 8, roadBotY - 14, 16, 8);
    G.Art.drawStar(ctx, ex, roadBotY - 28, 5, 10, 4.5, '#fde047', '#92400e');
    ctx.restore();

    ctx.restore();
  }

  function drawIceFinishGate(ctx, gx, groundY, time, label, finished, finishTimer = 0) {
    ctx.save();
    ctx.translate(gx, groundY);

    // 1. Shimmering Ice-Blue & White Checkered Finish Mat on the Snow!
    const sq = 16;
    for (let c = -2; c <= 2; c++) {
      ctx.fillStyle = (c + 2) % 2 === 0 ? '#ffffff' : '#0284c7';
      ctx.fillRect(c * sq - sq / 2, -6, sq, 12);
    }
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
    ctx.strokeRect(-40, -6, 80, 12);

    // 2. Soft Aurora Snow Glow behind Crystal Arch
    const glow = ctx.createRadialGradient(0, -145, 20, 0, -145, 160);
    glow.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
    glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.28)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, -145, 160, 0, Math.PI * 2); ctx.fill();

    // 3. Twin Sleek Crystal Candy-Ice Pillars (wide archway so Dalsu zooms cleanly through!)
    const drawCrystalPillar = (px) => {
      const pg = ctx.createLinearGradient(px - 12, -260, px + 12, 0);
      pg.addColorStop(0, '#e0f2fe');
      pg.addColorStop(0.5, '#7dd3fc');
      pg.addColorStop(1, '#38bdf8');
      ctx.fillStyle = pg;
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, px - 12, -265, 24, 265, 10);
      ctx.fill(); ctx.stroke();
      // Diagonal frost shine stripes
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let sy = -240; sy < -20; sy += 42) {
        ctx.fillRect(px - 7, sy, 6, 22);
      }
      // Snow cushion base
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(px, 0, 22, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    drawCrystalPillar(-96);
    drawCrystalPillar(96);

    // 4. Sweeping Frozen Aurora Overhead Arch!
    const archG = ctx.createLinearGradient(-115, -315, 115, -245);
    archG.addColorStop(0, '#38bdf8');
    archG.addColorStop(0.5, '#818cf8');
    archG.addColorStop(1, '#f472b6');
    ctx.fillStyle = archG;
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 4;
    G.Art.drawRoundedRect(ctx, -124, -318, 248, 62, 26);
    ctx.fill(); ctx.stroke();

    // Sparkling winter fairy lights along arch edge
    for (let i = 0; i < 9; i++) {
      const lit = (Math.floor(time * 8) + i) % 2 === 0;
      ctx.fillStyle = lit ? '#ffffff' : '#bae6fd';
      ctx.beginPath(); ctx.arc(-96 + i * 24, -308, 4.2, 0, Math.PI * 2); ctx.fill();
    }

    // Gleaming Snowflake Crest on Top Center!
    ctx.save();
    ctx.translate(0, -330);
    ctx.rotate(time * 0.8);
    G.Art.drawStar(ctx, 0, 0, 6, 20, 8, '#ffffff', '#0284c7');
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label || '🏁 GOAL!', 0, -278);

    // 5. Sparkling Ice Victory Finish Ribbon (snaps cleanly when crossed!)
    if (!finished) {
      const wave = Math.sin(time * 7) * 4;
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-84, -90);
      ctx.quadraticCurveTo(0, -82 + wave, 84, -90);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(-84, -90);
      ctx.quadraticCurveTo(0, -82 + wave, 84, -90);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const snap = Math.min(1, finishTimer * 3.2);
      ctx.globalAlpha = Math.max(0, 1 - snap * 0.85);
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-84, -90); ctx.lineTo(-24 - 22 * snap, -70 - 30 * snap);
      ctx.moveTo(84, -90);  ctx.lineTo(24 + 22 * snap, -70 - 30 * snap);
      ctx.stroke();
    }

    ctx.restore();
  }

  G.SharedAdventure = {
    drawSuperTimerBar,
    drawCaveExitPortal,
    drawRacingFinishGate,
    drawIceFinishGate
  };

  /* =====================================================================
   * 1. CAVE PLATFORMER SCENE (동굴 어드벤처 — Photo #1 + 슈퍼 박사 진화!)
   * ===================================================================== */
  const CaveScene = {
    time: 0,
    levelLen: 3750,
    camX: 0,
    player: null,
    platforms: [],
    bouncers: [],
    stalactites: [],
    coins: [],
    peaches: [],
    superBooks: [],
    monsters: [],
    projectiles: [],
    particles: [],
    popTexts: [],
    lightningFx: [],
    laserFx: null,
    afterimages: [],
    coinsEarned: 0,
    ambulanceRescue: null,
    portalTransition: 0,
    cutin: null,
    superTimer: 0,
    superMax: 8,
    superLevel: 1,
    superSkillCd: 0,
    superLaserCd: 0,
    shakeTimer: 0,
    swarmAnnounced: false,
    stage: null,

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[0];
      this.levelLen = this.stage.length || 6200;
      this.time = 0;
      this.camX = 0;
      this.coinsEarned = 0;
      this.projectiles = [];
      this.particles = [];
      this.popTexts = [];
      this.lightningFx = [];
      this.laserFx = null;
      this.afterimages = [];
      this.ambulanceRescue = null;
      this.portalTransition = 0;
      this.cutin = null;
      this.superTimer = 0;
      this.superMax = 8;
      this.superLevel = Math.max(1, G.state.smartLevel);
      this.superSkillCd = 0;
      this.superLaserCd = 0;
      this.shakeTimer = 0;
      this.swarmAnnounced = false;

      G.UI.hideOverlay();
      G.Audio.playBgm('cave');
      this.buildLevel();

      this.player = {
        x: 130,
        y: 520,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        coyote: 0,
        jumpBuf: 0,
        canDoubleJump: true,
        invuln: 0,
        hurtTimer: 0,
        shootCd: 0,
        safeX: 130,
        safeY: 520
      };

      G.UI.setHints([
        { badge: '◀▶', cls: 'hint-pad', label: '이동' },
        { badge: '★', cls: 'hint-confirm', label: '점프 / 날개 2단점프 (Space)' },
        { badge: '✦', cls: 'hint-action', label: '무기 발사 (X)' },
        { badge: '♥', cls: 'hint-special', label: '구급상자 사용 (C)' },
        { badge: '↩', cls: 'hint-cancel', label: '날개 점프 (Shift)' }
      ]);
      G.UI.toast(`⛰️ ${this.stage.name} 출발! 보물을 향해 앞으로 나아가요!`);
    },

    buildLevel() {
      const groundY = 580;
      const isDeep = this.stage && this.stage.id === '1-2';
      const len = this.levelLen;
      const extraSpeed = (isDeep ? 34 : 0) + Math.min(24, G.state.cavesCleared * 5);

      this.platforms = [];
      this.bouncers = [];
      this.stalactites = [];
      this.coins = [];
      this.peaches = [];
      this.superBooks = [];
      this.monsters = [];

      // Safe starting room (0..720)
      this.platforms.push({ x: 0, y: groundY, w: 720, h: 160, kind: 'ground' });
      this.platforms.push({ x: 360, y: 465, w: 155, h: 28, kind: 'ledge' });
      this.bouncers.push({ x: 645, y: groundY, bounceAnim: 0 });
      this.coins.push({ x: 260, y: 515, got: false }, { x: 320, y: 515, got: false }, { x: 420, y: 410, got: false }, { x: 470, y: 410, got: false });
      this.monsters.push({ x: 500, y: groundY, minX: 310, maxX: 610, vx: -(82 + extraSpeed), variant: 'cave', alive: true, hp: 1 });

      // Procedurally craft varied Cave Sections across the full 6200 ~ 8400px journey!
      let cursor = 840;
      let segIdx = 0;
      while (cursor < len - 1050) {
        const segW = 610 + (segIdx % 3) * 90;
        const gapW = isDeep ? (115 + (segIdx % 2) * 30) : (100 + (segIdx % 2) * 20);
        this.platforms.push({ x: cursor, y: groundY, w: segW, h: 160, kind: 'ground' });

        // Alternating elevated ledges & MOVING CRYSTAL PLATFORMS!
        if (segIdx % 2 === 0) {
          this.platforms.push({ x: cursor + 120, y: 458, w: 160, h: 28, kind: 'ledge' });
          this.platforms.push({
            x: cursor + 340, baseX: cursor + 340, y: 375, baseY: 375, w: 150, h: 26,
            kind: 'moving', moveAxis: 'y', amp: 52, spd: 2.1, phase: segIdx
          });
        } else {
          this.platforms.push({
            x: cursor + 170, baseX: cursor + 170, y: 435, baseY: 435, w: 155, h: 26,
            kind: 'moving', moveAxis: 'x', amp: 72, spd: 1.75, phase: segIdx
          });
          this.platforms.push({ x: cursor + 410, y: 370, w: 150, h: 28, kind: 'ledge' });
        }

        // Bouncy pink mushroom near the gap!
        this.bouncers.push({ x: cursor + segW - 42, y: groundY, bounceAnim: 0 });

        // Coins arc
        for (let c = 0; c < 4; c++) {
          this.coins.push({ x: cursor + 90 + c * 135, y: c % 2 === 0 ? 515 : 350, got: false });
        }

        // Mystic Peach every 2 sections for bandage recovery
        if (segIdx % 2 === 1) {
          this.peaches.push({ x: cursor + segW * 0.5, y: 305, got: false });
        }

        // Falling Ceiling Stalactites (1-2 & deeper half of 1-1!)
        if (isDeep || segIdx >= 3) {
          this.stalactites.push({
            x: cursor + 240, y: 38, baseY: 38, state: 'idle', timer: 0, vy: 0
          });
          if (isDeep) {
            this.stalactites.push({
              x: cursor + segW - 140, y: 38, baseY: 38, state: 'idle', timer: 0, vy: 0
            });
          }
        }

        // Ground patrolling monsters (escalating density!)
        const inClimax = cursor > len * 0.56;
        const mCount = isDeep ? (inClimax ? 3 : 2) : (inClimax ? 2 : 1);
        for (let m = 0; m < mCount; m++) {
          const mx = cursor + 120 + m * ((segW - 200) / Math.max(1, mCount));
          this.monsters.push({
            x: mx, y: groundY, minX: cursor + 45, maxX: cursor + segW - 55,
            vx: (m % 2 === 0 ? -1 : 1) * (88 + extraSpeed + (inClimax ? 26 : 0)),
            variant: m % 2 === 0 ? 'cave' : 'bouncy',
            alive: true, hp: 1
          });
        }

        // Swooping Purple Cave Crystal Bats on 1-2 (and late 1-1)!
        if (isDeep || (inClimax && segIdx % 2 === 0)) {
          this.monsters.push({
            x: cursor + segW * 0.52, y: 300, baseY: 295,
            minX: cursor + 60, maxX: cursor + segW - 60,
            vx: -(105 + extraSpeed), variant: 'bat', flyer: true, phase: segIdx * 1.4,
            alive: true, hp: 1
          });
        }

        cursor += segW + gapW;
        segIdx++;
      }

      // Final Climax Arena leading to Goal / Mole Gatekeeper!
      const finalStart = cursor;
      const finalW = Math.max(960, len - finalStart + 120);
      this.platforms.push({ x: finalStart, y: groundY, w: finalW, h: 160, kind: 'ground' });
      this.platforms.push({ x: finalStart + 180, y: 445, w: 185, h: 28, kind: 'ledge' });
      this.peaches.push({ x: finalStart + 270, y: 385, got: false });

      // Climax Monster Pack right before the exit (awesome target for Super Professor Mode!)
      const denCount = isDeep ? 6 : 3;
      for (let i = 0; i < denCount; i++) {
        this.monsters.push({
          x: finalStart + 160 + i * 115,
          y: groundY,
          minX: finalStart + 80,
          maxX: len - 280,
          vx: (i % 2 === 0 ? -1 : 1) * (105 + extraSpeed),
          variant: i % 2 === 0 ? 'cave' : 'bouncy',
          alive: true, hp: 1
        });
      }
      if (isDeep) {
        this.monsters.push({
          x: finalStart + 360, y: 300, baseY: 290, minX: finalStart + 120, maxX: len - 280,
          vx: -130, variant: 'bat', flyer: true, phase: 2.1, alive: true, hp: 1
        });
      }

      // Radiant Professor Book: Guaranteed on 1-2 right before the Climax Monster Den; 70% chance on 1-1!
      const spawnBook = (this.stage && this.stage.guaranteeBook) || Math.random() < 0.7;
      if (spawnBook) {
        const bx = isDeep ? Math.floor(len * 0.54) : Math.floor(len * (0.35 + Math.random() * 0.32));
        this.superBooks.push({ x: bx, y: 325, got: false });
      }
    },

    triggerSuperCutin() {
      const evolved = G.state.smartLevel;
      const lvl = Math.max(1, evolved);
      const dur = 8;
      this.cutin = { timer: 0, duration: 1.15, level: lvl, nextDuration: dur };
      G.Audio.sfx.superTransform();
      G.Input.vibrate(420, 0.75, 0.9);
      if (evolved === 0) {
        G.UI.toast('💡 꼬마 박사 체험 변신! 상점에서 책을 읽으면 Lv.3 전기 오로라까지 진화해요!', 3800);
      }
    },

    smashMonsterSuper(m, label, burstColor = '#fde047', playZap = false) {
      if (!m.alive) return;
      m.alive = false;
      this.coinsEarned += 4;
      this.shakeTimer = Math.max(this.shakeTimer, 0.14);
      if (playZap) G.Audio.sfx.zap();
      else G.Audio.sfx.superSmash();
      G.Input.vibrate(95, 0.45, 0.55);
      this.spawnBurst(m.x, m.y - 30, burstColor, 16);
      this.addPop(m.x, m.y - 65, label || '💥 무적 처치! +4원!', burstColor);
    },

    runSuperSkills(dt) {
      const p = this.player;
      const lvl = this.superLevel;
      this.superSkillCd -= dt;
      this.superLaserCd -= dt;

      // Lv.2+: Orbiting Golden Stars shield shreds nearby monsters automatically!
      if (lvl >= 2) {
        for (const m of this.monsters) {
          if (m.alive && Math.hypot(p.x - m.x, (p.y - 30) - (m.y - 30)) < 96) {
            this.smashMonsterSuper(m, '🌟 별빛 궤도 처치! +4원!', '#fef08a');
          }
        }
      }

      // Lv.5 MAX: Sweeping Rainbow Genius Laser Beam!
      if (lvl >= 5 && this.superLaserCd <= 0) {
        this.superLaserCd = 1.65;
        this.laserFx = { timer: 0.42, max: 0.42, y: p.y - 36, dir: p.facing };
        this.shakeTimer = 0.25;
        G.Audio.sfx.superLaser();
        G.Input.vibrate(240, 0.65, 0.85);
        for (const m of this.monsters) {
          if (!m.alive) continue;
          const ahead = p.facing > 0 ? (m.x >= p.x - 40 && m.x <= p.x + 860) : (m.x <= p.x + 40 && m.x >= p.x - 860);
          if (ahead && Math.abs((m.y - 30) - (p.y - 36)) < 130) {
            this.smashMonsterSuper(m, '👑 하이퍼 레이저!! +15원!', '#38bdf8');
          }
        }
      }

      if (this.superSkillCd > 0) return;

      if (lvl === 1) {
        // Lv.1: Auto glowing Lightbulb/Star Beams!
        this.superSkillCd = 0.36;
        G.Audio.sfx.shoot();
        this.projectiles.push({
          x: p.x + p.facing * 26, y: p.y - 36, vx: p.facing * 680, vy: 0, kind: 'super_star', life: 1.15
        });
      } else if (lvl === 2) {
        // Lv.2: Auto 3-Way Star Wave!
        this.superSkillCd = 0.38;
        G.Audio.sfx.shoot();
        [-130, 0, 130].forEach((vy) => {
          this.projectiles.push({
            x: p.x + p.facing * 24, y: p.y - 36, vx: p.facing * 690, vy, kind: 'super_wave', life: 1.1
          });
        });
      } else {
        // Lv.3+: Auto Chain Electric Lightning firing straight from Electric Aura!!
        this.superSkillCd = lvl >= 5 ? 0.24 : 0.30;
        const range = lvl >= 4 ? 540 : 440;
        const maxTargets = lvl >= 5 ? 3 : 2;
        const targets = this.monsters
          .filter((m) => m.alive && Math.hypot(m.x - p.x, (m.y - 30) - (p.y - 34)) < range)
          .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))
          .slice(0, maxTargets);

        if (targets.length > 0) {
          targets.forEach((m, i) => {
            this.lightningFx.push({
              x1: p.x, y1: p.y - 38, x2: m.x, y2: m.y - 30,
              life: 0.26, max: 0.26,
              color: lvl >= 5 ? '#f472b6' : i % 2 === 0 ? '#38bdf8' : '#fde047',
              seed: Math.floor(this.time * 40) + i * 7
            });
            this.smashMonsterSuper(m, '⚡ 번개 찌릿!! +15원!', '#38bdf8', true);
          });
        } else {
          // Even with no monster right next to Dalsu, electric sparks shoot forward visually!
          this.projectiles.push({
            x: p.x + p.facing * 28, y: p.y - 36, vx: p.facing * 740, vy: (Math.random() - 0.5) * 60,
            kind: 'elec_orb', life: 0.85
          });
        }

        // Lv.4+: Cosmic Comets rain from the ceiling!
        if (lvl >= 4) {
          const dropX = p.x + p.facing * (120 + Math.random() * 340);
          this.projectiles.push({
            x: dropX - p.facing * 90, y: 20, vx: p.facing * 260, vy: 560,
            kind: 'comet', life: 1.2
          });
        }
      }
    },

    addPop(x, y, text, color = '#fef08a') {
      this.popTexts.push({ x, y, text, color, life: 1.2 });
    },

    smashSnowMonsterSuper(ob, label, color = '#fde047', isZap = false) {
      if (!ob.alive) return;
      ob.alive = false;
      this.coinsEarned += 4;
      this.shakeTimer = Math.max(this.shakeTimer, 0.12);
      if (isZap) G.Audio.sfx.zap();
      else G.Audio.sfx.superSmash();
      G.Input.vibrate(90, 0.4, 0.5);
      this.addPop(ob.x, ob.y - 62, label || `💥 무적 ${this.stage && this.stage.mode === 'car' ? '자동차' : this.stage && this.stage.mode === 'boat' ? '보트' : '스키'} 처치! +4원!`, color);
    },

    runSkiSuperSkills(dt) {
      const py = this.playerY - this.jumpZ;
      const lvl = this.superLevel;
      this.superSkillCd -= dt;
      this.superLaserCd -= dt;

      // Lv.2+ orbiting stars shred nearby snow monsters
      if (lvl >= 2) {
        for (const ob of this.obstacles) {
          if (ob.alive && Math.hypot(ob.x - 280, ob.y - this.playerY) < 96) {
            this.smashSnowMonsterSuper(ob, '🌟 별빛 궤도 처치! +15원!', '#fef08a');
          }
        }
      }

      // Lv.5 MAX: Rainbow Super Laser across snow slope!
      if (lvl >= 5 && this.superLaserCd <= 0) {
        this.superLaserCd = 1.6;
        this.laserFx = { timer: 0.4, max: 0.4, y: py - 32 };
        this.shakeTimer = 0.22;
        G.Audio.sfx.superLaser();
        G.Input.vibrate(220, 0.6, 0.8);
        for (const ob of this.obstacles) {
          if (ob.alive && ob.x > 260 && Math.abs(ob.y - this.playerY) < 120) {
            this.smashSnowMonsterSuper(ob, '👑 하이퍼 레이저!! +15원!', '#38bdf8');
          }
        }
      }

      if (this.superSkillCd > 0) return;

      if (lvl === 1) {
        this.superSkillCd = 0.36;
        G.Audio.sfx.shoot();
        this.projectiles.push({ x: 315, y: py - 30, vx: 720, vy: 0, kind: 'super_star' });
      } else if (lvl === 2) {
        this.superSkillCd = 0.38;
        G.Audio.sfx.shoot();
        [-125, 0, 125].forEach((vy) => {
          this.projectiles.push({ x: 315, y: py - 30, vx: 740, vy, kind: 'super_wave' });
        });
      } else {
        this.superSkillCd = lvl >= 5 ? 0.24 : 0.30;
        const range = lvl >= 4 ? 560 : 460;
        const maxT = lvl >= 5 ? 3 : 2;
        const targets = this.obstacles
          .filter((ob) => ob.alive && ob.x > 250 && Math.hypot(ob.x - 280, ob.y - this.playerY) < range)
          .sort((a, b) => a.x - b.x)
          .slice(0, maxT);

        if (targets.length > 0) {
          targets.forEach((ob, i) => {
            this.lightningFx.push({
              x1: 285, y1: py - 34, x2: ob.x, y2: ob.y - 26,
              life: 0.26, max: 0.26,
              color: lvl >= 5 ? '#f472b6' : i % 2 === 0 ? '#38bdf8' : '#fde047',
              seed: Math.floor(this.time * 40) + i * 7
            });
            this.smashSnowMonsterSuper(ob, '⚡ 썬더 번개!! +15원!', '#38bdf8', true);
          });
        } else {
          this.projectiles.push({ x: 315, y: py - 30, vx: 780, vy: (Math.random() - 0.5) * 70, kind: 'elec_orb' });
        }

        if (lvl >= 4) {
          this.projectiles.push({ x: 460 + Math.random() * 420, y: 120, vx: 220, vy: 520, kind: 'comet' });
        }
      }
    },

    spawnBurst(x, y, color = '#facc15', count = 10) {
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 70 + Math.random() * 140;
        this.particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 40,
          color,
          life: 0.65 + Math.random() * 0.35
        });
      }
    },

    hurtDalsu(dmg, msg) {
      const p = this.player;
      if (p.invuln > 0 || this.ambulanceRescue || this.superTimer > 0) return;
      const dc = G.Data.getDifficultyConfig(G.state);
      const realDmg = Math.max(1, Math.round(dmg * dc.dmgScale));
      G.state.energy = Math.max(0, G.state.energy - realDmg);
      G.Data.saveState(G.state);
      G.UI.updateHUD();
      p.invuln = 1.6 * dc.invulnScale;
      p.hurtTimer = 0.7;
      p.vy = -380;
      G.Audio.sfx.hurt();
      G.Input.vibrate(220, 0.7, 0.8);
      this.spawnBurst(p.x, p.y - 30, '#fb7185', 12);

      const inj = G.Data.getInjuryLevel(G.state);
      const bandMsg = inj >= 3 ? '아야!! 붕대가 늘었어! 🩹' : '아야!! 밴드가 붙었어! 🩹';
      this.addPop(p.x, p.y - 85, msg || bandMsg, '#fda4af');

      if (G.state.energy <= 0) {
        // Kid-friendly Ambulance Rescue! No harsh game over!
        this.ambulanceRescue = { timer: 0, x: this.camX - 100 };
        G.Audio.sfx.ambulance();
        G.UI.toast('🚑 에너지가 다 떨어졌어요! 구급차가 달수를 병원으로 데려갑니다!');
      }
    },

    shootWeapon() {
      const p = this.player;
      if (p.shootCd > 0) return;
      if (G.state.weapon === 'none') {
        if (G.state.starAmmo > 0) G.state.weapon = 'star_gun';
        else if (G.state.arrows > 0) G.state.weapon = 'bow';
      }
      const w = G.state.weapon;
      if (!w || w === 'none') {
        this.addPop(p.x, p.y - 80, '상점에서 물총이나 하트 활을 살 수 있어요!', '#e2e8f0');
        p.shootCd = 0.6;
        return;
      }
      if (w === 'bow') {
        if (G.state.arrows <= 0) {
          G.state.weapon = G.state.starAmmo > 0 ? 'star_gun' : 'none';
          G.Data.saveState(G.state);
          G.UI.updateHUD();
          this.addPop(p.x, p.y - 80, '하트 화살을 다 썼어요! 상점에서 충전해요!', '#fdba74');
          G.Audio.sfx.error();
          p.shootCd = 0.5;
          return;
        }
        G.state.arrows -= 1;
        if (G.state.arrows <= 0) {
          G.state.weapon = G.state.starAmmo > 0 ? 'star_gun' : 'none';
          this.addPop(p.x, p.y - 96, '🏹 마지막 하트 화살 발사!', '#fda4af');
        }
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.arrow();
        this.projectiles.push({
          x: p.x + p.facing * 26,
          y: p.y - 34,
          vx: p.facing * 690,
          kind: 'arrow',
          life: 1.4
        });
        p.shootCd = 0.34;
      } else if (w === 'star_gun') {
        if (G.state.starAmmo <= 0) {
          G.state.weapon = G.state.arrows > 0 ? 'bow' : 'none';
          G.Data.saveState(G.state);
          G.UI.updateHUD();
          this.addPop(p.x, p.y - 80, '별빛 물총을 다 썼어요! 상점에서 충전해요!', '#bae6fd');
          G.Audio.sfx.error();
          p.shootCd = 0.5;
          return;
        }
        G.state.starAmmo -= 1;
        if (G.state.starAmmo <= 0) {
          G.state.weapon = G.state.arrows > 0 ? 'bow' : 'none';
          this.addPop(p.x, p.y - 96, '🔫 마지막 별탄 발사!', '#fde047');
        }
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.shoot();
        this.projectiles.push({
          x: p.x + p.facing * 26,
          y: p.y - 34,
          vx: p.facing * 560,
          kind: 'star',
          life: 1.2
        });
        p.shootCd = 0.32;
      }
    },

    swapWeapon() {
      if (G.state.starAmmo > 0 && G.state.arrows > 0) {
        G.state.weapon = G.state.weapon === 'star_gun' ? 'bow' : 'star_gun';
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.uiMove();
        this.addPop(this.player.x, this.player.y - 82, G.state.weapon === 'star_gun' ? '🔫 별빛 물총 장착!' : '🏹 하트 활 장착!', '#fef08a');
      }
    },

    useMedkit() {
      if (G.state.medkits <= 0) {
        this.addPop(this.player.x, this.player.y - 80, '구급상자가 없어요!', '#cbd5e1');
        G.Audio.sfx.error();
        return;
      }
      if (G.state.energy >= G.state.maxEnergy) {
        this.addPop(this.player.x, this.player.y - 80, '이미 에너지가 풀(만피)이에요!', '#86efac');
        return;
      }
      G.state.medkits -= 1;
      G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + 8);
      G.Data.saveState(G.state);
      G.UI.updateHUD();
      G.Audio.sfx.peach();
      this.spawnBurst(this.player.x, this.player.y - 35, '#34d399', 14);
      this.addPop(this.player.x, this.player.y - 85, '🧰 구급상자! 에너지 +8!', '#86efac');
    },

    update(dt) {
      this.time += dt;
      const p = this.player;

      // Full-screen anime Super Professor transformation cut-in pauses gameplay cleanly!
      if (this.cutin) {
        this.cutin.timer += dt;
        if (this.cutin.timer >= this.cutin.duration) {
          this.superLevel = this.cutin.level;
          this.superMax = this.cutin.nextDuration;
          this.superTimer = this.cutin.nextDuration;
          this.superSkillCd = 0.05;
          this.superLaserCd = 0.35;
          this.cutin = null;
          G.Audio.playBgm('super');
          this.spawnBurst(p.x, p.y - 36, '#fde047', 22);
          this.addPop(p.x, p.y - 95, `⚡ 슈퍼 박사 Lv.${this.superLevel} 출격!!`, '#fde047');
        }
        return;
      }

      // Particles, lightning FX, laser FX, afterimages, popups
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      this.lightningFx.forEach((l) => { l.life -= dt; });
      this.lightningFx = this.lightningFx.filter((l) => l.life > 0);
      if (this.laserFx) {
        this.laserFx.timer -= dt;
        if (this.laserFx.timer <= 0) this.laserFx = null;
      }
      this.afterimages.forEach((a) => { a.life -= dt; });
      this.afterimages = this.afterimages.filter((a) => a.life > 0);

      this.particles.forEach((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 320 * dt;
        pt.life -= dt;
      });
      this.particles = this.particles.filter((pt) => pt.life > 0);
      this.popTexts.forEach((t) => { t.y -= 42 * dt; t.life -= dt; });
      this.popTexts = this.popTexts.filter((t) => t.life > 0);

      // Ambulance rescue cutscene
      if (this.ambulanceRescue) {
        this.ambulanceRescue.timer += dt;
        this.ambulanceRescue.x += 480 * dt;
        if (this.ambulanceRescue.timer >= 2.2) {
          if (G.handleAdventureDefeat) {
            G.handleAdventureDefeat(this.stage, this.coinsEarned);
          } else {
            G.state.energy = 2;
            G.state.money += this.coinsEarned;
            G.state.arrivedByAmbulance = true;
            G.Data.saveState(G.state);
            G.UI.updateHUD();
            G.switchScene('hospital');
          }
        }
        return;
      }

      // Stage Clear Portal transition -> Stage -2 faces World Gatekeeper; Stage -1 goes straight to Gacha!
      if (this.portalTransition > 0) {
        this.portalTransition += dt;
        if (this.portalTransition >= 1.25) {
          const st = this.stage || G.Data.STAGES[0];
          if (G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id]) {
            G.switchScene('gatekeeper', { stage: st, coinsEarned: this.coinsEarned });
          } else {
            const bonus = Math.round((st.clearBonus || 45) * G.Data.getDifficultyConfig(G.state).rewardScale);
            G.Data.markStageCleared(G.state, st.id);
            G.state.money += this.coinsEarned + bonus;
            G.Data.saveState(G.state);
            G.UI.updateHUD();
            G.switchScene('gacha', { earnedSoFar: this.coinsEarned + bonus, clearedStage: st });
          }
        }
        return;
      }

      // Super Professor Mode countdown & automatic flashy skills!
      if (this.superTimer > 0) {
        this.superTimer -= dt;
        this.runSuperSkills(dt);
        if (Math.floor(this.time * 22) !== Math.floor((this.time - dt) * 22)) {
          this.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.22 });
        }
        if (this.superTimer <= 0) {
          this.superTimer = 0;
          G.Audio.sfx.superEnd();
          G.Audio.playBgm('cave');
          this.addPop(p.x, p.y - 88, '슈퍼 박사 모드 종료! ✨', '#e2e8f0');
        }
      }

      if (p.invuln > 0) p.invuln -= dt;
      if (p.hurtTimer > 0) p.hurtTimer -= dt;
      if (p.shootCd > 0) p.shootCd -= dt;

      // Horizontal movement (extra zippy in Super Professor Mode + diagonal-safe touch/stick fallback!)
      let move = 0;
      if (G.Input.held.left) move -= 1;
      if (G.Input.held.right) move += 1;
      if (move === 0 && G.Input.stick && Math.abs(G.Input.stick.x) > 0.26) {
        move = G.Input.stick.x > 0 ? 1 : -1;
      }
      const speed = this.superTimer > 0 ? 410 : 325;
      p.vx = move * speed;
      if (move !== 0) p.facing = move > 0 ? 1 : -1;

      // Jump + Angel Wing Double Jump! (with 160ms Jump Buffer + 160ms Coyote Time!)
      const jumpTrigger = G.Input.justPressed.confirm;
      const flutterTrigger = G.Input.justPressed.cancel;
      if (jumpTrigger) p.jumpBuf = 0.16;
      else if (p.jumpBuf > 0) p.jumpBuf = Math.max(0, p.jumpBuf - dt);

      if (p.onGround) {
        p.coyote = 0.16;
        p.canDoubleJump = true;
      } else {
        p.coyote = Math.max(0, p.coyote - dt);
      }

      if (p.jumpBuf > 0 && p.coyote > 0) {
        p.vy = -595;
        p.onGround = false;
        p.coyote = 0;
        p.jumpBuf = 0;
        G.Audio.sfx.jump();
      } else if ((jumpTrigger || flutterTrigger) && !p.onGround && p.canDoubleJump) {
        p.vy = -515;
        p.canDoubleJump = false;
        p.jumpBuf = 0;
        G.Audio.sfx.flutter();
        this.spawnBurst(p.x, p.y - 10, '#ffffff', 6);
      }

      // Weapon, Weapon Swap (LB/RB) & Medkit
      if (G.Input.justPressed.action) this.shootWeapon();
      if (G.Input.justPressed.prevTab || G.Input.justPressed.nextTab) this.swapWeapon();
      if (G.Input.justPressed.special) this.useMedkit();

      // Update Moving Crystal Platforms!
      for (const pl of this.platforms) {
        if (pl.kind === 'moving') {
          const prevPlX = pl.x;
          if (pl.moveAxis === 'x') {
            pl.x = pl.baseX + Math.sin(this.time * pl.spd + pl.phase) * pl.amp;
            pl.dx = pl.x - prevPlX;
          } else {
            pl.y = pl.baseY + Math.sin(this.time * pl.spd + pl.phase) * pl.amp;
            pl.dx = 0;
          }
        }
      }

      // Gravity & platform collision
      p.vy += 1380 * dt;
      if (p.vy > 780) p.vy = 780;

      const prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.x = Math.max(40, Math.min(this.levelLen - 60, p.x));
      p.onGround = false;

      for (const pl of this.platforms) {
        if (p.x + 18 > pl.x && p.x - 18 < pl.x + pl.w) {
          if (p.vy >= 0 && prevY <= pl.y + 18 && p.y >= pl.y) {
            p.y = pl.y;
            p.vy = 0;
            p.onGround = true;
            if (pl.kind === 'moving' && pl.dx) p.x += pl.dx;
            if (pl.kind === 'ground') {
              p.safeX = Math.max(pl.x + 50, Math.min(pl.x + pl.w - 50, p.x));
              p.safeY = pl.y;
            }
          }
        }
      }

      // Falling Ceiling Stalactites (tremble warning -> drop!)
      for (const st of this.stalactites) {
        if (st.state === 'idle' && Math.abs(p.x - st.x) < 195) {
          st.state = 'warn';
          st.timer = 0.62;
        } else if (st.state === 'warn') {
          st.timer -= dt;
          if (st.timer <= 0) {
            st.state = 'fall';
            st.vy = 180;
          }
        } else if (st.state === 'fall') {
          st.vy += 1180 * dt;
          st.y += st.vy * dt;
          if (Math.abs(p.x - st.x) < 28 && Math.abs((p.y - 30) - st.y) < 36) {
            st.state = 'broken';
            this.spawnBurst(st.x, st.y, '#94a3b8', 10);
            if (this.superTimer > 0) {
              this.addPop(st.x, st.y - 25, '💥 종유석 산산조각!', '#fde047');
            } else {
              this.hurtDalsu(2, '아야! 떨어지는 종유석 조심! 🪨');
            }
          } else if (st.y >= 575) {
            st.state = 'broken';
            this.spawnBurst(st.x, 570, '#94a3b8', 8);
          }
        }
      }

      // Announce Climax Cave Den on 1-2!
      if (!this.swarmAnnounced && this.stage && this.stage.swarmAt > 0 && p.x > this.levelLen * this.stage.swarmAt) {
        this.swarmAnnounced = true;
        G.UI.toast('⚠️ 깊은 동굴 괴물 소굴 진입!! 박사책으로 쓸어버려요!! ⚡', 3200);
      }

      // Bouncy pink cave mushrooms!
      for (const b of this.bouncers) {
        if (b.bounceAnim > 0) b.bounceAnim -= dt * 4;
        if (Math.abs(p.x - b.x) < 36 && Math.abs(p.y - (b.y - 18)) < 26 && p.vy >= 0) {
          p.vy = -740;
          p.canDoubleJump = true;
          b.bounceAnim = 1;
          G.Audio.sfx.jump();
          this.spawnBurst(b.x, b.y - 20, '#f472b6', 8);
        }
      }

      // Gentle pit rescue (wings lift Dalsu back up safely!)
      if (p.y > H + 70) {
        p.x = p.safeX;
        p.y = p.safeY - 40;
        p.vy = -340;
        this.hurtDalsu(2, '아야! 천사 날개로 올라왔어! 🪽');
      }

      // Collect coins
      for (const c of this.coins) {
        if (!c.got && Math.hypot(p.x - c.x, (p.y - 34) - c.y) < 38) {
          c.got = true;
          this.coinsEarned += 2;
          G.Audio.sfx.coin();
          this.spawnBurst(c.x, c.y, '#facc15', 6);
          this.addPop(c.x, c.y - 18, '+2원', '#fde047');
        }
      }

      // Collect Sparkling Mystic Peaches!
      for (const pc of this.peaches) {
        if (!pc.got && Math.hypot(p.x - pc.x, (p.y - 34) - pc.y) < 44) {
          pc.got = true;
          const prevE = G.state.energy;
          const healAmt = 4 + G.Data.getDifficultyConfig(G.state).healBonus;
          G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + healAmt);
          G.Data.saveState(G.state);
          G.UI.updateHUD();
          G.Audio.sfx.peach();
          this.spawnBurst(pc.x, pc.y, '#fb7185', 14);
          const msg = G.state.energy === G.state.maxEnergy && prevE < G.state.maxEnergy
            ? '🍑 신비의 복숭아! 에너지 풀! 밴드 안녕~ ✨'
            : `🍑 신비의 복숭아! 에너지 +${healAmt}!`;
          this.addPop(pc.x, pc.y - 25, msg, '#fbcfe8');
        }
      }

      // Collect Radiant Professor Books -> Full-Screen Transformation Cut-in!
      for (const bk of this.superBooks) {
        if (!bk.got && Math.hypot(p.x - bk.x, (p.y - 34) - bk.y) < 52) {
          bk.got = true;
          this.triggerSuperCutin();
          return;
        }
      }

      // Projectiles update & monster hit
      for (const pr of this.projectiles) {
        pr.x += pr.vx * dt;
        pr.y += (pr.vy || 0) * dt;
        pr.life -= dt;
        const hitRadius = (pr.kind === 'comet' || pr.kind === 'elec_orb') ? 62 : 44;
        for (const m of this.monsters) {
          if (m.alive && Math.hypot(pr.x - m.x, pr.y - (m.y - 30)) < hitRadius) {
            const isSuperShot = pr.kind !== 'star' && pr.kind !== 'arrow';
            if (isSuperShot) {
              this.smashMonsterSuper(
                m,
                pr.kind === 'comet' ? '🌌 유성 대폭발! +4원' : pr.kind === 'elec_orb' ? '⚡ 전기탄 찌릿! +4원' : '💡 박사빔 명중! +4원',
                pr.kind === 'elec_orb' ? '#38bdf8' : '#fde047',
                pr.kind === 'elec_orb'
              );
              if (pr.kind !== 'comet') pr.life = 0;
            } else {
              m.alive = false;
              pr.life = 0;
              this.coinsEarned += 3;
              G.Audio.sfx.monsterDefeat();
              this.spawnBurst(m.x, m.y - 30, '#c084fc', 14);
              this.addPop(m.x, m.y - 60, '괴물 뿅! +3원 ✨', '#fde047');
            }
            break;
          }
        }
      }
      this.projectiles = this.projectiles.filter((pr) => pr.life > 0);

      // Monsters patrol (plus swooping sine-wave cave bats!) & player collision
      for (const m of this.monsters) {
        if (!m.alive) continue;
        m.x += m.vx * dt;
        if (m.x < m.minX) { m.x = m.minX; m.vx = Math.abs(m.vx); }
        if (m.x > m.maxX) { m.x = m.maxX; m.vx = -Math.abs(m.vx); }
        if (m.flyer) {
          m.y = m.baseY + Math.sin(this.time * 4.2 + (m.phase || 0)) * 54;
        }

        const dx = Math.abs(p.x - m.x);
        const dy = (p.y - 26) - (m.y - 28);
        if (dx < 42 && Math.abs(dy) < 44) {
          if (this.superTimer > 0) {
            // INVINCIBLE RAM-SMASH!
            this.smashMonsterSuper(m, '💥 무적 돌진 처치! +4원!', '#fde047');
          } else if (p.vy > 40 && p.y < m.y - 16) {
            // Classic stomp from above!
            m.alive = false;
            p.vy = -490;
            p.canDoubleJump = true;
            this.coinsEarned += 3;
            G.Audio.sfx.monsterDefeat();
            G.Input.vibrate(90, 0.3, 0.3);
            this.spawnBurst(m.x, m.y - 30, '#fde047', 12);
            this.addPop(m.x, m.y - 65, '폴짝 물리쳤다! +3원!', '#fde047');
          } else {
            this.hurtDalsu(3);
          }
        }
      }

      // Check Stage Goal Gate at end of cave!
      if (p.x >= this.levelLen - 220) {
        this.portalTransition = 0.01;
        G.Audio.sfx.gachaPop();
        G.Input.vibrate(220, 0.5, 0.6);
        const st = this.stage || G.Data.STAGES[0];
        G.UI.toast(G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id]
          ? `⛩️ ${st.name} 관문에 수문장이 기다리고 있어요! 수수께끼에 도전!`
          : `🎉 ${st.name} 클리어!! 커다란 뽑기 보상을 받으러 가요! 🎁`);
      }

      // Smooth camera follow
      const targetCam = Math.max(0, Math.min(this.levelLen - W, p.x - 420));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 7);
    },

    draw(ctx) {
      const t = this.time;
      // Playful colorful crystal cave background (1-1 Cyan Crystal vs 1-2 Deep Amethyst Cave!)
      const isDeep = this.stage && this.stage.subTheme === 'deep';
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, isDeep ? '#3b0764' : '#1e1b4b');
      bg.addColorStop(0.55, isDeep ? '#581c87' : '#312e81');
      bg.addColorStop(1, isDeep ? '#831843' : '#4c1d95');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Parallax glowing cave crystals & stalactites
      ctx.save();
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 210 - this.camX * 0.35) % (W + 240) + (W + 240)) % (W + 240) - 120;
        // Ceiling stalactite
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(sx - 35, 0);
        ctx.lineTo(sx + 35, 0);
        ctx.lineTo(sx, 75 + (i % 3) * 28);
        ctx.closePath();
        ctx.fill();
        // Glowing background crystal
        ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(244, 114, 182, 0.25)';
        ctx.beginPath();
        ctx.moveTo(sx, 480);
        ctx.lineTo(sx + 20, 410 - (i % 3) * 20);
        ctx.lineTo(sx + 40, 480);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.save();
      const shX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
      const shY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 8 : 0;
      ctx.translate(-this.camX + shX, shY);

      // Platforms
      for (const pl of this.platforms) {
        if (pl.kind === 'ground') {
          ctx.fillStyle = '#475569';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 16);
          ctx.fill();
          ctx.stroke();
          // Mossy glowing top crust
          ctx.fillStyle = '#38bdf8';
          G.Art.drawRoundedRect(ctx, pl.x + 2, pl.y, pl.w - 4, 18, 10);
          ctx.fill();
        } else if (pl.kind === 'moving') {
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 3.5;
          G.Art.drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(pl.x + 14, pl.y + 4, pl.w - 28, 6);
          ctx.fillStyle = '#fef08a';
          ctx.font = '900 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(pl.moveAxis === 'x' ? '◀ ▶' : '▲ ▼', pl.x + pl.w / 2, pl.y + 20);
        } else {
          ctx.fillStyle = '#a78bfa';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 3.5;
          G.Art.drawRoundedRect(ctx, pl.x, pl.y, pl.w, pl.h, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e9d5ff';
          ctx.fillRect(pl.x + 12, pl.y + 4, pl.w - 24, 6);
        }
      }

      // Falling Ceiling Stalactites!
      for (const st of this.stalactites) {
        if (st.state === 'broken') continue;
        const jx = st.state === 'warn' ? Math.sin(t * 48) * 4 : 0;
        ctx.save();
        ctx.translate(st.x + jx, st.y);
        ctx.fillStyle = st.state === 'warn' ? '#fda4af' : '#64748b';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, -36); ctx.lineTo(18, -36); ctx.lineTo(0, 22); ctx.closePath();
        ctx.fill(); ctx.stroke();
        if (st.state === 'warn') {
          ctx.fillStyle = '#ef4444';
          ctx.font = '900 22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⚠️', 0, 52);
        }
        ctx.restore();
      }

      // Bouncy pink mushrooms
      for (const b of this.bouncers) {
        const squash = b.bounceAnim > 0 ? Math.sin(b.bounceAnim * Math.PI) * 8 : 0;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-10, -22 + squash, 20, 22 - squash);
        ctx.strokeRect(-10, -22 + squash, 20, 22 - squash);
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(0, -24 + squash, 28 + squash * 0.6, 15 - squash * 0.3, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-10, -30 + squash, 4, 0, Math.PI * 2);
        ctx.arc(8, -28 + squash, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Coins
      for (const c of this.coins) {
        if (c.got) continue;
        const bob = Math.sin(t * 5 + c.x * 0.02) * 4;
        ctx.save();
        ctx.translate(c.x, c.y + bob);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₩', 0, 1);
        ctx.restore();
      }

      // Sparkling Mystic Peaches!
      for (const pc of this.peaches) {
        if (!pc.got) G.Art.drawMysticPeach(ctx, pc.x, pc.y, t, 1.05);
      }

      // Radiant Professor Books!
      for (const bk of this.superBooks) {
        if (!bk.got) G.Art.drawRadiantProfessorBook(ctx, bk.x, bk.y, t, 1.08);
      }

      // Monsters (ground cave monsters + swooping purple crystal bats!)
      for (const m of this.monsters) {
        if (!m.alive) continue;
        if (m.flyer) {
          const flap = Math.sin(t * 16 + (m.phase || 0)) * 12;
          ctx.save();
          ctx.translate(m.x, m.y - 24);
          ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3;
          ctx.fillStyle = '#9333ea';
          ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-30, -24 + flap, -42, 4 + flap); ctx.quadraticCurveTo(-22, 10, -8, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(30, -24 + flap, 42, 4 + flap); ctx.quadraticCurveTo(22, 10, 8, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#a855f7';
          ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(-6, -2, 4, 0, Math.PI * 2); ctx.arc(6, -2, 4, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.moveTo(-5, 7); ctx.lineTo(-2, 12); ctx.lineTo(1, 7); ctx.moveTo(2, 7); ctx.lineTo(5, 12); ctx.lineTo(7, 7); ctx.fill();
          ctx.restore();
        } else {
          G.Art.drawMonster(ctx, m.x, m.y, {
            time: t,
            scale: 1.08,
            variant: m.variant,
            facing: m.vx >= 0 ? 1 : -1
          });
        }
      }

      // Sleek Sculpted Crystal Cave Exit Portal at the end of the cave!
      const gx = this.levelLen - 170;
      const isExitToMtn = this.stage && this.stage.id === '1-2';
      drawCaveExitPortal(ctx, gx, 580, t, isExitToMtn);

      // Projectiles (Weapons + Super Professor Skills!)
      for (const pr of this.projectiles) {
        if (pr.kind === 'star') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 13, 5.5, '#fde047', '#ec4899');
        } else if (pr.kind === 'arrow') {
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.scale(pr.vx >= 0 ? 1 : -1, 1);
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-18, 0); ctx.lineTo(14, 0);
          ctx.stroke();
          G.Art.drawHeart(ctx, 17, 0, 7, '#fb7185');
          ctx.restore();
        } else if (pr.kind === 'super_star') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 15, 6.5, '#fef08a', '#f59e0b');
        } else if (pr.kind === 'super_wave') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 14, 6, '#38bdf8', '#fef08a');
        } else if (pr.kind === 'elec_orb') {
          ctx.save();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2); ctx.fill();
          G.Art.drawStar(ctx, pr.x, pr.y, 4, 15, 5, '#fef08a');
          ctx.restore();
        } else if (pr.kind === 'comet') {
          ctx.save();
          ctx.strokeStyle = 'rgba(232, 121, 249, 0.7)';
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.moveTo(pr.x - pr.vx * 0.08, pr.y - pr.vy * 0.08); ctx.lineTo(pr.x, pr.y); ctx.stroke();
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 18, 8, '#e879f9', '#fef08a');
          ctx.restore();
        }
      }

      // Super Professor Lv.5 Rainbow Genius Laser FX!
      if (this.laserFx) {
        const lf = this.laserFx;
        const alpha = Math.max(0, lf.timer / lf.max);
        const startX = this.player.x + lf.dir * 26;
        const len = 860;
        const lx = lf.dir > 0 ? startX : startX - len;
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        const lg = ctx.createLinearGradient(0, lf.y - 34, 0, lf.y + 34);
        lg.addColorStop(0, '#fb7185');
        lg.addColorStop(0.33, '#fde047');
        lg.addColorStop(0.66, '#34d399');
        lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg;
        ctx.fillRect(lx, lf.y - 34, len, 68);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(lx, lf.y - 12, len, 24);
        ctx.restore();
      }

      // Super Professor Lv.3+ Chain Lightning Bolts!
      for (const l of this.lightningFx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, l.life / l.max);
        G.Art.drawLightningBolt(ctx, l.x1, l.y1, l.x2, l.y2, {
          segments: 8, jitter: 20, color: l.color, width: 5, seed: l.seed
        });
        ctx.restore();
      }

      // Speed afterimages during Super Professor Mode!
      for (const a of this.afterimages) {
        ctx.save();
        ctx.globalAlpha = (a.life / 0.22) * 0.28;
        G.Art.drawDalsu(ctx, a.x, a.y, {
          time: t, scale: 1.08, facing: a.facing, noShadow: true, superMode: true, superLevel: this.superLevel
        });
        ctx.restore();
      }

      // Draw Dalsu!
      const p = this.player;
      if (!(p.invuln > 0 && this.superTimer <= 0 && Math.floor(t * 18) % 2 === 0)) {
        const isSuper = this.superTimer > 0;
        const expr = isSuper ? 'aha' : p.hurtTimer > 0 ? 'hurt' : !p.onGround ? 'excited' : 'happy';
        G.Art.drawDalsu(ctx, p.x, p.y, {
          time: t,
          scale: isSuper ? 1.15 : 1.08,
          facing: p.facing,
          walking: Math.abs(p.vx) > 10 && p.onGround,
          jumping: !p.onGround,
          expression: expr,
          superMode: isSuper,
          superLevel: this.superLevel,
          showWeapon: !isSuper && G.state.weapon !== 'none'
        });
      }

      // Ambulance Rescue visual
      if (this.ambulanceRescue) {
        G.Art.drawAmbulance(ctx, this.ambulanceRescue.x, 578, t, 1.15, true);
      }

      // Particles & Pop texts
      for (const pt of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        G.Art.drawStar(ctx, pt.x, pt.y, 4, 7, 3, pt.color);
        ctx.restore();
      }
      for (const tx of this.popTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, tx.life));
        ctx.font = '900 20px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1e293b';
        ctx.strokeText(tx.text, tx.x, tx.y);
        ctx.fillStyle = tx.color;
        ctx.fillText(tx.text, tx.x, tx.y);
        ctx.restore();
      }

      ctx.restore();

      // Top Center Progress Bar + Super Professor Timer Bar
      const stLabel = this.stage ? `⛰️ ${this.stage.id}` : '⛰️ 동굴';
      const endLabel = (this.stage && this.stage.id === '1-2') ? '🏔️ 동굴 출구!' : '🎁 골인!';
      this.drawProgressBar(ctx, Math.min(1, this.player.x / (this.levelLen - 220)), stLabel, endLabel);
      drawSuperTimerBar(ctx, this.superTimer, this.superMax, this.superLevel, t);

      // FULL-SCREEN ANIME SUPER PROFESSOR TRANSFORMATION CUT-IN!
      if (this.cutin) {
        G.Art.drawSuperTransformCutin(ctx, this.cutin.timer / this.cutin.duration, this.cutin.level, G.state);
      }
    },

    drawProgressBar(ctx, ratio, leftLabel, rightLabel) {
      ctx.save();
      const bx = 505;
      const by = 16;
      const bw = 360;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      G.Art.drawRoundedRect(ctx, bx, by, bw, 32, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      G.Art.drawRoundedRect(ctx, bx + 5, by + 5, Math.max(16, (bw - 10) * ratio), 22, 11);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(leftLabel, bx + 12, by + 21);
      ctx.textAlign = 'right';
      ctx.fillText(rightLabel, bx + bw - 12, by + 21);
      ctx.restore();
    }
  };

  /* =====================================================================
   * 2. MULTI-WORLD VEHICLE ADVENTURE SCENE (3 DISTINCT GAMEPLAY MODES!)
   *    - World 2 (car):  3-Lane Mountain Highway Turbo Racing + Nitro Pads + Warning Boulders!
   *    - World 3 (ski):  Ice Kingdom Freestyle Ski + 360° Jump Ramps + Ice Patches + V-Squads + Snowballs!
   *    - World 4 (boat): Ocean Wave-Surfing + Pulling Whirlpools + Warning Sharks + Ink Octopuses + Armada!
   * ===================================================================== */
  const CAR_LANES = [318, 448, 578];

  const RideScene = {
    stage: null,
    time: 0,
    distance: 0,
    goalDist: 10800,
    speed: 410,
    playerY: 448,
    carLane: 1,
    laneHoldCd: 0,
    turboTimer: 0,
    skiVy: 0,
    spinTimer: 0,
    iceBoostTimer: 0,
    jumpZ: 0,
    jumpVz: 0,
    invuln: 0,
    hurtTimer: 0,
    shootCd: 0,
    coinsEarned: 0,
    obstacles: [],
    gimmicks: [],
    warnings: [],
    enemyProjectiles: [],
    items: [],
    projectiles: [],
    snowflakes: [],
    popTexts: [],
    spawnTimer: 0,
    gimmickTimer: 0,
    itemTimer: 0,
    finished: false,
    finishTimer: 0,
    ambulanceRescue: null,
    seatbeltCutin: null,
    cutin: null,
    superTimer: 0,
    superMax: 8,
    superLevel: 1,
    superSkillCd: 0,
    superLaserCd: 0,
    lightningFx: [],
    laserFx: null,
    bookDists: [],
    swarmAnnounced: false,
    swarmBannerTimer: 0,
    shakeTimer: 0,

    enter(opts = {}) {
      this.stage = (opts && opts.stage) || G.Data.STAGES[4];
      this.time = 0;
      this.distance = 0;
      const dc = G.Data.getDifficultyConfig(G.state);
      this.goalDist = this.stage.length || 10800;
      this.speed = Math.round((this.stage.speed || 410) * dc.speedScale);
      this.carLane = 1;
      this.laneHoldCd = 0;
      this.playerY = this.stage.mode === 'car' ? CAR_LANES[1] : 440;
      this.turboTimer = 0;
      this.skiVy = 0;
      this.spinTimer = 0;
      this.iceBoostTimer = 0;
      this.jumpZ = 0;
      this.jumpVz = 0;
      this.jumpBuf = 0;
      this.invuln = 0.7;
      this.hurtTimer = 0;
      this.shootCd = 0;
      this.coinsEarned = opts.coinsEarned || 0;
      this.obstacles = [];
      this.gimmicks = [];
      this.warnings = [];
      this.enemyProjectiles = [];
      this.items = [];
      this.projectiles = [];
      this.popTexts = [];
      this.lightningFx = [];
      this.laserFx = null;
      this.spawnTimer = 0.85;
      this.gimmickTimer = 1.6;
      this.itemTimer = 1.05;
      this.finished = false;
      this.finishTimer = 0;
      this.ambulanceRescue = null;
      this.cutin = null;
      this.superTimer = opts.superTimer || 0;
      this.superMax = opts.superMax || 8;
      this.superLevel = opts.superLevel || Math.max(1, G.state.smartLevel);
      this.superSkillCd = 0.1;
      this.superLaserCd = 0.5;
      this.swarmAnnounced = false;
      this.swarmBannerTimer = 0;
      this.shakeTimer = 0;

      // Schedule Radiant Professor Book(s) right before Climax Swarms on harder stages!
      this.bookDists = [];
      if (this.stage.id === '4-2') {
        this.bookDists.push(this.goalDist * 0.43, this.goalDist * 0.74);
      } else if (this.stage.guaranteeBook) {
        const at = this.stage.swarmAt > 0 ? Math.max(0.32, this.stage.swarmAt - 0.04) : 0.48;
        this.bookDists.push(this.goalDist * at);
      } else if (Math.random() < 0.75) {
        this.bookDists.push(this.goalDist * (0.34 + Math.random() * 0.28));
      }

      // World 2 (Mountain Car) ALWAYS opens with full-screen Seatbelt Buckle & Start Cut-in!
      if (this.stage.mode === 'car') {
        this.seatbeltCutin = { timer: 0, duration: 2.35, clicked: false, started: false };
      } else {
        this.seatbeltCutin = null;
      }

      this.snowflakes = Array.from({ length: this.stage.id === '3-2' ? 80 : 48 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 2 + Math.random() * 4,
        spd: 170 + Math.random() * 240
      }));

      G.UI.hideOverlay();
      const bgmMap = { car: 'mountain', ski: 'ski', boat: 'ocean' };
      G.Audio.playBgm(this.superTimer > 0 ? 'super' : (bgmMap[this.stage.mode] || 'ski'));
      if (this.stage.mode === 'car') {
        G.UI.setHints([
          { badge: '▲▼', cls: 'hint-pad', label: '3차선 차선 변경' },
          { badge: '★', cls: 'hint-confirm', label: '자동차 점프 / 점프대 360° 스턴트!' },
          { badge: '✦', cls: 'hint-action', label: '터보패드 무적 돌진! / 무기 발사' },
          { badge: '♥', cls: 'hint-special', label: '구급상자 (C)' }
        ]);
      } else if (this.stage.mode === 'boat') {
        G.UI.setHints([
          { badge: '▲▼', cls: 'hint-pad', label: '파도 항해 조종' },
          { badge: '★', cls: 'hint-confirm', label: '파도 점프 (소용돌이 탈출!)' },
          { badge: '✦', cls: 'hint-action', label: '무기 / 파도 물대포 발사 (X)' },
          { badge: '♥', cls: 'hint-special', label: '구급상자 (C)' }
        ]);
      } else {
        G.UI.setHints([
          { badge: '▲▼', cls: 'hint-pad', label: '설원 카빙 조종' },
          { badge: '★', cls: 'hint-confirm', label: '썰매 점프 / 점프대 360° 트릭!' },
          { badge: '✦', cls: 'hint-action', label: '무기 발사 (X)' },
          { badge: '♥', cls: 'hint-special', label: '구급상자 (C)' }
        ]);
      }
      if (!this.seatbeltCutin) {
        G.UI.toast(this.stage.mode === 'boat'
          ? `⛵ ${this.stage.name} 출항! 소용돌이와 바다 괴물 군단을 돌파해요!`
          : `⛷️ ${this.stage.name} 출발! 눈 점프대를 밟고 공중 회전해 보세요!`);
      }
    },

    addPop(x, y, text, color = '#fef08a') {
      this.popTexts.push({ x, y, text, color, life: 1.2 });
    },

    smashSnowMonsterSuper(ob, label, color = '#fde047', isZap = false) {
      if (!ob.alive) return;
      ob.alive = false;
      this.coinsEarned += 4;
      this.shakeTimer = Math.max(this.shakeTimer, 0.12);
      if (isZap) G.Audio.sfx.zap();
      else G.Audio.sfx.superSmash();
      G.Input.vibrate(90, 0.4, 0.5);
      const vName = this.stage && this.stage.mode === 'car' ? '자동차' : this.stage && this.stage.mode === 'boat' ? '보트' : '스키';
      this.addPop(ob.x, ob.y - 62, label || `💥 무적 ${vName} 처치! +4원!`, color);
    },

    runSkiSuperSkills(dt) {
      const py = this.playerY - this.jumpZ;
      const lvl = this.superLevel;
      this.superSkillCd -= dt;
      this.superLaserCd -= dt;

      // Super Professor Mode aura vaporizes incoming enemy snowballs & ink blobs automatically!
      for (const ep of this.enemyProjectiles) {
        if (Math.hypot(ep.x - 280, ep.y - py) < 130) {
          ep.dead = true;
        }
      }

      // Lv.2+ orbiting stars shred nearby enemies
      if (lvl >= 2) {
        for (const ob of this.obstacles) {
          if (ob.alive && Math.hypot(ob.x - 280, ob.y - this.playerY) < 108) {
            this.smashSnowMonsterSuper(ob, '🌟 별빛 궤도 처치! +15원!', '#fef08a');
          }
        }
      }

      // Lv.5 MAX: Rainbow Super Laser sweeping the whole lane!
      if (lvl >= 5 && this.superLaserCd <= 0) {
        this.superLaserCd = 1.45;
        this.laserFx = { timer: 0.42, max: 0.42, y: py - 32 };
        this.shakeTimer = 0.24;
        G.Audio.sfx.superLaser();
        G.Input.vibrate(220, 0.6, 0.8);
        for (const ob of this.obstacles) {
          if (ob.alive && ob.x > 250 && Math.abs(ob.y - this.playerY) < 145) {
            this.smashSnowMonsterSuper(ob, '👑 하이퍼 레이저!! +15원!', '#38bdf8');
          }
        }
      }

      if (this.superSkillCd > 0) return;

      if (lvl === 1) {
        this.superSkillCd = 0.34;
        G.Audio.sfx.shoot();
        this.projectiles.push({ x: 315, y: py - 30, vx: 740, vy: 0, kind: 'super_star' });
      } else if (lvl === 2) {
        this.superSkillCd = 0.34;
        G.Audio.sfx.shoot();
        [-135, 0, 135].forEach((vy) => {
          this.projectiles.push({ x: 315, y: py - 30, vx: 760, vy, kind: 'super_wave' });
        });
      } else {
        this.superSkillCd = lvl >= 5 ? 0.21 : 0.27;
        const range = lvl >= 4 ? 620 : 500;
        const maxT = lvl >= 5 ? 4 : lvl >= 4 ? 3 : 2;
        const targets = this.obstacles
          .filter((ob) => ob.alive && ob.x > 240 && Math.hypot(ob.x - 280, ob.y - this.playerY) < range)
          .sort((a, b) => a.x - b.x)
          .slice(0, maxT);

        if (targets.length > 0) {
          targets.forEach((ob, i) => {
            this.lightningFx.push({
              x1: 285, y1: py - 34, x2: ob.x, y2: ob.y - 26,
              life: 0.26, max: 0.26,
              color: lvl >= 5 ? '#f472b6' : i % 2 === 0 ? '#38bdf8' : '#fde047',
              seed: Math.floor(this.time * 40) + i * 7
            });
            this.smashSnowMonsterSuper(ob, '⚡ 썬더 번개!! +15원!', '#38bdf8', true);
          });
        } else {
          this.projectiles.push({ x: 315, y: py - 30, vx: 800, vy: (Math.random() - 0.5) * 80, kind: 'elec_orb' });
        }

        if (lvl >= 4) {
          this.projectiles.push({ x: 440 + Math.random() * 440, y: 110, vx: 240, vy: 540, kind: 'comet' });
        }
      }
    },

    shootWeapon() {
      if (this.shootCd > 0) return;
      if (G.state.weapon === 'none') {
        if (G.state.starAmmo > 0) G.state.weapon = 'star_gun';
        else if (G.state.arrows > 0) G.state.weapon = 'bow';
      }
      const w = G.state.weapon;
      if (w === 'bow' && G.state.arrows > 0) {
        G.state.arrows -= 1;
        if (G.state.arrows <= 0) G.state.weapon = G.state.starAmmo > 0 ? 'star_gun' : 'none';
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.arrow();
        this.projectiles.push({ x: 315, y: this.playerY - 28 - this.jumpZ, vx: 740, vy: 0, kind: 'arrow' });
        this.shootCd = 0.34;
        return;
      }
      if (w === 'star_gun' && G.state.starAmmo > 0) {
        G.state.starAmmo -= 1;
        if (G.state.starAmmo <= 0) G.state.weapon = G.state.arrows > 0 ? 'bow' : 'none';
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.shoot();
        this.projectiles.push({ x: 315, y: this.playerY - 28 - this.jumpZ, vx: 650, vy: 0, kind: 'star' });
        this.shootCd = 0.32;
        return;
      }
      // World 4 Ocean Boat has a built-in short-range Wave Splash Cannon so naval action stays lively!
      if (this.stage && this.stage.mode === 'boat') {
        G.Audio.sfx.boatSplash();
        this.projectiles.push({ x: 325, y: this.playerY - 24 - this.jumpZ, vx: 560, vy: 0, kind: 'wave_shot', maxX: 740 });
        this.shootCd = 0.56;
      }
    },

    spawnModeWave(inSwarm) {
      const mode = this.stage.mode;
      const diff = this.stage.difficulty || 2;
      const baseSpd = this.speed;

      if (mode === 'car') {
        // ---- WORLD 2: 3-LANE MOUNTAIN HIGHWAY STUNT JUMP & MONSTER SWARM RACING ----
        const roll = Math.random();
        if (roll < (inSwarm ? 0.25 : 0.22)) {
          const lane = Math.floor(Math.random() * 3);
          this.warnings.push({ y: CAR_LANES[lane], timer: 0.65, kind: 'boulder', label: '⚠️ 낙석!' });
          const otherLane = (lane + 1) % 3;
          this.obstacles.push({
            x: W + 115, y: CAR_LANES[otherLane],
            vx: -(baseSpd + 60 + diff * 18), kind: 'monster', alive: true
          });
        } else if (inSwarm) {
          // MASSIVE MOUNTAIN MONSTER PARADE (4~6 monsters across lanes!)
          const rows = diff >= 3 ? 2 : 1;
          for (let r = 0; r < rows; r++) {
            const openLane = Math.floor(Math.random() * 3);
            [0, 1, 2].forEach((ln) => {
              if (ln !== openLane || (rows === 2 && r === 1 && Math.random() < 0.45)) {
                this.obstacles.push({
                  x: W + 85 + r * 145 + (ln * 24), y: CAR_LANES[ln],
                  vx: -(baseSpd + 55 + diff * 20), kind: 'monster', alive: true
                });
              }
            });
          }
        } else if (roll < 0.72) {
          const openLane = Math.floor(Math.random() * 3);
          [0, 1, 2].forEach((ln) => {
            if (ln !== openLane) {
              this.obstacles.push({
                x: W + 90 + (ln * 30), y: CAR_LANES[ln],
                vx: -(baseSpd + 58 + diff * 18), kind: 'monster', alive: true
              });
            }
          });
        } else {
          const l1 = Math.floor(Math.random() * 3);
          const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
          this.obstacles.push({ x: W + 85, y: CAR_LANES[l1], vx: -(baseSpd + 72), kind: 'monster', alive: true });
          this.obstacles.push({ x: W + 195, y: CAR_LANES[l2], vx: -(baseSpd + 88), kind: 'monster', alive: true });
        }
      } else if (mode === 'ski') {
        // ---- WORLD 3: ICE KINGDOM FREESTYLE DOWNHILL SKI ----
        const roll = Math.random();
        if (inSwarm && roll < 0.52) {
          // V-Formation Snow Monster Squad (3~4 monsters — EPIC target for Lv.3 Chain Lightning!)
          const cy = 340 + Math.random() * 190;
          const offsets = diff >= 4 ? [[0, 0], [85, -72], [85, 72], [170, -130], [170, 130]] : [[0, 0], [85, -68], [85, 68]];
          offsets.forEach(([ox, oy]) => {
            const yy = Math.max(265, Math.min(615, cy + oy));
            this.obstacles.push({
              x: W + 90 + ox, y: yy, vx: -(baseSpd + 60 + diff * 14), kind: 'monster', alive: true
            });
          });
        } else if (roll < 0.34) {
          // Giant Rolling Bouncing Snowball!
          const ly = 285 + Math.random() * 310;
          this.obstacles.push({
            x: W + 90, y: ly, vx: -(baseSpd + 135 + diff * 20), kind: 'snowball', rot: 0, alive: true
          });
        } else if (diff >= 3 && roll < 0.56) {
          // Frost-throwing Yeti monster!
          const ly = 290 + Math.random() * 300;
          this.obstacles.push({
            x: W + 85, y: ly, vx: -(baseSpd * 0.72), kind: 'shooter', shootCd: 0.75, alive: true
          });
        } else {
          // Pair of slalom snow monsters
          const ly = 285 + Math.random() * 260;
          this.obstacles.push({ x: W + 80, y: ly, vx: -(baseSpd + 75), kind: 'monster', alive: true });
          if (diff >= 4) {
            this.obstacles.push({ x: W + 190, y: Math.min(610, ly + 115), vx: -(baseSpd + 85), kind: 'monster', alive: true });
          }
        }
      } else {
        // ---- WORLD 4: OCEAN WAVE-SURFING & SEA MONSTER ARMADA ----
        const roll = Math.random();
        if (roll < (inSwarm ? 0.32 : 0.25)) {
          // Fast Charging Shark with warning stripe!
          const ly = 285 + Math.random() * 315;
          this.warnings.push({ y: ly, timer: 0.68, kind: 'shark', label: '⚠️ 상어!' });
        } else if (roll < (inSwarm ? 0.60 : 0.52)) {
          // Bobbing Purple Octopus that spits slow purple ink blobs!
          const ly = 295 + Math.random() * 290;
          this.obstacles.push({
            x: W + 90, y: ly, baseY: ly, vx: -(baseSpd * 0.68), kind: 'octopus', shootCd: 0.7, phase: Math.random() * 6, alive: true
          });
        } else if (inSwarm) {
          // Massive Sea Monster Armada Wave (4~5 monsters surging across the ocean!)
          const count = diff >= 5 ? 5 : 4;
          for (let i = 0; i < count; i++) {
            this.obstacles.push({
              x: W + 80 + i * 72,
              y: 275 + ((i * 88 + Math.floor(Math.random() * 40)) % 335),
              vx: -(baseSpd + 65 + (i % 2) * 45),
              kind: 'monster',
              alive: true
            });
          }
        } else {
          // Twin bobbing sea monsters
          const ly = 290 + Math.random() * 270;
          this.obstacles.push({ x: W + 80, y: ly, vx: -(baseSpd + 65), kind: 'monster', alive: true });
          this.obstacles.push({ x: W + 195, y: Math.min(615, ly + 105), vx: -(baseSpd + 85), kind: 'monster', alive: true });
        }
      }
    },

    spawnModeGimmick() {
      const mode = this.stage.mode;
      if (mode === 'car') {
        const lane = Math.floor(Math.random() * 3);
        const isRamp = Math.random() < 0.56;
        const gy = CAR_LANES[lane];
        this.gimmicks.push({ x: W + 100, y: gy, kind: isRamp ? 'car_ramp' : 'turbo_pad', used: false });
        if (isRamp) {
          for (let i = 0; i < 3; i++) {
            this.items.push({ x: W + 235 + i * 74, y: gy, z: 100, kind: 'coin', got: false });
          }
          this.obstacles.push({
            x: W + 285, y: gy, vx: -(this.speed + 40), kind: 'monster', alive: true
          });
        }
      } else if (mode === 'ski') {
        const isRamp = Math.random() < 0.62;
        const gy = 300 + Math.random() * 285;
        this.gimmicks.push({ x: W + 100, y: gy, kind: isRamp ? 'ski_ramp' : 'ice_patch', used: false });
        if (isRamp) {
          // High-altitude bonus coins waiting right past the Jump Ramp!
          for (let i = 0; i < 3; i++) {
            this.items.push({ x: W + 230 + i * 72, y: gy, z: 95, kind: 'coin', got: false });
          }
        }
      } else if (mode === 'boat') {
        // Spinning Ocean Whirlpool hazard to steer or Wave-Hop over!
        const wy = 310 + Math.random() * 265;
        this.gimmicks.push({ x: W + 110, y: wy, kind: 'whirlpool', used: false });
      }
    },

    hurtRideDalsu(dmg, customLine) {
      if (this.invuln > 0 || this.superTimer > 0) return;
      const dc = G.Data.getDifficultyConfig(G.state);
      const realDmg = Math.max(1, Math.round(dmg * dc.dmgScale));
      G.state.energy = Math.max(0, G.state.energy - realDmg);
      G.Data.saveState(G.state);
      G.UI.updateHUD();
      this.invuln = 1.45 * dc.invulnScale;
      this.hurtTimer = 0.65;
      this.shakeTimer = 0.16;
      G.Audio.sfx.hurt();
      G.Input.vibrate(200, 0.7, 0.8);
      const fallback = this.stage.mode === 'car'
        ? '아야!! 자동차가 부딪혔어! 🩹'
        : this.stage.mode === 'boat'
          ? '아야!! 배가 출렁 부딪혔어! 🩹'
          : '아야!! 스키 부딪혔어! 🩹';
      this.addPop(280, this.playerY - 85, customLine || fallback, '#fda4af');
      if (G.state.energy <= 0) {
        this.ambulanceRescue = { timer: 0, x: -100 };
        G.Audio.sfx.ambulance();
        G.UI.toast('🚑 구급차가 출동했어요! 병원으로 이동합니다!');
      }
    },

    update(dt) {
      this.time += dt;
      const mode = this.stage.mode;
      const diff = this.stage.difficulty || 2;

      // Full-screen Seatbelt Buckle & Start Cut-in (World 2 Mountain Car)!
      if (this.seatbeltCutin) {
        this.seatbeltCutin.timer += dt;
        const p = this.seatbeltCutin.timer / this.seatbeltCutin.duration;
        if (!this.seatbeltCutin.clicked && p >= 0.42) {
          this.seatbeltCutin.clicked = true;
          G.Audio.sfx.seatbeltClick();
          G.Input.vibrate(140, 0.35, 0.45);
        }
        if (!this.seatbeltCutin.started && p >= 0.66) {
          this.seatbeltCutin.started = true;
          G.Audio.sfx.carStart();
          G.Input.vibrate(240, 0.45, 0.65);
        }
        if (this.seatbeltCutin.timer >= this.seatbeltCutin.duration) {
          this.seatbeltCutin = null;
          G.UI.toast(`🚗 ${this.stage.name} 출발!! 노랑 터보 패드를 밟고 달려보세요!`);
        }
        return;
      }

      if (this.cutin) {
        this.cutin.timer += dt;
        if (this.cutin.timer >= this.cutin.duration) {
          this.superLevel = this.cutin.level;
          this.superMax = this.cutin.nextDuration;
          this.superTimer = this.cutin.nextDuration;
          this.superSkillCd = 0.05;
          this.superLaserCd = 0.35;
          this.cutin = null;
          G.Audio.playBgm('super');
          this.addPop(280, this.playerY - 90, `⚡ 슈퍼 박사 Lv.${this.superLevel} 출격!!`, '#fde047');
        }
        return;
      }

      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.swarmBannerTimer > 0) this.swarmBannerTimer -= dt;
      if (this.turboTimer > 0) this.turboTimer -= dt;
      if (this.spinTimer > 0) this.spinTimer -= dt;
      if (this.iceBoostTimer > 0) this.iceBoostTimer -= dt;

      this.lightningFx.forEach((l) => { l.life -= dt; });
      this.lightningFx = this.lightningFx.filter((l) => l.life > 0);
      if (this.laserFx) {
        this.laserFx.timer -= dt;
        if (this.laserFx.timer <= 0) this.laserFx = null;
      }

      // Snowflakes (heavier angled blizzard in 3-2!)
      for (const s of this.snowflakes) {
        s.x -= (s.spd + this.speed * (this.stage.id === '3-2' ? 0.95 : 0.6)) * dt;
        s.y += (this.stage.id === '3-2' ? 85 : 45) * dt;
        if (s.x < -10) { s.x = W + 10; s.y = Math.random() * H; }
        if (s.y > H + 10) s.y = -10;
      }

      this.popTexts.forEach((tx) => { tx.y -= 42 * dt; tx.life -= dt; });
      this.popTexts = this.popTexts.filter((tx) => tx.life > 0);

      if (this.ambulanceRescue) {
        this.ambulanceRescue.timer += dt;
        this.ambulanceRescue.x += 500 * dt;
        if (this.ambulanceRescue.timer >= 2.2) {
          if (G.handleAdventureDefeat) {
            G.handleAdventureDefeat(this.stage, this.coinsEarned);
          } else {
            G.state.energy = 2;
            G.state.money += this.coinsEarned;
            G.state.arrivedByAmbulance = true;
            G.Data.saveState(G.state);
            G.UI.updateHUD();
            G.switchScene('hospital');
          }
        }
        return;
      }

      if (this.finished) {
        this.finishTimer += dt;
        if (this.finishTimer >= 1.65) {
          const st = this.stage || G.Data.STAGES[4];
          if (G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id]) {
            G.switchScene('gatekeeper', { stage: st, coinsEarned: this.coinsEarned });
          } else {
            const clearBonus = Math.round((st.clearBonus || 75) * G.Data.getDifficultyConfig(G.state).rewardScale);
            G.Data.markStageCleared(G.state, st.id);
            G.state.money += this.coinsEarned + clearBonus;
            G.Data.saveState(G.state);
            G.UI.updateHUD();
            G.switchScene('gacha', { earnedSoFar: this.coinsEarned + clearBonus, clearedStage: st });
          }
        }
        return;
      }

      if (this.superTimer > 0) {
        this.superTimer -= dt;
        this.runSkiSuperSkills(dt);
        if (this.superTimer <= 0) {
          this.superTimer = 0;
          G.Audio.sfx.superEnd();
          const bgmMap = { car: 'mountain', ski: 'ski', boat: 'ocean' };
          G.Audio.playBgm(bgmMap[mode] || 'ski');
          this.addPop(280, this.playerY - 88, '슈퍼 박사 모드 종료! ✨', '#e2e8f0');
        }
      }

      if (this.invuln > 0) this.invuln -= dt;
      if (this.hurtTimer > 0) this.hurtTimer -= dt;
      if (this.shootCd > 0) this.shootCd -= dt;

      // ---- MODE-SPECIFIC STEERING PHYSICS! ----
      if (mode === 'car') {
        // Discrete 3-Lane Snappy Highway Switching!
        if (this.laneHoldCd > 0) this.laneHoldCd -= dt;
        if (G.Input.justPressed.up || (G.Input.held.up && this.laneHoldCd <= 0)) {
          if (this.carLane > 0) {
            this.carLane -= 1;
            this.laneHoldCd = 0.2;
            G.Audio.sfx.uiMove();
          }
        } else if (G.Input.justPressed.down || (G.Input.held.down && this.laneHoldCd <= 0)) {
          if (this.carLane < 2) {
            this.carLane += 1;
            this.laneHoldCd = 0.2;
            G.Audio.sfx.uiMove();
          }
        }
        const targetY = CAR_LANES[this.carLane];
        this.playerY += (targetY - this.playerY) * Math.min(1, dt * 16);
      } else if (mode === 'ski') {
        // Smooth Snow-Carving Slalom Momentum!
        let ay = 0;
        if (G.Input.held.up) ay -= 1;
        if (G.Input.held.down) ay += 1;
        const maxCarve = this.iceBoostTimer > 0 ? 450 : 375;
        this.skiVy += ay * 1650 * dt;
        if (ay === 0) this.skiVy *= Math.pow(0.08, dt);
        this.skiVy = Math.max(-maxCarve, Math.min(maxCarve, this.skiVy));
        this.playerY = Math.max(260, Math.min(622, this.playerY + this.skiVy * dt));
      } else {
        // Ocean Wave-Surfing Steering (gentle wave bob + nimble steering!)
        let vy = 0;
        if (G.Input.held.up) vy -= 1;
        if (G.Input.held.down) vy += 1;
        this.playerY = Math.max(265, Math.min(620, this.playerY + vy * 355 * dt));
      }

      // Vehicle Jump with 160ms Jump Buffer! (works simultaneously with ▲▼ lane changes!)
      if (G.Input.justPressed.confirm || G.Input.justPressed.cancel) {
        this.jumpBuf = 0.16;
      } else if (this.jumpBuf > 0) {
        this.jumpBuf = Math.max(0, this.jumpBuf - dt);
      }
      if (this.jumpBuf > 0 && this.jumpZ <= 0.5) {
        this.jumpVz = mode === 'boat' ? 600 : 580;
        this.jumpBuf = 0;
        if (mode === 'boat') G.Audio.sfx.boatSplash();
        else G.Audio.sfx.jump();
      }
      if (this.jumpZ > 0 || this.jumpVz > 0) {
        this.jumpZ += this.jumpVz * dt;
        this.jumpVz -= 1360 * dt;
        if (this.jumpZ <= 0) {
          this.jumpZ = 0;
          this.jumpVz = 0;
        }
      }

      if (G.Input.justPressed.action) this.shootWeapon();
      if ((G.Input.justPressed.prevTab || G.Input.justPressed.nextTab) && G.state.starAmmo > 0 && G.state.arrows > 0) {
        G.state.weapon = G.state.weapon === 'star_gun' ? 'bow' : 'star_gun';
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.uiMove();
        this.addPop(280, this.playerY - 80, G.state.weapon === 'star_gun' ? '🔫 별빛 물총!' : '🏹 하트 활!', '#fef08a');
      }
      if (G.Input.justPressed.special && G.state.medkits > 0 && G.state.energy < G.state.maxEnergy) {
        G.state.medkits -= 1;
        G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + 8);
        G.Data.saveState(G.state);
        G.UI.updateHUD();
        G.Audio.sfx.peach();
        this.addPop(280, this.playerY - 80, '🧰 구급상자! +8 에너지!', '#86efac');
      }

      const activeSpeed = this.speed
        + (this.turboTimer > 0 ? 250 : 0)
        + (this.iceBoostTimer > 0 ? 150 : 0)
        + (this.superTimer > 0 ? 90 : 0);
      this.distance += activeSpeed * dt;

      // Climax Monster Swarm Trigger!
      const prog = this.distance / this.goalDist;
      const inSwarm = this.stage.swarmAt > 0 && prog >= this.stage.swarmAt && prog < 0.90;
      if (inSwarm && !this.swarmAnnounced) {
        this.swarmAnnounced = true;
        this.swarmBannerTimer = 3.2;
        G.Audio.sfx.ambulance();
        G.UI.toast('⚠️ 괴물 대군단이 몰려와요!! 슈퍼 박사책으로 쓸어버려요!! ⚡', 3600);
      }

      // Spawn Mode-Specific Enemies (respects Easy / Normal / Hard difficulty!)
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.distance < this.goalDist - 780) {
        const dc = G.Data.getDifficultyConfig(G.state);
        const baseInterval = Math.max(0.56, 1.22 - diff * 0.12) * dc.spawnIntervalScale;
        this.spawnTimer = inSwarm
          ? Math.max(0.38, baseInterval * 0.62)
          : this.superTimer > 0
            ? Math.max(0.42, baseInterval * 0.72)
            : baseInterval + Math.random() * 0.35;
        this.spawnModeWave(inSwarm);
      }

      // Spawn Mode-Specific Gimmicks (Turbo Pads / Ski Ramps / Ice Patches / Whirlpools!)
      this.gimmickTimer -= dt;
      if (this.gimmickTimer <= 0 && this.distance < this.goalDist - 900) {
        this.gimmickTimer = mode === 'car' ? 2.15 : mode === 'ski' ? 2.8 : 3.0;
        this.spawnModeGimmick();
      }

      // Spawn Scheduled Radiant Professor Book(s) (positioned clearly in reachable center lanes!)
      if (this.bookDists.length > 0 && this.distance >= this.bookDists[0]) {
        this.bookDists.shift();
        const by = mode === 'car' ? CAR_LANES[1] : (340 + Math.random() * 190);
        this.items.push({ x: W + 90, y: by, kind: 'super_book', got: false });
      }

      // Spawn Coins & Mystic Peaches!
      this.itemTimer -= dt;
      if (this.itemTimer <= 0 && this.distance < this.goalDist - 450) {
        this.itemTimer = inSwarm ? 0.92 : 1.15;
        const isPeach = Math.random() < (inSwarm ? 0.36 : 0.27);
        const iy = mode === 'car' ? CAR_LANES[Math.floor(Math.random() * 3)] : (285 + Math.random() * 315);
        this.items.push({ x: W + 70, y: iy, kind: isPeach ? 'peach' : 'coin', got: false });
      }

      // Update Right-Edge Warnings -> Spawn Fast Boulders (Car) / Charging Sharks (Boat)!
      for (const wn of this.warnings) {
        wn.timer -= dt;
        if (wn.timer <= 0) {
          wn.done = true;
          this.obstacles.push({
            x: W + 75, y: wn.y,
            vx: -(activeSpeed + (wn.kind === 'shark' ? 280 : 250)),
            kind: wn.kind, rot: 0, alive: true
          });
        }
      }
      this.warnings = this.warnings.filter((wn) => !wn.done);

      // Update Mode Gimmicks & Interactions!
      for (const gm of this.gimmicks) {
        gm.x -= activeSpeed * dt;
        if (gm.kind === 'whirlpool') {
          // Ocean Whirlpool gently pulls Dalsu's boat inward if nearby & not jumping!
          const dist = Math.hypot(gm.x - 280, gm.y - this.playerY);
          if (dist < 175 && this.jumpZ < 32 && this.superTimer <= 0) {
            const pull = (1 - dist / 175) * 230 * dt;
            this.playerY += Math.sign(gm.y - this.playerY) * pull;
            if (dist < 44 && !gm.used) {
              gm.used = true;
              this.hurtRideDalsu(2, '🌀 소용돌이에 휘말렸어! 점프로 탈출! 🩹');
            }
          }
        } else if (!gm.used && this.jumpZ < 24 && Math.abs(gm.x - 280) < 58 && Math.abs(gm.y - this.playerY) < 42) {
          gm.used = true;
          if (gm.kind === 'turbo_pad') {
            this.turboTimer = 1.7;
            this.shakeTimer = 0.14;
            G.Audio.sfx.carStart();
            G.Input.vibrate(180, 0.4, 0.6);
            this.addPop(280, this.playerY - 82, '⚡ 터보 부스트!! 무적 돌진!! 💨', '#fde047');
          } else if (gm.kind === 'car_ramp') {
            this.jumpZ = Math.max(this.jumpZ, 10);
            this.jumpVz = 860;
            this.spinTimer = 0.92;
            this.coinsEarned += 6;
            G.Audio.sfx.skiStart();
            G.Input.vibrate(170, 0.35, 0.55);
            this.addPop(280, this.playerY - 96, '🚗 360° 자동차 스턴트 점프!! +6원 ✨', '#fde047');
          } else if (gm.kind === 'ski_ramp') {
            this.jumpZ = Math.max(this.jumpZ, 8);
            this.jumpVz = 830;
            this.spinTimer = 0.95;
            this.coinsEarned += 6;
            G.Audio.sfx.skiStart();
            G.Input.vibrate(160, 0.3, 0.5);
            this.addPop(280, this.playerY - 95, '🎿 360° 공중 회전 트릭!! +6원 ✨', '#38bdf8');
          } else if (gm.kind === 'ice_patch') {
            this.iceBoostTimer = 1.6;
            G.Audio.sfx.coin();
            this.addPop(280, this.playerY - 76, '🧊 빙판 초고속 슬라이드! 💨', '#bae6fd');
          }
        }
      }
      this.gimmicks = this.gimmicks.filter((gm) => gm.x > -140);

      // Update Player Projectiles
      for (const pr of this.projectiles) {
        pr.x += pr.vx * dt;
        pr.y += (pr.vy || 0) * dt;
        if (pr.maxX && pr.x > pr.maxX) { pr.dead = true; continue; }
        const hitR = (pr.kind === 'comet' || pr.kind === 'elec_orb') ? 70 : 50;
        for (const ob of this.obstacles) {
          if (ob.alive && Math.abs(pr.x - ob.x) < hitR && Math.abs(pr.y - (ob.y - 24)) < hitR) {
            if (pr.kind !== 'star' && pr.kind !== 'arrow' && pr.kind !== 'wave_shot') {
              this.smashSnowMonsterSuper(ob, pr.kind === 'comet' ? '🌌 유성 처치! +4원' : '💡 박사빔! +4원', '#fde047');
              if (pr.kind !== 'comet') pr.dead = true;
            } else {
              ob.alive = false;
              pr.dead = true;
              this.coinsEarned += 4;
              G.Audio.sfx.monsterDefeat();
              const mName = ob.kind === 'boulder' ? '바위' : ob.kind === 'shark' ? '상어' : ob.kind === 'octopus' ? '문어'
                : mode === 'car' ? '산괴물' : mode === 'boat' ? '바다괴물' : '눈괴물';
              this.addPop(ob.x, ob.y - 60, `${mName} 뿅! +4원 ✨`, '#fde047');
            }
          }
        }
      }
      this.projectiles = this.projectiles.filter((pr) => !pr.dead && pr.x < W + 70 && pr.y < H + 40);

      // Update Enemy Projectiles (Snowballs & Octopus Ink!)
      for (const ep of this.enemyProjectiles) {
        ep.x += ep.vx * dt;
        ep.y += (ep.vy || 0) * dt;
        if (!ep.dead && this.jumpZ < 44 && Math.abs(ep.x - 280) < 38 && Math.abs(ep.y - (this.playerY - 20)) < 36) {
          ep.dead = true;
          if (this.superTimer <= 0 && this.turboTimer <= 0) {
            this.hurtRideDalsu(2, ep.kind === 'ink' ? '🐙 문어 먹물 앗 차가워! 🩹' : '❄️ 눈덩이 맞았어! 🩹');
          }
        }
      }
      this.enemyProjectiles = this.enemyProjectiles.filter((ep) => !ep.dead && ep.x > -60);

      // Update Obstacles & Enemies!
      for (const ob of this.obstacles) {
        ob.x += ob.vx * dt;
        if (ob.kind === 'boulder' || ob.kind === 'snowball') ob.rot = (ob.rot || 0) - dt * 9;
        if (ob.kind === 'octopus') {
          ob.y = ob.baseY + Math.sin(this.time * 4 + (ob.phase || 0)) * 28;
          ob.shootCd -= dt;
          if (ob.shootCd <= 0 && ob.x > 460 && ob.x < W - 40) {
            ob.shootCd = 1.45;
            this.enemyProjectiles.push({ x: ob.x - 24, y: ob.y - 22, vx: -520, vy: 0, kind: 'ink' });
          }
        } else if (ob.kind === 'shooter') {
          ob.shootCd -= dt;
          if (ob.shootCd <= 0 && ob.x > 460 && ob.x < W - 40) {
            ob.shootCd = 1.4;
            this.enemyProjectiles.push({ x: ob.x - 24, y: ob.y - 24, vx: -540, vy: 0, kind: 'frostball' });
          }
        }

        if (ob.alive && this.jumpZ < 48 && Math.abs(ob.x - 280) < 48 && Math.abs(ob.y - this.playerY) < 40) {
          if (this.superTimer > 0) {
            const vName = mode === 'car' ? '자동차' : mode === 'boat' ? '보트' : '스키';
            this.smashSnowMonsterSuper(ob, `💥 무적 ${vName} 돌진! +4원!`, '#fde047');
          } else if (this.turboTimer > 0) {
            this.smashSnowMonsterSuper(ob, '⚡ 터보 박치기!! +4원!', '#fde047');
          } else {
            ob.alive = false;
            this.hurtRideDalsu(3);
          }
        }
      }
      this.obstacles = this.obstacles.filter((ob) => ob.x > -120 && ob.alive);

      // Update Items (Coins, Peaches, Radiant Professor Books!)
      for (const it of this.items) {
        it.x -= activeSpeed * dt;
        const zMatch = !it.z || Math.abs(this.jumpZ - it.z) < 75;
        if (!it.got && zMatch && Math.abs(it.x - 280) < 56 && Math.abs(it.y - this.playerY) < 50) {
          it.got = true;
          if (it.kind === 'super_book') {
            const evolved = G.state.smartLevel;
            this.cutin = { timer: 0, duration: 1.15, level: Math.max(1, evolved), nextDuration: 8 };
            G.Audio.sfx.superTransform();
            G.Input.vibrate(420, 0.75, 0.9);
            return;
          } else if (it.kind === 'coin') {
            this.coinsEarned += 2;
            G.Audio.sfx.coin();
            this.addPop(it.x, it.y - (it.z || 0) - 30, '+2원', '#fde047');
          } else {
            const healAmt = 4 + G.Data.getDifficultyConfig(G.state).healBonus;
            G.state.energy = Math.min(G.state.maxEnergy, G.state.energy + healAmt);
            G.Data.saveState(G.state);
            G.UI.updateHUD();
            G.Audio.sfx.peach();
            this.addPop(it.x, it.y - 35, `🍑 신비의 복숭아! +${healAmt}!`, '#fbcfe8');
          }
        }
      }
      this.items = this.items.filter((it) => it.x > -80 && !it.got);

      // Goal reached!
      if (this.distance >= this.goalDist) {
        this.finished = true;
        this.finishTimer = 0;
        G.Audio.sfx.gachaPop();
        G.Input.vibrate(220, 0.5, 0.6);
        const st = this.stage;
        const hasGk = st && G.Data.GATEKEEPERS && G.Data.GATEKEEPERS[st.id];
        G.UI.toast(hasGk
          ? `⛩️ ${st.name} 관문에 수문장이 나타났어요! 수수께끼 2문제를 풀어볼까요?`
          : `🎉 ${st.name} 클리어!! 커다란 뽑기 보상을 받으러 가요! 🎁`);
      }
    },

    drawThemeBackground(ctx, t) {
      const mode = this.stage ? this.stage.mode : 'ski';
      const sub = this.stage ? this.stage.subTheme : 'day';

      if (mode === 'car') {
        const isSunset = sub === 'sunset';
        const sky = ctx.createLinearGradient(0, 0, 0, 260);
        sky.addColorStop(0, isSunset ? '#f472b6' : '#38bdf8');
        sky.addColorStop(1, isSunset ? '#fde68a' : '#e0f2fe');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 260);

        for (let i = 0; i < 8; i++) {
          const mx = ((i * 250 - this.distance * 0.22) % (W + 320) + (W + 320)) % (W + 320) - 160;
          ctx.fillStyle = isSunset ? '#fb923c' : '#4ade80';
          ctx.beginPath(); ctx.moveTo(mx - 150, 245); ctx.lineTo(mx, 78 + (i % 2) * 30); ctx.lineTo(mx + 150, 245); ctx.closePath(); ctx.fill();
          if (isSunset) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.moveTo(mx - 36, 118 + (i % 2) * 24); ctx.lineTo(mx, 78 + (i % 2) * 30); ctx.lineTo(mx + 36, 118 + (i % 2) * 24); ctx.closePath(); ctx.fill();
          }
        }
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(0, 225, W, 495);
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, 252, W, 396);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 252, W, 10);
        ctx.fillRect(0, 638, W, 10);
        // 3 distinct highway lane dividers!
        ctx.fillStyle = '#fde047';
        for (const laneY of [383, 513]) {
          for (let i = 0; i < 12; i++) {
            const dx = ((i * 140 - this.distance) % (W + 160) + (W + 160)) % (W + 160) - 80;
            ctx.fillRect(dx, laneY, 68, 8);
          }
        }
        for (let i = 0; i < 10; i++) {
          const tx = ((i * 190 - this.distance * 0.75) % (W + 220) + (W + 220)) % (W + 220) - 110;
          ctx.fillStyle = '#78350f'; ctx.fillRect(tx - 6, 206, 12, 34);
          ctx.fillStyle = '#15803d';
          ctx.beginPath(); ctx.moveTo(tx - 26, 212); ctx.lineTo(tx, 152); ctx.lineTo(tx + 26, 212); ctx.closePath(); ctx.fill();
        }
      } else if (mode === 'boat') {
        const isSunset = sub === 'sunset';
        const sky = ctx.createLinearGradient(0, 0, 0, 255);
        sky.addColorStop(0, isSunset ? '#ec4899' : '#0284c7');
        sky.addColorStop(0.55, isSunset ? '#fb923c' : '#7dd3fc');
        sky.addColorStop(1, isSunset ? '#fef08a' : '#e0f2fe');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, 255);

        for (let i = 0; i < 5; i++) {
          const ix = ((i * 360 - this.distance * 0.2) % (W + 420) + (W + 420)) % (W + 420) - 210;
          ctx.fillStyle = '#fde68a';
          ctx.beginPath(); ctx.ellipse(ix, 244, 78, 28, 0, Math.PI, 0); ctx.fill();
          if (i % 2 === 0) {
            ctx.fillStyle = '#ffffff'; ctx.fillRect(ix - 10, 174, 20, 56);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(ix - 10, 188, 20, 12); ctx.fillRect(ix - 10, 212, 20, 10);
            ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(ix, 170, 9, 0, Math.PI * 2); ctx.fill();
          }
        }
        const sea = ctx.createLinearGradient(0, 240, 0, H);
        sea.addColorStop(0, isSunset ? '#0284c7' : '#38bdf8');
        sea.addColorStop(1, '#0369a1');
        ctx.fillStyle = sea;
        ctx.fillRect(0, 240, W, H - 240);
        // Dynamic rolling ocean swells!
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = 4;
        for (let row = 0; row < 5; row++) {
          const wy = 285 + row * 85;
          for (let i = 0; i < 10; i++) {
            const wx = ((i * 170 - this.distance * (0.7 + row * 0.08)) % (W + 180) + (W + 180)) % (W + 180) - 90;
            ctx.beginPath();
            ctx.arc(wx, wy + Math.sin(t * 4.5 + i) * 6, 20, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
          }
        }
      } else {
        const isAurora = sub === 'aurora';
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, isAurora ? '#1e1b4b' : '#0284c7');
        sky.addColorStop(0.32, isAurora ? '#312e81' : '#bae6fd');
        sky.addColorStop(0.35, '#f0f9ff');
        sky.addColorStop(1, '#e0f2fe');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        if (isAurora) {
          ctx.save();
          ctx.globalAlpha = 0.42;
          for (let k = 0; k < 3; k++) {
            const ag = ctx.createLinearGradient(0, 30, W, 180);
            ag.addColorStop(0, '#34d399'); ag.addColorStop(0.5, '#38bdf8'); ag.addColorStop(1, '#c084fc');
            ctx.strokeStyle = ag; ctx.lineWidth = 34;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 64) {
              const y = 78 + k * 24 + Math.sin(x * 0.008 + t * 1.8 + k) * 26;
              if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
          ctx.restore();
        }
        for (let i = 0; i < 6; i++) {
          const cx = ((i * 280 - this.distance * 0.25) % (W + 300) + (W + 300)) % (W + 300) - 150;
          ctx.fillStyle = '#bae6fd'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 2.5;
          ctx.fillRect(cx - 22, 165, 44, 72); ctx.strokeRect(cx - 22, 165, 44, 72);
          ctx.beginPath(); ctx.moveTo(cx - 28, 165); ctx.lineTo(cx, 118); ctx.lineTo(cx + 28, 165); ctx.closePath();
          ctx.fillStyle = '#7dd3fc'; ctx.fill(); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
        ctx.lineWidth = 3;
        for (let lane = 260; lane <= 640; lane += 95) {
          ctx.beginPath(); ctx.moveTo(0, lane); ctx.lineTo(W, lane); ctx.stroke();
        }
        for (let i = 0; i < 10; i++) {
          const fx = ((i * 180 - this.distance) % (W + 200) + (W + 200)) % (W + 200) - 100;
          ctx.fillStyle = i % 2 === 0 ? '#fb7185' : '#facc15';
          ctx.fillRect(fx, 198, 5, 44);
          ctx.beginPath(); ctx.moveTo(fx + 5, 198); ctx.lineTo(fx + 32, 210); ctx.lineTo(fx + 5, 222); ctx.closePath(); ctx.fill();
        }
      }
    },

    drawGimmicks(ctx, t) {
      for (const gm of this.gimmicks) {
        ctx.save();
        ctx.translate(gm.x, gm.y);
        if (gm.kind === 'turbo_pad') {
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3.5;
          G.Art.drawRoundedRect(ctx, -56, -24, 112, 48, 12); ctx.fill(); ctx.stroke();
          // Glowing animated chevron arrows `>>>`
          ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            const ax = -30 + i * 26 + ((t * 40) % 10);
            ctx.beginPath(); ctx.moveTo(ax - 8, -12); ctx.lineTo(ax + 6, 0); ctx.lineTo(ax - 8, 12); ctx.stroke();
          }
        } else if (gm.kind === 'car_ramp') {
          ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(-54, 22); ctx.lineTo(48, -24); ctx.lineTo(48, 22); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.font = '900 16px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('JUMP! ↗', 4, 15);
        } else if (gm.kind === 'ski_ramp') {
          ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(-48, 18); ctx.lineTo(42, -22); ctx.lineTo(42, 18); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.font = '900 16px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('JUMP! ↗', 2, 12);
        } else if (gm.kind === 'ice_patch') {
          ctx.fillStyle = 'rgba(125, 211, 252, 0.72)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(0, 0, 68, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath(); ctx.ellipse(-18, -6, 22, 6, -0.1, 0, Math.PI * 2); ctx.fill();
        } else if (gm.kind === 'whirlpool') {
          // Animated spinning ocean vortex rings!
          ctx.rotate(t * 5.5);
          for (let r = 56; r >= 14; r -= 14) {
            ctx.strokeStyle = r > 35 ? '#e0f2fe' : '#1e3a8a';
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 1.45); ctx.stroke();
          }
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    },

    drawObstacle(ctx, ob, mode, t) {
      if (ob.kind === 'boulder') {
        ctx.save();
        ctx.translate(ob.x, ob.y - 24);
        ctx.rotate(ob.rot || 0);
        ctx.fillStyle = '#78716c'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? 32 : 26;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a8a29e';
        ctx.beginPath(); ctx.arc(-8, -8, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (ob.kind === 'snowball') {
        ctx.save();
        ctx.translate(ob.x, ob.y - 24);
        ctx.rotate(ob.rot || 0);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath(); ctx.arc(-9, -8, 7, 0, Math.PI * 2); ctx.arc(10, 6, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (ob.kind === 'shark') {
        // Sleek Charging Shark Fin cutting foamy waves!
        ctx.save();
        ctx.translate(ob.x, ob.y - 12);
        ctx.fillStyle = '#475569'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-34, 10); ctx.quadraticCurveTo(-8, -42, 22, -26); ctx.quadraticCurveTo(10, -4, 34, 10); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(0, 12, 38, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (ob.kind === 'octopus') {
        // Cute Giant Purple Ink-Spitting Octopus!
        ctx.save();
        ctx.translate(ob.x, ob.y - 22);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3.2;
        ctx.fillStyle = '#9333ea';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.ellipse(i * 12, 16 + Math.sin(t * 9 + i) * 4, 6, 13, i * 0.2, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#a855f7';
        ctx.beginPath(); ctx.arc(0, -6, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-9, -6, 7, 0, Math.PI * 2); ctx.arc(9, -6, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(-11, -6, 3.5, 0, Math.PI * 2); ctx.arc(7, -6, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(0, 5, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else {
        const monVariant = mode === 'car' ? 'bouncy' : mode === 'boat' ? 'cave' : 'snow';
        G.Art.drawMonster(ctx, ob.x, ob.y, { time: t, scale: ob.kind === 'shooter' ? 1.2 : 1.08, variant: monVariant, facing: -1 });
      }
    },

    draw(ctx) {
      const t = this.time;
      const mode = this.stage ? this.stage.mode : 'ski';
      ctx.save();
      if (this.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
      }
      this.drawThemeBackground(ctx, t);
      this.drawGimmicks(ctx, t);

      // Approaching Sleek Festival Checkered Finish Gate!
      const rem = this.goalDist - this.distance;
      if (rem < 1100) {
        const ex = 280 + rem;
        const isLastWorldStage = this.stage && this.stage.id.endsWith('-2');
        const goalTxt = (this.stage && this.stage.id === '2-2')
          ? '🐻 숲속 수문장 관문!'
          : (this.stage && this.stage.id === '4-2')
            ? '🐚 울보 조개 관문!'
            : isLastWorldStage
              ? '🏁 결승 통과!'
              : '🏁 GOAL · 골인!';
        drawRacingFinishGate(ctx, ex, 252, 648, t, goalTxt, this.finished, this.finishTimer);
      }

      // Collectibles (Coins, Mystic Peaches & Radiant Professor Books!)
      for (const it of this.items) {
        const iz = it.z || 0;
        if (it.kind === 'super_book') {
          G.Art.drawRadiantProfessorBook(ctx, it.x, it.y - 26 - iz, t, 1.12);
        } else if (it.kind === 'peach') {
          G.Art.drawMysticPeach(ctx, it.x, it.y - 22 - iz, t, 1.02);
        } else {
          ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(it.x, it.y - 20 - iz, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }

      // Depth-sorted Enemies & Dalsu!
      const drawList = this.obstacles.map((ob) => ({
        y: ob.y,
        fn: () => this.drawObstacle(ctx, ob, mode, t)
      }));
      drawList.push({
        y: this.playerY,
        fn: () => {
          // Turbo fire trail behind Car OR snow carving spray behind Ski!
          if (mode === 'car' && this.turboTimer > 0) {
            ctx.save();
            ctx.fillStyle = Math.floor(t * 20) % 2 === 0 ? '#fde047' : '#fb7185';
            ctx.beginPath();
            ctx.moveTo(222, this.playerY - 12);
            ctx.lineTo(130 - Math.random() * 45, this.playerY - 22);
            ctx.lineTo(155, this.playerY - 6);
            ctx.lineTo(120 - Math.random() * 40, this.playerY + 4);
            ctx.lineTo(222, this.playerY + 2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          } else if (mode === 'ski' && this.jumpZ <= 1) {
            ctx.fillStyle = this.iceBoostTimer > 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(255,255,255,0.88)';
            for (let i = 0; i < 4; i++) {
              ctx.beginPath(); ctx.arc(245 - i * 16, this.playerY + (Math.sin(t * 20 + i) * 3), 6 - i, 0, Math.PI * 2); ctx.fill();
            }
          }
          if (this.jumpZ > 1) {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.beginPath(); ctx.ellipse(280, this.playerY, mode === 'ski' ? 26 : 48, 9, 0, 0, Math.PI * 2); ctx.fill();
          }
          if (!(this.invuln > 0 && this.superTimer <= 0 && Math.floor(t * 18) % 2 === 0)) {
            const isSuper = this.superTimer > 0;
            const expr = this.finished ? 'cheer' : isSuper ? 'aha' : this.hurtTimer > 0 ? 'hurt' : 'excited';
            if (mode === 'car') {
              ctx.save();
              ctx.translate(280, this.playerY - this.jumpZ - 26);
              if (this.spinTimer > 0) ctx.rotate((1 - this.spinTimer / 0.92) * Math.PI * 2);
              G.WorldArt.drawDalsuCar(ctx, 0, 26, t, {
                scale: 1.15, expression: expr, superMode: isSuper || this.turboTimer > 0,
                superLevel: isSuper ? this.superLevel : 2, showWeapon: G.state.weapon !== 'none'
              });
              ctx.restore();
            } else if (mode === 'boat') {
              G.WorldArt.drawDalsuBoat(ctx, 280, this.playerY - this.jumpZ + Math.sin(t * 5) * 4, t, {
                scale: 1.12, expression: expr, superMode: isSuper, superLevel: this.superLevel, showWeapon: G.state.weapon !== 'none'
              });
            } else {
              ctx.save();
              ctx.translate(280, this.playerY - this.jumpZ - 26);
              if (this.spinTimer > 0) ctx.rotate((1 - this.spinTimer / 0.95) * Math.PI * 2);
              G.Art.drawDalsu(ctx, 0, 26, {
                time: t, scale: isSuper ? 1.22 : 1.15, facing: 1, skiing: true,
                jumping: this.jumpZ > 2, noShadow: this.jumpZ > 2,
                expression: expr, superMode: isSuper, superLevel: this.superLevel,
                showWeapon: !isSuper && G.state.weapon !== 'none'
              });
              ctx.restore();
            }
          }
        }
      });
      drawList.sort((a, b) => a.y - b.y);
      drawList.forEach((d) => d.fn());

      // Enemy Projectiles (Snowballs & Octopus Ink Blobs!)
      for (const ep of this.enemyProjectiles) {
        ctx.save();
        if (ep.kind === 'ink') {
          ctx.fillStyle = '#3b0764'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ep.x, ep.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(ep.x, ep.y, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }

      // Super Rainbow Laser & Lightning Bolts!
      if (this.laserFx) {
        const lf = this.laserFx;
        ctx.save();
        ctx.globalAlpha = Math.max(0, lf.timer / lf.max) * 0.9;
        const lg = ctx.createLinearGradient(0, lf.y - 34, 0, lf.y + 34);
        lg.addColorStop(0, '#fb7185'); lg.addColorStop(0.33, '#fde047');
        lg.addColorStop(0.66, '#34d399'); lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg; ctx.fillRect(305, lf.y - 34, W - 305, 68);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(305, lf.y - 12, W - 305, 24);
        ctx.restore();
      }
      for (const l of this.lightningFx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, l.life / l.max);
        G.Art.drawLightningBolt(ctx, l.x1, l.y1, l.x2, l.y2, {
          segments: 8, jitter: 20, color: l.color, width: 5, seed: l.seed
        });
        ctx.restore();
      }

      // Player Projectiles (including World 4 Wave Splash Cannon!)
      for (const pr of this.projectiles) {
        if (pr.kind === 'star') G.Art.drawStar(ctx, pr.x, pr.y, 5, 13, 5.5, '#fde047', '#ec4899');
        else if (pr.kind === 'arrow') {
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(pr.x - 16, pr.y); ctx.lineTo(pr.x + 14, pr.y); ctx.stroke();
          G.Art.drawHeart(ctx, pr.x + 16, pr.y, 7, '#fb7185');
        } else if (pr.kind === 'wave_shot') {
          ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(pr.x, pr.y, 14, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (pr.kind === 'super_star') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 15, 6.5, '#fef08a', '#f59e0b');
        } else if (pr.kind === 'super_wave') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 14, 6, '#38bdf8', '#fef08a');
        } else if (pr.kind === 'elec_orb') {
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2); ctx.fill();
          G.Art.drawStar(ctx, pr.x, pr.y, 4, 15, 5, '#fef08a');
        } else if (pr.kind === 'comet') {
          G.Art.drawStar(ctx, pr.x, pr.y, 5, 18, 8, '#e879f9', '#fef08a');
        }
      }

      // Flashing Right-Edge Lane Warnings (⚠️ 낙석! / ⚠️ 상어!)
      for (const wn of this.warnings) {
        if (Math.floor(t * 14) % 2 === 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;
          G.Art.drawRoundedRect(ctx, W - 155, wn.y - 42, 138, 42, 14);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 18px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(wn.label, W - 86, wn.y - 14);
          ctx.restore();
        }
      }

      if (this.ambulanceRescue) {
        G.Art.drawAmbulance(ctx, this.ambulanceRescue.x, this.playerY, t, 1.15, true);
      }

      if (mode === 'ski') {
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        for (const s of this.snowflakes) {
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Pop texts
      for (const tx of this.popTexts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, tx.life));
        ctx.font = '900 20px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1e293b';
        ctx.strokeText(tx.text, tx.x, tx.y);
        ctx.fillStyle = tx.color;
        ctx.fillText(tx.text, tx.x, tx.y);
        ctx.restore();
      }
      ctx.restore(); // end shake transform

      // Climax Monster Swarm Alert Banner!
      if (this.swarmBannerTimer > 0 && Math.floor(t * 8) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(225, 29, 72, 0.92)';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 355, 96, 570, 50, 25);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 22px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ 괴물 대군단 출현!! 슈퍼 박사책으로 쓸어버려!! ⚡', 640, 129);
        ctx.restore();
      }

      // Progress bar + Super Timer Bar
      const leftTag = mode === 'car' ? `🚗 ${this.stage.id}` : mode === 'boat' ? `⛵ ${this.stage.id}` : `⛷️ ${this.stage.id}`;
      const rightTag = (this.stage && this.stage.id === '4-2') ? '🐚 수문장!' : '🎁 골인!';
      CaveScene.drawProgressBar(ctx, Math.min(1, this.distance / this.goalDist), leftTag, rightTag);
      drawSuperTimerBar(ctx, this.superTimer, this.superMax, this.superLevel, t);

      if (this.seatbeltCutin) {
        G.WorldArt.drawSeatbeltCutin(ctx, this.seatbeltCutin.timer / this.seatbeltCutin.duration, G.state);
      }
      if (this.cutin) {
        G.Art.drawSuperTransformCutin(ctx, this.cutin.timer / this.cutin.duration, this.cutin.level, G.state);
      }
    }
  };

  /* =====================================================================
   * 3. GIANT CAPSULE GACHA MACHINE SCENE (보상 뽑기 — Photo #2!)
   * ===================================================================== */
  const GachaScene = {
    time: 0,
    phase: 'ready', // 'ready' | 'spinning' | 'dropping' | 'revealed'
    phaseTimer: 0,
    tickAccum: 0,
    pressAnim: 0,
    flashAlpha: 0,
    shockwave: 0,
    earnedSoFar: 0,
    clearedStage: null,
    reward: null,
    cookingBonus: null,
    craftRecipeBonus: null,
    capsules: [],
    confetti: [],
    sparks: [],

    enter(opts = {}) {
      this.time = 0;
      this.phase = 'ready';
      this.phaseTimer = 0;
      this.tickAccum = 0;
      this.pressAnim = 0;
      this.flashAlpha = 0;
      this.shockwave = 0;
      this.earnedSoFar = opts.earnedSoFar || 45;
      this.clearedStage = opts.clearedStage || null;
      this.reward = null;
      this.cookingBonus = null;
      this.craftRecipeBonus = null;
      this.confetti = [];
      this.sparks = [];

      // 8 gleaming colorful capsules inside the giant illuminated crystal dome!
      this.capsules = [
        { x: -125, y: -44, baseX: -125, baseY: -44, color: '#38bdf8', icon: '💰', phase: 0.0 },
        { x: -38,  y: -52, baseX: -38,  baseY: -52, color: '#facc15', icon: '🥇', phase: 0.9 },
        { x: 52,   y: -48, baseX: 52,   baseY: -48, color: '#fb923c', icon: '🏹', phase: 1.8 },
        { x: 130,  y: -36, baseX: 130,  baseY: -36, color: '#c084fc', icon: '✨', phase: 2.7 },
        { x: -95,  y: 34,  baseX: -95,  baseY: 34,  color: '#f472b6', icon: '🍑', phase: 3.5 },
        { x: -4,   y: 42,  baseX: -4,   baseY: 42,  color: '#34d399', icon: '🧰', phase: 4.3 },
        { x: 88,   y: 36,  baseX: 88,   baseY: 36,  color: '#fb7185', icon: '💵', phase: 5.1 },
        { x: 14,   y: -2,  baseX: 14,   baseY: -2,  color: '#fde047', icon: '⭐', phase: 5.9 }
      ];

      G.UI.hideOverlay();
      G.Audio.playBgm('gacha');
      G.UI.setHints([]);
    },

    spawnSparks(x, y, count = 24) {
      const cols = ['#fef08a', '#fb7185', '#38bdf8', '#34d399', '#f472b6', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 290;
        this.sparks.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 90,
          color: cols[i % cols.length],
          size: 5 + Math.random() * 7,
          life: 0.7 + Math.random() * 0.55
        });
      }
    },

    triggerPull() {
      if (this.phase === 'ready') {
        this.phase = 'spinning';
        this.phaseTimer = 0;
        this.tickAccum = 0;
        this.pressAnim = 1.0;
        this.shockwave = 1.0;
        this.reward = G.Data.rollGachaReward();
        G.Audio.sfx.uiOk();
        G.Audio.sfx.gachaTick(1.2);
        G.Input.vibrate(280, 0.5, 0.65);
        this.spawnSparks(640, 618, 34);
      } else if (this.phase === 'revealed' && this.phaseTimer > 0.65) {
        G.Audio.sfx.uiOk();
        G.switchScene('worldmap');
      }
    },

    applyReward() {
      const r = this.reward;
      if (!r) return;
      G.state.money += r.money;
      this.earnedSoFar += r.money;
      if (r.arrows > 0) {
        G.state.arrows += r.arrows;
        if (G.state.weapon === 'none') G.state.weapon = 'bow';
      }
      if (r.medkits > 0) G.state.medkits += r.medkits;
      if (r.id === 'gold_bar') G.state.goldFound += 1;
      if (r.fullHeal) G.state.energy = G.state.maxEnergy;
      this.cookingBonus = G.Data.rollCookingGachaBonus(G.state);
      this.craftRecipeBonus = G.Data.rollCraftRecipeBonus(G.state);
      G.Data.saveState(G.state);
      G.UI.updateHUD();

      // Celebrate newly unlocked Evolution Book when clearing a World's stage -2!
      if (this.clearedStage && this.clearedStage.id.endsWith('-2')) {
        const nextBook = G.Data.BOOKS.find((b) => b.requiredWorld === this.clearedStage.world);
        if (nextBook) {
          G.UI.toast(`📘 테마 클리어!! 상점에서 '${nextBook.name}'을 살 수 있게 되었어요!`, 4200);
        }
      }

      this.flashAlpha = 0.92;
      this.shockwave = 1.0;

      // Grand festive confetti burst!
      const colors = ['#facc15', '#fb7185', '#38bdf8', '#34d399', '#c084fc', '#fb923c', '#ffffff'];
      for (let i = 0; i < 95; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 140 + Math.random() * 410;
        this.confetti.push({
          x: 640,
          y: 350,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 210,
          color: colors[i % colors.length],
          size: 8 + Math.random() * 8,
          rot: Math.random() * Math.PI,
          kind: i % 4 === 0 ? 'star' : 'ribbon',
          life: 2.6 + Math.random() * 1.4
        });
      }
      G.UI.setHints([]);
    },

    onCanvasClick(cx, cy) {
      if (this.phase === 'revealed' && this.phaseTimer > 0.65) {
        if (cx >= 640 && cy >= 430) {
          G.Audio.sfx.uiOk();
          G.switchScene('village', { spawnAt: 'cave', fromCave: true });
          return;
        }
        G.Audio.sfx.uiOk();
        G.switchScene('worldmap');
        return;
      }
      if (this.phase === 'ready') {
        this.triggerPull();
      }
    },

    update(dt) {
      this.time += dt;
      this.phaseTimer += dt;
      if (this.pressAnim > 0) this.pressAnim = Math.max(0, this.pressAnim - dt * 3.8);
      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.3);
      if (this.shockwave > 0) this.shockwave = Math.max(0, this.shockwave - dt * 1.8);

      if (G.Input.justPressed.confirm || G.Input.justPressed.action) {
        this.triggerPull();
      } else if (this.phase === 'revealed' && this.phaseTimer > 0.65 && G.Input.justPressed.cancel) {
        G.Audio.sfx.uiOk();
        G.switchScene('village', { spawnAt: 'cave', fromCave: true });
      }

      if (this.phase === 'spinning') {
        this.tickAccum += dt;
        const interval = Math.max(0.052, 0.175 - this.phaseTimer * 0.068);
        if (this.tickAccum >= interval) {
          this.tickAccum = 0;
          G.Audio.sfx.gachaTick(0.95 + this.phaseTimer * 0.52);
          G.Input.vibrate(45, 0.28, 0.36);
          if (Math.random() < 0.7) {
            this.spawnSparks(640 + (Math.random() - 0.5) * 320, 225 + (Math.random() - 0.5) * 140, 4);
          }
        }
        // Energetic capsule vortex cyclone inside the giant glass dome!
        const speedMul = 10 + this.phaseTimer * 5.5;
        this.capsules.forEach((c, idx) => {
          const ang = this.time * speedMul + (idx * Math.PI * 2) / this.capsules.length;
          const rX = 115 + Math.sin(this.time * 9 + idx) * 26;
          const rY = 56 + Math.cos(this.time * 7 + idx) * 14;
          c.x = Math.cos(ang) * rX;
          c.y = Math.sin(ang * 1.2) * rY;
        });
        if (this.phaseTimer >= 1.95) {
          this.phase = 'dropping';
          this.phaseTimer = 0;
          G.Audio.sfx.gachaBounce();
          this.spawnSparks(778, 430, 22);
        }
      } else if (this.phase === 'dropping') {
        if (this.phaseTimer >= 0.40 && this.phaseTimer - dt < 0.40) {
          G.Audio.sfx.gachaBounce();
          G.Input.vibrate(95, 0.35, 0.48);
          this.spawnSparks(690, 480, 16);
        }
        if (this.phaseTimer >= 1.12) {
          this.phase = 'revealed';
          this.phaseTimer = 0;
          G.Audio.sfx.gachaPop();
          G.Audio.sfx.craftDone();
          G.Input.vibrate(340, 0.75, 0.95);
          this.applyReward();
        }
      } else if (this.phase === 'ready') {
        this.capsules.forEach((c) => {
          c.x = c.baseX + Math.sin(this.time * 2.6 + c.phase) * 5;
          c.y = c.baseY + Math.cos(this.time * 3.1 + c.phase) * 6;
        });
      }

      // Sparks & confetti physics
      this.sparks.forEach((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 290 * dt;
        sp.life -= dt;
      });
      this.sparks = this.sparks.filter((sp) => sp.life > 0);

      this.confetti.forEach((cf) => {
        cf.x += cf.vx * dt;
        cf.y += cf.vy * dt;
        cf.vy += 420 * dt;
        cf.rot += 5.5 * dt;
        cf.life -= dt;
      });
      this.confetti = this.confetti.filter((cf) => cf.life > 0);
    },

    drawCapsule(ctx, x, y, radius, color, icon, rot = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3.6;
      const topG = ctx.createRadialGradient(-radius * 0.3, -radius * 0.35, 2, 0, 0, radius);
      topG.addColorStop(0, '#ffffff');
      topG.addColorStop(0.7, 'rgba(240, 249, 255, 0.92)');
      topG.addColorStop(1, 'rgba(186, 230, 253, 0.88)');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.arc(0, 0, radius, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-radius + 1, -3, (radius - 1) * 2, 6);
      ctx.font = `${Math.round(radius * 0.9)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, -radius * 0.14);
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.beginPath();
      ctx.ellipse(-radius * 0.34, -radius * 0.44, radius * 0.24, radius * 0.13, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawGiantArcadeButton(ctx, t) {
      const cx = 640;
      const cy = 626;
      const ready = this.phase === 'ready';
      const spin = this.phase === 'spinning' || this.phase === 'dropping';

      ctx.save();
      ctx.translate(cx, cy);

      if (ready) {
        // Expanding irresistible golden-rainbow pulse rings calling the player's finger!
        for (let i = 0; i < 2; i++) {
          const rp = (t * 0.95 + i * 0.5) % 1;
          ctx.save();
          ctx.globalAlpha = (1 - rp) * 0.58;
          ctx.strokeStyle = i === 0 ? '#fef08a' : '#f472b6';
          ctx.lineWidth = 6 * (1 - rp * 0.5);
          G.Art.drawRoundedRect(ctx, -298 - rp * 54, -64 - rp * 24, 596 + rp * 108, 128 + rp * 48, 66 + rp * 20);
          ctx.stroke();
          ctx.restore();
        }
      }

      const breathe = ready ? (1 + Math.sin(t * 6.2) * 0.032) : 1;
      const pressDy = this.pressAnim * 12;
      ctx.scale(breathe, breathe);

      // Thick Golden Arcade Console Bezel Housing
      const bezelG = ctx.createLinearGradient(0, -68, 0, 74);
      bezelG.addColorStop(0, '#fef08a');
      bezelG.addColorStop(0.5, '#f59e0b');
      bezelG.addColorStop(1, '#92400e');
      ctx.fillStyle = bezelG;
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 5.5;
      G.Art.drawRoundedRect(ctx, -298, -64, 596, 132, 66);
      ctx.fill(); ctx.stroke();

      // Inner dark socket recess
      ctx.fillStyle = '#3b0764';
      G.Art.drawRoundedRect(ctx, -280, -50, 560, 106, 53);
      ctx.fill();

      if (ready) {
        // 3D Deep Ruby Button Base (extrusion!)
        ctx.fillStyle = '#9f1239';
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, -274, -36, 548, 92, 46);
        ctx.fill(); ctx.stroke();

        // 3D Candy-Coral-Pink Dome Top Cap (presses down on tap!)
        const capY = -48 + pressDy;
        const capG = ctx.createLinearGradient(0, capY, 0, capY + 90);
        capG.addColorStop(0, '#fda4af');
        capG.addColorStop(0.26, '#fb7185');
        capG.addColorStop(0.76, '#e11d48');
        capG.addColorStop(1, '#be123c');
        ctx.fillStyle = capG;
        ctx.strokeStyle = '#fff1f2';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, -274, capY, 548, 90, 45);
        ctx.fill(); ctx.stroke();

        // Animated Diagonal Glossy Shine Sweep across the giant button!
        ctx.save();
        G.Art.drawRoundedRect(ctx, -270, capY + 3, 540, 84, 42);
        ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        G.Art.drawRoundedRect(ctx, -245, capY + 7, 490, 26, 13);
        ctx.fill();
        const sx = -380 + ((t * 360) % 820);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
        ctx.beginPath();
        ctx.moveTo(sx, capY); ctx.lineTo(sx + 68, capY);
        ctx.lineTo(sx + 18, capY + 90); ctx.lineTo(sx - 50, capY + 90);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // Huge Bold High-Contrast Button Label!
        ctx.textAlign = 'center';
        ctx.lineWidth = 7;
        ctx.strokeStyle = '#881337';
        ctx.font = '900 38px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
        ctx.strokeText('🎁 눌러서 뽑기!! 🎁', 0, capY + 52);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('🎁 눌러서 뽑기!! 🎁', 0, capY + 52);

        ctx.fillStyle = '#fef08a';
        ctx.font = '900 15px "Malgun Gothic", sans-serif';
        ctx.fillText('✨ 터치 한 번으로 황금 보물 캡슐 발사!! ✨', 0, capY + 78);

        const hop = Math.abs(Math.sin(t * 7)) * -9;
        G.Art.drawStar(ctx, -236, capY + 42 + hop * 0.4, 5, 16, 7, '#fef08a', '#92400e');
        G.Art.drawStar(ctx, 236, capY + 42 - hop * 0.4, 5, 16, 7, '#fef08a', '#92400e');
      } else if (spin) {
        // Excitement Progress Bar while spinning / dropping!
        const prog = this.phase === 'spinning'
          ? Math.min(1, this.phaseTimer / 1.95) * 0.72
          : 0.72 + Math.min(1, this.phaseTimer / 1.12) * 0.28;
        const barG = ctx.createLinearGradient(-260, 0, 260, 0);
        barG.addColorStop(0, '#fde047'); barG.addColorStop(0.5, '#f472b6'); barG.addColorStop(1, '#38bdf8');
        ctx.fillStyle = '#1e1b4b';
        G.Art.drawRoundedRect(ctx, -270, -40, 540, 84, 42);
        ctx.fill();
        ctx.fillStyle = barG;
        G.Art.drawRoundedRect(ctx, -264, -34, Math.max(54, 528 * prog), 72, 36);
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.lineWidth = 6; ctx.strokeStyle = '#1e1b4b';
        ctx.font = '900 30px "Malgun Gothic", sans-serif';
        const txt = this.phase === 'spinning' ? '⚡ 두근두근!! 캡슐 섞는 중!! ⚡' : '🎉 짠!! 보물 캡슐이 나온다!! 🎉';
        ctx.strokeText(txt, 0, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(txt, 0, 12);
      }

      ctx.restore();
    },

    draw(ctx) {
      const t = this.time;

      // ---- 1. RADIANT NIGHT-CARNIVAL FESTIVAL STAGE BACKDROP! ----
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e1b4b');
      bg.addColorStop(0.38, '#2563eb');
      bg.addColorStop(0.74, '#ec4899');
      bg.addColorStop(1, '#fef08a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Spinning golden-rainbow starbeams behind the giant Gacha machine!
      ctx.save();
      ctx.translate(640, 290);
      ctx.rotate(t * (this.phase === 'spinning' ? 2.1 : 0.28));
      for (let i = 0; i < 14; i++) {
        ctx.rotate((Math.PI * 2) / 14);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.14)' : 'rgba(255, 255, 255, 0.09)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-42, -820);
        ctx.lineTo(42, -820);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Sweeping Carnival Stage Spotlights from Left & Right!
      [[-1, 140], [1, 1140]].forEach(([dir, sx], idx) => {
        ctx.save();
        ctx.translate(sx, H);
        ctx.rotate(dir * (0.45 + Math.sin(t * (this.phase === 'spinning' ? 5 : 1.4) + idx) * 0.16));
        const spG = ctx.createLinearGradient(0, 0, 0, -760);
        spG.addColorStop(0, 'rgba(254, 240, 138, 0.26)');
        spG.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = spG;
        ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-140, -780); ctx.lineTo(140, -780); ctx.lineTo(26, 0); ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // Twinkling background carnival stars
      for (let i = 0; i < 20; i++) {
        const sx = (i * 193 + 60) % W;
        const sy = (i * 71 + 40) % 420;
        ctx.globalAlpha = 0.35 + 0.55 * Math.sin(t * 4.5 + i);
        G.Art.drawStar(ctx, sx, sy, 4, i % 3 === 0 ? 7 : 4, 2, i % 2 === 0 ? '#fef08a' : '#bae6fd');
      }
      ctx.globalAlpha = 1;

      // Polished Golden-Rimmed Showcase Floor Stage
      const floorG = ctx.createRadialGradient(640, 560, 40, 640, 560, 520);
      floorG.addColorStop(0, '#fffdf7');
      floorG.addColorStop(0.65, '#e0f2fe');
      floorG.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = floorG;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(640, 575, 510, 108, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right-Side Carnival Bonus Coin Scoreboard (strictly below top-right ⚙️ button & clear of machine — ZERO overlap!)
      ctx.save();
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 4;
      G.Art.drawRoundedRect(ctx, 936, 118, 288, 52, 26);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.font = '900 20px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🪙 추가 돈 +${this.earnedSoFar}원`, 1080, 151);
      ctx.restore();

      // ---- 2. DELUXE 3D GIANT CAPSULE MACHINE (Photo #2 Upgraded!) ----
      const shakeAmt = this.phase === 'spinning' ? 10 + this.phaseTimer * 5 : 0;
      const shakeX = shakeAmt ? (Math.random() - 0.5) * shakeAmt : 0;
      const shakeY = shakeAmt ? (Math.random() - 0.5) * shakeAmt * 0.7 : 0;

      ctx.save();
      ctx.translate(640 + shakeX, 300 + shakeY);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath(); ctx.ellipse(0, 232, 245, 32, 0, 0, Math.PI * 2); ctx.fill();

      const mg = ctx.createLinearGradient(-250, -235, 250, 235);
      mg.addColorStop(0, '#ffffff');
      mg.addColorStop(0.45, '#f8fafc');
      mg.addColorStop(0.75, '#bae6fd');
      mg.addColorStop(1, '#0284c7');
      ctx.fillStyle = mg;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 6.5;
      G.Art.drawRoundedRect(ctx, -256, -232, 512, 460, 74);
      ctx.fill(); ctx.stroke();

      // Decorative Golden Side Trim Stripes!
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2.6;
      G.Art.drawRoundedRect(ctx, -242, -160, 14, 300, 7); ctx.fill(); ctx.stroke();
      G.Art.drawRoundedRect(ctx, 228, -160, 14, 300, 7); ctx.fill(); ctx.stroke();

      // Top Glowing Neon Marquee Sign ("✨ 럭키 보물 뽑기 ✨")!
      const mqG = ctx.createLinearGradient(-155, -244, 155, -196);
      mqG.addColorStop(0, '#ec4899'); mqG.addColorStop(0.5, '#f59e0b'); mqG.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = mqG;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4.5;
      G.Art.drawRoundedRect(ctx, -166, -248, 332, 48, 24);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ 럭키 보물 뽑기 ✨', 0, -216);

      // Chasing Rainbow Carnival Bulbs around the Glass Dome Arch!
      const bulbCols = ['#fef08a', '#fb7185', '#38bdf8', '#34d399', '#c084fc'];
      for (let i = 0; i < 11; i++) {
        const lx = -200 + i * 40;
        const speed = this.phase === 'spinning' ? 22 : 6;
        const isLit = (Math.floor(t * speed) + i) % 3 === 0;
        ctx.fillStyle = isLit ? '#ffffff' : bulbCols[i % bulbCols.length];
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(lx, -184, isLit ? 9.5 : 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Giant Deep Illuminated Crystal Capsule Window!
      const domG = ctx.createRadialGradient(0, -82, 20, 0, -78, 220);
      domG.addColorStop(0, this.phase === 'spinning' ? '#fef9c3' : '#f0f9ff');
      domG.addColorStop(0.7, '#bae6fd');
      domG.addColorStop(1, '#38bdf8');
      ctx.fillStyle = domG;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 5.5;
      G.Art.drawRoundedRect(ctx, -206, -166, 412, 204, 34);
      ctx.fill(); ctx.stroke();

      // Spinning Rainbow Vortex Energy Aura inside dome during pull!
      if (this.phase === 'spinning') {
        ctx.save();
        G.Art.drawRoundedRect(ctx, -202, -162, 404, 196, 30);
        ctx.clip();
        ctx.translate(0, -64);
        ctx.rotate(t * 7);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.55)' : 'rgba(244, 114, 182, 0.55)';
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(0, 0, 75 + i * 16, 0, Math.PI * 0.7); ctx.stroke();
        }
        ctx.restore();
      }

      // Draw all 8 colorful capsules inside the crystal dome!
      ctx.save();
      G.Art.drawRoundedRect(ctx, -202, -162, 404, 196, 30);
      ctx.clip();
      ctx.translate(0, -64);
      this.capsules.forEach((c, idx) => {
        this.drawCapsule(ctx, c.x, c.y, 34, c.color, c.icon, this.phase === 'spinning' ? t * 9 + idx : Math.sin(t * 2 + idx) * 0.12);
      });
      ctx.restore();

      // Crisp curved crystal reflection sheen!
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.moveTo(-182, -154); ctx.lineTo(-124, -154); ctx.lineTo(-182, -32); ctx.closePath();
      ctx.fill();

      // Middle Metallic Belt Divider (Photo #2)
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.fillRect(-252, 48, 504, 16);
      ctx.strokeRect(-252, 48, 504, 16);

      // Center Rotating Golden Star Crank Dial!
      ctx.save();
      ctx.translate(-12, 138);
      ctx.rotate(this.phase === 'spinning' ? t * 14 : Math.sin(t * 2) * 0.15);
      ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      G.Art.drawRoundedRect(ctx, -40, -11, 80, 22, 11); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 0, 0, 5, 16, 7, '#ffffff', '#92400e');
      ctx.restore();

      // Lower-Right Illuminated Capsule Dispenser Chute (Photo #2!)
      const chuteGlow = this.phase === 'dropping';
      ctx.fillStyle = chuteGlow ? '#fef08a' : '#0f172a';
      ctx.strokeStyle = chuteGlow ? '#f59e0b' : '#334155';
      ctx.lineWidth = 5;
      G.Art.drawRoundedRect(ctx, 92, 92, 112, 98, 20);
      ctx.fill(); ctx.stroke();
      if (!chuteGlow) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        G.Art.drawRoundedRect(ctx, 102, 102, 92, 26, 10);
        ctx.fill();
      }
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 13px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🎁 보물 출구', 148, 208);

      ctx.restore(); // end machine

      // ---- 3. EXCITED DALSU CHEERING BESIDE THE GIANT CAPSULE MACHINE! ----
      const dalsuExpr = this.phase === 'revealed' ? 'cheer' : 'excited';
      const dalsuJump = this.phase === 'revealed' || this.phase === 'spinning' ? Math.abs(Math.sin(t * 11)) * -20 : Math.abs(Math.sin(t * 4.5)) * -6;
      G.Art.drawDalsu(ctx, 236, 554 + dalsuJump, {
        time: t,
        scale: 1.56,
        facing: 1,
        expression: dalsuExpr
      });

      if (this.phase === 'ready') {
        G.Art.drawSpeechBubble(ctx, 230, 382, '우와!! 저 큰 버튼 눌러보자!! ✨', {
          bg: '#fff1f2', border: '#ec4899', color: '#be185d', fontSize: 18
        });
      } else if (this.phase === 'spinning') {
        G.Art.drawSpeechBubble(ctx, 230, 382, '두근두근!! 뭐가 나올까?! 😆', {
          bg: '#fef08a', border: '#d97706', color: '#92400e', fontSize: 18
        });
      }

      // ---- 4. IRRESISTIBLE COLOSSAL 3D ARCADE PUSH BUTTON (READY / SPINNING / DROPPING)! ----
      if (this.phase !== 'revealed') {
        this.drawGiantArcadeButton(ctx, t);
      }

      // ---- 5. DRAMATIC DROPPING CAPSULE ARC & WIGGLE ----
      if (this.phase === 'dropping' && this.reward) {
        const p = Math.min(1, this.phaseTimer / 1.12);
        const cx = 788 - p * 148;
        const bounceH = Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 175;
        const cy = 475 - bounceH;
        const grow = 1 + p * 0.36;
        const wiggle = p > 0.68 ? Math.sin(t * 45) * 0.32 : p * 7;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(grow, grow);
        const cg = ctx.createRadialGradient(0, 0, 12, 0, 0, 74);
        cg.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
        cg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
        this.drawCapsule(ctx, 0, 0, 42, this.reward.color, '❓', wiggle);
        ctx.restore();
      }

      // Expanding Shockwave Ring on Button Smash / Capsule Pop!
      if (this.shockwave > 0) {
        ctx.save();
        const rp = 1 - this.shockwave;
        ctx.globalAlpha = this.shockwave * 0.75;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 10 * this.shockwave;
        ctx.beginPath();
        ctx.arc(640, this.phase === 'revealed' ? 340 : 618, 60 + rp * 420, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Revealed Prize Celebration Banner — Ultra-Visual Kid-Friendly Grade Ribbon + Big Icon Cards!
      if (this.phase === 'revealed' && this.reward) {
        const r = this.reward;
        const cb = this.cookingBonus;
        const cr = this.craftRecipeBonus;
        const rawP = Math.min(1, this.phaseTimer * 4.2);
        const popScale = rawP < 1 ? 0.55 + Math.sin(rawP * Math.PI * 0.68) * 0.52 : 1;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.fillRect(0, 0, W, H);

        let gradeText = '🎉 럭키 획득!!';
        let ribTop = '#38bdf8', ribBot = '#0284c7', ribStroke = '#075985', panelBorder = '#38bdf8';
        if (r.id === 'gold_bar') {
          gradeText = '👑 초특급 대박!!';
          ribTop = '#fde047'; ribBot = '#f59e0b'; ribStroke = '#92400e'; panelBorder = '#f59e0b';
        } else if (r.id === 'coins_big' || cr) {
          gradeText = '🌟 대박 당첨!!';
          ribTop = '#fb7185'; ribBot = '#ec4899'; ribStroke = '#831843'; panelBorder = '#f472b6';
        }

        const cards = [];
        let mainBig = `+${r.money}원`;
        let mainSub = r.title;
        let mainTag = '💰 반짝 코인!';
        if (r.id === 'gold_bar') {
          mainBig = `+${r.money}원`;
          mainSub = '반짝 황금괴!';
          mainTag = '👑 전설의 황금!';
        } else if (r.arrows > 0) {
          mainBig = `화살 +${r.arrows}`;
          mainSub = r.money > 0 ? `+${r.money}원 보너스` : '반짝 화살!';
          mainTag = '🏹 모험 준비!';
        } else if (r.medkits > 0) {
          mainBig = `구급 +${r.medkits}`;
          mainSub = r.money > 0 ? `+${r.money}원 보너스` : '응급 구급상자!';
          mainTag = '🧰 든든해요!';
        } else if (r.fullHeal) {
          mainBig = '체력 MAX!';
          mainSub = r.money > 0 ? `+${r.money}원 보너스` : '신비의 복숭아!';
          mainTag = '💖 100% 회복!';
        }
        cards.push({
          emoji: r.emoji,
          big: mainBig,
          sub: mainSub,
          tag: mainTag,
          bg: r.id === 'gold_bar' ? '#fefce8' : '#fff7ed',
          border: r.id === 'gold_bar' ? '#f59e0b' : '#fb923c',
          titleCol: '#b45309',
          tagBg: '#fef3c7',
          tagCol: '#92400e'
        });

        if (cb) {
          const ingEmojis = (cb.ingredients || []).map((i) => i.emoji).join(' ');
          const ingNames = (cb.ingredients || []).map((i) => i.name).join(' · ');
          if (cb.newRecipe) {
            cards.push({
              emoji: cb.newRecipe.emoji,
              big: '새 요리!',
              sub: cb.newRecipe.name,
              tag: `재료 ${ingEmojis}`,
              bg: '#fff1f2',
              border: '#f472b6',
              titleCol: '#be185d',
              tagBg: '#fce7f3',
              tagCol: '#9d174d'
            });
          } else if (cb.ingredients && cb.ingredients.length > 0) {
            cards.push({
              emoji: ingEmojis,
              smallEmoji: cb.ingredients.length > 1,
              big: `재료 ×${cb.ingredients.length}`,
              sub: ingNames,
              tag: '🍳 주방 요리!',
              bg: '#fff1f2',
              border: '#fb7185',
              titleCol: '#be185d',
              tagBg: '#ffe4e6',
              tagCol: '#9f1239'
            });
          }
        }

        if (cr) {
          const gem = G.Data.WORLD_GEMS.find((g) => g.id === cr.gemId);
          cards.push({
            emoji: cr.emoji,
            big: '공방 레시피!',
            sub: cr.name,
            tag: gem ? `${gem.emoji} 무료 제작!` : '🔨 상점 공방',
            bg: '#f0f9ff',
            border: '#38bdf8',
            titleCol: '#0369a1',
            tagBg: '#e0f2fe',
            tagCol: '#075985'
          });
        }

        ctx.save();
        ctx.translate(640, 344);
        ctx.scale(popScale, popScale);

        const panelW = cards.length >= 3 ? 740 : 640;
        ctx.fillStyle = 'rgba(255, 253, 246, 0.98)';
        ctx.strokeStyle = panelBorder;
        ctx.lineWidth = 6.5;
        G.Art.drawRoundedRect(ctx, -panelW / 2, -176, panelW, 386, 36);
        ctx.fill();
        ctx.stroke();

        const ribGrad = ctx.createLinearGradient(0, -214, 0, -150);
        ribGrad.addColorStop(0, ribTop);
        ribGrad.addColorStop(1, ribBot);
        ctx.fillStyle = ribGrad;
        ctx.strokeStyle = ribStroke;
        ctx.lineWidth = 4.5;
        G.Art.drawRoundedRect(ctx, -205, -214, 410, 64, 32);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = r.id === 'gold_bar' ? '#78350f' : '#ffffff';
        ctx.font = '900 31px "Malgun Gothic", sans-serif';
        ctx.fillText(gradeText, 0, -171);

        const gap = 18;
        const cardW = cards.length === 1 ? 350 : cards.length === 2 ? 276 : 218;
        const totalW = cards.length * cardW + (cards.length - 1) * gap;
        const startX = -totalW / 2;

        cards.forEach((card, idx) => {
          const cx = startX + idx * (cardW + gap);
          const midX = cx + cardW / 2;
          const bob = Math.sin(t * 5 + idx * 1.4) * 5;

          ctx.fillStyle = card.bg;
          ctx.strokeStyle = card.border;
          ctx.lineWidth = 4;
          G.Art.drawRoundedRect(ctx, cx, -126, cardW, 226, 24);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.beginPath();
          ctx.arc(midX, -60 + bob, 44, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = `${card.smallEmoji ? 44 : 62}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(card.emoji, midX, -58 + bob);
          ctx.textBaseline = 'alphabetic';

          ctx.fillStyle = card.titleCol;
          ctx.font = '900 24px "Malgun Gothic", sans-serif';
          ctx.fillText(card.big, midX, 24);

          ctx.fillStyle = '#334155';
          ctx.font = '800 14.5px "Malgun Gothic", sans-serif';
          const subTxt = card.sub.length > 13 ? `${card.sub.slice(0, 12)}…` : card.sub;
          ctx.fillText(subTxt, midX, 49);

          ctx.fillStyle = card.tagBg;
          G.Art.drawRoundedRect(ctx, cx + 14, 62, cardW - 28, 28, 14);
          ctx.fill();
          ctx.fillStyle = card.tagCol;
          ctx.font = '900 13px "Malgun Gothic", sans-serif';
          ctx.fillText(card.tag, midX, 81);
        });

        // Two extra-chunky, unmistakable bottom action buttons!
        ctx.fillStyle = '#fb7185';
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, -290, 122, 276, 62, 31);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 22px "Malgun Gothic", sans-serif';
        ctx.fillText('🗺️ 다음 모험 출발!', -152, 161);

        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 4;
        G.Art.drawRoundedRect(ctx, 14, 122, 276, 62, 31);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText('🏡 마을로 돌아가기', 152, 161);
        ctx.restore();
      }

      // Draw burst sparks!
      for (const sp of this.sparks) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life));
        G.Art.drawStar(ctx, sp.x, sp.y, 4, sp.size, sp.size * 0.42, sp.color);
        ctx.restore();
      }

      // Draw celebration confetti!
      for (const cf of this.confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, cf.life));
        ctx.translate(cf.x, cf.y);
        ctx.rotate(cf.rot);
        if (cf.kind === 'star') {
          G.Art.drawStar(ctx, 0, 0, 5, cf.size, cf.size * 0.45, cf.color);
        } else {
          ctx.fillStyle = cf.color;
          ctx.fillRect(-cf.size / 2, -cf.size / 2, cf.size, cf.size * 0.65);
        }
        ctx.restore();
      }

      // Bright celebratory pop flash!
      if (this.flashAlpha > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 253, 240, ${this.flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  };

  G.Scenes = G.Scenes || {};
  G.Scenes.cave = CaveScene;
  G.Scenes.ride = RideScene;
  G.Scenes.ski = RideScene;
  G.Scenes.gacha = GachaScene;
})(window.DalsuGame);
