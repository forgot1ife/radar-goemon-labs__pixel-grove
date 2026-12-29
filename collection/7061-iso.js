window.pixelBatch("7061-iso",[
function(){
const paper_airplane_loop_iso = (() => {
  // 宙返りする白い紙飛行機　12fps・32コマ（2:1アイソメ立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.36 : dk, D = [70, 92, 134], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#251728"), TRAIL_A = hx("#9ad8ff"), TRAIL_B = hx("#eef9ff"), TRAIL_E = hx("#5aa2d6");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], trail = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c, r, mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
    },
    dot(x, y, hi) { trail.push([Math.round(x), Math.round(y), hi ? 1 : 0]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; trail = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
    // 淡い水色の飛行線（飛行機の裏にある軌跡を描画）
    for (const [x, y, hi] of trail) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 1 && ny >= 1 && nx < size - 1 && ny < size - 1 && !buf[ny * size + nx]) put(nx, ny, TRAIL_E);
      }
    }
    for (const [x, y, hi] of trail) {
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !col[y * size + x]) {
        put(x, y, hi ? TRAIL_B : TRAIL_A);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const paperTop = ramp("#f6f9fd", 0.34), paperSide = ramp("#d6e4f2", 0.44), paperKeel = ramp("#b8cfe6", 0.50);

  function build(t, S) {
    const theta = (t / N) * Math.PI * 2;
    const loopR = 13.8, cz = 18.0;
    const cx = Math.cos(theta) * loopR;
    const pz = cz + Math.sin(theta) * loopR;

    // 淡い水色のループ飛行線（全周に近い弧で宙返りを示す）
    for (let k = 1; k <= 34; k++) {
      const a = theta - k * 0.145;
      const tx = Math.cos(a) * loopR;
      const tz = cz + Math.sin(a) * loopR;
      const tp = S.scr(tx, 0, tz);
      S.dot(tp[0], tp[1], k < 10);
      if (k < 20) S.dot(tp[0] + 1, tp[1], k < 8);
    }

    // 接線方向へ機首を向けて立体折り紙飛行機を描く
    const pitch = -(theta + Math.PI / 2);
    S.rot(Ry(pitch), [0, 0, 0], [cx, 0, pz]);
    S.line_(() => {
      // 右主翼（奥）
      S.vpr(0.2, 1.35, [[11.0, 0.0], [-8.5, -1.0], [-7.5, -8.8]], paperTop);
      // 左主翼（手前）
      S.vpr(0.2, 1.35, [[11.0, 0.0], [-7.5, 8.8], [-8.5, 1.0]], paperTop);
      // 中央のシャープな折り目キール
      S.ypr(-0.85, 0.85, [[11.2, 0.5], [-8.8, 0.4], [-7.2, -5.2]], paperSide);
      // 胴体溝（薄い上折り目）
      S.vpr(1.15, 1.9, [[9.5, 0.0], [-8.2, 1.2], [-8.2, -1.2]], paperKeel);
    });
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return paper_airplane_loop_iso;
},
function(){
const pixel_glitch_shatter_fx_iso = (() => {
  // モザイク片が跳ねる電脳グリッチ波　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 44, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [34, 14, 52], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728");
  const scanCols = [hx("#3bf2ff"), hx("#ff48c4"), hx("#ffffff")];

  let prims = [], scans = [], nid = 0, gid = 0, strong = false;
  function add(o) { o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat) {
      add({ cx, cy, cz, a, b, c, r: Math.hypot(a, b, c), mat });
    },
    scan(y, x0, x1, ci) { scans.push([Math.round(y), Math.round(x0), Math.round(x1), scanCols[ci]]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  function render(t) {
    prims = []; scans = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 軸平行ボックス高速レイキャスト（2:1アイソメ投影）
    for (const p of prims) {
      const bx = OX + K * (p.cx - p.cy), by = OY + K * ((p.cx + p.cy) * 0.5 - p.cz);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.cx + p.cy + p.cz + p.r * 1.75;
      const x0 = p.cx - p.a, x1 = p.cx + p.a, y0 = p.cy - p.b, y1 = p.cy + p.b, z0 = p.cz - p.c, z1 = p.cz + p.c;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const txa = x0 - X0, txb = x1 - X0, tya = y0 - Y0, tyb = y1 - Y0, tza = z0, tzb = z1;
          const lo = Math.max(txa, tya, tza), hi = Math.min(txb, tyb, tzb);
          if (hi < lo) continue;
          const dv = X0 + Y0 + 3 * hi;
          if (dv <= dep[i]) continue;
          let nx = 0, ny = 0, nz = 1;
          if (hi === txb) { nx = 1; ny = 0; nz = 0; }
          else if (hi === tyb) { nx = 0; ny = 1; nz = 0; }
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
    // びりっと走る電脳走査線
    for (const [sy, sx0, sx1, c] of scans) {
      if (sy < 4 || sy > size - 5) continue;
      for (let x = Math.max(4, sx0); x <= Math.min(size - 5, sx1); x++) {
        put(x, sy, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cyan = ramp("#2ae8ff", 0.48), mag = ramp("#ff3ab8", 0.48), white = ramp("#f4f8ff", 0.34), core = ramp("#32264d", 0.52);

  // [x, y, z, sx, sy, sz, mat, dir] 中心から左右（x-y方向）へ弾ける3Dブロック片
  const blocks = [
    [0, 0, 6, 4.6, 4.6, 4.6, core, 0],
    [-4, 4, 14, 3.2, 3.2, 3.0, cyan, -1],
    [4, -4, 14, 3.2, 3.2, 3.0, mag, 1],
    [0, 0, 18, 2.8, 2.8, 2.4, white, 1],
    [-8, 6, 8, 2.8, 2.8, 2.8, mag, -1],
    [8, -6, 8, 2.8, 2.8, 2.8, cyan, 1],
    [-7, 9, 2, 2.6, 2.6, 2.4, white, -1],
    [7, -9, 2, 2.6, 2.6, 2.4, white, 1],
    [-11, 10, 12, 2.1, 2.1, 2.0, cyan, -1],
    [11, -10, 12, 2.1, 2.1, 2.0, mag, 1],
    [-3, 1, -2, 3.4, 3.0, 2.6, cyan, -1],
    [3, -1, -2, 3.4, 3.0, 2.6, mag, 1],
    [-9, 8, -4, 2.2, 2.2, 1.8, mag, -1],
    [9, -8, -4, 2.2, 2.2, 1.8, cyan, 1],
    [0, 0, -9, 2.4, 2.4, 2.0, white, -1],
    [13, -11, 4, 1.8, 1.8, 1.8, white, 1],
    [-13, 11, 4, 1.8, 1.8, 1.8, white, -1]
  ];

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const wave = Math.sin(p);
    // リズミカルな段差ずれ（中心から左右にぱちっと弾ける）
    const snap = Math.round(Math.sin(p * 2) * 2) * 0.9;

    S.line_(() => {
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        const phase = i * 0.55;
        const burst = (Math.abs(Math.sin(p + phase * 0.3)) * 5.2 + 1.2) * b[7];
        const jitter = (i % 3 === 0 ? snap : -snap * 0.6) * b[7];
        const shift = (burst + jitter) * 0.52;
        const dz = Math.sin(p + phase) * 1.9;
        // 画面左右方向は x=+shift, y=-shift
        S.box(b[0] + shift, b[1] - shift, b[2] + dz, b[3], b[4], b[5], b[6]);
      }
    });

    // びりっと走る水平走査線
    const sy1 = 18 + Math.round((t * 3.2) % 44);
    const sy2 = 60 - Math.round((t * 2.5) % 42);
    S.scan(sy1, 13 + (t % 5) * 2, 66 - (t % 4) * 2, t % 3);
    S.scan(sy2, 14 + ((t + 3) % 4) * 2, 64 - (t % 3) * 3, (t + 1) % 3);
    if (Math.abs(wave) > 0.5) S.scan(40 + Math.round(wave * 9), 13, 66, 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pixel_glitch_shatter_fx_iso;
},
function(){
const magnetic_page_bookmark_iso = (() => {
  // ページを挟む猫耳磁石しおり　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 24, 48], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const tabby = ramp("#e09242", 0.45), stripe = ramp("#a65a1e", 0.52);
  const cream = ramp("#f8ecd4", 0.30), earPink = ramp("#f2a0ac", 0.36);
  const magnet = ramp("#4a4c5e", 0.52), eyeDark = flat("#241828"), shine = flat("#ffffff"), nose = flat("#ef7d92");

  const catFacePat = (x, y, z) => {
    if (y > 1.2) {
      // 額のトラ縞
      if (z > 24.5 && (Math.abs(x) < 1.2 || Math.abs(Math.abs(x) - 4.2) < 1.0)) return stripe;
      // ほっぺのトラ縞
      if (z > 13.0 && z < 16.5 && Math.abs(x) > 8.0) return stripe;
      // クリーム色のマズル
      if (z > 9.0 && z < 16.0 && Math.abs(x) < 5.2) return cream;
      // 目
      for (const sx of [-4.8, 4.8]) {
        const d = Math.hypot(x - sx, z - 18.8);
        if (d < 1.85) return (x - sx < -0.3 && z - 18.8 > 0.3) ? shine : eyeDark;
      }
      // 鼻と口
      if (Math.abs(x) < 1.35 && Math.abs(z - 14.5) < 0.95) return nose;
      if (z > 11.2 && z < 13.3 && Math.abs(Math.abs(x) - 1.5) < 0.65) return eyeDark;
    }
    return tabby;
  };

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // パチンと合わさって可愛く揺れる開閉アニメ
    const open = t < 12 ? Math.sin((t / 12) * Math.PI) * 0.24 : 0;
    const wiggle = t >= 12 ? Math.sin(((t - 12) / 12) * Math.PI * 2) * 0.1 * (1 - (t - 12) / 12) : 0;
    const pivot = [0, 0, 32.0];

    // 後ろ側のしおり面
    S.rot(mul(Rz(wiggle), Rx(-open)), pivot);
    S.box(0, -3.4, 17.5, 11.2, 1.8, 14.5, tabby, (x, y, z) => (z > 9 && z < 15 && y > -2.0 && Math.abs(x) < 4) ? magnet : stripe);
    S.end();

    // 上部の折り曲げヒンジ
    S.rot(Rz(wiggle), pivot);
    S.ell(0, 0, 32.0, 11.2, 4.8, 3.0, tabby);
    S.end();

    // 前側の茶トラ猫しおり面＋猫耳
    S.line_(() => {
      S.rot(mul(Rz(wiggle), Rx(open)), pivot);
      S.grp(() => {
        S.box(0, 3.4, 17.5, 11.2, 1.8, 14.5, tabby, catFacePat);
        // 左右の三角猫耳
        S.ypr(1.6, 5.1, [[-10.8, 30.8], [-9.2, 40.2], [-2.8, 31.8]], tabby, (x, y, z) => (y > 4.2 && x < -5.0 && x > -9.2 && z > 32.6 && z < 37.5) ? earPink : tabby);
        S.ypr(1.6, 5.1, [[2.8, 31.8], [9.2, 40.2], [10.8, 30.8]], tabby, (x, y, z) => (y > 4.2 && x > 5.0 && x < 9.2 && z > 32.6 && z < 37.5) ? earPink : tabby);
        // 下部の丸い磁石ボタン跡
        S.ell(0, 1.2, 9.8, 3.2, 0.7, 3.2, magnet);
      });
      S.end();
    });

    // パチッと閉じた瞬間の小さなきらめき
    if (t >= 11 && t <= 16) {
      const sp = S.scr(10.5, 4.5, 10.5);
      S.spark(sp[0] + 2, sp[1] + 2, t <= 13 ? 2 : 1, hx("#ffe875"));
      const sp2 = S.scr(-10.5, 4.5, 34);
      if (t <= 14) S.spark(sp2[0] - 2, sp2[1] - 2, 1, hx("#ffb6d2"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return magnetic_page_bookmark_iso;
},
function(){
const japanese_tansu_tea_cabinet_iso = (() => {
  // ガラス引き戸のレトロ水屋箪笥　12fps・32コマ（2:1アイソメ立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 59, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 42], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.22), mix(b, L, 0.5)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; if (!o.bc) o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { cx, cy, cz, a, b, c, bc: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      const txa = p.cx - p.a - ox, txb = p.cx + p.a - ox;
      const tya = p.cy - p.b - oy, tyb = p.cy + p.b - oy;
      const tza = p.cz - p.c, tzb = p.cz + p.c;
      const lo = Math.max(txa, tya, tza), hi = Math.min(txb, tyb, tzb);
      if (hi < lo) return false;
      s = hi;
      if (hi === txb) { hnx = 1; hny = 0; hnz = 0; }
      else if (hi === tyb) { hnx = 0; hny = 1; hnz = 0; }
      else { hnx = 0; hny = 0; hnz = 1; }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#6d432a", 0.5), woodDk = ramp("#4a2c1c", 0.55), woodIn = ramp("#a57650", 0.42);
  const iron = ramp("#38313c", 0.55), glass = ramp("#aed4e2", 0.34), glassHi = ramp("#e8f6fb", 0.2);
  const cupGreen = ramp("#568c64", 0.46), cupCream = ramp("#f0e7d4", 0.32);

  function latticePat(cx0, cz0) {
    return (x, y, z) => {
      const lx = x - cx0, lz = z - cz0;
      if (Math.abs(lx) > 6.6 || Math.abs(lz) > 7.6) return woodDk;
      // 格子桟（縦・横）
      if (Math.abs(lx) < 0.7 || Math.abs(lz) < 0.7 || Math.abs(lz - 4.0) < 0.6 || Math.abs(lz + 4.0) < 0.6) return wood;
      // ガラスの斜め反射
      if (Math.abs(lx + lz * 0.5 - 1.5) < 1.2) return glassHi;
      return glass;
    };
  }

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // 左手前の引き戸が少しだけすっと横に滑って閉じる
    const slide = Math.max(0, Math.sin(p)) * 6.0;

    // 4本の短い和箪笥脚
    for (const sx of [-13.0, 13.0]) for (const sy of [-6.0, 6.0]) {
      S.box(sx, sy, 1.2, 2.2, 2.2, 1.2, woodDk);
    }

    // 下段の引き出し本体（3×2の小さな引き出し）
    S.box(0, 0, 9.2, 15.8, 8.2, 7.0, wood, (x, y, z) => {
      if (y > 7.9) {
        if (Math.abs(x) < 0.65 || Math.abs(z - 9.2) < 0.65 || z < 3.4 || z > 15.0) return woodDk;
      }
      return (Math.floor(z * 0.9) % 5 === 0) ? woodDk : wood;
    });
    // 小さな鉄の引き手金具
    S.line_(() => {
      for (const dx of [-8.0, 8.0]) for (const dz of [6.0, 12.2]) {
        S.box(dx, 8.35, dz, 1.9, 0.45, 0.75, iron);
      }
    });

    // 上段の中棚空間（奥板・側壁・天板・中板）
    S.box(0, -5.6, 25.4, 15.8, 2.6, 9.6, woodIn);
    S.box(-14.6, 0, 25.4, 1.3, 8.2, 9.6, wood);
    S.box(14.6, 0, 25.4, 1.3, 8.2, 9.6, wood);
    S.box(0, 0, 25.2, 14.5, 6.2, 0.7, woodIn); // 中棚板
    S.box(0, 0, 35.6, 16.4, 8.8, 1.25, woodDk); // 張り出した天板

    // 棚の中に見えるレトロ茶器（湯呑み＆茶筒）
    S.cyl(-7.0, 1.2, 16.2, 21.8, 2.4, 2.2, cupGreen);
    S.cyl(-1.0, 1.8, 16.2, 19.6, 1.9, 2.1, cupCream);
    S.cyl(-6.5, 1.0, 25.8, 29.5, 2.0, 2.2, cupCream);

    // 2枚の格子ガラス引き戸（手前戸が右へすっと滑って閉じる）
    S.line_(() => {
      S.box(6.6, 5.8, 25.4, 7.6, 0.75, 8.8, wood, latticePat(6.6, 25.4));
      S.box(-6.6 + slide, 7.3, 25.4, 7.6, 0.75, 8.8, wood, latticePat(-6.6 + slide, 25.4));
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return japanese_tansu_tea_cabinet_iso;
},
function(){
const fluffy_shiba_curl_tail_iso = (() => {
  // くるんと巻いた柴犬の尾　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.32;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [58, 22, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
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
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const shiba = ramp("#da8638", 0.46), shibaDk = ramp("#b96722", 0.50), cream = ramp("#f9f0de", 0.30);

  // 尻尾の巻き座標 [x, z, r, creamTop]
  const nodes = [
    [-2.0, 4.5, 6.2, 0],
    [4.2, 6.5, 6.0, 0],
    [9.8, 11.2, 6.4, 0],
    [12.0, 17.8, 6.8, 0],
    [10.2, 24.4, 7.0, 0.2],
    [5.2, 29.0, 6.9, 0.4],
    [-1.4, 30.2, 6.6, 0.55],
    [-7.4, 27.6, 6.1, 0.7],
    [-10.2, 22.0, 5.5, 0.85],
    [-8.8, 16.4, 4.9, 0.95],
    [-4.2, 13.8, 4.4, 1.0]
  ];

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // 嬉しい気持ちを伝える小刻みなぷりぷり振り（2往復/ループ）
    const wag = Math.sin(p * 2) * 0.26;
    const bounce = Math.abs(Math.sin(p * 2)) * 1.1;

    S.rot(mul(Rz(wag * 0.7), Rx(wag)), [-4, 0, 4], [0, 0, bounce]);
    // 付け根のふさふさ茶毛クッション（おしり側）
    S.grp(() => {
      S.ell(-6.2, 0, 5.2, 7.6, 6.8, 5.8, shibaDk, (x, y, z) => z < 2.2 ? cream : shiba);
      // くるんと巻く柴犬の尻尾本体
      for (let i = 0; i < nodes.length; i++) {
        const [cx, cz, r, tip] = nodes[i];
        const fluff = Math.sin(i * 1.9) * 0.5;
        S.ell(cx, fluff * 0.4, cz, r * 1.05, r * 0.88, r * 1.02, shiba, (x, y, z) => {
          // 毛並みのクリーム色の内側とふわっとした白い毛先
          if (tip > 0.75) return cream;
          const distCenter = Math.hypot(x - 0.5, z - 19.5);
          if (distCenter < 7.8 + tip * 3.0) return cream;
          return (Math.sin((x + z) * 1.5) > 0.65) ? cream : shiba;
        });
      }
    });
    S.end();

    // 喜びの小さなきらめき（左右交互）
    if (t % 12 < 5) {
      const sp = S.scr(12, -3, 30);
      S.spark(sp[0] + 3, sp[1] - 3, (t % 12 < 3) ? 2 : 1, hx("#ffb4cf"));
    }
    if ((t + 6) % 12 < 5) {
      const sp2 = S.scr(-12, 3, 27);
      S.spark(sp2[0] - 3, sp2[1] - 2, 1, hx("#ffe885"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fluffy_shiba_curl_tail_iso;
},
function(){
const sea_glass_crab_spirit_iso = (() => {
  // 色ガラスを背負う浜辺の精霊ガニ　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 48, OY = 51, K = 1.40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [42, 42, 74], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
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
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    rod(a, b, r, mat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.01) return;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
      const yaw = Math.atan2(vy, vx), pit = Math.acos(Math.max(-1, Math.min(1, vz / L)));
      const prevM = curM, prevT = curT;
      const M = mul(Rz(yaw), Ry(pit));
      curM = prevM ? mul(prevM, M) : M;
      curT = prevM
        ? [prevM[0] * mx + prevM[1] * my + prevM[2] * mz + prevT[0], prevM[3] * mx + prevM[4] * my + prevM[5] * mz + prevT[1], prevM[6] * mx + prevM[7] * my + prevM[8] * mz + prevT[2]]
        : [mx, my, mz];
      add(1, { c: [0, 0, 0], q: [0, 0, -L / 2, L / 2, r, 0], r: Math.hypot(r, L / 2), mat });
      curM = prevM; curT = prevT;
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1; hnx = x / l; hny = y / l; hnz = 0; }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const shell = ramp("#eef4f8", 0.36), clawMat = ramp("#f4f8fc", 0.38);
  const glassBlue = ramp("#3caae6", 0.40), glassGreen = ramp("#4dd8a8", 0.40), glassWhite = ramp("#e6f6fc", 0.25);
  const eyeDark = flat("#1e1a2c");

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const sway = Math.sin(p) * 3.0;
    const bob = Math.abs(Math.sin(p * 2)) * 1.4;
    const mx = sway * 0.55, my = -sway * 0.55;

    // 歩く6本の脚（交互にひょこひょこ動く）
    for (const sd of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const legZ = Math.max(0, Math.sin(p * 2 + k * 1.4 + (sd > 0 ? 0 : Math.PI))) * 1.8;
        const bx = mx + (k - 1) * 4.5 + sd * 6.0;
        const by = my + sd * -0.5 + (k - 1) * 4.5;
        const hip = [mx + (k - 1) * 4.2 + sd * 4.0, my + sd * -3.5 + (k - 1) * 4.0, 5.2 + bob];
        const knee = [bx + sd * 3.8, by - sd * 3.5, 6.2 + legZ + bob * 0.5];
        const foot = [bx + sd * 5.8, by - sd * 5.2, 0.8 + legZ];
        if (sd < 0) {
          S.rod([mx - 5.5 + k * 3.6, my - 4.0 + k * 1.2, 5.0 + bob], [mx - 10.5 + k * 4.0, my - 7.0 + k * 1.6, 7.0 + legZ], 1.2, shell);
          S.rod([mx - 10.5 + k * 4.0, my - 7.0 + k * 1.6, 7.0 + legZ], [mx - 13.0 + k * 4.4, my - 8.5 + k * 2.0, 1.0 + legZ], 1.05, shell);
        } else {
          S.rod([mx + 5.5 - k * 3.6, my + 4.0 - k * 1.2, 5.0 + bob], [mx + 10.5 - k * 4.0, my + 7.0 - k * 1.6, 7.0 + legZ], 1.2, shell);
          S.rod([mx + 10.5 - k * 4.0, my + 7.0 - k * 1.6, 7.0 + legZ], [mx + 13.0 - k * 4.4, my + 8.5 - k * 2.0, 1.0 + legZ], 1.05, shell);
        }
        void hip; void knee; void foot;
      }
    }

    // 小さな白いカニの甲羅
    S.ell(mx, my, 7.8 + bob, 9.8, 7.6, 5.2, shell);

    // 可愛いつぶらな黒目2つ
    S.line_(() => {
      for (const sx of [-3.4, 3.4]) {
        S.rod([mx + sx, my + 5.2, 10.2 + bob], [mx + sx * 1.1, my + 6.4, 13.8 + bob], 0.9, shell);
        S.ell(mx + sx * 1.1, my + 6.6, 14.3 + bob, 1.45, 1.45, 1.55, eyeDark);
      }
    });

    // 甲羅に積まれた青・緑・白の丸いシーグラス欠片
    S.line_(() => {
      S.ell(mx - 3.6, my - 0.5, 13.2 + bob, 4.4, 3.6, 3.1, glassBlue);
      S.ell(mx + 3.8, my - 1.2, 13.6 + bob, 4.2, 3.4, 3.0, glassGreen);
      S.ell(mx + 0.0, my + 1.8, 13.0 + bob, 3.8, 3.0, 2.7, glassWhite);
      S.ell(mx - 0.4, my - 1.6, 17.5 + bob, 3.5, 3.0, 2.8, glassBlue);
      S.ell(mx + 2.4, my + 0.2, 16.5 + bob, 2.5, 2.4, 2.1, glassWhite);
    });

    // 交互にぱちぱち鳴らす白いハサミ
    const snapL = Math.max(0, Math.sin(p * 2)) * 3.8;
    const snapR = Math.max(0, -Math.sin(p * 2)) * 3.8;
    S.line_(() => {
      // 左ハサミ（手前）
      S.grp(() => {
        S.ell(mx - 8.2, my + 8.8, 10.2 + bob + snapL, 4.0, 4.6, 3.4, clawMat);
        S.ell(mx - 9.8, my + 11.4, 11.2 + bob + snapL * 1.25, 2.0, 2.8, 1.5, clawMat);
      });
      // 右ハサミ
      S.grp(() => {
        S.ell(mx + 8.8, my + 7.2, 10.2 + bob + snapR, 4.0, 4.6, 3.4, clawMat);
        S.ell(mx + 10.2, my + 10.0, 11.2 + bob + snapR * 1.25, 2.0, 2.8, 1.5, clawMat);
      });
    });

    // シーグラスとハサミのキラメキ
    if (t % 8 < 4) {
      const sp = S.scr(mx - 0.4, my - 1.6, 20.5 + bob);
      S.spark(sp[0] + 2, sp[1] - 2, (t % 8 < 2) ? 2 : 1, hx("#b8f4ff"));
    }
    if ((t + 4) % 8 < 3) {
      const sp2 = S.scr(mx - 8.2, my + 10.5, 13.5 + bob + snapL);
      S.spark(sp2[0], sp2[1] - 2, 1, hx("#ffffff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sea_glass_crab_spirit_iso;
},
function(){
const titration_conical_drop_iso = (() => {
  // 色が変わる中和滴定フラスコ　12fps・32コマ（2:1アイソメ立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [40, 28, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; if (!o.bc) o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { cx, cy, cz, a, b, c, bc: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1; hin = false;
    let s;
    if (p.k === 0) {
      const txa = p.cx - p.a - ox, txb = p.cx + p.a - ox;
      const tya = p.cy - p.b - oy, tyb = p.cy + p.b - oy;
      const tza = p.cz - p.c, tzb = p.cz + p.c;
      const lo = Math.max(txa, tya, tza), hi = Math.min(txb, tyb, tzb);
      if (hi < lo) return false;
      s = hi;
      if (hi === txb) { hnx = 1; hny = 0; hnz = 0; }
      else if (hi === tyb) { hnx = 0; hny = 1; hnz = 0; }
      else { hnx = 0; hny = 0; hnz = 1; }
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const stand = ramp("#4a5564", 0.52), glass = ramp("#c8e6f4", 0.34), glassHi = ramp("#eef8ff", 0.16);
  const valveRed = ramp("#d9444c", 0.45), tick = ramp("#5d7b92", 0.45);
  const clearCol = rgb("#ccebf7"), pinkCol = rgb("#f696be");

  function liquidRamp(k) {
    const b = mix(clearCol, pinkCol, k), D = [82, 42, 76], L = [255, 255, 255];
    return [mix(b, D, 0.38), mix(b, D, 0.18), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }

  function build(t, S) {
    // 滴下が着水した瞬間に淡い桃色へふわりと変化し、ゆっくり透明に戻る
    let pinkAmt = 0;
    if (t >= 12 && t <= 16) pinkAmt = (t - 12) / 4;
    else if (t > 16 && t <= 22) pinkAmt = 1;
    else if (t > 22) pinkAmt = 1 - (t - 22) / 10;
    const liq = liquidRamp(pinkAmt);
    const liqHi = liquidRamp(Math.min(1, pinkAmt + 0.18));

    // 実験スタンド（台座・支柱・クランプ）
    S.box(-1.5, -1.5, 1.0, 14.5, 13.5, 1.0, stand);
    S.cyl(-10.0, -9.5, 1.5, 48.0, 1.35, 1.35, stand);
    S.box(-4.2, -3.6, 38.0, 7.6, 1.2, 1.2, stand);

    // 三角フラスコ本体（下部の広い液層＋透明ガラス頸部）
    const fx = 2.0, fy = 2.0;
    const rip = (t >= 12 && t <= 22) ? ((t - 12) / 10) * 8.0 : -1;
    S.line_(() => {
      S.cyl(fx, fy, 1.9, 10.6, 12.8, 8.6, liq, (x, y, z, inn, nz) => {
        if (nz > 0.7 && rip > 0) {
          const d = Math.hypot(x - fx, y - fy);
          if (Math.abs(d - rip) < 1.0) return liqHi;
        }
        return (x - fx < -4.2 && y - fy > 1.0) ? glassHi : liq;
      });
      // 上部透明円すいガラス & 頸部
      S.cyl(fx, fy, 10.5, 17.5, 8.7, 4.4, glass, (x, y, z) => (x - fx < -2.4 && y - fy > 0.8) ? glassHi : glass);
      S.tube(fx, fy, 17.2, 23.0, 4.3, 4.8, 0.9, 17.8, glass);
    });

    // 上部の細いガラスビュレット管（目盛り付き）＆赤いコック
    S.line_(() => {
      S.cyl(fx, fy, 30.8, 34.5, 1.25, 2.3, glass);
      S.cyl(fx, fy, 34.5, 50.5, 2.4, 2.4, glass, (x, y, z) => {
        if (z > 40.0 && Math.floor(z * 1.1) % 3 === 0 && x > fx) return tick;
        return z < 47.0 ? glassHi : glass;
      });
      S.box(fx + 2.8, fy, 35.8, 2.8, 1.1, 1.1, valveRed);
    });

    // 一滴ずつ落ちる雫
    if (t >= 2 && t <= 12) {
      const u = (t - 2) / 10;
      const dz = 30.0 - u * u * 19.2;
      S.ell(fx, fy, dz, 1.45, 1.45, 2.1, liqHi);
    }

    // 着水時の小さなキラキラ
    if (t >= 12 && t <= 18) {
      const sp = S.scr(fx, fy, 12.2);
      S.spark(sp[0] + 4, sp[1] - 1, t <= 15 ? 2 : 1, hx("#ffb6d4"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return titration_conical_drop_iso;
},
function(){
const electric_wine_opener_iso = (() => {
  // コルクを抜く電動ワイン開栓機　12fps・24コマ（2:1アイソメ立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 67, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 18, 38], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    const oz = 0, dx = 1, dy = 1, dz = 1; hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.1; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const matteBlack = ramp("#33313d", 0.52), gold = ramp("#dfb85e", 0.45);
  const silver = ramp("#d2dde8", 0.40), cork = ramp("#c6925a", 0.48);
  const ledOn = flat("#4ae4ff"), ledDim = flat("#286e9e");
  const winGlass = ramp("#b4d8ea", 0.25);

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    const corkZ = 4.2 + Math.sin(p) * 1.4;
    const pulse = Math.sin(p * 2) > -0.2;

    // 底部ゴールドリング
    S.cyl(0, 0, 0, 3.0, 9.2, 9.2, gold);

    // 透明窓エリア（前側を切って内部のスクリューとコルクが見える構造）
    S.cyl(0, 0, 3.0, 21.0, 8.9, 8.9, winGlass, (x, y, z) => {
      // 透明窓の裏半分と前面ガラス光沢
      if (x > -2.5 && y > -2.5 && z > 3.6 && z < 20.0) return null;
      return z < 5.5 ? gold : winGlass;
    });

    // 内部で引き上げられる天然コルク栓
    S.cyl(0, 0, corkZ, corkZ + 5.8, 4.4, 4.5, cork, (x, y, z) => (Math.floor((x + y + z) * 1.8) % 3 === 0) ? gold : cork);

    // くるくる回転する銀色の螺旋スクリュー
    S.line_(() => {
      S.grp(() => {
        for (let k = 0; k < 10; k++) {
          const u = k / 9;
          const a = p * 2 + u * Math.PI * 4.5;
          const sx = Math.cos(a) * 2.5, sy = Math.sin(a) * 2.5;
          const sz = corkZ + 4.0 + u * 11.5;
          S.ell(sx, sy, sz, 1.35, 1.35, 1.25, silver);
        }
      });
    });

    // 上部マットブラック円筒ボディ＋金のトリムリング＋青い動作LEDランプ
    S.line_(() => {
      S.cyl(0, 0, 21.0, 23.2, 9.1, 9.1, gold);
      S.cyl(0, 0, 23.2, 46.8, 9.0, 8.8, matteBlack, (x, y, z) => {
        if (x > 3.5 && y > 3.5) {
          // 青い動作灯
          if (Math.hypot(x - 6.3, y - 6.3) < 3.0 && Math.abs(z - 39.2) < 1.35) return pulse ? ledOn : ledDim;
          // ゴールドの操作ボタン
          if (Math.hypot(x - 6.3, y - 6.3) < 3.6 && z > 27.5 && z < 35.5) return gold;
        }
        return matteBlack;
      });
      S.cyl(0, 0, 46.8, 49.4, 8.9, 8.0, gold);
    });

    // 青い動作LEDの煌めき
    if (pulse) {
      const lp = S.scr(6.8, 6.8, 39.2);
      S.spark(lp[0], lp[1], (t % 6 < 3) ? 2 : 1, hx("#6aeaff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_wine_opener_iso;
},
function(){
const celestial_bell_mace_iso = (() => {
  // 澄んだ鈴が鳴る星の聖杖メイス　12fps・32コマ（2:1アイソメ立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 36, OY = 40, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 58], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c]); },
    scr
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }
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
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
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
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
      const r = q[2]; put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#ebb844", 0.45), silver = ramp("#d9e5f2", 0.40);
  const grip = ramp("#3c3d68", 0.50), starCore = flat("#fff4ae");
  const bellSlot = ramp("#383c54", 0.52);

  function build(t, S) {
    const p = (t / N) * Math.PI * 2;
    // 全体が軽く振られる聖杖モーション
    const swing = Math.sin(p) * 0.16;
    const baseRot = mul(Rz(-0.18), mul(Ry(0.62 + swing), Rx(-0.12)));

    S.rot(baseRot, [0, 0, -4]);

    // 末端の金オーブ＆紺色レザーの持ち手柄
    S.ell(0, 0, -24.5, 3.6, 3.6, 3.8, gold);
    S.cyl(0, 0, -22.0, 2.5, 2.1, 2.25, grip, (x, y, z) => (Math.floor((z + 30) * 1.1) % 4 === 0) ? gold : grip);
    S.cyl(0, 0, 1.5, 5.2, 2.5, 5.4, gold);

    // 黄金色の透かし球体（直交する輪リング＋輝く星コア）
    const cz = 14.2, R = 9.0;
    S.line_(() => {
      S.ell(0, 0, cz, 4.1, 4.1, 4.1, starCore);
      S.grp(() => {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          S.ell(Math.cos(a) * R, 0, cz + Math.sin(a) * R, 1.75, 1.75, 1.75, gold);
          S.ell(0, Math.cos(a) * R, cz + Math.sin(a) * R, 1.75, 1.75, 1.75, gold);
        }
      });
    });

    // 先端の金の星スピア
    S.cyl(0, 0, cz + R - 0.5, cz + R + 7.2, 2.8, 0.5, gold);

    // 周囲4か所に付いた小さな銀鈴
    const jingle = Math.sin(p * 3) * 0.65;
    S.line_(() => {
      const pts = [[R + 2.6, 0], [-R - 2.6, 0], [0, R + 2.6], [0, -R - 2.6]];
      for (let k = 0; k < 4; k++) {
        const [bx, by] = pts[k];
        const bz = cz + (k % 2 === 0 ? jingle : -jingle);
        S.ell(bx, by, bz, 3.0, 3.0, 3.1, silver, (x, y, z) => (z < bz - 0.5 && Math.hypot(x - bx, y - by) < 1.3) ? bellSlot : silver);
      }
    });

    // 鈴から弾け飛ぶ白い聖光の粒
    const head = S.scr(0, 0, cz);
    S.end();
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 8) % N) / N;
      const a = i * Math.PI * 0.5 + 0.4 + u * 0.6;
      const dist = 10 + u * 13;
      const sx = head[0] + Math.cos(a) * dist;
      const sy = head[1] + Math.sin(a) * dist - u * 4;
      if (u < 0.72) S.spark(sx, sy, u < 0.25 ? 2 : 1, i % 2 === 0 ? hx("#fff7b8") : hx("#d8f2ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return celestial_bell_mace_iso;
},
function(){
const hot_black_bean_milk_iso = (() => {
  // 泡がふっくら黒豆きな粉ミルク　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 54], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8f4ed"), MISTL = hx("#a594aa");

  let prims = [], sparks = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    glint(p, c, dx, dy) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0] + (dx || 0), s[1] + (dy || 0), 0, c || WHITE, 1]); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + N) % 9 >= 6) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.55 - (f * Math.PI * 2) / N + seed) * 1.4);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) put(q[0], q[1], q[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 和風マグと黒豆きな粉ミルクの色
  const ceramic = ramp("#7a5c4a", 0.52), glaze = ramp("#b49272", 0.44), rimCol = ramp("#5b4135", 0.52);
  const foot = ramp("#d9c8b4", 0.45), milk = ramp("#e7c89a", 0.34), kinako = ramp("#c69249", 0.42);
  const foam = ramp("#fff4dc", 0.24), bean = ramp("#2c2233", 0.55);

  function build(t, S) {
    const th = (t / N) * Math.PI * 2;
    // コースターなしの自立丸型和風マグ（素焼き高台＋貫入風ツートン釉薬）
    S.grp(() => {
      S.cyl(0, 0, 0, 2.8, 12.2, 14.0, foot);
      const bodyPat = (x, y, z, hin, nz) => {
        if (hin) return nz > 0.5 ? milk : rimCol;
        if (z > 20.5) return rimCol;
        if (z > 13.5) {
          const wave = Math.sin(Math.atan2(y, x) * 5) * 1.1;
          return z > 14.0 + wave ? glaze : ceramic;
        }
        if (z < 6.0 && (Math.round(Math.atan2(y, x) * 6 + z * 1.5) & 3) === 0) return glaze;
        return ceramic;
      };
      S.tube(0, 0, 2.5, 22.8, 14.8, 16.4, 2.2, 18.8, ceramic, bodyPat);
      // 丸みのある胴のふくらみ
      S.ell(0, 0, 12.0, 16.8, 16.8, 9.8, ceramic, (x, y, z) => {
        if (z > 13.5 + Math.sin(Math.atan2(y, x) * 5) * 1.0) return glaze;
        return ceramic;
      });
    });

    // 右手前の丸い和風ハンドル
    S.line_(() => {
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const a = -0.95 + (i / 10) * 1.9;
        const r = 15.2 + Math.cos(a) * 8.2;
        const z = 12.6 + Math.sin(a) * 6.8;
        pts.push([r * 0.72, -r * 0.69, z]);
      }
      S.chain(pts, 2.2, 2.4, glaze, null, 1.0);
    });

    // 温かなベージュ色のきな粉ミルク液面とふっくら揺れる泡
    const milkPat = (x, y) => {
      const d = Math.hypot(x, y);
      if (d > 11.4) return foam;
      if (((Math.floor(x * 1.7 + y * 1.3 + 40) % 5) === 0) && d < 9.5) return kinako;
      return milk;
    };
    S.cyl(0, 0, 18.0, 20.6, 13.8, 14.1, milk, milkPat);

    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i < 8; i++) {
          const a = i * (Math.PI / 4) + 0.15;
          const wob = Math.sin(th + i * 1.1) * 0.65;
          const rr = 6.2 + (i % 2) * 2.4;
          const bx = Math.cos(a) * rr, by = Math.sin(a) * rr;
          S.ell(bx, by, 21.8 + wob, 4.6 + (i % 2) * 0.5, 4.4, 2.7 + wob * 0.25, foam, (x, y, z) => {
            if (z > 23.6 + wob && ((Math.round(x * 2 + y * 3) & 3) === 0)) return kinako;
            return foam;
          });
        }
        const cw = Math.sin(th) * 0.75;
        S.ell(0, 0, 22.8 + cw, 7.6, 7.2, 3.2, foam, (x, y) => {
          return (Math.hypot(x - 2.0, y + 1.5) < 3.6 && Math.round(x + y) % 2 === 0) ? kinako : foam;
        });
      });

      // 中央のつやつや黒豆一粒
      const bz = 25.5 + Math.sin(th - 0.5) * 0.75;
      S.ell(0.2, 0.0, bz, 3.4, 2.6, 2.5, bean);
      S.glint([-1.1, 0.5, bz + 1.6], WHITE);
      S.glint([0.1, -0.5, bz + 2.0], hx("#d8d0ec"));
    });

    // 立ち昇る優しい湯気
    S.steam([-5, 1, 29], 10, t, 0);
    S.steam([2, -5, 31], 12, t, 1);
    S.steam([6, 4, 28], 8, t, 2);
  }

  OX = 38;
  OY = 54;
  K = 1.05;
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_black_bean_milk_iso;
}
]);
