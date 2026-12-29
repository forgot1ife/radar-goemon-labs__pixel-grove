window.pixelBatch("7941-iso",[
function(){
const bg_moonlit_windmill_canal_iso = (() => {
  // 満月が運河に映るオランダの静かな夜風車　12fps・48コマ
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

  OX = 41; OY = 54;
  const sky = ramp("#2b3478", 0.45), skyHi = ramp("#3c4a98", 0.4), grass = ramp("#2f6a5a", 0.55), bank = ramp("#6c5a70", 0.55),
    water = ramp("#2450a0", 0.5), tower = ramp("#8a6a72", 0.55), cap = ramp("#4a2c48", 0.5), blade = ramp("#e6dcc8", 0.45),
    moon = hex("#fff2b8"), moonD = hex("#e8cc7c"), moonHi = hex("#fffbe4"), lamp = hex("#ffc64a");
  const R = 17;
  function still() {
    const starAt = (u, v) => {
      const h = Math.sin(Math.floor(u) * 91.7 + Math.floor(v) * 47.3) * 9173.3;
      return h - Math.floor(h) > 0.982;
    };
    grp(() => {
      box(-R - 2, -R, -4, -R, R, 32, sky, (x, y, z, n) => {
        if (n[0] < 0.5) return sky[1];
        if (z < 8) return sky[3];
        if (z < 12 && (x + y + z | 0) % 2) return sky[3];
        return starAt(y, z) ? moon : sky[1];
      });
    });
    edged(() => {
      box(-R, -R - 2, -4, R, -R, 32, sky, (x, y, z, n) => {
        if (n[1] < 0.5) return sky[2];
        const du = x - 3, dv = z - 22, r = Math.hypot(du, dv);
        if (r < 7) return Math.hypot(du + 2, dv - 1) < 1.6 || Math.hypot(du - 2, dv + 2) < 1.8 || Math.hypot(du - 1, dv - 3) < 1 ? moonD : r < 5 && du < 0 ? moonHi : moon;
        if (r < 8.6) return skyHi[3];
        if (r < 10.4 && (Math.floor(x) + Math.floor(z)) % 2) return skyHi[2];
        if (z < 7 + Math.sin(x * 0.5) * 2) return sky[0];
        return starAt(x, z) ? moonHi : skyHi[1];
      });
    });
  }
  function moving(t) {
    const a = t / 48 * TAU;
    edged(() => {
      box(-R, -R, -4, -3, R, 2, grass, (x, y, z, n) => {
        if (n[2] > 0.5) return (x * 7 + y * 5 | 0) % 13 === 0 ? grass[4] : grass[2];
        return z > 0.4 ? grass[1] : (Math.floor(y / 4) + Math.floor(z / 2)) % 2 ? bank : bank[1];
      });
    });
    edged(() => {
      box(-3, -R, -4, R, R, -1, water, (x, y, z, n) => {
        if (n[2] < 0.5) return Math.floor(z) % 2 ? water[0] : water[1];
        const along = x - 5, across = y + 6;
        const w = Math.sin(x * 1.05 + a * 3 + Math.floor(y / 3) * 2.1);
        if (Math.abs(across + Math.sin(x * 0.7 - a * 2) * 2.4) < 3.6 - along * 0.12 && x > -1) return w > 0.1 ? moon : w > -0.5 ? moonD : water[2];
        return Math.sin(x * 0.55 + y * 0.9 - a * 2) > 0.9 ? water[4] : w > 0.93 ? water[3] : water[1];
      });
    });
    const cx = -10, cy = 3;
    edged(() => { cyl("z", cx, cy, 2, 20, 6, 4.2, tower, (x, y, z) => {
      const g = Math.atan2(y - cy, x - cx);
      if (Math.abs(g - 0.55) < 0.28 && z < 7.5) return cap[0];
      if (Math.abs(g - 0.9) < 0.25 && z > 9 && z < 12) return lamp;
      return Math.floor(z) % 4 === 0 ? tower[1] : tower;
    }); });
    edged(() => { cyl("z", cx, cy, 20, 27, 5.4, 0.8, cap); });
    const hubX = cx + 4.5, hubY = cy + 4.5, hz = 21;
    edged(() => {
      for (let k = 0; k < 4; k++) {
        const g = a / 2 + k * TAU / 4 + 0.4, c = Math.cos(g), s = Math.sin(g);
        const P = (r, w) => { const u = c * r - s * w; return [hubX + u * 0.707, hubY - u * 0.707, hz + s * r + c * w]; };
        tube([P(0, 0), P(12, 0)], 0.7, 0.7, blade);
        for (let r = 4; r <= 12; r += 2.6) tube([P(r, 0), P(r, 2.8)], 0.55, 0.55, blade);
        tube([P(4, 2.8), P(12, 2.8)], 0.55, 0.55, blade);
      }
    });
    edged(() => { ball([hubX + 0.6, hubY + 0.6, hz], 2, cap); });
    for (const [x, y, s] of [[-6, 13, 0.8], [-7, -11, 0.7], [-13, -13, 0.6]]) edged(() => { ell(x, y, 3 + 2 * s, 3 * s, 3 * s, 3 * s, grass); });
    edged(() => { tube([[-4, 11, 2], [-4, 11, 7]], 0.7, 0.7, cap); ball([-4, 11, 8], 1.4, ramp("#ffc64a", 0.2)); });
  }
  function effects(t) {
    for (let k = 0; k < 4; k++) flash(t, k * 12, [14, 66, 27, 55][k], [28, 24, 15, 30][k], moon);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, p = proj([3 + k * 4, 9 - k * 3 + u * 4, -1]);
      for (let i = 0; i < 4; i++) put(p[0] + i, p[1] + (i >> 1), u < 0.5 ? water[3] : water[2]);
    }
  }
  FZ = 0.895; FX = 41; FY = 40;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_moonlit_windmill_canal_iso;
},
function(){
const hnefatafl_viking_board_iso = (() => {
  // 王を四隅へ逃がす北欧タフル盤　12fps・48コマ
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

  OX = 40; OY = 47;
  const wood = ramp("#c98c48", 0.5), darkW = ramp("#7a4524", 0.55), black = ramp("#4a3550", 0.6), white = ramp("#efe7d8", 0.4),
    gold = ramp("#ffc928", 0.45), red = ramp("#c4483c"), glow = hex("#fff3a0"), light = hex("#e6b470");
  const C = 4.6, H = C * 3.5;
  const cell = (i, j) => [(i - 3) * C, (j - 3) * C];
  function still() {
    edged(() => { box(-H - 2, -H - 2, -7, H + 2, H + 2, 0, darkW, (x, y, z, n) => {
      if (n[2] < 0.5) return Math.abs(z + 3.5) < 1 && Math.floor((x + y + 80) / 2) % 3 === 0 ? gold[2] : darkW;
      const ax = Math.abs(x), ay = Math.abs(y);
      if (ax > H || ay > H) return Math.max(ax, ay) > H + 1.2 ? darkW[4] : ((Math.floor((x - y + 80) / 3) % 2) ? darkW : darkW[3]);
      const i = Math.floor((x + H) / C), j = Math.floor((y + H) / C), fx = (x + H) % C, fy = (y + H) % C;
            if ((i === 0 || i === 6) && (j === 0 || j === 6)) return Math.abs(fx - fy) < 1 || Math.abs(fx + fy - C) < 1 ? gold[2] : red[2];
      if (i === 3 && j === 3) return red[1];
      return (i + j) % 2 ? wood[1] : light;
    }); });
  }
  function piece(x, y, mat) {
    edged(() => { cyl("z", x, y, 0, 3.6, 1.9, 1, mat); ball([x, y, 5], 1.7, mat); });
  }
  function moving(t) {
    let u = 0;
    if (t >= 8 && t < 18) u = (t - 8) / 10;
    else if (t >= 18 && t < 34) u = 1;
    else if (t >= 34 && t < 44) u = 1 - (t - 34) / 10;
    u = u * u * (3 - 2 * u);
    const pieces = [];
    for (const [i, j] of [[3, 0], [3, 1], [3, 5], [3, 6], [0, 3], [1, 3], [5, 3], [6, 3]]) pieces.push([...cell(i, j), black]);
    for (const [i, j] of [[3, 2], [2, 3], [4, 3], [2, 4]]) pieces.push([...cell(i, j), white]);
    for (const [x, y, m] of pieces) piece(x, y, m);
    const kx = 0, ky = u * C;
    edged(() => {
      cyl("z", kx, ky, 0, 3, 2.8, 2.2, gold);
      cyl("z", kx, ky, 3, 9, 1.6, 1.3, gold);
      cyl("z", kx, ky, 9, 11, 1.6, 2.6, gold);
      tube([[kx, ky, 11.5], [kx, ky, 16]], 0.8, 0.8, gold);
      tube([[kx - 1.6, ky + 1.6, 14], [kx + 1.6, ky - 1.6, 14]], 0.8, 0.8, gold);
    });
  }
  function effects(t) {
    let u = 0;
    if (t >= 8 && t < 18) u = (t - 8) / 10;
    else if (t >= 18 && t < 34) u = 1;
    else if (t >= 34 && t < 44) u = 1 - (t - 34) / 10;
    u = u * u * (3 - 2 * u);
    const ky = u * C, p = proj([0, ky, 10]);
    for (let k = 0; k < 8; k++) {
      const g = k / 8 * TAU + t / 48 * TAU, r = 7 + (k % 2) * 2 + Math.sin(t / 8 * TAU);
      put(p[0] + Math.cos(g) * r, p[1] - 1 + Math.sin(g) * r, k % 2 ? glow : gold[3]);
    }
    for (let k = 1; k <= 4; k++) if (u > 0.05) mark([0, ky - k * 1.4 - 2, 0.4], glow, 3);
    flash(t, 20, p[0] + 3, p[1] - 8, gold[3]);
  }
  FZ = 0.919; FX = 40; FY = 50;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hnefatafl_viking_board_iso;
},
function(){
const electric_boot_warmer_tray_iso = (() => {
  // 玄関で靴底を乾かす温熱シューズマット　12fps・48コマ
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

  OX = 39; OY = 47;
  const tray = ramp("#5a5670", 0.5), rim = ramp("#76728e", 0.45), groove = hex("#2c2740"), heat = hex("#ff9a3a"), heatHi = hex("#ffd27a"),
    boot = ramp("#f2b622", 0.5), sole = ramp("#4a3038"), red = ramp("#ff3d3d", 0.4), lining = ramp("#8a5a34");
  function still() {
    edged(() => { box(-22, -12, -2, 22, 12, 5, tray, (x, y, z, n) => {
      if (n[2] > 0.5) {
        if (Math.abs(x) > 19 || Math.abs(y) > 9.5) return rim;
        const k = ((y + 40) % 4);
        if (k < 1.3) return groove;
        if (k < 2.2) return tray[3];
        return tray;
      }
      if (z > 3) return rim;
      if (n[1] > 0.5 && Math.abs(x) < 14 && Math.abs(z - 1) < 0.7 && Math.floor(x + 30) % 4 < 2) return groove;
      return tray;
    }); });
    edged(() => { box(22, 3, -1, 25, 10, 4, tray); });
  }
  function moving(t) {
    const on = (t % 24) < 18;
    edged(() => { ball([25.5, 6.5, 2], 2, on ? ramp("#ff4a42", 0.3) : ramp("#b32b30", 0.4)); });
    for (const [x, y] of [[-8, -4], [8, 1]]) {
      edged(() => { box(x - 6, y - 5, 5, x + 6, y + 5, 8, sole); ell(x, y + 5, 6.5, 6, 6, 1.6, sole); });
      edged(() => { ell(x, y + 5, 11, 5.8, 7, 4.6, boot); cyl("z", x, y - 1, 8, 15, 5.4, 5.2, boot); });
      edged(() => { cup(x, y - 1, 15, 28, 5.2, 6, 1.6, 20, boot, (px, py, z, n, inner) => inner ? (n[2] > 0.9 ? lining[0] : lining[1]) : z > 25 ? boot[4] : Math.abs(z - 20) < 0.7 ? sole : boot); });
    }
  }
  function effects(t) {
    const a = t / 24 * TAU;
    const spots = [[-18, 6], [-16, -6], [-2, 8], [17, -6], [18, 6], [2, -9]];
    for (let k = 0; k < spots.length; k++) {
      const [x, y] = spots[k], u = ((t + k * 8) % 24) / 24;
      const p = proj([x, y, 7]);
      for (let i = 0; i < 9; i++) {
        const q = u * 14 + i;
        if (q > 19) break;
        const px = p[0] + Math.sin(q * 0.6 - a + k) * 1.8, py = p[1] - q;
        put(px, py, i > 5 ? heatHi : heat);
        if (i > 2 && i < 7) put(px + 1, py, heatHi);
      }
    }
    const l = proj([25.5, 6.5, 2]);
    if ((t % 24) < 18) twinkle(l[0] + 1, l[1], (t % 24) < 9 ? 3 : 2, red[3]);
  }
  FZ = 0.944; FX = 39; FY = 38;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_boot_warmer_tray_iso;
},
function(){
const sketch_viewfinder_frame_iso = (() => {
  // 構図を切り取るスライド式デッサン枠　12fps・48コマ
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

  OX = 40; OY = 62;
  const black = ramp("#3d3852", 0.55), black2 = ramp("#4d4766", 0.5), brass = ramp("#f0b83a", 0.5), tick = hex("#e8e4f4"),
    guide = hex("#c99a30"), paper = ramp("#f4efe0", 0.35), pencil = ramp("#e8584a"), woodP = ramp("#e2b07a");
  function still() {
    edged(() => { box(-25, 6, -5, 9, 17, -3, paper, (x, y, z, n) => n[2] > 0.5 && Math.floor(y) % 3 === 0 && x > -22 && x < 4 ? paper[1] : paper); });
    edged(() => {
      tube([[-18, 13, -1.2], [2, 13, -1.2]], 1.8, 1.8, pencil);
      tube([[2, 13, -1.2], [6, 13, -1.2]], 1.6, 0.6, woodP);
      ball([6.6, 13, -1.2], 0.8, black);
      ball([-19, 13, -1.2], 1.9, brass);
    });
  }
  function moving(t) {
    const e = (1 - Math.cos(t / 48 * TAU)) / 2;
    const d = e * 10;
    const x0 = -20, z0 = 0;
    const mark1 = (x, z) => {
      if (z > z0 + 4.2 && Math.floor(x + 60) % 3 === 0) return tick;
      return black;
    };
    edged(() => {
      box(x0, -3, z0, x0 + 6, 1, z0 + 46, black, (x, y, z, n) => n[1] > 0.5 && x > x0 + 3.5 && Math.floor(z) % 4 === 0 && z > 8 ? tick : black);
      box(x0 + 6, -3, z0, x0 + 40, 1, z0 + 6, black, (x, y, z, n) => n[1] > 0.5 ? mark1(x, z) : black);
    });
    const rx = x0 + 22 + d, tz = z0 + 24 + d;
    edged(() => {
      box(rx, 1, z0 + d, rx + 6, 5, tz + 6, black2, (x, y, z, n) => n[1] > 0.5 && x < rx + 2.5 && Math.floor(z) % 4 === 0 ? tick : black2);
      box(x0 + d, 1, tz, rx, 5, tz + 6, black2, (x, y, z, n) => n[1] > 0.5 && z < tz + 2.4 && Math.floor(x + 60) % 3 === 0 ? tick : black2);
    });
    for (const [x, z, y] of [[x0 + 3, z0 + 3, 1], [rx + 3, tz + 3, 5]]) edged(() => { cyl("y", x, z, y, y + 2, 2.4, 2, brass, (px, py, pz) => Math.abs(px - x - (pz - z)) < 0.8 ? brass[0] : brass); });
  }
  function effects(t) {
    const e = (1 - Math.cos(t / 48 * TAU)) / 2, d = e * 10;
    const xa = -14, xb = 2 + d, za = 6, zb = 24 + d;
    for (let k = 1; k <= 2; k++) {
      const gx = xa + (xb - xa) * k / 3, gz = za + (zb - za) * k / 3;
      for (let i = 0; i <= 20; i += 1) if (i % 2 === 0) {
        mark([gx, 0, za + (zb - za) * i / 20], guide, 1);
        mark([xa + (xb - xa) * i / 20, 0, gz], guide, 1);
      }
    }
    flash(t, 12, proj([-16, 3, 5])[0], proj([-16, 3, 5])[1], brass[3]);
    const q = proj([6 + d, 7, 30 + d]);
    flash(t, 22, q[0], q[1], brass[3]);
  }
  FZ = 0.872; FX = 31; FY = 42;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sketch_viewfinder_frame_iso;
},
function(){
const bamboo_room_divider_iso = (() => {
  // 節が美しい青竹を組んだ和風間仕切り　12fps・48コマ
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

  OX = 15; OY = 52;
  const bamboo = ramp("#62b83e", 0.55), young = ramp("#8ccc48", 0.5), node = ramp("#d5e27a", 0.4), frame = ramp("#8a5230", 0.55),
    cord = ramp("#c24a3a"), shineC = hex("#eaffc4");
  function still() {}
  function moving(t) {
    const s = Math.sin(t / 48 * TAU) * 1.3;
    const P = [[-1 + s * 0.7, 3 + s], [15, -1], [19, -19], [37 + s * 0.7, -22 - s]];
    const H = 40;
    for (let k = 0; k < 3; k++) {
      const a = P[k], b = P[k + 1];
      for (let i = 0; i < 5; i++) {
        const q = 0.1 + i * 0.2, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
        const off = (i * 5 + k * 3) % 9;
        edged(() => {
          cyl("z", x, y, 2, H, 2.1, 2.1, i % 2 ? young : bamboo, (px, py, z) => {
            const m = (z + off) % 13;
            if (m < 1.2) return node;
            if (m < 2.2) return bamboo[0];
            const g = Math.atan2(py - y, px - x);
            const run = (t * 1.6 + 80 - z - (k * 5 + i) * 3.5) % 76;
            if (g > 1.6 && g < 2.25) return run > 0 && run < 6 ? shineC : (i % 2 ? young[3] : bamboo[3]);
            return i % 2 ? young : bamboo;
          });
          ell(x, y, H, 2.2, 2.2, 0.8, node);
        });
      }
      edged(() => {
        for (const z of [7, H - 6]) tube([[a[0], a[1], z], [b[0], b[1], z]], 1.3, 1.3, frame);
      });
    }
    for (let k = 0; k < 4; k++) {
      const [x, y] = P[k];
      edged(() => {
        cyl("z", x, y, -1, H + 3, 1.8, 1.8, frame);
        ball([x, y, H + 4], 2.2, frame);
        cyl("z", x, y, H - 8, H - 4, 2.4, 2.4, cord);
      });
    }
  }
  function effects(t) {
    flash(t, 6, proj([4, 4, 37])[0], proj([4, 4, 37])[1], node[4]);
    flash(t, 30, proj([28, -18, 20])[0], proj([28, -18, 20])[1], node[4]);
  }
  FZ = 0.919; FX = 44; FY = 34;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_room_divider_iso;
},
function(){
const portable_dvd_flip_player_iso = (() => {
  // 画面が回転して開く携帯ディスク再生機　12fps・48コマ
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
  const silver = ramp("#bfc6da", 0.5), darkS = ramp("#4c4864", 0.55), disc = ramp("#e4e8f6", 0.4), black = hex("#1f1a30"),
    lamp = hex("#63f08a"), red = ramp("#e8484c");
  const hues = ["#ff5a6e", "#ff9e40", "#ffe255", "#62e27a", "#48cdf0", "#6f7cf4", "#c470ee"].map(hex);
  function still() {
    edged(() => { box(-21, -17, 0, 21, 19, 8, silver, (x, y, z, n) => {
      if (n[2] > 0.5) {
        if (Math.abs(x) > 19.5 || y > 17.5 || y < -15.5) return silver[4];
        return silver[3];
      }
      if (z < 2.5) return darkS;
      if (n[1] > 0.5 && x > -16 && x < -6 && Math.abs(z - 5) < 1) return darkS[0];
      return silver;
    }); });
    edged(() => { cyl("z", 0, 3, 8, 9, 13, 13, darkS); });
    for (const x of [13, 17]) edged(() => { cyl("z", x, 15, 8, 9.6, 1.6, 1.6, darkS); });
    edged(() => { cyl("z", -17, 15, 8, 9.6, 1.6, 1.6, red); });
    edged(() => { cyl("z", 0, -13, 8, 14, 3, 2.6, darkS); });
  }
  function moving(t) {
    const a = t / 48 * TAU;
    edged(() => {
      cyl("z", 0, 3, 9, 9.8, 12, 12, disc, (x, y, z) => {
        const r = Math.hypot(x, y - 3), g = Math.atan2(y - 3, x);
        if (r < 2.2) return darkS[0];
        if (r < 4.2) return silver[2];
        const k = ((g + a * 2) / TAU * 14 % 7 + 7) % 7;
        if (Math.cos((g + a * 2) * 2) > 0.45) return hues[Math.floor(k)];
        return r > 10.8 ? disc[2] : (Math.floor(r) % 3 === 0 ? disc[3] : disc[4]);
      });
    });
    const sw = -0.34 + Math.sin(a) * 0.3;
    turn(rotZ(sw), [0, -13, 14], () => {
      edged(() => {
        box(-21, -15, 14, 21, -11, 42, darkS, (x, y, z, n) => {
          if (n[1] < 0.5) return n[2] > 0.5 ? silver : darkS;
          if (Math.abs(x) > 18.5 || z > 39.5 || z < 17) return Math.abs(x) < 3 && z < 16 ? lamp : darkS[2];
          if (Math.abs(x) > 17.5 || z > 38.5 || z < 18) return black;
          const k = Math.floor(((x + z * 1.1 + Math.sin(x * 0.2 + a * 2) * 4) / 5.2 - t / 48 * 14 + 140) % 7);
          const du = x, dv = z - 28.5;
          if (du > -3.2 && du < 4.8 && Math.abs(dv) < (4.8 - du) * 0.66) return WHITE;
          if (z < 21) return Math.abs(z - 19.5) < 0.6 && x < -15 + t * 0.65 ? WHITE : black;
          return hues[k];
        });
      });
    });
  }
  function effects(t) {
    flash(t, 10, proj([19, 18, 8])[0], proj([19, 18, 8])[1], WHITE);
    const p = proj([13, 15, 10]);
    if (t % 24 < 16) { put(p[0], p[1] - 1, lamp); put(p[0] - 1, p[1] - 1, lamp); }
  }
  FZ = 0.81; FX = 41; FY = 35;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_dvd_flip_player_iso;
},
function(){
const coriolis_turntable_arc_iso = (() => {
  // 回転円盤上で球が曲がるコリオリ実験盤　12fps・48コマ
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

  OX = 40; OY = 43;
  const blue = ramp("#2f7fdc", 0.5), rimB = ramp("#5fb0f0", 0.4), stand = ramp("#9aa0b8", 0.5), red = ramp("#e8333c", 0.55),
    metal = ramp("#d8dcea", 0.45), darkB = ramp("#245cae", 0.5);
  const R = 25;
  function path(u) {
    const r = 3 + u * 19, g = 2.6 - u * 2.9;
    return [Math.cos(g) * r, Math.sin(g) * r];
  }
  function still() {
    edged(() => { cyl("z", 0, 0, -12, -8, 15, 14, stand); });
    edged(() => { cyl("z", 0, 0, -8, -1, 6, 6, metal); });
  }
  function moving(t) {
    const spin = t / 48 * TAU;
    edged(() => {
      cyl("z", 0, 0, -1, 5, R, R, blue, (x, y, z, n) => {
        const r = Math.hypot(x, y), g = Math.atan2(y, x) - spin;
        const sector = (Math.floor(g / (TAU / 8)) % 2 + 2) % 2;
        if (n[2] < 0.5) return (Math.floor((g + TAU * 2) / (TAU / 24)) % 2) ? darkB : blue;
        if (r > R - 2.2) return (((g / (TAU / 16)) % 1) + 1) % 1 < 0.22 ? WHITE : rimB[3];
        if (Math.abs(r - 15) < 0.55 || Math.abs(r - 8) < 0.55) return rimB[2];
        return sector ? blue[2] : blue[3];
      });
    });
    edged(() => { cyl("z", 0, 0, 5, 8, 2.8, 2, metal); });
    const u = t < 36 ? t / 36 : 1;
    if (t < 44) {
      const [x, y] = path(u);
      edged(() => { ball([x, y, 9], 4.3, red); });
    } else {
      const k = (t - 43) / 5;
      edged(() => { ball([path(0)[0], path(0)[1], 9 + (1 - k) * 4], 1 + k * 3.3, red); });
    }
  }
  function effects(t) {
    const u = t < 36 ? t / 36 : 1;
    for (let i = 1; i < 11; i++) {
      const v = i / 11;
      if (v > u - 0.07 || t >= 44) continue;
      const [x, y] = path(v), p = proj([x, y, 5.5]);
      put(p[0], p[1], WHITE); put(p[0] + 1, p[1], WHITE); put(p[0], p[1] + 1, darkB[0]); put(p[0] + 1, p[1] + 1, darkB[0]);
    }
    const g = t / 48 * TAU, p = proj([Math.cos(g) * 30, Math.sin(g) * 30, 2]);
    for (let k = 0; k < 4; k++) {
      const q = proj([Math.cos(g - k * 0.07) * 28.5, Math.sin(g - k * 0.07) * 28.5, 2]);
      put(q[0], q[1], rimB[1]);
    }
    flash(t, 4, proj([-4, 18, 5])[0], proj([-4, 18, 5])[1], rimB[4]);
  }
  FZ = 0.85; FX = 41; FY = 43;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return coriolis_turntable_arc_iso;
},
function(){
const spinal_reflex_arc_iso = (() => {
  // 信号が走る脊髄の反射神経断面　12fps・48コマ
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

  OX = 40; OY = 43;
  const skin = ramp("#e8b9a0", 0.45), white = ramp("#f6e4cc", 0.4), gray = ramp("#a8608e", 0.5), sens = ramp("#3f86e0", 0.5),
    motor = ramp("#9a62d8", 0.5), muscle = ramp("#d8404a", 0.55), tendon = ramp("#f4ead8", 0.4), sig = hex("#ffe23a"), sigHi = hex("#fffbd0"),
    finger = ramp("#f2b690", 0.45);
  const V = (along, deep, z) => [(deep + along) * 0.707, (deep - along) * 0.707, z];
  const sensory = [V(-29, 9, 3), V(-24, -2, 8), V(-18, -10, 12), V(-8, -11, 12)];
  const relay = [V(-8, -11, 12), V(-1, -1, 12), V(7, 8, 12)];
  const output = [V(7, 8, 12), V(14, 14, 11), V(20, 13, 8), V(24, 10, 5)];
  function still() {
    edged(() => {
      cyl("z", 0, 0, -4, 9, 22, 22, white, (x, y, z, n) => {
        if (n[2] < 0.5) return z > 7 ? white : (Math.floor((x - y) / 4) % 5 === 0 ? skin[1] : skin);
        const r = Math.hypot(x, y), along = Math.abs(x - y) * 0.707, deep = (x + y) * 0.707;
        const horn = (cu, cv, ru, rv, tilt) => Math.pow((along - cu - (deep - cv) * tilt) / ru, 2) + Math.pow((deep - cv) / rv, 2);
        const q = Math.min(horn(8, -9, 3.4, 8.5, -0.45), horn(9, 7, 6, 7, 0.25), along < 7 && Math.abs(deep) < 3.6 ? 0 : 9);
        if (Math.hypot(along, deep) < 2) return white[4];
        if (q < 1) return gray[2];
        if (q < 1.4) return gray[3];
        if (r > 20.3) return skin[3];
        if (along < 0.8 && Math.abs(deep) > 7) return white[0];
        return white[3];
      });
    });
    edged(() => { tube(sensory, 1.3, 1.3, sens); });
    edged(() => { ball(sensory[1], 3.6, sens, (x, y, z) => (x * 3 + y * 5 + z * 7 | 0) % 11 === 0 ? sens[4] : sens); });
    edged(() => { tube(relay, 0.9, 0.9, tendon); });
    edged(() => { tube(output, 1.3, 1.3, motor); });
    edged(() => { ball(sensory[0], 4.4, finger); ball(V(-29, 9, 7), 1.5, muscle); });
    edged(() => { ball(sensory[3], 2.2, sens); ball(output[0], 2.4, motor); });
  }
  function moving(t) {
    const kick = t >= 36 && t < 44 ? Math.sin((t - 36) / 8 * Math.PI) : 0;
    const A = V(22, 12, 4), B = V(27, 8, 4), C = V(32, 4, 4);
    edged(() => {
      tube([A, B], 1.6 + kick, 4.8 + kick * 1.6, muscle);
      tube([B, C], 4.8 + kick * 1.6, 1.4 + kick, muscle);
    });
    edged(() => { ball(C, 2, tendon); });
  }
  function effects(t) {
    const route = sensory.concat(relay.slice(1), output.slice(1));
    const seg = [];
    let total = 0;
    for (let i = 1; i < route.length; i++) {
      const l = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1], route[i][2] - route[i - 1][2]);
      seg.push(l); total += l;
    }
    const where = d => {
      let i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = Math.min(1, d / seg[i]), a = route[i], b = route[i + 1];
      return proj([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k + 2]);
    };
    const head = t / 36 * total;
    for (let k = 6; k >= 0; k--) {
      const d = head - k * 2.2;
      if (d < 0 || d > total) continue;
      const p = where(d);
      puff(p[0], p[1], k === 0 ? 2 : k < 3 ? 1.1 : 0.5, k === 0 ? sigHi : sig, k < 3 ? hex("#b86a10") : 0);
    }
    if (t < 10) { const p = proj(V(-29, 9, 9)); twinkle(p[0], p[1], t < 5 ? 3 : 2, sig); }
    if (t >= 36 && t < 46) {
      const p = proj(V(27, 8, 10));
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1]]) {
        const r = 3 + (t - 36) * 0.4;
        for (let i = 0; i < 3; i++) put(p[0] + dx * (r + i), p[1] + dy * (r + i), i ? sig : sigHi);
      }
    }
  }
  FZ = 0.694; FX = 40; FY = 40;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spinal_reflex_arc_iso;
},
function(){
const medical_triage_tags_iso = (() => {
  // 緑黄赤に色分けされた救急トリアージ札　12fps・48コマ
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

  OX = 40; OY = 54;
  const card = ramp("#f8f6ee", 0.35), green = ramp("#2fb457", 0.5), yellow = ramp("#ffd21c", 0.4), red = ramp("#ea3038", 0.5),
    black = ramp("#3a3146", 0.6), eyelet = ramp("#d8b35a", 0.5), cord = hex("#8a5a34"), cordHi = hex("#c89058"), ink = hex("#6a6684");
  function still() {}
  function moving(t) {
    const a = Math.sin(t / 48 * TAU) * 0.13, tw = -0.12 + Math.sin(t / 48 * TAU + 1.2) * 0.16;
    turn(rotZ(tw), [0, 0, 56], () => turn(rotY(a), [0, 0, 56], () => {
      edged(() => {
        const paint = (x, y, z, n) => {
          let m = card;
          if (z < 9) m = black; else if (z < 17) m = red; else if (z < 25) m = yellow; else if (z < 33) m = green;
          if (n[1] < 0.5) return n[2] > 0.5 ? card : m;
          if (z < 33) {
            const low = (z + 7) % 8;
            if (low < 1) return card[3];
            if (Math.floor((x + 60) / 1.6) % 2 === 0 && low > 0.9 && low < 1.9) return m[1];
            if (x > -12 && x < -4 && Math.abs(low - 4.5) < 1.2) return m === black ? black[4] : WHITE;
            if (x > 0 && x < 11 && Math.abs(low - 4.5) < 0.6) return m[0];
            return m[2];
          }
          if (x > -11 && x < 11 && (Math.abs(z - 45) < 0.6 || Math.abs(z - 41) < 0.6 || (Math.abs(z - 37) < 0.6 && x < 4))) return ink;
          if (Math.abs(z - 34) < 0.6) return ink;
          return card[3];
        };
        prism("y", -2, 2, [[-14, 1], [14, 1], [14, 46], [8, 53], [-8, 53], [-14, 46]], card, paint);
      });
      edged(() => { cyl("y", 0, 49, 2, 3.2, 3.2, 3.2, eyelet, (x, y, z) => Math.hypot(x, z - 49) < 1.3 ? black[0] : eyelet); });
    }));
  }
  function effects(t) {
    const a = Math.sin(t / 48 * TAU) * 0.13;
    turn(rotY(a), [0, 0, 56], () => {
      wire([0, 3.4, 50], [-6, 2, 59], cord, 6);
      wire([0, 3.4, 50], [6, 2, 59], cord, 6);
      wire([-6, 2, 59], [0, 1, 63], cordHi, 6);
      wire([6, 2, 59], [0, 1, 63], cordHi, 6);
      wire([1, 3.4, 50], [7, 2, 59], cord, 6);
      wire([1, 3.4, 50], [-5, 2, 59], cord, 6);
    });
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, x = 66 - u * 8, y = 20 + k * 17;
      if (u < 0.6) for (let i = 0; i < 6 - k; i++) put(x + i - 2, y + (i >> 2), hex("#9fb6d8"));
    }
    flash(t, 16, proj([-10, 3, 45])[0], proj([-10, 3, 45])[1], eyelet[3]);
  }
  FZ = 0.944; FX = 43; FY = 27;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_triage_tags_iso;
},
function(){
const wooden_sock_blocker_iso = (() => {
  // 手編み靴下を乾かして整える木製の靴下型板　12fps・48コマ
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

  OX = 38; OY = 55;
  const wood = ramp("#e6bd80", 0.45), edgeW = ramp("#b9844c", 0.5), grain = hex("#c9975c"), grainHi = hex("#f8dcab"),
    iron = ramp("#a8aec4", 0.55), wind = hex("#9fc6e8"), peg = ramp("#8a5230", 0.5);
  function still() {
  }
  function heart(u, v) {
    const x = u / 6, y = v / 5.6;
    const q = x * x + y * y - 0.7;
    return q * q * q - x * x * y * y * y;
  }
  function moving(t) {
    const a = Math.sin(t / 48 * TAU) * 0.15;
    turn(rotY(a), [0, 0, 64], () => {
      const paint = (x, y, z, n) => {
        const hv = heart(x + 1, z - 39);
        if (hv <= 0) return null;
        if (n[1] < 0.5) return edgeW;
        if (heart(x + 1, z - 40.4) <= 0) return edgeW[1];
        if (heart((x + 1) * 0.76, (z - 39) * 0.76) <= 0) return grainHi;
        const g = (x + Math.sin(z * 0.16) * 2.6 + 80) % 6;
        if (g < 0.8) return grain;
        if (Math.abs(x + 9) < 0.7 && z > 24 && z < 50) return grainHi;
        return wood[2];
      };
      grp(() => {
        prism("y", -3, 3, [[-12, 24], [11, 24], [11, 54], [-12, 54]], wood, paint);
        prism("y", -3, 3, [[-12, 24], [11, 24], [14, 17], [13, 8], [-4, 10]], wood, paint);
        prism("y", -3, 3, [[-12, 24], [-4, 10], [-15, 1], [-23, 7], [-22, 14]], wood, paint);
        prism("y", -3, 3, [[-4, 10], [13, 8], [8, 1], [-15, 1]], wood, paint);
      });
      edged(() => { box(-12.5, -3.5, 50, 11.5, 3.5, 54, edgeW, (x, y, z) => Math.floor(x + 40) % 3 === 0 ? edgeW[1] : edgeW[3]); });
      edged(() => {
        tube([[0, 0, 54], [0, 0, 60]], 1.1, 1.1, iron);
        const hook = [];
        for (let k = 0; k <= 10; k++) {
          const g = -Math.PI / 2 + k / 10 * Math.PI * 1.55;
          hook.push([Math.cos(g) * 5, 0, 64 + Math.sin(g) * 5]);
        }
        tube(hook, 1.3, 1.3, iron);
      });
    });
  }
  function effects(t) {
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, x = 5 + u * 14 + (k === 1 ? 50 : 0), y = 22 + k * 15 + Math.sin(u * TAU) * 2;
      if (u < 0.75) for (let i = 0; i < 8; i++) put(x + i, y + Math.round(Math.sin(i * 0.7) * 1), wind);
    }
    const p = proj([-8, 3, 44]);
    flash(t, 20, p[0], p[1], grainHi);
  }
  FZ = 0.85; FX = 38; FY = 23;

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    if (!cache[t]) cache[t] = renderFrame(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_sock_blocker_iso;
}
]);
