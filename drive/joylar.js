// Shahrixonning tanish joylari: foydalanuvchi rasmlari bo'yicha qurilgan binolar. Reklama va firma belgisi (logotip) yo'q, faqat joy va do'kon nomlari yoziladi.
// Mahalliy o'qlar: +z — ko'chaga qaragan old tomon, x — bino bo'ylab, y — yuqoriga. ry — y atrofida burilish.
import { Build } from "./world.js?v=1.8.1";
export const SITES = [
  { k: "hokimiyat", n: "Tuman hokimligi", x: -634.8, z: -339.2, ry: 0.3214, w: 50, d: 54 },
  { k: "saroy", n: "Madaniyat saroyi", x: -648.5, z: -275.8, ry: -2.9131, w: 30, d: 18 },
  { k: "bozor", n: "Dehqon bozori", x: -272.8, z: -550.2, ry: -2.87, w: 36, d: 26 },
  { k: "pichoq", n: "Pichoqchilar qatori", x: -329.3, z: -583.1, ry: 1.4589, w: 38, d: 10 },
  { k: "savdo", n: "Savdo markazi", x: -68.4, z: -73.9, ry: 1.9924, w: 46, d: 16 },
  { k: "imkon", n: "Imkon savdo majmuasi", x: -382.4, z: -416.5, ry: 0.3622, w: 28, d: 24 },
  { k: "makro", n: "Makro va Mobile City", x: -406.6, z: -351, ry: -2.7647, w: 32, d: 24 },
  { k: "shisha", n: "Tibbiyot markazi", x: -115.7, z: -174.3, ry: 1.9936, w: 36, d: 20 },
  { k: "yard", n: "Jarima maydoni", x: -437.9, z: 45.6, ry: 0.2948, w: 40, d: 30 },
  { k: "monument", n: "Tuman yodgorligi", x: 402.8, z: 1475.1, ry: -1.3147, w: 20, d: 7 },
  { k: "stela", n: "Shahrixon tumani kirishi", x: -264.4, z: -1870.4, ry: 2.0409, w: 10, d: 8 },
  { k: "arka", n: "Kirish peshtogʻi", x: -274.0, z: -1928.3, ry: -2.6717, w: 25, d: 2, ochiq: 1 },
  { k: "koprik", n: "Piyodalar koʻprigi", x: -391.8, z: -384.9, ry: 1.933, w: 26.4, d: 3, ochiq: 1 },
];
const C = { oq: [.88, .87, .83], krem: [.80, .70, .52], krem2: [.68, .57, .40], qum: [.74, .66, .52], gisht: [.55, .25, .15], gisht2: [.62, .44, .28], qora: [.07, .07, .08], kul: [.42, .43, .44], och: [.66, .66, .64], yashil: [.05, .22, .12], barg: [.10, .24, .07], qizil: [.50, .05, .05], kok: [.10, .27, .62], yog: [.24, .12, .06], sariq: [.72, .50, .06], tosh: [.30, .27, .25], suv: [.18, .42, .55] };
// yozuvlar bitta rasmda; [matn, harf rangi, fon yoki null]
const YOZ = { st: ["SHAHRIXON TUMANI", "#8e1f22", null], st2: ["SHAHRIXON TUMANI", "#2350a6", null], bz: ["SHAHRIXON DEHQON BOZORI", "#2350a6", null], sm: ["SHAHRIXON SAVDO MARKAZI", "#24509a", null], hk: ["SHAHRIXON TUMAN HOKIMLIGI", "#6d5526", null], im: ["IMKON", "#1f3f9c", null], mk: ["MAKRO", "#c5222b", null], mc: ["MOBILE CITY", "#24509a", null], dx: ["DORIXONA", "#ffffff", "#a3262b"], bk: ["BANK", "#ffffff", "#1c6a48"], oz: ["OZIQ-OVQAT", "#ffffff", "#22529c"], lb: ["LOMBARD", "#ffe9c0", "#8d1f1c"], pc: ["SHAHRIXON PICHOQLARI", "#f0dfb8", "#5a2118"], pu: ["PICHOQCHI USTA", "#f0dfb8", "#5a2118"], ch: ["CHARXLASH", "#f0dfb8", "#4b2a17"], jm: ["JARIMA MAYDONI", "#ffffff", "#1f3f8f"], tb: ["TIBBIYOT MARKAZI", "#ffffff", "#1f6f7a"], sd: ["MADANIYAT SAROYI", "#6d5526", null], kr: ["XUSH KELIBSIZ", "#2350a6", null],
  b1: ["DEHQON", "#0f7a3c", null], b2: ["ŞAHRIXON", "#0f7a3c", null], b3: ["BOZORI", "#0f7a3c", null], b4: ["RO'ZG'ORINGIZ UCHUN", "#17325e", "#a9d3ea"],
  rh: ["ROHATIJON", "#ff2a22", null], dn: ["DORIXONA", "#ff3a28", null], os: ["OSIYO", "#d9b86a", null], ba: ["BARAKA", "#ffe14a", "#c2201c"], rk: ["REKLAMA", "#ffd21f", "#2a2622"], en: ["ENGLISH CENTER", "#24468f", "#e6e2b4"], tm: ["TILLAR MARKAZI", "#24468f", "#e6e2b4"],
  hm: ["HOLIS MAKON", "#e0262c", null], h2: ["HOLIS MAKON", "#ffffff", "#22252b"], oq: ["O'QUV MARKAZI", "#ffffff", "#20372f"], mt: ["MAISHIY TEXNIKA", "#ffffff", "#20372f"], te: ["TELEFON BOZOR", "#ffffff", "#20372f"], mu: ["MUDDATLI TO'LOV", "#ffffff", "#20372f"],
  oz1: ["OZODBEK", "#27c267", null], oz2: ["SAVDO MARKAZI", "#ff2f2f", null], hs: ["HAMKOR SAVDO", "#d23bff", null], ys: ["YI SHI JIE", "#ff2424", null], y2: ["YI SHI JIE 2-FILIAL", "#ffffff", "#17181d"], fo: ["FOTIMA", "#ff5a4a", null], ko: ["KOSMETOLOGIYA", "#ffffff", "#c0447f"], bo: ["BOLALAR O'YINGOHI", "#ffffff", "#3a8fc4"],
  hD: ["D", "#ff3a28", null], hO: ["O", "#ff3a28", null], hR: ["R", "#ff3a28", null], hI: ["I", "#ff3a28", null], hX: ["X", "#ff3a28", null], hN: ["N", "#ff3a28", null], hA: ["A", "#ff3a28", null] };
const KEYS = Object.keys(YOZ), W = 1024, RH = 56, FY = KEYS.length * RH + 8, H = 3072;
function atlas(T) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), len = {}; x.textBaseline = "middle"; x.font = "800 42px Archivo,Arial,sans-serif";
  KEYS.forEach((k, i) => { const [t, f, b] = YOZ[k], w = Math.min(W - 4, Math.ceil(x.measureText(t).width) + 28); if (b) { x.fillStyle = b; x.fillRect(0, i * RH + 1, w, RH - 2); } else { x.fillStyle = f; x.globalAlpha = .004; x.fillRect(0, i * RH, w, RH); x.globalAlpha = 1; } x.fillStyle = f; x.fillText(t, 14, i * RH + RH / 2 + 2, W - 20); len[k] = w; });
  // davlat bayrog'i
  { const w = 256, h = 128, y = FY; x.fillStyle = "#1eb5e6"; x.fillRect(0, y, w, h); x.fillStyle = "#fff"; x.fillRect(0, y + h * .33, w, h * .34); x.fillStyle = "#1fa24a"; x.fillRect(0, y + h * .67, w, h * .33); x.fillStyle = "#d0202c"; x.fillRect(0, y + h * .325, w, 4); x.fillRect(0, y + h * .655, w, 4); x.fillStyle = "#fff"; x.beginPath(); x.arc(34, y + 21, 14, 0, 7); x.fill(); x.fillStyle = "#1eb5e6"; x.beginPath(); x.arc(39, y + 21, 13, 0, 7); x.fill(); x.fillStyle = "#fff"; [[3, 7], [4, 19], [5, 31]].forEach(([n, q]) => { for (let i = 0; i < n; i++) { x.beginPath(); x.arc(110 - i * 13, y + q, 3, 0, 7); x.fill(); } }); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { t, len };
}
export function joyMats(T) {
  const a = atlas(T), S = (o) => new T.MeshStandardMaterial(o);
  return { len: a.len, mat: { belgi: S({ map: a.t, emissiveMap: a.t, emissive: 0xffffff, emissiveIntensity: .32, roughness: .6, alphaTest: .35 }), bayroq: S({ map: a.t, side: T.DoubleSide, roughness: .8, emissiveMap: a.t, emissive: 0xffffff, emissiveIntensity: .12 }), oyna: S({ vertexColors: true, roughness: .07, metalness: .45, envMapIntensity: 1.9 }), oyna2: S({ vertexColors: true, roughness: .08, metalness: .35, envMapIntensity: 1.6 }), tol: S({ color: 0x2f86a8, roughness: .1, metalness: .3, transparent: true, opacity: .55, side: T.DoubleSide }), yoruq: S({ color: 0xfff0d0, emissive: 0xffd9a0, emissiveIntensity: .8 }), neon: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) } };
}
class Qur extends Build {
  constructor(len) { super(); this.len = len; this.sol = []; }
  b(x, y0, z, sx, sy, sz, col = C.krem, k = "col", ry = 0) { if (k === "oyna2" && col === C.qora) col = [.16, .20, .25]; this.box(k, x, y0 + sy / 2, z, sx, sy, sz, { col, ry }); return this; }
  // devor bloki: oldi-orqasi derazali tayyor qoplama
  blok(k, x, z, w, d, y0, h, col = C.krem2) { const X = w / 2, Z = d / 2, r = (a, b, l) => this.quad(k, [x + a[0], y0, z + a[1]], [x + b[0], y0, z + b[1]], [x + b[0], y0 + h, z + b[1]], [x + a[0], y0 + h, z + a[1]], [0, 0, Math.max(1, Math.round(l / 3)) / 8, Math.max(1, Math.round(h / 3)) / 5]); r([-X, Z], [X, Z], w); r([X, -Z], [-X, -Z], w); r([X, Z], [X, -Z], d); r([-X, -Z], [-X, Z], d); this.b(x, y0 + h, z, w + .7, .35, d + .7, C.oq).b(x, y0 + h + .35, z, w + .3, .5, d + .3, col); }
  yoz(k, x, y, z, h, maxW = 1e9, ry = 0) { const i = KEYS.indexOf(k), l = this.len[k]; let w = h * l / RH; if (w > maxW) { h *= maxW / w; w = maxW; } const v1 = 1 - i * RH / H, v0 = 1 - (i + 1) * RH / H, c = Math.cos(ry), s = Math.sin(ry), p = (u, v) => [x + u * c, y + v, z - u * s]; this.quad("belgi", p(-w / 2, -h / 2), p(w / 2, -h / 2), p(w / 2, h / 2), p(-w / 2, h / 2), [2 / W, v0 + .001, (l - 2) / W, v1 - .001]); return w; }
  bayr(x, y, z, w, ry = 0) { const h = w / 2, n = 6, c = Math.cos(ry), s = Math.sin(ry), v1 = 1 - (FY + 1) / H, v0 = 1 - (FY + 127) / H; for (let i = 0; i < n; i++) { const P = (t, v) => { const u = t * w, o = Math.sin(t * 5.2) * .12 * w * t; return [x + u * c + o * s, y + v, z - u * s + o * c]; }; this.quad("bayroq", P(i / n, 0), P((i + 1) / n, 0), P((i + 1) / n, h), P(i / n, h), [(i / n * 254 + 1) / W, v0, ((i + 1) / n * 254 + 1) / W, v1]); } }
  ust(x, z, y0, h, r, col = C.oq, seg = 12) { this.tube("col", [x, y0, z], [x, y0 + h, z], r, r * .86, seg, col); this.b(x, y0, z, r * 2.7, .3, r * 2.7, col).b(x, y0 + h - .3, z, r * 2.7, .3, r * 2.7, col); }
  konus(k, x, y, z, r, h, col, seg = 10) { this.tube(k, [x, y, z], [x, y + h, z], r, .02, seg, col); }
  archa(x, z, h) { this.tube("col", [x, 0, z], [x, h * .2, z], .1, .1, 6, C.yog); for (let i = 0; i < 3; i++) this.konus("col", x, h * (.13 + i * .25), z, h * (.22 - i * .05), h * .42, [.05 + i * .012, .15 + i * .02, .07]); }
  zinapoya(x, z, w, n, st = .32, ht = .16, col = C.tosh) { for (let i = 0; i < n; i++) this.b(x, 0, z + (n - i) * st / 2, w, ht * (i + 1), (n - i) * st, col); }
  maydon(w, d, k = "paver", y = .16) { this.quad(k, [-w / 2, y, d / 2], [w / 2, y, d / 2], [w / 2, y, -d / 2], [-w / 2, y, -d / 2], [0, 0, w / 2, d / 2]); }
  to(x, z, w, d) { this.sol.push([x, z, w, d]); }
}
const ustunlar = (q, x, z, w, n, y0, h, r) => { for (let i = 0; i < n; i++) q.ust(x - w / 2 + w * i / (n - 1), z, y0, h, r); };
const uchburchak = (q, x, y, z, w, h, d, col) => { const a = [x - w / 2, y, z], b = [x + w / 2, y, z], t = [x, y + h, z], k = [0, 0, -d], ad = (p) => [p[0], p[1], p[2] - d]; void k; q.quad("col", a, b, t, t, undefined, col); q.quad("col", b, ad(b), ad(t), t, undefined, C.krem2); q.quad("col", ad(a), a, t, ad(t), undefined, C.krem2); };
const QUR = {
  // Tuman hokimligi va oldidagi maydon
  hokimiyat(q) {
    q.maydon(50, 54); q.blok("f0", 0, -18, 46, 15, .16, 12.4); q.to(0, -18, 46, 15); q.b(0, .16, -10.6, 46, 1.1, .5, C.och);
    q.b(0, .16, -8.4, 17, 1, 5, C.och); q.zinapoya(0, -5.9, 15, 6); ustunlar(q, 0, -6.6, 14.6, 6, 1.16, 9.4, .48); q.b(0, 10.5, -8.6, 17, 1.5, 5.2, C.oq); uchburchak(q, 0, 12, -5.95, 17.4, 2.5, 5.4, C.oq); q.yoz("hk", 0, 11.25, -5.96, .92, 14); q.b(0, 1.2, -10.3, 3, 4.2, .3, C.yog); q.to(0, -8, 17, 5); q.tube("gold", [0, 13, -5.9], [0, 13, -5.8], .62, .62, 14);
    q.tube("metal", [0, 14.4, -8], [0, 18.6, -8], .05, .04, 6, C.och); q.bayr(.05, 17.3, -8, 2.2);
    // bayroq ustuni va favvora
    q.tube("metal", [-13, .16, 9], [-13, 17, 9], .11, .06, 8, C.och); q.bayr(-12.95, 13.6, 9, 5.4); q.b(-13, .16, 9, 1.8, .45, 1.8, C.och); q.to(-13, 9, 1.8, 1.8);
    q.tube("col", [8, .16, 9], [8, .85, 9], 5.2, 5.2, 28, C.tosh); q.tube("col", [8, .8, 9], [8, .86, 9], 5.2, 4.7, 28, C.och); disk(q, "suv", 8, .74, 9, 4.7); q.to(8, 9, 8, 8); q.tube("col", [8, .7, 9], [8, 1.5, 9], .5, .35, 10, C.och); for (let r = 0; r < 14; r++) { const a = r / 14 * 6.283; let p = null; for (let i = 0; i <= 6; i++) { const t = i / 6, d = (r % 2 ? 1.6 : 3.3) * t, y = 1.3 + (r % 2 ? 3.4 : 2.1) * 4 * t * (1 - t) * .8 - t * .5, n = [8 + Math.cos(a) * d, y, 9 + Math.sin(a) * d]; if (p) q.tube("col", p, n, .035, .035, 4, [.75, .85, .9]); p = n; } }
    for (const [x, z, w, d] of [[-13, 0, 14, 4], [-3.5, 17, 11, 4], [-17, 18, 12, 4], [14, 19.5, 12, 3.6], [14, 0, 12, 4]]) { q.b(x, .16, z, w, .42, d, C.barg); q.b(x, .3, z, w - 1.2, .4, d - 1.2, [.16, .11, .07]); for (let i = 0; i < w * 3; i++) { const u = Math.sin(i * 12.9) * .5, v = Math.sin(i * 78.2) * .5; q.b(x + u * (w - 1.8), .66, z + v * (d - 1.6), .3, .22 + (i % 3) * .06, .3, [[.62, .05, .07], [.75, .42, .05], [.62, .16, .36], [.72, .70, .62]][i % 4]); } q.to(x, z, w, d); }
    for (const [x, z] of [[-22, -6], [22, -6], [-22, 13], [22, 13], [-10, -5.5], [10, -5.5]]) q.archa(x, z, 3.4);
  },
  saroy(q) { q.maydon(30, 18); q.blok("f0", 0, -2.5, 28, 11, .16, 8.6); q.to(0, -2.5, 28, 11); q.b(0, .16, 4.4, 24, .8, 4, C.och); q.zinapoya(0, 6.3, 22, 5); ustunlar(q, 0, 5.4, 22, 8, .96, 7, .42); q.b(0, 7.9, 4.2, 24.4, 1.5, 4.4, C.oq); q.yoz("sd", 0, 8.65, 6.42, .8, 16); q.to(0, 4.4, 24, 4); },
  // Dehqon bozori: darvoza, soyabonlar va peshtaxtalar
  bozor(q) {
    q.maydon(36, 26); for (const s of [-1, 1]) { q.blok("f1", s * 12.7, -4, 10, 17, .16, 5.4); q.to(s * 12.7, -4, 10, 17); q.b(s * 12.7, 3.1, 5.2, 10, .5, 1.6, C.yashil); q.b(s * 12.7, .16, 4.55, 9.2, 2.8, .1, C.qora, "oyna2"); for (let i = 0; i < 10; i++) q.b(s * 12.7 - 4.5 + i, 2.75, 5.7, .5, .36, 1.7, i % 2 ? C.oq : C.yashil); }
    // darvoza (video bo'yicha): krem ustunlar, yashil taglik va karniz, o'rtada SHAHRIXON, yonlarda DEHQON va BOZORI
    { const Y = [.10, .40, .17], K = [.86, .76, .60]; for (const x of [-15, -10, -5.2, 5.2, 10, 15]) { q.b(x, .16, 7, 1.1, 5.4, 1.1, K); q.b(x, .16, 7, 1.24, 1.5, 1.24, Y); for (const u of [-.36, 0, .36]) q.b(x + u, .3, 7.63, .1, 1.25, .04, K); q.b(x, 5, 7, 1.4, .5, 1.4, Y); q.to(x, 7, 1.3, 1.3); }
      for (const e of [-1, 1]) { q.b(e * 10.3, 5.5, 7, 11, 1.5, 1.4, K); q.b(e * 10.3, 7, 7, 11.4, .5, 1.9, Y); q.yoz(e < 0 ? "b1" : "b3", e * 10.6, 6.25, 7.72, 1.25, 6.6); }
      q.b(0, 5.5, 7, 11.6, 2.7, 1.7, K); q.b(0, 8.2, 7, 12.2, .35, 2.2, Y); q.b(0, 8.55, 7, 11.4, .7, 1.8, [.90, .86, .74]); for (let x = -5.5; x < 5.6; x += .5) q.b(x, 8.6, 7.92, .22, .6, .06, K); q.b(0, 9.25, 7, 12.6, .6, 2.4, Y); q.yoz("b2", 0, 6.85, 7.87, 1.75, 10);
      q.b(0, .16, -13.2, 35, 11, .5, [.90, .90, .88]); for (let x = -17; x <= 17; x += 1.1) q.b(x, .3, -12.92, .5, 10.6, .06, [.82, .83, .82]); q.b(0, 11.1, -13, 35.6, 1.1, 1.2, [.66, .48, .38]); q.yoz("b4", -4, 10, 6.9, .8, 9); q.b(-4, 9.55, 6.8, 9.2, .9, .06, [.66, .83, .92]); }
    for (let x = -3.2; x <= 3.21; x += .4) q.tube("metal", [x, .2, 5.9], [x, 3.6 + Math.cos(x * .45) * 1.5, 5.9], .035, .035, 5, C.yashil); q.b(0, 1.1, 5.9, 6.6, .09, .09, C.yashil, "metal").b(0, 3.2, 5.9, 6.6, .09, .09, C.yashil, "metal"); q.to(0, 5.9, 6.8, .4);
    for (const s of [-1, 1]) { q.tube("metal", [s * 6.2, 9.6, 7], [s * 6.2, 13.4, 7], .05, .04, 6, C.och); q.bayr(s * 6.2, 12, 7, 2.2); }
    // ichkaridagi yopiq qator
    q.b(0, 5.6, -5, 15.5, .22, 15, C.kul); for (const x of [-6.8, 6.8]) for (const z of [-11, -5, 1]) q.b(x, .16, z, .3, 5.5, .3, C.kul); q.to(0, -12, 15, 1);
    const rang = [[.62, .16, .16], [.10, .20, .52], [.62, .30, .34], [.12, .38, .20]], mev = [[.70, .22, .03], [.60, .04, .04], [.66, .52, .06], [.16, .36, .05], [.40, .08, .20]];
    [[-13, 10.6], [-9, 10.8], [9, 10.8], [13, 10.6], [-4.6, -2], [4.6, -2], [-4.6, -7], [4.6, -7]].forEach(([x, z], i) => { q.b(x, .16, z, 2.7, .85, 1.5, C.yog); for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) { q.b(x - 1.05 + a * .53, 1, z - .35 + b * .7, .48, .16, .62, [.36, .24, .12]); for (let c = 0; c < 4; c++) q.b(x - 1.17 + a * .53 + (c % 2) * .22, 1.12, z - .5 + b * .7 + (c >> 1) * .28, .2, .16, .22, mev[(a + b + i) % 5]); } q.to(x, z, 2.7, 1.5); if (i < 4) { q.tube("metal", [x, .16, z], [x, 2.75, z], .035, .035, 5, C.och); q.konus("col", x, 2.35, z, 1.75, .62, rang[i], 8); const d = rang[i]; diskPast(q, x, 2.34, z, 1.75, [d[0] * .5, d[1] * .5, d[2] * .5]); } });
  },
  // Rohatijon: burchagi dumaloq to'rt qavatli bino, tomida sariq chiziqli yorug'lik, yonida Osiyo do'konlari (video bo'yicha)
  rohat(q) {
    const T = [.62, .62, .60], J = [.17, .12, .10], S = [1, .72, .10], H = 15.4, P = [[.42, .50, .56], [.62, .64, .60], [.80, .78, .52]]; q.maydon(40, 30);
    q.b(-1, .16, -3.4, 26, H, 18, J); q.to(-1, -3.4, 26, 18); q.tube("col", [11, .16, 4.6], [11, H + .16, 4.6], 4.7, 4.7, 30, T); q.to(11, 4.6, 8, 8); q.b(12.9, .16, -4.4, 5.6, H, 16, J); q.to(12.9, -4.4, 5.6, 16);
    for (const x of [-13.2, -7.2, -1.2, 4.8]) q.b(x, .16, 5.75, 1.7, H, .5, T); q.b(-4.2, H - 1.1, 5.7, 20, 1.3, .45, T); for (let i = 0; i < 3; i++) for (let f = 0; f < 3; f++) { q.b(-10.2 + i * 6, 4.6 + f * 3.5, 5.72, 3.9, 2.9, .16, [.09, .08, .09]); q.b(-10.2 + i * 6, 4.85 + f * 3.5, 5.84, 3.3, 2.4, .06, P[(i + f) % 2]); }
    for (const z of [-11.6, -6.6, -1.6]) q.b(15.85, .16, z, .4, H, 1.4, T); for (let i = 0; i < 2; i++) for (let f = 0; f < 3; f++) { q.b(15.8, 4.6 + f * 3.5, -9.1 + i * 5, .16, 2.9, 3.2, [.09, .08, .09]); q.b(15.92, 4.85 + f * 3.5, -9.1 + i * 5, .06, 2.4, 2.7, P[2]); }
    // tomdagi yorug' chiziq va qizil nom
    q.b(-3.6, H + .16, 5.8, 21, .16, .16, S, "neon"); q.b(16, H + .16, -4.6, .16, .16, 16, S, "neon"); q.b(16, 1, -12.4, .14, H - .8, .14, S, "neon"); { let o = null; for (let i = 0; i <= 14; i++) { const a = -.42 + i / 14 * 2.35, p = [11 + Math.sin(a) * 4.95, H + .24, 4.6 + Math.cos(a) * 4.95]; if (o) q.tube("neon", o, p, .09, .09, 5, S); o = p; } }
    { const a = .55, X = (r, u) => [11 + Math.sin(a) * r + Math.cos(a) * u, 4.6 + Math.cos(a) * r - Math.sin(a) * u], c = X(4.5, 0); q.yoz("rh", c[0], H + 1.9, c[1], 2.3, 11, a); for (const u of [-4, 0, 4]) { const p = X(4.4, u); q.tube("metal", [p[0], H, p[1]], [p[0], H + 1.6, p[1]], .05, .05, 4, C.kul); }
      const oy = X(4.72, 0); q.b(oy[0], 3.9, oy[1], 4.2, 10.6, .3, [.09, .08, .09], "col", a); [["en", 12.6], ["en", 9.3], ["tm", 6.0]].forEach(([k, y]) => { const p = X(4.92, 0); q.b(p[0], y - 1.3, p[1], 3.7, 2.6, .08, P[2], "col", a); const r = X(4.99, 0); q.yoz(k, r[0], y, r[1], .7, 3.4, a); }); const d = X(4.85, 0); q.b(d[0], .3, d[1], 3.2, 2.7, .2, C.qora, "oyna2", a); const n = X(5.05, 0); q.yoz("dn", n[0], 3.45, n[1], .85, 4.4, a); }
    "DORIXONA".split("").forEach((h, i) => q.yoz("h" + h, 16.15, 12.6 - i * 1.18, -4.1, 1.1, 2, Math.PI / 2)); q.b(-4, .16, 5.78, 17, 3.6, .2, C.qora, "oyna2"); q.yoz("dn", 16.15, 3.9, -7.6, .8, 5, Math.PI / 2); q.b(15.86, .3, -7.6, .2, 3, 7, [1, .82, .5], "yoruq");
    // Osiyo va qator do'konlar
    q.b(-15.6, .16, 8, 8, 6.6, 7, [.72, .70, .62]); q.b(-15.6, 6.7, 8, 8.5, .4, 7.5, C.oq); q.to(-15.6, 8, 8, 7); q.yoz("os", -15.6, 5.7, 11.6, 1.05, 5); for (const x of [-17.2, -14]) q.b(x, 3.9, 11.52, 1.2, 1.2, .08, C.qora, "oyna2"); q.yoz("rk", -13.6, 3.35, 11.62, .66, 3.6); q.yoz("ba", -17.4, 3.35, 11.62, .66, 3.6); q.b(-15.6, .3, 11.53, 6.8, 2.6, .1, [1, .93, .8], "yoruq"); for (let i = 0; i < 4; i++) q.b(-18.9 + i * 2.2, .3, 11.6, .14, 2.6, .1, C.kul);
    for (const x of [-9, -5]) { q.b(x, .16, 11, 1.9, .95, .55, [.62, .12, .10]); q.b(x, .2, 11, 2, .2, .8, [.5, .09, .08]); }
  },
  // Holis Makon: chiziqli oq peshtoq, oynali ikkinchi qavat, oldida ko'rsatkich ustun (video bo'yicha)
  holis(q) {
    const O = [.84, .83, .79], K = [.40, .39, .38]; q.maydon(48, 28); q.b(1, .16, -4, 44, 12.6, 18, [.70, .68, .62]); q.to(1, -4, 44, 18); for (let i = 0; i < 5; i++) q.b(1, 9.3 + i * .82, -3.8, 45.4, .82, 19, i % 2 ? K : O); q.b(1, 13.4, -3.8, 45.8, .3, 19.4, O);
    for (let i = 0; i < 9; i++) q.b(-18.4 + i * 4.85, 7.6, 5.05, 4.2, 1.4, .12, C.qora, "oyna2"); q.b(1, 7.05, 6.6, 45, .22, 4, K); for (let i = 0; i < 10; i++) q.tube("metal", [-20.6 + i * 4.8, 7, 8.5], [-20.6 + i * 4.8, 7.9, 5], .04, .04, 4, K); for (let i = 0; i < 9; i++) { q.b(-18.4 + i * 4.85, 4.2, 5.1, 4.4, 2.7, .14, [.34, .44, .46], "oyna2"); q.b(-20.8 + i * 4.85, 4.1, 5.2, .22, 2.9, .2, K); }
    q.b(1, 3.3, 6.2, 44.6, .9, 2.6, [.24, .25, .27]); q.yoz("h2", 1, 3.78, 7.56, .78, 8); [["dx", -16], ["te", -8], ["mt", 10.5], ["oq", 18]].forEach(([k, x]) => q.yoz(k, x, 3.78, 7.56, .7, 6.4)); for (let i = 0; i < 9; i++) q.b(-18.4 + i * 4.85, .3, 5.2, 4.3, 2.8, .12, i % 3 === 1 ? [1, .9, .72] : C.qora, i % 3 === 1 ? "yoruq" : "oyna2");
    q.yoz("hm", 4, 15.6, 5.4, 3, 24); for (let i = 0; i < 7; i++) q.tube("metal", [-6 + i * 3.4, 13.4, 5.2], [-6 + i * 3.4, 15.6, 5.2], .05, .05, 4, C.kul); q.b(-8.5, 4.2, 5.4, 1.6, 5, .08, C.sariq);
    // ko'rsatkich ustun
    q.b(-20, .16, 10.3, .3, 9, .3, C.kul); q.to(-20, 10.6, 1, 1); q.b(-20, 8.7, 10.6, 3.4, 1.1, .4, C.oq); q.yoz("hm", -20, 9.25, 10.84, .7, 3.2); ["oq", "mt", "te", "mu"].forEach((k, i) => { q.b(-20, 7.4 - i * 1.15, 10.6, 3.4, 1, .36, [.05, .11, .09]); q.yoz(k, -20, 7.9 - i * 1.15, 10.8, .62, 3.1); });
  },
  // Ozodbek savdo markazi: uzun uch qavatli bino, tomida neon yozuvlar, oldida chiroqli xiyobon (video bo'yicha)
  ozodbek(q) {
    const K = [.76, .70, .58], O = [.86, .83, .74]; q.maydon(68, 30); q.b(0, .16, -7, 62, 11.4, 14, K); q.to(0, -7, 62, 14); q.b(0, 11.4, -6.8, 63.4, 1.5, 15.2, O); q.b(0, 12.9, -6.8, 62.6, .3, 14.6, K); q.b(0, 7, .5, 62.8, .35, 1.6, O).b(0, 3.7, .7, 62.8, .4, 2, O);
    const R = [[.45, .68, .80], [.72, .74, .62], [.60, .72, .76], [.82, .78, .60]]; for (let i = 0; i < 12; i++) { const x = -28.4 + i * 5.16; q.b(x, 7.7, .06, 4.3, 3.2, .12, R[i % 4]); q.b(x - 2.58, 3.9, .15, .5, 7.6, .5, O); q.b(x, 4.4, .06, 4.3, 2.4, .12, i % 3 ? R[(i + 1) % 4] : C.qora, i % 3 ? "col" : "oyna2"); for (let u = -2; u <= 2.1; u += .5) q.tube("metal", [x + u, 7.35, 1.2], [x + u, 8.15, 1.2], .025, .025, 3, C.kul); q.b(x, .3, .12, 4.5, 2.8, .1, i % 4 === 3 ? C.qora : [1, .93, .82], i % 4 === 3 ? "oyna2" : "yoruq"); q.b(x - 2.58, .3, .2, .24, 2.8, .2, C.kul); }
    q.b(0, 8.18, 1.2, 62, .05, .06, C.kul, "metal"); q.b(9, 7.6, .3, 9.4, 3.8, .3, [.95, .30, .34], "neon"); for (let i = 0; i < 6; i++) q.b(5.2 + i * 1.5, 7.8 + (i % 3) * .5, .48, .9, 2.2 - (i % 3) * .5, .04, [[1, 1, 1], [.2, .5, 1], [1, .85, .3]][i % 3], "neon");
    q.yoz("hs", -22.5, 14.4, .9, 1.9, 13); q.yoz("ys", -5, 14.8, .9, 2.9, 17); q.yoz("oz1", 13.5, 15.2, .9, 2, 12); q.yoz("oz2", 13.5, 13.7, .92, 1.15, 12); for (let x = -28; x < 21; x += 4) q.tube("metal", [x, 12.9, .7], [x, 14, .7], .05, .05, 4, C.kul); q.yoz("y2", -14, 3.55, 1.76, 1.1, 13.5); q.yoz("fo", 17.5, 7.1, 1.36, 1, 6); q.yoz("ko", -15.5, 6.25, .2, .8, 9); q.yoz("bo", 24, 10.5, .2, .7, 9); q.yoz("dx", 27, 3.55, 1.76, .9, 6.5); q.yoz("oz", 4, 3.55, 1.76, .9, 7.5);
    // xiyobon: panjara va neon o'ralgan daraxt tanalari
    for (let x = -31; x <= 31.1; x += 6.2) { if (Math.abs(x) < 1) continue; q.b(x, .16, 13.4, .7, 1.35, .7, [.50, .30, .22]); q.b(x, 1.5, 13.4, .86, .14, .86, C.tosh); q.to(x, 13.4, .7, .7); } for (const e of [-1, 1]) { q.b(e * 18.6, 1.25, 13.4, 24.8, .07, .07, C.qora, "metal").b(e * 18.6, .4, 13.4, 24.8, .07, .07, C.qora, "metal"); for (let i = 0; i < 50; i++) q.tube("metal", [e * 18.6 - 12.2 + i * .5, .4, 13.4], [e * 18.6 - 12.2 + i * .5, 1.25, 13.4], .018, .018, 3, C.qora); q.to(e * 18.6, 13.4, 24.8, .3); }
    const Y = [.05, 1, .25], Q = [1, .10, .08], W = [.95, .97, 1]; [[-27, Y], [-15, Y], [-8.5, Q], [8.5, Q], [15, W], [27, W]].forEach(([x, c]) => { const z = 12; q.tube("col", [x, .16, z], [x, 5, z], .17, .12, 7, C.yog); for (const [a, b] of [[1.4, 1.9], [-1.5, 2.2], [.4, 2.6]]) q.tube("col", [x, 4.7, z], [x + a, 5 + b, z + a * .4], .09, .03, 5, C.yog); let o = null; for (let i = 0; i <= 34; i++) { const t = i / 34, a = t * 31, p = [x + Math.cos(a) * (.22 - t * .05), .3 + t * 4.5, z + Math.sin(a) * (.22 - t * .05)]; if (o) q.tube("neon", o, p, .035, .035, 4, c); o = p; } });
    { const z = 13.4, L = [[-5.4, .2], [-5.9, 2.2], [-4.6, 4.6], [0, 6.4], [4.6, 4.6], [5.9, 2.2], [5.4, .2]]; for (let i = 1; i < L.length; i++) q.tube("neon", [L[i - 1][0], L[i - 1][1], z], [L[i][0], L[i][1], z], .07, .07, 5, Y); }
  },
  // Pichoqchilar qatori: to'rt ustaxona
  pichoq(q) {
    q.maydon(38, 10); q.b(0, .16, -2.6, 37, 4.2, .4, C.gisht2); for (const x of [-18.5, 18.5]) q.b(x, .16, -1.2, .4, 4.2, 3.2, C.gisht2); q.b(0, .16, -4.4, 37, 4.2, .3, C.gisht2);
    q.quad("col", [-19.2, 4.1, 2.4], [19.2, 4.1, 2.4], [19.2, 5.3, -5], [-19.2, 5.3, -5], undefined, [.23, .16, .12]); q.quad("col", [19.2, 4, 2.4], [-19.2, 4, 2.4], [-19.2, 4.2, -5], [19.2, 4.2, -5], undefined, C.yog); for (let x = -18.6; x < 19; x += 1.2) q.b(x, 3.86, .5, .14, .16, 3.8, C.yog); q.to(0, -2.4, 37, 4.4);
    [["pc", -13.6], ["pu", -4.6], ["ch", 4.6], ["pc", 13.6]].forEach(([k, x], i) => { q.b(x, .16, -2.35, 4.6, 2.9, .12, C.qora); q.b(x, 3.1, -.35, 0.1, 0.1, .1, C.qora); for (const s of [-1, 1]) { q.b(x + s * 2.45, .16, -.55, .16, 3.0, 3.6, C.gisht2); q.b(x + s * 3.05, .3, 1.35, 1.05, 2.7, .09, C.yog); q.b(x + s * 3.05, .6, 1.41, .75, 1, .04, [.34, .18, .09]).b(x + s * 3.05, 1.8, 1.41, .75, 1, .04, [.34, .18, .09]); } q.b(x, 3.05, 1.1, 8.6, .95, .22, C.gisht2); q.yoz(k, x, 3.5, 1.3, .62, 5.6);
      q.b(x - .4, .16, .9, 2.7, .75, .9, C.yog); q.b(x - .4, .91, .9, 2.6, .4, .85, [.5, .6, .62], "oyna"); for (let n = 0; n < 8; n++) { q.b(x - 1.55 + n * .33, 1.33, .9, .05, .02, .42, [.72, .74, .76], "metal"); q.b(x - 1.55 + n * .33, 1.33, 1.2, .07, .04, .2, [[.42, .06, .05], [.8, .74, .6], [.1, .1, .1]][n % 3]); q.b(x - 1.6 + n * .42, 2.0, -2.25, .06, .5 + (n % 3) * .08, .03, [.72, .74, .76], "metal"); } q.b(x, 2.9, -.4, 1.6, .06, .14, C.oq, "yoruq"); if (i === 2) q.tube("col", [x + 1.6, .8, 1.5], [x + 1.75, .8, 1.5], .34, .34, 14, C.kul); });
    q.to(0, 1, 34, 1); for (const x of [-9, 9]) { q.tube("col", [x, .16, 2.3], [x, .8, 2.3], .3, .36, 10, C.yog); }
  },
  // Savdo markazi: uch qavat, o'rtasi oynali
  savdo(q) {
    q.maydon(46, 16); q.blok("f0", 0, -2, 44, 11, .16, 11.6); q.to(0, -2, 44, 11); q.b(0, .16, 3.7, 9, 13.4, 1.4, C.krem2); q.b(0, 4, 4.42, 6.4, 7.6, .12, C.qora, "oyna2"); for (let i = 0; i < 5; i++) q.b(-3.2 + i * 1.6, 4, 4.5, .1, 7.6, .1, C.kul); for (let i = 0; i < 5; i++) q.b(0, 4 + i * 1.88, 4.5, 6.4, .1, .1, C.kul); q.yoz("sm", 0, 12.65, 4.44, 1.05, 8.4); q.b(0, .3, 4.45, 3, 3, .1, C.qora, "oyna2");
    [["dx", -17], ["oz", -9.5], ["bk", 9.5], ["lb", 17]].forEach(([k, x]) => { q.b(x, .3, 3.62, 6.4, 2.7, .1, C.qora, "oyna2"); for (let i = 0; i < 4; i++) q.b(x - 3.2 + i * 2.13, .3, 3.68, .12, 2.7, .1, C.oq); q.b(x, 3.05, 3.75, 6.9, .85, .3, C.oq); q.yoz(k, x, 3.47, 3.92, .74, 6.6); });
  },
  // Burchagi dumaloq savdo majmuasi
  imkon(q) {
    q.maydon(28, 24); q.b(2, .16, -3, 23, 1.3, 16, C.tosh); q.blok("f1", 2, -3, 22, 15, 1.4, 8.8); q.to(2, -3, 23, 16); const x = -8, z = 3.4, R = 4.6; q.tube("col", [x, 1.4, z], [x, 10.2, z], R, R, 26, C.krem); q.tube("oyna", [x, 5.4, z], [x, 8.8, z], R + .06, R + .06, 26, C.kok); q.tube("col", [x, 10.2, z], [x, 10.7, z], R + .7, R + .7, 26, C.oq); q.tube("col", [x, 4.4, z], [x, 4.9, z], R + 1.1, R + 1.1, 26, C.oq); disk(q, "col", x, 10.7, z, R + .7, C.krem2); q.to(x, z, 7.6, 7.6); for (let i = 0; i < 6; i++) { const a = -.5 + i * .72; q.tube("gold", [x + Math.sin(a) * (R + .7), 1.4, z + Math.cos(a) * (R + .7)], [x + Math.sin(a) * (R + .7), 4.4, z + Math.cos(a) * (R + .7)], .2, .2, 8); }
    for (let i = 0; i < 8; i++) q.tube("col", [x, i * .17 + .0, z], [x, (i + 1) * .17, z], R + 3.6 - i * .33, R + 3.6 - i * .33, 26, C.tosh); for (let i = 0; i < 8; i++) disk(q, "col", x, (i + 1) * .17, z, R + 3.6 - i * .33, [.34, .30, .28]);
    for (let i = 0; i < 4; i++) { q.b(1.2 + i * 3.5, 1.7, 4.58, 2.7, 2.9, .1, C.kok, "oyna"); q.b(1.2 + i * 3.5, 5.7, 4.58, 2.7, 3, .1, C.kok, "oyna"); } q.yoz("im", 4.5, 12.6, 4.4, 2.6); for (const u of [.8, 8.2]) q.tube("metal", [u, 10.4, 4.3], [u, 12, 4.3], .06, .06, 5, C.kul);
    q.b(7, 3.1, 8.4, 11, .12, 4.4, C.yashil); for (const u of [2, 7, 12]) q.tube("metal", [u, .16, 10.3], [u, 3.1, 10.3], .06, .06, 5, C.kok); for (let i = 0; i < 7; i++) velo(q, 3 + i * 1.3, 8.2);
  },
  // Supermarket va telefon bozori: baland devor, arkalar, do'konlar qatori
  makro(q) {
    q.maydon(32, 24); q.b(-2, .16, -2, 26, 11, 18, C.qum); q.b(-2, 11.1, -2, 26.9, .5, 18.9, C.krem).b(-2, 11.6, -2, 26.3, .5, 18.3, C.krem2); q.to(-2, -2, 26, 18); for (let i = 0; i < 6; i++) { const x = -13 + i * 4.6; q.b(x, .16, 7.05, .7, 10.9, .35, C.krem); } for (const [x, g] of [[-10.7, 0], [-6.1, 1], [-1.5, 0]]) { q.b(x, .4, 7.05, 3.2, 3.2, .12, C.qora, "oyna2"); q.b(x, 4.4, 7.05, 3, 3.6, .12, g ? [.08, .34, .16] : [.55, .58, .56]); q.tube("col", [x, 8, 7.0], [x, 8, 7.12], 1.5, 1.5, 18, g ? [.08, .34, .16] : [.55, .58, .56]); disk(q, "col", x, 8, 7.13, 1.5, g ? [.08, .34, .16] : [.55, .58, .56], 1); }
    q.yoz("mk", -7, 13.3, 7, 2, 11); q.yoz("mc", 5, 13.1, 7, 1.5, 11); for (const x of [-10, -4, 1.4, 8.6]) q.tube("metal", [x, 12, 6.9], [x, 13, 6.9], .05, .05, 5, C.kul);
    q.b(7, .16, 8.4, 15.6, 3.7, 3, C.qizil); q.b(7, 3.86, 8.6, 16, .25, 3.8, C.kul); q.to(7, 8.4, 15.6, 3); [["lb", 2], ["dx", 7], ["oz", 12]].forEach(([k, x]) => { q.b(x, .3, 9.92, 4.1, 2.5, .1, C.qora, "oyna2"); q.yoz(k, x, 3.32, 9.96, .72, 4.4); }); q.b(-9, .16, 9.6, 1.1, 2, .9, C.sariq); q.to(-9, 9.6, 1.1, .9);
  },
  // Ko'k oynali savdo va tibbiyot binosi
  shisha(q) {
    q.maydon(36, 20); q.b(0, .16, -3, 34, 3.7, 12, C.och); q.to(0, -3, 34, 12); q.b(0, 3.8, -3, 33.4, 8.4, 11.6, C.kok, "oyna"); for (let i = 0; i <= 22; i++) q.b(-16.7 + i * 1.518, 3.8, 2.84, .07, 8.4, .07, C.qora); for (let i = 1; i < 6; i++) q.b(0, 3.8 + i * 1.4, 2.84, 33.4, .06, .07, C.qora); q.b(0, 3.5, -3, 34.8, .5, 12.8, C.oq).b(0, 12.2, -3, 34.8, 1, 12.8, C.oq).b(0, 13.2, -3, 34, .25, 12, C.qora);
    for (const x of [-4.6, 4.6]) { q.b(x, .16, 2.9, 3.6, 15.6, 3, C.kok, "oyna"); q.b(x, 15.7, 2.9, 4.4, .9, 3.8, C.oq); for (let i = 1; i < 10; i++) q.b(x, i * 1.55, 4.42, 3.6, .06, .06, C.qora); q.to(x, 2.9, 3.6, 3); } q.b(0, .16, 3.1, 5.6, 12.6, .3, C.kok, "oyna"); q.b(0, 12.8, 3.2, 6, .8, 3, C.oq); q.zinapoya(0, 4.4, 6.4, 5); [["tb", -11.6], ["dx", 11.6]].forEach(([k, x]) => { for (let i = 0; i < 3; i++) q.b(x - 3.4 + i * 3.4, .35, 3.05, 2.9, 2.5, .1, C.qora, "oyna2"); q.b(x, 2.92, 3.15, 10.2, .6, .2, C.oq); q.yoz(k, x, 3.22, 3.28, .56, 8); });
  },
  // Tuman kirishidagi stela va yo'l ustidagi peshtoq
  stela(q) { q.maydon(10, 8); q.b(0, .16, 0, 3.6, .6, 3, C.gisht); q.b(-.75, .7, 0, .62, 9, 1, C.oq).b(.75, .7, 0, .62, 9, 1, C.oq).b(0, .7, 0, .5, 8.4, .7, C.qizil); q.b(0, 7.4, 0, 6.6, 1.9, 1.3, C.oq); q.yoz("st", 0, 8.35, .67, .95, 6.2); q.yoz("st", 0, 8.35, -.67, .95, 6.2, Math.PI); q.b(0, 9.3, 0, 2.6, .5, 1, C.oq); q.tube("gold", [0, 11.2, -.16], [0, 11.2, .16], 1.5, 1.5, 28); disk(q, "suv", 0, 11.2, .18, 1.15, C.suv, 1); disk(q, "suv", 0, 11.2, -.18, 1.15, C.suv, -1); q.tube("gold", [0, 11.2, .2], [0, 11.2, .24], .5, .05, 12); q.to(0, 0, 3.6, 3); for (const x of [-4, 4]) q.archa(x, -1.6, 5.5); },
  // G'isht devorli yodgorlik: oltin alanga va nom
  monument(q) { q.maydon(20, 7); q.b(1.6, .16, -.6, 16.4, .5, 4.4, C.tosh).b(1.6, .66, -.9, 15.4, .4, 3.4, C.tosh); q.b(1.6, 1, -1.4, 14, 5, .9, C.gisht); q.b(1.6, 1.9, -.94, 12.6, 3, .12, C.qum); q.b(1.6, 6, -1.4, 14.4, .25, 1.2, C.gisht2); for (const x of [-5.2, 8.4]) q.b(x, 1, -1.4, .7, 5.6, 1.1, C.gisht); q.yoz("st2", 1.6, 3.4, -.86, 1.25, 11.6); q.b(1.6, 1, .3, 13.6, .75, .8, C.barg); q.to(1.6, -1, 16.4, 3.6);
    q.b(-7.9, .16, -.8, 2, 8.4, 2, C.gisht); q.b(-7.9, 8.5, -.8, 2.2, .5, 2.2, C.kok); q.to(-7.9, -.8, 2, 2); let o = null; for (let i = 0; i <= 8; i++) { const t = i / 8, r = [.25, .55, .85, .95, .8, .5, .3, .38, .3][i], p = [-7.9, 9 + t * 2.1, -.8]; if (o) q.tube("gold", o[0], p, o[1], r, 16); o = [p, r]; } for (let k = 0; k < 3; k++) { const a = k * 2.094 + .5; let pr = null; for (let i = 0; i <= 8; i++) { const t = i / 8, d = .1 + Math.sin(t * 3.0) * .75, p = [-7.9 + Math.cos(a) * d, 11 + t * 3, -.8 + Math.sin(a) * d], r = .24 * (1 - t) + .03; if (pr) q.tube("gold", pr[0], p, pr[1], r, 8); pr = [p, r]; } } for (const x of [-3, 1, 5, 8.6]) q.archa(x, -3, 7.5); },
  // Yopiq piyodalar ko'prigi (x — yo'lni kesib o'tadi)
  koprik(q, s) {
    const L = s.w / 2, Y = 5.5; q.b(0, Y, 0, s.w, .45, 2.8, C.oq); for (const z of [-1.35, 1.35]) q.b(0, Y + .45, z, s.w, .9, .1, C.oq); const N = 7; for (let i = 0; i < N; i++) { const a = i / N * Math.PI, b = (i + 1) / N * Math.PI, p = (t, x) => [x, Y + 1.35 + Math.sin(t) * 1.55, Math.cos(t) * 1.4]; q.quad("tol", p(a, L), p(a, -L), p(b, -L), p(b, L)); } for (let x = -L; x <= L + .1; x += s.w / 12) { let o = null; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, p = [x, Y + 1.35 + Math.sin(a) * 1.58, Math.cos(a) * 1.43]; if (o) q.tube("metal", o, p, .05, .05, 4, C.oq); o = p; } }
    q.b(-1.2, .1, 0, .7, Y, 1.2, C.oq); q.to(-1.2, 0, .9, 1.4);
    for (const e of [-1, 1]) { const x = e * (L + .1); q.b(x, .1, -1.9, 1.6, Y + 4.2, 1.4, C.oq); q.b(x + e * -.83, .5, -1.9, .06, Y + 3, .9, C.qora, "oyna2"); q.b(x, Y + 4.3, -1.9, 2, .3, 1.8, C.och); q.to(x, -1.9, 1.6, 1.4); const n = 30, D = 10.5; for (let i = 0; i < n; i++) { const t = (i + 1) / n; q.b(x, Y + .4 - t * (Y + .35), 1.4 + t * D, 1.7, .2, D / n + .05, C.och); } for (const u of [-.85, .85]) { q.quad("tol", [x + u, Y + .5, 1.4], [x + u, .2, 1.4 + D], [x + u, 1.9, 1.4 + D], [x + u, Y + 2.2, 1.4]); q.tube("metal", [x + u, Y + 1.5, 1.4], [x + u, 1.15, 1.4 + D], .04, .04, 4, C.oq); q.tube("metal", [x + u, Y + 2.3, 1.4], [x + u, 1.95, 1.4 + D], .06, .06, 4, C.oq); } q.b(x, .1, 6.6, 1.3, 2.6, .5, C.oq); q.to(x, 6.6, 1.7, 10); }
  },
  // Yo'l ustidagi kirish peshtog'i (x — yo'lni kesib o'tadi)
  arka(q, s) { const L = s.w / 2; for (const e of [-1, 1]) { q.b(e * L, .1, 0, 1.2, 7, 1.2, C.och); q.b(e * L, .1, 0, 1.7, 1, 1.7, C.tosh); q.b(e * L, 7.1, 0, 1.6, .4, 1.6, C.oq); q.to(e * L, 0, 1.2, 1.2); } q.b(0, 6.3, 0, s.w, 1.5, .7, C.oq); q.b(0, 7.8, 0, s.w + 1, .22, 1, C.och); for (let x = -L + 1.5; x < L - 1; x += 1.1) if (Math.abs(x) > 5.6) q.b(x, 6.7, 0, .55, .7, .78, C.suv); q.tube("gold", [0, 8.7, -.12], [0, 8.7, .12], .95, .95, 22); q.yoz("st", 0, 7.05, .37, .95, 10); q.yoz("kr", 0, 7.05, -.37, .95, 10, Math.PI); },
  // Jarima maydoni: panjara, darvoza, qorovulxona
  yard(q) {
    q.maydon(40, 30, "yard"); const T2 = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 2.5), ax = Math.abs(x1 - x0) > .1; for (let i = 0; i <= n; i++) q.b(x0 + (x1 - x0) * i / n, .1, z0 + (z1 - z0) * i / n, .1, 2.6, .1, C.kul, "metal"); for (const y of [.5, 1.2, 1.9, 2.6]) q.b((x0 + x1) / 2, y, (z0 + z1) / 2, ax ? l : .05, .05, ax ? .05 : l, C.kul, "metal"); q.to((x0 + x1) / 2, (z0 + z1) / 2, ax ? l : .3, ax ? .3 : l); };
    T2(-19.5, 14.5, -4.2, 14.5); T2(4.2, 14.5, 19.5, 14.5); T2(-19.5, -14.5, 19.5, -14.5); T2(-19.5, -14.5, -19.5, 14.5); T2(19.5, -14.5, 19.5, 14.5); for (const x of [-4.6, 4.6]) { q.b(x, .1, 14.5, .8, 5.2, .8, C.gisht2); q.to(x, 14.5, .8, .8); } q.b(0, 5, 14.5, 10.6, 1.3, .5, C.kok); q.yoz("jm", 0, 5.65, 14.78, 1.05, 9.6);
    for (let i = 0; i < 9; i++) q.b(-3.7 + i * .93, 1.1, 14.5, .93, .13, .13, i % 2 ? C.oq : C.qizil); q.to(0, 14.5, 8.4, .3);
    q.b(9, .16, 10.6, 5.4, 3, 4.4, C.krem); q.b(9, 3.16, 10.6, 6, .3, 5, C.gisht); q.b(9, 1.3, 12.82, 2.4, 1.2, .08, C.qora, "oyna2").b(6.9, .2, 12.82, 1, 2.2, .08, C.yog); q.to(9, 10.6, 5.4, 4.4); for (let i = 0; i < 9; i++) q.b(-16 + i * 4, .17, -9, .12, .02, 5.4, C.oq);
    // turgan mashinalar (soddalashtirilgan)
    [[-14, -9, C.oq], [-10, -9, [.32, .33, .35]], [-6, -9, [.40, .06, .07]], [6, -9, C.oq], [14, -9, [.05, .10, .28]]].forEach(([x, z, c]) => { q.b(x, .38, z, 1.66, .55, 4.2, c); q.b(x, .92, z - .2, 1.46, .5, 2.3, C.qora, "oyna2"); q.b(x, 1.4, z - .2, 1.4, .06, 1.9, c); for (const u of [-.75, .75]) for (const v of [-1.3, 1.3]) q.tube("col", [x + u - .1, .33, z + v], [x + u + .1, .33, z + v], .32, .32, 12, C.qora); q.to(x, z, 1.7, 4.2); });
  },
};
function disk(q, k, x, y, z, r, col = [1, 1, 1], old = 0) { const n = 24; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, P = old ? (t) => [x + Math.cos(t) * r * old, y + Math.sin(t) * r, z] : (t) => [x + Math.cos(-t) * r, y, z + Math.sin(-t) * r]; q.quad(k, P(a), P(b), [x, y, z], [x, y, z], undefined, col); } }
function diskPast(q, x, y, z, r, col) { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; q.quad("col", [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x, y, z], [x, y, z], undefined, col); } }
function velo(q, x, z) { for (const v of [-.5, .5]) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; q.tube("col", [x, .5 + Math.sin(a) * .32, z + v + Math.cos(a) * .32], [x, .5 + Math.sin(b) * .32, z + v + Math.cos(b) * .32], .02, .02, 3, C.qora); } q.tube("metal", [x, .5, z - .5], [x, .95, z - .1], .02, .02, 4, C.qizil); q.tube("metal", [x, .95, z - .1], [x, 1, z + .4], .02, .02, 4, C.qizil); q.tube("metal", [x, 1.05, z + .4], [x, .5, z + .5], .02, .02, 4, C.qizil); q.b(x, 1.02, z - .2, .1, .05, .24, C.qora).b(x, 1.08, z + .4, .5, .03, .03, C.qora); }

export const uz2 = (s, u, v) => { const c = Math.cos(s.ry), k = Math.sin(s.ry); return [s.x + u * c + v * k, s.z - u * k + v * c]; };
export const siteOf = (k) => SITES.find((s) => s.k === k);
// nuqta tanish joy maydoni ichidami
export function inSite(x, z, m = 0) { for (const s of SITES) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > 2500) continue; const c = Math.cos(s.ry), k = Math.sin(s.ry), u = dx * c - dz * k, v = dx * k + dz * c; if (Math.abs(u) < s.w / 2 + m && Math.abs(v) < s.d / 2 + m) return s; } return null; }
// bino oldi: ko'chadan ko'rinib turishi uchun u yerga daraxt ekilmaydi
export function oldida(x, z) { for (const s of SITES) { const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > 4900) continue; const c = Math.cos(s.ry), k = Math.sin(s.ry), u = dx * c - dz * k, v = dx * k + dz * c; if (Math.abs(u) < s.w / 2 + (s.ochiq ? 5 : 1) && v < s.d / 2 + (s.ochiq ? 26 : 24) && v > (s.ochiq ? -26 : 0)) return true; } return false; }
const plan = (s) => { const q = new Qur(new Proxy({}, { get: () => 400 })); QUR[s.k](q, s); return q.sol; };
// to'qnashuv jismlari: burilgan to'rtburchaklar
export function siteSolids() { const o = []; for (const s of SITES) for (const [x, z, w, d] of plan(s)) o.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => uz2(s, x + a * w / 2, z + b * d / 2))); return o; }
export class Joylar {
  constructor(T, sh, par) { this.T = T; this.sh = sh; this.par = par; const m = joyMats(T); this.len = m.len; this.mat = m.mat; this.on = new Map(); }
  step(x, z, all) { for (const s of SITES) { const d = Math.hypot(s.x - x, s.z - z), q = this.on.get(s); if (d < 330 && !q) { this.on.set(s, this.make(s)); if (!all) return; } else if (d > 390 && q) { this.free(q); this.on.delete(s); } } }
  make(s) { const T = this.T, q = new Qur(this.len), G = new T.Group(); QUR[s.k](q, s); G.position.set(s.x, 0, s.z); G.rotation.y = s.ry; for (const k in q.m) { const m = new T.Mesh(q.geo(T, k), this.mat[k] || this.sh.mat[k]); if (k === "paver" || k === "yard" || k === "grass") { m.layers.set(1); m.receiveShadow = true; } G.add(m); } this.par.add(G); G.updateMatrixWorld(true); G.traverse((n) => { n.matrixAutoUpdate = false; }); return G; }
  free(G) { G.removeFromParent(); G.traverse((n) => n.geometry && n.geometry.dispose()); }
  night(n) { this.mat.belgi.emissiveIntensity = .22 + n * .8; this.mat.oyna2.emissive.setRGB(.5 * n, .36 * n, .18 * n); this.mat.yoruq.emissiveIntensity = .5 + n * 2; }
  dispose() { this.on.forEach((G) => this.free(G)); this.on.clear(); this.mat.belgi.map.dispose(); for (const k in this.mat) this.mat[k].dispose(); }
}
