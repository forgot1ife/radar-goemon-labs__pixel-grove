window.pixelBatch("9661-iso",[
function(){
const sport_baseball_bat_iso = (() => {
  // 木製バットと球　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 39; K = 1.02;
  const wood = ramp("#e3ad66", 0.55), grain = ramp("#bd7d40", 0.5), shine = ramp("#ffe0a0", 0.3);
  const grip = ramp("#4a3550", 0.55), wrap = ramp("#2e1f38", 0.4), knob = ramp("#c98a48", 0.55);
  const hide = ramp("#f4efe6", 0.42, 0.985), red = hx("#cf2f3c"), redD = hx("#8e1f36"), brand = { a: hx("#8a3d22"), b: hx("#f8d9a0") };

  function build(t) {
    const P = [9, 35, 0], D = [0.364, -0.636, 0.682];
    const at = s => [P[0] + D[0] * s, P[1] + D[1] * s, P[2] + D[2] * s];
    const sweep = (t % 24) * 3.4 - 12;
    const woodPat = off => (x, y, z) => {
      const a = Math.atan2(y, x), s = z + off;
      if (Math.abs(s + a * 2.2 - sweep - 8) < 1.7) return shine;
      return Math.sin(a * 5 + s * 0.16 + Math.sin(s * 0.27) * 1.6) > 0.82 ? grain : null;
    };
    part(() => {
      rod(at(0), at(2.6), 4, 3.8, knob);
    }, true);
    rod(at(2.6), at(15), 2.3, 2.3, grip, (x, y, z) => (z + Math.atan2(y, x) * 1.4 + 40) % 3.4 < 1.1 ? wrap : null);
    part(() => {
      rod(at(15), at(31), 2.3, 6, wood, woodPat(0));
      rod(at(31), at(45), 6, 6.3, wood, woodPat(16));
      ell(at(44.6), 6.3, wood, woodPat(30));
    });
    // 焼き印
    const m = at(33);
    stamp([m[0] + 4.2, m[1] + 4.2, m[2] + 1.8], [
      ".aaaaa.",
      "abbabba",
      ".aaaaa."
    ], brand, 5);

    const k = (t % 24) / 24, hop = Math.max(0, Math.sin(k * Math.PI * 1.35 - 0.3)) * 8;
    const squash = hop < 0.6 ? 0.8 : 0;
    const c = [32, 17, 8 + hop - squash], R = 10.6;
    part(() => ell(c, [R + squash * 0.6, R + squash * 0.6, R - squash], hide), true);
    // 2本の縫い目（視線に向いた半球の上に )( 形で置く）
    const ex = [0.707, -0.707, 0], ey = [-0.408, -0.408, 0.816], ez = [0.577, 0.577, 0.577];
    const tilt = 0.45 + Math.sin(k * Math.PI * 2) * 0.22, ct = Math.cos(tilt), st = Math.sin(tilt);
    const on = (a, b) => {
      const X = a * ct - b * st, Y = a * st + b * ct, Z = Math.sqrt(Math.max(0, 1 - X * X - Y * Y));
      return [0, 1, 2].map(i => c[i] + R * 1.02 * (X * ex[i] + Y * ey[i] + Z * ez[i]));
    };
    for (const s of [-1, 1]) {
      const seam = curve(14, q => { const b = (q - 0.5) * 1.62; return on(s * (0.34 + 0.55 * b * b), b); });
      path(seam, redD, 3);
      for (let i = 2; i <= 12; i += 2) {
        const b = (i / 14 - 0.5) * 1.62, a = s * (0.34 + 0.55 * b * b);
        line(on(a - 0.13, b + 0.04), on(a + 0.11, b - 0.04), red, 3);
      }
    }
    if (k < 0.12) {
      for (const s of [-1, 1]) fly([c[0] + s * 8, c[1] - s * 8, -4], [c[0] + s * 10, c[1] - s * 10, -2], hx("#b98d5c"));
    }
    twinkle(t, 6, 66, 13, hx("#ffcf4a"));
    twinkle(t, 30, 18, 33, hx("#ffcf4a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_baseball_bat_iso;
},
function(){
const sport_ice_skates_iso = (() => {
  // 白いスケート靴　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 53; K = 1.1;
  const white = tones(["#8f8cb4", "#b6bad8", "#e4e9f6", "#f8faff", "#ffffff"]);
  const tongue = tones(["#77749c", "#9497bd", "#bcc4e0", "#d6ddf0", "#eef2fc"]);
  const lace = tones(["#b9bcd8", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]);
  const leather = ramp("#b9804e", 0.55), heel = ramp("#8d5a3c", 0.55), lining = ramp("#6d5a88", 0.55);
  const steel = tones(["#54627f", "#8393ad", "#c3d0e4", "#e9f2ff", "#ffffff"], 0.97);
  const eyelet = hx("#66759a"), laceLine = hx("#ffffff"), laceShade = hx("#8a8db4");

  function skate(t, phase) {
    const gx = ((t + phase) % 24) * 2.6 - 24;
    const blade = (x) => Math.abs(x - gx) < 1.8 ? flat("#ffffff") : null;
    // ブレードと支柱
    part(() => {
      prism(1, -1.1, 1.1, [[-13, 0], [-10, -3.6], [13, -3.6], [17, 0.6], [14, 0.6], [11, -1.2], [-11, -1.2]].filter((p, i) => i < 4), steel, blade);
      box(-10, -6, -1.6, 1.6, -1, 4, steel, blade);
      box(6, 10, -1.6, 1.6, -1, 4, steel, blade);
      box(-12, -4, -2.4, 2.4, 2.6, 4, steel, blade);
      box(4, 12, -2.4, 2.4, 2.6, 4, steel, blade);
    }, true);
    part(() => box(-12, -4, -4.8, 4.8, 4, 7, heel), true);
    part(() => {
      box(-12, 9, -5.4, 5.4, 6.4, 8.4, leather);
      cone(9, 0, 6.4, 8.4, 5.4, 5.4, leather);
    }, true);
    // 甲とつま先
    part(() => {
      ell([4, 0, 8.4], [11, 5.8, 8.4], white, null, 8.4);
      cone(-5.5, 0, 8.4, 17, 6.6, 5.9, white, (x, y, z, nx, ny, nz) => nz < 0.5 && Math.abs(Math.atan2(y, x + 5.5)) < 0.55 ? tongue : null);
      cone(-5.5, 0, 17, 26, 5.9, 6.6, white, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return lining;
        return Math.abs(Math.atan2(y, x + 5.5)) < 0.55 ? tongue : null;
      });
    });
    // 履き口のふち
    chain(curve(22, q => { const a = q * Math.PI * 2; return [-5.5 + Math.cos(a) * 6.2, Math.sin(a) * 6.2, 26.4]; }), 1.5, 1.5, white);
    // 靴ひも：足首の前面と甲を交差
    const R = z => (z < 17 ? 6.6 - (z - 8) * 0.08 : 5.9 + (z - 17) * 0.078);
    const onAnkle = (a, z) => [-5.5 + Math.cos(a) * (R(z) + 0.5), Math.sin(a) * (R(z) + 0.5), z];
    for (let z = 15; z <= 22; z += 3.4) {
      line(onAnkle(-0.55, z), onAnkle(0.62, z + 2.8), laceLine, 3);
      line(onAnkle(0.62, z), onAnkle(-0.55, z + 2.8), laceShade, 3);
      line(onAnkle(-0.55, z + 2.8), onAnkle(0.62, z + 2.8), laceLine, 3);
      for (const a of [-0.66, 0.74]) stamp(onAnkle(a, z + 1), ["e"], { e: eyelet }, 4);
    }
    for (const x of [2.5, 6, 9.5]) {
      const h = 8.4 + 8.4 * Math.sqrt(Math.max(0, 1 - ((x - 4) / 11) ** 2));
      line([x, -3, h + 0.2], [x + 1.5, 3.4, h - 0.6], laceShade, 3);
    }
    // ちょう結び
    const flop = wave(t + phase, 2) * 0.7;
    chain([[0.6, 0, 24.6], [3.4, 3.4, 28.4 + flop], [2.2, 6, 25.4 + flop], [1, 1, 24.4]], 1.2, 1.2, lace);
    chain([[0.6, 0, 24.6], [2.8, -3.2, 29 + flop], [0.6, -5.4, 27 + flop], [0.4, -1, 25]], 1.2, 1.2, lace);
    chain([[1.4, 1, 24], [4.2, 4.6, 20.5 + flop]], 1, 1, lace);
    part(() => ell([1.6, 0.4, 24.8], 1.8, tongue), true);
  }

  function build(t) {
    const hopA = Math.max(0, wave(t, 2)) * 3, hopB = Math.max(0, wave(t, 2, -0.9)) * 3;
    move([-4, -10, hopB], () => skate(t, 9));
    move([3, 9.5, hopA - 1], () => skate(t, 0));
    twinkle(t, 2, 14, 18, hx("#8fd4ff"));
    twinkle(t, 18, 66, 56, hx("#8fd4ff"));
    twinkle(t, 34, 19, 63, hx("#8fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_ice_skates_iso;
},
function(){
const sport_inline_skates_iso = (() => {
  // インラインスケート　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 41.5; OY = 52; K = 1.08;
  const blue = ramp("#2273dd", 0.55, 0.975), blueD = ramp("#1b4ea8", 0.5), sky = ramp("#7fd4ff", 0.3);
  const black = ramp("#39334f", 0.55), white = ramp("#eef3ff", 0.4), lining = ramp("#2a2238", 0.5);
  const tire = ramp("#ffcb24", 0.48, 0.97), tireD = ramp("#d88a18", 0.45), steel = ramp("#b7c4da", 0.55, 0.96);
  const hole = flat("#1d1530"), yellow = ramp("#ffd43a", 0.45), lace = hx("#f4f7ff"), laceD = hx("#10265c");

  function skate(t, phase) {
    const spin = t / N * Math.PI * 2 * 4 + phase;
    for (const x of [-11.6, -3.8, 4, 11.8]) {
      part(() => rod([x, -2.3, 0], [x, 2.3, 0], 4, 4, tire, (a, b, z, nx, ny, nz) => {
        if (Math.abs(nz) < 0.5) return null;
        const r = Math.hypot(a, b);
        if (r < 1.3) return steel;
        return r < 2.9 && Math.cos((Math.atan2(b, a) + spin) * 3) > 0.25 ? tireD : null;
      }), true);
    }
    // 車輪を支えるフレーム
    part(() => prism(1, -2.9, 2.9, [[-13, 3], [13.5, 3], [11.5, 6.6], [-11.5, 6.6]], black), true);
    for (const x of [-11.6, -3.8, 4, 11.8]) stamp([x, 3.2, 3.6], ["sk"], { s: hx("#dfe8ff"), k: hx("#4c5476") }, 3);
    part(() => {
      box(-12, 9, -5.6, 5.6, 6.6, 9, white);
      cone(9, 0, 6.6, 9, 5.6, 5.6, white);
    }, true);
    part(() => {
      ell([4, 0, 9], [11.2, 6, 8.6], blue, (x, y, z) => {
        if (z < 10.6) return blueD;
        const s = z - 9 - (x - 4) * 0.22;
        return s > 2.6 && s < 4.3 && x < 11 ? sky : null;
      }, 9);
      cone(-5.4, 0, 9, 25, 6.6, 6.2, blue, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return hole;
        const front = Math.abs(Math.atan2(y, x + 5.4)) < 0.52;
        return front && z > 13 ? black : z < 11 ? blueD : null;
      });
    });
    // かかとのブレーキ
    part(() => box(-15, -11, -2.5, 2.5, 4.5, 9.5, black), true);
    // 足首のカフとバックル
    part(() => cone(-5.4, 0, 18.6, 22.4, 7.3, 7.2, black, (x, y, z, nx, ny, nz) => nz > 0.5 ? lining : null), true);
    part(() => cone(-5.4, 0, 24.4, 26.8, 6.8, 7.2, blue, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x + 5.4, y) < 5 ? hole : black) : black), true);
    part(() => box(-6.6, -2.6, 6.2, 8.2, 18.8, 22.2, yellow), true);
    // 甲のストラップと靴ひも
    part(() => ell([3.4, 0, 9], [3.2, 6.6, 9.2], black, null, 13.4), true);
    part(() => box(2.4, 4.8, 4.2, 6.4, 13.4, 15.8, yellow), true);
    for (let z = 12.5; z < 18.5; z += 2.6) {
      line([1.6, -2.6, z + 1], [1.4, 2.8, z + 2.6], lace, 4);
      line([1.6, 2.8, z + 1], [1.4, -2.6, z + 2.6], laceD, 4);
    }
    stamp([-7, 6.8, 14.4], ["..w..", ".www.", "wwwww", ".w.w."], { w: hx("#ffffff") }, 4);
  }

  function build(t) {
    const hopA = Math.max(0, wave(t, 3)) * 2.4, hopB = Math.max(0, wave(t, 3, -1.2)) * 2.4;
    move([-4, -10.5, hopB], () => skate(t, 1));
    move([3, 10, hopA - 1], () => skate(t, 0));
    // 走っている流れ線
    const s = (t % 12) * 0.8;
    for (const [z, len, o] of [[4, 8, 0], [11, 6, 3]]) {
      fly([-21 - s - o, 8, z], [-21 - s - o - len, 8, z], hx("#6f9fe0"));
    }
    twinkle(t, 10, 66, 19, hx("#ffd43a"));
    twinkle(t, 34, 16, 24, hx("#7fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_inline_skates_iso;
},
function(){
const sport_surfboard_stripe_iso = (() => {
  // ストライプサーフボード　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 40; K = 0.91;
  const sea = ramp("#55c8ee", 0.45, 0.985), white = ramp("#f6fbff", 0.35), orange = ramp("#ff9a2e", 0.42);
  const navy = ramp("#1f5fa8", 0.45), rail = ramp("#2f86c4", 0.5), deep = ramp("#1763b8", 0.5);
  const mid = ramp("#2d96dc", 0.42), foam = tones(["#86b4e4", "#bfe0fa", "#e8f7ff", "#ffffff", "#ffffff"]);
  const shine = flat("#ffffff"), stringer = ramp("#8a5a3a", 0.4);
  // 板の表面は揺れても明るさが飛ばないよう、左縁=明・中央=基本・右縁=影の固定色にする
  const faces = r => [2, 3, 1].map(n => [r[0], r[n], r[n], r[n], r[n]]);
  const fSea = faces(sea), fWhite = faces(white), fOrange = faces(orange), fNavy = faces(navy), fWood = faces(stringer);
  const front = p => p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.74;

  function build(t) {
    const rock = wave(t, 2) * 0.055, bob = wave(t, 2, 1.3) * 1.4;
    const outline = [[-5, -27], [5, -27], [9, -19], [11, -5], [10.4, 8], [8, 20], [4, 28.5], [0, 33], [-4, 28.5], [-8, 20], [-10.4, 8], [-11, -5], [-9, -19]];
    const sweep = (t % 24) * 4.2 - 46;
    turn(Ry(rock), [0, 14, -14], () => {
      // 板の向き：長さ方向を右上へ立てかけ、表面を左手前へ向ける
      within(Rx(0.72), [1, -1, 1.5 + bob], () => {
        part(() => prism(1, -2, 0.8, outline, rail), true);
        part(() => prism(1, 0.8, 2.4, outline.map(p => [p[0] * 0.86, p[1] * 0.95 + 0.2]), sea, (x, y, z, nx, ny, nz) => {
          if (ny < 0.5) return rail;
          if (Math.abs(z - x * 0.9 - sweep) < 1.5) return shine;
          const s = x < -5.5 ? 1 : x > 5.5 ? 2 : 0;
          if (Math.abs(x) < 0.55) return fWood[s];
          const v = z - Math.abs(x) * 0.55;
          if (v > 21) return fNavy[s];
          if (v > 18.5) return fWhite[s];
          if (v > 0 && v < 6.5) return fOrange[s];
          if ((v >= 6.5 && v < 9.5) || (v > -3.5 && v <= 0)) return fWhite[s];
          if (v > -9.5 && v < -6.5) return fWhite[s];
          return fSea[s];
        }), true);
      });
    }, [0, 0, 0]);
    // 手前の波：青い水の山、左で巻き込む波頭、ちぎれた白い泡
    const ph = t / N * Math.PI * 4;
    const W = (u, v, z) => [v + z + u / 2, v + z - u / 2, z];
    const water = (x, y, z) => {
      const k = z * 0.9 + Math.sin((x - y) * 0.32 - ph) * 2.2;
      const m = ((k % 5) + 5) % 5;
      return m < 1 ? sea : null;
    };
    chain([W(-23, 28, -7), W(-8, 31, -8), W(8, 30, -8), W(23, 26, -8)], 6.2, 4, deep, water, 2.8);
    chain([W(-19, 27, -3), W(-23, 21, 0), W(-22, 15, 3), W(-18, 12, 5), W(-13, 13, 5)], 5.6, 2.2, mid, water, 1.8);
    chain([W(-14, 27, -2), W(-2, 29, -3), W(10, 28, -4), W(18, 25, -5)], 4.4, 2.4, mid, water, 2);
    for (const [u, v, z, r, i] of [[-13, 13, 6.5, 2.6, 0], [-17.5, 12, 7, 3, 1], [-21.5, 15, 5, 2.4, 2], [-11, 25, 2.5, 2.8, 3], [-6, 27, 2, 2, 4],
      [3, 27, 1.5, 2.6, 5], [7.5, 28, 0.5, 1.8, 6], [16, 25, -0.5, 2.3, 7], [22, 25, -3, 1.6, 8]]) {
      const up = Math.sin(ph + i * 1.4);
      part(() => {
        ell(W(u, v + up * 0.5, z + up * 0.5), r, foam);
        ell(W(u + 2.4, v + 1.2, z - 0.6), r * 0.62, foam);
      });
    }
    // 飛び散るしぶき
    const drop = hx("#3aa4e6"), pale = hx("#7ccbf5");
    for (let i = 0; i < 6; i++) {
      const k = ((t + i * 8) % 24) / 24, side = i < 3 ? -1 : 1;
      const x = 40 + side * (20 + k * (7 + (i % 3) * 2)), y = 66 - Math.sin(k * Math.PI) * (10 + (i % 3) * 4);
      star(x, y, 0, drop);
      marks.push({ rows: null, a: [Math.round(x), Math.round(y), 99], b: [Math.round(x), Math.round(y) + (k < 0.5 ? 1 : 0), 99], color: i % 2 ? drop : pale, tol: 0, free: true });
    }
    twinkle(t, 4, 62, 15, hx("#ffd84a"));
    twinkle(t, 26, 30, 24, hx("#7ccbf5"), 2);
    // 手前の部品から描くと、隠れる画素の計算を省ける
    prims.sort((a, b) => front(b) - front(a));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_surfboard_stripe_iso;
},
function(){
const sport_yoga_mat_iso = (() => {
  // 丸めたヨガマット　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 41; OY = 41; K = 1.01;
  const mat = ramp("#a478dc", 0.5), matD = ramp("#7650ae", 0.5), matL = ramp("#c9a6f2", 0.35);
  const groove = ramp("#4a2c74", 0.45), inner = ramp("#8c63c6", 0.45), strap = ramp("#322c42", 0.55);
  const metal = ramp("#c9d2e4", 0.5, 0.96), shine = ramp("#e8d6ff", 0.2);

  function build(t) {
    const lift = Math.max(0, wave(t, 2)) * 4, sweep = (t % 24) * 3.6 - 24;
    const R = 14.2;
    move([0, 0, lift - 1], () => {
      // 巻いたマット：左手前の端にうず巻き
      part(() => rod([0, -20, 0], [0, 19, 0], R, R, mat, (x, y, z, nx, ny, nz) => {
        const a = Math.atan2(y, x), r = Math.hypot(x, y);
        if (nz > 0.5) {
          if (r < 2.2) return groove;
          const f = ((r - a / (Math.PI * 2) * 4.2) / 4.2 + 8) % 1;
          if (r < R - 0.8 && f < 0.27) return groove;
          return r > R - 1.6 ? matL : f > 0.7 ? mat : inner;
        }
        if (Math.abs(z - 19.5 - sweep + a * 2) < 1.6) return shine;
        if (a > 1.9 && a < 2.02) return groove;
        if (a >= 2.02 && a < 2.3) return matL;
        return ((Math.floor(z) * 7 + Math.floor(a * 14) * 3) % 13 + 13) % 13 === 0 ? matD : null;
      }));
      // 持ち運び用の黒いベルト
      for (const y of [-11.5, 9]) {
        part(() => rod([0, y - 2.4, 0], [0, y + 2.4, 0], R + 0.9, R + 0.9, strap), true);
        stamp([7.2, y + 2.6, 10.6], ["mmm", "m.m", "mmm"], { m: hx("#dfe6f6") }, 5);
      }
      const sag = wave(t, 2, 1) * 0.9;
      chain([[0, -11.5, R], [1, -9, R + 7 + sag], [1, -4, R + 9.6 + sag], [1, 2, R + 9.6 + sag], [1, 6.5, R + 7 + sag], [0, 9, R]], 1.7, 1.7, strap);
      part(() => rod([1, -4.2, R + 9.6 + sag], [1, 2.2, R + 9.6 + sag], 2.5, 2.5, strap), true);
    });
    twinkle(t, 8, 66, 24, hx("#ffd84a"));
    twinkle(t, 24, 14, 28, hx("#c9a6f2"));
    twinkle(t, 38, 62, 62, hx("#c9a6f2"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_yoga_mat_iso;
},
function(){
const sport_kettlebell_blue_iso = (() => {
  // 青いケトルベル　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 47.5; K = 0.93;
  const blue = ramp("#2a7de0", 0.58, 0.988), blueD = ramp("#1a4f9e", 0.55), gold = ramp("#ffd23c", 0.45);
  const navy = ramp("#163a78", 0.45), handle = ramp("#3b95ee", 0.55, 0.985), tape = ramp("#dbe7f8", 0.45);

  function build(t) {
    const k = (t % 24) / 24, up = Math.sin(Math.min(1, k / 0.8) * Math.PI);
    const lift = k < 0.8 ? Math.pow(up, 0.8) * 8 : 0;
    const squash = k >= 0.8 ? Math.sin((k - 0.8) / 0.2 * Math.PI) * 1.4 : 0;
    const R = 19 + squash, H = 18 - squash;
    // 重りの正面（やや上向き）に星の銘板
    const e = [0.66, 0.66, 0.36], el = Math.hypot(...e), n = e.map(v => v / el);
    move([0, 0, lift], () => {
      part(() => ell([0, 0, -squash], [R, R, H], blue, (x, y, z, nx, ny, nz) => {
        if (nz < -0.9) return navy;
        const c = (x * n[0] / R + y * n[1] / R + (z + squash) * n[2] / H);
        if (c > 0.905) return navy;
        if (c > 0.85) return gold;
        return z < -10.5 ? blueD : null;
      }, -13.5 - squash));
      // 持ち手の付け根と握り
      for (const s of [-1, 1]) part(() => rod([s * 7, -s * 7, 9 - squash], [s * 10, -s * 10, 19.5 - squash], 4.6, 3.7, blue), false);
      const loop = curve(26, q => {
        const a = q * Math.PI, h = Math.cos(a) * 10;
        return [h, -h, 19 + Math.sin(a) * 13 - squash];
      });
      chain(loop, 3.7, 3.7, handle);
      const p = [n[0] * R * 1.02, n[1] * R * 1.02, n[2] * H * 1.02 - squash];
      stamp(p, [
        "....w....",
        "...www...",
        "wwwwwwwww",
        ".wwwwwww.",
        "..wwwww..",
        "..ww.ww..",
        ".ww...ww."
      ], { w: hx("#fff3b0") }, 6);
    });
    // 持ち上げる勢いの線
    const c = hx("#5f93d8");
    if (k > 0.05 && k < 0.62) {
      for (const [s, len] of [[-1, 6], [0, 4], [1, 6]]) {
        fly([s * 9 + 9, -s * 9 + 9, -17 + lift * 0.4], [s * 9 + 9, -s * 9 + 9, -17 + lift * 0.4 - len * up], c);
      }
    }
    if (k >= 0.8) {
      for (const s of [-1, 1]) {
        fly([s * 14, -s * 14, -13], [s * 17, -s * 17, -11], c);
        fly([s * 14, -s * 14, -17], [s * 17.5, -s * 17.5, -17], c);
      }
    }
    twinkle(t, 7, 63, 16, hx("#ffd84a"));
    twinkle(t, 31, 17, 22, hx("#8fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_kettlebell_blue_iso;
},
function(){
const sport_archery_target_iso = (() => {
  // アーチェリーの的　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 43; OY = 33; K = 0.95;
  const yellow = ramp("#ffd42e", 0.4), red = ramp("#e2343c", 0.45), blue = ramp("#2f8fe4", 0.45);
  const black = ramp("#37324a", 0.5), white = ramp("#f3f1ea", 0.3), ring = ramp("#8b86a0", 0.4);
  const straw = ramp("#d9a453", 0.55), strawD = ramp("#a9722f", 0.5), wood = ramp("#b77a42", 0.55);
  const shaft = ramp("#e9c27c", 0.45), feather = ramp("#2e7ee8", 0.45), featherL = ramp("#8fd0ff", 0.3);
  const steel = ramp("#c4cee0", 0.5);

  function build(t) {
    // 支える三脚
    part(() => rod([0, -4, 2], [0, -21, -27], 2.4, 2.4, wood), true);
    for (const s of [-1, 1]) part(() => rod([s * 9, -2, -8], [s * 17, 6, -28], 2.6, 2.6, wood), true);
    part(() => rod([-13.4, 2.4, -20], [13.4, 2.4, -20], 1.8, 1.8, wood), true);
    const hitLoop = t % 24;
    const env = 0.3 + 0.7 * Math.max(0, 1 - hitLoop / 17);
    const shake = Math.sin(hitLoop * Math.PI / 2) * env;
    turn(Rx(0.16), [0, 0, 0], () => {
      part(() => rod([0, -4, 0], [0, 3, 0], 22.6, 22.6, straw, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (nz < 0.5) return z % 2.6 < 0.9 ? strawD : null;
        if (r > 21.2) return straw;
        if (r > 16.8) return white;
        if (r > 16) return ring;
        if (r > 12.2) return black;
        if (r > 8.2) return blue;
        if (r > 4.2) return red;
        return yellow;
      }), true);
      // 命中した矢
      const c = [0.5, 3, -0.5];
      turn(mul(Rz(shake * 0.07), Rx(shake * 0.075)), c, () => {
        const d = [-0.34, 0.66, 0.67], l = Math.hypot(...d), u = d.map(v => v / l);
        const at = s => [c[0] + u[0] * s, c[1] + u[1] * s, c[2] + u[2] * s];
        part(() => rod(at(0), at(4), 1.9, 1.3, steel), true);
        part(() => rod(at(3), at(30), 1.15, 1.15, shaft), true);
        part(() => along(at(19), at(31), () => {
          for (let i = 0; i < 3; i++) {
            within(Rz(i * Math.PI * 2 / 3 + 0.5), [0, 0, 0], () => prism(1, -0.6, 0.6, [[0.6, 0], [6.6, 4], [6.6, 12], [0.6, 9.6]], feather,
              (x, y, z) => Math.abs((z - x * 0.6) % 3.4 - 1.2) < 0.55 ? featherL : null));
          }
        }), true);
        part(() => rod(at(30), at(32.5), 1.8, 1.6, red), true);
      });
      // 中心の当たり跡
      if (hitLoop < 6) {
        const r = 4 + hitLoop * 0.8;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + 0.4;
          line([Math.cos(a) * r, 3.4, Math.sin(a) * r], [Math.cos(a) * (r + 1.8), 3.4, Math.sin(a) * (r + 1.8)], hx("#ffffff"), 3);
        }
      }
    });
    twinkle(t, 1, 62, 21, hx("#ffd84a"));
    twinkle(t, 27, 67, 48, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_archery_target_iso;
},
function(){
const sport_gold_trophy_cup_iso = (() => {
  // 優勝トロフィー杯　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 41; K = 0.87;
  const gold = tones(["#8a4a14", "#c47a14", "#f0ab1c", "#ffd23c", "#fff19a"], 0.972);
  const shine = tones(["#f0ab1c", "#ffd23c", "#ffe874", "#fff7bc", "#ffffff"]);
  const inside = ramp("#b8740f", 0.5), insideD = ramp("#7c430e", 0.45), insideL = ramp("#e39c1c", 0.4);
  const black = ramp("#322b44", 0.55, 0.985), red = ramp("#dc2f3f", 0.5, 0.985), redD = ramp("#a3203c", 0.5);

  function build(t) {
    const sweep = -0.9 + (t % 24) / 24 * 4.6;
    const glint = (x, y) => Math.abs(Math.atan2(x, y) - sweep) < 0.13 ? shine : null;
    // 黒い台座（2段）と金の銘板
    part(() => box(-12.5, 12.5, -12.5, 12.5, -29, -21, black, (x, y, z, nx, ny, nz) => {
      const u = ny > 0.5 ? x : nx > 0.5 ? y : 99;
      return Math.abs(u) < 7 && z > -27 && z < -23 ? gold : null;
    }), true);
    part(() => box(-9, 9, -9, 9, -21, -17.5, black), true);
    part(() => {
      cone(0, 0, -17.5, -15, 7, 4.5, gold);
      cone(0, 0, -15, -9, 3.4, 3, gold);
    }, true);
    part(() => ell([0, 0, -8], [5.4, 5.4, 3.2], gold), true);
    part(() => cone(0, 0, -6, -2, 2.8, 5.5, gold), true);
    // 左右の持ち手
    for (const s of [-1, 1]) {
      const h = (r, z) => [s * r * 0.707, -s * r * 0.707, z];
      chain([h(15, 18.5), h(21, 20), h(24.5, 16), h(23, 9), h(18, 4.5), h(12, 3)], 2.3, 2, gold);
    }
    part(() => {
      ell([0, 0, 9], [16, 16, 12], gold, glint, -1e6, 9);
      cone(0, 0, 9, 21, 16, 17.6, gold, glint);
    });
    // ふちと内側
    part(() => cone(0, 0, 21, 24.4, 19, 19.2, gold, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return glint(x, y);
      const r = Math.hypot(x, y);
      if (r > 16.2) return shine;
      if (Math.hypot(x - 4, y - 4) < 13.6) return x + y > 9 ? insideD : inside;
      return r > 13 && x - y < 6 && x - y > -14 ? gold : insideL;
    }), true);
    // 結んだ赤いリボン
    part(() => cone(0, 0, 8.5, 12.5, 16.6, 17.2, red), true);
    const F = (side, out, z) => [(out + side) * 0.707, (out - side) * 0.707, z];
    const flap = wave(t, 2) * 0.9;
    for (const s of [-1, 1]) {
      chain([F(s * 1, 18, 8), F(s * 4, 19, 3 + flap * s), F(s * 6.4, 18.5, -4 + flap * s)], 2, 2.3, redD);
      part(() => {
        ell(F(s * 5.2, 18, 12.4 + flap * 0.4), [3.8, 3.8, 3.4], red);
        ell(F(s * 8, 17, 13.4 + flap * 0.6), [3, 3, 3], red);
      }, true);
      stamp(F(s * 6.4, 20.8, 12.6 + flap * 0.5), ["dd"], { d: hx("#86162f") }, 6);
    }
    part(() => ell(F(0, 19.6, 10.8), 3, red), true);
    twinkle(t, 0, 26, 18, hx("#ffd84a"), 4);
    twinkle(t, 16, 64, 13, hx("#ffd84a"), 4);
    twinkle(t, 32, 16, 52, hx("#ffd84a"), 3);
    twinkle(t, 38, 57, 34, hx("#fff19a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_gold_trophy_cup_iso;
},
function(){
const toy_wooden_horse_iso = (() => {
  // 木馬のゆりかご　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 40; OY = 42.5; K = 0.83;
  const wood = ramp("#d08a45", 0.55), woodD = ramp("#a35f2c", 0.5), woodL = ramp("#eeb66c", 0.4);
  const mane = ramp("#6e3b25", 0.5), red = ramp("#dd3840", 0.48, 0.985), gold = ramp("#ffcb3c", 0.45);
  const eye = { k: hx("#251728"), w: hx("#ffffff") };

  function build(t) {
    const rock = wave(t, 2) * 0.13;
    const grain = (x, y, z) => Math.sin(z * 1.25 + Math.sin(x * 0.24) * 2.6 + y * 0.2) > 0.86 ? woodD : null;
    within(Rz(-0.34), [0, 0, 0], () => turn(Ry(rock), [0, 0, -4], () => {
      // 弓形の揺り脚と横木
      for (const y of [-8.5, 8.5]) {
        chain(curve(20, q => { const x = -25 + q * 50; return [x, y, -23 + (x / 25) * (x / 25) * 9]; }), 2.6, 2.6, woodL);
      }
      for (const x of [-15, 15]) part(() => rod([x, -8.5, -19.8], [x, 8.5, -19.8], 1.5, 1.5, woodD), true);
      // 脚
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        part(() => rod([sx * 13, sy * 8, -20], [sx * 8.5, sy * 4.4, -5], 2.3, 2.9, wood, grain), true);
      }
      // しっぽ
      const sway = wave(t, 2, -0.9) * 2;
      chain([[-13, 0, 0], [-19, 0, 0], [-22 - sway * 0.5, 0, -5], [-22 - sway, 0, -12]], 3.4, 1.8, mane);
      // 胴
      part(() => ell([-1, 0, -3], [15, 8, 8.6], wood, grain), true);
      // 首
      chain([[9, 0, -1], [13, 0, 8], [15, 0, 17]], 5.6, 4.2, wood, grain);
      // 頭と鼻先
      part(() => {
        ell([17.5, 0, 20], [6.8, 5.6, 6], wood, grain);
        chain([[17.5, 0, 20], [25, 0, 15]], 5.2, 3.6, wood, grain);
      }, true);
      part(() => ell([25.4, 0, 14.8], [3.8, 4.2, 3.8], woodL), true);
      for (const s of [-1, 1]) part(() => rod([15.6, s * 3.4, 24], [13.8, s * 4.8, 32], 2.8, 0.3, wood), true);
      // たてがみ
      chain([[19.5, 0, 26.4], [13.6, 0, 26], [9.6, 0, 20], [8, 0, 13], [6, 0, 7]], 2.9, 2.2, mane);
      // 顔
      stamp([19.8, 5.8, 21], [".kk.", "kwkk", "kkkk", ".kk."], eye, 5);
      stamp([27, 3.4, 15.4], ["kk"], eye, 5);
      line([22, 4.2, 12], [26, 3.6, 12.2], hx("#6e3b25"), 4);
      // おもがい（赤い革ひも）
      chain([[23, 4.9, 19.4], [22.6, 5, 13]], 0.9, 0.9, red);
      // にぎり棒
      part(() => rod([15.6, -9.5, 17], [15.6, 9.5, 17], 1.3, 1.3, woodL), true);
      for (const s of [-1, 1]) part(() => ell([15.6, s * 9.6, 17], 2, red), true);
      // 赤い鞍
      part(() => ell([-3.5, 0, -0.5], [8.4, 9.2, 8], red, (x, y, z) => {
        if (z < 1.6) return gold;
        return Math.abs(Math.abs(x + 3.5) - 4.6) < 0.6 ? gold : null;
      }, -0.4), true);
      stamp([-3.5, 9, 3], [".g.", "ggg", ".g."], { g: hx("#ffe06a") }, 5);
    }));
    twinkle(t, 12, 64, 58, hx("#ffd84a"), 2);
    twinkle(t, 2, 20, 22, hx("#ffd84a"));
    twinkle(t, 30, 66, 14, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_horse_iso;
},
function(){
const toy_plush_cat_calico_iso = (() => {
  // 三毛猫ぬいぐるみ　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影：画面x = OX + (x - y)、画面y = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで5段階の明暗を選ぶ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const LEN = size * size;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), out = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5色。影は紫寄り、光はクリーム寄り。gloss を指定すると鏡面の光点が出る
  function ramp(h, dk = 0.5, gloss = 0) {
    const b = rgb(h), D = [50, 20, 68], L = [255, 249, 228];
    const r = [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
    r.g = gloss;
    return r;
  }
  function tones(list, gloss = 0) { const r = list.map(hx); r.g = gloss; return r; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let prims = [], marks = [], stars = [], TM = ID, TT = [0, 0, 0], nid = 0, gid = 0, strong = 0;
  // 子座標 p → M p + T
  function within(M, T, fn) {
    const a = TM, b = TT;
    TT = app(a, b, T); TM = mul(a, M);
    fn();
    TM = a; TT = b;
  }
  function move(v, fn) { within(ID, v, fn); }
  function turn(M, p, fn, v = [0, 0, 0]) {
    const q = app(M, [0, 0, 0], p);
    within(M, [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]], fn);
  }
  // 同じ部品にまとめる（内部に境界線を出さない）。line は手前側の輪郭を強調する
  function part(fn, line) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = line ? 1 : s;
    fn();
    gid = g; strong = s;
  }
  function add(o) {
    o.M = TM; o.t = TT; o.bc = app(TM, TT, o.c); o.id = gid || ++nid; o.h = strong;
    prims.push(o);
  }
  function solid(planes, c, r, mat, pat) { add({ k: 0, pl: planes.flat(), c, r, mat, pat }); }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。axis 0:z方向（点はxy） 1:y方向（点はxz） 2:x方向（点はyz）
  function prism(axis, u0, u1, pts, mat, pat) {
    const to3 = (a, b, u) => axis === 0 ? [a, b, u] : axis === 1 ? [a, u, b] : [u, a, b];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1, planes = [[...to3(0, 0, 1), u1], [...to3(0, 0, -1), -u0]];
    let lo0 = 1e9, hi0 = -1e9, lo1 = 1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l;
      planes.push([...to3(a, b, 0), a * p[0] + b * p[1]]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    solid(planes, to3((lo0 + hi0) / 2, (lo1 + hi1) / 2, (u0 + u1) / 2), Math.hypot(hi0 - lo0, hi1 - lo1, u1 - u0) / 2, mat, pat);
  }
  // z軸まわりの円柱・円すい台
  function cone(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  // 楕円体。zlo / zhi で上下を平らに切れる
  function ell(c, e, mat, pat, zlo = -1e6, zhi = 1e6) {
    add({ k: 2, c, e: Array.isArray(e) ? e : [e, e, e], r: Array.isArray(e) ? Math.max(...e) : e, zlo, zhi, mat, pat });
  }
  // p を原点、p→q を z 軸にした座標系で描く
  function along(p, q, fn) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d), w = d.map(v => v / l);
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    within([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => fn(l));
  }
  // 2点を結ぶ丸棒。pat の z は p からの長さ
  function rod(p, q, r0, r1, mat, pat) { along(p, q, l => cone(0, 0, 0, l, r0, r1, mat, pat)); }
  // 点列に沿って球を並べる（ひも・手足・しっぽ・輪）
  function chain(pts, r0, r1, mat, pat, step) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / (step || Math.max(0.7, Math.min(r0, r1) * 0.55))));
    part(() => {
      for (let j = 0; j <= n; j++) {
        let d = total * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        ell(c, r0 + (r1 - r0) * j / n, typeof mat === "function" ? mat(j / n) : mat, pat);
      }
    });
  }
  function curve(n, fn) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }

  function scr(p) {
    const w = app(TM, TT, p);
    return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) / 2 - w[2]) - 0.5), w[0] + w[1] + w[2]];
  }
  // 表面に貼る小さなドット絵（目や鼻）。手前の部品には隠れる
  function stamp(p, rows, pal, tol = 4, dx = 0, dy = 0) {
    const s = scr(p);
    marks.push({ rows, pal, x: s[0] + dx, y: s[1] + dy, d: s[2] + tol });
  }
  function line(p, q, color, tol = 3, free) { marks.push({ a: scr(p), b: scr(q), color, tol, free }); }
  // 何もない場所にも引く線（風・流れ線など）
  function fly(p, q, color) { line(p, q, color, 3, true); }
  function path(pts, color, tol) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], color, tol); }
  function star(x, y, r, color) { if (r > 0) stars.push([Math.round(x), Math.round(y), r, color || hx("#ffd84a")]); }
  // at コマ目から8コマだけ瞬く星
  function twinkle(t, at, x, y, color, max = 3) {
    const k = (t - at + N) % N;
    if (k < 8) star(x, y, Math.min(max, [1, 2, 3, 3, 3, 2, 1, 1][k]), color);
  }
  function wave(t, cycles, ph = 0) { return Math.sin(t / N * Math.PI * 2 * cycles + ph); }

  const LX = -0.3, LY = 0.55, LZ = 0.78;
  const HL = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
  const HX = (LX + 0.577) / HL, HY = (LY + 0.577) / HL, HZ = (LZ + 0.577) / HL;
  const H = new Float64Array(4); // 交点の距離と法線
  function hit(p, ox, oy, oz, dx, dy, dz) {
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, b = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; b = i; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (b < 0) return false;
      H[0] = hi; H[1] = P[b]; H[2] = P[b + 1]; H[3] = P[b + 2];
      return true;
    }
    if (p.k === 1) {
      let s = 0;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w, C = ux * ux + uy * uy - w * w;
      const D = B * B - A * C;
      if (Math.abs(dz) < 1e-9) {
        if (oz < q[2] || oz > q[3] || D < 0) return false;
        s = (-B + Math.sqrt(D)) / A;
      } else {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const s = za; za = zb; zb = s; }
        if (Math.abs(A) < 1e-9 || D < 0) return false;
        const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
        if (sb >= zb) {
          if (zb < sa || zb < za) return false;
          H[0] = zb; H[1] = 0; H[2] = 0; H[3] = dz > 0 ? 1 : -1;
          return true;
        }
        if (sb < za) return false;
        s = sb;
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.sqrt(x * x + y * y + k * r * k * r) || 1;
      H[0] = s; H[1] = x / l; H[2] = y / l; H[3] = -k * r / l;
      return true;
    }
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], a = dx / e[0], b = dy / e[1], g = dz / e[2];
    const A = a * a + b * b + g * g, B = x * a + y * b + z * g, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const sq = Math.sqrt(D);
    let lo = (-B - sq) / A, hi = (-B + sq) / A, cap = 0;
    if (Math.abs(dz) > 1e-9) {
      let za = (p.zlo - oz) / dz, zb = (p.zhi - oz) / dz, side = 1;
      if (za > zb) { const s = za; za = zb; zb = s; side = -1; }
      if (za > lo) lo = za;
      if (zb < hi) { hi = zb; cap = dz > 0 ? 1 : side; }
    } else if (oz < p.zlo || oz > p.zhi) return false;
    if (hi < lo) return false;
    H[0] = hi;
    if (cap) { H[1] = 0; H[2] = 0; H[3] = cap; return true; }
    const nx = (x + hi * a) / e[0], ny = (y + hi * b) / e[1], nz = (z + hi * g) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    H[1] = nx / l; H[2] = ny / l; H[3] = nz / l;
    return true;
  }

  function cast(p) {
    const M = p.M, t = p.t, bc = p.bc;
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) / 2 - bc[2]);
    const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const far = bc[0] + bc[1] + bc[2] + p.r * 1.74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * size + x;
        if (dep[i] >= far) continue;
        const u = (x + 0.5 - OX) / K, v = (y + 0.5 - OY) / K;
        const ax = v + u / 2 - t[0], ay = v - u / 2 - t[1], az = -t[2];
        const ox = M[0] * ax + M[3] * ay + M[6] * az, oy = M[1] * ax + M[4] * ay + M[7] * az, oz = M[2] * ax + M[5] * ay + M[8] * az;
        if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
        const hs = H[0], hnx = H[1], hny = H[2], hnz = H[3], d = 2 * v + 3 * hs;
        if (d <= dep[i]) continue;
        const nx = M[0] * hnx + M[1] * hny + M[2] * hnz, ny = M[3] * hnx + M[4] * hny + M[5] * hnz, nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
        const r = (p.pat && p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, hnx, hny, hnz)) || p.mat;
        const l = nx * LX + ny * LY + nz * LZ;
        let lv = l > 0.93 ? 4 : l > 0.68 ? 3 : l > 0.24 ? 2 : l > -0.42 ? 1 : 0;
        if (lv === 0 && nz < -0.3) lv = 1; // 下側の照り返し
        dep[i] = d; oid[i] = p.id; hard[i] = p.h; lin[i] = r[0];
        col[i] = r.g && nx * HX + ny * HY + nz * HZ > r.g ? WHITE : r[lv];
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; stars = []; TM = ID; TT = [0, 0, 0]; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); out.fill(0);
    for (const p of prims) cast(p);
    const near = [-1, 1, -size, size];
    for (let i = size; i < LEN - size; i++) {
      if (!col[i]) {
        for (let k = 0; k < 4; k++) if (col[i + near[k]]) { out[i] = OUT; break; }
        continue;
      }
      out[i] = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { out[i] = lin[j]; break; }
      }
    }
    for (const m of marks) {
      if (m.rows) {
        const w = m.rows[0].length, h = m.rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = m.rows[j][k], x = m.x - (w >> 1) + k, y = m.y - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && dep[y * size + x] <= m.d) put(x, y, m.pal[ch]);
        }
      } else {
        const a = m.a, b = m.b, n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (col[y * size + x] ? dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m.tol : m.free) put(x, y, m.color);
        }
      }
    }
    const lit = [];
    for (const [x, y, r, c] of stars) {
      const dot = (i, j, v) => { if (i >= 2 && j >= 2 && i < size - 2 && j < size - 2) { out[j * size + i] = v; lit.push(j * size + i); } };
      dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === 1 ? WHITE : c;
        dot(x - k, y, v); dot(x + k, y, v); dot(x, y - k, v); dot(x, y + k, v);
      }
      if (r > 2) { dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 1, y + 1, c); dot(x + 1, y + 1, c); }
    }
    for (const i of lit) for (const d of near) if (!out[i + d]) out[i + d] = OUT;
    return out.slice();
  }

  OX = 37.5; OY = 40.5; K = 1.02;
  const fur = tones(["#9a86a8", "#c9b9c9", "#f0e6e2", "#fdf8f0", "#ffffff"]);
  const furS = tones(["#8c789c", "#bba9bd", "#e3d6d6", "#f4ece6", "#ffffff"]);
  const tan = ramp("#e8953c", 0.5), tanD = ramp("#d6812e", 0.5);
  const dark = ramp("#4a3a4c", 0.45), darkD = ramp("#3c2e40", 0.45);
  const pink = ramp("#ff94a8", 0.4), red = ramp("#e23446", 0.5, 0.985), gold = ramp("#ffd23c", 0.45);
  const face = { k: hx("#251728"), w: hx("#ffffff"), p: hx("#ff7f98"), m: hx("#7a4a5c") };

  // ぬいぐるみの起毛（小さな斑点）
  const nap = (x, y, z) => ((Math.floor(x * 0.62) * 13 + Math.floor(y * 0.62) * 7 + Math.floor(z * 0.62) * 5) % 9 + 9) % 9 === 0;
  const calico = spots => (x, y, z) => {
    for (const [cx, cy, cz, r, kind] of spots) {
      if (Math.hypot(x - cx, y - cy, z - cz) < r) return kind ? (nap(x, y, z) ? darkD : dark) : (nap(x, y, z) ? tanD : tan);
    }
    return nap(x, y, z) ? furS : fur;
  };

  function build(t) {
    const tilt = wave(t, 1) * 0.11, sway = wave(t, 2);
    const blink = t >= 30 && t < 33;
    within(Rz(-0.55), [0, 0, 0], () => {
      // しっぽ
      chain([[-7, -9, -19], [7, -11, -20], [17, -6, -19], [21 + sway, -3, -12], [20 + sway * 4, -2, -3 + Math.abs(sway)]], 3.9, 3.2,
        q => q > 0.7 ? dark : q > 0.42 ? tan : fur);
      // 胴
      part(() => ell([0, 0, -11], [13.5, 11.5, 13.5], fur, calico([[12, 4, -5, 9, 0], [-12, -2, -13, 9.5, 1], [2, -12, -6, 9, 0]])), true);
      // 後ろ足と前足
      for (const s of [-1, 1]) {
        part(() => ell([s * 11, 6, -21], [5.6, 7, 4.4], fur, calico(s > 0 ? [[13, 2, -18, 5, 1]] : [])), true);
        stamp([s * 11, 12.6, -21], ["p.p", ".p.", "ppp"], face, 4);
        part(() => {
          rod([s * 5, 7.5, -9], [s * 5, 10.5, -20], 3.8, 3.8, fur);
          ell([s * 5, 11, -20.6], [4.3, 4.8, 3.6], fur);
        }, true);
        stamp([s * 5, 15.4, -21], ["m..m"], face, 4);
      }
      turn(Ry(tilt), [0, 0, 0], () => {
        // 耳
        for (const s of [-1, 1]) {
          const c = s < 0 ? tan : dark;
          part(() => rod([s * 9.4, 0, 18], [s * 13.6, 0, 31], 7, 0.6, c), true);
          part(() => rod([s * 10, 3.6, 21], [s * 12.6, 2.2, 28], 3.4, 0.3, pink), false);
        }
        // 頭
        part(() => ell([0, 1, 11], [16.5, 12.6, 12.4], fur, calico([[-11, 6, 21, 11.5, 0], [12, 4, 22, 10.5, 1], [-6, -10, 14, 8, 1]])), true);
        part(() => ell([0, 11.4, 7], [6.4, 3.4, 4.2], fur), false);
        for (const s of [-1, 1]) {
          const p = [s * 6.4, 12.8, 11.6];
          if (blink) stamp(p, ["k...k", ".kkk."], face, 6);
          else stamp(p, [".kk.", "kwkk", "kwkk", "kkkk", ".kk."], face, 6);
          stamp([s * 10, 11.4, 7.4], ["ppp", "ppp"], face, 5);
          line([s * 9, 12.4, 8.4], [s * 19.5, 8, 9.8], hx("#8c789c"), 6);
          line([s * 9, 12.2, 6], [s * 19, 8, 5], hx("#8c789c"), 6);
        }
        stamp([0, 15, 8.8], ["ppp", ".p."], face, 6);
        stamp([0, 14.6, 5.8], [".m.m.", "m.m.m"], face, 6);
        // 額の縫い目
        for (let z = 18; z < 23; z += 2) stamp([0, 1 + 12.6 * Math.sqrt(1 - ((z - 11) / 12.4) ** 2), z], ["m"], face, 5);
      });
      // 赤いリボンと鈴
      for (const s of [-1, 1]) {
        part(() => ell([s * 5, 11.8, -1.2], [4.4, 2.6, 3.2], red), true);
        chain([[s * 1, 12.8, -2], [s * 3.8, 13.8, -7.6]], 1.6, 1.9, red);
      }
      part(() => ell([0, 13, -1.6], 2.4, red), true);
      part(() => ell([0, 14.4, -5.6], 2.2, gold), true);
    });
    twinkle(t, 6, 66, 18, hx("#ff94a8"), 2);
    twinkle(t, 26, 12, 24, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_cat_calico_iso;
}
]);
