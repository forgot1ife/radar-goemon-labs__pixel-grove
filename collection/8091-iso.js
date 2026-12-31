window.pixelBatch("8091-iso",[
function(){
const iron_forge_tuyere_nozzle_iso = (() => {
  // 炉へ風を送り込む鍛冶屋の送風口筒　12fps・48コマ（アイソメトリック立体）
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

  OY = 53; K = 0.84;
  const iron = ramp("#4a4658", 0.6), ironL = ramp("#7a7690", 0.4), rust = ramp("#7a4434", 0.55), stone = ramp("#8a8290", 0.5), coal = ramp("#3a2830", 0.55);
  const ember = [flat("#b8221c"), flat("#ee4a18"), flat("#ff9418"), flat("#ffe060")];
  const air = C("#6fd0ff"), airD = C("#2f8fe0"), airW = C("#e0f8ff");
  function build(t, S) {
    const d = norm([0.94, -0.16, -0.31]), o = [-13, 13, 30];
    const at = s => [o[0] + d[0] * s, o[1] + d[1] * s, o[2] + d[2] * s];
    for (const s of [9]) {
      const c = at(s);
      S.grp(() => S.box(c[0], c[1], 2.5, 7, 9, 2.5, stone, (x, y, z) => hash(Math.floor(x), Math.floor(y + z * 3)) > 0.82 ? rust : stone), true);
      S.grp(() => S.box(c[0], c[1], (c[2] - 7) / 2 + 2, 2.5, 3, (c[2] - 7) / 2 - 2, iron), true);
      S.grp(() => S.box(c[0], c[1], c[2] - 7.5, 3.5, 6, 1.8, ironL), true);
    }
    const pat = (x, y, z) => hash(Math.floor(Math.atan2(y, x) * 5), Math.floor(z / 2)) > 0.86 ? rust : iron;
    S.axis(o, d);
    S.grp(() => S.tube(0, 0, -4, -1, 8.6, 8.6, 3, -3, ironL), true);
    S.grp(() => S.cyl(0, 0, -1, 25, 7.2, 6.6, iron, (x, y, z) => (Math.abs(y - 3) < 0.8 && z > 2 && z < 22 && x > 0) ? ironL : pat(x, y, z)), true);
    for (const z of [2, 19]) S.grp(() => S.cyl(0, 0, z, z + 3, 8.8, 8.8, ironL, (x, y) => hash(Math.floor(Math.atan2(y, x) * 3), z) > 0.6 ? rust : ironL), true);
    S.grp(() => S.cyl(0, 0, 25, 31, 6.2, 4.6, iron), true);
    const glow = 0.5 + 0.5 * sin(t, 4);
    S.grp(() => S.tube(0, 0, 31, 36, 5.2, 4.8, 1.8, 32, ember[1], (x, y, z, hin) => hin ? (Math.hypot(x, y) < 1.8 + glow ? ember[3] : ember[1]) : (z > 33.5 ? ember[0] : rust)), true);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; S.ball([Math.cos(a) * 7.2, Math.sin(a) * 7.2, -1], 1.3, ironL); }
    S.end();
    const lumps = [[11, -10, 4, 5.5], [19, -7, 4, 6], [15, -2, 3, 5], [23, -12, 3, 4.5], [22, 0, 3, 5], [12, 5, 2, 4], [18, -4, 8, 4.5], [27, -5, 2, 3.5], [8, -4, 3, 4], [17, 6, 2, 3.5]];
    lumps.forEach((l, i) => {
      S.grp(() => S.rock([l[0], l[1], l[2]], [l[3], l[3], l[3] * 0.85], i * 1.7, coal, (x, y, z) => {
        const h = hash(Math.floor(x / 2) + i, Math.floor(y / 2) + Math.floor(z / 2) * 5);
        const k = h + Math.sin(t / N * TAU * 3 + i * 2 + h * 6) * 0.22;
        if (k > 0.92) return ember[3];
        if (k > 0.76) return ember[2];
        if (k > 0.6) return ember[1];
        if (k > 0.5) return ember[0];
        return coal;
      }), true);
    });
    for (let i = 0; i < 4; i++) {
      const bx = [13, 20, 17, 24][i], by = [-6, -6, -1, -3][i];
      const h = 6 + 4 * Math.abs(sin(t, 3, i * 1.7));
      const q = S.scr([bx, by, 8]);
      for (let k = 0; k < h; k++) {
        const w = Math.round((1 - k / h) * 2), sx = q[0] + Math.sin(k * 0.6 - t / N * TAU * 4 + i) * 1.2;
        for (let j = -w; j <= w; j++) S.dot(sx + j, q[1] - k, Math.abs(j) < w && k < h * 0.55 ? ember[3][0] : k < h * 0.6 ? ember[2][0] : ember[1][0]);
      }
    }
    const tip = S.scr(at(36)), end = S.scr([17, -6, 12]);
    for (let j = -1; j <= 1; j++) {
      for (let i = 0; i <= 22; i++) {
        const u = i / 22, ph = ((i - t * 1.5 + j * 4) % 9 + 9) % 9;
        if (ph > 5) continue;
        const x = tip[0] + (end[0] - tip[0] + j * 7) * u + j * 2, y = tip[1] + (end[1] - tip[1]) * u + j * u * -5 + Math.sin(u * 6 + j) * 1.2;
        S.dot(x, y, ph < 2 ? airW : air);
        S.dot(x, y + 1, airD);
      }
    }
    for (let i = 0; i < 14; i++) {
      const p = ((t * 2 + i * 7) % 48) / 48, a = -2.9 + hash(i, 9) * 2.7;
      const q = S.scr([18, -6, 10]);
      const x = q[0] + Math.cos(a) * p * 17 + 2, y = q[1] + Math.sin(a) * p * 22 + p * p * 8;
      if (p < 0.85) {
        S.dot(x, y, p < 0.4 ? ember[3][0] : ember[2][0]);
        if (i % 3 === 0 && p < 0.5) { S.dot(x - 1, y, ember[2][0]); S.dot(x + 1, y, ember[2][0]); S.dot(x, y - 1, ember[1][0]); }
      }
    }
  }

  return draw;
})();
return iron_forge_tuyere_nozzle_iso;
},
function(){
const char_piano_tuner_hammer_iso = (() => {
  // 調律ハンマーでピアノ線を整える調律師　12fps・48コマ（アイソメトリック立体）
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

  OY = 62; K = 1.04;
  const skin = ramp("#ffcfa6", 0.3), hair = ramp("#8a4e28", 0.55), hairL = ramp("#b87238", 0.4), vest = ramp("#8a2c42", 0.5), shirt = ramp("#f4f2fa", 0.3);
  const pants = ramp("#4a4260", 0.5), shoe = ramp("#6a3a24", 0.55), tie = ramp("#2a2440", 0.4), steel = ramp("#c4ccdc", 0.55), wood = ramp("#c07a34", 0.5), gold = ramp("#e8b440", 0.45);
  const f = norm([0.55, 1, 0]), r = [f[1], -f[0], 0];
  const Q = (s, w, z) => [r[0] * s + f[0] * w, r[1] * s + f[1] * w, z];
  const side = (x, y) => x * r[0] + y * r[1], fwd = (x, y) => x * f[0] + y * f[1];
  function build(t, S) {
    const br = sin(t, 2) * 0.6;
    for (const s of [-1, 1]) {
      S.grp(() => S.chain([Q(s * 3.8, 0, 13), Q(s * 4.4, 0, 3.5)], 3.4, 2.8, pants), true);
      const c = Q(s * 4.6, 2.2, 2);
      S.grp(() => S.ell(c[0], c[1], c[2], 4.4, 4.8, 2.6, shoe), true);
    }
    S.grp(() => S.ell(0, 0, 20 + br * 0.4, 8.2, 8.2, 9.6, vest, (x, y, z) => {
      if (z < 13.6) return pants;
      const s = side(x, y), w = fwd(x, y), v = (z - 15) * 0.34;
      if (w > 3 && Math.abs(s) < v) return shirt;
      if (w > 6 && Math.abs(s - 0.4) < 0.9 && z < 21 && Math.floor(z) % 3 === 0) return gold;
      return vest;
    }), true);
    const tb = Q(0, 8.2, 26.6 + br);
    S.stamp(tb, ["KK.....KK", "KTTK.KTTK", "KTTTKTTTK", "KTTK.KTTK", "KK.....KK"], { K: OUT, T: C("#d63a50") }, 9);
    const hz = 37 + br, hc = Q(0, 0.8, hz);
    for (const s of [-1, 1]) S.grp(() => S.ball(Q(s * 10.2, 0.8, hz - 1), 2.6, skin), true);
    S.grp(() => S.ell(hc[0], hc[1], hc[2], 10.4, 10.4, 10, skin), true);
    S.grp(() => S.ell(Q(0, -0.4, 0)[0], Q(0, -0.4, 0)[1], hz + 2, 11.4, 11.4, 10.4, hair, (x, y, z) => {
      const s = side(x, y), w = fwd(x, y);
      const line = hz + 5.2 - Math.max(0, s + 2) * 0.28 + (Math.floor((s + 40) / 3) % 2) * 1.1;
      if (w > 3.5 && z < line) return null;
      if (w > -2 && Math.abs(s) < 9.5 && z < hz - 3) return null;
      if (z < hz - 6) return null;
      return (z > hz + 8 && Math.floor((s + w * 0.5 + 40) / 2.4) % 2 === 0) ? hairL : hair;
    }), true);
    S.grp(() => S.chain([Q(-2, 3, hz + 12), Q(2, 4, hz + 14.5), Q(4.5, 3, hz + 13)], 2, 0.9, hair), true);
    const E = { K: OUT, W: WHITE, G: gold[1], g: gold[3], P: C("#ff9a96"), M: C("#a8404c") };
    const blink = t > 40 && t < 43;
    for (const s of [-1, 1]) {
      const p = Q(s * 4.3, 11, hz - 0.5);
      S.stamp(p, blink ? [".GGGG.", "G....g", "GKKKKg", "G....g", ".GGGg."] : [".GGGG.", "GWKK.g", "G.KK.g", "G.KK.g", ".GGGg."], E, 9);
      S.stamp(Q(s * 6.4, 10, hz - 4.6), ["PPP"], E, 9);
    }
    S.stamp(Q(0, 11, hz - 0.5), ["GG"], E, 9);
    S.stamp(Q(0, 11, hz - 5.6), ["M..M", ".MM."], E, 9);
    const tap = sin(t, 2);
    S.grp(() => S.chain([Q(6.5, 0, 25), Q(12, 2, 19 + tap), Q(13.5, 6, 23 + tap)], 3, 2.4, shirt), true);
    const hx0 = Q(13.8, 7, 15 + tap), hx1 = Q(14.5, 7, 23 + tap), hx2 = Q(17, 6, 38 + tap), hx3 = Q(22, 6, 39.5 + tap);
    S.grp(() => S.chain([hx0, hx1], 2.4, 2.4, wood), true);
    S.grp(() => S.chain([hx1, hx2], 1.3, 1.3, steel), true);
    S.grp(() => S.chain([hx2, hx3], 2.4, 2.4, steel), true);
    S.ball(Q(21.8, 6, 37 + tap), 1.8, steel);
    S.grp(() => S.ball(Q(14, 7.5, 22 + tap), 2.9, skin), true);
    S.grp(() => S.chain([Q(-6.5, 0, 25), Q(-13, 1, 22), Q(-15.5, 4, 29)], 3, 2.4, shirt), true);
    const vb = t % 2 ? 0.45 : -0.45, fk = Q(-17, 5, 0);
    const F = (s, z) => [fk[0] + r[0] * s, fk[1] + r[1] * s, z];
    S.grp(() => S.chain([F(0, 27), F(0, 35)], 1.3, 1.3, steel), true);
    S.grp(() => {
      S.chain([F(0, 35), F(-2.8, 37), F(-2.8 - vb, 49)], 1.2, 1.2, steel);
      S.chain([F(0, 35), F(2.8, 37), F(2.8 + vb, 49)], 1.2, 1.2, steel);
    }, true);
    S.grp(() => S.ball(Q(-16, 6, 30), 2.9, skin), true);
    const tipf = S.scr(F(0, 48));
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48, rr = 4 + p * 7;
      const cy = tipf[1] - p * 5;
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.11;
        S.dot(tipf[0] - Math.cos(a) * rr, cy + Math.sin(a) * rr, C("#38b0f0"));
        if (p < 0.6) S.dot(tipf[0] + Math.cos(a) * rr, cy + Math.sin(a) * rr, C("#38b0f0"));
      }
      const nx = 8 + k * 3 + Math.sin(p * 8) * 2, ny = 40 - p * 30;
      S.dot(nx, ny, OUT); S.dot(nx + 1, ny, OUT); S.dot(nx, ny + 1, OUT); S.dot(nx + 1, ny + 1, OUT);
      S.sline(nx + 2, ny, nx + 2, ny - 5, OUT); S.dot(nx + 3, ny - 4, OUT); S.dot(nx + 4, ny - 3, OUT);
    }
    S.tw(t, 8, hx3);
  }

  return draw;
})();
return char_piano_tuner_hammer_iso;
},
function(){
const coconut_shy_carnival_iso = (() => {
  // ヤシの実を狙う縁日の球投げ台　12fps・48コマ（アイソメトリック立体）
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

  OY = 56; K = 0.91;
  const wood = ramp("#b06a2c", 0.55), woodD = ramp("#7e461e", 0.5), red = ramp("#e03038", 0.45), white = ramp("#f8f2ea", 0.32), gold = ramp("#edbc40", 0.45);
  const iron = ramp("#6c6a80", 0.55), nut = ramp("#8a5428", 0.55), nutL = ramp("#b47a3c", 0.4), ball = ramp("#f4f2f8", 0.35);
  function build(t, S) {
    const HIT = 14;
    S.grp(() => S.box(0, -13, 27, 19, 1.5, 17, red, (x) => Math.floor((x + 40) / 4.8) % 2 ? [red[0], red[0], red[1], red[2], red[3]] : [white[0], white[0], white[1], white[2], white[3]]), true);
    for (const x of [-20, 20]) S.grp(() => S.cyl(x, -12, 0, 45, 1.8, 1.8, gold), true);
    S.grp(() => S.box(0, 0, 6, 20, 10, 6, wood, (x, y, z, hin, nz) => {
      if (nz > 0.5) return Math.max(Math.abs(x) / 20, Math.abs(y) / 10) > 0.86 ? gold : woodD;
      if (z > 10.4 || z < 1.4) return gold;
      const u = y > 9.8 ? x : y;
      return Math.floor((u + 40) / 4) % 2 ? wood : woodD;
    }), true);
    [-12.5, 0, 12.5].forEach((x, i) => {
      S.grp(() => S.cyl(x, -2, 12, 19, 1.3, 1.3, iron), true);
      S.grp(() => { for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; S.ball([x + Math.cos(a) * 3.6, -2 + Math.sin(a) * 3.6, 19], 1.1, iron); } }, true);
      let ang = 0, hop = 0;
      if (i === 1 && t >= HIT) {
        const u = t - HIT;
        ang = Math.sin(u * 0.55) * 0.7 * Math.exp(-u * 0.09) + 0 * u;
        hop = u < 7 ? Math.sin(u / 7 * Math.PI) * 3 : 0;
        if (u > 30) ang = 0;
      }
      const cx = x + Math.sin(ang) * 6, cz = 19 + Math.cos(ang) * 6 + hop, cy = -2 - Math.abs(ang) * 3;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      S.grp(() => S.ell(cx, cy, cz, 5.8, 5.8, 6.8, nut, (px2, py2, pz) => {
        const dx = (px2 - cx) * ca - (pz - cz) * sa, dz = (px2 - cx) * sa + (pz - cz) * ca, dy = py2 - cy;
        const h = hash(Math.floor((dx - dy) * 1.3), Math.floor(dz * 0.55 + (dx + dy) * 0.2));
        if (dz > 4.6) return nutL;
        return h > 0.72 ? nutL : nut;
      }), true);
      for (const [ox, oz] of [[-2, 1], [1.6, 1.4], [0, -1.6]]) {
        const p = [cx + ox * 0.7 + 4 * 0.6 + oz * sa, cy - ox * 0.7 + 4 * 0.6, cz + oz * ca];
        S.stamp(p, ["KK", "KK"], { K: woodD[0] }, 8);
      }
    });
    S.grp(() => S.ball([-13, 5.5, 14.8], 2.8, ball), true);
    S.grp(() => S.ball([-7.5, 7, 14.8], 2.8, ball), true);
    const from = [16, 18, 20], to = [3, 2, 26];
    if (t < HIT) {
      const u = t / HIT;
      const pos = v => [from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v, from[2] + (to[2] - from[2]) * v + Math.sin(v * Math.PI) * 6];
      for (let k = 1; k <= 4; k++) { const q = S.scr(pos(Math.max(0, u - k * 0.055))); S.dot(q[0], q[1], MIST); S.dot(q[0] + 1, q[1], MISTL); }
      S.grp(() => S.ball(pos(u), 3.3, ball), true);
    } else if (t < HIT + 14) {
      const u = (t - HIT) / 14;
      S.grp(() => S.ball([to[0] + u * 14, to[1] + u * 9, to[2] - u * u * 24], 3.3, ball), true);
      if (t < HIT + 6) {
        const q = S.scr(to), R = 6 + (t - HIT) * 1.5;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * TAU - 0.4;
          S.sline(q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R, q[0] + Math.cos(a) * (R + 3), q[1] + Math.sin(a) * (R + 3), k % 2 ? gold[3] : WHITE);
        }
      }
    } else {
      const u = (t - HIT - 14) / (N - HIT - 14);
      S.grp(() => S.ball([from[0], from[1], 3 + Math.abs(Math.sin(u * Math.PI * 2)) * 17 * u], 3.3, ball), true);
    }
    const roof = (x, y, z) => Math.floor((x + 42) / 6) % 2 ? red : white;
    S.grp(() => S.xpr(-22, 22, [[-16, 47], [-6, 43], [-6, 45.5], [-16, 50]], red, roof), true);
    for (let i = 0; i < 7; i++) {
      const x = -19 + i * 6.3;
      const m = Math.floor((x + 42) / 6) % 2 ? red : white;
      S.grp(() => S.ypr(-6.4, -5, [[x - 3, 44], [x + 3, 44], [x + 2, 41], [x, 40], [x - 2, 41]], m), true);
    }
    for (let i = 0; i < 9; i++) {
      const q = S.scr([-20 + i * 5, -4.6, 44.5]);
      S.dot(q[0], q[1], (i + Math.floor(t / 6)) % 2 ? C("#fff3a0") : gold[1]);
    }
  }

  return draw;
})();
return coconut_shy_carnival_iso;
},
function(){
const electric_chestnut_roaster_iso = (() => {
  // ドラムが回る卓上の焼き栗焙煎機　12fps・48コマ（アイソメトリック立体）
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

  OY = 54; K = 0.97;
  const red = ramp("#e02c34", 0.55), redD = ramp("#a81c30", 0.5), wire = C("#8c88a4"), wireD = C("#57506c"), wireL = C("#d4d4e6"), steel = ramp("#aab0c4", 0.55);
  const nut = ramp("#8a4420", 0.55), nutB = ramp("#e2a860", 0.4), gold = ramp("#ffc93a", 0.45), white = ramp("#f4f2fa", 0.35), inside = C("#4a3248"), inside2 = C("#6a4658");
  const DZ = 28, DR = 14.5, DL = 14;
  function build(t, S) {
    const spin = t / N * TAU;
    for (let x = -DL; x <= DL; x += 0.6) for (let i = 0; i < 90; i++) {
      const a = i / 90 * TAU, p = S.scr([x, Math.cos(a) * DR, DZ + Math.sin(a) * DR]);
      if (x === -DL || (i % 2 === 0)) S.under(p[0], p[1], inside);
    }
    for (let z = -DR + 1; z < DR - 1; z += 0.7) for (let y = -DR + 1; y < DR - 1; y += 0.7) {
      if (y * y + z * z > (DR - 1) ** 2) continue;
      const p = S.scr([DL, y, DZ + z]);
      S.under(p[0], p[1], Math.hypot(y, z + 4) < 8 ? inside2 : inside);
    }
    S.grp(() => S.vpr(0, 13, [[-21, -10], [-18, -13], [18, -13], [21, -10], [21, 10], [18, 13], [-18, 13], [-21, 10]], red, (x, y, z, hin, nz) => {
      if (nz > 0.5) return (Math.abs(x) < 17 && Math.abs(y) < 9) ? redD : red;
      return (z < 2.2 || (z > 10.6 && z < 11.8)) ? redD : red;
    }), true);
    const knob = (x, m, a) => {
      S.grp(() => S.ypr(12.5, 15.5, Array.from({ length: 14 }, (_, i) => [x + Math.cos(i * TAU / 14) * 3.6, 6.5 + Math.sin(i * TAU / 14) * 3.6]), m), true);
      S.line([x, 15.8, 6.5], [x + Math.cos(a) * 2.8, 15.8, 6.5 + Math.sin(a) * 2.8], OUT, 4);
    };
    knob(-9, gold, 2.2);
    knob(2, white, 1.57 - Math.floor(t / 12) * 0.5);
    S.ball([11, 13.4, 7], 1.7, Math.floor(t / 6) % 2 ? gold : white);
    for (const x of [-DL - 3.5, DL + 3.5]) S.grp(() => S.xpr(x - 1.8, x + 1.8, [[-8, 12], [8, 12], [3.5, DZ + 3], [-3.5, DZ + 3]], red), true);
    for (let i = 0; i < 9; i++) {
      const layer = i < 6 ? 0 : 1;
      const base = -Math.PI / 2 + (i % 3 - 1) * 0.62 + 0.25;
      const a = base + Math.sin(spin * 3 + i * 2.1) * 0.28 + 0.2;
      const rr = DR - 4.8 - layer * 6 + Math.abs(Math.sin(spin * 3 + i)) * 1.5;
      const x = -9 + (i % 3) * 9 + (i > 2 ? 2.5 : -1), y = Math.cos(a) * rr + (i >= 3 && i < 6 ? 5 : 0), z = DZ + Math.sin(a) * rr + (i >= 3 && i < 6 ? 1.5 : 0);
      const turn = spin * 3 + i * 1.3;
      S.grp(() => S.ell(x, y, z, 4.6, 4.6, 4.2, nut, (px2, py2, pz) => {
        const v = (pz - z) * Math.cos(turn) + (px2 - x) * Math.sin(turn);
        if (v < -1.8) return nutB;
        return (v > 2 && Math.abs((px2 - x) - (py2 - y)) < 1.4) ? nutB : nut;
      }), true);
    }
    const P = (x, a, r) => [x, Math.cos(a) * (r || DR), DZ + Math.sin(a) * (r || DR)];
    for (let i = 0; i < 12; i++) {
      const a = spin * 2 + i / 12 * TAU;
      const front = Math.cos(a) + Math.sin(a) > 0;
      if (front) { S.line(P(-DL, a), P(DL, a), wire, 9); S.line([DL, Math.cos(a) * DR, DZ + Math.sin(a) * DR + 0.9], [-DL, Math.cos(a) * DR, DZ + Math.sin(a) * DR + 0.9], wireD, 3); }
      else S.line(P(-DL, a), P(DL, a), wireD, 1);
    }
    for (const x of [-DL, -4.7, 4.7, DL]) for (let i = 0; i < 48; i++) {
      const a = i / 48 * TAU, b = (i + 1) / 48 * TAU, end = Math.abs(x) === DL;
      const vis = Math.cos(a) + Math.sin(a) > -0.3;
      S.line(P(x, a), P(x, b), end ? wireL : (vis ? wire : wireD), vis ? 8 : 1);
      if (end) S.line(P(x, a, DR - 1), P(x, b, DR - 1), wire, vis ? 8 : 1);
    }
    S.grp(() => S.xpr(DL + 5, DL + 7, Array.from({ length: 10 }, (_, i) => [Math.cos(i * TAU / 10 + spin * 2) * 3.4, DZ + Math.sin(i * TAU / 10 + spin * 2) * 3.4]), steel), true);
    S.steam([-9, 0, DZ + DR + 2], 14, t, 0);
    S.steam([3, -2, DZ + DR + 3], 16, t, 1);
    S.steam([13, 0, DZ + DR + 1], 11, t, 2);
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 7) % 24) / 24, q = S.scr([-13 + i * 4.5, 0, DZ + DR]);
      const x = q[0] + Math.sin(p * 6 + i) * 3, y = q[1] - 2 - p * 13;
      S.dot(x, y, gold[2]); if (p < 0.5) { S.dot(x + 1, y, gold[3]); S.dot(x, y - 1, gold[4]); }
    }
  }

  return draw;
})();
return electric_chestnut_roaster_iso;
},
function(){
const rotary_pattern_stamp_iso = (() => {
  // 十二種の絵柄が回る回転イラスト印　12fps・48コマ（アイソメトリック立体）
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

  OY = 57; OX = 40; K = 0.92;
  const white = ramp("#f4f2f8", 0.32), silver = ramp("#b4bccc", 0.55), shell = ramp("#5a4468", 0.55), rubber = ramp("#34303e", 0.5), pink = ramp("#f0588c", 0.45), paper = ramp("#fbf6ea", 0.25);
  const ink = [C("#e8407c"), C("#f0a018"), C("#2f9ae0"), C("#e0303c"), C("#3faa4a"), C("#8a4ac8")];
  const ICONS = [
    ["..X.X..", ".XXXXX.", "XXX.XXX", ".X...X.", "XXX.XXX", ".XXXXX.", "..X.X.."],
    ["...X...", "...X...", "XXXXXXX", ".XXXXX.", "..XXX..", ".XX.XX.", ".X...X."],
    [".XX.XX.", "XXXXXXX", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["...X...", "..XXX..", ".XXXXX.", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
    ["....XX.", "..XXXX.", ".XXXXX.", "XXXXX..", "XXXX...", ".XX....", "X......"],
    ["..XXX..", ".XXX...", "XXX....", "XXX....", "XXX....", ".XXX...", "..XXX.."]];
  function build(t, S) {
    const step = Math.floor(t / 8), f = t % 8;
    const press = f >= 3 && f < 6 ? 0 : f === 2 || f === 6 ? 1.5 : 3;
    const click = (step + (f === 7 ? 0.5 : 0)) * TAU / 6;
    const bx = 5, by = -5, z = press + 2;
    S.grp(() => S.box(-9, 11, -0.6, 11, 11, 1.4, paper), true);
    const paint = (cx, cy, id) => {
      const rows = ICONS[id];
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (rows[j][i] === "X") {
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) S.line([cx + (i - 3) * 1.3 + a * 0.65, cy + (j - 3) * 1.3 + b * 0.65, 1], [cx + (i - 3) * 1.3 + a * 0.65, cy + (j - 3) * 1.3 + b * 0.65, 1], ink[id], 1.5);
      }
    };
    paint(-12, 13, step % 6);
    paint(-3, 17, (step + 5) % 6);
    const prof = [[-9, z + 8], [-9, z + 3], [-6, z], [6, z], [9, z + 3], [9, z + 8]];
    S.grp(() => S.xpr(bx - 7, bx + 7, prof.map(p => [p[0] + by, p[1]]), rubber, (x, y, zz) => {
      if (zz < z + 4 && Math.floor((y * 0.8 + t * 1.5 + 80) / 2.2) % 2) return silver;
      return rubber;
    }), true);
    S.grp(() => S.box(bx, by, z + 19, 11, 10.5, 11, shell, (x, y, zz, hin, nz) => {
      if (nz > 0.5) return shell;
      if (zz < z + 10.5 || zz > z + 28) return silver;
      return shell;
    }), true);
    const wy = by + 10.8, wx = bx, wz = z + 19;
    S.grp(() => S.ypr(wy - 0.6, wy + 1.4, Array.from({ length: 20 }, (_, i) => [wx + Math.cos(i * TAU / 20) * 8, wz + Math.sin(i * TAU / 20) * 8]), silver, (x, y, zz) => {
      const rr = Math.hypot(x - wx, zz - wz);
      if (rr < 2) return pink;
      if (rr < 3.2) return rubber;
      const a = ((Math.atan2(zz - wz, x - wx) - click) / (TAU / 6) % 1 + 1) % 1;
      return (rr < 5.8 && a < 0.45) ? rubber : silver;
    }), true);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + click * 0.5; S.grp(() => S.ball([wx + Math.cos(a) * 8.6, wy + 0.4, wz + Math.sin(a) * 8.6], 1.8, silver), true); }
    const dx = bx + 11.2, dz = z + 19;
    S.grp(() => S.xpr(dx, dx + 2.6, Array.from({ length: 16 }, (_, i) => [by + Math.cos(i * TAU / 16) * 7, dz + Math.sin(i * TAU / 16) * 7]), pink, (x, y, zz) => {
      const rr = Math.hypot(y - by, zz - dz);
      if (rr > 5) return (Math.floor((Math.atan2(zz - dz, y - by) + click) / (TAU / 12) + 24) % 2) ? pink : white;
      return rr < 1.6 ? silver : pink;
    }), true);
    S.line([dx + 3, by, dz], [dx + 3, by - Math.sin(click) * 4.5, dz + Math.cos(click) * 4.5], WHITE, 4);
    S.grp(() => S.cyl(bx, by, z + 30, z + 33, 8, 6, silver), true);
    S.grp(() => S.cyl(bx, by, z + 33, z + 39, 4, 4, white), true);
    S.grp(() => S.ell(bx, by, z + 44, 9.5, 9.5, 7.5, white, (x, y, zz) => (zz > z + 40.5 && zz < z + 42) ? pink : white), true);
    const rows = ICONS[step % 6].map(r => r.replace(/X/g, "W"));
    S.stamp([bx + 7.3, by + 2, z + 5], rows.filter((r, i) => i !== 6), { W: WHITE }, 6);
    if (f >= 3 && f < 6) for (const s of [-1, 1]) {
      const q = S.scr([bx, by, 1]);
      S.sline(q[0] + s * 19, q[1] + 3, q[0] + s * 23, q[1] + 1, gold3);
      S.sline(q[0] + s * 17, q[1] + 8, q[0] + s * 21, q[1] + 9, gold3);
    }
    S.tw(t, 4, [bx - 4, by + 4, z + 50]);
    S.tw(t, 28, [dx + 3, by - 3, dz + 6]);
  }
  const gold3 = C("#f0a818");

  return draw;
})();
return rotary_pattern_stamp_iso;
},
function(){
const midcentury_slat_credenza_iso = (() => {
  // 縦格子引き戸の北欧サイドボード　12fps・48コマ（アイソメトリック立体）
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

  OY = 53;
  const teak = ramp("#b8702e", 0.55), teakD = ramp("#86481e", 0.55), teakL = ramp("#d89a50", 0.4), leg = ramp("#6e3c22", 0.5), brass = ramp("#e8bc4a", 0.45);
  const inner = ramp("#4a2620", 0.5), pot = ramp("#3fb0a8", 0.45), green = ramp("#4caa3c", 0.5), white = ramp("#f8f4ea", 0.25);
  const blue = ramp("#4a78c8", 0.45), red = ramp("#d8483c", 0.45), cream = ramp("#f0dca8", 0.35);
  const A = 22, B = 8.5, Z0 = 10, Z1 = 31;
  function build(t, S) {
    const ease = q => q * q * (3 - 2 * q);
    const e = t < 8 ? 0 : t < 20 ? ease((t - 8) / 12) : t < 32 ? 1 : t < 44 ? 1 - ease((t - 32) / 12) : 0;
    for (const [x, y] of [[-18, -6], [18, -6], [-18, 6], [18, 6]]) S.grp(() => S.chain([[x, y, Z0], [x + (x > 0 ? 3.4 : -3.4), y + (y > 0 ? 1.2 : -1.2), 0]], 1.9, 0.9, leg), true);
    S.grp(() => S.box(0, 0, (Z0 + Z1) / 2, A, B, (Z1 - Z0) / 2, teak, (x, y, z, hin, nz) => {
      if (nz > 0.5) return (Math.abs(x) > A - 1.2 || Math.abs(y) > B - 1.2) ? teakL : (Math.sin(y * 1.3 + Math.sin(x * 0.18) * 2) > 0.8 ? teakD : teak);
      if (y > B - 0.2) {
        if (z > Z1 - 2 || z < Z0 + 2 || Math.abs(x) > A - 1.6) return teakL;
        if (x < -8) {
          if (Math.abs(z - 20.5) < 0.6) return inner;
          if (Math.abs(x + 14) < 3 && (Math.abs(z - 24.8) < 0.8 || Math.abs(z - 16) < 0.8)) return brass;
          return teakD;
        }
        if (x > 7) {
          if (z < 14) return inner;
          if (x < 10.5 && z < 25) return blue;
          if (x < 12.5 && z < 23) return cream;
          if (x < 14.5 && z < 26) return red;
          if (Math.hypot(x - 17.6, z - 17.5) < 3.2) return pot;
          return inner;
        }
        return inner;
      }
      return Math.sin(z * 1.1 + Math.sin(y * 0.3) * 2) > 0.82 ? teakD : teak;
    }), true);
    const door = (cx, y, handle) => S.grp(() => S.box(cx, y, (Z0 + Z1) / 2, 7.4, 0.6, (Z1 - Z0) / 2 - 2, teak, (x, yy, z, hin, nz) => {
      if (nz > 0.5) return teakL;
      const u = x - cx;
      if (Math.abs(u) > 6.6 || Math.abs(z - (Z0 + Z1) / 2) > 7.4) return teakL;
      if (Math.abs(u - handle) < 0.8 && Math.abs(z - 20.5) < 2.6) return brass;
      return ((u + 30) % 2.6) < 1.1 ? inner : teakL;
    }), true);
    door(-0.6, B + 0.5, 4.4);
    door(13.6 - e * 11.5, B + 1.8, -4.6);
    S.grp(() => S.cyl(-13, -1, Z1, Z1 + 8, 3.4, 4.6, pot, (x, y, z) => z > Z1 + 6.6 ? white : pot), true);
    const sw = sin(t, 1);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.3, lx = -13 + Math.cos(a) * 5 + sw * 0.6, ly = -1 + Math.sin(a) * 5, lz = Z1 + 14 + (i % 3) * 2;
      S.line([-13, -1, Z1 + 8], [lx, ly, lz], green[1], 3);
      S.grp(() => S.ell(lx, ly, lz, 3.4, 3.4, 2.2, green), true);
    }
    S.grp(() => S.box(11, -1, Z1 + 1, 4, 3, 1, leg), true);
    S.axis([11, -1, Z1 + 9], [0.45, 1, 0.3]);
    S.grp(() => S.cyl(0, 0, -2.5, 1.5, 7.4, 7.4, brass, (x, y, z, hin, nz) => {
      if (nz < 0.9) return brass;
      const r = Math.hypot(x, y);
      if (r > 5.8) return brass;
      if (r > 4.4 && (Math.abs(x) < 0.7 || Math.abs(y) < 0.7)) return leg;
      return white;
    }), true);
    const m = -t / N * TAU;
    S.line([0, 0, 2], [Math.sin(m) * 4.4, Math.cos(m) * 4.4, 2], OUT, 6);
    S.line([0, 0, 2], [-2.4, 1.2, 2], red[2], 6);
    S.end();
    S.tw(t, 2, [-18, B + 2, 27]);
    S.tw(t, 24, [15, B + 2, 29]);
    S.tw(t, 36, [8, 3, Z1 + 15]);
  }

  return draw;
})();
return midcentury_slat_credenza_iso;
},
function(){
const handheld_vane_anemometer_iso = (() => {
  // 小さな羽根が回る携帯デジタル風速計　12fps・48コマ（アイソメトリック立体）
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

  OY = 42; K = 0.92;
  const yel = ramp("#ffc71e", 0.5), yelD = ramp("#d89410", 0.5), dark = ramp("#3c384e", 0.55), steel = ramp("#b8bed0", 0.5), blade = ramp("#4a4660", 0.4), bladeL = ramp("#77738e", 0.4);
  const lcd = ramp("#9fd88a", 0.35), red = ramp("#e2403c", 0.45), blue = ramp("#2f8ce8", 0.45);
  const air = C("#4fc0f8"), airL = C("#c4ecff"), airD = C("#2f86d8");
  function streak(S, t, y0, ph, front) {
    for (let i = 0; i < 3; i++) {
      const p = ((t * 2 + i * 32 + ph) % 96) / 96, x = 3 + p * 62;
      for (let k = 0; k < 11; k++) {
        const xx = x + k, yy = y0 - xx * 0.12 + Math.sin(xx * 0.18 + ph) * 1.5;
        if (xx > 76) break;
        if (front) { S.dot(xx, yy, k > 7 ? airL : air); if (k > 2 && k < 8) S.dot(xx, yy + 1, airD); }
      }
    }
  }
  function build(t, S) {
    S.axis([0, 0, 0], [0.42, 1, 0.3]);
    const oct = (w, y0, y1, c) => [[-w + c, y0], [w - c, y0], [w, y0 + c], [w, y1 - c], [w - c, y1], [-w + c, y1], [-w, y1 - c], [-w, y0 + c]];
    S.grp(() => S.vpr(-4, 4, oct(10, -30, -4, 4), yel, (x, y, z, hin, nz) => {
      if (nz > 0.9) return (Math.abs(x) > 7.8 || y < -27) ? dark : yel;
      return z > 1.5 ? yel : dark;
    }), true);
    S.grp(() => S.box(0, -12, 4.6, 6.8, 5.4, 0.8, dark, (x, y, z, hin, nz) => (nz > 0.9 && Math.abs(x) < 5.6 && Math.abs(y + 12) < 4.2) ? lcd : dark), true);
    for (let i = 0; i < 4; i++) {
      const h = 1.6 + i * 1.5, on = i <= 1.5 + 1.6 * sin(t, 2), x = 3.6 - i * 2.4;
      for (let dx = 0; dx <= 1; dx += 0.5) S.line([x - dx, -14.6, 5.6], [x - dx, -14.6 + h, 5.6], on ? OUT : lcd[1], 5);
    }
    S.grp(() => S.cyl(4.5, -22.5, 3.5, 5.6, 2.5, 2.5, red), true);
    S.grp(() => S.cyl(-4.5, -22.5, 3.5, 5.6, 2.5, 2.5, blue), true);
    S.grp(() => S.box(0, -3, 0, 5, 4, 3.2, dark), true);
    const CY = 14, R = 16;
    S.grp(() => { for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; S.ball([Math.cos(a) * R, CY + Math.sin(a) * R, 0], 3, yel); } });
    S.grp(() => { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; S.ball([Math.cos(a) * (R - 2.4), CY + Math.sin(a) * (R - 2.4), 1.6], 1.2, dark); } }, true);
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + 0.6;
      S.line([0, CY, -3], [Math.cos(a) * R, CY + Math.sin(a) * R, -3], steel[1], 2);
    }
    const spin = t / N * TAU * 6 + t / N * TAU / 8 * 0;
    S.grp(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + spin;
        const P = (da, r, z) => [Math.cos(a + da) * r, CY + Math.sin(a + da) * r, z];
        S.tri(P(0, 2.5, 0.5), P(-0.12, 12.2, -0.8), P(0.5, 12.2, 1.2), blade, 2);
        S.tri(P(0, 2.5, 0.5), P(0.5, 12.2, 1.2), P(0.75, 4, 1), bladeL, 2);
      }
    }, true);
    S.grp(() => S.cyl(0, CY, -1, 3.5, 3.4, 2.6, steel), true);
    S.ball([0, CY, 4], 1.6, red);
    S.end();
    for (let k = 0; k < 14; k++) {
      const a = -t / N * TAU * 6 + k * 0.09;
      const q = S.scr([0, 0, 0]);
      S.under(q[0] + Math.cos(a) * 9, q[1] - 14 + Math.sin(a) * 9, airL);
    }
    streak(S, t, 16, 0, true);
    streak(S, t, 30, 30, true);
    streak(S, t, 52, 58, true);
    S.tw(t, 10, [-6, 6, 30]);
    S.tw(t, 34, [8, 4, -20]);
  }

  return draw;
})();
return handheld_vane_anemometer_iso;
},
function(){
const street_bike_repair_stand_iso = (() => {
  // 工具が鎖で下がる街角の自転車修理柱　12fps・48コマ（アイソメトリック立体）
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

  OY = 59; K = 0.92;
  const blue = ramp("#1f78d8", 0.55), blueL = ramp("#4aa6f4", 0.35), rubber = ramp("#34323f", 0.45), steel = ramp("#c2c8d8", 0.55), steelD = ramp("#7e849c", 0.5);
  const red = ramp("#e0383a", 0.5), stone = ramp("#a7a3b2", 0.45), stoneD = ramp("#87839a", 0.45), yel = ramp("#ffc52a", 0.45), green = ramp("#3cb060", 0.45), white = ramp("#f8f6fc", 0.25);
  const f = norm([1, 1, 0]), r = [0.707, -0.707, 0];
  const Q = (s, w, z) => [r[0] * s + f[0] * w, r[1] * s + f[1] * w, z];
  function chainLinks(S, a, b) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2.6);
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
      S.grp(() => S.ell(p[0], p[1], p[2], i % 2 ? 0.9 : 1.4, i % 2 ? 0.9 : 1.4, i % 2 ? 1.7 : 1.1, i % 2 ? steelD : steel), true);
    }
  }
  function build(t, S) {
    const sw = sin(t, 2) * 3.2, sw2 = sin(t, 2, -1.4) * 1.4;
    S.box(0, 0, -2, 13, 13, 2, stone, (x, y, z, hin, nz) => {
      if (nz > 0.5) return (Math.abs(x) < 0.5 || Math.abs(y) < 0.5) ? stoneD : hash(Math.floor(x), Math.floor(y)) > 0.85 ? stoneD : stone;
      return stone;
    });
    S.grp(() => S.cyl(0, 0, 0, 3, 8, 8, steelD), true);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; S.ball([Math.cos(a) * 6, Math.sin(a) * 6, 3.4], 1.3, steel); }
    S.grp(() => S.cyl(0, 0, 2, 48, 3.8, 3.8, blue, (x, y, z) => (z > 9 && z < 12) ? white : (Math.atan2(y, x) > 1.6 && Math.atan2(y, x) < 2.2) ? blueL : blue), true);
    S.grp(() => S.ell(0, 0, 49, 5, 5, 3.4, blueL), true);
    for (const s of [-1, 1]) {
      S.grp(() => S.chain([Q(s * 2, 0, 44), Q(s * 11, 2, 48), Q(s * 17, 5, 48)], 2.4, 2.2, blue), true);
      S.grp(() => S.chain([Q(s * 17, 5, 48), Q(s * 23, 7, 49)], 3, 3, rubber), true);
      S.ball(Q(s * 17, 5, 48), 3.2, steel);
    }
    S.grp(() => S.box(f[0] * 4.6, f[1] * 4.6, 30, 3, 3, 4, steelD), true);
    [[-3.4, red], [0, yel], [3.4, green]].forEach(([s, m], i) => {
      S.grp(() => S.chain([Q(s, 7.5, 34), Q(s, 8, 40)], 1.6, 1.6, m), true);
      S.grp(() => S.chain([Q(s, 7.5, 27), Q(s, 7.5, 21 + i)], 0.8, 0.8, steel), true);
    });
    const top = Q(-12, 3, 47), end = Q(-15 + sw2, 5, 34);
    chainLinks(S, top, end);
    const P = (s, z) => Q(-15 + sw2 * (1 + (34 - z) / 24) + s, 5, z);
    S.grp(() => S.chain([P(0, 29), P(0, 11)], 3.4, 3.4, red), true);
    S.grp(() => S.chain([P(0, 26), P(0, 24)], 3.8, 3.8, steel), true);
    S.grp(() => S.chain([P(0, 29), P(0, 34)], 1.2, 1.2, steel), true);
    S.grp(() => S.chain([P(-4.5, 34), P(4.5, 34)], 1.5, 1.5, rubber), true);
    S.grp(() => S.chain([P(-5, 9), P(5, 9)], 1.6, 1.6, rubber), true);
    S.grp(() => S.ball(Q(-15 + sw2 * 1.5, 8.6, 17), 2.8, white), true);
    S.line(Q(-15 + sw2 * 1.5, 11, 17), Q(-13.6 + sw2 * 1.5, 11, 18.6), red[2], 6);
    S.path([P(2, 13), Q(-7, 8, 3), Q(-2, 6, 14)], rubber[1], 5);
    const t2 = Q(13, 3, 47), e2 = Q(15 + sw * 0.6, 6, 32);
    chainLinks(S, t2, e2);
    const W = (s, z) => Q(15 + sw * (0.6 + (32 - z) / 22) + s, 6, z);
    S.grp(() => S.chain([W(0, 29), W(0, 17)], 2, 2, steel), true);
    S.grp(() => {
      const c = [];
      for (let i = 0; i <= 10; i++) { const a = -0.45 + i / 10 * (TAU - 2.2) + Math.PI / 2 + 0.6; c.push(W(Math.cos(a) * 3.6, 13 + Math.sin(a) * 3.6)); }
      S.chain(c, 1.7, 1.7, steel);
    }, true);
    S.grp(() => { const c = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU; c.push(W(Math.cos(a) * 2.6, 30.5 + Math.sin(a) * 2.6)); } S.chain(c, 1.2, 1.2, steel); }, true);
    S.line(W(-0.6, 28), W(-0.6, 19), WHITE, 6);
    S.tw(t, 6, W(0, 16));
    S.tw(t, 22, Q(21, 9, 51));
    S.tw(t, 38, [0, 4, 50]);
  }

  return draw;
})();
return street_bike_repair_stand_iso;
},
function(){
const stroboscope_wheel_illusion_iso = (() => {
  // 点滅光で車輪が止まるストロボ実験　12fps・48コマ（アイソメトリック立体）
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

  OY = 55; K = 0.95;
  const black = ramp("#2c2840", 0.4), white = ramp("#f4f2fa", 0.2), grayL = ramp("#bab6cc", 0.3), grayD = ramp("#6e6a86", 0.35);
  const metal = ramp("#8c90aa", 0.55), steel = ramp("#c4c8da", 0.5), base = ramp("#565270", 0.5), gold = ramp("#f0bc3c", 0.45), body = ramp("#44405c", 0.5);
  const lensOff = ramp("#2a5ca8", 0.45), lensOn = [C("#8fe8ff"), C("#b8f2ff"), C("#dcf9ff"), C("#f4feff"), C("#ffffff")];
  const beam = C("#58d0ff"), beamL = C("#c8f4ff");
  function build(t, S) {
    const f = t % 12, flash = f < 4;
    const c = [-6, 5, 27];
    S.grp(() => S.box(-8, 2, 1.8, 12, 8, 1.8, base), true);
    S.grp(() => S.cyl(-8, 1, 3, 27, 2.2, 2.2, metal), true);
    S.axis(c, [0.32, 1, 0.2]);
    const spin = flash ? 0 : f / 12 * TAU * 5 / 6 + 0.3;
    S.grp(() => S.cyl(0, 0, -3, 0, 19.5, 19.5, steel, (x, y, z, hin, nz) => {
      if (nz < 0.9) return steel;
      const rr = Math.hypot(x, y);
      if (rr > 18) return flash ? lensOff : metal;
      if (rr < 3.2) return gold;
      if (rr < 4.4) return black;
      const a = ((Math.atan2(y, x) + spin) / (TAU / 12) + 48) % 12;
      const odd = (Math.floor(a) + (rr > 11 ? 1 : 0)) % 2;
      if (flash) return odd ? black : white;
      const q = a % 1;
      return odd ? (q < 0.3 ? grayL : grayD) : (q < 0.3 ? grayD : grayL);
    }), true);
    S.grp(() => S.ball([0, 0, 1], 2.2, gold), true);
    S.end();
    const lp = [15, -9, 33], dir = norm([c[0] - lp[0] + 6, c[1] - lp[1] + 14, c[2] - lp[2]]);
    S.grp(() => S.cyl(17, -11, 0, 3, 6.5, 6, base), true);
    S.grp(() => S.cyl(17, -11, 2, 31, 1.8, 1.8, metal), true);
    S.axis(lp, dir);
    S.grp(() => S.cyl(0, 0, -8, 4, 5.4, 6, body, (x, y, z) => (z > -5 && z < -3.6) || (z > 2) ? steel : body), true);
    S.grp(() => S.cyl(0, 0, 4, 7, 6, 7.8, body), true);
    S.grp(() => S.cyl(0, 0, 6.5, 8, 6.4, 6.4, flash ? lensOn : lensOff, (x, y, z, hin, nz) => {
      if (flash) return lensOn;
      return (nz > 0.9 && Math.hypot(x + 2, y - 2) < 1.8) ? steel : lensOff;
    }), true);
    const mouth = S.scr([0, 0, 9]);
    S.end();
    S.ball([17, -11, 32], 3, steel);
    if (flash) {
      const R = 10 + f * 2.5;
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU + 0.2;
        const x0 = mouth[0] + Math.cos(a) * 9, y0 = mouth[1] + Math.sin(a) * 9;
        const len = (k % 2 ? 3 : 5) - (f > 1 ? 2 : 0);
        S.sline(x0, y0, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len, f < 2 ? beam : beamL);
      }
      const hub = S.scr(c);
      for (let j = -1; j <= 1; j++) for (let i = 0; i < 16; i++) {
        if (((i - f * 3 + 32) % 6) > 2) continue;
        const u = i / 16;
        S.dot(mouth[0] + (hub[0] + 10 - mouth[0]) * u, mouth[1] + (hub[1] - 6 + j * 9 - mouth[1]) * u, beam);
      }
      S.spark(mouth[0], mouth[1], f === 1 ? 4 : 2, beam);
    }
    S.stamp([-2, 10, 3], ["GG", "GG"], { G: flash ? beam : C("#3fae6a") }, 8);
    S.stamp([-10, 10.4, 2], ["RR", "RR"], { R: C("#e0484a") }, 8);
  }

  return draw;
})();
return stroboscope_wheel_illusion_iso;
},
function(){
const glacial_erratic_boulder_iso = (() => {
  // 草原にぽつんと乗る巨大な氷河迷子石　12fps・48コマ（アイソメトリック立体）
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

  OY = 49; K = 0.97;
  const grass = ramp("#6cb83c", 0.45), grassL = ramp("#96d450", 0.35), grassD = ramp("#4a9234", 0.45), soil = ramp("#8a5a36", 0.55), soilD = ramp("#6c4430", 0.5), pebble = ramp("#b09478", 0.4);
  const rock = ramp("#c6c4d0", 0.46), rockL = ramp("#e6e4ea", 0.3), rockD = ramp("#a19db4", 0.45), crack = ramp("#77718e", 0.4), moss = ramp("#88a84c", 0.45);
  const rockS = ramp("#8a88b0", 0.5), shadeD = ramp("#6e6a94", 0.45), shadeG = ramp("#438038", 0.5);
  const H = 17;
  function build(t, S) {
    const cloud = -46 + t / N * 92;
    const inShadow = (x, y, z) => {
      const u = (x - y) * 0.75 - cloud - z * 0.25, v = (x + y) * 0.55 + Math.sin((x - y) * 0.3) * 1.5;
      return (u / 11) ** 2 + (v / 26) ** 2 < 1 || ((u - 9) / 7) ** 2 + ((v + 6) / 9) ** 2 < 1;
    };
    S.box(0, 0, -4.5, H, H, 4.5, soil, (x, y, z, hin, nz) => {
      const u = x > y ? y : x;
      if (nz > 0.5) {
        if (inShadow(x, y, 0)) return shadeG;
        const h = hash(Math.floor((x + 40) / 2), Math.floor((y + 40) / 2));
        return h > 0.8 ? grassL : h < 0.22 ? grassD : grass;
      }
      if (z > -1.8 - (Math.floor((u + 40) / 2) % 3 === 0 ? 1.4 : 0)) return grassD;
      const h = hash(Math.floor((u + 40) / 3), Math.floor(z / 2));
      return h > 0.84 ? pebble : (z < -5.5 ? soilD : soil);
    });
    const paint = (x, y, z) => {
      const dark = inShadow(x, y, z);
      const h = hash(Math.floor(x * 0.8) + Math.floor(z * 0.8) * 13, Math.floor(y * 0.8));
      const cr = Math.abs((x * 0.8 - y * 0.5) - 3 - Math.sin(z * 0.6) * 1.8 - z * 0.15);
      const cr2 = Math.abs(z - 15 - (x + y) * 0.22 - Math.sin((x - y) * 0.7) * 1.3);
      if (cr < 0.55 && z > 9) return dark ? shadeD : crack;
      if (cr2 < 0.45 && x > -2) return dark ? shadeD : crack;
      if (dark) return h > 0.85 ? rock : rockS;
      if (z < 7 && h > 0.55) return moss;
      return h > 0.88 ? rockL : h < 0.12 ? rockD : rock;
    };
    S.grp(() => S.rock([-1, -2, 13.5], [12.5, 11.5, 14.5], 2.6, rock, paint), true);
    S.grp(() => S.rock([10, 6, 3.5], [4, 4, 3.5], 5.2, rock, paint), true);
    S.grp(() => S.rock([-12, 9, 1.8], [2.8, 2.8, 2.2], 1.1, rock, paint), true);
    const tufts = [[-13, -3], [-12, 4], [-8, 12], [-3, 13], [3, 12.5], [8, 13], [13, 9], [14, 1], [12, -7], [7, -13], [-4, -14], [-13, -12], [15, 15], [-15, 15], [1, 15.5]];
    tufts.forEach((p, i) => {
      const sw = Math.sin(t / N * TAU * 2 - (p[0] - p[1]) * 0.12) * 1.8;
      const dark = inShadow(p[0], p[1], 0);
      const tall = i % 3 === 0 ? 7 : 5;
      for (const [dx, h, m] of [[-2, tall - 2, grassD], [0, tall, grassL], [2, tall - 1.5, grass]]) {
        const a = [p[0] + dx * 0.5, p[1] - dx * 0.5, 0], b = [p[0] + dx * 0.9 + sw * 0.5, p[1] - dx * 0.9 - sw * 0.5, h];
        S.line(a, b, dark ? shadeG[1] : m[3], 2);
        S.line([a[0] + 0.5, a[1] - 0.5, 0], [(a[0] + b[0]) / 2 + 0.5, (a[1] + b[1]) / 2 - 0.5, h / 2], dark ? shadeG[0] : grassD[1], 2);
      }
    });
    for (const [x, y, c] of [[-11, 13, "#fff6a0"], [12, 13, "#ffffff"], [15, -2, "#ff9ac0"], [-15, 2, "#ffffff"]]) {
      const q = S.scr([x, y, 2.5]);
      S.dot(q[0], q[1], C("#ffb020")); S.dot(q[0] - 1, q[1], C(c)); S.dot(q[0] + 1, q[1], C(c)); S.dot(q[0], q[1] - 1, C(c)); S.dot(q[0], q[1] + 1, C(c));
    }
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, x = 4 + p * 60, y = 16 + i * 9 + Math.sin(p * 9 + i) * 3;
      if (p < 0.9) { S.dot(x, y, grassL[2]); S.dot(x + 1, y - (Math.floor(t / 3) % 2), grassD[2]); }
    }
  }

  return draw;
})();
return glacial_erratic_boulder_iso;
}
]);
