window.pixelBatch("8871-iso",[
function(){
const equip_leather_armor_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [40, 18, 32], L = [255, 240, 212];
    const t = lt === undefined ? 0.48 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const tan = ramp("#a46032", 0.56, 0.42);
  const darkL = ramp("#61331e", 0.62, 0.22);
  const strap = ramp("#7d4020", 0.58, 0.3);
  const inner = ramp("#2e293d", 0.65, 0.1);
  const brass = ramp("#f0bd4a", 0.48, 0.64);
  const shine = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.9;
    const breathe = 1 + Math.sin(ph) * 0.035;
    const glint = (t % 24) >= 8 && (t % 24) <= 13;

    // Armored torso cuirass with layered leather panels, cross-strap, and brass belt
    S.line_(() => {
      S.cyl(0, 0, -14.5 + bob, -6.5 + bob, 13.8 * breathe, 11.4 * breathe, darkL, (x, y, z) => {
        if (Math.abs(((x - y + 40) % 7.5) - 3.75) < 0.7 && z < -8.5 + bob) return inner;
        return darkL;
      });
      // Main sculpted chestplate (slightly flattened front-back along iso diagonal)
      S.cyl(0, 0, -6.5 + bob, 12.2 + bob, 11.6 * breathe, 13.2 * breathe, tan, (x, y, z) => {
        if (z > 10.6 + bob && Math.hypot(x, y) < 8.4) return inner;
        // Diagonal chest strap
        if (x + y > 6 && Math.abs((x - y) - (z - 2.0 - bob) * 1.15) < 2.2) return strap;
        // Horizontal layered leather seam lines
        if (Math.abs(z - 1.5 - bob) < 0.75 || Math.abs(z + 4.0 - bob) < 0.75) return darkL;
        if (Math.abs(x - y) < 0.7 && x + y > 8) return darkL;
        return tan;
      });
      // Waist belt + gleaming brass buckle right on the front
      S.cyl(0, 0, -8.8 + bob, -4.6 + bob, 12.3 * breathe, 12.0 * breathe, darkL);
      S.ell(8.8, 8.8, -6.6 + bob, 3.2, 3.2, 2.7, glint ? shine : brass);
      S.ell(8.8, 8.8, -6.6 + bob, 1.3, 1.3, 1.2, darkL);
      // Small brass pin on collar strap
      S.ball([3.0, 10.2, 9.2 + bob], 1.8, brass);
      S.ball([10.2, 3.0, 9.2 + bob], 1.8, brass);
      // Dark hollow neck collar
      S.ell(0, 0, 12.6 + bob, 8.2, 8.2, 3.6, inner);
    });

    // Layered rounded leather shoulder pauldrons tucked snugly against chestplate
    S.line_(() => {
      S.grp(() => {
        S.ell(-10.2, 9.2, 9.8 + bob, 8.2, 6.2, 5.4, tan, (x, y, z) => (Math.abs(z - 8.8 - bob) < 0.7 || z < 7.2 + bob ? darkL : tan));
        S.ball([-13.8, 10.6, 9.4 + bob], 1.7, brass);
      });
      S.grp(() => {
        S.ell(9.2, -10.2, 9.8 + bob, 6.2, 8.2, 5.4, tan, (x, y, z) => (Math.abs(z - 8.8 - bob) < 0.7 || z < 7.2 + bob ? darkL : tan));
        S.ball([10.6, -13.8, 9.4 + bob], 1.7, brass);
      });
    });

    // Sparkle gleaming off the brass buckle and shoulder rivet
    const sp = t % 24;
    if (sp >= 7 && sp <= 14) S.star([10.6, 10.6, -5.8 + bob], [1, 2, 3, 3, 2, 1, 1, 0][sp - 7], hx("#fff2a8"));
    const sp2 = (t + 12) % 24;
    if (sp2 < 6) S.star([-15.2, 13.5, 11.2 + bob], [1, 2, 2, 1, 1, 0][sp2], WHITE);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + nyFix(hny) + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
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
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }
  function nyFix(y) { return y * LY; }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return equip_leather_armor_iso;
},
function(){
const equip_steel_helm_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [36, 30, 58], L = [248, 252, 255];
    const t = lt === undefined ? 0.65 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#221b30"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const steel = ramp("#a4b6d0", 0.54, 0.68);
  const trim = ramp("#d8e4f6", 0.4, 0.85);
  const steelDark = ramp("#5b6d8c", 0.62, 0.36);
  const brass = ramp("#f0be4a", 0.46, 0.62);
  const inner = ramp("#282438", 0.68, 0.08);
  const gleam = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    const yaw = Math.sin(ph) * 0.14;
    const sheenX = -16 + ((t % 32) / 32) * 36;

    // Face the helm front gently toward isometric viewer (+X,+Y)
    S.rot(Rz(yaw), [0, 0, 0], [0, 0, bob]);

    // Dark hollow inside core visible under cheek and brow openings
    S.cyl(0, 0, -14.5, 4.0, 14.5, 13.5, inner);

    // Lower helmet skirt & cheek guards wrapped around the front face opening
    S.line_(() => {
      S.cyl(0, 0, -14.0, 2.5, 18.2, 16.5, steel, (x, y, z) => {
        // Cut out open face slit facing (+X, +Y)
        if (x + y > 13.5 && Math.abs(x - y) < 12.5 && z < 0.8) return null;
        if (z < -11.5) return trim;
        if (Math.abs((x - y) - sheenX) < 2.2) return gleam;
        return steel;
      });
    });

    // Rounded steel skull dome with silver brow rim and smooth sweeping highlight
    S.line_(() => {
      S.ell(0, 0, 2.5, 16.8, 16.8, 17.5, steel, (x, y, z) => {
        if (z < 0.5) return null;
        if (Math.abs((x - y) - sheenX) < 2.4 && z > 2.5) return gleam;
        if (z < 3.6) return trim;
        if (Math.abs(x - y) < 2.0) return trim;
        return steel;
      });
    });

    // Raised crest ridge and golden top finial stud
    S.line_(() => {
      S.ell(0, 0, 18.8, 4.2, 4.2, 2.8, brass);
      S.ball([0, 0, 21.6], 2.1, brass);
    });

    // Sturdy vertical steel noseguard protruding downward over the face opening
    S.line_(() => {
      S.rot(Rz(Math.PI * 0.25 + yaw), [0, 0, 0], [0, 0, bob]);
      S.box(16.6, 0, -5.2, 2.2, 2.6, 7.6, trim);
      S.end();
      S.rot(Rz(yaw), [0, 0, 0], [0, 0, bob]);
      // Side cheek rivets along silver brow band
      S.ball([-7.2, 15.6, 2.0], 1.5, trim);
      S.ball([15.6, -7.2, 2.0], 1.5, trim);
      S.ball([12.2, 12.2, 2.0], 1.5, brass);
    });

    // Sharp specular gleam star across the dome
    const sp = t % 32;
    if (sp >= 11 && sp <= 18) S.star([-5, 6, 17.5], [1, 2, 3, 3, 2, 1, 1, 0][sp - 11], WHITE);

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
      if (r <= 0) continue;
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
return equip_steel_helm_iso;
},
function(){
const equip_mage_hat_blue_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [28, 20, 62], L = [208, 224, 255];
    const t = lt === undefined ? 0.52 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#1e1836"), WHITE = hx("#ffffff");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || 2.1, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 10 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe878")]); }
  };

  const LX = -0.32, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const cloth = ramp("#3b5fe2", 0.56, 0.52);
  const clothDark = ramp("#233688", 0.6, 0.25);
  const gold = ramp("#f4c244", 0.45, 0.66);
  const starPal = { K: hx("#6b3c14"), G: hx("#ffce3e"), Y: hx("#fff298"), W: WHITE };
  const starRows = [
    "...G...",
    "..GYG..",
    "GGYWWGG",
    ".GYYYG.",
    ".GGYGG.",
    "G.G.G.G"
  ];

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const tipSway = Math.sin(ph) * 2.6;
    const tipLift = Math.cos(ph * 2) * 1.4;

    // Wide gently curved wizard hat brim
    S.line_(() => {
      S.ell(0, 0, -1.5 + bob, 26.5, 26.5, 3.8, cloth, (x, y, z) => {
        if (Math.hypot(x, y) > 22.8) return clothDark;
        if (z < -2.6 + bob) return clothDark;
        return cloth;
      });
    });

    // Golden ribbon band wrapped snugly around the cone base
    S.line_(() => {
      S.cyl(0, 0, 1.0 + bob, 6.2 + bob, 14.5, 13.0, gold);
    });

    // Sculpted bending pointed cone swaying gently in the air
    S.line_(() => {
      S.cyl(0, 0, 5.2 + bob, 14.8 + bob, 13.0, 9.2, cloth);
      S.chain([
        [0, 0, 12.8 + bob],
        [2.0 + tipSway * 0.2, -2.5, 21.8 + bob],
        [6.5 + tipSway * 0.5, -7.2, 27.6 + bob + tipLift * 0.5],
        [12.0 + tipSway, -11.5, 25.2 + bob + tipLift],
        [15.8 + tipSway * 1.2, -13.2, 21.2 + bob + tipLift]
      ], 8.6, 1.8, cloth, 2.2);
    });

    // Sparkling golden star buckle on the front ribbon band
    S.stamp([10.5, 10.5, 3.8 + bob], starRows, starPal, 14);
    const sp = t % 24;
    if (sp < 8) S.star([12.5, 12.5, 5.8 + bob], [1, 2, 3, 3, 2, 1, 1, 0][sp], WHITE);
    const sp2 = (t + 10) % 24;
    if (sp2 < 7) S.star([16 + tipSway, -14, 24 + bob], [0, 1, 2, 2, 1, 1, 0][sp2], hx("#ffe878"));
    if (sp2 < 6) S.star([-15, 8, 22 + bob], [1, 1, 2, 1, 1, 0][sp2], hx("#9ce8ff"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = lin[j]; break; }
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
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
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
return equip_mage_hat_blue_iso;
},
function(){
const equip_travel_boots_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [38, 18, 30], L = [255, 240, 212];
    const t = lt === undefined ? 0.48 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff0a2")]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const leather = ramp("#9a5a30", 0.56, 0.42);
  const cuff = ramp("#c27e46", 0.46, 0.5);
  const sole = ramp("#4a2d24", 0.65, 0.22);
  const strap = ramp("#66361c", 0.6, 0.26);
  const inner = ramp("#2b1c26", 0.72, 0.06);
  const brass = ramp("#f4c244", 0.46, 0.65);

  function drawBoot(ox, oy, oz) {
    S.grp(() => {
      // Sturdy dark heel + thick toe sole pointing toward +Y (foreground left-down)
      S.ell(ox, oy, oz - 10.2, 6.2, 6.2, 2.2, sole);
      S.ell(ox - 1.5, oy + 7.2, oz - 10.2, 5.8, 7.6, 2.2, sole);
      // Rounded leather vamp and toe box
      S.ell(ox - 1.4, oy + 6.4, oz - 6.6, 5.5, 7.4, 4.4, leather);
      // Boot shaft rising vertically
      S.cyl(ox, oy, oz - 8.2, oz + 9.2, 6.0, 6.2, leather, (x, y, z) => {
        if (z < oz - 3.6 && z > oz - 5.8) return strap;
        return leather;
      });
      // Thick folded lighter-tan cuff rim with dark hollow interior opening
      S.cyl(ox, oy, oz + 8.6, oz + 14.2, 7.2, 7.6, cuff, (x, y, z) => {
        if (z > oz + 13.8 && Math.hypot(x - ox, y - oy) < 4.9) return inner;
        return cuff;
      });
      // Small shining brass ankle buckle
      S.ball([ox + 5.2, oy + 3.2, oz - 4.7], 2.0, brass);
    }, true);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const hopL = Math.max(0, Math.sin(ph * 2)) * 3.8;
    const hopR = Math.max(0, -Math.sin(ph * 2)) * 3.8;

    // Pair of traveler boots staggered cleanly in isometric depth
    drawBoot(-7.5, 6.0, hopL);
    drawBoot(8.8, -6.5, hopR);

    const sp = t % 24;
    if (sp < 7) S.star([-2.5, 9.2, -3.5 + hopL], [1, 2, 3, 2, 1, 1, 0][sp], WHITE);
    const sp2 = (t + 12) % 24;
    if (sp2 < 7) S.star([14.2, -3.2, -3.5 + hopR], [1, 2, 3, 2, 1, 1, 0][sp2], hx("#ffe878"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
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
      if (r <= 0) continue;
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
return equip_travel_boots_iso;
},
function(){
const equip_silver_ring_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [40, 38, 70], L = [250, 253, 255];
    const t = lt === undefined ? 0.72 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.52), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#241e38"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    torus(R, r, mat, pat) {
      add(4, { c: [0, 0, 0], R, tr: r, r: R + r + 1, mat, pat });
    },
    ball(p, r, mat, pat) { add(2, { c: p, e: [r, r, r], r, mat, pat }); },
    gem(cx, cy, cz, r, h, mat, pat) {
      // Faceted hexagonal gemstone atop the ring crown
      const pl = [];
      for (let i = 0; i < 6; i++) {
        const a = (i + 0.5) * Math.PI / 3;
        const nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = r;
        const l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (nx * cx + ny * cy + nz * (cz + h)) / l);
        pl.push(nx / l, ny / l, -nz / l, (nx * cx + ny * cy - nz * (cz - h)) / l);
      }
      pl.push(0, 0, 1, cz + h * 0.72);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(r, h), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 4) {
      // Fast sphere-traced raycast against true 3D torus in local X-Z plane (hole faces Y)
      const dl = Math.hypot(dx, dy, dz);
      const rdx = -dx / dl, rdy = -dy / dl, rdz = -dz / dl;
      let s = 22.0;
      const R = p.R, tr = p.tr;
      for (let k = 0; k < 10; k++) {
        const px = ox - s * rdx, py = oy - s * rdy, pz = oz - s * rdz;
        const q = Math.hypot(px, pz) - R;
        const dist = Math.hypot(q, py) - tr;
        if (dist < 0.24) {
          hs = -s / dl;
          const cr = Math.hypot(px, pz) || 1;
          const nx = (px / cr) * q, ny = py, nz = (pz / cr) * q;
          const nl = Math.hypot(nx, ny, nz) || 1;
          hnx = nx / nl; hny = ny / nl; hnz = nz / nl;
          hlx = px; hly = py; hlz = pz;
          return true;
        }
        s -= dist * 1.05;
        if (s < -22.0) return false;
      }
      return false;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const silver = ramp("#c0cee0", 0.56, 0.72);
  const gemMat = ramp("#48b6ff", 0.44, 0.8);
  const gemHi = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const yaw = Math.sin(ph) * 0.24;
    const gleamA = ph * 2;

    // Upright tilted ring facing isometric viewer cleanly, gemstone perched on top (+Z)
    const M = mul(Rz(-Math.PI * 0.16 + yaw), Rx(0.24));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    const ringPat = (x, y, z) => {
      const a = Math.atan2(z, x);
      const d = Math.abs(Math.sin((a - gleamA) * 0.5));
      if (d < 0.08 && y >= -1.0) return gemHi;
      return silver;
    };

    // Silky-smooth true 3D silver torus band
    S.torus(16.2, 4.4, silver, ringPat);

    // 4-prong silver bezel setting on top (+Z) holding the faceted blue gem
    S.line_(() => {
      S.ball([-4.2, 2.2, 20.4], 1.85, silver);
      S.ball([4.2, 2.2, 20.4], 1.85, silver);
      S.ball([-4.2, -2.2, 20.4], 1.85, silver);
      S.ball([4.2, -2.2, 20.4], 1.85, silver);
      S.gem(0, 0, 23.8, 6.8, 7.6, gemMat, (x, y, z) => {
        if (Math.sin(ph * 2) > 0.4 && z > 25.5) return gemHi;
        return gemMat;
      });
    });

    // Alternating sparkles on gemstone and silver ring
    const s1 = t % 24;
    if (s1 < 7) S.star([-2.8, 2.8, 28.5], [1, 2, 3, 4, 3, 2, 1][s1], hx("#b2eeff"));
    const s2 = (t + 12) % 24;
    if (s2 < 7) S.star([18.2, 2.2, -5.5], [1, 2, 3, 3, 2, 1, 0][s2], WHITE);

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
      if (r <= 0) continue;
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
return equip_silver_ring_iso;
},
function(){
const equip_hero_cape_red_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let OX = 40, OY = 40, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [46, 12, 34], L = [255, 224, 198];
    const t = lt === undefined ? 0.45 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#251524"), WHITE = hx("#ffffff");
  const crimson = ramp("#cf2638", 0.56, 0.44);
  const lining = ramp("#7d1a2c", 0.62, 0.16);
  const gold = ramp("#f4c244", 0.46, 0.64);
  const LX = -0.32, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.12 ? 2 : l > -0.42 ? 1 : 0; }

  function put3(x, y, z, id, mat, nx, ny, nz) {
    const sx = Math.round(OX + K * (x - y));
    const sy = Math.round(OY + K * ((x + y) * 0.5 - z));
    if (sx < 2 || sy < 2 || sx >= size - 2 || sy >= size - 2) return;
    const d = x + y + z;
    const l = (nx * LX + ny * LY + nz * LZ) / LL;
    const c = mat[shade(l)];
    // Fill a 2x2 pixel stamp to guarantee watertight cloth surface in iso projection
    for (let dy = 0; dy <= 1; dy++) for (let dx = 0; dx <= 1; dx++) {
      const ix = sx + dx, iy = sy + dy;
      if (ix >= size - 2 || iy >= size - 2) continue;
      const i = iy * size + ix;
      if (d > dep[i]) {
        dep[i] = d; oid[i] = id; col[i] = c; lin[i] = mat[0];
      }
    }
  }
  function drawBall(cx, cy, cz, r, id, mat) {
    for (let dz = -r; dz <= r; dz += 0.65)
      for (let dy = -r; dy <= r; dy += 0.65)
        for (let dx = -r; dx <= r; dx += 0.65) {
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > r * r) continue;
          const l = Math.sqrt(d2) || 1;
          put3(cx + dx, cy + dy, cz + dz, id, mat, dx / l, dy / l, dz / l);
        }
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;

    // 3D billowing hero cape cloth sheet fanning out diagonally across isometric space
    const nu = 44, nv = 46;
    for (let j = 0; j <= nv; j++) {
      const v = j / nv; // 0 = shoulders, 1 = hem
      const halfW = 10.5 + v * 12.0;
      const baseZ = 21.0 - v * 40.0 + bob;
      const flare = v * v * 9.5;
      for (let i = 0; i <= nu; i++) {
        const u = (i / nu) * 2 - 1; // -1 = left shoulder, +1 = right shoulder
        const wave = Math.sin(v * 5.2 - ph + u * 1.9) * (0.9 + v * 5.2);
        const fold = Math.sin(u * 4.5 + Math.sin(ph) * 0.4) * (0.8 + v * 2.2);
        // Position in iso space: u spreads across left(-x,+y) to right(+x,-y); depth moves toward (+x,+y)
        const s = u * halfW;
        const depth = -flare + wave + fold * 0.55;
        const x = s * 0.72 + depth * 0.69;
        const y = -s * 0.72 + depth * 0.69;
        const z = baseZ + Math.cos(u * 2.8) * (v * 2.0) + Math.sin(v * 3.8 - ph) * (v * 1.4);
        // Approximate surface normal from wave slope
        const dWave = Math.cos(v * 5.2 - ph + u * 1.9) * 0.65 * v;
        const dFold = Math.cos(u * 4.5) * 0.5 * v;
        const nx = 0.65 + dFold * 0.6, ny = 0.65 - dFold * 0.6, nz = 0.35 + dWave * 0.6;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const isTrim = v > 0.90 || Math.abs(u) > 0.88 || v < 0.06;
        const mat = isTrim ? gold : crimson;
        // Front red surface
        put3(x, y, z, 1, mat, nx / nl, ny / nl, nz / nl);
        // Back inner dark lining slightly offset away from viewer
        if (v > 0.78 || Math.abs(u) > 0.76) {
          put3(x - 1.2, y - 1.2, z - 0.5, 2, isTrim ? gold : lining, -nx / nl, -ny / nl, -0.3);
        }
      }
    }

    // Golden hanging shoulder chain draped across the front collar
    const nC = 18;
    for (let i = 0; i <= nC; i++) {
      const u = (i / nC) * 2 - 1;
      const s = u * 9.5;
      const dip = (1 - u * u) * 5.2;
      const d = 1.6 + dip * 0.3;
      const x = s * 0.72 + d * 0.69;
      const y = -s * 0.72 + d * 0.69;
      const z = 19.5 - dip + bob;
      drawBall(x, y, z, 1.35, 3, gold);
    }

    // Twin round golden shoulder clasp brooches
    drawBall(-7.2, 8.2, 20.4 + bob, 3.6, 4, gold);
    drawBall(8.2, -7.2, 20.4 + bob, 3.6, 5, gold);

    // Internal crease lines + outer crisp dark silhouette outline
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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

    // Gleaming star sparkles on golden clasp and hem trim
    const sp = t % 24;
    if (sp < 7) {
      const r = [1, 2, 3, 3, 2, 1, 0][sp];
      const sx = Math.round(OX + K * (-7.2 - 8.2)), sy = Math.round(OY + K * (0.5 - 20.4 - bob));
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? hx("#fff09c") : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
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
return equip_hero_cape_red_iso;
},
function(){
const tool_red_potion_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 18, 48], L = [255, 245, 238];
    const t = lt === undefined ? 0.6 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], bubbles = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    // Lower liquid sphere capped with a crisp sloshing meniscus plane
    liqEll(cx, cy, cz, rx, ry, rz, zSurf, tilt, sideMat, topMat) {
      add(5, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), zSurf, tilt, mat: sideMat, topMat });
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    bub(p, r, c) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r, c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.34, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hTop = false;
  function hit(p, X0, Y0) {
    hTop = false;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 5) {
      // Intersect ray (X0+s, Y0+s, s) with ellipsoid AND half-space z <= zSurf + tilt*(x - y)
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sLo = (-B - sq) / A, sHi = (-B + sq) / A;
      // Note: x - y = X0 - Y0 is constant along ray (1,1,1)!
      const sCap = p.zSurf + p.tilt * (X0 - Y0);
      if (sCap < sLo) return false;
      if (sCap <= sHi) {
        hs = sCap; hnx = -p.tilt; hny = p.tilt; hnz = 1;
        const nl = Math.hypot(hnx, hny, hnz); hnx /= nl; hny /= nl; hnz /= nl;
        hTop = true;
      } else {
        hs = sHi;
        const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glassBack = ramp("#d3e4f6", 0.32, 0.72);
  const glassRim = ramp("#9bb5d4", 0.44, 0.62);
  const glassHi = hx("#ffffff");
  const glassSoft = hx("#dff0ff");
  const liq = ramp("#dc2a42", 0.48, 0.52);
  const liqTop = ramp("#ff6e82", 0.2, 0.72);
  const cork = ramp("#ba7f49", 0.52, 0.44);
  const corkDark = ramp("#8a542c", 0.56, 0.25);
  const twine = ramp("#d9c298", 0.5, 0.35);

  function render(t) {
    prims = []; bubbles = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 0.14;
    const bob = Math.sin(ph) * 1.4;

    // 1. Back translucent glass bulb (pushed behind liquid in depth order so red liquid shines clearly)
    S.ell(0, 0, 0.5 + bob, 19.4, 19.4, 18.2, glassBack);
    prims[prims.length - 1].isBack = true;
    S.cyl(0, 0, -16.8 + bob, -13.6 + bob, 11.4, 13.0, glassRim);
    prims[prims.length - 1].isBack = true;

    // 2. True 3D cut red healing liquid resting inside the glass flask with sloshing meniscus
    S.line_(() => {
      S.liqEll(0, 0, 0.6 + bob, 16.8, 16.8, 15.8, 9.2 + bob, tilt, liq, liqTop);
    });

    // 3. Cylindrical glass neck with thick flared rim lip
    S.line_(() => {
      S.cyl(0, 0, 15.2 + bob, 24.5 + bob, 8.2, 7.6, glassRim);
      S.cyl(0, 0, 23.0 + bob, 26.2 + bob, 9.8, 10.0, glassBack);
    });

    // 4. Hemp twine wrapped around neck with dangling knot
    S.line_(() => {
      S.cyl(0, 0, 17.5 + bob, 20.6 + bob, 8.9, 8.8, twine);
      S.ball([5.5, 7.2, 18.8 + bob], 2.0, twine);
      S.ball([7.6, 8.2, 15.8 + bob], 1.5, twine);
    });

    // 5. Tapered cork stopper nestled tightly in the opening
    S.line_(() => {
      S.cyl(0, 0, 25.2 + bob, 32.2 + bob, 6.8, 7.9, cork, (x, y, z) => {
        if (((Math.round(x * 2 + z * 3)) % 7 === 0)) return corkDark;
        return cork;
      });
    });

    // 6. Rising bubbly highlights and sparkles
    for (let j = 0; j < 3; j++) {
      const u = ((t + j * 16) % N) / N;
      const bx = -6.5 + j * 6.2 + Math.sin(ph + j * 2) * 1.4;
      const by = 8.5 + (j === 1 ? 2.5 : -1.0);
      const bz = -5.5 + bob + u * 13.0;
      S.bub([bx, by, bz], u > 0.72 ? 1 : 2, j === 1 ? WHITE : hx("#ffbec8"));
    }
    const s1 = t % 24;
    if (s1 < 7) S.star([-11.5, 10.5, 12.5 + bob], [1, 2, 3, 2, 1, 1, 0][s1], WHITE);
    const s2 = (t + 12) % 24;
    if (s2 < 7) S.star([14.2, -5.2, 16.5 + bob], [0, 1, 2, 2, 1, 0, 0][s2], hx("#ff9eab"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          // Back glass stays strictly behind the glowing liquid inside the bottle
          const dv = X0 + Y0 + 3 * hs + (p.isBack ? -80 : 0);
          if (dv <= dep[i]) continue;
          const r = hTop ? p.topMat : (p.pat ? p.pat(hlx, hly, hlz) : p.mat);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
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
    // Crisp curved front glass specular reflection arc along upper-left curve
    for (let k = 0; k < 14; k++) {
      const a = 0.65 + k * 0.085;
      const sx = Math.round(OX + K * (-Math.cos(a) * 14.5 - 2));
      const sy = Math.round(OY + K * (Math.sin(a) * 15.0 - 11.5 - bob));
      put(sx, sy, k < 10 ? glassHi : glassSoft);
      if (k > 1 && k < 9) put(sx + 1, sy, glassSoft);
    }
    for (let k = 0; k < 6; k++) {
      const sx = Math.round(OX + K * (-4.5));
      const sy = Math.round(OY + K * (-22.0 + k * 1.1 - bob));
      put(sx, sy, glassHi);
    }
    for (const b of bubbles) {
      put(b[0], b[1], b[3]);
      if (b[2] >= 2) { put(b[0] + 1, b[1], WHITE); put(b[0], b[1] + 1, b[3]); }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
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
return tool_red_potion_iso;
},
function(){
const tool_blue_potion_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 28, 66], L = [235, 248, 255];
    const t = lt === undefined ? 0.65 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#1f1b38"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    diamond(cx, cy, cz, r, h, mat, capZ, tilt, topMat) {
      // Faceted octahedral crystal flask (when capZ is set, clips flat liquid top!)
      const pl = [];
      for (let i = 0; i < 4; i++) {
        const a = (i + 0.5) * Math.PI * 0.5;
        const nx = Math.cos(a) * h, ny = Math.sin(a) * h, nz = r;
        const l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (nx * cx + ny * cy + nz * (cz + h)) / l);
        pl.push(nx / l, ny / l, -nz / l, (nx * cx + ny * cy - nz * (cz - h)) / l);
      }
      pl.push(0, 0, -1, -(cz - h * 0.86));
      if (capZ !== undefined) {
        const nl = Math.hypot(-tilt, tilt, 1);
        pl.push(-tilt / nl, tilt / nl, 1 / nl, capZ / nl);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(r, h), mat, topMat, hasCap: capZ !== undefined });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.34, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.84 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hTop = false;
  function hit(p, X0, Y0) {
    hTop = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
      if (p.hasCap && bi === P.length - 4) hTop = true;
    } else {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glassBack = ramp("#cde2fa", 0.3, 0.78);
  const glassRim = ramp("#9cb8df", 0.42, 0.65);
  const mana = ramp("#2488ee", 0.46, 0.64);
  const manaBright = ramp("#6ce0ff", 0.22, 0.84);
  const manaPulse = ramp("#42b8ff", 0.26, 0.86);
  const cork = ramp("#b48256", 0.5, 0.42);
  const ring = ramp("#95aac8", 0.48, 0.65);

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 0.14;
    const bob = Math.sin(ph) * 1.4;
    const glow = Math.sin(ph * 2) * 0.5 + 0.5;

    // 1. Outer faceted diamond glass bottle (rendered behind internal glowing mana liquid)
    S.diamond(0, 0, 1.5 + bob, 23.0, 22.4, glassBack);
    prims[prims.length - 1].isBack = true;

    // 2. Inner faceted blue mana potion clipped to a sloshing diamond liquid plane
    S.line_(() => {
      S.diamond(0, 0, 1.5 + bob, 19.8, 19.4, glow > 0.55 ? manaPulse : mana, 11.0 + bob, tilt, manaBright);
    });

    // 3. Short crystal neck + silver lip collar + cork stopper
    S.line_(() => {
      S.cyl(0, 0, 16.5 + bob, 24.5 + bob, 7.6, 7.0, glassRim);
      S.cyl(0, 0, 22.8 + bob, 25.8 + bob, 9.2, 9.4, ring);
      S.cyl(0, 0, 25.0 + bob, 31.2 + bob, 6.2, 7.2, cork);
    });

    // 4. Mystical cyan sparkles drifting around the diamond crystal corners
    const s1 = t % 24;
    if (s1 < 8) S.star([-15.5, 6.5, 11.5 + bob], [1, 2, 3, 3, 2, 1, 1, 0][s1], hx("#90eeff"));
    const s2 = (t + 12) % 24;
    if (s2 < 8) S.star([16.5, -5.5, 4.5 + bob], [0, 1, 2, 3, 2, 1, 0, 0][s2], WHITE);
    if (glow > 0.65) S.star([0, 14.5, -2.5 + bob], 2, WHITE);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs + (p.isBack ? -80 : 0);
          if (dv <= dep[i]) continue;
          const r = hTop ? p.topMat : (p.pat ? p.pat(hlx, hly, hlz) : p.mat);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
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
    // Crisp white specular ridge lines running down front glass facet corners
    for (let k = 0; k < 14; k++) {
      put(Math.round(OX - k * 1.15), Math.round(OY - 16 + k * 0.9 - bob), WHITE);
    }
    for (let k = 0; k < 10; k++) {
      put(Math.round(OX - 1), Math.round(OY - 15 + k * 1.8 - bob), k < 7 ? WHITE : hx("#c4eaff"));
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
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
return tool_blue_potion_iso;
},
function(){
const tool_green_potion_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 42, 46], L = [235, 255, 240];
    const t = lt === undefined ? 0.6 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#1c2b28"), WHITE = hx("#ffffff");

  let prims = [], bubbles = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    liqEll(cx, cy, cz, rx, ry, rz, zSurf, tilt, sideMat, topMat) {
      add(5, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), zSurf, tilt, mat: sideMat, topMat });
    },
    bub(p, r, c) { const s = scr(p[0], p[1], p[2]); bubbles.push([s[0], s[1], r, c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.34, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hTop = false;
  function hit(p, X0, Y0) {
    hTop = false;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 5) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sLo = (-B - sq) / A, sHi = (-B + sq) / A;
      const sCap = p.zSurf + p.tilt * (X0 - Y0);
      if (sCap < sLo) return false;
      if (sCap <= sHi) {
        hs = sCap; hnx = -p.tilt; hny = p.tilt; hnz = 1;
        const nl = Math.hypot(hnx, hny, hnz); hnx /= nl; hny /= nl; hnz /= nl;
        hTop = true;
      } else {
        hs = sHi;
        const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glassBack = ramp("#cde6e4", 0.3, 0.78);
  const glassRim = ramp("#95bcb9", 0.42, 0.65);
  const herb = ramp("#2cc464", 0.46, 0.62);
  const herbTop = ramp("#86f29a", 0.22, 0.78);
  const leaf = ramp("#5ab83a", 0.5, 0.48);
  const twine = ramp("#cfb586", 0.5, 0.36);
  const cork = ramp("#b47d48", 0.52, 0.42);

  function render(t) {
    prims = []; bubbles = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph * 2) * 0.12;
    const bob = Math.sin(ph) * 1.4;
    const leafW = Math.sin(ph * 2) * 0.9;

    // 1. Tall slender rounded glass flask back shell (kept behind the emerald antidote)
    S.ell(0, 0, -5.5 + bob, 14.8, 14.8, 12.8, glassBack);
    prims[prims.length - 1].isBack = true;
    S.cyl(0, 0, -16.2 + bob, -13.4 + bob, 9.2, 11.2, glassRim);
    prims[prims.length - 1].isBack = true;
    S.cyl(0, 0, 1.5 + bob, 22.8 + bob, 10.6, 6.2, glassBack);
    prims[prims.length - 1].isBack = true;

    // 2. Emerald green antidote liquid resting inside with sloshing ellipse top
    S.line_(() => {
      S.liqEll(0, 0, -5.2 + bob, 12.8, 12.8, 10.8, 3.8 + bob, tilt, herb, herbTop);
    });

    // 3. Flared lip, twine collar, and cork stopper
    S.line_(() => {
      S.cyl(0, 0, 21.8 + bob, 25.0 + bob, 8.2, 8.6, glassRim);
      S.cyl(0, 0, 14.5 + bob, 17.5 + bob, 8.6, 8.2, twine);
      S.cyl(0, 0, 24.4 + bob, 31.0 + bob, 5.4, 6.4, cork);
    });

    // 4. Twin fresh green herb leaves tied neatly beside the neck
    S.line_(() => {
      S.grp(() => {
        S.ell(8.6, -4.5, 16.5 + bob + leafW * 0.5, 5.4, 2.2, 1.8, leaf);
        S.ell(11.8, -5.8, 18.8 + bob + leafW * 0.8, 3.8, 1.8, 2.2, leaf);
      }, true);
      S.grp(() => {
        S.ell(7.2, -1.8, 12.6 + bob - leafW * 0.3, 4.0, 1.8, 1.6, leaf);
      }, true);
    });

    // 5. Pure rising bubbles inside the emerald green antidote
    for (let j = 0; j < 3; j++) {
      const u = ((t + j * 16) % N) / N;
      const bx = -4.2 + j * 4.5 + Math.sin(ph + j * 2.1) * 1.1;
      const by = 6.2 + (j === 1 ? 1.8 : -0.8);
      const bz = -9.5 + bob + u * 12.0;
      S.bub([bx, by, bz], u > 0.7 ? 1 : 2, j === 1 ? WHITE : hx("#c4ffcb"));
    }
    const s1 = t % 24;
    if (s1 < 7) S.star([-11.2, 6.8, 9.5 + bob], [1, 2, 3, 2, 1, 1, 0][s1], WHITE);
    const s2 = (t + 12) % 24;
    if (s2 < 7) S.star([14.2, -4.2, 22.8 + bob], [0, 1, 2, 2, 1, 0, 0][s2], hx("#b8ffb0"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs + (p.isBack ? -80 : 0);
          if (dv <= dep[i]) continue;
          const r = hTop ? p.topMat : (p.pat ? p.pat(hlx, hly, hlz) : p.mat);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 5.5)) { c = lin[j]; break; }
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
    // Crisp glass specular curve along left neck & bulb
    for (let k = 0; k < 10; k++) {
      put(Math.round(OX - 8 - k * 0.25), Math.round(OY - 6 + k * 1.15 - bob), k < 7 ? WHITE : hx("#dff8f4"));
    }
    for (let k = 0; k < 7; k++) {
      put(Math.round(OX - 4.5), Math.round(OY - 18 + k * 1.4 - bob), WHITE);
    }
    for (const b of bubbles) {
      put(b[0], b[1], b[3]);
      if (b[2] >= 2) { put(b[0] + 1, b[1], WHITE); put(b[0], b[1] + 1, b[3]); }
    }
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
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
return tool_green_potion_iso;
},
function(){
const tool_gold_key_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 40, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [62, 28, 28], L = [255, 252, 212];
    const t = lt === undefined ? 0.68 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#331c20"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    torus(cx, cy, cz, R, r, mat, pat) {
      add(4, { c: [cx, cy, cz], R, tr: r, r: R + r + 1, mat, pat });
    },
    ball(p, r, mat, pat) { add(2, { c: p, e: [r, r, r], r, mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff09a")]); }
  };

  const LX = -0.35, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 4) {
      const dl = Math.hypot(dx, dy, dz);
      const rdx = dx / dl, rdy = dy / dl, rdz = dz / dl;
      const cx = p.c[0], cy = p.c[1], cz = p.c[2], R = p.R, tr = p.tr;
      const tMid = (cx - ox) * rdx + (cy - oy) * rdy + (cz - oz) * rdz;
      const span = R + tr + 2.0;
      let s = tMid + span;
      const sMin = tMid - span;
      for (let k = 0; k < 24; k++) {
        const px = ox + s * rdx - cx, py = oy + s * rdy - cy, pz = oz + s * rdz - cz;
        const q = Math.hypot(px, pz) - R;
        const dist = Math.hypot(q, py) - tr;
        if (dist < 0.1) {
          hs = s / dl;
          const cr = Math.hypot(px, pz) || 1;
          const nx = (px / cr) * q, ny = py, nz = (pz / cr) * q;
          const nl = Math.hypot(nx, ny, nz) || 1;
          hnx = nx / nl; hny = ny / nl; hnz = nz / nl;
          hlx = px + cx; hly = py + cy; hlz = pz + cz;
          return true;
        }
        s -= dist;
        if (s < sMin) return false;
      }
      return false;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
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
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const gold = ramp("#f4bf36", 0.54, 0.68);
  const goldDark = ramp("#c6861e", 0.58, 0.42);
  const shine = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const sway = Math.sin(ph) * 0.08;
    const sweepZ = -24 + ((t % 32) / 32) * 56;

    // Hero diagonal isometric floating key (ornate bow lower-left -> toothed bit top-right)
    const M = mul(Rz(-Math.PI * 0.22 + sway), mul(Ry(0.68), Rx(-0.18)));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    const gPat = (x, y, z) => (Math.abs(z - sweepZ) < 1.8 && Math.abs(x - 1) > 1.2 ? shine : gold);

    // Ornate filigree round golden bow handle with decorative scroll studs firmly attached
    S.line_(() => {
      S.torus(0, 0, -15.5, 9.2, 3.3, gold, gPat);
      S.ball([-12.0, 0, -15.5], 2.5, gold);
      S.ball([12.0, 0, -15.5], 2.5, gold);
      S.ball([0, 0, -27.2], 2.5, gold);
      // Inner clover filigree accents anchored to the torus ring
      S.ball([-6.6, 0, -15.5], 1.8, goldDark);
      S.ball([6.6, 0, -15.5], 1.8, goldDark);
      S.ball([0, 0, -9.2], 1.8, goldDark);
      S.ball([0, 0, -21.8], 1.8, goldDark);
    });

    // Twin raised decorative collar rings
    S.line_(() => {
      S.cyl(0, 0, -4.5, -1.8, 4.8, 4.8, goldDark);
      S.cyl(0, 0, -0.8, 1.4, 4.2, 4.2, gold);
    });

    // Long round golden shaft extending toward upper-right
    S.line_(() => {
      S.cyl(0, 0, 1.0, 29.0, 3.1, 3.1, gold, gPat);
      S.ball([0, 0, 29.2], 3.1, gold);
    });

    // Intricate notched golden key bit (distinct stepped teeth protruding downward-right)
    S.line_(() => {
      S.box(6.4, 0, 26.2, 5.2, 2.0, 2.2, gold, gPat);
      S.box(9.6, 0, 23.6, 2.6, 2.0, 2.2, gold, gPat);
      S.box(5.6, 0, 19.6, 4.4, 2.0, 1.9, goldDark, gPat);
      S.box(8.4, 0, 18.0, 2.2, 2.0, 1.4, gold, gPat);
    });

    // Alternating golden star sparkles around the ornate handle and teeth
    const s1 = t % 24;
    if (s1 < 7) S.star([-11.5, 2.5, -18.5], [1, 2, 3, 4, 3, 2, 1][s1], WHITE);
    const s2 = (t + 12) % 24;
    if (s2 < 7) S.star([10.5, 2.5, 25.5], [1, 2, 3, 3, 2, 1, 0][s2], hx("#fff298"));

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
      if (r <= 0) continue;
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
return tool_gold_key_iso;
}
]);
