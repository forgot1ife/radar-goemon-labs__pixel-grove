window.pixelBatch("8491-iso",[
function(){
const electric_cordless_scrub_brush_iso = (() => {
  // 浴室の角を磨く長柄の電動回転ブラシ　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 41, OY = 47, ZOOM = 0.85;
const tile = ramp("#dcebf2", 0.28), grout = ramp("#9cbcd0"), aqua = ramp("#2cc4e0"), aquaD = ramp("#1a84b4"), white = ramp("#f4f6fc", 0.34), gray = ramp("#7a8098"), blue = ramp("#2a78e0"), foam = ramp("#f2faff", 0.22);
const HX = -2, HY = 8;
function still() {
  box(-18, -14, -13, 16, 24, -9, tile, (x, y, z) => (z > -9.1 && ((Math.floor(x + 58) % 11 === 0) || (Math.floor(y + 58) % 11 === 0)) ? grout : z < -12 ? grout : tile));
}
function move(t) {
  const spin = t / 24 * TAU;
  const jx = wave(t, 24) * 2, jy = wave(t, 16) * 0.8;
  const c = [HX + jx, HY + jy];
  // 毛先（回転する束）
  group(() => cyl(c[0], c[1], -9, -2, 14, 12.5, white, (x, y, z) => {
    const a = Math.atan2(y - c[1], x - c[0]) - spin;
    const s = Math.floor(a / TAU * 24 + 48) % 2;
    if (z < -7.5) return s ? aqua : white;
    return s ? white : grout;
  }), true);
  group(() => cyl(c[0], c[1], -2, 3, 13, 12, aqua, (x, y, z) => {
    if (z < 2.9) return z < 0 ? aquaD : aqua;
    const r = Math.hypot(x - c[0], y - c[1]), a = Math.atan2(y - c[1], x - c[0]) - spin;
    if (r > 4.5 && r < 10 && Math.floor(a / TAU * 6 + 12) % 2 && Math.abs(((a / TAU * 6 + 12) % 1) - 0.5) < 0.3) return aquaD;
    return aqua;
  }), true);
  // 伸縮する長柄
  const top = [13 + jx * 0.3, -20, 40];
  const at = u => [c[0] + (top[0] - c[0]) * u, c[1] + (top[1] - c[1]) * u, 3 + (top[2] - 3) * u];
  group(() => { ell(c[0], c[1], 4, 5.5, 5.5, 3.5, white); rod([c[0], c[1], 4], at(0.16), 3.2, 2.2, white); }, true);
  group(() => rod(at(0.14), at(0.5), 1.9, 1.9, white), true);
  group(() => rod(at(0.47), at(0.54), 2.8, 2.8, blue), true);
  group(() => rod(at(0.54), at(0.72), 2.3, 2.3, white), true);
  group(() => { rod(at(0.72), at(1), 3.6, 3.6, gray, (x, y, z) => (Math.floor(z) % 4 === 0 && z > 3 && z < 13 ? gray[1] : gray)); ball(at(1), 3.6, gray); }, true);
  dot([at(0.92)[0] + 2, at(0.92)[1] + 2, at(0.92)[2] + 2], hx("#7affd0"), 6);
  // はじける石鹸泡
  for (let i = 0; i < 13; i++) {
    const g = i * 2.4 + 0.5, k = (t + i * 7) % 24, d = 14 + k * 0.28 + (i % 3);
    const p = [c[0] + Math.cos(g) * d, c[1] + Math.sin(g) * d, -8 + Math.sin(k / 24 * Math.PI) * (3 + i % 4)];
    if (k < 20) group(() => ball(p, k < 14 ? 2.2 + (i % 3) * 0.7 : 1.5, foam), true), dot([p[0], p[1] + 1, p[2] + 1.5], WHITE, 5);
    else { const s = scr(p); star(s[0], s[1], 2, hx("#aee4ff"), hx("#5a9ac4")); }
  }
  for (const k of [0, 1]) line([c[0] - 15, c[1] + 6 + k * 4, -3 + k], [c[0] - 9 - (t % 4), c[1] + 14 + k * 3, -4 + k], hx("#58a8d8"), 8);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return electric_cordless_scrub_brush_iso;
},
function(){
const japanese_fude_hanger_stand_iso = (() => {
  // 毛筆を逆さに吊るす木製筆掛け台　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 42, OY = 50, ZOOM = 0.85;
const wood = ramp("#8a4a2a"), woodD = ramp("#5c2c22"), brass = ramp("#e4b848"), bamboo = ramp("#c8c060"), redC = ramp("#b4303a"), bone = ramp("#f0e4c4"), hair = ramp("#f4ecd8", 0.35), brown = ramp("#a86a3c"), sumi = ramp("#3a3448", 0.45);
function still() {
  group(() => box(-24, -9, -9, 24, 9, -5, wood, (x, y, z) => (z > -5.1 && (Math.abs(x) > 22 || Math.abs(y) > 7) ? woodD : (Math.floor(y * 1.3 + Math.sin(x * 0.2) * 2 + 40) % 5 === 0 ? woodD : wood))), true);
  box(-25, -10, -12, 25, 10, -9, woodD);
  for (const s of [-1, 1]) {
    group(() => { box(s * 20 - 3, -6, -5, s * 20 + 3, 6, -1, woodD); box(s * 20 - 2, -2.5, -1, s * 20 + 2, 2.5, 36, wood); }, true);
  }
  // 反りのある笠木
  const arch = [];
  for (let i = 0; i <= 8; i++) { const x = -26 + i * 6.5; arch.push([x, 0, 36 + 6 * (1 - (x / 26) ** 2)]); }
  chain(arch, 2.6, wood);
  rod([-20, 0, 30], [20, 0, 30], 1.4, 1.4, woodD);
  for (const p of [arch[0], arch[8], [0, 0, 42.5]]) group(() => ball(p, 2.8, brass), true);
}
function move(t) {
  const brushes = [[-11, 39.5, bamboo, hair, 2.4, 0], [0, 40.5, redC, brown, 3, 1.9], [11, 39.5, bone, hair, 2.1, 3.7]];
  for (const [x, z, shaft, tip, r, k] of brushes) {
    const sw = wave(t, 48, k) * 0.13 + wave(t, 24, k * 2) * 0.03;
    rot(Ry(sw), [x, 3, z], null, () => {
      line([x, 3, z], [x, 3, z - 7], hx("#d8404c"), 6);
      dot([x, 3, z], brass[3], 6);
      group(() => ball([x, 3, z - 7.5], 1.6, brass), true);
      group(() => rod([x, 3, z - 8], [x, 3, z - 27], r * 0.8, r * 0.8, shaft, (a, b, c) => (shaft === bamboo && Math.floor(c) % 8 === 3 ? shaft[1] : shaft)), true);
      group(() => rod([x, 3, z - 27], [x, 3, z - 31], r * 0.95, r * 1.05, woodD), true);
      group(() => {
        rod([x, 3, z - 31], [x, 3, z - 35], r, r * 1.2, tip);
        rod([x, 3, z - 35], [x, 3, z - 43], r * 1.2, 0.3, tip, (a, b, c) => (c > 3.6 ? sumi : (Math.floor(Math.atan2(b, a) * 4 + 20) % 3 === 0 ? tip[1] : tip)));
      }, true);
    });
  }
  // そよ風
  for (const [y0, k] of [[34, 0], [48, 24]]) {
    const p = (t + k) % 48;
    if (p > 30) continue;
    const x0 = 3 + p * 0.5;
    for (let i = 0; i < 9; i++) pix(x0 + i, y0 + Math.sin((i + p) * 0.6) * 1.2, hx("#8ab8d8"));
  }
  twinkle(t, 14, 41, 9, 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return japanese_fude_hanger_stand_iso;
},
function(){
const iron_firewood_ring_rack_iso = (() => {
  // 薪を丸く積む黒い鉄輪の薪置き棚　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 42, OY = 38, ZOOM = 0.93;
const iron = ramp("#46425a", 0.55), ironL = ramp("#7a7694"), bark = ramp("#7a4a2a"), cut = ramp("#e0a860", 0.4), ring = ramp("#b87838"), warm = ramp("#f6c474", 0.3);
const R = 23, CZ = 2;
const logs = [];
for (let row = -3; row <= 3; row++) {
  for (let col = -4; col <= 4; col++) {
    const x = col * 8.6 + (row & 1 ? 4.3 : 0), z = row * 7.4;
    if (Math.hypot(x, z) < R - 4) logs.push([x, z + CZ, logs.length]);
  }
}
const hoop = y => { const p = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU; p.push([Math.cos(a) * R, y, CZ + Math.sin(a) * R]); } return p; };
function still() {
  for (const x of [-15, 15]) group(() => { box(x - 2.5, -12, -26, x + 2.5, 12, -22, iron); rod([x * 0.85, -6, -23], [x * 0.7, -6, -16], 2, 2, iron); rod([x * 0.85, 6, -23], [x * 0.7, 6, -16], 2, 2, iron); }, true);
  chain(hoop(-7), 1.6, iron);
  for (const [x, z, n] of logs) {
    const y1 = 7 + (n * 5 % 4) * 0.9, turn = n * 1.7;
    group(() => rod([x, -8, z], [x, y1, z], 4.3, 4.3, bark, (a, b, c) => {
      if (c < y1 + 7.9) return (Math.floor(Math.atan2(b, a) * 3 + turn + 20) % 3 === 0 ? bark[1] : bark);
      const d = Math.hypot(a, b), ang = Math.atan2(b, a) + turn;
      if (d > 3.4) return bark[1];
      if (d < 0.8 || (d > 1.8 && d < 2.6)) return ring;
      if (Math.abs(Math.sin(ang / 2)) < 0.12 && d > 1) return bark;
      return cut;
    }), true);
  }
  for (const a of [0.5, 2.64, 4.3, 5.1]) rod([Math.cos(a) * R, -7, CZ + Math.sin(a) * R], [Math.cos(a) * R, 8, CZ + Math.sin(a) * R], 1.2, 1.2, iron);
}
function move(t) {
  // 手前の鉄輪と、輪を巡る光沢
  const g = t / 48 * TAU;
  group(() => chain(hoop(10), 2, iron, (x, y, z) => iron), true);
  for (let i = -5; i <= 5; i++) {
    const a = g + i * 0.05;
    dot([Math.cos(a) * R, 12, CZ + Math.sin(a) * R + 1], Math.abs(i) < 2 ? WHITE : ironL[3], 6);
  }
  // 暖かな年輪の照り返し
  for (let k = 0; k < 4; k++) {
    const [x, z, n] = logs[(k * 5 + Math.floor((t + k * 3) / 12) * 3) % logs.length];
    const y1 = 7 + (n * 5 % 4) * 0.9, p = (t + k * 3) % 12;
    if (p > 1 && p < 10) for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.22; dot([x + Math.cos(a) * 2.8, y1 + 0.3, z + Math.sin(a) * 2.8], p > 3 && p < 8 ? hx("#fff0b8") : warm[2], 2); }
  }
  for (let i = 0; i < 4; i++) {
    const p = (t + i * 12) % 48;
    const x = 12 + i * 18 + Math.sin(p * 0.3 + i) * 2, y = 30 - p * 0.5;
    if (p < 34) star(x, y, p < 6 || p > 26 ? 1 : 2, hx("#ffb43c"), hx("#a8481c"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return iron_firewood_ring_rack_iso;
},
function(){
const digital_decibel_meter_iso = (() => {
  // 黒い風防球が付いた携帯騒音測定器　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 43, ZOOM = 0.93;
const body = ramp("#a4aac0"), bodyD = ramp("#6a6e8a"), foamB = ramp("#2e2a3a", 0.6), foamL = ramp("#55506a"), lcd = ramp("#1c3a34", 0.4), metal = ramp("#d0d6e6"), redC = ramp("#e8504a"), blue = ramp("#3a8ae8");
function still() {
  prism("z", -28, 6, [[-10, -4], [-8, -6], [8, -6], [10, -4], [10, 4], [8, 6], [-8, 6], [-10, 4]], body, (x, y, z) => (z < -24 ? bodyD : z > 4.8 && z < 5.9 ? bodyD : body));
  group(() => cyl(0, 0, -31, -28, 6, 7.5, bodyD), true);
  group(() => cyl(0, 0, 6, 9, 5.5, 4.5, bodyD), true);
  group(() => cyl(0, 0, 9, 17, 2.4, 2.4, metal), true);
  group(() => cyl(0, 0, 14, 16, 4.5, 4.5, bodyD), true);
  group(() => ell(0, 0, 25, 10.5, 10.5, 10.5, foamB, (x, y, z, l) => {
    const h = (Math.floor(x * 1.2 + 40) * 7 + Math.floor(y * 1.2 + 40) * 13 + Math.floor(z * 1.2 + 90) * 5) % 9;
    if (h === 0) return foamL[3];
    if (h < 3) return l > 0.5 ? foamL : foamB[1];
    return foamB;
  }), true);
  box(-8, 6, -14, 8, 7, 3, lcd);
  group(() => box(-7, 6, -20, -1, 8, -17, redC), true);
  group(() => box(1, 6, -20, 7, 8, -17, blue), true);
  group(() => cyl(0, 6.5, -24, -22, 2, 2, metal), true);
}
function move(t) {
  // 踊る黄緑の音量バー（画面の面に沿って立てる）
  for (let i = 0; i < 6; i++) {
    const h = 3 + Math.round(Math.abs(wave(t, 24, i * 1.1)) * 7 + Math.abs(wave(t, 16, i * 2.3)) * 3);
    for (let z = 0; z < h; z += 1) {
      const x = -6.6 + i * 2.6, c = z > 9 ? hx("#ff7a50") : z > 6 ? hx("#ffe85c") : hx("#8cf04a");
      if (z % 3 !== 2) line([x, 7.1, -12 + z], [x + 1.2, 7.1, -12 + z], c, 4);
    }
  }
  for (let x = -7; x <= 7; x += 2) dot([x, 7.1, 1.5], hx("#4a8a70"), 4);
  // 左右から届く波紋
  const s = scr([0, 0, 25]);
  for (let k = 0; k < 3; k++) {
    const r = 15 + ((t + k * 8) % 24) * 0.7;
    const c = r < 21 ? hx("#2a8ae0") : r < 27 ? hx("#4ab4f0") : hx("#98d4f8");
    for (const side of [0, Math.PI]) {
      for (let a = -0.62; a <= 0.62; a += 0.045) {
        const x = s[0] + Math.cos(a + side) * r, y = s[1] + Math.sin(a + side) * r * 0.82;
        pix(x, y, c);
        if (r < 24) pix(x + (side ? -1 : 1), y, c);
      }
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return digital_decibel_meter_iso;
},
function(){
const plaza_kinetic_wind_pillar_iso = (() => {
  // 風で二重の銀輪が回る広場の風彫刻柱　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 38, OY = 55, ZOOM = 0.7;
const stone = ramp("#cfc4b4"), stoneD = ramp("#a09484"), silver = ramp("#c2cce4"), silverB = ramp("#aab4d4"), gold = ramp("#f0c048");
function still() {
  const oct = r => [...Array(8)].map((_, i) => [Math.cos((i + 0.5) * TAU / 8) * r, Math.sin((i + 0.5) * TAU / 8) * r]);
  prism("z", -15, -11, oct(19), stone, (x, y, z) => (z > -11.1 && (Math.floor(x + 40) % 8 === 0 || Math.floor(y + 40) % 8 === 0) ? stoneD : stone));
  group(() => prism("z", -11, -7, oct(12), stone), true);
  group(() => { cyl(0, 0, -7, 0, 7, 5.5, stone); cyl(0, 0, -1, 1, 7, 7, stoneD); }, true);
  group(() => cyl(0, 0, 1, 33, 2.2, 1.6, silver), true);
}
function move(t) {
  const hub = 40;
  const wheel = (rad, ang, width, mat, spokes) => {
    const u = [Math.cos(ang), Math.sin(ang), 0];
    const at = (r, a) => [u[0] * Math.cos(a) * r, u[1] * Math.cos(a) * r, hub + Math.sin(a) * r];
    group(() => {
      const pts = [];
      for (let i = 0; i <= 28; i++) pts.push(at(rad, i / 28 * TAU));
      chain(pts, width, mat);
    }, true);
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * TAU + 0.4;
      rod([0, 0, hub], at(rad, a), 0.7, 0.7, mat);
      group(() => ball(at(rad, a), width + 0.9, gold), true);
    }
  };
  const a = t / 48 * Math.PI;
  wheel(23, -0.78 + a, 1.7, silver, 4);
  wheel(13, -0.15 - a, 1.3, silverB, 4);
  group(() => ball([0, 0, hub], 4, gold), true);
  const s = scr([0, 0, hub]);
  twinkle(t, 3, s[0] - 17, s[1] - 12, 4, hx("#ffd84a"), hx("#8a5a10"));
  twinkle(t, 27, s[0] + 18, s[1] + 9, 3, hx("#ffd84a"), hx("#8a5a10"));
  for (const [x0, y0, k] of [[7, 14, 0], [46, 28, 16], [8, 44, 32]]) {
    const p = (t + k) % 48;
    if (p > 32) continue;
    for (let i = 0; i < 11; i++) {
      const q = p * 0.6 + i;
      pix(x0 + q, y0 + Math.sin(q * 0.35) * 2, hx("#6aaed8"));
    }
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return plaza_kinetic_wind_pillar_iso;
},
function(){
const snell_laser_water_tank_iso = (() => {
  // 水面で赤光線が折れ曲がる屈折水槽　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 42, OY = 47, ZOOM = 0.82;
const water = ramp("#48b8e8", 0.45), surf = ramp("#9ce4f8", 0.3), pane = ramp("#d8eef8", 0.25), frame = ramp("#5a78a8"), base2 = ramp("#3c4460"), metal = ramp("#8a90a8"), redC = ramp("#e8303c");
const X = 19, Y = 11;
function still() {
  group(() => box(-X - 2, -Y - 2, -16, X + 2, Y + 2, -12, base2), true);
  box(-X - 1, -Y - 1, -12, -X, Y, 22, pane);
  box(-X, -Y - 1, -12, X, -Y, 22, pane);
  box(-X, -Y, -12, X, Y, 6, water, (x, y, z) => {
    if (z > 5.9) return surf;
    if (z < -9) return water[1];
    return z < -3 ? water : water[3];
  });
}
function move(t) {
  // 水面のさざ波と泡
  for (let i = 0; i < 7; i++) {
    const x = -15 + i * 5, y = -7 + (i * 7 % 14) + wave(t, 24, i) * 1.5;
    line([x - 1.5, y, 6.2], [x + 1.5, y, 6.2], WHITE, 1);
  }
  for (const [x, k] of [[9, 0], [13, 20], [-12, 11]]) {
    const p = (t + k) % 24;
    dot([x + Math.sin(p * 0.6), Y + 0.2, -11 + p * 0.65], hx("#e8fbff"), 5);
  }
  for (let x = -X; x < X; x++) {
    const z = 6 + wave(t + x * 1.2, 16) * 0.55;
    line([x, Y, z], [x + 1, Y, z], hx("#f0ffff"), 3);
  }
  // 手前の枠
  const rim = hx("#5a78a8"), hi = hx("#eefaff");
  for (const [a, b] of [[[X, Y, -12], [X, Y, 22]], [[-X, Y, -12], [-X, Y, 22]], [[X, -Y, -12], [X, -Y, 22]], [[-X, Y, 22], [X, Y, 22]], [[X, -Y, 22], [X, Y, 22]]]) line(a, b, rim, 4);
  line([-X + 3, Y, 10], [-X + 3, Y, 19], hi, 4);
  line([-X + 5, Y, 14], [-X + 5, Y, 19], hi, 4);
  // 屈折する赤い光線
  const A = [-17, Y + 1, 33], B = [-2, Y + 1, 6], C = [3, Y + 1, -11.5];
  for (const [p, q] of [[A, B], [B, C]]) {
    line(p, q, hx("#ff2a3c"), 9);
    line([p[0] + 0.9, p[1], p[2]], [q[0] + 0.9, q[1], q[2]], hx("#ff8088"), 9);
  }
  line(B, [8, Y + 1, 16], hx("#ff9aa8"), 9);
  for (const k of [0, 12]) {
    const u = ((t + k) % 24) / 24;
    const p = u < 0.55 ? [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * u / 0.55) : [0, 1, 2].map(i => B[i] + (C[i] - B[i]) * (u - 0.55) / 0.45);
    const s = scr(p);
    star(s[0], s[1], 2, hx("#ffd0c8"), hx("#d01830"));
  }
  const hitB = scr(B), hitC = scr(C);
  star(hitB[0], hitB[1], 2 + (t % 8 < 4 ? 1 : 0), hx("#ff5a68"));
  pix(hitC[0] - 1, hitC[1], hx("#ff2a3c")); pix(hitC[0], hitC[1], WHITE); pix(hitC[0] + 1, hitC[1], hx("#ff2a3c"));
  // 光源
  const dir = [B[0] - A[0], 0, B[2] - A[2]], l = Math.hypot(dir[0], dir[2]);
  const back = k => [A[0] - dir[0] / l * k, A[1], A[2] - dir[2] / l * k];
  group(() => rod(back(11), back(0), 3.4, 3.4, metal, (x, y, z) => (z > 8.5 || (z > 3 && z < 4.5) ? redC : metal)), true);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return snell_laser_water_tank_iso;
},
function(){
const glacier_moulin_shaft_iso = (() => {
  // 雪解け水が渦巻き落ちる氷河の竪穴　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 39, ZOOM = 0.94;
const iceT = ramp("#dcf2fc", 0.3), iceS = ramp("#7cc4ec", 0.4), iceD = ramp("#4a8ccc", 0.45), deep = ramp("#16386c", 0.5), mid = ramp("#2c6cac"), stream = ramp("#3cb4f0", 0.35), mistC = ramp("#f4faff", 0.2);
const RR = 24, HR = 13;
function still() {}
function move(t) {
  group(() => tube(0, 0, -20, 2, RR - 4, RR, RR - HR, -18, iceS, (x, y, z, l, inn) => {
    const a = Math.atan2(y, x), r = Math.hypot(x, y);
    if (inn) {
      const s = ((a * 3 / TAU + z * 0.085 + t / 16) % 1 + 1) % 1;
      if (z < -12) return s < 0.2 ? mid : deep;
      if (s < 0.18) return z > -5 ? WHITE : stream[3];
      if (s < 0.42) return stream;
      return z > -5 ? iceD : mid;
    }
    if (z > 1.9) {
      // 奥から流れ込んで渦を巻く小川
      const d = a + 2.35 - (r - HR) * 0.11, w = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(w) < 0.3 || r < HR + 2.4) {
        const f = ((r * 0.32 + a * 1.9 + t / 4) % 3 + 3) % 3;
        return f < 0.7 ? WHITE : f < 1.7 ? stream[3] : stream;
      }
      if (Math.abs(w) < 0.42) return iceS;
      return (Math.floor(x * 0.5 + 40) * 5 + Math.floor(y * 0.5 + 40) * 3) % 17 === 0 ? iceS[3] : iceT;
    }
    if (z < -15 + Math.sin(a * 7) * 3) return iceD;
    if (z > -3 + Math.sin(a * 11) * 1.5) return iceT;
    return Math.floor((a + 4) * 3.5) % 2 ? iceS : iceS[3];
  }), true);
  // 奥の氷の峰
  for (const [a, h, r] of [[2.75, 13, 4.5], [3.3, 9, 3.5], [4.45, 16, 4.5], [4.95, 11, 4], [5.45, 7, 3]]) {
    const x = Math.cos(a) * (RR - 4), y = Math.sin(a) * (RR - 4);
    group(() => cyl(x, y, 2, 2 + h, r, 0.3, iceT, (p, q, z, l) => (Math.floor(Math.atan2(q - y, p - x) * 2 + 9) % 2 ? iceT : iceS[3])), true);
  }
  // 垂れる氷柱
  for (const a of [0.1, 0.75, 1.2, 1.9]) {
    const x = Math.cos(a) * (RR - 3), y = Math.sin(a) * (RR - 3);
    cyl(x, y, -25, -18, 0.3, 2.8, iceD);
  }
  // 立ち上る白い霧
  for (let i = 0; i < 6; i++) {
    const p = (t + i * 8) % 48, a = i * 2.4;
    const s = scr([Math.cos(a) * 6, Math.sin(a) * 6, -4 + p * 0.55]);
    const x = Math.round(s[0] + Math.sin(p * 0.25 + i) * 2), y = Math.round(s[1]);
    const r = p < 10 ? 2 : p < 30 ? 3 : p < 40 ? 2 : 1;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
      const d = Math.hypot(dx * 0.7, dy);
      if (d <= r * 0.75 || (d <= r && (x + dx + y + dy) % 2 === 0)) pix(x + dx, y + dy, dy > 0 ? mistC[1] : mistC[2]);
    }
  }
  twinkle(t, 5, 16, 22, 3, hx("#8fd8ff"), hx("#3a6aa8"));
  twinkle(t, 29, 66, 34, 3, hx("#8fd8ff"), hx("#3a6aa8"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return glacier_moulin_shaft_iso;
},
function(){
const bg_wind_chime_corridor_iso = (() => {
  // 軒先に無数の硝子風鈴が揺れる夏回廊　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 42, OY = 52, ZOOM = 0.73;
const wood = ramp("#b4763c"), woodD = ramp("#7a4628"), vermil = ramp("#d83c30"), tile = ramp("#3c6e74"), tileL = ramp("#5c9698"), white = ramp("#fcf8ee", 0.25), gold = ramp("#e8b848");
const bells = ["#e8404c", "#3a9ae8", "#f4f8ff", "#38c4a8", "#f08ac0"].map(h => ramp(h, 0.36));
const strips = ["#fff2c0", "#ffb4c0", "#b8e4ff", "#d4f4b0", "#e4ccff"].map(h => ramp(h, 0.3));
function still() {
  group(() => box(-27, -10, -7, 27, 10, -2, wood, (x, y, z) => (z > -2.1 ? (Math.floor(x + 60) % 6 === 0 ? woodD : wood) : (Math.floor(x + 60) % 9 === 0 ? woodD : z < -5 ? woodD : wood))), true);
  for (const x of [-24, -8, 8, 24]) group(() => box(x - 1.8, -9, -2, x + 1.8, -5.4, 32, vermil), true);
  for (const x of [-24, 24]) group(() => box(x - 1.8, 5.4, -2, x + 1.8, 9, 32, vermil), true);
  group(() => box(-24, -8.2, 5, 24, -6.4, 7.5, vermil), true);
  for (let x = -20; x <= 20; x += 4) box(x - 0.6, -7.8, -2, x + 0.6, -6.8, 5, vermil);
  group(() => { box(-27, 5.5, 29, 27, 9, 32.5, woodD); box(-27, -9, 29, 27, -5.5, 32.5, woodD); }, true);
  // 瓦屋根
  group(() => prism("x", -29, 29, [[-14, 32.5], [14, 32.5], [2, 43], [-2, 43]], tile, (x, y, z) => {
    if (z < 34) return Math.floor(x + 60) % 4 < 2 ? gold : woodD;
    const s = Math.floor(x + 60) % 5;
    return s === 0 ? tileL : s === 1 ? tile[1] : tile;
  }), true);
  group(() => box(-30, -2.5, 42, 30, 2.5, 45.5, tile), true);
  for (const x of [-30, 30]) group(() => ball([x, 0, 45], 2.8, gold), true);
}
function move(t) {
  [-18, -9, 0, 9, 18].forEach((x, i) => {
    const sw = wave(t, 48, -i * 1.1) * 0.2 + wave(t, 24, -i * 0.7) * 0.07;
    const top = [x, 11.5, 33], len = i % 2 ? 11 : 6;
    rot(Ry(sw), top, null, () => {
      const z = top[2] - len;
      line(top, [x, 11.5, z], hx("#6a4a58"), 8);
      const c = bells[i];
      group(() => {
        ell(x, 11.5, z - 2, 4.6, 4.6, 4.2, c);
        cyl(x, 11.5, z - 5, z - 2, 4.8, 4.6, c, (a, b, q) => (q < z - 4 ? white : i === 2 && Math.floor(Math.atan2(b - 11.5, a - x) * 4 + 9) % 2 ? bells[1] : c));
      }, true);
      dot([x - 2, 13.5, z - 0.5], WHITE, 6);
      line([x, 11.5, z - 5], [x, 11.5, z - 9], hx("#6a4a58"), 8);
      const flap = wave(t, 16, -i * 1.3) * 3.2;
      group(() => {
        plate([x - 2.6, 11.5, z - 9], [1, 0, 0], [0, flap / 14, -1], [[0, 0], [5.2, 0], [5.2, 13], [0, 13]], strips[i], (u, v) => (v > 3 && v < 10 && Math.abs(u - 2.6) < 0.8 && Math.floor(v) % 3 ? vermil : strips[i][2 + (v + flap > 9 ? 1 : 0)]));
      }, true);
    });
  });
  // 吹き抜ける夏風
  for (const [x0, y0, k] of [[5, 30, 0], [43, 62, 24]]) {
    const p = (t + k) % 48;
    if (p > 30) continue;
    for (let i = 0; i < 9; i++) pix(x0 + p * 0.7 + i, y0 + Math.sin((p + i) * 0.5) * 1.6, hx("#70bce0"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return bg_wind_chime_corridor_iso;
},
function(){
const medical_eye_shield_perforated_iso = (() => {
  // 術後の目を守る穴あき透明眼帯　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 39, OY = 40, ZOOM = 0.765;
const shell = ramp("#c8e6f6", 0.34), shellL = ramp("#e6f6ff", 0.25), rim = ramp("#86b4d8"), strap = ramp("#f6f4ec", 0.34), hole = hx("#41618c"), holeL = hx("#f4fcff");
const unit = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
const NV = unit([0.5, 1, 0.75]);
const RV = unit([1, -0.62, 0]);
const UV = [NV[1] * RV[2] - NV[2] * RV[1], NV[2] * RV[0] - NV[0] * RV[2], NV[0] * RV[1] - NV[1] * RV[0]];
const S2 = UV[2] < 0 ? -1 : 1;
const POSE = [RV[0], UV[0] * S2, NV[0], RV[1], UV[1] * S2, NV[1], RV[2], UV[2] * S2, NV[2]];
const A = 23, B = 17;
function still() {}
function move(t) {
  const sweep = -34 + (t % 48) * 1.7;
  const tilt = mul(Rz(wave(t, 48) * 0.09), POSE);
  const to = (x, y, z) => apply(tilt, [x, y, z]);
  // 白い固定ひも（左右へ伸びてたわむ）
  for (const s of [-1, 1]) {
    for (const k of [1, -1]) {
      const sway = wave(t, 24, s + k) * 1.6;
      chain([to(s * (A - 2), k * 5, 0), to(s * (A + 6), k * 9 + sway * 0.4, -3), to(s * (A + 7), k * 15 + sway, -6), to(s * (A + 3), k * 21 + sway * 1.4, -8)], 1.2, strap);
    }
  }
  rot(tilt, [0, 0, 0], null, () => {
    group(() => ell(0, 0, 0, A, B, 8, shell, (x, y, z, l, inn, sx, sy) => {
      const gx = ((x + 40 + (Math.floor((y + 40) / 6) % 2) * 3) % 6) - 3, gy = ((y + 40) % 6) - 3;
      const inside = Math.hypot(x / (A - 5), y / (B - 4)) < 1;
      if (inside) {
        const d = Math.hypot(gx, gy);
        if (d < 1.35) return hole;
        if (d < 2.2 && gy < -0.3) return holeL;
      }
      const g = sx - 40 + (sy - 40) * 0.8 - sweep;
      if (g > 0 && g < 4) return WHITE;
      if (g >= 6 && g < 8) return shellL[4];
      if (x < -5 && y > 4) return shellL;
      return shell;
    }), true);
    const pts = [];
    for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU; pts.push([Math.cos(a) * A, Math.sin(a) * B, 0.5]); }
    group(() => chain(pts, 1.7, rim), true);
    for (const s of [-1, 1]) group(() => ball([s * (A - 1), 0, 2], 2.8, strap), true);
  });
  twinkle(t, 8, 27, 24, 4, hx("#8fd0ff"), hx("#3a6aa8"));
  twinkle(t, 32, 55, 52, 3, hx("#8fd0ff"), hx("#3a6aa8"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return medical_eye_shield_perforated_iso;
},
function(){
const human_intestinal_villi_iso = (() => {
  // 栄養を吸う小腸の柔らかな絨毛　12fps・48コマ（2:1アイソメ立体）
  // 2:1アイソメ投影 sx = OX + x - y, sy = OY + (x + y) / 2 - z
  // 画面の1点ごとに視線(1,1,1)を立体へ当て、面の向きで上面・左面・右面の明暗を決める
  const size = 80, LEN = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const screen = new Uint32Array(image.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function blend(a, b, k) {
    return (0xff000000 | (Math.round(((a >>> 16) & 255) * (1 - k) + ((b >>> 16) & 255) * k) << 16) |
      (Math.round(((a >>> 8) & 255) * (1 - k) + ((b >>> 8) & 255) * k) << 8) |
      Math.round((a & 255) * (1 - k) + (b & 255) * k)) >>> 0;
  }
  function hx(h) { return pack(rgb(h)); }
  // 暗→明の5段階。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 16, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function layer() {
    return { col: new Uint32Array(LEN), lin: new Uint32Array(LEN), dep: new Float32Array(LEN), id: new Int16Array(LEN), hard: new Uint8Array(LEN) };
  }
  const base = layer(), cur = layer(), gl = layer(), gbase = layer(), buf = new Uint32Array(LEN);
  let target = base, prims = [], overs = [], glass = [], frameM = null, frameT = null, nid = 0, gid = 0, strong = false;

  // 回転行列（行優先）
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function world(p) {
    if (!frameM) return p;
    const q = apply(frameM, p);
    return [q[0] + frameT[0], q[1] + frameT[1], q[2] + frameT[2]];
  }
  // pivot を中心に M で回し move だけ動かした座標系で fn を描く（入れ子可）
  function rot(M, pivot, move, fn) {
    const pm = frameM, pt = frameT;
    const r = apply(M, pivot), v = move || [0, 0, 0];
    const t = [pivot[0] - r[0] + v[0], pivot[1] - r[1] + v[1], pivot[2] - r[2] + v[2]];
    if (pm) { const a = apply(pm, t); frameT = [a[0] + pt[0], a[1] + pt[1], a[2] + pt[2]]; frameM = mul(pm, M); }
    else { frameM = M; frameT = t; }
    fn();
    frameM = pm; frameT = pt;
  }
  function group(fn, edge) {
    const g = gid, s = strong;
    gid = g || ++nid; strong = edge || s;
    fn();
    gid = g; strong = s;
  }
  function scr(p) {
    const w = world(p);
    return [OX + ZOOM * (w[0] - w[1]), OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, lo, hi, o) {
    o.k = k; o.M = o.M || frameM; o.t = o.t || frameT; o.id = gid || ++nid; o.s = strong;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]];
      let w = v;
      if (o.M) { const q = apply(o.M, v); w = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
      const sx = OX + ZOOM * (w[0] - w[1]), sy = OY + ZOOM * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    o.bx = [Math.max(1, Math.floor(x0 - 1)), Math.max(1, Math.floor(y0 - 1)), Math.min(size - 2, Math.ceil(x1 + 1)), Math.min(size - 2, Math.ceil(y1 + 1))];
    prims.push(o);
  }
  // 直方体（最小角から最大角まで）
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    add(0, [x0, y0, z0], [x1, y1, z1], { pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], mat, pat });
  }
  // 凸多角形の柱。ax: "z"=pts(x,y) "y"=pts(x,z) "x"=pts(y,z)
  function prism(ax, a0, a1, pts, mat, pat) {
    const i = ax === "z" ? [0, 1, 2] : ax === "y" ? [0, 2, 1] : [1, 2, 0];
    let area = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    pts.forEach((p, j) => {
      const q = pts[(j + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
      u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]);
    });
    const list = area > 0 ? pts : pts.slice().reverse(), pl = [];
    for (let j = 0; j < list.length; j++) {
      const p = list[j], q = list[(j + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0];
      n[i[0]] = a; n[i[1]] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    const n = [0, 0, 0], lo = [0, 0, 0], hi = [0, 0, 0];
    n[i[2]] = 1; pl.push(n[0], n[1], n[2], a1, -n[0], -n[1], -n[2], -a0);
    lo[i[0]] = u0; lo[i[1]] = v0; lo[i[2]] = a0; hi[i[0]] = u1; hi[i[1]] = v1; hi[i[2]] = a1;
    add(0, lo, hi, { pl, mat, pat });
  }
  // 縦向きの円柱・円すい台
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], mat, pat });
  }
  // 上が開いた器。壁の厚み w、内側の底の高さ fl
  function tube(cx, cy, z0, z1, r0, r1, w, fl, mat, pat) {
    const r = Math.max(r0, r1);
    add(1, [cx - r, cy - r, z0], [cx + r, cy + r, z1], { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, fl], mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, [cx - rx, cy - ry, cz - rz], [cx + rx, cy + ry, cz + rz], { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat });
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 任意の向きの丸棒
  function rod(p, q, r0, r1, mat, pat) {
    const a = world(p), b = world(q);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
    const w = [d[0] / len, d[1] / len, d[2] / len];
    const h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const r = Math.max(r0, r1);
    add(1, [-r, -r, 0], [r, r, len], { M: [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], t: a, q: [0, 0, 0, len, r0, (r1 - r0) / len, 0, 0], mat, pat });
  }
  // 点列をつなぐ丸棒（ひも・弓なりの枠・輪）
  function chain(pts, r, mat, pat) {
    group(() => {
      for (let i = 0; i < pts.length; i++) {
        ball(pts[i], r, mat, pat);
        if (i) rod(pts[i - 1], pts[i], r, r, mat, pat);
      }
    });
  }
  // 薄い板。o を原点に u・v 方向へ張った平面上の多角形（凹んでいてもよい）
  function plate(o, u, v, pts, mat, pat) {
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let k = 0; k < 3; k++) {
      const c = o[k] + u[k] * p[0] + v[k] * p[1];
      lo[k] = Math.min(lo[k], c); hi[k] = Math.max(hi[k], c);
    }
    add(3, lo, hi, { o, u, v, n, pts, mat, pat });
  }

  let hs = 0, nx = 0, ny = 0, nz = 0, lx = 0, ly = 0, lz = 0, inner = false, pu = 0, pv = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    inner = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      const P = p.pl;
      let lo = -1e9, hi = 1e9, bi = -1;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const k = num / den; if (k < hi) { hi = k; bi = i; } }
        else if (den < -1e-9) { const k = num / den; if (k > lo) lo = k; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const k = sa; sa = sb; sb = k; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const k = za; za = zb; zb = k; }
      } else if (oz < q[2] || oz > q[3]) return false;
      // 急な円すい（A<0）は内側の区間が二つに割れるので、高さの範囲に入る方を選ぶ
      let lo = sa > za ? sa : za, top = sb < zb ? sb : zb;
      if (A < 0) {
        if (Math.max(sb, za) <= zb) { lo = Math.max(sb, za); top = zb; }
        else { lo = za; top = Math.min(sa, zb); }
      }
      if (top < lo) return false;
      if (top === zb) {
        s = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            inner = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; nz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              nx = -wx / l; ny = -wy / l; nz = 0.15;
            }
          }
        }
      } else {
        s = top;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      nx = (x + s * ex) / e[0]; ny = (y + s * ey) / e[1]; nz = (z + s * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    } else {
      const n = p.n, o = p.o, den = n[0] * dx + n[1] * dy + n[2] * dz;
      if (Math.abs(den) < 1e-6) return false;
      s = (n[0] * (o[0] - ox) + n[1] * (o[1] - oy) + n[2] * (o[2] - oz)) / den;
      const rx = ox + s * dx - o[0], ry = oy + s * dy - o[1], rz = oz + s * dz - o[2], u = p.u, v = p.v;
      const uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const ru = rx * u[0] + ry * u[1] + rz * u[2], rv = rx * v[0] + ry * v[1] + rz * v[2], det = uu * vv - uv * uv;
      pu = (ru * vv - rv * uv) / det; pv = (rv * uu - ru * uv) / det;
      const P = p.pts;
      let odd = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        if ((P[i][1] > pv) !== (P[j][1] > pv) && pu < P[i][0] + (pv - P[i][1]) * (P[j][0] - P[i][0]) / (P[j][1] - P[i][1])) odd = !odd;
      }
      if (!odd) return false;
      const l = (den > 0 ? 1 : -1) * Math.hypot(n[0], n[1], n[2]);
      nx = n[0] / l; ny = n[1] / l; nz = n[2] / l;
    }
    hs = s; lx = ox + s * dx; ly = oy + s * dy; lz = oz + s * dz;
    return true;
  }

  // 光は左上手前から（上面＝明、左面＝中、右面＝暗）
  function shade(l) { return l > 0.95 ? 4 : l > 0.7 ? 3 : l > 0.28 ? 2 : l > -0.25 ? 1 : 0; }
  function trace(p, L) {
    const M = p.M, b = p.bx;
    for (let y = b[1]; y <= b[3]; y++) {
      for (let x = b[0]; x <= b[2]; x++) {
        const X = (x + 0.5 - OX) / ZOOM, Y = (y + 0.5 - OY) / ZOOM;
        if (!hit(p, Y + X * 0.5, Y - X * 0.5)) continue;
        const i = y * size + x, dv = 2 * Y + 3 * hs;
        if (dv <= L.dep[i]) continue;
        let wx = nx, wy = ny, wz = nz;
        if (M) { wx = M[0] * nx + M[1] * ny + M[2] * nz; wy = M[3] * nx + M[4] * ny + M[5] * nz; wz = M[6] * nx + M[7] * ny + M[8] * nz; }
        const light = (-0.22 * wx + 0.46 * wy + 0.86 * wz);
        let r = p.mat;
        if (p.pat) { r = p.pat(p.k === 3 ? pu : lx, p.k === 3 ? pv : ly, lz, light, inner, x, y); if (!r) continue; }
        L.dep[i] = dv; L.id[i] = p.id; L.hard[i] = p.s ? 1 : 0;
        L.col[i] = typeof r === "number" ? r : r[shade(light)];
        L.lin[i] = typeof r === "number" ? blend(r, OUT, 0.55) : r[0];
      }
    }
  }

  // 重ね描き（線・点・きらめき）。深さを比べて手前の立体に隠れる
  function line(p, q, c, bias = 2) { overs.push([0, scr(p), scr(q), c, bias]); }
  function path(pts, c, bias) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, bias); }
  function dot(p, c, bias = 2) { const s = scr(p); overs.push([0, s, s, c, bias]); }
  function pix(x, y, c) { overs.push([1, x, y, c]); }
  function star(x, y, r, c, edge) { if (r > 0) overs.push([2, Math.round(x), Math.round(y), Math.round(r), c, edge]); }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  // 透ける素材。中身の色と混ぜて塗る（画素は不透明のまま）
  function clear(fn) { const keep = prims; prims = glass; fn(); prims = keep; }

  let built = false;
  function render(t) {
    if (!built) {
      nid = 0; prims = []; overs = []; glass = [];
      base.dep.fill(-1e9);
      still();
      for (const p of prims) trace(p, base);
      gbase.dep.fill(-1e9);
      for (const p of glass) trace(p, gbase);
      base.overs = overs; base.nid = nid;
      built = true;
    }
    nid = base.nid; prims = []; overs = base.overs.slice(); glass = [];
    cur.col.set(base.col); cur.lin.set(base.lin); cur.dep.set(base.dep); cur.id.set(base.id); cur.hard.set(base.hard);
    move(t);
    for (const p of prims) trace(p, cur);
    const col = cur.col, dep = cur.dep, id = cur.id;
    buf.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        let c = col[i];
        if (!c) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        for (let k = 0; k < 4; k++) {
          const j = k === 0 ? i - 1 : k === 1 ? i + 1 : k === 2 ? i - size : i + size;
          if (col[j] && id[j] !== id[i] && dep[j] > dep[i] + (cur.hard[j] ? 0.7 : 6)) { c = cur.lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    if (gbase.id.some(v => v) || glass.length) {
      const g = gl;
      g.col.set(gbase.col); g.id.set(gbase.id); g.dep.set(gbase.dep);
      for (const p of glass) trace(p, g);
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const i = y * size + x;
          if (!g.col[i]) {
            if (!buf[i] && (g.col[i - 1] || g.col[i + 1] || g.col[i - size] || g.col[i + size])) buf[i] = OUT;
            continue;
          }
          if (col[i] && dep[i] > g.dep[i]) continue;
          buf[i] = col[i] ? blend(buf[i], g.col[i], 0.22) : g.col[i];
        }
      }
    }
    for (const o of overs) {
      if (o[0] === 1) put(Math.round(o[1]), Math.round(o[2]), o[3]);
      else if (o[0] === 0) {
        const a = o[1], b = o[2], n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
        for (let k = 0; k <= n; k++) {
          const x = Math.floor(a[0] + (b[0] - a[0]) * k / n), y = Math.floor(a[1] + (b[1] - a[1]) * k / n), i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else {
        const [, x, y, r, c, edge] = o;
        if (edge) {
          for (let k = -r - 1; k <= r + 1; k++) {
            const w = Math.abs(k) > r ? 0 : 1;
            put(x + k, y - w, edge); put(x + k, y + w, edge); put(x - w, y + k, edge); put(x + w, y + k, edge);
          }
        }
        for (let k = -r; k <= r; k++) {
          const v = Math.abs(k) === r && r > 1 ? c : Math.abs(k) <= 1 ? WHITE : c;
          put(x + k, y, v); put(x, y + k, v);
        }
        if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      }
    }
    screen.set(buf);
    ctx.putImageData(image, 0, 0);
  }
  const TAU = Math.PI * 2;
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }
  // t が at から len コマの間、大きくなって消えるきらめき
  function twinkle(t, at, x, y, r, c = hx("#ffe36a"), edge) {
    const k = (t - at + 48) % 48;
    if (k < 8) star(x, y, Math.min(r, [1, 2, 3, 4, 4, 3, 2, 1][k]), c, edge);
  }

const OX = 40, OY = 45, ZOOM = 0.9;
const muco = ramp("#f08c98"), mucoD = ramp("#cc5c78"), sub = ramp("#f4bc98"), muscle = ramp("#b84460"), villus = ramp("#f8949c", 0.45), tip = ramp("#ffb0b0", 0.4), nut = ramp("#ffd84a", 0.4), nut2 = ramp("#7ad86a", 0.4), vein = ramp("#4a6ad0"), art = ramp("#d8303c");
const W = 18;
function still() {
  box(-W, -W, -17, W, W, -2, muco, (x, y, z) => {
    if (z > -2.1) return (Math.floor(x + 40) * 3 + Math.floor(y + 40) * 5) % 11 === 0 ? mucoD : muco;
    const u = y > W - 0.1 ? x : y;
    if (z > -5) return muco;
    if (z > -12) {
      if (Math.hypot(((u + 40) % 9) - 4.5, z + 8.5) < 1.7) return Math.floor((u + 40) / 9) % 2 ? vein : art;
      return sub;
    }
    return Math.floor((u + z * 0.6 + 60) / 3) % 2 ? muscle : mucoD;
  });
}
function move(t) {
  const list = [];
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const x = -13 + i * 8.8 + (j % 2 ? 1.2 : -1.2), y = -13 + j * 8.8 + (i % 2 ? 1 : -1);
      const h = 16 + ((i * 5 + j * 3) % 4) * 2.6 - (i + j) * 0.7;
      const ph = -(x - y) * 0.11 - (x + y) * 0.05;
      const sx = Math.sin(t / 24 * TAU + ph) * 3.2, sy = -sx * 0.45;
      const midP = [x + sx * 0.35, y + sy * 0.35, -2 + h * 0.55], top = [x + sx, y + sy, -2 + h];
      group(() => {
        rod([x, y, -3], midP, 3.5, 3.1, villus, (a, b, c) => (c < 2.2 ? mucoD : villus));
        ball(midP, 3.1, villus);
        rod(midP, top, 3.1, 2.7, villus);
        ball(top, 2.8, tip);
      }, true);
      dot([top[0] - 0.5, top[1] + 0.5, top[2] + 2], hx("#ffe4e0"), 5);
      list.push(top);
    }
  }
  // 吸収されていく栄養の粒
  [[1, 0], [6, 9], [11, 19], [13, 30], [3, 38], [14, 14]].forEach(([n, k], i) => {
    const p = (t + k) % 48, to = list[n];
    if (p > 36) return;
    const u = p / 36;
    const q = [to[0] + Math.sin(p * 0.4 + i) * 2.5 * (1 - u), to[1] + 2, to[2] + 14 * (1 - u) + 2];
    group(() => ball(q, u > 0.8 ? 1.4 : 2, i % 2 ? nut2 : nut), true);
  });
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return human_intestinal_villi_iso;
}
]);
