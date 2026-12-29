// 🏡 Mening uyim — WebGL 3D dvigatel: perspektiv kamera, quyosh va soyalar (PCF), PBR-ga yaqin yoritish,
// protsedural teksturalar, qor, tungi chiroqlar va nur aksi. Tashqi kutubxonasiz; iPhone uchun yengil.
(function () {
"use strict";
const U3 = {};
// ---------- matematika ----------
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
U3.V = V;
function persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; }
function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
function lookAt(e, c, up) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; }
function mmul(a, b) { const o = new Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
function minv(m) { const a = m, o = new Array(16); const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; d = 1 / d;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return o; }
function xf(m, p) { const x = p[0], y = p[1], z = p[2]; const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; }
U3.rnd = (s) => { let x = Math.sin(s * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------- geometriya yig'uvchi ----------
class Geo {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; }
  get vc() { return this.p.length / 3; }
  v(p, n, uv, c) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.t.push(uv[0], uv[1]); this.c.push(c[0], c[1], c[2], c[3] || 0); return this.vc - 1; }
  quad(a, b, c, d, col, uvs, n) { // a-b-c-d soat strelkasiga teskari (old tomondan)
    n = n || V.norm(V.cross(V.sub(b, a), V.sub(d, a))); uvs = uvs || [[0, 0], [1, 0], [1, 1], [0, 1]];
    const i = this.v(a, n, uvs[0], col); this.v(b, n, uvs[1], col); this.v(c, n, uvs[2], col); this.v(d, n, uvs[3], col);
    this.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  tri(a, b, c, col, uvs, n) { n = n || V.norm(V.cross(V.sub(b, a), V.sub(c, a))); uvs = uvs || [[0, 0], [1, 0], [.5, 1]]; const i = this.v(a, n, uvs[0], col); this.v(b, n, uvs[1], col); this.v(c, n, uvs[2], col); this.i.push(i, i + 1, i + 2); }
  // devor: a→b asosda, balandlik h; tekstura metrlarda (ts — 1 tekstura nechta metr)
  wall(a, b, y0, h, col, ts, u0) { ts = ts || 3; u0 = u0 || 0; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y0 + h, b[1]], [a[0], y0 + h, a[1]], col, [[u0 / ts, y0 / ts], [(u0 + L) / ts, y0 / ts], [(u0 + L) / ts, (y0 + h) / ts], [u0 / ts, (y0 + h) / ts]]); }
  box(cx, cy, cz, w, h, d, ang, col, ts, opt) { // markaz pastki yuzada (cy)
    ts = ts || 2; opt = opt || {}; const c = Math.cos(ang || 0), s = Math.sin(ang || 0), hw = w / 2, hd = d / 2;
    const P = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [cx + u * c - v * s, cz + u * s + v * c]);
    for (let k = 0; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4]; this.wall(b, a, cy, h, col, ts); }
    if (!opt.noTop) this.quad([P[3][0], cy + h, P[3][1]], [P[2][0], cy + h, P[2][1]], [P[1][0], cy + h, P[1][1]], [P[0][0], cy + h, P[0][1]], col, [[0, 0], [w / ts, 0], [w / ts, d / ts], [0, d / ts]], [0, 1, 0]);
    if (opt.bottom) this.quad([P[0][0], cy, P[0][1]], [P[1][0], cy, P[1][1]], [P[2][0], cy, P[2][1]], [P[3][0], cy, P[3][1]], col, null, [0, -1, 0]);
  }
  cyl(x, y, z, r0, r1, h, seg, col, dir) { // dir: o'q yo'nalishi (birlik vektor)
    dir = dir || [0, 1, 0]; seg = seg || 6; let a = Math.abs(dir[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; const u = V.norm(V.cross(dir, a)), w = V.cross(dir, u);
    const top = [x + dir[0] * h, y + dir[1] * h, z + dir[2] * h];
    for (let k = 0; k < seg; k++) { const t0 = k / seg * 6.2832, t1 = (k + 1) / seg * 6.2832; const e0 = V.add(V.mul(u, Math.cos(t0)), V.mul(w, Math.sin(t0))), e1 = V.add(V.mul(u, Math.cos(t1)), V.mul(w, Math.sin(t1)));
      const A = [x + e0[0] * r0, y + e0[1] * r0, z + e0[2] * r0], B = [x + e1[0] * r0, y + e1[1] * r0, z + e1[2] * r0], C = V.add(top, V.mul(e1, r1)), D = V.add(top, V.mul(e0, r1));
      const i = this.v(A, e0, [k / seg, 0], col); this.v(B, e1, [(k + 1) / seg, 0], col); this.v(C, e1, [(k + 1) / seg, h / 2], col); this.v(D, e0, [k / seg, h / 2], col); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
    return top;
  }
  cone(x, y, z, r, h, seg, col, jit) { // archa qatlami
    seg = seg || 8; const tip = [x, y + h, z];
    for (let k = 0; k < seg; k++) { const t0 = k / seg * 6.2832, t1 = (k + 1) / seg * 6.2832, j0 = 1 + (jit ? (U3.rnd(x * 7 + k + y) - .5) * .35 : 0), j1 = 1 + (jit ? (U3.rnd(x * 7 + k + 1 + y) - .5) * .35 : 0);
      const A = [x + Math.cos(t0) * r * j0, y - (jit ? .25 : 0), z + Math.sin(t0) * r * j0], B = [x + Math.cos(t1) * r * j1, y - (jit ? .25 : 0), z + Math.sin(t1) * r * j1];
      const nA = V.norm([Math.cos(t0), r / h, Math.sin(t0)]), nB = V.norm([Math.cos(t1), r / h, Math.sin(t1)]), nT = V.norm(V.add(nA, nB));
      const i = this.v(A, nA, [0, 0], col); this.v(B, nB, [1, 0], col); this.v(tip, nT, [.5, 1.2], col); this.i.push(i, i + 1, i + 2);
      const b0 = this.v(A, [0, -1, 0], [0, 0], col); this.v(B, [0, -1, 0], [1, 0], col); this.v([x, y - (jit ? .25 : 0), z], [0, -1, 0], [.5, .5], col); this.i.push(b0, b0 + 2, b0 + 1); }
  }
  blob(x, y, z, r, col, seed) { // bargli klaster (ikosaedr asosida, notekis)
    const t = (1 + Math.sqrt(5)) / 2; const P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p, k) => { const q = V.norm(p), j = 1 + (U3.rnd(seed + k * 3.1) - .5) * .45; return [x + q[0] * r * j, y + q[1] * r * j * .8, z + q[2] * r * j]; });
    const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (const f of F) this.tri(P[f[0]], P[f[1]], P[f[2]], col, [[0, 0], [1, 0], [.5, 1]]);
  }
}
U3.Geo = Geo;

// ---------- protsedural teksturalar (Canvas → WebGL, bir marta yaratiladi va keshlanadi) ----------
function cvs(s) { const c = document.createElement("canvas"); c.width = c.height = s; return [c, c.getContext("2d")]; }
function noise(x, s, n, a, col) { for (let i = 0; i < n; i++) { x.fillStyle = col || `rgba(${Math.random() < .5 ? "0,0,0" : "255,255,255"},${Math.random() * a})`; const w = 1 + Math.random() * 3; x.fillRect(Math.random() * s, Math.random() * s, w, w); } }
const TEX = {
  snow(s) { const [c, x] = cvs(s); x.fillStyle = "#e9eef5"; x.fillRect(0, 0, s, s); noise(x, s, 9000, .07); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(190,205,225,${Math.random() * .25})`; x.beginPath(); x.ellipse(Math.random() * s, Math.random() * s, 6 + Math.random() * 30, 3 + Math.random() * 10, Math.random() * 3, 0, 6.28); x.fill(); } return c; },
  asphalt(s) { const [c, x] = cvs(s), R = Math.random, k = s / 512; x.fillStyle = "#3b3d41"; x.fillRect(0, 0, s, s);
    // hayotiy asfalt: mayda shag'al donalari, yumshoq dog'lar, ingichka yoriqlar
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${R() < .6 ? "20,21,24" : "96,98,102"},${.04 + R() * .05})`; x.beginPath(); x.ellipse(R() * s, R() * s, (30 + R() * 110) * k, (20 + R() * 60) * k, R() * 3, 0, 6.28); x.fill(); }
    for (let i = 0; i < 60000 * k * k; i++) { const v = R(); x.fillStyle = v < .5 ? `rgba(14,15,17,${.25 + R() * .3})` : v < .85 ? `rgba(120,122,126,${.18 + R() * .25})` : `rgba(190,188,182,${.2 + R() * .25})`; const d = (.6 + R() * 1.6) * k; x.fillRect(R() * s, R() * s, d, d); }
    x.lineCap = "round"; for (let i = 0; i < 9; i++) { let px = R() * s, py = R() * s, a = R() * 6.28; x.strokeStyle = `rgba(10,11,13,${.3 + R() * .3})`; x.lineWidth = (.6 + R()) * k; x.beginPath(); x.moveTo(px, py); for (let j = 0; j < 7; j++) { a += (R() - .5) * 1.4; px += Math.cos(a) * 12 * k; py += Math.sin(a) * 12 * k; x.lineTo(px, py); } x.stroke(); }
    return c; },
  paving(s) { const [c, x] = cvs(s); x.fillStyle = "#8d8a84"; x.fillRect(0, 0, s, s); const n = 8, w = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const off = (j % 2) * w / 2, g = 120 + Math.random() * 40 | 0; x.fillStyle = `rgb(${g},${g - 4},${g - 10})`; x.fillRect(i * w + off + 2, j * w + 2, w - 4, w - 4); x.fillRect(i * w + off - s + 2, j * w + 2, w - 4, w - 4); } noise(x, s, 5000, .1); return c; },
  plaster(s) { const [c, x] = cvs(s); x.fillStyle = "#f2efe8"; x.fillRect(0, 0, s, s); noise(x, s, 14000, .05); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,110,95,${Math.random() * .06})`; x.fillRect(0, Math.random() * s, s, 1 + Math.random() * 3); } return c; },
  brick(s) { const [c, x] = cvs(s); x.fillStyle = "#cdbfae"; x.fillRect(0, 0, s, s); const rows = 16, bh = s / rows, bw = s / 4; for (let r = 0; r < rows; r++) for (let k = -1; k < 5; k++) { const off = (r % 2) * bw / 2, R = 150 + Math.random() * 40 | 0, G = 70 + Math.random() * 25 | 0, B = 45 + Math.random() * 15 | 0; x.fillStyle = `rgb(${R},${G},${B})`; x.fillRect(k * bw + off + 2, r * bh + 2, bw - 4, bh - 3); } noise(x, s, 9000, .12); return c; },
  tiles(s) { const [c, x] = cvs(s); x.fillStyle = "#3a2a22"; x.fillRect(0, 0, s, s); const rows = 8, h = s / rows, cols = 6, w = s / cols; for (let r = 0; r < rows; r++) for (let k = -1; k <= cols; k++) { const off = (r % 2) * w / 2, cx = k * w + off + w / 2, y = r * h; const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#ffffff"); g.addColorStop(.75, "#cfcfcf"); g.addColorStop(1, "#7a7a7a"); x.fillStyle = g; x.beginPath(); x.moveTo(cx - w / 2 + 1, y); x.lineTo(cx + w / 2 - 1, y); x.lineTo(cx + w / 2 - 1, y + h * .8); x.quadraticCurveTo(cx, y + h * 1.05, cx - w / 2 + 1, y + h * .8); x.fill(); } noise(x, s, 6000, .1); return c; },
  metal(s) { const [c, x] = cvs(s); for (let i = 0; i < s; i++) { const v = 150 + 60 * Math.sin(i / s * 6.283 * 12) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, s); } noise(x, s, 5000, .08); return c; },
  concrete(s) { const [c, x] = cvs(s); x.fillStyle = "#a9a7a1"; x.fillRect(0, 0, s, s); noise(x, s, 18000, .12); x.strokeStyle = "rgba(60,60,60,.25)"; x.lineWidth = 2; x.strokeRect(0, 0, s, s); return c; },
  wood(s) { const [c, x] = cvs(s); x.fillStyle = "#7a5333"; x.fillRect(0, 0, s, s); for (let i = 0; i < 120; i++) { x.strokeStyle = `rgba(${Math.random() < .5 ? "40,22,10" : "160,115,75"},${Math.random() * .35})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const y = Math.random() * s; x.moveTo(0, y); x.bezierCurveTo(s * .3, y + Math.random() * 8 - 4, s * .6, y + Math.random() * 8 - 4, s, y); x.stroke(); } x.fillStyle = "rgba(30,15,5,.6)"; for (let k = 1; k < 4; k++) x.fillRect(0, k * s / 4 - 1, s, 2); return c; },
  bark(s) { const [c, x] = cvs(s); x.fillStyle = "#4b3a2c"; x.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? "20,12,6" : "120,100,80"},${Math.random() * .4})`; x.fillRect(Math.random() * s, 0, 1 + Math.random() * 3, s); } return c; },
  needles(s) { const [c, x] = cvs(s); x.fillStyle = "#26382b"; x.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { const px = Math.random() * s, py = Math.random() * s, a = Math.random() * 6.28; x.strokeStyle = `rgba(${Math.random() < .3 ? "90,140,90" : "10,40,20"},.6)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * 7, py + Math.sin(a) * 7); x.stroke(); } return c; },
  window(s) { const [c, x] = cvs(s); x.fillStyle = "#e6e1d8"; x.fillRect(0, 0, s, s); const g = x.createLinearGradient(0, s * .15, 0, s * .85); g.addColorStop(0, "#9fc4e8"); g.addColorStop(1, "#2a3e5a"); x.fillStyle = g; x.fillRect(s * .18, s * .16, s * .64, s * .66); x.fillStyle = "#e6e1d8"; x.fillRect(s * .48, s * .16, s * .04, s * .66); x.fillRect(s * .18, s * .44, s * .64, s * .035); x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.moveTo(s * .2, s * .18); x.lineTo(s * .34, s * .18); x.lineTo(s * .2, s * .4); x.fill(); x.fillStyle = "#cfc8bb"; x.fillRect(s * .14, s * .82, s * .72, s * .05); return c; },
  white(s) { const [c, x] = cvs(s); x.fillStyle = "#ffffff"; x.fillRect(0, 0, s, s); return c; },
  glow(s) { const [c, x] = cvs(s); const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, s, s); return c; },
};

// ---------- shaderlar ----------
const VS = `attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;attribute vec4 aC;uniform mat4 uVP;uniform mat4 uL;uniform mat4 uM;uniform vec3 uSun;uniform float uNB;varying vec3 vW;varying vec3 vN;varying vec2 vT;varying vec4 vC;varying vec4 vL;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vT=aT;vC=aC;vec3 n=normalize(vN);if(dot(n,uSun)<0.)n=-n;vL=uL*(w+vec4(n*uNB,0.));gl_Position=uVP*w;}`;
// osmon rangi: ufq (tuman bilan bir xil) → zenit; aks (mashina, oyna) ham shundan olinadi
const SKYF = `float cvn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.)),f.x),f.y);}
vec3 skyc(vec3 d){float h=d.y;vec3 c=mix(uFogC,uZen,pow(clamp(h,0.,1.),.55));
if(h>0.){vec2 p=d.xz/(h+.12)*1.3;float n=cvn(p)*.55+cvn(p*2.3+7.1)*.3+cvn(p*5.1+3.7)*.15;float cl=smoothstep(.42,.72,n)*smoothstep(0.,.18,h);vec3 cc=mix(uFogC*1.08,uFogC*.62+uZen*.12,smoothstep(.55,.9,n));c=mix(c,cc,cl*.9);}
c=mix(c,uGnd*.9,smoothstep(.01,-.12,h));float s=max(dot(d,normalize(uSun)),0.);return c+uSunC*(pow(s,10.)*.10+pow(s,90.)*.25)*smoothstep(-.05,.05,h);}`;
const FS = `precision highp float;varying vec3 vW;varying vec3 vN;varying vec2 vT;varying vec4 vC;varying vec4 vL;
uniform sampler2D uTex;uniform sampler2D uSh;uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uSky;uniform vec3 uGnd;uniform vec3 uFogC;uniform float uFog;uniform vec3 uCam;
uniform vec4 uHide[10];uniform float uCut;uniform vec4 uTint;uniform sampler2D uNrm;uniform float uHasN;uniform int uHideN;uniform float uRough;uniform float uF0;uniform float uSnow;uniform float uSnowK;uniform float uWet;uniform float uWetM;uniform float uGround;uniform float uGrass;float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}uniform float uGlass;uniform float uNight;uniform float uTexel;uniform float uShOn;
uniform vec3 uZen;uniform float uMetal;uniform float uFac;uniform float uBias;uniform float uPix;uniform vec4 uHd;uniform vec2 uHdOn;uniform vec4 uCars[6];uniform int uCarN;
uniform vec3 uLP[8];uniform vec3 uLC[8];uniform int uLN;uniform sampler2D uRef;uniform float uRefOn;uniform float uMir;uniform vec2 uRes;uniform float uTm;
float unp(vec4 v){return dot(v,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shadow(float nl){if(uShOn<.5)return 1.;vec3 c=vL.xyz/vL.w*.5+.5;vec2 e=abs(c.xy-.5);float m=max(e.x,e.y);if(m>.497||c.z>1.)return 1.;float s=0.;float b=uBias*(1.+3.*(1.-nl));
 vec2 t=c.xy/uTexel-.5;vec2 f=fract(t);vec2 o=(floor(t)+.5)*uTexel; // silliq PCF: 3x3 namuna, chetlari kasr vazn bilan
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x<0?1.-f.x:x>0?f.x:1.)*(y<0?1.-f.y:y>0?f.y:1.);s+=c.z-b>unp(texture2D(uSh,o+vec2(float(x),float(y))*uTexel))?0.:w;}return mix(s*.25,1.,smoothstep(.42,.495,m));}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
${SKYF}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// aks rasmidan chiziqli yorug'lik (ACES + gamma teskarisi): farasi yorqin, soyasi qora qoladi
vec3 refl(vec2 p,float b){vec3 y=min(pow(texture2D(uRef,clamp(p,.002,.998),b).rgb,vec3(2.2)),.96);vec3 a=2.51-2.43*y,k=.59*y-.03;return (k+sqrt(k*k+.56*y*a))/(2.*a);}
void main(){if(uMir>.5&&vW.y<.16)discard;for(int i=0;i<10;i++){if(i>=uHideN)break;vec4 h=uHide[i];vec2 d=vW.xz-h.xy;float c=cos(h.z),s=sin(h.z);if(abs(d.x*c-d.y*s)<h.w&&abs(d.x*s+d.y*c)<h.w)discard;}
 vec3 N=normalize(vN);bool leaf=uFac>3.5;if(!leaf&&dot(N,uCam-vW)<0.)N=-N;vec4 tx=texture2D(uTex,vT);float ta=1.;if(uCut>.5){if(tx.a<(leaf?.3:.5))discard;if(leaf){ta=smoothstep(.2,.6,tx.a);tx.rgb/=max(tx.a,.05);}}vec3 al=pow(clamp(tx.rgb,0.,1.)*vC.rgb,vec3(2.2))*(uHasN>.5?mix(.5,1.08,pow(clamp(texture2D(uNrm,vT).b*2.-1.,0.,1.),2.)):1.)*mix(1.,mix(.58,1.,smoothstep(0.,1.8,vW.y)),step(abs(normalize(vN).y),.35));float dist=length(uCam-vW);if(uGround>.5&&uGrass>.5){float gn=mix(hs(floor(vT*70.)),.5,smoothstep(12.,60.,dist));float gm=texture2D(uTex,vT*.09).g+texture2D(uTex,vT*.31).g-1.8;al=mix(vec3(.045,.095,.02),vec3(.095,.17,.04),clamp(gn*.45+gm*2.2+.25,0.,1.));};if(uTint.w>0.){float lu=dot(al,vec3(.3,.59,.11));al=mix(al,uTint.rgb*(.25+lu*6.),uTint.w*(1.-smoothstep(.03,.09,lu)));}else if(uTint.w<0.){float lu=dot(al,vec3(.3,.59,.11));al=mix(al,uTint.rgb*(.15+lu*.95),smoothstep(.3,.6,lu)*min(1.,-uTint.w));}
 float rough=uRough;float sn=uSnow*uSnowK*smoothstep(.55,.95,N.y)*(.75+.25*tx.g);al=mix(al,vec3(.86,.9,.97)*(.92+.08*tx.r),sn);rough=mix(rough,.85,sn);
 al=mix(al,vec3(.05,.045,.035)*(.6+.8*tx.r),uGround*(1.-uSnowK)*(1.-uGrass));float wt=uWet*uWetM*smoothstep(.7,.95,N.y);rough=mix(rough,.07,wt);al=mix(al,vec3(.02,.022,.026)*(.8+.4*tx.r),wt*.9);
 vec3 V=normalize(uCam-vW);vec3 L=normalize(uSun);vec3 H=normalize(L+V);float nl=max(dot(N,L),0.);float sh=shadow(nl);if(leaf)nl=.3+.7*nl;
 vec3 hemi=mix(uGnd,uSky,N.y*.5+.5);float sp=pow(max(dot(N,H),0.),mix(220.,6.,rough))*(1.-rough*.85);float f0=max(uF0,.05*wt);float fr=f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.);
 vec3 dif=al*(1.-uMetal*.8);vec3 col=dif*(uSunC*nl*sh+hemi)+uSunC*sp*fr*sh*nl*1.5*(1.-uMetal);
 if(uMetal>.01){vec3 F=mix(vec3(.05),al,uMetal);float nv=max(dot(N,V),0.);F+=(1.-F)*pow(1.-nv,5.)*(1.-rough);float a2=rough*rough;a2*=a2;float nh=max(dot(N,H),0.),dn=nh*nh*(a2-1.)+1.;
  col+=skyc(reflect(-V,N))*F+uSunC*F*nl*sh*min(a2/(3.14*dn*dn)*.25,6.);
  if(uMetal>.86){vec3 R=reflect(-V,N);float cc=.04+.96*pow(1.-nv,5.);col=col*(1.-cc*.5)+skyc(R)*cc*1.1+uSunC*pow(nh,900.)*sh*nl*7.;
   vec3 q=floor(vW*90.);float fl=fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);col+=uSunC*al*step(.93,fl)*pow(nh,30.)*sh*nl*2.2;}}
 if(uGlass>.5){vec3 R=reflect(-V,N);vec3 env=skyc(R);col=mix(al*.25*(uSunC*.3+uSky),env,clamp(fr+.22,0.,1.))+uSunC*sp*sh*2.;}
 for(int i=0;i<8;i++){if(i>=uLN)break;vec3 d=uLP[i]-vW;float dd=dot(d,d);float att=1./(1.+dd*.045);vec3 Lp=normalize(d);col+=al*uLC[i]*max(dot(N,Lp),0.)*att*3.;col+=uLC[i]*pow(max(dot(N,normalize(Lp+V)),0.),mix(260.,8.,rough))*(1.-rough*.85)*att*(1.5+wt*22.);}
 if(wt>0.){vec3 R=reflect(-V,N);vec3 en=skyc(R);float rk=fr*wt*.9;
  float ro=uRefOn*(1.-uGround)*(1.-smoothstep(.22,.45,vW.y));if(ro>0.){ // ho'l yo'l: ko'lmakda tiniq ko'zgu, nam asfaltda pastga cho'zilgan nur
   vec2 sp2=gl_FragCoord.xy*uRes;float f=vn(vW.xz*9.),k=vn(vW.xz*.33+2.)*.62+vn(vW.xz*1.15+7.)*.38+(f-.5)*.1,kol=smoothstep(.53,.62,k);
   vec2 rp=vec2(vn(vW.xz*7.+uTm*1.7),vn(vW.xz*7.-uTm*1.9+31.))-.5;vec3 tin=refl(sp2+rp*vec2(.004,.010),.2);
   vec3 ch=vec3(0.);float n=0.,st=mix(.012,.034,smoothstep(3.,22.,dist)),j=hs(gl_FragCoord.xy)-.5;for(int i=-3;i<=3;i++){float x=float(i)+j,w=exp(-x*x*.13);ch+=refl(sp2+vec2((f-.5)*.012,x*st),2.4)*w;n+=w;}ch/=n;
   en=mix(en,mix(ch,tin,kol),ro);rk=mix(rk,wt*mix(.17+fr*1.15,.20+fr*1.25,kol),ro);col*=1.-.35*kol*ro;}
  col=mix(col,en,clamp(rk,0.,.92));}
 if(uFac<.5)col+=al*vC.a*uNight*2.4+mix(vec3(1.,.72,.38),vec3(1.,.05,.02),clamp((al.r-max(al.g,al.b))*3.,0.,1.))*vC.a*uNight*.6;
 else if(uFac<2.5){ // zamonaviy fasad: oynalar panjarasi, aks va tunda yongan xonalar
  vec2 q=fract(vT),id=floor(vT);bool cw=uFac<1.5;vec2 lo=cw?vec2(.035,.13):vec2(.2,.26),hi=cw?vec2(.965,.985):vec2(.8,.86);float aa=clamp(dist*uPix/(max(dot(N,V),.15)*2.6),.004,.5);
  vec2 m=smoothstep(lo-aa,lo+aa,q)*(1.-smoothstep(hi-aa,hi+aa,q));float w=mix(m.x*m.y,(hi.x-lo.x)*(hi.y-lo.y),smoothstep(.22,.5,aa));
  float h1=hs(id+floor(vC.a*91.+.5)),h2=hs(id.yx+17.3);vec3 R=reflect(-V,normalize(N+vec3(h1-.5,(h2-.5)*.6,h2-.5)*.035));float nv=max(dot(N,V),0.),k=.32+.68*pow(1.-nv,4.);
  vec3 g=mix(vec3(.012,.03,.042),al*.18,.4)*(uSky+uSunC*.12)+skyc(R)*k*(cw?.95:.6)*mix(vec3(1.),vec3(.75,.93,1.),.6)+uSunC*pow(max(dot(R,L),0.),300.)*sh;
  g+=step(cw?.66:.6,h1)*uNight*mix(vec3(1.,.6,.27),vec3(.62,.78,1.),step(.78,h2))*(.12+.5*fract(h1*57.))*(.55+.6*q.y);col=mix(col,g,w);}
 else if(uFac<3.5)col=mix(col,al*1.15,.25+uNight*.75); // ekran / bilbord
 // mashina faralari va stop-chiroqlari: yerga tushgan aniq nur
 if(uHdOn.x+uHdOn.y>0.){vec2 d=vW.xz-uHd.xy;float f=dot(d,uHd.zw),s=d.x*uHd.w-d.y*uHd.z,g=f-2.15;
  if(uHdOn.x>0.&&g>0.&&g<62.){float w=.5+g*.2;float b=exp(-(s-.62)*(s-.62)/(w*w))+exp(-(s+.62)*(s+.62)/(w*w));float at=smoothstep(0.,3.5,g)/(1.+g*g*.004)*(1.-smoothstep(36.,62.,g))*(1.-smoothstep(.7+g*.03,1.6+g*.07,vW.y));col+=al*vec3(1.,.93,.8)*b*at*uHdOn.x*mix(1.,.6,step(.5,N.y));}
  float t=-f-2.1;if(uHdOn.y>0.&&t>0.&&t<10.)col+=(al*.9+.012)*vec3(1.,.045,.02)*exp(-s*s*.3)*exp(-t*.42)*smoothstep(0.,.5,t)*uHdOn.y*(1.-smoothstep(.5,1.5,vW.y));}
 // g'ildirak ostidagi yumshoq soya
 if(vW.y<.12)for(int i=0;i<6;i++){if(i>=uCarN)break;vec2 d=vW.xz-uCars[i].xy;float f=abs(dot(d,uCars[i].zw)),s=abs(d.x*uCars[i].w-d.y*uCars[i].z);col*=1.-.72*(1.-smoothstep(1.7,2.7,f))*(1.-smoothstep(.55,1.25,s));}
 float f=1.-exp(-dist*uFog);col=mix(col,uFogC,clamp(f,0.,1.));
 gl_FragColor=vec4(pow(aces(col*.95),vec3(1./2.2)),ta);}`;
// osmon: gradient, quyosh, bulut, yulduzlar va uzoqdagi shahar silueti
const KVS = `attribute vec2 aP;uniform mat4 uI;uniform vec3 uCam;varying vec3 vD;void main(){vec4 p=uI*vec4(aP,1.,1.);vD=p.xyz/p.w-uCam;gl_Position=vec4(aP,1.,1.);}`;
const KFS = `precision highp float;varying vec3 vD;uniform vec3 uFogC;uniform vec3 uZen;uniform vec3 uGnd;uniform vec3 uSun;uniform vec3 uSunC;uniform float uNight;uniform float uCity;uniform float uT;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.)),f.x),f.y);}
${SKYF}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 d=normalize(vD);vec3 c=d.y>0.?skyc(d):uFogC;float s=max(dot(d,normalize(uSun)),0.);c+=uSunC*smoothstep(.9994,.9998,s)*2.;
 if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.6+uT*.004;float n=ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2;c=mix(c,uFogC*.55+uSunC*.32+uZen*.2,smoothstep(.52,.86,n)*smoothstep(.02,.25,d.y)*.7*(1.-.6*step(.9,uNight)));
  if(uNight>.9){vec2 g=floor(vec2(atan(d.z,d.x)*160.,d.y*170.));c+=vec3(.7,.8,1.)*step(.9965,hs(g))*smoothstep(.1,.4,d.y)*.5;}}
 if(uCity>.5&&d.y>0.&&d.y<.16){float a=atan(d.z,d.x)*57.3;for(int k=0;k<2;k++){float w=k==0?1.7:2.6;float i=floor(a/w+float(k)*9.);float q=fract(a/w+float(k)*9.);float r=hs(vec2(i,float(k)*7.+3.));float h=(r*r*.085+.012)*(k==0?1.:.7);
   if(d.y<h&&q>.06&&q<.55+r*.4){vec3 b=mix(uFogC,uGnd*.8+uZen*.3,k==0?.22:.36);vec2 z=vec2(floor(q*14.),floor(d.y*420.));b+=vec3(1.,.72,.4)*step(.72,hs(z+i*13.))*uNight*.3;c=b;}}}
 gl_FragColor=vec4(pow(aces(c*.95),vec3(1./2.2)),1.);}`;
const SVS = `attribute vec3 aP;attribute vec2 aT;uniform mat4 uL;uniform mat4 uM;varying float vD;varying vec2 vT;void main(){vT=aT;vec4 p=uL*(uM*vec4(aP,1.));vD=p.z/p.w*.5+.5;gl_Position=p;}`;
const SFS = `precision highp float;varying float vD;varying vec2 vT;uniform sampler2D uTex;uniform float uCut;vec4 pk(float d){vec4 e=fract(vec4(1.,255.,65025.,16581375.)*d);e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}void main(){if(uCut>.5&&texture2D(uTex,vT).a<.4)discard;gl_FragColor=pk(vD);}`;
const GVS = `attribute vec3 aP;attribute vec4 aC;uniform mat4 uVP;uniform float uF;varying vec4 vC;void main(){gl_Position=uVP*vec4(aP,1.);gl_PointSize=clamp(aC.a*uF/gl_Position.w,1.,256.);vC=aC;}`;
const GFS = `precision mediump float;uniform sampler2D uTex;uniform float uA;varying vec4 vC;void main(){float g=texture2D(uTex,gl_PointCoord).a;gl_FragColor=vec4(vC.rgb*g*uA,g*uA);}`;
const PVS = `attribute vec3 aP;attribute vec2 aT;attribute vec4 aC;uniform mat4 uVP;varying vec2 vT;varying vec4 vC;void main(){vT=aT;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
const PFS = `precision mediump float;uniform sampler2D uTex;uniform float uA;varying vec2 vT;varying vec4 vC;void main(){float g=texture2D(uTex,vT).a;gl_FragColor=vec4(vC.rgb*g*uA*vC.a,0.);}`;
const NVS = `attribute vec3 aP;uniform mat4 uVP;uniform float uT;uniform vec3 uC;uniform float uF;uniform float uRain;varying float vA;void main(){float R=70.;vec3 p=aP;p.x=uC.x+mod(aP.x-uC.x+R,2.*R)-R;p.z=uC.z+mod(aP.z-uC.z+R,2.*R)-R;p.y=mod(aP.y-uT*mix(1.6,24.,uRain),45.);p.x+=sin(uT*.7+aP.z)*.6*(1.-uRain);
 gl_Position=uVP*vec4(p,1.);gl_PointSize=clamp(mix(.09,.5,uRain)*uF/gl_Position.w,1.,mix(6.,18.,uRain));vA=clamp(1.-gl_Position.w/160.,0.,1.);}`;
const NFS = `precision highp float;uniform float uRain;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float a=uRain>.5?(1.-smoothstep(.02,.07,abs(d.x)))*vA*.45:smoothstep(.5,.15,length(d))*vA*.9;gl_FragColor=vec4(a,a,a,a);}`;

// ---------- kino effektlari (post-processing): bloom, FXAA, rang gradatsiyasi, vinyetka ----------
const QVS = `attribute vec2 aP;varying vec2 vU;void main(){vU=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const BFS = `precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform vec2 uPx;uniform float uTh;
void main(){vec3 c=(texture2D(uT,vU+uPx*vec2(-1.,-1.)).rgb+texture2D(uT,vU+uPx*vec2(1.,-1.)).rgb+texture2D(uT,vU+uPx*vec2(-1.,1.)).rgb+texture2D(uT,vU+uPx*vec2(1.,1.)).rgb)*.25;
 float l=max(c.r,max(c.g,c.b));float k=smoothstep(uTh,1.,l);gl_FragColor=vec4(c*k,1.);}`;
const GFS2 = `precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform vec2 uD;
void main(){vec3 c=texture2D(uT,vU).rgb*.2270;c+=(texture2D(uT,vU+uD*1.3846).rgb+texture2D(uT,vU-uD*1.3846).rgb)*.3162;c+=(texture2D(uT,vU+uD*3.2308).rgb+texture2D(uT,vU-uD*3.2308).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
const CFS = `precision mediump float;varying vec2 vU;uniform sampler2D uT;uniform sampler2D uB;uniform vec2 uPx;uniform float uBl;uniform vec3 uSh;uniform vec3 uHi;uniform float uSat;uniform float uCon;uniform float uVig;uniform float uTime;
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=texture2D(uT,vU).rgb;
 // FXAA-lite: qirralarni yumshatish
 float lN=lu(texture2D(uT,vU+vec2(0.,uPx.y)).rgb),lS=lu(texture2D(uT,vU-vec2(0.,uPx.y)).rgb),lE=lu(texture2D(uT,vU+vec2(uPx.x,0.)).rgb),lW=lu(texture2D(uT,vU-vec2(uPx.x,0.)).rgb),lM=lu(m);
 float mn=min(lM,min(min(lN,lS),min(lE,lW))),mx=max(lM,max(max(lN,lS),max(lE,lW)));
 if(mx-mn>max(.06,mx*.18)){vec2 d=vec2(-((lN+lS)-(lE+lW)),(lE+lW)-(lN+lS));d=normalize(d+1e-5)*uPx*.9;m=(texture2D(uT,vU+d).rgb+texture2D(uT,vU-d).rgb+m*2.)*.25;}
 vec3 c=m+texture2D(uB,vU).rgb*uBl;
 c=c-max(c-.82,0.)*.5;float l=lu(c);c=mix(vec3(l),c,uSat);c=c+uSh*(1.-l)*(1.-l)+uHi*l*l;c=(c-.5)*uCon+.5;
 vec2 q=vU-.5;c*=1.-dot(q,q)*uVig;
 c+=(fract(sin(dot(vU*1000.+uTime,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

// ---------- 🌫 havodagi nur va 💨 tezlik xiraligi (faqat WebGL2: chuqurlik teksturasi kerak) ----------
const NA = 14;
const WPF = `vec3 wp(vec2 q,float z){vec4 p=uI*vec4(q*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.)),f.x),f.y);}`;
// har chiroq uchun nur yo'lidagi yorug'lik formulasi; o'z faramiz — konus bo'ylab 12 qadam
const AFS = `precision highp float;varying vec2 vU;uniform sampler2D tD;uniform mat4 uI;uniform vec3 uCam;uniform vec3 uLP[${NA}];uniform vec3 uLC[${NA}];uniform int uLN;uniform vec4 uHd;uniform float uHdOn;uniform float uK;uniform float uT;
${WPF}
void main(){vec3 v=wp(vU,texture2D(tD,vU).r)-uCam;float D=min(length(v),160.);vec3 r=normalize(v),s=vec3(0.);
 for(int i=0;i<${NA};i++){if(i>=uLN)break;vec3 q=uLP[i]-uCam;float b=dot(q,r),h=sqrt(max(dot(q,q)-b*b,0.)+.10);s+=uLC[i]*(atan((D-b)/h)+atan(b/h))/h*exp(-h*.22);}
 if(uHdOn>0.){float L=min(D,48.),j=hs(gl_FragCoord.xy),a=0.;for(int i=0;i<12;i++){vec3 p=uCam+r*L*(float(i)+j)/12.;vec2 d=p.xz-uHd.xy;float f=dot(d,uHd.zw)-2.15,x=d.x*uHd.w-d.y*uHd.z;if(f<0.)continue;float w=.22+f*.13;
   a+=(exp(-(x-.62)*(x-.62)/(w*w))+exp(-(x+.62)*(x+.62)/(w*w)))*exp(-(p.y-.62)*(p.y-.62)/(w*w*.35))/(1.+f*f*.02)*(1.-smoothstep(26.,40.,f));}s+=vec3(1.,.93,.8)*min(a*L/12.*.045,.5)*uHdOn;}
 s*=uK*(.6+.8*(ns(vec2(vU.x*4.+uT*.03,vU.y*5.-uT*.05))*.65+ns(vU*11.+uT*.07)*.35));gl_FragColor=vec4(1.-exp(-s),1.);}`;
const MFS = `precision highp float;varying vec2 vU;uniform sampler2D uT;uniform sampler2D tD;uniform sampler2D tA;uniform mat4 uI;uniform mat4 uPV;uniform vec2 uPx;uniform float uMB;uniform float uAir;uniform vec4 uBx;uniform vec4 uBs;uniform float uTime;
${WPF}
float ich(vec3 p){vec2 d=p.xz-uBx.xz;float s=sin(uBx.w),c=cos(uBx.w);return step(abs(d.x*c-d.y*s),uBs.x)*step(abs(d.x*s+d.y*c),uBs.z)*step(p.y,uBx.y+uBs.y);}
void main(){vec3 c=texture2D(uT,vU).rgb;
 if(uMB>0.){vec3 w=wp(vU,texture2D(tD,vU).r);vec4 e=uPV*vec4(w,1.);if(e.w>0.&&ich(w)<.5){vec2 d=(vU-(e.xy/e.w*.5+.5))*uMB;float l=length(d/uPx);d*=min(1.,.045/max(length(d),1e-5));
  if(l>.8){float n=1.,j=hs(gl_FragCoord.xy+fract(uTime)*61.);for(int i=0;i<12;i++){vec2 k=vU+d*((float(i)+j)/12.-.5);if(ich(wp(k,texture2D(tD,k).r))>.5)continue;c+=texture2D(uT,k).rgb;n+=1.;}c/=n;}}}
 if(uAir>.5){vec3 a=texture2D(tA,vU).rgb;c=1.-(1.-c)*(1.-a);c+=(hs(gl_FragCoord.xy+7.)-.5)/255.;}
 gl_FragColor=vec4(c,1.);}`;

// ---------- dvigatel ----------
U3.create = function (canvas) {
  const CO = { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false };
  // WebGL2 bo'lsa: kino effektlari bilan birga ham haqiqiy MSAA va 24 bitli chuqurlik (chiziq artefaktlarisiz)
  const g2 = canvas.getContext("webgl2", CO), gl = g2 || canvas.getContext("webgl", CO) || canvas.getContext("experimental-webgl");
  if (!gl) return null; const DEPTH = g2 ? gl.DEPTH_COMPONENT24 : gl.DEPTH_COMPONENT16, MSN = g2 ? Math.min(4, gl.getParameter(gl.MAX_SAMPLES)) : 0;
  const uint = g2 ? true : gl.getExtension("OES_element_index_uint");
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
  function sh(t, src) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(v, f) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, a = {};
    const nu = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < nu; i++) { const inf = gl.getActiveUniform(p, i); const nm = inf.name.replace(/\[0\]$/, ""); u[nm] = gl.getUniformLocation(p, inf.name); }
    const na = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < na; i++) { const inf = gl.getActiveAttrib(p, i); a[inf.name] = gl.getAttribLocation(p, inf.name); } return { p, u, a }; }
  const P = { bright: prog(QVS, BFS), blur: prog(QVS, GFS2), comp: prog(QVS, CFS), main: prog(VS, FS), sky: prog(KVS, KFS), shad: prog(SVS, SFS), glow: prog(GVS, GFS), pool: prog(PVS, PFS), snow: prog(NVS, NFS) };
  if (g2) try { P.air = prog(QVS, AFS); P.mb = prog(QVS, MFS); } catch (e) { P.air = P.mb = null; console.warn("fx", e); }
  const texCache = {};
  function tex(name) { if (texCache[name]) return texCache[name]; const c = TEX[name](name === "glow" ? 128 : 512); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = name === "glow" ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); texCache[name] = t; return t; }
  // materiallar: tekstura + g'adir-budurlik + aks + qor qoplami
  const MAT = {
    snow: { t: "snow", r: .9, f0: .02, snow: 0, wet: .45, ground: 1 }, asphalt: { t: "asphalt", r: .85, f0: .03, snow: 0, wet: 1 }, paving: { t: "paving", r: .8, f0: .03, snow: .35, wet: .9 },
    plaster: { t: "plaster", r: .85, f0: .03, snow: 1 }, brick: { t: "brick", r: .9, f0: .03, snow: 1 }, tiles: { t: "tiles", r: .55, f0: .05, snow: .45, wet: .4 },
    metal: { t: "metal", r: .4, f0: .3, snow: .5 }, concrete: { t: "concrete", r: .9, f0: .03, snow: 1, wet: .5 }, wood: { t: "wood", r: .7, f0: .03, snow: .8 },
    bark: { t: "bark", r: .95, f0: .02, snow: .6 }, needles: { t: "needles", r: .9, f0: .02, snow: 1 }, window: { t: "window", r: .3, f0: .04, snow: 0 },
    glass: { t: "white", r: .05, f0: .08, snow: 0, glass: 1 }, carpaint: { t: "white", r: .2, f0: .05, snow: 0, metal: .9 }, glassled: { t: "white", r: .3, f0: .04, snow: 0 }, tint: { t: "white", r: .08, f0: .06, snow: 0 }, curtain: { t: "white", r: .5, f0: .04, snow: 0, fac: 1 }, panel: { t: "concrete", r: .85, f0: .03, snow: 0, fac: 2 }, tire: { t: "white", r: .95, f0: .02, snow: .15 }, paint: { t: "white", r: .5, f0: .04, snow: .9 }, iron: { t: "white", r: .35, f0: .25, snow: .9 },
  };
  const E = { gl, ok: true, groups: {}, W: 0, H: 0, dpr: 1, night: 0, snowOn: 1, lights: [], glows: [], pools: null, t0: performance.now() };
  E.cam = { tx: 0, ty: 0, tz: 0, dist: 120, yaw: .7, pitch: .62, fov: 50 * Math.PI / 180 };
  // guruh: material bo'yicha birlashtirilgan buferlar (kam chizish chaqiruvi)
  function upload(g) { const n = g.vc, P = g.p, N = g.n, T = g.t, C = g.c; const inter = new Float32Array(n * 12);
    for (let k = 0, o = 0; k < n; k++, o += 12) { inter[o] = P[k * 3]; inter[o + 1] = P[k * 3 + 1]; inter[o + 2] = P[k * 3 + 2]; inter[o + 3] = N[k * 3]; inter[o + 4] = N[k * 3 + 1]; inter[o + 5] = N[k * 3 + 2]; inter[o + 6] = T[k * 2]; inter[o + 7] = T[k * 2 + 1]; inter[o + 8] = C[k * 4]; inter[o + 9] = C[k * 4 + 1]; inter[o + 10] = C[k * 4 + 2]; inter[o + 11] = C[k * 4 + 3]; }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, inter, gl.STATIC_DRAW);
    const big = n > 65535; if (big && !uint) return null; const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(g.i) : new Uint16Array(g.i), gl.STATIC_DRAW);
    return { vb, ib, cnt: g.i.length, type: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT }; }
  const ID4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); E.xf = {}; E.inst = {}; E.tint = {}; E.hideV = new Float32Array(40); E.hideN = 0; E.hideLayer = null; E.head = null; E.carS = []; E.dynP = []; E.hidden = {}; E.dynG = []; E.tod = 0; E.weather = "snow";
  // tashqi modeldan rasmli material: rasm 2 ning darajasiga keltiriladi (WebGL1 mipmap uchun)
  E.addMat = function (name, img, o) { if (MAT[name]) return; const S = Math.min(1024, Math.max(64, 1 << Math.round(Math.log2(Math.max(img.width, img.height) || 256))));
    TEX[name] = () => { const [c, g] = cvs(S); g.drawImage(img, 0, 0, S, S); return c; }; const n = o && o.nrm; if (n) { delete o.nrm; TEX[name + "_n"] = () => { const [c, g] = cvs(S); g.drawImage(n, 0, 0, S, S); return c; }; } MAT[name] = Object.assign({ t: name, r: .7, f0: .04, snow: .1 }, n ? { n: name + "_n" } : {}, o || {}); };
  E.setLayer = function (layer, geos) { // geos: {material: Geo}
    const old = E.groups[layer]; if (old) for (const m in old) for (const b of old[m]) { gl.deleteBuffer(b.vb); gl.deleteBuffer(b.ib); }
    const L = {}; for (const m in geos) { const g = geos[m]; if (!g || !g.vc) continue; const b = upload(g); if (b) (L[m] = L[m] || []).push(b); } E.groups[layer] = L; E.dirty = true; };
  // tungi yorug'lik: nuqtalar (glow) va yerdagi nur dog'lari (pool)
  E.setGlows = function (list) { // [{p:[x,y,z], c:[r,g,b], s:metr, pool: radius}]
    E.glows = list; if (E.gb) gl.deleteBuffer(E.gb); if (E.pb) gl.deleteBuffer(E.pb);
    const a = new Float32Array(list.length * 7); list.forEach((g, i) => a.set([g.p[0], g.p[1], g.p[2], g.c[0], g.c[1], g.c[2], g.s], i * 7)); E.gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a.length ? E.gb : E.gb); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
    const pl = list.filter((g) => g.pool); const q = new Float32Array(pl.length * 6 * 9); let o = 0;
    for (const g of pl) { const r = g.pool, x = g.p[0], z = g.p[2], y = .23; const C = [[x - r, z - r, 0, 0], [x + r, z - r, 1, 0], [x + r, z + r, 1, 1], [x - r, z - r, 0, 0], [x + r, z + r, 1, 1], [x - r, z + r, 0, 1]]; for (const c of C) { q.set([c[0], y, c[1], c[2], c[3], g.c[0], g.c[1], g.c[2], 1], o); o += 9; } }
    E.pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, E.pb); gl.bufferData(gl.ARRAY_BUFFER, q, gl.STATIC_DRAW); E.pn = pl.length * 6; E.dirty = true; };
  // qor zarrachalari
  { const n = 2400, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([Math.random() * 140 - 70, Math.random() * 45, Math.random() * 140 - 70], i * 3); E.nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, E.nb); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); E.nn = n; }
  // soya xaritasi (RGBA'ga joylangan chuqurlik — barcha qurilmalarda ishlaydi)
  const SHS = 2048; const shT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHS, SHS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shT, 0);
  const shD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, shD); gl.renderbufferStorage(gl.RENDERBUFFER, DEPTH, SHS, SHS); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, shD);
  const shOK = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const QB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  function rt(w, h, depth) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); let d = null, dt = null;
    if (depth === "tex") { d = null; dt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dt, 0); }
    else if (depth) { d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, DEPTH, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, d, dt, w, h, ok }; }
  function freeRT(r) { if (!r) return; gl.deleteTexture(r.t); if (r.dt) gl.deleteTexture(r.dt); gl.deleteFramebuffer(r.f); if (r.d) gl.deleteRenderbuffer(r.d); }
  let PT = null;
  function postTargets() { const w = canvas.width, h = canvas.height; const fx = !!(P.mb && E.fx && (E.fx.havo || E.fx.mb)); if (PT && PT.w === w && PT.h === h && PT.fx === fx) return PT; if (PT) { freeMS(PT.s); for (const k of ["m", "a", "b", "n", "air"]) freeRT(PT[k]); }
    const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2); PT = { w, h, fx, m: rt(w, h, fx ? "tex" : !MSN), a: rt(bw, bh), b: rt(bw, bh), s: MSN ? msrt(w, h) : null }; if (fx) { PT.n = rt(w, h); PT.air = rt(w >> 1, h >> 1); if (!PT.m.ok || !PT.n.ok || !PT.air.ok) { P.mb = null; freeRT(PT.n); freeRT(PT.air); PT.n = PT.air = null; freeRT(PT.m); PT.m = rt(w, h, !MSN); PT.fx = false; } }
    if (PT.s && !PT.s.ok) { freeMS(PT.s); PT.s = null; freeRT(PT.m); PT.m = rt(w, h, PT.fx ? "tex" : true); } PT.ok = PT.m.ok && PT.a.ok && PT.b.ok; return PT; }
  function msrt(w, h) { const f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MSN, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, MSN, DEPTH, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { f, c, d, ok }; }
  function freeMS(q) { if (!q) return; gl.deleteFramebuffer(q.f); gl.deleteRenderbuffer(q.c); gl.deleteRenderbuffer(q.d); }
  function quad(pr) { gl.bindBuffer(gl.ARRAY_BUFFER, QB); gl.enableVertexAttribArray(pr.a.aP); gl.vertexAttribPointer(pr.a.aP, 2, gl.FLOAT, false, 8, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(pr.a.aP); }
  function post(T) { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); const t = E.tod || 0, rn = E.weather === "rain";
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.a.f); gl.viewport(0, 0, T.a.w, T.a.h); let p = P.bright; gl.useProgram(p.p); gl.bindTexture(gl.TEXTURE_2D, T.src || T.m.t); gl.uniform1i(p.u.uT, 0); gl.uniform2f(p.u.uPx, 1 / T.w, 1 / T.h); gl.uniform1f(p.u.uTh, t === 2 ? .8 : t ? .83 : .9); quad(p);
    p = P.blur; gl.useProgram(p.p); gl.uniform1i(p.u.uT, 0);
    for (let i = 0; i < 2; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, T.b.f); gl.bindTexture(gl.TEXTURE_2D, T.a.t); gl.uniform2f(p.u.uD, (1 + i) / T.a.w, 0); quad(p);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.a.f); gl.bindTexture(gl.TEXTURE_2D, T.b.t); gl.uniform2f(p.u.uD, 0, (1 + i) / T.a.h); quad(p); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); p = P.comp; gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.a.t); gl.uniform1i(p.u.uB, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.src || T.m.t); gl.uniform1i(p.u.uT, 0);
    // rang gradatsiyasi: kunduz — tiniq; kechqurun — iliq/zangori (kino uslubi); tun — sovuq ko'k
    const G = t === 0 ? { bl: .3, sh: [-.01, 0, .015], hi: [.03, .02, -.01], sat: 1.12, con: 1.06 } : t === 1 ? { bl: .75, sh: [-.02, .01, .05], hi: [.08, .03, -.04], sat: 1.15, con: 1.1 } : { bl: .9, sh: [-.01, .01, .06], hi: [.06, .03, -.02], sat: 1.05, con: 1.08 };
    G.sat = Math.max(G.sat, 1.12); G.con = Math.max(G.con, 1.14); G.sh = [-.035, .006, .045]; G.hi = [.055, .025, -.03]; G.bl *= .85; if (rn) { G.sat *= .95; G.sh = [-.04, .01, .05]; G.hi = [.035, .018, -.02]; } // 🎬 kino rang: moviy-yashil soyalar, iliq yorug'lik, kuchliroq kontrast
    gl.uniform2f(p.u.uPx, 1 / T.w, 1 / T.h); gl.uniform1f(p.u.uBl, G.bl); gl.uniform3fv(p.u.uSh, G.sh); gl.uniform3fv(p.u.uHi, G.hi); gl.uniform1f(p.u.uSat, G.sat); gl.uniform1f(p.u.uCon, G.con); gl.uniform1f(p.u.uVig, t ? 1.2 : .95); gl.uniform1f(p.u.uTime, (performance.now() % 10000) / 10);
    quad(p); gl.enable(gl.DEPTH_TEST); }
  // 🌫 havodagi nur + 💨 tezlik xiraligi: T.m dan T.n ga
  E.fx = E.fx || { aks: false, havo: false, mb: false };
  function fxPass(T, env, near) { T.src = null; const X2 = E.fx, t = E.tod || 0, rn = E.weather === "rain", K = X2.havo ? (t === 2 ? 1 : t === 1 ? .8 : 0) * (rn ? 1.5 : 1) || (rn && E.head && E.head.on ? .5 : 0) : 0;
    const pv = E.pvp, pe = E.peye; E.pvp = E.vp; E.peye = E.eye; const st = pe ? Math.hypot(pe[0] - E.eye[0], pe[1] - E.eye[1], pe[2] - E.eye[2]) : 0, dt = E.simDt || 0;
    const mb = X2.mb && pv && dt > 0 && st > .015 && st < 8 ? Math.min(1.2, .018 / dt) : 0; E.simDt = 0; if (!K && !mb) return; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); let p;
    if (K) { const L = near.map((l) => ({ p: l.p, c: l.c, k: .17 })); for (const g of E.dynG) if (g.air) L.push({ p: g.p, c: g.c, k: g.air }); L.sort((a, b) => V.dot(V.sub(a.p, E.eye), V.sub(a.p, E.eye)) - V.dot(V.sub(b.p, E.eye), V.sub(b.p, E.eye))); const n = Math.min(NA, L.length), a = new Float32Array(NA * 3), c = new Float32Array(NA * 3); for (let i = 0; i < n; i++) { a.set(L[i].p, i * 3); c.set(V.mul(L[i].c, L[i].k), i * 3); }
      p = P.air; gl.bindFramebuffer(gl.FRAMEBUFFER, T.air.f); gl.viewport(0, 0, T.air.w, T.air.h); gl.useProgram(p.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.m.dt); gl.uniform1i(p.u.tD, 0); gl.uniformMatrix4fv(p.u.uI, false, E.ivp); gl.uniform3fv(p.u.uCam, E.eye); gl.uniform3fv(p.u.uLP, a); gl.uniform3fv(p.u.uLC, c); gl.uniform1i(p.u.uLN, n);
      const hd = E.head; gl.uniform4fv(p.u.uHd, hd ? [hd.x, hd.z, Math.sin(hd.a), Math.cos(hd.a)] : [0, 0, 0, 1]); gl.uniform1f(p.u.uHdOn, hd && hd.on ? hd.on / 4.6 : 0); gl.uniform1f(p.u.uK, K); gl.uniform1f(p.u.uT, (performance.now() - E.t0) / 1000); quad(p); }
    p = P.mb; gl.bindFramebuffer(gl.FRAMEBUFFER, T.n.f); gl.viewport(0, 0, T.w, T.h); gl.useProgram(p.p); const B = E.mbo || { x: 0, y: -99, z: 0, a: 0, w: 0, h: 0, l: 0 };
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.m.dt); gl.uniform1i(p.u.tD, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.air.t); gl.uniform1i(p.u.tA, 2); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.m.t); gl.uniform1i(p.u.uT, 0);
    gl.uniformMatrix4fv(p.u.uI, false, E.ivp); gl.uniformMatrix4fv(p.u.uPV, false, pv || E.vp); gl.uniform2f(p.u.uPx, 1 / T.w, 1 / T.h); gl.uniform1f(p.u.uMB, mb); gl.uniform1f(p.u.uAir, K ? 1 : 0); gl.uniform4f(p.u.uBx, B.x, B.y, B.z, B.a); gl.uniform4f(p.u.uBs, B.w, B.h, B.l, 0); gl.uniform1f(p.u.uTime, (performance.now() % 10000) / 1000); quad(p); T.src = T.n.t; E.fxLast = { K, mb }; }
  // 💧 yo'l aksi rasmi (yarim o'lcham, mip bilan)
  let RF = null; function reflRT() { const k = Math.min(.5, 720 / Math.max(canvas.width, canvas.height)), w = Math.max(2, Math.round(canvas.width * k)), h = Math.max(2, Math.round(canvas.height * k)); if (RF && RF.w === w && RF.h === h) return RF; freeRT(RF); RF = rt(w, h, true); gl.bindTexture(gl.TEXTURE_2D, RF.t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); return RF; }
  E.resize = function () { E.dpr = Math.min(E.maxDpr || 1.5, window.devicePixelRatio || 1); E.W = canvas.clientWidth; E.H = canvas.clientHeight; canvas.width = Math.round(E.W * E.dpr); canvas.height = Math.round(E.H * E.dpr); E.dirty = true; };
  E.env = function () { const t = E.tod || 0, rn = E.weather === "rain"; let e;
    if (t === 1) e = { sun: V.norm([.9, .2, .3]), sunC: [2.1, 1.02, .5], sky: [.33, .3, .44], gnd: [.13, .11, .11], fog: [.74, .43, .34], zen: [.1, .13, .34], fogD: .0018, clear: [.52, .42, .5] };
    else e = E._env(t === 2);
    // ochiq havo: balandroq iliq quyosh + yumshoq osmon (hemisphere) yorug'ligi
    if (!t && E.weather !== "snow") e = { ...e, sun: V.norm([.42, .86, .4]), sunC: [2.5, 2.26, 1.9], sky: [.74, .84, 1.0], gnd: [.42, .39, .33], fog: [.66, .78, .92], zen: [.12, .3, .68], fogD: .00085 };
    if (rn) { e = { ...e, sunC: e.sunC.map((v) => v * .45), sky: t ? e.sky : [.38, .41, .46], fog: t === 2 ? [.06, .07, .09] : t ? [.36, .33, .37] : [.55, .62, .67], fogD: Math.max(e.fogD, t ? .0036 : .0015) }; e.clear = e.fog; e.zen = e.fog.map((v) => v * .75); }
    return e; };
  E._env = function (n) { // kun: qishki past quyosh; tun: oy nuri
    return n ? { sun: V.norm([-.35, .55, -.45]), sunC: [.16, .2, .32], sky: [.06, .08, .16], gnd: [.03, .035, .05], fog: [.045, .05, .1], zen: [.006, .01, .03], fogD: .0022, clear: [.035, .05, .1] }
      : { sun: V.norm([.55, .42, .6]), sunC: [1.75, 1.55, 1.35], sky: [.36, .45, .62], gnd: [.2, .21, .24], fog: [.78, .84, .92], zen: [.36, .5, .78], fogD: .0016, clear: [.7, .8, .93] }; };
  E.matrices = function () { const c = E.cam; const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch); const eye = [c.tx + c.dist * cp * Math.sin(c.yaw), c.ty + c.dist * sp, c.tz + c.dist * cp * Math.cos(c.yaw)];
    const view = lookAt(eye, [c.tx, c.ty, c.tz], [0, 1, 0]); const proj = persp(c.fov, E.W / Math.max(1, E.H), Math.max(.3, c.dist * .01, c.near || 0), 5000); E.eye = eye; E.vp = mmul(proj, view); E.ivp = minv(E.vp); return E.vp; };
  E.project = function (p) { if (!E.vp) E.matrices(); const q = xf(E.vp, p); if (q[3] <= 0) return null; return [(q[0] * .5 + .5) * E.W, (1 - (q[1] * .5 + .5)) * E.H, q[3]]; };
  E.ray = function (sx, sy) { if (!E.ivp) E.matrices(); const x = sx / E.W * 2 - 1, y = 1 - sy / E.H * 2; const a = xf(E.ivp, [x, y, -1]), b = xf(E.ivp, [x, y, 1]); return { o: [a[0], a[1], a[2]], d: V.norm(V.sub([b[0], b[1], b[2]], [a[0], a[1], a[2]])) }; };
  E.groundAt = function (sx, sy, y) { const r = E.ray(sx, sy); y = y || 0; if (Math.abs(r.d[1]) < 1e-4) return null; const t = (y - r.o[1]) / r.d[1]; if (t < 0) return null; return [r.o[0] + r.d[0] * t, y, r.o[2] + r.d[2] * t]; };
  function bindMain(pr) { const a = pr.a, st = 48; gl.enableVertexAttribArray(a.aP); gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, st, 0);
    if (a.aN >= 0) { gl.enableVertexAttribArray(a.aN); gl.vertexAttribPointer(a.aN, 3, gl.FLOAT, false, st, 12); } if (a.aT >= 0) { gl.enableVertexAttribArray(a.aT); gl.vertexAttribPointer(a.aT, 2, gl.FLOAT, false, st, 24); } if (a.aC >= 0) { gl.enableVertexAttribArray(a.aC); gl.vertexAttribPointer(a.aC, 4, gl.FLOAT, false, st, 32); } }
  function disable(pr) { for (const k in pr.a) if (pr.a[k] >= 0) gl.disableVertexAttribArray(pr.a[k]); }
  E.render = function () {
    const env = E.env(); const vp = E.matrices(); const c = E.cam;
    // soya kamerasi: kamera nishoni atrofida
    const R = E.shTight ? Math.max(48, Math.min(420, c.dist * 1.6)) : Math.max(90, Math.min(420, c.dist * 1.6)); const ld = env.sun; const lc = [c.tx, 0, c.tz];
    if (E.shTight) { lc[0] -= Math.sin(c.yaw) * R * .55; lc[2] -= Math.cos(c.yaw) * R * .55; }
    { // teksel to'riga tortish — yurganda soya "qaynamaydi"
      const zx = V.norm(V.cross([0, 1, 0], ld)), yx = V.cross(ld, zx), px = 2 * R / SHS, a = V.dot(lc, zx), b = V.dot(lc, yx), da = Math.round(a / px) * px - a, db = Math.round(b / px) * px - b; for (let k = 0; k < 3; k++) lc[k] += zx[k] * da + yx[k] * db; }
    const lv = lookAt(V.add(lc, V.mul(ld, 600)), lc, [0, 1, 0]); const lp = ortho(-R, R, -R, R, 1, 1400); const LM = mmul(lp, lv);
    const useSh = shOK && (E.tod || 0) !== 2 && E.shadows !== false; gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    if (useSh) { gl.bindFramebuffer(gl.FRAMEBUFFER, shF); gl.viewport(0, 0, SHS, SHS); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
      const s = P.shad; gl.useProgram(s.p); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(s.u.uTex, 0); gl.bindTexture(gl.TEXTURE_2D, tex("white")); gl.uniformMatrix4fv(s.u.uL, false, LM);
      for (const l in E.groups) { if (E.hidden[l]) continue; for (const XM of (E.inst[l] || [E.xf[l] || ID4])) { gl.uniformMatrix4fv(s.u.uM, false, XM); for (const m in E.groups[l]) { if (m === "glass" || m === "window" || (E.skipMat && E.skipMat[m])) continue; const cut = MAT[m] && MAT[m].cut ? 1 : 0; if (cut) gl.bindTexture(gl.TEXTURE_2D, tex(MAT[m].t)); gl.uniform1f(s.u.uCut, cut); for (const b of E.groups[l][m]) { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); gl.enableVertexAttribArray(s.a.aP); gl.vertexAttribPointer(s.a.aP, 3, gl.FLOAT, false, 48, 0); gl.enableVertexAttribArray(s.a.aT); gl.vertexAttribPointer(s.a.aT, 2, gl.FLOAT, false, 48, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.drawElements(gl.TRIANGLES, b.cnt, b.type, 0); } } } }
      disable(s); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    // eng yaqin 8 ta chiroq — haqiqiy nuqtali yorug'lik
    const near = E.tod ? [...(E.dynL || []), ...E.lights.map((l) => [(l.p[0] - c.tx) ** 2 + (l.p[2] - c.tz) ** 2, l]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1])].slice(0, 8) : (E.dynL || []).filter((l) => l.always);
    // sahnani chizish: oddiy yoki yo'l ostidagi ko'zgu ko'rinishi (mir)
    const scene = (vp, eye, ivp, mir, aks) => {
    const m = P.main, u = m.u; gl.useProgram(m.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uL, false, LM);
    gl.uniform3fv(u.uSun, env.sun); gl.uniform3fv(u.uSunC, env.sunC); gl.uniform3fv(u.uSky, env.sky); gl.uniform3fv(u.uGnd, env.gnd); gl.uniform3fv(u.uFogC, env.fog); gl.uniform1f(u.uFog, env.fogD); gl.uniform3fv(u.uCam, eye);
    gl.uniform1f(u.uNight, E.tod === 2 ? 1 : E.tod === 1 ? .65 : 0); gl.uniform1f(u.uSnowK, E.weather === "snow" ? 1 : 0); gl.uniform1f(u.uWet, E.weather === "rain" ? 1 : 0); gl.uniform1f(u.uTexel, 1 / SHS); gl.uniform1f(u.uShOn, useSh ? 1 : 0);
    gl.uniform1f(u.uNB, 2 * R / SHS * 1.6); gl.uniform1f(u.uBias, .035 / 1399); gl.uniform3fv(u.uZen, env.zen); gl.uniform1f(u.uPix, 2 * Math.tan(c.fov / 2) / Math.max(1, canvas.height));
    const hd = E.head; gl.uniform4fv(u.uHd, hd ? [hd.x, hd.z, Math.sin(hd.a), Math.cos(hd.a)] : [0, 0, 0, 1]); gl.uniform2f(u.uHdOn, hd ? hd.on : 0, hd ? hd.br : 0);
    { const n = Math.min(6, E.carS.length), a = new Float32Array(24); for (let i = 0; i < n; i++) { const q = E.carS[i]; a.set([q.x, q.z, Math.sin(q.a), Math.cos(q.a)], i * 4); } gl.uniform4fv(u.uCars, a); gl.uniform1i(u.uCarN, n); }
    const lpA = new Float32Array(24), lcA = new Float32Array(24); near.forEach((l, i) => { lpA.set(l.p, i * 3); lcA.set(l.c, i * 3); }); gl.uniform3fv(u.uLP, lpA); gl.uniform3fv(u.uLC, lcA); gl.uniform1i(u.uLN, near.length);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shT); gl.uniform1i(u.uSh, 1); gl.uniform1i(u.uNrm, 2); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, aks && !mir ? aks.t : tex("white")); gl.uniform1i(u.uRef, 3); gl.uniform1f(u.uRefOn, aks && !mir ? 1 : 0); gl.uniform1f(u.uMir, mir ? 1 : 0); gl.uniform2f(u.uRes, 1 / canvas.width, 1 / canvas.height); gl.uniform1f(u.uTm, (performance.now() - E.t0) / 1000 % 600); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uTex, 0);
    for (const l in E.groups) { if (E.hidden[l]) continue; const hn = l === E.hideLayer ? E.hideN || 0 : 0; gl.uniform1i(u.uHideN, hn); if (hn) gl.uniform4fv(u.uHide, E.hideV);
      const TT = E.tint && E.tint[l]; let ti = 0; for (const XM of (E.inst[l] || [E.xf[l] || ID4])) { if (mir && E.inst[l] && (XM[12] - eye[0]) ** 2 + (XM[14] - eye[2]) ** 2 > 25600) { ti++; continue; } gl.uniformMatrix4fv(u.uM, false, XM); gl.uniform4fv(u.uTint, TT && TT[ti] ? TT[ti] : [1, 1, 1, 0]); ti++; for (const mn in E.groups[l]) { if (E.skipMat && E.skipMat[mn]) continue; const M = MAT[mn] || MAT.paint, MT = E.matte && E.matte[l] && (M.metal || 0) > .86; gl.bindTexture(gl.TEXTURE_2D, tex(M.t)); if (M.n) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex(M.n)); gl.activeTexture(gl.TEXTURE0); } gl.uniform1f(u.uHasN, M.n ? 1 : 0); gl.uniform1f(u.uRough, MT ? .78 : M.r); gl.uniform1f(u.uF0, MT ? .03 : M.f0); gl.uniform1f(u.uSnow, M.snow); gl.uniform1f(u.uWetM, M.wet || 0); gl.uniform1f(u.uCut, M.cut ? 1 : 0); gl.uniform1f(u.uGround, M.ground ? 1 : 0); gl.uniform1f(u.uGrass, E.weather === "snow" ? 0 : 1); gl.uniform1f(u.uGlass, M.glass ? 1 : 0); gl.uniform1f(u.uMetal, MT ? 0 : M.metal || 0); gl.uniform1f(u.uFac, M.fac || 0); if (M.fac === 4) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); else gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      for (const b of E.groups[l][mn]) { gl.bindBuffer(gl.ARRAY_BUFFER, b.vb); bindMain(m); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ib); gl.drawElements(gl.TRIANGLES, b.cnt, b.type, 0); } } } }
    gl.uniform1i(u.uHideN, 0); disable(m); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    { const k = P.sky; gl.useProgram(k.p); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.uniformMatrix4fv(k.u.uI, false, ivp); gl.uniform3fv(k.u.uCam, eye); gl.uniform3fv(k.u.uFogC, env.fog); gl.uniform3fv(k.u.uZen, env.zen); gl.uniform3fv(k.u.uGnd, env.gnd); gl.uniform3fv(k.u.uSun, env.sun); gl.uniform3fv(k.u.uSunC, env.sunC);
      gl.uniform1f(k.u.uNight, E.tod === 2 ? 1 : E.tod === 1 ? .65 : 0); gl.uniform1f(k.u.uCity, E.weather === "snow" ? 0 : 1); gl.uniform1f(k.u.uT, (performance.now() - E.t0) / 1000); quad(k); gl.depthMask(true); gl.depthFunc(gl.LESS); }
    // yorug'lik dog'lari va nur porlashi (faqat tunda) — qo'shiluvchi aralashtirish
    if (E.tod && E.glows.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      if (E.pn) { const p = P.pool; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uA, .55); gl.bindTexture(gl.TEXTURE_2D, tex("glow")); gl.uniform1i(p.u.uTex, 0); gl.bindBuffer(gl.ARRAY_BUFFER, E.pb);
        gl.enableVertexAttribArray(p.a.aP); gl.vertexAttribPointer(p.a.aP, 3, gl.FLOAT, false, 36, 0); gl.enableVertexAttribArray(p.a.aT); gl.vertexAttribPointer(p.a.aT, 2, gl.FLOAT, false, 36, 12); gl.enableVertexAttribArray(p.a.aC); gl.vertexAttribPointer(p.a.aC, 4, gl.FLOAT, false, 36, 20); gl.drawArrays(gl.TRIANGLES, 0, E.pn); disable(p); }
      const g = P.glow; gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uVP, false, vp); gl.uniform1f(g.u.uF, E.H * E.dpr / (2 * Math.tan(c.fov / 2))); gl.uniform1f(g.u.uA, .9); gl.bindTexture(gl.TEXTURE_2D, tex("glow")); gl.uniform1i(g.u.uTex, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, E.gb); gl.enableVertexAttribArray(g.a.aP); gl.vertexAttribPointer(g.a.aP, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(g.a.aC); gl.vertexAttribPointer(g.a.aC, 4, gl.FLOAT, false, 28, 12); gl.drawArrays(gl.POINTS, 0, E.glows.length); disable(g);
      gl.depthMask(true); gl.disable(gl.BLEND); }
    // boshqa mashinalar faralari va stop-chiroqlarining yerdagi nuri
    if (E.tod && E.dynP.length) { const q = new Float32Array(E.dynP.length * 54); let o = 0; for (const g of E.dynP) { const si = Math.sin(g.a), co = Math.cos(g.a), P4 = [[-1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1], [-1, 0, 0, 0], [1, 1, 1, 1], [-1, 1, 0, 1]];
        for (const c4 of P4) { const lx = c4[0] * g.w, lz = g.f0 + c4[1] * (g.f1 - g.f0); q.set([g.x + lx * co + lz * si, .1, g.z - lx * si + lz * co, c4[2], c4[3], g.c[0], g.c[1], g.c[2], 1], o); o += 9; } }
      if (!E.dpb) E.dpb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, E.dpb); gl.bufferData(gl.ARRAY_BUFFER, q, gl.DYNAMIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
      const p = P.pool; gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.uVP, false, vp); gl.uniform1f(p.u.uA, .5); gl.bindTexture(gl.TEXTURE_2D, tex("glow")); gl.uniform1i(p.u.uTex, 0);
      gl.enableVertexAttribArray(p.a.aP); gl.vertexAttribPointer(p.a.aP, 3, gl.FLOAT, false, 36, 0); gl.enableVertexAttribArray(p.a.aT); gl.vertexAttribPointer(p.a.aT, 2, gl.FLOAT, false, 36, 12); gl.enableVertexAttribArray(p.a.aC); gl.vertexAttribPointer(p.a.aC, 4, gl.FLOAT, false, 36, 20); gl.drawArrays(gl.TRIANGLES, 0, E.dynP.length * 6); disable(p); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (E.dynG.length) { const a = new Float32Array(E.dynG.length * 7); E.dynG.forEach((g, i) => a.set([g.p[0], g.p[1], g.p[2], g.c[0], g.c[1], g.c[2], g.s], i * 7)); if (!E.dgb) E.dgb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, E.dgb); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); const g = P.glow; gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.uVP, false, vp); gl.uniform1f(g.u.uF, E.H * E.dpr / (2 * Math.tan(c.fov / 2))); gl.uniform1f(g.u.uA, E.tod ? .95 : .7); gl.bindTexture(gl.TEXTURE_2D, tex("glow")); gl.uniform1i(g.u.uTex, 0);
      gl.enableVertexAttribArray(g.a.aP); gl.vertexAttribPointer(g.a.aP, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(g.a.aC); gl.vertexAttribPointer(g.a.aC, 4, gl.FLOAT, false, 28, 12); gl.drawArrays(gl.POINTS, 0, E.dynG.length); disable(g); gl.depthMask(true); gl.disable(gl.BLEND); }
    };
    // 💧 ho'l yo'l: sahna yer tekisligiga (y=.05) nisbatan teskari chiziladi, yo'l shaderi shu rasmni o'qiydi
    let aks = null; if (E.fx.aks && g2 && E.post && E.weather === "rain" && E.eye[1] > .3) { aks = reflRT(); if (!aks.ok) aks = E.fx.aks = null; else { const h = .05, M = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * h, 0, 1], ev = [E.eye[0], 2 * h - E.eye[1], E.eye[2]], mv = mmul(vp, M);
      gl.bindFramebuffer(gl.FRAMEBUFFER, aks.f); gl.viewport(0, 0, aks.w, aks.h); gl.clearColor(env.clear[0], env.clear[1], env.clear[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); scene(mv, ev, minv(mv), true, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, aks.t); gl.generateMipmap(gl.TEXTURE_2D); } }
    const T = E.post ? postTargets() : null, usePost = T && T.ok; gl.bindFramebuffer(gl.FRAMEBUFFER, usePost ? (T.s ? T.s.f : T.m.f) : null);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(env.clear[0], env.clear[1], env.clear[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
    scene(vp, E.eye, E.ivp, false, aks);
    if (E.snowOn && E.weather !== "clear") { const s = P.snow; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.useProgram(s.p); gl.uniformMatrix4fv(s.u.uVP, false, vp); gl.uniform1f(s.u.uT, (performance.now() - E.t0) / 1000); gl.uniform3fv(s.u.uC, [c.tx, 0, c.tz]); gl.uniform1f(s.u.uRain, E.weather === "rain" ? 1 : 0); gl.uniform1f(s.u.uF, E.H * E.dpr / (2 * Math.tan(c.fov / 2)));
      gl.bindBuffer(gl.ARRAY_BUFFER, E.nb); gl.enableVertexAttribArray(s.a.aP); gl.vertexAttribPointer(s.a.aP, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.POINTS, 0, Math.min(E.nn, E.nnDraw || E.nn)); disable(s); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (usePost) { if (T.s) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.s.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.m.f); gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT | (T.fx ? gl.DEPTH_BUFFER_BIT : 0), gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); } if (T.fx) fxPass(T, env, near); else T.src = null; post(T); }
    E.dirty = false;
  };
  E.resize();
  return E;
};
window.U3 = U3;
})();
