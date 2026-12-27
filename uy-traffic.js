// 🚦 UY.traffic — yo'l grafi, yo'l bo'ylab yuruvchi mashinalar, taksi va PPX patrul
(function () {
  const UY = (window.UY = window.UY || {});
  const NOCAR = { footway: 1, path: 1, steps: 1, pedestrian: 1, track: 1 };
  // grafik: tugunlar (1 m aniqlikda birlashtiriladi) va qo'shnilar
  function graph(roads) {
    const N = [], idx = new Map(), adj = [];
    const node = (x, z) => { const k = Math.round(x) + "_" + Math.round(z); let i = idx.get(k); if (i == null) { i = N.length; idx.set(k, i); N.push([x, z]); adj.push([]); } return i; };
    // kesishmalar va T-chorrahalar: xaritada umumiy nuqta bo'lmasa ham yo'llarni ulaymiz
    const SG = [], LO = new Map(), RWD = { motorway: 22, trunk: 18, primary: 15, secondary: 12, tertiary: 9 };
    // qator markazi: keng ikki tomonlama yo'lda ajratuvchi bo'lakdan keyingi qator
    const lof = (t, ow) => { const w = RWD[t]; if (ow || !w) return 1.7; if (w < 12) return 2.3; const h = (w - 2.6) / 2 - .6, n = Math.max(1, Math.round(h / 3.4)); return 1.6 + h / n / 2; };
    for (const [t, pts, , ow] of roads) { if (NOCAR[t]) continue; const lo = lof(t, ow); for (let i = 0; i < pts.length - 1; i++) SG.push({ a: pts[i], b: pts[i + 1], cut: [0, 1], ow: ow || 0, lo }); }
    const cell = new Map(), CS = 40, key = (x, z) => Math.floor(x / CS) + "_" + Math.floor(z / CS);
    SG.forEach((g, i) => { const x0 = Math.min(g.a[0], g.b[0]) - 5, x1 = Math.max(g.a[0], g.b[0]) + 5, z0 = Math.min(g.a[1], g.b[1]) - 5, z1 = Math.max(g.a[1], g.b[1]) + 5;
      for (let x = Math.floor(x0 / CS); x <= Math.floor(x1 / CS); x++) for (let z = Math.floor(z0 / CS); z <= Math.floor(z1 / CS); z++) { const k = x + "_" + z; if (!cell.has(k)) cell.set(k, []); cell.get(k).push(i); } });
    const proj = (g, p) => { const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], l2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((p[0] - g.a[0]) * dx + (p[1] - g.a[1]) * dz) / l2)); return [t, Math.hypot(g.a[0] + dx * t - p[0], g.a[1] + dz * t - p[1])]; };
    const done = new Set();
    for (const list of cell.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) { const i = list[x], j = list[y], pk = i + "," + j; if (done.has(pk)) continue; done.add(pk);
      const A = SG[i], B = SG[j], r = [A.b[0] - A.a[0], A.b[1] - A.a[1]], q = [B.b[0] - B.a[0], B.b[1] - B.a[1]], den = r[0] * q[1] - r[1] * q[0];
      if (Math.abs(den) > 1e-6) { const w = [B.a[0] - A.a[0], B.a[1] - A.a[1]], t = (w[0] * q[1] - w[1] * q[0]) / den, u = (w[0] * r[1] - w[1] * r[0]) / den; if (t > 0 && t < 1 && u > 0 && u < 1) { A.cut.push(t); B.cut.push(u); continue; } }
      for (const [G1, G2] of [[A, B], [B, A]]) for (const e of [G1.a, G1.b]) { const [t, d] = proj(G2, e); if (d < 6 && t > 0 && t < 1) G2.cut.push(t); } }
    for (const g of SG) { const cs = [...new Set(g.cut)].sort((m, n) => m - n); let p = null;
      for (const t of cs) { const i = node(g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t); if (p != null && p !== i) { const L = Math.hypot(N[i][0] - N[p][0], N[i][1] - N[p][1]); if (g.ow >= 0) adj[p].push([i, L]); if (g.ow <= 0) adj[i].push([p, L]); LO.set(p + "_" + i, g.lo); LO.set(i + "_" + p, g.lo); } p = i; } }
    const lo = (a, b) => LO.get(a + "_" + b) || 1.7;
    const near = (x, z) => { let b = -1, bd = 1e18; for (let i = 0; i < N.length; i++) { if (!adj[i].length) continue; const d = (N[i][0] - x) ** 2 + (N[i][1] - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
    // Dijkstra (oddiy, tugunlar ko'p emas)
    function route(a, b) { const n = N.length, D = new Float64Array(n).fill(1e18), Pv = new Int32Array(n).fill(-1), done = new Uint8Array(n); D[a] = 0; const H = [[0, a]];
      while (H.length) { let mi = 0; for (let i = 1; i < H.length; i++) if (H[i][0] < H[mi][0]) mi = i; const [d, u] = H[mi]; H[mi] = H[H.length - 1]; H.pop(); if (done[u]) continue; done[u] = 1; if (u === b) break;
        for (const [v, L] of adj[u]) if (d + L < D[v]) { D[v] = d + L; Pv[v] = u; H.push([D[v], v]); } }
      if (D[b] >= 1e18) return null; const p = []; for (let u = b; u !== -1; u = Pv[u]) p.push(u); return { path: p.reverse(), len: D[b] }; }
    // a dan taxminan [lo, hi] metr uzoqlikdagi tasodifiy tugun
    function far(a, lo, hi) { const n = N.length, D = new Float64Array(n).fill(1e18); D[a] = 0; const H = [[0, a]], seen = new Uint8Array(n), cand = [];
      while (H.length) { let mi = 0; for (let i = 1; i < H.length; i++) if (H[i][0] < H[mi][0]) mi = i; const [d, u] = H[mi]; H[mi] = H[H.length - 1]; H.pop(); if (seen[u]) continue; seen[u] = 1; if (d > hi) break; if (d >= lo) cand.push(u);
        for (const [v, L] of adj[u]) if (d + L < D[v]) { D[v] = d + L; H.push([D[v], v]); } }
      return cand.length ? cand[Math.floor(Math.random() * cand.length)] : -1; }
    return { N, adj, near, route, far, lo };
  }
  // AI mashina: tugundan tugunga, o'ng bo'lakda
  function ai(G, car, from, to) { Object.assign(car, { from, to, path: null, pi: 0, maxV: 7 + Math.random() * 4, ai: true }); }
  function laneP(G, a, b, off) { const A = G.N[a], B = G.N[b], dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1; return [B[0] - dz / L * off, B[1] + dx / L * off]; }
  function nextNode(G, c) {
    if (c.path) { c.pi++; if (c.pi >= c.path.length) { c.path = null; return false; } c.from = c.to; c.to = c.path[c.pi]; return true; }
    const nb = G.adj[c.to].map((e) => e[0]).filter((v) => v !== c.from); const n = nb.length ? nb[Math.floor(Math.random() * nb.length)] : c.from; c.from = c.to; c.to = n; return true;
  }
  // bir qadam: yo'lni kuzatib boradi. others — boshqa mashinalar (to'qnashmaslik uchun)
  function drive(G, c, dt, others) {
    if (c.from == null || c.to == null) return;
    const [tx, tz] = laneP(G, c.from, c.to, G.lo ? G.lo(c.from, c.to) : 1.7); // o'ng bo'lak (oldinga qarab o'ngda)
    const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
    if (d < 3.2) { if (!nextNode(G, c)) { c.v *= .8; c.arrived = true; return; } }
    let want = Math.atan2(dx, dz), da = want - c.a; da = Math.atan2(Math.sin(da), Math.cos(da)); c.a += Math.max(-2.2 * dt, Math.min(2.2 * dt, da * 3 * dt * 2));
    let vmax = c.maxV * (Math.abs(da) > .6 ? .45 : 1); if (c.stopL != null) vmax = Math.min(vmax, c.stopL); // svetofor
    const s = Math.sin(c.a), co = Math.cos(c.a);
    if (c.ghost > 0) c.ghost -= dt; else for (const o of others) { if (o === c) continue; const ox = o.x - c.x, oz = o.z - c.z, f = ox * s + oz * co, side = Math.abs(ox * co - oz * s); if (f > 0 && f < 11 && side < 2.6) vmax = Math.min(vmax, Math.max(0, (f - 5) * .9)); }
    if (vmax < 1 && c.maxV > 1) { c.wait = (c.wait || 0) + dt; if (c.wait > 3) { c.ghost = 2.5; c.wait = 0; } } else c.wait = 0; // tiqilib qolsa — aylanib o'tadi
    c.v += Math.max(-10 * dt, Math.min(4 * dt, vmax - c.v)); c.x += s * c.v * dt; c.z += co * c.v * dt;
  }
  UY.traffic = { graph, ai, drive, laneP };
})();
