window.pixelBatch("7141-iso",[
function(){
const waxed_linen_thread_cake_iso = (() => {
  // 革縫い用の蝋引き麻糸巻き 12fps・48コマ（真の2:1アイソメ立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffad1");
  const GOLD_R = [hx("#472907"), hx("#6e420b"), hx("#9c6212"), hx("#cc881c"), hx("#ebb02d"), hx("#f7cc4a"), hx("#ffeb85"), hx("#fffad1")];
  const CORE_R = ramp("#6b442d", 0.55);
  const SHAD = hx("#1e1222");
  const SHAD_R = [SHAD, SHAD, SHAD, SHAD, SHAD];
  const threadRamp = [hx("#472907"), hx("#854f0e"), hx("#cc881c"), hx("#ebb02d"), hx("#ffeb85")];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 1.9));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    }, true);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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

  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const glossA = ph - 1.1;
    const R = 20.5, H = 22.5, innerW = 11.8;

    // Loose waxed thread tail curving out onto the floor (drawn first so main depth culls behind)
    const sw = Math.sin(ph) * 1.8;
    chain([
      [15.8, 12.0, 3.6],
      [20.2, 15.0 + sw * 0.3, 1.9],
      [23.0, 18.8 + sw * 0.6, 1.3],
      [20.2, 23.8 + sw * 0.5, 1.2],
      [13.5, 26.2 + sw * 0.2, 1.2]
    ], 1.5, 1.25, threadRamp);

    // Main wound thread cake with hollow cardboard core tube (single fast analytic tube!)
    grp(() => {
      tube(0, 0, 0.2, H, R, R - 0.5, innerW, 0.6, threadRamp, (x, y, z, isIn, nz, sx, sy) => {
        if (isIn) {
          if (z < 1.5) return [hx("#251728"), hx("#251728"), hx("#362115"), hx("#362115"), hx("#573725")];
          const rib = ((Math.floor(z * 0.9) + Math.floor(Math.atan2(y, x) * 3)) % 3 === 0);
          return rib ? [hx("#362115"), hx("#362115"), hx("#573725"), hx("#7d5239"), hx("#7d5239")] : CORE_R;
        }
        const rad = Math.hypot(x, y);
        const ang = Math.atan2(y, x);
        const da = Math.abs(Math.atan2(Math.sin(ang - glossA), Math.cos(ang - glossA)));
        const band = Math.max(0, 1 - da / 0.56);
        let l;
        if (nz > 0.5) {
          if (rad < R - innerW + 1.1) return CORE_R;
          const s1 = Math.sin(ang * 12 + rad * 0.85);
          const s2 = Math.sin(ang * 12 - rad * 0.85);
          const strand = Math.max(s1, s2);
          l = 0.62 - (x * 0.012 - y * 0.010);
          if (rad > R - 2.4) l -= (rad - (R - 2.4)) * 0.16;
          else if (rad < R - innerW + 2.6) l -= (R - innerW + 2.6 - rad) * 0.14;
          l += strand * 0.14 + band * band * 0.36;
          if (strand < -0.58) l -= 0.10;
        } else {
          const v = z / H;
          const wrap = Math.sin(ang * 14 + v * 12.0);
          const groove = Math.sin(z * 1.45);
          l = 0.30 + 0.38 * (0.5 - 0.5 * (x - y) / (R * 1.4)) - 0.10 * (1 - v);
          l += wrap * 0.12 + groove * 0.08 + band * band * 0.38;
          if (v < 0.14) l -= (0.14 - v) * 1.4;
          if (v > 0.86) l += (v - 0.86) * 0.9;
        }
        const cc = GOLD_R[Math.max(0, Math.min(GOLD_R.length - 1, Math.floor(l * 7.2 + (bayer(sx, sy) - 0.5) * 0.55)))];
        return [hx("#472907"), cc, cc, cc, cc];
      });
    });

    // Ground contact shadow ellipse (drawn last so opaque cylinder skips pixels!)
    cyl(0, 0, -1.0, 0.2, R * 0.98, R * 0.98, SHAD_R);

    // Traveling wax gloss glints orbiting smoothly on the cake surface
    const g1 = [Math.cos(glossA) * 14.5, Math.sin(glossA) * 14.5, H + 1.1];
    const p1 = Math.sin(ph * 2);
    if (p1 > 0.15) star(g1, p1 > 0.6 ? 3 : 2, hx("#ffeb85"));

    const g2a = glossA + 0.22;
    if (Math.sin(g2a) + Math.cos(g2a) > 0.25 && Math.sin(ph * 2 + 1.4) > 0.25) {
      star([Math.cos(g2a) * (R + 1.0), Math.sin(g2a) * (R + 1.0), H * 0.55], 2, hx("#f7cc4a"));
    }
  }

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, x, y); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return waxed_linen_thread_cake_iso;
},
function(){
const wrist_splint_brace_iso = (() => {
  // 手首を固定する紺色サポーター 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 16, 42], L = [225, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const NAVY = [hx("#172545"), hx("#243a69"), hx("#35538f"), hx("#4d71b3"), hx("#7296d4")];
  const INNR = [hx("#0c1224"), hx("#0c1224"), hx("#182442"), hx("#182442"), hx("#243a69")];
  const TRIM = [hx("#546e99"), hx("#7892bd"), hx("#9eb8e0"), hx("#c9dcf7"), hx("#e3effc")];
  const VELC = [hx("#1a2236"), hx("#2d3a59"), hx("#445780"), hx("#687fab"), hx("#8ba2cc")];
  const BUCK = ramp("#a6b8d9", 0.50);
  const TONG = flat("#a6c2eb");
  const VENT_D = flat("#0f1a33"), VENT_L = flat("#597ec2");
  const SEAM_D = flat("#172545"), SEAM_L = flat("#7296d4");
  const STITCH = flat("#7892bd");
  const SHAD = flat("#171326");

  function smoothPulse(t, center, width) {
    let d = Math.abs(t - center);
    d = Math.min(d, N - d);
    return d > width ? 0 : 0.5 + 0.5 * Math.cos(d / width * Math.PI);
  }

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const sq1 = smoothPulse(t, 12, 9);
    const sq2 = smoothPulse(t, 28, 9);
    const cinch = Math.max(sq1, sq2);
    const H = 37;
    const rBot = 16.8, rMid = 13.8 - (sq1 + sq2) * 0.65, rTop = 16.4;

    const thumbAng = 0.08, thumbZ = 28.5;
    const bodyPat = (x, y, z, isIn, nz) => {
      if (isIn) return INNR;
      const ang = Math.atan2(y, x);
      // Contoured thumb cutout revealing inner sleeve lining behind
      const da = Math.atan2(Math.sin(ang - thumbAng), Math.cos(ang - thumbAng));
      const td = Math.hypot(da * 15.0 / 4.2, (z - thumbZ) / 3.9);
      if (td < 0.88 && nz < 0.5) return null;
      if (td < 1.24 && nz < 0.5) return TRIM;
      // Top & bottom light blue-gray piping trim seam
      if (z < 2.2 || z > H - 2.1) return TRIM;
      // Stitched vertical palmar stay seams
      if ((Math.abs(ang - 1.15) < 0.07 || Math.abs(ang - 1.62) < 0.07) && Math.floor(z) % 3 !== 0) {
        return ang < 1.38 ? SEAM_L : SEAM_D;
      }
      if (ang > 1.22 && ang < 1.55 && nz < 0.5) return [NAVY[1], NAVY[2], NAVY[3], NAVY[4], NAVY[4]];
      // Crisp offset rows of breathable air-vent holes
      const inVent = ((z > 15.5 && z < 19.8) || (z > 28.5 && z < 33.4)) && nz < 0.5;
      if (inVent) {
        const row = Math.floor(z / 3.4);
        const offA = (row & 1) ? 0.17 : 0;
        const fa = (ang + 4 + offA) % 0.36;
        const fz = z % 3.4;
        if (fa > 0.10 && fa < 0.22 && fz > 1.0 && fz < 2.1) return VENT_D;
        if (fa > 0.10 && fa < 0.22 && fz >= 2.1 && fz < 2.8) return VENT_L;
      }
      return NAVY;
    };

    // Draw two sleek wrap-around Velcro straps FIRST so raycaster depth-culls covered cuff pixels!
    function drawStrap(zMid, sq, rBase, buckleFrontLeft) {
      const r = rBase + 1.55 - sq * 0.65;
      const pullAng = sq * 0.24;
      grp(() => {
        cyl(0, 0, zMid - 2.5, zMid + 2.5, r, r, VELC, (x, y, z) => {
          const ang = Math.atan2(y, x);
          if (Math.abs(z - zMid) > 1.7 && Math.floor((ang + 4) * 9) % 2 === 0) return STITCH;
          const tabAng = buckleFrontLeft ? 1.52 - pullAng : 0.28 + pullAng;
          if (Math.abs(ang - tabAng) < 0.09 && Math.abs(z - zMid) < 1.8) return TONG;
          return sq > 0.35 && Math.abs(z - zMid) < 1.0 ? [VELC[1], VELC[2], VELC[3], VELC[4], VELC[4]] : VELC;
        });
      }, true);
      const bAng = buckleFrontLeft ? 2.12 : -0.32;
      const bx = Math.cos(bAng) * (r + 1.0), by = Math.sin(bAng) * (r + 1.0);
      grp(() => {
        box(bx, by, zMid, 1.6, 1.6, 3.0, BUCK, (x, y, z, i, nz) => {
          if (nz < 0.5 && Math.abs(z - zMid) < 1.4 && Math.hypot(x - bx, y - by) < 1.5) return INNR;
          return BUCK;
        });
      }, true);
      if (sq > 0.55) star([bx * 1.15, by * 1.15, zMid + 0.5], sq > 0.85 ? 3 : 2, hx("#e1ecfc"));
    }
    drawStrap(23.2, sq1, 14.3, true);
    drawStrap(10.8, sq2, 15.0, false);

    // Lower cuff (fast solid cyl) + upper cuff (hollow tube revealing interior lining)
    grp(() => {
      cyl(0, 0, 0, 18.6, rBot, rMid, NAVY, (x, y, z) => bodyPat(x, y, z, false, 0));
      tube(0, 0, 18.2, H, rMid, rTop, 2.2, 18.4, NAVY, bodyPat);
    });

    // Dark inner core lining visible through thumb hole cutout
    cyl(0, 0, 18.4, H - 1.4, 12.2, 12.8, INNR);

    // Grounded contact shadow ellipse
    cyl(0, 0, -0.5, 0.4, 16.0, 16.0, SHAD);

    if (cinch > 0.72) star([-6, 13, 34], 2, hx("#a6c2eb"));
  }

  const LX = -0.30, LY = 0.45, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return wrist_splint_brace_iso;
},
function(){
const roll_top_wooden_desk_iso = (() => {
  // 蛇腹ふたが閉まる書斎デスク 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 18, 12], L = [255, 224, 178];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");
  const WOOD = ramp("#995427", 0.55);
  const WOOD_D = ramp("#6e3919", 0.52);
  const WOOD_L = ramp("#bd7239", 0.45);
  const CAV = ramp("#29130b", 0.40);
  const BRASS = ramp("#e0a938", 0.50);
  const GREEN = ramp("#287050", 0.48);
  const PAPER = ramp("#ede3cc", 0.28);
  const INK = ramp("#3a528a", 0.48);
  const SHAD = flat("#1e1222");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function line_(fn) { const s = strong; strong = true; fn(); strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push(0, a, b, a * p[0] + b * p[1]);
    }
    return out;
  }
  function xpr(x0, x1, pts, mat, pat) {
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    const pl = polyPlanes(pts);
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    add(0, { pl, c: [(x0 + x1) / 2, (a + d) / 2, (b + e) / 2], r: Math.hypot(x1 - x0, d - a, e - b) / 2, mat, pat });
  }
  function glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    let closeAmt = 0;
    if (t >= 8 && t < 20) closeAmt = 0.5 - 0.5 * Math.cos((t - 8) / 12 * Math.PI);
    else if (t >= 20 && t < 29) closeAmt = 1;
    else if (t >= 29 && t < 41) closeAmt = 0.5 + 0.5 * Math.cos((t - 29) / 12 * Math.PI);
    const moving = (t >= 8 && t < 20) || (t >= 29 && t < 41);
    const rattle = moving ? ((t & 1) ? 0.04 : -0.025) : 0;
    const sweep = Math.min(1, Math.max(0, closeAmt + rattle));

    const W = 19.0, D = 10.6;
    const drawerPat = (sideX) => (x, y, z) => {
      if (y > D - 0.55 && Math.abs(x - sideX) < 4.7) {
        if (Math.abs(z - 5.2) < 0.8 || Math.abs(z - 10.6) < 0.8 || Math.abs(z - 16.0) < 0.8) {
          if (Math.abs(x - sideX) < 1.8) return BRASS;
        }
        if (z > 2.0 && (Math.abs(z - 7.9) < 0.55 || Math.abs(z - 13.3) < 0.55 || Math.abs(z - 18.6) < 0.55)) return WOOD_D;
      }
      if (((Math.floor(x * 1.3 + z * 2.0) * 7) % 13) === 0) return WOOD_D;
      return WOOD;
    };

    // Draw front-most prominent parts FIRST for fast depth-culling!
    // Wide writing tabletop ledge + green leather blotter
    box(0, 0.5, 20.0, W + 0.9, D + 1.2, 1.2, WOOD_L, (x, y, z, i, nz) => {
      if (nz > 0.5 && x > -12.5 && x < 10.5 && y > -0.2 && y < 9.2) {
        if (x > -9.8 && x < -5.8 && y > 3.2 && y < 6.4) return PAPER;
        return GREEN;
      }
      return WOOD_L;
    });

    // Left & right pedestal drawer cabinets (each painted with 3 drawers + brass cup handles in 1 fast box!)
    for (const side of [-1, 1]) {
      const px0 = side * 12.6;
      grp(() => {
        box(px0, 0, 9.8, 5.5, D - 0.4, 9.2, WOOD, drawerPat(px0));
      });
    }

    // Center shallow drawer above knee-hole
    box(0, D - 1.2, 16.8, 7.0, 0.9, 2.0, WOOD_L, (x, y, z) => {
      if (y > D - 0.45 && Math.abs(x) < 1.7 && Math.abs(z - 16.8) < 0.65) return BRASS;
      return WOOD_L;
    });

    // Front-left & back-right quarter-round curved side cheek panels
    const cheekPts = [[-D, 21.2], [D, 21.2], [D, 23.6]];
    for (let i = 1; i <= 5; i++) {
      const a = (i / 5) * Math.PI * 0.5;
      cheekPts.push([-D + 7.8 + Math.cos(a) * 12.8, 23.4 + Math.sin(a) * 11.8]);
    }
    cheekPts.push([-D, 35.2]);
    xpr(W - 2.0, W - 0.4, cheekPts, WOOD);

    // Animated single curved wooden slatted tambour shutter (super fast & silky!)
    const minAng = 0.08 + (1 - sweep) * 0.78;
    const shPts = [];
    for (let i = 0; i <= 5; i++) {
      const a = minAng + (i / 5) * (1.50 - minAng);
      shPts.push([-D + 7.6 + Math.cos(a) * 12.6, 23.2 + Math.sin(a) * 11.5]);
    }
    for (let i = 5; i >= 0; i--) {
      const a = minAng + (i / 5) * (1.50 - minAng);
      shPts.push([-D + 7.6 + Math.cos(a) * 10.6, 23.2 + Math.sin(a) * 9.5]);
    }
    line_(() => {
      xpr(-(W - 2.0), W - 2.0, shPts, WOOD_L, (x, y, z) => {
        const ang = Math.atan2(z - 23.2, y - (-D + 7.6));
        if (Math.abs(ang - minAng) < 0.09 && Math.abs(x) < 2.6) return BRASS;
        return Math.sin(ang * 24) > 0.2 ? WOOD_L : Math.sin(ang * 24) < -0.55 ? WOOD_D : WOOD;
      });
    });

    // Recessed interior pigeonhole cubby shelf & tiny antique desk props (visible when open)
    box(0, -D + 4.4, 27.6, W - 2.1, 3.0, 0.55, WOOD_D);
    line_(() => {
      box(-14.0, -D + 4.4, 23.8, 1.0, 1.8, 2.2, GREEN);
      box(-11.8, -D + 4.4, 23.4, 1.0, 1.8, 1.9, BRASS);
      box(-5.2, -D + 4.4, 22.8, 2.4, 1.4, 1.1, PAPER);
      box(2.0, -D + 4.4, 23.2, 1.2, 1.2, 1.6, INK);
      box(9.0, -D + 4.4, 22.8, 2.0, 1.6, 1.0, PAPER);
    });

    // Back hutch wall, crown top, far side cheek & knee-hole modesty wall
    xpr(-(W - 0.4), -(W - 2.0), cheekPts, WOOD);
    box(0, -D + 4.4, 35.3, W - 0.3, 4.6, 1.0, WOOD_L);
    box(0, -D + 0.8, 28.2, W - 0.5, 1.0, 7.6, WOOD_D);
    box(0, -D + 2.0, 9.6, 7.8, 0.9, 8.2, CAV);

    // Contact shadow plate underneath
    box(0, 0, -0.4, W + 0.6, D + 0.6, 0.4, SHAD);

    const leadY = -D + 7.6 + Math.cos(minAng) * 13.0;
    const leadZ = 23.2 + Math.sin(minAng) * 11.8;
    if (moving || (t >= 21 && t <= 26)) glint([0.4, leadY, leadZ], hx("#fff3ab"));
    const gl = t % 48;
    if (gl >= 12 && gl <= 20) glint([-12.6, D + 0.6, 16.0], hx("#fff3ab"));
    if (gl >= 32 && gl <= 40) glint([12.6, D + 0.6, 10.6], hx("#fff3ab"));
  }

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const s of sparks) put(s[0], s[1], s[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return roll_top_wooden_desk_iso;
},
function(){
const electric_candle_warmer_iso = (() => {
  // 香りを溶かすキャンドル照明器 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 16, 36], L = [220, 215, 245];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#fff2d9"), MISTL = hx("#9e8bb8");
  const METAL = [hx("#191724"), hx("#2a273b"), hx("#403c59"), hx("#5c577d"), hx("#8782ad")];
  const BRASS = ramp("#e0a938", 0.48);
  const WOOD_G = flat("#824e35"), GLOW_POOL = flat("#d18c26");
  const GLASS = [hx("#687b9c"), hx("#8ea6c7"), hx("#b8cce6"), hx("#d8e6f7"), WHITE];
  const WAX = ramp("#e8b382", 0.42);
  const WAX_TOP = flat("#fff0db"), WAX_HOT = flat("#fff7c2");
  const LABEL = flat("#e8dec8"), LABEL_R = flat("#853830");
  const BULB_W = flat("#fff7c2"), BULB_G = flat("#f5bd3d"), BULB_D = flat("#d18c26");

  let prims = [], sparks = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 1.5));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    }, true);
  }
  function aroma(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 3) + seed * 5 + 48) % 12 >= 7) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.65 - f * Math.PI / 12 + seed * 2.2) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 3) mist.push([x + 1, s[1] - k]);
    }
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // Weighted circular matte-black base with warm light reflection pool
    cyl(0, 0, 0, 4.2, 18.0, 17.4, METAL, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x - 1.5, y - 1.5);
        if (d < 9.2 + glow * 1.4) return d < 6.4 ? GLOW_POOL : WOOD_G;
      }
      return METAL;
    });
    // Brass dimmer rotary knob on front-left of base
    grp(() => { cyl(-9.2, 11.0, 4.2, 6.2, 2.3, 2.1, BRASS); }, true);

    // Brass mounting collar + clean sweeping gooseneck arch rising from LEFT edge directly into dome cap!
    const sx0 = -12.6, sy0 = -3.8;
    cyl(sx0, sy0, 4.2, 7.6, 2.8, 2.5, BRASS);
    // Clean vertical riser + wide smooth semicircle arch straight into center dome neck (1.5, 1.5, 41.5)
    const stemPts = [
      [sx0, sy0, 7.6],
      [sx0, sy0, 34.0],
      [-11.8, -3.5, 41.2],
      [-8.5, -2.2, 46.2],
      [-3.5, -0.4, 47.4],
      [0.4, 1.0, 45.2],
      [1.5, 1.5, 41.5]
    ];
    chain(stemPts, 1.9, 1.75, METAL);

    // Glass tumbler jar candle sitting centered under the lampshade
    grp(() => {
      tube(1.5, 1.5, 4.2, 18.8, 8.2, 8.5, 1.2, 15.6, GLASS, (x, y, z, isIn, nz) => {
        if (nz > 0.5) {
          if (isIn) return Math.hypot(x - 1.5, y - 1.5) < 3.6 + glow * 0.6 ? WAX_HOT : WAX_TOP;
          return GLASS;
        }
        if (isIn || z < 6.4 || z > 16.0) return GLASS;
        const ang = Math.atan2(y - 1.5, x - 1.5);
        if (ang > 1.7 && ang < 2.0) return flat("#ffffff");
        if (z >= 8.2 && z <= 13.6 && ang > 0.1 && ang < 1.45) {
          if (z < 9.0 || z > 12.8) return LABEL_R;
          if (z > 10.4 && z < 11.4 && ang > 0.48 && ang < 1.05) return LABEL_R;
          return LABEL;
        }
        return WAX;
      });
    }, true);
    cyl(1.5, 1.5, 15.6, 17.6, 0.5, 0.5, METAL);

    // Flared bell-shaped matte-black warmer lampshade overhanging directly above the candle
    grp(() => {
      cyl(1.5, 1.5, 38.6, 41.8, 3.2, 2.5, METAL);
      cyl(1.5, 1.5, 30.2, 38.8, 11.6, 3.6, METAL);
    }, true);
    // Warm glowing underside bulb peeking beneath the shade rim
    ell(1.5, 1.5, 30.0, 9.8, 9.8, 1.5, glow > 0.45 ? BULB_G : BULB_D);
    ell(1.5, 1.5, 28.4, 3.2, 3.2, 2.5, glow > 0.35 ? flat("#ffffff") : BULB_W);

    aroma([-1.5, 2.5, 19.2], 10, t, 0);
    aroma([5.0, 0.5, 19.2], 10, t, 1);

    if (glow > 0.2) {
      const r = glow > 0.65 ? 2 : 1;
      star([-5.5, 4.0, 26.2], r, hx("#ffe275"));
      star([8.5, -0.5, 27.0], r, hx("#ffe275"));
    }
  }

  const LX = -0.28, LY = 0.46, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return electric_candle_warmer_iso;
},
function(){
const moonstone_moth_grub_iso = (() => {
  // 月光を纏う真珠色の小さな星芋虫 12fps・48コマ（真の2:1アイソメ立体）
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
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const PEARL_M = [hx("#475285"), hx("#6a7ab8"), hx("#9ce3db"), hx("#c2d4f7"), hx("#ffffff")];
  const PEARL_L = [hx("#475285"), hx("#6a7ab8"), hx("#cbb3f2"), hx("#e6f0ff"), hx("#ffffff")];
  const FOOT_R = [hx("#3f4c7a"), hx("#546394"), hx("#6a7ab8"), hx("#8aa0d4"), hx("#c2d4f7")];
  const GOLD = [hx("#b88014"), hx("#d69e24"), hx("#ffd952"), hx("#fff5b5"), hx("#ffffff")];
  const SHAD = flat("#1e1630");
  const EYE = hx("#201730"), CHEEK = hx("#f2a5c8");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 1.1));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    }, true);
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const arch = 0.5 + 0.5 * Math.sin(ph);

    // Crawl along the diagonal (x-y) axis so full adorable arched caterpillar reads in 2:1 iso
    const segs = [
      { d: -15.5 + arch * 3.2, z: 5.0, r: 4.7, mat: PEARL_L },
      { d: -9.8 + arch * 2.8, z: 6.0 + arch * 4.8, r: 5.7, mat: PEARL_M },
      { d: -3.6 + arch * 1.2, z: 7.0 + arch * 9.8, r: 6.5, mat: PEARL_L },
      { d: 2.5 - arch * 0.4, z: 6.8 + arch * 9.0, r: 6.6, mat: PEARL_M },
      { d: 8.8 - arch * 1.8, z: 5.8 + arch * 3.2, r: 6.0, mat: PEARL_L },
      { d: 14.5 - arch * 3.2, z: 8.0 + arch * 2.0, r: 7.2, mat: PEARL_M }
    ];
    const to3 = (d, s, z) => [d * 0.72 + s * 0.72, -d * 0.72 + s * 0.72, z];

    // Soft shadow beneath crawling worm
    grp(() => {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const p = to3(s.d, 0, 0);
        cyl(p[0], p[1], -0.4, 0.2, s.r * 0.86, s.r * 0.86, SHAD);
      }
    });

    // Cute stubby prolegs anchored on ground plane under rear & front segments
    for (const idx of [0, 1, 4, 5]) {
      const sg = segs[idx];
      const fz = idx === 1 ? Math.max(0.4, sg.z - sg.r) : 0.4;
      for (const side of [-2.4, 2.4]) {
        const p = to3(sg.d, side, 0);
        ell(p[0], p[1], fz + 1.4, 1.8, 1.8, 1.9, FOOT_R);
      }
    }

    // Plump glowing pearl body segments (tail -> head)
    for (let i = 0; i < segs.length; i++) {
      const sg = segs[i];
      const p = to3(sg.d, 0, sg.z);
      grp(() => {
        ell(p[0], p[1], p[2], sg.r, sg.r, sg.r * 0.92, sg.mat);
      }, true);
      // Glowing little golden tail bud on segment 0
      if (i === 0) {
        const tp = to3(sg.d - 5.4, 0, sg.z + 1.6);
        ell(tp[0], tp[1], tp[2], 1.7, 1.7, 1.7, GOLD);
      }
      // Twinkling star crest buds atop arched back segments
      if (i >= 1 && i <= 4) {
        const tw = Math.sin(ph * 2 - i * 1.15);
        const sp = to3(sg.d, 0, sg.z + sg.r + 0.6);
        star(sp, tw > 0.55 ? 2 : 1, tw > 0.25 ? hx("#fff5b5") : hx("#ffd952"));
      }
    }

    // Paired curled moonstone antennae with glowing golden beads on head
    const hd = segs[5];
    const sw = Math.sin(ph + 0.6) * 1.5;
    for (const side of [-2.4, 2.2]) {
      const a0 = to3(hd.d + 0.5, side, hd.z + 6.4);
      const a1 = to3(hd.d + 2.0 + sw * 0.4, side * 1.2, hd.z + 11.4);
      const a2 = to3(hd.d + 4.8 + sw, side * 1.1, hd.z + 13.4);
      chain([a0, a1, a2], 1.1, 0.95, PEARL_L);
      ell(a2[0], a2[1], a2[2], 1.6, 1.6, 1.6, GOLD);
    }

    // Expressive glossy eye, rosy cheek & happy smile stamped onto head front
    const blink = t >= 38 && t <= 40;
    const faceP = to3(hd.d + 4.5, 5.4, hd.z + 0.8);
    stamp(faceP, blink ? [
      "....",
      "EEEE",
      "CC.."
    ] : [
      ".EWE",
      ".EEE",
      ".EEE",
      "CC.M"
    ], { E: EYE, W: WHITE, C: CHEEK, M: hx("#475285") }, 9);

    // Floating moon-dust sparkles drifting gently above its arched back
    const sp1 = Math.sin(ph * 2);
    if (sp1 > 0.15) star(to3(-10, 0, 22 + arch * 3), sp1 > 0.65 ? 3 : 2, hx("#ffd952"));
    const sp2 = Math.sin(ph * 2 + 2.1);
    if (sp2 > 0.2) star(to3(5, 0, 27 + (1 - arch) * 2), sp2 > 0.7 ? 2 : 1, hx("#9ce3db"));
    const sp3 = Math.sin(ph * 2 + 4.2);
    if (sp3 > 0.25) star(to3(-19, 0, 14), 2, hx("#cbb3f2"));
  }

  const LX = -0.32, LY = 0.44, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return moonstone_moth_grub_iso;
},
function(){
const solar_eclipse_model_iso = (() => {
  // 影が重なる日食の軌道実験 12fps・48コマ（真の2:1アイソメ立体）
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
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 18, 22], L = [255, 240, 204];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const WOOD = ramp("#754128", 0.55);
  const WOOD_D = flat("#2e1912");
  const BRASS = ramp("#e0a938", 0.50);
  const SUN_C = [hx("#d4550d"), hx("#f5881b"), hx("#ffc130"), hx("#ffe875"), hx("#fffbe0")];
  const MOON_C = [hx("#282c3d"), hx("#474f69"), hx("#727d9c"), hx("#a8b3cf"), hx("#dce3f2")];
  const EARTH_S = [hx("#122652"), hx("#1d4587"), hx("#2e6ec2"), hx("#58a4eb"), hx("#9ed6ff")];
  const EARTH_G = [hx("#164024"), hx("#1f6134"), hx("#399649"), hx("#6cd162"), hx("#a6eb8a")];
  const SH0 = flat("#0c0d1f"), SH1 = flat("#162040");
  const RAY_C = hx("#ffe875");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function line3(p, q, c, tol) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 4 : tol]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const sweep = Math.sin(ph); // -1..0 (aligned total eclipse)..+1
    const aligned = Math.abs(sweep);
    const shadowOn = Math.max(0, 1 - aligned / 0.55);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Rotate apparatus diagonally along screen horizontal (-0.68 rad) so Sun(left)-Moon(mid)-Earth(right) all read clearly!
    curM = Rz(-0.62);
    curT = [0, 0, 0];

    // Walnut wooden base stand with brass corner caps & central transverse sliding groove
    grp(() => {
      box(0, 0, 2.4, 21.0, 8.2, 2.4, WOOD, (x, y, z, i, nz) => {
        if (nz > 0.5 && Math.abs(x) < 4.0 && Math.abs(y) < 6.0) return WOOD_D;
        return WOOD;
      });
      box(-21.2, 0, 2.4, 1.2, 8.4, 2.5, BRASS);
      box(21.2, 0, 2.4, 1.2, 8.4, 2.5, BRASS);
    });
    // Brass corner plaque studs
    box(-15, 5.4, 4.9, 1.0, 1.0, 0.3, BRASS);
    box(15, 5.4, 4.9, 1.0, 1.0, 0.3, BRASS);

    // Left: Sun stand & bright glowing Sun sphere
    const sunX = -14.2, orbZ = 22.8;
    grp(() => {
      cyl(sunX, 0, 4.8, 6.2, 4.0, 3.3, BRASS);
      cyl(sunX, 0, 6.2, 15.6, 1.3, 1.3, BRASS);
      cyl(sunX, 0, 14.8, 16.8, 2.6, 2.3, BRASS);
    }, true);
    ell(sunX, 0, orbZ, 7.0, 7.0, 7.0, SUN_C, (x, y, z) => {
      const dx = x - sunX, dy = y, dz = z - orbZ;
      const d = Math.hypot(dx, dy, dz) / 7.0;
      const hot = 1.0 - d * 0.5 + dx * 0.04 + pulse * 0.1;
      const cc = hot > 0.92 ? WHITE : hot > 0.72 ? SUN_C[4] : hot > 0.50 ? SUN_C[3] : SUN_C[2];
      return [SUN_C[0], SUN_C[1], cc, cc, WHITE];
    });
    // Radial solar glare spikes around Sun
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + ph * 0.25;
      const len = 9.4 + ((i & 1) ? 0.5 : 1.4);
      line3([sunX + Math.cos(a) * 7.6, 0, orbZ + Math.sin(a) * 7.6], [sunX + Math.cos(a) * len, 0, orbZ + Math.sin(a) * len], (i & 1) ? SUN_C[2] : SUN_C[4], 12);
    }

    // Center: Sliding brass carriage + small gray cratered Moon sphere gliding across Sun-Earth line!
    const moonY = sweep * 4.8;
    const moonZ = orbZ;
    grp(() => {
      box(0, moonY, 5.2, 2.4, 2.0, 1.1, BRASS);
      cyl(0, moonY, 6.0, moonZ - 3.8, 0.95, 0.95, BRASS);
    }, true);
    ell(0, moonY, moonZ, 4.1, 4.1, 4.1, MOON_C, (x, y, z) => {
      const u = x / 4.1, v = (y - moonY) / 4.1, w = (z - moonZ) / 4.1;
      const c1 = Math.hypot(u - 0.15, w - 0.25) < 0.26;
      const c2 = Math.hypot(u + 0.25, w + 0.30) < 0.22;
      if (u < -0.58) return [MOON_C[2], MOON_C[3], SUN_C[3], SUN_C[4], SUN_C[4]];
      if (c1 || c2) return [MOON_C[0], MOON_C[0], MOON_C[1], MOON_C[2], MOON_C[2]];
      return v < -0.2 ? [MOON_C[1], MOON_C[2], MOON_C[3], MOON_C[3], MOON_C[4]] : MOON_C;
    });

    // Right: Earth stand & blue Earth globe with continents, polar caps & moving eclipse shadow!
    const earthX = 14.0;
    grp(() => {
      cyl(earthX, 0, 4.8, 6.2, 4.2, 3.3, BRASS);
      cyl(earthX, 0, 6.2, 14.5, 1.3, 1.3, BRASS);
    }, true);
    ell(earthX, 0, orbZ, 7.9, 7.9, 7.9, EARTH_S, (x, y, z, i, nz, sx, sy) => {
      const u = (x - earthX) / 7.9, v = y / 7.9, w = (z - orbZ) / 7.9;
      if (shadowOn > 0.04 && u < 0.35) {
        const sr = 3.5 + shadowOn * 1.1;
        const sd = Math.hypot((y - sweep * 6.4) / sr, (z - orbZ) / (sr * 0.92));
        if (sd < 0.72) return SH0;
        if (sd < 1.12 && bayer(sx, sy) > 0.30) return SH1;
      }
      if (w > 0.76 || w < -0.80) return [EARTH_S[3], EARTH_S[4], WHITE, WHITE, WHITE];
      const land1 = Math.hypot(v + 0.12, w - 0.12) < 0.48 && Math.sin(v * 7 + w * 5) > -0.35;
      const land2 = Math.hypot(v - 0.36, w + 0.25) < 0.40 && Math.cos(v * 6 - w * 5) > -0.30;
      if (land1 || land2) return EARTH_G;
      if (u < -0.35) return [EARTH_S[2], EARTH_S[3], EARTH_S[3], EARTH_S[4], WHITE];
      return EARTH_S;
    });

    // Subtle crisp dotted solar rays crossing from Sun to Moon / Earth
    for (const off of [-2.0, 0, 2.0]) {
      const endX = (shadowOn > 0.35 && off === 0) ? -4.2 : 6.2;
      for (let rx = -6.8; rx <= endX; rx += 3.0) {
        if (((Math.floor(rx + t * 0.7)) & 3) < 2) {
          line3([rx, off * 0.5, orbZ + off], [rx + 1.3, off * 0.5, orbZ + off], RAY_C, 12);
        }
      }
    }

    if (shadowOn > 0.75) star([earthX - 8.1, 0, orbZ], 2, WHITE);

    curM = null; curT = null;
  }

  const LX = -0.78, LY = 0.26, LZ = 0.56, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; lines = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, nz, x, y); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          const i = y * size + x;
          if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) buf[i] = s[2];
        }
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return solar_eclipse_model_iso;
},
function(){
const obsidian_eclipse_buckler_iso = (() => {
  // 日食の輪が輝く黒曜の小円盾 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const GOLD = [hx("#6e3b08"), hx("#a8610e"), hx("#db8f18"), hx("#f7bc31"), hx("#ffe26b")];
  const GOLD_B = [hx("#db8f18"), hx("#f7bc31"), hx("#ffe26b"), hx("#fff7ba"), hx("#ffffff")];
  const OBS = [hx("#0c0a14"), hx("#181326"), hx("#292040"), hx("#413361"), hx("#66528f")];
  const OBS_H = flat("#9e8ec7");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Stand shield heroically upright tilted toward camera in true 2:1 isometric 3D
  const M_SHIELD = mul(Rz(-0.785), Rx(-0.62));

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    const m = M_SHIELD;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M_SHIELD; o.t = [0, 0, 0]; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const flashA = ph - Math.PI * 0.5;
    const R = 21.0;

    // Thick forged gold buckler rim body with sculpted outer solar-flare corona teeth
    cyl(0, 0, -4.4, 2.2, R + 0.8, R, GOLD, (x, y, z, i, nz, sx, sy) => {
      const r = Math.hypot(x, y) / R;
      const ang = Math.atan2(y, x);
      const flare = Math.pow(Math.max(0, Math.cos(ang * 6)), 4) * 0.11;
      if (r > 0.90 + flare && z > 1.0) return null;
      const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
      const comet = Math.max(0, 1 - da / 0.62);
      const trailA = Math.atan2(Math.sin(flashA - ang), Math.cos(flashA - ang));
      const trail = (trailA > 0 && trailA < 1.25) ? (1 - trailA / 1.25) * 0.52 : 0;
      if (nz > 0.5) {
        if (comet + trail > 0.56) return [GOLD_B[1], GOLD_B[2], GOLD_B[3], GOLD_B[4], WHITE];
        if (r > 0.79 && r < 0.90) return GOLD_B;
      }
      if (comet > 0.45 && bayer(sx, sy) > 0.25) return GOLD_B;
      return GOLD;
    });

    // 4 cardinal eclipse diamond rivets along the outer gold corona rim
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      ell(Math.cos(a) * R * 0.84, Math.sin(a) * R * 0.84, 2.5, 1.5, 1.5, 1.2, GOLD_B);
    }

    // Faceted glossy volcanic-glass obsidian face disc inside the corona rim
    grp(() => {
      cyl(0, 0, 1.9, 3.1, R * 0.73, R * 0.73, OBS, (x, y, z, i, nz) => {
        if (nz < 0.5) return GOLD;
        const r = Math.hypot(x, y) / (R * 0.73);
        const ang = Math.atan2(y, x);
        const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
        if (r > 0.91) return da < 0.55 ? [GOLD_B[3], GOLD_B[4], WHITE, WHITE, WHITE] : da < 1.1 ? GOLD_B : GOLD;
        if (r > 0.78 && da < 0.75) return da < 0.34 ? GOLD_B : GOLD;
        const diag = (x * 0.72 + y * 0.69) / (R * 0.73) - Math.sin(ph) * 0.14;
        if (Math.abs(diag + 0.28) < 0.14) return OBS_H;
        const facet = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
        return (facet & 1) ? [OBS[1], OBS[2], OBS[3], OBS[4], OBS_H[0]] : OBS;
      });
    }, true);

    // Raised golden eclipse halo + central black obsidian moon boss dome
    cyl(0, 0, 2.9, 3.7, 8.0, 7.4, GOLD_B, (x, y) => {
      const ang = Math.atan2(y, x);
      const da = Math.abs(Math.atan2(Math.sin(ang - flashA), Math.cos(ang - flashA)));
      return da < 0.55 ? flat("#ffffff") : GOLD_B;
    });
    ell(0, 0, 3.3, 6.0, 6.0, 3.5, OBS, (x, y, z) => {
      if (x < -1.6 && y < -1.6 && z > 4.6) return OBS_H;
      return OBS;
    });

    // Dazzling orbiting flash comet star & trailing sparkle on outer corona ring
    star([Math.cos(flashA) * R * 0.89, Math.sin(flashA) * R * 0.89, 3.5], 4, hx("#ffe26b"));
    const ta = flashA - 0.55;
    star([Math.cos(ta) * R * 0.89, Math.sin(ta) * R * 0.89, 3.5], 2, hx("#f7bc31"));
  }

  const LX = -0.34, LY = 0.44, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz, x, y); if (!r) continue; }
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return obsidian_eclipse_buckler_iso;
},
function(){
const akashi_egg_dumplings_iso = (() => {
  // 斜め下駄に並ぶ出汁の明石焼き 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 16, 26], L = [255, 244, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }

  const OUT = hx("#251728"), MIST = hx("#f5f7ff"), MISTL = hx("#9a90b8");
  const RED_B = [hx("#591014"), hx("#851b1d"), hx("#b82a23"), hx("#de4933"), hx("#f57653")];
  const RED_D = ramp("#851b1d", 0.45);
  const EGG = [hx("#8f4e0a"), hx("#c77d14"), hx("#edae24"), hx("#ffd44f"), hx("#ffeb8f")];
  const EGG_HI = flat("#fffbe0");
  const BOWL = [hx("#1c243b"), hx("#2f3d61"), hx("#4b608f"), hx("#758dc2"), hx("#a6bae3")];
  const BROTH_A = flat("#cc9635"), BROTH_B = flat("#f0c259");
  const NEGI = flat("#58bd53"), NEGI_D = flat("#246b2f");
  const SHAD = flat("#1e1222");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 4 + 48) % 10 >= 6) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.6);
      mist.push([x, s[1] - k]);
      if (k < h - 3) mist.push([x + 1, s[1] - k]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const tilt = 0.25; // genuine slanted Akashiyaki geta slope!

    // Contact shadow beneath slanted board & dashi bowl
    box(-7.5, -5.0, -0.4, 13.5, 11.5, 0.4, SHAD);
    cyl(14.5, 11.5, -0.4, 0.3, 9.2, 9.2, SHAD);

    // Taller back wooden geta leg & shorter front leg supporting the slanted board
    box(-16.5, -5.0, 5.2, 2.0, 9.5, 5.2, RED_D);
    box(1.5, -5.0, 2.9, 2.0, 9.5, 2.9, RED_D);

    // Slanted vermilion-red wooden geta plank + 6 fluffy wobbling golden egg dumplings!
    curM = Ry(tilt);
    curT = [-7.5, -5.0, 8.8];
    grp(() => {
      box(0, 0, 0, 14.5, 10.6, 1.5, RED_B, (x, y, z, i, nz) => {
        if (nz > 0.5 && (Math.floor(x * 0.9 + y * 0.5) % 5 === 0)) return RED_D;
        return RED_B;
      });
    }, true);

    // 2 rows x 3 fluffy golden Akashiyaki balls nestled flush on the tilted plank
    const rows = [-4.8, 4.8];
    const cols = [-8.6, 0.0, 8.6];
    let idx = 0;
    for (const ry of rows) {
      for (const rx of cols) {
        const wob = Math.sin(ph * 2 + idx * 0.85);
        const rr = 3.9 + wob * 0.25;
        const rz = 3.4 - wob * 0.28;
        grp(() => {
          ell(rx, ry, 1.5 + rz * 0.82, rr, rr, rz, EGG, (x, y, z) => {
            if (x < rx - 0.8 && y < ry - 0.5 && z > 1.5 + rz * 1.1) return EGG_HI;
            return EGG;
          });
        }, true);
        idx++;
      }
    }
    curM = null; curT = null;

    // Indigo ceramic dashi dipping bowl front-right
    const bx = 14.5, by = 11.5;
    cyl(bx, by, 0, 1.8, 5.8, 6.2, BOWL);
    tube(bx, by, 1.6, 10.8, 6.2, 9.6, 1.4, 8.6, BOWL, (x, y, z, isIn, nz) => {
      if (nz > 0.5 && isIn) {
        const bob = Math.sin(ph) * 0.45;
        // Chopped green negi rings bobbing gently on shimmering amber dashi broth
        if (Math.hypot(x - (bx - 2.6), y - (by + bob)) < 1.3) return NEGI;
        if (Math.hypot(x - (bx + 2.2), y - (by - 1.2 - bob)) < 1.2) return NEGI_D;
        if (Math.hypot(x - (bx + 0.5), y - (by + 2.8 + bob * 0.6)) < 1.1) return NEGI;
        const rip = Math.sin((x - bx) * 0.9 + ph * 2);
        return rip > 0.45 ? BROTH_B : BROTH_A;
      }
      return BOWL;
    });

    // Crisp curling white steam ribbons rising from dumplings & hot dashi bowl
    steam([-14, -7, 17.5], 12, t, 0);
    steam([-3, -5, 16.0], 11, t, 1);
    steam([bx, by, 11.5], 13, t, 2);
  }

  const LX = -0.30, LY = 0.46, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return akashi_egg_dumplings_iso;
},
function(){
const linen_drawstring_bread_bag_iso = (() => {
  // 口紐をキュッと絞るリネン保存袋 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728");
  const LINEN = [hx("#786248"), hx("#9e8564"), hx("#c2ab88"), hx("#e0cfaf"), hx("#f2e7d0")];
  const INNR = [hx("#302418"), hx("#473726"), hx("#69543c"), hx("#69543c"), hx("#786248")];
  const CORD = [hx("#3b2110"), hx("#61381d"), hx("#8c5630"), hx("#ba7a4c"), hx("#d69a68")];
  const WHEAT = flat("#f5c74c"), WHEAT_D = flat("#996518"), WHEAT_H = flat("#fff09e");
  const SHAD = flat("#1e1222");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / 2.2));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    }, true);
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }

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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  function bagR(z, cinch) {
    const neckR = 11.4 - cinch * 2.8;
    if (z <= 28) {
      const v = z / 28;
      if (v < 0.22) return 14.2 + (v / 0.22) * (17.6 - 14.2);
      if (v < 0.72) return 17.6 + Math.sin((v - 0.22) / 0.50 * Math.PI) * (1.8 + cinch * 0.8);
      return 17.6 - Math.pow((v - 0.72) / 0.28, 1.1) * (17.6 - neckR);
    }
    const v = (z - 28) / 14;
    return neckR + v * (7.2 + cinch * 1.4);
  }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const cinch = 0.5 - 0.5 * Math.cos(ph);
    const sway = Math.sin(ph) * 1.4;
    const neckR = 11.4 - cinch * 2.8;

    // Grounded contact shadow ellipse
    cyl(0, 0, -0.5, 0.3, 16.5, 16.5, SHAD);

    // Contoured woven linen pouch body (4 smooth frustum tiers for silky curve & fast render!)
    grp(() => {
      const linenPat = (x, y, z, isIn, nz, sx, sy) => {
        if (isIn) return INNR;
        const ang = Math.atan2(y, x);
        if (z > 18) {
          const pl = Math.sin(ang * 9.0 + (z > 28 ? ph * 0.4 : 0));
          if (pl < -0.52) return [LINEN[0], LINEN[0], LINEN[1], LINEN[2], LINEN[3]];
          if (pl > 0.55 && z > 28) return [LINEN[2], LINEN[3], LINEN[4], LINEN[4], hx("#fcf6e8")];
        }
        if (((sx + sy) & 1) === 0 && bayer(sx, sy) > 0.52) return [LINEN[0], LINEN[1], LINEN[2], LINEN[2], LINEN[3]];
        return LINEN;
      };
      const zs = [0, 14.5, 28.4];
      for (let i = 0; i < zs.length - 1; i++) {
        cyl(0, 0, zs[i], zs[i + 1] + 0.3, bagR(zs[i], cinch), bagR(zs[i + 1], cinch), LINEN, linenPat);
      }
      // Blooming scalloped ruffle top collar with dark hollow interior
      const sxOff = sway * 0.4;
      tube(sxOff * 0.6, -sxOff * 0.3, 27.6, 41.2, neckR, bagR(41.2, cinch), 2.3, 26.2, LINEN, (x, y, z, isIn, nz, sx, sy) => {
        if (isIn) return INNR;
        const ang = Math.atan2(y, x);
        if (z > 38.8 + Math.sin(ang * 8 + ph * 0.5) * 1.4) return null;
        return linenPat(x, y, z, false, nz, sx, sy);
      });
    }, true);

    // Charming golden wheat ear embroidery centered cleanly on front belly face!
    const wy = 14.2 + cinch * 0.5;
    stamp([12.8, 12.8, wy], [
      "......H..",
      "....W.W..",
      "...W.D...",
      "..H.D.W..",
      ".W.D.W...",
      "..D.W....",
      ".W.D.....",
      "..D......",
      ".D......."
    ], { W: WHEAT[0], D: WHEAT_D[0], H: WHEAT_H[0] }, 10);

    // Thick braided brown cotton drawstring cord collar hugging cinched neck waist
    grp(() => {
      cyl(0, 0, 26.4, 29.4, neckR + 1.35, neckR + 1.35, CORD, (x, y, z, isIn, nz, sx, sy) => {
        return (((sx + sy) & 1) === 0) ? [CORD[0], CORD[1], CORD[2], CORD[3], CORD[4]] : [CORD[0], CORD[0], CORD[1], CORD[2], CORD[3]];
      });
    }, true);

    // Front knot bun + dangling bow ends swaying gently
    const kp = [neckR * 0.72, neckR * 0.72, 27.6];
    ell(kp[0], kp[1], kp[2], 2.2, 2.2, 1.9, CORD);
    chain([kp, [kp[0] - 2.0 + sway * 0.4, kp[1] + 2.0, 22.8], [kp[0] - 2.8 + sway * 0.6, kp[1] + 2.5, 19.0]], 1.0, 0.9, CORD);
    chain([kp, [kp[0] + 2.0 + sway * 0.4, kp[1] - 1.5, 23.0], [kp[0] + 2.8 + sway * 0.6, kp[1] - 1.8, 19.4]], 1.0, 0.9, CORD);

    // Side drawstring loop handles pulling smoothly outward when mouth cinches tight
    const pull = cinch * 2.8;
    chain([[-neckR * 0.7, neckR * 0.7, 28.0], [-neckR - 3.6 - pull, neckR * 0.7 + 1.0, 25.0 + sway * 0.5], [-neckR - 2.2 - pull, neckR * 0.6, 19.8 + cinch * 1.6]], 1.0, 0.95, CORD);
    chain([[neckR * 0.7, -neckR * 0.7, 28.0], [neckR + 3.6 + pull, -neckR * 0.7 - 1.0, 25.0 - sway * 0.5], [neckR + 2.2 + pull, -neckR * 0.6, 19.8 + cinch * 1.6]], 1.0, 0.95, CORD);
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, x, y); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return linen_drawstring_bread_bag_iso;
},
function(){
const weather_season_wheel_ui_iso = (() => {
  // 四季が巡る丸い季節ダイヤルUI 12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const GOLD = [hx("#472f10"), hx("#7a5219"), hx("#b57d24"), hx("#e8b33c"), hx("#ffe275")];
  const GOLD_B = [hx("#b57d24"), hx("#e8b33c"), hx("#ffe275"), hx("#fff7c2"), WHITE];
  const SEAS = [
    [hx("#8c3b5b"), hx("#c75d85"), hx("#f593b6"), hx("#ffd1e2")], // Spring sakura
    [hx("#854b0e"), hx("#c47412"), hx("#f59d1a"), hx("#ffd452")], // Summer sun
    [hx("#6e2119"), hx("#b03d22"), hx("#f0682e"), hx("#ffba75")], // Autumn maple
    [hx("#264873"), hx("#3c74b0"), hx("#6bb4f5"), hx("#ccebff")]  // Winter snow
  ];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Thick golden-bronze bezel tilted toward viewer so all 4 seasons + golden rim thickness shine!
  const M_DIAL = mul(Rz(-0.785), Rx(-0.56));

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    const m = M_DIAL;
    return [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = M_DIAL; o.t = [0, 0, 0]; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function vpr(z0, z1, pts, mat) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push(a, b, 0, a * p[0] + b * p[1]);
    }
    out.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let cx = 0, cy = 0, mr = 0;
    for (const p of pts) { cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    for (const p of pts) mr = Math.max(mr, Math.hypot(p[0] - cx, p[1] - cy));
    add(0, { pl: out, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(mr, (z1 - z0) / 2), mat });
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    const ox = M[0] * X0 + M[3] * Y0, oy = M[1] * X0 + M[4] * Y0, oz = M[2] * X0 + M[5] * Y0;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  function pointerAngle(t) {
    const q = Math.floor(t / 12), local = t % 12;
    let frac = 0;
    if (local >= 7) {
      const u = (local - 7) / 5;
      frac = u < 0.8 ? (0.5 - 0.5 * Math.cos(u / 0.8 * Math.PI)) * 1.07 : 1.07 - (u - 0.8) / 0.2 * 0.07;
    }
    // After mul(Rz(-PI/4), Rx(-0.56)): +x=Right, +y=Down => TL(Spring)=-3PI/4, TR(Summer)=-PI/4, BR(Autumn)=+PI/4, BL(Winter)=+3PI/4
    return (-Math.PI * 0.75) + (q + frac) * (Math.PI * 0.5);
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const R = 21.2, IR = 17.0;
    const activeQ = Math.floor(((t + 2) % N) / 12);
    const pAng = pointerAngle(t);

    // Thick sculpted golden-bronze bezel casing + recessed 4-season face!
    cyl(0, 0, -4.8, 1.4, R + 0.8, R, GOLD, (x, y, z, i, nz, sx, sy) => {
      if (nz < 0.5) return GOLD;
      const d = Math.hypot(x, y);
      if (d >= IR) return d > IR + 1.2 && d < R - 1.1 ? GOLD_B : GOLD;
      // Crisp bronze cross divider bars separating 4 seasons
      if (Math.abs(x) < 1.2 || Math.abs(y) < 1.2) return GOLD_B;
      const q = x < 0 ? (y < 0 ? 0 : 3) : (y < 0 ? 1 : 2);
      const pal = SEAS[q];
      const lit = q === activeQ;
      if (lit && d > IR - 1.5) return flat("#ffffff");
      const cc = lit ? ((d < IR * 0.72 || bayer(sx, sy) > 0.35) ? pal[3] : pal[2]) : ((d < IR * 0.78 && bayer(sx, sy) > 0.25) ? pal[1] : pal[0]);
      return [cc, cc, cc, cc, cc];
    });

    // 4 cardinal jewel rivet studs around bezel
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      ell(Math.cos(a) * 19.2, Math.sin(a) * 19.2, 1.6, 1.2, 1.2, 1.0, GOLD_B);
    }

    // Crisp seasonal miniature emblems stamped cleanly in each quadrant (TL=Spring, TR=Summer, BR=Autumn, BL=Winter)
    const emPos = [[-8.6, -8.6, 2.2], [8.6, -8.6, 2.2], [8.6, 8.6, 2.2], [-8.6, 8.6, 2.2]];
    stamp(emPos[0], [
      "..PP..",
      "PP.PP.",
      ".PYP..",
      "PP.PP.",
      "..PP.."
    ], { P: activeQ === 0 ? WHITE : SEAS[0][3], Y: GOLD[4] }, 9);
    stamp(emPos[1], [
      "..S.S..",
      ".SSS...",
      "SSSSS..",
      ".SSS...",
      "..S.S.."
    ], { S: activeQ === 1 ? WHITE : SEAS[1][3] }, 9);
    stamp(emPos[2], [
      "..L...",
      ".LLL..",
      "LLLLL.",
      ".LLL..",
      "..B..."
    ], { L: activeQ === 2 ? WHITE : SEAS[2][3], B: GOLD[1] }, 9);
    stamp(emPos[3], [
      "I.I.I",
      ".III.",
      "IIIII",
      ".III.",
      "I.I.I"
    ], { I: activeQ === 3 ? WHITE : SEAS[3][3] }, 9);

    // Raised 3D golden tapered pointer needle rotating cleanly between seasons (crisp dark rim!)
    grp(() => {
      const ca = Math.cos(pAng), sa = Math.sin(pAng);
      const px0 = -sa * 2.8, py0 = ca * 2.8;
      vpr(1.6, 3.6, [
        [px0, py0],
        [-ca * 4.2, -sa * 4.2],
        [-px0, -py0],
        [ca * 15.8, sa * 15.8]
      ], GOLD);
    }, true);

    // Ornate raised central golden hub boss dome
    grp(() => {
      ell(0, 0, 3.6, 4.2, 4.2, 2.5, GOLD_B);
    }, true);

    // Active-sector crisp sparkle pop
    const spP = [[-10.5, -10.5, 2.8], [10.5, -10.5, 2.8], [10.5, 10.5, 2.8], [-10.5, 10.5, 2.8]][activeQ];
    const localT = (t + 2) % 12;
    if (localT < 7) star(spP, localT < 3 ? 2 : 1, hx("#ffe275"));
  }

  const LX = -0.32, LY = 0.44, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz, x, y); if (!r) continue; }
          const nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return weather_season_wheel_ui_iso;
}
]);
