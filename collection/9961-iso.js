window.pixelBatch("9961-iso",[
function(){
const sport_baseball_helmet_iso = (() => {
  // 青い野球ヘルメット　12fps・36コマ（2:1アイソメトリック立体）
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

  // 打者用ヘルメット：後頭部まで覆う丸い殻＋手前の耳ガード＋前へ伸びるつば
  OX = 36; OY = 58;
  const blue = ramp("#1d6ae6", 0.6), lit = tones("2a62c4 4a8df0 86c0ff c4e4ff ffffff"), rim = ramp("#1547a8", 0.6);
  const lining = tones("120f2a 1a1840 262659 343872 474d8c"), pad = flat("#3d4684"), hole = flat("#0e0b20");
  function build(t) {
    const a = t / N * Math.PI * 2, sweep = -42 + t * 3.4;
    const paint = (x, y, z) => {
      const d = x * 0.72 - y * 0.38 + z * 0.56 - sweep;
      return (d > -2 && d < 0.8) || (d > 2.8 && d < 3.9) ? lit : blue;
    };
    const shell = (x, y, z, cut) => {
      if (cut) {
        const q = (x / 22) ** 2 + (y / 21) ** 2 + ((z - 18) / 21) ** 2;
        if (q > 0.82) return rim;
        return Math.abs(Math.abs(y) - 9) < 3 && z > 10 && z < 15 ? pad : lining;
      }
      if (z > 30 && ((x - 1) / 7.5) ** 2 + ((Math.abs(y) - 7.5) / 2.1) ** 2 < 1) return hole;
      return paint(x, y, z);
    };
    turn(mul(Rz(0.18 + 0.12 * Math.sin(a + 1.2)), Ry(-0.24)), [0, 0, 18], [0, 0, 1.6 * Math.sin(a)], () => {
      const c = [0, 0, 18], e = [22, 21, 21];
      shine(0.988, () => grp(() => {
        ell(c, e, blue, shell, [[0, 0, -1, -17]]);
        ell(c, e, blue, shell, [[1, 0, 0, -1], [0, 0, -1, -8], [0, 0, 1, 17.5]]);
      }));
      bold(() => ell(c, [22.4, 21.4, 21.2], blue, (x, y, z, cut) => cut ? rim : x > 6.8 || z < 2.4 ? lit : paint(x, y, z),
        [[0, -1, 0, -10], [1, 0, 0, 9], [-1, 0, 0, 11], [0, 0, -1, -1], [0, 0, 1, 18], [1, 0, -1, 4], [-1, 0, -1, 2]]));
      bold(() => rod([-1, 17, 11], [-1, 22, 11], 5.6, 4.8, rim, (x, y, z) => {
        const d = Math.hypot(x, y);
        return z > 4 && d < 2.5 ? hole : z > 4 && d < 3.5 ? lining : lit;
      }));
      turn(Ry(0.08), [12, 0, 18], [0, 0, 0], () => {
        bold(() => prism("z", 16.8, 19.6, [[11, -18], [24, -15], [33, -8], [35.5, 1], [32, 10], [23, 17], [10, 20], [8, 0]], blue,
          (x, y, z, cut, wx, wy, wz) => wz < 0.5 ? rim : x > 32.4 ? lit : paint(x, y, z)));
      });
    });
    twinkle(t, 8, 17, 17);
    twinkle(t, 24, 64, 24, hx("#8cc4ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_baseball_helmet_iso;
},
function(){
const sport_soccer_shoes_iso = (() => {
  // 青いサッカー靴　12fps・24コマ（2:1アイソメトリック立体）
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

  // スパイク靴2足：丸いスタッド・底板・つま先と甲とかかとの立体を組み、交互に弾ませる
  OX = 42; OY = 47;
  const lime = ramp("#8fe31c", 0.55), blue = ramp("#1e62e0", 0.55), navy = ramp("#1a2c74", 0.5);
  const plate = ramp("#e6ecfb", 0.35), stud = ramp("#8d97c4", 0.55), inside = flat("#1a1030");
  const LACE = hx("#ffffff"), LACE2 = hx("#5a5f8c"), dust = { W: hx("#ffffff"), D: hx("#9aa2c4") };
  function upper(x, y, z) {
    const o = ((x + 9.5) / 5) ** 2 + (y / 4) ** 2;
    if (z > 10.5 && o < 1) return inside;
    if (z > 10.5 && o < 1.65) return navy;
    if (x < -11) return blue;
    const s = x - z * 1.15;
    if ((s > -12 && s < -8.6) || (s > -5.6 && s < -2.4) || x > 16) return blue;
    return lime;
  }
  function top(x, y) {
    const a = 1 - ((x + 2) / 12) ** 2 - (y / 7.2) ** 2, b = 1 - ((x - 9) / 11) ** 2 - (y / 7) ** 2;
    return 3 + Math.max(a > 0 ? 10 * Math.sqrt(a) : 0, b > 0 ? 6.5 * Math.sqrt(b) : 0);
  }
  function shoe(at, lift) {
    turn(Ry(-0.02 * lift), [0, 0, 3], [at[0], at[1], lift], () => {
      for (const x of [-12.5, -6, 6, 13]) for (const y of [-4.6, 4.6]) rod([x, y, -6.4], [x, y, 0.5], 1.4, 2.5, stud);
      bold(() => prism("z", 0, 3.2, [[-17.5, -4], [-14, -7.4], [6, -8.4], [15, -7.4], [20.6, -3], [20.6, 2], [16, 6.4], [6, 8.4], [-14, 7.4], [-17.5, 4]], plate,
        (x, y, z) => z > 1.7 ? plate : blue));
      bold(() => grp(() => {
        const low = [[0, 0, -1, -3]];
        ell([9, 0, 3], [11.2, 7.2, 6.5], lime, upper, low);
        ell([-2, 0, 3], [12, 7.2, 10], lime, upper, low);
        ell([-11, 0, 4], [6.6, 6.8, 10.6], lime, upper, [[0, 0, -1, -3]]);
      }));
      for (let k = 0; k < 4; k++) {
        const x = -2.5 + 3.4 * k;
        line([x, -3.2, top(x, -3.2) + 0.8], [x + 2, 3.2, top(x + 2, 3.2) + 0.8], LACE, 3.5, LACE2);
      }
    });
  }
  function build(t) {
    const s = Math.sin(t / N * Math.PI * 2);
    shoe([-3, -11], 8 * Math.max(0, s));
    shoe([3, 11], 8 * Math.max(0, -s));
    for (const [at, land] of [[[-3, -11], 12], [[3, 11], 0]]) {
      const d = (t - land + N) % N;
      if (d > 3) continue;
      const p = scr([at[0] - 19, at[1] + 2, -2]);
      dots(p[0] - 2 - d * 2, p[1] - 1 - (d >> 1), d < 2 ? [".WW.", "WWWW", ".DD."] : ["W..W", ".D..", "...D"], dust);
      const q = scr([at[0] + 2, at[1] + 11, -5]);
      dots(q[0] - 3 - d, q[1] + (d >> 1), d < 2 ? ["WW", "DD"] : ["W.", ".D"], dust);
    }
    twinkle(t, 4, 66, 22);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_soccer_shoes_iso;
},
function(){
const sport_badminton_birdie_iso = (() => {
  // 白い羽根シャトル　12fps・24コマ（2:1アイソメトリック立体）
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

  // シャトルコック：丸いコルク・緑の帯・14枚の羽根を円すい状に立て、右上へ傾けて飛ばす
  OX = 22; OY = 63;
  const feather = tones("8a86b0 b6b5d4 e2e4f2 f5f6fc ffffff"), quill = tones("6f6a96 9794bc bfbdda d9d8ec ffffff");
  const cork = ramp("#f2e4c4", 0.45), band = ramp("#2fae6a", 0.55);
  const THREAD = hx("#ffffff"), THREAD2 = hx("#7d7aa6"), wind = { W: hx("#ffffff"), D: hx("#8f97bd") };
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function build(t) {
    const a = t / N * Math.PI * 2;
    const u = norm([0.34 + 0.05 * Math.sin(a), -0.5, 0.8]), e1 = norm(cross([0, 0, 1], u)), e2 = cross(u, e1);
    const axis = [e1[0], e2[0], u[0], e1[1], e2[1], u[1], e1[2], e2[2], u[2]];
    turn(axis, [0, 0, 0], [1.6 * Math.cos(a), 0, 3 * Math.sin(a)], () => {
      shine(0.985, () => ell([0, 0, 9.5], [9.6, 9.6, 10], cork, null, [[0, 0, 1, 9.5]]));
      bold(() => rod([0, 0, 9], [0, 0, 13.4], 9.9, 9.9, band, (x, y, z) => z > 1.5 && z < 2.9 ? flat("#d9f5c8") : band));
      for (let k = 0; k < 14; k++) {
        const th = k / 14 * Math.PI * 2 + t / N * Math.PI * 2 / 14;
        const er = [Math.cos(th), Math.sin(th), 0], et = [-er[1], er[0], 0];
        const p0 = [er[0] * 7.2, er[1] * 7.2, 12.4], p1 = [er[0] * 19, er[1] * 19, 40];
        const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], L = Math.hypot(d[0], d[1], d[2]), s = norm(d), n = cross(et, s);
        turn([et[0], s[0], n[0], et[1], s[1], n[1], et[2], s[2], n[2]], [0, 0, 0], p0, () => {
          bold(() => prism("z", -0.6, 0.6, [[-0.9, 0], [0.9, 0], [4.3, L * 0.76], [3.8, L * 0.93], [0, L * 1.03], [-3.8, L * 0.93], [-4.3, L * 0.76]], feather,
            (x, y) => Math.abs(x) < 0.75 || (y > L * 0.3 && ((y - Math.abs(x) * 1.6) % 6 + 6) % 6 < 1) ? quill : feather));
        });
      }
      for (const z of [19, 26]) {
        const r = 7.2 + 11.8 * (z - 12.4) / 27.6 + 0.9, pts = [];
        for (let i = 0; i <= 28; i++) pts.push([Math.cos(i / 28 * Math.PI * 2) * r, Math.sin(i / 28 * Math.PI * 2) * r, z]);
        path(pts, THREAD, 1.2, THREAD2);
      }
    });
    const s = t % 12;
    for (const [x, y, ph] of [[50, 54, 0], [58, 47, 4], [44, 63, 8]]) {
      const m = (s + ph) % 12;
      if (m < 8) dots(x + (m >> 1), y + (m >> 2), m < 5 ? ["...WW", ".WWD.", "DD..."] : ["..W", "D.."], wind);
    }
    twinkle(t, 3, 16, 24, hx("#ffd447"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_badminton_birdie_iso;
},
function(){
const sport_table_tennis_ball_iso = (() => {
  // 卓球の白球と網　12fps・24コマ（2:1アイソメトリック立体）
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

  // 卓球：青ラバーのラケットを寝かせ、奥に網、ラケットの上で白球が弾む
  OX = 43; OY = 49; K = 0.87;
  const rubber = ramp("#1f6fe8", 0.55), shade = ramp("#123f98", 0.5), wood = ramp("#d09452", 0.55), grip = ramp("#5a2c36", 0.5);
  const rim = tones("100d1c 191528 29233c 423b5e 6d6796"), post = ramp("#2563d8", 0.55), tape = ramp("#f2f4ff", 0.35);
  const ping = tones("8d8cb6 c4c6e0 eef0fa ffffff ffffff"), seam = tones("6d6c9a 9a9cc2 c3c6e2 d8daf0 eef0ff");
  const NET = hx("#6a72a6"), NET2 = hx("#c3c9e6"), hitc = hx("#ffd447");
  function build(t) {
    const u = t / N, h = 4 * u * (1 - u), near = Math.min(t, N - t), dip = Math.max(0, 1 - near / 4);
    const sq = near === 0 ? [8.6, 5.6] : near === 1 ? [7.8, 6.4] : near < 4 ? [6.6, 7.6] : [7.2, 7.2];
    const bx = -2, by = 1, bz = 3.5 + sq[1] + 22 * h - 1.5 * dip;
    for (const y of [-16, 16]) {
      rod([-21, y, -3], [-21, y, 20], 2, 2, post);
      ball([-21, y, 20], 2.6, post);
      box([-21, y, -2.5], [3.5, 3, 1.6], post);
    }
    bold(() => box([-21, 0, 16.6], [0.8, 16, 1.9], tape));
    for (const z of [1.5, 6, 10.5]) line([-21, -15, z], [-21, 15, z], NET, 1.5, NET2);
    for (let y = -11; y <= 11; y += 5.5) line([-21, y, -0.5], [-21, y, 15], NET, 1.5);
    turn(Ry(0.07 * dip), [0, 0, 0], [0, 0, -1.5 * dip], () => {
      bold(() => prism("z", 0, 3.6, ring2(0, 0, 17.5, 15.5, 30), wood, (x, y, z, cut, wx, wy, wz) => {
        if (wz < 0.5) return z > 2.2 ? rim : wood;
        const q = (x / 17.5) ** 2 + (y / 15.5) ** 2;
        if (q > 0.84) return rim;
        const r = 7.6 - 2.6 * h;
        if ((x - bx - 1) ** 2 + (y - by - 1) ** 2 < r * r) return shade;
        return ((x | 0) + (y | 0) * 3) % 7 === 0 && q < 0.6 ? shade : rubber;
      }));
      grp(() => {
        prism("z", 0, 3.6, [[13, -8], [18.5, -3.6], [18.5, 3.6], [13, 8]], wood);
        box([23, 0, 1.8], [7.5, 3.6, 2.2], wood, (x) => ((x * 0.5 | 0) % 3 === 0 && x > 19) ? grip : wood);
        box([31, 0, 1.8], [1.4, 4.2, 2.6], grip);
      });
    });
    const spin = a => Math.abs(a) < 0.1;
    shine(0.975, () => ell([bx, by, bz], [sq[0], sq[0], sq[1]], ping,
      (x, y, z, cut, wx, wy, wz) => spin(wx * Math.cos(u * Math.PI * 2) * 0.8 + wz * Math.sin(u * Math.PI * 2) + wy * 0.25) ? seam : ping));
    if (near < 4) {
      const p = scr([bx, by, 4]);
      for (const s of [-1, 1]) {
        const k = near;
        line([bx + s * (9 + k), by - s * (9 + k), 5], [bx + s * (12 + k), by - s * (12 + k), 7 + k], hitc, 40);
        spark(p[0] + s * (14 + k), p[1] - 6 - k, 0, hitc);
      }
    } else if (h > 0.25 && h < 0.85) {
      const p = scr([bx, by, bz]);
      const dir = t < N / 2 ? 1 : -1;
      for (const s of [-4, 4]) for (let k = 0; k < 4; k++) spark(p[0] + s, p[1] + dir * (10 + k), 0, NET2);
    }
    twinkle(t, 12, 62, 20);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_table_tennis_ball_iso;
},
function(){
const sport_basket_ring_iso = (() => {
  // 赤いバスケリング　12fps・24コマ（2:1アイソメトリック立体）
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

  // バスケゴール：厚みのある白いボード、手前に張り出す橙のリング、揺れる白いネット
  OX = 32; OY = 71; K = 0.95;
  const frame = ramp("#8e98c6", 0.5), board = tones("9aa0c6 c9d0e8 edf0fb ffffff ffffff"), sheen = tones("86a8d8 a8c8f0 cbe2ff e4f0ff ffffff");
  const red = ramp("#e0302c", 0.55), orange = ramp("#ff7416", 0.5), iron = ramp("#a82a24", 0.5);
  const CORD = hx("#ffffff"), CORD2 = hx("#7b80ae");
  function build(t) {
    const a = t / N * Math.PI * 2, sw = 3.6 * Math.sin(a), puff = 1.6 * Math.max(0, Math.cos(a)), sweep = -20 + t * 4.5;
    bold(() => box([0, -13, 33], [23, 2, 17], frame, (x, y, z, cut, wx, wy) => {
      if (wy < 0.5) return frame;
      if (Math.abs(x) > 20.4 || z > 47.4 || z < 18.6) return frame;
      const ix = Math.abs(x), iz = z - 29.5;
      if (ix < 11 && Math.abs(iz) < 8.5 && (ix > 8.4 || Math.abs(iz) > 5.9)) return red;
      const d = x + z * 0.8 - sweep;
      return (d > 0 && d < 4) || (d > 6 && d < 7.5) ? sheen : board;
    }));
    for (const x of [-19, 19]) for (const z of [21, 45]) stamp([x, -10.8, z], ["DW", "DD"], { D: hx("#4d517c"), W: hx("#ffffff") });
    bold(() => box([0, -9, 20.5], [5.5, 3.2, 3], iron));
    const N2 = 10, node = (i, r, z, ox, oy) => {
      const th = i / N2 * Math.PI * 2;
      return [Math.cos(th) * r + ox, 2 + Math.sin(th) * r + oy, z];
    };
    for (let i = 0; i < N2; i++) {
      for (const s of [-1, 1]) {
        path([node(i, 10.8, 20, 0, 0), node(i + s * 0.9, 8.6 + puff * 0.5, 12, sw * 0.4, -sw * 0.2), node(i + s * 1.8, 7 + puff, 3 + puff * 0.4, sw, -sw * 0.5)], CORD, 5, CORD2);
      }
    }
    const low = [];
    for (let i = 0; i <= 20; i++) low.push(node(i / 2, 7 + puff, 3 + puff * 0.4, sw, -sw * 0.5));
    path(low, CORD, 5, CORD2);
    bold(() => shine(0.96, () => torus([0, 2, 21], 11.4, 1.9, "z", orange, 44)));
    const glint = i => scr(node(i, 11.4, 23, 0, 0));
    for (const [i, at] of [[3.6, 2], [1, 10], [5.2, 17]]) {
      const p = glint(i);
      twinkle(t, at, p[0], p[1] - 1);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_basket_ring_iso;
},
function(){
const sport_running_medal_iso = (() => {
  // 銀メダルと青リボン　12fps・48コマ（2:1アイソメトリック立体）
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

  // 銀メダル：厚い円盤に縁と星の浮き彫り、V字の青リボンで吊って振り子のように揺らす
  OX = 40; OY = 56; K = 0.9;
  const silver = tones("5c6084 8a90b4 bcc3dc dfe4f4 ffffff"), pale = tones("7c80a4 aab0d0 d6dcee f0f3fc ffffff");
  const white = flat("#ffffff"), dim = tones("52567a 767ca4 a4abc8 c6cce2 eef0fa");
  const groove = tones("44466a 63678e 888eb2 a8aece d0d5ea"), ribbon = ramp("#1f63e0", 0.55), stripe = ramp("#cfe6ff", 0.3), side = ramp("#1a46a8", 0.55);
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 4.4 : 10.2;
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  function star(x, z) {
    if (x * x + z * z > 105) return false;
    let inside = false;
    for (let i = 0, j = 9; i < 10; j = i++) {
      if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    }
    return inside;
  }
  function build(t) {
    const a = t / N * Math.PI * 2, sweep = -34 + (t % 24) * 3;
    const face = (x, y, z, cut, wx, wy) => {
      if (y < 2.4) return silver;
      const r = Math.hypot(x, z), d = x - z * 0.9 - sweep;
      const gl = d > -2.2 && d < 1.2;
      if (r > 14.2) return gl ? pale : silver;
      if (r > 12.4) return groove;
      if (star(x, z - 0.6)) return gl || x - z * 0.5 < 0.5 ? white : pale;
      if (star(x - 1.5, z + 1)) return groove;
      if (gl) return pale;
      return x - z < -9 ? pale : x - z > 10 ? dim : silver;
    };
    turn(Rz(-0.36 + 0.14 * Math.sin(a + 1.6)), [0, 0, 48], [0, 0, 0], () => {
      turn(Ry(0.13 * Math.sin(a)), [0, 0, 48], [0, 0, 0], () => {
        bold(() => prism("y", -1.8, -0.4, [[-4.5, 22], [3.5, 22], [19, 48], [8, 48]], side,
          (x, y, z) => Math.abs(x - (-0.5 + 14 * (z - 22) / 26)) < 1.5 ? stripe : side));
        bold(() => prism("y", 0.6, 2.2, [[-3.5, 22], [4.5, 22], [-8, 48], [-19, 48]], ribbon,
          (x, y, z) => Math.abs(x - (0.5 - 14 * (z - 22) / 26)) < 1.5 ? stripe : ribbon));
        bold(() => box([0, 0.4, 22.4], [5.4, 2.6, 1.7], silver));
        bold(() => torus([0, 0, 19], 3.4, 1.4, "y", silver, 22));
        shine(0.99, () => bold(() => prism("y", -2.6, 2.6, ring2(0, 0, 17.2, 17.2, 34), silver, face)));
        const p = scr([-9, 3, 9]), q = scr([11, 3, -7]);
        twinkle(t, 6, p[0], p[1], hx("#8fd0ff"));
        twinkle(t, 28, q[0], q[1], hx("#8fd0ff"));
      });
    });
    twinkle(t, 18, 64, 42);
    twinkle(t, 40, 15, 53);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_running_medal_iso;
},
function(){
const sport_water_bottle_sport_iso = (() => {
  // スポーツスクイズ瓶　12fps・24コマ（2:1アイソメトリック立体）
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

  // スクイズボトル：くびれのある回転体と白い飲み口。軽く弾み、周りで水滴が光る
  OX = 40; OY = 66; K = 0.88;
  const body = ramp("#1e8ef0", 0.55), gl = tones("3a8ad8 62b4fa a6dcff d8f0ff ffffff"), grip = ramp("#1566c0", 0.55);
  const white = tones("8486ae b8bcd8 eaedf8 ffffff ffffff"), navy = ramp("#22408c", 0.5), drop = tones("2478c8 3a9ae8 63c0ff a8e0ff ffffff");
  function build(t) {
    const u = t / N, hop = 5 * 4 * u * (1 - u), near = Math.min(t, N - t), sq = near === 0 ? 0.93 : near === 1 ? 0.96 : near < 5 ? 1.02 : 1;
    const paint = (x, y, z, cut, wx, wy) => {
      const ang = Math.atan2(y, x), h = z / sq, w = 1.8 * Math.sin(ang * 5 + u * Math.PI * 2);
      const az = Math.atan2(wy, wx), shineBar = az > 1.7 && az < 2.0;
      if (h > 7 + w && h < 13.5 + w) return white;
      if (h > 15.2 + w && h < 16.8 + w) return white;
      if (h > 22 && h < 28 && ((h - 22) % 2.6) < 1) return grip;
      return shineBar ? gl : body;
    };
    turn(Ry(0.05 * Math.sin(u * Math.PI * 2)), [0, 0, 0], [0, 0, hop], () => {
      const s = (p) => p.map(([z, r]) => [z * sq, r * (2 - sq)]);
      lathe(0, 0, s([[0, 11.5], [2.6, 13.6], [18, 13.6], [22, 10.8], [28, 10.8], [32, 13.6], [40, 13.6], [45, 10.4], [47.5, 8]]), body, paint);
      bold(() => lathe(0, 0, s([[47, 9.6], [52.4, 9.6]]), white, (x, y) => (Math.floor(Math.atan2(y, x) * 7) & 1) ? white : tones("6a6c98 9a9ec4 ccd1e8 e8ebf8 ffffff")));
      bold(() => lathe(0, 0, s([[52.4, 6.4], [54.6, 5.4]]), white));
      bold(() => lathe(0, 0, s([[54.6, 3.6], [59, 3.2]]), white));
      bold(() => lathe(0, 0, s([[59, 4.2], [62, 3.2]]), navy));
    });
    const water = (c, k) => {
      const m = ((t + k) % N) / N, z = c[2] - m * 9, r = m < 0.15 ? 2.2 : 3;
      bold(() => grp(() => {
        ball([c[0], c[1], z], r, drop);
        rod([c[0], c[1], z + 0.6], [c[0], c[1], z + r * 2.3], r * 0.92, 0.25, drop);
      }));
      stamp([c[0] + 1, c[1] + 2, z + 1], ["W.", "WW"], { W: WHITE }, 8);
    };
    water([-18, 9, 39], 0);
    water([9, -20, 50], 9);
    water([19, -7, 24], 16);
    twinkle(t, 2, 30, 20, hx("#8fe0ff"));
    twinkle(t, 14, 61, 56, hx("#8fe0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_water_bottle_sport_iso;
},
function(){
const sport_gym_barbell_iso = (() => {
  // 黒いバーベル　12fps・36コマ（2:1アイソメトリック立体）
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

  // バーベル：銀のシャフトに黒い円盤を2枚ずつ。沈んでから力強く挙げて下ろす
  OX = 40; OY = 44; K = 0.95;
  const steel = tones("4d5174 7c82a6 b4bbd6 dde2f2 ffffff"), iron = tones("16121f 221d30 37314b 56507a 8f8ab8");
  const edge = tones("262037 3a3452 56507a 7d78a6 b9b5da"), groove = flat("#14101d");
  const GO = hx("#ffffff"), GO2 = hx("#8b93bc");
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function plate(r) {
    return (x, y, z) => {
      const d = Math.hypot(x, y);
      if (d < 3.8) return steel;
      if (d < 5) return groove;
      if (d > r - 2.2) return edge;
      if (d > r - 3.4) return groove;
      return iron;
    };
  }
  function build(t) {
    const up = ease((t - 7) / 9) - ease((t - 26) / 9), dipz = t < 7 ? -1.2 * Math.sin(Math.PI * t / 7) : 0;
    const shake = t >= 16 && t < 26 ? (t % 2 ? 0.5 : -0.3) : 0;
    const z = 12 * up + dipz + shake, flex = t > 8 && t < 16 ? 1.6 : t > 28 && t < 33 ? -1.2 : 0;
    grp(() => {
      rod([-14, 0, z], [0, 0, z], 2.3, 2.3, steel, (x, y, h) => h > 6 && h < 12 && (Math.floor(h * 1.5) & 1) ? edge : steel);
      rod([0, 0, z], [14, 0, z], 2.3, 2.3, steel, (x, y, h) => h > 2 && h < 8 && (Math.floor(h * 1.5) & 1) ? edge : steel);
    });
    for (const s of [-1, 1]) {
      const pz = z - flex;
      bold(() => rod([s * 11, 0, z - flex * 0.6], [s * 14, 0, z - flex * 0.7], 4.4, 4.4, steel));
      bold(() => shine(0.97, () => rod([s * 14, 0, pz], [s * 19, 0, pz], 15.5, 15.5, iron, plate(15.5))));
      bold(() => shine(0.97, () => rod([s * 20, 0, pz], [s * 24, 0, pz], 12, 12, iron, plate(12))));
      bold(() => rod([s * 24, 0, pz], [s * 27, 0, pz], 3, 3, steel));
    }
    if (t >= 9 && t < 17) {
      for (const [x, y] of [[-19, 8], [20, 8]]) {
        const p = scr([x, y, z - 18]);
        for (const dx of [-4, 0, 4]) for (let k = 0; k < 5 - Math.abs(dx) / 2; k++) spark(p[0] + dx, p[1] + k + (dx ? 1 : 0), 0, k < 2 ? GO : GO2);
      }
    }
    if (t >= 16 && t < 27) {
      const p = scr([0, 0, z]);
      for (const s of [-1, 0, 1]) {
        const k = (t % 3);
        for (let j = 0; j < 3; j++) spark(p[0] + s * (6 + j + k), p[1] - 9 - j * (s ? 1 : 2) - k, 0, hx("#ffd447"));
      }
    }
    twinkle(t, 17, 63, 14);
    twinkle(t, 30, 14, 40, hx("#8fd0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_gym_barbell_iso;
},
function(){
const toy_plush_panda_iso = (() => {
  // パンダぬいぐるみ　12fps・48コマ（2:1アイソメトリック立体）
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

  // パンダのぬいぐるみ：丸い胴と頭、黒い手足と耳、首元の赤リボン。首を傾げて手を振る
  OX = 40; OY = 59; K = 0.94;
  const fur = tones("8784b4 bab9da ecedf7 ffffff ffffff"), black = tones("17121f 231d30 38314a 55507a 7f7ab0");
  const pink = ramp("#f2a0b8", 0.4), red = ramp("#e5323e", 0.55), seam = tones("6f6ca0 9e9dc4 d2d3e8 e6e8f4 f4f5fc");
  function build(t) {
    const a = t / N * Math.PI * 2, wag = t / 12 * Math.PI * 2, blink = t >= 33 && t < 36;
    turn(Rz(1.0), [0, 0, 0], [0, 0, 0], () => {
      ball([-12.5, 0, 8], 4.2, fur);
      ell([0, 0, 14], [12.5, 13.4, 14], fur, (x, y, z) => z > 17.5 - x * 0.12 ? black : Math.abs(y) < 0.6 && x > 8 && z > 6 ? seam : fur);
      for (const s of [-1, 1]) {
        bold(() => ell([9, s * 10, 5], [10, 6, 5.6], black, (x, y, z) => {
          const u = (y - s * 10) / 3.4, v = (z - 5) / 3.2;
          if (x > 15 && u * u + v * v < 1) return pink;
          if (x > 14 && ((y - s * 10) ** 2 + (z - 9) ** 2) < 2.4) return pink;
          return black;
        }));
        const w = Math.sin(wag + (s > 0 ? 0 : Math.PI));
        const hand = [11, s * (15 + w), 19 + 4 * w];
        bold(() => grp(() => {
          rod([1, s * 10.5, 22], hand, 4.6, 3.8, black);
          ball(hand, 4.5, black);
        }));
      }
      turn(Rx(0.22 * Math.sin(a)), [2, 0, 26], [0, 0, 0], () => {
        const head = (x, y, z) => {
          if (x > 6) {
            for (const s of [-1, 1]) {
              const dy = y - s * 6.9, dz = z - 38, c = Math.cos(0.55), d = Math.sin(0.55) * s;
              const p = dy * c - dz * d, q = dy * d + dz * c;
              if ((p / 4.6) ** 2 + (q / 5.8) ** 2 < 1) return black;
              if (((y - s * 11.6) / 2.8) ** 2 + ((z - 32.5) / 1.9) ** 2 < 1) return pink;
            }
          }
          return Math.abs(y) < 0.55 && z > 41 ? seam : fur;
        };
        for (const s of [-1, 1]) bold(() => ball([0, s * 12.6, 47], 6, black));
        bold(() => ell([2, 0, 36], [13, 16.2, 13.4], fur, head));
        ell([12.4, 0, 33], [4.4, 7, 5], fur);
        bold(() => ell([16.8, 0, 34.8], [1.9, 3, 2.2], black));
        const K1 = hx("#17121f"), W = hx("#ffffff"), pal = { K: K1, W };
        for (const s of [-1, 1]) {
          stamp([15, s * 6.5, 38.8], blink ? [".W.", "W.W", "..."] : [".W.", "WWW", "WKW", ".W."], pal, 6);
        }
        line([17.2, 0, 33], [17, 0, 31.4], K1, 3);
        line([17, 0, 31.4], [16, 2.6, 31], K1, 3);
        line([17, 0, 31.4], [16, -2.6, 31], K1, 3);
      });
      bold(() => {
        prism("x", 12, 14.6, [[-1, 23], [-9.5, 27.5], [-9.5, 18.5]], red);
        prism("x", 12, 14.6, [[1, 23], [9.5, 27.5], [9.5, 18.5]], red);
        ell([14, 0, 23], [2.8, 3, 3], red);
      });
    });
    const H = { P: hx("#ff6f9c"), W: hx("#ffd0de") };
    const m = (t + 12) % 24;
    if (t >= 12 && m < 14) dots(61 + (m >> 2 & 1), 24 - (m >> 1), [".P.P.", "PWPPP", "PPPPP", ".PPP.", "..P.."], H);
    twinkle(t, 6, 14, 20);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_panda_iso;
},
function(){
const toy_plush_penguin_iso = (() => {
  // ペンギンぬいぐるみ　12fps・24コマ（2:1アイソメトリック立体）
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

  // 赤ちゃんペンギン：水色の丸い体に白い顔とおなか、黄色いマフラー。翼をぱたぱた弾む
  OX = 40; OY = 64; K = 0.96;
  const blue = ramp("#72c4f2", 0.5), white = tones("8c90c0 bcc4e4 eef2fc ffffff ffffff"), orange = ramp("#ff9a22", 0.5);
  const yellow = ramp("#ffc928", 0.5), knit = ramp("#ee9c14", 0.5), pink = ramp("#f59ab8", 0.4);
  function build(t) {
    const u = (t % 12) / 12, hop = 4.5 * Math.sin(Math.PI * u), sq = t % 12 === 0 ? 0.94 : t % 12 === 1 || t % 12 === 11 ? 0.97 : 1;
    const flap = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(t / 8 * Math.PI * 2));
    const body = (x, y, z) => {
      const h = z / sq;
      if (x > 3) {
        if ((y / 11.5) ** 2 + ((h - 14) / 13) ** 2 < 1) return white;
        for (const s of [-1, 1]) {
          if (((y - s * 10.4) / 2.7) ** 2 + ((h - 31.5) / 2) ** 2 < 1) return pink;
          if (((y - s * 5.2) / 7.4) ** 2 + ((h - 35.6) / 8.4) ** 2 < 1) return white;
        }
      }
      return blue;
    };
    turn(Rz(0.9), [0, 0, 0], [0, 0, 0], () => {
      for (const s of [-1, 1]) bold(() => ell([9.5, s * 8, 1.6 + hop * 0.5], [7, 4.6, 2.5], orange));
      turn(Rx(0.07 * Math.sin(t / N * Math.PI * 2)), [0, 0, 0], [0, 0, hop], () => {
        for (const s of [-1, 1]) {
          turn(Rx(s * flap), [0, s * 13, 26 * sq], [0, 0, 0], () => bold(() => ell([0, s * 15.2, 19 * sq], [4.6, 3.2, 8.5], blue)));
        }
        shine(0.992, () => grp(() => {
          ell([0, 0, 17 * sq], [15, 16.4, 16 * sq], blue, body);
          ell([1, 0, 34 * sq], [14, 15, 14 * sq], blue, body);
        }));
        grp(() => {
          rod([0, 0, 47 * sq], [-3, 2, 54 * sq], 2.4, 0.5, blue);
          rod([0, 0, 47 * sq], [3, -3, 52.5 * sq], 2, 0.4, blue);
        });
        bold(() => rod([13.6, 0, 33.4 * sq], [21, 0, 31.6 * sq], 3.8, 0.6, orange));
        bold(() => grp(() => {
          ell([0.6, 0, 25 * sq], [16.2, 17.4, 8], yellow, (x, y) => (Math.floor(Math.atan2(y, x) * 5.5) & 1) ? yellow : knit,
            [[0, 0, 1, 27.6 * sq], [0, 0, -1, -22 * sq]]);
          ball([15, 6.5, 23.6 * sq], 3.6, yellow);
        }));
        bold(() => prism("x", 15.4, 17.6, [[4.2, 22 * sq], [10, 23 * sq], [13, 9.5], [6, 8.6]], yellow,
          (x, y, z) => (z > 11.5 && z < 13.5) || (z > 16 && z < 18) ? knit : yellow));
        const pal = { K: hx("#1c1430"), W: hx("#ffffff") };
        for (const s of [-1, 1]) stamp([14, s * 6, 37.4 * sq], [".KK.", "KWKK", "KKKK", ".KK."], pal, 6);
      });
    });
    const dust = { W: hx("#ffffff"), D: hx("#9aa2c4") };
    const m = t % 12;
    if (m < 3) {
      const p = scr([-3, 12, 0]), q = scr([12, -8, 0]);
      dots(p[0] - 4 - m * 2, p[1] - 1, ["WW.", "DDW"], dust);
      dots(q[0] + 2 + m * 2, q[1] - 1, [".WW", "WDD"], dust);
    }
    twinkle(t, 5, 63, 17, hx("#8fd0ff"));
    twinkle(t, 17, 15, 24, hx("#8fd0ff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    out.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_penguin_iso;
}
]);
