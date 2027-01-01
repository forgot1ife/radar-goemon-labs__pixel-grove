window.pixelBatch("9971-iso",[
function(){
const toy_building_castle_iso = (() => {
  // 積み木のお城　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // 積み木のお城：左右の塔・段で組んだアーチ・三角屋根を立体ブロックで積む。最上段の赤屋根が弾む
  OX = 40; OY = 59;
  const red = ramp("#e43a3a", 0.55), blue = ramp("#2a6ce2", 0.55), yellow = ramp("#ffc52c", 0.5), cream = ramp("#f6ead2", 0.4);
  const redG = ramp("#c62c34", 0.55), blueG = ramp("#2058c2", 0.55), yellowG = ramp("#eaa81c", 0.5), creamG = ramp("#e2d0ac", 0.4);
  const shade = tones("1e1430 2c2044 40305c 584474 70588c");
  function wood(base, grain) {
    return (x, y, z) => ((z + 1.1 * Math.sin((x + y) * 0.42) + 40) % 4.6) < 0.75 ? grain : base;
  }
  const R = wood(red, redG), B = wood(blue, blueG), Y = wood(yellow, yellowG), C = wood(cream, creamG);
  function build(t) {
    const jump = t < 16 ? 8 * Math.sin(Math.PI * t / 16) : t < 22 ? 2.2 * Math.sin(Math.PI * (t - 16) / 6) : 0;
    const roof = (c, z0, w, h, d, mat, pat) => prism("y", -d, d, [[c - w, z0], [c + w, z0], [c, z0 + h]], mat, pat);
    bold(() => box([-16.5, 0, 6.5], [6.5, 6, 6.5], red, R));
    bold(() => box([-16.5, 0, 19], [6.5, 6, 5.7], yellow, Y));
    bold(() => roof(-16.5, 25, 8, 12, 6.4, blue, B));
    bold(() => box([16.5, 0, 6.5], [6.5, 6, 6.5], blue, B));
    bold(() => box([16.5, 0, 19], [6.5, 6, 5.7], red, R));
    bold(() => roof(16.5, 25, 8, 12, 6.4, yellow, Y));
    bold(() => box([0, 2.4, 6.5], [6, 1, 6.5], shade));
    for (const s of [-1, 1]) bold(() => box([s * 7.6, 0, 6.5], [2.4, 6, 6.5], cream, C));
    bold(() => grp(() => {
      for (let i = 0; i < 10; i++) {
        const x = -5.2 + 1.16 * i * 1, cx = x + 0.58, low = 6.4 + Math.sqrt(Math.max(0, 27 - cx * cx)) * 0.95;
        box([cx, 0, (low + 13) / 2], [0.6, 6, (13 - low) / 2], cream, C);
      }
    }));
    bold(() => box([0, 0, 19.5], [9.4, 6, 6.2], cream, (x, y, z, cut, wx, wy) => {
      const d = Math.hypot(x, z - 19.5);
      if (wy > 0.5 && d < 4.4) return d > 3.1 ? yellow : Math.abs(x) < 0.7 || Math.abs(z - 19.5) < 0.7 ? cream : blue;
      return C(x, y, z);
    }));
    turn(Ry(0.05 * Math.sin(t / 16 * Math.PI) * (t < 16 ? 1 : 0)), [0, 0, 26], [0, 0, jump], () => {
      bold(() => roof(0, 26, 11.5, 14.5, 6.6, red, (x, y, z) => z < 28 ? redG : R(x, y, z)));
      bold(() => shine(0.95, () => ball([0, 0, 42], 2.8, yellow)));
    });
    bold(() => rod([-15, 12.5, 0], [-15, 12.5, 7.5], 4.2, 4.2, yellow, (x, y, z) => z > 7.3 && Math.hypot(x, y) < 2.4 ? yellowG : yellow));
    bold(() => box([13.5, 11.5, 3.6], [3.6, 3.6, 3.6], red, (x, y, z, cut, wx, wy, wz) => wz > 0.5 && Math.hypot(x - 13.5, y - 11.5) < 2 ? cream : R(x, y, z)));
    if (t < 8) {
      const p = scr([-13, 5, 30]), q = scr([13, -5, 30]);
      for (let k = 0; k < 3; k++) {
        spark(p[0] - k - (t >> 1), p[1] - 7 - k, 0, hx("#ffd447"));
        spark(q[0] + k + (t >> 1), q[1] - 7 - k, 0, hx("#ffd447"));
      }
    }
    twinkle(t, 18, 61, 16);
    twinkle(t, 27, 15, 27, hx("#8fd0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_building_castle_iso;
},
function(){
const toy_wooden_plane_iso = (() => {
  // 木のおもちゃ飛行機　12fps・24コマ（2:1アイソメトリック立体）
  const size = 80, N = 24;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // 木の複葉機：胴体と上下の翼、赤い尾翼と車輪、先端の赤いプロペラが回り続ける
  OX = 41; OY = 53; K = 0.89;
  const wood = ramp("#d0914e", 0.55), grain = ramp("#b87636", 0.55), red = ramp("#e23a30", 0.55), yellow = ramp("#ffc530", 0.5);
  const skin = ramp("#f4cb98", 0.4), dark = tones("1c1020 2c1a2c 40263a 583448 704458");
  const AIR = hx("#ffffff"), AIR2 = hx("#9aa2c8");
  function build(t) {
    const a = t / N * Math.PI * 2, spin = t / N * Math.PI * 4;
    const plank = (x, y, z) => Math.abs(y) > 17.5 ? red : ((x * 1.0 + Math.sin(y * 0.3) + 40) % 4.4) < 0.8 ? grain : wood;
    const wing = [[-2, -20], [1.5, -23], [7.5, -23], [11, -20], [11, 20], [7.5, 23], [1.5, 23], [-2, 20]];
    turn(Rx(0.08 * Math.sin(a + 1)), [0, 0, 16], [0, 0, 2.4 * Math.sin(a)], () => {
      for (const s of [-1, 1]) {
        bold(() => rod([8, s * 4, 10], [8, s * 10, 3], 1.3, 1.3, dark));
      }
      bold(() => prism("z", 6.6, 9.6, wing, wood, plank));
      bold(() => grp(() => {
        rod([-22, 0, 15], [15, 0, 14], 4.4, 8.4, wood, (x, y) => (Math.floor(Math.atan2(y, x) * 3.2 + 10) & 1) ? wood : grain);
        ball([-22, 0, 15], 4.4, wood);
      }));
      bold(() => rod([15, 0, 14], [20.5, 0, 14], 9.2, 8, grain, (x, y) => Math.hypot(x, y) > 6 ? grain : wood));
      bold(() => rod([12.6, 0, 14], [15.4, 0, 14], 9, 9, yellow));
      for (const s of [-1, 1]) {
        bold(() => rod([1, s * 15, 9], [4, s * 15, 27], 1.2, 1.2, grain));
        bold(() => rod([8, s * 15, 9], [9, s * 15, 27], 1.2, 1.2, grain));
      }
      bold(() => rod([7, 3, 20], [8, 5, 27], 1.1, 1.1, grain));
      bold(() => rod([7, -3, 20], [8, -5, 27], 1.1, 1.1, grain));
      bold(() => ball([-8, 0, 23.5], 4.4, skin));
      bold(() => ell([-8, 0, 25.6], [4.9, 4.9, 4], red, null, [[0, 0, -1, -25.6]]));
      stamp([-5, 3, 23.6], ["K", "K"], { K: hx("#251728") }, 5);
      stamp([-5, -1, 23.6], ["K", "K"], { K: hx("#251728") }, 5);
      bold(() => prism("y", -1.2, 1.2, [[-25, 17], [-15, 17], [-20, 30], [-25, 31]], red, (x, y, z) => z > 23.5 && z < 26 ? yellow : red));
      bold(() => prism("z", 15, 17.4, [[-26, -11], [-20, -11.5], [-15, 0], [-20, 11.5], [-26, 11]], wood, (x, y) => Math.abs(y) > 7.5 ? red : wood));
      bold(() => prism("z", 27, 30, wing, wood, plank));
      for (const s of [-1, 1]) {
        bold(() => rod([8, s * 9, 2.8], [8, s * 13, 2.8], 5.6, 5.6, red, (x, y) => {
          const d = Math.hypot(x, y);
          return d < 1.6 ? dark : d < 3.2 ? yellow : red;
        }));
      }
      turn(Rx(spin), [22, 0, 14], [0, 0, 0], () => {
        bold(() => grp(() => {
          prism("x", 21.2, 23.4, [[-1.6, 14], [1.6, 14], [3.6, 24], [2, 28], [-2, 28], [-3.6, 24]], red);
          prism("x", 21.2, 23.4, [[-1.6, 14], [1.6, 14], [3.6, 4], [2, 0], [-2, 0], [-3.6, 4]], red);
        }));
        for (const s of [0, Math.PI]) {
          const arc = [];
          for (let i = 2; i <= 6; i++) arc.push([23, Math.sin(s + i * 0.16) * 13, 14 + Math.cos(s + i * 0.16) * 13]);
          path(arc, AIR, 2, AIR2);
        }
      });
      bold(() => shine(0.95, () => ball([23.6, 0, 14], 3.2, yellow)));
    });
    const m = t % 12;
    for (const [y, z, ph] of [[-6, 22, 0], [8, 6, 5]]) {
      const k = (m + ph) % 12;
      if (k < 8) {
        const p = scr([-25 - k * 0.5, y, z]);
        line([-23 - k * 0.5, y, z], [-27 - k * 0.5, y, z], AIR, 60, AIR2);
        spark(p[0] - 2, p[1] - 2, 0, AIR2);
      }
    }
    twinkle(t, 9, 63, 16);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_plane_iso;
},
function(){
const toy_toy_boat_bath_iso = (() => {
  // お風呂の赤い船　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // お風呂の船：丸い水面の上に赤い船体・白い船室・黄色い煙突。ぷかぷか揺れて泡が弾ける
  OX = 40; OY = 55; K = 0.87;
  const sea = ramp("#2f9ae8", 0.5), ripple = ramp("#6fc8ff", 0.4), foam = ramp("#d8f2ff", 0.3), hullR = ramp("#e53530", 0.55);
  const white = tones("8a8cb6 bcc0dc eceffa ffffff ffffff"), deck = ramp("#f0d49c", 0.45), plankc = ramp("#d8b678", 0.45);
  const yellow = ramp("#ffc830", 0.5), glass = ramp("#3aa8f0", 0.5), dark = flat("#33203a");
  function build(t) {
    const a = t / N * Math.PI * 2;
    rod([0, 0, -5], [0, 0, 0], 24.5, 24.5, sea, (x, y, z, cut, wx, wy, wz) => {
      if (wz < 0.5) return z > 3.8 ? ripple : sea;
      const r = Math.hypot(x, y), w = (r - t * 7 / 24 + 1.1 * Math.sin(Math.atan2(y, x) * 7) + 70) % 7;
      if (r > 22.8) return foam;
      return w < 1.3 && r > 12 ? ripple : sea;
    });
    turn(mul(Rx(0.1 * Math.sin(a * 2)), Ry(0.07 * Math.sin(a * 2 + 1.7))), [0, 0, 4], [0, 0, 1.3 * Math.sin(a * 2 + 0.6)], () => {
      bold(() => prism("z", 0.6, 12, [[-19, -6.6], [-16, -9.6], [8, -9.6], [16, -6], [22.5, 0], [16, 6], [8, 9.6], [-16, 9.6], [-19, 6.6]], hullR,
        (x, y, z, cut, wx, wy, wz) => {
          if (wz > 0.5) return Math.abs(y) > 7.8 ? hullR : ((y + 20) % 3.2) < 0.7 ? plankc : deck;
          return z > 3 && z < 5.2 ? white : z > 10.2 ? yellow : hullR;
        }));
      bold(() => box([-4, 0, 17.5], [9.5, 6.4, 5.6], white, (x, y, z, cut, wx, wy, wz) => {
        if (wz > 0.5) return white;
        const d = wy > 0.5 ? Math.min(Math.hypot(x + 8.4, z - 17.6), Math.hypot(x - 0.6, z - 17.6)) : Math.hypot(y, z - 17.6);
        return d < 2.3 ? glass : d < 3.5 ? yellow : white;
      }));
      for (const [x, y] of [[-8.4, 6.6], [0.6, 6.6]]) stamp([x - 0.5, y, 18.4], ["W"], { W: WHITE }, 5);
      stamp([5.7, -0.5, 18.4], ["W"], { W: WHITE }, 5);
      bold(() => box([-4, 0, 24.4], [11, 7.8, 1.4], hullR));
      bold(() => rod([-7, 0, 25.6], [-7, 0, 36.5], 4.3, 4.3, yellow, (x, y, z) =>
        z > 10.6 && Math.hypot(x, y) < 2.8 ? dark : z > 5 && z < 8.2 ? hullR : yellow));
      bold(() => rod([14.5, 0, 11], [14.5, 0, 24], 0.9, 0.9, deck));
      turn(Rz(0.35 * Math.sin(a * 4)), [14.5, 0, 20], [0, 0, 0], () => bold(() => prism("y", -0.6, 0.6, [[14, 24], [14, 17], [6.5, 20.5]], yellow)));
      for (const k of [0, 16, 32]) {
        const m = ((t + k) % N) / 16;
        if (m < 2) {
          const r = 1.8 + m * 1.2;
          bold(() => shine(0.93, () => ball([-7 - m * 4, -m * 1.5, 37 + m * 2.4], r, white)));
        }
      }
    });
    const ring = { W: hx("#ffffff"), B: hx("#2a6cc0"), C: hx("#bfe6ff") };
    const bubble = (p, k) => {
      const m = (t + k) % 24, q = scr(p);
      if (m < 6) dots(q[0] - 1, q[1] - (m >> 1), [".B.", "BWB", ".B."], ring);
      else if (m < 15) dots(q[0] - 2, q[1] - 3 - ((m - 6) >> 1), [".BBB.", "BWCCB", "BCCCB", "BCCCB", ".BBB."], ring);
      else if (m < 18) dots(q[0] - 3, q[1] - 9, ["W..W..W", ".......", ".W...W.", ".......", "W..W..W"], ring);
    };
    bubble([-6, 21, 1], 0);
    bubble([20, 10, 1], 9);
    bubble([19, -13, 2], 17);
    for (const s of [0, 1, 2]) {
      const m = (t + s * 4) % 12;
      const p = scr([23 + s * 0.5, -4 + s * 4, 1 + Math.sin(m / 12 * Math.PI) * 5]);
      spark(p[0] + (m >> 2), p[1], 0, WHITE);
    }
    twinkle(t % 24, 4, 16, 28, hx("#8fd0ff"), 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_boat_bath_iso;
},
function(){
const toy_origami_boat_iso = (() => {
  // 青い折り紙の船　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // 折り紙の船：折り面でできた舟形と中央の三角帆。波の上をゆらゆら進む
  OX = 43; OY = 52; K = 1.05;
  const paper = ramp("#2c7af0", 0.55), fold = ramp("#55a4ff", 0.45), crease = ramp("#1a54c4", 0.55);
  const wave = ramp("#3ea8f4", 0.45), crest = ramp("#b9e6ff", 0.25);
  const LIGHT = hx("#cfe8ff"), DEEP = hx("#1747a8");
  function build(t) {
    const a = t / N * Math.PI * 2;
    const swell = (y, x0, x1, phase, z) => grp(() => {
      const mid = x => y + 1.7 * Math.sin(x * 0.36 - a * 2 + phase), half = x => 0.7 + 1.5 * Math.min(1, Math.min(x - x0, x1 - x) / 5);
      for (let x = x0; x < x1; x += 2) {
        const n = Math.min(x1, x + 2), c0 = mid(x), c1 = mid(n);
        prism("z", z - 1.8, z, [[x, c0 - half(x)], [n, c1 - half(n)], [n, c1 + half(n)], [x, c0 + half(x)]], wave,
          (bx, by, bz, cut, wx, wy, wz) => wz < 0.5 ? crease : by < c0 + (c1 - c0) * (bx - x) / (n - x) - 0.5 ? crest : wave);
      }
    });
    bold(() => swell(-9, -26, 18, 2.2, 0));
    turn(mul(Rx(0.13 * Math.sin(a)), Ry(0.09 * Math.sin(a + 1.4))), [0, 0, 4], [2.6 * Math.sin(a - 0.6), 0, 1.4 * Math.sin(a * 2)], () => {
      const A = [27, 0, 18], B = [-27, 0, 18], C = [0, 10.5, 14], D = [0, -10.5, 14], E = [14, 0, 0], F = [-14, 0, 0];
      bold(() => hull([A, B, C, D, E, F], [[0, 2, 4], [2, 4, 5], [2, 5, 1], [0, 3, 4], [3, 4, 5], [3, 5, 1], [0, 2, 1], [0, 3, 1]], paper,
        (x, y, z, cut, wx, wy, wz) => wz > 0.9 ? crease : z > 10.6 ? fold : paper));
      line(C, E, DEEP, 2);
      line(C, F, DEEP, 2);
      line([0, 10.6, 10.6], [24, 1.2, 13], LIGHT, 2);
      line([0, 10.6, 10.6], [-24, 1.2, 13], LIGHT, 2);
      const P = [-14, 0, 15], Q = [0, 7, 14], R = [14, 0, 15], S = [0, -7, 14], T = [0, 0, 42];
      bold(() => hull([P, Q, R, S, T], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4], [0, 1, 2], [0, 2, 3]], paper,
        (x, y, z, cut, wx) => wx > 0.6 ? paper : fold));
      line(T, Q, LIGHT, 2);
      line([0, 0.4, 39], [-6, 4.4, 17], crest[2], 2);
      const p = scr([-5, 4, 25]);
      twinkle(t, 10, p[0], p[1], hx("#bfe6ff"));
    });
    bold(() => swell(4.5, -19, 25, 0, 1.8));
    bold(() => swell(13, -15, 21, 2.4, -0.4));
    for (const [x, y, k] of [[27, 3, 0], [-22, 14, 16], [6, 23, 32]]) {
      const m = (t + k) % 24;
      if (m < 10) {
        const p = scr([x, y, 1 + Math.sin(m / 10 * Math.PI) * 6]);
        spark(p[0] + (m >> 2), p[1], m > 3 && m < 7 ? 1 : 0, hx("#bfe6ff"));
      }
    }
    twinkle(t, 34, 63, 21);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_origami_boat_iso;
},
function(){
const toy_rattle_baby_iso = (() => {
  // 赤ちゃんガラガラ　12fps・24コマ（2:1アイソメトリック立体）
  const size = 80, N = 24;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // ベビーガラガラ：ピンクの輪の中で色玉が転がり、黄色い持ち手ごと左右にシャカシャカ振る
  OX = 40; OY = 62; K = 0.9;
  const pink = ramp("#ff86b2", 0.45), yellow = ramp("#ffd84a", 0.45), dome = tones("9ab4e0 c2daf6 e4f2ff f4faff ffffff"), streak = flat("#ffffff");
  const balls = [ramp("#ee3a4c", 0.55), ramp("#2f7ae8", 0.55), ramp("#3fc464", 0.55), ramp("#ffb81e", 0.5), ramp("#9a58dc", 0.55)];
  function build(t) {
    const a = t / 12 * Math.PI * 2, swing = 0.3 * Math.sin(a);
    turn(Rz(-0.4), [0, 0, 0], [0, 0, 0], () => {
      turn(Ry(swing), [0, 0, 10], [0, 0, 1.2 * Math.abs(Math.cos(a))], () => {
        bold(() => shine(0.96, () => torus([0, 0, -2], 6.2, 2.6, "y", pink, 28)));
        bold(() => rod([0, 0, 4], [0, 0, 16], 3.1, 3.1, yellow, (x, y, z) => (z > 3 && z < 5) || (z > 7 && z < 9) ? pink : yellow));
        bold(() => lathe(0, 0, [[15.5, 5.6], [18, 6], [20.5, 4.4]], yellow));
        prism("y", -2.6, -0.6, ring2(0, 36, 12.6, 12.6, 28), dome, (x, y, z) => {
          const d = x + (z - 36);
          return (d > -12 && d < -9) || (d > -7.4 && d < -6) ? streak : dome;
        });
        const home = [[-5.4, -3.6], [2.4, -6.4], [6, 0.8], [-0.4, 1.4], [-4, 6]];
        home.forEach(([x, z], k) => {
          const dx = 2.2 * Math.sin(a - 0.9 + k * 1.3), dz = 1.8 * Math.abs(Math.sin(a + k * 2.1));
          bold(() => shine(0.93, () => ball([x + dx, 1.6 + k * 0.12, 36 + z + dz], 3.5, balls[k])));
        });
        bold(() => shine(0.96, () => torus([0, 0, 36], 13.6, 4.4, "y", pink, 48)));
        for (const th of [0.25, 0.75, 1.25, 1.75]) {
          const c = Math.cos(th * Math.PI), s = Math.sin(th * Math.PI);
          stamp([c * 13.6, 4.4, 36 + s * 13.6], [".Y.", "YYY", ".Y."], { Y: hx("#ffe56a") }, 4);
        }
        for (const p of [[-18, 0, 36], [18, 0, 36], [0, 0, 54.5]]) bold(() => shine(0.95, () => ball(p, 3.8, yellow)));
      });
    });
    const note = { Y: hx("#ffb81e"), W: hx("#ffffff"), P: hx("#ff6f9c") };
    const s = Math.sin(a);
    if (s > 0.6) {
      dots(66, 17, ["Y..", ".Y.", "..Y", "..Y", ".Y.", "Y.."], note);
      dots(70, 15, ["P..", ".P.", "..P", "..P", "..P", "..P", ".P.", "P.."], note);
      spark(63, 40, 2, note.Y);
    } else if (s < -0.6) {
      dots(11, 20, ["..Y", ".Y.", "Y..", "Y..", ".Y.", "..Y"], note);
      dots(7, 18, ["..P", ".P.", "P..", "P..", "P..", "P..", ".P.", "..P"], note);
      spark(17, 45, 2, note.Y);
    }
    twinkle(t, 4, 19, 10);
    twinkle(t, 16, 61, 55, hx("#ff8fb8"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_rattle_baby_iso;
},
function(){
const toy_slingshot_wood_iso = (() => {
  // 木のY字パチンコ　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // Y字パチンコ：丸太のY字枠に赤ゴム。革あてを手前へ引き絞り、放すと弾んで戻る
  OX = 47; OY = 65; K = 1.05;
  const wood = ramp("#c9863c", 0.55), grain = ramp("#a86628", 0.55), wrap = ramp("#6a3424", 0.5), cord = ramp("#d89a5a", 0.5);
  const red = ramp("#e6323a", 0.55), leather = ramp("#8a4a30", 0.55), stone = tones("44445e 66668a 9496b4 bcc0d8 e8ecf8");
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function build(t) {
    let p;
    if (t < 16) p = ease(t / 16);
    else if (t < 23) p = 1 + (t % 2 ? 0.04 : -0.01);
    else if (t < 26) p = 1 - 1.35 * (t - 22) / 3;
    else p = -0.35 * Math.exp(-(t - 25) / 3) * Math.cos((t - 25) * 1.15);
    const py = 8 + 18 * p, pz = 41 - 8 * p, rr = 1.9 - 0.55 * Math.max(0, p);
    const bark = (x, y, z) => (Math.floor(Math.atan2(y, x) * 2.6 + 8 + Math.sin(z * 0.35)) & 1) ? wood : grain;
    turn(Rz(-0.4), [0, 0, 0], [0, 0, 0], () => {
      bold(() => rod([0, -0.4, 45], [0, 0, 45.2], 0.1, 0.1, red));
      for (const s of [-1, 1]) bold(() => rod([s * 14.6, -2.6, 46], [s * 4.5, py - 1.5, pz], rr, rr, tones("5a0f28 7c1430 a81c34 c8283c e85060")));
      grp(() => {
        rod([0, 0, -3], [0, 0, 20], 5.2, 4.6, wood, (x, y, z) => {
          if (z > 2 && z < 14) return ((z + Math.atan2(y, x) * 1.3 + 20) % 3) < 1 ? cord : wrap;
          return bark(x, y, z);
        });
        ball([0, 0, -3], 5.2, wood);
        ball([0, 0, 20], 5.4, wood);
        for (const s of [-1, 1]) {
          rod([0, 0, 20], [s * 10.5, 0, 31], 4.8, 4.2, wood, bark);
          ball([s * 10.5, 0, 31], 4.2, wood);
          rod([s * 10.5, 0, 31], [s * 15, 0, 48], 4.2, 3.6, wood, bark);
          ball([s * 15, 0, 48], 3.6, wood, (x, y, z) => z > 49.6 ? cord : wood);
        }
      });
      for (const s of [-1, 1]) {
        bold(() => rod([s * 13.7, 0, 43], [s * 14.5, 0, 46.4], 4.6, 4.5, red, (x, y, z) => z > 1.4 && z < 2.2 ? wrap : red));
        bold(() => rod([s * 14.6, 2.6, 45], [s * 4.8, py, pz - 0.6], rr, rr, red));
      }
      bold(() => shine(0.96, () => ball([0, py - 1.8, pz + 2.2], 4.4, stone, (x, y, z) => ((x * 3 + z * 5) % 11 + 11) % 11 < 1 ? leather : stone)));
      bold(() => ell([0, py, pz - 0.8], [6.4, 2.6, 3.8], leather, (x, y, z) => Math.abs(z - pz + 0.8) < 0.5 && (Math.floor(x) & 1) ? cord : leather));
    });
    if (t >= 23 && t < 29) {
      const k = t - 23;
      const q = scr([0, 16, 38]);
      for (const [dx, dy] of [[-1, -1], [-1, 0], [-1, 1], [1, 1]]) {
        for (let j = 0; j < 4; j++) spark(q[0] + dx * (7 + k * 2 + j), q[1] + dy * (3 + k + j) - 2, 0, j < 2 ? WHITE : hx("#ffd447"));
      }
    }
    if (t >= 16 && t < 23) {
      const q = scr([0, py, pz]);
      const j = t % 2;
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) spark(q[0] + s * (10 + k + j), q[1] + 2 + k * 2, 0, hx("#ffd447"));
    }
    twinkle(t, 5, 69, 17);
    twinkle(t, 29, 17, 24);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_slingshot_wood_iso;
},
function(){
const play_chess_king_b_iso = (() => {
  // 黒いキング駒　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // 黒のキング：回転体を積んだ台座・胴・王冠と頂の十字。ゆっくり揺れ、光沢の帯が走る
  OX = 40; OY = 65; K = 0.91;
  const black = tones("15111f 231d35 393254 5c5584 a29dca"), lit = tones("3a3358 524b78 756da2 a39dca e8e6ff");
  const felt = ramp("#2f7a5a", 0.5);
  function build(t) {
    const a = t / N * Math.PI * 2, sweep = -18 + t * 2;
    const lacquer = (x, y, z, cut, wx, wy) => {
      const d = z + (x - y) * 0.55 - sweep;
      if (d > -2.2 && d < 1.6) return lit;
      if (d > 3.4 && d < 4.6) return lit;
      const az = Math.atan2(wy, wx);
      return az > 1.75 && az < 1.98 ? lit : black;
    };
    turn(mul(Ry(0.09 * Math.sin(a)), Rx(0.05 * Math.sin(a + 1.57))), [0, 0, 0], [0, 0, 0], () => {
      shine(0.972, () => {
        lathe(0, 0, [[0, 14], [1.6, 14.8]], felt);
        bold(() => lathe(0, 0, [[1.6, 15.2], [4.6, 15], [6, 13]], black, lacquer));
        bold(() => lathe(0, 0, [[6, 11.6], [8, 12.4], [9.6, 11]], black, lacquer));
        bold(() => lathe(0, 0, [[9.6, 10.6], [13, 8], [20, 6], [31, 5]], black, lacquer));
        bold(() => lathe(0, 0, [[30.6, 9], [32, 10.4], [33.6, 9.4]], black, lacquer));
        bold(() => lathe(0, 0, [[33.6, 7], [35.4, 7.4]], black, lacquer));
        bold(() => lathe(0, 0, [[35.4, 5.6], [40, 6.6], [45, 9.4]], black, lacquer));
        bold(() => lathe(0, 0, [[45, 10], [47, 9.2]], black, lacquer));
        bold(() => lathe(0, 0, [[47, 6.4], [49, 5], [50, 2.6]], black, lacquer));
        bold(() => box([0, 0, 55], [1.8, 1.8, 5.4], black, lacquer));
        turn(Rz(-0.785), [0, 0, 56], [0, 0, 0], () => bold(() => grp(() => box([0, 0, 56], [5.8, 1.7, 1.8], black, lacquer))));
      });
    });
    const p = scr([0, 0, 61]);
    twinkle(t, 12, p[0] + 4, p[1] + 1, hx("#c9c2ff"));
    twinkle(t, 2, 19, 40, hx("#c9c2ff"));
    twinkle(t, 27, 63, 27);
    twinkle(t, 37, 60, 61, hx("#c9c2ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_chess_king_b_iso;
},
function(){
const play_card_diamond_ace_iso = (() => {
  // ダイヤのカード　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // ダイヤの札：厚みのある白い札を斜めに立て、首を振りながら浮かせる。中央の赤い菱形に光が走る
  OX = 40; OY = 66; K = 0.91;
  const card = tones("a6a9cc c3c8e2 f7f8ff ffffff ffffff"), rule = flat("#c3cbe8");
  const red = flat("#e02038"), deep = flat("#b01234"), bright = flat("#ff6a74"), glint = flat("#ffd6dc"), sheen = flat("#e4ecff");
  function build(t) {
    const a = t / N * Math.PI * 2, sweep = -40 + t * 2.6;
    const face = (x, y, z) => {
      if (y < 1.9) return card;
      const v = z - 27.5, d = x * 0.8 + v * 0.6 - sweep, gl = d > -1.3 && d < 0.7;
      const m = Math.abs(x) / 12 + Math.abs(v) / 17;
      if (m <= 1) {
        if (gl) return glint;
        if (x < 0 && v > 0 && m > 0.46 && m < 0.76) return bright;
        return x > 0 || m > 0.86 && v < 0 ? deep : red;
      }
      if (Math.abs(x + 13.4) / 3.4 + Math.abs(z - 47) / 5 <= 1) return red;
      if (Math.abs(x - 13.4) / 3.4 + Math.abs(z - 8) / 5 <= 1) return red;
      const e = Math.max(Math.abs(x) - 17.2, Math.abs(v) - 25.2);
      if (e > -0.6 && e <= 0.5) return rule;
      return gl ? sheen : card;
    };
    turn(Rz(-0.24 + 0.22 * Math.sin(a)), [0, 0, 27], [0, 0, 2.2 * Math.sin(a * 2)], () => {
      turn(Ry(0.07 * Math.sin(a + 1.2)), [0, 0, 27], [0, 0, 0], () => {
        bold(() => prism("y", -2.6, 2.2, [[-19.5, 4], [-18.3, 1.2], [-15.5, 0], [15.5, 0], [18.3, 1.2], [19.5, 4], [19.5, 51], [18.3, 53.8], [15.5, 55], [-15.5, 55], [-18.3, 53.8], [-19.5, 51]], card, face));
        const p = scr([-5, 2, 36]);
        twinkle(t, 14, p[0], p[1], hx("#ffb0bc"));
      });
    });
    twinkle(t, 4, 13, 22);
    twinkle(t, 27, 68, 19);
    twinkle(t, 38, 67, 60, hx("#ff8a96"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_diamond_ace_iso;
},
function(){
const play_card_club_ace_iso = (() => {
  // クラブのカード　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // クラブの札：厚みのある白い札が下端を支点にゆったり揺れる。黒い三つ葉が艶めく
  OX = 39; OY = 66; K = 0.94;
  const card = tones("a6a9cc c3c8e2 f7f8ff ffffff ffffff"), rule = flat("#c3cbe8");
  const ink = flat("#221b34"), soft = flat("#463c68"), bright = flat("#8b80b8"), glint = flat("#d9d2ff"), sheen = flat("#e9e6ff");
  function pip(x, z) {
    return Math.hypot(x, z - 2.4) < 2.4 || Math.hypot(x + 2.4, z + 0.8) < 2.4 || Math.hypot(x - 2.4, z + 0.8) < 2.4 ||
      Math.hypot(x, z) < 1.6 || (z < 0 && z > -5.2 && Math.abs(x) < 0.7 + (z < -3.6 ? 1.2 : 0));
  }
  function build(t) {
    const a = t / N * Math.PI * 2, sweep = -44 + ((t + 24) % N) * 2.6;
    const leaves = [[0, 35.6], [-7.4, 25], [7.4, 25]];
    const face = (x, y, z) => {
      if (y < 1.9) return card;
      const v = z - 27.5, d = x * 0.8 + v * 0.6 - sweep, gl = d > -2.2 && d < 1.4;
      let leaf = null;
      for (const c of leaves) if (Math.hypot(x - c[0], z - c[1]) < 7.3) leaf = c;
      const stem = z > 12 && z < 27 && Math.abs(x) < 1.6 + Math.max(0, 18 - z) * 0.75;
      if (leaf || stem || Math.hypot(x, z - 28) < 4) {
        if (gl) return glint;
        if (leaf) {
          const r = Math.hypot(x - leaf[0] + 2.4, z - leaf[1] - 2.6);
          if (r < 1.7) return bright;
          if (r < 3.4) return soft;
        }
        return ink;
      }
      if (pip(x + 13.2, z - 47.4) || pip(x - 13.2, z - 8.6)) return ink;
      const e = Math.max(Math.abs(x) - 17.2, Math.abs(v) - 25.2);
      if (e > -0.6 && e <= 0.5) return rule;
      return gl ? sheen : card;
    };
    turn(Rz(-0.25 - 0.18 * Math.sin(a + 0.8)), [0, 0, 0], [0, 0, 1.6 * Math.abs(Math.sin(a))], () => {
      turn(Ry(0.11 * Math.sin(a)), [0, 0, 2], [0, 0, 0], () => {
        bold(() => prism("y", -2.6, 2.2, [[-19.5, 4], [-18.3, 1.2], [-15.5, 0], [15.5, 0], [18.3, 1.2], [19.5, 4], [19.5, 51], [18.3, 53.8], [15.5, 55], [-15.5, 55], [-18.3, 53.8], [-19.5, 51]], card, face));
        const p = scr([-10, 2, 31]);
        twinkle(t, 30, p[0], p[1], hx("#c9c2ff"));
      });
    });
    twinkle(t, 9, 68, 24, hx("#c9c2ff"));
    twinkle(t, 22, 12, 30);
    twinkle(t, 41, 66, 58);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_card_club_ace_iso;
},
function(){
const play_dice_red_clear_iso = (() => {
  // 赤い透明サイコロ　12fps・36コマ（2:1アイソメトリック立体）
  const size = 80, N = 36;
  // 画面の1点ごとに視線(1,1,1)を飛ばし、いちばん手前の立体の面の向きで明暗を決める
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const cache = [];
  let OX = 40, OY = 55, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  // 5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 18, 66], L = [255, 249, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function tones(s) { return s.split(" ").map(h => hx("#" + h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  // 回転と平行移動
  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }

  let prims = [], marks = [], sparks = [], M = I3, T = [0, 0, 0], nid = 0, gid = 0, strong = 0, gloss = 0;
  function world(p) { const q = ap(M, p); return [q[0] + T[0], q[1] + T[1], q[2] + T[2]]; }
  // pivot を中心に m で回し move だけ動かした中で fn を描く
  function turn(m, pivot, move, fn) {
    const M0 = M, T0 = T, q = ap(m, pivot);
    T = world([pivot[0] - q[0] + move[0], pivot[1] - q[1] + move[1], pivot[2] - q[2] + move[2]]);
    M = mul(M0, m);
    fn();
    M = M0; T = T0;
  }
  // 同じ部品（内側に境目の線を出さない）
  function grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; }
  // 重なりに輪郭線を出す部品
  function bold(fn) { const s = strong; strong = 1; fn(); strong = s; }
  function shine(v, fn) { const g = gloss; gloss = v; fn(); gloss = g; }
  function scr(p) { const w = world(p); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }

  function push(o, x0, y0, x1, y1, near) {
    o.M = M; o.T = T; o.id = gid || ++nid; o.hard = strong; o.gloss = gloss;
    o.bb = [Math.max(2, Math.floor(x0) - 1), Math.max(2, Math.floor(y0) - 1), Math.min(size - 3, Math.ceil(x1)), Math.min(size - 3, Math.ceil(y1))];
    o.near = near + 1;
    prims.push(o);
  }
  function addPts(o, pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, near = -1e9;
    for (const p of pts) {
      const w = world(p), sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      near = Math.max(near, w[0] + w[1] + w[2]);
    }
    push(o, x0, y0, x1, y1, near);
  }
  // 直方体：中心と半分の大きさ
  function box(c, h, mat, pat) {
    const pl = [1, 0, 0, c[0] + h[0], -1, 0, 0, h[0] - c[0], 0, 1, 0, c[1] + h[1], 0, -1, 0, h[1] - c[1], 0, 0, 1, c[2] + h[2], 0, 0, -1, h[2] - c[2]];
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([c[0] + (i & 1 ? h[0] : -h[0]), c[1] + (i & 2 ? h[1] : -h[1]), c[2] + (i & 4 ? h[2] : -h[2])]);
    addPts({ k: 0, pl, mat, pat }, pts);
  }
  // 平面の集まりでできた凸立体
  function solid(pl, pts, mat, pat) { addPts({ k: 0, pl: [].concat(...pl), mat, pat }, pts); }
  // 頂点と面の番号から作る凸立体
  function hull(v, faces, mat, pat) {
    const mid = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length);
    const pl = faces.map(f => {
      const a = v[f[0]], b = v[f[1]], c = v[f[2]];
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.hypot(n[0], n[1], n[2]);
      n = [n[0] / l, n[1] / l, n[2] / l];
      let d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      if (n[0] * mid[0] + n[1] * mid[1] + n[2] * mid[2] > d) { n = [-n[0], -n[1], -n[2]]; d = -d; }
      return [n[0], n[1], n[2], d];
    });
    solid(pl, v, mat, pat);
  }
  // 凸多角形の柱。ax は厚みの軸（pts は残り2軸：z なら xy、y なら xz、x なら yz）
  function prism(ax, u0, u1, pts, mat, pat) {
    const iu = ax === "z" ? 2 : ax === "y" ? 1 : 0, ia = iu === 0 ? 1 : 0, ib = iu === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pl = [], v = [], dir = area > 0 ? 1 : -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a = dir * (q[1] - p[1]) / l, b = -dir * (q[0] - p[0]) / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[ia] = a; n[ib] = b; pl.push(n);
      for (const u of [u0, u1]) { const w = [0, 0, 0]; w[ia] = p[0]; w[ib] = p[1]; w[iu] = u; v.push(w); }
    }
    const top = [0, 0, 0, u1], bot = [0, 0, 0, -u0];
    top[iu] = 1; bot[iu] = -1; pl.push(top, bot);
    solid(pl, v, mat, pat);
  }
  function ring2(cu, cv, ru, rv, n = 20) {
    const p = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]); }
    return p;
  }
  // 楕円体。cuts は [a,b,c,d]（ax+by+cz<=d の側だけ残す）
  function ell(c, e, mat, pat, cuts) {
    const o = { k: 2, c, e, mat, pat, cuts };
    const m = M, w = world(c);
    const ext = (a, b, d) => Math.hypot((m[0] * a + m[3] * b + m[6] * d) * e[0], (m[1] * a + m[4] * b + m[7] * d) * e[1], (m[2] * a + m[5] * b + m[8] * d) * e[2]);
    const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
    const hw = K * ext(1, -1, 0), hh = K * ext(0.5, 0.5, -1);
    let x0 = sx - hw, y0 = sy - hh, x1 = sx + hw, y1 = sy + hh;
    if (cuts) {
      const lo = [c[0] - e[0], c[1] - e[1], c[2] - e[2]], hi = [c[0] + e[0], c[1] + e[1], c[2] + e[2]];
      for (const q of cuts) {
        const i = q[0] ? 0 : q[1] ? 1 : 2;
        if ((q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) !== 1) continue;
        if (q[i] > 0) hi[i] = Math.min(hi[i], q[3] / q[i]); else lo[i] = Math.max(lo[i], q[3] / q[i]);
      }
      let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9;
      for (let i = 0; i < 8; i++) {
        const v = world([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
        const px = OX + K * (v[0] - v[1]), py = OY + K * ((v[0] + v[1]) * 0.5 - v[2]);
        a0 = Math.min(a0, px); a1 = Math.max(a1, px); b0 = Math.min(b0, py); b1 = Math.max(b1, py);
      }
      x0 = Math.max(x0, a0); y0 = Math.max(y0, b0); x1 = Math.min(x1, a1); y1 = Math.min(y1, b1);
    }
    push(o, x0, y0, x1, y1, w[0] + w[1] + w[2] + ext(1, 1, 1));
  }
  function ball(c, r, mat, pat) { ell(c, [r, r, r], mat, pat); }
  // p から q へ伸びる丸棒・円すい台（模様の座標は z が軸方向）
  function rod(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], h = Math.hypot(d[0], d[1], d[2]);
    const w = [d[0] / h, d[1] / h, d[2] / h], a = Math.abs(w[2]) > 0.99 ? [1, 0, 0] : [0, 0, 1];
    let u = [a[1] * w[2] - a[2] * w[1], a[2] * w[0] - a[0] * w[2], a[0] * w[1] - a[1] * w[0]];
    const l = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / l, u[1] / l, u[2] / l];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const M0 = M, T0 = T;
    T = world(p); M = mul(M0, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]]);
    const R = Math.max(r0, r1), pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? R : -R, i & 2 ? R : -R, i & 4 ? h : 0]);
    addPts({ k: 1, q: [h, r0, (r1 - r0) / h], mat, pat }, pts);
    M = M0; T = T0;
  }
  // 回転体。prof は [高さ, 半径] の列
  function lathe(x, y, prof, mat, pat) {
    grp(() => {
      for (let i = 1; i < prof.length; i++) {
        const z0 = prof[i - 1][0], z1 = prof[i][0];
        rod([x, y, z0], [x, y, z1], prof[i - 1][1], prof[i][1], mat, pat && ((a, b, c, cut, nx, ny, nz) => pat(a, b, c + z0, cut, nx, ny, nz)));
      }
    });
  }
  // 輪。ax は輪の軸
  function torus(c, R, r, ax, mat, n = 40) {
    grp(() => {
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R;
        ball(ax === "z" ? [c[0] + u, c[1] + v, c[2]] : ax === "y" ? [c[0] + u, c[1], c[2] + v] : [c[0], c[1] + u, c[2] + v], r, mat);
      }
    });
  }

  // 表面に貼るドット・線（手前の部品に隠れる）
  function stamp(p, rows, pal, tol = 3) { const s = scr(p); marks.push([0, s, rows, pal, tol]); }
  function line(p, q, c, tol = 2.5, c2 = 0) { marks.push([1, scr(p), scr(q), c, tol, c2]); }
  function path(pts, c, tol, c2) { for (let i = 1; i < pts.length; i++) line(pts[i - 1], pts[i], c, tol, c2); }
  // 画面に直接置く光や粒
  function spark(x, y, r, c = WHITE) { sparks.push([x, y, r, c]); }
  function twinkle(f, at, x, y, c = hx("#ffd447"), every = N) {
    const t = ((f - at) % every + every) % every;
    if (t < 8) spark(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function dots(x, y, rows, pal) { marks.push([2, x, y, rows, pal]); }

  let hs = 0, nx = 0, ny = 0, nz = 0, cut = false;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    cut = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - P[i] * ox - P[i + 1] * oy - P[i + 2] * oz;
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; nx = P[bi]; ny = P[bi + 1]; nz = P[bi + 2];
    } else if (p.k === 1) {
      const h = p.q[0], r0 = p.q[1], kk = p.q[2], w0 = r0 + kk * oz;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ox * dx + oy * dy - kk * dz * w0, C = ox * ox + oy * oy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = -oz / dz; zb = (h - oz) / dz;
        if (za > zb) { const t = za; za = zb; zb = t; }
      } else if (oz < 0 || oz > h) return false;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; nx = 0; ny = 0; nz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ox + hs * dx, y = oy + hs * dy, r = w0 + kk * hs * dz, l = Math.hypot(x, y, kk * r) || 1;
        nx = x / l; ny = y / l; nz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      hs = (-B + sq) / A;
      nx = (x + hs * ex) / e[0]; ny = (y + hs * ey) / e[1]; nz = (z + hs * ez) / e[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      if (p.cuts) {
        let lo = (-B - sq) / A;
        for (const q of p.cuts) {
          const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - q[0] * ox - q[1] * oy - q[2] * oz;
          if (den > 1e-9) { const v = num / den; if (v < hs) { hs = v; cut = true; const m = Math.hypot(q[0], q[1], q[2]); nx = q[0] / m; ny = q[1] / m; nz = q[2] / m; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) return false;
        }
        if (hs < lo) return false;
      }
    }
    return true;
  }

  // 光は左手前の上から：上面＝明、左面＝中、右面＝暗
  const LX = -0.26, LY = 0.51, LZ = 0.82;
  function render(t) {
    prims = []; marks = []; sparks = []; M = I3; T = [0, 0, 0]; nid = 0; gid = 0; strong = 0; gloss = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    prims.sort((a, b) => b.near - a.near);
    const hl = Math.hypot(LX + 0.577, LY + 0.577, LZ + 0.577);
    const gx = (LX + 0.577) / hl, gy = (LY + 0.577) / hl, gz = (LZ + 0.577) / hl;
    for (const p of prims) {
      const m = p.M, tr = p.T, bb = p.bb;
      const dx = m[0] + m[3] + m[6], dy = m[1] + m[4] + m[7], dz = m[2] + m[5] + m[8];
      for (let y = bb[1]; y <= bb[3]; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = bb[0]; x <= bb[2]; x++) {
          const i = y * size + x;
          if (dep[i] >= p.near) continue;
          const sx = (x + 0.5 - OX) / K;
          const ax = sy + sx * 0.5 - tr[0], ay = sy - sx * 0.5 - tr[1], az = -tr[2];
          const ox = m[0] * ax + m[3] * ay + m[6] * az, oy = m[1] * ax + m[4] * ay + m[7] * az, oz = m[2] * ax + m[5] * ay + m[8] * az;
          if (!hit(p, ox, oy, oz, dx, dy, dz)) continue;
          const depth = 2 * sy + 3 * hs;
          if (depth <= dep[i]) continue;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          let r = p.mat;
          if (p.pat) { r = p.pat(ox + hs * dx, oy + hs * dy, oz + hs * dz, cut, wx, wy, wz); if (!r) continue; }
          dep[i] = depth; oid[i] = p.id; hard[i] = p.hard;
          const l = wx * LX + wy * LY + wz * LZ;
          col[i] = r[l > 0.9 ? 4 : l > 0.64 ? 3 : l > 0.2 ? 2 : l > -0.22 ? 1 : 0];
          if (p.gloss && wx * gx + wy * gy + wz * gz > p.gloss) col[i] = WHITE;
          lin[i] = r[0];
        }
      }
    }
    // 部品の境目には手前側の濃い色、外周には輪郭線
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          let c = col[i];
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 7)) { c = lin[j]; break; }
          }
          buf[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; };
    const free = (x, y, d) => !col[y * size + x] || dep[y * size + x] <= d;
    for (const s of marks) {
      if (s[0] === 0) {
        const a = s[1], rows = s[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k], x = a[0] - (w >> 1) + k, y = a[1] - (h >> 1) + j;
          if (ch !== "." && col[y * size + x] && free(x, y, a[2] + s[4])) put(x, y, s[3][ch]);
        }
      } else if (s[0] === 1) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          const d = a[2] + (b[2] - a[2]) * k / n + s[4];
          if (!free(x, y, d)) continue;
          put(x, y, s[3]);
          if (s[5] && free(x, y + 1, d)) put(x, y + 1, s[5]);
        }
      } else {
        s[3].forEach((row, j) => {
          for (let k = 0; k < row.length; k++) if (row[k] !== ".") put(s[1] + k, s[2] + j, s[4][row[k]]);
        });
      }
    }
    for (const q of sparks) {
      const [x, y, r, c] = q;
      put(x, y, r ? WHITE : c);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHITE;
        put(x - k, y, v); put(x + k, y, v); put(x, y - k, v); put(x, y + k, v);
      }
      if (r > 1) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    }
    return buf.slice();
  }

  // 赤い透明サイコロ：角を落とした立方体。視線が抜ける奥の面の目と稜線を透かして描き、跳ねて一回転
  OX = 40; OY = 60;
  const H = 14.5;
  const ruby = tones("8a0c30 b31234 d81d40 f23c58 ff8c9c"), glow = tones("9c1236 c61a3c ea2e4c ff5a6c ffa4ae");
  const edge = tones("c0203c e03a50 ff6476 ff7c8a ff98a4"), ghost = tones("b83050 d24a66 f27486 ff9aa6 ffc4cc");
  const pipc = tones("cbb6d8 e6d8ee ffffff ffffff ffffff"), rim = tones("7c0a2c a00e32 bc1840 d83a58 f08090");
  const LAYOUT = {
    1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
    5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]]
  };
  const VALUE = [[5, 2], [4, 3], [6, 1]];
  function pip(p, axis, grow) {
    const value = VALUE[axis][p[axis] > 0 ? 1 : 0];
    const u = p[axis === 0 ? 1 : 0], v = p[axis === 2 ? 1 : 2], r = value === 1 ? 4.6 : 2.7;
    for (const [i, j] of LAYOUT[value]) {
      const d = Math.hypot(u - i * 6.8, v - j * 6.8);
      if (d < r + grow) return d;
    }
    return -1;
  }
  function solidCube() {
    const pl = [], s2 = Math.SQRT1_2, s3 = 1 / Math.sqrt(3);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const q = [0, 0, 0, H]; q[i] = s; pl.push(q); }
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) for (const s of [-1, 1]) for (const r of [-1, 1]) {
      const q = [0, 0, 0, (H * 2 - 3) * s2]; q[i] = s * s2; q[j] = r * s2; pl.push(q);
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pl.push([x * s3, y * s3, z * s3, (H * 3 - 6) * s3]);
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([i & 1 ? H : -H, i & 2 ? H : -H, i & 4 ? H : -H]);
    return [pl, pts];
  }
  const cube = solidCube();
  function build(t) {
    const u = Math.max(0, Math.min(1, (t - 7) / 21));
    const hop = 11 * 4 * u * (1 - u), spin = Math.PI * 2 * u * u * (3 - 2 * u);
    const sink = t === 28 ? -1.6 : t === 6 ? -1 : t === 5 || t === 29 ? -0.6 : 0;
    const d = [Math.cos(spin) + Math.sin(spin), Math.cos(spin) - Math.sin(spin), 1];
    const paint = (x, y, z) => {
      const p = [x, y, z], abs = p.map(Math.abs);
      const axis = abs[0] > abs[1] && abs[0] > abs[2] ? 0 : abs[1] > abs[2] ? 1 : 2;
      if (abs.filter(v => v > H - 2.1).length > 1) return edge;
      const front = pip(p, axis, 0);
      if (front >= 0) return pipc;
      if (pip(p, axis, 1.1) >= 0) return rim;
      let s = 1e9, far = 0;
      for (let i = 0; i < 3; i++) {
        if (Math.abs(d[i]) < 1e-6) continue;
        const k = d[i] > 0 ? (p[i] + H) / d[i] : (p[i] - H) / d[i];
        if (k < s) { s = k; far = i; }
      }
      const q = [x - s * d[0], y - s * d[1], z - s * d[2]];
      if (pip(q, far, -0.3) >= 0) return ghost;
      if (q.filter((v, i) => i !== far && Math.abs(v) > H - 1.3).length) return ghost;
      const streak = x - y + z * 1.2;
      if ((streak > -20 && streak < -16.5) && axis !== 2) return glow;
      return far === 2 ? glow : ruby;
    };
    turn(Rz(spin), [0, 0, 0], [0, 0, H + hop + sink], () => {
      shine(0.982, () => solid(cube[0], cube[1], ruby, paint));
    });
    if (t >= 28 && t < 33) {
      const k = t - 28;
      for (const [s, p] of [[-1, [-H + 5, H, 0]], [1, [H, -H + 5, 0]]]) {
        const q = scr(p);
        for (let j = 0; j < 3; j++) {
          spark(q[0] + s * (1 + (k >> 1) + j), q[1] + 4 + (j >> 1), 0, WHITE);
          spark(q[0] + s * (1 + (k >> 1) + j), q[1] - 1 - j, 0, hx("#ffb0bc"));
        }
      }
    }
    twinkle(t, 1, 24, 30, hx("#ff9aa8"));
    twinkle(t, 15, 66, 17, hx("#ff9aa8"));
    twinkle(t, 19, 14, 22);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dice_red_clear_iso;
}
]);
