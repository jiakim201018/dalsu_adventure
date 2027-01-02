// Three trips from Jia's book. Only finished postcards are part of the save.
(function (G) {
  const {travel:ink,paper} = G.ArtStyle;
  const clamp = (n,a,b) => Math.max(a, Math.min(b,n));
  const rainbow = ['#ff7293','#ffb64e','#ffec77','#5de6bd','#74ccff','#b692ff'];

  function flower(c,x,y,r) {
    const {oval}=G.Book.pen(c);
    for (let i=0; i<5; i++) {
      const a=i*Math.PI*.4;
      oval(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.52,r*.52,'#ffb5d5',null);
    }
    oval(x,y,r*.45,r*.45,'#ffdf61','#a45038',1.5);
  }

  function wing(c,x,y,k,t) {
    c.save(); c.translate(x,y); c.rotate(Math.sin(t*11)*.17); c.scale(k,k);
    const {path,stroke}=G.Book.pen(c);
    path('M0 4 Q-26 -29 -63 -32 Q-64 -12 -47 -6 Q-55 12 -32 12 Q-29 29 -6 18Z','#fffdf7');
    stroke('M-44 -6 Q-30 -5 -20 3 M-30 11 L-17 11','#bfdcf4',4);
    c.restore();
  }

  function ribbon(c,points,colors,width) {
    if (points.length<2) return;
    c.save(); c.lineCap='round'; c.lineJoin='round';
    colors.forEach((color,i)=>{
      c.beginPath(); c.strokeStyle=color; c.lineWidth=width+1;
      const offset=(i-(colors.length-1)/2)*width;
      points.forEach(([x,y],j)=>j ? c.lineTo(x,y+offset) : c.moveTo(x,y+offset));
      c.stroke();
    });
    c.restore();
  }

  // The wheels and the airborne coins share a distance-based arc, even during boosts.
  const arc = (r,p) => 4*r.height*p*(1-p);
  function prepareRoad(s,lanes) {
    const dusk = s.stage.id==='2-2';
    s.road={ flight:null, land:0, friend:false, chain:0, streak:0, tricks:0,
      form:null, glow:0, trail:[] };
    const ramp=(at,lane,route,span,height)=>{
      const r={kind:'car_ramp',x:280+at,y:lanes[lane],route,span,height,used:false};
      s.gimmicks.push(r);
      for (const p of [.23,.5,.77]) {
        s.items.push({kind:'coin',x:r.x-40+span*p,y:r.y,z:arc(r,p),ramp:r,got:false});
      }
    };
    // A forgiving first jump, then a choice of routes. The final jump crosses the valley.
    ramp(1380,1,'cloud',640,226);
    for (let at=3100,i=0; at<s.goalDist-2850; at+=dusk?1740:1800,i++) {
      if (i%2===0) {
        ramp(at,0,'cloud',680,161);
        ramp(at,2,'berry',680,244);
        s.gimmicks.push({kind:'turbo_pad',x:280+at,y:lanes[1],used:false});
      } else {
        ramp(at,1,i%4===1?'berry':'cloud',650,222);
        s.gimmicks.push({kind:'turbo_pad',x:280+at,y:lanes[i%4===1?0:2],used:false});
      }
    }
    for (let lane=0;lane<3;lane++) ramp(s.goalDist-1570,lane,'sky',1160,158+lane*45);
  }

  function launch(s,r) {
    const road=s.road;
    road.flight={r,start:s.distance+r.x-320, p:0,coins:0,trick:false};
    road.form=r.route;
    road.glow=0;
    road.trail=[];
    s.jumpZ=8; s.jumpVz=0; s.jumpBuf=0;
    s.invuln=Math.max(s.invuln,.36);
    s.coinsEarned+=6;
    G.Audio.sfx.skiStart();
    G.Input.vibrate(95,.35,.48);
  }

  function updateRoad(s,dt) {
    const road=s.road;
    road.land=Math.max(0,road.land-dt);
    road.glow=Math.max(0,road.glow-dt);
    if (!road.friend && s.distance>=510) {
      road.friend=true;
      G.Audio.sfx.peach();
      G.UI.toast('토리랑 같이 가자!',1050);
    }
    const f=road.flight;
    if (f) {
      f.p=clamp((s.distance-f.start)/f.r.span,0,1);
      s.jumpZ=arc(f.r,f.p);
      if (f.p<.94 && !f.trick && G.Input.justPressed.confirm) {
        f.trick=true; f.trickAt=f.p;
        road.tricks++;
        G.Audio.sfx.flutter();
        G.Input.vibrate(60,.28,.3);
      }
      if (f.p===1) {
        road.flight=null;
        road.land=.42;
        const perfect=f.coins===3;
        road.chain=perfect ? road.chain+1 : 0;
        road.streak=Math.max(road.streak,road.chain);
        s.invuln=Math.max(s.invuln,.55);
        if (perfect || f.trick) {
          const bonus=(f.trick?4:0)+(perfect?4:0);
          s.coinsEarned+=bonus;
          road.glow=road.chain>=2?2.65:1.35;
          s.turboTimer=Math.max(s.turboTimer,road.chain>=2?1.8:.65);
          s.addPop(375,s.playerY-105,`⭐ +${bonus}`,'#fff49d');
          G.Audio.sfx.craftDone();
        } else G.Audio.sfx.starCandy();
        G.Input.vibrate(75,.22,.42);
      }
    }
    // Missed ramps break the streak only once per row.
    if (!f && s.gimmicks.some(r=>r.kind==='car_ramp' && !r.used && r.x>=230 && r.x<230+s.roadStep)) road.chain=0;
    if (f || road.glow>0) {
      road.trail.push([s.distance,s.playerY-s.jumpZ-25]);
      road.trail=road.trail.filter(pt=>s.distance-pt[0]<340);
    } else road.trail.length=0;
  }

  function drawRoad(c,s,t) {
    const road=s.road;
    const {oval,path,stroke,box}=G.Book.pen(c);
    const color=road.form==='berry'?'#ffbdd6':'#c7f0ff';
    const sky=road.glow>0 && road.chain>=2;
    const ground=c.createLinearGradient(0,252,0,646);
    ground.addColorStop(0,sky?'#6160ac':'#546589');
    ground.addColorStop(1,sky?'#8b64ac':'#3c4869');
    c.fillStyle=ground; c.fillRect(0,242,1280,408);
    c.save(); c.translate(0,231); c.globalAlpha=.53;
    G.Pages.page(c,'cloth',1280,432);
    c.restore();
    for(const y of [220,663]) {
      c.fillStyle='#387667'; c.fillRect(0,y,1280,23);
      for(let x=-(s.distance%174);x<1280;x+=174){
        c.save(); c.translate(x,y);
        path('M0 0 H174 V11 Q149 24 127 13 Q101 21 80 11 Q54 21 34 11 Q19 20 0 10Z','#93cf66',null);
        path('M74 11 Q68 5 77 5 Q81 -7 88 3 Q97 -1 98 6 Q109 6 104 11Z','#fff9dc',null);
        c.restore();
      }
    }
    for (const y of [239,650]) {
      for (let i=0;i<23;i++) {
        const x=i*60-s.distance%120;
        box(x,y,60,14,3,i%2?'#fff8db':'#f57572','#593e51',2);
      }
    }
    for (const y of [383,513]) {
      for(let x=-(s.distance%142);x<1280;x+=142) box(x,y,74,8,4,'#ffe699',null);
    }
    for(let i=0;i<11;i++){
      const x=i*155-(s.distance*.6)%155;
      const y=235;
      c.save(); c.translate(x,y);
      if (i%3===0) {
        stroke('M0 0 V-41','#593e51',5);
        path('M3 -42 L34 -30 L3 -19Z',i%2?'#ff799b':'#f9d052');
      } else {
        oval(0,-8,39,15,'#5dba80','#347c68',2);
        flower(c,-6,-18,10);
      }
      c.restore();
    }
    // The last crossing has a visible gap and a safe rainbow bridge below it.
    const left=280+s.goalDist-1480-s.distance;
    if (left<1280 && left>-960) {
      c.save(); c.beginPath(); c.rect(left,228,910,450); c.clip();
      c.fillStyle=s.stage.id==='2-2'?'#e499bb':'#a0dcf6';c.fillRect(0,222,1280,466);
      for(let i=0;i<14;i++) oval(left+i*78,600+66*Math.sin(i),108,68,'#fff6f2',null);
      for (let i=0;i<3;i++) ribbon(c,[[left,318+i*130],[left+910,318+i*130]],rainbow,12);
      c.restore();
    }
    if (!road.friend) {
      const x=790-s.distance;
      G.Neighbors.drawNeighbor(c,'tori',x,234,{time:t,scale:1.06,happy:true});
      G.Art.drawHeart(c,x+42,141+6*Math.sin(t*6),18,'#fb4676');
    }
    if(road.trail.length) {
      const points=road.trail.map(([d,y])=>[240+d-s.distance,y]);
      ribbon(c,points,sky||road.flight?.trick||road.form==='sky'?rainbow:[color,'#fff',color],6);
    }
    if (road.land>0) {
      const p=1-road.land/.42;
      c.save(); c.globalAlpha=1-p;
      for(let i=0;i<10;i++) {
        const x=280+Math.cos(i*2.4)*(68+88*p);
        const y=s.playerY-Math.sin(p*2.8)*(35+9*i);
        if (road.form==='berry') flower(c,x,y,13);
        else G.Art.drawStar(c,x,y,5,16,8,'#ffdf62',ink);
      }
      c.restore();
    }
  }

  function drive(c,s,t,opts) {
    const road=s.road, f=road.flight;
    const form=f||road.glow>0 ? road.form : null;
    const squash=Math.sin(road.land/.42*Math.PI*2)*road.land*.4;
    c.save();
    c.translate(280,s.playerY-s.jumpZ-52);
    c.scale(1+squash,1-squash);
    if(road.friend) {
      const bounce=4*Math.sin(t*8);
      const {box,oval,stroke}=G.Book.pen(c);
      stroke('M-48 34 L-89 34',ink,8);
      G.Neighbors.drawNeighbor(c,'tori',-99,30+bounce,{time:t,scale:.86,happy:!!f});
      box(-135,17+bounce,76,28,13,form==='berry'?'#ff8fad':'#82ddf8');
      oval(-101,44+bounce,12,12,ink);
      oval(-101,44+bounce,6,6,'#ffe3a4',null);
    }
    if (f) {
      // A complete roll on takeoff, then level the wheels before landing.
      const u=clamp((f.p-.08)/.75,0,1);
      if(!G.ArtStyle.still()) c.rotate((u*u*(3-2*u))*Math.PI*2);
      if(f.trick) {
        const progress=(f.p-f.trickAt)/(1-f.trickAt);
        const burst=Math.sin(progress*Math.PI);
        c.scale(1+.2*burst,1+.2*burst);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4+progress*2;
          G.Art.drawStar(c,Math.cos(a)*82,Math.sin(a)*68,5,12,6,rainbow[i%6],ink);
        }
      }
    } else if(s.jumpZ>0) c.rotate(-s.jumpVz*.00038);
    G.WorldArt.drawDalsuCar(c,0,52,t,{...opts,form});
    if(form==='berry') {
      flower(c,-30,22,15);
      flower(c,-7,28,10);
    }
    if(form==='cloud'||form==='sky'||f?.trick) wing(c,-26,23,.81,t);
    if(f?.trick) G.Art.drawStar(c,49,-57,5,22,11,'#fff26a',ink);
    c.restore();
  }

  const colors=['#ff7768','#ffbd46','#65d8bd','#bd99fa'];
  const lit=i=>G.Data.isWorldCleared(G.state,i);
  const discovered=i=>lit(i)||G.state.adventure.clearedStages.includes(i+'-1');
  // The book Mom opens at bedtime. A ribbon marks each finished chapter.
  function storyRoof(c,t,count) {
    const {path,stroke,oval}=G.Book.pen(c,ink,5);
    path('M-139 -174 Q0 -159 139 -174 L139 -146 Q80 -166 0 -126 Q-72 -163 -139 -146Z','#94394248',null);
    path('M-164 -260 Q-67 -282 0 -242 Q69 -282 164 -260 L163 -161 Q95 -174 18 -149 Q0 -138 -18 -149 Q-95 -174 -163 -161Z','#b53558');
    for(const side of [-1,1]) {
      c.save(); c.scale(side,1);
      path('M0 -237 Q64 -276 150 -267 V-175 Q75 -185 0 -156Z','#f9c57a');
      path('M0 -243 Q53 -284 142 -275 L142 -190 Q54 -198 0 -166Z',paper,'#754130',4);
      stroke('M5 -159 Q74 -190 144 -180','#ffe7ac',3);
      stroke('M7 -248 V-176','#bc7952',2);
      stroke('M0 -233 h11 M0 -215 h11 M0 -197 h11','#b53558',3);
      stroke('M14 -237 Q61 -264 122 -263','#fff',6);
      stroke('M18 -180 Q61 -201 126 -201','#e4af72',4);
      c.restore();
    }
    // Day and night live on opposite pages.
    c.save(); c.translate(-74,-229);
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);stroke('M0 -24 V-30','#fc9036',5);}
    oval(0,0,19,19,'#ffcd40','#cb6822',4);
    c.restore();
    path('M87 -254 Q66 -218 104 -218 C79 -185 39 -227 71 -250 Q78 -254 87 -254Z','#8791ff','#504086',4);
    oval(106,-242,5,5,'#e99a3a',null);
    G.Art.drawHeart(c,0,-171,18+Math.cos(t*3)*1.6,'#fa456d');
    ribbons(c,t,count,0,-190);
  }

  function ribbons(c,t,count,x,y,scale=1) {
    for(let i=0;i<4;i++) {
      if(count == null ? !lit(i+1) : i>=count) continue;
      c.save(); c.translate(x+[-112,-58,58,112][i]*scale,y);
      c.rotate(.06*Math.sin(t*2+i));
      bookmark(c,i,scale);
      c.restore();
    }
  }

  function bookmark(c,i,scale=1) {
    c.save(); c.scale(scale,scale);
    const {path,stroke}=G.Book.pen(c);
    path('M-13 0 H13 V48 L0 38 L-13 48Z',colors[i],ink,3.5);
    stroke('M-9 4 H9','#ffffffa0',2);
    const marks=['M0 9 L8 19 0 29 -8 19Z M-7 19 H7','M-6 25 Q-12 19 -6 17 Q-4 7 4 16 Q12 15 8 25Z','M0 10 V28 M-8 14 L8 24 M-8 24 L8 14','M-9 16 Q-5 11 0 16 T9 16 M-9 24 Q-5 19 0 24 T9 24'];
    stroke(marks[i],ink,2.5);
    c.restore();
  }

  // A moving book cover set in the same street where the first page opens.
  function cover(c,t) {
    if (G.Pages.cover(c,t)) return true;
    const {path,stroke,oval,box}=G.Book.pen(c);
    G.Book.valley(c,60);
    c.save(); c.globalAlpha=.68;
    for(let j=0;j<6;j++) {
      c.lineWidth=19; c.strokeStyle=rainbow[j]; c.beginPath();
      c.arc(934,430,398-j*18,Math.PI,Math.PI*2); c.stroke();
    }
    c.restore();
    for(const [x,y,k] of [[570,110,.85],[1134,146,.68],[32,65,1.2]]) {
      c.save(); c.translate(x+13*Math.sin(t*.55+x),y); c.scale(k,k);
      path('M-100 8 Q-119 -38 -63 -37 C-55 -97 35 -106 43 -48 Q92 -65 96 -22 Q140 -20 120 10 Q96 31 -70 24Z','#fffdf5','#c4e4eb',5);
      c.restore();
    }
    path('M0 452 Q320 365 676 445 T1280 420 V720 H0Z','#b8e163','#6aad67',5);
    path('M820 440 Q552 503 866 581 T772 740 H1180 Q1242 606 902 542 T841 440Z','#ffe2a2','#eec077',6);
    for(let i=0;i<13;i++) {
      const x=475+i*71;
      box(x,388,41,76,15,'#fff6d8','#c38b61',4);
    }
    box(484,414,805,19,7,'#fff0c7','#c38b61',4);
    c.save(); c.translate(755,458); c.scale(.92,.92); c.translate(-620,-540);
    G.Book.facade(c,G.Book.houses[1],t,0,false);
    c.restore();
    const wash=c.createLinearGradient(0,0,665,0);
    wash.addColorStop(0,'#fff0cd'); wash.addColorStop(.64,'#fff5d9ed'); wash.addColorStop(1,'#fff6d800');
    c.fillStyle=wash; c.fillRect(0,0,665,720);
    for(let i=0;i<29;i++){
      const x=585+i*73%720, y=453+(i*43)%233;
      if(x<809||x>1160) flower(c,x,y,9+i%7);
    }
    oval(987,595,179,32,'#97464240',null);
    G.Art.drawDalsu(c,990,584,{time:t,scale:4.42,grounded:true,noShadow:true,injuryLevel:0,expression:'happy',outfit:'none',wings:'angel',accessory:'none'});
    G.Neighbors.drawNeighbor(c,'tori',727,598,{time:t,scale:2.06,happy:Math.sin(t*2)>.4,facing:1});
    G.WorldArt.drawTreasureChest(c,1159,639,.62+.25*Math.sin(t*2),t,.86);
    for(let i=0;i<11;i++){
      const dx=586+i*76, y=708+17*Math.sin(i*2);
      oval(dx,y+12,72,47,i%2?'#58b778':'#6ac772','#38936b',4);
      flower(c,dx-15,y-27,16+i%4*3);
      stroke('M'+(dx+25)+' '+(y-4)+' q1 -14 9 -18','#acec86',6);
    }
  }

  // The whale family belongs to the ocean chapter.
  function whale(c,x,y,k,t,happy=false) {
    c.save(); c.translate(x,y+5*Math.sin(t*4)); c.scale(k,k);
    const {path,oval,stroke}=G.Book.pen(c,ink,4);
    const blue=happy?'#94e5fc':'#77baff';
    path('M-8 14 Q-60 22 -75 -2 Q-102 -1 -106 -26 Q-80 -28 -71 -14 Q-66 -33 -44 -35 Q-44 -14 -60 -7 Q-45 8 -11 -15Z',blue);
    oval(9,0,55,40,blue);
    path('M-39 20 Q-18 4 8 16 Q41 25 61 9 Q57 39 12 41 Q-26 40 -39 20Z','#fff7df');
    path('M-14 9 Q-8 32 -36 29 Q-37 16 -27 9',blue);
    oval(44,3,10,5,'#ffacb2',null);
    if(happy) stroke('M13 -5 q8 -14 16 0');
    else {oval(22,-6,7,9,ink,null);oval(19,-9,2.5,3,'white',null);}
    stroke('M45 -5 q5 6 11 -1',ink,3);
    stroke('M2 -42 Q-7 -72 -23 -60 M2 -42 Q10 -75 26 -62','#e0feff',7);
    oval(0,-75,4,8,'#e5ffff',null);
    c.restore();
  }

  const aurora=['#81ffdb','#75e4ff','#c5a4ff','#ffb8ec'];
  function snowSky(s,x,ground) {
    s.glideX=x; s.snowFloor=ground; s.flight=null; s.ramp=null; s.paint=[];
    s.skies=[2780,Math.round(s.goalDist*.62)].map((start,index)=>({
      start,foot:start-450,end:start+3600,count:0,reverse:index===1,
      lights:Array.from({length:7},(_,i)=>({d:start+540+i*410,got:false}))
    }));
  }
  function skyHeight(a,d) {
    const p=(d-a.start)/(a.end-a.start);
    return 367+99*Math.cos(p*Math.PI*4)*(a.reverse?-1:1);
  }
  // Both the ski surface and the runners follow this same quadratic.
  function slope(s,a,d) {
    const p=clamp((d-a.foot)/(a.start-a.foot),0,1);
    return s.snowFloor-142*p*p;
  }
  function launchRamp(c,s,a,origin) {
    const x=origin+a.foot;
    if(x>1350 || x < -490) return;
    c.save(); c.translate(x,s.snowFloor);
    const {path,stroke,box}=G.Book.pen(c,ink,5);
    const edge='M0 0 Q225 0 450 -142';
    path(edge+' V14 H0Z','#408ccd');
    stroke('M122 6 Q280 -5 442 -114','#8dd5f5',11);
    stroke(edge,'#246189',26);
    stroke(edge,'#d7ffff',18);
    stroke(edge,'#fff',8);
    for(let i=0;i<3;i++) {
      const offset=210+84*i;
      c.save(); c.translate(offset,slope(s,a,a.foot+offset)-s.snowFloor-45);
      c.rotate(-Math.atan(284*offset/(450*450)));
      path('M-24 -17 L1 -17 L21 0 L1 17 H-24 L-6 0Z','#ffdc4d','#663959',4);
      c.restore();
    }
    box(420,-116,18,124,8,'#95dff8');
    path('M437 -165 V-255 L378 -230 L437 -207','#ff5880');
    stroke('M437 -154 V-254',ink,5);
    c.restore();
  }
  function snowBloom(c,x,y,t) {
    c.save(); c.translate(x,y); c.rotate(t*.8);
    const {stroke}=G.Book.pen(c);
    for(let i=0;i<6;i++) {
      c.rotate(Math.PI/3);
      for(const [color,width] of [['#417abc',10],['#e4ffff',5]])
        stroke('M0 0 V-46 M-11 -36 L0 -24 L11 -36',color,width);
    }
    c.restore();
  }
  function glide(s,dt) {
    const d=s.distance, x=s.glideX;
    const ramp=s.skies.find(v=>d>=v.foot && d<v.start);
    s.ramp=ramp || null;
    if(ramp) {
      // Carry any existing jump down to the snow without snapping onto the ramp.
      const y=slope(s,ramp,d);
      s.jumpBuf=0; s.sliding=false;
      s.vy+=1780*dt;
      s.playerY+=s.vy*dt;
      if(s.playerY>=y) {
        s.playerY=y; s.vy=0; s.spinTimer=0;
        s.spawnSnowSpray(x-28,y,1,.6);
      }
      return true;
    }
    const a=s.skies.find(v=>d>=v.start && d<v.end);
    if(!a) {
      if(s.flight) {
        s.playerY=s.snowFloor; s.vy=0; s.jumpsLeft=2;
        s.flight=null; s.paint=[];
      }
      return false;
    }
    if(!s.flight) {
      s.flight=a; s.spinTimer=0; s.jumpBuf=0; s.sliding=false;
      s.vy=-340;
      s.spawnBurst(x-40,s.playerY,'#d2fcff',15);
      G.Audio.sfx.flutter();
    }
    const held=G.Input.held;
    const target=skyHeight(a,d);
    const climb=held.confirm||held.up;
    const dive=held.cancel||held.down;
    const speed=d-a.start<150?-340:climb?-340:dive?400:G.state.difficulty==='easy'?clamp((target-s.playerY)*9,-310,310):220;
    s.vy+=(speed-s.vy)*Math.min(1,dt*10);
    const remaining=a.end-d;
    if(remaining>=420) {
      s.playerY=clamp(s.playerY+s.vy*dt,216,505);
      a.landingFrom=s.playerY;
    } else {
      const p=1-remaining/420;
      const start=a.landingFrom ?? s.playerY;
      s.playerY=start+(s.snowFloor-start)*p*p*(3-2*p);
      s.vy=900*p*(1-p);
    }
    s.paint.push([d,s.playerY]);
    while(d-s.paint[0][0]>400) s.paint.shift();
    for(const light of a.lights) {
      if(light.got||Math.abs(d-light.d)>66||Math.abs(s.playerY-skyHeight(a,light.d))>86) continue;
      light.got=true;
      a.count++;
      const big=a.count===3;
      s.coinsEarned+=big?10:2;
      s.spawnBurst(x+30,s.playerY-40,'#fff488',big?16:6);
      if(big) {
        G.Audio.sfx.craftDone(); s.addPop(x+70,s.playerY+75,'눈꽃 활짝! 🪙 +10개','#fff597');
      } else G.Audio.sfx.starCandy();
    }
    return true;
  }
  function drawFlight(c,s,t) {
    const origin=s.glideX-s.distance;
    for(const a of s.skies) {
      launchRamp(c,s,a,origin);
      if(origin+a.start>1350||origin+a.end<0) continue;
      const points=[];
      for(let d=Math.max(a.start+230,s.distance-340);d<Math.min(a.end,s.distance+1140);d+=22)
        points.push([origin+d,skyHeight(a,d)-42]);
      c.save();
      c.globalAlpha=.74;
      ribbon(c,points,aurora,9);
      c.restore();
      for(const l of a.lights) {
        const x=origin+l.d;
        if(l.got||x<0||x>1330) continue;
        const y=skyHeight(a,l.d)-42;
        G.Art.drawStar(c,x,y,5,29,16,'#ffea57','#784330');
        G.Art.drawStar(c,x-6,y-5,4,10,4,'#fff');
      }
      if(s.flight===a) {
        ribbon(c,s.paint.map(([d,y])=>[origin+d-24,y-14]),aurora,8);
        if(a.count>=3) snowBloom(c,421,159,t);
        if(a.end-s.distance>540) G.Art.drawSpeechBubble(c,715,185,'꾹 누르면 위로!',{fontSize:32,bg:'#fffbea',border:ink,color:ink});
      }
    }
  }

  function rescue(s) {
    const dir=s.stage.id==='4-1'?1:-1;
    s.whales={baby:{x:s.px+dir*310,y:s.py+115},mom:{x:s.px-dir*792,y:s.py-dir*465},phase:0};
  }
  function sail(s,dt) {
    const w=s.whales, {baby,mom}=w;
    if(w.phase===0 && Math.hypot(s.px-baby.x,s.py-baby.y)<130) {
      w.phase=1; w.foundAt=s.elapsed;
      G.Audio.sfx.peach();
      s.invuln=Math.max(s.invuln,1.1);
    }
    if(!w.phase) return;
    if(w.phase===1 && Math.hypot(s.px-mom.x,s.py-mom.y)<170) {
      w.phase=2;
      s.coinsEarned+=20;
      s.invuln=Math.max(s.invuln,2);
      s.novaWaves.push({x:s.px,y:s.py,r:24,maxR:570,dmg:5,color:'#ffcee7',hitSet:new Set()});
      s.addPop(s.px,s.py-95,'고마워! 🪙 +20개','#ffefaa');
      G.Audio.sfx.craftDone();
      G.Input.vibrate(130,.25,.4);
    }
    const follow=w.phase===1;
    baby.x+=((follow?s.px-s.facing*100:mom.x+128)-baby.x)*Math.min(1,dt*6);
    baby.y+=((follow?s.py+60:mom.y+34)-baby.y)*Math.min(1,dt*6);
  }
  function drawSea(c,s,t) {
    const {phase,baby,mom,foundAt}=s.whales, {oval,path}=G.Book.pen(c);
    if(phase<2) {
      const goal=phase?mom:baby;
      const dx=goal.x-s.px,dy=goal.y-s.py,dist=Math.hypot(dx,dy);
      const angle=Math.atan2(dy,dx);
      c.save(); c.translate(s.px,s.py); c.rotate(angle);
      for(let r=96+t*70%60;r<Math.min(900,dist-75);r+=60)
        oval(r,0,7,7,'#fff4a7','#38778b',2);
      if(dist>230) {
        c.translate(162,0);
        path('M-20 -12 L0 -12 L0 -26 L35 0 L0 26 L0 12 L-20 12Z','#ffde4c');
      }
      c.restore();
    }
    if(!phase) oval(baby.x,baby.y,67,67,'#7de7ff8f','white',4);
    c.save(); c.translate(baby.x,baby.y);
    if(phase===2 || (phase===1 && s.facing<0)) c.scale(-1,1);
    whale(c,0,0,.66,t,phase>0); c.restore();
    if(phase) whale(c,mom.x,mom.y,1.16,t,phase===2);
    if(phase===2) G.Art.drawHeart(c,mom.x+79,mom.y-70+Math.sin(t*4)*12,26,'#ff679a');
    else if(baby.x>s.camX && baby.x<s.camX+1280 && baby.y>s.camY+168 &&
        (s.elapsed<8 || (phase===1 && s.elapsed-foundAt<3))) {
      G.Art.drawSpeechBubble(c,baby.x,baby.y-91,phase?'엄마한테 가자!':'도와줘!',{viewLeft:s.camX,fontSize:32,bg:'white',border:ink,color:ink});
    }
  }

  const chapters=['동굴','산길','얼음','바다'];
  function caption(i,m) {
    return ['깜깜한 곳에 별 하나!',
      m.stunt?'토리야, 우린 하늘을 달려!':'토리야, 같이 가자!',
      m.aurora?'하늘에 눈꽃이 활짝!':'달님보다 높이, 슝!',
      m.reunion?'아기 고래도 엄마 품에 쏙!':'종이배야, 집이 어디니?'][i-1];
  }
  function photo(c,i,m) {
    if (G.Pages.page(c,G.Pages.memory(i,m),640,300)) return;
    const t=1.25;
    c.save();
    c.beginPath(); c.rect(0,0,640,300); c.clip();
    c.fillStyle=colors[i-1]; c.fillRect(0,0,640,300);
    G.Art.drawScenery(c,G.Data.STAGES[(i-1)*2].theme,0,-18,640,360);
    if(i===1) {
      G.WorldArt.drawTreasureChest(c,430,248,.92,t,1.1);
      G.Art.drawDalsu(c,238,254,{time:t,scale:2.1,expression:'happy'});
    } else if(i===2) {
      ribbon(c,[[0,278],[150,231],[350,191]],m.stunt?rainbow:['#bdeaff','white'],11);
      G.Neighbors.drawNeighbor(c,'tori',196,231,{time:t,scale:1.75,happy:true});
      G.WorldArt.drawDalsuCar(c,390,238,t,{scale:1.9,form:'cloud'});
      wing(c,328,182,1.3,t);
    } else if(i===3) {
      ribbon(c,[[0,176],[172,148],[401,67],[640,73]],aurora,13);
      if(m.aurora) snowBloom(c,452,147,t);
      c.translate(m.aurora?238:322,236); c.scale(1.83,1.83);
      G.Art.drawDalsu(c,0,-9,{time:t,noShadow:true,expression:'cheer'});
      G.Scenes.ski.drawSnowSled(c,t);
      wing(c,-21,-4,1,t);
    } else {
      G.WorldArt.drawDalsuBoat(c,m.reunion?172:322,219,t,{scale:1.72});
      if(m.reunion) {
        whale(c,360,189,.79,t,true);
        c.save(); c.translate(499,155); c.scale(-1,1); whale(c,0,0,1.39,t,true); c.restore();
        G.Art.drawHeart(c,398,92,28,'#ff5584');
      }
    }
    c.restore();
  }
  // Stage completion saves the memories with the regular reward transaction.
  function finish(s) {
    document.getElementById('app').classList.add('chapter-finale');
    G.UI.setFocusMode(true);
    s.moment={stunt:!!s.road?.tricks,aurora:!!s.skies?.some(a=>a.count>=3),reunion:s.whales?.phase===2};
  }
  function snapshot(c,s) {
    const i=s.stage.world, m=s.moment || {};
    const age=s.portalTransition || s.finishTimer;
    const p=G.ArtStyle.still()?1:clamp(age*4,0,1);
    c.save();
    c.globalAlpha=p;
    if(!G.Pages.page(c,G.Pages.memory(i,m))) {
      c.scale(2,2); photo(c,i,m); c.scale(.5,.5);
    }
    const line=caption(i,m);
    c.font='900 43px sans-serif'; c.textAlign='center'; c.textBaseline='middle';
    const r=c.measureText(line).width/2+52;
    const {box}=G.Book.pen(c);
    box(640-r,607,r*2,86,36,'#fff6de',ink,5);
    c.setLineDash([6,8]);
    box(649-r,616,r*2-18,68,29,null,'#c67341',2);
    c.fillStyle=ink; c.fillText(line,640,653);
    c.restore();
  }
  const currentPhoto=()=>G.state.memories.pinned||[4,3,2,1].find(discovered);
  function frame(c,t) {
    const i=currentPhoto();
    c.save(); c.translate(489,238); c.scale(.83,.83);
    const {box}=G.Book.pen(c);
    box(-88,-56,176,116,13,'#ffc776','#89403f',5);
    box(-79,-48,158,98,9,'#fffce7','#ffefaa');
    if(i) {
      c.save(); c.translate(-75,-44); c.scale(.235,.235);
      photo(c,i,G.state.memories); c.restore();
    } else {
      G.Art.drawDalsu(c,0,22,{scale:.68,time:t,noShadow:true});
      for(const x of [-46,46]) G.Art.drawStar(c,x,-10,4,16,7,'#ffde62','#c68646');
    }
    box(-42,26,84,35,14,'#ce444f','#702d45',3);
    c.save(); c.scale(.19,.19); c.translate(0,452); storyRoof(c,t); c.restore();
    G.Art.drawStar(c,82,-47,4,16+Math.sin(t*4)*4,6,'#fff197','#aa5522');
    c.restore();
  }

  // Re-read only this slot's unlocked pages. Deliberately bypass scene
  // enter/exit and reward logic, including the end-of-loop payout.
  function readAlong(home,index=0) {
    const memories=G.state.memories;
    const pages=[
      ['bed','엄마, 아직 자기 싫어!'],
      ['wish','하루를 이만큼 늘리고 싶어!'],
      ['sleep','엄마가 책을 한 장 더 넘겼어.'],
      ['portal','빨간 책갈피가 길이 됐어!'],
      ['hello','어? 내가 하롱이가 됐잖아!']
    ];
    const lines=[
      '깜깜한 동굴에서 별 하나를 찾았어.',
      memories.stunt?'토리랑 무지개를 훌쩍 넘었지.':'토리랑 이불 언덕을 달렸어.',
      memories.aurora?'별빛을 따라가니 눈꽃이 활짝!':'썰매를 타고 달님에게 손을 흔들었어.',
      memories.reunion?'아기 고래가 엄마 품에 쏙!':'종이배를 따라 파도를 넘었어.'
    ];
    for(let i=1;i<=4;i++) if(discovered(i)) pages.push([G.Pages.memory(i,memories),lines[i-1]]);
    if(G.state.adventure.endingSeen) pages.push(
      ['sunset','보물 상자에 편지가 있었어.'],
      ['embrace','“우리 보물은 바로 너야.”'],
      ['dawn','엄마, 오늘 밤에도 한 장 더!']
    );
    home.reading=index;
    const [key,line]=pages[index],last=index===pages.length-1;
    G.UI.showOverlay(`<section class="read-along" aria-label="지아의 모험책">
      <button id="album-close" class="story-btn">닫기</button>
      <div><img src="${G.Pages.source(key)}" alt="${line}"><p aria-live="polite">${line}</p></div>
      <footer><button class="story-btn" id="book-prev" ${index?'':'disabled'}>이전</button>
        <span>${index+1} / ${pages.length}</span>
        <button class="story-btn" id="book-next">${last?'책 덮기':'다음 ▶'}</button></footer>
    </section>`);
    const turn=n=>{ G.Audio.sfx.uiMove(); readAlong(home,n); };
    const close=()=>album(home,home.albumWorld);
    document.getElementById('album-close').onclick=close;
    document.getElementById('book-next').onclick=last?close:()=>turn(index+1);
    document.getElementById('book-prev').onclick=()=>turn(index-1);
  }

  function album(home,i=currentPhoto()||1) {
    home.reading=null;
    home.albumWorld=i;
    home.walkTarget=home.targetAction=null;
    G.UI.setFocusMode(true);
    home.syncHomeHudBar();
    const ready=discovered(i), m=G.state.memories;
    const count=chapters.filter((_,j)=>lit(j+1)).length;
    const next=G.state.adventure.highestUnlocked;
    const intro='모험책 '+count+' / 4';
    const goal=i*2-2>next?'먼저 '+chapters[Math.floor(next/2)]+'으로 가자!':'수문장이 책갈피를 준대!';
    G.UI.showOverlay(`<section class="star-album">
      <header><strong>${intro}</strong><button id="album-read">📖 쭉 읽기</button><button id="album-close">닫기</button></header>
      <canvas width="640" height="300" id="album-photo" aria-label="${chapters[i-1]} 사진"></canvas>
      <div class="album-choices">${chapters.map((chapter,j)=>`<button data-page="${j+1}" aria-pressed="${j+1===i}">${lit(j+1)?'<i class="chapter-mark" style="background:'+colors[j]+'"></i>':''}${chapter}</button>`).join('')}</div>
      <div class="album-caption">${ready?caption(i,m):goal}</div>
      <div class="album-actions">${ready?'<button id="album-pin">집에 걸기</button>':''}
        <button id="album-go">${ready&&!lit(i)?'책갈피 받기':'모험 가기'}</button></div>
    </section>`);
    document.getElementById('album-read').onclick=()=>readAlong(home);
    const c=document.getElementById('album-photo').getContext('2d');
    if(ready) photo(c,i,m);
    else {
      G.Art.drawScenery(c,G.Data.STAGES[(i-1)*2].theme,0,0,640,300);
      G.WorldArt.drawTreasureChest(c,320,247,0,0,1.52);
      c.save(); c.translate(320,166); c.scale(.43,.43); storyRoof(c,0); c.restore();
    }
    document.querySelectorAll('.album-choices button').forEach(b=>b.onclick=()=>album(home,+b.dataset.page));
    document.getElementById('album-close').onclick=()=>{
      home.albumWorld=0; G.UI.hideOverlay(); G.UI.setFocusMode(false); home.syncHomeHudBar();
    };
    if(ready) document.getElementById('album-pin').onclick=()=>{
      m.pinned=i; G.Data.saveState(G.state,{silent:true});
      document.getElementById('album-close').click();
      G.Audio.sfx.craftDone(); home.spawnCelebration(477,228,20);
    };
    document.getElementById('album-go').onclick=()=>G.switchScene('worldmap',{focusIndex:Math.min(next,i*2-(ready?1:2))});
  }

  G.Trips={ whale,snowBloom,frame,album,readAlong,finish,snapshot,snowSky,glide,drawFlight,wing,rescue,sail,drawSea,bookmark,storyRoof,ribbons,cover,prepareRoad,launch,updateRoad,drawRoad,drive };
})(window.DalsuGame);
