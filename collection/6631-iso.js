window.pixelBatch("6631-iso",[
function(){
const blushing_dimple_cheek_iso = (() => {
  // 照れて赤らむえくぼほっぺ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [68, 22, 52], L = [255, 246, 236];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const skin = ramp("#f4b59c", 0.44);
  const blushSoft = ramp("#f68da1", 0.36);
  const blushDeep = ramp("#eb5c7e", 0.34);
  const blushHi = flat("#ffd9e2");
  const crease = ramp("#a15255", 0.52);
  const dimpleCol = ramp("#cf7478", 0.42);
  const starGold = hx("#ffe66d"), starPink = hx("#ff99b8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || starGold]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c); } },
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const bounce = Math.sin(a * 2) * 2.2;
    const sq = Math.cos(a * 2) * 0.05;
    const glow = 0.5 + 0.5 * Math.sin(a * 2 + 0.5);
    const tilt = Math.sin(a) * 0.08;

    S.rot(mul(Rz(tilt), Rx(Math.sin(a * 2) * 0.05)), [0, 0, 0], [0, 0, bounce]);
    // Main plump 3D cheek sphere tilted smoothly in 2:1 iso
    const mainPat = (x, y, z) => {
      // Soft glossy warm top-left highlight spot
      if (Math.hypot(x + 7.5, y - 1.5, z - 12.5) < 3.6) return blushHi;
      // Rosy glowing blush patch centered neatly on the plump front-left cheek face
      const bx = (x - 2.5) / 8.8;
      const by = (y - 13.5) / 9.0;
      const bz = (z - 1.2) / 5.4;
      const bd = bx * bx + by * by + bz * bz;
      if (y > 4 && bd < 0.96 + glow * 0.10) {
        // Crisp diagonal blush hatching lines inside the warm pink patch
        const u = x + z * 0.95;
        const stripe = ((u * 0.85 + 40) % 3.6);
        if (bd < 0.66 && stripe < 1.15) return blushDeep;
        if (bd < 0.92) return blushSoft;
      }
      // Subtle lower-right sculpted dimple pocket crease
      const dx = x - 13.2, dy = y - 8.2, dz = z - 0.5;
      if (x > 6 && Math.hypot(dx, dy, dz) < 4.0) {
        if (Math.abs(dx - dz * 0.6) < 1.1 && dz > -2.0 && dz < 2.0) return crease;
        return dimpleCol;
      }
      // Upper delicate happy lid/brow curve
      const ex = x + 2.5, ey = y - 10.5, ez = z - 8.6;
      if (y > 2 && Math.abs(ex) < 4.5 && Math.abs(ez + (ex * ex) * 0.08 - 1.0) < 0.95 && ey > -2) {
        return crease;
      }
      return skin;
    };

    // Core plump cheek orb + secondary soft rounded cheek mound facing viewer
    S.grp(() => {
      S.ell(0, 0, 0, 19.2 + sq * 9, 18.4 + sq * 8, 17.8 - sq * 10, skin, mainPat);
      S.ell(4.5, 12.8, 0.2, 8.8, 6.4, 6.4, skin, mainPat);
      S.ell(12.6, 8.0, -0.8, 5.0, 4.2, 4.4, skin, mainPat);
    });

    // Little subtle raised happy eye-brow arc accent
    S.ell(-1.8, 11.2, 8.8, 3.0, 1.4, 1.1, crease, null);
    S.end();

    // Cute dimple smile slash mapped cleanly on right side
    const dimpRows = [
      "..d.",
      "...d",
      "...d",
      "..d.",
      ".d.."
    ];
    S.stamp([13.8, 9.2, -0.2 + bounce], dimpRows, { d: hx("#6b2e3c") }, 16, 1, 1);

    // Floating joyful twinkle stars around the bouncing cheek
    S.tw(t, 4, [-17, 11, 15], starGold);
    S.tw(t, 16, [15, -13, 14], starPink);
    S.tw(t, 28, [18, 13, 8], starGold);
    S.tw(t, 38, [-12, -15, 18], starPink);
    S.glint([-7.5, 1.5, 14 + bounce], WHITE);
  }

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return blushing_dimple_cheek_iso;
},
function(){
const cotton_gauze_roll_box_iso = (() => {
  // 救急用の白い包帯ロール　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 35, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 26, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CYAN = hx("#9be7ff");
  const gauze = ramp("#e8eff8", 0.44);
  const gauzeWeave = ramp("#cfdceb", 0.44);
  const gauzeSeam = ramp("#b4c6dc", 0.46);
  const core = ramp("#be946e", 0.56);
  const coreDark = ramp("#8b6144", 0.58);
  const metal = ramp("#b8c8d8", 0.52);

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c || CYAN]); } },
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
    } else if (p.k === 3) {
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function weavePat(x, y, z, inn, nz) {
    if (inn) return nz > 0.6 ? coreDark : core;
    if (nz > 0.5) {
      const d = Math.hypot(x, y);
      if (d < 8.4) return core;
      if (d < 9.1) return gauzeSeam;
      const ring = ((d - 8.4) % 2.6);
      return ring < 0.7 ? gauzeWeave : gauze;
    }
    const gx = Math.abs(Math.sin((Math.atan2(y, x) * 14)));
    const gz = Math.abs(Math.sin(z * 1.45));
    return (gx > 0.72 || gz > 0.78) ? gauzeWeave : gauze;
  }

  function ribbonPat(x, y, z) {
    const u = Math.sin(x * 1.35), v = Math.sin(z * 1.35);
    return (u > 0.65 || v > 0.65) ? gauzeWeave : gauze;
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const flutter = Math.sin(a * 2) * 1.9;
    const sway = Math.cos(a * 2) * 0.08;

    // Upright hollow white cotton gauze roll with visible cardboard inner tube
    S.tube(-6, -2, -9, 15, 14.0, 14.0, 7.2, -5, gauze, (x, y, z, inn, nz) => weavePat(x + 6, y + 2, z, inn, nz));

    // Cardboard core rim collar visible right inside the top hole
    S.grp(() => {
      S.tube(-6, -2, 14.5, 15.6, 6.8, 6.8, 1.2, -1, core, null);
    }, true);

    // Unrolled trailing gauze fabric curving smoothly toward right-front (+x, -y) with soft wave
    const segs = 5;
    S.grp(() => {
      let cx = 6.8, cy = -6.8;
      for (let i = 0; i < segs; i++) {
        const u = (i + 1) / segs;
        const w = Math.sin(a * 2 - u * 2.2) * (1.0 + u * 1.8);
        const px0 = cx + i * 3.5;
        const py0 = cy - i * 1.4 + w * 0.55;
        const pz0 = -1.2 + w * 0.4 + Math.sin(u * Math.PI) * 1.6;
        const tiltZ = -0.34 + sway * u + Math.cos(a * 2 - u * 2.2) * 0.14 * u;
        const tiltX = Math.sin(a * 2 - u * 2.0) * 0.12 * u;
        S.rot(mul(Rz(tiltZ), Rx(tiltX)), [px0, py0, pz0]);
        S.box(px0, py0, pz0, 2.5, 0.9, 7.4, gauze, ribbonPat);
        S.end();
      }
    });

    // Little silver metal fastener clip attached along the fluttering trailing cloth
    const tipX = 19.6;
    const tipY = -12.0 + flutter * 0.50;
    const tipZ = -0.6 + flutter * 0.40;
    S.rot(Rz(-0.32 + sway), [tipX, tipY, tipZ]);
    S.grp(() => {
      S.box(tipX, tipY + 1.1, tipZ, 3.0, 0.9, 2.2, metal, null);
      S.box(tipX + 2.0, tipY + 1.1, tipZ + 1.1, 0.85, 0.95, 0.6, metal, null);
      S.box(tipX + 2.0, tipY + 1.1, tipZ - 1.1, 0.85, 0.95, 0.6, metal, null);
      S.box(tipX - 2.0, tipY + 1.1, tipZ + 1.1, 0.85, 0.95, 0.6, metal, null);
      S.box(tipX - 2.0, tipY + 1.1, tipZ - 1.1, 0.85, 0.95, 0.6, metal, null);
    }, true);
    S.end();

    // Clean hygienic sparkles around roll and clip
    S.tw(t, 6, [-12, 10, 20], CYAN);
    S.tw(t, 22, [22, -12, 10], WHITE);
    S.tw(t, 36, [-16, -12, 11], CYAN);
    S.glint([tipX + 1, tipY + 2, tipZ + 2], WHITE);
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
return cotton_gauze_roll_box_iso;
},
function(){
const mini_waffle_maker_iso = (() => {
  // 焼き目くっきり小型ワッフル器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [50, 18, 52], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  const red = ramp("#d93f4b", 0.50);
  const redDark = ramp("#9a2635", 0.54);
  const iron = ramp("#3f3c4e", 0.52);
  const chrome = ramp("#b4c0cf", 0.48);
  const waffle = ramp("#ebb338", 0.38);
  const waffleGrid = ramp("#b2681a", 0.48);
  const ledOn = flat("#ffe066");
  const ledWarm = flat("#ff9933");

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || hx("#ffe66d")]); } }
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const wafflePat = (x, y, z, nz) => {
    if (nz > 0.4) {
      const gx = ((x + 40) % 5.6), gy = ((y + 40) % 5.6);
      if (gx < 1.9 || gy < 1.9) return waffleGrid;
      return waffle;
    }
    return ((Math.atan2(y, x) * 10 + 40) % 2.4) < 0.8 ? waffleGrid : waffle;
  };

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const open = 0.42 + 0.16 * (0.5 + 0.5 * Math.sin(a)); // Lid lifts open clearly to show golden waffle!
    const ledFlash = Math.sin(a * 2) > 0;

    // Dark base rubber feet / plinth
    S.cyl(0, 0, -10, -7, 17.8, 19.2, iron, null);
    // Lower glossy red maker shell
    S.cyl(0, 0, -7, -0.5, 19.2, 20.0, red, (x, y, z) => z < -5.2 ? redDark : red);
    // Lower dark cast-iron cooking plate rim
    S.cyl(0, 0, -0.5, 2.2, 18.8, 18.4, iron, null);
    // Lower handle clasp sticking out front-right (+x, +y)
    S.grp(() => {
      S.box(14.5, 14.5, -2.5, 4.2, 4.2, 2.2, iron, null);
      S.box(16.8, 16.8, -2.8, 3.0, 3.0, 1.5, redDark, null);
    }, true);

    // Golden-brown thick checkered waffle resting inside the iron rim
    S.cyl(0, 0, 1.8, 6.2, 16.6, 16.3, waffle, (x, y, z) => wafflePat(x, y, z, z > 5.7 ? 1 : 0));

    // Rear metal hinge block joining bottom and lid
    S.box(-14.2, -14.2, 2.2, 4.2, 4.2, 3.4, chrome, null);

    // Hinged upper cherry-red domed lid rotating OPEN upward around back-left hinge
    const M = mul(Rx(open * 0.72), Ry(-open * 0.72));
    S.rot(M, [-14.2, -14.2, 5.2]);
    S.grp(() => {
      // Upper cast-iron rim plate
      S.cyl(0, 0, 5.2, 7.6, 18.4, 19.0, iron, null);
      // Red upper body band
      S.cyl(0, 0, 7.6, 13.0, 19.8, 18.2, red, (x, y, z) => z < 9.0 ? redDark : red);
      // Rounded dome cap on top
      S.ell(0, 0, 12.2, 18.2, 18.2, 6.8, red, null);
      // Ready indicator lamp centered on the red dome
      S.cyl(0, 0, 17.5, 19.5, 3.2, 2.6, ledFlash ? ledOn : ledWarm, null);
      // Front lid lift tab
      S.box(14.8, 14.8, 8.8, 4.2, 4.2, 1.8, iron, null);
    }, true);
    S.end();

    // Sweet white steam curling right out of the open waffle mouth
    S.steam([13, 13, 10], 11, t, 0);
    S.steam([16, 6, 9], 10, t, 2);
    S.steam([6, 16, 9], 10, t, 4);

    // Glossy dome glint & subtle warm twinkle
    S.glint([-4, 2, 24], WHITE);
    S.tw(t, 12, [12, -12, 26], hx("#ffe66d"));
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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
return mini_waffle_maker_iso;
},
function(){
const wooden_kendama_cup_iso = (() => {
  // 赤い玉が跳ねる木製けん玉　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 48, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [54, 24, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), STRING = hx("#f2dfb8");
  const wood = ramp("#dfbe8f", 0.48);
  const woodDark = ramp("#b48755", 0.50);
  const tamaRed = ramp("#df3438", 0.50);
  const tamaHole = ramp("#4b2025", 0.56);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    line(p, q, c, tol) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 4 : tol]); },
    path(pts, c, tol) { for (let i = 1; i < pts.length; i++) S.line(pts[i - 1], pts[i], c, tol); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || hx("#ffe66d")]); } }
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const woodPat = (x, y, z, inn) => inn ? woodDark : (((z * 0.4 + Math.sin(x * 0.6) * 0.8 + 40) % 4.5) < 0.8 ? woodDark : wood);

  function build(t) {
    // 48-frame cycle: ball leaps from resting near right cup up in a clean arc and lands cleanly back in the cup
    const u = t / N;
    let cupDip = 0;
    let bx, by, bz;
    if (u < 0.60) {
      const k = u / 0.60;
      bx = 10.6 + Math.sin(k * Math.PI) * 3.8;
      by = -10.6 - Math.sin(k * Math.PI) * 3.2;
      bz = 14.8 + Math.sin(k * Math.PI) * 12.2;
    } else if (u < 0.82) {
      const k = (u - 0.60) / 0.22;
      bx = 10.6;
      by = -10.6;
      bz = 14.8 - Math.sin(k * Math.PI) * 1.2;
      cupDip = Math.sin(k * Math.PI) * 1.5;
    } else {
      bx = 10.6;
      by = -10.6;
      bz = 14.8;
    }

    const kenShift = -cupDip * 0.55;
    const tilt = Math.sin(u * Math.PI * 2) * 0.04;
    S.rot(mul(Rx(tilt), Ry(tilt * 0.6)), [0, 0, -4], [0, 0, kenShift]);

    // Main vertical wooden ken handle + slip-stop ridge + base ring
    S.grp(() => {
      S.cyl(0, 0, -13, -9.8, 4.2, 4.9, wood, woodPat);
      S.cyl(0, 0, -9.8, 6.8, 4.6, 3.6, wood, woodPat);
      S.cyl(0, 0, 6.8, 10.2, 6.2, 5.4, woodDark, woodPat);
      S.cyl(0, 0, 10.2, 16.5, 4.0, 3.8, wood, woodPat);
      // Pointed top spike (kensaki)
      S.cyl(0, 0, 16.5, 24.5, 3.4, 0.7, woodDark, null);
    });

    // Crossbar sarado centered symmetrically at pivot [0, 0, 11.4] so it joins BOTH cups solidly!
    S.grp(() => {
      const barRot = mul(Rz(Math.PI / 4), Rx(Math.PI / 2));
      S.rot(barRot, [0, 0, 11.4]);
      S.cyl(0, 0, -0.6, 23.4, 3.2, 3.2, wood, woodPat);
      S.end();
      // Left big cup hollowed wooden bowl facing upward
      S.tube(-10.5, 10.5, 8.2, 15.0, 5.2, 7.6, 1.9, 11.6, wood, woodPat);
      // Right small cup hollowed wooden bowl facing upward (catching the red ball!)
      S.tube(10.5, -10.5, 8.6, 14.8, 4.6, 6.6, 1.8, 11.6, wood, woodPat);
    });
    S.end();

    const attachW = world(1.5, -1.5, 10.0);
    // Vibrant glossy red wooden ball (tama) bouncing in a crisp arc
    S.ball([bx, by, bz], 8.2, tamaRed, (x, y, z) => {
      if (Math.hypot(x - bx - 1.2, y - by - 1.2, z - bz + 6.8) < 2.6) return tamaHole;
      return tamaRed;
    });
    S.glint([bx - 3.2, by + 1.5, bz + 4.5], WHITE);

    // Crisp cream string connecting crossbar to the bouncing red ball
    const midX = (attachW[0] + bx) * 0.5 + 1.8;
    const midY = (attachW[1] + by) * 0.5 + 2.4;
    const midZ = Math.min(attachW[2], bz) - 8.5;
    S.path([attachW, [midX, midY, midZ], [bx, by + 1.8, bz - 5.5]], STRING, 8);

    // Catch sparkle when the ball settles cleanly onto the cup!
    S.tw(t, 29, [10.6, -10.6, 24.5], hx("#ffe66d"));
    S.tw(t, 14, [14.0, -13.5, 29.0], WHITE);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
        if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) buf[i] = s[2];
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
return wooden_kendama_cup_iso;
},
function(){
const brass_paper_clip_tray_iso = (() => {
  // 真鍮クリップの丸い磁石皿　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 18, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const navy = ramp("#283a6d", 0.52);
  const navyBed = ramp("#1d2b54", 0.50);
  const navyRim = ramp("#4a66a8", 0.44);
  const magRing = flat("#6699ff");
  const brass = ramp("#e8b63a", 0.48);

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || hx("#ffe66d")]); } },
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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.25;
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  // Build one true 3D golden wire paper clip centered at (cx, cy, cz) with crisp open wire gap
  function clip3D(cx, cy, cz, angZ, tiltX) {
    S.rot(mul(Rz(angZ), Rx(tiltX)), [cx, cy, cz]);
    S.grp(() => {
      // Outer crisp brass wire loop leaving dark navy cavity inside!
      S.box(cx, cy - 2.9, cz, 6.4, 0.72, 0.95, brass, null);
      S.box(cx, cy + 2.9, cz, 6.4, 0.72, 0.95, brass, null);
      S.box(cx + 6.2, cy, cz, 0.85, 3.0, 0.95, brass, null);
      // Inner return wire loop
      S.box(cx - 6.0, cy - 0.8, cz, 0.85, 2.2, 0.95, brass, null);
      S.box(cx - 0.8, cy + 1.0, cz, 5.2, 0.65, 0.95, brass, null);
      S.box(cx + 4.0, cy - 0.5, cz, 0.75, 1.5, 0.95, brass, null);
    }, true);
    S.end();
  }

  function build(t) {
    const pulse = (t % 24) / 24;
    const ringR = 4.0 + pulse * 14.5;

    const bedPat = (x, y, z, inn, nz) => {
      if (inn && nz > 0.6) {
        const d = Math.hypot(x, y);
        if (Math.abs(d - ringR) < 0.9 && pulse < 0.72) return magRing;
        if (d < 4.5) return navyRim;
        return navyBed;
      }
      if (nz > 0.6) return navyRim;
      return z < -3 ? navyBed : navy;
    };

    // Deep navy round magnetic dish with chunky flared rim
    S.tube(0, 0, -6.5, 4.5, 20.5, 23.6, 3.6, -1.8, navy, bedPat);

    // Subtle hopping snap timing per clip as the center magnet pulses
    const snap = (phase) => {
      const k = ((t + phase) % 48) / 48;
      if (k < 0.16) {
        const h = Math.sin((k / 0.16) * Math.PI);
        return [h * 4.5, h * 0.25, h * -1.4];
      }
      return [0, 0, 0];
    };

    const h1 = snap(0);
    const h2 = snap(16);
    const h3 = snap(32);

    // Cluster of 5 separated golden brass paper clips so hollow wire silhouettes read crisply
    clip3D(-8.5 - h1[2] * 0.8, 5.8 + h1[2] * 0.6, 0.6 + h1[0], 0.38, 0.08 + h1[1]);
    clip3D(7.2 + h2[2] * 0.7, -5.8 - h2[2] * 0.4, 0.7 + h2[0], -0.45, -0.06 + h2[1]);
    clip3D(-1.5, -10.2, 0.6 + h3[0] * 0.9, 1.15, 0.12 + h3[1]);
    clip3D(6.2, 8.2, 1.8, 0.82, -0.10);
    clip3D(-0.8 + h1[2] * 0.2, 1.2, 2.8 + h2[0] * 0.5, -0.88, 0.14);

    // Crisp metallic brass glints & magnetic snap sparks
    S.tw(t, 4, [-7, 5, 6], hx("#ffe66d"));
    S.tw(t, 20, [7, -4, 7], WHITE);
    S.tw(t, 36, [0, 2, 8], hx("#99ccff"));
    S.glint([1, 9, 4], WHITE);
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
return brass_paper_clip_tray_iso;
},
function(){
const curved_bentwood_rocker_iso = (() => {
  // ゆらゆら揺れる曲木ロッキングチェア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 18, 36], L = [255, 236, 200];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fff4d6");
  const walnut = ramp("#8b5230", 0.52);
  const walnutHi = ramp("#b47243", 0.46);
  const walnutDark = ramp("#5c3322", 0.54);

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        seg.push(Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]));
        tot += seg[i];
      }
      const st = step || 1.9, n = Math.max(1, Math.ceil(tot / st));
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  const grainPat = (x, y, z) => {
    const g = Math.sin(y * 1.45 + Math.sin(x * 0.4) * 0.6);
    if (g > 0.65) return walnutHi;
    if (g < -0.65) return walnutDark;
    return walnut;
  };

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const rock = Math.sin(a) * 0.19; // Smooth gentle rocking forward & back

    // Entire bentwood chair rocks smoothly around its runner center arc
    S.rot(Ry(rock), [0, 0, -14], [Math.sin(a) * 1.4, 0, 0]);

    // Twin curved wooden rockers resting on the floor
    for (const side of [-10.5, 10.5]) {
      S.chain([
        [-19, side, -9.5], [-12, side, -14.2], [-4, side, -16.2],
        [4, side, -16.2], [12, side, -14.2], [19, side, -9.5]
      ], 1.9, 1.9, walnutDark, 2.4);
    }

    // Crossbar stretchers joining left and right runners
    S.chain([[-9, -10.5, -13.5], [-9, 10.5, -13.5]], 1.4, 1.4, walnutDark, 2.8);
    S.chain([[8, -10.5, -13.5], [8, 10.5, -13.5]], 1.4, 1.4, walnutDark, 2.8);

    // 4 turned sturdy legs connecting rockers up to the seat
    for (const side of [-10.2, 10.2]) {
      S.chain([[8.5, side, -14.8], [8.5, side, -2.5]], 1.8, 1.8, walnut, 2.5);
      S.chain([[-8.5, side, -14.8], [-11.5, side, -2.0]], 1.8, 1.8, walnut, 2.5);
    }

    // Contoured wide wooden plank seat with warm wood-grain gleam
    S.grp(() => {
      S.box(-1.5, 0, -1.8, 11.2, 11.4, 1.7, walnut, grainPat);
      S.ell(9.0, 0, -1.8, 2.2, 11.0, 1.7, walnutHi, null);
    }, true);

    // Arched tall bentwood backrest outer hoop + 4 vertical spindles
    S.chain([
      [-11.5, -10.5, -1.5], [-13.5, -10.2, 12.0], [-14.2, -7.8, 21.8],
      [-14.5, 0.0, 24.8], [-14.2, 7.8, 21.8], [-13.5, 10.2, 12.0], [-11.5, 10.5, -1.5]
    ], 1.85, 1.85, walnutHi, 2.4);

    for (const sy of [-6.0, -2.0, 2.0, 6.0]) {
      S.chain([[-11.8, sy, -0.5], [-13.8, sy, 20.5]], 1.15, 1.15, walnut, 2.8);
    }

    // Sweeping curved bentwood armrests curving forward into front legs
    for (const side of [-10.5, 10.5]) {
      S.chain([
        [-13.0, side, 10.8], [-4.5, side, 11.4], [5.5, side, 10.2], [9.5, side, 6.2], [8.6, side, -1.5]
      ], 1.65, 1.65, walnutHi, 2.4);
    }

    // Warm gliding wood sheen highlight moving with the rock
    S.glint([-13.8, -5.0 + Math.sin(a) * 4, 21.0], WHITE);
    S.glint([5.0, 10.5, 10.8], WHITE);
    S.end();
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
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return curved_bentwood_rocker_iso;
},
function(){
const glass_prism_rainbow_iso = (() => {
  // 虹を分ける三角ガラスプリズム　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 45, K = 0.78;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [44, 58, 108], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const glass = ramp("#8ccbe8", 0.44);
  const glassLight = ramp("#bceaff", 0.34);
  const glassEdge = flat("#e8fbff");
  const beamW = flat("#f5fbff");
  const beamHi = flat("#ffffff");
  const rainbow = ["#ff4a5e", "#ff9233", "#ffe14d", "#50db64", "#32d4f2", "#4e7dff", "#a659ff"].map(flat);
  const rainbowHi = ["#ff9ea8", "#ffc28a", "#fff39c", "#a3f2ad", "#9eeeff", "#a8c1ff", "#d4adff"].map(flat);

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
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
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
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c || WHITE]); } },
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
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    const wave = (t / N) * 18.0;

    // Entering pure white light ray from left-front sloping cleanly into the prism left face
    S.rot(mul(Rz(-0.78), Ry(0.32)), [-14, 9, 4]);
    S.box(-18, 9, 4, 10.5, 1.35, 1.85, beamW, (x) => ((x + wave) % 6.0) < 1.8 ? beamHi : beamW);
    S.end();

    // True equilateral triangular glass prism standing proud at 2:1 iso angle (CCW vertex order!)
    S.rot(Rz(-Math.PI / 4), [0, 0, 2]);
    const tri = [[-13.8, -11.0], [13.8, -11.0], [0.0, 18.2]];
    const glassPat = (x, y, z) => {
      // Crisp bright bevel edge gleam + refracted internal light wedge
      if (y > 8.0 && z < -6.0) return glassEdge;
      if (Math.abs(x + z * 0.38) < 1.4) return glassLight;
      if (Math.abs(z + 11.0) < 1.3 || Math.abs(x * 0.85 + z * 0.42 - 6.0) < 1.1) return glassLight;
      // Internal white-to-spectrum dispersion beam crossing through the glass body
      if (z > -2.8 && z < 4.2 && x > -9 && x < 9) {
        const band = Math.floor((z + 2.8) / 1.0);
        if (band >= 0 && band < 7 && x > 1.2) return rainbow[6 - band];
        if (x <= 1.2 && Math.abs(z - 0.8) < 2.1) return glassEdge;
      }
      return glass;
    };
    S.ypr(-10.5, 10.5, tri, glass, glassPat);
    S.end();

    // Fanning 7-color rainbow dispersion ribbon sweeping out from the right face
    S.grp(() => {
      for (let i = 0; i < 7; i++) {
        const spread = (i - 3) * 0.085;
        const zOff = (3 - i) * 1.85 - 1.2;
        const rLen = 10.2 - Math.abs(i - 3) * 0.35;
        S.rot(mul(Rz(-0.78 - spread * 0.35), Ry(spread * 1.4 - 0.10)), [5.5, -5.5, 4.0 + zOff * 0.35]);
        const cBase = rainbow[i], cHi = rainbowHi[i];
        S.box(5.5 + rLen, -5.5, 4.0 + zOff * 0.35, rLen, 1.3, 1.02, cBase, (x) => ((x - wave * 1.6 + i * 1.4 + 40) % 7.5) < 1.9 ? cHi : cBase);
        S.end();
      }
    });

    // Crisp prism glints & rainbow twinkles
    S.glint([0, -1, 19], WHITE);
    S.tw(t, 4, [-14, 10, 2], WHITE);
    S.tw(t, 18, [18, -14, 9], hx("#ffe14d"));
    S.tw(t, 32, [19, -12, -3], hx("#32d4f2"));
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
return glass_prism_rainbow_iso;
},
function(){
const analog_vu_meter_box_iso = (() => {
  // 針が踊るアナログ音量メーター　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 22, 42], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff4d0");
  const body = ramp("#3c3e4f", 0.50);
  const trim = ramp("#5d5f78", 0.46);
  const dialGlow = flat("#ffe196");
  const dialShade = flat("#e8b664");
  const dialInk = flat("#3b2824");
  const needleRed = flat("#eb3830");
  const redZone = flat("#ff5c42");
  const greenOn = flat("#66ff88");
  const redOn = flat("#ff4e42");
  const redDim = ramp("#6d2e2b", 0.48);
  const brass = ramp("#c99d4e", 0.46);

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(p, r, mat, pat) { add(2, { c: [p[0], p[1], p[2]], e: [r, r, r], r, mat, pat }); },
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function build(t) {
    // Energetic musical rhythm swinging the analog needle smoothly into the red overload peak
    const a = (t / N) * Math.PI * 2;
    const vu = Math.sin(a * 2) * 0.45 + Math.sin(a * 5 + 0.6) * 0.35 + Math.cos(a * 3) * 0.18;
    const needleAng = Math.max(-0.98, Math.min(0.98, vu));
    const isPeak = needleAng > 0.48;

    // 4 sturdy rubber instrument feet under the chassis
    for (const fx of [-13.5, 13.5]) {
      for (const fy of [-9.5, 9.5]) {
        S.box(fx, fy, -13.0, 2.8, 2.8, 1.8, body, null);
      }
    }

    // Main chunky dark charcoal VU meter cabinet with cooling vents on right-front side face
    const chassisPat = (x, y, z) => {
      // Side vents on +x face
      if (x > 16.5 && z > -4 && z < 8 && Math.abs(y) < 6.5) {
        if (((z + 40) % 3.2) < 1.3) return dialInk;
      }
      // Subtle top brushed bezel trim
      if (z > 13.0 && (Math.abs(x) > 15.2 || Math.abs(y) > 10.2)) return trim;
      // Warm incandescent analog dial face recessed directly onto the left-front (+y) iso face!
      if (y > 11.4 && Math.abs(x) < 13.5 && z > -2.5 && z < 11.5) {
        // Inner border bevel
        if (Math.abs(x) > 12.2 || z < -1.3 || z > 10.3) return trim;
        // Needle pivot at bottom center (x=0, z=-4.5) sweeping across the amber dial
        const px0 = -x; // viewer left-to-right matches -x on +y face
        const pz0 = z + 4.8;
        const r = Math.hypot(px0, pz0);
        const ang = Math.atan2(px0, pz0);
        // Dynamic dancing thin red needle
        if (r > 2.8 && r < 14.2 && Math.abs(ang - needleAng) < 0.085) return needleRed;
        // Curved analog VU scale arc + red overload zone on right side
        if (Math.abs(r - 11.4) < 0.85 && Math.abs(ang) < 0.96) {
          return ang > 0.36 ? redZone : dialInk;
        }
        // Small scale ticks
        if (r > 10.2 && r < 12.8 && Math.abs(ang) < 0.95 && Math.abs(((ang + 1.5) % 0.28) - 0.14) < 0.032) {
          return ang > 0.36 ? redZone : dialInk;
        }
        return pz0 < 6.5 ? dialShade : dialGlow;
      }
      return body;
    };

    S.box(0, 0, 1.5, 17.5, 12.0, 13.0, body, chassisPat);

    // Subtle top carry bar / chamfer frame on roof
    S.box(0, -1.5, 15.0, 14.5, 6.5, 0.9, trim, null);

    // Front lower panel controls (mounted right onto the +y front face!)
    S.grp(() => {
      // Center rotary brass/chrome dial knob
      S.rot(Rx(-Math.PI / 2), [0, 12.0, -7.2]);
      S.cyl(0, 12.0, -7.2, -4.6, 3.2, 2.8, brass, null);
      S.end();
      // Left glowing green power LED
      S.ball([-9.2, 12.2, -7.2], 1.55, greenOn, null);
      // Right peak warning LED flashing bright red on loud beats!
      S.ball([9.2, 12.2, -7.2], 1.55, isPeak ? redOn : redDim, null);
    }, true);

    // Crisp dial glass corner glints
    S.glint([-9.5, 12.2, 8.8], WHITE);
    if (isPeak) S.glint([9.2, 13.8, -7.2], WHITE);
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
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return analog_vu_meter_box_iso;
},
function(){
const vintage_street_clock_iso = (() => {
  // 街角の白い双面柱時計　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 22, 46], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe66d");
  const iron = ramp("#3b4156", 0.50);
  const brass = ramp("#dfb043", 0.48);
  const dialWhite = ramp("#f7f4eb", 0.20);
  const dialRim = flat("#d4c8b4");
  const ink = flat("#2c2535");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][t], c || GOLD]); } },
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
    // Minute hand makes one brisk full sweep across the 48-frame loop; hour hand ticks smoothly
    const minAng = (t / N) * Math.PI * 2;
    const hrAng = (t / N) * Math.PI / 6 + 0.8;

    // Stepped octagonal-feeling cast iron base pedestal
    S.cyl(0, 0, -21, -17.5, 11.2, 10.6, iron, null);
    S.cyl(0, 0, -17.5, -14.0, 9.6, 8.2, iron, null);
    S.cyl(0, 0, -14.0, -12.0, 7.2, 5.8, brass, null);
    // Tapered vintage dark iron column with decorative collar rings
    S.cyl(0, 0, -12.0, 0.5, 5.6, 3.6, iron, null);
    S.cyl(0, 0, -2.5, -0.5, 4.9, 4.9, brass, null);
    S.cyl(0, 0, 0.5, 3.5, 4.8, 3.5, iron, null);

    // Ornate curved lyre scroll brackets cradling the circular clock housing
    S.chain([[-2.5, 0, 0.5], [-10.5, 0, 3.0], [-14.2, 0, 10.5], [-12.0, 0, 17.5]], 1.5, 1.3, iron, 2.5);
    S.chain([[2.5, 0, 0.5], [10.5, 0, 3.0], [14.2, 0, 10.5], [12.0, 0, 17.5]], 1.5, 1.3, iron, 2.5);

    // Double-sided drum clock casing facing left-front (+y) so crisp white dial reads clearly in 2:1 iso
    const drumPat = (x, y, z) => {
      // On the local end caps (front +z and back -z after Rx(-PI/2) face left-front +y and back -y!)
      if (z > 18.6 || z < 9.4) {
        const u = -x;
        const v = y;
        const r = Math.hypot(u, v);
        if (r > 10.3) return brass;
        if (r > 9.4) return dialRim;
        // Center pivot boss
        if (r < 1.25) return ink;
        // Hour tick marks around the clock dial
        if (r > 7.4 && r < 9.0) {
          const ang = Math.atan2(u, v);
          if (Math.abs(((ang + Math.PI * 2 + Math.PI / 12) % (Math.PI / 6)) - Math.PI / 12) < 0.095) return ink;
        }
        // Moving minute hand
        const mx = Math.sin(minAng), my = Math.cos(minAng);
        const mp = u * mx + v * my;
        const md = Math.abs(u * my - v * mx);
        if (mp > 0 && mp < 7.8 && md < 0.9) return ink;
        // Moving shorter hour hand
        const hx0 = Math.sin(hrAng), hy0 = Math.cos(hrAng);
        const hp = u * hx0 + v * hy0;
        const hd = Math.abs(u * hy0 - v * hx0);
        if (hp > 0 && hp < 5.2 && hd < 1.15) return ink;
        return dialWhite;
      }
      if (z > 17.5 || z < 10.5) return brass;
      return iron;
    };

    S.rot(Rx(-Math.PI / 2), [0, 0, 14.0]);
    S.grp(() => {
      S.cyl(0, 0, 8.6, 19.4, 12.6, 12.6, iron, drumPat);
    });
    S.end();

    // Ornate golden finial spire crowning the top of the street clock
    S.grp(() => {
      S.cyl(0, 0, 25.4, 27.6, 4.4, 2.4, brass, null);
      S.cyl(0, 0, 27.6, 32.8, 2.2, 0.5, brass, null);
      S.ell(0, 0, 29.0, 2.3, 2.3, 2.3, brass, null);
    }, true);

    // Sparkling golden gleam on the top finial!
    S.tw(t, 6, [0, 0, 34.0], GOLD);
    S.tw(t, 30, [0, 0, 34.0], WHITE);
    S.glint([-4, 6, 22], WHITE);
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
return vintage_street_clock_iso;
},
function(){
const autumn_ginkgo_avenue_iso = (() => {
  // 黄金の銀杏並木と石の小道　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [58, 26, 38], L = [255, 252, 212];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), LEAF_FALL = hx("#ffe252"), LEAF_AMBER = hx("#f5a623");
  const soil = ramp("#6d4631", 0.54);
  const soilDark = ramp("#4a2d22", 0.56);
  const carpet = ramp("#ebb32f", 0.42);
  const carpetBright = ramp("#ffe054", 0.34);
  const stone = ramp("#a5aab8", 0.48);
  const stoneDark = ramp("#7d8394", 0.50);
  const trunk = ramp("#7d4f32", 0.54);
  const goldLeaf = ramp("#f7c834", 0.40);
  const lemonLeaf = ramp("#ffeb5c", 0.30);
  const amberLeaf = ramp("#de8e24", 0.46);

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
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
    } else if (p.k === 1) {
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; }

  function ginkgoTree(cx, cy, h, r, sway) {
    S.cyl(cx, cy, -3, -3 + h, 2.5, 1.7, trunk, null);
    S.grp(() => {
      S.ell(cx + sway, cy, -3 + h + r * 0.55, r * 0.95, r * 0.92, r * 0.72, goldLeaf, (x, y, z) => {
        if (z > -3 + h + r * 0.85) return lemonLeaf;
        if (z < -3 + h + r * 0.2) return amberLeaf;
        return ((Math.sin(x * 1.1) + Math.cos(y * 1.1)) > 0.6) ? lemonLeaf : goldLeaf;
      });
      S.ell(cx - r * 0.4 + sway, cy + r * 0.35, -3 + h + r * 0.28, r * 0.62, r * 0.62, r * 0.52, lemonLeaf, null);
      S.ell(cx + r * 0.45 + sway, cy - r * 0.3 + sway, -3 + h + r * 0.35, r * 0.58, r * 0.58, r * 0.50, amberLeaf, null);
    });
  }

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    const sway = Math.sin(a) * 0.7;

    // Ground diorama base slab: rich soil strata + golden ginkgo leaf carpet + stone-flagged diagonal avenue
    const groundPat = (x, y, z) => {
      if (z < -5.8) return soilDark;
      if (z < -3.6) return soil;
      // Central stone-flagged path running along the y-axis avenue
      if (Math.abs(x) < 5.2) {
        const py = (y + 40) % 6.0;
        const px = (x + 10) % 5.0;
        if (py > 0.7 && py < 5.3 && px > 0.6 && px < 4.4) {
          return ((Math.floor((y + 40) / 6.0) + Math.floor((x + 10) / 5.0)) % 2 === 0) ? stone : stoneDark;
        }
        return carpet;
      }
      // Rippling golden fallen leaf carpet flanking both sides of the path
      const ripple = Math.sin(x * 0.8 + y * 0.6 + a) > 0.4;
      return ripple ? carpetBright : carpet;
    };

    S.box(0, 0, -5.5, 16.0, 16.0, 2.8, soil, groundPat);

    // 4 flanking golden ginkgo trees lining the stone path avenue (staggered heights for lush depth)
    ginkgoTree(-9.8, -9.2, 12.0, 7.6, sway);
    ginkgoTree(9.8, -9.2, 11.4, 7.4, -sway * 0.7);
    ginkgoTree(-9.8, 7.2, 9.8, 7.0, sway * 0.8);
    ginkgoTree(9.8, 7.2, 10.4, 7.2, -sway);

    // Fluttering golden fan-shaped ginkgo leaves drifting peacefully down
    const seeds = [[-5, -2, 0], [4, 2, 12], [-2, 8, 24], [7, -5, 32], [-11, 1, 40], [1, -10, 18]];
    for (const s of seeds) {
      const u = ((t + s[2]) % N) / N;
      const lz = 22 - u * 23;
      const lx0 = s[0] + Math.sin(u * Math.PI * 4 + s[2]) * 1.9;
      const ly0 = s[1] + Math.cos(u * Math.PI * 2 + s[2]) * 1.2;
      const p = scr(lx0, ly0, lz);
      sparks.push([p[0], p[1], s[2] % 2 === 0 ? LEAF_FALL : LEAF_AMBER]);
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
    // 2px fluttering golden leaf silhouettes
    for (const q of sparks) {
      put(q[0], q[1], q[2]);
      put(q[0] + 1, q[1], q[2]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return autumn_ginkgo_avenue_iso;
}
]);
