// 🎮 UY.game — haydash rejimi: o'yin sikli, taksi ishi, radar va PPX quvishi, kamera, kun/ob-havo, sifat
(function () {
  const UY = (window.UY = window.UY || {});
  const { car: CAR, traffic: TR, hud: HUD, audio: AU } = UY;
  let X = null; // kontekst (uy.html beradi)
  const S = { on: false, ctrl: "joy", fines: 0, fineN: 0, fineCd: 0, owCd: 0, overT: 0, lim: 0, mode: "car", fd2: 4.8, gear: "D", fara: true, stars: 0, starT: 0, style: 0, glb: undefined, cam: "out", cy: 0, cp: .3, dist: 12, fd: 60, fy: 0, fp: .6, lastDrag: 0, clock: 720, q: "orta", t: 0, shake: 0 };
  let ped = null, npcs = [], G = null, me = null, park = null, cars = [], pol = null, taxi = null, job = null, radars = [], segs2d = [], frame = 0, bubbles = [], rcool = 0, chase = null, boostCd = 0, flashT = 0, msgT = 0;
  const fmt = (n) => Math.round(n || 0).toLocaleString("ru-RU");
  const Q = { past: { dpr: 1, sh: false, n: 3, snow: 700, post: false }, orta: { dpr: 1.5, sh: true, n: 6, snow: 2400, post: true } };
  try { S.q = localStorage.getItem("uy_q") || (Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 900 ? "past" : "orta"); } catch (e) {}

  function setLayer(name, kind, inside) { const g = CAR.build(kind); X.E.setLayer(name, kind === "player" && S.glb && S.glb.body ? S.glb.body : g.body); if (inside) X.E.setLayer(name + "_in", g.inside); }
  async function loadGlb() { if (S.glb !== undefined) return; S.glb = null; let flip = false; try { flip = localStorage.getItem("uy_flip") === "1"; } catch (e) {}
    let r = await UY.glb.load("/models/car.glb?v=1", { flip, tex: "car_", E: X.E }); if (!r) r = await UY.glb.load("/models/cobalt.glb?v=1", { flip }); if (!r) return; if (r.err) { X.toast("🚗 Model: " + r.err); return; } S.glb = r;
    if (S.on && me && me.kind === "player") setLayer(me.layer, "player", true); X.toast(`🚗 3D model ulandi (${fmt(r.tris)} uchburchak)`); }
  function applyQ() { const q = Q[S.q] || Q.orta; const E = X.E; E.maxDpr = q.dpr; E.shadows = q.sh; E.post = q.post; E.nnDraw = q.snow; E.resize(); HUD.set("hQ", S.q === "past" ? "Past" : "O'rta"); }
  function tod(t) { const E = X.E; E.tod = t; E.night = t ? 1 : 0; E.dirty = true; }
  function phase() { const h = S.clock / 60; return h >= 7 && h < 17.5 ? 0 : h >= 17.5 && h < 20 ? 1 : 2; }

  function start(ctx) {
    X = ctx; const E = X.E;
    HUD.mount({ act });
    if (!G) { G = TR.graph(X.roads()); segs2d = []; let ki = 0; const MAJ = { motorway: 1, trunk: 1, primary: 1, secondary: 1, tertiary: 1 };
      for (const [t, pts, nm, ow, mx] of X.roads()) { if (t === "footway" || t === "path" || t === "steps") continue; ki++; const name = nm || (MAJ[t] ? "Katta yo'l" : `${(ki * 7) % 29 + 1}-ko'cha`);
        const lim = mx || ({ motorway: 90, trunk: 70, primary: 70, secondary: 60, tertiary: 60 }[t] || 40);
        for (let i = 0; i < pts.length - 1; i++) segs2d.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (X.RW[t] || 5) * .9, MAJ[t] ? 1 : 0, name, ow || 0, lim]); } }
    if (!G.N.length) { X.toast("Bu hududda yo'l topilmadi"); return false; }
    S.on = true; AU.init(); applyQ(); try { S.ctrl = localStorage.getItem("uy_ctrl") || "joy"; } catch (_) {} HUD.btn(S.ctrl === "btn"); S.fines = 0; S.fineN = 0; HUD.set("hFine", "", false);
    if (!S.style) { S.style = 1; E.weather = "rain"; S.clock = 1110; } else S.clock = [720, 1110, 1320][E.tod || 0]; tod(phase()); E.snowOn = 1; AU.weather(E.weather === "rain");
    let [sx, sz] = X.homeXZ() || [E.cam.tx, E.cam.tz]; const n0 = G.near(sx, sz), nb = G.adj[n0][0]; const A = G.N[n0], B = G.N[nb ? nb[0] : n0];
    S.mode = "car"; ped = null; UY.ped.load(E); me = CAR.mk("player", A[0], A[1], Math.atan2(B[0] - A[0], B[1] - A[1]) || 0); me.layer = "car"; setLayer("car", "player", true); X.E.hidden.car_in = true; loadGlb();
    S.cy = 0; S.cp = .3; S.dist = 12; S.camA = me.a; S.cam = "out"; S.gear = "D"; HUD.setGear("D"); S.stars = 0; E.cam.ty = 1.3; E.cam.fov0 = E.cam.fov0 || E.cam.fov;
    spawnTraffic(); spawnNPC(); placeRadars(); job = null; taxi = null; park = null; chase = null;
    HUD.show(true); HUD.foot(false); HUD.set("hJob", "", false); HUD.set("hWarn", "", false); HUD.set("hCtx", "", false); bal(); stars();
    X.toast("🕹 Joystik — rul, GAZ / TORMOZ — pedallar. ⚙️ — ishlar va sozlamalar"); return true;
  }
  function stop() {
    if (!S.on) return; S.on = false; const E = X.E; AU.stop();
    for (const l of ["car", "car_in", "park", "taxi", "radar", ...cars.map((c) => c.layer)]) { E.setLayer(l, {}); delete E.xf[l]; delete E.hidden[l]; }
    cars = []; pol = null; taxi = null; UY.ped.hide(true); ped = null; npcs = []; S.mode = "car"; E.dynG = []; E.dynL = []; E.cam.ty = 0; if (E.cam.fov0) E.cam.fov = E.cam.fov0; HUD.sheet(null); HUD.show(false); bubbles.forEach((b) => b.el.remove()); bubbles = [];
    if (job) X.api("uy_job", { act: "cancel" }); job = null; X.onExit && X.onExit(me);
  }
  function bal() { HUD.set("hBal", "🪙 " + fmt(X.bal())); }

  // --- yo'l harakati ---
  function spawnAt(c, lo, hi) { const n = G.far(G.near(me.x, me.z), lo, hi); const from = n >= 0 ? n : Math.floor(Math.random() * G.N.length); const nb = G.adj[from]; if (!nb.length) return false; const to = nb[Math.floor(Math.random() * nb.length)][0];
    c.x = G.N[from][0]; c.z = G.N[from][1]; c.a = Math.atan2(G.N[to][0] - c.x, G.N[to][1] - c.z); c.v = 0; TR.ai(G, c, from, to); return true; }
  function spawnTraffic() {
    const n = (Q[S.q] || Q.orta).n, kinds = ["c1", "c2", "taxi", "c3", "c4", "c5", "c2"]; cars.forEach((c) => X.E.setLayer(c.layer, {})); cars = [];
    for (let i = 0; i < n; i++) { const c = CAR.mk(kinds[i % kinds.length], 0, 0); c.layer = "t" + i; spawnAt(c, 40, 260); setLayer(c.layer, c.kind); cars.push(c); }
    pol = CAR.mk("police", 0, 0); pol.layer = "tp"; pol.police = true; spawnAt(pol, 120, 300); setLayer("tp", "police"); cars.push(pol);
  }
  const SALOM = ["Va alaykum assalom! 🙂", "Yaxshimisiz, aka?", "Salom! Qalaysiz?", "Assalomu alaykum!", "Xush kelibsiz! 👋", "Ishlar yaxshimi?"];
  // 🚶 ko'chadagi odamlar: yo'lak bo'ylab yuradi, mashinadan qochadi, salomga javob beradi
  function spawnNPC() { npcs = []; const n = S.q === "past" ? 5 : 10; for (let i = 0; i < n; i++) { const p = UY.ped.mk(0, 0, 0); if (npcSpawn(p, 15, 140)) npcs.push(p); } }
  function npcSpawn(p, lo, hi) { const P = ped || me, n0 = G.far(G.near(P.x, P.z), lo, hi); if (n0 < 0 || !G.adj[n0].length) return false; const nb = G.adj[n0][Math.floor(Math.random() * G.adj[n0].length)][0];
    const [x, z] = TR.laneP(G, nb, n0, 4.4); if (!p.tint) { const C = [[.5, .12, .1], [.12, .3, .16], [.42, .3, .18], [.5, .5, .52], [.1, .2, .45], [.45, .38, .1], [.32, .1, .35]], T2 = [[.1, .14, .28], [.18, .16, .14], [.08, .08, .09], [.3, .26, .2]]; p.tint = [...C[Math.floor(Math.random() * C.length)], 1]; p.tint2 = [...T2[Math.floor(Math.random() * T2.length)], 1]; }
    Object.assign(p, { x, z, from: n0, to: nb, v: 0, flee: 0, talk: 0, sp: 1.1 + Math.random() * .5 }); return true; }
  function npcStep(dt) {
    const P = ped || me;
    for (const p of npcs) {
      if (Math.hypot(p.x - P.x, p.z - P.z) > 170) { npcSpawn(p, 60, 150); continue; }
      let tx, tz, want = p.sp;
      // mashina yaqinlashsa — chetga qochadi
      const dc = Math.hypot(p.x - me.x, p.z - me.z), fwd = (p.x - me.x) * Math.sin(me.h || me.a) + (p.z - me.z) * Math.cos(me.h || me.a);
      if (S.mode === "car" && Math.abs(me.v) > 3 && dc < 10 && fwd > -2) { p.flee = 1.4; const side = (p.x - me.x) * Math.cos(me.a) - (p.z - me.z) * Math.sin(me.a) >= 0 ? 1 : -1; p.fx = Math.cos(me.a) * side; p.fz = -Math.sin(me.a) * side; if (!p.yell) { p.yell = 1; bub("😱", p); } }
      if (p.flee > 0) { p.flee -= dt; tx = p.x + p.fx * 5; tz = p.z + p.fz * 5; want = 4.8; if (p.flee <= 0) p.yell = 0; }
      else if (p.talk > 0) { p.talk -= dt; tx = P.x; tz = P.z; want = 0; }
      else { [tx, tz] = TR.laneP(G, p.from, p.to, 4.4); if (Math.hypot(tx - p.x, tz - p.z) < 1.5) { const nb = G.adj[p.to].map((e) => e[0]).filter((v) => v !== p.from); const n = nb.length ? nb[Math.floor(Math.random() * nb.length)] : p.from; p.from = p.to; p.to = n; } }
      const ta = Math.atan2(tx - p.x, tz - p.z); let d = Math.atan2(Math.sin(ta - p.a), Math.cos(ta - p.a)); p.a += d * Math.min(1, 8 * dt);
      p.v += Math.max(-8 * dt, Math.min(6 * dt, want - p.v)); p.run = p.v > 3;
      const nx = p.x + Math.sin(p.a) * p.v * dt, nz = p.z + Math.cos(p.a) * p.v * dt; if (!X.hit(nx, nz) && !carHit(me, nx, nz)) { p.x = nx; p.z = nz; }
      p.ph += dt * (p.v * 2.6 + (p.v > .1 ? 1 : 0)); if (p.wave > 0) p.wave -= dt;
    }
  }
  function placeRadars() {
    radars = []; const geos = {}, Gm = (m) => geos[m] || (geos[m] = new U3.Geo()); const n0 = G.near(me.x, me.z);
    for (let k = 0; k < 40 && radars.length < 6; k++) { const n = G.far(n0, 80, 700); if (n < 0) break; const [x, z] = G.N[n]; if (radars.some((r) => Math.hypot(r.x - x, r.z - z) < 170)) continue;
      const nb = G.adj[n][0]; if (!nb) continue; const B = G.N[nb[0]], dx = B[0] - x, dz = B[1] - z, L = Math.hypot(dx, dz) || 1, px = x - dz / L * 5.5, pz = z + dx / L * 5.5;
      radars.push({ x, z, px, pz }); Gm("iron").cyl(px, 0, pz, .09, .07, 4.2, 6, [.2, .21, .23, 0]); Gm("iron").box(px, 4.1, pz, .5, .42, .62, Math.atan2(dx, dz), [.9, .9, .92, 0], 1); Gm("glass").box(px, 4.2, pz, .2, .14, .66, Math.atan2(dx, dz), [1, .15, .1, 1], 1); }
    X.E.setLayer("radar", geos);
  }

  // --- tugmalar ---
  function act(a, v) {
    const E = X.E;
    if (a === "touch") return AU.init();
    if (a === "exit") return stop();
    if (a === "out") { if (S.mode !== "car") return; if (Math.abs(me.v) > 2) return X.toast("🛑 Avval to'xtang"); const p = CAR.w(me, 1.45, 0, .2); ped = UY.ped.mk(p[0], p[2], me.a); S.mode = "foot"; me.v = 0; S.cam = "out"; S.cy = 0; S.cp = .22; S.camA = me.a; HUD.foot(true); HUD.set("hCam", "🎥"); X.hap("medium"); return; }
    if (a === "jump") { if (S.mode === "foot" && ped.y === 0) { ped.vy = 4.4; X.hap(); } return; }
    if (a === "hello") { if (S.mode === "foot") { ped.wave = 1.6; bub("👋"); X.hap(); let b = null, bd = 8; for (const n of npcs) { const d = Math.hypot(n.x - ped.x, n.z - ped.z); if (d < bd) { bd = d; b = n; } } if (b) { b.talk = 2.2; b.wave = 1.6; setTimeout(() => bub(SALOM[Math.floor(Math.random() * SALOM.length)], b), 450); } } else AU.horn(); return; }
    if (a === "gear") { S.gear = v; X.hap(); return; }
    if (a === "light") { S.fara = !S.fara; const b = HUD.el("hSet").closest(".hud").querySelector('[data-a="light"]'); b.classList.toggle("off", !S.fara); X.hap(); return; }
    if (a === "cam") { const L = ["out", "side", "in", "free"], i = (L.indexOf(S.cam) + 1) % L.length; S.cam = L[i]; if (S.cam === "free") { S.fd = 40; S.fy = E.cam.yaw; S.fp = .7; } HUD.set("hCam", ["🎥", "↔️", "🪑", "🕊"][i]); return X.toast({ out: "🎥 Tashqi kamera", side: "↔️ Yon kamera", in: "🪑 Salon ko'rinishi", free: "🕊 Erkin kamera — barmoq bilan aylantiring" }[S.cam]); }
    if (a === "set") return settings();
    if (a === "ctx") return ctx();
    if (a === "find") return find();
  }
  function settings() {
    const E = X.E, inTaxi = taxi && taxi.mine;
    HUD.sheet(`<h3>⚙️ Sozlamalar va ishlar</h3>
<div class="it"><div style="font-size:28px">🚕</div><div><b>Taksi haydovchisi</b><small>Yo'lovchini manzilga yetkazing: 400–4 000 🪙, kuniga 15 ta</small></div><button data-s="taxi">${inTaxi ? "Buyurtma" : "Chaqirish"}</button></div>
${inTaxi ? `<div class="it"><div style="font-size:28px">🚗</div><div><b>O'z mashinamga qaytish</b><small>Taksini qoldirib, mashinangizga o'tasiz</small></div><button data-s="back">O'tish</button></div>` : ""}
<div class="it"><div style="font-size:28px">📸</div><div><b>Radarlar</b><small>Chegara 60 km/soat. Oshirsangiz ⭐ qo'shiladi va militsiya quvadi</small></div></div>
<div class="g2"><button data-s="tod">${["☀️ Kunduz", "🌆 Kechqurun", "🌙 Tun"][E.tod || 0]}</button><button data-s="wx">${E.weather === "rain" ? "🌧 Yomg'ir" : "❄️ Qor"}</button>
<button data-s="q">⚙️ Sifat: ${S.q === "past" ? "Past" : "O'rta"}</button><button data-s="snd">${AU.on ? "🔊 Tovush" : "🔇 Tovush"}</button>
<button data-s="ctrl">🎮 ${S.ctrl === "btn" ? "Tugmalar" : "Joystik"}</button><button data-s="flip">🔄 Modelni burish</button><button data-s="exit" class="ex">🚪 O'yindan chiqish</button></div><button class="cl">Yopish</button>`).onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; const k = b.dataset.s; if (!k) return HUD.sheet(null);
      if (k === "taxi") { HUD.sheet(null); return taxiBtn(); } if (k === "back") { HUD.sheet(null); return backToMine(); } if (k === "exit") { HUD.sheet(null); return stop(); }
      if (k === "tod") { const t = ((E.tod || 0) + 1) % 3; S.clock = [720, 1110, 1320][t]; tod(t); }
      if (k === "wx") { E.weather = E.weather === "rain" ? "snow" : "rain"; AU.weather(E.weather === "rain"); E.dirty = true; }
      if (k === "q") { S.q = S.q === "past" ? "orta" : "past"; try { localStorage.setItem("uy_q", S.q); } catch (_) {} applyQ(); spawnTraffic(); }
      if (k === "snd") AU.toggle();
      if (k === "ctrl") { S.ctrl = S.ctrl === "btn" ? "joy" : "btn"; try { localStorage.setItem("uy_ctrl", S.ctrl); } catch (_) {} HUD.btn(S.ctrl === "btn"); }
      if (k === "flip") { let f = false; try { f = localStorage.getItem("uy_flip") !== "1"; localStorage.setItem("uy_flip", f ? "1" : "0"); } catch (_) {} if (S.glb) { S.glb = undefined; loadGlb(); } else X.toast("🔄 Model fayli yuklanganda qo'llanadi"); }
      settings(); };
  }
  function street() { let b = null, bd = 1e9; for (const g of segs2d) { if (Math.min(g[0], g[2]) > me.x + 40 || Math.max(g[0], g[2]) < me.x - 40 || Math.min(g[1], g[3]) > me.z + 40 || Math.max(g[1], g[3]) < me.z - 40) continue;
      const dx = g[2] - g[0], dz = g[3] - g[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((me.x - g[0]) * dx + (me.z - g[1]) * dz) / l2)), d = Math.hypot(g[0] + dx * t - me.x, g[1] + dz * t - me.z); if (d < bd) { bd = d; b = g; } }
    HUD.set("hSt", "📍 " + (b && bd < 30 ? esc(b[6]) : "Mahalla ichi") + (b && bd < 30 && b[7] ? " · ⛔ bir tomonlama" : ""));
    const on = b && bd < 12 && S.mode === "car", L = HUD.el("hLim"); if (L) { L.style.display = on ? "" : "none"; if (on) L.textContent = b[8]; }
    if (!on) { S.overT = 0; return; } const now = S.t * 1000, kmh = Math.abs(me.v) * 3.6;
    // tezlik chegarasi: 10 km/soatdan ko'p oshsa 2 soniyadan keyin jarima
    if (kmh > b[8] + 10) { if (!S.overT) S.overT = now; L.classList.add("over"); if (now - S.overT > 2000 && now > S.fineCd) { S.fineCd = now + 9000; fine(`🚦 Tezlik oshirildi: ${Math.round(kmh)} km/soat (chegara ${b[8]})`, 250000 + Math.round((kmh - b[8]) / 10) * 70000); } }
    else { S.overT = 0; L.classList.remove("over"); }
    // bir tomonlama yo'lda qarama-qarshi yurish
    if (b[7] && Math.abs(me.v) > 2) { const dx = (b[2] - b[0]) * b[7], dz = (b[3] - b[1]) * b[7], l = Math.hypot(dx, dz) || 1, sg = Math.sign(me.v), dot = (Math.sin(me.h || me.a) * dx + Math.cos(me.h || me.a) * dz) / l * sg;
      if (dot < -.35) { HUD.set("hWarn", "⛔ Bir tomonlama yo'l<br><small>Qarama-qarshi ketyapsiz</small>", true); msgT = 2; if (now > S.owCd) { S.owCd = now + 12000; fine("⛔ Bir tomonlama yo'lda qarama-qarshi harakat", 410000); } } } }
  // virtual jarima: faqat o'yin ichidagi hisob, tangalar yechilmaydi
  function fine(why, sum) { S.fines += sum; S.fineN++; HUD.set("hFine", `🧾 −${fmt(S.fines)} so'm · ${S.fineN}`, true); HUD.set("hWarn", why, true); msgT = 3.5; AU.radar(); X.hap("heavy"); }
  function stars() { HUD.set("hStars", "★".repeat(S.stars) + `<i>${"★".repeat(5 - S.stars)}</i>`); }
  function bub(t, o) { const el = HUD.bubble(t, -99, -99); bubbles.push({ el, t: 2.2, o }); }
  function find() {
    const tg = job ? job.dest : taxi && !taxi.mine ? [taxi.x, taxi.z] : X.homeXZ(); if (!tg) return X.toast("🔎 Hozircha qidiradigan narsa yo'q");
    const d = Math.hypot(tg[0] - me.x, tg[1] - me.z), ang = Math.atan2(tg[0] - me.x, tg[1] - me.z) - me.a, aa = Math.atan2(Math.sin(ang), Math.cos(ang));
    const dir = Math.abs(aa) < .4 ? "⬆️ to'g'rida" : Math.abs(aa) > 2.6 ? "⬇️ orqada" : aa > 0 ? "⬅️ chapda" : "➡️ o'ngda";
    X.toast(`🔎 ${job ? "Manzil" : taxi && !taxi.mine ? "Taksi" : "Uyingiz"}: ${Math.round(d)} m, ${dir}`); flashT = 1.2;
  }

  function taxiBtn() {
    if (taxi && taxi.mine) { if (job) return X.toast("👤 Avval yo'lovchini manzilga yetkazing"); return newOrder(); }
    if (taxi) return X.toast("🚕 Taksi yo'lda, kuting…");
    const n0 = G.near(me.x, me.z), sn = G.far(n0, 140, 280); if (sn < 0) return X.toast("Yaqinda taksi yo'q 🙁");
    const r = G.route(sn, n0); if (!r || r.path.length < 2) return X.toast("Yaqinda taksi yo'q 🙁");
    taxi = CAR.mk("taxi", G.N[sn][0], G.N[sn][1]); taxi.layer = "taxi"; Object.assign(taxi, { from: r.path[0], to: r.path[1], path: r.path, pi: 1, maxV: 12, ai: true }); taxi.a = Math.atan2(G.N[r.path[1]][0] - taxi.x, G.N[r.path[1]][1] - taxi.z);
    setLayer("taxi", "taxi", true); X.E.hidden.taxi_in = true; X.hap("medium"); X.toast(`🚕 Taksi chaqirildi — ${Math.max(1, Math.round(r.len / 12 / 60 * 10) / 10)} daqiqada keladi`);
  }
  function ctx() {
    if (S.mode === "foot") { if (Math.hypot(me.x - ped.x, me.z - ped.z) < 3.4) { S.mode = "car"; ped = null; HUD.foot(false); S.camA = me.a; X.hap("medium"); } return; }
    if (taxi && !taxi.mine && Math.hypot(taxi.x - me.x, taxi.z - me.z) < 20) {
      // o'z mashinasi to'xtab qoladi, o'yinchi taksiga o'tiradi
      park = { ...me, v: 0, vy: 0, y: 0, layer: "park" }; setLayer("park", "player"); X.E.xf.park = CAR.xf(park); X.E.setLayer("car", {}); X.E.setLayer("car_in", {});
      me = taxi; me.mine = true; me.ai = false; me.path = null; me.v = 0; me.h = me.a; me.layer = "taxi"; taxi = me; X.E.hidden.taxi_in = S.cam !== "in"; X.E.hidden.taxi = S.cam === "in";
      HUD.set("hCtx", "", false); X.hap("heavy"); bub("🙋"); newOrder();
    }
  }
  async function newOrder() {
    const n0 = G.near(me.x, me.z), dn = G.far(n0, 300, 850); if (dn < 0) return X.toast("Manzil topilmadi");
    const r = G.route(n0, dn), dist = r ? r.len : 500, dest = G.N[dn]; let name = "Belgilangan manzil";
    for (const p of X.pois()) if (Math.hypot(p.x - dest[0], p.z - dest[1]) < 120) { name = p.name; break; }
    const res = await X.api("uy_job", { act: "start", kind: "taxi", dist });
    if (res.msg) { X.toast(res.msg); return; }
    job = { dest, name, dist, t: 0, route: r ? r.path.map((i) => G.N[i]) : null, pay: Math.min(4000, 400 + Math.round(Math.max(100, Math.min(1500, dist)) * 3)) };
    HUD.set("hJob", `👤 Yo'lovchi: «${esc(name)}ga olib boring» · ${Math.round(dist)} m · ~${fmt(job.pay)} 🪙`, true); X.toast("📍 Manzil minimapda sariq nuqta"); AU.coin();
  }
  async function arrive() {
    const j = job; job = null; HUD.set("hJob", "⏳ Hisoblanmoqda…", true); me.v = 0; const r = await X.api("uy_job", { act: "done" });
    if (r.msg) { HUD.set("hJob", "", false); return X.toast(r.msg); }
    X.setMe(r.me); bal(); AU.coin(); X.hap("heavy"); bub("💰"); HUD.set("hJob", `✅ Yo'lovchi tushdi: +${fmt(r.reward)} 🪙 · bugun yana ${r.left} ta`, true); setTimeout(() => !job && HUD.set("hJob", "", false), 4500); X.confetti && X.confetti();
  }
  function backToMine() {
    if (!park) return; if (job) { X.api("uy_job", { act: "cancel" }); job = null; HUD.set("hJob", "", false); }
    X.E.setLayer("taxi", {}); X.E.setLayer("taxi_in", {}); X.E.setLayer("park", {}); taxi = null;
    me = CAR.mk("player", park.x, park.z, park.a); me.layer = "car"; setLayer("car", "player", true); X.E.hidden.car_in = S.cam !== "in"; X.E.hidden.car = S.cam === "in"; park = null;
  }

  // --- har kadr ---
  function carHit(c, x, z) { if (!c) return false; const dx = x - c.x, dz = z - c.z, co = Math.cos(c.a), si = Math.sin(c.a); return Math.abs(dx * co - dz * si) < 1.15 && Math.abs(dx * si + dz * co) < 2.45; }
  function hitAll(x, z) { if (X.hit(x, z)) return true; if (park && Math.hypot(park.x - x, park.z - z) < 2.3) return true; return false; }
  function step(dt) {
    if (!S.on) return; const E = X.E, j = HUD.joy, wet = E.weather === "rain"; frame++; S.t += dt; boostCd = Math.max(0, boostCd - dt);
    // soat: 4 soniya = 1 o'yin daqiqasi
    S.clock = (S.clock + dt * .25) % 1440; const ph = phase(); if (ph !== (E.tod || 0)) tod(ph);
    if (frame % 15 === 0) { HUD.set("hClk", `🕘 ${String(Math.floor(S.clock / 60)).padStart(2, "0")}:${String(Math.floor(S.clock % 60)).padStart(2, "0")}`); street(); }
    const hd = HUD.held, jy = j.y; let gear = S.gear, gas = Math.max(hd.gas || 0, jy > .15 ? jy : 0), brk = Math.max(hd.brk || 0, jy < -.15 && gear !== "R" ? -jy : 0);
    if (gear === "D" && jy < -.15 && me.v < .5 && !hd.brk) { gear = "R"; gas = -jy; brk = 0; } if (gear === "R" && jy < -.15) gas = Math.max(gas, -jy);
    const inp = { gas, brk, gear, drift: !!hd.drift, nitro: !!hd.nitro, steer: (S.ctrl === "btn" ? (hd.left ? 1 : 0) - (hd.right ? 1 : 0) : -j.x) * (1 - Math.min(.4, Math.abs(me.v) / 70)) };
    if (frame % 6 === 0) { const nb = HUD.el("hNit"); if (nb) nb.style.width = Math.round((me.nitro == null ? 1 : me.nitro) * 100) + "%"; }
    if (S.mode === "foot") { me.v = 0; UY.ped.step(ped, j, S.camA + Math.PI + S.cy, !!hd.run, dt, (x, z) => X.hit(x, z) || carHit(me, x, z) || cars.some((c) => carHit(c, x, z)) || (taxi && !taxi.mine && carHit(taxi, x, z)) || (park && carHit(park, x, z))); }
    else { const k = CAR.step(me, inp, dt, hitAll, wet); if (k > 4) { S.shake = .35; AU.hit(k); X.hap("heavy"); } }
    // yo'l harakati
    const all = [...cars, me]; if (taxi && !taxi.mine) all.push(taxi); if (ped) all.push({ x: ped.x, z: ped.z, v: 0 }); for (const n of npcs) all.push({ x: n.x, z: n.z, v: 0 });
    for (const c of cars) { if (c === pol && chase) continue; TR.drive(G, c, dt, all); if (Math.hypot(c.x - me.x, c.z - me.z) > 420) spawnAt(c, 140, 300); }
    if (taxi && !taxi.mine) { if (!taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) > 11) TR.drive(G, taxi, dt, all); else { taxi.v = 0; taxi.arrived = true; } }
    // to'qnashuv: o'yinchi vs mashinalar
    for (const c of all) { if (c === me) continue; const d = Math.hypot(c.x - me.x, c.z - me.z); if (d < 3) { const kk = Math.abs(me.v - c.v * 0); if (kk > 3) { S.shake = .4; AU.hit(kk); X.hap("heavy"); } const nx = (me.x - c.x) / (d || 1), nz = (me.z - c.z) / (d || 1); me.x += nx * (3 - d) * .6; me.z += nz * (3 - d) * .6; me.v *= -.3; c.v = 0; } }
    npcStep(dt); { const P = ped || me; UY.ped.draw([...(ped ? [ped] : []), ...npcs.filter((n) => Math.abs(n.x - P.x) < 130 && Math.abs(n.z - P.z) < 130)]); }
    radarCheck(dt); chaseStep(dt);
    // qatlamlar
    E.xf[me.layer] = CAR.xf(me); E.xf[me.layer + "_in"] = E.xf[me.layer]; for (const c of cars) E.xf[c.layer] = CAR.xf(c); if (taxi && !taxi.mine) E.xf.taxi = CAR.xf(taxi);
    const inside = S.cam === "in"; E.hidden[me.layer] = inside; E.hidden[me.layer + "_in"] = !inside;
    lightsFx(); camera(dt); AU.engine(me.v, S.mode === "car");
    // kontekst tugmasi
    const near = taxi && !taxi.mine && taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) < 20 && Math.abs(me.v) < 3;
    if (S.mode === "foot") HUD.set("hCtx", "🚗 Mashinaga o'tirish", Math.hypot(me.x - ped.x, me.z - ped.z) < 3.4); else HUD.set("hCtx", "🚕 Taksiga o'tirish", near);
    if (job && Math.hypot(job.dest[0] - me.x, job.dest[1] - me.z) < 15 && Math.abs(me.v) < 3.5) arrive();
    { const kmh = Math.abs(me.v) * 3.6; HUD.set("hSpd", String(Math.round(kmh))); if (frame % 3 === 0) { const G5 = [0, 18, 34, 52, 74, 999]; let g = 1; while (g < 5 && kmh >= G5[g]) g++; const gl = me.v < -.3 ? "R" : S.gear === "P" || S.gear === "N" ? S.gear : "A" + g, rp = me.v < -.3 || g === 0 ? .3 : (kmh - G5[g - 1]) / (G5[g] === 999 ? 60 : G5[g] - G5[g - 1]);
      HUD.set("hGear", gl); const r = HUD.el("hRpm"); if (r) r.style.width = Math.round(Math.max(.12, Math.min(1, .15 + rp * .85)) * 100) + "%"; } }
    if (frame % 4 === 0) { const marks = []; for (const r of radars) marks.push({ x: r.x, z: r.z, c: "#dc2626", r: 7 }); for (const c of cars) marks.push({ x: c.x, z: c.z, c: c === pol ? (chase && frame % 8 < 4 ? "#ff1744" : "#2962ff") : "#cfd8dc", r: 5 });
      if (taxi && !taxi.mine) marks.push({ x: taxi.x, z: taxi.z, c: "#ffd54a", r: 10 }); if (park) marks.push({ x: park.x, z: park.z, c: "#4fc3ff", r: 8 }); const h = X.homeXZ(); if (h) marks.push({ x: h[0], z: h[1], c: "#7dffb0", r: 9 });
      if (job) marks.push({ x: job.dest[0], z: job.dest[1], c: flashT > 0 && frame % 8 < 4 ? "#fff" : "#ffc107", r: 14 }); { const P = ped || me; HUD.mini(P.x, P.z, P.a, segs2d, marks, job && job.route); } }
    if (!chase && S.stars > 0) { S.starT += dt; if (S.starT > 20) { S.starT = 0; S.stars--; stars(); } }
    flashT = Math.max(0, flashT - dt);
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; const P = b.o || ped || me, q = E.project(b.o || ped ? [P.x, 2.2 + (P.y || 0) + (2.2 - b.t) * .3, P.z] : CAR.w(me, 0, 2.4 + (2.2 - b.t) * .5, 0)); if (q) { b.el.style.left = q[0] + "px"; b.el.style.top = q[1] + "px"; } b.el.style.opacity = Math.min(1, b.t * 2); if (b.t <= 0) { b.el.remove(); bubbles.splice(i, 1); } }
    E.dirty = true;
  }
  function radarCheck(dt) {
    rcool = Math.max(0, rcool - dt); const kmh = Math.abs(me.v) * 3.6;
    for (const r of radars) { if (Math.hypot(r.x - me.x, r.z - me.z) < 16 && kmh > 60 && rcool === 0) { rcool = 6; r.flash = .25; AU.radar(); X.hap("heavy");
      HUD.set("hWarn", `📸 RADAR: ${Math.round(kmh)} km/soat · chegara 60`, true); msgT = 3; S.stars = Math.min(5, S.stars + 1); S.starT = 0; stars(); if (!chase) { chase = { t: 0, near: 0, far: 0 }; pol.v = Math.max(pol.v, 8); AU.siren(true); X.toast("🚨 Militsiya quvyapti!"); } } r.flash = Math.max(0, (r.flash || 0) - dt); }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0 && !chase) HUD.set("hWarn", "", false); }
  }
  function chaseStep(dt) {
    if (!chase) return; chase.t += dt; const d = Math.hypot(pol.x - me.x, pol.z - me.z);
    // to'g'ri o'yinchi tomon, binolarni chetlab
    let want = Math.atan2(me.x - pol.x, me.z - pol.z), da = Math.atan2(Math.sin(want - pol.a), Math.cos(want - pol.a));
    const s = Math.sin(pol.a), co = Math.cos(pol.a); if (X.hit(pol.x + s * 4, pol.z + co * 4)) da += 1.2;
    pol.a += Math.max(-2.4 * dt, Math.min(2.4 * dt, da * 4 * dt)); const vmax = d < 8 ? Math.max(0, d - 4) * 2 : 20 + S.stars * 1.6; pol.v += Math.max(-14 * dt, Math.min(7 * dt, vmax - pol.v));
    const nx = pol.x + Math.sin(pol.a) * pol.v * dt, nz = pol.z + Math.cos(pol.a) * pol.v * dt; if (!X.hit(nx, nz)) { pol.x = nx; pol.z = nz; } else pol.v *= .3;
    HUD.set("hWarn", `🚨 MILITSIYA QUVYAPTI! · ${Math.round(d)} m`, true);
    if (d < 6.5 && Math.abs(me.v) < 4) chase.near += dt; if (d > 150) chase.far += dt; else chase.far = 0;
    if (chase.near > 1.2) { endChase(); S.stars = 0; stars(); me.v = 0; X.hap("heavy"); X.toast("🚓 PPX to'xtatdi: «Tezlikni oshirmang!» Ogohlantirish berildi"); if (job) { X.api("uy_job", { act: "cancel" }); job = null; HUD.set("hJob", "❌ Buyurtma bekor bo'ldi", true); setTimeout(() => !job && HUD.set("hJob", "", false), 3000); } }
    else if (chase.far > 5 || chase.t > 45) { endChase(); X.toast("😅 PPX'dan qochib qutuldingiz"); }
  }
  function endChase() { chase = null; AU.siren(false); HUD.set("hWarn", "", false); const n = G.near(pol.x, pol.z), nb = G.adj[n][0]; if (nb) TR.ai(G, pol, n, nb[0]); }
  function lightsFx() {
    const E = X.E, dark = (E.tod || 0) > 0 || E.weather === "rain", G2 = [], L = [], fa = S.fara;
    const head = (c, big) => { if (!dark) return; for (const sx of [-.62, .62]) G2.push({ p: CAR.w(c, sx, .62, 2.25), c: [1, .95, .8], s: big ? 1.6 : 1.1 }); for (const sx of [-.66, .66]) G2.push({ p: CAR.w(c, sx, .66, -2.25), c: [1, .1, .05], s: .7 }); };
    if (fa) head(me, true); else if (dark) for (const sx of [-.66, .66]) G2.push({ p: CAR.w(me, sx, .66, -2.25), c: [1, .1, .05], s: .7 });
    if (me.nos) for (const sx of [-.4, .4]) G2.push({ p: CAR.w(me, sx, .35, -2.5), c: [.3, .6, 1.6], s: 1.4 + Math.random() * .6 });
    if (me.slip > 9 && E.weather !== "rain") for (const sx of [-.8, .8]) G2.push({ p: CAR.w(me, sx, .3, -1.4), c: [.5, .5, .55], s: 2.5 }); for (const c of cars) if (Math.hypot(c.x - me.x, c.z - me.z) < 160) head(c); if (taxi && !taxi.mine) head(taxi); if (park) head(park);
    if (dark && fa) { const s = Math.sin(me.a), co = Math.cos(me.a); L.push({ p: [me.x + s * 7, 1, me.z + co * 7], c: [1.7, 1.55, 1.2] }, { p: [me.x + s * 15, 1.2, me.z + co * 15], c: [1.1, 1, .8] }); }
    // PPX mayoqlari: quvishda qizil/ko'k miltillaydi
    if (chase) { const ph = Math.floor(S.t * 7) % 2; G2.push({ p: CAR.w(pol, -.36, 1.8, -.25), c: ph ? [1, .1, .1] : [.15, .05, .05], s: 3.2 }, { p: CAR.w(pol, .36, 1.8, -.25), c: ph ? [.05, .05, .2] : [.2, .4, 1], s: 3.2 }); L.push({ p: CAR.w(pol, 0, 2.2, 0), c: ph ? [2.4, .2, .2] : [.3, .6, 2.6] }); }
    if (taxi && !taxi.mine) G2.push({ p: CAR.w(taxi, 0, 1.75, -.3), c: [1, .8, .2], s: 1.4 });
    for (const r of radars) if (r.flash > 0) G2.push({ p: [r.px, 4.2, r.pz], c: [3, 3, 3], s: 9 });
    if (job) { const pl = 1 + Math.sin(S.t * 4) * .15; G2.push({ p: [job.dest[0], 2.5, job.dest[1]], c: [1, .75, .1], s: 9 * pl }, { p: [job.dest[0], 7, job.dest[1]], c: [1, .6, .05], s: 5 * pl }); }
    E.dynG = G2; E.dynL = L.slice(0, 3);
  }
  function camera(dt) {
    const E = X.E, C = E.cam, k = 1 - Math.exp(-10 * dt);
    if (S.mode === "foot" && ped) { if (ped.v > .6 && performance.now() - S.lastDrag > 1200) { let d = Math.atan2(Math.sin(ped.a - S.camA), Math.cos(ped.a - S.camA)); S.camA += d * Math.min(1, 1.8 * dt); }
      if (performance.now() - S.lastDrag > 2500) S.cy *= Math.pow(.3, dt);
      C.tx += (ped.x - C.tx) * k; C.tz += (ped.z - C.tz) * k; C.ty = 1.5 + ped.y; C.yaw = S.camA + Math.PI + S.cy; C.pitch += (S.cp - C.pitch) * k; C.dist += (S.fd2 + (ped.run ? .8 : 0) - C.dist) * k; C.fov = E.cam.fov0 || C.fov; return; }
    let da = me.a - S.camA; da = Math.atan2(Math.sin(da), Math.cos(da)); S.camA += da * (1 - Math.exp(-4 * dt));
    if (performance.now() - S.lastDrag > 2500) S.cy *= Math.pow(.3, dt);
    if (S.cam === "in") { const t = CAR.w(me, -.38 * -1, 1.0, 12); C.tx = t[0]; C.tz = t[2]; C.ty = 1.0 + me.y; C.yaw = me.a + Math.PI + S.cy * .5; C.pitch = .03; C.dist = 11.6; C.fov = 1.1; }
    else if (S.cam === "side") { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.0 + me.y; C.yaw = S.camA + Math.PI / 2 + S.cy; C.pitch += (.16 - C.pitch) * k; C.dist += (8 - C.dist) * k; C.fov = E.cam.fov0 || C.fov; }
    else if (S.cam === "free") { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.3; C.yaw = S.fy; C.pitch = S.fp; C.dist = S.fd; C.fov = E.cam.fov0 || C.fov; }
    else { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.3 + me.y; C.yaw = S.camA + Math.PI + S.cy; C.pitch += (S.cp - C.pitch) * k; C.dist += (S.dist + Math.abs(me.v) * .18 - C.dist) * k; C.fov = E.cam.fov0 || C.fov; }
    if (S.shake > 0) { S.shake -= dt; C.tx += (Math.random() - .5) * S.shake; C.tz += (Math.random() - .5) * S.shake; }
  }
  // kanvasda barmoq: kamerani aylantirish / yaqinlashtirish
  function drag(dx, dy) { S.lastDrag = performance.now(); if (S.cam === "free") { S.fy -= dx * .006; S.fp = Math.min(1.45, Math.max(.08, S.fp + dy * .004)); } else { S.cy -= dx * .006; S.cp = Math.min(.95, Math.max(.06, S.cp + dy * .004)); } }
  function pinch(f) { if (S.mode === "foot") { S.fd2 = Math.max(2.5, Math.min(14, S.fd2 * f)); return; } if (S.cam === "free") S.fd = Math.max(8, Math.min(220, S.fd * f)); else S.dist = Math.max(6, Math.min(40, S.dist * f)); }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  UY.game = { start, stop, step, drag, pinch, get on() { return S.on; }, get dbg() { return { me, taxi, cars, G, job, S, X, npcs, ped }; } };
})();
