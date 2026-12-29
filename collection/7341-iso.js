window.pixelBatch("7341-iso",[
function(){
const keyhole_mimic_locket_iso = (() => {
  // 小さな舌を出す黄金の錠前おばけ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。古い黄金の南京錠に鋭い瞳と小さな赤い舌、開閉する銀の輪っかと小翼。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.09;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), EYE_Y = hx("#ffe96b"), EYE_K = hx("#22121f");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function chain(pts, r, mat) {
    for (let i = 0; i < pts.length; i++) ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
  }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }

  const gold = ramp("#dfa62d", 0.50);
  const goldTrim = ramp("#a86a1f", 0.56);
  const bronzeDot = flat("#6e3e1b");
  const silver = ramp("#b8c8da", 0.48);
  const wingWhite = ramp("#e8eef6", 0.34);
  const tongueRed = ramp("#e54354", 0.42);
  const cavity = flat("#21121d");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 2.4;
    const sway = Math.sin(ph) * 0.14;
    const flap = Math.sin(ph * 4) * 0.42;
    // Shackle clacks open twice per loop
    const jaw = Math.max(0, Math.sin(ph * 2 - 0.3)) * 0.42;
    const tongueOut = 1.6 + jaw * 4.5;

    const baseM = mul(Rz(-0.22 + sway), Ry(0.10 * Math.cos(ph)));

    // Main chunky antique golden padlock body
    rot(baseM, [0, 0, 2], [0, 0, bob]);
    strong = true;
    gid = 1;
    box(0, 0, 2, 13.0, 6.2, 11.4, gold, (x, y, z) => {
      // Corner rivets on front face
      if (y > 5.8) {
        if (Math.abs(x) > 9.0 && Math.abs(z - 2) > 7.4) return bronzeDot;
        // Keyhole cavity carved directly on front face
        const kx = x, kz = z + 0.8;
        if (Math.hypot(kx, kz - 1.8) < 2.8) return cavity;
        if (Math.abs(kx) < 2.1 && kz < 2.2 && kz > -5.5) return cavity;
        if (Math.abs(x) > 11.4 || Math.abs(z - 2) > 9.8) return goldTrim;
      }
      return gold;
    });
    // Rounded golden top & bottom crown shoulders
    ell(0, 0, 12.6, 12.8, 6.0, 3.0, gold);
    ell(0, 0, -8.8, 12.6, 5.8, 2.6, goldTrim);

    // Expressive sharp eyes stamped cleanly above keyhole mouth
    const eL = scr(-5.4, 6.4, 7.6);
    const eR = scr( 5.4, 6.4, 7.6);
    const eyeRows = [
      "kkkkk",
      "kkwyk",
      "kyyyk",
      "kkykk"
    ];
    stamps.push([eL[0], eL[1], eyeRows, { k: EYE_K, y: EYE_Y, w: WHITE }]);
    stamps.push([eR[0], eR[1], eyeRows, { k: EYE_K, y: EYE_Y, w: WHITE }]);

    // Mischievous little red tongue sticking out of the keyhole mouth
    gid = 5;
    ell(0.6 * Math.sin(ph * 4), 5.6 + tongueOut * 0.55, -2.0 - jaw * 1.4, 2.6, 3.6 + tongueOut * 0.2, 1.9, tongueRed);
    gid = 0;

    // Arching silver iron shackle (pivoted on right post so left end snaps open!)
    const shPivot = [8.2, 0, 14.5];
    const shM = mul(baseM, mul(Rx(-jaw * 0.35), Ry(-jaw * 0.95)));
    rot(shM, shPivot, [0, 0, bob]);
    gid = 10;
    const archPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (i / 14);
      archPts.push([Math.cos(a) * 8.2, 0, 21.0 + Math.sin(a) * 9.0]);
    }
    chain([[8.2, 0, 12.2], [8.2, 0, 16.5], [8.2, 0, 21.0]], 2.55, silver);
    chain(archPts, 2.55, silver);
    chain([[-8.2, 0, 21.0], [-8.2, 0, 16.8], [-8.2, 0, 14.2]], 2.55, silver);
    gid = 0;

    // Fluttering silver-white feathered mini-wings on left & right flanks
    for (const side of [-1, 1]) {
      const wM = mul(baseM, mul(Rz(side * flap * 0.45), Ry(-side * flap)));
      rot(wM, [side * 13.0, 0, 5.5], [0, 0, bob]);
      gid = side < 0 ? 20 : 21;
      ell(side * 17.5, 0, 7.6, 5.2, 1.8, 2.7, wingWhite);
      ell(side * 18.8, 0, 4.4, 4.6, 1.7, 2.2, wingWhite);
      ell(side * 17.2, 0, 1.6, 3.8, 1.5, 1.9, silver);
      gid = 0;
    }
    end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
    for (const s of stamps) {
      const rows = s[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[y * size + x]) buf[y * size + x] = s[3][ch];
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
return keyhole_mimic_locket_iso;
},
function(){
const electric_lint_vacuum_dock_iso = (() => {
  // 充電台付きの電動糸くず吸引器　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。充電台に載ったミントグリーンの吸引機。先端ローラーが回り風と糸くずを吸う。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 26, 54], L = [248, 255, 246];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#22182a"), WHITE = hx("#ffffff"), WIND = hx("#9ef2ff"), LINT1 = hx("#fff4d4"), LINT2 = hx("#d4e2ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function chain(pts, r, mat) { for (const p of pts) ell(p[0], p[1], p[2], r, r, r, mat); }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const dockSlate = ramp("#5f7282", 0.52);
  const dockDark = ramp("#3a4a58", 0.56);
  const mint = ramp("#65d6ae", 0.45);
  const mintDk = ramp("#3ba382", 0.52);
  const nozzleRim = ramp("#d94c5b", 0.42);
  const rollerBase = ramp("#323a46", 0.48);
  const rollerStripe = ramp("#91e8cc", 0.30);
  const ledOn = flat("#7fffd4");
  const ledDim = flat("#2c8568");
  const vent = flat("#2f4a4c");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const ledLit = Math.sin(ph * 2) > -0.15;

    strong = true;
    // Sleek slate-grey charging dock base
    gid = 1;
    box(2, 0, 1.8, 15.6, 8.6, 2.8, dockSlate);
    box(11.0, 0, 10.6, 5.4, 7.6, 8.8, dockDark);
    // Glowing charging LED indicator bar on front of dock
    box(-4.0, 8.8, 2.1, 3.0, 0.7, 0.9, ledLit ? ledOn : ledDim);
    gid = 0;

    // Mint handheld vacuum body cradled on the dock, pointing left-forward
    rot(Ry(0.18), [0, 0, 16]);
    gid = 10;
    // Rounded rear motor drum
    ell(5.2, 0, 18.0, 9.2, 7.6, 8.4, mint, (x, y, z) => {
      if (x > 9.5 && Math.abs(y) < 4.5 && ((Math.round(z) % 3) === 0)) return vent;
      return mint;
    });
    // Tapered front dust chamber sloping forward-left
    ell(-4.5, 0, 19.2, 9.0, 6.9, 6.9, mint);
    // Cute curved top carry handle arching clearly above body back
    const hPts = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (i / 10);
      hPts.push([3.5 + Math.cos(a) * 6.8, 0, 26.8 + Math.sin(a) * 7.6]);
    }
    chain(hPts, 2.1, mint);

    // Wide flared nozzle snout facing left-front (-X)
    gid = 12;
    rot(Ry(-Math.PI * 0.5 + 0.18), [-10.2, 0, 19.2], [-2.2, 0, 0.6]);
    cyl(-10.2, 0, 19.0, 28.5, 7.0, 5.4, mintDk);
    // Bright coral-red front brush guard rim
    cyl(-10.2, 0, 28.2, 29.8, 7.4, 7.1, nozzleRim);
    // Dark recessed mouth housing
    cyl(-10.2, 0, 29.4, 30.2, 5.8, 5.8, rollerBase);
    // Rotating striped roller spinning smoothly inside the nozzle opening
    rot(mul(Ry(0.18), Rx(Math.PI * 0.5)), [-12.5, 0, 18.6], [0, 0, 0]);
    cyl(-13.8, 0, 13.8, 23.4, 3.0, 3.0, rollerBase, (x, y, z) => {
      const ang = Math.atan2(y, x + 13.8) + ph * 3;
      return (Math.sin(ang * 3) > 0.15) ? rollerStripe : rollerBase;
    });
    end();
    gid = 0;

    // Suction wind streaks and tiny lint specks being pulled into the nozzle
    const mCenter = scr(-16.0, 0, 17.5);
    for (let k = 0; k < 4; k++) {
      const u = ((t / N) * 2 + k * 0.25) % 1;
      const dist = (1 - u) * 18;
      const wy = mCenter[1] + Math.round(Math.sin(u * Math.PI * 2 + k * 1.9) * (3 + u * 2));
      const wx = mCenter[0] - Math.round(dist);
      const colF = k % 2 === 0 ? LINT1 : LINT2;
      flecks.push([wx, wy, k % 2 === 0 ? 1 : 0, colF]);
      flecks.push([wx + 2, wy, 2, WIND]);
    }
  }

  function render(t) {
    prims = []; flecks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
    for (const f of flecks) {
      const [fx, fy, mode, c] = f;
      if (mode === 2) {
        put(fx, fy, c); put(fx + 1, fy, WHITE);
      } else if (mode === 1) {
        put(fx, fy, c); put(fx + 1, fy, c); put(fx, fy + 1, c);
      } else {
        put(fx, fy, c);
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
return electric_lint_vacuum_dock_iso;
},
function(){
const bookbinder_bone_folder_iso = (() => {
  // 紙に折り目をつける白い折りべら　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。青いハードカバー本の上を象牙色の製本用ヘラが滑って光沢が走る。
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 28, 52], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#221928"), WHITE = hx("#ffffff"), GOLD = hx("#ffeb99");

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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const cover = ramp("#4b789a", 0.50);
  const coverCrease = ramp("#335570", 0.52);
  const pages = ramp("#f5eee0", 0.28);
  const pageLine = ramp("#cbbda8", 0.32);
  const bone = ramp("#f0e5cf", 0.36);
  const boneHi = flat("#fffdf7");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const stroke = Math.sin(ph);
    const lift = Math.max(0, Math.cos(ph)) * 2.2;
    const shinePos = -14 + ((t / N) * 44) % 44 - 8;

    strong = true;
    // Steel-blue hardcover book resting cleanly on iso ground
    gid = 1;
    // Bottom cover board
    box(0, 0, -3.6, 17.5, 13.6, 1.1, coverCrease);
    // Crisp recessed cream paper page block with fine horizontal page striations
    box(0.6, 0.5, -0.4, 16.3, 12.6, 2.3, pages, (x, y, z) => {
      return ((Math.round(z * 1.4 + 10) % 2) === 0) ? pageLine : pages;
    });
    // Rounded linen book spine wrapping the left-back edge (-X)
    ell(-16.8, 0, -0.4, 2.2, 13.6, 3.8, coverCrease);
    // Top blue hardcover board with crisp embossed hinge crease line
    box(0, 0, 2.8, 17.5, 13.6, 1.1, cover, (x, y, z, i, nz) => {
      if (nz > 0.5 && Math.abs(x + 12.8) < 1.0) return coverCrease;
      if (nz > 0.5 && Math.abs(x - (-4 + stroke * 6.0)) < 1.1 && Math.abs(y) < 10.5 && lift < 0.8) return coverCrease;
      return cover;
    });
    gid = 0;

    // Smooth tapered ivory bone folder gliding diagonally across the book cover
    const slideX = stroke * 4.5;
    const slideY = -stroke * 2.8;
    rot(mul(Rz(-0.55), Ry(-0.32)), [0, 0, 10], [slideX, slideY, lift]);
    gid = 10;
    const segs = 13;
    for (let i = 0; i <= segs; i++) {
      const k = i / segs; // 0 = rounded narrow working tip, 1 = broad rounded handle tail
      const lx = -14.5 + k * 29.0;
      const w = 1.9 + 3.4 * Math.sin(Math.pow(k, 0.72) * Math.PI * 0.65);
      const h = 1.2 + 1.3 * k;
      ell(lx, 0, 8.8 + k * 6.2, 2.8, w, h, bone, (x) => {
        if (Math.abs(x - shinePos) < 2.2) return boneHi;
        return bone;
      });
    }
    const tipS = scr(-15.5, 0, 8.6);
    end();
    gid = 0;

    // Tiny pearlescent sparkle where the tip presses the crease
    if (lift < 1.0) {
      const r = (t % 12 < 6) ? 1 : 0;
      sparks.push([tipS[0] - 1, tipS[1], r, (t % 12 < 4) ? WHITE : GOLD]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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
        put(q[0] - k, q[1], q[3]); put(q[0] + k, q[1], q[3]);
        put(q[0], q[1] - k, q[3]); put(q[0], q[1] + k, q[3]);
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
return bookbinder_bone_folder_iso;
},
function(){
const thunder_drum_gauntlet_iso = (() => {
  // 雷紋を刻んだ赤銅の打撃籠手　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。赤銅の重厚な拳甲に黄金の渦巻き雷紋。黄色い電撃火花がぱちぱち走る。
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [46, 16, 38], L = [255, 240, 200];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251520"), WHITE = hx("#ffffff"), ZAP = hx("#ffe94a"), ZAP_HOT = hx("#fffac2");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], bolts = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function drawSeg(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0] - a[0]) * k / n);
      const y = Math.round(a[1] + (b[1] - a[1]) * k / n);
      put(x, y, c);
    }
  }

  const copper = ramp("#c85a32", 0.54);
  const bronze = ramp("#8f3526", 0.56);
  const gold = ramp("#f5c23b", 0.36);
  const sparkCol = flat("#fff470");
  const cuffDark = ramp("#402a3c", 0.58);

  // Embossed geometric golden thunder spiral (raimon) on top plate
  function raimonHit(u, v) {
    const x = Math.round(u + 6.5), y = Math.round(v + 6.5);
    if (x < 0 || x > 13 || y < 0 || y > 13) return 0;
    const hit = (
      (y <= 2 && x >= 1 && x <= 12) ||
      (x >= 11 && y >= 1 && y <= 12) ||
      (y >= 11 && x >= 1 && x <= 12) ||
      (x <= 2 && y >= 4 && y <= 12) ||
      (y >= 4 && y <= 5 && x >= 1 && x <= 9) ||
      (x >= 8 && x <= 9 && y >= 4 && y <= 9) ||
      (y >= 8 && y <= 9 && x >= 4 && x <= 9)
    );
    return hit ? 2 : 1;
  }

  const pose = mul(Rz(-0.22), Ry(-0.38));

  function build(t) {
    const pulse = t % 12;
    const sparkIdx = (t >> 1) % 8;

    rot(pose, [0, 0, 2], [0, 0, 0]);
    strong = true;

    // Dark armored inner cuff hollow opening
    gid = 1;
    box(-14.5, 0, -2.5, 4.0, 9.6, 5.2, cuffDark);
    // Flared copper forearm bracer cuff
    box(-11.0, 0, -1.5, 6.2, 10.6, 5.8, bronze, (x, y, z, i, nz) => {
      if (x < -14.2) return gold;
      return bronze;
    });
    // Heavy copper wrist collar ring
    box(-4.2, 0, -0.5, 2.8, 10.2, 6.0, copper, (x, y) => {
      if (Math.abs(y) > 7.8) return gold;
      return copper;
    });

    // Main heavy copper metacarpal backplate carrying the embossed golden raimon
    gid = 10;
    box(5.8, 0, 1.2, 9.8, 11.2, 6.2, copper, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        const rm = raimonHit(x - 5.8, y);
        if (rm === 2) {
          const ang = Math.atan2(y, x - 5.8);
          const idx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8);
          return idx === sparkIdx ? sparkCol : gold;
        }
        if (rm === 1) return bronze;
        if (Math.abs(x - 5.8) > 8.1 || Math.abs(y) > 9.5) return bronze;
      }
      return copper;
    });

    // 4 sculpted rounded armored knuckle guards across the leading edge (+X)
    gid = 15;
    for (const ky of [-7.8, -2.6, 2.6, 7.8]) {
      ell(15.6, ky, -0.6, 3.8, 2.8, 4.0, copper);
      ell(17.4, ky, -2.6, 2.4, 2.2, 2.6, bronze);
    }
    // Chunky copper thumb armor guard tucked on front-side (+Y)
    gid = 18;
    ell(4.0, 11.6, -2.8, 4.2, 3.6, 3.4, copper);
    ell(8.2, 12.6, -4.6, 3.2, 2.6, 2.8, bronze);

    // Crackling yellow lightning bolt arcs rising above the knuckles
    const b1 = scr(9.5, -2.0, 8.2);
    const b2 = scr(13.5, 1.0, 15.0);
    const b3 = scr(10.5, 3.5, 20.5);
    const b4 = scr(15.0, 2.0, 25.0);
    if (pulse < 7) {
      bolts.push([b1, [b2[0] - 2, b2[1]], ZAP]);
      bolts.push([[b2[0] - 2, b2[1]], [b2[0] + 3, b2[1] - 3], ZAP_HOT]);
      if (pulse < 4) {
        bolts.push([[b2[0] + 3, b2[1] - 3], b3, ZAP]);
        bolts.push([b3, b4, WHITE]);
      }
    }
    const sPt = scr(5.8 + 5 * Math.cos(t * 0.4), 5 * Math.sin(t * 0.4), 8.2);
    bolts.push([sPt, sPt, ZAP_HOT]);
    end();
    gid = 0;
  }

  function render(t) {
    prims = []; bolts = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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
    for (const b of bolts) {
      if (b[0] === b[1]) {
        put(b[0][0], b[0][1], WHITE);
        put(b[0][0] - 1, b[0][1], b[2]);
        put(b[0][0] + 1, b[0][1], b[2]);
        put(b[0][0], b[0][1] - 1, b[2]);
        put(b[0][0], b[0][1] + 1, b[2]);
      }
    }
    // Draw crisp lightning outlines first, then continuous glowing yellow core
    for (const b of bolts) {
      if (b[0] !== b[1]) {
        drawSeg([b[0][0] - 1, b[0][1]], [b[1][0] - 1, b[1][1]], OUT);
        drawSeg([b[0][0] + 1, b[0][1]], [b[1][0] + 1, b[1][1]], OUT);
        drawSeg([b[0][0], b[0][1] - 1], [b[1][0], b[1][1] - 1], OUT);
        drawSeg([b[0][0], b[0][1] + 1], [b[1][0], b[1][1] + 1], OUT);
      }
    }
    for (const b of bolts) {
      if (b[0] !== b[1]) {
        drawSeg(b[0], b[1], b[2]);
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
return thunder_drum_gauntlet_iso;
},
function(){
const iced_grapefruit_tonic_iso = (() => {
  // 二層が綺麗なグレープフルーツ炭酸　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影の透過円筒グラス。桃紅の果汁層と澄んだ炭酸水、浮かぶ氷、柑橘輪切り。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const palette = {
    K: "#261a2b", W: "#fffdff", C: "#dff4ff", A: "#a8d2f0", S: "#769ec4", B: "#4b6a92",
    I: "#eaf8ff", J: "#b8dff5", Q: "#7bb0d4",
    P: "#ff9cb0", R: "#f25879", M: "#d43359", D: "#9e1e43",
    T: "#ffcbd4", L: "#ffdfe6",
    O: "#f27a4b", G: "#d14e2e", U: "#ffebe3",
    X: "#e0465e", Z: "#a82a42"
  };
  const ink = new Array(size * size);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 1 && xi < size - 1 && yi >= 1 && yi < size - 1) ink[yi * size + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const span = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - span); x <= Math.floor(cx + span); x++) dot(c, x, y);
    }
  }
  function drawIsoCube(cx, cy, r, bob) {
    // Crisp 3D isometric ice cube centered at (cx, cy + bob)
    const y0 = cy + bob;
    const h = Math.round(r * 0.85);
    const w = Math.round(r);
    const hh = Math.round(r * 0.5);
    // Top bright face
    for (let dy = -hh; dy <= hh; dy++) {
      const span = w * (1 - Math.abs(dy) / hh);
      for (let dx = -span; dx <= span; dx++) dot(dy < 0 ? "W" : "I", cx + dx, y0 - h * 0.5 + dy);
    }
    // Left mid face
    for (let dx = -w; dx <= 0; dx++) {
      const top = y0 - h * 0.5 + (w + dx) * 0.5;
      for (let dy = 0; dy <= h; dy++) {
        dot(dy === 0 || dx === -w ? "W" : "J", cx + dx, top + dy);
      }
    }
    // Right cool face
    for (let dx = 1; dx <= w; dx++) {
      const top = y0 - h * 0.5 + (w - dx) * 0.5;
      for (let dy = 0; dy <= h; dy++) {
        dot(dx === w || dy === h ? "S" : "A", cx + dx, top + dy);
      }
    }
    // Crisp edge separation along inner front corner
    for (let dy = 0; dy <= h; dy++) dot("Q", cx, y0 - h * 0.5 + hh + dy);
  }

  function hexToABGR(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const pal32 = {};
  for (const [k, v] of Object.entries(palette)) pal32[k] = hexToABGR(v);

  const cx = 37, topY = 23, botY = 65, topRx = 16.5, botRx = 14.0, aspect = 0.40;
  function cupRx(y) {
    const q = Math.max(0, Math.min(1, (y - topY) / (botY - topY)));
    return topRx + (botRx - topRx) * q;
  }

  const bubbles = [
    [-7.5, 0.00], [-3.2, 0.18], [2.4, 0.34], [6.8, 0.50],
    [-5.0, 0.65], [0.6, 0.78], [5.0, 0.90], [-1.8, 0.42], [8.5, 0.12]
  ];

  return function(frame = 0) {
    ink.fill("");
    data.fill(0);
    const t = ((Math.floor(frame) % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const wave = 1.2 * Math.sin(ph * 2);
    const layerY = 47;
    const surfY = 28;

    // 1. Thick icy-clear glass base foot
    for (let y = botY + 4; y >= botY - 2; y--) {
      const r = botRx;
      oval(y >= botY + 2 ? "B" : y >= botY ? "S" : "A", cx, y, r, r * aspect);
    }

    // 2. Back glass rim & clear upper wall interior
    for (let y = topY; y <= surfY + 2; y++) {
      const r = cupRx(y);
      oval(y < topY + 2 ? "C" : "A", cx, y, r, r * aspect);
    }
    for (let y = topY + 1; y <= surfY + 1; y++) {
      const r = cupRx(y) - 1.5;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        if (Math.abs(u) > 0.74) dot("S", x, y);
        else if (u < -0.15) dot("C", x, y);
      }
    }

    // 3. Two-layer liquid cylinder body (vivid grapefruit bottom + crystal-clear tonic top)
    for (let y = surfY - 2; y <= botY + 2; y++) {
      const r = cupRx(y);
      const rIn = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const topCur = surfY + u * wave;
        const botCur = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y < topCur - 0.5 || y > botCur + 1.4) continue;
        if (Math.abs(u) > rIn / r) {
          dot(u < -0.82 ? "C" : u > 0.82 ? "B" : "A", x, y);
          continue;
        }
        const splitY = layerY + u * wave * 0.65;
        if (y >= splitY) {
          // Ruby-coral grapefruit juice layer
          const dy = y - splitY;
          if (dy < 2.2) dot(u < -0.1 ? "L" : "T", x, y);
          else if (y > botCur - 2.0) dot("D", x, y);
          else if (u < -0.38) dot(dy < 6 ? "T" : "P", x, y);
          else if (u < 0.25) dot("R", x, y);
          else if (u < 0.68) dot("M", x, y);
          else dot("D", x, y);
        } else {
          // Crystal-clear pale-icy tonic upper layer
          if (u < -0.32) dot("I", x, y);
          else if (u < 0.35) dot("C", x, y);
          else dot("A", x, y);
        }
      }
    }

    // 4. Submerged striped red-white straw angled gently down inside tonic
    for (let y = surfY; y <= layerY + 5; y++) {
      const q = (y - surfY) / (layerY - surfY);
      const sx = cx - 4.5 + q * 3.0;
      const stripe = Math.floor(y * 0.5 + 10) % 2 === 0;
      for (let dx = -2; dx <= 2; dx++) {
        dot(Math.abs(dx) === 2 ? "S" : stripe ? "T" : "C", sx + dx, y);
      }
    }

    // 5. Three 3D isometric ice cubes gently bobbing inside the clear tonic layer
    drawIsoCube(cx - 5.2, 34, 4.4, Math.sin(ph) * 1.1);
    drawIsoCube(cx + 4.8, 35, 4.2, Math.sin(ph + 2.1) * 1.1);
    drawIsoCube(cx - 0.2, 30, 4.0, Math.sin(ph + 4.2) * 1.0);

    // 6. Rising effervescent fizz bubbles bursting from the pink-clear boundary
    for (const [bxOff, phase0] of bubbles) {
      const u = ((t / N) * 1.5 + phase0) % 1;
      const by = layerY + 1 - u * (layerY - surfY + 1);
      const bx = cx + bxOff + Math.sin(u * Math.PI * 3 + phase0 * 8) * 1.3;
      if (by > surfY + 1) {
        dot(u < 0.3 ? "L" : "W", bx, by);
        if (u > 0.45 && bxOff > -6) dot("C", bx + 1, by);
      }
    }

    // 7. Upper tonic meniscus oval shimmer
    const sR = cupRx(surfY) - 1.6, sRy = sR * aspect;
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const x = cx + Math.cos(a) * sR;
      const y = surfY + Math.sin(a) * sRy + (Math.cos(a) * wave * 0.5);
      dot(Math.sin(a) > 0 ? "W" : "C", x, y);
    }

    // 8. Thick glass curved base shine
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.9;
      dot(u < 0.1 ? "C" : "A", x, arcY);
      dot(u < -0.1 ? "W" : "S", x, arcY + 1);
    }

    // 9. Upper crisp glass lip rim
    const rRx = topRx + 1.0, rRy = rRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      const x = cx + Math.cos(a) * rRx;
      const y = topY + Math.sin(a) * rRy;
      const front = Math.sin(a) >= 0;
      dot(front ? "C" : "A", x, y - 1);
      dot(front ? (Math.cos(a) < 0.2 ? "W" : "A") : "C", x, y);
      dot(front ? "B" : "S", x, y + 1);
    }

    // 10. Crisp vertical specular glass streaks
    for (let y = surfY + 3; y <= botY - 2; y++) {
      const r = cupRx(y);
      const lx = Math.round(cx - r * 0.68);
      if (y < botY - 6) { dot("W", lx, y); dot("C", lx + 1, y); }
      else dot("C", lx, y);
      if (y < botY - 10) dot("C", Math.round(cx + r * 0.72), y);
    }

    // 11. Above-liquid red-and-white candy striped straw angled out upper-left
    for (let y = 10; y <= surfY; y++) {
      const q = (surfY - y) / (surfY - 10);
      const sx = cx - 4.5 - q * 5.8;
      const stripe = Math.floor(y * 0.45 + 10) % 2 === 0;
      for (let dx = -2; dx <= 2; dx++) {
        dot(Math.abs(dx) === 2 ? (stripe ? "Z" : "S") : stripe ? "X" : "W", sx + dx, y);
      }
    }
    oval("Z", cx - 10.3, 10, 2.8, 1.4);
    oval("K", cx - 10.3, 10, 1.6, 0.7);

    // 12. Juicy 3D grapefruit half-wheel garnish slotted on upper-right rim
    const gx = cx + 15.8, gy = topY - 1.5;
    for (let dy = -11; dy <= 11; dy++) {
      for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 10.8) continue;
        // Cut angle so lower-left rests cleanly on the glass rim
        if (dx * -0.58 + dy * 0.82 > 1.8) continue;
        if (d > 8.8) dot(dx + dy > 0 ? "G" : "O", gx + dx, gy + dy);
        else if (d > 7.4) dot("U", gx + dx, gy + dy);
        else {
          const ang = Math.atan2(dy, dx);
          const spoke = Math.abs(Math.sin(ang * 4)) < 0.16;
          if (spoke || d < 1.6) dot("U", gx + dx, gy + dy);
          else dot(dy < 0 ? "P" : "R", gx + dx, gy + dy);
        }
      }
    }

    // 1px crisp dark outline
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
return iced_grapefruit_tonic_iso;
},
function(){
const night_greenhouse_firefly_iso = (() => {
  // 蛍が舞う夜のガラス温室風景　12fps・48コマ（アイソメトリック立体ジオラマ）
  // 2:1アイソメ投影の浮遊ジオラマ島。断面土層と苔庭の中央で鉄骨ガラス温室が温かく灯り、
  // 内部の熱帯植物が透けて見える。内外を黄緑の蛍が奥行き判定つきでふわふわ舞う。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const bakedBuf = new Uint32Array(len), bakedCol = new Uint32Array(len), bakedDep = new Float32Array(len);
  const OX = 40, OY = 49, K = 0.82;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [18, 18, 38], L = [228, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  function warmRamp(h) {
    const b = rgb(h), D = [44, 48, 36], L = [255, 246, 178];
    return [mix(b, D, 0.52), mix(b, D, 0.25), b, mix(b, L, 0.45), mix(b, L, 0.78)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#121426");
  const FF_CORE = hx("#ffffea");
  const FF_LIME = hx("#d7ff54");
  const FF_GLOW = hx("#69c94a");
  const FF_SOFT = hx("#397343");
  const LAMP_HOT = hx("#fff6c4");
  const LAMP_GOLD = hx("#f5b942");

  const prims = [];
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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
    const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
    add(0, { pl: polyPlanes(pts, 2).concat(cap).flat(), c, r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  const LX = -0.35, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  // Rich moonlit palette
  const rock = ramp("#2b364d", 0.56);
  const soil = ramp("#3b282b", 0.54);
  const soilPeb = ramp("#563e3c", 0.48);
  const turf = ramp("#235043", 0.46);
  const turfLit = ramp("#3c7352", 0.36);
  const stone = ramp("#5e6d82", 0.48);
  const iron = ramp("#202a3d", 0.58);
  const ironHi = ramp("#4a5f7d", 0.42);
  const bushDk = ramp("#1d453d", 0.48);
  const bushMid = ramp("#2f6b4e", 0.42);
  const palmLit = warmRamp("#4e995b");
  const palmDk = ramp("#20523c", 0.42);
  const glassGlowCore = flat("#fff4b3");
  const glassGlowWarm = flat("#f2c866");
  const glassGlowSage = flat("#96d482");
  const glassGlowTeal = flat("#4b8e78");
  const glassNight = flat("#2c506b");
  const roofGlass = ramp("#508ea3", 0.40);
  const roofGlow = flat("#b5e39e");
  const doorWarm = flat("#ffe792");
  const doorGold = flat("#f2b441");
  const lampPost = ramp("#283448", 0.52);

  // Bake static 3D isometric diorama once during init!
  function buildDiorama() {
    strong = true;
    // 1. Cutaway floating island base (dark slate bedrock + espresso soil + mossy turf lawn)
    gid = 1;
    box(0, 0, -5.0, 20.8, 20.8, 6.2, rock, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        // Warm glow spilled onto lawn directly in front of glasshouse doorway
        if (x > 9.0 && x < 17.5 && Math.abs(y) < 5.5) return turfLit;
        if (((Math.floor(x + 25) * 7 + Math.floor(y + 25) * 13) % 11) === 0) return bushMid;
        return turf;
      }
      if (z > -1.0) return turf;
      if (z > -5.5) return (((Math.round(x + y) % 5) === 0) && z < -3.0) ? soilPeb : soil;
      return rock;
    });
    // Tapered rocky underside lip for true floating-diorama feel
    box(0, 0, -12.2, 16.5, 16.5, 1.8, rock);
    box(0, 0, -14.2, 11.2, 11.2, 1.2, rock);
    gid = 0;

    // 2. Curved stepped stone garden path leading out from front doorway (+X)
    gid = 2;
    box(13.2,  0.0, 1.3, 2.3, 2.2, 0.5, stone);
    box(16.8,  1.2, 1.2, 2.2, 2.0, 0.5, stone);
    box(18.6,  5.0, 1.1, 2.0, 1.9, 0.5, stone);
    gid = 0;

    // 3. Stone plinth foundation of Victorian wrought-iron glasshouse
    gid = 5;
    box(-1.5, -1.5, 2.4, 12.6, 10.6, 1.4, stone);

    // 4. Main Victorian gabled glasshouse body with glowing lantern interior + tropical palms!
    gid = 10;
    box(-1.5, -1.5, 11.0, 11.8, 9.8, 7.6, iron, (x, y, z, i, nz) => {
      // Dark wrought-iron corner posts, sills, and vertical mullions
      const isCorner = (Math.abs(x + 1.5) > 10.9 && Math.abs(y + 1.5) > 8.9);
      const isEave = z > 17.5 || z < 4.5;
      const isMullionX = Math.abs((x + 14.5) % 4.6) < 0.7;
      const isMullionY = Math.abs((y + 12.5) % 4.4) < 0.7;
      const isTransom = Math.abs(z - 11.2) < 0.65;
      // Front arched glowing double-doorway on +X face
      if (x > 9.8) {
        const dy = y + 1.5;
        if (Math.abs(dy) < 3.6 && z < 13.8) {
          if (Math.abs(dy) < 0.45 || Math.abs(dy) > 3.0 || z > 12.8) return iron;
          if (z > 10.2) return doorWarm;
          return (z > 6.5) ? doorWarm : doorGold;
        }
        if (isCorner || isEave || isMullionY || isTransom) return iron;
        // Tropical leaf silhouettes inside front glass panes
        const distCenter = Math.hypot(dy, z - 10.2);
        if (Math.abs(dy + 5.2) < 2.3 && z < 11.5 && ((Math.round(dy + z) % 2) === 0)) return palmDk;
        if (distCenter < 5.4) return glassGlowWarm;
        if (distCenter < 8.2) return glassGlowSage;
        return glassGlowTeal;
      }
      // Side wall (+Y face facing right) with lush palms backlit by warm golden lantern!
      if (y > 7.8) {
        if (isCorner || isEave || isMullionX || isTransom) return iron;
        const dx = x + 1.5;
        const dLamp = Math.hypot(dx - 0.5, z - 11.0);
        // Sculpted interior tropical palm frond silhouettes across warm glass
        const frond1 = (z < 12.8 && z > 5.0 && Math.abs(dx + 6.0 - (z - 5.0) * 0.45) < 1.3);
        const frond2 = (z < 14.5 && z > 6.0 && Math.abs(dx + 4.5 + (z - 11.0) * 0.5) < 1.4);
        const frond3 = (z < 13.5 && z > 5.0 && Math.abs(dx - 6.2 + (z - 6.5) * 0.45) < 1.3);
        if (frond1 || frond2 || frond3) return dLamp < 5.5 ? palmLit : palmDk;
        if (dLamp < 3.6) return glassGlowCore;
        if (dLamp < 6.4) return glassGlowWarm;
        if (dLamp < 9.2) return glassGlowSage;
        return glassNight;
      }
      return ironHi;
    });

    // 5. Pitched gabled glass roof (X-extruded triangular prism along ridge axis!)
    gid = 12;
    xpr(-13.8, 10.8, [
      [-12.0, 18.4],
      [  9.0, 18.4],
      [ -1.5, 29.0]
    ], roofGlass, (x, y, z) => {
      const isGableFace = (x > 9.9 || x < -12.9);
      const isMullion = Math.abs((x + 14.0) % 4.6) < 0.7;
      const isRidge = z > 27.6;
      const isEave = z < 19.3;
      const isRafter = Math.abs((z - 18.4) - (10.6 - Math.abs(y + 1.5))) < 1.0 && (Math.abs((y + 1.5) % 3.6) < 0.8);
      if (isRidge || isEave || isRafter) return iron;
      if (isGableFace) {
        if (Math.abs(y + 1.5) < 0.65 || Math.abs(z - 22.8) < 0.55) return iron;
        return (Math.hypot(y + 1.5, z - 22.0) < 4.5) ? glassGlowCore : glassGlowWarm;
      }
      if (isMullion) return iron;
      const dGlow = Math.hypot(x + 1.5, z - 21.0);
      if (dGlow < 6.8 && y > -2.0) return roofGlow;
      if (y > -1.5 && ((Math.round(x - z) % 5) === 0)) return glassGlowTeal;
      return roofGlass;
    });
    // Ornamental Victorian roof ridge cresting & cute mini cupola lantern!
    box(-1.5, -1.5, 29.6, 12.2, 0.9, 1.0, ironHi);
    box(-1.5, -1.5, 31.6, 3.2, 2.8, 1.8, iron, (x, y, z) => {
      return (Math.abs(x + 1.5) < 2.2 && Math.abs(y + 1.5) < 1.9 && z > 30.6) ? glassGlowCore : iron;
    });
    cyl(-1.5, -1.5, 33.4, 36.2, 2.9, 0.35, ironHi);
    gid = 0;

    // 6. Lush layered dark garden foliage, shrubs, & miniature potted fern clusters
    gid = 20;
    // Left-rear lush garden bushes
    ell(-15.5, -10.0, 5.8, 5.6, 5.4, 5.2, bushDk);
    ell(-12.5, -14.5, 7.2, 4.8, 4.6, 5.8, bushMid);
    ell(-16.0,   1.5, 5.2, 4.8, 5.2, 4.6, bushMid);
    ell(-15.2,   8.2, 5.6, 5.0, 5.6, 5.2, bushDk);
    ell(-10.5,  13.2, 5.4, 5.4, 4.8, 4.8, bushMid);
    // Front-right & doorway flanking greenery
    ell(  2.2,  14.2, 4.6, 4.4, 4.2, 3.8, bushDk);
    ell( 14.5,  -9.5, 5.0, 4.6, 4.4, 4.4, bushMid);
    ell( 12.0, -14.2, 4.8, 4.6, 4.4, 4.0, bushDk);
    ell( 15.8,   9.8, 3.6, 3.6, 3.4, 3.0, bushMid);
    gid = 0;

    // 7. Tiny wrought-iron garden lamppost beside the stone path
    gid = 25;
    cyl(14.5, -5.2, 1.2, 10.6, 0.75, 0.65, lampPost);
    box(14.5, -5.2, 11.4, 1.4, 1.4, 1.5, glassGlowCore);
    cyl(14.5, -5.2, 12.9, 14.4, 2.0, 0.4, lampPost);
    gid = 0;

    // Raycast static diorama once into baked buffers
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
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
    bakedBuf.set(buf);
    bakedCol.set(col);
    bakedDep.set(dep);
  }

  buildDiorama();

  const lampPt = scr(14.5, -5.2, 11.4);
  const doorPt = scr(10.6, -1.5, 9.2);
  // 11 orbiting yellow-green fireflies drifting smoothly inside & outside in true 3D space
  const fireflies = [
    // [rx, ry, zBase, zAmp, speed, phase, blinkPhase, alwaysFront]
    [16.0, 14.0, 12.0, 4.5,  1, 0.2,  0, false],
    [18.5, 11.0, 21.0, 3.8, -1, 1.4,  8, false],
    [14.5, 17.5,  8.5, 3.2,  1, 2.6, 16, false],
    [20.5, 15.0, 15.5, 5.0,  1, 3.8, 24, false],
    [12.0, 16.5, 25.0, 3.2, -1, 5.0, 32, false],
    [19.5, 19.0,  6.5, 2.8, -1, 0.8, 40, false],
    [17.0, 12.5, 29.0, 3.0,  1, 2.1, 12, false],
    [ 8.5,  7.5, 13.5, 2.4,  1, 4.2, 20, true],   // drifting bright inside glass glow!
    [12.8,  5.5, 19.5, 2.8, -1, 5.1, 36, true],   // drifting near upper front gable!
    [ 4.2,  8.2, 21.5, 2.6,  1, 1.1, 44, true],   // hovering near side palm glass!
    [16.5, -6.5, 14.5, 3.5, -1, 3.2, 28, false]
  ];

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c;
  }

  function render(t) {
    buf.set(bakedBuf);
    const ph = (t / N) * Math.PI * 2;

    // Gentle warm lantern twinkle on garden lamppost & glasshouse core
    const lampPulse = 0.5 + 0.5 * Math.sin(ph * 2);
    if (lampPulse > 0.65) {
      put(lampPt[0], lampPt[1], LAMP_HOT);
      put(lampPt[0] - 1, lampPt[1], LAMP_GOLD);
      put(lampPt[0] + 1, lampPt[1], LAMP_GOLD);
      put(lampPt[0], lampPt[1] - 1, LAMP_GOLD);
    }
    if (Math.sin(ph * 3) > 0.55) {
      put(doorPt[0], doorPt[1], LAMP_HOT);
    }

    // Animated depth-sorted 3D fireflies orbiting around & across the glasshouse
    for (let k = 0; k < fireflies.length; k++) {
      const f = fireflies[k];
      const ang = f[5] + ph * f[4];
      const fx = Math.cos(ang) * f[0];
      const fy = Math.sin(ang) * f[1];
      const fz = f[2] + Math.sin(ph * 2 + f[5]) * f[3];
      const s = scr(fx, fy, fz);
      const sx = s[0], sy = s[1], fd = s[2];
      if (sx < 3 || sy < 3 || sx >= size - 3 || sy >= size - 3) continue;
      const idx = sy * size + sx;
      // Real 3D depth occlusion check against baked island & glasshouse!
      if (!f[7] && bakedCol[idx] && bakedDep[idx] > fd + 2) continue;

      const blink = 0.5 + 0.5 * Math.sin(((t + f[6]) / N) * Math.PI * 4);
      if (blink > 0.72) {
        put(sx - 1, sy, FF_GLOW); put(sx + 1, sy, FF_GLOW);
        put(sx, sy - 1, FF_GLOW); put(sx, sy + 1, FF_GLOW);
        put(sx, sy, FF_CORE);
      } else if (blink > 0.42) {
        put(sx, sy, FF_LIME);
        if (!bakedCol[idx + 1]) put(sx + 1, sy, FF_SOFT);
      } else {
        put(sx, sy, FF_GLOW);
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
return night_greenhouse_firefly_iso;
},
function(){
const ankle_ice_wrap_iso = (() => {
  // 足首を包む青白の保冷バンド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。足首に沿うL字型の水色冷却ラップ。周囲に白い氷結晶粒がふわりと浮かぶ。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 53, K = 1.09;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 36, 74], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#1e2038"), WHITE = hx("#ffffff"), ICE = hx("#c4f0ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], flakes = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const aqua = ramp("#40b8f0", 0.44);
  const aquaHi = ramp("#8ee8ff", 0.30);
  const navy = ramp("#2a4f8a", 0.56);
  const inner = ramp("#1b2e52", 0.58);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = -10 + ((t / N) * 44) % 44;

    rot(Rz(-0.22), [0, 0, 0]);
    strong = true;

    // 1. Hollow upright ankle cuff section (ice-blue outer neoprene + dark interior)
    gid = 1;
    tube(-6.5, 0, 6.0, 29.5, 9.2, 10.6, 2.5, 16.0, aqua, (x, y, z, inside) => {
      if (inside) return inner;
      if (z > 27.2) return navy;
      if (z > 19.5 && z < 23.0) return navy;
      if (Math.abs(z - sweep) < 1.8) return aquaHi;
      return aqua;
    });

    // 2. Sculpted rounded heel cup seamlessly connecting ankle & foot
    gid = 2;
    ell(-7.2, 0, 6.5, 9.6, 9.0, 8.8, aqua);
    // Dark navy heel trim piping seam
    ell(-10.8, 0, 4.2, 5.4, 7.6, 5.2, navy);

    // 3. Forward instep foot wrap extending right-front (+X)
    gid = 3;
    rot(mul(Rz(-0.22), Ry(0.18)), [4, 0, 4]);
    box(3.8, 0, 4.8, 11.4, 8.6, 6.8, aqua, (x, y, z) => {
      if (x > 11.8) return inner;
      if (x > 3.0 && x < 7.0) return navy;
      if (z < -0.2) return navy;
      return aqua;
    });
    // Rounded toe-opening lip edge showing hollow foot wrap end
    cyl(14.6, 0, -1.0, 10.5, 7.8, 7.8, navy);
    end();
    gid = 0;

    // Crisp white snowflake emblem stamped on the sunlit front-right ankle side
    rot(Rz(-0.22), [0, 0, 0]);
    const sfPt = scr(-5.5, 9.8, 14.5);
    end();
    const sfRows = [
      "..w..",
      "w.w.w",
      ".www.",
      "ww.ww",
      ".www.",
      "w.w.w",
      "..w.."
    ];
    stamps.push([sfPt[0], sfPt[1], sfRows, { w: WHITE }]);

    // Floating crisp white & cyan frost crystals drifting upward around the wrap
    const crystalSpecs = [
      [-15.5, -5.0, 18.0, 0.00, 1],
      [ 16.5,  6.5, 16.0, 0.25, 2],
      [ 11.0, -7.5, 28.0, 0.50, 1],
      [-11.0,  9.5, 25.0, 0.72, 0],
      [ 19.0,  1.0, 22.0, 0.88, 1]
    ];
    for (const [cx, cy, cz, p0, r] of crystalSpecs) {
      const u = ((t / N) + p0) % 1;
      const s = scr(cx + Math.sin(u * Math.PI * 2) * 1.8, cy, cz + u * 9.0);
      flakes.push([s[0], s[1], u < 0.15 || u > 0.85 ? 0 : r, u < 0.5 ? WHITE : ICE]);
    }
  }

  function render(t) {
    prims = []; flakes = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin, hnz);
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
    for (const s of stamps) {
      const rows = s[2], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        if (rows[j][k] === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[y * size + x]) buf[y * size + x] = WHITE;
      }
    }
    for (const f of flakes) {
      const [fx, fy, r, c] = f;
      put(fx, fy, WHITE);
      if (r >= 1) {
        put(fx - 1, fy, c); put(fx + 1, fy, c); put(fx, fy - 1, c); put(fx, fy + 1, c);
      }
      if (r >= 2) {
        put(fx - 2, fy, ICE); put(fx + 2, fy, ICE); put(fx, fy - 2, ICE); put(fx, fy + 2, ICE);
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
return ankle_ice_wrap_iso;
},
function(){
const co_op_ping_beacon_ui_iso = (() => {
  // 仲間へ合図を送る光のビーコンUI　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。地面の同心円波紋から真っ直ぐ伸びる光の柱と、回転しながら弾む八面体ダイヤ。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [22, 42, 92], L = [245, 253, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.40), mix(b, L, 0.78)].map(pack);
  }
  const OUT = hx("#162344"), WHITE = hx("#ffffff"), CYAN = hx("#86eaff"), SKY = hx("#2da8ff"), COBALT = hx("#1f64d6");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], motes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function octa(cx, cy, cz, rx, ry, rz, mat) {
    const pl = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const a = sx / rx, b = sy / ry, c = sz / rz;
      pl.push(a, b, c, a * cx + b * cy + c * cz + 1);
    }
    add(0, { pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz), mat });
  }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.34, LY = 0.54, LZ = 0.77, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.50 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const beamMat = ramp("#59c9ff", 0.34);
  const beamCore = [CYAN, CYAN, WHITE, WHITE, WHITE];
  const diamondMat = ramp("#6bd8ff", 0.44);
  const discMat = ramp("#33aaff", 0.38);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 2.4;

    // 1. Concentric glowing isometric ground ripple rings on z=0 plane
    strong = true;
    gid = 1;
    // Solid glowing center landing pedestal disc
    cyl(0, 0, -0.8, 0.8, 7.6, 7.6, discMat, (x, y) => {
      return Math.hypot(x, y) < 4.5 ? beamCore : discMat;
    });

    // 2. Vertical luminous light column shooting cleanly upward
    gid = 5;
    cyl(0, 0, 0.6, 31.5, 4.4, 3.6, beamMat, (x, y, z) => {
      const scan = ((z - (t * 0.9)) % 12 + 12) % 12;
      if (scan < 2.2) return beamCore;
      if (Math.abs(x - y) < 2.3) return beamCore;
      return beamMat;
    });

    // 3. Spinning true-3D faceted octahedron diamond floating above the column
    gid = 10;
    rot(Rz(ph), [0, 0, 41.0], [0, 0, bounce]);
    octa(0, 0, 41.0, 9.2, 9.2, 10.6, diamondMat);
    const tipTop = scr(0, 0, 51.8);
    end();
    gid = 0;

    // Rising glowing energy mote pixels flanking the column
    for (let k = 0; k < 5; k++) {
      const u = ((t / N) * 1.5 + k * 0.2) % 1;
      const a = k * 1.26 + ph;
      const s = scr(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 2.0 + u * 31.0);
      motes.push([s[0], s[1], u < 0.6 ? WHITE : CYAN]);
    }
    if (Math.sin(ph * 2) > 0.3) motes.push([tipTop[0], tipTop[1], WHITE, 1]);
  }

  function render(t) {
    prims = []; motes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }

    // Crisp concentric animated isometric floor ripple rings drawn directly into floor depth!
    const uBase = (t / N) * 2;
    for (let ring = 0; ring < 3; ring++) {
      const u = (uBase + ring / 3) % 1;
      const rad = 7.4 + u * 13.8;
      const ringCol = u < 0.35 ? WHITE : u < 0.7 ? CYAN : u < 0.88 ? SKY : COBALT;
      for (let a = 0; a < Math.PI * 2; a += 0.045) {
        const rx = Math.cos(a) * rad;
        const ry = Math.sin(a) * rad;
        const sx = Math.round(OX + K * (rx - ry));
        const sy = Math.round(OY + K * (rx + ry) * 0.5);
        if (sx < 2 || sy < 2 || sx >= size - 2 || sy >= size - 2) continue;
        const fd = rx + ry;
        const idx = sy * size + sx;
        if (col[idx] && dep[idx] > fd + 2) continue;
        col[idx] = ringCol;
        lin[idx] = OUT;
        oid[idx] = 20 + ring;
        dep[idx] = fd;
        // Subtle 1px thick crisp front arc
        if (Math.sin(a + Math.PI * 0.25) > 0 && u < 0.75) {
          const i2 = (sy + 1) * size + sx;
          if (!col[i2] || dep[i2] <= fd + 2) {
            col[i2] = SKY; lin[i2] = OUT; oid[i2] = 20 + ring; dep[i2] = fd;
          }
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
    for (const m of motes) {
      put(m[0], m[1], m[2]);
      if (m[3]) {
        put(m[0] - 1, m[1], CYAN); put(m[0] + 1, m[1], CYAN);
        put(m[0], m[1] - 1, CYAN); put(m[0], m[1] + 1, CYAN);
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
return co_op_ping_beacon_ui_iso;
},
function(){
const shell_cameo_oval_brooch_iso = (() => {
  // 横顔が浮かぶ桃色貝のカメオ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。金粒が巡る厚手の楕円金枠に珊瑚色の貝、象牙色の浮き彫り花横顔。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const bakedBuf = new Uint32Array(len);
  const OX = 40, OY = 41, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [62, 26, 44], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#2e1824"), WHITE = hx("#fffdf8"), GOLD_HI = hx("#fff0a6");

  // Exact viewer-facing orthonormal 3D basis tilted gently upward so cameo relief & bezel thickness both shine!
  const S2 = 1 / Math.SQRT2, TILT = 0.26, CT = Math.cos(TILT), ST = Math.sin(TILT);
  const pose = [
     S2, -ST * S2, CT * S2,
    -S2, -ST * S2, CT * S2,
      0,       CT,      ST
  ];

  const prims = [];
  let curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function rot(M) { curM = M; curT = [0, 0, 0]; }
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
  function oval(cx, cy, z0, z1, rx, ry, mat, pat) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }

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
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.34, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

  const gold = ramp("#d9a134", 0.52);
  const goldDark = ramp("#9a6020", 0.58);
  const shell = ramp("#d97e74", 0.42);
  const shellEdge = ramp("#b45b58", 0.46);
  const ivory = ramp("#fff3ea", 0.24);
  const flower = ramp("#ffd8e2", 0.24);
  const beadPts = [];
  const beadCount = 18;

  // Bake static thick 3D oval gold bezel, shell dome, ivory relief profile, and golden pearl beads once!
  function bakeStatic() {
    rot(pose);
    strong = true;

    // 1. Thick sculpted golden oval brooch backing bezel
    gid = 1;
    oval(0, 0, -5.2, 2.0, 17.5, 22.8, goldDark);
    oval(0, 0, 1.0, 3.0, 15.6, 20.8, gold);
    // Top decorative gold crown bail loop & bottom finial droplet
    ell(0, 24.4, -0.5, 3.2, 3.0, 2.8, gold);
    ell(0, -24.0, -0.5, 2.6, 2.8, 2.4, gold);

    // 2. Soft curved coral-peach shell oval bed inset inside the frame
    gid = 5;
    ell(0, 0, 2.2, 13.0, 18.0, 2.8, shell, (x, y) => {
      return (x * x) / 165 + (y * y) / 315 > 0.78 ? shellEdge : shell;
    });

    // 3. Sculpted raised 3D ivory carved side-profile cameo relief (facing left!)
    gid = 10;
    ell(1.4, -8.8, 4.8, 6.2, 4.6, 2.2, ivory);     // shoulders
    ell(0.8, -4.0, 5.0, 2.8, 4.4, 2.2, ivory);     // graceful neck
    ell(0.4, 3.6, 5.3, 4.9, 5.8, 2.6, ivory);      // head cranium
    ell(-5.0, 2.6, 5.3, 2.1, 1.1, 1.9, ivory);     // nose bridge pointing left
    ell(-3.5, -0.6, 5.1, 1.9, 1.6, 1.9, ivory);    // chin & jawline
    ell(5.2, 3.8, 5.1, 3.2, 3.8, 2.4, ivory);      // upswept chignon bun
    ell(2.6, 7.6, 5.8, 2.5, 2.2, 2.0, flower);     // pale-blush hair flower

    // 4. 18 gleaming spherical golden pearl beads encircling the oval bezel rim
    for (let i = 0; i < beadCount; i++) {
      const a = (i / beadCount) * Math.PI * 2;
      const bx = Math.cos(a) * 16.5;
      const by = Math.sin(a) * 21.8;
      gid = 20 + i;
      ell(bx, by, 2.4, 2.25, 2.25, 2.1, gold);
      beadPts.push(scr(bx, by, 4.8));
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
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
    bakedBuf.set(buf);
  }

  bakeStatic();

  function put(x, y, c) {
    if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c;
  }

  function render(t) {
    buf.set(bakedBuf);
    const chase = (t / N) * beadCount;
    for (let i = 0; i < beadCount; i++) {
      let dist = Math.abs(i - chase);
      if (dist > beadCount * 0.5) dist = beadCount - dist;
      const [sx, sy] = beadPts[i];
      if (dist < 0.75) {
        put(sx, sy, WHITE);
        put(sx - 1, sy, GOLD_HI); put(sx + 1, sy, GOLD_HI);
        put(sx, sy - 1, GOLD_HI); put(sx, sy + 1, GOLD_HI);
        if (t % 2 === 0) {
          put(sx - 2, sy, GOLD_HI); put(sx + 2, sy, GOLD_HI);
          put(sx, sy - 2, GOLD_HI); put(sx, sy + 2, GOLD_HI);
        }
      } else if (dist < 1.9) {
        put(sx, sy, GOLD_HI);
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
return shell_cameo_oval_brooch_iso;
},
function(){
const audio_noise_cancel_ui_iso = (() => {
  // 雑音を消す青いヘッドホン波UI　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。濃紺の立体ヘッドホン左右で赤い雑音ギザギザが消え、中央に青い静寂の輪が灯る。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [18, 18, 44], L = [208, 226, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#18152c"), WHITE = hx("#ffffff"), CYAN = hx("#9ef2ff"), BLUE = hx("#32a8ff"), RED = hx("#ff4057"), RED_HI = hx("#ff99a8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], waves = [], zaps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const LX = -0.32, LY = 0.50, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function drawSeg(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) {
      put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c);
    }
  }

  const navy = ramp("#2c467e", 0.52);
  const cobalt = ramp("#4a78c2", 0.42);
  const padDark = ramp("#212b48", 0.54);
  const silver = ramp("#b4c6dc", 0.44);

  const pose = mul(Rz(-Math.PI * 0.22), Rx(0.14));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const calmPulse = (t / N) * 2 % 1;
    const noiseAmp = 0.55 + 0.45 * Math.sin(ph * 3);

    rot(pose, [0, 0, 4], [0, 0, 0]);
    strong = true;

    // 1. Thick arched padded navy headband
    gid = 1;
    const segs = 16;
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI * (i / segs);
      const hxPos = Math.cos(a) * 16.5;
      const hzPos = 7.5 + Math.sin(a) * 16.5;
      ell(hxPos, 0, hzPos, 3.0, 3.8, 3.1, i >= 3 && i <= 13 ? navy : cobalt);
    }

    // 2. Metallic silver adjustment sliders connecting band to earcups
    gid = 5;
    for (const s of [-1, 1]) {
      box(s * 16.8, 0, 6.0, 1.5, 2.0, 3.8, silver);
    }

    // 3. Chunky angled 3D over-ear cups (cobalt outer dome + navy rim + dark cushion)
    for (const s of [-1, 1]) {
      gid = s < 0 ? 10 : 11;
      // Outer angled dome shell
      ell(s * 17.6, 0, -2.5, 4.0, 6.8, 8.6, cobalt);
      // Matte navy mid housing ring
      ell(s * 14.8, 0, -2.5, 3.2, 6.6, 8.4, navy);
      // Plush dark ear cushion facing inward toward the center silence zone
      ell(s * 12.2, 0, -2.5, 2.6, 5.8, 7.6, padDark);
      // Shiny small metallic accent badge dot on outside of cup
      ell(s * 20.8, 0, -2.5, 1.0, 2.4, 2.8, silver);
    }

    // 4. Center calm blue silence ripple ring suspended between the earcups
    const centerPt = scr(0, 0, -1.5);
    waves.push([centerPt[0], centerPt[1], 3.8 + calmPulse * 7.2, calmPulse < 0.45 ? WHITE : CYAN]);
    waves.push([centerPt[0], centerPt[1], 3.8 + ((calmPulse + 0.5) % 1) * 7.2, ((calmPulse + 0.5) % 1) < 0.5 ? CYAN : BLUE]);
    waves.push([centerPt[0], centerPt[1], 2.2, WHITE]);

    // 5. Jagged bright coral-red noise spikes vanishing on outside left & right!
    for (const s of [-1, 1]) {
      const basePts = [];
      for (let j = 0; j < 7; j++) {
        const yOff = -9.5 + j * 3.1;
        const reach = s * (22.0 + (j % 2 === 0 ? 4.4 * noiseAmp : 0.8));
        basePts.push(scr(reach, yOff * 0.22, -2.0 + yOff));
      }
      zaps.push([basePts, noiseAmp > 0.65 ? RED : RED_HI]);
    }
    end();
    gid = 0;
  }

  function render(t) {
    prims = []; waves = []; zaps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]);
      const by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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

    // Crisp glowing blue concentric silence ripple rings dead-center between earcups
    for (const w of waves) {
      const [cx, cy, r, c] = w;
      if (r < 2.5) {
        put(cx, cy, WHITE);
        put(cx - 1, cy, BLUE); put(cx + 1, cy, BLUE);
        put(cx, cy - 1, BLUE); put(cx, cy + 1, BLUE);
        continue;
      }
      for (let a = 0; a < Math.PI * 2; a += 0.12) {
        const rx = Math.round(cx + Math.cos(a) * r);
        const ry = Math.round(cy + Math.sin(a) * r);
        put(rx, ry, c);
        if (Math.sin(a) >= 0) put(rx, ry + 1, c);
      }
    }

    // Jagged coral-red noise spikes outside left & right earcups with crisp dark outline
    for (const [pts, c] of zaps) {
      for (let i = 1; i < pts.length; i++) {
        drawSeg([pts[i - 1][0], pts[i - 1][1] - 1], [pts[i][0], pts[i][1] - 1], OUT);
        drawSeg([pts[i - 1][0], pts[i - 1][1] + 1], [pts[i][0], pts[i][1] + 1], OUT);
        drawSeg([pts[i - 1][0] - 1, pts[i - 1][1]], [pts[i][0] - 1, pts[i][1]], OUT);
        drawSeg([pts[i - 1][0] + 1, pts[i - 1][1]], [pts[i][0] + 1, pts[i][1]], OUT);
      }
      for (let i = 1; i < pts.length; i++) {
        drawSeg(pts[i - 1], pts[i], c);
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
return audio_noise_cancel_ui_iso;
}
]);
