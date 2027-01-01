window.pixelBatch("9101-iso",[
function(){
const food_tarako_pasta_iso = (() => {
  // 明太クリームパスタ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 22, 60], L = [255, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const plateBase = ramp("#d8e3f2", 0.52), plateRim = ramp("#3b5ea8", 0.5), plateInner = ramp("#edf3fc", 0.45);
  const pasta = ramp("#f4a6b4", 0.46), pastaCream = ramp("#ffcbd3", 0.36), roe = ramp("#b84266", 0.52);
  const saucePool = ramp("#e88ca0", 0.44), nori = ramp("#242a2e", 0.55);
  const shiso = ramp("#38a852", 0.54), shisoVein = ramp("#7fd86e", 0.35), gloss = [hx("#ffe6ec"), hx("#ffe6ec"), hx("#fff4f6"), hx("#fffdfd"), hx("#fffdfd")];

  function hash(x, y, z) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function rot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.9, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.88, mat, pat);
      }
    });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const coils = [
    [0, 14.5, 4.5, 11.2, 1.8, 0.2],
    [0.5, 12.2, 6.2, 10.6, 2.1, 1.1],
    [1.1, 9.6, 8.2, 10.2, 2.2, 2.4],
    [1.7, 7.0, 10.3, 9.6, 2.0, 3.6],
    [2.3, 4.6, 12.2, 8.4, 1.8, 4.9],
    [2.8, 2.4, 14.0, 7.0, 1.6, 0.6]
  ];
  const noriStrips = [
    [-4.5, -2.5, 14.4, 0.5, 4.0],
    [2.2, -3.5, 13.8, -0.7, 3.8],
    [-2.5, 3.8, 12.9, 1.1, 4.1],
    [4.4, 1.8, 12.4, -0.3, 3.5],
    [0.5, 0.2, 15.1, 0.2, 3.6],
    [-6.0, 2.4, 10.6, -0.9, 3.2]
  ];

  function build(t) {
    const sh = ((t % 24) / 24) * 28 - 14;
    const sway = Math.sin(t / N * Math.PI * 2) * 0.14;

    // 2:1アイソメ皿（高台・縁の青い二重ライン）
    cyl(0, 0, -2.6, 0.2, 13.2, 15.6, plateBase);
    cyl(0, 0, 0.1, 2.8, 15.4, 19.8, plateBase, (x, y, z) => {
      return z > 1.7 && z < 2.5 ? plateRim : plateBase;
    });
    tube(0, 0, 2.6, 6.2, 19.6, 22.8, 3.8, 3.8, plateBase, (x, y, z, inside, nz) => {
      const r = Math.hypot(x, y);
      if (nz > 0.6 && !inside) {
        if (r > 20.8 && r < 22.0) return plateRim;
        return plateInner;
      }
      if (!inside && z > 4.6 && z < 5.6) return plateRim;
      if (inside) return r > 17.5 ? plateRim : saucePool;
      return plateBase;
    });

    // ソース溜まりと丸く盛られたパスタの土台
    const tarakoPat = (x, y, z) => {
      const d = (x + y * 0.7) - sh;
      if (d > -0.9 && d < 0.7 && z > 8.5) return gloss;
      const h = hash(Math.floor(x * 1.1), Math.floor(y * 1.1), Math.floor(z * 1.1));
      if (h > 0.91) return roe;
      if (h < 0.28) return pastaCream;
      return pasta;
    };
    ell(0, 0, 6.2, 15.8, 15.8, 5.2, saucePool, tarakoPat);
    ell(0, 0, 9.2, 12.2, 12.2, 5.0, pasta, tarakoPat);

    // 立体的に巻かれたパスタの束
    for (let c = 0; c < coils.length; c++) {
      const [a0, rad, z0, span, rr, twist] = coils[c];
      const pts = [];
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const a = a0 + twist + u * 2.15 + (c % 2 ? -0.4 : 0.3);
        const cr = rad * (0.94 + 0.08 * Math.sin(u * Math.PI));
        const zz = z0 + Math.sin(u * Math.PI) * (span * 0.28);
        pts.push([Math.cos(a) * cr, Math.sin(a) * cr, zz]);
      }
      grp(() => {
        chain(pts, rr * 1.08, rr, c % 2 ? pastaCream : pasta, tarakoPat, rr * 0.92);
      }, true);
    }

    // 刻み海苔をパスタ斜面に散らす
    grp(() => {
      for (const [nx, ny, nz, ang, half] of noriStrips) {
        rot(Rz(ang), [nx, ny, nz]);
        box(nx, ny, nz, half, 0.78, 0.42, nori);
        curM = null; curT = null;
      }
    }, true);

    // 頂上に乗る大葉（わずかに揺れる）
    const leafPat = (x, y, z) => {
      const lx = x + 0.4;
      if (Math.abs(y + 0.2) < 0.55 && z > 15 && z < 26) return shisoVein;
      const rib = Math.sin(z * 1.4 - Math.abs(y) * 0.9);
      return rib > 0.78 && Math.abs(y) < 3.4 ? shisoVein : shiso;
    };
    grp(() => {
      rot(Rz(0.35 + sway), [0, 0, 15.6]);
      ell(-0.5, -0.4, 21.8, 1.0, 5.2, 6.2, shiso, leafPat);
      ell(-0.3, -1.6, 20.6, 0.85, 3.6, 3.8, shiso, leafPat);
      ell(-0.7, 1.1, 20.2, 0.85, 3.4, 3.5, shiso, leafPat);
      ell(-0.4, -0.2, 26.8, 0.7, 2.0, 2.8, shiso, leafPat);
      curM = null; curT = null;
    }, true);
    // 手前に添える小さな大葉
    grp(() => {
      rot(Rz(-0.7 - sway * 0.6), [4.5, -2.0, 13.0]);
      ell(4.6, -2.2, 16.0, 0.8, 3.6, 3.2, shiso, leafPat);
      curM = null; curT = null;
    }, true);

    steam([-7, -2, 20], 13, t, 0);
    steam([1, -9, 22], 14, t, 1);
    steam([7, -3, 18], 11, t, 2);
    tw(t, 10, [-6, 4, 11], WHITE);
    tw(t, 32, [4, -4, 13], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_tarako_pasta_iso;
},
function(){
const food_genovese_pasta_iso = (() => {
  // ジェノベーゼパスタ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 22, 54], L = [255, 250, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const plate = ramp("#efe1c8", 0.52), plateEdge = ramp("#d0b892", 0.52);
  const pesto = ramp("#4a9828", 0.55), pestoHi = ramp("#72bd38", 0.45), herb = ramp("#245218", 0.55);
  const tomato = ramp("#e83834", 0.5), tomSeed = ramp("#ff9a82", 0.35), mozz = ramp("#f5f4ec", 0.36);
  const basil = ramp("#30a442", 0.54), basilVein = ramp("#8ee064", 0.35), oilSheen = [hx("#dff59c"), hx("#e8faa8"), hx("#f3ffd0"), hx("#fffff0"), hx("#fffff0")];

  function hash(x, y, z) {
    const n = Math.sin(x * 15.3 + y * 63.7 + z * 29.1) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.9, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.85, mat, pat);
      }
    });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const sh = ((t % 24) / 24) * 26 - 13;
    const sway = Math.sin(t / N * Math.PI * 2) * 0.16;

    // 花形リムのアイボリー陶磁皿
    cyl(0, 0, -2.5, 0.2, 13.0, 15.6, plateEdge);
    cyl(0, 0, 0.1, 2.8, 15.4, 19.6, plate);
    tube(0, 0, 2.6, 5.8, 19.4, 21.8, 3.2, 3.8, plate, (x, y, z, inside, nz) => {
      if (nz > 0.6 && !inside) return plate;
      return z < 4.0 ? plateEdge : plate;
    });
    grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        ell(Math.cos(a) * 20.6, Math.sin(a) * 20.6, 5.1, 3.2, 3.2, 1.4, plate, (x, y, z) => z < 4.6 ? plateEdge : plate);
      }
    });

    const pPat = (x, y, z) => {
      const d = x + y * 0.6 - sh;
      if (d > -0.8 && d < 0.7 && z > 8.6) return oilSheen;
      const h = hash(Math.floor(x * 1.4), Math.floor(y * 1.4), Math.floor(z * 1.4));
      if (h > 0.8) return herb;
      if (h < 0.22) return pestoHi;
      return pesto;
    };

    ell(0, 0, 6.2, 15.8, 15.8, 4.8, pesto, pPat);
    ell(0, 0, 9.0, 11.4, 11.4, 4.4, pestoHi, pPat);

    const coils = [
      [0.2, 13.6, 4.8, 1.9],
      [1.9, 12.2, 6.4, 2.0],
      [3.5, 10.6, 7.8, 1.9],
      [5.1, 8.6, 9.6, 1.8],
      [0.9, 6.2, 11.2, 1.7]
    ];
    for (let c = 0; c < coils.length; c++) {
      const [a0, rad, z0, rr] = coils[c];
      const pts = [];
      for (let i = 0; i <= 9; i++) {
        const u = i / 9, a = a0 + u * 2.25;
        pts.push([Math.cos(a) * rad, Math.sin(a) * rad, z0 + Math.sin(u * Math.PI) * 2.5]);
      }
      chain(pts, rr, rr * 0.9, c % 2 ? pestoHi : pesto, pPat, rr * 0.65);
    }

    // ミニトマトとモッツァレラチーズ
    const toms = [[8.6, 5.2, 8.8], [-4.5, 8.8, 9.2], [-8.8, -4.0, 9.4], [5.8, -8.2, 9.0]];
    grp(() => {
      for (const [tx, ty, tz] of toms) {
        ell(tx, ty, tz, 3.6, 3.6, 3.2, tomato, (x, y, z) => (z > tz + 2.0 && Math.hypot(x - tx + 0.8, y - ty - 0.5) < 1.0) ? tomSeed : tomato);
      }
    }, true);
    const cheeses = [[2.2, 9.8, 9.0], [-8.2, 3.4, 9.4], [9.2, -2.0, 9.0], [-2.2, -6.2, 12.2]];
    grp(() => {
      for (const [cx, cy, cz] of cheeses) {
        ell(cx, cy, cz, 3.2, 3.2, 2.8, mozz);
      }
    }, true);

    // 頂上で小さく揺れるバジルの双葉
    const leafPat = (x, y, z) => Math.abs(y) < 0.55 ? basilVein : basil;
    grp(() => {
      rot(Rz(0.2 + sway), [0, 0, 12.5]);
      ell(-2.4, -2.8, 16.4, 3.8, 1.4, 4.4, basil, leafPat);
      ell(3.0, 2.0, 16.0, 3.6, 1.4, 4.1, basil, leafPat);
      curM = null; curT = null;
    }, true);
    grp(() => {
      rot(Rz(-0.4 - sway * 0.8), [0, 0, 13.0]);
      ell(0.2, -0.4, 18.0, 1.2, 3.4, 5.2, basil, leafPat);
      curM = null; curT = null;
    }, true);

    steam([-6, -3, 19], 12, t, 0);
    steam([2, -8, 20], 13, t, 1);
    steam([7, -2, 17], 11, t, 2);
    tw(t, 12, [8.6, 5.2, 11.4], WHITE);
    tw(t, 36, [-4.5, 8.8, 11.8], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_genovese_pasta_iso;
},
function(){
const food_cream_stew_iso = (() => {
  // クリームシチュー 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 22, 58], L = [255, 250, 236];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const bowl = ramp("#dce6f5", 0.5), bowlBlue = ramp("#4a6db8", 0.52), bowlIn = ramp("#f1f5fb", 0.36);
  const cream = ramp("#fff3da", 0.28), creamWave = ramp("#f0dcb8", 0.3), creamHi = [hx("#fff7e8"), hx("#fff9ee"), hx("#fffdf7"), hx("#ffffff"), hx("#ffffff")];
  const chicken = ramp("#d9a97c", 0.48), carrot = ramp("#f26b2a", 0.46), potato = ramp("#e6cf98", 0.42);
  const broc = ramp("#3c9440", 0.54), brocStem = ramp("#8cc962", 0.42);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const bob = Math.sin(phase * 2) * 0.45;
    const rip = ((t % 24) / 24) * 16;

    // 深めの白い磁器シチュー皿（青い格子帯）
    cyl(0, 0, -3.4, 0.2, 11.4, 14.0, bowl);
    tube(0, 0, 0.1, 13.0, 14.0, 22.0, 2.8, 9.6, bowl, (x, y, z, inside, nz) => {
      const ang = Math.atan2(y, x);
      const band = Math.floor((ang + Math.PI) * 10 / Math.PI) % 2;
      if (nz > 0.6 && !inside) return band ? bowlBlue : bowlIn;
      if (!inside) {
        if (z > 9.4 && z < 11.2 && band === 0) return bowlBlue;
        if (z > 11.7 && z < 12.6) return bowlBlue;
        if (z > 2.2 && z < 3.0) return bowlBlue;
        return bowl;
      }
      if (z > 10.6 && z < 11.8 && band === 0) return bowlBlue;
      return z > 9.7 ? bowlIn : cream;
    });

    // とろみのあるクリームシチュー表面（ことこと波紋が拡がる）
    cyl(0, 0, 8.6, 10.2, 17.8, 17.8, cream, (x, y, z, inside, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.5) return cream;
      if (Math.abs(r - rip) < 1.1 || Math.abs(r - ((rip + 8) % 16)) < 0.85) return creamHi;
      if (r > 15.8) return creamWave;
      return cream;
    });

    // 具材：鶏肉・人参・じゃがいも・ブロッコリー
    grp(() => {
      ell(-6.2, 4.0, 11.4 + bob * 0.6, 4.4, 3.6, 3.0, chicken);
      ell(2.6, 7.6, 11.0 - bob * 0.4, 3.8, 3.2, 2.8, chicken);
    }, true);
    grp(() => {
      ell(7.6, -1.8, 11.2 + bob * 0.5, 3.6, 3.0, 2.7, carrot);
      ell(-4.8, -7.2, 10.9 - bob * 0.6, 3.2, 2.8, 2.4, carrot);
      ell(-11.2, -1.2, 10.6 + bob * 0.3, 2.5, 2.4, 2.1, carrot);
    }, true);
    grp(() => {
      ell(-0.8, -9.2, 11.4 + bob * 0.4, 4.2, 3.5, 3.0, potato);
      ell(7.0, 4.8, 10.7 - bob * 0.3, 3.2, 2.9, 2.3, potato);
    }, true);
    // ブロッコリー房
    grp(() => {
      ell(0.8, 0.2, 11.2 + bob * 0.7, 2.0, 1.8, 2.2, brocStem);
      ell(-0.6, 1.8, 12.8 + bob * 0.7, 3.4, 3.2, 2.8, broc);
      ell(2.8, 0.2, 13.0 + bob * 0.7, 2.8, 2.6, 2.6, broc);
      ell(0.6, -2.0, 12.6 + bob * 0.7, 2.8, 2.6, 2.5, broc);
      ell(0.4, 0.6, 14.2 + bob * 0.7, 2.4, 2.2, 2.0, broc);
    }, true);

    steam([-8, -4, 17], 14, t, 0);
    steam([1, -9, 18], 16, t, 1);
    steam([7, -3, 16], 12, t, 2);
    tw(t, 6, [-7, 1, 13.5], WHITE);
    tw(t, 28, [6, -1, 13.8], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_cream_stew_iso;
},
function(){
const food_pot_au_feu_iso = (() => {
  // ポトフ鍋 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [36, 20, 48], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const iron = ramp("#3a344c", 0.52), ironRim = ramp("#645c7a", 0.45);
  const broth = ramp("#e8b648", 0.34), brothHi = [hx("#ffe682"), hx("#ffe682"), hx("#fff2a8"), hx("#fffde0"), hx("#fffde0")];
  const sausage = ramp("#c65038", 0.5), sausageMark = ramp("#6e2418", 0.55);
  const cabbage = ramp("#8cd652", 0.48), cabRim = ramp("#4e9e32", 0.48);
  const carrot = ramp("#ee742c", 0.48), potato = ramp("#e6ca86", 0.42);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function chain(pts, r0, r1, mat, pat, step) {
    let tot = 0; const seg = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const st = step || Math.max(0.8, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    }, true);
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.7);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const bob = Math.sin(phase * 2) * 0.4;
    const rip = ((t % 24) / 24) * 14;

    // 重厚な鋳鉄の両手鍋
    cyl(0, 0, -2.6, 0.2, 16.0, 18.2, iron);
    tube(0, 0, 0.1, 15.6, 18.2, 18.8, 2.2, 12.6, iron, (x, y, z, inside, nz) => {
      if (nz > 0.6 && !inside) return ironRim;
      if (z > 13.8 && z < 15.6) return ironRim;
      return iron;
    });
    // 縁の厚いリムリング
    tube(0, 0, 14.8, 16.4, 19.6, 19.6, 3.0, 12.8, ironRim);

    // 左右の両手ハンドル（アイソメX・Y斜軸に配置）
    for (const s of [-1, 1]) {
      const a = s > 0 ? -Math.PI * 0.25 : Math.PI * 0.75;
      const dx = Math.cos(a), dy = Math.sin(a);
      const px0 = -dy, py0 = dx;
      const pts = [];
      for (let i = -3; i <= 3; i++) {
        const u = i / 3;
        const out = 18.6 + (1 - u * u * 0.6) * 3.0;
        pts.push([dx * out + px0 * u * 4.4, dy * out + py0 * u * 4.4, 11.4 - u * u * 0.4]);
      }
      chain(pts, 1.9, 1.9, ironRim, null, 1.0);
    }

    // 澄んだ黄金色のスープ
    cyl(0, 0, 11.4, 13.2, 16.2, 16.2, broth, (x, y, z, inside, nz) => {
      if (nz < 0.5) return broth;
      const r = Math.hypot(x, y);
      if (Math.abs(r - rip) < 1.0 || Math.abs(r - ((rip + 7) % 14)) < 0.75) return brothHi;
      return broth;
    });

    // キャベツのくし切り・人参・じゃがいも
    grp(() => {
      rot(Rz(0.45), [-6.2, -4.4, 14.6 + bob * 0.5]);
      ell(-6.2, -4.4, 14.6 + bob * 0.5, 5.8, 4.2, 3.6, cabbage, (x, y, z) => z > 15.8 ? cabRim : cabbage);
      ell(-8.4, -1.6, 15.6 + bob * 0.5, 4.2, 3.0, 2.8, cabbage);
      curM = null; curT = null;
    }, true);
    grp(() => {
      ell(6.8, -6.2, 14.2 - bob * 0.4, 4.2, 3.6, 3.2, carrot);
      ell(-5.8, 6.2, 14.0 + bob * 0.4, 3.4, 3.2, 2.6, carrot);
      ell(8.6, 4.6, 13.9 - bob * 0.3, 3.2, 2.8, 2.4, carrot);
    }, true);
    grp(() => {
      ell(-0.8, 8.2, 14.4 + bob * 0.3, 4.6, 3.6, 3.0, potato);
    }, true);

    // 切れ目入りの太いソーセージ2本
    const sPat = (x, y, z) => {
      const k = (x + y * 0.7) % 3.6;
      return k > 1.2 && k < 1.8 && z > 16.0 ? sausageMark : sausage;
    };
    chain([[-7.0, 2.2, 15.2 + bob], [-1.0, 0.2, 16.6 + bob], [5.8, -1.2, 15.0 + bob]], 2.9, 2.8, sausage, sPat, 1.4);
    chain([[-2.8, -4.6, 15.8 - bob * 0.6], [2.4, -3.2, 17.2 - bob * 0.6], [7.6, -0.4, 15.8 - bob * 0.6]], 2.7, 2.6, sausage, sPat, 1.3);

    steam([-8, -5, 20], 14, t, 0);
    steam([0, -10, 21], 16, t, 1);
    steam([7, -4, 19], 12, t, 2);
    tw(t, 14, [-1, 0, 19.6], WHITE);
    tw(t, 36, [4, -2, 19.2], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_pot_au_feu_iso;
},
function(){
const food_menchi_katsu_iso = (() => {
  // メンチカツ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 22, 54], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const plate = ramp("#c6d6cf", 0.5), plateLip = ramp("#8ca49a", 0.5);
  const panko = ramp("#d98b2c", 0.52), pankoHi = ramp("#f4ba4c", 0.44), pankoDark = ramp("#9a4f1c", 0.55);
  const meat = ramp("#6e3628", 0.52), onion = ramp("#f4d6a8", 0.36);
  const juice = [hx("#ffca5e"), hx("#ffe07c"), hx("#fff2a8"), hx("#ffffff"), hx("#ffffff")];
  const cab = ramp("#72c83c", 0.5), cabLt = ramp("#b4e664", 0.4);

  function hash(x, y, z) {
    const n = Math.sin(x * 19.7 + y * 53.3 + z * 31.9) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function halfMenchi(cx, cy, cz, rx, ry, rz, cutY, mat, pat) {
    // Y軸手前側で切り落としたメンチカツの断面
    add(4, { c: [cx, cy, cz], e: [rx, ry, rz], cutY, r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), s0 = (-B - sq) / A, s1 = (-B + sq) / A;
      const sc = (p.cutY - oy) / dy;
      const hi = Math.min(s1, sc);
      if (hi < s0) return false;
      if (hi === sc) {
        s = sc; hnx = 0; hny = 1; hnz = 0; hin = true;
      } else {
        s = s1;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const pankoPat = (x, y, z) => {
      const h = hash(Math.floor(x * 1.6), Math.floor(y * 1.6), Math.floor(z * 1.6));
      return h > 0.72 ? pankoHi : h < 0.24 ? pankoDark : panko;
    };
    const shimmer = ((t % 24) / 24) * 14 - 7;
    const dripZ = 9.0 - ((t % 24) / 24) * 4.5;

    // 淡いセージ色の丸皿
    cyl(0, 0, -2.5, 0.2, 13.0, 15.6, plateLip);
    cyl(0, 0, 0.1, 2.8, 15.4, 19.6, plate);
    tube(0, 0, 2.6, 5.4, 19.4, 22.2, 2.8, 3.6, plate, (x, y, z, inside, nz) => {
      return z < 3.6 || (nz > 0.6 && !inside && Math.hypot(x, y) > 21.0) ? plateLip : plate;
    });

    // 左奥に盛られた千切りキャベツ
    grp(() => {
      const cabPat = (x, y, z) => Math.sin(x * 2.1 + y * 1.4 - z * 0.8) > 0.25 ? cabLt : cab;
      ell(-9.5, -5.0, 7.6, 6.2, 5.0, 4.6, cab, cabPat);
      ell(-12.2, -1.6, 8.8, 4.8, 4.2, 4.2, cabLt, cabPat);
      ell(-6.8, -8.8, 9.2, 5.2, 4.0, 4.4, cab, cabPat);
      ell(-10.0, -5.5, 11.4, 4.4, 3.8, 3.2, cabLt, cabPat);
    }, true);

    // 後ろの丸ごとメンチカツ
    grp(() => {
      ell(5.2, -5.8, 8.8, 8.0, 7.0, 6.4, panko, pankoPat);
    }, true);

    // 手前で半分に切ったメンチカツ（サクサク衣の輪＋ジューシーな挽肉断面）
    grp(() => {
      halfMenchi(-0.4, 3.8, 9.2, 8.4, 7.4, 6.8, 4.2, panko, (x, y, z, inside) => {
        if (!inside) return pankoPat(x, y, z);
        const dx = (x + 0.4) / 6.7, dz = (z - 9.2) / 5.2;
        const rr = dx * dx + dz * dz;
        if (rr > 0.72) return pankoPat(x, y, z);
        // きらめく肉汁
        const h = hash(Math.floor(x * 2.0), Math.floor(z * 2.0), 3);
        if (Math.abs((x + 0.4) - shimmer * 0.5) < 1.0 && Math.abs(z - dripZ) < 1.8) return juice;
        if (h > 0.82) return onion;
        if (h < 0.22) return juice;
        return meat;
      });
    }, true);

    // 断面から零れ落ちる肉汁のしずく
    const dropZ = 6.2 - ((t % 24) / 24) * 2.2;
    ell(-0.8, 4.8, dropZ, 1.0, 0.9, 1.2, juice);

    steam([-6, -3, 18], 13, t, 0);
    steam([2, -7, 19], 14, t, 1);
    steam([7, 0, 17], 11, t, 2);
    tw(t, 8, [-1.0, 4.6, 10.6], WHITE);
    tw(t, 30, [4.6, -4.4, 15.2], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_menchi_katsu_iso;
},
function(){
const food_ham_katsu_iso = (() => {
  // 厚切りハムカツ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [48, 22, 56], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const plate = ramp("#d2deee", 0.5), plateRim = ramp("#8b9eb8", 0.5);
  const panko = ramp("#e0922e", 0.52), pankoHi = ramp("#f7c24e", 0.44), pankoDark = ramp("#9d501b", 0.55);
  const ham = ramp("#ec748a", 0.42), hamFat = ramp("#ffbec8", 0.3), hamGloss = [hx("#ffd0d8"), hx("#ffd8df"), hx("#ffecee"), hx("#fffdfd"), hx("#fffdfd")];
  const cab = ramp("#6fc638", 0.5), cabLt = ramp("#b2e864", 0.38);

  function hash(x, y, z) {
    const n = Math.sin(x * 17.3 + y * 59.1 + z * 33.7) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.25; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const sh = ((t % 24) / 24) * 20 - 10;
    const pankoPat = (x, y, z) => {
      const h = hash(Math.floor(x * 1.5), Math.floor(y * 1.5), Math.floor(z * 1.5));
      return h > 0.72 ? pankoHi : h < 0.24 ? pankoDark : panko;
    };

    // 白い丸皿
    cyl(0, 0, -2.5, 0.2, 13.0, 15.6, plateRim);
    cyl(0, 0, 0.1, 2.8, 15.4, 19.6, plate);
    tube(0, 0, 2.6, 5.4, 19.4, 22.2, 2.8, 3.6, plate, (x, y, z, inside, nz) => {
      return z < 3.6 || (nz > 0.6 && !inside && Math.hypot(x, y) > 21.0) ? plateRim : plate;
    });

    // 左奥の千切りキャベツ
    grp(() => {
      const cabPat = (x, y, z) => Math.sin(x * 2.1 + y * 1.5 - z * 0.8) > 0.25 ? cabLt : cab;
      ell(-9.6, -4.6, 7.8, 6.0, 5.0, 4.6, cab, cabPat);
      ell(-12.0, -0.8, 9.0, 4.6, 4.0, 4.0, cabLt, cabPat);
      ell(-6.8, -8.8, 9.4, 4.8, 3.8, 4.2, cab, cabPat);
    }, true);

    // 後ろの厚切りハムカツ片（衣がメインで見える角度）
    grp(() => {
      rot(Rz(-0.22), [5.2, -5.6, 11.4]);
      box(5.2, -5.6, 11.4, 7.8, 3.2, 7.2, panko, pankoPat);
      curM = null; curT = null;
    }, true);

    // 手前の厚切りハムカツ（手前Y面に分厚いピンク色のハム断面）
    grp(() => {
      rot(mul(Rz(0.18), Rx(-0.18)), [-0.6, 2.8, 10.6]);
      box(-0.6, 2.8, 10.6, 8.6, 3.8, 7.0, panko, (x, y, z) => {
        // 手前の切断面（y > 5.8）に厚いハム層を表示
        if (y > 6.2) {
          const ax = Math.abs(x + 0.6), az = Math.abs(z - 10.6);
          if (ax < 6.4 && az < 4.9) {
            const d = (x + z * 0.7) - (sh + 10);
            if (d > -0.9 && d < 0.7) return hamGloss;
            const h = hash(Math.floor(x * 1.8), Math.floor(z * 1.8), 5);
            return h > 0.85 ? hamFat : ham;
          }
          if (ax < 7.0 && az < 5.5) return pankoDark;
        }
        return pankoPat(x, y, z);
      });
      curM = null; curT = null;
    }, true);

    steam([-6, -4, 19], 13, t, 0);
    steam([2, -7, 20], 14, t, 1);
    steam([8, -1, 18], 11, t, 2);
    tw(t, 10, [-1.5, 6.2, 13.0], WHITE);
    tw(t, 32, [6.2, -2.6, 18.0], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_ham_katsu_iso;
},
function(){
const food_jam_bread_iso = (() => {
  // いちごジャムパン 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 20, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6");
  const crust = ramp("#e89a42", 0.5), crustDark = ramp("#b45b24", 0.54), crustHi = ramp("#ffd078", 0.34);
  const crumb = ramp("#fff3d4", 0.28), crumbHole = ramp("#ead0a4", 0.3);
  const jam = ramp("#d61836", 0.46), jamSeed = ramp("#7a0f22", 0.5);
  const jamGloss = [hx("#ff8298"), hx("#ff9eb0"), hx("#ffccd6"), hx("#fff4f6"), hx("#fff4f6")];

  function hash(x, y, z) {
    const n = Math.sin(x * 16.9 + y * 61.3 + z * 27.7) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function cutHalf(cx, cy, cz, rx, ry, rz, side, cutX, mat, pat) {
    // side = -1 keeps x <= cutX, side = +1 keeps x >= cutX
    add(4, { c: [cx, cy, cz], e: [rx, ry, rz], side, cutX, r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 4) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), s0 = (-B - sq) / A, s1 = (-B + sq) / A;
      const sc = (p.cutX - ox) / dx;
      let lo = s0, hi = s1, cap = false;
      if (p.side < 0) {
        if (dx > 0) { if (sc < hi) { hi = sc; cap = true; } }
        else { if (sc > lo) lo = sc; }
      } else {
        if (dx < 0) { if (sc < hi) { hi = sc; cap = true; } }
        else { if (sc > lo) lo = sc; }
      }
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = -p.side; hny = 0; hnz = 0; hin = true; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const puff = Math.sin(phase) * 0.5;
    const tilt = Math.sin(phase) * 0.08;
    const sh = ((t % 24) / 24) * 16 - 8;

    const bunPat = (x, y, z, inside) => {
      if (inside) {
        const h = hash(Math.floor(x * 1.4), Math.floor(y * 1.4), Math.floor(z * 1.4));
        return h > 0.8 ? crumbHole : crumb;
      }
      if (z < 2.2) return crustDark;
      if (z > 13.8) return crustHi;
      return crust;
    };
    const jamPat = (x, y, z) => {
      const d = (y * 0.8 + z) - (sh + 9.0);
      if (d > -0.8 && d < 0.9) return jamGloss;
      const h = hash(Math.floor(x * 2.0), Math.floor(y * 2.0), Math.floor(z * 2.0));
      return h > 0.86 ? jamSeed : jam;
    };

    // 左半分のふっくらした丸パン（割れ目を少し開いて傾斜）
    grp(() => {
      rot(Ry(-0.24 - tilt), [-4.2, 0, 5.2], [-0.5, 0, puff * 0.6]);
      cutHalf(-4.2, 0, 8.2, 18.0, 19.0, 14.5, -1, -4.2, crust, bunPat);
      curM = null; curT = null;
    }, true);

    // 右半分のふっくらした丸パン
    grp(() => {
      rot(Ry(0.24 + tilt), [4.2, 0, 5.2], [0.5, 0, puff * 0.6]);
      cutHalf(4.2, 0, 8.2, 18.0, 19.0, 14.5, 1, 4.2, crust, bunPat);
      curM = null; curT = null;
    }, true);

    // 中央からとろり溢れ出る艶やかないちごジャム
    grp(() => {
      ell(0, 0.8, 7.2 + puff * 0.4, 7.6, 15.2, 8.4, jam, jamPat);
      ell(0, 8.8, 4.8 + puff * 0.3, 6.4, 7.8, 5.8, jam, jamPat);
      ell(-0.6, 14.0, 1.4 - Math.sin(phase) * 0.5, 3.8, 4.2, 4.6, jam, jamPat);
      ell(2.6, 12.2, 2.6, 2.8, 3.0, 3.4, jam, jamPat);
      // パンの割れ目の縁にたっぷりかかる艶ジャム
      ell(-4.0, -1.8, 12.0 + puff * 0.4, 4.6, 6.8, 3.2, jam, jamPat);
      ell(4.0, -1.2, 11.6 + puff * 0.4, 4.4, 6.4, 3.0, jam, jamPat);
    }, true);

    // 手前のしずく
    const dripZ = -2.2 - ((t % 24) / 24) * 1.8;
    ell(-0.6, 15.8, dripZ, 1.8, 1.6, 2.0, jam);

    tw(t, 8, [-0.5, 7.4, 13.4], WHITE);
    tw(t, 28, [0.4, 13.8, 5.2], WHITE);
    tw(t, 40, [-10.0, 2.0, 18.8], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_jam_bread_iso;
},
function(){
const food_raisin_bread_iso = (() => {
  // レーズンロール 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 20, 50], L = [255, 246, 222];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const dough = ramp("#d98b3a", 0.5), doughHi = ramp("#f4bf6c", 0.36), doughBase = ramp("#9d5424", 0.52);
  const raisin = ramp("#462c5e", 0.58), raisinHi = ramp("#8868a8", 0.42);

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const raisinDirs = [
    [-0.45, 0.45, 3.4], [0.05, 0.56, 3.4], [0.50, 0.34, 3.3],
    [-0.64, -0.05, 3.2], [-0.08, -0.04, 3.6], [0.42, -0.22, 3.3],
    [-0.36, -0.52, 3.1], [0.18, -0.60, 3.0], [0.68, -0.10, 2.9],
    [-0.22, 0.78, 3.0], [0.34, 0.72, 2.9]
  ];

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const puff = Math.sin(phase) * 0.55;
    const rx = 20.8, ry = 18.8, rz = 12.6 + puff * 0.4, cz = 6.2 + puff * 0.4;

    // こんがり焼き色が付いた底部のスカート
    cyl(0, 0, -2.0, 3.0, 17.8, 19.6, doughBase);

    // ふっくら丸く膨らむロールパン本体
    const crustPat = (x, y, z) => {
      if (z < 5.0) return doughBase;
      if (z > 15.0 + puff * 0.5) return doughHi;
      return dough;
    };
    ell(0, 0, cz, rx, ry, rz, dough, crustPat);

    // 生地の表面に沿ってぷっくり飛び出す艶やかな黒紫レーズン粒
    grp(() => {
      for (const [u, v, sz] of raisinDirs) {
        const w = Math.sqrt(Math.max(0.08, 1 - u * u - v * v));
        const px0 = u * rx * 1.01, py0 = v * ry * 1.01, pz0 = cz + w * rz * 1.0;
        ell(px0, py0, pz0, sz, sz * 0.92, sz * 0.85, raisin, (x, y, z) => {
          return z > pz0 + sz * 0.35 && Math.hypot(x - px0 + 0.8, y - py0 - 0.6) < 1.3 ? raisinHi : raisin;
        });
      }
    }, true);

    steam([-7, -4, 20], 13, t, 0);
    steam([1, -9, 21], 14, t, 1);
    steam([8, -3, 18], 11, t, 2);
    tw(t, 12, [-1.8, -0.8, cz + rz + 2.4], WHITE);
    tw(t, 34, [1.2, 10.6, 17.5], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_raisin_bread_iso;
},
function(){
const food_cheese_bread_iso = (() => {
  // こんがりチーズパン 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [52, 24, 52], L = [255, 250, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const bread = ramp("#f5ead4", 0.36), breadEdge = ramp("#d8b68c", 0.44);
  const cheese = ramp("#ffae24", 0.44), toasted = ramp("#c65614", 0.52), cheeseHi = [hx("#ffdf70"), hx("#ffec96"), hx("#fff6c8"), hx("#fffdf2"), hx("#fffdf2")];

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y >= 4) { mist.push([x, y]); if (k < h - 4) mist.push([x + 1, y]); }
    }
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const blisters = [[-6.2, 1.4, 16.0], [3.6, -5.8, 16.2], [6.4, 4.0, 15.2], [-2.0, -7.8, 15.8]];
  const drips = [
    [-11.2, 14.0, 6.2, 3.2, 5.2],
    [-3.6, 17.6, 5.0, 3.4, 6.2],
    [4.4, 16.8, 5.8, 3.5, 5.6],
    [11.4, 13.4, 6.6, 3.2, 4.8],
    [16.8, 5.4, 5.8, 3.4, 5.6],
    [17.4, -2.8, 6.4, 3.3, 5.0],
    [13.6, -10.8, 7.2, 3.1, 4.4]
  ];

  function build(t) {
    const sh = ((t % 24) / 24) * 28 - 14;
    const puff = Math.sin(t / N * Math.PI * 2) * 0.4;

    // ふわふわ白いパン生地（底部に焼き縁）
    cyl(0, 0, -2.0, 1.8, 17.6, 19.2, breadEdge);
    cyl(0, 0, 1.6, 10.6, 19.2, 18.8, bread);
    ell(0, 0, 9.8 + puff * 0.4, 19.0, 19.0, 7.0, bread);

    const cheesePat = (x, y, z) => {
      const d = x + y * 0.7 - sh;
      if (d > -1.0 && d < 0.8 && z > 12.2) return cheeseHi;
      for (const [bx, by, bz] of blisters) {
        if (Math.hypot(x - bx, y - by) < 3.4 && z > bz - 2.0) return toasted;
      }
      if (Math.hypot(x, y) > 15.8 && z < 11.4) return toasted;
      return cheese;
    };

    // 上面を覆うとろけたチェダーチーズ
    grp(() => {
      ell(0, 0, 11.6 + puff * 0.4, 19.4, 19.4, 6.8, cheese, cheesePat);
      // 焼き目のついた気泡盛り上がり
      for (const [bx, by, bz] of blisters) {
        ell(bx, by, bz + puff * 0.4, 3.0, 2.8, 1.7, toasted);
      }
      // 側面にとろ〜り垂れるチーズのしずく
      for (const [dx, dy, dz, r, h] of drips) {
        ell(dx, dy, dz + puff * 0.25, r, r, h, cheese, cheesePat);
      }
    }, true);

    steam([-7, -4, 21], 13, t, 0);
    steam([1, -9, 22], 14, t, 1);
    steam([8, -3, 19], 11, t, 2);
    tw(t, 8, [-4, 5, 17.6], WHITE);
    tw(t, 30, [5, -1, 18.0], WHITE);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + dx, my = m[1] + dy;
        if (mx >= 2 && my >= 2 && mx <= size - 3 && my <= size - 3 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_cheese_bread_iso;
},
function(){
const food_choco_chip_cookie_iso = (() => {
  // チョコチップクッキー 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 20, 44], L = [255, 246, 220];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6");
  const dough = ramp("#d99c4e", 0.5), doughHi = ramp("#f4ca78", 0.36), doughEdge = ramp("#a4642a", 0.52);
  const choco = ramp("#4a2622", 0.56), chocoHi = [hx("#a46c5e"), hx("#ba8070"), hx("#d4a292"), hx("#fff2eb"), hx("#fff2eb")];

  function hash(x, y, z) {
    const n = Math.sin(x * 18.7 + y * 65.1 + z * 23.3) * 43758.5453;
    return n - Math.floor(n);
  }

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function rot(M, p, v = [0, 0, 0]) {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]); }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (p.M) {
      const m = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = m[0] * ax + m[3] * ay + m[6] * az; oy = m[1] * ax + m[4] * ay + m[7] * az; oz = m[2] * ax + m[5] * ay + m[8] * az;
      dx = m[0] + m[3] + m[6]; dy = m[1] + m[4] + m[7]; dz = m[2] + m[5] + m[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const chips = [
    [-8.6, 5.2, 3.8], [-1.2, 9.8, 3.4], [7.6, 6.2, 3.8],
    [-10.4, -4.6, 3.4], [0.4, -0.4, 4.1], [9.4, -3.4, 3.6],
    [-3.2, -10.8, 3.6], [5.8, -10.2, 3.2]
  ];

  function build(t) {
    const phase = t / N * Math.PI * 2;
    const rock = Math.sin(phase) * 0.09;
    const lift = Math.sin(phase * 2) * 0.6;
    const sh = ((t % 24) / 24) * 28 - 14;

    const doughPat = (x, y, z) => {
      const r = Math.hypot(x, y);
      const h = hash(Math.floor(x * 1.3), Math.floor(y * 1.3), Math.floor(z * 1.3));
      if (z < 1.2 || r > 18.2) return doughEdge;
      if (h > 0.78) return doughHi;
      if (h < 0.16) return doughEdge;
      return dough;
    };
    const chocoPat = (x, y, z) => {
      const d = x + y * 0.6 - sh;
      if (d > -1.0 && d < 0.8 && z > 6.4) return chocoHi;
      return choco;
    };

    // 厚みとサクサク縁のある丸クッキー（上面のチョコ粒が映える軽傾き）
    rot(mul(Rx(-0.34 + rock * 0.6), Ry(rock)), [0, 0, 7.0], [0, 0, lift]);
    grp(() => {
      cyl(0, 0, 0, 5.8, 19.6, 20.6, dough, doughPat);
      ell(0, 0, 5.4, 20.2, 20.2, 3.6, dough, doughPat);
      // 不均一な焼き縁の凹凸
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        ell(Math.cos(a) * 18.8, Math.sin(a) * 18.8, 3.2, 3.4, 3.4, 2.8, doughEdge, doughPat);
      }
    });

    // ごろごろ乗った艶やかなチョコチップ
    grp(() => {
      for (const [cx, cy, r] of chips) {
        const zBase = 7.2 + (1 - Math.min(1, Math.hypot(cx, cy) / 20)) * 1.2;
        ell(cx, cy, zBase, r, r * 0.92, r * 0.68, choco, chocoPat);
      }
    }, true);

    tw(t, 6, [0.4, -0.4, 11.4], WHITE);
    tw(t, 28, [-8.6, 5.2, 10.6], WHITE);
    tw(t, 40, [7.6, 6.2, 10.4], WHITE);
    curM = null; curT = null;

    // 周囲に転がるクッキーの欠片
    grp(() => {
      ell(-12.2, 16.0, -5.0, 2.2, 2.0, 1.4, doughEdge);
      ell(14.0, 11.2, -5.4, 1.8, 1.6, 1.2, dough);
      ell(2.6, 19.2, -5.8, 1.6, 1.5, 1.2, doughEdge);
    }, true);
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false; curM = null; curT = null;
    build(t);
    const lx = -0.32, ly = 0.44, lz = 0.84, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.415 + 1, ry = p.r * 1.225 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75, M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, r, c] of sparks) {
      if (r <= 0) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_choco_chip_cookie_iso;
}
]);
