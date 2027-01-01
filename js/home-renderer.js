window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const OUTLINE = '#334155';

  function drawWallpaper(ctx, id, w, wallH, time) {
    ctx.save();
    if (id === 'pink_ribbon') {
      ctx.fillStyle = '#fff1f2';
      ctx.fillRect(0, 0, w, wallH);
      ctx.fillStyle = '#ffe4e6';
      for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 32, wallH);
      // Cute floating pink bow pattern
      for (let x = 48; x < w; x += 140) {
        for (let y = 64; y < wallH - 30; y += 115) {
          ctx.fillStyle = '#fda4af';
          ctx.beginPath();
          ctx.ellipse(x - 10, y, 10, 6, -0.2, 0, Math.PI * 2);
          ctx.ellipse(x + 10, y, 10, 6, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fb7185';
          ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (id === 'sky_cloud') {
      const g = ctx.createLinearGradient(0, 0, 0, wallH);
      g.addColorStop(0, '#7dd3fc');
      g.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, wallH);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      [[140, 120, 1], [440, 95, 0.9], [780, 145, 1.1], [1080, 105, 0.95]].forEach(([cx, cy, s]) => {
        const dx = cx + Math.sin(time * 0.6 + cx) * 12;
        ctx.beginPath();
        ctx.arc(dx, cy, 28 * s, 0, Math.PI * 2);
        ctx.arc(dx + 28 * s, cy - 10 * s, 34 * s, 0, Math.PI * 2);
        ctx.arc(dx + 58 * s, cy, 26 * s, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (id === 'mint_garden') {
      ctx.fillStyle = '#ecfdf5';
      ctx.fillRect(0, 0, w, wallH);
      ctx.fillStyle = '#d1fae5';
      for (let x = 0; x < w; x += 80) ctx.fillRect(x, 0, 38, wallH);
      for (let x = 58; x < w; x += 130) {
        for (let y = 78; y < wallH - 35; y += 110) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#f9a8d4' : '#fde047';
          for (let k = 0; k < 5; k++) {
            const a = (k * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (id === 'star_galaxy') {
      const g = ctx.createLinearGradient(0, 0, 0, wallH);
      g.addColorStop(0, '#1e1b4b');
      g.addColorStop(0.55, '#312e81');
      g.addColorStop(1, '#581c87');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, wallH);
      for (let i = 0; i < 34; i++) {
        const sx = (i * 197 + 40) % w;
        const sy = (i * 89 + 30) % (wallH - 40);
        const tw = 0.55 + 0.45 * Math.sin(time * 3.5 + i);
        ctx.globalAlpha = tw;
        G.Art.drawStar(ctx, sx, sy, 4, i % 3 === 0 ? 9 : 5, 2.5, i % 2 === 0 ? '#fef08a' : '#bae6fd');
      }
      ctx.globalAlpha = 1;
    } else if (id === 'royal_gold') {
      const g = ctx.createLinearGradient(0, 0, 0, wallH);
      g.addColorStop(0, '#fce7f3');
      g.addColorStop(1, '#fef3c7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, wallH);
      // Golden wainscoting arches
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      for (let x = 20; x < w; x += 160) {
        ctx.beginPath();
        ctx.arc(x + 70, 140, 56, Math.PI, 0);
        ctx.lineTo(x + 126, wallH - 18);
        ctx.lineTo(x + 14, wallH - 18);
        ctx.closePath();
        ctx.stroke();
        G.Art.drawStar(ctx, x + 70, 118, 5, 11, 5, '#facc15', '#b45309');
      }
    } else {
      // cream default
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, w, wallH);
      ctx.fillStyle = '#fef3c7';
      for (let x = 0; x < w; x += 90) ctx.fillRect(x, 0, 42, wallH);
    }

    // Cozy wall trim baseboard
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.fillRect(0, wallH - 18, w, 20);
    ctx.beginPath();
    ctx.moveTo(0, wallH - 18); ctx.lineTo(w, wallH - 18);
    ctx.moveTo(0, wallH + 2); ctx.lineTo(w, wallH + 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloor(ctx, id, w, wallH, h) {
    ctx.save();
    const floorH = h - wallH;
    if (id === 'pastel_tile') {
      const sz = 56;
      for (let y = wallH; y < h; y += sz) {
        for (let x = 0; x < w; x += sz) {
          const even = ((Math.floor(x / sz) + Math.floor((y - wallH) / sz)) % 2) === 0;
          ctx.fillStyle = even ? '#d1fae5' : '#fef9c3';
          ctx.fillRect(x, y, sz, sz);
        }
      }
    } else if (id === 'star_marble') {
      const g = ctx.createLinearGradient(0, wallH, w, h);
      g.addColorStop(0, '#e0e7ff');
      g.addColorStop(0.5, '#f5f3ff');
      g.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = g;
      ctx.fillRect(0, wallH, w, floorH);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += 96) {
        ctx.beginPath(); ctx.moveTo(x, wallH); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = wallH; y < h; y += 54) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      [210, 560, 880, 1140].forEach((sx) => G.Art.drawStar(ctx, sx, wallH + 115, 4, 9, 3.5, '#fde047'));
    } else {
      // Warm wood planks (base for wood, pink_carpet, cloud_rug)
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, wallH, w, floorH);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      for (let y = wallH + 34; y < h; y += 36) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 90; x < w; x += 150) {
        ctx.beginPath(); ctx.moveTo(x, wallH); ctx.lineTo(x - 30, h); ctx.stroke();
      }
    }

    // Center Rug overlays for pink_carpet & cloud_rug!
    if (id === 'pink_carpet') {
      ctx.fillStyle = '#fbcfe8';
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(w / 2, wallH + floorH * 0.52, 340, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      G.Art.drawHeart(ctx, w / 2, wallH + floorH * 0.54, 34, '#f472b6');
    } else if (id === 'cloud_rug') {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 4;
      const cy = wallH + floorH * 0.52;
      ctx.beginPath();
      ctx.ellipse(w / 2, cy, 310, 58, 0, 0, Math.PI * 2);
      ctx.ellipse(w / 2 - 220, cy + 8, 95, 42, 0, 0, Math.PI * 2);
      ctx.ellipse(w / 2 + 220, cy + 8, 95, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWindow(ctx, id, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;

    if (id === 'heart_win') {
      // Pink heart window frame!
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(0, 66);
      ctx.bezierCurveTo(-110, 5, -90, -88, 0, -34);
      ctx.bezierCurveTo(90, -88, 110, 5, 0, 66);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-28, -22, 14, 0, Math.PI * 2); ctx.arc(-10, -28, 16, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'rainbow_win') {
      // Arched window with rainbow outside!
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.arc(0, -10, 82, Math.PI, 0);
      ctx.lineTo(82, 68);
      ctx.lineTo(-82, 68);
      ctx.closePath();
      ctx.fill();
      // Rainbow arcs inside clip
      ctx.save();
      ctx.clip();
      const cols = ['#fb7185', '#fb923c', '#fde047', '#4ade80', '#38bdf8'];
      cols.forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(0, 68, 72 - i * 9, Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, -10, 82, Math.PI, 0);
      ctx.lineTo(82, 68);
      ctx.lineTo(-82, 68);
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    } else if (id === 'moon_lamp') {
      // Starry night round window + hanging glowing crescent moon lamp!
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 8;
      ctx.stroke();
      // Glowing Crescent Moon
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(-8, -6, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath(); ctx.arc(6, -12, 26, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 28, -22, 4, 9, 3.8, '#fde047');
      G.Art.drawStar(ctx, 18, 28, 4, 6, 2.5, '#bae6fd');
      // Hanging star pendant
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -140); ctx.lineTo(0, -76); ctx.stroke();
      G.Art.drawStar(ctx, 0, -96 + Math.sin(time * 3) * 3, 5, 14, 6, '#fef08a', '#b45309');
    } else if (id === 'chandelier') {
      // Palace window with velvet pink curtains + sparkling golden chandelier above!
      ctx.fillStyle = '#e0f2fe';
      G.Art.drawRoundedRect(ctx, -84, -66, 168, 134, 14);
      ctx.fill(); ctx.stroke();
      // Velvet curtains
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-92, -70); ctx.lineTo(-42, -70);
      ctx.quadraticCurveTo(-58, 10, -92, 68); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(92, -70); ctx.lineTo(42, -70);
      ctx.quadraticCurveTo(58, 10, 92, 68); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Chandelier hanging above window!
      ctx.save();
      ctx.translate(0, -110);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -45); ctx.lineTo(0, 12);
      ctx.moveTo(-54, 10); ctx.quadraticCurveTo(0, 26, 54, 10);
      ctx.stroke();
      [-52, 0, 52].forEach((cx, idx) => {
        const tw = 0.7 + 0.3 * Math.sin(time * 6 + idx);
        ctx.fillStyle = `rgba(254, 240, 138, ${tw})`;
        ctx.beginPath(); ctx.arc(cx, 2, 12, 0, Math.PI * 2); ctx.fill();
        G.Art.drawStar(ctx, cx, 2, 4, 9, 3.5, '#ffffff', '#f59e0b');
      });
      ctx.restore();
    } else {
      // Basic sunny wooden window
      ctx.fillStyle = '#bae6fd';
      G.Art.drawRoundedRect(ctx, -78, -62, 156, 124, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-22, -16, 16, 0, Math.PI * 2); ctx.arc(0, -24, 20, 0, Math.PI * 2); ctx.arc(24, -14, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 8;
      G.Art.drawRoundedRect(ctx, -78, -62, 156, 124, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -62); ctx.lineTo(0, 62);
      ctx.moveTo(-78, 0); ctx.lineTo(78, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBed(ctx, id, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.6;
    ctx.lineJoin = 'round';

    if (id === 'berry_bed') {
      // Strawberry cake bed!
      ctx.fillStyle = '#f9a8d4';
      G.Art.drawRoundedRect(ctx, -118, -86, 26, 98, 10);
      ctx.fill(); ctx.stroke();
      // Cream cake mattress
      ctx.fillStyle = '#fffbeb';
      G.Art.drawRoundedRect(ctx, -98, -32, 206, 46, 12);
      ctx.fill(); ctx.stroke();
      // Pink strawberry icing blanket
      ctx.fillStyle = '#fb7185';
      G.Art.drawRoundedRect(ctx, -25, -34, 134, 48, 12);
      ctx.fill(); ctx.stroke();
      // Cute strawberries on headboard & quilt!
      [-105, 25, 72].forEach((sx, i) => {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(sx, i === 0 ? -92 : -10, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(sx - 5, (i === 0 ? -92 : -10) - 11, 10, 4);
      });
      // Pillow
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -92, -48, 58, 24, 10);
      ctx.fill(); ctx.stroke();
    } else if (id === 'cloud_bed') {
      // Puffy sky cloud bed!
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      [-86, -42, 6, 54, 96].forEach((cx, i) => {
        ctx.arc(cx, -12 - (i % 2) * 8, 34, 0, Math.PI * 2);
      });
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7dd3fc';
      G.Art.drawRoundedRect(ctx, -34, -36, 138, 44, 18);
      ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, 36, -14, 5, 11, 5, '#fef08a');
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -94, -46, 56, 24, 12);
      ctx.fill(); ctx.stroke();
    } else if (id === 'cat_sofa_bed') {
      // Yellow kitten bed with cat ears!
      ctx.fillStyle = '#fde047';
      G.Art.drawRoundedRect(ctx, -116, -86, 30, 98, 10);
      ctx.fill(); ctx.stroke();
      // Cat ears on headboard
      ctx.beginPath();
      ctx.moveTo(-114, -84); ctx.lineTo(-120, -112); ctx.lineTo(-98, -86);
      ctx.moveTo(-98, -86); ctx.lineTo(-86, -112); ctx.lineTo(-86, -84);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      G.Art.drawRoundedRect(ctx, -92, -32, 200, 46, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb923c';
      G.Art.drawRoundedRect(ctx, -20, -34, 128, 48, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      G.Art.drawRoundedRect(ctx, -86, -48, 56, 24, 10);
      ctx.fill(); ctx.stroke();
    } else if (id === 'princess_bed') {
      // Dream Pink Canopy Princess Bed with Golden Crown!
      // Canopy posts & drapes
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.moveTo(-112, -165); ctx.lineTo(106, -165);
      ctx.lineTo(118, -28); ctx.lineTo(90, -28);
      ctx.quadraticCurveTo(80, -118, 0, -130);
      ctx.quadraticCurveTo(-80, -118, -94, -28);
      ctx.lineTo(-118, -28); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Golden Crown on canopy top!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-26, -165); ctx.lineTo(-32, -192); ctx.lineTo(-12, -176);
      ctx.lineTo(0, -198); ctx.lineTo(12, -176); ctx.lineTo(32, -192); ctx.lineTo(26, -165);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Plush mattress & hot pink royal quilt
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -104, -32, 212, 46, 12);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      G.Art.drawRoundedRect(ctx, -28, -34, 136, 48, 12);
      ctx.fill(); ctx.stroke();
      G.Art.drawHeart(ctx, 42, -10, 12, '#fef08a');
      ctx.fillStyle = '#fce7f3';
      G.Art.drawRoundedRect(ctx, -96, -48, 60, 24, 10);
      ctx.fill(); ctx.stroke();
    } else {
      // Simple cozy starter bed
      ctx.fillStyle = '#d97706';
      G.Art.drawRoundedRect(ctx, -114, -76, 22, 88, 7);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -94, -30, 198, 42, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#93c5fd';
      G.Art.drawRoundedRect(ctx, -22, -32, 126, 44, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, -88, -44, 54, 22, 10);
      ctx.fill(); ctx.stroke();
    }
    // Bed legs
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-100, 12, 14, 16);
    ctx.fillRect(86, 12, 14, 16);
    ctx.restore();
  }

  function drawFurniture(ctx, id, x, y, time) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';

    if (id === 'berry_table') {
      // Cute pastel tea table with strawberry shortcake & juice!
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(-52, -46, 104, 14); ctx.strokeRect(-52, -46, 104, 14);
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(-40, -32, 10, 48); ctx.strokeRect(-40, -32, 10, 48);
      ctx.fillRect(30, -32, 10, 48); ctx.strokeRect(30, -32, 10, 48);
      // Strawberry cake
      ctx.fillStyle = '#ffffff';
      G.Art.drawRoundedRect(ctx, -24, -76, 36, 30, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-24, -64, 36, 7);
      ctx.beginPath(); ctx.arc(-6, -80, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Orange juice glass
      ctx.fillStyle = '#fb923c';
      G.Art.drawRoundedRect(ctx, 20, -68, 16, 22, 4); ctx.fill(); ctx.stroke();
    } else if (id === 'pink_vanity') {
      // Heart-mirror princess vanity + cute stool!
      ctx.fillStyle = '#fce7f3';
      G.Art.drawRoundedRect(ctx, -56, -54, 112, 24, 8); ctx.fill(); ctx.stroke();
      ctx.fillRect(-46, -30, 12, 46); ctx.strokeRect(-46, -30, 12, 46);
      ctx.fillRect(34, -30, 12, 46); ctx.strokeRect(34, -30, 12, 46);
      // Heart mirror on top!
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(-52, -88, -42, -138, 0, -108);
      ctx.bezierCurveTo(42, -138, 52, -88, 0, -56);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5; ctx.stroke();
      G.Art.drawStar(ctx, -12, -96, 4, 7, 3, '#ffffff');
    } else if (id === 'mini_bookshelf') {
      ctx.fillStyle = '#fcd34d';
      G.Art.drawRoundedRect(ctx, -56, -138, 112, 154, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-46, -126, 92, 40); ctx.strokeRect(-46, -126, 92, 40);
      ctx.fillRect(-46, -78, 92, 40); ctx.strokeRect(-46, -78, 92, 40);
      ctx.fillRect(-46, -30, 92, 36); ctx.strokeRect(-46, -30, 92, 36);
      const bCols = ['#fb7185', '#38bdf8', '#34d399', '#a78bfa', '#f59e0b'];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = bCols[i];
        ctx.fillRect(-40 + i * 17, -122, 14, 34); ctx.strokeRect(-40 + i * 17, -122, 14, 34);
        ctx.fillStyle = bCols[(i + 2) % 5];
        ctx.fillRect(-40 + i * 17, -74, 14, 34); ctx.strokeRect(-40 + i * 17, -74, 14, 34);
      }
    } else if (id === 'game_tv') {
      // Cozy TV Stand + Glowing Game TV + Mini DualShock 4 Controller!
      ctx.fillStyle = '#e2e8f0';
      G.Art.drawRoundedRect(ctx, -64, -42, 128, 56, 10); ctx.fill(); ctx.stroke();
      // TV Box
      ctx.fillStyle = '#334155';
      G.Art.drawRoundedRect(ctx, -58, -128, 116, 86, 12); ctx.fill(); ctx.stroke();
      // Animated mini game screen!
      ctx.fillStyle = '#38bdf8';
      G.Art.drawRoundedRect(ctx, -48, -118, 96, 66, 6); ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-48, -68, 96, 16);
      const miniX = -22 + Math.sin(time * 3.5) * 26;
      const miniY = -74 - Math.abs(Math.sin(time * 7)) * 16;
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath(); ctx.arc(miniX, miniY, 9, 0, Math.PI * 2); ctx.fill();
      G.Art.drawStar(ctx, 26, -96, 4, 7, 3, '#fde047');
      // Tiny cute DualShock 4 sitting on stand!
      ctx.fillStyle = '#1e293b';
      G.Art.drawRoundedRect(ctx, -20, -24, 40, 20, 8); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(10, -14, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-10, -14, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawDecor(ctx, id, x, y, time) {
    if (!id || id === 'none') return;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';

    if (id === 'teddy') {
      // Giant huggable Teddy Bear!
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.ellipse(-28, 2, 18, 12, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(28, 2, 18, 12, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.ellipse(0, -28, 34, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.ellipse(0, -24, 20, 22, 0, 0, Math.PI * 2); ctx.fill();
      // Ears & head
      ctx.fillStyle = '#d97706';
      ctx.beginPath(); ctx.arc(-28, -96, 13, 0, Math.PI * 2); ctx.arc(28, -96, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -76, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.beginPath(); ctx.ellipse(0, -68, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(-11, -80, 4, 0, Math.PI * 2); ctx.arc(11, -80, 4, 0, Math.PI * 2); ctx.arc(0, -71, 4, 0, Math.PI * 2); ctx.fill();
      // Pink bow
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.ellipse(-10, -48, 10, 6, 0, 0, Math.PI * 2); ctx.ellipse(10, -48, 10, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (id === 'flower_pot') {
      // Sparkling Flower Pot Tree!
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.moveTo(-28, -42); ctx.lineTo(28, -42); ctx.lineTo(20, 14); ctx.lineTo(-20, 14); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-5, -96, 10, 56);
      ctx.beginPath();
      ctx.arc(0, -108, 36, 0, Math.PI * 2);
      ctx.arc(-26, -92, 24, 0, Math.PI * 2);
      ctx.arc(26, -92, 24, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      [[-20, -112, '#fb7185'], [18, -108, '#fde047'], [0, -86, '#f472b6'], [-8, -126, '#ffffff']].forEach(([fx, fy, c]) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
      });
    } else if (id === 'cat_tower') {
      // Cozy Cat Tower with sleepy kitten!
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-44, 0, 88, 14); ctx.strokeRect(-44, 0, 88, 14);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-10, -108, 20, 108); ctx.strokeRect(-10, -108, 20, 108);
      ctx.fillStyle = '#fbcfe8';
      G.Art.drawRoundedRect(ctx, -40, -122, 80, 18, 8); ctx.fill(); ctx.stroke();
      // Sleepy kitten curled on top!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -134, 22, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, -142); ctx.lineTo(-20, -156); ctx.lineTo(-6, -146); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, -146); ctx.lineTo(18, -156); ctx.lineTo(16, -142); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.font = '800 13px sans-serif'; ctx.fillText('zzZ', 24, -148 + Math.sin(time * 3) * 3);
    } else if (id === 'balloons') {
      // Floating Rainbow Party Balloons!
      const bCols = ['#fb7185', '#fb923c', '#fde047', '#34d399', '#38bdf8'];
      const offs = [[-30, -110], [-14, -134], [4, -120], [24, -132], [32, -104]];
      offs.forEach(([bx, by], i) => {
        const bob = Math.sin(time * 3.5 + i) * 5;
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(bx * 0.5, by * 0.5, bx, by + bob); ctx.stroke();
        ctx.fillStyle = bCols[i]; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(bx, by + bob, 18, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      G.Art.drawStar(ctx, 0, 8, 5, 12, 5, '#facc15', '#b45309');
    } else if (id === 'trophy_shelf') {
      // Sparkling Golden Trophy & Capsule Display Case!
      ctx.fillStyle = '#fef3c7';
      G.Art.drawRoundedRect(ctx, -46, -132, 92, 146, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-38, -120, 76, 102); ctx.strokeRect(-38, -120, 76, 102);
      // Golden Trophy
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(0, -96, 16, 0, Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillRect(-5, -80, 10, 14); ctx.fillRect(-14, -68, 28, 6);
      // Mini colorful gacha capsules below!
      ['#fb7185', '#38bdf8', '#34d399'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(-20 + i * 20, -34, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      G.Art.drawStar(ctx, 28, -122, 4, 8, 3, '#fde047');
    }
    ctx.restore();
  }

  function drawWardrobeCloset(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.8;
    // Cute pastel pink & cream closet!
    ctx.fillStyle = '#fbcfe8';
    G.Art.drawRoundedRect(ctx, -78, -196, 156, 210, 16);
    ctx.fill(); ctx.stroke();
    // Double doors
    ctx.fillStyle = '#fff1f2';
    G.Art.drawRoundedRect(ctx, -66, -176, 60, 168, 10); ctx.fill(); ctx.stroke();
    G.Art.drawRoundedRect(ctx, 6, -176, 60, 168, 10); ctx.fill(); ctx.stroke();
    // Golden mirror panel on right door!
    ctx.fillStyle = '#e0f2fe';
    G.Art.drawRoundedRect(ctx, 16, -158, 40, 118, 14); ctx.fill(); ctx.stroke();
    G.Art.drawStar(ctx, 28, -132 + Math.sin(time * 3) * 3, 4, 7, 3, '#ffffff');
    // Heart knobs
    G.Art.drawHeart(ctx, -16, -92, 7, '#f472b6');
    G.Art.drawHeart(ctx, 14, -92, 7, '#f472b6');
    // Sign tag on top
    ctx.fillStyle = '#fef08a';
    G.Art.drawRoundedRect(ctx, -56, -226, 112, 32, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = '900 16px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✨ 내 옷장', 0, -204);
    ctx.restore();
  }

  function drawDoor(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#fcd34d';
    G.Art.drawRoundedRect(ctx, -46, -176, 92, 184, 18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.arc(0, -124, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(28, -76, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    G.Art.drawRoundedRect(ctx, -44, -210, 88, 28, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.font = '900 14px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🚪 마을로', 0, -191);
    ctx.restore();
  }

  function drawKitchenCounter(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    // Pastel mint & cream kitchen cabinet!
    ctx.fillStyle = '#fffdf7';
    G.Art.drawRoundedRect(ctx, -68, -74, 136, 86, 12);
    ctx.fill(); ctx.stroke();
    // Countertop surface
    ctx.fillStyle = '#fbcfe8';
    G.Art.drawRoundedRect(ctx, -74, -84, 148, 16, 8);
    ctx.fill(); ctx.stroke();
    // Cute mini oven window on front
    ctx.fillStyle = '#334155';
    G.Art.drawRoundedRect(ctx, -46, -54, 52, 46, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    G.Art.drawRoundedRect(ctx, -38, -46, 36, 30, 5);
    ctx.fill();
    // Cabinet drawers on right
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(16, -54, 40, 20); ctx.strokeRect(16, -54, 40, 20);
    ctx.fillRect(16, -28, 40, 20); ctx.strokeRect(16, -28, 40, 20);
    // Cute pink cooking pot on stove with gentle steam!
    ctx.fillStyle = '#fb7185';
    G.Art.drawRoundedRect(ctx, -42, -112, 48, 28, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fda4af';
    G.Art.drawRoundedRect(ctx, -46, -118, 56, 9, 4);
    ctx.fill(); ctx.stroke();
    // Steam puffs
    const st = (time * 22) % 24;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(-24, -124 - st, 6, 0, Math.PI * 2);
    ctx.arc(-10, -130 - ((st + 12) % 24), 5, 0, Math.PI * 2);
    ctx.fill();
    // Cute cake dome on right side of counter
    ctx.fillStyle = 'rgba(224,242,254,0.75)';
    ctx.beginPath(); ctx.arc(36, -84, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath(); ctx.arc(36, -92, 6, 0, Math.PI * 2); ctx.fill();
    // Kitchen sign badge
    ctx.fillStyle = '#fef08a';
    G.Art.drawRoundedRect(ctx, -46, -152, 92, 28, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#92400e';
    ctx.font = '900 14px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🍳 요리 주방', 0, -133);
    ctx.restore();
  }

  function drawChefHat(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    // Puffy top clouds of chef toque!
    ctx.beginPath();
    ctx.arc(-16, -24, 15, 0, Math.PI * 2);
    ctx.arc(0, -30, 18, 0, Math.PI * 2);
    ctx.arc(16, -24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hat band
    ctx.fillStyle = '#fffbeb';
    G.Art.drawRoundedRect(ctx, -22, -16, 44, 18, 5);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-20, -4, 40, 5);
    ctx.restore();
  }

  /**
   * Draws each of the 6 mouthwatering special cooked dishes on a pastel plate!
   */
  function drawDish(ctx, dishId, x, y, scale = 1, time = 0, biteProgress = 0) {
    ctx.save();
    ctx.translate(x, y);
    // Shrink smoothly as Dalsu eats bites!
    const eatScale = Math.max(0.18, 1 - biteProgress * 0.78);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';

    // Glossy pastel serving plate (stays full size while food shrinks!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 18, 58, 18, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f9a8d4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 18, 46, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Food scaled by remaining bites!
    ctx.save();
    ctx.translate(0, 14);
    ctx.scale(eatScale, eatScale);
    ctx.translate(0, -14);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;

    if (dishId === 'strawberry_cake') {
      ctx.fillStyle = '#fffdf7';
      G.Art.drawRoundedRect(ctx, -36, -32, 72, 48, 10);
      ctx.fill(); ctx.stroke();
      // Strawberry layer stripe
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(-34, -10, 68, 10);
      // Pink icing drips
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(-36, -32); ctx.lineTo(36, -32); ctx.lineTo(36, -16);
      ctx.quadraticCurveTo(22, -6, 12, -18);
      ctx.quadraticCurveTo(0, -6, -12, -18);
      ctx.quadraticCurveTo(-24, -6, -36, -16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glossy strawberries on top!
      [-18, 0, 18].forEach((sx, i) => {
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(sx, i === 1 ? -40 : -36, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(sx - 4, (i === 1 ? -40 : -36) - 10, 8, 4);
      });
    } else if (dishId === 'peach_pancake') {
      // 3 stacked fluffy golden pancakes!
      [6, -8, -22].forEach((py) => {
        ctx.fillStyle = '#fcd34d';
        ctx.beginPath(); ctx.ellipse(0, py, 40, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      // Honey drizzle & pink peach slices
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.ellipse(0, -24, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath(); ctx.arc(-12, -32, 9, 0, Math.PI * 2); ctx.arc(10, -32, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-7, -38, 14, 9); ctx.strokeRect(-7, -38, 14, 9);
    } else if (dishId === 'star_pudding') {
      const wobble = Math.sin(time * 9) * 3;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(-34, 16);
      ctx.lineTo(-24 + wobble, -28);
      ctx.lineTo(24 + wobble, -28);
      ctx.lineTo(34, 16);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Caramel top cap
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(wobble, -26, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, wobble, -40, 5, 11, 5, '#fde047', '#b45309');
    } else if (dishId === 'choco_donut') {
      ctx.fillStyle = '#fdba74';
      ctx.beginPath(); ctx.ellipse(0, -6, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glossy dark chocolate glaze
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.ellipse(0, -10, 38, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Donut center hole
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, -8, 13, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Colorful star sprinkles!
      [[-20, -16, '#fb7185'], [20, -15, '#38bdf8'], [0, -24, '#fde047'], [-14, 2, '#34d399'], [16, 1, '#f472b6']].forEach(([sx, sy, c]) => {
        G.Art.drawStar(ctx, sx, sy, 4, 5, 2.2, c);
      });
    } else if (dishId === 'honey_parfait') {
      // Tall parfait glass
      ctx.fillStyle = 'rgba(224,242,254,0.85)';
      ctx.beginPath();
      ctx.moveTo(-26, -26); ctx.lineTo(26, -26); ctx.lineTo(14, 12); ctx.lineTo(-14, 12); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Scoops of pink & vanilla ice cream!
      ctx.fillStyle = '#fbcfe8'; ctx.beginPath(); ctx.arc(-10, -32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(10, -32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(0, -48, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Golden honey sparkle & wafer stick
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(14, -64, 7, 30); ctx.strokeRect(14, -64, 7, 30);
      G.Art.drawStar(ctx, -18, -50, 4, 7, 3, '#fde047');
    } else {
      // royal_feast: 3-tier Rainbow Special Cake with Golden Crown!
      ctx.fillStyle = '#fbcfe8'; G.Art.drawRoundedRect(ctx, -40, -10, 80, 26, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd'; G.Art.drawRoundedRect(ctx, -30, -32, 60, 24, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a'; G.Art.drawRoundedRect(ctx, -20, -52, 40, 22, 6); ctx.fill(); ctx.stroke();
      // Golden Crown on top!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-14, -52); ctx.lineTo(-18, -68); ctx.lineTo(-6, -60);
      ctx.lineTo(0, -72); ctx.lineTo(6, -60); ctx.lineTo(18, -68); ctx.lineTo(14, -52);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      G.Art.drawStar(ctx, -34, -44, 4, 7, 3, '#fde047');
      G.Art.drawStar(ctx, 34, -42, 4, 7, 3, '#fb7185');
    }
    ctx.restore();
    ctx.restore();
  }

  /**
   * Renders the full Dalsu's House interior (1280x720 coordinate system, scalable to any preview size!)
   */
  function drawHouseRoom(ctx, house, time, opts = {}) {
    const W = 1280;
    const H = 720;
    const wallH = 445;
    const targetW = opts.width || ctx.canvas.width;
    const targetH = opts.height || ctx.canvas.height;

    ctx.save();
    ctx.scale(targetW / W, targetH / H);

    drawWallpaper(ctx, house.wallpaper, W, wallH, time);
    drawFloor(ctx, house.floor, W, wallH, H);
    drawWindow(ctx, house.window, 620, 200, time);
    drawDoor(ctx, 96, wallH + 22);
    drawBed(ctx, house.bed, 295, wallH + 46, time);
    drawKitchenCounter(ctx, 520, wallH + 46, time);
    drawFurniture(ctx, house.furniture, 740, wallH + 46, time);
    drawDecor(ctx, house.decor, 955, wallH + 46, time);
    drawWardrobeCloset(ctx, 1152, wallH + 46, time);

    if (opts.drawMiniDalsu) {
      G.Art.drawDalsu(ctx, 510, wallH + 135, {
        state: G.state,
        time,
        scale: 1.25,
        facing: 1,
        expression: opts.dalsuExpr || 'happy'
      });
    }

    ctx.restore();
  }

  /**
   * Cute Interior Designer NPC in the Consultation Room (인테리어 가게 상담실 선생님!)
   */
  function drawDesigner(ctx, x, y, time, scale = 1) {
    const bob = Math.sin(time * 3.8) * -2;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;

    // Chic pastel apron dress
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(-18, -2); ctx.lineTo(18, -2);
    ctx.lineTo(24, 34); ctx.lineTo(-24, 34); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(-13, 4, 26, 28); ctx.strokeRect(-13, 4, 26, 28);

    // Cute bunny ear headband
    [-10, 10].forEach((ex) => {
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(ex, -52, 6, 15, ex < 0 ? -0.15 : 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });

    // Hair & smiling face
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.arc(0, -23, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath(); ctx.arc(0, -22, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Stylish round designer glasses & smile
    ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(-7, -23, 5.5, 0, Math.PI * 2); ctx.arc(7, -23, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath(); ctx.arc(-7, -23, 2.2, 0, Math.PI * 2); ctx.arc(7, -23, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, -16, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

    // Color swatch palette held in hand
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(24, 12, 13, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ['#fb7185', '#fde047', '#38bdf8', '#34d399'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(17 + i * 4.5, 11 + (i % 2) * 3, 2.5, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();
  }

  /**
   * High-DPI 160x120 unclipped thumbnail for Interior Shop & House Decorator tiles!
   */
  function drawInteriorThumb(ctx, catId, item, time = 0) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    if (catId === 'wallpaper') {
      drawWallpaper(ctx, item.id, w, h - 8, time);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    } else if (catId === 'floor') {
      drawFloor(ctx, item.id, w, 12, h);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    } else if (catId === 'bed') {
      ctx.scale(0.5, 0.5);
      drawBed(ctx, item.id, w, h + 68, time);
    } else if (catId === 'window') {
      ctx.scale(0.46, 0.46);
      drawWindow(ctx, item.id, w + 12, h + 38, time);
    } else if (catId === 'furniture') {
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 22, 9, '#fde047', '#b45309');
      } else {
        ctx.scale(0.64, 0.64);
        drawFurniture(ctx, item.id, w * 0.78, h * 1.48, time);
      }
    } else if (catId === 'decor') {
      if (item.id === 'none') {
        G.Art.drawStar(ctx, w / 2, h / 2, 5, 22, 9, '#fde047', '#b45309');
      } else {
        ctx.scale(0.62, 0.62);
        drawDecor(ctx, item.id, w * 0.8, h * 1.54, time);
      }
    }
    ctx.restore();
  }

  G.HomeArt = {
    drawHouseRoom,
    drawDesigner,
    drawInteriorThumb,
    drawKitchenCounter,
    drawChefHat,
    drawDish
  };
})(window.DalsuGame);
