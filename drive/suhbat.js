// Ko'chadagi gaplar: navigator, taksi yo'lovchisi, piyodalar
export function makeSuhbat(A) { // A: { gap, CT(), SAVE, limit(g) }
  const { gap, SAVE } = A; let key = "", bosq = 0, d0 = null, yol = "e", ozg = 0, gp = 0, sog = 1, sinceP = 0;
  const N = { d: 2, sub: false }, Y = { d: 2, kim: "Yo'lovchi" };
  // keyingi burilish: yo'nalish chizig'ida 12 m oldin va keyin yo'nalishlar solishtiriladi
  function burilish(L) { const at = (s) => { for (let i = 1; i < L.length; i++) { const l = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s <= l || i === L.length - 1) { const t = l ? Math.min(1, s / l) : 0; return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t]; } s -= l; } }; let s = 0; for (let i = 1; i < L.length - 1 && s < 260; i++) { s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (s < 3) continue; const a = at(Math.max(0, s - 12)), b = L[i], c = at(s + 12), x1 = b[0] - a[0], z1 = b[1] - a[1], x2 = c[0] - b[0], z2 = c[1] - b[1], l = Math.hypot(x1, z1) * Math.hypot(x2, z2); if (l < 20) continue; const cos = (x1 * x2 + z1 * z2) / l, ong = x2 * -z1 + z2 * x1 > 0; if (cos < .72) return { s, ong, k: Math.round(b[0] / 8) + "," + Math.round(b[1] / 8) }; } return null; }
  return { burilish,
    step(g) { const m = g.me, v = Math.abs(m.v), h = gap.hoz; if (g.cuff) return; const D = g.dest, car = g.mode === "car";
      // navigator
      if (car && D && g.route.length > 1 && g.t > ozg) { ozg = g.t + .4; if (D !== d0) { d0 = D; key = ""; bosq = 0; const [a, b] = g.route, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (((b[0] - a[0]) * Math.sin(m.h) + (b[1] - a[1]) * Math.cos(m.h)) / l < -.6) gap.bot("nv_orqa", 12, N); else if (D.ph === 2) gap.bot("nv_yol", 5, N); } else if (v > 1.5) { const q = burilish(g.route); if (q) { if (q.k !== key) { key = q.k; bosq = 0; } if (!bosq && q.s > 130 && q.s < 235) { if (gap.bot(q.ong ? "nv_ong2" : "nv_chap2", 0, N)) bosq = 1; } else if (bosq < 2 && q.s < Math.max(28, v * 2.6)) { if (gap.bot(q.ong ? "nv_ong" : "nv_chap", 0, N)) bosq = 2; } } } }
      if (!D) d0 = null;
      if (car && g.radar && g.radar.yaqin && g.radar.yaqin.d < 220 && v * 3.6 > g.radar.yaqin.lim - 4) gap.bot("nv_radar", 45, N);
      // yo'lovchi
      if (car && D && D.ph === 1) { if (g.t > gp) { if (gap.bot(yol + (Math.random() < .5 ? "_gap1" : "_gap2"), 30, { ...Y, k: "yg" })) gp = g.t + 38 + Math.random() * 25; } if (v * 3.6 > A.limit(g) + 28) gap.bot(yol + "_sekin", 25, Y); if (g.health < sog - .04) gap.bot(yol + "_voy", 9, Y); }
      sog = g.health;
      // piyodalar
      if (g.t > sinceP) { sinceP = g.t + .2; const p = car ? m : g.manS; let b = null, bd = 1e9; for (const q of g.peds) { if (q.x === undefined || !q.p.root.visible) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } if (b && bd < 9) { const K = { d: 1, kuch: Math.max(.35, 1 - bd / 12) }; if (b.fall > 0) { if (!b.ay) { b.ay = 1; gap.bot("o_ogriq", 6, { ...K, d: 2 }); } } else { b.ay = 0; const i = b.no ??= Math.random() * 9 | 0; if (!car && bd < 3.2) gap.bot(["o_salom1", "o_salom2", "o_salom3", "o_choy"][i % 4], 14, { ...K, k: "salom" }); else if (car && bd < 3.4 && v > 9) gap.bot(["o_hoy1", "o_hoy2", "o_hoy3"][i % 3], 10, { ...K, k: "hoy" }); else if (car && bd < 6 && v < .4 && m.brake) gap.bot("o_yol", 60, K); } } } },
    oldi(g) { yol = Math.random() < .5 ? "e" : "a"; gp = g.t + 26; gap.ayt(yol + "_salom", Y).then(() => { if (!g.dead && g.dest && g.dest.ph === 1) gap.ayt(yol + "_joy", Y); }); },
    tushdi() { gap.ayt(yol + "_rahmat", Y); }, yetdi() { gap.ayt("nv_yetdi", N); } };
}
