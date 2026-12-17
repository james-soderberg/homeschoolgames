// POST /api/preorder  { product, email, phone }
//   -> stores a no-payment preorder so we can contact them when it's ready.
// One row per (product, email); signing up again just updates the phone.
//
// See who signed up:
//   npx wrangler d1 execute homeschoolgames-scores --remote \
//     --command "SELECT product, email, phone, datetime(ts/1000,'unixepoch') AS at FROM preorders ORDER BY ts DESC"
import { json } from './_util.js';

const PRODUCTS = ['novels', 'novels-jr', 'circa'];   // keep in sync with assets/data/resources.js
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const RATE_LIMIT = 5, RATE_WINDOW = 60000;          // 5 signups per minute per IP

const CREATE_SQL =
  'CREATE TABLE IF NOT EXISTS preorders (' +
  ' id INTEGER PRIMARY KEY AUTOINCREMENT, product TEXT NOT NULL, email TEXT NOT NULL,' +
  ' phone TEXT NOT NULL DEFAULT \'\', ts INTEGER NOT NULL, UNIQUE(product, email))';

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }

  const product = body && body.product;
  if (!PRODUCTS.includes(product)) return json({ error: 'bad product' }, 400);

  const email = String(body.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return json({ error: 'Please enter a valid email.' }, 400);

  // Keep digits and a leading +; empty is allowed (phone is optional).
  const rawPhone = String(body.phone || '').trim();
  const phone = rawPhone ? (rawPhone.startsWith('+') ? '+' : '') + rawPhone.replace(/\D/g, '') : '';
  if (phone && (phone.replace('+', '').length < 7 || phone.length > 16)) {
    return json({ error: 'Please enter a valid phone number.' }, 400);
  }

  const DB = env.DB;
  const now = Date.now();

  // Best-effort per-IP throttle, sharing the leaderboard's rate table under its own key.
  const key = 'preorder:' + (request.headers.get('cf-connecting-ip') || 'anon');
  try {
    const rl = await DB.prepare('SELECT ts, count FROM rate WHERE ip=?1').bind(key).first();
    if (rl && (now - rl.ts) < RATE_WINDOW) {
      if (rl.count >= RATE_LIMIT) return json({ error: 'Too many tries, please wait a minute.' }, 429);
      await DB.prepare('UPDATE rate SET count = count + 1 WHERE ip=?1').bind(key).run();
    } else {
      await DB.prepare(
        'INSERT INTO rate (ip, ts, count) VALUES (?1, ?2, 1) ON CONFLICT(ip) DO UPDATE SET ts=?2, count=1'
      ).bind(key, now).run();
    }
  } catch (e) { /* never block a real signup on the throttle */ }

  try {
    await DB.prepare(CREATE_SQL).run();   // self-creating, so no manual migration is needed
    await DB.prepare(
      'INSERT INTO preorders (product, email, phone, ts) VALUES (?1, ?2, ?3, ?4) ' +
      'ON CONFLICT(product, email) DO UPDATE SET phone = CASE WHEN ?3 <> \'\' THEN ?3 ELSE phone END'
    ).bind(product, email, phone, now).run();
  } catch (e) {
    return json({ error: 'Could not save right now, please try again.' }, 500);
  }
  return json({ ok: true });
}
