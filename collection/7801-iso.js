window.pixelBatch("7801-iso",[
function(){
const foursquare_court_bounce_iso = (() => {
  // 四分割のマスで跳ねる四角ドッジ盤　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 48, K = 0.714;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const stone = ramp("#6b5f86"), red = ramp("#e4483f"), blue = ramp("#2f86d8"), yel = ramp("#f5bf2e"), grn = ramp("#35b25a");
const chalk = ramp("#f4efe2", 0.3), ball = ramp("#e5322f", 0.55);
const quad = (x, y) => x < 0 ? (y < 0 ? blue : yel) : (y < 0 ? grn : red);
const spots = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
function still(S) {
  S.box(0, 0, 1.5, 23, 23, 1.5, stone);
  S.front(() => S.box(0, 0, 4, 21.5, 21.5, 1.5, stone, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return null;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (ax < 1.1 || ay < 1.1 || ax > 19.6 || ay > 19.6) return chalk;
    return quad(x, y);
  }));
}
function move(t, S) {
  const seg = Math.floor(t / 12), u = (t % 12) / 12, a = spots[seg], b = spots[(seg + 1) % 4];
  const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, h = Math.sin(u * Math.PI) * 19;
  const sq = t % 12 === 0 ? 0.68 : t % 12 === 1 || t % 12 === 11 ? 0.84 : 1;
  const shade2 = [flat("#8a3b52"), flat("#22588f"), flat("#b08426"), flat("#22803f"), flat("#a99fb8")];
  const tint = (lx, ly) => Math.abs(lx) < 1.1 || Math.abs(ly) < 1.1 ? shade2[4] : lx < 0 ? (ly < 0 ? shade2[1] : shade2[2]) : (ly < 0 ? shade2[3] : shade2[0]);
  S.soft(() => S.cyl(x, y, 5.5, 5.8, 8.2 - h * 0.14, shade2[0], tint));
  const rz = 7.6 * sq, rr = 7.6 / Math.sqrt(sq);
  S.front(() => S.ell(x, y, 5.5 + rz + h, rr, rr, rz, ball, (lx, ly, lz) => Math.abs(lz - (5.5 + rz + h) + (lx - x) * 0.18) < 0.8 ? red : null));
  S.glint([x - 1, y + 3, 5.5 + rz * 1.6 + h], 1, hx("#ffd0c0"));
  if (t % 12 < 4) {
    const r = 9 + (t % 12) * 1.8;
    for (let k = 0; k < 6; k++) S.arc([a[0], a[1], 5.8], r, k * TAU / 6, k * TAU / 6 + 0.45, WHITE, 1, 1);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return foursquare_court_bounce_iso;
},
function(){
const smart_water_leak_sensor_iso = (() => {
  // 水滴を検知して光る丸い漏水アラーム　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 47, K = 0.781;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const shell = ramp("#e9edf6", 0.4), rimc = ramp("#b6bfd8"), foot = ramp("#6a6f92"), water = ramp("#2f9df0", 0.5), lit = ramp("#62c8ff", 0.4);
const slot = flat("#6a6f92"), ripple = hx("#2a86e0"), ripple2 = hx("#7cc4ff");
function still(S) {
  S.cyl(0, 0, 0, 3, 17, foot);
  S.front(() => S.cyl(0, 0, 3, 11, 19, shell, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.hypot(x, y) > 16.5 ? rimc : null;
    const a = Math.atan2(y, x);
    if (z > 5 && z < 8.5 && a > 0.2 && a < 1.4 && ((a * 12) | 0) % 2 === 0) return slot;
    return z < 4.6 ? rimc : null;
  }));
  S.front(() => S.ell(0, 0, 11, 15, 15, 4, shell));
}
function move(t, S) {
  const beat = t % 24, on = beat < 12;
  S.front(() => S.cyl(0, 0, 13.5, 16, 8, on ? lit : water));
  const bob = Math.round(Math.sin(t * TAU / 24) * 1.2), m = on ? lit : water;
  S.front(() => S.grp(() => {
    S.ell(0, 0, 23 + bob, 7, 7, 7, m);
    S.cone(0, 0, 25.5 + bob, 36 + bob, 6.4, 0.6, m);
  }));
  S.glint([-1, 4, 26 + bob], on ? 2 : 1, hx("#bfeaff"));
  for (let k = 0; k < 2; k++) {
    const u = ((t + k * 12) % 24) / 24, r = 21 + u * 12;
    if (u < 0.85) S.arc([0, 0, 1], r, 0, TAU, u < 0.55 ? ripple : ripple2, u < 0.55 ? 2 : 1, 1);
  }
  if (on) { S.tw(t, 2, [-14, 2, 30], hx("#62c8ff")); }
  else { S.tw(t, 14, [4, -14, 32], hx("#62c8ff")); }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_water_leak_sensor_iso;
},
function(){
const brass_pen_nib_holder_iso = (() => {
  // 斜め軸が美しいカリグラフィーペン軸　12fps・48コマ（アイソメトリック立体）
  const OX = 30, OY = 54, K = 0.664;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const paper = ramp("#f3e6c6", 0.3), edge = ramp("#c9ab78"), ebony = ramp("#3d2a3a", 0.55), shine = ramp("#8a6d8e");
const brass = ramp("#c9932f", 0.55), gold = ramp("#f6c945", 0.55), slit = flat("#6a3c12");
const ink = hx("#2b3f8c"), faint = hx("#b9a988");
function still(S) {
  S.box(0, 0, 0.6, 19, 17, 0.6, edge);
  S.box(0, 0, 1.6, 18, 16, 0.5, paper);
  for (let k = -12; k <= -4; k += 4) S.seg([k, -11, 2.2], [k, 4, 2.2], faint, 1);
}
function move(t, S) {
  const p = t / N, a = Math.sin(p * TAU) * 1.1;
  const curve = q => [-6 + Math.sin(q) * 10, 7 - Math.cos(q) * 8 + Math.sin(q * 2) * 2, 2.2];
  const trail = [];
  for (let i = 0; i <= 18; i++) trail.push(curve(-1.1 + (a + 1.1) * i / 18));
  S.path(trail, ink, 2, 2);
  const T = curve(a), sw = Math.sin(p * TAU) * 0.1;
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const d1 = norm([0.74 + sw, -0.3, 0.6]), d2 = norm([0.34 + sw, -0.44 - sw, 0.82]);
  const P = (o, d, l) => [o[0] + d[0] * l, o[1] + d[1] * l, o[2] + d[2] * l];
  const A = P(T, d1, 17), B = [A[0] + 3.5, A[1] + 2.5, A[2]];
  S.front(() => {
    S.grp(() => {
      S.bar(T, P(T, d1, 10), 0.5, 5.2, gold);
      S.bar(P(T, d1, 10), A, 5.2, 3.6, gold);
    });
    S.seg(P(T, d1, 1), P(T, d1, 10), slit[0], 7);
    S.dot(P(T, d1, 11), slit[0], 7); S.dot(P(T, d1, 11), slit[0], 7, 1, 0); S.dot(P(T, d1, 11), slit[0], 7, 0, 1);
    S.grp(() => { S.tube([A, [A[0] + 2.2, A[1] + 2.8, A[2] + 1.2], B], 2.1, brass); S.bar(B, P(B, d2, 8), 4.2, 4.4, brass); });
    S.grp(() => { S.bar(P(B, d2, 8), P(B, d2, 26), 4.1, 4.6, ebony); S.bar(P(B, d2, 26), P(B, d2, 46), 4.6, 1.6, ebony); S.ball(P(B, d2, 46), 1.9, brass); });
    S.seg(P(B, d2, 11), P(B, d2, 34), shine[3], 10);
  });
  const g = (t % 24) / 24;
  if (g < 0.7) S.glint(P(T, d1, 2 + g * 20), g < 0.1 || g > 0.6 ? 1 : 2, hx("#ffe27a"), -1, -2);
  S.tw(t, 30, T, hx("#ffe27a"), -2, -2);
  S.tw(t, 6, P(B, d2, 46), hx("#ffe27a"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_pen_nib_holder_iso;
},
function(){
const rolling_library_ladder_iso = (() => {
  // レールを滑る真鍮フック付きの書棚梯子　12fps・48コマ（アイソメトリック立体）
  const OX = 43, OY = 57, K = 0.753;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const wood = ramp("#b86c34", 0.55), wood2 = ramp("#d8914a", 0.5), brass = ramp("#e2ad3c", 0.55), iron = ramp("#5d5678");
const track = ramp("#8a5a38");
function still(S) {
  S.box(0, 17, 0.7, 25, 2.4, 0.7, track);
  S.front(() => {
    S.bar([-25, -7, 46], [25, -7, 46], 1.7, 1.7, brass);
    S.ball([-25.5, -7, 46], 3, brass); S.ball([25.5, -7, 46], 3, brass);
  });
  for (const x of [-22, 22]) S.bar([x, -7, 46], [x, -13, 46], 1.1, 1.1, iron);
}
function move(t, S) {
  const s = Math.sin(t * TAU / N) * 11;
  const rail = (x, v) => [x + s, 17 - v * 22, 4 + v * 43];
  S.front(() => {
    for (let i = 1; i <= 6; i++) {
      const v = i / 7.2;
      const a = rail(-7, v), b = rail(7, v);
      S.box((a[0] + b[0]) / 2, a[1], a[2], 7, 2.1, 1.1, wood2);
    }
    for (const x of [-8, 8]) S.grp(() => S.bar(rail(x, 0), rail(x, 1), 2, 2, wood));
  });
  S.front(() => {
    for (const x of [-8, 8]) {
      S.tube([rail(x, 0.94), [x + s, -5, 49], [x + s, -7, 50.5], [x + s, -9.5, 48.5], [x + s, -9.5, 45]], 1.4, brass);
      S.bar([x + s - 1.8, 17, 3.6], [x + s + 1.8, 17, 3.6], 3.4, 3.4, iron);
      S.ball([x + s + 2.2, 17, 3.6], 1.3, brass);
    }
  });
  const v = Math.sin(t * TAU / N);
  if (Math.abs(v) < 0.95) {
    const dir = Math.cos(t * TAU / N) > 0 ? -1 : 1;
    for (const z of [2, 6]) S.seg([s + dir * 13, 19, z], [s + dir * 18, 19, z], hx("#a79cc0"), 0);
  }
  S.tw(t, 4, [s - 8, -7, 51]);
  S.tw(t, 28, [s + 8, -7, 51]);
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rolling_library_ladder_iso;
},
function(){
const marine_epirb_beacon_iso = (() => {
  // 海上で赤灯を点滅させる黄色い救難発信機　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 59, K = 0.889;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const yel = ramp("#f8c41c", 0.5), dark = ramp("#4b4668"), white = ramp("#eef1f8", 0.35), red = ramp("#e23a34");
const sea = ramp("#2b7fd4"), foam = hx("#bfe6ff"), wave = hx("#3f9be8");
const glass = ramp("#bfe4f4", 0.35), lampW = ramp("#fff6c8", 0.2), lampR = ramp("#ff3b30", 0.35);
function still(S) {
  S.cyl(0, 0, 0, 2.4, 22, sea, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(Math.hypot(x, y) - 17 + Math.sin(Math.atan2(y, x) * 7)) < 0.8 ? flat("#7cc8f6") : null);
}
function move(t, S) {
  const bob = Math.round(Math.sin(t * TAU / 24) * 1.2);
  S.at([0, 0, bob], () => {
    S.front(() => S.cone(0, 0, 2, 8, 9, 14, dark));
    S.front(() => S.cyl(0, 0, 8, 14, 14, yel));
    S.front(() => S.cyl(0, 0, 14, 29, 10.5, yel, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return null;
      if (z > 24 && z < 27) return white;
      const a = Math.atan2(y, x);
      if (a > 0.55 && a < 1.55 && z > 15.5 && z < 22.5) return (Math.abs(a - 1.05) < 0.14 || Math.abs(z - 19) < 1.1) ? white : red;
      return null;
    }));
    S.front(() => S.cyl(0, 0, 29, 33, 11.5, dark));
    const phase = t % 12, lamp = phase < 3 ? lampW : phase >= 6 && phase < 9 ? lampR : glass;
    S.front(() => S.grp(() => { S.cyl(0, 0, 33, 38, 6.5, lamp); S.ell(0, 0, 38, 6.5, 6.5, 4.5, lamp); }));
    S.front(() => { S.bar([-7, 6, 31], [-7, 6, 37], 2, 1.6, dark); S.bar([-7, 6, 37], [-7, 6, 55], 0.9, 0.7, white); S.ball([-7, 6, 56], 1.7, red); });
    S.glint([0, 4, 40], 1, lamp === lampR ? lampR[2] : hx("#bfe4f4"), -1, 0);
    if (lamp !== glass) {
      const c = lamp === lampR ? hx("#ff3b30") : hx("#ffc21c");
      const o = S.scr([0, 0, 39]);
      for (const d of [[-1, 0], [1, 0], [-1, -1], [1, -1], [0, -1]]) {
        const l = d[0] && d[1] ? 0.75 : 1;
        for (let k = Math.round((10 + phase % 6) * l); k <= Math.round((15 + phase % 6) * l); k++) {
          const s = S.scr([0, 0, 39]);
          S.dot([0, 0, 39], c, 999, d[0] * k, d[1] * k);
          if (!d[0] || !d[1]) S.dot([0, 0, 39], c, 999, d[0] * k + (d[0] ? 0 : 1), d[1] * k + (d[1] ? 0 : 1));
        }
      }
    }
  });
  for (let k = 0; k < 2; k++) {
    const u = ((t + k * 12) % 24) / 24;
    S.arc([0, 0, 2.6], 15 + u * 10, 0, TAU, u < 0.5 ? foam : wave, 1, 1);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return marine_epirb_beacon_iso;
},
function(){
const ciliate_stentor_trumpet_iso = (() => {
  // ラッパ型で繊毛が回る微生物ラッパムシ　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 66, K = 0.845;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const body = ramp("#35c4ae", 0.55), pale = ramp("#8ce8d0", 0.4), deep = ramp("#147a80"), dk = ramp("#0f4f63");
const nuc = ramp("#7a62c8"), food = ramp("#c4e86a");
const hair = hx("#11606e"), hair2 = hx("#38c9b4"), mote = hx("#5a8fd8");
function still(S) {
  for (const e of [[9, 4], [-6, 8], [3, 10], [8, -7], [-9, -2]]) S.bar([0, 0, 4], [e[0], e[1], 0], 1.5, 0.7, deep);
}
function move(t, S) {
  const p = t / N, sway = Math.sin(p * TAU) * 0.07;
  const M = mul(Ry(sway), Rx(sway * 0.8));
  const stripes = (x, y, z) => {
    const a = Math.atan2(y, x), f = ((a + z * 0.045) * 14 / TAU + 100) % 1;
    for (let i = 0; i < 6; i++) {
      const u = 2.0 - i * 0.2, h = 13 + i * 3.2;
      const d = Math.hypot((a - u) * 9, z - h);
      if (d < 2.1) return d < 1.1 ? nuc : deep;
    }
    if ((a > -0.4 && a < 0.5 && z > 20 && z < 24) || (Math.hypot((a - 0.4) * 10, z - 29) < 1.9)) return food;
    return f < 0.18 ? pale : null;
  };
  S.rot(M, [0, 0, 2], null, () => {
    S.grp(() => {
      S.cone(0, 0, 2, 22, 2.6, 7.5, body, stripes);
      S.cone(0, 0, 22, 36, 7.5, 17, body, stripes);
    });
    S.front(() => S.ring(0, 0, 36, 39, 18.5, 14.5, pale));
    S.front(() => S.cyl(0, 0, 34, 36.5, 14.6, deep, (x, y) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (r < 4) return dk;
      return ((a * 3 / TAU + r * 0.11 - p * 3 + 100) % 1) < 0.3 ? body : (r < 8 ? dk : deep);
    }));
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22, w = Math.sin(p * TAU * 3 - i * TAU * 3 / 22);
      const a2 = a + w * 0.17, L = 23.5 + w * 1.3;
      const q = [Math.cos(a2) * L, Math.sin(a2) * L, 41 + w * 1.6];
      S.seg([Math.cos(a) * 18.5, Math.sin(a) * 18.5, 38], q, hair, 3);
      S.dot(q, hair2, 3);
    }
  });
  for (let i = 0; i < 9; i++) {
    const u = (p * 2 + i / 9) % 1, a = i * 2.4 + u * 4.5, r = 25 * (1 - u) + 3;
    const q = [Math.cos(a) * r, Math.sin(a) * r, 52 - u * 12];
    S.dot(q, mote, 2); S.dot(q, mote, 2, 1, 0);
    if (i % 3 === 0) { S.dot(q, mote, 2, 0, 1); S.dot(q, mote, 2, 1, 1); }
  }
  S.tw(t, 10, [-6, 12, 30], hx("#8ce8d0"));
  S.tw(t, 34, [10, -2, 18], hx("#8ce8d0"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ciliate_stentor_trumpet_iso;
},
function(){
const key_finder_tray_leather_iso = (() => {
  // 玄関で鍵と小銭を受ける四隅留めの革トレイ　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 45, K = 0.69;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const hide = ramp("#b9763a", 0.55), inner = ramp("#86492c", 0.5), lip = ramp("#d5954e", 0.5), brass = ramp("#e8b83e", 0.55);
const gold = ramp("#ffd23f", 0.55), silver = ramp("#cfd4e4"), fob = ramp("#2f8f7a"), stitch = flat("#f6dfae");
const H = 22;
function still(S) {
  S.box(0, 0, 1.5, H, H, 1.5, inner, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return null;
    const ax = Math.abs(x), ay = Math.abs(y);
    if (Math.abs(Math.max(ax, ay) - 17) < 0.7 && (((ax > ay ? y : x) + 40) % 4) < 2.3) return stitch;
    return null;
  });
  const wall = (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return lip;
    const u = Math.abs(nx) > 0.5 ? y : x;
    if (Math.abs(z - 8) < 0.7 && ((u + 40) % 4.4) < 2.6 && Math.abs(u) < H - 4) return stitch;
    return null;
  };
  S.grp(() => {
    for (const s of [-1, 1]) {
      S.box(s * (H - 1.2), 0, 6, 1.4, H, 5, hide, wall);
      S.box(0, s * (H - 1.2), 6, H, 1.4, 5, hide, wall);
    }
  });
  S.front(() => {
    for (const c of [[H, H], [H, -H], [-H, H]]) {
      S.ball([c[0] * 0.98, c[1] * 0.98, 9], 3.2, brass);
      S.dot([c[0] * 1.04, c[1] * 1.04, 10], brass[0], 6);
    }
    S.ball([-H * 0.98, -H * 0.98, 11.5], 2.6, brass);
  });
  S.front(() => S.grp(() => { S.cyl(10, -9, 3, 4.6, 5.4, silver); S.cyl(11, -8, 4.6, 6, 5, silver, (x, y) => Math.hypot(x - 11, y + 8) < 2.6 ? ramp("#aab0c8") : null); }));
  S.front(() => S.cyl(2, -13, 3, 4.8, 4.4, silver));
}
function move(t, S) {
  const wob = Math.sin(t * TAU / 24) * 0.05 * (t < 24 ? 1 : 0);
  S.rot(Rz(-0.2 + wob), [0, 2, 4], null, () => {
    S.front(() => S.grp(() => {
      S.ring(-9, 2, 3.4, 7, 8, 4.6, gold);
      S.box(5, 2, 5.2, 9, 1.6, 1.6, gold);
      S.box(9, 6, 5.2, 1.7, 2.6, 1.8, gold);
      S.box(13.4, 5.4, 5.2, 1.5, 2, 1.8, gold);
      S.box(-0.2, 2, 5.4, 1.4, 3.4, 2, gold);
    }));
    S.front(() => { S.tube([[-13, -2, 5], [-16, -6, 4.5]], 1, silver); S.box(-17, -10, 4.6, 3.4, 4.6, 1.4, fob); });
    const u = (t % 24) / 16;
    if (u < 1) S.glint([-12 + u * 26, 2, 8], u < 0.15 || u > 0.85 ? 1 : 2, hx("#fff0a0"));
    S.tw(t, 32, [-9, -5, 8], hx("#fff0a0"));
  });
  S.tw(t, 14, [H, -H, 12]);
  S.tw(t, 40, [-H, H, 12]);
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return key_finder_tray_leather_iso;
},
function(){
const fx_emerald_bamboo_slash_iso = (() => {
  // 青竹の葉が舞い散る鋭い一閃の翠斬撃軌跡　12fps・48コマ（アイソメトリック立体）
  const OX = 39, OY = 51, K = 0.609;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const core = ramp("#f2fff6", 0.2), em = ramp("#1fd67e", 0.45), jade = ramp("#0f9d63", 0.5), leaf = ramp("#57b845", 0.55), leaf2 = ramp("#8fd44e", 0.5), rib = flat("#e4f79a");
const spark = hx("#1fd67e"), air = hx("#7fe8b4");
function still(S) {}
function move(t, S) {
  const s = (t + 16) % N, head = Math.min(1, s / 9), tail = Math.max(0.0, Math.min(0.96, (s - 26) / 20)), span = head - tail;
  const zc = 22;
  if (span > 0.05) {
    S.rot(Rz(-Math.PI / 4), [0, 0, 0], null, () => {
      const X = v => -36 + (tail + span * v) * 72, tilt = x => x * 0.12;
      const up = v => Math.sin(Math.pow(v, 0.8) * Math.PI) * 11 + Math.sin(v * Math.PI) * 2.5;
      const dn = v => Math.sin(Math.pow(v, 0.8) * Math.PI) * -1.5 + Math.sin(v * Math.PI) * 2.5;
      const band = (y, k, lift, mat) => S.grp(() => {
        for (let i = 0; i < 16; i++) {
          const v0 = i / 16, v1 = (i + 1) / 16, x0 = X(v0), x1 = X(v1), z0 = zc + tilt(x0) + lift * Math.sin(v0 * Math.PI), z1 = zc + tilt(x1) + lift * Math.sin(v1 * Math.PI);
          S.py(y - 1, y + 1, [[x0, z0 + dn(v0) * k - 0.3], [x1, z1 + dn(v1) * k - 0.3], [x1, z1 + up(v1) * k + 0.3], [x0, z0 + up(v0) * k + 0.3]], mat);
        }
      });
      band(0, 1, 0, em);
      band(2.4, 0.46, 2.6, core);
      S.seg([X(0.1), 0, zc + 17 + tilt(X(0.1))], [X(0.72), 0, zc + 17 + tilt(X(0.72))], air, 1);
      S.seg([X(0.28), 0, zc - 8 + tilt(X(0.28))], [X(0.94), 0, zc - 8 + tilt(X(0.94))], jade[2], 1);
      if (s < 12) S.glint([X(1), 3, zc + tilt(X(1))], 3, spark);
      else S.tw(t, 2, [X(0.6), 4, zc + 6], spark);
    });
  }
  const leaves = [[-17, -3, 34, 0.3, leaf], [6, -20, 30, 2.0, leaf2], [20, 0, 29, 3.4, leaf], [-4, 17, 7, 4.4, leaf2], [17, 14, 5, 1.2, leaf], [-22, 12, 14, 5.3, leaf2]];
  leaves.forEach((l, i) => {
    const q = t * TAU / N + l[3];
    const c = [l[0] + Math.sin(q) * 3.4, l[1] + Math.cos(q) * 2, l[2] + Math.sin(q * 2) * 2.6];
    const M = mul(Rz(l[3] * 1.7 + Math.sin(q) * 0.9), Rx(Math.sin(q + i) * 0.8));
    S.at(c, () => S.rot(M, [0, 0, 0], null, () => S.front(() =>
      S.pz(-0.8, 0.8, [[-11, 0], [-5, -3.3], [2, -2.8], [11, 0], [2, 2.8], [-5, 3.3]], l[4], (x, y) => Math.abs(y) < 0.6 ? rib : null))));
  });
  for (let i = 0; i < 7; i++) {
    const u = (t / N * 2 + i * 0.37) % 1;
    S.dot([-20 + i * 7, -4 + (i % 3) * 7, 8 + u * 22], i % 2 ? spark : air, 1);
    if (u < 0.5) S.dot([-20 + i * 7, -4 + (i % 3) * 7, 8 + u * 22], i % 2 ? spark : air, 1, 0, -1);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fx_emerald_bamboo_slash_iso;
},
function(){
const person_weather_observer_iso = (() => {
  // 百葉箱の前で風速計を掲げる気象観測員　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 57, K = 0.796;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const white = ramp("#eef0f4", 0.35), louv = ramp("#b9bdd2"), roof = ramp("#dfe3ee", 0.45), leg = ramp("#d3d6e4");
const coat = ramp("#f8c31f", 0.5), coatD = ramp("#e59a10", 0.5), boot = ramp("#3f5f9e"), skin = ramp("#f7c199", 0.35), hair = ramp("#6b3d2a");
const pole = ramp("#8a8fb0"), cup = ramp("#e2443c"), grass = ramp("#6cae4a"), eye = flat("#2a1b2e"), blush = hx("#f08a7a"), mouth = hx("#9c3b3a"), wind = hx("#6c9ad8");
function still(S) {
  S.box(0, 0, 1, 23, 18, 1, grass, (x, y) => ((x * 7 + y * 13 + 900) % 29 | 0) === 0 ? ramp("#94cc5c") : null);
  for (const c of [[-19, -13], [-7, -13], [-19, -1], [-7, -1]]) S.bar([c[0], c[1], 2], [c[0], c[1], 17], 1.2, 1.2, leg);
  const slats = (x, y, z, nx, ny, nz) => nz > 0.5 ? null : (((z * 1) % 3.2) < 1.1 ? louv : null);
  S.front(() => S.box(-13, -7, 24, 8, 8, 8, white, slats));
  S.front(() => S.box(-13, -7, 33, 10, 10, 1.4, roof));
  S.box(-13, -7, 35.4, 7, 7, 1.1, roof);
  S.stamp([-13, 1.2, 22], ["kk", "kk"], { k: louv[0] }, 3);
}
function move(t, S) {
  const look = Math.round(Math.sin(t * TAU / N) * 0.7);
  S.front(() => {
    for (const x of [5, 13]) S.grp(() => { S.cyl(x, 6, 2, 8, 2.7, boot); S.ell(x, 8, 3.6, 2.8, 4, 1.8, boot); });
  });
  S.front(() => S.cone(9, 6, 7, 22, 8.6, 5.4, coat, (x, y, z) => {
    if (y > 6 && Math.abs(x - 9) < 0.7) return coatD;
    if (z < 9.2) return coatD;
    return null;
  }));
  S.dot([9 + 1.6, 13, 17], WHITE, 4); S.dot([9 + 1.6, 12, 13], WHITE, 4);
  S.front(() => { S.bar([4, 8, 20], [0, 11, 14], 2.3, 2.1, coat); S.ball([-0.4, 11.4, 13], 2, skin); });
  S.front(() => S.ball([9, 6, 28 + look * 0.3], 8.2, skin, (x, y, z) => (y < 4.6 || z > 33.5 || (x < 3 && y < 8)) ? hair : null));
  S.stamp([8, 13.6, 28], ["ee...ee", "ee...ee"], { e: eye[0] }, 7);
  S.stamp([8, 13.6, 25.5], ["b.......b", "...mm...."], { b: blush, m: mouth }, 7);
  S.front(() => S.cyl(9, 4.6, 34.4, 36, 9.4, coat));
  S.front(() => S.ell(9, 4.6, 36, 7, 7, 5.6, coat, (x, y, z) => z < 37.4 ? coatD : null));
  S.front(() => S.bar([14, 6, 20], [23, -1, 34], 2.6, 2.2, coat));
  S.front(() => S.ball([23.4, -1.4, 36], 2.5, skin));
  S.front(() => S.bar([23.4, -1.4, 37], [23.4, -1.4, 55], 1, 1, pole));
  const rot = t * TAU / 24;
  for (let i = 0; i < 3; i++) {
    const a = rot + i * TAU / 3, q = [23.4 + Math.cos(a) * 8, -1.4 + Math.sin(a) * 8, 55];
    S.front(() => { S.bar([23.4, -1.4, 55], q, 0.7, 0.7, pole); S.ball(q, 3.2, cup, (x, y) => ((x - q[0]) * -Math.sin(a) + (y - q[1]) * Math.cos(a)) > 1 ? ramp("#7d1f2a") : null); });
  }
  S.ball([23.4, -1.4, 56], 1.7, pole);
  for (let i = 0; i < 3; i++) {
    const u = ((t / N * 2) + i / 3) % 1, x = -22 + u * 26, z = 44 + i * 5;
    S.path([[x, -x * 0.4 - 4, z], [x + 4, -x * 0.4 - 6, z + 0.6], [x + 8, -x * 0.4 - 8, z]], wind, 1);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return person_weather_observer_iso;
},
function(){
const pedestrian_bollard_retract_iso = (() => {
  // 地面から上下して道を塞ぐ電動昇降ポール　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 50, K = 0.756;
  // 2:1アイソメ投影 sx = OX + (x - y), sy = OY + (x + y) * 0.5 - z。
  // 画面の1点ごとに視線(1,1,1)を立体へ飛ばし、当たった面の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  function layer() { return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), hil: new Uint32Array(LEN), dep: new Float32Array(LEN), oid: new Int16Array(LEN), flg: new Uint8Array(LEN) }; }
  const base = layer(), work = layer();

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 62], L = [255, 249, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }

  let prims = [], over = [], curM = null, curT = null, nid = 0, gid = 0, strong = 0, noline = 0;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function scr(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, c, r, mat, pat) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.f = (strong ? 1 : 0) | (noline ? 4 : 0);
    o.bc = world(c); o.r = r; o.mat = mat; o.pat = pat; prims.push(o);
  }
  function push(M, t, fn) {
    const m0 = curM, t0 = curT;
    if (m0) { const q = apply(m0, t); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; curM = mul(m0, M); }
    else { curM = M; curT = t; }
    fn(); curM = m0; curT = t0;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const to3 = (a, b, u) => ax === 2 ? [a, b, u] : ax === 1 ? [a, u, b] : [u, a, b];
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const n = to3(ey, -ex, 0);
      pl.push(n[0], n[1], n[2], ey * p[0] - ex * p[1]);
    }
    const n = to3(0, 0, 1);
    pl.push(n[0], n[1], n[2], u1, -n[0], -n[1], -n[2], -u0);
    let ca = 0, cb = 0, r = 0;
    for (const p of P) { ca += p[0] / P.length; cb += p[1] / P.length; }
    for (const p of P) r = Math.max(r, Math.hypot(p[0] - ca, p[1] - cb, (u1 - u0) / 2));
    add(0, { pl }, to3(ca, cb, (u0 + u1) / 2), r, mat, pat);
  }
  const S = {
    // pivot を中心に回して move だけずらす
    rot(M, pv, move, fn) {
      const q = apply(M, pv), v = move || [0, 0, 0];
      push(M, [pv[0] - q[0] + v[0], pv[1] - q[1] + v[1], pv[2] - q[2] + v[2]], fn);
    },
    at(v, fn) { push([1, 0, 0, 0, 1, 0, 0, 0, 1], v, fn); },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    front(fn) { strong++; fn(); strong--; }, // 重なる部品との境に線を引く
    soft(fn) { noline++; fn(); noline--; }, // 外周線を付けない（光・液体の筋など）
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, a - cx, 0, 1, 0, cy + b, 0, -1, 0, b - cy, 0, 0, 1, cz + c, 0, 0, -1, c - cz] }, [cx, cy, cz], Math.hypot(a, b, c), mat, pat);
    },
    pz(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    py(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    px(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    cone(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)] }, [cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat);
    },
    cyl(cx, cy, z0, z1, r, mat, pat) { S.cone(cx, cy, z0, z1, r, r, mat, pat); },
    ring(cx, cy, z0, z1, R, r, mat, pat) { add(3, { q: [cx, cy, z0, z1, R, r] }, [cx, cy, (z0 + z1) / 2], Math.hypot(R, (z1 - z0) / 2), mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz] }, [cx, cy, cz], Math.max(rx, ry, rz), mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点間の丸棒（r0→r1）
    bar(p, q, r0, r1, mat, pat) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = [d[0] / l, d[1] / l, d[2] / l];
      let u = Math.abs(w[2]) < 0.9 ? [-w[1], w[0], 0] : [0, -w[2], w[1]];
      const m = Math.hypot(u[0], u[1], u[2]); u = [u[0] / m, u[1] / m, u[2] / m];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      push([u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], p, () => S.cone(0, 0, 0, l, r0, r1, mat, pat));
    },
    tube(pts, r, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          S.ball(pts[i], r, mat, pat);
          if (i) S.bar(pts[i - 1], pts[i], r, r, mat, pat);
        }
      });
    },
    // 以下は立体の上に重ねる点描（手前の立体には隠れる）
    dot(p, c, tol, dx, dy) { const s = scr(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 3 : tol), c]); },
    seg(p, q, c, tol, w) {
      const a = scr(p), b = scr(q), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1), t = tol === undefined ? 3 : tol;
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n), z = a[2] + (b[2] - a[2]) * i / n + t;
        over.push([x, y, z, c]);
        if (w > 1) over.push([x, y + 1, z, c]);
      }
    },
    path(pts, c, tol, w) { for (let i = 1; i < pts.length; i++) S.seg(pts[i - 1], pts[i], c, tol, w); },
    // 地面と平行な円弧（波紋など）
    arc(p, r, a0, a1, c, w, tol) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / 3)), pts = [];
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]]); }
      S.path(pts, c, tol, w);
    },
    stamp(p, rows, pal, tol, dx, dy) {
      const s = scr(p), h = rows.length, w = rows[0].length;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (rows[j][i] !== ".") over.push([s[0] - (w >> 1) + i + (dx || 0), s[1] - (h >> 1) + j + (dy || 0), s[2] + (tol === undefined ? 4 : tol), pal[rows[j][i]]]);
      }
    },
    // 十字のきらめき（r=0..3）
    glint(p, r, c, dx, dy) {
      if (r < 0) return;
      const s = scr(p), x = s[0] + (dx || 0), y = s[1] + (dy || 0);
      over.push([x, y, 1e9, WHITE]);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? (c || hx("#ffd84a")) : WHITE;
        over.push([x - k, y, 1e9, q], [x + k, y, 1e9, q], [x, y - k, 1e9, q], [x, y + k, 1e9, q]);
      }
    },
    tw(t, at, p, c, dx, dy) { const u = (t - at + N) % N; if (u < 8) S.glint(p, [0, 1, 2, 3, 3, 2, 1, 0][u], c, dx, dy); },
    scr
  };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1];
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      const kk = p.k === 1 ? q[5] : 0, w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (A < -1e-9) { // 視線が側面の傾きより急なときは、解の外側が立体の内部
        const D = B * B - A * C;
        if (D > 0) {
          const sq = Math.sqrt(D), r0 = Math.min((-B - sq) / A, (-B + sq) / A), r1 = Math.max((-B - sq) / A, (-B + sq) / A);
          if (zb >= r1 && q[4] + kk * (oz + zb * dz - q[2]) >= 0) sa = r1; else sb = r0;
        }
      } else if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      const lo = Math.max(sa, za), top = Math.min(sb, zb);
      if (top < lo) return false;
      s = top;
      let inner = false;
      if (p.k === 3) {
        const Ci = ux * ux + uy * uy - q[5] * q[5], Ai = dx * dx + dy * dy, Bi = ux * dx + uy * dy, D = Bi * Bi - Ai * Ci;
        if (D > 0 && Ai > 1e-9) {
          const ia = (-Bi - Math.sqrt(D)) / Ai, ib = (-Bi + Math.sqrt(D)) / Ai;
          if (s > ia && s < ib) { if (ia < lo) return false; s = ia; inner = true; }
        }
      }
      if (inner) {
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = -x / l; hny = -y / l; hnz = 0.1;
      } else if (zb <= sb) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function paint(list, L) {
    for (const p of list) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (L.col[i] && L.dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const d = X0 + Y0 + 3 * hs;
          if (L.col[i] && d <= L.dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || r; }
          L.dep[i] = d; L.oid[i] = p.id;
          L.flg[i] = p.f | (nz > 0.9 ? 2 : 0) | (nz < 0.5 ? 8 : 0);
          L.col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          L.lin[i] = r[0]; L.hil[i] = r[4];
        }
      }
    }
  }

  let baseOver = null;
  function render(t) {
    if (!baseOver) {
      prims = []; over = []; nid = 0;
      still(S);
      paint(prims, base);
      baseOver = over;
    }
    work.col.set(base.col); work.lin.set(base.lin); work.hil.set(base.hil); work.dep.set(base.dep); work.oid.set(base.oid); work.flg.set(base.flg);
    prims = []; over = []; nid = 400;
    move(t, S);
    paint(prims, work);
    const col = work.col, dep = work.dep, oid = work.oid, flg = work.flg;
    out.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        const a = i - 1, b = i + 1, u = i - size, v = i + size;
        if (col[i]) {
          let c = col[i];
          const lim = d => dep[d] > dep[i] + (flg[d] & 1 ? 0.7 : 6);
          if (col[a] && oid[a] !== oid[i] && lim(a)) c = work.lin[a];
          else if (col[b] && oid[b] !== oid[i] && lim(b)) c = work.lin[b];
          else if (col[u] && oid[u] !== oid[i] && lim(u)) c = work.lin[u];
          else if (col[v] && oid[v] !== oid[i] && lim(v)) c = work.lin[v];
          else if ((flg[i] & 2) && col[v] && oid[v] === oid[i] && (flg[v] & 8)) c = work.hil[i];
          out[i] = c;
        } else if ((col[a] && !(flg[a] & 4)) || (col[b] && !(flg[b] & 4)) || (col[u] && !(flg[u] & 4)) || (col[v] && !(flg[v] & 4))) out[i] = OUT;
      }
    }
    for (const list of [baseOver, over]) {
      for (const q of list) {
        const x = q[0], y = q[1];
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= q[2]) out[i] = q[3];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

const pave = ramp("#a9a4b8", 0.45), paveB = ramp("#948fa6", 0.45), curb = ramp("#6d6785"), metal = ramp("#8d93ab", 0.55), steel = ramp("#d5dbe8", 0.6);
const yel = ramp("#f7c325"), black = ramp("#35304a"), redOn = ramp("#ff3b34", 0.35), redOff = ramp("#8e2a34"), hole = ramp("#2a2238"), arrow = hx("#f08a1e");
function still(S) {
  S.box(0, 0, 2, 22, 22, 2, curb, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return null;
    if (Math.abs(x % 11) < 0.7 || Math.abs(y % 11) < 0.7) return curb;
    return ((Math.floor((x + 33) / 11) + Math.floor((y + 33) / 11)) % 2) ? paveB : pave;
  });
  S.front(() => S.ring(0, 0, 4, 6, 15, 9.6, metal));
  S.cyl(0, 0, 4, 4.4, 9.6, hole);
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; S.dot([Math.cos(a) * 12.4, Math.sin(a) * 12.4, 6.2], black[0], 3); S.dot([Math.cos(a) * 12.4, Math.sin(a) * 12.4, 6.2], black[0], 3, 1, 0); }
}
function move(t, S) {
  const u = t < 6 ? 1 : t < 18 ? 1 - (t - 6) / 12 : t < 24 ? 0 : t < 36 ? (t - 24) / 12 : 1;
  const e = u * u * (3 - 2 * u), h = 9 + e * 27;
  S.front(() => S.cyl(0, 0, 4, h, 9, steel, (x, y, z) => {
    const d = h - z;
    if (d > 5 && d < 11) return ((Math.atan2(y, x) * 9 / TAU + d * 0.12 + 40) % 1) < 0.5 ? yel : black;
    return Math.abs(Math.atan2(y, x) - 1.2) < 0.13 ? ramp("#ffffff", 0.2) : null;
  }));
  const on = (t % 12) < 6;
  S.front(() => S.cyl(0, 0, h, h + 3.4, 10, on ? redOn : redOff));
  S.front(() => S.ell(0, 0, h + 3.4, 7.5, 7.5, 3.4, steel));
  if (on) {
    for (const d of [[-1, 0], [1, 0], [-1, -0.7], [1, -0.7]]) for (let k = 12; k <= 16; k++) S.dot([0, 0, h + 3], redOn[2], 999, Math.round(d[0] * k), Math.round(d[1] * k * 0.8));
  }
  S.glint([-1, 6, h + 6], on ? 2 : 0);
  const moving = (t >= 6 && t < 18) || (t >= 24 && t < 36);
  if (moving) {
    const up = t >= 24, k = (t % 6);
    for (const s of [[-17, 17], [17, -17]]) {
      const o = S.scr([s[0], s[1], 0]), y = -16 + (up ? -k : k);
      for (let j = 0; j < 4; j++) for (let i = -j; i <= j; i++) S.dot([s[0], s[1], 0], arrow, 999, i, y + (up ? j : -j));
      for (let j = 4; j < 8; j++) for (let i = -1; i <= 1; i++) S.dot([s[0], s[1], 0], arrow, 999, i, y + (up ? j : -j));
    }
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pedestrian_bollard_retract_iso;
}
]);
