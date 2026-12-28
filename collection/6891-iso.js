window.pixelBatch("6891-iso",[
function(){
const amethyst_spell_wand_iso = (() => {
  // 紫水晶を冠した白木の魔法杖　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 48], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#261829"), SPK_O = hx("#45176e"), WHITE = hx("#ffffff");
  const BARK = ramp("#cfc0ad", 0.50);
  const BARK_DK = ramp("#8f7a66", 0.52);
  const GOLD = ramp("#e3b642", 0.54);
  const AMET = ramp("#8c30d6", 0.62);
  const AMET_LT = ramp("#e8b8ff", 0.34);
  const AMET_DK = ramp("#491378", 0.58);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  // Pointed faceted hexagonal crystal polyhedron centered at (0,0,cz)
  function crystal(cz, rad, hBot, hMid, hTip, mat, pat) {
    const pl = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Side prism face
      pl.push(ca, sa, 0, rad);
      // Upper pointed pyramid facet
      const slope = rad / (hTip - hMid);
      const l = Math.hypot(1, slope);
      pl.push(ca / l, sa / l, slope / l, (rad + slope * (cz + hMid)) / l);
    }
    pl.push(0, 0, -1, -(cz - hBot));
    add(0, { pl, c: [0, 0, cz + (hTip - hBot) * 0.25], r: Math.hypot(rad, Math.max(hBot, hTip)) + 0.5, mat, pat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const cs = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = cs;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const shine = ((t + 10) % N) / N;

    // Orient wand diagonally from bottom-left (-x,+y,-z) to upper-right (+x,-y,+z)!
    const baseM = mul(Rz(-0.22), mul(Ry(0.68), Rx(-0.28)));
    rot(baseM, [0, 0, 0], [0, 0, bob]);

    // 1. Twisted pale birch wooden wand shaft (z: -29..7)
    grp(() => {
      cyl(0, 0, -28.0, 6.2, 2.5, 3.3, BARK, (x, y, z) => {
        const a = Math.atan2(y, x);
        const tw = Math.sin(z * 0.58 + a * 2.0);
        return tw < -0.58 ? BARK_DK : BARK;
      });
      // Sculpted flared wooden pommel bulb + tiny inlaid amethyst gem
      ell(0, 0, -28.2, 3.9, 3.9, 3.2, BARK);
      ell(0, 0, -31.0, 2.2, 2.2, 1.8, AMET_LT);
    }, true);

    // 2. Decorative sculpted gold collar & 4 curved golden claw clasps cradling crystal!
    grp(() => {
      cyl(0, 0, 5.2, 9.8, 3.8, 5.0, GOLD);
      cyl(0, 0, 9.2, 11.2, 5.3, 5.6, GOLD);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.35;
        const mSub = mul(baseM, Rz(a));
        const pm = curM, pt = curT;
        curM = mSub;
        curT = pt;
        box(5.8, 0, 14.0, 1.1, 1.0, 4.4, GOLD);
        box(5.0, 0, 17.8, 1.2, 0.9, 1.2, GOLD);
        curM = pm; curT = pt;
      }
    }, true);

    // 3. Hero faceted hexagonal amethyst crystal crown + twin side shards!
    grp(() => {
      crystal(10.0, 6.8, 0.8, 8.8, 18.8, AMET, (x, y, z) => {
        // Traveling bright diagonal gleam across upper crystal facets
        const gZ = 10 + shine * 18;
        if (Math.abs((z + x * 0.5) - gZ) < 1.8 && z > 12) return AMET_LT;
        return z > 21.5 ? AMET_LT : (z < 13.0 ? AMET_DK : AMET);
      });
    }, true);

    // Side shard A & B tucked around base of hero crystal
    const pm = curM, pt = curT;
    grp(() => {
      curM = mul(baseM, mul(Ry(-0.58), Rx(0.25)));
      curT = pt;
      crystal(9.0, 3.4, 1.0, 5.5, 11.2, AMET_LT);
      curM = mul(baseM, mul(Ry(0.62), Rx(-0.22)));
      curT = pt;
      crystal(8.8, 3.0, 1.0, 5.0, 10.2, AMET_DK);
      curM = pm; curT = pt;
    }, true);

    // 4. Floating twinkling purple & pure-white magic stars rising from crystal apex!
    const sts = [
      { p: [6, 3, 21], o: 0, dx: 2, dy: -2 },
      { p: [-7, 5, 19], o: 9, dx: -3, dy: 2 },
      { p: [9, -4, 17], o: 18, dx: 2, dy: -2 },
      { p: [-1, 0, 23], o: 27, dx: -1, dy: -1 }
    ];
    for (const s of sts) {
      const a = (t + s.o) % N;
      if (a < 24) {
        const f = a / 24;
        const pp = [s.p[0] + s.dx * f, s.p[1] + s.dy * f, s.p[2] + f * 5];
        star(pp, a >= 5 && a <= 12 ? 2 : (a >= 2 && a <= 17 ? 1 : 0), a % 2 === 0 ? AMET_LT[4] : AMET[3]);
      }
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SPK_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return amethyst_spell_wand_iso;
},
function(){
const ripe_fig_cut_half_iso = (() => {
  // 深紅の果肉が美しい割れイチジク　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1.32;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 14, 42], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#261224"), WHITE = hx("#ffffff"), SPK_O = hx("#691933");
  const SKIN = ramp("#70306e", 0.58);
  const SKIN_LT = ramp("#a55897", 0.42);
  const PITH = ramp("#e6d1ba", 0.30);
  const RUBY = ramp("#bf2648", 0.52);
  const RUBY_LT = flat("#ffd1c4");
  const RUBY_DK = flat("#4d0a22");
  const SEED = flat("#ffdc75");
  const LEAF = ramp("#4f9946", 0.52);
  const LEAF_VEIN = ramp("#8fd46c", 0.32);
  const STEM = ramp("#784e2e", 0.54);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  // Fast analytic ellipsoid (optionally sliced flat at y <= cutY to expose ruby cut face!)
  function ell(cx, cy, cz, rx, ry, rz, cutY, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], cutY, r: Math.max(rx, ry, rz), mat, pat });
  }
  // Fast analytic tapered cone/cylinder (optionally sliced flat at y <= cutY!)
  function cyl(cx, cy, z0, z1, r0, r1, cutY, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], cutY, r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, flatCut = false;
    if (p.cutY !== null && p.cutY !== undefined) {
      const yc = (p.cutY - oy) / dy;
      if (dy > 0) { if (yc < hi) { hi = yc; flatCut = true; } }
      else { if (yc > lo) lo = yc; }
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const cs = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo2 = Math.max(lo, sa, za), hi2 = Math.min(hi, sb, zb);
      if (hi2 < lo2) return false;
      s = hi2;
      if (flatCut && Math.abs(hi2 - hi) < 1e-6) { hnx = 0; hny = 1; hnz = 0; }
      else if (Math.abs(hi2 - zb) < 1e-6) { hnx = 0; hny = 0; hnz = cs; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo2 = Math.max(lo, sa), hi2 = Math.min(hi, sb);
      if (hi2 < lo2) return false;
      s = hi2;
      if (flatCut && Math.abs(hi2 - hi) < 1e-6) { hnx = 0; hny = 1; hnz = 0; }
      else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.14;
    const glint = (t + 6) % N;

    // 1. Lush 3-lobed 3D green fig leaf anchored DIRECTLY behind upper fig necks (zero float gap!)
    grp(() => {
      rot(mul(Rz(0.24 + sway), mul(Ry(-0.42), Rx(0.62))), [-1, -4, 15], [0, 0, 0]);
      const lPat = (x, y) => {
        if (Math.abs(y) < 0.75 || (Math.abs(Math.abs(y) - (x + 2) * 0.5) < 0.7 && x > 0)) return LEAF_VEIN;
        return LEAF;
      };
      // Overlapping plump sculpted fig leaf lobes joined cleanly into one organic 3D leaf!
      ell(2, -4.5, 17.5, 8.8, 5.2, 1.5, null, LEAF, lPat);
      ell(8, -2.5, 20.5, 5.8, 5.4, 1.5, null, LEAF, lPat);
      ell(4.5, -8.5, 18.5, 5.6, 4.8, 1.5, null, LEAF, lPat);
      cyl(-2, -5.5, 12.5, 17.5, 1.2, 0.9, null, STEM);
      end();
    }, true);

    // 2. Whole ripe teardrop purple fig tilted behind left (analytic bulb + tapered neck!)
    grp(() => {
      rot(mul(Ry(-0.24), Rx(0.16)), [-10, -2, 6], [0, 0, 0]);
      const wholePat = (x, y, z) => {
        if (z > 17.5) return LEAF;
        const a = Math.atan2(y + 2, x + 10);
        return Math.sin(a * 9.0) > 0.45 ? SKIN_LT : SKIN;
      };
      ell(-10, -2, 5.8, 10.6, 10.6, 9.6, null, SKIN, wholePat);
      cyl(-10, -2, 9.0, 20.5, 9.4, 3.0, null, SKIN, wholePat);
      cyl(-10, -2, 20.0, 24.4, 1.6, 0.9, null, STEM);
      end();
    }, true);

    // 3. Hero foreground cut-half ripe fig sliced flat along local y=6 to reveal ruby seeded flesh!
    grp(() => {
      rot(mul(Rz(-0.34), mul(Ry(0.10), Rx(-0.22))), [7, 6, 8], [0, 0, 0]);
      const cutPat = (x, y, z) => {
        const lx = x - 7, ly = y - 6, lz = z - 6.8;
        if (ly > -0.6) {
          // Flat cross-section interior: purple skin -> ivory pith -> seeded ruby pulp!
          const maxR = lz > 2 ? Math.max(2.6, 11.4 - (lz - 2) * 0.72) : Math.sqrt(Math.max(0.1, 1 - Math.pow(lz / 10.8, 2))) * 11.8;
          const d = Math.abs(lx) / Math.max(0.5, maxR);
          if (d > 0.85 || lz > 12.6 || lz < -9.2) return SKIN;
          if (d > 0.70 || lz > 10.6 || lz < -7.6) return PITH;
          const cdx = lx / 7.8, cdy = (lz + 0.8) / 8.8;
          const cr = Math.hypot(cdx, cdy);
          const ang = Math.atan2(cdy, cdx);
          if (cr < 0.14) return RUBY_DK;
          const sweep = (lx - lz) - (-16 + glint * 1.1);
          if (Math.abs(sweep) < 1.8 && cr > 0.18 && lx < 3.5) return RUBY_LT;
          if (Math.abs(Math.sin(ang * 11)) > 0.90 && Math.abs(Math.sin(cr * 11 + ang * 2)) > 0.80 && cr > 0.24 && cr < 0.88) {
            return SEED;
          }
          return cr > 0.8 ? RUBY_DK : RUBY;
        }
        const a = Math.atan2(ly, lx);
        return Math.sin(a * 9.0) > 0.45 ? SKIN_LT : SKIN;
      };
      ell(7, 6, 6.8, 11.8, 11.8, 10.8, 6.0, SKIN, cutPat);
      cyl(7, 6, 9.0, 21.8, 10.8, 3.2, 6.0, SKIN, cutPat);
      cyl(7, 5.0, 21.2, 25.4, 1.5, 0.9, null, STEM);
      end();
    }, true);

    if (glint >= 4 && glint <= 12) star([5, 7.2, 12], glint >= 6 && glint <= 9 ? 2 : 1, RUBY_LT[4]);
    if (t >= 20 && t <= 27) star([-15, 4, 14], 1, SKIN_LT[4]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SPK_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ripe_fig_cut_half_iso;
},
function(){
const forged_pruning_shears_iso = (() => {
  // 赤い柄の頑丈な園芸剪定ばさみ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [38, 18, 34], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#26141a"), WHITE = hx("#ffffff"), SPK_O = hx("#405266");
  const STEEL = ramp("#95a8be", 0.56);
  const STEEL_EDGE = flat("#f2f8ff");
  const STEEL_DK = ramp("#5b6b80", 0.55);
  const RED = ramp("#cf3338", 0.56);
  const BRASS = ramp("#e6b342", 0.54);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function polyPlanes(pts) {
    // Auto-ensure CCW winding so outward half-space normals never cull the solid!
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const ordered = area < 0 ? pts.slice().reverse() : pts;
    const out = [], n = ordered.length;
    for (let i = 0; i < n; i++) {
      const p = ordered[i], q = ordered[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const cs = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = cs;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  function build(t) {
    let open = 0.28, flash = false, sweep = -1;
    if (t <= 4) open = 0.28 - (t / 4) * 0.22;
    else if (t === 5) { open = 0.0; flash = true; }
    else if (t <= 10) open = ((t - 5) / 5) * 0.30;
    else if (t <= 14) open = 0.30 - ((t - 10) / 4) * 0.30;
    else if (t === 15) { open = 0.0; flash = true; }
    else if (t <= 22) { open = ((t - 15) / 7) * 0.28; sweep = (t - 15) / 7; }
    else if (t <= 30) open = 0.28;
    else open = 0.28 + Math.sin(((t - 30) / 6) * Math.PI) * 0.04;

    // Diagonal hero iso angle: forged blades upper-right, twin bright red handles down-left!
    const sceneM = mul(Rz(-0.22), mul(Ry(-0.46), Rx(-0.18)));
    const angA = -open * 0.72; // upper bypass cutting blade
    const angB = open * 0.72;  // lower counter-hook anvil blade
    const mA = mul(sceneM, Rz(angA));
    const mB = mul(sceneM, Rz(angB));

    // 1. Lower curved anvil/hook blade + long curved red handle (z: -3.2..-0.3)
    curM = mB; curT = [0, 0, 0];
    grp(() => {
      vpr(-3.2, -0.3, [[-3, -2.5], [10, -3.2], [20, -1.5], [22, 1.5], [15, 3.6], [4, 2.2], [-3, 1.6]], STEEL_DK);
      cyl(-5.5, -2.4, -3.3, 0.2, 3.0, 3.0, STEEL_DK);
      vpr(-3.8, 0.4, [[-4, -2.6], [-15, -7.8], [-27, -11.4], [-30.0, -7.2], [-26, -2.6], [-14, 0.8], [-4, 2.0]], RED);
    }, true);

    // 2. Upper wide sharp bypass slicing blade + long curved red handle (z: -0.2..2.8)
    curM = mA; curT = [0, 0, 0];
    grp(() => {
      vpr(-0.2, 2.6, [[-3, -2.2], [7, -5.8], [17, -5.0], [25, -0.4], [19, 2.6], [9, 2.8], [-3, 1.8]], STEEL, (x, y) => {
        if (sweep >= 0 && Math.abs(x - (4 + sweep * 22)) < 2.2) return STEEL_EDGE;
        return y > 1.0 ? STEEL_EDGE : STEEL;
      });
      cyl(-5.5, 2.4, -0.4, 3.0, 3.0, 3.0, STEEL);
      vpr(-0.6, 3.4, [[-4, -2.0], [-15, 1.8], [-26.5, 6.8], [-30.0, 10.6], [-24.5, 12.6], [-12.0, 6.8], [-4, 2.8]], RED);
    }, true);

    // 3. Coiled steel volute spring bridging cleanly between the two handles!
    curM = sceneM; curT = [0, 0, 0];
    grp(() => {
      for (let i = 0; i < 5; i++) {
        const f = i / 4;
        const py = -5.8 * (1 - open * 0.4) + f * 11.6 * (1 - open * 0.4);
        ell(-11.5, py, 0.0, 2.4 + (i % 2) * 0.5, 1.25, 2.1, i % 2 === 0 ? STEEL : STEEL_DK);
      }
      // Small brass safety latch near pivot
      ell(-7.8, 0.2, 3.2, 1.9, 1.4, 1.1, BRASS);
    }, true);

    // 4. Proud central forged brass pivot bolt & nut!
    grp(() => {
      cyl(0, 0, -4.0, 4.4, 4.2, 4.2, BRASS);
      ell(0, 0, 4.5, 2.0, 2.0, 1.0, STEEL_DK);
    }, true);

    if (flash) star([24, 0, 2], 4, STEEL_EDGE[4]);
    else if (sweep > 0.65) star([23, 0, 2], 2, STEEL_EDGE[4]);
    else if (t <= 1 || t === 25) star([24, 0, 2], 1, STEEL_EDGE[4]);

    curM = null; curT = null;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SPK_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return forged_pruning_shears_iso;
},
function(){
const moss_stone_turtle_imp_iso = (() => {
  // 背中に苔山を乗せた小岩亀魔物　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [34, 24, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#221b26");
  const STONE = ramp("#847e91", 0.54);
  const STONE_DK = ramp("#524d5e", 0.52);
  const SKIN = ramp("#74947a", 0.52);
  const MOSS = ramp("#549e3c", 0.54);
  const MOSS_LT = ramp("#88cc56", 0.40);
  const PETAL = ramp("#ebf2fa", 0.30);
  const GOLD = ramp("#ffdc54", 0.42);
  const EYE = hx("#1a101c"), WHITE = hx("#ffffff"), CHEEK = hx("#d98b82");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function dome(cx, cy, z0, rx, ry, rz, mat, pat) {
    add(9, { c: [cx, cy, z0 + rz * 0.45], q: [cx, cy, z0, rx, ry, rz], r: Math.max(rx, ry, rz) + 0.5, mat, pat });
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 5), rows, pal]); }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 9) {
      // Half-ellipsoid dome cut cleanly flat at z = z0
      const q = p.q, cx = q[0], cy = q[1], z0 = q[2], rx = q[3], ry = q[4], rz = q[5];
      const x = (ox - cx) / rx, y = (oy - cy) / ry, z = (oz - z0) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let lo = (-B - sq) / A, hi = (-B + sq) / A;
      const zt = (z0 - oz) / dz;
      if (zt > lo) lo = zt;
      if (hi < lo) return false;
      s = hi;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph) * 2.1;
    const bob = Math.abs(Math.sin(ph * 2)) * 1.3;
    const sway = Math.sin(ph - 0.8) * 2.2;
    const blink = (t === 24 || t === 25);

    // 1. Four stubby jade-green waddling feet alternating step!
    grp(() => {
      ell(8 + step, 10, 2.5 + Math.max(0, Math.sin(ph)) * 1.3, 4.0, 3.6, 3.2, SKIN);
      ell(-9 - step, 10, 2.5 + Math.max(0, -Math.sin(ph)) * 1.3, 4.0, 3.6, 3.2, SKIN);
      ell(8 - step, -10, 2.5 + Math.max(0, -Math.sin(ph)) * 1.3, 3.8, 3.4, 3.0, SKIN);
      ell(-9 + step, -10, 2.5 + Math.max(0, Math.sin(ph)) * 1.3, 3.8, 3.4, 3.0, SKIN);
      // Cute tiny stone toenails on front feet
      ell(11 + step, 11.2, 1.5, 1.1, 1.0, 0.9, STONE);
      ell(-6 - step, 11.2, 1.5, 1.1, 1.0, 0.9, STONE);
    }, true);

    // 2. Cute little pointed tail at (-x)
    ell(-17.5, 0, 5.2 + bob, 4.2, 2.4, 2.1, SKIN);

    // 3. Cute turtle head & neck projecting right-front (+x)!
    const hz = 8.4 + bob + Math.sin(ph * 2 + 0.5) * 0.6;
    grp(() => {
      ell(13.0, 0, hz - 0.6, 4.8, 4.2, 3.6, SKIN);
      ell(19.5, 0.8, hz + 0.8, 6.2, 5.8, 5.6, SKIN);
    }, true);
    // Expressive blinking eye + rosy cheek stamp facing viewer!
    if (blink) {
      stamp([22.5, 5.0, hz + 1.8], ["KKK"], { K: EYE }, 7);
    } else {
      stamp([22.5, 5.0, hz + 2.2], [".KW", ".KK", ".KG"], { K: EYE, W: WHITE, G: GOLD[3] }, 7);
    }
    stamp([20.2, 5.8, hz - 0.6], ["CC"], { C: CHEEK }, 7);

    // 4. Chunky carved rock shell dome + rim lip!
    grp(() => {
      cyl(0, 0, 4.4 + bob, 7.2 + bob, 16.0, 15.6, STONE, (x, y, z) => (z < 5.4 + bob ? STONE_DK : STONE));
      dome(0, 0, 6.2 + bob, 15.6, 13.8, 15.2, STONE, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const crA = Math.abs(Math.sin(ang * 3.0 + Math.floor((z - 5) * 0.18) * 1.1));
        const crB = Math.abs(Math.sin((z - 6) * 0.45));
        if (crA < 0.11 || crB < 0.10) return STONE_DK;
        if (z > 14 + bob && ((Math.floor(x * 3 + y * 5) % 9) === 0)) return MOSS;
        return STONE;
      });
    }, true);

    // 5. Lush bumpy green moss mound capping the stone carapace!
    grp(() => {
      ell(0, 0, 19.6 + bob, 10.6, 9.4, 5.6, MOSS);
      ell(-7.0, 2.0, 17.6 + bob, 6.8, 5.8, 4.4, MOSS_LT);
      ell(6.8, -1.8, 17.8 + bob, 6.4, 5.4, 4.2, MOSS);
      ell(-1.0, 6.0, 17.0 + bob, 5.4, 4.6, 3.8, MOSS_LT);
      ell(2.8, -5.8, 17.2 + bob, 5.2, 4.2, 3.6, MOSS);
      // Tiny moss overhang drip on left-front rim
      ell(-8.8, 9.0, 12.2 + bob, 1.8, 1.8, 3.0, MOSS);
    }, true);

    // 6. Swaying green stem + tiny leaf + single 5-petal white daisy flower!
    const fx = sway * 0.9, fy = 0.0, fz = 33.4 + bob;
    grp(() => {
      for (let i = 0; i <= 5; i++) {
        const f = i / 5;
        ell(fx * f * f, fy, 23.6 + bob + f * 9.0, 1.1, 1.1, 1.4, f > 0.5 ? MOSS_LT : MOSS);
      }
      ell(fx * 0.3 - 3.0, 1.0, 27.6 + bob, 3.0, 1.4, 1.3, MOSS_LT);
    }, true);
    grp(() => {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + sway * 0.06;
        ell(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, fz, 2.3, 2.3, 1.5, PETAL);
      }
      ell(fx, fy, fz + 1.0, 1.9, 1.9, 1.4, GOLD);
    }, true);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && col[i] && dep[i] <= sd) put(x, y, pal[ch]);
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
return moss_stone_turtle_imp_iso;
},
function(){
const bookshop_owl_keeper_iso = (() => {
  // 丸眼鏡で本を抱える古書店主　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 34], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#26181f"), WHITE = hx("#ffffff"), SPK_O = hx("#6b4112");
  const SKIN = ramp("#ebb594", 0.48);
  const HAIR = ramp("#7d6f67", 0.52);
  const SHIRT = ramp("#e8dfd0", 0.34);
  const TWEED = ramp("#805b3b", 0.54);
  const TWEED_DK = ramp("#543a24", 0.50);
  const RED = ramp("#b83238", 0.56);
  const PAGE = ramp("#ede1cb", 0.32);
  const GOLD = ramp("#f0bf3e", 0.46);
  const PANTS = ramp("#3c3745", 0.52);
  const SHOE = ramp("#36201a", 0.50);
  const EYE = hx("#26181f"), CHEEK = hx("#e89a8e");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.7;
    const openAmt = 0.62 + 0.38 * Math.cos(ph);
    const blink = (t === 18 || t === 19);

    // 1. Dark trousers & brown shoes grounded at z: 0..10
    grp(() => {
      box(-4.2, 0, 5.2, 3.6, 4.2, 4.8, PANTS);
      box(4.2, 0, 5.2, 3.6, 4.2, 4.8, PANTS);
      ell(-4.2, 2.2, 1.8, 3.8, 4.5, 1.8, SHOE);
      ell(4.2, 2.2, 1.8, 3.8, 4.5, 1.8, SHOE);
    }, true);

    // 2. Tweed vest torso (facing bright front-left +y!)
    grp(() => {
      box(0, 0, 18.8 + breath, 9.2, 6.2, 9.6, TWEED, (x, y, z) => {
        // Cream V-neck shirt opening on front-left (+y)
        if (y > 5.2 && z > 20.5 + breath && Math.abs(x) < (z - (20.5 + breath)) * 0.72) {
          return SHIRT;
        }
        // Subtle herringbone tweed pattern
        const herr = ((Math.floor(x + z) % 3 === 0) || (Math.floor(x - z) % 4 === 0 && (Math.floor(z) % 2 === 0)));
        return herr ? TWEED_DK : TWEED;
      });
      // Burgundy 3D bowtie tucked at V-neck apex + gold vest buttons!
      box(-2.0, 6.6, 25.4 + breath, 2.2, 0.9, 1.4, RED);
      box(2.0, 6.6, 25.4 + breath, 2.2, 0.9, 1.4, RED);
      ell(0, 6.8, 25.4 + breath, 1.0, 0.9, 1.0, RED);
      ell(0, 6.5, 19.6 + breath, 0.9, 0.7, 0.9, GOLD);
      ell(0, 6.5, 16.0 + breath, 0.9, 0.7, 0.9, GOLD);
    }, true);

    // 3. Cream shirt sleeves flanking torso
    grp(() => {
      ell(-10.8, 1.8, 20.0 + breath, 3.8, 4.0, 7.6, SHIRT);
      ell(10.8, 1.8, 20.0 + breath, 3.8, 4.0, 7.6, SHIRT);
    }, true);

    // 4. Kindly smiling chibi head with silver-brown hair & round gold glasses!
    const hz = 36.8 + breath;
    grp(() => {
      ell(0, -1.0, hz + 1.5, 10.6, 9.6, 10.2, HAIR);
      ell(0, 1.0, hz, 9.6, 9.0, 9.2, SKIN);
      // Soft side-swept hair fringe atop brow
      ell(-3.0, 4.2, hz + 7.2, 6.2, 4.2, 3.0, HAIR);
      ell(4.6, 3.8, hz + 6.4, 4.8, 3.8, 2.6, HAIR);
      // Ears
      ell(-9.6, 0.5, hz - 0.5, 2.2, 2.4, 2.8, SKIN);
      ell(9.6, 0.5, hz - 0.5, 2.2, 2.4, 2.8, SKIN);
    }, true);

    // Round gold-rimmed spectacles + kindly blinking eyes stamped crisply onto face!
    const glassesRows = blink
      ? [
        ".GGG...GGG.",
        "G..GG.GG..G",
        "G.KKG.GKK.G",
        "G...G.G...G",
        ".BBB...BBB."
      ]
      : [
        ".GGG...GGG.",
        "G.WGG.GGW.G",
        "G.K.G.G.K.G",
        "G...G.G...G",
        ".BBB...BBB."
      ];
    stamp([0, 9.8, hz + 1.0], glassesRows, { G: GOLD[3], B: GOLD[0], K: EYE, W: WHITE }, 10);
    stamp([-5.2, 9.6, hz - 2.2], ["CC"], { C: CHEEK }, 10);
    stamp([5.2, 9.6, hz - 2.2], ["CC"], { C: CHEEK }, 10);
    stamp([0, 10.0, hz - 3.6], [".K.K.", "..K.."], { K: EYE }, 10);

    // 5. Thick RED leather hardcover book cradled in both hands, opening smoothly!
    const bkZ = 16.5 + breath;
    const flap = 0.25 + openAmt * 0.48;
    grp(() => {
      // Left red cover + creamy pages
      rot(Ry(flap), [0, 9.2, bkZ], [0, 0, 0]);
      box(-5.8, 9.2, bkZ, 5.8, 5.6, 1.4, RED);
      box(-5.4, 9.4, bkZ + 1.8, 5.0, 4.9, 1.2, PAGE);
      // Right red cover + creamy pages
      rot(Ry(-flap), [0, 9.2, bkZ], [0, 0, 0]);
      box(5.8, 9.2, bkZ, 5.8, 5.6, 1.4, RED);
      box(5.4, 9.4, bkZ + 1.8, 5.0, 4.9, 1.2, PAGE);
      end();
      // Gold spine band & cradling warm hands!
      box(0, 9.2, bkZ - 0.6, 1.4, 5.8, 1.6, GOLD);
      ell(-11.2, 9.0, bkZ + 1.2, 2.8, 3.0, 2.6, SKIN);
      ell(11.2, 9.0, bkZ + 1.2, 2.8, 3.0, 2.6, SKIN);
    }, true);

    // 6. Floating tiny golden wisdom motes rising from open red book!
    if (openAmt > 0.28) {
      const ms = [
        { x: -8, y: 12, o: 0 }, { x: 0, y: 13, o: 9 }, { x: 8, y: 11, o: 18 },
        { x: -12, y: 10, o: 14 }, { x: 4, y: 12, o: 27 }
      ];
      for (const m of ms) {
        const a = (t + m.o) % N;
        if (a < 22) {
          const f = a / 22;
          star([m.x + Math.sin(f * Math.PI * 2 + m.o) * 1.5, m.y, bkZ + 4 + f * 18], a >= 5 && a <= 12 ? 2 : 1, GOLD[4]);
        }
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && col[i] && dep[i] <= sd) put(x, y, pal[ch]);
      }
    }
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SPK_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bookshop_owl_keeper_iso;
},
function(){
const check_circle_done_ui_iso = (() => {
  // 鮮やかな緑の完了チェック丸UI　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [14, 48, 28], L = [226, 255, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#133320"), RAY_O = hx("#8f5a14"), WHITE = hx("#ffffff");
  const GRN = ramp("#2eb85c", 0.56);
  const GRN_RIM = ramp("#1d8a44", 0.54);
  const GRN_HI = flat("#d4ffd6");
  const WHT = ramp("#eef5fa", 0.28);
  const RAY_C = [hx("#ffcf4a"), hx("#fff08a"), hx("#ffffff")];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], rays = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function cap(p0, p1, rad, mat) {
    const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
    const r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 0.5 + rad + 0.5;
    add(10, { c: mid, q: [p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], rad], r, mat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const cs = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = cs;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      // Exact 3D capsule segment ray-march from front bounding sphere
      const q = p.q, bc = p.c, rad = p.r;
      const ocx = ox - bc[0], ocy = oy - bc[1], ocz = oz - bc[2];
      const bDot = ocx * dx + ocy * dy + ocz * dz;
      const dLen2 = dx * dx + dy * dy + dz * dz;
      const disc = bDot * bDot - dLen2 * (ocx * ocx + ocy * ocy + ocz * ocz - rad * rad);
      if (disc < 0) return false;
      const sq = Math.sqrt(disc);
      const tEnd = (-bDot - sq) / dLen2;
      let tCur = (-bDot + sq) / dLen2;
      const ax = q[0], ay = q[1], az = q[2], bx = q[3] - ax, by = q[4] - ay, bz = q[5] - az;
      const bl2 = bx * bx + by * by + bz * bz || 1, rCap = q[6];
      let found = false;
      for (let st = 0; st < 18; st++) {
        const px0 = ox + tCur * dx - ax, py0 = oy + tCur * dy - ay, pz0 = oz + tCur * dz - az;
        let u = (px0 * bx + py0 * by + pz0 * bz) / bl2;
        if (u < 0) u = 0; else if (u > 1) u = 1;
        const d = Math.hypot(px0 - bx * u, py0 - by * u, pz0 - bz * u) - rCap;
        if (d < 0.08) { found = true; break; }
        tCur -= Math.max(0.35, d * 0.72);
        if (tCur < tEnd) break;
      }
      if (!found) return false;
      s = tCur;
      const px0 = ox + s * dx - ax, py0 = oy + s * dy - ay, pz0 = oz + s * dz - az;
      let u = (px0 * bx + py0 * by + pz0 * bz) / bl2;
      if (u < 0) u = 0; else if (u > 1) u = 1;
      const nx = px0 - bx * u, ny = py0 - by * u, nz = pz0 - bz * u, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    let R = 17.6, checkProg = 1.0, rayT = -1, sweep = -1;
    if (t <= 7) {
      rayT = 0.25 + (t / 7) * 0.75;
      R = 18.0 + Math.sin((t / 7) * Math.PI) * 0.7;
    } else if (t <= 14) {
      sweep = (t - 7) / 7;
    } else if (t <= 18) {
      R = 17.6 - Math.sin(((t - 14) / 4) * Math.PI) * 1.1;
      checkProg = Math.max(0, 1 - (t - 14) / 4);
    } else if (t <= 30) {
      R = 17.4 + ((t - 18) / 12) * 0.5;
      checkProg = (t - 18) / 12;
    } else {
      const p = (t - 30) / 5;
      R = 17.9 + Math.sin(p * Math.PI) * 1.2;
      rayT = p * 0.25;
    }

    // Tilt coin/puck dramatically in 3D iso so thick emerald rim AND glossy face read unmistakably!
    const tiltM = mul(Rz(-0.62), Rx(-0.78));
    curM = tiltM; curT = [0, 0, 0];

    // 1. Thick beveled emerald 3D disc/puck!
    grp(() => {
      cyl(0, 0, -5.8, 3.2, R - 1.2, R, GRN, (x, y, z) => {
        const nr = Math.hypot(x, y) / R;
        if (z < 2.2) return GRN_RIM;
        if (nr > 0.85) return GRN;
        if (nr > 0.77) return GRN_RIM;
        // Upper-left glossy specular crescent
        if (x < -3 && y > 4 && nr > 0.44 && nr < 0.68) return GRN_HI;
        // Celebratory gloss sweep across disc
        if (sweep >= 0) {
          const band = (x - y) - (-34 + sweep * 68);
          if (Math.abs(band) < 4.2 && nr < 0.77) return GRN_HI;
        }
        return GRN;
      });
    }, true);

    // 2. Proud raised 3D white checkmark extruded on top of emerald face!
    const p0 = [-9.0, -1.0, 4.4];
    const p1 = [-1.8, 7.2, 4.4];
    const p2 = [10.0, -7.8, 4.4];
    if (checkProg > 0.02) {
      grp(() => {
        const s1 = Math.min(1, checkProg / 0.38);
        if (s1 > 0) {
          const ax = p0[0] + (p1[0] - p0[0]) * s1, ay = p0[1] + (p1[1] - p0[1]) * s1;
          cap(p0, [ax, ay, 4.4], 2.9, WHT);
        }
        if (checkProg > 0.38) {
          const s2 = Math.min(1, (checkProg - 0.38) / 0.62);
          const bx = p1[0] + (p2[0] - p1[0]) * s2, by = p1[1] + (p2[1] - p1[1]) * s2;
          cap(p1, [bx, by, 4.4], 2.9, WHT);
        }
      }, true);
    }

    // 3. Celebratory golden radial burst rays around puck!
    if (rayT >= 0 && rayT < 0.96) {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI * 0.125;
        const rStart = R + 2.0 + rayT * 2.4;
        const rEnd = Math.min(R + 6.8, rStart + Math.max(1.2, (1 - rayT * 0.7) * (k % 2 === 0 ? 4.0 : 2.6)));
        const pA = scr(Math.cos(a) * rStart, Math.sin(a) * rStart, 2);
        const pB = scr(Math.cos(a) * rEnd, Math.sin(a) * rEnd, 2);
        rays.push([pA, pB]);
      }
      if (rayT < 0.65) {
        const sp = scr(16, 15, 5);
        sparks.push([sp[0], sp[1], rayT < 0.3 ? 2 : 1]);
      }
    }
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; rays = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    // Golden completion rays & diamond glint with warm outline
    const rayPts = [];
    for (const [a, b] of rays) {
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let s = 0; s <= n; s++) {
        const tx = Math.round(a[0] + (b[0] - a[0]) * s / n), ty = Math.round(a[1] + (b[1] - a[1]) * s / n);
        rayPts.push([tx, ty, s < 2 ? RAY_C[2] : RAY_C[1]]);
      }
    }
    for (const [cx, cy, r] of sparks) {
      rayPts.push([cx, cy, RAY_C[2]]);
      for (let k = 1; k <= r; k++) rayPts.push([cx - k, cy, RAY_C[1]], [cx + k, cy, RAY_C[1]], [cx, cy - k, RAY_C[1]], [cx, cy + k, RAY_C[1]]);
    }
    for (const [tx, ty] of rayPts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = tx + dx, yy = ty + dy;
        if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, RAY_O);
      }
    }
    for (const [tx, ty, c] of rayPts) put(tx, ty, c);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return check_circle_done_ui_iso;
},
function(){
const sugar_glider_glide_iso = (() => {
  // 皮膜を広げて滑空するフクロモモンガ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 32, 48], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#26222e"), WHITE = hx("#f6f7fa"), EYE = hx("#14101a");
  const WIND = hx("#d8eeff"), WIND_K = hx("#5886ad");
  const FUR = ramp("#adb3c4", 0.54);
  const CREAM = ramp("#e6dbd0", 0.36);
  const STRIPE = ramp("#3a3345", 0.48);
  const PINK = ramp("#ed9aa5", 0.42);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], stamps = [], streaks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  function wing(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
  }
  function stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const flut = Math.sin(ph * 2) * 1.2;
    const blink = (t === 22 || t === 23);

    // Angle sugar glider diving gracefully across iso toward front-right-up (+x)!
    const baseM = mul(Rz(-0.28), mul(Ry(-0.32), Rx(0.24)));
    curM = baseM; curT = [0, 0, bob];

    // 1. Long fluffy waving bushy tail with dark charcoal tip (-x trailing!)
    grp(() => {
      for (let s = 0; s < 8; s++) {
        const f = s / 7;
        const tx = -9.5 - f * 17.5;
        const ty = Math.sin(f * Math.PI * 1.4 + ph) * 3.8;
        const tz = -1.5 - f * 2.5 + Math.cos(f * Math.PI + ph) * 1.6;
        const rad = 2.8 + Math.sin(f * Math.PI) * 1.6;
        ell(tx, ty, tz, rad + 0.5, rad, rad * 0.9, f > 0.7 ? STRIPE : FUR);
      }
    }, true);

    // 2. Wide stretched patagium gliding membranes (left +y & right -y wings!)
    grp(() => {
      wing(-0.9, 1.0 + flut * 0.25, [[-9.5, 3], [7.5, 4], [11.5, 20.5], [-11.5, 19.0]], FUR, (x, y, z, nz) => {
        if (y > 16.5 || x > 8.6) return STRIPE;
        return nz < -0.45 ? CREAM : FUR;
      });
      wing(-0.9, 1.0 - flut * 0.25, [[-9.5, -3], [-11.5, -19.0], [11.5, -20.5], [7.5, -4]], FUR, (x, y, z, nz) => {
        if (y < -16.5 || x > 8.6) return STRIPE;
        return nz < -0.45 ? CREAM : FUR;
      });
      // Cute splayed tiny pink paws at the 4 kite corners!
      ell(11.8, 20.5, 0.5 + flut * 0.3, 2.4, 2.1, 1.5, PINK);
      ell(-12.0, 18.8, 0.5 + flut * 0.3, 2.3, 2.0, 1.4, PINK);
      ell(11.8, -20.5, 0.5 - flut * 0.3, 2.4, 2.1, 1.5, PINK);
      ell(-12.0, -18.8, 0.5 - flut * 0.3, 2.3, 2.0, 1.4, PINK);
    }, true);

    // 3. Plump oval gray-white torso with dark charcoal dorsal stripe!
    grp(() => {
      ell(-1.0, 0, 1.0, 11.2, 6.8, 5.2, FUR, (x, y, z) => {
        if (z > 3.6 && Math.abs(y) < 1.85) return STRIPE;
        if (z < 0.2) return CREAM;
        return FUR;
      });
    }, true);

    // 4. Adorable round sugar glider head + ears + HUGE glossy eyes (+x nose!)
    grp(() => {
      ell(10.8, 0, 4.6, 7.6, 7.8, 6.8, FUR, (x, y, z) => {
        if (z > 8.2 && Math.abs(y) < 1.5) return STRIPE;
        if (x > 13.5 && z < 4.5 && Math.abs(y) < 4.5) return CREAM;
        return FUR;
      });
      // Large rounded ears with pink interiors
      ell(8.2, 6.4, 10.6, 2.4, 3.2, 3.6, FUR);
      ell(9.2, 6.4, 10.4, 1.5, 2.0, 2.4, PINK);
      ell(8.2, -6.4, 10.6, 2.4, 3.2, 3.6, FUR);
      ell(9.2, -6.4, 10.4, 1.5, 2.0, 2.4, PINK);
      // Button pink nose tip!
      ell(18.0, 0, 4.0, 1.4, 1.5, 1.2, PINK);
    }, true);

    // Big glossy black eyes & dark mask rings stamped onto front face!
    const eyeRows = blink
      ? ["SSS...SSS", "KKK...KKK"]
      : [".SS...SS.", "SWK...WKS", "SKK...KKS", ".KW...WK."];
    stamp([16.8, 1.0, 6.0], eyeRows, { S: STRIPE[1], K: EYE, W: WHITE }, 9);

    // 5. Crisp wind-speed streaks zooming past from upper-right to lower-left!
    const wA = (t % 18) / 18, wB = ((t + 9) % 18) / 18;
    streaks.push([Math.round(62 - wA * 18), Math.round(14 + wA * 11), 5]);
    streaks.push([Math.round(58 - wB * 18), Math.round(48 + wB * 10), 4]);
    curM = null; curT = null;
  }

  function render(t) {
    prims = []; stamps = []; streaks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [sx, sy, sd, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = sx - (w >> 1) + k, y = sy - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && col[i] && dep[i] <= sd) put(x, y, pal[ch]);
      }
    }
    for (const [ox, oy, ln] of streaks) {
      for (let k = 0; k < ln; k++) {
        const tx = ox - k, ty = oy + (k >> 1);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, WIND_K);
        }
      }
      for (let k = 0; k < ln; k++) put(ox - k, oy + (k >> 1), WIND);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sugar_glider_glide_iso;
},
function(){
const flaky_almond_croissant_iso = (() => {
  // 粉砂糖舞うアーモンドクロワッサン　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [52, 22, 16], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#361a0e"), WHITE = hx("#ffffff"), SUGAR_C = hx("#d9e3f0"), SUGAR_O = hx("#8ba1b8"), GOLD_S = hx("#ffea8f");
  const CRUST = ramp("#d98b32", 0.56);
  const CRUST_DK = ramp("#8c4215", 0.50);
  const ALM = ramp("#e3bf8c", 0.44);
  const ALM_DK = ramp("#9c6533", 0.45);
  const SUGAR_F = flat("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }
  function flake(x, y, r, c) { sparks.push([x, y, r, c]); }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 1.4;
    const sceneM = mul(Rz(-0.52), Rx(-0.18));

    // 1. Curved segmented crescent croissant built from 7 plump overlapping flaky pastry horns!
    const segs = [
      { a: -1.16, rx: 5.2, ry: 4.8, rz: 4.2, z: 0.5 },
      { a: 1.16, rx: 5.2, ry: 4.8, rz: 4.2, z: 0.5 },
      { a: -0.78, rx: 7.4, ry: 6.4, rz: 5.8, z: 2.2 },
      { a: 0.78, rx: 7.4, ry: 6.4, rz: 5.8, z: 2.2 },
      { a: -0.39, rx: 9.2, ry: 7.8, rz: 7.6, z: 3.8 },
      { a: 0.39, rx: 9.2, ry: 7.8, rz: 7.6, z: 3.8 },
      { a: 0.0, rx: 10.6, ry: 8.8, rz: 9.0, z: 4.6 }
    ];
    const R_ARC = 16.5;
    for (let s = 0; s < segs.length; s++) {
      const g = segs[s];
      const cx = Math.sin(g.a) * R_ARC;
      const cy = Math.cos(g.a) * R_ARC - R_ARC + 4.5;
      grp(() => {
        curM = mul(sceneM, Rz(-g.a));
        curT = [0, 0, bounce];
        ell(cx, cy, g.z, g.rx, g.ry, g.rz, CRUST, (x, y, z) => {
          const lx = x - cx, ly = y - cy, lz = z - g.z;
          // Powdered sugar dusting clinging across upper ridges!
          if (lz > g.rz * 0.52 && ((Math.floor(lx * 3 + ly * 5 + s) % 5) === 0)) return SUGAR_F;
          // Laminated golden flaky ridge layers
          const ridge = Math.sin((lx * 0.8 + ly * 0.25) * 1.45);
          if (ridge < -0.62) return CRUST_DK;
          return CRUST;
        });
      }, true);
    }

    // 2. Rich scattering of toasted sliced almond petals resting proud on the golden crown!
    const alms = [
      { x: 0, y: 4.2, z: 13.4, rx: 3.6, ry: 2.1, rz: 0.9, r: -0.3 },
      { x: -6.8, y: 2.2, z: 11.4, rx: 3.3, ry: 1.9, rz: 0.9, r: 0.45 },
      { x: 6.8, y: 2.2, z: 11.4, rx: 3.3, ry: 1.9, rz: 0.9, r: -0.5 },
      { x: -12.0, y: -1.4, z: 8.6, rx: 2.9, ry: 1.8, rz: 0.9, r: 0.6 },
      { x: 12.0, y: -1.4, z: 8.6, rx: 2.9, ry: 1.8, rz: 0.9, r: -0.6 },
      { x: -2.8, y: 8.6, z: 11.2, rx: 3.0, ry: 1.8, rz: 0.9, r: 0.2 },
      { x: 3.4, y: 8.0, z: 11.0, rx: 2.9, ry: 1.7, rz: 0.9, r: -0.25 },
      { x: 0.5, y: 0.2, z: 12.5, rx: 3.1, ry: 1.8, rz: 0.9, r: 0.35 }
    ];
    grp(() => {
      for (const a of alms) {
        curM = mul(sceneM, mul(Rz(a.r), Rx(0.24)));
        curT = [0, 0, bounce];
        ell(a.x, a.y, a.z, a.rx, a.ry, a.rz, ALM, (x, y) => {
          const dx = (x - a.x) / a.rx, dy = (y - a.y) / a.ry;
          return dx * dx + dy * dy > 0.68 ? ALM_DK : ALM;
        });
      }
    }, true);

    curM = null; curT = null;

    // 3. Falling powdered sugar specks & golden bakery warmth sparkles!
    const flakes = [
      { ox: -15, off: 0 }, { ox: -6, off: 7 }, { ox: 4, off: 14 },
      { ox: 12, off: 21 }, { ox: 19, off: 28 }, { ox: -1, off: 32 }
    ];
    for (const fl of flakes) {
      const a = (t + fl.off) % N;
      if (a < 22) {
        const f = a / 22;
        const p = scr(fl.ox + Math.sin(f * Math.PI * 2 + fl.off) * 2.0, 2, 24 - f * 14);
        flake(p[0], p[1], a >= 6 && a <= 12 && fl.off % 14 === 0 ? 1 : 0, a < 14 ? WHITE : SUGAR_C);
      }
    }
    if (t < 10 || (t >= 18 && t < 26)) { const p = scr(-12, 6, 17); flake(p[0], p[1], 1, GOLD_S); }
    if (t >= 9 && t < 20) { const p = scr(13, 4, 15); flake(p[0], p[1], 1, GOLD_S); }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SUGAR_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return flaky_almond_croissant_iso;
},
function(){
const crossed_fingers_luck_iso = (() => {
  // 幸運を祈るクロス指サイン　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [54, 22, 32], L = [255, 246, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#361a1d"), GOLD_K = hx("#6b400c"), WHITE = hx("#ffffff");
  const SKIN = ramp("#e89e78", 0.52);
  const SKIN_LT = ramp("#f5c29d", 0.40);
  const NAIL = ramp("#fff3e8", 0.22);
  const CUFF = ramp("#3b79a1", 0.54);
  const GOLD = ramp("#f5c238", 0.42);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function cap(p0, p1, rad, mat) {
    const mid = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
    const r = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 0.5 + rad + 0.5;
    add(10, { c: mid, q: [p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], rad], r, mat });
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-8) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 10) {
      const q = p.q, bc = p.c, rad = p.r;
      const ocx = ox - bc[0], ocy = oy - bc[1], ocz = oz - bc[2];
      const bDot = ocx * dx + ocy * dy + ocz * dz;
      const disc = bDot * bDot - 3 * (ocx * ocx + ocy * ocy + ocz * ocz - rad * rad);
      if (disc < 0) return false;
      const sq = Math.sqrt(disc);
      const tEnd = (-bDot - sq) / 3;
      let tCur = (-bDot + sq) / 3;
      const ax = q[0], ay = q[1], az = q[2], bx = q[3] - ax, by = q[4] - ay, bz = q[5] - az;
      const bl2 = bx * bx + by * by + bz * bz || 1, rCap = q[6];
      let found = false;
      for (let st = 0; st < 18; st++) {
        const px0 = ox + tCur * dx - ax, py0 = oy + tCur * dy - ay, pz0 = oz + tCur * dz - az;
        let u = (px0 * bx + py0 * by + pz0 * bz) / bl2;
        if (u < 0) u = 0; else if (u > 1) u = 1;
        const d = Math.hypot(px0 - bx * u, py0 - by * u, pz0 - bz * u) - rCap;
        if (d < 0.08) { found = true; break; }
        tCur -= Math.max(0.35, d * 0.72);
        if (tCur < tEnd) break;
      }
      if (!found) return false;
      s = tCur;
      const px0 = ox + s * dx - ax, py0 = oy + s * dy - ay, pz0 = oz + s * dz - az;
      let u = (px0 * bx + py0 * by + pz0 * bz) / bl2;
      if (u < 0) u = 0; else if (u > 1) u = 1;
      const nx = px0 - bx * u, ny = py0 - by * u, nz = pz0 - bz * u, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const sq = Math.sin(ph * 2) * 0.45;

    // 1. Teal-blue sleeve cuff grounding wrist at bottom (z: -2..6)
    grp(() => {
      cyl(-1, 0, -2 + bob, 6.2 + bob, 7.6, 8.0, CUFF);
      ell(-1, 0, 6.0 + bob, 8.0, 6.8, 2.0, CUFF);
    }, true);

    // 2. Warm sculpted palm mass facing bright viewer side (+y)
    grp(() => {
      ell(0, 0.5, 14.2 + bob, 9.6, 5.8, 9.2, SKIN);
    }, true);

    // 3. BACK finger: INDEX finger rising cleanly slightly right!
    grp(() => {
      cap([-1.5, -1.2, 20.0 + bob], [4.0 - sq, -2.5, 38.5 + bob], 3.7, SKIN);
      ell(4.5 - sq, -0.5, 39.2 + bob, 2.1, 1.4, 2.2, NAIL);
    }, true);

    // 4. FRONT finger: MIDDLE finger unmistakably crossing LEFT in front of index!
    grp(() => {
      cap([5.2, 1.2, 20.0 + bob], [0.5, 4.8, 28.5 + bob], 3.6, SKIN_LT);
      cap([0.5, 4.8, 28.5 + bob], [-5.2 + sq, 6.2, 37.5 + bob], 3.4, SKIN_LT);
      ell(-5.4 + sq, 8.2, 38.2 + bob, 2.1, 1.4, 2.2, NAIL);
    }, true);

    // 5. Curled RING & PINKY fingers tucked down against palm (+x side)
    grp(() => {
      ell(7.5, 3.0, 17.5 + bob, 3.8, 4.0, 4.6, SKIN);
      ell(11.0, 0.8, 14.5 + bob, 3.2, 3.4, 3.8, SKIN);
    }, true);

    // 6. Sculpted THUMB tucked forward over palm across curled fingers!
    grp(() => {
      cap([-8.8, 2.8, 12.2 + bob], [1.8, 6.4, 15.6 + bob], 4.1, SKIN_LT);
      ell(2.4, 7.6, 16.0 + bob, 2.0, 1.5, 2.0, NAIL);
    }, true);

    // 7. Twinkling golden LUCKY STARS orbiting closely around crossed fingertips!
    const stars = [
      { p: [-14, 2, 36], o: 0, maxR: 3 },
      { p: [14, -4, 38], o: 9, maxR: 2 },
      { p: [-11, 6, 25], o: 18, maxR: 2 },
      { p: [15, 2, 27], o: 27, maxR: 3 },
      { p: [-1, 0, 43], o: 13, maxR: 2 }
    ];
    for (const s of stars) {
      const a = (t + s.o) % N;
      if (a < 22) {
        const r = (a >= 5 && a <= 11) ? s.maxR : (a >= 2 && a <= 16 ? Math.min(2, s.maxR) : 1);
        star([s.p[0], s.p[1], s.p[2] + Math.sin(ph + s.o) * 1.1], r, r >= 2 ? GOLD[3] : GOLD[4]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [cx, cy, r, c] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, GOLD_K);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return crossed_fingers_luck_iso;
},
function(){
const wooden_pill_organizer_iso = (() => {
  // 曜日ごとに分かれた木製ピルケース　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [52, 28, 30], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#30211c"), WHITE = hx("#ffffff"), SHINE_O = hx("#8ba4ba"), SHINE_S = hx("#d8f0ff");
  const WOOD = ramp("#d9b38c", 0.52);
  const WOOD_DK = ramp("#9c724d", 0.50);
  const WOOD_IN = ramp("#825d3d", 0.52);
  const BRASS = ramp("#d9a738", 0.50);
  const PILLS = [
    ramp("#e04a57", 0.46), // Sun coral-red
    ramp("#f09432", 0.44), // Mon peach-orange
    ramp("#f5cc38", 0.40), // Tue sunny yellow
    ramp("#44bf74", 0.44), // Wed mint-green
    ramp("#46a2eb", 0.44), // Thu sky-blue
    ramp("#9d65e3", 0.46), // Fri lavender
    ramp("#dce8f2", 0.30)  // Sat clean white
  ];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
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
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function star(p, r) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r]); }

  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lidAng = 1.18 + 0.22 * Math.cos(ph); // smoothly hinged open!
    const sweep = ((t + 4) % N) / N;

    // Slight gentle yaw so all 7 recessed compartments face down-left/front brightly!
    const W = 21.0, D = 7.4, H = 8.4; // total box width = 42, depth = 14.8, height = 8.4
    const wallT = 1.15;
    const innerW = W * 2 - wallT * 2;
    const slotW = innerW / 7;
    const grain = (x, y, z) => (Math.floor(x * 0.7 + z * 1.4 + y * 0.3) % 7 === 0) ? WOOD_DK : WOOD;

    // 1. Hollow recessed pale-wood organizer tray (floor + 4 outer walls + 6 slim dividers!)
    grp(() => {
      box(0, 0, 1.4, W, D, 1.4, WOOD, grain); // bottom base slab
      box(0, D - wallT * 0.5, H * 0.5, W, wallT * 0.5, H * 0.5, WOOD, grain); // bright front wall (+y)
      box(0, -D + wallT * 0.5, H * 0.5, W, wallT * 0.5, H * 0.5, WOOD, grain); // back hinge wall (-y)
      box(W - wallT * 0.5, 0, H * 0.5, wallT * 0.5, D, H * 0.5, WOOD, grain); // right wall (+x)
      box(-W + wallT * 0.5, 0, H * 0.5, wallT * 0.5, D, H * 0.5, WOOD, grain); // left wall (-x)
      // Interior shaded floor surface
      box(0, 0, 2.9, W - wallT, D - wallT, 0.25, WOOD_IN);
      // 6 slim birch divider slats separating the 7 weekday slots!
      for (let d = 1; d < 7; d++) {
        const dx = -W + wallT + d * slotW;
        box(dx, 0, H * 0.5 + 0.2, 0.42, D - wallT, H * 0.5 - 0.6, WOOD);
      }
      // Small brass front clasp tab at center of front-left wall (+y)
      box(0, D + 0.6, 7.6, 2.2, 0.75, 1.4, BRASS);
      // 7 matching tiny color-coded weekday marker pips along front lip!
      for (let d = 0; d < 7; d++) {
        const cx = -W + wallT + (d + 0.5) * slotW;
        ell(cx, D + 0.25, 4.4, 1.1, 0.5, 1.1, PILLS[d]);
      }
    }, true);

    // 2. Colorful glossy 3D pills & capsules nestled inside all 7 recessed compartments!
    for (let d = 0; d < 7; d++) {
      const cx = -W + wallT + (d + 0.5) * slotW;
      const mat = PILLS[d];
      grp(() => {
        if (d % 2 === 1) {
          ell(cx, 0.0, 5.4, 1.9, 3.6, 2.1, mat);
        } else {
          ell(cx, 0.0, 5.1, 2.2, 2.2, 1.7, mat);
        }
      }, true);
    }

    // 3. Two tiny brass hinges along back lip (-y, z = H)
    grp(() => {
      box(-11, -D - 0.2, H, 2.0, 0.9, 0.9, BRASS);
      box(11, -D - 0.2, H, 2.0, 0.9, 0.9, BRASS);
    }, true);

    // 4. Hinged pale-wood LID pivoting cleanly open around back hinge (-y = -D, z = H)!
    grp(() => {
      rot(Rx(-lidAng), [0, -D, H], [0, 0, 0]);
      box(0, 0, H + 1.0, W, D, 1.0, WOOD, (x, y, z) => {
        if (z < H + 0.5 && Math.abs(x) < W - 2.2 && Math.abs(y) < D - 1.8) return WOOD_DK;
        return grain(x, y, z);
      });
      end();
    }, true);

    // Store shine sweep pos via spark metadata in render
    if (t < 10 || (t >= 20 && t <= 28)) star([16, -5, 22], (t < 5 || (t >= 22 && t <= 26)) ? 2 : 1);
    if (t >= 6 && t <= 16) star([-16, 4, 13], 1);
    return sweep;
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const sweep = build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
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
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // Crisp pure-white diagonal shine streak sweeping smoothly across open case & pills!
    const shX = 6 + ((sweep - 0.08) / 0.72) * 68;
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        if (sweep > 0.14 && sweep < 0.78) {
          const diag = (x + (y - 40) * 0.6) - shX;
          if (Math.abs(diag) < 1.2 && c !== lin[i]) c = Math.abs(diag) < 0.6 ? WHITE : SHINE_S;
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
    for (const [cx, cy, r] of sparks) {
      const pts = [[cx, cy]];
      for (let k = 1; k <= r; k++) pts.push([cx - k, cy], [cx + k, cy], [cx, cy - k], [cx, cy + k]);
      for (const [tx, ty] of pts) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = tx + dx, yy = ty + dy;
          if (xx >= 2 && yy >= 2 && xx <= size - 3 && yy <= size - 3 && !buf[yy * size + xx]) put(xx, yy, SHINE_O);
        }
      }
      for (const [tx, ty] of pts) put(tx, ty, (tx === cx && ty === cy) ? WHITE : SHINE_S);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_pill_organizer_iso;
}
]);
