// 📦 UY.glb — tayyor .glb (glTF 2.0) mashina modelini o'z dvigatelimizga yuklash (Three.js'siz, yengil)
// Qo'llab-quvvatlanadi: siqilmagan GLB, node ierarxiyasi (TRS/matrix), baseColorFactor, baseColorTexture (rang tepaga o'tkaziladi), COLOR_0.
// Draco/meshopt bilan siqilgan fayllar qo'llab-quvvatlanmaydi — bunday holda null qaytadi va o'yin o'z modelini ishlatadi.
(function () {
  const UY = (window.UY = window.UY || {});
  const { Geo } = U3;
  const CT = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
  const NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const mul = (a, b) => { const o = new Float64Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const trs = (n) => { if (n.matrix) return Float64Array.from(n.matrix); const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
    return Float64Array.from([(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1]); };
  function acc(J, bin, i) {
    const a = J.accessors[i], bv = J.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type], off = (bv.byteOffset || 0) + (a.byteOffset || 0), st = bv.byteStride || 0, es = T.BYTES_PER_ELEMENT;
    const out = new Float32Array(a.count * n), dv = new DataView(bin.buffer, bin.byteOffset);
    const rd = { 5126: (o) => dv.getFloat32(o, true), 5125: (o) => dv.getUint32(o, true), 5123: (o) => dv.getUint16(o, true), 5122: (o) => dv.getInt16(o, true), 5121: (o) => dv.getUint8(o), 5120: (o) => dv.getInt8(o) }[a.componentType];
    const norm = a.normalized ? { 5121: 255, 5123: 65535, 5120: 127, 5122: 32767 }[a.componentType] || 1 : 1;
    for (let k = 0; k < a.count; k++) { const base = off + k * (st || es * n); for (let c = 0; c < n; c++) out[k * n + c] = rd(base + c * es) / norm; }
    return out;
  }
  async function pixels(J, bin, ti) {
    try { const tex = J.textures[ti], img = J.images[tex.source]; if (img.bufferView == null) return null; const bv = J.bufferViews[img.bufferView];
      const blob = new Blob([bin.slice(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength)], { type: img.mimeType || "image/png" }); const bm = await createImageBitmap(blob);
      const S = 128, cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d"); g.drawImage(bm, 0, 0, S, S); return { S, d: g.getImageData(0, 0, S, S).data }; } catch (e) { return null; }
  }
  async function bitmap(J, bin, ti) { try { const tex = J.textures[ti], img = J.images[tex.source]; if (img.bufferView == null) return null; const bv = J.bufferViews[img.bufferView];
      return await createImageBitmap(new Blob([bin.slice(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength)], { type: img.mimeType || "image/png" })); } catch (e) { return null; } }
  let WHITE = null; const white = () => { if (!WHITE) { WHITE = document.createElement("canvas"); WHITE.width = WHITE.height = 4; const g = WHITE.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 4, 4); } return WHITE; };
  function kindOf(name, a) { name = (name || "").toLowerCase();
    if (a < .95 || /glass|window|windshield|oyna|steklo|стекл/.test(name)) return "glass"; if (/tire|tyre|rubber|shina|шин|wheel_r|tread/.test(name)) return "tire";
    if (/chrome|metal|rim|disk|alloy|steel/.test(name)) return "metal"; if (/light|lamp|fara|headl|tail|фар/.test(name)) return "lamp"; return "carpaint"; }
  async function load(url, opt) {
    opt = opt || {}; let ab;
    try { const r = await fetch(url, { cache: "force-cache" }); if (!r.ok) return null; ab = await r.arrayBuffer(); } catch (e) { return null; }
    const dv = new DataView(ab); if (ab.byteLength < 20 || dv.getUint32(0, true) !== 0x46546c67) return null; // fayl yo'q (sahifa qaytgan) — o'z modelimiz
    let J = null, bin = null, o = 12; while (o < ab.byteLength) { const len = dv.getUint32(o, true), ty = dv.getUint32(o + 4, true); const ch = new Uint8Array(ab, o + 8, len); if (ty === 0x4e4f534a) J = JSON.parse(new TextDecoder().decode(ch)); else if (ty === 0x004e4942) bin = ch; o += 8 + len; }
    if (!J) return { err: "Fayl buzilgan" }; const ext = J.extensionsRequired || []; if (ext.some((e) => /draco|meshopt/i.test(e))) return { err: "Model siqilgan (Draco). Siqilmagan .glb kerak" };
    let est = 0; for (const m of J.meshes || []) for (const pr of m.primitives) est += (pr.indices != null ? J.accessors[pr.indices].count : J.accessors[pr.attributes.POSITION].count) / 3;
    if (est > (opt.maxTris || 400000)) return { err: `Model juda og'ir (${Math.round(est / 1000)} ming uchburchak). 400 mingdan kam bo'lsin yoki menga yuboring — yengillashtirib beraman` };
    const texCache = {}; const P = []; // {k, pos:[], nrm:[], col:[]}
    async function prim(pr, M) {
      if ((pr.mode != null && pr.mode !== 4) || pr.attributes.POSITION == null) return;
      const pos = acc(J, bin, pr.attributes.POSITION), nr = pr.attributes.NORMAL != null ? acc(J, bin, pr.attributes.NORMAL) : null, uv = pr.attributes.TEXCOORD_0 != null ? acc(J, bin, pr.attributes.TEXCOORD_0) : null;
      const vc = pr.attributes.COLOR_0 != null ? acc(J, bin, pr.attributes.COLOR_0) : null, vcn = vc ? NC[J.accessors[pr.attributes.COLOR_0].type] : 0;
      const idx = pr.indices != null ? acc(J, bin, pr.indices) : Float32Array.from({ length: pos.length / 3 }, (_, i) => i);
      const mat = (J.materials || [])[pr.material] || {}, pb = mat.pbrMetallicRoughness || {}, bc = pb.baseColorFactor || [1, 1, 1, 1];
      let px = null; const ti = pb.baseColorTexture && pb.baseColorTexture.index; if (ti != null && uv) px = texCache[ti] !== undefined ? texCache[ti] : (texCache[ti] = await pixels(J, bin, ti));
      const emis = (mat.emissiveFactor || [0, 0, 0]).some((v) => v > .3);
      let k = kindOf((mat.name || "") + " " + (pr._n || ""), bc[3] * (mat.alphaMode === "BLEND" ? .9 : 1)); if (emis) k = "lamp";
      if (opt.tex && opt.E && k !== "glass" && k !== "lamp") { const key = opt.tex + (pr.material || 0), nm = (mat.name || "").toLowerCase();
        if (!texCache["b" + key]) { texCache["b" + key] = 1; const bm = ti != null ? await bitmap(J, bin, ti) : null; const nti = mat.normalTexture && mat.normalTexture.index, nbm = nti != null && uv ? await bitmap(J, bin, nti) : null;
          opt.E.addMat(key, bm || white(), { r: /kuzov|car_?body|car_?paint/.test(nm) ? .25 : Math.max(.25, pb.roughnessFactor == null ? .85 : pb.roughnessFactor), f0: .04 + (pb.metallicFactor || 0) * .4, metal: /kuzov|car_?body|car_?paint/.test(nm) ? .65 : (pb.metallicFactor || 0) * .85, snow: /shifer|tom|roof|tile|cherepit/.test(nm) ? .55 : /plita|beton|yo.?l|asfalt|hovli/.test(nm) ? .3 : .05, cut: mat.alphaMode === "MASK" || /barg|leaf|leaves|tok/.test(nm) ? 1 : 0, ...(nbm ? { nrm: nbm } : {}) }); }
        k = key; px = null; }
      const g = { k }; P.push(g);
      const tp = (i) => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; };
      const tn = (i) => { const x = nr[i * 3], y = nr[i * 3 + 1], z = nr[i * 3 + 2]; const v = [M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
      const cl = (i) => { let c = [Math.pow(bc[0], 1 / 2.2), Math.pow(bc[1], 1 / 2.2), Math.pow(bc[2], 1 / 2.2)];
        if (px) { let u = uv[i * 2] % 1, v = uv[i * 2 + 1] % 1; if (u < 0) u += 1; if (v < 0) v += 1; const S = px.S, q = (Math.min(S - 1, Math.floor(v * S)) * S + Math.min(S - 1, Math.floor(u * S))) * 4; c = [c[0] * px.d[q] / 255, c[1] * px.d[q + 1] / 255, c[2] * px.d[q + 2] / 255]; }
        if (vc) c = [c[0] * Math.pow(vc[i * vcn], 1 / 2.2), c[1] * Math.pow(vc[i * vcn + 1], 1 / 2.2), c[2] * Math.pow(vc[i * vcn + 2], 1 / 2.2)]; return c; };
      // indeksli: har bir uch bir marta o'zgartiriladi (xotira 6 baravar kam)
      const nv = pos.length / 3; let NN = null; if (!nr) { NN = new Float32Array(nv * 3); for (let t = 0; t + 2 < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2];
        const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2], wx = pos[c * 3] - pos[a * 3], wy = pos[c * 3 + 1] - pos[a * 3 + 1], wz = pos[c * 3 + 2] - pos[a * 3 + 2];
        const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; for (const i of [a, b, c]) { NN[i * 3] += nx; NN[i * 3 + 1] += ny; NN[i * 3 + 2] += nz; } } }
      g.P = new Float32Array(nv * 3); g.N = new Float32Array(nv * 3); g.C = new Float32Array(nv * 3);
      for (let i = 0; i < nv; i++) { const p = tp(i); g.P.set(p, i * 3); let n; if (nr) n = tn(i); else { const x = NN[i * 3], y = NN[i * 3 + 1], z = NN[i * 3 + 2], m = [M[0] * x + M[4] * y + M[8] * z, M[1] * x + M[5] * y + M[9] * z, M[2] * x + M[6] * y + M[10] * z], l = Math.hypot(...m) || 1; n = [m[0] / l, m[1] / l, m[2] / l]; }
        g.N.set(n, i * 3); g.C.set(cl(i), i * 3); }
      g.T = uv; g.I = idx; g.flipW = (M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5])) < 0;
    }
    async function walk(ni, PM) { const n = J.nodes[ni], M = mul(PM, trs(n)); if (n.mesh != null) for (const pr of J.meshes[n.mesh].primitives) { pr._n = (J.meshes[n.mesh].name || "") + " " + (n.name || ""); await prim(pr, M); } for (const c of n.children || []) await walk(c, M); }
    const sc = J.scenes ? J.scenes[J.scene || 0] : { nodes: J.nodes.map((_, i) => i) }; const I = Float64Array.from([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    for (const n of sc.nodes) await walk(n, I);
    // o'lcham va yo'nalish: uzunligi 4.4 m, oldi +z, g'ildirak yerda
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], tris = 0; for (const g of P) { tris += g.I.length / 3; for (let i = 0; i < g.P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], g.P[i + k]); mx[k] = Math.max(mx[k], g.P[i + k]); } }
    if (!tris) return { err: "Modelda geometriya yo'q" };
    let ex = mx[0] - mn[0], ez = mx[2] - mn[2], rot = !opt.keepScale && ex > ez * 1.1, L = Math.max(ex, ez), s = opt.keepScale ? 1 : (opt.len || 4.4) / L , cx = (mx[0] + mn[0]) / 2, cz = (mx[2] + mn[2]) / 2, flip = opt.flip ? -1 : 1; if (opt.pivot) { cx = 0; cz = 0; mn[1] = 0; }
    const geos = {}, G = (m) => geos[m] || (geos[m] = new Geo());
    for (const g of P) { const geo = G(g.k === "lamp" ? "glass" : g.k), base = geo.vc, em = g.k === "lamp" ? 1 : 0;
      for (let i = 0; i < g.P.length; i += 3) { let x = (g.P[i] - cx) * s, y = (g.P[i + 1] - mn[1]) * s, z = (g.P[i + 2] - cz) * s, nx = g.N[i], ny = g.N[i + 1], nz = g.N[i + 2];
        if (rot) { [x, z] = [-z, x]; [nx, nz] = [-nz, nx]; } const vi = i / 3; geo.v([x * flip, y, z * flip], [nx * flip, ny, nz * flip], g.T && opt.tex ? [g.T[vi * 2], g.T[vi * 2 + 1]] : [0, 0], [g.C[i], g.C[i + 1], g.C[i + 2], em]); }
      for (let t = 0; t + 2 < g.I.length; t += 3) geo.i.push(base + g.I[t], base + g.I[t + 1], base + g.I[t + 2]); }
    return { body: geos, tris: Math.round(tris), size: [ex * s, (mx[1] - mn[1]) * s, ez * s] };
  }
  UY.glb = { load };
})();
