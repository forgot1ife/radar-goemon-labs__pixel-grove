window.pixelBatch("9411-iso",[
function(){
const food_katsu_curry_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [52, 22, 54], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const plate = ramp("#f4f7fc", 0.34, [76, 86, 130], [255, 255, 255]);
  const plateBlue = ramp("#3b6ab6", 0.44, [24, 30, 62], [148, 184, 240]);
  const rice = ramp("#fffefd", 0.26, [120, 126, 158], [255, 255, 255]);
  const riceGrain = ramp("#dfe5f2", 0.3, [106, 114, 146], [244, 248, 255]);
  const curry = ramp("#6d3418", 0.52, [34, 14, 22], [174, 102, 56]);
  const curryHi = flat("#c87c42");
  const katsu = ramp("#d2862a", 0.48, [68, 24, 28], [250, 210, 122]);
  const katsuDark = ramp("#9a521a", 0.52, [46, 16, 22], [202, 134, 68]);
  const pork = ramp("#f0d8c8", 0.3, [120, 82, 82], [255, 248, 240]);
  const pickle = ramp("#dc283c", 0.44, [82, 12, 32], [255, 138, 148]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const ovalCyl = (cx, cy, z0, z1, rx, ry, mat, pat) => {
    const pts = [];
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    const pl = [];
    for (let i = 0; i < 20; i++) {
      const p = pts[i], q = pts[(i + 1) % 20];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [cx, cy, (z0 + z1) * 0.5], r: Math.hypot(Math.max(rx, ry), (z1 - z0) * 0.5), mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const gl = (t % 24) / 24;

    // 広いカレー皿（白い磁器＋青い縁ライン）
    ovalCyl(0, 0, -2.4, 1.2, 24.5, 20.0, plate, (x, y, z) => {
      const d = Math.hypot(x / 24.5, y / 20.0);
      if (z > 0.8 && d > 0.83 && d < 0.94) return plateBlue;
      if (z < -0.6 && d > 0.86) return plateBlue;
      return plate;
    });

    // 右手前に広がる艶やかな濃い茶色カレールー
    const curryPat = (x, y, z) => {
      const sh = (x * 0.6 - y * 0.7) - (gl * 26 - 10);
      if (z > 1.8 && Math.abs(sh) < 1.1) return curryHi;
      return curry;
    };
    ovalCyl(4.4, 3.0, 0.8, 2.5, 16.0, 12.8, curry, curryPat);

    // 左奥のふっくら白ご飯
    ell(-6.6, -4.4, 3.8, 12.2, 10.6, 5.2, rice, (x, y, z) => {
      const h = (Math.floor(x * 3.1) * 29 ^ Math.floor(y * 3.3) * 61 ^ Math.floor(z * 2.7) * 97) & 7;
      return h === 0 ? riceGrain : rice;
    });

    // 5切れのロースとんかつ（上面サクサク衣、断面に白いお肉）
    strong = true;
    for (let i = 0; i < 5; i++) {
      const cx = -6.8 + i * 3.8;
      const cy = 0.2 + i * 0.4;
      const pat = (x, y, z, nz, nx) => {
        if (nz < 0.3 && nx > 0.5 && Math.abs(y - cy) < 4.5 && z > 3.6 && z < 8.4) return pork;
        const h = (Math.floor(x * 3) * 41 ^ Math.floor(y * 3) * 79 ^ Math.floor(z * 3) * 113) & 7;
        return h < 2 ? katsuDark : katsu;
      };
      box(cx, cy, 6.2, 1.55, 5.6, 3.3, katsu, pat);
    }
    strong = false;

    // 手前左の真っ赤な福神漬け
    const pk = [[-11.8, 4.6], [-9.2, 6.4], [-13.2, 2.2], [-7.2, 8.2], [-10.8, 7.6]];
    for (let i = 0; i < pk.length; i++) ell(pk[i][0], pk[i][1], 2.5 + (i % 2) * 0.4, 2.2, 1.6, 1.2, pickle);

    steam([-6, -4, 14], 16, t, 0);
    steam([2, 1, 13], 20, t, 2);
    steam([9, 3, 12], 15, t, 5);

    const tw = t % 48;
    if (tw >= 8 && tw < 16) sparks.push([...scr(10, 6, 3.6), [0, 1, 2, 2, 1, 0, 0, 0][tw - 8]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hnx) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_katsu_curry_iso;
},
function(){
const food_doria_shrimp_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [52, 22, 54], tl = [255, 248, 224]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const dishRed = ramp("#d8523a", 0.48, [64, 16, 30], [255, 174, 146]);
  const dishCream = ramp("#f4ece0", 0.34, [96, 80, 96], [255, 255, 255]);
  const cheese = ramp("#fff4d6", 0.26, [128, 98, 94], [255, 255, 255]);
  const toast = ramp("#d87c24", 0.46, [74, 26, 22], [252, 198, 108]);
  const toastDk = ramp("#a44a1c", 0.5, [54, 18, 22], [218, 128, 72]);
  const saffron = ramp("#ffca34", 0.36, [124, 66, 18], [255, 248, 172]);
  const shrimp = ramp("#f2624a", 0.46, [98, 22, 34], [255, 196, 172]);
  const shrimpBand = ramp("#ffe8dc", 0.28, [142, 74, 68], [255, 255, 255]);
  const scallop = ramp("#f4e2c2", 0.32, [120, 88, 74], [255, 252, 240]);
  const herb = ramp("#46a844", 0.44, [20, 48, 34], [148, 232, 122]);
  const bub = flat("#fffef6");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const ovalTube = (cx, cy, z0, z1, rx, ry, mat, pat) => {
    const pts = [];
    for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    const pl = [];
    for (let i = 0; i < 20; i++) {
      const p = pts[i], q = pts[(i + 1) % 20];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [cx, cy, (z0 + z1) * 0.5], r: Math.hypot(Math.max(rx, ry), (z1 - z0) * 0.5), mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const ph = t / LOOP * Math.PI * 2;

    // グラタン皿の両耳ハンドル
    box(-23.2, 0, 6.4, 3.4, 4.8, 1.8, dishRed);
    box(23.2, 0, 6.4, 3.4, 4.8, 1.8, dishRed);

    // オーブン耐熱皿（クリーム地＋赤い縁と帯）
    ovalTube(0, 0, -2.2, 9.0, 22.0, 17.0, dishCream, (x, y, z) => {
      if (z > 6.8 || z < 1.2) return dishRed;
      return dishCream;
    });

    // こんがり焼き目のついたホワイトソース＆チーズ＋サフランライス
    ovalTube(0, 0, 8.4, 10.6, 19.4, 14.4, cheese, (x, y, z, nz) => {
      if (nz < 0.5) return dishRed;
      const d = Math.hypot(x / 19.4, y / 14.4);
      if (d > 0.84 && (Math.floor(x + y + 30) & 1) === 0) return saffron;
      const patch = Math.sin(x * 0.28 + 0.4) * Math.cos(y * 0.34 - 0.3);
      if (patch > 0.44) return toastDk;
      if (patch > 0.12) return toast;
      const bubVal = Math.sin(x * 0.9 + y * 0.7 - ph * 2);
      if (bubVal > 0.9) return bub;
      return cheese;
    });

    // 中央のサフランライス盛り
    ell(0, 3.2, 10.8, 5.8, 4.0, 1.6, saffron);

    // プリプリ海老2尾
    const drawShrimp = (cx, cy, sgn) => {
      const segs = [[cx - 3.0 * sgn, cy - 1.6, 2.5], [cx, cy - 2.6, 2.8], [cx + 2.8 * sgn, cy - 0.8, 2.6], [cx + 2.4 * sgn, cy + 2.0, 2.2]];
      for (let i = 0; i < segs.length; i++) ell(segs[i][0], segs[i][1], 11.8 + (i === 1 ? 0.3 : 0), segs[i][2], segs[i][2], segs[i][2] * 0.7, i % 2 === 0 ? shrimp : shrimpBand);
    };
    drawShrimp(-6.8, -1.8, 1);
    drawShrimp(6.8, -1.2, -1);

    // 焼きホタテ2個
    ell(-1.6, -6.2, 11.4, 3.4, 3.0, 1.6, scallop, (x, y, z) => z > 12.4 ? toast : scallop);
    ell(3.4, 6.8, 11.2, 3.2, 2.8, 1.6, scallop, (x, y, z) => z > 12.2 ? toast : scallop);

    // パセリ散らし
    ell(-2.4, 1.2, 11.5, 1.6, 1.4, 0.9, herb);
    ell(1.4, 2.8, 11.7, 1.5, 1.3, 0.9, herb);
    ell(9.2, 4.4, 11.1, 1.4, 1.2, 0.8, herb);

    steam([-8, -4, 15], 19, t, 0);
    steam([0, 0, 15], 23, t, 2);
    steam([9, -2, 15], 18, t, 4);

    const tw = t % 48;
    if (tw >= 6 && tw < 14) sparks.push([...scr(-6, -2, 13), [0, 1, 2, 2, 1, 0, 0, 0][tw - 6]]);
    if (tw >= 28 && tw < 36) sparks.push([...scr(5, 3, 12), [0, 1, 2, 2, 1, 0, 0, 0][tw - 28]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_doria_shrimp_iso;
},
function(){
const food_strawberry_waffle_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.46, td = [54, 24, 56], tl = [255, 250, 232]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const plate = ramp("#f4f6fc", 0.34, [82, 86, 130], [255, 255, 255]);
  const plateRim = ramp("#cbd4e8", 0.38, [70, 76, 120], [244, 248, 255]);
  const waffle = ramp("#e89f38", 0.44, [84, 34, 28], [255, 224, 136]);
  const pocket = ramp("#a45a1e", 0.52, [48, 18, 24], [190, 118, 56]);
  const cream = ramp("#fffefd", 0.26, [120, 124, 158], [255, 255, 255]);
  const berry = ramp("#e6283e", 0.44, [82, 14, 34], [255, 138, 148]);
  const seed = ramp("#ffe066", 0.24, [150, 96, 28], [255, 252, 200]);
  const leaf = ramp("#3ea846", 0.46, [18, 46, 32], [148, 234, 124]);

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function drawBerry(cx, cy, cz, r, bob) {
    const z = cz + bob;
    const g = ++nid; gid = g; strong = true;
    ell(cx, cy, z, r, r, r * 1.15, berry, (x, y, zz) => {
      if (zz > z + r * 0.72) return berry;
      const h = (Math.floor((x - cx) * 2.5 + 10) * 37 ^ Math.floor((zz - z) * 2.5 + 10) * 73) & 7;
      return h === 0 && zz < z + r * 0.4 ? seed : berry;
    });
    // 尖った先端
    ell(cx, cy, z - r * 0.55, r * 0.72, r * 0.72, r * 0.7, berry);
    // 緑のヘタ
    ell(cx + 1.4, cy - 1.2, z + r * 1.0, 2.2, 1.4, 0.8, leaf);
    ell(cx - 1.4, cy + 1.2, z + r * 1.0, 2.2, 1.4, 0.8, leaf);
    ell(cx + 1.2, cy + 1.4, z + r * 1.0, 1.4, 2.2, 0.8, leaf);
    ell(cx - 1.2, cy - 1.4, z + r * 1.0, 1.4, 2.2, 0.8, leaf);
    gid = 0; strong = false;
  }

  function build(t) {
    const bob = Math.sin(t / LOOP * Math.PI * 2) * 0.35;

    // 白い丸いデザート皿
    cyl(0, 0, -2.5, 0.6, 20.5, 22.8, plateRim);
    cyl(0, 0, 0.4, 1.5, 22.5, 22.8, plate, (x, y) => Math.hypot(x, y) > 19.2 ? plateRim : plate);

    // 格子模様くっきりの厚焼きベルギーワッフル
    strong = true;
    box(0, 0, 5.4, 13.8, 13.8, 3.8, waffle, (x, y, z, nz) => {
      if (nz > 0.5) {
        const u = ((x + 13.8) % 6.9);
        const v = ((y + 13.8) % 6.9);
        if (u > 1.7 && u < 5.2 && v > 1.7 && v < 5.2) return pocket;
        return waffle;
      }
      const r = Math.abs(((x + y + 40) % 6.9) - 3.45);
      return (z > 4.0 && z < 7.2 && r < 1.1) ? pocket : waffle;
    });
    strong = false;

    // ふんわり生クリーム山
    ell(0, 0, 11.4 + bob * 0.5, 9.4, 9.4, 4.4, cream);
    ell(0, 0, 15.2 + bob * 0.7, 6.4, 6.4, 3.8, cream);
    ell(0, 0, 18.2 + bob, 3.2, 3.2, 2.8, cream);

    // 緑のミント葉
    ell(-9.6, -5.2, 11.0, 3.8, 2.0, 1.0, leaf);
    ell(9.2, 4.2, 10.8, 3.8, 2.0, 1.0, leaf);

    // 3粒の真っ赤ないちご
    drawBerry(-7.2, 4.8, 12.6, 4.4, bob * 0.6);
    drawBerry(5.2, -6.2, 12.6, 4.4, bob * 0.6);
    drawBerry(0.2, 0.2, 21.8, 5.2, bob);

    const tw = t % 48;
    if (tw >= 4 && tw < 12) sparks.push([...scr(-1, -1, 28), [0, 1, 2, 2, 1, 0, 0, 0][tw - 4]]);
    if (tw >= 24 && tw < 32) sparks.push([...scr(-8, 6, 17), [0, 1, 2, 2, 1, 0, 0, 0][tw - 24]]);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_strawberry_waffle_iso;
},
function(){
const food_choco_muffin_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.48, td = [46, 20, 50], tl = [255, 248, 228]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const cup = ramp("#c69870", 0.44, [62, 32, 36], [244, 214, 178]);
  const cupFold = ramp("#8f6240", 0.48, [44, 22, 28], [190, 148, 114]);
  const cake = ramp("#764632", 0.48, [34, 16, 26], [178, 126, 98]);
  const cakeDark = ramp("#522e20", 0.5, [24, 12, 22], [136, 88, 68]);
  const choco = ramp("#2c1414", 0.42, [14, 6, 16], [178, 134, 118]);
  const sugar = flat("#fff8fc");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.8);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const bounce = Math.sin(t / LOOP * Math.PI * 2) * 0.45;

    // ギザギザのペーパーカップ（縦のプリーツ折り目）
    cyl(0, 0, -2.2, 16.4, 12.6, 17.6, cup, (x, y, z) => {
      const ang = Math.atan2(y, x);
      const rib = Math.sin(ang * 14);
      return rib > 0.25 ? cupFold : cup;
    });

    // こんもり膨らんだ焼き立てココアマフィンドーム
    strong = true;
    ell(0, 0, 20.6 + bounce * 0.5, 19.6, 19.6, 11.4, cake, (x, y, z) => {
      const h = (Math.floor(x * 2.5) * 41 ^ Math.floor(y * 2.5) * 73 ^ Math.floor(z * 2.5) * 107) & 31;
      if (z > 27.2 && (h === 1 || h === 11)) return sugar;
      if (z > 24.5 && h === 19) return sugar;
      if (h < 5) return cakeDark;
      return cake;
    });
    // てっぺんの割れ目と山
    ell(0, 0, 25.0 + bounce * 0.7, 13.8, 13.8, 8.2, cake, (x, y, z) => {
      const h = (Math.floor(x * 2.6) * 53 ^ Math.floor(y * 2.6) * 89 ^ Math.floor(z * 2.6) * 127) & 31;
      if (z > 29.0 && (h === 2 || h === 14 || h === 22)) return sugar;
      return h < 6 ? cakeDark : cake;
    });
    strong = false;

    // ゴロゴロの角切りチョコチップ（ドーム表面からくっきり飛び出す）
    const chips = [
      [-8.5, 5.2, 29.8], [6.2, -6.4, 30.6], [0.8, 1.4, 33.4],
      [9.4, 6.2, 27.6], [-6.2, -8.2, 29.4], [3.2, 10.2, 26.8], [-11.2, 0.2, 27.2]
    ];
    strong = true;
    for (let i = 0; i < chips.length; i++) {
      const [cx, cy, cz] = chips[i];
      box(cx, cy, cz + bounce * 0.7, 2.7, 2.5, 2.3, choco);
    }
    strong = false;

    steam([-6, -2, 35], 14, t, 0);
    steam([0, 2, 36], 16, t, 2);
    steam([6, -1, 35], 14, t, 4);

    const tw = t % 48;
    if (tw >= 6 && tw < 14) sparks.push([...scr(1, 1, 35), [0, 1, 2, 2, 1, 0, 0, 0][tw - 6]]);
    if (tw >= 26 && tw < 34) sparks.push([...scr(-6, 4, 30), [0, 1, 2, 2, 1, 0, 0, 0][tw - 26]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_choco_muffin_iso;
},
function(){
const food_pudding_a_la_mode_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 1.28;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.44, td = [52, 24, 62], tl = [255, 250, 232]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const silver = ramp("#c8d2e6", 0.42, [58, 66, 98], [255, 255, 255]);
  const silverDark = ramp("#8d9ab4", 0.46, [44, 48, 76], [218, 228, 246]);
  const pudding = ramp("#ffd24c", 0.34, [130, 66, 24], [255, 250, 186]);
  const caramel = ramp("#642814", 0.52, [34, 12, 20], [164, 92, 48]);
  const caramelHi = flat("#ffd898");
  const cream = ramp("#fffefd", 0.24, [122, 126, 158], [255, 255, 255]);
  const cherry = ramp("#e8223e", 0.44, [82, 12, 34], [255, 148, 162]);
  const stemC = hx("#582834");
  const melon = ramp("#72d660", 0.38, [30, 74, 34], [190, 252, 164]);
  const rind = ramp("#36903a", 0.44, [18, 46, 28], [116, 198, 98]);
  const orange = ramp("#ff9624", 0.38, [122, 42, 18], [255, 222, 128]);

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  let prims = [], sparks = [], lines = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => { const w = world(x, y, z); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const rot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  };
  const end = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function build(t) {
    const jig = Math.sin(t / LOOP * Math.PI * 6) * 0.08 * (0.5 + 0.5 * Math.cos(t / LOOP * Math.PI * 2));

    // 銀色の足付き喫茶店デザート皿
    cyl(0, 0, -4.0, -2.0, 12.2, 10.6, silverDark);
    cyl(0, 0, -2.2, 3.0, 4.6, 5.2, silverDark);
    cyl(0, 0, 2.8, 4.8, 19.6, 22.8, silver, (x, y, z) => {
      if (z > 4.2 && Math.hypot(x, y) > 20.0) return silverDark;
      return silver;
    });

    // カラメルソースの池
    cyl(-1.0, -1.0, 4.7, 5.6, 12.4, 12.4, caramel);

    // メロン（奥右）
    strong = true;
    ell(9.8, -5.2, 8.6, 5.2, 2.6, 3.8, melon, (x, y, z) => z < 7.0 ? rind : melon);
    // みかん房（手前右）
    ell(9.8, 4.4, 7.0, 3.8, 2.4, 2.4, orange);
    ell(7.0, 8.2, 6.8, 3.6, 2.2, 2.2, orange);
    // 添えたホイップクリーム（手前左）
    ell(-9.6, 5.2, 7.4, 3.8, 3.8, 2.8, cream);
    ell(-9.6, 5.2, 9.6, 2.2, 2.2, 2.0, cream);
    strong = false;

    // ぷるんと揺れるプリン本体＋カラメル＋クリーム＋さくらんぼ
    rot(Ry(jig), [-1, -1, 5.4], [0, 0, 0]);
    strong = true;
    cyl(-1.0, -1.0, 5.2, 20.2, 10.8, 7.8, pudding, (x, y, z) => {
      if (z > 16.4) {
        const ang = Math.atan2(y + 1, x + 1);
        const drip = Math.sin(ang * 5) * 1.4;
        return z > 16.8 + drip ? caramel : pudding;
      }
      const ang = Math.atan2(y + 1, x + 1);
      if (z > 14.0 && Math.sin(ang * 5) > 0.65) return caramel;
      if (z > 18.8 && x < -4) return caramelHi;
      return pudding;
    });
    // 上のホイップロゼット
    ell(-1.0, -1.0, 21.8, 4.6, 4.6, 2.6, cream);
    ell(-1.0, -1.0, 23.6, 2.6, 2.6, 2.0, cream);
    // 真っ赤なさくらんぼ＋柄
    ell(-1.0, -1.0, 26.8, 3.6, 3.6, 3.4, cherry);
    const p0 = scr(-0.2, -0.4, 29.5), p1 = scr(2.4, -2.6, 34.5), p2 = scr(5.6, -4.4, 35.8);
    lines.push([p0, p1], [p1, p2]);
    strong = false;
    end();

    const tw = t % 48;
    if (tw >= 4 && tw < 12) sparks.push([...scr(-3, -2, 29), [0, 1, 2, 2, 1, 0, 0, 0][tw - 4]]);
    if (tw >= 24 && tw < 32) sparks.push([...scr(8, -4, 13), [0, 1, 2, 2, 1, 0, 0, 0][tw - 24]]);
  }

  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const [a, b] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), stemC);
    }
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return food_pudding_a_la_mode_iso;
},
function(){
const drink_oolong_tea_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const pal = {
    K: "#251728", G0: "#586888", G1: "#8ca4c4", G2: "#bed4ec", G3: "#e4f2ff", W: "#fffefd",
    T0: "#6a3014", T1: "#964c1a", T2: "#c87824", T3: "#ea9c3a", T4: "#f8c86a",
    I0: "#9c7048", I1: "#c89e74", I2: "#f0d4b0", I3: "#fff6e6",
    C0: "#9ab4d2", C1: "#d6ecff", C2: "#ffffff"
  };
  const pal32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(N * N);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < N - 2 && yi >= 2 && yi < N - 2) ink[yi * N + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) dot(c, x, y);
    }
  }
  function iceCube(cx, cy, r, sub) {
    // アイソメの氷キューブ（上面・左面・右面）
    const p = [sub ? "I3" : "C2", sub ? "I2" : "C1", sub ? "I1" : "C0", sub ? "I0" : "G1"];
    const h = Math.round(r * 0.95);
    const w = Math.round(r * 1.1);
    const d = Math.round(r * 0.55);
    for (let dy = -d; dy <= d; dy++) {
      const span = Math.round(w * (1 - Math.abs(dy) / (d + 0.4)));
      for (let dx = -span; dx <= span; dx++) dot(dy < 0 ? p[0] : p[1], cx + dx, cy + dy - Math.round(h * 0.45));
    }
    for (let dx = -w; dx <= 0; dx++) {
      const yTop = cy + Math.round((w + dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === -w || y === yTop ? p[0] : p[1], cx + dx, y);
    }
    for (let dx = 1; dx <= w; dx++) {
      const yTop = cy + Math.round((w - dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === w || y === yTop + h ? p[3] : p[2], cx + dx, y);
    }
    dot("W", cx - Math.round(w * 0.45), cy - Math.round(h * 0.45));
    dot("W", cx - Math.round(w * 0.35), cy - Math.round(h * 0.35));
  }

  const cx = 40, topY = 17, botY = 66, topRx = 18.5, botRx = 13.5, aspect = 0.38;
  const rxAt = y => topRx + (botRx - topRx) * Math.max(0, Math.min(1, (y - topY) / (botY - topY)));

  function render(t) {
    ink.fill("");
    const ph = t / LOOP * Math.PI * 2;
    const tilt = 1.3 * Math.sin(ph * 2);
    const surfY0 = 26;

    // 厚みのある透明ガラスの底
    for (let y = botY + 3; y >= botY - 3; y--) {
      const r = botRx + (y > botY ? 0.2 : 0);
      oval(y >= botY + 2 ? "G0" : y >= botY ? "G1" : "G2", cx, y, r, r * aspect);
    }

    // 奥側のガラス壁
    for (let y = topY; y <= surfY0 + 3; y++) {
      const r = rxAt(y);
      oval(y < topY + 2 ? "G3" : "G2", cx, y, r, r * aspect);
    }
    for (let y = topY; y <= surfY0 + 2; y++) {
      const r = rxAt(y) - 1.6;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        dot(Math.abs(u) > 0.72 ? "G1" : u < -0.15 ? "G3" : "G2", x, y);
      }
    }

    // 琥珀色の冷たいウーロン茶
    for (let y = surfY0 - 2; y <= botY + 2; y++) {
      const r = rxAt(y), rIn = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const sy = surfY0 + u * tilt;
        const bc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y < sy - 0.5 || y > bc + 1.4) continue;
        if (Math.abs(u) > rIn / r) dot(u < -0.82 ? "G3" : u > 0.82 ? "G0" : "G2", x, y);
        else if (y > bc - 1.2) dot(y > bc ? "G0" : "G1", x, y);
        else {
          const d = (y - sy) / Math.max(1, bc - sy);
          if (d > 0.84) dot("T0", x, y);
          else if (u < -0.35) dot(d < 0.45 ? "T4" : "T3", x, y);
          else if (u < 0.25) dot(d < 0.5 ? "T3" : "T2", x, y);
          else if (u < 0.68) dot(d < 0.45 ? "T2" : "T1", x, y);
          else dot("T0", x, y);
        }
      }
    }

    // 中に沈む氷キューブ
    iceCube(34, 52 + Math.sin(ph) * 0.9, 6.2, true);
    iceCube(45, 55 - Math.sin(ph) * 0.9, 6.0, true);
    iceCube(40, 42 + Math.sin(ph + 1.2) * 1.1, 6.5, true);

    // 揺れる茶面
    const sr = rxAt(surfY0) - 1.8, sry = sr * aspect;
    for (let y = Math.floor(surfY0 - sry - 2); y <= Math.ceil(surfY0 + sry + 2); y++) {
      for (let x = Math.ceil(cx - sr); x <= Math.floor(cx + sr); x++) {
        const u = (x - cx) / sr, ly = surfY0 + u * tilt, v = (y - ly) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.82) dot(v < 0 ? "T2" : "T4", x, y);
        else dot(u < -0.15 ? "T4" : u < 0.35 ? "T3" : "T2", x, y);
      }
    }

    // 上部の浮く氷キューブ
    iceCube(33, 27 + Math.sin(ph + 0.5) * 1.1, 6.4, false);
    iceCube(45, 29 - Math.sin(ph + 0.8) * 1.0, 6.2, false);

    // ガラス底の輝く厚み
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const ay = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.6;
      dot(u < 0.1 ? "G3" : "G2", x, ay);
      dot(u < -0.1 ? "W" : "G1", x, ay + 1);
    }

    // ガラスの口縁（アイソメ楕円リム）
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx, y = topY + Math.sin(a) * rimRy;
      const f = Math.sin(a) >= 0;
      dot(f ? "G3" : "G2", x, y - 1);
      dot(f ? (Math.cos(a) < 0.1 ? "W" : "G2") : "G3", x, y);
      dot(f ? "G1" : "G1", x, y + 1);
    }

    // ガラスの反射ハイライト線＋冷たい水滴
    for (let y = 24; y <= 60; y++) {
      const r = rxAt(y);
      const lx = Math.round(cx - r * 0.68), rx = Math.round(cx + r * 0.72);
      if (y < 52) { dot("W", lx, y); dot("G3", lx + 1, y); }
      else if (y < 57) dot("G3", lx, y);
      if (y > 29 && y < 49) dot("G3", rx, y);
    }
    const drops = [[29, 38], [32, 49], [49, 43], [46, 56], [36, 44]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      const shine = (t + i * 10) % 48 < 10;
      dot(shine ? "W" : "G3", dx, dy);
      dot("G1", dx, dy + 1);
    }

    // きらめき
    const tw = t % 48;
    if (tw >= 4 && tw < 12) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 4];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "C1", 26 + k, 28); dot(k === 0 ? "W" : "C1", 26, 28 + k); }
    }
    if (tw >= 26 && tw < 34) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 26];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "C1", 54 + k, 41); dot(k === 0 ? "W" : "C1", 54, 41 + k); }
    }

    const buf = new Uint32Array(img.data.buffer);
    buf.fill(0);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < N - 1 && ink[i + 1]) || (y > 0 && ink[i - N]) || (y < N - 1 && ink[i + N]) ? "K" : "");
      if (c) buf[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return drink_oolong_tea_iso;
},
function(){
const drink_green_tea_iced_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const pal = {
    K: "#251728", G0: "#4c6878", G1: "#84a8ba", G2: "#c0e2e8", G3: "#e8fbf8", W: "#fffefd",
    M0: "#1a5634", M1: "#24864a", M2: "#3eb862", M3: "#72de84", M4: "#b6f6be",
    I0: "#449a68", I1: "#7ec896", I2: "#c4f2cf", I3: "#f2fff4",
    C0: "#8ec6b4", C1: "#d4f8ea", C2: "#ffffff",
    D0: "#54321c", D1: "#84542e", D2: "#b67e4a", D3: "#d8a86e"
  };
  const pal32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(N * N);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < N - 2 && yi >= 2 && yi < N - 2) ink[yi * N + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) dot(c, x, y);
    }
  }
  function iceCube(cx, cy, r, sub) {
    const p = [sub ? "I3" : "C2", sub ? "I2" : "C1", sub ? "I1" : "C0", sub ? "I0" : "G1"];
    const h = Math.round(r * 0.92), w = Math.round(r * 1.12), d = Math.round(r * 0.56);
    for (let dy = -d; dy <= d; dy++) {
      const span = Math.round(w * (1 - Math.abs(dy) / (d + 0.4)));
      for (let dx = -span; dx <= span; dx++) dot(dy < 0 ? p[0] : p[1], cx + dx, cy + dy - Math.round(h * 0.45));
    }
    for (let dx = -w; dx <= 0; dx++) {
      const yTop = cy + Math.round((w + dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === -w || y === yTop ? p[0] : p[1], cx + dx, y);
    }
    for (let dx = 1; dx <= w; dx++) {
      const yTop = cy + Math.round((w - dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === w || y === yTop + h ? p[3] : p[2], cx + dx, y);
    }
    dot("W", cx - Math.round(w * 0.45), cy - Math.round(h * 0.45));
  }

  const cx = 40, topY = 21, botY = 59, topRx = 21.0, botRx = 18.2, aspect = 0.40;
  const rxAt = y => topRx + (botRx - topRx) * Math.max(0, Math.min(1, (y - topY) / (botY - topY)));

  function render(t) {
    ink.fill("");
    const ph = t / LOOP * Math.PI * 2;
    const tilt = 1.4 * Math.sin(ph * 2);
    const surfY0 = 29;

    // 丸い木製コースター
    for (let y = 65; y >= 59; y--) oval(y >= 64 ? "D0" : y >= 62 ? "D1" : "D2", cx, y, 25.0, 10.6);
    for (let a = 0; a <= Math.PI * 2; a += 0.03) {
      const x = cx + Math.cos(a) * 24.4, y = 60 + Math.sin(a) * 10.0;
      dot(Math.sin(a) > 0 ? "D3" : "D1", x, y);
    }

    // ガラス底
    for (let y = botY + 2; y >= botY - 2; y--) oval(y >= botY + 1 ? "G1" : "G2", cx, y, botRx, botRx * aspect);

    // 奥ガラス壁
    for (let y = topY; y <= surfY0 + 3; y++) {
      const r = rxAt(y);
      oval(y < topY + 2 ? "G3" : "G2", cx, y, r, r * aspect);
    }
    for (let y = topY; y <= surfY0 + 2; y++) {
      const r = rxAt(y) - 1.6;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        dot(Math.abs(u) > 0.72 ? "G1" : u < -0.15 ? "G3" : "G2", x, y);
      }
    }

    // 鮮やかなエメラルドグリーンの冷茶
    for (let y = surfY0 - 2; y <= botY + 1; y++) {
      const r = rxAt(y), rIn = r - 1.9;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const sy = surfY0 + u * tilt;
        const bc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y < sy - 0.5 || y > bc + 1.2) continue;
        if (Math.abs(u) > rIn / r) dot(u < -0.82 ? "G3" : u > 0.82 ? "G0" : "G2", x, y);
        else if (y > bc - 1.1) dot(y > bc ? "G0" : "G1", x, y);
        else {
          const d = (y - sy) / Math.max(1, bc - sy);
          if (d > 0.82) dot("M0", x, y);
          else if (u < -0.35) dot(d < 0.48 ? "M4" : "M3", x, y);
          else if (u < 0.25) dot(d < 0.5 ? "M3" : "M2", x, y);
          else if (u < 0.68) dot(d < 0.48 ? "M2" : "M1", x, y);
          else dot("M0", x, y);
        }
      }
    }

    // 浮かび・沈む氷
    iceCube(32, 48 + Math.sin(ph) * 0.8, 6.8, true);
    iceCube(48, 49 - Math.sin(ph) * 0.8, 6.4, true);

    // 澄んだ緑の茶面
    const sr = rxAt(surfY0) - 1.8, sry = sr * aspect;
    for (let y = Math.floor(surfY0 - sry - 2); y <= Math.ceil(surfY0 + sry + 2); y++) {
      for (let x = Math.ceil(cx - sr); x <= Math.floor(cx + sr); x++) {
        const u = (x - cx) / sr, ly = surfY0 + u * tilt, v = (y - ly) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.82) dot(v < 0 ? "M2" : "M4", x, y);
        else dot(u < -0.15 ? "M4" : u < 0.35 ? "M3" : "M2", x, y);
      }
    }

    iceCube(34, 30 + Math.sin(ph + 0.6) * 1.1, 7.0, false);
    iceCube(47, 32 - Math.sin(ph + 0.9) * 1.0, 6.6, false);

    // ガラス底と口縁
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const ay = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.6;
      dot(u < 0.1 ? "G3" : "G2", x, ay);
      dot(u < -0.1 ? "W" : "G1", x, ay + 1);
    }
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx, y = topY + Math.sin(a) * rimRy;
      const f = Math.sin(a) >= 0;
      dot(f ? "G3" : "G2", x, y - 1);
      dot(f ? (Math.cos(a) < 0.1 ? "W" : "G2") : "G3", x, y);
      dot("G1", x, y + 1);
    }

    // 反射線＋水滴
    for (let y = 27; y <= 55; y++) {
      const r = rxAt(y), lx = Math.round(cx - r * 0.7), rx = Math.round(cx + r * 0.72);
      if (y < 50) { dot("W", lx, y); dot("G3", lx + 1, y); }
      if (y > 32 && y < 48) dot("G3", rx, y);
    }
    const drops = [[26, 40], [52, 46], [42, 52]];
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy] = drops[i];
      dot((t + i * 14) % 48 < 10 ? "W" : "G3", dx, dy);
      dot("G1", dx, dy + 1);
    }

    const tw = t % 48;
    if (tw >= 8 && tw < 16) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 8];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "M4", 24 + k, 32); dot(k === 0 ? "W" : "M4", 24, 32 + k); }
    }
    if (tw >= 30 && tw < 38) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 30];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "C1", 57 + k, 39); dot(k === 0 ? "W" : "C1", 57, 39 + k); }
    }

    const buf = new Uint32Array(img.data.buffer);
    buf.fill(0);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < N - 1 && ink[i + 1]) || (y > 0 && ink[i - N]) || (y < N - 1 && ink[i + N]) ? "K" : "");
      if (c) buf[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return drink_green_tea_iced_iso;
},
function(){
const drink_milk_tea_cup_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), edge = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56;

  const parseHex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(parseHex(h));
  const ramp = (h, dk = 0.42, td = [66, 52, 94], tl = [255, 252, 240]) => {
    const b = parseHex(h);
    return [mix(b, td, dk), mix(b, td, dk * 0.46), b, mix(b, tl, 0.25), mix(b, tl, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };

  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f4f6ff"), MISTL = hx("#9d94b8");
  const porc = ramp("#f6f4ef", 0.34, [86, 82, 122], [255, 255, 255]);
  const gold = ramp("#e8b84c", 0.38, [96, 56, 26], [255, 246, 184]);
  const flower = ramp("#ee7492", 0.38, [104, 34, 62], [255, 198, 214]);
  const leaf = ramp("#56a850", 0.44, [24, 48, 34], [154, 228, 126]);
  const tea = ramp("#c68e5c", 0.42, [74, 36, 30], [238, 198, 152]);
  const teaHi = flat("#ffebd0");
  const spoon = ramp("#e2b458", 0.4, [96, 52, 22], [255, 246, 188]);

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const box = (cx, cy, cz, a, b, c, mat, pat) => add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else { hs = wall; const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.16; }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2) buf[y * N + x] = c; };

  function steam(p, h, f, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f * 0.5) + seed * 6 + LOOP) % 14 >= 8) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      mist.push([x, s[1] - k]);
      if (k < h - 4) mist.push([x + 1, s[1] - k]);
    }
  }

  function build(t) {
    const rip = t / LOOP * Math.PI * 2;
    const zf = 18.2;

    // ソーサー（白磁＋金縁）
    cyl(0, 0, -2.0, 1.4, 18.0, 22.8, porc, (x, y, z) => {
      const d = Math.hypot(x, y);
      if (z > 0.9 && d > 20.6) return gold;
      return porc;
    });

    // 金のティースプーン（手前右のソーサー上）
    box(13.0, 9.0, 2.3, 4.2, 1.0, 0.7, spoon);
    ell(8.2, 10.6, 2.4, 2.8, 1.8, 0.8, spoon);

    // 花柄のティーカップ
    const cupPat = (x, y, z, i, nz) => {
      if (i && nz > 0.5) {
        const sh = Math.sin(x * 0.35 + y * 0.35 - rip * 2);
        return sh > 0.8 ? teaHi : tea;
      }
      if (i) return z > 19.6 ? gold : porc;
      if (z > 19.6) return gold;
      const ang = Math.atan2(y, x);
      for (const a0 of [0.4, 1.65, 2.75, -0.9]) {
        const da = Math.atan2(Math.sin(ang - a0), Math.cos(ang - a0));
        const dz = (z - 10.6) * 0.14;
        const d = Math.hypot(da * 1.8, dz);
        if (d < 0.22) return gold;
        if (d < 0.52) return flower;
        if (Math.hypot((da - 0.38) * 2.0, dz + 0.16) < 0.28) return leaf;
      }
      return porc;
    };
    tube(0, 0, 1.2, 21.0, 9.8, 16.4, 1.7, zf, porc, cupPat);

    // 取っ手（右側にすっきり伸びる細いC字カーブ）
    strong = true;
    const g = ++nid; gid = g;
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI - Math.PI * 0.5;
      const rad = 12.2 + Math.cos(a) * 6.2;
      const z = 11.4 + Math.sin(a) * 5.6;
      ell(rad * 0.707, -rad * 0.707, z, 1.35, 1.35, 1.35, porc);
    }
    gid = 0;
    strong = false;

    steam([-4, -2, 23], 18, t, 0);
    steam([2, 1, 23], 21, t, 2);
    steam([7, -2, 22], 16, t, 4);

    const tw = t % 48;
    if (tw >= 8 && tw < 16) sparks.push([...scr(-2, 2, zf + 1.8), [0, 1, 2, 2, 1, 0, 0, 0][tw - 8]]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const i = y * N + x;
        if (dep[i] >= far) continue;
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        if (!hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        edge[i] = r[0];
      }
    }
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = edge[j]; break; }
      }
      buf[i] = c;
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - N] || col[i + N])) buf[i] = OUT;
    }
    for (const m of mist) for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = m[0] + d[0], y = m[1] + d[1];
      if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && !buf[y * N + x]) put(x, y, MISTL);
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const s of sparks) if (s[2] > 0) {
      put(s[0], s[1], WHITE);
      for (let k = 1; k <= s[2]; k++) {
        const c = k === s[2] ? hx("#ffe67a") : WHITE;
        put(s[0] - k, s[1], c); put(s[0] + k, s[1], c); put(s[0], s[1] - k, c); put(s[0], s[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return drink_milk_tea_cup_iso;
},
function(){
const drink_iced_milk_tea_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const pal = {
    K: "#251728", G0: "#586888", G1: "#8ca4c4", G2: "#bed4ec", G3: "#e4f2ff", W: "#fffefd",
    M0: "#ccb49a", M1: "#e8d6be", M2: "#f8eee0",
    T0: "#6e3818", T1: "#9c5424", T2: "#c67e40", T3: "#e2a668", T4: "#f2c896",
    I0: "#9c7c64", I1: "#c8ac94", I2: "#f0dec8", I3: "#fff7ec",
    C0: "#a4bed6", C1: "#dcf0ff", C2: "#ffffff",
    R0: "#9c222e", R1: "#e0484e", R2: "#ff8888", RS: "#fff2ee",
    SB: "#d89c8a", SR: "#b85848"
  };
  const pal32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(N * N);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < N - 2 && yi >= 2 && yi < N - 2) ink[yi * N + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) dot(c, x, y);
    }
  }
  function iceCube(cx, cy, r, sub) {
    const p = [sub ? "I3" : "C2", sub ? "I2" : "C1", sub ? "I1" : "C0", sub ? "I0" : "G1"];
    const h = Math.round(r * 0.92), w = Math.round(r * 1.1), d = Math.round(r * 0.55);
    for (let dy = -d; dy <= d; dy++) {
      const span = Math.round(w * (1 - Math.abs(dy) / (d + 0.4)));
      for (let dx = -span; dx <= span; dx++) dot(dy < 0 ? p[0] : p[1], cx + dx, cy + dy - Math.round(h * 0.45));
    }
    for (let dx = -w; dx <= 0; dx++) {
      const yTop = cy + Math.round((w + dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === -w || y === yTop ? p[0] : p[1], cx + dx, y);
    }
    for (let dx = 1; dx <= w; dx++) {
      const yTop = cy + Math.round((w - dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === w || y === yTop + h ? p[3] : p[2], cx + dx, y);
    }
    dot("W", cx - Math.round(w * 0.45), cy - Math.round(h * 0.45));
  }
  function drawStraw(y0, y1, sub) {
    const hw = 2.6;
    for (let y = y0; y <= y1; y++) {
      const q = (30 - y) / 20;
      const sx = 41.5 + q * 8.5;
      for (let x = Math.floor(sx - hw - 1); x <= Math.ceil(sx + hw + 1); x++) {
        const rel = (x - sx) / hw;
        if (Math.abs(rel) > 1.04) continue;
        const stripe = ((y + Math.floor(x * 0.7) + 40) % 6) < 3;
        if (sub) dot(stripe ? "SR" : "SB", x, y);
        else if (Math.abs(rel) > 0.74) dot("R0", x, y);
        else if (stripe) dot(rel < -0.2 ? "R2" : "R1", x, y);
        else dot("RS", x, y);
      }
    }
  }

  const cx = 40, topY = 23, botY = 66, topRx = 18.0, botRx = 13.8, aspect = 0.39;
  const rxAt = y => topRx + (botRx - topRx) * Math.max(0, Math.min(1, (y - topY) / (botY - topY)));

  function render(t) {
    ink.fill("");
    const ph = t / LOOP * Math.PI * 2;
    const tilt = 1.2 * Math.sin(ph * 2);
    const surfY0 = 31;

    // 厚いガラス底
    for (let y = botY + 3; y >= botY - 2; y--) oval(y >= botY + 2 ? "G0" : y >= botY ? "G1" : "G2", cx, y, botRx, botRx * aspect);

    // 奥ガラス壁
    for (let y = topY; y <= surfY0 + 3; y++) oval(y < topY + 2 ? "G3" : "G2", cx, y, rxAt(y), rxAt(y) * aspect);
    for (let y = topY; y <= surfY0 + 2; y++) {
      const r = rxAt(y) - 1.5;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        dot(Math.abs(u) > 0.72 ? "G1" : u < -0.15 ? "G3" : "G2", x, y);
      }
    }

    // ミルクと紅茶の二層マーブル
    for (let y = surfY0 - 2; y <= botY + 2; y++) {
      const r = rxAt(y), rIn = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const sy = surfY0 + u * tilt;
        const bc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y < sy - 0.5 || y > bc + 1.4) continue;
        if (Math.abs(u) > rIn / r) dot(u < -0.82 ? "G3" : u > 0.82 ? "G0" : "G2", x, y);
        else if (y > bc - 1.1) dot(y > bc ? "G0" : "G1", x, y);
        else {
          const d = (y - sy) / Math.max(1, bc - sy);
          const swirl = d + 0.14 * Math.sin(u * 4.5 + ph) + 0.08 * Math.cos(y * 0.35);
          if (swirl > 0.62) dot(u < -0.25 ? "M2" : u < 0.4 ? "M1" : "M0", x, y);
          else if (swirl > 0.44) dot(u < -0.2 ? "T4" : u < 0.3 ? "T3" : "T2", x, y);
          else dot(u < -0.3 ? "T2" : u < 0.4 ? "T1" : "T0", x, y);
        }
      }
    }

    // 水中ストロー＋氷
    drawStraw(30, 56, true);
    iceCube(34, 52 + Math.sin(ph) * 0.8, 5.8, true);
    iceCube(45, 55 - Math.sin(ph) * 0.8, 5.6, true);
    iceCube(41, 44 + Math.sin(ph + 1.1) * 0.9, 6.0, true);

    // 茶面
    const sr = rxAt(surfY0) - 1.7, sry = sr * aspect;
    for (let y = Math.floor(surfY0 - sry - 2); y <= Math.ceil(surfY0 + sry + 2); y++) {
      for (let x = Math.ceil(cx - sr); x <= Math.floor(cx + sr); x++) {
        const u = (x - cx) / sr, ly = surfY0 + u * tilt, v = (y - ly) / sry;
        const rr = u * u + v * v;
        if (rr > 1) continue;
        if (rr > 0.8) dot(v < 0 ? "T2" : "T4", x, y);
        else dot(u < -0.1 ? "T4" : u < 0.35 ? "T3" : "T2", x, y);
      }
    }

    // 上部ストロー（赤白ボーダー）
    drawStraw(10, 31, false);
    const tipX = 41.5 + ((30 - 10) / 20) * 8.5;
    oval("R0", tipX, 10, 2.9, 1.4);
    oval("K", tipX, 10, 1.7, 0.8);

    // 浮く氷
    iceCube(33, 31 + Math.sin(ph + 0.5) * 0.9, 5.8, false);
    iceCube(47, 34 - Math.sin(ph + 0.8) * 0.9, 5.6, false);

    // ガラス底と口縁
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const ay = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.6;
      dot(u < 0.1 ? "G3" : "G2", x, ay);
      dot(u < -0.1 ? "W" : "G1", x, ay + 1);
    }
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx, y = topY + Math.sin(a) * rimRy;
      const f = Math.sin(a) >= 0;
      dot(f ? "G3" : "G2", x, y - 1);
      dot(f ? (Math.cos(a) < 0.1 ? "W" : "G2") : "G3", x, y);
      dot("G1", x, y + 1);
    }

    // 反射線＋水滴
    for (let y = 29; y <= 60; y++) {
      const r = rxAt(y), lx = Math.round(cx - r * 0.68), rx = Math.round(cx + r * 0.72);
      if (y < 52) { dot("W", lx, y); dot("G3", lx + 1, y); }
      if (y > 35 && y < 50) dot("G3", rx, y);
    }
    const drops = [[29, 43], [51, 47], [44, 58]];
    for (let i = 0; i < drops.length; i++) {
      dot((t + i * 12) % 48 < 10 ? "W" : "G3", drops[i][0], drops[i][1]);
      dot("G1", drops[i][0], drops[i][1] + 1);
    }

    const tw = t % 48;
    if (tw >= 6 && tw < 14) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 6];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "C1", 26 + k, 36); dot(k === 0 ? "W" : "C1", 26, 36 + k); }
    }

    const buf = new Uint32Array(img.data.buffer);
    buf.fill(0);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < N - 1 && ink[i + 1]) || (y > 0 && ink[i - N]) || (y < N - 1 && ink[i + N]) ? "K" : "");
      if (c) buf[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return drink_iced_milk_tea_iso;
},
function(){
const drink_cocoa_iced_iso = (() => {
  const N = 80, LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const pal = {
    K: "#251728", G0: "#586888", G1: "#8ca4c4", G2: "#bed4ec", G3: "#e4f2ff", W: "#fffefd",
    C0: "#381c18", C1: "#583024", C2: "#784634", C3: "#a06850",
    I0: "#604238", I1: "#907064", I2: "#caaca0", I3: "#f5e8e0",
    P0: "#c2c6da", P1: "#e2e6f4", P2: "#f6f8fd",
    D0: "#482218", D1: "#703c2a"
  };
  const pal32 = {};
  for (const k in pal) {
    const n = parseInt(pal[k].slice(1), 16);
    pal32[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const ink = new Array(N * N);

  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < N - 2 && yi >= 2 && yi < N - 2) ink[yi * N + xi] = c;
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) dot(c, x, y);
    }
  }
  function iceCube(cx, cy, r) {
    const h = Math.round(r * 0.9), w = Math.round(r * 1.1), d = Math.round(r * 0.55);
    for (let dy = -d; dy <= d; dy++) {
      const span = Math.round(w * (1 - Math.abs(dy) / (d + 0.4)));
      for (let dx = -span; dx <= span; dx++) dot(dy < 0 ? "I3" : "I2", cx + dx, cy + dy - Math.round(h * 0.45));
    }
    for (let dx = -w; dx <= 0; dx++) {
      const yTop = cy + Math.round((w + dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === -w || y === yTop ? "I3" : "I2", cx + dx, y);
    }
    for (let dx = 1; dx <= w; dx++) {
      const yTop = cy + Math.round((w - dx) / w * d) - Math.round(h * 0.45);
      for (let y = yTop; y <= yTop + h; y++) dot(dx === w || y === yTop + h ? "I0" : "I1", cx + dx, y);
    }
    dot("W", cx - Math.round(w * 0.42), cy - Math.round(h * 0.42));
  }

  const cx = 40, topY = 29, botY = 66, topRx = 19.0, botRx = 14.5, aspect = 0.39;
  const rxAt = y => topRx + (botRx - topRx) * Math.max(0, Math.min(1, (y - topY) / (botY - topY)));

  function render(t) {
    ink.fill("");
    const ph = t / LOOP * Math.PI * 2;
    const bob = Math.sin(ph) * 0.6;

    // 厚みのあるガラス底
    for (let y = botY + 3; y >= botY - 2; y--) oval(y >= botY + 2 ? "G0" : y >= botY ? "G1" : "G2", cx, y, botRx, botRx * aspect);

    // 濃厚なアイスココア本体
    for (let y = topY; y <= botY + 2; y++) {
      const r = rxAt(y), rIn = r - 1.8;
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / r;
        const bc = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (r * aspect) - 1.2;
        if (y > bc + 1.4) continue;
        if (Math.abs(u) > rIn / r) dot(u < -0.82 ? "G3" : u > 0.82 ? "G0" : "G2", x, y);
        else if (y > bc - 1.1) dot(y > bc ? "G0" : "G1", x, y);
        else {
          const d = (y - topY) / Math.max(1, bc - topY);
          if (d > 0.84) dot("C0", x, y);
          else if (u < -0.3) dot(d < 0.45 ? "C3" : "C2", x, y);
          else if (u < 0.35) dot(d < 0.55 ? "C2" : "C1", x, y);
          else dot("C0", x, y);
        }
      }
    }

    // 沈む氷キューブ
    iceCube(34, 52 + Math.sin(ph) * 0.7, 5.8);
    iceCube(47, 54 - Math.sin(ph) * 0.7, 5.6);
    iceCube(41, 44 + Math.sin(ph + 1.4) * 0.8, 6.0);

    // ガラス底と口縁
    for (let x = Math.ceil(cx - botRx); x <= Math.floor(cx + botRx); x++) {
      const u = (x - cx) / botRx;
      if (Math.abs(u) > 0.98) continue;
      const ay = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (botRx * aspect) + 0.6;
      dot(u < 0.1 ? "G3" : "G2", x, ay);
      dot(u < -0.1 ? "W" : "G1", x, ay + 1);
    }
    const rimRx = topRx + 0.9, rimRy = rimRx * aspect;
    for (let a = 0; a <= Math.PI * 2; a += 0.025) {
      const x = cx + Math.cos(a) * rimRx, y = topY + Math.sin(a) * rimRy;
      if (Math.sin(a) >= 0) {
        dot("G3", x, y - 1);
        dot(Math.cos(a) < 0.1 ? "W" : "G2", x, y);
        dot("G1", x, y + 1);
      }
    }

    // たっぷりのふわふわホイップクリーム山（アイソメの渦巻き段）
    const layers = [
      [30 + bob * 0.2, 16.6, 7.4],
      [25 + bob * 0.35, 13.8, 6.4],
      [20.5 + bob * 0.5, 10.6, 5.2],
      [16.5 + bob * 0.65, 7.2, 4.0],
      [13.5 + bob * 0.8, 4.2, 2.8]
    ];
    for (let li = 0; li < layers.length; li++) {
      const [ly, rx, ry] = layers[li];
      for (let y = Math.floor(ly - ry); y <= Math.ceil(ly + ry); y++) {
        for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - ly) / ry;
          if (u * u + v * v > 1) continue;
          const rim = u * u + v * v > 0.78 && v > 0.1;
          dot(rim ? "P0" : u < -0.25 && v < 0.15 ? "W" : u < 0.3 ? "P2" : "P1", x, y);
        }
      }
    }
    dot("W", cx, 10 + bob * 0.8); dot("P2", cx + 1, 10 + bob * 0.8); dot("P2", cx + 1, 11 + bob * 0.8);

    // チョコソース＆ココアパウダーがけ
    for (let x = 28; x <= 51; x++) {
      const u = (x - cx) / 14;
      const sy = Math.round(23 + Math.sin(u * 3.8) * 2.2 + bob * 0.35);
      dot("D0", x, sy);
      dot("D1", x, sy - 1);
    }
    const dust = [[37, 15], [42, 14], [34, 20], [45, 19], [39, 18], [41, 22], [32, 26], [47, 27]];
    for (const [dx, dy] of dust) dot("D0", dx, dy + bob * 0.4);

    // ガラス反射線＋結露の水滴
    for (let y = 34; y <= 60; y++) {
      const r = rxAt(y), lx = Math.round(cx - r * 0.7), rx = Math.round(cx + r * 0.72);
      if (y < 54) { dot("W", lx, y); dot("G3", lx + 1, y); }
      if (y > 38 && y < 52) dot("G3", rx, y);
    }
    const drops = [[27, 45], [51, 49], [43, 57]];
    for (let i = 0; i < drops.length; i++) {
      dot((t + i * 14) % 48 < 10 ? "W" : "G3", drops[i][0], drops[i][1]);
      dot("G1", drops[i][0], drops[i][1] + 1);
    }

    const tw = t % 48;
    if (tw >= 4 && tw < 12) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 4];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "P1", 32 + k, 17); dot(k === 0 ? "W" : "P1", 32, 17 + k); }
    }
    if (tw >= 26 && tw < 34) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][tw - 26];
      for (let k = -r; k <= r; k++) { dot(k === 0 ? "W" : "G3", 55 + k, 42); dot(k === 0 ? "W" : "G3", 55, 42 + k); }
    }

    const buf = new Uint32Array(img.data.buffer);
    buf.fill(0);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const c = ink[i] || ((x > 0 && ink[i - 1]) || (x < N - 1 && ink[i + 1]) || (y > 0 && ink[i - N]) || (y < N - 1 && ink[i + N]) ? "K" : "");
      if (c) buf[i] = pal32[c];
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % LOOP) + LOOP) % LOOP);
    return cv;
  };
})();
return drink_cocoa_iced_iso;
}
]);
