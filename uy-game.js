// 🎮 UY.game — haydash rejimi: o'yin sikli, taksi ishi, radar va PPX quvishi, kamera, kun/ob-havo, sifat
(function () {
  const UY = (window.UY = window.UY || {});
  const { car: CAR, traffic: TR, hud: HUD, audio: AU } = UY;
  let X = null; // kontekst (uy.html beradi)
  const S = { gar: { own: ["s0"], sel: "s0" }, on: false, viol: true, rev: false, revArm: false, stopB: false, hand: false, sig: 0, sigT: 0, beam: 0, stuckT: 0, ctrl: "joy", fines: 0, fineN: 0, fineCd: 0, owCd: 0, overT: 0, lim: 0, mode: "car", fd2: 4.8, gear: "D", fara: true, stars: 0, starT: 0, style: 0, glb: undefined, cam: "out", cy: 0, cp: .3, dist: 12, fd: 60, fy: 0, fp: .6, lastDrag: 0, clock: 720, q: "orta", t: 0, shake: 0 };
  let lights = [], nav = null, und = null, mapV = null, ped = null, npcs = [], G = null, GA = null, me = null, park = null, cars = [], pol = null, taxi = null, job = null, radars = [], segs2d = [], frame = 0, bubbles = [], rcool = 0, chase = null, boostCd = 0, flashT = 0, msgT = 0;
  // 🚗 garaj: faqat o'yin tangalari bilan (pulga sotilmaydi)
  const GARC = [{ id: "s0", n: "Oq sedan", c: 0, t: 0, spd: 1, acc: 1, col: "#eef0f2" }, { id: "s1", n: "Ko'k sedan", c: 5000, t: 1, spd: 1.06, acc: 1.12, col: "#1a47b8" }, { id: "s2", n: "Qora sedan", c: 15000, t: 2, spd: 1.12, acc: 1.22, col: "#16171a" }, { id: "s3", n: "Qizil sport", c: 30000, t: 2, spd: 1.3, acc: 1.45, col: "#c40d0d" }, { id: "s4", n: "Jip (3D model)", c: 50000, t: 2, spd: 1.15, acc: 1.3, col: "#ffffff" }];
  const TIER = ["Tejamkor", "Komfort", "Premium"], TAR = { eco: { n: "🚕 Tejamkor", m: 1, t: 0, d: "Har qanday mashina" }, kom: { n: "🚘 Komfort", m: 1.3, t: 1, d: "Ko'k sedan va undan yuqori" }, prem: { n: "🖤 Premium", m: 1.7, t: 2, d: "Qora sedan yoki Qizil sport" }, food: { n: "🍲 Ovqat yetkazish", m: 1.2, t: 0, d: "Oshxonadan olib, mijozga eltasiz" } };
  const fmt = (n) => Math.round(n || 0).toLocaleString("ru-RU");
  const Q = { past: { dpr: 1, sh: false, n: 3, snow: 700, post: false }, orta: { dpr: 2, sh: true, n: 6, snow: 2400, post: true, havo: true, mb: true }, yuqori: { dpr: 2, sh: true, n: 6, snow: 2400, post: true, havo: true, mb: true, aks: true } }, QN = { past: "Past", orta: "O'rta", yuqori: "Yuqori" };
  try { S.q = localStorage.getItem("uy_q") || (Math.min(screen.width, screen.height) * (devicePixelRatio || 1) < 900 ? "past" : matchMedia("(pointer:coarse)").matches ? "orta" : "yuqori"); } catch (e) {}

  function setLayer(name, kind, inside) { const g = CAR.build(kind); X.E.setLayer(name, kind === "player" && S.glb && S.glb.body ? S.glb.body : kind === "s4" && S.glbG && S.glbG.body ? S.glbG.body : kind === "bus" && S.busG ? S.busG.body : g.body); if (inside) X.E.setLayer(name + "_in", g.inside); }
  async function loadGlb() { if (S.glb !== undefined) return; S.glb = null; let flip = false; try { flip = localStorage.getItem("uy_flip") === "1"; } catch (e) {}
    let r = await UY.glb.load("/models/car.glb?v=1", { flip, tex: "car_", E: X.E }); if (!r) r = await UY.glb.load("/models/cobalt.glb?v=1", { flip }); if (!r) return; if (r.err) { X.toast("🚗 Model: " + r.err); return; } S.glb = r;
    if (S.on && me && me.layer === "car") applyCar(); X.toast(`🚗 3D model ulandi (${fmt(r.tris)} uchburchak)`); }
  function applyQ() { const q = Q[S.q] || Q.orta; const E = X.E; E.maxDpr = q.dpr; E.shadows = q.sh; E.post = q.post; E.nnDraw = q.snow; E.fx = { aks: !!q.aks, havo: !!q.havo, mb: !!q.mb }; E.pvp = null; E.resize(); HUD.set("hQ", QN[S.q] || QN.orta); }
  // silliqlik: o'rtacha 24 kadr/s dan past bo'lsa piksel zichligini pog'onama-pog'ona pasaytiradi
  let pfT = 0, pfN = 0; function perf() { const n = performance.now(); if (!pfT || n - pfT > 6000) { pfT = n; pfN = 0; return; } if (++pfN < 75) return; const ms = (n - pfT) / pfN; pfT = n; pfN = 0; const E = X.E; if (ms > 42 && ms < 400 && !S.noAdapt && E.fx.aks && E.weather === "rain") { E.fx.aks = false; E.dirty = true; } else if (ms > 42 && ms < 400 && !S.noAdapt && E.dpr > 1.25) { E.maxDpr = Math.max(1.25, E.dpr - .25); E.resize(); } }
  function tod(t) { const E = X.E; E.tod = t; E.night = t ? 1 : 0; E.dirty = true; }
  function phase() { const h = S.clock / 60; return h >= 7 && h < 17.5 ? 0 : h >= 17.5 && h < 20 ? 1 : 2; }

  function start(ctx) {
    X = ctx; const E = X.E;
    HUD.mount({ act });
    const ar = X.area(); if (!G || GA !== ar) { GA = ar; mapV = null; G = TR.graph(X.roads()); segs2d = []; /* yangi hudud — yangi yo'llar */ let ki = 0; const MAJ = { motorway: 1, trunk: 1, primary: 1, secondary: 1, tertiary: 1 };
      for (const [t, pts, nm, ow, mx] of X.roads()) { if (t === "footway" || t === "path" || t === "steps") continue; ki++; const name = nm || (MAJ[t] ? "Katta yo'l" : `${(ki * 7) % 29 + 1}-ko'cha`);
        const lim = mx || ({ motorway: 90, trunk: 70, primary: 70, secondary: 60, tertiary: 60 }[t] || 40);
        for (let i = 0; i < pts.length - 1; i++) segs2d.push([pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (X.RW[t] || 5) * .9, MAJ[t] ? 1 : 0, name, ow || 0, lim]); } }
    if (!G.N.length) { X.toast("Bu hududda yo'l topilmadi"); return false; }
    S.on = true; E.shTight = true; pfT = 0; AU.init(); applyQ(); try { S.ctrl = localStorage.getItem("uy_ctrl") || "joy"; S.viol = localStorage.getItem("uy_viol") !== "0"; } catch (_) {} limCls(); HUD.btn(S.ctrl === "btn"); S.fines = 0; S.fineN = 0; HUD.set("hFine", "", false);
    if (!S.style) { S.style = 1; E.weather = "rain"; S.clock = 720; } else S.clock = [720, 1110, 1320][E.tod || 0]; tod(phase()); E.snowOn = 1; AU.weather(E.weather === "rain");
    let [sx, sz] = X.homeXZ() || [E.cam.tx, E.cam.tz]; const n0 = G.near(sx, sz), nb = G.adj[n0][0]; const A = G.N[n0], B = G.N[nb ? nb[0] : n0];
    S.mode = "car"; ped = null; UY.ped.load(E); const SP = nb ? TR.laneP(G, n0, nb[0], G.lo(n0, nb[0])) : A, SB = nb ? TR.laneP(G, n0, nb[0], 0) : A; me = CAR.mk("player", SP[0] - (B[0] - A[0]) * .5 + (SP[0] - SB[0]) * 0, SP[1] - (B[1] - A[1]) * .5, Math.atan2(B[0] - A[0], B[1] - A[1]) || 0); me.layer = "car"; applyCar(); X.E.hidden.car_in = true; loadGlb(); X.api("uy_garage", { act: "list" }).then((r) => { if (r && r.gar) { S.gar = r.gar; if (me && me.layer === "car") applyCar(); } });
    S.cy = 0; S.cp = .2; S.dist = 9.2; S.camA = me.a; S.cam = "out"; S.gear = "D"; HUD.setGear("D"); S.stars = 0; E.cam.ty = 1.3; E.cam.fov0 = E.cam.fov0 || E.cam.fov;
    loadBus(); setTimeout(loadGar, 8000); spawnTraffic(); spawnNPC(); placeRadars(); placeLights(); placeStops(); nav = null; S.rev = S.revArm = S.hand = false; S.sig = 0; HUD.pop(null); job = null; taxi = null; park = null; chase = null;
    HUD.show(true); HUD.foot(false); HUD.set("hJob", "", false); HUD.set("hWarn", "", false); HUD.set("hCtx", "", false); bal(); stars();
    X.toast("🕹 GAZ / TORMOZ — pedallar. To'xtab, tormozni qayta bossangiz — orqaga. 🗺 Minimapni bosing — xarita"); return true;
  }
  function stop() {
    if (!S.on) return; S.on = false; const E = X.E; AU.stop(); if (MP.ws) try { MP.ws.onclose = null; MP.ws.close(); } catch (e) {} MP.ws = null; MP.peers.clear(); const tg = document.getElementById("mpTags"); if (tg) tg.innerHTML = "";
    for (const l of ["car", "car_in", "park", "taxi", "radar", "tlight", "stop", "tb", ...cars.map((c) => c.layer)]) { E.setLayer(l, {}); delete E.xf[l]; delete E.hidden[l]; }
    cars = []; pol = null; taxi = null; UY.ped.hide(true); ped = null; npcs = []; S.mode = "car"; E.dynG = []; E.dynL = []; E.dynP = []; E.carS = []; E.head = null; E.fx = {}; E.mbo = null; E.pvp = null; E.shTight = false; E.cam.ty = 0; if (E.cam.fov0) E.cam.fov = E.cam.fov0; HUD.sheet(null); HUD.pop(null); HUD.show(false); bubbles.forEach((b) => b.el.remove()); bubbles = [];
    if (job) X.api("uy_job", { act: "cancel" }); job = null; X.onExit && X.onExit(me);
  }
  const curCar = () => GARC.find((g) => g.id === S.gar.sel) || GARC[0];
  async function loadGelik() { if (S.glbG !== undefined) return; S.glbG = null; const r = await UY.glb.load("/models/gelik.glb?v=1", { tex: "gel_", E: X.E, len: 4.75 }); if (r && !r.err) { S.glbG = r; if (S.on && me && me.layer === "car" && S.gar.sel === "s4") applyCar(); } }
  // 🔧 tuning: rang (10 xil), dvigatel va turbo darajalari
  const TCOL = [["#d8dde3", "Kumush"], ["#0f0f12", "Qora"], ["#c40d0d", "Qizil"], ["#e2571f", "To'q sariq"], ["#e8c21a", "Sariq"], ["#1f8a3c", "Yashil"], ["#13b5c9", "Moviy"], ["#1a47b8", "Ko'k"], ["#6a2bb5", "Binafsha"], ["#e23f8f", "Pushti"]];
  const tune = (id) => (S.gar.tune && S.gar.tune[id || S.gar.sel]) || { col: -1, eng: 0, tur: 0 }, hex3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const PAL0 = {}; function applyCar() { const g = curCar(), t = tune(g.id); if (g.id === "s4") loadGelik(); me.spd = me.spdB = g.spd * (1 + .06 * t.eng); me.acc = g.acc * (1 + .1 * t.tur);
    const glb = g.id === "s0" || g.id === "s4", gr = t.fin === 1, col = gr ? [.09, .095, .1] : t.col >= 0 ? hex3(TCOL[t.col][0]) : null; X.E.matte = gr ? { car: 1 } : null; if (!glb && CAR.PAL[g.id]) { PAL0[g.id] = PAL0[g.id] || CAR.PAL[g.id]; CAR.PAL[g.id] = col ? col.map((v) => Math.pow(v, 1.4)) : PAL0[g.id]; }
    setLayer("car", g.id === "s0" ? "player" : g.id, true); X.E.tint.car = glb && col ? [[...col, -1]] : null; X.E.dirty = true; }
  // 🛠 3D garaj: Garaj ochilganda mashina garaj ichida turadi, kamera ichkarida aylanadi
  function loadGar() { if (S.garG === undefined) { S.garG = null; UY.glb.load("/models/garaj.glb?v=1", { tex: "gar_", E: X.E, keepScale: true }).then((r) => { if (r && !r.err) { S.garG = r; if (S.g3) gar3(true); } }); } }
  function gar3(on) { const E = X.E; if (!on) { E.cam.near = 0; if (S.g3) { E.inst.gar3 = []; S.cam = S.g3.cam || "out"; S.g3 = null; E.dirty = true; } return; }
    if (!S.g3) { if (S.mode !== "car" || !me || me.layer !== "car" || job) return; me.v = 0; const H = X.garage && X.garage();
      if (H) { me.x = H.x + Math.sin(H.a) * .3; me.z = H.z + Math.cos(H.a) * .3; me.a = me.h = H.a; S.camA = H.a; S.g3 = { x: H.x, z: H.z, a: H.a, cam: S.cam, home: 1 }; S.cam = "gar"; X.E.inst.gar3 = []; return; }
      S.g3 = { x: me.x, z: me.z, a: me.a, cam: S.cam }; S.cam = "gar"; }
    if (S.g3.home) return; loadGar(); if (!S.garG) return; const c = Math.cos(S.g3.a), sn = Math.sin(S.g3.a); E.setLayer("gar3", S.garG.body); E.inst.gar3 = [new Float32Array([c, 0, -sn, 0, 0, 1, 0, 0, sn, 0, c, 0, S.g3.x, 0, S.g3.z, 1])]; E.dirty = true; }
  // 🧑‍💼 Hayotim: kasb va biznes (server hisoblaydi, faqat o'yin tangalari)
  const KASB = [["haydovchi", "🚕", "Haydovchi", "Taksi buyurtmalari +25%"], ["kuryer", "🛵", "Kuryer", "Ovqat yetkazish +25%"], ["tadbirkor", "💼", "Tadbirkor", "Biznes daromadi +20%"]];
  const BIZC = [["choy", "🫖", "Choyxona", 20000, 300], ["dokon", "🏪", "Do'kon", 50000, 800], ["yuvish", "🚿", "Avtoyuvish", 120000, 2000], ["osh", "🍲", "Oshxona", 250000, 4500]];
  async function life(tab, R) { S.ltab = tab || S.ltab || "kasb"; if (!R) { HUD.sheet(`<h3>🧑‍💼 Hayotim</h3><p>Yuklanmoqda…</p>`); R = await X.api("uy_life", {}); if (!R || !R.ok) { X.toast((R && R.msg) || "Xato"); return HUD.sheet(null); } }
    const L = R.life, rd = R.ready || {}, tot = Object.values(rd).reduce((a, b) => a + b, 0), tb = (k, n) => `<button data-t="${k}" style="flex:1;padding:8px;border-radius:10px;border:0;font-weight:700;background:${S.ltab === k ? "#2563eb" : "rgba(255,255,255,.08)"};color:#fff">${n}</button>`;
    const kas = KASB.map(([id, ic, n, d]) => `<div class="it"><div style="font-size:28px">${ic}</div><div><b>${n}</b><small>${d}</small></div>${L.kasb === id ? `<b style="color:#22c55e">✓ Kasbim</b>` : `<button data-k="${id}">${L.kn ? "🪙 5 000" : "Tanlash"}</button>`}</div>`).join("");
    const biz = BIZC.map(([id, ic, n, c, h]) => { const b = L.biz[id], lv = b ? b.lv : 0; return `<div class="it"><div style="font-size:28px">${ic}</div><div><b>${n}${lv ? ` · ${lv}-daraja` : ""}</b><small>${lv ? `soatiga 🪙 ${fmt(Math.floor(h * (1 + .5 * (lv - 1))))} · yig'ilgan: 🪙 ${fmt(rd[id] || 0)}` : `soatiga 🪙 ${fmt(h)} daromad`}</small></div>${lv >= 3 ? `<b style="color:#22c55e">MAX</b>` : `<button data-b="${id}">${lv ? "⬆️" : "Sotib olish"} 🪙 ${fmt(c * (lv + 1))}</button>`}</div>`; }).join("");
    const body = S.ltab === "kasb" ? `<p style="opacity:.8;font-size:13px">${L.kasb ? "Kasbingiz ishdagi daromadni oshiradi." : "Kim bo'lasiz? Kasb tanlang — birinchisi bepul."}</p>${kas}` : `<p style="opacity:.8;font-size:13px">Biznes har soat tanga keltiradi (12 soatgacha yig'iladi). Daraja oshsa — daromad +50%.</p>${biz}${Object.keys(L.biz).length ? `<button data-c="1" style="width:100%;margin-top:8px;padding:12px;border-radius:12px;border:0;background:#16a34a;color:#fff;font-weight:800">💰 Daromadni yig'ish · 🪙 ${fmt(tot)}</button>` : ""}`;
    const sh = HUD.sheet(`<h3>🧑‍💼 Hayotim</h3><div style="display:flex;gap:6px;margin-bottom:8px">${tb("kasb", "Kasb")}${tb("biz", "🏪 Biznes")}</div>${body}<button class="cl">Yopish</button>`);
    sh.onclick = async (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("cl")) return HUD.sheet(null); if (b.dataset.t) return life(b.dataset.t, R);
      const q = b.dataset.k ? { act: "kasb", k: b.dataset.k } : b.dataset.b ? { act: "buy", id: b.dataset.b } : b.dataset.c ? { act: "collect" } : null; if (!q) return; b.disabled = true;
      const r = await X.api("uy_life", q); if (!r || !r.ok) { X.toast((r && r.msg) || "Xato"); b.disabled = false; return; } if (r.me) { X.setMe(r.me); bal(); AU.coin(); }
      X.toast(q.act === "collect" ? `💰 +${fmt(r.got)} tanga` : q.act === "kasb" ? "🎉 Yangi kasb!" : "🎉 Biznes sizniki!"); if (q.act !== "collect") X.confetti && X.confetti(); life(S.ltab, r); };
  }
  function garage(tab) { gar3(true); S.gtab = tab || S.gtab || "car"; const own = S.gar.own, g0 = curCar(), t = tune(), tb = (k, n) => `<button data-t="${k}" style="flex:1;padding:7px;border-radius:10px;border:0;font-weight:700;background:${S.gtab === k ? "#2563eb" : "rgba(255,255,255,.08)"};color:#fff">${n}</button>`;
    const chip = (g) => { const sel = S.gar.sel === g.id, has = own.includes(g.id); return `<button data-g="${g.id}" data-a="${sel ? "" : has ? "sel" : "buy"}" style="flex:none;width:96px;padding:7px 6px;border-radius:12px;border:2px solid ${sel ? "#16a34a" : "rgba(255,255,255,.12)"};background:rgba(255,255,255,.06);color:#fff;text-align:center"><div style="height:16px;border-radius:6px;background:${g.col};margin-bottom:5px;border:1px solid rgba(255,255,255,.3)"></div><b style="font-size:12px">${g.n}</b><div style="font-size:11px;opacity:.8">${sel ? "✓ Tanlangan" : has ? "Tanlash" : "🪙 " + fmt(g.c)}</div></button>`; };
    const lv = (k, n, ic, P) => { const L = t[k]; return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><div style="font-size:20px">${ic}</div><div style="flex:1"><b style="font-size:13px">${n}</b><div style="display:flex;gap:3px;margin-top:3px">${[1, 2, 3].map((q) => `<div style="flex:1;height:6px;border-radius:3px;background:${q <= L ? "#22c55e" : "rgba(255,255,255,.15)"}"></div>`).join("")}</div></div>${L < 3 ? `<button data-k="${k}" data-v="${L + 1}" style="padding:7px 10px;border-radius:10px;border:0;background:#2563eb;color:#fff;font-weight:700;font-size:12px">+1 · 🪙 ${fmt(P[L])}</button>` : `<b style="color:#22c55e;font-size:12px">MAX</b>`}</div>`; };
    const body = S.gtab === "car" ? `<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">${GARC.map(chip).join("")}</div>`
      : `<div style="display:flex;gap:7px;overflow-x:auto;padding:2px 0 6px"><button data-k="col" data-v="-1" style="flex:none;width:34px;height:34px;border-radius:50%;border:2px solid ${t.col < 0 ? "#fff" : "transparent"};background:${g0.col};font-size:10px">↺</button>${TCOL.map(([c, n], q) => `<button data-k="col" data-v="${q}" title="${n}" style="flex:none;width:34px;height:34px;border-radius:50%;border:2px solid ${t.col === q ? "#fff" : "transparent"};background:${c}"></button>`).join("")}</div><div style="font-size:11px;opacity:.7">Rang: 🪙 2 000</div><div style="display:flex;gap:6px;margin:6px 0">${[[0, "🔩 Metall bo'yoq"], [1, "🩶 Kulrang grunt"]].map(([v, n]) => `<button data-k="fin" data-v="${v}" style="flex:1;padding:8px;border-radius:10px;border:2px solid ${(t.fin || 0) === v ? "#fff" : "transparent"};background:${v ? "#80848a" : "linear-gradient(135deg,#9aa3ad,#e9eef3,#8b939c)"};color:#111;font-weight:700;font-size:12px">${n}</button>`).join("")}</div><div style="font-size:11px;opacity:.7">Grunt: 🪙 1 000 · Metallga qaytish bepul</div>${lv("eng", "Dvigatel · tezlik +6%", "⚙️", [5000, 12000, 25000])}${lv("tur", "Turbo · tezlanish +10%", "🌀", [4000, 10000, 20000])}`;
    const sh = HUD.sheet(`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="font-size:15px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">🚗 ${g0.n}</b><span style="font-size:12px;opacity:.8;white-space:nowrap">🪙 ${fmt(X.bal())}</span><button class="cl" style="flex:none;width:auto;padding:6px 12px;border-radius:10px;border:0;background:rgba(255,255,255,.12);color:#fff">✕</button></div><div style="display:flex;gap:6px;margin-bottom:8px">${tb("car", "Mashinalar")}${tb("tune", "🔧 Tuning")}</div>${body}`);
    sh.style.maxHeight = "34vh"; sh.style.overflowY = "auto"; sh.style.padding = "12px 14px";
    sh.onclick = async (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("cl")) { gar3(false); return HUD.sheet(null); } if (b.dataset.t) return garage(b.dataset.t);
      if (job) return X.toast("Avval buyurtmani tugating"); if (S.mode !== "car" || me.layer !== "car") return X.toast("O'z mashinangizda bo'ling");
      let r; if (b.dataset.k) { b.disabled = true; r = await X.api("uy_garage", { act: "tune", id: S.gar.sel, k: b.dataset.k, v: +b.dataset.v }); }
      else { const id = b.dataset.g; if (!id || !b.dataset.a) return; b.disabled = true; r = await X.api("uy_garage", { act: b.dataset.a, id }); }
      if (!r || r.msg) { X.toast((r && r.msg) || "Xato"); b.disabled = false; return; }
      S.gar = r.gar; if (r.me) { X.setMe(r.me); bal(); AU.coin(); if (!b.dataset.k) { X.confetti && X.confetti(); X.toast(`🎉 ${curCar().n} sizniki!`); } else X.toast("🔧 Tayyor!"); } applyCar(); garage(); };
  }
  function city() { const L = X.lms ? X.lms() : {};
    HUD.sheet(`<h3>🏙 Toshkent joylari</h3><p style="margin:0 0 10px;font-size:13px;opacity:.8">Joyni tanlang — o'sha yerning ko'chalari va binosi ochiladi. Birinchi marta biroz kuttiradi.</p>${Object.entries(L).map(([k, v]) => `<div class="it"><div><b>${v.n}</b><small>${v.m ? "🚇 " + v.m : "🇺🇿"}</small></div><button data-c="${k}">Borish</button></div>`).join("")}
<button data-c="home">🏡 Mahallamga qaytish</button><button class="cl">Yopish</button>`).onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("cl")) return HUD.sheet(null); if (!b.dataset.c) return; if (job) return X.toast("Avval buyurtmani tugating"); HUD.sheet(null); X.travel(b.dataset.c); };
  }
  // 🇺🇿 viloyat → tuman/shahar → shaharcha, qishloq va mahallalar (hududlar.json, OpenStreetMap koordinatalari)
  const vNorm = (s) => String(s).toLowerCase().replace(/[^a-z0-9а-яё]/g, ""), KN = { 1: "🏙", 2: "🏘", 3: "🌾", 4: "🏡" }, KT = { 1: "Shahar", 2: "Shaharcha", 3: "Qishloq", 4: "Mahalla" };
  const vRow = (at, ic, n, sub) => `<button ${at} style="display:flex;gap:10px;align-items:center;width:100%;margin-bottom:6px;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);color:#fff;font-size:15px;font-weight:700;text-align:left"><span>${ic}</span><span style="flex:1;min-width:0">${esc(n)}${sub ? `<small style="display:block;opacity:.65;font-weight:500;font-size:12px">${esc(sub)}</small>` : ""}</span><span style="opacity:.6">›</span></button>`;
  async function vils(ri = -1, di = -1) {
    HUD.sheet(`<h3>🇺🇿 Viloyatlar</h3><p>Ro'yxat ochilmoqda…</p><button class="cl">Yopish</button>`).onclick = (e) => { if (e.target.closest(".cl")) HUD.sheet(null); };
    const D = await X.hudud(); if (!S.on || !document.querySelector(".hud .sheet")) return; if (!D) { HUD.sheet(null); return X.toast("Ro'yxatni ochib bo'lmadi, internetni tekshiring"); }
    const V = D.r[ri], T = V && V[1][di], LIM = 60;
    const cnt = (t) => t[3].length ? `${t[3].length} ta joy` : "";
    const el = HUD.sheet(`<h3>${T ? "📍 " + esc(T[0]) : V ? "🗺 " + esc(V[0]) : "🇺🇿 Viloyatlar"}</h3><input class="vq" type="search" autocomplete="off" placeholder="🔎 ${T ? "Mahalla yoki qishloq" : "Tuman, shahar yoki mahalla"} nomi" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font-size:16px"><div class="vl"></div>${V ? `<button class="cl" data-b="1">‹ Orqaga</button>` : vRow('data-h="1"', "🏡", "Mahallamga qaytish")}<button class="cl">Yopish</button>`);
    const box = el.querySelector(".vl"), inp = el.querySelector(".vq"); el.scrollTop = 0;
    function list(q) { let H = "", n = 0, more = false; const add = (r, d, p) => { const t = D.r[r][1][d], a = t[3][p]; if (n++ < LIM) H += vRow(`data-p="${r},${d},${p}"`, KN[a[3]], a[0], q ? `${KT[a[3]]} · ${t[0]}, ${D.r[r][0]}` : KT[a[3]]); else more = true; };
      if (!q) { if (T) { H = vRow(`data-t="${ri},${di}"`, "🚗", T[0] + " markazi", "Shu yerdan boshlash"); T[3].forEach((_, p) => add(ri, di, p)); } else if (V) H = V[1].map((t, d) => vRow(`data-d="${ri},${d}"`, /shahri$/.test(t[0]) ? "🏙" : "📍", t[0], cnt(t))).join(""); else H = D.r.map((r, k) => vRow(`data-r="${k}"`, "🗺", r[0], `${r[1].length} ta tuman va shahar`)).join(""); }
      else { D.r.forEach((r, k) => { if (V && k !== ri) return; r[1].forEach((t, d) => { if (T && d !== di) return; if (!T && vNorm(t[0]).includes(q) && n++ < LIM) H += vRow(`data-d="${k},${d}"`, "📍", t[0], r[0]); }); });
        const hit = []; D.r.forEach((r, k) => { if (V && k !== ri) return; r[1].forEach((t, d) => { if (T && d !== di) return; t[3].forEach((a, p) => { const m = vNorm(a[0]).indexOf(q); if (m >= 0) hit.push([m, a[3], k, d, p]); }); }); });
        hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach((h) => add(h[2], h[3], h[4])); if (!n) H = `<p style="opacity:.75">Topilmadi. Boshqacha yozib ko'ring.</p>`; }
      box.innerHTML = H + (more ? `<p style="opacity:.7;font-size:12px;margin:4px 2px 8px">Yana bor — nomini yozib qidiring (${n} ta).</p>` : ""); }
    list(""); inp.oninput = () => list(vNorm(inp.value)); inp.onkeydown = inp.onkeyup = (e) => e.stopPropagation();
    el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const s = b.dataset, go = (k) => { if (job) return X.toast("Avval buyurtmani tugating"); HUD.sheet(null); X.travel(k); };
      if (s.b) return T ? vils(ri) : vils(); if (b.classList.contains("cl")) return HUD.sheet(null); if (s.h) return go("home"); if (s.r) return vils(+s.r); if (s.d) return vils(...s.d.split(",").map(Number));
      if (s.t || s.p) { const [r, d, p] = (s.t || s.p).split(",").map(Number), t = D.r[r][1][d], a = p == null ? t : t[3][p]; go({ lat: a[1] / 1e4, lon: a[2] / 1e4, n: a[0], fb: p == null ? null : { lat: t[1] / 1e4, lon: t[2] / 1e4, n: t[0] } }); } };
  }
  let lmSeen = null;
  function lmCard() { const P = ped || me; let L = null, d = 1e9; for (const Q of (X.lmIn ? X.lmIn() : [])) { const dd = Math.hypot(Q.x - P.x, Q.z - P.z) - Q.h; if (dd < d) { d = dd; L = Q; } } if (!L) return; d += L.h; if (d < L.h + 45 && lmSeen !== L.key) { lmSeen = L.key; HUD.set("hWarn", `🏛 <b>${esc(L.n)}</b><br><small>${esc(L.f)}${L.m ? `<br>🚇 Metro: ${esc(L.m)}` : ""}</small>`, true); msgT = 9; AU.coin(); } else if (d > L.h + 150) lmSeen = null; }
  // 💼 ishlar: tarif tanlanadi, avval yo'lovchi/ovqatni olasiz, keyin manzilga eltasiz
  function jobs() {
    const t = curCar().t;
    HUD.sheet(`<h3>💼 Taksi va yetkazish</h3><p style="margin:0 0 10px;font-size:13px;opacity:.8">Mashinangiz: <b>${curCar().n}</b> (${TIER[t]}). Kuniga 15 ta buyurtma.</p>
${Object.entries(TAR).map(([k, v]) => `<div class="it"><div><b>${v.n}${v.m > 1 ? ` · ×${v.m}` : ""}</b><small>${v.d} · ${fmt(400 * v.m)}–${fmt(4000 * v.m)} 🪙</small></div>${t >= v.t ? `<button data-j="${k}">Boshlash</button>` : `<button style="background:#4b5563" data-lock="1">🔒</button>`}</div>`).join("")}
<div class="g2"><button data-x="gar">🚗 Garaj</button><button data-x="taxi">🚖 Sariq taksi chaqirish</button></div><button class="cl">Yopish</button>`).onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("cl")) return HUD.sheet(null); if (b.dataset.lock) return X.toast("🔒 Bu tarif uchun 🚗 Garajdan yaxshiroq mashina oling");
      if (b.dataset.x === "gar") return garage(); if (b.dataset.x === "taxi") { HUD.sheet(null); return taxiBtn(); } if (b.dataset.j) { HUD.sheet(null); startJob(b.dataset.j); } };
  }
  async function startJob(tar) {
    if (job) return X.toast("👤 Avvalgi buyurtmani tugating"); if (S.mode !== "car") return X.toast("Avval mashinaga o'tiring");
    const n0 = G.near(me.x, me.z); let pn = -1, pname = "";
    if (tar === "food") { const L = X.pois().map((p) => ({ p, d: Math.hypot(p.x - me.x, p.z - me.z) })).filter((o) => o.d > 120 && o.d < 800).sort(() => Math.random() - .5); const f = L.find((o) => /osh|kafe|cafe|choy|restoran|fast|lavash|somsa|shop|do'kon|market|bozor/i.test(o.p.name)) || L[0]; if (f) { pn = G.near(f.p.x, f.p.z); pname = f.p.name; } }
    if (pn < 0) pn = G.far(n0, 120, 380); if (pn < 0) return X.toast("Yaqinda buyurtma yo'q 🙁"); if (!pname) pname = tar === "food" ? "Oshxona" : "Yo'lovchi";
    const dn = G.far(pn, 300, 850); if (dn < 0) return X.toast("Manzil topilmadi"); const r1 = G.route(n0, pn), r2 = G.route(pn, dn); if (!r1 || !r2) return X.toast("Yo'l topilmadi, qayta urinib ko'ring");
    const dest = G.N[dn]; let name = tar === "food" ? "Mijoz uyi" : "Belgilangan manzil"; for (const p of X.pois()) if (Math.hypot(p.x - dest[0], p.z - dest[1]) < 120) { name = p.name; break; }
    const dist = r1.len + r2.len, res = await X.api("uy_job", { act: "start", kind: tar === "food" ? "food" : "taxi", tar, dist }); if (res.msg) return X.toast(res.msg);
    job = { tar, stage: "pick", pick: G.N[pn], pname, dest, name, dist, t: 0, route: r1.path.map((i) => G.N[i]), route2: r2.path.map((i) => G.N[i]), pay: Math.round(Math.min(4000, 400 + Math.round(Math.max(100, Math.min(1500, dist)) * 3)) * TAR[tar].m) };
    nav = null; jobText(); AU.coin(); X.toast(tar === "food" ? `🍲 Buyurtma: «${pname}»dan olib keting` : "🙋 Yo'lovchi kutyapti — sariq nur tomonga");
  }
  const jtg = () => (job.stage === "pick" ? job.pick : job.dest);
  function jobText() { if (!job) return; const f = job.tar === "food", d = Math.round(Math.hypot(jtg()[0] - me.x, jtg()[1] - me.z));
    HUD.set("hJob", job.stage === "pick" ? (f ? `🍲 «${esc(job.pname)}»dan buyurtmani oling · ${d} m` : `🙋 Yo'lovchini oling · ${d} m`) : `${f ? "🍲 Mijozga eltib bering" : "👤 Yo'lovchi"}: «${esc(job.name)}» · ${d} m · ~${fmt(job.pay)} 🪙`, true); }
  function bal() { HUD.set("hBal", "🪙 " + fmt(X.bal())); }

  // --- yo'l harakati ---
  function spawnAt(c, lo, hi) { const n = G.far(G.near(me.x, me.z), lo, hi); const from = n >= 0 ? n : Math.floor(Math.random() * G.N.length); const nb = G.adj[from]; if (!nb.length) return false; const to = nb[Math.floor(Math.random() * nb.length)][0];
    c.x = G.N[from][0]; c.z = G.N[from][1]; c.a = Math.atan2(G.N[to][0] - c.x, G.N[to][1] - c.z); c.v = 0; TR.ai(G, c, from, to); return true; }
  function spawnTraffic() {
    const n = (Q[S.q] || Q.orta).n, kinds = ["c1", "c2", "taxi", "c3", "c4", "c5", "c2"]; cars.forEach((c) => X.E.setLayer(c.layer, {})); cars = [];
    for (let i = 0; i < n; i++) { const c = CAR.mk(kinds[i % kinds.length], 0, 0); c.layer = "t" + i; spawnAt(c, 40, 260); setLayer(c.layer, c.kind); cars.push(c); }
    // 🚌 shahar avtobusi: sekinroq, bekatlarda to'xtaydi
    { const b = CAR.mk("c1", 0, 0); b.kind = "bus"; b.bus = true; b.layer = "tb"; spawnAt(b, 60, 280); setLayer("tb", "bus"); cars.push(b); }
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
      const nx = p.x + Math.sin(p.a) * p.v * dt, nz = p.z + Math.cos(p.a) * p.v * dt; if (!hitW(nx, nz) && !carHit(me, nx, nz)) { p.x = nx; p.z = nz; }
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

  // 🚏 bekatlar va 🚌 avtobus modellari (Code'da yasalgan)
  let stops = [];
  async function loadBus() { if (S.busG === undefined) { S.busG = null; UY.glb.load("/models/avtobus.glb?v=1", { tex: "bus_", E: X.E, len: 12 }).then((r) => { if (r && !r.err) { S.busG = r; if (S.on && cars.some((c) => c.bus)) setLayer("tb", "bus"); } }); }
    if (S.stopG === undefined) { S.stopG = null; UY.glb.load("/models/bekat.glb?v=1", { tex: "bek_", E: X.E, keepScale: true }).then((r) => { if (r && !r.err) { S.stopG = r; if (S.on) placeStops(); } }); } }
  function placeStops() { stops = []; let acc = 0, side = 1;
    for (const g of segs2d) { if (!g[5] || g[7]) continue; const dx = g[2] - g[0], dz = g[3] - g[1], l = Math.hypot(dx, dz); if (l < 1) continue; acc += l; if (acc < 330 || l < 44) continue; acc = 0; side = -side;
      const w = g[4] / .9, sw = w >= 12 ? 3.4 : 2.4, rx = -dz / l * side, rz = dx / l * side, mx = g[0] + dx * .5, mz = g[1] + dz * .5, o = w / 2 + .25 + sw * .55;
      const st = { x: mx + rx * o, z: mz + rz * o, a: Math.atan2(-rx, -rz), rx: mx + rx * (w / 4), rz: mz + rz * (w / 4), dir: side > 0 ? [dx / l, dz / l] : [-dx / l, -dz / l] };
      if (Math.hypot(st.x - me.x, st.z - me.z) < 1200) stops.push(st); if (stops.length >= 24) break; }
    X.E.setLayer("stop", S.stopG ? S.stopG.body : {}); X.E.inst.stop = S.stopG ? stops.map((t) => { const c = Math.cos(t.a), sn = Math.sin(t.a); return new Float32Array([c, 0, -sn, 0, 0, 1, 0, 0, sn, 0, c, 0, t.x, 0, t.z, 1]); }) : [];
  }
  function hitW(x, z) { if (X.hit(x, z)) return true; const g = S.stopG; if (g && g.size) for (const t of stops) { const dx = x - t.x, dz = z - t.z, c = Math.cos(t.a), sn = Math.sin(t.a); if (Math.abs(dx * c - dz * sn) < g.size[0] / 2 && Math.abs(dx * sn + dz * c) < g.size[2] / 2) return true; } return false; }
  function busStep(dt) { for (const b of cars) { if (!b.bus) continue; b.maxV = Math.min(b.maxV || 7, 7.5); if (b.stopT > 0) { b.stopT -= dt; b.stopL = 0; continue; }
      for (const t of stops) { if (t === b.lastStop || Math.hypot(t.rx - b.x, t.rz - b.z) > 7) continue; const hx = Math.sin(b.a), hz = Math.cos(b.a); if (hx * t.dir[0] + hz * t.dir[1] < .5) continue; b.stopT = 6; b.lastStop = t; b.stopL = 0; break; } } }
  // 🚦 svetoforlar: katta chorrahalarda, ikki yo'nalish navbatma-navbat
  function halfW(x, z) { let w = 0, bd = 2; for (const g of segs2d) { const dx = g[2] - g[0], dz = g[3] - g[1], t = Math.max(0, Math.min(1, ((x - g[0]) * dx + (z - g[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(g[0] + dx * t - x, g[1] + dz * t - z); if (d < bd) { bd = d; w = g[4] / .9 / 2; } } return w; }
  function placeLights() {
    lights = []; if (!und) { und = G.N.map(() => new Set()); G.adj.forEach((l, u) => l.forEach(([v]) => { und[u].add(v); und[v].add(u); })); }
    const geos = {}, Gm = (m) => geos[m] || (geos[m] = new U3.Geo()), max = S.q === "past" ? 5 : 9;
    const cand = []; for (let n = 0; n < G.N.length; n++) { if (und[n].size < 3) continue; const d = Math.hypot(G.N[n][0] - me.x, G.N[n][1] - me.z); if (d < 700) cand.push([d, n]); } cand.sort((a, b) => a[0] - b[0]);
    for (const [, n] of cand) { if (lights.length >= max) break; const [x, z] = G.N[n]; if (lights.some((L) => Math.hypot(L.x - x, L.z - z) < 110) || radars.some((r) => Math.hypot(r.x - x, r.z - z) < 30)) continue;
      const ap = [], base = null; let b0 = null;
      for (const v of und[n]) { const dx = G.N[v][0] - x, dz = G.N[v][1] - z, l = Math.hypot(dx, dz) || 1; if (l < 6) continue; const a = Math.atan2(dx, dz); if (b0 == null) b0 = a; const ux = dx / l, uz = dz / l;
        const lat = Math.max(6.2, halfW(x + dx * .5, z + dz * .5) + .7), px = x + ux * 8 + uz * lat, pz = z + uz * 8 - ux * lat; ap.push({ v, ux, uz, px, pz, g: Math.abs(Math.cos(a - b0)) > .7 ? 0 : 1 });
        Gm("iron").cyl(px, 0, pz, .1, .08, 4.6, 6, [.16, .17, .19, 0]); Gm("iron").box(px - ux * .2, 4.1, pz - uz * .2, .34, 1.05, .3, Math.atan2(-ux, -uz), [.08, .08, .09, 0], 1); }
      if (ap.length < 3) continue; lights.push({ n, x, z, ap, off: Math.random() * 30, prevD: 1e9 }); }
    X.E.setLayer("tlight", geos);
  }
  function lstate(L, g) { const t = (S.t + L.off) % 30, u = g ? (t + 15) % 30 : t; return u < 12 ? "g" : u < 15 ? "y" : "r"; }
  const LC = { g: [.15, 1.2, .35], y: [1.3, .8, .1], r: [1.4, .12, .08] };
  function lightsStep() {
    for (const c of cars) c.stopL = null; if (taxi && !taxi.mine) taxi.stopL = null;
    for (const L of lights) { const dP = Math.hypot(me.x - L.x, me.z - L.z);
      // AI: qizil/sariqda chiziq oldida to'xtaydi
      for (const c of [...cars, ...(taxi && !taxi.mine ? [taxi] : [])]) { if (c.to !== L.n || (c === pol && chase)) continue; const a = L.ap.find((q) => q.v === c.from); if (!a) continue; const st = lstate(L, a.g), d = Math.hypot(c.x - L.x, c.z - L.z); if (st === "g" || d > 34 || d < 9) continue; if (st === "y" && d < 14) continue; c.stopL = Math.max(0, (d - 11) * .8); }
      // o'yinchi: qizilda chorraha markaziga kirsa — jarima
      if (S.mode === "car" && dP < 7 && L.prevD >= 7 && Math.abs(me.v) * 3.6 > 8 && S.viol) { const qx = (L.prevX - L.x), qz = (L.prevZ - L.z), ql = Math.hypot(qx, qz) || 1; let best = null, bd = -2; for (const a of L.ap) { const dd = (a.ux * qx + a.uz * qz) / ql; if (dd > bd) { bd = dd; best = a; } }
        if (best && bd > .6 && lstate(L, best.g) === "r") fine("🚦 Qizil chiroqqa o'tdingiz", 0, "red"); }
      if (dP >= 7) { L.prevX = me.x; L.prevZ = me.z; } L.prevD = dP; }
  }
  function limCls() { const L = HUD.el("hLim"); if (L) L.classList.toggle("offv", !S.viol); }
  // ☰ Yana: burilish chiroqlari, avariya, signal, qo'l tormozi, fara, ishora
  function more(force) {
    if (!force && document.querySelector(".hud .pop")) return HUD.pop(null);
    const b = (k, i, t, on, cl) => `<button data-m="${k}" class="${on ? "on" : ""} ${cl || ""}">${i}<span>${t}</span></button>`;
    HUD.pop(b("sigL", "⬅️", "Chap", S.sig === -1) + b("hazard", "⚠️", "Avariya", S.sig === 2, "red") + b("sigR", "➡️", "O'ng", S.sig === 1) + b("hand", "🅿️", "Qo'l t.", S.hand)
      + b("light", "💡", "Fara", S.fara) + b("beam", "🔦", "Ishora") + b("horn", "📯", "Signal") + b("jobs", "💼", "Ish") + b("chat", "💬", "Chat") + b("map", "🗺", "Xarita") + b("city", "🏙", "Toshkent") + b("fix", "🔧", "Ta'mir" + (S.dmg >= 1 ? " " + Math.round(S.dmg) + "%" : "")) + b("unstuck", "↺", "Yo'lga") + b("x", "✖️", "Yopish")).onclick = (e) => { const t = e.target.closest("[data-m]"); if (!t) return; const k = t.dataset.m; if (k === "x") return HUD.pop(null); act(k); if (k !== "map" && k !== "jobs" && k !== "city" && k !== "chat" && k !== "fix") more(true); };
  }
  // 🌆 do'stlar bilan bitta shahar: boshqa o'yinchilar real vaqtda (city/ server). ID yuborilmaydi — faqat ism.
  const MP = { ws: null, peers: new Map(), log: [], room: "", st: 0, try: 0, lay: {}, peds: [] };
  function mpRoom() { if (!me && !ped) return ""; const P = S.mode === "car" ? me : ped, [la, lo] = X.toLL(P.x, P.z); return `c${Math.floor(la / .03)}_${Math.floor(lo / .03)}`; }
  function mpConn() { const U = X.mpURL && X.mpURL(); if (!U || !X.init || !X.init()) return; const room = mpRoom(); if (!room) return;
    if (MP.ws && MP.room === room && MP.ws.readyState <= 1) return; if (MP.ws) try { MP.ws.onclose = null; MP.ws.close(); } catch (e) {} MP.peers.clear(); MP.room = room; MP.try++;
    let ws; try { ws = new WebSocket(U.replace(/^http/, "ws").replace(/\/$/, "") + `/ws?room=${room}&init=${encodeURIComponent(X.init())}`); } catch (e) { return; } MP.ws = ws;
    ws.onmessage = (e) => { let d; try { d = JSON.parse(e.data); } catch (er) { return; }
      if (d.t === "hi") { MP.try = 0; for (const p of d.list || []) mpUp(p); X.toast(`🌆 Shaharda: ${d.list.length + 1} kishi`); }
      else if (d.t === "p") mpUp(d); else if (d.t === "bye") MP.peers.delete(d.s);
      else if (d.t === "c") { MP.log.push([d.n, d.txt]); if (MP.log.length > 30) MP.log.shift(); const p = MP.peers.get(d.s); if (p) bub(d.txt.slice(0, 60), p); if (d.s !== MP.me) X.toast(`💬 ${d.n}: ${d.txt}`); if (document.querySelector(".sheet [data-chat]")) chat(); } if (d.t === "hi") MP.me = d.me; };
    ws.onclose = () => { MP.ws = null; MP.peers.clear(); }; }
  function mpUp(d) { const [x, z] = X.toXZ(d.la, d.lo); let p = MP.peers.get(d.s); if (!p) { p = { x, z, a: d.a, y: 0 }; MP.peers.set(d.s, p); } Object.assign(p, { n: d.n, tx: x, tz: z, ta: d.a, v: d.v, m: d.m, k: d.k, c: d.c, seen: S.t }); }
  function mpStep(dt) { const U = X.mpURL && X.mpURL(); if (!U) return; MP.st -= dt;
    if (MP.st <= 0) { MP.st = .25; if (!MP.ws || MP.room !== mpRoom()) { if (S.t > (MP.next || 0)) { MP.next = S.t + Math.min(30, 2 + MP.try * 3); mpConn(); } }
      else if (MP.ws.readyState === 1) { const P = S.mode === "car" ? me : ped, [la, lo] = X.toLL(P.x, P.z), t = tune(); MP.ws.send(JSON.stringify({ t: "p", la, lo, a: P.a, v: P.v || 0, m: S.mode === "car" ? "car" : "ped", k: S.gar.sel, c: t.col >= 0 ? TCOL[t.col][0] : "" })); } }
    const E = X.E, L = {}; MP.peds = []; for (const [s, p] of MP.peers) { if (S.t - p.seen > 8) { MP.peers.delete(s); continue; } const f = Math.min(1, dt * 8); p.x += (p.tx - p.x) * f; p.z += (p.tz - p.z) * f; let da = p.ta - p.a; da = Math.atan2(Math.sin(da), Math.cos(da)); p.a += da * f;
      if (p.m !== "car") { const q = p.pd || (p.pd = UY.ped.mk(p.x, p.z, p.a)); q.x = p.x; q.z = p.z; q.a = p.a; q.v = p.v || 0; q.run = q.v > 3; q.ph += q.v * dt * 2.6; MP.peds.push(q); continue; }
      const k = p.k === "s0" || !p.k ? "player" : p.k, ly = "mp_" + k; if (!MP.lay[ly]) { MP.lay[ly] = 1; setLayer(ly, k); }
      const c = Math.cos(p.a), sn = Math.sin(p.a); (L[ly] = L[ly] || { m: [], t: [] }).m.push(new Float32Array([c, 0, -sn, 0, 0, 1, 0, 0, sn, 0, c, 0, p.x, 0, p.z, 1])); L[ly].t.push(p.c ? [...hex3(p.c), -1] : [1, 1, 1, 0]); }
    for (const ly in MP.lay) { E.inst[ly] = L[ly] ? L[ly].m : []; E.tint[ly] = L[ly] ? L[ly].t : null; } mpTags(); }
  function mpTags() { let box = document.getElementById("mpTags"); if (!box) { box = document.createElement("div"); box.id = "mpTags"; box.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:5"; document.body.appendChild(box); }
    let h = ""; for (const [, p] of MP.peers) { const q = X.E.project([p.x, p.m === "car" ? 2 : 2.1, p.z]); if (!q || q[2] > 120) continue; h += `<div style="position:absolute;left:${q[0]}px;top:${q[1]}px;transform:translate(-50%,-100%);background:rgba(0,0,0,.55);color:#fff;font:600 12px system-ui;padding:2px 7px;border-radius:8px;white-space:nowrap">${esc(p.n || "")}</div>`; } box.innerHTML = h; }
  function chat() { const on = MP.ws && MP.ws.readyState === 1, U = X.mpURL && X.mpURL();
    const sh = HUD.sheet(`<h3 data-chat>💬 Shahar chati</h3><p style="font-size:13px;opacity:.8">${!U ? "Shahar serveri hali ulanmagan." : on ? `Yoningizda: ${MP.peers.size} o'yinchi. Xabar shu hududdagi hammaga boradi.` : "Ulanmoqda…"}</p>
      <div style="max-height:30vh;overflow:auto;font-size:14px;margin-bottom:8px">${MP.log.map(([n, t]) => `<div style="margin:3px 0"><b>${esc(n)}:</b> ${esc(t)}</div>`).join("") || "<i style=\"opacity:.6\">Hali xabar yo'q</i>"}</div>
      <div style="display:flex;gap:6px"><input id="mpIn" maxlength="160" placeholder="Xabar yozing…" style="flex:1;padding:10px;border-radius:10px;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:16px"><button data-send style="flex:none;width:auto;padding:10px 14px">Yuborish</button></div><button class="cl">Yopish</button>`);
    const inp = sh.querySelector("#mpIn"), send = () => { const v = inp.value.trim(); if (!v || !on) return; MP.ws.send(JSON.stringify({ t: "c", txt: v })); inp.value = ""; };
    inp.onkeydown = (e) => { e.stopPropagation(); if (e.key === "Enter") send(); }; inp.onkeyup = (e) => e.stopPropagation();
    sh.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.classList.contains("cl")) return HUD.sheet(null); if (b.dataset.send !== undefined) send(); }; }
  // ↺ tiqilib qolganda: eng yaqin yo'lga qaytarish
  function unstuck() { if (S.mode !== "car") return; const n = G.near(me.x, me.z); if (n < 0) return; const nb = G.adj[n][0] || [...und[n]].map((v) => [v])[0]; const B = nb ? G.N[nb[0]] : null; const [x, z] = nb ? TR.laneP(G, nb[0], n, G.lo(nb[0], n)) : G.N[n];
    me.x = x; me.z = z; if (B) me.a = me.h = Math.atan2(x - B[0], z - B[1]); me.v = 0; S.rev = false; S.stuckT = 0; HUD.set("hCtx", "", false); X.hap("medium"); X.toast("↺ Yo'lga qaytdingiz"); }

  // --- tugmalar ---
  // 💥 urilish: shikast to'planadi (tezlik pasayadi), Yana → 🔧 Ta'mir — o'yin tangasiga
  try { S.dmg = Math.min(100, +localStorage.getItem("uy_dmg") || 0); } catch (e) { S.dmg = 0; }
  function hurt(k) { if (S.mode !== "car" || me.layer !== "car") return; const was = S.dmg || 0; S.dmg = Math.min(100, was + Math.min(18, (k - 3) * 1.3)); try { localStorage.setItem("uy_dmg", S.dmg.toFixed(1)); } catch (e) {}
    if (Math.floor(S.dmg / 10) > Math.floor(was / 10)) { HUD.set("hWarn", `💥 Mashina shikastlandi: ${Math.round(S.dmg)}% · Ta'mirlash: ${Math.round(S.dmg) * 50} tanga`, true); msgT = 3.5; } }
  async function fixCar(go) { const d = Math.round(S.dmg || 0); if (d < 1) return X.toast("🔧 Mashina butun"); if (S.mode !== "car" || me.layer !== "car") return X.toast("O'z mashinangizda bo'ling");
    if (!go) { HUD.sheet(`<h3>🔧 Ta'mirlash</h3><p>Shikast: <b>${d}%</b>. Tezlik ${Math.round(d / 2.6)}% ga kamaygan.</p><button class="go" data-fix>🔧 Ta'mirlash — ${d * 50} tanga</button><button class="go2" data-x>Keyinroq</button>`).onclick = (e) => { if (e.target.closest("[data-fix]")) fixCar(1); else if (e.target.closest("[data-x]")) HUD.sheet(null); }; return; }
    const r = await X.api("uy_garage", { act: "fix", dmg: d }); if (!r || r.msg) return X.toast((r && r.msg) || "Xato"); S.dmg = 0; try { localStorage.setItem("uy_dmg", "0"); } catch (e) {} if (r.me) { X.setMe(r.me); bal(); AU.coin(); } HUD.sheet(null); X.toast(`✅ Mashina tuzatildi (−${r.cost} tanga)`); X.hap("medium"); }
  function act(a, v) {
    const E = X.E;
    if (a === "fix") return fixCar();
    if (a === "touch") return AU.init();
    if (a === "exit") return stop();
    if (a === "out") { if (S.mode !== "car") return ctx(); if (Math.abs(me.v) > 2) return X.toast("🛑 Avval to'xtang"); const p = CAR.w(me, 1.45, 0, .2); ped = UY.ped.mk(p[0], p[2], me.a); S.mode = "foot"; me.v = 0; S.cam = "out"; S.cy = 0; S.cp = .22; S.camA = me.a; HUD.foot(true); HUD.set("hCam", "🎥"); X.hap("medium"); return; }
    if (a === "jump") { if (S.mode === "foot" && ped.y === 0) { ped.vy = 4.4; X.hap(); } return; }
    if (a === "hello") { if (S.mode === "foot") { ped.wave = 1.6; bub("👋"); X.hap(); let b = null, bd = 8; for (const n of npcs) { const d = Math.hypot(n.x - ped.x, n.z - ped.z); if (d < bd) { bd = d; b = n; } } if (b) { b.talk = 2.2; b.wave = 1.6; setTimeout(() => bub(SALOM[Math.floor(Math.random() * SALOM.length)], b), 450); } } else AU.horn(); return; }
    if (a === "gear") { S.gear = v; X.hap(); return; }
    if (a === "light") { S.fara = !S.fara; const b = HUD.el("hSet").closest(".hud").querySelector('[data-a="light"]'); b.classList.toggle("off", !S.fara); X.hap(); return; }
    if (a === "cam") { const L = ["out", "side", "in", "free"], i = (L.indexOf(S.cam) + 1) % L.length; S.cam = L[i]; if (S.cam === "free") { S.fd = 40; S.fy = E.cam.yaw; S.fp = .7; } HUD.set("hCam", ["🎥", "↔️", "🪑", "🕊"][i]); return X.toast({ out: "🎥 Tashqi kamera", side: "↔️ Yon kamera", in: "🪑 Salon ko'rinishi", free: "🕊 Erkin kamera — barmoq bilan aylantiring" }[S.cam]); }
    if (a === "set") return settings();
    if (a === "more") return more();
    if (a === "chat") { HUD.pop(null); return chat(); }
    if (a === "map") { HUD.pop(null); return bigMap(); }
    if (a === "close") { HUD.pop(null); HUD.sheet(null); return; }
    if (a === "lim") { S.viol = !S.viol; try { localStorage.setItem("uy_viol", S.viol ? "1" : "0"); } catch (_) {} limCls(); X.hap(); return X.toast(S.viol ? "🚦 Qoidabuzarliklarni qayd etish: YOQILGAN" : "😌 Qoidabuzarliklarni qayd etish: O'CHIRILGAN — jarima va radar yo'q"); }
    if (a === "sigL" || a === "sigR" || a === "hazard") { const v = a === "sigL" ? -1 : a === "sigR" ? 1 : 2; S.sig = S.sig === v ? 0 : v; S.sigT = 0; X.hap(); return; }
    if (a === "hand") { S.hand = !S.hand; X.hap("medium"); return; }
    if (a === "beam") { S.beam = .6; X.hap(); return; }
    if (a === "horn") { AU.horn(); return; }
    if (a === "nitro1") { HUD.held.nitro = 1; setTimeout(() => (HUD.held.nitro = 0), 1500); return; }
    if (a === "salon") { if (S.mode !== "car") return; S.cam = S.cam === "in" ? "out" : "in"; HUD.set("hCam", S.cam === "in" ? "🪑" : "🎥"); return; }
    if (a === "unstuck") return unstuck();
    if (a === "jobs") { HUD.pop(null); return jobs(); }
    if (a === "city") { HUD.pop(null); if (job) return X.toast("Avval buyurtmani tugating"); return X.travel(X.inCity && X.inCity() ? "home" : "city"); }
    if (a === "garage") { HUD.pop(null); return garage(); }
    if (a === "ctx" && S.stuckT > 2.2 && S.mode === "car") return unstuck();
    if (a === "ctx") return ctx();
    if (a === "find") return find();
  }
  function settings() {
    const E = X.E, inTaxi = taxi && taxi.mine;
    HUD.sheet(`<h3>⚙️ Sozlamalar va ishlar</h3>
<div class="it"><div style="font-size:28px">🧑‍💼</div><div><b>Hayotim</b><small>Kasb tanlash va o'z biznesingiz · har soat daromad</small></div><button data-s="life">Ochish</button></div><div class="it"><div style="font-size:28px">💼</div><div><b>Taksi va yetkazish</b><small>Tejamkor, Komfort, Premium, ovqat yetkazish · kuniga 15 ta</small></div><button data-s="jobs">Ochish</button></div>
${X.inCity && X.inCity() ? `<div class="it"><div style="font-size:28px">🏡</div><div><b>Mahallamga qaytish</b><small>Oqoltin xaritasiga qaytasiz</small></div><button data-s="home">Qaytish</button></div>` : `<div class="it"><div style="font-size:28px">🏙</div><div><b>Toshkentga borish</b><small>Shahar markazi, mashhur binolar xaritada</small></div><button data-s="city">Borish</button></div>`}
<div class="it"><div style="font-size:28px">🇺🇿</div><div><b>Viloyatlar</b><small>Barcha tuman, shahar va mahallalar — haqiqiy ko'chalar</small></div><button data-s="vil">Ochish</button></div>
<div class="it"><div style="font-size:28px">🚗</div><div><b>Garaj</b><small>${curCar().n} · yangi mashinalar o'yin tangasiga</small></div><button data-s="gar">Ochish</button></div>
${inTaxi ? `<div class="it"><div style="font-size:28px">🚗</div><div><b>O'z mashinamga qaytish</b><small>Taksini qoldirib, mashinangizga o'tasiz</small></div><button data-s="back">O'tish</button></div>` : ""}
<div class="it"><div style="font-size:28px">🚦</div><div><b>Qoidabuzarliklarni qayd etish</b><small>Jarima tangadan yechiladi: tezlik 250, qarama-qarshi 400, qizil 500 🪙. Tezlik belgisini bosib o‘chirsa bo‘ladi</small></div><button data-s="viol" style="${S.viol ? "" : "background:#4b5563"}">${S.viol ? "Yoqilgan" : "O'chirilgan"}</button></div>
<div class="g2"><button data-s="tod">${["☀️ Kunduz", "🌆 Kechqurun", "🌙 Tun"][E.tod || 0]}</button><button data-s="wx">${E.weather === "rain" ? "🌧 Yomg'ir" : E.weather === "snow" ? "❄️ Qor" : "🌤 Ochiq havo"}</button>
<button data-s="q">⚙️ Sifat: ${QN[S.q] || QN.orta}</button><button data-s="snd">${AU.on ? "🔊 Tovush" : "🔇 Tovush"}</button>
<button data-s="ctrl">🎮 ${S.ctrl === "btn" ? "Tugmalar" : "Joystik"}</button><button data-s="flip">🔄 Modelni burish</button><button data-s="exit" class="ex">🚪 O'yindan chiqish</button></div><button class="cl">Yopish</button>`).onclick = (e) => {
      const b = e.target.closest("button"); if (!b) return; const k = b.dataset.s; if (!k) return HUD.sheet(null);
      if (k === "vil") return vils(); if (k === "city" || k === "home") { if (job) return X.toast("Avval buyurtmani tugating"); HUD.sheet(null); return X.travel(k); } if (k === "jobs") return jobs(); if (k === "life") return life(); if (k === "gar") return garage(); if (k === "taxi") { HUD.sheet(null); return taxiBtn(); } if (k === "back") { HUD.sheet(null); return backToMine(); } if (k === "exit") { HUD.sheet(null); return stop(); }
      if (k === "tod") { const t = ((E.tod || 0) + 1) % 3; S.clock = [720, 1110, 1320][t]; tod(t); }
      if (k === "wx") { E.weather = { clear: "rain", rain: "snow", snow: "clear" }[E.weather] || "clear"; AU.weather(E.weather === "rain"); E.dirty = true; }
      if (k === "q") { S.q = { past: "orta", orta: "yuqori", yuqori: "past" }[S.q] || "orta"; try { localStorage.setItem("uy_q", S.q); } catch (_) {} applyQ(); spawnTraffic(); }
      if (k === "snd") AU.toggle();
      if (k === "viol") act("lim");
      if (k === "ctrl") { S.ctrl = S.ctrl === "btn" ? "joy" : "btn"; try { localStorage.setItem("uy_ctrl", S.ctrl); } catch (_) {} HUD.btn(S.ctrl === "btn"); }
      if (k === "flip") { let f = false; try { f = localStorage.getItem("uy_flip") !== "1"; localStorage.setItem("uy_flip", f ? "1" : "0"); } catch (_) {} if (S.glb) { S.glb = undefined; loadGlb(); } else X.toast("🔄 Model fayli yuklanganda qo'llanadi"); }
      settings(); };
  }
  function street() { let b = null, bd = 1e9; for (const g of segs2d) { if (Math.min(g[0], g[2]) > me.x + 40 || Math.max(g[0], g[2]) < me.x - 40 || Math.min(g[1], g[3]) > me.z + 40 || Math.max(g[1], g[3]) < me.z - 40) continue;
      const dx = g[2] - g[0], dz = g[3] - g[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((me.x - g[0]) * dx + (me.z - g[1]) * dz) / l2)), d = Math.hypot(g[0] + dx * t - me.x, g[1] + dz * t - me.z); if (d < bd) { bd = d; b = g; } }
    const pn = X.placeAt ? X.placeAt(me.x, me.z) : ""; HUD.set("hSt", "📍 " + (b && bd < 30 ? esc(b[6]) + (pn ? " · " + pn : "") : pn || "Mahalla ichi") + (b && bd < 30 && b[7] ? " · ⛔ bir tomonlama" : ""));
    const on = b && bd < 12 && S.mode === "car", L = HUD.el("hLim"); if (L) { L.style.display = on ? "" : "none"; if (on) L.textContent = b[8]; }
    if (!on) { S.overT = 0; return; } const now = S.t * 1000, kmh = Math.abs(me.v) * 3.6;
    // tezlik chegarasi: 10 km/soatdan ko'p oshsa 2 soniyadan keyin jarima
    if (kmh > b[8] + 10) { if (!S.overT) S.overT = now; L.classList.add("over"); if (S.viol && now - S.overT > 2000 && now > S.fineCd) { S.fineCd = now + 9000; fine(`🚦 Tezlik oshirildi: ${Math.round(kmh)} km/soat (chegara ${b[8]})`, 0, "speed"); } }
    else { S.overT = 0; L.classList.remove("over"); }
    // bir tomonlama yo'lda qarama-qarshi yurish
    if (b[7] && Math.abs(me.v) > 2) { const dx = (b[2] - b[0]) * b[7], dz = (b[3] - b[1]) * b[7], l = Math.hypot(dx, dz) || 1, sg = Math.sign(me.v), dot = (Math.sin(me.h || me.a) * dx + Math.cos(me.h || me.a) * dz) / l * sg;
      if (dot < -.35) { HUD.set("hWarn", "⛔ Bir tomonlama yo'l<br><small>Qarama-qarshi ketyapsiz</small>", true); msgT = 2; if (S.viol && now > S.owCd) { S.owCd = now + 12000; fine("⛔ Bir tomonlama yo'lda qarama-qarshi harakat", 0, "oneway"); } } } }
  // jarima: o'yin tangasidan yechiladi (tezlik 250, bir tomonlama 400, qizil chiroq 500)
  function fine(why, sum, kind) { S.fineN++; HUD.set("hWarn", why, true); msgT = 3.5; AU.radar(); X.hap("heavy");
    // jarima o'yin tangasidan yechiladi (server hisoblaydi)
    X.api("uy_fine", { kind }).then((r) => { if (!r || !r.ok) return; S.fines += r.take || 0; if (r.me) { X.setMe(r.me); bal(); } HUD.set("hFine", `🧾 −${fmt(S.fines)} 🪙 · ${S.fineN}`, true); if (r.take) HUD.set("hWarn", `${why}<br><small>Jarima: −${fmt(r.take)} 🪙</small>`, true); }); }
  function stars() { HUD.set("hStars", "★".repeat(S.stars) + `<i>${"★".repeat(5 - S.stars)}</i>`); }
  function bub(t, o) { const el = HUD.bubble(t, -99, -99); bubbles.push({ el, t: 2.2, o }); }
  function find() {
    const tg = job ? jtg() : taxi && !taxi.mine ? [taxi.x, taxi.z] : X.homeXZ(); if (!tg) return X.toast("🔎 Hozircha qidiradigan narsa yo'q");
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
    job = { tar: "eco", stage: "go", dest, name, dist, t: 0, route: r ? r.path.map((i) => G.N[i]) : null, pay: Math.min(4000, 400 + Math.round(Math.max(100, Math.min(1500, dist)) * 3)) };
    HUD.set("hJob", `👤 Yo'lovchi: «${esc(name)}ga olib boring» · ${Math.round(dist)} m · ~${fmt(job.pay)} 🪙`, true); X.toast("📍 Manzil minimapda sariq nuqta"); AU.coin();
  }
  async function arrive() {
    const j = job; job = null; HUD.set("hJob", "⏳ Hisoblanmoqda…", true); me.v = 0; const r = await X.api("uy_job", { act: "done" });
    if (r.msg) { HUD.set("hJob", "", false); return X.toast(r.msg); }
    X.setMe(r.me); bal(); AU.coin(); X.hap("heavy"); bub("💰"); HUD.set("hJob", `✅ ${j.tar === "food" ? "Ovqat yetkazildi" : "Yo'lovchi tushdi"}: +${fmt(r.reward)} 🪙 · bugun yana ${r.left} ta`, true); setTimeout(() => !job && HUD.set("hJob", "", false), 4500); X.confetti && X.confetti();
  }
  function backToMine() {
    if (!park) return; if (job) { X.api("uy_job", { act: "cancel" }); job = null; HUD.set("hJob", "", false); }
    X.E.setLayer("taxi", {}); X.E.setLayer("taxi_in", {}); X.E.setLayer("park", {}); taxi = null;
    me = CAR.mk("player", park.x, park.z, park.a); me.layer = "car"; applyCar(); X.E.hidden.car_in = S.cam !== "in"; X.E.hidden.car = S.cam === "in"; park = null;
  }

  // 🗺 katta xarita: barmoq bilan surish, +/−, joy qidirish, bosib manzil tanlash
  function navStep() { if (!nav) return; const d = Math.hypot(nav.dest[0] - me.x, nav.dest[1] - me.z); if (d < 18 && S.mode === "car") { nav = null; X.toast("🏁 Manzilga yetib keldingiz!"); AU.coin(); return; }
    if (frame % 45 === 0 && nav.route) { let md = 1e9; for (const p of nav.route) md = Math.min(md, Math.hypot(p[0] - me.x, p[1] - me.z)); if (md > 35) setNav(nav.node, nav.name, true); } }
  function setNav(node, name, quiet) { const r = G.route(G.near(me.x, me.z), node); if (!r) { if (!quiet) X.toast("Bu joyga yo'l topilmadi 🙁"); return false; } nav = { node, name, dest: G.N[node], route: r.path.map((i) => G.N[i]), len: r.len }; return true; }
  function places() { const L = [], seen = new Set(); for (const p of X.pois()) L.push({ name: p.name, x: p.x, z: p.z, k: "📍" }); for (const g of segs2d) { if (seen.has(g[6]) || /^\d+-ko'cha$|^Katta yo'l$/.test(g[6])) continue; seen.add(g[6]); L.push({ name: g[6], x: (g[0] + g[2]) / 2, z: (g[1] + g[3]) / 2, k: "🛣" }); } const h = X.homeXZ(); if (h) L.unshift({ name: "Uyim", x: h[0], z: h[1], k: "🏡" }); return L; }
  function bigMap() {
    if (!mapV) mapV = { sc: .55 }; mapV.cx = me.x; mapV.cz = me.z; mapV.pick = null; const PL = places(), LMK = X.lmAll ? X.lmAll() : [];
    const el = HUD.sheet(`<h3>🗺 Xarita</h3><input class="q" placeholder="🔎 Joy yoki ko'cha nomi…" style="width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;font-size:15px;margin-bottom:6px"><div class="res" style="display:flex;gap:6px;overflow-x:auto;margin-bottom:6px"></div>
<canvas class="bm"></canvas><div class="pick">Xaritani bosing — manzil tanlang. Barmoq bilan suring.</div>
<div class="g2"><button data-z="1.4">➕ Yaqin</button><button data-z=".7">➖ Uzoq</button><button class="go" data-k="go">✅ Yo'lni belgilash</button><button data-k="clr">🧹 Yo'lni o'chirish</button></div><button data-k="vil">🇺🇿 Boshqa viloyatga borish</button><button class="cl">Yopish</button>`);
    const cv = el.querySelector(".bm"), q = el.querySelector(".q"), res = el.querySelector(".res"), info = el.querySelector(".pick"); const R = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); cv.width = R.width * dpr; cv.height = R.height * dpr; const c = cv.getContext("2d");
    const toS = (x, z) => [(x - mapV.cx) * mapV.sc * dpr + cv.width / 2, (z - mapV.cz) * mapV.sc * dpr + cv.height / 2];
    function draw() { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#141a24"; c.fillRect(0, 0, cv.width, cv.height); const k = mapV.sc * dpr; c.setTransform(k, 0, 0, k, cv.width / 2 - mapV.cx * k, cv.height / 2 - mapV.cz * k); c.lineCap = "round";
      const W = cv.width / k / 2 + 30, Hh = cv.height / k / 2 + 30;
      for (const pass of [0, 1]) for (const s of segs2d) { if (Math.max(s[0], s[2]) < mapV.cx - W || Math.min(s[0], s[2]) > mapV.cx + W || Math.max(s[1], s[3]) < mapV.cz - Hh || Math.min(s[1], s[3]) > mapV.cz + Hh) continue; c.strokeStyle = pass ? (s[5] ? "#a3aec0" : "#667086") : "#0a0e14"; c.lineWidth = Math.max(3 / mapV.sc, s[4]) + (pass ? 0 : 2.5 / mapV.sc); c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); c.stroke(); }
      const rt = mapV.pick ? mapV.pick.route : nav && nav.route; if (rt) { c.strokeStyle = mapV.pick ? "#facc15" : "#4ade80"; c.lineWidth = 7 / mapV.sc; c.beginPath(); c.moveTo(rt[0][0], rt[0][1]); for (const p of rt) c.lineTo(p[0], p[1]); c.stroke(); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.font = `${11 * dpr}px sans-serif`; c.textAlign = "center";
      for (const p of PL) { if (p.k === "🛣") continue; const [x, y] = toS(p.x, p.z); if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue; c.fillStyle = p.k === "🏡" ? "#7dffb0" : "#fbbf24"; c.beginPath(); c.arc(x, y, 4 * dpr, 0, 7); c.fill(); if (mapV.sc > .4) { c.fillStyle = "#fde68a"; c.fillText(p.name.slice(0, 22), x, y - 7 * dpr); } }
      for (const Q of LMK) { const [x, y] = toS(Q.x, Q.z), cx = Math.max(16 * dpr, Math.min(cv.width - 16 * dpr, x)), cy = Math.max(16 * dpr, Math.min(cv.height - 16 * dpr, y)), out = cx !== x || cy !== y; c.fillStyle = Q.here ? "#2563eb" : "#475569"; c.strokeStyle = "#fff"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(cx, cy, 11 * dpr, 0, 7); c.fill(); c.stroke(); c.font = `${12 * dpr}px sans-serif`; c.fillText("🏛", cx, cy + 4 * dpr); c.font = `bold ${11 * dpr}px sans-serif`; c.fillStyle = "#bfdbfe"; c.fillText(Q.n.slice(0, 20) + (out ? " →" : ""), cx, cy - 15 * dpr); }
      for (const r of radars) { const [x, y] = toS(r.x, r.z); c.fillStyle = "#dc2626"; c.beginPath(); c.arc(x, y, 3.5 * dpr, 0, 7); c.fill(); }
      const dst = mapV.pick ? mapV.pick.dest : nav && nav.dest; if (dst) { const [x, y] = toS(dst[0], dst[1]); c.fillStyle = "#4ade80"; c.strokeStyle = "#fff"; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(x, y, 9 * dpr, 0, 7); c.fill(); c.stroke(); }
      const P = ped || me, [px, py] = toS(P.x, P.z); c.save(); c.translate(px, py); c.rotate(Math.PI - P.a); c.scale(dpr, dpr); c.fillStyle = "#3b82f6"; c.strokeStyle = "#fff"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -12); c.lineTo(9, 9); c.lineTo(0, 4); c.lineTo(-9, 9); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    function pickAt(x, z, name) { const n = G.near(x, z); if (n < 0) return; const r = G.route(G.near(me.x, me.z), n); if (!r) { info.textContent = "Bu joyga yo'l topilmadi"; return; } let nm = name; if (!nm) { let bd = 90; for (const p of PL) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; nm = p.name; } } }
      mapV.pick = { node: n, name: nm || "Tanlangan joy", dest: G.N[n], route: r.path.map((i) => G.N[i]) }; info.innerHTML = `📍 <b>${esc(mapV.pick.name)}</b> · ${r.len > 1000 ? (r.len / 1000).toFixed(1) + " km" : Math.round(r.len) + " m"} · ~${Math.max(1, Math.round(r.len / 11 / 60))} daqiqa`; draw(); }
    let pts = new Map(), moved = 0, d0 = 0;
    cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener("pointermove", (e) => { const o = pts.get(e.pointerId); if (!o) return; if (pts.size === 2) { pts.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) { mapV.sc = Math.max(.08, Math.min(3, mapV.sc * d / d0)); d0 = d; draw(); } moved = 99; return; }
      const dx = e.clientX - o[0], dy = e.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); mapV.cx -= dx / mapV.sc; mapV.cz -= dy / mapV.sc; pts.set(e.pointerId, [e.clientX, e.clientY]); draw(); });
    cv.addEventListener("pointerup", (e) => { pts.delete(e.pointerId); if (moved < 8 && !pts.size) { const r = cv.getBoundingClientRect(); const hitL = LMK.find((Q) => { let [x, y] = toS(Q.x, Q.z); x = Math.max(16 * dpr, Math.min(cv.width - 16 * dpr, x)); y = Math.max(16 * dpr, Math.min(cv.height - 16 * dpr, y)); return Math.hypot(x / dpr - (e.clientX - r.left), y / dpr - (e.clientY - r.top)) < 22; });
        if (hitL && !hitL.here) { mapV.pick = null; mapV.far = hitL; info.innerHTML = `🏛 <b>${esc(hitL.n)}</b> · 🚇 ${esc(hitL.m)} · <button data-k="far" style="padding:6px 12px;font-size:13px;background:#16a34a;border:0">🚗 Borish</button>`; draw(); return; }
        if (hitL) { pickAt(hitL.x, hitL.z, hitL.n); return; } pickAt(mapV.cx + (e.clientX - r.left - r.width / 2) / mapV.sc, mapV.cz + (e.clientY - r.top - r.height / 2) / mapV.sc); } });
    cv.addEventListener("pointercancel", (e) => pts.delete(e.pointerId));
    q.oninput = () => { const t = q.value.trim().toLowerCase(); res.innerHTML = !t ? "" : PL.filter((p) => p.name.toLowerCase().includes(t)).slice(0, 12).map((p, i) => `<button data-p="${PL.indexOf(p)}" style="flex:none;padding:8px 10px;font-size:13px">${p.k} ${esc(p.name)}</button>`).join("") || `<small style="opacity:.7">Topilmadi</small>`; };
    el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.p) { const p = PL[+b.dataset.p]; mapV.cx = p.x; mapV.cz = p.z; mapV.sc = Math.max(mapV.sc, .7); pickAt(p.x, p.z, p.name); return; }
      if (b.dataset.z) { mapV.sc = Math.max(.08, Math.min(3, mapV.sc * +b.dataset.z)); return draw(); }
      if (b.dataset.k === "go") { if (!mapV.pick) { info.textContent = "Avval xaritadan joy tanlang"; return; } nav = { ...mapV.pick, len: 0 }; HUD.sheet(null); X.toast(`🧭 Yo'l belgilandi: ${nav.name}. Xaritadagi chiziq va yashil nurga ergashing`); X.hap("medium"); return; }
      if (b.dataset.k === "far" && mapV.far) { if (job) return X.toast("Avval buyurtmani tugating"); HUD.sheet(null); return X.travel(mapV.far.key); }
      if (b.dataset.k === "vil") return vils();
      if (b.dataset.k === "clr") { nav = null; mapV.pick = null; info.textContent = "Yo'l o'chirildi"; return draw(); }
      if (b.classList.contains("cl")) HUD.sheet(null); };
    draw();
  }

  // --- har kadr ---
  function carHit(c, x, z) { if (!c) return false; const dx = x - c.x, dz = z - c.z, co = Math.cos(c.a), si = Math.sin(c.a); return Math.abs(dx * co - dz * si) < (c.bus ? 1.4 : 1.15) && Math.abs(dx * si + dz * co) < (c.bus ? 6.1 : 2.45); }
  function hitAll(x, z) { if (hitW(x, z)) return true; if (park && Math.hypot(park.x - x, park.z - z) < 2.3) return true; for (const c of cars) if (c !== me && carHit(c, x, z)) return true; if (taxi && !taxi.mine && taxi !== me && carHit(taxi, x, z)) return true; return false; }
  function step(dt) {
    if (!S.on) return; X.E.simDt = S.mode === "foot" ? 0 : (X.E.simDt || 0) + dt; const E = X.E, j = HUD.joy, wet = E.weather === "rain"; frame++; perf(); S.t += dt; boostCd = Math.max(0, boostCd - dt); try { mpStep(dt); } catch (e) {}
    { const P = S.mode === "car" ? me : ped; if (P && !job && !S.g3 && X.recenter) { const d = Math.hypot(P.x, P.z), fx = P.x + Math.sin(P.a) * 300, fz = P.z + Math.cos(P.a) * 300;
      if (d > 430 && S.t > (S.pfT || 0)) { S.pfT = S.t + 6; X.prefetch(fx, fz); } if (d > 640 && S.t > (S.rcT || 0)) { S.rcT = S.t + 20; X.toast("🛣 Keyingi hudud…"); return X.recenter(P.x + Math.sin(P.a) * 120, P.z + Math.cos(P.a) * 120, P.a); } } }
    // soat: 4 soniya = 1 o'yin daqiqasi
    S.clock = (S.clock + dt * .25) % 1440; const ph = phase(); if (ph !== (E.tod || 0)) tod(ph);
    if (frame % 15 === 0) { HUD.set("hClk", `🕘 ${String(Math.floor(S.clock / 60)).padStart(2, "0")}:${String(Math.floor(S.clock % 60)).padStart(2, "0")}`); street(); }
    const hd = HUD.held, jy = j.y; let gear = S.gear, gas = Math.max(hd.gas || 0, jy > .15 ? jy : 0), brk = Math.max(hd.brk || 0, jy < -.15 && gear !== "R" ? -jy : 0), drift = !!hd.drift;
    if (gear === "D" && jy < -.15 && me.v < .5 && !hd.brk) { gear = "R"; gas = -jy; brk = 0; } if (gear === "R" && jy < -.15) gas = Math.max(gas, -jy);
    // tormoz pedali bilan orqaga: to'xtab, tormozni qo'yib yuborib, qayta bosish
    const pb = hd.brk || 0, still = Math.abs(me.v) < .3;
    if (gear === "D" && S.mode === "car") {
      if (S.rev) { if ((hd.gas || 0) > 0) { if (me.v < -.3) { brk = hd.gas; gas = 0; gear = "R"; } else S.rev = false; } else { gear = "R"; gas = pb; brk = 0; } }
      else { if (still && pb > 0) S.stopB = true; if (S.stopB && pb === 0) { S.stopB = false; S.revArm = true; } if (S.revArm && (hd.gas > 0 || me.v > 1)) S.revArm = false; if (S.revArm && pb > 0 && still) { S.rev = true; S.revArm = false; X.toast("↩️ Orqaga"); } } }
    if (S.hand || hd.hand) { gas = 0; brk = 1; if (Math.abs(me.v) > 3) drift = true; }
    const kl = (hd.left ? 1 : 0) - (hd.right ? 1 : 0);
    me.br = S.mode === "car" && (brk > .05 || S.hand || !!hd.hand) && gear !== "R" ? 1 : 0;
    const inp = { gas, brk, gear, drift, nitro: !!hd.nitro, steer: (kl || -j.x) * (1 - Math.min(.4, Math.abs(me.v) / 70)) };
    // tiqilish: gaz bosilgan, mashina joyida — "Yo'lga qaytish" tugmasi
    if (S.mode === "car" && gas > .5 && Math.abs(me.v) < .6) S.stuckT += dt; else if (Math.abs(me.v) > 2) S.stuckT = 0;
    if (frame % 6 === 0) { const nb = HUD.el("hNit"); if (nb) nb.style.width = Math.round((me.nitro == null ? 1 : me.nitro) * 100) + "%"; }
    if (S.mode === "foot") { me.v = 0; UY.ped.step(ped, j, S.camA + Math.PI + S.cy, !!hd.run, dt, (x, z) => hitW(x, z) || carHit(me, x, z) || cars.some((c) => carHit(c, x, z)) || (taxi && !taxi.mine && carHit(taxi, x, z)) || (park && carHit(park, x, z))); }
    else if (S.g3) { me.v = 0; } else { if (me.spdB) me.spd = me.spdB * (1 - (S.dmg || 0) / 260); const k = CAR.step(me, inp, dt, hitAll, wet); if (k > 4) { S.shake = .35; AU.hit(k); X.hap("heavy"); hurt(k); } }
    // yo'l harakati
    const all = [...cars, me]; if (taxi && !taxi.mine) all.push(taxi); if (ped) all.push({ x: ped.x, z: ped.z, v: 0 }); for (const n of npcs) all.push({ x: n.x, z: n.z, v: 0 });
    for (const c of cars) { if (c === pol && chase) continue; TR.drive(G, c, dt, all); if (Math.hypot(c.x - me.x, c.z - me.z) > 420) spawnAt(c, 140, 300); }
    if (taxi && !taxi.mine) { if (!taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) > 11) TR.drive(G, taxi, dt, all); else { taxi.v = 0; taxi.arrived = true; } }
    // to'qnashuv: o'yinchi vs mashinalar
    for (const c of all) { if (c === me) continue; const d = Math.hypot(c.x - me.x, c.z - me.z); if (d < 3) { const kk = Math.abs(me.v - c.v * 0); if (kk > 3) { S.shake = .4; AU.hit(kk); X.hap("heavy"); hurt(kk); } const nx = (me.x - c.x) / (d || 1), nz = (me.z - c.z) / (d || 1); me.x += nx * (3 - d) * .6; me.z += nz * (3 - d) * .6; me.v *= -.3; c.v = 0; } }
    npcStep(dt); { const P = ped || me; UY.ped.draw([...(ped ? [ped] : []), ...MP.peds, ...npcs.filter((n) => Math.abs(n.x - P.x) < 130 && Math.abs(n.z - P.z) < 130)]); }
    radarCheck(dt); chaseStep(dt); lightsStep(); busStep(dt); navStep(); if (frame % 20 === 0) lmCard();
    // qatlamlar
    E.xf[me.layer] = CAR.xf(me); E.xf[me.layer + "_in"] = E.xf[me.layer]; for (const c of cars) E.xf[c.layer] = CAR.xf(c); if (taxi && !taxi.mine) E.xf.taxi = CAR.xf(taxi);
    const inside = S.cam === "in"; E.hidden[me.layer] = inside; E.hidden[me.layer + "_in"] = !inside;
    lightsFx(); camera(dt); AU.engine(me.v, S.mode === "car");
    // kontekst tugmasi
    const near = taxi && !taxi.mine && taxi.arrived && Math.hypot(taxi.x - me.x, taxi.z - me.z) < 20 && Math.abs(me.v) < 3;
    if (S.mode === "foot") HUD.set("hCtx", "🚗 Mashinaga o'tirish", Math.hypot(me.x - ped.x, me.z - ped.z) < 3.4); else if (S.stuckT > 2.2) HUD.set("hCtx", "↺ Yo'lga qaytish", true); else HUD.set("hCtx", "🚕 Taksiga o'tirish", near);
    if (job && Math.hypot(jtg()[0] - me.x, jtg()[1] - me.z) < 15 && Math.abs(me.v) < 3.5 && S.mode === "car") { if (job.stage === "pick") { job.stage = "go"; job.route = job.route2; bub(job.tar === "food" ? "🍲" : "🙋"); X.hap("medium"); AU.coin(); X.toast(job.tar === "food" ? "🍲 Buyurtma olindi — mijozga eltib bering" : "🙋 Yo'lovchi o'tirdi"); jobText(); } else arrive(); }
    if (job && frame % 30 === 0) jobText();
    { const kmh = Math.abs(me.v) * 3.6; HUD.set("hSpd", String(Math.round(kmh))); if (frame % 3 === 0) { const G5 = [0, 18, 34, 52, 74, 999]; let g = 1; while (g < 5 && kmh >= G5[g]) g++; const gl = me.v < -.3 || S.rev ? "R" : S.gear === "P" || S.gear === "N" ? S.gear : "D" + g, rp = me.v < -.3 || g === 0 ? .3 : (kmh - G5[g - 1]) / (G5[g] === 999 ? 60 : G5[g] - G5[g - 1]);
      HUD.set("hGear", gl); const f = Math.max(.12, Math.min(1, .15 + rp * .85)), r = HUD.el("hRpm"); if (r) r.style.width = Math.round(f * 100) + "%"; const ar = HUD.el("hArc"); if (ar) ar.setAttribute("stroke-dashoffset", String(245 - 245 * f * (Math.abs(me.v) < .3 ? .4 : 1))); } }
    if (frame % 4 === 0) { const marks = []; for (const r of radars) marks.push({ x: r.x, z: r.z, c: "#dc2626", r: 7 }); for (const c of cars) marks.push({ x: c.x, z: c.z, c: c === pol ? (chase && frame % 8 < 4 ? "#ff1744" : "#2962ff") : "#cfd8dc", r: 5 });
      if (taxi && !taxi.mine) marks.push({ x: taxi.x, z: taxi.z, c: "#ffd54a", r: 10 }); if (park) marks.push({ x: park.x, z: park.z, c: "#4fc3ff", r: 8 }); const h = X.homeXZ(); if (h) marks.push({ x: h[0], z: h[1], c: "#7dffb0", r: 9 });
      if (job) marks.push({ x: jtg()[0], z: jtg()[1], c: flashT > 0 && frame % 8 < 4 ? "#fff" : "#ffc107", r: 14 }); { const P = ped || me; if (nav) marks.push({ x: nav.dest[0], z: nav.dest[1], c: "#4ade80", r: 11, t: "★" }); for (const Q of (X.lmIn ? X.lmIn() : [])) marks.push({ x: Q.x, z: Q.z, c: "#60a5fa", r: 9 }); HUD.mini(P.x, P.z, P.a, segs2d, marks, job ? job.route : nav && nav.route); } }
    if (!chase && S.stars > 0) { S.starT += dt; if (S.starT > 20) { S.starT = 0; S.stars--; stars(); } }
    flashT = Math.max(0, flashT - dt); S.beam = Math.max(0, S.beam - dt);
    if (S.sig === -1 || S.sig === 1) { S.sigT += dt; if (S.sigT > 14) S.sig = 0; }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t -= dt; const P = b.o || ped || me, q = E.project(b.o || ped ? [P.x, 2.2 + (P.y || 0) + (2.2 - b.t) * .3, P.z] : CAR.w(me, 0, 2.4 + (2.2 - b.t) * .5, 0)); if (q) { b.el.style.left = q[0] + "px"; b.el.style.top = q[1] + "px"; } b.el.style.opacity = Math.min(1, b.t * 2); if (b.t <= 0) { b.el.remove(); bubbles.splice(i, 1); } }
    E.dirty = true;
  }
  function radarCheck(dt) {
    rcool = Math.max(0, rcool - dt); const kmh = Math.abs(me.v) * 3.6;
    for (const r of radars) { if (S.viol && Math.hypot(r.x - me.x, r.z - me.z) < 16 && kmh > 60 && rcool === 0) { rcool = 6; r.flash = .25; AU.radar(); X.hap("heavy");
      HUD.set("hWarn", `📸 RADAR: ${Math.round(kmh)} km/soat · chegara 60`, true); msgT = 3; S.stars = Math.min(5, S.stars + 1); S.starT = 0; stars(); if (!chase) { chase = { t: 0, near: 0, far: 0 }; pol.v = Math.max(pol.v, 8); AU.siren(true); X.toast("🚨 Militsiya quvyapti!"); } } r.flash = Math.max(0, (r.flash || 0) - dt); }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0 && !chase) HUD.set("hWarn", "", false); }
  }
  function chaseStep(dt) {
    if (!chase) return; chase.t += dt; const d = Math.hypot(pol.x - me.x, pol.z - me.z);
    // to'g'ri o'yinchi tomon, binolarni chetlab
    let want = Math.atan2(me.x - pol.x, me.z - pol.z), da = Math.atan2(Math.sin(want - pol.a), Math.cos(want - pol.a));
    const s = Math.sin(pol.a), co = Math.cos(pol.a); if (hitW(pol.x + s * 4, pol.z + co * 4)) da += 1.2;
    pol.a += Math.max(-2.4 * dt, Math.min(2.4 * dt, da * 4 * dt)); const vmax = d < 8 ? Math.max(0, d - 4) * 2 : 20 + S.stars * 1.6; pol.v += Math.max(-14 * dt, Math.min(7 * dt, vmax - pol.v));
    const nx = pol.x + Math.sin(pol.a) * pol.v * dt, nz = pol.z + Math.cos(pol.a) * pol.v * dt; if (!hitW(nx, nz)) { pol.x = nx; pol.z = nz; } else pol.v *= .3;
    HUD.set("hWarn", `🚨 MILITSIYA QUVYAPTI! · ${Math.round(d)} m`, true);
    if (d < 6.5 && Math.abs(me.v) < 4) chase.near += dt; if (d > 150) chase.far += dt; else chase.far = 0;
    if (chase.near > 1.2) { endChase(); S.stars = 0; stars(); me.v = 0; X.hap("heavy"); X.toast("🚓 PPX to'xtatdi: «Tezlikni oshirmang!» Ogohlantirish berildi"); if (job) { X.api("uy_job", { act: "cancel" }); job = null; HUD.set("hJob", "❌ Buyurtma bekor bo'ldi", true); setTimeout(() => !job && HUD.set("hJob", "", false), 3000); } }
    else if (chase.far > 5 || chase.t > 45) { endChase(); X.toast("😅 PPX'dan qochib qutuldingiz"); }
  }
  function endChase() { chase = null; AU.siren(false); HUD.set("hWarn", "", false); const n = G.near(pol.x, pol.z), nb = G.adj[n][0]; if (nb) TR.ai(G, pol, n, nb[0]); }
  function lightsFx() {
    const E = X.E, dark = (E.tod || 0) > 0 || E.weather === "rain", G2 = [], L = [], fa = S.fara;
    const PL = []; E.mbo = S.mode === "foot" ? null : { x: me.x, y: me.y || 0, z: me.z, a: me.a, w: 1.3, h: 2.4, l: 2.9 };
    const head = (c, big) => { if (!dark) return; for (const sx of [-.62, .62]) G2.push({ p: CAR.w(c, sx, .64, 2.28), c: [1, .95, .82], s: big ? .85 : .8, air: big ? 0 : .035 }); };
    // stop-chiroqlar: tormozda yorqin, tunda doim xira yonadi
    const tail = (c, br) => { if (!dark && !br) return; const k = br ? 1.1 : .5; for (const sx of [-.66, .66]) G2.push({ p: CAR.w(c, sx, .72, -2.3), c: [k, .07 * k, .04 * k], s: br ? .7 : .4 }); };
    if (fa) head(me, true); tail(me, me.br); E.head = { x: me.x, z: me.z, a: me.a, on: dark && fa ? (E.tod === 2 ? 4.6 : 3.4) : 0, br: me.br ? (dark ? 1.7 : .5) : dark ? .42 : 0 };
    E.carS = [me, ...[...cars, ...(taxi && taxi !== me ? [taxi] : []), ...(park ? [park] : [])].filter((c) => Math.abs(c.x - me.x) + Math.abs(c.z - me.z) < 90).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)).slice(0, 5)];
    if (me.nos) for (const sx of [-.4, .4]) G2.push({ p: CAR.w(me, sx, .35, -2.5), c: [.3, .6, 1.6], s: 1.4 + Math.random() * .6 });
    if (me.slip > 9 && E.weather !== "rain") for (const sx of [-.8, .8]) G2.push({ p: CAR.w(me, sx, .3, -1.4), c: [.5, .5, .55], s: 2.5 }); for (const c of cars) if (Math.hypot(c.x - me.x, c.z - me.z) < 160) { const br = c.v < (c.pv == null ? c.v : c.pv) - .03 || c.v < .3; c.pv = c.v; head(c); tail(c, br); if (dark) { PL.push({ x: c.x, z: c.z, a: c.a, w: 2.6, f0: 1, f1: 17, c: [.9, .84, .68] }, { x: c.x, z: c.z, a: c.a, w: 1.7, f0: -6.2, f1: -1.2, c: br ? [.9, .05, .02] : [.32, .02, .01] }); } } if (taxi && !taxi.mine) { head(taxi); tail(taxi, taxi.v < .3); }
    E.dynP = PL;
    // PPX mayoqlari: quvishda qizil/ko'k miltillaydi
    if (chase) { const ph = Math.floor(S.t * 7) % 2; G2.push({ p: CAR.w(pol, -.36, 1.8, -.25), c: ph ? [1, .1, .1] : [.15, .05, .05], s: 3.2 }, { p: CAR.w(pol, .36, 1.8, -.25), c: ph ? [.05, .05, .2] : [.2, .4, 1], s: 3.2 }); L.push({ p: CAR.w(pol, 0, 2.2, 0), c: ph ? [2.4, .2, .2] : [.3, .6, 2.6] }); }
    if (taxi && !taxi.mine) G2.push({ p: CAR.w(taxi, 0, 1.75, -.3), c: [1, .8, .2], s: 1.4 });
    // burilish/avariya chiroqlari
    if (S.sig && S.mode === "car" && Math.floor(S.t * 2.6) % 2 === 0) for (const sx of S.sig === 2 ? [-1, 1] : [-S.sig]) for (const sz of [2.2, -2.2]) G2.push({ p: CAR.w(me, sx * .82, .7, sz), c: [1.3, .65, .05], s: 1 });
    if (S.beam > 0) for (const sx of [-.62, .62]) G2.push({ p: CAR.w(me, sx, .62, 2.3), c: [1.4, 1.35, 1.15], s: 2.4 });
    if (S.hand && S.mode === "car") for (const sx of [-.66, .66]) G2.push({ p: CAR.w(me, sx, .66, -2.25), c: [1.4, .1, .05], s: 1.1 });
    for (const L of lights) if (Math.abs(L.x - me.x) < 220 && Math.abs(L.z - me.z) < 220) for (const a of L.ap) { const st = lstate(L, a.g), y = st === "r" ? 4.45 : st === "y" ? 4.1 : 3.75; G2.push({ p: [a.px - a.ux * .38, y, a.pz - a.uz * .38], c: LC[st], s: 1.25, air: .03 }); }
    if (nav) { const pl = 1 + Math.sin(S.t * 3) * .12; G2.push({ p: [nav.dest[0], 3, nav.dest[1]], c: [.2, 1.2, .4], s: 8 * pl }); }
    for (const r of radars) if (r.flash > 0) G2.push({ p: [r.px, 4.2, r.pz], c: [3, 3, 3], s: 9 });
    if (job) { const pl = 1 + Math.sin(S.t * 4) * .15, T = jtg(); G2.push({ p: [T[0], 2.5, T[1]], c: [1, .75, .1], s: 9 * pl }, { p: [T[0], 7, T[1]], c: [1, .6, .05], s: 5 * pl }); }
    E.dynG = G2; E.dynL = L.slice(0, 3); if (S.g3) { E.dynL.unshift({ p: [S.g3.x, 2.6, S.g3.z], c: [1.6, 1.25, .9], always: 1 }); G2.push({ p: [S.g3.x, 2.75, S.g3.z], c: [1, .85, .6], s: .6 }); }
  }
  function camera(dt) {
    const E = X.E, C = E.cam, k = 1 - Math.exp(-10 * dt);
    if (S.mode === "foot" && ped) { if (ped.v > .6 && performance.now() - S.lastDrag > 1200) { let d = Math.atan2(Math.sin(ped.a - S.camA), Math.cos(ped.a - S.camA)); S.camA += d * Math.min(1, 1.8 * dt); }
      if (performance.now() - S.lastDrag > 2500) S.cy *= Math.pow(.3, dt);
      C.tx += (ped.x - C.tx) * k; C.tz += (ped.z - C.tz) * k; C.ty = 1.5 + ped.y; C.yaw = S.camA + Math.PI + S.cy; C.pitch += (S.cp - C.pitch) * k; C.dist += (S.fd2 + (ped.run ? .8 : 0) - C.dist) * k; C.fov = E.cam.fov0 || C.fov; return; }
    let da = me.a - S.camA; da = Math.atan2(Math.sin(da), Math.cos(da)); S.camA += da * (1 - Math.exp(-4 * dt));
    if (performance.now() - S.lastDrag > 2500) S.cy *= Math.pow(.3, dt);
    if (S.cam === "gar" && S.g3) { if (!document.querySelector(".sheet")) gar3(false); else { if (S.garG && !S.g3.home && !(X.E.inst.gar3 && X.E.inst.gar3.length)) gar3(true); C.tx = S.g3.x; C.tz = S.g3.z; C.ty = .1 + me.y; C.yaw = S.g3.a + .16 + Math.sin(S.t * .25) * .1; C.pitch = .27; C.dist = 7.8; C.fov = 1.05; C.near = 4.4; return; } }
    if (S.cam === "in") { const t = CAR.w(me, -.38 * -1, 1.0, 12); C.tx = t[0]; C.tz = t[2]; C.ty = 1.0 + me.y; C.yaw = me.a + Math.PI + S.cy * .5; C.pitch = .03; C.dist = 11.6; C.fov = 1.1; }
    else if (S.cam === "side") { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.0 + me.y; C.yaw = S.camA + Math.PI / 2 + S.cy; C.pitch += (.16 - C.pitch) * k; C.dist += (8 - C.dist) * k; C.fov = E.cam.fov0 || C.fov; }
    else if (S.cam === "free") { C.tx += (me.x - C.tx) * k; C.tz += (me.z - C.tz) * k; C.ty = 1.3; C.yaw = S.fy; C.pitch = S.fp; C.dist = S.fd; C.fov = E.cam.fov0 || C.fov; }
    else { // GTA uslubidagi kamera: past va yaqin, mashinadan biroz oldinga qaraydi, tezlikda uzoqlashadi va ko'rish burchagi kengayadi
      const sp = Math.abs(me.v), fx = me.x + Math.sin(me.a) * 1.6, fz = me.z + Math.cos(me.a) * 1.6; C.tx += (fx - C.tx) * k; C.tz += (fz - C.tz) * k; C.ty = 1.7 + me.y; C.yaw = S.camA + Math.PI + S.cy; C.pitch += (S.cp - C.pitch) * k;
      C.dist += (S.dist + sp * .14 - C.dist) * k; const f0 = E.cam.fov0 || C.fov; C.fov += (f0 * (1 + Math.min(.22, sp / 120)) - C.fov) * k; }
    if (S.shake > 0) { S.shake -= dt; C.tx += (Math.random() - .5) * S.shake; C.tz += (Math.random() - .5) * S.shake; }
  }
  // kanvasda barmoq: kamerani aylantirish / yaqinlashtirish
  function drag(dx, dy) { S.lastDrag = performance.now(); if (S.cam === "free") { S.fy -= dx * .006; S.fp = Math.min(1.45, Math.max(.08, S.fp + dy * .004)); } else { S.cy -= dx * .006; S.cp = Math.min(.95, Math.max(.06, S.cp + dy * .004)); } }
  function pinch(f) { if (S.mode === "foot") { S.fd2 = Math.max(2.5, Math.min(14, S.fd2 * f)); return; } if (S.cam === "free") S.fd = Math.max(8, Math.min(220, S.fd * f)); else S.dist = Math.max(6, Math.min(40, S.dist * f)); }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  UY.game = { start, stop, step, drag, pinch, get on() { return S.on; }, face(a) { if (me && S.mode === "car") { me.a = me.h = a; S.camA = a; } },
    get dbg() { return { me, taxi, cars, G, job, S, X, npcs, ped, MP }; } };
})();
