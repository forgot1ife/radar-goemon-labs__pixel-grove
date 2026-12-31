window.pixelBatch("8781-iso",[
function(){
const food_korean_gimbap_rolls_iso = (() => {
  // 彩り具材が渦巻くごま油香る韓国海苔巻き　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.972, OX = 40, OY = 40;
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

  const plate = ramp("#e9eef6", 0.3), lip = ramp("#6f8fc4", 0.4), nori = ramp("#24483a", 0.55), rice = ramp("#fbf6e8", 0.22), grain = flat("#e4dccb"), takuan = ramp("#ffcf2e", 0.35), carrot = ramp("#f5821f", 0.4), spinach = ramp("#3f9a45", 0.45), ham = ramp("#f48a94", 0.35), egg = ramp("#ffe58a", 0.3), sheen = flat("#8fc7a2"), sesame = flat("#fff4c8");
  function build(t, S) {
    S.zp(-2.5, 0, oval2(0, 0, 25, 25, 32), plate, (x, y, z, nz) => { const d = Math.hypot(x, y); return nz > 0.5 && d > 21 && d < 23 ? lip : plate; });
    const sweep = (t / 48) * 90 - 45;
    // 切り口に具が渦を巻く5切れ
    const roll = (cx, cy, z, turn, tilt) => {
      const r = 8;
      S.rot(mul(Rz(Math.PI / 4), Rx(-tilt)), [cx, cy, z], [0, 0, 0]);
      S.grp(() => {
        S.zp(z, z + 6.5, oval2(cx, cy, r, r, 24), nori, (x, y, zz, nz) => {
          const u = x - cx, v = y - cy, d = Math.hypot(u, v);
          const lit = Math.abs((x - y) - sweep) < 2.4;
          if (nz < 0.5) return lit ? sheen : nori;
          if (d > r - 1.4) return lit ? sheen : nori;
          const c = Math.cos(turn), s = Math.sin(turn), a = u * c - v * s, b = u * s + v * c;
          if (Math.abs(a + 2.2) < 1.8 && Math.abs(b + 1.2) < 1.8) return takuan;
          if (Math.abs(a - 1.6) < 1.6 && Math.abs(b + 2.6) < 1.6) return carrot;
          if (Math.hypot(a - 2.6, b - 1.4) < 2.1) return spinach;
          if (Math.abs(a + 0.2) < 1.8 && Math.abs(b - 2.8) < 1.5) return ham;
          if (Math.hypot(a, b) < 1.5) return egg;
          return ((Math.floor(u * 1.3) * 5 + Math.floor(v * 1.3) * 3) % 7 === 0) ? grain : rice;
        });
      });
      for (const [u, v] of [[-6.6, 1.5], [1, -6.8], [5.6, 4]]) S.line([cx + u, cy + v, z + 6.8], [cx + u + 0.8, cy + v, z + 6.8], sesame[2], 3);
      S.end();
    };
    S.ln(() => {
      roll(-11, 0, 0, 0.3, 0);
      roll(0, -11, 0, 2.1, 0);
      roll(-5.5, 16, 0, 5.2, 0);
      roll(5.5, 5, 0, 4.0, 0);
      roll(16, -5.5, 0, 1.2, 0);
    });
    S.tw(t, 4, [-11, 0, 8]); S.tw(t, 20, [7, 3, 8]); S.tw(t, 34, [16, -6, 8]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_korean_gimbap_rolls_iso;
},
function(){
const med_pharmacy_balance_iso = (() => {
  // 薬粉を正確に量るガラス箱の調剤秤　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.959, OX = 40, OY = 61;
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

  const wood = ramp("#96572c"), dwood = ramp("#6b3a20"), brass = ramp("#e6b23e"), silver = ramp("#c6d2e2", 0.42), powder = ramp("#fdfbf2", 0.2), felt = ramp("#2f6b5c"), red = flat("#e0433a"), glassL = hex("#a9d8ee"), glassW = hex("#f0fbff"), string = hex("#8c6a2e"), ink = hex("#3a2440");
  function build(t, S) {
    const sw = t < 34 ? Math.sin(t / 34 * Math.PI * 4) * Math.pow(1 - t / 34, 0.7) : 0;
    S.box(0, 0, 3.5, 21, 10, 3.5, wood, (x, y, z, nz) => {
      if (nz > 0.5) return Math.abs(x) < 19 && Math.abs(y) < 8 ? felt : wood;
      if (y > 9.9 && Math.abs(x) < 12 && z > 1.4 && z < 5.6) return (Math.abs(x) > 11 || z < 2.2 || z > 4.8) ? dwood : (Math.hypot(x, z - 3.5) < 1.6 ? brass : wood);
      return wood;
    });
    // 奥の枠とガラス
    const H = 39;
    S.box(-19.6, -8.6, 7 + H / 2 - 3, 1.1, 1.1, H / 2 - 3, dwood);
    S.ln(() => {
      S.cyl(0, 0, 7, 10, 4.6, 3.6, brass);
      S.cyl(0, 0, 9, 31, 1.4, 1.2, brass);
      S.ball([0, 0, 31], 2.2, brass);
      const tilt = sw * 0.16, L = 13, c = Math.cos(tilt), s = Math.sin(tilt);
      const end = k => [k * L * c, 0, 29 + k * L * s];
      S.chain([end(-1), [0, 0, 29], end(1)], 1.1, 1.1, brass);
      S.line([0, 1.8, 29], [-sw * 2.4, 1.8, 17], red[2], 20, 1);
      S.path([[-3, 1.8, 17], [0, 1.8, 16], [3, 1.8, 17]], ink, 20);
      for (const k of [-1, 1]) {
        const e = end(k), pz = e[2] - 13;
        S.ball(e, 1.6, brass);
        for (const [dx, dy] of [[-5.6, 2.5], [5.6, -2.5], [2.5, 5.2]]) S.line(e, [e[0] + dx, dy, pz + 0.5], string, 6);
        S.pot(e[0], 0, pz - 2.4, pz + 0.6, 4.6, 6.8, 1, pz - 0.8, silver);
        S.ell(e[0], 0, pz - 0.6, k < 0 ? 3.4 : 2.2, k < 0 ? 3.4 : 2.2, k < 0 ? 2.4 : 2, k < 0 ? powder : brass);
      }
    });
    for (const [x, y] of [[19.6, -8.6], [-19.6, 8.6], [19.6, 8.6]]) S.ln(() => S.box(x, y, 7 + H / 2 - 3, 1.1, 1.1, H / 2 - 3, wood));
    const top = 7 + H - 6 + 1;
    S.ln(() => {
      for (const s of [-1, 1]) { S.box(0, s * 8.6, top, 20.7, 1.1, 1.2, wood); S.box(s * 19.6, 0, top, 1.1, 9.7, 1.2, wood); }
      S.box(0, 0, top + 2, 4, 3, 1, brass);
    });
    for (const [a, b] of [[-15, -10], [-11, -8]]) S.line([a, 9, 24], [b + 3, 9, 33], glassW, 60);
    S.line([20.5, -5, 17], [20.5, 3, 30], glassL, 60);
    S.line([-18.5, 9, 9], [18.5, 9, 9], glassL, 60);
    S.tw(t, 34, [-13, 0, 17]); S.tw(t, 40, [13, 0, 18]); S.tw(t, 10, [-17, 9, 34]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_pharmacy_balance_iso;
},
function(){
const body_hand_shadow_rabbit_iso = (() => {
  // 両手で耳を立てる手影絵のうさぎ　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.798, OX = 37, OY = 62;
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

  const skin = ramp("#f8c49a", 0.38), skin2 = ramp("#e8a67c", 0.4), nail = flat("#ffdcd0"), sleeve = ramp("#3f6fc4"), cuff = ramp("#f4f1ea", 0.25), sleeve2 = ramp("#d85a4a"), shadow = flat("#453763"), shadow2 = flat("#5a4a7d");
  function build(t, S) {
    const a = t / 24 * Math.PI * 2, l = Math.sin(a) * 0.13, r = Math.sin(a + Math.PI) * 0.13;
    const R = (ang, z) => [Math.sin(ang), Math.cos(ang), z];
    // 壁に映る黒いうさぎの影（右奥）
    S.rot(FACE, [0, 0, 0], [0, 0, 0]);
    const sx = 15, sy = -20;
    S.grp(() => {
      S.ell(sx, sy, 24, 13, 0.8, 11.5, shadow);
      S.ell(sx - 8, sy, 20, 7, 0.8, 6, shadow);
      for (const [k, g] of [[-1, l], [1, r]]) {
        const base = [sx + k * 5, sy, 31];
        S.chain([base, [base[0] + (k * 4 + g * 22), sy, 42], [base[0] + (k * 6 + g * 40), sy, 52]], 3.6, 2.6, shadow);
      }
      S.ell(sx + 3, sy, 10, 10, 0.8, 6, shadow);
    });
    S.stamp([sx + 4, sy + 1, 27], [".WW.", "WWWW", ".WW."], { W: "#efe6ff" }, 10);
    S.path([[sx - 12, sy + 1, 20], [sx - 19, sy + 1, 22]], shadow2[2], 30);
    S.path([[sx - 12, sy + 1, 18], [sx - 19, sy + 1, 17]], shadow2[2], 30);
    // 手前の両手
    S.ln(() => {
      S.chain([[-22, 0, -4], [-14, 2, 6]], 5.4, 4.8, sleeve);
      S.chain([[-14.4, 2, 5.4], [-12.6, 2.4, 7.6]], 5.6, 5.6, cuff);
      S.chain([[-12.6, 2.4, 7.6], [-6, 3, 14]], 4.2, 4.8, skin);
      S.ell(-3, 3, 17, 8, 5, 7, skin);
    });
    S.ln(() => {
      // ぴんと立つ2本指の耳
      for (const [k, g] of [[-1, l], [1, r]]) {
        const base = [-3 + k * 3.6, 3, 21], mid = [base[0] + k * 2.2 + g * 14, 3, 30], tip = [base[0] + k * 3.4 + g * 30, 3, 39];
        S.chain([base, mid, tip], 3.1, 2.3, k < 0 ? skin : skin);
        S.stamp([tip[0], 5.6, tip[2] - 0.4], ["NN", "NN"], { N: "#ffdcd0" }, 8);
        S.line([mid[0] - 2, 6, mid[2] - 1], [mid[0] + 1.6, 6, mid[2] - 1.6], skin2[1], 4);
      }
    });
    S.ln(() => S.chain([[2, 6, 19], [8, 8, 20], [11, 8, 18]], 3.4, 2.6, skin));
    S.ln(() => S.chain([[1, 8, 14], [7, 10, 15], [10, 9, 13]], 3, 2.4, skin2));
    S.ln(() => {
      S.chain([[22, 6, -3], [15, 8, 4]], 5.4, 4.8, sleeve2);
      S.chain([[15.4, 8, 3.6], [13.4, 8.4, 5.4]], 5.6, 5.6, cuff);
      S.chain([[13, 8, 6], [5, 9, 9], [-2, 9, 11]], 4.2, 3.6, skin);
    });
    S.ln(() => S.chain([[-6, 7, 13], [-1, 11, 17], [3, 11, 19]], 2.9, 2.2, skin));
    S.end();
    S.tw(t, 8, [14, -26, 34]); S.tw(t, 28, [-18, 14, 24]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_hand_shadow_rabbit_iso;
},
function(){
const play_soma_cube_puzzle_iso = (() => {
  // 七つの立体木片が組まれるソーマ立方体　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.014, OX = 41, OY = 57;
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

  const red = ramp("#e2483c"), blue = ramp("#2f86e0"), yellow = ramp("#ffc933", 0.45), green = ramp("#3fae5a");
  function build(t, S) {
    const e = v => v * v * (3 - 2 * v);
    const up = t < 6 ? 0 : t < 18 ? e((t - 6) / 12) : t < 28 ? 1 : t < 40 ? e(1 - (t - 28) / 12) : 0;
    const lift = up * 14 + (t >= 18 && t < 28 ? Math.sin((t - 18) / 10 * Math.PI * 2) * 0.8 : 0);
    // 段は下から。行は奥→手前、列は左奥→右手前
    const layers = [["EEB", "EGD", "FFF"], ["EAB", "CDD", "CGX"], ["AAB", "CAX", "CXX"]];
    const mats = { A: red, B: yellow, C: green, D: red, E: blue, F: yellow, G: green, X: blue };
    const U = 11;
    for (const name of Object.keys(mats)) {
      const dz = name === "X" ? lift : 0;
      S.grp(() => {
        layers.forEach((rows, z) => rows.forEach((row, y) => [...row].forEach((ch, x) => {
          if (ch !== name) return;
          const cx = (x - 1) * U, cy = (y - 1) * U, cz = z * U + U / 2 + dz, m = mats[name];
          S.box(cx, cy, cz, U / 2, U / 2, U / 2, m, (px, py, pz, nz) => {
            const g = nz > 0.5 ? px + Math.sin(py * 0.4) * 1.5 : pz + Math.sin((px + py) * 0.3) * 1.6;
            return ((Math.floor(g / 2.6) % 3) + 3) % 3 === 0 && ((Math.floor((px + py) / 3) & 1) === 0) ? [m[0], m[0], m[1], m[2], m[3]] : m;
          });
        })));
      });
    }
    if (up > 0.95) { S.tw(t, 19, [17, 6, 40]); S.tw(t, 23, [-3, 16, 44]); }
    S.tw(t, 40, [-16, 16, 33]); S.tw(t, 43, [16, 16, 24]);
    if (t >= 6 && t < 18) for (const [x, y] of [[13, 17], [17, 8]]) S.line([x, y, 22 + lift - 8], [x, y, 22 + lift - 2], hex("#7fbcff"), 40);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_soma_cube_puzzle_iso;
},
function(){
const appl_electric_pet_dryer_box_iso = (() => {
  // ペットを温風で乾かす丸窓の乾燥ハウス　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.014, OX = 41, OY = 60;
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

  const body = ramp("#f1f3f8", 0.3), trim = ramp("#9fb0cc", 0.4), mint = ramp("#63c9c0"), dark = flat("#4a3a52"), warm = flat("#8a5a5c"), warm2 = flat("#b97a62"), dog = ramp("#e7a452", 0.35), muzzle = ramp("#fff0d8", 0.25), ear = ramp("#a4602c"), orange = flat("#ffb057");
  function build(t, S) {
    const F = 13, cz = 25, R = 13.5;
    for (const [x, y] of [[-15, -9], [15, -9], [-15, 9], [15, 9]]) S.cyl(x, y, 0, 3, 2.6, 2.6, trim);
    S.zp(2, 39, rrect(0, 0, 19, F, 6), body, (x, y, z, nz) => {
      if (z < 11 && z > 9.6) return mint;
      const d = Math.hypot(x, z - cz);
      if (y > F - 1.5) {
        if (d < R) {
          if (d > R - 1.6) return trim;
          return z - cz < -5 ? warm2 : d < 8 ? warm : dark;
        }
        if (d < R + 1.8) return mint;
        if (Math.abs(x) < 10 && z > 4 && z < 8.6) return (Math.floor(z) % 2 === 0) ? dark : trim;
      }
      return body;
    });
    S.zp(39, 41.6, rrect(0, 0, 16, 10.5, 5), body);
    S.zp(41.6, 43, rrect(0, 0, 8, 5, 3), mint);
    // 丸窓の中の子犬
    const bob = Math.sin(t / 24 * Math.PI * 2) * 0.7;
    const fy = F + 0.6;
    S.ln(() => {
      S.ell(0, fy, 17, 6.6, 1.2, 4.4, dog);
      S.ell(0, fy + 0.8, 23 + bob, 7.4, 1.4, 6.4, dog);
      for (const s of [-1, 1]) S.ell(s * 7, fy + 1.6, 25 + bob, 2.6, 1.2, 4.8, ear);
      S.ell(0, fy + 2, 20.6 + bob, 4, 1, 3, muzzle);
      for (const s of [-1, 1]) S.ell(s * 3.6, fy + 1, 13.8, 2.4, 1.2, 1.8, muzzle);
    });
    const blink = t >= 36 && t < 39;
    for (const s of [-1, 1]) S.stamp([s * 3.2, fy + 3, 24.6 + bob], blink ? ["KK"] : ["KW", "KK"], { K: "#251728", W: "#ffffff" }, 8);
    S.stamp([0, fy + 3.4, 21.6 + bob], ["KKK", ".K.", "PPP", ".P."], { K: "#251728", P: "#ff7f95" }, 8);
    // 温風の渦
    for (let k = 0; k < 3; k++) {
      const a0 = t / 24 * Math.PI * 2 + k * Math.PI * 2 / 3, pts = [];
      for (let i = 0; i <= 8; i++) { const a = a0 + i * 0.13, r = 8.6 + i * 0.22; pts.push([Math.cos(a) * r, F + 0.5, cz + Math.sin(a) * r]); }
      S.path(pts, orange[2], 2.5, 2);
      S.line(pts[7], pts[8], hex("#ffe2b0"), 2.5);
    }
    S.line([-9.6, F + 0.5, 30], [-5, F + 0.5, 35], hex("#dff4ff"), 3);
    S.line([-10.6, F + 0.5, 26], [-10, F + 0.5, 27.4], hex("#dff4ff"), 3);
    S.stamp([14.5, F + 0.6, 8], [".CC.", "CWCC", "CCCC", ".CC."], { C: "#ff9a5a", W: "#fff0d8" });
    S.stamp([-14, F + 0.6, 6], ["GG", "GG"], { G: t % 24 < 12 ? "#6cf09a" : "#2f9a68" });
    for (let k = 0; k < 2; k++) {
      const v = ((t + k * 12) % 24) / 24;
      S.path([[-4 + k * 8, F + 3 + v * 5, 6 - v * 3], [-5 + k * 10, F + 5.6 + v * 5, 5 - v * 3]], hex("#ffbf6e"), 40);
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
return appl_electric_pet_dryer_box_iso;
},
function(){
const stat_japanese_origami_case_iso = (() => {
  // 折り紙を綺麗にしまう透明な仕切りケース　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.875, OX = 36, OY = 58;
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

  const base = ramp("#bfe0f0", 0.3), edge = hex("#6fa8cc"), hi = hex("#f4fdff"), mid = hex("#a6d6ec");
  const papers = ["#e8434a", "#f78a2c", "#ffd23a", "#4cbc5c", "#35b6d6", "#3f6fd8", "#9a55c8"].map(h => ramp(h, 0.4));
  const back = ramp("#fffaf0", 0.25);
  function build(t, S) {
    const A = 17, B = 13;
    S.box(0, 0, -1.5, A + 1, B + 1, 1.5, base);
    // 開いた透明なふた（奥へ倒れかけ）
    const lid = [[-A, -B, 12], [A, -B, 12], [A, -B - 9, 40], [-A, -B - 9, 40]];
    S.path(lid.concat([lid[0]]), edge, 2, 2);
    S.line([-A + 4, -B - 7, 34], [-A + 11, -B - 3, 21], mid, 2);
    S.line([-A + 8, -B - 7.4, 35], [-A + 11, -B - 6, 30], hi, 2);
    for (const p of [[-A, -B], [A, -B]]) S.line([p[0], p[1], 0], [p[0], p[1], 12], edge, 2);
    S.line([-A, -B, 12], [A, -B, 12], mid, 2);
    S.line([-A, -B, 12], [-A, B, 12], mid, 2);
    // 段々に並ぶ七色の折り紙
    for (let k = 6; k >= 0; k--) {
      const y = 10 - (6 - k) * 0, i = 6 - k;
      const yy = -10 + k * 3.4, h = 33 - k * 3.7, m = papers[6 - k];
      const fl = Math.sin(t / 24 * Math.PI * 2 - k * 0.8);
      const w = 14.5, c = 5.5;
      S.ln(() => {
        S.yp(yy - 0.9, yy + 0.9, [[-w, 0], [w, 0], [w, h - c], [w - c, h], [-w, h]], m, (x, yv, z, nz) => (x + z > w + h - c - 1.6 ? back : (z > h - 1.2 ? [m[1], m[2], m[3], m[4], m[4]] : m)));
        // めくれる角
        const f = 0.5 + 0.5 * fl;
        S.yp(yy + 0.8, yy + 1.8 + f * 1.6, [[w - c, h], [w, h - c], [w - c + 0.5 + f * 4.5, h - c + 0.5 + f * 4.5]], back);
      });
    }
    S.ln(() => {
      for (const p of [[A, B], [-A, B], [A, -B]]) S.line([p[0], p[1], 0], [p[0], p[1], 12], edge, 6);
      S.path([[-A, B, 12], [A, B, 12], [A, -B, 12]], hi, 6);
      S.path([[-A, B, 0], [A, B, 0], [A, -B, 0]], edge, 6);
    });
    S.line([-13, B, 3], [-8, B, 10], hi, 30);
    S.line([-9, B, 3], [-7, B, 6], hi, 30);
    S.line([A, 4, 4], [A, -1, 10], hi, 30);
    S.tw(t, 6, [-A, B, 13]); S.tw(t, 24, [A, -B - 9, 40]); S.tw(t, 36, [A, B, 12]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_japanese_origami_case_iso;
},
function(){
const furn_tansu_chest_iron_iso = (() => {
  // 黒い飾り金具が重厚な階段なしの仙台箪笥　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 1.061, OX = 41, OY = 59;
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

  const urushi = ramp("#9c3326", 0.55), deep = ramp("#5c1c20", 0.55), iron = ramp("#3a3442", 0.55), ironHi = flat("#8b86a0"), gold = flat("#ffd98a"), grain = flat("#7c2622"), ringM = ramp("#77708f", 0.6);
  function build(t, S) {
    const X = 22, Y = 10, Z0 = 4, Z1 = 33;
    for (const x of [-18, 18]) for (const y of [-6, 6]) S.box(x, y, 2, 3.4, 3.4, 2, iron);
    const plate = (u, z, pu, pz, sx, sz) => {
      // 隅の透かし金具
      const a = (u - pu) * sx, b = (z - pz) * sz;
      if (a < -0.5 || b < -0.5 || a + b > 9.5) return null;
      if (Math.hypot(a - 2.6, b - 2.6) < 1.1 || (Math.abs(a - 5.8) < 0.8 && Math.abs(b - 1.6) < 0.8) || (Math.abs(b - 5.8) < 0.8 && Math.abs(a - 1.6) < 0.8)) return "hole";
      return "iron";
    };
    S.box(0, 0, (Z0 + Z1) / 2, X, Y, (Z1 - Z0) / 2, urushi, (x, y, z, nz) => {
      if (nz > 0.5) {
        if (Math.abs(x) > X - 3.4 && Math.abs(y) > Y - 3.4) return iron;
        return ((Math.floor(y * 0.9 + Math.sin(x * 0.2) * 1.4) % 4) === 0) ? grain : urushi;
      }
      const front = y > Y - 0.5, u = front ? x : y, W = front ? X : Y;
      for (const [pu, sx] of [[-W, 1], [W, -1]]) for (const [pz, sz] of [[Z0, 1], [Z1, -1]]) {
        const r = plate(u, z, pu, pz, sx, sz);
        if (r) return r === "hole" ? urushi : iron;
      }
      if (!front) return (Math.abs(y) < 2.6 && z > 22 && z < 25) ? iron : urushi;
      if (Math.abs(z - 22.5) < 0.7) return deep;
      if (z > 22.5 && Math.abs(x) < 0.7) return deep;
      const r = Math.hypot(x, z - 14);
      if (r < 8.4) return r > 7.2 ? iron : (r > 5.4 ? gold : iron);
      for (const s of [-1, 1]) {
        if (Math.hypot(x - s * 11, z - 28) < 2.8) return iron;
        if (Math.abs(x - s * 15.5) < 1.3 && z < 22) return iron;
      }
      const g = Math.floor(z + Math.sin(x * 0.22) * 1.6);
      return (g % 5 === 0) ? grain : urushi;
    });
    // 揺れる引き手の輪
    const sw = Math.sin(t / 24 * Math.PI * 2) * 0.75;
    S.ln(() => {
      const ring = [];
      for (let i = 0; i <= 16; i++) {
        const a = i / 16 * Math.PI * 2, rr = Math.cos(a) * 4.6 - 4.6;
        ring.push([Math.sin(a) * 4.8, Y + 1.2 - rr * Math.sin(sw) * 0.7, 14 + rr * Math.cos(sw)]);
      }
      S.chain(ring, 1.3, 1.3, ringM);
      S.ball([0, Y + 1, 14], 2.2, ringM);
    });
    S.stamp([-1, Y + 3, 15], ["G", "."], { G: "#ffe6a8" }, 10);
    for (const s of [-1, 1]) {
      S.ln(() => S.chain([[s * 11 - 2.2, Y + 0.8, 28], [s * 11 + 2.2, Y + 0.8, 28]], 0.9, 0.9, iron));
      S.stamp([s * 11, Y + 1.4, 28.6], ["H."], { H: "#b7b2cc" }, 8);
    }
    S.path([[-X + 1, Y, Z1], [X, Y, Z1], [X, -Y + 1, Z1]], hex("#e07a58"), 1);
    const g = (t / 48) * 70 - 30;
    if (g > -18 && g < 14) S.line([g, Y + 0.3, 19], [g + 6, Y + 0.3, 31], hex("#f0a080"), 0.5);
    S.tw(t, 6, [-X + 3, Y, Z1 - 2]); S.tw(t, 20, [3, Y + 2, 18]); S.tw(t, 34, [X, 2, Z1]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return furn_tansu_chest_iron_iso;
},
function(){
const dev_pipe_inspection_camera_iso = (() => {
  // 長い黄色コイル線の先に光る管内カメラ機　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.959, OX = 36, OY = 55;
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

  const red = ramp("#dd3b34"), yellow = ramp("#ffcf24", 0.4), steel = ramp("#b4bfd2"), dark = ramp("#3a3550"), case_ = ramp("#4a5570"), screen = flat("#123a3a"), wave = hex("#6dff9a"), grid = flat("#1f5a50"), led = flat("#ffffff"), glow = hex("#fff3a0");
  function build(t, S) {
    // 赤い丸型リール（左奥）
    const cx = -14, cz = 21, yy = -4;
    S.chain([[cx - 9, yy - 6, 0], [cx, yy - 6, cz]], 1.6, 1.6, steel);
    S.chain([[cx + 9, yy - 6, 0], [cx, yy - 6, cz]], 1.6, 1.6, steel);
    S.box(cx, yy - 2, 1.2, 13, 6, 1.2, dark);
    S.yp(yy - 6, yy - 4, oval2(cx, cz, 16, 16, 24), red);
    S.yp(yy - 4, yy + 2, oval2(cx, cz, 12.5, 12.5, 24), yellow, (x, y, z) => {
      const d = Math.hypot(x - cx, z - cz);
      return (Math.floor(d * 0.75) & 1) ? [yellow[0], yellow[0], yellow[1], yellow[2], yellow[3]] : yellow;
    });
    S.ln(() => {
      S.yp(yy + 2, yy + 4, oval2(cx, cz, 16, 16, 24), red, (x, y, z) => {
        const d = Math.hypot(x - cx, z - cz), a = Math.atan2(z - cz, x - cx);
        if (d > 6 && d < 12.6 && Math.cos(a * 3) > 0.15) return null;
        return red;
      });
      S.yp(yy + 4, yy + 6, oval2(cx, cz, 4.6, 4.6, 16), steel);
      S.ball([cx + Math.cos(t / 48 * Math.PI * 2) * 3, yy + 7, cz + Math.sin(t / 48 * Math.PI * 2) * 3], 1.8, dark);
    });
    // 右奥の小さなモニター
    S.ln(() => {
      S.box(12, -12, 6, 2, 2, 6, dark);
      S.box(12, -12, 0.8, 7, 5, 0.8, dark);
      S.box(12, -12, 22, 13, 3, 10, case_, (x, y, z) => {
        if (y < -9.3 || Math.abs(x - 12) > 10.6 || Math.abs(z - 22) > 7.8) return case_;
        return ((Math.floor(x) % 5 === 0) || (Math.floor(z) % 5 === 0)) ? grid : screen;
      });
    });
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const x = 2.5 + i * 1.05, ph = (i + t / 2) % 12;
      pts.push([x, -8.6, 21 + (ph < 1 ? 5 : ph < 2 ? -4 : Math.sin((i * 0.9) + t / 48 * Math.PI * 8) * 1.4)]);
    }
    S.path(pts, wave, 3);
    S.stamp([4, -8.6, 28], ["R"], { R: t % 16 < 8 ? "#ff5a5a" : "#5a2030" });
    // 黄色いケーブルとカメラ先端
    S.ln(() => S.chain([[cx + 6, yy + 1, cz - 11], [-6, 3, 1.5], [-7, 13, 1.5], [-2, 19, 1.5], [3, 16, 2], [5, 11, 4]], 1.5, 1.5, yellow));
    S.ln(() => {
      S.chain([[5, 11, 4.4], [7, 12.5, 6]], 2.4, 2.8, dark);
      S.chain([[7, 12.5, 6], [12, 16.5, 8]], 3.8, 3.8, steel);
      S.chain([[12, 16.5, 8], [13.4, 17.6, 8.6]], 4.8, 4.8, dark);
    });
    const on = t % 24 < 16;
    S.ln(() => S.ball([15.4, 19.2, 9.6], 3, on ? led : flat("#8fa0c8")));
    if (on) {
      const n = 1 + ((t >> 2) & 1);
      for (const d of [[1, -0.4, 0.3], [0.3, 1, 0.3], [0.8, 0.5, -0.7]]) {
        S.line([15.4 + d[0] * 5, 19.2 + d[1] * 5, 9.6 + d[2] * 5], [15.4 + d[0] * (7.4 + n), 19.2 + d[1] * (7.4 + n), 9.6 + d[2] * (7.4 + n)], glow, 60, 2);
      }
    }
    S.tw(t, 2, [16, 20, 11]); S.tw(t, 28, [cx - 8, yy + 4, cz + 10]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_pipe_inspection_camera_iso;
},
function(){
const street_ski_lift_ticket_gate_iso = (() => {
  // スキー場入口で棒が回る黄色いリフト改札機　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.922, OX = 40, OY = 59;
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

  const snow = ramp("#eef4fc", 0.25), drift = ramp("#b9d2ee", 0.3), red = ramp("#e2483c"), yellow = ramp("#ffc81e", 0.42), black = ramp("#3c3650"), metal = ramp("#bcc8da", 0.45), blue = ramp("#2f8ae0"), cyan = flat("#8fe8ff"), white = flat("#ffffff"), pine = ramp("#2f7a58");
  function build(t, S) {
    S.zp(-3, 0, oval2(-1, 2, 20, 18, 22), snow, (x, y, z, nz) => nz > 0.5 ? (((Math.floor(x * 0.8) * 7 + Math.floor(y * 0.8) * 11) % 19 === 0) ? drift : snow) : drift);
    for (const [x, y, r] of [[-15, -7, 5], [-10, -11, 4], [11, 12, 3.4], [-12, 12, 3]]) S.ell(x, y, 0, r, r, r * 0.6, snow);
    // 黄色い改札柱
    const px = -7, py = -2;
    S.ln(() => {
      S.box(px, py, 2, 8, 9, 2, black);
      S.zp(3, 33, rrect(px, py, 6.4, 7.6, 3), yellow, (x, y, z) => (z < 8 && ((Math.floor((x - y + z) / 3) & 1) === 0)) ? black : yellow);
      S.ell(px, py, 33, 6.4, 7.6, 4, yellow);
      S.cyl(px, py, 35.5, 39, 2, 2, black);
      S.ball([px, py, 40.5], 2.6, t % 24 < 12 ? flat("#6cf09a") : flat("#2f8a60"));
    });
    // 青い読み取りパネル
    const flash = (t >= 4 && t < 10) || (t >= 12 && t < 16);
    const pz = 26;
    S.ln(() => S.yp(py + 7, py + 8.6, oval2(px, pz, 5.2, 5.6, 18), blue, (x, y, z) => {
      const d = Math.hypot(x - px, z - pz);
      if (d > 3.9) return metal;
      if (flash) return d < 2.4 ? white : cyan;
      return (d > 1.4 && d < 2.4) ? cyan : blue;
    }));
    if (flash) for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + 0.3, r = 7 + ((t >> 1) % 3);
      S.line([px + Math.cos(a) * r, py + 9, pz + Math.sin(a) * r], [px + Math.cos(a) * (r + 2), py + 9, pz + Math.sin(a) * (r + 2)], hex("#48c8ff"), 60);
    }
    // 回る3本バー（右面のハブを軸に一回転）
    const u = t < 14 ? 0 : t < 38 ? (t - 14) / 24 : 1;
    const rot = u * u * (3 - 2 * u) * Math.PI * 2;
    const hub = [px + 8.6, py, 17];
    S.ln(() => S.chain([[px + 5, py, 17], hub], 3.6, 3.2, black));
    for (let k = 0; k < 3; k++) {
      const a = rot + k * Math.PI * 2 / 3;
      // 軸を斜め上に傾けた三脚回転
      const d = [0.55 + 0.1 * Math.cos(a), Math.sin(a) * 0.84, Math.cos(a) * 0.84];
      const end = [hub[0] + d[0] * 17, hub[1] + d[1] * 17, hub[2] + d[2] * 17];
      S.ln(() => { S.chain([hub, end], 1.7, 1.7, metal); S.ball(end, 2.2, yellow); });
    }
    S.ball([hub[0] + 1.6, hub[1] + 0.4, hub[2] + 0.4], 2.4, red);
    // ちらつく雪
    for (let k = 0; k < 7; k++) {
      const v = ((t + k * 7) % 48) / 48;
      const x = -18 + ((k * 13) % 37), y = -6 + ((k * 7) % 17), z = 46 - v * 40;
      S.star([x + Math.sin(v * 9 + k) * 2, y, z], k % 3 === 0 ? 1 : 0, hex("#a8c8f4"));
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
return street_ski_lift_ticket_gate_iso;
},
function(){
const sci_seismic_wave_globe_iso = (() => {
  // 地震波のP波S波が地球を伝わる断面模型　12fps・48コマ（2:1アイソメ立体）
  // 画面の各点から視線(1,1,1)をたどり、立体との手前側の交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, K = 0.886, OX = 39, OY = 65;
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

  const sea = ramp("#2c7fd0"), land = ramp("#4cb04e"), ice = ramp("#eef6ff", 0.25), crust = flat("#7a4a32"), mantle = flat("#c2532e"), mantle2 = flat("#d8702f"), outer = flat("#f59e2c"), inner = flat("#ffe06a"), line = flat("#8e3420"), pw = flat("#fff23a"), pw2 = flat("#fffbc0"), sw = flat("#ff2f62"), sw2 = flat("#ffb0c0"), stand = ramp("#a0672e"), brass = ramp("#e6b23e");
  function build(t, S) {
    const R = 25, cz = 34;
    S.cyl(0, 0, -1, 3, 14, 12, stand);
    S.cyl(0, 0, 3, 9, 3.6, 2.8, brass);
    const front = (t % 48) / 48 * 66;
    S.ell(0, 0, cz, R, R, R, sea, (x, y, z, nz, cut) => {
      const zz = z - cz;
      if (!cut) {
        const lon = Math.atan2(y, x), lat = Math.asin(Math.max(-1, Math.min(1, zz / R)));
        if (lat > 1.2 || lat < -1.2) return ice;
        const n = Math.sin(lon * 3.1 + lat * 2) + Math.sin(lat * 5.3 - lon * 1.7) + Math.sin(lon * 6 + lat * 4) * 0.5;
        return n > 0.75 ? land : sea;
      }
      // 断面：u は画面の横、zz は高さ
      const u = x * 0.94 - y * 0.342, r = Math.hypot(u, zz);
      const d = Math.hypot(u, zz - R);
      // S波は液体の外核を通れない
      const sf = front * 0.72;
      for (let k = 0; k < 2; k++) {
        const s = sf - k * 9;
        if (s > 3 && r >= 14 && Math.abs(d - s) < (k ? 0.7 : 1.3)) return k ? sw2 : sw;
      }
      // P波は核で屈折して遅れながら反対側へ
      const bend = r < 14 ? (14 - r) * 0.55 : 0;
      for (let k = 0; k < 2; k++) {
        const p = front - k * 10;
        if (p > 3 && Math.abs(d + bend - p) < (k ? 0.7 : 1.4)) return k ? pw2 : pw;
      }
      if (r > R - 1.8) return crust;
      if (r < 7) return inner;
      if (r < 14) return outer;
      if (Math.abs(r - 14.4) < 0.5 || Math.abs(r - 19) < 0.45) return line;
      return r > 19 ? mantle : mantle2;
    }, [0.342, 0.94, 0, 0]);
    const src = [0, 0, cz + R];
    S.star(src, 2 + ((t >> 2) & 1), hex("#ff5a3c"));
    if (t % 48 < 10) {
      for (const [dx, dz] of [[-6, 2], [6, 2], [-4, 6], [4, 6]]) S.line([dx * 0.66, -dx * 0.24, cz + R + dz * 0.6], [dx * 0.94, -dx * 0.342, cz + R + dz], hex("#ff8a3c"), 60);
    }
    S.tw(t, 30, [18, 10, cz + 10]);
  }

  const cache = [];
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    out.set(cache[t] || (cache[t] = render(t)));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_seismic_wave_globe_iso;
}
]);
