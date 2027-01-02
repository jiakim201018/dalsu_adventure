window.DalsuGame = window.DalsuGame || {};

(function (G) {
  const OUTLINE = '#334155';

  const scenery = new Image();
  scenery.src = 'art/worlds.webp';
  const panels = { mountain: [0, 0], cave: [1, 0], ice: [0, 1], ocean: [1, 1] };
  function drawScenery(ctx, theme, x = 0, y = 0, width = 1280, height = 720, opacity = 1) {
    if (!scenery.naturalWidth || !panels[theme]) return false;
    const [col, row] = panels[theme];
    const w = scenery.naturalWidth / 2, h = scenery.naturalHeight / 2;
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.drawImage(scenery, col * w + 3, row * h + 3, w - 6, h - 6, x, y, width, height);
    ctx.restore();
    return true;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function drawHeart(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.5, -size * 1.1, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.5, -size * 1.1, size, -size * 0.4, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function drawSpeechBubble(ctx, x, y, text, opts = {}) {
    ctx.save();
    const main = ctx.canvas.id === 'game-canvas';
    const fontSize = main ? Math.max(24, opts.fontSize || 0) : opts.fontSize || 18;
    ctx.font = `900 ${fontSize}px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`;
    const padX = opts.padX || 14;
    const lines = [''];
    for (const word of text.split(' ')) {
      const current = lines[lines.length - 1];
      const next = current ? current + ' ' + word : word;
      if (current && ctx.measureText(next).width > (opts.maxWidth || 650)) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    const textW = Math.max(...lines.map(line => ctx.measureText(line).width));
    const w = Math.max(opts.minW || 56, textW + padX * 2);
    const spacing = Math.ceil(fontSize * 1.24);
    const h = fontSize + 18 + spacing * (lines.length - 1);
    const left = opts.viewLeft || 0;
    const center = main ? Math.max(left + w / 2 + 9, Math.min(x, left + 1271 - w / 2)) : x;
    const bx = center - w / 2;
    const by = y - h;

    ctx.fillStyle = opts.bg || '#ffffff';
    ctx.strokeStyle = opts.border || OUTLINE;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, bx, by, w, h, 14);
    ctx.fill();
    ctx.stroke();

    // Pointer tail
    ctx.beginPath();
    ctx.moveTo(x - 8, by + h - 2);
    ctx.lineTo(x, by + h + 10);
    ctx.lineTo(x + 8, by + h - 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8, by + h - 1);
    ctx.lineTo(x, by + h + 10);
    ctx.lineTo(x + 8, by + h - 1);
    ctx.stroke();

    ctx.fillStyle = opts.color || '#1e293b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => ctx.fillText(line, center, by + 10 + fontSize / 2 + spacing * i));
    ctx.restore();
  }

  function drawWings(ctx, wingType, flapAngle, time) {
    const drawSide = (dir) => {
      ctx.save();
      ctx.scale(dir, 1);
      ctx.translate(-18, 4);
      ctx.rotate(-0.18 + flapAngle * 0.42);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = OUTLINE;
      ctx.lineJoin = 'round';

      if (wingType === 'angel' || wingType === 'golden_angel') {
        const isGold = wingType === 'golden_angel';
        if (isGold) {
          const g = ctx.createLinearGradient(-44, -22, 0, 22);
          g.addColorStop(0, '#fef08a');
          g.addColorStop(0.5, '#facc15');
          g.addColorStop(1, '#f59e0b');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = '#ffffff';
        }
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.bezierCurveTo(-24, -28, -46, -12, -32, 4);
        ctx.bezierCurveTo(-48, 12, -36, 30, -18, 22);
        ctx.bezierCurveTo(-22, 34, -4, 34, 4, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (isGold) {
          drawStar(ctx, -28 + Math.sin(time * 4) * 3, -6, 4, 5, 2, '#fffbeb');
        }
      } else if (wingType === 'pink_heart') {
        const g = ctx.createLinearGradient(-44, -20, 0, 20);
        g.addColorStop(0, '#fbcfe8');
        g.addColorStop(1, '#f472b6');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.bezierCurveTo(-18, -32, -50, -16, -34, 8);
        ctx.bezierCurveTo(-44, 24, -20, 36, 2, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawHeart(ctx, -22, 6, 8, '#fff1f2');
      } else if (wingType === 'butterfly') {
        const g1 = ctx.createLinearGradient(-46, -28, 0, 28);
        g1.addColorStop(0, '#a78bfa');
        g1.addColorStop(0.5, '#f472b6');
        g1.addColorStop(1, '#38bdf8');
        ctx.fillStyle = g1;
        // Upper wing
        ctx.beginPath();
        ctx.ellipse(-24, -10, 24, 15, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Lower wing
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.ellipse(-18, 13, 17, 12, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-28, -12, 4.5, 0, Math.PI * 2);
        ctx.arc(-18, 13, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (wingType === 'fairy_star') {
        ctx.globalAlpha = 0.85;
        const g = ctx.createLinearGradient(-46, -26, 0, 24);
        g.addColorStop(0, '#cffafe');
        g.addColorStop(0.5, '#e0e7ff');
        g.addColorStop(1, '#fbcfe8');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(-30, -34, -46, -12);
        ctx.quadraticCurveTo(-38, 6, -14, 10);
        ctx.quadraticCurveTo(-36, 22, -26, 32);
        ctx.quadraticCurveTo(-10, 30, 2, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = 1;
        drawStar(ctx, -30, -10, 4, 5, 2, '#fef08a');
      } else if (wingType === 'mint_dragon') {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(-34, -26);
        ctx.lineTo(-42, -4);
        ctx.lineTo(-28, 2);
        ctx.lineTo(-34, 18);
        ctx.lineTo(-18, 14);
        ctx.lineTo(-14, 26);
        ctx.lineTo(2, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wing spine
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(-34, -26);
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (wingType === 'craft_crystal_wings') {
        // Faceted Amethyst-Cyan Crystal Prism Wings!
        const g = ctx.createLinearGradient(-48, -28, 0, 26);
        g.addColorStop(0, '#c084fc');
        g.addColorStop(0.5, '#38bdf8');
        g.addColorStop(1, '#f472b6');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -2); ctx.lineTo(-26, -30); ctx.lineTo(-48, -14); ctx.lineTo(-34, 4);
        ctx.lineTo(-42, 22); ctx.lineTo(-18, 28); ctx.lineTo(2, 14); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-34, -14); ctx.moveTo(-4, 6); ctx.lineTo(-28, 16); ctx.stroke();
        ctx.globalAlpha = 1;
        drawStar(ctx, -32, -12, 4, 5.5, 2, '#ffffff');
      } else if (wingType === 'craft_leaf_wings') {
        // Golden Autumn Leaf Fairy Wings!
        const g = ctx.createLinearGradient(-46, -24, 0, 24);
        g.addColorStop(0, '#fde047');
        g.addColorStop(0.55, '#f59e0b');
        g.addColorStop(1, '#22c55e');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-18, -32, -50, -20, -44, 4);
        ctx.bezierCurveTo(-40, 24, -16, 32, 2, 14);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-2, 6); ctx.quadraticCurveTo(-24, -4, -40, 0); ctx.stroke();
        drawStar(ctx, -28, -8, 4, 5, 2, '#fffbeb');
      } else if (wingType === 'craft_frost_wings') {
        // Icy Crystal Snowflake Wings!
        const g = ctx.createLinearGradient(-48, -28, 0, 28);
        g.addColorStop(0, '#e0f2fe');
        g.addColorStop(0.5, '#7dd3fc');
        g.addColorStop(1, '#38bdf8');
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(0, -4); ctx.lineTo(-22, -28); ctx.lineTo(-32, -16); ctx.lineTo(-48, -18);
        ctx.lineTo(-36, 0); ctx.lineTo(-46, 16); ctx.lineTo(-28, 16); ctx.lineTo(-22, 30); ctx.lineTo(2, 14); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
        drawStar(ctx, -28, -2, 6, 7, 2.6, '#ffffff');
      } else if (wingType === 'pegasus_wings') {
        // Grand Pastel Rainbow Pegasus Feathered Wings!
        const g = ctx.createLinearGradient(-52, -32, 0, 28);
        g.addColorStop(0, '#fbcfe8');
        g.addColorStop(0.35, '#fef08a');
        g.addColorStop(0.68, '#bae6fd');
        g.addColorStop(1, '#ddd6fe');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -4);
        ctx.bezierCurveTo(-22, -38, -56, -26, -50, -4);
        ctx.bezierCurveTo(-56, 8, -42, 22, -26, 22);
        ctx.bezierCurveTo(-30, 32, -12, 34, 2, 16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-28, -20, -44, -10);
        ctx.moveTo(-6, 6); ctx.quadraticCurveTo(-24, 4, -38, 12);
        ctx.stroke();
        drawStar(ctx, -34, -16, 4, 5.5, 2.2, '#fde047');
        drawStar(ctx, -24, 14, 4, 4.5, 1.8, '#ffffff');
      } else if (wingType === 'cloud_wings') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-16, -8, 15, 0, Math.PI * 2);
        ctx.arc(-32, -2, 16, 0, Math.PI * 2);
        ctx.arc(-26, 14, 14, 0, Math.PI * 2);
        ctx.arc(-12, 14, 12, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.arc(-24, 4, 10, 0, Math.PI * 2); ctx.fill();
      } else if (wingType === 'bee_wings') {
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.ellipse(-24, -8, 19, 11, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-18, 11, 14, 9, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-34, -10); ctx.stroke();
      } else if (wingType === 'bat_ribbon_wings') {
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath();
        ctx.moveTo(0, -2); ctx.lineTo(-38, -24); ctx.lineTo(-42, 4);
        ctx.quadraticCurveTo(-28, 4, -26, 18); ctx.quadraticCurveTo(-14, 12, -10, 22);
        ctx.lineTo(2, 12); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Cute pink ribbon tied on bat wing!
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.ellipse(-20, -6, 6, 4, -0.3, 0, Math.PI * 2); ctx.ellipse(-12, -3, 6, 4, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (wingType === 'aurora_wings') {
        const g = ctx.createLinearGradient(-48, -28, 0, 28);
        g.addColorStop(0, '#34d399'); g.addColorStop(0.5, '#38bdf8'); g.addColorStop(1, '#c084fc');
        ctx.fillStyle = g; ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -3); ctx.bezierCurveTo(-22, -36, -52, -20, -46, 2);
        ctx.bezierCurveTo(-48, 22, -20, 32, 2, 14); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
        drawStar(ctx, -30, -8, 4, 5.5, 2.2, '#fef08a');
        drawStar(ctx, -22, 12, 4, 4, 1.8, '#ffffff');
      } else if (wingType === 'legend_phoenix_wings') {
        // Radiant Legend Rainbow-Gold Phoenix Feathered Wings!
        const g = ctx.createLinearGradient(-58, -36, 4, 30);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.28, '#fb7185');
        g.addColorStop(0.58, '#f59e0b');
        g.addColorStop(0.82, '#38bdf8');
        g.addColorStop(1, '#c084fc');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.bezierCurveTo(-20, -44, -62, -32, -54, -4);
        ctx.lineTo(-42, -2);
        ctx.bezierCurveTo(-60, 12, -46, 28, -28, 24);
        ctx.bezierCurveTo(-32, 36, -10, 36, 4, 16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Shimmering gold feather veins + embers!
        ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6, -4); ctx.quadraticCurveTo(-30, -24, -48, -14);
        ctx.moveTo(-6, 6); ctx.quadraticCurveTo(-28, 8, -42, 18);
        ctx.stroke();
        drawStar(ctx, -40, -20 + Math.sin(time * 7) * 3, 5, 6.5, 2.6, '#ffffff', '#f59e0b');
        drawStar(ctx, -28, 18 + Math.cos(time * 7) * 2.5, 4, 5, 2, '#fef08a');
      }

      ctx.restore();
    };
    drawSide(1);
    drawSide(-1);
  }

  function drawOutfit(ctx, outfitId, time) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';

    if (outfitId === 'none') {
      // Iconic round belly patch from Jia's drawing #1
      ctx.fillStyle = '#ffce44';
      ctx.beginPath();
      ctx.ellipse(0, 16, 8, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (outfitId === 'berry_overalls') {
      // White tee + blue overalls + strawberry pocket
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, -17, -2, 34, 14, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#60a5fa';
      drawRoundedRect(ctx, -16, 7, 32, 23, 7);
      ctx.fill();
      ctx.stroke();
      // Straps
      ctx.fillRect(-13, -1, 6, 12);
      ctx.strokeRect(-13, -1, 6, 12);
      ctx.fillRect(7, -1, 6, 12);
      ctx.strokeRect(7, -1, 6, 12);
      // Yellow buttons
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(-10, 9, 2.4, 0, Math.PI * 2);
      ctx.arc(10, 9, 2.4, 0, Math.PI * 2);
      ctx.fill();
      // Cute strawberry pocket
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 18, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-4, 11, 8, 3);
    } else if (outfitId === 'rainbow_hoodie') {
      const stripes = ['#fca5a5', '#fdba74', '#fde047', '#86efac', '#93c5fd'];
      ctx.save();
      drawRoundedRect(ctx, -19, -3, 38, 31, 10);
      ctx.clip();
      stripes.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(-20, -3 + i * 6.5, 40, 7);
      });
      ctx.restore();
      drawRoundedRect(ctx, -19, -3, 38, 31, 10);
      ctx.stroke();
      // Hood pocket & strings
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      drawRoundedRect(ctx, -10, 14, 20, 10, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -1); ctx.lineTo(-5, 9);
      ctx.moveTo(5, -1); ctx.lineTo(5, 9);
      ctx.stroke();
    } else if (outfitId === 'pink_dress') {
      // Flared princess skirt
      const g = ctx.createLinearGradient(0, -3, 0, 34);
      g.addColorStop(0, '#f9a8d4');
      g.addColorStop(1, '#f472b6');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.lineTo(15, -2);
      ctx.lineTo(26, 32);
      ctx.quadraticCurveTo(0, 38, -26, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White lace hem
      ctx.fillStyle = '#ffffff';
      for (let x = -20; x <= 20; x += 8) {
        ctx.beginPath();
        ctx.arc(x, 32, 4.5, 0, Math.PI);
        ctx.fill();
      }
      // Waist ribbon & bow
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(-16, 8, 32, 5);
      drawHeart(ctx, 0, 11, 6, '#fef08a');
    } else if (outfitId === 'cat_pajama') {
      ctx.fillStyle = '#fef08a';
      drawRoundedRect(ctx, -19, -3, 38, 33, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(0, 15, 11, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute paw print dots
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.arc(0, 16, 4, 0, Math.PI * 2);
      ctx.arc(-5, 11, 2, 0, Math.PI * 2);
      ctx.arc(0, 9.5, 2, 0, Math.PI * 2);
      ctx.arc(5, 11, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (outfitId === 'ski_parka') {
      ctx.fillStyle = '#38bdf8';
      drawRoundedRect(ctx, -20, -3, 40, 31, 10);
      ctx.fill();
      ctx.stroke();
      // Fluffy white fur trim
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, -19, -5, 38, 9, 5);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, -20, 23, 40, 7, 4);
      ctx.fill();
      ctx.stroke();
      // Zipper & snowflake
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(0, 24);
      ctx.stroke();
      drawStar(ctx, 10, 14, 6, 5, 2.2, '#e0f2fe');
    } else if (outfitId === 'star_mage') {
      const g = ctx.createLinearGradient(0, -4, 0, 34);
      g.addColorStop(0, '#6366f1');
      g.addColorStop(1, '#4c1d95');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-16, -2);
      ctx.lineTo(16, -2);
      ctx.lineTo(25, 33);
      ctx.quadraticCurveTo(0, 37, -25, 33);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Gold trim & twinkling stars
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 30);
      ctx.quadraticCurveTo(0, 34, 22, 30);
      ctx.stroke();
      drawStar(ctx, 0, 4, 5, 6, 2.6, '#fde047', '#b45309');
      drawStar(ctx, -11, 20, 4, 4.5, 1.8, '#fef08a');
      drawStar(ctx, 11, 16, 4, 4, 1.6, '#fef08a');
    } else if (outfitId === 'idol_stage') {
      // Sparkly aqua + magenta stage dress
      ctx.fillStyle = '#ec4899';
      drawRoundedRect(ctx, -16, -2, 32, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(-16, 12);
      ctx.lineTo(16, 12);
      ctx.lineTo(25, 32);
      ctx.lineTo(-25, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawStar(ctx, 0, 6, 5, 6.5, 2.8, '#fde047', '#9f1239');
      if (Math.sin(time * 8) > 0) {
        drawStar(ctx, -14, 23, 4, 4, 1.5, '#ffffff');
        drawStar(ctx, 13, 21, 4, 4, 1.5, '#ffffff');
      }
    } else if (outfitId === 'space_suit') {
      ctx.fillStyle = '#f8fafc';
      drawRoundedRect(ctx, -20, -3, 40, 33, 11);
      ctx.fill();
      ctx.stroke();
      // Coral collar & belt
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-16, -3, 32, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-18, 21, 36, 5);
      // Chest control pad
      ctx.fillStyle = '#334155';
      drawRoundedRect(ctx, -9, 6, 18, 12, 3);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-6, 9, 5, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(1, 9, 5, 5);
    } else if (outfitId === 'royal_cape') {
      // Velvet pink-crimson royal dress + golden cape trim
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.moveTo(-17, -2);
      ctx.lineTo(17, -2);
      ctx.lineTo(27, 34);
      ctx.quadraticCurveTo(0, 39, -27, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath();
      ctx.moveTo(-7, 2);
      ctx.lineTo(7, 2);
      ctx.lineTo(11, 34);
      ctx.lineTo(-11, 34);
      ctx.closePath();
      ctx.fill();
      // Gold chain & ruby brooch
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.quadraticCurveTo(0, 10, 14, 0);
      ctx.stroke();
      drawStar(ctx, 0, 6, 5, 6, 2.5, '#fde047', '#b45309');
    } else if (outfitId === 'craft_crystal_dress') {
      // Crystal Fairy Dress (World 1 별빛 수정)
      const g = ctx.createLinearGradient(0, -2, 0, 35);
      g.addColorStop(0, '#c084fc'); g.addColorStop(0.5, '#818cf8'); g.addColorStop(1, '#38bdf8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-15, -2); ctx.lineTo(15, -2); ctx.lineTo(26, 33); ctx.quadraticCurveTo(0, 39, -26, 33); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Faceted crystal hem & chest gem
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(6, 10); ctx.lineTo(0, 17); ctx.lineTo(-6, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawStar(ctx, -11, 24, 4, 4.5, 1.8, '#ffffff');
      drawStar(ctx, 11, 22, 4, 4.5, 1.8, '#fde047');
    } else if (outfitId === 'craft_forest_cape') {
      // Forest Squirrel Cape (World 2 황금 도토리 보석)
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-17, -2); ctx.lineTo(17, -2); ctx.lineTo(26, 32); ctx.quadraticCurveTo(0, 37, -26, 32); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e';
      drawRoundedRect(ctx, -18, -4, 36, 10, 5); ctx.fill(); ctx.stroke();
      // Golden acorn clasp!
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, 8, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(0, 4, 6.5, 3, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    } else if (outfitId === 'craft_ice_princess') {
      // Ice Princess Snowflake Gown (World 3 눈꽃 다이아)
      const g = ctx.createLinearGradient(0, -3, 0, 36);
      g.addColorStop(0, '#bae6fd'); g.addColorStop(0.55, '#38bdf8'); g.addColorStop(1, '#0284c7');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-16, -2); ctx.lineTo(16, -2); ctx.lineTo(28, 34); ctx.quadraticCurveTo(0, 40, -28, 34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White fluffy snowy collar & sparkling snowflake crest!
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, -17, -4, 34, 8, 4); ctx.fill(); ctx.stroke();
      drawStar(ctx, 0, 14, 6, 8, 3, '#ffffff', '#0369a1');
      if (Math.sin(time * 7) > 0) drawStar(ctx, -14, 26, 4, 4, 1.5, '#ffffff');
    } else if (outfitId === 'craft_mermaid_dress') {
      // Shimmering Ocean Pearl Mermaid Dress (World 4 바다 진주)!
      const g = ctx.createLinearGradient(0, -3, 0, 36);
      g.addColorStop(0, '#f472b6'); g.addColorStop(0.45, '#38bdf8'); g.addColorStop(1, '#2dd4bf');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-15, -2); ctx.lineTo(15, -2); ctx.lineTo(26, 33);
      ctx.quadraticCurveTo(12, 39, 0, 33); ctx.quadraticCurveTo(-12, 39, -26, 33); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // String of gleaming white pearls along waist!
      for (let px = -14; px <= 14; px += 7) {
        ctx.fillStyle = '#fff1f2';
        ctx.beginPath(); ctx.arc(px, 11, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.lineWidth = 3;
      drawStar(ctx, 0, 23, 5, 5.5, 2.3, '#fef08a');
    } else if (outfitId === 'angel_queen_dress') {
      // Radiant Pastel Angel Queen Gown with Golden Sash & Floating Star Hem!
      const g = ctx.createLinearGradient(0, -3, 0, 37);
      g.addColorStop(0, '#fffdf7'); g.addColorStop(0.45, '#fbcfe8'); g.addColorStop(0.8, '#c084fc'); g.addColorStop(1, '#38bdf8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-16, -3); ctx.lineTo(16, -3); ctx.lineTo(29, 34);
      ctx.quadraticCurveTo(0, 42, -29, 34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Golden heart waist ribbon
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-17, 7, 34, 6); ctx.strokeRect(-17, 7, 34, 6);
      drawHeart(ctx, 0, 10, 7, '#ec4899');
      // Sparkles
      drawStar(ctx, -14, 24, 4, 5, 2, '#fef08a');
      drawStar(ctx, 14, 24, 4, 5, 2, '#ffffff');
    } else if (outfitId === 'bunny_hoodie') {
      ctx.fillStyle = '#fbcfe8';
      drawRoundedRect(ctx, -19, -3, 38, 32, 11); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, -11, 13, 22, 12, 5); ctx.fill(); ctx.stroke();
      // White hoodie pom-pom drawstrings!
      ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-6, -1); ctx.lineTo(-6, 9); ctx.moveTo(6, -1); ctx.lineTo(6, 9); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-6, 10, 3.5, 0, Math.PI * 2); ctx.arc(6, 10, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (outfitId === 'sailor_dress') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-15, -2); ctx.lineTo(15, -2); ctx.lineTo(24, 32); ctx.lineTo(-24, 32); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Navy sailor collar & pleated hem!
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(16, -2); ctx.lineTo(12, 10); ctx.lineTo(0, 6); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-23, 22, 46, 10); ctx.strokeRect(-23, 22, 46, 10);
      // Red sailor bow!
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.ellipse(-5, 9, 5, 3.2, -0.2, 0, Math.PI * 2); ctx.ellipse(5, 9, 5, 3.2, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (outfitId === 'hanbok_pink') {
      // Pastel Pink Chima (skirt) + Sunny Yellow Jeogori (top) + Pink Goreum ribbon!
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath(); ctx.moveTo(-15, 7); ctx.lineTo(15, 7); ctx.lineTo(28, 34); ctx.quadraticCurveTo(0, 40, -28, 34); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      drawRoundedRect(ctx, -17, -3, 34, 14, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-7, -3); ctx.lineTo(0, 5); ctx.lineTo(7, -3); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Flowing ribbon goreum!
      ctx.fillStyle = '#fb7185';
      ctx.beginPath(); ctx.moveTo(4, 6); ctx.lineTo(12, 24); ctx.lineTo(6, 26); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (outfitId === 'fairy_ballet') {
      ctx.fillStyle = '#f472b6';
      drawRoundedRect(ctx, -14, -2, 28, 16, 6); ctx.fill(); ctx.stroke();
      // Multi-layered sparkling ballet tutu!
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath(); ctx.ellipse(0, 18, 28, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff1f2';
      ctx.beginPath(); ctx.ellipse(0, 15, 22, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawStar(ctx, 0, 6, 5, 5.5, 2.4, '#fde047');
    } else if (outfitId === 'legend_emperor_robe') {
      // Shimmering Holographic Rainbow-Gold Legend Hero Robe & Royal Mantle!
      const g = ctx.createLinearGradient(-26, -4, 26, 38);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.32, '#f472b6');
      g.addColorStop(0.66, '#38bdf8');
      g.addColorStop(1, '#a855f7');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-18, -4); ctx.lineTo(18, -4); ctx.lineTo(31, 35);
      ctx.quadraticCurveTo(0, 44, -31, 35); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Golden royal shoulder mantle + white fluff trim!
      ctx.fillStyle = '#ffffff';
      drawRoundedRect(ctx, -21, -6, 42, 10, 5); ctx.fill(); ctx.stroke();
      // Central golden sash & Legend Diamond Star brooch!
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-5, 4, 10, 32); ctx.strokeRect(-5, 4, 10, 32);
      drawStar(ctx, 0, 10, 5, 8.5, 3.6, '#ffffff', '#b45309');
      drawStar(ctx, -15, 24, 4, 5, 2, '#fef08a');
      drawStar(ctx, 15, 24, 4, 5, 2, '#ffffff');
    }

    ctx.restore();
  }

  function drawBandAid(ctx, x, y, angle, scale = 1, tint = '#fcd5b4') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = tint;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -10, -4.2, 20, 8.4, 4);
    ctx.fill();
    ctx.stroke();
    // Center pad
    ctx.fillStyle = '#fff7ed';
    ctx.fillRect(-4, -3.5, 8, 7);
    // Tiny cute dots
    ctx.fillStyle = '#b45309';
    [-7, -5.5, 5.5, 7].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -1.3, 0.8, 0, Math.PI * 2);
      ctx.arc(dx, 1.3, 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawBandages(ctx, injuryLevel, time) {
    if (injuryLevel <= 0) return;

    // Level 1+: Cute cheek band-aid (immediately noticeable when energy isn't full!)
    drawBandAid(ctx, 14, -18, -0.25, 0.92, '#fdba74');

    // Level 2+: Forehead X-shaped band-aid + cute little cartoon bump
    if (injuryLevel >= 2) {
      drawBandAid(ctx, -10, -42, 0.65, 0.82, '#fbcfe8');
      drawBandAid(ctx, -10, -42, -0.65, 0.82, '#fbcfe8');
    }

    // Level 3+: White head bandage wrap + wing band-aid
    if (injuryLevel >= 3) {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-26, -40);
      ctx.quadraticCurveTo(0, -56, 26, -40);
      ctx.lineTo(24, -31);
      ctx.quadraticCurveTo(0, -44, -24, -31);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bandage fold line
      ctx.beginPath();
      ctx.moveTo(-18, -42);
      ctx.quadraticCurveTo(2, -46, 21, -35);
      ctx.strokeStyle = '#cbd5e1';
      ctx.stroke();
      ctx.restore();

      // Band-aid on left wing
      drawBandAid(ctx, -32, 6, 0.4, 0.78, '#fcd5b4');
    }

    // Level 4: Belly/torso white bandage wrap + cute swirling dizzy stars!
    if (injuryLevel >= 4) {
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2.2;
      // Diagonal wrap across belly
      ctx.beginPath();
      ctx.moveTo(-17, 6);
      ctx.lineTo(17, 13);
      ctx.lineTo(17, 22);
      ctx.lineTo(-17, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-17, 20);
      ctx.lineTo(17, 11);
      ctx.lineTo(17, 18);
      ctx.lineTo(-17, 27);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Cute dizzy stars orbiting above
      for (let i = 0; i < 3; i++) {
        const a = time * 4 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 24;
        const sy = -58 + Math.sin(a) * 6;
        drawStar(ctx, sx, sy, 4, 5, 2, '#facc15', '#b45309');
      }
    }
  }

  function drawSmartGear(ctx, smartLevel, showSmartGear, time, expression) {
    if (!showSmartGear || smartLevel <= 0) return;

    // Glasses (Lv 1+)
    ctx.save();
    const isGold = smartLevel >= 4;
    const frameColor = isGold ? '#f59e0b' : smartLevel >= 2 ? '#6366f1' : '#78350f';
    ctx.strokeStyle = frameColor;
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
    // Left lens
    ctx.beginPath();
    ctx.arc(-11, -27, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right lens
    ctx.beginPath();
    ctx.arc(11, -27, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Bridge
    ctx.beginPath();
    ctx.moveTo(-1.5, -27);
    ctx.lineTo(1.5, -27);
    ctx.stroke();

    // Glint shine on glasses (especially bright during 'aha'!)
    const glint = expression === 'aha' ? 0.95 : 0.45 + 0.3 * Math.sin(time * 4);
    ctx.strokeStyle = `rgba(255,255,255,${glint})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-15, -31); ctx.lineTo(-11, -27);
    ctx.moveTo(7, -31); ctx.lineTo(11, -27);
    ctx.stroke();
    ctx.restore();

    // Scholar bowtie (Lv 2+)
    if (smartLevel >= 2) {
      ctx.save();
      ctx.fillStyle = isGold ? '#facc15' : '#ef4444';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(-9, -8);
      ctx.lineTo(-9, 2);
      ctx.closePath();
      ctx.moveTo(0, -3);
      ctx.lineTo(9, -8);
      ctx.lineTo(9, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Professor Graduation Cap (박사모, Lv 3+)
    if (smartLevel >= 3) {
      ctx.save();
      ctx.translate(0, -52);
      ctx.fillStyle = smartLevel >= 5 ? '#1e1b4b' : '#1e293b';
      ctx.strokeStyle = isGold ? '#facc15' : OUTLINE;
      ctx.lineWidth = 2.5;
      // Cap base
      drawRoundedRect(ctx, -14, -4, 28, 9, 4);
      ctx.fill();
      ctx.stroke();
      // Mortarboard diamond top
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(26, -6);
      ctx.lineTo(0, 2);
      ctx.lineTo(-26, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden tassel swaying
      const sway = Math.sin(time * 4) * 3;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(22, -4);
      ctx.lineTo(23 + sway, 9);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(23 + sway, 10, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Lv 4+: Sparkling genius aura
    if (smartLevel >= 4) {
      drawStar(ctx, -34, -46 + Math.sin(time * 5) * 4, 4, 5, 2, '#fde047');
      drawStar(ctx, 35, -42 + Math.cos(time * 5) * 4, 4, 4.5, 1.8, '#38bdf8');
    }
  }

  function drawAccessory(ctx, accId, time, expression) {
    if (!accId || accId === 'none') return;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';

    if (accId === 'ribbon') {
      ctx.translate(16, -48);
      ctx.rotate(0.28);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(-10, 0, 10, 7, -0.2, 0, Math.PI * 2);
      ctx.ellipse(10, 0, 10, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (accId === 'crown') {
      ctx.translate(0, -52);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-15, 3);
      ctx.lineTo(-18, -12);
      ctx.lineTo(-6, -4);
      ctx.lineTo(0, -16);
      ctx.lineTo(6, -4);
      ctx.lineTo(18, -12);
      ctx.lineTo(15, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ec4899';
      ctx.beginPath(); ctx.arc(0, -4, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(-9, -2, 2.2, 0, Math.PI * 2); ctx.arc(9, -2, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (accId === 'cat_ears') {
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-22, -42);
        ctx.lineTo(-27, -62);
        ctx.lineTo(-7, -50);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.moveTo(-20, -45);
        ctx.lineTo(-23, -56);
        ctx.lineTo(-12, -49);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    } else if (accId === 'heart_bag') {
      // Crossbody strap
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.lineTo(15, 19);
      ctx.stroke();
      // Heart pouch
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.4;
      drawHeart(ctx, 18, 22, 11, '#f472b6');
      drawHeart(ctx, 18, 20, 5, '#fef08a');
    } else if (accId === 'phone') {
      // Cute pastel smartphone held in right hand!
      const bob = expression === 'phone' ? -10 : Math.sin(time * 4) * 2;
      ctx.translate(27, 4 + bob);
      ctx.rotate(expression === 'phone' ? -0.25 : 0.15);
      ctx.fillStyle = '#f472b6';
      drawRoundedRect(ctx, -9, -15, 18, 28, 4.5);
      ctx.fill();
      ctx.stroke();
      // Glowing screen
      ctx.fillStyle = '#e0f2fe';
      drawRoundedRect(ctx, -6.5, -11.5, 13, 21, 2.5);
      ctx.fill();
      drawHeart(ctx, 0, -1, 4.5, '#fb7185');
      // Floating hearts when posing with phone!
      if (expression === 'phone') {
        const floatY = -22 - ((time * 28) % 18);
        drawHeart(ctx, -4, floatY, 6, '#fb7185');
        drawStar(ctx, 8, floatY + 6, 4, 5, 2, '#fde047');
      }
    } else if (accId === 'craft_crystal_tiara') {
      // Sparkling Cave Crystal Hairpin!
      ctx.translate(18, -46);
      ctx.rotate(0.28);
      ctx.fillStyle = '#c084fc';
      ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(8, 0); ctx.lineTo(0, 10); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(-9, -4); ctx.lineTo(-4, 4); ctx.lineTo(-12, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9, -4); ctx.lineTo(12, 6); ctx.lineTo(4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawStar(ctx, 0, -10, 4, 5, 2, '#ffffff');
    } else if (accId === 'craft_acorn_beret') {
      // Adorable Golden Acorn Beret!
      ctx.translate(0, -49);
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.ellipse(0, 0, 21, 10, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#92400e';
      drawRoundedRect(ctx, -22, -2, 44, 6, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(4, -18); ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(10, -13, 6.5, 3.5, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (accId === 'craft_snow_crown') {
      // Ice Queen Snowflake Tiara!
      ctx.translate(0, -52);
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(-16, 4); ctx.lineTo(-18, -9); ctx.lineTo(-7, -2); ctx.lineTo(0, -17);
      ctx.lineTo(7, -2); ctx.lineTo(18, -9); ctx.lineTo(16, 4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawStar(ctx, 0, -7, 6, 6.5, 2.5, '#ffffff', '#0284c7');
    } else if (accId === 'craft_pearl_necklace') {
      // Luminous Pearl Necklace draped gracefully around Harong's neck!
      const pearls = [
        [-15, -3], [-10, 1], [-5, 3.5], [0, 4.5], [5, 3.5], [10, 1], [15, -3]
      ];
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      pearls.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();
      pearls.forEach(([px, py], i) => {
        const r = i === 3 ? 4.8 : 3.6;
        const pg = ctx.createRadialGradient(px - 1, py - 1, 0.5, px, py, r);
        pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.65, '#fff1f2'); pg.addColorStop(1, '#f9a8d4');
        ctx.fillStyle = pg;
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      if (Math.sin(time * 6) > 0) drawStar(ctx, 0, 5, 4, 5, 2, '#fef08a');
    } else if (accId === 'craft_pearl_earrings') {
      // Adorable Dangling Pearl Earrings swaying beside BOTH cheeks!
      const sway = Math.sin(time * 5.5) * 1.6;
      [-1, 1].forEach((dir) => {
        const ex = dir * 27;
        const ey = -22;
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + sway * dir, ey + 9); ctx.stroke();
        // Golden tiny heart stud
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(ex, ey, 3, 0, Math.PI * 2); ctx.fill();
        // Dangling luminous pearl!
        const px = ex + sway * dir;
        const py = ey + 11;
        const pg = ctx.createRadialGradient(px - 1.5, py - 1.5, 0.8, px, py, 5.5);
        pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#fff1f2'); pg.addColorStop(1, '#f9a8d4');
        ctx.fillStyle = pg;
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      if (Math.sin(time * 7) > 0.1) {
        drawStar(ctx, 31, -13, 4, 5, 2, '#fef08a');
        drawStar(ctx, -31, -13, 4, 5, 2, '#fef08a');
      }
    } else if (accId === 'diamond_wand') {
      // Sparkling Fairy Diamond Wand held in right hand!
      const bob = Math.sin(time * 5) * 2.5;
      ctx.translate(29, 2 + bob);
      ctx.rotate(0.22);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -16); ctx.stroke();
      // Heart wings on wand
      ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(-10, -16, 7, 4, -0.3, 0, Math.PI * 2); ctx.ellipse(10, -16, 7, 4, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Glowing Diamond Star tip!
      drawStar(ctx, 0, -21, 5, 11, 5, '#38bdf8', '#1d4ed8');
      drawStar(ctx, 0, -21, 4, 5.5, 2.2, '#ffffff');
      if (Math.sin(time * 8) > -0.2) {
        drawStar(ctx, -10, -30, 4, 4.5, 1.8, '#fde047');
        drawStar(ctx, 11, -27, 4, 4, 1.6, '#f472b6');
      }
    } else if (accId === 'flower_crown') {
      ctx.translate(0, -47);
      const fls = [[-18, 2, '#fb7185'], [-9, -2, '#fde047'], [0, -4, '#f472b6'], [9, -2, '#38bdf8'], [18, 2, '#4ade80']];
      fls.forEach(([fx, fy, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(fx, fy, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (accId === 'star_sunglasses') {
      ctx.translate(0, -25);
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.stroke();
      drawStar(ctx, -10, 0, 5, 9.5, 5, '#fef08a', '#b45309');
      drawStar(ctx, 10, 0, 5, 9.5, 5, '#fef08a', '#b45309');
    } else if (accId === 'plush_backpack') {
      // Cute teddy bear straps & peeking bear face beside right shoulder!
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-12, -2); ctx.lineTo(-14, 20); ctx.moveTo(12, -2); ctx.lineTo(14, 20); ctx.stroke();
      ctx.save(); ctx.translate(-22, 6);
      ctx.fillStyle = '#d97706'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(-6, -9, 4.5, 0, Math.PI * 2); ctx.arc(6, -9, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.ellipse(0, 2, 5, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(-3.5, -2, 1.5, 0, Math.PI * 2); ctx.arc(3.5, -2, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (accId === 'angel_halo_gold') {
      const floatY = -62 + Math.sin(time * 4.5) * 2.5;
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(0, floatY, 22, 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(0, floatY - 5, 16, 5, 0, 0, Math.PI * 2); ctx.stroke();
      drawStar(ctx, Math.cos(time * 4) * 22, floatY, 4, 5.5, 2.2, '#ffffff');
    } else if (accId === 'legend_crown') {
      // Grand Diamond-Encrusted Rainbow-Gold Legend Crown!
      ctx.translate(0, -52);
      const cg = ctx.createLinearGradient(-20, -22, 20, 4);
      cg.addColorStop(0, '#fef08a'); cg.addColorStop(0.5, '#f59e0b'); cg.addColorStop(1, '#fde047');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-20, 4); ctx.lineTo(-22, -13); ctx.lineTo(-10, -4); ctx.lineTo(0, -23);
      ctx.lineTo(10, -4); ctx.lineTo(22, -13); ctx.lineTo(20, 4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Rainbow jewels embedded in crown!
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, -9, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(-11, -3, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(11, -3, 3.2, 0, Math.PI * 2); ctx.fill();
      // Floating Legend aura star!
      drawStar(ctx, 0, -28 + Math.sin(time * 6) * 2.5, 5, 6.5, 2.8, '#ffffff', '#f59e0b');
    }

    ctx.restore();
  }

  function drawEquippedWeapon(ctx, weaponId) {
    if (!weaponId || weaponId === 'none') return;
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    if (weaponId === 'star_gun') {
      ctx.translate(25, 6);
      ctx.fillStyle = '#38bdf8';
      drawRoundedRect(ctx, -4, -7, 22, 11, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      drawRoundedRect(ctx, -3, 2, 8, 10, 3);
      ctx.fill();
      ctx.stroke();
      drawStar(ctx, 18, -2, 5, 6, 2.5, '#fde047', '#b45309');
    } else if (weaponId === 'bow') {
      ctx.translate(24, 4);
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-4, 0, 18, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-2, -17);
      ctx.lineTo(-2, 17);
      ctx.stroke();
      // Arrow ready
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(19, 0);
      ctx.stroke();
      drawHeart(ctx, 21, 0, 5, '#fb7185');
    }
    ctx.restore();
  }

  function drawFace(ctx, expression, injuryLevel, time, blink) {
    ctx.save();
    ctx.strokeStyle = OUTLINE;
    ctx.fillStyle = OUTLINE;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Cute rosy cheeks & little cat whiskers (from Jia's drawing #1)
    ctx.fillStyle = '#fda4af';
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(-19, -18, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(19, -18, 5.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.8;
    // Left whiskers
    ctx.beginPath();
    ctx.moveTo(-23, -21); ctx.lineTo(-28, -23);
    ctx.moveTo(-23, -17); ctx.lineTo(-28, -16);
    // Right whiskers
    ctx.moveTo(23, -21); ctx.lineTo(28, -23);
    ctx.moveTo(23, -17); ctx.lineTo(28, -16);
    ctx.stroke();

    ctx.strokeStyle = OUTLINE;
    ctx.fillStyle = OUTLINE;
    ctx.lineWidth = 3.2;

    if (expression === 'hurt') {
      // > _ < cute wince!
      ctx.beginPath();
      ctx.moveTo(-17, -31); ctx.lineTo(-9, -26); ctx.lineTo(-17, -21);
      ctx.moveTo(17, -31); ctx.lineTo(9, -26); ctx.lineTo(17, -21);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (expression === 'scared') {
      // > △ < scared of syringe/monster + sweat drop!
      ctx.beginPath();
      ctx.moveTo(-17, -31); ctx.lineTo(-9, -26); ctx.lineTo(-17, -21);
      ctx.moveTo(17, -31); ctx.lineTo(9, -26); ctx.lineTo(17, -21);
      ctx.stroke();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(-6, -11);
      ctx.lineTo(6, -11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute sweat drop
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(24, -36 + Math.sin(time * 8) * 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'eating') {
      // ^ ω ^ munching cheeks!
      ctx.beginPath();
      ctx.arc(-11, -25, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, -25, 5, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      const chew = Math.abs(Math.sin(time * 12)) * 3;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, -15, 5 + chew * 0.4, 3.5 + chew, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'excited' || expression === 'cheer') {
      // ★ ▽ ★ star eyes!
      drawStar(ctx, -11, -27, 5, 6.5, 2.8, '#facc15', OUTLINE);
      drawStar(ctx, 11, -27, 5, 6.5, 2.8, '#facc15', OUTLINE);
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(0, -17, 7, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'aha') {
      // Big bright realization eyes + open "ooh!" mouth
      ctx.fillStyle = OUTLINE;
      ctx.beginPath();
      ctx.arc(-11, -27, 4.8, 0, Math.PI * 2);
      ctx.arc(11, -27, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-9.5, -28.5, 2, 0, Math.PI * 2);
      ctx.arc(12.5, -28.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(0, -15, 4.8, 5.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expression === 'bed') {
      // Gentle cute resting smile
      ctx.beginPath();
      ctx.arc(-11, -26, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(11, -26, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.quadraticCurveTo(-3, -12, 0, -16);
      ctx.quadraticCurveTo(3, -12, 6, -16);
      ctx.stroke();
    } else {
      // Default Iconic Jia Harong Face: left winking eye `>` + right glossy dot `•` + cat mouth `ω`!
      if (injuryLevel >= 4) {
        // Very hurt cute watery wobble eyes
        ctx.beginPath();
        ctx.arc(-11, -27, 4.5, 0, Math.PI * 2);
        ctx.arc(11, -27, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(-12, -23, 2.8, 0, Math.PI * 2);
        ctx.arc(12, -23, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -13, 4.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        // Left wink `>`
        ctx.beginPath();
        ctx.moveTo(-16, -31);
        ctx.lineTo(-8, -26.5);
        ctx.lineTo(-16, -22);
        ctx.stroke();
        if (blink) {
          ctx.beginPath();ctx.moveTo(6,-27);ctx.quadraticCurveTo(11,-23,16,-27);ctx.stroke();
        } else {
          // Right glossy dot eye
          ctx.beginPath();
          ctx.arc(11, -27, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(12.5, -28.5, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Cute cat `:3` / `ω` mouth
        ctx.beginPath();
        ctx.moveTo(-7, -17);
        ctx.quadraticCurveTo(-3.5, -12, 0, -17);
        ctx.quadraticCurveTo(3.5, -12, 7, -17);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Draws Harong at (x, y) where y is Harong's feet/ground baseline!
   */
  function drawDalsu(ctx, x, y, opts = {}) {
    const state = opts.state || G.state;
    const scale = opts.scale || 1;
    const facing = opts.facing || 1;
    const time = opts.time || 0;
    const expression = opts.expression || 'happy';
    const walking = !!opts.walking;
    const jumping = !!opts.jumping;
    const skiing = !!opts.skiing;
    const showWeapon = !!opts.showWeapon;
    const outfit = opts.outfit !== undefined ? opts.outfit : state.outfit;
    const wings = opts.wings !== undefined ? opts.wings : state.wings;
    const accessory = opts.accessory !== undefined ? opts.accessory : state.accessory;
    const smartLevel = opts.smartLevel !== undefined ? opts.smartLevel : state.smartLevel;
    const superMode = !!opts.superMode;
    const superLevel = opts.superLevel !== undefined ? opts.superLevel : Math.max(1, smartLevel);
    // Normal mode preserves cute dress-up! Glasses & Professor Cap appear in Super Professor Mode (or explicit pose preview).
    const showSmartGear = superMode || !!opts.forceSmartGear;
    const gearLevel = superMode ? superLevel : smartLevel;
    const injuryLevel = superMode ? 0 : (opts.injuryLevel !== undefined ? opts.injuryLevel : G.Data.getInjuryLevel(state));

    const bob = opts.grounded ? 0 : walking ? Math.abs(Math.sin(time * 12)) * -5 : Math.sin(time * 3.2) * -2.2;
    const flap = opts.grounded ? -.35 : (jumping || superMode) ? Math.sin(time * 24) : Math.sin(time * 4.5) * 0.45;

    ctx.save();
    ctx.translate(x, y - 34 * scale + bob * scale);

    // Super Professor Mode Radiant / Electric / Rainbow Aura BEHIND Harong!
    if (superMode) {
      drawSuperAuraBack(ctx, superLevel, time, scale);
    }

    ctx.scale(scale * facing, scale);

    // Shadow on ground (only if not jumping high)
    if (!opts.noShadow) {
      ctx.save();
      ctx.scale(facing, 1);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
      ctx.beginPath();
      const altitude = Math.max(0, (opts.floorY ?? y)-y)/scale;
      ctx.globalAlpha=1/(1+altitude/110);
      ctx.ellipse(0, 34 - bob + altitude, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Skis under feet (if ski stage!)
    if (skiing) {
      ctx.save();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.fillStyle = '#fb7185';
      // Back ski
      ctx.beginPath();
      ctx.moveTo(-26, 33);
      ctx.lineTo(28, 33);
      ctx.quadraticCurveTo(38, 32, 40, 24);
      ctx.lineTo(35, 23);
      ctx.quadraticCurveTo(33, 28, 25, 28);
      ctx.lineTo(-26, 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Ski poles
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 12); ctx.lineTo(-34, 30);
      ctx.moveTo(18, 12); ctx.lineTo(6, 31);
      ctx.stroke();
      ctx.restore();
    }

    // 1. Wings behind body
    ctx.save();
    if(opts.grounded) ctx.scale(.72,.68);
    drawWings(ctx, wings, flap + (opts.wingLift || 0), time);
    ctx.restore();

    // 2. Cute little legs
    const legSwing = walking ? Math.sin(time * 12) * 5 : 0;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    // Left leg
    ctx.beginPath();
    ctx.ellipse(-9, 28 + legSwing * 0.4, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right leg
    ctx.beginPath();
    ctx.ellipse(9, 28 - legSwing * 0.4, 7, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    if (opts.squash) {ctx.translate(0,32*opts.squash);ctx.scale(1,1-opts.squash);}
    // 3. Chubby body base
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.ellipse(0, 12, 18, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4. Cute little arms
    const armRaise = (expression === 'cheer' || expression === 'excited' || expression === 'aha') ? -14 : 0;
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.ellipse(-20, 8 + armRaise, 7, 5.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(20, opts.grounded ? -3 + Math.sin(time*4)*3 : 8 + armRaise, 7, 5.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5. Outfit over body!
    drawOutfit(ctx, outfit, time);
    ctx.restore();

    if (outfit === 'none' && accessory === 'none') {
      // The default scarf follows the wing beat and leaves dress-up layers free.
      const lift = Math.sin(time * 6) * 4;
      ctx.fillStyle = '#ed4d47';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -4);
      ctx.quadraticCurveTo(-29, 1, -45, -9 + lift);
      ctx.quadraticCurveTo(-37, 14 + lift, -13, 5);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff7155';
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    }

    ctx.save();
    if (opts.look) ctx.rotate(opts.look*facing*.085);
    // 6. Round head
    const porcelain = ctx.createRadialGradient(-9,-38,4,0,-25,28);
    porcelain.addColorStop(0, '#ffffff');
    porcelain.addColorStop(.68, '#fffcf4');
    porcelain.addColorStop(.92, '#ffdfcf');
    porcelain.addColorStop(1, '#dfcad1');
    ctx.fillStyle = porcelain;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, -25, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 7. Face expression
    drawFace(ctx, expression, injuryLevel, time, opts.blink);

    // 8. Dynamic Band-Aids & Bandages (CORE DETAIL!)
    drawBandages(ctx, injuryLevel, time);

    // 9. Smartness Glasses & Professor Hat (active during Super Professor Mode or explicit pose!)
    drawSmartGear(ctx, gearLevel, showSmartGear, time, superMode ? 'aha' : expression);

    // 10. Accessories (Ribbon, Crown, Cat Ears, Heart Bag, Smartphone!)
    drawAccessory(ctx, accessory, time, expression);

    // 11. Floating Angel Halo (signature detail from Jia's drawing #1!)
    const haloY = gearLevel >= 3 && showSmartGear ? -74 : -61;
    const haloBob = Math.sin(time * 4) * 2;
    ctx.save();
    ctx.translate(0, haloY + haloBob);
    ctx.rotate(-0.11);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 5.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 5.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#fffbed';
    ctx.beginPath(); ctx.ellipse(0, -1, 17, 5.8, 0, 3.4, 4.85); ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 12. "AHA!!" Lightbulb above Harong when gaining knowledge!
    if (expression === 'aha') {
      ctx.save();
      ctx.scale(facing, 1);
      const bulbY = haloY - 26 + Math.sin(time * 10) * 3;
      // Glow rays
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + time * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 16, bulbY + Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a) * 23, bulbY + Math.sin(a) * 23);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, bulbY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-5, bulbY + 10, 10, 6);
      ctx.strokeRect(-5, bulbY + 10, 10, 6);
      ctx.restore();
    }

    // 13. Equipped Weapon in cave/ski or shop preview
    if (showWeapon && state.weapon && state.weapon !== 'none') {
      drawEquippedWeapon(ctx, state.weapon);
    }

    ctx.restore();

    // 14. Super Professor Mode Crackling Electric Arcs OVER Harong (Lv.3+)!
    if (superMode && superLevel >= 3) {
      ctx.save();
      ctx.translate(x, y - 34 * scale + bob * scale);
      drawSuperAuraFront(ctx, superLevel, time, scale);
      ctx.restore();
    }
  }

  /**
   * Draws Jia's cute spiky-eared zig-zag-toothed Monster from Photo #1!
   */
  function drawMonster(ctx, x, y, opts = {}) {
    const scale = opts.scale || 1;
    const time = opts.time || 0;
    const variant = opts.variant || 'cave'; // 'cave' | 'bouncy' | 'snow'
    const facing = opts.facing || -1;
    const bounce = Math.abs(Math.sin(time * 7 + x * 0.02)) * -5;

    const palette = {
      cave: { body: '#a855f7', belly: '#d8b4fe', dark: '#581c87' },
      bouncy: { body: '#4ade80', belly: '#bbf7d0', dark: '#14532d' },
      snow: { body: '#38bdf8', belly: '#e0f2fe', dark: '#0c4a6e' }
    }[variant] || { body: '#a855f7', belly: '#d8b4fe', dark: '#581c87' };

    ctx.save();
    ctx.translate(x, y - 30 * scale + bounce * scale);
    ctx.scale(scale * facing, scale);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 30 - bounce, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.fillStyle = palette.body;

    // Chubby body with raised right arm & two legs (just like Jia's drawing #1!)
    ctx.beginPath();
    // Pointed twin ears/horns on head!
    ctx.moveTo(-18, -16);
    ctx.lineTo(-14, -44); // Left horn/ear
    ctx.lineTo(-2, -26);
    ctx.lineTo(10, -45);  // Right horn/ear
    ctx.lineTo(18, -18);
    // Raised threatening-cute arm!
    const armWave = Math.sin(time * 9) * 5;
    ctx.quadraticCurveTo(34, -22 + armWave, 32, -8 + armWave);
    ctx.quadraticCurveTo(28, 2, 18, 2);
    // Chubby right side & leg
    ctx.quadraticCurveTo(22, 22, 16, 30);
    ctx.lineTo(6, 30);
    ctx.lineTo(2, 18);
    ctx.lineTo(-4, 18);
    ctx.lineTo(-8, 30);
    ctx.lineTo(-18, 30);
    ctx.quadraticCurveTo(-24, 18, -18, 4);
    // Left arm waving up!
    ctx.quadraticCurveTo(-34, -2 - armWave, -30, -14 - armWave);
    ctx.quadraticCurveTo(-24, -20, -18, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Belly patch
    ctx.fillStyle = palette.belly;
    ctx.beginPath();
    ctx.ellipse(0, 7, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big silly-fierce eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, -16, 6, 0, Math.PI * 2);
    ctx.arc(8, -16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-7, -16, 2.8, 0, Math.PI * 2);
    ctx.arc(7, -16, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Iconic zig-zag jagged teeth grin (from Photo #1!)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-12, -7, 24, 10, 4) : ctx.rect(-12, -7, 24, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-10, -7);
    ctx.lineTo(-6, -1);
    ctx.lineTo(-2, -7);
    ctx.lineTo(2, -1);
    ctx.lineTo(6, -7);
    ctx.lineTo(10, -1);
    ctx.lineTo(10, -7);
    ctx.closePath();
    ctx.fill();

    // Snow monster winter scarf!
    if (variant === 'snow') {
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(-16, 1, 32, 5);
    }

    ctx.restore();
  }

  /**
   * Draws the sparkling Mystic Peach (신비의 복숭아)!
   */
  function drawMysticPeach(ctx, x, y, time, scale = 1) {
    ctx.save();
    const bob = Math.sin(time * 5 + x * 0.03) * 5;
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // Magical golden aura glow
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 30);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
    glow.addColorStop(0.55, 'rgba(251, 113, 133, 0.4)');
    glow.addColorStop(1, 'rgba(251, 113, 133, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fill();

    // Plump peach body
    const g = ctx.createLinearGradient(0, -16, 0, 18);
    g.addColorStop(0, '#fbcfe8');
    g.addColorStop(0.5, '#fb7185');
    g.addColorStop(1, '#fdba74');
    ctx.fillStyle = g;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.bezierCurveTo(18, -20, 22, 6, 0, 17);
    ctx.bezierCurveTo(-22, 6, -18, -20, 0, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gloss shine
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-7, -5, 4, 7, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cute green leaf
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.ellipse(7, -16, 9, 4.5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Orbiting mystical sparkles
    for (let i = 0; i < 3; i++) {
      const a = time * 3.5 + (i * Math.PI * 2) / 3;
      drawStar(ctx, Math.cos(a) * 23, Math.sin(a) * 18, 4, 5.5, 2, '#fef08a');
    }

    ctx.restore();
  }

  /**
   * Draws Jia's iconic Cave Tunnel with "으앙" speech bubble from Photo #1!
   */
  function drawCaveEntrance(ctx, x, y, time, scale = 1, showBubble = true) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Cloud/rock bumpy cave mound (faithful to Photo #1!)
    const g = ctx.createLinearGradient(0, -110, 0, 40);
    g.addColorStop(0, '#94a3b8');
    g.addColorStop(1, '#475569');
    ctx.fillStyle = g;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-125, 40);
    ctx.bezierCurveTo(-145, -10, -115, -65, -75, -62);
    ctx.bezierCurveTo(-60, -118, 10, -125, 36, -78);
    ctx.bezierCurveTo(85, -96, 130, -52, 118, -6);
    ctx.bezierCurveTo(140, 12, 132, 40, 115, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jia's original cave silhouette, cut from the same quilt as the book.
    ctx.save(); ctx.clip(); ctx.translate(-134,-126);
    G.Pages.page(ctx,'cloth',270,184);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle='#ffc55e'; ctx.lineWidth=2; ctx.setLineDash([5,5]);
    ctx.beginPath();ctx.arc(0,-10,69,Math.PI*.94,Math.PI*2.08);ctx.stroke();
    ctx.restore();

    // Outer tunnel ring
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(0, -10, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dark tunnel ring
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -10, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Cute glowing eyes or little door inside the tunnel!
    ctx.fillStyle = '#fde047';
    const blink = Math.sin(time * 3) > -0.88 ? 1 : 0.15;
    ctx.beginPath();
    ctx.ellipse(-11, -12, 4, 4.5 * blink, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -12, 4, 4.5 * blink, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic "으앙" speech bubble wobbling beside tunnel!
    const wob = Math.sin(time * 5) * 3;
    if (showBubble) drawSpeechBubble(ctx, 76, -54 + wob, '으앙!', {
      bg: '#fff7ed',
      border: '#ea580c',
      color: '#c2410c',
      fontSize: 19
    });

    ctx.restore();
  }

  /**
   * Draws the cute smiling Nurse from Photo #3 (`간호방`)!
   */
  function drawNurse(ctx, x, y, time, opts = {}) {
    const scale = opts.scale || 1;
    const bob = Math.sin(time * 4) * -2;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    const stride = opts.walking ? Math.sin(time * 18) : 0;
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#fffaf5';
      ctx.beginPath(); ctx.ellipse(side * (10 + stride * 3), 34 - Math.max(0, stride * side) * 6, 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const dress = ctx.createLinearGradient(-18, 0, 19, 30);
    dress.addColorStop(0, '#fff'); dress.addColorStop(1, '#ffb7cc');
    ctx.fillStyle = dress;
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(16, -2);
    ctx.lineTo(22, 32);
    ctx.lineTo(-22, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e97390'; ctx.fillRect(-16, 10, 32, 4);
    G.Art.drawHeart(ctx, 0, 12, 5, '#f44369');
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(14 * side, 1);
      ctx.rotate(side < 0 && opts.wave ? 2.3 + Math.sin(time * 10) * .3 : -side * .48);
      ctx.fillStyle = '#ffdec7'; ctx.beginPath(); ctx.ellipse(0, 8, 5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    // Hair back
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(0, -22, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Face
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.arc(0, -21, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const surprised = opts.wave && Math.sin(time * 6) > .45;
    if (surprised) {
      ctx.fillStyle = OUTLINE;
      for (const x of [-8, 8]) { ctx.beginPath(); ctx.arc(x, -23, 2.7, 0, 2*Math.PI); ctx.fill(); }
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, -25); ctx.lineTo(-5, -22); ctx.lineTo(-10, -19);
      ctx.moveTo(10, -25); ctx.lineTo(5, -22); ctx.lineTo(10, -19);
      ctx.stroke();
    }
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(0, -15, surprised ? 3 : 5, 0, surprised ? 2*Math.PI : Math.PI);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffa29a';
    for (const x of [-12, 12]) { ctx.beginPath(); ctx.ellipse(x, -15, 3.5, 2, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, -15, -49, 30, 14, 5);
    ctx.fill(); ctx.stroke();
    G.Art.drawHeart(ctx, 0, -42, 5, '#f44268');
    ctx.scale(-1, 1);

    // Optional prop held by nurse
    if (opts.prop === 'pan') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(14, 4, 16, 4);
      ctx.beginPath();
      ctx.ellipse(34, 6, 13, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sunny-side egg!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(34, 5, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(34, 5, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (opts.prop === 'syringe') {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(16, -2, 22, 9);
      ctx.strokeRect(16, -2, 22, 9);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(20, 0, 12, 5);
      ctx.beginPath(); ctx.moveTo(38, 2.5); ctx.lineTo(48, 2.5); ctx.stroke();
    } else if (opts.prop === 'snack') {
      ctx.fillStyle = '#fb923c';
      drawRoundedRect(ctx, 16, -6, 16, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(34, -4, 11, 16);
      ctx.strokeRect(34, -4, 11, 16);
    }

    ctx.restore();
  }

  /**
   * Draws the cute Ambulance (구급차) from Photo #3!
   */
  function drawAmbulance(ctx, x, y, time, scale = 1, sirenOn = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    // Flashing siren light on roof
    const flash = sirenOn ? Math.sin(time * 18) > 0 : false;
    ctx.fillStyle = flash ? '#ef4444' : '#38bdf8';
    drawRoundedRect(ctx, -10, -56, 20, 11, 5);
    ctx.fill();
    ctx.stroke();
    if (sirenOn) {
      ctx.fillStyle = flash ? 'rgba(239,68,68,0.35)' : 'rgba(56,189,248,0.35)';
      ctx.beginPath();
      ctx.arc(0, -52, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Van body
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, -56, -46, 112, 42, 10);
    ctx.fill();
    ctx.stroke();
    // Red stripe
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-54, -18, 108, 8);
    // Front window
    ctx.fillStyle = '#bae6fd';
    drawRoundedRect(ctx, 24, -40, 26, 20, 5);
    ctx.fill();
    ctx.stroke();
    // Red medical cross
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-20, -39, 8, 22);
    ctx.fillRect(-27, -32, 22, 8);
    // Wheels
    [-32, 30].forEach((wx) => {
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.arc(wx, -2, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(wx, -2, 4.5, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();
  }

  /**
   * Draws a crisp, high-DPI, unclipped 4:3 miniature showcase thumbnail (160x120)
   * for Shop & Wardrobe shelf tiles!
   */
  function drawShopThumb(ctx, tabId, item, time = 0) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();

    // Subtle soft stage glow behind thumbnail so white wings & outfits pop crisply
    const glow = ctx.createRadialGradient(w / 2, h / 2 + 4, 8, w / 2, h / 2 + 4, w * 0.44);
    glow.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
    glow.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    if (tabId === 'outfits') {
      // Full Harong comfortably framed inside 160x120 with generous left/right wing margin!
      drawDalsu(ctx, w / 2, h - 10, {
        outfit: item.id,
        wings: 'angel',
        accessory: 'none',
        smartLevel: 0,
        showSmartGear: false,
        injuryLevel: 0,
        scale: 0.88,
        time,
        noShadow: false
      });
    } else if (tabId === 'wings') {
      // Centered full pair of wings with zero clipping!
      ctx.translate(w / 2, h / 2 + 2);
      ctx.scale(0.98, 0.98);
      drawWings(ctx, item.id, Math.sin(time * 3) * 0.22, time);
      drawStar(ctx, 0, 2, 4, 8, 3.4, '#fde047', '#b45309');
    } else if (tabId === 'accessories') {
      if (item.id === 'none') {
        drawStar(ctx, w / 2, h / 2, 5, 22, 9.5, '#fde047', '#b45309');
        drawStar(ctx, w / 2 - 28, h / 2 - 16, 4, 9, 3.8, '#fbcfe8', '#ec4899');
        drawStar(ctx, w / 2 + 28, h / 2 + 14, 4, 8, 3.4, '#bae6fd', '#0284c7');
      } else {
        const shiftX = (item.id === 'phone' || item.id === 'heart_bag') ? -9 : 0;
        drawDalsu(ctx, w / 2 + shiftX, h - 8, {
          outfit: 'none',
          wings: 'angel',
          accessory: item.id,
          smartLevel: 0,
          showSmartGear: false,
          injuryLevel: 0,
          scale: 0.86,
          expression: item.id === 'phone' ? 'phone' : 'happy',
          time,
          noShadow: true
        });
      }
    } else if (tabId === 'books') {
      const colors = ['#38bdf8', '#34d399', '#fb7185', '#a78bfa', '#f59e0b'];
      const cover = colors[(item.level - 1) % colors.length];
      ctx.translate(w / 2, h / 2);
      ctx.scale(1.38, 1.38);
      ctx.fillStyle = cover;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.6;
      drawRoundedRect(ctx, -22, -26, 44, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(15, -22, 6, 44);
      ctx.fillStyle = 'rgba(15,23,42,0.18)';
      ctx.fillRect(-22, -26, 9, 52);
      drawStar(ctx, 2, -5, 5, 11, 4.8, '#fef08a', '#b45309');
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 11px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Lv.${item.level}`, 2, 18);
    } else {
      // Illustrated weapons & items centered cleanly inside 160x120!
      if (item.id === 'star_gun') {
        ctx.translate(w / 2 - 22, h / 2 + 2);
        ctx.scale(1.9, 1.9);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#38bdf8';
        drawRoundedRect(ctx, -4, -9, 26, 13, 4.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(0, -6, 16, 4);
        ctx.fillStyle = '#f472b6';
        drawRoundedRect(ctx, -2, 2, 10, 13, 3.5);
        ctx.fill();
        ctx.stroke();
        drawStar(ctx, 23, -3, 5, 7.5, 3.2, '#fde047', '#b45309');
      } else if (item.id === 'bow') {
        ctx.translate(w / 2 - 6, h / 2 + 2);
        ctx.scale(1.75, 1.75);
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.arc(-6, 0, 21, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.stroke();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-4, -20);
        ctx.lineTo(-4, 20);
        ctx.stroke();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(22, 0);
        ctx.stroke();
        drawHeart(ctx, 24, 0, 6.2, '#fb7185');
      } else if (item.id === 'arrows_pack') {
        ctx.translate(w / 2, h / 2 + 4);
        [-0.28, 0, 0.28].forEach((ang, idx) => {
          ctx.save();
          ctx.rotate(ang);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(-26, 20);
          ctx.lineTo(24, -22);
          ctx.stroke();
          // Feather fletching
          ctx.fillStyle = idx === 1 ? '#38bdf8' : '#f472b6';
          ctx.beginPath();
          ctx.ellipse(-26, 20, 9, 4.5, -0.7, 0, Math.PI * 2);
          ctx.fill();
          drawHeart(ctx, 26, -24, 8, '#fb7185');
          ctx.restore();
        });
        // Cute tie ribbon around middle
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.2;
        drawRoundedRect(ctx, -14, -4, 28, 10, 5);
        ctx.fill();
        ctx.stroke();
      } else if (item.id === 'medkit') {
        // Cute First-Aid Bag matching Jia's Photo #4 drawing!
        ctx.translate(w / 2, h / 2 + 6);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        // Bag handle
        ctx.beginPath();
        ctx.arc(0, -26, 16, Math.PI, 0);
        ctx.stroke();
        // White rounded case
        ctx.fillStyle = '#ffffff';
        drawRoundedRect(ctx, -34, -24, 68, 52, 12);
        ctx.fill();
        ctx.stroke();
        // Bold Red Cross
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-7, -14, 14, 32);
        ctx.fillRect(-16, -5, 32, 14);
        drawStar(ctx, 28, -28, 4, 7, 3, '#34d399');
      } else {
        ctx.font = '44px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.emoji || '🎁', w / 2, h / 2 + 2);
      }
    }

    ctx.restore();
  }

  /**
   * Live Animated Mini Cave Field Demo for Shop Gear Preview (Star Gun, Heart Bow, Arrows, Medkit)!
   * Shows Harong actually firing weapons at a Cave Monster or healing in a live cave!
   */
  function drawGearCaveDemo(ctx, itemId, time, state) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // 1. Mini Crystal Cave Background (matches real CaveScene!)
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(0.65, '#312e81');
    bg.addColorStop(1, '#4c1d95');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Ceiling stalactites & glowing crystals
    ctx.fillStyle = '#0f172a';
    [35, 105, 175, 235].forEach((sx, i) => {
      ctx.beginPath();
      ctx.moveTo(sx - 18, 0);
      ctx.lineTo(sx + 18, 0);
      ctx.lineTo(sx, 24 + (i % 2) * 14);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath(); ctx.moveTo(118, 176); ctx.lineTo(132, 132); ctx.lineTo(146, 176); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(244, 114, 182, 0.28)';
    ctx.beginPath(); ctx.moveTo(140, 176); ctx.lineTo(150, 146); ctx.lineTo(160, 176); ctx.closePath(); ctx.fill();

    // Cave floor with glowing sky crust
    const floorY = 176;
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, floorY, w, 8);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w, floorY); ctx.stroke();

    // Top live demo badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    drawRoundedRect(ctx, 10, 8, 142, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '900 12px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('● 동굴에서 써보기!', 20, 24);

    if (itemId === 'medkit') {
      // Animated First-Aid Kit Healing Demo inside Cave!
      const loop = time % 2.6;
      const healed = loop >= 1.15;
      const inj = healed ? 0 : 3;
      const expr = healed ? 'cheer' : 'hurt';

      drawDalsu(ctx, w / 2, floorY, {
        state,
        time,
        scale: 1.05,
        facing: 1,
        injuryLevel: inj,
        expression: expr
      });

      if (!healed) {
        // Floating First-Aid Kit swooping toward Harong
        const p = loop / 1.15;
        const kx = w / 2 + 65 - p * 30;
        const ky = 112 + Math.sin(time * 8) * 4;
        ctx.save();
        ctx.translate(kx, ky);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 2.5;
        ctx.fillStyle = '#ffffff';
        drawRoundedRect(ctx, -18, -14, 36, 28, 7);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-4, -9, 8, 18);
        ctx.fillRect(-9, -4, 18, 8);
        ctx.restore();
      } else {
        // Healing sparkles + hearts + "+8 회복!" popup
        const hp = (loop - 1.15) / 1.45;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + hp * 2;
          const r = 24 + hp * 36;
          drawHeart(ctx, w / 2 + Math.cos(a) * r, 118 + Math.sin(a) * r * 0.6 - hp * 18, 7, '#34d399');
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - hp * 0.8);
        ctx.font = '900 16px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#1e293b';
        ctx.strokeText('💚 에너지 +8 · 밴드 안녕!', w / 2, 74 - hp * 18);
        ctx.fillStyle = '#86efac';
        ctx.fillText('💚 에너지 +8 · 밴드 안녕!', w / 2, 74 - hp * 18);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // ---- LIVE WEAPON SHOOTING DEMO (star_gun / bow / arrows_pack) ----
    const weaponId = itemId === 'star_gun' ? 'star_gun' : 'bow';
    const isArrow = weaponId === 'bow';
    const loop = time % 2.2;
    const fireTime = 0.5;
    const hitTime = isArrow ? 0.94 : 1.08;
    const demoState = Object.assign({}, state, { weapon: weaponId });

    // Monster walks in from right until hit!
    const monsterX = loop < fireTime
      ? 248 - (loop / fireTime) * 44
      : 204 - Math.min(1, (loop - fireTime) / (hitTime - fireTime)) * 10;

    // Harong recoil hop when shooting & cheers on hit!
    const recoilX = (loop >= fireTime && loop < fireTime + 0.14) ? -5 : 0;
    const cheerHop = (loop >= hitTime && loop < 1.85) ? Math.abs(Math.sin((loop - hitTime) * 14)) * -10 : 0;
    const expr = loop >= hitTime && loop < 1.85 ? 'cheer' : loop >= fireTime ? 'excited' : 'happy';

    drawDalsu(ctx, 64 + recoilX, floorY + cheerHop, {
      state: demoState,
      time,
      scale: 0.94,
      facing: 1,
      expression: expr,
      showWeapon: true
    });

    // Muzzle flash burst right when fired!
    if (loop >= fireTime && loop < fireTime + 0.18) {
      drawStar(ctx, 96, floorY - 32, 5, 13, 5, '#fef08a', '#f472b6');
    }

    // Flying Star Shot or Heart Arrow!
    if (loop >= fireTime && loop < hitTime) {
      const p = (loop - fireTime) / (hitTime - fireTime);
      const px = 96 + p * (monsterX - 104);
      const py = floorY - 32;
      if (isArrow) {
        // Speed wind streak
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px - 34, py); ctx.lineTo(px - 12, py); ctx.stroke();
        // Golden Heart Arrow!
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3.8;
        ctx.beginPath(); ctx.moveTo(px - 18, py); ctx.lineTo(px + 12, py); ctx.stroke();
        drawHeart(ctx, px + 15, py, 7, '#fb7185');
      } else {
        // Sparkle trail + Spinning Star Shot!
        drawStar(ctx, px - 18, py + 2, 4, 5, 2, '#fbcfe8');
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(time * 14);
        drawStar(ctx, 0, 0, 5, 12, 5, '#fde047', '#ec4899');
        ctx.restore();
      }
    }

    // Cave Monster alive before hit, star explosion + "🪙 +10개" after hit!
    if (loop < hitTime) {
      drawMonster(ctx, monsterX, floorY, {
        time,
        scale: 0.92,
        variant: 'cave',
        facing: -1
      });
    } else if (loop < 1.92) {
      const ep = (loop - hitTime) / (1.92 - hitTime);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const dist = 12 + ep * 42;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - ep);
        drawStar(ctx, monsterX + Math.cos(a) * dist, floorY - 30 + Math.sin(a) * dist, 4, 8, 3.2, i % 2 === 0 ? '#fde047' : '#c084fc');
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - ep * 0.85);
      ctx.font = '900 16px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1e293b';
      const hitLabel = isArrow ? '🏹 화살 명중! 🪙 +10개' : '⭐ 별탄 명중! 🪙 +10개';
      ctx.strokeText(hitLabel, monsterX - 18, floorY - 62 - ep * 24);
      ctx.fillStyle = '#fde047';
      ctx.fillText(hitLabel, monsterX - 18, floorY - 62 - ep * 24);
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Draws a crackling jagged electric lightning bolt between (x1, y1) and (x2, y2)!
   */
  function drawLightningBolt(ctx, x1, y1, x2, y2, opts = {}) {
    const segs = opts.segments || 7;
    const jitter = opts.jitter || 16;
    const color = opts.color || '#38bdf8';
    const core = opts.core || '#ffffff';
    const width = opts.width || 4.5;
    const seed = opts.seed || 0;

    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const wave = Math.sin(seed * 17.3 + i * 9.7) * jitter;
      pts.push({
        x: x1 + dx * t + nx * wave,
        y: y1 + dy * t + ny * wave
      });
    }
    pts.push({ x: x2, y: y2 });

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer electric glow
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 2.4;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Crisp mid bolt
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = width;
    ctx.stroke();

    // Blazing white core
    ctx.strokeStyle = core;
    ctx.lineWidth = Math.max(1.5, width * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  function drawSuperAuraBack(ctx, level, time, scale) {
    ctx.save();
    ctx.scale(scale, scale);
    const pulse = 1 + Math.sin(time * 14) * 0.08;
    const hue = level >= 5 ? (time * 240) % 360 : level === 4 ? 265 : level === 3 ? 195 : 46;
    const mainColor = level >= 5
      ? `hsla(${hue}, 95%, 62%, 0.55)`
      : level === 4
        ? 'rgba(167, 139, 250, 0.58)'
        : level === 3
          ? 'rgba(56, 189, 248, 0.62)'
          : 'rgba(250, 204, 21, 0.55)';
    const outerColor = level >= 5
      ? `hsla(${(hue + 90) % 360}, 95%, 60%, 0)`
      : level >= 3
        ? 'rgba(250, 204, 21, 0)'
        : 'rgba(251, 113, 133, 0)';

    // Pulsing super energy glow
    const grad = ctx.createRadialGradient(0, -10, 12, 0, -10, 74 * pulse);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.45, mainColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -10, 74 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Rising Super Saiyan / anime aura flames
    const flameCount = level >= 3 ? 8 : 5;
    for (let i = 0; i < flameCount; i++) {
      const a = (i / flameCount) * Math.PI * 2 + time * 3;
      const fx = Math.cos(a) * 44;
      const fy = -10 + Math.sin(a) * 48;
      const flameCol = level >= 5
        ? `hsl(${(hue + i * 45) % 360}, 95%, 68%)`
        : level === 4 ? '#c084fc' : level === 3 ? '#38bdf8' : '#fde047';
      drawStar(ctx, fx, fy, 4, 8 * pulse, 3.2, flameCol);
    }

    // Lv.2+: Orbiting Golden Stars / Books around Harong!
    if (level >= 2) {
      const orbs = level >= 5 ? 4 : 3;
      for (let i = 0; i < orbs; i++) {
        const ang = time * 5.2 + (i * Math.PI * 2) / orbs;
        const ox = Math.cos(ang) * 58;
        const oy = -10 + Math.sin(ang) * 28;
        drawStar(ctx, ox, oy, 5, 10, 4.5, '#fef08a', level >= 3 ? '#0284c7' : '#d97706');
      }
    }
    ctx.restore();
  }

  function drawSuperAuraFront(ctx, level, time, scale) {
    ctx.save();
    ctx.scale(scale, scale);
    // Crackling Electric Arcs wrapping around Harong's body (Lv.3+)!
    const arcCount = level >= 5 ? 5 : level === 4 ? 4 : 3;
    const tick = Math.floor(time * 18);
    for (let i = 0; i < arcCount; i++) {
      const a1 = (i * Math.PI * 2) / arcCount + time * 6;
      const a2 = a1 + 1.45;
      const r1 = 44 + Math.sin(tick + i * 3) * 8;
      const r2 = 46 + Math.cos(tick + i * 5) * 8;
      const boltColor = level >= 5
        ? `hsl(${(time * 260 + i * 70) % 360}, 95%, 62%)`
        : i % 2 === 0 ? '#38bdf8' : '#fde047';
      drawLightningBolt(
        ctx,
        Math.cos(a1) * r1, -10 + Math.sin(a1) * r1 * 1.15,
        Math.cos(a2) * r2, -10 + Math.sin(a2) * r2 * 1.15,
        { segments: 5, jitter: 10, color: boltColor, width: 3.2, seed: tick + i * 11 }
      );
    }
    ctx.restore();
  }

  /**
   * Draws the intensely glowing Radiant Professor Book pickup on Cave / Ski fields!
   */
  function drawRadiantProfessorBook(ctx, x, y, time, scale = 1) {
    ctx.save();
    const bob = Math.sin(time * 5.5 + x * 0.02) * 7;
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);

    // Spinning golden-rainbow light rays
    ctx.save();
    ctx.rotate(time * 2.2);
    for (let i = 0; i < 10; i++) {
      ctx.rotate(Math.PI / 5);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.5)' : 'rgba(56, 189, 248, 0.38)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9, -56);
      ctx.lineTo(9, -56);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Intense pulsing radiant halo
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    glow.addColorStop(0.45, 'rgba(250, 204, 21, 0.78)');
    glow.addColorStop(0.75, 'rgba(56, 189, 248, 0.35)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Golden Professor Hardcover Book!
    const tilt = Math.sin(time * 4) * 0.12;
    ctx.save();
    ctx.rotate(tilt);
    const bg = ctx.createLinearGradient(-20, -24, 20, 24);
    bg.addColorStop(0, '#fef08a');
    bg.addColorStop(0.5, '#f59e0b');
    bg.addColorStop(1, '#38bdf8');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3.2;
    drawRoundedRect(ctx, -20, -24, 40, 48, 7);
    ctx.fill();
    ctx.stroke();
    // Crisp white pages & spine
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(13, -20, 6, 40);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(-20, -24, 8, 48);
    // Big glowing Star / Lightning emblem on cover
    drawStar(ctx, 2, -2, 5, 11, 5, '#ffffff', '#b45309');
    ctx.restore();

    // Orbiting dazzling sparkles
    for (let i = 0; i < 4; i++) {
      const a = time * 4.5 + (i * Math.PI) / 2;
      drawStar(ctx, Math.cos(a) * 34, Math.sin(a) * 26, 4, 6.5, 2.6, i % 2 === 0 ? '#fef08a' : '#38bdf8');
    }

    // Crisp mini floating tag above
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3.5;
    ctx.font = '900 14px "Malgun Gothic", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeText('✨ 박사책!', 0, -36);
    ctx.fillText('✨ 박사책!', 0, -36);

    ctx.restore();
  }

  /**
   * FULL-SCREEN SPEEDY ANIME SUPER PROFESSOR TRANSFORMATION CUT-IN (1280x720)!
   * Giant Harong face fills the screen -> Glasses slide on + paw push -> Eyes FLASH bright!
   */
  function drawSuperTransformCutin(ctx, progress, level, state) {
    const W = ctx.canvas.width;
    const H = ctx.canvas.height;
    const p = Math.max(0, Math.min(1, progress));

    ctx.save();

    // 1. Dynamic high-speed anime backdrop!
    const bg = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * 0.72);
    if (level >= 5) {
      bg.addColorStop(0, '#fef08a');
      bg.addColorStop(0.42, '#ec4899');
      bg.addColorStop(0.75, '#4f46e5');
      bg.addColorStop(1, '#0f172a');
    } else if (level >= 3) {
      bg.addColorStop(0, '#e0f2fe');
      bg.addColorStop(0.4, '#0284c7');
      bg.addColorStop(0.78, '#1e1b4b');
      bg.addColorStop(1, '#020617');
    } else {
      bg.addColorStop(0, '#fef9c3');
      bg.addColorStop(0.45, '#f59e0b');
      bg.addColorStop(0.8, '#312e81');
      bg.addColorStop(1, '#0f172a');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Blazing anime radial speed lines!
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(p * 1.4);
    for (let i = 0; i < 36; i++) {
      ctx.rotate((Math.PI * 2) / 36);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.moveTo(220, 0);
      ctx.lineTo(820, -14);
      ctx.lineTo(820, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Electric background bolts for Lv.3+!
    if (level >= 3) {
      const tick = Math.floor(p * 26);
      drawLightningBolt(ctx, 40, 60, 290, 320, { color: '#38bdf8', width: 6, jitter: 28, seed: tick });
      drawLightningBolt(ctx, W - 40, 80, W - 280, 340, { color: '#fde047', width: 6, jitter: 28, seed: tick + 5 });
      drawLightningBolt(ctx, 90, H - 50, 330, H - 230, { color: '#fde047', width: 5, jitter: 22, seed: tick + 9 });
      drawLightningBolt(ctx, W - 80, H - 60, W - 320, H - 220, { color: '#38bdf8', width: 5, jitter: 22, seed: tick + 13 });
    }

    // 2. GIANT FULL-SCREEN CLOSE-UP OF HARONG'S FACE!
    const punchScale = p < 0.22
      ? 0.72 + (p / 0.22) * 0.34
      : p < 0.32
        ? 1.06 - ((p - 0.22) / 0.1) * 0.06
        : 1.0 + (p - 0.32) * 0.06;

    ctx.save();
    ctx.translate(W / 2, H / 2 + 22);
    ctx.scale(punchScale, punchScale);

    // Subtle white rim aura around giant face
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 278, 0, Math.PI * 2);
    ctx.fill();

    // Giant round Harong head (filling the screen!)
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(0, 0, 252, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy anime cheeks & whiskers
    ctx.fillStyle = '#fda4af';
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.ellipse(-168, 56, 46, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(168, 56, 46, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-205, 32); ctx.lineTo(-248, 16);
    ctx.moveTo(-205, 68); ctx.lineTo(-248, 74);
    ctx.moveTo(205, 32); ctx.lineTo(248, 16);
    ctx.moveTo(205, 68); ctx.lineTo(248, 74);
    ctx.stroke();

    // Confident heroic Harong eyes!
    const eyesFlash = p >= 0.48;
    ctx.fillStyle = eyesFlash ? '#0284c7' : '#1e293b';
    ctx.beginPath();
    ctx.ellipse(-98, -24, 34, 40, 0, 0, Math.PI * 2);
    ctx.ellipse(98, -24, 34, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    // Bright anime eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-84, -38, 13, 0, Math.PI * 2);
    ctx.arc(112, -38, 13, 0, Math.PI * 2);
    ctx.fill();
    // Confident determined cat smile `:3`!
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-64, 72);
    ctx.quadraticCurveTo(-32, 110, 0, 72);
    ctx.quadraticCurveTo(32, 110, 64, 72);
    ctx.stroke();

    // 3. PROFESSOR CAP SWOOPS DOWN ONTO HEAD!
    const capT = Math.min(1, Math.max(0, (p - 0.14) / 0.24));
    if (capT > 0) {
      const capY = -245 - (1 - capT) * 180;
      ctx.save();
      ctx.translate(0, capY);
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = level >= 3 ? '#facc15' : OUTLINE;
      ctx.lineWidth = 9;
      drawRoundedRect(ctx, -125, -24, 250, 56, 18);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -102);
      ctx.lineTo(220, -36);
      ctx.lineTo(0, 22);
      ctx.lineTo(-220, -36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Golden tassel
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.lineTo(185, -18);
      ctx.lineTo(195, 76);
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(195, 82, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. ANIME PROFESSOR GLASSES SLIDE ON + PAW PUSHES GLASSES UP!
    const glassT = Math.min(1, Math.max(0, (p - 0.18) / 0.26));
    if (glassT > 0) {
      const easeOut = 1 - Math.pow(1 - glassT, 3);
      const gy = -24 - (1 - easeOut) * 170;
      const frameCol = level >= 4 ? '#f59e0b' : level >= 3 ? '#0284c7' : '#312e81';

      ctx.save();
      ctx.translate(0, gy);
      // Glasses lenses with crisp anime reflection!
      ctx.lineWidth = 12;
      ctx.strokeStyle = frameCol;
      ctx.fillStyle = eyesFlash ? 'rgba(224, 242, 254, 0.72)' : 'rgba(224, 242, 254, 0.42)';
      [-98, 98].forEach((lx) => {
        ctx.beginPath();
        ctx.arc(lx, 0, 74, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Bridge & side arms
      ctx.beginPath();
      ctx.moveTo(-24, 0); ctx.lineTo(24, 0);
      ctx.moveTo(-172, 0); ctx.lineTo(-235, -14);
      ctx.moveTo(172, 0); ctx.lineTo(235, -14);
      ctx.stroke();

      // Diagonal anime glass SHINE sweep!
      if (p >= 0.42) {
        const shineP = Math.min(1, (p - 0.42) / 0.24);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.lineWidth = 22;
        [-98, 98].forEach((lx) => {
          ctx.save();
          ctx.beginPath();
          ctx.arc(lx, 0, 68, 0, Math.PI * 2);
          ctx.clip();
          const sx = lx - 110 + shineP * 220;
          ctx.beginPath();
          ctx.moveTo(sx - 30, -85);
          ctx.lineTo(sx + 30, 85);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      }

      // Cute Harong paw pushing up right edge of glasses frame ("안경 척!")
      const pawT = Math.min(1, Math.max(0, (p - 0.30) / 0.22));
      if (pawT > 0) {
        const pawY = 95 - pawT * 92;
        ctx.fillStyle = '#fffdf7';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.ellipse(212, pawY, 44, 34, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 5. BLINDING EYE FLASHES (눈빛 번쩍!!) RIGHT THROUGH BOTH LENSES!
      if (eyesFlash) {
        const fp = (p - 0.48) / 0.42;
        const flareScale = Math.sin(Math.min(1, fp * 1.4) * Math.PI) * 1.35 + 0.55;
        const flareCol = level >= 5 ? '#f472b6' : level >= 3 ? '#38bdf8' : '#facc15';
        [-98, 98].forEach((lx) => {
          ctx.save();
          ctx.translate(lx, 0);
          ctx.scale(flareScale, flareScale);
          // Horizontal blazing laser lens flare line!
          const lg = ctx.createLinearGradient(-150, 0, 150, 0);
          lg.addColorStop(0, 'rgba(255,255,255,0)');
          lg.addColorStop(0.5, 'rgba(255,255,255,0.98)');
          lg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(-150, -9, 300, 18);
          // Giant glowing 4-point star glint!
          drawStar(ctx, 0, 0, 4, 82, 16, '#ffffff', flareCol);
          drawStar(ctx, 0, 0, 4, 48, 10, '#fef08a');
          ctx.restore();
        });
      }
      ctx.restore();
    }

    ctx.restore(); // end giant face

    // 6. BOLD ANIME TITLE BANNER SLAM!
    if (p >= 0.42) {
      const bp = Math.min(1, (p - 0.42) / 0.16);
      const slideX = (1 - bp) * 420;
      const titles = [
        '💡 슈퍼 박사 변신!! Lv.1',
        '🌟 별빛 박사 진화!! Lv.2',
        '⚡ 썬더 박사 각성!! Lv.3 ⚡',
        '🌌 우주 천재 박사!! Lv.4 🌌',
        '👑 하이퍼 하롱이 박사 MAX!! 👑'
      ];
      const titleText = titles[Math.max(0, Math.min(4, level - 1))];
      ctx.save();
      ctx.translate(W / 2 + slideX, H - 94);
      ctx.rotate(-0.025);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = level >= 3 ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 6;
      drawRoundedRect(ctx, -430, -44, 860, 88, 22);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 44px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(titleText, 0, 2);
      ctx.restore();
    }

    // 7. Final blinding golden-white flash fade-out into gameplay!
    if (p >= 0.84) {
      const fp = (p - 0.84) / 0.16;
      ctx.fillStyle = `rgba(255, 253, 240, ${Math.min(1, fp * 1.15)})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  /**
   * Live Animated Mini Cave Evolution Demo for Shop Books Tab (Lv.1 ~ Lv.5)!
   */
  function drawBookSuperDemo(ctx, bookLevel, time, state) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Mini Crystal Cave Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(0.6, '#1e1b4b');
    bg.addColorStop(1, '#312e81');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const floorY = 176;
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, floorY, w, h - floorY);
    ctx.fillStyle = bookLevel >= 3 ? '#38bdf8' : '#facc15';
    ctx.fillRect(0, floorY, w, 7);

    const loop = time % 2.1;
    const monsterX = 212 - Math.min(1, loop / 1.1) * 26;
    const hitTime = 1.05;

    // Draw Super Professor Harong (with exact level aura, orbiting stars, electric arcs!)
    drawDalsu(ctx, 68, floorY - Math.abs(Math.sin(time * 7)) * 6, {
      state,
      time,
      scale: 0.9,
      facing: 1,
      superMode: true,
      superLevel: bookLevel,
      expression: 'aha'
    });

    // Level-specific flashy auto skill in action!
    if (bookLevel === 1) {
      // Lv.1: Glowing Lightbulb/Star Beams shooting automatically!
      const p = (loop % 1.05) / 1.05;
      const bx = 98 + p * (monsterX - 102);
      drawStar(ctx, bx, floorY - 36, 5, 11, 5, '#fef08a', '#f59e0b');
    } else if (bookLevel === 2) {
      // Lv.2: 3-Way Star Wave firing!
      const p = (loop % 1.05) / 1.05;
      [-24, 0, 24].forEach((dy) => {
        const bx = 98 + p * (monsterX - 100);
        const by = floorY - 36 + dy * p;
        drawStar(ctx, bx, by, 5, 9, 4, '#38bdf8', '#fef08a');
      });
    } else if (bookLevel === 3) {
      // Lv.3: Crackling Auto Chain Lightning zapping right from Harong to Monster!!
      if (loop >= 0.45 && loop < 1.35) {
        drawLightningBolt(ctx, 92, floorY - 38, monsterX, floorY - 34, {
          segments: 7, jitter: 16, color: '#38bdf8', width: 4.5, seed: Math.floor(time * 22)
        });
        drawLightningBolt(ctx, 92, floorY - 30, monsterX, floorY - 26, {
          segments: 6, jitter: 12, color: '#fde047', width: 2.8, seed: Math.floor(time * 22) + 4
        });
      }
    } else if (bookLevel === 4) {
      // Lv.4: Lightning + Cosmic Comets raining from above!
      if (loop >= 0.4 && loop < 1.35) {
        drawLightningBolt(ctx, 92, floorY - 36, monsterX, floorY - 32, {
          segments: 7, jitter: 15, color: '#c084fc', width: 4.2, seed: Math.floor(time * 22)
        });
      }
      const cp = Math.min(1, loop / hitTime);
      const cx = 135 + cp * (monsterX - 135);
      const cy = 22 + cp * (floorY - 56);
      drawStar(ctx, cx, cy, 5, 14, 6, '#e879f9', '#fef08a');
    } else if (bookLevel >= 5) {
      // Lv.5 MAX: Rainbow Super Laser Beam + Lightning Storm!
      if (loop >= 0.45 && loop < 1.45) {
        const lg = ctx.createLinearGradient(94, floorY - 46, 94, floorY - 18);
        lg.addColorStop(0, '#fb7185');
        lg.addColorStop(0.33, '#fde047');
        lg.addColorStop(0.66, '#34d399');
        lg.addColorStop(1, '#38bdf8');
        ctx.fillStyle = lg;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(94, floorY - 46, w - 94, 24);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(94, floorY - 38, w - 94, 8);
        drawLightningBolt(ctx, 96, floorY - 34, monsterX, floorY - 34, {
          segments: 7, jitter: 14, color: '#fef08a', width: 3.5, seed: Math.floor(time * 24)
        });
      }
    }

    // Target Cave Monster getting blasted!
    if (loop < hitTime) {
      drawMonster(ctx, monsterX, floorY, { time, scale: 0.88, variant: 'cave', facing: -1 });
    } else if (loop < 1.85) {
      const ep = (loop - hitTime) / 0.8;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - ep);
        drawStar(ctx, monsterX + Math.cos(a) * (10 + ep * 38), floorY - 30 + Math.sin(a) * (10 + ep * 38), 4, 8, 3, i % 2 === 0 ? '#38bdf8' : '#fde047');
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - ep * 0.8);
      ctx.font = '900 15px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1e293b';
      const pop = bookLevel >= 3 ? '⚡ 찌릿 처치! 🪙 +15개' : '💥 무적 처치! 🪙 +15개';
      ctx.strokeText(pop, monsterX - 20, floorY - 62 - ep * 20);
      ctx.fillStyle = '#fde047';
      ctx.fillText(pop, monsterX - 20, floorY - 62 - ep * 20);
      ctx.restore();
    }

    ctx.restore();
  }

  G.Art = {
    drawScenery,
    drawRoundedRect,
    drawStar,
    drawHeart,
    drawSpeechBubble,
    drawDalsu,
    drawMonster,
    drawMysticPeach,
    drawCaveEntrance,
    drawNurse,
    drawAmbulance,
    drawShopThumb,
    drawGearCaveDemo,
    drawLightningBolt,
    drawRadiantProfessorBook,
    drawSuperTransformCutin,
    drawBookSuperDemo
  };
})(window.DalsuGame);
