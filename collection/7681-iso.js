window.pixelBatch("7681-iso",[
function(){
const burn_gel_dressing_iso = (() => {
  // 潤いジェルを湛えた医療用救急シート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.87, OX = 40, OY = 49;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const gauze = ramp("#f4f2ec", 0.26), gauzeD = ramp("#cfd0dc", 0.35), gel = ramp("#7fd8f2", 0.34), gelD = ramp("#4db4e0", 0.4), gelL = ramp("#c4f1fd", 0.2);
  const cross = ramp("#1f9e5c", 0.45), ice = ramp("#e3fbff", 0.2);

  function wave(x, y, t) { return Math.sin(x * 0.19 + y * 0.09 - t / N * TAU) * 1.7; }

  // 厚みのある波打つ板を1枚敷く
  function sheet(S, t, hx, hy, z, th, top, side) {
    S.g(() => {
      S.surf((u, v) => {
        const x = -hx + u * hx * 2, y = -hy + v * hy * 2;
        return [x, y, z + th + wave(x, y, t)];
      }, 150, 130, top);
      S.surf((u, v) => {
        const x = -hx + u * hx * 2;
        return [x, hy, z + th - v * th + wave(x, hy, t)];
      }, 170, 14, side);
      S.surf((u, v) => {
        const y = -hy + v * hy * 2;
        return [hx, y, z + th - u * th + wave(hx, y, t)];
      }, 14, 150, side);
    });
  }

  function still() {}

  function move(t, S) {
    const HX = 21, HY = 18;
    // 下の滅菌ガーゼ（織り目）
    sheet(S, t, HX, HY, 0, 3, (u, v) => {
      const x = Math.floor(u * 42), y = Math.floor(v * 36);
      return (x % 4 === 0 || y % 4 === 0) ? gauzeD : gauze;
    }, (u, v) => gauze);
    // 上の半透明ジェル層（角は丸く）
    const sweep = ((t / N) * 90) - 45;
    S.hl(() => sheet(S, t, 16, 13, 4.5, 4.5, (u, v) => {
      const x = -16 + u * 32, y = -13 + v * 26;
      const cx = Math.max(Math.abs(x) - 11, 0), cy = Math.max(Math.abs(y) - 8, 0);
      if (Math.hypot(cx, cy) > 5.2) return null;
      const d = x + y * 0.6 - sweep;
      if (Math.abs(d) < 2.4) return gelL;
      if (Math.abs(d - 6) < 0.9) return gelL;
      if (Math.abs(x) > 14 || Math.abs(y) > 11) return gelD;
      if (Math.hypot(x + 7, y + 5) < 2 || Math.hypot(x - 8, y - 4) < 1.5 || Math.hypot(x - 1, y + 7) < 1.2) return gelL;
      return gel;
    }, (u, v) => gelD));
    // 医療マーク
    const zc = z => z + 10.4;
    S.surf((u, v) => { const x = -7 + u * 14, y = -2.4 + v * 4.8; return [x, y, zc(wave(x, y, t))]; }, 60, 24, cross);
    S.surf((u, v) => { const x = -2.4 + u * 4.8, y = -7 + v * 14; return [x, y, zc(wave(x, y, t))]; }, 24, 60, cross);
    // ひんやりした冷気の粒
    const motes = [[-17, 6, 0], [2, -17, 0.3], [18, -4, 0.55], [-6, 17, 0.75], [-20, -12, 0.15], [14, 14, 0.45]];
    for (let i = 0; i < motes.length; i++) {
      const [x, y, off] = motes[i], k = (t / N + off) % 1;
      const z = 8 + 17 * k, r = 2.1 * Math.sin(k * Math.PI);
      if (r < 0.7) continue;
      const p = [x + Math.sin(k * TAU + i) * 1.6, y, z];
      if (i % 2) S.ball(p, r, ice);
      else S.star(p, r > 1.7 ? 3 : r > 1.1 ? 2 : 1, hex("#46c6f0"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return burn_gel_dressing_iso;
},
function(){
const toy_wooden_toolbox_iso = (() => {
  // 木のノコギリと釘が入った大工ごっこ箱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.92, OX = 40, OY = 55;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const wood = ramp("#e5bd82", 0.45), woodD = ramp("#b98650", 0.5), inner = ramp("#8d5f3b", 0.5);
  const redw = ramp("#dd4040"), head = ramp("#c78e55", 0.5), steel = ramp("#c4cbdb", 0.55), yell = ramp("#ffcb2b", 0.45);
  const nail = ramp("#9aa3b8", 0.6);
  const HX = 23, HY = 12;

  function plank(x, y, z, nx, ny, nz) {
    if (nz > 0.5) return wood;
    if (Math.abs(z - 7) < 0.45) return woodD;
    if (ny > 0.5 && (Math.abs(x + 9 - z * 0.3) < 0.4 && z < 5 || Math.abs(x - 7) < 4 && Math.abs(z - 10.5) < 0.35)) return woodD;
    return wood;
  }

  function still(S) {
    S.box(-HX, HX, -HY, HY, -2, 1, inner);
    S.g(() => S.box(-HX, HX, -HY, -HY + 2.4, 0, 14, wood, plank));
    // 両端の板と持ち手
    for (const s of [-1, 1]) {
      S.g(() => S.xpr(s * HX - 1.5, s * HX + 1.5, [[-HY, 0], [HY, 0], [HY, 14], [5, 29], [-5, 29], [-HY, 14]], wood));
    }
    S.hl(() => S.rod([-HX - 2.5, 0, 25], [HX + 2.5, 0, 25], 2.4, 2.4, woodD));
  }

  function hop(t, off) {
    const k = ((t + off) % 24) / 24;
    return k < 0.5 ? Math.sin(k * 2 * Math.PI) * 3.6 : 0;
  }

  function move(t, S) {
    // 赤柄のハンマー
    const a = hop(t, 0);
    S.at(Ry(-0.28 + a * 0.02), [-13, -2, 4], [0, 0, a], () => {
      S.hl(() => S.rod([-13, -2, 3], [-13, -2, 29], 2.3, 2.3, redw));
      S.hl(() => {
        S.rod([-20, -2, 31], [-7, -2, 31], 4.4, 4.4, head);
        S.rod([-21, -2, 31], [-19, -2, 31], 5, 5, woodD);
        S.rod([-8, -2, 31], [-6, -2, 31], 5, 5, woodD);
      });
    });
    // のこぎり
    const b = hop(t, 16);
    S.at(Ry(0.08), [2, -5, 4], [0, 0, b + 3], () => {
      S.hl(() => S.g(() => {
        S.ypr(-6, -4.4, [[-3, 6], [6, 6], [9, 28], [-5, 28]], steel);
        for (let i = 0; i < 6; i++) S.ypr(-6, -4.4, [[-3 - i * 0.33, 8 + i * 3.5], [-3 - i * 0.33, 11 + i * 3.5], [-6 - i * 0.33, 9 + i * 3.5]], steel);
      }));
      S.hl(() => S.ypr(-7, -3.4, [[-6, 27], [10, 27], [11, 33], [7, 38], [-3, 38], [-7, 33]], redw, (x, y, z) => (Math.abs(x - 2) < 4.4 && z > 30.5 && z < 34.5) ? inner : redw));
    });
    // 黄色いスパナ
    const c = hop(t, 8);
    S.at(Ry(0.34 - c * 0.02), [13, 3, 4], [0, 0, c], () => {
      S.hl(() => S.g(() => {
        S.box(10.6, 15.4, 2, 4.4, 3, 24, yell);
        S.ypr(2, 4.4, [[13, 21], [19, 26], [13, 28], [7, 26]], yell);
        S.ypr(2, 4.4, [[7, 26], [11, 26], [11.4, 34], [8.4, 33]], yell);
        S.ypr(2, 4.4, [[15, 26], [19, 26], [17.6, 33], [14.6, 34]], yell);
      }));
    });
    // 手前の板（工具の下半分を隠す）
    S.hl(() => S.box(-HX + 1.5, HX - 1.5, HY - 2.4, HY, 0, 14, wood, plank));
    for (const x of [-HX + 4, HX - 4]) for (const z of [3.5, 10.5]) {
      S.dot([x, HY + 0.2, z], nail[0]);
      S.dot([x + 1, HY + 0.2, z], nail[3]);
    }
    for (const [x, y] of [[-4, 6], [5, 5], [18, 6]]) {
      S.hl(() => { S.rod([x, y, 1], [x, y, 16], 0.9, 0.9, nail); S.cyl(x, y, 16, 17.4, 2, 2, nail); });
    }
    if (t % 24 >= 12 && t % 24 < 17) {
      S.ink([[-25, 4, 33], [-28, 4, 36]], hex("#ffa726"), 99);
      S.ink([[-22, 4, 37], [-23, 4, 41]], hex("#ffa726"), 99);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_toolbox_iso;
},
function(){
const bmx_quarter_ramp_iso = (() => {
  // 弧を描いて跳び上がる競技用ランプ台　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, K = 0.75, OX = 43, OY = 56;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const deck = ramp("#e8ecf6", 0.36), deckB = ramp("#2f78d8", 0.48), frameB = ramp("#2457b0", 0.5), white = ramp("#f2f4fb", 0.3);
  const metal = ramp("#aab3c8", 0.55), floorC = ramp("#9aa0b4", 0.45);
  const W2 = 15, X0 = -20, X1 = 12, H = 34;

  // 滑走面の曲線（k=0 が下端、k=1 が上端）。下端は右手前、上端は左奥
  function curve(k) {
    const a = k * Math.PI * 0.47;
    return [X1 - (X1 - X0) * Math.sin(a) / Math.sin(Math.PI * 0.47), H * (1 - Math.cos(a)) / (1 - Math.cos(Math.PI * 0.47))];
  }

  function still(S) {
    S.box(X0 - 12, X1 + 12, -W2 - 2, W2 + 2, -3, 0, floorC);
    S.g(() => S.surf((u, v) => {
      const [x, z] = curve(u);
      return [x, -W2 + v * W2 * 2, z + 0.6];
    }, 220, 110, (u, v) => {
      if (v < 0.07 || v > 0.93) return deckB;
      if (Math.abs(v - 0.5) < 0.035) return deckB;
      return (u * 9) % 1 < 0.09 ? metal : deck;
    }));
    // 側面の枠組み
    for (const y of [-W2, W2]) {
      S.g(() => {
        for (let i = 0; i < 26; i++) {
          const a = curve(i / 26), b = curve((i + 1) / 26);
          S.ypr(y - 0.9, y + 0.9, [[a[0], 0], [b[0], 0], [b[0], b[1]], [a[0], a[1]]], frameB, (x, yy, z) => {
            const top = (a[1] + b[1]) / 2;
            if (z > top - 2.8 || z < 2.6) return white;
            if (Math.abs(x + 16) < 1.3 || Math.abs(x + 4) < 1.3) return white;
            if (x < -4 && Math.abs(z - (x + 16) * 1.35) < 1.3) return white;
            return frameB;
          });
        }
      });
    }
    // 上の踊り場と手すりパイプ
    S.g(() => S.box(X0 - 9, X0, -W2 - 0.9, W2 + 0.9, H - 3, H + 0.4, deckB));
    S.g(() => S.box(X0 - 9, X0 - 7, W2 - 1.1, W2 + 0.9, 0, H - 3, white));
    S.g(() => S.box(X0 - 9, X0 - 7, -W2 - 0.9, -W2 + 1.1, 0, H - 3, white));
    S.hl(() => S.rod([X0 + 0.5, -W2 - 1, H + 1], [X0 + 0.5, W2 + 1, H + 1], 1.7, 1.7, metal));
    for (const y of [-W2 + 1, 0, W2 - 1]) S.rod([X0 - 8, y, H], [X0 - 8, y, H + 9], 1, 1, metal);
    S.hl(() => S.rod([X0 - 8, -W2, H + 9], [X0 - 8, W2, H + 9], 1.3, 1.3, frameB));
  }

  function move(t, S) {
    // 弧に沿って駆け上がる白いスピード光線
    const trails = [[-9, 0], [4, 0.33], [10, 0.7], [-3, 0.55]];
    for (const [y, off] of trails) {
      const head = ((t / N + off) % 1) * 1.45;
      const a = Math.max(0, head - 0.45), b = Math.min(1, head);
      if (b - a < 0.04) continue;
      S.g(() => S.surf((u, v) => {
        const k = a + (b - a) * u, [x, z] = curve(k);
        const w = 2.6 * u * u + 0.3;
        return [x + 0.6, y + (v - 0.5) * w, z + 2];
      }, 90, 8, (u) => u > 0.55 ? flat("#ffffff") : flat("#7ee3ff")));
      if (head > 1 && head < 1.3) {
        const [x, z] = curve(1);
        S.star([x, y, z + 6 + (head - 1) * 14], head < 1.1 ? 2 : head < 1.2 ? 3 : 1, hex("#5fd2ff"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bmx_quarter_ramp_iso;
},
function(){
const linen_wrap_apron_dress_iso = (() => {
  // 後ろで紐を結ぶ生成りリネンのエプロン服　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.87, OX = 40, OY = 55;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const linen = ramp("#dcc6a0", 0.45), linenD = ramp("#c2a67c", 0.45), linenL = ramp("#eddcbc", 0.35), inner = ramp("#8f7454", 0.5);
  const blouse = ramp("#f4f1e8", 0.3), strap = ramp("#cfb286", 0.45), wood = ramp("#b47d4d", 0.5);
  const STITCH = hex("#8d704c");
  // 体の正面は +y（左下）寄り。背中の紐が見えるよう、少し回して置く
  const TURN = -0.0;

  function lerp(a, b, k) { return a + (b - a) * k; }

  // z の高さごとの胴回り
  function ring(a, z, t) {
    const k = Math.max(0, Math.min(1, (26 - z) / 30)); // 腰 0 → 裾 1
    const ph = t / N * TAU;
    let rx, ry;
    if (z <= 26) {
      rx = lerp(10, 23, Math.pow(k, 0.8)); ry = lerp(8, 19, Math.pow(k, 0.8));
    } else {
      const q = (z - 26) / 18;
      rx = 10 + Math.sin(q * Math.PI * 0.6) * 2.6; ry = 8 + Math.sin(q * Math.PI) * 1.2;
    }
    const fold = z <= 26 ? Math.sin(a * 9 - ph + z * 0.05) * 2.4 * k + Math.sin(a * 4 + ph * 2) * 1.1 * k * k : 0;
    return [Math.cos(a) * (rx + fold), Math.sin(a) * (ry + fold), z];
  }

  function still(S) {
    S.rod([0, 0, 36], [0, 0, 51], 2.2, 2.2, wood);
    S.ball([0, 0, 52], 3, wood);
    S.rod([-11, 0, 45], [11, 0, 45], 2, 2, wood);
  }

  function move(t, S) {
    const ph = t / N * TAU;
    // スカート（A ライン）
    S.g(() => S.surf((u, v) => {
      const a = u * TAU, z = 26 - v * 30;
      const p = ring(a, z, t);
      p[2] += v > 0.6 ? Math.sin(a * 4 - ph) * 2 * (v - 0.6) : 0;
      return p;
    }, 520, 110, (u, v) => {
      if (v > 0.9 && v < 0.93) return linenD;
      const a = u * TAU, f = Math.sin(a * 9 - ph + (26 - v * 30) * 0.05);
      return f < -0.55 && v > 0.25 ? linenD : f > 0.75 && v > 0.2 ? linenL : linen;
    }));
    // 身頃（下に白いブラウス）
    S.g(() => S.surf((u, v) => {
      const a = u * TAU;
      return ring(a, 26 + v * 17, t);
    }, 300, 70, (u, v) => {
      const a = u * TAU, x = Math.cos(a) * 11, s = Math.sin(a);
      if (v > 0.9) return Math.abs(x) < 3.4 && s > 0 ? null : blouse;
      if (v < 0.28) return linen;
      // 背中で交差する肩紐
      if (s > 0.1 && (Math.abs(x - (v - 0.55) * 17) < 1.9 || Math.abs(x + (v - 0.55) * 17) < 1.9)) return strap;
      if (s <= 0.1 && Math.abs(x) < 7.5) return linen;
      return blouse;
    }));
    S.surf((u, v) => [Math.cos(u * TAU) * 10.5 * v, Math.sin(u * TAU) * 8 * v, 40], 120, 20, inner);
    // 胸ポケット風のステッチ
    S.ink([[-4, 9.4, 33], [4, 9.4, 33], [3.4, 9.4, 29], [-3.4, 9.4, 29], [-4, 9.4, 33]], STITCH, 3);
    // 袖
    for (const s of [-1, 1]) S.hl(() => S.rod([s * 11, 0, 40], [s * (17 + Math.sin(ph) * 0.6), 2, 32], 4.2, 3.2, blouse));
    // 腰帯と大きなリボン結び
    S.hl(() => S.surf((u, v) => {
      const p = ring(u * TAU, 26, t);
      return [p[0] * 1.14, p[1] * 1.14, 24 + v * 4.6];
    }, 300, 18, strap));
    const sway = Math.sin(ph) * 2.2, sway2 = Math.sin(ph - 1.1) * 2.2;
    const knot = [5, 10.5, 26];
    S.hl(() => {
      S.g(() => S.chain([knot, [-1, 12.5, 31], [-5, 13, 27], [-1, 13, 23.5], knot], 1.9, 1.9, linenL));
      S.g(() => S.chain([knot, [11, 11.5, 31], [15, 10.5, 27], [11, 12, 23.5], knot], 1.9, 1.9, linenL));
    });
    for (const [dx, sw] of [[-4, sway], [4, sway2]]) {
      S.hl(() => S.g(() => S.surf((u, v) => {
        const x = knot[0] + dx * u + sw * u * u + (v - 0.5) * (2.6 + u * 2);
        const y = 11.5 + 10 * u + Math.sin(u * 4 - ph) * 0.8;
        return [x, y, 25 - u * 18];
      }, 90, 26, (u, v) => u > 0.86 && Math.abs(v - 0.5) < (u - 0.86) * 3 ? null : linenL)));
    }
    S.hl(() => S.ell(knot[0], knot[1] + 2.6, knot[2], 2.8, 2.8, 3, strap));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return linen_wrap_apron_dress_iso;
},
function(){
const cranberry_spiced_wassail_iso = (() => {
  // 焼き林檎が浮かぶ冬の祝祭ワッセイル杯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.93, OX = 32, OY = 66;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const clay = ramp("#f0e3cc", 0.4), band = ramp("#2f7d4f", 0.5), redc = ramp("#cf3239", 0.5), wine = ramp("#9c1631", 0.5), wineL = ramp("#c22a45", 0.4);
  const skin = ramp("#d8402f", 0.45), flesh = ramp("#ffe0a0", 0.3), cinn = ramp("#a9602c", 0.55), cinnD = ramp("#6e3618", 0.5), anise = ramp("#7a4526", 0.55);
  const berry = ramp("#ef3550", 0.5);
  const R = 19, TOP = 30;

  function still(S) {
    // 器（胴の帯に星の飾り）
    S.g(() => S.cyl(0, 0, 0, 3, R - 5, R - 2, redc));
    S.g(() => S.cyl(0, 0, 3, TOP, R - 2, R, clay, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return clay;
      const a = Math.atan2(y, x);
      if (z > 26.5) return redc;
      if (Math.abs(z - 8) < 1.4) return band;
      const u = (((a * 19) % 12) + 12) % 12 - 6, v = z - 17;
      if (Math.abs(u) + Math.abs(v) < 4.6 && (Math.abs(u) < 1.4 || Math.abs(v) < 1.4)) return redc;
      if (Math.abs(Math.abs(u) - 6) < 1.3 && Math.abs(v + 3) < 1.5) return band;
      return clay;
    }));
    // 赤い取っ手
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -Math.PI / 2 + Math.PI * i / 14, d = R - 1.5 + Math.cos(a) * 11;
      pts.push([d * 0.82, -d * 0.57, 16 + Math.sin(a) * 9.5]);
    }
    S.hl(() => S.chain(pts, 2.9, 2.9, redc));
  }

  function move(t, S) {
    const ph = t / N * TAU;
    const level = TOP + 0.4;
    // 果実酒の水面
    S.surf((u, v) => {
      const a = u * TAU, r = (R - 2) * v;
      return [Math.cos(a) * r, Math.sin(a) * r, level + Math.sin(r * 0.6 - ph * 2) * 0.25];
    }, 260, 60, (u, v) => {
      const r = (R - 2) * v;
      if (Math.abs(r - (6 + (t % 24) * 0.45)) < 0.6 && u > 0.1 && u < 0.45) return wineL;
      return v > 0.88 && u > 0.5 ? wineL : wine;
    });
    // ふち
    S.hl(() => S.g(() => S.surf((u, v) => {
      const a = u * TAU, r = R - 2.2 + v * 2.6;
      return [Math.cos(a) * r, Math.sin(a) * r, TOP + 1.2 + Math.sin(v * Math.PI) * 0.6];
    }, 340, 14, clay)));
    // 焼き林檎の輪切り
    for (const [x, y, ph2, rr] of [[-7, 3, 0, 7.2], [6, 7, 2.4, 5.8]]) {
      const bob = Math.sin(ph + ph2) * 0.9;
      S.hl(() => S.g(() => {
        S.cyl(x, y, level - 1 + bob, level + 2.4 + bob, rr, rr, skin, (lx, ly, lz, nx, ny, nz) => {
          if (nz < 0.5) return skin;
          const dx = lx - x, dy = ly - y, d = Math.hypot(dx, dy);
          if (d > rr - 1.5) return skin;
          if (d < 2.8 && Math.abs(Math.cos(Math.atan2(dy, dx) * 2.5)) > 1 - d * 0.2) return cinnD;
          return flesh;
        });
      }));
    }
    // シナモン棒
    const tilt = Math.sin(ph) * 0.8;
    S.hl(() => {
      S.rod([3, -2, level - 2], [-3 + tilt, -15, 49], 2.4, 2.4, cinn, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.hypot(x, y) < 1.3 ? cinnD : flesh) : (Math.atan2(y, x) > 0.4 && Math.atan2(y, x) < 1 ? cinnD : cinn));
    });
    // 八角
    const bz = level + 1 + Math.sin(ph + 4) * 0.6;
    S.hl(() => S.g(() => {
      for (let i = 0; i < 8; i++) S.at(Rz(i * TAU / 8 + 0.2 + Math.sin(ph) * 0.15), [6, -7, bz], [0, 0, 0], () => S.ell(9.4, -7, bz, 3.4, 1.5, 1.3, anise));
      S.ball([6, -7, bz + 0.6], 1.9, flesh);
    }));
    for (const [x, y] of [[-12, -6], [-1, 13], [-4, -9]]) {
      const z = level + 1 + Math.sin(ph * 2 + x) * 0.5;
      S.hl(() => S.ball([x, y, z], 2.4, berry));
      S.dot([x - 0.6, y + 0.6, z + 2], WHITE);
    }
    // 甘い湯気
    S.steam([-13, 3, 39], 20, t, 0, 2.4);
    S.steam([4, 7, 40], 24, t, 2, 2.6);
    S.steam([9, -9, 40], 17, t, 1, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cranberry_spiced_wassail_iso;
},
function(){
const filigree_hair_comb_iso = (() => {
  // 繊細な銀の透かし彫りと真珠の髪挿し櫛　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.75, OX = 37, OY = 49;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const silver = ramp("#aab4ce", 0.58), silverL = ramp("#c9d2e8", 0.55), silverD = ramp("#8f97b4", 0.55);
  const pearl = ramp("#f6eef4", 0.32), pearlS = ramp("#f3c9da", 0.3), velvet = ramp("#5a2f6e", 0.5), velvetL = ramp("#7a478e", 0.45);

  // 櫛は x 方向に広がり、少し後ろに反って立つ
  function P(x, z, d = 0) { return [x, -z * 0.32 + d - x * x * 0.008, z + 9]; }

  function curve(S, f, n, r, mat) {
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(f(i / n));
    S.chain(pts, r, r, mat);
  }

  function still(S) {
    // 濃紫の飾り台
    S.g(() => S.box(-31, 31, -18, 10, -4, 0, velvet, (x, y, z, nx, ny, nz) => nz > 0.5 ? (Math.abs(x) > 28 || y > 7 || y < -15 ? velvetL : velvet) : velvet));
    // 歯
    for (let i = -8; i <= 8; i++) {
      const x = i * 2.9;
      S.hl(() => S.chain([P(x, 1), P(x * 1.01, -5), [x * 1.02, 6.5 - x * x * 0.008, 1.4]], 1.05, 0.7, silverD));
    }
    S.hl(() => curve(S, k => P(-25 + 50 * k, 1.5), 40, 2.2, silver));
    // アーチの二重枠
    S.hl(() => curve(S, k => { const a = Math.PI * (1 - k); return P(Math.cos(a) * 26, 2 + Math.sin(a) * 27); }, 60, 2, silverL));
    S.hl(() => curve(S, k => { const a = Math.PI * (1 - k); return P(Math.cos(a) * 20, 3 + Math.sin(a) * 19); }, 46, 1.2, silver));
    // 蔓草の渦巻き
    for (const s of [-1, 1]) {
      S.hl(() => {
        curve(S, k => { const a = k * 4.6, r = 7.4 - k * 5.2; return P(s * (10 - Math.cos(a) * r), 10 + Math.sin(a) * r); }, 40, 1.05, silver);
        curve(S, k => { const a = k * 4.2, r = 4.2 - k * 3; return P(s * (19.5 - Math.cos(a) * r), 7 + Math.sin(a) * r); }, 24, 0.9, silver);
        curve(S, k => P(s * (3 + 7 * k), 3 + 14 * k - 5 * k * k), 16, 1, silverL);
      });
    }
    S.hl(() => curve(S, k => P(0, 3 + 17 * k), 18, 1.2, silver));
  }

  function move(t, S) {
    const spots = [];
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (0.86 - i * 0.18), R = i === 2 ? 4.8 : 3.9;
      spots.push([Math.cos(a) * 23, 2.5 + Math.sin(a) * 23.5, R]);
    }
    spots.forEach(([x, z, R], i) => {
      const p = P(x, z, 2.2), lit = ((t - i * 8 + N) % N) < 7;
      S.hl(() => S.ball(p, R, lit ? pearlS : pearl));
      S.dot([p[0] - 1, p[1] + 0.6, p[2] + R - 0.6], WHITE, 3);
      S.dot([p[0] - 2, p[1] + 0.8, p[2] + R - 1.6], WHITE, 3);
      S.twinkle(t, i * 8, [p[0], p[1] + 4, p[2] + 4], hex("#ff9ecb"), 3);
    });
    // 銀線を順に走る光
    const k = (t / N) % 1;
    for (let j = 0; j < 4; j++) {
      const a = Math.PI * (1 - ((k + j * 0.012) % 1));
      S.dot(P(Math.cos(a) * 26, 2 + Math.sin(a) * 27, 2.2), WHITE, 3);
    }
    S.twinkle(t, 20, P(-10, 10, 4), hex("#8fd4ff"), 2);
    S.twinkle(t, 44, P(10, 10, 4), hex("#8fd4ff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return filigree_hair_comb_iso;
},
function(){
const terrazzo_stone_slab_iso = (() => {
  // 色とりどりの石片が散る人造大理石板　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.65, OX = 40, OY = 41;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const cream = ramp("#f1e6cf", 0.36), creamS = ramp("#d9c9a8", 0.45), shine = ramp("#fffaec", 0.15), shineS = ramp("#efe2c6", 0.3);
  const chips = ["#c0543a", "#27407a", "#d79a2b", "#3f8a5c", "#8c8596"].map(c => ramp(c, 0.45));
  const chipsL = ["#e58a70", "#5a78b8", "#f4c662", "#77bd8c", "#bdb6c6"].map(c => ramp(c, 0.35));
  const H = 26, T = 8;

  // 角張った石片（疑似乱数で散らす。再現性あり）
  const stones = [];
  let seed = 7;
  function rnd() { seed = (seed * 75 + 74) % 65537; return seed / 65537; }
  function scatter(list, lo, hi, gap, count, ry) {
    for (let tries = 0; tries < 900 && list.length < count; tries++) {
      const x = (rnd() * 2 - 1) * (H - 2), y = (rnd() * 2 - 1) * ry, r = lo + rnd() * (hi - lo);
      if (list.some(s => Math.hypot(s.x - x, s.y - y) < s.r + r + gap)) continue;
      const n = 3 + (list.length % 3), v = [], base = rnd() * TAU;
      for (let i = 0; i < n; i++) {
        const a = base + i * TAU / n + (rnd() - 0.5) * 0.8, q = r * (0.8 + rnd() * 0.55);
        v.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
      }
      list.push({ x, y, r, v, c: list.length % 5 });
    }
    return list;
  }
  const top = scatter(scatter([], 3.6, 5.4, 1.4, 14, H - 2), 1.2, 2.3, 1.1, 50, H - 2);
  const side = scatter([], 1, 2, 1.4, 34, T / 2);

  function inside(v, x, y) {
    let c = false;
    for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
      const a = v[i], b = v[j];
      if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])) c = !c;
    }
    return c;
  }

  let sweep = 0;
  function pattern(x, y, z, nx, ny, nz) {
    const flatTop = nz > 0.5;
    const u = flatTop ? x : (nx > 0.5 ? y : x), v = flatTop ? y : z - T / 2;
    const d = flatTop ? x - y - sweep : (nx > 0.5 ? H : u) - (nx > 0.5 ? u : H) - sweep;
    const lit = Math.abs(d) < 4 || Math.abs(d - 8) < 1.3;
    for (const s of flatTop ? top : side) {
      if (Math.abs(s.x - u) < s.r * 1.5 && Math.abs(s.y - v) < s.r * 1.5 && inside(s.v, u, v)) return lit ? chipsL[s.c] : chips[s.c];
    }
    if (flatTop) {
      if (x > H - 1.2 || y > H - 1.2) return shine;
      return lit ? shine : cream;
    }
    return lit ? shineS : creamS;
  }

  function still(S) {
    S.zpr(-3, 0, [[-H, -H], [H, -H], [H, H], [-H, H]], ramp("#8a86a0", 0.5));
  }

  function move(t, S) {
    sweep = -72 + 150 * Math.min(1, t / 34);
    S.hl(() => S.zpr(0, T, [[-H + 2, -H], [H - 2, -H], [H, -H + 2], [H, H - 2], [H - 2, H], [-H + 2, H], [-H, H - 2], [-H, -H + 2]], cream, pattern));
    S.twinkle(t, 18, [-8, -10, T + 1], hex("#ffd35a"), 3);
    S.twinkle(t, 30, [17, -12, T + 1], hex("#ffd35a"), 3);
    S.twinkle(t, 40, [-14, 14, T + 1], hex("#ffd35a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terrazzo_stone_slab_iso;
},
function(){
const sanshin_okinawa_lute_iso = (() => {
  // 蛇皮模様の胴が映える沖縄の三線楽器　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, K = 0.62, OX = 32, OY = 50;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const skin = ramp("#e8d9b0", 0.35), scale = ramp("#5a4430", 0.5), scaleL = ramp("#a58a5a", 0.45);
  const wrap = ramp("#c92f33", 0.5), gold = ramp("#f0bc3c", 0.45), neck = ramp("#3a2d38", 0.55), neckL = ramp("#5b4a58", 0.5), bone = ramp("#f4ead2", 0.35), stand = ramp("#c58a52", 0.5);
  const STR = hex("#fff6d8"), STRS = hex("#c9ae74"), NOTE = hex("#ffcf3f"), NOTE2 = hex("#55c8ff");

  // 胴は左手前、棹は右奥の上へ伸びる（画面では左下から右上へ）
  const BODY = [0, 0, 0];
  const U = [0.34, -0.66, 0.67];   // 棹の向き
  const F = [0.52, 0.72, 0.46];    // 胴の表（手前向き）
  const norm = v => { const l = Math.hypot(...v); return v.map(a => a / l); };
  const u = norm(U);
  const f = (() => { const d = F[0] * u[0] + F[1] * u[1] + F[2] * u[2]; return norm(F.map((a, i) => a - u[i] * d)); })();
  const s = norm([u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]]);
  // ローカル x=横、y=表、z=棹
  const M = [s[0], f[0], u[0], s[1], f[1], u[1], s[2], f[2], u[2]];

  function outline(rx, rz) {
    const pts = [];
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, c = Math.cos(a), n = Math.sin(a);
      pts.push([Math.sign(c) * Math.pow(Math.abs(c), 0.72) * rx, Math.sign(n) * Math.pow(Math.abs(n), 0.72) * rz]);
    }
    return pts;
  }

  function snake(x, y, z, nx, ny, nz) {
    if (ny > 0.5) {
      if (Math.abs(x) > 14.6 || Math.abs(z) > 12.8) return wrap;
      const a = Math.floor((x + z + 40) / 3.4), b = Math.floor((x - z + 40) / 3.4);
      const ea = ((x + z + 40) % 3.4) < 1, eb = ((x - z + 40) % 3.4) < 1;
      if ((ea || eb) && Math.hypot(x * 0.9, z) > 3.5) return ((a * 7 + b * 3) % 5 < 3) ? scale : scaleL;
      return (a + b) % 6 === 0 ? scaleL : skin;
    }
    // 胴巻き
    if (Math.abs(y) < 3.2) {
      const q = (((x + z) % 6) + 6) % 6, r = (((x - z) % 6) + 6) % 6;
      return q < 1.6 && r < 3 || r < 1.2 && q < 3 ? gold : wrap;
    }
    return neck;
  }

  function still(S) {
    S.at(M, [0, 0, 0], BODY, () => {
      S.g(() => S.ypr(-5, 5, outline(17.5, 15.5), neck, snake));
      S.hl(() => S.rod([0, 2.4, 13], [0, 2.4, 51], 4.4, 4, neck));
      // 天（糸蔵）と糸巻き
      S.hl(() => S.g(() => S.chain([[0, 2, 50], [0, 0.4, 56], [0, -3, 60], [0, -6.5, 60.5]], 2.8, 2.2, neck)));
      for (const [z, side] of [[52, -1], [54.5, 1], [57, -1]]) {
        S.hl(() => {
          S.rod([side * 2, 1, z], [side * 9, 1, z], 1.2, 1.9, bone);
          S.ball([side * 9.4, 1, z], 1.9, neckL);
        });
      }
      S.hl(() => S.box(-5.4, 5.4, 5, 7.4, -8, -5.8, bone));
      S.hl(() => S.box(-3.4, 3.4, 4, 7, -15.6, -12.4, neck));
    });
  }

  function move(t, S) {
    S.at(M, [0, 0, 0], BODY, () => {
      [-2.4, 0, 2.4].forEach((x, i) => {
        // 3本の弦を順に弾く
        const since = (t - i * 8 + N) % N;
        const amp = since < 12 ? 2.1 * Math.exp(-since / 5) * (since % 2 ? -1 : 1) : 0;
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const q = k / 12;
          pts.push([x * (1.45 - q * 0.45) + amp * Math.sin(Math.PI * Math.min(1, q * 1.5)), 8 - q * 0.6, -12 + q * 62]);
        }
        S.ink(pts, since < 8 ? STR : STRS, 4);
        if (amp) S.ink([[x * 1.3 - amp * 1.4, 8.4, -3], [x * 1.3 - amp * 1.4, 8.4, 12]], STR, 3);
      });
    });
    // 音のはずみ
    const note = (p, c) => {
      S.stamp(p, ["..KKK", "..KcK", "..K.K", "..K..", "KKK..", "KccK.", "KKK.."], { K: OUT, c }, 99);
    };
    const a = (t % 24) / 24, b = ((t + 12) % 24) / 24;
    if (a < 0.85) note([-10 - a * 9, 19 + a * 2, 10 + a * 26], NOTE);
    if (b < 0.85) note([25 + b * 8, 2 - b * 2, 0 + b * 22], NOTE2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sanshin_okinawa_lute_iso;
},
function(){
const bridge_love_lock_fence_iso = (() => {
  // 色とりどりの南京錠が掛かる橋の鉄格子柵　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.79, OX = 41, OY = 54;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const green = ramp("#1f6a4e", 0.55), greenL = ramp("#2f8a64", 0.5), stone = ramp("#b9b2c4", 0.45), stoneD = ramp("#948da6", 0.5);
  const cols = { r: ramp("#e0393f", 0.5), g: ramp("#f4bc34", 0.48), b: ramp("#3f86e8", 0.5), p: ramp("#ff82b4", 0.45) };
  const steel = ramp("#cfd6e6", 0.55);
  // [x, z, 色, 大きさ, 揺れる位相(-1は固定)]
  const locks = [
    [-19, 29, "r", 1.1, -1], [-10, 30, "g", 0.9, 0], [-1, 28, "b", 1.15, -1], [9, 30, "p", 1, 12], [18, 28, "g", 1.1, -1],
    [-16, 18, "b", 1, 24], [-6, 19, "p", 1.1, -1], [4, 17, "r", 0.95, 36], [14, 19, "b", 0.9, -1], [21, 16, "r", 0.85, -1],
    [-21, 8, "g", 0.9, -1], [-11, 9, "r", 1, -1], [0, 8, "g", 1.05, 18], [11, 8, "p", 0.95, -1], [19, 7, "b", 1, 6]
  ];

  function lock(S, x, z, c, k, swing) {
    const w = 4 * k, h = 6.4 * k, y = 3.6;
    S.at(Ry(swing), [x, y, z], [0, 0, 0], () => {
      S.hl(() => {
        const arc = [[x - w * 0.55, y, z - 2.6]];
        for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); arc.push([x + Math.cos(a) * w * 0.55, y, z + Math.sin(a) * 2.6 * k - 0.4]); }
        arc.push([x + w * 0.55, y, z - 2.6]);
        S.chain(arc, 0.8, 0.8, steel);
        S.box(x - w, x + w, y - 1.3, y + 1.7, z - 2.4 - h, z - 2.4, cols[c]);
      });
      S.ink([[x, y + 1.9, z - 2.4 - h * 0.42], [x, y + 1.9, z - 2.4 - h * 0.7]], OUT, 3);
      S.dot([x - w + 1.2, y + 1.9, z - 3.6], WHITE, 3);
    });
  }

  function still(S) {
    // 橋の縁石
    S.g(() => S.box(-31, 31, -8, 9, -6, 0, stone, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(((x + 62) % 15.5) - 7.75) > 7.2 ? stoneD : stone;
      return z > -1.4 ? stone : stoneD;
    }));
    // 格子
    S.g(() => {
      for (let i = -5; i <= 5; i++) {
        const x = i * 5.2;
        S.box(x - 0.8, x + 0.8, -0.8, 0.8, 4, 34, green);
      }
      for (const z of [13, 24]) S.box(-27, 27, -0.9, 0.9, z - 0.9, z + 0.9, green);
    });
    S.hl(() => S.box(-28, 28, -1.6, 1.6, 2.6, 5.4, green));
    for (const x of [-29, 29]) {
      S.hl(() => S.box(x - 2.4, x + 2.4, -2.4, 2.4, 0, 39, green));
      S.hl(() => S.ball([x, 0, 42], 3.2, greenL));
    }
    S.hl(() => S.rod([-28, 0, 35], [28, 0, 35], 2.4, 2.4, greenL));
    for (const [x, z, c, k, ph] of locks) if (ph < 0) lock(S, x, z, c, k, 0);
  }

  function move(t, S) {
    for (const [x, z, c, k, ph] of locks) {
      if (ph < 0) continue;
      const q = ((t + ph) % N) / N;
      lock(S, x, z, c, k, Math.sin(q * TAU * 2) * 0.3);
    }
    S.twinkle(t, 2, [-19, 5.6, 25], hex("#ffd35a"), 3);
    S.twinkle(t, 12, [9, 5.6, 26], hex("#ff8ec0"), 3);
    S.twinkle(t, 22, [-6, 5.6, 15], hex("#ffd35a"), 3);
    S.twinkle(t, 32, [18, 5.6, 24], hex("#8fd4ff"), 3);
    S.twinkle(t, 40, [1, 5.6, 4], hex("#8fd4ff"), 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bridge_love_lock_fence_iso;
},
function(){
const cobble_gutter_stream_iso = (() => {
  // 石畳の脇をさらさら流れる小さなせせらぎ溝　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.65, OX = 39, OY = 38;

  // 2:1アイソメ投影。x は右下、y は左下、z は上。視線は (1,1,1) 方向で、上面・左面・右面が見える。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const screen = new Uint32Array(img.data.buffer);
  const area = size * size;
  const col = new Uint32Array(area), lin = new Uint32Array(area), buf = new Uint32Array(area);
  const dep = new Float32Array(area), oid = new Int16Array(area), edge = new Uint8Array(area);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hex(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [50, 20, 62], L = [255, 249, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff"), MIST = hex("#f7f8ff"), MISTL = hex("#958cb4");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function apply(M, t, p) {
    return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + t[0], M[3] * p[0] + M[4] * p[1] + M[5] * p[2] + t[1], M[6] * p[0] + M[7] * p[1] + M[8] * p[2] + t[2]];
  }

  let curM = null, curT = null, gid = 0, nid = 0, strong = 0, over = [];
  function world(p) { return curM ? apply(curM, curT, p) : p; }
  function proj(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function shade(nx, ny, nz) {
    const l = (-0.25 * nx + 0.5 * ny + 0.8 * nz) / 0.9734;
    return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  }
  function plot(x, y, d, ramps, k, id) {
    if (x < 2 || y < 2 || x > size - 3 || y > size - 3) return;
    const i = y * size + x;
    if (d <= dep[i]) return;
    dep[i] = d; col[i] = ramps[k]; lin[i] = ramps[0]; oid[i] = id; edge[i] = strong;
  }

  // 1点ごとに視線と立体の交点（手前側）を求める
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      // 円柱・円すい台。wall があれば上が開いた器
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (q[6]) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) s = sf;
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function solid(o, mat, pat) {
    const M = curM, id = gid || ++nid;
    o.M = M; o.t = curT;
    const bc = world(o.c);
    const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
    const rx = K * o.r * 1.4143 + 1, ry = K * o.r * 1.2248 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
    const far = bc[0] + bc[1] + bc[2] + o.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        if (dep[y * size + x] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(o, X0, Y0)) continue;
        const i = y * size + x, d = X0 + Y0 + 3 * hs;
        if (d <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const m = pat ? pat(hlx, hly, hlz, hnx, hny, hnz) : mat;
        if (!m) continue;
        dep[i] = d; col[i] = m[shade(nx, ny, nz)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
      }
    }
  }

  function prism(ax, u0, u1, pts, mat, pat) {
    let sum = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; sum += p[0] * q[1] - q[0] * p[1]; }
    const loop = sum < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < loop.length; i++) {
      const p = loop[i], q = loop[(i + 1) % loop.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 2) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    if (ax === 2) pl.push(0, 0, 1, u1, 0, 0, -1, -u0); else if (ax === 1) pl.push(0, 1, 0, u1, 0, -1, 0, -u0); else pl.push(1, 0, 0, u1, -1, 0, 0, -u0);
    const to3 = (p, u) => ax === 2 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (const u of [u0, u1]) to3(p, u).forEach((v, k) => { lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); });
    solid({ k: 0, pl, c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2 }, mat, pat);
  }

  const S = {
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      solid({ k: 0, pl: [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0], c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 }, mat, pat);
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), 0, 0], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    cup(cx, cy, z0, z1, r0, r1, wall, floor, mat, pat) {
      solid({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), wall, floor], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2) }, mat, pat);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { solid({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz) }, mat, pat); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 2点を結ぶ丸棒
    rod(p, q, r0, r1, mat, pat) {
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const M = mul(Rz(Math.atan2(dy, dx)), Ry(Math.acos(dz / l)));
      S.at(M, [0, 0, 0], p, () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 点列に沿った球の連なり（ひも・舌・枝）
    chain(pts, r0, r1, mat, pat) {
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(0.7, Math.min(r0, r1) * 0.7)));
      S.g(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    // 曲面（布・水面・反った板）を粗い格子に分け、三角形で塗る。mat(u,v) が null の所は穴
    surf(fn, nu, nv, mat) {
      const id = gid || ++nid, gu = Math.max(2, Math.ceil(nu / 7)), gv = Math.max(2, Math.ceil(nv / 7)), w = gv + 1;
      const P = new Float64Array((gu + 1) * w * 3), V = new Float64Array((gu + 1) * w * 9);
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const p = world(fn(i / gu, j / gv)), k = (i * w + j) * 3;
          P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2];
        }
      }
      // 頂点ごとの 画面x, 画面y, 奥行き, u, v, 法線
      for (let i = 0; i <= gu; i++) {
        for (let j = 0; j <= gv; j++) {
          const n = i * w + j, k = n * 3, o = n * 9;
          const a = (Math.min(gu, i + 1) * w + j) * 3, b = (Math.max(0, i - 1) * w + j) * 3;
          const c = (i * w + Math.min(gv, j + 1)) * 3, d = (i * w + Math.max(0, j - 1)) * 3;
          const ax = P[a] - P[b], ay = P[a + 1] - P[b + 1], az = P[a + 2] - P[b + 2];
          const bx = P[c] - P[d], by = P[c + 1] - P[d + 1], bz = P[c + 2] - P[d + 2];
          const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
          V[o] = OX + K * (P[k] - P[k + 1]); V[o + 1] = OY + K * ((P[k] + P[k + 1]) * 0.5 - P[k + 2]);
          V[o + 2] = P[k] + P[k + 1] + P[k + 2]; V[o + 3] = i / gu; V[o + 4] = j / gv;
          V[o + 5] = nx / l; V[o + 6] = ny / l; V[o + 7] = nz / l;
        }
      }
      const fixed = typeof mat === "function" ? null : mat;
      const tri = (a, b, c) => {
        const ax = V[a], ay = V[a + 1], bx = V[b] - ax, by = V[b + 1] - ay, cx = V[c] - ax, cy = V[c + 1] - ay;
        const den = bx * cy - by * cx;
        if (Math.abs(den) < 1e-6) return;
        const x0 = Math.max(2, Math.floor(ax + Math.min(0, bx, cx))), x1 = Math.min(size - 3, Math.floor(ax + Math.max(0, bx, cx)));
        const y0 = Math.max(2, Math.floor(ay + Math.min(0, by, cy))), y1 = Math.min(size - 3, Math.floor(ay + Math.max(0, by, cy)));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const s = (px * cy - py * cx) / den, t = (bx * py - by * px) / den, r = 1 - s - t;
            if (s < -0.01 || t < -0.01 || r < -0.01) continue;
            const i = y * size + x, d = r * V[a + 2] + s * V[b + 2] + t * V[c + 2];
            if (d <= dep[i]) continue;
            const m = fixed || mat(r * V[a + 3] + s * V[b + 3] + t * V[c + 3], r * V[a + 4] + s * V[b + 4] + t * V[c + 4]);
            if (!m) continue;
            let nx = r * V[a + 5] + s * V[b + 5] + t * V[c + 5], ny = r * V[a + 6] + s * V[b + 6] + t * V[c + 6], nz = r * V[a + 7] + s * V[b + 7] + t * V[c + 7];
            const l = (Math.hypot(nx, ny, nz) || 1) * (nx + ny + nz < 0 ? -1 : 1);
            dep[i] = d; col[i] = m[shade(nx / l, ny / l, nz / l)]; lin[i] = m[0]; oid[i] = id; edge[i] = strong;
          }
        }
      };
      for (let i = 0; i < gu; i++) {
        for (let j = 0; j < gv; j++) {
          const a = (i * w + j) * 9, b = a + w * 9;
          tri(a, b, b + 9);
          tri(a, b + 9, a + 9);
        }
      }
    },
    // 1px の線（立体と同じく前後判定し、外周には輪郭が付く）
    wire(pts, color, lift = 0.5) {
      const id = gid || ++nid, m = [color, color, color, color, color];
      for (let i = 1; i < pts.length; i++) {
        const a = proj(pts[i - 1]), b = proj(pts[i]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) plot(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), a[2] + (b[2] - a[2]) * k / n + lift, m, 0, id);
      }
    },
    // 表面に描く線と点（輪郭処理の後に重ねる）
    ink(pts, color, tol = 2.5) { for (let i = 1; i < pts.length; i++) over.push([1, proj(pts[i - 1]), proj(pts[i]), color, tol]); },
    dot(p, color, tol = 2.5) { const s = proj(p); over.push([1, s, s, color, tol]); },
    stamp(p, rows, pal, tol = 4) { over.push([0, proj(p), rows, pal, tol]); },
    star(p, r, color, dx = 0, dy = 0) { const s = proj(p); over.push([2, s[0] + dx, s[1] + dy, r, color || hex("#ffd84a")]); },
    twinkle(t, at, p, color, max = 3) {
      const a = ((t - at) % N + N) % N;
      if (a < 8) S.star(p, Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][a]), color);
    },
    mist(x, y) { over.push([3, x, y]); },
    steam(p, h, t, seed, amp = 1.8) {
      const s = proj(p);
      for (let k = 0; k < h; k++) {
        if ((((k - Math.floor(t / 2) + seed * 5) % 12) + 12) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - t * TAU / 24 + seed) * amp);
        S.mist(x, s[1] - k);
        if (k < h - 4) S.mist(x + 1, s[1] - k);
      }
    },
    proj,
    at(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const c = apply(M, [0, 0, 0], pivot);
      let t = [pivot[0] - c[0] + move[0], pivot[1] - c[1] + move[1], pivot[2] - c[2] + move[2]];
      if (oM) { t = apply(oM, oT, t); M = mul(oM, M); }
      curM = M; curT = t;
      fn();
      curM = oM; curT = oT;
    },
    g(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    hl(fn) { const s = strong; strong = 1; fn(); strong = s; }
  };

  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  let base = null;
  function paintBase() {
    col.fill(0); dep.fill(-1e9); oid.fill(0); edge.fill(0); lin.fill(0);
    curM = null; gid = 0; nid = 0; strong = 0; over = [];
    still(S);
    base = { col: col.slice(), dep: dep.slice(), oid: oid.slice(), edge: edge.slice(), lin: lin.slice(), nid, over };
  }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    if (!base) paintBase();
    col.set(base.col); dep.set(base.dep); oid.set(base.oid); edge.set(base.edge); lin.set(base.lin);
    curM = null; gid = 0; nid = base.nid; strong = 0; over = base.over.slice();
    move(t, S);
    buf.fill(0);
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (edge[j] ? 0.7 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    const mist = [];
    for (const o of over) {
      if (o[0] === 0) {
        const at = o[1], rows = o[2], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = at[0] - (w >> 1) + k, y = at[1] - (h >> 1) + j, i = y * size + x;
          if (!col[i] || dep[i] <= at[2] + o[4]) put(x, y, o[3][ch]);
        }
      } else if (o[0] === 1) {
        const a = o[1], b = o[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + o[4]) put(x, y, o[3]);
        }
      } else if (o[0] === 3) mist.push(o);
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[1] + d[0], y = m[2] + d[1];
      if (!buf[y * size + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[1], m[2], MIST);
    for (const o of over) {
      if (o[0] !== 2) continue;
      const x = o[1], y = o[2], r = o[3], c = o[4], pts = [[x, y, r ? WHITE : c]];
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pts.push([x - k, y, q], [x + k, y, q], [x, y - k, q], [x, y + k, q]);
      }
      for (const p of pts) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const a = p[0] + d[0], b = p[1] + d[1];
        if (r > 1 && !buf[b * size + a]) put(a, b, MISTL);
      }
      for (const p of pts) put(p[0], p[1], p[2]);
    }
    return buf.slice();
  }

  const cache = new Array(N);

  const soil = ramp("#6d5a52", 0.5), bed = ramp("#56688a", 0.5), water = ramp("#4fb3dd", 0.42), waterL = ramp("#9be2f4", 0.25), foam = ramp("#e8fbff", 0.15), deep = ramp("#368cc4", 0.45);
  const stones = ["#a9a8b8", "#94929f", "#bbb6c2", "#8d97a8"].map(c => ramp(c, 0.5)), curb = ramp("#c6c2cc", 0.45), moss = ramp("#77a84c", 0.5);
  const leafC = ramp("#62bd46", 0.5), leafD = ramp("#3f8f36", 0.5);
  const LEN = 30;

  function still(S) {
    // 土台（溝の下）
    S.g(() => S.box(-LEN, LEN, -24, 20, -9, -5, soil));
    S.g(() => S.box(-LEN, LEN, -24, -7, -5, 0, soil));
    S.g(() => S.box(-LEN, LEN, 13, 20, -5, 0, soil));
    S.box(-LEN, LEN, -7, 7, -5, -4, bed);
    // 丸い石畳
    let n = 0;
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 7; i++) {
        const x = -LEN + 4.3 + i * 8.6 + (row ? 3 : -0.6), y = -19.6 + row * 8.4;
        const rx = Math.min(4.1, LEN - Math.abs(x) + 0.4);
        if (rx < 2) continue;
        const m = stones[(n++ * 3 + row) % 4];
        S.hl(() => S.ell(x, y, 0, rx, 4.2, 3.4, m));
      }
    }
    // 縁石
    for (let i = 0; i < 4; i++) {
      const x0 = -LEN + i * 15;
      S.hl(() => S.box(x0 + 0.5, x0 + 14.5, 7, 13, -5, 0.6, curb, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - x0 - 4 - i * 2, y - 8) < 2.2 - (i % 2)) ? moss : curb));
    }
    S.hl(() => { S.ell(-LEN + 7, -7, 0.4, 3, 2, 1.8, moss); S.ell(12, -6.8, 0, 2.6, 1.8, 1.6, moss); });
  }

  function surfaceZ(x, y, t) { return -1.6 + Math.sin(x * 0.42 - t / N * TAU * 3 + y * 0.3) * 0.55; }

  function move(t, S) {
    const flow = t / N * 60;
    S.g(() => S.surf((u, v) => {
      const x = -LEN + u * LEN * 2, y = -7 + v * 14;
      return [x, y, surfaceZ(x, y, t)];
    }, 300, 90, (u, v) => {
      const x = -LEN + u * LEN * 2, y = -7 + v * 14;
      const lane = Math.floor((y + 7) / 2.8);
      const q = (((x - flow + lane * 13.7) % 20) + 20) % 20;
      if ((lane === 1 || lane === 3) && q < 6 && Math.abs((y + 7) % 2.8 - 1.4) < 0.6) return q < 3.5 ? foam : waterL;
      if (v < 0.16) return deep;
      return Math.sin(x * 0.42 - t / N * TAU * 3 + y * 0.3) > 0.55 ? waterL : water;
    }));
    // 下流の端から落ちる水
    S.surf((u, v) => [LEN + 0.2, -7 + u * 14, -1.6 - v * 6], 60, 30, (u, v) => ((v * 3 - t / 8 + u * 5) % 1 + 1) % 1 < 0.22 ? foam : deep);
    // 流れる一枚の葉
    const k = t / N, x = -LEN + 6 + k * (LEN * 2 - 12);
    const sink = Math.min(1, k * 8, (1 - k) * 8);
    const turn = Math.sin(k * TAU) * 0.6 + 0.2;
    const y = Math.sin(k * TAU * 2) * 1.6;
    if (sink > 0.15) {
      const z = surfaceZ(x, y, t) + 1.2;
      S.at(Rz(turn), [x, y, z], [0, 0, 0], () => {
        S.hl(() => S.surf((u, v) => {
          const a = u * 2 - 1, w = Math.sin(u * Math.PI) * 4.6 * sink * (1 - 0.15 * a);
          const b = v * 2 - 1;
          return [x + a * 7 * sink, y + b * w, z + Math.abs(b) * 1.1 + a * a * 1.3];
        }, 90, 50, (u, v) => Math.abs(v - 0.5) < 0.06 || (((u * 6 + Math.abs(v - 0.5) * 5) % 1) < 0.14 && u < 0.85) ? leafD : leafC));
        S.wire([[x - 7 * sink, y, z + 1.4], [x - 10 * sink, y - 0.8, z + 1.6]], leafD[0]);
      });
    }
    S.twinkle(t, 6, [-14, 3, 1], hex("#6fdcff"), 2);
    S.twinkle(t, 28, [16, -2, 1], hex("#6fdcff"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobble_gutter_stream_iso;
}
]);
