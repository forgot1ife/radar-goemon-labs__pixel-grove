window.pixelBatch("9811-iso",[
function(){
const gui_skull_danger_iso = (() => {
  // 危険ドクロ警告　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 39, OY = 40;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("28060e");
  const redOn = ramp("6a0818 a80c20 ec2430 ff6050 ffc0a0");
  const redOff = ramp("3c0614 5c0a1c 941428 bc2830 e86858");
  const back = ramp("14040c 2a0814 48101e 681828 8c2c38");
  const backOn = ramp("2a0610 4c0c1a 781424 a01c2c c83c40");
  const bone = ramp("6c5870 a8948c dcccb4 fcf2dc fffefa");
  const hole = flat("2c0c18"), deep = flat("4c1c28"), eye = flat("ff3c30"), crack = flat("9c8480");
  const stud = ramp("8a5a10 c89018 ffcc30 ffe880 fffefd");
  const oct = (a, c, k) => [[-a + k, c], [a - k, c], [a, c - k], [a, -c + k], [a - k, -c], [-a + k, -c], [-a, -c + k], [-a, c - k]];
  const O = oct(22.5, 26, 9), I = oct(17.5, 20.5, 6.8), B = oct(20, 23, 8);
  function build(t) {
    const on = t % 12 < 6, bob = 1.8 * Math.sin(t / 24 * Math.PI * 2), ring = on ? redOn : redOff;
    S.xf(rz(-0.3));
    S.grp(() => {
      S.prism(1, -7, -4, [B], on ? backOn : back, (x, y, z) => ((Math.floor((x + z) / 5 + 40)) % 2 ? (on ? backOn : back) : back));
      S.prism(1, -7, 1, [O, I], ring);
    });
    S.line(() => {
      for (const [a, c] of [[-13, 23.2], [13, 23.2], [-13, -23.2], [13, -23.2]]) S.ell([a, 1, c], [1.9, 1.8, 2], on ? stud : redOff);
    });
    S.xf(rz(-0.3), [0, 0, 0], [0, 0, bob]);
    const blink = t % 24 >= 8 && t % 24 < 20;
    S.line(() => S.grp(() => {
      S.ell([0, 0, 4.5], [13, 7.5, 12.5], bone, (x, y, z, nx, ny) => {
        if (ny > 0.1) {
          for (const s of [-1, 1]) {
            const dx = x - 1.4 - s * 5.3, u = dx / 3.7, w = (z - 1.8 + s * dx * -0.18) / 3.8;
            if (u * u + w * w < 1) return blink && (dx + s * 0.6) ** 2 + (z - 1.2) ** 2 < 2.4 ? eye : hole;
          }
          if (z < -0.6 && z > -4.8 && Math.abs(x - 1.4) < (-0.6 - z) * 0.55 + 0.5 && !(Math.abs(x - 1.4) < 0.5 && z < -2.8)) return hole;
          if (z > 10 && Math.abs(x - 5 - (z > 13 ? 1.6 : 0) + (z > 14.5 ? 2 : 0)) < 0.6) return crack;
        }
        return bone;
      });
      S.box(0.8, 1, -11, 7, 4.6, 4.6, bone, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) {
          if (Math.abs(z + 11.2) < 0.7 && Math.abs(x - 0.8) < 6) return hole;
          if (z < -8.2 && z > -14.4 && Math.abs(((x + 11.2) % 3.6) - 1.8) < 0.55) return deep;
        }
        return bone;
      });
    }));
    S.end();
    if (on) {
      const l = [[-27, 0, 12], [27, 0, -12]];
      for (const p of l) S.star(p, t % 12 < 3 ? 2 : 3, hx("ffd040"), OUT);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_skull_danger_iso;
},
function(){
const gui_arrow_up_buff_iso = (() => {
  // ステータス上昇印　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 40, OY = 44;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("062418");
  const green = ramp("064a28 0a6c34 14a44a 2cd45c a8ffb8");
  const lime = ramp("2a6a10 4a9a18 8cd828 c4f848 f4ffb0");
  const pad = ramp("062c24 0a4434 10684a 1c9460 60e0a0");
  const padOn = ramp("0c5c38 14904c 34d468 90f8a0 e8ffd8");
  const floorR = ramp("041c1c 08302a 0c4838 126448 208c60");
  const moteA = hx("c8ff60"), moteB = hx("34d468");
  function chevron(z, g) {
    const L = 21 * g, W = 7.4 * g, H = 8.6 * g, k = 0.3, o = (L - W) / 2, c = -o;
    const m = (x, y, z2, nx, ny, nz) => nz > 0.7 ? lime : green;
    const F = [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]];
    S.grp(() => {
      S.box(c - W / 2, c - W / 2, z - H / 2, W / 2, W / 2, H / 2, green, m);
      S.solid([[c, c - W, z - H], [c, c, z - H], [c, c, z], [c, c - W, z], [c + L, c - W, z - k * L - H], [c + L, c, z - k * L - H], [c + L, c, z - k * L], [c + L, c - W, z - k * L]], F, green, m, 1);
      S.solid([[c - W, c, z - H], [c, c, z - H], [c, c, z], [c - W, c, z], [c - W, c + L, z - k * L - H], [c, c + L, z - k * L - H], [c, c + L, z - k * L], [c - W, c + L, z - k * L]], F, green, m, 1);
    });
  }
  function build(t) {
    const D = 12, ph = t / 24;
    const sq = h => [[-h, -h], [h, -h], [h, h], [-h, h]];
    S.grp(() => {
      S.prism(2, -15, -13, [sq(11.5)], floorR, (x, y) => Math.max(Math.abs(x), Math.abs(y)) < 7.5 + 2.5 * Math.sin(ph * Math.PI * 2) ? pad : floorR);
      S.prism(2, -15, -11, [sq(15.5), sq(11.5)], t % 12 < 6 ? pad : floorR, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.max(Math.abs(x), Math.abs(y)) > 13.5 ? padOn : pad) : pad);
    });
    for (let i = 0; i < 3; i++) {
      const p = (i + ph) % 3, g = clamp(Math.min(p * 1.15 + 0.02, (3 - p) * 1.1));
      if (g > 0.12) S.line(() => chevron(p * D, g));
    }
    for (let i = 0; i < 5; i++) {
      const p = (ph + i * 0.2) % 1, s = [[-27, 10], [27, 4], [-22, -12], [23, -17], [-29, -2]][i];
      const y = OY + s[1] - p * 14, c = i % 2 ? moteA : moteB;
      S.over(() => {
        put(OX + s[0], y, c);
        if (p < 0.7) { put(OX + s[0], y - 1, c); put(OX + s[0], y + 1, c); put(OX + s[0] - 1, y, c); put(OX + s[0] + 1, y, c); }
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_arrow_up_buff_iso;
},
function(){
const gui_arrow_down_debuff_iso = (() => {
  // ステータス低下印　12fps・36コマ（2:1アイソメ立体）
  const F = 36, OX = 40, OY = 42;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("18041c");
  const purple = ramp("24083c 3c1260 5c1e8c 8c3cc0 d098f8");
  const violet = ramp("381058 5c1e8c 8434b8 b060e0 ecc8ff");
  const crimson = ramp("3c0418 680824 a01030 d82c44 ff8c94");
  const pad = ramp("16062a 260c44 3c1460 541c80 8c48c0");
  const padOn = ramp("3c1058 68208c 9c38c0 d070ec f8d0ff");
  const pool = ramp("0c0418 180826 280c3a 38104c 501868");
  const poolR = ramp("24041c 400830 600c40 841454 b02870");
  const dripA = hx("b050e0"), dripB = hx("e83458");
  function chevron(z, g) {
    const L = 22 * g, W = 7.4 * g, H = 8.6 * g, k = 0.3, o = (L - W) / 2, c = o;
    const m = (x, y, z2, nx, ny, nz) => {
      if (nz > 0.7) return violet;
      const a = Math.max(0, c - x, c - y);
      return z2 - z - k * a < H * 0.48 ? crimson : purple;
    };
    const F = [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]];
    S.grp(() => {
      S.box(c + W / 2, c + W / 2, z + H / 2, W / 2, W / 2, H / 2, purple, m);
      S.solid([[c, c, z], [c, c + W, z], [c, c + W, z + H], [c, c, z + H], [c - L, c, z + k * L], [c - L, c + W, z + k * L], [c - L, c + W, z + k * L + H], [c - L, c, z + k * L + H]], F, purple, m, 1);
      S.solid([[c, c, z], [c + W, c, z], [c + W, c, z + H], [c, c, z + H], [c, c - L, z + k * L], [c + W, c - L, z + k * L], [c + W, c - L, z + k * L + H], [c, c - L, z + k * L + H]], F, purple, m, 1);
    });
  }
  function build(t) {
    const D = 14, ph = t / 36;
    S.grp(() => {
      S.ring(2, -17, -15.5, 0, 0, 14, 14, 0, pool, (x, y) => {
        const r = Math.hypot(x, y);
        return Math.abs(r - (13 - (t % 18) / 18 * 10)) < 1 ? poolR : pool;
      });
      S.ring(2, -17, -13, 0, 0, 19, 19, 0.74, pad, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.hypot(x, y) > 16.5 && (Math.floor((Math.atan2(y, x) + ph * Math.PI / 2) / (Math.PI / 8) + 40) % 2) ? padOn : pad);
    });
    for (let i = 0; i < 3; i++) {
      const p = (i - ph + 3) % 3, g = clamp(Math.min(p * 1.15 + 0.02, (3 - p) * 1.25));
      if (g > 0.12) S.line(() => chevron(p * D - 13, g));
    }
    for (let i = 0; i < 5; i++) {
      const p = (ph * 2 + i * 0.2) % 1, s = [[-27, -16], [27, -10], [-23, 6], [24, 8], [-30, -3]][i];
      const y = OY + s[1] + p * 13, c = i % 2 ? dripB : dripA;
      S.over(() => {
        put(OX + s[0], y, c); put(OX + s[0], y - 1, c);
        if (p < 0.65) { put(OX + s[0], y - 2, c); put(OX + s[0] - 1, y, c); put(OX + s[0] + 1, y, c); put(OX + s[0], y + 1, c); }
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_arrow_down_debuff_iso;
},
function(){
const gui_mail_gift_box_iso = (() => {
  // プレゼント受信箱　12fps・36コマ（2:1アイソメ立体）
  const F = 36, OX = 39, OY = 55;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("241430");
  const paper = ramp("78749c a8a8cc d4d4ec f6f6ff ffffff");
  const lidP = ramp("84809c b4b4d8 e0e0f4 fcfcff ffffff");
  const red = ramp("5c0c24 940e2c d82034 ff4848 ffa090");
  const redD = ramp("4a0820 780a28 b01830 d82c38 ff7870");
  const dot = ramp("6a0820 a80c28 f42838 ff6860 ffd0c0");
  const rim = ramp("8c88ac c4c4e0 ffffff ffffff ffffff");
  const gloss = flat("ffffff");
  const SQ = [1, 1, 1, 1, 1, 1, 1, 1, 0.93, 0.86, 0.92, 1.08, 1.1, 1.06, 1.02, 1, 1, 0.99, 1, 1.03, 1.06, 1.06, 1.02, 0.9, 0.86, 0.94, 1.03, 1.01, 1, 1, 1, 1, 1, 1, 1, 1];
  const HOP = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 6, 7, 7, 7, 6, 5, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function build(t) {
    const sz = SQ[t], sw = 1 + (1 - sz) * 0.55, z0 = HOP[t];
    const ribbon = (m, x, y) => Math.abs(x) < 3 * sw || Math.abs(y) < 3 * sw ? red : m;
    const b = 13 * sw, hb = 21 * sz, l = 14.6 * sw, hl = 7 * sz;
    S.box(0, 0, z0 + hb / 2, b, b, hb / 2, paper, (x, y) => ribbon(paper, x, y));
    S.line(() => S.box(0, 0, z0 + hb + hl / 2 - 1, l, l, hl / 2, lidP, (x, y) => ribbon(lidP, x, y)));
    const top = z0 + hb + hl - 1;
    S.line(() => {
      for (const s of [-1, 1]) {
        const lift = (1 - sz) * 14;
        const outer = [[0, -1], [3, 3.5], [8, 7 + lift], [12.5, 6.5 + lift], [13.5, 3], [11, -0.5], [6, -1.5]].map(p => [s * p[0], top + 2 + p[1]]);
        const inner = [[3.6, 0.8], [8, 4.4 + lift * 0.6], [10.8, 4 + lift * 0.6], [10.6, 2], [7, 0.8]].map(p => [s * p[0], top + 2 + p[1]]);
        const tail = [[0, 1], [7, -1.6], [10.5, -1.2], [8.6, 0.2], [10, 1.6], [2, 2.4]].map(p => [s * p[0], top + p[1]]);
        S.xf(rz(-Math.PI / 4));
        S.grp(() => {
          S.prism(1, -2.8, 2.8, [outer, inner], red, (x, y, z, nx, ny) => ny > 0.5 ? (Math.abs(x) < 5 ? redD : red) : red);
          S.prism(1, -0.5, 4.2, [tail], redD);
        });
        S.end();
      }
      S.ell([0, 0, top + 3], [3.4, 3.4, 4.4], red);
    });
    const beat = t % 18 < 6 ? [0, 0.7, 1.1, 0.7, 0.3, 0][t % 18] : 0;
    const p = [13, -13, z0 * 0.6 + 33];
    S.line(() => {
      S.ell([p[0] - 5, p[1] - 5, p[2] - 5], [6 + beat, 6 + beat, 7.2 + beat], rim);
      S.ell(p, [4.8 + beat, 4.8 + beat, 5.8 + beat], dot, (x, y, z) => (x - p[0] + 2.6) ** 2 + (z - p[2] - 2.6) ** 2 < 2.6 ? gloss : dot);
    });
    S.tw(t, 36, 1, [1, 13, z0 + hb - 4], 4, hx("fff2a0"), OUT);
    S.tw(t, 36, 26, [-13, 5, z0 + hb + 5], 4, hx("fff2a0"), OUT);
    S.tw(t, 36, 14, [15, 2, z0 + 6], 3, hx("fff2a0"), OUT);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_mail_gift_box_iso;
},
function(){
const gui_retry_loop_iso = (() => {
  // リトライやり直し　12fps・36コマ（2:1アイソメ立体）
  const F = 36, OX = 40, OY = 37;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("38120a");
  const base = ramp("1c1a38 2c2c54 444878 646c9c a0a8d0");
  const rimB = ramp("30305c 484c80 6c74a8 98a0cc d0d8f4");
  const orange = ramp("7a2408 b43c0a ec6410 ff9020 ffd480");
  const orangeT = ramp("8a2c08 c4480c f4720c ff9c24 ffe098");
  const inner = ramp("b43c0a dc580c fc800c ffac34 ffe4a0");
  const white = ramp("a87c74 e0c4b4 fff0e0 fffefa ffffff");
  function arrow(a0) {
    const out = 15.6, inn = 8.2, sweep = 4.5, a1 = a0 + sweep, p = [];
    const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    for (let i = 0; i <= 18; i++) p.push(at(out, a0 + sweep * i / 18));
    p.push(at(19, a1), at(12.2, a1 + 0.85), at(4.6, a1));
    for (let i = 18; i >= 0; i--) p.push(at(inn, a0 + sweep * i / 18));
    return p;
  }
  function build(t) {
    const u = clamp(t / 22), ease = u * u * (3 - 2 * u);
    const press = t >= 22 ? [0, -2, -4, -4, -3, -1, 1, 2, 1, 0, 0, 0, 0, 0][t - 22] : 0;
    S.grp(() => {
      S.ring(2, -13, -7, 0, 0, 24, 24, 0, base);
      S.ring(2, -13, -4, 0, 0, 24, 24, 0.89, rimB);
    });
    S.line(() => S.grp(() => {
      S.ring(2, -9, 6 + press, 0, 0, 20.5, 20.5, 0, orange, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(x, y) > 18.4 ? inner : orangeT;
        return z > 3.5 + press ? orangeT : orange;
      });
    }));
    S.line(() => S.prism(2, 5 + press, 9 + press, [arrow(2.5 + ease * Math.PI * 2)], white));
    S.tw(t, 36, 27, [-18, 7, 14], 5, hx("fff2a0"), OUT);
    S.tw(t, 36, 31, [12, -17, 12], 3, hx("ffd040"), OUT);
    S.tw(t, 36, 8, [17, 10, 6], 3, hx("ffffff"), OUT);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_retry_loop_iso;
},
function(){
const gui_home_castle_iso = (() => {
  // 拠点へ戻る城印　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 40, OY = 50;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("101440");
  const blue = ramp("10205c 1a348c 2854c0 3c7ce8 8cc0ff");
  const blueT = ramp("183078 2448ac 3064d4 4890f4 a0d4ff");
  const rimB = ramp("2448a8 3c74dc 64a4fc a8d8ff ffffff");
  const wall = ramp("6470a8 a0acd4 d4dcf4 fbfcff ffffff");
  const roof = ramp("3c4c90 6880c4 98b4ec c8dcff ffffff");
  const door = flat("182058"), slit = flat("24306c"), line = flat("a8b4dc"), lamp = flat("ffd850");
  const silver = ramp("3c4060 66709c a4aed0 d8e0f4 ffffff");
  const red = ramp("5c0c24 960e2c e02434 ff4c48 ffa090");
  const redD = ramp("4a0820 780a28 b01830 d82c38 ff7870");
  const stone = (x, y, z, u) => Math.abs((z + 40) % 4.6) < 0.7 && (Math.floor(u / 3 + z / 4.6 + 40) % 3) ? line : wall;
  function tower(cx, cy, h) {
    S.line(() => {
      S.cyl(cx, cy, 0, h, 4.9, 4.9, wall, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5 && Math.abs(z - h + 5) < 2.2 && Math.abs((x - cx) - (y - cy) + 0.6) < 1.5) return slit;
        return nz < 0.5 && Math.abs(z - h + 1.4) < 0.7 ? line : wall;
      });
      S.cyl(cx, cy, h, h + 11, 6.4, 0.4, roof);
    });
  }
  function build(t) {
    const ph = t / 24 * Math.PI * 2, glow = t % 24;
    S.grp(() => {
      S.ring(2, -10, -1, 0, 0, 23, 23, 0, blue, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.abs(Math.hypot(x, y) - glow * 1.4) < 1.6 ? rimB : blueT) : blue);
      S.ring(2, -10, 1, 0, 0, 23, 23, 0.86, blue, (x, y, z, nx, ny, nz) => nz > 0.5 ? (glow > 13 && glow < 20 ? rimB : blueT) : z > -2 ? rimB : blue);
    });
    tower(-9, -9, 20);
    S.line(() => {
      S.box(0, 0, 9.5, 7, 7, 9.5, wall, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return wall;
        const u = ny > 0.5 ? x : y;
        if (z < 9.6 && u * u / 11 + Math.max(0, z - 5) ** 2 / 17 < 1) return door;
        if (z > 12.6 && z < 16.6 && Math.abs(Math.abs(u) - 3) < 0.9) return glow % 12 < 9 ? slit : lamp;
        return stone(x, y, z, u);
      });
    });
    S.line(() => {
      for (const [a, b] of [[-5.5, -5.5], [-5.5, 5.5], [5.5, -5.5], [5.5, 5.5], [0, 5.8], [5.8, 0]]) S.box(a, b, 20.4, 1.5, 1.5, 1.7, wall);
      S.cyl(0, 0, 19, 31, 6, 0.4, roof);
      S.cyl(0, 0, 29, 42, 0.9, 0.9, silver);
    });
    tower(-10, 10, 15);
    tower(10, -10, 15);
    const end = [];
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      end.push([0.6 + u * 12.5, Math.sin(u * 5.6 - ph) * 1.9 * u, 34.5 + u * 2.6 + Math.sin(u * 4 - ph) * u, 42 - u * 2.6 + Math.sin(u * 4 - ph) * u]);
    }
    S.line(() => S.grp(() => {
      for (let i = 0; i < 7; i++) S.seg(end[i], end[i + 1], 0.8, end[i + 1][1] - end[i][1] > 0.45 ? redD : red);
    }));
    S.tw(t, 24, 2, [-13, 16, 3], 4, hx("fff2a0"), OUT);
    S.tw(t, 24, 13, [10, -16, 27], 4, hx("fff2a0"), OUT);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_home_castle_iso;
},
function(){
const fx_spark_electric_iso = (() => {
  // 青い電撃火花　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 40, OY = 40;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("081c54");
  const beam = ramp("1458c0 1c84e8 38c0f8 a4f0ff ffffff");
  const orb = ramp("38c4f4 90ecff e0fcff ffffff ffffff");
  const ringR = ramp("1448a8 1c70d0 30a8f0 70dcff c0f4ff");
  const cWhite = hx("ffffff"), cPale = hx("bcf6ff"), cCyan = hx("34ccff"), cBlue = hx("1c74e0");
  function rnd(a, b) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
  // 太さが先へ向かって細くなる稲妻の1区間
  function stroke(pl, a, b, d, wide) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 2));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
      if (wide >= 3) {
        for (const [u, v] of [[-1, 0], [2, 0], [-1, 1], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) pl(x + u, y + v, cCyan, d - 0.3);
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pl(x + u, y + v, cWhite, d);
      } else if (wide === 2) {
        for (const [u, v] of [[1, 0], [0, 1]]) pl(x + u, y + v, cCyan, d - 0.3);
        pl(x, y, cWhite, d);
      } else pl(x, y, wide ? cPale : cCyan, d - 0.1);
    }
  }
  function build(t) {
    const step = Math.floor(t / 2), ring = (t % 12) / 12;
    S.ring(2, -20, -19, 0, 0, 8 + ring * 14, 8 + ring * 14, 0.92, ringR, (x, y) => Math.sin(Math.atan2(y, x) * 7 + step * 2.4) > -0.25 ? ringR : null);
    const len = [13, 10, 15, 11][step % 4], other = [9, 13, 10, 14][step % 4];
    const F = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]];
    S.grp(() => {
      for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
        const L = (axis === 2 ? len + 2 : other) * s, w = 3.6;
        const tip = [0, 0, 0];
        tip[axis] = L;
        const a = (axis + 1) % 3, b = (axis + 2) % 3;
        const base = [[a, 1], [b, 1], [a, -1], [b, -1]].map(([k, q]) => { const p = [0, 0, 0]; p[k] = q * w; return p; });
        S.solid([tip, ...base], F, beam);
      }
      S.ell([0, 0, 0], [5.2, 5.2, 6.4], orb);
    });
    S.under(pl => {
      for (let i = 0; i < 7; i++) {
        const ang = i * Math.PI * 2 / 7 + 0.35 + (rnd(step, i) - 0.5) * 0.45;
        const ux = Math.cos(ang), uy = Math.sin(ang), total = 22 + rnd(step, i + 11) * 10;
        const depth = (ux + uy * 0.6) * 12 - 2, side = (i + step) % 2 ? 1 : -1;
        const pt = (r, off) => [OX + ux * r - uy * off, OY + (uy * r + ux * off) * 0.94];
        const pts = [pt(6, 0), pt(6 + (total - 6) * 0.36, side * (3 + rnd(step, i + 3) * 2.5)), pt(6 + (total - 6) * 0.6, -side * (2 + rnd(step, i + 5) * 2.5)), pt(total, side * rnd(step, i + 7) * 3)];
        const strong = (i + step) % 3 !== 1;
        stroke(pl, pts[0], pts[1], depth, strong ? 3 : 2);
        stroke(pl, pts[1], pts[2], depth, strong ? 2 : 1);
        stroke(pl, pts[2], pts[3], depth, strong ? 1 : 0);
        if (strong && i % 2 === 0) {
          const m = [pts[1][0] + (ux * 5 + uy * side * 4), pts[1][1] + (uy * 5 - ux * side * 4)];
          stroke(pl, pts[1], m, depth - 1, 1);
          stroke(pl, m, [m[0] + ux * 5, m[1] + uy * 5], depth - 1, 0);
        }
      }
    });
    for (let i = 0; i < 7; i++) {
      const a = rnd(step, i + 20) * Math.PI * 2, r = 19 + rnd(step, i + 30) * 13;
      const x = OX + Math.cos(a) * r, y = OY + Math.sin(a) * r * 0.9;
      S.over(() => {
        if (i < 3) spark(x, y, 2 - (i % 2), cCyan, OUT);
        else { put(x, y, cBlue); put(x + Math.round(Math.cos(a)), y + Math.round(Math.sin(a)), cCyan); }
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_spark_electric_iso;
},
function(){
const fx_fire_ball_spin_iso = (() => {
  // 燃える火球　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 39, OY = 41;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("480a14");
  const COL = [hx("7c0818"), hx("b81418"), hx("e83018"), hx("ff6410"), hx("ff9c14"), hx("ffcc20"), hx("ffec50"), hx("fffac0"), hx("ffffff")];
  const H = [12, -3, -5], L = 42, R0 = 14.4;
  // 進行方向と逆（左上の後ろ）へ伸びる軸
  const AX = (() => { const v = [-0.9, -0.1, 0.43], l = Math.hypot(v[0], v[1], v[2]); return v.map(q => q / l); })();
  const E1 = (() => { const v = [-AX[1], AX[0], 0], l = Math.hypot(v[0], v[1]); return v.map(q => q / l); })();
  const E2 = [AX[1] * E1[2] - AX[2] * E1[1], AX[2] * E1[0] - AX[0] * E1[2], AX[0] * E1[1] - AX[1] * E1[0]];
  const WAVE = Float64Array.from({ length: 256 }, (_, i) => Math.sin(i / 256 * Math.PI * 2));
  const turn = a => ((Math.round(a / (Math.PI * 2) * 256) % 256) + 256) % 256;
  let cells = null;
  // 視線上の各点の形は毎コマ同じなので、最初の1回だけ求めておく
  function prepare() {
    cells = [];
    for (let y = 3; y < N - 3; y++) for (let x = 3; x < N - 3; x++) {
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, list = [];
      for (let s = 22; s >= -26; s -= 2.4) {
        const dx = X0 + s - H[0], dy = Y0 + s - H[1], dz = s - H[2];
        const a = dx * AX[0] + dy * AX[1] + dz * AX[2];
        const p = dx * E1[0] + dy * E1[1] + dz * E1[2], q = dx * E2[0] + dy * E2[1] + dz * E2[2];
        const r = Math.sqrt(p * p + q * q);
        if (a < -R0 || a > L || r > R0 * 1.6) continue;
        const u = clamp(a / L), th = Math.atan2(q, p);
        const R = a < 0 ? Math.sqrt(Math.max(0, R0 * R0 - a * a)) : R0 * Math.pow(1 - u, 0.66);
        if (R < 0.5) continue;
        list.push(R, r, 0.07 + clamp(a / 15 + 0.3) * 0.46, 0.13 * clamp(a / 10), u * 0.46 + clamp(a / 44 + 0.08) * 0.12,
          turn(th * 3 + a * 0.27), turn(a * 0.6), turn(th * 2 - a * 0.36 + r * 0.27));
      }
      const gx = x + 0.5 - (OX + H[0] - H[1] + 1), gy = y + 0.5 - (OY + (H[0] + H[1]) / 2 - H[2]), gr = Math.sqrt(gx * gx + gy * gy);
      if (list.length) cells.push([x, y, list, gr > 3.5 && gr < 15.5 ? turn(Math.atan2(gy, gx) * 2 - gr * 0.36) : -1]);
    }
  }
  function build(t) {
    if (!cells) prepare();
    const k = Math.round(t / 24 * 256);
    S.under(pl => {
      for (const [x, y, list, swirl] of cells) {
        let best = -1;
        for (let i = 0; i < list.length; i += 8) {
          const R = list[i] * (1 + WAVE[(list[i + 5] - 2 * k + 512) & 255] * list[i + 2] + WAVE[(list[i + 6] - 3 * k + 768) & 255] * list[i + 3]);
          const inner = 1 - list[i + 1] / R;
          if (inner <= 0) continue;
          const h = inner - list[i + 4] + WAVE[(list[i + 7] + 3 * k) & 255] * 0.13;
          if (h > best) best = h;
        }
        if (best <= -0.52) continue;
        let c = best > 0.72 ? 7 : best > 0.57 ? 6 : best > 0.43 ? 5 : best > 0.29 ? 4 : best > 0.16 ? 3 : best > 0.03 ? 2 : best > -0.16 ? 1 : 0;
        if (swirl >= 0 && c > 2) {
          const v = WAVE[(swirl + 2 * k) & 255];
          if (v > 0.72) c -= c > 5 ? 2 : 1; else if (v < -0.9) c = Math.min(8, c + 1);
        }
        pl(x, y, COL[c], 0);
      }
    });
    for (let i = 0; i < 10; i++) {
      const p = (t / 24 + i / 10) % 1;
      const r1 = 8 + p * 9, a = i * 2.4 + p * 4.5;
      const s = scr([H[0] - 12 - p * 26, H[1] + Math.sin(a) * r1 * 0.7, H[2] + Math.cos(a) * r1 + p * 13]);
      const c = COL[p < 0.3 ? 6 : p < 0.6 ? 4 : 2], big = p < 0.62;
      S.over(() => {
        const x = Math.round(s[0]), y = Math.round(s[1]);
        const pts = big ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0]];
        if (x < 3 || y < 3) return;
        for (const [u, v] of pts) for (const [m, n] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const X = x + u + m, Y = y + v + n;
          if (!buf[Y * N + X]) put(X, Y, OUT);
        }
        for (const [u, v] of pts) put(x + u, y + v, c);
      });
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_fire_ball_spin_iso;
},
function(){
const fx_ice_freeze_ring_iso = (() => {
  // 氷結の輪　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 40, OY = 46;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("10245c");
  const ice = ramp("1a4490 2874c4 48acec 98e0fc ffffff");
  const ice2 = ramp("142c74 1e50a4 3484d0 6cc4f4 d0f4ff");
  const floorR = ramp("2c70b8 5ca8dc 98d4f4 c4ecfc ffffff");
  const floor2 = ramp("24609c 4890c8 78bce8 a8dcf8 e0f8ff");
  const white = flat("ffffff"), edge = flat("d4f6ff");
  const cW = hx("ffffff"), cI = hx("9ce4fc");
  // 菱形断面の尖った氷の結晶
  function crystal(cx, cy, h, r, lx, ly, mat, turn) {
    const V = [], F = [];
    for (const [k, s, z] of [[0, 0.6, -1], [0.34, 1, h * 0.4]]) for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + turn;
      V.push([cx + lx * k + Math.cos(a) * r * s, cy + ly * k + Math.sin(a) * r * s, z]);
    }
    V.push([cx + lx, cy + ly, h]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      F.push([i, j, 4 + j], [i, 4 + j, 4 + i], [4 + i, 4 + j, 8]);
    }
    F.push([0, 1, 2]);
    // 手前へ向く稜線を白く光らせる
    const ex = cx + lx * 0.34, ey = cy + ly * 0.34;
    let best = 0;
    for (let i = 1; i < 4; i++) {
      const v = a => Math.cos(a * Math.PI / 2 + turn) + Math.sin(a * Math.PI / 2 + turn);
      if (v(i) > v(best)) best = i;
    }
    const ba = best * Math.PI / 2 + turn;
    S.line(() => S.solid(V, F, mat, (x, y, z) => {
      const k = z < h * 0.4 ? 1 : Math.max(0, (h - z) / (h * 0.6));
      const d = Math.hypot(x - (ex + lx * 0.66 * (1 - k) + Math.cos(ba) * r * k), y - (ey + ly * 0.66 * (1 - k) + Math.sin(ba) * r * k));
      return d < 0.75 && z > 1.5 ? edge : mat;
    }));
  }
  function build(t) {
    const w = t / 48 * Math.PI * 2;
    const R = 15 + 1.8 * Math.sin(w);
    const wave = (t % 24) / 24 * 20;
    S.ring(2, -3, -1, 0, 0, R + 1.5, R + 1.5, 0, floorR, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return floor2;
      const d = Math.hypot(x, y), a = Math.atan2(y, x) - w / 6;
      if (Math.abs(d - wave) < 0.9) return white;
      const q = (((a / (Math.PI / 3)) % 1 + 1) % 1 - 0.5) * (Math.PI / 3);
      const along = d * Math.cos(q), across = Math.abs(d * Math.sin(q));
      if (along < 12.5 && across < 0.75) return white;
      if (along < 12 && Math.abs(along - 7.5 - across) < 0.8 && across < 3.6) return white;
      return d > R - 2.5 ? floor2 : floorR;
    });
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + t / 48 * Math.PI * 2 / 5, tall = i % 2 === 0;
      const grow = 1 + 0.13 * Math.sin(w * 2 + (tall ? 0 : Math.PI));
      const h = (tall ? 23 : 14) * grow, c = Math.cos(a), s = Math.sin(a);
      crystal(c * R, s * R, h, tall ? 3.9 : 3, c * h * 0.3, s * h * 0.3, tall ? ice : ice2, a + 0.5);
      const b = a + Math.PI / 10;
      crystal(Math.cos(b) * (R + 1.5), Math.sin(b) * (R + 1.5), 7 + (i % 3), 2, Math.cos(b) * 4, Math.sin(b) * 4, ice2, b + 0.5);
    }
    const FL = [[0, -26, 0], [-20, -20, 0.3], [20, -19, 0.62], [-26, -8, 0.8], [26, -3, 0.15], [10, -24, 0.48], [-10, -17, 0.9]];
    FL.forEach(([x, y, off], i) => {
      const p = (t / 48 + off) % 1, size = Math.round(Math.sin(p * Math.PI) * (i % 2 ? 2 : 3.2));
      const px = Math.round(OX + x + Math.sin(p * 6.28 + i) * 2), py = Math.round(OY + y + 3 - p * 9);
      S.over(() => {
        if (size < 1) return;
        spark(px, py, size, cI, OUT);
        if (size >= 2) for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { put(px + u, py + v, cI); if (size >= 3) put(px + u * 2, py + v * 2, cW); }
      });
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ice_freeze_ring_iso;
},
function(){
const fx_heal_plus_green_iso = (() => {
  // 緑の回復プラス　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 40, OY = 44;
  // 2:1アイソメ投影：sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画素ごとに視線(1,1,1)と立体の交点を求め、上面・左面・右面の明暗を決める。
  const N = 80, LEN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(LEN), buf = new Uint32Array(LEN), dk = new Uint32Array(LEN), lt = new Uint32Array(LEN);
  const dep = new Float64Array(LEN), oid = new Int16Array(LEN), cls = new Uint8Array(LEN), hard = new Uint8Array(LEN);
  const cache = [];

  function hx(h) { const n = parseInt(h, 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(s) { return s.split(" ").map(hx); } // 暗→明の5色
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const WHITE = hx("fffefd");
  function rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function circ(a, b = a, n = 32) {
    return Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * a, Math.sin(i / n * Math.PI * 2) * b]);
  }

  let prims = [], under = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0;
  function world(p) {
    const m = curM, t = curT;
    if (!m) return p;
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2]];
  }
  function add(src) {
    // 描画ループを速くするため、全ての立体を同じ形の入れ物にそろえる
    const o = { k: 0, M: null, T: null, id: 0, hard: 0, xa: 0, xb: 0, ya: 0, yb: 0, far: 0.5, mat: null, pat: null, lip: 0, pl: null, c: null, e: null, q: null, r: 0.5, bb: null, ax: 0, a0: 0.5, a1: 0.5, E: null, box: null, lo: null, hi: null, f: null, step: 0.5 };
    for (const key in src) o[key] = src[key];
    o.M = curM; o.T = curT; o.id = gid || ++nid; o.hard = strong;
    const b = o.bb || [o.c[0] - o.r, o.c[0] + o.r, o.c[1] - o.r, o.c[1] + o.r, o.c[2] - o.r, o.c[2] + o.r];
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9, far = -1e9;
    for (let i = 0; i < 8; i++) {
      const w = world([b[i & 1], b[2 + (i >> 1 & 1)], b[4 + (i >> 2)]]);
      const sx = OX + w[0] - w[1], sy = OY + (w[0] + w[1]) / 2 - w[2];
      if (sx < xa) xa = sx; if (sx > xb) xb = sx; if (sy < ya) ya = sy; if (sy > yb) yb = sy;
      if (w[0] + w[1] + w[2] > far) far = w[0] + w[1] + w[2];
    }
    o.xa = Math.max(2, Math.floor(xa - 1)); o.xb = Math.min(N - 3, Math.ceil(xb)); o.ya = Math.max(2, Math.floor(ya - 1)); o.yb = Math.min(N - 3, Math.ceil(yb));
    o.far = far;
    prims.push(o);
  }
  function scr(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function put(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < N - 1 && y < N - 1) buf[y * N + x] = c; }
  function plot(x, y, c, d) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dk[i] = c; lt[i] = c; cls[i] = 0; oid[i] = 999; hard[i] = 0;
  }
  // 十字のきらめき（暗い縁つき）
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r >= 3) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    if (edge) for (const p of pts) { put(x + p[0] - 1, y + p[1], edge); put(x + p[0] + 1, y + p[1], edge); put(x + p[0], y + p[1] - 1, edge); put(x + p[0], y + p[1] + 1, edge); }
    for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) < r ? WHITE : c);
  }

  const S = {
    xf(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line(fn) { const s = strong; strong = 1; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [cx - a, cx + a, cy - b, cy + b, cz - c, cz + c], mat, pat, lip: 1 });
    },
    // 頂点と面（各面の先頭3点）から凸多面体を作る
    solid(V, faces, mat, pat, lip) {
      const c = [0, 0, 0], pl = [];
      for (const v of V) for (let i = 0; i < 3; i++) c[i] += v[i] / V.length;
      for (const f of faces) {
        const a = V[f[0]], b = V[f[1]], d = V[f[2]];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx;
        const L = Math.hypot(x, y, z);
        if (L < 1e-6) continue;
        x /= L; y /= L; z /= L;
        let off = x * a[0] + y * a[1] + z * a[2];
        if (x * c[0] + y * c[1] + z * c[2] > off) { x = -x; y = -y; z = -z; off = -off; }
        pl.push(x, y, z, off);
      }
      let r = 0;
      const bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
      for (const v of V) {
        r = Math.max(r, Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]));
        for (let i = 0; i < 3; i++) { bb[i * 2] = Math.min(bb[i * 2], v[i]); bb[i * 2 + 1] = Math.max(bb[i * 2 + 1], v[i]); }
      }
      add({ k: 0, pl, c, r, bb, mat, pat, lip });
    },
    // 端どうしをつなぐ薄い板（旗などの波打つ面）。各端は [x, y, 下z, 上z]
    seg(a, b, th, mat, pat) {
      const V = [];
      for (const e of [a, b]) V.push([e[0], e[1] - th, e[2]], [e[0], e[1] + th, e[2]], [e[0], e[1] + th, e[3]], [e[0], e[1] - th, e[3]]);
      S.solid(V, [[0, 1, 2], [4, 5, 6], [1, 2, 5], [0, 3, 4], [2, 3, 6], [0, 1, 4]], mat, pat);
    },
    planes(pl, c, r, mat, pat) { add({ k: 0, pl, c, r, mat, pat }); },
    ell(c, e, mat, pat) { add({ k: 1, c, e, r: Math.max(e[0], e[1], e[2]), bb: [c[0] - e[0], c[0] + e[0], c[1] - e[1], c[1] + e[1], c[2] - e[2], c[2] + e[2]], mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const m = Math.max(r0, r1);
      add({ bb: [cx - m, cx + m, cy - m, cy + m, z0, z1], k: 2, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat, lip: 1 });
    },
    // 多角形の柱。ax=1：xz面の形をy方向へ／ax=2：xy面の形をz方向へ。loopsは穴も指定できる
    prism(ax, a0, a1, loops, mat, pat) {
      const E = [];
      let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9;
      for (const L of loops) for (let i = 0; i < L.length; i++) {
        const p = L[i], q = L[(i + 1) % L.length];
        E.push(p[0], p[1], q[0], q[1]);
        u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); w0 = Math.min(w0, p[1]); w1 = Math.max(w1, p[1]);
      }
      const u = (u0 + u1) / 2, w = (w0 + w1) / 2, a = (a0 + a1) / 2;
      add({ k: 3, ax, a0, a1, E, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], box: [u0, u1, w0, w1], c: ax === 1 ? [u, a, w] : [u, w, a], r: Math.hypot(u1 - u0, w1 - w0, a1 - a0) / 2, mat, pat, lip: 1 });
    },
    // 楕円の柱（hole>0なら輪）。ax=1：中心(cu,cw)はx,z／ax=2：x,y
    ring(ax, a0, a1, cu, cw, ru, rw, hole, mat, pat) {
      const u0 = cu - ru, u1 = cu + ru, w0 = cw - rw, w1 = cw + rw, a = (a0 + a1) / 2;
      add({ k: 5, ax, a0, a1, e: [cu, cw, ru, rw], q: hole, bb: ax === 1 ? [u0, u1, a0, a1, w0, w1] : [u0, u1, w0, w1, a0, a1], c: ax === 1 ? [cu, a, cw] : [cu, cw, a], r: Math.hypot(ru, rw, (a1 - a0) / 2), mat, pat, lip: 1 });
    },
    // f(x,y,z) <= 0 が内側の曲面
    imp(lo, hi, f, mat, pat, step) {
      const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
      add({ k: 4, lo, hi, bb: [lo[0], hi[0], lo[1], hi[1], lo[2], hi[2]], f, step: step || 1, c, r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
    },
    under(fn) { under.push(fn); },
    over(fn) { over.push(fn); },
    star(p, r, c, edge) { const s = scr(p); over.push(() => spark(s[0], s[1], r, c, edge)); },
    tw(t, per, at, p, size, c, edge) {
      const k = (((t - at) % per) + per) % per;
      if (k < 8) S.star(p, Math.round([0.3, 0.6, 0.8, 1, 1, 0.8, 0.6, 0.3][k] * size), c, edge);
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    const M = p.M;
    if (M) {
      const T = p.T, ax = X0 - T[0], ay = Y0 - T[1], az = -T[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * ex) / e[0]; hny = (y + s * ey) / e[1]; hnz = (z + s * ez) / e[2];
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    } else if (p.k === 2) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const t = za; za = zb; zb = t; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 3) {
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(da) < 1e-6) { if (oa < p.a0 || oa > p.a1) return false; }
      else {
        lo = (p.a0 - oa) / da; hi = (p.a1 - oa) / da;
        if (lo > hi) { const t = lo; lo = hi; hi = t; }
      }
      const E = p.E, b = p.box;
      const u = ox + hi * dx, w = ow + hi * dw, ul = ox + lo * dx, wl = ow + lo * dw;
      if ((u < b[0] && ul < b[0]) || (u > b[1] && ul > b[1]) || (w < b[2] && wl < b[2]) || (w > b[3] && wl > b[3])) return false;
      let best = -1e9, nu = 0, nw = 0, odd = false;
      for (let i = 0; i < E.length; i += 4) {
        const px = E[i] - ox, py = E[i + 1] - ow, qx = E[i + 2] - ox, qy = E[i + 3] - ow;
        const c0 = px * dw - py * dx, c1 = qx * dw - qy * dx;
        if ((c0 > 0) === (c1 > 0)) continue;
        const k = c0 / (c0 - c1), v = ((px + (qx - px) * k) * dx + (py + (qy - py) * k) * dw) / (dx * dx + dw * dw);
        if (v > hi) odd = !odd;
        else if (v > best && v >= lo) { best = v; nu = qy - py; nw = px - qx; }
      }
      if (odd) {
        s = hi;
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        if (best === -1e9) return false;
        s = best;
        const l = (nu * dx + nw * dw < 0 ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else if (p.k === 5) {
      // 楕円の柱と輪
      const yx = p.ax === 1, oa = yx ? oy : oz, da = yx ? dy : dz, ow = yx ? oz : oy, dw = yx ? dz : dy;
      let lo = (p.a0 - oa) / da, hi = (p.a1 - oa) / da;
      if (lo > hi) { const t = lo; lo = hi; hi = t; }
      const e = p.e, U = (ox - e[0]) / e[2], W = (ow - e[1]) / e[3], du = dx / e[2], dv = dw / e[3];
      const A = du * du + dv * dv, B = U * du + W * dv, C = U * U + W * W, D = B * B - A * (C - 1);
      if (D < 0) return false;
      const q = Math.sqrt(D), r1 = (-B - q) / A, r2 = (-B + q) / A, Dh = p.q > 0 ? B * B - A * (C - p.q * p.q) : -1;
      let inner = false;
      s = hi < r2 ? hi : r2;
      if (Dh > 0) {
        const qh = Math.sqrt(Dh), h1 = (-B - qh) / A, h2 = (-B + qh) / A;
        if (s < lo || s < h2) {
          s = hi < h1 ? hi : h1;
          if (s < lo || s < r1) return false;
          inner = s === h1;
        }
      } else if (s < lo || s < r1) return false;
      if (s === hi) {
        const g = da > 0 ? 1 : -1;
        hnx = 0; hny = yx ? g : 0; hnz = yx ? 0 : g;
      } else {
        let nu = (U + s * du) / e[2], nw = (W + s * dv) / e[3];
        const l = (inner ? -1 : 1) * (Math.hypot(nu, nw) || 1);
        nu /= l; nw /= l;
        hnx = nu; hny = yx ? 0 : nw; hnz = yx ? nw : 0;
      }
    } else {
      let lo = -1e9, hi = 1e9;
      const a = p.lo, b = p.hi;
      for (let i = 0; i < 3; i++) {
        const o = i === 0 ? ox : i === 1 ? oy : oz, d = i === 0 ? dx : i === 1 ? dy : dz;
        if (Math.abs(d) < 1e-6) { if (o < a[i] || o > b[i]) return false; continue; }
        let u = (a[i] - o) / d, v = (b[i] - o) / d;
        if (u > v) { const t = u; u = v; v = t; }
        if (u > lo) lo = u;
        if (v < hi) hi = v;
      }
      if (hi < lo) return false;
      const f = p.f;
      let t = hi, prev = hi, found = false;
      for (; t >= lo; t -= p.step) {
        if (f(ox + t * dx, oy + t * dy, oz + t * dz) <= 0) { found = true; break; }
        prev = t;
      }
      if (!found) return false;
      for (let i = 0; i < 5; i++) {
        const m = (t + prev) / 2;
        if (f(ox + m * dx, oy + m * dy, oz + m * dz) <= 0) t = m; else prev = m;
      }
      s = t;
      const x = ox + s * dx, y = oy + s * dy, z = oz + s * dz, e = 0.35;
      hnx = f(x + e, y, z) - f(x - e, y, z); hny = f(x, y + e, z) - f(x, y - e, z); hnz = f(x, y, z + e) - f(x, y, z - e);
      const l = Math.hypot(hnx, hny, hnz) || 1;
      hnx /= l; hny /= l; hnz /= l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; under = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); cls.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.far - a.far);
    for (const p of prims) {
      const xa = p.xa, xb = p.xb, M = p.M, far = p.far;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * N + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (d <= dep[i]) continue;
          const m = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!m) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = -0.256 * nx + 0.512 * ny + 0.82 * nz;
          dep[i] = d; col[i] = m[l > 0.93 ? 4 : l > 0.62 ? 3 : l > 0.2 ? 2 : l > -0.42 ? 1 : 0];
          dk[i] = m[0]; lt[i] = m[4]; oid[i] = p.id; hard[i] = p.hard;
          cls[i] = p.lip ? (nz > 0.75 ? 1 : nz > -0.3 ? 2 : 0) : 0;
        }
      }
    }
    for (const fn of under) fn(plot);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        // 上面と側面の境目に明るい稜線、手前の立体との境目に暗い線
        if (cls[i] === 1 && cls[i + N] === 2 && oid[i + N] === oid[i]) c = lt[i];
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - N : i + N;
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 7)) { c = dk[i]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N])) buf[i] = OUT;
      }
    }
    for (const fn of over) fn(put);
  }

  const OUT = hx("04381c");
  const green = ramp("046038 0a8c48 18bc5c 44e47c c0ffd0");
  const green2 = ramp("0a7444 12a458 2cd470 70f898 e0ffe8");
  const white = ramp("58c488 98ecb8 d8ffe8 f8fffa ffffff");
  const ringG = ramp("06583a 0c8450 1cb468 58e490 c8ffdc");
  const floorG = ramp("0a6844 149058 2cb870 60d890 b0fcd0");
  const cW = hx("ffffff"), cL = hx("a8ffc0"), cG = hx("2cd470");
  // [x, y, 腕の長さ, 腕の半幅, ずらし]
  const PLUS = [[1, -1, 11.5, 4.2, 0.46], [-13, 8, 6.5, 2.4, 0.16], [13, -11, 7, 2.6, 0.82], [9, 10, 5.4, 2, 0.04], [-11, -8, 6, 2.2, 0.66]];
  function plus(cx, cy, z, L, w, ang) {
    const P = [[-w, L], [w, L], [w, w], [L, w], [L, -w], [w, -w], [w, -L], [-w, -L], [-w, -w], [-L, -w], [-L, w], [-w, w]];
    const th = w * 0.75, i = w * 0.36, e = w * 0.68;
    S.xf(rz(ang), [cx, cy, z]);
    S.line(() => S.prism(1, cy - th, cy + th, [P.map(p => [p[0] + cx, p[1] + z])], green, (x, y, z2, nx, ny) => {
      if (ny < 0.5) return green2;
      const u = Math.abs(x - cx), v = Math.abs(z2 - z);
      return (u < i && v < L - e) || (v < i && u < L - e) ? white : green;
    }));
    S.end();
  }
  function build(t) {
    const beat = (t % 16) / 16;
    S.ring(2, -15, -12, 0, 0, 21, 21, 0.8, ringG, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 18.9) < 0.7 ? white : ringG);
    S.ring(2, -15, -13.5, 0, 0, 5 + beat * 11, 5 + beat * 11, 0.74, floorG);
    PLUS.forEach(([x, y, L, w, off], i) => {
      const p = (t / 48 + off) % 1, g = clamp(Math.min(p * 4.5 + 0.06, (1 - p) * 4));
      if (g < 0.22) return;
      plus(x, y, -6 + p * (i === 0 ? 27 : 34), L * g, w * g, -0.38 + 0.3 * Math.sin(p * Math.PI * 2 + i));
    });
    for (let i = 0; i < 12; i++) {
      const p = (t / 24 + i * 0.381) % 1;
      const x = OX + [-27, 24, -18, 17, -6, 7, -24, 28, -12, 21, 2, -29][i];
      const y = OY + [3, 5, 12, 12, 15, 14, -6, -4, 7, -12, 15, -14][i] + 1 - p * 16;
      S.over(() => {
        put(x, y, p < 0.5 ? cW : cL);
        if (p < 0.72) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + u, y + v, i % 2 ? cG : cL);
        if (p < 0.72) for (const [u, v] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!buf[Math.round(y + v) * N + Math.round(x + u)]) put(x + u, y + v, OUT);
      });
    }
    S.tw(t, 48, 8, [-6, 8, 26], 4, cL, OUT);
    S.tw(t, 48, 30, [10, -14, 14], 4, cL, OUT);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % F) + F) % F;
    let c = cache[t];
    if (!c) { render(t); c = cache[t] = buf.slice(); }
    screen.set(c);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_heal_plus_green_iso;
}
]);
