// 🕹 UY.hud — mobil GTA-uslub interfeys: minimap, joystik, harakat tugmalari, kamera rejimlari
(function () {
  const UY = (window.UY = window.UY || {});
  const CSS = `
.hud{position:fixed;inset:0;z-index:6;pointer-events:none;font-family:inherit;color:#fff;-webkit-user-select:none;user-select:none}
.hud button{pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent;font-family:inherit;color:#fff;cursor:pointer}
.hud .tl{position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.hud .mm{width:118px;height:118px;border-radius:50%;border:3px solid rgba(255,255,255,.85);box-shadow:0 6px 18px rgba(0,0,0,.45);background:#1b2433;overflow:hidden;pointer-events:auto}
.hud .chip{background:rgba(10,14,28,.78);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:5px 9px;font-weight:800;font-size:13px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);white-space:nowrap}
.hud .chip.g{color:#ffd54a}
.hud .jb{background:linear-gradient(180deg,#ffb347,#f57c00);border:0;border-radius:12px;padding:7px 12px;font-weight:900;font-size:13px;box-shadow:0 4px 0 #a14d00}
.hud .tr{position:absolute;right:10px;top:calc(10px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px;align-items:flex-end}
.hud .cm{display:flex;gap:4px;background:rgba(10,14,28,.7);border-radius:14px;padding:4px;border:1px solid rgba(255,255,255,.14)}
.hud .cm button{width:38px;height:34px;border-radius:10px;border:0;background:transparent;font-size:17px}
.hud .cm button.on{background:rgba(79,195,255,.85)}
.hud .sb{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(10,14,28,.72);font-size:18px}
.hud .sb.x{background:rgba(220,38,38,.9);border:0}
.hud .sb.q{font-size:11px;font-weight:900}
.hud .tc{position:absolute;left:50%;transform:translateX(-50%);top:calc(12px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:center;gap:6px;max-width:30vw}
.hud .tb{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(244px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:78vw}
.hud .spd{font-size:22px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.6);line-height:1}.hud .spd small{font-size:11px;opacity:.8;font-weight:800}
.hud .job{background:rgba(255,193,7,.95);color:#2a1c00;border-radius:12px;padding:6px 10px;font-weight:900;font-size:12px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.hud .warn{background:rgba(220,38,38,.92);color:#fff;border-radius:12px;padding:6px 10px;font-weight:900;font-size:13px;animation:hb .5s infinite alternate}
@keyframes hb{to{transform:scale(1.06)}}
.hud .joy{position:absolute;left:18px;bottom:calc(22px + env(safe-area-inset-bottom));width:136px;height:136px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.1),rgba(255,255,255,.04));border:2px solid rgba(255,255,255,.28);pointer-events:auto;touch-action:none}
.hud .joy i{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#b9c6dd);box-shadow:0 4px 14px rgba(0,0,0,.45)}
.hud .acts{position:absolute;right:12px;bottom:calc(18px + env(safe-area-inset-bottom));width:190px;height:200px}
.hud .ab{position:absolute;width:52px;height:52px;border-radius:50%;border:2px solid rgba(255,255,255,.3);background:rgba(10,14,28,.72);font-size:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.hud .ab span{font-size:8.5px;font-weight:800;margin-top:2px;opacity:.9}
.hud .ab.big{width:78px;height:78px;font-size:30px;background:linear-gradient(180deg,#ffd54a,#f5a400);color:#2a1c00;border:0;box-shadow:0 5px 0 #a86b00}
.hud .ab.big span{font-size:11px;font-weight:900}
.hud .ab.dim{opacity:.45}.hud .ab.on{background:rgba(79,195,255,.85)}
.hud .ctx{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(178px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#4ade80,#16a34a);border:0;border-radius:16px;padding:13px 20px;font-weight:900;font-size:16px;box-shadow:0 5px 0 #0c6b2f,0 10px 24px rgba(0,0,0,.4);animation:hb .6s infinite alternate}
.hud .bub{position:absolute;font-size:30px;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}
.hud .sheet{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));background:rgba(14,19,38,.96);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:14px;pointer-events:auto;box-shadow:0 -10px 40px rgba(0,0,0,.5)}
.hud .sheet h3{margin:0 0 8px;font-size:17px}.hud .sheet .it{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.06);border-radius:14px;padding:10px;margin-bottom:8px}
.hud .sheet .it b{display:block;font-size:14px}.hud .sheet .it small{opacity:.75;font-size:12px}.hud .sheet .it button{margin-left:auto;background:#3b82f6;border:0;border-radius:10px;padding:8px 12px;font-weight:900}
.hud .sheet .cl{width:100%;background:rgba(255,255,255,.1);border:0;border-radius:12px;padding:10px;font-weight:800;margin-top:2px}
.hud .emo{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.hud .emo button{font-size:30px;background:rgba(255,255,255,.08);border:0;border-radius:14px;width:54px;height:54px}
.drive .top,.drive .side,.drive #sh,.drive #hint,.drive #pin{display:none!important}`;
  let root = null, mm = null, mctx = null, joyV = { x: 0, y: 0 }, H = {};
  const $ = (s) => root.querySelector(s);
  function mount(handlers) {
    if (root) return root; H = handlers || {};
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div"); root.className = "hud"; root.hidden = true;
    root.innerHTML = `<div class="tl"><canvas class="mm" width="236" height="236"></canvas><div class="chip" id="hClk">☀️ 12:00 · ❄️</div><div class="chip g" id="hBal">🪙 0</div><button class="jb" id="hJobs">📋 Ishlar</button></div>
<div class="tc"><div class="spd" id="hSpd">0 <small>km/soat</small></div></div><div class="tb"><div class="warn" id="hWarn" hidden></div><div class="job" id="hJob" hidden></div></div>
<div class="tr"><div class="cm"><button data-cam="out" class="on" aria-label="Tashqi kamera">🎥</button><button data-cam="in" aria-label="Salon ko'rinishi">🪑</button><button data-cam="free" aria-label="Erkin kamera">🕊</button></div>
<button class="sb" id="hTod" aria-label="Kun vaqti">☀️</button><button class="sb" id="hWx" aria-label="Ob-havo">❄️</button><button class="sb q" id="hQ">O'rta</button><button class="sb" id="hSnd">🔊</button><button class="sb x" id="hX" aria-label="Chiqish">✕</button></div>
<div class="joy" id="hJoy"><i></i></div>
<div class="acts"><button class="ab big" data-a="taxi" style="right:0;bottom:0">🚕<span>Taksi</span></button>
<button class="ab" data-a="jump" style="right:88px;bottom:0">⤴️<span>Sakrash</span></button><button class="ab" data-a="run" style="right:84px;bottom:60px">⚡<span>Yugurish</span></button>
<button class="ab" data-a="hello" style="right:26px;bottom:88px">👋<span>Salom</span></button><button class="ab" data-a="hit" style="right:140px;bottom:96px">👊<span>Urish</span></button>
<button class="ab" data-a="find" style="right:82px;bottom:124px">🔎<span>Topish</span></button><button class="ab" data-a="emo" style="right:20px;bottom:148px">😀<span>Hissiyot</span></button></div>
<button class="ctx" id="hCtx" hidden></button>`;
    document.body.appendChild(root);
    mm = $(".mm"); mctx = mm.getContext("2d");
    root.querySelectorAll("[data-cam]").forEach((b) => (b.onclick = () => { root.querySelectorAll("[data-cam]").forEach((x) => x.classList.toggle("on", x === b)); H.cam && H.cam(b.dataset.cam); }));
    root.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("pointerdown", (e) => { e.preventDefault(); H.act && H.act(b.dataset.a, b); }));
    for (const [id, k] of [["hTod", "tod"], ["hWx", "wx"], ["hQ", "q"], ["hSnd", "snd"], ["hX", "exit"], ["hJobs", "jobs"], ["hCtx", "ctx"]]) $("#" + id).onclick = () => H.act && H.act(k);
    mm.onclick = () => H.act && H.act("find");
    // joystik: tepaga — gaz, pastga — tormoz/orqaga, chap/o'ng — rul
    const J = $("#hJoy"), knob = J.querySelector("i"); let pid = null, cx = 0, cy = 0;
    const set = (x, y) => { const R = 52, l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; knob.style.transform = `translate(${x}px,${y}px)`; joyV = { x: x / R, y: -y / R }; };
    J.addEventListener("pointerdown", (e) => { e.preventDefault(); pid = e.pointerId; try { J.setPointerCapture(pid); } catch (_) {} const r = J.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX - cx, e.clientY - cy); H.act && H.act("touch"); });
    J.addEventListener("pointermove", (e) => { if (e.pointerId === pid) set(e.clientX - cx, e.clientY - cy); });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; set(0, 0); }; J.addEventListener("pointerup", end); J.addEventListener("pointercancel", end); J.addEventListener("lostpointercapture", end);
    return root;
  }
  // minimap: o'yinchi markazda, yo'nalish tepaga. segs: [[x1,z1,x2,z2,w]], marks: [{x,z,c,r,ic}]
  function mini(px, pz, a, segs, marks) {
    const c = mctx, S = 236, sc = S / 2 / 150, co = Math.cos(a), si = Math.sin(a); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#26303f"; c.fillRect(0, 0, S, S);
    c.setTransform(-sc * co, -sc * si, sc * si, -sc * co, S / 2, S / 2); c.strokeStyle = "#8a96a8"; c.lineCap = "round";
    for (const s of segs) { if (Math.min(s[0], s[2]) > px + 220 || Math.max(s[0], s[2]) < px - 220 || Math.min(s[1], s[3]) > pz + 220 || Math.max(s[1], s[3]) < pz - 220) continue; c.lineWidth = Math.max(3, s[4]); c.beginPath(); c.moveTo(s[0] - px, s[1] - pz); c.lineTo(s[2] - px, s[3] - pz); c.stroke(); }
    for (const m of marks) { let x = m.x - px, z = m.z - pz; const l = Math.hypot(x, z); if (l > 138) { x *= 138 / l; z *= 138 / l; } c.fillStyle = m.c; c.strokeStyle = "#fff"; c.lineWidth = 1.2 / sc; c.beginPath(); c.arc(x, z, (m.r || 7) / sc * .5, 0, 7); c.fill(); c.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#4fc3ff"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(S / 2, S / 2 - 14); c.lineTo(S / 2 + 10, S / 2 + 10); c.lineTo(S / 2, S / 2 + 5); c.lineTo(S / 2 - 10, S / 2 + 10); c.closePath(); c.fill(); c.stroke();
    const nu = -si * -1 * 96, nv = -co * -1 * 96; // shimol = -z
    c.fillStyle = "#ff5252"; c.font = "bold 22px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("N", S / 2 + (sc * si * -1 / sc) * 96 * 1, S / 2 + (-sc * co * -1 / sc) * 96);
  }
  function sheet(html) { let s = $(".sheet"); if (!html) { s && s.remove(); return null; } if (!s) { s = document.createElement("div"); s.className = "sheet"; root.appendChild(s); } s.innerHTML = html; return s; }
  function bubble(txt, x, y) { const b = document.createElement("div"); b.className = "bub"; b.textContent = txt; b.style.left = x + "px"; b.style.top = y + "px"; root.appendChild(b); return b; }
  UY.hud = {
    mount, mini, sheet, bubble,
    get joy() { return joyV; },
    show(v) { if (root) root.hidden = !v; document.body.classList.toggle("drive", !!v); },
    set(id, txt, show) { const el = $("#" + id); if (!el) return; if (txt != null) el.innerHTML = txt; if (show != null) el.hidden = !show; },
    el: (id) => $("#" + id),
  };
})();
