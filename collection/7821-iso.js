window.pixelBatch("7821-iso",[
function(){
const aircraft_black_box_iso = (() => {
  // 海中でも目立つ鮮やかな橙の飛行記録装置　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 51, K = 0.845;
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

const orange = ramp("#ff6a13", 0.5), orangeD = ramp("#c8480e"), band = ramp("#f4f6fc", 0.35), dark = ramp("#46405e"), metal = ramp("#c6cddd", 0.6), metalD = ramp("#848ca8");
const ledOn = ramp("#5dff7a", 0.3), ledOff = ramp("#2b6a46"), wave = hx("#2a8ee8"), wave2 = hx("#7cc8ff");
function still(S) {
  for (const x of [-18, 12]) S.front(() => S.box(x, 0, 2.5, 4, 18, 2.5, dark));
  S.front(() => S.box(-3, 0, 19, 20, 15, 14, orange, (x, y, z, nx, ny, nz) => {
    const u = x + 3;
    if (Math.abs(u + 12) < 3 || Math.abs(u - 12) < 3) return band;
    if (ny > 0.5) {
      if (Math.abs(u) < 6.5 && Math.abs(z - 19) < 6) {
        if (Math.abs(u) > 5.4 || Math.abs(z - 19) > 4.9) return orangeD;
        return (Math.abs(z - 21) < 0.8 || Math.abs(z - 17.5) < 0.8) && Math.abs(u) < 3.8 ? dark : band;
      }
      if (z < 7.4 || z > 30.6) return orangeD;
    }
    if (nx > 0.5 && (z < 7.4 || z > 30.6 || Math.abs(y) > 13.4)) return orangeD;
    return null;
  }));
  S.front(() => S.box(-9, -3, 34.6, 8, 7, 1.8, dark));
  for (const c of [[-21.6, 13.6], [15.6, 13.6], [15.6, -13.6], [-21.6, -13.6]]) S.dot([c[0], c[1], 34], metal[4], 3);
  S.front(() => { S.box(18.4, 4, 11, 2, 3, 3, dark); S.box(18.4, -6, 11, 2, 3, 3, dark); });
  S.front(() => S.bar([23, -10, 14], [23, 11, 14], 6, 6, metal, (x, y, z) => (Math.abs(z - 3) < 1.1 || Math.abs(z - 18) < 1.1) ? metalD : null));
  S.front(() => S.bar([23, 11, 14], [23, 14, 14], 4, 3.4, dark));
}
function move(t, S) {
  const on = t % 16 < 8;
  S.front(() => S.ell(-9, -3, 36.6, 3, 3, 2.6, on ? ledOn : ledOff));
  if (on) S.glint([-10, -2, 39], 2, ledOn[2]);
  for (let k = 0; k < 3; k++) {
    const u = ((t / 24) + k / 3) % 1, r = 7 + u * 11, y = 15 + u * 5;
    const pts = [];
    for (let i = 0; i <= 18; i++) { const a = -1.15 + i / 18 * 3.4; pts.push([23 + Math.cos(a) * r, y, 14 + Math.sin(a) * r]); }
    S.path(pts, u < 0.55 ? wave : wave2, 4, u < 0.55 ? 2 : 1);
  }
  S.tw(t, 6, [-18, 15, 30]);
  S.tw(t, 28, [12, 15, 10]);
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return aircraft_black_box_iso;
},
function(){
const diatom_radiolarian_star_iso = (() => {
  // 放射状のガラス骨格を持つ放散虫標本　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 65, K = 0.677;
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

const glass = ramp("#bfeaf8", 0.45), rib = ramp("#f4fdff", 0.3), pore = ramp("#3f86b8", 0.5), core = ramp("#64c8e8", 0.45), spine = ramp("#9ad8f4", 0.55), tip = ramp("#ffffff", 0.35);
const C = 34, R = 18;
const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
for (let i = 0; i < 4; i++) for (const e of [0.62, -0.62]) {
  const a = i * TAU / 4 + TAU / 8;
  dirs.push([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]);
}
const sites = dirs.slice();
for (let i = 0; i < 4; i++) for (const e of [0, 1.0, -1.0]) {
  const a = i * TAU / 4 + (e ? 0 : TAU / 8);
  sites.push([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]);
}
for (let i = 0; i < 8; i++) for (const e of [0.34, -0.34]) {
  const a = i * TAU / 8 + TAU / 16;
  sites.push([Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)]);
}
function still(S) {}
function move(t, S) {
  const turn = t / N * TAU / 4 + 0.2;
  S.rot(Rz(turn), [0, 0, C], null, () => {
    dirs.forEach((d, i) => {
      const len = i < 6 ? 33 : 29;
      const a = [d[0] * (R - 3), d[1] * (R - 3), C + d[2] * (R - 3)], b = [d[0] * len, d[1] * len, C + d[2] * len];
      S.front(() => { S.bar(a, b, 1.9, 0.6, spine); S.ball([d[0] * (R + 5), d[1] * (R + 5), C + d[2] * (R + 5)], 2, glass); S.ball(b, 1.3, tip); });
    });
    S.front(() => S.ell(0, 0, C, R, R, R, glass, (x, y, z) => {
      const v = [x / R, y / R, (z - C) / R];
      let a = -2, b = -2;
      for (const s of sites) {
        const d = v[0] * s[0] + v[1] * s[1] + v[2] * s[2];
        if (d > a) { b = a; a = d; } else if (d > b) b = d;
      }
      const gap = Math.acos(Math.min(1, b)) - Math.acos(Math.min(1, a));
      if (gap < 0.11) return rib;
      return Math.acos(Math.min(1, a)) < 0.17 ? (v[0] * 0.3 + v[2] > 0.6 ? core : pore) : glass;
    }));
  });
  S.tw(t, 2, [-10, 8, C + 14], hx("#8fd8ff"));
  S.tw(t, 17, [14, -4, C + 8], hx("#8fd8ff"));
  S.tw(t, 31, [4, 18, C - 6], hx("#8fd8ff"));
  S.tw(t, 40, [-22, -4, C + 26], hx("#8fd8ff"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return diatom_radiolarian_star_iso;
},
function(){
const climbing_cam_device_iso = (() => {
  // 岩の割れ目に噛み合う登攀用カム器具　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 63, K = 0.881;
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

const blue = ramp("#2785f0", 0.55), blueD = ramp("#1a55b0"), blueL = ramp("#7cc4ff", 0.4), steel = ramp("#cbd2e2", 0.6), steelD = ramp("#7f87a4"), red = ramp("#e63c3c", 0.55), sling = ramp("#f5b82a", 0.5), wire = hx("#565c7c"), wireL = hx("#aab2cc");
const fan = (a0, a1, r) => {
  const pts = [[0, 40]];
  for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8, rr = r * (0.86 + 0.14 * i / 8); pts.push([Math.cos(a) * rr, 40 + Math.sin(a) * rr]); }
  return pts;
};
function still(S) {}
function move(t, S) {
  const k = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 30 ? 1 : t < 34 ? 1 - (t - 30) / 4 : 0;
  const e = k * k * (3 - 2 * k), drop = e * 7;
  S.rot(Rz(-Math.PI / 4), [0, 0, 0], null, () => {
    const lobe = (side, y, mat) => {
      const rot = side * e * 0.62;
      const a0 = side < 0 ? Math.PI * 0.56 : -0.14 * Math.PI, a1 = side < 0 ? Math.PI * 1.14 : 0.44 * Math.PI;
      const pts = fan(side < 0 ? a0 : a1, side < 0 ? a1 : a0, 21);
      S.rot(Ry(rot), [0, y, 40], null, () => S.front(() => S.py(y - 2, y + 2, pts, mat, (px, py, pz, nx, ny, nz) => {
        const r = Math.hypot(px, pz - 40);
        if (Math.abs(ny) < 0.5) return r > 16 ? (((Math.atan2(pz - 40, px) * 11) % 1 + 1) % 1 < 0.5 ? blueD : blueL) : null;
        if (r > 17 ) return blueL;
        if (r > 7.5 && r < 12.5 && Math.abs(Math.atan2(pz - 40, px * side) - 0.62) < 0.34) return blueD;
        return null;
      })));
    };
    lobe(-1, -4, blueD); lobe(1, -4, blueD);
    S.front(() => S.bar([0, -7, 40], [0, 8, 40], 3, 3, steelD));
    lobe(-1, 3, blue); lobe(1, 3, blue);
    S.front(() => S.bar([0, 5, 40], [0, 8.6, 40], 4, 4, steel));
    S.front(() => S.ball([0, 9, 40], 2.2, steel));
    S.front(() => S.bar([0, 0, 38], [0, 0, 6], 2.6, 2.6, steel, (x, y, z) => (z % 5) < 1.2 ? steelD : null));
    for (const s of [-1, 1]) {
      const a = [s * (13 - e * 5), 6, 46 - e * 6], b = [s * 8, 6, 20 - drop];
      S.seg(a, b, wire, 4, 1);
      S.seg([a[0] + 0.8, a[1], a[2]], [b[0] + 0.8, b[1], b[2]], wireL, 4);
    }
    S.front(() => { S.bar([-10, 3, 19 - drop], [10, 3, 19 - drop], 3.2, 3.2, red); S.ball([-10.5, 3, 19 - drop], 3.8, red); S.ball([10.5, 3, 19 - drop], 3.8, red); });
    S.front(() => S.tube([[-3.5, 0, 6], [-6, 0, 1], [-5, 0, -5], [0, 0, -7], [5, 0, -5], [6, 0, 1], [3.5, 0, 6], [-3.5, 0, 6]], 1.9, sling));
    if (t >= 18 && t < 28) for (const s of [-1, 1]) {
      const o = 24 + (t - 18) * 0.4;
      S.seg([s * o, 0, 46], [s * (o - 5), 0, 45], hx("#2785f0"), 999, 2);
      S.seg([s * (o - 2), 0, 55], [s * (o - 6), 0, 51], hx("#2785f0"), 999, 2);
    }
  });
  S.tw(t, 2, [-9, 5, 50], hx("#8fd0ff"));
  S.tw(t, 36, [7, -5, 52], hx("#8fd0ff"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return climbing_cam_device_iso;
},
function(){
const chinese_tang_jacket_iso = (() => {
  // チャイナ結びボタンが並ぶ深紅の唐装上着　12fps・48コマ（アイソメトリック立体）
  const OX = 43, OY = 60, K = 0.92;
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

const silk = ramp("#d01f33", 0.55), silkD = ramp("#98132c", 0.55), gold = ramp("#f4bd33", 0.55), cuff = ramp("#f7ead2", 0.4), lining = ramp("#5e1028"), goldF = flat("#ffd76a");
const flower = [[-9, 13], [9, 24], [-8.5, 29], [8.5, 9]];
function still(S) {}
function move(t, S) {
  const sway = Math.sin(t * TAU / N) * 0.6, H = 7;
  const body = [[-16, 0], [16, 0], [14.5, 18], [15, 36], [8, 41], [-8, 41], [-15, 36], [-14.5, 18]];
  for (const s of [-1, 1]) {
    const elbow = [s * (22 + sway * s), 0, 26], hand = [s * (25.5 + sway * s), 1.5, 14];
    S.front(() => S.grp(() => { S.bar([s * 12, 0, 35], elbow, 6, 5.4, s < 0 ? silk : silkD); S.ball(elbow, 5.4, s < 0 ? silk : silkD); S.bar(elbow, hand, 5.4, 5.8, s < 0 ? silk : silkD); }));
    S.front(() => S.bar(hand, [hand[0] + s * 1, 2, 10], 6, 6.2, cuff, (x, y, z) => z < 1 ? gold : null));
  }
  S.front(() => S.py(-H, H, body, silk, (x, y, z, nx, ny, nz) => {
    if (nz > 0.6) return null;
    if (ny > 0.5) {
      if (z < 2.6 || Math.abs(z - 4.4) < 0.6) return gold;
      if (Math.abs(x) < 0.7) return silkD;
      if (Math.abs(x) > 12.6 && z < 16) return silkD;
      for (const f of flower) { const d = Math.hypot(x - f[0], z - f[1]); if (d < 3.2 && d > 1.9) return gold; if (d < 0.9) return gold; }
      return ((Math.floor(x * 0.5 + z * 0.5) % 7 === 0) && (Math.floor(x * 0.5 - z * 0.5 + 40) % 7 === 0)) ? silkD : null;
    }
    return z < 2.6 ? gold : silkD;
  }));
  S.cyl(0, 0, 40, 41.6, 6, lining);
  S.front(() => S.ring(0, 0, 40, 47, 8, 6.2, silk, (x, y, z) => z > 45.4 || Math.abs(Math.atan2(y, x) - Math.PI / 2) < 0.16 ? gold : null));
  for (let i = 0; i < 5; i++) {
    const z = 36 - i * 6.4, on = ((t - i * 6 + N) % N) < 9;
    const m = on ? [gold[1], gold[2], gold[3], gold[4], gold[4]] : gold;
    S.seg([-6, H + 0.5, z], [6, H + 0.5, z], on ? goldF[0] : gold[1], 3, 2);
    for (const s of [-1, 1]) S.dot([s * 6.4, H + 0.5, z], gold[0], 4);
    S.front(() => S.ell(0, H + 0.6, z - 0.4, 2.5, 2.2, 2.5, m));
    const u = (t - i * 6 + N) % N;
    if (u < 8) S.glint([(i % 2 ? 4 : -4), H + 3, z + 1], [1, 2, 3, 3, 2, 2, 1, 0][u], hx("#ffe27a"));
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return chinese_tang_jacket_iso;
},
function(){
const blueberry_milk_swirl_iso = (() => {
  // 紫と白の渦が可愛いブルーベリーミルク　12fps・48コマ（アイソメトリック立体）
  const OX = 36, OY = 63, K = 0.92;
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

const milk = ramp("#fbf8ff", 0.3), purple = ramp("#6a32b0", 0.5), lilac = ramp("#b492e8", 0.4), glass = ramp("#d4ecfa", 0.38), glassD = ramp("#a4c8e8", 0.4), shine = ramp("#ffffff", 0.1);
const ice = ramp("#dff2ff", 0.35), berry = ramp("#3f3f9e", 0.55), bloom = ramp("#8a8ae0", 0.4), mint = ramp("#54b84a"), straw = ramp("#ff6f9c"), strawL = ramp("#ffd4e2", 0.3);
const R = 18, L = 32;
function still(S) {
  S.cyl(0, 0, 0, 2, R - 1, glassD);
}
function move(t, S) {
  const p = t / N, turn = p * TAU;
  S.front(() => S.cyl(0, 0, 2, L, R, milk, (x, y, z, nx, ny, nz) => {
    const a = Math.atan2(y, x), r = Math.hypot(x, y);
    if (nz > 0.5) {
      const s = ((a * 2 / TAU - r * 0.085 - p * 2 + 100) % 1);
      return r > R - 1.3 ? glass : s < 0.3 ? purple : s < 0.45 ? lilac : null;
    }
    if (Math.abs(a - 2.05) < 0.1 && z > 6 && z < 28) return shine;
    if (Math.abs(a - 1.8) < 0.04 && z > 9 && z < 22) return shine;
    if (z < 4.2) return glassD;
    const wave = z - (11 + Math.sin(a * 2 + turn) * 6 + Math.sin(a * 3 - turn) * 2);
    if (wave < 0) return purple;
    if (wave < 2.6) return lilac;
    const w2 = z - (23 + Math.sin(a * 3 + turn + 2) * 4);
    if (Math.abs(w2) < 1.7) return purple;
    if (Math.abs(w2) < 3) return lilac;
    return null;
  }));
  S.front(() => S.ring(0, 0, L, L + 7, R + 0.3, R - 1.6, glass, (x, y, z) => z > L + 5.4 ? shine : null));
  const bob = i => Math.sin(turn * 2 + i * 2.4) * 1.6;
  for (const c of [[-7, -6, 0.5, 0], [8, 3, -0.6, 1], [-5, 9, 0.2, 2]]) {
    const z = L + 1.6 + bob(c[3]) * 0.6;
    S.rot(mul(Rz(c[2]), Rx(0.25)), [c[0], c[1], z], null, () => S.front(() => S.box(c[0], c[1], z, 4.6, 4.6, 3.6, ice, (x, y, zz) => Math.abs((x - c[0]) - (y - c[1])) < 0.8 && zz > z ? shine : null)));
  }
  for (const c of [[-4, -1, 0], [5, 7, 1]]) {
    const q = [c[0], c[1], L + 9 + bob(c[2] + 3) * 1.4];
    S.front(() => S.ball(q, 6, berry, (x, y, z) => Math.hypot(x - q[0] - 0.6, y - q[1] - 0.6) < 1.7 && z > q[2] + 4 ? flat("#1d1846") : null));
    S.dot([q[0] - 2, q[1] + 3, q[2] + 3], bloom[4], 7); S.dot([q[0] - 2, q[1] + 3, q[2] + 3], bloom[3], 7, 1, 0); S.dot([q[0] - 2, q[1] + 3, q[2] + 3], bloom[3], 7, 0, 1);
  }
  S.front(() => S.pz(L + 6, L + 7.4, [[-1, -7], [5, -13], [12, -11], [9, -7], [4, -5]], mint, (x, y) => Math.abs(x + y + 2) < 0.7 ? milk : null));
  S.front(() => S.bar([7, -8, L - 2], [13, -17, L + 24], 1.7, 1.7, straw, (x, y, z) => (z % 6) < 2.6 ? strawL : null));
  S.tw(t, 10, [-8, 16, 24], hx("#c9a8ff"));
  S.tw(t, 32, [R - 3, -R + 3, L + 6], hx("#8fd0ff"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blueberry_milk_swirl_iso;
},
function(){
const japanese_suiban_stone_iso = (() => {
  // 白砂と丸石を配した小さな水盤盆石飾り　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.782, OX = 43, OY = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const pot = R("120f1c 1f1b2c 302c44 4a4766 8d8cb4");
  const sand = R("9a93a0 bdb6bd d9d4d4 f2efe8 ffffff");
  const rock = R("17161f 26252f 383844 52535f 7c7f8c");
  const moss = R("23422a 33622f 4f8a38 78b344 b4dc62");
  const warm = hex("#fff3c4"), groove = hex("#c3bcc4"), lit = hex("#ffe9a0");
  return function (t) {
    const sweep = -46 + t * 2;
    cone(0, 0, 0, 2, 17, 21, pot);
    cone(0, 0, 2, 10, 24, 27, pot, (x, y, z, k) => (z > 8.6 ? pot[Math.min(4, k + 1)] : undefined), true);
    cone(0, 0, 2, 7, 23, 24.5, sand, (x, y) => {
      const d = Math.hypot((x + 5) * 0.95, y + 4), u = x - y;
      const ring = d % 5 < 1.25;
      if (u > sweep && u < sweep + 7) return ring ? lit : warm;
      return ring ? groove : sand[3];
    });
    ell(-6, -5, 11, 8, 7, 8, rock);
    ell(-9, -7, 18, 4.5, 4.5, 7, rock);
    ell(0, -4, 10, 5, 4.5, 5, rock);
    ell(11, 7, 9, 5, 4, 3.6, rock);
    ell(-8, 9, 8, 3, 3, 2.2, rock);
    ell(-9, -7, 23.5, 3, 3, 2, moss);
    ell(-4, 0, 14.5, 4.5, 3.6, 2.4, moss);
    ell(1, -3, 14, 3, 3, 2, moss);
    ell(10, 6, 12, 2.6, 2.4, 1.6, moss);
    for (const p of [[-10, -7, 25], [-3, 1, 17], [-5, 2, 16], [2, -3, 16]]) dot(p[0], p[1], p[2], moss[4], 3);
    const g = t % 24;
    if (g < 8) glint(sweep / 2 + 4, -sweep / 2 + 4, 9, g > 1 && g < 6 ? 2 : 1, lit);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return japanese_suiban_stone_iso;
},
function(){
const turmeric_dye_roots_iso = (() => {
  // 鮮やかな黄金を染める乾燥ウコンの根束　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 1, OX = 36, OY = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const skin = R("3a2016 5c3620 83522c ab7440 d49c60");
  const flesh = R("a84a06 d66c08 f2930c ffb818 ffdd48");
  const raffia = R("6e5426 93743a bd9a50 e0c272 f8e4a2");
  const bark = hex("#6b3f23"), pale = hex("#ffd23c"), deep = hex("#e07c0a"), gold = hex("#ffc41f");
  return function (t) {
    const rough = k => (x, y, z, lv) => (((Math.round(x * 1.3 + z) % 7) + 7) % 7 === 0 ? (lv > 1 ? skin[1] : bark) : undefined);
    function cut(cx, cy, cz, r, tip) {
      bar([cx, cy, cz], [cx + tip[0], cy + tip[1], cz + tip[2]], r, flesh, (x, y, z) => {
        const d = Math.hypot(x - cx - tip[0], y - cy - tip[1], z - cz - tip[2]);
        return d > r - 1 ? skin[2] : d > r * 0.62 ? flesh[3] : d > r * 0.34 ? deep : pale;
      });
    }
    function root(path, r) {
      group(() => {
        for (let s = 0; s < path.length - 1; s++) {
          const a = path[s], b = path[s + 1];
          for (let i = 0; i <= 6; i++) {
            const u = i / 6;
            const rr = r * (1 + 0.14 * Math.sin((s * 6 + i) * 1.9));
            ball(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, rr, skin, rough(s));
          }
        }
      });
    }
    root([[-19, -5, 5], [-8, -10, 6], [6, -11, 6], [15, -14, 6]], 5);
    root([[-8, -10, 8], [-10, -15, 16]], 2.8);
    root([[4, -11, 8], [10, -9, 15], [13, -10, 19]], 2.6);
    root([[-17, 2, 6], [-4, -1, 8], [8, -2, 6]], 5.4);
    root([[-4, -1, 10], [-2, -7, 17]], 2.8);
    cut(8, -2, 6, 5, [4.5, 1, 0]);
    cut(15, -14, 6, 4.4, [3.6, -0.6, 0]);
    cut(13, -10, 19, 2.6, [1.6, -0.3, 1.8]);
    for (let a = 0; a <= 12; a++) {
      const q = a / 12 * Math.PI;
      ball(-4, -5 + Math.cos(q) * 10, 6 + Math.sin(q) * 8, 1.3, raffia);
    }
    cone(3, 13, 0, 3, 12, 10, flesh);
    cone(3, 13, 3, 11, 10, 1, flesh, (x, y, z, k) => {
      const n = (Math.round(x * 3.1) * 7 + Math.round(y * 2.3) * 13 + Math.round(z * 2)) % 11;
      return n === 0 ? flesh[Math.min(4, k + 2)] : n === 5 ? flesh[Math.max(0, k)] : flesh[Math.min(4, k + 1)];
    });
    root([[-13, 10, 4], [-8, 15, 4]], 3.6);
    cut(-8, 15, 4, 3.4, [2.4, 2.4, 0.4]);
    for (let i = 0; i < 11; i++) {
      const p = (t / 48 + i * 0.273) % 1;
      const a = i * 2.4 + p * 3;
      const x = 3 + Math.cos(a) * (3 + p * 9), y = 13 + Math.sin(a) * (3 + p * 8), z = 9 + p * 22;
      if (p < 0.6 && i % 3 === 0) glint(x, y, z, p > 0.15 && p < 0.45 ? 2 : 1, gold);
      else if (p < 0.85) thin(() => { dot(x, y, z, gold, 8); dot(x, y, z - 1, deep, 7.9); });
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return turmeric_dye_roots_iso;
},
function(){
const marimbula_bass_box_iso = (() => {
  // 金属の舌が並ぶ座って弾く大型箱マリンブラ　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 1, OX = 44, OY = 58;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const wood = R("3b1d14 6a3418 985022 c47430 eba050");
  const lid = R("4a2614 7c4420 b06a2c d8923e f6bc66");
  const metal = R("444a66 6c7694 98a6c0 ccd8ea ffffff");
  const hole = hex("#1c0d12"), seam = hex("#5a2b14"), note = hex("#ff5d7a"), note2 = hex("#3fa9e8");
  return function (t) {
    box(-18, -10, 0, -13, -5, 3, wood);
    box(13, 5, 0, 18, 10, 3, wood);
    box(-18, 5, 0, -13, 10, 3, wood);
    box(13, -10, 0, 18, -5, 3, wood);
    box(-19, -11, 3, 19, 11, 34, wood, (x, y, z, k, nx, ny, nz) => {
      if (ny) {
        const d = Math.hypot(x, (z - 11.5) * 1.05);
        if (d < 7.2) return d > 5.6 && z < 11 ? seam : hole;
        if (d < 9) return lid[3];
        if (Math.abs(x) > 17 || z < 5 || z > 32) return lid[2];
        return Math.round(z) % 9 === 0 ? seam : undefined;
      }
      if (nz) return Math.abs(x) > 17 || Math.abs(y) > 9 ? lid[2] : ((Math.round(y) % 5) + 5) % 5 === 0 ? lid[2] : lid[3];
      return Math.abs(y) > 9 || z < 5 || z > 32 ? wood[2] : ((Math.round(z) % 9) === 0 ? wood[0] : undefined);
    });
    box(-18, 11, 29, 18, 13, 32, lid);
    for (let i = 0; i < 6; i++) {
      const x = -15 + i * 5.9;
      const age = (t - i * 8 + 48) % 48;
      const bend = age < 16 ? Math.sin(age * 1.9) * (16 - age) / 16 * 3.6 + (age < 2 ? 2 : 0) : 0;
      const low = 21 + Math.abs(2.5 - i) * 0.6;
      const y1 = 14.5 + bend;
      quad([x - 2.1, 13.5, 31], [x + 2.1, 13.5, 31], [x + 2.1, y1, low + bend * 0.5], [x - 2.1, y1, low + bend * 0.5], metal,
        (px) => (px < x - 0.8 ? metal[4] : px > x + 1.1 ? metal[1] : metal[2]));
      bar([x - 2.1, y1, low + bend * 0.5], [x + 2.1, y1, low + bend * 0.5], 0.9, metal);
      bar([x - 1, 13.5, 30.5], [x + 1, 13.5, 30.5], 1.1, metal);
      if (age < 20) {
        const c = i % 2 ? note : note2;
        thin(() => stamp(x * 0.9 - 2, 15, 37 + age * 0.55, ["..oo", "..o.", "..o.", "ooo.", "oo.."], { o: c }));
      }
    }
    bar([-18, 14, 28], [18, 14, 28], 1.2, lid);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return marimbula_bass_box_iso;
},
function(){
const umbrella_drip_sleeve_iso = (() => {
  // 濡れた傘を包んで運ぶ水玉柄の吸水傘カバー　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 1, OX = 40, OY = 69;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const navy = R("0f1440 182068 26329a 3848c0 6478e8");
  const pile = R("8a7a70 b4a494 d8ccbc f4ecdc ffffff");
  const cane = R("4a2810 7a4418 a86624 d28c38 f4b860");
  const white = hex("#ffffff"), pale = hex("#c4d4ff"), water = hex("#6fd0ff"), foam = hex("#dff6ff");
  return function (t) {
    const sway = Math.sin(t / 48 * TAU) * 1.2;
    bar([0, 0, -3], [0, 0, 1], 2, cane);
    cone(0, 0, 0, 5, 4, 8, navy);
    cone(0, 0, 5, 42, 8, 11, navy, (x, y, z, k) => {
      const a = Math.atan2(y, x) * 10.5, row = Math.floor(z / 8);
      const u = ((a + (row % 2) * 4.2) % 8.4 + 8.4) % 8.4 - 4.2, v = (z % 8) - 4;
      if (u * u + v * v < 6) return k > 1 ? white : pale;
      return undefined;
    });
    cone(0, 0, 40, 43, 11, 11.4, navy);
    group(() => {
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * TAU;
        ball(Math.cos(a) * 10.4, Math.sin(a) * 10.4, 44 + (i % 2) * 0.8, 2.3, pile);
      }
    });
    cone(0, 0, 42, 44, 8.5, 8.5, navy);
    bar([0, 0, 43], [sway * 0.4, -sway * 0.4, 55], 1.8, navy);
    for (let i = 0; i <= 14; i++) {
      const q = Math.PI * i / 14;
      ball(sway * 0.4 + 4 - Math.cos(q) * 4, -sway * 0.4 - 4 + Math.cos(q) * 4, 55 + Math.sin(q) * 5, 1.8, cane);
    }
    for (let i = 0; i <= 18; i++) {
      const q = Math.PI * i / 18;
      ball(-Math.cos(q) * 9.5, Math.cos(q) * 9.5, 43 + Math.sin(q) * 9 + Math.sin(q) * sway * 0.5, 1.2, navy);
    }
    const drops = [[0.55, 0], [1.25, 0.37], [2.0, 0.68], [0.95, 0.2], [1.65, 0.84]];
    for (const d of drops) {
      const p = (t / 48 + d[1]) % 1, a = d[0];
      const z = 37 - p * p * 34;
      const r = 8.6 + (z - 5) / 37 * 3;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (p < 0.82) thin(() => stamp(x, y, z, [".w.", "wWw", "www", ".w."], { w: water, W: white }, 3));
      else glint(x, y, z - 1, p < 0.91 ? 2 : 1, foam, 4);
    }
    const s = t % 16;
    if (s < 6) glint(-8, 8, 36 - (t > 23 ? 20 : 0), s > 1 && s < 4 ? 2 : 1, pale);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return umbrella_drip_sleeve_iso;
},
function(){
const fx_volcanic_ash_plume_iso = (() => {
  // 火の粉を混ぜた黒灰の煙が力強く湧き昇る噴煙　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.81, OX = 40, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const ash = R("17131d 27212d 3a333f 564d57 7e7378");
  const soot = R("120e17 1e1924 2e2833 443c47 665c63");
  const rock = R("1c1016 331a1c 4c2a24 6e4030 966044");
  const red = hex("#c22e14"), orange = hex("#ff6a12"), yellow = hex("#ffc423"), hot = hex("#fff2a0");
  return function (t) {
    cone(0, 0, 0, 9, 17, 9, rock, (x, y, z) => {
      const a = Math.atan2(y, x) * 9;
      if (Math.sin(a + z * 0.5) > 0.93 && z > 3) return z > 6 ? yellow : orange;
      return z > 8.5 && Math.hypot(x, y) < 7 ? ((Math.round(x + y + t / 3) % 4) ? orange : yellow) : undefined;
    });
    for (let i = 0; i < 13; i++) {
      const p = (i / 13 + t / 48) % 1;
      const r = (3.4 + 8.2 * Math.sin(Math.min(1, p * 1.25) * Math.PI / 2)) * (p > 0.8 ? Math.max(0.2, (1 - p) / 0.2) : 1);
      const a = i * 2.39;
      const wob = 1.5 + p * 7;
      const x = Math.cos(a) * wob - p * 3, y = Math.sin(a) * wob + p * 3, z = 9 + p * 42;
      const m = i % 2 ? ash : soot;
      ball(x, y, z, r, m, (px, py, pz, k, nx, ny, nz) => {
        const low = (pz - z) / r;
        if (p < 0.34 && low < -0.35) return low < -0.7 ? orange : red;
        const n = Math.sin((px - x) * 1.1) + Math.sin((py - y) * 1.1) + Math.sin((pz - z) * 1.3);
        if (p < 0.6 && n > 2.35) return n > 2.65 ? yellow : orange;
        return undefined;
      });
    }
    for (let i = 0; i < 22; i++) {
      const p = (t / 24 * (i % 3 === 0 ? 0.5 : 1) + i * 0.618) % 1;
      const a = i * 2.1 + p * 5;
      const rr = 5 + p * (10 + (i % 5) * 3);
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr, z = 8 + p * (30 + (i % 4) * 8);
      if (i % 5 === 0) glint(x, y, z, p < 0.6 ? 1 : 0, orange, 14);
      else thin(() => { dot(x, y, z, p < 0.4 ? yellow : orange, 14); dot(x, y, z - 1, p < 0.3 ? hot : red, 13.9); });
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return fx_volcanic_ash_plume_iso;
}
]);
