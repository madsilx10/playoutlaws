const fs = require('fs');

// ── Config ──────────────────────────────────────────────
const ENDPOINT = 'https://playloutlaws.fun/api/submit';
const TASKS    = ['follow', 'like', 'repost', 'reply'];
const DELAY_MS = 2000; // delay antar akun (ms)
// ────────────────────────────────────────────────────────

function readLines(file) {
  if (!fs.existsSync(file)) { console.error(`[!] File tidak ditemukan: ${file}`); process.exit(1); }
  return fs.readFileSync(file, 'utf8').split('\n').map(l => l.trim()).filter(Boolean);
}

async function submit(address, handle, idx, total) {
  const body = JSON.stringify({ address, handle, tasks: TASKS, website: '' });
  const res  = await fetch(ENDPOINT, {
    method:  'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept':       '*/*',
      'Origin':       'https://playloutlaws.fun',
      'Referer':      'https://playloutlaws.fun/',
      'User-Agent':   'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36',
    },
    body,
  });
  const data = await res.json();
  const status = data.ok ? '✅ OK' : `❌ ${data.error || JSON.stringify(data)}`;
  console.log(`[${idx}/${total}] ${handle} | ${address.slice(0,10)}... → ${status}`);
  return data;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  const wallets = readLines('wallet.txt');
  const handles = readLines('handle.txt');

  if (wallets.length !== handles.length) {
    console.error(`[!] Jumlah wallet (${wallets.length}) ≠ handle (${handles.length})`);
    process.exit(1);
  }

  const total = wallets.length;
  console.log(`\n🚀 Playloutlaws Submit Bot — ${total} akun\n`);

  let ok = 0, fail = 0;
  for (let i = 0; i < total; i++) {
    try {
      const data = await submit(wallets[i], handles[i], i + 1, total);
      data.ok ? ok++ : fail++;
    } catch (e) {
      console.log(`[${i+1}/${total}] ERROR: ${e.message}`);
      fail++;
    }
    if (i < total - 1) await sleep(DELAY_MS);
  }

  console.log(`\n📊 Selesai — ✅ ${ok} berhasil | ❌ ${fail} gagal`);
}

main();
