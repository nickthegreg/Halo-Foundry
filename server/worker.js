// Halo Foundry · Daily moon leaderboard (Cloudflare Worker + D1, binding name DB)
// GET  /daily/YYYY-MM-DD?cid=...  -> {day,total,top:[{name,score}],me:{score,rank}|null}
// POST /daily  {day,name,score,cid,mod,ver}  -> {ok:true} (first post per player per day counts)
// Cloud saves (one full backup per cloud code; the 20-character code is the only key):
// GET  /save/CODE       -> {at,dev,size,data}
// GET  /save/CODE/meta  -> {at,dev,size}
// PUT  /save/CODE  body "HF3:..."  headers X-Dev (device id), X-Prev (the version this device last saw),
//                  X-Force: 1 to overwrite a newer copy from another device  -> {ok:true,at} or 409 {error:'conflict',at,dev}
const ORIGINS = ['https://nickthegreg.github.io', 'http://localhost:5173', 'http://127.0.0.1:5173'];
const MAX_SCORE = 500_000_000;
const SAVE_MAX = 1_900_000;           // D1 holds up to 2 MB a row
const NEW_SAVES_PER_DAY = 10;          // new cloud codes per network per day

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Dev, X-Prev, X-Force',
      'Vary': 'Origin'
    };
    const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);

    const m = url.pathname.match(/^\/daily\/(\d{4}-\d{2}-\d{2})$/);
    if (req.method === 'GET' && m) {
      const day = m[1], cid = (url.searchParams.get('cid') || '').slice(0, 40);
      const { results } = await env.DB.prepare('SELECT name, score FROM scores WHERE day = ? ORDER BY score DESC, at ASC LIMIT 50').bind(day).all();
      const total = (await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE day = ?').bind(day).first()).n;
      let me = null;
      if (cid) {
        const r = await env.DB.prepare('SELECT score FROM scores WHERE day = ? AND cid = ?').bind(day, cid).first();
        if (r) me = { score: r.score, rank: (await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE day = ? AND score > ?').bind(day, r.score).first()).n + 1 };
      }
      return json({ day, total, top: results, me });
    }

    if (req.method === 'POST' && url.pathname === '/daily') {
      let b; try { b = await req.json(); } catch { return json({ error: 'Bad request' }, 400); }
      const day = String(b.day || '');
      const name = String(b.name || '').replace(/[^\p{L}\p{N} _.'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);
      const score = Math.floor(Number(b.score));
      const cid = String(b.cid || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: 'Bad day' }, 400);
      if (Math.abs(Date.now() - Date.parse(day + 'T12:00:00Z')) > 40 * 3600e3) return json({ error: 'That day’s board is closed' }, 400);
      if (name.length < 2) return json({ error: 'Pick a name of 2 to 16 letters' }, 400);
      if (!(score >= 0 && score <= MAX_SCORE)) return json({ error: 'That score can’t be right' }, 400);
      if (!/^[a-z0-9]{12,40}$/i.test(cid)) return json({ error: 'Bad id' }, 400);
      const iph = await sha((req.headers.get('CF-Connecting-IP') || '') + day);
      const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM scores WHERE day = ? AND iph = ?').bind(day, iph).first()).n;
      if (n >= 6) return json({ error: 'Too many scores from here today' }, 429);
      await env.DB.prepare('INSERT INTO scores (day, cid, name, score, mod, ver, iph, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(day, cid) DO NOTHING')
        .bind(day, cid, name, score, String(b.mod || '').slice(0, 20), Number(b.ver) || 0, iph, Date.now()).run();
      return json({ ok: true });
    }
    const sm = url.pathname.match(/^\/save\/([0-9A-HJKMNP-TV-Z]{20})(\/meta)?$/);
    if (sm) {
      const k = sm[1];
      if (req.method === 'GET') {
        const r = await env.DB.prepare(sm[2] ? 'SELECT at, dev, size FROM saves WHERE k = ?' : 'SELECT at, dev, size, data FROM saves WHERE k = ?').bind(k).first();
        if (!r) return json({ error: 'No save under that code' }, 404);
        return json(r);
      }
      if (req.method === 'PUT' && !sm[2]) {
        const data = await req.text();
        if (!/^HF3J?:[A-Za-z0-9+/=]+$/.test(data)) return json({ error: 'That isn’t a save' }, 400);
        if (data.length > SAVE_MAX) return json({ error: 'That save is too big for the cloud' }, 413);
        const dev = (req.headers.get('X-Dev') || '').replace(/[^0-9A-Z]/g, '').slice(0, 24);
        const prev = Number(req.headers.get('X-Prev') || 0), force = req.headers.get('X-Force') === '1';
        const cur = await env.DB.prepare('SELECT at, dev FROM saves WHERE k = ?').bind(k).first();
        if (cur) {
          if (!force && cur.dev !== dev && cur.at !== prev) return json({ error: 'conflict', at: cur.at, dev: cur.dev }, 409);
          if (Date.now() - cur.at < 10_000) return json({ error: 'Saved a moment ago; try again in a few seconds' }, 429);
          const at = Date.now();
          await env.DB.prepare('UPDATE saves SET data = ?, at = ?, dev = ?, size = ? WHERE k = ?').bind(data, at, dev, data.length, k).run();
          return json({ ok: true, at });
        }
        const iph = await sha((req.headers.get('CF-Connecting-IP') || '') + 'saves');
        const n = (await env.DB.prepare('SELECT COUNT(*) AS n FROM saves WHERE iph = ? AND made > ?').bind(iph, Date.now() - 86400e3).first()).n;
        if (n >= NEW_SAVES_PER_DAY) return json({ error: 'Too many new cloud saves from here today' }, 429);
        const at = Date.now();
        await env.DB.prepare('INSERT INTO saves (k, data, at, dev, size, iph, made) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(k, data, at, dev, data.length, iph, at).run();
        return json({ ok: true, at });
      }
    }
    return json({ error: 'Not found' }, 404);
  }
};
