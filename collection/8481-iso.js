window.pixelBatch("8481-iso",[
function(){
const glass_pickle_press_jar_iso = (() => {
  // ねじで浅漬けを押すガラスの漬物重石器　12fps・48コマ（2:1アイソメ立体）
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

const OX = 40, OY = 39, ZOOM = 0.9;
const green = ramp("#4cae46"), greenL = ramp("#86d465"), skinG = ramp("#2f8a3a"), flesh = ramp("#c8ec92", 0.3), carrot = ramp("#f5882a"),
  pane = ramp("#cbeaf4", 0.3), brine = ramp("#c9e79a", 0.3), white = ramp("#eef6fa", 0.35);
function slice(x, y, z, tilt) {
  const d = [Math.cos(tilt) * 0.6, 0.75, 0.45 + Math.sin(tilt) * 0.3], n = Math.hypot(...d);
  group(() => rod([x, y, z], [x + d[0] / n * 2.6, y + d[1] / n * 2.6, z + d[2] / n * 2.6], 5, 5, skinG, (a, b, c) => {
    const r = Math.hypot(a, b);
    if (c < 2.5 || r > 3.9) return skinG;
    if (r < 2.3 && Math.floor(Math.atan2(b, a) * 1.9 + 9) % 2 && r > 0.9) return greenL;
    return flesh;
  }), true);
}
function still() {
  box(-15, -15, -25, 15, 15, -22, pane);
  clear(() => box(-15, -15, -22, 15, 15, 6, pane, (x, y, z) => (z < 2 ? brine : pane)));
}
function move(t) {
  const bob = Math.round(wave(t, 24) * 1) * 0.8;
  const sl = wave(t, 24, 1.2) * 0.8;
  for (const [x, y, z] of [[-9, 7, -17], [3, 9, -18], [10, -3, -15], [-6, -4, -12]]) slice(x + sl * 0.5, y, z + wave(t, 24, x) * 0.7, x);
  for (const [a, b] of [[[-11, 2, -20], [6, 4, -9]], [[2, -9, -20], [11, 7, -11]], [[-12, -8, -14], [-2, 9, -8]]]) {
    group(() => {
      rod(a, b, 3, 1.8, carrot, (x, y, z) => (Math.floor(z * 0.6) % 4 === 0 ? carrot[1] : carrot));
      ball(a, 3, carrot);
    }, true);
  }
  for (const [x, y, z] of [[5, 6, -7], [-9, 9, -9]]) slice(x - sl * 0.5, y, z + wave(t, 24, y) * 0.7, y);
  // 押し板と軸
  group(() => box(-12, -12, -2 + bob, 12, 12, 0.5 + bob, greenL), true);
  cyl(0, 0, 0, 20, 3, 3, green, (x, y, z) => ((z * 0.9 + Math.atan2(y, x) * 1.1 - t / 48 * TAU * 4 + 100) % 3 < 1 ? greenL : green));
  // 揺れる漬け汁の水面（手前の二面）
  for (let u = -15; u < 15; u++) {
    const z = 2 + wave(t + (u + 15) * 0.8, 16) * 0.8;
    line([u, 15.2, z], [u + 1, 15.2, z], hx("#f6ffd4"), 6);
    line([15.2, u, z], [15.2, u + 1, z], hx("#d8f0a8"), 6);
  }
  // 角の稜線と反射
  for (const [a, b] of [[[15, 15, -22], [15, 15, 6]], [[-15, 15, -22], [-15, 15, 6]], [[15, -15, -22], [15, -15, 6]]]) line(a, b, hx("#eafaff"), 5);
  line([-15, 15, -22], [15, 15, -22], hx("#8fc4dc"), 5);
  line([15, -15, -22], [15, 15, -22], hx("#6fa4c4"), 5);
  line([-11, 15.2, -18], [-11, 15.2, -2], WHITE, 5);
  line([-9, 15.2, -18], [-9, 15.2, -10], WHITE, 5);
  // 緑のふたと回るつまみ
  group(() => {
    box(-16.5, -16.5, 6, 16.5, -12, 11, green);
    box(-16.5, -16.5, 6, -12, 16.5, 11, green);
    box(12, -16.5, 6, 16.5, 16.5, 11, green);
    box(-16.5, 12, 6, 16.5, 16.5, 11, green);
    box(-12, -2.5, 8, 12, 2.5, 11, green);
  }, true);
  group(() => cyl(0, 0, 11, 14, 5, 5, greenL), true);
  const spin = t / 48 * TAU;
  group(() => cyl(0, 0, 17, 23, 8, 8, greenL, (x, y, z) => (z < 22.9 && Math.cos((Math.atan2(y, x) - spin) * 8) > 0.35 ? green : greenL)), true);
  cyl(0, 0, 14, 17, 2.6, 2.6, green);
  group(() => rot(Rz(spin), [0, 0, 23], null, () => box(-6, -1.8, 23, 6, 1.8, 26, green)), true);
  twinkle(t, 10, 21, 40, 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return glass_pickle_press_jar_iso;
},
function(){
const fx_constellation_link_iso = (() => {
  // 白い星同士が金の光線で結ばれる星座　12fps・48コマ（2:1アイソメ立体）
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

const OX = 40, OY = 40, ZOOM = 0.93;
const starW = ramp("#fff6d8", 0.42), starY = ramp("#ffd44c", 0.4), gold = ramp("#e8ac28", 0.3);
// 画面上の位置と高さから立体座標を決める
const stars = [[-27, -13, 12, 5.5], [-14, -23, 6, 5], [-4, -7, 14, 6.5], [3, 8, 4, 5], [-17, 20, 0, 5], [15, 22, 2, 5.5], [26, -5, 10, 6]]
  .map(([X, Y, z, r]) => ({ p: [Y + z + X / 2, Y + z - X / 2, z], r }));
const links = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
function octa(c, a, h, mat) {
  const pl = [];
  for (let i = 0; i < 8; i++) {
    const n = [(i & 1 ? 1 : -1) / a, (i & 2 ? 1 : -1) / a, (i & 4 ? 1 : -1) / h], l = Math.hypot(...n);
    pl.push(n[0] / l, n[1] / l, n[2] / l, (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + 1) / l);
  }
  add(0, [c[0] - a, c[1] - a, c[2] - h], [c[0] + a, c[1] + a, c[2] + h], { pl, mat });
}
function still() {}
function move(t) {
  const p = (t + 35) % 48, flash = p >= 36 && p < 44;
  links.forEach(([i, j], k) => {
    let f = Math.min(1, Math.max(0, (p - k * 5) / 5));
    if (p >= 44) f = Math.max(0, 1 - (p - 43) / 5 * (1 + (6 - k) * 0.15));
    const a = stars[i].p, b = stars[j].p;
    if (f <= 0) {
      for (let s = 1; s < 6; s++) dot([a[0] + (b[0] - a[0]) * s / 6, a[1] + (b[1] - a[1]) * s / 6, a[2] + (b[2] - a[2]) * s / 6], hx("#8f8ac4"), 0);
      return;
    }
    const q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    rod(a, q, 1, 1, flash ? starY : gold);
    if (f < 1) { const s = scr(q); star(s[0], s[1], 3, hx("#ffd84a"), hx("#8a5a10")); }
    else { const u = ((t + k * 7) % 16) / 16; dot([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], WHITE, 6); }
  });
  stars.forEach((s, i) => {
    const big = flash ? 1.3 : 1 + 0.1 * wave(t + i * 7, 16);
    const [x, y, z] = s.p, r = s.r * big, m = flash ? starY : starW;
    // 三方向へ尖る立体の星
    group(() => {
      for (const [dx, dy, dz] of [[1.15, 0, 0], [-1.15, 0, 0], [0, 1.15, 0], [0, -1.15, 0], [0, 0, 1.6], [0, 0, -1.6]]) {
        rod(s.p, [x + dx * r, y + dy * r, z + dz * r], r * 0.46, 0.35, m);
      }
      ball(s.p, r * 0.52, m);
    }, true);
    const q = scr(s.p);
    pix(q[0] - 1, q[1] - 1, WHITE); pix(q[0], q[1] - 1, WHITE);
    // 高さを示す点線の影
    for (let z = s.p[2] - s.r * 1.6 - 3; z > s.p[2] - s.r * 1.6 - 9; z -= 2.5) dot([s.p[0], s.p[1], z], hx("#b0a8dc"), 0);
    if (flash && p >= 38 && p < 42) star(q[0], q[1] - s.r * 1.6 * big, 2, hx("#ffd84a"), hx("#8a5a10"));
  });
  twinkle(t, 6, 60, 12, 3, hx("#ffd84a"), hx("#8a5a10"));
  twinkle(t, 26, 12, 46, 3, hx("#ffd84a"), hx("#8a5a10"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fx_constellation_link_iso;
},
function(){
const norway_hardanger_fiddle_iso = (() => {
  // 螺鈿と竜頭が華麗な北欧の共鳴バイオリン　12fps・48コマ（2:1アイソメ立体）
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

const OX = 38, OY = 49, ZOOM = 0.97;
const honey = ramp("#e8982c", 0.55), side = ramp("#a85418"), black = ramp("#33222e", 0.4), pearl = ramp("#f4f0ff", 0.3), bowW = ramp("#8a3a20");
const POSE = mul(Rz(0.12), Rx(-0.5));
function oval(cy, rx, ry) {
  const p = [];
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; p.push([Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return p;
}
const bouts = [[11, 13.5, 11], [-8, 10.5, 8.5]];
function inBody(x, y, k) {
  return bouts.some(([cy, rx, ry]) => Math.hypot(x / (rx - k), (y - cy) / (ry - k)) < 1) || (Math.abs(x) < 7.5 - k && y > -8 && y < 11);
}
const shine = [hx("#ffffff"), hx("#a8ecff"), hx("#c8b0ff"), hx("#ffb8e4"), hx("#fff09a"), hx("#b0ffcc")];
function still() {
  const face = (x, y, z, l) => {
    if (z < 4.9) return side;
    if (!inBody(x, y, 1.1)) return black;
    if (!inBody(x, y, 2.3)) return honey[3];
    // 黒い花唐草と白螺鈿の花
    const ax = Math.abs(x);
    for (const [cx, cy] of [[7.5, 14], [6, -9]]) {
      const d = Math.hypot(ax - cx, y - cy), a = Math.atan2(y - cy, ax - cx);
      if (d < 1.3) return shine[0];
      if (Math.abs(d - 3.1 - Math.sin(a * 5) * 0.6) < 0.7) return black[1];
    }
    if (Math.abs(ax - 6 - Math.sin(y * 0.55) * 2.2) < 0.65 && y > -6 && y < 11) return black[1];
    return honey[2];
  };
  rot(POSE, [0, 0, 0], [0, 2, 0], () => {
    group(() => {
      for (const [cy, rx, ry] of bouts) prism("z", 0, 5, oval(cy, rx, ry), side, face);
      box(-7.5, -8, 0, 7.5, 11, 5, side, face);
    });
    group(() => box(-2.4, -28, 2, 2.4, -15, 6, side), true);
    group(() => prism("z", 6, 7.5, [[-2.2, -28], [2.2, -28], [3.2, 5], [-3.2, 5]], black, (x, y, z) => (z > 7 && Math.abs(x) < 0.8 && Math.floor(y + 100) % 6 === 0 ? shine[0] : black[1])), true);
    group(() => prism("z", 5, 7, [[-2, 10], [2, 10], [4, 20], [-4, 20]], black, () => black[1]), true);
    box(-5, 7, 5, 5, 9, 10, pearl);
    // 糸巻きと獅子の頭
    for (const [y, s] of [[-30, -1], [-30, 1], [-33.5, -1], [-33.5, 1]]) {
      rod([0, y, 4], [s * 5.5, y, 4], 0.9, 0.9, black);
      group(() => ball([s * 6.2, y, 4], 1.7, pearl), true);
    }
    group(() => box(-2.8, -35, 2, 2.8, -28, 6, side), true);
    group(() => {
      ball([0, -37.5, 7], 4.4, honey, (x, y, z, l) => (Math.floor(Math.atan2(z - 7, x) * 4 + 20) % 2 && Math.hypot(x, z - 7) > 2.8 ? side : honey));
      ball([-3, -37, 11], 1.6, side);
      ball([3, -37, 11], 1.6, side);
      ball([0, -35, 8.5], 2.3, honey);
    }, true);
    dot([-1.6, -34, 11], OUT, 6); dot([1.6, -34, 11], OUT, 6); dot([0, -32.6, 8.5], OUT, 6);
    for (const x of [-1.5, 0, 1.5]) line([x, -28, 8], [x * 2.2, 8, 10.4], hx("#fff4d0"), 4);
    for (const x of [-1, 1]) line([x * 2.2, 8, 10.4], [x, 12, 7.5], hx("#d8c8a0"), 4);
  });
}
function move(t) {
  rot(POSE, [0, 0, 0], [0, 2, 0], () => {
    // 縁の白螺鈿が七色に移ろう
    let n = 0;
    for (const [cy, rx, ry] of bouts) {
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * TAU, x = Math.cos(a) * (rx - 1.7), y = cy + Math.sin(a) * (ry - 1.7);
        if (bouts.some(([c2, r2, q2]) => c2 !== cy && Math.hypot(x / (r2 - 1), (y - c2) / (q2 - 1)) < 1)) continue;
        n++;
        if (i % 2 === 0) dot([x, y, 5.2], shine[(n + (t >> 2)) % 6], 1.5);
      }
    }
    // 弓（左右に滑る）
    const b = wave(t, 24) * 6;
    group(() => {
      rod([-18 + b, 2, 14], [20 + b, 2, 13], 0.9, 0.9, bowW);
      box(18 + b, 1, 10.5, 21 + b, 3, 14, black);
    }, true);
    line([-18 + b, 3, 12], [19 + b, 3, 11.5], hx("#ffffff"), 4);
  });
  twinkle(t, 2, 14, 22, 4, hx("#c8a0ff"), hx("#5a3a80"));
  twinkle(t, 18, 66, 56, 3, hx("#ffd84a"), hx("#8a5a10"));
  twinkle(t, 32, 14, 52, 3, hx("#80d8ff"), hx("#2a5a90"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return norway_hardanger_fiddle_iso;
},
function(){
const ski_slalom_hinged_gate_iso = (() => {
  // 倒れて弾み戻る競技用スラローム旗門　12fps・48コマ（2:1アイソメ立体）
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

const OX = 41, OY = 56, ZOOM = 0.83;
const snow = ramp("#e4eefa", 0.34), snowS = ramp("#b4cbec", 0.35), redC = ramp("#e42e38"), dark = ramp("#43425c"), steel = ramp("#a8b0c8"), whiteF = ramp("#fdf6f0", 0.25);
function still() {
  prism("z", -7, 0, [[-19, -10], [-10, -19], [13, -19], [19, -11], [19, 12], [11, 19], [-12, 19], [-19, 11]], snow, (x, y, z) => {
    if (z < -0.1) return z > -2 ? snow : snowS;
    const track = x + Math.sin(y * 0.16) * 5;
    if (Math.abs(track - 9) < 0.9 || Math.abs(track - 13) < 0.9) return snowS;
    if ((Math.floor(x + 40) * 7 + Math.floor(y + 40) * 11) % 41 === 0) return WHITE;
    return snow;
  });
  for (const [x, y, r] of [[-13, -12, 4], [-15, -5, 3], [13, 13, 3]]) ell(x, y, 0, r, r, r * 0.7, snow);
  group(() => cyl(0, 0, 0, 3, 6.5, 5.5, dark), true);
}
function lean(t) {
  if (t < 8) return 0;
  if (t < 17) return Math.sin((t - 8) / 9 * Math.PI / 2);
  if (t < 21) return 1;
  const k = (t - 21) / 27;
  return Math.cos(k * Math.PI * 7) * Math.pow(1 - k, 2.2);
}
function move(t) {
  const a = -0.92 * lean(t);
  // ばね関節（曲がりに沿って輪を傾ける）
  for (let i = 0; i < 5; i++) {
    const u = a * (i + 1) / 6, c = [Math.sin(u) * i * 1.1, 0, 4 + Math.cos(u) * i * 2];
    group(() => rot(Ry(u), c, null, () => cyl(c[0], c[1], c[2] - 0.8, c[2] + 0.8, 3.9, 3.9, i % 2 ? dark : steel)), true);
  }
  const pivot = [Math.sin(a * 0.8) * 5, 0, 4 + Math.cos(a * 0.8) * 10];
  rot(Ry(a), pivot, null, () => {
    const x = pivot[0], z = pivot[2];
    group(() => cyl(x, 0, z - 1, z + 4, 3, 3, dark), true);
    group(() => { cyl(x, 0, z + 3, z + 39, 2.2, 2.2, redC); ball([x, 0, z + 39], 2.8, redC); }, true);
    group(() => plate([x + 2, 1, z + 24], [1, 0, 0], [0, 0, 1], [[0, 0], [16, 0], [16, 13], [0, 13]], redC, (u, v) => {
      const w = Math.sin(u * 0.5 - t / 4 * Math.PI) * (u / 16);
      if (v + w > 5 && v + w < 8.5) return whiteF;
      return w > 0.45 ? redC[3] : w < -0.45 ? redC[1] : redC[2];
    }), true);
  });
  // 倒れた瞬間と戻りの雪煙
  if ((t >= 14 && t < 24) || (t >= 24 && t < 29)) {
    const k = t >= 24 ? t - 24 : t - 14;
    for (let i = 0; i < 7; i++) {
      const g = i * 0.9 + 0.3, d = 5 + k * 1.6;
      const s = scr([Math.cos(g) * d - 4, Math.sin(g) * d, 2 + Math.sin(k / 10 * Math.PI) * (4 + i % 3 * 3)]);
      star(s[0], s[1], k < 5 ? 2 : 1, hx("#bcd6fa"), hx("#5a6ea8"));
    }
  }
  twinkle(t, 34, 18, 50, 3, hx("#9cd0ff"), hx("#3a5a98"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ski_slalom_hinged_gate_iso;
},
function(){
const australian_cork_hat_iso = (() => {
  // コルク栓がぶら下がるつば広荒野帽　12fps・48コマ（2:1アイソメ立体）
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

const OX = 40, OY = 34, ZOOM = 0.9;
const felt = ramp("#a86c38"), feltD = ramp("#8a5228"), band = ramp("#4a2e28"), brass = ramp("#f0c040"), cork = ramp("#e4bc80", 0.4), corkD = ramp("#b88650");
function still() {}
function move(t) {
  const tilt = wave(t, 48) * 0.035;
  rot(Ry(tilt), [0, 0, 0], null, () => {
    group(() => cyl(0, 0, -1, 2, 23, 22, felt, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 1.9) return feltD;
      if (r > 20.3 && r < 21.2 && Math.floor((Math.atan2(y, x) + 4) * 12) % 2) return felt[4];
      return (Math.floor(x * 1.3 + 50) * 5 + Math.floor(y * 1.3 + 50) * 9) % 23 === 0 ? feltD : felt;
    }));
    group(() => cyl(0, 0, 2, 6, 13, 12.6, band), true);
    group(() => {
      cyl(0, 0, 6, 13, 12.6, 10.8, felt);
      ell(0, 0, 13, 10.8, 10.8, 6, felt, (x, y, z) => (z > 16.5 && Math.abs(x + y) < 2.2 ? feltD : felt));
    });
    group(() => rot(Rz(-Math.PI / 4), [0, 0, 0], null, () => box(-3, 12.2, 1.6, 3, 14, 6.4, brass, (x, y, z) => (Math.abs(x) < 1.5 && z > 2.8 && z < 5.2 ? band : brass))), true);
    for (let k = 0; k < 8; k++) {
      const a = (-68 + k * 32) * Math.PI / 180;
      const top = [Math.cos(a) * 22, Math.sin(a) * 22, 0];
      const sw = wave(t, 24, k * 1.3) * 3.2;
      const len = 11 + (k % 2) * 5;
      const end = [Math.cos(a) * 23.5 - Math.sin(a) * sw, Math.sin(a) * 23.5 + Math.cos(a) * sw, -len];
      line(top, end, hx("#f0dcb8"), 5);
      group(() => {
        rod(end, [end[0] - Math.sin(a) * sw * 0.2, end[1] + Math.cos(a) * sw * 0.2, end[2] - 6], 2.6, 3, cork, (x, y, z) => (z > 1.6 && z < 2.6 ? corkD : (Math.floor(x * 2 + 9) * 3 + Math.floor(z * 2)) % 11 === 0 ? corkD : cork));
      }, true);
    }
  });
  twinkle(t, 12, 30, 18, 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return australian_cork_hat_iso;
},
function(){
const argentine_terere_guampa_iso = (() => {
  // 角杯に氷とハーブを注ぐ冷たいテレレ　12fps・48コマ（2:1アイソメ立体）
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

const OX = 43, OY = 46, ZOOM = 0.9;
const horn = ramp("#d9a35c"), hornD = ramp("#7a4a2c"), hornL = ramp("#f2d8a4", 0.4), silver = ramp("#c4cce0"), herb = ramp("#5c9a34"), ice = ramp("#c8ecfc", 0.32);
const tail = [[0, 0, -6], [-1.5, 1.5, -12], [-5, 5, -17], [-10, 10, -19], [-16, 16, -17], [-19, 19, -13]];
function still() {
  for (let i = 1; i < tail.length; i++) {
    const r0 = 11 - (i - 1) * 2, r1 = 11 - i * 2;
    group(() => {
      ball(tail[i - 1], r0, i > 3 ? hornD : horn, i > 3 ? null : (x, y, z) => (z < -15 ? hornD : horn));
      rod(tail[i - 1], tail[i], r0, r1, i > 3 ? hornD : horn);
      ball(tail[i], r1, hornD);
    });
  }
  tube(0, 0, -8, 16, 11, 15.5, 2.2, 10, horn, (x, y, z, l, inn) => {
    if (inn) return z < 10.5 ? herb : hornD;
    if (z > 13 || (z > -4 && z < -1)) return silver;
    const g = Math.sin(Math.atan2(y, x) * 6 + z * 0.14);
    if (z < 2 + Math.sin(Math.atan2(y, x) * 3) * 2) return hornD;
    return g > 0.7 ? hornL : horn;
  });
  group(() => ball([-19.5, 19.5, -12], 2.6, silver), true);
}
function move(t) {
  // 茶葉の山
  for (const [x, y, z, r] of [[-5, -5, 11, 5.5], [4, -8, 11, 4.5], [-8, 3, 11, 4.5], [6, 6, 10, 4]]) {
    ell(x, y, z, r, r, r * 0.6, herb, (a, b, c) => ((Math.floor(a * 1.4 + 40) * 3 + Math.floor(b * 1.4 + 40) * 7) % 5 === 0 ? herb[4] : (Math.floor(a + b + 80) % 4 === 0 ? herb[1] : herb)));
  }
  for (const [x, y, z, a, k] of [[1, 3, 14, 0.5, 0], [-6, -2, 16, -0.3, 2], [6, -3, 14, 0.9, 4]]) {
    group(() => rot(mul(Rz(a), Ry(0.35)), [x, y, z], [0, 0, wave(t, 24, k) * 0.7], () => box(x - 3.6, y - 3.6, z - 3.4, x + 3.6, y + 3.6, z + 3.4, ice, (p, q, r) => {
      const e = (Math.abs(p - x) > 2.7) + (Math.abs(q - y) > 2.7) + (Math.abs(r - z) > 2.5);
      return e >= 2 ? WHITE : ice;
    })), true);
  }
  group(() => {
    rod([-1, -1, 8], [13, -13, 37], 1.5, 1.5, silver, (x, y, z) => (z % 9 < 1.2 ? hornL : silver));
    rod([13, -13, 37], [17, -17, 38], 1.7, 1.7, silver);
  }, true);
  const g = [[1, 3, 18], [-6, -2, 20], [6, -3, 18], [-10, 10, 16]];
  g.forEach((p, i) => { const s = scr(p); twinkle(t, i * 12, s[0] - 1, s[1] - 1, 3, hx("#8fdcff"), i === 3 ? hx("#3a6a98") : undefined); });
  // 縁から漂う冷気
  for (const [bx, k] of [[18, 0], [28, 16], [62, 8], [54, 30]]) {
    const p = (t + k) % 48;
    if (p > 38) continue;
    const y = 28 - p * 0.42, x = bx + Math.sin(p * 0.22 + k) * 3;
    star(x, y, p < 8 || p > 30 ? 1 : 2, hx("#cfeeff"), hx("#6a94c0"));
  }
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return argentine_terere_guampa_iso;
},
function(){
const wooden_stacking_cactus_iso = (() => {
  // 枝を挿してバランスを競うサボテン積み木　12fps・48コマ（2:1アイソメ立体）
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

const OX = 40, OY = 56, ZOOM = 0.93;
const wood = ramp("#d89a54"), woodD = ramp("#a86a34"), gr = ramp("#3fa04a"), lime = ramp("#9ac83c"), teal = ramp("#2fa890"),
  orange = ramp("#f08a2c"), pink = ramp("#e4589c"), yel = ramp("#ffd84a"), redC = ramp("#e04a44");
const grain = (m) => (x, y, z) => ((Math.floor(z * 0.9 + Math.sin(x * 0.7 + y * 0.5) * 1.4 + 60)) % 6 === 0 ? m[1] : m);
function still() {
  tube(0, 0, -10, 3, 11, 15, 2.6, 0, wood, (x, y, z, l, inn) => {
    if (inn) return z < 0.5 ? woodD : wood;
    if (z > 0.6 && z < 2.9) return wood;
    if (z > -3 && z < -1.2) return woodD;
    return grain(wood)(x, y, z);
  });
  // 鉢の外に置いた予備のパーツ
  for (const [x, y, m] of [[21, 0, lime], [0, 22, pink]]) {
    group(() => { rod([x, y, -8], [x - 7, y + (y ? 0 : 6), -8], 2.8, 2.8, m); ball([x, y, -8], 2.8, m); rod([x - 2, y + (y ? 0 : 1.7), -8], [x - 2, y + (y ? 0 : 1.7), -2], 2.4, 2.4, m); ball([x - 2, y + (y ? 0 : 1.7), -2], 2.4, m); }, true);
  }
}
function move(t) {
  const sway = wave(t, 48) * 0.13 + wave(t, 16) * 0.025;
  rot(mul(Ry(sway), Rx(sway * 0.5)), [0, 0, 0], null, () => {
    group(() => { cyl(0, 0, 0, 40, 4.6, 4.2, gr, grain(gr)); ball([0, 0, 40], 4.2, gr); }, true);
    const arm = (z, dx, dy, len, up, m, k) => {
      const wob = wave(t, 24, k) * 0.09;
      rot(Ry(wob * (dx || 0.6)), [0, 0, z], null, () => {
        const a = [dx * 3, dy * 3, z], b = [dx * len, dy * len, z], c = [dx * len, dy * len, z + up];
        rod(a, b, 1.5, 1.5, woodD);
        group(() => { rod([dx * 6, dy * 6, z], b, 3.4, 3.4, m, grain(m)); ball(b, 3.4, m); rod(b, c, 3.2, 3.2, m, grain(m)); ball(c, 3.2, m); }, true);
        dot([c[0] + 1, c[1] + 1, c[2] + 2], WHITE, 5);
      });
    };
    arm(9, -1, 0.15, 15, 10, teal, 0);
    arm(14, 0.9, -0.2, 16, 9, orange, 2);
    arm(23, 0.1, 1, 13, 8, lime, 4);
    arm(27, -0.15, -1, 14, 10, redC, 1);
    arm(32, -0.95, 0.1, 12, 7, yel, 3);
    // てっぺんの花
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + t / 48 * TAU / 5;
      group(() => ell(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 45, 3.4, 3.4, 2, pink), true);
    }
    group(() => ball([0, 0, 46.5], 2.6, yel), true);
  });
  twinkle(t, 8, 18, 18, 3);
  twinkle(t, 32, 63, 30, 3);
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return wooden_stacking_cactus_iso;
},
function(){
const ceramic_sleeping_fox_bookend_iso = (() => {
  // 丸まって眠る狐を象る白磁ブックエンド　12fps・48コマ（2:1アイソメ立体）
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

const OX = 41, OY = 47, ZOOM = 0.94;
const china = ramp("#e4e6f4", 0.36), chinaS = ramp("#cfd2ea", 0.36), gold = ramp("#e6b84a"), pinkF = ramp("#f4bcc8", 0.35), shineC = hx("#ffffff"), shine2 = hx("#f6f4ff");
const BR = hx("#4a3050");
function still() {}
function move(t) {
  const sweep = -30 + (t % 48) * 2.4;
  const gloss = (m) => (x, y, z, l, inn, sx, sy) => {
    const d = sx + sy * 0.6 - 40 - sweep;
    if (d > 0 && d < 3) return shineC;
    if (d >= 3 && d < 6) return shine2;
    return m;
  };
  const br = 1 + wave(t, 24) * 0.035;
  // L字の台
  group(() => box(-19, -17, -8, 19, 17, -3, china, (x, y, z, ...r) => (z < -6 && z > -7.2 ? gold : gloss(china)(x, y, z, ...r))), true);
  group(() => {
    box(-19, -17, -3, -13, 17, 22, china, (x, y, z, ...r) => (x > -13.1 && (Math.abs(y) > 13.5 && Math.abs(y) < 15 && z < 19 || z > 18 && z < 19.4 && Math.abs(y) < 15) ? gold : gloss(china)(x, y, z, ...r)));
    rod([-16, -12, 22], [-16, 12, 22], 3, 3, china, gloss(china));
    ball([-16, -12, 22], 3, china, gloss(china)); ball([-16, 12, 22], 3, china, gloss(china));
  });
  // 丸まった胴と腰
  group(() => ell(0, -3, 4, 12.5, 12, 9.5 * br, china, gloss(china)), true);
  group(() => ell(-5, 5, 1.5, 7, 7.5, 6, china, gloss(china)), true);
  // 抱え込むしっぽ
  group(() => {
    const pts = [[-9, -5, 0], [-12, 3, -0.5], [-9, 10, 0], [-2, 13.5, 0.5], [5, 13, 1], [10, 10, 1.5]];
    pts.forEach((p, i) => { const r = [3.4, 4.4, 4.8, 4.6, 3.8, 2.4][i]; ball(p, r, chinaS, gloss(chinaS)); if (i) rod(pts[i - 1], p, [3.4, 4.4, 4.8, 4.6, 3.8, 2.4][i - 1], r, chinaS, gloss(chinaS)); });
    ball([12, 8.5, 2], 1.6, china);
  }, true);
  // 頭（手前右向きに伏せる）
  const hz = 5 + wave(t, 24, -0.8) * 0.5;
  group(() => ell(8, 3, hz, 8, 8, 7, china, gloss(china)), true);
  group(() => { rod([11.5, 6, hz - 1.5], [15.5, 9.5, hz - 3], 3.8, 1.5, china, gloss(china)); ball([15.5, 9.5, hz - 3], 1.5, china); }, true);
  for (const [ex, ey] of [[3.5, 6.5], [10, -1]]) {
    group(() => {
      rod([ex, ey, hz + 4], [ex - 0.5, ey + 0.5, hz + 13], 3.6, 0.3, china, (x, y, z) => (z > 1.5 && z < 6 && x + y > 0.8 && Math.abs(x - y) < 2.4 ? pinkF : china));
    }, true);
  }
  const nose = scr([16.5, 10.5, hz - 2.5]);
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [-1, 0]]) pix(nose[0] + i, nose[1] + j, BR);
  // 閉じた目
  for (const p of [[11.5, 10, hz + 1.5], [15.5, 3.5, hz + 1.5]]) {
    const s = scr(p), x = Math.round(s[0]), y = Math.round(s[1]);
    for (const [i, j] of [[-2, 0], [-1, 1], [0, 1], [1, 0]]) pix(x + i, y + j, BR);
  }
  const k = (t % 24) / 24;
  const zx = Math.round(58 + k * 6), zy = Math.round(24 - k * 12);
  for (const [i, j] of [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]]) pix(zx + i, zy + j, hx("#6a66b0"));
  if (k > 0.5) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pix(zx - 6 + i, zy + 8 + j, hx("#8a86c8"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ceramic_sleeping_fox_bookend_iso;
},
function(){
const raw_millefiori_glass_cane_iso = (() => {
  // 断面に花模様が詰まる硝子細工の棒　12fps・48コマ（2:1アイソメ立体）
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

const OX = 37, OY = 44, ZOOM = 0.84;
const blue = ramp("#2a62d8"), blueL = ramp("#62b4f0"), white = ramp("#fbf6ee", 0.25), redC = ramp("#dc3038"), yel = ramp("#ffc92c");
const R = 17;
function flower(x, y, roll) {
  const r = Math.hypot(x, y), a = Math.atan2(y, x) + roll;
  if (r > R - 1.6) return blue;
  if (r > R - 3) return white;
  const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
  const spots = [[0, 0, 4.4, yel, redC]];
  for (let i = 0; i < 6; i++) spots.push([Math.cos(i / 6 * TAU) * 9, Math.sin(i / 6 * TAU) * 9, 3.6, i % 2 ? redC : white, i % 2 ? yel : redC]);
  for (const [px, py, pr, petal, core] of spots) {
    const d = Math.hypot(cx - px, cy - py);
    if (d < pr * (0.82 + 0.26 * Math.cos(Math.atan2(cy - py, cx - px) * 5))) return d < pr * 0.36 ? core : petal;
    if (d < pr + 0.9) return white;
  }
  return Math.floor(a * 7 + 20) % 2 && r > 12.4 ? blueL : blue;
}
function still() {}
function move(t) {
  const roll = wave(t, 48) * 1.05;
  const shift = Math.sin(wave(t, 48)) * 1.6;
  // 寝かせた棒（断面が手前）
  group(() => rod([shift, -26, R - 8], [shift, 11, R - 8], R, R, blue, (x, y, z, l) => {
    if (z > 36.5) {
      const m = flower(x, y, roll);
      if ((x - y + 80 - t * 2) % 48 < 3) return m[4];
      return m[3] === m[2] ? m : m[2];
    }
    const a = Math.atan2(y, x) + roll;
    const s = (a * 5 / TAU * 2 + 40) % 2;
    if (z > 34.5) return blueL;
    return s < 0.34 ? blueL : s < 0.5 ? white : blue;
  }), true);
  // 切り出した薄い一片
  group(() => rod([19, 16, -3], [19, 21, -3], 7.5, 7.5, blue, (x, y, z) => (z > 4.5 ? flower(x * 2.2, y * 2.2, -roll) : blueL)), true);
  const s = scr([shift + 6, 11, R + 1]);
  twinkle(t, 6, s[0], s[1], 4, hx("#bfe8ff"));
  twinkle(t, 28, s[0] - 18, s[1] + 4, 3, hx("#ffd84a"));
  twinkle(t, 40, 62, 22, 3, hx("#7ac8ff"), hx("#28508a"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return raw_millefiori_glass_cane_iso;
},
function(){
const vintage_mutoscope_peep_iso = (() => {
  // ハンドルを回して覗く回転写真箱　12fps・48コマ（2:1アイソメ立体）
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

const OX = 35, OY = 54, ZOOM = 0.86;
const iron = ramp("#c8323a"), ironD = ramp("#8a2236"), brass = ramp("#e6b446"), wood = ramp("#6a3a2a"), card = ramp("#f4e8c8", 0.25), ink = hx("#4a3040"), glassC = ramp("#4a6a90");
const CZ = 27;
function still() {
  for (const [x, y] of [[-12, -9], [12, -9], [-12, 9], [12, 9]]) {
    group(() => { rod([x * 0.35, y * 0.35, 6], [x, y, -10], 2.4, 2.2, iron); ball([x, y, -10], 2.9, ironD); }, true);
  }
  group(() => { cyl(0, 0, 0, 10, 4.5, 4, iron); ell(0, 0, 5, 6, 6, 2.4, brass); cyl(0, 0, 9, 12, 7, 7, ironD); }, true);
  // 丸い胴（手前に窓）
  group(() => rod([0, -7, CZ], [0, 8, CZ], 17, 17, iron, (x, y, z, l) => {
    const r = Math.hypot(x, y);
    if (z > 14.5 && r > 14.3 && r < 16) return brass;
    return iron;
  }), true);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; dot([Math.cos(a) * 13, 8.5, CZ + Math.sin(a) * 13], brass[4], 3); }
  group(() => box(-10, 8, CZ - 9, 10, 9.5, CZ + 9, brass), true);
  // 上の覗き窓
  group(() => cyl(0, 2, CZ + 15, CZ + 20, 5.5, 5, brass), true);
  group(() => tube(0, 2, CZ + 20, CZ + 26, 5.5, 7.5, 2, CZ + 23, brass, (x, y, z, l, inn) => (inn ? (z < CZ + 23.5 ? glassC : wood) : z > CZ + 24 ? brass : wood)), true);
}
function move(t) {
  // ぱらぱらめくれる絵札
  group(() => box(-8, 9, CZ - 7, 8, 10, CZ + 7, card, (x, y, z) => {
    if (y < 9.9) return card;
    const k = Math.floor(t / 3) % 4, dz = z - CZ;
    const wing = [4, 2, -1, 1][k];
    const lift = [0, 0.8, 0, -0.8][k];
    const d = dz - lift, ax = Math.abs(x);
    if (Math.hypot(x * 0.8, d) < 1.8 || (x > 1 && x < 4 && Math.abs(d - 1.2) < 1)) return ink;
    if (ax < 6.5 && Math.abs(d - wing * ax / 6.5) < 1.1) return ink;
    if (dz < -5) return Math.floor(x + 20 + t / 3) % 4 ? card[1] : ink;
    if (t % 3 === 0 && dz > 3) return WHITE;
    return card;
  }), true);
  dot([-7, 10.2, CZ + 5], WHITE, 3);
  // 右側の真鍮クランク
  const a = t / 24 * TAU;
  const hub = [19.5, 0, CZ - 2], end = [19.5, Math.cos(a) * 9, CZ - 2 + Math.sin(a) * 9];
  group(() => { rod([16, 0, CZ - 2], [20, 0, CZ - 2], 3.4, 3.4, brass); ball(hub, 3.2, brass); }, true);
  group(() => rod(hub, end, 1.5, 1.5, brass), true);
  group(() => { rod(end, [27, end[1], end[2]], 2.4, 2.8, wood); ball([27, end[1], end[2]], 2.8, wood); }, true);
  twinkle(t, 4, 20, 20, 3);
  twinkle(t, 26, 58, 16, 3, hx("#ffd84a"), hx("#8a5a10"));
}

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return vintage_mutoscope_peep_iso;
}
]);
