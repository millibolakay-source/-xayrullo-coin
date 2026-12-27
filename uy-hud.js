// 🕹 UY.hud — qorong'u "glassmorphism" interfeys: minimap, soat/balans, yulduzchalar, PRND, NITRO, DRIFT, GAZ, TORMOZ
(function () {
  const UY = (window.UY = window.UY || {});
  const CSS = `
.hud{--g:rgba(10,13,20,.5);--gl:rgba(255,255,255,.13);--r:14px;--bt:calc(14px + env(safe-area-inset-bottom));--tp:calc(8px + env(safe-area-inset-top));position:fixed;inset:0;z-index:6;pointer-events:none;color:#fff;-webkit-user-select:none;user-select:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif}
.hud button{pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent;font-family:inherit;color:#fff;cursor:pointer}
.hud .gl{background:var(--g);border:1px solid var(--gl);backdrop-filter:blur(14px) saturate(1.35);-webkit-backdrop-filter:blur(14px) saturate(1.35);box-shadow:0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.08)}
.hud .tl{position:absolute;left:10px;top:var(--tp);display:flex;align-items:flex-start}
.hud .mmw{position:relative;width:118px;height:118px;flex:none;z-index:2}
.hud .mm{position:absolute;inset:0;width:118px;height:118px;border-radius:50%;border:1.5px solid rgba(255,255,255,.35);box-shadow:0 6px 18px rgba(0,0,0,.4);background:#10141d;pointer-events:auto;opacity:.93}
.hud .cp{position:absolute;font-size:10px;font-weight:800;text-shadow:0 1px 3px #000,0 0 4px #000;width:14px;text-align:center;pointer-events:none;opacity:.9}
.hud .info{margin:8px 0 0 8px;padding:7px 11px;border-radius:var(--r);display:flex;flex-direction:column;gap:3px}
.hud .info b{font-size:13px;font-weight:700;letter-spacing:.2px;white-space:nowrap;font-variant-numeric:tabular-nums}.hud .info .m{color:#4ade80}
.hud .tr{position:absolute;right:10px;top:var(--tp);display:flex;gap:6px;align-items:center}
.hud .stars{border-radius:12px;padding:6px 9px;font-size:11px;letter-spacing:1px;color:#ffd54a;white-space:nowrap}.hud .stars i{font-style:normal;color:rgba(255,255,255,.28)}
.hud .sq{width:42px;height:42px;border-radius:13px;font-size:17px;display:flex;align-items:center;justify-content:center;padding:0}.hud .sq svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.hud .rb{position:absolute;right:10px;top:calc(56px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:calc(100vw - 148px)}
.hud .ban{padding:7px 12px;border-radius:12px;font-weight:700;font-size:13px;line-height:1.3;text-align:right;letter-spacing:.2px}
.hud .ban.red{background:rgba(185,28,28,.72);animation:hb .5s infinite alternate}.hud .ban.job{background:rgba(180,120,4,.74)}
.hud .street{padding:6px 11px;border-radius:12px;font-weight:700;font-size:12px}
@keyframes hb{to{filter:brightness(1.25)}}
.hud .joy{position:absolute;left:14px;bottom:var(--bt);width:128px;height:128px;border-radius:50%;pointer-events:auto;touch-action:none}
.hud .joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,.14));border:1px solid rgba(255,255,255,.35);box-shadow:0 5px 14px rgba(0,0,0,.4)}
.hud .joy s{position:absolute;font-size:10px;line-height:12px;width:12px;text-align:center;color:rgba(255,255,255,.65);text-decoration:none}
.hud .spd{position:absolute;left:12px;bottom:calc(var(--bt) + 138px);width:118px;height:118px;text-align:center;line-height:.9;text-shadow:0 3px 10px rgba(0,0,0,.7)}.hud .spd svg{position:absolute;inset:0;width:118px;height:118px;overflow:visible}.hud .spd .gc{position:absolute;left:0;right:0;top:34px}.hud .spd .rpm{display:none}
.hud .spd b{display:block;font-size:38px;font-weight:800;letter-spacing:-1px}.hud .spd small{font-size:11px;opacity:.85;display:block}.hud .spd .gr{font-size:19px;font-weight:800;margin-top:6px;display:block}
.hud .rc{position:absolute;right:12px;bottom:var(--bt);width:184px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:46px 40px 50px 54px;gap:8px}
.hud .rc>button{border-radius:var(--r);padding:0;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;position:relative;transition:transform .08s,background .12s}
.hud .rc svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.hud .rc span{font-size:10px;font-weight:700;opacity:.92}.hud .rc>button:active,.hud .rnd:active{transform:scale(.95)}
.hud .rc .k{font-size:12px;font-weight:800;letter-spacing:.6px}.hud .gl.on{background:rgba(59,130,246,.62)}.hud .rc [data-a=light]{color:#ffe08a}.hud .rc [data-a=light].off{color:rgba(255,255,255,.55)}
.hud .rnd{position:absolute;width:56px;height:56px;border-radius:50%;font-size:18px;font-weight:700;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0}.hud .rnd span{font-size:10px;font-weight:700;opacity:.92}
.hud .prnd{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);border-radius:var(--r);padding:3px;gap:3px}
.hud .prnd button{border:0;border-radius:11px;background:transparent;font-weight:800;font-size:14px;color:rgba(255,255,255,.7);padding:0}.hud .prnd button.on{background:rgba(255,255,255,.92);color:#10141d}
.hud .rc .pedal{font-weight:900;font-size:13px;letter-spacing:.6px;border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 6px 18px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.22)}
.hud .rc .gas{grid-column:3;grid-row:3/5;background:linear-gradient(180deg,rgba(34,197,94,.82),rgba(21,128,61,.78));font-size:14px}.hud .rc .brk{grid-column:1/3;grid-row:4;background:linear-gradient(180deg,rgba(239,68,68,.8),rgba(153,27,27,.78))}
.hud .pedal.on{transform:scale(.96);filter:brightness(1.3)}
.hud .nb{position:absolute;left:9px;right:9px;bottom:7px;height:3px;border-radius:2px;background:rgba(255,255,255,.16);overflow:hidden}.hud .nb u{display:block;height:100%;background:#38bdf8}
.hud .ctx{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--bt) + 232px);background:rgba(22,163,74,.82);border:1px solid rgba(255,255,255,.28);border-radius:var(--r);padding:12px 18px;font-weight:800;font-size:14px;white-space:nowrap;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.hud .bub.say{font-size:13px;font-weight:700;background:rgba(255,255,255,.95);color:#111;padding:6px 11px;border-radius:14px;white-space:nowrap;filter:none;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.hud .bub{position:absolute;font-size:30px;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))}
.hud .sheet{position:absolute;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:520px;margin:0 auto;border-radius:20px;padding:14px;pointer-events:auto;max-height:72vh;overflow:auto;background:rgba(12,15,24,.8);border:1px solid var(--gl);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.hud .sheet h3{margin:0 0 10px;font-size:17px}.hud .sheet .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.hud .sheet .g2 button,.hud .sheet .it button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:11px 8px;font-weight:800;font-size:14px}
.hud .sheet .it{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.06);border-radius:14px;padding:10px;margin-bottom:8px}
.hud .sheet .it b{display:block;font-size:14px}.hud .sheet .it small{opacity:.75;font-size:12px}.hud .sheet .it button{margin-left:auto;background:#2563eb;border:0}
.hud .sheet .cl{width:100%;background:rgba(255,255,255,.1);border:0;border-radius:12px;padding:11px;font-weight:800;margin-top:4px}.hud .sheet .ex{background:rgba(220,38,38,.85)!important}
.hud .fc{position:absolute;right:12px;bottom:var(--bt);width:170px;height:170px}.hud .fc .big2{width:78px;height:78px;font-size:26px}
.hud:not(.foot) .fc,.hud.foot .rc,.hud.foot .spd{display:none}
.hud .fine{color:#fca5a5;font-size:12px!important}
.hud .lim{position:absolute;left:112px;top:-6px;width:42px;height:42px;padding:0;border-radius:50%;background:#fff;border:4px solid #dc2626;color:#111;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer}
.hud .lim.over{animation:hb .35s infinite alternate;box-shadow:0 0 16px rgba(239,68,68,.9)}.hud .lim.offv{border-color:#6b7280;opacity:.75}
.hud .rpm{width:100%;height:3px;margin-top:4px;border-radius:3px;background:rgba(255,255,255,.16);overflow:hidden}.hud .rpm u{display:block;height:100%;width:0;background:linear-gradient(90deg,#4ade80,#facc15,#ef4444)}
.hud .lr{position:absolute;left:14px;bottom:var(--bt);display:none;gap:8px}.hud .lrb{width:70px;height:84px;border-radius:16px;font-size:24px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}.hud .lrb span{font-size:10px;font-weight:700}
.hud.btn .lr{display:flex}.hud.btn .spd{bottom:calc(var(--bt) + 138px)}.hud.btn .joy{display:none}.hud.foot .lr{display:none!important}.hud.foot .joy{display:block!important}
.hud .pop{position:absolute;right:12px;bottom:calc(var(--bt) + 226px);width:min(312px,86vw);border-radius:18px;padding:9px;pointer-events:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;background:rgba(12,15,24,.78);border:1px solid var(--gl);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);z-index:2}
.hud .pop button{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:8px 2px;font-size:19px;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:2px}.hud .pop button span{font-size:10px}.hud .pop button.on{background:rgba(234,179,8,.8);color:#111}.hud .pop button.red span{color:#fca5a5}.hud .pop button.red.on span{color:#111}
.hud .bm{width:100%;height:38vh;border-radius:14px;background:#141a24;touch-action:none;display:block;margin-bottom:8px}.hud .sheet .pick{font-size:13px;opacity:.85;margin:0 0 8px;min-height:18px}.hud .sheet .go{background:#16a34a!important;border:0!important}
@media(max-width:350px){.hud .spd{height:48px;padding:0 9px 0 4px;gap:7px}.hud .spd .sv{min-width:52px}.hud .spd small{font-size:9px}.hud .spd b{font-size:22px}.hud .lim{width:38px;height:38px}.hud .rc{width:166px;gap:6px}.hud .joy{width:118px;height:118px}.hud .mmw,.hud .mm{width:104px;height:104px}}
@media(max-height:480px){.hud .pop{bottom:var(--bt);right:210px}.hud .ctx{bottom:var(--bt)}}
.drive .top,.drive .side,.drive #sh,.drive #hint,.drive #pin{display:none!important}`;
  const I = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = { more: I('<path d="M4 7h16M4 12h16M4 17h16"/>'), out: I('<path d="M13 4H6v16h7M10 12h10M16.5 8.5 20 12l-3.500 3.500"/>'), light: I('<path d="M10 6c5 0 7 2.500 7 6s-2 6-7 6c-1.500-3.500-1.500-8.500 0-12zM6.500 8 3 7M6 12H2.500M6.500 16 3 17"/>') };
  // kamera tugmasi: o'yin emoji yuboradi, biz bir xil uslubdagi chiziqli ikonka chizamiz
  const CAMI = { "🎥": I('<path d="M3 7.500h11v9H3zM14 11l6-3.500v9L14 13"/>'), "↔️": I('<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>'), "🪑": I('<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2"/><path d="M3.800 10.500 10 11.500M20.200 10.500 14 11.500M12 14v6.500"/>'), "🕊": I('<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>') };
  const GEAR = I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>');
  let root = null, mctx = null, joyV = { x: 0, y: 0 }, H = {}, held = {};
  const $ = (s) => root.querySelector(s);
  function mount(handlers) {
    H = handlers || {}; if (root) return root;
    const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement("div"); root.className = "hud"; root.hidden = true;
    root.innerHTML = `<div class="tl"><div class="mmw"><canvas class="mm" width="232" height="232"></canvas><span class="cp" style="left:calc(50% - 7px);top:4px">N</span><span class="cp" style="left:calc(50% - 7px);bottom:4px">S</span><span class="cp" style="left:4px;top:calc(50% - 7px)">W</span><span class="cp" style="right:4px;top:calc(50% - 7px)">E</span></div>
<div class="info gl"><b id="hClk">🕘 18:30</b><b class="m" id="hBal">🪙 0</b><b class="fine" id="hFine" hidden></b></div></div>
<div class="tr"><button class="sq gl" id="hCam" aria-label="Kamera">${CAMI["🎥"]}</button><button class="sq gl" id="hSet" aria-label="Sozlamalar">${GEAR}</button></div>
<div class="rb"><div class="stars gl" id="hStars"><i>★★★★★</i></div><div class="ban red gl" id="hWarn" hidden></div><div class="ban job gl" id="hJob" hidden></div><div class="street gl" id="hSt">📍 …</div></div>
<div class="joy gl" id="hJoy"><s style="left:calc(50% - 6px);top:7px">▲</s><s style="left:calc(50% - 6px);bottom:7px">▼</s><s style="left:8px;top:calc(50% - 6px)">◀</s><s style="right:8px;top:calc(50% - 6px)">▶</s><i></i></div>
<div class="spd"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="62" fill="rgba(10,12,18,.62)" stroke="rgba(255,255,255,.18)" stroke-width="1.5"/><circle cx="66" cy="66" r="52" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="7" stroke-dasharray="245 327" transform="rotate(135 66 66)"/><circle cx="66" cy="66" r="52" fill="none" stroke="#ef4444" stroke-width="7" stroke-dasharray="40 327" stroke-dashoffset="-205" transform="rotate(135 66 66)" opacity=".85"/><circle id="hArc" cx="66" cy="66" r="52" fill="none" stroke="#f8fafc" stroke-width="7" stroke-linecap="round" stroke-dasharray="245 327" stroke-dashoffset="215" transform="rotate(135 66 66)" style="transition:stroke-dashoffset .12s"/><g id="hTicks" font-size="9" font-weight="700" fill="#e5e7eb" text-anchor="middle"></g></svg><div class="lim" id="hLim">60</div><div class="gc"><b id="hSpd">0</b><small>km/soat</small><span class="gr" id="hGear">D1</span></div><div class="rpm"><u id="hRpm"></u></div></div>
<div class="lr"><button class="lrb gl" data-h="left" aria-label="Chapga">◀<span>Chapga</span></button><button class="lrb gl" data-h="right" aria-label="O'ngga">▶<span>O'ngga</span></button></div>
<div class="rc">
 <button class="gl" data-a="more">${IC.more}<span>Yana</span></button>
 <button class="gl" data-a="light">${IC.light}<span>Fara</span></button>
 <button class="gl" data-a="out">${IC.out}<span>Tushish</span></button>
 <div class="prnd gl"><button data-g="P">P</button><button data-g="R">R</button><button data-g="N">N</button><button data-g="D" class="on">D</button></div>
 <button class="gl k" data-h="drift">DRIFT</button>
 <button class="gl k" data-h="nitro">NITRO<div class="nb"><u id="hNit" style="width:100%"></u></div></button>
 <button class="pedal gas" data-h="gas">GAZ</button>
 <button class="pedal brk" data-h="brk">TORMOZ</button>
</div>
<div class="fc"><button class="rnd gl big2" data-h="run" style="right:4px;bottom:0">🏃<span>Yugurish</span></button><button class="rnd gl" data-a="jump" style="right:96px;bottom:6px">⤴️<span>Sakrash</span></button><button class="rnd gl" data-a="hello" style="right:22px;bottom:96px">👋<span>Salom</span></button></div>
<button class="ctx" id="hCtx" hidden></button>`;
    document.body.appendChild(root);
    mctx = $(".mm").getContext("2d");
    for (const b of root.querySelectorAll("[data-a]")) b.onclick = () => H.act && H.act(b.dataset.a, b);
    for (const b of root.querySelectorAll("[data-g]")) b.onclick = () => { setGear(b.dataset.g); H.act && H.act("gear", b.dataset.g); };
    for (const b of root.querySelectorAll("[data-h]")) { const k = b.dataset.h; const on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} held[k] = 1; b.classList.add("on"); H.act && H.act("touch"); }, off = () => { held[k] = 0; b.classList.remove("on"); };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("lostpointercapture", off); b.addEventListener("contextmenu", (e) => e.preventDefault()); }
    for (const [id, k] of [["hCam", "cam"], ["hSet", "set"], ["hCtx", "ctx"], ["hLim", "lim"]]) $("#" + id).onclick = () => H.act && H.act(k);
    $(".mm").onclick = () => H.act && H.act("map");
    const J = $("#hJoy"), knob = J.querySelector("i"); let pid = null, cx = 0, cy = 0;
    const set = (x, y) => { const R = 50, l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; knob.style.transform = `translate(${x}px,${y}px)`; joyV = { x: x / R, y: -y / R }; };
    J.addEventListener("pointerdown", (e) => { e.preventDefault(); pid = e.pointerId; try { J.setPointerCapture(pid); } catch (_) {} const r = J.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX - cx, e.clientY - cy); H.act && H.act("touch"); });
    J.addEventListener("pointermove", (e) => { if (e.pointerId === pid) set(e.clientX - cx, e.clientY - cy); });
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; set(0, 0); }; J.addEventListener("pointerup", end); J.addEventListener("pointercancel", end); J.addEventListener("lostpointercapture", end);
    { const g = root.querySelector("#hTicks"); if (g) g.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => { const a = (135 + n * 270 / 8) * Math.PI / 180; return `<text x="${66 + Math.cos(a) * 40}" y="${69 + Math.sin(a) * 40}">${n}</text>`; }).join(""); }
    // ⌨️ kompyuter: WASD / strelkalar — haydash, Space — qo'l tormozi, M — xarita, C — kamera, V — salon, U — tushish, H — signal, Q/E — burilish, Z — avariya, L — fara
    const K = {}; const kj = () => { if (pid != null) return; joyV = { x: (K.r ? 1 : 0) - (K.l ? 1 : 0), y: (K.u ? 1 : 0) - (K.d ? 1 : 0) }; };
    const KM = { KeyW: "u", ArrowUp: "u", KeyS: "d", ArrowDown: "d", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r" };
    const KA = { KeyM: "map", KeyC: "cam", KeyV: "salon", KeyU: "out", KeyF: "ctx", KeyH: "horn", KeyQ: "sigL", KeyE: "sigR", KeyZ: "hazard", KeyL: "light", Escape: "close" };
    addEventListener("keydown", (e) => { if (root.hidden || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const c = e.code;
      if (KM[c]) { K[KM[c]] = 1; kj(); e.preventDefault(); return; } if (c === "Space") { held.hand = 1; e.preventDefault(); return; } if (c === "ShiftLeft" || c === "ShiftRight") { held.nitro = 1; return; } if (c === "KeyX") { held.drift = 1; return; }
      if (KA[c] && !e.repeat) { H.act && H.act("touch"); H.act && H.act(KA[c]); e.preventDefault(); } });
    addEventListener("keyup", (e) => { const c = e.code; if (KM[c]) { K[KM[c]] = 0; kj(); } if (c === "Space") held.hand = 0; if (c === "ShiftLeft" || c === "ShiftRight") held.nitro = 0; if (c === "KeyX") held.drift = 0; });
    return root;
  }
  function setGear(g) { root.querySelectorAll("[data-g]").forEach((x) => x.classList.toggle("on", x.dataset.g === g)); }
  // minimap: shimol tepada, o'yinchi markazda, strelka yo'nalishni ko'rsatadi. segs: [[x1,z1,x2,z2,w,major]]
  function mini(px, pz, a, segs, marks, route) {
    const c = mctx, S = 232, sc = S / 2 / 140; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#1c2330"; c.fillRect(0, 0, S, S);
    c.setTransform(sc, 0, 0, sc, S / 2 - px * sc, S / 2 - pz * sc); c.lineCap = "round";
    for (const pass of [0, 1]) for (const s of segs) { if (Math.min(s[0], s[2]) > px + 200 || Math.max(s[0], s[2]) < px - 200 || Math.min(s[1], s[3]) > pz + 200 || Math.max(s[1], s[3]) < pz - 200) continue;
      c.strokeStyle = pass ? (s[5] ? "#9aa6b8" : "#6b7688") : "#0d1118"; c.lineWidth = Math.max(4, s[4]) + (pass ? 0 : 3); c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[2], s[3]); c.stroke(); }
    if (route && route.length > 1) { c.strokeStyle = "#ef4444"; c.lineWidth = 6; c.beginPath(); c.moveTo(route[0][0], route[0][1]); for (const p of route) c.lineTo(p[0], p[1]); c.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (const m of marks) { let x = (m.x - px) * sc, z = (m.z - pz) * sc; const l = Math.hypot(x, z), R = S / 2 - 12; if (l > R) { x *= R / l; z *= R / l; } x += S / 2; z += S / 2;
      c.fillStyle = m.c; c.beginPath(); c.arc(x, z, m.r || 8, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = "#fff"; c.stroke(); if (m.t) { c.fillStyle = "#fff"; c.font = "bold 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(m.t, x, z + 1); } }
    c.save(); c.translate(S / 2, S / 2); c.rotate(Math.PI - a); c.fillStyle = "#3b82f6"; c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -16); c.lineTo(12, 12); c.lineTo(0, 6); c.lineTo(-12, 12); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function sheet(html) { let s = root.querySelector(".sheet"); if (!html) { s && s.remove(); return null; } if (!s) { s = document.createElement("div"); s.className = "sheet"; root.appendChild(s); } s.innerHTML = html; return s; }
  function pop(html) { let s = root.querySelector(".pop"); if (!html) { s && s.remove(); return null; } if (!s) { s = document.createElement("div"); s.className = "pop"; root.appendChild(s); } s.innerHTML = html; return s; }
  function bubble(txt) { const b = document.createElement("div"); b.className = [...txt].length > 2 ? "bub say" : "bub"; b.textContent = txt; b.style.left = "-99px"; root.appendChild(b); return b; }
  UY.hud = {
    mount, mini, sheet, pop, bubble, setGear,
    get joy() { return joyV; }, get held() { return held; },
    btn(v) { if (root) root.classList.toggle("btn", !!v); },
    foot(v) { if (root) root.classList.toggle("foot", !!v); },
    show(v) { if (root) root.hidden = !v; document.body.classList.toggle("drive", !!v); },
    set(id, txt, show) { const el = root && root.querySelector("#" + id); if (!el) return; if (id === "hCam" && CAMI[txt]) { if (el.dataset.c !== txt) { el.dataset.c = txt; el.innerHTML = CAMI[txt]; } txt = null; } if (txt != null && el.innerHTML !== String(txt)) el.innerHTML = txt; if (show != null) el.hidden = !show; },
    el: (id) => root && root.querySelector("#" + id),
  };
})();
