window.pixelBatch("8161-iso",[
function(){
const origami_crane_haori_iso = (() => {
  // 白い折り鶴紋が裾に並ぶ陰陽師の羽織　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 60;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const navy = ramp("#27409a", 0.55), navyD = ramp("#1a2868", 0.5), gold = ramp("#e8b63c", 0.5), cream = ramp("#f4e8c8", 0.35), crane = ramp("#ffffff", 0.2), stand = ramp("#6a3a2a", 0.5), glow = ramp("#cfe8ff", 0.2);
  const CR = ["w........w", "ww......ww", ".ww....www", "..www.ww..", "...wwwww..", "..w.www...", ".w...w....", "k........."];
  function build(f, S, a) {
    S.rot(Rz(0), [0, 0, 0], [0.5, -0.5, 0], () => coat(f, S, a));
  }
  function coat(f, S, a) {
    const sw = Math.sin(a) * 2.2, sw2 = Math.sin(a - 1.2) * 1.8;
    const cloud = (x, y, z) => {
      const band = 8.5 + Math.sin(x * 0.6) * 1.6;
      if (Math.abs(z - band) < 1.7) return gold;
      if (Math.abs(z - band - 4) < 0.7 && Math.sin(x * 0.6 + 2) > 0.2) return gold;
      return (x + 60) % 7 < 0.8 ? navyD : null;
    };
    // 衣桁（掛け台）
    S.rod([-22.5, -3, 40], [22.5, -3, 40], 1.2, 1.2, stand);
    for (const x of [-22.5, 22.5]) {
      S.rod([x, -3, 1], [x, -3, 40], 1.2, 1.2, stand);
      S.box(x, -1.5, 1, 1.8, 5, 1, stand);
      S.ball([x, -3, 40.5], 2, gold);
    }
    // 身頃
    S.grp(() => {
      S.prism("y", -2.5, 2.5, [[-11, 39], [11, 39], [11 + sw2 * 0.4, 21], [13 + sw2, 5], [-13 + sw2, 5], [-11 + sw2 * 0.4, 21]], navy, cloud);
    }, true);
    // 大きな袖
    for (const s of [-1, 1]) {
      const d = s < 0 ? sw : sw * 0.8 + 0.3;
      S.grp(() => {
        S.prism("y", -1.8, 3.6, [[s * 9, 40], [s * 20, 38], [s * 21.5 + d, 20], [s * 19 + d, 16], [s * 12 + d * 0.7, 17], [s * 10, 29]], navy,
          (x, y, z) => (Math.abs(z - 20 - Math.sin(x * 0.7)) < 1.4 ? gold : z > 36 ? navyD : null));
      }, true);
    }
    // 内着と金の襟
    S.hard(() => {
      S.prism("y", 1.5, 3, [[-5, 40], [5, 40], [0, 24]], cream);
      S.prism("y", 3, 4, [[-7.5, 40], [-4, 40.5], [2 + sw2 * 0.3, 24], [2 + sw2, 6], [-1.6 + sw2, 6], [-1.6 + sw2 * 0.3, 23]], cream);
      S.prism("y", 3, 4, [[7.5, 40], [4, 40.5], [-1.5, 24], [2, 24]], cream);
    });
    for (const [x0, x1] of [[7.5, 2], [-7.5, -1.6]]) S.line([x0, 4.2, 40], [x1, 4.2, 24], gold[2], 4);
    S.stamp([0, 4.9, 22], ["g.g", "ggg", "g.g"], { g: gold[2] }, 5);
    // 淡く輝く白い折り鶴紋
    const lit = (Math.sin(a * 2) + 1) / 2;
    const pal = { w: lit > 0.35 ? crane[4] : crane[1], k: gold[2] };
    S.stamp([-7 + sw2 * 0.6, 3, 15.5], CR, pal, 5);
    S.stamp([8 + sw2 * 0.6, 3, 15.5], CR.map(r => r.split("").reverse().join("")), pal, 5);
    S.stamp([-16 + sw * 0.6, 4, 28], CR, pal, 5);
    S.stamp([16 + sw * 0.5, 4, 28], CR.map(r => r.split("").reverse().join("")), pal, 5);
    [[-7.5, 15, 4], [9, 15, 18], [-16, 29, 32], [16, 29, 42]].forEach(([x, z, at]) => {
      const s = S.scr([x + 4, 5, z + 4]);
      S.twinkle(f, at, s[0], s[1], glow[2]);
    });
    // 霊風
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48, p = S.scr([-20 + i * 12 + k * 8, 9, 2 + i * 2]);
      S.arc(p[0], p[1] - Math.round(Math.sin(k * Math.PI) * 3), 4 + (i & 1), 2, 0.3, 2.8, hx("#8fb8ee"));
      S.arc(p[0] + 7, p[1] - 2 - Math.round(Math.sin(k * Math.PI) * 3), 3, 1.5, 3.4, 5.9, hx("#c4dcff"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return origami_crane_haori_iso;
},
function(){
const black_bat_flower_iso = (() => {
  // 黒紫の翼と長いひげが神秘的なタッカ花　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 34;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wing = ramp("#5a2478", 0.6), wingD = ramp("#35143f", 0.45), vein = ramp("#9a52b8", 0.45), bud = ramp("#7c3a70", 0.55), stem = ramp("#4a8a3a", 0.55), thread = ramp("#8a4aa0", 0.4), thread2 = ramp("#b47cc4", 0.4);
  function build(f, S, a) {
    const fl = Math.sin(a);
    S.face([0, 0, 0], () => {
      // 茎と葉
      S.tube([[0, -2, -22], [1, -2, -10], [0, -1, 0]], 1.6, 1.8, stem, null, true);
      // コウモリの翼のような大きな苞
      for (const s of [-1, 1]) {
        S.rot(mul(Rz(s * (0.15 + fl * 0.14)), Ry(-s * fl * 0.08)), [0, -2, 2], null, () => {
          const pts = [[s * 1, 0], [s * 4, 12], [s * 9, 19], [s * 16, 17], [s * 22, 21], [s * 23, 12], [s * 20, 9], [s * 24, 2], [s * 18, 3], [s * 19, -5], [s * 13, -1], [s * 9, -6], [s * 6, -1]];
          const veins = (x, y, z) => {
            const g = Math.atan2(z, s * x), r = Math.hypot(x, z);
            for (const v of [1.15, 0.78, 0.45, 0.08]) if (Math.abs(g - v) * r < 0.75 && r > 5) return vein;
            return r > 17 ? wingD : null;
          };
          S.grp(() => {
            // 凹形は扇に分けて並べる
            for (let i = 1; i < pts.length - 1; i++) S.prism("y", -3, -1, [[0, 1], pts[i], pts[i + 1]], wing, veins);
            S.prism("y", -3, -1, [[0, 1], pts[0], pts[1]], wing, veins);
          }, true);
        });
      }
      // 上の小苞
      for (const s of [-1, 1]) S.grp(() => S.prism("y", -6, -4.5, [[s * 1, 0], [s * 2, 14 + fl], [s * 8, 24 + fl], [s * 10, 12]], wingD), true);
      // 中心の花と実
      [[0, 2, 2, 4.2], [-6, 2, -1, 3], [6, 2, -1, 3], [-3, 4, -5, 2.8], [3.5, 4, -5, 2.8], [0, 5, -2, 2.4]].forEach(([x, y, z, r], i) => {
        S.grp(() => {
          S.ell(x, y, z, r, r, r * 1.1, i === 0 ? stem : bud);
        }, true);
        if (i) S.stamp([x, y + r, z - 0.5], ["o.o", ".p."], { o: thread2[3], p: wingD[0] });
      });
      // 長いひげ糸
      for (let i = 0; i < 20; i++) {
        const s = i < 10 ? -1 : 1, k = (i % 10) / 9;
        const x0 = s * (1.5 + k * 6), x1 = s * (4 + k * 17), len = 17 + ((i * 7) % 11);
        const pts = [];
        for (let n = 0; n <= 6; n++) {
          const u = n / 6, w = Math.sin(a - u * 3 + i * 0.7) * u * 2.2;
          pts.push([x0 + (x1 - x0) * (1 - (1 - u) * (1 - u)) + w, 2 + (i % 3), -2 - len * u * u * 0.6 - len * u * 0.4 + (u < 0.4 ? Math.sin(u * Math.PI * 2.5) * 3 : 0)]);
        }
        S.path(pts, i % 2 ? thread[2] : thread[1], 3);
        if (i % 3 === 0) S.path(pts.slice(0, 4).map(p => [p[0] + 0.7, p[1], p[2]]), thread2[2], 3);
      }
    });
    S.twinkle(f, 8, 14, 16, vein[3]);
    S.twinkle(f, 32, 66, 40, vein[3]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return black_bat_flower_iso;
},
function(){
const mon_thimble_sewing_gnome_iso = (() => {
  // 銀の指ぬきを兜にした縫い糸の小人　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 54;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const silver = ramp("#c3cbdd", 0.55), silverD = ramp("#8d96ac", 0.5), tunic = ramp("#3a9a62", 0.55), skin = ramp("#ffc59a", 0.4), hair = ramp("#8a5030", 0.5), red = ramp("#da323c", 0.5), redD = ramp("#a41e34", 0.5), wood = ramp("#d09a58", 0.5), boot = ramp("#7a4428", 0.55), gold = ramp("#e8b84a", 0.5);
  function build(f, S, a) {
    const hop = Math.round(Math.max(0, Math.sin(a * 2)) * 3);
    const bob = Math.round(Math.sin(a * 2 - 0.6) * 1);
    S.cyl(0, 0, 0, 2, 18, 17, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(Math.hypot(x, y) % 5) < 1 ? boot : null));
    // 後ろの糸巻き
    S.grp(() => {
      S.cyl(-11, -5, 2, 4, 6.5, 6.5, wood);
      S.cyl(-11, -5, 4, 15, 5, 5, red, (x, y, z) => (Math.floor(z * 1.4) % 3 === 0 ? redD : null));
      S.cyl(-11, -5, 15, 17, 6.5, 6.5, wood);
    }, true);
    // 赤いマント
    S.hard(() => S.cyl(-2.5, -2.5, 4, 20, 11, 4, red, (x, y, z) => (Math.sin(Math.atan2(y + 2.5, x + 2.5) * 9 + a) > 0.55 ? redD : null)));
    // 長靴と胴
    for (const [x, y] of [[6, -1], [-1, 6]]) S.hard(() => { S.cyl(x, y, 2, 7, 2.8, 2.4, boot); S.ell(x + 1.2, y + 1.2, 3.6, 3, 3, 1.8, boot); });
    S.grp(() => S.cyl(1, 1, 6, 19, 8.6, 5, tunic), true);
    S.hard(() => S.cyl(1, 1, 9.5, 11.5, 8.2, 7.8, boot));
    S.stamp([6.6, 6.6, 10.5], ["ggg", "gkg", "ggg"], { g: gold[2], k: boot[0] });
    // 頭
    const hz = 26 + bob;
    S.grp(() => S.ell(1.5, 1.5, hz, 8.6, 8.6, 8, skin), true);
    for (const [x, y] of [[-5, 4], [4, -5], [-4, -4]]) S.ball([x + 1.5, y + 1.5, hz + 1], 4, hair);
    const blink = f > 30 && f < 34;
    const eye = blink ? [".....", "kkk.."] : ["wk.", "kk.", "kk."];
    S.stamp([10, 4.6, hz], blink ? ["kk"] : ["wk", "kk", "kk"], { w: WHITE, k: OUT }, 5);
    S.stamp([4.6, 10, hz], blink ? ["kk"] : ["wk", "kk", "kk"], { w: WHITE, k: OUT }, 5);
    S.stamp([8.4, 8.4, hz - 3], ["m.m", ".m."], { m: redD[1] }, 5);
    S.stamp([10.2, 2, hz - 2.4], ["pp"], { p: hx("#ff8a8a") }, 4);
    S.stamp([2, 10.2, hz - 2.4], ["pp"], { p: hx("#ff8a8a") }, 4);
    // 指ぬきの兜（蜂の巣模様）
    const tz = 31 + hop;
    const dimple = (x, y, z) => {
      const g = Math.atan2(y - 1.5, x - 1.5) / (TAU / 18), row = Math.floor((z - tz) / 3);
      const u = ((g + (row & 1) * 0.5) % 1 + 1) % 1, v = (((z - tz) / 3) % 1 + 1) % 1;
      return u > 0.25 && u < 0.72 && v > 0.3 && v < 0.75 ? silverD : null;
    };
    S.grp(() => {
      S.cyl(1.5, 1.5, tz, tz + 11, 9.4, 7.4, silver, dimple);
      S.ell(1.5, 1.5, tz + 11, 7.4, 7.4, 4.5, silver, (x, y, z) => (((Math.floor(x * 0.55 + 30) + Math.floor(y * 0.55 + 30)) & 1) && z < tz + 14.6 ? silverD : null), tz + 11, 99);
      S.cyl(1.5, 1.5, tz - 1, tz + 1.4, 10.3, 10.1, silver);
    }, true);
    // 手と縫い針
    const hx0 = 14, hy0 = -5;
    S.tube([[6, -3, 17], [10, -5, 15], [hx0, hy0, 17]], 2.4, 2, tunic, null, true);
    S.tube([[-3, 7, 17], [-2, 11, 14], [2, 13, 12]], 2.4, 2, tunic, null, true);
    S.ball([2.6, 13.4, 11.4], 2.3, skin);
    S.hard(() => S.rod([hx0 + 0.5, hy0, 5], [hx0 - 0.5, hy0 - 0.5, 47], 0.7, 1.5, silver));
    S.stamp([hx0 - 0.3, hy0 - 0.3, 43], ["k", "k", "k"], { k: OUT }, 6);
    S.hard(() => S.ball([hx0 + 0.4, hy0 + 0.6, 17], 2.6, skin));
    // 揺れる赤い糸
    const tail = [[hx0 - 0.5, hy0, 43]];
    for (let n = 1; n <= 9; n++) tail.push([hx0 + 3 + Math.sin(n * 0.8 - a * 2) * 2, hy0 - 3 - Math.sin(n * 0.5) * 2, 43 - n * 3.4]);
    S.path(tail, red[2], 4);
    const back = [];
    for (let n = 0; n <= 12; n++) back.push([-11 - n * 0.3 + Math.sin(n * 0.9 - a * 2) * 2.4 * (n / 12), 0 + n * 1.3, Math.max(2.5, 8 - n * 0.8)]);
    S.tube(back, 1.1, 0.8, red, null, true);
    const q = S.scr([hx0 - 0.5, hy0 - 0.5, 47]);
    S.twinkle(f, 12, q[0], q[1], silver[3]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return mon_thimble_sewing_gnome_iso;
},
function(){
const rugby_kicking_tee_red_iso = (() => {
  // 楕円球を斜めに立てる赤い蹴球ティー　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 57;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const turf = ramp("#4aa03a", 0.55), turf2 = ramp("#68bc46", 0.5), soil = ramp("#8a5530", 0.55), tee = ramp("#e52f34", 0.5), ball = ramp("#b4662c", 0.6), ballD = ramp("#8c4a20", 0.55), white = ramp("#f6f2e8", 0.35);
  function build(f, S, a) {
    const wob = Math.sin(a * 2) * 0.05 + Math.sin(a) * 0.02;
    S.box(0, 0, 3, 17, 17, 3, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (((Math.floor((x + 17) / 6.8)) & 1) ? turf2 : turf) : z > 4 ? turf : null));
    // そよぐ芝先
    const blade = (x, y, i) => {
      const lean = Math.round(Math.sin(a * 2 + x * 0.3 + y * 0.2) * 1.2), p = S.scr([x, y, 6]);
      S.line([x, y, 6], [x + lean * 0.5, y - lean * 0.5, 9 + (i % 3)], i % 2 ? turf2[3] : turf[1], 1.5);
    };
    for (let i = 0; i < 30; i++) {
      const x = ((i * 13 + 5) % 31) - 15, y = ((i * 7 + 11) % 31) - 15;
      if (Math.hypot(x, y) > 10) blade(x, y, i);
    }
    // 四本爪の赤いティー
    S.grp(() => S.cyl(0, 0, 6, 8.5, 10, 8.5, tee), true);
    for (const [x, y] of [[-6, -1], [-1, -6], [6, 1], [1, 6]]) {
      S.hard(() => S.tube([[x, y, 8], [x * 1.05, y * 1.05, 14], [x * 0.88, y * 0.88, 19]], 2.4, 1.3, tee));
    }
    // 斜めに立つ楕円球
    S.rot(mul(Rz(-Math.PI / 4), mul(Ry(0.34 + wob), Rz(Math.PI / 4))), [0, 0, 10], null, () => {
      S.rot(Rz(-Math.PI / 4), [0, 0, 0], null, () => {
        const skin = (x, y, z) => {
          const h = z - 29;
          if (Math.abs(Math.abs(h) - 13.5) < 1.4) return white;
          if (y > 5 && Math.abs(x) < 0.8 && Math.abs(h) < 9) return white;
          if (y > 5 && Math.abs(x) < 3 && Math.abs(h) < 8 && ((h + 20) % 3.6) < 1.2) return white;
          if (Math.abs(x - 6.5) < 0.6 || Math.abs(x + 7.5) < 0.6) return ballD;
          return ((Math.floor(x * 1.3) * 7 + Math.floor(z * 1.3) * 5 + 700) % 13) === 0 ? ballD : null;
        };
        S.grp(() => S.ell(0, 0, 29, 12.5, 12.5, 20, ball, skin), true);
      });
    });
    for (let i = 0; i < 9; i++) blade(9 - i * 0.6 + (i % 3) * 3 - 3, 9 + (i % 2) * 3 - i * 0.2 - (i % 3) * 2, i);
    S.twinkle(f, 10, 26, 24, hx("#ffd8a8"));
    // 緊張の震え線
    if (f % 24 < 12) {
      const k = f % 24 < 6 ? 0 : 1;
      S.seg(13 - k, 30, 16 - k, 27, ramp("#8a93b8")[1]); S.seg(12 - k, 36, 15 - k, 36, ramp("#8a93b8")[1]);
      S.seg(67 + k, 30, 64 + k, 27, ramp("#8a93b8")[1]); S.seg(68 + k, 36, 65 + k, 36, ramp("#8a93b8")[1]);
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return rugby_kicking_tee_red_iso;
},
function(){
const swiss_edelweiss_shirt_iso = (() => {
  // 青地に白花が並ぶアルプス刺繍シャツ　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 40;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const sky = ramp("#8fc8f0", 0.45), skyD = ramp("#6aa6da", 0.45), white = ramp("#ffffff", 0.25), yel = ramp("#ffcf3a", 0.3), btn = ramp("#b8864a", 0.5), trim = ramp("#d8404a", 0.5), wood = ramp("#8a5a34", 0.55);
  const FL = ["w.w.w", ".www.", "wwyww", ".www.", "w.w.w"];
  function build(f, S, a) {
    const sw = Math.sin(a) * 2, sw2 = Math.sin(a - 1) * 1.5;
    S.rot(Rz(-0.22), [0, 0, 0], null, () => {
      // ハンガー
      S.tube([[0, 0, 22], [0, 0, 26], [2.5, 0, 28], [3, 0, 25.5]], 0.8, 0.8, wood);
      // 身頃（厚みのある胴）
      S.grp(() => {
        S.prism("y", -7, 3, [[-11, 20], [11, 20], [10.5 + sw2 * 0.3, -4], [12 + sw2, -24], [-12 + sw2, -24], [-10.5 + sw2 * 0.3, -4]], sky, (x, y, z) => (z < -22 ? skyD : null));
        S.cyl(0, -0.5, -0.1, 0, 0, 0, sky);
      }, true);
      // 袖
      for (const s of [-1, 1]) {
        const d = (s < 0 ? sw : -sw) * 0.8;
        S.grp(() => {
          S.prism("y", -5.5, 3.8, [[s * 8, 20], [s * 16, 17], [s * (21 + 0.2) + d * s, -13], [s * 14.5 + d * s, -15], [s * 10.5, 7]], sky);
        }, true);
        S.hard(() => S.prism("y", -5.9, 4.4, [[s * 21 + d * s, -12.6], [s * 14.4 + d * s, -14.8], [s * 14.8 + d * s, -18.6], [s * 21.6 + d * s, -16.4]], white, (x, y, z) => (Math.abs(z + 15.5) < 0.6 ? trim : null)));
      }
      // 前立てと襟
      S.hard(() => {
        S.prism("y", 3, 4, [[-2.2, 17], [2.2, 17], [2.2 + sw2, -24], [-2.2 + sw2, -24]], white);
        S.prism("y", 3, 4.6, [[0, 18], [-9, 22], [-7, 14.5]], white);
        S.prism("y", 3, 4.6, [[0, 18], [9, 22], [7, 14.5]], white);
      });
      S.prism("y", 2.2, 3.4, [[-4.5, 20.5], [4.5, 20.5], [0, 17]], skyD);
      for (let i = 0; i < 5; i++) {
        const z = 12 - i * 8, x = sw2 * Math.max(0, (6 - z) / 30);
        S.stamp([x, 4.4, z], ["bb.", "bBb", ".bb"], { b: btn[1], B: btn[3] }, 5);
      }
      // 胸ポケット
      S.path([[4, 3.4, 8], [10, 3.4, 8], [10, 3.4, 2], [7, 3.4, 0], [4, 3.4, 2], [4, 3.4, 8]], skyD[1], 4);
      // 白いエーデルワイス
      const pal = { w: WHITE, y: yel[2] };
      [[-6.5, 9, 0], [-7, -6, 0.6], [6.8, -7, 0.6], [-6, -18, 1], [7, -18, 1]].forEach(([x, z, k]) => S.stamp([x + sw2 * k, 3.2, z], FL, pal, 4));
      [[-14, 7, 0.2], [14, 7, 0.2], [-16.5, -6, 0.6], [16.5, -6, 0.6]].forEach(([x, z, k]) => S.stamp([x + sw * k * 0.8, 4, z], FL, pal, 4));
    });
    S.twinkle(f, 6, 27, 29, hx("#ffffff"));
    S.twinkle(f, 30, 55, 57, hx("#ffffff"));
    // そよ風
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48, x = 3 + Math.round(k * 6) + i * 50, y = 62 - i * 48 - Math.round(Math.sin(k * Math.PI) * 3);
      S.arc(x + 4, y, 4, 2, 0.4, 2.7, hx("#6a9fd4"));
      S.arc(x + 10, y - 1, 3, 1.5, 3.4, 5.9, hx("#9cc4ec"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return swiss_edelweiss_shirt_iso;
},
function(){
const korean_omija_berry_tea_iso = (() => {
  // ルビー色に赤い実が浮く五味子茶杯　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 52;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wood = ramp("#b57a3c", 0.55), woodD = ramp("#8a5626", 0.5), glass = ramp("#dceefa", 0.3), glassD = ramp("#a9c8e4", 0.35), tea = ramp("#c8143c", 0.55), teaL = ramp("#ee3a58", 0.45), berry = ramp("#e0202c", 0.6), nut = ramp("#f4d88c", 0.45), stem = ramp("#5a8a34", 0.5);
  function build(f, S, a) {
    const spin = a;
    // 木の茶托
    S.cyl(0, 0, 0, 2.6, 24, 24.5, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(Math.hypot(x, y) - 20) < 0.8 || (Math.abs(Math.hypot(x + 6, y - 3) % 6) < 0.7)) ? woodD : null));
    S.cyl(0, 0, 2.6, 4.6, 10, 10, glassD);
    // 透明な丸い湯呑み（下は赤いお茶が透ける）
    const R = 18, teaZ = 27;
    const body = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return null;
      const g = Math.atan2(y, x);
      if (g > 1.75 && g < 2.05 && z > 10 && z < 31) return flat("#ffffff");
      if (g > 1.45 && g < 1.58 && z > 14 && z < 24) return flat("#ffb4c0");
      if (z < teaZ - 0.3) return z > teaZ - 2.4 ? teaL : tea;
      return g < 0.4 ? glassD : glass;
    };
    S.grp(() => {
      S.cyl(0, 0, 4.6, 9, 11, 16, glass, body);
      S.cyl(0, 0, 9, 16, 16, R, glass, body);
      S.cyl(0, 0, 16, 33, R, R + 0.6, glass, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const r = Math.hypot(x, y);
          if (r > R - 1.2) return flat("#f8fdff");
          // 口の内側：奥の壁と赤い水面
          const vx = x - (33 - teaZ), vy = y - (33 - teaZ);
          if (Math.hypot(vx, vy) > R - 1.8) return x + y < 0 ? glassD : glass;
          const d = Math.hypot(vx - 2, vy - 2), w = ((d - f / 3) % 6 + 6) % 6;
          if (w < 1.1 && d < 15) return flat("#ff6478");
          return d < 9 ? teaL : tea;
        }
        return body(x, y, z, nx, ny, nz);
      });
    }, true);
    // 水面に浮かぶ赤い実と松の実
    const lift = (x, y, ph) => [x, y, 33.4 + Math.sin(a * 2 + ph) * 0.8];
    for (const [r, g, ph] of [[7.5, -0.7, 0], [6.5, 2.5, 2]]) {
      const p = lift(Math.cos(g + Math.sin(a) * 0.25) * r, Math.sin(g + Math.sin(a) * 0.25) * r, ph);
      S.hard(() => S.ball(p, 4, berry));
      S.stamp([p[0] - 1, p[1] + 1, p[2] + 4], ["h"], { h: hx("#ffd0d0") }, 6);
      S.stamp([p[0], p[1], p[2] + 4.6], ["g.", ".g"], { g: stem[2] }, 6);
    }
    for (let i = 0; i < 3; i++) {
      const g = spin + i * TAU / 3 + 1.8, p = lift(Math.cos(g) * 10, Math.sin(g) * 10, i);
      S.hard(() => S.rot(Rz(g * 2), p, null, () => S.ell(p[0], p[1], p[2], 3.6, 1.6, 1.4, nut)));
    }
    // 湯気
    for (let i = 0; i < 2; i++) {
      for (let k = 0; k < 13; k++) {
        if ((k - Math.floor(f / 2) + i * 5 + 48) % 12 >= 8) continue;
        const x = 34 + i * 12 + Math.round(Math.sin(k * 0.55 - a * 2 + i) * 1.8), y = 18 - k;
        S.px(x, y, hx("#ffffff")); S.px(x + 1, y, hx("#c8c2dc"));
      }
    }
    S.twinkle(f, 20, 27, 38, hx("#bfe6ff"));
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return korean_omija_berry_tea_iso;
},
function(){
const cardboard_toy_periscope_iso = (() => {
  // 鏡で角を覗く色紙の潜望鏡おもちゃ　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 64;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const yel = ramp("#ffd21e", 0.45), blue = ramp("#48b4f0", 0.5), white = ramp("#ffffff", 0.25), pink = ramp("#f0506a", 0.5), mirror = ramp("#b8e4ff", 0.3), mirrorD = ramp("#6aa8d8", 0.45), frame = ramp("#e8ecf6", 0.4);
  function build(f, S, a) {
    const turn = Math.sin(a) * 0.16;
    // 星柄の厚紙
    const stars = (base) => (x, y, z, nx, ny, nz) => {
      const u = nz > 0.5 ? x : nx > 0.5 ? y : x, v = nz > 0.5 ? y : z;
      const row = Math.floor((v + 2) / 8), du = (((u + (row & 1) * 4 + 40) % 8) + 8) % 8 - 4, dv = (((v + 2) % 8) + 8) % 8 - 4;
      if (Math.abs(du) + Math.abs(dv) < 2 || (Math.abs(du * dv) < 1 && Math.abs(du) + Math.abs(dv) < 3.2)) return base === yel ? white : yel;
      return null;
    };
    const tape = (x, y, z) => ((x + y + z + 80) % 5 < 2.4 ? white : null);
    // 下の覗き口（手前左へ）
    S.grp(() => S.box(0, 3, 9, 8, 12, 8, blue, stars(blue)), true);
    S.hard(() => S.box(0, 0, 18, 8.8, 8.8, 2, pink, tape));
    // 胴
    S.grp(() => S.box(0, 0, 28, 7.4, 7.4, 9, yel, stars(yel)), true);
    // 上の筒（右手前へ、ゆっくり首を振る）
    S.rot(Rz(turn), [0, 0, 42], null, () => {
      S.hard(() => S.box(0, 0, 37, 8.8, 8.8, 2, pink, tape));
      S.grp(() => S.box(4, 0, 45, 12, 8, 7, blue, stars(blue)), true);
      S.hard(() => {
        S.box(16.4, 0, 45, 0.6, 6.4, 5.6, frame);
        S.box(17.2, 0, 45, 0.4, 4.8, 4.2, mirror, (x, y, z) => {
          const d = y + (z - 45) * 1.2 - ((f % 24) - 8);
          return Math.abs(d) < 1.3 ? flat("#ffffff") : z < 43.5 ? mirrorD : null;
        });
      });
      if (f % 24 >= 8 && f % 24 < 16) {
        const p = S.scr([18, -1, 48]);
        S.spark(p[0], p[1], [1, 2, 3, 4, 3, 3, 2, 1][f % 24 - 8], hx("#ffe66d"));
      }
    });
    S.hard(() => {
      S.box(0, 15.4, 9, 6.4, 0.6, 6, frame);
      S.box(0, 16.2, 9, 4.6, 0.4, 4.4, mirrorD, (x, y, z) => (x + (z - 9) < -1.5 ? mirror : Math.abs(x - z + 9) < 0.8 ? flat("#ffffff") : null));
    });
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return cardboard_toy_periscope_iso;
},
function(){
const brass_key_tassel_charm_iso = (() => {
  // 真鍮の古鍵に赤い房が揺れる鍵飾り　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 40;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const brass = ramp("#e8b32e", 0.6), brassL = ramp("#ffd862", 0.45), red = ramp("#c8102e", 0.55), redL = ramp("#ec3a4c", 0.45), gem = ramp("#e02a50", 0.5), cord = ramp("#b81434", 0.4);
  function build(f, S, a) {
    const sw = Math.sin(a) * 0.13;
    S.rot(Rz(-0.5), [0, 0, 0], null, () => {
      S.rot(Ry(sw), [0, 0, 33], null, () => {
        const ring = (cx, cz, r, th, mat) => {
          const pts = [];
          for (let i = 0; i <= 14; i++) { const g = i / 14 * TAU; pts.push([cx + Math.cos(g) * r, 0, cz + Math.sin(g) * r]); }
          S.tube(pts, th, th, mat);
        };
        // 吊り輪
        ring(4, 31, 3, 1, brass);
        // 透かし持ち手
        S.grp(() => {
          ring(4, 21, 6, 2, brass);
          ring(-3, 14, 4.6, 1.8, brass);
          ring(11, 14, 4.6, 1.8, brass);
          ring(4, 9, 4, 1.7, brass);
          S.rod([4, 0, 9], [4, 0, 27], 1.2, 1.2, brass);
          S.rod([-3, 0, 14], [11, 0, 14], 1.2, 1.2, brass);
        }, true);
        S.hard(() => { S.ball([4, 1.5, 21], 2.6, gem); S.ball([4, 1.5, 14], 1.9, brassL); });
        // 軸と節
        S.hard(() => {
          S.rod([4, 0, -28], [4, 0, 6], 2.4, 2.4, brass, (x, y, z) => (Math.abs(x - 0.9) < 0.5 ? brassL : null));
          for (const [z, r] of [[4, 4], [0, 3.2], [-23, 3.2]]) S.cyl(4, 0, z - 1, z + 1, r, r, brassL);
          S.ball([4, 0, -29], 3, brass);
        });
        // 歯
        S.hard(() => S.prism("y", -1.5, 1.5, [[5, -10], [16, -10], [16, -15], [12, -15], [12, -18], [16, -18], [16, -23], [5, -23]], brass));
      });
      // 赤い房（少し遅れてしなやかに揺れる）
      const p0 = [0.5 + sw * -22, 2, 17], sw2 = Math.sin(a - 0.9) * 4;
      S.tube([[p0[0] + 1, 2, 16], [-9 + sw2 * 0.2 - sw * 16, 4, 14], [-13 + sw2 * 0.45, 4, 3]], 1, 1, cord, null, true);
      const tx = -13 + sw2 * 0.5;
      S.grp(() => {
        S.ell(tx, 4, 1, 4.6, 4.6, 4.2, redL);
        S.cyl(tx, 4, -5, -2.5, 3.6, 3, brassL);
      }, true);
      S.grp(() => {
        for (let i = 0; i < 9; i++) {
          const k = (i - 4) / 4, w = Math.sin(a - 2 + i * 0.5) * 1.4;
          S.tube([[tx + k * 2.4, 4 + (i % 2), -5], [tx + k * 5 + sw2 * 0.3, 4 + (i % 2) * 2, -15], [tx + k * 6.6 + sw2 * 0.7 + w, 4 + (i % 2) * 2, -26 + Math.abs(k) * 3 + (i % 2) * 2]], 1.5, 0.9, i % 2 ? redL : red);
        }
      }, true);
    });
    S.twinkle(f, 5, 47, 14, hx("#ffe66d"));
    S.twinkle(f, 29, 56, 57, hx("#ffe66d"));
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return brass_key_tassel_charm_iso;
},
function(){
const raw_wulfenite_orange_blades_iso = (() => {
  // 橙の四角薄板結晶が輝く鉱石原石　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 54;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const rock = ramp("#80798c", 0.55), rock2 = ramp("#625a70", 0.5), rockL = ramp("#a39db0", 0.45), org = ramp("#ff9416", 0.4), orgL = ramp("#ffbc34", 0.3), orgD = ramp("#e8660c", 0.45);
  function build(f, S, a) {
    const speck = (x, y, z) => { const h = (Math.floor(x * 0.9) * 31 + Math.floor(y * 0.9) * 17 + Math.floor(z * 0.9) * 11 + 9000) % 19; return h < 2 ? rockL : h < 4 ? rock2 : null; };
    // 灰色の母岩
    S.grp(() => {
      S.prism("z", 0, 8, [[-18, -10], [-8, -19], [12, -17], [19, -6], [17, 12], [6, 19], [-11, 17], [-19, 6]], rock, speck);
      S.prism("z", 8, 13, [[-13, -10], [-4, -14], [11, -11], [13, 3], [4, 13], [-9, 11], [-14, 2]], rock, speck);
    });
    for (const [x, y, z, r] of [[-13, 9, 5, 7], [12, 10, 4, 6], [13, -9, 6, 7], [-12, -10, 8, 7], [0, 15, 3, 5.5]]) S.hard(() => S.ell(x, y, z, r, r, r * 0.8, rock, speck));
    // 四角い薄板の結晶
    const sh = f / 48;
    const blade = (x, y, z, w, h, th, yaw, tx, ty, ph) => {
      const M = mul(Rz(yaw), mul(Rx(tx), Ry(ty)));
      const face = (px, py, pz, nx, ny, nz) => {
        const u = px - x, v = pz - z;
        const d = u + v * 0.8 - (((sh + ph) % 1) * 60 - 20);
        if (Math.abs(d) < 2) return flat("#fff3b8");
        if (Math.abs(u) > w - 1.1 || v > h - 1.1) return flat("#ffd866");
        if (Math.abs(ny) > 0.5) return v < h * 0.3 ? orgD : v > h * 0.7 && u < 0 ? orgL : null;
        return orgD;
      };
      S.rot(M, [x, y, z], null, () => S.hard(() => S.box(x, y, z + h / 2, w, th, h / 2 + 0.1, org, (px, py, pz, nx, ny, nz) => face(px, py, pz - h / 2, nx, ny, nz))));
    };
    blade(-6, -8, 11, 7, 25, 1.6, -0.25, 0.1, -0.18, 0.05);
    blade(8, -7, 10, 6, 21, 1.5, -0.9, -0.05, 0.38, 0.4);
    blade(-9, 4, 9, 5.5, 17, 1.6, 0.15, -0.12, -0.55, 0.65);
    blade(2, 1, 11, 7.5, 18, 1.8, -0.45, -0.22, 0.05, 0.22);
    blade(10, 5, 7, 4.8, 12, 1.5, -1.1, -0.2, 0.55, 0.8);
    blade(-1, 11, 7, 4, 8, 1.4, 0.3, -0.35, -0.2, 0.55);
    S.twinkle(f, 4, 29, 17, orgL[3]);
    S.twinkle(f, 20, 55, 29, orgL[3]);
    S.twinkle(f, 36, 40, 39, orgL[3]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return raw_wulfenite_orange_blades_iso;
},
function(){
const japanese_tsuridaiko_drum_iso = (() => {
  // 火炎の金枠に丸太鼓が収まる雅楽釣太鼓　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 60;
  // 2:1アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size), buf = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size), hard = new Uint8Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階の色を作る。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const m = (to, k) => pack([b[0] + (to[0] - b[0]) * k, b[1] + (to[1] - b[1]) * k, b[2] + (to[2] - b[2]) * k]);
    const D = [46, 20, 66], L = [255, 248, 222];
    return [m(D, d), m(D, d * 0.48), pack(b), m(L, 0.26), m(L, 0.58)];
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  let prims = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(p) {
    if (!curM) return p;
    const q = ap(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c);
    prims.push(o);
  }
  function frameIn(M, t, fn) { // 局所座標系（world = M * local + t）の中で部品を置く
    const m0 = curM, t0 = curT;
    curT = world(t);
    curM = m0 ? mul(m0, M) : M;
    fn();
    curM = m0; curT = t0;
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pivot, move, fn) {
      const q = ap(M, pivot), v = move || [0, 0, 0];
      frameIn(M, [pivot[0] - q[0] + v[0], pivot[1] - q[1] + v[1], pivot[2] - q[2] + v[2]], fn);
    },
    // 正面向き座標：x=画面右、y=手前、z=上（原点 p）
    face(p, fn) { frameIn(Rz(-Math.PI / 4), p, fn); },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    hard(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(x, y, z, a, b, c, mat, pat) {
      add({ k: 0, pl: [1, 0, 0, x + a, -1, 0, 0, a - x, 0, 1, 0, y + b, 0, -1, 0, b - y, 0, 0, 1, z + c, 0, 0, -1, c - z], c: [x, y, z], r: Math.hypot(a, b, c), mat, pat });
    },
    // 凸多角形の柱。ax="z" は pts=[x,y]、"y" は [x,z]、"x" は [y,z]
    prism(ax, u0, u1, pts, mat, pat) {
      const at = (p, u) => ax === "z" ? [p[0], p[1], u] : ax === "y" ? [p[0], u, p[1]] : [u, p[0], p[1]];
      let area = 0;
      for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
      const P = area < 0 ? pts.slice().reverse() : pts, pl = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, n = at([a, b], 0);
        pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      }
      const n = at([0, 0], 1);
      pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
      const all = P.map(p => at(p, u0)).concat(P.map(p => at(p, u1)));
      const c = [0, 1, 2].map(k => (Math.min(...all.map(v => v[k])) + Math.max(...all.map(v => v[k]))) / 2);
      add({ k: 0, pl, c, r: Math.max(...all.map(v => Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]))), mat, pat });
    },
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], c: [x, y, (z0 + z1) / 2], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(x, y, z, rx, ry, rz, mat, pat, lo, hi) {
      add({ k: 2, c: [x, y, z], e: [rx, ry, rz], lo: lo === undefined ? -1e9 : lo, hi: hi === undefined ? 1e9 : hi, r: Math.max(rx, ry, rz), mat, pat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const w = [d[0] / L, d[1] / L, d[2] / L];
      let u = [w[1], -w[0], 0], l = Math.hypot(u[0], u[1]);
      u = l < 0.001 ? [1, 0, 0] : [u[0] / l, u[1] / l, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      frameIn([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cyl(0, 0, 0, L, r0, r1, mat, pat));
    },
    tube(pts, r0, r1, mat, pat, line) { // 折れ線の管
      const n = pts.length - 1;
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const r = r0 + (r1 - r0) * i / n;
          S.ball(pts[i], r, mat, pat);
          if (i < n) S.rod(pts[i], pts[i + 1], r, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
        }
      }, line);
    },
    scr(p) { const w = world(p); return [Math.floor(40.001 + w[0] - w[1]), Math.floor(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]]; },
    // 立体に貼る線と点（手前の部品に隠れる）
    line(p, q, c, tol) { marks.push([1, S.scr(p), S.scr(q), c, tol === undefined ? 2.5 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    stamp(p, rows, pal, tol) { marks.push([2, S.scr(p), rows, pal, tol === undefined ? 3 : tol]); },
    // 画面に直接打つ点・線・きらめき
    px(x, y, c) { marks.push([0, Math.round(x), Math.round(y), c]); },
    seg(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    arc(cx, cy, rx, ry, a0, a1, c) {
      const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; S.px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c); }
    },
    spark(x, y, r, c) {
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        S.px(x - k, y, v); S.px(x + k, y, v); S.px(x, y - k, v); S.px(x, y + k, v);
      }
    },
    // f コマ目に at から8コマだけ光る
    twinkle(f, at, x, y, c) { const t = (f - at + 48) % 48; if (t < 8) S.spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || hx("#ffe66d")); },
    puff(x, y, r, c, edge) { // 煙・霧のかたまり
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= r * r + r * 0.6) S.px(x + i, y + j, c);
        else if (edge && d <= (r + 1) * (r + 1) + r * 0.6) S.px(x + i, y + j, edge);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], k = q[5], w0 = q[4] + k * (oz - q[2]);
      const A = dx * dx + dy * dy - k * k * dz * dz, B = ux * dx + uy * dy - k * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let best = -1e9, kind = 0;
      if (D >= 0 && Math.abs(A) > 1e-7) {
        const sq = Math.sqrt(D);
        for (let n = 0; n < 2; n++) {
          const v = (-B + (n ? sq : -sq)) / A, z = oz + v * dz;
          if (v > best && z >= q[2] && z <= q[3] && q[4] + k * (z - q[2]) >= 0) { best = v; kind = 0; }
        }
      }
      if (Math.abs(dz) > 1e-7) {
        for (let n = 0; n < 2; n++) {
          const v = ((n ? q[3] : q[2]) - oz) / dz, r = n ? q[4] + k * (q[3] - q[2]) : q[4];
          const x = ux + v * dx, y = uy + v * dy;
          if (v > best && x * x + y * y <= r * r) { best = v; kind = n ? 1 : -1; }
        }
      }
      if (best < -1e8) return false;
      s = best;
      if (kind) { hnx = 0; hny = 0; hnz = kind; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + k * (oz + s * dz - q[2]), l = Math.hypot(x, y, k * r) || 1;
        hnx = x / l; hny = y / l; hnz = -k * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A;
      s = (-B + sq) / A;
      let cap = 0;
      if (Math.abs(dz) > 1e-7) {
        const u = (p.lo - oz) / dz, v = (p.hi - oz) / dz, lo = Math.max(sa, Math.min(u, v)), hi = Math.max(u, v);
        if (hi < s) { s = hi; cap = dz > 0 ? 1 : -1; }
        if (s < lo) return false;
      } else if (oz < p.lo || oz > p.hi) return false;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(f) {
    prims = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f, S, f / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = 40 + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - 40.001, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || (p.pat.cut ? null : r); if (!r) continue; }
          const l = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of marks) {
      if (m[0] === 0) put(m[1], m[2], m[3]);
      else if (m[0] === 1) {
        const a = m[1], b = m[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + m[4]) put(x, y, m[3]);
        }
      } else {
        const s = m[1], rows = m[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          if (rows[j][k] === ".") continue;
          const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
          if (!col[y * size + x] || dep[y * size + x] <= s[2] + m[4]) put(x, y, m[3][rows[j][k]]);
        }
      }
    }
  }

  const cache = [];
  function draw(frame) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (!cache[f]) { render(f); cache[f] = buf.slice(); }
    screen.set(cache[f]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const redW = ramp("#d42a26", 0.55), redD = ramp("#8e1420", 0.5), gold = ramp("#f0b428", 0.55), goldL = ramp("#ffd858", 0.45), skin = ramp("#f4e4c0", 0.35), black = ramp("#35283a", 0.4), green = ramp("#2a9a62", 0.5), blue = ramp("#2a6ac8", 0.5), wood = ramp("#c8955a", 0.5);
  function build(f, S, a) {
    const c = f % 24, hitk = c < 3 ? 1 - c / 3 : 0, pop = c < 3 ? 0.8 : c < 6 ? -0.4 : 0;
    const cz = 27;
    // 台座
    S.box(0, 0, 2, 13.5, 13.5, 2, black, (x, y, z, nx, ny, nz) => (z > 2.8 && (Math.abs(x) > 11.5 || Math.abs(y) > 11.5) ? gold : null));
    S.rot(Rz(-0.35), [0, 0, 0], null, () => {
      S.box(0, 0, 6.5, 8, 4, 2.5, redD);
      S.hard(() => { for (const s of [-1, 1]) S.rod([s * 9, 0, 4], [s * 13, 0, 17], 2, 1.8, redW); });
      // 火焔の金飾り
      const flame = (g, len, w, mat) => {
        const fl = Math.sin(a * 3 + g * 5) * 1.6, r0 = 16.5;
        const at = (ang, r) => [Math.cos(ang) * r, cz + Math.sin(ang) * r];
        S.prism("y", -2.5, -0.5, [at(g - w, r0), at(g + w, r0), at(g + w * 0.7, r0 + len + fl)], mat);
      };
      for (const g of [2.55, 2.1, 1.57, 1.04, 0.59, 3.0, 0.14]) S.hard(() => flame(g, g === 1.57 ? 8 : 5.5, 0.2, g === 1.57 ? goldL : gold));
      // 朱の輪
      const ring = (r, th, y, mat) => {
        const pts = [];
        for (let i = 0; i <= 24; i++) { const g = i / 24 * TAU; pts.push([Math.cos(g) * r, y, cz + Math.sin(g) * r]); }
        S.tube(pts, th, th, mat, null, true);
      };
      ring(16.5, 2, 0, redW);
      ring(18.8, 0.9, -0.5, gold);
      // 太鼓の胴と革面
      const face = (x, y, z) => {
        const u = x, v = z - cz, r = Math.hypot(u, v);
        if (y < 5.4) return redD;
        if (r > 11.6) return redW;
        if (r > 9.8) return ((Math.atan2(v, u) / TAU * 16 + 16) % 1) < 0.35 ? goldL : black;
        if (r < 7) {
          const g = ((Math.atan2(v, u) - r * 0.42 + a / 2) / (TAU / 3) % 1 + 1) % 1, n = Math.floor(((Math.atan2(v, u) - r * 0.42 + a / 2) / (TAU / 3) % 3 + 3) % 3);
          if (r < 1) return black;
          return g < 0.62 ? [redW, green, blue][n] : skin;
        }
        return skin;
      };
      S.grp(() => S.rot(Rx(-Math.PI / 2), [0, 0, cz], null, () => S.cyl(0, 0, cz - 4, cz + 6 + pop, 13.4, 13.4, redW, (x, y, z, nx, ny, nz) => (nz > 0.5 ? face(x, z - cz + 6 - pop, cz - y) : (Math.abs(z - cz + 1) < 1 ? gold : null)))), true);
      for (let i = 0; i < 10; i++) { const g = i / 10 * TAU + 0.3; S.stamp([Math.cos(g) * 12.6, 6.4 + pop, cz + Math.sin(g) * 12.6], ["o"], { o: goldL[4] }, 4); }
      // 二本の桴
      for (const s of [0, 1]) {
        const k = s === Math.floor(f / 24) % 2 ? hitk : 0;
        const x0 = s ? 21 : 17, head = [x0 - 3 - k * 6, 9 + 1 - k * 1.5, 15 + s * 2 + k * 7];
        S.hard(() => {
          S.rod([x0 + 4, 10, 2], head, 1.1, 1.1, wood);
          S.ball(head, 2.8, skin);
          S.rod([x0 + 3, 10, 4], [x0 + 2, 10, 7], 1.7, 1.7, redW);
        });
      }
    });
    // 金の音波
    if (c < 16) {
      const r = 26 + c * 0.6, col1 = c < 9 ? gold[2] : goldL[3];
      const p = S.scr([0, 0, cz]);
      for (const [a0, a1] of [[2.75, 3.55], [-0.4, 0.4]]) {
        S.arc(p[0], p[1], r, r * 0.9, a0, a1, col1);
        if (c < 12) S.arc(p[0], p[1], r - 3, (r - 3) * 0.9, a0 + 0.12, a1 - 0.12, goldL[4]);
      }
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return japanese_tsuridaiko_drum_iso;
}
]);
