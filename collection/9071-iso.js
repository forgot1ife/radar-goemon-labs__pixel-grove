window.pixelBatch("9071-iso",[
function(){
const toy_wooden_train_iso = (() => {
  // 木のおもちゃ汽車　12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 50, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f6f8ff"), MISTL = hx("#9ca3c4");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], puffs = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    puff(x, y, z, r) { const s = scr(x, y, z); puffs.push([s[0], s[1], r]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-7 || Math.abs(dz) < 1e-9) return false;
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const red = ramp("#e04038", 0.52);
  const blue = ramp("#2c6ec8", 0.52);
  const yellow = ramp("#f4c434", 0.44);
  const wood = ramp("#9a5f33", 0.52);
  const dark = ramp("#3b3446", 0.50);
  const winGlass = ramp("#b4ecff", 0.34);
  const silver = ramp("#cbd4e4", 0.44);

  function wheel(cx, cy, cz, spin, rimMat) {
    S.rot(Rx(Math.PI / 2), [cx, cy, cz], [0, 0, 0]);
    const pat = (x, y, z) => {
      const dx = x - cx, dy = y - cy;
      if (Math.hypot(dx, dy) < 1.55) return silver;
      const ang = Math.atan2(dy, dx) + spin;
      return Math.sin(ang * 2) > 0.72 ? dark : rimMat;
    };
    S.cyl(cx, cy, cz - 1.5, cz + 1.5, 4.1, 4.1, rimMat, pat);
    S.end();
  }

  function render(t) {
    prims = []; puffs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const spin = p * Math.PI * 2;
    const chug = Math.abs(Math.sin(p * Math.PI * 4)) * 1.1;

    // Locomotive chassis (front heading toward -X)
    S.box(-10.5, 0, 1.5 + chug, 12.0, 6.2, 1.8, wood);
    // Front red bumper buffer
    S.box(-23.2, 0, 1.4 + chug, 1.2, 5.2, 1.7, red);

    // Blue driver cab at rear of locomotive + yellow roof
    S.line_(() => {
      S.box(-3.5, 0, 10.2 + chug, 5.6, 6.0, 6.9, blue, (x, y, z) => {
        if (Math.abs(y) > 5.4 && Math.abs(x + 3.5) < 3.0 && z > 9.5 + chug && z < 14.5 + chug) return winGlass;
        return blue;
      });
      S.box(-3.5, 0, 18.0 + chug, 6.8, 7.0, 1.2, yellow);
    });

    // Red cylindrical wooden boiler barrel (axis along X)
    S.line_(() => {
      S.rot(Ry(Math.PI / 2), [-14.5, 0, 7.6 + chug], [0, 0, 0]);
      S.cyl(-14.5, 0, 1.8 + chug, 14.0 + chug, 5.2, 5.2, red, (x, y, z) => z < 3.5 + chug ? dark : (z > 12.2 + chug ? yellow : red));
      S.end();
    });

    // Brass chimney stack & small dome on top of boiler
    S.line_(() => {
      S.cyl(-18.0, 0, 12.0 + chug, 19.2 + chug, 2.2, 3.3, yellow, (x, y, z) => z > 17.5 + chug ? red : yellow);
      S.cyl(-12.2, 0, 12.2 + chug, 14.8 + chug, 2.3, 1.8, yellow);
    });

    // Silver magnet coupler connecting locomotive to cargo car
    S.line_(() => {
      S.rot(Ry(Math.PI / 2), [3.8, 0, 1.8 + chug * 0.5], [0, 0, 0]);
      S.cyl(3.8, 0, -0.8 + chug * 0.5, 4.4 + chug * 0.5, 1.6, 1.6, silver);
      S.end();
    });

    // Coupled wooden cargo car (yellow body with blue cargo block)
    const chug2 = Math.abs(Math.sin(p * Math.PI * 4 + 0.8)) * 0.9;
    S.box(15.2, 0, 1.5 + chug2, 9.2, 6.0, 1.8, wood);
    S.line_(() => {
      S.box(15.2, 0, 6.2 + chug2, 8.6, 5.8, 3.1, yellow);
      S.box(15.2, 0, 11.4 + chug2, 5.6, 4.6, 2.5, blue);
    });

    // Rotating wooden wheels (left side visible toward +Y, right side peeking under -Y)
    S.line_(() => {
      for (const wx of [-18.5, -10.5, -2.5]) {
        wheel(wx, 6.6, 0.2 + chug, spin, red);
        wheel(wx, -6.6, 0.2 + chug, spin, red);
      }
      for (const wx of [10.8, 19.6]) {
        wheel(wx, 6.4, 0.2 + chug2, spin, yellow);
        wheel(wx, -6.4, 0.2 + chug2, spin, yellow);
      }
    });

    // Cute billowing round white smoke puffs rising from chimney
    for (let j = 0; j < 3; j++) {
      const u = (p + j / 3) % 1;
      const pz = 21.5 + u * 16.5;
      const px0 = -18.0 + u * 10.5;
      const py0 = Math.sin(u * Math.PI * 2 + j) * 1.6;
      const r = u < 0.25 ? 2 : u < 0.65 ? 4 : 3;
      S.puff(px0, py0, pz, r);
    }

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
    for (const [cx, cy, r] of puffs) {
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d2 = i * i + j * j;
        if (d2 <= (r + 0.5) * (r + 0.5) && d2 > (r - 0.5) * (r - 0.5)) {
          const px0 = cx + i, py0 = cy + j;
          if (px0 >= 1 && py0 >= 1 && px0 < size - 1 && py0 < size - 1 && !buf[py0 * size + px0]) buf[py0 * size + px0] = MISTL;
        }
      }
    }
    for (const [cx, cy, r] of puffs) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.5) put(cx + i, cy + j, MIST);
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
return toy_wooden_train_iso;
},
function(){
const toy_spinning_top_iso = (() => {
  // カラフルコマ　12fps・24コマ
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf2"), GOLD = hx("#ffe875");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
      if (D < 0 || A < 1e-7 || Math.abs(dz) < 1e-9) return false;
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

  const red = ramp("#e23e3c", 0.50);
  const yellow = ramp("#f6cd36", 0.44);
  const blue = ramp("#2e74d6", 0.52);
  const wood = ramp("#e6bf86", 0.44);
  const woodDk = ramp("#b47e4c", 0.48);
  const tipSteel = ramp("#b8c8dc", 0.45);
  const stripes = [red, yellow, blue];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const spin = p * Math.PI * 2;
    const wobX = Math.sin(spin) * 0.14;
    const wobY = Math.cos(spin) * 0.14;

    // Spinning top precessing gently around its steel bottom point [0, 0, 0]
    S.rot(mul(Ry(wobY), Rx(wobX)), [0, 0, 0], [0, 0, 0]);
    const spiralTop = (x, y, z) => {
      const r = Math.hypot(x, y);
      const ang = Math.atan2(y, x) + spin * 2 - r * 0.24;
      const band = Math.floor(((ang / (Math.PI * 2)) % 1 + 1) % 1 * 3);
      if (r > 18.8) return red;
      if (r > 13.0) return stripes[band];
      if (r > 6.5) return stripes[(band + 1) % 3];
      return yellow;
    };
    const sideStripes = (x, y, z) => {
      if (z < 12) return wood;
      if (z < 16) return blue;
      if (z < 20) return yellow;
      return red;
    };
    S.grp(() => {
      // Steel spinning point
      S.cyl(0, 0, 0, 5.2, 1.4, 3.0, tipSteel);
      // Lower tapered wood + colorful stripe cone body
      S.cyl(0, 0, 5.2, 23.0, 3.0, 21.5, wood, sideStripes);
      // Vivid thick top spinning disk with spiraling red/yellow/blue sectors
      S.cyl(0, 0, 23.0, 27.6, 21.5, 20.8, red, (x, y, z) => z > 27.1 ? spiralTop(x, y, z) : (z > 25.2 ? yellow : blue));
      // Turned wooden spindle peg handle on top
      S.cyl(0, 0, 27.6, 46.5, 3.6, 2.7, wood, (x, y, z) => (z > 37.5 && z < 40.5) ? red : (z > 32.0 && z < 34.0 ? woodDk : wood));
      S.ell(0, 0, 46.5, 2.8, 2.8, 3.2, wood);
    }, true);
    S.end();

    // Motion sparkle lines around the spinning rim
    if (t % 12 < 5) S.star([-23, -4, 29], 2, GOLD);
    if ((t + 6) % 12 < 5) S.star([22, 4, 28], 2, WHITE);
    S.glint([-9, 9, 27], WHITE);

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (!r) { put(q[0], q[1], q[3]); continue; }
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
return toy_spinning_top_iso;
},
function(){
const toy_plush_rabbit_iso = (() => {
  // うさぎのぬいぐるみ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.44) {
    const b = rgb(h), D = [110, 68, 108], L = [255, 250, 246];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), EYE = hx("#2a1b2c"), NOSE = hx("#ea7498"), BLUSH = hx("#ffa6bd");
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(2.0, Math.min(r0, r1) * 0.7);
      const n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
          const a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol = 7) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + tol, rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const plush = ramp("#f7f1ee", 0.36);
  const pinkEar = ramp("#f8b0c8", 0.42);
  const pinkIn = ramp("#ffe2ec", 0.32);
  const ribBlue = ramp("#3b9ae8", 0.50);
  const facePal = { K: EYE, N: NOSE, B: BLUSH, W: WHITE };

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const bob = Math.sin(p * Math.PI * 2) * 1.1;
    const flapL = Math.sin(p * Math.PI * 4) * 0.24;
    const flapR = Math.sin(p * Math.PI * 4 + 0.9) * 0.24;
    const blink = t >= 30 && t <= 32;

    S.rot(Rz(-0.28), [0, 0, 0], [0, 0, 0]);
    // Soft plump white seated body
    S.grp(() => {
      S.ell(0, 0, -2.5 + bob * 0.4, 10.6, 10.2, 11.4, plush);
      // Cute puffy white pom-pom tail sticking out clearly on the right-back side
      S.ell(9.8, -7.2, -7.5 + bob * 0.4, 5.2, 5.2, 5.2, plush);
    }, true);

    // Stubby white seated paws & arms
    S.line_(() => {
      S.ell(-7.8, 8.8, -10.5, 4.4, 5.6, 4.2, plush);
      S.ell(7.2, 8.2, -10.5, 4.4, 5.6, 4.2, plush);
      S.ell(-10.5, 3.8, 1.0 + bob * 0.4, 3.5, 3.6, 5.4, plush);
      S.ell(10.2, 3.2, 1.0 + bob * 0.4, 3.5, 3.6, 5.4, plush);
    });

    // Cute sky-blue bow ribbon at neck
    S.line_(() => {
      S.grp(() => {
        S.ell(-3.8, 8.5, 7.6 + bob * 0.5, 3.6, 2.0, 2.4, ribBlue);
        S.ell(3.8, 8.5, 7.6 + bob * 0.5, 3.6, 2.0, 2.4, ribBlue);
        S.ell(0, 9.2, 7.6 + bob * 0.5, 2.0, 2.0, 2.0, ribBlue);
      });
    });

    // Round white plush head
    S.ell(0, 1.2, 18.0 + bob, 11.8, 10.6, 10.4, plush);
    const eyeRows = blink ? ["KKK"] : ["KW", "KK"];
    S.stamp([-4.6, 10.6, 19.6 + bob], eyeRows, facePal, 8);
    S.stamp([4.6, 10.6, 19.6 + bob], eyeRows, facePal, 8);
    S.stamp([-7.2, 9.6, 16.4 + bob], ["BB"], facePal, 8);
    S.stamp([7.2, 9.6, 16.4 + bob], ["BB"], facePal, 8);
    S.stamp([0, 11.8, 15.8 + bob], [".NN.", "K..K"], facePal, 9);
    S.end();

    // Long floppy pale-pink bunny ears swinging joyfully!
    const earPatL = (x, y, z) => (y > 3.0 && z < 23 + bob) ? pinkIn : pinkEar;
    S.line_(() => {
      S.rot(mul(Rz(-0.28), Ry(-0.22 - flapL)), [-7.5, 0.5, 26.5 + bob], [0, 0, 0]);
      S.chain([[-7.5, 0.5, 26.5 + bob], [-15.2, 3.2, 18.5 + bob], [-18.0, 5.2, 7.5 + bob], [-16.2, 6.2, 1.0 + bob]], 3.6, 5.2, pinkEar, earPatL, 3.2);
      S.end();
      S.rot(mul(Rz(-0.28), Ry(0.22 + flapR)), [7.5, 0.5, 26.5 + bob], [0, 0, 0]);
      S.chain([[7.5, 0.5, 26.5 + bob], [15.2, 3.2, 18.5 + bob], [18.0, 5.2, 7.5 + bob], [16.2, 6.2, 1.0 + bob]], 3.6, 5.2, pinkEar, earPatL, 3.2);
      S.end();
    });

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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
return toy_plush_rabbit_iso;
},
function(){
const toy_toy_robot_iso = (() => {
  // ブリキのロボット　12fps・32コマ
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf2"), GLOW = hx("#ffe86a");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-7) return false;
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
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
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

  const tinBlue = ramp("#2c70cf", 0.54);
  const steel = ramp("#b2c4da", 0.48);
  const steelDk = ramp("#5b6d88", 0.52);
  const red = ramp("#e23d3b", 0.50);
  const redBright = ramp("#ff7b62", 0.35);
  const eyeYel = ramp("#ffe448", 0.32);
  const dialCream = ramp("#f6f0dc", 0.30);

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const swing = Math.sin(p * Math.PI * 2) * 0.42;
    const bob = Math.abs(Math.sin(p * Math.PI * 2)) * 1.4;
    const blinkAnt = (t % 16) < 8;
    const needleAng = Math.sin(p * Math.PI * 4) * 0.9;

    const baseRot = Rz(-0.22);
    // Marching blocky legs & chunky red/steel feet
    S.line_(() => {
      for (const [side, ph] of [[-1, swing], [1, -swing]]) {
        S.rot(mul(baseRot, Rx(ph * 0.65)), [side * 5.2, 0, -5.0 + bob], [0, 0, 0]);
        S.grp(() => {
          S.box(side * 5.2, 0, -10.5 + bob, 3.3, 3.5, 5.2, steel);
          S.box(side * 5.2, 1.5, -16.5 + bob, 4.1, 5.2, 2.3, tinBlue, (x, y, z) => z < -17.0 + bob ? red : tinBlue);
        });
        S.end();
      }
    });

    // Boxy blue tin torso with round yellow/cream chest dial meter + red needle
    S.rot(baseRot, [0, 0, 0], [0, 0, 0]);
    S.line_(() => {
      S.box(0, 0, 2.5 + bob, 9.6, 6.6, 8.8, tinBlue, (x, y, z) => {
        if (y > 6.1 && Math.abs(x) < 7.8 && z > -4.8 + bob && z < 9.5 + bob) {
          const dx = x, dz = z - (2.8 + bob);
          if (Math.hypot(dx, dz) < 5.0) {
            const ang = Math.atan2(dx, dz);
            if (Math.hypot(dx, dz) > 4.0) return steelDk;
            if (Math.abs(ang - needleAng) < 0.22 && dz > -1.0) return red;
            return dialCream;
          }
          if (z < -3.0 + bob) return Math.floor(x + 8) % 5 < 2 ? red : steel;
        }
        return tinBlue;
      });
    });

    // Neck collar & boxy riveted head with yellow eyes & metal grille mouth
    S.cyl(0, 0, 11.2 + bob, 13.8 + bob, 3.6, 3.6, steelDk);
    S.line_(() => {
      S.box(0, 0, 20.5 + bob, 8.2, 6.4, 6.6, tinBlue, (x, y, z) => {
        if (y > 5.9) {
          if (Math.hypot(x + 3.4, z - (22.0 + bob)) < 2.2) return eyeYel;
          if (Math.hypot(x - 3.4, z - (22.0 + bob)) < 2.2) return eyeYel;
          if (z < 18.2 + bob && z > 15.6 + bob && Math.abs(x) < 4.5) return (Math.floor(x * 1.4) & 1) ? steelDk : steel;
        }
        return tinBlue;
      });
      // Red ear dial knobs
      S.ell(-9.0, 0, 20.8 + bob, 1.8, 2.5, 2.5, red);
      S.ell(9.0, 0, 20.8 + bob, 1.8, 2.5, 2.5, red);
    });

    // Top antenna rod + blinking glowing red bobble!
    S.cyl(0, 0, 27.0 + bob, 32.5 + bob, 1.0, 1.0, steel);
    S.ell(0, 0, 34.0 + bob, 3.0, 3.0, 3.0, blinkAnt ? redBright : red);
    if (blinkAnt) S.star([0, 0, 36.5 + bob], 3, GLOW);
    S.end();

    // Swinging tin arms with red shoulder joints & C-claws
    S.line_(() => {
      for (const [side, ph] of [[-1, -swing], [1, swing]]) {
        S.rot(mul(baseRot, Rx(ph)), [side * 10.6, 0, 7.6 + bob], [0, 0, 0]);
        S.grp(() => {
          S.ell(side * 11.2, 0, 7.6 + bob, 2.5, 2.5, 2.5, red);
          S.box(side * 12.2, 0, 1.8 + bob, 2.4, 2.4, 5.2, steel);
          S.ell(side * 12.2, 0, -4.4 + bob, 2.6, 2.6, 2.4, red);
        });
        S.end();
      }
    });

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_toy_robot_iso;
},
function(){
const toy_kaleidoscope_tube_iso = (() => {
  // 万華鏡の筒　12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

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
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
    const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-7 || Math.abs(dz) < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
    if (sb >= zb) {
      if (zb < lo) return false;
      s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
    } else {
      if (sb < lo) return false;
      s = sb;
      const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
      hnx = x / l; hny = y / l; hnz = 0;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const tubeBlue = ramp("#2e68c8", 0.54);
  const gold = ramp("#f0be38", 0.46);
  const gems = [
    ramp("#ff4f8e", 0.28),
    ramp("#42e2f6", 0.28),
    ramp("#ffe248", 0.28),
    ramp("#50ea7a", 0.28),
    ramp("#ff8836", 0.28),
    ramp("#b96aff", 0.28)
  ];
  const spCols = [hx("#ffe46b"), hx("#70f0ff"), hx("#ff78b8")];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const spin = p * Math.PI * 2;
    const tilt = Math.sin(spin) * 0.04;

    // Angled boldly across isometric space: top-right opening displays vivid geometric mosaic!
    const M = mul(Rz(-0.22), mul(Ry(0.88 + tilt), Rx(-0.18)));
    S.rot(M, [0, 0, 0], [0, 0, 0]);
    const bodyPat = (x, y, z) => {
      if (z < -18.5 || z > 18.5) return gold;
      const ang = Math.atan2(y, x) + spin;
      const u = (((ang / (Math.PI * 2)) % 1) + 1) % 1;
      // Scattered glittering gold star motifs wrapping around the cylinder
      const s1 = Math.hypot((u * 6 % 1) - 0.5, ((z + 24) / 14 % 1) - 0.5);
      if (s1 < 0.16) return gold;
      const dx = Math.abs((u * 6 % 1) - 0.5), dz = Math.abs(((z + 24) / 14 % 1) - 0.5);
      if ((dx < 0.05 && dz < 0.25) || (dz < 0.05 && dx < 0.25)) return gold;
      return tubeBlue;
    };
    const gemLens = (x, y, z) => {
      const r = Math.hypot(x, y);
      if (r > 8.6) return gold;
      // 6-fold kaleidoscope symmetry spinning vividly!
      const ang = Math.atan2(y, x) + spin * 2;
      const sec = Math.floor((((ang / (Math.PI * 2)) % 1) + 1) % 1 * 6);
      const localA = Math.abs((((ang * 3 / Math.PI) % 1) + 1) % 1 - 0.5);
      if (r < 2.2) return gems[(Math.floor(t / 3) + sec) % 6];
      if (r < 5.6 && localA < 0.28) return gems[(sec + 2 + Math.floor(t / 6)) % 6];
      return gems[(sec + Math.floor(t / 6)) % 6];
    };
    S.grp(() => {
      S.cyl(0, 0, -23.5, -19.5, 10.6, 10.6, gold);
      S.cyl(0, 0, -19.5, 19.5, 9.6, 9.6, tubeBlue, bodyPat);
      S.cyl(0, 0, 19.5, 23.5, 11.2, 11.2, gold, (x, y, z) => z > 23.1 ? gemLens(x, y, z) : gold);
    }, true);

    S.star([0, 0, 29], t % 12 < 6 ? 3 : 2, spCols[Math.floor(t / 6) % 3]);
    S.star([9, -6, 26], (t + 5) % 12 < 5 ? 2 : 1, spCols[(Math.floor(t / 6) + 1) % 3]);
    S.star([-8, 7, 25], (t + 9) % 12 < 5 ? 2 : 1, spCols[(Math.floor(t / 6) + 2) % 3]);
    S.end();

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return toy_kaleidoscope_tube_iso;
},
function(){
const play_dice_pair_iso = (() => {
  // 二つのサイコロ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.44) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), GOLD = hx("#ffe875");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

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
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const ivory = ramp("#f6f2e8", 0.36);
  const edgeCream = ramp("#e8dec8", 0.38);
  const pipRed = ramp("#dd322e", 0.42);
  const pipBlk = ramp("#2c2536", 0.40);

  function pips(u, v, n, h) {
    const d = h * 0.50;
    const hitPip = (px0, py0, r) => Math.hypot(u - px0, v - py0) < r;
    if (n === 1) return hitPip(0, 0, h * 0.25) ? pipRed : null;
    if (n === 2) return (hitPip(-d, -d, h * 0.16) || hitPip(d, d, h * 0.16)) ? pipBlk : null;
    if (n === 3) return (hitPip(-d, -d, h * 0.15) || hitPip(0, 0, h * 0.15) || hitPip(d, d, h * 0.15)) ? pipBlk : null;
    if (n === 4) return (hitPip(-d, -d, h * 0.15) || hitPip(d, -d, h * 0.15) || hitPip(-d, d, h * 0.15) || hitPip(d, d, h * 0.15)) ? pipBlk : null;
    if (n === 5) return (hitPip(-d, -d, h * 0.15) || hitPip(d, -d, h * 0.15) || hitPip(0, 0, h * 0.15) || hitPip(-d, d, h * 0.15) || hitPip(d, d, h * 0.15)) ? pipBlk : null;
    return (hitPip(-d, -d, h * 0.14) || hitPip(-d, 0, h * 0.14) || hitPip(-d, d, h * 0.14) || hitPip(d, -d, h * 0.14) || hitPip(d, 0, h * 0.14) || hitPip(d, d, h * 0.14)) ? pipBlk : null;
  }

  function diePat(h) {
    return (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
      let c = null;
      if (az >= ax && az >= ay) c = pips(x, y, z > 0 ? 1 : 6, h);
      else if (ay >= ax) c = pips(x, z, y > 0 ? 2 : 5, h);
      else c = pips(y, z, x > 0 ? 3 : 4, h);
      if (c) return c;
      const nearEdge = (ax > h - 1.1) + (ay > h - 1.1) + (az > h - 1.1);
      return nearEdge >= 2 ? edgeCream : ivory;
    };
  }

  function smooth(u) { return u * u * (3 - 2 * u); }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    // Die A: rest (red 1 on top) -> hop & roll 90deg -> rest (showing 2/5) -> hop & roll back!
    const h = 9.4;
    let hopA = 0, rollAX = 0, rollAY = 0;
    if (t >= 6 && t < 18) {
      const u = (t - 6) / 12;
      hopA = Math.sin(u * Math.PI) * 10.0;
      rollAX = smooth(u) * (Math.PI / 2);
    } else if (t >= 18 && t < 30) {
      rollAX = Math.PI / 2;
    } else if (t >= 30 && t < 42) {
      const u = (t - 30) / 12;
      hopA = Math.sin(u * Math.PI) * 10.0;
      rollAX = (1 - smooth(u)) * (Math.PI / 2);
    }

    // Die B: staggered offset showing black 3/5/6/2 faces (distinct from Die A's red 1!)
    let hopB = 0, rollBY = -Math.PI / 2, rollBX = -Math.PI / 2;
    if (t >= 12 && t < 24) {
      const u = (t - 12) / 12;
      hopB = Math.sin(u * Math.PI) * 9.0;
      rollBY = -Math.PI / 2 + smooth(u) * (Math.PI / 2);
    } else if (t >= 24 && t < 36) {
      rollBY = 0;
    } else if (t >= 36 && t < 48) {
      const u = (t - 36) / 12;
      hopB = Math.sin(u * Math.PI) * 9.0;
      rollBY = -smooth(u) * (Math.PI / 2);
      if (t >= 47) rollBY = -Math.PI / 2;
    }

    const pat = diePat(h);
    // Left-front die showing iconic vivid red 1-pip at frame 0
    S.line_(() => {
      S.rot(mul(Rz(-0.18), Rx(rollAX)), [0, 0, 0], [-12.5, 4.5, -1.5 + hopA]);
      S.box(0, 0, 0, h, h, h, ivory, pat);
      S.end();
    });
    // Right-back die
    S.line_(() => {
      S.rot(mul(Rz(0.28), mul(Ry(rollBY), Rx(rollBX))), [0, 0, 0], [11.5, -6.0, 2.5 + hopB]);
      S.box(0, 0, 0, h, h, h, ivory, pat);
      S.end();
    });

    if (hopA > 6.5) S.star([-13, 3, 14 + hopA], 2, GOLD);
    if (hopB > 6.0) S.star([12, -5, 16 + hopB], 2, GOLD);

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat(hlx, hly, hlz);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_dice_pair_iso;
},
function(){
const play_dice_cup_iso = (() => {
  // サイコロカップ　12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), GOLD = hx("#ffe875");
  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-7 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (hnz > 0) {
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const leather = ramp("#9f5e32", 0.54);
  const leatherRim = ramp("#6e3b1f", 0.52);
  const stitch = ramp("#dca066", 0.40);
  const feltIn = ramp("#3c2020", 0.50);
  const ivory = ramp("#f6f2e8", 0.36);
  const pipRed = ramp("#dd322e", 0.42);
  const pipBlk = ramp("#2c2536", 0.40);

  function diePat(h) {
    const d = h * 0.48;
    const pp = (u, v, px0, py0, r) => Math.hypot(u - px0, v - py0) < r;
    return (x, y, z) => {
      const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
      if (az >= ax && az >= ay) {
        if (z > 0) return pp(x, y, 0, 0, h * 0.25) ? pipRed : ivory;
        return (pp(x, y, -d, -d, h * 0.16) || pp(x, y, d, d, h * 0.16)) ? pipBlk : ivory;
      }
      if (ay >= ax) {
        return (pp(x, z, -d, -d, h * 0.16) || pp(x, z, d, d, h * 0.16)) ? pipBlk : ivory;
      }
      return (pp(y, z, -d, -d, h * 0.15) || pp(y, z, 0, 0, h * 0.15) || pp(y, z, d, d, h * 0.15)) ? pipBlk : ivory;
    };
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const shake = Math.sin(p * Math.PI * 6) * 0.08;
    const spill = Math.sin(p * Math.PI * 2) * 0.5 + 0.5;

    // Warm stitched brown leather dice cup tilted open toward right-front
    S.rot(mul(Rz(-0.2), Ry(0.95 + shake)), [-10, -2, 6], [0, 0, 0]);
    const cupPat = (x, y, z, inCup) => {
      if (inCup) return feltIn;
      if (z > 16.5 || z < -6.5) return leatherRim;
      if ((z > 13.8 && z < 14.9) || (z > -4.6 && z < -3.5)) return ((Math.floor(Math.atan2(y, x) * 6) & 1) === 0) ? stitch : leatherRim;
      return leather;
    };
    S.tube(-10, -2, -8, 18, 9.2, 12.2, 2.3, -4.5, leather, cupPat);
    S.end();

    // Two ivory dice tumbling playfully out of the cup mouth along bouncy arcs
    const h = 6.2;
    const pat = diePat(h);
    const d1X = 3.5 + spill * 7.2, d1Y = 2.0 + spill * 1.5, d1Z = 1.5 + Math.abs(Math.sin(p * Math.PI * 4)) * 6.5;
    S.line_(() => {
      S.rot(mul(Ry(p * Math.PI * 2), Rx(0.3 + spill * 1.2)), [0, 0, 0], [d1X, d1Y, d1Z]);
      S.box(0, 0, 0, h, h, h, ivory, pat);
      S.end();
    });

    const d2X = 11.5 + spill * 5.2, d2Y = 12.0 - spill * 2.5, d2Z = -5.5 + Math.abs(Math.sin(p * Math.PI * 4 + 1.2)) * 5.0;
    S.line_(() => {
      S.rot(mul(Rz(p * Math.PI * 2), Ry(0.5 + spill * 1.5)), [0, 0, 0], [d2X, d2Y, d2Z]);
      S.box(0, 0, 0, h, h, h, ivory, pat);
      S.end();
    });

    if (spill > 0.65) S.star([13, 3, 14], 2, GOLD);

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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_dice_cup_iso;
},
function(){
const play_chess_board_mini_iso = (() => {
  // ミニチェス盤　12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.82;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), GOLD = hx("#ffe875");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-7) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const frameWood = ramp("#663820", 0.54);
  const sqDark = ramp("#945a2f", 0.48);
  const sqLight = ramp("#f6e7c6", 0.34);
  const pcWhite = ramp("#f7f1e4", 0.38);
  const pcWhiteHi = ramp("#fff9ec", 0.24);
  const pcBlack = ramp("#403a52", 0.54);

  function king(cx, cy, z0, mat) {
    S.grp(() => {
      S.cyl(cx, cy, z0, z0 + 2.8, 4.4, 3.6, mat);
      S.cyl(cx, cy, z0 + 2.8, z0 + 13.0, 2.8, 1.9, mat);
      S.cyl(cx, cy, z0 + 13.0, z0 + 15.0, 3.2, 3.2, mat);
      S.cyl(cx, cy, z0 + 15.0, z0 + 19.2, 2.4, 3.4, mat);
      // Cross finial on crown
      S.box(cx, cy, z0 + 21.8, 0.85, 0.85, 2.5, mat);
      S.box(cx, cy, z0 + 22.0, 2.2, 0.85, 0.85, mat);
    }, true);
  }

  function pawn(cx, cy, z0, mat) {
    S.grp(() => {
      S.cyl(cx, cy, z0, z0 + 2.4, 3.7, 3.0, mat);
      S.cyl(cx, cy, z0 + 2.4, z0 + 8.8, 2.5, 1.6, mat);
      S.cyl(cx, cy, z0 + 8.8, z0 + 10.0, 2.6, 2.6, mat);
      S.ell(cx, cy, z0 + 12.2, 2.9, 2.9, 2.9, mat);
    }, true);
  }

  function smooth(u) { return u * u * (3 - 2 * u); }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    // White pawn glides smoothly forward one square along X, sparkles, and returns
    let move = 0, hop = 0, glow = false;
    if (t >= 2 && t < 16) {
      const u = (t - 2) / 14;
      move = smooth(u);
      hop = Math.sin(u * Math.PI) * 5.2;
    } else if (t >= 16 && t < 22) {
      move = 1;
      glow = true;
    } else if (t >= 22 && t < 36) {
      const u = (t - 22) / 14;
      move = 1 - smooth(u);
      hop = Math.sin(u * Math.PI) * 5.2;
    }

    // Thick wooden frame mini chessboard (4x4 checkered top)
    S.box(0, 0, -2.2, 19.5, 19.5, 2.8, frameWood, (x, y, z, nz) => {
      if (nz > 0.5 && Math.abs(x) <= 16.0 && Math.abs(y) <= 16.0) {
        const ix = Math.floor((x + 16.0) / 8.0);
        const iy = Math.floor((y + 16.0) / 8.0);
        return ((ix + iy) & 1) === 0 ? sqLight : sqDark;
      }
      return frameWood;
    });

    const boardZ = 0.6;
    // Black King (back-right) & Black Pawn (right-front)
    king(12.0, -12.0, boardZ, pcBlack);
    pawn(4.0, 4.0, boardZ, pcBlack);
    // White King (back-left) & White Pawn stepping forward one square!
    king(-12.0, 12.0, boardZ, pcWhite);
    const px0 = -12.0 + move * 8.0;
    const py0 = -4.0;
    pawn(px0, py0, boardZ + hop, glow ? pcWhiteHi : pcWhite);
    if (glow) S.star([px0, py0, boardZ + 17.5], (t % 4 < 2) ? 3 : 2, GOLD);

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
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_chess_board_mini_iso;
},
function(){
const play_go_stones_iso = (() => {
  // 碁石と碁笥　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 46, K = 1.07;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SKY = hx("#c8f0ff"), GOLD = hx("#ffe88a");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let s;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-7) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const wood = ramp("#ba7a3e", 0.50);
  const woodGrain = ramp("#965826", 0.52);
  const stoneBlk = ramp("#38344a", 0.56);
  const stoneWht = ramp("#f6f4ee", 0.34);

  const woodPat = (x, y, z, inCup) => {
    if (inCup) return stoneBlk;
    const band = Math.floor(z * 0.55 + Math.sin(x * 0.35 + y * 0.25) * 0.9);
    return (band & 3) === 0 ? woodGrain : wood;
  };

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const p = t / N;
    const lidHover = Math.sin(p * Math.PI * 2) * 1.1;

    // Glossy chestnut-wood Go bowl (碁笥) holding mound of dark obsidian Go stones inside
    S.grp(() => {
      S.cyl(-11.5, -6.0, -7.5, -1.5, 9.2, 13.0, wood, woodPat);
      S.tube(-11.5, -6.0, -1.5, 8.8, 13.0, 10.6, 2.2, 5.2, wood, woodPat);
    }, true);
    // Visible mound of black stones peeking inside the open bowl
    S.ell(-13.5, -6.8, 6.2, 3.2, 3.2, 1.9, stoneBlk);
    S.ell(-8.8, -5.0, 6.0, 3.2, 3.2, 1.9, stoneBlk);
    S.ell(-11.2, -3.5, 5.8, 3.0, 3.0, 1.8, stoneBlk);

    // Turned wooden bowl lid hovering gently behind-top
    S.line_(() => {
      S.grp(() => {
        S.cyl(-9.5, -11.5, 11.2 + lidHover, 13.4 + lidHover, 10.0, 10.0, wood, woodPat);
        S.ell(-9.5, -11.5, 13.6 + lidHover, 9.8, 9.8, 1.5, wood, woodPat);
      });
    });

    // Three glossy black Go stones & three glossy white Go stones arranged in the foreground
    const blacks = [[10.5, -4.5, -4.0], [16.5, 2.0, -4.0], [5.5, 3.5, -4.0]];
    const whites = [[3.0, 12.5, -5.0], [11.5, 11.5, -5.0], [18.5, 9.0, -5.0]];
    S.line_(() => {
      for (const [x, y, z] of blacks) S.ell(x, y, z, 4.6, 4.6, 2.7, stoneBlk);
      for (const [x, y, z] of whites) S.ell(x, y, z, 4.6, 4.6, 2.7, stoneWht);
    });

    // Traveling glossy luster glint & sparkle wave sweeping across the 6 stones!
    const allStones = blacks.concat(whites);
    const active = Math.floor(p * 6) % 6;
    for (let i = 0; i < 6; i++) {
      const s = allStones[i];
      S.glint([s[0] - 1.5, s[1] + 0.5, s[2] + 2.4], WHITE);
      if (i === active) S.star([s[0] - 1, s[1], s[2] + 4.8], (t % 8 < 4) ? 2 : 1, i < 3 ? SKY : GOLD);
    }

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
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
      if (!r) { put(q[0], q[1], q[3]); continue; }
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
return play_go_stones_iso;
},
function(){
const play_mahjong_tile_iso = (() => {
  // 麻雀牌の並び　12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.46) {
    const b = rgb(h), D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffdf8"), GOLD = hx("#ffe875");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
    hlx = X0 + hi; hly = Y0 + hi; hlz = hi;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const ivory = ramp("#f6efe0", 0.34);
  const ivoryHi = ramp("#fffbf0", 0.20);
  const jade = ramp("#2ea258", 0.48);
  const red = ramp("#dd3236", 0.44);
  const green = ramp("#238f4a", 0.46);
  const blue = ramp("#2966c6", 0.46);

  function dotRing(u, v, r, outer, inner) {
    const d = Math.hypot(u, v);
    if (d > r) return null;
    if (d > r * 0.52) return outer;
    if (d > r * 0.24) return ivory;
    return inner;
  }

  function smooth(u) { return u * u * (3 - 2 * u); }

  function tile(cx, cy, cz, faceFn, sheenPos) {
    // Ivory front body fused with emerald-green back shell
    S.grp(() => {
      S.box(cx, cy + 2.0, cz, 7.6, 4.2, 12.6, ivory, (x, y, z, ny) => {
        if (ny > 0.5) {
          const u = x - cx, v = z - cz;
          if (sheenPos !== null && Math.abs(u + v * 0.65 - sheenPos) < 2.2) return ivoryHi;
          const m = faceFn(u, v);
          if (m) return m;
        }
        return ivory;
      });
      S.box(cx, cy - 3.6, cz, 7.6, 2.2, 12.6, jade);
    }, true);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    // Center tile slides cleanly forward toward the camera, catches a bright gleam, and slides back
    let slide = 0, sheen = null, spark = false;
    if (t >= 4 && t < 16) {
      slide = smooth((t - 4) / 12);
    } else if (t >= 16 && t < 24) {
      slide = 1;
      sheen = -14 + ((t - 16) / 8) * 28;
      spark = true;
    } else if (t >= 24 && t < 36) {
      slide = 1 - smooth((t - 24) / 12);
    }

    // Left tile: 2-pin (green & red concentric circles, zero text)
    tile(-16.2, -1.5, 2.0, (u, v) => dotRing(u, v - 5.2, 3.6, green, red) || dotRing(u, v + 5.2, 3.6, red, green), null);

    // Right tile: 3-pin diagonal (blue, red, green concentric circles, zero text)
    tile(16.2, -1.5, 2.0, (u, v) => dotRing(u + 3.4, v - 6.6, 2.6, blue, red) || dotRing(u, v, 2.6, red, blue) || dotRing(u - 3.4, v + 6.6, 2.6, green, red), null);

    // Center tile: iconic vivid 1-pin blossom dot sliding forward!
    tile(0, -1.5 + slide * 8.5, 2.0 + slide * 2.2, (u, v) => {
      const d = Math.hypot(u, v);
      if (d < 5.8) return d > 4.4 ? green : d > 3.1 ? ivory : d > 1.5 ? red : green;
      return dotRing(u, v - 8.2, 1.8, red, green) || dotRing(u, v + 8.2, 1.8, red, green);
    }, sheen);

    if (spark) S.star([-5, 10, 15.5], (t % 4 < 2) ? 3 : 2, GOLD);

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
          const r = p.pat ? p.pat(hlx, hly, hlz, hny) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return play_mahjong_tile_iso;
}
]);
