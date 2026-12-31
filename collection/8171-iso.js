window.pixelBatch("8171-iso",[
function(){
const stork_clattering_bill_iso = (() => {
  // カタカタ鳴らすコウノトリの長嘴　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 58;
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

  const feather = ramp("#f4f4fa", 0.4), featherD = ramp("#c9cce0", 0.45), billC = ramp("#f4501e", 0.5), billD = ramp("#c8301a", 0.45), eyeR = ramp("#e03a3a", 0.4), black = ramp("#3a3448", 0.35), pink = hx("#ff9ab0");
  function build(f, S, a) {
    const c = f % 12, open = [0, 0.45, 0.85, 1, 0.75, 0.35, 0, 0, 0.35, 0.65, 0.35, 0][c];
    const nod = Math.round(Math.sin(a) * 1.2);
    S.rot(Rz(-0.55), [0, 0, 0], [-1.5, 1.5, 0], () => {
      // 付け根の首と純白の羽毛
      S.grp(() => {
        S.tube([[-10, 0, 3], [-14, 0, 12], [-11, 0, 21 + nod * 0.5], [-10, 0, 29 + nod]], 7.4, 6.2, feather);
      }, true);
      // 首元のささくれた羽
      for (let i = 0; i < 6; i++) {
        const x = -11 + (i % 2) * 2, z = 24 - i * 4, w = Math.round(Math.sin(a * 2 + i) * 0.8);
        S.hard(() => S.rod([x - 2, 4, z + 1], [x + 8 - (i % 2) * 2 + w, 5, z - 4], 2.8, 0.5, i % 2 ? featherD : feather));
        S.hard(() => S.rod([x - 4, 1, z], [x - 10 - w, 2, z - 5], 2.6, 0.5, i % 2 ? feather : featherD));
      }
      // 頭
      const hz = 34 + nod;
      S.grp(() => S.ell(-8, 0, hz, 9.4, 8.6, 9, feather), true);
      for (let i = 0; i < 3; i++) S.hard(() => S.rod([-13, 0, hz + 4 - i * 2], [-20 - (i === 1 ? 2 : 0), 0, hz + 9 - i * 4], 2, 0.4, featherD));
      // 目と黒い目先
      S.hard(() => S.ell(-1, 6.6, hz + 0.5, 3.4, 1.6, 1.5, black));
      S.stamp([-4.5, 9.4, hz + 3], [".kk.", "kwkk", "kkkk", ".kk."], { k: OUT, w: WHITE }, 6);
      S.stamp([-6, 8.8, hz - 4], ["pp"], { p: pink }, 5);
      // 上下の長い嘴
      S.rot(Ry(-open * 0.17), [-2, 0, hz - 1], null, () => {
        S.grp(() => S.tube([[-2, 0, hz], [8, 0, hz - 0.6], [24, 0, hz - 1.6]], 3.9, 0.7, billC), true);
      });
      S.rot(Ry(open * 0.22), [-2, 0, hz - 3], null, () => {
        S.grp(() => S.tube([[-2, 0, hz - 4.2], [8, 0, hz - 3.8], [21, 0, hz - 3]], 2.7, 0.6, billD), true);
      });
      // 打ち合わせの火花と音の粒
      const tip = S.scr([25, 0, hz - 2]);
      if (c === 0 || c === 6 || c === 7 || c === 11) S.spark(tip[0] + 1, tip[1], c === 0 || c === 6 ? 3 : 1, hx("#ffb41f"));
    });
    for (let i = 0; i < 4; i++) {
      const k = ((f + i * 12) % 24) / 24;
      const x = Math.round(47 + i * 6 + k * 4), y = Math.round((i < 2 ? 20 + i * 4 - k * 9 : 49 + (i - 2) * 8 + k * 7));
      const r = k < 0.2 || k > 0.8 ? 1 : i % 2 ? 2 : 3;
      S.arc(x, y, r, r, 0, TAU, hx("#4a5a9a"));
      if (r > 1) S.puff(x, y, r - 1, WHITE);
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return stork_clattering_bill_iso;
},
function(){
const cooper_hoop_driver_iso = (() => {
  // 樽の鉄輪を打ち締める楔形の鉄締め具　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 53;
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

  const oak = ramp("#b06a30", 0.6), oakD = ramp("#7a4220", 0.55), head = ramp("#e8b46a", 0.5), iron = ramp("#8a93a8", 0.6), ironL = ramp("#b9c2d4", 0.5), handle = ramp("#dc9e52", 0.55);
  function build(f, S, a) {
    const c = f % 16, lift = c < 8 ? Math.sin(c / 8 * Math.PI / 2) * 7 : c < 11 ? 7 : c < 13 ? 7 * (1 - (c - 10) / 2) : 0;
    const L = Math.max(0, lift);
    // 樽の上部
    const staves = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 20) return oakD;
        if (r > 18.6) return flat("#4a2a18");
        return Math.abs(((x + 60) % 6.5)) < 0.8 ? oak : Math.abs(r - 9) < 0.5 || Math.abs(r - 14) < 0.5 ? oak : head;
      }
      return ((Math.atan2(y, x) / TAU * 22 + 44) % 1) < 0.13 ? oakD : null;
    };
    S.grp(() => {
      S.cyl(0, 0, 0, 8, 20.5, 22.5, oak, staves);
      S.cyl(0, 0, 8, 17, 22.5, 22.5, oak, staves);
    }, true);
    // 鉄の帯
    for (const [z, r] of [[3, 22.2], [13.5, 23.4]]) S.hard(() => S.cyl(0, 0, z, z + 3.4, r, r, iron, (x, y, zz, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 22.2 ? (Math.hypot(x, y) > 20 ? oakD : staves(x, y, zz, 0, 0, 1)) : ((Math.atan2(y, x) * 8 + 60) % 2 < 0.25 ? ironL : null))));
    // 楔形の鉄締め具（帯の縁を叩く）
    const bx = 8.5, by = 17.5, bz = 17.6 + L;
    S.rot(Rz(-0.5), [bx, by, bz], null, () => {
      S.grp(() => {
        S.prism("y", by - 4.5, by + 4.5, [[bx - 3.5, bz], [bx + 3.5, bz], [bx + 8, bz + 10], [bx + 6, bz + 12], [bx - 6, bz + 12], [bx - 8, bz + 10]], iron, (x, y, z, nx, ny) => (z < bz + 3.4 && z > bz + 2 ? flat("#3a3c52") : Math.abs(x - bx + (z - bz) * 0.45 + 1.5) < 0.9 && ny > 0.5 ? ironL : null));
      }, true);
      S.hard(() => {
        S.cyl(bx, by, bz + 12, bz + 15, 4.4, 3.6, ironL);
      });
    });
    S.rot(mul(Rz(-Math.PI / 4), mul(Ry(-0.42), Rz(Math.PI / 4))), [bx, by, bz + 13], null, () => {
      S.grp(() => {
        S.cyl(bx, by, bz + 14, bz + 27, 2.4, 3, handle);
        S.cyl(bx, by, bz + 27, bz + 31, 3, 3.6, handle);
        S.ell(bx, by, bz + 31, 3.6, 3.6, 2.6, handle);
      }, true);
      S.line([bx - 1, by + 2.8, bz + 16], [bx - 1.4, by + 3.4, bz + 27], handle[3], 3);
    });
    // 打撃の火花
    const p = S.scr([bx, by + 3, 18]);
    if (c >= 12) {
      const k = c - 12;
      for (const [dx, dy] of [[-1, -0.5], [1, -0.4], [-0.9, 0.3], [1, 0.45], [-0.3, -1]]) {
        const x0 = p[0] + dx * (7 + k * 2), y0 = p[1] + dy * (6 + k * 2);
        S.seg(x0, y0, x0 + dx * (3 - k * 0.5), y0 + dy * (3 - k * 0.5), hx(k < 2 ? "#fff2a0" : "#ffa028"));
      }
      if (k < 3) S.spark(p[0] - 5, p[1], 3 - k, hx("#ffc83c"));
    }
    S.twinkle(f, 2, 37, 14, ironL[3]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return cooper_hoop_driver_iso;
},
function(){
const char_globe_map_maker_iso = (() => {
  // 地球儀へ世界地図を貼る地球儀職人　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 53;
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

  const coat = ramp("#f0f2f8", 0.45), coatD = ramp("#c4c9dc", 0.45), skin = ramp("#ffc49a", 0.4), hair = ramp("#e4e6ee", 0.45), sea = ramp("#2a8ad8", 0.55), land = ramp("#5cb446", 0.5), sand = ramp("#e8c87a", 0.45), brass = ramp("#e0a82c", 0.55), wood = ramp("#9a5e30", 0.55), paper = ramp("#f8e8b8", 0.3), tie = ramp("#b83838", 0.5), pants = ramp("#4a4a68", 0.5);
  function build(f, S, a) {
    const spin = f / 48 * TAU, hand = Math.sin(a * 2), bob = Math.round(Math.sin(a * 2) * 0.6);
    // 作業台
    S.box(0, 0, 2, 16.8, 16.8, 2, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && (x + 40) % 7 < 0.8 ? ramp("#80491f", 0.5) : null));
    // 老職人（奥の左側）
    const px = -10, py = 7;
    S.grp(() => {
      S.cyl(px, py, 4, 9, 7, 7.6, pants);
      S.cyl(px, py, 8, 27, 9, 5.8, coat);
    }, true);
    S.hard(() => S.rot(Rz(-Math.PI / 4), [px, py, 20], null, () => {
      S.prism("y", py + 6.4, py + 7.4, [[px - 2.6, 26], [px + 2.6, 26], [px, 20]], tie);
    }));
    const hz = 34 + bob;
    S.grp(() => S.ell(px, py, hz, 7.6, 7.6, 7.8, skin), true);
    // 白髪と口ひげ
    S.grp(() => {
      S.ell(px - 1, py - 1, hz + 3, 8, 8, 6, hair, null, hz + 3, 99);
      for (const [x, y, z, r] of [[-7, 2, 0, 4], [2, -7, 0, 4], [-5, -5, 1, 5.5]]) S.ball([px + x, py + y, hz + z], r, hair);
    }, true);
    S.hard(() => S.ell(px + 5, py + 5, hz - 4.4, 3, 3, 2.4, hair));
    S.stamp([px + 7.4, py + 4, hz + 0.6], [".ggg.ggg.", "g.k.g.k.g", "g...g...g", ".ggg.ggg."], { g: brass[0], k: OUT }, 9);
    S.stamp([px + 6.4, py + 6, hz - 2], ["ss", "ss"], { s: skin[1] }, 7);
    // 台座と地球儀
    const gx = 8, gy = -5, gz = 24, R = 13;
    S.grp(() => {
      S.cyl(gx, gy, 4, 6.5, 8.5, 7, wood);
      S.cyl(gx, gy, 6.5, 12, 2, 2, brass);
    }, true);
    const world = (x, y, z) => {
      const dx = x - gx, dy = y - gy, dz = z - gz, lon = Math.atan2(dy, dx) - spin, lat = Math.asin(Math.max(-1, Math.min(1, dz / R)));
      const n = Math.sin(lon * 2 + Math.sin(lat * 3) * 1.6) + Math.sin(lat * 4 + lon) * 0.7 + Math.sin(lon * 5 - lat * 5) * 0.35;
      if (Math.abs(lat) > 1.2) return coat;
      if (n > 0.65) return n > 1.3 ? sand : land;
      if (Math.abs(((lon / (TAU / 8)) % 1 + 1) % 1 - 0.5) > 0.465 || Math.abs(lat) < 0.04) return ramp("#5cb0ec", 0.5);
      return null;
    };
    S.grp(() => S.ell(gx, gy, gz, R, R, R, sea, world), true);
    S.hard(() => {
      const arc = [];
      for (let i = 0; i <= 12; i++) { const g = -Math.PI / 2 + i / 12 * Math.PI; arc.push([gx + Math.cos(g) * (R + 1.8) * 0.71, gy - Math.cos(g) * (R + 1.8) * 0.71, gz + Math.sin(g) * (R + 1.8)]); }
      S.tube(arc, 1.1, 1.1, brass);
      S.ball([gx, gy, gz + R + 2], 2, brass);
    });
    // 腕と細長い地図片
    const hx1 = 1 + hand * 1.2, hy1 = 9 - hand * 1.5, hz1 = 26 + hand * 2;
    S.tube([[px - 1, py + 7, 24], [px + 6, py + 9, 18], [hx1, hy1, hz1 - 3]], 2.8, 2.2, coat, null, true);
    S.tube([[px + 6, py - 4, 25], [px + 10, py - 4, 26], [gx - 9, gy + 6, 31 + hand]], 2.6, 2, coatD, null, true);
    S.hard(() => {
      S.rot(mul(Rz(-Math.PI / 4), mul(Ry(-0.5), Rz(Math.PI / 4))), [3, 8, 27], null, () => {
        S.prism("y", 7.4, 8.4, [[1.6, 17], [4.4, 17], [5.4, 24], [4.4, 32], [3, 36], [1.6, 32], [0.6, 24]], paper, (x, y, z) => ((z + 40) % 5 < 1.6 && Math.abs(x - 3) < 1.6 ? land : null));
      });
      S.ball([hx1 + 1, hy1 + 1, hz1 - 2], 2.4, skin);
      S.ball([gx - 8.4, gy + 7, 31.5 + hand], 2.2, skin);
    });
    S.twinkle(f, 10, 55, 26, hx("#bfe6ff"));
    S.twinkle(f, 34, 62, 40, hx("#ffe66d"));
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return char_globe_map_maker_iso;
},
function(){
const dental_amalgam_capsule_iso = (() => {
  // 歯科材料を混ぜる小さな混合カプセル　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 49;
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

  const white = ramp("#f4f6fc", 0.45), aqua = ramp("#35c0e8", 0.55), aquaD = ramp("#1a84b8", 0.5), silver = ramp("#c0c8da", 0.6), base = ramp("#7e88a6", 0.55), baseL = ramp("#e4e8f4", 0.4), dark = ramp("#3a3a52", 0.4), teal = ramp("#4ad8a8", 0.4);
  function build(f, S, a) {
    const sh = [0, 3, 0, -3][f % 4] * (f % 24 < 18 ? 1 : 0.34);
    const amp = Math.round(sh);
    // 混合器の台
    S.box(0, 0, 4, 15, 17, 4, base, (x, y, z, nx, ny, nz) => (z > 6 && nz < 0.5 ? baseL : null));
    S.box(0, -6, 9, 12, 9, 1.4, baseL);
    S.stamp([7, 17.2, 4.5], ["ooooo", "ooooo"], { o: dark[2] }, 4);
    S.hard(() => S.ball([-8, 17, 4.5], 1.7, f % 12 < 6 ? teal : dark));
    // 支えの二本腕
    for (const y of [-12, 12]) S.hard(() => {
      S.rod([-3, y * 0.55, 9], [0, y * 1.25 + amp * 0.6, 27], 2.4, 2, silver);
      S.ell(0, y * 1.25 + amp * 0.6, 28, 3.2, 2.4, 3.6, silver);
    });
    // 左右に高速で振れるカプセル（軸は画面の左右方向）
    S.face([0, 0, 0], () => {
      const cx = amp, cz = 29;
      S.grp(() => {
        S.rod([cx + 1, 0, cz], [cx + 13, 0, cz], 10.5, 10.5, aqua, (x, y, z) => (Math.abs(z - 2) < 0.8 || Math.abs(z - 5) < 0.8 ? aquaD : null));
        S.ell(cx + 13, 0, cz, 6, 10.5, 10.5, aqua);
      }, true);
      S.hard(() => S.rod([cx - 1, 0, cz], [cx + 2, 0, cz], 11.6, 11.6, silver));
      S.grp(() => {
        S.rod([cx - 13, 0, cz], [cx - 1, 0, cz], 10.5, 10.5, white);
        S.ell(cx - 13, 0, cz, 6, 10.5, 10.5, white);
      }, true);
      // 内部が見える丸窓と跳ねる銀粒
      const wx = cx - 8;
      S.hard(() => {
        S.ell(wx, 9.4, cz, 7.4, 2.2, 7.4, aquaD);
        S.ell(wx, 10.6, cz, 6, 1.8, 6, dark);
      });
      for (let i = 0; i < 6; i++) {
        const g = i * 2.3 + f * (1.3 + (i % 3) * 0.4), r = 1.4 + (i % 3) * 1.3;
        const x = wx + Math.cos(g) * r, z = cz + Math.sin(g * 1.3) * r;
        S.hard(() => S.ball([x, 12.6, z], 1.6, silver));
        S.stamp([x - 0.5, 14.4, z + 0.7], ["w"], { w: WHITE }, 4);
      }
      S.line([cx + 3, 10.6, cz + 5], [cx + 14, 10.6, cz + 5], white[4], 4);
    });
    // 振動線と星光
    const col = hx("#5a78c0"), col2 = hx("#9ab0e4");
    const wide = f % 4 < 2 ? 0 : 1;
    for (const s of [-1, 1]) {
      const x = 40 + s * 31 + s * wide, y = 21;
      S.arc(x - s * 5, y, 5, 8, s > 0 ? -0.7 : Math.PI - 0.7, s > 0 ? 0.7 : Math.PI + 0.7, col);
      S.arc(x - s * 2, y, 5, 11, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6, col2);
    }
    S.twinkle(f, 2, 20, 9, hx("#ffe66d"));
    S.twinkle(f, 18, 58, 8, hx("#8fe4ff"));
    S.twinkle(f, 34, 66, 40, hx("#ffe66d"));
    S.twinkle(f, 26, 12, 38, hx("#8fe4ff"));
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return dental_amalgam_capsule_iso;
},
function(){
const chuck_a_luck_cage_iso = (() => {
  // 砂時計金網で回る鳥籠サイコロ　12fps・48コマ（アイソメトリック立体）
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

  const brass = ramp("#e8ae28", 0.6), brassL = ramp("#ffd458", 0.5), wood = ramp("#a85c2c", 0.55), felt = ramp("#2c8a5a", 0.5), red = ramp("#e03038", 0.5), blue = ramp("#2e78e0", 0.5), white = ramp("#f4f2ea", 0.35);
  function build(f, S, a) {
    // 前半でくるんと一回転し、後半はサイコロが落ち着いて弾む
    const t = f / 48, k = Math.min(1, t / 0.7), turn = (k - Math.sin(k * TAU) / TAU) * TAU;
    S.face([0, 0, 0], () => {
      S.box(0, 0, 3, 22.5, 11, 3, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x) < 20 && Math.abs(y) < 8.5 ? felt : z > 4.6 ? brass : null));
      const cz = 30;
      for (const s of [-1, 1]) {
        S.hard(() => {
          S.rod([s * 20, 0, 6], [s * 20, 0, cz + 3], 2.1, 1.8, brass);
          S.cyl(s * 20, 0, 6, 8, 3.6, 3, brassL);
          S.ball([s * 20, 0, cz + 4], 3, brassL);
          S.rod([s * 20, 0, cz], [s * 14, 0, cz], 1.2, 1.2, brass);
        });
      }
      // 砂時計形の金網かご（支柱の軸まわりに回る）
      S.rot(Rx(turn), [0, 0, cz], null, () => {
        const ring = (z, r, th, mat) => {
          const pts = [];
          for (let i = 0; i <= 16; i++) { const g = i / 16 * TAU; pts.push([Math.cos(g) * r, Math.sin(g) * r, z]); }
          S.tube(pts, th, th, mat);
        };
        S.hard(() => {
          for (const s of [-1, 1]) {
            ring(cz + s * 20, 13, 1.3, brassL);
            
          }
          ring(cz, 6, 1.1, brassL);
          for (let i = 0; i < 6; i++) {
            const g = i / 6 * TAU + 0.5, p = (r, z) => [Math.cos(g) * r, Math.sin(g) * r, z];
            S.rod(p(13, cz - 20), p(6, cz), 0.7, 0.7, brass);
            S.rod(p(6, cz), p(13, cz + 20), 0.7, 0.7, brass);
          }
          for (const s of [-1, 1]) S.rod([s * 6, 0, cz], [s * 14, 0, cz], 1.3, 1.3, brass);
        });
      });
      // 三個の色サイコロ
      const jump = (ph) => Math.abs(Math.sin(t * TAU * 3 + ph));
      [[-6.5, red, 0], [0.5, white, 1.3], [7, blue, 2.5]].forEach(([x, mat, ph], i) => {
        const fly = k < 1 ? Math.sin(k * Math.PI) : 0;
        const z = 14.6 + jump(ph) * (3 + fly * 5) + fly * (7 + i * 5);
        const M = mul(Rz(a * (i + 1) + ph), Rx(a * (i === 1 ? -2 : 2) + ph * 0.3));
        const pip = i === 1 ? red : white;
        const face = (px, py, pz, nx, ny, nz) => {
          const lx = px - x, ly = py - 3, lz = pz - z;
          const u = Math.abs(nx) > 0.5 ? ly : lx, v = Math.abs(nz) > 0.5 ? ly : lz;
          if (Math.abs(nz) > 0.5) return Math.hypot(u, v) < 1.3 ? pip : null;
          if (Math.abs(nx) > 0.5) return Math.hypot(u - 1.6, v - 1.6) < 1.1 || Math.hypot(u + 1.6, v + 1.6) < 1.1 ? pip : null;
          return Math.hypot(u, v) < 1.1 || Math.hypot(u - 2, v - 2) < 1.1 || Math.hypot(u + 2, v + 2) < 1.1 ? pip : null;
        };
        S.rot(M, [x, 3, z], null, () => S.hard(() => S.box(x, 3, z, 3.6, 3.6, 3.6, mat, face)));
      });
    });
    S.twinkle(f, 34, 27, 12, brassL[3]);
    S.twinkle(f, 40, 58, 52, brassL[3]);
    if (k < 1 && k > 0.2) { S.arc(40, 36, 20, 24, -1.1, -0.3, hx("#8a93c0")); S.arc(40, 36, 20, 24, 2.05, 2.85, hx("#8a93c0")); }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return chuck_a_luck_cage_iso;
},
function(){
const electric_salad_spinner_iso = (() => {
  // ボタンで野菜の水を切る電動水切り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false, unders = [];
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    under(fn, edge) { unders.push([fn, edge || OUT]); },
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1, n = 36;
      for (let i = 0; i < n; i++) {
        const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
        S.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], c, tol);
      }
    },
    bar(p, q, w, z0, z1, mat, pat) { // 2点を結ぶ水平な角材
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      prism(0, z0, z1, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], mat, pat);
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; unders = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of unders) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const c = u[0](x, y);
        if (c) { const i = y * size + x; col[i] = c; lin[i] = u[1]; dep[i] = -1e8; oid[i] = -1; }
      }
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
OX = 42; OY = 60;
const white = ramp("#e9edf4", 0.4), orange = ramp("#ff9430"), basket = ramp("#4fae5c"), basketD = ramp("#2c7a48");
const leafA = ramp("#8fd63c"), leafB = ramp("#c4ee5e", 0.4), leafC = ramp("#55b535"), grey = ramp("#b9c4d6");
const glass = hx("#cdeef6"), glass2 = hx("#e8fbfd"), glassD = hx("#a4d3e6"), edge = hx("#5f86a8"), shine = hx("#ffffff"), drop = hx("#8fdcff");
function build(t, S) {
  const a = t / 48 * TAU * 3;
  // 透明ボウルの奥側
  S.under((x, y) => {
    const u = x + 0.5 - OX, top = OY - 33, bot = OY - 5;
    const h = (y + 0.5 - top) / (bot - top);
    const rx = 28 - 7 * Math.max(0, Math.min(1, h)), k = 1 - (u / rx) * (u / rx);
    if (k <= 0) return 0;
    if (y + 0.5 < top - Math.sqrt(k) * rx / 2 || y + 0.5 > bot + Math.sqrt(k) * rx / 2) return 0;
    if (u < -rx + 6) return glass2;
    return u > rx - 7 ? glassD : glass;
  }, edge);
  S.cyl(0, 0, 0, 4, 16, 17, grey);
  S.tube(0, 0, 4, 15, 12, 14.5, 1.6, 6, basket, (x, y, z, inside) => {
    if (inside) return basketD;
    if (z > 13) return basket;
    const k = ((Math.atan2(y, x) - a) / (TAU / 14) % 1 + 1) % 1;
    return k < 0.4 && z > 6 ? basketD : basket;
  });
  const leaves = [[0, 0, 28, 8, leafB], [9.5, 0.2, 21, 7, leafA], [9.5, 1.5, 20, 7, leafC], [9.5, 2.6, 23, 6.5, leafA], [9.5, 3.8, 20, 7, leafB], [9.5, 5.1, 23, 6.5, leafC], [5, 0.9, 26, 6, leafA], [5, 4.4, 26, 6, leafC]];
  for (const [r, p, z, s, m] of leaves) {
    const x = Math.cos(p + a) * r, y = Math.sin(p + a) * r;
    S.ell(x, y, z, s, s * 0.85, s * 0.6, m, (lx, ly, lz) => Math.abs((lx - x) - (ly - y)) < 0.8 && lz > z ? leafB : m);
  }
  // 白い蓋とボタン
  S.line_(() => {
    S.cyl(0, 0, 35, 38, 19, 19, white, (x, y, z) => z < 36.2 ? grey : white);
    S.ell(0, 0, 38, 13, 13, 2.6, white);
  });
  const press = t % 24 < 4 ? 1 : 0;
  S.line_(() => S.cyl(0, 0, 40, 44 - press, 5.5, 5, orange));
  // ガラスの反射と縁
  const c = Math.SQRT1_2;
  for (const s of [-1, 1]) S.line([20 * c * s, -20 * c * s, 34], [16 * c * s, -16 * c * s, 4], edge, 60);
  S.ring(0, 0, 4, 16.5, edge, 2, -0.8, 2.4);
  S.line([3, 19, 31], [2, 16.6, 9], shine, 60);
  S.line([6, 18, 30], [5.6, 17.4, 24], shine, 60);
  S.line([18, 7, 30], [16.4, 6, 14], glass2, 60);
  // はじける水滴
  [[-0.3, 24], [0.5, 12], [1.2, 19], [1.9, 9], [2.3, 22], [0.1, 17]].forEach(([p, z], i) => {
    const k = (t + i * 5) % 12;
    if (k > 7) return;
    const q = p + k * 0.04, x = Math.cos(q) * 20, y = Math.sin(q) * 20;
    S.line([x, y, z - k * 0.3], [x, y, z - k * 0.3 - 1.5], drop, 60);
    S.glint([x, y, z - k * 0.3], shine);
    if (k < 3) S.star([x * 1.04, y * 1.04, z], k + 1, drop);
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_salad_spinner_iso;
},
function(){
const wooden_pantograph_arm_iso = (() => {
  // 絵を拡大複写する菱形リンク写図器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false, unders = [];
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    under(fn, edge) { unders.push([fn, edge || OUT]); },
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1, n = 36;
      for (let i = 0; i < n; i++) {
        const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
        S.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], c, tol);
      }
    },
    bar(p, q, w, z0, z1, mat, pat) { // 2点を結ぶ水平な角材
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      prism(0, z0, z1, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], mat, pat);
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; unders = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of unders) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const c = u[0](x, y);
        if (c) { const i = y * size + x; col[i] = c; lin[i] = u[1]; dep[i] = -1e8; oid[i] = -1; }
      }
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
OX = 41; OY = 46;
const wood = ramp("#e8bd7c", 0.45), woodD = ramp("#cf9a58", 0.5), brass = ramp("#e8b02c"), red = ramp("#dc3a38"), black = ramp("#45405c");
const paper = ramp("#f6f0e0", 0.25), tip = ramp("#f4d2a0"), pink = ramp("#ff9fb0"), trace = hx("#d8343c"), guide = hx("#b9b2cc");
const P = (s, d) => [(s + d) * Math.SQRT1_2, (d - s) * Math.SQRT1_2];
function build(t, S) {
  const L = 14.5, th = 0.66 + 0.2 * Math.sin(t / 48 * TAU), c = Math.cos(th), sn = Math.sin(th);
  const A = [-18, -2], B = [A[0] + L * c, A[1] + L * sn * 1.25], C = [A[0] + L * c, A[1] - L * sn * 1.25];
  const D = [A[0] + 2 * L * c, A[1]];
  const E = [D[0] + 9 * c, D[1] + 9 * sn * 1.25];
  const paperPts = [P(-1, -13), P(22, -13), P(22, 20), P(-1, 20)];
  S.vpr(-2, 0, paperPts, paper);
  // 鉛筆が描く弧
  const at = v => { const k = Math.cos(v), m = Math.sin(v); return P(-18 + 2 * L * k + 9 * k, -2 + 9 * m * 1.25); };
  for (let i = 0; i < 14; i++) {
    const p = at(0.46 + i * 0.4 / 14), q = at(0.46 + (i + 1) * 0.4 / 14);
    S.line([p[0] + 1, p[1] + 1, 0.4], [q[0] + 1, q[1] + 1, 0.4], trace, 2);
    S.line([p[0] + 1.6, p[1] + 1.6, 0.4], [q[0] + 1.6, q[1] + 1.6, 0.4], trace, 2);
  }
  const arm = (p, q, z, m, ext) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    const a = P(p[0] - ux * 2.5, p[1] - uy * 2.5), b = P(q[0] + ux * (ext || 2.5), q[1] + uy * (ext || 2.5));
    S.line_(() => S.bar(a, b, 2, z, z + 2.6, m, (x, y, zz, i, nz) => nz > 0.5 && ((x * 2 + y * 5 + 200) % 13) < 1.5 ? woodD : m));
  };
  arm(A, C, 3, woodD);
  arm(B, D, 3, woodD);
  arm(A, B, 6, wood);
  arm(C, E, 6, wood);
  // 固定おもりと真鍮ピン
  const a = P(A[0], A[1]);
  S.line_(() => { S.cyl(a[0], a[1], 0, 6, 5.5, 5, black); S.ell(a[0], a[1], 6, 5, 5, 2.5, black); });
  S.line_(() => { for (const [p, z] of [[A, 10], [B, 9.5], [C, 9.5], [D, 9]]) { const w = P(p[0], p[1]); S.ell(w[0], w[1], z, 2.2, 2.2, 1.8, brass); } });
  S.glint([a[0], a[1], 11], null, -2, -1);
  // 赤鉛筆
  const e = P(E[0], E[1]);
  S.line_(() => {
    S.cyl(e[0], e[1], 0.5, 2.5, 0.4, 1.2, black);
    S.cyl(e[0], e[1], 2.5, 7, 1.2, 3.4, tip);
    S.cyl(e[0], e[1], 7, 23, 3.4, 3.4, red, (x, y) => (x - e[0]) - (y - e[1]) > -0.6 && (x - e[0]) - (y - e[1]) < 0.8 ? paper : red);
    S.cyl(e[0], e[1], 23, 25, 3.6, 3.6, brass);
    S.cyl(e[0], e[1], 25, 28, 3.4, 3.4, pink);
  });
  S.tw(t, 6, [e[0], e[1], 20]);
  S.tw(t, 30, [P(B[0], B[1])[0], P(B[0], B[1])[1], 11]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_pantograph_arm_iso;
},
function(){
const vintage_luggage_rack_iso = (() => {
  // 宿で鞄を乗せる布帯の折りたたみ荷物台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false, unders = [];
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    under(fn, edge) { unders.push([fn, edge || OUT]); },
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1, n = 36;
      for (let i = 0; i < n; i++) {
        const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
        S.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], c, tol);
      }
    },
    bar(p, q, w, z0, z1, mat, pat) { // 2点を結ぶ水平な角材
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      prism(0, z0, z1, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], mat, pat);
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; unders = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of unders) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const c = u[0](x, y);
        if (c) { const i = y * size + x; col[i] = c; lin[i] = u[1]; dep[i] = -1e8; oid[i] = -1; }
      }
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
OX = 41; OY = 55;
const wood = ramp("#c57a30", 0.55), woodD = ramp("#98551f", 0.55), belt = ramp("#c9303a", 0.5), stripe = ramp("#f2d9b0", 0.4), beltD = ramp("#8c1f36"), brass = ramp("#f0c040");
function build(t, S) {
  const sag = 3.2 + 1.8 * Math.sin(t / 48 * TAU * 2);
  const leg = (y, x0, x1, m) => S.ypr(y - 1.6, y + 1.6, [[x0 - 2.6, 0], [x0 + 2.6, 0], [x1 + 2.6, 24], [x1 - 2.6, 24]], m, (x, yy, z) => ((z * 3 + x * 0.6 + 90) % 11) < 1.2 ? woodD : m);
  // 奥の脚
  S.line_(() => { leg(-16, 14, -14, woodD); leg(-13, -14, 14, woodD); });
  S.bar([-12, -13], [-12, 12], 1.2, 5, 7.4, woodD);
  S.bar([12, -13], [12, 12], 1.2, 5, 7.4, woodD);
  S.line_(() => S.box(0, -14, 25.5, 17.5, 2.3, 2, wood));
  // たわむ布ベルト3本
  for (const cx of [-12, 0, 12]) {
    S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const y0 = -13 + i * 26 / 12, y1 = y0 + 26 / 12, m = (y0 + y1) / 26, z = 28.4 - sag * (1 - m * m);
        S.box(cx, (y0 + y1) / 2, z, 4.6, 26 / 24 + 0.15, 0.9, belt, (x) => {
          const u = Math.abs(x - cx);
          return u < 0.9 ? stripe : u > 3.2 ? beltD : belt;
        });
      }
    }, true);
  }
  S.line_(() => { leg(13, 14, -14, woodD); leg(16, -14, 14, wood); });
  S.line_(() => S.box(0, 14, 26, 17.5, 2.3, 2, wood, (x, y, z) => z > 27.3 && Math.abs(x) < 15.5 && ((x + 40) % 9) < 2 ? woodD : wood));
  // 真鍮の鋲
  S.line_(() => {
    for (const x of [-15, 15]) { S.ell(x, 17.2, 26, 1.8, 1.8, 1.8, brass); S.ell(x, -14, 28.4, 1.8, 1.8, 1.2, brass); }
    S.ell(0, 18.4, 12, 2.4, 2.4, 2.4, brass);
  });
  S.tw(t, 4, [-15, 18, 27]);
  S.tw(t, 20, [0, 19, 13]);
  S.tw(t, 36, [15, 18, 27]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vintage_luggage_rack_iso;
},
function(){
const portable_ph_probe_meter_iso = (() => {
  // 細い棒センサーで測る携帯酸性度計　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false, unders = [];
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    under(fn, edge) { unders.push([fn, edge || OUT]); },
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1, n = 36;
      for (let i = 0; i < n; i++) {
        const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
        S.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], c, tol);
      }
    },
    bar(p, q, w, z0, z1, mat, pat) { // 2点を結ぶ水平な角材
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      prism(0, z0, z1, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], mat, pat);
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; unders = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of unders) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const c = u[0](x, y);
        if (c) { const i = y * size + x; col[i] = c; lin[i] = u[1]; dep[i] = -1e8; oid[i] = -1; }
      }
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
OX = 37; OY = 62;
const blue = ramp("#2f86e0", 0.55), navy = ramp("#274a8c"), white = ramp("#e8eef6", 0.4), glassR = ramp("#c4eef8", 0.35), water = ramp("#48c4f0", 0.45);
const cable = ramp("#3c3a58"), orange = ramp("#ff9a34"), scrBg = flat("#123c3c"), scrG = flat("#45f08a"), scrD = flat("#1f6a55"), scrL = flat("#c8ffd8");
function build(t, S) {
  const bob = Math.round(2.2 * (0.5 - 0.5 * Math.cos(t / 48 * TAU * 2)) * 2) / 2;
  const bx = -8, by = 8, px = 10, py = -10;
  const face = (x, y, z) => {
    if (y < by + 5.6) return z > 36 || z < 4 ? navy : blue;
    const u = x - bx;
    if (z > 19 && z < 35 && Math.abs(u) < 7.5) {
      if (z > 33.6 || z < 20.4 || Math.abs(u) > 6.2) return navy;
      for (let k = 0; k < 4; k++) {
        const cu = -4.2 + k * 2.8, lv = 22.5 + (k + 1) * 1.8 + 2.4 * Math.sin(t / 48 * TAU * 2 - k * 0.9);
        if (Math.abs(u - cu) < 1 && z > 21.5 && z < lv) return z > lv - 1.2 ? scrL : scrG;
      }
      return (z % 4) < 0.9 ? scrD : scrBg;
    }
    if (z > 11 && z < 15.5) for (const c of [-5, 0, 5]) if (Math.hypot(u - c, z - 13.2) < 2) return c === 5 ? orange : white;
    if (z > 5 && z < 8 && Math.abs(u) < 5) return white;
    return blue;
  };
  S.box(bx, by, 20, 9, 6, 19, blue, face);
  S.box(bx, by, 40, 7, 4.6, 1.5, navy);
  // 雫
  const rip = (t % 12) * 0.5;
  S.line_(() => S.oval(px, py, 0, 2.6, 10, 10, water, (x, y, z, i, nz) => {
    if (nz < 0.5) return water;
    const d = Math.hypot(x - px, y - py);
    return Math.abs(d - 3 - rip) < 0.6 && bob > 0.5 ? white : water;
  }));
  S.line_(() => {
    const z0 = 4.5 - bob;
    S.ell(px, py, z0 + 2.5, 3.4, 3.4, 3.4, glassR);
    S.cyl(px, py, z0 + 4, z0 + 24, 2.6, 2.6, glassR, (x, y, z) => (x - px) - (y - py) < -1.6 ? white : (z - z0) < 12 && Math.abs((x - px) - (y - py)) < 0.8 ? cable : glassR);
    S.cyl(px, py, z0 + 24, z0 + 33, 4, 4, blue, (x, y, z) => z - z0 > 29 && z - z0 < 30.6 ? white : blue);
    S.cyl(px, py, z0 + 33, z0 + 36, 2.4, 1.8, navy);
  });
  // コード
  const a = [bx + 1, by, 41], b = [bx + 4, by - 4, 54], c = [px - 3, py + 3, 52], d = [px, py, 40 - bob];
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const s = i / 20, r = 1 - s;
    pts.push([0, 1, 2].map(k => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]));
  }
  S.chain(pts, 1.5, 1.5, cable);
  S.glint([px, py, 5.5 - bob], null, -2, -1);
  if (bob > 1.6) { S.line([px - 8, py + 8, 3], [px - 9, py + 9, 6], water[3], 20); S.line([px + 8, py - 8, 3], [px + 9, py - 9, 6], water[3], 20); }
  S.tw(t, 10, [bx - 7, by + 6, 37]);
  S.tw(t, 34, [px - 6, py + 6, 4]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return portable_ph_probe_meter_iso;
},
function(){
const pneumatic_trash_chute_iso = (() => {
  // 地下へ吸い込む銀色の街角ごみ投入柱　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, MIRROR = false, K = 1; // K：画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false, unders = [];
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺から平面を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const S = {
    // world = M * local + t（pivotを中心に回す）
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; }, // 手前の部品に輪郭線を付ける
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は yz
    oval(cx, cy, z0, z1, rx, ry, mat, pat) {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // 器：外側の円すい台に、厚みwの壁と高さzfの中身（底）を持たせる
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・手足・しっぽ）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 表面に貼る小さなドット絵（目・口など）。手前の部品に隠れる
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 4 : tol), rows, pal]); },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    tw(f, at, p, c) { const t = (f - at + 48) % 48; if (t < 8) S.star(p, [0, 1, 2, 3, 3, 2, 1, 0][t], c); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    under(fn, edge) { unders.push([fn, edge || OUT]); },
    ring(cx, cy, z, r, c, tol, a0, a1) {
      const s0 = a0 === undefined ? 0 : a0, s1 = a1 === undefined ? Math.PI * 2 : a1, n = 36;
      for (let i = 0; i < n; i++) {
        const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n;
        S.line([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z], c, tol);
      }
    },
    bar(p, q, w, z0, z1, mat, pat) { // 2点を結ぶ水平な角材
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w;
      prism(0, z0, z1, [[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], mat, pat);
    },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) { // 器の内側
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; mist = []; unders = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const u of unders) {
      for (let y = 2; y < size - 2; y++) for (let x = 2; x < size - 2; x++) {
        const c = u[0](x, y);
        if (c) { const i = y * size + x; col[i] = c; lin[i] = u[1]; dep[i] = -1e8; oid[i] = -1; }
      }
    }
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75; // これより手前が描かれた点は計算を省く
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線を入れる
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    if (MIRROR) {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) px[y * size + x] = buf[y * size + size - 1 - x];
    } else px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const TAU = Math.PI * 2;
OX = 40; OY = 56; K = 0.86;
const silver = ramp("#b8c8de", 0.55), steel = ramp("#7f8cab", 0.5), pave = ramp("#b7b0b8", 0.4), paveD = ramp("#948c9c"), dark = ramp("#2a2a48");
const teal = ramp("#27b8b0"), yellow = ramp("#ffc93c"), coral = ramp("#f26a52"), shine = flat("#f4fbff"), blueA = flat("#3fb8ff"), blueB = flat("#c4f4ff");
function build(t, S) {
  const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 34 ? 1 : t < 42 ? (42 - t) / 8 : 0;
  S.box(0, 0, -3, 16.5, 16.5, 3, pave, (x, y, z, i, nz) => nz > 0.5 ? ((Math.abs(x) < 0.6 || Math.abs(y) < 0.6 || Math.abs(x - 11) < 0.6 || Math.abs(y - 11) < 0.6) ? paveD : pave) : paveD);
  S.line_(() => S.cyl(0, 0, 0, 3, 13, 12, steel));
  const body = (x, y, z) => {
    if (z > 7 && z < 10) return teal;
    if (z > 11.4 && z < 13.4) return yellow;
    if (z > 14.8 && z < 16.2) return coral;
    const u = (x - y) / 1.414;
    return u > -8 && u < -5.6 ? shine : silver;
  };
  S.cyl(0, 0, 3, 24, 11, 11, silver, body);
  // 斜めに突き出た投入口
  const tilt = -0.62, P0 = [0, 0, 24], M = Rx(tilt);
  S.rot(M, P0);
  S.line_(() => {
    S.cyl(0, 0, 23, 35, 12.5, 12.5, silver, (x, y, z, i, nz) => {
      if (nz > 0.5 && z > 34.5) {
        const d = Math.hypot(x, y);
        if (d < 7) return d > 5.4 ? (t % 12 < 6 ? blueB : blueA) : dark;
        return d < 9.6 ? steel : silver;
      }
      if (z < 25) return steel;
      const u = (x - y) / 1.414;
      return u > -9 && u < -6.6 ? shine : silver;
    });
  });
  S.end();
  // 後ろの蝶番で開くふた
  const h = [0, -9, 36];
  const w = [0, P0[1] + M[4] * (h[1] - P0[1]) + M[5] * (h[2] - P0[2]), P0[2] + M[7] * (h[1] - P0[1]) + M[8] * (h[2] - P0[2])];
  S.rot(Rx(tilt + open * 1.75), h, [w[0] - h[0], w[1] - h[1], w[2] - h[2]]);
  S.line_(() => {
    S.cyl(0, 0, 35.6, 38, 9.2, 9.2, silver, (x, y, z, i, nz) => Math.abs(nz) > 0.5 && Math.hypot(x, y) > 7 ? steel : silver);
    if (open < 0.4) S.ell(0, 3, 38.4, 2.6, 2.6, 1.4, blueA);
  });
  S.end();
  // 正面の青い表示灯
  const on = t % 24 < 14;
  S.line_(() => S.ell(7.9, 7.9, 20, 2.6, 2.6, 2.6, on ? blueA : steel));
  if (on) S.glint([8.9, 8.9, 21], null, -1, -1);
  if (open >= 1) for (let i = 0; i < 3; i++) {
    const k = (t + i * 4) % 12, z = 58 - k * 1.3;
    S.line([(i - 1) * 7 - 1, 9 + (1 - i) * 3, z + 3], [(i - 1) * 5 - 1, 10 + (1 - i) * 2, z], blueA[0], 60);
  }
  S.tw(t, 2, [-9, 9, 22]);
  S.tw(t, 44, [13, -5, 30]);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pneumatic_trash_chute_iso;
}
]);
