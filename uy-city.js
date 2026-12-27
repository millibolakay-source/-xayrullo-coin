// 🏙 UY.city — "Toshkent City" uslubi: bargli daraxtlar, butalar, shisha/beton binolar, o'zbekcha bilbordlar
(function () {
  const UY = (window.UY = window.UY || {});
  const { V, rnd } = U3;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

  // ---------- teksturalar ----------
  function leafTex() { const s = 256, c = document.createElement("canvas"); c.width = c.height = s; const x = c.getContext("2d");
    for (let i = 0; i < 230; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i * 1.7 + 3)) * s * .41, px = s / 2 + Math.cos(a) * r, py = s / 2 + Math.sin(a) * r, l = 10 + rnd(i * 2.3) * 10, v = 135 + rnd(i * 3.1) * 120 | 0;
      x.save(); x.translate(px, py); x.rotate(rnd(i * 4.7) * 6.283); x.fillStyle = `rgb(${v * .96 | 0},${v},${v * .82 | 0})`; x.beginPath(); x.moveTo(-l, 0); x.quadraticCurveTo(0, -l * .72, l, 0); x.quadraticCurveTo(0, l * .72, -l, 0); x.fill(); x.restore(); } return c; }
  function hedgeTex() { const s = 256, c = document.createElement("canvas"); c.width = c.height = s; const x = c.getContext("2d"); x.fillStyle = "#5c6b4a"; x.fillRect(0, 0, s, s);
    for (let i = 0; i < 1500; i++) { const v = 90 + rnd(i * 3.1) * 165 | 0, l = 4 + rnd(i) * 6; x.save(); x.translate(rnd(i * 1.3) * s, rnd(i * 2.9) * s); x.rotate(rnd(i * 4.7) * 6.283); x.fillStyle = `rgb(${v * .9 | 0},${v},${v * .75 | 0})`; x.beginPath(); x.ellipse(0, 0, l, l * .45, 0, 0, 6.283); x.fill(); x.restore(); } return c; }
  // bilbordlar atlasi: 2 ustun × 4 qator, har biri 512×256. Haqiqiy brendlar yo'q
  const BAN = [["#0b3b8c", "#1aa7ff", "TOSHKENT CITY", "Kelajak shahri", "tower"], ["#0c6b3f", "#38d27a", "YO'LDA EHTIYOT BO'LING", "Sizni uyda kutishmoqda", "belt"], ["#7a3a00", "#ffb52e", "XAYRULLO COIN", "Har kuni yangi sovg'alar", "coin"], ["#8c1230", "#ff5b6e", "ISSIQ TOSHKENT OSHI", "Har kuni soat 11:00 dan", "osh"],
    ["#0f5f6e", "#2fd3d6", "SUVNI ASRANG", "Har tomchisi — hayot", "drop"], ["#4a1c86", "#a86bff", "KITOB O'QING", "Bilim — eng katta boylik", "book"], ["#1f6d1a", "#a5dc3a", "NAVRO'Z MUBORAK!", "Bahor va tinchlik bayrami", "sun"], ["#222a38", "#6f86a8", "TOZA SHAHAR", "Bir niholdan boshlanadi", "leaf"]];
  function banTex() { const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d");
    BAN.forEach(([a, b, t, sub, ic], i) => { const X = (i % 2) * 512, Y = (i >> 1) * 256; x.save(); x.beginPath(); x.rect(X, Y, 512, 256); x.clip(); x.translate(X, Y); const g = x.createLinearGradient(0, 0, 512, 256); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
      x.fillStyle = "rgba(255,255,255,.09)"; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(420, 210, 90 + k * 60, 0, 6.283); x.fill(); }
      x.save(); x.translate(424, 172); icon(x, ic); x.restore();
      x.fillStyle = "#fff"; x.textBaseline = "alphabetic"; const W = t.split(" "), L = []; let cur = ""; x.font = "900 50px Arial,sans-serif"; for (const w of W) { const n = cur ? cur + " " + w : w; if (x.measureText(n).width > (L.length ? 330 : 460) && cur) { L.push(cur); cur = w; } else cur = n; } L.push(cur);
      L.forEach((l, k) => x.fillText(l, 28, 72 + k * 54)); x.font = "700 24px Arial,sans-serif"; x.fillStyle = "rgba(255,255,255,.92)"; const S = sub.split(" "), M = []; cur = ""; for (const w of S) { const n = cur ? cur + " " + w : w; if (x.measureText(n).width > 300 && cur) { M.push(cur); cur = w; } else cur = n; } M.push(cur); M.forEach((l, k) => x.fillText(l, 30, 228 - (M.length - 1 - k) * 30));
      x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 6; x.strokeRect(5, 5, 502, 246); x.restore(); }); return c; }
  function icon(x, k) { x.fillStyle = "#fff"; x.strokeStyle = "#fff"; x.lineWidth = 8; x.lineCap = "round"; x.lineJoin = "round"; const P = (f) => { x.beginPath(); f(); };
    if (k === "tower") { for (const [a, h] of [[-46, 60], [-14, 104], [20, 78]]) x.fillRect(a, 50 - h, 26, h); }
    else if (k === "coin") { P(() => x.arc(0, 0, 48, 0, 6.283)); x.fillStyle = "#ffe27a"; x.fill(); x.fillStyle = "#a35d06"; x.font = "900 58px Arial"; x.textAlign = "center"; x.fillText("X", 0, 21); }
    else if (k === "osh") { P(() => { x.ellipse(0, 18, 58, 18, 0, 0, 6.283); }); x.fill(); P(() => { x.moveTo(-42, 12); x.quadraticCurveTo(0, -50, 42, 12); }); x.fillStyle = "#ffd36b"; x.fill(); for (const a of [-18, 0, 18]) { P(() => { x.moveTo(a, -38); x.quadraticCurveTo(a + 9, -50, a, -62); }); x.lineWidth = 5; x.stroke(); } }
    else if (k === "drop") { P(() => { x.moveTo(0, -56); x.quadraticCurveTo(44, 4, 30, 28); x.arc(0, 22, 32, .2, 2.95); x.quadraticCurveTo(-44, 4, 0, -56); }); x.fill(); }
    else if (k === "book") { P(() => { x.moveTo(0, -26); x.quadraticCurveTo(-28, -46, -56, -30); x.lineTo(-56, 36); x.quadraticCurveTo(-28, 20, 0, 40); x.quadraticCurveTo(28, 20, 56, 36); x.lineTo(56, -30); x.quadraticCurveTo(28, -46, 0, -26); x.lineTo(0, 40); }); x.stroke(); }
    else if (k === "sun") { P(() => x.arc(0, 0, 26, 0, 6.283)); x.fill(); for (let i = 0; i < 10; i++) { const a = i * .6283; P(() => { x.moveTo(Math.cos(a) * 38, Math.sin(a) * 38); x.lineTo(Math.cos(a) * 54, Math.sin(a) * 54); }); x.stroke(); } }
    else if (k === "leaf") { P(() => { x.moveTo(0, 50); x.lineTo(0, -4); x.moveTo(0, 6); x.quadraticCurveTo(-50, 4, -48, -44); x.quadraticCurveTo(-2, -44, 0, 6); x.moveTo(0, -4); x.quadraticCurveTo(46, -8, 44, -52); x.quadraticCurveTo(2, -50, 0, -4); }); x.stroke(); }
    else { P(() => x.arc(0, -30, 20, 0, 6.283)); x.fill(); P(() => { x.moveTo(-34, 46); x.quadraticCurveTo(-34, 0, 0, 0); x.quadraticCurveTo(34, 0, 34, 46); }); x.fill(); x.strokeStyle = "#0c6b3f"; P(() => { x.moveTo(-14, 4); x.lineTo(24, 44); }); x.stroke(); } }
  function init(E) { E.addMat("leaf", leafTex(), { r: .8, f0: .03, snow: .4, cut: 1, fac: 4 }); E.addMat("hedge", hedgeTex(), { r: .9, f0: .02, snow: 1 }); E.addMat("bb", banTex(), { r: .4, f0: .04, snow: 0, fac: 3 }); }

  // ---------- o'simliklar ----------
  const GR = [[.42, .58, .27], [.37, .53, .25], [.48, .61, .29], [.34, .5, .29], [.52, .6, .3]];
  // bitta barg klasteri: turli tomonga qaragan 3 ta kartochka; normal toj markazidan tashqariga — yumshoq hajm
  function cluster(g, c, r, O, col, sd) { const n0 = V.norm([c[0] - O[0], (c[1] - O[1]) * .9 + r * .5, c[2] - O[2]]);
    for (let k = 0; k < 3; k++) { const a = rnd(sd + k * 1.9) * 6.283 + k * 2.09, t = (rnd(sd * 1.3 + k) - .5) * 1.5, u = [Math.cos(a), 0, Math.sin(a)], w = V.norm([-Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)]);
      const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]], b = g.vc; for (const [i, j] of P) { const d = [u[0] * i * r + w[0] * j * r, w[1] * j * r, u[2] * i * r + w[2] * j * r]; g.v([c[0] + d[0], c[1] + d[1], c[2] + d[2]], V.norm([n0[0] + d[0] / r * .45, n0[1] + d[1] / r * .45, n0[2] + d[2] / r * .45]), [i * .5 + .5, j * .5 + .5], col); } g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  const BK = [.95, .9, .85, 0];
  function tree(G, x, z, h, sd) { const b = G("bark"), L = G("leaf"), lean = (rnd(sd) - .5) * .12, O = [x + lean * h, h * .66, z + (rnd(sd * 2) - .5) * .1 * h], rx = h * .27, ry = h * .25, C = GR[Math.floor(rnd(sd * 3.3) * GR.length)];
    const th = h * .36; b.cyl(x, 0, z, h * .026, h * .019, th, 6, BK, V.norm([(O[0] - x) * .6, th, (O[2] - z) * .6])); const f = [x + (O[0] - x) * .6, th, z + (O[2] - z) * .6];
    const n = 11; for (let k = 0; k < n; k++) { const y = k ? 1 - 2 * (k - .5) / (n - 1) : 0, q = Math.sqrt(1 - y * y) * (k ? 1 : 0), a = k * 2.4 + sd, j = .82 + rnd(sd + k * 5.1) * .3, c = [O[0] + Math.cos(a) * q * rx * j, O[1] + y * ry * j, O[2] + Math.sin(a) * q * rx * j];
      const s = .72 + (y * .5 + .5) * .42 + (rnd(sd + k) - .5) * .14; cluster(L, c, h * (.135 + rnd(sd + k * 2.2) * .04), O, [Math.min(1, C[0] * s), Math.min(1, C[1] * s), Math.min(1, C[2] * s), 0], sd + k * 7.7);
      if (k && k % 2) { const d = V.sub(c, f), l = Math.hypot(...d); b.cyl(f[0], f[1], f[2], h * .012, h * .004, l * .95, 4, BK, V.mul(d, 1 / l)); } } }
  function poplar(G, x, z, h, sd) { const b = G("bark"), L = G("leaf"), C = GR[1 + Math.floor(rnd(sd * 3.3) * 3)]; b.cyl(x, 0, z, h * .014, h * .004, h * .92, 5, BK); const n = 9;
    for (let k = 0; k < n; k++) { const t = k / (n - 1), r = h * (.085 - Math.abs(t - .35) * .06), a = k * 2.4 + sd, c = [x + Math.cos(a) * r * .5, h * (.2 + t * .74), z + Math.sin(a) * r * .5], s = .78 + t * .3; cluster(L, c, r * 1.25, [x, c[1] - r * .3, z], [C[0] * s, C[1] * s, C[2] * s, 0], sd + k * 3.3); } }
  function bush(G, x, z, r, sd) { const L = G("leaf"), C = GR[Math.floor(rnd(sd * 2.1) * GR.length)]; for (let k = 0; k < 4; k++) { const a = k * 1.9 + sd, s = .72 + rnd(sd + k) * .3, q = k ? r * .55 : 0; cluster(L, [x + Math.cos(a) * q, r * (k ? .55 : .8), z + Math.sin(a) * q], r * .72, [x, 0, z], [C[0] * s, C[1] * s, C[2] * s, 0], sd + k * 3.7); } }

  // ---------- zamonaviy binolar ----------
  // ko'pburchak prizma devorlari: uv = (oyna ustuni, qavat)
  function prism(G, m, P, y0, y1, col, sd, bay, fh, Q) { let cx = 0, cz = 0; for (const p of P) { cx += p[0] / P.length; cz += p[1] / P.length; } Q = Q || P; const nv = Math.max(1, Math.round((y1 - y0) / fh));
    for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], c = Q[(k + 1) % P.length], d = Q[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nu = Math.max(1, Math.round(L / bay)); let nx = b[1] - a[1], nz = -(b[0] - a[0]); if (nx * ((a[0] + b[0]) / 2 - cx) + nz * ((a[1] + b[1]) / 2 - cz) < 0) { nx = -nx; nz = -nz; } const l = Math.hypot(nx, nz) || 1, u0 = k * 31, v0 = Math.floor(sd * 97) % 50;
      G(m).quad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], [...col, m === "curtain" || m === "panel" ? sd : 0], [[u0, v0], [u0 + nu, v0], [u0 + nu, v0 + nv], [u0, v0 + nv]], [nx / l, 0, nz / l]); } }
  function cap(G, m, P, y, col) { const g = G(m), n = P.length; for (let k = 1; k < n - 1; k++) g.tri([P[0][0], y, P[0][1]], [P[k][0], y, P[k][1]], [P[k + 1][0], y, P[k + 1][1]], [...col, 0], [[P[0][0] / 3, P[0][1] / 3], [P[k][0] / 3, P[k][1] / 3], [P[k + 1][0] / 3, P[k + 1][1] / 3]], [0, 1, 0]); }
  const WHT = [.93, .94, .95], GRY = [.62, .64, .67], DRK = [.2, .22, .25], TINT = [[.42, .52, .58], [.34, .42, .52], [.46, .55, .54], [.56, .6, .63], [.58, .54, .48]], STONE = ["#e8e2d6", "#d9d3c8", "#cfd4d8", "#e3d5bd", "#c9beb0"].map(hex), LED = [[.3, .75, 1], [.45, 1, .8], [1, .82, .5], [.75, .55, 1]];
  function screen(G, at, u, v, y, w, h, i, fr) { // old devordagi ekran: v — tashqariga
    const A = at(u - w / 2, v), B = at(u + w / 2, v), a0 = at(0, 0), a1 = at(0, 1), n = [a1[0] - a0[0], 0, a1[1] - a0[1]], X = (i % 2) * .5, Y = (i >> 1) * .25, e = .004;
    if (fr) { const c = at(u, v - .14); G("iron").box(c[0], y - .16, c[1], w + .32, h + .32, .2, fr.a, [.12, .13, .15, 0], 1); }
    G("bb").quad([A[0], y, A[1]], [B[0], y, B[1]], [B[0], y + h, B[1]], [A[0], y + h, A[1]], [1, 1, 1, 0], fr && fr.flip ? [[X + .5 - e, Y + .25 - e], [X + e, Y + .25 - e], [X + e, Y + e], [X + .5 - e, Y + e]] : [[X + e, Y + .25 - e], [X + .5 - e, Y + .25 - e], [X + .5 - e, Y + e], [X + e, Y + e]], n); }
  // o: {x,z,a,w,d,fl,st,sd}; old tomoni +v (ko'chaga qaragan)
  function tower(G, o, glows) { const c = Math.cos(o.a), s = Math.sin(o.a), at = (u, v) => [o.x + u * c - v * s, o.z + u * s + v * c], R = (w, d, du, dv) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => at(u + (du || 0), v + (dv || 0)));
    const sd = o.sd, FH = 3.4, H = o.fl * FH, w = o.w, d = o.d, T = TINT[Math.floor(rnd(sd * 11) * 5)], S = STONE[Math.floor(rnd(sd * 17) * 5)], led = LED[Math.floor(rnd(sd * 23) * 4)], box = (m, u, v, y, bw, bh, bd, col) => { const p = at(u, v); G(m).box(p[0], y, p[1], bw, bh, bd, o.a, col.length > 3 ? col : [...col, 0], 2); };
    const roof = (P, y, bw, bd) => { cap(G, "concrete", P, y, GRY); box("metal", -bw * .18, -bd * .1, y, bw * .3, 2.2, bd * .35, GRY); box("metal", bw * .24, bd * .05, y, bw * .16, 1.4, bd * .22, WHT); }, band = (P, y, h, col, m) => { prism(G, m || "paint", P, y, y + h, col, 0, 9, 9); };
    box("paving", 0, 1.2, 0, w + 4, .16, d + 5, [.8, .8, .8]); // maydoncha
    if (o.st === 5) { // savdo markazi
      prism(G, "curtain", R(w, d), .16, H, T, sd, 2.2, FH); band(R(w + .9, d + .9), H - .2, 1.3, S); cap(G, "concrete", R(w + .9, d + .9), H + 1.1, GRY); band(R(w + .5, d + .5), FH, .45, S); box("metal", -w * .2, -d * .15, H + 1.1, w * .22, 1.6, d * .3, GRY);
      box("paint", 0, d / 2 + 1.4, FH - .1, w * .42, .28, 2.8, DRK); for (const u of [-w * .19, w * .19]) { const p = at(u, d / 2 + 2.5); G("iron").cyl(p[0], .1, p[1], .1, .1, FH - .2, 6, [...DRK, 0]); }
      const sw = Math.min(10, w * .5); screen(G, at, 0, d / 2 + .75, H - 3.4 > FH + .6 ? H - 3.6 : FH + .6, sw, Math.min(3.4, sw / 2), o.ban, { a: o.a }); }
    else if (o.st === 3) { // turar joy: beton panel + balkonlar
      prism(G, "panel", R(w, d), 3.6, H, S, sd, 3, FH); prism(G, "curtain", R(w - .5, d - .5), .16, 3.6, T, sd, 2.4, FH); band(R(w + .5, d + .5), 3.4, .5, WHT); const nb = Math.max(2, Math.floor(w / 6.5));
      for (let i = 0; i < nb; i++) { const u = -w / 2 + (i + .5) * w / nb; box("paint", u, d / 2 + .06, 3.6, 2.9, H - 3.6, .2, i % 2 ? T.map((v) => v * .9) : S.map((v) => v * .8)); for (let f = 1; f < o.fl; f++) { box("paint", u, d / 2 + .7, f * FH + .2, 2.7, .16, 1.3, WHT); box("tint", u, d / 2 + 1.3, f * FH + .36, 2.7, .85, .06, [.25, .34, .38]); } }
      band(R(w + .6, d + .6), H, .9, WHT); roof(R(w + .6, d + .6), H + .9, w, d); }
    else if (o.st === 2) { // oval minora
      const N = 18, ring = (k) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832; return at(Math.cos(t) * w / 2 * k, Math.sin(t) * d / 2 * k); }); prism(G, "curtain", ring(1), 4, H, T, sd, 1.7, FH); prism(G, "curtain", ring(.9), .16, 4, T, sd, 1.7, FH); for (let y = 4; y < H; y += FH * 3) band(ring(1.035), y - .2, .45, WHT); band(ring(1.04), H - .1, 1.8, WHT); cap(G, "concrete", ring(1.04), H + 1.7, GRY); band(ring(.45), H + 1.7, 3, GRY, "metal"); cap(G, "concrete", ring(.45), H + 4.7, GRY); band(ring(1.05), H + .7, .22, [...led], "glassled"); }
    else if (o.st === 4) { // tepaga torayuvchi qirrali minora
      const P = R(w, d), Q = R(w * .72, d * .72, w * .06, 0), M = R(w * .9, d * .9, w * .02, 0); prism(G, "curtain", P, .16, H * .5, T, sd, 1.9, FH, M); prism(G, "curtain", M, H * .5, H, T, sd * .7, 1.9, FH, Q); cap(G, "concrete", Q, H, GRY); for (let k = 0; k < 4; k++) { const p = P[k], q = Q[k], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, H, dz); G("paint").cyl(p[0], 0, p[1], .28, .28, l, 5, [...WHT, 0], [dx / l, H / l, dz / l]); } const t = at(w * .06, 0); G("iron").cyl(t[0], H, t[1], .22, .05, H * .16, 6, [.85, .86, .88, 0]); if (glows) glows.push({ p: [t[0], H * 1.16, t[1]], c: [1, .12, .08], s: 2.2 }); }
    else { // shisha minora (0) yoki pog'onali (1)
      const L = o.st === 1 ? [[1, .5], [.8, .8], [.58, 1]] : [[1, 1]]; let y = 7; prism(G, "curtain", R(w + 3, d + 2.4), .16, 6.4, T, sd * .5, 2.6, 3.2); band(R(w + 3.6, d + 3), 6.2, .8, S); cap(G, "concrete", R(w + 3.6, d + 3), 7, GRY);
      for (const [k, t] of L) { const y1 = Math.max(y + FH, H * t), P = R(w * k, d * k); prism(G, "curtain", P, y, y1, T, sd * k, 1.8, FH); if (k === L[L.length - 1][0]) { band(R(w * k + .5, d * k + .5), y1 - .2, 1.7, WHT); roof(R(w * k + .5, d * k + .5), y1 + 1.5, w * k, d * k); band(R(w * k + .62, d * k + .62), y1 + .4, .25, [...led], "glassled"); } else { band(R(w * k + .4, d * k + .4), y1 - .2, .9, WHT); cap(G, "concrete", R(w * k + .4, d * k + .4), y1 + .7, GRY); }
        for (const u of o.st ? [-1, 1] : [-1, -.33, .33, 1]) for (const v of [-1, 1]) box("paint", u * w * k / 2 * .995, v * d * k / 2, y, .42, y1 - y, .5, WHT); y = y1; }
      box("paint", 0, d / 2 + 2.6, 3.6, w * .4, .25, 3, DRK); if (o.ban != null && o.fl > 9) screen(G, at, 0, d / 2 + .42, 9.2, Math.min(9, w * .55), Math.min(4.5, w * .275), o.ban, { a: o.a }); }
  }
  // bilbord: ikki tomonlama, yo'lga qaragan. a — yo'l bo'ylab yo'nalish (dx,dz)
  function billboard(G, x, z, ux, uz, i, glows) { const a = Math.atan2(ux, -uz) , c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c - v * s, z + u * s + v * c], m = G("iron"), col = [.24, .26, .29, 0]; m.cyl(x, 0, z, .2, .16, 4.6, 8, col); G("concrete").box(x, 0, z, 1, .35, 1, a, [1, 1, 1, 0], 1);
    m.box(x, 4.4, z, 6.3, 3.3, .3, a, [.13, .14, .16, 0], 1); const n1 = at(0, .17), n2 = at(0, -.17); screen(G, (u, v) => [n1[0] + u * c - v * s, n1[1] + u * s + v * c], 0, 0, 4.55, 6, 3, i, null); const a2 = a + Math.PI, c2 = Math.cos(a2), s2 = Math.sin(a2); screen(G, (u, v) => [n2[0] + u * c2 - v * s2, n2[1] + u * s2 + v * c2], 0, 0, 4.55, 6, 3, (i + 3) % 8, null);
    for (const u of [-2, 0, 2]) { const p = at(u, .7), q = at(u, -.7); m.box(p[0], 7.8, p[1], .1, .08, 1.1, a, col, 1); m.box(q[0], 7.8, q[1], .1, .08, 1.1, a, col, 1); } }

  // yo'llar masofasi: har bir nuqta uchun eng yaqin asfalt chetigacha metr
  function dist(roads) { const g = new Map(), C = 24; for (const r of roads) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], x0 = Math.min(a[0], b[0]) - 30, x1 = Math.max(a[0], b[0]) + 30, z0 = Math.min(a[1], b[1]) - 30, z1 = Math.max(a[1], b[1]) + 30, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = [a[0], a[1], b[0], b[1], r.w / 2]; const seen = new Set();
      for (let k = 0; k <= l + 12; k += 12) { const t = Math.min(1, k / l), gx = Math.floor((a[0] + (b[0] - a[0]) * t) / C), gz = Math.floor((a[1] + (b[1] - a[1]) * t) / C); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) { const K = (gx + p) + "_" + (gz + q); if (seen.has(K)) continue; seen.add(K); (g.get(K) || g.set(K, []).get(K)).push(e); } } }
    return (x, z) => { let m = 99; for (const e of g.get(Math.floor(x / C) + "_" + Math.floor(z / C)) || []) { const dx = e[2] - e[0], dz = e[3] - e[1], t = Math.max(0, Math.min(1, ((x - e[0]) * dx + (z - e[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(e[0] + dx * t - x, e[1] + dz * t - z) - e[4]); } return m; }; }
  // bo'sh joylarga binolar: katta ko'chalar bo'ylab. blk(x,z,r) — band joymi
  function lots(roads, dR, blk, max) { const len = (r) => { let l = 0; for (let i = 0; i < r.pts.length - 1; i++) l += Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1]); return l; };
    let av = roads.filter((r) => r.w >= 8.5 && r.city); let tot = av.reduce((s, r) => s + len(r), 0); if (tot < 300) for (const r of roads.filter((r) => !av.includes(r) && r.minor).sort((a, b) => len(b) - len(a))) { av.push(r); tot += len(r); if (tot > 600) break; }
    av.sort((a, b) => b.w - a.w); const out = []; let n = 0;
    for (const r of av) for (let i = 0; i < r.pts.length - 1; i++) { const a = r.pts[i], b = r.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; for (const sd of [-1, 1]) for (let k = 8; k < l - 4;) { const sx = -uz * sd, sz = ux * sd, q = rnd(a[0] * 1.3 + a[1] * 2.1 + k * .7 + sd * 5), big = r.w >= 11, st = [0, 3, 5, 1, 0, 2, 3, 4, 5][Math.floor(q * 9)], S = rnd(q * 91 + k);
          const w = st === 5 ? 26 : st === 3 ? 26 : 18 + Math.floor(S * 3) * 2, d = st === 5 ? 15 : st === 3 ? 13 : st === 2 ? w : 17, fl = st === 5 ? 3 : big ? (st === 3 ? 7 + Math.floor(S * 5) : 8 + Math.floor(S * S * 14)) : (st === 3 ? 5 + Math.floor(S * 3) : 5 + Math.floor(S * 4)), off = r.w / 2 + r.sw + 5.5 + d / 2, x = a[0] + ux * (k + w / 2) + sx * off, z = a[1] + uz * (k + w / 2) + sz * off, an = Math.atan2(sx, -sz), c = Math.cos(an), s = Math.sin(an);
          let ok = out.length < max && Math.hypot(x, z) < 900 && !blk(x, z, Math.hypot(w, d) / 2 + 2); if (ok) for (const [p, t] of [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, 0]]) { const u = p * (w / 2 + 1.5), v = t * (d / 2 + 1.5); if (dR(x + u * c - v * s, z + u * s + v * c) < 2.5) { ok = false; break; } }
          if (ok) for (const o of out) if (Math.hypot(o.x - x, o.z - z) < (Math.hypot(o.w, o.d) + Math.hypot(w, d)) / 2 * .86) { ok = false; break; }
          if (ok) { out.push({ x, z, a: an, w, d, fl, st, sd: .05 + S * .9, ban: n++ % 8 }); k += w + 9 + q * 8; } else k += 9; } }
    return out; }
  const foot = (o) => { const c = Math.cos(o.a), s = Math.sin(o.a), k = o.st < 2 ? 1.5 : .2; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, t]) => { const u = p * (o.w / 2 + k), v = t * (o.d / 2 + k); return [o.x + u * c - v * s, o.z + u * s + v * c]; }); };
  UY.city = { init, tree, poplar, bush, tower, billboard, dist, lots, foot, prism, TINT, STONE };
})();
