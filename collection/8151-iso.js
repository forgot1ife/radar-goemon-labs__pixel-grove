window.pixelBatch("8151-iso",[
function(){
const victorian_fainting_couch_iso = (() => {
  // 片側背もたれが優雅に巻く長椅子　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 56;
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

  const velvet = ramp("#bd1f45", 0.56), vdeep = ramp("#8f1234", 0.55), wood = ramp("#8a4a24", 0.55), gold = ramp("#e2a83c"), sheen = ramp("#e8506c", 0.45);
  function build(f, S, a) {
    const sh = (f % 48) / 48 * 70 - 35, puff = Math.round(Math.max(0, Math.sin(a * 2)) * 2);
    // ベルベットの光沢が斜めに流れる
    const vel = (x, y, z) => { const d = x + y * 0.4 - z * 0.3 - sh; return Math.abs(d) < 2.6 ? sheen : null; };
    // 猫脚：外へふくらんで足先が丸まる
    for (const [lx, ly] of [[-19, -8], [19, -8], [-19, 8], [19, 8]]) {
      const ox = Math.sign(lx), oy = Math.sign(ly);
      S.tube([[lx, ly, 9], [lx + ox * 2, ly + oy * 1.5, 5], [lx + ox * 0.5, ly + oy * 0.5, 2]], 2.8, 1.3, wood);
      S.ell(lx + ox * 1.5, ly + oy, 1.2, 2.2, 2.2, 1.6, gold);
    }
    S.box(0, 0, 10, 22, 10, 2.6, wood, (x, y, z) => (z > 11.4 ? gold : null));
    S.grp(() => {
      S.box(0, 0, 15.5, 21.5, 9.5, 3, velvet, vel);
      S.box(0, 0, 18.8, 20, 8.2, 0.8, velvet, vel);
    }, true);
    for (const x of [-15, -8, -1, 6, 13, 19]) S.stamp([x, 9.6, 15.5], ["o"], { o: gold[3] });
    // 片側だけの背もたれと丸い巻き
    S.grp(() => {
      S.prism("y", -9.6, 9.6, [[-22, 18], [-13, 18], [-17, 24], [-18, 31], [-24, 31]], velvet, vel);
      S.rod([-22.5, -9.8, 31], [-22.5, 9.8, 31], 5.2, 5.2, velvet, vel);
    }, true);
    S.hard(() => {
      S.rod([-22.5, 9.8, 31], [-22.5, 10.6, 31], 3.6, 3.6, vdeep);
      S.ball([-22.5, 11, 31], 1.5, gold);
    });
    // 奥の低い背（木枠の曲線）
    S.grp(() => {
      S.prism("y", -10.6, -8, [[-17, 18], [8, 18], [2, 23], [-6, 25], [-15, 29]], velvet, vel);
      S.tube([[-17, -9.3, 30], [-10, -9.3, 27], [-4, -9.3, 25], [3, -9.3, 23], [9, -9.3, 19]], 1.3, 1.3, gold);
    });
    // ふっくら弾む円筒枕
    const r = 4.4 + puff * 0.25, zc = 24 + puff;
    S.grp(() => {
      S.rod([-10, -7, zc], [-10, 6.5, zc], r, r, velvet, (x, y, z) => (z > 2 && z < 3.6) || (z > 10 && z < 11.6) ? gold : null);
      S.ell(-10, 6.6, zc, r * 0.95, 1.4, r * 0.95, velvet);
    }, true);
    S.ball([-10, 8.2, zc], 1.3, gold);
    const p = S.scr([-22.5, 0, 36.5]);
    S.twinkle(f, 6, p[0], p[1], gold[4]);
    const q = S.scr([8, 8, 20]);
    S.twinkle(f, 30, q[0], q[1], sheen[3]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return victorian_fainting_couch_iso;
},
function(){
const studio_audio_patchbay_iso = (() => {
  // 銀の差し込み穴が二段並ぶ音響配線盤　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 41;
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

  const steel = ramp("#6b7088", 0.55), rack = ramp("#2c2b3a", 0.5), silver = ramp("#c4cbdc", 0.5), red = ramp("#e8333c"), yel = ramp("#ffc41f"), green = ramp("#3ee66a"), dgreen = ramp("#1f5c3c");
  const PX = [-18, -10.5, -3, 4.5, 12, 19.5], PZ = [15, 7];
  function build(f, S, a) {
    // 前面の端子穴（銀の座金と黒い穴）
    const face = (x, y, z, nx, ny) => {
      if (ny < 0.9) return null;
      for (const pz of PZ) for (const px of PX) {
        const d = Math.hypot(x - px, z - pz);
        if (d < 1.3) return flat("#0d0b14");
        if (d < 3) return (x - px) + (pz - z) < 0 ? flat("#eef2ff") : flat("#8b93ab");
      }
      return Math.abs(z - 11) < 0.6 ? steel : null;
    };
    S.box(0, 0, 11, 24, 6, 10, rack, face);
    S.box(0, -0.5, 21.6, 24, 6, 0.8, steel, (x, y) => (Math.abs(y + 1) < 2.6 && ((x + 30) % 5) < 2 ? rack : null));
    for (const s of [-1, 1]) {
      S.box(s * 25.8, 0.8, 11, 2, 6, 10.6, silver);
      for (const z of [4, 18]) S.stamp([s * 25.8, 7, z], ["oo", "ox"], { o: steel[0], x: silver[4] });
    }
    // 弧を描くパッチ線
    const cable = (i, j, mat, sag, ph) => {
      const p = [PX[i], 7, PZ[j]], q = [PX[i + 2] , 7, PZ[1 - j]];
      const w = Math.sin(a + ph) * 1.2;
      const pts = [];
      for (let n = 0; n <= 10; n++) {
        const k = n / 10, b = Math.sin(k * Math.PI);
        pts.push([p[0] + (q[0] - p[0]) * k + w * b, 8 + b * 4, p[2] + (q[2] - p[2]) * k - b * (sag + w)]);
      }
      S.tube(pts, 0.9, 0.9, mat, null, true);
      for (const e of [p, q]) {
        S.hard(() => {
          S.rod([e[0], 6, e[2]], [e[0], 9.4, e[2]], 1.7, 1.7, mat);
          S.rod([e[0], 7.2, e[2]], [e[0], 8.2, e[2]], 1.9, 1.9, silver);
        });
      }
    };
    cable(0, 0, red, 10, 0);
    cable(2, 1, yel, 11, 2.2);
    cable(3, 0, red, 6, 4.1);
    // 信号灯が順に点く
    [[0, 0], [2, 1], [3, 0], [5, 0]].forEach(([i, j], n) => {
      const on = Math.floor(f / 6) % 4 === n;
      const p = [PX[i] + 3.6, 6.2, PZ[j] + 2.4];
      S.hard(() => S.ball(p, 1.25, on ? green : dgreen));
      if (on) { const s = S.scr([p[0], p[1] + 1.4, p[2] + 0.6]); S.spark(s[0], s[1], 2, green[3]); }
    });
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return studio_audio_patchbay_iso;
},
function(){
const port_fog_bell_tower_post_iso = (() => {
  // 霧の港で鐘を鳴らす赤い霧鐘支柱　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 61;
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

  const redm = ramp("#d83a2e", 0.55), bronze = ramp("#d0963a", 0.55), patina = ramp("#f0c46a", 0.5), stone = ramp("#8d93a8", 0.5), lampOn = ramp("#ff5a46", 0.25), lampOff = ramp("#8a2230", 0.5);
  function build(f, S, a) {
    S.box(0, 0, 2.5, 15, 15, 2.5, stone, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor(x / 7.5) + Math.floor(y / 7.5)) & 1) ? ramp("#7f859c", 0.5) : null));
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      S.hard(() => S.rod([sx * 10, sy * 10, 5], [sx * 7.5, sy * 7.5, 20], 1.5, 1.4, redm));
      S.cyl(sx * 10, sy * 10, 5, 6.5, 2.5, 2.5, stone);
    }
    S.grp(() => {
      S.rod([-9.6, 9.6, 7], [7.8, 7.8, 18], 0.8, 0.8, redm);
      S.rod([9.6, 9.6, 7], [-7.8, 7.8, 18], 0.8, 0.8, redm);
      S.rod([9.6, -9.6, 7], [7.8, 7.8, 18], 0.8, 0.8, redm);
      S.rod([9.6, 9.6, 7], [7.8, -7.8, 18], 0.8, 0.8, redm);
    });
    S.box(0, 0, 21, 9.5, 9.5, 1.6, redm);
    // 鐘を吊る左右の柱と横梁
    for (const s of [-1, 1]) S.hard(() => S.rod([s * 8, -s * 8, 22], [s * 8, -s * 8, 45], 1.7, 1.7, redm));
    S.hard(() => S.rod([-9.5, 9.5, 45], [9.5, -9.5, 45], 2, 2, redm));
    // ゆっくり揺れる青銅の霧鐘
    const sw = Math.sin(a) * 0.3;
    S.rot(mul(Rz(-Math.PI / 4), mul(Ry(sw), Rz(Math.PI / 4))), [0, 0, 44], null, () => {
      S.rod([0, 0, 44], [0, 0, 40], 1.3, 1.3, stone);
      S.grp(() => {
        S.ell(0, 0, 36, 6, 6, 5.4, bronze, null, 35.5, 48);
        S.cyl(0, 0, 29, 36, 7.8, 5.9, bronze, (x, y, z) => (z < 31.4 && z > 30.2 ? patina : null));
        S.cyl(0, 0, 27.2, 29.4, 9.2, 8.2, patina);
      }, true);
      S.ball([-sw * 8, sw * 8, 26], 2.1, bronze);
    });
    // 赤い標識灯
    const on = f % 24 < 12;
    S.cyl(0, 0, 46.5, 48, 3.2, 3.2, stone);
    S.hard(() => S.ell(0, 0, 48, 2.8, 2.8, 4, on ? lampOn : lampOff, null, 48, 60));
    const lp = S.scr([0, 0, 50]);
    if (on) for (const [dx, dy] of [[-5, 0], [5, 0], [-4, -3], [4, -3]]) S.seg(lp[0] + dx, lp[1] + dy, lp[0] + dx + Math.sign(dx) * 2, lp[1] + dy + Math.sign(dy), hx("#ff7a4a"));
    // 音波紋
    const c = S.scr([0, 0, 32]);
    for (let n = 0; n < 2; n++) {
      const k = ((f + n * 12) % 24) / 24, r = 15 + k * 13;
      const colr = k < 0.55 ? hx("#ffffff") : hx("#c5d2ee");
      for (let d = 0; d < 2; d++) {
        S.arc(c[0], c[1], r + d * 0.7, r * 0.8, -0.42, 0.42, d ? hx("#8d9cc4") : colr);
        S.arc(c[0], c[1], r + d * 0.7, r * 0.8, Math.PI - 0.42, Math.PI + 0.42, d ? hx("#8d9cc4") : colr);
      }
    }
    // 足元の霧
    for (const [x, y, ph, r] of [[-11, 13, 0, 3], [-4, 16, 2, 2], [15, 6, 4, 3], [15, -2, 1, 2]]) {
      const p = S.scr([x, y, 4]), dx = Math.round(Math.sin(a + ph) * 2.5);
      S.puff(p[0] + dx, p[1], r, hx("#eef2ff"), hx("#a9b5d6"));
      S.puff(p[0] + dx + 4, p[1] + 1, r - 1, hx("#eef2ff"), hx("#a9b5d6"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return port_fog_bell_tower_post_iso;
},
function(){
const dinoflagellate_biolum_iso = (() => {
  // 衝撃で蒼く光る渦鞭毛藻の微生物　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 66;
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

  const shellA = ramp("#3f9a9c", 0.55), shellB = ramp("#2c7c92", 0.55), seam = flat("#1d4560"), glowA = ramp("#46d8e8", 0.35), glowB = ramp("#a8fbff", 0.18), horn = ramp("#7fc8bc", 0.55), gold = ramp("#e8cf6a");
  function build(f, S, a) {
    const bob = Math.sin(a) * 2, lum = (1 - Math.cos(a)) / 2, spin = f / 48 * TAU / 6;
    const zc = 30 + bob;
    // 鎧板：経線と緯線、中心からふわっと蒼く光る
    const plate = (x, y, z) => {
      const g = Math.atan2(y, x) - spin;
      const seamv = ((g / (TAU / 6)) % 1 + 1) % 1;
      const r = Math.hypot(x, y);
      if (seamv < 0.09 && r > 3) return seam;
      const d = Math.hypot((x - y) * 0.7, (z - zc) * 0.9 + 1);
      if (d < 3 + lum * 7) return glowB;
      if (d < 7 + lum * 8) return glowA;
      return (((g / (TAU / 6)) % 2 + 2) % 2 < 1) ? shellA : shellB;
    };
    const low = (x, y, z) => plate(x, y, z);
    // 上の殻と頂角
    S.grp(() => {
      S.cyl(0, 0, zc + 1.5, zc + 11, 12.5, 7.5, shellA, plate);
      S.cyl(0, 0, zc + 11, zc + 20, 7.5, 2.4, shellA, plate);
      S.rod([0, 0, zc + 19.5], [-1.5, 1.5, zc + 27], 2.4, 0.6, horn);
    });
    // 下の殻と二本の後角
    S.grp(() => {
      S.cyl(0, 0, zc - 11, zc - 2, 7.5, 12.5, shellB, low);
      S.rod([-4.5, 4.5, zc - 9], [-9, 9, zc - 22.5], 4.2, 0.5, shellB);
      S.rod([4.5, -4.5, zc - 9], [8, -8, zc - 21], 4.2, 0.5, shellB);
      S.ell(0, 0, zc - 11, 7.5, 7.5, 5, shellB, low, -99, zc - 11);
    });
    // 横溝の帯
    S.hard(() => S.cyl(0, 0, zc - 2, zc + 1.5, 14, 14, horn, (x, y, z) => (z < zc - 0.8 ? seam : (((Math.atan2(y, x) - spin * 3 + 9) % 0.52) < 0.26 ? gold : null))));
    // 二本の鞭毛
    const belt = [], tail = [];
    for (let n = 0; n <= 14; n++) {
      const k = n / 14;
      const g = 0.1 + k * 2.6;
      belt.push([Math.cos(g) * (15 + k * 5), Math.sin(g) * (15 + k * 5), zc + Math.sin(k * 12 - a * 4) * 2.8 * k]);
      const w = Math.sin(k * 9 - a * 3) * 3.5 * k;
      tail.push([1 + k * 10 + w, 9 + k * 6 - w, zc - 7 - k * 17]);
    }
    S.tube(belt, 0.9, 0.6, ramp("#d6fff6", 0.4), null, true);
    S.tube(tail, 1.1, 0.6, ramp("#8ff0f0", 0.4), null, true);
    // 発光の粒と波紋
    const c = S.scr([0, 0, zc]);
    for (let n = 0; n < 7; n++) {
      const g = n * 0.9 + 0.5, r = 23 + ((f * 0.5 + n * 5) % 8);
      const x = c[0] + Math.round(Math.cos(g) * r), y = c[1] + Math.round(Math.sin(g) * r * 0.85);
      if ((f + n * 7) % 24 < 12 + lum * 8) S.spark(x, y, lum > 0.6 ? 1 : 0, hx("#46d8e8"));
    }
    if (lum > 0.45) {
      const r = 24 + lum * 5;
      S.arc(c[0], c[1], r, r * 0.9, 2.6, 3.7, hx("#7ae6f2"));
      S.arc(c[0], c[1], r, r * 0.9, -0.55, 0.55, hx("#7ae6f2"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return dinoflagellate_biolum_iso;
},
function(){
const tidal_bore_river_step_iso = (() => {
  // 川を逆流する白い段波の水路地形　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 47;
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

  const grass = ramp("#58b33f", 0.55), grass2 = ramp("#74c84a", 0.5), soil = ramp("#9a5c30", 0.55), rock = ramp("#6e5a50", 0.55), water = ramp("#1f74c8", 0.5), water2 = ramp("#3f9ce0", 0.45), deep = ramp("#155397", 0.5), foam = ramp("#eef8ff", 0.3), foam2 = ramp("#bfe4f8", 0.35), leaf = ramp("#2f8a3a", 0.55);
  function build(f, S, a) {
    const wy = 1 + Math.sin(a) * 3.5, flow = f / 48 * 24;
    const strata = (x, y, z, nx, ny, nz) => nz > 0.5 ? (((x * 1.7 + y * 2.3 + 90) % 7) < 1.6 ? grass2 : grass) : z > 11 ? grass : ((z + Math.sin(x * 0.8 + y * 0.6) * 1.2) % 5 < 1.2 ? rock : null);
    for (const s of [-1, 1]) {
      S.box(s * 13.2, 0, 7, 4.2, 17.5, 7, soil, strata);
      // 土手の木と岩
      for (const [y, h] of s < 0 ? [[-14, 8], [-3, 6], [9, 7]] : [[-12, 5], [11, 4]]) {
        S.cyl(s * 14, y, 14, 17, 1, 1, soil);
        S.grp(() => {
          S.ell(s * 14, y, 16 + h * 0.6, 4, 4, h * 0.65, leaf);
          S.ell(s * 14 - 0.6, y + 0.6, 17 + h * 0.9, 2.8, 2.8, h * 0.4, grass);
        }, true);
      }
    }
    // 波の後ろ（高い水面）
    const swirl = (base, hi, dir) => (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const v = ((y - flow * dir + Math.sin(x * 0.7) * 2.5 + 120) % 8);
        return v < 1.3 ? foam2 : v < 3.5 ? hi : null;
      }
      return (x + 40) % 6 < 1.4 ? hi : (z < 3 ? deep : null);
    };
    S.box(0, (wy - 17.5) / 2, 5.5, 9.2, (wy + 17.5) / 2, 5.5, water, swirl(water, water2, -1));
    // 波の手前（低い水面）
    S.box(0, (wy + 17.5) / 2, 2.5, 9.2, (17.5 - wy) / 2, 2.5, water, swirl(water, water2, -1));
    // 泡の壁波
    S.grp(() => {
      S.box(0, wy, 9.5, 9.3, 1.8, 4.5, foam2, (x, y, z) => ((x + Math.floor(z + flow) * 3 + 60) % 7 < 3 ? foam : null));
      for (let i = 0; i < 7; i++) {
        const x = -8 + i * 2.65, h = Math.sin(a * 3 + i * 1.9);
        S.ball([x, wy + 0.3, 14 + h * 1.3], 2.8 + Math.sin(a * 2 + i) * 0.4, foam);
        S.ball([x + 1, wy + 2.4 + h * 0.6, 7 + Math.abs(h) * 2], 2, foam);
      }
    }, true);
    for (let i = 0; i < 9; i++) {
      const k = ((f + i * 11) % 16) / 16;
      const p = S.scr([-8 + (i * 7) % 17, wy + 2 + k * 7, 14 + Math.sin(k * Math.PI) * (5 + i % 3 * 2) - k * 8]);
      S.px(p[0], p[1], WHITE);
      if (k < 0.6) { S.px(p[0] + 1, p[1], foam2[2]); S.px(p[0], p[1] + 1, foam2[1]); }
    }
    // 下流側の白い筋
    for (let i = 0; i < 4; i++) {
      const y = wy + 5 + ((i * 6 - flow * 0.6 + 48) % Math.max(4, 16 - wy - 5)), x = -6 + i * 4;
      S.line([x, y, 5], [x, y + 3, 5], foam[2]);
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return tidal_bore_river_step_iso;
},
function(){
const bg_vietnam_limestone_bay_iso = (() => {
  // 霧の碧海に奇岩島と帆船が浮かぶ海景　12fps・48コマ（アイソメトリック立体）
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

  const sea = ramp("#22a89a", 0.5), sea2 = ramp("#4fcbb4", 0.45), deep = ramp("#14606e", 0.5), karst = ramp("#c0ae8c", 0.55), karstD = ramp("#978a72", 0.5), leaf = ramp("#3c9a44", 0.55), leaf2 = ramp("#6cbc48", 0.5), hull = ramp("#96552a", 0.55), sail = ramp("#c4602c", 0.5), mist = hx("#f2fbf8"), mistE = hx("#b4dcd6");
  function build(f, S, a) {
    const t = f / 48 * 16;
    S.box(0, 0, 4, 16.5, 16.5, 4, sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 6.5 ? sea2 : z < 3 ? ramp("#103e58", 0.5) : deep;
      const v = (x + y * 2 + t + Math.sin((x - y) * 0.5) * 2 + 160) % 16;
      return v < 1.6 ? sea2 : null;
    });
    // 石灰岩の島
    const isle = (x, y, r, h) => {
      const tex = (px, py, pz) => (Math.abs(((Math.atan2(py - y, px - x) * r * 0.9 + pz * 0.15 + 40) % 4.2) - 2) < 0.55 ? karstD : null);
      S.grp(() => {
        S.cyl(x, y, 8, 8 + h * 0.4, r, r * 0.8, karst, tex);
        S.cyl(x, y, 8 + h * 0.4, 8 + h * 0.62, r * 0.8, r * 0.92, karst, tex);
        S.cyl(x, y, 8 + h * 0.62, 8 + h, r * 0.92, r * 0.6, karst, tex);
      });
      S.grp(() => {
        S.ell(x, y, 8 + h, r * 0.82, r * 0.82, r * 0.7, leaf);
        S.ell(x - r * 0.35, y + r * 0.25, 9 + h + r * 0.35, r * 0.5, r * 0.5, r * 0.5, leaf2);
        S.ell(x + r * 0.45, y - r * 0.1, 7.5 + h, r * 0.45, r * 0.45, r * 0.5, leaf);
      }, true);
      S.ell(x + r * 0.55, y + r * 0.45, 8 + h * 0.5, r * 0.35, r * 0.35, r * 0.45, leaf);
      S.cyl(x, y, 8, 9, r + 1.4, r + 1.2, sea2);
    };
    isle(-9, -8, 6, 27);
    isle(7, -11, 4.6, 19);
    isle(-11.5, 5, 4, 13);
    // 茶色の帆を張る帆船
    const by = 7 + Math.sin(a) * 1, bz = 9.5 + Math.sin(a * 2) * 0.6;
    S.grp(() => {
      S.prism("z", bz - 1.5, bz + 2.2, [[0, by], [3, by - 3], [13, by - 3], [17, by], [13, by + 3], [3, by + 3]], hull, (x, y, z) => (z > bz + 0.9 ? ramp("#d99a4c", 0.5) : null));
      S.box(2.5, by, bz + 3.2, 2, 2.4, 1.2, hull);
    }, true);
    for (const [x, h, w] of [[6, 16, 3.8], [12.5, 12, 3]]) {
      S.rod([x, by, bz + 2], [x, by, bz + h + 3], 0.6, 0.6, hull);
      S.hard(() => S.prism("x", x + 0.6, x + 1.8, [[by - w, bz + 5], [by + w, bz + 4], [by + w + 0.6, bz + h - 2], [by - w * 0.2, bz + h + 2], [by - w, bz + h - 3]], sail, (px, py, pz) => (Math.floor(pz - bz + 40) % 3 === 0 ? ramp("#8d3a1e", 0.5) : null)));
    }
    // 朝霧と波紋
    for (const [x, y, z, len, ph] of [[-14, -2, 19, 15, 0], [4, -10, 14, 11, 2.4], [-6, 8, 13, 9, 4.3]]) {
      const p = S.scr([x, y, z]), dx = Math.round(Math.sin(a + ph) * 5);
      S.seg(p[0] + dx - 2, p[1], p[0] + dx + len, p[1], mist);
      S.seg(p[0] + dx + 2, p[1] - 1, p[0] + dx + len - 4, p[1] - 1, mist);
      S.seg(p[0] + dx + 1, p[1] + 1, p[0] + dx + len + 3, p[1] + 1, mistE);
    }
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48, p = S.scr([-1, 13, 8]);
      S.arc(p[0], p[1], 2 + k * 8, 1 + k * 3.4, -0.3, 3.4, k < 0.6 ? hx("#d8fff2") : sea2[3]);
    }
    const sun = S.scr([4, -18, 39]);
    S.puff(sun[0] + 6, sun[1] + 2, 4, hx("#ffe9a0"), hx("#f0b45c"));
    for (let i = 0; i < 2; i++) {
      const x = 19 + i * 8 + Math.round(Math.sin(a + i) * 2), y = 17 + i * 4, w = f % 12 < 6 ? 1 : 0;
      S.seg(x - 2, y - w, x, y, OUT); S.seg(x, y, x + 2, y - w, OUT);
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return bg_vietnam_limestone_bay_iso;
},
function(){
const surgical_bone_rongeur_iso = (() => {
  // 先端が丸く噛み合う外科鉗子　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 70;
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

  const steel = ramp("#aab4c6", 0.55), steelD = ramp("#7d879e", 0.55), bright = ramp("#d5dcea", 0.45), screw = ramp("#d8b25a", 0.5);
  function build(f, S, a) {
    // かちりと閉じて開く（0=閉、1=開）
    const c = f % 48, open = c < 4 ? c / 4 : c < 26 ? 1 : c < 29 ? 1 - (c - 26) / 3 : c < 40 ? 0 : (c - 40) / 8 * 0.25;
    const bob = Math.sin(a) * 1.2;
    // 器具の面：x=画面右、y=手前、z=上。右上へ傾けて置く
    S.face([0, 0, 30 + bob], () => {
      S.rot(Ry(-0.78), [0, 0, 0], null, () => {
        // +x が刃先の向き・z が開く方向
        const hs = 4 + open * 4.5, jaw = open * 0.36;
        for (const s of [1, -1]) {
          const m = s > 0 ? steel : steelD;
          // 輪になった握り柄
          S.tube([[-2, 0, s * 1.5], [-9, 0, s * (hs * 0.6 + 2)], [-16, 0, s * (hs + 3)], [-22, 0, s * (hs + 1.5)], [-24, 0, s * (hs - 2)]], 2, 1.8, m, null, true);
          // 中間の連結腕
          S.tube([[-2, 0, s * 1.5], [5, 0, -s * 1.6], [9, 0, -s * 2]], 2.1, 2, m, null, true);
          // 刃の首と丸いスプーン刃
          S.rot(Ry(-s * jaw), [8, 0, 0], null, () => {
            S.grp(() => {
              S.rod([8, 0, s * 1.6], [17, 0, s * 2.4], 2, 1.7, bright);
              S.ell(20, 0, s * 3.4, 4.8, 3.8, 4, bright, (x, y, z) => (s * (z - s * 3.4) < -2.2 ? steelD : null), s > 0 ? 1.2 : -99, s > 0 ? 99 : -1.2);
            }, true);
          });
        }
        // ばね板
        S.tube([[-12, 0, hs + 1], [-16, 0, 1.2], [-20, 0, 0]], 0.9, 0.9, bright, null, true);
        S.tube([[-12, 0, -hs - 1], [-16, 0, -1.2], [-20, 0, 0]], 0.9, 0.9, steelD, null, true);
        // 二つの要ねじ
        S.hard(() => {
          for (const x of [-2, 8]) {
            S.rod([x, -2, 0], [x, 3.4, 0], 2.9, 2.9, steel);
            S.ball([x, 3.8, 0], 1.4, screw);
          }
        });
        if (c >= 28 && c < 39) {
          const p = S.scr([25, 0, 0]);
          S.spark(p[0], p[1], c < 31 ? 4 : c < 35 ? 2 : 1, hx("#7fc4ff"));
        }
        const q = S.scr([-18 + c * 1.6, 3, hs * (c < 12 ? 1 : 0.2) + 3]);
        if (c < 20) S.spark(q[0], q[1], 1, bright[2]);
      });
    });
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return surgical_bone_rongeur_iso;
},
function(){
const ui_dialogue_branch_tree_iso = (() => {
  // 会話の分岐先を三節で示す選択枝UI　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 62;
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

  const panel = ramp("#eef0fa", 0.35), line = ramp("#7a7f9c", 0.5), redR = ramp("#e8404e", 0.5), blue = ramp("#3d8fe8", 0.5), green = ramp("#38b060", 0.5), gold = ramp("#ffd24a", 0.3), hair = ramp("#8a5030", 0.5), skin = ramp("#ffc99a", 0.35), ink = hx("#4a4668");
  const rr = (x, z, w, h, c) => [[x - w + c, z - h], [x + w - c, z - h], [x + w, z - h + c], [x + w, z + h - c], [x + w - c, z + h], [x - w + c, z + h], [x - w, z + h - c], [x - w, z - h + c]];
  function build(f, S, a) {
    const t = (f % 24) / 24;
    // 画面上の高さをそろえるため、右へ行くほど z を足す
    const Z = (x, sy) => 30 - sy + x / 2;
    const bx = -19;
    // 吹き出し
    const bz = Z(bx, 0) + Math.sin(a) * 1;
    S.grp(() => {
      S.prism("y", -2.5, 2.5, rr(bx, bz, 10, 11, 4), panel);
      S.prism("y", -2.5, 2.5, [[bx - 6, bz - 10], [bx + 1, bz - 10], [bx - 8, bz - 17]], panel);
    }, true);
    S.stamp([bx, 2.6, bz + 2.5], ["..hhhhh..", ".hhhhhhh.", ".hhsssshh", ".hsesses.", "..sssss..", "..smmss..", "...sss..."], { h: hair[2], s: skin[2], e: ink, m: redR[2] }, 4);
    for (let i = 0; i < 3; i++) {
      const up = Math.floor(f / 4) % 3 === i ? 1 : 0;
      S.stamp([bx - 4 + i * 4, 2.6, bz - 5 + up], ["oo", "oo"], { o: ink }, 4);
    }
    // 枝分かれする線
    const cards = [[17, -18, blue], [17, 0, redR], [17, 17, green]];
    const path = (sy) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) {
        const k = i / 12, x = -9 + k * 17, e = k * k * (3 - 2 * k);
        pts.push([x, 0, Z(x, sy * e)]);
      }
      return pts;
    };
    for (const sy of [-18, 17]) S.tube(path(sy), 1.3, 1.3, line, null, true);
    S.tube(path(0), 1.9, 1.9, redR, null, true);
    // 三つの色札
    cards.forEach(([x, sy, mat], n) => {
      const sel = n === 1, z = Z(x, sy), pop = sel ? Math.round(Math.max(0, Math.sin(a * 2)) * 2) : 0;
      S.grp(() => S.prism("y", -2.5 + pop, 2.5 + pop, rr(x, z, 9, 6.6, 2.5), mat), true);
      if (sel) {
        const c = rr(x, z, 10.2, 7.8, 3);
        for (let i = 0; i < c.length; i++) S.line([c[i][0], 3 + pop, c[i][1]], [c[(i + 1) % c.length][0], 3 + pop, c[(i + 1) % c.length][1]], gold[2], 5);
      }
      const icon = n === 0 ? [".ww.ww.", "wwwwwww", "wwwwwww", ".wwwww.", "..www..", "...w..."]
        : n === 1 ? ["w.....w", ".w...w.", "..w.w..", "...w...", "..w.w..", ".g...g.", "g.....g"]
          : [".....ww", "...wwww", ".wwwdww", ".wwdwww", "wwdwww.", "wdww...", "d......"];
      S.stamp([x, 2.8 + pop, z], icon, { w: WHITE, g: gold[2], d: green[1] }, 6);
    });
    S.ball([-9, 0, Z(-9, 0)], 2.6, redR);
    // 中央の線を流れる白い光点
    const pts = path(0), k = Math.min(1, t * 1.25) * 12, i = Math.min(11, Math.floor(k)), u = k - i;
    const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, 3, pts[i][2] + (pts[i + 1][2] - pts[i][2]) * u];
    if (t < 0.8) {
      const s = S.scr(p);
      S.spark(s[0], s[1], 2, hx("#ffe9a0"));
      S.px(s[0] - 4, s[1] - 2, hx("#ffb0b8"));
    } else {
      const s = S.scr([8, 4, Z(8, 0)]), r = Math.floor((t - 0.8) * 20) + 2;
      S.arc(s[0], s[1], r, r, 1.8, 4.5, WHITE);
    }
    S.twinkle(f, 14, 66, 22, gold[2]);
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return ui_dialogue_branch_tree_iso;
},
function(){
const swiss_yellow_postbus_iso = (() => {
  // 山道を駆ける鮮やかな黄色の郵便バス　12fps・48コマ（アイソメトリック立体）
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

  const yellow = ramp("#ffc414", 0.45), red = ramp("#dd2c34", 0.5), white = ramp("#f2f3fa", 0.35), glass = ramp("#56b4ea", 0.5), tire = ramp("#38313f", 0.5), hub = ramp("#c9cedc", 0.5), lamp = ramp("#fff4a8", 0.15), road = ramp("#8b8fa2", 0.5), dark = ramp("#4a4050", 0.4);
  function build(f, S, a) {
    const hop = f % 12 < 6 ? 0 : 1, spin = f / 48 * TAU * 4;
    // 道路と流れる白線
    S.box(0, 0, 0.8, 22.5, 12.5, 0.8, road, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y - 10.8) < 0.8 && ((x + f * 1.0 + 96) % 12) < 6 ? white : null));
    const bz = 17 + hop;
    const side = (x, y, z, nx, ny, nz) => {
      const h = z - bz;
      if (nz > 0.5) return white;
      if (h > 9) return white;
      if (h > -6 && h < -2.6) return red;
      if (h > -1 && h < 7.2) {
        if (ny > 0.5) {
          const u = (x + 20) % 9.5;
          if (x < 18.5 && u > 1.6) return (u - 1.6 + (7 - h) * 0.7) % 7 < 1.3 ? white : glass;
          if (x >= 18.5) return dark;
        } else if (nx > 0.5) {
          if (Math.abs(y) < 8.2 && Math.abs(y) > 0.6) return (y + h + 30) % 9 < 1.4 ? white : glass;
          return dark;
        }
      }
      if (nx > 0.5 && h < -7 && Math.abs(y) < 4.5) return Math.floor(z) % 2 ? dark : hub;
      return null;
    };
    S.grp(() => {
      S.prism("y", -10, 10, [[-20, bz - 10], [21, bz - 10], [21, bz + 6], [18, bz + 11], [-18, bz + 11], [-20, bz + 9]], yellow, side);
      S.prism("x", -18, 17, [[-9, bz + 10.6], [9, bz + 10.6], [7, bz + 13], [-7, bz + 13]], white);
    }, true);
    // 丸目ライトと緩衝器
    S.hard(() => {
      for (const y of [-7, 7]) {
        S.rod([20, y, bz - 7.5], [22.2, y, bz - 7.5], 2.6, 2.6, hub);
        S.rod([21, y, bz - 7.5], [22.8, y, bz - 7.5], 1.7, 1.7, lamp);
      }
      S.box(21.3, 0, bz - 10.8, 1.5, 10.4, 1.4, hub);
    });
    // 回るタイヤ
    for (const x of [-12, 12]) {
      S.hard(() => {
        S.rod([x, 6, 7], [x, 11.6, 7], 6, 6, tire);
        S.rod([x, 11, 7], [x, 12.4, 7], 3.2, 3.2, hub);
      });
      for (let i = 0; i < 3; i++) {
        const g = spin + i * TAU / 3;
        S.line([x, 12.6, 7], [x + Math.cos(g) * 2.8, 12.6, 7 + Math.sin(g) * 2.8], dark[1], 3);
      }
      S.stamp([x, 12.8, 7], ["o"], { o: red[2] });
    }
    // 屋根の角笛マーク
    const rz = bz + 13;
    S.hard(() => S.prism("y", -0.8, 0.8, [[-6, rz], [6, rz], [6, rz + 10], [-6, rz + 10]], red));
    S.stamp([0, 1.2, rz + 5], ["..yyyy...", ".y....y..", ".y....y.y", "..yyyyyyy", "......y.y", "........y"], { y: lamp[2] }, 5);
    const s = S.scr([2, 1, rz + 9]);
    S.twinkle(f, 4, s[0] + 4, s[1] - 1, yellow[3]);
    S.twinkle(f, 28, s[0] - 9, s[1] + 2, yellow[3]);
    // 排気の煙
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 8) % 16) / 16, p = S.scr([-20 - k * 4, 6, 4 + k * 3]);
      if (k < 0.85) S.puff(p[0], p[1], k < 0.4 ? 1 : 2, hx("#eef0f8"), hx("#a8aec4"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return swiss_yellow_postbus_iso;
},
function(){
const nordic_fish_smokehouse_iso = (() => {
  // 煙突から薫香が昇る海辺の魚燻製小屋　12fps・48コマ（アイソメトリック立体）
  const N = 48, OY = 56;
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

  const wall = ramp("#b83428", 0.55), wallD = ramp("#8e2420", 0.5), roof = ramp("#4a4f68", 0.5), roofL = ramp("#666c88", 0.45), white = ramp("#eceef6", 0.4), rock = ramp("#8f93a6", 0.55), sea = ramp("#2f8fc0", 0.5), fish = ramp("#b9c8da", 0.55), wood = ramp("#8a5a34", 0.55), win = ramp("#ffcf4a", 0.3), foam = ramp("#cdeefc", 0.3);
  function build(f, S, a) {
    // 海と岩の土台
    S.box(0, 0, 1.5, 17.3, 17.3, 1.5, sea, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + y * 2 + Math.sin(x * 0.5) * 2 + f / 3 + 160) % 8) < 1.2 ? foam : null));
    S.prism("z", 3, 6, [[-15.5, -15.5], [14, -15.5], [16, -10], [16, 12], [12, 16], [-13, 16], [-15.5, 11]], rock, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor(x / 4) * 3 + Math.floor(y / 4) * 5 + 90) % 4 === 0 ? white : null));
    // 縦板の赤い壁と切妻屋根
    const boards = (x, y, z, nx) => (((nx > 0.5 ? y : x) + 60) % 3.6 < 0.9 ? wallD : null);
    S.grp(() => {
      S.box(-1, -2, 15, 13, 11, 9, wall, boards);
      S.prism("x", -14, 12, [[-13, 24], [9, 24], [-2, 33]], wall, boards);
    }, true);
    const tiles = (x, y, z) => ((z * 1.2 + 40) % 3.4 < 1 ? roof : (x + Math.floor(z / 3) * 2.5 + 60) % 5 < 0.8 ? roof : null);
    S.grp(() => {
      S.prism("x", -15.5, 14.5, [[-2, 35.6], [-2, 32.6], [12.2, 21.2], [13.6, 23]], roofL, tiles);
      S.prism("x", -15.5, 14.5, [[-2, 35.6], [-2, 32.6], [-16.2, 21.2], [-17.6, 23]], roofL, tiles);
    }, true);
    // 扉と窓
    S.hard(() => {
      S.box(12.2, -5, 12, 0.6, 3.2, 6, white);
      S.box(12.6, -5, 11.6, 0.6, 2.2, 5.4, wood);
      S.box(12.2, 3.5, 16, 0.6, 2.8, 2.8, white);
      S.box(12.6, 3.5, 16, 0.6, 1.8, 1.8, win);
    });
    S.stamp([13.4, -3.8, 12], ["o"], { o: win[3] });
    // 白い三角の大煙突
    S.hard(() => {
      S.grp(() => {
        S.prism("x", -8, 2, [[-8, 28], [5, 28], [-0.2, 42], [-3, 42]], white);
      });
      S.box(-3, -1.6, 42.8, 4, 2.8, 1.4, roof);
    });
    S.stamp([2.2, -1.6, 34], ["oo", "oo"], { o: roof[1] });
    // 軒先の干し魚
    S.rod([-13, 14, 22], [12, 14, 22], 0.8, 0.8, wood);
    for (const x of [-12.5, 11.5]) S.rod([x, 14, 5], [x, 14, 22], 0.9, 0.9, wood);
    for (let i = 0; i < 4; i++) {
      const x = -8 + i * 5.2, sw = Math.sin(a * 2 + i * 1.3) * 0.9;
      S.line([x, 14, 22], [x + sw * 0.4, 14, 19.5], OUT);
      S.hard(() => {
        S.ell(x + sw * 0.7, 14.4, 15.5, 1.9, 1.3, 4.2, fish);
        S.prism("y", 13.8, 14.8, [[x + sw, 12], [x - 2.2 + sw * 1.3, 9], [x + 2.2 + sw * 1.3, 9]], fish);
      });
      S.stamp([x + sw * 0.5, 16, 17.5], ["o"], { o: OUT });
    }
    // 渦を巻いて昇る薫製煙
    const c = S.scr([-3, -1.6, 45]);
    for (let i = 0; i < 4; i++) {
      const k = ((f + i * 12) % 48) / 48;
      const x = c[0] + Math.round(Math.sin(k * 9) * (1 + k * 2) + k * 16), y = c[1] + 1 - Math.round(k * 4 + Math.sin(k * 6));
      const r = k < 0.12 ? 1 : k < 0.7 ? 2 + Math.floor(k * 2.4) : 2;
      S.puff(x, y, r, hx("#f6f6fc"), hx("#a9aac4"));
      if (r > 2) S.arc(x, y, r - 1.5, r - 1.5, -0.5 + k * 9, 2.2 + k * 9, hx("#cbcce0"));
    }
  }

  return function(frame = 0) {
    return draw(frame);
  };
})();
return nordic_fish_smokehouse_iso;
}
]);
