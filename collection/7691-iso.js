window.pixelBatch("7691-iso",[
function(){
const bg_dry_dock_shipyard_iso = (() => {
  // 大きな木造帆船を建造する港の造船ドック　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.48, OX = 40, OY = 51;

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

  const stone = ramp("#b8ab98", 0.5), stoneD = ramp("#8f8376", 0.5), floorC = ramp("#7a7a86", 0.45), sea = ramp("#3d93c4", 0.45), seaL = ramp("#8fd4ea", 0.3);
  const rib = ramp("#e0a052", 0.55), hullC = ramp("#9a5a2e", 0.55), hullD = ramp("#6e3b22", 0.5), keel = ramp("#7c4a28", 0.55);
  const pole = ramp("#d9b477", 0.55), board = ramp("#e4c48c", 0.45), mast = ramp("#8a5a34", 0.55), white = ramp("#f8f8ff", 0.35), flagC = ramp("#e8424a", 0.45);

  function brick(x, y, z, nx, ny, nz) {
    if (nz > 0.5) return (Math.abs(((x + 80) % 9) - 4.5) > 3.9 || Math.abs(((y + 80) % 9) - 4.5) > 3.9) ? stoneD : stone;
    const u = nx > 0.5 ? y : x, row = Math.floor((z + 20) / 4);
    return ((z + 20) % 4 < 1) || (((u + 80 + row * 4) % 9) < 1) ? stoneD : stone;
  }

  // 船体の断面。q は前後(-1..1)
  function beam(q) { return 14.5 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 2.4)), 0.7) + 1; }
  function sheer(q) { return 17 + 8 * q * q; }
  function hull(q, a) { // a: -1(奥の舷) 〜 0(竜骨) 〜 1(手前の舷)
    const b = beam(q), h = sheer(q), k = Math.abs(a) * Math.PI / 2;
    return [q * 28, Math.sign(a) * Math.pow(Math.sin(k), 0.65) * b, 2 + (1 - Math.cos(k)) * (h - 2)];
  }

  function still(S) {
    // 乾ドックの床と奥の石壁
    S.box(-36, 36, -24, 24, -5, -2, floorC);
    S.g(() => S.box(-36, 36, -27, -20, -5, 13, stone, brick));
    S.g(() => S.box(-42, -36, -27, 24, -5, 13, stone, brick));
    S.g(() => S.box(-36, 36, -20, -17.4, -5, 4, stone, brick));
    // 手前の低い石段
    S.g(() => S.box(-42, 36, 20, 27, -5, 1, stone, brick));
    // 盤木
    for (const x of [-20, -7, 7, 20]) S.hl(() => S.box(x - 2.4, x + 2.4, -5, 5, -2, 1.4, hullD));
    // 下半分の外板
    S.g(() => S.surf((u, v) => hull(u * 1.9 - 0.95, v * 1.24 - 0.62), 260, 150, (u, v) => {
      const a = v * 1.24 - 0.62;
      return (Math.abs(a) * 11) % 1 < 0.17 ? hullD : hullC;
    }));
    // 肋骨
    for (let i = -4; i <= 4; i++) {
      const q = i * 0.215, pts = [];
      for (let j = -12; j <= 12; j++) pts.push(hull(q, j / 12));
      S.hl(() => S.chain(pts, 1.15, 1.15, rib));
    }
    S.hl(() => {
      S.chain([[-27.5, 0, 27], [-25, 0, 12], [-19, 0, 3], [-10, 0, 1.5], [12, 0, 1.5], [21, 0, 4], [26, 0, 14], [29, 0, 29]], 1.8, 1.8, keel);
    });
    for (const s of [-1, 1]) {
      const pts = [];
      for (let j = 0; j <= 20; j++) { const q = j / 10 - 1; pts.push(hull(q * 0.97, s)); }
      S.hl(() => S.chain(pts, 1.2, 1.2, keel));
    }
    // 足場
    S.hl(() => {
      for (const x of [-24, -8, 8, 24]) S.rod([x, 17, -2], [x, 17, 19], 0.9, 0.9, pole);
      for (const [a, b] of [[-24, -8], [8, 24]]) S.rod([a, 17, -1], [b, 17, 12], 0.6, 0.6, pole);
    });
    S.hl(() => S.box(-26, 26, 14.6, 18.6, 11, 12.6, board));
    S.hl(() => { for (const x of [-18, 2, 20]) S.rod([x, -16.5, -2], [x, -16.5, 26], 0.9, 0.9, pole); S.box(-22, 24, -18, -14.6, 19, 20.4, board); });
    // クレーン
    S.hl(() => {
      S.rod([-35, -21, 13], [-35, -21, 50], 2, 1.5, mast);
      S.rod([-35, -21, 45], [-17, -13, 40], 1.2, 1.2, mast);
      S.rod([-35, -21, 35], [-23, -15.6, 41.5], 0.8, 0.8, mast);
    });
  }

  // 翼を V 字に広げた白いカモメ
  function gull(S, p, flap, s) {
    S.hl(() => S.g(() => {
      S.ell(p[0], p[1], p[2], 3.2 * s, 3.2 * s, 2.8 * s, white);
      S.ball([p[0] + 2.4 * s, p[1] + 2.4 * s, p[2] + 2 * s], 2.3 * s, white);
      for (const side of [-1, 1]) {
        const mid = [p[0] + side * 4.4 * s, p[1] - side * 4.4 * s, p[2] + (4 + flap * 3) * s];
        const tip = [p[0] + side * 9 * s, p[1] - side * 9 * s, p[2] + (3 + flap * 6) * s];
        S.chain([p, mid], 2.3 * s, 1.7 * s, white);
        S.chain([mid, tip], 1.7 * s, 0.9 * s, white);
        S.ball(tip, 1.1 * s, ramp("#5c6076", 0.4));
      }
    }));
    S.stamp([p[0] + 4 * s, p[1] + 4 * s, p[2] + 2 * s], ["YY"], { Y: hex("#f5a623") }, 8);
  }

  function move(t, S) {
    const ph = t / N * TAU;
    // ドックの外の海
    S.g(() => S.surf((u, v) => [36 + u * 8, -27 + v * 54, -3.4 + Math.sin(v * 24 - ph * 2) * 0.5], 50, 220, (u, v) => {
      return ((v * 9 - t / N * 2 + u * 1.7) % 1 + 1) % 1 < 0.14 ? seaL : sea;
    }));
    // クレーンの吊り荷と旗
    const swing = Math.sin(ph) * 1.6;
    S.wire([[-18, -13.4, 40], [-18 + swing, -13.4, 29]], OUT);
    S.hl(() => S.box(-21.5 + swing, -14.5 + swing, -15, -12, 25, 29, board));
    S.hl(() => S.surf((u, v) => {
      const w = Math.sin(u * 7 - ph * 2) * 1.8 * u;
      return [-35 + u * 15 + w * 0.4, -21 - u * 1 + w, 49 + v * 9 * (1 - u * 0.45) + u * 2];
    }, 90, 50, flagC));
    // 白いカモメ
    const k = t / N;
    const gx = -20 + 48 * k;
    gull(S, [gx, -24 + 8 * k, 44 + Math.sin(k * TAU * 2) * 2], Math.sin(ph * 4), 1.15);
    const k2 = (k + 0.5) % 1;
    gull(S, [-32 + 26 * k2, 10 - 10 * k2, 40 + Math.sin(k2 * TAU) * 3], Math.sin(ph * 4 + 2), 0.85);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_dry_dock_shipyard_iso;
},
function(){
const ui_web_batch_select_cards_iso = (() => {
  // 三枚のカードに緑の印が順に点く一括選択UI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.7, OX = 35, OY = 49;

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

  const card = ramp("#f8f9ff", 0.28), edgeC = ramp("#aab2d0", 0.45), tray = ramp("#5d6590", 0.5), trayL = ramp("#7880ac", 0.45);
  const thumbs = ["#62a8f0", "#f79ab8", "#f6c445"].map(c => ramp(c, 0.35)), thumbsD = ["#3f7fd0", "#d9688e", "#d99a22"].map(c => ramp(c, 0.35));
  const bar = ramp("#b9c0da", 0.3), barD = ramp("#8d95b8", 0.3), ring = ramp("#8a93ba", 0.4), green = ramp("#24b85c", 0.45), white = ramp("#ffffff", 0.2), sel = ramp("#3fd07a", 0.4);
  const W2 = 12, H = 34;

  // 角丸カード。z0 は下端、y は面の位置
  function panel(S, x, y, z0, lit, i, pop) {
    const z1 = z0 + H, r = 3.5;
    const pts = [];
    for (const [cx, cz, a0] of [[x + W2 - r, z1 - r, 0], [x - W2 + r, z1 - r, 1], [x - W2 + r, z0 + r, 2], [x + W2 - r, z0 + r, 3]]) {
      for (let k = 0; k <= 4; k++) { const a = (a0 + k / 4) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
    }
    const bx = x + W2 - 3.6, bz = z1 - 3.6;
    S.hl(() => S.ypr(y - 1.2, y + 1.2, pts, card, (lx, ly, lz, nx, ny) => {
      if (ny < 0.5) return lit ? sel : edgeC;
      const u = lx - x, v = lz - z0;
      if (lit && (Math.abs(u) > W2 - 1.5 || v < 1.5 || v > H - 1.5)) return sel;
      if (Math.abs(u) < W2 - 2.6 && v > 13 && v < 26) {
        const hill = 17 + 4 * Math.max(0, 1 - Math.abs(u + 2) / 6) + 2 * Math.max(0, 1 - Math.abs(u - 4) / 4);
        if (Math.hypot(u - 4, v - 22) < 2) return white;
        return v < hill ? thumbsD[i] : thumbs[i];
      }
      if (v > 8 && v < 10.6 && u > -W2 + 2.6 && u < W2 - 3) return barD;
      if (v > 3.6 && v < 6 && u > -W2 + 2.6 && u < 2) return bar;
      return card;
    }));
    // 丸チェック枠
    const R = 5.2 + pop;
    S.hl(() => S.ypr(y + 0.8, y + 2.6, Array.from({ length: 20 }, (_, k) => [bx + Math.cos(k * TAU / 20) * R, bz + Math.sin(k * TAU / 20) * R]), lit ? green : ring, (lx, ly, lz, nx, ny) => {
      if (lit) return green;
      return ny > 0.5 && Math.hypot(lx - bx, lz - bz) < R - 1.7 ? white : ring;
    }));
    if (lit) {
      for (const d of [0, 0.9]) S.ink([[bx - 3, y + 2.9, bz - d], [bx - 1, y + 2.9, bz - 2.2 - d], [bx + 3.2, y + 2.9, bz + 2.6 - d]], WHITE, 3);
    }
    return [bx, y + 3, bz];
  }

  function still(S) {
    S.g(() => S.zpr(-4, 0, [[-28, 8], [-8, 28], [8, 28], [28, -8], [28, -28], [8, -28], [-28, -8]], tray, (x, y, z, nx, ny, nz) => nz > 0.5 ? trayL : tray));
  }

  function move(t, S) {
    const at = [8, 18, 28];
    for (let i = 2; i >= 0; i--) {
      const x = -14 + i * 14, y = 14 - i * 14;
      const since = t - at[i];
      const lit = since >= 0 && t < 44;
      const hopz = lit && since < 8 ? Math.sin(since / 8 * Math.PI) * 4.5 : 0;
      const pop = lit && since < 4 ? [1.8, 1.2, 0.6, 0.2][since] : 0;
      const p = panel(S, x, y, 2 + hopz, lit, i, pop);
      if (lit) S.twinkle(t, at[i] + 1, [p[0] + 5, p[1], p[2] + 5], hex("#3fdc78"), 3);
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
return ui_web_batch_select_cards_iso;
},
function(){
const person_tea_blender_sommelier_iso = (() => {
  // 茶葉の香りを確かめる白衣のお茶ブレンダー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.91, OX = 32, OY = 65;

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

  const skin = ramp("#ffd3b0", 0.32), hair = ramp("#5a3728", 0.55), hairL = ramp("#7d5138", 0.5), coat = ramp("#f7f8fc", 0.3), coatD = ramp("#c9cfe2", 0.38);
  const shirt = ramp("#5f9a63", 0.45), pants = ramp("#4a4766", 0.5), shoe = ramp("#4d3428", 0.5), silver = ramp("#cfd8ea", 0.55);
  const tea = ramp("#6fb040", 0.55), teaD = ramp("#3f7a30", 0.5), wood = ramp("#b9804c", 0.5), tin = ramp("#2f8f7a", 0.5), tinL = ramp("#e8c66a", 0.45), cup = ramp("#f4f1ea", 0.3), liquor = ramp("#c9c04a", 0.4);
  const EYE = hex("#2a1a24"), CHEEK = hex("#ff9a8c"), MOUTH = hex("#a8404e"), AROMA = hex("#a8e26a"), AROMA2 = hex("#74c653");
  const TURN = -0.72;

  function spin(fn, S) { S.at(Rz(TURN), [0, 0, 0], [0, 0, 0], fn); }

  function still(S) {
    spin(() => {
      // 脚
      for (const s of [-1, 1]) {
        S.hl(() => S.rod([s * 4, 0, 1], [s * 4, 0, 13], 3, 3, pants));
        S.hl(() => S.ell(s * 4.4, 1.8, 1.8, 3.4, 4.6, 2.4, shoe));
      }
      // 白衣
      S.hl(() => S.cyl(0, 0, 9, 29, 10.8, 7.2, coat, (x, y, z, nx, ny, nz) => {
        if (y > 0 && nz < 0.5) {
          if (z > 20 && Math.abs(x) < (z - 20) * 0.5) return shirt;
          if (Math.abs(x) < 0.7) return coatD;
          if (z > 20 && Math.abs(Math.abs(x) - (z - 20) * 0.5 - 1.2) < 0.8) return coatD;
          if (Math.abs(Math.abs(x) - 5.2) < 2.4 && Math.abs(z - 14.5) < 0.7) return coatD;
        }
        return coat;
      }));
      S.dot([1.6, 9.8, 16], coatD[0], 4);
      S.dot([1.6, 9.2, 19], coatD[0], 4);
      // 左手を腰の横に
      S.hl(() => S.rod([-7.5, 0, 26], [-13, 2, 17], 3.3, 2.7, coat));
      S.hl(() => S.ball([-13.5, 2.5, 15], 2.6, skin));
      // 頭
      S.hl(() => S.ell(0, 0, 41, 12.6, 12, 12.2, skin));
      // 髪（後ろと上を覆い、顔の前面は開ける）
      S.hl(() => S.surf((u, v) => {
        const a = u * TAU, b = v * Math.PI * 0.92;
        return [Math.cos(a) * Math.sin(b) * 13.6, Math.sin(a) * Math.sin(b) * 13.2 - 0.3, 41.4 + Math.cos(b) * 13];
      }, 260, 130, (u, v) => {
        const a = u * TAU, b = v * Math.PI * 0.92;
        const x = Math.cos(a) * Math.sin(b) * 13.6, y = Math.sin(a) * Math.sin(b) * 13.2, z = 41.4 + Math.cos(b) * 13;
        const fringe = 46.6 - Math.abs(((x + 30) % 5) - 2.5) * 0.9 + (x < -4 ? -2 : 0);
        if (y > 4.6 && z < fringe && Math.abs(x) < 10.8) return null;
        if (y > 1 && z < 35 && Math.abs(x) < 12) return null;
        if (z < 31.5) return null;
        return (z > 48 && z < 50.6 && y > 0) ? hairL : hair;
      }));
      S.hl(() => S.ball([0, -9, 52], 5.4, hair));
      for (const s of [-1, 1]) S.ell(s * 12.4, 0.5, 39.5, 1.8, 2.6, 3, skin);
    }, S);
    // 茶缶と湯のみを置いた小卓
    S.hl(() => S.cyl(19, -11, 13, 16, 10, 10, wood));
    S.hl(() => S.cyl(19, -9, 0, 13, 2.6, 2.2, wood));
    S.hl(() => S.cyl(19, -9, 0, 2, 7, 6, wood));
    S.hl(() => S.cyl(17, -16, 16, 27, 4.2, 4.2, tin, (x, y, z, nx, ny, nz) => nz > 0.5 || z > 24.4 ? tinL : Math.abs(z - 20) < 1.6 ? cup : tin));
    S.hl(() => S.cup(20, -5, 16, 21, 3, 4, 1.1, 19.6, cup, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 20, y + 5) < 2.9) ? liquor : cup));
  }

  function move(t, S) {
    const ph = t / N * TAU;
    // 茶匙を鼻先へすっと寄せる
    const k = 0.5 - 0.5 * Math.cos(ph);
    const sniff = k > 0.68;
    spin(() => {
      const hand = [14 - k * 1.6, 12 - k * 0.8, 21 + k * 3];
      const bowl = [6 - k * 2.4, 17.6 - k * 2.6, 28 + k * 4];
      S.hl(() => S.g(() => S.chain([[7.8, 0, 26], [13.8, 5, 19 + k * 1.5], hand], 3.2, 2.6, coat)));
      S.hl(() => S.ball(hand, 2.7, skin));
      S.hl(() => S.rod(hand, bowl, 0.9, 0.9, silver));
      S.hl(() => S.ell(bowl[0] - 0.8, bowl[1], bowl[2], 3.8, 3.2, 1.6, silver));
      S.hl(() => S.g(() => {
        for (const [dx, dy, dz, m] of [[-1.8, 0, 1.4, tea], [0.6, 0.6, 1.8, teaD], [-0.6, -0.8, 2.4, tea], [-2.6, 0.6, 1.2, teaD], [0.2, 0, 2.8, tea]]) S.ell(bowl[0] + dx, bowl[1] + dy, bowl[2] + dz, 1.6, 1.3, 1, m);
      }));
      // 顔
      for (const s of [-1, 1]) {
        const e = [s * 5, 11.2, 40.4];
        if (sniff) S.stamp(e, [".KK.", "K..K"], { K: EYE }, 5);
        else S.stamp(e, ["KK", "KW", "KK"], { K: EYE, W: WHITE }, 5);
        S.stamp([s * 7.6, 10, 36.8], ["CCC"], { C: CHEEK }, 5);
        S.ink([[s * 3.6, 11.4, 44], [s * 6.4, 10.6, 44]], hair[1], 4);
      }
      S.stamp([0, 12, 35.4], sniff ? ["M..M", ".MM."] : ["M...M", ".MMM."], { M: MOUTH }, 5);
      // 淡緑の香り線
      for (let j = 0; j < 3; j++) {
        const q = (t / 24 + j / 3) % 1;
        const base = [bowl[0] + 7 + j * 3, bowl[1] - 5 - j * 2, bowl[2] + 2 + q * 13];
        const pts = [];
        for (let i = 0; i <= 6; i++) pts.push([base[0] + Math.sin(i * 0.8 - q * TAU * 2 + j) * 1.3 - 1, base[1], base[2] + i * 1.1]);
        if (q < 0.9 && j < 3) S.wire(pts, q < 0.55 ? AROMA2 : AROMA, 3);
      }
    }, S);
    S.steam([20, -5, 23], 9, t, 1, 1.2);
    if (sniff) S.twinkle(t, 20, [-17, 6, 50], hex("#9be05a"), 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_tea_blender_sommelier_iso;
},
function(){
const ui_game_world_map_scroll_iso = (() => {
  // 折り目が開いて島々が現れる全体地図ボタンUI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.57, OX = 40, OY = 40;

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

  const paper = ramp("#ecd29a", 0.4), paperD = ramp("#c9a866", 0.45), sea = ramp("#5fb4dc", 0.4), seaD = ramp("#3f8fc4", 0.4), foam = ramp("#c9ecf8", 0.2);
  const grass = ramp("#5fae4a", 0.45), grassD = ramp("#3f8a3a", 0.45), sand = ramp("#f4dfa0", 0.3), mount = ramp("#8d6a48", 0.5), snow = ramp("#f6f4ee", 0.25);
  const redc = ramp("#e23a3a", 0.45), plate = ramp("#7a5138", 0.55), plateT = ramp("#a8744a", 0.5), trim = ramp("#f0bc46", 0.45);
  const W2 = 30, D2 = 20;

  const isles = [[-19, -5, 8.5, 6.5], [-9, 9, 5, 4], [3, -7, 6, 5], [16, 3, 11, 10], [22, -11, 4, 3]];
  const route = [[-19, -3], [-12, 2], [-6, -2], [2, -6], [8, -1], [13, 4]];

  function land(x, y) {
    let best = 9;
    for (const [cx, cy, rx, ry] of isles) {
      const a = Math.atan2(y - cy, x - cx);
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry) / (1 + 0.16 * Math.sin(a * 3 + cx) + 0.08 * Math.sin(a * 5));
      best = Math.min(best, d);
    }
    return best;
  }

  function chart(x, y) {
    if (Math.abs(x) > W2 - 3 || Math.abs(y) > D2 - 3) return (Math.abs(x) > W2 - 1.2 || Math.abs(y) > D2 - 1.2) ? paperD : paper;
    const d = land(x, y);
    if (d < 1) {
      if (Math.abs(x + 20) + Math.abs(y + 7) * 1.1 < 4.6) return y + 7 < -2 ? snow : mount;
      if (Math.abs(x - 3) + Math.abs(y + 8) < 3) return grassD;
      return d > 0.76 ? sand : grass;
    }
    if (d < 1.25) return foam;
    return ((x + y * 3 + 200) % 13 < 2 && (y + 60) % 7 < 1.3) ? foam : sea;
  }

  function still(S) {
    // ボタンの台座
    const pts = [];
    for (const [cx, cy, a0] of [[31, 21, 0], [-31, 21, 1], [-31, -21, 2], [31, -21, 3]]) {
      for (let k = 0; k <= 4; k++) { const a = (a0 + k / 4) * Math.PI / 2; pts.push([cx + Math.cos(a) * 5, cy + Math.sin(a) * 5]); }
    }
    S.g(() => S.zpr(-7, -1, pts, plate, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.abs(x) > 33 || Math.abs(y) > 23) ? trim : plateT;
      return z > -2.6 ? trim : plate;
    }));
  }

  function move(t, S) {
    const open = 7 + Math.sin(t / N * TAU) * 3.4;
    // 三つ折りの高さ（面ごとに山と谷）
    const fold = x => {
      const k = (x + W2) / (W2 * 2 / 3);
      return 1 + (k < 1 ? 1 - k : k < 2 ? k - 1 : 3 - k) * open;
    };
    const width = 1 - (open - 7) * 0.012;
    for (let p = 0; p < 3; p++) {
      S.hl(() => S.g(() => S.surf((u, v) => {
        const x = -W2 + (p + u) * W2 * 2 / 3, y = -D2 + v * D2 * 2;
        return [x * width, y, fold(x)];
      }, 110, 210, (u, v) => chart(-W2 + (p + u) * W2 * 2 / 3, -D2 + v * D2 * 2))));
    }
    // 航路の点線
    for (let i = 0; i < route.length - 1; i++) {
      const a = route[i], b = route[i + 1];
      for (let k = 0.15; k < 1; k += 0.42) {
        const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
        for (const [dx, dy] of [[0, 0], [0.9, 0], [0, 0.9]]) S.dot([(x + dx) * width, y + dy, fold(x + dx) + 0.4], hex("#7a2f2a"), 4);
      }
    }
    // 目的地の赤いバツ印（ぽわんと脈打つ）
    const beat = (t % 24) / 24;
    const pulse = beat < 0.35 ? Math.sin(beat / 0.35 * Math.PI) : 0;
    const cx = 16, cy = 3;
    const small = [
      "KKK...KKK", "KRRK.KRRK", "KRRRKRRRK", ".KRRRRRK.", "..KRRRK..", ".KRRRRRK.", "KRRRKRRRK", "KRRK.KRRK", "KKK...KKK"];
    const big = [
      "KKKK.....KKKK", "KPRRK...KRRRK", "KRRRRK.KRRRRK", "KKRRRRKRRRRKK", "..KRRRRRRRK..", "...KRRRRRK...", "..KRRRRRRRK..",
      "KKRRRRKRRRRKK", "KRRRRK.KRRRRK", "KRRRK...KRRRK", "KKKK.....KKKK"];
    S.stamp([cx * width, cy, fold(cx) + 3 + pulse * 2], pulse > 0.45 ? big : small, { K: OUT, R: redc[2], P: redc[4] }, 99);
    if (beat > 0.18 && beat < 0.6) {
      const rr = 9 + (beat - 0.18) * 22;
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * TAU, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (Math.abs(x) < W2 - 1 && Math.abs(y) < D2 - 1) S.dot([x * width, y, fold(x) + 0.5], i % 2 ? WHITE : hex("#ff8a7a"), 3);
      }
    }
    S.twinkle(t, 30, [-24, 10, 16], hex("#ffd35a"), 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_world_map_scroll_iso;
},
function(){
const airport_catering_lift_truck_iso = (() => {
  // 荷箱が高く昇降する空港の機内食運搬車　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.68, OX = 39, OY = 62;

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

  const white = ramp("#f1f3fa", 0.34), whiteD = ramp("#c4cade", 0.4), blue = ramp("#2f74d6", 0.5), glass = ramp("#8fd0ee", 0.45), glassL = ramp("#dff4ff", 0.2);
  const chassis = ramp("#555a72", 0.55), tire = ramp("#302c3c", 0.55), hub = ramp("#c6ccdc", 0.5), amber = ramp("#ffae2a", 0.35), redc = ramp("#e8464a", 0.45), yellow = ramp("#ffd13a", 0.45);

  function wheel(S, x, y) {
    const s = Math.sign(y);
    S.hl(() => S.rod([x, y - 2.6 * s, 6], [x, y + 2.6 * s, 6], 6.2, 6.2, tire));
    S.hl(() => S.rod([x, y + 2.4 * s, 6], [x, y + 3.4 * s, 6], 2.8, 2.8, hub));
  }

  function still(S) {
    for (const x of [-20, 19]) wheel(S, x, -11);
    // 車台
    S.g(() => S.box(-30, 30, -10, 10, 6, 11, chassis, (x, y, z, nx, ny, nz) => (ny > 0.5 && z < 7.6) || (ny > 0.5 && Math.abs(x + 3) < 8 && z < 9.4) ? yellow : chassis));
    for (const x of [-20, 19]) wheel(S, x, 11);
    // 運転席
    S.hl(() => S.g(() => S.ypr(-12, 12, [[14, 11], [32, 11], [32, 20], [28, 30], [14, 30]], white, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (z > 19.5 && z < 27.5 && x > 17.5 && x < 29.5 - (z - 20) * 0.4) return (x - z > -1.5 && x - z < 1) ? glassL : glass;
        if (z > 14.5 && z < 16.6) return blue;
        if (Math.abs(x - 17) < 0.55 && z < 28) return whiteD;
        return white;
      }
      if (nx > 0.5) {
        if (z > 21 && Math.abs(y) < 10) return Math.abs(y - z + 26) < 1.3 ? glassL : glass;
        if (z > 14.5 && z < 16.6) return blue;
        if (z < 14 && Math.abs(Math.abs(y) - 8) < 2.4) return amber;
        if (z < 14 && Math.abs(y) < 4) return chassis;
        return white;
      }
      return white;
    })));
    S.box(31.5, 33.4, -11, 11, 8, 11.5, chassis);
    S.ink([[25.5, 12.2, 17.6], [27.5, 12.2, 17.6]], OUT, 3);
  }

  function move(t, S) {
    const k = 0.5 - 0.5 * Math.cos(t / N * TAU);
    const h = 8 + k * 20, z0 = 11.6, z1 = z0 + h;
    // X 字の青いシザーズ
    for (const y of [-8.6, 8.6]) {
      S.hl(() => {
        const half = Math.sqrt(Math.max(64, 30 * 30 - h * h)) / 2 + 2;
        S.rod([-9 - half, y, z0], [-9 + half, y, z1], 1.7, 1.7, blue);
        S.rod([-9 + half, y, z0], [-9 - half, y, z1], 1.7, 1.7, blue);
        S.ball([-9, y + Math.sign(y) * 1.4, (z0 + z1) / 2], 2.1, hub);
      });
    }
    S.hl(() => S.rod([-9, 0, z0], [-7, 0, z1], 1.2, 1.2, hub));
    // 上下する荷箱
    S.hl(() => S.box(-28, 11, -12, 12, z1, z1 + 2.6, chassis));
    const bz = z1 + 2.6;
    S.hl(() => S.g(() => S.box(-29, 12, -12.6, 12.6, bz, bz + 19, white, (x, y, z, nx, ny, nz) => {
      const v = z - bz;
      if (ny > 0.5) {
        if (v > 3.4 && v < 6.6) return blue;
        if (v >= 6.6 && v < 8) return amber;
        if (x < -26.6 || x > 9.6 || v > 17) return whiteD;
        if (((x + 60) % 7.4) < 0.9 && v > 8) return whiteD;
        return white;
      }
      if (nx > 0.5) {
        if (v > 3.4 && v < 6.6) return blue;
        if (Math.abs(y) < 0.6 || Math.abs(Math.abs(y) - 10.4) < 0.6 || v > 17) return chassis;
        if (Math.abs(Math.abs(y) - 2.4) < 0.9 && v > 7 && v < 12) return chassis;
        return whiteD;
      }
      return (Math.abs(x + 8) < 7 && Math.abs(y) < 5) ? whiteD : white;
    })));
    // 運転席へ張り出す作業台
    S.hl(() => S.box(12, 21, -10, 10, bz + 0.2, bz + 2, hub));
    for (const y of [-9.4, 9.4]) {
      S.rod([20.4, y, bz + 2], [20.4, y, bz + 8], 0.7, 0.7, yellow);
      S.rod([12, y, bz + 8], [20.4, y, bz + 8], 0.7, 0.7, yellow);
    }
    const blink = Math.floor(t / 6) % 2 === 0;
    S.hl(() => S.cyl(20, 0, 30, 33, 2.4, 1.6, blink ? amber : redc));
    if (blink) S.star([20, 0, 34], 2, hex("#ffae2a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return airport_catering_lift_truck_iso;
},
function(){
const bamboo_silk_weaving_hut_iso = (() => {
  // 軒先に色鮮やかな反物を干す高床の機織り小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.66, OX = 41, OY = 55;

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

  const bam = ramp("#6fae3e", 0.55), bamD = ramp("#4c8230", 0.55), bamL = ramp("#a7d060", 0.45), wallC = ramp("#cfb060", 0.5), wallD = ramp("#a4863f", 0.5);
  const floorC = ramp("#c9a05a", 0.5), straw = ramp("#c28f38", 0.55), strawD = ramp("#8a5a26", 0.5), strawL = ramp("#e0b552", 0.45), dark = ramp("#4a3328", 0.5);
  const soil = ramp("#8a9a58", 0.45), wood = ramp("#8a5a34", 0.55), thread = ramp("#f4eee0", 0.3);
  const reds = ramp("#e23c3c", 0.5), yell = ramp("#f8c22c", 0.45), purp = ramp("#8a48c4", 0.5), gold = ramp("#ffe7a0", 0.3);

  function thatch(x, y, z, nx, ny, nz) {
    const row = (z + Math.sin(x * 1.9) * 0.9 + 60) % 5.2;
    if (row < 1.2) return strawD;
    return ((x * 7 + 300) % 11 < 1.6) ? strawL : straw;
  }

  function still(S) {
    S.g(() => S.zpr(-3, 0, [[-27, -20], [23, -20], [27, -16], [27, 22], [23, 26], [-27, 26], [-31, 22], [-31, -16]], soil));
    // 高床の竹柱と筋交い
    S.hl(() => {
      for (const x of [-22, 0, 22]) for (const y of [-15, 13]) S.rod([x, y, 0], [x, y, 17], 2.1, 2.1, bam, (lx, ly, lz) => (lz % 6) < 1 ? bamD : bam);
      S.rod([-22, 13, 2], [0, 13, 13], 1, 1, bamD);
      S.rod([22, 13, 2], [22, -15, 13], 1, 1, bamD);
    });
    // 床
    S.hl(() => S.box(-25, 25, -18, 17, 17, 20.4, floorC, (x, y, z, nx, ny, nz) => nz > 0.5 ? (((x + 60) % 4) < 0.9 ? wallD : floorC) : wallD));
    // 奥と左右の壁
    S.g(() => S.box(-21, 21, -16, -13, 20, 41, wallC, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x + 2) < 8 && z > 26 && z < 36) return (Math.abs(x + 2) < 0.6 || Math.abs(z - 31) < 0.6) ? bamD : dark;
      return ((x + 60) % 4.4) < 1.1 ? wallD : wallC;
    }));
    S.g(() => S.box(-21, -18, -13, 3, 20, 41, wallC, (x, y) => ((y + 60) % 4.4) < 1.1 ? wallD : wallC));
    S.hl(() => { for (const x of [-21, 21]) for (const y of [-14, 9]) S.rod([x, y, 20], [x, y, 42], 1.8, 1.8, bam, (lx, ly, lz) => (lz % 7) < 1 ? bamL : bam); });
    // 機織り機
    S.hl(() => {
      for (const x of [-7, 13]) { S.box(x - 1, x + 1, -6, -4, 20, 33, wood); S.box(x - 1, x + 1, 2, 4, 20, 27, wood); }
      S.rod([-8, -5, 32], [14, -5, 32], 1.3, 1.3, wood);
      S.rod([-8, 3, 27], [14, 3, 27], 1.6, 1.6, wood);
    });
    S.g(() => S.surf((u, v) => [-5 + u * 16, -5 + v * 8, 32.6 - v * 4.4], 70, 40, (u, v) => v > 0.62 ? (v > 0.8 ? reds : yell) : ((u * 9) % 1 < 0.42 ? thread : null)));
    // 茅葺き屋根
    S.hl(() => S.g(() => S.xpr(-27, 27, [[-23, 39], [-20, 38], [0, 52], [0, 57]], straw, thatch)));
    S.hl(() => S.g(() => S.xpr(-27, 27, [[0, 57], [0, 52], [14, 40.5], [17.5, 42]], straw, thatch)));
    S.g(() => S.xpr(19, 21, [[-18, 40], [14, 40], [0, 52]], wallC, (x, y, z) => ((z + 60) % 4) < 1 ? wallD : wallC));
    S.hl(() => S.rod([-28, 0, 57], [28, 0, 57], 2, 2, strawD));
    // はしご
    S.hl(() => {
      for (const x of [-25, -18]) S.rod([x, 25, 0], [x, 17, 20], 1.1, 1.1, bamL);
      for (let i = 1; i < 5; i++) S.rod([-25, 25 - i * 1.6, i * 4], [-18, 25 - i * 1.6, i * 4], 0.9, 0.9, bamL);
    });
  }

  function move(t, S) {
    const ph = t / N * TAU;
    // 手すり
    S.hl(() => {
      for (const x of [-13, 1, 15, 24]) S.rod([x, 16, 20], [x, 16, 28], 1.2, 1.2, bam);
      S.rod([-15, 16.5, 28], [25, 16.5, 28], 1.5, 1.5, bamL);
    });
    // 風になびく反物
    [[-12, reds, 0], [1, yell, 1.3], [14, purp, 2.6]].forEach(([x0, m, off]) => {
      const wave = (u, v) => Math.sin(v * 5.2 - ph * 2 + off + u * 1.6) * 3 * v + 3.4 * v * v;
      S.hl(() => S.g(() => S.surf((u, v) => [x0 + u * 10 + Math.sin(ph + off - v * 2) * 1.6 * v, 18.2 + wave(u, v), 29 - v * 27], 70, 130, (u, v) => {
        if (v > 0.93 && (u * 8) % 1 < 0.35) return null;
        if (v > 0.74 && v < 0.79 || v > 0.83 && v < 0.86) return gold;
        return m;
      })));
    });
    S.twinkle(t, 14, [-4, 22, 18], hex("#ffd35a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_silk_weaving_hut_iso;
},
function(){
const bee_honeycomb_gauntlet_iso = (() => {
  // 六角の蜂の巣模様が黄金に輝く蜜蜂の籠手　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24, K = 0.96, OX = 41, OY = 64;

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

  const iron = ramp("#46414f", 0.55), ironL = ramp("#6b6478", 0.5), gold = ramp("#f2b12c", 0.55), goldL = ramp("#ffd967", 0.4);
  const amber = ramp("#e8600c", 0.3), amberL = ramp("#ff9218", 0.2), glow = ramp("#ffdc55", 0.1);

  let beat = 0;
  // 六角形の升目。戻り値は中心からの六角距離（1が境界）
  function hexAt(a, b, s) {
    const h = s * 1.732;
    let best = 9;
    const j0 = Math.floor(b / h);
    for (let j = j0; j <= j0 + 1; j++) {
      const i0 = Math.floor(a / (s * 3));
      for (let i = i0; i <= i0 + 1; i++) {
        for (const [ox, oy] of [[0, 0], [s * 1.5, h / 2]]) {
          const dx = Math.abs(a - (i * s * 3 + ox)), dy = Math.abs(b - (j * h + oy));
          best = Math.min(best, Math.max(dy / (h / 2), (dx + dy / 1.732) / s));
        }
      }
    }
    return best;
  }

  // 金の六角板。縁は黒鉄、隙間は脈打つ琥珀光
  function comb(a, b) {
    const d = hexAt(a, b, 5.6);
    if (d > 0.84) return beat > 0.6 ? (beat > 0.88 ? glow : amberL) : amber;
    if (d > 0.66) return iron;
    return d < 0.3 ? goldL : gold;
  }

  // 前腕の筒
  function cuff(x, y, z, nx, ny, nz) {
    if (nz > 0.5) return iron;
    if (z < 3) return gold;
    if (z < 4.8 || z > 22.6) return iron;
    if (z > 20.8) return goldL;
    return comb((Math.atan2(y, x) - 1.2) * 13.5, z - 12.6);
  }

  function still() {}

  function move(t, S) {
    beat = 0.5 - 0.5 * Math.cos(t / 24 * TAU);
    const tilt = Math.sin(t / N * TAU) * 0.025;
    S.at(Rz(-0.18), [0, 0, 0], [0, 0, 0], () => S.at(Ry(tilt), [0, 0, 0], [0, 0, 0], () => {
      S.hl(() => S.cyl(0, 0, 0, 25, 14.6, 11, iron, cuff));
      S.hl(() => S.cyl(0, 0, 24, 28, 9.2, 9.2, ironL));
      // 手の甲（大きな蜂の巣装甲）
      S.hl(() => S.g(() => S.ypr(-7, 8, [[-11, 27], [11, 27], [13.5, 33], [13.5, 46], [-13.5, 46], [-13.5, 33]], iron, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) return Math.abs(x) > 11.8 || z < 29 || z > 44.4 ? ironL : comb(x, z - 37);
        if (nz > 0.5) return ironL;
        return nx > 0.5 && z > 33 && z < 43 && Math.abs(y) < 4.5 ? gold : iron;
      })));
      // 握った指（4本）と金の拳当て
      for (let i = 0; i < 4; i++) {
        const x = -10.2 + i * 6.8;
        S.hl(() => S.g(() => {
          S.rod([x, 6, 49], [x, -6, 48], 3.1, 3.1, iron);
          S.ball([x, 6, 49], 3.1, iron);
          S.ball([x, -6, 48], 3.1, iron);
        }));
        S.hl(() => S.box(x - 2.6, x + 2.6, 6.8, 10.4, 46.4, 51.4, gold));
        S.hl(() => S.rod([x, 8.6, 50], [x, 9.4, 55.4], 2, 0.4, goldL));
      }
      // 親指
      S.hl(() => S.g(() => {
        S.rod([13, 3, 30], [17, 8, 36], 4, 3.6, iron);
        S.rod([17, 8, 36], [12, 11, 42], 3.6, 3, iron);
        S.ball([17, 8, 36], 3.7, iron);
        S.ball([12, 11, 42], 3, iron);
      }));
      S.hl(() => S.ell(17.6, 10, 36.4, 2.4, 2.4, 2.8, gold));
    }));
    // 立ちのぼる琥珀の光の粒
    const motes = [[-19, 8, 0], [21, -4, 0.33], [-17, -10, 0.66], [18, 12, 0.5]];
    for (const [x, y, off] of motes) {
      const k = (t / N + off) % 1;
      const r = Math.sin(k * Math.PI) * 2.6;
      if (r > 0.8) S.star([x, y, 8 + k * 32], Math.round(r), hex("#ff9d1f"));
    }
    S.twinkle(t, 20, [-6, 10, 42], hex("#ffd35a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bee_honeycomb_gauntlet_iso;
},
function(){
const corkscrew_hazel_branch_iso = (() => {
  // くるくると螺旋状にうねる不思議な雲竜ハシバミ枝　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.6, OX = 43, OY = 60;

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

  const bark = ramp("#9a5236", 0.55), barkD = ramp("#6e3626", 0.5), barkL = ramp("#c4784c", 0.45), catkin = ramp("#eede7a", 0.45), catkinD = ramp("#c9ab46", 0.45);
  const bud = ramp("#8fbc48", 0.5), flower = ramp("#e0486a", 0.4), soil = ramp("#7a5a44", 0.55), moss = ramp("#6c9a44", 0.5);

  // 幹や枝を、進行方向のまわりにくるくる巻きながら伸ばす
  function twist(a, b, amp, turns, ph, n) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d);
    const u = d.map(v => v / l);
    let s = [u[1], -u[0], 0];
    const sl = Math.hypot(...s);
    s = sl < 0.01 ? [1, 0, 0] : s.map(v => v / sl);
    const w = [u[1] * s[2] - u[2] * s[1], u[2] * s[0] - u[0] * s[2], u[0] * s[1] - u[1] * s[0]];
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, q = k * turns * TAU + ph, m = amp * Math.sin(Math.min(1, k * 2.4) * Math.PI / 2);
      pts.push([0, 1, 2].map(j => a[j] + d[j] * k + (s[j] * Math.cos(q) + w[j] * Math.sin(q) - (s[j] * Math.cos(ph) + w[j] * Math.sin(ph)) * (1 - k)) * m));
    }
    return pts;
  }

  // [枝の根元, 先端, 巻き幅, 巻き数, 位相, 太さ始, 太さ終]
  const limbs = [
    [[0, 0, 2], [-2, 2, 44], 5, 1.7, 0, 4.4, 2.8],
    [[-2, 2, 44], [-8, -4, 70], 3.6, 1.6, 1, 2.6, 1.1],
    [[0, 0, 30], [-27, 17, 52], 3.8, 2, 2, 2.6, 1.1],
    [[-1, 1, 40], [25, -17, 58], 3.8, 2, 4, 2.6, 1.1],
    [[0, 1, 18], [18, -3, 31], 3, 1.5, 3, 2, 1],
    [[-12, 8, 41], [-20, 10, 66], 2.6, 1.4, 5, 1.6, 0.9],
    [[11, -7, 47], [17, -6, 70], 2.6, 1.3, 2.2, 1.6, 0.9]
  ];
  const paths = limbs.map(([a, b, amp, turns, ph]) => twist(a, b, amp, turns, ph, 40));
  // 花穂の付け根 [枝番号, 位置, 長さ, 位相]
  const tails = [[2, 1, 27, 0], [2, 0.6, 21, 1.4], [3, 1, 28, 2.4], [3, 0.62, 22, 3.6], [4, 1, 17, 4.6], [1, 0.62, 20, 5.3], [6, 0.9, 17, 1]];

  function still(S) {
    S.hl(() => S.g(() => S.ell(0, 0, 0, 15, 15, 5, soil, (x, y, z) => (Math.sin(x * 0.9) + Math.sin(y * 1.1)) > 0.9 ? moss : soil)));
    limbs.forEach((l, i) => {
      S.hl(() => S.chain(paths[i], l[5], l[6], (k, j) => bark, (x, y, z) => null || (((z * 1.3 + x * 0.7 + 200) % 7) < 1.2 ? barkD : bark)));
    });
    for (const [i, k] of [[1, 1], [5, 1], [6, 1], [0, 0.55], [3, 0.3], [2, 0.3], [4, 0.55]]) {
      const p = paths[i][Math.round(k * 40)];
      S.hl(() => S.ell(p[0] + 1, p[1] + 1, p[2] + 1.6, 1.9, 1.9, 2.5, bud));
      if (k === 1) S.ball([p[0] + 1.6, p[1] + 1.6, p[2] + 3.8], 1.1, flower);
    }
  }

  function move(t, S) {
    const ph = t / N * TAU;
    for (const [i, k, len, off] of tails) {
      const root = paths[i][Math.round(k * 40)];
      const sway = Math.sin(ph - off) * 0.24 + Math.sin(ph * 2 - off) * 0.05;
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const q = j / 10, b = sway * (0.45 + q * 0.75);
        pts.push([root[0] + Math.sin(b) * len * q * 0.75 + 1.2, root[1] - Math.sin(b) * len * q * 0.75 + 1.2, root[2] - len * q * Math.cos(b)]);
      }
      S.hl(() => S.g(() => {
        S.wire([root, pts[1]], barkD[0], 2);
        for (let j = 1; j <= 10; j++) {
          const a = pts[j - 1], b = pts[j];
          for (const f of [0.25, 0.75]) {
            const c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
            const r = 2.2 * (1 - Math.max(0, j - 7) * 0.15);
            S.ell(c[0], c[1], c[2], r, r, r * 0.9, (j * 2 + (f > 0.5 ? 1 : 0)) % 3 === 0 ? catkinD : catkin);
          }
        }
      }));
    }
    // 風に乗る花粉
    for (const [x, z, off] of [[-18, 26, 0], [14, 36, 0.4], [-4, 14, 0.7]]) {
      const k = (t / N + off) % 1;
      if (k < 0.85) {
        const p = [x + k * 16, 12 - k * 16, z - k * 7 + Math.sin(k * TAU * 2) * 2];
        S.dot(p, catkinD[2], 99);
        S.dot([p[0] + 1.4, p[1], p[2]], catkin[3], 99);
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
return corkscrew_hazel_branch_iso;
},
function(){
const bookbinder_awl_cradle_iso = (() => {
  // 紙束をV字に支えて穴を刺す製本用V字台　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.85, OX = 40, OY = 52;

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

  const wood = ramp("#e3bd83", 0.48), woodD = ramp("#b98a55", 0.5), woodE = ramp("#8f623c", 0.5), paper = ramp("#fbf7ea", 0.28), paperD = ramp("#d5cbb4", 0.35);
  const steel = ramp("#c6cede", 0.6), grip = ramp("#a8502f", 0.55), brass = ramp("#e8b648", 0.45), line = ramp("#b9bfd0", 0.3), thread = ramp("#d8434c", 0.45);
  const L = 24;
  const TURN = 1.02;
  function turned(S, fn) { S.at(Rz(TURN), [0, 0, 0], [0, 0, 0], fn); }
  const rise = y => 3 + Math.abs(y) * 0.78;   // V字の内側の高さ

  function grain(x, y, z, nx, ny, nz) {
    if ((nx > 0.5 && ((z + Math.abs(y) * 0.4) % 4.4) < 1) || (nz > 0.3 && ((Math.abs(y) + Math.sin(x * 0.2) * 1.5 + 60) % 5.5) < 0.8)) return woodD;
    return wood;
  }

  function still(S) { turned(S, () => cradle(S)); }

  function cradle(S) {
    // 台の脚板
    for (const x of [-L + 3, L - 8]) S.g(() => S.box(x, x + 5, -23, 23, -5, -1, woodD));
    // V字の二枚板
    for (const s of [-1, 1]) {
      S.g(() => S.xpr(-L, L, [[0, -1], [0, rise(0)], [s * 23, rise(23)], [s * 23, rise(23) - 5]], wood, grain));
    }
    // 両端の支え
    for (const x of [-L - 1, L - 2]) {
      S.hl(() => S.g(() => S.xpr(x, x + 3, [[-12, -5], [12, -5], [6, 1], [0, rise(0) - 1], [-6, 1]], woodE)));
    }
    // 二つ折りの紙束（V字に沿わせる）
    for (let i = 0; i < 4; i++) {
      const up = 1 + i * 1.25, half = 19 - i * 0.6, x1 = 19 - i * 0.4;
      for (const s of [-1, 1]) {
        S.hl(() => S.g(() => S.surf((u, v) => [-x1 + u * x1 * 2, s * v * half, rise(v * half) + up + v * v * i * 0.5], 130, 70, (u, v) => {
          if (u > 0.975 || u < 0.025 || v > 0.94) return paperD;
          if (i === 3 && v > 0.22 && v < 0.82 && u > 0.1 && u < 0.9 && (v * 8) % 1 < 0.17) return line;
          return paper;
        })));
        S.ink([[x1, s * half, rise(half) + up + i * 0.5], [x1, 0, rise(0) + up]], paperD[0], 2);
      }
    }
  }

  function move(t, S) { turned(S, () => awl(t, S)); }

  function awl(t, S) {
    const spine = rise(0) + 4.8;
    let d = 0;
    if (t >= 8 && t < 14) d = (t - 8) / 6;
    else if (t >= 14 && t < 22) d = 1;
    else if (t >= 22 && t < 32) d = 1 - (t - 22) / 10;
    d = d * d * (3 - 2 * d);
    const sway = t >= 32 ? Math.sin((t - 32) / 16 * TAU) * 1.2 : 0;
    const tip = spine + 17 - 17.5 * d + sway;
    const x = 6;
    // 背にあけた穴と綴じ糸の目印
    const holes = [-12, -4, 4, 12];
    for (const h of holes) {
      S.dot([h, 0, spine + 0.4], OUT, 3);
      S.dot([h + 0.9, 0, spine + 0.4], OUT, 3);
    }
    S.wire([[-12, 0, spine + 0.8], [-4, 0, spine + 0.8]], thread[2], 1);
    S.wire([[-12, 0, spine + 0.8], [-16, 8, rise(8) + 6], [-23, 12, rise(12) + 3], [-26, 18, rise(18) + 2]], thread[2], 2);
    // 目打ち
    S.hl(() => {
      S.rod([x, 0, tip], [x, 0, tip + 13], 0.4, 1.5, steel);
      S.cyl(x, 0, tip + 13, tip + 16, 2.8, 2.8, brass);
      S.cyl(x, 0, tip + 16, tip + 22, 2.6, 3.8, grip);
      S.ell(x, 0, tip + 24, 5, 5, 4.2, grip);
    });
    if (t >= 14 && t < 20) {
      for (const [dx, dy] of [[-4, 2], [4, -2], [-2, -4], [3, 4]]) {
        const k = 1 + (t - 14) * 0.3;
        S.dot([x + dx * k, dy * k, spine + 2 + (t - 14) * 0.6], hex("#f2a622"), 99);
        S.dot([x + dx * (k + 0.3), dy * (k + 0.3), spine + 2.6 + (t - 14) * 0.6], hex("#f2a622"), 99);
      }
    }
    S.twinkle(t, 38, [x - 2, 2, tip + 27], hex("#ffd35a"), 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (!cache[t]) cache[t] = render(t);
    screen.set(cache[t]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bookbinder_awl_cradle_iso;
},
function(){
const bumper_boat_pool_iso = (() => {
  // 水面で弾み合う丸いバンパーボート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, K = 0.72, OX = 40, OY = 45;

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

  const water = ramp("#3fb6e0", 0.42), waterL = ramp("#8fdcf2", 0.3), foam = ramp("#effcff", 0.12), deep = ramp("#2a84bc", 0.5);
  const tube = ramp("#ffd022", 0.48), tubeL = ramp("#fff07a", 0.35), hull = ramp("#2e6fdc", 0.52), hullL = ramp("#63a4f2", 0.4), inside = ramp("#213a7a", 0.5);
  const motor = ramp("#e4484c", 0.5), metal = ramp("#c5cde0", 0.55), black = ramp("#35303f", 0.55), seat = ramp("#f4f6fc", 0.3), flag = ramp("#ff5a7a", 0.4);

  function still(S) {
    S.g(() => S.cyl(0, 0, -9, -4, 33, 33, deep, (x, y, z, nx, ny, nz) => nz > 0.5 ? water : (((Math.atan2(y, x) * 11 + 70) % 2) < 1 ? seat : hullL)));
  }

  function move(t, S) {
    const ph = t / N * TAU;
    const bounce = Math.abs(Math.sin(ph * 2)) * 3.6;
    const spin = -0.62 + Math.sin(ph) * 0.36;
    const squash = 1 + Math.max(0, 1 - bounce / 1.4) * 0.05;
    // 水面と波紋
    S.g(() => S.surf((u, v) => {
      const a = u * TAU, r = v * 31.5;
      return [Math.cos(a) * r, Math.sin(a) * r, -3.6];
    }, 340, 100, (u, v) => {
      const a = u * TAU, r = v * 31.5;
      const ring = ((r - t * 1.0) % 12 + 12) % 12;
      if (r > 22 && ring < 1.4 && Math.sin(a * 5 + r * 0.3) > -0.3) return r > 27 ? waterL : foam;
      if (r < 23.5 && r > 19 && bounce < 1.6) return foam;
      return (Math.sin(a * 7 + r * 0.55 - ph * 2) > 0.93) ? waterL : water;
    }));
    S.at(Rz(spin), [0, 0, 0], [0, 0, bounce], () => S.at(Ry(Math.sin(ph * 2) * 0.05), [0, 0, 3], [0, 0, 0], () => {
      // 黄色い浮き輪
      S.hl(() => S.g(() => S.surf((u, v) => {
        const a = u * TAU, b = v * TAU, r = 17.4 * squash + Math.cos(b) * 5.4;
        return [Math.cos(a) * r, Math.sin(a) * r, 2 + Math.sin(b) * 5.4 / squash];
      }, 360, 90, (u, v) => ((u * 8) % 1 < 0.05) ? hullL : (v > 0.17 && v < 0.27 ? tubeL : tube))));
      // 青い船体
      S.hl(() => S.cup(0, 0, 0, 13, 11.6, 13.4, 2.4, 6, hull, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && Math.hypot(x, y) < 10.8) return inside;
        if (z > 11.4) return hullL;
        return hull;
      }));
      // 座席
      S.hl(() => {
        S.box(-7, -2, -5, 5, 6, 11, seat);
        S.box(-9.4, -6.4, -5.6, 5.6, 6, 18, motor);
      });
      // 船首と操縦ハンドル
      S.hl(() => S.ell(8, 0, 12, 5.4, 7.6, 3, hullL));
      S.hl(() => S.rod([7, 0, 13], [3, 0, 19], 1.1, 1.1, metal));
      S.hl(() => {
        const wheelPts = [];
        for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; wheelPts.push([3 + Math.sin(a) * 1.6, Math.cos(a) * 4.6, 19.6 + Math.sin(a) * 3.4]); }
        S.chain(wheelPts, 1.1, 1.1, black);
      });
      // 船外モーターと旗
      S.hl(() => S.box(-17.5, -11.5, -4, 4, 7, 14, motor, (x, y, z) => z > 12.4 || Math.abs(z - 9.6) < 0.7 ? seat : motor));
      S.hl(() => S.rod([-12, -8, 7], [-12, -8, 32], 0.8, 0.8, metal));
      S.hl(() => S.surf((u, v) => {
        const w = Math.sin(u * 6 - ph * 4) * 1.3 * u;
        return [-12 - u * 11, -8 + w, 32 - v * 7 * (1 - u * 0.8) - u * 3];
      }, 70, 40, flag));
    }));
    // 着水の水しぶき
    const half = (t % 24) / 24;
    if (half < 0.42 || half > 0.94) {
      const k = half > 0.94 ? 0 : half / 0.42;
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9 + 0.3, r = 26 + k * 5, z = -1 + Math.sin(Math.min(1, k + 0.12) * Math.PI) * (13 + (i % 3) * 4);
        const p = [Math.cos(a) * r, Math.sin(a) * r, z];
        S.hl(() => S.ell(p[0], p[1], p[2], 1.7 * (1 - k * 0.45), 1.7 * (1 - k * 0.45), 2.9 * (1 - k * 0.55), foam));
      }
    }
    // 後ろの泡
    for (let i = 0; i < 4; i++) {
      const k = (t / 12 + i / 4) % 1;
      const d = 24 + k * 6, a = spin + Math.PI + Math.sin(i * 2.4) * 0.3;
      S.ball([Math.cos(a) * d, Math.sin(a) * d, -3], 1.8 * (1 - k), foam);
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
return bumper_boat_pool_iso;
}
]);
