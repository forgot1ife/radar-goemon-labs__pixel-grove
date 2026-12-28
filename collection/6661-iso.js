window.pixelBatch("6661-iso",[
function(){
const herbal_mortar_pestle_iso = (() => {
  // 薬草をすり潰す白い乳鉢　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [52, 58, 96] : [48, 28, 62], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MINT = hx("#b6ff94"), LIME = hx("#6ee850");
  const porc = ramp("#d8e0ef", 0.52, true);
  const porcRim = ramp("#edf2fa", 0.40, true);
  const herbDark = ramp("#2e8c36", 0.55);
  const herbMid = ramp("#52c444", 0.45);
  const herbBright = ramp("#8ae858", 0.36);
  const fleck = ramp("#4aa83e", 0.48);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }
  };

  let LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.16;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function bowlPat(x, y, z, inside, nz) {
    if (inside) return z > 9 ? porcRim : porc;
    if (nz > 0.65 && z > 10.5) return porcRim;
    if (z < 1.5 && z > -2.5) {
      const a = Math.atan2(y, x);
      const wave = Math.sin(a * 7 + z * 0.6) * Math.sin(z * 2.1);
      if (wave > 0.78 && Math.cos(a - 0.8) > -0.2) return fleck;
    }
    return porc;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const gr = Math.cos(ph * 2) * 3.8, gy = Math.sin(ph * 2) * 3.8;
    const squash = Math.sin(ph * 2) * 0.7;

    // Foot ring
    S.cyl(0, 0, -13.0, -9.0, 10.6, 9.6, porc);
    // Curved porcelain lower bowl + flared rim wall
    S.grp(() => {
      S.ell(0, 0, -1.5, 17.6, 17.6, 9.4, porc, bowlPat);
      S.tube(0, 0, -1.0, 11.2, 17.0, 19.8, 3.0, 3.5, porc, bowlPat);
      S.tube(0, 0, 9.4, 11.8, 19.4, 20.5, 2.7, 3.5, porcRim);
    });
    // Left porcelain pouring lip nub (matches 16bit rim spout)
    S.rot(mul(Rz(2.35), Ry(0.28)), [-14.5, 13.5, 9.6]);
    S.ell(-14.5, 13.5, 9.6, 4.8, 3.0, 2.1, porcRim);
    S.end();

    // Lush crushed & whole green herb mound inside the mortar
    S.grp(() => {
      S.ell(0, 0, 7.6 + squash * 0.35, 15.2, 15.2, 5.2, herbMid);
      S.ell(-4.5, 4.5, 10.2, 8.2, 6.8, 4.0, herbBright);
      S.ell(5.5, -3.0, 9.8, 7.6, 6.2, 3.6, herbDark);
      const leaves = [
        [-8.8, 5.6, 11.6, 6.6, 3.1, 1.5, 0.5, -0.45, herbBright],
        [-2.8, -6.6, 12.0, 7.0, 3.3, 1.5, 1.9, -0.35, herbMid],
        [4.2, 6.8, 11.2, 6.5, 3.0, 1.4, -0.7, 0.40, herbMid],
        [7.6, -1.0, 11.4, 6.2, 3.1, 1.4, 2.5, 0.45, herbDark],
        [-10.4, -1.2, 12.4, 6.0, 2.8, 1.4, 0.1, -0.58, herbBright],
        [0.4, 0.8, 11.8 + squash * 0.4, 6.2, 3.6, 2.2, 1.1, 0.25, herbBright]
      ];
      for (let i = 0; i < leaves.length; i++) {
        const L = leaves[i];
        const wob = Math.sin(ph * 2 + i * 1.1) * 0.08;
        S.rot(mul(Rz(L[6] + wob), Ry(L[7])), [L[0], L[1], L[2]]);
        S.ell(L[0], L[1], L[2], L[3], L[4], L[5], L[8]);
        S.end();
      }
    }, true);

    // Orbiting porcelain pestle rising boldly up-right out of the mortar
    const px0 = 0.5 + gr * 0.72, py0 = -1.0 + gy * 0.72;
    const tiltX = 0.42 + Math.sin(ph * 2) * 0.12;
    const tiltY = 0.28 + Math.cos(ph * 2) * 0.12;
    S.grp(() => {
      S.rot(mul(Rx(tiltX), Ry(tiltY)), [px0, py0, 9.0]);
      S.ell(px0, py0, 7.6, 4.4, 4.4, 4.2, porc);
      S.cyl(px0, py0, 8.8, 29.0, 3.4, 4.3, porcRim);
      S.ell(px0, py0, 29.2, 4.3, 4.3, 3.2, porcRim);
      S.end();
    }, true);

    // Aromatic rising green sparkles & light motes
    const seeds = [
      [-12, 4, 16, 0],
      [-5, -4, 18, 12],
      [-8, 9, 17, 24],
      [-1, -7, 18, 36]
    ];
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const u = ((t + s[3]) % N) / N;
      const p = scr(s[0] + Math.sin(u * Math.PI * 2 + i) * 3.0, s[1], s[2] + u * 18);
      if (p[1] < 9) continue;
      const r = u < 0.18 || u > 0.85 ? 0 : (i % 2 === 0 && u > 0.3 && u < 0.65 ? 2 : 1);
      S.spark(p[0], p[1], r, u < 0.5 ? MINT : LIME);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], r === 0 ? q[3] : WHITE);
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
return herbal_mortar_pestle_iso;
},
function(){
const vintage_desk_fan_mint_iso = (() => {
  // 首を振るレトロなミント扇風機　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [40, 48, 72] : [26, 46, 56], L = [245, 255, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BREEZE = hx("#d4f8f4");
  const mintBase = ramp("#4ca696", 0.54);
  const mintDeep = ramp("#2c746c", 0.52);
  const bladeCol = ramp("#8ae0c4", 0.42);
  const bladeTip = ramp("#b4f4de", 0.30);
  const wire = ramp("#b6c6d8", 0.52, true);
  const wireRim = ramp("#d4e0ee", 0.46, true);
  const btn = ramp("#fff0d4", 0.30);
  const knob = ramp("#444a5c", 0.55, true);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], wisps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    // Capsule-style wire strut via crisp small spheres
    seg(a, b, r, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / Math.max(1.2, r * 1.1)));
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          S.ball([a[0] + dx * u, a[1] + dy * u, a[2] + dz * u], r, mat);
        }
      });
    },
    // Crisp 3D wireframe ring rendered cleanly as smooth pixel line segments
    ring(cx, cy, cz, R, segs, colHex, drawDark) {
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const p0 = scr(cx + Math.cos(a0) * R, cy, cz + Math.sin(a0) * R);
        const p1 = scr(cx + Math.cos(a1) * R, cy, cz + Math.sin(a1) * R);
        const n = Math.max(1, Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1])));
        for (let k = 0; k <= n; k++) {
          const wx = Math.round(p0[0] + (p1[0] - p0[0]) * k / n);
          const wy = Math.round(p0[1] + (p1[1] - p0[1]) * k / n);
          wisps.push([wx, wy, colHex]);
          if (drawDark) wisps.push([wx, wy + 1, OUT]);
        }
      }
    },
    spoke(a, b, colHex) {
      const p0 = scr(a[0], a[1], a[2]), p1 = scr(b[0], b[1], b[2]);
      const n = Math.max(1, Math.max(Math.abs(p1[0] - p0[0]), Math.abs(p1[1] - p0[1])));
      for (let k = 0; k <= n; k++) {
        wisps.push([Math.round(p0[0] + (p1[0] - p0[0]) * k / n), Math.round(p0[1] + (p1[1] - p0[1]) * k / n), colHex]);
      }
    }
  };

  let LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const yaw = -0.52 + Math.sin(ph) * 0.42;
    const spin = (t / N) * Math.PI * 12;

    // Stepped vintage mint base pedestal (fixed)
    S.cyl(0, 0, -14.5, -12.0, 14.2, 13.8, mintDeep);
    S.cyl(0, 0, -12.0, -7.8, 13.2, 9.6, mintBase);
    S.ell(0, 0, -7.8, 9.4, 9.4, 2.2, mintBase);
    // Three cream speed buttons along the front-facing base slope
    for (let i = -1; i <= 1; i++) {
      const a = 0.85 + i * 0.38;
      S.ball([Math.cos(a) * 10.6, Math.sin(a) * 10.6, -9.8], 1.55, btn);
    }
    // Support neck curving up to the fan head pivot
    S.seg([0, -1.5, -7.5], [0, -3.0, 4.0], 3.0, mintDeep);
    S.seg([0, -3.0, 4.0], [0, -1.0, 14.0], 2.7, mintBase);
    S.ball([0, -1.0, 14.0], 3.3, knob);

    // Oscillating fan head (yaw around vertical axis through neck top)
    const Mhead = mul(Rz(yaw), Rx(0.10));
    const piv = [0, 0, 14.0];

    // Rear cylindrical mint motor pod (pivot-centered local coords!)
    S.rot(mul(Mhead, Rx(-Math.PI / 2)), piv);
    S.cyl(0, 0, 14.0 - 11.2, 14.0 - 0.5, 5.8, 6.8, mintBase);
    S.ell(0, 0, 14.0 - 11.2, 5.6, 5.6, 3.6, mintDeep);
    S.ball([0, 0, 14.0 - 14.6], 2.0, knob);
    S.end();

    // Four fast-spinning mint fan blades inside the cage
    for (let i = 0; i < 4; i++) {
      const ba = spin + (i * Math.PI) / 2;
      const Mspin = [
        Math.cos(ba), 0, -Math.sin(ba),
        0, 1, 0,
        Math.sin(ba), 0, Math.cos(ba)
      ];
      const Mpitch = mul(Mhead, mul(Mspin, Rx(0.30)));
      S.rot(Mpitch, [0, 2.8, 14.0]);
      S.ell(9.2, 2.8, 14.0, 7.2, 1.15, 5.4, i % 2 === 0 ? bladeCol : bladeTip);
      S.end();
    }

    // Front mint center badge hub
    S.rot(mul(Mhead, Rx(-Math.PI / 2)), piv);
    S.cyl(0, 0, 14.0 + 3.2, 14.0 + 6.4, 4.4, 4.0, mintBase);
    S.end();

    // Sleek smooth wireframe metal cage rings & radial spokes drawn cleanly over spinning blades
    S.rot(Mhead, piv);
    S.ring(0, 0.2, 14.0, 17.5, 36, hx("#90a4bc"), true);
    S.ring(0, 2.6, 14.0, 18.8, 40, hx("#dbe6f4"), true);
    S.ring(0, 5.4, 14.0, 16.0, 34, hx("#b8cbe0"), false);
    S.ring(0, 6.2, 14.0, 9.2, 24, hx("#c8d8ec"), false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.18;
      S.spoke([Math.cos(a) * 18.4, 2.6, 14.0 + Math.sin(a) * 18.4], [Math.cos(a) * 15.6, 5.5, 14.0 + Math.sin(a) * 15.6], hx("#c4d4e8"));
      S.spoke([Math.cos(a) * 15.6, 5.5, 14.0 + Math.sin(a) * 15.6], [Math.cos(a) * 4.2, 6.5, 14.0 + Math.sin(a) * 4.2], hx("#dce8f6"));
    }
    S.end();

    // Two delicate breeze wisps drifting off the blowing side
    const u = (t % 24) / 24;
    if (u < 0.72) {
      const dist = 23 + u * 8;
      const p1 = scr(Math.sin(yaw) * dist - 5, Math.cos(yaw) * dist + 2, 16);
      const p2 = scr(Math.sin(yaw) * dist + 3, Math.cos(yaw) * dist - 2, 10);
      wisps.push([p1[0], p1[1], u < 0.35 ? WHITE : BREEZE]);
      wisps.push([p1[0] - 1, p1[1] + 1, BREEZE]);
      wisps.push([p2[0], p2[1], u > 0.25 ? BREEZE : WHITE]);
    }
  }

  function render(t) {
    prims = []; wisps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const w of wisps) put(w[0], w[1], w[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vintage_desk_fan_mint_iso;
},
function(){
const colorful_paper_windmill_iso = (() => {
  // 風を受けて回る四枚羽根風車　12fps・48コマ（2:1 アイソメ立体）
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 54], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BREEZE = hx("#b6e8ff");
  const stick = ramp("#d2a052", 0.52);
  const nodeRing = ramp("#9a6a2a", 0.50);
  const pinCap = ramp("#e83842", 0.45);
  const metalPin = ramp("#b4c0d2", 0.48);
  const vanes = [
    [ramp("#ea4646", 0.46), ramp("#b22634", 0.52)],
    [ramp("#3c84ea", 0.46), ramp("#244c9e", 0.52)],
    [ramp("#f6cb3c", 0.42), ramp("#c68c1e", 0.50)],
    [ramp("#3ec25c", 0.46), ramp("#227a44", 0.52)]
  ];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], wisps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, 0, b, d]);
    }
    return out;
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
    ypr(y0, y1, pts, mat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  };

  let LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlz = 0;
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
    hs = s; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function stickPat(x, y, z) { return (Math.abs(z + 4) < 0.7 || Math.abs(z + 18) < 0.7) ? nodeRing : stick; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    const spin = ph * 2;

    // Angled bamboo handle stick extending down from behind the pinwheel
    const Mstick = mul(Rz(-0.52), mul(Rx(0.08), Ry(0.10 + sway)));
    S.rot(Mstick, [0, -2.5, 8.0]);
    S.cyl(0, -2.5, -28.0, 11.0, 2.35, 2.75, stick, stickPat);
    S.ell(0, -2.5, -28.2, 2.35, 2.35, 1.3, nodeRing);
    S.end();

    // Tilted 3/4 isometric pinwheel head orientation
    const Mhead = mul(Rz(-0.55 + sway * 0.4), Rx(0.12));
    const piv = [0, 0, 8.0];

    // Metal axle pin connecting bamboo stick to red hub button (pivot-centered!)
    S.rot(mul(Mhead, Rx(-Math.PI / 2)), piv);
    S.cyl(0, 0, 8.0 - 2.6, 8.0 + 4.4, 1.45, 1.45, metalPin);
    S.end();

    // 4 true 3D folded origami pinwheel blades
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 2;
      const My = [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
      const [bright, inner] = vanes[i];
      S.grp(() => {
        // Flat outer wing triangle anchored snugly to the central hub
        S.rot(mul(Mhead, mul(My, Ry(-0.14))), piv);
        S.ypr(-0.6, 0.8, [[0, 7.6], [17.5, 7.8], [14.8, 23.2], [0, 9.0]], bright);
        S.end();
        // Forward curled folded pocket triangle sweeping cleanly into the red center button
        S.rot(mul(Mhead, mul(My, mul(Rx(0.20), Ry(0.24)))), piv);
        S.ypr(0.4, 1.9, [[0, 7.8], [11.8, 19.6], [0.8, 18.2]], inner);
        S.end();
        // Rounded curled inner flap highlight hugging the blade curve
        S.rot(mul(Mhead, mul(My, Rx(0.28))), piv);
        S.ell(5.2, 2.3, 14.0, 5.4, 1.2, 2.8, bright);
        S.end();
      }, true);
    }

    // Plump glossy red center button pin cap
    S.rot(Mhead, piv);
    S.ell(0, 4.6, 8.0, 3.6, 2.6, 3.6, pinCap);
    S.end();

    // Crisp tiny cyan wind wisps sweeping past the left top edge
    const u = (t % 24) / 24;
    const wx = Math.round(12 + u * 8), wy = Math.round(14 + Math.sin(u * Math.PI) * 2);
    if (u < 0.78) {
      wisps.push([wx, wy, BREEZE]);
      wisps.push([wx + 1, wy, u > 0.3 ? WHITE : BREEZE]);
    }
    const u2 = ((t + 12) % 24) / 24;
    if (u2 < 0.65) {
      const wx2 = Math.round(58 - u2 * 6), wy2 = Math.round(28 + u2 * 2);
      wisps.push([wx2, wy2, BREEZE]);
    }
  }

  function render(t) {
    prims = []; wisps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(0, 0, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const w of wisps) put(w[0], w[1], w[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return colorful_paper_windmill_iso;
},
function(){
const wooden_pencil_sharpener_iso = (() => {
  // ハンドル回る卓上手動鉛筆削り　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 48;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [38, 34, 58] : [54, 18, 42], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), SHAVE_A = hx("#f6d688"), SHAVE_B = hx("#d49e52");
  const bodyRed = ramp("#e04a4a", 0.52);
  const baseDark = ramp("#4a4c5e", 0.54, true);
  const drawerCol = ramp("#ead8bc", 0.42);
  const metal = ramp("#bac6d8", 0.52, true);
  const holeDark = ramp("#281e30", 0.50, true);
  const pencilYel = ramp("#f4ca3c", 0.44);
  const ferrule = ramp("#c8d2de", 0.44, true);
  const eraser = ramp("#ef8a98", 0.40);
  const handleKnob = ramp("#d83842", 0.50);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], flecks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey * p[0] - ex * p[1]]);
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
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    hex(cx, cy, z0, z1, rad, mat) {
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
      add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(rad, (z1 - z0) / 2), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    seg(a, b, r, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / (r * 0.9)));
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          S.ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, mat);
        }
      });
    }
  };

  let LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const crankAng = ph * 2;
    const vib = Math.sin(ph * 8) * 0.25;

    // Dark rubberized metal base plate (scaled neatly for 80% occupancy!)
    S.box(0, 0, -11.8, 12.6, 10.8, 2.0, baseDark);
    // Main enameled red sharpener housing + curved top arch (pivot-centered!)
    S.grp(() => {
      S.box(0, -0.5, -1.5, 11.2, 9.6, 8.8, bodyRed);
      S.rot(Ry(Math.PI / 2), [0, -0.5, 7.2]);
      S.cyl(0, -0.5, 7.2 - 11.2, 7.2 + 11.2, 9.6, 9.6, bodyRed);
      S.end();
      S.ell(0, -0.5, 14.2, 10.8, 9.2, 4.8, bodyRed);
    });

    // Cream pull-out shavings drawer on front-left (+y) face
    S.box(0, 9.2, -5.0, 8.2, 1.3, 4.4, drawerCol);
    S.box(0, 10.6, -5.4, 3.2, 0.8, 1.2, metal);

    // Silver chuck bezel and inserted yellow hexagonal pencil protruding front-left (+y)
    S.rot(Rx(-Math.PI / 2), [0, 9.0, 7.4]);
    S.cyl(0, 9.0, 7.4, 7.4 + 3.6, 4.8, 4.0, metal);
    S.cyl(0, 9.0, 7.4 + 2.8, 7.4 + 4.1, 3.0, 3.0, holeDark);
    S.end();

    S.grp(() => {
      S.rot(mul(Rx(-Math.PI / 2 + 0.08), Rz(crankAng * 0.5)), [0, 9.0, 7.4 + vib]);
      S.hex(0, 9.0, 7.4 + 3.5, 7.4 + 15.8, 3.0, pencilYel);
      S.cyl(0, 9.0, 7.4 + 15.6, 7.4 + 18.2, 2.95, 2.95, ferrule);
      S.ell(0, 9.0, 7.4 + 19.0, 2.9, 2.9, 2.0, eraser);
      S.end();
    }, true);

    // Silver crank shaft & rotating arm + red wooden handle knob on right-front (+x) face
    S.rot(Ry(Math.PI / 2), [11.2, -0.5, 5.2]);
    S.cyl(11.2, -0.5, 5.2, 5.2 + 4.2, 3.2, 2.7, metal);
    S.end();

    const armLen = 9.5;
    const kx = 15.0, ky = -0.5 + Math.cos(crankAng) * armLen, kz = 5.2 + Math.sin(crankAng) * armLen;
    S.grp(() => {
      S.seg([15.0, -0.5, 5.2], [kx, ky, kz], 1.6, metal);
      S.rot(Ry(Math.PI / 2), [kx, ky, kz]);
      S.cyl(kx, ky, kz, kz + 5.6, 2.2, 2.8, handleKnob);
      S.ell(kx, ky, kz + 5.6, 2.8, 2.8, 1.8, handleKnob);
      S.end();
    }, true);

    // Dancing golden wood shaving curls popping above the top arch
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      if (u > 0.65) continue;
      const p = scr(-3 + i * 3.5 + Math.sin(u * 9 + i) * 1.8, -1.5 + Math.cos(u * 7 + i) * 1.4, 19.5 + Math.sin(u / 0.65 * Math.PI) * 8.0);
      flecks.push([p[0], p[1], i % 2 === 0 ? SHAVE_A : SHAVE_B]);
      flecks.push([p[0] + 1, p[1] + 1, SHAVE_B]);
    }
  }

  function render(t) {
    prims = []; flecks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const f of flecks) put(f[0], f[1], f[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_pencil_sharpener_iso;
},
function(){
const tiled_moroccan_stool_iso = (() => {
  // モザイク天板の小さな丸椅子　12fps・48コマ（2:1 アイソメ立体）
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLINT = hx("#b8f0ff");
  const wood = ramp("#b46e38", 0.54);
  const woodDk = ramp("#824822", 0.52);
  const tileBlue = ramp("#2474d4", 0.42);
  const tileCyan = ramp("#42b8e8", 0.36);
  const tileNavy = ramp("#1a3876", 0.48);
  const tileWhite = ramp("#eef2fa", 0.28);
  const tileGold = ramp("#f4c438", 0.34);
  const sheenA = flat("#ffffff"), sheenB = flat("#b8eaff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    // Splayed cylindrical wooden leg between two 3D points
    strut(a, b, r, mat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / (r * 0.72)));
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          S.ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, mat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let shinePos = 0;
  function mosaicPat(x, y, z) {
    if (z < 12.2) return wood;
    const rad = Math.hypot(x, y);
    if (rad > 16.5) return wood;
    if (rad > 15.3) return tileNavy;
    // Glazed specular sweep across mosaic top
    const band = x - y * 0.6 - shinePos;
    if (band > -1.3 && band < 1.0) return sheenA;
    if (band >= 1.0 && band < 2.5) return sheenB;
    // 8-pointed Moroccan zellige star rosette
    const ang = Math.atan2(y, x);
    const oct = Math.abs(Math.cos(ang * 4));
    const star = Math.cos(ang * 4) * 2.0;
    if (rad < 3.4 + oct * 1.0) return rad < 1.6 ? tileWhite : tileGold;
    if (rad < 4.7 + oct * 1.2) return tileNavy;
    if (rad < 9.5 + star) {
      if (Math.abs(rad - (7.0 + star * 0.5)) < 0.65) return tileWhite;
      return Math.cos(ang * 8) > 0 ? tileCyan : tileBlue;
    }
    if (rad < 10.6 + star * 0.5) return tileWhite;
    if (rad < 14.8) {
      const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16) % 2;
      if (Math.abs(Math.sin(ang * 8)) < 0.14) return tileWhite;
      return seg === 0 ? tileBlue : (rad > 12.7 ? tileCyan : tileWhite);
    }
    return tileBlue;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    shinePos = -22 + ((t % N) / N) * 48;

    // 4 splayed wooden legs + lower cross-stretcher rungs
    const topPts = [[10.2, 10.2, 8.6], [-10.2, 10.2, 8.6], [-10.2, -10.2, 8.6], [10.2, -10.2, 8.6]];
    const botPts = [[14.4, 14.4, -16.8], [-14.4, 14.4, -16.8], [-14.4, -14.4, -16.8], [14.4, -14.4, -16.8]];
    const rungPts = [];
    for (let i = 0; i < 4; i++) {
      S.strut(topPts[i], botPts[i], 2.2, i === 2 ? woodDk : wood);
      rungPts.push([
        topPts[i][0] + (botPts[i][0] - topPts[i][0]) * 0.66,
        topPts[i][1] + (botPts[i][1] - topPts[i][1]) * 0.66,
        topPts[i][2] + (botPts[i][2] - topPts[i][2]) * 0.66
      ]);
    }
    for (let i = 0; i < 4; i++) {
      S.strut(rungPts[i], rungPts[(i + 1) % 4], 1.6, woodDk);
    }

    // Wooden seat apron ring + round glazed Moroccan mosaic disc
    S.cyl(0, 0, 5.2, 8.6, 14.8, 15.5, woodDk);
    S.cyl(0, 0, 8.4, 12.6, 19.1, 19.3, wood, mosaicPat);

    // Crisp glazed tile sparkles pulsing cleanly along the top face
    const tw1 = (t + 4) % 48;
    if (tw1 < 10) S.spark([-7, 5, 14.0], [0, 1, 2, 2, 1, 0, 0, 1, 1, 0][tw1], GLINT);
    const tw2 = (t + 26) % 48;
    if (tw2 < 9) S.spark([8, -4, 14.0], [0, 1, 2, 2, 1, 0, 1, 1, 0][tw2], WHITE);
    void ph;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return tiled_moroccan_stool_iso;
},
function(){
const tesla_plasma_globe_iso = (() => {
  // 紫の稲妻が走るプラズマ球　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [22, 18, 38] : [48, 16, 62], L = [245, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const GLASS_RIM = hx("#7c9fd4"), GLASS_HI = hx("#d4e8ff"), GLASS_SH = hx("#4e5a88");
  const ARC_CORE = hx("#f4ecff"), ARC_PINK = hx("#f06cff"), ARC_VIO = hx("#a458ff"), ARC_CYAN = hx("#8ee8ff");
  const LED_ON = hx("#68f2ff"), LED_OFF = hx("#38586e"), LED_PINK = hx("#ff68b8");

  const baseSlate = ramp("#484c66", 0.55, true);
  const baseDark = ramp("#303248", 0.50, true);
  const cavity = ramp("#16102c", 0.45, true);
  const stalk = ramp("#2c2642", 0.45, true);
  const coreOrb = ramp("#d868ff", 0.30);

  let prims = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  let LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < size - 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  function seg3D(a, b, cCore, cGlow) {
    const sa = scr(a[0], a[1], a[2]), sb = scr(b[0], b[1], b[2]);
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(sb[0] - sa[0]), Math.abs(sb[1] - sa[1]))));
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const x = Math.round(sa[0] + (sb[0] - sa[0]) * u);
      const y = Math.round(sa[1] + (sb[1] - sa[1]) * u);
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      // Draw only inside globe circle area
      const dx = x - OX, dy = y - (OY - 8.5);
      if (dx * dx + dy * dy > 18.8 * 18.8) continue;
      dots.push([x, y, cGlow, 1]);
      dots.push([x, y, cCore, 0]);
    }
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 4) * 0.4;
    const gcZ = 8.5, R = 19.6;

    // Dark tapered slate pedestal base
    S.cyl(0, 0, -24.5, -21.0, 14.5, 13.8, baseDark);
    S.cyl(0, 0, -21.0, -11.5, 13.4, 9.6, baseSlate);
    S.cyl(0, 0, -11.5, -8.5, 10.6, 10.6, baseDark);

    // Dark indigo inner glass cavity backdrop sphere (screen radius ~19.6)
    S.ell(0, 0, gcZ, 19.0, 19.0, 19.0, cavity, (x, y, z) => {
      const d = Math.hypot(x, y, z - gcZ);
      return d < 12.5 ? stalk : cavity;
    });

    // Subtle glass base indicator dots on front slope
    const ledA = scr(6.4, 9.0, -16.2);
    const ledB = scr(1.5, 11.2, -16.2);
    dots.push([Math.round(ledA[0]), Math.round(ledA[1]), Math.sin(ph * 2) > -0.2 ? LED_ON : LED_OFF, 0]);
    dots.push([Math.round(ledB[0]), Math.round(ledB[1]), Math.sin(ph * 3 + 1.5) > 0.1 ? LED_PINK : LED_OFF, 0]);

    // Central electrode stalk & glowing magenta core orb (rendered over globe cavity)
    const stalkBot = scr(0, 0, -8.5), stalkTop = scr(0, 0, gcZ);
    const sn = Math.ceil(Math.abs(stalkBot[1] - stalkTop[1]));
    for (let k = 0; k <= sn; k++) {
      const yy = Math.round(stalkTop[1] + (stalkBot[1] - stalkTop[1]) * (k / sn));
      dots.push([OX - 1, yy, hx("#36284c"), 0]);
      dots.push([OX, yy, hx("#54406e"), 0]);
      dots.push([OX + 1, yy, hx("#241836"), 0]);
    }

    // 6 true 3D branching electric plasma tendrils dancing inside the sphere
    const dirs = [
      [0.85, 0.25, 0.45],
      [-0.78, 0.32, 0.52],
      [0.12, 0.88, 0.46],
      [-0.28, -0.78, 0.55],
      [0.48, -0.45, 0.75],
      [-0.45, 0.65, -0.45]
    ];
    for (let i = 0; i < dirs.length; i++) {
      const d0 = dirs[i];
      const wobA = ph + i * 1.15;
      const yaw = Math.sin(wobA * 2) * 0.42;
      const pit = Math.cos(wobA) * 0.32;
      const tx = d0[0] * Math.cos(yaw) - d0[1] * Math.sin(yaw);
      const ty = d0[0] * Math.sin(yaw) + d0[1] * Math.cos(yaw);
      const tz = d0[2] + pit;
      const lenD = Math.hypot(tx, ty, tz) || 1;
      const ex = (tx / lenD) * (R - 2.2), ey = (ty / lenD) * (R - 2.2), ez = gcZ + (tz / lenD) * (R - 2.2);

      // Build jagged 5-segment harmonic plasma tendril from core to inner wall
      const pts = [[0, 0, gcZ]];
      for (let j = 1; j < 5; j++) {
        const u = j / 5;
        const jx = Math.sin(ph * 4 + j * 2.1 + i * 1.7) * 3.1;
        const jy = Math.cos(ph * 3 + j * 1.8 + i * 2.3) * 3.1;
        const jz = Math.sin(ph * 5 + j * 1.4 - i) * 2.8;
        pts.push([ex * u + jx, ey * u + jy, gcZ + (ez - gcZ) * u + jz]);
      }
      pts.push([ex, ey, ez]);
      const glow = i % 2 === 0 ? ARC_VIO : ARC_PINK;
      const core = i % 3 === 0 ? ARC_CYAN : ARC_CORE;
      for (let j = 0; j < pts.length - 1; j++) seg3D(pts[j], pts[j + 1], core, glow);
      // Small secondary fork halfway out
      if (i < 4) {
        const mid = pts[3];
        const fx = mid[0] + Math.sin(ph * 3 + i * 2) * 5.2;
        const fy = mid[1] + Math.cos(ph * 2 + i) * 5.2;
        const fz = mid[2] + 3.2;
        seg3D(mid, [fx, fy, fz], ARC_CYAN, ARC_PINK);
      }
      // Contact glow bloom spot on inner glass wall
      const tip = scr(ex, ey, ez);
      dots.push([Math.round(tip[0]), Math.round(tip[1]), ARC_PINK, 1]);
      dots.push([Math.round(tip[0]), Math.round(tip[1]), WHITE, 0]);
    }

    // Center glowing electrode orb bloom
    const cs = scr(0, 0, gcZ);
    const orbR = 4.0 + pulse;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > orbR + 0.5) continue;
        dots.push([Math.round(cs[0] + dx), Math.round(cs[1] + dy), d < 1.9 ? WHITE : d < 3.0 ? ARC_CORE : coreOrb[3], 0]);
      }
    }
    void coreOrb;
  }

  function render(t) {
    prims = []; dots = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Draw sparse delicate plasma glow pass first, then crisp 1px electric core pass
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      if (d[3] === 1 && (i % 4 === 0)) {
        put(d[0] - 1, d[1], d[2]); put(d[0] + 1, d[1], d[2]);
      } else if (d[3] === 1 && (i % 4 === 2)) {
        put(d[0], d[1] - 1, d[2]); put(d[0], d[1] + 1, d[2]);
      }
    }
    for (const d of dots) {
      if (d[3] === 0) put(d[0], d[1], d[2]);
    }

    // Translucent glass sphere edge shell & glossy curved specular crescent
    const gy = OY - 8.5, gr = 19.0;
    for (let a = 0; a < 180; a++) {
      const ang = (a / 180) * Math.PI * 2;
      const gx = OX + Math.cos(ang) * gr;
      const gy2 = gy + Math.sin(ang) * gr;
      if (gy2 > OY + 10.2) continue;
      const c = Math.cos(ang) < -0.1 && Math.sin(ang) < 0.2 ? GLASS_HI : Math.sin(ang) > 0.35 ? GLASS_SH : GLASS_RIM;
      put(gx, gy2, c);
      if (Math.cos(ang) < -0.25 && Math.sin(ang) < -0.1 && Math.sin(ang) > -0.82) {
        put(OX + Math.cos(ang) * (gr - 2.6), gy + Math.sin(ang) * (gr - 2.6), Math.sin(ang) < -0.35 ? WHITE : GLASS_HI);
      }
    }
    // Tiny specular dot lower-right glass reflection
    put(OX + 11, gy + 9, GLASS_HI);
    put(OX + 12, gy + 8, GLASS_RIM);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tesla_plasma_globe_iso;
},
function(){
const cast_iron_park_bench_iso = (() => {
  // 緑の鉄脚が優雅な公園ベンチ　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [20, 32, 34] : [50, 22, 36], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728");
  const iron = ramp("#234438", 0.56, true);
  const ironHi = ramp("#3b6b56", 0.48, true);
  const wood = ramp("#b46e34", 0.50);
  const woodLit = ramp("#cc8846", 0.46);
  const leaf = ramp("#f0a432", 0.40);
  const leafTip = ramp("#f8cf54", 0.30);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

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
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    }
  };

  let LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hlz = 0;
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
    hs = s; hlx = ox + s * dx; hlz = oz + s * dz;
    return true;
  }

  function slatPat(x, y, z) {
    if (Math.abs(x + 17) < 1.1 || Math.abs(x - 17) < 1.1) return ironHi;
    return Math.sin(x * 0.45 + z * 1.4) > 0.7 ? woodLit : wood;
  }

  function ironFrame(fx) {
    // Graceful curved front leg + scrolled foot
    S.chain([[fx, 10.5, -14.0], [fx, 8.2, -9.5], [fx, 7.6, -2.5], [fx, 8.6, 5.2]], 1.75, iron);
    // Graceful curved back leg curving smoothly up into backrest spine
    S.chain([[fx, -9.0, -14.0], [fx, -6.4, -7.5], [fx, -5.8, -1.5], [fx, -7.8, 7.5], [fx, -9.6, 14.5]], 1.75, iron);
    // Scrolled armrest connecting front post to backrest spine
    S.chain([[fx, 8.6, 5.2], [fx, 4.2, 6.2], [fx, -2.5, 5.8], [fx, -7.0, 5.2]], 1.55, ironHi);
    // Ornamental inner leg scroll brace
    S.chain([[fx, 7.6, -7.0], [fx, 1.5, -3.5], [fx, -5.8, -6.5]], 1.25, iron);
  }

  function build(t) {
    // Subtle decorative rear crest arch (matches 16bit green park bench!)
    S.chain([[-7.0, -9.8, 13.5], [-3.0, -10.2, 16.5], [3.0, -10.2, 16.5], [7.0, -9.8, 13.5]], 1.45, ironHi);

    // Graceful curved green-black cast iron side frames + central under-support
    ironFrame(-18.2);
    ironFrame(18.2);
    S.chain([[0, 6.8, -5.5], [0, 0, -3.2], [0, -6.2, -4.8]], 1.25, iron);

    // Four warm cedar wooden seat slats (with iron rivet studs at frame joints)
    S.grp(() => {
      for (let i = 0; i < 4; i++) {
        const sy = -4.2 + i * 3.9;
        const sz = -1.6 + (i === 3 ? -0.6 : i * 0.2);
        S.box(0, sy, sz, 21.8, 1.5, 0.95, i % 2 === 0 ? woodLit : wood, slatPat);
      }
    }, true);

    // Four angled wooden backrest slats
    S.rot(Rx(0.22), [0, -7.0, 4.0]);
    for (let i = 0; i < 4; i++) {
      const sz = 2.6 + i * 3.6;
      S.box(0, -7.8, sz, 21.8, 0.95, 1.4, i % 2 === 0 ? woodLit : wood, slatPat);
    }
    S.end();

    // Gentle golden autumn leaf drifting down from open sky onto front seat slat
    let lx, ly, lz, rotA;
    if (t < 28) {
      const u = t / 28;
      lx = 16 - u * 14 + Math.sin(u * Math.PI * 3) * 3.2;
      ly = 4 + Math.cos(u * Math.PI * 2) * 1.4;
      lz = 29 - u * 28.0;
      rotA = Math.sin(u * Math.PI * 3) * 0.7;
    } else if (t < 39) {
      lx = 2; ly = 4.2; lz = 0.6;
      rotA = 0.25;
    } else {
      const u = (t - 39) / 9;
      lx = 2 - u * 18;
      ly = 4.2 + Math.sin(u * Math.PI) * 2.2;
      lz = 0.6 + u * 28.0;
      rotA = u * 1.8;
    }
    S.rot(mul(Rz(rotA), Ry(0.35 + rotA * 0.5)), [lx, ly, lz]);
    S.ell(lx, ly, lz, 2.9, 1.4, 0.65, t < 28 || t > 38 ? leafTip : leaf);
    S.end();
    void hlx; void hlz;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, 0, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return cast_iron_park_bench_iso;
},
function(){
const coral_reef_sunbeams_iso = (() => {
  // 陽光が差し込む浅瀬のサンゴ礁　12fps・48コマ（2:1 アイソメ立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [22, 46, 78] : [54, 24, 52], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), BUBBLE = hx("#b8f4ff"), WATER_EDGE = hx("#8ee8ff");
  const sand = ramp("#ecd088", 0.36);
  const sandDk = ramp("#cc9e54", 0.42);
  const rock = ramp("#52486c", 0.52, true);
  const waterDeep = ramp("#2496c4", 0.38, true);
  const waterLight = ramp("#54cbe8", 0.24, true);
  const beamA = flat("#b2f6ff"), beamB = flat("#e0ffff");
  const pink = ramp("#ec6890", 0.42);
  const pinkTip = ramp("#ff9eb8", 0.30);
  const lav = ramp("#a484e6", 0.42);
  const orange = ramp("#e86c2c", 0.46);
  const orangeHi = ramp("#ff9e4a", 0.34);
  const kelp = ramp("#3ca86c", 0.44);
  const star = ramp("#f68c3c", 0.38);

  let prims = [], overlays = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    branch(a, b, r0, r1, mat) {
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.2));
      S.grp(() => {
        for (let i = 0; i <= n; i++) {
          const u = i / n, r = r0 + (r1 - r0) * u;
          S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      });
    }
  };

  let LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function line2D(a, b, c) {
    const n = Math.max(1, Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
    for (let k = 0; k <= n; k++) {
      overlays.push([Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c]);
    }
  }

  let wavePh = 0;
  function wallPat(x, y, z) {
    // Diagonal shimmering sunlight beam ribbons slanting down through shallow aqua water
    const beam = x - y * 0.4 + z * 0.55 + Math.sin(wavePh) * 2.5;
    if (z > 13.0) return beamA;
    if ((beam > -10 && beam < -5.8) || (beam > 1.5 && beam < 6.0) || (beam > 11.5 && beam < 14.5)) {
      return z > 4.0 ? beamB : beamA;
    }
    return z > 4.0 ? waterLight : waterDeep;
  }
  function sandPat(x, y, z) {
    if (z < -10.8) return rock;
    const ripple = Math.sin(x * 0.45 + y * 0.35 + wavePh * 0.5);
    return ripple > 0.6 ? sandDk : sand;
  }
  function brainPat(x, y, z) {
    return Math.sin((x - 6) * 1.4 + Math.cos((y - 2) * 1.2) * 1.4 + z * 0.8) > 0.35 ? orangeHi : orange;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    wavePh = ph;
    const sway = Math.sin(ph) * 1.3;
    const H = 15.5;

    // Seabed base: deep rock bottom + golden sunlit sand layer
    S.box(0, 0, -14.5, H, H, 2.2, rock);
    S.box(0, 0, -9.8, H, H, 2.8, sand, sandPat);

    // Translucent aqua water back cutaway walls (so interior 3D corals shine clearly!)
    S.grp(() => {
      S.box(-H + 0.8, 0, 4.0, 0.8, H, 11.5, waterLight, wallPat);
      S.box(0, -H + 0.8, 4.0, H, 0.8, 11.5, waterLight, wallPat);
    });

    // Pink branching staghorn coral on left seabed
    S.branch([-6.5, 4.5, -7.2], [-6.5, 4.5, 3.0], 2.3, 1.7, pink);
    S.branch([-6.5, 4.5, -2.5], [-10.8, 2.2, 5.2], 1.7, 1.2, pinkTip);
    S.branch([-6.5, 4.5, -0.5], [-2.5, 6.2, 6.8], 1.6, 1.15, pinkTip);
    S.branch([-6.5, 4.5, 2.5], [-8.0, 7.8, 9.2], 1.3, 1.0, pinkTip);

    // Lavender miniature coral in center-back
    S.branch([0.5, -6.5, -7.2], [0.5, -6.5, 0.8], 1.8, 1.3, lav);
    S.branch([0.5, -6.5, -2.2], [-3.2, -5.8, 3.6], 1.3, 0.95, lav);
    S.branch([0.5, -6.5, -1.8], [3.6, -5.2, 2.8], 1.25, 0.95, lav);

    // Grooved orange brain coral dome on right seabed
    S.ell(6.2, 2.2, -3.4, 5.6, 5.2, 4.6, orange, brainPat);

    // Tiny bright orange starfish resting on front sand + swaying green kelp sprigs
    S.ell(-2.0, 9.8, -6.8, 2.3, 2.0, 0.75, star);
    S.branch([10.5, -8.5, -7.2], [10.5 + sway, -8.5, 3.2], 1.1, 0.7, kelp);
    S.branch([-11.2, -8.8, -7.2], [-11.2 + sway * 0.8, -8.8, 1.8], 1.0, 0.65, kelp);

    // Front transparent water-block corner & top surface frame lines (subtle crisp aqua!)
    const cTopL = scr(-H, H, 15.5), cTopB = scr(-H, -H, 15.5), cTopR = scr(H, -H, 15.5), cTopF = scr(H, H, 15.5);
    const cBotF = scr(H, H, -7.2), cBotL = scr(-H, H, -7.2), cBotR = scr(H, -H, -7.2);
    line2D(cTopL, cTopB, WHITE);
    line2D(cTopB, cTopR, WHITE);
    line2D(cTopL, cTopF, BUBBLE);
    line2D(cTopF, cTopR, WATER_EDGE);
    line2D(cTopF, cBotF, WATER_EDGE);
    line2D(cTopL, cBotL, WATER_EDGE);
    line2D(cTopR, cBotR, WATER_EDGE);

    // Tiny rising air bubbles shimmering upward through sunbeams
    const bSeeds = [
      [-7.2, 4.0, -3.0, 0],
      [-4.8, 5.2, 0.0, 14],
      [6.2, 2.0, -1.0, 26],
      [0.8, -5.5, 1.0, 38],
      [-8.5, 2.0, 1.5, 8]
    ];
    for (let i = 0; i < bSeeds.length; i++) {
      const b = bSeeds[i];
      const u = ((t + b[3]) % N) / N;
      const p = scr(b[0] + Math.sin(u * Math.PI * 2 + i) * 1.4, b[1], b[2] + u * 16.5);
      overlays.push([p[0], p[1], WHITE]);
      if (i % 2 === 0 && u > 0.2 && u < 0.85) {
        overlays.push([p[0] + 1, p[1], BUBBLE]);
        overlays.push([p[0], p[1] + 1, BUBBLE]);
      }
    }
  }

  function render(t) {
    prims = []; overlays = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const o of overlays) put(o[0], o[1], o[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coral_reef_sunbeams_iso;
},
function(){
const straw_boater_ribbon_iso = (() => {
  // 赤いリボンのカンカン帽　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [54, 24, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe888");
  const straw = ramp("#edd07c", 0.46);
  const strawDk = ramp("#c69c46", 0.48);
  const strawLt = ramp("#f8e6a6", 0.34);
  const rib = ramp("#e6465c", 0.48);
  const ribDk = ramp("#b4243c", 0.52);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    ribbon(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.4));
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r * 0.65, r * 1.15, mat);
          }
        }
      }, true);
    }
  };

  let LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let shineAng = 0;
  function brimPat(x, y, z) {
    const r = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    if (r > 21.0) return strawDk;
    const braid = Math.sin(r * 2.5) * Math.cos(a * 16 + Math.floor(r * 0.8));
    if (Math.abs(a - shineAng) < 0.3 && r > 15 && r < 20.5) return strawLt;
    return braid > 0.35 ? strawDk : braid < -0.35 ? strawLt : straw;
  }
  function crownPat(x, y, z) {
    if (z > 10.6) {
      const r = Math.hypot(x, y);
      return Math.sin(r * 2.4) > 0.38 ? strawDk : strawLt;
    }
    const a = Math.atan2(y, x);
    return Math.sin(z * 2.3 + Math.sin(a * 14) * 0.7) > 0.4 ? strawDk : straw;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.8;
    shineAng = -0.5 + ph;
    const Mhat = mul(Rx(0.14), Ry(-0.08 + Math.sin(ph) * 0.04));

    S.rot(Mhat, [0, 0, 2.0], [0, 0, bob]);
    // Wide flat woven straw brim
    S.cyl(0, 0, -4.0, -1.0, 22.0, 21.8, straw, brimPat);
    // Flat-topped cylindrical boater crown
    S.cyl(0, 0, -1.0, 11.4, 13.6, 13.2, straw, crownPat);
    // Crisp crimson-red grosgrain ribbon band wrapping crown base
    S.cyl(0, 0, -1.1, 4.4, 14.3, 14.1, rib);

    // Sculpted 3D ribbon bow on the viewer-facing (+x, +y) corner
    S.grp(() => {
      S.ell(10.5, 10.2, 1.4, 2.6, 2.4, 2.6, ribDk);
      S.ell(7.0, 13.0, 1.8, 3.8, 1.8, 2.6, rib);
      S.ell(13.2, 6.8, 1.8, 1.8, 3.8, 2.6, rib);
    }, true);

    // Fluttering animated red ribbon tails waving smoothly in the breeze
    const w1 = Math.sin(ph * 2) * 2.2;
    const w2 = Math.cos(ph * 2 - 0.6) * 2.5;
    S.ribbon([
      [10.2, 10.8, 0.2],
      [12.0 + w1 * 0.4, 15.6, -1.6 + w1 * 0.3],
      [13.6 + w1, 21.6, -4.8 + w1 * 0.5]
    ], 1.5, rib);
    S.ribbon([
      [11.2, 9.8, 0.2],
      [16.2, 12.2 + w2 * 0.4, -1.8 + w2 * 0.3],
      [21.2 + w2 * 0.5, 15.0 + w2, -5.0 + w2 * 0.5]
    ], 1.45, ribDk);
    S.end();

    // Soft sunny twinkle glancing off the woven crown edge
    const tw = (t + 10) % 48;
    if (tw < 8) {
      const sp = scr(-8, -4, 12.0 + bob);
      sparks.push([sp[0], sp[1], [0, 1, 2, 2, 1, 1, 0, 0][tw], GOLD]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
return straw_boater_ribbon_iso;
},
function(){
const layered_iced_latte_iso = (() => {
  // 二層に分かれたアイスカフェラテ　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [42, 54, 88] : [48, 22, 34], L = [255, 252, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLASS_HI = hx("#d8f0ff"), GLASS_SH = hx("#7ba2cc");
  const glass = ramp("#a4c8e8", 0.44, true);
  const milk = ramp("#f4eee0", 0.30, true);
  const swirl = ramp("#c69262", 0.42);
  const espresso = ramp("#66341c", 0.52);
  const foam = ramp("#96603c", 0.34);
  const ice = ramp("#c6e8fc", 0.28, true);
  const strawRed = ramp("#e03c48", 0.46);
  const strawWht = ramp("#f4f6fc", 0.28, true);
  const holeDark = ramp("#301c28", 0.45, true);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], overlays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [OX + (w[0] - w[1]), OY + (w[0] + w[1]) * 0.5 - w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    }
  };

  let LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.14;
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

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && yi >= 2 && xi < size - 2 && yi < size - 2) buf[yi * size + xi] = c;
  }

  let wavePh = 0;
  function lattePat(x, y, z) {
    if (z > 10.6) return foam;
    const wave = Math.sin(Math.atan2(y, x) * 3 + wavePh) * 1.4 + Math.cos((x - y) * 0.35 - wavePh) * 0.9;
    const mid = -2.2 + wave;
    if (z < mid - 1.8) return milk;
    if (z < mid + 2.2) return swirl;
    return espresso;
  }
  function strawPat(x, y, z) {
    const a = Math.atan2(y, x);
    return Math.sin(z * 0.85 + a * 2) > 0 ? strawRed : strawWht;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    wavePh = ph;
    const bob = Math.sin(ph * 2) * 0.7;

    // Thick clear glass puck bottom & upper translucent collar rim (scaled ~10% larger for 81% occ!)
    S.cyl(0, 0, -21.5, -17.2, 12.6, 13.0, glass);
    S.tube(0, 0, 13.0, 18.0, 15.8, 16.4, 1.6, 11.8, glass);

    // Two-layer stratified iced latte liquid volume
    S.cyl(0, 0, -17.4, 12.8, 12.4, 15.2, espresso, lattePat);

    // Three floating translucent-styled 3D ice cubes bobbing near the meniscus
    const cubes = [
      [-5.6, 4.6, 12.0 + bob, 0.25, 0.35],
      [5.2, 4.2, 12.4 - bob * 0.8, -0.30, 0.55],
      [-0.5, -5.4, 12.8 + bob * 0.5, 0.18, -0.35]
    ];
    for (const c of cubes) {
      S.rot(mul(Rz(c[4]), Rx(c[3])), [c[0], c[1], c[2]]);
      S.box(c[0], c[1], c[2], 3.6, 3.6, 3.1, ice);
      S.end();
    }

    // Tilted red-and-white diagonal candy-striped straw piercing espresso surface
    S.rot(mul(Rz(0.2), Ry(0.22)), [1.2, -1.2, 12.0]);
    S.cyl(1.2, -1.2, 11.5, 31.8, 2.35, 2.35, strawRed, strawPat);
    S.cyl(1.2, -1.2, 31.3, 32.2, 1.6, 1.6, holeDark);
    S.end();

    // Crisp glass outer vertical specular highlights & front rim / base reflection arcs
    for (let z = -17; z <= 16; z++) {
      const q = (z + 17) / 33;
      const r = 12.6 + q * 3.4;
      const pL = scr(-r * 0.45, r * 0.89, z);
      const pR = scr(r * 0.90, -r * 0.42, z);
      if (z < 11) {
        overlays.push([pL[0], pL[1], WHITE]);
        overlays.push([pL[0] + 1, pL[1], GLASS_HI]);
      }
      if (z > -14 && z < 10) overlays.push([pR[0], pR[1], GLASS_SH]);
    }
    for (let a = -0.35; a <= 1.9; a += 0.08) {
      const pr = scr(Math.cos(a) * 16.0, Math.sin(a) * 16.0, 17.6);
      overlays.push([pr[0], pr[1], a < 1.2 ? WHITE : GLASS_HI]);
      const pb = scr(Math.cos(a) * 12.6, Math.sin(a) * 12.6, -18.5);
      overlays.push([pb[0], pb[1], GLASS_HI]);
    }
    const g1 = scr(-4, 13, 6);
    if ((t + 8) % 48 < 10) {
      overlays.push([g1[0], g1[1], WHITE]);
      overlays.push([g1[0] - 1, g1[1], GLASS_HI]);
      overlays.push([g1[0] + 1, g1[1], GLASS_HI]);
    }
  }

  function render(t) {
    prims = []; overlays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const o of overlays) put(o[0], o[1], o[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return layered_iced_latte_iso;
}
]);
