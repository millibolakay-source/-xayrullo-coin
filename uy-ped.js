// 🚶 UY.ped — piyoda qahramon: tana, qo'l va oyoq bo'laklari (models/hero_*.glb bo'lsa o'shalar, bo'lmasa oddiy shakllar),
// protsedur yurish/yugurish/salom animatsiyasi, joystik bilan kameraga nisbatan harakat
(function () {
  const UY = (window.UY = window.UY || {});
  const { Geo } = U3;
  // ustun-asosli 4x4 matritsalar
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const T = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const MX = new Float32Array([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); // chap tomon uchun ko'zgu
  let J = { shoulder: [-.21, .5, 0], hip: [-.1, 0, 0] }, glb = undefined, E = null;
  // oddiy shakllar (model kelguncha): kurtka, jinsi, krossovka
  function simple() {
    const b = {}, a = {}, l = {}, B = (m) => b[m] || (b[m] = new Geo()), A = (m) => a[m] || (a[m] = new Geo()), L = (m) => l[m] || (l[m] = new Geo());
    const jacket = [.16, .2, .3, 0], skin = [.78, .6, .48, 0], hair = [.08, .06, .05, 0], jeans = [.16, .22, .36, 0], shoe = [.92, .92, .9, 0];
    B("carpaint").box(0, -.02, 0, .44, .6, .26, 0, jacket, 1); B("carpaint").box(0, .56, 0, .12, .08, .12, 0, skin, 1);
    B("carpaint").box(0, .62, .01, .22, .26, .23, 0, skin, 1); B("carpaint").box(0, .82, -.01, .23, .08, .24, 0, hair, 1); B("iron").box(0, -.06, 0, .4, .1, .24, 0, jeans, 1);
    A("carpaint").box(0, -.32, 0, .12, .36, .13, 0, jacket, 1); A("carpaint").box(0, -.58, 0, .1, .28, .11, 0, jacket, 1); A("carpaint").box(0, -.7, .01, .08, .12, .09, 0, skin, 1);
    L("iron").box(0, -.46, 0, .16, .46, .17, 0, jeans, 1); L("iron").box(0, -.84, 0, .13, .4, .14, 0, jeans, 1); L("carpaint").box(0, -.95, .04, .12, .1, .27, 0, shoe, 1);
    return { body: b, arm: a, leg: l };
  }
  async function load(e) {
    E = e; if (glb !== undefined) return; glb = null; let parts = simple();
    try { const j = await fetch("/models/hero.json?v=1", { cache: "force-cache" }); if (j.ok) { const d = await j.json(); if (d.shoulder && d.hip) J = d; } } catch (_) {}
    const o = { tex: "hero_", E, keepScale: true, raw: true, maxTris: 60000 };
    const [b, a, l] = await Promise.all(["body", "arm", "leg"].map((n) => UY.glb.load(`/models/hero_${n}.glb?v=1`, { ...o, tex: "hero" + n[0] + "_", pivot: true })));
    if (b && a && l && !b.err && !a.err && !l.err) { parts = { body: b.body, arm: a.body, leg: l.body }; glb = true; }
    E.setLayer("pb", parts.body); E.setLayer("pa", parts.arm); E.setLayer("pl", parts.leg); hide(true);
  }
  function hide(h) { if (!E) return; for (const k of ["pb", "pa", "pl"]) { E.hidden[k] = h; if (h) E.inst[k] = []; } }
  const mk = (x, z, a) => ({ x, z, a, v: 0, y: 0, vy: 0, ph: 0, wave: 0, run: false });
  // kamera yo'nalishiga nisbatan harakat; hit(x,z) — to'siq
  function step(p, joy, camYaw, run, dt, hit) {
    const jx = joy.x, jy = joy.y, m = Math.min(1, Math.hypot(jx, jy));
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    let mx = fx * jy + rx * jx, mz = fz * jy + rz * jx; const ml = Math.hypot(mx, mz);
    const want = m > .12 ? (run || m > .92 ? 5.6 : 1.7 * Math.min(1, m * 1.4)) : 0;
    p.v += Math.max(-12 * dt, Math.min(9 * dt, want - p.v)); p.run = want > 3;
    if (ml > .05) { const ta = Math.atan2(mx, mz); let d = Math.atan2(Math.sin(ta - p.a), Math.cos(ta - p.a)); p.a += d * Math.min(1, 12 * dt); }
    const nx = p.x + Math.sin(p.a) * p.v * dt, nz = p.z + Math.cos(p.a) * p.v * dt;
    if (!hit(nx, nz)) { p.x = nx; p.z = nz; } else if (!hit(nx, p.z)) p.x = nx; else if (!hit(p.x, nz)) p.z = nz; else p.v = 0;
    if (p.y > 0 || p.vy > 0) { p.vy -= 18 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; }
    p.ph += dt * (p.v * 2.6 + (p.v > .1 ? 1 : 0)); if (p.wave > 0) p.wave -= dt;
  }
  // bo'laklar matritsalari
  function pose(p) {
    const sw = Math.sin(p.ph) * Math.min(1, p.v / 1.6) * (p.run ? .95 : .55), bob = Math.abs(Math.sin(p.ph)) * Math.min(.06, p.v * .02), air = p.y > 0 ? .5 : 0;
    const base = mul(T(p.x, .95 + p.y + bob, p.z), RY(p.a)), body = p.run ? mul(base, RX(.12)) : base;
    // J — o'ng tomon bo'g'imlari (o'ng tomon -X da), chap tomon ko'zgu
    const [sx, sy, sz] = J.shoulder, [hx, hy, hz] = J.hip;
    const out = { b: [body] };
    const armR = mul(body, mul(T(sx, sy, sz), p.wave > 0 ? RZ(-2.85 - Math.sin(p.wave * 14) * .25) : RX(sw * 1.1 - air)));
    const armL = mul(body, mul(T(-sx, sy, sz), mul(RX(-sw * 1.1 - air), MX)));
    out.a = [armL, armR];
    out.l = [mul(base, mul(T(hx, hy, hz), RX(-sw + air * .3))), mul(base, mul(T(-hx, hy, hz), mul(RX(sw + air * .6), MX)))];
    return out;
  }
  // bir nechta odamni bir vaqtda chizish (instancing)
  function draw(list) { if (!E) return; const b = [], a = [], l = [], tb = [], ta = [], tl = []; for (const p of list) { const o = pose(p); b.push(...o.b); a.push(...o.a); l.push(...o.l); const t = p.tint || null; tb.push(t); ta.push(t, t); tl.push(p.tint2 || t, p.tint2 || t); }
    const h = !list.length; for (const k of ["pb", "pa", "pl"]) E.hidden[k] = h; E.inst.pb = b; E.inst.pa = a; E.inst.pl = l; E.tint.pb = tb; E.tint.pa = ta; E.tint.pl = tl; }
  UY.ped = { load, mk, step, pose, draw, hide, get glb() { return glb; } };
})();
