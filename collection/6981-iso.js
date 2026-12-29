window.pixelBatch("6981-iso",[
function(){
const marbles_shooting_ring_iso = (() => {
  // 地面の円陣ビー玉はじき　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 22, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(cx, cy, cz, r, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [r, r, r], r, mat, pat });
    },
    glint(x, y, z) { const s = scr(x, y, z); sparks.push([s[0], s[1], WHITE]); }
  };

  const LX = -0.30, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const sandTop = ramp("#dfc088", 0.36);
  const sandSpeck = ramp("#bc935a", 0.40);
  const sandShadow = ramp("#a87d48", 0.44);
  const earthSide = ramp("#9a6a3f", 0.52);
  const chalk = flat("#f6f4ec");
  const shooterMat = ramp("#2878eb", 0.48);
  const shooterSwirl = flat("#90dcff");

  // Target marbles resting inside chalk ring: [homeX, homeY, scatterDX, scatterDY, rampMat, swirlHex]
  const targets = [
    [-3.2, -4.6, -6.5, -7.8, ramp("#ec444a", 0.46), "#ffb8b8"],
    [3.8, -4.2, 6.2, -7.2, ramp("#f5cc38", 0.42), "#fff4b0"],
    [-6.0, 1.4, -7.8, 3.2, ramp("#36c46c", 0.46), "#b4ffca"],
    [4.4, 2.2, 7.2, 5.2, ramp("#a25cf0", 0.46), "#e4ccff"],
    [-0.5, 0.2, 1.2, -4.5, ramp("#ff8438", 0.46), "#ffd8b0"]
  ];

  function marblePat(cx, cy, cz, main, swirlHex) {
    const sw = flat(swirlHex);
    return (x, y, z) => {
      const lx = x - cx, ly = y - cy, lz = z - cz;
      // Internal cat's-eye glass swirl ribbon
      if (Math.abs(lx * 0.7 - ly * 0.65 + lz * 0.3) < 0.85) return sw;
      return main;
    };
  }

  function marblePos(t) {
    // 0..14: shooter rolls in from front-left; 14: strike; 14..32: scatter outward & settle; 32..48: reset glide
    const pts = [];
    let sx = 0, sy = 0, sz = 4.6;
    if (t <= 14) {
      const u = t / 14;
      const e = u * u * (3 - 2 * u);
      sx = 4 + (0 - 4) * e;
      sy = 20 + (3.2 - 20) * e;
      sz = 4.6 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.35;
    } else if (t <= 34) {
      const u = (t - 14) / 20;
      const e = 1 - (1 - u) * (1 - u);
      sx = 0 - 1.5 * e;
      sy = 3.2 + 5.8 * e;
      sz = 4.6 + Math.sin(u * Math.PI) * 1.2;
    } else {
      const u = (t - 34) / 14;
      const e = u * u * (3 - 2 * u);
      sx = -1.5 + (4 + 1.5) * e;
      sy = 9.0 + (20 - 9.0) * e;
      sz = 4.6;
    }

    let scatter = 0, hop = 0;
    if (t > 13 && t <= 26) {
      const u = (t - 13) / 13;
      scatter = Math.sin(u * Math.PI * 0.5);
      hop = Math.sin(u * Math.PI);
    } else if (t > 26 && t <= 36) {
      scatter = 1.0;
    } else if (t > 36) {
      const u = (t - 36) / 12;
      scatter = 1 - u * u * (3 - 2 * u);
    }

    for (let i = 0; i < targets.length; i++) {
      const m = targets[i];
      pts.push([
        m[0] + m[2] * scatter,
        m[1] + m[3] * scatter,
        3.1 + hop * (1.2 + (i % 2) * 0.9)
      ]);
    }
    return { sx, sy, sz, pts };
  }

  function build(t, S) {
    const { sx, sy, sz, pts } = marblePos(t);

    // Sculpted sandy circular ground arena plinth with white chalk ring
    const sandPat = (x, y, z, nz) => {
      if (nz < 0.5) return z < 2.2 ? ramp("#72492c", 0.52) : earthSide;
      const d = Math.hypot(x, y);
      // Soft contact shadows under every marble
      if (Math.hypot(x - sx, y - sy) < 4.5) return sandShadow;
      for (const p of pts) {
        if (Math.hypot(x - p[0], y - p[1]) < 3.4) return sandShadow;
      }
      // Crisp drawn white chalk shooting circle
      if (d > 11.4 && d < 13.7) return chalk;
      // Subtle organic sand grain texture
      const n = Math.sin(x * 1.1 + y * 0.7) * Math.cos(y * 1.3 - x * 0.5);
      return n > 0.62 ? sandSpeck : sandTop;
    };
    S.cyl(0, 0, -5.0, 0.0, 22.8, 22.2, earthSide, sandPat);

    // Five glossy colored target glass marbles
    for (let i = 0; i < targets.length; i++) {
      const m = targets[i];
      const [mx, my, mz] = pts[i];
      S.ball(mx, my, mz, 3.1, m[4], marblePat(mx, my, mz, m[4], m[5]));
      S.glint(mx - 1.1, my + 0.9, mz + 1.4);
    }

    // Larger glossy cobalt-blue shooter marble rolling from front edge
    const sPat = (x, y, z) => {
      const lx = x - sx, ly = y - sy, lz = z - sz;
      const spin = (t / N) * Math.PI * 8;
      const u = lx * Math.cos(spin) + lz * Math.sin(spin);
      return Math.abs(u - ly * 0.45) < 1.25 ? shooterSwirl : shooterMat;
    };
    S.ball(sx, sy, sz, 4.6, shooterMat, sPat);
    S.glint(sx - 1.6, sy + 1.3, sz + 2.0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return marbles_shooting_ring_iso;
},
function(){
const raindrop_water_mochi_iso = (() => {
  // 透き通る雫型の水信玄餅　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [26, 22, 46], L = [244, 254, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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

  const leaf = ramp("#206a4c", 0.56);
  const leafVein = ramp("#42986e", 0.45);
  const leafDark = ramp("#154836", 0.60);
  const mochi = ramp("#72d4ee", 0.42);
  const mochiAqua = ramp("#b4f2ff", 0.30);
  const mochiDeep = ramp("#2b88ad", 0.52);
  const glintW = flat("#ffffff");
  const kinako = ramp("#cf9246", 0.46);
  const kinakoLight = ramp("#eab868", 0.38);
  const kuromitsu = ramp("#582410", 0.54);
  const kuromitsuAmber = flat("#be5a1e");
  const ceramic = ramp("#3b262a", 0.50);

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    // Gentle jelly wobble (volume-preserving squash-and-stretch)
    const jiggle = Math.sin(phase * 3) * 0.85 + Math.sin(phase * 6) * 0.25;
    const mRx = 12.2 + jiggle * 0.55;
    const mRy = 12.2 + jiggle * 0.55;
    const mRz = 11.4 - jiggle * 0.7;

    // Sculpted curved dark bamboo leaf tray angled diagonally across iso plane
    const leafM = Rz(-0.72);
    const leafPat = (x, y, z) => {
      if (Math.abs(y) < 0.75) return leafVein;
      if (Math.abs(Math.abs(x) % 4.5 - Math.abs(y) * 0.6) < 0.42) return leafVein;
      return Math.abs(y) > 9.5 ? leafDark : leaf;
    };
    S.grp(() => {
      S.rot(leafM, [0, 0, 0], [0, 0, -2.0]);
      // Curved layered boat-shaped leaf body
      S.ell(0, 0, 0, 26.5, 13.8, 2.2, leaf, leafPat);
      S.ell(-20.5, 0, 1.4, 7.5, 4.8, 1.6, leafDark, leafPat);
      S.ell(20.5, 0, 1.4, 7.5, 4.8, 1.6, leafDark, leafPat);
      S.end();
    });

    // Golden-brown kinako powder mound sitting on left tip of leaf
    const kPat = (x, y, z) => ((Math.floor(x * 1.4 + 20) + Math.floor(y * 1.4 + 20) + Math.floor(z * 1.8)) % 3 === 0) ? kinakoLight : kinako;
    S.grp(() => {
      S.ell(-13.8, 4.0, 2.2, 6.2, 5.2, 4.2, kinako, kPat);
      S.cyl(-13.8, 4.0, 2.2, 7.6, 4.6, 1.1, kinako, kPat);
    }, true);

    // Rich glossy dark kuromitsu syrup puddle/saucer sitting on front-right of leaf
    S.grp(() => {
      S.cyl(12.2, 5.4, 0.2, 2.6, 6.4, 6.8, ceramic);
      S.ell(12.2, 5.4, 2.7, 5.2, 5.2, 1.3, kuromitsu, (x, y, z) => {
        const dx = x - 11.0, dy = y - 4.2;
        if (dx * dx + dy * dy < 1.3) return glintW;
        if (Math.hypot(x - 12.2, y - 5.4) < 3.4 && x < 12.6) return kuromitsuAmber;
        return kuromitsu;
      });
    }, true);

    // Glossy translucent-feeling crystal water mochi dome (wobbling centerpiece!)
    const mochiPat = (x, y, z, nx, ny, nz) => {
      // Crisp bright glossy highlight arcs on upper-left dome
      if (nx < -0.15 && ny > 0.08 && nz > 0.42 && z > 10.5 && z < 16.5) {
        if (Math.abs(nx + 0.42) < 0.22 && z > 11.8) return glintW;
        return mochiAqua;
      }
      // Subtle refracted aqua band glowing near base where bamboo leaf shows beneath
      if (z < 5.2) return mochiDeep;
      if (z < 8.4 && Math.abs(Math.sin(phase * 3 + x * 0.2)) > 0.25) return mochiAqua;
      return mochi;
    };
    S.grp(() => {
      S.ell(0, -1.2, 9.6 - jiggle * 0.35, mRx, mRy, mRz, mochi, mochiPat);
      // Soft flat glassy bottom refraction rim
      S.cyl(0, -1.2, 0.2, 3.4, mRx * 0.85, mRx * 0.96, mochiDeep);
    }, true);

    // Crisp glistening dewdrops & sparkles around the crystal dome
    S.tw(t, 4, [-6, 4, 18], WHITE);
    S.tw(t, 22, [6, -6, 15], hx("#d6faff"));
    S.tw(t, 36, [11, 5, 4], hx("#ffe4b8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raindrop_water_mochi_iso;
},
function(){
const caption_language_bubble_iso = (() => {
  // 多言語切替を示す二重吹き出しUI（文字なし）　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [36, 18, 52], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanesY(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      out.push([ez, 0, -ex, ez * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat) {
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanesY(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c, r, mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || hx("#fff3a0")]); } }
  };

  const LX = -0.30, LY = 0.50, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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

  const blue = ramp("#2e82f4", 0.48);
  const green = ramp("#26b880", 0.48);
  const cream = ramp("#f4f8ff", 0.25);
  const arrowGold = ramp("#ffd448", 0.36);

  function speechBubble(pos, rotM, mat, tailDir, useDots) {
    S.grp(() => {
      S.rot(rotM, [0, 0, 0], pos);
      // Rounded chamfered 3D speech bubble slab (depth along Y, face toward +Y)
      const hw = 10.5, hh = 7.4, hd = 3.2;
      const pts = [
        [-hw + 2.8, -hh], [hw - 2.8, -hh],
        [hw, -hh + 2.8], [hw, hh - 2.8],
        [hw - 2.8, hh], [-hw + 2.8, hh],
        [-hw, hh - 2.8], [-hw, -hh + 2.8]
      ];
      S.ypr(-hd, hd, pts, mat);
      // Rounded speech tail pointing down-left or down-right
      const tx = tailDir * 5.2;
      const tailPts = tailDir < 0
        ? [[tx - 2.6, -hh + 1.4], [tx - 4.2, -hh - 5.4], [tx + 2.4, -hh + 1.4]]
        : [[tx - 2.4, -hh + 1.4], [tx + 4.2, -hh - 5.4], [tx + 2.6, -hh + 1.4]];
      S.ypr(-hd + 0.3, hd - 0.3, tailPts, mat);

      // Minimal geometric non-text symbols on the front face (pure dots or clean pill bars)
      if (useDots) {
        for (const dx of [-5.2, 0, 5.2]) {
          S.ell(dx, hd + 0.6, 0, 1.85, 1.3, 1.85, cream);
        }
      } else {
        S.box(0, hd + 0.6, 2.8, 5.2, 0.9, 1.05, cream);
        S.box(-1.5, hd + 0.6, -2.5, 3.8, 0.9, 1.05, cream);
      }
      S.end();
    }, true);
  }

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // Alternating bouncy pop motion between blue and green bubbles
    const bobBlue = Math.sin(p * 2) * 2.4;
    const bobGreen = Math.sin(p * 2 + Math.PI) * 2.4;

    // Back-right emerald green speech bubble (higher, deeper in 3D space)
    speechBubble([8.2, -9.2, 7.2 + bobGreen], Rz(-0.55), green, 1, false);

    // Front-left cobalt blue speech bubble (lower, closer in 3D space)
    speechBubble([-7.4, 8.2, -4.2 + bobBlue], Rz(-0.55), blue, -1, true);

    // Glowing golden 3D arc arrow flying smoothly from blue (left) to green (right)
    const u = (t % 24) / 24;
    const s = Math.sin(u * Math.PI);
    const ax = -9.5 + u * 19;
    const ay = 8.2 - u * 16.4;
    const az = 10 + s * 8.5;
    const vx = 1, vy = -0.86, vz = Math.cos(u * Math.PI) * 0.65;
    const yaw = Math.atan2(vy, vx);
    const pitch = -Math.atan2(vz, Math.hypot(vx, vy));

    S.grp(() => {
      // Flying trailing arc tail behind arrowhead
      const tailPts = [];
      for (let k = 0; k <= 4; k++) {
        const uk = Math.max(0, u - k * 0.09);
        tailPts.push([
          -9.5 + uk * 19,
          8.2 - uk * 16.4,
          10 + Math.sin(uk * Math.PI) * 8.5
        ]);
      }
      S.chain(tailPts, 2.0, 0.8, arrowGold, 1.35);
      // Chunky 3D golden arrowhead cone pointing along flight tangent
      S.rot(mul(Rz(yaw), Ry(Math.PI / 2 + pitch)), [0, 0, 0], [ax, ay, az]);
      S.cyl(0, 0, -1.6, 4.2, 3.3, 0.25, arrowGold);
      S.end();
    }, true);

    // Sparkles trailing along the golden light arc
    S.tw(t, 6, [-10, 8, 16]);
    S.tw(t, 18, [8, -8, 19]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return caption_language_bubble_iso;
},
function(){
const curved_wooden_screen_iso = (() => {
  // 波打つ木格子の曲面板仕切り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 55, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 22, 34], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    }
  };

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      const M = p.M;
      if (p.e && p.k === 0) {
        const a = p.e[0], b = p.e[1], c = p.e[2];
        const rxW = M ? Math.abs(M[0] - M[3]) * a + Math.abs(M[1] - M[4]) * b + Math.abs(M[2] - M[5]) * c : a + b;
        const ryW = M ? Math.abs((M[0] + M[3]) * 0.5 - M[6]) * a + Math.abs((M[1] + M[4]) * 0.5 - M[7]) * b + Math.abs((M[2] + M[5]) * 0.5 - M[8]) * c : (a + b) * 0.5 + c;
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        xa = Math.max(2, Math.floor(bx - K * rxW - 1)); xb = Math.min(size - 3, Math.ceil(bx + K * rxW + 1));
        ya = Math.max(2, Math.floor(by - K * ryW - 1)); yb = Math.min(size - 3, Math.ceil(by + K * ryW + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 3.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const birch = ramp("#cfa168", 0.46);
  const birchDark = ramp("#9a6a3e", 0.52);
  const birchLit = ramp("#ead09e", 0.34);
  const sheen = flat("#fff4d4");

  function curveXY(u) {
    // Graceful S-wave stretching diagonally across isometric floor plane
    const localX = (u - 0.5) * 44;
    const localY = Math.sin(u * Math.PI * 2) * 8.2;
    const a = -0.68, c = Math.cos(a), s = Math.sin(a);
    return [localX * c - localY * s, localX * s + localY * c];
  }

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // Traveling warm sunlight angle highlight sweeping smoothly left to right
    const lightU = (t / N) * 1.0;
    const H = 36.0;

    // Sample S-curve top and bottom wavy timber rails
    const topPts = [], botPts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const [cx, cy] = curveXY(u);
      topPts.push([cx, cy, H]);
      botPts.push([cx, cy, 3.2]);
    }
    S.chain(topPts, 1.85, 1.85, birchDark, null, 3.2);
    S.chain(botPts, 1.85, 1.85, birchDark, null, 3.2);

    // Three grounded wooden foot blocks supporting the S-curve base
    for (const fu of [0.12, 0.5, 0.88]) {
      const [fx, fy] = curveXY(fu);
      S.box(fx, fy, 1.1, 2.4, 2.4, 1.2, birchDark);
    }

    // 15 slender vertical wooden slats following the dramatic S-curve tangent
    const count = 15;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const [cx, cy] = curveXY(u);
      const [nx, ny] = curveXY(Math.min(1, u + 0.02));
      const yaw = Math.atan2(ny - cy, nx - cx);
      // Warm light band sweeps smoothly across the vertical wood grain
      const dist = Math.abs(((u - lightU + 1.5) % 1) - 0.5);
      const slatMat = dist < 0.08 ? birchLit : (i % 3 === 0 ? birchDark : birch);
      const pat = (x, y, z) => {
        if (dist < 0.05 && Math.sin(z * 0.25 + i) > 0.2) return sheen;
        return ((Math.floor(z * 0.35 + i) % 5 === 0) ? birchDark : slatMat);
      };
      S.grp(() => {
        S.rot(Rz(yaw), [0, 0, 0], [cx, cy, 19.6]);
        S.box(0, 0, 0, 0.95, 1.35, 15.8, slatMat, pat);
        S.end();
      });
    }

    // Subtle gleaming rim pulse on top curved edge
    const gIdx = Math.sin(p) * 0.5 + 0.5;
    const [gx, gy] = curveXY(gIdx);
    S.ell(gx, gy, H + 1.2, 1.6, 1.6, 1.0, birchLit);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return curved_wooden_screen_iso;
},
function(){
const metal_book_daruma_pin_iso = (() => {
  // 厚みのある本を挟む大口クリップ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 59, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 16, 40], L = [255, 246, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanesY(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      out.push([ez, 0, -ex, ez * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      const v3 = pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]]));
      const [c, r] = bounds(v3);
      add(0, { pl: polyPlanesY(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), v3, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ), lxn = LX / LL, lyn = LY / LL, lzn = LZ / LL;
  const invK = 1 / K;
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  let rdx = 1, rdy = 1, rdz = 1, rm0 = 1, rm1 = 0, rm2 = 0, rm3 = 0, rm4 = 1, rm5 = 0, rm6 = 0, rm7 = 0, rm8 = 1, rt0 = 0, rt1 = 0, rt2 = 0, hasM = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = rdx, dy = rdy, dz = rdz;
    if (hasM) {
      const ax = X0 - rt0, ay = Y0 - rt1, az = -rt2;
      ox = rm0 * ax + rm3 * ay + rm6 * az; oy = rm1 * ax + rm4 * ay + rm7 * az; oz = rm2 * ax + rm5 * ay + rm8 * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl, plen = P.length;
      for (let i = 0; i < plen; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), invA = 1 / A, sa = (-B - sq) * invA, sb = (-B + sq) * invA;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const nz0 = -kk * r, il = 1 / (Math.sqrt(x * x + y * y + nz0 * nz0) || 1);
        hnx = x * il; hny = y * il; hnz = nz0 * il;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    let minX = size - 2, maxX = 1, minY = size - 2, maxY = 1;
    for (const p of prims) {
      const M = p.M;
      hasM = Boolean(M);
      if (M) {
        const pt = p.t;
        rm0 = M[0]; rm1 = M[1]; rm2 = M[2]; rm3 = M[3]; rm4 = M[4]; rm5 = M[5]; rm6 = M[6]; rm7 = M[7]; rm8 = M[8];
        rt0 = pt[0]; rt1 = pt[1]; rt2 = pt[2];
        rdx = rm0 + rm3 + rm6; rdy = rm1 + rm4 + rm7; rdz = rm2 + rm5 + rm8;
      } else {
        rdx = 1; rdy = 1; rdz = 1;
      }
      let xa, xb, ya, yb;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      if (p.v3) {
        xa = 1e9; xb = -1e9; ya = 1e9; yb = -1e9;
        for (let vi = 0; vi < p.v3.length; vi++) {
          const v = p.v3[vi];
          const wx = hasM ? rm0 * v[0] + rm1 * v[1] + rm2 * v[2] + rt0 : v[0];
          const wy = hasM ? rm3 * v[0] + rm4 * v[1] + rm5 * v[2] + rt1 : v[1];
          const wz = hasM ? rm6 * v[0] + rm7 * v[1] + rm8 * v[2] + rt2 : v[2];
          const sx = OX + K * (wx - wy), sy = OY + K * ((wx + wy) * 0.5 - wz);
          if (sx < xa) xa = sx; if (sx > xb) xb = sx;
          if (sy < ya) ya = sy; if (sy > yb) yb = sy;
        }
        xa = Math.max(2, Math.floor(xa) - 1); xb = Math.min(size - 3, Math.ceil(xb) + 1);
        ya = Math.max(2, Math.floor(ya) - 1); yb = Math.min(size - 3, Math.ceil(yb) + 1);
      } else if (p.e && p.k === 0) {
        const a = p.e[0], b = p.e[1], c = p.e[2];
        const rxW = hasM ? Math.abs(rm0 - rm3) * a + Math.abs(rm1 - rm4) * b + Math.abs(rm2 - rm5) * c : a + b;
        const ryW = hasM ? Math.abs((rm0 + rm3) * 0.5 - rm6) * a + Math.abs((rm1 + rm4) * 0.5 - rm7) * b + Math.abs((rm2 + rm5) * 0.5 - rm8) * c : (a + b) * 0.5 + c;
        xa = Math.max(2, Math.floor(bx - K * rxW - 1)); xb = Math.min(size - 3, Math.ceil(bx + K * rxW + 1));
        ya = Math.max(2, Math.floor(by - K * ryW - 1)); yb = Math.min(size - 3, Math.ceil(by + K * ryW + 1));
      } else if (p.k === 1 && hasM) {
        const q = p.q, a = q[4], b = q[4], c = (q[3] - q[2]) * 0.5;
        const rxW = Math.abs(rm0 - rm3) * a + Math.abs(rm1 - rm4) * b + Math.abs(rm2 - rm5) * c;
        const ryW = Math.abs((rm0 + rm3) * 0.5 - rm6) * a + Math.abs((rm1 + rm4) * 0.5 - rm7) * b + Math.abs((rm2 + rm5) * 0.5 - rm8) * c;
        xa = Math.max(2, Math.floor(bx - K * rxW - 1)); xb = Math.min(size - 3, Math.ceil(bx + K * rxW + 1));
        ya = Math.max(2, Math.floor(by - K * ryW - 1)); yb = Math.min(size - 3, Math.ceil(by + K * ryW + 1));
      } else {
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      if (xa < minX) minX = xa; if (xb > maxX) maxX = xb;
      if (ya < minY) minY = ya; if (yb > maxY) maxY = yb;
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const pid = p.id, phard = p.s ? 1 : 0, ppat = p.pat, pmat = p.mat;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * invK, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) * invK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = pmat;
          if (ppat) { r = ppat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (hasM) { nx = rm0 * hnx + rm1 * hny + rm2 * hnz; ny = rm3 * hnx + rm4 * hny + rm5 * hnz; nz = rm6 * hnx + rm7 * hny + rm8 * hnz; }
          dep[i] = dv; oid[i] = pid; hard[i] = phard;
          col[i] = r[shade(nx * lxn + ny * lyn + nz * lzn)];
          lin[i] = r[0];
        }
      }
    }
    const y0 = Math.max(1, minY - 1), y1 = Math.min(size - 2, maxY + 1);
    const x0 = Math.max(1, minX - 1), x1 = Math.min(size - 2, maxX + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const ci = col[i];
        if (!ci) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = ci;
        const oi = oid[i], di = dep[i];
        let j = i - 1;
        if (col[j] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 4.0)) c = lin[j];
        else if (col[j = i + 1] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 4.0)) c = lin[j];
        else if (col[j = i - size] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 4.0)) c = lin[j];
        else if (col[j = i + size] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 4.0)) c = lin[j];
        buf[i] = c;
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

  const red = ramp("#dc342c", 0.50);
  const redGloss = flat("#ff8a78");
  const silver = ramp("#bcc8d8", 0.48);
  const silverDark = ramp("#6b7888", 0.52);
  const gleam = flat("#ffffff");

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // Smooth rhythmic jaws pinch open & snap shut twice per loop
    const open = (1 - Math.cos(p * 2)) * 0.5 * 0.24;
    const gleamX = -15 + ((t % 24) / 24) * 30;
    const baseM = Rz(-0.56);

    // Tall rounded fan/daruma back handle tab with open hanging hole punched cleanly through
    const fanPts = [[12.5, 4.0]];
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * Math.PI;
      fanPts.push([Math.cos(a) * 12.2, 16.5 + Math.sin(a) * 12.5]);
    }
    fanPts.push([-12.5, 4.0]);
    const fanPat = (x, y, z) => {
      // Punched circular hanging hole
      const dz = z - 21.5, d2 = x * x + dz * dz;
      if (d2 < 11.56) return null;
      if (d2 < 22.09) return silverDark;
      if (Math.abs(z - 12.0) < 0.7 && Math.abs(x) < 9.5) return redGloss;
      return red;
    };
    // Coiled silver steel spring barrel across the clip hinge spine
    const coilPat = (x, y, z) => {
      if (Math.abs(z - gleamX) < 1.8) return gleam;
      return ((Math.floor((z + 20) * 1.45) & 1) === 0) ? silverDark : silver;
    };
    S.grp(() => {
      S.rot(mul(baseM, Ry(Math.PI / 2)), [0, 0, 0], [0, 1.8, 7.6]);
      S.cyl(0, 0, -14.2, 14.2, 4.6, 4.6, silver, coilPat);
      // Center steel hinge pin protruding slightly at both ends
      S.cyl(0, 0, -15.8, 15.8, 1.9, 1.9, silverDark);
      S.end();
    }, true);

    // Upper wide red metal jaw (hinged forward-upward at spring barrel)
    const jawPat = (x, y, z) => {
      if (Math.abs(x - gleamX) < 1.6 && z > 0.5) return redGloss;
      return red;
    };
    S.grp(() => {
      S.rot(mul(baseM, Rx(open + 0.24)), [0, 0, 0], [0, 0.5, 6.2]);
      S.box(0, 7.8, 2.6, 14.8, 7.6, 1.6, red, jawPat);
      // Rolled white-gleaming front grip lip
      S.box(0, 15.2, 1.8, 14.8, 1.4, 1.2, redGloss);
      S.end();
    }, true);

    // Lower wide red metal jaw (hinged slightly downward)
    S.grp(() => {
      S.rot(mul(baseM, Rx(-open * 0.7 - 0.18)), [0, 0, 0], [0, 0.5, 6.2]);
      S.box(0, 7.8, -2.8, 14.8, 7.6, 1.6, red, jawPat);
      S.box(0, 15.2, -2.0, 14.8, 1.4, 1.2, red);
      S.end();
    }, true);

    // Tall rounded fan/daruma back handle tab with open hanging hole punched cleanly through
    S.grp(() => {
      S.rot(mul(baseM, Rx(-0.18)), [0, 0, 0], [0, -2.5, 4.8]);
      S.ypr(-2.0, 2.0, fanPts, red, fanPat);
      S.end();
    });

    // Crisp silver sparkles glancing along coiled spring barrel
    S.tw(t, 6, [-8, 2, 10], gleam);
    S.tw(t, 28, [7, 2, 10], hx("#d6eeff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return metal_book_daruma_pin_iso;
},
function(){
const cactus_blossom_golem_iso = (() => {
  // 頭の花が咲く丸いサボテン小人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 18, 44], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 5), rows, pal]); },
    glint(p) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], WHITE]); }
  };

  const LX = -0.30, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cactus = ramp("#389c48", 0.50);
  const ribDark = ramp("#206430", 0.54);
  const footGreen = ramp("#226a36", 0.54);
  const spineCol = ramp("#f4f8e8", 0.20);
  const petalRed = ramp("#e8303e", 0.44);
  const petalEdge = ramp("#ff6872", 0.36);
  const stamenGold = ramp("#ffd642", 0.34);
  const facePal = { K: hx("#231524"), w: hx("#5a1f2e"), P: hx("#ff8ca0") };
  const faceRows = [
    ".K...K.",
    ".K...K.",
    "P..w..P"
  ];

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // Playful joyful bouncing hop (2 hops per 48 frames)
    const cycle = Math.sin(p * 2);
    const hop = Math.max(0, cycle) * 6.5;
    const squash = cycle < 0 ? -cycle * 1.4 : -cycle * 0.7;
    const bodyZ = 16.5 + hop - squash * 0.5;
    const bRx = 14.0 + squash * 0.85;
    const bRy = 14.0 + squash * 0.85;
    const bRz = 13.8 - squash * 0.9;
    const armSwing = Math.sin(p * 2) * 0.28;
    const flowerWobble = Math.sin(p * 2 - 0.5) * 0.16;

    // Two stubby rounded dark-green feet kicking playfully during hop
    const fLiftL = hop > 0.5 ? 2.2 : 0;
    const fLiftR = hop > 0.5 ? 0.6 : 0;
    S.grp(() => {
      S.ell(-5.5, 4.8, 3.2 + fLiftL, 4.2, 4.8, 3.2, footGreen);
      S.ell(5.5, -3.2, 3.2 + fLiftR, 4.2, 4.8, 3.2, footGreen);
    }, true);

    // Chubby round vertically-ribbed cactus torso
    const ribPat = (x, y, z) => {
      const a = Math.atan2(y, x);
      const rib = Math.cos(a * 8);
      if (rib < -0.72) return ribDark;
      return cactus;
    };
    S.grp(() => {
      S.ell(0, 0, bodyZ, bRx, bRy, bRz, cactus, ribPat);
      // Tiny white spine nubs dotted along ribs on upper flanks
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.15;
        for (const zOff of [-3.5, 3.5]) {
          const r = (zOff > 0 ? 0.92 : 0.96) * bRx;
          S.glint([Math.cos(a) * r, Math.sin(a) * r, bodyZ + zOff]);
        }
      }
    }, true);

    // Cute raised stubby cactus arms flanking both sides
    S.grp(() => {
      S.rot(mul(Rz(-0.45), Ry(-armSwing)), [-11, 6, bodyZ + 1], [0, 0, 0]);
      S.chain([[-10.5, 5.5, bodyZ], [-16.2, 8.2, bodyZ + 2.5], [-16.5, 8.5, bodyZ + 8.5]], 3.6, 3.1, cactus, 2.2);
      S.glint([-19.2, 9.8, bodyZ + 5.8]);
      S.end();
    }, true);
    S.grp(() => {
      S.rot(mul(Rz(-0.45), Ry(armSwing)), [11, -6, bodyZ + 1], [0, 0, 0]);
      S.chain([[10.5, -5.5, bodyZ], [16.2, -8.2, bodyZ + 2.5], [16.5, -8.5, bodyZ + 8.5]], 3.6, 3.1, cactus, 2.2);
      S.glint([19.2, -9.8, bodyZ + 5.8]);
      S.end();
    }, true);

    // Adorable eyes + pink blush cheeks stamped on front-left facing side
    S.stamp([10.0, 8.8, bodyZ + 1.4], faceRows, facePal, 8);

    // Lush bright crimson-red 3D blossom perched on top of the head!
    S.grp(() => {
      const fBase = [0, 0, bodyZ + bRz - 0.8];
      S.rot(mul(Rz(flowerWobble * 0.4), Rx(flowerWobble)), fBase, [0, 0, 0]);
      for (let k = 0; k < 5; k++) {
        const a = k * (Math.PI * 2 / 5) + 0.25;
        const px = Math.cos(a) * 6.4, py = Math.sin(a) * 6.4;
        S.rot(mul(Rz(a), Ry(0.35)), [px, py, fBase[2] + 3.2], [0, 0, 0]);
        S.ell(px, py, fBase[2] + 3.2, 5.4, 4.1, 2.8, k % 2 === 0 ? petalRed : petalEdge);
      }
      S.end();
      // Sunny golden stamen dome center
      S.ell(0, 0, fBase[2] + 4.8, 4.2, 4.2, 3.2, stamenGold);
      S.ball([-1.2, 1.0, fBase[2] + 7.2], 1.1, spineCol);
    }, true);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cactus_blossom_golem_iso;
},
function(){
const melon_ball_fizz_glass_iso = (() => {
  // 丸メロン球が浮かぶメロンフィズ　12fps・48コマ（アイソメトリック立体・ガラス透過表現）
  const canvas = document.createElement("canvas");
  const size = 80, N = 48;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#251728",
    // Clear icy glass ramp
    G0: "#495674", G1: "#7f96b8", G2: "#b2c9e6", G3: "#dff1ff", W: "#fffef8",
    // Emerald melon soda fizz ramp
    S0: "#105838", S1: "#1c844c", S2: "#2db862", S3: "#60e27c", S4: "#a8f8a8",
    // Floating translucent-feel ice cubes
    I0: "#48b698", I1: "#90e8c8", I2: "#d8fff0",
    // Juicy orange cantaloupe melon spheres
    M0: "#9e3f16", M1: "#d66824", M2: "#f5963e", M3: "#ffc268", M4: "#ffe6ad",
    // Crisp fizz foam highlights
    B0: "#c8ffd0", B1: "#f4fff5"
  };
  const ink = new Array(size * size);

  function hexToABGR(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) pal32[k] = hexToABGR(v);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < size - 2 && yi >= 2 && yi < size - 2) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }

  // Tall graceful isometric glass tumbler proportions
  const cx = 40, topY = 22, botY = 64, topRx = 19.2, botRx = 14.8, aspect = 0.39;
  function cupRxAt(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return topRx + (botRx - topRx) * q;
  }

  // True 3D isometric ice cube rendered inside soda volume (lit top / mid left / shadow right)
  function drawIceCube(ix, iy, hs, dy) {
    const h = hs * 0.5;
    for (let py = Math.floor(iy - hs - h); py <= Math.ceil(iy + hs + h); py++) {
      for (let px = Math.floor(ix - hs); px <= Math.ceil(ix + hs); px++) {
        const u = px - ix, v = py - (iy + dy);
        // Top diamond face
        if (Math.abs(u) / hs + Math.abs(v + h * 0.9) / h <= 1.0) {
          dot(Math.abs(u) + Math.abs(v + h * 0.9) > hs * 0.85 ? "W" : "I2", px, py);
        } else if (v >= -h * 0.9 && v <= h * 1.1) {
          // Left & right isometric vertical cube faces
          const topEdge = -h * 0.9 + Math.abs(u) * 0.5;
          const botEdge = h * 1.1 + Math.abs(u) * 0.5;
          if (Math.abs(u) <= hs && v >= topEdge && v <= botEdge) {
            if (u <= 0) dot(v < topEdge + 1.2 ? "I2" : "I1", px, py);
            else dot(u > hs - 1.2 ? "I0" : "I1", px, py);
          }
        }
      }
    }
  }

  // Sculpted 3D round cantaloupe melon ball with subtle speckled rind/flesh texture & contact rim
  function drawMelonBall(mx, my, r) {
    const rr = r * r;
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > rr + 0.9) continue;
        if (d2 > rr - 1.4) { dot("K", mx + dx, my + dy); continue; }
        const u = dx / r, v = dy / r;
        const lit = -u * 0.55 - v * 0.68 + Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.45;
        let c = lit > 0.72 ? "M4" : lit > 0.40 ? "M3" : lit > 0.02 ? "M2" : lit > -0.35 ? "M1" : "M0";
        // Subtle juicy melon scoop dimple speckling
        if (c === "M2" && (((Math.round(mx + dx) * 3 + Math.round(my + dy) * 7) & 7) === 0)) c = "M1";
        dot(c, mx + dx, my + dy);
      }
    }
    // Crisp juicy specular gleam
    dot("W", Math.round(mx - r * 0.36), Math.round(my - r * 0.38));
    dot("M4", Math.round(mx - r * 0.36) + 1, Math.round(my - r * 0.38));
  }

  // Sparkling rising fizz bubble positions seeded deterministically
  const bubbles = [
    [-9.2, 0.0, 2], [-3.8, 0.22, 1], [2.4, 0.44, 2], [8.6, 0.14, 1],
    [-6.4, 0.62, 1], [5.2, 0.76, 2], [-0.8, 0.88, 1], [10.4, 0.50, 1],
    [-11.0, 0.35, 1], [0.5, 0.10, 2], [6.8, 0.32, 1], [-4.5, 0.82, 2]
  ];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((Math.floor(frame) % N) + N) % N;
    const phase = (t / N) * Math.PI * 2;
    const tilt = 1.45 * Math.sin(phase * 2);
    const surfBaseY = 29.0;

    // 1. Thick icy clear glass foot base
    for (let y = botY + 4; y >= botY - 2; y--) {
      const r = botRx + (y > botY ? 0.4 : 0);
      oval(y >= botY + 2 ? "G0" : y >= botY ? "G1" : "G2", cx, y, r, r * aspect);
    }

    // 2. Back interior clear glass rim wall
    for (let y = topY; y <= surfBaseY + 3; y++) {
      const r = cupRxAt(y);
      oval(y < topY + 3 ? "G3" : "G2", cx, y, r, r * aspect);
    }
    for (let y = topY; y <= surfBaseY + 2; y++) {
      const r = cupRxAt(y) - 1.7;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot("G1", x, y);
        else if (u < -0.2) dot("G3", x, y);
      }
    }

    // 3. Vibrant emerald melon soda liquid volume
    for (let y = surfBaseY - 2; y <= botY + 2; y++) {
      const r = cupRxAt(y);
      const rLiq = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const surfY = surfBaseY + u * tilt;
        const botCurve = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.3;
        if (y < surfY - 0.5 || y > botCurve + 1.5) continue;
        if (Math.abs(u) > rLiq / r) {
          dot(u < -0.84 ? "G3" : u > 0.84 ? "G0" : "G2", x, y);
        } else if (y > botCurve - 1.0) {
          dot(y > botCurve ? "G0" : "G1", x, y);
        } else {
          const depth = (y - surfY) / Math.max(1, botCurve - surfY);
          if (depth > 0.80) dot("S0", x, y);
          else if (u < -0.36) dot(depth < 0.36 ? "S4" : "S3", x, y);
          else if (u < 0.25) dot(depth < 0.52 ? "S3" : "S2", x, y);
          else if (u < 0.68) dot(depth < 0.45 ? "S2" : "S1", x, y);
          else dot("S1", x, y);
        }
      }
    }

    // 4. Floating crisp 3D isometric ice cubes inside emerald fizz
    drawIceCube(cx - 5.2, 42, 5.2, Math.sin(phase * 2 + 0.5) * 1.1);
    drawIceCube(cx + 5.8, 50, 5.0, Math.sin(phase * 2 + 2.2) * 1.2);
    drawIceCube(cx - 2.0, 56, 4.6, Math.sin(phase * 2 + 3.8) * 0.9);

    // 5. Sparkling fizz bubbles rising continuously inside soda
    for (const [bxOff, startU, rad] of bubbles) {
      const u = (startU + t / N) % 1.0;
      const by = (botY - 2) - u * (botY - surfBaseY - 4);
      const scale = cupRxAt(by) / topRx;
      const bx = cx + bxOff * scale + Math.sin(u * Math.PI * 4 + bxOff) * 1.0;
      if (by > surfBaseY + 2) {
        if (rad === 2) {
          oval("B0", bx, by, 1.5, 1.5);
          dot("B1", bx - 1, by - 1);
        } else {
          dot("B1", bx, by);
        }
      }
    }

    // 6. Swaying emerald fizz meniscus surface + foamy fizz collar dots
    const surfR = cupRxAt(surfBaseY) - 1.8;
    const surfRy = surfR * aspect;
    for (let y = Math.floor(surfBaseY - surfRy - 3); y <= Math.ceil(surfBaseY + surfRy + 3); y++) {
      for (let x = Math.ceil(cx - surfR); x <= Math.floor(cx + surfR); x++) {
        const u = (x - cx) / surfR;
        const localY = surfBaseY + u * tilt;
        const v = (y - localY) / surfRy;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.78) dot(v < 0 ? "S4" : "B0", x, y);
        else if (u < -0.18 && v > -0.15) dot("S4", x, y);
        else dot("S3", x, y);
      }
    }

    // 7. Three plump 3D cantaloupe melon balls bobbing gently on top of the fizz!
    const b1 = Math.sin(phase * 2) * 1.3;
    const b2 = Math.sin(phase * 2 + 2.1) * 1.4;
    const b3 = Math.sin(phase * 2 + 4.2) * 1.2;
    // Rear melon ball partially behind front two
    drawMelonBall(cx + 0.2, 18.2 + b1, 7.1);
    drawMelonBall(cx - 7.6, 24.2 + b2, 7.1);
    drawMelonBall(cx + 7.5, 24.6 + b3, 7.0);

    // 8. Clear glass bottom thick highlight curve
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.7;
      dot(u < 0.12 ? "G3" : "G2", x, Math.round(arcY));
      dot(u < -0.05 ? "W" : "G1", x, Math.round(arcY + 1));
    }

    // 9. Upper cup curved front rim highlight arc wrapping across front of melon balls
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0.08; a <= Math.PI - 0.08; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx;
      const y = topY + Math.sin(a) * rimRy;
      dot(Math.cos(a) < 0.1 ? "W" : "G3", x, y);
      dot("G1", x, y + 1);
    }

    // 10. Crisp glass vertical specular streaks down the tall cylinder wall
    for (let y = 31; y <= 62; y++) {
      const r = cupRxAt(y);
      const lx = Math.round(cx - r * 0.68);
      const rx = Math.round(cx + r * 0.74);
      if (y < 54) {
        dot("W", lx, y);
        dot("G3", lx + 1, y);
      } else if (y < 59) {
        dot("G3", lx, y);
      }
      if (y < 52) dot("G3", rx, y);
    }

    // Crisp 1px dark silhouette outline
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const c = ink[i] ||
          ((x > 0 && ink[i - 1]) || (x < size - 1 && ink[i + 1]) ||
           (y > 0 && ink[i - size]) || (y < size - 1 && ink[i + size]) ? "K" : "");
        if (c) data[i] = pal32[c];
      }
    }
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return melon_ball_fizz_glass_iso;
},
function(){
const orrery_gear_planetary_iso = (() => {
  // 歯車で回る真鍮の太陽月地球儀　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 18, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || hx("#fff4a8")]); } }
  };

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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

  const wood = ramp("#583020", 0.56);
  const brass = ramp("#e6b83e", 0.48);
  const brassDark = ramp("#8a5d1c", 0.54);
  const sunGold = ramp("#ffb826", 0.34);
  const sunFlare = flat("#fff2a8");
  const earthSea = ramp("#2474de", 0.48);
  const earthLand = ramp("#3eb85a", 0.44);
  const earthIce = flat("#f2f8ff");
  const moonMat = ramp("#d8e0ec", 0.46);
  const moonCrater = ramp("#9aa6b8", 0.50);

  // Draw a toothed rotating brass gear in true 3D via radial-scalloped cut-out pattern
  function gear(cx, cy, z0, z1, rOut, rIn, teeth, angle) {
    const gPat = (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + angle;
      // Scalloped gear tooth rim
      if (d > rIn) {
        const tooth = Math.sin(a * teeth);
        if (tooth < -0.15) return null;
      }
      // Decorative spoked cutouts inside gear body
      if (d > 2.4 && d < rIn - 1.9) {
        if (Math.cos(a * 4) < -0.35) return null;
      }
      return d < 2.3 ? brassDark : brass;
    };
    S.grp(() => {
      S.cyl(cx, cy, z0, z1, rOut, rOut, brass, gPat);
    }, true);
  }

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const earthA = p + 0.35;
    const moonA = p * 3 + 0.8;

    // Grounded stepped mahogany plinth base with polished brass trim ring
    S.grp(() => {
      S.cyl(0, 0, -2.5, 2.2, 19.2, 18.6, wood);
      S.cyl(0, 0, 2.2, 4.0, 17.4, 16.4, brassDark);
    });

    // Three interlocking rotating toothed brass gears sitting on the base!
    gear(0, 0, 4.0, 7.0, 9.2, 7.1, 10, p);
    gear(-10.2, 4.2, 4.0, 6.8, 6.6, 5.0, 8, -p * 1.25 + 0.4);
    gear(9.8, -4.6, 4.0, 6.8, 6.4, 4.8, 8, -p * 1.25 + 0.1);

    // Central brass vertical column pedestal supporting the radiant golden Sun
    S.cyl(0, 0, 6.8, 25.5, 2.3, 1.85, brass);
    S.cyl(0, 0, 12.2, 15.0, 4.1, 4.1, brassDark);

    // Radiant golden Sun sphere
    const sunPat = (x, y, z) => (z > 29.8 || (Math.sin(x * 0.7 + p * 2) * Math.cos(y * 0.7) > 0.72)) ? sunFlare : sunGold;
    S.ball([0, 0, 28.0], 7.4, sunGold, sunPat);

    // Revolving primary brass orbital arm carrying Earth
    const eDist = 14.5;
    const ex = Math.cos(earthA) * eDist;
    const ey = Math.sin(earthA) * eDist;
    const ez = 24.0;
    S.grp(() => {
      S.chain([[0, 0, 13.6], [ex * 0.92, ey * 0.92, 13.6], [ex, ey, ez - 3.8]], 1.4, 1.1, brass, 2.0);
    }, true);

    // Spinning miniature 3D Earth sphere (blue oceans, green continents, white ice cap)
    const eSpin = p * 2;
    const ePat = (x, y, z) => {
      const lx = x - ex, ly = y - ey, lz = z - ez;
      if (Math.abs(lz) > 3.4) return earthIce;
      const lon = Math.atan2(ly, lx) + eSpin;
      const lat = lz / 4.6;
      if (Math.sin(lon * 2.1 + lat * 2.2) * Math.cos(lon * 1.3 - lat) > 0.28) return earthLand;
      return earthSea;
    };
    S.ball([ex, ey, ez], 4.6, earthSea, ePat);

    // Secondary slender curved brass wire arm extending from Earth holding Moon
    const mDist = 6.8;
    const mx = ex + Math.cos(moonA) * mDist;
    const my = ey + Math.sin(moonA) * mDist;
    const mz = ez + 2.6 + Math.sin(moonA) * 1.4;
    S.chain([[ex, ey, ez - 3.8], [(ex + mx) * 0.5, (ey + my) * 0.5, ez - 3.6], [mx, my, mz - 1.4]], 0.85, 0.72, brassDark, 1.8);

    // Pale silvery Moon orbiting Earth
    const mPat = (x, y, z) => (Math.sin((x - mx) * 1.7 + (z - mz) * 1.3) > 0.55) ? moonCrater : moonMat;
    S.ball([mx, my, mz], 2.2, moonMat, mPat);

    // Crisp antique brass & solar sparkles
    S.tw(t, 4, [-4, 5, 34], sunFlare);
    S.tw(t, 26, [5, -4, 32], hx("#ffe890"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return orrery_gear_planetary_iso;
},
function(){
const emerald_vine_lash_fx_iso = (() => {
  // 鋭く走る翡翠の蔦ムチ軌跡　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [16, 26, 36], L = [238, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b2622"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#c8ffbc")]); }
  };

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
        if (r >= 5 && k <= 2) {
          put(q[0] - k, q[1] - k, WHITE); put(q[0] + k, q[1] + k, WHITE);
          put(q[0] - k, q[1] + k, WHITE); put(q[0] + k, q[1] - k, WHITE);
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const vineDark = ramp("#186c3a", 0.50);
  const vineBright = ramp("#42d86a", 0.40);
  const energyWhite = flat("#f2ffe8");
  const leafMat = ramp("#2cb452", 0.46);
  const leafLit = ramp("#6ef07c", 0.36);

  function vinePoint(u, wave) {
    // Sweeping 3D S-wave slashing diagonally from lower-left back to upper-right front
    const x = -16.5 + u * 33;
    const y = 9.0 - u * 18 + Math.sin(u * Math.PI * 2 + wave) * 5.2;
    const z = -9.5 + u * 19 + Math.sin(u * Math.PI * 2 - 0.5 + wave) * 8.2;
    return [x, y, z];
  }

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const pulseU = (t % 24) / 24;
    const wave = Math.sin(p * 2) * 0.42;

    // Thick tapering 3D S-curved emerald vine whip arc
    const steps = 32;
    S.grp(() => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const [x, y, z] = vinePoint(u, wave);
        const distPulse = Math.abs(u - pulseU);
        const r = 0.85 + Math.sin(u * Math.PI * 0.92) * 3.25 * (1 - u * 0.36);
        const mat = distPulse < 0.08 ? energyWhite : (distPulse < 0.20 ? vineBright : vineDark);
        S.ell(x, y, z, r, r, r, mat);
      }
    });

    // Sculpted 3D emerald leaves sprouting & fluttering off the whip curve
    const leaves = [
      [0.16, 0.9, 0.5, 4.4, 2.0, 2.4, -2.0],
      [0.34, -1.0, -0.4, 4.6, 2.1, -2.6, 2.4],
      [0.54, 0.8, 0.7, 4.1, 1.9, 2.6, 2.2],
      [0.72, -0.8, 0.3, 3.6, 1.7, -2.4, -2.2],
      [0.86, 0.6, -0.4, 3.0, 1.4, 1.8, 1.6]
    ];
    for (let i = 0; i < leaves.length; i++) {
      const [lu, yawOff, pitchOff, lx, ly, ox, oy] = leaves[i];
      const [vx, vy, vz] = vinePoint(lu, wave);
      const flutter = Math.sin(p * 2 + i * 1.4) * 0.28;
      S.grp(() => {
        S.rot(mul(Rz(yawOff + flutter), Ry(pitchOff)), [0, 0, 0], [vx + ox, vy + oy, vz + (i % 2 ? 2.2 : -2.0)]);
        S.ell(0, 0, 0, lx, ly, 1.1, i % 2 === 0 ? leafLit : leafMat);
        S.end();
      }, true);
    }

    // Detached spinning leaf shards flying off the sharp whip wake
    for (let k = 0; k < 3; k++) {
      const su = (pulseU + k * 0.33) % 1.0;
      const fx = -11 + su * 24;
      const fy = 6 - su * 11 + (k === 1 ? -6 : 6);
      const fz = -5 + k * 6 + Math.sin(su * Math.PI) * 4;
      S.grp(() => {
        S.rot(mul(Rz(su * Math.PI * 2 + k), Ry(0.5)), [0, 0, 0], [fx, fy, fz]);
        S.ell(0, 0, 0, 2.7, 1.3, 0.85, leafLit);
        S.end();
      }, true);
    }

    // Crisp multi-pointed white-mint flash burst erupting at the whip tip!
    const tip = vinePoint(1.0, wave);
    const fT = (t + 4) % 24;
    const burstR = fT < 5 ? 6 : fT < 10 ? 4 : fT < 16 ? 3 : 2;
    S.star(tip, burstR, hx("#b8ffb8"));
    if (pulseU > 0.35 && pulseU < 0.75) {
      S.star(vinePoint(pulseU, wave), 2, hx("#e8ffdf"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return emerald_vine_lash_fx_iso;
},
function(){
const stone_olive_grove_noon_iso = (() => {
  // 地中海のオリーブ畑と白い石塀　12fps・48コマ（アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 48], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || hx("#eef8e8")]); } }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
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

  // Sunlit Mediterranean palette
  const drySoil = ramp("#cfa86e", 0.44);
  const sageTurf = ramp("#7d9862", 0.46);
  const terra = ramp("#b47448", 0.50);
  const bedrock = ramp("#7a726a", 0.54);
  const pebble = ramp("#9a928a", 0.48);

  const limeStone = ramp("#ede5d4", 0.36);
  const limeMortar = ramp("#b4a89a", 0.46);
  const oliveBark = ramp("#694d36", 0.54);
  const leafDark = ramp("#56744e", 0.50);
  const leafMid = ramp("#7b9c6e", 0.42);
  const leafSilver = flat("#dcead8");
  const oliveFruit = ramp("#3a4e32", 0.54);

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // Breeze ripple sliding smoothly across silver-green olive canopies
    const waveX = -22 + ((t % 24) / 24) * 48;
    const sway1 = Math.sin(p * 2) * 1.1;
    const sway2 = Math.sin(p * 2 + 1.8) * 1.0;

    // 1. Cut-out 3D isometric diorama plinth (layered soil, pebbles & bedrock cross-section)
    const H = 17.5;
    const plinthPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // Warm sun-baked dry sandy ground dotted with sage Mediterranean grass patches
        const patch = Math.sin(x * 0.25 + y * 0.3) + Math.cos(y * 0.22 - x * 0.2);
        return patch > 0.42 ? sageTurf : drySoil;
      }
      // Side geological cross-section layers
      if (z > 4.2) return sageTurf;
      if (z > -0.5) return terra;
      if (z > -5.5) {
        const u = x > y ? y : x;
        return ((Math.floor((u + 20) * 0.45) + Math.floor((z + 10) * 0.7)) % 5 === 0) ? pebble : bedrock;
      }
      return ramp("#5a5250", 0.54);
    };
    S.box(0, 0, 0.5, H, H, 6.2, terra, plinthPat);

    // 2. Charming dry-stacked white limestone low wall running across the front-left diorama edge
    const wallPat = (x, y, z, nz) => {
      if (nz > 0.5) return limeStone;
      const row = Math.floor((z - 6.7) / 2.6);
      const off = (row & 1) * 3.0;
      const u = Math.abs(x - y * 0.1 + off);
      if ((z - 6.7) % 2.6 < 0.5 || u % 6.0 < 0.55) return limeMortar;
      return limeStone;
    };
    S.grp(() => {
      S.box(-1.5, 11.8, 10.6, 15.8, 2.2, 4.0, limeStone, wallPat);
      // Warm capstones along top of wall
      S.box(-1.5, 11.8, 14.8, 16.0, 2.5, 0.7, limeStone);
      // Corner dry-stone return wall along right edge
      S.box(12.2, 3.0, 10.0, 2.2, 11.0, 3.4, limeStone, wallPat);
    }, true);

    // 3. Helper to build a gnarled 3D olive tree with swaying silver-green canopy
    function oliveTree(tx, ty, scale, sway, phaseOff) {
      const topZ = 6.5 + 15.5 * scale;
      // Gnarled twisting grey-brown bark trunk & splitting boughs
      S.grp(() => {
        S.chain([
          [tx, ty, 6.5],
          [tx + 1.2 * scale, ty - 0.8 * scale, 11.5 * scale + 2],
          [tx - 0.6 * scale, ty + 0.5 * scale, topZ - 3]
        ], 2.5 * scale, 1.8 * scale, oliveBark, 2.0);
        S.chain([[tx - 0.4, ty + 0.4, topZ - 4], [tx - 5.2 * scale, ty + 3.0 * scale, topZ + 1.5]], 1.4 * scale, 0.9 * scale, oliveBark, 2.2);
        S.chain([[tx + 0.4, ty - 0.2, topZ - 4], [tx + 5.0 * scale, ty - 2.6 * scale, topZ + 2.0]], 1.4 * scale, 0.9 * scale, oliveBark, 2.2);
      });

      // Shimmering silver-green canopy clusters swaying in dry Mediterranean noon wind
      const leafPat = (x, y, z) => {
        const d = (x + y * 0.4) - (waveX + phaseOff);
        if (Math.abs(d) < 2.6 && z > topZ + 1.5) return leafSilver;
        if (((Math.floor(x * 1.1 + 20) + Math.floor(y * 1.3 + 20) + Math.floor(z)) % 11 === 0) && z < topZ + 4) return oliveFruit;
        return ((Math.sin(x * 0.9 + z) > 0.2) ? leafMid : leafDark);
      };
      S.grp(() => {
        S.ell(tx + sway, ty + 0.2, topZ + 3.8 * scale, 9.6 * scale, 8.8 * scale, 5.2 * scale, leafMid, leafPat);
        S.ell(tx - 5.6 * scale + sway * 1.2, ty + 3.2 * scale, topZ + 1.8 * scale, 6.4 * scale, 6.0 * scale, 4.2 * scale, leafDark, leafPat);
        S.ell(tx + 5.4 * scale + sway * 0.9, ty - 2.6 * scale, topZ + 2.4 * scale, 6.0 * scale, 5.8 * scale, 4.0 * scale, leafMid, leafPat);
        S.ell(tx - 0.8 + sway * 1.3, ty - 1.2, topZ + 6.8 * scale, 6.8 * scale, 6.2 * scale, 3.8 * scale, leafMid, leafPat);
      }, true);
    }

    // Two iconic gnarled olive trees framing the sunny grove behind the white stone wall
    oliveTree(-5.2, -3.6, 1.05, sway1, 0);
    oliveTree(6.8, -6.2, 0.84, sway2, 9);

    // Subtle tiny sage shrubs flanking the stone wall corners
    S.ell(-11.2, 6.4, 7.8, 3.2, 3.0, 2.2, leafDark);
    S.ell(9.8, 9.2, 7.4, 2.6, 2.4, 1.8, leafMid);

    // Dry noon sunlight glints dancing across silver olive leaves
    S.tw(t, 6, [-7, -2, 30], leafSilver);
    S.tw(t, 28, [6, -6, 26], leafSilver);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stone_olive_grove_noon_iso;
}
]);
