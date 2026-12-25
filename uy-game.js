// 🎮 UY.game — haydash rejimi: o'yin sikli, taksi ishi, radar va PPX quvishi, kamera, kun/ob-havo, sifat
(function () {
  const UY = (window.UY = window.UY || {});
  const { car: CAR, traffic: TR, hud: HUD, audio: AU } = UY;
  let X = null; // kontekst (uy.html beradi)
  const S = { on: false, cam: "out", cy: 0, cp: .3, dist: 12, fd: 60, fy: 0, fp: .6, lastDrag: 0, clock: 720, q: "orta", t: 0, shake: 0 };
  let G = null, me = null, park = null, cars = [], pol = null, taxi = null, job = null, radars = [], segs2d = [], frame = 0, bubbles = [], rcool = 0, chase = null, boostCd = 0, flashT = 0, msgT = 0;
  const fmt = (n) => Math.round(n || 0).toLocaleString("ru-RU");
  const Q = { past: { dpr: 1, sh: false, n: 3, snow: 700 }, orta: { dpr: 1.5, sh: true, n: 6, snow: 2400 } };
  try { S.q = localStorage.getItem("uy_q") || (Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 900 ? "past" : "orta"); } catch (e) {}

  function setLayer(name, kind, inside) { const g = CAR.build(kind); X.E.setLayer(name, g.body); if (inside) X.E.setLayer(name + "_in", g.inside); }
  function applyQ() { const q = Q[S.q] || Q.orta; const E = X.E; E.maxDpr = q.dpr; E.shadows = q.sh; E.nnDraw = q.snow; E.resize(); HUD.set("hQ", S.q === "past" ? "Past" : "O'rta"); }
  function tod(t) { const E = X.E; E.tod = t; E.night = t ? 1 : 0; HUD.set("hTod", ["☀️", "🌆", "🌙"][t]); E.dirty = true; }
  function phase() { const h = S.clock / 60; return h >= 7 && h < 17.5 ? 0 : h >= 17.5 && h < 20 ? 1 : 2; }

  function start(ctx) {
    X = ctx; const E = X.E;
    HUD.mount({ act, cam: (m) => { S.cam = m; if (m === "free") { S.fd = 40; S.fy = E.cam.yaw; S.fp = .7; } X.toast({ out: "🎥 Tashqi kamera", in: "🪑 Salon ko'rinishi", free: "🕊 Erkin kamera — barmoq bilan aylantiring" }[m]); } });
    if (!G) { G = TR.graph(X.roads()); segs2d = []; for (const [t, pts] of X.roads()) for (let i = 0; i < pts.length - 1; i++) segs2d.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (X.RW[t] || 5) * .9]); }
    if (!G.N.length) { X.toast("Bu hududda yo'l topilmadi"); return false; }
    S.on = true; AU.init(); applyQ();
    S.clock = [720, 1110, 1320][E.tod || 0]; tod(phase()); HUD.set("hWx", E.weather === "rain" ? "🌧" : "❄️"); E.snowOn = 1; AU.weather(E.weather === "rain");
    // o'yinchi mashinasi uyga eng yaqin yo'lda
    let [sx, sz] = X.homeXZ() || [E.cam.tx, E.cam.tz]; const n0 = G.near(sx, sz), nb = G.adj[n0][0]; const A = G.N[n0], B = G.N[nb ? nb[0] : n0];
    me = CAR.mk("player", A[0], A[1], Math.atan2(B[0] - A[0], B[1] - A[1]) || 0); me.layer = "car"; setLayer("car", "player", true); X.E.hidden.car_in = true;
    S.cy = 0; S.cp = .3; S.dist = 12; S.camA = me.a; S.cam = "out"; E.cam.ty = 1.3; E.cam.fov0 = E.cam.fov0 || E.cam.fov;
    spawnTraffic(); placeRadars(); job = null; taxi = null; park = null; chase = null;
    HUD.show(true); HUD.set("hJob", "", false); HUD.set("hWarn", "", false); HUD.set("hCtx", "", false); HUD.set("hSnd", AU.on ? "🔊" : "🔇"); bal();
    X.toast("🕹 Chapdagi joystik — haydash. 🚕 Taksi — ish boshlash"); return true;
  }
  function stop() {
    if (!S.on) return; S.on = false; const E = X.E; AU.stop();
    for (const l of ["car", "car_in", "park", "taxi", "radar", ...cars.map((c) => c.layer)]) { E.setLayer(l, {}); delete E.xf[l]; delete E.hidden[l]; }
    cars = []; pol = null; taxi = null; E.dynG = []; E.dynL = []; E.cam.ty = 0; if (E.cam.fov0) E.cam.fov = E.cam.fov0; HUD.sheet(null); HUD.show(false); bubbles.forEach((b) => b.el.remove()); bubbles = [];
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
  function placeRadars() {
    radars = []; const geos = {}, Gm = (m) => geos[m] || (geos[m] = new U3.Geo()); const n0 = G.near(me.x, me.z);
    for (let k = 0; k < 40 && radars.length < 6; k++) { const n = G.far(n0, 80, 700); if (n < 0) break; const [x, z] = G.N[n]; if (radars.some((r) => Math.hypot(r.x - x, r.z - z) < 170)) continue;
      const nb = G.adj[n][0]; if (!nb) continue; const B = G.N[nb[0]], dx = B[0] - x, dz = B[1] - z, L = Math.hypot(dx, dz) || 1, px = x - dz / L * 5.5, pz = z + dx / L * 5.5;
      radars.push({ x, z, px, pz }); Gm("iron").cyl(px, 0, pz, .09, .07, 4.2, 6, [.2, .21, .23, 0]); Gm("iron").box(px, 4.1, pz, .5, .42, .62, Math.atan2(dx, dz), [.9, .9, .92, 0], 1); Gm("glass").box(px, 4.2, pz, .2, .14, .66, Math.atan2(dx, dz), [1, .15, .1, 1], 1); }
    X.E.setLayer("radar", geos);
  }

  // --- tugmalar ---
  function act(a, el) {
    const E = X.E;
    if (a === "touch") return AU.init();
    if (a === "exit") return stop();
    if (a === "tod") { const t = ((E.tod || 0) + 1) % 3; S.clock = [720, 1110, 1320][t]; tod(t); return X.toast(["☀️ Kunduz", "🌆 Kechqurun", "🌙 Tun"][t]); }
    if (a === "wx") { E.weather = E.weather === "rain" ? "snow" : "rain"; HUD.set("hWx", E.weather === "rain" ? "🌧" : "❄️"); AU.weather(E.weather === "rain"); E.dirty = true; return X.toast(E.weather === "rain" ? "🌧 Yomg'ir: yo'l ho'l, sirpanchiq" : "❄️ Qishki qor"); }
    if (a === "q") { S.q = S.q === "past" ? "orta" : "past"; try { localStorage.setItem("uy_q", S.q); } catch (e) {} applyQ(); spawnTraffic(); return X.toast(S.q === "past" ? "⚙️ Past sifat: tezroq ishlaydi" : "⚙️ O'rta sifat: soyalar va ko'proq mashina"); }
    if (a === "snd") { const o = AU.toggle(); HUD.set("hSnd", o ? "🔊" : "🔇"); return; }
    if (a === "jobs") return jobsSheet();
    if (a === "ctx") return ctx();
    if (a === "taxi") return taxiBtn();
    if (a === "hello") { AU.horn(); bub("👋"); X.hap(); return; }
    if (a === "jump") { if (me.y === 0) { me.vy = 6.5; X.hap("medium"); } return; }
    if (a === "run") { if (boostCd > 0) return X.toast(`⚡ ${Math.ceil(boostCd)} soniyadan keyin`); me.boost = 3; boostCd = 9; X.hap("heavy"); return X.toast("⚡ Turbo!"); }
    if (a === "hit") return X.toast("🚶 Urish piyoda rejimda ishlaydi — keyingi bosqichda qo'shiladi");
    if (a === "find") return find();
    if (a === "emo") return HUD.sheet(`<h3>😀 Hissiyot</h3><div class="emo">${["😀", "😎", "😂", "😍", "😡", "👍", "🙏", "🔥"].map((e) => `<button data-e="${e}">${e}</button>`).join("")}</div><button class="cl">Yopish</button>`).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.e) bub(b.dataset.e); HUD.sheet(null); };
  }
  function bub(t) { const el = HUD.bubble(t, -99, -99); bubbles.push({ el, t: 2.2 }); }
  function find() {
    const tg = job ? job.dest : taxi && !taxi.mine ? [taxi.x, taxi.z] : X.homeXZ(); if (!tg) return X.toast("🔎 Hozircha qidiradigan narsa yo'q");
    const d = Math.hypot(tg[0] - me.x, tg[1] - me.z), ang = Math.atan2(tg[0] - me.x, tg[1] - me.z) - me.a, aa = Math.atan2(Math.sin(ang), Math.cos(ang));
    const dir = Math.abs(aa) < .4 ? "⬆️ to'g'rida" : Math.abs(aa) > 2.6 ? "⬇️ orqada" : aa > 0 ? "⬅️ chapda" : "➡️ o'ngda";
    X.toast(`🔎 ${job ? "Manzil" : taxi && !taxi.mine ? "Taksi" : "Uyingiz"}: ${Math.round(d)} m, ${dir}`); flashT = 1.2;
  }
  function jobsSheet() {
    const inTaxi = taxi && taxi.mine;
    HUD.sheet(`<h3>📋 Ishlar</h3>
<div class="it"><div style="font-size:28px">🚕</div><div><b>Taksi haydovchisi</b><small>Yo'lovchini manzilga yetkazing: 400–4 000 🪙, kuniga 15 ta</small></div><button data-j="taxi">${inTaxi ? "Buyurtma" : "Chaqirish"}</button></div>
<div class="it"><div style="font-size:28px">📸</div><div><b>Radarlar</b><small>Tezlik chegarasi 60 km/soat. Oshirsangiz PPX quvadi</small></div></div>
${inTaxi ? `<div class="it"><div style="font-size:28px">🚗</div><div><b>O'z mashinamga qaytish</b><small>Taksini qoldirib, mashinangizga o'tasiz</small></div><button data-j="back">O'tish</button></div>` : ""}
<div class="it" style="opacity:.6"><div style="font-size:28px">🚶</div><div><b>Piyoda yurish</b><small>Keyingi bosqichda: yugurish, salomlashish, urish</small></div></div><button class="cl">Yopish</button>`).onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; HUD.sheet(null); if (b.dataset.j === "taxi") taxiBtn(); if (b.dataset.j === "back") backToMine(); };
  }

  // --- 🚕 taksi sikli: chaqirish -> kelish -> o'tirish -> manzil -> mukofot ---
  function taxiBtn() {
    if (taxi && taxi.mine) { if (job) return X.toast("👤 Avval yo'lovchini manzilga yetkazing"); return newOrder(); }
    if (taxi) return X.toast("🚕 Taksi yo'lda, kuting…");
    const n0 = G.near(me.x, me.z), sn = G.far(n0, 140, 280); if (sn < 0) return X.toast("Yaqinda taksi yo'q 🙁");
    const r = G.route(sn, n0); if (!r || r.path.length < 2) return X.toast("Yaqinda taksi yo'q 🙁");
    taxi = CAR.mk("taxi", G.N[sn][0], G.N[sn][1]); taxi.layer = "taxi"; Object.assign(taxi, { from: r.path[0], to: r.path[1], path: r.path, pi: 1, maxV: 12, ai: true }); taxi.a = Math.atan2(G.N[r.path[1]][0] - taxi.x, G.N[r.path[1]][1] - taxi.z);
    setLayer("taxi", "taxi", true); X.E.hidden.taxi_in = true; X.hap("medium"); X.toast(`🚕 Taksi chaqirildi — ${Math.max(1, Math.round(r.len / 12 / 60 * 10) / 10)} daqiqada keladi`);
  }
  function ctx() {
    if (taxi && !taxi.mine && Math.hypot(taxi.x - me.x, taxi.z - me.z) < 20) {
      // o'z mashinasi to'xtab qoladi, o'yinchi taksiga o'tiradi
      park = { ...me, v: 0, vy: 0, y: 0, layer: "park" }; setLayer("park", "player"); X.E.xf.park = CAR.xf(park); X.E.setLayer("car", {}); X.E.setLayer("car_in", {});
      me = taxi; me.mine = true; me.ai = false; me.path = null; me.v = 0; me.layer = "taxi"; taxi = me; X.E.hidden.taxi_in = S.cam !== "in"; X.E.hidden.taxi = S.cam === "in";
      HUD.set("hCtx", "", false); X.hap("heavy"); bub("🙋"); newOrder();
    }
  }
  async function newOrder() {
    const n0 = G.near(me.x, me.z), dn = G.far(n0, 300, 850); if (dn < 0) return X.toast("Manzil topilmadi");
    const r = G.route(n0, dn), dist = r ? r.len : 500, dest = G.N[dn]; let name = "Belgilangan manzil";
    for (const p of X.pois()) if (Math.hypot(p.x - dest[0], p.z - dest[1]) < 120) { name = p.name; break; }
    const res = await X.api("uy_job", { act: "start", kind: "taxi", dist });
    if (res.msg) { X.toast(res.msg); return; }
    job = { dest, name, dist, t: 0, pay: Math.min(4000, 400 + Math.round(Math.max(100, Math.min(1500, dist)) * 3)) };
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
  function hitAll(x, z) { if (X.hit(x, z)) return true; if (park && Math.hypot(park.x - x, park.z - z) < 2.3) return true; return false; }
  function step(dt) {
    if (!S.on) return; const E = X.E, j = HUD.joy, wet = E.weather === "rain"; frame++; S.t += dt; boostCd = Math.max(0, boostCd - dt);
    // soat: 1 soniya = 1 o'yin daqiqasi
    S.clock = (S.clock + dt) % 1440; const ph = phase(); if (ph !== (E.tod || 0)) tod(ph);
    if (frame % 15 === 0) HUD.set("hClk", `${["☀️", "🌆", "🌙"][E.tod || 0]} ${String(Math.floor(S.clock / 60)).padStart(2, "0")}:${String(Math.floor(S.clock % 60)).padStart(2, "0")} · ${wet ? "🌧" : "❄️"}`);
    const inp = { thr: j.y, steer: -j.x * (1 - Math.min(.4, Math.abs(me.v) / 60)) };
    const k = CAR.step(me, inp, dt, hitAll, wet); if (k > 4) { S.shake = .35; AU.hit(k); X.hap("heavy"); }
    // yo'l harakati
    const all = [...cars, me]; if (taxi && !taxi.mine) all.push(taxi);
    for (const c of cars) { if (c === pol && chase) continue; TR.drive(G, c, dt, all); if (Math.hypot(c.x - me.x, c.z - me.z) > 420) spawnAt(c, 140, 300); }
    if (taxi && !taxi.mine) { if (!taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) > 11) TR.drive(G, taxi, dt, all); else { taxi.v = 0; taxi.arrived = true; } }
    // to'qnashuv: o'yinchi vs mashinalar
    for (const c of all) { if (c === me) continue; const d = Math.hypot(c.x - me.x, c.z - me.z); if (d < 3) { const kk = Math.abs(me.v - c.v * 0); if (kk > 3) { S.shake = .4; AU.hit(kk); X.hap("heavy"); } const nx = (me.x - c.x) / (d || 1), nz = (me.z - c.z) / (d || 1); me.x += nx * (3 - d) * .6; me.z += nz * (3 - d) * .6; me.v *= -.3; c.v = 0; } }
    radarCheck(dt); chaseStep(dt);
    // qatlamlar
    E.xf[me.layer] = CAR.xf(me); E.xf[me.layer + "_in"] = E.xf[me.layer]; for (const c of cars) E.xf[c.layer] = CAR.xf(c); if (taxi && !taxi.mine) E.xf.taxi = CAR.xf(taxi);
    const inside = S.cam === "in"; E.hidden[me.layer] = inside; E.hidden[me.layer + "_in"] = !inside;
    lightsFx(); camera(dt); AU.engine(me.v, true);
    // kontekst tugmasi
    const near = taxi && !taxi.mine && taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) < 20 && Math.abs(me.v) < 3;
    HUD.set("hCtx", "🚕 Taksiga o'tirish", near);
    if (job && Math.hypot(job.dest[0] - me.x, job.dest[1] - me.z) < 15 && Math.abs(me.v) < 3.5) arrive();
    HUD.set("hSpd", `${Math.round(Math.abs(me.v) * 3.6)} <small>km/soat</small>`);
    if (frame % 4 === 0) { const marks = []; for (const r of radars) marks.push({ x: r.x, z: r.z, c: "#ff5252", r: 7 }); for (const c of cars) marks.push({ x: c.x, z: c.z, c: c === pol ? (chase && frame % 8 < 4 ? "#ff1744" : "#2962ff") : "#cfd8dc", r: 5 });
      if (taxi && !taxi.mine) marks.push({ x: taxi.x, z: taxi.z, c: "#ffd54a", r: 10 }); if (park) marks.push({ x: park.x, z: park.z, c: "#4fc3ff", r: 8 }); const h = X.homeXZ(); if (h) marks.push({ x: h[0], z: h[1], c: "#7dffb0", r: 9 });
      if (job) marks.push({ x: job.dest[0], z: job.dest[1], c: flashT > 0 && frame % 8 < 4 ? "#fff" : "#ffc107", r: 14 }); HUD.mini(me.x, me.z, me.a, segs2d, marks); }
    flashT = Math.max(0, flashT - dt);
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; const q = E.project(CAR.w(me, 0, 2.4 + (2.2 - b.t) * .5, 0)); if (q) { b.el.style.left = q[0] + "px"; b.el.style.top = q[1] + "px"; } b.el.style.opacity = Math.min(1, b.t * 2); if (b.t <= 0) { b.el.remove(); bubbles.splice(i, 1); } }
    E.dirty = true;
  }
  function radarCheck(dt) {
    rcool = Math.max(0, rcool - dt); const kmh = Math.abs(me.v) * 3.6;
    for (const r of radars) { if (Math.hypot(r.x - me.x, r.z - me.z) < 16 && kmh > 60 && rcool === 0) { rcool = 6; r.flash = .25; AU.radar(); X.hap("heavy");
      HUD.set("hWarn", `📸 Radar: ${Math.round(kmh)} km/soat! Chegara 60`, true); msgT = 3; if (!chase) { chase = { t: 0, near: 0, far: 0 }; pol.v = Math.max(pol.v, 8); AU.siren(true); X.toast("🚓 PPX sizni quvmoqda!"); } } r.flash = Math.max(0, (r.flash || 0) - dt); }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0 && !chase) HUD.set("hWarn", "", false); }
  }
  function chaseStep(dt) {
    if (!chase) return; chase.t += dt; const d = Math.hypot(pol.x - me.x, pol.z - me.z);
    // to'g'ri o'yinchi tomon, binolarni chetlab
    let want = Math.atan2(me.x - pol.x, me.z - pol.z), da = Math.atan2(Math.sin(want - pol.a), Math.cos(want - pol.a));
    const s = Math.sin(pol.a), co = Math.cos(pol.a); if (X.hit(pol.x + s * 4, pol.z + co * 4)) da += 1.2;
    pol.a += Math.max(-2.4 * dt, Math.min(2.4 * dt, da * 4 * dt)); const vmax = d < 8 ? Math.max(0, d - 4) * 2 : 21; pol.v += Math.max(-14 * dt, Math.min(7 * dt, vmax - pol.v));
    const nx = pol.x + Math.sin(pol.a) * pol.v * dt, nz = pol.z + Math.cos(pol.a) * pol.v * dt; if (!X.hit(nx, nz)) { pol.x = nx; pol.z = nz; } else pol.v *= .3;
    HUD.set("hWarn", `🚓 PPX quvmoqda · ${Math.round(d)} m`, true);
    if (d < 6.5 && Math.abs(me.v) < 4) chase.near += dt; if (d > 150) chase.far += dt; else chase.far = 0;
    if (chase.near > 1.2) { endChase(); me.v = 0; X.hap("heavy"); X.toast("🚓 PPX to'xtatdi: «Tezlikni oshirmang!» Ogohlantirish berildi"); if (job) { X.api("uy_job", { act: "cancel" }); job = null; HUD.set("hJob", "❌ Buyurtma bekor bo'ldi", true); setTimeout(() => !job && HUD.set("hJob", "", false), 3000); } }
    else if (chase.far > 5 || chase.t > 45) { endChase(); X.toast("😅 PPX'dan qochib qutuldingiz"); }
  }
  function endChase() { chase = null; AU.siren(false); HUD.set("hWarn", "", false); const n = G.near(pol.x, pol.z), nb = G.adj[n][0]; if (nb) TR.ai(G, pol, n, nb[0]); }
  function lightsFx() {
    const E = X.E, dark = (E.tod || 0) > 0, G2 = [], L = [];
    const head = (c, big) => { if (!dark) return; for (const sx of [-.62, .62]) G2.push({ p: CAR.w(c, sx, .62, 2.25), c: [1, .95, .8], s: big ? 1.6 : 1.1 }); for (const sx of [-.66, .66]) G2.push({ p: CAR.w(c, sx, .66, -2.25), c: [1, .1, .05], s: .7 }); };
    head(me, true); for (const c of cars) if (Math.hypot(c.x - me.x, c.z - me.z) < 160) head(c); if (taxi && !taxi.mine) head(taxi); if (park) head(park);
    if (dark) { const s = Math.sin(me.a), co = Math.cos(me.a); L.push({ p: [me.x + s * 7, 1, me.z + co * 7], c: [1.7, 1.55, 1.2] }, { p: [me.x + s * 15, 1.2, me.z + co * 15], c: [1.1, 1, .8] }); }
    // PPX mayoqlari: quvishda qizil/ko'k miltillaydi
    if (chase) { const ph = Math.floor(S.t * 7) % 2; G2.push({ p: CAR.w(pol, -.36, 1.8, -.25), c: ph ? [1, .1, .1] : [.15, .05, .05], s: 3.2 }, { p: CAR.w(pol, .36, 1.8, -.25), c: ph ? [.05, .05, .2] : [.2, .4, 1], s: 3.2 }); L.push({ p: CAR.w(pol, 0, 2.2, 0), c: ph ? [2.4, .2, .2] : [.3, .6, 2.6] }); }
    if (taxi && !taxi.mine) G2.push({ p: CAR.w(taxi, 0, 1.75, -.3), c: [1, .8, .2], s: 1.4 });
    for (const r of radars) if (r.flash > 0) G2.push({ p: [r.px, 4.2, r.pz], c: [3, 3, 3], s: 9 });
    if (job) { const pl = 1 + Math.sin(S.t * 4) * .15; G2.push({ p: [job.dest[0], 2.5, job.dest[1]], c: [1, .75, .1], s: 9 * pl }, { p: [job.dest[0], 7, job.dest[1]], c: [1, .6, .05], s: 5 * pl }); }
    E.dynG = G2; E.dynL = L.slice(0, 3);
  }
  function camera(dt) {
    const E = X.E, C = E.cam, k = 1 - Math.exp(-10 * dt);
    let da = me.a - S.camA; da = Math.atan2(Math.sin(da), Math.cos(da)); S.camA += da * (1 - Math.exp(-4 * dt));
    if (performance.now() - S.lastDrag > 2500) S.cy *= Math.pow(.3, dt);
    if (S.cam === "in") { const t = CAR.w(me, -.38 * -1, 1.0, 12); C.tx = t[0]; C.tz = t[2]; C.ty = 1.0 + me.y; C.yaw = me.a + Math.PI + S.cy * .5; C.pitch = .03; C.dist = 11.6; C.fov = 1.1; }
    else if (S.cam === "free") { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.3; C.yaw = S.fy; C.pitch = S.fp; C.dist = S.fd; C.fov = E.cam.fov0 || C.fov; }
    else { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.3 + me.y; C.yaw = S.camA + Math.PI + S.cy; C.pitch += (S.cp - C.pitch) * k; C.dist += (S.dist + Math.abs(me.v) * .18 - C.dist) * k; C.fov = E.cam.fov0 || C.fov; }
    if (S.shake > 0) { S.shake -= dt; C.tx += (Math.random() - .5) * S.shake; C.tz += (Math.random() - .5) * S.shake; }
  }
  // kanvasda barmoq: kamerani aylantirish / yaqinlashtirish
  function drag(dx, dy) { S.lastDrag = performance.now(); if (S.cam === "free") { S.fy -= dx * .006; S.fp = Math.min(1.45, Math.max(.08, S.fp + dy * .004)); } else { S.cy -= dx * .006; S.cp = Math.min(.95, Math.max(.06, S.cp + dy * .004)); } }
  function pinch(f) { if (S.cam === "free") S.fd = Math.max(8, Math.min(220, S.fd * f)); else S.dist = Math.max(6, Math.min(40, S.dist * f)); }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  UY.game = { start, stop, step, drag, pinch, get on() { return S.on; }, get dbg() { return { me, taxi, cars, G, job, S }; } };
})();
