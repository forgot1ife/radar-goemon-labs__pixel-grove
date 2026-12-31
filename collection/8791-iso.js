window.pixelBatch("8791-iso",[
function(){
const terr_river_step_pool_cascade_iso = (() => {
  // 階段状の丸岩を清流が跳ねる渓流の段滝床　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.854, OX = 41, OY = 53;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const stone = ramp("#8d8a9a"), stone2 = ramp("#a59a8e"), moss = ramp("#69a83a"), water = ramp("#3fc0e0", 0.35), deepW = ramp("#2493c4", 0.35), pale = flat("#9be8f6"), foam = ramp("#f2fdff", 0.2), white = flat("#f4ffff");
  function build(t, S) {
    const flow = t / 16;
    const steps = [[-13, 26, 8.5], [1, 16, 8.5], [15, 6, 8.5]];
    steps.forEach(([cy, h, half], n) => {
      // 段の岩
      S.box(0, cy, h / 2 - 1.5, 16, half - 1.5, h / 2 - 1.5, stone, (x, y, z) => ((Math.floor((x + y) / 6 + 40) + Math.floor(z / 5)) & 1 ? stone : stone2));
      // 水面と落ちる水
      S.ln(() => S.box(0, cy, h - 1.5, 10.5, half - 1, 1.5, water, (x, y, z, nz) => {
        const s = y * 0.22 - flow * 3 + Math.sin(x * 0.7 + n) * 0.5, f = s - Math.floor(s);
        if (nz > 0.5) return y > cy + half - 3.2 ? (Math.sin(x * 1.9 + t * 0.8) > -0.2 ? white : pale) : (f < 0.18 && Math.abs(x) < 8 ? pale : (Math.abs(x) > 8 ? deepW : water));
        return water;
      }));
      const low = n < 2 ? steps[n + 1][1] : 0;
      S.ln(() => S.box(0, cy + half - 1.2, (h + low) / 2 - 1.4, 9, 1.2, (h - low) / 2 + 0.4, water, (x, y, z) => {
        const s = z * 0.16 + flow * 3 + ((Math.floor(x / 2.2) * 0.37) % 1 + 1) % 1, f = s - Math.floor(s);
        return f < 0.28 ? white : f < 0.5 ? pale : (Math.abs(x) > 6.5 ? deepW : water);
      }));
    });
    // 苔むした丸岩
    const rocks = [[-15, -17, 25, 7, 6.4], [15, -16, 24, 6, 6], [-16, -3, 17, 6.4, 6], [15.5, -2, 14, 6.6, 6.4], [-15, 10, 8, 6.6, 6.4], [16, 13, 5, 6, 5.6], [-13, 21, 2, 5, 4.6], [13, 22, 1.6, 4, 3.6]];
    for (const [x, y, z, r, rz] of rocks) {
      S.ln(() => S.ell(x, y, z, r, r, rz, stone, (px, py, pz, nz) => {
        const bump = Math.sin(px * 1.3) + Math.sin(py * 1.6 + px * 0.4);
        return nz > 0.55 - bump * 0.16 ? (bump > 1.1 ? [moss[1], moss[2], moss[3], moss[4], moss[4]] : moss) : (x > 0 ? stone2 : stone);
      }));
    }
    // 段の下で弾ける泡としぶき
    [[-4.5, 16], [9.5, 6], [23.5, 0]].forEach(([y, z], n) => {
      S.ln(() => {
        for (let k = 0; k < 5; k++) {
          const x = -7.5 + k * 3.8, p = Math.sin(t / 12 * Math.PI * 2 + k * 2.1 + n);
          S.ball([x, y + 0.6 * p, z + 0.6 + p * 0.9], 1.9 + p * 0.5, foam);
        }
      });
      for (let k = 0; k < 4; k++) {
        const v = ((t + k * 4 + n * 3) % 16) / 16, x = -8 + ((k * 11 + n * 5) % 17);
        S.line([x + v * (k % 2 ? 3 : -3), y + v * 4, z + 2 + Math.sin(v * Math.PI) * 7], [x + v * (k % 2 ? 3 : -3), y + v * 4, z + 2.8 + Math.sin(v * Math.PI) * 7], white[2], 12, v < 0.5 ? 2 : 1);
      }
    });
    S.tw(t, 10, [-3, -10, 27]); S.tw(t, 30, [5, 3, 17]); S.tw(t, 42, [-5, 18, 7]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terr_river_step_pool_cascade_iso;
},
function(){
const bg_spice_bazaar_lanterns_iso = (() => {
  // 色鮮やかな香辛料山と真鍮灯が並ぶ市場景　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.713, OX = 39, OY = 55;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const wall = ramp("#e6b98a", 0.45), wall2 = ramp("#d59a70", 0.45), arch = ramp("#7a3f56", 0.5), night = flat("#4a2a52"), tile = ramp("#c78a62", 0.4), tile2 = ramp("#2f7f8c", 0.4), trim = ramp("#2f9aa0"), bowl = ramp("#8c4a2c"), brass = ramp("#e0a832"), lamp = flat("#ffd860"), lamp2 = flat("#fff6c0"), gold = ramp("#ffc21f", 0.45), red = ramp("#d83a2c"), orange = ramp("#f5791c", 0.45), green = ramp("#8aa62c");
  function build(t, S) {
    const flick = Math.sin(t / 12 * Math.PI * 2);
    S.box(0, 0, -2, 24, 24, 2, tile, (x, y, z, nz) => nz > 0.5 ? ((((Math.floor(x / 8) + Math.floor(y / 8)) & 1) === 0) ? tile : (Math.abs((((x % 8) + 8) % 8) - 4) + Math.abs((((y % 8) + 8) % 8) - 4) < 2 ? tile2 : tile)) : wall2);
    const niche = (u, z) => {
      for (const c of [-11, 11]) {
        const d = u - c, top = 24;
        const inside = (r) => Math.abs(d) < r && (z < top ? true : Math.hypot(d, (z - top) * 0.85) < r);
        if (inside(7.6)) return inside(5.8) ? ((z < 12 && Math.floor(z) % 6 === 0) ? arch : night) : ((Math.floor(z / 3) & 1) ? trim : brass);
      }
      return null;
    };
    // 奥の二面の壁とアーチ
    S.box(-22.5, 0, 22, 1.5, 24, 22, wall2, (x, y, z) => x > -21.5 ? (niche(y, z) || (z > 39 ? trim : wall2)) : wall2);
    S.box(1.5, -22.5, 22, 22.5, 1.5, 22, wall, (x, y, z) => y > -21.5 ? (niche(x - 1, z) || (z > 39 ? trim : wall)) : wall);
    // 円すいに盛った香辛料
    const spice = (x, y, r, h, m, k) => S.ln(() => {
      S.cyl(x, y, 0, 5, r * 0.8, r + 1, bowl);
      S.cyl(x, y, 5, 5.8, r + 1.4, r + 1.4, brass);
      S.cyl(x, y, 5.6, 5.6 + h, r, 0.5, m, (px, py, pz) => ((Math.floor(px * 1.7) * 5 + Math.floor(py * 1.7) * 3 + Math.floor(pz * 1.3) * 7 + k) % 13 === 0) ? [m[1], m[2], m[3], m[4], m[4]] : m);
    });
    spice(-12, -11, 6.6, 14, red, 1);
    spice(3, -13, 6, 11, green, 5);
    spice(-13, 5, 6.2, 12, orange, 2);
    spice(3, 1, 7.6, 17, gold, 3);
    spice(16, -4, 5.4, 10, orange, 4);
    spice(-4, 15, 5.8, 10, red, 6);
    spice(13, 12, 6.4, 12, gold, 8);
    // 吊り下げた真鍮ランプ
    [[-17, 12, 32, 0], [-14, -15, 36, 2], [8, -17, 33, 4], [19, -18, 27, 1]].forEach(([x, y, z, ph]) => {
      const sway = Math.sin(t / 24 * Math.PI * 2 + ph) * 0.9, lx = x + sway, ly = y - sway;
      const glow = Math.sin(t / 12 * Math.PI * 2 + ph * 1.7) > 0;
      S.line([x, y, 45], [lx, ly, z + 7], brass[0], 10);
      S.ln(() => {
        S.cyl(lx, ly, z + 3.6, z + 7, 4.4, 1, brass);
        S.ell(lx, ly, z, 4.2, 4.2, 4.4, brass, (px, py, pz) => {
          const a = Math.floor((px - lx - (py - ly)) / 1.6 + 30) + Math.floor((pz - z) / 1.8 + 30);
          return (Math.abs(pz - z) < 2.6 && (a & 1)) ? (glow ? lamp2 : lamp) : brass;
        });
        S.ball([lx, ly, z - 5], 1.6, brass);
      });
      for (const d of [[6.5, -6.5, 0], [-6.5, 6.5, 0]]) if (glow) S.line([lx + d[0] * 0.8, ly + d[1] * 0.8, z], [lx + d[0], ly + d[1], z], hex("#ffcf4a"), 60);
    });
    // 漂う香りの光粒
    for (let k = 0; k < 8; k++) {
      const v = ((t + k * 6) % 48) / 48;
      const x = -10 + ((k * 17) % 25), y = -8 + ((k * 11) % 23);
      S.star([x + Math.sin(v * 7 + k) * 2.5, y, 12 + v * 22], (k % 3 === 0 && v > 0.2 && v < 0.8) ? 1 : 0, hex(k % 2 ? "#ffb23c" : "#ffe27a"));
    }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_spice_bazaar_lanterns_iso;
},
function(){
const sport_badminton_shuttle_tube_iso = (() => {
  // 羽根球が整然と詰まった円筒のシャトル筒　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.789, OX = 49, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const shell = ramp("#f4f6fa", 0.32), green = ramp("#2faa6a"), dgreen = ramp("#1f7a52"), feather = ramp("#ffffff", 0.3), quill = flat("#b9bfd6"), cork = ramp("#e4b476"), inside = flat("#3c4a5e"), band = ramp("#e8483c");
  function build(t, S) {
    const u = t % 48;
    const hop = u < 16 ? Math.sin(u / 16 * Math.PI) * 9 : (u >= 16 && u < 24 ? Math.sin((u - 16) / 8 * Math.PI) * 2.5 : 0);
    const tx = -6, ty = -6, R = 11.5;
    S.pot(tx, ty, 0, 40, R, R, 2, 32, shell, (x, y, z, nz, inner) => {
      if (inner) return inside;
      if (z > 38 || z < 2.4) return dgreen;
      const a = Math.atan2(y - ty, x - tx);
      const wave = 18 + Math.sin(a * 2.2) * 6;
      if (Math.abs(z - wave) < 4) return green;
      if (Math.abs(z - wave - 6.4) < 1 || Math.abs(z - wave + 6.4) < 1) return green;
      return shell;
    });
    // 筒口から顔を出すシャトル（コルクが下）
    const shuttle = (x, y, z0, len, r0, r1) => {
      S.ln(() => S.pot(x, y, z0, z0 + len, r0, r1, 1.2, z0 + len - 4, feather, (px, py, pz, nz, inner) => {
        const a = Math.atan2(py - y, px - x), k = Math.floor((a / (Math.PI * 2) + 1) * 16);
        if (inner) return k & 1 ? quill : [quill[0], quill[0], shell[1], shell[1], shell[1]];
        if (pz > z0 + len - 1.6 && (k & 1)) return null;
        if (Math.abs(pz - z0 - len * 0.34) < 0.7) return green;
        const f = (a / (Math.PI * 2) + 1) * 16;
        return f - Math.floor(f) < 0.22 ? quill : feather;
      }));
    };
    shuttle(tx, ty, 33 + hop, 15, 5.4, 11);
    // 床に置いたもう一つ（コルクが上）
    S.ln(() => {
      const x = 11, y = 9;
      shuttle(x, y, 0, 12, 9.6, 5);
      S.cyl(x, y, 12, 15, 5, 5, shell, (px, py, pz) => pz < 13.6 ? band : shell);
      S.ell(x, y, 15, 5, 5, 4.6, cork, (px, py, pz) => pz < 15 ? null : cork);
    });
    // 立てかけた上ぶた
    S.rot(mul(Rz(-0.5), Rx(-1.0)), [-8, 14, 1], [0, 0, 6]);
    S.ln(() => S.pot(-8, 14, 0, 5, R, R, 2, 1.4, green, (x, y, z, nz, inner) => inner ? dgreen : (z > 3.8 ? shell : green)));
    S.end();
    if (u < 16) for (const s of [-1, 1]) S.line([tx + s * 9, ty - s * 9, 35], [tx + s * 9, ty - s * 9, 35 + hop * 0.6], hex("#7fd6b0"), 30);
    S.tw(t, 6, [tx + 7, ty - 4, 46 + hop]); S.tw(t, 26, [tx - 4, ty + 10, 30]); S.tw(t, 38, [13, 11, 19]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_badminton_shuttle_tube_iso;
},
function(){
const cloth_victorian_lace_collar_iso = (() => {
  // 首元を華やかに彩る白いレースの付け襟　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.845, OX = 40, OY = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const lace = ramp("#fbfaff", 0.26), lace2 = ramp("#e6e2f4", 0.3), hole = flat("#a79cc4"), ribbon = ramp("#74c4ee", 0.4), pearl = ramp("#f8efe4", 0.35);
  function build(t, S) {
    const a0 = t / 24 * Math.PI * 2;
    const M = mul(FACE, Rx(-0.34));
    S.rot(M, [0, 0, 0], [0, 0, 8]);
    const n = 20, gap = 0.1, start = Math.PI / 2 + gap, span = Math.PI * 2 - gap * 2;
    const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r * 0.94];
    for (let i = 0; i < n; i++) {
      const a = start + span * i / n, b = start + span * (i + 1) / n, m = (a + b) / 2;
      const dz = Math.sin(a0 + i * Math.PI * 2 / 5) * 1.1;
      // 透かし編みの花模様
      const pat = (x, y) => {
        const r = Math.hypot(x, y / 0.94), g = Math.atan2(y / 0.94, x);
        let k = (g - start) / span * 10; k = ((k % 1) + 1) % 1;
        const du = (k - 0.5) * r * span / 10, dv = r - 19, d = Math.hypot(du, dv), th = Math.atan2(dv, du);
        if (d < 1.1) return lace2;
        if (d > 2 && d < 3.6 && Math.cos(th * 6) > -0.35) return hole;
        if (Math.abs(r - 13.4) < 0.7 && (Math.floor(g * 14) & 1)) return hole;
        if (Math.abs(r - 24.2) < 0.7 && (Math.floor(g * 22) & 1)) return hole;
        return r < 12 ? lace2 : lace;
      };
      S.grp(() => {
        S.zp(dz * 0.5, dz * 0.5 + 1.6, [P(a - 0.01, 10.5), P(a - 0.01, 25), P(b + 0.01, 25), P(b + 0.01, 10.5)], lace, pat);
        const q = P(m, 25);
        S.ell(q[0], q[1], dz + 0.4, 4, 4, 1.2, lace, (x, y) => Math.hypot(x - q[0], y - q[1]) < 1.2 ? hole : lace);
      });
    }
    // 真珠ボタンと水色リボン
    const fl = Math.sin(a0) * 2.2, fl2 = Math.sin(a0 - 1.1) * 2.2, y0 = 16;
    S.ln(() => {
      for (const s of [-1, 1]) {
        const sw = s < 0 ? fl : fl2;
        S.chain([[s * 1.5, y0 + 2, 3], [s * 4 + sw * 0.4, y0 + 9, 3.4], [s * 6.5 + sw, y0 + 16, 3 + Math.abs(sw) * 0.4]], 1.4, 2.2, ribbon);
      }
    });
    for (const s of [-1, 1]) {
      S.ln(() => {
        const w = (s < 0 ? fl : fl2) * 0.35;
        const loop = [[0, y0, 4], [s * 6, y0 - 4.6, 4.6 + w], [s * 10.6, y0 - 1.4, 5 + w], [s * 9, y0 + 3, 4.4 + w], [0, y0 + 1, 4]];
        S.chain(loop, 1.7, 1.7, ribbon);
      });
    }
    S.ln(() => S.ball([0, y0 + 0.6, 6], 3.4, pearl));
    S.stamp([-1, y0 + 0.6, 8], ["WW", "W."], { W: "#ffffff" }, 8);
    S.ln(() => S.ball([0, 11.6, 3.4], 2, pearl));
    S.end();
    S.tw(t, 8, [-18, -6, 14]); S.tw(t, 28, [14, -14, 16]); S.tw(t, 40, [6, 17, 8]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_victorian_lace_collar_iso;
},
function(){
const drink_austrian_melange_tray_iso = (() => {
  // 銀盆に小さな水グラスと並ぶウィーン珈琲杯　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.934, OX = 40, OY = 51;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const silver = ramp("#c3cddc", 0.45), rimS = ramp("#e6edf7", 0.4), china = ramp("#fbf8f2", 0.3), gilt = ramp("#e8b23c"), coffee = ramp("#8a4a26"), froth = ramp("#f6e3c4", 0.3), cocoa = flat("#b47a48"), glass = ramp("#c4ecf8", 0.25), water = ramp("#7ed0ee", 0.3), line = hex("#5a9ec4");
  function build(t, S) {
    S.zp(-2.4, 0, oval2(0, 0, 29, 23, 32), silver, (x, y, z, nz) => {
      if (nz < 0.5) return silver;
      const d = Math.hypot(x / 29, y / 23);
      if (d > 0.9) return rimS;
      if (d > 0.82) return silver;
      const g = ((x - y) - (t / 48) * 130 + 65);
      return Math.abs(g) < 2.2 || Math.abs(g - 6) < 0.8 ? rimS : [silver[0], silver[1], silver[3], silver[3], silver[4]];
    });
    // 白磁の受け皿とカップ
    const cx = -7, cy = 2;
    S.ln(() => S.cyl(cx, cy, 0, 2, 11, 13.6, china, (x, y, z, nz) => { const d = Math.hypot(x - cx, y - cy); return nz > 0.5 && d > 11.4 && d < 12.4 ? gilt : china; }));
    S.ln(() => {
      S.chain([[cx - 8, cy + 6, 14], [cx - 12.4, cy + 9.4, 12.4], [cx - 12, cy + 9, 8], [cx - 7, cy + 5.4, 6]], 1.5, 1.5, china);
      S.pot(cx, cy, 2, 18, 6.6, 9.6, 1.4, 16, china, (x, y, z, nz, inner) => {
        if (inner) return nz > 0.5 ? froth : china;
        if (z > 16.6) return gilt;
        return Math.abs(z - 12) < 0.6 ? gilt : china;
      });
      S.ell(cx, cy, 16.4, 7.6, 7.6, 4.6, froth, (x, y, z) => z < 16.4 ? null : (Math.hypot(x - cx - 1.5 - Math.sin(z), y - cy - 1) < 1.5 || ((Math.floor(x * 1.4) * 5 + Math.floor(y * 1.4) * 3) % 17 === 0) ? cocoa : froth));
      S.ball([cx - 2, cy - 1, 20.6], 2.6, froth);
    });
    // 水の小グラス
    const gx = 12, gy = -9;
    S.ln(() => {
      S.cyl(gx, gy, 0, 12, 4.8, 5.8, water, (x, y, z, nz) => nz > 0.5 ? [water[3], water[3], water[3], water[3], water[4]] : (z < 1.8 ? glass : water));
    });
    const ring = z => Array.from({ length: 17 }, (_, i) => [gx + Math.cos(i / 16 * Math.PI * 2) * 6.2, gy + Math.sin(i / 16 * Math.PI * 2) * 6.2, z]);
    S.path(ring(18), line, 3);
    S.line([gx - 4.4, gy + 4.4, 12], [gx - 4.4, gy + 4.4, 18], line, 30);
    S.line([gx + 4.4, gy - 4.4, 12], [gx + 4.4, gy - 4.4, 18], line, 30);
    S.line([gx - 1, gy + 5.8, 3], [gx - 1, gy + 5.8, 15], hex("#ffffff"), 30);
    // 銀の小さなスプーン
    S.ln(() => {
      S.ell(8, 12, 1.4, 3.6, 2.6, 1.3, rimS);
      S.chain([[10.5, 11, 1.2], [17, 6, 1.2], [20, 3, 1.4]], 0.9, 1.3, silver);
    });
    S.steam([cx - 3, cy + 1, 24], 17, t, 0);
    S.steam([cx + 3, cy - 2, 24], 13, t, 2);
    S.tw(t, 6, [gx - 3, gy + 3, 16]); S.tw(t, 22, [8, 12, 4]); S.tw(t, 38, [gx + 4, gy - 2, 18]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_austrian_melange_tray_iso;
},
function(){
const toy_pop_tube_accordion_ring_iso = (() => {
  // 蛇腹が伸び縮みする虹色のポップチューブ玩具　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.769, OX = 40, OY = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  // 暗→明の5段階。影は紫寄り、光は暖色寄りに振る
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [52, 18, 58], L = [255, 248, 224];
    return [mix(D, d), mix(D, d * 0.48), abgr(b), mix(L, 0.24), mix(L, 0.55)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#251728"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const FACE = Rz(-Math.PI / 4); // 局所x＝画面右、局所y＝手前

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // 凸多角形を一方向に押し広げた柱。ax=2:z方向、1:y方向、0:x方向
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const oval2 = (cx, cy, rx, ry, n = 20) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * rx, cy + Math.sin(i / n * Math.PI * 2) * ry]);
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に境目の線を付ける
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xp(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：厚みwの壁と、高さzfの中身の面を持つ
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // clip=[a,b,c,d] を渡すと a*x+b*y+c*z<=d の側だけ残す
    ell(cx, cy, cz, rx, ry, rz, mat, pat, clip) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, clip }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) { // 点列に沿って球を並べる
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.7)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol, w); },
    stamp(p, rows, pal, tol = 4) { // 表面に貼る小さなドット絵
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (col[y * size + x] && dep[y * size + x] <= s[2] + tol) put(x, y, hex(pal[row[k]]));
        }
      }));
    },
    star(p, r, c = hex("#ffe66d")) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 3, 2, 1, 1][u], c); },
    steam(p, h, t, seed) { // 立ちのぼる湯気
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 2) * 1.8), y = s[1] - k;
          m.push([x, y]);
          if (k < h - 4) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        for (const [x, y] of m) put(x, y, hex("#f4f6ff"));
      });
    }
  };

  // 光は左手前の上から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const q = p.clip;
      let cut = false;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, v = (q[3] - q[0] * ox - q[1] * oy - q[2] * oz) / den;
        if (den > 0 && v < s) { if (v < (-B - Math.sqrt(D)) / A) return false; s = v; cut = true; }
      }
      if (cut) { const l = Math.hypot(q[0], q[1], q[2]); hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l; hin = true; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const hues = ["#ef3f4a", "#ff8b2a", "#ffd22c", "#4fc24a", "#2fb6e0", "#4a6ae0", "#a154d0"].map(h => ramp(h, 0.45));
  const white = flat("#ffffff");
  function build(t, S) {
    const e = v => v * v * (3 - 2 * v);
    const st = t < 6 ? 0 : t < 20 ? e((t - 6) / 14) : t < 28 ? 1 : t < 40 ? e(1 - (t - 28) / 12) : 0;
    const R = 14 + st * 1.5, arm = 8 + st * 16, z0 = R + 3;
    // U字の道のりに沿って蛇腹の輪を並べる
    const arc = Math.PI * R, total = arm * 2 + arc;
    const at = s => {
      if (s < arm) return [-R - st * 3 * (1 - s / arm), z0 + (arm - s)];
      if (s < arm + arc) { const a = Math.PI + (s - arm) / R; return [Math.cos(a) * R, z0 + Math.sin(a) * R]; }
      return [R + st * 3 * ((s - arm - arc) / arm), z0 + (s - arm - arc)];
    };
    S.rot(FACE);
    const ridges = 21, per = total / ridges;
    for (let i = 0; i < ridges; i++) {
      const m = hues[Math.min(6, Math.floor(i / ridges * 7))];
      S.ln(() => {
        const p = at((i + 0.5) * per);
        S.ball([p[0], 0, p[1]], 6.2, m);
      });
      if (i < ridges - 1) {
        const p = at((i + 1) * per - 1), q = at((i + 1) * per + 1);
        S.chain([[p[0], 0, p[1]], [q[0], 0, q[1]]], 3.6, 3.6, [m[0], m[0], m[1], m[2], m[3]]);
      }
    }
    // 両端の差し込み口
    for (const s of [0, total]) {
      const p = at(s), m = s ? hues[6] : hues[0];
      S.ln(() => {
        S.cyl(p[0], 0, p[1] - 0.5, p[1] + 5, 4.4, 4.4, m);
        S.ell(p[0], 0, p[1] + 5.1, 2.8, 2.8, 0.4, flat("#43264f"));
      });
    }
    for (const i of [1, 5, 9, 12, 16, 19]) { const p = at((i + 0.5) * per); S.stamp([p[0] - 2.6, 5.6, p[1] + 2.6], ["WW", "W."], { W: "#ffffff" }, 8); }
    if (t >= 8 && t < 22) {
      for (const s of [-1, 1]) {
        const x = s * (R + 12), z = z0 + arm * 0.6;
        S.line([x, 0, z], [x + s * 4, 0, z + 2], hex("#ff8bb0"), 60, 2);
        S.line([x, 0, z - 6], [x + s * 4, 0, z - 7], hex("#ffb23c"), 60, 2);
        S.line([x - s * 1, 0, z + 6], [x + s * 2, 0, z + 10], hex("#4ab8f0"), 60, 2);
      }
    }
    S.end();
    S.tw(t, 34, [-13, 13, 28]); S.tw(t, 44, [13, -13, 24]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_pop_tube_accordion_ring_iso;
},
function(){
const deco_korean_norigae_pendant_iso = (() => {
  // 翡翠の蝶と三色房が垂れる伝統のノリゲ飾り　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)を飛ばし、立体との手前交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.91, OX = 40, OY = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [44, 16, 52], L = [255, 250, 232];
    return [mix(D, d), mix(D, d * 0.46), abgr(b), mix(L, 0.28), mix(L, 0.62)];
  }
  const INK = hex("#251728"), WHITE = hex("#fffefb");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 少し左前を向け、彫刻の厚みと右側面が立体的に見える角度
  const FACE = Rz(-0.34);

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  const free = (x, y, d) => x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= d);

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    yp(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.9, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat, pat);
        }
      });
    },
    line(p, q, c, tol = 3, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) if (free(x + j, y, a[2] + (b[2] - a[2]) * k / n + tol)) put(x + j, y, c);
        }
      });
    },
    star(p, r, c) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 2, 1, 0][u], c); }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hnx, hny); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const JADE = ramp("#28a880", 0.54);
  const JADE_VEIN = ramp("#156b50", 0.56);
  const JADE_HI = [hex("#84e4bc"), hex("#9cf0cc"), hex("#c6fbe4"), hex("#e6fff4"), hex("#ffffff")];
  const RED = ramp("#d8283b", 0.52);
  const BLUE = ramp("#2c4cb8", 0.55);
  const YEL = ramp("#efb616", 0.48);
  const GOLD = ramp("#edb028", 0.52);
  const RUBY = ramp("#e83848", 0.52);

  function diamond(cx, cy, cz, rx, ry, rz, mat) {
    S.ln(() => {
      S.yp(cy - ry, cy + ry, [[cx, cz + rz], [cx + rx, cz], [cx, cz - rz], [cx - rx, cz]], mat);
    });
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const swAll = Math.sin(ph) * 0.045;
    const sheenPos = (t / N) * 52 - 22;

    // 全体をわずかに揺らすノリゲの向き
    const ROOT = mul(FACE, Ry(swAll));
    S.rot(ROOT, [0, 0, 62]);

    // 1. 上部の赤い掛け輪（3Dリング）
    S.ln(() => {
      const loop = [];
      for (let i = 0; i <= 14; i++) {
        const a = i / 14 * Math.PI * 2;
        loop.push([Math.cos(a) * 4.4, Math.sin(a) * 0.9, 59.5 + Math.sin(a) * 4.6]);
      }
      S.chain(loop, 1.35, 1.35, RED);
    });

    // 2. 伝統の立体組紐結び（メドゥプ）
    diamond(0, 0, 52.5, 4.6, 2.5, 4.2, RED);
    diamond(-5.5, -0.3, 52.5, 2.7, 1.9, 2.4, RED);
    diamond(5.5, -0.3, 52.5, 2.7, 1.9, 2.4, RED);
    S.ball([0, 2.1, 52.5], 1.25, GOLD);

    // 金の留め金具
    S.ln(() => {
      S.cyl(0, 0, 46.2, 49.4, 2.1, 2.1, GOLD);
    });

    // 3. 彫刻された翡翠の蝶玉（左右対称の厚肉立体羽）
    const jadePat = (x, y, z) => {
      // 光沢スイープ（翡翠の艶）
      const g = (x + (z - 37) * 0.65) - sheenPos;
      if (Math.abs(g) < 2.2) return JADE_HI;
      // 彫刻の葉脈彫り
      const ax = Math.abs(x);
      if (Math.abs(z - (37 + ax * 0.16)) < 0.7 && ax > 4 && ax < 14) return JADE_VEIN;
      if (Math.abs(z - (33.5 - ax * 0.22)) < 0.7 && ax > 3 && ax < 11) return JADE_VEIN;
      return JADE;
    };

    for (const s of [-1, 1]) {
      // 上羽（大きく反った立体プレート）
      S.ln(() => {
        S.yp(-2.4, 2.6, [
          [s * 2.2, 37.5],
          [s * 6.8, 43.2],
          [s * 14.5, 44.4],
          [s * 18.8, 41.2],
          [s * 17.5, 36.2],
          [s * 12.2, 33.4],
          [s * 2.6, 33.2]
        ], JADE, jadePat);
      });
      // 下羽（少し奥・丸みを帯びた二段の立体羽）
      S.ln(() => {
        S.yp(-2.8, 1.8, [
          [s * 2.0, 33.4],
          [s * 9.5, 32.8],
          [s * 13.6, 29.0],
          [s * 11.4, 25.0],
          [s * 6.2, 24.4],
          [s * 2.2, 29.0]
        ], JADE, jadePat);
      });
      // 翡翠の彫り玉飾り
      S.ln(() => S.ell(s * 12.2, 2.5, 39.2, 2.0, 1.0, 1.8, JADE_HI));
      S.ln(() => S.ell(s * 8.2, 1.8, 28.8, 1.5, 0.9, 1.4, JADE_HI));
      // 金の触角
      S.ln(() => {
        S.chain([[s * 1.4, 0.4, 42.8], [s * 3.2, 0.8, 45.6], [s * 5.8, 1.0, 46.8]], 0.75, 0.95, GOLD);
      });
    }

    // 蝶の金胴体と紅玉
    S.ln(() => {
      S.cyl(0, 0.8, 28.8, 40.6, 2.0, 2.6, GOLD);
      S.ball([0, 0.9, 41.8], 2.7, GOLD);
      S.ell(0, 3.0, 35.6, 1.85, 1.2, 2.1, RUBY);
    });

    // 4. 三色の絹房（藍・紅・黄がそよ風に時間差でゆらゆら揺れる）
    const tassels = [
      { ox: -10.8, zKnot: 21.8, yOff: -0.6, mat: BLUE, phOff: -0.65, len: 14.5 },
      { ox: 0.0,   zKnot: 19.8, yOff: 1.4,  mat: RED,  phOff: 0.0,   len: 15.2 },
      { ox: 10.8,  zKnot: 21.8, yOff: -0.4, mat: YEL,  phOff: 0.65,  len: 14.5 }
    ];

    for (const ts of tassels) {
      const sw = Math.sin(ph + ts.phOff);
      const swY = Math.cos(ph + ts.phOff) * 0.4;
      const sx = ts.ox + sw * 2.1;
      const sy = ts.yOff + swY * 1.1;

      // 結び紐
      S.ln(() => {
        S.chain([[ts.ox * 0.25, 0, 28.2], [ts.ox * 0.68 + sw * 0.7, sy * 0.6, 25.4], [sx, sy, ts.zKnot + 2.2]], 0.95, 0.95, ts.mat);
      });

      // 房ごとの傾きを付けて揺らす
      const TM = mul(ROOT, Ry(sw * 0.14));
      S.rot(TM, [sx, sy, ts.zKnot]);
      diamond(sx, sy, ts.zKnot, 2.7, 2.0, 2.3, ts.mat);
      // 金の房留め
      S.ln(() => {
        S.cyl(sx, sy, ts.zKnot - 4.4, ts.zKnot - 1.9, 2.55, 2.3, GOLD);
      });
      // 円すい状に広がる立体絹房（縦筋の絹糸テクスチャ）
      const zBot = ts.zKnot - 4.2 - ts.len;
      const silkPat = (x, y, z) => {
        const ang = Math.atan2(y - sy, x - sx);
        const strand = Math.floor((ang + Math.PI) * 5.6) % 2;
        if (z < zBot + 1.2 && strand === 0) return null;
        if (strand === 0) return [ts.mat[0], ts.mat[0], ts.mat[1], ts.mat[2], ts.mat[3]];
        return ts.mat;
      };
      S.ln(() => {
        S.cyl(sx, sy, zBot, ts.zKnot - 4.2, 4.4, 2.2, ts.mat, silkPat);
      });
      // 親回転に戻す
      S.rot(ROOT, [0, 0, 62]);
    }

    S.end();
    // きらめき（翡翠と金の光）
    S.tw(t, 4, [-16, 4, 46], hex("#a8ffe0"));
    S.tw(t, 20, [15, 2, 30], hex("#a8ffe0"));
    S.tw(t, 36, [12, 3, 56], hex("#ffe36a"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_korean_norigae_pendant_iso;
},
function(){
const mat_raw_stained_glass_frit_iso = (() => {
  // 焼き付け用の五色の砕き硝子粒が入った小瓶　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、円柱と多面体のかけらの立体陰影で描く。
  const size = 80, N = 48, K = 0.92, OX = 40, OY = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [40, 18, 56], L = [255, 252, 240];
    return [mix(D, d), mix(D, d * 0.45), abgr(b), mix(L, 0.30), mix(L, 0.68)];
  }
  function mixRamp(baseHex, tintHex, amt, d = 0.46) {
    const a = rgb(baseHex), b = rgb(tintHex);
    const m = [a[0] + (b[0] - a[0]) * amt, a[1] + (b[1] - a[1]) * amt, a[2] + (b[2] - a[2]) * amt];
    const h = "#" + m.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
    return ramp(h, d);
  }
  const INK = hex("#263554"), WHITE = hex("#ffffff");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    line(p, q, c, tol = 4, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) {
            const ix = x + j;
            if (ix >= 2 && y >= 2 && ix < size - 2 && y < size - 2 && (!col[y * size + ix] || dep[y * size + ix] <= a[2] + (b[2] - a[2]) * k / n + tol)) put(ix, y, c);
          }
        }
      });
    },
    star(p, r, c) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.30, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  // 五色の色ガラス（紫→青→緑→黄→赤）と透明ガラス反射の事前合成
  const BASE = ["#8a2cd8", "#1e6ee8", "#1ab24c", "#f4c818", "#e22c44"];
  const FRIT = BASE.map(h => ramp(h, 0.50));
  const FRIT_DK = BASE.map(h => ramp(h, 0.72));
  const FRIT_GLINT = BASE.map(h => mixRamp(h, "#ffffff", 0.58, 0.30));
  const GLASS_SHEET = BASE.map(h => mixRamp(h, "#d8f0fc", 0.35, 0.38));
  const GLASS = ramp("#c6e6f8", 0.42);
  const GLASS_RIM = ramp("#dff4ff", 0.35);
  const GLASS_IN = ramp("#466a98", 0.55);

  function shard(cx, cy, cz, a, b, c, ry, rz, mat) {
    S.rot(mul(Rz(rz), Rx(ry)), [cx, cy, cz]);
    S.ln(() => S.box(cx, cy, cz, a, b, c, mat));
    S.end();
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = (t / N) * 3.8; // ガラス瓶を回る艶の向き

    // 1. 厚みのある透明ガラスの底板
    S.ln(() => S.cyl(0, 0, 0, 3.0, 17.6, 18.6, GLASS));

    // 2. 五色の砕き硝子粒が層になった円筒本体
    const fritPat = (x, y, z, nz) => {
      const ang = Math.atan2(y, x);
      const wave = Math.sin(ang * 3 + 0.8) * 1.15 + Math.cos(ang * 5 - 0.5) * 0.55;
      const zBand = z + wave;
      // 層番号（0=紫, 1=青, 2=緑, 3=黄, 4=赤）
      const k = Math.max(0, Math.min(4, Math.floor((zBand - 3.0) / 5.9)));
      // 砕き粒のモザイク細胞
      const cellA = Math.floor((ang + Math.PI) * 6.0 + k * 0.7);
      const cellZ = Math.floor(z * 0.72 + Math.sin(cellA * 1.9) * 0.9);
      const h = Math.abs(Math.sin(cellA * 12.98 + cellZ * 78.23 + k * 31.4)) * 43758.5 % 1;
      // 粒子が時間差で宝石のように瞬く
      const pulse = Math.sin(ph + h * Math.PI * 6);
      if (pulse > 0.89) return FRIT_GLINT[k];
      // 瓶を囲む光沢ハイライト帯（左手前＋右手前反射）
      const sheen = Math.abs(Math.sin((ang - sweep * 0.45) * 0.5));
      if (nz < 0.5 && ang > 1.85 && ang < 2.30) return GLASS_SHEET[k];
      if (nz < 0.5 && sheen > 0.96 && h > 0.35) return FRIT_GLINT[k];
      if (h < 0.28) return FRIT_DK[k];
      if (h > 0.76) return FRIT_GLINT[k];
      return FRIT[k];
    };
    const shoulderPat = (x, y, z) => {
      const ang = Math.atan2(y, x);
      if (ang > 1.45 && ang < 2.35 && z < 36.2) return GLASS;
      const cellA = Math.floor((ang + Math.PI) * 5.2);
      const cellZ = Math.floor(z * 0.8);
      const h = Math.abs(Math.sin(cellA * 17.3 + cellZ * 53.7)) * 9123.4 % 1;
      if (Math.sin(ph + h * Math.PI * 6) > 0.88) return FRIT_GLINT[4];
      if (h < 0.32) return FRIT_DK[4];
      return h > 0.70 ? FRIT_GLINT[4] : FRIT[4];
    };
    S.grp(() => {
      S.cyl(0, 0, 3.0, 32.5, 18.4, 18.2, FRIT[2], fritPat);
      // 肩のすぼまり（赤の砕き粒が透けるガラス肩）
      S.cyl(0, 0, 32.5, 37.5, 18.2, 13.8, FRIT[4], shoulderPat);
    });

    // 3. 瓶の首と広口の厚手ガラスリム（内側に赤粒が覗く）
    S.ln(() => {
      S.pot(0, 0, 37.5, 42.6, 13.2, 14.8, 2.7, 36.4, GLASS_RIM, (x, y, z, nz, inner) => {
        if (inner) {
          if (nz > 0.5) {
            const cell = Math.floor((x + 20) * 0.65) + Math.floor((y + 20) * 0.65) * 3;
            const h = Math.abs(Math.sin(cell * 19.1)) % 1;
            return h < 0.3 ? FRIT_DK[4] : h > 0.72 ? FRIT_GLINT[4] : FRIT[4];
          }
          return GLASS_IN;
        }
        return z > 40.6 ? GLASS_RIM : GLASS;
      });
    });

    // 瓶口の中から覗く赤い砕きガラス粒
    shard(-4.0, 2.6, 37.5, 2.4, 1.9, 1.4, 0.35, 0.5, FRIT[4]);
    shard(2.6, -2.0, 37.3, 2.3, 1.8, 1.3, -0.4, 1.1, FRIT_GLINT[4]);
    shard(3.6, 3.4, 37.2, 2.0, 1.6, 1.2, 0.25, 0.8, FRIT_DK[4]);
    shard(-1.2, -3.5, 37.3, 2.1, 1.7, 1.2, -0.3, 0.2, FRIT[4]);

    // 4. 瓶の周囲にこぼれ落ちた立体ガラスかけら（赤・青・黄・緑・紫）
    shard(-19.2, 12.2, 2.0, 3.1, 2.3, 2.0, 0.3, 0.6, FRIT[4]);
    shard(18.6, 10.6, 2.2, 3.2, 2.4, 2.1, -0.35, 1.2, FRIT[1]);
    shard(13.5, 17.5, 1.5, 2.2, 1.8, 1.4, 0.45, 0.3, FRIT[3]);
    shard(-10.5, 19.2, 1.6, 2.3, 1.8, 1.5, -0.25, 0.9, FRIT[2]);
    shard(-19.6, 2.4, 1.5, 2.2, 1.7, 1.4, 0.35, 1.0, FRIT[0]);

    // 透明瓶表面の縦ハイライト線（光を受ける左曲面）
    S.line([-10.2, 15.2, 5.5], [-10.2, 15.2, 30.8], WHITE, 8, 2);
    S.line([11.8, 14.0, 7.5], [11.8, 14.0, 29.5], hex("#e4f8ff"), 8, 1);
    S.line([-11.0, 10.6, 39.2], [-3.2, 14.4, 39.2], WHITE, 8, 1);

    // 宝石のような瞬き
    S.tw(t, 0, [-6, 18, 26], WHITE);
    S.tw(t, 8, [9, 16, 12], hex("#a8e8ff"));
    S.tw(t, 16, [-10, 15, 18], hex("#ffe86a"));
    S.tw(t, 24, [6, 17, 29], hex("#ffc0c8"));
    S.tw(t, 32, [-14, 14, 8], hex("#e4b8ff"));
    S.tw(t, 40, [19, 11, 6], hex("#88d8ff"));
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_raw_stained_glass_frit_iso;
},
function(){
const inst_african_caxixi_basket_iso = (() => {
  // 底にひょうたんを貼った籐編み打楽器カシシ　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)を飛ばし、一対の編み籠シェイカーとひょうたん底の立体陰影を描く。
  const size = 80, N = 48, K = 0.96, OX = 40, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [46, 20, 32], L = [255, 246, 220];
    return [mix(D, d), mix(D, d * 0.45), abgr(b), mix(L, 0.25), mix(L, 0.55)];
  }
  const INK = hex("#2e1810"), WHITE = hex("#fffefb");

  const Rz = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0, 0, 0, 1];
  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.85)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          const m = typeof mat === "function" ? mat(j / n, j) : mat;
          S.ball([0, 1, 2].map(q => a[q] + (b[q] - a[q]) * k), r0 + (r1 - r0) * j / n, m, pat);
        }
      });
    },
    line(p, q, c, tol = 30, w = 1) {
      const a = scr(p), b = scr(q);
      over.push(() => {
        const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          for (let j = 0; j < w; j++) {
            const ix = x + j;
            if (ix >= 2 && y >= 2 && ix < size - 2 && y < size - 2 && (!col[y * size + ix] || dep[y * size + ix] <= a[2] + (b[2] - a[2]) * k / n + tol)) put(ix, y, c);
          }
        }
      });
    },
    stamp(p, rows, pal, tol = 60) {
      const s = scr(p);
      over.push(() => rows.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          if (row[k] === ".") continue;
          const x = s[0] - (row.length >> 1) + k, y = s[1] - (rows.length >> 1) + j;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || dep[y * size + x] <= s[2] + tol)) put(x, y, hex(pal[row[k]]));
        }
      }));
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const CANE = ramp("#e0ac4c", 0.50);
  const CANE_DK = ramp("#b47828", 0.54);
  const GOURD = ramp("#7a3e1a", 0.58);
  const RED = ramp("#e03438", 0.52);
  const YEL = ramp("#f4c818", 0.45);
  const GRN = ramp("#249c3a", 0.54);
  const HOLE = ramp("#5c3410", 0.62);

  function drawCaxixi(cx, cy, zBase, tilt, yaw, S) {
    S.rot(mul(Rz(yaw), Ry(tilt)), [cx, cy, zBase + 14]);
    const weavePat = (x, y, z, nz) => {
      if (nz > 0.5) return HOLE;
      const ang = Math.atan2(y - cy, x - cx);
      const u = Math.floor((ang + Math.PI) * 5.6);
      const v = Math.floor((z - zBase) * 0.7);
      const cross = ((u + v) & 1) === 0;
      const dz = z - zBase;
      // 3帯の赤・黄・緑ジグザグ民族模様
      let band = null;
      if (dz > 5.0 && dz < 10.6) band = GRN;
      else if (dz > 12.6 && dz < 18.0) band = YEL;
      else if (dz > 20.0 && dz < 25.0) band = RED;
      if (band) {
        const zig = Math.abs(((u + Math.floor(dz)) % 4) - 2) === 0;
        if (zig && cross) return CANE;
        return cross ? band : [band[0], band[0], band[1], band[2], band[3]];
      }
      return cross ? CANE : CANE_DK;
    };

    // 底のひょうたん円盤
    S.ln(() => S.cyl(cx, cy, zBase, zBase + 3.4, 11.2, 11.0, GOURD));

    // 編み籠の本体（丸みのある釣鐘形を2段で滑らかに構成）
    S.grp(() => {
      S.cyl(cx, cy, zBase + 3.2, zBase + 16.0, 10.6, 8.8, CANE, weavePat);
      S.cyl(cx, cy, zBase + 15.8, zBase + 27.2, 8.8, 5.8, CANE, weavePat);
      // 上口の巻き籐リング（凹んだ編口が覗く）
      S.pot(cx, cy, zBase + 25.8, zBase + 28.0, 6.2, 6.5, 1.8, zBase + 24.4, CANE_DK, (x, y, z, nz, inner) => inner ? HOLE : CANE_DK);
    });

    // 上部アーチ持ち手（編み込みオープンループ）
    S.ln(() => {
      const arch = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + (i / 14) * Math.PI;
        arch.push([cx + Math.cos(a) * 5.8, cy, zBase + 26.8 - Math.sin(a) * 12.6]);
      }
      S.chain(arch, 1.25, 1.25, (k, j) => (j & 1) ? CANE : CANE_DK);
    });

    S.end();
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const a = Math.sin(ph * 4);
    const b = -a;

    // 左手前と右奥の2つが対になって交互にしゃかしゃかと揺れる
    drawCaxixi(-11.8, 4.5, 3.8 + a * 2.8, -0.09 + a * 0.16, -0.45, S);
    drawCaxixi(11.8, -4.5, 4.4 + b * 2.8, 0.09 + b * 0.16, -0.45, S);

    // 振り音のアクセント線（最大スイング時にパッと表示）
    if (Math.abs(a) > 0.55) {
      S.line([-21, 7, 24], [-23, 7, 29], hex("#ffb428"), 80, 2);
      S.line([-20, 7, 31], [-22, 7, 35], hex("#ffb428"), 80, 1);
    }
    if (Math.abs(b) > 0.55) {
      S.line([21, -7, 25], [23, -7, 30], hex("#ffb428"), 80, 2);
      S.line([20, -7, 32], [22, -7, 36], hex("#ffb428"), 80, 1);
    }

    // 踊る砂粒と小さなピンクの音符（48コマ全体で緩やかに上下）
    const ny = Math.round(Math.sin(ph) * 2.6);
    const nx = Math.round(Math.cos(ph) * 1.1);
    S.stamp([nx, 0, 41 + ny], [
      "...KKK..",
      "...KPPK.",
      "...KP.K.",
      ".KKKP...",
      "KPPPK...",
      "KPPPK...",
      ".KKK...."
    ], { K: "#541030", P: "#f04c84" }, 120);

    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 3) % 12) / 12;
      if (k < 0.75) {
        const s = (i & 1) ? 1 : -1;
        S.stamp([s * (2 + k * 4.5), 1, 10 + k * 14 + (i > 1 ? 4 : 0)], ["K", "Y"], { K: "#9a5c18", Y: "#ffe488" }, 120);
      }
    }
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_african_caxixi_basket_iso;
},
function(){
const daily_japanese_hinoki_bath_tray_iso = (() => {
  // 浴槽に渡して本や茶を置く木製のバストレー　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)を飛ばし、浴槽・白木スノコ・湯呑・本・石鹸の3D陰影を描く。
  const size = 80, N = 48, K = 1.01, OX = 40, OY = 51;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const abgr = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const hex = h => abgr(rgb(h));
  function ramp(h, d = 0.5) {
    const b = rgb(h), mix = (to, k) => abgr([0, 1, 2].map(i => b[i] + (to[i] - b[i]) * k));
    const D = [48, 22, 54], L = [255, 250, 232];
    return [mix(D, d), mix(D, d * 0.46), abgr(b), mix(L, 0.25), mix(L, 0.56)];
  }
  const flat = h => { const c = hex(h); return [c, c, c, c, c]; };
  const INK = hex("#2a2038"), WHITE = hex("#fffefb");

  const Ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const Rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(p) {
    const w = world(p[0], p[1], p[2]);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.h = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (l < 1e-6) return;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      pl.push(...to3(a, b, 0), a * p[0] + b * p[1]);
    });
    pl.push(...to3(0, 0, 1), u1, ...to3(0, 0, -1), -u0);
    const all = P.map(p => to3(p[0], p[1], u0)).concat(P.map(p => to3(p[0], p[1], u1)));
    const lo = [0, 1, 2].map(i => Math.min(...all.map(v => v[i]))), hi = [0, 1, 2].map(i => Math.max(...all.map(v => v[i])));
    add(0, { pl, c: lo.map((v, i) => (v + hi[i]) / 2), r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const rrect = (cx, cy, a, b, r) => {
    const p = [];
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= 3; i++) { const g = (q + i / 3) * Math.PI / 2; p.push([cx + sx * (a - r) + Math.cos(g) * r, cy + sy * (b - r) + Math.sin(g) * r]); }
    });
    return p;
  };
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const S = {
    rot(M, p = [0, 0, 0], v = [0, 0, 0]) {
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ln(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    pot(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat) {
      const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
      const tot = seg.reduce((a, b) => a + b, 0), n = Math.max(1, Math.ceil(tot / Math.max(0.8, Math.min(r0, r1) * 0.8)));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1];
          S.ball([0, 1, 2].map(m => a[m] + (b[m] - a[m]) * k), r0 + (r1 - r0) * j / n, mat);
        }
      });
    },
    steam(p, h, t, seed) {
      const s = scr(p);
      over.push(() => {
        const m = [];
        for (let k = 0; k < h; k++) {
          if ((k - Math.floor(t / 2) + seed * 5 + 240) % 12 >= 8) continue;
          const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed * 1.8) * 1.7), y = s[1] - k;
          if (y < 4 || x < 4 || x > size - 5) continue;
          m.push([x, y]);
          if (k < h - 5) m.push([x + 1, y]);
        }
        for (const [x, y] of m) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (x + i >= 2 && y + j >= 2 && x + i < size - 2 && y + j < size - 2 && !buf[(y + j) * size + x + i]) put(x + i, y + j, hex("#8f86ad"));
        }
        for (const [x, y] of m) put(x, y, hex("#f6f8ff"));
      });
    },
    bubble(p, r) {
      const [cx, cy] = scr(p);
      const R = Math.max(1, Math.round(r));
      over.push(() => {
        for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
          const d = i * i + j * j;
          if (d <= R * R) {
            const c = (i < 0 && j < 0) ? WHITE : d > (R - 1) * (R - 1) ? hex("#68a4d4") : hex("#d2f0fc");
            put(cx + i, cy + j, c);
          }
        }
      });
    },
    star(p, r, c) {
      const [x, y] = scr(p);
      if (r > 0) over.push(() => {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? c : WHITE;
          put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
        }
      });
    },
    tw(t, at, p, c) { const u = (t - at + N) % N; if (u < 8) S.star(p, [1, 2, 2, 3, 2, 1, 1, 0][u], c); }
  };

  const LX = -0.26, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D = B * B - A * (ux * ux + uy * uy - w0 * w0);
      if (D < 0 || A < 1e-9) return false;
      const sa = (-B - Math.sqrt(D)) / A, sb = (-B + Math.sqrt(D)) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Di = Bi * Bi - A * (ux * ux + uy * uy - v0 * v0);
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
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
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz, hin); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.h ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (const d of near) {
            const j = i + d;
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[i]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = INK;
      }
    }
    for (const f of over) f();
    return buf.slice();
  }

  const TUB = ramp("#d8e4f4", 0.44);
  const WATER = ramp("#3cb8d8", 0.40);
  const WATER_HI = flat("#bdf8fc");
  const HINOKI = ramp("#e8b464", 0.46);
  const HINOKI_GRAIN = ramp("#c68638", 0.48);
  const CUP = ramp("#4c84b4", 0.50);
  const GLAZE = ramp("#f4f0e4", 0.30);
  const TEA = ramp("#86bc3c", 0.42);
  const COVER = ramp("#a63c3a", 0.52);
  const PAGE = ramp("#f8f2e2", 0.28);
  const TEXT = flat("#a89a90");
  const SOAP = ramp("#f6f4ff", 0.30);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;

    // 1. 白磁の浴槽とお湯（水面は緩やかな波紋）
    const tubTopPat = (x, y, z, nz) => {
      if (nz < 0.5) return TUB;
      const inTub = Math.abs(x) < 12.2 && Math.abs(y) < 17.2;
      if (!inTub) return TUB;
      const rip = Math.sin(x * 0.45 + y * 0.28 - ph * 2);
      if (rip > 0.72) return WATER_HI;
      return WATER;
    };
    S.zp(0, 12.0, rrect(0, 0, 15.2, 20.2, 6.2), TUB, tubTopPat);

    // 2. 白木ひのきのスノコ板（浴槽を跨ぐ3枚の板＋受け桟）
    const woodPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // 小さな窪み（湯呑置き＆石鹸置き）
        const dCup = Math.hypot(x + 12.4, y);
        const dSoap = Math.hypot(x - 12.6, y);
        if (dCup < 6.4 && dCup > 5.0) return HINOKI_GRAIN;
        if (dSoap < 5.8 && dSoap > 4.6) return HINOKI_GRAIN;
      }
      const g = Math.sin(x * 0.22 + y * 0.9);
      return (g > 0.65) ? HINOKI_GRAIN : HINOKI;
    };
    // 受け桟2本（浴槽のふちに引っ掛かる部分）
    S.ln(() => {
      S.box(-15.8, 0, 11.4, 1.5, 8.2, 1.3, HINOKI_GRAIN);
      S.box(15.8, 0, 11.4, 1.5, 8.2, 1.3, HINOKI_GRAIN);
    });
    // 3本に分かれたひのきスノコ天板（溝の陰影が映える）
    S.grp(() => {
      for (const cy of [-6.0, 0.0, 6.0]) {
        S.box(0, cy, 13.7, 21.0, 2.55, 1.55, HINOKI, woodPat);
      }
    });

    // 3. 左側：藍色の陶器湯呑（白い釉薬帯＋緑茶＋取っ手）
    const cx = -12.2, cy = 0.0;
    S.ln(() => {
      S.chain([[cx - 4.6, cy + 2.8, 23.0], [cx - 7.9, cy + 4.9, 21.8], [cx - 7.7, cy + 4.7, 17.8], [cx - 4.6, cy + 2.8, 16.8]], 1.05, 1.05, CUP);
      S.pot(cx, cy, 15.2, 24.8, 5.1, 6.0, 1.15, 22.9, CUP, (x, y, z, nz, inner) => {
        if (inner) return nz > 0.5 ? (Math.hypot(x - cx + 1.8, y - cy - 1.2) < 1.3 ? flat("#c4e470") : TEA) : GLAZE;
        if (z > 23.6) return GLAZE;
        if (z > 19.2 && z < 20.8) return GLAZE;
        return CUP;
      });
    });

    // 4. 中央：開いた小さな文庫本（赤い表紙＋白いページと文字筋＋赤い栞紐）
    const bookPat = (x, y, z, nz) => {
      if (nz < 0.5) return PAGE;
      if (Math.abs(y) < 3.6 && Math.abs(x) < 4.4) {
        const line = Math.floor(y * 1.1 + 10) % 2 === 0;
        if (line && Math.abs(x) > 0.7 && Math.abs(x) < 3.8) return TEXT;
      }
      return PAGE;
    };
    S.ln(() => {
      S.box(0, 0, 15.6, 5.9, 4.9, 0.5, COVER);
      S.rot(Ry(-0.18), [0, 0, 16.0]);
      S.box(-2.5, 0, 16.3, 2.5, 4.2, 0.55, PAGE, bookPat);
      S.rot(Ry(0.18), [0, 0, 16.0]);
      S.box(2.5, 0, 16.3, 2.5, 4.2, 0.55, PAGE, bookPat);
      S.end();
    });
    S.ln(() => S.box(0.0, 4.6, 15.6, 0.55, 1.4, 0.35, COVER));

    // 5. 右側：丸い白石鹸（ふんわり丸みと光沢）
    S.ln(() => S.ell(12.6, 0.0, 17.5, 4.6, 3.8, 2.4, SOAP, (x, y, z) => (x < 11.4 && y < 0.2 && z > 19.0) ? flat("#ffffff") : SOAP));

    // 6. 湯気（カップからふわりと昇る）と石鹸の泡
    S.steam([cx - 1.5, cy + 1.0, 26.5], 16, t, 0);
    S.steam([cx + 2.2, cy - 1.5, 26.5], 13, t, 2);

    const bubs = [[15.5, 2.2, 21.0, 0], [18.0, -1.5, 19.5, 16], [9.8, 3.2, 20.5, 32]];
    for (const [bx, by, bz, off] of bubs) {
      const k = ((t + off) % 48) / 48;
      S.bubble([bx + Math.sin(k * Math.PI * 2) * 1.2, by, bz + k * 9.5], 1.3 + Math.sin(k * Math.PI) * 1.1);
    }

    S.tw(t, 8, [6, 14, 15], hex("#88e4ff"));
    S.tw(t, 28, [12, 0, 23], WHITE);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_japanese_hinoki_bath_tray_iso;
}
]);
