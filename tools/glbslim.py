#!/usr/bin/env python3
"""glbslim — og'ir .glb modelni o'yin uchun yengillashtirish (faqat numpy kerak).

Ishlatish:  python3 tools/glbslim.py kirish.glb chiqish.glb [--tris 60000] [--drop logo,emblem,badge]
- Uchlarni panjara (vertex clustering) usulida birlashtiradi va uchburchaklar sonini --tris atrofiga tushiradi.
- Material va teksturalar saqlanadi; animatsiya, skelet va morflar olib tashlanadi.
- --drop: nomida shu so'zlar bo'lgan mesh/materiallar (masalan, logotip) o'chiriladi.
"""
import json, struct, sys, argparse
import numpy as np

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
NORM = {5121: 255.0, 5123: 65535.0, 5120: 127.0, 5122: 32767.0}


def read_glb(path):
    b = open(path, "rb").read()
    assert struct.unpack_from("<I", b, 0)[0] == 0x46546C67, "glb emas"
    o, J, B = 12, None, b""
    while o < len(b):
        ln, ty = struct.unpack_from("<II", b, o)
        ch = b[o + 8:o + 8 + ln]
        if ty == 0x4E4F534A: J = json.loads(ch)
        elif ty == 0x004E4942: B = ch
        o += 8 + ln
    return J, B


def acc(J, B, i):
    a = J["accessors"][i]; bv = J["bufferViews"][a["bufferView"]]; dt = np.dtype(CT[a["componentType"]]); n = NC[a["type"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride", 0) or dt.itemsize * n
    raw = np.frombuffer(B, dtype=np.uint8, count=st * (a["count"] - 1) + dt.itemsize * n, offset=off)
    rows = np.lib.stride_tricks.as_strided(raw, shape=(a["count"], dt.itemsize * n), strides=(st, 1)).copy()
    out = rows.view(dt).reshape(a["count"], n).astype(np.float64)
    if a.get("normalized"): out /= NORM.get(a["componentType"], 1.0)
    return out


def cluster(P, N, T, I, res):
    lo, hi = P.min(0), P.max(0); ext = max((hi - lo).max(), 1e-9); cell = ext / res
    q = np.floor((P - lo) / cell).astype(np.int64)
    key = q[:, 0] * 73856093 ^ q[:, 1] * 19349663 ^ q[:, 2] * 83492791
    _, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
    m = len(cnt); P2 = np.zeros((m, 3)); np.add.at(P2, inv, P); P2 /= cnt[:, None]
    N2 = None
    if N is not None:
        N2 = np.zeros((m, 3)); np.add.at(N2, inv, N); N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9)
    T2 = None
    if T is not None:
        T2 = np.zeros((m, T.shape[1])); T2[inv] = T  # birinchi uchraganining UV'si
    F = inv[I.reshape(-1, 3)]
    ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); F = F[ok]
    used = np.unique(F); remap = -np.ones(m, np.int64); remap[used] = np.arange(len(used))
    return P2[used], (N2[used] if N2 is not None else None), (T2[used] if T2 is not None else None), remap[F]


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("inp"); ap.add_argument("out"); ap.add_argument("--tris", type=int, default=60000); ap.add_argument("--drop", default="")
    a = ap.parse_args(); J, B = read_glb(a.inp)
    if any(e in ("KHR_draco_mesh_compression", "EXT_meshopt_compression") for e in J.get("extensionsUsed", [])):
        sys.exit("Siqilgan (Draco/meshopt) model — boshqa formatda yuklab oling")
    drop = [w.strip().lower() for w in a.drop.split(",") if w.strip()]
    mats = J.get("materials", [])
    prims = []
    for mi, m in enumerate(J.get("meshes", [])):
        for pi, pr in enumerate(m["primitives"]):
            nm = (m.get("name", "") + " " + mats[pr["material"]].get("name", "") if pr.get("material") is not None and pr["material"] < len(mats) else m.get("name", "")).lower()
            if pr.get("mode", 4) != 4 or "POSITION" not in pr["attributes"] or any(w in nm for w in drop): prims.append((mi, pi, None)); continue
            P = acc(J, B, pr["attributes"]["POSITION"]); N = acc(J, B, pr["attributes"]["NORMAL"]) if "NORMAL" in pr["attributes"] else None
            T = acc(J, B, pr["attributes"]["TEXCOORD_0"]) if "TEXCOORD_0" in pr["attributes"] else None
            I = acc(J, B, pr["indices"]).astype(np.int64).ravel() if pr.get("indices") is not None else np.arange(len(P))
            prims.append((mi, pi, (P, N, T, I[: len(I) // 3 * 3])))
    total = sum(len(x[2][3]) // 3 for x in prims if x[2]); print(f"kirish: {total} uchburchak")
    lo, hi = 8, 4096; best = None
    for _ in range(14):  # ruxsat (res) ni ikkiga bo'lib qidirish
        res = (lo + hi) // 2; out = [(mi, pi, cluster(*d, res) if d else None) for mi, pi, d in prims]; n = sum(len(o[2][3]) for o in out if o[2])
        if n > a.tris: hi = res
        else: lo = res; best = out
        if hi - lo <= 1: break
    if best is None or total <= a.tris: best = [(mi, pi, (d[0], d[1], d[2], d[3].reshape(-1, 3)) if d else None) for mi, pi, d in prims]
    # yangi GLB
    bin_ = bytearray(); bvs = []; accs = []
    def put(arr, ctype, typ, target=None, mm=False):
        while len(bin_) % 4: bin_.append(0)
        raw = arr.astype(CT[ctype]).tobytes(); off = len(bin_); bin_.extend(raw)
        bv = {"buffer": 0, "byteOffset": off, "byteLength": len(raw)}
        if target: bv["target"] = target
        bvs.append(bv); ac = {"bufferView": len(bvs) - 1, "componentType": ctype, "count": int(arr.shape[0]) if arr.ndim > 1 else int(arr.size), "type": typ}
        if mm: ac["min"] = arr.min(0).tolist(); ac["max"] = arr.max(0).tolist()
        accs.append(ac); return len(accs) - 1
    for im in J.get("images", []):  # teksturalarni ko'chirish
        if "bufferView" in im:
            v = J["bufferViews"][im["bufferView"]]; o = v.get("byteOffset", 0)
            while len(bin_) % 4: bin_.append(0)
            off = len(bin_); bin_.extend(B[o:o + v["byteLength"]]); bvs.append({"buffer": 0, "byteOffset": off, "byteLength": v["byteLength"]}); im["bufferView"] = len(bvs) - 1
    newm = {}
    for mi, pi, d in best:
        if d is None: continue
        P, N, T, F = d; pr = J["meshes"][mi]["primitives"][pi]; at = {"POSITION": put(P, 5126, "VEC3", 34962, True)}
        if N is not None: at["NORMAL"] = put(N, 5126, "VEC3", 34962)
        if T is not None: at["TEXCOORD_0"] = put(T[:, :2], 5126, "VEC2", 34962)
        np_ = {"attributes": at, "indices": put(F.ravel(), 5125, "SCALAR", 34963), "mode": 4}
        if pr.get("material") is not None: np_["material"] = pr["material"]
        newm.setdefault(mi, []).append(np_)
    for mi, m in enumerate(J.get("meshes", [])): m["primitives"] = newm.get(mi, []); m.pop("weights", None)
    J["meshes"] = J.get("meshes", []); J["accessors"] = accs; J["bufferViews"] = bvs; J["buffers"] = [{"byteLength": len(bin_)}]
    for k in ("animations", "skins"): J.pop(k, None)
    for n in J.get("nodes", []): n.pop("skin", None)
    for n in J.get("nodes", []):
        if "mesh" in n and not J["meshes"][n["mesh"]]["primitives"]: n.pop("mesh")
    js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((4 - len(js) % 4) % 4)
    while len(bin_) % 4: bin_.append(0)
    J["buffers"][0]["byteLength"] = len(bin_)
    js = json.dumps(J, separators=(",", ":")).encode(); js += b" " * ((4 - len(js) % 4) % 4)
    out = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(bin_), 0x004E4942) + bytes(bin_)
    open(a.out, "wb").write(out)
    n = sum(len(d[3]) for _, _, d in best if d)
    print(f"chiqish: {n} uchburchak, {len(out) / 1e6:.1f} MB -> {a.out}")


if __name__ == "__main__":
    main()
