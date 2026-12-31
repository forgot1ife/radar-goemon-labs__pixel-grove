window.pixelBatch("8081-iso",[
function(){
const mantis_raptorial_claw_iso = (() => {
  // 鋭い棘が並ぶカマキリの鎌前脚　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 47; OX = 41;
  const green = ramp("#6cc832", 0.55), greenL = ramp("#a6e04a", 0.45), dark = ramp("#3f8a2c", 0.5), spine = ramp("#f2f6d8", 0.35), brown = ramp("#8a5a28", 0.5);
  const P = (u, v, w) => [u / 2 + (w || 0), -u / 2 + (w || 0), v];
  function build(t, S) {
    const f = t % 48;
    const ease = q => q * q * (3 - 2 * q);
    const e = f < 16 ? 0 : f < 21 ? ease((f - 16) / 5) : f < 28 ? 1 : f < 42 ? 1 - ease((f - 28) / 14) : 0;
    const br = sin(t, 2) * 0.8;
    const stripe = (x, y, z) => { const u = x - y, v = z - (-9 + (u + 12) * 0.75 + br); return v < -2.2 ? greenL : v > 3.4 ? dark : green; };
    S.grp(() => S.chain([P(-28, -19), P(-20, -17), P(-12, -9 + br)], 2.8, 3.8, green, (x, y, z) => z < -15 ? dark : green), true);
    S.grp(() => S.chain([P(-12, -9 + br), P(-2, -2.5 + br), P(12, 9 + br)], 4.9, 3.4, green, stripe), true);
    for (let i = 0; i < 7; i++) {
      const u = -10 + i * 2.7, v = -9 + (u + 12) * 0.75 + br + 4.4;
      S.grp(() => S.chain([P(u, v - 1, 1), P(u - 1.4, v + (i % 2 ? 2.4 : 3.8), 1)], 1.6, 0.5, spine), true);
    }
    const J = [13, 10 + br], th = (163 - 105 * e) * Math.PI / 180, L = 23;
    const dir = [Math.cos(th), Math.sin(th)], nrm = [-dir[1], dir[0]];
    const s = e > 0.5 ? 1 : -1;
    const flip = 1;
    const at = (l, o, w) => P(J[0] + dir[0] * l + nrm[0] * o * flip, J[1] + dir[1] * l + nrm[1] * o * flip, w);
    S.grp(() => S.chain([at(0, 0, 4), at(9, -2.2, 4), at(18, -1.6, 4), at(L, 1.5, 4)], 3.2, 1.5, greenL), true);
    for (let i = 0; i < 6; i++) {
      const l = 6 + i * 2.8;
      S.grp(() => S.chain([at(l, 1, 5), at(l - 1, i % 2 ? 4.2 : 5.4, 5)], 1.4, 0.45, spine), true);
    }
    S.grp(() => S.chain([at(L, 1.5, 4), at(L + 2.4, 5.5, 4), at(L + 0.6, 8.2, 4)], 1.8, 0.6, brown), true);
    S.grp(() => S.chain([at(L - 2, -1, 5), at(L + 4, -4, 5), at(L + 6, -2.4, 5), at(L + 8, -3.6, 5)], 1.5, 0.9, dark), true);
    S.ball(P(J[0], J[1], 5), 3.8, dark);
    S.ball(P(J[0], J[1] + 0.5, 7), 2, greenL);
    S.ball(P(-12, -9 + br, 3), 3.4, dark);
    S.path([P(-9, -6 + br, 7), P(-2, -1 + br, 7), P(9, 8 + br, 6)], greenL[4], 4);
    if (f >= 18 && f < 25) for (let k = 0; k < 3; k++) {
      const a = 2.2 - k * 0.3;
      for (let i = 0; i < 8; i++) {
        const b = a - i * 0.07, R = 15 + k * 4;
        const q = P(J[0] + Math.cos(b) * R, J[1] + Math.sin(b) * R, 2), pr = S.scr(q);
        S.dot(pr[0], pr[1], k ? MISTL : WHITE);
      }
    }
    S.tw(t, 22, P(J[0] + 8, J[1] + 20, 8));
    S.tw(t, 40, P(-20, 2, 8));
  }

  return draw;
})();
return mantis_raptorial_claw_iso;
},
function(){
const fx_origami_star_confetti_iso = (() => {
  // 立体星折り紙が舞うカラフル祝福効果　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 41;
  const cols = [ramp("#e8323c", 0.45), ramp("#ffc519", 0.45), ramp("#2f9fe8", 0.45), ramp("#f56fb0", 0.4)];
  const P = (u, v, w) => [u / 2 + (w || 0), -u / 2 + (w || 0), v];
  function star(S, c, R, mat, spin, roll) {
    const n = norm([1 + Math.sin(spin) * 0.9, 1 - Math.sin(spin) * 0.9, 0.75]);
    const u = norm(cross([0, 0, 1], n)), v = cross(n, u);
    const pt = (i) => {
      const a = roll + i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? R * 0.52 : R;
      return [0, 1, 2].map(k => c[k] + u[k] * Math.cos(a) * r + v[k] * Math.sin(a) * r);
    };
    const apex = [0, 1, 2].map(k => c[k] + n[k] * R * 0.5);
    S.grp(() => {
      for (let i = 0; i < 10; i++) {
        const a = roll + (i + 0.5) * Math.PI / 5 + Math.PI / 2;
        const lit = -Math.cos(a) * 0.6 + Math.sin(a) * 0.8;
        const base = lit > 0.55 ? 3 : lit > -0.2 ? 2 : 1;
        S.tri(apex, pt(i), pt(i + 1), mat, Math.min(4, base + (i % 2 ? 1 : 0)));
      }
    }, true);
    const q = S.scr(apex);
    S.dot(q[0], q[1], mat[4]);
    if (R > 6) S.dot(q[0] - 1, q[1] - 1, WHITE);
  }
  function build(t, S) {
    const pulse = 1 + 0.08 * sin(t, 4);
    star(S, P(0, 1, 6), 12 * pulse, cols[1], sin(t, 1) * 0.85, sin(t, 2) * 0.16);
    for (let i = 0; i < 8; i++) {
      const p = ((t + i * 18) % 48) / 48;
      const ang = i * TAU / 8 + 0.38;
      const d = 13 + 13 * (1 - (1 - p) * (1 - p));
      const R = 2.4 + 5 * Math.pow(Math.sin(Math.PI * Math.min(1, p * 0.92 + 0.06)), 0.6);
      star(S, P(Math.cos(ang) * d * 1.04, Math.sin(ang) * d + 1 - p * p * 4, (i % 3) * 2 - 2), R, cols[(i + (i > 3 ? 1 : 0)) % 4], p * TAU * 2 + i, p * TAU * (i % 2 ? 1 : -1) * 0.8 + i);
    }
    for (let i = 0; i < 18; i++) {
      const p = ((t + i * 8) % 48) / 48, ang = i * 2.39996;
      const d = 8 + p * 22, x = 40 + Math.cos(ang) * d * 1.05, y = OY + Math.sin(ang) * d + p * p * 5;
      const c = cols[i % 4];
      S.dot(x, y, c[3]); S.dot(x + 1, y, c[2]);
      if (Math.floor((t + i) / 3) % 2) S.dot(x, y + 1, c[1]); else S.dot(x + 1, y - 1, c[4]);
    }
    S.tw(t, 0, P(-20, 14, 8));
    S.tw(t, 16, P(22, 4, 8));
    S.tw(t, 32, P(-4, -20, 8));
  }

  return draw;
})();
return fx_origami_star_confetti_iso;
},
function(){
const glass_ointment_slab_iso = (() => {
  // 軟膏を練るガラスの調剤練板　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 49; OX = 39; K = 0.91;
  const glass = ramp("#a4dcdc", 0.35), edge = ramp("#4fa6ae", 0.45), sheen = flat("#eefcfc"), cream = ramp("#f4f0e4", 0.28), gloss = flat("#ffffff");
  const steel = ramp("#b4bccb", 0.5), wood = ramp("#6e3628", 0.5), brass = ramp("#d8a83c", 0.45);
  const A = 17;
  function build(t, S) {
    const s = sin(t, 2), m = s * 8;
    S.box(0, 0, 3.5, A, A, 3.5, glass, (x, y, z, hin, nz) => {
      if (nz > 0.5) {
        if (Math.max(Math.abs(x), Math.abs(y)) > A - 1.3) return sheen;
        const d = x - y;
        if ((d > -25 && d < -21) || (d > -18 && d < -16.6) || (d > 22 && d < 24)) return sheen;
        return glass;
      }
      if (z > 6) return sheen;
      if (z < 1.6) return sheen;
      return edge;
    });
    const path = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26, x = -12 + u * 24, y = 3 + Math.sin(u * Math.PI * 2.1) * 4.5;
      path.push([x, y, 7.4]);
    }
    S.grp(() => path.forEach((p, i) => {
      const k = Math.sin(Math.PI * (0.08 + 0.84 * i / 26));
      S.ell(p[0], p[1], p[2], 2.2 + k * 2.2, 2.2 + k * 2.2, 1.2 + k * 2, cream);
    }), true);
    S.grp(() => S.ell(-9, -9, 7.5, 5, 4.5, 3.4, cream), true);
    S.ell(-8, -8, 10, 2.5, 2.3, 2, cream);
    S.path(path.slice(3, 24).map(p => [p[0], p[1] - 1.5, 11]), gloss[0], 4);
    const lit = 4 + Math.floor((s + 1) * 9);
    S.path(path.slice(lit, lit + 5).map(p => [p[0], p[1] + 1.2, 10.5]), gloss[0], 4);
    S.path(path.slice(2, 25).map(p => [p[0], p[1] + 2.4, 9.5]), C("#cfc6c0"), 3);
    const tip = [m * 0.95 + 1, 3 + Math.sin((m + 13) / 24 * TAU) * 2, 10.5];
    S.axis(tip, [0.3, -0.62, 0.62]);
    S.grp(() => {
      S.box(0, 0, 8, 2.6, 0.9, 8, steel, (x, y, z) => Math.abs(x + 1) < 0.6 ? sheen : steel);
      S.cyl(0, 0, -2, 0, 1.5, 2.6, steel);
    }, true);
    S.grp(() => S.cyl(0, 0, 16, 19, 2.6, 2.6, brass), true);
    S.grp(() => {
      S.cyl(0, 0, 19, 32, 2.8, 3.4, wood, (x, y, z) => (z > 21 && z < 22) || (z > 28 && z < 29) ? brass : wood);
      S.ell(0, 0, 32, 3.4, 3.4, 2.8, wood);
    }, true);
    S.end();
    S.tw(t, 6, [-14, 13, 8]);
    S.tw(t, 22, [15, -12, 8]);
    S.tw(t, 38, [15, 14, 7]);
  }

  return draw;
})();
return glass_ointment_slab_iso;
},
function(){
const ceramic_katakuchi_bowl_iso = (() => {
  // 注ぎ口が付いた黒釉の片口抹茶鉢　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 52; OX = 38; K = 0.91;
  const glaze = ramp("#4a3840", 0.55), glazeR = ramp("#8a4a30", 0.5), sheen = ramp("#a795ac", 0.35), tea = ramp("#86b83a", 0.42), foam = ramp("#c4e072", 0.35), froth = flat("#eef8c0");
  const bamboo = ramp("#e2bc70", 0.45), bambooD = ramp("#a87c3e", 0.45), thread = ramp("#35222e", 0.3);
  function build(t, S) {
    const cx = 4, cy = -4, R = 16.5;
    S.grp(() => S.cyl(cx, cy, 0, 4.5, 9, 9.5, glazeR, (x, y, z) => z < 1.5 ? bambooD : glazeR), true);
    S.grp(() => {
      S.tube(cx, cy, 4, 22, 11, R, 2.4, 18.5, glaze, (x, y, z, hin, nz) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
        if (hin) {
          if (nz > 0.9) {
            const wv = Math.sin(r * 0.9 - t / N * TAU * 2);
            const h = hash(Math.floor((x + 40) / 2), Math.floor((y + 40) / 2));
            const pop = (Math.floor(h * 48) + t) % 48;
            if (h > 0.7 && pop < 26) return pop > 18 ? froth : foam;
            if (r > R - 4) return foam;
            return wv > 0.45 ? foam : tea;
          }
          return glaze;
        }
        if (nz > 0.9) return sheen;
        const a = Math.atan2(dy, dx);
        if (a > 1.85 && a < 2.12 && z > 10 && z < 19) return sheen;
        if (z < 8 + Math.sin(a * 5) * 1.6) return glazeR;
        if (hash(Math.floor(a * 14), Math.floor(z)) > 0.93) return glazeR;
        return glaze;
      });
    }, true);
    const k = 0.707;
    const L = [cx + (R - 1) * k + 3.6, cy - (R - 1) * k + 3.6], Rr = [cx + (R - 1) * k - 3.6, cy - (R - 1) * k - 3.6], tp = [cx + (R + 9) * k, cy - (R + 9) * k];
    S.grp(() => {
      S.tri([L[0], L[1], 22], [Rr[0], Rr[1], 22], [tp[0], tp[1], 23], glaze, 3);
      S.tri([L[0], L[1], 22], [tp[0], tp[1], 23], [L[0] - 1, L[1] + 1, 15], glaze, 2);
      S.tri([Rr[0], Rr[1], 22], [tp[0], tp[1], 23], [L[0] - 1, L[1] + 1, 15], glaze, 1);
    }, true);
    S.line([L[0], L[1], 22.5], [tp[0], tp[1], 23.5], sheen[2], 3);
    S.line([L[0] - 3, L[1] - 1, 21], [tp[0] - 2, tp[1] + 2, 23], tea[2], 3);
    const wx = -8, wy = 15;
    S.grp(() => S.cyl(wx, wy, 0, 11, 4.2, 4.2, bamboo, (x, y, z) => (z > 1.5 && z < 2.6) ? bambooD : bamboo), true);
    S.grp(() => S.cyl(wx, wy, 11, 13.5, 4.6, 4.6, thread), true);
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      const p = (r, z) => [wx + Math.cos(a) * r, wy + Math.sin(a) * r, z];
      S.grp(() => S.chain([p(3, 13), p(5.6, 18), p(5.6, 22), p(3, 24.5)], 0.75, 0.65, i % 2 ? bamboo : bambooD), true);
    }
    S.grp(() => S.cyl(wx, wy, 13, 20, 2, 2.6, bambooD), true);
    S.steam([cx - 7, cy - 4, 28], 14, t, 0);
    S.steam([cx + 3, cy - 8, 30], 12, t, 2);
    S.tw(t, 12, [cx - 11, cy + 11, 18]);
    S.tw(t, 34, [cx + 5, cy + 3, 21], foam[4]);
  }

  return draw;
})();
return ceramic_katakuchi_bowl_iso;
},
function(){
const japanese_tatara_iron_hut_iso = (() => {
  // 火花が舞う日本古来のたたら製鉄小屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 54; K = 0.855;
  const soil = ramp("#8a5a3a", 0.5), soilL = ramp("#b4845a", 0.4), wall = ramp("#7a4a32", 0.55), plank = ramp("#5c3426", 0.5), beam = ramp("#a86c3e", 0.45);
  const thatch = ramp("#b98a3c", 0.6), thatchD = ramp("#7e5728", 0.6), thatchL = ramp("#d6aa58", 0.45), dark = flat("#2a1418");
  const fire = [flat("#c4221c"), flat("#f0541c"), flat("#ff9a1e"), flat("#ffe36a")];
  const smoke = ramp("#cfcbd8", 0.3);
  function build(t, S) {
    const fl = Math.floor(t / 3);
    S.box(0, 0, -2.5, 16.5, 16.5, 2.5, soil, (x, y, z, hin, nz) => {
      if (nz > 0.5) {
        const glow = Math.hypot(x, y - 14) < 5.5 + Math.sin(t / N * TAU * 6) * 0.8;
        if (glow) return ramp("#d86a34", 0.4);
        return hash(Math.floor(x / 2), Math.floor(y / 2)) > 0.7 ? soilL : soil;
      }
      return hash(Math.floor((x + y) / 3), Math.floor(z)) > 0.75 ? soilL : soil;
    });
    S.grp(() => S.box(0, 0, 7.5, 12.5, 12.5, 7.5, wall, (x, y, z, hin, nz) => {
      if (y > 12.3) {
        const ax = Math.abs(x), arch = 9.5 - (x * x) * 0.09;
        if (ax < 6 && z < arch) {
          const f = hash(Math.floor(x * 0.7 + 20), fl) * 4;
          const h = 2.5 + f - ax * 0.45;
          if (z < h * 0.45) return fire[3];
          if (z < h) return fire[2];
          if (z < h + 2) return fire[1];
          return z < h + 4 ? fire[0] : dark;
        }
        if (ax < 7.6 && z < arch + 1.8) return soilL;
      }
      const u = y > 12.3 ? x : y;
      if (z > 13 || Math.abs(u) > 10.8) return beam;
      return (Math.floor((u + 40) / 3) % 2) ? wall : plank;
    }), true);
    const th = (x, y, z) => {
      const r = Math.floor((z - 14) / 4);
      if ((z - 14) % 4 < 1) return thatchD;
      const h = hash(Math.floor(x * 0.9 + r * 3), r);
      return h > 0.72 ? thatchL : h < 0.3 ? thatchD : thatch;
    };
    S.grp(() => S.xpr(-15.5, 15.5, [[-17, 14], [17, 14], [3, 29], [-3, 29]], thatch, (x, y, z, hin, nz, nx) => {
      if (nx > 0.5) {
        if (z < 16.5 || Math.abs(y) > 15.2 - (z - 14) * 0.95) return th(y, x, z);
        return (Math.floor((y + 40) / 3) % 2) ? wall : plank;
      }
      return th(x, y, z);
    }), true);
    S.grp(() => S.box(0, 0, 31.5, 6, 4.5, 3, beam, (x, y, z) => {
      const u = y > 4.3 ? x : y;
      return (z > 30 && z < 33.4 && Math.floor((u + 20) / 1.6) % 2) ? dark : beam;
    }), true);
    S.grp(() => S.xpr(-8.5, 8.5, [[-7, 34], [7, 34], [0, 40]], thatch, (x, y, z) => ((z - 34) % 3 < 1 ? thatchD : thatch)), true);
    S.grp(() => S.box(0, 0, 40, 8.5, 1.2, 1, plank), true);
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const r = 1.2 + 2.8 * Math.sin(Math.PI * (p * 0.8 + 0.12));
      S.grp(() => {
        S.ball([1 + p * 10 + Math.sin(p * 9) * 1.2, -3 - p * 8, 43 + p * 9], r, smoke);
        S.ball([p * 9 + 4, -p * 7 - 3, 42 + p * 9], r * 0.65, smoke);
      }, true);
    }
    for (let i = 0; i < 9; i++) {
      const p = ((t * 2 + i * 11) % 48) / 48;
      const q = S.scr([hash(i, 3) * 12 - 6, hash(i, 7) * 6 - 3, 36]);
      const x = q[0] + Math.sin(p * 7 + i) * 3 + (hash(i, 5) - 0.5) * 20 * p, y = q[1] - p * 20;
      S.dot(x, y, p < 0.5 ? C("#ff7a1c") : C("#e8321e"));
      if (p < 0.3) S.dot(x, y - 1, C("#ffd24a"));
    }
    S.tw(t, 14, [0, 13, 4], fire[3][0]);
  }

  return draw;
})();
return japanese_tatara_iron_hut_iso;
},
function(){
const coral_pearl_buckler_iso = (() => {
  // 紅珊瑚と白真珠が映える海の騎士丸盾　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 40;
  const sea = ramp("#1e78b8", 0.45), seaL = ramp("#38a6d8", 0.35), deep = ramp("#155a94", 0.45), coral = ramp("#ee3b3c", 0.45), coralL = ramp("#ff7a62", 0.3);
  const pearl = ramp("#eef0fa", 0.34), gold = ramp("#d9a83e", 0.5), bub = C("#8fdcff"), bubD = C("#3f9fe0");
  const R = 23;
  function build(t, S) {
    S.axis([0, 0, sin(t, 1) * 1.2], [0.3, 1, 0.3]);
    S.grp(() => S.cyl(0, 0, -7, 0, R, R, gold, (x, y, z, hin, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.9) {
        if (r > 17.5) return r > R - 1.5 ? gold : deep;
        if (r > 16.4) return gold;
        const w = Math.sin(y * 0.75 + Math.sin(x * 0.45 + t / N * TAU) * 1.6);
        return w > 0.75 ? seaL : r > 13 ? deep : sea;
      }
      return z > -2 || z < -5.5 ? gold : deep;
    }), true);
    const br = [[[0, -15], [0.5, -5], [-0.5, 3], [0.5, 13]], [[0, -7], [-6, -2], [-9, 6]], [[-6, -2], [-12.5, 0]], [[-7, 1], [-5, 8]],
      [[0.5, -2], [6, 2], [8, 11]], [[6, 2], [12.5, 3]], [[7, 6], [12, 10]], [[0, 4], [-3.5, 11]], [[0, -11], [7, -8], [11, -4]], [[0, -12], [-7, -10], [-11, -7]]];
    S.grp(() => br.forEach((b, i) => S.chain(b.map(p => [p[0], p[1], 1.6]), i ? 1.7 : 2.6, 1.15, coral, (x, y, z) => (z > 2.6 && hash(Math.floor(x), Math.floor(y)) > 0.66) ? coralL : coral)), true);
    S.ell(0, -15, 1.5, 4.5, 2.6, 2.4, coral);
    const world2 = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, p = [Math.cos(a) * 20, Math.sin(a) * 20, 1.2];
      S.grp(() => S.ball(p, 3.5, pearl), true);
      world2.push(S.scr([p[0], p[1], p[2] + 3]));
    }
    S.end();
    const k = Math.floor(t / 3) % 16, f = t % 3;
    S.spark(world2[k][0], world2[k][1], f === 1 ? 3 : 2, C("#bfe8ff"));
    const k2 = (k + 8) % 16;
    S.spark(world2[k2][0], world2[k2][1], f === 1 ? 2 : 1, C("#bfe8ff"));
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 7) % 48) / 48;
      const x = 40 + [-30, -26, 29, 27, -18, 20, 31][i] + Math.sin(p * 9 + i) * 2, y = 68 - p * 50 - (i % 3) * 3;
      const r = i % 3 === 0 ? 2 : 1;
      S.dot(x - r, y, bubD); S.dot(x + r, y, bubD); S.dot(x, y - r, bub); S.dot(x, y + r, bubD);
      if (r === 2) { S.dot(x - 1, y - 1, WHITE); S.dot(x + 1, y - 1, bub); S.dot(x - 1, y + 1, bubD); S.dot(x + 1, y + 1, bubD); }
    }
  }

  return draw;
})();
return coral_pearl_buckler_iso;
},
function(){
const glass_gem_rainbow_corn_iso = (() => {
  // 七色の宝石粒が輝く虹色玉蜀黍の穂　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 51; OX = 39;
  const gems = [ramp("#e23443", 0.5), ramp("#2f6fe0", 0.5), ramp("#8a3fc4", 0.5), ramp("#ffc42a", 0.45), ramp("#2fae58", 0.5), ramp("#e86fae", 0.45), ramp("#27b9c4", 0.45)];
  const cob = ramp("#8a5030", 0.5), husk = ramp("#ecd79a", 0.42), huskD = ramp("#c9a862", 0.45), silk = C("#e8a838"), silkD = C("#a8662c");
  const P = (u, v, w) => [u / 2 + (w || 0), -u / 2 + (w || 0), v + (w || 0)];
  function leaf(S, pts, wd, w) {
    S.grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        const wa = wd[i], wb = wd[i + 1];
        const a1 = P(a[0] + nx * wa, a[1] + ny * wa, w[i] - 2), a2 = P(a[0] - nx * wa, a[1] - ny * wa, w[i] - 2), am = P(a[0], a[1], w[i] + 1);
        const b1 = P(b[0] + nx * wb, b[1] + ny * wb, w[i + 1] - 2), b2 = P(b[0] - nx * wb, b[1] - ny * wb, w[i + 1] - 2), bm = P(b[0], b[1], w[i + 1] + 1);
        S.tri(a1, am, bm, husk, 3); S.tri(a1, bm, b1, husk, 3);
        S.tri(am, a2, b2, huskD, 2); S.tri(am, b2, bm, huskD, 2);
      }
    }, true);
    for (let i = 0; i < pts.length - 1; i++) S.line(P(pts[i][0], pts[i][1], w[i] + 1.2), P(pts[i + 1][0], pts[i + 1][1], w[i + 1] + 1.2), husk[4], 2);
  }
  function build(t, S) {
    const sw = sin(t, 1);
    leaf(S, [[-14, -13], [-22, -1], [-25, 11 + sw], [-30, 19 + sw * 2]], [4, 7, 5.5, 0.4], [-6, -6, -4, -2]);
    const dir = [0.52, -0.36, 0.78], o = [-7.5, 7.5, -13];
    S.axis(o, dir);
    S.grp(() => S.ell(0, 0, 22, 10.6, 10.6, 24, cob, (x, y, z) => {
      const a = Math.atan2(y, x) / TAU * 16, row = Math.floor(z / 4.1), c = a + (row % 2) * 0.5, ci = Math.floor(c);
      const fz = z / 4.1 - row, fa = c - ci;
      if (fz < 0.19 || fa < 0.17) return cob;
      const g = gems[Math.floor(hash(((ci % 16) + 16) % 16, row) * 7)];
      const band = ((z + a * 1.6 - t * 1.25) % 60 + 60) % 60;
      if (band < 3.6) return [g[2], g[3], g[4], g[4], g[4]];
      if (fz > 0.62 && fa < 0.55) return [g[1], g[2], g[3], g[4], g[4]];
      return g;
    }), true);
    S.end();
    const tipP = [o[0] + dir[0] * 45, o[1] + dir[1] * 45, o[2] + dir[2] * 45];
    for (let i = 0; i < 6; i++) {
      const s = Math.sin(t / N * TAU * 2 + i) * 1.6;
      const q = S.scr(tipP);
      const ex = q[0] - 6 + i * 3.2 + s, ey = q[1] - 6 + Math.abs(i - 2) * 1.5;
      S.sline(q[0], q[1] + 1, (q[0] + ex) / 2 + 1, (q[1] + ey) / 2 - 2, silkD);
      S.sline((q[0] + ex) / 2 + 1, (q[1] + ey) / 2 - 2, ex, ey, silk);
    }
    leaf(S, [[-15, -15], [-3, -18], [10, -15 - sw * 0.6], [23, -7 - sw * 1.5]], [4, 6.5, 5, 0.4], [10, 16, 15, 10]);
    leaf(S, [[-15, -14], [-23, -12], [-29, -14], [-32, -20 + sw]], [4, 4.5, 3.2, 0.4], [8, 12, 12, 11]);
    S.grp(() => S.chain([P(-14, -14, 14), P(-20, -21, 14)], 3.6, 2.6, huskD), true);
    S.tw(t, 6, P(2, 6, 16));
    S.tw(t, 22, P(12, 14, 14));
    S.tw(t, 38, P(-9, -4, 16));
  }

  return draw;
})();
return glass_gem_rainbow_corn_iso;
},
function(){
const mon_snowglobe_penguin_iso = (() => {
  // 雪玉ドームの中に住む氷のペンギン精　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 57;
  const wood = ramp("#a4602e", 0.55), woodL = ramp("#c9833e", 0.4), gold = ramp("#f0bc3a", 0.5), snow = ramp("#eef4ff", 0.3);
  const body = ramp("#34406e", 0.5), white = ramp("#fbfaff", 0.22), red = ramp("#e0303c", 0.45), orange = ramp("#ffa122", 0.4), pine = ramp("#2e8a5c", 0.5), ice = ramp("#8fd4f6", 0.35);
  const glassA = C("#cbe9fb"), glassB = C("#b2dbf6"), glassC = C("#e4f5ff"), rim = C("#6fa8d8"), rimL = C("#ffffff");
  const GR = 24;
  function build(t, S) {
    const gy = OY - 28;
    for (let y = -GR; y <= GR; y++) for (let x = -GR; x <= GR; x++) {
      const d = Math.hypot(x, y);
      if (d > GR) continue;
      S.under(40 + x, gy + y, (x + y * 1.3 > 17) ? glassB : (x + y * 1.2 < -17 ? glassC : glassA));
    }
    S.grp(() => S.cyl(0, 0, 0, 9, 18, 15.5, wood, (x, y, z) => (z < 1.5 || (z > 6.4 && z < 7.8)) ? woodL : wood), true);
    S.grp(() => S.cyl(0, 0, 8.5, 10.5, 15.8, 15.8, gold), true);
    S.grp(() => S.ypr(12, 18, [[-7, 2], [7, 2], [7, 6], [-7, 6]], gold, (x, y, z) => (Math.abs(x) < 5 && z > 3.3 && z < 4.7) ? woodL : gold), true);
    S.ell(0, 0, 11, 13, 13, 4, snow);
    const p = (t % 24) / 24, h = p < 0.6 ? Math.sin(p / 0.6 * Math.PI) * 4 : 0;
    const z = h;
    S.grp(() => {
      S.cyl(-8, -1, 12, 19, 5.5, 0.6, pine);
      S.cyl(-8, -1, 17, 24, 4.2, 0.4, pine);
    }, true);
    S.ball([-8, -1, 24.6], 1.4, snow);
    for (const s of [-1, 1]) S.grp(() => S.ell(4 + s * 3, 4 - s * 3, 13.5 + z, 2.8, 2.8, 1.5, orange), true);
    const side = (x, y) => (x - y) * 0.707;
    S.grp(() => S.ell(2, 2, 20 + z, 7, 7, 8, body, (x, y, zz) => ((x - 2) + (y - 2) > 4.2 && Math.abs(side(x - 2, y - 2)) < 4.6 && zz < 24.5 + z) ? white : body), true);
    S.grp(() => S.ell(2, 2, 30.5 + z, 6.8, 6.8, 6.4, body, (x, y, zz) => {
      const f = (x - 2) + (y - 2), s = side(x - 2, y - 2), v = zz - 30 - z;
      return (f > 4 && Math.hypot(Math.abs(s) - 2.2, v) < 3.6) ? white : body;
    }), true);
    S.grp(() => S.cyl(2, 2, 24 + z, 27.2 + z, 6.8, 6.2, red), true);
    S.grp(() => S.chain([[7, 4, 25 + z], [8.5, 4.5, 20 + z - sin(t, 4) * 0.8]], 1.7, 1.6, red), true);
    const wv = sin(t, 4);
    S.grp(() => S.chain([[7.5, -3, 23 + z], [11, -6.5, 27 + z + wv * 3], [11.5, -7.5, 30 + z + wv * 5]], 2.3, 1.4, body), true);
    S.grp(() => S.chain([[-3.5, 7.5, 23 + z], [-5.5, 10, 18 + z - wv]], 2.3, 1.4, body), true);
    S.grp(() => S.ell(7, 7, 29 + z, 2.6, 2.6, 1.6, orange), true);
    const E = { K: OUT, W: WHITE, P: C("#ff9ab0") };
    S.stamp([4.2, 8.3, 32 + z], ["WK", "KK"], E, 7);
    S.stamp([8.3, 4.2, 32 + z], ["WK", "KK"], E, 7);
    S.stamp([2, 9, 29 + z], ["PP"], E, 7);
    S.stamp([9, 2, 29 + z], ["PP"], E, 7);
    S.grp(() => { S.cyl(2, 2, 36.3 + z, 40 + z, 2.6, 0.4, ice); }, true);
    for (let i = 0; i < 34; i++) {
      const q = ((t + hash(i, 1) * 48) % 48) / 48;
      const a = hash(i, 2) * TAU + t / N * TAU * (i % 2 ? 1 : 2);
      const yy = -20 + q * 40, maxw = Math.sqrt(Math.max(0, (GR - 3) ** 2 - yy * yy));
      const x = 40 + Math.cos(a) * maxw * (0.35 + 0.65 * hash(i, 3)), y = gy + yy;
      S.dot(x, y, WHITE);
      if (i % 6 === 0) { S.dot(x + 1, y, WHITE); S.dot(x, y + 1, glassB); }
    }
    for (let i = 0; i < 420; i++) {
      const a = i / 420 * TAU, x = 40 + Math.cos(a) * GR, y = gy + Math.sin(a) * GR;
      if (y < OY - 9) { S.dot(x, y, rim); }
      const x2 = 40 + Math.cos(a) * (GR - 3), y2 = gy + Math.sin(a) * (GR - 3);
      if (a > 3.35 && a < 4.45) S.dot(x2, y2, rimL);
      if (a > 0.1 && a < 0.62) S.dot(x2, y2, glassC);
    }
    S.dot(40 - 16, gy - 4, rimL); S.dot(40 - 17, gy - 1, rimL);
    S.tw(t, 16, [-13, 13, 6]);
  }

  return draw;
})();
return mon_snowglobe_penguin_iso;
},
function(){
const ui_party_formation_grid_iso = (() => {
  // 前衛と後衛を丸駒で示す隊列配置UI　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 45; K = 0.9;
  const navy = ramp("#2a3570", 0.5), tile = ramp("#3a4a92", 0.45), tileL = ramp("#6c86d8", 0.3), gold = ramp("#e9b73c", 0.55);
  const red = ramp("#e2363c", 0.5), blue = ramp("#2f86e8", 0.5), steel = ramp("#d8dcea", 0.4), wood = ramp("#b8782f", 0.45), orb = ramp("#59d0ff", 0.35);
  const glowR = ramp("#ff8a6a", 0.3), glowB = ramp("#63d4ff", 0.3);
  function build(t, S) {
    S.grp(() => S.box(0, 0, -3, 18.5, 18.5, 3, gold, (x, y, z, hin, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x), Math.abs(y)) > 16.4 ? gold : navy;
      return (z < -4.6 || z > -1.2) ? gold : navy;
    }), true);
    for (const [x, y] of [[-17.4, -17.4], [17.4, -17.4], [-17.4, 17.4], [17.4, 17.4]]) S.grp(() => S.ell(x, y, 0.5, 2, 2, 1.8, gold), true);
    const units = [[1, -1, 0], [1, 1, 0], [-1, -1, 1], [-1, 1, 1]];
    const phase = t % 48, turn = Math.floor(phase / 12), f = phase % 12;
    const order = [0, 2, 1, 3];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const u = units.findIndex(q => q[0] === i && q[1] === j);
      const on = u >= 0 && order[turn] === u;
      S.grp(() => S.box(i * 10.6, j * 10.6, 0.6, 4.6, 4.6, 0.8, tile, (x, y, z, hin, nz) => {
        if (nz < 0.5) return tile;
        const d = Math.max(Math.abs(x - i * 10.6), Math.abs(y - j * 10.6));
        if (on && d > 2.6) return units[u][2] ? glowB : glowR;
        return d > 3.6 ? tileL : tile;
      }), true);
    }
    for (let j = -1; j <= 1; j++) {
      const s = 1.5 - Math.floor((t + (j + 1) * 3) / 8) % 2 * 0.8;
      const y = j * 10.6;
      S.path([[-2, y - 3, 2], [s, y, 2], [-2, y + 3, 2]], gold[3], 3);
    }
    units.forEach((u, n) => {
      const on = order[turn] === n;
      const h = on ? Math.sin(f / 12 * Math.PI) * 4.5 : 0;
      const x = u[0] * 10.6, y = u[1] * 10.6, z = 1.4 + h, m = u[2] ? blue : red;
      S.grp(() => S.cyl(x, y, z, z + 4.5, 5, 5, m, (px2, py2, pz, hin, nz) => (nz > 0.9 && Math.hypot(px2 - x, py2 - y) < 3.6) ? [m[1], m[2], m[3], m[3], m[4]] : (pz < z + 1.2 ? gold : m)), true);
      const c = 0.707;
      const Q = (s, v) => [x + s * c, y - s * c, z + v];
      if (!u[2]) {
        const sh = [[-5, 15], [5, 15], [5, 10], [0, 5], [-5, 10]];
        S.axis([x, y, z], [1, 1, 0]);
        S.grp(() => S.vpr(-1.2, 1.2, sh.map(p => [p[0], p[1]]), red, (a, b, zz, hin, nz) => {
          if (nz < 0.9) return steel;
          if (Math.abs(a) > 3.6 || b > 13.7 || b < 7 + Math.abs(a) * 0.9) return steel;
          return (Math.abs(a) < 0.9 || Math.abs(b - 11.6) < 0.9) ? gold : red;
        }), true);
        S.end();
      } else {
        S.grp(() => S.chain([Q(0, 4), Q(0, 14)], 1.1, 1.1, wood), true);
        S.grp(() => S.chain([Q(-3, 13), Q(-3, 16.5)], 0.9, 0.7, gold), true);
        S.grp(() => S.chain([Q(3, 13), Q(3, 16.5)], 0.9, 0.7, gold), true);
        S.grp(() => S.chain([Q(-3, 13), Q(0, 12), Q(3, 13)], 0.9, 0.9, gold), true);
        S.grp(() => S.ball(Q(0, 17), 3.2, orb), true);
        S.glow = 0;
        const q = S.scr(Q(0, 17));
        S.dot(q[0] - 1, q[1] - 1, WHITE);
      }
      if (on) {
        const r = 6 + f * 0.35;
        for (let k = 0; k < 28; k++) {
          const a = k / 28 * TAU;
          if (f < 9 || k % 2) S.line([x + Math.cos(a) * r, y + Math.sin(a) * r, 2.5 + f * 0.7], [x + Math.cos(a + 0.14) * r, y + Math.sin(a + 0.14) * r, 2.5 + f * 0.7], u[2] ? glowB[3] : C("#ffd95a"), 2);
        }
        const p = S.scr([x, y, z + 25]);
        S.dot(p[0], p[1], WHITE); S.dot(p[0] - 1, p[1] - 1, C("#ffd95a")); S.dot(p[0] + 1, p[1] - 1, C("#ffd95a")); S.dot(p[0], p[1] + 1, C("#ffd95a"));
      }
    });
  }

  return draw;
})();
return ui_party_formation_grid_iso;
},
function(){
const rail_sail_draisine_iso = (() => {
  // 帆を張って線路を走る風力トロッコ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影 sx=OX+(x-y), sy=OY+(x+y)/2-z。画素ごとに視線(1,1,1)を立体と交差させて面の明暗を決める。
  const SIZE = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN), buf = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN), hard = new Uint8Array(LEN);
  let OX = 40, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 250, 230];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff"), MIST = C("#f4f6ff"), MISTL = C("#9d95ba");
  const sin = (t, n, ph) => Math.sin(t / N * TAU * n + (ph || 0));
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  let prims = [], tris = [], over = [], under = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function proj(p) {
    const w = world(p);
    return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function planes2d(pts, ax) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [0, 0, 1, u1, 0, 0, -1, -u0] : ax === 1 ? [0, 1, 0, u1, 0, -1, 0, -u0] : [1, 0, 0, u1, -1, 0, 0, -u0];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const all = pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)));
    const c = [0, 1, 2].map(i => (Math.min(...all.map(q => q[i])) + Math.max(...all.map(q => q[i]))) / 2);
    const r = Math.max(...all.map(q => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2])));
    add(0, { pl: planes2d(pts, ax).concat(cap), c, r, mat, pat });
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  const S = {
    scr: proj,
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    // 局所のz軸を dir に向け、原点を o に置く
    axis(o, dir) {
      const a = norm(dir), u = norm(cross(Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a)), v = cross(a, u);
      curM = [u[0], v[0], a[0], u[1], v[1], a[1], u[2], v[2], a[2]];
      curT = o;
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：壁の厚みwと内底の高さzfを持つ円すい台
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 折れ線に沿って球を並べる（ひも・手足・管）
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.6)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    // 面をもつ岩塊
    rock(c, e, seed, mat, pat) {
      const pl = [];
      for (let i = 0; i < 26; i++) {
        const z = 1 - (i + 0.5) / 13, a = i * 2.39996 + seed, s = Math.sqrt(1 - z * z);
        const n = norm([Math.cos(a) * s / e[0], Math.sin(a) * s / e[1], z / e[2]]);
        const sup = Math.hypot(n[0] * e[0], n[1] * e[1], n[2] * e[2]) * (0.86 + hash(i, seed) * 0.2);
        pl.push(n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + sup);
      }
      add(0, { pl, c, r: Math.max(e[0], e[1], e[2]) * 1.35, mat, pat });
    },
    tri(a, b, c, mat, flatIdx) { tris.push({ v: [world(a), world(b), world(c)], mat, id: gid || ++nid, s: strong, f: flatIdx }); },
    quad(a, b, c, d, mat, flatIdx) { S.grp(() => { S.tri(a, b, c, mat, flatIdx); S.tri(a, c, d, mat, flatIdx); }); },
    line(p, q, c, tol) { over.push([1, proj(p), proj(q), c, tol === undefined ? 2 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol, dx, dy) { const s = proj(p); over.push([0, Math.round(s[0]) + (dx || 0), Math.round(s[1]) + (dy || 0), s[2] + (tol === undefined ? 3 : tol), rows, pal]); },
    dot(x, y, c) { over.push([2, Math.round(x), Math.round(y), c]); },
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    under(x, y, c) { under.push([Math.round(x), Math.round(y), c]); },
    spark(x, y, r, c) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || C("#ffe66d")) : WHITE;
        S.dot(x - k, y, q); S.dot(x + k, y, q); S.dot(x, y - k, q); S.dot(x, y + k, q);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = proj(p); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
    mist(x, y) { over.push([3, Math.round(x), Math.round(y)]); },
    steam(p, h, f, seed) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.8;
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    }
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.256, LY = 0.512, LZ = 0.82;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function rasterTri(t) {
    const v = t.v, a = v.map(w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]);
    const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
    if (Math.abs(den) < 0.01) return;
    let n = norm(cross([v[1][0] - v[0][0], v[1][1] - v[0][1], v[1][2] - v[0][2]], [v[2][0] - v[0][0], v[2][1] - v[0][1], v[2][2] - v[0][2]]));
    if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
    const idx = t.f === undefined ? shade(n[0] * LX + n[1] * LY + n[2] * LZ) : t.f;
    const xa = Math.max(2, Math.floor(Math.min(a[0][0], a[1][0], a[2][0]))), xb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][0], a[1][0], a[2][0])));
    const ya = Math.max(2, Math.floor(Math.min(a[0][1], a[1][1], a[2][1]))), yb = Math.min(SIZE - 3, Math.ceil(Math.max(a[0][1], a[1][1], a[2][1])));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const sx = x + 0.5, sy = y + 0.5;
      const l0 = ((a[1][1] - a[2][1]) * (sx - a[2][0]) + (a[2][0] - a[1][0]) * (sy - a[2][1])) / den;
      const l1 = ((a[2][1] - a[0][1]) * (sx - a[2][0]) + (a[0][0] - a[2][0]) * (sy - a[2][1])) / den;
      const l2 = 1 - l0 - l1;
      if (l0 < -0.02 || l1 < -0.02 || l2 < -0.02) continue;
      const d = l0 * a[0][2] + l1 * a[1][2] + l2 * a[2][2], i = y * SIZE + x;
      if (d <= dep[i]) continue;
      dep[i] = d; oid[i] = t.id; hard[i] = t.s ? 1 : 0; col[i] = t.mat[idx]; lin[i] = t.mat[0];
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < SIZE - 1 && y < SIZE - 1) buf[y * SIZE + x] = c; }
  function render(t) {
    prims = []; tris = []; over = []; under = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of under) {
      if (u[0] < 2 || u[1] < 2 || u[0] > SIZE - 3 || u[1] > SIZE - 3) continue;
      const i = u[1] * SIZE + u[0];
      col[i] = u[2]; lin[i] = u[2]; dep[i] = -1e8; oid[i] = -1;
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(SIZE - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(SIZE - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * SIZE + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const q of tris) rasterTri(q);
    // 立体どうしの段差に濃い線、外周に1pxの輪郭
    const near = [-1, 1, -SIZE, SIZE];
    for (let y = 1; y < SIZE - 1; y++) {
      for (let x = 1; x < SIZE - 1; x++) {
        const i = y * SIZE + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - SIZE] || col[i + SIZE]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 3.5)) { c = lin[i]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const s of over) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * SIZE + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * SIZE + x] || dep[y * SIZE + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      } else if (s[0] === 2) put(s[1], s[2], s[3]);
      else mist.push(s);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * SIZE + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
  }

  const cache = new Array(N);
  const draw = function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) { render(t); cache[t] = buf.slice(); }
    px.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  OY = 55; K = 0.81;
  const rail = ramp("#8d93a8", 0.55), tie = ramp("#8a5a34", 0.55), bed = ramp("#d08a38", 0.55), plank = ramp("#a86426", 0.5), iron = ramp("#525468", 0.5), hub = ramp("#c8ccd8", 0.45);
  const sail = ramp("#f4f1ea", 0.34), sailS = ramp("#d8d2d8", 0.35), mast = ramp("#b87c38", 0.5), flag = ramp("#e23030", 0.45), patch = ramp("#e8c070", 0.35), crate = ramp("#c6803a", 0.5);
  function build(t, S) {
    const off = (t % 8) / 8 * 9;
    for (let i = -2; i <= 3; i++) {
      const x = i * 9 - off;
      if (x > -25 && x < 25) S.grp(() => S.box(x, 0, -1.5, 2.2, 13.5, 1.2, tie), true);
    }
    for (const s of [-1, 1]) S.grp(() => S.box(0, s * 9, 0.6, 25, 1.1, 1.3, rail, (x, y, z, hin, nz) => (nz > 0.5 && Math.floor((x + t * 1.125 + 90) / 3) % 3 === 0) ? hub : rail), true);
    const spin = -t / N * TAU * 3;
    const wheel = (x, y) => S.grp(() => S.ypr(y - 1.3, y + 1.3, Array.from({ length: 18 }, (_, i) => [x + Math.cos(i * TAU / 18) * 6, 7.8 + Math.sin(i * TAU / 18) * 6]), iron, (px2, py2, pz) => {
      const dx = px2 - x, dz = pz - 7.8, r = Math.hypot(dx, dz);
      if (r > 4.4) return iron;
      if (r < 1.7) return hub;
      const a = ((Math.atan2(dz, dx) - spin) / (TAU / 5) % 1 + 1) % 1;
      return a < 0.3 ? hub : flat("#2e2538");
    }), true);
    for (const x of [-11.5, 11.5]) wheel(x, -10.5);
    S.grp(() => S.box(0, 0, 14, 19, 10, 2.6, bed, (x, y, z, hin, nz) => {
      if (nz > 0.5) return Math.floor((y + 20) / 3.4) % 2 ? bed : plank;
      if (Math.abs(x) > 17.4 || Math.abs(Math.abs(x) - 6) < 0.8) return iron;
      return z > 13.6 ? bed : plank;
    }), true);
    for (const x of [-11.5, 11.5]) wheel(x, 10.8);
    S.grp(() => S.box(11.5, -1, 20.5, 4.5, 5, 4, crate, (x, y, z, hin, nz) => {
      const u = nz > 0.5 ? x - 11.5 : (Math.abs(x - 16) < 0.3 ? y + 1 : x - 11.5), v = nz > 0.5 ? y + 1 : z - 20.5;
      return (Math.abs(u) > 3.3 || Math.abs(v) > 2.9 || Math.abs(u * 0.8 - v) < 0.8) ? mast : crate;
    }), true);
    S.grp(() => S.cyl(3, -1, 16, 57, 1.6, 1.3, mast), true);
    S.ball([3, -1, 57.5], 2, patch);
    const puff = 6 + sin(t, 2) * 2.2;
    const V = (i, j) => {
      const u = i / 6, v = j / 6;
      const x = 2 - u * 25 * (1 - v), z = 21 + v * 32 + Math.sin(u * Math.PI) * 1.2;
      return [x, -1 + Math.sin(u * Math.PI) * Math.sin(Math.PI * (0.12 + v * 0.82)) * puff, z];
    };
    S.grp(() => {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
        const idx = i === 0 || i === 5 ? 2 : i >= 4 ? 3 : 4;
        const m = (i === 2 && j === 2) ? patch : (j === 3 ? sailS : sail);
        S.tri(V(i, j), V(i + 1, j), V(i + 1, j + 1), m, idx === 4 ? 3 : idx);
        S.tri(V(i, j), V(i + 1, j + 1), V(i, j + 1), m, idx === 4 ? 3 : idx);
      }
    }, true);
    S.grp(() => S.chain([[3, -1, 20], [-23, -1, 21]], 1.2, 1, mast), true);
    S.line(V(6, 0), [3, -1, 55], tie[1], 6);
    S.line([3, -1, 55], [21, 0, 16.5], tie[1], 6);
    const W = i => { const u = i / 4; return [3 - u * 13, -1 + Math.sin(u * 5 - t / N * TAU * 4) * u * 3, 0]; };
    S.grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = W(i), b = W(i + 1), ha = 4 * (1 - i / 4.6), hb = 4 * (1 - (i + 1) / 4.6);
        S.tri([a[0], a[1], 56 + ha], [a[0], a[1], 56 - ha], [b[0], b[1], 56 - hb], flag, i % 2 ? 3 : 2);
        S.tri([a[0], a[1], 56 + ha], [b[0], b[1], 56 - hb], [b[0], b[1], 56 + hb], flag, i % 2 ? 3 : 2);
      }
    }, true);
    for (let i = 0; i < 3; i++) {
      const p = ((t * 2 + i * 16) % 48) / 48, x = 4 + p * 18, y = 16 + i * 10;
      S.sline(x, y, x + 6, y - 2, MISTL);
      S.sline(x + 1, y, x + 4, y - 1, MIST);
    }
  }

  return draw;
})();
return rail_sail_draisine_iso;
}
]);
