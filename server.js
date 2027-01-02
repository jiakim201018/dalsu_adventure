const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const runtime = require('./tools/runtime.cjs');
const dev = process.env.HARONG_DEV === '1';
const SAVES_FILE = path.join(ROOT, 'saves.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function getLocalIPs() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

function handleSaveApi(req, res) {
  if (req.method === 'GET') {
    fs.readFile(SAVES_FILE, 'utf8', (err, raw) => {
      if (err) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ schemaVersion: 2, activeSlot: 0, slots: [null, null, null] }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(raw);
    });
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    let tooBig = false;
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 262144) {
        tooBig = true;
        req.destroy();
      }
    });
    req.on('end', () => {
      if (tooBig) {
        res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
        return;
      }
      try {
        const parsed = JSON.parse(body);
        if (!parsed || !Array.isArray(parsed.slots)) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, error: 'Invalid save store' }));
          return;
        }
        const tmpFile = SAVES_FILE + '.tmp';
        fs.writeFileSync(tmpFile, JSON.stringify(parsed, null, 2), 'utf8');
        fs.renameSync(tmpFile, SAVES_FILE);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      }
    });
    return;
  }

  res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
}

const server = http.createServer((req, res) => {
  const reqPath = (req.url || '/').split('?')[0];
  if (dev && reqPath === '/api/saves') {
    handleSaveApi(req, res);
    return;
  }

  const fullPath = runtime.resolve(reqPath === '/' ? 'index.html' : reqPath.slice(1));
  if (!fullPath || !['GET','HEAD'].includes(req.method)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    if(dev && ext==='.html') data=data.toString().replace('<head>','<head><meta name="harong-dev" content="enabled">');
    res.end(data);
  });
});

server.listen(PORT, process.env.HOST || '0.0.0.0', () => {
  console.log('');
  console.log('=====================================================');
  console.log('   🌟 하롱이의 모험 — 지아의 게임 서버가 켜졌어요! 🌟');
  console.log('=====================================================');
  console.log(`  컴퓨터:   http://localhost:${PORT}`);
  const ips = getLocalIPs();
  if (ips.length > 0) {
    ips.forEach((ip) => {
      console.log(`  📱 휴대폰 (같은 Wi-Fi): http://${ip}:${PORT}`);
    });
  }
  console.log('-----------------------------------------------------');
  console.log('  * 기본 웹 브라우저: 주소 열기 -> 공유 -> 홈 화면에 추가!');
  console.log('  * 종료하려면 이 창을 닫거나 Ctrl+C 를 누르세요.');
  console.log('=====================================================');
  console.log('');
});
