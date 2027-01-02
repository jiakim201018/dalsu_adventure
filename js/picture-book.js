// The thread on Jia's quilt leads from the cover to the last page.
// Keep literal URLs here: both the static server and native packer discover them.
(function (G) {
  const art = {
    cover:'art/cover.webp', jacket:'art/jacket.webp', bed:'art/bed.webp', wish:'art/wish.webp',
    sleep:'art/sleep.webp', hello:'art/hello.webp', portal:'art/portal.webp', valley:'art/valley.webp',
    cloth:'art/cloth.webp', houses:'art/houses.webp', room:'art/room.webp', keepsakes:'art/keepsakes.webp',
    spark:'art/spark.webp', race:'art/race.webp', soar:'art/soar.webp',
    snow:'art/snow.webp', flurry:'art/flurry.webp',
    crossing:'art/crossing.webp', reunion:'art/reunion.webp',
    sunset:'art/sunset.webp', embrace:'art/embrace.webp', dawn:'art/dawn.webp'
  };
  const tall=window.matchMedia('(max-aspect-ratio: 3/4) and (min-height: 630px)');
  const images = {};
  for (const [key,url] of Object.entries(art)) {
    const im = images[key] = new Image();
    im.fetchPriority = key === (tall.matches?'jacket':'cover') ? 'high' : 'low';
    im.decoding = 'async';
    im.src = url;
  }
  const ready = key => images[key]?.complete && images[key].naturalWidth > 0;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x);
  // Crop, never stretch. The album, card picker and stage have different ratios.
  function page(c,key,w=1280,h=720,anchor=.5) {
    if (!ready(key)) return false;
    const im=images[key], iw=im.naturalWidth, ih=im.naturalHeight;
    const k=Math.min(iw/w,ih/h);
    c.drawImage(im,(iw-w*k)*anchor,(ih-h*k)*.5,w*k,h*k,0,0,w,h);
    return true;
  }

  function gleam(c,x,y,r,power) {
    c.save();
    c.globalAlpha *= power;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#fffde9'); g.addColorStop(.32,'#ffcd52a0'); g.addColorStop(1,'#ffb84300');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
    G.Art.drawStar(c,x,y,4,r*.45,r*.09,'#fffef3');
    c.restore();
  }

  // A travelling bobbin. Short trails follow an arc instead of covering the faces.
  function thread(c,t,nodes) {
    const still=G.ArtStyle.still();
    for(let i=0; i<(still?1:9); i++){
      const u=(still ? .62:Math.max(0,Math.min(1,t-i*.018)))*(nodes.length-1);
      const k=Math.min(Math.floor(u),nodes.length-2), f=u-k;
      const [x,y]=nodes[k], [a,b]=nodes[k+1];
      gleam(c,x+(a-x)*f,y+(b-y)*f,i?15-i:37,(1-i/9)*.93);
    }
  }

  function cover(c,t) {
    const time=G.ArtStyle.still()?0:t;
    const square=tall.matches && ready('jacket');
    document.getElementById('stage-wrap').classList.toggle('square-cover',square);
    if(square){
      c.save();
      // The square cover is displayed in a square CSS viewport. Keep the
      // logical canvas and all player hit targets in their original space.
      c.scale(1280/1024,720/1024);
      page(c,'jacket',1024,1024);
      for(const [x,y] of [[162,120],[943,79],[790,357]]) gleam(c,x,y,33,.65+.32*Math.cos(time*2+x));
      for(const [i,x] of [226,347,677,798].entries()){
        if(!G.Data.isWorldCleared(G.state,i+1)) continue;
        c.save(); c.translate(x,905); c.rotate(i<2 ? .1 : -.1);
        G.Trips.bookmark(c,i,2.2); c.restore();
      }
      c.restore();
      return true;
    }
    if (!page(c,'cover')) return false;
    for(const [i,[x,y]] of [[816,65],[968,40],[1168,65],[1103,100],[1010,492],[642,552]].entries()){
      gleam(c,x,y,25,.5+.43*Math.sin(time*2+i*3));
    }
    // A bookmark only appears once its world has been completed.
    for(const [i,[x,y]] of [[665,629],[745,630],[1010,605],[1100,606]].entries()){
      if(!G.Data.isWorldCleared(G.state,i+1)) continue;
      c.save(); c.translate(x,y); c.rotate(.15+.04*Math.cos(time*1.6+i));
      G.Trips.bookmark(c,i,1.58);
      c.restore();
    }
    return true;
  }

  const story=['bed','wish','sleep','portal','hello','portal','dawn'];
  const arcs=[
    [[497,549],[528,500],[608,482],[655,431],[735,399],[853,384],[1051,454]],
    [[115,338],[230,416],[411,485],[627,524],[811,499],[968,450],[1110,321]],
    [[885,435],[811,368],[685,334],[606,220],[496,143],[389,117],[319,153],[269,244]],
    [[415,536],[503,414],[568,413],[650,436],[715,410],[758,333],[796,310],[950,326]],
    null, [[728,409],[759,339],[807,308],[934,327],[998,302]],
    [[902,584],[940,541],[998,531],[1045,502],[1051,524],[1024,548]]
  ];
  function dream(c,n,age,t) {
    const still=G.ArtStyle.still();
    if(n!==4 && !ready(story[n])) return false;
    c.save();
    if(n===4) {
      const reveal=still ? 1 : ease((age-1.32)/.36);
      if(reveal===1 && page(c,'hello')) {
        gleam(c,727,104,36,.64+.32*Math.cos(still?0:t*3));
        gleam(c,188,237,21,.62);
        c.restore();
        return true;
      }
      c.fillStyle='#172357';c.fillRect(0,0,1280,720);
      G.Art.drawScenery(c,'cave');
      const light=c.createRadialGradient(640,310,40,640,310,560);
      light.addColorStop(0,'#fff6bf'); light.addColorStop(.53,'#ffbe58c7'); light.addColorStop(1,'#fb7f4500');
      c.fillStyle=light; c.fillRect(0,0,1280,720);
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8+(still?0:t*.06);
        const r=still?385:310+((age*75+i*73)%245);
        gleam(c,640+r*Math.cos(a),308+r*.75*Math.sin(a),18+i%4*9,.8);
      }
      // This is the actual animated avatar, including the initial full-screen close-up.
      const z=5.65+(still?0:9*(1-ease((age-.25)/1.15)));
      G.Art.drawDalsu(c,640,337+59*z,{time:still ? 1.25 : t,scale:z,noShadow:true,
        injuryLevel:0,expression:'happy',outfit:'none',accessory:'none',wings:'angel'});
      if(reveal>0 && ready('hello')) {
        c.save(); c.globalAlpha=reveal; page(c,'hello'); c.restore();
      }
    } else {
      page(c,story[n]);
      if(n===5){
        const f=still?1:ease(age/1.58);
        const y=397+33*Math.sin(f*Math.PI)-(still?0:Math.abs(Math.sin(f*3*Math.PI))*64);
        G.Art.drawDalsu(c,405+300*f,y,{time:still ? 1.25 : t,scale:1.95,walking:f<1,
          expression:f===1?'cheer':'happy',injuryLevel:0,outfit:'none',accessory:'none',wings:'angel'});
      }
      thread(c,ease((age-.19)/2.3),arcs[n]);
      // Leave a little light in the book after the thread has come to rest.
      if(!still && age>2.5) {
        const [x,y]=arcs[n].at(-1);
        gleam(c,x,y,49,.4+.35*Math.cos(age*3));
      }
    }
    // Warm paper turns in from the binding. No camera shake or white flash.
    if(!still && age<.46 && n>0 && n<6) {
      const x=1680*ease(age/.46);
      const wash=c.createLinearGradient(x-400,0,x,0);
      wash.addColorStop(0,'#ffe8ba00'); wash.addColorStop(.76,'#fff0c3cf');
      wash.addColorStop(.8,'#fffcde'); wash.addColorStop(1,'#ffedbc00');
      c.fillStyle=wash; c.fillRect(x-400,0,400,720);
    }
    c.restore();
    return true;
  }

  function memory(i,m={}) {
    return ['spark',m.stunt?'soar':'race',m.aurora?'flurry':'snow',m.reunion?'reunion':'crossing'][i-1];
  }
  // Source rectangles are in the artist's 1254px sheets. Pad the edge of
  // each drawing so the transparent outline survives scaling on small screens.
  const sprites={
    chest:['keepsakes',74,118,498,419], opened:['keepsakes',680,20,519,518],
    tent:['keepsakes',7,615,643,615], machine:['keepsakes',703,584,484,659],
    window:['room',35,60,580,573], medicine:['room',668,50,532,590],
    mat:['room',21,718,600,460], stars:['room',622,759,613,331]
  };
  function stamp(c,id,x,y,w,h) {
    const [key,sx,sy,sw,sh]=sprites[id];
    if(!ready(key)) return false;
    c.drawImage(images[key],sx,sy,sw,sh,x,y,w,h);
    return true;
  }

  // Each building has a hand-painted door, sill and hinges. The moving part
  // is clipped from the SAME original so closed and open never swap styles.
  const facades={
    // origin, base, door center, arch top, window center
    home:[0,564,316,375,460,409],
    interior:[626,567,932,390,1085,433],
    shop:[0,1201,312,1020,456,1066],
    hospital:[626,1199,934,1014,1090,1054]
  };
  function facade(c,id,t,open,snow,count) {
    if(!ready('houses')) return false;
    const [left,base,hinge,top,wx,wy]=facades[id];
    const home=id==='home', width=home?354:321;
    c.save(); c.scale(width/627,width/627); c.translate(-hinge,-base);
    const im=images.houses;
    c.drawImage(im,left,base-548,627,560,left,base-548,627,560);
    if(snow){
      const {stroke}=G.Book.pen(c);
      stroke(home?'M147 120 Q229 73 303 130 M332 130 Q401 74 489 118':
        'M'+(hinge-84)+' '+(base-435)+' q68 -52 159 -7','#fafbff',14);
    }
    if(home) G.Trips.ribbons(c,t,count,hinge,294,2);
    if(open>.01) {
      const doorX=hinge-61,h=base-top-11;
      c.save(); c.beginPath();
      G.Art.drawRoundedRect(c,doorX,top,122,h,47); c.clip();
      const warm=c.createLinearGradient(0,top,0,base);
      warm.addColorStop(0,'#7c343c'); warm.addColorStop(.55,'#ffae39'); warm.addColorStop(1,'#fff3ac');
      c.fillStyle=warm; c.fillRect(doorX,top,122,h);
      c.drawImage(im,doorX,top,122,h,doorX,top,122*(1-.91*open),h);
      c.restore();
      c.translate(wx,wy);
      c.save(); c.beginPath(); G.Art.drawRoundedRect(c,-43,-44,86,88,28); c.clip();
      c.fillStyle='#64334a'; c.fillRect(-43,-44,86,88);
      const y=112-92*open;
      if(id==='hospital') G.Art.drawNurse(c,0,y+20,t,{scale:.94,wave:true});
      else if(id==='interior') G.HomeArt.drawDesigner(c,0,y+33,t,.86,'cheer');
      else G.Neighbors.drawNeighbor(c,'tori',0,y+38,{time:t,scale:1.55,happy:true});
      c.restore();
      if(open>.56) G.Book.pen(c).oval(34,-7+13*Math.sin(t*10),13,16,'#fff3dc','#343452',4,.5*Math.sin(t*10));
    }
    c.restore();
    return true;
  }
  G.Pages={source:key=>art[key],page,ready,cover,dream,memory,gleam,stamp,facade};
})(window.DalsuGame);
