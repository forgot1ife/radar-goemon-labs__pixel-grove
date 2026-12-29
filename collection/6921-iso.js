window.pixelBatch("6921-iso",[
function(){
const wooden_spoke_shave_iso = (() => {
  // 曲面を削る両手持ちの南京かんな　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");
  const oak = ramp("#b8753e", 0.52), oakDark = ramp("#8b5026", 0.55), oakCut = ramp("#e8bf84", 0.36);
  const redGrip = ramp("#dc3b42", 0.54), steel = ramp("#9eaec2", 0.48), steelEdge = ramp("#dce6f2", 0.35);
  const brass = ramp("#e6b647", 0.46), curl = ramp("#f5e8c8", 0.28), curlEdge = ramp("#d8b078", 0.4);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const pull = Math.sin(phase) * 5.2; // Forward/back draw along the curved rail

    // Curved oak workpiece rail (running along local X, arched up in middle)
    const woodPat = (x, y, z, nz) => {
      if (nz > 0.55 && x < pull + 3 && x > -16) return oakCut;
      return ((Math.sin(y * 1.4 + x * 0.25) > 0.55) ? oakDark : oak);
    };
    grp(() => {
      for (let i = -3; i <= 3; i++) {
        const y0 = i * 5.2;
        const arch = Math.cos(i * 0.34) * 3.8;
        const tilt = Math.sin(i * 0.34) * 0.2;
        rot(Rx(-tilt), [0, y0, arch - 8.5]);
        box(0, y0, arch - 8.5, 4.6, 3.2, 3.4, oak, woodPat);
      }
      end();
    });

    // Sliding spokeshave tool riding on the curved wood surface
    const shZ = Math.cos(pull * 0.065) * 3.8 - 2.0;
    const shPitch = Math.sin(pull * 0.065) * 0.14;
    rot(mul(Rz(-0.18), Rx(-shPitch)), [0, pull, shZ], [0, 0, 0]);

    // Central cast-iron throat body
    grp(() => {
      box(0, pull, shZ + 1.5, 7.2, 5.2, 3.0, steel, (x, y, z) => (Math.abs(x) < 4.5 && y > pull - 2 && y < pull + 2 && z > shZ + 3.2) ? steelEdge : steel);
      box(0, pull + 0.5, shZ + 4.8, 4.8, 3.2, 2.2, steel, null);
      // Angled bright steel cutting iron rising from throat mouth
      rot(mul(Rz(-0.18), Rx(0.45)), [0, pull - 0.5, shZ + 5.8]);
      box(0, pull - 0.5, shZ + 7.2, 4.4, 0.85, 4.2, steelEdge, null);
      // Brass cap iron + thumbscrew knobs
      rot(mul(Rz(-0.18), Rx(-shPitch)), [0, pull, shZ]);
      cyl(-3.8, pull + 2.2, shZ + 4.2, shZ + 8.6, 1.9, 1.9, brass, null);
      cyl(3.8, pull + 2.2, shZ + 4.2, shZ + 8.6, 1.9, 1.9, brass, null);
      ell(-3.8, pull + 2.2, shZ + 8.9, 2.3, 2.3, 1.3, brass, null);
      ell(3.8, pull + 2.2, shZ + 8.9, 2.3, 2.3, 1.3, brass, null);
    }, true);

    // Ergonomic winged red wooden handles flanking left & right
    for (const s of [-1, 1]) {
      grp(() => {
        for (let i = 0; i < 6; i++) {
          const u = i / 5;
          const hx = s * (6.8 + u * 16.5);
          const hy = pull - u * u * 3.8;
          const hz = shZ + 2.6 + Math.sin(u * Math.PI * 0.9) * 3.2;
          const rad = 2.6 + Math.sin(u * Math.PI) * 1.1;
          ell(hx, hy, hz, rad + 0.6, rad, rad * 0.88, redGrip, null);
        }
      }, true);
    }
    end();

    // Animated curled ivory wood shaving ribbon unfurling smoothly from throat
    const curlGrow = 0.72 + 0.28 * Math.sin(phase - 0.6);
    const curlBaseY = pull - 0.6;
    const curlBaseZ = shZ + 6.4;
    grp(() => {
      for (let i = 0; i < 12; i++) {
        const u = i / 11;
        const ang = u * Math.PI * 2.15 + phase * 0.6;
        const rad = (5.2 - u * 2.7) * curlGrow;
        const lx = Math.sin(u * 2.6) * 2.2;
        const ly = curlBaseY + Math.cos(ang) * rad * 0.75 - u * 2.2;
        const lz = curlBaseZ + u * 13.5 * curlGrow + Math.sin(ang) * rad * 0.62;
        ell(lx, ly, lz, 2.6 - u * 0.7, 1.4, 1.2, i % 3 === 0 ? curlEdge : curl, null);
      }
    }, true);

    // Two tiny flying wood dust chips
    for (let j = 0; j < 2; j++) {
      const f = ((t + j * 24) % N) / N;
      const dx = (j === 0 ? -1 : 1) * (4 + f * 9);
      const dy = curlBaseY + f * 5;
      const dz = curlBaseZ + 3 + Math.sin(f * Math.PI) * 10;
      ell(dx, dy, dz, 1.3, 1.0, 0.9, oakCut, null);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_spoke_shave_iso;
},
function(){
const street_umbrella_share_box_iso = (() => {
  // 街角の貸し傘シェアボックス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.91;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const blue = ramp("#2c7ee0", 0.52), navy = ramp("#1d458a", 0.56), recess = ramp("#182542", 0.55);
  const steel = ramp("#b4c2d8", 0.45), iconW = flat("#edf6ff");
  const ledOff = ramp("#2f6346", 0.55), ledOn = flat("#57ff93"), ledGlow = hx("#8effb8");
  const umbColors = [
    ramp("#9b62e8", 0.5),
    ramp("#f05a9a", 0.5),
    ramp("#f5d040", 0.44),
    ramp("#3bc7b2", 0.48),
    ramp("#f78639", 0.5)
  ];
  const handle = ramp("#7d4f2d", 0.55);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], e: [a, b, c], far: cx + a + cy + b + cz + c, r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 10) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][t], c]); }
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const popRaw = Math.max(0, Math.sin(phase - 0.5));
    const pop = Math.pow(popRaw, 1.35);
    const active = pop > 0.25;

    // Draw front-to-back so depth early-out skips occluded interior pixels!
    // Top marquee header box with tiny umbrella glyph & status LED
    const headPat = (x, y, z) => {
      if (y > 9.6) {
        const dx = x + 3.5, dz = z - 40.6;
        if (dz >= 0.4 && dz < 3.6 && dx * dx + dz * dz * 1.45 < 16.5) return iconW;
        if (Math.abs(dx) < 0.75 && dz > -3.2 && dz <= 0.6) return iconW;
        if (x > 8.2 && x < 12.6 && z > 38.6 && z < 42.6) return active ? ledOn : ledOff;
      }
      return blue;
    };
    box(0, 0.5, 40.4, 18.5, 10.8, 4.8, blue, headPat);
    if (active) {
      ell(10.4, 11.4, 40.6, 2.0, 1.3, 2.0, ledOn, () => ledOn);
      tw(t, 12, [10.4, 12.5, 42.0], ledGlow);
      tw(t, 20, [0, 2.2, 46.5], hx("#ffe86e"));
    }

    // Lower front lip rail holding umbrella tips inside
    box(0, 8.8, 9.2, 18.0, 2.0, 4.4, blue, (x, y, z) => (y > 9.8 && z > 10.2 && z < 11.4) ? steel : blue);
    box(16.2, 0.5, 23.0, 2.2, 10.5, 19.5, blue, null);
    box(0, 0, 2.5, 19.5, 12.0, 2.5, navy, null);
    box(0, 2.0, 5.4, 14.5, 6.2, 0.8, steel, null);

    // Five colorful folded umbrellas lined up inside the stand
    for (let i = 4; i >= 0; i--) {
      const ux = -10.8 + i * 5.4;
      const dz = i === 2 ? pop * 11.5 : Math.sin(phase + i * 1.1) * 0.4;
      const um = umbColors[i];
      grp(() => {
        cyl(ux, 1.8, 6.2 + dz, 8.8 + dz, 0.8, 1.2, steel, null);
        cyl(ux, 1.8, 8.8 + dz, 25.4 + dz, 1.8, 2.4, um, null);
        cyl(ux, 1.8, 17.5 + dz, 19.2 + dz, 2.35, 2.35, steel, null);
        cyl(ux, 1.8, 25.4 + dz, 29.8 + dz, 1.2, 1.2, handle, null);
        ell(ux, 1.8, 30.8 + dz, 2.3, 1.5, 2.0, handle, null);
      }, true);
    }

    // Left wall, recessed interior backplate, back wall (drawn last so front occludes them)
    box(-16.2, 0.5, 23.0, 2.2, 10.5, 19.5, blue, null);
    box(0, -5.2, 21.0, 14.0, 0.8, 15.8, recess, null);
    box(0, -8.5, 23.0, 18.0, 2.8, 19.5, blue, null);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.k === 0 && p.e) {
        const c = p.c, e = p.e;
        const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]);
        const hx = K * (e[0] + e[1]) + 1, hy = K * ((e[0] + e[1]) * 0.5 + e[2]) + 1;
        xa = Math.max(3, Math.floor(bx - hx)); xb = Math.min(size - 4, Math.ceil(bx + hx));
        ya = Math.max(3, Math.floor(by - hy)); yb = Math.min(size - 4, Math.ceil(by + hy));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(3, Math.floor(bx - rx)); xb = Math.min(size - 4, Math.ceil(bx + rx));
        ya = Math.max(3, Math.floor(by - ry)); yb = Math.min(size - 4, Math.ceil(by + ry));
      }
      const far = p.far !== undefined ? p.far : (p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
return street_umbrella_share_box_iso;
},
function(){
const terracotta_roof_clay_iso = (() => {
  // 素焼き赤土のカーブ瓦パーツ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 45, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");
  const clay = ramp("#d96c3e", 0.52), clayWarm = ramp("#e88652", 0.45), clayDark = ramp("#a14228", 0.58);
  const sunHi = flat("#ffd59e"), sunMid = flat("#f5a66e");
  const batten = ramp("#8b5632", 0.55);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function xpr(x0, x1, pts, mat, pat) {
    const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
    const allPts = pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]]));
    const [c, r] = bounds(allPts);
    const pl = polyPlanes(pts, 2).concat(cap).flat();
    // Pre-normalize planes once
    const wPts = allPts.map(p => world(p[0], p[1], p[2]));
    let sxa = 1e9, sxb = -1e9, sya = 1e9, syb = -1e9;
    for (const w of wPts) {
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < sxa) sxa = sx; if (sx > sxb) sxb = sx;
      if (sy < sya) sya = sy; if (sy > syb) syb = sy;
    }
    prims.push({ k: 0, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(c[0], c[1], c[2]), pl, aabb: [sxa - 1, sxb + 1, sya - 1, syb + 1], c, r, mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const cc = [cx, cy, cz];
    let sxa = 1e9, sxb = -1e9, sya = 1e9, syb = -1e9;
    for (const dx of [-a, a]) for (const dy of [-b, b]) for (const dz of [-c, c]) {
      const w = world(cx + dx, cy + dy, cz + dz);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < sxa) sxa = sx; if (sx > sxb) sxb = sx;
      if (sy < sya) sya = sy; if (sy > syb) syb = sy;
    }
    prims.push({ k: 0, M: curM, t: curT, id: gid || ++nid, s: strong, bc: world(cx, cy, cz), pl, aabb: [sxa - 1, sxb + 1, sya - 1, syb + 1], c: cc, r: Math.hypot(a, b, c), mat, pat: null });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  // Curved hollow terracotta half-cylinder barrel tile composed of smooth thick arch segments
  function barrelTile(x0, x1, cy, cz, rIn, rOut, matPat, tiltAngle, xShift) {
    const segs = 8;
    rot(Ry(tiltAngle), [0, cy, cz], [xShift, 0, 0]);
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a0 = Math.PI - (i / segs) * Math.PI;
        const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
        const p0 = [cy + Math.cos(a0) * rOut, cz + Math.sin(a0) * rOut];
        const p1 = [cy + Math.cos(a1) * rOut, cz + Math.sin(a1) * rOut];
        const p2 = [cy + Math.cos(a1) * rIn, cz + Math.sin(a1) * rIn];
        const p3 = [cy + Math.cos(a0) * rIn, cz + Math.sin(a0) * rIn];
        // Ensure CCW order in yz plane
        xpr(x0, x1, [p0, p3, p2, p1], clay, matPat);
      }
    }, true);
    curM = null; curT = null;
  }

    // Build static geometry once outside render loop (only light band shifts!)
  let staticPrims = null;
  function ensurePrims() {
    if (staticPrims) return staticPrims;
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    // Supporting wooden roof battens beneath the tiles
    rot(Ry(0.18), [0, 0, -4]);
    grp(() => {
      box(-10.0, 0, -8.5, 2.2, 22.0, 1.8, batten);
      box(10.0, 0, -8.5, 2.2, 22.0, 1.8, batten);
    });
    curM = null; curT = null;
    // Lower front terracotta barrel tile
    barrelTile(-10.5, 16.5, 2.0, -7.2, 9.8, 13.0, true, 0.22, 2.0);
    // Upper overlapping terracotta barrel tile nestled slightly higher behind
    barrelTile(-15.5, 9.5, -1.2, -1.8, 10.6, 14.0, true, 0.22, -4.5);
    staticPrims = prims;
    return staticPrims;
  }

  function build(t) {
    const band = (t / N) * 58 - 22;
    const list = ensurePrims();
    return { list, band };
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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

  function render(t) {
    const { list, band } = build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of list) {
      const xa = Math.max(3, Math.floor(p.aabb[0])), xb = Math.min(size - 4, Math.ceil(p.aabb[1]));
      const ya = Math.max(3, Math.floor(p.aabb[2])), yb = Math.min(size - 4, Math.ceil(p.aabb[3]));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) {
            const dist = Math.abs((hlx * 0.55 + hly * 0.72 + hlz * 0.15) - band);
            if (hlz > 0.5 && dist < 2.2) r = sunHi;
            else if (hlz > 0.5 && dist < 5.0) r = sunMid;
            else {
              const grain = Math.sin(hlx * 1.1) * Math.cos(hly * 1.7 + hlz * 1.2);
              r = grain > 0.78 ? clayDark : (grain < -0.68 ? clayWarm : clay);
            }
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return terracotta_roof_clay_iso;
},
function(){
const oyster_drying_shack_iso = (() => {
  // 貝殻が吊るされた海辺の牡蠣小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const blueWall = ramp("#5886b0", 0.52), blueSeam = ramp("#385d80", 0.55);
  const roof = ramp("#3f5973", 0.54), roofDark = ramp("#2b3e52", 0.58), ridge = ramp("#647e99", 0.46);
  const wood = ramp("#96633c", 0.52), woodDark = ramp("#633f26", 0.56);
  const stone = ramp("#928c9c", 0.52), brick = ramp("#b86b4b", 0.5);
  const shell = ramp("#f4f0e8", 0.34), cord = ramp("#d9c298", 0.45);
  const winGlow = flat("#ffd96e"), winFrame = ramp("#e8e0d0", 0.38);
  const basket = ramp("#c48f50", 0.5);

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
    const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
    add(0, { pl: polyPlanes(pts, 2).concat(cap).flat(), c, r, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    // Weathered timber coastal deck base
    box(0, 0, 1.5, 19.5, 17.5, 1.5, wood, (x, y) => ((Math.floor(x + 20) % 4 === 0) ? woodDark : wood));

    // Main weathered blue wood-plank shack walls
    const wallPat = (x, y, z) => {
      // Glowing coastal pane on left-front (+y) wall
      if (y > 12.2 && x > -9.2 && x < -1.8 && z > 8.6 && z < 16.0) {
        if (Math.abs(x + 5.5) < 0.6 || Math.abs(z - 12.3) < 0.6) return winFrame;
        return winGlow;
      }
      // Cozy plank door on right-front (+x) wall
      if (x > 13.6 && y > -4.8 && y < 3.6 && z > 3.2 && z < 16.5) {
        if (Math.abs(y + 0.6) < 0.45 || Math.floor(z) % 4 === 0 && z < 15.8) return woodDark;
        return wood;
      }
      // Horizontal plank lines
      if (Math.abs(z - Math.round(z / 3.2) * 3.2) < 0.35) return blueSeam;
      return blueWall;
    };
    box(0, 0, 11.4, 14.0, 12.6, 8.4, blueWall, wallPat);

    // Gable wall attic triangle (under pitched roof ridge along x axis)
    xpr(-14.0, 14.0, [[-12.6, 19.8], [12.6, 19.8], [0, 31.8]], blueWall, (x, y, z) => {
      if (Math.abs(z - Math.round(z / 3.2) * 3.2) < 0.35) return blueSeam;
      return blueWall;
    });

    // Corner vertical timber trims
    for (const sx of [-13.7, 13.7]) for (const sy of [-12.3, 12.3]) {
      box(sx, sy, 11.4, 1.0, 1.0, 8.6, woodDark, null);
    }

    // Pitched shingle gable roof (two overhanging slopes)
    const roofPat = (x, y, z) => {
      const row = Math.floor((z - 17) / 2.6);
      if (Math.abs((z - 17) - row * 2.6) < 0.45) return roofDark;
      if (Math.abs(x - (Math.floor(x / 3.4) * 3.4 + (row % 2) * 1.7)) < 0.38) return roofDark;
      return roof;
    };
    // Back slope & front slope with clean eaves overhang
    xpr(-16.5, 16.5, [[-16.2, 18.0], [-16.2, 19.6], [0, 33.8], [0, 32.0]], roof, roofPat);
    xpr(-16.5, 16.5, [[0, 32.0], [0, 33.8], [16.2, 19.6], [16.2, 18.0]], roof, roofPat);
    // Ridge beam cap
    box(0, 0, 33.6, 16.8, 1.6, 1.1, ridge, null);

    // Stone chimney rising at back-left roof
    grp(() => {
      box(-9.2, -5.2, 31.2, 3.2, 3.0, 7.6, stone, (x, y, z) => (Math.floor(z * 0.65) % 2 === 0 && (Math.floor(x + y) % 3 === 0)) ? brick : stone);
      box(-9.2, -5.2, 38.8, 3.8, 3.6, 1.1, stone, null);
    }, true);

    // Basket of fresh white oysters sitting outside right-front corner
    grp(() => {
      box(16.6, 8.8, 5.2, 2.8, 2.8, 2.2, basket, null);
      ell(16.6, 8.8, 7.6, 2.2, 2.2, 1.3, shell, null);
      ell(15.6, 9.6, 8.2, 1.2, 1.0, 0.8, shell, null);
      ell(17.5, 8.2, 8.2, 1.1, 1.1, 0.8, shell, null);
    }, true);

    // Hanging white oyster shell garlands swaying gently under front eaves (parted at pane!)
    for (let i = 0; i < 6; i++) {
      if (i === 1 || i === 2) continue;
      const sx = -12.8 + i * 5.0;
      const sway = Math.sin(a + i * 0.72) * 1.15;
      grp(() => {
        for (let k = 0; k < 3; k++) {
          const z = 16.4 - k * 2.7;
          const dx = sway * (k + 1) * 0.35;
          ell(sx + dx, 14.5 + (k % 2) * 0.3, z, 1.35, 0.9, 1.15, k === 0 ? cord : shell, null);
        }
      }, true);
    }

    // Aromatic white smoke curling up from chimney
    steam([-9.2, -5.2, 41.0], 14, t, 0);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.k === 0 && p.e) {
        const c = p.c, e = p.e;
        const bx = OX + K * (c[0] - c[1]), by = OY + K * ((c[0] + c[1]) * 0.5 - c[2]);
        const hx = K * (e[0] + e[1]) + 1, hy = K * ((e[0] + e[1]) * 0.5 + e[2]) + 1;
        xa = Math.max(3, Math.floor(bx - hx)); xb = Math.min(size - 4, Math.ceil(bx + hx));
        ya = Math.max(3, Math.floor(by - hy)); yb = Math.min(size - 4, Math.ceil(by + hy));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(3, Math.floor(bx - rx)); xb = Math.min(size - 4, Math.ceil(bx + rx));
        ya = Math.max(3, Math.floor(by - ry)); yb = Math.min(size - 4, Math.ceil(by + ry));
      }
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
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
return oyster_drying_shack_iso;
},
function(){
const amber_pollen_swirl_fx_iso = (() => {
  // 黄金の花粉が舞う森の癒やし風　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), oid = new Int16Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 62;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
  const OUT = hx("#251728");
  const GOLD = [hx("#b8751e"), hx("#f0b82e"), hx("#ffe46b"), hx("#fff9c7")];
  const GREEN = [hx("#1d6e42"), hx("#38ad5e"), hx("#7de688"), hx("#d6ffba")];
  const BREEZE = [hx("#66ab92"), hx("#a6edd2"), hx("#ebfff6")];
  const WHITE = hx("#ffffff");

  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z, x + y + z * 0.25]; }
  function disc(sx, sy, sz, r, c, id) {
    const cx = Math.round(sx), cy = Math.round(sy), rr = r * r;
    const rad = Math.ceil(r);
    for (let dy = -rad; dy <= rad; dy++) {
      const y = cy + dy;
      if (y < 4 || y >= size - 4) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy > rr + 0.15) continue;
        const x = cx + dx;
        if (x < 4 || x >= size - 4) continue;
        const i = y * size + x;
        if (sz > dep[i]) {
          dep[i] = sz;
          oid[i] = id;
          col[i] = c;
        }
      }
    }
  }
  function orb(x, y, z, r, ramp, id) {
    const p = iso(x, y, z);
    const cx = Math.round(p[0]), cy = Math.round(p[1]), rad = Math.ceil(r);
    for (let dy = -rad; dy <= rad; dy++) {
      const py = cy + dy;
      if (py < 4 || py >= size - 4) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r + 0.2) continue;
        const px0 = cx + dx;
        if (px0 < 4 || px0 >= size - 4) continue;
        const i = py * size + px0;
        if (p[2] > dep[i]) {
          dep[i] = p[2];
          oid[i] = id;
          const u = dx / r, v = dy / r;
          col[i] = (u + v < -0.55) ? ramp[3] : (u + v < 0.2) ? ramp[2] : (u + v < 0.72) ? ramp[1] : ramp[0];
        }
      }
    }
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function spark(x, y, z, r, c) {
    const p = iso(x, y, z);
    const cx = Math.round(p[0]), cy = Math.round(p[1]);
    put(cx, cy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(cx - k, cy, cc); put(cx + k, cy, cc); put(cx, cy - k, cc); put(cx, cy + k, cc);
    }
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const H = 43;

    // Two intertwined ascending 3D wind ribbons (young green + warm breeze)
    for (let s = 0; s < 2; s++) {
      const off = s * Math.PI;
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const z = 3 + u * H;
        const env = Math.sin(u * Math.PI * 0.92 + 0.08);
        const rad = 9.0 + env * 6.8 + Math.sin(u * 4 + phase) * 0.9;
        const ang = u * Math.PI * 4.2 + phase + off;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        const p = iso(x, y, z);
        const thick = s === 0 ? (1.1 + env * 1.45) : (0.95 + env * 1.15);
        const front = (x + y) > 0;
        const ramp = s === 0 ? GREEN : GOLD;
        const tone = front ? (Math.sin(u * 14 - phase) > 0.35 ? ramp[3] : ramp[2]) : ramp[1];
        disc(p[0], p[1], p[2], thick, tone, s + 1);
      }
    }

    // Thin inner fresh breeze ribbon trailing behind
    for (let i = 0; i <= 64; i++) {
      const u = i / 64;
      const z = 6 + u * (H - 4);
      const rad = 6.0 + Math.sin(u * Math.PI) * 6.2;
      const ang = u * Math.PI * 3.8 + phase + Math.PI * 0.55;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      const p = iso(x, y, z);
      const c = (x + y) > 0 ? BREEZE[2] : BREEZE[1];
      disc(p[0], p[1], p[2] - 0.5, 0.8 + Math.sin(u * Math.PI) * 0.55, c, 3);
    }

    // Ascending glowing amber & green pollen orbs orbiting the helix
    for (let k = 0; k < 10; k++) {
      const u = ((k / 10) + (t / N)) % 1;
      const z = 3 + u * (H + 1);
      const env = Math.sin(u * Math.PI);
      const rad = 9.5 + env * 7.8;
      const ang = u * Math.PI * 4.5 + phase * 1.0 + k * 2.1;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      const r = 1.45 + env * 1.2;
      orb(x, y, z, r, k % 3 === 0 ? GREEN : GOLD, 10 + k);
    }

    // Twinkling pollen sparkles rising along the outer vortex
    const sPts = [
      [0.2, 0.5, 2], [0.55, 2.6, 2], [0.82, 4.1, 2], [0.35, 5.2, 2]
    ];
    for (let j = 0; j < sPts.length; j++) {
      const u = (sPts[j][0] + t / N) % 1;
      const z = 5 + u * (H - 3);
      const rad = 12.2 + Math.sin(u * Math.PI) * 5.2;
      const ang = sPts[j][1] + phase;
      const rr = ((t + j * 12) % 24) < 12 ? 2 : 1;
      spark(Math.cos(ang) * rad, Math.sin(ang) * rad, z, rr, j % 2 === 0 ? GOLD[2] : GREEN[2]);
    }
  }

  function render(t) {
    col.fill(0); oid.fill(0); buf.fill(0); dep.fill(-1e9);
    build(t);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          buf[i] = col[i];
          continue;
        }
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) {
          buf[i] = OUT;
        }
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
return amber_pollen_swirl_fx_iso;
},
function(){
const picture_frame_aspect_ui_iso = (() => {
  // 縦横比を切り替える比率枠UI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");
  const blue = ramp("#3382e6", 0.5), bevel = ramp("#7cc0ff", 0.35), screenBg = ramp("#162c54", 0.45);
  const grid = ramp("#244880", 0.45), dashW = flat("#f5fbff"), cornerC = flat("#7ef0ff"), sparkC = hx("#ffe86e"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c]); }
  }

  function build(t) {
    // Smooth eased morph between tall portrait inner crop and wide landscape inner crop
    const wave = 0.5 - 0.5 * Math.cos((t / N) * Math.PI * 2);
    const e = wave < 0.5 ? 2 * wave * wave : 1 - Math.pow(-2 * wave + 2, 2) / 2;
    const hw = 10.5 + e * 10.0; // inner crop half width along X
    const hh = 12.2 - e * 4.5;  // inner crop half height along Z

    // Outer 3D beveled chunky blue UI slab facing front-left (+Y)
    const outerPat = (x, y, z) => {
      if (y > 4.2 && z > 15.8 && Math.abs(x) < 23.0) return bevel;
      return blue;
    };
    box(0, 0, 0, 26.5, 5.2, 18.0, blue, outerPat);

    // Subtle protruding frame lips around front border for strong 3D UI bevel look
    const screenPat = (x, y, z) => {
      if (y < 5.3) return blue;
      const ax = Math.abs(x), az = Math.abs(z);
      // Corner L-brackets in crisp cyan
      const inCornerX = ax >= hw - 1.2 && ax <= hw + 1.2;
      const inCornerZ = az >= hh - 1.2 && az <= hh + 1.2;
      if ((inCornerX && az >= hh - 4.8 && az <= hh + 1.2) || (inCornerZ && ax >= hw - 4.8 && ax <= hw + 1.2)) {
        return cornerC;
      }
      // Crisp animated white dashed inner aspect border
      const onVert = Math.abs(ax - hw) < 0.85 && az <= hh;
      const onHorz = Math.abs(az - hh) < 0.85 && ax <= hw;
      if (onVert && (Math.floor((z + 20) * 0.45) % 2 === 0)) return dashW;
      if (onHorz && (Math.floor((x + 30) * 0.45) % 2 === 0)) return dashW;
      // Subtle center crosshairs
      if ((ax < 0.6 && az < 2.2) || (az < 0.6 && ax < 2.2)) return cornerC;
      // Faint architectural grid lines
      if (Math.abs(x - Math.round(x / 6) * 6) < 0.4 || Math.abs(z - Math.round(z / 6) * 6) < 0.4) return grid;
      return screenBg;
    };
    // Recessed screen glass set cleanly inside the blue bevel
    box(0, 2.2, 0, 22.8, 3.6, 14.2, screenBg, screenPat);
    // Tiny top blue camera-notch tab Accent
    box(0, 3.2, 16.2, 6.2, 2.4, 1.3, bevel, null);
    // Bottom indicator bar accent
    box(0, 4.4, -16.1, 8.0, 1.2, 0.8, bevel, null);

    // Corner sparkles celebrating ratio snap
    tw(t, 0, [hw, 6.4, hh], sparkC);
    tw(t, 24, [-hw, 6.4, -hh], sparkC);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5) { c = lin[j]; break; }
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
return picture_frame_aspect_ui_iso;
},
function(){
const calligraphy_seal_carver_iso = (() => {
  // 赤い印石を彫る篆刻職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DUST = hx("#f6f0ea"), DUSTL = hx("#bfb0a8");
  const wood = ramp("#8b5630", 0.55), woodDark = ramp("#5b351e", 0.58), pad = ramp("#b58958", 0.45);
  const skin = ramp("#f7c4a6", 0.4), hair = ramp("#3b344d", 0.56);
  const shirt = ramp("#eef0f5", 0.36), apron = ramp("#3d5a82", 0.54);
  const stone = ramp("#de3b3e", 0.52), stoneTop = ramp("#f26b6d", 0.42), vermil = ramp("#c22528", 0.5);
  const brass = ramp("#e8b84a", 0.44), steel = ramp("#cdd8e6", 0.36), glassCol = hx("#242033");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], dust = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function stamp(p, rows, pal, tol, dx, dy) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]);
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const tap = Math.sin(a * 4) * 1.4;       // rhythmic carving stroke
    const nod = Math.sin(a * 2) * 0.06;      // subtle focused head nod

    // Sturdy dark walnut carving desk with legs
    box(0, 8.5, 11.2, 18.0, 9.2, 1.8, wood, (x, y) => ((Math.floor(y + 20) % 4 === 0) ? woodDark : wood));
    box(-14.5, 2.0, 4.8, 1.8, 1.8, 4.8, woodDark, null);
    box(14.5, 2.0, 4.8, 1.8, 1.8, 4.8, woodDark, null);
    box(-14.5, 14.5, 4.8, 1.8, 1.8, 4.8, woodDark, null);
    box(14.5, 14.5, 4.8, 1.8, 1.8, 4.8, woodDark, null);

    // Small wooden seal-paste pot & spare cream stone on desk
    grp(() => {
      cyl(-11.2, 10.5, 13.0, 15.6, 3.6, 3.6, woodDark, null);
      cyl(-11.2, 10.5, 15.2, 15.9, 2.7, 2.7, vermil, null);
    }, true);
    // Wooden clamping jig cushion holding the red seal block
    box(0.5, 9.8, 14.2, 5.2, 4.2, 1.3, pad, null);

    // Bright red Shoushan stone seal block being carved!
    grp(() => {
      box(0.5, 9.8, 18.8, 3.2, 3.2, 4.2, stone, (x, y, z) => z > 22.0 ? stoneTop : stone);
      // Small carved finial cap accent on top corners
      box(0.5, 9.8, 22.8, 2.7, 2.7, 0.5, stoneTop, null);
    }, true);

    // Artisan body behind desk (chibi proportions)
    grp(() => {
      // Torso in calm blue artisan apron over crisp light shirt
      box(0, -4.5, 16.5, 8.6, 6.2, 9.2, apron, (x, y, z) => (y > 0.5 && z > 21.8 && Math.abs(x) < 4.4) ? shirt : apron);
      // Apron neck strap hint
      box(-3.6, -2.5, 25.0, 1.2, 3.4, 1.2, apron, null);
      box(3.6, -2.5, 25.0, 1.2, 3.4, 1.2, apron, null);
      // Left sleeve/arm reaching forward to steady the red seal block
      rot(Rx(0.28), [-8.6, -1.5, 21.5]);
      cyl(-7.2, 4.2, 13.8, 21.2, 2.7, 2.9, shirt, null);
      ell(-4.5, 8.5, 19.2, 2.6, 2.6, 2.3, skin, null);
      end();
      // Right sleeve/arm rhythmically holding the engraving knife
      rot(mul(Rx(0.32), Rz(-0.22)), [8.6, -1.5, 21.5], [0, tap * 0.4, tap * 0.55]);
      cyl(7.0, 4.2, 14.5, 21.5, 2.7, 2.9, shirt, null);
      ell(4.6, 9.2, 20.6, 2.6, 2.6, 2.3, skin, null);
      end();
    }, true);

    // Engraving knife (brass handle + steel blade touching top of red stone)
    rot(mul(Rz(-0.35), Ry(-0.62)), [2.8, 10.2, 21.4 + tap * 0.5], [0, tap * 0.3, tap * 0.45]);
    grp(() => {
      cyl(2.8, 10.2, 21.8, 33.8, 1.35, 1.45, brass, null);
      cyl(2.8, 10.2, 18.8, 21.8, 0.45, 1.15, steel, null);
    }, true);
    end();

    // Artisan head tilted slightly downward in calm focus
    rot(Rx(0.12 + nod), [0, -4.0, 26.5]);
    grp(() => {
      ell(0, -3.6, 34.5, 10.4, 9.8, 9.6, skin, null);
      // Side ears
      ell(-10.2, -3.8, 34.0, 1.8, 1.8, 2.4, skin, null);
      ell(10.2, -3.8, 34.0, 1.8, 1.8, 2.4, skin, null);
      // Neat dark hair dome & parted bangs
      ell(0, -5.0, 36.6, 10.8, 9.8, 9.2, hair, null);
      ell(-4.5, 3.6, 39.2, 5.2, 2.8, 3.2, hair, null);
      ell(5.2, 3.2, 39.4, 4.8, 2.6, 3.0, hair, null);
    }, true);

    // Round glasses + focused eyes stamped cleanly onto face front (+y)
    stamp([0, 6.2, 33.4], [
      ".ggg.ggg.",
      "gwgkgkgwg",
      "gwwg.gwwg",
      ".ggg.ggg.",
      ".........",
      "...mmm..."
    ], { g: glassCol, w: hx("#e8f4ff"), k: glassCol, m: hx("#c97e6e") }, 12);
    end();

    // Floating tiny white stone dust specks puffed up from carving rhythm
    for (let k = 0; k < 5; k++) {
      const f = ((t + k * 9.5) % N) / N;
      const sx0 = 0.5 + Math.sin(k * 2.4 + f * 5) * (2.5 + f * 6.5);
      const sy0 = 9.8 + Math.cos(k * 1.9 + f * 4) * (2.0 + f * 3.5);
      const sz0 = 23.0 + f * 12.0;
      const p = scr(sx0, sy0, sz0);
      if (f < 0.78) dust.push([p[0], p[1], f < 0.35 ? 1 : 0]);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; dust = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const d of dust) {
      put(d[0], d[1], d[2] ? DUST : WHITE);
      if (d[2]) put(d[0] + 1, d[1], DUSTL);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calligraphy_seal_carver_iso;
},
function(){
const foxglove_bell_spire_iso = (() => {
  // 紫の釣鐘花が連なるジギタリス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");
  const stem = ramp("#4e944b", 0.52), leaf = ramp("#3c8546", 0.54), leafHi = ramp("#66b55b", 0.44);
  const bell = ramp("#c24c9e", 0.52), bellRim = ramp("#e685c8", 0.42), inner = ramp("#611d52", 0.56);
  const spot = ramp("#fff0ea", 0.2), bud = ramp("#9a4c92", 0.5);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    // Lush isometric basal leaf rosette radiating outward
    grp(() => {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.35;
        const sway = Math.sin(phase - 0.3 + i) * 0.05;
        rot(mul(Rz(ang), Ry(0.32 + sway)), [0, 0, 2]);
        ell(10.5, 0, 2.2, 8.8, 3.8, 1.3, i % 2 === 0 ? leaf : leafHi, (lx, ly) => Math.abs(ly) < 0.55 ? leafHi : leaf);
        end();
      }
    }, true);

    // Tall tapered green central spire stem swaying gently top-to-bottom
    const tiers = 5;
    for (let s = 0; s < 5; s++) {
      const z0 = 2 + s * 10;
      const z1 = z0 + 10.5;
      const x0 = Math.sin(phase - (s * 0.55)) * (s * 0.65);
      const x1 = Math.sin(phase - ((s + 1) * 0.55)) * ((s + 1) * 0.65);
      const tilt = Math.atan2(x1 - x0, 10);
      rot(Ry(tilt), [x0, 0, z0]);
      cyl(x0, 0, z0, z1, 2.2 - s * 0.24, 1.96 - s * 0.24, stem, null);
      end();
    }

    // Hanging tubular purple-pink foxglove bells spiraling down the spire
    for (let row = 0; row < tiers; row++) {
      const u = row / (tiers - 1);
      const z = 12 + row * 8.6;
      const scale = 1.08 - u * 0.32;
      const stemX = Math.sin(phase - u * 2.2) * (1.2 + u * 2.2);
      const bellCount = row === tiers - 1 ? 2 : 3;
      const wave = Math.sin(phase - (1 - u) * 2.5) * 0.14;

      for (let b = 0; b < bellCount; b++) {
        // Angle bells predominantly forward-left/right so speckled interiors peek charmingly!
        const ang = (b - (bellCount - 1) / 2) * 1.15 + (row % 2 === 0 ? 0.85 : 0.45);
        const dist = 3.2 * scale;
        const bx = stemX + Math.cos(ang) * dist;
        const by = Math.sin(ang) * dist;
        const droopy = 2.05 + wave; // tilt bell tube outward-downward
        const M = mul(Rz(ang), Ry(droopy));
        rot(M, [bx, by, z]);
        const pat = (lx, ly, lz, hin) => {
          if (hin) return ((Math.sin(lx * 2.5 + ly * 2.5 + lz * 2.2) > 0.72) ? spot : inner);
          return lz > z + 6.5 * scale ? bellRim : bell;
        };
        grp(() => {
          tube(bx, by, z, z + 9.2 * scale, 2.1 * scale, 4.3 * scale, 1.05 * scale, z + 2.2 * scale, bell, pat);
        }, true);
        end();
      }
    }

    // Unopened purple-green crown buds at the very spire peak
    const topX = Math.sin(phase - 2.6) * 3.1;
    grp(() => {
      ell(topX, 0, 52.8, 2.1, 2.1, 3.0, bud, null);
      ell(topX - 1.8, 1.2, 50.2, 1.6, 1.6, 2.2, bud, null);
      ell(topX + 1.8, -0.8, 50.5, 1.6, 1.6, 2.2, leafHi, null);
    }, true);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return foxglove_bell_spire_iso;
},
function(){
const callus_palm_lifeline_iso = (() => {
  // 手相が刻まれた手のひら　12fps・48コマ（アイソメトリック立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const skin = ramp("#f6bfa0", 0.45), skinWarm = ramp("#ec9f82", 0.46), crease = ramp("#b86b56", 0.5);
  const goldLine = flat("#ffe15e"), goldBright = flat("#fff8c7"), sparkC = hx("#ffe66d");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function capsule(x0, z0, x1, z1, r0, r1, steps, mat) {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = x0 + (x1 - x0) * u;
      const z = z0 + (z1 - z0) * u;
      const r = r0 + (r1 - r0) * u;
      ell(x, 0, z, r, r * 0.92, r * 1.15, mat, null);
    }
  }
  function tw(f, at, p) {
    const t = (f - at + N) % N;
    if (t < 9) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0, 0][t], sparkC]); }
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const sweep = (t / N) * 32 - 14; // golden sheen tracing upward along palm lines

    const palmPat = (x, y, z) => {
      if (y < 2.2) return skin;
      // Life line: graceful curve wrapping around the thumb mount
      const lx = -6.0 + Math.pow(Math.max(0, (z + 6) / 14), 1.45) * 8.2;
      const dLife = Math.abs(x + lx * -0.92 + 5.2);
      const onLife = z > -9 && z < 6 && Math.abs((x + 2.8) + Math.pow((z + 1.5) * 0.16, 2) * 8.5 - 3.5) < 0.85;
      // Heart line: sweeping horizontally near upper palm
      const onHeart = x > -7.5 && x < 10.5 && Math.abs(z - (5.6 + Math.sin(x * 0.18) * 1.6)) < 0.82;
      // Head line: diagonal gently curving across center palm
      const onHead = x > -7.0 && x < 8.5 && Math.abs(z - (1.8 - x * 0.18)) < 0.82;
      // Fate line: slender vertical line climbing center
      const onFate = z > -8.5 && z < 7.0 && Math.abs(x - 0.6) < 0.72;

      if (onLife || onHeart || onHead || onFate) {
        const dWave = Math.abs((z + x * 0.35) - sweep);
        if (dWave < 2.8) return goldBright;
        if (dWave < 6.5) return goldLine;
        return crease;
      }
      if (dLife < 0.0 && false) return skinWarm;
      return (x < -4.5 && z < 1.5) ? skinWarm : skin;
    };

    // Thick sculpted isometric wrist & rounded palm core
    grp(() => {
      ell(0, 0, -13.0, 8.6, 5.2, 6.2, skin, null);
      ell(0, 0, -1.0, 12.6, 5.6, 12.2, skin, palmPat);
      // Plump thumb pad (thenar mount)
      ell(-6.2, 1.4, -2.5, 6.0, 4.6, 6.8, skinWarm, palmPat);
    }, true);

    // Four softly separated sculpted fingers fanning upward
    const fingers = [
      [-9.5, 10.5, -12.6, 25.4, 3.0, 2.3], // index
      [-3.5, 11.8, -4.4, 29.8, 3.2, 2.4],  // middle
      [3.0, 11.2, 4.2, 27.6, 3.0, 2.3],    // ring
      [8.8, 9.2, 11.8, 21.8, 2.5, 2.0]     // pinky
    ];
    for (const f of fingers) {
      grp(() => {
        capsule(f[0], f[1], f[2], f[3], f[4], f[5], 5, skin);
      }, true);
    }

    // Gently rocking thumb in relaxed open gesture
    rot(Ry(-0.12 + Math.sin(phase) * 0.14), [-9.5, 1.2, -5.0]);
    grp(() => {
      capsule(-9.5, -5.0, -19.2, 5.2, 3.8, 2.7, 5, skin);
    }, true);
    end();

    // Sparkling golden highlights rising off the glowing palm lines
    tw(t, 6, [-1.5, 6.2, 5.8]);
    tw(t, 22, [2.8, 6.2, -1.5]);
    tw(t, 36, [-4.2, 6.2, 1.5]);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
return callus_palm_lifeline_iso;
},
function(){
const bamboo_leaf_zongzi_iso = (() => {
  // 笹の葉で包んだ三角の中華ちまき　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const leaf = ramp("#2f7a44", 0.54), leafLight = ramp("#4ea358", 0.44), leafVein = ramp("#1d4e2e", 0.56);
  const cord = ramp("#de363d", 0.5), cordHi = ramp("#f56e67", 0.42);

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  // Build convex 3D tetrahedron/pyramid from 4 outward-pointing planes
  function makePlane(p0, p1, p2) {
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    return [nx, ny, nz, nx * p0[0] + ny * p0[1] + nz * p0[2]];
  }
  function pyramid(mat, pat) {
    // 4 plump rounded vertices defining a classic triangular zongzi pyramid
    const A = [-20.0, 14.0, 1.0];
    const B = [18.5, 16.0, 1.0];
    const C = [1.5, -19.5, 1.0];
    const T = [0.0, 2.5, 31.0];
    // Planes oriented outward (verify centroid sign)
    const cx = (A[0] + B[0] + C[0] + T[0]) / 4, cy = (A[1] + B[1] + C[1] + T[1]) / 4, cz = (A[2] + B[2] + C[2] + T[2]) / 4;
    const raw = [
      makePlane(A, B, T),
      makePlane(B, C, T),
      makePlane(C, A, T),
      makePlane(A, C, B)
    ];
    const pl = raw.flatMap(p => {
      const s = p[0] * cx + p[1] * cy + p[2] * cz - p[3];
      return s > 0 ? [-p[0], -p[1], -p[2], -p[3]] : p;
    });
    add(0, { pl, c: [cx, cy, cz], r: 24.5, mat, pat });
  }
  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 1.6;

    // 3D triangular bamboo-leaf wrapped zongzi body with diagonal leaf veins & crimson binding twine
    const leafPat = (x, y, z) => {
      // Crisscrossing red twine bindings hugging the triangular faces
      const band1 = Math.abs(x * 0.85 - z * 0.35 + 1.5);
      const band2 = Math.abs(x * 0.78 + z * 0.38 - 1.2);
      const band3 = Math.abs(z - 12.2);
      if (band1 < 1.35 || band2 < 1.35 || (band3 < 1.25 && y > -4)) return cord;
      // Bamboo leaf overlapping seam & subtle parallel vein stripes
      const vein = Math.sin((x + y) * 1.15 - z * 0.55);
      if (Math.abs(z - 19.5 - x * 0.25) < 0.9) return leafVein;
      if (vein > 0.78) return leafVein;
      if (vein < -0.58) return leafLight;
      return leaf;
    };
    pyramid(leaf, leafPat);

    // Subtle folded leaf tip flap curled neatly over the peak
    ell(0.2, 2.2, 31.2, 3.2, 2.8, 1.9, leafLight, null);

    // Jaunty red twine bow knot resting on the front-facing slope
    grp(() => {
      const ky = 10.6, kz = 13.0;
      ell(0.2, ky, kz, 2.4, 2.0, 2.0, cordHi, null);
      // Left & right bow loops
      ell(-3.6, ky - 0.5, kz + 0.8, 3.0, 1.5, 2.0, cord, null);
      ell(4.0, ky - 0.5, kz + 0.8, 3.0, 1.5, 2.0, cord, null);
      // Gently swaying loose ribbon tails hanging downward
      for (let k = 1; k <= 3; k++) {
        ell(-1.6 - k * 1.2 + sway * k * 0.28, ky + k * 0.8, kz - k * 2.4, 1.15, 0.95, 1.45, cord, null);
        ell(2.0 + k * 1.1 + sway * k * 0.28, ky + k * 0.8, kz - k * 2.4, 1.15, 0.95, 1.45, cord, null);
      }
    }, true);

    // Cozy aromatic white steam wisps rising cleanly separated above the bamboo peak
    steam([-5.5, 2.5, 34.5], 12, t, 0);
    steam([5.5, 0.5, 35.5], 12, t, 2);
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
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
return bamboo_leaf_zongzi_iso;
}
]);
