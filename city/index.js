// 🌆 "Mening uyim" — do'stlar bilan bitta shahar.
// Har bir hudud (xarita bo'lagi) — bitta xona (Durable Object). O'yinchilar joylashuvi va chat
// shu xonadagi boshqalarga uzatiladi. Telegram ID boshqalarga yuborilmaydi: faqat ism va
// tasodifiy seans raqami. Tanga, uy va boshqa ma'lumotlar bu serverda yo'q.
// Sir: BOT_TOKEN (Cloudflare → shu worker → Settings → Variables and Secrets).

const enc = new TextEncoder();
async function hmac(key, data) {
  const k = await crypto.subtle.importKey("raw", typeof key === "string" ? enc.encode(key) : key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
}
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");

// Telegram Mini App initData tekshiruvi (asosiy o'yindagi bilan bir xil)
async function verifyTg(initData, token) {
  const p = new URLSearchParams(initData); const hash = p.get("hash"); if (!hash) return null; p.delete("hash");
  const check = [...p.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join("\n");
  if (hex(await hmac(await hmac("WebAppData", token), check)) !== hash) return null;
  if (!(Date.now() / 1000 - Number(p.get("auth_date") || 0) < 86400 * 2)) return null;
  try { const u = JSON.parse(p.get("user") || "null"); return u && u.id ? { id: u.id, name: u.first_name || u.username || "O'yinchi" } : null; } catch { return null; }
}
// Brauzer (PWA) seansi: "sess:uid.exp.sig"
async function verifySess(tok, token) {
  const m = /^(\d{1,20})\.(\d{9,12})\.([0-9a-f]{64})$/.exec(tok); if (!m || Number(m[2]) < Date.now() / 1000) return null;
  return hex(await hmac(await hmac("PWASession", token), `${m[1]}.${m[2]}`)) === m[3] ? { id: Number(m[1]), name: "O'yinchi" } : null;
}

const clean = (s, n) => String(s || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, n);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/") return new Response("🌆 Mening uyim shahar serveri ishlayapti", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (url.pathname !== "/ws") return new Response("?", { status: 404 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("WebSocket kerak", { status: 426 });
    if (!env.BOT_TOKEN) return new Response("BOT_TOKEN qo'shilmagan", { status: 500 });
    const room = clean(url.searchParams.get("room"), 40).replace(/[^a-z0-9_.:-]/gi, "") || "x";
    const init = url.searchParams.get("init") || "";
    const who = init.startsWith("sess:") ? await verifySess(init.slice(5), env.BOT_TOKEN) : await verifyTg(init, env.BOT_TOKEN);
    if (!who) return new Response("Kirish tasdiqlanmadi", { status: 403 });
    const nick = clean(url.searchParams.get("nick"), 20);
    const id = env.CITY.idFromName(room);
    const h = new Headers(req.headers); h.set("x-uid", String(who.id)); h.set("x-name", encodeURIComponent(nick || clean(who.name, 20)));
    return env.CITY.get(id).fetch(new Request(req, { headers: h }));
  },
};

export class City {
  constructor(ctx) { this.ctx = ctx; }
  async fetch(req) {
    const uid = req.headers.get("x-uid"), name = decodeURIComponent(req.headers.get("x-name") || "O'yinchi");
    // bir odam ikki marta ulansa — eskisini yopamiz
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (a.uid === uid) try { w.close(4000, "boshqa joyda ochildi"); } catch {} }
    if (this.ctx.getWebSockets().length >= 60) return new Response("Xona to'la", { status: 503 });
    const [c, s] = Object.values(new WebSocketPair());
    const sid = Math.random().toString(36).slice(2, 8);
    this.ctx.acceptWebSocket(s); s.serializeAttachment({ uid, sid, name, st: null, t: 0, ct: 0 });
    const list = []; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment() || {}; if (a.sid !== sid && a.st) list.push({ s: a.sid, n: a.name, ...a.st }); }
    s.send(JSON.stringify({ t: "hi", me: sid, list }));
    return new Response(null, { status: 101, webSocket: c });
  }
  others(ws, msg) { const m = JSON.stringify(msg); for (const w of this.ctx.getWebSockets()) if (w !== ws) try { w.send(m); } catch {} }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 600) return; let d; try { d = JSON.parse(raw); } catch { return; }
    const a = ws.deserializeAttachment() || {}, now = Date.now();
    if (d.t === "p") { // joylashuv: 4 marta/soniyagacha
      if (now - a.t < 200) return; a.t = now; const n = (v, m) => (Number.isFinite(+v) ? Math.max(-m, Math.min(m, +v)) : 0);
      a.st = { la: Math.round(n(d.la, 90) * 1e6) / 1e6, lo: Math.round(n(d.lo, 180) * 1e6) / 1e6, a: Math.round(n(d.a, 99) * 100) / 100, v: Math.round(n(d.v, 99) * 10) / 10, m: d.m === "car" ? "car" : "ped", k: clean(d.k, 8), c: clean(d.c, 8) };
      ws.serializeAttachment(a); this.others(ws, { t: "p", s: a.sid, n: a.name, ...a.st });
    } else if (d.t === "c") { // chat: 1.5 soniyada bittadan
      const txt = clean(d.txt, 160); if (!txt || now - a.ct < 1500) return; a.ct = now; ws.serializeAttachment(a);
      const m = { t: "c", s: a.sid, n: a.name, txt }; this.others(ws, m); try { ws.send(JSON.stringify(m)); } catch {}
    }
  }
  async webSocketClose(ws) { const a = ws.deserializeAttachment() || {}; this.others(ws, { t: "bye", s: a.sid }); }
  async webSocketError(ws) { const a = ws.deserializeAttachment() || {}; this.others(ws, { t: "bye", s: a.sid }); }
}
