window.pixelBatch("9801-iso",[
function(){
const ui_bar_chart_iso = (() => {
  // 縦棒グラフ　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 40, OY = 53;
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

  const OUT = hx("1d1838");
  const base = ramp("3c3f63 6a7099 a4acd0 cdd5ee f2f5ff");
  const grid = ramp("32355a 5a6090 8c94bc b4bcdc dce2f6");
  const BAR = [ramp("14286e 2350b0 3573e4 5596ff b4d4ff"), ramp("0d4f78 157ca8 24b4dc 4fdcf6 d2fbff"), ramp("0f5034 1a7c40 30b854 5ee470 d4ffc4")];
  const H = [12, 22, 33];
  function grow(t, i) {
    if (t < 6) return 1;
    if (t < 12) return 1 - (t - 5) / 6 * 0.8;
    const u = clamp((t - 12 - i * 4) / 10) - 1;
    return 0.2 + 0.8 * (1 + 2.4 * u * u * u + 1.4 * u * u);
  }
  function build(t) {
    S.box(0, 0, -3, 8, 23.5, 2.5, base, (x, y, z, nx, ny, nz) => nz > 0.5 && (Math.abs(Math.abs(y) - 7) < 0.7 || Math.abs(x - 6.6) < 0.6) ? grid : base);
    const sweep = (t - 30) * 4 - 4;
    for (let i = 0; i < 3; i++) {
      const cy = 14 - i * 14, h = H[i] * grow(t, i), m = BAR[i], shine = [m[2], m[3], m[4], WHITE, WHITE];
      S.box(0, cy, h / 2 - 0.5, 5.5, 5.5, h / 2, m, (x, y, z, nx, ny, nz) => {
        const d = z + (x - y + cy) * 0.5 - sweep;
        if (d > 0 && d < 4) return shine;
        if (nz < 0.5 && ny > 0.5 && x < -3 && x > -4.4 && z < h - 3 && z > 2) return shine;
        return m;
      });
    }
    S.tw(t, 48, 33, [2, -15, H[2] + 2], 4, hx("ffe66d"), OUT);
    S.tw(t, 48, 27, [0, 1, H[1] + 6], 3, hx("8ff0ff"), OUT);
    S.tw(t, 48, 45, [-2, 17, H[0] + 8], 3, hx("ffe66d"), OUT);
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
return ui_bar_chart_iso;
},
function(){
const ui_shield_check_iso = (() => {
  // 安全確認の盾　12fps・32コマ（2:1アイソメ立体）
  const F = 32, OX = 38, OY = 43;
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

  const OUT = hx("0c2a20");
  const rim = ramp("2f6f58 56a888 9ee4c4 d0fce4 ffffff");
  const side = ramp("06352a 0a5236 127a40 1c9c4a 4fd070");
  const face = ramp("0a5a38 11803f 20ac52 3cd064 a8fcb8");
  const shine = ramp("46b870 78dc94 b4f8c4 e0ffe8 ffffff");
  const white = ramp("6c8c90 b0ccc8 e8faf0 fffefd ffffff");
  const P = [[-23, 20], [-13, 22], [0, 27], [13, 22], [23, 20], [22, 5], [18, -9], [11, -19], [0, -27], [-11, -19], [-18, -9], [-22, 5]];
  const mid = P.map(p => [p[0] * 0.82, p[1] * 0.82 + 0.4]);
  const CHECK = [[-14, -3], [-9, 4], [-3.5, 1], [9.5, 19], [15, 15], [-3.5, -10]];
  function build(t) {
    const bob = 1.6 * Math.sin(t / 32 * Math.PI * 2), pos = (t - 5) * 6.4 - 44;
    const light = (x, z, m) => {
      const d = x * 0.9 + z - pos;
      return (d > -3.5 && d < 3.5) || (d > 6 && d < 8) ? shine : m;
    };
    S.xf(rz(-0.18), [0, 0, 0], [0, 0, bob]);
    S.grp(() => {
      S.prism(1, -7, 0, [P], side);
      S.prism(1, 0, 2.5, [P, mid], rim, (x, y, z) => { const d = x * 0.9 + z - pos; return d > -3.5 && d < 3.5 ? white : rim; });
      S.prism(1, 0, 1, [mid], face, (x, y, z) => light(x, z, face));
    });
    S.line(() => S.prism(1, 1, 6, [CHECK], white));
    S.end();
    S.tw(t, 32, 14, [17, 4, 25], 5, hx("c8ffd8"), OUT);
    S.tw(t, 32, 22, [-23, 4, -14], 4, hx("ffe66d"), OUT);
    S.tw(t, 32, 29, [22, 4, -12], 3, hx("c8ffd8"), OUT);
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
return ui_shield_check_iso;
},
function(){
const gui_heart_half_iso = (() => {
  // 半分ハート体力　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 39, OY = 45;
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

  const OUT = hx("240c1a");
  const red = ramp("5a0a28 9c1030 e02038 ff5058 ffa8a0");
  const gray = ramp("1c1a2a 2e2b40 47445c 66637c 9492a8");
  const gloss = flat("fff0ec"), pink = flat("ff9c9c"), dull = flat("a8a6bc"), seam = flat("32101f"), edge = ramp("8a2038 c04050 ff8088 ffc0b8 fffefd");
  const BEAT = [1, 1.05, 1.11, 1.08, 1.03, 1, 1.05, 1.08, 1.05, 1.02, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const R = 23;
  // 上のくぼみと下の先端がはっきり出るハート形の曲面
  function heart(X, Y, Z) {
    const w = Z * 1.16 - (Math.sqrt(Math.abs(X) + 0.03) - 0.17) * 0.95 + 0.1;
    return X * X + w * w + 5.2 * Y * Y - 1;
  }
  function build(t) {
    const k = BEAT[t];
    S.xf(rz(-0.36));
    S.imp([-R * 1.02 * k, -R * 0.46 * k, -R * 0.96 * k], [R * 1.02, R * 0.46 * k, R * 1.2 * k], (x, y, z) => {
      const s = x < 0 ? R * k : R;
      return heart(x / s, y / s, z / s);
    }, red, (x, y, z, nx, ny) => {
      if (Math.abs(x) < 0.9) return seam;
      if (x < 0) {
        const u = x / k, w = z / k;
        if (ny > 0.2 && ((u + 15.5) / 2.6) ** 2 + ((w - 14) / 4.4) ** 2 < 1) return gloss;
        if (ny > 0.2 && (u + 10) ** 2 + (w - 20) ** 2 < 4) return gloss;
        if (ny > 0.2 && (u + 16) ** 2 + (w - 5) ** 2 < 3.5) return pink;
        return x > -2.4 ? edge : red;
      }
      if (ny > 0.2 && ((x - 10) / 2) ** 2 + ((z - 18) / 2.6) ** 2 < 1) return dull;
      return gray;
    }, 0.9);
    S.end();
    S.tw(t, 24, 2, [-21, 6, 24], 4, hx("ff9c9c"), OUT);
    if (t >= 6 && t < 12) S.star([-27, 3, -4], [1, 2, 2, 2, 1, 1][t - 6], hx("ff5058"), OUT);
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
return gui_heart_half_iso;
},
function(){
const gui_star_three_iso = (() => {
  // 三つ星クリア評価　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 39, OY = 48;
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

  const OUT = hx("3a1a0c");
  const lit = ramp("8a4608 c87a10 f6b41c ffda40 fff6b0");
  const shade = ramp("6a2c06 9c5008 d4860c f2a814 ffd860");
  const wall = ramp("4a1e06 743608 a05408 c87c10 f0b030");
  const POP = [1, 0.9, 1.12, 1.2, 1.17, 1.08, 0.95, 1.03, 1];
  const LIFT = [0, -1, 3, 5, 5, 3, -1, 1, 0];
  const STARS = [[-21, -2, 10.5], [0, 13, 14], [21, -2, 10.5]];
  function star(c, R, T) {
    const V = [], r = R * 0.48;
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
      V.push([c[0] + Math.cos(a) * d * 0.86, c[1], c[2] + Math.sin(a) * d]);
    }
    const apex = [c[0], c[1] + T, c[2]], core = [c[0], c[1] - 0.5, c[2]];
    S.grp(() => {
      for (let i = 0; i < 10; i++) S.solid([V[i], V[(i + 1) % 10], apex, core], [[0, 1, 2], [0, 1, 3], [1, 2, 3], [0, 2, 3]], i % 2 ? shade : lit);
      S.prism(1, c[1] - 4, c[1] + 0.2, [V.map(p => [p[0], p[2]])], wall);
    });
  }
  function build(t) {
    for (const i of [0, 2, 1]) {
      const [d, h, R] = STARS[i], k = t - 4 - i * 9, on = k >= 0 && k < 9;
      const f = i === 1 ? 2.5 : 0;
      const c = [d / 2 + f, -d / 2 + f, h + f + (on ? LIFT[k] : 0)];
      S.xf(rz(-0.34), c);
      star(c, R * (on ? POP[k] : 1), 5.5);
      S.end();
      S.tw(t, 48, 7 + i * 9, [d / 2 + 6, -d / 2 - 2, h + R + 2], 4, hx("ffe66d"), OUT);
    }
    S.tw(t, 48, 36, [-13, 13, -6], 4, hx("fff2a0"), OUT);
    S.tw(t, 48, 41, [9, -9, 27], 3, hx("fff2a0"), OUT);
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
return gui_star_three_iso;
},
function(){
const gui_coin_gold_spin_iso = (() => {
  // 回転する金貨　12fps・24コマ（2:1アイソメ立体）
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

  const OUT = hx("3a1a08");
  const rim = ramp("7a3a08 b46808 eca418 ffd038 fff4a8");
  const reed = ramp("5a2806 8a4a06 bc760c e4a018 f8d058");
  const disc = ramp("6a3006 a45806 d8900c f4b820 ffe478");
  const mark = ramp("8a4a08 d08c14 ffcc30 ffe870 fffefd");
  const glint = ramp("c88c18 ffd850 fff0a0 fffadc ffffff");
  const Ru = 20, Rz = 27;
    const STAR = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? 0.26 : 0.6;
    return [Math.cos(a) * d * Ru, Math.sin(a) * d * Rz];
  });
  function build(t) {
    const sweep = (t % 24) * 4.6 - 46;
    const band = (x, z, m) => { const d = x + z * 0.8 - sweep; return (d > 0 && d < 5) || (d > 8 && d < 10) ? glint : m; };
    S.xf(rz(-0.5 + t / 24 * Math.PI));
    S.grp(() => {
      S.ring(1, -5.5, 5.5, 0, 0, Ru, Rz, 0.77, rim, (x, y, z, nx, ny) => {
        if (Math.abs(ny) > 0.5) return band(x, z, rim);
        const q = Math.hypot(x / Ru, z / Rz);
        if (q > 0.9) return Math.floor(Math.atan2(z / Rz, x / Ru) / Math.PI * 37 + 74) % 2 ? reed : rim;
        return reed;
      });
      S.ring(1, -3, 3, 0, 0, Ru * 0.79, Rz * 0.79, 0, disc, (x, y, z) => band(x, z, disc));
    });
    S.line(() => S.prism(1, -5, 5, [STAR], mark, (x, y, z, nx, ny) => Math.abs(ny) > 0.5 ? band(x, z, mark) : disc));
    S.end();
    S.tw(t, 24, 2, [-17, 6, 20], 5, hx("fff2a0"), OUT);
    S.tw(t, 24, 14, [18, -4, -19], 4, hx("ffe66d"), OUT);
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
return gui_coin_gold_spin_iso;
},
function(){
const gui_gem_diamond_ui_iso = (() => {
  // 課金ダイヤ宝石　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 40, OY = 38;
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

  const OUT = hx("122860");
  const pale = ramp("2c60b0 4c94e0 80ccf8 b8ecff ffffff");
  const ice = ramp("163c94 2060c4 2c98e4 58c4f8 c8f4ff");
  const deep = ramp("101c5c 182e8c 2250bc 2c80dc 70c8f8");
  const table = ramp("3c74c0 68a8e8 a0dcff ccf2ff ffffff");
  const white = ramp("68a8e8 a8e0ff e8fcff ffffff ffffff");
  const low = [flat("182e8c"), flat("2250bc"), flat("2c74d8"), flat("48a8ec"), flat("86d4fc")];
  const rimLine = ramp("5c98e0 8cc8f8 bce8ff e4fbff ffffff");
  const Rg = 20, Ht = 9;
  const PL = [0, 0, 1, Ht];
  function facet(a, tilt, px, pz, cut) {
    const n = [Math.cos(a) * Math.sin(tilt), Math.sin(a) * Math.sin(tilt), Math.cos(tilt)];
    PL.push(n[0], n[1], n[2], n[0] * Math.cos(a) * px + n[1] * Math.sin(a) * px + n[2] * pz - cut);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, b = a + Math.PI / 8;
    facet(b, 0.76, Rg, 0, 0);            // 上側の大きな面
    facet(a, 0.54, 10.6, Ht, 0.9);       // 天面の角を落とす面
    facet(b, Math.PI - 0.94, Rg, 0, 0);  // 下側の大きな面
    facet(a, Math.PI - 1.14, 21.4, 0, 1.3);
    PL.push(Math.cos(b), Math.sin(b), 0, Rg - 0.5);
  }
  // 面の境目（稜線）までの近さ
  function ridge(x, y, z) {
    let a = 1e9, b = 1e9;
    for (let i = 0; i < PL.length; i += 4) {
      const v = PL[i + 3] - PL[i] * x - PL[i + 1] * y - PL[i + 2] * z;
      if (v < a) { b = a; a = v; } else if (v < b) b = v;
    }
    return b;
  }
  function build(t) {
    const ang = t / 48 * Math.PI / 2, bob = 2 * Math.sin(t / 48 * Math.PI * 2);
    const flash = (t % 24) / 24 * Math.PI * 2;
    S.xf(rz(ang), [0, 0, 0], [0, 0, bob]);
    S.planes(PL, [0, 0, -8], 30, ice, (x, y, z, nx, ny, nz) => {
      const line = ridge(x, y, z) < 0.5;
      if (nz > 0.98) {
        const d = (x * Math.cos(ang) - y * Math.sin(ang)) - (x * Math.sin(ang) + y * Math.cos(ang));
        return line || (d > -9 && d < -5) || (d > -2 && d < -0.5) ? white : table;
      }
      if (line) return nz > -0.1 ? rimLine : ice;
      const az = Math.atan2(ny, nx) + ang;
      const odd = (Math.floor((Math.atan2(ny, nx) + Math.PI * 4 + 0.1) / (Math.PI / 8)) % 2) === 1;
      if (Math.cos(az - flash) > 0.975) return white;
      if (nz > 0) return odd ? pale : ice;
      const f = Math.cos(az - 2);
      return low[(f > 0.85 ? 3 : f > 0.45 ? 2 : f > -0.2 ? 1 : 0) + (odd ? 1 : 0)];
    });
    S.end();
    S.tw(t, 48, 0, [-14, 12, 18], 5, hx("c8f4ff"), OUT);
    S.tw(t, 48, 12, [14, -14, 14], 4, hx("fff2a0"), OUT);
    S.tw(t, 48, 25, [17, 1, -22], 3, hx("c8f4ff"), OUT);
    S.tw(t, 48, 36, [-6, 19, -18], 4, hx("ffffff"), OUT);
    S.tw(t, 48, 42, [-4, -10, 24], 3, hx("ffffff"), OUT);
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
return gui_gem_diamond_ui_iso;
},
function(){
const gui_flag_checkpoint_iso = (() => {
  // 中間地点の赤旗　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 39, OY = 56;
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

  const OUT = hx("2a1420");
  const grass = ramp("1c4a2a 2c7434 48a83c 72cc48 c0f070");
  const grass2 = ramp("1c4a2a 2c7434 3c9438 58b440 a4e060");
  const dirt = ramp("3a1e1c 5e3424 8c5434 b47848 dca870");
  const silver = ramp("3c4060 66709c a4aed0 d8e0f4 ffffff");
  const gold = ramp("7a3a08 b8690c f0a818 ffd23c fff4a8");
  const red = ramp("5c0c24 960e2c dc2434 ff4c48 ffa090");
  const redD = ramp("4a0820 780a28 b01830 d82c38 ff7870");
  const redL = ramp("6c1028 b41830 f4383c ff685c ffc0b0");
  const white = ramp("74709c b4b4d4 e8e8f8 fffefd ffffff");
  function build(t) {
    const ph = t / 24 * Math.PI * 2;
    S.box(0, 0, -3.5, 10.5, 10.5, 3.5, dirt, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.floor(x * 0.9 + 40) * 7 + Math.floor(y * 0.9 + 40) * 5) % 9 < 2 ? grass2 : grass;
      const u = nx > 0.5 ? y : x;
      if (z > -2 - ((Math.floor(u / 3 + 20) % 2) ? 1 : 0)) return grass2;
      return (Math.floor(u * 0.5 + 30) + Math.floor(z * 0.6 + 30) * 3) % 7 === 0 ? ramp.stone || dirt : dirt;
    });
    S.line(() => {
      S.cyl(-7, -1, 0, 3, 4.4, 3.8, silver);
      S.cyl(-7, -1, 3, 41, 1.7, 1.7, silver);
      S.ell([-7, -1, 43.5], [3.2, 3.2, 3.8], gold);
    });
    const N2 = 14, end = [];
    for (let i = 0; i <= N2; i++) {
      const u = i / N2;
      end.push([-5.8 + u * 31, -1 + Math.sin(u * 7.4 - ph) * 3.4 * Math.sqrt(u), 22 + u * 9.2 + Math.sin(u * 5 - ph) * 1.6 * u, 40.5 - u * 8.6 + Math.sin(u * 5 - ph) * 1.6 * u]);
    }
    S.grp(() => {
      S.line(() => {
        for (let i = 0; i < N2; i++) {
          const slope = end[i + 1][1] - end[i][1], m = slope > 0.65 ? redD : slope < -0.65 ? redL : red;
          S.seg(end[i], end[i + 1], 1, m, (x, y, z) => (x - 2.5) ** 2 * 0.8 + (z - 31.5) ** 2 < 16 ? white : m);
        }
      });
    });
    S.tw(t, 24, 3, [-6, 1, 45], 3, hx("fff2a0"), OUT);
    S.tw(t, 24, 15, [10, -8, 5], 3, hx("fff2a0"), OUT);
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
return gui_flag_checkpoint_iso;
},
function(){
const gui_key_gold_ui_iso = (() => {
  // 金の扉カギ印　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 39, OY = 40;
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

  const OUT = hx("2c180c");
  const frame = ramp("3a1c14 6a3418 9c5820 c8862c f4c464");
  const stud = ramp("5a3008 9c6010 dca028 ffd250 fff0b0");
  const back = ramp("0e0c28 1a1844 2a2a68 3c4090 5c68b8");
  const back2 = ramp("12102f 222050 343478 484ca0 6c78c8");
  const gold = ramp("8a4a08 d08c10 ffc828 ffe860 fffce0");
  const glint = ramp("d89c20 ffe060 fff6b8 ffffff ffffff");
  const A = 22, C = 28;
  // 鍵の形は画面上の見え方で決め、枠の面内座標へ写す
  const m = p => [p[0] * 0.82 / 1.24, p[0] * 0.82 / 1.24 * 0.35 - p[1] * 0.82];
  const disc = (cx, cy, r, n = 14) => Array.from({ length: n }, (_, i) => m([cx + Math.cos(i / n * Math.PI * 2) * r, cy + Math.sin(i / n * Math.PI * 2) * r]));
  const BOW = disc(-9, 9, 10), HOLE = disc(-10, 10, 4.4);
  const SHAFT = [[-4.4, 1.6], [-1.6, 4.4], [15.4, -12.6], [16.4, -16.4], [12.6, -15.4]].map(m);
  const TOOTH1 = [[5, -5], [8.4, -8.4], [17.4, 0.6], [14, 4]].map(m);
  const TOOTH2 = [[11.6, -11.6], [15, -15], [21, -9], [17.6, -5.6]].map(m);
  const COLLAR = [[-4, -2], [2, 4], [4.5, 1.5], [-1.5, -4.5]].map(m);
  function build(t) {
    const ph = t / 48 * Math.PI * 2, M = rz(-0.34), sweep = (t - 8) * 3.4 - 30;
    S.xf(M);
    S.grp(() => {
      S.ring(1, -6, -3, 0, 0, A * 0.86, C * 0.86, 0, back, (x, y, z) => Math.hypot(x / A, z / C) < 0.6 ? back2 : back);
      S.ring(1, -6, 2, 0, 0, A, C, 0.8, frame, (x, y, z, nx, ny) => {
        const q = Math.hypot(x / A, z / C);
        return ny > 0.5 && q > 0.875 && q < 0.93 ? stud : frame;
      });
    });
    S.line(() => {
      for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) S.ell([a * A * 0.9, 2, b * C * 0.9], [2.2, 2, 2.6], stud);
    });
    S.xf(mul(M, ry(0.13 * Math.sin(ph))), [0, 0, 0], [0, 0, 0.8 * Math.sin(ph * 2)]);
    const band = (x, y, z, nx, ny) => { const d = x * 1.2 + z - sweep; return ny > 0.5 && d > 0 && d < 4 ? glint : gold; };
    S.line(() => S.grp(() => {
      S.prism(1, -1, 4.5, [BOW, HOLE], gold, band);
      for (const P of [SHAFT, TOOTH1, TOOTH2]) S.prism(1, -1, 4, [P], gold, band);
      S.prism(1, -1, 5.5, [COLLAR], gold, band);
    }));
    const tip = m([17, -17]);
    S.tw(t, 48, 20, [tip[0], 5, tip[1]], 5, hx("fff2a0"), OUT);
    S.end();
    S.tw(t, 48, 0, [-14, 9, 19], 3, hx("fff2a0"), OUT);
    S.tw(t, 48, 34, [13, -5, -20], 4, hx("ffe66d"), OUT);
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
return gui_key_gold_ui_iso;
},
function(){
const gui_potion_slot_iso = (() => {
  // 薬瓶スロット印　12fps・48コマ（2:1アイソメ立体）
  const F = 48, OX = 40, OY = 48;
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

  const OUT = hx("141030");
  const plate = ramp("0e1030 1a1e52 282e74 3a4498 5c6cc4");
  const inlay = ramp("0a0c26 12163c 1c2258 262e70 384488");
  const frame = ramp("182060 28389c 4460c8 7c9cec c8dcff");
  const glow = ramp("3c64c0 5c94f0 8cc8ff d0f0ff ffffff");
  const gold = ramp("7a3a08 b8690c f0a818 ffd23c fff4a8");
  const red = ramp("4a0620 8a0c2c d01c38 f8465a ffb0b4");
  const top = flat("f45466"), deepTop = flat("cc2844"), menis = flat("ffb4b8");
  const glass = ramp("3a5a8a 6490c0 9cc8ec cce8ff ffffff");
  const lip = ramp("4c709c 80a8d4 bce0f8 e8f8ff ffffff");
  const cork = ramp("5a3018 8a5028 b87838 dca45c f8d090");
  const corkD = ramp("4a2814 6c3c1c 985c2c bc8444 dcac68");
  const shineW = flat("ffffff"), bub = hx("ffc0c8"), bubD = hx("ff7c8c");
  function rsq(h, r) {
    const p = [];
    for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 4; i++) {
      const a = (a0 + i / 4) * Math.PI / 2;
      p.push([sx * (h - r) + Math.cos(a) * r, sy * (h - r) + Math.sin(a) * r]);
    }
    return p;
  }
  const OUTER = rsq(18.5, 6), INNER = rsq(14.5, 4.5), BASE = rsq(18.5, 6);
  function build(t) {
    const ph = t / 48 * Math.PI * 2, run = ph % (Math.PI * 2);
    S.grp(() => {
      S.prism(2, -8, -4, [BASE], plate);
      S.prism(2, -4, -3, [INNER], inlay, (x, y) => Math.hypot(x, y) < 11 ? plate : inlay);
      S.prism(2, -4, 0, [OUTER, INNER], frame, (x, y, z, nx, ny, nz) => {
        const d = Math.atan2(Math.sin(Math.atan2(y, x) - run), Math.cos(Math.atan2(y, x) - run));
        return Math.abs(d) < 0.55 || Math.abs(Math.abs(d) - Math.PI) < 0.3 ? glow : frame;
      });
    });
    for (const [cx, cy] of [[14.2, 14.2], [-14.2, 14.2], [14.2, -14.2]]) S.line(() => S.ell([cx, cy, 0.5], [2, 2, 2.2], gold));
    const level = 10 + 0.5 * Math.sin(ph * 2), slosh = 1.9 * Math.sin(ph * 2);
    const surf = (x, y) => level + slosh * (x - y) / 14;
    const hl = (nx, ny, nz) => nx * -0.28 + ny * 0.78 + nz * 0.56;
    S.line(() => S.grp(() => {
      S.ell([0, 0, 10], [10.5, 10.5, 13], glass, (x, y, z, nx, ny, nz) => {
        if (hl(nx, ny, nz) > 0.965) return shineW;
        const w = surf(x, y);
        if (z < w) return z > w - 0.9 ? menis : red;
        if (nx * -0.55 + ny * 0.83 > 0.9 && z > 12 && z < 19) return shineW;
        const d = z - level, px = x - d, py = y - d;
        if ((px * px + py * py) / 96 + ((level - 10) / 12.2) ** 2 < 1) return (px - 4) ** 2 / 10 + (py - 1) ** 2 / 10 < 1 ? menis : px + py < -5 ? deepTop : top;
        return glass;
      });
      S.cyl(0, 0, 20, 27.5, 4.4, 4.2, glass, (x, y, z, nx, ny) => nx * -0.4 + ny * 0.9 > 0.93 ? shineW : glass);
      S.cyl(0, 0, 26.5, 30, 6, 6, lip);
    }));
    S.line(() => S.cyl(0, 0, 30, 35.5, 4, 4.6, cork, (x, y, z) => (Math.floor(x * 1.3 + 20) * 3 + Math.floor(z * 1.4 + y + 40)) % 7 === 0 ? corkD : cork));
    for (let i = 0; i < 3; i++) {
      const p = ((t / 24) + i / 3) % 1;
      const s = scr([[-1, 5, -2], [4, 1, -2], [3, 6, -2]][i]);
      S.over(() => {
        put(s[0], s[1] - p * 7, p > 0.75 ? bubD : bub);
        if (i === 0) put(s[0] + 1, s[1] - p * 7, bubD);
      });
    }
    S.tw(t, 48, 10, [-8, 6, 29], 4, hx("ff9ca4"), OUT);
    S.tw(t, 48, 34, [11, -9, 20], 4, hx("8cd8ff"), OUT);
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
return gui_potion_slot_iso;
},
function(){
const gui_map_pin_quest_iso = (() => {
  // クエスト目的旗　12fps・24コマ（2:1アイソメ立体）
  const F = 24, OX = 40, OY = 48;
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

  const OUT = hx("321808");
  const gold = ramp("7a3a08 b8690c eca418 ffd23c fff4a8");
  const bright = ramp("b8700c eca418 ffd850 fff4a0 ffffff");
  const paper = ramp("8a6438 b89058 dcbc80 f4dca4 fff4d0");
  const land = ramp("245c34 3c7c3c 60a448 88c45c bce088");
  const sea = ramp("1c4c84 2870b4 409cd8 6cc4ec b0e8fc");
  const path = flat("b83028"), cross = flat("8c1c20"), ripple = flat("fff8e0");
  const silver = ramp("3c4060 66709c a4aed0 d8e0f4 ffffff");
  const red = ramp("5c0c24 960e2c e02434 ff4c48 ffa090");
  const redD = ramp("4a0820 780a28 b01830 d82c38 ff7870");
  const redL = ramp("6c1028 b41830 f83c3c ff685c ffc0b0");
  function build(t) {
    const ph = t / 24 * Math.PI * 2, pulse = t % 12 < 6;
    S.grp(() => {
      S.ring(2, -8, 0, 0, 0, 18.5, 18.5, 0, paper, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return paper;
        const ring = 5 + (t % 12) / 12 * 10;
        if (Math.abs(Math.hypot(x, y) - ring) < 0.75 && t % 12 < 10) return ripple;
        if ((x - 10) ** 2 + (y + 7) ** 2 < 24 || (x - 6) ** 2 + (y + 11) ** 2 < 16) return sea;
        if ((x + 9) ** 2 / 40 + (y - 5) ** 2 / 18 < 1 || (x + 5) ** 2 + (y + 11) ** 2 < 17 || (x - 6) ** 2 + (y - 12) ** 2 < 11) return land;
        const a = Math.abs(x - y * 0.25 - 5), b = y - 8;
        if (Math.abs(Math.abs(x - 8) - Math.abs(b)) < 0.8 && Math.abs(b) < 2.6) return cross;
        if (y > 0 && y < 6.5 && Math.abs(x - y * 1.1) < 0.9 && Math.floor(y * 0.8) % 2 === 0) return path;
        return a < 0 ? land : paper;
      });
      S.ring(2, -8, 2.5, 0, 0, 23, 23, 0.8, gold, (x, y, z, nx, ny, nz) => {
        const q = Math.hypot(x, y) / 23;
        if (nz > 0.5) return q > 0.87 && q < 0.93 ? bright : pulse && q > 0.93 ? bright : gold;
        return z > -1 && pulse ? bright : z < -5 ? ramp("4a2004 7a3a08 a85c0c c87c10 e8a830") : gold;
      });
    });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      S.line(() => S.ell([Math.cos(a) * 20.6, Math.sin(a) * 20.6, 2.5], [1.8, 1.8, 2.2], bright));
    }
    S.line(() => {
      S.cyl(0, 0, 0, 2.5, 4.2, 3.4, gold);
      S.cyl(0, 0, 2, 33, 1.5, 1.5, silver);
      S.ell([0, 0, 34.5], [2.8, 2.8, 3.3], gold);
    });
    const N2 = 12, end = [];
    for (let i = 0; i <= N2; i++) {
      const u = i / N2, wv = Math.sin(u * 5 - ph) * 1.4 * u;
      end.push([1 + u * 21, Math.sin(u * 7 - ph) * 2.8 * Math.sqrt(u), 17 + u * 6.4 + wv, 32 - u * 6.6 + wv]);
    }
    S.line(() => S.grp(() => {
      for (let i = 0; i < N2; i++) {
        const slope = end[i + 1][1] - end[i][1];
        S.seg(end[i], end[i + 1], 0.9, slope > 0.55 ? redD : slope < -0.55 ? redL : red);
      }
    }));
    S.tw(t, 24, 4, [-2, 2, 36], 4, hx("fff2a0"), OUT);
    S.tw(t, 24, 16, [-18, 9, 7], 3, hx("fff2a0"), OUT);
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
return gui_map_pin_quest_iso;
}
]);
