window.pixelBatch("9671-iso",[
function(){
const toy_plush_dog_brown_iso = (() => {
  // 子犬ぬいぐるみ　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 39.5; OY = 42; K = 0.99;
  const coat = ramp("#c07c40", 0.52), coatD = ramp("#aa6a34", 0.5), ear = ramp("#8a4e2a", 0.5), earD = ramp("#784020", 0.45);
  const cream = tones(["#a98289", "#d6ad94", "#f6d9ae", "#ffeccc", "#fff8e8"]);
  const creamD = tones(["#98727f", "#c69c88", "#e9c99e", "#f8e0bc", "#fff4de"]);
  const collar = ramp("#2c7fe0", 0.52), gold = ramp("#ffd23c", 0.45), nose = ramp("#3a2a36", 0.5, 0.96);
  const pink = ramp("#ff7d94", 0.4);
  const face = { k: hx("#251728"), w: hx("#ffffff"), p: hx("#ff8d90"), m: hx("#6a3a34") };

  const nap = (x, y, z) => ((Math.floor(x * 0.68) * 11 + Math.floor(y * 0.68) * 5 + Math.floor(z * 0.68) * 7) % 7 + 7) % 7 === 0;
  const woolly = (main, speck) => (x, y, z) => nap(x, y, z) ? speck : main;
  const belly = (x, y, z) => y > 6 && Math.hypot(x, (z + 11) * 0.8) < 8.5 ? (nap(x, y, z) ? creamD : cream) : nap(x, y, z) ? coatD : coat;

  function build(t) {
    const flap = wave(t, 4), wag = wave(t, 6), nod = wave(t, 2) * 0.06;
    const blink = t >= 20 && t < 23;
    within(Rz(-0.55), [0, 0, 0], () => {
      // しっぽ
      chain([[-4, -10, -17], [6, -13, -15], [13 + wag, -11, -9], [15 + wag * 5, -9, -1 - Math.abs(wag)]], 3.8, 2.6, q => q > 0.78 ? cream : coat);
      // 胴
      part(() => ell([0, 0, -11], [13, 11.2, 13], coat, belly), true);
      for (const s of [-1, 1]) {
        part(() => ell([s * 11, 6, -20.6], [5.6, 7.2, 4.6], coat, woolly(coat, coatD)), true);
        part(() => ell([s * 11.4, 11.2, -21.4], [4.4, 3.2, 3.6], cream), false);
        part(() => {
          rod([s * 5, 7, -8], [s * 5, 10.6, -19], 3.8, 3.8, coat, woolly(coat, coatD));
          ell([s * 5, 11.2, -20.4], [4.4, 4.8, 3.8], cream);
        }, true);
        stamp([s * 5, 15.6, -20.6], ["m.m"], face, 4);
      }
      turn(Ry(nod), [0, 0, 0], () => {
        // 頭
        part(() => ell([0, 1, 11.5], [15, 12.4, 12.6], coat, (x, y, z) => {
          if (y > 4 && Math.abs(x) < 2.4 + Math.max(0, 13 - z) * 0.45 && z < 23) return nap(x, y, z) ? creamD : cream;
          return nap(x, y, z) ? coatD : coat;
        }), true);
        // ふさふさの毛束
        for (const [x, z, h] of [[-3, 22.5, 5], [1, 23, 6.6], [5, 22, 4.4]]) part(() => rod([x, 2, z], [x + 1.6, 3, z + h], 2.4, 0.3, coat), false);
        part(() => ell([0, 11.6, 6], [8, 5.2, 5.6], cream), true);
        const tongueDrop = Math.max(0, wave(t, 4, 0.8)) * 1.2;
        part(() => ell([0.4, 15, 0.6 - tongueDrop], [2.8, 2.2, 3.4], pink), true);
        stamp([0.4, 17.2, 0.4 - tongueDrop], ["p", "p"], { p: hx("#d8506e") }, 4);
        part(() => ell([0, 16.6, 8.8], [3.4, 2.2, 2.5], nose), true);
        stamp([0, 16.8, 4.6], ["..m..", "mm.mm"], face, 6);
        for (const s of [-1, 1]) {
          const p = [s * 6.6, 11.8, 13.4];
          if (blink) stamp(p, ["kkkk"], face, 7);
          else stamp(p, [".kk.", "kwkk", "kwkk", "kkkk", ".kk."], face, 7);
          stamp([s * 6.6, 11.4, 18], [s < 0 ? ".mm" : "mm."], face, 6);
          stamp([s * 10.4, 10.8, 8.2], ["pp"], face, 5);
          // 垂れ耳
          const swing = flap * 1.9;
          part(() => {
            chain([[s * 10.6, 0, 21], [s * 15.6, 1, 19], [s * (17.8 + swing * 0.5), 2.4, 11.5], [s * (17.6 + swing), 3.4, 3 + Math.abs(swing) * 0.6]], 3.6, 5.2, ear, woolly(ear, earD));
          }, true);
        }
      });
      // 青い首輪と迷子札
      part(() => cone(0, 1, -1.6, 2.2, 12.2, 11, collar, (x, y, z, nx, ny, nz) => nz > 0.5 ? collar : null), true);
      part(() => ell([0, 13.6, -3.4], [2.8, 1.8, 2.8], gold), true);
      stamp([0, 15.6, -3.4], ["m"], face, 4);
    });
    twinkle(t, 8, 66, 18, hx("#ff94a8"), 2);
    twinkle(t, 32, 12, 16, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_dog_brown_iso;
},
function(){
const toy_toy_car_yellow_iso = (() => {
  // 黄色いミニカー　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 41; OY = 41; K = 0.815;
  const yellow = ramp("#ffc91f", 0.48, 0.978), yellowD = ramp("#e89c12", 0.48), red = ramp("#de3440", 0.5, 0.985);
  const tire = ramp("#3b3450", 0.55), tireL = ramp("#56506e", 0.5), steel = ramp("#cbd5ea", 0.55, 0.96);
  const chrome = ramp("#dfe6f4", 0.55, 0.96), inner = ramp("#6e4a1a", 0.5), lamp = ramp("#fff3a8", 0.25, 0.9);
  const glass = tones(["#4f7fb4", "#78a8d8", "#a8d6f4", "#d4f0ff", "#ffffff"]), white = ramp("#fff8ec", 0.35);

  function wheel(x, y, spin) {
    part(() => rod([x, y - 3.4, -7], [x, y + 3.4, -7], 8.4, 8.4, tire, (a, b, z, nx, ny, nz) => {
      if (Math.abs(nz) < 0.5) return Math.sin(Math.atan2(b, a) * 9 + spin * 2) > 0.45 ? tireL : null;
      const r = Math.hypot(a, b), q = Math.atan2(b, a) + spin;
      if (r < 1.7) return yellow;
      if (r < 4.8) return Math.cos(q * 3) > 0.55 ? tireL : steel;
      return r > 6.2 && r < 7 ? tireL : null;
    }), true);
  }

  function build(t) {
    const spin = t / N * Math.PI * 2 * 4;
    const jump = Math.abs(wave(t, 2)) * 2.4;
    for (const x of [-14, 14]) for (const y of [-11.5, 12.5]) wheel(x, y, spin);
    move([0, 0, jump - 1], () => {
      // 車体
      part(() => prism(1, -10.5, 10.5, [[-22, -7], [21, -7], [24, -3], [23, 3], [19, 5.4], [-20, 5.4], [-23.5, 1]], yellow, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && x > -12 && x < 5 && Math.abs(y) < 8) return inner;
        if (ny > 0.5 && z > -1.6 && z < 0.6) return white;
        if (ny > 0.5 && z < -4.5) return yellowD;
        return null;
      }), true);
      part(() => ell([12.5, 0, 4.4], [11, 10, 5.4], yellow, (x, y) => Math.abs(y) < 1.5 ? white : null, 4.4), false);
      part(() => ell([-16, 0, 4.4], [7.4, 10, 5], yellow, null, 4.4), false);
      // ドアの線と丸い番号章
      line([-6, 10.8, 5], [-6, 10.8, -3.6], hx("#b86a0c"), 3);
      line([4, 10.8, 5], [4, 10.8, -3.6], hx("#b86a0c"), 3);
      stamp([-1, 10.8, 0], ["..r..", "rrrrr", ".rrr.", ".r.r."], { r: hx("#de3440") }, 4);
      // 赤いシート
      for (const y of [-7.6, 1.2]) {
        part(() => {
          box(-11, -7, y, y + 6.4, 5, 14.6, red);
          ell([-9, y + 3.2, 14.6], [2, 3.2, 2.2], red);
        }, true);
        part(() => box(-7, -1.6, y, y + 6.4, 4.4, 7.4, red), true);
      }
      // ハンドル
      part(() => rod([4.4, 4.4, 4.5], [1.6, 4.4, 10], 0.9, 0.9, tire), true);
      chain(curve(16, q => { const a = q * Math.PI * 2; return [1.4 + Math.sin(a) * 1.4, 4.4 + Math.cos(a) * 3.8, 10.4 + Math.sin(a) * 3.2]; }), 1.1, 1.1, tire);
      // 風よけガラス
      part(() => within(Ry(-0.32), [6.6, 0, 5], () => box(-0.6, 0.6, -9, 9, 0, 9, glass, (x, y, z) => {
        const d = y * 0.7 - z;
        return (d > -2 && d < 0) || (d > -6 && d < -5) ? flat("#ffffff") : null;
      })), true);
      chain([[6.6, -9.8, 5], [3.8, -9.8, 14], [3.8, 9.8, 14], [6.6, 9.8, 5]], 1.1, 1.1, chrome);
      // 前面：ライト・グリル・バンパー
      for (const y of [-6.6, 6.6]) {
        part(() => ell([22.6, y, 1.2], [2.6, 3, 3], chrome), true);
        part(() => ell([24, y, 1.2], [1.8, 2.1, 2.1], lamp), false);
      }
      for (const z of [-2.6, -0.6, 1.4]) line([24.4, -2.4, z], [24.4, 2.4, z], hx("#a8660c"), 4);
      part(() => rod([24.4, -11, -5.4], [24.4, 11, -5.4], 2.1, 2.1, chrome), true);
      part(() => rod([-23.4, -10, -4.6], [-23.4, 10, -4.6], 1.8, 1.8, chrome), true);
      // タイヤを覆うフェンダー
      for (const x of [-14, 14]) for (const y of [-11.5, 13]) {
        chain(curve(14, q => { const a = 0.22 + q * (Math.PI - 0.44); return [x + Math.cos(a) * 10, y, -7 + Math.sin(a) * 10]; }), 1.9, 1.9, yellow);
      }
    });
    // 走る勢いの線と土ぼこり
    const s = (t % 12) * 1.1, c = hx("#8a96c0");
    for (const [y, z, len, o] of [[10, 3, 9, 0], [6, 11, 6, 4], [12, -4, 7, 2]]) fly([-26 - (s + o) % 12 * 0.6, y, z], [-26 - (s + o) % 12 * 0.6 - len * 0.6, y, z], c);
    const puff = (t % 12) / 12;
    if (puff < 0.7) part(() => ell([-24 - puff * 8, 8, -12 + puff * 4], 2.8 - puff * 2.6, flat("#cfd6ea")));
    twinkle(t, 14, 62, 27, hx("#ffd84a"));
    twinkle(t, 38, 24, 26, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_car_yellow_iso;
},
function(){
const toy_marbles_bag_iso = (() => {
  // ビー玉の集まり　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 44; K = 0.9;
  // ガラス玉の色：本体・影側の縁・透過で明るくなる底・中の渦
  const glass = (body, rim, caustic, swirl) => ({ body: ramp(body, 0.55), rim: ramp(rim, 0.45), lite: ramp(caustic, 0.3), swirl: ramp(swirl, 0.3) });
  const green = glass("#19b06a", "#0c6a50", "#7df0a8", "#f4ff9a");
  const blue = glass("#2b74e8", "#1a3f9e", "#7cd4ff", "#ffffff");
  const red = glass("#e0334a", "#8c1a3c", "#ff8f8a", "#ffe9a8");
  const yellow = glass("#f6b820", "#b0650f", "#ffe874", "#e8412e");
  const cyan = glass("#18b4cc", "#0d6c8c", "#8ff5ee", "#fff7c0");

  function marble(c, R, m, spin, lean) {
    const cs = Math.cos(spin), sn = Math.sin(spin);
    part(() => ell(c, R, m.body, (x, y, z, nx, ny, nz) => {
      const front = (nx + ny + nz) * 0.577;
      if (front < 0.45) return nx * 0.6 - nz * 0.6 > 0.2 ? m.body : m.rim;
      // 画面上の横(a)と縦(b)で渦を描く
      const a0 = (nx - ny) * 0.707, b0 = (2 * nz - nx - ny) * 0.408;
      const a = a0 * cs - b0 * sn, b = a0 * sn + b0 * cs, d = Math.hypot(a, b);
      if (d < 0.66) {
        const w = Math.sin(Math.atan2(b, a) * 2 + d * 8.5 + lean);
        if (w > 0.72) return m.swirl;
        if (w > 0.38 && d < 0.5) return m.lite;
      }
      if (b0 < -0.5 + Math.abs(a0) * 0.45) return m.lite;
      return null;
    }), true);
    const q = (u, v) => {
      const d = [u * 0.707 - v * 0.408 + 0.577 * 0.72, -u * 0.707 - v * 0.408 + 0.577 * 0.72, v * 0.816 + 0.577 * 0.72];
      const l = Math.hypot(...d);
      return d.map((n, i) => c[i] + n / l * R);
    };
    stamp(q(-0.4, 0.45), ["ww.", "www", "ww."], { w: hx("#ffffff") }, 4);
    stamp(q(0.42, -0.42), ["w"], { w: hx("#ffffff") }, 4);
  }

  function build(t) {
    const S = (u, v, z) => [v + z + u / 2, v + z - u / 2, z];
    const roll = wave(t, 1), ph = t / N * Math.PI * 2;
    const hop = k => Math.max(0, Math.sin(ph * 2 - k)) * 2.6;
    marble(S(0.5, -17 - hop(0), 0), 13.2, green, 0.3 + ph, 0);
    marble(S(-18.5 + roll, -5 - hop(1.3), 0), 13, blue, -ph, 1.6);
    marble(S(18.5 - roll, -4 - hop(2.6), 0), 13, red, ph + 2, 3);
    marble(S(-9.5 + roll * 1.4, 12.5, 0), 13.4, yellow, roll * 1.3 + 0.6, 4.2);
    marble(S(14 - roll * 0.6, 15.5 - hop(3.9) * 0.7, 0), 11, cyan, -ph * 2 + 1, 2.2);
    twinkle(t, 3, 14, 24, hx("#8fd4ff"));
    twinkle(t, 15, 65, 24, hx("#ffd84a"));
    twinkle(t, 27, 52, 8, hx("#8ff5a8"), 2);
    twinkle(t, 39, 15, 66, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_marbles_bag_iso;
},
function(){
const toy_windmill_stick_iso = (() => {
  // 赤い風車おもちゃ　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 42; K = 0.82;
  const red = ramp("#e43440", 0.48), redB = ramp("#ff8288", 0.4);
  const white = tones(["#8f8ab0", "#bdbbd8", "#e9e9f6", "#fbfbff", "#ffffff"]);
  const whiteB = tones(["#7d789e", "#a7a4c6", "#cfd0e8", "#e4e5f4", "#f4f4fc"]);
  const wood = ramp("#c98a4c", 0.55), woodD = ramp("#9a5e30", 0.45), gold = ramp("#ffd23c", 0.45, 0.965);

  function build(t) {
    const spin = 0.52 - t / N * Math.PI * 4;
    const sway = wave(t, 2) * 0.03;
    turn(Ry(sway), [0, 0, -34], () => {
      // 木の棒と持ち手の巻き
      part(() => rod([0, -3, -35], [0, -3, 7], 2.7, 2.5, wood, (x, y, z) => Math.sin(z * 0.7 + Math.atan2(y, x) * 2) > 0.9 ? woodD : null), true);
      part(() => rod([0, -3, -33], [0, -3, -24], 3.3, 3.3, red, (x, y, z) => z % 3 < 1.1 ? white : null), true);
      part(() => ell([0, -3, -35.5], 3.2, red), true);
      // 四枚の羽根（外側の面と、中心へ折り返した裏面）
      within(Rz(-0.42), [0, 0, 9], () => {
        const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
        for (let i = 0; i < 4; i++) {
          const a = spin + i * Math.PI / 2, main = i % 2 ? white : red, back = i % 2 ? whiteB : redB;
          part(() => prism(1, -0.8 + i * 0.05, 0.6 + i * 0.05, [[0, 0], P(a, 31), P(a + 0.42, 30), P(a + 0.86, 25.5), P(a + 1.32, 17)], main), true);
          part(() => prism(1, 0.9, 2.3 + i * 0.05, [[0, 0], P(a, 31), P(a + 0.4, 22), P(a + 0.72, 10)], back), true);
          line([0, 2.6, 0], [Math.cos(a) * 29, 2.6, Math.sin(a) * 29], i % 2 ? hx("#9d9ac0") : hx("#a81c36"), 2);
        }
        part(() => ell([0, 3.2, 0], [4, 3.4, 4], gold), true);
        part(() => ell([0, 6.4, 0], 1.7, gold), true);
      });
    });
    // 流れる風
    const c = hx("#5aa6e0"), k = (t % 16) / 16;
    for (const [x, y, len, o] of [[54, 52, 8, 0], [53, 60, 10, 0.35], [8, 56, 8, 0.6], [12, 64, 11, 0.15]]) {
      const p = (k + o) % 1, x0 = Math.round(x + p * 9), n = Math.max(1, Math.round(len * Math.sin(p * Math.PI)));
      marks.push({ a: [x0, y, 99], b: [x0 + n, y, 99], color: c, tol: 0, free: true });
      marks.push({ a: [x0 + n + 1, y - 1, 99], b: [x0 + n + 2, y - 1, 99], color: c, tol: 0, free: true });
    }
    twinkle(t, 5, 63, 13, hx("#ffd84a"));
    twinkle(t, 29, 14, 20, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_windmill_stick_iso;
},
function(){
const toy_stacking_rings_iso = (() => {
  // 輪投げ積みリング　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 36; K = 0.78;
  const red = ramp("#e4343e", 0.5, 0.972), orange = ramp("#ff8a1e", 0.48, 0.972), yellow = ramp("#ffd21e", 0.45, 0.972);
  const green = ramp("#2fb553", 0.5, 0.972), blue = ramp("#2a80e8", 0.52, 0.972);
  const wood = ramp("#d99a56", 0.52), woodD = ramp("#aa6c34", 0.48), knob = ramp("#e6ab64", 0.52, 0.975);

  function ring(z, R, r, mat) {
    chain(curve(30, q => { const a = q * Math.PI * 2; return [Math.cos(a) * R, Math.sin(a) * R, z]; }), r, r, mat, null, 2.1);
  }

  function build(t) {
    const k = t % 24;
    const hop = k < 16 ? Math.sin(k / 16 * Math.PI) * 6.5 : 0;
    const press = k >= 16 && k < 20 ? Math.sin((k - 16) / 4 * Math.PI) * 1 : 0;
    // 木の台（面取りした丸板）
    part(() => {
      cone(0, 0, -33, -28, 25.5, 25.5, wood, (x, y, z, nx, ny, nz) => nz < 0.5 && z < -31.4 ? woodD : null);
      cone(0, 0, -28, -26, 25.5, 23.5, wood, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 21.6) < 0.6 ? woodD : null);
    }, true);
    part(() => rod([0, 0, -27], [0, 0, 27], 3.3, 3.3, wood), true);
    ring(-20.2, 15.4, 5.8, red);
    ring(-9.6 - press * 0.7, 13.8, 5.2, orange);
    ring(-0.6 - press, 12.2, 4.8, yellow);
    ring(7.8 - press * 1.2, 10.6, 4.3, green);
    ring(15.6 + hop - press * 1.3, 9, 3.9, blue);
    part(() => {
      ell([0, 0, 29], [6.6, 6.6, 6.2], knob);
      cone(0, 0, 22.8, 25, 3.6, 4.6, knob);
    }, true);
    // 跳ねたリングの勢い
    if (k > 2 && k < 12) {
      const c = hx("#5aa6e0");
      for (const s of [-1, 1]) {
        fly([s * 11, -s * 11, 14 + hop * 0.4], [s * 14, -s * 14, 13 + hop * 0.4], c);
        fly([s * 10.5, -s * 10.5, 19 + hop * 0.5], [s * 13.5, -s * 13.5, 20 + hop * 0.5], c);
      }
    }
    twinkle(t, 14, 12, 48, hx("#ffd84a"), 4);
    twinkle(t, 34, 64, 24, hx("#ffd84a"));
    twinkle(t, 44, 18, 20, hx("#ff94a8"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_stacking_rings_iso;
},
function(){
const toy_spring_clown_iso = (() => {
  // バネ飛び出しピエロ　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 42; OY = 40.5; K = 0.75;
  const red = ramp("#dc2c3c", 0.5), gold = ramp("#ffcb28", 0.45), yellow = ramp("#ffdc40", 0.4);
  const inside = flat("#3c1c34"), skin = ramp("#ffdfc8", 0.38), blue = ramp("#2e7ee6", 0.5), white = ramp("#f4f6ff", 0.35);
  const orange = ramp("#ff7a22", 0.48), nose = ramp("#ee2c3c", 0.45, 0.93), steel = ramp("#c2cce2", 0.6, 0.95);
  const face = { k: hx("#251728"), w: hx("#ffffff"), r: hx("#d8243c"), p: hx("#ff8c94"), b: hx("#3560c8") };

  // 面の上の五角の星（中心からの横 a・縦 b）
  function inStar(a, b, R) {
    const d = Math.hypot(a, b), q = Math.atan2(a, b), s = Math.PI * 2 / 5;
    const m = Math.abs((((q % s) + s) % s) - s / 2) / (s / 2);
    return d < R * (0.46 + 0.54 * Math.pow(m, 1.5));
  }

  function build(t) {
    const boing = Math.sin(t / N * Math.PI * 2 * 3);
    const zt = 1.5 + boing * 5.5, sway = wave(t, 2) * 3;
    // 箱
    part(() => box(-15, 15, -15, 15, -31, -8, red, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 12.6 && Math.abs(y) < 12.6 ? inside : gold;
      const a = ny > 0.5 ? x : y;
      if (Math.abs(a) > 12.8 || z > -10.4 || z < -28.6) return gold;
      return inStar(a, z + 19.5, 8.2) ? yellow : null;
    }), true);
    // 開いた蓋（奥の辺を軸に後ろへ倒す）
    within(Ry(-1.98), [-15.5, 0, -8], () => part(() => box(0, 30, -15, 15, -1.6, 1.6, red, (x, y, z, nx, ny, nz) => {
      if (x < 2.4 || x > 27.6 || Math.abs(y) > 12.6) return gold;
      return nz < -0.5 && inStar(y, x - 20, 7) ? yellow : null;
    }), true));
    // バネ
    const top = [sway * 0.5, -sway * 0.5, zt];
    chain(curve(72, q => {
      const a = q * Math.PI * 2 * 4;
      return [Math.cos(a) * 6.6 + top[0] * q, Math.sin(a) * 6.6 + top[1] * q, -9 + (zt + 9) * q];
    }), 1.35, 1.35, steel, null, 1.1);
    // ピエロ（正面は手前向き）
    const F = (side, out, z) => [top[0] + (out + side) * 0.707, top[1] + (out - side) * 0.707, z];
    part(() => ell(F(0, 0, zt + 3), [7, 7, 5], blue, (x, y, z) => ((Math.floor((z - zt) / 2.4)) % 2 ? white : null)), true);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + 0.35;
      part(() => ell([top[0] + Math.cos(a) * 8.4, top[1] + Math.sin(a) * 8.4, zt + 6], [3.6, 3.6, 2.8], i % 2 ? white : yellow), true);
    }
    const hz = zt + 15.5;
    for (const s of [-1, 1]) {
      part(() => {
        ell(F(s * 10, -1, hz + 1), 4.6, orange);
        ell(F(s * 11.4, -0.5, hz - 3), 3.4, orange);
        ell(F(s * 10.4, -1.5, hz + 5), 3.2, orange);
      }, true);
      part(() => ell(F(s * 8.5, 9, zt + 7.5), 2.6, skin), true);
    }
    part(() => ell(F(0, 0, hz), [9.6, 9.6, 9.4], skin), true);
    const on = (side, z) => F(side, Math.sqrt(Math.max(0, 92 - side * side - z * z)) + 0.2, hz + z);
    for (const s of [-1, 1]) {
      stamp(on(s * 4, 1.6), [".b.", "bbb", "wkk", "kkk"], face, 6);
      stamp(on(s * 6, -2.6), ["pp", "pp"], face, 5);
    }
    stamp(on(0, -5), ["r.....r", "rwwwwwr", ".rrrrr."], face, 6);
    part(() => ell(F(0, 10.4, hz - 1), 2.7, nose), true);
    // とんがり帽子
    const tip = F(sway * 0.8, 1, hz + 20);
    part(() => rod(F(0, 0, hz + 7), tip, 7.4, 1, blue, (x, y, z) => ((z + Math.atan2(y, x) * 1.9 + 40) % 6) < 2.4 ? yellow : null), true);
    part(() => ell(F(0, 0, hz + 7.4), [8.2, 8.2, 1.6], red), true);
    part(() => ell(tip, 3.4, nose), true);
    twinkle(t, 2, 12, 30, hx("#ffd84a"));
    twinkle(t, 18, 66, 22, hx("#ff94a8"));
    twinkle(t, 34, 18, 14, hx("#7fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_spring_clown_iso;
},
function(){
const play_board_pawn_set_iso = (() => {
  // ゲームコマ四色　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 58; K = 0.9;
  const colors = [ramp("#e4303e", 0.52, 0.962), ramp("#2a7ae6", 0.54, 0.962), ramp("#ffcb1c", 0.46, 0.962), ramp("#2cb050", 0.52, 0.962)];

  function pawn(m, lift, sq) {
    const h = 1 - sq * 0.16, w = 1 + sq * 0.14;
    move([0, 0, lift], () => {
      part(() => {
        cone(0, 0, 0, 3 * h, 6.6 * w, 6.6 * w, m);
        cone(0, 0, 3 * h, 5 * h, 6.6 * w, 4.9 * w, m);
      }, true);
      part(() => cone(0, 0, 5 * h, 21 * h, 4.9 * w, 2.3, m), true);
      part(() => ell([0, 0, 21.4 * h], [4.8 * w, 4.8 * w, 1.6], m), true);
      part(() => ell([0, 0, 28 * h], [6.1 * w, 6.1 * w, 6.1 * h], m), true);
      stamp([0.4, 3.8, 31 * h], ["ww", "w."], { w: hx("#ffffff") }, 6);
    });
  }

  function build(t) {
    for (let i = 0; i < 4; i++) {
      const k = (t - i * 12 + N) % N;
      const lift = k < 10 ? Math.sin(k / 10 * Math.PI) * 13 : 0;
      const sq = k >= 10 && k < 13 ? [1, 0.7, 0.3][k - 10] : k >= 46 ? 0.6 : 0;
      const s = i - 1.5;
      move([s * 10.6, -s * 5.6, 0], () => {
        pawn(colors[i], lift, sq);
        if (lift > 4) {
          const c = hx("#8a90bc");
          fly([-3, 3, lift - 6], [-3, 3, lift - 2], c);
          fly([3, -3, lift - 6], [3, -3, lift - 2], c);
        }
        if (k >= 10 && k < 14) {
          const c = hx("#b08a6a"), d = 4.8 + (k - 10) * 0.4;
          fly([-d, d, 1], [-d - 1, d + 1, 2.2], c);
          fly([d, -d, 1], [d + 1, -d - 1, 2.2], c);
        }
      });
    }
    twinkle(t, 9, 12, 20, hx("#ffd84a"), 2);
    twinkle(t, 33, 66, 24, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_board_pawn_set_iso;
},
function(){
const play_card_spade_ace_iso = (() => {
  // スペードのカード　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 40; K = 1.05;
  const paper = tones(["#8d8ab2", "#c3c4df", "#fbfaf3", "#fffef8", "#ffffff"]);
  const edge = tones(["#6c6894", "#9d9cc2", "#c8c9e4", "#e0e1f2", "#f2f3fc"]);
  const ink = flat("#2c2548"), inkL = flat("#52478a"), inkH = flat("#8f86c8");
  const shine = flat("#dff0ff"), inkS = flat("#b8b0ea"), back = ramp("#4658b8", 0.5);

  // スペード：とがった先端・下の二つの丸み・裾の広がる軸
  function spade(x, y) {
    const a = Math.abs(x);
    if (y >= -0.08 && y <= 1.24) return a <= 1.04 * Math.pow((1.24 - y) / 1.32, 0.92);
    if (y < -0.08 && Math.hypot(a - 0.52, y + 0.12) <= 0.52) return true;
    if (y < -0.08 && y > -0.4 && a < 0.52) return true;
    return y <= -0.4 && y > -1.22 && a < 0.09 + (-0.4 - y) * 0.6;
  }

  function build(t) {
    const yaw = -0.36 + wave(t, 1) * 0.12, roll = wave(t, 2, 0.8) * 0.045, bob = wave(t, 2) * 1.6;
    const sweep = (t % 24) * 4.6 - 52;
    const pts = [[-15, -23], [-14, -24.6], [-12, -25.6], [12, -25.6], [14, -24.6], [15, -23], [15, 23], [14, 24.6], [12, 25.6], [-12, 25.6], [-14, 24.6], [-15, 23]];
    move([0, 0, bob], () => within(Rz(yaw), [0, 0, 0], () => turn(Ry(roll), [0, 0, -25], () => {
      part(() => prism(1, -2, 2, pts, edge, (x, y, z, nx, ny, nz) => {
        if (ny < 0.9) return null;
        const shining = Math.abs(x + z - sweep) < 2.6;
        const corner = x < 0 ? spade((x + 10.4) / 3.2, (z - 19.2) / 3.4) : spade((10.4 - x) / 3.2, (-19.2 - z) / 3.4);
        if (corner) return ink;
        if (spade(x / 10, (z + 0.2) / 11.4)) {
          if (shining) return inkS;
          const g = -x * 0.6 + z;
          return g > 8 ? inkH : g > 2 ? inkL : ink;
        }
        return shining ? shine : paper;
      }), true);
      // ハイライトの点
      stamp([-2.6, 2.4, 3.6], [".w", "ww", "w."], { w: hx("#ffffff") }, 6);
    })));
    twinkle(t, 6, 64, 18, hx("#ffd84a"), 4);
    twinkle(t, 22, 14, 56, hx("#b8b0ea"));
    twinkle(t, 38, 60, 61, hx("#ffd84a"), 2);
    twinkle(t, 14, 18, 13, hx("#8fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_spade_ace_iso;
},
function(){
const play_card_heart_ace_iso = (() => {
  // ハートのカード　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 40; OY = 41; K = 1.06;
  const paper = tones(["#8d8ab2", "#c3c4df", "#fbfaf3", "#fffef8", "#ffffff"]);
  const edge = tones(["#9a6a84", "#c49aae", "#ecc8cc", "#f8e2e0", "#fff2ee"]);
  const red = flat("#e0263e"), redL = flat("#ff5a64"), redH = flat("#ff9c98"), redD = flat("#a81038");
  const shine = flat("#fff0c8"), redS = flat("#ffc4bc");

  // ハート：上の二つの丸みと、下にとがる先端
  function heart(x, y) {
    const a = Math.abs(x);
    if (Math.hypot(a - 0.5, y - 0.36) <= 0.57) return true;
    return y <= 0.36 && y >= -1.14 && a <= 1.07 * Math.pow((y + 1.14) / 1.5, 0.88);
  }

  function build(t) {
    const k = (t % 24) / 24;
    const lift = k < 0.75 ? Math.sin(k / 0.75 * Math.PI) * 4.2 : 0;
    const squash = k >= 0.75 ? Math.sin((k - 0.75) * 4 * Math.PI) * 0.05 : 0;
    const roll = wave(t, 1) * 0.085, pulse = 1 + Math.max(0, wave(t, 4)) * 0.09;
    const sweep = (t % 24) * 4.6 - 52;
    const H = 25 * (1 - squash), W = 15 * (1 + squash);
    const pts = [[-W, -H + 2.6], [-W + 1, -H + 1], [-W + 3, -H], [W - 3, -H], [W - 1, -H + 1], [W, -H + 2.6],
      [W, H - 2.6], [W - 1, H - 1], [W - 3, H], [-W + 3, H], [-W + 1, H - 1], [-W, H - 2.6]];
    move([0, 0, lift - 1], () => within(Rz(-0.42), [0, 0, 0], () => turn(Ry(roll), [0, 0, -H], () => {
      part(() => prism(1, -2, 2, pts, edge, (x, y, z, nx, ny, nz) => {
        if (ny < 0.9) return null;
        const shining = Math.abs(x + z - sweep) < 2.6;
        const corner = x < 0 ? heart((x + 10.2) / 3, (z - 19) / 3) : heart((10.2 - x) / 3, (-19 - z) / 3);
        if (corner) return red;
        const hxp = x / (9.6 * pulse), hy = (z + 0.4) / (10.4 * pulse);
        if (heart(hxp, hy)) {
          if (shining) return redS;
          if (!heart((hxp - 0.13) / 0.9, (hy + 0.13) / 0.9)) return redD;
          const g = -hxp + hy;
          return g > 1.05 ? redH : g > 0.2 ? redL : red;
        }
        return shining ? shine : paper;
      }), true);
      stamp([-4.6 * pulse, 2.4, 4.4 * pulse], [".ww", "ww.", "w.."], { w: hx("#ffffff") }, 6);
    })));
    twinkle(t, 3, 65, 17, hx("#ff6a7c"), 4);
    twinkle(t, 15, 13, 52, hx("#ffd84a"));
    twinkle(t, 27, 62, 59, hx("#ff6a7c"), 2);
    twinkle(t, 39, 17, 14, hx("#ffd84a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_heart_ace_iso;
},
function(){
const play_darts_three_iso = (() => {
  // 三本のダーツ矢　12fps・48コマ（2:1アイソメトリック立体）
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

  OX = 43.5; OY = 40; K = 0.875;
  const red = ramp("#e4303e", 0.5), redL = ramp("#ff8a80", 0.3), blue = ramp("#2a7ae6", 0.52), blueL = ramp("#84ceff", 0.3);
  const yellow = ramp("#ffcb1c", 0.46), yellowL = ramp("#fff09a", 0.25);
  const silver = ramp("#c6d0e6", 0.6, 0.95), silverD = ramp("#7a84a6", 0.55), dark = ramp("#4a4262", 0.55);
  const tipC = ramp("#aab4cc", 0.55);

  const D = [0.307, -0.768, 0.563]; // 矢先から羽根への向き
  function dart(origin, main, stripe, glintAt, t) {
    const at = s => [origin[0] + D[0] * s, origin[1] + D[1] * s, origin[2] + D[2] * s];
    part(() => rod(at(0), at(12), 0.55, 1.5, tipC), true);
    part(() => rod(at(11), at(14), 1.8, 2.8, silver), true);
    part(() => rod(at(14), at(27), 2.9, 2.9, silver, (x, y, z) => (z % 3.2) < 1.1 ? silverD : null), true);
    part(() => rod(at(27), at(29), 2.4, 1.6, silver), true);
    part(() => rod(at(29), at(39), 1.35, 1.35, dark), true);
    part(() => along(at(35), at(51), () => {
      for (let i = 0; i < 4; i++) {
        within(Rz(i * Math.PI / 2 + 0.62), [0, 0, 0], () => part(() => prism(1, -0.65, 0.65,
          [[0.5, 0], [6.8, 7], [7.3, 14.4], [0.5, 16]], main,
          (x, y, z) => Math.abs(z - x * 0.75 - 7.5) < 1.5 ? stripe : null), true));
      }
    }), true);
    // 矢先のきらめき
    const p = at(1), sx = OX + K * (p[0] - p[1]), sy = OY + K * ((p[0] + p[1]) / 2 - p[2]);
    twinkle(t, glintAt, sx, sy, hx("#ffd84a"), 4);
    const gz = ((t - glintAt - 2 + N) % N) * 3.4;
    if (gz < 30) line(at(gz), at(gz + 5), hx("#ffffff"), 4);
  }

  function build(t) {
    const g = 13.2;
    const bob = i => wave(t, 2, -i * 1.5) * 1.3;
    const place = (i, s) => [-10 + i * 1.1 * g + D[0] * s, 25 + i * 0.5 * g + D[1] * s, -17 + D[2] * s];
    [[-1, red, redL, 0], [0, blue, blueL, 16], [1, yellow, yellowL, 32]].forEach(([i, m, s, at]) => {
      const b = bob(i);
      dart(place(i, b), m, s, at, t);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_darts_three_iso;
}
]);
