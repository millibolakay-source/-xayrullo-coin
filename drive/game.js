// Shahrixon Drive v1.6 — Three.js. Koordinata: metr, y yuqoriga. Haydash dunyosi — haqiqiy Shahrixon (city.js); world.js kvartali faqat bosh ekran sahnasi.
import * as T from "./vendor/three-r188.min.js";
import { buildCell, buildShared, CX, CZ } from "./world.js?v=1.8.1";
import { City, cityKit, buildChunk, freeChunk } from "./city.js?v=1.8.1";
import { makeSedan, makeVan, loadHeroCar, fitCar, loadFlow, makePerson, loadPeople, plateTexture, drawPlate, dressNational, yuz, glowTexture, softTexture } from "./actors.js?v=1.8.1";
import { Joylar, siteOf, uz2 } from "./joylar.js?v=1.8.1";
import { makeGap } from "./gap.js?v=1.8.1";
import { makeSuhbat } from "./suhbat.js?v=1.8.1";
import { makeBolim } from "./bolim.js?v=1.8.1";
import { makeTartib, QONUN } from "./tartib.js?v=1.8.1";
import { makeRadar } from "./radar.js?v=1.8.1";
import { belgila } from "./belgi.js?v=1.8.1";
import { makeOnlayn } from "./onlayn.js?v=1.8.1";
import { makeMotor, turi } from "./motor.js?v=1.8.1";
import { makeRadio } from "./radio.js?v=1.8.1";
import { makeTopshiriq } from "./topshiriq.js?v=1.8.1";
import { makeAvariya } from "./avariya.js?v=1.8.1";

const $ = (i) => document.getElementById(i), Q = new URLSearchParams(location.search);
export const CONFIG = {
  plate: { on: Q.get("plate") !== "0", text: (Q.get("plateText") || "60 777 SHD").slice(0, 12) }, // namunaviy raqam
  clock: 19 * 60 + 4, stars: 0, maxDpr: 2, minutesPerSec: .035,
};
const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const angD = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const uz = (t) => String(t).replace(/'/g, "ʻ"), som = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, "\u00a0") + " tanga";
// Garaj. O'zbekistonda uchraydigan mashinalar; nishonlar belgi.js da. [nom, izoh, ot kuchi, eng yuqori tezlik, tezlanish, narx, kuzov]
// kuzovlar: [fayl, uzunlik, kenglik (ko'zgusiz), balandlik]; har mashina o'zining haqiqiy o'lchamiga keltiriladi
const BODY = { x: ["./assets/k-hatch.glb?v=1", 3.89, 1.70, 1.578], s: ["./assets/k-sedan.glb?v=1", 4.40, 1.724, 1.498], l: ["./assets/k-lim.glb?v=1", 4.45, 1.724, 1.455], n: ["./assets/k-nexia.glb?v=1", 4.106, 1.656, 1.395], z: ["./assets/k-jiguli.glb?v=1", 4.26, 1.606, 1.44], u: ["./assets/k-suv.glb?v=1", 4.21, 1.844, 1.685], c: ["./assets/k-cobalt.glb?v=1", 4.42, 1.724, 1.498], g: ["./assets/k-gentra.glb?v=1", 4.42, 1.724, 1.47], k: ["./assets/k-spark.glb?v=1", 3.93, 1.7, 1.578], m: ["./assets/k-matiz.glb?v=1", 3.95, 1.7, 1.572], r: ["./assets/k-nexia3.glb?v=1", 4.42, 1.724, 1.498], a: ["./assets/k-malibu.glb?v=1", 4.44, 1.724, 1.455], e: ["./assets/k-tracker.glb?v=1", 4.216, 1.844, 1.685], d: ["./assets/k-damas.glb?v=1", 3.558, 1.4, 1.915], b: ["./assets/k-labo.glb?v=1", 3.51, 1.40, 1.83], j: ["../models/gelik.glb?v=1", 4.62, 1.93, 1.97], t: ["./assets/t-avtobus.glb?v=1", 12, 2.55, 3.2] };
const CARS = [["Gelik", "Katta yo'ltanlamas", 422, 210, 6.6, 9000000, "j", 4.62, 1.93, 1.97],
  ["Land Cruiser 300", "Katta yo'ltanlamas", 415, 210, 6.6, 4500000, "u", 4.985, 1.98, 1.945],
  ["Chevrolet Tahoe", "Katta yo'ltanlamas", 343, 190, 6.3, 3900000, "u", 5.351, 2.058, 1.927],
  ["Chevrolet Traverse", "Yo'ltanlamas", 318, 210, 6.2, 2700000, "u", 5.189, 1.996, 1.795],
  ["Hyundai Santa Fe", "Yo'ltanlamas", 281, 210, 6.0, 1860000, "u", 4.83, 1.9, 1.72],
  ["Kia Sorento", "Yo'ltanlamas", 281, 210, 6.0, 1800000, "u", 4.81, 1.9, 1.7],
  ["Toyota Camry", "Biznes sedan", 249, 220, 5.8, 1680000, "l", 4.885, 1.84, 1.445],
  ["BYD Han", "Elektr sedan", 517, 185, 6.9, 1680000, "l", 4.995, 1.91, 1.495],
  ["Kia K5", "Biznes sedan", 194, 210, 5.6, 1440000, "l", 4.905, 1.86, 1.445],
  ["Hyundai Sonata", "Biznes sedan", 192, 210, 5.5, 1410000, "l", 4.9, 1.86, 1.445],
  ["Hyundai Tucson", "Krossover", 186, 200, 5.5, 1320000, "u", 4.64, 1.865, 1.665],
  ["Chevrolet Equinox", "Krossover", 172, 195, 5.4, 1290000, "u", 4.652, 1.843, 1.661],
  ["Kia Sportage", "Krossover", 186, 200, 5.5, 1290000, "u", 4.66, 1.865, 1.665],
  ["Chevrolet Trailblazer", "Yo'ltanlamas", 279, 180, 6.0, 1260000, "u", 4.878, 1.902, 1.848],
  ["Chevrolet Malibu 2", "Biznes sedan", 250, 220, 5.9, 1200000, "a", 4.933, 1.854, 1.455],
  ["BYD Song Plus", "Elektr krossover", 197, 170, 5.6, 1140000, "u", 4.705, 1.89, 1.68],
  ["Chery Tiggo 8 Pro", "Krossover", 197, 195, 5.6, 1110000, "u", 4.722, 1.86, 1.746],
  ["Chevrolet Captiva", "Krossover", 150, 185, 5.3, 960000, "u", 4.655, 1.835, 1.76],
  ["Kia Seltos", "Krossover", 149, 190, 5.3, 930000, "u", 4.365, 1.8, 1.62],
  ["Chery Tiggo 7 Pro", "Krossover", 147, 186, 5.3, 900000, "u", 4.5, 1.842, 1.746],
  ["BYD Chazor", "Gibrid sedan", 197, 185, 5.6, 900000, "l", 4.78, 1.837, 1.495],
  ["Haval Jolion", "Krossover", 150, 185, 5.3, 870000, "u", 4.472, 1.841, 1.619],
  ["Hyundai Elantra", "Sedan", 128, 195, 5.2, 870000, "l", 4.68, 1.825, 1.43],
  ["BYD Dolphin", "Elektr xetchbek", 177, 160, 5.5, 840000, "x", 4.29, 1.77, 1.57],
  ["Chevrolet Tracker 2", "Krossover", 132, 185, 5.2, 780000, "e", 4.27, 1.791, 1.627],
  ["Kia Sonet", "Krossover", 115, 175, 5.1, 720000, "u", 4.12, 1.79, 1.642],
  ["Chevrolet Malibu 1", "Biznes sedan", 167, 205, 5.4, 690000, "l", 4.865, 1.855, 1.465],
  ["Chevrolet Monza", "Sedan", 113, 190, 5.0, 660000, "l", 4.63, 1.798, 1.485],
  ["Chevrolet Onix", "Sedan", 132, 190, 5.2, 570000, "s", 4.474, 1.73, 1.471],
  ["Chevrolet Orlando", "Oilaviy minivan", 141, 185, 5.2, 510000, "u", 4.652, 1.836, 1.633],
  ["Chevrolet Gentra", "Sedan", 107, 180, 5.0, 450000, "g", 4.515, 1.725, 1.445],
  ["Chevrolet Cobalt", "Sedan", 106, 170, 5.0, 420000, "c", 4.479, 1.735, 1.514],
  ["Chevrolet Epica", "Biznes sedan", 143, 200, 5.3, 360000, "s", 4.805, 1.81, 1.45],
  ["Chevrolet Lacetti", "Sedan", 109, 187, 5.0, 315000, "g", 4.515, 1.725, 1.445],
  ["Ravon Nexia 3", "Sedan", 105, 178, 5.0, 300000, "r", 4.33, 1.69, 1.505],
  ["Damas", "Mikrofurgon", 38, 115, 4.4, 255000, "d", 3.485, 1.4, 1.92],
  ["Chevrolet Spark", "Xetchbek", 85, 164, 4.8, 0, "k", 3.64, 1.597, 1.522],
  ["Labo", "Kichik yuk mashinasi", 38, 110, 4.4, 240000, "b", 3.485, 1.4, 1.8],
  ["Nexia 2", "Sedan", 109, 185, 5.0, 210000, "n", 4.516, 1.662, 1.393],
  ["Lada Priora", "Sedan", 98, 183, 4.9, 180000, "n", 4.35, 1.68, 1.42],
  ["Lada Niva", "Yo'ltanlamas", 80, 137, 4.8, 180000, "j", 3.74, 1.68, 1.64],
  ["Nexia 1", "Sedan", 75, 163, 4.7, 135000, "n", 4.48, 1.662, 1.393],
  ["Volga GAZ-31105", "Klassik sedan", 130, 163, 5.2, 135000, "z", 4.921, 1.8, 1.422],
  ["Daewoo Matiz", "Kichik xetchbek", 51, 144, 4.5, 126000, "m", 3.495, 1.495, 1.485],
  ["Volga GAZ-24", "Klassik sedan", 95, 145, 4.9, 120000, "z", 4.735, 1.8, 1.49],
  ["VAZ-2110", "Sedan", 80, 170, 4.8, 105000, "n", 4.265, 1.68, 1.42],
  ["VAZ-2107", "Klassik sedan", 75, 150, 4.7, 90000, "z", 4.145, 1.62, 1.446],
  ["VAZ-2109", "Xetchbek", 70, 155, 4.7, 84000, "x", 4.006, 1.65, 1.402],
  ["VAZ-2106", "Klassik sedan", 75, 150, 4.7, 75000, "z", 4.166, 1.611, 1.44],
  ["Daewoo Tico", "Kichik xetchbek", 41, 143, 4.4, 66000, "m", 3.34, 1.4, 1.395],
  ["VAZ-2101", "Klassik sedan", 64, 140, 4.6, 54000, "z", 4.073, 1.611, 1.44],
  ["Moskvich-412", "Klassik sedan", 75, 140, 4.7, 45000, "z", 4.09, 1.55, 1.48]];
CARS.forEach((c) => { c[5] *= 20; }); // narx va daromad jarimalar bilan bir o'lchovda
const carNo = (n) => CARS.findIndex((c) => c[0] === n), SPARK = carNo("Chevrolet Spark");
// eski (v1.3) saqlovdagi mashinalar yangi garajdagi mosiga o'tadi
const OLD = ["Gelik", "Land Cruiser 300", "Chevrolet Tahoe", "BYD Han", "Chevrolet Malibu 2", "Toyota Camry", "Kia K5", "Hyundai Sonata", "Chevrolet Onix", "Chevrolet Epica", "Chevrolet Gentra", "Chevrolet Cobalt", "BYD Dolphin", "Chevrolet Tracker 2", "Nexia 2", "Chevrolet Spark", "VAZ-2109", "Daewoo Matiz", "Daewoo Tico"].map(carNo);
// ko'chadagi oqim: [mashina, rang, taksi]
const FLOW = [["Chevrolet Cobalt", 0xeef0ee], ["Damas", 0xeef0ee], ["Chevrolet Gentra", 0xeef0ee], ["Ravon Nexia 3", 0x8b9196], ["Chevrolet Cobalt", 0xf2b20f, 1], ["Chevrolet Spark", 0xeef0ee], ["VAZ-2107", 0xe9e3d0], ["Chevrolet Tracker 2", 0x15171a], ["Daewoo Matiz", 0x9fb8c4], ["", 0x2f7a4e], ["Labo", 0xeef0ee], ["Chevrolet Malibu 2", 0x101114], ["Nexia 1", 0x5d2326], ["BYD Song Plus", 0x263a55]];
const COLS = [0xf1f1ee, 0xa8283f, 0x1f3566, 0x101114, 0x6f1a1a, 0x9aa1a8];
const JOY = [["Shahrixon markazi", -290, -556], ["Tasodifiy joy", null], ["Tuman hokimligi", -628, -342], ["Dehqon bozori", -290, -556], ["Pichoqchilar qatori", -318, -580], ["Imkon savdo majmuasi", -376, -397], ["Savdo markazi", -58, -78], ["Tuman yodgorligi", 390, 1478], ["Tuman kirishi", -272, -1885], ["Markaziy stadion", -308, -1779], ["Kasalxona", 591, 1682], ["Farg'ona–Andijon trassasi", -300, -1850]];
let CT = null; // shahar xaritasi (assets/shahrixon.json)
const SAVE = { cash: 4000000, v: 3, own: [SPARK], car: SPARK, col: {}, mode: "erkin", joy: 0, snd: 1, ball: 0, bl: [], jar: [], kun: 0, imt: 0, yard: null, on: 1, jv: 0 }; try { const o = JSON.parse(localStorage.getItem("sd_save") || "null"); if (o && Array.isArray(o.own)) { if (!(o.v >= 2)) { const c = {}; for (const k in o.col || {}) if (OLD[k] >= 0) c[OLD[k]] = o.col[k]; o.own = o.own.map((k) => OLD[k]); o.car = OLD[o.car]; o.col = c; o.v = 2; } if (o.v === 2) { o.cash = (o.cash || 0) * 20; o.bl = o.ball > 0 ? [[+o.ball, 0]] : []; if (o.yard) o.yard.haq *= 4; o.v = 3; } Object.assign(SAVE, o); if (!(SAVE.cash >= 0)) SAVE.cash = 4000000; SAVE.own = SAVE.own.filter((k) => CARS[k]); if (!SAVE.own.includes(SPARK)) SAVE.own.push(SPARK); if (!CARS[SAVE.car]) SAVE.car = SPARK; if (!SAVE.jv && SAVE.joy > 3) SAVE.joy += 5; if (!JOY[SAVE.joy]) SAVE.joy = 0; for (const k of ["bl", "jar"]) if (!Array.isArray(SAVE[k])) SAVE[k] = []; SAVE.bl = SAVE.bl.filter((q) => Array.isArray(q) && q[0] > 0); SAVE.jar = SAVE.jar.filter((q) => q && q.s > 0); if (!(SAVE.kun >= 0)) SAVE.kun = 0; if (SAVE.yard && !(SAVE.own.includes(SAVE.yard.car) && SAVE.yard.haq >= 0)) SAVE.yard = null; } } catch (_) {} SAVE.jv = 1;
const save = () => { if (G) { SAVE.cash = Math.round(G.cash); const p = G.me; if (ui === "play" && p && G.mode === "car" && Number.isFinite(p.x)) SAVE.pos = { x: Math.round(p.x * 10) / 10, z: Math.round(p.z * 10) / 10, h: Math.round(p.h * 1000) / 1000, j: SAVE.joy }; } try { localStorage.setItem("sd_save", JSON.stringify(SAVE)); } catch (_) {} };
let ui = "title", carI = SAVE.car, tikOk = false;
// 🪙 hamyon = asosiy o'yin (Xayrullo Coin) tangasi: server bilan har 6 soniyada sinxron
const W = { init: "", base: null, busy: false };
try { const tg = window.Telegram && Telegram.WebApp; W.init = tg && tg.initData ? tg.initData : (localStorage.getItem("xc_sess") ? "sess:" + localStorage.getItem("xc_sess") : ""); } catch (_) {}
async function wSync(keep) { if (!W.init || W.busy || !G) return; const c0 = Math.round(G.cash), d = W.base === null ? 0 : c0 - W.base; if (W.base !== null && !d && !keep) return; W.busy = true;
  try { const r = await fetch("/api/uy_sdw", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ initData: W.init, d }), keepalive: !!keep }).then((x) => x.json());
    if (r && r.ok && G) { G.cash = Math.max(0, r.bal + (Math.round(G.cash) - c0)); W.base = r.bal; SAVE.cash = Math.round(G.cash); if (r.cut === 2) toast("Bu soatda Drive'dan topish limiti tugadi (100 000 tanga)"); updateHud(G, true); } }
  catch (_) {} finally { W.busy = false; } }
setInterval(() => { wSync(); if (G && ui === "play") save(); }, 6000);
document.addEventListener("visibilitychange", () => { if (document.hidden) wSync(true); }); addEventListener("pagehide", () => wSync(true));
let R = null, G = null, raf = 0, quality = "auto", weather = "quyosh"; if (["auto", "4k", "120", "past"].includes(SAVE.sif)) quality = SAVE.sif; if (["quyosh", "bulut", "yomgir", "qor"].includes(SAVE.obh)) weather = SAVE.obh;
const inp = { gaz: 0, brake: 0, drift: 0, nitro: 0, steer: 0, keyL: 0, keyR: 0, jx: 0, jy: 0, drag: null };

// ---------- render ----------
function makeRenderer() {
  const cv = $("cv");
  if (Q.has("nogl")) throw Object.assign(new Error("WEBGL2_YOQ"), { gl: 1 });
  const at = { antialias: true, alpha: false, powerPreference: "high-performance", stencil: false };
  const gl = cv.getContext("webgl2", at); if (!gl) throw Object.assign(new Error("WEBGL2_YOQ"), { gl: 1 });
  const r = new T.WebGLRenderer({ canvas: cv, context: gl, ...at });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.22; r.outputColorSpace = T.SRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = false;
  return r;
}
function resize() {
  if (!R || !G) return; const s = $("stage"), w = s.clientWidth, h = s.clientHeight, dpr = quality === "4k" ? Math.min(G.dpr, 3840 / Math.max(w, h)) : Math.min(CONFIG.maxDpr, G.dpr, window.devicePixelRatio || 1);
  R.setPixelRatio(dpr); R.setSize(w, h, false); G.cam.aspect = w / h; G.cam.clearViewOffset(); const a = w / h; G.off = null; if (ui === "title") { G.cam.fov = a < 1.25 ? 2 * Math.atan(Math.max(.40 / a, .52)) * 57.2958 : 37; G.off = a < 1.25 ? [0, Math.round(h * .252)] : [Math.round(w * .20), 0]; G.cam.setViewOffset(w, h, G.off[0], G.off[1], w, h); } else G.cam.fov = a < .8 ? 58 : a < 1.3 ? 48 : 41; G.cam.updateProjectionMatrix();
  if (G.mirror) { const k = Math.min(1, 640 / w); G.mirror.rt.setSize(Math.round(w * k), Math.round(h * k)); }
}

// Bulutli osmon: bir marta GPU'da chiziladi, keyin oddiy tekstura
const SKY_GLSL = `precision highp float;varying vec2 v;uniform float uD,uK;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
void main(){float az=v.x*6.2831853,el=max(v.y,0.)*1.5707963;vec3 d=vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az));
 vec2 p=d.xz/(d.y+.22)*1.15;float w=fb(p*.8+3.);float c=fb(p+w*1.4);float c2=fb(p*2.3-w);
 float k=smoothstep(.30,.72,c)*.75+c2*.25;vec3 lo=vec3(.098,.112,.128),hi=vec3(.40,.425,.45);vec3 col=mix(lo,hi,k);
 vec3 hz=vec3(.330,.352,.374);float sf=max(dot(normalize(d*vec3(1.,.5,1.)),normalize(vec3(-1.,.03,.22))),0.);float gl=(pow(sf,2.5)*.75+.25)*uD;
 hz=mix(hz,vec3(1.42,.56,.25),gl*.80);col=mix(col,col*vec3(.80,.78,1.05)+vec3(.50,.17,.18)*k*(.25+sf*.75),uD*smoothstep(.85,.0,d.y));
 col=mix(col,vec3(.36,.145,.27)*(.75+k*.3),uD*smoothstep(.03,.34,d.y)*.92);col=mix(hz,col,smoothstep(.0,mix(.30,.30,uD),d.y));{float cl=smoothstep(.50,.74,c)*.85;vec3 bl=mix(vec3(.62,.75,.92),vec3(.20,.36,.62),pow(clamp(d.y,0.,1.),.55));bl=mix(bl,vec3(1.05,1.04,1.02)*(.72+.38*c2),cl*smoothstep(.02,.2,d.y));bl+=vec3(1.,.93,.8)*pow(max(dot(d,normalize(vec3(.3,.86,.41))),0.),900.)*9.;col=mix(col,bl,uK*(1.-uD));}{vec2 sp=floor(vec2(az*160.,el*170.));float st=step(.9945,h(sp))*smoothstep(.42,.05,length(fract(vec2(az*160.,el*170.))-.5))*smoothstep(.12,.4,d.y)*uD*(1.-k*.4);col+=vec3(4.2,3.9,3.6)*st*h(sp+3.);}col+=vec3(1.3,.72,.30)*pow(sf,60.)*uD*.5;col*=mix(1.,mix(.92,.60,smoothstep(.02,.4,d.y)),uD);gl_FragColor=vec4(col,1.);}`;
function bakeSky(r, dusk) {
  const rt = new T.WebGLRenderTarget(1536, 768, { depthBuffer: false, type: T.HalfFloatType, generateMipmaps: false });
  rt.texture.wrapS = T.RepeatWrapping; paintSky(r, rt, dusk); return rt;
}
function paintSky(r, rt, dusk) {
  const s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), g = new T.PlaneGeometry(2, 2);
  const m = new T.ShaderMaterial({ uniforms: { uD: { value: dusk }, uK: { value: weather === "quyosh" && G && dayOf(G.clock) > .5 ? 1 : 0 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: SKY_GLSL, depthTest: false, depthWrite: false, toneMapped: false });
  s.add(new T.Mesh(g, m)); r.setRenderTarget(rt); r.render(s, c); r.setRenderTarget(null); g.dispose(); m.dispose();
}
function bakeEnv(g) { const pm = new T.PMREMGenerator(R), es = new T.Scene(), ed = skyDome(g.sky), fl = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshBasicMaterial({ color: new T.Color(.10, .105, .11).multiplyScalar(weather === "quyosh" ? 1.8 : 1) })), o = g.env; fl.rotation.x = -Math.PI / 2; fl.position.y = -2; es.add(ed, fl); g.env = pm.fromScene(es, .02, 1, 1000); pm.dispose(); [ed, fl].forEach((q) => { q.geometry.dispose(); q.material.dispose(); }); g.scene.environment = g.env.texture; if (o) o.dispose(); }
function skyDome(rt) {
  const g = new T.SphereGeometry(150, 48, 24), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 150; uv.setY(i, Math.asin(clamp(y, 0, 1)) / (Math.PI / 2)); }
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: rt.texture, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; return m;
}

// Ho'l yo'l: ko'zgu tasviri (past o'lchamda) + shovqinli ko'lmaklar
function roadMaterial(sh, mir) {
  const m = new T.MeshStandardMaterial({ map: sh.tex.asphalt, roughness: .62, metalness: 0, envMapIntensity: .55 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mir.u, sh.lm);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;varying vec4 vM;uniform mat4 uMir;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vM=uMir*vec4(vW,1.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vW;varying vec4 vM;uniform sampler2D uRef;uniform float uWet,uHas,uSnow,uNight;uniform sampler2D uLm;uniform vec2 uLc;
float rh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}
float gPud,gDamp,gAgg;`)
      .replace("#include <map_fragment>", `#include <map_fragment>
 {float a=rn(vW.xz*vec2(.34,.17))*.62+rn(vW.xz*vec2(.95,.6)+9.)*.27+rn(vW.xz*3.1)*.11;float tr=0.;
 float sm2=rn(vW.xz*vec2(1.7,.8)+21.)*.7+rn(vW.xz*4.3+5.)*.3;
 gPud=max(smoothstep(.71,.75,a),smoothstep(.80,.88,sm2)*.4)*uWet;gDamp=clamp(smoothstep(.28,.64,a)*.8+tr*(.35+.4*rn(vW.xz*vec2(2.,.25))),0.,1.)*uWet;
 gAgg=clamp((dot(diffuseColor.rgb,vec3(.333))-.14)*5.,-.5,.8);
 float big=rn(vW.xz*.05+4.);diffuseColor.rgb*=mix(1.,.86+.26*big,1.);diffuseColor.rgb*=1.-.34*uWet-.18*gDamp-.26*gPud;
 float sn=uSnow*smoothstep(.34,.62,rn(vW.xz*.5)*.5+rn(vW.xz*2.3)*.3+.18);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.83,.87),sn*.8);gPud*=1.-sn;}`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(mix(.84,.40,gDamp)+gAgg*.22,.22,1.),.05,gPud);")
      .replace("#include <opaque_fragment>", `
 {vec3 V=normalize(cameraPosition-vW);float cz=clamp(V.y,0.,1.);float fr=.02+.98*pow(1.-cz,5.);
 vec2 q=vM.xy/vM.w;vec2 j=(vec2(rn(vW.xz*7.),rn(vW.xz*7.+31.))-.5);float far=clamp(vM.w/60.,0.,1.);
 vec3 sharp=texture2D(uRef,q+j*.0035).rgb;
 vec3 bl=vec3(0.);bl+=texture2D(uRef,q+j*.03,2.2).rgb*.34;bl+=texture2D(uRef,q+vec2(j.x*.03,.030),3.).rgb*.26;bl+=texture2D(uRef,q+vec2(j.x*.03,-.035),3.).rgb*.22;bl+=texture2D(uRef,q+vec2(-j.x*.04,.075),3.6).rgb*.18;
 float kp=clamp(fr*1.3+.14,0.,.9),kd=clamp((fr*.80+.022)*(1.-gAgg*.55),0.,.55)*(.38+.62*gDamp);
 outgoingLight+=diffuseColor.rgb*vec3(1.,.78,.52)*uNight*(4.4*texture2D(uLm,(vW.xz-uLc)/320.+.5).r+.42);
 outgoingLight=mix(outgoingLight,bl,kd*uWet*uHas*(1.-gPud));outgoingLight=mix(outgoingLight,sharp,kp*gPud*uHas);}
#include <opaque_fragment>`);
  };
  return m;
}
function makeMirror() {
  const type = R.extensions.has("EXT_color_buffer_float") || R.extensions.has("EXT_color_buffer_half_float") ? T.HalfFloatType : T.UnsignedByteType;
  const rt = new T.WebGLRenderTarget(360, 640, { type, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  const cam = new T.PerspectiveCamera(), mat = new T.Matrix4(), t = new T.Vector3(), d = new T.Vector3();
  const u = { uRef: { value: rt.texture }, uMir: { value: mat }, uWet: { value: 1 }, uHas: { value: 1 }, uSnow: { value: 0 }, uNight: { value: 0 } };
  return { rt, u, draw(g) {
    const c = g.cam; c.getWorldDirection(d); t.copy(c.position).add(d); cam.position.copy(c.position); cam.position.y *= -1; t.y *= -1; cam.up.set(0, -1, 0); cam.up.set(0, 1, 0); cam.lookAt(t);
    cam.fov = c.fov; cam.aspect = c.aspect; cam.near = c.near; cam.far = 170; if (g.off) { const s = $("stage"), w = s.clientWidth, h = s.clientHeight; cam.setViewOffset(w, h, g.off[0], -g.off[1], w, h); } else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.layers.set(0); cam.updateMatrixWorld();
    mat.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    const sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.clear(); R.render(g.scene, cam); R.setRenderTarget(null); R.shadowMap.autoUpdate = sh;
  } };
}

// ---------- o'yin holati ----------
function newGame() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, .56, .25, 460); cam.layers.enable(1);
  const g = { scene, cam, fx: 0, fz: 0, fh: Math.PI, dead: false, t: 0, dpr: g0dpr(), low: quality === "past", fT: 0, fN: 0, cash: SAVE.cash, clock: (VAQT[SAVE.vaqt] || VAQT.kun)[0], stars: CONFIG.stars, starT: 14, health: 1, nitro: 1, fuel: 1, mode: "car", fara: false, dest: null, route: [], deliveries: 0, npcs: [], peds: [], cells: [], smoke: [], own: [] };
  G = g; g.shared = buildShared(T, quality === "past"); g.du = duskOf(dayOf(g.clock)); g.sky = bakeSky(R, g.du); g.dome = skyDome(g.sky); scene.add(g.dome);
  scene.fog = new T.Fog(0xb4bbc0, 45, 440); g.fogBase = new T.Color(.330, .352, .374); scene.fog.color.copy(g.fogBase); scene.background = scene.fog.color;
  // atrof-muhit aksi (bo'yoq va oynalar uchun)
  bakeEnv(g);
  g.hemi = new T.HemisphereLight(0xdfe6ec, 0x55534e, .62); scene.add(g.hemi);
  const sun = g.sun = new T.DirectionalLight(0xf3f4f2, .85); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 90 }); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  g.mirror = makeMirror(); g.roadMat = roadMaterial(g.shared, g.mirror);
  const rg = new T.PlaneGeometry(1200, 1200, 1, 1); { const uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 100, uv.getY(i) * 100); }
  g.road = new T.Mesh(rg, g.roadMat); g.road.rotation.x = -Math.PI / 2; g.road.receiveShadow = true; g.road.layers.set(1); scene.add(g.road);
  for (let k = 0; k < 15; k++) { const c = { i: 1e9, j: 1e9, v: -1, group: null }; g.cells.push(c); }
  g.old = new T.Group(); scene.add(g.old); g.shared.mat.road = g.roadMat; g.kit = cityKit(T, g.shared); g.chunks = new Map(); g.town = new T.Group(); scene.add(g.town); g.joylar = new Joylar(T, g.shared, g.town);
  { const eg = new T.PlaneGeometry(1400, 1400), uv = eg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 175, uv.getY(i) * 175); g.earth = new T.Mesh(eg, g.shared.mat.yer); g.earth.rotation.x = -Math.PI / 2; g.earth.position.y = -.055; g.earth.receiveShadow = true; g.earth.layers.set(1); g.town.add(g.earth); }
  g.variants = [0, 1, 2].map((v) => buildCell(T, g.shared, v)); // har variant uchun geometriya bir marta quriladi
  // qahramon mashina
  g.glow = glowTexture(T); g.soft = softTexture(T); g.plateTex = plateTexture(T); drawPlate(g.plateTex, CONFIG.plate.text);
  g.me = { x: 0, z: 38, h: Math.PI, v: 0, vx: 0, vz: 0, gear: "D", st: 0, rpm: .8, drive: 1, pitch: 0, roll: 0, brake: false };
  g.carRoot = new T.Group(); scene.add(g.carRoot); setHero(g, makeSedan(T, { color: 0xf3f4f3, hero: true, plate: g.plateTex, glow: g.glow, soft: g.soft })); g.bodyK = "";
  g.carKind = "protsedura";
  loadBody(g);
  g.blink = [1, -1].map((x) => { const q = new T.Sprite(new T.SpriteMaterial({ map: g.glow, color: 0xff9a1c, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); q.scale.setScalar(.7); q.position.set(x * .74, .78, -1.95); q.visible = false; g.carRoot.add(q); return q; });
  g.key = new T.DirectionalLight(0xffe2c4, 0); scene.add(g.key, g.key.target);
  const spot = g.spot = new T.SpotLight(0xfff1d6, 0, 46, .5, .7, 1.2); spot.position.set(0, .75, 2.0); spot.target.position.set(0, .05, 16); g.carRoot.add(spot, spot.target);
  // transport
  const mk = FLOW.slice(0, quality === "past" ? 9 : 14).map(([n, c, tx]) => () => /Damas|Labo/.test(n) || !n ? makeVan(T, { glow: g.glow, soft: g.soft, color: c }) : makeSedan(T, { color: c, glow: g.glow, soft: g.soft }));
  mk.forEach((f, k) => { const o = f(); scene.add(o.root); g.npcs.push({ o, e: null, x: 9e5, z: 9e5, h: 0, d: 1, l: 0, s: 0, v: 0, vm: 11 + (k * 37 % 5), hit: 0 }); });
  // haqiqiy kuzovlar kelgach oddiy shakllar o'rnini oladi
  { g.F = {}; g.npcs.forEach((n, k) => { const [nm, col, tx] = FLOW[k], c = nm ? CARS[carNo(nm)] : ["Avtobus", "", 0, 0, 0, 0, "t", 12, 2.55, 3.0], b = c[6]; n.len = c[7]; n.bus = !nm; if (n.bus) n.vm = 11; bodyOf(g, b).then((mkc) => { if (g.dead || !mkc) return; const o = mkc(col, tx); fitCar(o, BODY[b], c); if (nm) belgila(T, o, b, c, "t"); o.root.visible = n.o.root.visible; o.root.position.copy(n.o.root.position); o.root.rotation.copy(n.o.root.rotation); scene.remove(n.o.root); n.o.dispose(); n.o = o; scene.add(o.root); n.glb = 1; }); }); }
  g.radar = makeRadar(T, g, CT, { limit: limJoy, jarima: (o, v, l, r) => tartib.radar(o, v, l, r) });
  // piyodalar (o'yin modellaridan; bo'lmasa oddiy shakl)
  const walks = [0, 1, 2, 3, 4, 5];
  walks.forEach((_, k) => { const p = makePerson(T, g.soft, k); scene.add(p.root); yuz(T, p, k % 3); g.peds.push({ p, v: 1.15 + k * .08, ph: k * 2 }); });
  g.man = makePerson(T, g.soft, 9); g.man.root.visible = false; scene.add(g.man.root); dressNational(T, g.man); yuz(T, g.man, 1); g.manS = { x: 0, z: 0, h: 0, v: 0, ph: 0 };
  loadPeople(T, "../models/", g).catch(() => {});
  // tutun
  const sm = g.smokeTex = g.soft; for (let i = 0; i < 44; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: sm, color: 0xb9bec2, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); g.smoke.push({ s, l: 0, m: 1, vx: 0, vy: 0, vz: 0, k: 0 }); }
  // yog'in
  const N = 2600, pg = new T.BufferGeometry(), pa = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pa[i * 3] = Math.random() * 44 - 22; pa[i * 3 + 1] = Math.random() * 18; pa[i * 3 + 2] = Math.random() * 44 - 22; }
  pg.setAttribute("position", new T.BufferAttribute(pa, 3)); g.fall = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() }, sn: { value: 1 }, px: { value: 1 } },
    vertexShader: `uniform float t,sn,px;uniform vec3 c;varying float a;void main(){vec3 p=position;float sp=mix(15.,1.7,sn)*(.8+.4*fract(p.x*7.7));p.y=mod(p.y-t*sp,18.);p.x+=sn*sin(t*.9+p.z*3.)*.5;p.x=mod(p.x-c.x+22.,44.)-22.+c.x;p.z=mod(p.z-c.z+22.,44.)-22.+c.z;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;a=smoothstep(26.,8.,-m.z)*smoothstep(.6,1.6,-m.z);gl_PointSize=px*mix(130.,84.,sn)*(.6+.6*fract(p.z*3.3))/max(-m.z,.8);}`,
    fragmentShader: `uniform float sn;varying float a;void main(){vec2 q=gl_PointCoord-.5;float k=sn>.5?smoothstep(.5,.15,length(q)):smoothstep(.022,.0,abs(q.x))*smoothstep(.5,.1,abs(q.y));gl_FragColor=vec4(mix(vec3(.80,.84,.88),vec3(1.),sn),k*a*mix(.42,.92,sn));}` })); g.fall.frustumCulled = false; g.fall.layers.set(1); g.fall.renderOrder = 9; scene.add(g.fall);
  // manzil belgisi
  const bg = new T.CylinderGeometry(3, 3, 1, 40, 1, true), bc = document.createElement("canvas"); bc.width = 4; bc.height = 64; { const x = bc.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, "rgba(88,183,255,0)"); gr.addColorStop(1, "rgba(88,183,255,.85)"); x.fillStyle = gr; x.fillRect(0, 0, 4, 64); }
  g.mark = new T.Mesh(bg, new T.MeshBasicMaterial({ map: new T.CanvasTexture(bc), transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); g.mark.scale.y = 3; g.mark.position.y = 1.5; scene.add(g.mark);
  g.mark.visible = false; g.town.visible = false; applyWeather(); placeCells(g, true); g.npcs.forEach((n) => { n.o.root.visible = false; }); g.peds.forEach((q) => { q.p.root.visible = false; }); camUpdate(g, 1, true); resize(); hudInit(g); updateHud(g, true);
  return g;
}
const bodyOf = (g, b) => g.F[b] = g.F[b] || loadFlow(T, BODY[b][0].replace("/k-", "/t-"), BODY[b][1], g);
// sifat: auto — ekran chastotasiga moslashadi; 4k — uzun tomoni 3840 pikselgacha; 120 — silliqlik ustun; past — kuchsiz telefon
const SIF = ["auto", "4k", "120", "past"], SN = { auto: "Avto", "4k": "4K", 120: "120 kadr", past: "Past" };
const g0dpr = () => { const d = window.devicePixelRatio || 1, m = Math.max(innerWidth, innerHeight), k4 = 3840 / m; return quality === "past" ? 1.25 : quality === "4k" ? Math.max(d, Math.min(k4, d * 2)) : quality === "120" ? 1.5 : Math.min(2, d); };
function setHero(g, c) { if (g.hero) { g.carRoot.remove(g.hero.root); g.hero.dispose(); } g.hero = c; g.carRoot.add(c.root); c.plate(CONFIG.plate.on); applyCar(g); }
function applyCar(g) { const c = CARS[carI], col = COLS[SAVE.col[carI] || 0]; g.spec = c; fitCar(g.hero, BODY[c[6]], c); if (g.hero.glb && g.bodyK === c[6]) belgila(T, g.hero, c[6], c, "h"); g.hero.root.traverse((n) => { if (n.isMesh) for (const m of [].concat(n.material)) if (m.userData.boyoq || /kuzov/i.test(m.name || "") || (m.color && m.color.getHex() === 0xf3f4f3)) { m.userData.boyoq = 1; m.color.setHex(col); } }); }
function loadBody(g) { const k = CARS[carI][6]; if (g.bodyK === k) return applyCar(g); g.bodyK = k; g.carKind = "yuklanmoqda"; loadHeroCar(T, BODY[k][0], g, BODY[k][1]).then((c) => { if (g.dead || g.bodyK !== k) { c && c.dispose(); return; } if (c) { setHero(g, c); g.carKind = "glb"; } else g.carKind = "protsedura"; }); }

function disposeTree(o) {
  const M = new Set(), X = new Set(), GG = new Set();
  o.traverse((n) => { if (n.geometry) GG.add(n.geometry); if (n.isInstancedMesh) n.dispose(); if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => M.add(m)); if (n.shadow && n.shadow.dispose) n.shadow.dispose(); });
  M.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) X.add(m[k]); m.dispose(); }); GG.forEach((x) => x.dispose()); X.forEach((x) => { x.dispose(); const im = x.source && x.source.data; if (im && im.close) im.close(); });
}
// Barcha GPU resurslarini bo'shatish (qayta boshlash va sahifadan chiqishda)
function destroy(g) {
  if (!g || g.dead) return; g.dead = true; gap.jim(); bolim.yop(); document.body.classList.remove("sahna"); tartib && tartib.toxta(); onlayn && onlayn.tamiz(); g.joylar.dispose(); g.scene.environment = null; g.scene.background = null;
  g.chunks.forEach((q) => freeChunk(q.G)); g.chunks.clear(); g.kit.F.concat(g.kit.A).forEach(([q]) => q.dispose()); g.variants.forEach((v) => disposeTree(v)); g.cells.forEach((c) => c.group && c.group.removeFromParent()); disposeTree(g.scene); g.shared.dispose(); g.peopleDispose && g.peopleDispose();
  g.mirror.rt.dispose(); g.sky.dispose(); g.env.dispose(); [g.glow, g.soft, g.plateTex].forEach((t) => t.dispose()); g.scene.clear(); R.renderLists.dispose(); if (G === g) G = null;
}

// ---------- dunyo ----------
const varOf = (i, j) => mod(i * 7 + j * 5 + (i * j & 1), 3);
function placeCells(g, force) { // bosh ekran sahnasi
  const ci = Math.round(g.fx / CX), cj = Math.round(g.fz / CZ); if (!force && ci === g.ci && cj === g.cj) return; g.ci = ci; g.cj = cj;
  const need = []; for (let a = -1; a <= 1; a++) for (let b = -2; b <= 2; b++) need.push([ci + a, cj + b]);
  const free = g.cells.filter((c) => !need.some(([i, j]) => i === c.i && j === c.j));
  for (const [i, j] of need) { if (g.cells.some((c) => c.i === i && c.j === j)) continue; const v = varOf(i, j); let k = free.findIndex((c) => c.v === v); if (k < 0) k = 0; const c = free.splice(k, 1)[0]; if (c.v !== v) { if (c.group) g.old.remove(c.group); c.group = g.variants[v].clone(); g.old.add(c.group); c.v = v; } c.i = i; c.j = j; c.group.position.set(i * CX, 0, j * CZ); }
}
// Shahar bo'laklari: yaqini darrov, qolgani har kadrda bittadan
const VR = 300;
function townStep(g, all) {
  const c = CT.ch, a = Math.floor(g.fx / c), b = Math.floor(g.fz / c), need = []; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const dx = Math.max(0, Math.abs((a + i + .5) * c - g.fx) - c / 2), dz = Math.max(0, Math.abs((b + j + .5) * c - g.fz) - c / 2), d = Math.hypot(dx, dz); if (d < VR && !g.chunks.has((a + i) + "," + (b + j))) need.push([d, a + i, b + j]); }
  need.sort((p, q) => p[0] - q[0]); let n = 0; for (const [d, i, j] of need) { if (!all && n && d > 60) break; const G2 = buildChunk(T, g.shared, g.kit, CT, i, j); g.town.add(G2); g.chunks.set(i + "," + j, { G: G2, i, j }); n++; }
  if (!n) for (const [k, q] of g.chunks) { const dx = Math.max(0, Math.abs((q.i + .5) * c - g.fx) - c / 2), dz = Math.max(0, Math.abs((q.j + .5) * c - g.fz) - c / 2); if (Math.hypot(dx, dz) > VR + 70) { freeChunk(q.G); g.chunks.delete(k); break; } }
  g.joylar.step(g.fx, g.fz, all); g.earth.position.x = Math.round(g.fx / 8) * 8; g.earth.position.z = Math.round(g.fz / 8) * 8;
  if (all || g.lit !== "s" || Math.hypot(g.fx - g.lx, g.fz - g.lz) > 36) { g.lit = "s"; g.lx = g.fx; g.lz = g.fz; const L = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const l of CT.lamps(a + i, b + j)) l.f ? L.push([l.x + l.rx * 2.1, l.z + l.rz * 2.1], [l.x - l.rx * 2.1, l.z - l.rz * 2.1]) : L.push([l.x + l.rx * 2.6, l.z + l.rz * 2.6]); g.shared.lightAt(L, g.lx, g.lz); }
}
const CYC = 27; // svetofor: prospekt yashil -> sariq -> ko'cha yashil -> sariq
function light(t, ax) { const c = mod(t + 23.5, CYC); if (ax === "z") return c < 12 ? "g" : c < 14 ? "y" : "r"; return c >= 15 && c < 23 ? "g" : c >= 23 && c < 25 ? "y" : "r"; }
const roadAt = (x, z) => CT.near(x, z);

function npcPose(n) { const [x, z, tx, tz] = CT.at(n.e, n.d > 0 ? n.s : n.e.len - n.s), k = n.d, o = n.e.o ? (n.l ? .25 : -.22) * n.e.w : Math.max(n.e.w > 10 ? n.e.w * (n.l ? .37 : .13) : n.e.w * .25, .95) - (n.by > 0 ? Math.min(3.1, n.e.w * .5) : 0); return [x - tz * k * o, z + tx * k * o, Math.atan2(tx * k, tz * k)]; }
function placeNpcs(g) { for (const n of g.npcs) { if (!n.e) respawn(g, n); n.o.root.position.set(n.x, 0, n.z); n.o.root.rotation.y = n.h; } }
function stepNpcs(g, dt) {
  const me = g.me; for (const n of g.npcs) {
    if (Math.hypot(n.x - g.fx, n.z - g.fz) > 290) respawn(g, n);
    let want = Math.min(n.vm, [16, 12.5, 11.5, 10.5, 7.5, 7, 5, 4.5, 4][n.e.c]); if (n.hit > 0) { n.hit -= dt; want = 0; }
    const left = n.e.len - n.s; if (n.nx && left < 26 && n.turn > .35) want = Math.min(want, 4.2 + left * .28); if (n.past > 0) { n.past -= dt; want = Math.min(want, 5); }
    let gap = 1e9, ov = 0, ah = null; n.red = false; { const a = CT.stop.get(n.e.id * 2 + (n.d > 0 ? 1 : 0)); if (a) { const q = a.s - n.s - n.len / 2, c = light(g.t, a.ax); if (q > -1.4 && q < 34 && (c === "r" || (c === "y" && q > n.v * n.v / 9))) { want = Math.min(want, q < .5 ? 0 : q * .62); n.red = q < 6; } } } const g0 = 4.4 + n.len / 2; const fx = Math.sin(n.h), fz = Math.cos(n.h), see = (x, z, vx, vz, ex, wd = 1.75) => { const dx = x - n.x, dz = z - n.z, a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx); if (a > 0 && a - ex < gap && b < wd + a * .02 && a < 42) { gap = a - ex; ov = Math.max(0, vx * fx + vz * fz); } };
    for (const m of g.npcs) if (m !== n && m.o.root.visible && !(n.free > 0 && Math.cos(m.h - n.h) < .8)) { const q = gap; see(m.x, m.z, Math.sin(m.h) * m.v, Math.cos(m.h) * m.v, m.len / 2 - 2.2); if (gap < q) ah = m; } if (ah && ah.red && gap < g0 + 4 && Math.cos(ah.h - n.h) > .7) n.red = true; if (tartib.P) see(tartib.P.x, tartib.P.z, 0, 0, 0); { const q = gap; see(me.x, me.z, me.vx, me.vz, 0, n.by > 0 ? 1.3 : 1.75); /* turgan o'yinchini aylanib o'tadi */ if (gap < q && gap < 9 && Math.abs(me.v) < .6 && n.v < .4) { n.bw = (n.bw || 0) + dt; if (n.bw > 1.8) { n.bw = 0; n.by = 6; } } else if (gap >= q) n.bw = 0; if (n.by > 0) { n.by -= dt; if (n.by > 4.8) gap = Math.max(gap, g0 + 2.2); } } if (g.mode === "foot") see(g.manS.x, g.manS.z, 0, 0, -1.5); if (n.free > 0) n.free -= dt;
    if (gap < 40) want = Math.min(want, Math.max(0, ov + (gap - g0) * .7)); if (gap < g0 - .6) want = 0;
    const o = n.v; n.v += clamp(want - n.v, -7.5 * dt, 2.3 * dt); if (n.v < .02) n.v = 0; n.o.brake(want < o - .4 || n.v < .3); if (n.v < .1 && n.hit <= 0 && !n.red) { n.w = (n.w || 0) + dt; if (n.w > 5 && !(n.free > 0)) n.free = 3; if (n.w > 14) { const q = (n.x - g.cam.position.x) * Math.sin(g.ch) + (n.z - g.cam.position.z) * Math.cos(g.ch); if (q < -3 || Math.hypot(n.x - g.fx, n.z - g.fz) > 70) { n.w = 0; respawn(g, n); } } } else n.w = 0;
    n.s += n.v * dt; while (n.s >= n.e.len) { n.s -= n.e.len; const q = n.nx || pickNext(n); if (!q) { respawn(g, n); break; } n.e = q[0]; n.d = q[1]; n.nx = null; } if (!n.nx) { n.nx = pickNext(n); n.turn = 0; if (n.nx) { const [e, d] = n.nx, a = CT.at(n.e, n.d > 0 ? n.e.len : 0), b = CT.at(e, d > 0 ? 0 : e.len); n.turn = 1 - (a[2] * b[2] + a[3] * b[3]) * n.d * d; } }
    // nishon nuqtasini quvib yurish: burilish silliq chiqadi
    const [tx, tz, th] = npcPose(n), dx = tx - n.x, dz = tz - n.z, l = Math.hypot(dx, dz); if (l > 14) { n.x = tx; n.z = tz; n.h = th; } else { const k = 1 - Math.exp(-dt * Math.max(1.5, n.v * .55)); n.x += dx * k; n.z += dz * k; n.h += angD(th - n.h) * (1 - Math.exp(-dt * n.v * .42)); }
    n.o.root.position.set(n.x, 0, n.z); n.o.root.rotation.y = n.h; n.o.wheels && n.o.wheels(n.v * dt / .32, 0);
  }
}
function stepPeds(g, dt) { for (const q of g.peds) { if (q.fall > 0) continue; if (!q.e || Math.hypot(q.x - g.fx, q.z - g.fz) > 95) { let r = null; for (let k = 0; k < 12 && !r; k++) { const a = g.fh + Math.PI / 2 - (Math.random() - .5) * 2.6, R = 30 + Math.random() * 55; r = CT.near(g.fx + Math.cos(a) * R, g.fz + Math.sin(a) * R, 1, (e) => e.len > 12); } if (!r) { q.p.root.visible = false; continue; } q.e = r.e; q.s = r.s; q.d = Math.random() < .5 ? 1 : -1; q.sd = Math.random() < .5 ? 1 : -1; } q.ph += q.v * dt * 3.5; q.s += q.d * q.v * dt; if (q.s < 0 || q.s > q.e.len) { const n = q.s < 0 ? q.e.a : q.e.b, L = CT.adj[n].filter(([e]) => e.len > 6), [e, d] = L[Math.random() * L.length | 0] || [q.e, q.s < 0 ? 1 : -1]; if (e !== q.e || L.length < 2) { q.e = e; } q.d = d; q.s = d > 0 ? .1 : q.e.len - .1; } const [x, z, tx, tz] = CT.at(q.e, q.s), o = (q.e.main ? q.e.w / 2 + 1.6 : q.e.w / 2 - .45 + (q.dodge || 0) * .7) * q.sd, X = x - tz * o, Z = z + tx * o, l = q.x === undefined || Math.hypot(X - q.x, Z - q.z) > 9 ? 1 : 1 - Math.exp(-dt * 3); q.x = lerp(q.x ?? X, X, l); q.z = lerp(q.z ?? Z, Z, l); q.p.root.visible = true; q.p.pose(q.x, q.e.main ? .15 : 0, q.z, Math.atan2(tx * q.d, tz * q.d), q.ph, .5); } }
// joy nomlari: yaqindagi maktab, masjid, bozor ustida yozuv
function labels(g) { if (g.t < (g.lb || 0)) return; g.lb = g.t + .7; g.tags = g.tags || new Map(); for (const p of CT.poi) { const d = Math.hypot(p.x - g.fx, p.z - g.fz), k = g.tags.get(p); if (d < 230 && !k && !p.lm) { const c = document.createElement("canvas"); c.width = 512; c.height = 72; const x = c.getContext("2d"), n = uz(p.n.replace("Shahrixon tumani ", "").replace("Shahrixon tuman ", "")); x.font = "700 34px Archivo,sans-serif"; const w = Math.min(500, x.measureText(n).width + 44); x.fillStyle = "rgba(20,18,30,.82)"; x.beginPath(); x.roundRect ? x.roundRect(256 - w / 2, 4, w, 62, 16) : x.rect(256 - w / 2, 4, w, 62); x.fill(); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 256, 37, 470); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(14, 1.97, 1); s.position.set(p.x, 12.5, p.z); s.layers.set(1); g.town.add(s); g.tags.set(p, s); } else if (d > 260 && k) { k.removeFromParent(); k.material.map.dispose(); k.material.dispose(); g.tags.delete(p); } } }
function pickNext(n) { const v = n.d > 0 ? n.e.b : n.e.a, L = CT.adj[v].filter(([e, d]) => !(e.o && d < 0) && e.c < (n.bus ? 4 : 6)); let c = L.filter(([e]) => e !== n.e); if (!c.length) c = CT.adj[v].length > 1 || n.e.o ? [] : L.filter(([e]) => e === n.e); if (!c.length) return null; const a = CT.at(n.e, n.d > 0 ? n.e.len : 0); let s = 0; const w = c.map(([e, d]) => { const b = CT.at(e, d > 0 ? 0 : e.len), k = (a[2] * b[2] + a[3] * b[3]) * n.d * d, q = [9, 8, 7, 5, 2, 1][e.c] * (k > .8 ? 3 : k < -.5 ? .05 : 1); s += q; return q; }); let r = Math.random() * s; for (let i = 0; i < c.length; i++) if ((r -= w[i]) <= 0) return c[i]; return c[0]; }
function respawn(g, n) {
  for (let k = 0; k < 26; k++) { const a = Math.random() * 6.283, R = k < 18 ? 150 + Math.random() * 110 : 60 + Math.random() * 180, r = CT.near(g.fx + Math.cos(a) * R, g.fz + Math.sin(a) * R, 1, (e) => e.c < (n.bus ? 3 : k < 12 ? 4 : 6)); if (!r) continue; const d = Math.hypot(r.x - g.fx, r.z - g.fz); if (d > 285 || d < 45) continue; n.e = r.e; n.d = r.e.o || Math.random() < .5 ? 1 : -1; n.l = Math.random() < .5 ? 1 : 0; n.s = n.d > 0 ? r.s : r.e.len - r.s; const [x, z, h] = npcPose(n); if (g.npcs.some((m) => m !== n && m.e && Math.hypot(m.x - x, m.z - z) < 14)) continue; n.x = x; n.z = z; n.h = h; n.v = 6; n.nx = null; n.hit = 0; n.o.root.visible = true; return; }
  const r = CT.far(g.fx, g.fz, (e) => e.c < 6); n.e = r.e; n.d = 1; n.s = 0; n.x = g.fx + 600; n.z = g.fz; n.h = 0; n.v = 0; n.nx = null; n.o.root.visible = false;
}

// ---------- marshrut ----------
function setDest(g, x, z, ph, name, pay = 0) { g.dest = { x, z, ph, pay, name }; g.mark.position.x = x; g.mark.position.z = z; g.mark.visible = true; g.mark.material.color.setHex(ph ? 0x58b7ff : 0xffc53a); g.route = []; g.rr = 0; }
function pickDest(g, first) { // taksi: avval yo'lovchi (ph 0), keyin uning manzili (ph 1)
  const ph = first || !g.dest ? 0 : 1 - g.dest.ph, p = g.me; let r = null, name = "", d = 0;
  for (let k = 0; k < 40; k++) { let x, z; name = ""; if (ph && k < 14 && Math.random() < .6) { const q = CT.poi[Math.random() * CT.poi.length | 0]; x = q.x; z = q.z; name = q.n; } else { const a = Math.random() * 6.283, R = ph ? 700 + Math.random() * 1600 : 160 + Math.random() * 320; x = p.x + Math.cos(a) * R; z = p.z + Math.sin(a) * R; } r = CT.near(x, z, 3, (e) => e.c < 6); if (!r) continue; d = Math.hypot(r.x - p.x, r.z - p.z); if (d > (ph ? 450 : 90) && d < (ph ? 3200 : 700)) break; }
  if (!r) r = CT.far(p.x + 300, p.z, (e) => e.c < 6); const o = r.e.w * .25; setDest(g, r.x - r.tz * o, r.z + r.tx * o, ph, name || CT.name(r)); if (ph) { const L = CT.route(p.x, p.z, g.dest.x, g.dest.z); let km = 0; for (let i = 1; i < L.length; i++) km += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); g.dest.pay = Math.round((180000 + km * 180) / 10000) * 10000; }
}
function route(g) { // yo'nalish: yurgan sari boshidan qisqaradi, chetlansa qayta hisoblanadi
  if (!g.dest) return []; const p = g.mode === "foot" ? g.manS : g.me; let L = g.route; if (L.length > 1) { let b = 0, bd = 1e9, bx = 0, bz = 0; for (let i = 1; i < Math.min(L.length, 40); i++) { const [x0, z0] = L[i - 1], dx = L[i][0] - x0, dz = L[i][1] - z0, t = clamp(((p.x - x0) * dx + (p.z - z0) * dz) / (dx * dx + dz * dz || 1e-6), 0, 1), d = Math.hypot(x0 + dx * t - p.x, z0 + dz * t - p.z); if (d < bd) { bd = d; b = i; bx = x0 + dx * t; bz = z0 + dz * t; } } if (bd < 24) return [[bx, bz], ...L.slice(b)]; }
  if (g.t < (g.rr || 0)) return L; g.rr = g.t + 1.5; return CT.route(p.x, p.z, g.dest.x, g.dest.z);
}

// ---------- o'yinchi ----------
const TH = [30, 62, 102, 140, 190]; // har uzatma tugaydigan tezlik
function steerIn() { const k = inp.keyR - inp.keyL; return clamp(k || inp.steer, -1, 1); }
function stepCar(g, dt) {
  const m = g.me, act = g.mode === "car" && !g.cuff && !g.av, gz = act ? inp.gaz : 0, br0 = act ? inp.brake : 1, dr = act && inp.drift, st = act ? steerIn() : 0;
  const fx = Math.sin(m.h), fz = Math.cos(m.h); let vl = m.vx * fx + m.vz * fz, vs = m.vx * fz - m.vz * fx; let kmh = Math.abs(vl) * 3.6;
  if (act) { if (inp.gaz) { m.gear = "D"; m.rv = 0; } else if (inp.brake) { m.rv = Math.abs(vl) < .35 || m.gear === "R" ? (m.rv || 0) + dt : 0; if (m.rv > .32) m.gear = "R"; } else if (Math.abs(vl) < .3) { m.gear = "N"; m.rv = 0; } }
  const rev = act && m.gear === "R" && inp.brake;
  const nit = act && inp.nitro && g.nitro > .01 && gz && m.gear === "D"; g.nitro = clamp(g.nitro + (nit ? -dt / 3.6 : dt / 16), 0, 1); g.nit = nit;
  const br = rev ? 0 : br0;
  const top = (g.spec[3] + (nit ? 15 + g.spec[3] * .12 : 0)) / 3.6, has = g.fuel > 0 && g.health > .02; let a = 0;
  if (rev && has) a = -3.4 * (1 - clamp(-vl / 7.5, 0, 1)); else if (gz && has) { if (m.gear === "D") a = (nit ? g.spec[4] + 4.1 : g.spec[4]) * (1 - Math.pow(clamp(vl / top, 0, 1), 2)); else if (m.gear === "R") a = -3.6 * (1 - clamp(-vl / 8.5, 0, 1)); }
  if (m.gear === "P") a = -Math.sign(vl) * 12; a -= vl * .035 + Math.sign(vl) * (Math.abs(vl) > .1 ? .25 : 0);
  let nv = vl + a * dt; if (br) nv = Math.abs(vl) < 9.5 * dt ? 0 : vl - Math.sign(vl) * 9.5 * dt; if (m.gear === "P" && Math.abs(nv) < .4) nv = 0; if (dr) nv *= 1 - .22 * dt;
  m.st += (st - m.st) * Math.min(1, dt * 7); const lim = lerp(.56, .10, clamp(kmh / 120, 0, 1)) * (dr ? 1.75 : 1);
  m.h -= nv / 2.62 * Math.tan(m.st * lim) * dt;
  const grip = dr ? 1.5 : lerp(9, 5.5, clamp(kmh / 130, 0, 1)); vs *= Math.exp(-grip * dt);
  // yo'nalish o'zgardi: tezlikni yangi o'qqa qayta qo'yish (sirpanish shu yerda paydo bo'ladi)
  const gx = Math.sin(m.h), gz2 = Math.cos(m.h), wx = fx * nv + fz * vs, wz = fz * nv - fx * vs; const ovl = wx * gx + wz * gz2, ovs = wx * gz2 - wz * gx; m.vx = gx * ovl + gz2 * ovs; m.vz = gz2 * ovl - gx * ovs;
  const px = m.x, pz = m.z; m.x += m.vx * dt; m.z += m.vz * dt; collide(g, m, px, pz, dt);
  const sp = m.vx * gx + m.vz * gz2; m.acc = lerp(m.acc || 0, (sp - vl) / dt, .15); m.v = sp; m.brake = !!br && act; m.slip = Math.abs(m.vx * gz2 - m.vz * gx);
  g.fuel = clamp(g.fuel - dt * (gz ? .00075 : .0001) * (nit ? 2 : 1), 0, 1);
  g.warn = (g.warn || 0) - dt;
  if (g.warn <= 0 && act && (g.fuel < .1 || g.health <= .02)) { g.warn = 9; toast(g.health <= .02 ? "Mashina buzildi. Pauzada “Yoqilg'i va ta'mir”ni bosing" : g.fuel <= 0 ? "Yoqilg'i tugadi. Pauzada to'ldiring" : "Yoqilg'i kam. To'xtab, pauzada to'ldiring"); }
  const s = Math.abs(sp) * 3.6; m.dg = m.dg || 1; if (m.dg < 5 && s > TH[m.dg - 1] * (gz ? 1 : .66)) m.dg++; else if (m.dg > 1 && s < TH[m.dg - 2] * (gz ? .8 : .5)) m.dg--; let rp = Math.max(.85, 4.8 * s / TH[m.dg - 1]); if ((m.gear === "N" || m.gear === "P") && gz) rp = 4.6; if (gz) rp += .45; m.rpm += (clamp(rp, .7, 7.8) - m.rpm) * Math.min(1, dt * 6);
  m.pitch += (clamp(-m.acc * .0055, -.04, .045) - m.pitch) * Math.min(1, dt * 6); m.roll += (clamp(m.st * kmh * .00055, -.05, .05) - m.roll) * Math.min(1, dt * 6);
  if (act && g.dest && g.dest.ph !== 3 && kmh < 14 && Math.hypot(m.x - g.dest.x, m.z - g.dest.z) < 6) { const D = g.dest; if (D.ph === 2) { g.dest = null; g.mark.visible = false; toast(`Yetib keldingiz: ${D.name}`); suhbat.yetdi(); } else if (D.ph === 3) { /* topshiriq bekati: topshiriq.js hal qiladi */ } else if (!D.ph) { pickDest(g); toast(`Yo'lovchi o'tirdi. ${g.dest.name}, ${som(g.dest.pay)}`); suhbat.oldi(g); } else { const w = Math.round(D.pay * (.6 + .4 * g.health) / 1000) * 1000; g.cash += w; g.deliveries++; pickDest(g); toast(`Yetib keldingiz: +${som(w)}`); suhbat.tushdi(); } g.route = []; save(); }
  if (act && SAVE.mode === "erkin" && m.v > 3) { g.odo = (g.odo || 0) + m.v * dt; if (g.odo > 500) { g.odo -= 500; g.cash += 40000; save(); } }
}
const onPave = (r) => !!r && r.e.main && r.m > .05 && r.m < 3.1;
function collide(g, m, px, pz, dt) {
  const sp = Math.hypot(m.vx, m.vz), bump = (nx, nz, k) => { const d = m.vx * nx + m.vz * nz; if (d < 0) { m.vx -= nx * d * (1 + k); m.vz -= nz * d * (1 + k); if (-d > 2.5) { g.health = clamp(g.health - (-d - 2) * .012, .0, 1); g.shake = Math.min(.5, -d * .04); } return -d; } return 0; };
  // bino va devorlar: mashina bo'ylab uch doira
  { const fx = Math.sin(m.h), fz = Math.cos(m.h); for (let k = 0; k < 2; k++) for (const o of [1.45, 0, -1.45]) { const h = CT.hit(m.x + fx * o, m.z + fz * o, .88); if (!h) continue; if (h[2] > 2.2) { m.x = px; m.z = pz; m.vx *= -.2; m.vz *= -.2; continue; } bump(h[0], h[1], .2); m.x += h[0] * h[2]; m.z += h[1] * h[2]; } }
  const bb = CT.D.bb || [-CT.ch * 33 - 384, -CT.ch * 29, CT.ch * 33 + 384, CT.ch * 29]; if (m.x < bb[0] || m.x > bb[2] || m.z < bb[1] || m.z > bb[3]) { m.x = px; m.z = pz; m.vx *= -.3; m.vz *= -.3; toast("Shahrixon xaritasi shu yerda tugaydi"); }
  // chiroq ustunlari
  for (const l of CT.lamps(Math.floor(m.x / CT.ch), Math.floor(m.z / CT.ch))) { const dx = m.x - l.x, dz = m.z - l.z, d = Math.hypot(dx, dz); if (d < 1.1 && d > .001) { bump(dx / d, dz / d, .3); m.x += dx / d * (1.1 - d); m.z += dz / d * (1.1 - d); } }
  // bordyur silkitadi, dalada sekinlashadi
  const r = roadAt(m.x, m.z), up = onPave(r), soil = !r || r.m > (r.e.main ? 3.4 : .6); if (up !== !!m.up) { m.up = up; if (sp > 1) { g.shake = Math.max(g.shake || 0, Math.min(.3, sp * .02)); m.vx *= .9; m.vz *= .9; } } if (up) { m.vx *= 1 - .4 * dt; m.vz *= 1 - .4 * dt; } if (soil) { const k = 1 - clamp(sp / 9, 0, 1.6) * dt; m.vx *= k; m.vz *= k; }
  m.y = lerp(m.y || 0, up ? .15 : 0, Math.min(1, dt * 14));
  const fx = Math.sin(m.h), fz = Math.cos(m.h); for (const n of g.npcs) { if (Math.abs(n.x - m.x) + Math.abs(n.z - m.z) > 9) continue; const ex = Math.sin(n.h), ez = Math.cos(n.h); for (const a of [-1.25, 0, 1.25]) for (const b of [-1.25, 0, 1.25]) { const dx = m.x + fx * a - n.x - ex * b, dz = m.z + fz * a - n.z - ez * b, d = Math.hypot(dx, dz); if (d < 1.72 && d > .001) { const nx = dx / d, nz = dz / d, rel = (m.vx - ex * n.v) * nx + (m.vz - ez * n.v) * nz; m.x += nx * (1.72 - d); m.z += nz * (1.72 - d); if (rel < 0) { m.vx -= nx * rel * 1.15; m.vz -= nz * rel * 1.15; if (rel < -2.2 && n.hit <= 0) { g.health = clamp(g.health + rel * .014, 0, 1); g.shake = Math.min(.5, -rel * .05); n.hit = 3; if (sp > 1.6) rel < -3.4 && tartib.yth(g); } n.v = Math.max(0, n.v + rel * .3); } } } }
  { const u = onlayn.tosh(m); if (u > 2.2) g.shake = Math.min(.5, u * .05); }
}
function stepMan(g, dt) {
  const s = g.manS, kx = inp.jx + inp.keyR - inp.keyL, ky = inp.jy + (inp.gaz ? 1 : 0) - (inp.brake ? 1 : 0), L = Math.min(1, Math.hypot(kx, ky)), run = L > .92 || inp.nitro, f = L < .12 || g.cuff || tartib.sorovda ? 0 : run ? 4.4 : 1.8 * L; s.v += (f - s.v) * Math.min(1, dt * 8);
  if (f) s.h += angD(g.ch - Math.atan2(kx, ky) - s.h) * Math.min(1, dt * 9); const x = s.x + Math.sin(s.h) * s.v * dt, z = s.z + Math.cos(s.h) * s.v * dt;
  const ok = (a, b) => !CT.hit(a, b, .32) && Math.hypot(a - g.me.x, b - g.me.z) > 1.25 && !g.npcs.some((n) => Math.hypot(a - n.x, b - n.z) < 1.3); if (ok(x, z)) { s.x = x; s.z = z; } else if (ok(x, s.z)) s.x = x; else if (ok(s.x, z)) s.z = z; else s.v = 0;
  s.vy = (s.vy || 0) - 11 * dt; s.y = Math.max(0, (s.y || 0) + s.vy * dt); if (!s.y) s.vy = Math.max(0, s.vy); s.ph += s.v * dt * (run ? 2.7 : 3.5); const r = roadAt(s.x, s.z); g.man.pose(s.x, (onPave(r) ? .15 : 0) + s.y, s.z, s.h, s.ph, s.y ? .9 : Math.min(1, Math.abs(s.v) / 1.7) * (run ? .85 : .5));
}
function jump() { const s = G && G.mode === "foot" && G.manS; if (s && !s.y) { s.vy = 4.3; s.y = .01; } }
function toggleFoot() {
  const g = G; if (!g || g.cuff || tartib.sorovda) return; const m = g.me; if (g.mode === "foot" && tartib.olinmaydi(g)) return; if (g.mode === "car") { if (Math.abs(m.v) > 1.2) return toast("Avval to'xtang"); m.gear = "P"; m.vx = m.vz = 0; const s = g.manS; s.h = m.h; s.v = 0; for (const k of [1.75, -1.75]) { s.x = m.x + Math.cos(m.h) * k; s.z = m.z - Math.sin(m.h) * k; if (!CT.hit(s.x, s.z, .32) && !g.npcs.some((n) => Math.hypot(s.x - n.x, s.z - n.z) < 1.6)) break; } g.mode = "foot"; g.man.root.visible = true; stepMan(g, .001); }
  else { if (Math.hypot(g.manS.x - m.x, g.manS.z - m.z) > 3.6) return toast("Mashinangizga yaqinroq boring"); g.mode = "car"; g.man.root.visible = false; m.gear = "D"; }
  modeUi(); updateHud(g, true);
}

function modeUi() { const f = G.mode === "foot"; document.querySelectorAll(".car1").forEach((e) => { e.hidden = f; }); document.querySelectorAll(".foot1").forEach((e) => { e.hidden = !f; }); releaseAll(); }
// Taksi: piyodani mashinasi yoniga olib keladi; yaqin bo'lsa — markazga (mashina ham o'sha yerda)
let ride = 0;
const txNarx = (d) => Math.round((8000 + d * 4.2) / 500) * 500;
function taxiRoyxat() { const g = G, p = g.manS, U = new Set(), L = []; const uz1 = Math.hypot(p.x - g.me.x, p.z - g.me.z); for (const q of CT.poi) { const n = q.n.replace(/Shahrixon tumani? /, ""); if (/^Bog.cha/.test(n) || U.has(n) || /bozori$/.test(n)) continue; U.add(n); L.push([n, q.x, q.z, Math.hypot(q.x - p.x, q.z - p.z) * 1.3]); } L.sort((a, b) => a[3] - b[3]); if (uz1 > 40) L.unshift(["Mashinangiz yoniga", g.me.x, g.me.z, uz1 * 1.3, 1]); const B = $("txL"); B.textContent = ""; for (const q of L) { if (q[3] < 90 && !q[4]) continue; const b = document.createElement("button"), s = document.createElement("span"), i = document.createElement("i"); s.textContent = uz(q[0]); i.textContent = uz(`${(q[3] / 1000).toFixed(1).replace(".", ",")} km, ${som(txNarx(q[3]))}`); b.append(s, i); b.onclick = () => { $("txl").hidden = true; taxi(q); }; B.append(b); } B.scrollTop = 0; releaseAll(); $("txl").hidden = false; }
function taxi(q) {
  const g = G; if (!g || g.mode !== "foot" || ride || g.cuff || tartib.sorovda) return; const yd = SAVE.yard && SAVE.yard.car === SAVE.car; if (yd && tartib.darvoza(g) < 25) return toast("Jarima maydoni shu yerda. Darvozaga boring"); if (!yd && !(q && q[0])) return taxiRoyxat(); const nx = yd ? 20000 : txNarx(q[3]); if (g.cash < nx) return toast(`Taksi uchun ${som(nx)} kerak`); ride = 1; releaseAll(); effekt("eshik", { g: .5 }); $("fade").classList.add("on"); $("fadeT").textContent = uz(yd ? "Taksi: jarima maydoni" : `Taksi: ${q[0]}`);
  setTimeout(() => { ride = 0; $("fade").classList.remove("on"); if (G !== g || g.mode !== "foot") return; g.cash = Math.max(0, g.cash - nx); if (yd) { tartib.maydon(g); updateHud(g, true); save(); return toast(`Yetib keldingiz. −${som(nx)}`); } const s = g.manS, m = g.me; if (q[4]) { s.x = m.x + Math.cos(m.h) * 2; s.z = m.z - Math.sin(m.h) * 2; s.h = m.h; } else { const r = CT.near(q[1], q[2], 6, (e) => e.c < 6 && e.len > 8) || CT.far(q[1], q[2], (e) => e.c < 6), o = r.e.w / 2 + 1.2, k = Math.sign((q[1] - r.x) * -r.tz + (q[2] - r.z) * r.tx) || 1; s.x = r.x - r.tz * o * k; s.z = r.z + r.tx * o * k; s.h = Math.atan2(q[1] - s.x, q[2] - s.z); } s.v = 0; g.route = []; joyla(g); save(); toast(`${q[0]}: yetib keldingiz. −${som(nx)}`); }, 1500);
}
// piyodada mashina ustidagi belgi
const _b = new T.Vector3(); function belgim(g) { const e = $("mby"), f = g.mode === "foot"; if (!f) { if (!e.hidden) e.hidden = true; return; } const m = g.me, d = Math.hypot(g.manS.x - m.x, g.manS.z - m.z); _b.set(m.x, 2.5, m.z).project(g.cam); const k = d > 5 && _b.z < 1 && Math.abs(_b.x) < .95 && Math.abs(_b.y) < .95; e.hidden = !k; if (k) { const w = $("stage").clientWidth, h = $("stage").clientHeight; e.style.transform = `translate(${((_b.x + 1) / 2 * w).toFixed(1)}px,${((1 - _b.y) / 2 * h).toFixed(1)}px) translate(-50%,-100%)`; const t = `Mashinangiz ${d > 999 ? (d / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(d) + " m"}`; if (hud.mby !== t) put("mby", t); } }
// 📍 chiqib kirganda oxirgi joydan davom etadi (tanlangan joy o'zgarmagan bo'lsa)
function resume(g) { const p = SAVE.pos; if (!p || p.j !== SAVE.joy || !Number.isFinite(p.x) || !Number.isFinite(p.z) || Math.hypot(p.x, p.z) > 16000) return; const m = g.me; m.x = p.x; m.z = p.z; m.h = p.h || 0; m.vx = m.vz = m.v = 0; g.fx = m.x; g.fz = m.z; g.fh = m.h; townStep(g, true); g.npcs.forEach((n) => { if (!n.e || Math.hypot(n.x - m.x, n.z - m.z) > 280 || Math.hypot(n.x - m.x, n.z - m.z) < 30) respawn(g, n); }); placeNpcs(g); }
function spawn(g, j) { // j: JOY qatori; [nom, x, z] yoki [nom, null] — tasodifiy
  const m = g.me; let r; if (j[1] === null) { for (let k = 0; k < 60 && !r; k++) { const a = Math.random() * 6.283, R = Math.sqrt(Math.random()) * 2600; r = CT.near(Math.cos(a) * R, Math.sin(a) * R, 2, (e) => e.c < 6 && e.len > 25 && e.w > 4.5); } } r = r || CT.far(j[1] || 0, j[2] || 0, (e) => e.c < 5 && e.len > 20 && e.w > 5); const s = clamp(r.s, 8, Math.max(8, r.e.len - 8)), [x, z, tx, tz] = CT.at(r.e, s), o = r.e.o ? 0 : r.e.w * .25; m.x = x - tz * o; m.z = z + tx * o; m.h = Math.atan2(tx, tz); m.vx = m.vz = m.v = m.st = m.slip = 0; m.gear = "N"; m.y = 0; m.up = false; g.fx = m.x; g.fz = m.z; g.fh = m.h; townStep(g, true); g.npcs.forEach((n) => { if (!n.e || Math.hypot(n.x - m.x, n.z - m.z) > 280 || Math.hypot(n.x - m.x, n.z - m.z) < 30) respawn(g, n); }); placeNpcs(g); g.peds.forEach((q) => { q.e = null; }); g.lb = 0; }

// Spidometr bosilganda: yoqilg'i to'ldirish va ta'mirlash (o'yin puliga)
function service() {
  const g = G; if (!g || g.mode !== "car") return;
  const c = Math.round(((1 - g.fuel) * 30 + (1 - g.health) * 80) * 18000);
  if (c < 15000) return toast("Yoqilg'i to'la, mashina soz");
  if (Math.abs(g.me.v) > 1.5) return toast("Avval to'xtang");
  g.cash = Math.max(0, g.cash - c); g.fuel = 1; g.health = 1; g.warn = 0; save(); toast(`Yoqilg'i va ta'mir: −${som(c)}`); updateHud(g);
}
// ---------- tutun, kamera, muhit ----------
function puff(g, x, y, z, o) { const p = g.smoke.find((q) => q.l <= 0); if (!p) return; p.l = p.m = o.l; p.vx = o.vx + (Math.random() - .5) * .25; p.vy = o.vy; p.vz = o.vz + (Math.random() - .5) * .25; p.k = o.k; p.g = o.g; p.s.position.set(x, y, z); p.s.scale.setScalar(o.s); p.s0 = o.s; p.s.visible = true; p.s.material.rotation = Math.random() * 6; }
function stepSmoke(g, dt) {
  if (g.health < .5) { g.sZ = (g.sZ || 0) - dt; if (g.sZ <= 0) { const q = g.me, k = 1 - g.health * 2; g.sZ = .16 - k * .08; puff(g, q.x + Math.sin(q.h) * 1.5, .95 + (q.y || 0), q.z + Math.cos(q.h) * 1.5, { l: 1.7, vx: q.vx * .55, vz: q.vz * .55, vy: 1.25, k: .25 + k * .4, g: 1.5, s: .4 }); } }
  const m = g.me, fx = Math.sin(m.h), fz = Math.cos(m.h); g.sT = (g.sT || 0) - dt; if (g.sT <= 0) { const load = g.mode === "car" && inp.gaz; g.sT = load ? .05 : .09; if (g.mode === "car" || m.gear !== "P") { const lx = -.47; puff(g, m.x - fx * 2.26 + fz * -lx, .25, m.z - fz * 2.26 - fx * -lx, { l: load ? 1.2 : 1.9, vx: m.vx * .35 - fx * .42, vz: m.vz * .35 - fz * .42, vy: .20, k: g.nit ? .7 : .52, g: 1.05, s: .26 }); } }
  if (m.slip > 2.2) for (const s of [-.75, .75]) puff(g, m.x - fx * 1.3 + fz * s, .22, m.z - fz * 1.3 - fx * s, { l: .9, vx: m.vx * .2, vz: m.vz * .2, vy: .5, k: .34, g: 2.2, s: .5 });
  for (const p of g.smoke) { if (p.l <= 0) continue; p.l -= dt; const a = 1 - p.l / p.m; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; p.s.scale.setScalar(p.s0 + p.g * a); p.s.material.opacity = p.k * Math.sin(Math.min(1, a * 2.6) * 1.57) * (1 - a); if (p.l <= 0) p.s.visible = false; }
}
const _t = new T.Vector3();
function camUpdate(g, dt, snap) {
  const f = g.mode === "foot", p = f ? g.manS : g.me, wd = g.cam.aspect > 1.2, dist = f ? (wd ? 4.6 : 4.1) : (wd ? 7.6 : 7.7) + clamp(Math.abs(g.me.v) * .022, 0, .9) + (g.nit ? .5 : 0), hgt = f ? 1.95 : wd ? 2.35 : 2.05; const back = !f && g.me.gear === "R" && g.me.v < -.6 ? 0 : 0;
  if (f && g.cam && !snap) { const mv = Math.min(1, g.manS.v / 1.5); g.ch += angD(p.h - g.ch) * Math.min(1, dt * 1.3 * mv) * (Math.cos(p.h - g.ch) > -.3 ? 1 : 0); }
  let want = f && !snap ? g.ch : p.h + back; if (!f && g.me.slip > .5 && g.me.v > 3) want = lerpA(want, Math.atan2(g.me.vx, g.me.vz), .45); g.ch = snap ? want : g.ch + angD(want - g.ch) * Math.min(1, dt * (f ? 5 : 4.2)); g.cd = snap ? dist : lerp(g.cd, dist, Math.min(1, dt * 3));
  g.shake = (g.shake || 0) * Math.exp(-dt * 6); const sx = (Math.random() - .5) * g.shake, sy = (Math.random() - .5) * g.shake; g.cam.position.set(p.x - Math.sin(g.ch) * g.cd + sx, hgt + sy, p.z - Math.cos(g.ch) * g.cd);
  _t.set(p.x + Math.sin(g.ch) * 9, f ? 1.35 : 1.30, p.z + Math.cos(g.ch) * 9); g.cam.lookAt(_t); if (g.kirish > 0) { g.kirish = (g.kirT - performance.now()) / 1000; document.body.classList.toggle("kirish", g.kirish > 0); if (inp.gaz || inp.brake || inp.keyL || inp.keyR || inp.jx || inp.drag) { g.kirish = 0; document.body.classList.remove("kirish"); } else { const s = siteOf("bozor"), k = clamp(g.kirish / 4.5, 0, 1), [a, b] = uz2(s, 7 - 14 * k, 20 + 7 * k), [c, d] = uz2(s, 0, 7); g.cam.position.set(a, 2.1 + k * 1.5, b); g.cam.lookAt(c, 6.2, d); } } if (avariya) avariya.kamera(g); g.cam.updateMatrixWorld();
}
const lerpA = (a, b, k) => a + angD(b - a) * k;
const OBH = ["quyosh", "bulut", "yomgir", "qor"], OBN = { quyosh: "Quyoshli", bulut: "Bulutli", yomgir: "Yomg'ir", qor: "Qor" };
function applyWeather() { if (!G) return; const s = weather === "qor", q = weather === "quyosh", b = weather === "bulut", past = quality === "past"; G.fall.visible = !b && !q; G.fall.material.uniforms.sn.value = s ? 1 : 0; G.mirror.u.uSnow.value = s ? 1 : 0; G.mirror.u.uWet.value = q ? 0 : 1; G.shared.snow(s); G.scene.fog.near = q ? 150 : b ? 40 : 14; G.scene.fog.far = q ? 460 : b ? 330 : s ? 220 : 250; $("mW").textContent = uz(OBN[weather]);
  // quyoshli kunda binolar ham soya tashlaydi: soya maydoni kengroq
  const k = q && !past; G.shared.soya = k; G.chunks.forEach((c) => c.G.children.forEach((m) => { if (m.userData.bino) m.castShadow = k; })); const S = G.sun.shadow, w = k ? 62 : 22, n = k ? 2048 : 1024; if (S.camera.right !== w) { Object.assign(S.camera, { left: -w, right: w, top: w, bottom: -w, far: k ? 170 : 90 }); S.camera.updateProjectionMatrix(); S.mapSize.set(n, n); if (S.map) { S.map.dispose(); S.map = null; } S.radius = k ? 2.5 : 5; S.normalBias = k ? .09 : .04; } G.day = -1; }
const VAQT = { shom: [19 * 60 + 4, "Shom"], kun: [13 * 60, "Kun"], tun: [22 * 60 + 30, "Tun"], tong: [7 * 60, "Tong"] };
const dayOf = (c) => { const h = mod(c, 1440) / 60; return h < 6 ? 0 : h < 8 ? (h - 6) / 2 : h < 17.2 ? 1 : h < 19.5 ? 1 - (h - 17.2) / 2.3 : 0; }, duskOf = (d) => Math.min(1, 4.4 * d * (1 - d));
const _w = new T.Color(), SUN0 = new T.Color(0xf3f4f2), HEM0 = new T.Color(0xdfe6ec);
function stepLight(g) { // soatga qarab qorong'ilashadi, shomda ufq iliq
  const d = dayOf(g.clock), k = .40 + .60 * d; if (Math.abs((g.day ?? -1) - d) < .004) return; g.day = d; const u = duskOf(d); const ks = weather === "quyosh" ? d : 0; if (Math.abs(u - g.du) > .06 || (ks > .5) !== !!g.och) { g.och = ks > .5; g.du = u; paintSky(R, g.sky, u); if (Math.abs(u - (g.eu ?? 9)) > .24 || g.och !== g.eo) { g.eu = u; g.eo = g.och; bakeEnv(g); } }
  g.hemi.intensity = .62 * k; g.hemi.color.copy(HEM0).lerp(_w.setHex(0xb9b4d8), u * .6); g.sun.intensity = .85 * k * (1 + u * .9) + ks * (1 - u * .5) * 3.6; g.hemi.intensity *= 1 - ks * .1; g.sun.color.copy(SUN0).lerp(_w.setHex(0xfff1d8), ks).lerp(_w.setHex(0xffa25c), u * .85);
  g.scene.environmentIntensity = 1.15 * k * (1 - ks * .42); g.scene.fog.color.copy(g.fogBase).lerp(_w.setRGB(.60, .72, .88), ks * (1 - u)).lerp(_w.setRGB(.66, .31, .27), u * .62).multiplyScalar(k * k * .75 + k * .25); g.dome.material.color.setScalar(k * k * .75 + k * .25); g.shared.night(1 - d); g.joylar.night(1 - d); g.mirror.u.uNight.value = 1 - d; g.smoke.forEach((p) => p.s.material.color.setHex(0xb9bec2).multiplyScalar(.16 + .84 * d));
}

// ---------- HUD ----------
let hud = {};
function hudInit() { hud = {}; $("mT").value = CONFIG.plate.text; $("mP").textContent = uz(CONFIG.plate.on ? "Yoqilgan" : "O'chirilgan"); }
const put = (id, v) => { if (hud[id] !== v) { hud[id] = v; $(id).textContent = uz(v); } };
// aholi yashash joyida 60, tashqarida 100, maktab va shifoxona oldida 50, mahalla ichida 30
const limJoy = (e, x, z) => { if (!e.main) return 30; if (CT.poi.some((p) => /maktab|kasalxona|shifoxona|bog.?cha/i.test(p.n) && Math.abs(p.x - x) < 70 && Math.abs(p.z - z) < 70)) return 50; return e.c === 0 && Math.hypot(x, z) > 2300 ? 100 : 60; };
const limOf = (r) => !r ? 40 : limJoy(r.e, r.x, r.z);
function updateHud(g) {
  const m = g.me, f = g.mode === "foot", p = f ? g.manS : m, r = roadAt(p.x, p.z), v = Math.round(Math.abs(m.v) * 3.6), lim = limOf(r); put("cash", som(g.cash)); { const z = Math.round((1 - g.health) * 100); put("zarar", `Zarar ${z}%`); const zy = f || z < 5; if ($("zarar").hidden !== zy) $("zarar").hidden = zy; put("tushT", g.health <= .02 ? "Evakuator chaqirish" : "Mashinadan tushish"); } put("street", CT.name(r));
  if (!f) { put("dS", String(v)); put("dG", m.gear === "D" ? String(m.dg || 1) : m.gear); put("dP", Math.round(g.fuel * 100) + "%"); put("lim", String(lim)); $("lim").classList.toggle("over", v > lim + 5); $("dS").classList.toggle("over", v > lim + 5); $("dF").classList.toggle("low", g.fuel < .15); $("rI").style.transform = `scaleX(${clamp(m.rpm / 8, .02, 1)})`; $("nitro").style.setProperty("--n", Math.round(g.nitro * 100) + "%"); }
  { const q = !f && g.radar.yaqin; put("rad", q ? `Kamera ${Math.max(10, Math.round(q.d / 10) * 10)} m · ${q.lim}` : ""); $("rad").hidden = !q; $("rad").classList.toggle("bad", !!q && v - 5 > q.lim); }
  let t = ""; if (f && SAVE.yard && SAVE.yard.car === SAVE.car) t = "Jarima maydoni darvozasi " + Math.round(tartib.darvoza(g)) + " m"; else if (f) t = "Mashinangizgacha " + Math.max(1, Math.round(Math.hypot(p.x - m.x, p.z - m.z) - .9)) + " m"; else if (g.dest) { let d = 0; for (let i = 1; i < g.route.length; i++) d += Math.hypot(g.route[i][0] - g.route[i - 1][0], g.route[i][1] - g.route[i - 1][1]); t = (g.dest.ph ? g.dest.name : "Yo'lovchini oling") + " · " + (d > 999 ? (d / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(d / 10) * 10 + " m"); } if (!t && !f && ui === "play" && SAVE.mode === "erkin") t = `Topshiriqlar ${topshiriq.bajar()}/${topshiriq.soni}  ›`; { const y = topshiriq.yozuv(); if (y && !f) t = y + "  " + t; } if (hud.info !== t) { put("info", t); $("info").hidden = !t; }
}
// xarita: bo'lak bo'yicha tayyor Path2D (yo'llar toifasi bilan, binolar)
const PC = new Map();
function chunkPath(i, j) { const k = i + "," + j; let q = PC.get(k); if (q) return q; const c = CT.ch, D = CT.cdat(i, j), B = new Path2D(), S = new Path2D(), W = new Path2D(), X = new Path2D(), ring = (P, r) => { let x = i * c, z = j * c; for (let n = 0; n < r.length; n += 2) { x += r[n] / 10; z += r[n + 1] / 10; n ? P.lineTo(x, z) : P.moveTo(x, z); } P.closePath(); }; if (D) { const b = D.b || []; for (let n = 0; n < b.length; n += 6) { const x = b[n] / 10 + i * c, z = b[n + 1] / 10 + j * c, w = b[n + 2] / 20, d = b[n + 3] / 20, a = b[n + 4] * Math.PI / 180, C = Math.cos(a), s = Math.sin(a); [[-w, -d], [w, -d], [w, d], [-w, d]].forEach(([u, v], m) => m ? B.lineTo(x + u * C - v * s, z + u * s + v * C) : B.moveTo(x + u * C - v * s, z + u * s + v * C)); B.closePath(); } { const b = D.h || []; for (let n = 0; n < b.length; n += 7) { const x = b[n] / 10 + i * c, z = b[n + 1] / 10 + j * c, w = b[n + 2] / 20, d = b[n + 3] / 20, a = b[n + 4] * Math.PI / 180, C = Math.cos(a), s = Math.sin(a); [[-w, -d], [w, -d], [w, d], [-w, d]].forEach(([u, v], m) => m ? B.lineTo(x + u * C - v * s, z + u * s + v * C) : B.moveTo(x + u * C - v * s, z + u * s + v * C)); B.closePath(); } } for (const q of D.B || []) ring(B, q[3]); for (const q of D.r || []) q.forEach((r) => ring(S, r)); for (const q of D.s || []) q.forEach((r) => ring(W, r)); } { const sn = new Set(), G = 32; for (let a = Math.floor(i * c / G); a < (i + 1) * c / G; a++) for (let b = Math.floor(j * c / G); b < (j + 1) * c / G; b++) for (const [e] of CT.gE.get(a * 4096 + b) || []) { if (!e.x || sn.has(e)) continue; sn.add(e); e.p.forEach(([x, z], n) => n ? X.lineTo(x, z) : X.moveTo(x, z)); } } if (PC.size > 900) PC.clear(); PC.set(k, q = { B, S, W, X }); return q; }
function mapBase(x, cx, cz, R, all, L) { const c = CT.ch, l = L || [cx - R, cz - R, cx + R, cz + R], Q = []; for (let i = Math.floor(l[0] / c); i <= Math.floor(l[2] / c); i++) for (let j = Math.floor(l[1] / c); j <= Math.floor(l[3] / c); j++) Q.push(chunkPath(i, j)); x.fillStyle = "#1f4a63"; for (const q of Q) x.fill(q.W); if (all) { x.fillStyle = "#2a3052"; for (const q of Q) x.fill(q.B); } x.fillStyle = "#7f87a8"; for (const q of Q) x.fill(q.S, "evenodd"); x.strokeStyle = "#7f87a8"; x.lineWidth = 6; x.lineCap = x.lineJoin = "round"; for (const q of Q) x.stroke(q.X); }
// katta xarita: suriladi, kattalashadi, bosilgan joyga yo'l ko'rsatadi
const BM = { x: 0, z: 0, k: .5, raf: 0 };
function bigDraw() { BM.raf = 0; const cv = $("bmc"), w = cv.clientWidth, h = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1), g = G; if (!w || !g) return; if (cv.width !== Math.round(w * D)) cv.width = Math.round(w * D); if (cv.height !== Math.round(h * D)) cv.height = Math.round(h * D); const x = cv.getContext("2d"), k = BM.k; x.setTransform(D, 0, 0, D, 0, 0); x.fillStyle = "#12152a"; x.fillRect(0, 0, w, h); x.translate(w / 2, h / 2); x.scale(k, k); x.translate(-BM.x, -BM.z); const hw = w / 2 / k, hh = h / 2 / k, L = [BM.x - hw, BM.z - hh, BM.x + hw, BM.z + hh];
  if (k > .24) mapBase(x, 0, 0, 0, k > .4, L); else { if (!BM.P) { BM.P = [0, 1, 2].map(() => new Path2D()); for (const e of CT.E) { const P = BM.P[e.c < 3 ? 0 : e.c < 5 ? 1 : 2]; e.p.forEach(([a, b], i) => i ? P.lineTo(a, b) : P.moveTo(a, b)); } } x.lineCap = x.lineJoin = "round"; for (const [i, c, lw] of [[2, "#3d4569", 1], [1, "#6b739a", 1.5], [0, "#c9b16a", 3]]) { x.strokeStyle = c; x.lineWidth = lw / k; x.stroke(BM.P[i]); } }
  if (g.route.length > 1) { x.strokeStyle = "#4db4ff"; x.lineWidth = 5 / k; x.lineCap = x.lineJoin = "round"; x.beginPath(); g.route.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
  const S = (a, b) => [(a - BM.x) * k + w / 2, (b - BM.z) * k + h / 2], used = []; x.setTransform(D, 0, 0, D, 0, 0); x.textAlign = "center"; x.textBaseline = "middle"; const text = (t, a, b, f, c) => { x.font = f; const tw = x.measureText(t).width / 2 + 4; if (a < -tw || a > w + tw || b < 0 || b > h || used.some((u) => Math.abs(u[0] - a) < u[2] + tw && Math.abs(u[1] - b) < 15)) return false; used.push([a, b, tw]); x.lineWidth = 3.5; x.strokeStyle = "#12152a"; x.strokeText(t, a, b); x.fillStyle = c; x.fillText(t, a, b); return true; };
  if (k > .11) for (const p of CT.poi) { const [a, b] = S(p.x, p.z); if (a < 0 || b < 0 || a > w || b > h) continue; x.fillStyle = "#f3c13f"; x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); if (k > .2) text(uz(p.n.replace(/Shahrixon tumani? /, "")), a, b - 11, "650 11.5px Archivo,sans-serif", "#ffe7a8"); }
  if (k > .3) { const nm = new Set(); for (const e of CT.E) { if (!e.n || nm.has(e.n) || e.len < 40) continue; const [a, b] = CT.at(e, e.len / 2), [p, q] = S(a, b); if (p < 40 || q < 20 || p > w - 40 || q > h - 20) continue; if (text(uz(e.n), p, q, "600 11.5px Archivo,sans-serif", "#e4e6f5")) nm.add(e.n); } }
  if (k > .16) for (const q of g.radar.R) if (q.tur === "ustun") { const [a, b] = S(q.x, q.z); x.fillStyle = "#1557a8"; x.strokeStyle = "#fff"; x.lineWidth = 1.5; x.beginPath(); x.rect(a - 6, b - 6, 12, 12); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.fillRect(a - 3, b - 2, 6, 4); }
  if (g.dest) { const [a, b] = S(g.dest.x, g.dest.z); x.fillStyle = "#e8435f"; x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); x.arc(a, b, 8, 0, 7); x.fill(); x.stroke(); } for (const q of onlayn.P.values()) if ((q.ok || q.via) && q.s) { const [a, b] = S(q.s.f ? q.s.mx : q.x, q.s.f ? q.s.mz : q.z); x.fillStyle = "#3ddc84"; x.strokeStyle = "#fff"; x.lineWidth = 2.5; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); x.stroke(); text(uz(q.name), a, b - 15, "700 12px Archivo,sans-serif", "#a9f5c8"); }
  { const p = g.mode === "foot" ? g.manS : g.me, [a, b] = S(p.x, p.z); x.save(); x.translate(a, b); x.rotate(Math.PI - p.h); x.fillStyle = "#fff"; x.strokeStyle = "#1a63c9"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -12); x.lineTo(8, 9); x.lineTo(0, 4); x.lineTo(-8, 9); x.closePath(); x.fill(); x.stroke(); x.restore(); } }
const bigAsk = () => { BM.raf = BM.raf || requestAnimationFrame(bigDraw); };
function bigOpen() { const p = G.mode === "foot" ? G.manS : G.me; releaseAll(); quiet(); BM.x = p.x; BM.z = p.z; BM.k = .5; $("bmap").hidden = false; bigAsk(); }
function bigZoom(f, a, b) { const cv = $("bmc"), w = cv.clientWidth, h = cv.clientHeight; a = a ?? w / 2; b = b ?? h / 2; const k = clamp(BM.k * f, .06, 4), wx = BM.x + (a - w / 2) / BM.k, wz = BM.z + (b - h / 2) / BM.k; BM.x = wx - (a - w / 2) / k; BM.z = wz - (b - h / 2) / k; BM.k = k; bigAsk(); }
function bigBind() { const cv = $("bmc"), P = new Map(); let mv = 0, d0 = 0; $("mapw").onclick = bigOpen; $("bmX").onclick = () => { $("bmap").hidden = true; last = 0; }; $("bmP").onclick = () => bigZoom(1.6); $("bmM").onclick = () => bigZoom(1 / 1.6); addEventListener("resize", bigAsk);
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!P.size) mv = 0; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); mv = 99; } try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", (e) => { const o = P.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { mv += Math.abs(dx) + Math.abs(dy); if (mv > 6) { BM.x -= dx / BM.k; BM.z -= dy / BM.k; bigAsk(); } } else { const r = cv.getBoundingClientRect(), [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) bigZoom(d / d0, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); d0 = d; } });
  const up = (e) => { const o = P.get(e.pointerId); P.delete(e.pointerId); if (!o || e.type !== "pointerup" || P.size || mv > 6) return; const g = G, r = cv.getBoundingClientRect(), x = BM.x + (e.clientX - r.left - r.width / 2) / BM.k, z = BM.z + (e.clientY - r.top - r.height / 2) / BM.k; if (SAVE.mode === "taksi") return toast("Taksida manzilni yo'lovchi aytadi"); if (topshiriq.M) return toast("Topshiriqda manzil belgilangan"); const q = CT.near(x, z, 4); if (!q || q.d > 130) return toast("Bu yerda yo'l yo'q"); const n = CT.poi.find((p) => Math.hypot(p.x - x, p.z - z) < Math.max(25, 14 / BM.k)); setDest(g, q.x, q.z, 2, n ? n.n : CT.name(q)); g.route = route(g); let m = 0; for (let i = 1; i < g.route.length; i++) m += Math.hypot(g.route[i][0] - g.route[i - 1][0], g.route[i][1] - g.route[i - 1][1]); $("bmT").textContent = uz(`${g.dest.name}: ${m > 999 ? (m / 1000).toFixed(1).replace(".", ",") + " km" : Math.round(m) + " m"}`); bigAsk(); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("wheel", (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); bigZoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false }); }
function drawMap(g) {
  const cv = $("map"), x = cv.getContext("2d"), W = 240, p = g.mode === "foot" ? g.manS : g.me, k = .66, rot = g.ch - Math.PI; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#171a2b"; x.fillRect(0, 0, W, W);
  // yengil egilgan ko'rinish: y bo'yicha siqilgan, markaz pastroqda
  x.translate(W / 2, W * .70); x.scale(1, .78); x.rotate(rot); x.scale(k, k); x.translate(-p.x, -p.z);
  mapBase(x, p.x, p.z, 260, true);
  x.strokeStyle = "#4db4ff"; x.lineWidth = 9; x.lineJoin = x.lineCap = "round"; x.beginPath(); g.route.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(p.x, p.z)); x.stroke();
  const scr = (a, b) => { const dx = (a - p.x) * k, dz = (b - p.z) * k, c = Math.cos(rot), s = Math.sin(rot); return [W / 2 + dx * c - dz * s, W * .70 + (dx * s + dz * c) * .78]; }; x.setTransform(1, 0, 0, 1, 0, 0);
  for (const n of g.npcs) { const [a, b] = scr(n.x, n.z); x.fillStyle = "#e8eaec"; x.fillRect(a - 2.5, b - 2.5, 5, 5); }
  { const c = light(g.t, "z"), c2 = light(g.t, "x"), K = { g: "#3ddc68", y: "#ffc53a", r: "#ff4d4d" }; for (const q of CT.sig) if (Math.abs(q.x - p.x) < 200 && Math.abs(q.z - p.z) < 200) for (const a of q.A) { const [u, v] = scr(a.x, a.z); x.fillStyle = K[a.ax === "z" ? c : c2]; x.beginPath(); x.arc(u, v, 4, 0, 7); x.fill(); } }
  for (const q of g.radar.R) if (q.tur === "ustun" && Math.abs(q.x - p.x) < 210 && Math.abs(q.z - p.z) < 210) { const [a, b] = scr(q.x, q.z); x.fillStyle = "#1557a8"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.rect(a - 8, b - 8, 16, 16); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.fillRect(a - 5, b - 3, 7, 6); x.beginPath(); x.moveTo(a + 2, b); x.lineTo(a + 6, b - 3); x.lineTo(a + 6, b + 3); x.fill(); }
  if (tartib.P) { const [a, b] = scr(tartib.P.x, tartib.P.z), q = (g.t * 4 | 0) % 2; x.fillStyle = q ? "#ff3b3b" : "#3b7bff"; x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); x.arc(clamp(a, 12, W - 12), clamp(b, 12, W - 12), 8, 0, 7); x.fill(); x.stroke(); }
  x.font = "700 17px Archivo,sans-serif"; x.textAlign = "center"; for (const q of onlayn.P.values()) { if (!(q.ok || q.via) || !q.s) continue; const [a, b] = scr(q.s.f ? q.s.mx : q.x, q.s.f ? q.s.mz : q.z), u = clamp(a, 12, W - 12), v = clamp(b, 12, W - 12); x.fillStyle = "#3ddc84"; x.strokeStyle = "#0d2a18"; x.lineWidth = 3; x.beginPath(); x.arc(u, v, 8, 0, 7); x.fill(); x.stroke(); }
  if (g.dest) { const D = scr(g.dest.x, g.dest.z), dx = clamp(D[0], 16, W - 16), dy = clamp(D[1], 16, W - 16); x.fillStyle = g.dest.ph ? "#4db4ff" : "#ffc53a"; x.strokeStyle = "#fff"; x.lineWidth = 4; x.beginPath(); x.arc(dx, dy, 9, 0, 7); x.fill(); x.stroke(); }
  if (g.mode === "foot") { const [a, b] = scr(g.me.x, g.me.z); x.fillStyle = "#e8435f"; x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); x.arc(clamp(a, 12, W - 12), clamp(b, 12, W - 12), 9, 0, 7); x.fill(); x.stroke(); }
  x.save(); x.translate(W / 2, W * .70); x.rotate(-(angD(p.h - g.ch))); x.fillStyle = "#fff"; x.strokeStyle = "#15171a"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -17); x.lineTo(12, 13); x.lineTo(0, 6); x.lineTo(-12, 13); x.closePath(); x.stroke(); x.fill(); x.restore();
  { const round = false, a = rot - Math.PI / 2, r = round ? 98 : 150, nx = clamp(W / 2 + Math.cos(a) * r, 20, W - 20), ny = clamp(W / 2 + Math.sin(a) * r, 20, W - 20); x.fillStyle = "#15171a"; x.beginPath(); x.arc(nx, ny, 15, 0, 7); x.fill(); x.fillStyle = "#fff"; x.font = "700 20px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("N", nx, ny + 1); }
}
let gapV = 0; const AYT = [[/^Yoqilg'i kam|^Yoqilg'i tugadi/, "m_yoq"], [/^Mashina buzildi/, "m_buz"], [/endi sizniki!$/, "m_sot"], [/^Jarima to'landi/, "j_tola"], [/^Mashinangiz qaytarildi/, "qor2"], [/^Militsiya: to'xtang/, "karnay"]];
let tT = 0; function toast(t) { const q = AYT.find((r) => r[0].test(t)); if (q) gap.ayt(q[1], { d: 2, sub: false });  $("toast").textContent = uz(t); $("toast").classList.add("on"); clearTimeout(tT); tT = setTimeout(() => $("toast").classList.remove("on"), 2300); }

// ---------- boshqaruv ----------
function hold(id, key) { const b = $(id), on = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} inp[key] = 1; b.classList.add("on");  }, off = () => { inp[key] = 0; b.classList.remove("on"); }; b.addEventListener("pointerdown", on); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, off); }
function releaseAll() { for (const k of ["gaz", "brake", "drift", "nitro", "steer", "keyL", "keyR", "jx", "jy"]) inp[k] = 0; $("joy").firstElementChild.style.transform = ""; inp.drag = null; $("wheel").style.opacity = 0; ["gaz", "tormoz", "drift", "nitro", "stL", "stR"].forEach((i) => $(i).classList.remove("on")); horn(0); }
function bind() {
  hold("gaz", "gaz"); hold("tormoz", "brake"); hold("drift", "drift"); hold("nitro", "nitro"); hold("stL", "keyL"); hold("stR", "keyR"); const cv = $("cv");
  cv.addEventListener("pointerdown", (e) => { if (inp.drag) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} inp.drag = { id: e.pointerId, x: e.clientX }; const r = $("stage").getBoundingClientRect(), w = $("wheel"); w.style.left = clamp(e.clientX - r.left - w.offsetWidth / 2, 6, r.width - w.offsetWidth - 6) + "px"; w.style.top = Math.max(48, e.clientY - r.top - 56) + "px"; w.style.opacity = 1;  });
  cv.addEventListener("pointermove", (e) => { const d = inp.drag; if (!d || d.id !== e.pointerId) return; const s = clamp((e.clientX - d.x) / 64, -1, 1); inp.steer = Math.sign(s) * Math.pow(Math.abs(s), 1.35); $("wheel").firstElementChild.style.transform = `translateX(${s * 46}%)`; $("wheel").firstElementChild.style.left = 50 + s * 45 + "%"; });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(n, (e) => { if (inp.drag && inp.drag.id === e.pointerId) { inp.drag = null; inp.steer = 0; $("wheel").style.opacity = 0; $("wheel").firstElementChild.style.left = "50%"; } });
  $("fara").onclick = () => { if (!G) return; G.fara = !G.fara; $("fara").classList.toggle("on", G.fara); $("fara").setAttribute("aria-pressed", G.fara); }; $("tushish").onclick = () => { if (G && G.health <= .02) avariya.evakuator(); else toggleFoot(); }; $("minish").onclick = toggleFoot; $("taksi").onclick = taxi; $("sakra").onclick = jump;
  const sg = (k) => () => { if (!G) return; G.sg = G.sg === k ? 0 : k; for (const [i, q] of [["sgL", 1], ["sgH", 2], ["sgR", 3]]) $(i).classList.toggle("on", G.sg === q); }; $("sgL").onclick = sg(1); $("sgH").onclick = sg(2); $("sgR").onclick = sg(3);
  { const h = $("horn"); h.addEventListener("pointerdown", (e) => { e.preventDefault(); audio(); horn(1); }); for (const n of ["pointerup", "pointercancel", "pointerleave"]) h.addEventListener(n, () => horn(0)); }
  { const J = $("joy"), k = J.firstElementChild; let id = null; const mv = (e) => { const r = J.getBoundingClientRect(), q = r.width * .36, x = (e.clientX - r.left - r.width / 2) / q, y = (e.clientY - r.top - r.height / 2) / q, l = Math.max(1, Math.hypot(x, y)); inp.jx = x / l; inp.jy = -y / l; k.style.transform = `translate(${x / l * q}px,${y / l * q}px)`; }; J.addEventListener("pointerdown", (e) => { e.preventDefault(); id = e.pointerId; try { J.setPointerCapture(id); } catch (_) {} mv(e); }); J.addEventListener("pointermove", (e) => { if (e.pointerId === id) mv(e); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) J.addEventListener(n, () => { id = null; inp.jx = inp.jy = 0; k.style.transform = ""; }); }
  $("mus").onclick = () => { audio(); radio.ui(); $("rdP").hidden = !$("rdP").hidden; }; $("rdX").onclick = () => { $("rdP").hidden = true; }; $("rdR").onclick = () => { audio(); radio.tugma(); }; $("rdK").onclick = () => { audio(); if (!SAVE.radio) radio.tugma(); radio.almash(1, true); }; $("rdO").onclick = () => { SAVE.snd = SAVE.snd ? 0 : 1; audio(); if (!SAVE.snd) quiet(); radio.yur(); radio.ui(); save(); };
  const K = { ArrowUp: "gaz", KeyW: "gaz", ArrowDown: "brake", KeyS: "brake", KeyX: "drift", ShiftLeft: "nitro", ShiftRight: "nitro", ArrowLeft: "keyL", KeyA: "keyL", ArrowRight: "keyR", KeyD: "keyR" };
  addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || ui !== "play") return; if (K[e.code]) { inp[K[e.code]] = 1; e.preventDefault();  } else if (!e.repeat && e.code === "KeyL") $("fara").click(); else if (!e.repeat && e.code === "KeyF") toggleFoot(); else if (!e.repeat && e.code === "Space") { e.preventDefault(); if (G.mode === "foot") jump(); else inp.drift = 1; } else if (e.code === "KeyH") { audio(); horn(1); } }); addEventListener("keyup", (e) => { if (K[e.code]) inp[K[e.code]] = 0; if (e.code === "Space") inp.drift = 0; if (e.code === "KeyH") horn(0); });
  $("gear").onclick = () => { releaseAll(); $("mH").textContent = "Pauza"; $("mFr").hidden = $("mR").hidden = $("mJr").hidden = $("mTr").hidden = false; $("menu").hidden = false; quiet(); }; $("mF").onclick = () => { $("menu").hidden = true; service(); }; $("mX").onclick = () => { $("mT").blur(); $("menu").hidden = true; };
  $("mW").onclick = () => { weather = OBH[(OBH.indexOf(weather) + 1) % 4]; SAVE.obh = weather; save(); applyWeather(); };
  $("mV").onclick = () => { const K = Object.keys(VAQT), k = K[(K.indexOf(SAVE.vaqt || "kun") + 1) % 4]; SAVE.vaqt = k; save(); $("mV").textContent = VAQT[k][1]; if (G) { G.clock = VAQT[k][0]; if (G.clock0 != null) G.clock0 = G.clock; G.day = -1; } }; $("mV").textContent = (VAQT[SAVE.vaqt] || VAQT.kun)[1];
  $("mP").onclick = () => { CONFIG.plate.on = !CONFIG.plate.on; $("mP").textContent = uz(CONFIG.plate.on ? "Yoqilgan" : "O'chirilgan"); G && G.hero.plate(CONFIG.plate.on); };
  $("mT").oninput = () => { CONFIG.plate.text = $("mT").value.toUpperCase().slice(0, 12); if (G) drawPlate(G.plateTex, CONFIG.plate.text); };
  $("mQ").onclick = () => { quality = SIF[(SIF.indexOf(quality) + 1) % SIF.length]; SAVE.sif = quality; save(); $("mQ").textContent = SN[quality]; if (G) { G.dpr = g0dpr(); G.low = quality === "past"; G.fT = G.fN = 0; resize(); } }; $("mK").onclick = () => { SAVE.kd = SAVE.kd ? 0 : 1; save(); kadrUi(); }; $("mQ").textContent = SN[quality]; kadrUi();
  $("mR").onclick = () => { $("menu").hidden = true; home(); };
  addEventListener("resize", resize); document.addEventListener("visibilitychange", () => { releaseAll(); quiet(); radio.tin(); save(); last = 0; }); addEventListener("blur", releaseAll);
  addEventListener("pagehide", (e) => { if (!e.persisted) { cancelAnimationFrame(raf); destroy(G); R && R.dispose(); } });
  $("cv").addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(raf); window.driveFail("WEBGL_UZILDI", "Telefon xotirasi to'lib, 3D grafika to'xtadi. Boshqa ilovalarni yopib, qayta urinib ko'ring."); });
}
export function restart() { cancelAnimationFrame(raf); if (G && G.mode === "foot") toggleBack(); destroy(G); releaseAll(); $("fara").classList.remove("on"); newGame(); modeUi(); last = 0; raf = requestAnimationFrame(frame); }
function toggleBack() { G.mode = "car"; modeUi(); }

// ---------- ovoz: motor.js hisoblaydi, hammasi bitta siqqichdan o'tadi ----------
let AU = null;
function audio() { if (AU || !SAVE.snd) { if (AU) { AU.c.resume && AU.c.resume(); if (!SAVE.snd) quiet(); } return; } try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), k = c.createDynamicsCompressor(), g = c.createGain(); k.threshold.value = -14; k.ratio.value = 5; k.attack.value = .004; k.release.value = .18; g.gain.value = 1.5; k.connect(g); g.connect(c.destination); AU = { c, out: k, M: makeMotor(c, k) }; } catch (e) { console.warn("ovoz ochilmadi", e); } }
let hornOn = 0; function horn(v) { hornOn = v; if (AU) AU.M.signal(v && SAVE.snd); }
function quiet() { if (AU) AU.M.jim(); horn(0); tartib && tartib.jim(); }
const effekt = (k, o) => { if (AU && SAVE.snd) AU.M.bir(k, o); };
let eT = 0; function engine(g) { const n = performance.now(), dt = Math.min(.2, (n - eT) / 1000); eT = n; const m = g.me, f = g.mode === "foot", uz1 = f ? Math.hypot(g.manS.x - m.x, g.manS.z - m.z) : 0; radio.qadam({ gap: gapV, ich: !f, uzoq: uz1 }); if (!AU || !SAVE.snd) return; let y = null, bd = 32; for (const q of g.npcs) { if (q.x === undefined || !q.o.root.visible) continue; const d = Math.hypot(q.x - g.fx, q.z - g.fz); if (d < bd) { bd = d; y = q; } }
  if (y) { const dx = y.x - g.fx, dz = y.z - g.fz, l = bd || 1, rv = ((Math.sin(y.h) * y.v - (f ? 0 : m.vx)) * dx + (Math.cos(y.h) * y.v - (f ? 0 : m.vz)) * dz) / l; y = { d: bd, v: y.v, dop: rv, pan: clamp(-(dx * Math.cos(g.ch) - dz * Math.sin(g.ch)) / 12, -1, 1), tur: y.bus ? "klassik" : "sedan" }; }
  AU.M.qadam({ dt, t: g.t, tur: turi(g.spec), rpm: m.rpm, v: Math.abs(m.v), gaz: !f && inp.gaz && !g.av, dg: m.dg, mode: g.mode, uzoq: uz1, jon: g.health > .02 && g.fuel > 0, slip: m.slip || 0, brake: m.brake && !g.av, sog: g.health, sg: g.sg, yom: weather === "yomgir", yon: y }); }
// ---------- bosh ekran (jonli 3D), garaj, boshlash ----------
const lock = () => (window.matchMedia && matchMedia("(pointer:coarse)").matches && innerHeight > innerWidth);
function show(k) { ui = k; releaseAll(); $("title").hidden = k !== "title"; $("rot").hidden = k !== "rot"; $("stage").classList.toggle("play", k === "play"); quiet(); last = 0; resize(); }
const T0 = { x: 38.25, z: -2.9, h: .62 };
function stageHome(g) { // haykal oldidagi sahna: mashina va milliy kiyimdagi haydovchi
  g.fx = 38; g.fz = 0; g.fh = Math.PI; placeCells(g, true); g.carRoot.position.set(T0.x, 0, T0.z); g.carRoot.rotation.set(0, T0.h, 0); g.hero.body(0, 0); g.hero.wheels(0, .28); g.hero.brake(false, false); g.hero.head(false); g.spot.intensity = 0; g.mark.visible = false; g.blink.forEach((b) => { b.visible = false; });
  g.man.root.visible = true; g.man.pose(T0.x - 2.2, 0, T0.z + .2, .42, 0, 0); g.man.arm[0].rotation.set(-.22, 0, -.10); g.man.arm[1].rotation.set(.10, 0, .10); g.npcs.forEach((n) => { n.o.root.visible = false; }); g.peds.forEach((q) => { q.p.root.visible = false; }); g.town.visible = false; g.old.visible = g.road.visible = true; if (g.lit !== "b") { g.lit = "b"; const L = []; for (const x of [-10.5, 0, 10.5]) for (const z of [-113, -87, -57, -27, 27, 57, 87, 113]) L.push([x, z]); g.shared.lightAt(L, 0, 0); } g.smoke.forEach((p) => { p.l = 0; p.s.visible = false; });
  g.clock0 = g.clock0 ?? g.clock; g.clock = 18 * 60 + 36; stepLight(g); g.key.intensity = 1.5; g.key.position.set(33, 5, 9); g.key.target.position.set(38, .6, -3); g.cam.position.set(37.1, 1.28, 6.3); g.cam.lookAt(37.35, 1.62, -4); g.cam.updateMatrixWorld(); g.sun.target.position.set(38, 0, -3); g.sun.position.set(26, 28, -25); g.dome.position.set(38, 0, 0); g.road.position.set(36, 0, 0);
}
function drawHome(dt) { const g = G; g.t += dt; g.shared.lights(light(g.t, "z"), light(g.t, "x"), g.t); stageHome(g); draw(); }
function home() { const g = G; if (tartib.P) { SAVE.yard = { car: SAVE.car, haq: tartib.P.sabab === "qarz" ? Math.round(tartib.qarz().s) : 880000, q: tartib.P.sabab === "qarz" ? 1 : 0 }; if (["ball", "ketish"].includes(tartib.P.sabab)) { SAVE.imt = 1; SAVE.bl = []; } toast("Militsiyani kutmadingiz, mashina jarima maydoniga olib ketildi"); } topshiriq.toxta(); avariya.yop(); radio.chiq(); $("rdP").hidden = true; tartib.toxta(); onlayn.chiq(); $("odamlar").hidden = true; g.cuff = 0; save(); if (g.mode === "foot") toggleBack(); g.sg = 0; ["sgL", "sgH", "sgR"].forEach((i) => $(i).classList.remove("on")); g.dest = null; g.route = []; $("bmap").hidden = true; show("title"); homeUi(); }
function homeUi() {
  const c = CARS[carI], own = SAVE.own.includes(carI); put("gN", `Garaj ${carI + 1} / ${CARS.length}`); put("gC", c[0]); put("gV", `${c[1]}, ${c[2]} ot kuchi`); const m = SAVE.mode === "taksi" ? "Taksi" : "Haydash", jn = JOY[SAVE.joy][0];
  $("cols").innerHTML = COLS.map((h, i) => `<button data-c="${i}" class="${(SAVE.col[carI] || 0) === i ? "on" : ""}" style="background:#${h.toString(16).padStart(6, "0")}" aria-label="Rang ${i + 1}"></button>`).join("") + `<b>${som(G.cash)}</b>`;
  document.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", b.dataset.m === SAVE.mode)); put("jT", jn); $("tP").disabled = !own && G.cash < c[5]; put("pT", own ? "Boshlash" : "Sotib olish"); put("pS", own ? `${m}, ${jn}` : som(c[5]) + (G.cash < c[5] ? `, yana ${som(c[5] - G.cash)} kerak` : ""));
  const nx = CARS.map((q, i) => [q[5], i]).filter(([, i]) => !SAVE.own.includes(i) && CARS[i][2] > CARS[SAVE.car][2]).sort((a, b) => a[0] - b[0])[0]; $("nx").hidden = !nx; if (nx) { put("nT", "Keyingi mashina: " + CARS[nx[1]][0]); put("nP", G.cash >= nx[0] ? "pul yetadi" : "yana " + som(nx[0] - G.cash)); $("nB").style.width = Math.min(100, G.cash / nx[0] * 100) + "%"; $("nx").dataset.i = nx[1]; }
  radio.ui(); put("tpT", `${topshiriq.bajar()} / ${topshiriq.soni} bajarilgan`);
}
function pick(i) { carI = mod(i, CARS.length); if (SAVE.own.includes(carI)) { SAVE.car = carI; save(); } loadBody(G); homeUi(); }
function start() {
  const g = G; if (!SAVE.own.includes(carI)) { const c = CARS[carI]; if (g.cash < c[5]) return; g.cash -= c[5]; SAVE.own.push(carI); SAVE.car = carI; save(); homeUi(); return toast(c[0] + " endi sizniki!"); }
  audio(); const j = JOY[SAVE.joy], _ = g.old.visible = g.road.visible = false; g.town.visible = true; void _; g.clock = g.clock0 ?? g.clock; g.clock0 = null; g.key.intensity = 0; g.man.root.visible = false; g.man.arm.forEach((a) => a.rotation.set(0, 0, 0)); g.health = Math.max(g.health, .4); spawn(g, j); resume(g); g.kirish = g.kirB || Math.hypot(g.me.x + 290, g.me.z + 556) > 60 || (/dbg/.test(location.search) && !/kir/.test(location.search)) ? 0 : 4.5; g.kirB = 1; g.kirT = performance.now() + 4500; if (g.kirish) setTimeout(() => toast("Shahrixon dehqon bozori", 4000), 300); g.dest = null; g.mark.visible = false; if (SAVE.mode === "taksi") pickDest(g, true); g.route = []; g.day = -1; g.cuff = 0; tartib.ballUi(); g.fara = true; $("fara").classList.add("on"); show(lock() && !tikOk ? "rot" : "play"); if (SAVE.yard && SAVE.yard.car === SAVE.car) { tartib.maydon(g); toast("Bu mashina jarima maydonida. Darvozadagi qorovulga to'lang"); } step(.001); camUpdate(g, 1, true); updateHud(g, true); onlayn.kir(); if (AU && SAVE.snd) AU.M.yoqil(turi(g.spec)); radio.kir(); if (!g.kirish) toast(SAVE.mode === "taksi" ? "Taksi: yo'lovchini oling" : "Erkin haydash. Tezlik chegarasi 60 km/soat"); if (SAVE.imt) tartib.imtihon(g);
}
function bindUi() {
  $("jar").onclick = $("ball").onclick = $("mJ").onclick = () => { $("menu").hidden = true; jarOch(); }; $("jrX").onclick = () => { $("jarima").hidden = true; last = 0; }; $("jrP").onclick = () => { tartib.tolaHammasi(G); jarRoyxat(); updateHud(G, true); }; $("shtraf").onclick = () => { $("shtraf").hidden = true; };
  $("mic").onclick = () => { audio(); onlayn.mikrofon(); }; $("onB").onclick = () => { releaseAll(); $("odamlar").hidden = false; onlayn.royxat(); }; $("odX").onclick = () => { $("odamlar").hidden = true; }; $("odO").onclick = () => onlayn.ochil(!SAVE.on); $("odQ").onclick = (e) => { if (e.target.tagName === "BUTTON") onlayn.ayt(e.target.textContent); }; $("odF").onsubmit = (e) => { e.preventDefault(); if (onlayn.ayt($("odI").value)) $("odI").value = ""; }; $("odM").onclick = async () => { await onlayn.mikrofon(); onlayn.royxat(); };
  $("gC").onclick = () => { $("gll").innerHTML = CARS.map((c, i) => `<button data-i="${i}" class="${i === carI ? "on" : ""}"><span>${c[0]}</span><i>${SAVE.own.includes(i) ? "Sizniki" : som(c[5])}</i><small>${uz(c[1])}, ${c[2]} ot kuchi</small></button>`).join(""); $("gls").hidden = false; const o = $("gll").querySelector(".on"); o && o.scrollIntoView({ block: "center" }); }; $("gll").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { pick(+b.dataset.i); $("gls").hidden = true; } }; $("glx").onclick = () => { $("gls").hidden = true; };
  $("tP").onclick = () => start(); $("tpO").onclick = $("mTp").onclick = () => { $("menu").hidden = true; topshiriq.och(); }; $("info").onclick = () => { if (G && G.mode === "car" && !G.dest && SAVE.mode === "erkin") topshiriq.och(); }; $("tpX").onclick = () => { $("topsh").hidden = true; last = 0; }; $("tpB").onclick = () => { topshiriq.toxta(); $("topsh").hidden = true; last = 0; toast("Topshiriq bekor qilindi"); }; $("tpL").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b && !b.disabled) { audio(); topshiriq.boshla(+b.dataset.i); last = 0; } }; $("trK").onclick = () => { $("tpR").hidden = true; last = 0; topshiriq.boshla(+$("trK").dataset.i); }; $("trX").onclick = () => { $("tpR").hidden = true; last = 0; }; $("txX").onclick = () => { $("txl").hidden = true; }; $("gL").onclick = () => pick(carI - 1); $("gR").onclick = () => pick(carI + 1); $("nx").onclick = () => pick(+$("nx").dataset.i); $("cols").onclick = (e) => { const c = e.target.dataset.c; if (c == null) return; SAVE.col[carI] = +c; applyCar(G); save(); homeUi(); };
  document.querySelectorAll("[data-m]").forEach((b) => { b.onclick = () => { SAVE.mode = b.dataset.m; save(); homeUi(); }; }); $("joyT").onclick = () => { SAVE.joy = (SAVE.joy + 1) % JOY.length; SAVE.pos = null; save(); homeUi(); };
  $("tS").onclick = () => { $("mH").textContent = "Sozlamalar"; $("mFr").hidden = $("mR").hidden = $("mJr").hidden = $("mTr").hidden = true; $("menu").hidden = false; }; $("tik").onclick = () => { tikOk = true; show("play"); };
  $("dost").onclick = async () => { const u = location.origin + "/drive/", t = "Shahrixon Drive: Shahrixon koʻchalarida mashina haydaymiz!"; try { if (navigator.share) await navigator.share({ title: "Shahrixon Drive", text: t, url: u }); else { await navigator.clipboard.writeText(u); toast("Havola nusxalandi, do'stingizga yuboring"); } } catch (e) { if (!e || e.name !== "AbortError") toast(u); } };
  addEventListener("resize", () => { if (ui === "rot" && innerWidth > innerHeight) show("play"); else if (ui === "play" && lock() && !tikOk) show("rot"); });
}
// ---------- tartib va onlayn modullari ----------
const joyla = (g) => { const p = g.mode === "foot" ? g.manS : g.me; g.fx = p.x; g.fz = p.z; g.fh = p.h; townStep(g, true); g.npcs.forEach((n) => { if (!n.e || Math.hypot(n.x - p.x, n.z - p.z) > 280) respawn(g, n); }); placeNpcs(g); if (g.mode === "foot") stepMan(g, .001); g.peds.forEach((q) => { q.e = null; q.fall = 0; q.p.root.rotation.x = 0; }); camUpdate(g, 1, true); updateHud(g, true); };
// jarima varaqasi: radar surati, modda, summa va ball
let shT = 0; function varaqa(q) { const g = G; $("shT").textContent = uz(q.t); $("shI").textContent = uz(q.izoh); $("shI").hidden = !q.izoh; $("shP").textContent = uz(q.summa); $("shP").hidden = !q.summa; $("shB").textContent = uz(q.ball); $("shS").hidden = !q.surat; if (q.surat) { g.foto = q.surat; const f = $("chaq"); f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); g.radar.chaqna(q.surat.p); } $("shtraf").hidden = false; clearTimeout(shT); shT = setTimeout(() => { $("shtraf").hidden = true; }, 6500); }
function fotoOl(g) { const q = g.foto; g.foto = null; if (!q) return; const h = mod(g.clock, 1440) | 0, vq = String(h / 60 | 0).padStart(2, "0") + ":" + String(h % 60).padStart(2, "0"); try { g.radar.surat(R, $("shS"), T, q.p, [`${vq}  ${uz(CT.name(roadAt(g.me.x, g.me.z)))}`, `${CONFIG.plate.text}  ${q.v} km/h  ${q.lim === "QIZIL" ? "QIZIL CHIROQ" : "LIMIT " + q.lim}`]); } catch (_) { $("shS").hidden = true; } }
function jarRoyxat() { const g = G, J = SAVE.jar, q = tartib.qarz(); $("jrT").textContent = uz(J.length ? `Jami ${som(q.s)}, chegirma bilan ${som(q.h)}. Hisobingizda ${som(g.cash)}.` : "To'lanmagan jarima yo'q."); $("jrL").innerHTML = ""; for (const j of J.slice().reverse()) { const d = tartib.kun() - j.d, e = document.createElement("div"); e.className = "r"; const a = document.createElement("span"), b = document.createElement("b"); a.textContent = uz(`${QONUN[j.k] ? QONUN[j.k][2] : ""}${j.i ? ". " + j.i : ""} (${Math.floor(d)} kun oldin)`); const c = tartib.chegirma(d); b.textContent = som(j.s * c) + (c < 1 ? ` (−${Math.round((1 - c) * 100)}%)` : ""); e.append(a, b); $("jrL").append(e); } $("jrP").hidden = !J.length; $("jrB").textContent = uz(`Ballar: ${String(tartib.ball()).replace(".", ",")} / 12. Har ball 12 oydan keyin o'chadi.`); }
function jarOch() { releaseAll(); jarRoyxat(); $("jarima").hidden = false; }
const gap = makeGap({ au: () => AU, snd: () => SAVE.snd && !document.hidden, sub: () => ui === "play", $, uz });
gap.xira = (v) => { gapV = v; };
const bolim = makeBolim(T, { G: () => G, nomi: () => onlayn.me.name || "Haydovchi", raqam: () => CONFIG.plate.text, kiyin: (p) => dressNational(T, p) });
const suhbat = makeSuhbat({ gap, SAVE, limit: (g) => limOf(roadAt(g.me.x, g.me.z)) });
const tartib = makeTartib(T, { gap, bolim,  G: () => G, CT: () => CT, SAVE, save, toast, som, uz, $, spawn, modeUi, release: releaseAll, camSnap: () => camUpdate(G, 1, true), joy: joyla, body: (k) => bodyOf(G, k), dim: (k) => BODY[k], spec: CARS[carNo("Chevrolet Cobalt")], nom: (i) => CARS[i][0], au: () => AU, ui: () => ui, light: (a) => light(G.t, a), kocha: () => CT.name(roadAt(G.me.x, G.me.z)), varaqa });
const onlayn = makeOnlayn(T, { G: () => G, SAVE, save, toast, uz, $, CARS, COLS, api: "/api/sdrive", ui: () => ui, horn: () => hornOn, body: (k) => bodyOf(G, k), fit: (o, k, c) => fitCar(o, BODY[k], c), odam: () => G.odam ? G.odam(0x2f6a4c) : makePerson(T, G.soft, 3) });
const radio = makeRadio({ au: () => AU, SAVE, save, $, uz, toast });
const yasaM = (nom, rang, f) => { const g = G, c = CARS[carNo(nom)], k = c[6]; bodyOf(g, k).then((mk) => { if (!mk || g.dead) return; const o = mk(COLS[rang]); fitCar(o, BODY[k], c); belgila(T, o, k, c, "t"); g.scene.add(o.root); f(o); }); };
const topshiriq = makeTopshiriq({ G: () => G, CT: () => CT, SAVE, save, toast, som, uz, $, setDest, gap, motor: effekt, radio, band: () => !!(tartib.P || tartib.sorovda || G.cuff || G.av), yasa: yasaM, start, ui: () => ui, release: releaseAll });
const avariya = makeAvariya(T, { G: () => G, CT: () => CT, SAVE, save, toast, som, uz, $, gap, body: (k) => bodyOf(G, k), fit: fitCar, dim: (k) => BODY[k], cars: (n) => CARS[carNo(n)], sedan: (c) => makeSedan(T, { color: c, glow: G.glow, soft: G.soft }), spawn, joyla, hud: () => { [["sgL", 1], ["sgH", 2], ["sgR", 3]].forEach(([i, q]) => $(i).classList.toggle("on", G.sg === q)); updateHud(G, true); }, band: () => !!(tartib.P || tartib.sorovda || G.cuff || topshiriq.M && !$("tpR").hidden), release: releaseAll, lim: (g) => limOf(roadAt(g.me.x, g.me.z)), jarima: (v) => { const l = limOf(roadAt(G.me.x, G.me.z)), o = v - l; tartib.jarima(o > 60 ? "t99" : o > 40 ? "t60" : o > 20 ? "t40" : "t20", { izoh: `Avariya paytida ${Math.round(v)} km/soat, ruxsat ${l}` }); }, sirena: (v, t) => tartib.sirena(v, t), yiq: () => topshiriq.buz("Mashina buzildi") });
// ---------- tsikl ----------
let last = 0, fc = 0;
export function step(dt) {
  const g = G; if (!g) return; if (bolim.faol) { bolim.step(dt); onlayn.step(g, dt); return; } g.t += dt; g.clock += dt * CONFIG.minutesPerSec; g.starT -= dt; if (g.starT <= 0 && g.stars > 0) { g.stars--; g.starT = 18; }
  stepCar(g, dt); if (g.mode === "foot") stepMan(g, dt); const p = g.mode === "foot" ? g.manS : g.me; g.fx = p.x; g.fz = p.z; g.fh = p.h; g.shared.lights(light(g.t, "z"), light(g.t, "x"), g.t); stepNpcs(g, dt); townStep(g); stepPeds(g, dt); if (ui === "play") { if (!g.av) tartib.step(g, dt); topshiriq.step(g, dt); avariya.step(g, dt); g.radar.step(dt); suhbat.step(g); } onlayn.step(g, dt); labels(g);
  const m = g.me; g.carRoot.position.set(m.x, m.y || 0, m.z); g.carRoot.rotation.set(0, m.h, 0); g.hero.body(m.pitch, m.roll); g.hero.wheels(m.v * dt / .32, m.st * .45); g.hero.brake(m.brake || (g.mode === "car" && m.gear === "R"), g.fara || g.day < .5); { const b = (g.t * 1.5 % 1) < .55; g.blink[0].visible = b && (g.sg === 1 || g.sg === 2) && g.mode !== "x"; g.blink[1].visible = b && (g.sg === 3 || g.sg === 2); } g.hero.head(g.fara); g.spot.intensity = g.fara ? 60 : 0;
  stepSmoke(g, dt); stepLight(g); camUpdate(g, dt);
  g.mark.material.opacity = .75 + .25 * Math.sin(g.t * 3); g.dome.position.set(g.cam.position.x, 0, g.cam.position.z);  g.sun.target.position.set(g.fx + Math.sin(g.ch) * 9, 0, g.fz + Math.cos(g.ch) * 9); g.sun.position.copy(g.sun.target.position).add(_t.set(12 - 24 * g.du, 40 - 12 * g.du, 9 - 31 * g.du).multiplyScalar(g.shared.soya ? 1.9 : 1)); if (weather === "quyosh") g.sun.position.add(_t.set(34 * (1 - g.du), -14 * (1 - g.du), 26 * (1 - g.du)));
  const u = g.fall.material.uniforms; u.t.value = g.t; u.c.value.copy(g.cam.position); u.px.value = R.getPixelRatio();
}
export function draw() { const g = G; if (!g) return; R.info.reset(); if (bolim.faol) return bolim.chiz(R); const m = !g.low; g.mirror.u.uHas.value = m ? 1 : 0; if (m && (quality !== "120" || (g.mk = !g.mk))) g.mirror.draw(g); R.render(g.scene, g.cam); }
function frame(now) {
  raf = requestAnimationFrame(frame); const g = G; if (!g || document.hidden || !$("menu").hidden || !$("bmap").hidden || !$("jarima").hidden || !$("topsh").hidden || !$("tpR").hidden || ui === "rot") { last = now; return; }
  if (ui === "title") { drawHome(Math.min(.05, last ? (now - last) / 1000 : .016)); last = now; return; }
  const ms = last ? now - last : 16; last = now; step(Math.min(.05, ms / 1000)); if (g.foto) fotoOl(g); belgim(g); if (sifat(g, ms)) draw(); fc++;
  if (fc % 3 === 0) { updateHud(g); engine(g); } if (fc % 600 === 0) save(); if (fc % 4 === 0) { if (fc % 24 === 0 || !g.route.length) g.route = route(g); drawMap(g); }
}
// Kadr nazorati: ekran chastotasi o'lchanadi (60, 90, 120 Hz…), kadr undan orqada qolsa aniqlik pasayadi, zaxira bo'lsa ko'tariladi
const kd = { L: [], hz: 60, t: 0, n: 0 }; function kadrUi() { $("mK").textContent = uz(SAVE.kd ? "Yoqilgan" : "O'chirilgan"); $("fps").hidden = !SAVE.kd; }
function sifat(g, ms) { if (ms > 0 && ms < 400) { kd.L.push(ms); if (kd.L.length > 90) kd.L.shift(); kd.t += ms; if (++kd.n === 45) { const f = 45000 / kd.t; kd.t = kd.n = 0; const S = kd.L.slice().sort((a, b) => a - b), q = S[S.length * .1 | 0]; for (const h of [240, 165, 144, 120, 90, 60]) if (q < 1000 / h * 1.12) { if (h > kd.hz) kd.hz = h; break; } if (SAVE.kd) $("fps").textContent = `${Math.round(f)} kadr · ${R.domElement.width}×${R.domElement.height}`; } }
  if ((quality === "auto" || quality === "120") && ms < 400) { g.fT += ms; if (++g.fN === 70) { const a = g.fT / 70, nish = 1000 / (quality === "120" ? kd.hz : Math.min(kd.hz, 60)), past = quality === "120" ? .8 : 1; g.fT = g.fN = 0; if (g.t > 4) { if (a > nish * 1.35) { g.zax = 0; if (g.dpr > past + .05) { g.dpr = Math.max(past, Math.min(g.dpr, window.devicePixelRatio || 1) - .25); resize(); } else if (!g.low) g.low = true; } } } }
  return true; }
export const dbg = { topshiriq, avariya, radio, get AU() { return AU; }, audio, taxiRoyxat, gap, bolim, suhbat, get G() { return G; }, get R() { return R; }, inp, CONFIG, light, setWeather(w) { weather = w; applyWeather(); }, stop() { cancelAnimationFrame(raf); }, step, draw, restart, updateHud: () => updateHud(G, true), foto: () => G.foto && fotoOl(G), drawMap: () => { G.route = route(G); drawMap(G); }, toggleFoot, taxi, jump, show, start, home, pick, CARS, SAVE, stageHome, get ui() { return ui; }, tartib, onlayn, siteOf, uz2, get cam() { return G.cam; }, get car() { return carI; }, get CT() { return CT; }, townStep, setDest, bigOpen, bigDraw, BM, routeOf: (g) => route(g), spawn, JOY, camSnap: () => camUpdate(G, 1, true), fx() { const p = G.mode === "foot" ? G.manS : G.me; G.fx = p.x; G.fz = p.z; G.fh = p.h; placeCells(G, true); } };

function boot() {
  try { R = makeRenderer(); } catch (e) { window.driveFail(e.gl ? "WEBGL2_YOQ" : ("GL: " + e.message).slice(0, 120)); return; }
  try {
    bind(); bindUi(); bigBind(); G = null; newGame(); wSync(); stageHome(G); R.compile(G.scene, G.cam); draw(); const err = R.getContext().getError(); if (err && err !== R.getContext().CONTEXT_LOST_WEBGL) console.warn("GL xato", err);
    window.__driveReady = true; if (Q.has("dbg")) window.__drive = dbg; $("load").hidden = true; homeUi(); modeUi(); if (Q.has("dbg") && !Q.has("title")) start(); else show("title"); raf = requestAnimationFrame(frame);
  } catch (e) { console.error(e); window.driveFail(("O'YIN: " + e.message).slice(0, 160), "O'yin sahnasi qurilmadi. Qayta urinib ko'ring."); }
}
(async () => { for (let k = 0; ; k++) try { const r = await fetch("./assets/shahrixon.json?v=1.8.1"); if (!r.ok) throw new Error("HTTP " + r.status); CT = new City(await r.json()); break; } catch (e) { if (k > 1) return window.driveFail(("XARITA: " + e.message).slice(0, 120), "Shahar xaritasi yuklanmadi. Internetni tekshirib, qayta urinib ko'ring."); await new Promise((q) => setTimeout(q, 900)); } boot(); })();

