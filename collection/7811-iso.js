window.pixelBatch("7811-iso",[
function(){
const prism_bridge_beam_iso = (() => {
  // 虹色の光線が実体化して渡れる光橋床　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 49, K = 0.796;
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

const rock = ramp("#7a7496"), grass = ramp("#63b356"), cap = ramp("#f4c243"), crystal = ramp("#cfe8ff", 0.4), core = ramp("#8fc4f6", 0.45);
const bands = ["#f2545b", "#ff9a3c", "#ffd93d", "#5ed168", "#3fc3ee", "#4f7ae8", "#a466e0"].map(h => ramp(h, 0.35));
const hexa = (cx, r) => [0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * TAU / 6 + 0.3) * r, Math.sin(i * TAU / 6 + 0.3) * r]);
function still(S) {
  for (const x of [-28, 28]) {
    S.front(() => { S.cyl(x, 0, -4, 4, 9, rock); S.cone(x, 0, -12, -4, 3, 8, rock); S.cyl(x, 0, 4, 6, 9.5, grass); });
    S.front(() => S.cyl(x, 0, 6, 9, 7, cap));
    S.front(() => S.grp(() => {
      S.pz(9, 27, hexa(x, 5.6), crystal, (px, py) => Math.abs(py - 2) < 0.8 ? WHITE_R : null);
    }));
    for (let i = 0; i < 6; i++) S.front(() => S.cone(x, 0, 27 + i * 1.7, 28.7 + i * 1.7, 5.4 - i * 0.9, 4.5 - i * 0.9, i % 2 ? crystal : core));
  }
}
const WHITE_R = flat("#ffffff");
function move(t, S) {
  const p = t / N, wz = x => 9 + Math.sin(x * 0.19 - p * TAU * 2) * 2.2 * Math.cos(x * Math.PI / 46);
  S.front(() => S.grp(() => {
    for (let i = 0; i < 16; i++) {
      const x = -21.5 + i * 2.87 + 0.0;
      S.box(x, 0, wz(x), 1.55, 10.5, 1.3, bands[0], (lx, ly, lz, nx, ny, nz) => {
        const b = Math.max(0, Math.min(6, Math.floor((ly + 10.5) / 3)));
        const s = ((lx * 0.11 - p * 3 + b * 0.13 + 40) % 1);
        return s < 0.12 ? ramp_hi[b] : bands[b];
      });
    }
  }));
  for (let i = 0; i < 5; i++) {
    const u = (p + i / 5) % 1, x = -21 + u * 42, y = -7 + ((i * 5) % 15);
    const q = [x, y, wz(x) + 3 + Math.sin(u * TAU * 2) * 1];
    S.dot(q, WHITE, 4); S.dot(q, WHITE, 4, 1, 0); S.dot(q, WHITE, 4, -1, 0); S.dot(q, WHITE, 4, 0, -1); S.dot(q, WHITE, 4, 0, 1);
  }
  S.tw(t, 4, [-28, 3, 36], hx("#a9d8ff"));
  S.tw(t, 28, [28, 3, 30], hx("#a9d8ff"));
  S.tw(t, 16, [-28, 6, 20], hx("#ffd6f0"));
  S.tw(t, 40, [28, 6, 18], hx("#ffd6f0"));
}
const ramp_hi = ["#ffa6a9", "#ffd09a", "#fff2a8", "#b4f2b0", "#aee8fb", "#a9c2fb", "#d9b6f8"].map(h => ramp(h, 0.2));
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return prism_bridge_beam_iso;
},
function(){
const bg_autumn_persimmon_eaves_iso = (() => {
  // 軒先に橙の干し柿が連なる秋の古民家風景　12fps・48コマ（アイソメトリック立体）
  const OX = 37, OY = 57, K = 0.559;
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

const wood = ramp("#8a5332", 0.55), woodD = ramp("#5a3428", 0.55), board = ramp("#c08a50", 0.5), paper = ramp("#f6edd6", 0.3);
const tile = ramp("#47517a", 0.55), tileD = ramp("#2e3354"), ridge = ramp("#6a7494", 0.5), kaki = ramp("#f4761a", 0.45), calyx = ramp("#6e7a2c"), cord = hx("#6a4a32");
const moss = ramp("#8d9440"), m1 = ramp("#c4472c"), m2 = ramp("#e89428"), m3 = ramp("#a8353e"), pine = ramp("#4d7a3a");
const leafC = [hx("#e2542a"), hx("#f0a228"), hx("#b8382c")];
const roofTop = [tile[0], tile[0], tile[1], tile[2], tile[2]], rib = [ridge[0], ridge[1], ridge[1], ridge[2], ridge[2]];
function hill(S, x, y, h, r, a, b) {
  S.front(() => S.grp(() => { S.cone(x, y, 3, 3 + h, r, 4, a); S.ball([x, y, 3 + h], 4.4, a); }));
  for (let i = 0; i < 16; i++) {
    const v = (i % 4) / 4 + 0.08, q = 0.2 + (i * 0.83) % 2.0, rr = r + (4 - r) * v;
    S.front(() => S.ball([x + Math.cos(q) * rr * 0.9, y + Math.sin(q) * rr * 0.9, 3 + h * v + 1], 3.1 - v, [b, m2, a, pine, m3][i % 5]));
  }
}
function still(S) {
  S.box(4, -2, 1.5, 34, 22, 1.5, moss, (x, y, z, nx, ny, nz) => nz > 0.5 && ((Math.floor(x * 1.3) * 7 + Math.floor(y * 1.7) * 3 + 990) % 13) === 0 ? m2 : null);
  hill(S, 27, -13, 35, 11, m1, m2);
  hill(S, 31, 6, 19, 7.5, m2, m1);
  S.front(() => S.box(-8, 0, 5, 20, 15, 2, board, (x, y, z, nx, ny, nz) => nz > 0.5 && ((y + 40) % 4.6) < 0.8 ? wood : null));
  S.front(() => S.box(-8, -13, 30, 19, 2, 23, paper, (x, y, z, nx, ny, nz) => {
    if (ny < 0.5) return null;
    if (z < 13) return ((x + 48) % 5) < 0.9 ? woodD : wood;
    if (z < 14.6 || z > 49 || ((x + 8 + 57) % 9.5) < 0.9 || Math.abs(z - 26) < 0.6 || Math.abs(z - 38) < 0.6) return woodD;
    return null;
  }));
  for (const x of [-27, 11]) S.front(() => S.box(x, -10, 31, 1.8, 1.8, 24, woodD));
  S.front(() => S.px(-32, 17, [[-17, 63], [-17, 59], [3, 51], [3, 55]], roofTop, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return ((x + 64) % 5) < 1.3 ? rib : (((y + 40) % 6) < 1 ? tileD : null);
    if (ny > 0.5) return ((x + 64) % 5) < 1.8 ? ridge : tileD;
    return woodD;
  }));
  S.front(() => S.box(-7.5, -16.5, 63.4, 26, 1.8, 1.5, ridge));
  S.front(() => S.bar([-31, 3, 50], [16, 3, 50], 1.3, 1.3, wood));
}
function move(t, S) {
  const p = t / N;
  [-23, -8, 7].forEach((x, i) => {
    const a = Math.sin(p * TAU + i * 0.9) * 2.6;
    const n = i % 2 ? 2 : 3, at = k => [x + a * k / 3, 6, 50 - k * 7.4];
    S.path([[x, 4, 50], at(n)], cord, 3);
    for (let k = 1; k <= n; k++) {
      const q = at(k);
      S.front(() => S.ell(q[0], q[1], q[2], 3.9, 3.9, 3.5, kaki));
      S.front(() => S.ell(q[0], q[1], q[2] + 3.3, 1.8, 1.8, 0.9, calyx));
      S.dot([q[0] - 1, q[1] + 3, q[2] + 1.5], hx("#ffd08a"), 5);
    }
  });
  for (let i = 0; i < 5; i++) {
    const u = (p + i * 0.21) % 1;
    const q = [-24 + i * 12 + Math.sin(u * TAU * 2) * 3, 18 + Math.cos(u * TAU) * 1.5, 34 - u * 29];
    const flip = Math.floor(u * 16) % 2;
    S.dot(q, leafC[i % 3], 8); S.dot(q, leafC[i % 3], 8, 1, 0); S.dot(q, leafC[i % 3], 8, flip ? 0 : 1, 1); S.dot(q, leafC[i % 3], 8, flip ? -1 : 2, flip ? 0 : -1);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bg_autumn_persimmon_eaves_iso;
},
function(){
const crab_pincer_claw_iso = (() => {
  // かちんと挟む真っ赤なカニのハサミ　12fps・48コマ（アイソメトリック立体）
  const OX = 35, OY = 46, K = 0.739;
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

const shell = ramp("#e8432c", 0.55), deep = ramp("#b32a24", 0.55), tipc = ramp("#7c1f24"), white = ramp("#fbeee2", 0.35), bump = ramp("#ff9868", 0.4), tooth = ramp("#ffe3cf", 0.35);
const clack = hx("#f08a1e"), bub = hx("#58aee8");
const spot = (x, y, z) => ((Math.sin(x * 1.1) + Math.sin(z * 1.25 + x * 0.4) + Math.sin(y * 1.3)) > 2.25 ? bump : null);
function still(S) {}
function move(t, S) {
  const u = t % 24;
  const open = u < 4 ? 0 : u < 12 ? (u - 4) / 8 : u < 18 ? 1 : u < 20 ? 1 - (u - 17) / 3 : 0;
  const bob = Math.sin(t * TAU / N) * 0.8;
  S.rot(mul(Rz(-Math.PI / 4), Ry(-0.5)), [0, 0, 8], [0, 0, bob], () => {
    S.front(() => S.grp(() => { S.bar([-29, -2, 0], [-20, 0, 4], 5, 6, deep, spot); S.ball([-29, -2, 0], 5.2, deep); }));
    S.front(() => S.ball([-19, 0, 4.5], 5.8, white));
    S.front(() => S.bar([-18, 0, 5], [-12, 0, 6], 6.4, 7.6, shell, spot));
    S.front(() => S.ball([-11.5, 0, 6], 7, white));
    S.front(() => S.grp(() => {
      S.ell(-1, 0, 7, 14, 10, 14, shell, spot);
      S.tube([[5, 0, -1], [15, 0, -4]], 6.2, shell, spot);
      S.bar([15, 0, -4], [24, 0, -1], 6, 3.8, shell, spot);
      S.bar([24, 0, -1], [27, 0, 7], 3.8, 0.8, tipc);
    }));
    for (const q of [[13, 3, 1.6], [18.5, 3, 1.4]]) S.front(() => S.ball(q, 2, tooth));
    S.rot(Ry(-open * 0.66 + 0.03), [3, 0, 14], null, () => {
      S.front(() => S.grp(() => {
        S.ball([4, 0, 15], 7, shell, spot);
        S.bar([4, 0, 16], [15, 0, 19], 6.6, 5.2, shell, spot);
        S.bar([15, 0, 19], [24, 0, 17], 5.2, 3.4, shell, spot);
        S.bar([24, 0, 17], [28, 0, 9], 3.4, 0.8, tipc);
      }));
      for (const q of [[13, 3, 13.8], [19, 3, 13.4]]) S.front(() => S.ball(q, 1.8, tooth));
    });
    S.front(() => S.ball([3, 9.5, 14], 2.3, white));
    S.glint([-7, 9, 15], (u > 20 || u < 4) ? 2 : 1, hx("#ffd0a0"));
    if (u >= 20 || u < 2) {
      for (const d of [[[30, 2, 13], [36, 2, 17]], [[31, 2, 6], [39, 2, 5]], [[29, 2, -2], [34, 2, -7]]]) S.seg(d[0], d[1], clack, 999, 2);
    }
  });
  for (let i = 0; i < 3; i++) {
    const v = (t / N * 2 + i / 3) % 1, q = [16 + i * 4, 2 - i * 8, -12 + v * 18];
    const r = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const d of r) S.dot(q, bub, 0, d[0], d[1]);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crab_pincer_claw_iso;
},
function(){
const dental_bite_wing_film_iso = (() => {
  // 歯を撮影する小型歯科エックス線板　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 46, K = 0.9;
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

const pouch = ramp("#eef1f8", 0.42), seam = ramp("#c3c9de", 0.45), pad = ramp("#9fadc8", 0.5), padD = ramp("#7d89aa"), blue = ramp("#2f7fe8", 0.5), blueL = ramp("#6fb6ff", 0.4), cord = ramp("#c9cfe2");
const scan = hx("#35d0ff"), scan2 = hx("#b8f2ff");
function rounded(w, h, r) {
  const pts = [];
  [[w - r, h - r, 0], [r - w, h - r, 1], [r - w, r - h, 2], [w - r, r - h, 3]].forEach(c => {
    for (let i = 0; i <= 5; i++) { const a = (c[2] + i / 5) * Math.PI / 2; pts.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  });
  return pts;
}
function still(S) {}
function move(t, S) {
  const p = t / N, sx = -22 + ((t % 24) / 24) * 44;
  const lit = (x, v) => Math.abs(x - sx) < 1.7 ? flat("#35d0ff") : Math.abs(x - sx) < 3.6 ? flat("#b8f2ff") : v;
  S.pz(0, 3, rounded(23, 17, 6), seam, x => lit(x, null));
  S.front(() => S.pz(3, 7, rounded(21, 15, 5.5), pouch, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return lit(x, null);
    if (Math.abs(x) < 16.5 && Math.abs(y) < 10.5) {
      const e = Math.abs(x) > 15 || Math.abs(y) > 9;
      return lit(x, e ? padD : (((x + 40) % 6) < 0.9 || ((y + 40) % 6) < 0.9) ? seam : pad);
    }
    return lit(x, null);
  }));
  S.front(() => S.pz(7, 9, rounded(11, 5, 4), blueL, x => lit(x, null)));
  S.front(() => S.py(-2, 2, [[-7, 9], [7, 9], [8, 18], [6, 22], [3, 23.5], [-3, 23.5], [-6, 22], [-8, 18]], blue, (x, y, z, nx, ny, nz) => {
    if (ny < 0.5) return null;
    if (Math.abs(z - 12) < 0.7 || (Math.abs(x + 4) < 0.9 && z > 14 && z < 20)) return blueL;
    return null;
  }));
  S.seg([sx, -16, 8], [sx, 16, 8], scan, 3, 2);
  for (let y = -15; y <= 15; y += 6) { S.seg([sx, y, 9], [sx, y, 13 + ((y + t) % 4)], scan2, 3); }
  S.tw(t, 4, [-14, -6, 11], hx("#62c8ff"));
  S.tw(t, 20, [15, 8, 11], hx("#62c8ff"));
  S.tw(t, 34, [3, 2, 25], hx("#62c8ff"));
  S.tw(t, 42, [-17, 11, 9], hx("#62c8ff"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dental_bite_wing_film_iso;
},
function(){
const ui_web_color_palette_wheel_iso = (() => {
  // 六色の輪がくるりと回転する配色ホイールUI　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 53, K = 0.796;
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

const cols = ["#ee4449", "#f98e2b", "#ffd32e", "#48c255", "#2f8ee8", "#9556dc"].map(h => ramp(h, 0.45));
const sep = ramp("#ffffff", 0.2), white = ramp("#f6f7fc", 0.38), stem = ramp("#a9aec8");
const ANG = -3 * Math.PI / 4;
function still(S) {}
function move(t, S) {
  const spin = t * TAU / N;
  const pick = a => cols[Math.floor((((a - spin) / TAU) % 1 + 1) % 1 * 6)];
  S.front(() => S.ring(0, 0, 0, 9, 29, 15, sep, (x, y) => {
    const a = Math.atan2(y, x), f = (((a - spin) / TAU) % 1 + 1) % 1 * 6, r = Math.hypot(x, y);
    const edge = Math.min(f % 1, 1 - f % 1) * r * TAU / 6;
    return edge < 0.75 ? sep : cols[Math.floor(f)];
  }));
  const cur = pick(ANG);
  S.front(() => S.cyl(0, 0, 0, 3, 10, white));
  S.front(() => S.cyl(0, 0, 3, 5, 8, cur));
  S.front(() => S.ell(0, 0, 5, 7, 7, 3, cur));
  S.glint([-2, 3, 8], 1, sep[2]);
  const c = [Math.cos(ANG) * 22, Math.sin(ANG) * 22], lift = 13 + Math.sin(t * TAU / 24) * 1.4;
  S.front(() => S.ring(c[0], c[1], lift, lift + 3, 8.4, 4.8, white));
  S.front(() => S.cone(c[0], c[1], lift + 4, lift + 13, 0.6, 3.6, white));
  S.front(() => S.ell(c[0], c[1], lift + 13, 3.6, 3.6, 2.2, white));
  S.tw(t, 3, [c[0] - 4, c[1] + 4, lift + 6], hx("#7fc8ff"));
  S.tw(t, 19, [c[0] + 6, c[1] - 6, lift + 12], hx("#ffd84a"));
  S.tw(t, 33, [c[0], c[1], lift + 20], hx("#ff9ad0"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_web_color_palette_wheel_iso;
},
function(){
const toy_pop_beads_chain_iso = (() => {
  // ぱちんと繋いで輪を作るカラフル連結ビーズ　12fps・48コマ（アイソメトリック立体）
  const OX = 41, OY = 46, K = 0.739;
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

const cols = ["#ee4449", "#ffcb2a", "#43bd57", "#2f8ee8", "#9a5ae0"].map(h => ramp(h, 0.5));
const peg = ramp("#e9ecf6", 0.45), spk = hx("#f08a1e");
function still(S) {}
function star(S, c, z, mat, turn) {
  const pt = (i, r) => [c[0] + Math.cos(turn + i * TAU / 10) * r, c[1] + Math.sin(turn + i * TAU / 10) * r];
  S.grp(() => {
    for (let i = 0; i < 5; i++) {
      S.pz(z - 3, z + 3, [pt(2 * i - 1, 4.4), pt(2 * i, 9), pt(2 * i + 1, 4.4), [c[0], c[1]]], mat);
    }
    S.ell(c[0], c[1], z + 2.4, 4.4, 4.4, 2.8, mat);
  });
}
function move(t, S) {
  const n = 10, R = 25;
  const pull = t < 10 ? 0 : t < 18 ? Math.sin((t - 10) / 8 * Math.PI / 2) : t < 28 ? 1 : t < 32 ? 1 - (t - 28) / 4 : 0;
  const hop = t >= 32 ? Math.abs(Math.sin((t - 32) / 16 * Math.PI * 2)) * 5 * (1 - (t - 32) / 16) : 0;
  const pos = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI / 4 + i * TAU / n;
    const open = i === 0 ? pull * 0.17 : i === n - 1 ? -pull * 0.05 : i === 1 ? pull * 0.03 : 0;
    const r = R + (i === 0 ? pull * 8 : 0);
    const z = 6 + hop * (1 + Math.sin(i * 1.9) * 0.3) + (i === 0 ? pull * 16 : 0);
    pos.push([Math.cos(a - open) * r, Math.sin(a - open) * r, z]);
  }
  for (let i = 0; i < n; i++) {
    const p = pos[i], q = pos[(i + 1) % n];
    if (i === n - 1) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      S.front(() => S.bar(p, [p[0] + dx / l * 9, p[1] + dy / l * 9, p[2] + dz / l * 9], 2, 2, peg));
    } else S.bar(p, q, 2.3, 2.3, peg);
  }
  pos.forEach((p, i) => {
    const m = cols[i % 5];
    if (i % 2) S.front(() => star(S, p, p[2], m, i * 0.7));
    else S.front(() => S.grp(() => {
      S.ball(p, 6.4, m);
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.7; S.ball([p[0] + Math.cos(a) * 4.6, p[1] + Math.sin(a) * 4.6, p[2] + 3.4], 2.2, m); }
      S.ball([p[0], p[1], p[2] + 6], 2.3, m);
    }));
    S.dot([p[0] - 1.5, p[1] + 3, p[2] + 6], WHITE, 7);
  });
  if (t >= 31 && t < 37) {
    const j = pos[0], k = t - 31;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      S.seg([j[0] + Math.cos(a) * (8 + k), j[1] - Math.cos(a) * (8 + k), j[2] + 6 + Math.sin(a) * (10 + k)], [j[0] + Math.cos(a) * (12 + k), j[1] - Math.cos(a) * (12 + k), j[2] + 6 + Math.sin(a) * (14 + k)], spk, 999, 2);
    }
  }
  S.tw(t, 3, [pos[3][0], pos[3][1], 18]);
  S.tw(t, 20, [pos[7][0], pos[7][1], 18]);
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_pop_beads_chain_iso;
},
function(){
const shut_the_box_wooden_iso = (() => {
  // 数字札を倒して遊ぶ木製の箱閉じ盤　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 47, K = 0.647;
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

const wood = ramp("#b0713a", 0.55), woodD = ramp("#7a4626", 0.55), lip = ramp("#d0934e", 0.5), felt = ramp("#2e9a5c", 0.5), feltD = ramp("#257f4c", 0.5);
const tile = ramp("#f2d9a6", 0.45), red = ramp("#d8363a"), blue = ramp("#2f62c8"), ivory = ramp("#fbf8ef", 0.35), brass = ramp("#e6b544"), pip = ramp("#2a1f38");
const W = 29, D = 21;
function still(S) {
  S.box(0, 0, 2, W, D, 2, woodD);
  S.box(0, 1, 4.4, W - 3, D - 4, 0.6, felt, (x, y, z, nx, ny, nz) => ((Math.floor(x * 1.7) + Math.floor(y * 2.3) * 3 + 990) % 11) === 0 ? feltD : null);
  S.front(() => {
    S.box(0, -D + 1.6, 9, W, 1.6, 7, wood, (x, y, z, nx, ny, nz) => nz > 0.5 ? lip : (ny > 0.5 && z > 6 ? felt : null));
    S.box(-W + 1.5, 0, 8, 1.5, D, 6, wood, (x, y, z, nx, ny, nz) => nz > 0.5 ? lip : null);
  });
  S.front(() => {
    S.box(W - 1.5, 0, 6.5, 1.5, D, 4.5, wood, (x, y, z, nx, ny, nz) => nz > 0.5 ? lip : null);
    S.box(0, D - 1.5, 6.5, W, 1.5, 4.5, wood, (x, y, z, nx, ny, nz) => nz > 0.5 ? lip : (Math.abs(z - 6.5) < 0.7 ? woodD : null));
  });
  for (const c of [[W, D], [W, -D], [-W, D]]) S.front(() => S.box(c[0] - Math.sign(c[0]) * 1.4, c[1] - Math.sign(c[1]) * 1.4, c[0] > 0 && c[1] > 0 ? 11.4 : c[1] < 0 && c[0] < 0 ? 16.4 : (c[0] < 0 ? 14.4 : 11.4), 2, 2, 0.6, brass));
  S.front(() => S.bar([-W + 3, -12, 6.4], [W - 3, -12, 6.4], 1, 1, brass));
}
function die(S, c, turn, top) {
  S.rot(Rz(turn), c, null, () => S.front(() => S.box(c[0], c[1], c[2], 4.4, 4.4, 4.4, ivory, (x, y, z, nx, ny, nz) => {
    const u = x - c[0], v = y - c[1], w = z - c[2];
    const face = Math.abs(nz) > 0.5 ? [u, v, top] : Math.abs(nx) > 0.5 ? [v, w, 2] : [u, w, 3];
    const spots = { 1: [[0, 0]], 2: [[-2, -2], [2, 2]], 3: [[-2.2, -2.2], [0, 0], [2.2, 2.2]], 5: [[-2.2, -2.2], [2.2, 2.2], [0, 0], [-2.2, 2.2], [2.2, -2.2]] }[face[2]];
    for (const s of spots) if (Math.hypot(face[0] - s[0], face[1] - s[1]) < (face[2] === 1 ? 1.8 : 1.15)) return face[2] === 1 ? red : pip;
    return null;
  })));
}
function move(t, S) {
  for (let i = 0; i < 9; i++) {
    const x = -22 + i * 5.5;
    let f = 0;
    if (i >= 6) {
      const s = t - 6 - (i - 6) * 6;
      const back = t - 36 - (i - 6) * 2;
      f = back >= 0 ? Math.max(0, 1 - back / 5) : s < 0 ? 0 : Math.min(1, (s / 5) * (s / 5));
    }
    S.rot(Rx(-f * 1.45), [x, -12, 6.4], null, () => S.front(() => S.box(x, -12, 16.4, 2.25, 1.2, 10, tile, (px, py, pz, nx, ny, nz) => {
      if (ny < -0.5 || (ny < 0.5 && nz < 0.5)) return null;
      const u = px - x, h = pz - 16.4;
      if (Math.abs(u) < 1.3 && Math.abs(h - 4.4) < 2.2) return i % 2 ? blue : red;
      if (Math.abs(u) < 0.8 && Math.abs(h + 3) < 0.9) return pip;
      return null;
    })));
  }
  const roll = t < 6 ? Math.sin(t / 6 * Math.PI) : 0;
  die(S, [-9, 7, 9.4 + roll * 7], 0.35 + (t < 6 ? t / 6 * Math.PI / 2 : 0), 5);
  die(S, [6, 11, 9.4 + roll * 5], -0.4 - (t < 6 ? t / 6 * Math.PI / 2 : 0), 3);
  for (let i = 6; i < 9; i++) { const s = t - 11 - (i - 6) * 6; if (s >= 0 && s < 6) S.glint([-22 + i * 5.5, -4, 10], [3, 3, 2, 2, 1, 0][s], brass[3]); }
  S.tw(t, 26, [W - 2, -D + 2, 13]);
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shut_the_box_wooden_iso;
},
function(){
const electric_herb_infuser_iso = (() => {
  // ハーブ油を抽出する卓上ボタニカル器　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 63, K = 0.782;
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

const steel = ramp("#c9d0de", 0.6), steelD = ramp("#8d94ac", 0.55), baseC = ramp("#4f496a"), green = ramp("#3faa55", 0.55), leaf = ramp("#62c24a", 0.55), leafD = ramp("#2f8a45");
const lampOn = ramp("#6dff7a", 0.3), lampMid = ramp("#3fd05c", 0.4), lampOff = ramp("#23804a"), dial = ramp("#f4f6fc", 0.3), hl = ramp("#f6f9ff", 0.3), herb = hx("#2f9e44"), herb2 = hx("#8ad65a"), vap = hx("#7fbf9a");
const FA = 1.0;
function still(S) {
  S.front(() => S.cyl(0, 0, 0, 6, 17, baseC));
  S.front(() => S.cyl(0, 0, 6, 33, 14, steel, (x, y, z, nx, ny, nz) => {
    const a = Math.atan2(y, x);
    if (nz > 0.5) return null;
    if (z < 8.5 || z > 30.5) return steelD;
    if (a > 1.75 && a < 2.05) return hl;
    return null;
  }));
  S.front(() => S.tube([[9.5, -10.5, 29], [15, -16, 28], [16.5, -17.5, 20], [15, -16, 12], [9.5, -10.5, 11]], 2.7, green));
  S.front(() => S.cyl(0, 0, 33, 37, 15, steelD));
  S.front(() => S.ell(0, 0, 37, 12.5, 12.5, 5, steel));
  S.front(() => S.cyl(0, 0, 41, 45, 4, green));
  for (const l of [[-6, 19, 0.5], [4, 20, -0.5], [-13, 15, 1.2], [18, 6, -1.1]]) {
    S.rot(mul(Rz(l[2] + 1.2), Ry(-0.25)), [l[0], l[1], 1.5], null, () => S.front(() => S.pz(0.4, 2.4, [[l[0] - 7, l[1]], [l[0] - 2, l[1] - 3], [l[0] + 3, l[1] - 2.4], [l[0] + 7, l[1]], [l[0] + 3, l[1] + 2.4], [l[0] - 2, l[1] + 3]], leaf, (x, y) => Math.abs(y - l[1]) < 0.6 ? leafD : null)));
  }
}
function move(t, S) {
  const k = 0.5 + 0.5 * Math.sin(t * TAU / 24), lamp = k > 0.7 ? lampOn : k > 0.3 ? lampMid : lampOff;
  const c = Math.cos(FA), s = Math.sin(FA);
  S.front(() => S.bar([c * 12, s * 12, 21], [c * 15, s * 15, 21], 7, 7, dial));
  S.front(() => S.ball([c * 14.6, s * 14.6, 21], 4.4, lamp));
  S.glint([c * 18.6 - 1, s * 18.6 + 1, 23], k > 0.7 ? 2 : 0, lampOn[2]);
  if (k > 0.7) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; S.dot([c * 15, s * 15, 21], lampMid[2], 9, Math.round(Math.cos(a) * 8), Math.round(Math.sin(a) * 8)); }
  for (let i = 0; i < 7; i++) {
    const u = (t / N + i / 7) % 1, a = i * 2.3;
    const q = [Math.cos(a) * (3 + u * 9) + Math.sin(u * TAU * 2 + i) * 2, Math.sin(a) * (2 + u * 5), 46 + u * 20];
    if (i % 2) {
      S.dot(q, herb, 99); S.dot(q, herb, 99, 1, 0); S.dot(q, herb, 99, -1, 1); S.dot(q, herb, 99, 0, 1); S.dot(q, herb2, 99, 1, -1); S.dot(q, herb2, 99, 2, -1);
    } else {
      for (const d of [[0, -1], [-1, 0], [1, 0], [0, 1]]) S.dot(q, herb2, 99, d[0], d[1]);
    }
  }
  for (const side of [-1, 1]) {
    const pts = [];
    for (let j = 0; j <= 8; j++) { const x = side * 8 + Math.sin(j * 0.9 - t * TAU / 24 + side) * 2.2; pts.push([x, -x * 0.4, 44 + j * 2]); }
    S.path(pts, vap, 2);
  }
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_herb_infuser_iso;
},
function(){
const archival_binder_screws_iso = (() => {
  // 書類を束ねて留める真鍮の組ねじ束　12fps・48コマ（アイソメトリック立体）
  const OX = 40, OY = 51, K = 0.767;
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

const paper = ramp("#f4ead2", 0.35), line = ramp("#cdbd98", 0.4), cover = ramp("#8e3b46", 0.55), brass = ramp("#e8b53c", 0.6), brassD = ramp("#b9842a", 0.55), slot = flat("#6a3f10"), steel = ramp("#c9a04a", 0.5);
const posts = [[-16, -12, 17, 5.4], [16, -12, 13, 4.6], [-16, 13, 13, 4.6], [17, 12, 17, 5.4]];
function head(S, x, y, z, r, turn) {
  S.front(() => S.cyl(x, y, z, z + 2.4, r + 0.6, brassD));
  S.front(() => S.ell(x, y, z + 2.4, r, r, r * 0.55, brass, (px, py) => {
    const d = (px - x) * Math.sin(turn) - (py - y) * Math.cos(turn);
    return Math.abs(d) < 1 && Math.hypot(px - x, py - y) < r * 0.78 ? slot : null;
  }));
}
function still(S) {
  S.box(0, 0, 1.2, 24, 20, 1.2, cover);
  S.front(() => S.box(0, 0, 5.4, 22.5, 18.5, 3, paper, (x, y, z, nx, ny, nz) => nz < 0.5 && ((z * 10 | 0) % 15) < 5 ? line : null));
  for (const p of posts) {
    S.front(() => S.cyl(p[0], p[1], 8.4, 10, p[3] + 1.2, brassD));
    S.front(() => S.cyl(p[0], p[1], 10, p[2] + 6, p[3] * 0.55, brass));
    head(S, p[0], p[1], p[2] + 6, p[3], 0.6);
    S.dot([p[0] - 1.6, p[1] + 2, p[2] + 6 + p[3] + 1], WHITE, 6);
  }
}
function move(t, S) {
  const u = t < 30 ? t / 30 : 1, back = t >= 36 ? (t - 36) / 12 : 0;
  const k = (u * u * (3 - 2 * u)) * (1 - back * back * (3 - 2 * back));
  const h = 36 - k * 13, turn = 0.6 + (t < 36 ? u * TAU * 2 : -(t - 36) / 12 * TAU * 2);
  S.front(() => S.cyl(0, 0, 8.4, 10.4, 8.4, brassD));
  S.front(() => S.cyl(0, 0, 10.4, 21, 4.8, brass));
  S.front(() => S.cyl(0, 0, 16, h, 2.8, steel, (x, y, z) => (((z + Math.atan2(y, x) * 2.4 / TAU - turn * 0.4 + 90) % 2.4) < 0.9) ? brassD : null));
  head(S, 0, 0, h, 8.4, turn);
  if (t > 4 && t < 30) {
    const a = turn * 0.6;
    S.arc([0, 0, h + 4], 12.5, a, a + 1.3, hx("#f0a81e"), 2, 1);
    S.arc([0, 0, h + 4], 12.5, a + Math.PI, a + Math.PI + 1.3, hx("#f0a81e"), 2, 1);
  }
  S.glint([-3, 4, h + 7], t >= 30 && t < 36 ? 3 : 1, hx("#ffe27a"));
  S.tw(t, 30, [6, -6, h + 6], hx("#ffe27a"));
  S.tw(t, 8, [-16, -12, 32], hx("#ffe27a"));
  S.tw(t, 40, [17, 12, 32], hx("#ffe27a"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return archival_binder_screws_iso;
},
function(){
const kitchen_pot_rack_hanging_iso = (() => {
  // 天井から銅鍋を吊るす鉄枠ハンガー棚　12fps・48コマ（アイソメトリック立体）
  const OX = 42, OY = 67, K = 0.782;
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

const iron = ramp("#4d4766", 0.55), ironL = ramp("#77709a"), cop = ramp("#d8733c", 0.6), copD = ramp("#a54a2a", 0.55), inside = ramp("#e8c8a0", 0.5), brass = ramp("#e5b347");
const chain = hx("#413a5c"), chain2 = hx("#8a84a8");
const RX = 29, RY = 11, TOP = 68, Z = 48;
const oval = a => [Math.cos(a) * RX, Math.sin(a) * RY, Z];
function still(S) {
  const pts = [];
  for (let i = 0; i <= 24; i++) pts.push(oval(i * TAU / 24));
  S.front(() => S.tube(pts, 1.5, iron));
  S.front(() => S.bar([-RX, 0, Z], [RX, 0, Z], 1.2, 1.2, iron));
  for (const a of [0.6, Math.PI - 0.6, Math.PI + 0.6, -0.6]) S.front(() => S.bar(oval(a), [0, 0, TOP], 0.7, 0.7, ironL));
  S.front(() => { S.ball([0, 0, TOP + 1], 2.6, iron); S.tube([[0, 0, TOP + 2], [0, 0, TOP + 5], [2, -2, TOP + 7], [4, -4, TOP + 5]], 1.1, ironL); });
}
function hook(S, x, y, len) { S.seg([x, y, Z], [x, y, Z - len], chain, 3, 1); S.seg([x, y, Z - 1], [x, y, Z - len], chain2, 3, 1, 0); S.ball([x, y, Z], 2.2, brass); }
function move(t, S) {
  const sw = i => Math.sin(t * TAU / N + i * 1.7) * 0.11;
  const hang = (i, x, y, fn) => S.rot(mul(Ry(sw(i)), Rx(sw(i + 1) * 0.4)), [x, y, Z], null, fn);
  hang(0, -20, 3, () => {
    hook(S, -20, 3, 9);
    S.front(() => S.bar([-20, 3, Z - 9], [-20, 3, Z - 24], 1.6, 2.1, copD));
    S.rot(Rz(-Math.PI / 4), [-20, 3, Z - 34], null, () => {
      S.front(() => S.bar([-20, 1, Z - 34], [-20, 5, Z - 34], 11.5, 11.5, cop, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x, y) > 9 ? copD : inside) : null));
    });
  });
  hang(1, 1, 5, () => {
    hook(S, 1, 5, 17);
    S.front(() => S.tube([[-8, 5, Z - 28], [-5, 5, Z - 20], [1, 5, Z - 17], [7, 5, Z - 20], [10, 5, Z - 28]], 1, iron));
    S.front(() => S.cone(1, 5, Z - 44, Z - 28, 9, 10.6, cop, (x, y, z) => z > Z - 30 ? brass : (Math.abs(Math.atan2(y - 5, x - 1) - 1.9) < 0.14 ? inside : null)));
    S.front(() => S.ell(1, 5, Z - 27.6, 10.8, 10.8, 3, copD));
    S.front(() => S.ball([1, 5, Z - 24], 2.2, brass));
  });
  hang(2, 22, -1, () => {
    hook(S, 22, -1, 10);
    S.front(() => S.bar([22, -1, Z - 10], [22, -1, Z - 23], 1.7, 2, brass));
    S.front(() => S.cyl(22, -1, Z - 36, Z - 23, 8.6, cop, (x, y, z, nx, ny, nz) => z > Z - 25 ? brass : (nz > 0.5 ? copD : (Math.abs(Math.atan2(y + 1, x - 22) - 1.9) < 0.18 ? inside : null))));
  });
  S.tw(t, 6, [-20, 12, Z - 30], hx("#ffd0a0"));
  S.tw(t, 22, [-2, 16, Z - 32], hx("#ffd0a0"));
  S.tw(t, 38, [20, 7, Z - 27], hx("#ffd0a0"));
}
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kitchen_pot_rack_hanging_iso;
}
]);
