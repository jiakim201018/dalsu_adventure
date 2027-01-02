// Shared ink and shapes for the playable layers of the picture book.
(function (G) {
  const {ink,paper,shape} = G.ArtStyle;
  function pen(c, edge = ink, width = 3) {
    c.lineCap = c.lineJoin = 'round';
    function paint(fill, line, w, shape) {
      if (fill) { c.fillStyle = fill; shape ? c.fill(shape) : c.fill(); }
      if (line) { c.lineWidth = w; c.strokeStyle = line; shape ? c.stroke(shape) : c.stroke(); }
    }
    return {
      oval(x, y, a, b, fill, line = edge, w = width, angle = 0) {
        c.beginPath(); c.ellipse(x, y, a, b, angle, 0, Math.PI * 2); paint(fill, line, w);
      },
      box(x, y, a, b, r, fill, line = edge, w = width) {
        G.Art.drawRoundedRect(c, x, y, a, b, r); paint(fill, line, w);
      },
      path(d, fill, line = edge, w = width) { paint(fill, line, w, shape(d)); },
      stroke(d, line = edge, w = width) { paint(null, line, w, shape(d)); }
    };
  }

  // Some mobile readers recolor CSS backgrounds and SVG fills independently.
  // Paint both pad states once. Input still owns the same DOM boxes and classes.
  const glyphs = {
    jump:['점프','M0 -17 L16 -1 H7 V10 H-7 V-1 H-16Z M-9 14 H9 V17 H-9Z'],
    down:['숙이기','M-6 -14 H6 V-3 H15 L0 11 L-15 -3 H-6Z M-14 14 H14 V17 H-14Z'],
    dive:['내려가기','M-7 -14 H7 V-3 H16 L0 14 L-16 -3 H-7Z'],
    wing:['날개 펴기','M-1 12 Q-18 10 -17 -13 L-1 -5 Q2 -10 17 -13 Q17 11 -1 12Z'],
    trick:['공중 묘기','M1 -16 L15 -11 L7 2 L5 -5 A8 8 0 1 0 7 6 L14 6 A15 15 0 1 1 2 -14Z'],
    heal:['회복','M-6 -16 H6 V-6 H16 V6 H6 V16 H-6 V6 H-16 V-6 H-6Z'],
    shoot:['공격','M-15 -10 H9 V-7 H17 V0 H8 L4 5 H-4 L-6 14 H-16 L-12 0 H-15Z'],
    house:['우리 집','M-17 -1 L0 -16 L17 -1 H13 V13 H4 V3 H-4 V13 H-13 V-1Z'],
    pose:['인사하기','M-15 0 Q-18 -5 -13 -5 L-8 0 L-11 -10 Q-12 -15 -7 -13 L-4 -5 L-5 -14 Q-4 -19 0 -15 L2 -5 L3 -13 Q6 -17 8 -12 V-3 L11 -9 Q16 -13 15 -6 L12 8 Q5 21 -6 12Z'],
    chat:['대화','M-16 -6 Q-16 -13 -8 -13 H8 Q16 -13 16 -5 V3 Q16 10 7 10 H-2 L-11 16 V9 Q-16 8 -16 3Z'],
    enter:['들어가기','M-5 -16 H15 V16 H-5 V11 H9 V-11 H-5Z M-17 -3 H-7 V-9 L4 0 L-7 9 V3 H-17Z'],
    decor:['꾸미기','M-16 -11 H-11 V-15 H10 V-11 H15 V0 H3 V4 H-3 V-5 H10 V-7 H-11 V-9 H-16Z M-5 2 H5 V16 H-5Z'],
    mimi:['미미 부르기','M-9 -8 Q-18 -15 -18 2 Q-18 13 -12 7 Q-11 14 0 14 Q11 14 12 7 Q18 13 18 2 Q18 -15 9 -8 Q0 -15 -9 -8Z'],
    use:['살펴보기','M-15 0 L-10 -5 L-4 2 L11 -13 L17 -7 L-4 14Z'],
    none:['사용 안 함','M-10 -3 H10 V3 H-10Z']
  };

  // Only repaint a button when its meaning changes. Never replace an input target.
  let syncControls = ()=>{};
  function updateControls(name,s) { syncControls(name,s); }

  function drawControls() {
    const controls = document.getElementById('touch-controls');
    const stick = controls.querySelector('.joystick-base');
    const cluster = controls.querySelector('.pad-cluster');
    function sprite(parent, name, size, paint) {
      const cv = document.createElement('canvas');
      cv.className = name;
      cv.width = cv.height = Math.ceil(size * 3);
      cv.setAttribute('aria-hidden', 'true');
      const c = cv.getContext('2d');
      c.translate(cv.width / 2, cv.height / 2);
      c.scale(cv.width / size, cv.height / size);
      paint(pen(c), c);
      parent.appendChild(cv);
    }
    function halo({ oval }, y) {
      oval(0, y, 18, 5.7, '#fff7ce40', '#8a5526', 6, -.17);
      oval(0, y, 18, 5.7, null, '#ffc93e', 3, -.17);
    }
    for (const down of [false, true]) {
      const state = down ? 'pressed' : 'rest';
      sprite(stick, 'pad-base ' + state, 168, ({ oval }, c) => {
        const base = c.createRadialGradient(0,0,0,0,0,75);
        base.addColorStop(0, '#fff7df88');
        base.addColorStop(.38, '#fff7df88');
        base.addColorStop(.42, '#22466196');
        base.addColorStop(1, '#19364a99');
        oval(0,4,76,76,null,'#34324ca6',4);
        oval(0,0,75,75,null,down ? '#ffad26' : ink,6);
        oval(0,0,73,73,base,down ? '#ffe96c' : '#fff2c9',3);
        oval(0,0,70,70,null,'#ffffff70',3);
      });
      for (const el of stick.querySelectorAll('.joy-arrow')) {
        sprite(el, state, 44, ({ path }, c) => {
          c.rotate(['up','right','down','left'].indexOf(el.dataset.dir) * Math.PI / 2);
          path('M0 -7 L10 8 H-10Z', '#223145', null);
          path('M0 -9 L10 6 H-10Z', down ? '#ffcd52' : '#fffae9', null);
        });
      }
      for (const btn of cluster.querySelectorAll('.tbtn')) {
        const action = btn.dataset.action;
        const color = {special:'#f8a11c',confirm:'#16af87',action:'#338edb',cancel:'#f65a76'}[action];
        sprite(btn, 'pad-cap ' + state, 108, ({ oval, path, stroke }, c) => {
          if (action === 'confirm') {
            for (const side of [-1, 1]) {
              c.save();
              c.scale(side, 1);
              path('M25 -5 C33 -18 50 -22 48 -9 Q45 9 27 9Z', '#fffdf6', ink, 3.4);
              stroke('M31 5 Q41 3 44 -6', '#d9e9ff', 3);
              c.restore();
            }
          }
          if (down) oval(0,0,34,34,'#ffe77b',null);
          oval(0,down ? 1 : 3,29,29,ink,null);
          oval(0,0,28,28,'#fff4da',ink,3.3);
          oval(0,0,23.4,23.4,color,null);
          path('M-22 8 Q0 30 22 8 C15 29 -15 29 -22 8Z','#38234044',null);
        });
      }
    }
    const buttons=Array.from(cluster.querySelectorAll('.tbtn'));
    function setButton(btn,kind,enabled) {
      const active=!!enabled && kind!=='none';
      const key=kind+(active?'1':'0');
      if(btn.dataset.state===key) return;
      btn.dataset.state=key;
      btn.dataset.glyph=kind;
      btn.setAttribute('aria-label',glyphs[kind][0]);
      btn.setAttribute('aria-disabled',String(!active));
      btn.classList.toggle('unavailable',!active);
      for (const cv of btn.querySelectorAll('.symbol')) cv.remove();
      sprite(btn,'symbol',60,({path,oval,stroke})=>{
        path(glyphs[kind][1],'#fffcf0','#253657',2.2);
        if(kind==='chat') for(const x of [-9,0,9]) oval(x,-1,2.4,2.4,ink,null);
        if(kind==='mimi'){
          oval(-2,-10,12,5,'#ff4b6e',ink,1.7,-.22);
          for(const x of [-5,5]) oval(x,2,2,2.8,ink,null);
          stroke('M-2 7 q2 3 4 0',ink,1.5);
        }
        if(kind==='decor') path('M-12 -16 H8 V-7 H-12Z','#ffca54',ink,2);
      });
    }
    syncControls=(name,s)=>{
      const state=G.state;
      const social=name==='village'||name==='home';
      if(controls.dataset.scene!==name) {
        controls.dataset.scene=name;
        // The green bottom button always jumps, regardless of keyboard bindings.
        for(const b of buttons) {
          const a=b.dataset.action;
          b.dataset.input=social && a==='confirm'?'cancel':social && a==='cancel'?'confirm':a;
        }
        for(const el of stick.querySelectorAll('.joy-arrow')) {
          const horizontal=['left','right'].includes(el.dataset.dir);
          const used=horizontal?!['ride','ski'].includes(name):!['village','cave'].includes(name);
          el.classList.toggle('unavailable',!used);
        }
      }
      let action='shoot',special='heal',confirm='jump',cancel='none';
      let canUse=true, canHop=true, canAct=true, canSpecial=true;
      if(name==='village') {
        action='pose'; special='house'; cancel='jump';
        const friend=s.getNearbyNeighbor(), place=s.getNearbyLandmark();
        confirm=friend && (!place || Math.abs(friend.x-s.x)<=Math.abs(place.x-s.x))?'chat':'enter';
        canUse=!!(friend||place);
      } else if(name==='home') {
        action='mimi'; special='decor'; cancel='jump';
        const near=s.getNearbyHotspot();
        confirm=near?.id?.startsWith('visitor_')?'chat':'use';
        canUse=!!near || (state.pet && state.pet!=='none' && Math.hypot(s.x-s.petX,s.y-s.petY)<92);
      } else {
        canSpecial=state.medkits>0 && state.energy<state.maxEnergy;
        canAct=state.starAmmo>0 || state.arrows>0;
        if(name==='boat') confirm='none';
        if(name==='cave') {
          cancel='wing'; canHop=!s.player.onGround && s.player.canDoubleJump;
        }
        if(name==='ski') {
          cancel=s.flight?'dive':'down';
          canHop=canUse=!s.ramp && (!s.flight || s.flight.end-s.distance>420);
        }
        if(name==='ride' && s.road?.flight) {
          confirm='trick'; canUse=!s.road.flight.trick && s.road.flight.p<.94;
        }
      }
      const blocked=s.finished || s.seatbeltCutin || s.cutin || s.ambulanceRescue || s.krakenDying;
      for(const btn of buttons) {
        switch(btn.dataset.input) {
          case 'confirm':setButton(btn,confirm,canUse&&!blocked);break;
          case 'cancel':setButton(btn,cancel,canHop&&!blocked);break;
          case 'special':setButton(btn,special,canSpecial&&!blocked);break;
          case 'action':setButton(btn,action,canAct&&!blocked);break;
        }
      }
    };
    sprite(stick, 'pad-face', 66, pen => {
      const {oval, path} = pen;
      oval(0,0,23,21,'#fffdf3',ink,3);
      path('M-19 6 Q0 24 19 6 Q3 33 -19 6Z','#f9ccc0',null);
      for (const x of [-8,8]) oval(x,-2,3.2,3.2,ink,null);
      oval(0,7,4,4.5,'#f76272',null);
      halo(pen,-20);
    });
    sprite(cluster, 'pad-halo', 46, pen => halo(pen,0));
    sprite(stick.querySelector('.joy-thumb-dot'), 'pad-dot', 24, ({oval}) => {
      oval(0,0,10,10,'#ffc934','#fff',2.5);
      oval(-3,-3,3,3,'#fff7cf',null);
    });
  }

  // Floppy ears, raspberry beret, gold bow, purple apron and paint palette.
  function mimi(c, t, cheer, step) {
    const { oval, path, stroke, box } = pen(c, ink, 2.7);
    const cream = '#fff7e7', berry = '#e33868';
    for (const side of [-1, 1]) {
      const swing = side * (.48 + .08 * Math.sin(4 * t));
      oval(side * 43, -33, 13, 34, cream, ink, 3, -swing);
      oval(side * 45, -30, 7, 23, '#ffadb9', null, 0, -swing);
    }
    path('M-18 -19 Q-24 -10 -28 17 Q0 29 28 17 L19 -19Z', '#aa78d4');
    stroke('M-24 13 Q0 21 24 13', '#d4b1ec', 2);
    box(-12, 3, 24, 10, 4, '#cf99ed', '#815591', 1.5);
    path('M0 -9 Q-21 -24 -14 -1 Q-10 1 0 -7 Q19 6 14 -14 Q12 -18 0 -9', '#ffcb53', '#97511d', 2);
    oval(0, -9, 4, 4, '#ffdf72','#a45224',1.5);
    oval(0, -42, 38, 30, cream);
    for (const side of [-1, 1]) {
      const x = side * 15;
      oval(side * 23, -32, 7.5, 4, '#ffb1b8', null);
      if (cheer || t % 3.9 < .14) stroke(`M${x-6} -40 q6 -10 12 0`, ink, 3.6);
      else {
        oval(x, -42, 5.8, 7.6, '#432738', null);
        oval(x - 1.4, -45, 2.4, 2.4, 'white', null);
        stroke(`M${x} -48 l${side*7} -3`, ink, 2);
      }
    }
    path('M-7 -33 Q0 -30 7 -33 Q1 -15 -7 -33Z','#f66682',ink,2);
    oval(0, -36, 3.8, 2.5, '#ee8293', null);
    path('M-26 -60 Q-28 -46 -13 -52 Q-1 -43 7 -57 Q22 -47 27 -65Z','#ffe5c9','#b67a67',1.8);
    c.save(); c.translate(-5, -69); c.rotate(-.25 + step * .05);
    oval(5,-18,5,6,berry);
    path('M-40 7 C-49 -12 -13 -22 14 -18 Q46 -16 36 6 Q9 -2 -40 7Z',berry);
    stroke('M-29 -5 Q-21 -11 -8 -12','#ff90ac',4);
    G.Art.drawStar(c,-21,0,5,11,6,'#ffe562','#934320');
    c.restore();
    c.save(); c.translate(-21, -3); c.rotate(cheer ? .55 * Math.sin(t*12) : .26 + step*.3);
    oval(-11,-1,12,10,cream);
    oval(-18,-11,10,12,cream);
    oval(-18,-9,5,4,'#ff8fa7',null);
    for (let i=-1;i<=1;i++) oval(-18+i*5,-16+Math.abs(i),1.9,2.3,'#ff8fa7',null);
    c.restore();
    oval(26,6,10,11,cream);
    c.save(); c.translate(34, -4); c.rotate(-.38);
    oval(0,0,19,13,'#edaf6e');
    ['#f24563','#ffed64','#44b796','#508aeb','#a556c8'].forEach((v,i)=>{
      const a=i*1.13-2.56;
      oval(13*Math.cos(a),8*Math.sin(a),3.4,3,v,null);
    });
    oval(-8,4,4,3,cream,'#955030',1.3);
    c.restore();
  }

  const houses = [
    ['interior', 240, '#ad83ee', '#fff1d5', '#69479e'],
    ['home', 620, '#ff7586', '#fff2c1', '#c23855'],
    ['shop', 1420, '#ffab44', '#fff0ec', '#ca5535'],
    ['hospital', 1790, '#52ccbd', '#e1fcff', '#197686']
  ];
  function facade(c, [id,x,roof,wall,trim], t, open, snow, count) {
    c.save(); c.translate(x,540);
    const {oval,box,path,stroke} = pen(c, ink, 4.5);
    const home = id === 'home', clinic = id === 'hospital', store = id === 'shop';
    oval(0,2,167,20,'#32513b50',null);
    box(-140,-208,280,210,24,wall);
    box(-146,-27,292,32,14,trim);
    box(-152,-13,304,20,10,'#fff3cc');
    box(-137,-183,274,43,14,'#73305326',null);
    if (home) {
      G.Trips.storyRoof(c,t,count);
      if(snow) stroke('M-135 -276 Q-76 -281 -33 -263 M31 -263 Q75 -281 132 -276','#fff',9);
    } else {
      box(-148,-250,296,98,35,roof);
      stroke('M-127 -220 Q-126 -239 -104 -239 H105',snow?'white':'#ffffff90',10);
      if (clinic) {
        box(-157,-185,314,26,12,'#eafffa');
        oval(0,-213,46,46,'#fff');
        box(-11,-243,22,60,5,'#f84f70',null);
        box(-30,-224,60,22,5,'#f84f70',null);
      } else {
        for(let i=0;i<9;i++){
          box(-153+i*34,-209,34,60,15,i%2?'#fffde8':roof,trim,3);
        }
        if(store) {
          oval(0,-234,39,36,'#fff4bd');
          path('M-26 -237 Q0 -261 26 -237 Q2 -211 -26 -237Z','#ff697d');
          stroke('M-29 -244 L-29 -230 M29 -244 L29 -230',ink,5);
        } else {
          for(let i=-1;i<=1;i++) oval(i*24,-228,15,16,['#ff8fb1','#ffd45c','#70e4cc'][i+1]);
        }
      }
    }
    // A hinged door reveals a lit hallway. The two shutters lift independently.
    box(-45,-137,90,137,30,'#64394b');
    box(-36,-127,72,124,24,'#ffca65',null);
    path('M-32 -11 L-17 -90 L19 -90 L33 -11Z','#fff5a5',null);
    c.save(); c.translate(-43,0); c.scale(1-.84*open,1);
    box(0,-134,86,134,25,home?'#6cded8':roof);
    box(14,-118,58,50,16,'#e0faff',trim,3);
    stroke('M23 -87 L39 -105 M36 -84 L52 -100','white',6);
    oval(67,-42,8,8,'#ffdf66'); c.restore();
    box(-54,-5,108,14,7,'#ffe5b6');
    for(const side of [-1,1]){
      c.save(); c.translate(94*side,-94);
      box(-32,-39,64,79,17,'#fffdeb');
      box(-26,-32,52,65,12,'#8cdaee',trim,3);
      if (side>0 && open>.02) {
        c.save(); c.beginPath(); c.rect(-30,-39,60,75);c.clip();
        const y=57-open*51;
        if(clinic) G.Art.drawNurse(c,0,y+16,t,{scale:.67,wave:true});
        else if(id==='interior') G.HomeArt.drawDesigner(c,0,y+20,t,.56,'cheer');
        else {
          for (const k of [-1,1]) oval(k*15,y-14,7,8,home?'#ffc476':'#eedfff',ink,2);
          oval(0,y,22,18,home?'#ffc476':'#eedfff');
          for (const k of [-1,1]) oval(k*9,y,2,3,ink,null);
          oval(0,y+6,4,3,'#743646',null);
        }
        c.restore();
        oval(22,25-open*(32+9*Math.sin(t*10)),9,11,'#fff4e4',ink,3,.42*Math.sin(t*10));
      } else {
        stroke('M0 -32 V33 M-26 0 H26',trim,4);
        stroke('M-18 -10 l9 -12 M9 22 l9 -12','white',4);
      }
      box(-39,32,78,12,5,'#fff7cf');
      if(side<0) for(let i=-1;i<=1;i++){
        oval(i*18,26,12,8,'#58b781',ink,2);
        oval(i*18,19,8,8,i?'#f77e80':'#ffe470',ink,2);
      }
      c.restore();
    }
    c.restore();
  }

  // The valley stays identical in every season. Only the sky objects move with the weather.
  function valley(c, camera) {
    c.save();
    const {oval, path, stroke} = pen(c);
    const sky = c.createLinearGradient(0, 0, 0, 370);
    sky.addColorStop(0, '#88c9ed');
    sky.addColorStop(1, '#e0f6f2');
    c.fillStyle = sky;
    c.fillRect(0, 0, 1280, 524);
    c.translate(-camera * .12, 0);
    path('M-5 326 Q99 222 181 265 C275 305 331 130 430 209 S559 308 680 229 S838 227 914 270 C1037 315 1083 133 1199 219 S1318 198 1400 219 V525 H-5Z', '#94c3d9', '#82b8d1');
    path('M-5 224 Q72 191 197 302 T453 302 Q588 212 748 328 C900 426 937 185 1098 289 Q1203 371 1400 246 V525 H-5Z', '#78bcb4', '#6aafae');
    c.translate(-camera * .13, 0);
    for (let i = 0; i < 34; i++) {
      const x = i * 47;
      const y = 356 + 22 * Math.sin(i * .63) + 13 * Math.sin(i * 3);
      oval(x, y + 93, 42, 128, i % 2 ? '#5cae9e' : '#64b799', null);
      stroke('M'+x+' '+y+' v64 m-16 -43 l16 13 14 -15', '#469b89', 5);
    }
    c.translate(-camera * .09, 0);
    for (let i = 0; i < 17; i++) {
      c.save();
      c.translate(i * 101, 413 + 22 * Math.cos(i * 4));
      c.fillStyle = '#65ba7d';
      c.fillRect(-54, 20, 108, 120);
      path('M-60 28 Q-74 -19 -34 -20 C-35 -81 48 -82 43 -18 Q80 -13 57 30Z', i%2 ? '#9cdb73' : '#80cf80', '#57ac80');
      stroke('M-19 -27 Q-14 -44 3 -45 M25 -11 l6 2', '#c4ed91', 6);
      for(const x of [-30, -18, 27]) oval(x, x===-18 ? 9 : 0, 5, 5, '#ffeab5', null);
      c.restore();
    }
    c.restore();
  }

  function weather(c, type, t, camera) {
    c.save();
    const {oval, stroke, path} = pen(c);
    const rain = type === 'rain', snow = type === 'snow', wind = type === 'breeze';
    if (type === 'sun') {
      c.save();
      c.translate(670 - camera * .08, 83 + 5 * Math.sin(t));
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6);
        stroke('M0 55 v10', '#ffb033', 8);
      }
      oval(0, 0, 45, 45, '#ffdf61', '#e68233', 4);
      for (const x of [-25,25]) oval(x, 9, 8, 5, '#ffa055', null);
      stroke('M-22 -2 q6 -12 12 0 M10 -2 q6 -12 12 0 M-9 10 q9 10 18 0', '#733848', 4);
      c.restore();
    }
    const clouds = rain || snow ? 6 : wind ? 4 : 2;
    for (let i = 0; i < clouds; i++) {
      const drift = wind ? t * 44 : 23 * Math.sin(t * .32 + i);
      const x = ((i + .5) * 1680 / clouds + drift - camera * .09) % 1680 - 165;
      c.save();
      c.translate(x, 93 + (i%2 ? 28 : -9) + 5 * Math.sin(t + i));
      const k = (rain || snow ? 1.26 : .89) + .12 * Math.cos(i * 4);
      c.scale(k, k);
      path('M-83 21 C-126 15 -112 -41 -65 -27 C-57 -70 -1 -76 20 -38 Q57 -57 70 -16 C114 -24 123 29 78 28 Q-6 34 -83 21Z',
        rain ? '#92a8d2' : snow ? '#dceaff' : '#f9fdff', rain ? '#576c9f' : '#79add3');
      path('M-98 8 Q-83 19 -62 8 Q-37 27 -14 9 Q7 22 21 5 Q48 23 68 9 Q96 18 104 5 Q105 28 76 27 Q-86 32 -98 8Z', rain ? '#788fbc' : '#bfdff6', null);
      stroke('M-53 -30 Q-44 -54 -20 -51 M-10 -48 l4 2', rain ? '#bbcceb' : '#fff', 6);
      if (wind) stroke('M-119 43 h103 q26 0 17 16 q-10 10 -15 0 M-80 56 h37', '#f5ffff', 5);
      if (rain || snow) for (const dx of [-48,0,48]) {
        const y = 44 + 6*Math.sin(t*3 + dx);
        c.save(); c.translate(dx,y);
        if (rain) path('M3 -8 Q-12 5 -3 9 Q7 12 3 -8Z','#52abed','#f1ffff',2);
        else stroke('M0 -9 V9 M-8 -5 L8 5 M-8 5 L8 -5','#fff',4);
        c.restore();
      }
      c.restore();
    }
    c.restore();
  }

  // Sparse, crisp particles between the rooftops and the foreground actors.
  function precipitation(c, type, t, camera) {
    if (type === 'sun') return;
    c.save();
    const {oval, stroke} = pen(c);
    for (let i = 0; i < 48; i++) {
      const x = ((i*371 - camera*.65 + t*(type==='breeze'?136:-56))%1390+1390)%1390-40;
      const y = 140 + (i*137+t*(type==='rain'?460:54))%530;
      if (type==='rain') stroke(`M${x} ${y} l-7 22`, '#dbf5ff', 4);
      if (type==='snow') oval(x+16*Math.sin(i+t*2),y,3+i%5,3+i%5,'#fff','#c0e1fa',1);
      if (type==='breeze') oval(x,y+28*Math.sin(t*3+i),9,5,i%2?'#ffb9c0':'#fff0d1',null,0,t*3+i);
    }
    c.restore();
  }

  function outfit(c, type, x, y, t, flip=1) {
    c.save(); c.translate(x,y); c.scale(flip,1);
    const {oval,stroke,path,box}=pen(c);
    if(type==='rain'){
      c.translate(8,Math.sin(t*4)*3);
      stroke('M0 -118 L34 -41 q10 28 -7 18',ink,5);
      path('M-70 -103 Q-56 -163 0 -152 Q60 -145 69 -103 Q48 -122 31 -102 Q0 -122 -23 -102 Q-43 -119 -70 -103Z','#ffbf39');
      path('M-23 -102 Q-27 -142 0 -152 Q27 -134 31 -102 Q0 -122 -23 -102Z','#fff5c6');
      oval(0,-154,6,6,'#ff7169');
    } else if(type==='snow'){
      box(-22,-41,44,12,6,'#f75865');
      box(-23,-35,12,22,4,'#fb646f');
      stroke('M-20 -20 h6','#fffbe3',4);
    } else if(type==='breeze'){
      c.translate(34,-34); stroke('M0 4 L7 -41','#8d5238',5);
      c.translate(7,-41); c.rotate(t*5);
      for(const col of ['#ff9a93','#ffe459','#69dbec','#fbbceb']){
        path('M0 0 L-8 -18 Q0 -30 12 -22Z',col,ink,2);c.rotate(Math.PI/2);
      }
      oval(0,0,5,5,'white');
    }
    c.restore();
  }


  function ward(c, t, ring, cooking) {
    c.save();
    const {oval,box,path,stroke}=pen(c, ink, 5);
    const colors=['#b0e4dc','#ffdeae'];
    for(let i=0;i<2;i++){
      c.save(); c.translate(i*640,58);
      box(0,0,640,325,0,colors[i]);
      for(let j=0;j<10;j++) box(11+j*64,0,30,296,2,'#fff2',null);
      box(0,289,640,38,5,'#fff8e5');
      c.restore();
    }
    box(0,378,1280,198,0,'#ffda96');
    for(let j=0;j<4;j++) {
      const y=395+j*50;
      for(let x=-120+j%2*120;x<1280;x+=240)box(x,y,240,50,5,'#ffdfaa','#eab477',2);
    }
    // Sunlit window, tied curtains, bedside lamp and wall clock.
    box(25,105,179,185,22,'#fff9de');
    box(36,118,157,155,14,'#90dfff');
    oval(107,182,38,16,'#fff',null);
    oval(100,171,19,13,'#fff',null);
    path('M38 256 Q94 188 192 246 V271 H38Z','#7fca8a',null);
    stroke('M116 122 V270 M37 208 H192','#fff7dc',9);
    for (let k=0;k<2;k++) {
      c.save(); c.translate(k?205:23,104); c.scale(k?-1:1,1);
      path('M0 0 H55 Q60 60 21 104 L43 176 Q17 191 -4 177Z','#ff9595');
      box(-3,99,30,15,6,'#ffda55'); c.restore();
    }
    box(10,90,209,18,8,'#bd7653');
    oval(553,163,48,48,'#f79186');
    oval(553,163,38,38,'#fffbea',null);
    stroke('M553 134 V163 L574 171');
    oval(553,163,6,6,'#fac555');
    // Shelves and tub of utensils.
    box(679,106,223,149,18,'#c27e56');
    box(690,116,201,125,14,'#ffe7bd');
    for(let i=0;i<8;i++){
      const x=704+i%4*47,y=i<4?135:196;
      box(x,y,30,38,9,['#81dcdb','#f58b94','#a9a9fa'][i%3],ink,3);
      box(x-2,y-4,34,11,4,'#fff',ink,3);
      G.Art.drawHeart(c,x+15,y+23,7,'white');
    }
    box(680,173,222,13,4,'#f8b570');
    box(952,111,297,74,15,'#64cabc');
    for(let k=0;k<3;k++) {
      box(960+k*96,117,91,62,10,'#fffbe6',ink,3);
      oval(1006+k*96,162,6,6,'#e67e55',ink,3);
    }
    oval(1092,456,183,15,'#6f403827',null);
    box(965,320,271,133,16,'#4ba8ac');
    box(978,340,113,95,10,'#b5efe0');
    for(let k=0;k<2;k++){
      box(1103,340+k*49,119,45,8,'#fff7df');
      box(1150,348+k*49,27,9,4,'#f4a858',ink,3);
    }
    box(949,309,303,27,10,'#fffbef');
    box(990,296,134,14,6,cooking?'#ff6848':'#788699');
    c.save(); c.translate(1056,295+(cooking?Math.sin(t*20)*5:0));
    box(-65,-37,130,14,6,'#47576f');
    box(-47,-52,94,55,21,'#f16c58');
    stroke('M-34 -34 v13','#ffcca3',6);
    c.rotate(cooking ? .1*Math.sin(t*20):0);
    box(-52,-61,104,14,7,'#ffdd7f'); box(-12,-72,24,12,6,'#354660'); c.restore();
    stroke('M1175 267 l-12 -39 M1180 272 l14 -47','#86512c',9);
    oval(1161,224,10,15,'#de9961');oval(1196,219,9,14,'#f1b878');
    box(1153,256,51,52,10,'#fff8e4');G.Art.drawHeart(c,1178,282,12,'#f45a74');
    // Bed with separate mattress, pillow, patchwork quilt, rails and wheels.
    oval(350,482,257,22,'#69334727',null);
    for(const x of [186,536]){
      box(x-13,393,26,76,9,'#eee4ed');
      oval(x,463,19,19,'#617896'); oval(x,463,8,8,'#fff',ink,3);
    }
    box(145,281,46,151,22,'#ffb479');
    box(171,342,381,70,28,'#fff6eb');
    path('M176 337 Q161 279 214 289 Q291 291 297 341 Q247 358 176 337Z','white');
    box(266,353,285,66,19,'#ff91a1');
    for(let i=0;i<5;i++) {
      box(279+52*i,359,48,50,9,i%2?'#ffd2d1':'#ffb2b3',null);
      G.Art.drawStar(c,303+52*i,383,5,14,7,'#fff2ad','#c65869');
    }
    box(144,412,434,27,10,'#fff6d7');
    box(537,323,42,110,20,'#ffb479');
    if(ring!==null){
      c.translate(108,423);
      oval(0,12,81,74,'#a73149');
      oval(0,0,81,74,'#fc6976');
      oval(0,-1,69,62,'#fff8cc','#ab4237',3);
      c.rotate(Math.sin(t*(ring?26:5))*(ring ? .3 : .1));
      oval(0,-39,8,9,'#ec9142'); oval(0,33,12,12,'#ec9142');
      path('M-42 25 Q-27 13 -28 -9 C-28 -48 28 -48 28 -9 Q28 13 42 25Z','#ffbf21');
      stroke('M-18 -7 Q-16 -20 -9 -20','white',6);
      stroke('M-46 0 Q-57 -20 -39 -33 M46 0 Q57 -20 39 -33','#d54c4b',6);
    }
    c.restore();
  }

  // A ball, a kiss and a star travel back and forth between two friends.
  function exchange(c, kind, x, y, endX, endY, p, size=33){
    const u = .5-.5*Math.cos(p*Math.PI*2);
    c.save(); c.translate(x+(endX-x)*u,y+(endY-y)*u-Math.sin(u*Math.PI)*84);
    c.rotate(Math.sin(p*6.28)*.4);
    const {oval,path}=pen(c);
    if(kind==='living'){
      const {box}=pen(c);
      box(-31,-22,62,44,13,'#fff4f9');
      G.Art.drawHeart(c,0,0,14,'#ed6c8c');
    }else if(kind==='garden'){
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);oval(0,17,11,16,'#ff92aa');}
      oval(0,0,13,13,'#ffe461');
    }else if(kind==='snow'){
      oval(0,0,size,size,'#fff','#5a91bf',4);
      oval(-8,-8,12,8,'#cdf0ff',null);
    }else if(kind===0) G.Art.drawHeart(c,0,0,size,'#ff567d');
    else if(kind===1) G.Art.drawStar(c,0,0,5,size,size*.55,'#ffdf57','#b04d24');
    else {
      oval(0,0,size,size,'#69dcfc');
      c.rotate(p*6.28);
      c.scale(size/30,size/30);
      path('M-30 0 Q0 -26 30 0 Q0 24 -30 0','#fff6be');
      oval(-12,-13,6,4,'#fff',null);
    }
    c.restore();
  }


  function playdate(c, id, sky, t, action, age) {
    c.save();
    const {oval}=pen(c);
    c.fillStyle={sun:'#bcefff',rain:'#a4c5ec',snow:'#cddffc',breeze:'#ffdeb8'}[sky];
    c.fillRect(0,0,640,300);
    oval(310,320,470,137,sky==='snow'?'#fff':'#b3e891','#5d9477');
    oval(327,260,295,27,'#4d796832',null);
    const p=Math.min(1,age/2.1);
    const jump=side=>Math.max(0,Math.sin((p*4-side)*Math.PI))*48;
    const dancing=action===0 && p<1;
    const x=dancing?Math.sin(p*6.28)*40:0;
    const left=157+x,right=483-x;
    const y1=250-(dancing?jump(0):0), y2=250-(dancing?jump(1):0);
    if (dancing && sky==='rain') {
      for(const px of [left,right]) {
        oval(px,254,84,16,'#70cef4','#fcffff',4);
        for(let j=-2;j<=2;j++) oval(px+j*32,245-(jump(0)+jump(1))*Math.abs(j)*.8,6,9,'#63b9eb','#fff',2);
      }
    }
    G.Art.drawDalsu(c,left,y1,{scale:1.93,time:t,expression:dancing?'cheer':'happy',facing:1});
    // A different response to each pass, grounded at the feet.
    c.save();c.translate(right,y2);
    const beat=dancing?Math.sin(p*Math.PI*4):0;
    if (id==='tori') c.translate(0,-28*Math.abs(beat));
    if (id==='bori') c.rotate(beat*.19);
    if (id==='mochi') c.translate(beat*36,0);
    if (id==='kong') c.rotate(-beat*.23);
    if (id==='lulu') c.translate(beat*23,-beat*22);
    G.Neighbors.drawNeighbor(c,id,0,0,{time:t,scale:1.95,happy:p<1,facing:-1});
    if(dancing){
      const charm={tori:'🌸',bori:'🍰',mochi:'🎀',kong:'⭐',lulu:'✨'}[id];
      c.textAlign='center'; c.font='42px sans-serif';
      c.fillText(charm,88,-104+beat*14);
    }
    c.restore();
    if (!dancing) {
      for(const px of [left,right]) {
        c.save(); c.translate(px,245); c.scale(1.5,1.5);
        outfit(c,sky,0,0,t,px===left?1:-1); c.restore();
      }
    }
    if(action===0) exchange(c,{sun:2,breeze:1,rain:0,snow:'snow'}[sky],right-56,y2-68,left+73,y1-68,p,35);
    if(action===2){
      c.textAlign='center';c.font='76px sans-serif';
      c.fillText('🎁',403-Math.min(1,p*2)*159,200-Math.sin(p*3.14)*96);
    }
    if(p<1 && action!==0) for(let k=0;k<4;k++) G.Art.drawHeart(c,196+k*83,222-168*p+12*Math.sin(k+t),17,'#ff647c');
    c.restore();
  }

  function costume(c, theme, v, t, index) {
    c.save();
    const {oval,box,path,stroke}=pen(c,ink,2.7);
    const color=['#ff8eb2','#78c9fb','#c6a4fa','#78deb7','#ffbf67'][index%5];
    const wiggle=Math.sin(5*t+index);
    c.translate(0,-81+wiggle*2);
    if(theme==='kitchen'){
      path('M-19 5 L-22 -8 C-50 -19 -25 -44 -14 -32 Q1 -56 15 -32 C40 -43 45 -15 23 -8 L19 5Z','#fff');
      box(-22,-4,44,12,5,color);
      stroke('M-10 -20 l2 10 M10 -20 l-2 10','#c5ddec',3);
      c.translate(30,54);c.rotate(.45+wiggle*.2);box(-3,-16,7,35,3,'#d99852');oval(0,-19,8,11,'#ffdb9a');
    }else if(theme==='garden'){
      for(let k=-2;k<=2;k++){
        const y=k*k*2-5;
        oval(k*12,y,9,9,k%2?'#fff9db':color);
        oval(k*12,y,4,4,'#ff9f29',null);
      }
      c.translate(31,56);c.rotate(.4*wiggle);
      stroke('M0 12 V-23','#306c4f',4);
      oval(-6,-6,9,4,'#54ce78',ink,2,.6);
      for(let k=0;k<5;k++){c.save();c.translate(0,-23);c.rotate(k*1.256);oval(0,9,6,8,color,ink,2);c.restore();}
      oval(0,-23,6,6,'#ffdf69');
    }else if(theme==='playroom'){
      path('M-28 5 L-28 -20 L-14 -9 L0 -28 L14 -9 L28 -20 L25 5Z','#ffd94e');
      box(-27,-2,54,10,5,color);
      G.Art.drawStar(c,0,-8,5,10,5,'white',ink);
      c.translate(32,48);c.rotate(.3*wiggle);
      stroke('M0 12 L3 -24');
      G.Art.drawStar(c,3,-30,5,14,7,color,ink);
    }else{
      path('M-26 3 Q-23 -44 12 -34 Q36 -30 38 -11 Q16 -18 25 5Z',color);
      oval(38,-10+wiggle*3,9,9,'#fffdee');
      G.Art.drawStar(c,-4,-19,5,9,5,'#fff6bb',ink);
      box(-28,-4,56,12,6,'#fffdf0');
      c.translate(14,60);c.rotate(-.32+wiggle*.1);
      box(-21,-14,42,28,9,'#fffbe9');
      G.Art.drawHeart(c,0,0,9,color);
    }
    c.restore();
  }


  // Jia's expression and the gold stars reappear in both bookends.
  function reader(c, mother, sleep, t, smile, gaze=0) {
    const {oval,path,stroke} = pen(c,'#422b42',6);
    const hair=mother?'#69433f':'#3d2a39',skin='#ffdab9';
    if(mother){
      oval(0,-4,127,122,hair);
      oval(79,-107,57,55,hair);
      G.Art.drawHeart(c,86,-116,22,'#ff89a1');
    }else{
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.translate(97,-38);
        c.rotate(.1+Math.sin(t*4+side)*(.14-.11*sleep));
        path('M-10 9 C42 -34 67 0 61 54 Q54 100 89 100 Q83 119 60 115 Q71 125 78 124 C9 159 9 66 -10 9Z',hair);
        stroke('M25 13 Q44 16 42 53','#71505a',9);
        oval(10,12,14,25,'#ff769c');
        G.Art.drawStar(c,13,4,5,16,9,'#ffe173','#8b4546');
        c.restore();
      }
      oval(0,-14,117,114,hair);
    }
    for(const side of [-1,1]) oval(105*side,21,19,24,skin);
    oval(0,6,108,99,skin);
    if(mother) {
      path('M-109 10 Q-137 -114 -5 -121 Q126 -117 110 12 Q77 -1 62 -71 Q-11 -13 -82 -31 L-104 15Z',hair);
      stroke('M-65 -64 Q-42 -88 0 -89','#956461',11);
    }else{
      path('M-105 3 Q-118 -122 -7 -123 Q114 -124 107 9 L86 -26 L83 -8 L53 -17 L45 -54 L39 -15 L-5 -16 L-15 -47 L-18 -16 L-63 -12 L-67 -40 L-79 -19Z',hair);
      stroke('M-66 -69 Q-45 -91 -12 -88 M4 -89 l15 2','#76505c',10);
    }
    for(const side of [-1,1]){
      c.save(); c.scale(side,1);
      oval(70,47,23,12,'#ff9d99',null);
      if(sleep>.67 || t%4<.12) stroke('M24 26 Q45 41 66 24','#4d2a33',8);
      else if (smile || mother) stroke('M22 26 Q43 -4 70 22','#4d2a33',10);
      else {
        oval(43,19,12,17,'#3b2332',null);
        oval(39,13,5,6,'white',null);
        stroke('M29 -2 q12 -9 25 -3','#4d2a33',5);
      }
      c.restore();
    }
    if(sleep>.6 || mother) stroke('M-16 58 Q0 72 16 58');
    else if(smile) {
      path('M-28 51 Q0 58 28 51 C26 94 -24 94 -28 51Z','#7f3649');
      oval(0,73,15,6,'#ff98a4',null);
    } else oval(0,58,11,14,'#a63e57');
  }

  function storybook(c, t, page, ease) {
    const {oval,path,stroke}=pen(c,ink,5);
    path('M0 -55 Q-55 -94 -164 -78 L-157 66 Q-65 54 0 86 Q69 56 157 66 L164 -78 Q71 -95 0 -55Z','#bc3d59');
    path('M0 -48 Q-58 -93 -156 -83 L-149 54 Q-57 46 0 76 Q66 46 149 54 L156 -83 Q62 -93 0 -48Z',paper);
    stroke('M0 -42 V70','#d49769',6);
    G.Art.drawDalsu(c,-77,37,{time:t,scale:1.02,noShadow:true,expression:'happy',injuryLevel:0,accessory:'none',outfit:'none',wings:'angel'});
    if(page>=3){
      stroke('M0 67 Q86 44 75 26','#efb664',11);
      c.save(); c.translate(76,29); c.scale(.44,.44); c.translate(-620,-540);
      facade(c,houses[1],t,0,false,page===6?4:0); c.restore();
    } else {
      G.Art.drawHeart(c,76,-8,32,'#e65069');
      if(page===2){
        c.save(); c.translate(0,-47);c.scale(Math.cos(Math.PI*ease),1);
        path('M0 0 Q55 -63 143 -55 L137 76 Q66 59 0 114Z','#fffaf0',ink,4);
        stroke('M15 -5 Q70 -42 133 -40','#f6d195',5); c.restore();
      }
    }
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      oval(156,19,19,30,'#ffd6b8');oval(145,3,11,18,'#ffd6b8',ink,4,-.32);c.restore();
    }
  }

  function bedroom(c, page, age, time) {
    const morning=page===6;
    const u=Math.min(1,age/2.3), ease=u*u*(3-2*u);
    const sleep=page===3?ease:morning?1-ease:0;
    c.save();
    const {oval,path,box,stroke}=pen(c,ink,7);
    const bg=c.createLinearGradient(0,0,0,720);
    bg.addColorStop(0,morning?'#ffdea4':'#494575');bg.addColorStop(1,morning?'#fff4dd':'#bf92bb');
    c.fillStyle=bg;c.fillRect(0,0,1280,720);
    for(let i=0;i<16;i++)box(80*i,0,42,720,0,'#ffeff113',null);
    box(64,52,327,353,50,'#ffce97');box(80,68,295,317,39,morning?'#9de6ff':'#313865');
    oval(167,152,56,56,morning?'#ffdf6a':'#fffbc4',null);
    if(!morning) oval(191,129,50,49,'#313865',null);
    for(let i=0;i<9;i++) G.Art.drawStar(c,110+i*85%234,92+i*71%242,4,9+Math.sin(time+i)*4,4,'#fffae1');
    stroke('M230 69 V383 M84 238 H372','#fff4d1',13);
    for(const sign of [-1,1]){
      c.save();c.translate(sign<0?396:59,43);c.scale(sign,1);
      path('M-8 0 H96 Q100 115 27 193 L65 332 Q30 357 -9 331Z','#f18a9e');
      stroke('M-3 194 h34','#ffce56',23);c.restore();
    }
    box(54,384,1088,359,82,'#b36963');
    box(74,401,1048,325,66,'#efb37c');
    box(124,426,643,235,91,'#fff6e5');
    // Mother leans in and turns a page.
    c.save();c.translate(942,230); c.rotate(-.1-.07*Math.sin(time*1.7));
    path('M-214 369 L-155 135 Q-106 61 0 73 Q166 57 186 233 L220 380Z','#e98597');
    path('M-92 92 Q-86 175 0 122 Q68 169 94 90Z','#fff4d9');
    c.save();c.scale(1.22,1.22);reader(c,true,0,time,true);c.restore();c.restore();
    // Rising shoulders, raised sleeves, sleepy head and swaying bunches.
    c.save(); c.translate(443-40*sleep,325+95*sleep+Math.sin(time*3)*4);
    c.rotate((page===0 ? .1*Math.sin(age*6) : .06)-.19*sleep);
    path('M-136 293 L-115 118 Q-92 74 0 85 Q95 66 128 128 L143 300Z','#ca94df');
    for(const side of [-1,1]){
      c.save(); c.translate(side*94,135); c.rotate(side*(page<2||morning ? -.55+Math.sin(time*6)*.24 : .58));
      c.scale(side,1);
      box(-20,-31,122,65,30,'#ca94df');
      box(70,-34,38,68,15,'#fff2da');oval(117,0,28,29,'#ffd7b2');c.restore();
    }
    path('M-71 107 Q-40 174 0 125 Q49 176 71 105Z','#fff5dc');
    c.save(); c.scale(1.18,1.18); reader(c,false,sleep,time,page!==0 || Math.sin(3*age)>0);c.restore();c.restore();
    path('M-9 567 Q199 482 421 543 Q616 477 878 573 L906 734 H-10Z','#9687d2');
    stroke('M-8 585 Q192 502 421 566 Q603 501 885 595','#ffe0d3',16);
    const uStar=page===3?ease:0;
    const by=465+28*sleep+Math.sin(time*2)*6;
    c.save();c.translate(854,by);c.scale(1.48,1.48);
    storybook(c,time,page,ease); c.restore();
    // One star leaves the quilt, touches the spine and lands in the heart.
    const first=Math.min(1,uStar*1.65), last=Math.max(0,(uStar*1.65-1)/.65);
    const sx=486+368*first+113*last;
    const sy=562+(by+45-562)*first-165*Math.sin(first*Math.PI)-113*last;
    if(last<.96)G.Art.drawStar(c,sx,sy,5,34-25*last,17-12*last,'#ffdf64','#89483c');
    if(morning) G.Art.drawHeart(c,686,238-32*ease,43,'#ff6686');
    c.restore();
  }

  function dream(c,page,age,time){
    if (page<4||page===6) return bedroom(c,page,age,time);
    c.save();
    c.fillStyle='#ffde8e'; c.fillRect(0,0,1280,720);
    c.save();c.translate(640,327); c.rotate(G.ArtStyle.still()?0:time*.11);
    for(let i=0;i<16;i++){
      c.rotate(Math.PI/8);
      pen(c).path('M0 0 L-92 -800 L92 -800Z','#fff3bd',null);
    }
    c.restore();
    for(let i=0;i<4;i++) G.Art.drawStar(c,52+i*167%1180,45+i*153%632,5,13+7*Math.sin(i+time*3),7,'#fff','#f6af51');
    if(page===4){
      const z=4.4+(G.ArtStyle.still()?0:10*Math.pow(1-Math.min(1,Math.max(0,age-.34)/1.4),3));
      G.Art.drawDalsu(c,640,294+59*z,{time,scale:z,noShadow:true,injuryLevel:0,expression:'happy',outfit:'none',accessory:'none',wings:'angel'});
    } else {
      G.Art.drawCaveEntrance(c,840,481,time,1.55);
      G.WorldArt.drawTreasureChest(c,695,512,0,time,.87);
      G.Art.drawDalsu(c,359,480-Math.abs(Math.sin(age*4))*36,{time,scale:2.75,expression:'cheer',injuryLevel:0});
      G.Art.drawStar(c,827,146+Math.sin(time*3)*18,5,58,27,'#ffe24a','#994725');
    }
    c.restore();
  }


  G.Book = { drawControls, updateControls, reader, storybook, bedroom, dream, playdate, costume, ward, exchange, houses, facade, valley, weather, precipitation, outfit, pen, mimi };
})(window.DalsuGame);
