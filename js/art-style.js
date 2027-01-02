// Shared ink, paper and lettering. Bounded even when animated paths are supplied.
(function (G) {
  const ink = '#39374e', travel = '#343454', paper = '#fff5cd';
  const shapes = new Map();
  function shape(d) {
    if (shapes.has(d)) return shapes.get(d);
    const path = new Path2D(d);
    if (shapes.size >= 384) shapes.delete(shapes.keys().next().value);
    shapes.set(d, path);
    return path;
  }

  // Original round lettering. Stroke the entire skeleton first so joints stay solid.
  const letters = [
    ['M37 21 H73 M17 52 H91 M83 98 A28 28 0 1 1 27 98 A28 28 0 1 1 83 98 M121 18 V136 M121 77 H146','#ffb242'],
    ['M181 15 H270 V39 H182 V61 H272 M225 64 V85 M168 85 H284 M258 121 A33 17 0 1 1 192 121 A33 17 0 1 1 258 121','#ffcb43'],
    ['M379 77 A33 47 0 1 1 313 77 A33 47 0 1 1 379 77 M415 19 V134','#ff9860'],
    ['M507 69 A26 24 0 1 1 455 69 A26 24 0 1 1 507 69 M444 118 L514 111 M538 39 V137','#f36d78'],
    ['M132 185 H227 V247 H132 Z M179 253 V300 M113 300 H248','#53d9c8'],
    ['M297 172 H336 M277 197 H355 M344 232 A27 17 0 1 1 290 232 A27 17 0 1 1 344 232 M355 224 H403 M406 172 V254 M303 276 H405 V316 H303 Z','#61beef']
  ];
  function title(c,x,y) {
    c.save(); c.translate(x,y); c.lineJoin=c.lineCap='round';
    const {path,stroke}=G.Book.pen(c,travel,7);
    for (const sign of [-1,1]) {
      c.save(); c.translate(sign<0?94:435,241); c.scale(sign,1);
      path('M0 49 C-17 -4 24 -5 58 -40 Q100 -65 80 -13 Q102 15 56 36 Q61 63 0 49Z','#fffdf7');
      stroke('M34 13 Q58 6 78 -14 M22 35 Q42 37 56 35','#95cce3',5);
      c.restore();
    }
    for(const w of [29,16]) for(const [d,color] of letters) stroke(d,w===29?travel:color,w);
    c.restore();
  }

  // The bright edge is the collision plane. Clip the facets to each individual cliff.
  function ledge(c,pl) {
    const {kind,w,h}=pl, moving=kind==='moving';
    c.save(); c.translate(pl.x,pl.y);
    c.beginPath(); c.rect(0,0,w,h); c.clip();
    const {path,stroke,box}=G.Book.pen(c,travel,3);
    if(kind==='ground') {
      c.fillStyle='#424471'; c.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=256) {
        c.save(); c.translate(x,0);
        path('M0 9 L108 12 54 117 0 80Z','#566398',null);
        path('M108 12 L221 8 161 65 54 117Z','#6973ad',null);
        path('M161 65 L222 8 256 11 256 80 193 156Z','#4e598c',null);
        path('M0 10 H256 L199 28 112 22 42 41Z','#34395e',null);
        stroke('M9 31 L23 40 M98 46 L73 87 121 66 M220 35 L185 63','#8b99ca',3);
        c.restore();
      }
      c.fillStyle='#65ddec'; c.fillRect(0,0,w,15);
      c.fillStyle='#cbfff5'; c.fillRect(0,0,w,5);
      c.fillStyle='#293965'; c.fillRect(0,15,w,4);
    } else {
      box(1,1,w-2,h-2,moving?5:10,moving?'#267e95':'#8066b4');
      box(2,1,w-4,7,3,moving?'#8dfbea':'#e2c4ff',null);
      if(moving) {
        c.translate(w/2,h/2);
        box(-26,-h/2,52,h,6,travel,null);
        if(pl.moveAxis==='y')c.rotate(Math.PI/2);
        c.scale(pl.moveAxis==='y' ? .61:1,1);
        stroke('M-7 -6 L-15 0 -7 6 M7 -6 L15 0 7 6','#ffdc62',4);
      } else {
        for(let x=17;x<w-8;x+=38) {c.save();c.translate(x,9);path('M-8 0 H9 L-2 9Z','#b499e2',null);c.restore();}
      }
    }
    c.restore();
  }

  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const still = () => motion?.matches || G.prefs?.shake === false;
  let seed=19;
  function fleck(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  // Visual-only movement. Feet, hit box, facial features and jump timing are unchanged.
  function hop(t, actor) {
    if (still()) return {};
    const land=Math.max(0,Math.min(1,(t-(actor.landed ?? -1))/.14));
    const take=Math.max(0,1-(t-(actor.takeoff ?? -1))/.08);
    return {
      squash:.04*Math.max(take,land===1?0:Math.sin(land*Math.PI)),
      wingLift:.45*(1-land)
    };
  }
  G.ArtStyle={hop,fleck,ink, travel, paper, shape, title, ledge, still};
})(window.DalsuGame);
