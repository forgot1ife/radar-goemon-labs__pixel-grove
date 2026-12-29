window.pixelBatch("7931-iso",[
function(){
const mon_windmill_scarab_iso = (() => {
  // 背中に小さな四枚風車を回す青銅の風見甲虫　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 52;
  const shell = ramp("#2fae8e", 0.55), bronze = ramp("#b07a32", 0.55), leg = ramp("#5a3a2a"), vane = ramp("#f6f3ea", 0.32),
    hub = ramp("#e8483c"), eye = hex("#1d1024");
  function still() {}
  function legs(t, side) {
    for (let k = 0; k < 3; k++) {
      const x = -13 + k * 12, ph = t / 24 * TAU * 2 + k * Math.PI + (side > 0 ? Math.PI : 0);
      const fx = x + Math.cos(ph) * 3, lift = Math.max(0, Math.sin(ph)) * 3;
      edged(() => { tube([[x, side * 10, 9], [x + 1, side * 17, 9 + lift * 0.5], [fx + 2, side * 19, 1.5 + lift]], 1.9, 1.5, leg); });
    }
  }
  function moving(t) {
    const bob = Math.sin(t / 24 * TAU * 4) * 0.8;
    legs(t, -1);
    turn(I3, [0, 0, 0], () => {
      edged(() => { ell(-2, 0, 10, 18, 13, 5, bronze); });
      edged(() => {
        ell(-3, 0, 13, 18, 14, 11, shell, (x, y, z, n) => {
          if (z < 12) return bronze;
          if (Math.abs(y) < 0.8) return shell[0];
          if (((x + 40) % 9) < 1 && Math.abs(y) > 4) return shell[1];
          if (n[2] > 0.7 && y > 3 && y < 7 && x > -10 && x < 3) return shell[4];
          return (x * 5 + y * 3 + z * 7 | 0) % 29 === 0 ? bronze : shell;
        });
      });
      edged(() => { ell(16, 0, 13, 7, 8, 7, bronze); });
      edged(() => {
        for (const s of [-1, 1]) {
          tube([[19, s * 3, 18], [22, s * 6, 25], [25, s * 8, 26]], 0.9, 0.9, leg);
          ball([25, s * 8, 26], 2, bronze);
        }
      });
    }, [0, 0, bob]);
    legs(t, 1);
    edged(() => { tube([[-4, 0, 22 + bob], [-4, 0, 39 + bob]], 1.5, 1.5, bronze); });
    const a = t / 48 * TAU * 2;
    edged(() => {
      for (let k = 0; k < 4; k++) {
        const g = a + k * TAU / 4, c = Math.cos(g), s = Math.sin(g);
        const P = (r, w) => [-4 + c * r - s * w, 39 + bob + s * r + c * w];
        prism("y", 2.6, 3.8, [P(3, 0), P(14, 0), P(14, 7), P(5, 7)], vane, (x, y, z) => {
          const r = Math.hypot(x + 4, z - 39 - bob);
          return Math.floor(r) % 4 === 0 ? bronze[3] : vane;
        });
        tube([[-4, 3.2, 39 + bob], [-4 + c * 15, 3.2, 39 + bob + s * 15]], 0.7, 0.7, leg);
      }
    });
    edged(() => { ball([-4, 5, 39 + bob], 2.8, hub); });
  }
  function effects(t) {
    const bob = Math.sin(t / 24 * TAU * 4) * 0.8;
    for (const s of [1, -1]) {
      const p = proj([22, s * 4.5, 15.5 + bob]);
      put(p[0], p[1], eye); put(p[0], p[1] + 1, eye); put(p[0] - 1, p[1], eye); put(p[0] - 1, p[1] + 1, eye);
      put(p[0] - 1, p[1], WHITE);
    }
    flash(t, 10, proj([-6, 9, 22])[0], proj([-6, 9, 22])[1], shell[4]);
    flash(t, 34, proj([10, 4, 20])[0], proj([10, 4, 20])[1], shell[4]);
  }
  FZ = 0.872; FX = 41; FY = 32;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_windmill_scarab_iso;
},
function(){
const toy_tin_fire_truck_iso = (() => {
  // はしごが伸びる赤いレトロブリキ消防車　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 39; OY = 51;
  const red = ramp("#e4302c"), white = ramp("#eef0f6", 0.35), silver = ramp("#c4cde0"), tire = ramp("#4a4058"),
    gold = ramp("#f5b92e"), glass = ramp("#7fd0f5", 0.4), trim = hex("#ffd34a"), steel = ramp("#8f9ac0");
  function wheel(x, y, t) {
    const a = t / 24 * TAU;
    edged(() => {
      cyl("y", x, 8, y - 3, y + 3, 8, 8, tire, (px, py, z, n) => {
        const dx = px - x, dz = z - 8, r = Math.hypot(dx, dz);
        if (Math.abs(n[1]) < 0.5) return white;
        if (r > 6) return tire;
        if (r > 2.4) return Math.cos((Math.atan2(dz, dx) + a) * 5) > 0.6 ? silver : white;
        return red;
      });
    });
  }
  function still() {}
  function moving(t) {
    const hop = Math.round(Math.sin(t / 48 * TAU * 4) * 0.6);
    for (const x of [-16, 15]) wheel(x, -12, t);
    turn(I3, [0, 0, 0], () => {
      edged(() => { box(-23, -11, 8, 24, 11, 12, silver); });
      edged(() => {
        box(-23, -11, 12, 7, 11, 23, red, (x, y, z, n) => {
          if (n[1] > 0.5 && z > 13.5 && z < 15) return trim;
          if (n[1] > 0.5 && z > 16.5 && z < 21.5 && x > -20 && x < 4 && Math.floor(x + 40) % 8 < 6) return Math.floor(x + 40) % 8 === 5 && z > 18 && z < 20 ? silver : red[1];
          return red;
        });
      });
      edged(() => {
        box(7, -11, 12, 23, 11, 31, red, (x, y, z, n) => {
          if (n[1] > 0.5 && x > 9.5 && x < 20 && z > 20 && z < 28) return x + z > 39 && x + z < 42 ? glass[4] : glass;
          if (n[0] > 0.5 && Math.abs(y) < 9 && z > 20 && z < 28) return Math.abs(y) < 0.8 ? red : (y - z > -22 && y - z < -19 ? glass[4] : glass);
          if (z > 13.5 && z < 15) return trim;
          return red;
        });
      });
      edged(() => { box(6, -12, 31, 24, 12, 33, white); });
      edged(() => { box(23, -10, 9, 26, 10, 13, silver); });
      for (const y of [-7, 7]) edged(() => { ball([24, y, 17], 2.5, gold); });
      edged(() => { box(-19, -6, 23, -11, 6, 26, silver); });
    }, [0, 0, hop]);
    for (const x of [-16, 15]) wheel(x, 12, t);
    const ext = (1 - Math.cos(t / 48 * TAU)) / 2;
    const tilt = 0.27 + ext * 0.3, len = 22 + ext * 13;
    const base = [-16, 0, 30 + hop], tip = (s, y) => [base[0] + Math.cos(tilt) * s, y, base[2] + Math.sin(tilt) * s];
    edged(() => {
      for (const y of [-5, 5]) tube([tip(0, y), tip(len, y)], 1.2, 1.2, steel);
      for (let s = 3; s <= len; s += 6) tube([tip(s, -5), tip(s, 5)], 0.7, 0.7, steel);
      tube([tip(len, -5), tip(len, 5)], 1.4, 1.4, red);
    });
    const sw = Math.sin(t / 48 * TAU * 4) * 1.6;
    edged(() => { tube([[15, 0, 33 + hop], [15, 0, 37 + hop]], 1, 1, silver); });
    edged(() => {
      cyl("z", 15 + sw, -sw, 35 + hop, 40 + hop, 4.2, 1.8, gold);
      ball([15 + sw, -sw, 40 + hop], 1.8, gold);
    });
  }
  function effects(t) {
    flash(t, 4, proj([24, 7, 17])[0], proj([24, 7, 17])[1], trim);
    flash(t, 28, proj([10, 11, 27])[0], proj([10, 11, 27])[1], glass[4]);
  }
  FZ = 0.85; FX = 39; FY = 35;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_tin_fire_truck_iso;
},
function(){
const korfball_wicker_basket_iso = (() => {
  // 高柱の先に付いた黄色いコーフボール籠　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 42; OY = 68;
  const pole = ramp("#eef1f8", 0.4), basket = ramp("#f7c51e", 0.5), rim = ramp("#ffdf55", 0.5), ball1 = ramp("#f07a1c", 0.55),
    stand = ramp("#6c6488"), band = ramp("#e23c3c");
  const BX = 4, BY = -4;
  function still() {
    edged(() => { cyl("z", -11, 11, 0, 4, 9, 8, stand); });
    edged(() => { cyl("z", -11, 11, 4, 37, 2.6, 2.6, pole, (x, y, z) => Math.floor(z / 7) % 2 ? band : pole); });
    edged(() => {
      tube([[-11, 11, 36], [BX - 8, BY + 8, 31]], 1.8, 1.8, pole);
      tube([[-11, 11, 26], [BX - 8, BY + 8, 30]], 1.3, 1.3, pole);
    });
    edged(() => {
      cup(BX, BY, 26, 43, 12, 14, 2, null, basket, (x, y, z, n, inner) => {
        const g = Math.atan2(y - BY, x - BX);
        if (z > 40.2) return rim;
        if (z < 28) return rim;
        const weave = (Math.floor(g * 7 + 40) + Math.floor(z / 3)) % 2;
        if (inner) return weave ? basket[0] : basket[1];
        return weave ? basket : (Math.floor(z) % 3 === 0 ? basket[0] : rim);
      });
    });
  }
  function ballZ(t) {
    if (t < 10) return 55 - Math.sin(t / 10 * Math.PI);
    if (t < 34) { const u = (t - 10) / 24; return 55 - 45 * u * u; }
    if (t < 40) return 10 + Math.sin((t - 34) / 6 * Math.PI) * 6;
    const u = (t - 40) / 8;
    return 10 + 45 * u * u * (3 - 2 * u);
  }
  function moving(t) {
    let x = BX, y = BY, z = ballZ(t);
    if (t >= 34) {
      const u = (t - 34) / 14, k = Math.sin(u * Math.PI);
      x += k * 17; y += k * 3;
    }
    edged(() => {
      ball([x, y, z], 7.4, ball1, (px, py, pz) => {
        const spin = t / 48 * TAU * 2, a = (px - x) * Math.cos(spin) + (pz - z) * Math.sin(spin), b = (pz - z) * Math.cos(spin) - (px - x) * Math.sin(spin);
        return Math.abs(a) < 0.7 || Math.abs(b) < 0.7 ? ball1[0] : ball1;
      });
    });
  }
  function effects(t) {
    if (t > 22 && t < 32) {
      const p = proj([BX, BY, 26]);
      for (let k = -1; k <= 1; k++) for (let i = 0; i < 4; i++) put(p[0] + k * 14 + k * i * 0.7, p[1] + 3 + i, rim[2]);
    }
    flash(t, 0, proj([BX - 4, BY + 12, 42])[0], proj([BX - 4, BY + 12, 42])[1], rim[3]);
  }
  FZ = 0.919; FX = 41; FY = 40;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return korfball_wicker_basket_iso;
},
function(){
const fishing_chest_waders_iso = (() => {
  // 胸まで覆う肩紐付きの防水渓流胴長靴　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 64;
  const cloth = ramp("#2f7a4e", 0.55), dark = ramp("#22553c", 0.55), boot = ramp("#8a5528", 0.55), sole = ramp("#3e2c2a"),
    strap = ramp("#4a3b66"), metal = ramp("#f0c64c"), water = ramp("#63c5f0", 0.35), stitch = hex("#8fcf94");
  function still() {
    for (const [x, y] of [[-10, -1], [10, 1]]) {
      edged(() => { box(x - 7, y - 7, 0, x + 7, y + 7, 3, sole); ell(x, y + 7, 1.5, 7, 5, 1.6, sole); });
      edged(() => { cyl("z", x, y, 3, 14, 6.6, 6.2, boot); ell(x, y + 5, 5, 6.4, 7, 4, boot); });
      edged(() => { cyl("z", x, y, 14, 32, 6.4, 8, cloth, (px, py, z) => (z < 16 ? dark : Math.abs(z - 23 - (px - x) * 0.3) < 0.7 ? dark : cloth)); });
    }
    edged(() => { box(-17, -8, 30, 17, 8, 36, cloth, (x, y, z) => z > 33.5 ? strap : cloth); });
    edged(() => {
      prism("y", -7, 7, [[-16, 36], [16, 36], [13, 52], [-13, 52]], cloth, (x, y, z, n) => {
        if (z > 49.6) return dark;
        if (n[1] > 0.5) {
          if (x > -8 && x < 8 && z > 39 && z < 47) {
            if (z > 45 || Math.abs(x) > 7 || z < 40) return dark;
            return Math.abs(z - 44) < 0.6 && Math.abs(x) < 6 ? stitch : dark[3];
          }
          if (Math.abs(Math.abs(x) - 11) < 0.55 && Math.floor(z) % 2) return stitch;
        }
        return cloth;
      });
    });
    edged(() => {
      for (const s of [-1, 1]) {
        tube([[s * 9, 7.5, 50], [s * 10, 3, 59], [s * 8, -4, 62], [s * 4, -8, 53]], 1.8, 1.8, strap);
      }
    });
    for (const s of [-1, 1]) edged(() => { box(s * 9 - 2.5, 7, 47, s * 9 + 2.5, 9.5, 52, metal, (x, y, z, n) => n[1] > 0.5 && Math.abs(x - s * 9) < 1 && Math.abs(z - 49.5) < 1.2 ? metal[0] : metal); });
  }
  function moving(t) {}
  function effects(t) {
    const spots = [[-17, 9], [-9, 13], [3, 13], [15, 11], [19, -2], [-20, 1]];
    for (let k = 0; k < spots.length; k++) {
      const u = ((t + k * 7) % 24) / 24;
      const p = proj([spots[k][0] + (spots[k][0] < 0 ? -u * 4 : u * 4), spots[k][1] + u * 2, 1 + Math.sin(u * Math.PI) * 9]);
      puff(p[0], p[1], u < 0.6 ? 1.6 : 0.8, k % 2 ? water[4] : water[3], water[0]);
    }
    for (let k = 0; k < 2; k++) {
      const r = 3 + ((t + k * 12) % 24) * 0.25, p = proj([k ? 10 : -10, k ? 12 : 10, 0]);
      for (let i = 0; i <= 20; i++) {
        const a = i / 20 * Math.PI;
        put(p[0] + Math.cos(a) * r * 1.4, p[1] + Math.sin(a) * r * 0.7, water[2]);
      }
    }
    flash(t, 14, proj([9, 9, 51])[0], proj([9, 9, 51])[1], metal[3]);
  }
  FZ = 0.756; FX = 37; FY = 38;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fishing_chest_waders_iso;
},
function(){
const black_currant_cassis_iso = (() => {
  // 深い紫が煌めくカシスオレンジの二層杯　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 41; OY = 59;
  const glass = ramp("#cfe6ff", 0.3), purple = ramp("#7a1f78", 0.55), orange = ramp("#ff9a1c", 0.4), peel = ramp("#ffb31f", 0.4),
    pulp = ramp("#ffd55a", 0.3), berry = ramp("#4a2a72", 0.55), leaf = ramp("#4fae4a"), straw = ramp("#f04a6a"),
    cubeC = ramp("#ffe3b0", 0.3), coaster = ramp("#9a7ab8");
  function edgeZ(x, y, t) {
    const a = Math.atan2(y, x), w = t / 48 * TAU;
    return 23 + Math.sin(a * 3 + w * 2) * 1.8 + Math.sin(a * 5 - w) * 0.9;
  }
  function still() {
    edged(() => { cyl("z", 0, 0, -3, 0, 19, 19, coaster, (x, y, z, n) => (n[2] > 0.5 && Math.abs(Math.hypot(x, y) - 16) < 0.8) ? coaster[4] : coaster); });
  }
  function moving(t) {
    edged(() => { cyl("z", 0, 0, 0, 6, 12, 12.5, glass); });
    edged(() => {
      cup(0, 0, 6, 44, 12.5, 15.5, 1.6, 35, glass, (x, y, z, n, inner) => {
        const g = Math.atan2(y, x);
        if (z > 42.4) return glass[4];
        if (inner) {
          if (n[2] > 0.9) return Math.hypot(x + 4, y - 2) < 6 ? orange[3] : orange[2];
          return g < -2 || g > 2.8 ? glass[2] : glass[3];
        }
        const shine = g > 1.75 && g < 1.98, thin = g > 1.45 && g < 1.56;
        if (z >= 35) return shine || thin ? WHITE : z < 36 ? pulp[3] : glass[3];
        const b = edgeZ(x, y, t);
        const r = z < b - 3 ? purple : z < b ? [purple[0], purple[2], straw[1], straw[2], straw[3]] : z < b + 3 ? [orange[0], straw[2], orange[1], orange[2], orange[3]] : orange;
        if (shine) return r[4];
        if (thin) return r[3];
        return r;
      });
    });
    const w = t / 48 * TAU;
    for (const [x, y, a, p] of [[-6, -3, 0.5, 0], [6, -6, -0.4, 2], [1, 6, 0.9, 4]]) {
      const z = 35 + Math.sin(w * 2 + p) * 0.8;
      turn(rotZ(a + Math.sin(w + p) * 0.15), [x, y, z], () => { edged(() => { box(x - 4, y - 4, z - 2, x + 4, y + 4, z + 3, cubeC); }); });
    }
    edged(() => { tube([[5, -4, 34], [4, -11, 54]], 1.7, 1.7, straw, (x, y, z) => Math.floor(z / 3) % 2 ? straw : WHITE); });
    edged(() => {
      cyl("y", -12, 44, 8, 12, 9, 9, peel, (x, y, z, n) => {
        const dx = x + 12, dz = z - 44, r = Math.hypot(dx, dz);
        if (n[1] < 0.5 || r > 7.4) return peel;
        if (r > 6.2) return WHITE;
        let g = Math.atan2(dz, dx) % (TAU / 8);
        if (g < 0) g += TAU / 8;
        return r < 1.4 || Math.min(g, TAU / 8 - g) * r < 0.7 ? pulp[4] : orange[3];
      });
    });
    edged(() => { ell(17, 4, 2, 5, 8, 1.4, leaf); });
    for (const p of [[12, 9, 4], [18, 11, 4], [16, 7, 9]]) edged(() => { ball(p, 4.4, berry); });
  }
  function effects(t) {
    for (const p of [[12, 9, 4], [18, 11, 4], [16, 7, 9]]) {
      const q = proj([p[0] - 1, p[1] + 2, p[2] + 3]);
      put(q[0], q[1], glass[4]);
    }
    flash(t, 6, proj([-6, -1, 38])[0], proj([-6, -1, 38])[1], glass[2]);
    flash(t, 30, proj([1, 8, 38])[0], proj([1, 8, 38])[1], glass[2]);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      const p = proj([-9 + k * 4, 13 + k, 10 + u * 16]);
      put(p[0], p[1], purple[4]);
    }
  }
  FZ = 0.872; FX = 38; FY = 38;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return black_currant_cassis_iso;
},
function(){
const ceramic_house_incense_iso = (() => {
  // 煙突から香りの煙が昇る小さな陶器家香炉　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 55;
  const wall = ramp("#f4ead8", 0.35), roof = ramp("#e0403a"), chim = ramp("#c9473a"), wood = ramp("#8a5230"),
    dish = ramp("#4fb3bf", 0.45), lit = hex("#ffd45a"), litHi = hex("#fff3b0"), stone = ramp("#b9aab2");
  function win(u, v, cu, cv, r, on) {
    const du = u - cu, dv = v - cv;
    if (Math.abs(du) > r + 1 || Math.abs(dv) > r + 1) return null;
    if (Math.abs(du) > r || Math.abs(dv) > r) return wood[2];
    if (Math.abs(du) < 0.6 || Math.abs(dv) < 0.6) return wood[1];
    return du < 0 && dv > 0 ? litHi : lit;
  }
  function still() {
    edged(() => { cyl("z", 0, 0, -1, 3, 24, 26, dish, (x, y, z, n) => (n[2] > 0.5 && Math.hypot(x, y) > 23.8) ? dish[4] : (n[2] > 0.5 && Math.hypot(x, y) > 22.3 ? dish[1] : dish)); });
  }
  function moving(t) {
    const on = 1;
    edged(() => {
      box(-15, -12, 3, 15, 12, 24, wall, (x, y, z, n) => {
        if (n[1] > 0.5) {
          if (x > -3.5 && x < 4.5 && z < 17 - Math.pow((x - 0.5) / 2.6, 2)) {
            if (Math.abs(x - 3) < 0.8 && Math.abs(z - 10) < 0.8) return lit;
            return Math.floor(x + 40) % 3 === 0 ? wood[1] : wood;
          }
          const w = win(x, z, -9.5, 14, 3) || win(x, z, 10, 14, 2.6);
          if (w !== null) return w;
        }
        if (n[0] > 0.5) {
          const w = win(y, z, 0, 14, 3.2);
          if (w !== null) return w;
        }
        return z < 5 ? stone : wall;
      });
    });
    edged(() => { box(5, -8, 24, 11, -2, 43, chim, (x, y, z) => z > 40 ? wall : (Math.floor(z) % 4 === 0 ? chim[1] : chim)); });
    edged(() => {
      prism("x", -18, 18, [[-16, 22], [16, 22], [0, 40]], roof, (x, y, z, n) => {
        if (n[0] > 0.5) {
          if (Math.abs(y) > (37 - z) * 0.9 || z < 24.5) return roof[1];
          if (Math.hypot(y, z - 29) < 3.6) return Math.hypot(y, z - 29) < 2.4 ? (Math.abs(y) < 0.6 ? wood[1] : lit) : wood[2];
          return wall;
        }
        const row = Math.floor(z / 3.2);
        if (z - row * 3.2 < 1) return roof[1];
        return Math.floor(x + row * 2.5 + 60) % 5 === 0 ? roof[1] : (n[2] > 0.5 ? roof : roof);
      });
    });
    edged(() => { tube([[-18, 0, 40], [18, 0, 40]], 1.3, 1.3, chim); });
    edged(() => {
      ell(-14, 16, 5, 5, 4, 3.5, ramp("#5fae4c"));
      ell(19, 8, 5, 4, 4, 3.5, ramp("#5fae4c"));
    });
    for (const p of [[-15, 19, 8], [-11, 18, 7], [20, 11, 8]]) edged(() => { ball(p, 1.5, ramp("#ff8fb8")); });
  }
  function effects(t) {
    const s = proj([8, -5, 45]);
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 8) % 48) / 48;
      const x = s[0] + Math.sin(u * TAU * 1.4) * 6 * u - u * 7, y = s[1] - u * 17;
      puff(x, y, 1 + Math.sin(u * Math.PI) * 2.4, hex("#f7f5ff"), hex("#8f86ad"));
    }
    flash(t, 12, proj([-11, 12, 16])[0], proj([-11, 12, 16])[1], lit);
  }
  FZ = 0.829; FX = 40; FY = 32;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_house_incense_iso;
},
function(){
const flint_nodule_split_iso = (() => {
  // 割れた断面が鋭く光る灰色の火打石原石　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 50;
  const crust = ramp("#e8dfcb", 0.45), flint = ramp("#5d6078", 0.55), sheen = hex("#e8f1ff"), chip = ramp("#4b4e66", 0.55), sand = ramp("#c7a878", 0.45);
  // 切り口と荒い面を持つ石。面の集まりを凸多面体にする
  function rock(c, r, cuts, mat, pat) {
    const planes = [];
    for (let k = 0; k < 42; k++) {
      const u = 1 - 2 * (k + 0.5) / 42, q = Math.sqrt(1 - u * u), g = k * 2.39996;
      const n = [Math.cos(g) * q, Math.sin(g) * q, u];
      const len = 1 / Math.hypot(n[0] / r[0], n[1] / r[1], n[2] / r[2]) * (1 + Math.sin(k * 7.3) * 0.06);
      planes.push([n[0], n[1], n[2], n[0] * c[0] + n[1] * c[1] + n[2] * c[2] + len]);
    }
    for (const p of cuts) planes.push(p);
    solid(planes, c, Math.max(r[0], r[1], r[2]) * 1.2, mat, pat);
  }
  const speck = (x, y, z) => { const h = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 437.5, f = h - Math.floor(h); return f < 0.07 ? crust[1] : f > 0.94 ? crust[4] : crust; };
  function still() {}
  function moving(t) {
    edged(() => { rock([-15, 8, 17], [12, 13, 18], [[0, 0, -1, -2]], crust, speck); });
    const c = [9, -9, 19], cut = [0.45, 0.893, 0, 0.45 * c[0] + 0.893 * c[1] + 3];
    edged(() => {
      rock(c, [17, 15, 20], [cut, [0, 0, -1, -2]], crust, (x, y, z, n) => {
        const d = cut[0] * x + cut[1] * y - cut[3];
        if (d < -0.15 || n !== cut) return speck(x, y, z);
        const u = (x - c[0]) * 0.893 - (y - c[1]) * 0.45, v = z - c[2];
        const edge = Math.hypot(u / 16.2, v / 18);
        if (edge > 0.9) return crust[4];
        if (edge > 0.82) return crust[1];
        const ring = Math.hypot(u + 12, v - 11) % 6;
        const g = ((u + v + 60 - t * 1.5) % 72 + 72) % 72;
        if (g < 3) return sheen;
        if (g < 6) return flint[4];
        if (ring < 1.1) return flint[3];
        if (ring < 2.3) return flint[1];
        return v > 5 ? flint[3] : v < -7 ? flint[1] : flint[2];
      });
    });
    edged(() => { rock([3, 17, 4], [6, 5, 4.5], [[0.3, 0.5, 0.81, 0.3 * 3 + 0.5 * 17 + 0.81 * 4 + 2]], chip); });
    edged(() => { rock([15, 11, 3], [4, 4, 3], [], chip); });
    edged(() => { rock([-6, 19, 2.5], [3.5, 3, 2.5], [], crust, speck); });
  }
  function effects(t) {
    const a = proj([2, -2, 34]), b = proj([17, -10, 24]), d = proj([4, 18, 8]);
    flash(t, 4, a[0], a[1], sheen);
    flash(t, 20, b[0], b[1], sheen);
    flash(t, 34, d[0], d[1], sheen);
  }
  FZ = 0.791; FX = 40; FY = 36;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return flint_nodule_split_iso;
},
function(){
const sistrum_egypt_rattle_iso = (() => {
  // U字の金属枠に円盤が鳴る古代の楽器シストラム　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 69;
  const gold = ramp("#f0b62c", 0.55), disc = ramp("#ffd659", 0.45), steel = ramp("#c9cfe0"), lapis = ramp("#2e56c0"), red = ramp("#d8453c"), skin = ramp("#d98d52");
  function still() {}
  function moving(t) {
    const a = Math.sin(t / 24 * TAU) * 0.2;
    turn(rotZ(-0.55), [0, 0, 8], () => turn(rotY(a), [0, 0, 8], () => {
      edged(() => { cyl("z", 0, 0, 0, 4, 4.5, 3.4, gold); });
      edged(() => { cyl("z", 0, 0, 4, 20, 2.8, 2.8, gold, (x, y, z) => Math.floor(z / 4) % 2 ? lapis : gold); });
      edged(() => { ell(0, 0, 24, 6.5, 5, 6, skin, (x, y, z) => {
        if (y > 2.5 && Math.abs(z - 25) < 1 && Math.abs(Math.abs(x) - 2.6) < 1.2) return OUT;
        if (y > 2.5 && Math.abs(x) < 2 && Math.abs(z - 21) < 0.6) return red[1];
        return z > 27 ? lapis : skin;
      }); });
      edged(() => { for (const s of [-1, 1]) tube([[s * 6, 0, 28], [s * 8, 0, 23], [s * 7, 0, 18]], 2.2, 2, lapis, (x, y, z) => Math.floor(z / 2) % 2 ? lapis : gold); });
      edged(() => { box(-9, -3, 29, 9, 3, 32, gold, (x, y, z) => Math.floor(x + 30) % 4 === 0 ? red : gold); });
      edged(() => {
        const u = [[-10, 0, 31]];
        for (let k = 0; k <= 16; k++) {
          const g = Math.PI - k / 16 * Math.PI;
          u.push([Math.cos(g) * 14, 0, 50 + Math.sin(g) * 11]);
        }
        u.push([10, 0, 31]);
        tube(u, 2, 2, gold);
      });
      edged(() => { ball([0, 0, 64], 3, red); });
      for (let k = 0; k < 3; k++) {
        const z = 37 + k * 9, shift = Math.sin(t / 24 * TAU + 1.6 + k * 0.5) * 2.4;
        edged(() => { tube([[-16, 0, z], [16, 0, z]], 0.9, 0.9, disc); ball([-16, 0, z], 1.6, disc); ball([16, 0, z], 1.6, disc); });
        for (const x of [-6.5, 4.5]) {
          edged(() => { cyl("x", 0, z, x + shift, x + shift + 1.6, 3.8, 3.8, steel); });
        }
      }
    }));
  }
  function effects(t) {
    const k = Math.sin(t / 24 * TAU);
    if (Math.abs(k) > 0.75) {
      const s = k > 0 ? 1 : -1, p = proj([s * 19, 0, 46]);
      for (let j = -1; j <= 1; j++) for (let i = 0; i < 4; i++) put(p[0] + s * (2 + i), p[1] + j * 8 + j * i * 0.5, i > 1 ? gold[2] : disc[3]);
    }
    flash(t, 6, 27, 14, disc[3]); flash(t, 18, 55, 24, disc[3]); flash(t, 30, 57, 8, disc[3]); flash(t, 42, 24, 30, disc[3]);
  }
  FZ = 0.919; FX = 40; FY = 36;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sistrum_egypt_rattle_iso;
},
function(){
const park_dog_waste_station_iso = (() => {
  // 緑の小箱から袋が出る公園の愛犬マナー柱　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 61;
  const green = ramp("#2c7a52", 0.55), deep = ramp("#1f5a40", 0.55), bag = ramp("#3b8ee8", 0.4), grass = ramp("#63ae45"), soil = ramp("#b39064"),
    paw = hex("#fdf8ea"), steel = ramp("#c4cbdc"), pink = ramp("#ff86ac");
  function still() {
    edged(() => { box(-17, -14, -3, 17, 14, 0, soil, (x, y, z, n) => {
      if (n[2] > 0.5) return (x * 7 + y * 13 | 0) % 11 === 0 ? grass[3] : grass;
      return z > -1.2 ? grass : soil;
    }); });
    edged(() => { box(-4, -4, 0, 4, 4, 28, green); });
    edged(() => { box(-10, -7, 27, 10, 7, 47, green, (x, y, z, n) => {
      if (n[1] > 0.5) {
        if (z < 31.5 && z > 28.8 && Math.abs(x) < 5) return OUT;
        const dx = x, dz = z - 39;
        if (Math.hypot(dx / 5.2, (dz + 2.2) / 3.8) < 1) return paw;
        for (const [ax, az] of [[-6.4, 1.2], [-2.6, 4.6], [2.6, 4.6], [6.4, 1.2]]) if (Math.hypot(dx - ax, dz - az) < 1.9) return paw;
        if (Math.abs(x) > 8.5 || z > 45) return green[3];
      }
      return green;
    }); });
    edged(() => { box(-11, -8, 47, 11, 8, 50, deep); });
    edged(() => { box(-7, 4, 2, 7, 12, 17, green, (x, y, z, n) => {
      if (n[1] > 0.5) return Math.abs(x) < 5 && Math.floor(x + 30) % 4 === 0 && z > 4 && z < 14 ? deep[1] : green;
      return green;
    }); });
    edged(() => { box(-8.5, 3, 17, 8.5, 13.5, 20, deep); tube([[-3, 11, 21], [3, 11, 21]], 1.2, 1.2, steel); });
    for (const [x, y] of [[-13, 9], [-11, -8], [12, -7], [13, 8]]) edged(() => {
      for (let k = -1; k <= 1; k++) tube([[x, y, 0], [x + k * 3, y - k * 2, 7 - Math.abs(k) * 2]], 1.2, 0.6, grass);
    });
    edged(() => { ball([11, 11, 4], 2.2, pink); });
    ball([11.5, 11.5, 5.8], 0.9, ramp("#ffe05a"));
  }
  function moving(t) {
    const a = t / 24 * TAU;
    grp(() => {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), x0 = -1 + u * 15, x1 = x0 + 2.4;
        const z = 29.6 - u * u * 8 + Math.sin(a - u * 4) * u * 4, y = 8 + u * 3 + Math.sin(a * 1 - u * 5) * u * 2;
        const half = 1.6 + u * 2.4;
        box(x0, y - 0.8, z - half, x1, y + 0.8, z + half * 0.6, bag, (px, py, pz) => Math.abs(pz - z + 0.5) < 0.7 ? bag[1] : bag);
      }
    });
  }
  function effects(t) {
    flash(t, 10, proj([-8, 7, 45])[0], proj([-8, 7, 45])[1], green[4]);
  }
  FZ = 0.85; FX = 40; FY = 41;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return park_dog_waste_station_iso;
},
function(){
const hot_spring_mud_pot_iso = (() => {
  // 灰色の泥がぽこぽこと泡立つ坊主地獄池　12fps・48コマ
  // 2:1 アイソメ投影（sx = OX + x - y, sy = OY + (x + y) / 2 - z）。
  // 画素ごとに視線(1,1,1)と立体の交点を求め、面の向きで明暗を決める。
  const SZ = 80, LOOP = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SZ;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const screen = new Uint32Array(img.data.buffer);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から暗→明の5段階を作る（影は紫寄り、光は暖色寄り）
  function ramp(h, dk = 0.5) {
    const b = rgb(h), d = [48, 18, 56], l = [255, 249, 230];
    return [mix(b, d, dk), mix(b, d, dk * 0.48), b, mix(b, l, 0.26), mix(b, l, 0.58)].map(pack);
  }
  const OUT = hex("#251728"), WHITE = hex("#fffef8");

  function layer() {
    const n = SZ * SZ;
    return { c: new Uint32Array(n), ln: new Uint32Array(n), d: new Float32Array(n).fill(-1e9), id: new Int16Array(n), h: new Uint8Array(n) };
  }
  let OX = 40, OY = 50;
  // 画面への収め方：設計座標 (FX, FY) を中央に置き、FZ 倍で描く
  let FZ = 1, FX = 40, FY = 40;
  const mapX = x => (x - FX) * FZ + 40, mapY = y => (y - FY) * FZ + 40;
  let target = null, xf = null, gid = 0, nid = 0, hardLine = 0;

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function app(m, p) {
    return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
  }
  function mul(a, b) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]);
    return o;
  }
  // pivot を中心に M で回し、move だけずらして fn 内の部品を描く
  function turn(M, pivot, fn, move = [0, 0, 0]) {
    const old = xf, mp = app(M, pivot);
    let T = [pivot[0] - mp[0] + move[0], pivot[1] - mp[1] + move[1], pivot[2] - mp[2] + move[2]];
    let R = M;
    if (old) { const t = app(old.M, T); T = [t[0] + old.T[0], t[1] + old.T[1], t[2] + old.T[2]]; R = mul(old.M, M); }
    xf = { M: R, T };
    fn();
    xf = old;
  }
  function world(p) {
    if (!xf) return p;
    const q = app(xf.M, p);
    return [q[0] + xf.T[0], q[1] + xf.T[1], q[2] + xf.T[2]];
  }
  function proj(p) { const w = world(p); return [OX + w[0] - w[1], OY + (w[0] + w[1]) / 2 - w[2], w[0] + w[1] + w[2]]; }
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  function edged(fn) { const h = hardLine; hardLine = 1; grp(fn); hardLine = h; }

  // 軸ごとの座標の並べ替え：z軸は(x,y,z)、x軸は(y,z,x)、y軸は(x,z,y)
  const PERM = { z: [0, 1, 2], x: [1, 2, 0], y: [0, 2, 1] };

  function raster(center, radius, hit, mat, pat) {
    const L = target, M = xf ? xf.M : null, T = xf ? xf.T : null;
    const id = gid || ++nid;
    const wc = world(center);
    const bx = mapX(OX + wc[0] - wc[1]), by = mapY(OY + (wc[0] + wc[1]) / 2 - wc[2]);
    radius *= FZ;
    const xa = Math.max(2, Math.floor(bx - radius * 1.415 - 1)), xb = Math.min(SZ - 3, Math.ceil(bx + radius * 1.415 + 1));
    const ya = Math.max(2, Math.floor(by - radius * 1.225 - 1)), yb = Math.min(SZ - 3, Math.ceil(by + radius * 1.225 + 1));
    const d = M ? [M[0] + M[3] + M[6], M[1] + M[4] + M[7], M[2] + M[5] + M[8]] : [1, 1, 1];
    const h = { t: 0, n: [0, 0, 1], inner: false };
    const o = [0, 0, 0];
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - 40) / FZ + FX - OX, sy = (y + 0.5 - 40) / FZ + FY - OY;
        const X = sy + sx / 2, Y = sy - sx / 2;
        if (M) {
          const ax = X - T[0], ay = Y - T[1], az = -T[2];
          o[0] = M[0] * ax + M[3] * ay + M[6] * az; o[1] = M[1] * ax + M[4] * ay + M[7] * az; o[2] = M[2] * ax + M[5] * ay + M[8] * az;
        } else { o[0] = X; o[1] = Y; o[2] = 0; }
        h.inner = false;
        if (!hit(o, d, h)) continue;
        const i = y * SZ + x, depth = X + Y + 3 * h.t;
        if (depth <= L.d[i]) continue;
        const n = h.n;
        let r = mat;
        if (pat) {
          r = pat(o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t, n, h.inner);
          if (r === null) continue;
        }
        let col, line;
        if (typeof r === "number") { col = r; line = mat[0]; }
        else {
          const wn = M ? app(M, n) : n;
          const l = (-0.25 * wn[0] + 0.5 * wn[1] + 0.84 * wn[2]) / Math.hypot(n[0], n[1], n[2]);
          col = r[l > 0.95 ? 4 : l > 0.66 ? 3 : l > 0.2 ? 2 : l > -0.34 ? 1 : 0];
          line = r[0];
        }
        L.d[i] = depth; L.c[i] = col; L.ln[i] = line; L.id[i] = id; L.h[i] = hardLine;
      }
    }
  }

  // 凸多面体。planes は [nx, ny, nz, d]（nx*x+ny*y+nz*z <= d が内側）
  function solid(planes, center, radius, mat, pat) {
    raster(center, radius, (o, d, h) => {
      let lo = -1e9, hi = 1e9, best = null;
      for (const p of planes) {
        const den = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
        const num = p[3] - (p[0] * o[0] + p[1] * o[1] + p[2] * o[2]);
        if (den > 1e-9) { if (num / den < hi) { hi = num / den; best = p; } }
        else if (den < -1e-9) { if (num / den > lo) lo = num / den; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      h.t = hi; h.n = best;
      return true;
    }, mat, pat);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    solid([[1, 0, 0, x1], [-1, 0, 0, -x0], [0, 1, 0, y1], [0, -1, 0, -y0], [0, 0, 1, z1], [0, 0, -1, -z0]],
      [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  // 凸多角形の押し出し。pts の座標は PERM の前2軸、w0..w1 は軸方向
  function prism(axis, w0, w1, pts, mat, pat) {
    const P = PERM[axis], planes = [];
    let cu = 0, cv = 0;
    for (const p of pts) { cu += p[0] / pts.length; cv += p[1] / pts.length; }
    let rad = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      rad = Math.max(rad, Math.hypot(a[0] - cu, a[1] - cv));
      let nu = b[1] - a[1], nv = a[0] - b[0];
      const len = Math.hypot(nu, nv);
      if (len < 1e-6) continue;
      nu /= len; nv /= len;
      if (nu * (cu - a[0]) + nv * (cv - a[1]) > 0) { nu = -nu; nv = -nv; }
      const pl = [0, 0, 0, nu * a[0] + nv * a[1]];
      pl[P[0]] = nu; pl[P[1]] = nv;
      planes.push(pl);
    }
    const hi = [0, 0, 0, w1], lo = [0, 0, 0, -w0];
    hi[P[2]] = 1; lo[P[2]] = -1;
    planes.push(hi, lo);
    const c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    solid(planes, c, Math.hypot(rad, (w1 - w0) / 2), mat, pat);
  }
  // 円柱・円すい台。(cu,cv) は軸に垂直な中心、w0→w1 で半径 r0→r1
  function cyl(axis, cu, cv, w0, w1, r0, r1, mat, pat) {
    const P = PERM[axis], k = (r1 - r0) / (w1 - w0), c = [0, 0, 0];
    c[P[0]] = cu; c[P[1]] = cv; c[P[2]] = (w0 + w1) / 2;
    raster(c, Math.hypot(Math.max(r0, r1), (w1 - w0) / 2), (o, d, h) => {
      const u = o[P[0]] - cu, v = o[P[1]] - cv, w = o[P[2]], du = d[P[0]], dv = d[P[1]], dw = d[P[2]];
      const rw = r0 + k * (w - w0);
      const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-7) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const q = Math.sqrt(D);
        sa = (-B - q) / A; sb = (-B + q) / A;
        if (sa > sb) { const s = sa; sa = sb; sb = s; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9, cap = 0;
      if (Math.abs(dw) > 1e-7) {
        za = (w0 - w) / dw; zb = (w1 - w) / dw; cap = dw > 0 ? 1 : -1;
        if (za > zb) { const s = za; za = zb; zb = s; }
      } else if (w < w0 || w > w1) return false;
      const lo = Math.max(sa, za), hi = Math.min(sb, zb);
      if (hi < lo) return false;
      h.t = hi;
      const n = [0, 0, 0];
      if (zb <= sb) n[P[2]] = cap;
      else {
        const pu = u + hi * du, pv = v + hi * dv, r = r0 + k * (w + hi * dw - w0), len = Math.hypot(pu, pv) || 1;
        n[P[0]] = pu / len; n[P[1]] = pv / len; n[P[2]] = -k * r / len;
      }
      h.n = n;
      return true;
    }, mat, pat);
  }
  // 上が開いた器。wall は壁の厚み、floor は中身の上面の高さ（null なら底抜け）
  function cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
    const k = (r1 - r0) / (z1 - z0);
    raster([cx, cy, (z0 + z1) / 2], Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), (o, d, h) => {
      const u = o[0] - cx, v = o[1] - cy, w = o[2], du = d[0], dv = d[1], dw = d[2];
      function roots(off) {
        const rw = r0 + k * (w - z0) - off;
        const A = du * du + dv * dv - k * k * dw * dw, B = u * du + v * dv - k * dw * rw, C = u * u + v * v - rw * rw;
        const D = B * B - A * C;
        if (D < 0 || A < 1e-7) return null;
        const q = Math.sqrt(D);
        return [(-B - q) / A, (-B + q) / A];
      }
      const outer = roots(0);
      if (!outer) return false;
      const za = (z0 - w) / dw, zb = (z1 - w) / dw;
      const lo = Math.max(outer[0], za), hi = Math.min(outer[1], zb);
      if (hi < lo) return false;
      if (outer[1] < zb) {
        const pu = u + hi * du, pv = v + hi * dv, len = Math.hypot(pu, pv) || 1;
        h.t = hi; h.n = [pu / len, pv / len, -k];
        return true;
      }
      const pu = u + zb * du, pv = v + zb * dv, ri = r1 - wall;
      if (pu * pu + pv * pv >= ri * ri) { h.t = zb; h.n = [0, 0, 1]; return true; }
      const inner = roots(wall);
      if (!inner) return false;
      h.inner = true;
      const sw = inner[0];
      if (floor !== null) {
        const sf = (floor - w) / dw;
        if (sf >= sw) { h.t = sf; h.n = [0, 0, 1]; return true; }
      } else if (w + sw * dw < z0) return false;
      const qu = u + sw * du, qv = v + sw * dv, len = Math.hypot(qu, qv) || 1;
      h.t = sw; h.n = [-qu / len, -qv / len, 0.2];
      return true;
    }, mat, pat);
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    raster([cx, cy, cz], Math.max(rx, ry, rz), (o, d, h) => {
      const x = (o[0] - cx) / rx, y = (o[1] - cy) / ry, z = (o[2] - cz) / rz, a = d[0] / rx, b = d[1] / ry, c = d[2] / rz;
      const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      h.t = (-B + Math.sqrt(D)) / A;
      const n = [(x + h.t * a) / rx, (y + h.t * b) / ry, (z + h.t * c) / rz], len = Math.hypot(n[0], n[1], n[2]) || 1;
      h.n = [n[0] / len, n[1] / len, n[2] / len];
      return true;
    }, mat, pat);
  }
  function ball(p, r, mat, pat) { ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  // 点列に沿って球を並べた管（ひも・手すり・脚）
  function tube(pts, r0, r1, mat, pat) {
    const seg = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
      seg.push(l); total += l;
    }
    const n = Math.max(1, Math.ceil(total / Math.max(0.8, Math.min(r0, r1) * 0.65)));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let s = total * j / n, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, s / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    });
  }

  // ---- 仕上げ後に重ねる画面上の描き込み ----
  let over = null;
  function plot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < SZ - 2 && y < SZ - 2) screen[y * SZ + x] = c;
  }
  function put(x, y, c) { plot(mapX(x), mapY(y), c); }
  function putZ(x, y, z, c) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (x < 2 || y < 2 || x >= SZ - 2 || y >= SZ - 2) return;
    if (over.c[y * SZ + x] && over.d[y * SZ + x] > z) return;
    screen[y * SZ + x] = c;
  }
  // 3D の細い線（手前の立体には隠れる）
  function wire(p, q, c, lift = 2) {
    const a = proj(p), b = proj(q), n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      putZ(a[0] + (b[0] - a[0]) * k - 0.5, a[1] + (b[1] - a[1]) * k - 0.5, a[2] + (b[2] - a[2]) * k + lift, c);
    }
  }
  function mark(p, c, lift = 3) { const a = proj(p); putZ(a[0] - 0.5, a[1] - 0.5, a[2] + lift, c); }
  // 丸い粒（泡・湯気・しずく）。縁取り付き
  function puff(x, y, r, fill = WHITE, edge = OUT) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    const R = Math.ceil(r) + 1;
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.hypot(i, j);
      if (q <= r) plot(x + i, y + j, fill);
      else if (q <= r + 0.95 && edge) {
        const k = (y + j) * SZ + x + i;
        if (!screen[k]) plot(x + i, y + j, edge);
      }
    }
  }
  function twinkle(x, y, r, c = WHITE) {
    x = Math.round(mapX(x)); y = Math.round(mapY(y));
    if (r < 0) return;
    plot(x, y, WHITE);
    for (let k = 1; k <= r; k++) { plot(x - k, y, c); plot(x + k, y, c); plot(x, y - k, c); plot(x, y + k, c); }
  }
  // at コマ目に8コマだけ光る
  function flash(t, at, x, y, c) {
    const k = (t - at + LOOP) % LOOP;
    if (k < 8) twinkle(x, y, [0, 1, 2, 3, 3, 2, 1, 0][k], c);
  }

  function compose(L) {
    const near = [-1, 1, -SZ, SZ];
    screen.fill(0);
    for (let y = 1; y < SZ - 1; y++) {
      for (let x = 1; x < SZ - 1; x++) {
        const i = y * SZ + x;
        if (L.c[i]) {
          let c = L.c[i];
          for (const s of near) {
            const j = i + s;
            if (L.c[j] && L.id[j] !== L.id[i] && L.d[j] > L.d[i] + (L.h[j] ? 0.7 : 6)) { c = L.ln[j]; break; }
          }
          screen[i] = c;
        } else if (L.c[i - 1] || L.c[i + 1] || L.c[i - SZ] || L.c[i + SZ]) screen[i] = OUT;
      }
    }
  }

  let base = null, work = null;
  const cache = [];
  function renderFrame(t) {
    if (!base) {
      base = layer(); work = layer();
      target = base; xf = null; gid = 0; nid = 0; hardLine = 0;
      still();
    }
    for (const k in base) work[k].set(base[k]);
    target = work; xf = null; gid = 0; nid = 1000; hardLine = 0;
    moving(t);
    compose(work);
    over = work; xf = null;
    effects(t);
    return screen.slice();
  }

  OX = 40; OY = 46;
  const stone = ramp("#b4603c", 0.55), stone2 = ramp("#8f4a3a", 0.55), mud = ramp("#b9b6bd", 0.4), earth = ramp("#a57a5c"),
    steamC = hex("#fbfaff"), steamE = hex("#968db3");
  const RING = 16;
  function rockAt(k) {
    const g = k / RING * TAU + 0.13, r = 24 + Math.sin(k * 3.7) * 1.2;
    return [Math.cos(g) * r, Math.sin(g) * r, 7 + Math.sin(k * 2.3) * 1.5, 5.4 + Math.sin(k * 5.1) * 1.1];
  }
  function still() {
    edged(() => { cyl("z", 0, 0, -4, 5, 29, 25, earth); });
  }
  function moving(t) {
    const a = t / 48 * TAU;
    edged(() => {
      cyl("z", 0, 0, 5, 7.5, 23, 23, mud, (x, y, z) => {
        const r = Math.hypot(x, y), wave = Math.sin(r * 0.8 - a * 3);
        if (r > 20.5) return mud[0];
        if (r > 8 && wave > 0.85) return mud[4];
        if (r > 8 && wave < -0.9) return mud[1];
        return mud[3];
      });
    });
    for (let k = 0; k < RING; k++) {
      const [x, y, z, r] = rockAt(k);
      edged(() => { ell(x, y, z, r, r, r * 0.82, k % 3 ? stone : stone2); });
    }
    const u = t / 48;
    if (u < 0.66) {
      const g = u / 0.66, r = 3 + g * 9;
      edged(() => { ell(-1, -1, 7.5, r, r, r * 0.95, mud); });
      edged(() => { ball([-1 - r * 0.25, -1 + r * 0.35, 7.5 + r * 0.82], 0.7 + g, ramp("#f2f0f6", 0.2)); });
    } else {
      const g = (u - 0.66) / 0.34;
      edged(() => { cyl("z", -1, -1, 7.5, 9, 9 + g * 7, 8 + g * 7, mud, (x, y) => Math.hypot(x + 1, y + 1) > 6 + g * 7 ? mud[4] : mud[1]); });
      for (let k = 0; k < 7; k++) {
        const q = k / 7 * TAU, d = 4 + g * 14;
        edged(() => { ball([-1 + Math.cos(q) * d, -1 + Math.sin(q) * d, 9 + Math.sin(g * Math.PI) * (12 + (k % 3) * 3)], 2.2 * (1 - g) + 0.7, mud); });
      }
    }
    for (const [x, y, p] of [[9, 7, 5], [-11, 8, 21], [6, -12, 33]]) {
      const g = ((t + p) % 16) / 16;
      edged(() => { ell(x, y, 7.5, 1.5 + g * 3, 1.5 + g * 3, 1 + g * 2.6, mud); });
    }
  }
  function effects(t) {
    for (let k = 0; k < 9; k++) {
      const u = ((t + k * 48 / 9 * 4) % 24) / 24, col = k % 3;
      if (k >= 6) continue;
      const x = [26, 41, 55][col] + Math.sin(u * TAU + col) * 3, y = [30, 24, 31][col] - u * 17;
      puff(x, y, Math.sin(u * Math.PI) * 3.2 + 0.4, steamC, steamE);
    }
  }
  FZ = 0.791; FX = 42; FY = 38;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_spring_mud_pot_iso;
}
]);
