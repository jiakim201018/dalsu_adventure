window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const OUTLINE = '#334155';

  /* =====================================================================
   * 1. WALLPAPERS (8 Themes incl. Aurora Dream & Sakura Conservatory!)
   * ===================================================================== */
  function drawWallpaper(ctx, id, x0, y0, w, wallH, time) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, wallH);
    ctx.clip();

    if (id === 'pink_ribbon') {
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(x0, y0, w, wallH);
      ctx.fillStyle = '#ffe4e6';
      for (let x = x0; x < x0 + w; x += 64) ctx.fillRect(x, y0, 32, wallH);
      for (let x = x0 + 48; x < x0 + w; x += 140) {
        for (let y = y0 + 52; y < y0 + wallH - 22; y += 92) {
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.ellipse(x - 9, y, 9, 5.5, -0.2, 0, Math.PI * 2);
          ctx.ellipse(x + 9, y, 9, 5.5, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fb7185';
          ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (id === 'sky_cloud') {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + wallH);
      g.addColorStop(0, '#7dd3fc');
      g.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      [[140, 76, 0.9], [430, 62, 0.85], [780, 90, 1.0], [1040, 68, 0.9]].forEach(([cx, cy, s]) => {
        const dx = x0 + cx + Math.sin(time * 0.6 + cx) * 10;
        const dy = y0 + cy;
        ctx.beginPath();
        ctx.arc(dx, dy, 24 * s, 0, Math.PI * 2);
        ctx.arc(dx + 24 * s, dy - 8 * s, 30 * s, 0, Math.PI * 2);
        ctx.arc(dx + 50 * s, dy, 22 * s, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'mint_garden') {
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(x0, y0, w, wallH);
      ctx.fillStyle = '#d1fae5';
      for (let x = x0; x < x0 + w; x += 78) ctx.fillRect(x, y0, 36, wallH);
      for (let x = x0 + 54; x < x0 + w; x += 128) {
        for (let y = y0 + 54; y < y0 + wallH - 25; y += 84) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#f9a8d4' : '#fde047';
          for (let k = 0; k < 5; k++) {
            const a = (k * Math.PI * 2) / 5;
            ctx.beginPath(); ctx.arc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (id === 'star_galaxy') {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + wallH);
      g.addColorStop(0, '#1e1b4b');
      g.addColorStop(0.55, '#312e81');
      g.addColorStop(1, '#581c87');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      for (let i = 0; i < 32; i++) {
        const sx = x0 + ((i * 197 + 40) % Math.max(10, w));
        const sy = y0 + ((i * 71 + 22) % Math.max(10, wallH - 28));
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(time * 3.5 + i);
        G.Art.drawStar(ctx, sx, sy, 4, i % 3 === 0 ? 8 : 4.5, 2.2, i % 2 === 0 ? '#fef08a' : '#bae6fd');
      }
      ctx.globalAlpha = 1;
    } else if (id === 'royal_gold') {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + wallH);
      g.addColorStop(0, '#fce7f3');
      g.addColorStop(1, '#fef3c7');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      for (let x = x0 + 18; x < x0 + w; x += 148) {
        ctx.beginPath();
        ctx.arc(x + 64, y0 + 76, 48, Math.PI, 0);
        ctx.lineTo(x + 112, y0 + wallH - 14);
        ctx.lineTo(x + 16, y0 + wallH - 14);
        ctx.closePath();
        ctx.stroke();
        G.Art.drawStar(ctx, x + 64, y0 + 60, 5, 9, 4, '#facc15', '#b45309');
      }
    } else if (id === 'aurora_dream') {
      const g = ctx.createLinearGradient(0, y0, w, y0 + wallH);
      g.addColorStop(0, '#0f172a');
      g.addColorStop(0.5, '#312e81');
      g.addColorStop(1, '#4c1d95');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      // Glowing pastel aurora ribbons!
      const cols = ['rgba(52,211,153,0.34)', 'rgba(56,189,248,0.30)', 'rgba(244,114,182,0.30)'];
      cols.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + 60 + i * 28);
        for (let sx = x0; sx <= x0 + w; sx += 90) {
          const wy = y0 + 55 + i * 26 + Math.sin(sx * 0.012 + time * 1.4 + i) * 20;
          ctx.lineTo(sx, wy);
        }
        ctx.lineTo(x0 + w, y0 + wallH);
        ctx.lineTo(x0, y0 + wallH);
        ctx.closePath();
        ctx.fill();
      });
      for (let i = 0; i < 22; i++) {
        const sx = x0 + ((i * 151 + 25) % Math.max(10, w));
        const sy = y0 + ((i * 43 + 16) % Math.max(10, wallH - 30));
        G.Art.drawStar(ctx, sx, sy, 4, 5, 2, '#fef08a');
      }
    } else if (id === 'sakura_palace') {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + wallH);
      g.addColorStop(0, '#fbcfe8');
      g.addColorStop(0.55, '#fdf2f8');
      g.addColorStop(1, '#fff7ed');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      // Conservatory glass arches
      ctx.strokeStyle = 'rgba(244,114,182,0.45)';
      ctx.lineWidth = 3;
      for (let x = x0; x < x0 + w; x += 140) {
        ctx.beginPath();
        ctx.arc(x + 70, y0 + 70, 62, Math.PI, 0);
        ctx.lineTo(x + 132, y0 + wallH);
        ctx.lineTo(x + 8, y0 + wallH);
        ctx.closePath();
        ctx.stroke();
      }
      // Floating sakura blossoms
      for (let i = 0; i < 18; i++) {
        const px = x0 + ((i * 113 + time * 16) % Math.max(10, w));
        const py = y0 + ((i * 47 + Math.sin(time * 2 + i) * 14 + 90) % Math.max(10, wallH - 20));
        ctx.fillStyle = i % 2 === 0 ? '#f9a8d4' : '#fda4af';
        ctx.beginPath(); ctx.ellipse(px, py, 7, 4, time + i, 0, Math.PI * 2); ctx.fill();
      }
    } else if (id === 'legend_palace_wall') {
      // Shimmering Legend Rainbow-Diamond Royal Palace Wallpaper!
      const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + wallH);
      g.addColorStop(0, '#312e81');
      g.addColorStop(0.35, '#7c3aed');
      g.addColorStop(0.7, '#ec4899');
      g.addColorStop(1, '#f59e0b');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, wallH);
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 2.4;
      for (let x = x0 + 24; x < x0 + w; x += 130) {
        ctx.beginPath();
        ctx.moveTo(x + 48, y0 + 18); ctx.lineTo(x + 92, y0 + 78); ctx.lineTo(x + 48, y0 + 138); ctx.lineTo(x + 4, y0 + 78); ctx.closePath();
        ctx.stroke();
        G.Art.drawStar(ctx, x + 48, y0 + 78, 5, 10, 4.5, '#fef08a', '#f59e0b');
      }
    } else {
      // Warm cozy cream stripe wallpaper
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(x0, y0, w, wallH);
      ctx.fillStyle = '#fef3c7';
      for (let x = x0; x < x0 + w; x += 86) ctx.fillRect(x, y0, 40, wallH);
    }

    // Cozy lower wainscoting trim + wooden baseboard!
    ctx.fillStyle = 'rgba(255, 253, 247, 0.72)';
    ctx.fillRect(x0, y0 + wallH - 42, w, 42);
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.25)';
    ctx.lineWidth = 2;
    for (let x = x0 + 24; x < x0 + w; x += 68) {
      ctx.strokeRect(x, y0 + wallH - 36, 52, 24);
    }
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.fillRect(x0, y0 + wallH - 12, w, 12);
    ctx.beginPath();
    ctx.moveTo(x0, y0 + wallH - 42); ctx.lineTo(x0 + w, y0 + wallH - 42);
    ctx.moveTo(x0, y0 + wallH - 12); ctx.lineTo(x0 + w, y0 + wallH - 12);
    ctx.stroke();
    ctx.restore();
  }

  /* =====================================================================
   * 2. FLOORS & PLUSH 2D CENTER RUGS (7 Styles!)
   * ===================================================================== */
  function drawFloor(ctx, id, x0, y0, w, floorH, time) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, w, floorH);
    ctx.clip();

    if (id === 'pastel_tile') {
      const sz = 48;
      for (let y = y0; y < y0 + floorH; y += sz) {
        for (let x = x0; x < x0 + w; x += sz) {
          const even = ((Math.floor((x - x0) / sz) + Math.floor((y - y0) / sz)) % 2) === 0;
          ctx.fillStyle = even ? '#d1fae5' : '#fef9c3';
          ctx.fillRect(x, y, sz, sz);
        }
      }
    } else if (id === 'star_marble') {
      const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + floorH);
      g.addColorStop(0, '#e0e7ff');
      g.addColorStop(0.5, '#f5f3ff');
      g.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, floorH);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.32)';
      ctx.lineWidth = 2;
      for (let x = x0; x < x0 + w; x += 88) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + floorH); ctx.stroke(); }
      for (let y = y0; y < y0 + floorH; y += 52) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke(); }
      [0.18, 0.48, 0.80].forEach((f, i) => G.Art.drawStar(ctx, x0 + w * f, y0 + floorH * (0.3 + i * 0.2), 4, 8, 3, '#fde047'));
    } else if (id === 'flower_lawn') {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + floorH);
      g.addColorStop(0, '#86efac');
      g.addColorStop(1, '#4ade80');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, floorH);
      // Warm stepping stones in center!
      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2.2;
      [[0.22, 0.56], [0.36, 0.52], [0.5, 0.54], [0.64, 0.52], [0.78, 0.56]].forEach(([fx, fy]) => {
        ctx.beginPath(); ctx.ellipse(x0 + w * fx, y0 + floorH * fy, 34, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Cute daisies around the edges!
      for (let i = 0; i < 16; i++) {
        const fx = x0 + 48 + ((i * 173) % Math.max(20, w - 96));
        const fy = y0 + 28 + ((i * 89) % Math.max(20, floorH - 56));
        ctx.fillStyle = i % 3 === 0 ? '#fb7185' : i % 3 === 1 ? '#ffffff' : '#fef08a';
        ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Warm honey-oak floorboards (base for wood, pink_carpet, cloud_rug, rainbow_velvet)
      const g = ctx.createLinearGradient(0, y0, 0, y0 + floorH);
      g.addColorStop(0, '#fde68a');
      g.addColorStop(1, '#fcd34d');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0, w, floorH);
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.34)';
      ctx.lineWidth = 2;
      for (let y = y0 + 34; y < y0 + floorH; y += 34) {
        ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); ctx.stroke();
      }
      for (let row = 0; row < 12; row++) {
        const py = y0 + row * 34;
        const off = (row % 2) * 75;
        for (let x = x0 + off + 90; x < x0 + w; x += 150) {
          ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py + 34); ctx.stroke();
        }
      }
    }

    // Soft ambient shadow along the back wall baseboard for cozy 2D depth!
    const wallShadow = ctx.createLinearGradient(0, y0, 0, y0 + 28);
    wallShadow.addColorStop(0, 'rgba(30, 41, 59, 0.22)');
    wallShadow.addColorStop(1, 'rgba(30, 41, 59, 0)');
    ctx.fillStyle = wallShadow;
    ctx.fillRect(x0, y0, w, 28);

    // Center 2D Cozy Rugs!
    const cx = x0 + w * 0.5;
    const cy = y0 + floorH * 0.54;
    if (id === 'pink_carpet') {
      ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.26, floorH * 0.30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.23, floorH * 0.26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      G.Art.drawHeart(ctx, cx, cy + 4, Math.min(34, floorH * 0.16), '#f472b6');
    } else if (id === 'cloud_rug') {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.25, floorH * 0.27, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - w * 0.18, cy + 6, w * 0.09, floorH * 0.18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + w * 0.18, cy + 6, w * 0.09, floorH * 0.18, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    } else if (id === 'rainbow_velvet') {
      const cols = ['#fda4af', '#fdba74', '#fde047', '#86efac', '#93c5fd', '#d8b4fe'];
      cols.forEach((c, i) => {
        const sc = 1 - i * 0.12;
        ctx.fillStyle = c; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.28 * sc, floorH * 0.32 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (id === 'wood' || id === 'pastel_tile') {
      // Even default wood/tile gets a warm cozy cream oval mat in center so the room NEVER feels bare!
      ctx.fillStyle = 'rgba(255, 251, 235, 0.82)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.23, floorH * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.20, floorH * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }

  /* =====================================================================
   * 3. WINDOWS (7 Styles incl. Aquarium Panorama & Aurora Observatory!)
   * ===================================================================== */
  function drawWindow(ctx, id, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;

    if (id === 'heart_win') {
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(0, 56);
      ctx.bezierCurveTo(-92, 4, -76, -72, 0, -28);
      ctx.bezierCurveTo(76, -72, 92, 4, 0, 56);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-22, -18, 12, 0, Math.PI * 2); ctx.arc(-6, -24, 14, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'rainbow_win') {
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(0, -8, 68, Math.PI, 0); ctx.lineTo(68, 56); ctx.lineTo(-68, 56); ctx.closePath();
      ctx.fill();
      ctx.save(); ctx.clip();
      ['#fb7185', '#fb923c', '#fde047', '#4ade80', '#38bdf8'].forEach((c, i) => {
        ctx.strokeStyle = c; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.arc(0, 56, 60 - i * 8, Math.PI, 0); ctx.stroke();
      });
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, -8, 68, Math.PI, 0); ctx.lineTo(68, 56); ctx.lineTo(-68, 56); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
    } else if (id === 'moon_lamp') {
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 7; ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-7, -5, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(5, -10, 21, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 24, -18, 4, 8, 3.2, '#fde047');
      G.Art.drawStar(ctx, 16, 22, 4, 5, 2.2, '#bae6fd');
    } else if (id === 'chandelier') {
      ctx.fillStyle = '#e0f2fe';
      G.Art.drawRoundedRect(ctx, -76, -54, 152, 108, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.moveTo(-82, -56); ctx.lineTo(-36, -56); ctx.quadraticCurveTo(-50, 8, -82, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(82, -56); ctx.lineTo(36, -56); ctx.quadraticCurveTo(50, 8, 82, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-42, -52); ctx.quadraticCurveTo(0, -34, 42, -52); ctx.stroke();
      [-40, 0, 40].forEach((cx, idx) => {
        ctx.fillStyle = `rgba(254,240,138,${0.7 + 0.3 * Math.sin(time * 6 + idx)})`;
        ctx.beginPath(); ctx.arc(cx, -44, 10, 0, Math.PI * 2); ctx.fill();
        G.Art.drawStar(ctx, cx, -44, 4, 7, 3, '#ffffff', '#f59e0b');
      });
    } else if (id === 'aquarium_win') {
      const ag = ctx.createLinearGradient(0, -56, 0, 56);
      ag.addColorStop(0, '#0284c7'); ag.addColorStop(1, '#0ea5e9');
      ctx.fillStyle = ag;
      G.Art.drawRoundedRect(ctx, -88, -54, 176, 108, 16); ctx.fill();
      ctx.save(); ctx.clip();
      // Swimming tropical fish!
      const fx1 = ((time * 36) % 210) - 105;
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(fx1, -14, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx1 - 12, -14); ctx.lineTo(fx1 - 22, -22); ctx.lineTo(fx1 - 22, -6); ctx.closePath(); ctx.fill();
      const fx2 = 105 - ((time * 28 + 60) % 210);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.ellipse(fx2, 18, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(fx2 + 10, 18); ctx.lineTo(fx2 + 18, 11); ctx.lineTo(fx2 + 18, 25); ctx.closePath(); ctx.fill();
      // Rising bubbles
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      [-45, 10, 52].forEach((bx, i) => {
        const by = 48 - ((time * 28 + i * 33) % 96);
        ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 7;
      G.Art.drawRoundedRect(ctx, -88, -54, 176, 108, 16); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.stroke();
    } else if (id === 'aurora_dome_win') {
      const dg = ctx.createLinearGradient(0, -64, 0, 56);
      dg.addColorStop(0, '#1e1b4b'); dg.addColorStop(0.5, '#4338ca'); dg.addColorStop(1, '#7c3aed');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(0, 6, 84, Math.PI, 0); ctx.lineTo(84, 54); ctx.lineTo(-84, 54); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = 'rgba(52,211,153,0.42)';
      ctx.beginPath(); ctx.ellipse(-12 + Math.sin(time) * 14, -18, 72, 22, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244,114,182,0.35)';
      ctx.beginPath(); ctx.ellipse(22, 6, 62, 18, 0.2, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, -38, -28, 4, 8, 3, '#fef08a');
      G.Art.drawStar(ctx, 32, -34, 4, 7, 2.5, '#ffffff');
      G.Art.drawStar(ctx, 4, -8, 4, 6, 2.2, '#bae6fd');
      ctx.restore();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 6, 84, Math.PI, 0); ctx.lineTo(84, 54); ctx.lineTo(-84, 54); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8; ctx.stroke();
    } else {
      ctx.fillStyle = '#bae6fd';
      G.Art.drawRoundedRect(ctx, -68, -50, 136, 100, 10); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-20, -14, 14, 0, Math.PI * 2); ctx.arc(0, -20, 17, 0, Math.PI * 2); ctx.arc(20, -12, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 7;
      G.Art.drawRoundedRect(ctx, -68, -50, 136, 100, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 50); ctx.moveTo(-68, 0); ctx.lineTo(68, 0); ctx.stroke();
    }
    ctx.restore();
  }

  /* =====================================================================
   * 4. BEDS (7 Styles incl. Swan Carriage Bed & Castle Bunk Bed!)
   * ===================================================================== */
  function drawBed(ctx, id, x, y, time, scale = 0.88) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.lineJoin = 'round';

    // Soft 2D floor drop shadow
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 24, 118, 22, 0, 0, Math.PI * 2); ctx.fill();

    if (id === 'berry_bed') {
      ctx.fillStyle = '#f9a8d4'; G.Art.drawRoundedRect(ctx, -118, -86, 26, 98, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbeb'; G.Art.drawRoundedRect(ctx, -98, -32, 206, 46, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; G.Art.drawRoundedRect(ctx, -25, -34, 134, 48, 12); ctx.fill(); ctx.stroke();
      [-105, 25, 72].forEach((sx, i) => {
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(sx, i === 0 ? -92 : -10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#22c55e'; ctx.fillRect(sx - 5, (i === 0 ? -92 : -10) - 11, 10, 4);
      });
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -92, -48, 58, 24, 10); ctx.fill(); ctx.stroke();
    } else if (id === 'cloud_bed') {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      [-86, -42, 6, 54, 96].forEach((cx, i) => { ctx.arc(cx, -12 - (i % 2) * 8, 34, 0, Math.PI * 2); });
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7dd3fc'; G.Art.drawRoundedRect(ctx, -34, -36, 138, 44, 18); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 36, -14, 5, 11, 5, '#fef08a');
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -94, -46, 56, 24, 12); ctx.fill(); ctx.stroke();
    } else if (id === 'cat_sofa_bed') {
      ctx.fillStyle = '#fde047'; G.Art.drawRoundedRect(ctx, -116, -86, 30, 98, 10); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-114, -84); ctx.lineTo(-120, -112); ctx.lineTo(-98, -86);
      ctx.moveTo(-98, -86); ctx.lineTo(-86, -112); ctx.lineTo(-86, -84);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbeb'; G.Art.drawRoundedRect(ctx, -92, -32, 200, 46, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c'; G.Art.drawRoundedRect(ctx, -20, -34, 128, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -86, -48, 56, 24, 10); ctx.fill(); ctx.stroke();
    } else if (id === 'princess_bed') {
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.moveTo(-112, -155); ctx.lineTo(106, -155); ctx.lineTo(118, -28); ctx.lineTo(90, -28);
      ctx.quadraticCurveTo(80, -112, 0, -124); ctx.quadraticCurveTo(-80, -112, -94, -28); ctx.lineTo(-118, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-24, -155); ctx.lineTo(-30, -180); ctx.lineTo(-10, -166);
      ctx.lineTo(0, -186); ctx.lineTo(10, -166); ctx.lineTo(30, -180); ctx.lineTo(24, -155);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -104, -32, 212, 46, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6'; G.Art.drawRoundedRect(ctx, -28, -34, 136, 48, 12); ctx.fill(); ctx.stroke();
      G.Art.drawHeart(ctx, 42, -10, 12, '#fef08a');
      ctx.fillStyle = '#fce7f3'; G.Art.drawRoundedRect(ctx, -96, -48, 60, 24, 10); ctx.fill(); ctx.stroke();
    } else if (id === 'swan_carriage_bed') {
      // Elegant White Swan Carriage Bed with Golden Wheels!
      ctx.fillStyle = '#ffffff';
      // Graceful curved swan neck on left headboard
      ctx.beginPath();
      ctx.moveTo(-98, -20); ctx.bezierCurveTo(-136, -64, -128, -138, -88, -128);
      ctx.bezierCurveTo(-68, -124, -76, -98, -94, -102); ctx.bezierCurveTo(-108, -96, -94, -52, -74, -20);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden beak & tiny crown on swan!
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(-76, -122); ctx.lineTo(-62, -116); ctx.lineTo(-78, -110); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Swan wing body frame
      ctx.fillStyle = '#fdf2f8'; G.Art.drawRoundedRect(ctx, -98, -34, 206, 48, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c084fc'; G.Art.drawRoundedRect(ctx, -26, -36, 134, 48, 16); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 42, -12, 5, 11, 5, '#fef08a');
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -92, -48, 56, 22, 10); ctx.fill(); ctx.stroke();
      // Golden carriage wheels!
      [-70, 74].forEach((wx) => {
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(wx, 18, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.restore();
      return;
    } else if (id === 'castle_bunk_bed') {
      // Storybook 2-Story Castle Loft Bed with Tower & Pink Slide!
      ctx.fillStyle = '#fde68a'; G.Art.drawRoundedRect(ctx, -112, -148, 224, 162, 14); ctx.fill(); ctx.stroke();
      // Castle battlements & twin pink roof cones!
      [-94, 94].forEach((tx) => {
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.moveTo(tx - 24, -148); ctx.lineTo(tx, -190); ctx.lineTo(tx + 24, -148); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      // Cozy lower secret fort arch
      ctx.fillStyle = '#ede9fe';
      ctx.beginPath(); ctx.arc(0, -20, 48, Math.PI, 0); ctx.lineTo(48, 14); ctx.lineTo(-48, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Upper loft mattress & rainbow quilt!
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -96, -124, 192, 34, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; G.Art.drawRoundedRect(ctx, -22, -126, 118, 36, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -90, -138, 52, 20, 8); ctx.fill(); ctx.stroke();
      // Cute pink mini slide on the right!
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(96, -90); ctx.lineTo(146, 16); ctx.lineTo(126, 22); ctx.lineTo(84, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (id === 'legend_star_bed') {
      // Rainbow Canopy Legend Throne Bed!
      const bg = ctx.createLinearGradient(-120, -145, 120, 15);
      bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.5, '#f472b6'); bg.addColorStop(1, '#38bdf8');
      ctx.fillStyle = bg;
      G.Art.drawRoundedRect(ctx, -120, -112, 240, 124, 18); ctx.fill(); ctx.stroke();
      // Golden canopy columns & arched rainbow roof!
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-116, -158, 14, 170); ctx.strokeRect(-116, -158, 14, 170);
      ctx.fillRect(102, -158, 14, 170); ctx.strokeRect(102, -158, 14, 170);
      ctx.fillStyle = '#fdf2f8';
      ctx.beginPath(); ctx.arc(0, -146, 118, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Cloud pillow & sparkling quilt!
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -96, -42, 198, 52, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c084fc'; G.Art.drawRoundedRect(ctx, -20, -44, 122, 54, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -88, -58, 56, 24, 10); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 0, -172 + Math.sin(time * 5) * 4, 5, 16, 7, '#fde047', '#b45309');
      G.Art.drawStar(ctx, 44, -18, 5, 11, 5, '#fef08a');
    } else {
      ctx.fillStyle = '#d97706'; G.Art.drawRoundedRect(ctx, -114, -76, 22, 88, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -94, -30, 198, 42, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#93c5fd'; G.Art.drawRoundedRect(ctx, -22, -32, 126, 44, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7'; G.Art.drawRoundedRect(ctx, -88, -44, 54, 22, 10); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-100, 12, 14, 14);
    ctx.fillRect(86, 12, 14, 14);
    ctx.restore();
  }

  /* =====================================================================
   * 5. FURNITURE (9 Styles incl. Fireplace, Dessert Bar, Grand Piano, Spa!)
   * ===================================================================== */
  function drawFurniture(ctx, id, x, y, time, scale = 0.96) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.lineJoin = 'round';

    // Warm floor shadow
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 16, 68, 18, 0, 0, Math.PI * 2); ctx.fill();

    if (!id || id === 'none') {
      // Cozy Default Starter Cocoa Table + 2 Floor Cushions so the center NEVER looks bare!
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(-74, 4, 24, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.ellipse(74, 4, 24, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-44, -22, 88, 12); ctx.strokeRect(-44, -22, 88, 12);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-34, -10, 9, 24); ctx.strokeRect(-34, -10, 9, 24);
      ctx.fillRect(25, -10, 9, 24); ctx.strokeRect(25, -10, 9, 24);
      // Warm cocoa mug + flower vase on table!
      ctx.fillStyle = '#fb7185'; G.Art.drawRoundedRect(ctx, -20, -38, 16, 16, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, 10, -40, 14, 18, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(17, -45, 6, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'berry_table') {
      ctx.fillStyle = '#fbcfe8'; ctx.fillRect(-56, -42, 112, 14); ctx.strokeRect(-56, -42, 112, 14);
      ctx.fillStyle = '#f472b6'; ctx.fillRect(-42, -28, 10, 42); ctx.strokeRect(-42, -28, 10, 42);
      ctx.fillRect(32, -28, 10, 42); ctx.strokeRect(32, -28, 10, 42);
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -26, -72, 36, 30, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.fillRect(-26, -60, 36, 7);
      ctx.beginPath(); ctx.arc(-8, -76, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c'; G.Art.drawRoundedRect(ctx, 20, -64, 16, 22, 4); ctx.fill(); ctx.stroke();
    } else if (id === 'pink_vanity') {
      ctx.fillStyle = '#fce7f3'; G.Art.drawRoundedRect(ctx, -56, -50, 112, 24, 8); ctx.fill(); ctx.stroke();
      ctx.fillRect(-46, -26, 12, 40); ctx.strokeRect(-46, -26, 12, 40);
      ctx.fillRect(34, -26, 12, 40); ctx.strokeRect(34, -26, 12, 40);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -52); ctx.bezierCurveTo(-50, -82, -40, -132, 0, -102); ctx.bezierCurveTo(40, -132, 50, -82, 0, -52); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5; ctx.stroke();
      G.Art.drawStar(ctx, -12, -92, 4, 7, 3, '#ffffff');
    } else if (id === 'mini_bookshelf') {
      ctx.fillStyle = '#fcd34d'; G.Art.drawRoundedRect(ctx, -54, -126, 108, 140, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-44, -116, 88, 36); ctx.strokeRect(-44, -116, 88, 36);
      ctx.fillRect(-44, -72, 88, 36); ctx.strokeRect(-44, -72, 88, 36);
      ctx.fillRect(-44, -28, 88, 32); ctx.strokeRect(-44, -28, 88, 32);
      const bCols = ['#fb7185', '#38bdf8', '#34d399', '#a78bfa', '#f59e0b'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = bCols[i]; ctx.fillRect(-38 + i * 16, -112, 13, 30); ctx.strokeRect(-38 + i * 16, -112, 13, 30);
        ctx.fillStyle = bCols[(i + 2) % 5]; ctx.fillRect(-38 + i * 16, -68, 13, 30); ctx.strokeRect(-38 + i * 16, -68, 13, 30);
      }
    } else if (id === 'cozy_beanbag') {
      // Giant Plush Teddy-Ear Cushion Sofa!
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(-44, -66, 16, 0, Math.PI * 2); ctx.arc(44, -66, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.ellipse(0, -24, 62, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.ellipse(0, -18, 42, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; G.Art.drawHeart(ctx, 0, -24, 11, '#fb7185');
    } else if (id === 'aroma_table') {
      // Cozy Scented Candle & Tea Round Table!
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath(); ctx.ellipse(0, -34, 58, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-10, -16, 20, 32); ctx.strokeRect(-10, -16, 20, 32);
      ctx.beginPath(); ctx.ellipse(0, 14, 28, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing lavender aroma candle!
      ctx.fillStyle = '#c4b5fd'; G.Art.drawRoundedRect(ctx, -16, -64, 22, 28, 6); ctx.fill(); ctx.stroke();
      const fl = 10 + Math.sin(time * 12) * 2.5;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.ellipse(-5, -70 - fl * 0.25, 5, fl * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      // Cute pastel teapot
      ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(22, -46, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'game_tv') {
      ctx.fillStyle = '#e2e8f0'; G.Art.drawRoundedRect(ctx, -64, -38, 128, 52, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155'; G.Art.drawRoundedRect(ctx, -58, -122, 116, 84, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; G.Art.drawRoundedRect(ctx, -48, -112, 96, 64, 6); ctx.fill();
      ctx.fillStyle = '#4ade80'; ctx.fillRect(-48, -64, 96, 16);
      const miniX = -22 + Math.sin(time * 3.5) * 26;
      const miniY = -70 - Math.abs(Math.sin(time * 7)) * 16;
      ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(miniX, miniY, 9, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 26, -92, 4, 7, 3, '#fde047');
      ctx.fillStyle = '#1e293b'; G.Art.drawRoundedRect(ctx, -20, -22, 40, 18, 8); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(10, -13, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-10, -13, 3, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'cozy_fireplace') {
      // Warm Pastel-Pink Brick Fireplace with Flickering Cozy Flame!
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -66, -118, 132, 132, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; G.Art.drawRoundedRect(ctx, -76, -130, 152, 18, 8); ctx.fill(); ctx.stroke();
      // Hearth arch
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(0, -48, 38, Math.PI, 0); ctx.lineTo(38, 14); ctx.lineTo(-38, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Logs & flickering flame!
      ctx.fillStyle = '#78350f'; ctx.fillRect(-24, 2, 48, 10);
      const fh = 38 + Math.sin(time * 11) * 6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(-22, 6); ctx.quadraticCurveTo(0, -fh, 22, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(-12, 6); ctx.quadraticCurveTo(0, -fh * 0.65, 12, 6); ctx.closePath(); ctx.fill();
      // Cozy candles & tiny heart frame on mantel
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-52, -148, 10, 18); ctx.strokeRect(-52, -148, 10, 18);
      ctx.fillRect(42, -148, 10, 18); ctx.strokeRect(42, -148, 10, 18);
      G.Art.drawHeart(ctx, 0, -142, 10, '#fb7185');
    } else if (id === 'dessert_bar') {
      // Sweet Macaron & Cupcake Café Bar!
      ctx.fillStyle = '#fff1f2'; G.Art.drawRoundedRect(ctx, -72, -52, 144, 66, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f9a8d4'; G.Art.drawRoundedRect(ctx, -78, -62, 156, 16, 8); ctx.fill(); ctx.stroke();
      // Glass pastry showcase dome on top!
      ctx.fillStyle = 'rgba(224,242,254,0.72)'; G.Art.drawRoundedRect(ctx, -60, -112, 84, 50, 12); ctx.fill(); ctx.stroke();
      // Colorful macarons & cupcakes!
      [[-42, -74, '#fb7185'], [-20, -74, '#fde047'], [2, -74, '#34d399'], [-32, -94, '#c084fc'], [-8, -94, '#38bdf8']].forEach(([mx, my, c]) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(mx, my, 9, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Pastel pink espresso machine on right!
      ctx.fillStyle = '#fb7185'; G.Art.drawRoundedRect(ctx, 32, -104, 34, 42, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(42, -78, 14, 14);
    } else if (id === 'grand_piano') {
      // Ivory & Gold Grand Piano with Floating Music Notes!
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.moveTo(-66, -32); ctx.lineTo(-66, -92); ctx.quadraticCurveTo(0, -124, 68, -74);
      ctx.lineTo(68, -32); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Open lid golden prop!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(-62, -92); ctx.lineTo(42, -134); ctx.lineTo(64, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Piano legs
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-56, -32, 10, 44); ctx.strokeRect(-56, -32, 10, 44);
      ctx.fillRect(46, -32, 10, 44); ctx.strokeRect(46, -32, 10, 44);
      // Keyboard!
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-52, -46, 104, 16); ctx.strokeRect(-52, -46, 104, 16);
      ctx.fillStyle = '#1e293b';
      for (let kx = -44; kx <= 38; kx += 13) ctx.fillRect(kx, -46, 7, 10);
      // Floating musical notes!
      ctx.fillStyle = '#ec4899'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('♪', -18, -128 - ((time * 24) % 24));
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('♫', 24, -118 - (((time * 24) + 12) % 24));
    } else if (id === 'bubble_jacuzzi') {
      // Glowing Starlight Bubble Mini Spa Tub!
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.ellipse(0, -10, 74, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      ctx.beginPath(); ctx.ellipse(0, -14, 60, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Shimmering rainbow bubbles!
      [[-32, -16], [-10, -24], [14, -18], [34, -12], [0, -8]].forEach(([bx, by], i) => {
        const rise = ((time * 26 + i * 16) % 44);
        ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(bx + Math.sin(time * 3 + i) * 5, by - rise, 7 + (i % 3) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Cute golden rubber ducky floating inside!
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(16, -16 + Math.sin(time * 4) * 2, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'legend_arcade_throne') {
      // Holographic Starlight Fountain Royal Sofa!
      const sg = ctx.createLinearGradient(-76, -88, 76, 16);
      sg.addColorStop(0, '#f472b6'); sg.addColorStop(0.5, '#c084fc'); sg.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sg;
      G.Art.drawRoundedRect(ctx, -76, -78, 152, 86, 22); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      G.Art.drawRoundedRect(ctx, -64, -38, 128, 42, 14); ctx.fill(); ctx.stroke();
      // Royal golden crown backrest!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-42, -78); ctx.lineTo(-48, -110); ctx.lineTo(-18, -92); ctx.lineTo(0, -118);
      ctx.lineTo(18, -92); ctx.lineTo(48, -110); ctx.lineTo(42, -78); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Sparkling holographic mini stars rising from sofa armrests!
      [-58, 58].forEach((sx, idx) => {
        const lift = ((time * 36 + idx * 18) % 36);
        G.Art.drawStar(ctx, sx, -76 - lift, 4, 8, 3.2, idx === 0 ? '#38bdf8' : '#fef08a');
      });
    }
    ctx.restore();
  }

  /* =====================================================================
   * 6. DECOR (10 Styles incl. Fountain, Carousel, Giant Aquarium, Golden Tree!)
   * ===================================================================== */
  function drawDecor(ctx, id, x, y, time, scale = 0.94) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';

    ctx.fillStyle = 'rgba(15,23,42,0.14)';
    ctx.beginPath(); ctx.ellipse(0, 14, 48, 14, 0, 0, Math.PI * 2); ctx.fill();

    if (!id || id === 'none') {
      // Cute Default Potted Leaf Plant so corners always look warm & alive!
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(22, -26); ctx.lineTo(16, 12); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4ade80';
      ctx.beginPath(); ctx.ellipse(-14, -44, 14, 22, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(14, -44, 14, 22, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -54, 12, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'teddy') {
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.ellipse(-26, 2, 16, 11, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(26, 2, 16, 11, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(0, -26, 32, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.ellipse(0, -22, 18, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(-26, -90, 12, 0, Math.PI * 2); ctx.arc(26, -90, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -72, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.ellipse(0, -64, 12, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-10, -76, 3.8, 0, Math.PI * 2); ctx.arc(10, -76, 3.8, 0, Math.PI * 2); ctx.arc(0, -67, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(-9, -46, 9, 5.5, 0, 0, Math.PI * 2); ctx.ellipse(9, -46, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'flower_pot') {
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.moveTo(-26, -40); ctx.lineTo(26, -40); ctx.lineTo(18, 12); ctx.lineTo(-18, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.fillRect(-5, -92, 10, 52);
      ctx.beginPath(); ctx.arc(0, -102, 34, 0, Math.PI * 2); ctx.arc(-24, -88, 22, 0, Math.PI * 2); ctx.arc(24, -88, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[-18, -106, '#fb7185'], [16, -102, '#fde047'], [0, -82, '#f472b6'], [-8, -120, '#ffffff']].forEach(([fx, fy, c]) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, fy, 7.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'cat_tower') {
      ctx.fillStyle = '#fde68a'; ctx.fillRect(-42, 0, 84, 13); ctx.strokeRect(-42, 0, 84, 13);
      ctx.fillStyle = '#d97706'; ctx.fillRect(-9, -102, 18, 102); ctx.strokeRect(-9, -102, 18, 102);
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -38, -116, 76, 17, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -128, 21, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, -135); ctx.lineTo(-19, -149); ctx.lineTo(-5, -139); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, -139); ctx.lineTo(17, -149); ctx.lineTo(15, -135); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.font = '800 13px sans-serif'; ctx.fillText('zzZ', 22, -142 + Math.sin(time * 3) * 3);
    } else if (id === 'balloons') {
      const bCols = ['#fb7185', '#fb923c', '#fde047', '#34d399', '#38bdf8'];
      const offs = [[-28, -104], [-13, -128], [4, -114], [22, -126], [30, -98]];
      offs.forEach(([bx, by], i) => {
        const bob = Math.sin(time * 3.5 + i) * 5;
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(bx * 0.5, by * 0.5, bx, by + bob); ctx.stroke();
        ctx.fillStyle = bCols[i]; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(bx, by + bob, 16, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      G.Art.drawStar(ctx, 0, 8, 5, 11, 5, '#facc15', '#b45309');
    } else if (id === 'music_box') {
      // Spinning Golden Star Music Box with Floating ♪ Notes!
      ctx.fillStyle = '#f472b6'; G.Art.drawRoundedRect(ctx, -44, -46, 88, 56, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-34, -36, 68, 12); ctx.strokeRect(-34, -36, 68, 12);
      // Open lid & spinning golden ballerina star!
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.moveTo(-42, -46); ctx.lineTo(-34, -104); ctx.lineTo(34, -104); ctx.lineTo(42, -46); ctx.closePath(); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, Math.sin(time * 3.2) * 6, -72, 5, 16, 7, '#fde047', '#b45309');
      ctx.fillStyle = '#ec4899'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('♪', -26, -110 - ((time * 22) % 20));
      ctx.fillStyle = '#38bdf8'; ctx.fillText('♫', 24, -102 - (((time * 22) + 10) % 20));
    } else if (id === 'lemon_tree') {
      // Fresh Indoor Golden Lemon Tree!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-26, -34); ctx.lineTo(26, -34); ctx.lineTo(20, 12); ctx.lineTo(-20, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-24, -24, 48, 8);
      ctx.fillStyle = '#92400e'; ctx.fillRect(-6, -86, 12, 54);
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(0, -106, 38, 0, Math.PI * 2); ctx.arc(-28, -90, 24, 0, Math.PI * 2); ctx.arc(28, -90, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[-20, -108], [18, -112], [0, -86], [28, -86], [-26, -84]].forEach(([lx, ly]) => {
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(lx, ly, 8, 6, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    } else if (id === 'trophy_shelf') {
      ctx.fillStyle = '#fef3c7'; G.Art.drawRoundedRect(ctx, -44, -126, 88, 138, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-36, -114, 72, 96); ctx.strokeRect(-36, -114, 72, 96);
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, -92, 15, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillRect(-5, -77, 10, 14); ctx.fillRect(-13, -65, 26, 6);
      ['#fb7185', '#38bdf8', '#34d399'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-18 + i * 18, -32, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      G.Art.drawStar(ctx, 26, -116, 4, 8, 3, '#fde047');
    } else if (id === 'star_fountain') {
      // Sparkling Tiered Wishing Fountain!
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(0, -3, 44, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(-10, -72, 20, 68); ctx.strokeRect(-10, -72, 20, 68);
      ctx.beginPath(); ctx.ellipse(0, -56, 30, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 0, -84, 5, 14, 6, '#fde047', '#b45309');
      // Animated water arcs!
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3;
      const p = (time * 2.4) % 1;
      [-1, 1].forEach((dir) => {
        ctx.beginPath(); ctx.moveTo(0, -70); ctx.quadraticCurveTo(dir * 26, -98, dir * 34, -8); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(dir * 34 * p, -70 + p * 62 - Math.sin(p * Math.PI) * 32, 4, 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'carousel_horse') {
      // Storybook Bobbing Pink Carousel Pony!
      const bob = Math.sin(time * 4) * 8;
      ctx.fillStyle = '#facc15'; ctx.fillRect(-4, -138, 8, 150); ctx.strokeRect(-4, -138, 8, 150);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(-42, -124); ctx.lineTo(0, -152); ctx.lineTo(42, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.translate(0, -58 + bob);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Pony head & pink mane
      ctx.beginPath(); ctx.ellipse(24, -22, 16, 12, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6'; ctx.fillRect(-14, -14, 28, 14); ctx.strokeRect(-14, -14, 28, 14);
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(28, -24, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (id === 'giant_aquarium') {
      // Tall Rainbow Coral Fish Tank!
      ctx.fillStyle = '#475569'; G.Art.drawRoundedRect(ctx, -56, -16, 112, 28, 6); ctx.fill(); ctx.stroke();
      const tg = ctx.createLinearGradient(0, -134, 0, -14);
      tg.addColorStop(0, '#38bdf8'); tg.addColorStop(1, '#0284c7');
      ctx.fillStyle = tg; G.Art.drawRoundedRect(ctx, -52, -134, 104, 118, 10); ctx.fill(); ctx.stroke();
      // Swimming fish!
      const f1 = Math.sin(time * 2.2) * 28;
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.ellipse(f1, -94, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
      const f2 = -Math.sin(time * 1.8 + 1) * 26;
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(f2, -58, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.beginPath(); ctx.arc(-28, -22, 12, Math.PI, 0); ctx.arc(24, -22, 14, Math.PI, 0); ctx.fill();
    } else if (id === 'golden_tree') {
      // Radiant Golden Starlight Wishing Tree!
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-8, -72); ctx.lineTo(8, -72); ctx.lineTo(14, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      const cg = ctx.createRadialGradient(0, -106, 10, 0, -106, 56);
      cg.addColorStop(0, '#fef08a'); cg.addColorStop(0.6, '#facc15'); cg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(0, -110, 44, 0, Math.PI * 2); ctx.arc(-32, -92, 28, 0, Math.PI * 2); ctx.arc(32, -92, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Hanging glowing wishing stars!
      [[-24, -116], [18, -122], [0, -86], [-36, -84], [32, -88]].forEach(([sx, sy], i) => {
        const tw = 0.7 + 0.3 * Math.sin(time * 5 + i);
        ctx.globalAlpha = tw;
        G.Art.drawStar(ctx, sx, sy, 5, 10, 4.5, '#ffffff', '#b45309');
      });
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* =====================================================================
   * 7. ADORABLE ADOPT-A-PET & SIMPLE 1-SLOT PET DRESS-UP RENDERER (11 Pets + 8 Accessories!)
   * ===================================================================== */
  const PET_ANCHORS = {
    cotton_hamster: { hx: 8,  hy: -38, ex: 11, ey: -25, nx: 6,  ny: -16, bx: -6, by: -18 },
    cloud_pup:      { hx: 12, hy: -41, ex: 14, ey: -27, nx: 8,  ny: -16, bx: -5, by: -18 },
    mint_penguin:   { hx: 2,  hy: -41, ex: 6,  ey: -28, nx: 2,  ny: -17, bx: -11, by: -20 },
    cheese_cat:     { hx: 14, hy: -42, ex: 15, ey: -28, nx: 9,  ny: -16, bx: -5, by: -17 },
    peach_fox:      { hx: 13, hy: -42, ex: 15, ey: -28, nx: 8,  ny: -16, bx: -6, by: -18 },
    berry_bunny:    { hx: 12, hy: -43, ex: 14, ey: -29, nx: 8,  ny: -17, bx: -6, by: -18 },
    bamboo_panda:   { hx: 8,  hy: -41, ex: 10, ey: -27, nx: 6,  ny: -16, bx: -7, by: -19 },
    crown_duck:     { hx: 11, hy: -42, ex: 14, ey: -30, nx: 7,  ny: -17, bx: -5, by: -18 },
    star_alpaca:    { hx: 14, hy: -52, ex: 16, ey: -39, nx: 12, ny: -26, bx: -4, by: -20 },
    star_dragon:    { hx: 13, hy: -40, ex: 16, ey: -27, nx: 9,  ny: -15, bx: -5, by: -17 },
    legend_pegasus: { hx: 14, hy: -42, ex: 18, ey: -28, nx: 9,  ny: -16, bx: -5, by: -18 }
  };

  function drawPetAccessory(ctx, accId, petId, t = 0) {
    if (!accId || accId === 'none') return;
    const a = PET_ANCHORS[petId] || PET_ANCHORS.cloud_pup;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';

    if (accId === 'angel_wings') {
      const flap = Math.sin(t * 14) * 0.35;
      ctx.save();
      ctx.translate(a.bx, a.by);
      ctx.rotate(flap);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-14, -22, -30, -10, -20, 4);
      ctx.bezierCurveTo(-24, 14, -8, 16, 2, 4);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.ellipse(-10, -3, 6, 3.5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (accId === 'bell_scarf') {
      // Cozy red scarf wrapped around neck + golden bell!
      ctx.fillStyle = '#fb7185';
      G.Art.drawRoundedRect(ctx, a.nx - 12, a.ny - 3, 24, 8, 4); ctx.fill(); ctx.stroke();
      // Fluttering scarf tail
      ctx.beginPath();
      ctx.moveTo(a.nx - 6, a.ny + 4);
      ctx.lineTo(a.nx - 13 + Math.sin(t * 6) * 2, a.ny + 14);
      ctx.lineTo(a.nx - 4, a.ny + 13);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Shiny golden bell!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(a.nx + 5, a.ny + 6, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.arc(a.nx + 5, a.ny + 7, 1.4, 0, Math.PI * 2); ctx.fill();
    } else if (accId === 'pink_ribbon') {
      ctx.save(); ctx.translate(a.hx, a.hy);
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(-8, 0, 7.5, 5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(8, 0, 7.5, 5, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (accId === 'flower_wreath') {
      ctx.save(); ctx.translate(a.hx, a.hy + 2);
      const fls = [[-10, 1, '#fb7185'], [-4, -2, '#fde047'], [3, -2, '#f472b6'], [10, 1, '#38bdf8']];
      fls.forEach(([fx, fy, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(fx, fy, 4.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(fx, fy, 1.6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
    } else if (accId === 'strawberry_hat') {
      ctx.save(); ctx.translate(a.hx, a.hy + 2);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(0, -3, 12, 8.5, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      [[-5, -5], [0, -7], [5, -5]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx, sy, 1.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.ellipse(-3, -11, 4.5, 2.2, -0.3, 0, Math.PI * 2); ctx.ellipse(3, -11, 4.5, 2.2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (accId === 'star_sunglasses') {
      ctx.save(); ctx.translate(a.ex, a.ey);
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke();
      G.Art.drawStar(ctx, -5, 0, 5, 5.8, 3, '#fde047', '#92400e');
      G.Art.drawStar(ctx, 5, 0, 5, 5.8, 3, '#fde047', '#92400e');
      ctx.restore();
    } else if (accId === 'mini_crown') {
      ctx.save(); ctx.translate(a.hx, a.hy + 1);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-10, 2); ctx.lineTo(-11, -9); ctx.lineTo(-4, -3); ctx.lineTo(0, -12);
      ctx.lineTo(4, -3); ctx.lineTo(11, -9); ctx.lineTo(10, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(0, -4, 2.3, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 0, -15 + Math.sin(t * 6) * 1.5, 4, 4, 1.8, '#ffffff');
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPet(ctx, petId, x, y, opts = {}) {
    if (!petId || petId === 'none') return;
    const t = opts.time || 0;
    const scale = opts.scale || 1.0;
    const facing = opts.facing || 1;
    const walking = !!opts.walking;
    const happy = !!opts.happy;
    const petAcc = opts.petAccessory !== undefined ? opts.petAccessory : (G.state && G.state.petAccessory) || 'none';
    const hop = walking ? Math.abs(Math.sin(t * 11)) * -8 : happy ? Math.abs(Math.sin(t * 10)) * -10 : Math.sin(t * 3.5) * -2;

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 3, 20 * scale, 6 * scale, 0, 0, Math.PI * 2); ctx.fill();

    ctx.translate(0, hop);
    ctx.scale(scale * facing, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';

    if (petId === 'cotton_hamster') {
      // Chubby cream-and-peach baby hamster holding a cute sunflower seed!
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.arc(-4, -36, 5.5, 0, Math.PI * 2); ctx.arc(16, -36, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.arc(-4, -36, 2.8, 0, Math.PI * 2); ctx.arc(16, -36, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath(); ctx.ellipse(4, -18, 18, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Peach cap patch on head!
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.arc(6, -24, 14, Math.PI * 1.1, Math.PI * 1.95); ctx.closePath(); ctx.fill();
      // Puffy rosy hamster cheeks!
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.ellipse(2, -21, 5, 3.8, 0, 0, Math.PI * 2); ctx.ellipse(18, -21, 5, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(7, -26, 2.5, 0, Math.PI * 2); ctx.arc(15, -26, 2.5, 0, Math.PI * 2); ctx.fill();
      // Tiny striped sunflower seed held in paws!
      ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.ellipse(16, -13, 4.5, 6.5, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(16, -18); ctx.lineTo(16, -8); ctx.stroke();
    } else if (petId === 'mint_penguin') {
      // Adorable sky-mint baby penguin waddling!
      const tilt = walking ? Math.sin(t * 10) * 0.1 : 0;
      ctx.rotate(tilt);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(-7, -2, 6, 3.5, 0, 0, Math.PI * 2); ctx.ellipse(8, -2, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(1, -21, 17, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Flippers
      ctx.beginPath(); ctx.ellipse(-16, -19, 5, 10, 0.35, 0, Math.PI * 2); ctx.ellipse(18, -19, 5, 10, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Snowy white belly & face heart!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(3, -18, 11.5, 13.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-2, -28, 7, 0, Math.PI * 2); ctx.arc(8, -28, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(-5, -24, 3, 0, Math.PI * 2); ctx.arc(13, -24, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(0, -28, 2.4, 0, Math.PI * 2); ctx.arc(10, -28, 2.4, 0, Math.PI * 2); ctx.fill();
      // Cute golden beak!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(2, -25); ctx.lineTo(9, -25); ctx.lineTo(5.5, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (petId === 'peach_fox') {
      // Fluffy peach fennec fox with oversized adorable ears & bushy tail!
      ctx.save(); ctx.translate(-15, -14); ctx.rotate(Math.sin(t * 7) * 0.2);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(-6, -4, 12, 7.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.arc(-15, -8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.ellipse(0, -13, 17, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Oversized fennec fox ears!
      ctx.beginPath(); ctx.moveTo(3, -34); ctx.lineTo(-4, -52); ctx.lineTo(13, -39); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -39); ctx.lineTo(29, -52); ctx.lineTo(24, -33); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.moveTo(4, -36); ctx.lineTo(0, -47); ctx.lineTo(10, -39); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(17, -39); ctx.lineTo(25, -47); ctx.lineTo(22, -35); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fdba74'; ctx.beginPath(); ctx.arc(13, -27, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.ellipse(15, -22, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(10, -28, 2.5, 0, Math.PI * 2); ctx.arc(19, -28, 2.5, 0, Math.PI * 2); ctx.arc(15, -24, 2, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'bamboo_panda') {
      // Roly-poly baby panda holding a tiny green bamboo sprig!
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-4, -38, 6.5, 0, Math.PI * 2); ctx.arc(18, -38, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-10, -6, 6, 5, 0, 0, Math.PI * 2); ctx.ellipse(10, -6, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(2, -16, 17, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-13, -22, 30, 7);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(8, -28, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Iconic cute panda eye patches!
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.ellipse(4, -28, 4.5, 5.2, -0.2, 0, Math.PI * 2); ctx.ellipse(14, -28, 4.5, 5.2, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(4.5, -29, 1.6, 0, Math.PI * 2); ctx.arc(14.5, -29, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(9.5, -24, 2.2, 0, Math.PI * 2); ctx.fill();
      // Little green bamboo twig!
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(19, -8); ctx.lineTo(24, -24); ctx.stroke();
      ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.ellipse(26, -24, 5, 2.6, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'star_alpaca') {
      // Fluffy pastel lavender-cream baby alpaca with soft cloud fleece!
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(-11, -6, 5, 9); ctx.fillRect(4, -6, 5, 9);
      // Cloud-puffy body!
      ctx.beginPath();
      ctx.arc(-8, -16, 11, 0, Math.PI * 2); ctx.arc(2, -18, 12, 0, Math.PI * 2); ctx.arc(11, -15, 10, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Tall fluffy neck & cute alpaca head!
      ctx.beginPath(); ctx.ellipse(13, -30, 8, 14, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(9, -50, 3.8, 8.5, -0.2, 0, Math.PI * 2); ctx.ellipse(18, -50, 3.8, 8.5, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(15, -39, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(10, -37, 2.6, 0, Math.PI * 2); ctx.arc(21, -37, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(12, -40, 2.2, 0, Math.PI * 2); ctx.arc(19, -40, 2.2, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, -6, -24, 4, 4.5, 2, '#fde047');
    } else if (petId === 'cloud_pup') {
      // Fluffy white cloud bichon puppy with sky-blue bow!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(-18, -16, 8, 6, -0.4 + Math.sin(t * 12) * 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -14, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -26, 15, 0, Math.PI * 2); ctx.arc(3, -30, 9, 0, Math.PI * 2); ctx.arc(21, -28, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(10, -40, 6, 4, 0, 0, Math.PI * 2); ctx.ellipse(18, -40, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(10, -27, 2.5, 0, Math.PI * 2); ctx.arc(18, -27, 2.5, 0, Math.PI * 2); ctx.arc(14, -23, 2.3, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'cheese_cat') {
      // Warm orange tabby kitten!
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-14, -14); ctx.quadraticCurveTo(-28, -28 + Math.sin(t * 7) * 5, -20, -34); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.ellipse(0, -14, 17, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, -36); ctx.lineTo(6, -48); ctx.lineTo(14, -38); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -38); ctx.lineTo(23, -48); ctx.lineTo(24, -35); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(14, -27, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(11, -28, 2.4, 0, Math.PI * 2); ctx.arc(19, -28, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(15, -24, 2, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'berry_bunny') {
      // Strawberry-cream bunny with long ears!
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath(); ctx.arc(-16, -12, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(0, -14, 16, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(8, -46, 5, 13, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(18, -46, 5, 13, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(12, -28, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(10, -29, 2.4, 0, Math.PI * 2); ctx.arc(18, -29, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(14, -25, 2, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'crown_duck') {
      // Golden Crown Duckling!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.ellipse(0, -14, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(11, -28, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath(); ctx.ellipse(24, -26, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Mini shiny crown!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(4, -39); ctx.lineTo(6, -49); ctx.lineTo(11, -43); ctx.lineTo(15, -50); ctx.lineTo(18, -39); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(14, -30, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (petId === 'star_dragon') {
      // Floating Lavender-Mint Starlight Baby Dragon!
      const wingFlap = Math.sin(t * 14) * 0.4;
      ctx.translate(0, -12 + Math.sin(t * 4.5) * 5);
      ctx.save(); ctx.translate(-4, -18); ctx.rotate(wingFlap);
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-18, -14); ctx.lineTo(-12, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#d8b4fe';
      ctx.beginPath(); ctx.ellipse(0, -12, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(13, -25, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden unicorn horn!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.moveTo(12, -37); ctx.lineTo(20, -50); ctx.lineTo(18, -35); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(16, -27, 2.5, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, -18, -6, 4, 5, 2, '#fef08a');
    } else if (petId === 'legend_pegasus') {
      // Majestic Cute Golden Pegasus Lumi with Rainbow Mane & Flapping Wings!
      const flap = Math.sin(t * 15) * 0.42;
      ctx.translate(0, -10 + Math.sin(t * 5) * 5);
      // Shimmering rainbow tail!
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.ellipse(-20, -15, 10, 5.5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Flapping golden wings!
      ctx.save(); ctx.translate(-2, -20); ctx.rotate(flap);
      const wg = ctx.createLinearGradient(0, 0, -24, -22);
      wg.addColorStop(0, '#fef08a'); wg.addColorStop(1, '#f59e0b');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-12, -24, -28, -16, -20, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      // Snowy-gold pony body & hooves
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath(); ctx.ellipse(0, -13, 18, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-10, -4, 5, 8); ctx.fillRect(5, -4, 5, 8);
      // Rainbow mane & adorable head
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(7, -31, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(11, -36, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath(); ctx.arc(14, -27, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden unicorn horn!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(15, -39); ctx.lineTo(24, -54); ctx.lineTo(21, -37); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(18, -28, 2.5, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, -24, -26, 4, 6, 2.4, '#fef08a');
    }

    // Draw equipped 1-slot Pet Dress-Up Accessory right on the pet!
    if (petAcc && petAcc !== 'none') {
      drawPetAccessory(ctx, petAcc, petId, t);
    }

    if (happy) {
      G.Art.drawHeart(ctx, 10 * facing, -58 - Math.abs(Math.sin(t * 6)) * 6, 8, '#fb7185');
    }
    ctx.restore();
  }

  /* =====================================================================
   * 8. SHARED KITCHEN, WARDROBE, DOOR & ROOM SPECIAL PROPS
   * ===================================================================== */
  function drawWardrobeCloset(ctx, x, y, time, scale = 0.85) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.beginPath(); ctx.ellipse(0, 14, 82, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -78, -196, 156, 210, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff1f2';
    G.Art.drawRoundedRect(ctx, -66, -176, 60, 168, 10); ctx.fill(); ctx.stroke();
    G.Art.drawRoundedRect(ctx, 6, -176, 60, 168, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0f2fe'; G.Art.drawRoundedRect(ctx, 16, -158, 40, 118, 14); ctx.fill(); ctx.stroke();
    G.Art.drawStar(ctx, 28, -132 + Math.sin(time * 3) * 3, 4, 7, 3, '#ffffff');
    G.Art.drawHeart(ctx, -16, -92, 7, '#f472b6');
    G.Art.drawHeart(ctx, 14, -92, 7, '#f472b6');
    ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -60, -246, 120, 50, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#92400e'; ctx.font = '900 32px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('옷장', 0, -210);
    ctx.restore();
  }

  function drawDoor(ctx, x, y, label = '🚪 마을로') {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    // Cute welcome mat on floor in front of door!
    ctx.fillStyle = '#f472b6';
    G.Art.drawRoundedRect(ctx, -46, 8, 92, 26, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fcd34d';
    G.Art.drawRoundedRect(ctx, -42, -148, 84, 156, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.arc(0, -104, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(24, -64, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    G.Art.drawRoundedRect(ctx, -65, -185, 130, 40, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b'; ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, 0, -156);
    ctx.restore();
  }

  function drawRoomArchway(ctx, x, y, side, label, locked, price, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    const w = 52;
    const h = 112;
    // Warm glowing room passage mat on 2D floor!
    ctx.fillStyle = locked ? 'rgba(226,232,240,0.85)' : 'rgba(254,240,138,0.85)';
    ctx.beginPath(); ctx.ellipse(side === 'right' ? -12 : 12, 16, 36, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Side doorway arch frame
    ctx.fillStyle = locked ? '#cbd5e1' : '#fef3c7';
    G.Art.drawRoundedRect(ctx, -w / 2, -h + 10, w, h, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = locked ? '#64748b' : '#f59e0b';
    G.Art.drawRoundedRect(ctx, -w / 2 + 8, -h + 18, w - 16, h - 14, 16); ctx.fill();
    if (!locked) {
      // Soft glowing beacon arrow!
      ctx.fillStyle = '#ffffff'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(side === 'right' ? '➜' : '⬅', 0, -38 + Math.sin(time * 5) * 3);
    } else {
      ctx.fillStyle = '#fef08a'; ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🔒', 0, -38);
    }
    // Shift signs inside the room clip. Prices live in the expansion prompt.
    ctx.translate(side === 'left' ? 42 : -42, 0);
    ctx.fillStyle = locked ? '#fffbeb' : '#dcfce7';
    ctx.strokeStyle = locked ? '#d97706' : '#16a34a';
    ctx.lineWidth = 2.6;
    G.Art.drawRoundedRect(ctx, -70, -h - 38, 140, 42, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = locked ? '#92400e' : '#166534';
    ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, 0, -h - 7);
    ctx.restore();
  }

  function drawKitchenCounter(ctx, x, y, time, scale = 0.92) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(15,23,42,0.14)';
    ctx.beginPath(); ctx.ellipse(0, 16, 78, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffdf7'; G.Art.drawRoundedRect(ctx, -68, -74, 136, 86, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -74, -84, 148, 16, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155'; G.Art.drawRoundedRect(ctx, -46, -54, 52, 46, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a'; G.Art.drawRoundedRect(ctx, -38, -46, 36, 30, 5); ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(16, -54, 40, 20); ctx.strokeRect(16, -54, 40, 20);
    ctx.fillRect(16, -28, 40, 20); ctx.strokeRect(16, -28, 40, 20);
    ctx.fillStyle = '#fb7185'; G.Art.drawRoundedRect(ctx, -42, -112, 48, 28, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af'; G.Art.drawRoundedRect(ctx, -46, -118, 56, 9, 4); ctx.fill(); ctx.stroke();
    const st = (time * 22) % 24;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(-24, -124 - st, 6, 0, Math.PI * 2); ctx.arc(-10, -130 - ((st + 12) % 24), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(224,242,254,0.75)';
    ctx.beginPath(); ctx.arc(36, -84, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(36, -92, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -60, -165, 120, 42, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#92400e'; ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🍳 요리', 0, -133);
    ctx.restore();
  }

  function drawCozySofa(ctx, x, y) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4;
    ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.beginPath(); ctx.ellipse(0, 14, 78, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -70, -64, 140, 56, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f9a8d4'; G.Art.drawRoundedRect(ctx, -76, -34, 152, 42, 14); ctx.fill(); ctx.stroke();
    // Armrests & cozy throw pillows
    ctx.fillStyle = '#f472b6';
    G.Art.drawRoundedRect(ctx, -82, -46, 22, 54, 10); ctx.fill(); ctx.stroke();
    G.Art.drawRoundedRect(ctx, 60, -46, 22, 54, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -46, -54, 28, 24, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bae6fd'; G.Art.drawRoundedRect(ctx, 18, -54, 28, 24, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawPetCushion(ctx, x, y, petId) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath(); ctx.ellipse(0, -2, 30, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e'; ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(petId && petId !== 'none' ? '🐾 쿠션' : '🐾 쿠션', 0, 44);
    ctx.restore();
  }

  function drawPantryCabinet(ctx, x, y, state) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2;
    ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.beginPath(); ctx.ellipse(0, 14, 68, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef3c7'; G.Art.drawRoundedRect(ctx, -64, -138, 128, 150, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(-52, -124, 104, 48); ctx.strokeRect(-52, -124, 104, 48);
    ctx.fillRect(-52, -68, 104, 48); ctx.strokeRect(-52, -68, 104, 48);
    const ings = G.Data.INGREDIENTS || [];
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ings.slice(0, 6).forEach((ing, i) => {
      const ix = -32 + (i % 3) * 32;
      const iy = i < 3 ? -92 : -36;
      const cnt = (state && state.kitchen && state.kitchen.ingredients && state.kitchen.ingredients[ing.id]) || 0;
      ctx.globalAlpha = cnt > 0 ? 1 : 0.3;
      ctx.fillText(ing.emoji, ix, iy);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#dcfce7'; G.Art.drawRoundedRect(ctx, -60, -180, 120, 40, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#166534'; ctx.font = '900 26px "Malgun Gothic", sans-serif';
    ctx.fillText('🍓 재료', 0, -150);
    ctx.restore();
  }

  function drawTreasureGallery(ctx, x, y, state, time) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4;
    ctx.fillStyle = 'rgba(15,23,42,0.16)'; ctx.beginPath(); ctx.ellipse(0, 14, 110, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ede9fe'; G.Art.drawRoundedRect(ctx, -104, -126, 208, 138, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e1b4b'; G.Art.drawRoundedRect(ctx, -92, -110, 184, 96, 12); ctx.fill(); ctx.stroke();
    const gems = G.Data.WORLD_GEMS || [];
    const owned = (state && state.crafting && state.crafting.ownedGems) || [];
    gems.forEach((g, i) => {
      const gx = -64 + i * 43;
      const has = owned.includes(g.id);
      ctx.fillStyle = has ? 'rgba(254,240,138,0.28)' : 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.arc(gx, -62, 18, 0, Math.PI * 2); ctx.fill();
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
      ctx.globalAlpha = has ? 1 : 0.25;
      ctx.fillText(g.emoji, gx, -54 + (has ? Math.sin(time * 4 + i) * 3 : 0));
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -88, -166, 176, 40, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#92400e'; ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`💎 보물 (${owned.length}/4)`, 0, -135);
    ctx.restore();
  }

  function drawPlayTent(ctx, x, y, time) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4;
    ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.beginPath(); ctx.ellipse(0, 12, 74, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c4b5fd';
    ctx.beginPath(); ctx.moveTo(-66, 10); ctx.lineTo(0, -132); ctx.lineTo(66, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.moveTo(-26, 10); ctx.lineTo(0, -64); ctx.lineTo(26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    G.Art.drawStar(ctx, 0, -140 + Math.sin(time * 4) * 3, 5, 13, 6, '#fde047', '#b45309');
    ctx.restore();
  }

  function drawGardenSwing(ctx, x, y, time) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.4;
    ctx.fillStyle = 'rgba(15,23,42,0.14)'; ctx.beginPath(); ctx.ellipse(0, 14, 72, 16, 0, 0, Math.PI * 2); ctx.fill();
    // Wooden pergola swing frame!
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-64, -134, 12, 148); ctx.strokeRect(-64, -134, 12, 148);
    ctx.fillRect(52, -134, 12, 148); ctx.strokeRect(52, -134, 12, 148);
    G.Art.drawRoundedRect(ctx, -74, -144, 148, 16, 6); ctx.fill(); ctx.stroke();
    // Swinging pastel bench!
    const sw = Math.sin(time * 2.2) * 8;
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-34, -128); ctx.lineTo(-34 + sw, -38); ctx.moveTo(34, -128); ctx.lineTo(34 + sw, -38); ctx.stroke();
    ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    G.Art.drawRoundedRect(ctx, -44 + sw, -46, 88, 22, 8); ctx.fill(); ctx.stroke();
    // Climbing roses on top beam!
    [[-48, -140, '#fb7185'], [-12, -144, '#f472b6'], [22, -142, '#fde047'], [48, -138, '#fb7185']].forEach(([rx, ry, c]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(rx, ry, 8, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawNorthSouthArchway(ctx, x, y, dir, label, locked, price, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    const isSouth = dir === 'south';
    // Glowing archway mat on floor
    ctx.fillStyle = locked ? 'rgba(226,232,240,0.92)' : 'rgba(254,240,138,0.92)';
    G.Art.drawRoundedRect(ctx, -90, isSouth ? -26 : -14, 180, 42, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = locked ? '#304661' : '#016257';
    ctx.font = '900 26px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
    const arrow = isSouth ? '⬇' : '⬆';
    const txt = locked ? `🔒 ${label}` : `${arrow} ${label}`;
    ctx.fillText(txt, 0, isSouth ? 4 + Math.sin(time * 5) * 2 : 12 + Math.sin(time * 5) * 2);
    ctx.restore();
  }

  /* =====================================================================
   * 9. UNIFIED 2D HUB-AND-SPOKE ROOM LAYOUT (Living Hub -> West/East/South 1-Hop!)
   * ===================================================================== */
  function getRoomLayout(house, roomId) {
    const rid = roomId || (house && house.activeRoom) || 'living';
    const unlocked = (house && Array.isArray(house.unlockedRooms)) ? house.unlockedRooms : ['living'];
    const cfg = G.Data.getRoomConfig ? G.Data.getRoomConfig(house, rid) : house;
    const kitchenUnlocked = unlocked.includes('kitchen');
    const playUnlocked = unlocked.includes('playroom');
    const gardenUnlocked = unlocked.includes('garden');

    const props = [];
    const hotspots = [];

    if (rid === 'living') {
      // North-Left Exit to Village
      props.push({ id: 'door', x: 152, y: 292, r: 44, solid: false, draw: (ctx) => drawDoor(ctx, 152, 292, '🚪 마을로') });
      hotspots.push({ id: 'door', x: 152, y: 318, radius: 76, label: '마을로 나가기 🚪' });

      props.push({ id: 'bed', x: 330, y: 318, r: 85, solid: true, hw: 86, hh: 28, draw: (ctx, t) => drawBed(ctx, cfg.bed, 330, 318, t, 0.84) });
      hotspots.push({ id: 'bed', x: 330, y: 360, radius: 85, label: '침대에서 꿀잠 (회복) 🛏️' });

      if (!kitchenUnlocked) {
        props.push({ id: 'kitchen', x: 640, y: 316, r: 68, solid: true, hw: 66, hh: 26, draw: (ctx, t) => drawKitchenCounter(ctx, 640, 316, t, 0.88) });
        hotspots.push({ id: 'kitchen', x: 640, y: 356, radius: 82, label: '요리하기! 🍳' });
      } else {
        props.push({ id: 'sofa', x: 640, y: 316, r: 68, solid: true, hw: 68, hh: 24, draw: (ctx) => drawCozySofa(ctx, 640, 316) });
        hotspots.push({ id: 'sofa', x: 640, y: 356, radius: 80, label: '포근 소파에서 쉬기 🛋️' });
      }

      props.push({ id: 'decor', x: 885, y: 322, r: 48, solid: true, hw: 44, hh: 22, draw: (ctx, t) => drawDecor(ctx, cfg.decor, 885, 322, t, 0.90) });
      hotspots.push({ id: 'decor', x: 885, y: 358, radius: 76, label: cfg.decor !== 'none' ? '소품 구경하기 ✨' : '초록 화분 돌보기 🌱' });

      props.push({ id: 'wardrobe', x: 1068, y: 318, r: 66, solid: true, hw: 62, hh: 26, draw: (ctx, t) => drawWardrobeCloset(ctx, 1068, 318, t, 0.78) });
      hotspots.push({ id: 'wardrobe', x: 1068, y: 360, radius: 84, label: '내 옷장 열기 👗' });

      // Center 2D Floor Island!
      props.push({ id: 'furniture', x: 640, y: 486, r: 64, solid: true, hw: 64, hh: 26, draw: (ctx, t) => drawFurniture(ctx, cfg.furniture, 640, 486, t, 0.92) });
      hotspots.push({ id: 'furniture', x: 640, y: 486, radius: 96, label: cfg.furniture !== 'none' ? '가구에서 놀기 ✨' : '코코아 티타임 ☕' });

      // Cozy Pet Cushion in lower-left corner!
      props.push({ id: 'pet_bed', x: 265, y: 582, r: 34, solid: false, draw: (ctx) => drawPetCushion(ctx, 265, 582, G.state && G.state.pet) });
      hotspots.push({ id: 'pet_bed', x: 265, y: 582, radius: 66, label: (G.state && G.state.pet && G.state.pet !== 'none') ? '펫 쓰다듬기 · 간식 🐾' : '반려 펫 구경하기 🐾' });

      // === 1-HOP HUB DOORS: WEST (주방) · EAST (놀이방) · SOUTH (하늘 정원)! ===
      props.push({ id: 'arch_west', x: 108, y: 502, r: 46, solid: false, draw: (ctx, t) => drawRoomArchway(ctx, 108, 502, 'left', '주방', !kitchenUnlocked, 320, t) });
      hotspots.push({ id: 'arch_west', x: 148, y: 502, radius: 74, label: kitchenUnlocked ? '← 🍳 햇살 주방' : '🏗️ 햇살 주방 열기 (320원)', targetRoom: 'kitchen', spawnSide: 'east' });

      props.push({ id: 'arch_east', x: 1172, y: 502, r: 46, solid: false, draw: (ctx, t) => drawRoomArchway(ctx, 1172, 502, 'right', '놀이방', !playUnlocked, 620, t) });
      hotspots.push({ id: 'arch_east', x: 1132, y: 502, radius: 74, label: playUnlocked ? '🧸 별빛 놀이방 →' : '🏗️ 별빛 놀이방 열기 (620원)', targetRoom: 'playroom', spawnSide: 'west' });

      props.push({ id: 'arch_south', x: 640, y: 650, r: 52, solid: false, draw: (ctx, t) => drawNorthSouthArchway(ctx, 640, 650, 'south', '정원', !gardenUnlocked, 1000, t) });
      hotspots.push({ id: 'arch_south', x: 640, y: 626, radius: 76, label: gardenUnlocked ? '⬇ 🌸 하늘 정원' : '🏗️ 하늘 정원 열기 (1,000원)', targetRoom: 'garden', spawnSide: 'north' });
    } else if (rid === 'kitchen') {
      // West Wing: East Door goes 1-hop directly back to Living Room!
      props.push({ id: 'arch_east', x: 1172, y: 502, r: 46, solid: false, draw: (ctx, t) => drawRoomArchway(ctx, 1172, 502, 'right', '거실', false, 0, t) });
      hotspots.push({ id: 'arch_east', x: 1132, y: 502, radius: 74, label: '🛏️ 거실로 돌아가기 →', targetRoom: 'living', spawnSide: 'west' });

      props.push({ id: 'kitchen', x: 350, y: 318, r: 74, solid: true, hw: 74, hh: 30, draw: (ctx, t) => drawKitchenCounter(ctx, 350, 318, t, 1.05) });
      hotspots.push({ id: 'kitchen', x: 350, y: 362, radius: 92, label: '요리하기! 🍳' });

      props.push({ id: 'pantry', x: 920, y: 318, r: 66, solid: true, hw: 66, hh: 28, draw: (ctx) => drawPantryCabinet(ctx, 920, 318, G.state) });
      hotspots.push({ id: 'pantry', x: 920, y: 358, radius: 84, label: '요리 재료 확인 & 요리 🍓' });

      props.push({ id: 'furniture', x: 640, y: 506, r: 68, solid: true, hw: 68, hh: 28, draw: (ctx, t) => drawFurniture(ctx, cfg.furniture, 640, 506, t, 0.98) });
      hotspots.push({ id: 'furniture', x: 640, y: 506, radius: 98, label: '다이닝에서 간식 타임! 🍰' });

      props.push({ id: 'decor', x: 250, y: 575, r: 44, solid: true, hw: 44, hh: 22, draw: (ctx, t) => drawDecor(ctx, cfg.decor, 250, 575, t, 0.90) });
      hotspots.push({ id: 'decor', x: 250, y: 575, radius: 76, label: '주방 소품 구경하기 ✨' });
    } else if (rid === 'playroom') {
      // East Wing: West Door goes 1-hop directly back to Living Room!
      props.push({ id: 'arch_west', x: 108, y: 502, r: 46, solid: false, draw: (ctx, t) => drawRoomArchway(ctx, 108, 502, 'left', '거실', false, 0, t) });
      hotspots.push({ id: 'arch_west', x: 148, y: 502, radius: 74, label: '← 🛏️ 거실로 돌아가기', targetRoom: 'living', spawnSide: 'east' });

      props.push({ id: 'tent', x: 295, y: 326, r: 64, solid: true, hw: 62, hh: 26, draw: (ctx, t) => drawPlayTent(ctx, 295, 326, t) });
      hotspots.push({ id: 'tent', x: 295, y: 364, radius: 84, label: '비밀 텐트 아지트 놀기 ⛺' });

      props.push({ id: 'gallery', x: 640, y: 318, r: 98, solid: true, hw: 98, hh: 28, draw: (ctx, t) => drawTreasureGallery(ctx, 640, 318, G.state, t) });
      hotspots.push({ id: 'gallery', x: 640, y: 360, radius: 98, label: '보물 전시관 감상하기 💎' });

      props.push({ id: 'decor', x: 985, y: 326, r: 48, solid: true, hw: 46, hh: 24, draw: (ctx, t) => drawDecor(ctx, cfg.decor, 985, 326, t, 0.94) });
      hotspots.push({ id: 'decor', x: 985, y: 362, radius: 80, label: '놀이방 소품 놀기 🧸' });

      props.push({ id: 'furniture', x: 640, y: 516, r: 68, solid: true, hw: 68, hh: 28, draw: (ctx, t) => drawFurniture(ctx, cfg.furniture, 640, 516, t, 0.98) });
      hotspots.push({ id: 'furniture', x: 640, y: 516, radius: 98, label: '놀이방 가구 즐기기 🎮' });
    } else {
      // South Terrace (Room 4): North Door goes 1-hop straight up back to Living Room!
      props.push({ id: 'arch_north', x: 640, y: 296, r: 52, solid: false, draw: (ctx, t) => drawNorthSouthArchway(ctx, 640, 296, 'north', '거실', false, 0, t) });
      hotspots.push({ id: 'arch_north', x: 640, y: 324, radius: 76, label: '⬆ 🛏️ 거실로 돌아가기', targetRoom: 'living', spawnSide: 'south' });

      props.push({ id: 'swing', x: 300, y: 336, r: 66, solid: true, hw: 66, hh: 26, draw: (ctx, t) => drawGardenSwing(ctx, 300, 336, t) });
      hotspots.push({ id: 'swing', x: 300, y: 372, radius: 86, label: '꽃그네 타기 (풀 회복!) 🌸' });

      props.push({ id: 'decor', x: 640, y: 500, r: 58, solid: true, hw: 58, hh: 26, draw: (ctx, t) => drawDecor(ctx, cfg.decor === 'none' ? 'star_fountain' : cfg.decor, 640, 500, t, 1.02) });
      hotspots.push({ id: 'fountain', x: 640, y: 500, radius: 96, label: '소원 빌기 & 정원 구경 ⛲' });

      props.push({ id: 'furniture', x: 965, y: 340, r: 68, solid: true, hw: 68, hh: 28, draw: (ctx, t) => drawFurniture(ctx, cfg.furniture, 965, 340, t, 0.96) });
      hotspots.push({ id: 'furniture', x: 965, y: 378, radius: 90, label: '테라스 티파티 즐기기 🧁' });

      props.push({ id: 'party_spot', x: 960, y: 580, r: 44, solid: false, draw: (ctx, t) => drawDecor(ctx, 'balloons', 960, 580, t, 0.85) });
      hotspots.push({ id: 'party_spot', x: 960, y: 580, radius: 78, label: '🎉 주민 전원 홈파티 열기 (120원)' });
    }

    return { roomId: rid, cfg, props, hotspots };
  }

  function drawCeilingLight(ctx, id, x0, y0, w, time) {
    ctx.save();
    const swags = 4;
    const segW = w / swags;
    if (id === 'heart_garland') {
      ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 2.4;
      for (let s = 0; s < swags; s++) {
        const sx = x0 + s * segW;
        ctx.beginPath(); ctx.moveTo(sx, y0 + 4); ctx.quadraticCurveTo(sx + segW / 2, y0 + 30, sx + segW, y0 + 4); ctx.stroke();
        for (let b = 1; b <= 3; b++) {
          const u = b / 4;
          const bx = sx + segW * u;
          const by = y0 + 4 + 4 * u * (1 - u) * 26;
          G.Art.drawHeart(ctx, bx, by + 6, 7.5, b % 2 === 0 ? '#f472b6' : '#fb7185');
        }
      }
    } else if (id === 'rainbow_flags') {
      const fCols = ['#fb7185', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#c084fc'];
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      for (let s = 0; s < swags; s++) {
        const sx = x0 + s * segW;
        ctx.beginPath(); ctx.moveTo(sx, y0 + 4); ctx.quadraticCurveTo(sx + segW / 2, y0 + 28, sx + segW, y0 + 4); ctx.stroke();
        for (let b = 1; b <= 4; b++) {
          const u = b / 5;
          const bx = sx + segW * u;
          const by = y0 + 4 + 4 * u * (1 - u) * 24;
          ctx.fillStyle = fCols[(s * 4 + b) % fCols.length];
          ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(bx + 10, by); ctx.lineTo(bx, by + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
    } else if (id === 'star_pendant') {
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
      for (let i = 0; i < 9; i++) {
        const sx = x0 + 50 + i * ((w - 100) / 8);
        const drop = (i % 2 === 0 ? 34 : 20) + Math.sin(time * 2.5 + i) * 3;
        ctx.beginPath(); ctx.moveTo(sx, y0); ctx.lineTo(sx, y0 + drop); ctx.stroke();
        G.Art.drawStar(ctx, sx, y0 + drop + 5, 5, 10, 4.5, '#fde047', '#b45309');
      }
    } else if (id === 'cloud_moon_light') {
      for (let i = 0; i < 5; i++) {
        const cx = x0 + 90 + i * ((w - 180) / 4);
        const cy = y0 + 24 + Math.sin(time * 2 + i) * 3;
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, y0); ctx.lineTo(cx, cy - 8); ctx.stroke();
        if (i % 2 === 0) {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(cx - 10, cy, 11, 0, Math.PI * 2); ctx.arc(cx, cy - 4, 13, 0, Math.PI * 2); ctx.arc(cx + 11, cy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    } else if (id === 'golden_lanterns') {
      for (let i = 0; i < 6; i++) {
        const lx = x0 + 80 + i * ((w - 160) / 5);
        const ly = y0 + 26 + Math.sin(time * 2.8 + i) * 3;
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, ly - 10); ctx.stroke();
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath(); ctx.arc(lx, ly + 4, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.4;
        G.Art.drawRoundedRect(ctx, lx - 10, ly - 10, 20, 26, 8); ctx.fill(); ctx.stroke();
      }
    } else if (id === 'legend_aurora_chandelier') {
      // Cascading Rainbow Diamond Chandelier across ceiling!
      const cols = ['#fb7185', '#fde047', '#34d399', '#38bdf8', '#c084fc'];
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      for (let s = 0; s < swags; s++) {
        const sx = x0 + s * segW;
        ctx.beginPath(); ctx.moveTo(sx, y0 + 2); ctx.quadraticCurveTo(sx + segW / 2, y0 + 36, sx + segW, y0 + 2); ctx.stroke();
        for (let b = 1; b <= 3; b++) {
          const u = b / 4;
          const bx = sx + segW * u;
          const by = y0 + 2 + 4 * u * (1 - u) * 34;
          const col = cols[(s * 3 + b) % cols.length];
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(bx, by); ctx.lineTo(bx + 8, by + 11); ctx.lineTo(bx, by + 22); ctx.lineTo(bx - 8, by + 11); ctx.closePath();
          ctx.fill();
          G.Art.drawStar(ctx, bx, by + 11, 4, 6 + Math.sin(time * 6 + b) * 1.5, 2.2, '#ffffff');
        }
      }
    } else {
      // fairy_basic warm bulbs
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.2;
      const cols = ['#fde047', '#fda4af', '#7dd3fc', '#c4b5fd', '#86efac'];
      for (let s = 0; s < swags; s++) {
        const sx = x0 + s * segW;
        ctx.beginPath(); ctx.moveTo(sx, y0 + 4); ctx.quadraticCurveTo(sx + segW / 2, y0 + 26, sx + segW, y0 + 4); ctx.stroke();
        for (let b = 1; b <= 4; b++) {
          const u = b / 5;
          const bx = sx + segW * u;
          const by = y0 + 4 + 4 * u * (1 - u) * 22;
          ctx.fillStyle = cols[(s * 4 + b) % cols.length];
          ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 4 + s * 2 + b);
          ctx.beginPath(); ctx.arc(bx, by + 3, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawWallArt(ctx, id, leftX, rightX, y, time) {
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    if (id === 'family_frame') {
      // Left: Happy Harong Family Portrait! Right: Golden Sun Frame!
      ctx.save(); ctx.translate(leftX, y);
      ctx.fillStyle = '#fde68a'; G.Art.drawRoundedRect(ctx, -40, -30, 80, 60, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-33, -23, 66, 46);
      // Mini Mom, Harong, Dad silhouettes!
      ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(-16, -2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(16, -2, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(0, 4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      G.Art.drawHeart(ctx, 0, -14, 6, '#fb7185');
      ctx.restore();
      ctx.save(); ctx.translate(rightX, y);
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -32, -26, 64, 52, 10); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 0, 0, 5, 14, 6, '#fde047', '#b45309');
      ctx.restore();
    } else if (id === 'cat_clock') {
      ctx.save(); ctx.translate(leftX, y);
      ctx.fillStyle = '#fef3c7'; G.Art.drawRoundedRect(ctx, -32, -26, 64, 52, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(rightX, y);
      // Pendulum wagging cat tail!
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(Math.sin(time * 5) * 14, 42); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.moveTo(-20, -16); ctx.lineTo(-22, -34); ctx.lineTo(-6, -22); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(20, -16); ctx.lineTo(22, -34); ctx.lineTo(6, -22); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.moveTo(0, 0); ctx.lineTo(9, 4); ctx.stroke();
      ctx.restore();
    } else if (id === 'plush_shelf') {
      [leftX, rightX].forEach((sx, idx) => {
        ctx.save(); ctx.translate(sx, y + 6);
        ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -46, 0, 92, 12, 5); ctx.fill(); ctx.stroke();
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(idx === 0 ? '🧸🪴⭐' : '🐰📚💐', 0, -6);
        ctx.restore();
      });
    } else if (id === 'star_map') {
      [leftX, rightX].forEach((sx, idx) => {
        ctx.save(); ctx.translate(sx, y);
        ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5;
        G.Art.drawRoundedRect(ctx, -42, -28, 84, 56, 10); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(186,230,253,0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-26, 6); ctx.lineTo(-8, -10); ctx.lineTo(10, 4); ctx.lineTo(26, -12); ctx.stroke();
        [[-26, 6], [-8, -10], [10, 4], [26, -12]].forEach(([px, py]) => G.Art.drawStar(ctx, px, py, 4, 5, 2, idx === 0 ? '#fde047' : '#f472b6'));
        ctx.restore();
      });
    } else if (id === 'royal_mirror') {
      [leftX, rightX].forEach((sx) => {
        ctx.save(); ctx.translate(sx, y);
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 2, 28, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.ellipse(0, 2, 20, 27, 0, 0, Math.PI * 2); ctx.fill();
        G.Art.drawStar(ctx, -6, -8, 4, 6, 2.5, '#ffffff');
        // Mini crown on mirror top
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(-15, -44); ctx.lineTo(-5, -36); ctx.lineTo(0, -46); ctx.lineTo(5, -36); ctx.lineTo(15, -44); ctx.lineTo(12, -32); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
    } else if (id === 'legend_card_frame') {
      // Left: Ornate Museum Frame displaying the Player's ACTUAL Personalized Legend Card!!
      ctx.save(); ctx.translate(leftX, y);
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, -56, -38, 112, 76, 12); ctx.fill(); ctx.stroke();
      if (G.WorldArt && G.WorldArt.drawLegendCard) {
        G.WorldArt.drawLegendCard(ctx, 0, 0, G.state, time, { scale: 0.25, noGlow: true });
      }
      ctx.restore();
      // Right: Golden 3-Rainbow Trophy Plaque!
      ctx.save(); ctx.translate(rightX, y);
      ctx.fillStyle = '#312e81'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5;
      G.Art.drawRoundedRect(ctx, -44, -30, 88, 60, 12); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 0, -4, 5, 16, 7, '#fde047', '#b45309');
      ctx.fillStyle = '#fef08a'; ctx.font = '900 11px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('👑 VIP', 0, 22);
      ctx.restore();
    } else {
      // heart_clock default
      ctx.save(); ctx.translate(leftX, y);
      ctx.fillStyle = '#fde68a'; G.Art.drawRoundedRect(ctx, -32, -26, 64, 52, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff1f2'; ctx.fillRect(-25, -19, 50, 38);
      G.Art.drawHeart(ctx, 0, 2, 13, '#fb7185');
      ctx.restore();
      ctx.save(); ctx.translate(rightX, y);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13); ctx.moveTo(0, 0); ctx.lineTo(10, 4); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Renders an ultra-cozy 2.5D/2D Multi-Room Interior with Y-sorted actors (Harong, Pet, Neighbors)!
   */
  function drawHouseRoom2D(ctx, house, roomId, time, actors = [], opts = {}) {
    const W = 1280;
    const H = 720;
    const targetW = opts.width || ctx.canvas.width;
    const targetH = opts.height || ctx.canvas.height;
    const rid = roomId || (house && house.activeRoom) || 'living';
    const layout = getRoomLayout(house, rid);
    const cfg = layout.cfg;

    // Snug cozy room bounds inside warm cutaway dollhouse frame!
    const rx = 74;
    const ry = 76;
    const rw = 1132;
    const wallH = 200;
    const floorY = ry + wallH; // 276
    const floorH = 392; // 276..668

    ctx.save();
    ctx.scale(targetW / W, targetH / H);

    // 1. Warm storybook dollhouse outer surround (makes room feel super snug & cozy!)
    const bgG = ctx.createLinearGradient(0, 0, 0, H);
    bgG.addColorStop(0, '#fef3c7');
    bgG.addColorStop(1, '#fed7aa');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, W, H);

    // Rounded thick wooden dollhouse outer shell
    ctx.fillStyle = '#92400e';
    G.Art.drawRoundedRect(ctx, rx - 14, ry - 14, rw + 28, wallH + floorH + 28, 28);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Clip inner room cavity cleanly!
    ctx.save();
    G.Art.drawRoundedRect(ctx, rx, ry, rw, wallH + floorH, 20);
    ctx.clip();

    // 2. Back Wall + Floor!
    drawWallpaper(ctx, cfg.wallpaper, rx, ry, rw, wallH, time);
    drawFloor(ctx, cfg.floor, rx, floorY, rw, floorH, time);

    // Cozy angled side walls for warm 2D enclosed room feel!
    ctx.fillStyle = 'rgba(255, 251, 235, 0.35)';
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + 28, floorY); ctx.lineTo(rx, ry + wallH + floorH); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(rx + rw, ry); ctx.lineTo(rx + rw - 28, floorY); ctx.lineTo(rx + rw, ry + wallH + floorH); ctx.closePath(); ctx.fill();

    // 3. Back Wall Cozy Details: Customizable Ceiling Lights, Window + Sunbeam, & Customizable Wall Art!
    drawCeilingLight(ctx, cfg.light || 'fairy_basic', rx + 20, ry + 6, rw - 40, time);
    drawWindow(ctx, cfg.window, 640, ry + 96, time);

    // Warm diagonal golden sunbeam pouring from window onto the 2D floor!
    ctx.save();
    const beam = ctx.createLinearGradient(640, ry + 140, 640, floorY + 230);
    beam.addColorStop(0, 'rgba(254, 249, 195, 0.32)');
    beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(570, ry + 145); ctx.lineTo(710, ry + 145);
    ctx.lineTo(800, floorY + 220); ctx.lineTo(480, floorY + 220);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    drawWallArt(ctx, cfg.wallart || 'heart_clock', 415, 865, ry + 86, time);

    const light = ctx.createRadialGradient(550, 290, 120, 640, 320, 630);
    light.addColorStop(0, 'rgba(255,251,216,.09)');
    light.addColorStop(.74, 'rgba(165,80,48,.03)');
    light.addColorStop(1, 'rgba(77,34,80,.23)');
    ctx.fillStyle = light;
    ctx.fillRect(rx, ry, rw, wallH + floorH);

    // 4. Y-SORTED 2D PROPS + ACTORS (Harong, Pet, Visiting Neighbors!)
    const drawables = [];
    for (const p of layout.props) {
      drawables.push({ y: p.y, render: () => p.draw(ctx, time) });
    }
    for (const a of actors) {
      drawables.push(a);
    }
    if (opts.drawMiniDalsu) {
      drawables.push({
        y: 560,
        render: () => {
          G.Art.drawDalsu(ctx, 480, 560, {
            state: G.state, time, scale: 1.15, facing: 1, expression: opts.dalsuExpr || 'happy'
          });
        }
      });
    }
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.render();

    // Garden butterflies if in Room 4!
    if (rid === 'garden') {
      [0, 1, 2].forEach((i) => {
        const bx = 340 + i * 290 + Math.sin(time * 1.8 + i * 2) * 58;
        const by = 410 + Math.cos(time * 2.6 + i) * 42;
        const fl = Math.abs(Math.sin(time * 14 + i)) * 7 + 3;
        ctx.fillStyle = i === 0 ? '#f472b6' : i === 1 ? '#fde047' : '#38bdf8';
        ctx.beginPath(); ctx.ellipse(bx - 5, by, fl, 6, -0.3, 0, Math.PI * 2); ctx.ellipse(bx + 5, by, fl, 6, 0.3, 0, Math.PI * 2); ctx.fill();
      });
    }

    ctx.restore(); // end inner room clip
    ctx.restore(); // end scaling
  }

  // Backward-compatible wrapper used by InteriorShopScene live preview!
  function drawHouseRoom(ctx, house, time, opts = {}) {
    drawHouseRoom2D(ctx, house, opts.roomId || (house && house.activeRoom) || 'living', time, [], opts);
  }

  function drawChefHat(ctx, x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(-16, -24, 15, 0, Math.PI * 2); ctx.arc(0, -30, 18, 0, Math.PI * 2); ctx.arc(16, -24, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fffbeb'; G.Art.drawRoundedRect(ctx, -22, -16, 44, 18, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185'; ctx.fillRect(-20, -4, 40, 5);
    ctx.restore();
  }

  function drawDish(ctx, dishId, x, y, scale = 1, time = 0, biteProgress = 0) {
    ctx.save();
    ctx.translate(x, y);
    const eatScale = Math.max(0.18, 1 - biteProgress * 0.78);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2; ctx.lineJoin = 'round';
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 18, 58, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f9a8d4'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 18, 46, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.save();
    ctx.translate(0, 14); ctx.scale(eatScale, eatScale); ctx.translate(0, -14);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3.2;

    if (dishId === 'strawberry_cake') {
      ctx.fillStyle = '#fffdf7'; G.Art.drawRoundedRect(ctx, -36, -32, 72, 48, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8'; ctx.fillRect(-34, -10, 68, 10);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(-36, -32); ctx.lineTo(36, -32); ctx.lineTo(36, -16);
      ctx.quadraticCurveTo(22, -6, 12, -18); ctx.quadraticCurveTo(0, -6, -12, -18); ctx.quadraticCurveTo(-24, -6, -36, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
      [-18, 0, 18].forEach((sx, i) => {
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(sx, i === 1 ? -40 : -36, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#22c55e'; ctx.fillRect(sx - 4, (i === 1 ? -40 : -36) - 10, 8, 4);
      });
    } else if (dishId === 'peach_pancake') {
      [6, -8, -22].forEach((py) => { ctx.fillStyle = '#fcd34d'; ctx.beginPath(); ctx.ellipse(0, py, 40, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(0, -24, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.arc(-12, -32, 9, 0, Math.PI * 2); ctx.arc(10, -32, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(-7, -38, 14, 9); ctx.strokeRect(-7, -38, 14, 9);
    } else if (dishId === 'star_pudding') {
      const wobble = Math.sin(time * 9) * 3;
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.moveTo(-34, 16); ctx.lineTo(-24 + wobble, -28); ctx.lineTo(24 + wobble, -28); ctx.lineTo(34, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.ellipse(wobble, -26, 24, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, wobble, -40, 5, 11, 5, '#fde047', '#b45309');
    } else if (dishId === 'choco_donut') {
      ctx.fillStyle = '#fdba74'; ctx.beginPath(); ctx.ellipse(0, -6, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(0, -10, 38, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, -8, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      [[-20, -16, '#fb7185'], [20, -15, '#38bdf8'], [0, -24, '#fde047'], [-14, 2, '#34d399'], [16, 1, '#f472b6']].forEach(([sx, sy, c]) => { G.Art.drawStar(ctx, sx, sy, 4, 5, 2.2, c); });
    } else if (dishId === 'honey_parfait') {
      ctx.fillStyle = 'rgba(224,242,254,0.85)'; ctx.beginPath(); ctx.moveTo(-26, -26); ctx.lineTo(26, -26); ctx.lineTo(14, 12); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(-10, -32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(10, -32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(0, -48, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(14, -64, 7, 30); ctx.strokeRect(14, -64, 7, 30);
      G.Art.drawStar(ctx, -18, -50, 4, 7, 3, '#fde047');
    } else if (dishId === 'legend_rainbow_cake') {
      // Spectacular 4-Tier Legend Rainbow Crown Cake!
      ctx.fillStyle = '#fb7185'; G.Art.drawRoundedRect(ctx, -44, -8, 88, 24, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; G.Art.drawRoundedRect(ctx, -36, -28, 72, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#34d399'; G.Art.drawRoundedRect(ctx, -28, -46, 56, 20, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8'; G.Art.drawRoundedRect(ctx, -20, -62, 40, 18, 6); ctx.fill(); ctx.stroke();
      // Gleaming Diamond Crown on top!
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(-16, -62); ctx.lineTo(-20, -80); ctx.lineTo(-7, -70); ctx.lineTo(0, -84); ctx.lineTo(7, -70); ctx.lineTo(20, -80); ctx.lineTo(16, -62); ctx.closePath(); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, -38, -48 + Math.sin(time * 7) * 3, 5, 8, 3.5, '#fef08a', '#b45309');
      G.Art.drawStar(ctx, 38, -44 + Math.cos(time * 7) * 3, 5, 8, 3.5, '#f472b6', '#ffffff');
    } else {
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -40, -10, 80, 26, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd'; G.Art.drawRoundedRect(ctx, -30, -32, 60, 24, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -20, -52, 40, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(-14, -52); ctx.lineTo(-18, -68); ctx.lineTo(-6, -60); ctx.lineTo(0, -72); ctx.lineTo(6, -60); ctx.lineTo(18, -68); ctx.lineTo(14, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, -34, -44, 4, 7, 3, '#fde047');
      G.Art.drawStar(ctx, 34, -42, 4, 7, 3, '#fb7185');
    }
    ctx.restore();
    ctx.restore();
  }

  function drawDesigner(ctx, x, y, time, scale = 1, mood = 'welcome') {
    const isCheer = mood === 'cheer';
    const isSparkle = mood === 'sparkle';
    const isShy = mood === 'shy';
    const bob = isCheer
      ? Math.abs(Math.sin(time * 9.5)) * -7
      : isSparkle
        ? Math.sin(time * 7) * -4
        : Math.sin(time * 3.6) * -2.2;
    const earWiggle = isCheer ? Math.sin(time * 12) * 0.16 : isSparkle ? Math.sin(time * 8) * 0.1 : Math.sin(time * 3) * 0.04;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';

    // Soft studio glow behind Designer Mimi when excited/cheering!
    if (isCheer || isSparkle) {
      ctx.fillStyle = isCheer ? 'rgba(251, 113, 133, 0.22)' : 'rgba(250, 204, 21, 0.24)';
      ctx.beginPath(); ctx.arc(0, -16, 46 + Math.sin(time * 8) * 3, 0, Math.PI * 2); ctx.fill();
    }

    // Pastel Cream Blouse + Lavender-Pink Artist Apron with Golden Bow!
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(20, -2); ctx.lineTo(27, 36); ctx.lineTo(-27, 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c4b5fd';
    G.Art.drawRoundedRect(ctx, -15, 4, 30, 31, 6); ctx.fill(); ctx.stroke();
    // Cute golden ribbon bow on apron chest!
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(-9, 3); ctx.lineTo(-9, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(9, 3); ctx.lineTo(9, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(0, 8, 3.2, 0, Math.PI * 2); ctx.fill();

    // Expressive Animated Arms (Cheer up / Paintbrush wave!)
    const armWave = Math.sin(time * (isCheer ? 12 : 5)) * 5;
    ctx.fillStyle = '#ffedd5';
    if (isCheer) {
      ctx.beginPath(); ctx.ellipse(-26, -6 - armWave * 0.4, 7, 13, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(26, -6 + armWave * 0.4, 7, 13, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(-23, 12, 7, 11, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Artist Palette & Paintbrush in right hand!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(27, 12 + armWave * 0.25, 14, 10, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ['#fb7185', '#fde047', '#38bdf8', '#34d399'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(20 + i * 4.8, 11 + armWave * 0.25 + (i % 2) * 3.5, 2.7, 0, Math.PI * 2); ctx.fill();
      });
    }

    // Long Wiggling Bunny Ears!
    [-11, 11].forEach((ex, idx) => {
      ctx.save();
      ctx.translate(ex, -42);
      ctx.rotate((idx === 0 ? -0.18 : 0.18) + (idx === 0 ? -earWiggle : earWiggle));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -14, 7.5, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(0, -13, 4, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    // Cute Bunny Head & Soft Hair Bangs!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, -23, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rosy glowing cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
    ctx.beginPath(); ctx.ellipse(-12, -17, 4.8, 3, 0, 0, Math.PI * 2); ctx.ellipse(12, -17, 4.8, 3, 0, 0, Math.PI * 2); ctx.fill();

    // Stylish Artist Beret Hat tilted with Golden Star Brooch!
    ctx.save();
    ctx.translate(4, -41);
    ctx.rotate(0.18);
    ctx.fillStyle = '#ec4899';
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#be185d';
    ctx.fillRect(-2, -12, 4, 5);
    G.Art.drawStar(ctx, -9, -1, 5, 6, 2.8, '#fde047', '#92400e');
    ctx.restore();

    // Expressive Mood Eyes & Round Designer Glasses!
    ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.1;
    ctx.beginPath(); ctx.arc(-8, -23, 6.2, 0, Math.PI * 2); ctx.arc(8, -23, 6.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1.8, -23); ctx.lineTo(1.8, -23); ctx.stroke();

    if (isCheer) {
      // Joyous happy crescent eyes!
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(-8, -22, 3.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -22, 3.8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (isSparkle) {
      // Sparkling star-eyes!
      G.Art.drawStar(ctx, -8, -23, 4, 4.5, 2, '#f59e0b');
      G.Art.drawStar(ctx, 8, -23, 4, 4.5, 2, '#f59e0b');
    } else if (isShy) {
      // Cute encouraging wink!
      ctx.fillStyle = OUTLINE; ctx.beginPath(); ctx.arc(-8, -23, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(8, -22, 3.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      // Big bright friendly bunny eyes with white shine dots!
      ctx.fillStyle = OUTLINE;
      ctx.beginPath(); ctx.arc(-8, -23, 2.9, 0, Math.PI * 2); ctx.arc(8, -23, 2.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-9, -24.2, 1.1, 0, Math.PI * 2); ctx.arc(7, -24.2, 1.1, 0, Math.PI * 2); ctx.fill();
    }

    // Adorable Smile!
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
    if (isCheer || isSparkle) {
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.arc(0, -16, 5.5, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, -16, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }

    // Floating Celebration Hearts & Sparkles around Mimi!
    if (isCheer) {
      G.Art.drawHeart(ctx, -32, -38 + Math.sin(time * 8) * 4, 8, '#fb7185');
      G.Art.drawStar(ctx, 32, -40 + Math.cos(time * 8) * 4, 5, 8, 3.5, '#fde047', '#b45309');
    } else if (isSparkle) {
      G.Art.drawStar(ctx, -30, -34 + Math.sin(time * 7) * 4, 4, 8, 3.2, '#fde047', '#d97706');
      G.Art.drawStar(ctx, 30, -28 + Math.cos(time * 7) * 4, 4, 7, 3, '#38bdf8');
    }
    ctx.restore();
  }

  function drawInteriorThumb(ctx, catId, item, time = 0) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    if (catId === 'wallpaper') {
      drawWallpaper(ctx, item.id, 0, 0, w, h, time);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(2, 2, w - 4, h - 4);
    } else if (catId === 'floor') {
      drawFloor(ctx, item.id, 0, 0, w, h, time);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3; ctx.strokeRect(2, 2, w - 4, h - 4);
    } else if (catId === 'bed') {
      ctx.scale(0.54, 0.54);
      drawBed(ctx, item.id, w * 0.92, h * 1.48, time, 1.0);
    } else if (catId === 'window') {
      ctx.scale(0.56, 0.56);
      drawWindow(ctx, item.id, w * 0.9, h * 0.94, time);
    } else if (catId === 'furniture') {
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 22, 9, '#fde047', '#b45309');
      } else {
        ctx.scale(0.60, 0.60);
        drawFurniture(ctx, item.id, w * 0.83, h * 1.56, time, 1.0);
      }
    } else if (catId === 'decor') {
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 22, 9, '#fde047', '#b45309');
      } else {
        ctx.scale(0.58, 0.58);
        drawDecor(ctx, item.id, w * 0.86, h * 1.62, time, 1.0);
      }
    } else if (catId === 'light') {
      ctx.scale(0.42, 0.42);
      drawCeilingLight(ctx, item.id, 10, 86, w * 2.25, time);
    } else if (catId === 'wallart') {
      ctx.scale(0.78, 0.78);
      drawWallArt(ctx, item.id, w * 0.40, w * 0.90, h * 0.65, time);
    } else if (catId === 'rooms') {
      // Miniature Room Expansion Preview!
      const tempHouse = Object.assign({}, G.state ? G.state.house : {}, { activeRoom: item.id });
      drawHouseRoom2D(ctx, tempHouse, item.id, time, [], { width: w, height: h });
    } else if (catId === 'pets') {
      // Transparent background (matches outfits/wings/accessories seamlessly in Dark Mode!)
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 20, 9, '#cbd5e1', '#64748b');
      } else {
        drawPet(ctx, item.id, w * 0.46, h * 0.84, { time, scale: 1.55, facing: 1, happy: true, petAccessory: 'none' });
      }
    } else if (catId === 'pet_acc') {
      // Clear preview of the pet dress-up item worn on the player's active pet (or cute puppy)!
      const demoPet = (G.state && G.state.pet && G.state.pet !== 'none') ? G.state.pet : 'cloud_pup';
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 20, 9, '#cbd5e1', '#64748b');
      } else {
        drawPet(ctx, demoPet, w * 0.46, h * 0.88, { time, scale: 1.65, facing: 1, happy: false, petAccessory: item.id });
      }
    }
    ctx.restore();
  }

  G.HomeArt = {
    drawHouseRoom,
    drawHouseRoom2D,
    getRoomLayout,
    drawPet,
    drawPetAccessory,
    drawDesigner,
    drawInteriorThumb,
    drawKitchenCounter,
    drawChefHat,
    drawDish
  };
})(window.DalsuGame);
