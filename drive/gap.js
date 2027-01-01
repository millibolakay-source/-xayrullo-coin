// Ovozli gaplar: fayl bo'lmasa yoki ovoz o'chiq bo'lsa, matn ekranda o'qish uchun yetarli vaqt turadi
import { GAP } from "./gaplar.js?v=1.8.1";
export function makeGap(A) { // A: { au(), snd(), $, uz }
  const buf = new Map(), $ = A.$; let hoz = null, kech = {}, xira = null;
  const ol = (id) => { let p = buf.get(id); if (!p) { p = fetch(`./assets/ovoz/${id}.mp3?v=1.7.0`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => { const c = A.au(); if (!c) throw 0; return new Promise((ok, no) => c.c.decodeAudioData(b, ok, no)); }); buf.set(id, p); p.catch(() => buf.delete(id)); if (buf.size > 60) buf.delete(buf.keys().next().value); } return p; };
  const vaqt = (t) => 700 + t.length * 58;
  function tugat(h) { if (!h || h.end) return; h.end = 1; clearTimeout(h.w); if (h.src) try { h.src.stop(); } catch (_) {} if (hoz === h) { hoz = null; xira && xira(0); } if (h.sub) $("gap").hidden = true; h.ok(); }
  // id ni aytadi; daraja: 3 suhbat, 2 navigator, 1 ko'cha. Pastroq daraja yuqorisini bo'lmaydi
  function ayt(id, { d = 2, kuch = 1, sub = d < 3, kim = "" } = {}) { const q = GAP[id]; if (!q) return Promise.resolve(); if (window.__gapTez) { (window.__gaplar = window.__gaplar || []).push(id); return Promise.resolve(); } if (hoz && hoz.d > d) return Promise.resolve(); if (hoz) tugat(hoz); return new Promise((ok) => { const h = hoz = { ok, d, id, sub, bosh: performance.now(), gap: 0 }; if (sub && A.sub()) { $("gap").textContent = (kim ? kim + ": " : "") + A.uz(q[4]); $("gap").hidden = false; } const matn = () => { h.gap = vaqt(q[4]) / 1000; h.w = setTimeout(() => tugat(h), vaqt(q[4])); };
      if (!A.snd() || !A.au()) return matn(); h.w = setTimeout(() => { if (!h.src && !h.end) matn(); }, 3500); ol(id).then((b) => { if (h.end || h.gap) return; clearTimeout(h.w); const c = A.au().c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = q[3]; g.gain.value = kuch * (d > 2 ? 1.25 : d > 1 ? 1.05 : .9); s.connect(g); g.connect(c.destination); s.onended = () => tugat(h); s.start(); h.src = s; h.gap = b.duration / q[3]; h.bosh = performance.now(); h.w = setTimeout(() => tugat(h), h.gap * 1000 + 900); xira && xira(1); }).catch(() => { if (!h.end && !h.gap) { clearTimeout(h.w); matn(); } }); }); }
  return { ayt, matn: (id) => GAP[id] ? GAP[id][4] : "", tayyor: (L) => { if (A.snd() && A.au()) L.forEach((k) => GAP[k] && ol(k).catch(() => {})); }, jim() { tugat(hoz); }, get hoz() { return hoz && !hoz.end ? hoz : null; }, set xira(f) { xira = f; },
    // bir gapni qayta-qayta aytmaslik uchun oraliq (soniya)
    bot(id, s, o) { const n = performance.now(), k = o && o.k || id; if (n < (kech[k] || 0)) return false; if (hoz && hoz.d > (o && o.d || 2)) return false; kech[k] = n + s * 1000; ayt(id, o); return true; } };
}
