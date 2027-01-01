window.pixelBatch("9291-iso",[
function(){
const daily_umbrella_fold_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [30, 22, 58], L = [235, 248, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1d1629"), WHITE = hx("#fffefd");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], drops = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    dome(cx, cy, cz, rx, ry, rz, zcut, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], zcut, r: Math.max(rx, ry, rz), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], zcut: -1e9, r: Math.max(rx, ry, rz), mat, pat });
    },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    drop(p, c) { const s = scr(p[0], p[1], p[2]); drops.push([s[0], s[1], c]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const lz = oz + hs * dz;
      if (lz < p.zcut) return false;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const BL = ramp("#3a7ee0", 0.52), BL_D = ramp("#2352a6", 0.55), BL_H = flat("#a8dcff");
  const SLV = ramp("#a5b2cc", 0.48), DK = ramp("#362e47", 0.55), STR = ramp("#4288e6", 0.48);
  const DRP = hx("#70d6ff"), DRP_L = hx("#dff6ff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    const M = mul(Ry(0.22 + sway), Rx(-0.24));

    S.rot(M, [0, 0, 26]);
    S.grp(() => {
      S.cyl(0, 0, 2.5, 26.5, 1.3, 1.3, SLV);
      S.cyl(0, 0, 11.5, 13.1, 1.8, 1.8, SLV);
      S.cyl(0, 0, -5.5, 3.0, 2.8, 2.6, DK);
      S.ell(0, 0, -5.8, 2.7, 2.7, 1.1, SLV);
      const swS = Math.sin(ph - 0.6) * 2.0;
      const pts = [[-2.0, 0, -4.5], [-4.8 + swS * 0.5, 1.8, -8.0], [-2.5 + swS, 3.0, -11.2], [1.4 + swS * 0.4, 1.5, -8.4], [0.8, 0, -5.0]];
      for (let i = 0; i < pts.length - 1; i++) S.seg(pts[i], pts[i + 1], 0.95, 0.95, STR);
    }, true);

    S.grp(() => {
      S.dome(0, 0, 25.0, 23.0, 23.0, 18.0, 25.0, BL, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const panel = ((Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8)) & 1);
        const rib = Math.abs(Math.sin(ang * 4.0));
        const sc = 25.0 + (1.0 - rib) * 3.0;
        if (z < sc) return null;
        if (z < sc + 1.4) return SLV;
        if (rib < 0.08) return BL_D;
        if (z > 37 && ang > 0.6 && ang < 2.2) return BL_H;
        return panel ? BL : BL_D;
      });
      S.cyl(0, 0, 42.2, 46.8, 1.6, 0.9, SLV);
    }, true);
    S.end();

    const dropSpecs = [[-18, 12, 23, 0], [16, 14, 21, 12], [-4, 21, 20, 24]];
    for (const d of dropSpecs) {
      const u = ((t + d[3]) % N) / N;
      if (u < 0.68) {
        const dt = u / 0.68;
        S.drop([d[0], d[1], d[2] - dt * dt * 16.0], u < 0.3 ? DRP_L : DRP);
      }
    }
    S.tw(t, 4, [-8, 12, 39], hx("#dff6ff"));
    S.tw(t, 20, [9, 9, 36], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; drops = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const d of drops) {
      put(d[0], d[1], d[2]);
      put(d[0], d[1] + 1, DRP);
      put(d[0], d[1] - 1, WHITE);
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_umbrella_fold_iso;
},
function(){
const daily_bath_towel_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.99;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [40, 28, 64], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#262238"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rbox(cx, cy, cz, a, b, c, cr, mat, pat) {
      const pts = [];
      const cs = [[cx + a - cr, cy + b - cr, 0], [cx - a + cr, cy + b - cr, Math.PI / 2], [cx - a + cr, cy - b + cr, Math.PI], [cx + a - cr, cy - b + cr, Math.PI * 1.5]];
      for (const q of cs) for (let i = 0; i <= 2; i++) {
        const ang = q[2] + (i / 2) * (Math.PI / 2);
        pts.push([q[0] + Math.cos(ang) * cr, q[1] + Math.sin(ang) * cr]);
      }
      const pl = polyPlanes(pts).concat([[0, 0, 1, cz + c], [0, 0, -1, -(cz - c)]]).flat();
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const BL = ramp("#7eb8ea", 0.45), BL_B = flat("#3b73ad"), BL_W = flat("#f0f8ff");
  const WH = ramp("#e8eef8", 0.40), WH_B = flat("#70b5eb"), TAG = ramp("#8cc4f0", 0.45);

  function drawFoldedTowel(cz, a, b, h, rot, mat, band, stripe) {
    S.grp(() => {
      S.rot(Rz(rot), [0, 0, cz]);
      const pat = (x, y, z) => {
        if (Math.abs(x + a * 0.45) < 1.5) return stripe;
        if (Math.abs(z - cz) < 0.72) return band;
        return mat;
      };
      S.rbox(0, 0, cz - h * 0.5, a, b, h * 0.52, 3.2, mat, pat);
      S.rbox(0, 0, cz + h * 0.5, a * 0.99, b * 0.99, h * 0.52, 3.2, mat, pat);
      S.end();
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const b1 = Math.sin(ph) * 0.45;
    const b2 = Math.sin(ph - 0.9) * 0.8;

    drawFoldedTowel(5.5 + b1, 18.8, 13.6, 5.2, -0.06, BL, BL_B, BL_W);
    drawFoldedTowel(16.2 + b2, 16.4, 11.8, 4.9, 0.14, WH, WH_B, BL);
    S.rot(Rz(0.14), [0, 0, 16.2 + b2]);
    S.box(17.2, 4.0, 17.5 + b2, 1.4, 2.2, 0.5, TAG);
    S.end();

    S.tw(t, 4, [15, -10, 26 + b2], hx("#fff6b0"));
    S.tw(t, 22, [-14, 10, 24 + b2], hx("#d6f2ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          const pile = (((x * 3 + y * 5) & 7) === 0 ? -0.09 : (((x + y) & 3) === 0 ? 0.04 : 0));
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL + pile)];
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_bath_towel_iso;
},
function(){
const daily_soap_bar_pink_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [64, 22, 52], L = [255, 245, 250];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#3b152a"), WHITE = hx("#fffefd");
  const BBL_C = hx("#5cb8f2"), BBL_P = hx("#ffb8df");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], bubbles = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rbox(cx, cy, cz, a, b, c, cr, mat, pat) {
      const pts = [];
      const cs = [[cx + a - cr, cy + b - cr, 0], [cx - a + cr, cy + b - cr, Math.PI / 2], [cx - a + cr, cy - b + cr, Math.PI], [cx + a - cr, cy - b + cr, Math.PI * 1.5]];
      for (const q of cs) for (let i = 0; i <= 2; i++) {
        const ang = q[2] + (i / 2) * (Math.PI / 2);
        pts.push([q[0] + Math.cos(ang) * cr, q[1] + Math.sin(ang) * cr]);
      }
      const pl = polyPlanes(pts).concat([[0, 0, 1, cz + c], [0, 0, -1, -(cz - c)]]).flat();
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    bubble(p, r) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r]); },
    burst(p, r) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r]); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const PK = ramp("#f078a2", 0.50), PK_D = flat("#bf3f6b"), PK_W = flat("#fff0f5"), FM = ramp("#e8f4ff", 0.32);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const wob = Math.sin(ph) * 0.45;
    const shine = Math.sin(ph) * 1.4;

    S.grp(() => {
      S.rot(Rz(-0.18), [0, 0, 6]);
      S.rbox(0, 0, 5.2, 16.2, 10.6, 5.2, 4.4, PK, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const d = Math.hypot(x / 10.8, y / 6.2);
          if (d > 0.72 && d < 0.84) return x + y < 0 ? PK_D : PK_W;
          if (Math.abs(x - (-4.5 + shine)) < 1.8 && y > 1.8 && y < 4.5) return PK_W;
        }
        return PK;
      });
      S.ell(0, 0, 8.8, 14.5, 9.2, 3.0, PK, (x, y) => {
        const d = Math.hypot(x / 9.8, y / 5.6);
        if (d > 0.72 && d < 0.84) return x + y < 0 ? PK_D : PK_W;
        if (Math.abs(x - (-3.5 + shine)) < 1.8 && y > 1.2 && y < 3.6) return PK_W;
        return PK;
      });
      S.end();
    }, true);

    S.grp(() => {
      const fms = [
        [-14, 9, 2.2 + wob, 5.2], [-8, 13, 2.0 - wob, 4.8], [10, 11, 2.0 + wob, 4.6],
        [16, 4, 2.2 - wob, 5.0], [-15, -2, 2.4 + wob, 5.0], [-9, -9, 2.6 - wob, 4.8],
        [13, -8, 2.4 + wob, 4.8], [-11, 6, 9.8, 2.6], [-8, 8, 10.4, 2.1]
      ];
      for (const f of fms) S.ell(f[0], f[1], f[2], f[3], f[3], f[3] * 0.9, FM);
    }, true);

    const bs = [
      { p: [10, -8, 12], rise: 18, r: 4.5, off: 0 },
      { p: [-10, -6, 14], rise: 16, r: 3.4, off: 12 },
      { p: [0, 4, 15], rise: 17, r: 2.8, off: 24 }
    ];
    for (const b of bs) {
      const u = ((t + b.off) % N) / N;
      const bp = [b.p[0] + Math.sin(u * Math.PI * 2 + b.off) * 2.5, b.p[1], b.p[2] + u * b.rise];
      if (u < 0.78) S.bubble(bp, b.r * (0.8 + u * 0.3));
      else if (u < 0.94) S.burst(bp, b.r + (u - 0.78) * 14);
    }
  }

  function render(t) {
    prims = []; bubbles = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const b of bubbles) {
      const cx = b[0], cy = b[1], r = b[2], rr = Math.ceil(r + 1);
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - r) < 0.72) put(cx + dx, cy + dy, dx < 0 && dy < 0 ? WHITE : dy > r * 0.3 && dx > 0 ? BBL_P : BBL_C);
      }
      put(Math.round(cx - r * 0.4), Math.round(cy - r * 0.4), WHITE);
    }
    for (const q of sparks) {
      const cx = q[0], cy = q[1], r = Math.round(q[2]);
      put(cx - r, cy, WHITE); put(cx + r, cy, BBL_C); put(cx, cy - r, WHITE); put(cx, cy + r, BBL_P);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return daily_soap_bar_pink_iso;
},
function(){
const daily_tooth_cup_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [36, 20, 56], L = [245, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#22172b"), WHITE = hx("#fffefd");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const CP = ramp("#5ab4eb", 0.48), CI = ramp("#245c8a", 0.55), CP_H = flat("#e8f7ff");
  const RD = ramp("#e03c4a", 0.52), WH = ramp("#e8eef8", 0.40), AQ = ramp("#3ca8dc", 0.45);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;

    S.grp(() => {
      S.tube(0, 0, 0, 26.5, 11.2, 14.5, 2.0, 20.0, CP, (x, y, z, i) => {
        if (i) return CI;
        const ang = Math.atan2(y, x);
        if (z > 10 && z < 14 && Math.abs(Math.sin(ang * 8)) > 0.72) return CP_H;
        if (Math.abs(ang - 2.2) < 0.14 && z > 4 && z < 24) return CP_H;
        return CP;
      });
      S.seg([13.2, -3.5, 21.5], [19.8, -5.2, 19.5], 2.1, 1.9, CP);
      S.seg([19.8, -5.2, 19.5], [19.2, -5.0, 8.2], 1.9, 1.9, CP);
      S.seg([19.2, -5.0, 8.2], [11.8, -3.2, 7.0], 1.9, 2.0, CP);
    }, true);

    S.grp(() => {
      S.rot(Ry(-0.28 + sway), [-3.5, 0, 21.0]);
      S.cyl(-3.5, 0, 19.0, 48.0, 2.1, 2.1, RD, (x, y, z) => (z > 28 && z < 36 && y > 0.8) ? WH : RD);
      S.box(-6.8, 0.2, 43.2, 2.4, 2.2, 4.6, WH, (x, y, z) => ((Math.floor(z) & 1) === 0 ? WH : CP_H));
      S.end();
    }, true);

    S.grp(() => {
      S.rot(Ry(0.24 - sway * 0.35), [4.5, -1.5, 21.0]);
      S.cyl(4.5, -1.5, 19.0, 42.0, 5.2, 6.2, WH, (x, y, z) => {
        const wave = Math.sin(x * 0.6) * 1.2;
        if (z > 30 + wave && z < 34.5 + wave) return RD;
        if (z >= 26.5 + wave && z <= 30 + wave) return AQ;
        return WH;
      });
      S.box(4.5, -1.5, 43.5, 6.6, 1.2, 1.8, WH, (x) => ((Math.floor(x + 20) & 1) === 0 ? WH : CP));
      S.end();
    }, true);

    S.tw(t, 4, [-13, 3, 45], hx("#d6f2ff"));
    S.tw(t, 20, [11, 5, 30], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_tooth_cup_iso;
},
function(){
const daily_clothes_hanger_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [48, 22, 46], L = [255, 245, 212];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#261724"), WHITE = hx("#fffefd");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    seg(p0, p1, r0, r1, mat, pat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r * 0.9, r, mat, pat);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WD = ramp("#c27938", 0.52), WD_G = ramp("#944f22", 0.54), SLV = ramp("#b4bed6", 0.48);
  const grain = (x, y, z) => (Math.sin(x * 0.45 + Math.sin(z * 0.7) * 1.4) > 0.72 ? WD_G : WD);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const M = mul(Rz(Math.sin(ph) * 0.24), Ry(Math.sin(ph) * 0.08));

    S.rot(M, [0, 0, 44]);
    S.grp(() => {
      const hpts = [[-4.8, 0, 42.5], [-3.8, 0, 46.8], [0.5, 0, 48.0], [4.5, 0, 45.2], [4.2, 0, 40.5], [0, 0, 36.8], [0, 0, 31.0]];
      for (let i = 0; i < hpts.length - 1; i++) S.seg(hpts[i], hpts[i + 1], 1.25, 1.25, SLV);
      S.ell(-4.8, 0, 42.5, 1.7, 1.7, 1.7, SLV);
      S.ell(0, 0, 31.2, 2.8, 2.8, 1.6, SLV);
    }, true);

    S.grp(() => {
      S.seg([-21.0, 0, 9.0], [21.0, 0, 9.0], 2.0, 2.0, WD, grain);
    }, true);

    S.grp(() => {
      const armL = [[0, 0, 29.0], [-9.0, 0, 24.5], [-18.0, 0, 17.5], [-23.0, 0, 10.5]];
      const armR = [[0, 0, 29.0], [9.0, 0, 24.5], [18.0, 0, 17.5], [23.0, 0, 10.5]];
      for (const arm of [armL, armR]) {
        for (let i = 0; i < arm.length - 1; i++) {
          S.seg(arm[i], arm[i + 1], i === 0 ? 4.2 : 3.2, i === 2 ? 3.8 : 3.0, WD, grain);
        }
      }
      S.ell(0, 0, 28.8, 5.2, 3.6, 3.8, WD, grain);
    }, true);

    S.tw(t, 5, [-10, 2, 27], hx("#fff6c4"));
    S.tw(t, 23, [3, 2, 46], WHITE);
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_clothes_hanger_iso;
},
function(){
const daily_laundry_basket_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 0.97;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.46) {
    const b = rgb(h), D = [40, 26, 58], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251a2e"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    if (p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
          const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
          else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WH = ramp("#e8eef8", 0.44), HOLE = flat("#3d425d");
  const PK = ramp("#e86c92", 0.46), YL = ramp("#f5c23b", 0.45), MT = ramp("#48c796", 0.46), BL = ramp("#58a0eb", 0.48);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const b1 = Math.sin(ph) * 0.7;
    const b2 = Math.sin(ph - 0.8) * 1.1;

    S.grp(() => {
      S.tube(0, 0, b1, 24.5 + b1, 14.5, 19.6, 2.0, 14.0 + b1, WH, (x, y, z, i) => {
        if (i) return HOLE;
        const lz = z - b1;
        if (lz < 3.6 || lz > 21.0) return WH;
        const ang = Math.atan2(y, x);
        const row = Math.floor((lz - 3.6) / 4.4);
        const ry = (lz - 3.6) - row * 4.4;
        const cell = (ang + Math.PI) / (Math.PI * 2) * 16 + (row & 1) * 0.5;
        const cx = cell - Math.floor(cell);
        if (ry > 1.0 && ry < 3.4 && cx > 0.22 && cx < 0.78) {
          if (ry > 2.6) return HOLE;
          if (ang > 1.8) return PK;
          if (ang > 0.8) return YL;
          if (ang > -0.2) return MT;
          return BL;
        }
        return WH;
      });
      S.seg([-17.5, 8.2, 24.5 + b1], [-19.5, 9.2, 28.5 + b1], 1.7, 1.5, WH);
      S.seg([-19.5, 9.2, 28.5 + b1], [-14.0, 6.6, 29.0 + b1], 1.5, 1.6, WH);
      S.seg([17.5, -8.2, 24.5 + b1], [19.5, -9.2, 28.5 + b1], 1.7, 1.5, WH);
      S.seg([19.5, -9.2, 28.5 + b1], [14.0, -6.6, 29.0 + b1], 1.5, 1.6, WH);
    }, true);

    S.grp(() => {
      S.ell(-6.2, 4.2, 25.0 + b2, 9.2, 7.6, 5.4, BL);
      S.ell(7.0, 3.0, 24.6 + b2, 8.8, 7.2, 5.0, MT);
      S.ell(-1.0, -6.8, 25.6 + b2, 9.0, 7.0, 5.2, YL);
      S.ell(-4.5, 1.5, 29.8 + b2, 8.4, 6.6, 4.8, PK);
      S.ell(4.8, -1.8, 30.4 + b2, 7.8, 6.4, 4.5, YL);
      S.ell(0.2, 1.2, 34.4 + b2 * 1.15, 7.6, 6.0, 4.2, PK);
    }, true);

    S.tw(t, 4, [-12, 6, 36 + b2], hx("#c8ebff"));
    S.tw(t, 22, [12, -4, 37 + b2], hx("#fff3a8"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_laundry_basket_iso;
},
function(){
const daily_broom_dustpan_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [38, 22, 54], L = [255, 250, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#241729"), WHITE = hx("#fffefd");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(sa, za);
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const BL = ramp("#3c84db", 0.50), RB = ramp("#38344c", 0.55), WD = ramp("#c77e38", 0.50);
  const RD = ramp("#de3c4b", 0.50), SLV = ramp("#b4bed6", 0.45), BR = ramp("#dfa836", 0.48), BR_D = ramp("#9e631c", 0.52);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = Math.sin(ph) * 0.18 + Math.sin(ph * 2) * 0.05;

    S.grp(() => {
      S.box(8.5, -2.5, 0.9, 9.8, 9.5, 0.9, BL);
      S.box(8.5, 7.6, 0.8, 9.8, 1.3, 0.8, RB);
      S.box(17.5, -2.5, 4.2, 1.1, 9.5, 4.2, BL);
      S.box(-0.5, -2.5, 4.2, 1.1, 9.5, 4.2, BL);
      S.box(8.5, -11.5, 5.2, 9.8, 1.2, 5.2, BL);
      S.seg([8.5, -12.0, 9.5], [14.0, -18.5, 29.0], 1.9, 1.8, BL);
      S.seg([14.0, -18.5, 29.0], [16.0, -20.5, 31.0], 1.6, 1.3, SLV);
    }, true);

    S.grp(() => {
      S.rot(Ry(-0.18 + sweep), [-10.0, 4.0, 38.0]);
      S.cyl(-10.0, 4.0, 17.5, 42.0, 1.7, 1.7, WD);
      S.ell(-10.0, 4.0, 43.2, 1.8, 1.8, 2.0, RD);
      S.box(-10.0, 4.0, 16.5, 4.2, 2.2, 2.0, SLV);
      S.box(-10.0, 4.0, 13.0, 5.2, 2.4, 2.2, BR, (x) => ((Math.floor(x + 30) & 1) === 0 ? BR : BR_D));
      S.box(-10.0, 4.0, 9.2, 6.8, 2.3, 2.2, BR, (x, y, z) => (Math.abs(z - 9.8) < 0.7 ? RD : ((Math.floor(x + 30) & 1) === 0 ? BR : BR_D)));
      S.box(-10.0, 4.0, 4.8, 8.6, 2.2, 2.8, BR, (x, y, z) => {
        if (Math.abs(z - 6.2) < 0.6) return RD;
        if (z < 2.9 && ((Math.floor(x + 30) & 1) === 1)) return null;
        return ((Math.floor(x + 30) & 1) === 0 ? BR : BR_D);
      });
      S.end();
    }, true);

    const p1 = t % 18;
    if (p1 < 12) {
      const u = p1 / 12;
      S.spark([-6 + u * 12, 4 - u * 4, 2.5 + Math.sin(u * Math.PI) * 5.0], p1 % 4 < 2 ? 1 : 0, hx("#c8f4ff"));
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_broom_dustpan_iso;
},
function(){
const daily_sponge_yellow_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [44, 24, 52], L = [255, 252, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261a24"), WHITE = hx("#fffefd"), BBL_C = hx("#5ec4fa");

  let prims = [], bubbles = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      const a = ey / l, b = -ex / l;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rbox(cx, cy, cz, a, b, c, cr, mat, pat) {
      const pts = [];
      const cs = [[cx + a - cr, cy + b - cr, 0], [cx - a + cr, cy + b - cr, Math.PI / 2], [cx - a + cr, cy - b + cr, Math.PI], [cx + a - cr, cy - b + cr, Math.PI * 1.5]];
      for (const q of cs) for (let i = 0; i <= 2; i++) {
        const ang = q[2] + (i / 2) * (Math.PI / 2);
        pts.push([q[0] + Math.cos(ang) * cr, q[1] + Math.sin(ang) * cr]);
      }
      const pl = polyPlanes(pts).concat([[0, 0, 1, cz + c], [0, 0, -1, -(cz - c)]]).flat();
      add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    bubble(p, r) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const YL = ramp("#f2be2e", 0.45), YP = flat("#9e6212");
  const GR = ramp("#3ea859", 0.50), GR_D = flat("#1e5e32");
  const FM = ramp("#e8f4ff", 0.30);

  function pore(x, y, z) {
    const h = Math.sin(Math.round(x * 0.7) * 12.9898 + Math.round(y * 0.7) * 78.233 + Math.round(z * 0.7) * 37.719) * 43758.5453;
    return h - Math.floor(h);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sq = Math.sin(ph);
    const sx = 1 + sq * 0.055;
    const sz = 1 - sq * 0.085;
    const hy = 5.4 * sz, hg = 2.6 * sz;

    S.grp(() => {
      S.rbox(0, 0, hy, 17.5 * sx, 13.0 * sx, hy, 2.8, YL, (x, y, z) => {
        if (pore(x, y, z) > 0.84) return YP;
        return YL;
      });
      S.rbox(0, 0, hy * 2 + hg, 17.6 * sx, 13.1 * sx, hg, 2.8, GR, (x, y, z) => {
        if (pore(x * 1.4, y * 1.4, z * 1.4) > 0.76) return GR_D;
        return GR;
      });
    }, true);

    const topZ = hy * 2 + hg * 2;
    S.grp(() => {
      const fms = [
        [-6, 3, topZ + 1.5, 5.2], [2, -2, topZ + 2.2, 5.8], [9, 1, topZ + 1.0, 4.4],
        [-2, 7, topZ + 0.5, 4.2], [-10, -3, topZ + 0.6, 3.8], [4, 6, topZ + 0.4, 3.6],
        [-4, 12.2, topZ - 2.0, 2.5]
      ];
      for (const f of fms) S.ell(f[0] * sx, f[1] * sx, f[2], f[3], f[3], f[3] * 0.85, FM);
    }, true);

    const bs = [{ p: [-10, -2, topZ + 5], off: 0, r: 3.4 }, { p: [8, -4, topZ + 6], off: 18, r: 2.8 }];
    for (const b of bs) {
      const u = ((t + b.off) % N) / N;
      if (u < 0.78) S.bubble([b.p[0] + Math.sin(u * Math.PI * 2) * 2.0, b.p[1], b.p[2] + u * 12], b.r);
    }
    S.tw(t, 4, [2, 2, topZ + 8], WHITE);
    S.tw(t, 22, [-7, 4, topZ + 7], hx("#c8f0ff"));
  }

  function render(t) {
    prims = []; bubbles = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const b of bubbles) {
      const cx = b[0], cy = b[1], r = b[2], rr = Math.ceil(r + 1);
      for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (Math.abs(d - r) < 0.72) put(cx + dx, cy + dy, dx < 0 && dy < 0 ? WHITE : BBL_C);
      }
      put(Math.round(cx - r * 0.4), Math.round(cy - r * 0.4), WHITE);
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_sponge_yellow_iso;
},
function(){
const daily_mug_cup_red_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 58, K = 1.03;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 14, 40], L = [255, 240, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2b1420"), WHITE = hx("#fffefd"), MIST = hx("#f4f7ff"), MISTL = hx("#929fc2");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ k: 1, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add({ k: 3, c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    seg(p0, p1, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) / 1.4));
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        S.ell(p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u, p0[2] + (p1[2] - p0[2]) * u, r, r, r, mat);
      }
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 3) + seed * 5 + N) % 11 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - (f / N) * Math.PI * 2 + seed) * 1.8);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A, lo = Math.max(sa, q[2]), zb = q[3];
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0, Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const RD = ramp("#d92f3b", 0.52), WH = ramp("#e8e2de", 0.36), CF = ramp("#6e3a1f", 0.48), CF_L = flat("#a86a3a"), GLOSS = flat("#fff8f4");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sheen = Math.sin(ph) * 0.08;

    S.grp(() => {
      S.cyl(0, 0, 0, 2.2, 13.0, 13.4, WH);
    }, true);

    S.grp(() => {
      S.tube(0, 0, 2.0, 29.0, 13.6, 16.0, 2.2, 24.5, RD, (x, y, z, i, nz) => {
        if (i) {
          if (nz > 0.5) {
            const d = Math.hypot(x, y);
            const ripple = Math.sin(d * 0.7 - ph * 2.0) > 0.55;
            if (d > 3.5 && d < 6.0 && x < 0 && y > 0) return GLOSS;
            return ripple ? CF_L : CF;
          }
          return WH;
        }
        if (nz > 0.5) return WH;
        const ang = Math.atan2(y, x);
        if (Math.abs(ang - (2.15 + sheen)) < 0.14 && z > 6 && z < 25) return GLOSS;
        return RD;
      });
    }, true);

    S.grp(() => {
      S.seg([14.5, -3.5, 24.5], [22.8, -5.5, 22.8], 2.9, 2.7, RD);
      S.seg([22.8, -5.5, 22.8], [23.8, -5.8, 12.2], 2.7, 2.7, RD);
      S.seg([23.8, -5.8, 12.2], [13.8, -3.4, 8.8], 2.7, 2.8, RD);
    }, true);

    S.steam([-5, 3, 30.5], 16, t, 0);
    S.steam([3, -2, 31.0], 18, t, 2);
    S.steam([-1, 0, 30.0], 14, t, 4);
    S.tw(t, 6, [-10, 10, 22], WHITE);
    S.tw(t, 24, [4, 7, 29], hx("#ffd8cf"));
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_mug_cup_red_iso;
},
function(){
const daily_wall_clock_round_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [40, 18, 38], L = [255, 244, 214];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211420"), WHITE = hx("#fffefd");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ycyl(cx, y0, y1, cz, r, mat, pat) { add({ k: 4, c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 5) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 1, 0][t], c]); } }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const q = p.q, ux = X0 - q[0], uz = -q[3], r = q[4];
    const A = 2, B = ux + uz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
    if (D < 0) return false;
    const sq = Math.sqrt(D), lo = Math.max((-B - sq) / A, q[1] - Y0), sb = (-B + sq) / A, yb = q[2] - Y0;
    if (sb >= yb) { if (yb < lo) return false; hs = yb; hnx = 0; hny = 1; hnz = 0; }
    else { if (sb < lo) return false; hs = sb; const a = ux + hs, b = uz + hs, l = Math.hypot(a, b) || 1; hnx = a / l; hny = 0; hnz = b / l; }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const WD = ramp("#7d4024", 0.54), WD_D = ramp("#542816", 0.56), GD = ramp("#e0ad3e", 0.44);
  const FC = flat("#f8fafe"), FC_S = flat("#cdd6e8"), HD = flat("#1e1726"), SD = flat("#a8b2c7"), RD = flat("#e83842");

  function distSeg(px0, pz0, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz;
    const u = l2 ? Math.max(0, Math.min(1, ((px0 - ax) * vx + (pz0 - az) * vz) / l2)) : 0;
    return Math.hypot(px0 - (ax + vx * u), pz0 - (az + vz * u));
  }

  function build(t) {
    const step = Math.floor(t / 3);
    const sub = t % 3;
    const bounce = sub === 0 ? 0.08 : sub === 1 ? -0.02 : 0;
    const hAng = Math.PI * 0.84;
    const mAng = Math.PI * 0.16;
    const sAng = Math.PI * 0.5 - (step / 12) * Math.PI * 2 - bounce;

    S.grp(() => {
      S.ycyl(0, -6.5, 4.5, 0, 26.5, WD, (x, y, z) => {
        const d = Math.hypot(x, z), ang = Math.atan2(z, x);
        if (y < 4.3) {
          return Math.sin(y * 1.1 + Math.sin(ang * 3) * 1.2) > 0.55 ? WD_D : WD;
        }
        if (d > 21.0) {
          return Math.sin(d * 1.3 + Math.sin(ang * 3) * 1.2) > 0.62 ? WD_D : WD;
        }
        if (d > 19.6) return GD;
        if (distSeg(x, z, 0, 0, 0, 0) < 2.2) return GD;
        if (distSeg(x, z, -Math.cos(sAng) * 4.5, -Math.sin(sAng) * 4.5, Math.cos(sAng) * 16.0, Math.sin(sAng) * 16.0) < 0.72) return RD;
        if (distSeg(x, z, 0, 0, Math.cos(hAng) * 9.8, Math.sin(hAng) * 9.8) < 1.25) return HD;
        if (distSeg(x, z, 0, 0, Math.cos(mAng) * 14.2, Math.sin(mAng) * 14.2) < 1.0) return HD;
        if (distSeg(x, z, 1.0, -1.0, 1.0 + Math.cos(hAng) * 9.8, -1.0 + Math.sin(hAng) * 9.8) < 1.2) return SD;
        if (distSeg(x, z, 1.0, -1.0, 1.0 + Math.cos(mAng) * 14.2, -1.0 + Math.sin(mAng) * 14.2) < 0.95) return SD;
        for (let i = 0; i < 12; i++) {
          const a = Math.PI * 0.5 - (i / 12) * Math.PI * 2;
          const maj = (i % 3 === 0);
          const r0 = maj ? 13.8 : 15.6, r1 = 18.0;
          if (distSeg(x, z, Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1) < (maj ? 1.15 : 0.65)) {
            return maj && i === 0 ? GD : HD;
          }
        }
        if (Math.abs(x + z - 3.0) < 0.9 && d < 17.0 && ((Math.floor(x + t / 6 + 30) % 3) !== 0)) return flat("#ffffff");
        if (z > 10 && d > 14.5) return FC_S;
        return d > 18.0 ? FC_S : FC;
      });
    }, true);

    S.tw(t, 2, [0, 5.2, 20.5], hx("#fff3a8"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.45 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2]; put(q[0], q[1], WHITE);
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
return daily_wall_clock_round_iso;
}
]);
