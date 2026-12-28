window.pixelBatch("6641-iso",[
function(){
const obsidian_lava_ledge_iso = (() => {
  // 溶岩が脈打つ黒曜石の足場　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [20, 14, 34], L = [180, 165, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), EMBER_HI = hx("#ffe252"), EMBER_OR = hx("#ff681f");
  const obs = ramp("#3b3354", 0.50);
  const obsDark = ramp("#28213a", 0.52);
  const lavaHot = flat("#ffe45e");
  const lavaMid = flat("#ff6d1f");
  const lavaCool = flat("#b82924");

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
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 2);

    const lavaColor = (d) => {
      if (d < 0.8 + pulse * 0.45) return lavaHot;
      if (d < 1.85 + pulse * 0.55) return lavaMid;
      return lavaCool;
    };

    const rockPat = (x, y, z) => {
      // Glowing branching molten fissures cutting dramatically across the top slab & vertical cliffs!
      if (z > 6.4) {
        const crack1 = Math.abs(x * 0.7 - y * 0.65 - Math.sin(y * 0.25) * 4.0);
        const crack2 = Math.abs(x * 0.55 + y * 0.8 - 2.0);
        if (crack1 < 2.2) return lavaColor(crack1);
        if (x > -2 && crack2 < 1.9) return lavaColor(crack2);
        return obs;
      }
      // Vertical magma veins spilling downward across the jagged obsidian cliff faces
      const v1 = Math.abs(x - 3.5 + Math.sin(z * 0.45) * 2.5);
      const v2 = Math.abs(y - 4.0 - Math.cos(z * 0.4) * 2.2);
      if (z > -10 && (y > 8 || x > 8)) {
        if (v1 < 2.0) return lavaColor(v1);
        if (v2 < 2.0) return lavaColor(v2);
      }
      return z < -6 ? obsDark : obs;
    };

    // Broad jagged flat-topped hexagonal obsidian platform
    const hexTop = [
      [-18, -10], [-4, -19], [16, -15], [20, 4], [12, 18], [-8, 19], [-20, 8]
    ];
    S.vpr(0.5, 7.2, hexTop, obs, rockPat);

    // Tapered craggy angular cliff underside shards giving genuine 3D floating ledge silhouette
    S.cyl(0, 0, -21.0, 1.0, 2.2, 18.8, obsDark, rockPat);
    S.cyl(-8.0, 7.0, -14.5, 1.5, 1.5, 8.8, obsDark, rockPat);
    S.cyl(8.5, -5.0, -13.0, 1.5, 1.4, 8.4, obsDark, rockPat);
    S.cyl(5.0, 8.5, -16.5, 1.5, 1.6, 8.2, obsDark, rockPat);

    // Tiny rising glowing magma ember sparks
    const embers = [[-5, 6, 0], [8, -2, 14], [2, 10, 28], [-10, -4, 40]];
    for (const e of embers) {
      const u = ((t + e[2]) % N) / N;
      const p = scr(e[0] + Math.sin(u * Math.PI * 2) * 1.4, e[1], 8.0 + u * 18.0);
      sparks.push([p[0], p[1], u < 0.5 ? EMBER_HI : EMBER_OR]);
    }
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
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
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return obsidian_lava_ledge_iso;
},
function(){
const knit_pom_earmuffs_iso = (() => {
  // ぽんぽん付き白いニット耳当て　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [72, 48, 86], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CORD = hx("#d4c6dc");
  const knitWhite = ramp("#f1edf5", 0.42);
  const knitSeam = ramp("#d7cee2", 0.46);
  const blushPad = ramp("#f2d2dc", 0.36);
  const cuff = ramp("#be8769", 0.50);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        seg.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]));
        tot += seg[i];
      }
      const st = step || 2.1, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof pat === "function" ? mat : mat, pat);
        }
      });
    },
    line(p, q, c) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); }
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
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const cablePat = (x, y, z) => (Math.sin((x + z * 0.65) * 1.4) * Math.cos((y - z * 0.4) * 1.2) > 0.35) ? knitSeam : knitWhite;

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bounce = Math.sin(a * 2) * 2.0;
    const pomLag = Math.sin(a * 2 - 0.8) * 1.8;

    S.rot(Rx(Math.sin(a) * 0.05), [0, 0, 8], [0, 0, bounce]);

    // Cozy arched white cable-knit headband curving overhead in true 3D iso depth
    S.chain([
      [-15.0, 4.0, 6.8], [-13.5, 3.5, 16.5], [-7.5, 2.0, 22.8],
      [0.0, 0.0, 24.6], [7.5, -2.0, 22.8], [13.5, -3.5, 16.5], [15.0, -4.0, 6.8]
    ], 3.3, 3.3, knitWhite, cablePat, 2.4);

    // Warm tan leather hinge collars attaching the knit band to both plush muffs
    S.cyl(-15.0, 4.0, 4.2, 8.5, 3.9, 3.9, cuff, null);
    S.cyl(15.0, -4.0, 4.2, 8.5, 3.9, 3.9, cuff, null);

    // Fluffy plush round white earmuffs angled slightly inward with soft blush inner cushions
    S.grp(() => {
      S.ell(-15.5, 4.2, -1.5, 8.6, 8.0, 8.6, knitWhite, null);
      S.ell(-11.8, 3.2, -1.5, 4.5, 6.4, 6.8, blushPad, null);
    }, true);
    S.grp(() => {
      S.ell(15.5, -4.2, -1.5, 8.6, 8.0, 8.6, knitWhite, null);
      S.ell(11.8, -3.2, -1.5, 4.5, 6.4, 6.8, blushPad, null);
    }, true);

    // Cute dangling fluffy pom-poms swinging softly beneath each earmuff with clear cord gap!
    const lp = [-15.5, 4.2, -19.2 + pomLag * 0.6];
    const rp = [15.5, -4.2, -19.2 - pomLag * 0.6];
    S.line([-15.5, 4.2, -9.8], lp, CORD);
    S.line([15.5, -4.2, -9.8], rp, CORD);
    S.ball(lp, 4.5, knitWhite, null);
    S.ball(rp, 4.5, knitWhite, null);

    S.glint([-18, 8, 2], WHITE);
    S.glint([-4, 1, 27], WHITE);
    S.end();
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !col[y * size + x]) buf[y * size + x] = s[2];
      }
    }
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return knit_pom_earmuffs_iso;
},
function(){
const spiced_chai_clay_cup_iso = (() => {
  // 素焼きカップの湯気立つチャイ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [52, 22, 42], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const clay = ramp("#c97345", 0.50);
  const clayBand = ramp("#a85531", 0.52);
  const clayIn = ramp("#7d3d27", 0.54);
  const chai = ramp("#e8cca0", 0.34);
  const chaiRim = ramp("#d6b280", 0.40);
  const spice = ramp("#6b3b24", 0.56);
  const cinStick = ramp("#a55930", 0.50);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 24 >= 12) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 24 + seed) * 2.0);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); }
  };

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
            hnx = -wx / l; hny = -wy / l; hnz = 0.2;
          }
        }
      }
    } else {
      if (sb < lo) return false;
      s = sb;
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
      hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const ripple = Math.sin(a * 2) * 0.5;

    const cupPat = (x, y, z, inn, nz) => {
      if (inn && nz > 0.55) {
        const d = Math.hypot(x, y);
        if (d > 11.5) return chaiRim;
        // Cardamom / cinnamon spice specks floating on creamy chai surface
        const speck = ((Math.round(x * 1.9 + 40) * 13 + Math.round(y * 1.9 + 40) * 7) % 19);
        if (speck === 0 && d < 10.5) return spice;
        if (Math.abs(d - 5.5 - ripple) < 0.7) return chaiRim;
        return chai;
      }
      if (inn) return clayIn;
      if (nz > 0.55) return clay;
      // Rustic wheel-thrown horizontal terracotta ridges
      return ((z + 40) % 4.0) < 1.2 ? clayBand : clay;
    };

    // Classic chunky handleless terracotta clay kulhad chai cup
    S.tube(0, 0, -16.5, 13.0, 14.2, 19.6, 2.8, 8.8, clay, cupPat);

    // Subtle foot ring base under the terracotta cup
    S.cyl(0, 0, -19.0, -16.2, 12.6, 14.0, clayBand, null);

    // Rolled brown cinnamon stick leaning proudly out toward upper-right!
    S.rot(mul(Ry(0.46), Rx(-0.34)), [4, -4, 8]);
    S.grp(() => {
      S.tube(4, -4, 6.0, 26.8, 3.1, 3.1, 1.1, 24.4, cinStick, (x, y, z, inn) => inn ? spice : cinStick);
    }, true);
    S.end();

    // Sweet curling white pixel steam rising gracefully from the warm spiced chai
    S.steam([-6, 2, 13], 22, t, 0);
    S.steam([1, 6, 14], 20, t, 4);
    S.steam([-2, -6, 14], 18, t, 8);

    S.glint([-8, 6, 10], WHITE);
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return spiced_chai_clay_cup_iso;
},
function(){
const wooden_marionette_cat_iso = (() => {
  // 糸で踊る木製あやつり黒猫　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [22, 16, 36], L = [225, 215, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#251728"), STRING = hx("#f7ecd0"), EYE = hx("#ffe24d"), NOSE = hx("#ff8ca8");
  const wood = ramp("#ba8350", 0.50);
  const cat = ramp("#403a4f", 0.48);
  const joint = ramp("#786d8c", 0.44);
  const collar = ramp("#de3c4a", 0.46);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [a, b, 0, d]);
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
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c) { stamps.push([0, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([1, s[0], s[1], s[2] + tol, rows, pal]); }
  };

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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const tiltBar = Math.sin(a * 2) * 0.16;
    const kickL = Math.sin(a * 2) * 5.2;
    const kickR = -kickL;
    const bob = Math.sin(a * 4) * 1.1;

    // Floating wooden cross-bar marionette controller tilted dynamically with the beat
    S.rot(Ry(tiltBar), [0, 0, 26]);
    const barL = world(-14, 0, 26);
    const barR = world(14, 0, 26);
    const barC = world(0, 0, 26);
    S.grp(() => {
      S.box(0, 0, 26, 15.0, 1.8, 1.6, wood, null);
      S.box(0, 0, 26, 1.8, 11.0, 1.6, wood, null);
    }, true);
    S.end();

    // Cute compact black wooden cat puppet facing left-front (+y) with alternating dancing limbs
    S.rot(Rz(Math.sin(a) * 0.09), [0, 0, 0], [0, 0, bob]);
    // Head + pointed triangular cat ears
    S.grp(() => {
      S.ell(0, 0, 5.5, 8.6, 8.0, 7.6, cat, null);
      S.ypr(-2.0, 2.0, [[-7.2, 9.5], [-5.2, 17.5], [-1.2, 11.5]], cat, null);
      S.ypr(-2.0, 2.0, [[1.2, 11.5], [5.2, 17.5], [7.2, 9.5]], cat, null);
    });
    // Cheerful crimson neck collar
    S.cyl(0, 0, -2.6, -0.5, 6.2, 6.0, collar, null);
    // Plump rounded torso
    S.ell(0, 0, -8.5, 7.0, 6.2, 7.4, cat, null);
    // Articulated wooden-jointed dancing arms & legs with visible limb connections
    const handL = [-11.5, 1.5, -5.0 + Math.max(0, kickL)];
    const handR = [11.5, 1.5, -5.0 + Math.max(0, kickR)];
    S.ball([-7.2, 0.5, -3.5], 2.1, joint, null);
    S.ball([7.2, 0.5, -3.5], 2.1, joint, null);
    S.ball([-9.5, 1.0, -4.3 + Math.max(0, kickL * 0.5)], 1.9, cat, null);
    S.ball([9.5, 1.0, -4.3 + Math.max(0, kickR * 0.5)], 1.9, cat, null);
    S.ball(handL, 2.6, cat, null);
    S.ball(handR, 2.6, cat, null);
    // Articulated wooden-jointed kicking legs
    const footL = [-4.8, 1.8, -19.2 + Math.max(0, kickR * 0.85)];
    const footR = [4.8, 1.8, -19.2 + Math.max(0, kickL * 0.85)];
    S.ball([-4.0, 0.5, -13.6], 2.1, joint, null);
    S.ball([4.0, 0.5, -13.6], 2.1, joint, null);
    S.ball([-4.4, 1.2, -16.4 + Math.max(0, kickR * 0.4)], 1.9, cat, null);
    S.ball([4.4, 1.2, -16.4 + Math.max(0, kickL * 0.4)], 1.9, cat, null);
    S.ball(footL, 2.9, cat, null);
    S.ball(footR, 2.9, cat, null);
    // Perky curved tail peeking behind right side
    S.ball([8.2, -3.8, -10.5], 2.4, cat, null);
    S.ball([10.5, -5.2, -6.5], 2.1, cat, null);

    // Bright glowing yellow eyes & cute pink nose stamped directly onto the cat's face
    S.stamp([0, 7.8, 5.8], [
      "yy...yy",
      "yy...yy",
      "...p..."
    ], { y: EYE, p: NOSE }, 12);

    const hLW = world(handL[0], handL[1], handL[2]);
    const hRW = world(handR[0], handR[1], handR[2]);
    const headW = world(0, 0, 12.8);
    S.end();

    // Taut marionette control strings linking the moving cross-bar directly to the dancing cat!
    S.line(barL, hLW, STRING);
    S.line(barR, hRW, STRING);
    S.line(barC, headW, STRING);
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] === 0) {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !col[y * size + x]) buf[y * size + x] = s[3];
        }
      } else {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && col[i] && dep[i] <= s[3]) buf[i] = s[5][ch];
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
return wooden_marionette_cat_iso;
},
function(){
const brass_ship_bell_wall_iso = (() => {
  // 真鍮の壁掛けマリンベル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 43, OY = 34, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 22, 42], L = [255, 252, 220];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_STAR = hx("#ffe66d");
  const brass = ramp("#e8b63a", 0.56);
  const brassDark = ramp("#8b5a20", 0.56);
  const sheen = flat("#fff4b8");
  const wallWood = ramp("#8f5832", 0.52);
  const rope = ramp("#dfd0aa", 0.44);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
      for (let i = 0; i < pts.length - 1; i++) {
        seg.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]));
        tot += seg[i];
      }
      const st = step || 2.0, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, null);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c || GOLD_STAR]); } },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); }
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
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const swing = Math.sin(a * 2) * 0.24; // Bell rings left & right briskly
    const ropeLag = Math.sin(a * 2 - 0.9) * 3.0;
    const shinePos = ((t % 24) / 24) * 34 - 17;

    // Mahogany circular wall mount plaque upper-left-back cleanly joined to the bracket arm
    S.rot(Ry(Math.PI / 2), [-17.5, 0, 13.5]);
    S.cyl(-17.5, 0, 11.8, 15.2, 9.0, 8.2, wallWood, null);
    S.end();

    // Sweeping aged-bronze gooseneck wall arm reaching forward to suspend the bell
    S.chain([[-16.0, 0, 13.8], [-8.5, 0, 18.8], [0.0, 0, 17.6], [0.0, 0, 12.2]], 2.1, 1.8, brassDark, 2.2);

    // Flared gleaming golden brass ship bell swinging from its upper yoke pivot!
    const bellPat = (x, y, z) => {
      if (z < -12.6) return brassDark;
      const d = Math.abs(x + z * 0.35 - shinePos);
      if (d < 2.2) return sheen;
      return brass;
    };

    S.rot(Ry(swing), [0, 0, 12.0]);
    S.grp(() => {
      S.ball([0, 0, 11.8], 2.9, brassDark, null);
      S.cyl(0, 0, 6.2, 10.5, 6.4, 4.2, brass, bellPat);
      S.cyl(0, 0, -2.0, 6.2, 9.8, 6.4, brass, bellPat);
      S.cyl(0, 0, -9.2, -2.0, 13.6, 9.8, brass, bellPat);
      S.cyl(0, 0, -11.6, -9.2, 14.6, 13.6, brass, bellPat);
    });
    // Bronze clapper hanging visibly beneath the flared bell lip
    S.ball([ropeLag * 0.4, 0, -16.8], 3.4, brassDark, null);
    // Braided cream rope pull lanyard + frayed bell tassel swinging cleanly below!
    S.chain([
      [ropeLag * 0.4, 0, -19.8], [ropeLag * 0.8, 0, -25.0], [ropeLag * 1.15, 0, -30.5]
    ], 1.8, 3.0, rope, 2.2);
    S.end();

    // Dazzling sparkles running across the ringing brass bell!
    S.tw(t, 8, [4, 10, 4], WHITE);
    S.tw(t, 32, [-8, 12, -5], GOLD_STAR);
    S.glint([-3, 8, 6], WHITE);
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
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
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y <= size - 3; y++) {
      for (let x = 2; x <= size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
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
return brass_ship_bell_wall_iso;
},
function(){
const shuttlecock_feather_arc_iso = (() => {
  // 羽根が綺麗なバドミントンシャトル 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 40, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk;
    const D = sh || [52, 24, 62], L = hi || [255, 252, 242];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe26a"), CYAN = hx("#cfe6ff");
  const feather = ramp("#f0f5ff", 0.50, [52, 60, 108], [255, 255, 255]);
  const featherEdge = ramp("#cbd6ed", 0.54, [44, 52, 98], [244, 249, 255]);
  const quill = ramp("#8b9bc4", 0.58, [40, 44, 82], [214, 224, 246]);
  const innerCup = ramp("#64729a", 0.62, [34, 34, 68], [164, 178, 214]);
  const cork = ramp("#fff6e8", 0.44, [88, 56, 70], [255, 255, 255]);
  const bandRed = ramp("#e03e52", 0.54, [64, 18, 44], [255, 192, 198]);
  const bandWht = ramp("#f4f6fb", 0.44, [66, 70, 106], [255, 255, 255]);
  const cord = ramp("#d8dced", 0.48, [56, 60, 96], [255, 255, 255]);

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // Build orthonormal basis where local +Z aligns to world vector dir (row-major columns X,Y,Z)
  function basisFromZ(dir) {
    const z = norm(dir);
    const up = Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bobZ = Math.sin(ph * 2) * 3.0;
    const arcX = Math.cos(ph) * 2.0;
    const spin = ph * 2;
    // Classic 3/4 side-diagonal flight angle: cork points up-right, white feather skirt fans down-left!
    const tilt = Math.sin(ph * 2) * 0.14;
    const baseM = basisFromZ([0.62, -0.70, 0.35 + tilt]);
    const center = [arcX + 2.0, -arcX * 0.4 + 2.0, bobZ - 1.5];

    curM = mul(baseM, Rz(spin)); curT = center;

    // 1. Plump rounded white cork head + crimson/white collar bands
    gid = 1; strong = true;
    ell(0, 0, 14.5, 8.2, 8.2, 9.2, cork);
    cyl(0, 0, 8.2, 13.5, 7.6, 8.2, cork);
    gid = 2; strong = true;
    cyl(0, 0, 5.2, 8.4, 7.6, 7.7, bandRed);
    gid = 3; strong = true;
    cyl(0, 0, 3.6, 5.3, 7.8, 7.6, bandWht);

    // 2. Slim dark inner core recessed inside the feather cone so feathers read solid in 3D
    gid = 4; strong = false;
    cyl(0, 0, -17.5, 3.6, 11.4, 6.2, innerCup);

    // 3. Twin woven binding cord rings gripping the quill stems
    gid = 5; strong = true;
    cyl(0, 0, -2.6, -1.2, 10.6, 9.9, cord);
    gid = 6; strong = true;
    cyl(0, 0, -9.8, -8.3, 13.8, 13.1, cord);

    // 4. 12 radially arranged 3D overlapping white feather vanes revolving smoothly in depth order!
    const count = 12;
    for (let i = 0; i < count; i++) {
      const a = spin + (i / count) * Math.PI * 2;
      const fanM = mul(baseM, mul(Rz(a), mul(Ry(-0.42), Rz(0.24))));
      const rMid = 12.6, vz = -10.5;
      const vx = Math.cos(a) * rMid, vy = Math.sin(a) * rMid;
      curM = fanM;
      curT = [
        baseM[0] * vx + baseM[1] * vy + baseM[2] * vz + center[0],
        baseM[3] * vx + baseM[4] * vy + baseM[5] * vz + center[1],
        baseM[6] * vx + baseM[7] * vy + baseM[8] * vz + center[2]
      ];
      gid = 10 + i; strong = true;
      box(0, 0, -0.5, 0.95, 4.4, 12.2, feather, (x, y, z) => {
        const uz = (z + 12.2) / 24.4; // 0 = feather tip, 1 = collar root
        const maxW = 1.6 + (1 - uz) * 2.8;
        if (Math.abs(y) > maxW) return null;
        if (uz < 0.14 && Math.hypot(y / 3.8, (uz - 0.14) / 0.14) > 1.05) return null;
        if (Math.abs(y) < 0.55) return quill;
        if (uz < 0.08) return featherEdge;
        return feather;
      });
    }

    // 5. Short crisp quill stems connecting the feather skirt into the red collar
    for (let i = 0; i < count; i++) {
      const a = spin + (i / count) * Math.PI * 2;
      const fanM = mul(baseM, mul(Rz(a), Ry(-0.34)));
      const vx = Math.cos(a) * 8.2, vy = Math.sin(a) * 8.2, vz = 0.0;
      curM = fanM;
      curT = [
        baseM[0] * vx + baseM[1] * vy + baseM[2] * vz + center[0],
        baseM[3] * vx + baseM[4] * vy + baseM[5] * vz + center[1],
        baseM[6] * vx + baseM[7] * vy + baseM[8] * vz + center[2]
      ];
      gid = 30 + i; strong = false;
      cyl(0, 0, -4.5, 3.6, 0.85, 0.72, quill);
    }

    // Flight arc sparkle dots trailing gently around the feathers
    curM = null; curT = null;
    const p1 = (t) % 24;
    if (p1 < 12) {
      const s = scr(14 + arcX, -14, 15 + bobZ * 0.5);
      sparks.push([s[0], s[1], p1 < 3 || p1 > 9 ? 1 : 2, GOLD]);
    }
    const p2 = (t + 10) % 24;
    if (p2 < 10) {
      const s = scr(-14, 10, -10 + bobZ * 0.4);
      sparks.push([s[0], s[1], 1, CYAN]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.0)) { c = lin[j]; break; }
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
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return shuttlecock_feather_arc_iso;
},
function(){
const brass_french_horn_mini_iso = (() => {
  // 渦巻き輝く小さなホルン楽器 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 43, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [64, 28, 32], L = hi || [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe97a"), NOTE = hx("#2d2142"), NOTEHI = hx("#f8d874");
  const brass = ramp("#df9f28", 0.58, [68, 28, 22], [255, 248, 194]);
  const brassHi = ramp("#f7cc54", 0.5, [88, 38, 18], [255, 255, 228]);
  const brassIn = ramp("#5b2518", 0.65, [28, 12, 16], [148, 68, 28]);
  const silver = ramp("#cfd6e6", 0.54, [52, 54, 82], [255, 255, 255]);

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basisFromZ(dir) {
    const z = norm(dir);
    const up = Math.abs(z[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], notes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, step) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / (step || Math.max(1.2, Math.min(r0, r1) * 0.72))));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
      const a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
    }
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }

  const LX = -0.3, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hin = false;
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], z0 = q[2], z1 = q[3], r0 = q[4], kk = q[5];
      const za = (z0 - oz) / dz, zb = (z1 - oz) / dz;
      const zFront = dz > 0 ? zb : za;
      const rCap = dz > 0 ? (r0 + kk * (z1 - z0)) : r0;
      const cxF = ux + zFront * dx, cyF = uy + zFront * dy;
      const hitCap = cxF * cxF + cyF * cyF <= rCap * rCap;
      let sSide = -1e9;
      const w0 = r0 + kk * (oz - z0);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-7) {
        if (Math.abs(B) > 1e-7) {
          const st = -C / (2 * B);
          const z = oz + st * dz;
          if (z >= z0 && z <= z1) sSide = st;
        }
      } else {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            const z = oz + st * dz;
            if (z >= z0 && z <= z1 && r0 + kk * (z - z0) >= 0 && st > sSide) sSide = st;
          }
        }
      }
      if (!hitCap && sSide < -1e8) return false;
      if (hitCap && zFront >= sSide) {
        s = zFront; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3 && dz > 0) {
          const ri = rCap - q[6];
          if (cxF * cxF + cyF * cyF < ri * ri) {
            hin = true;
            const zf = q[7], sf = (zf - oz) / dz;
            const rFloor = r0 + kk * (zf - z0) - q[6];
            const fx = ux + sf * dx, fy = uy + sf * dy;
            let best = -1e9, hitFloor = false;
            if (fx * fx + fy * fy <= rFloor * rFloor) { best = sf; hitFloor = true; }
            const wi0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * wi0, Ci = ux * ux + uy * uy - wi0 * wi0;
            const Di = Bi * Bi - A * Ci;
            if (Di >= 0 && Math.abs(A) > 1e-7) {
              const sqi = Math.sqrt(Di);
              for (const st of [(-Bi + sqi) / A, (-Bi - sqi) / A]) {
                const z = oz + st * dz;
                if (st < zFront && z >= zf && z <= z1 && st > best) { best = st; hitFloor = false; }
              }
            }
            if (best > -1e8) {
              s = best;
              if (hitFloor) { hnx = 0; hny = 0; hnz = 1; }
              else {
                const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
                hnx = -wx / l; hny = -wy / l; hnz = 0.25;
              }
            }
          }
        }
      } else {
        s = sSide;
        const x = ux + s * dx, y = uy + s * dy, r = r0 + kk * (oz + s * dz - z0);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const outerPts = [], innerPts = [], mouthPts = [];
  for (let i = 0; i <= 26; i++) {
    const a = -0.35 + (i / 26) * Math.PI * 1.92;
    outerPts.push([Math.cos(a) * 16.5, -Math.sin(a) * 1.5, Math.sin(a) * 16.5]);
  }
  for (let i = 0; i <= 18; i++) {
    const a = 0.25 + (i / 18) * Math.PI * 1.72;
    innerPts.push([Math.cos(a) * 10.6 - 0.5, 2.2, Math.sin(a) * 10.6 - 0.2]);
  }
  mouthPts.push([-14, -1.5, 11], [-18.5, -2.5, 16], [-21.5, -3, 19.5]);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.5;
    const sway = Math.sin(ph) * 0.08;
    const shimmer = (t % 24) / 24;
    const baseM = mul(Rz(-0.56 + sway), mul(Rx(-0.18 + Math.cos(ph * 2) * 0.05), Ry(0.08)));
    const center = [-1.5, 1.5, bob - 1.0];

    curM = baseM; curT = center;
    gid = 1; strong = true;
    chain(outerPts, 4.1, 4.6, (u) => {
      const d = Math.abs(((u - shimmer + 1) % 1) - 0.5);
      return d > 0.43 ? brassHi : brass;
    }, 2.4);

    gid = 2; strong = true;
    chain(innerPts, 3.0, 3.2, brass, 2.2);

    for (let i = -1; i <= 1; i++) {
      gid = 4 + i; strong = true;
      cyl(i * 4.8, 0.2, -5.5, 7.2, 2.1, 2.1, brass);
      cyl(i * 4.8, 0.2, 7.2, 9.6, 1.5, 1.5, silver);
      ell(i * 4.8, 0.2, 10.2, 2.0, 2.0, 1.2, brassHi);
    }
    gid = 8; strong = false;
    cyl(-5.8, -0.4, 2.5, 3.6, 1.6, 1.6, silver);
    cyl(5.8, -0.4, 2.5, 3.6, 1.6, 1.6, silver);

    gid = 9; strong = true;
    chain(mouthPts, 2.3, 1.7, brassHi, 2.2);
    ell(-22.2, -3.2, 20.5, 2.4, 2.4, 2.2, silver);

    // Flared hollow brass bell oriented so viewer looks right into the deep warm interior bore!
    const bellM = basisFromZ([0.72, 0.52, 0.46]);
    const bxLocal = 14.2, byLocal = 4.6, bzLocal = -1.5;
    curM = bellM;
    curT = [
      baseM[0] * bxLocal + baseM[1] * byLocal + baseM[2] * bzLocal + center[0],
      baseM[3] * bxLocal + baseM[4] * byLocal + baseM[5] * bzLocal + center[1],
      baseM[6] * bxLocal + baseM[7] * byLocal + baseM[8] * bzLocal + center[2]
    ];
    gid = 10; strong = true;
    tube(0, 0, -9.0, 6.0, 3.8, 10.4, 1.8, -3.5, brassHi, (x, y, z, inside) => {
      return inside ? brassIn : brassHi;
    });

    // Floating musical eighth note + golden motes drifting cleanly from bell mouth
    const noteU = (t % 24) / 24;
    const ns = scr(2.0 + noteU * 2.5, 1.0, 10.5 + noteU * 11.5);
    notes.push([ns[0] + Math.round(Math.sin(noteU * Math.PI * 2) * 1.5), ns[1] - 4, noteU]);
    const g1 = scr(4.0, 4.0, 12.0);
    const gp = (t + 6) % 24;
    if (gp < 10) sparks.push([g1[0] + 4, g1[1] - 1, gp < 2 || gp > 7 ? 1 : 2, GOLD]);
  }

  function render(t) {
    prims = []; sparks = []; notes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(0, 0, 0, hin) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const n of notes) {
      const x = Math.max(9, Math.min(size - 10, n[0]));
      const y = Math.max(9, Math.min(size - 10, n[1]));
      if (n[2] < 0.88) {
        const g = [[0, -1], [1, -1], [2, 0], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [-1, 3], [-2, 3], [-2, 4], [-1, 4]];
        for (const d of g) {
          for (const e of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + d[0] + e[0], y + d[1] + e[1], NOTEHI);
        }
        for (const d of g) put(x + d[0], y + d[1], NOTE);
      }
    }
    for (const q of sparks) {
      const x = Math.max(7, Math.min(size - 8, q[0]));
      const y = Math.max(7, Math.min(size - 8, q[1]));
      const r = q[2], c = q[3];
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return brass_french_horn_mini_iso;
},
function(){
const polished_amber_fossil_iso = (() => {
  // 葉を閉じ込めた琥珀の原石 12fps・48コマ（2:1アイソメ3D・内部透過視差あり）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) {
    return (0xff000000 | (Math.max(0, Math.min(255, Math.round(c[2]))) << 16) |
      (Math.max(0, Math.min(255, Math.round(c[1]))) << 8) |
      Math.max(0, Math.min(255, Math.round(c[0])))) >>> 0;
  }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#fff0a8"), AMBERHI = hx("#ffe37d");
  const ambDeep = rgb("#75260e"), ambMid = rgb("#d46a18"), ambBright = rgb("#f7a828"), ambGlow = rgb("#ffdd66"), ambSpec = rgb("#fff8d6");
  const leafDark = rgb("#1e5b24"), leafMid = rgb("#3a8e2c"), leafBright = rgb("#78c93f"), leafVein = rgb("#16441c");
  const baseRock = [rgb("#3b2832"), rgb("#593d44"), rgb("#785552"), rgb("#9a7262"), rgb("#b88e76")].map(pack);

  // Build faceted 3D isometric amber cushion planes (octagonal beveled dome)
  const ambPlanes = [];
  function addPlane(nx, ny, nz, d) {
    const l = Math.hypot(nx, ny, nz);
    ambPlanes.push([nx / l, ny / l, nz / l, d]);
  }
  // Steep sides + chamfered upper crown + flat top + broad tapered base
  addPlane(0, 0, 1, 13.0);
  addPlane(0, 0, -1, 10.0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const cx = Math.cos(a), sy = Math.sin(a);
    addPlane(cx, sy, 0.08, 20.6 + (i % 2) * 0.8);
    addPlane(cx * 0.65, sy * 0.65, 0.76, 18.6);
    addPlane(cx * 0.62, sy * 0.62, -0.78, 16.8);
  }

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  // Evaluate ancient serrated green leaf shape in local leaf plane (u = length, v = width)
  function sampleLeaf(u, v) {
    // Stem base at u = -11, pointed tip at u = +11
    if (u < -11.5 || u > 11.2) return null;
    if (u < -7.2) {
      return Math.abs(v) < 0.85 ? leafVein : null;
    }
    const q = (u + 7.2) / 18.4; // 0..1
    const baseEnv = Math.sin(Math.pow(q, 0.78) * Math.PI) * 7.6;
    const teeth = 0.86 + 0.14 * Math.sin(q * Math.PI * 10);
    const w = baseEnv * teeth;
    if (Math.abs(v) > w) return null;
    if (Math.abs(v) < 0.65) return leafVein;
    const sideVein = Math.abs(((q * 7.5 - Math.abs(v) * 0.25) % 1 + 1) % 1 - 0.5);
    if (sideVein < 0.08 && Math.abs(v) < w * 0.86) return leafDark;
    if (v > 0.8 && q > 0.18 && q < 0.72) return leafBright;
    return v < -2.2 ? leafDark : leafMid;
  }

  // Tiny trapped fossil bubbles inside amber
  const bubbles = [
    [-9.5, 4.2, 4.5, 1.4],
    [8.2, -5.8, 3.2, 1.7],
    [6.8, 7.6, -2.5, 1.2],
    [-6.0, -7.8, 6.2, 1.1]
  ];

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = (t / N) * Math.PI * 2;
    const bobZ = Math.sin(ph * 2) * 1.1;
    const tiltZ = Math.sin(ph) * 0.08;
    const tiltX = Math.cos(ph) * 0.04;
    const M = mul(Rz(0.32 + tiltZ), Rx(0.18 + tiltX));
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const sweep = (t % 24) / 24;

    // 1. Small faceted stone mineral bed underneath amber
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    const centerZ = 1.0 + bobZ;
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ax = X0, ay = Y0, az = -centerZ;
        const ox = M[0] * ax + M[3] * ay + M[6] * az;
        const oy = M[1] * ax + M[4] * ay + M[7] * az;
        const oz = M[2] * ax + M[5] * ay + M[8] * az;

        // Intersect ray with faceted convex amber gem (enter = lo, exit = hi)
        let lo = -1e9, hi = 1e9, bi = -1;
        let hitAmb = true;
        for (let i = 0; i < ambPlanes.length; i++) {
          const P = ambPlanes[i];
          const den = P[0] * dx + P[1] * dy + P[2] * dz;
          const num = P[3] - (P[0] * ox + P[1] * oy + P[2] * oz);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hitAmb = false; break; }
          if (hi < lo) { hitAmb = false; break; }
        }
        if (hitAmb && bi >= 0) {
          const P = ambPlanes[bi];
          const hnx = P[0], hny = P[1], hnz = P[2];
          const wnx = M[0] * hnx + M[1] * hny + M[2] * hnz;
          const wny = M[3] * hnx + M[4] * hny + M[5] * hnz;
          const wnz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          const ndl = (wnx * LX + wny * LY + wnz * LZ) / LL;

          // Entry surface point in amber local frame
          const ex = ox + hi * dx, ey = oy + hi * dy, ez = oz + hi * dz;
          const thickness = Math.max(0, hi - lo);

          // Quantized 3-plane golden honey amber ramp
          let base;
          if (ndl > 0.72) base = mix(ambBright, ambGlow, 0.55);
          else if (ndl > 0.32) base = mix(ambMid, ambBright, 0.65);
          else if (ndl > -0.15) base = ambMid;
          else base = mix(ambDeep, ambMid, 0.35);

          // Warm inner golden heart glow
          const coreDist = Math.hypot(ex * 0.8, ey * 0.8, ez);
          const glowAmt = Math.max(0, 1 - coreDist / 22) * (0.28 + 0.16 * pulse);
          base = mix(base, ambGlow, glowAmt);

          // Dark rich resin rim near edges (low thickness)
          if (thickness < 14) base = mix(ambDeep, base, Math.max(0.25, thickness / 14));

          // Ray-march INSIDE amber to intersect the tilted ancient leaf plane (z = -0.3x + 0.3y)
          // Plane equation: 0.35*x - 0.35*y + z = 0.5
          const pDen = 0.35 * dx - 0.35 * dy + dz;
          if (Math.abs(pDen) > 1e-4) {
            const st = (0.5 - (0.35 * ox - 0.35 * oy + oz)) / pDen;
            if (st < hi - 1.2 && st > lo + 1.0) {
              const lx = ox + st * dx, ly = oy + st * dy, lz = oz + st * dz;
              // Rotate leaf slightly diagonally so it reads crisply
              const u = (lx * 0.72 - ly * 0.68) * 0.92;
              const v = (lx * 0.68 + ly * 0.72) * 0.82;
              const lc = sampleLeaf(u, v);
              if (lc) {
                const depth = hi - st;
                const fog = Math.min(0.28, depth * 0.012);
                base = mix(lc, ambGlow, fog);
              }
            }
          }

          // Check trapped glowing golden bubbles along interior ray segment
          for (let b = 0; b < bubbles.length; b++) {
            const bb = bubbles[b];
            const bx = ox - bb[0], by = oy - bb[1], bz = oz - bb[2];
            const B = bx * dx + by * dy + bz * dz;
            const C = bx * bx + by * by + bz * bz - bb[3] * bb[3];
            const A = dx * dx + dy * dy + dz * dz;
            const D = B * B - A * C;
            if (D > 0) {
              const sb = (-B + Math.sqrt(D)) / A;
              if (sb < hi - 0.5 && sb > lo + 0.5) {
                base = mix(base, ambSpec, 0.72);
              }
            }
          }

          // Crisp sweeping facet specular glaze band across upper dome
          const band = (ex - ey) * 0.045 - (sweep * 3.0 - 1.5);
          if (ndl > 0.25 && ((band > -0.14 && band < 0.08) || (ndl > 0.85 && ex < 0 && ey > 0))) {
            base = mix(base, ambSpec, 0.68);
          }

          // Quantize slight steps to keep cohesive pixel-art clarity
          base = [Math.round(base[0] / 12) * 12, Math.round(base[1] / 12) * 12, Math.round(base[2] / 12) * 12];
          col[y * size + x] = pack(base);
          continue;
        }

        // Tiny dark beveled shadow pedestal rim underneath bottom facet
        const baseZ = -13.5 + bobZ;
        const bx = X0, by = Y0, bz = -baseZ;
        const r = Math.hypot((bx - by) * 0.52, (bx + by) * 0.48);
        if (Math.abs(bx + by + 2 * bz) < 28 && r < 14.5 && sy > 20) {
          const rx = bx / 17, ry = by / 17, rz = (bz - 10) / 5;
          if (rx * rx + ry * ry + rz * rz < 1) {
            col[y * size + x] = baseRock[sy < 22 ? 2 : 0];
          }
        }
      }
    }

    // 1px dark outer silhouette
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp golden outer sparkles around upper-left / lower-right facets
    const sp1 = (t + 4) % 24;
    if (sp1 < 10) {
      const r = sp1 < 2 || sp1 > 7 ? 1 : 2;
      const sx = 24, sy = 20 - Math.round(bobZ);
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? AMBERHI : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
      }
    }
    const sp2 = (t + 16) % 24;
    if (sp2 < 8) {
      const sx = 58, sy = 50 - Math.round(bobZ);
      put(sx, sy, WHITE);
      put(sx - 1, sy, GOLD); put(sx + 1, sy, GOLD); put(sx, sy - 1, GOLD); put(sx, sy + 1, GOLD);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return polished_amber_fossil_iso;
},
function(){
const copper_kettle_whistle_iso = (() => {
  // 湯気吹く赤銅の丸いヤカン 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 49, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [60, 22, 34], L = hi || [255, 240, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f7ff"), MISTL = hx("#8f95bc"), GOLD = hx("#ffe99a");
  const copper = ramp("#cf6533", 0.58, [64, 20, 32], [255, 224, 178]);
  const copperHi = ramp("#e88c50", 0.48, [88, 28, 30], [255, 248, 224]);
  const darkIron = ramp("#4b4056", 0.56, [28, 20, 36], [174, 166, 204]);
  const knobWood = ramp("#3a2834", 0.52, [20, 12, 22], [136, 114, 134]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, step) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / (step || 1.6)));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
      const a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function puff(x, y, r) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r + 0.6) mist.push([x + i, y + j]);
    }
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const handlePts = [];
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * Math.PI;
    handlePts.push([Math.cos(a) * 14.5, 0, 15.0 + Math.sin(a) * 16.5]);
  }
  const spoutPts = [[13.5, 0, 5.5], [19.0, 0, 9.5], [22.2, 0, 16.8], [24.0, 0, 22.8]];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const jiggle = (t % 12 < 3) ? 0.85 : 0;
    const breathe = Math.sin(ph * 4) * 0.45 + jiggle;
    const baseM = Rz(-0.56);
    curM = baseM; curT = [-1.0, 1.0, breathe];

    // Heavy flat base foot rim
    gid = 1; strong = true;
    cyl(0, 0, -2.5, 1.5, 16.5, 17.5, darkIron);

    // Bulbous copper kettle body with horizontal waist accent band
    gid = 2; strong = true;
    ell(0, 0, 10.5, 18.8, 18.8, 12.6, copper, (x, y, z) => {
      if (z > 9.4 && z < 11.4) return copperHi;
      if (z < 2.2) return darkIron;
      const a = Math.atan2(y, x);
      if (z > 5.0 && z < 16.2 && a > 1.75 && a < 2.45) return copperHi;
      return copper;
    });

    // Lid rim recess + domed copper lid + black ebonite top knob
    gid = 3; strong = true;
    cyl(0, 0, 19.6, 21.8, 11.8, 11.2, darkIron);
    gid = 4; strong = true;
    ell(0, 0, 22.0, 10.6, 10.6, 4.2, copperHi);
    gid = 5; strong = true;
    cyl(0, 0, 25.0, 27.6, 2.2, 2.8, knobWood);
    ell(0, 0, 28.4, 4.3, 4.3, 2.5, knobWood);

    // Curved tapering copper spout protruding front-right
    gid = 6; strong = true;
    chain(spoutPts, 4.6, 2.7, copper, 1.9);
    // Whistle nozzle cap tip
    gid = 7; strong = true;
    cyl(24.0, 0, 21.6, 24.4, 2.8, 2.5, darkIron);

    // Tall arched iron handle strap + side ear bracket rivets
    gid = 8; strong = true;
    ell(-14.6, 0, 16.0, 3.0, 3.2, 3.0, darkIron);
    ell(14.6, 0, 16.0, 3.0, 3.2, 3.0, darkIron);
    gid = 9; strong = true;
    chain(handlePts, 2.35, 2.35, darkIron, 2.0);
    // Thick dark wood grip wrapping top center of the arch
    gid = 10; strong = true;
    for (let i = -3; i <= 3; i++) {
      const a = Math.PI * 0.5 + i * 0.14;
      ell(Math.cos(a) * 14.5, 0, 15.0 + Math.sin(a) * 16.5, 2.9, 2.9, 2.9, knobWood);
    }

    // Crisp puffing white steam plume shooting upward-right out of the whistle nozzle
    const tip = scr(24.4, 0, 25.8);
    for (let k = 0; k < 5; k++) {
      const u = ((t * 0.8 + k * 5.2) % 24) / 24;
      const sx = tip[0] + Math.round(u * 10 + Math.sin(u * 6 + ph) * 1.4);
      const sy = tip[1] - Math.round(u * 23);
      const r = u < 0.25 ? 2 : u < 0.65 ? 3 : 2;
      if (u < 0.92 && sy >= 6 && sx <= 73) puff(sx, sy, r);
    }

    // Little golden heat-whistle spark by spout tip
    if (t % 16 < 6) sparks.push([tip[0] + 4, tip[1] - 2, t % 16 < 3 ? 2 : 1, GOLD]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    // Crisp outlined billowing white steam puffs
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + d[0], my = m[1] + d[1];
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) buf[my * size + mx] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const x = q[0], y = q[1], r = q[2], c = q[3];
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return copper_kettle_whistle_iso;
},
function(){
const frost_crystal_burst_iso = (() => {
  // 弾け広がる氷結晶の衝撃波 12fps・48コマ（2:1アイソメ3D）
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
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk;
    const D = sh || [28, 54, 126], L = hi || [244, 254, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.44), mix(b, L, 0.88)].map(pack);
  }

  const OUT = hx("#1e2850"), WHITE = hx("#ffffff"), CYAN = hx("#9ce6ff"), RING = hx("#69c0ff");
  const ice = ramp("#5ab4f5", 0.54, [28, 52, 124], [244, 254, 255]);
  const iceCore = ramp("#9ee8ff", 0.40, [38, 86, 168], [255, 255, 255]);
  const shard = ramp("#3b82e0", 0.56, [24, 38, 98], [220, 248, 255]);

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basisFromZ(dir) {
    const z = norm(dir);
    const up = [0, 0, 1];
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function crystal(cx, cy, cz, rx, ry, rz, mat) {
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const nx = sx / rx, ny = sy / ry, nz = sz / rz, l = Math.hypot(nx, ny, nz);
      const ax = nx / l, ay = ny / l, az = nz / l;
      pl.push(ax, ay, az, ax * cx + ay * cy + az * cz + 1 / l);
    }
    add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.14 ? 2 : l > -0.34 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.94 + 0.06 * Math.sin(ph * 2);
    // Proud 3/4 isometric tilt facing viewer so all 6 faceted ice crystal arms read crisply!
    const baseM = mul(basisFromZ([0.66, 0.56, 0.50]), Rz(ph * 0.25));

    curM = baseM; curT = [0, 0, 0];
    gid = 1; strong = true;
    crystal(0, 0, 0, 6.8 * pulse, 6.8 * pulse, 9.6 * pulse, iceCore);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const armM = mul(baseM, Rz(a));
      curM = armM; curT = [0, 0, 0];
      gid = 10 + i; strong = true;
      crystal(10.8 * pulse, 0, 0, 11.4 * pulse, 3.6 * pulse, 4.0 * pulse, ice);
      for (const s of [-1, 1]) {
        curM = mul(armM, Rz(s * 0.72));
        curT = [
          armM[0] * 11.8 * pulse,
          armM[3] * 11.8 * pulse,
          armM[6] * 11.8 * pulse
        ];
        gid = 20 + i * 2 + (s > 0 ? 1 : 0); strong = false;
        crystal(3.6 * pulse, 0, 0, 5.8 * pulse, 2.2 * pulse, 2.5 * pulse, iceCore);
      }
    }

    // Orbiting mini ice shard diamonds circling cleanly around the shockwave ring
    const waveU = (t % 24) / 24;
    const shardR = 17.5 + waveU * 2.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6 + ph;
      const wx = Math.cos(a) * shardR, wy = Math.sin(a) * shardR;
      const sc = Math.sin(waveU * Math.PI) * 0.65 + 0.55;
      curM = mul(baseM, Rz(a));
      curT = [
        baseM[0] * wx + baseM[1] * wy,
        baseM[3] * wx + baseM[4] * wy,
        baseM[6] * wx + baseM[7] * wy
      ];
      gid = 40 + i; strong = false;
      crystal(0, 0, 0, 2.5 * sc, 1.8 * sc, 2.2 * sc, shard);
    }

    // Crisp cold shockwave ring dots + white core twinkle
    curM = baseM; curT = [0, 0, 0];
    const rDot = 16.8 + Math.sin(waveU * Math.PI) * 2.2;
    for (let i = 0; i < 24; i++) {
      if ((i + Math.floor(t / 2)) % 3 === 0) continue;
      const a = (i / 24) * Math.PI * 2;
      const p = scr(Math.cos(a) * rDot, Math.sin(a) * rDot, 0);
      sparks.push([p[0], p[1], 0, i % 2 === 0 ? RING : CYAN]);
    }
    const cTop = scr(0, 0, 8.8 * pulse);
    sparks.push([cTop[0], cTop[1], (t % 12 < 6) ? 2 : 1, WHITE]);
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 4.5)) { c = lin[j]; break; }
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
      const x = Math.max(5, Math.min(size - 6, q[0]));
      const y = Math.max(5, Math.min(size - 6, q[1]));
      const r = q[2], c = q[3];
      if (r === 0) { put(x, y, c); continue; }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return frost_crystal_burst_iso;
}
]);
