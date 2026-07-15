const fs   = require('fs');
const https = require('https');

// ── Config ──────────────────────────────────────────────
const HOST     = 'playloutlaws.fun';
const PATH     = '/api/submit';
const TASKS    = ['follow', 'like', 'repost', 'reply'];
const DELAY_MS = 2000;
// ────────────────────────────────────────────────────────

function readLines(file) {
  if (!fs.existsSync(file)) { console.error(`[!] File tidak ditemukan: ${file}`); process.exit(1); }
  return fs.readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(Boolean);
}

function post(address, handle) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ address, handle, tasks: TASKS, website: '' });
    const opts = {
      hostname: HOST,
      path:     PATH,
      method:   'POST',
      headers: {
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(body),
        'Accept':         '*/*',
        'Origin':         `https://${HOST}`,
        'Referer':        `https://${HOST}/`,
        'User-Agent':     'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36',
      },
    };
    const req = https.request(opts, res => {
      let raw = '';
      res.on('data', c => raw += c);
      res.on('end', () => {
        try { resolve(JSON.parse(raw)); } catch { resolve({ ok: false, error: raw }); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  const wallets = readLines('wallet.txt');
  const handles = readLines('handle.txt');

  if (wallets.length !== handles.length) {
    console.error(`[!] Jumlah wallet (${wallets.length}) != handle (${handles.length})`);
    process.exit(1);
  }

  const total = wallets.length;
  console.log(`\n Playloutlaws Submit Bot - ${total} akun\n`);

  let ok = 0, fail = 0;
  for (let i = 0; i < total; i++) {
    try {
      const data = await post(wallets[i], handles[i]);
      const status = data.ok ? 'OK' : `FAIL: ${data.error || JSON.stringify(data)}`;
      console.log(`[${i+1}/${total}] ${handles[i]} | ${wallets[i].slice(0,10)}... -> ${status}`);
      data.ok ? ok++ : fail++;
    } catch (e) {
      console.log(`[${i+1}/${total}] ERROR: ${e.message}`);
      fail++;
    }
    if (i < total - 1) await sleep(DELAY_MS);
  }

  console.log(`\nSelesai - OK: ${ok} | Gagal: ${fail}`);
}

main();
