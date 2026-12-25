// 🚗 UY.car — mashina modellari (shaxsiy, taksi, PPX patrul, oddiy) va fizika
(function () {
  const UY = (window.UY = window.UY || {});
  const { Geo } = U3;
  const PAL = { player: [.12, .36, .78], taxi: [1, .76, .06], police: [.93, .94, .96], c1: [.62, .08, .08], c2: [.82, .83, .85], c3: [.16, .17, .19], c4: [.12, .42, .28], c5: [.55, .5, .42] };
  // mahalliy koordinatalar: oldi +z, chap +x, yer y=0. Haydovchi chapda (x=+.38)
  function build(kind) {
    const geos = {}, G = (m) => geos[m] || (geos[m] = new Geo()), ins = {}, I = (m) => ins[m] || (ins[m] = new Geo());
    const P = [...(PAL[kind] || PAL.player), 0], D = [.06, .065, .075, 0], K = [.03, .03, .035, 0];
    G("carpaint").box(0, .34, 0, 1.82, .62, 4.3, 0, P, 1);
    G("carpaint").box(0, .96, 1.55, 1.74, .08, 1.05, 0, P, 1); G("carpaint").box(0, .96, -1.75, 1.74, .1, .75, 0, P, 1);
    G("glass").box(0, .96, -.18, 1.62, .62, 2.05, 0, [.09, .12, .16, 0], 1); G("carpaint").box(0, 1.58, -.25, 1.58, .07, 1.75, 0, P, 1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) G("carpaint").box(sx * .79, .96, -.18 + sz * 1.0, .06, .62, .1, 0, P, 1);
    G("iron").box(0, .2, 2.18, 1.86, .3, .18, 0, D, 1); G("iron").box(0, .2, -2.18, 1.86, .3, .18, 0, D, 1); G("iron").box(0, .5, 2.26, .9, .18, .04, 0, K, 1);
    for (const sx of [-1, 1]) { G("glass").box(sx * .62, .62, 2.16, .42, .16, .1, 0, [1, .97, .85, 1], 1); G("glass").box(sx * .66, .66, -2.16, .36, .14, .1, 0, [1, .08, .05, 1], 1); G("iron").box(sx * .95, 1.0, .85, .18, .1, .12, 0, D, 1); }
    for (const sx of [-1, 1]) for (const sz of [-1.38, 1.38]) { G("tire").cyl(sx * .72, .37, sz, .37, .37, .28, 14, K, [sx, 0, 0]); G("metal").cyl(sx * 1.0, .37, sz, .2, .2, .02, 10, [.8, .82, .86, 0], [sx, 0, 0]); }
    if (kind === "taxi") {
      G("carpaint").box(0, 1.65, -.3, .74, .08, .34, 0, [.1, .1, .1, 0], 1); G("glass").box(0, 1.73, -.3, .64, .2, .3, 0, [1, .85, .3, 1], 1);
      for (const sx of [-1, 1]) for (let i = 0; i < 9; i++) G("carpaint").box(sx * .915, .5, -1.6 + i * .4, .02, .14, .2, 0, i % 2 ? [.04, .04, .04, 0] : [1, 1, 1, 0], 1);
    }
    if (kind === "police") {
      for (const sx of [-1, 1]) G("carpaint").box(sx * .915, .5, 0, .02, .2, 3.9, 0, [.1, .24, .75, 0], 1);
      G("carpaint").box(0, .66, 1.3, 1.5, .02, .9, 0, [.1, .24, .75, 0], 1);
      G("iron").box(0, 1.62, -.25, 1.3, .1, .32, 0, D, 1); G("glass").box(-.36, 1.72, -.25, .52, .14, .28, 0, [1, .12, .1, 1], 1); G("glass").box(.36, 1.72, -.25, .52, .14, .28, 0, [.15, .35, 1, 1], 1);
    }
    // ichki salon ko'rinishi uchun: kapot, panel, rul, ustunlar, tom
    I("carpaint").box(0, .96, 1.55, 1.74, .08, 1.05, 0, P, 1); I("iron").box(0, .78, .85, 1.62, .34, .5, 0, D, 1); I("iron").box(0, 1.1, .95, 1.62, .04, .3, 0, [.1, .1, .12, 0], 1);
    I("tire").cyl(.38, 1.0, .62, .19, .19, .05, 16, K, [0, .45, -.89]); I("iron").cyl(.38, 1.0, .62, .03, .03, .22, 6, D, [0, -.45, .89]);
    for (const sx of [-1, 1]) { I("carpaint").box(sx * .8, .96, .82, .07, .64, .08, 0, P, 1); I("carpaint").box(sx * .8, .96, -1.2, .07, .64, .1, 0, P, 1); I("glass").box(sx * .96, 1.0, .85, .16, .1, .12, 0, D, 1); }
    I("carpaint").box(0, 1.58, -.25, 1.58, .07, 1.75, 0, P, 1); I("iron").box(.12, 1.5, .55, .22, .07, .05, 0, D, 1);
    return { body: geos, inside: ins };
  }
  const mk = (kind, x, z, a) => ({ kind, x, z, a: a || 0, v: 0, y: 0, vy: 0, layer: null, boost: 0 });
  // dunyo koordinatasi: mahalliy (lx, ly, lz) -> [x, y, z]
  const w = (c, lx, ly, lz) => { const co = Math.cos(c.a), si = Math.sin(c.a); return [c.x + lx * co + lz * si, c.y + ly, c.z - lx * si + lz * co]; };
  const xf = (c) => { const co = Math.cos(c.a), si = Math.sin(c.a); return new Float32Array([co, 0, -si, 0, 0, 1, 0, 0, si, 0, co, 0, c.x, c.y, c.z, 1]); };
  // in: {gas, brk, steer:-1..1, drift, nitro, gear:"P|R|N|D"} yoki eski {thr, steer}. Qaytaradi: urilish kuchi (0 — yo'q)
  function step(c, inp, dt, hit, wet) {
    let gas = inp.gas || 0, brk = inp.brk || 0, gear = inp.gear || "D";
    if (inp.thr != null && inp.gear == null) { const t = inp.thr; if (t > .05) gas = t; else if (t < -.05) { if (c.v > .5) brk = -t; else { gear = "R"; gas = -t; } } }
    if (c.nitro == null) c.nitro = 1; if (c.h == null) c.h = c.a;
    const boost = (inp.nitro && c.nitro > 0 && gear === "D" && gas > .1) || c.boost > 0; if (c.boost > 0) c.boost -= dt;
    if (inp.nitro && boost) c.nitro = Math.max(0, c.nitro - dt * .3); else c.nitro = Math.min(1, c.nitro + dt * .04);
    c.nos = boost; const MAX = boost ? 36 : 25, dir = gear === "D" ? 1 : gear === "R" ? -1 : 0, grip = wet ? .78 : 1;
    if (gear === "P") c.v *= Math.pow(.01, dt);
    if (dir && gas > .05) { if (c.v * dir < -.4) c.v += dir * 15 * gas * dt; else { const lim = dir > 0 ? MAX : 7, acc = (boost ? 13 : 7.5) * (1 - Math.min(.7, Math.abs(c.v) / lim * .7)); c.v += dir * acc * gas * dt; if (Math.abs(c.v) > lim) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v) - lim, 10 * dt); } }
    else c.v *= Math.pow(wet ? .78 : .72, dt);
    if (brk > .05) { const d = 17 * brk * grip * dt; c.v = Math.abs(c.v) <= d ? 0 : c.v - Math.sign(c.v) * d; }
    if (Math.abs(c.v) < .04 && gas < .05) c.v = 0;
    const g = Math.min(1, Math.abs(c.v) / 3), drift = inp.drift && Math.abs(c.v) > 6;
    c.a += (inp.steer || 0) * 1.5 * dt * g * Math.sign(c.v) / (1 + Math.abs(c.v) * .028) * (drift ? 1.9 : 1) * grip;
    // tezlik yo'nalishi (c.h) burilishdan kechikadi — drift va ho'l yo'lda sirpanish
    let sl = Math.atan2(Math.sin(c.a - c.h), Math.cos(c.a - c.h)); const rate = drift ? 1.4 : wet ? 7 : 11; c.h += sl * Math.min(1, rate * dt); c.slip = Math.abs(sl) * Math.abs(c.v);
    if (drift) c.v *= Math.pow(.9, dt);
    if (c.y > 0 || c.vy > 0) { c.vy -= 20 * dt; c.y = Math.max(0, c.y + c.vy * dt); if (c.y === 0) c.vy = 0; }
    const s = Math.sin(c.h), co = Math.cos(c.h), nx = c.x + s * c.v * dt, nz = c.z + co * c.v * dt, d = Math.sign(c.v || 1), fs = Math.sin(c.a), fc = Math.cos(c.a);
    if (c.v && c.y < 1.2 && (hit(nx + fs * 2.1 * d, nz + fc * 2.1 * d) || hit(nx + fs * 2.1 * d + fc * .8, nz + fc * 2.1 * d - fs * .8) || hit(nx + fs * 2.1 * d - fc * .8, nz + fc * 2.1 * d + fs * .8))) { const k = Math.abs(c.v); c.v *= -.25; c.h = c.a; return k; }
    c.x = Math.max(-1400, Math.min(1400, nx)); c.z = Math.max(-1400, Math.min(1400, nz)); return 0;
  }
  UY.car = { build, mk, w, xf, step, PAL };
})();
