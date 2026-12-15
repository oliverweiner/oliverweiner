// Reads the live Bettts /stats.json and updates the game counts in README.md.
// Safe by design: read-only public fetch, strict validation, and nothing changes if anything looks off.
const fs = require('fs');

(async () => {
  const url = (process.env.BETTTS_STATS_URL || '').trim();
  if (!/^https:\/\/[^\s]+\/stats\.json$/.test(url)) { console.log('BETTTS_STATS_URL not set (or not an https .../stats.json URL), skipping.'); return; }

  let s;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    s = await res.json();
  } catch (e) { console.log('Could not read stats, leaving README as is:', e.message); return; }

  const n = s && s.originals;
  if (!Number.isInteger(n) || n < 1 || n > 500) { console.log('Unexpected stats, leaving README as is:', JSON.stringify(s).slice(0, 200)); return; }

  const file = 'README.md';
  const before = fs.readFileSync(file, 'utf8');
  const after = before
    .replace(/badge\/\d+_original_games/g, `badge/${n}_original_games`)
    .replace(/alt="\d+ original games"/g, `alt="${n} original games"`)
    .replace(/alt="\d+ bettts original games"/g, `alt="${n} bettts original games"`)
    .replace(/(blackjack) \+ \d+ more/g, `$1 + ${Math.max(0, n - 6)} more`);
  if (after === before) { console.log(`Already up to date (${n} originals).`); return; }
  fs.writeFileSync(file, after);
  console.log(`README updated to ${n} originals.`);
})();
