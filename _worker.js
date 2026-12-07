// Xayrullo Coin — server qismi (Cloudflare Pages, _worker.js + D1)
// Kerakli sozlamalar (Cloudflare panelida):
//   DB        — D1 ma'lumotlar bazasi bog'lanishi (binding)
//   BOT_TOKEN — BotFather bergan bot tokeni (Secret sifatida)
//   CHANNEL   — kanal: @username yoki -100... ko'rinishidagi ID (bot kanalda admin bo'lishi shart)

const INVITER_BONUS = 2500;   // taklif qilgan odamga
const NEWBIE_BONUS = 1000;    // taklif bilan kelgan yangi o'yinchiga
const DAILY_BONUS = 500;
const REGEN_PER_SEC = 2;
const MAX_TAPS_PER_SEC = 20;
const REFILLS_PER_DAY = 3;
const CHANNEL_BONUS = 1000;  // kanalga obuna uchun (bir marta)

const maxEnergy = (u) => 250 + u.en_lv * 250;
const tapCost = (lv) => 200 * 2 ** (lv - 1);
const enCost = (lv) => 300 * 2 ** (lv - 1);
const day = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10); // Toshkent vaqti

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT,
      photo TEXT,
      bal INTEGER NOT NULL DEFAULT 0,
      tap_lv INTEGER NOT NULL DEFAULT 1,
      en_lv INTEGER NOT NULL DEFAULT 1,
      energy REAL NOT NULL DEFAULT 500,
      t INTEGER NOT NULL,
      refills INTEGER NOT NULL DEFAULT 3,
      refill_day TEXT,
      bonus_day TEXT,
      ref_by INTEGER,
      invited INTEGER NOT NULL DEFAULT 0,
      sub INTEGER NOT NULL DEFAULT 0,
      created INTEGER NOT NULL
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS users_bal ON users (bal DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS users_ref ON users (ref_by)`),
  ]);
  schemaReady = true;
}

// --- Telegram initData tekshiruvi (rasmiy usul) ---
async function hmac(key, data) {
  const k = await crypto.subtle.importKey(
    "raw",
    typeof key === "string" ? new TextEncoder().encode(key) : key,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(data)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

async function verify(initData, token) {
  if (!initData || !token) return null;
  const p = new URLSearchParams(initData);
  const hash = p.get("hash");
  if (!hash) return null;
  p.delete("hash");
  const check = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = await hmac("WebAppData", token);
  if (hex(await hmac(secret, check)) !== hash) return null;
  const age = Date.now() / 1000 - Number(p.get("auth_date") || 0);
  if (!(age < 86400 * 2)) return null;
  let user;
  try { user = JSON.parse(p.get("user") || "null"); } catch { return null; }
  if (!user || !user.id) return null;
  return { user, start: p.get("start_param") || "" };
}

function displayName(u) {
  const n = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
  return (n || u.username || "O'yinchi").slice(0, 40);
}

// Energiya tiklanishi va kunlik hisoblagichlar
function tick(u) {
  const now = Date.now();
  u.energy = Math.min(maxEnergy(u), u.energy + ((now - u.t) / 1000) * REGEN_PER_SEC);
  const d = day();
  if (u.refill_day !== d) { u.refill_day = d; u.refills = REFILLS_PER_DAY; }
  return now;
}

function publicState(u) {
  return {
    id: u.id, name: u.name, bal: u.bal, tap_lv: u.tap_lv, en_lv: u.en_lv,
    energy: Math.floor(u.energy), max_energy: maxEnergy(u), refills: u.refills,
    bonus_today: u.bonus_day === day(), invited: u.invited, sub: !!u.sub, channel_bonus: CHANNEL_BONUS,
    tap_cost: tapCost(u.tap_lv), en_cost: enCost(u.en_lv),
    server_time: Date.now(),
  };
}

async function save(db, u) {
  await db.prepare(
    `UPDATE users SET bal=?, tap_lv=?, en_lv=?, energy=?, t=?, refills=?, refill_day=?, bonus_day=? WHERE id=?`
  ).bind(u.bal, u.tap_lv, u.en_lv, u.energy, u.t, u.refills, u.refill_day, u.bonus_day, u.id).run();
}

async function login(db, tg) {
  const { user, start } = tg;
  const name = displayName(user);
  let u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(user.id).first();
  let welcome = null;
  if (!u) {
    const now = Date.now();
    let refBy = null;
    const m = /^ref_(\d{1,20})$/.exec(start);
    if (m && Number(m[1]) !== user.id) {
      const inviter = await db.prepare(`SELECT id, name FROM users WHERE id=?`).bind(Number(m[1])).first();
      if (inviter) refBy = inviter.id;
      if (inviter) welcome = { from: inviter.name, bonus: NEWBIE_BONUS };
    }
    const start_bal = refBy ? NEWBIE_BONUS : 0;
    const stmts = [
      db.prepare(
        `INSERT INTO users (id, name, username, photo, bal, energy, t, refills, refill_day, ref_by, created)
         VALUES (?, ?, ?, ?, ?, 500, ?, ?, ?, ?, ?)`
      ).bind(user.id, name, user.username || null, user.photo_url || null, start_bal, now, REFILLS_PER_DAY, day(), refBy, now),
    ];
    if (refBy) stmts.push(db.prepare(`UPDATE users SET bal = bal + ?, invited = invited + 1 WHERE id=?`).bind(INVITER_BONUS, refBy));
    await db.batch(stmts);
    u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(user.id).first();
  } else if (u.name !== name || u.username !== (user.username || null) || u.photo !== (user.photo_url || null)) {
    await db.prepare(`UPDATE users SET name=?, username=?, photo=? WHERE id=?`)
      .bind(name, user.username || null, user.photo_url || null, user.id).run();
    u.name = name;
  }
  u.t = tick(u);
  await save(db, u);
  return { me: publicState(u), welcome, bonus: { inviter: INVITER_BONUS, newbie: NEWBIE_BONUS } };
}

async function onRequest({ request, env, params }) {
  const path = (params.path || []).join("/");
  if (!env.DB) return json({ error: "DB ulanmagan" }, 500);
  if (!env.BOT_TOKEN) return json({ error: "BOT_TOKEN qo'shilmagan" }, 500);
  await ensureSchema(env.DB);
  const db = env.DB;

  if (request.method === "GET" && path === "health") return json({ ok: true });

  if (request.method !== "POST") return json({ error: "Faqat POST" }, 405);
  let body = {};
  try { body = await request.json(); } catch { /* bo'sh */ }
  const tg = await verify(body.initData, env.BOT_TOKEN);
  if (!tg) return json({ error: "Telegram orqali oching" }, 401);

  if (path === "login") return json(await login(db, tg));

  const u = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(tg.user.id).first();
  if (!u) return json(await login(db, tg));
  const prevT = u.t;
  const now = tick(u);

  if (path === "tap") {
    // Bosishlar to'plami: energiya va tezlik bo'yicha cheklanadi
    const asked = Math.max(0, Math.min(5000, Math.floor(Number(body.taps) || 0)));
    const byRate = Math.ceil(((now - prevT) / 1000 + 1) * MAX_TAPS_PER_SEC);
    const byEnergy = Math.floor(u.energy / u.tap_lv);
    const ok = Math.min(asked, byRate, byEnergy);
    u.energy -= ok * u.tap_lv;
    u.bal += ok * u.tap_lv;
    u.t = now;
    await save(db, u);
    return json({ me: publicState(u), accepted: ok });
  }

  if (path === "boost") {
    const k = body.k;
    let msg = null;
    if (k === "bonus" && u.bonus_day !== day()) { u.bonus_day = day(); u.bal += DAILY_BONUS; msg = `+${DAILY_BONUS} tanga sovg'a! 🎉`; }
    else if (k === "refill" && u.refills > 0) { u.refills -= 1; u.energy = maxEnergy(u); msg = "Energiya to'ldi ⚡"; }
    else if (k === "tap" && u.bal >= tapCost(u.tap_lv)) { u.bal -= tapCost(u.tap_lv); u.tap_lv += 1; msg = `Endi har bosish +${u.tap_lv} 💪`; }
    else if (k === "en" && u.bal >= enCost(u.en_lv)) { u.bal -= enCost(u.en_lv); u.en_lv += 1; msg = "Energiya limiti oshdi 🔋"; }
    u.t = now;
    await save(db, u);
    return json({ me: publicState(u), msg });
  }

  if (path === "channel") {
    if (u.sub) return json({ me: publicState(u), msg: "Bonus allaqachon olingan ✅" });
    if (!env.CHANNEL) return json({ me: publicState(u), msg: "Kanal hali sozlanmagan" });
    let status = "";
    try {
      const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(env.CHANNEL)}&user_id=${u.id}`);
      const d = await r.json();
      status = d.ok ? d.result.status : "";
    } catch { /* tarmoq xatosi */ }
    if (["member", "administrator", "creator", "restricted"].includes(status)) {
      await db.prepare(`UPDATE users SET bal = bal + ?, sub = 1 WHERE id=? AND sub = 0`).bind(CHANNEL_BONUS, u.id).run();
      const fresh = await db.prepare(`SELECT * FROM users WHERE id=?`).bind(u.id).first();
      tick(fresh);
      return json({ me: publicState(fresh), msg: `+${CHANNEL_BONUS} tanga! Obuna uchun rahmat 💙` });
    }
    return json({ me: publicState(u), msg: status ? "Avval kanalga obuna bo'ling" : "Tekshirib bo'lmadi, birozdan keyin urinib ko'ring" });
  }

  if (path === "top") {
    const top = await db.prepare(`SELECT id, name, photo, bal FROM users ORDER BY bal DESC, created ASC LIMIT 50`).all();
    const rank = await db.prepare(`SELECT COUNT(*) + 1 AS r FROM users WHERE bal > ?`).bind(u.bal).first();
    const total = await db.prepare(`SELECT COUNT(*) AS n FROM users`).first();
    return json({ top: top.results, rank: rank.r, total: total.n, me: publicState(u) });
  }

  if (path === "friends") {
    const list = await db.prepare(`SELECT id, name, photo, bal FROM users WHERE ref_by=? ORDER BY created DESC LIMIT 100`).bind(u.id).all();
    return json({ friends: list.results, invited: u.invited, bonus: INVITER_BONUS });
  }

  return json({ error: "Topilmadi" }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return onRequest({ request, env, params: { path: url.pathname.slice(5).split("/").filter(Boolean) } });
    }
    return env.ASSETS.fetch(request);
  },
};
