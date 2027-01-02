// Runs only in the isolated test page, with the frame clock frozen by screens.cjs.
const assert = require('node:assert/strict');
const {assets} = require('./runtime.cjs');

async function testBook(page) {
  const files = assets.filter(name => name.startsWith('art/'));
  const results = await page.evaluate(async files => {
    const g = window.DalsuGame;
    const expect = (value, message) => { if (!value) throw Error(message); };
    await Promise.all(files.map(async url => {
      const image = new Image();
      image.src = url;
      await image.decode();
      expect(image.naturalWidth > 0, url);
    }));

    const counts = [];
    for (const through of [0, 2, 4]) {
      const state = g.state = g.Data.createDefaultState('QA');
      state.adventure.clearedStages = g.Data.STAGES.slice(0, through * 2).map(s => s.id);
      state.adventure.endingSeen = through === 4;
      state.memories = {pinned:through, stunt:through===4, aurora:through===4, reunion:through===4};
      g.switchScene('home', {album:true});
      const before = JSON.stringify(state);
      const click = selector => document.querySelector(selector).click();
      click('#album-read');
      const pages = ['bed','wish','sleep','portal','hello'];
      if (through) pages.push('spark', through===4?'soar':'race');
      if (through===4) pages.push('flurry','reunion','sunset','embrace','dawn');
      for (const key of pages) {
        const image = document.querySelector('.read-along img');
        expect(image.getAttribute('src') === 'art/'+key+'.webp', 'Unexpected page at '+key);
        await image.decode();
        for (const node of document.querySelectorAll('.read-along img,.read-along p,.read-along button')) {
          const box = node.getBoundingClientRect();
          expect(box.width > 0 && box.top >= -1 && box.bottom <= innerHeight+1 &&
            box.left >= -1 && box.right <= innerWidth+1 &&
            node.scrollWidth <= node.clientWidth+2, 'Clipping on '+key+' '+node.tagName);
        }
        click('#book-next');
      }
      expect(document.querySelector('#album-read'), 'Final page must close to album');
      click('#album-close');
      expect(JSON.stringify(state) === before, 'Reading changed progress');
      counts.push(pages.length);
    }

    for (let i=1; i<=4; i++) {
      const stage = g.Data.STAGES[(i-1)*2];
      const name = ['cave','ride','ski','boat'][i-1];
      g.switchScene(name,{stage});
      const scene=g.Scenes[name];
      g.Trips.finish(scene);
      expect(document.querySelector('#app.chapter-finale'), 'Missing finish state');
      expect(getComputedStyle(document.querySelector('#touch-controls')).display==='none','Pad covers memory');
      g.switchScene('village',{spawnAt:'home'});
      expect(!document.querySelector('#app.chapter-finale'),'Finish state leaked to village');
    }
    return counts;
  }, files);
  assert.deepEqual(results,[5,7,12]);
}
module.exports = {testBook};
