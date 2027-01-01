window.pixelBatch("9411-16bit",[
function(){
const food_katsu_curry_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const PLATE = ["#9ca8bd", "#c6d0e0", "#e8eef5", "#ffffff"].map(hex);
  const BLUE = ["#243f75", "#3d66b8"].map(hex);
  const RICE = ["#bfb6a8", "#ded8cc", "#f5f2eb", "#ffffff"].map(hex);
  const CURRY = ["#361509", "#59240e", "#823815", "#ad5421", "#d47935"].map(hex);
  const PANKO = ["#6b300e", "#9c4b16", "#cf7424", "#eba038", "#ffd46b"].map(hex);
  const PORK = ["#b57c70", "#d9a79a", "#f2cfc2", "#ffede6"].map(hex);
  const FUKU = ["#781020", "#b81d30", "#eb424d", "#ff8c8c"].map(hex);
  const CARROT = ["#b84312", "#eb6a1c", "#ff9e42"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a39498");
    const coreC = hex("#fffaf5");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.9) * (1.4 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const sh = (t * 28) - 4;

    // 白い大皿（洋食カレー皿・紺ブルーの縁ライン）
    part(() => {
      ell(34, 46, 28, 13.5, (x, y, nx, ny) => pick(PLATE, 0.35 - 0.12 * ny - 0.1 * nx, x, y, 0.15));
      ell(34, 43, 28, 13, (x, y, nx, ny) => pick(PLATE, 0.85 - 0.2 * ny - 0.1 * nx, x, y, 0.18));
      ell(34, 43, 26.2, 11.4, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        if (d < 0.88) return 0;
        return pick(BLUE, 0.65 - 0.3 * nx, x, y, 0.1);
      });
      ell(34, 43, 24.6, 10.2, (x, y, nx, ny) => pick(PLATE, 0.72 - 0.15 * ny, x, y, 0.18));
    }, K);

    // 濃厚な茶色のカレールー（右〜手前側にたっぷり）
    part(() => {
      ell(41, 42, 17.5, 9.2, (x, y, nx, ny) => {
        const gloss = Math.abs((nx * 14) - sh * 0.45 + ny * 6) < 1.6 ? 0.32 : 0;
        const rim = (nx * nx + ny * ny > 0.78) ? -0.18 : 0;
        return pick(CURRY, 0.45 - 0.2 * ny - 0.1 * nx + gloss + rim, x, y, 0.22);
      });
      // ルーの中のにんじん具材
      ell(48, 45, 3.0, 2.2, (x, y, nx, ny, z) => pick(CARROT, 0.3 + 0.65 * z, x, y, 0.15));
      ell(53, 40, 2.2, 1.6, (x, y, nx, ny, z) => pick(CARROT, 0.3 + 0.6 * z, x, y, 0.15));
      // 艶やかな波反射
      seg(41, 48, 49, 47, CURRY[4]);
      px(45, 47, hex("#ffe2a3"));
    }, hex("#2e1107"));

    // ふっくら白ご飯（左側こんもり）
    part(() => {
      ell(24, 37, 14.5, 11.5, (x, y, nx, ny, z) => {
        const grain = hash(x >> 0, y >> 0) > 0.76 ? 0.16 : hash(x, y) < 0.16 ? -0.18 : 0;
        return pick(RICE, 0.38 + 0.6 * z - 0.22 * ny - 0.1 * nx + grain, x, y, 0.24);
      });
      // 米粒ハイライト
      for (const [rx, ry] of [[18, 32], [22, 30], [26, 31], [15, 37], [20, 36], [19, 41], [23, 39]]) {
        px(rx, ry, RICE[3]); px(rx + 1, ry, RICE[2]);
      }
    }, hex("#6c6678"));

    // 主役：サクサクに揚がったロースとんかつ（中央斜めに5切れ！）
    for (let s = 0; s < 5; s++) {
      const ox = 25 + s * 5.2;
      const oy = 32 + s * 1.9;
      part(() => {
        // サクサクの衣上面
        poly([
          [ox - 4, oy - 3], [ox + 2, oy - 7], [ox + 7, oy - 5], [ox + 1, oy - 1]
        ], (x, y) => {
          const n = hash(x, y);
          return pick(PANKO, 0.56 + (n - 0.5) * 0.45, x, y, 0.22);
        });
        // 手前の断面（柔らかいピンク白のロース肉！）
        poly([
          [ox - 4, oy - 3], [ox + 1, oy - 1], [ox + 1, oy + 6], [ox - 4, oy + 4]
        ], (x, y, u, v) => {
          const juice = (v > 0.72) ? -0.12 : 0;
          return pick(PORK, 0.48 + 0.42 * (1 - v) - 0.1 * u + juice, x, y, 0.2);
        });
        // 衣のカリッと底＆上エッジ
        seg(ox - 4, oy + 4, ox + 1, oy + 6, PANKO[1]);
        seg(ox - 3, oy - 3, ox + 2, oy - 7, PANKO[4]);
        // 肉にツヤ
        px(ox - 2, oy, PORK[3]);
      }, hex("#3d1b08"));
    }

    // 真っ赤な福神漬け（ご飯の左手前）
    part(() => {
      for (const [fx, fy, dx, dy] of [
        [15, 45, 3, 1], [18, 43, 3, 2], [20, 46, 3, 0], [13, 47, 3, 1], [17, 47, 3, 2], [22, 44, 2, 2]
      ]) {
        seg(fx, fy, fx + dx, fy + dy, FUKU[1]);
        px(fx + 1, fy, FUKU[2]);
        if (dx === 3 && dy === 1) px(fx, fy, FUKU[3]);
      }
    }, FUKU[0]);

    // 湯気（3本）
    steam(23, 24, 12, f, 0);
    steam(35, 22, 13, f + 4, 2);
    steam(47, 29, 12, f + 9, 4);

    // ルーとカツのきらめき
    const sp = (f + 10) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const cx = 44, cy = 44;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#ffd485");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#ffd485");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_katsu_curry_16bit;
},
function(){
const food_doria_shrimp_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const DISH = ["#b0a399", "#d6cabd", "#f0e7db", "#fffcf5"].map(hex);
  const STRIPE = ["#8f2820", "#cc4331", "#f07259"].map(hex);
  const CHEESE = ["#7a3a10", "#b85d1a", "#e6922c", "#fcc654", "#fff0a3"].map(hex);
  const WHITE = ["#cfC6b8", "#e8e1d5", "#f7f3eb", "#ffffff"].map(hex);
  const SAFFRON = ["#b87a0e", "#e6a81c", "#ffd447", "#fff08f"].map(hex);
  const SHRIMP = ["#96201a", "#d9412e", "#ff7557", "#ffbea6", "#fff2eb"].map(hex);
  const SCALLOP = ["#a68c74", "#d6bfa6", "#f2e4cf", "#fffaf0"].map(hex);
  const PARSLEY = ["#1d4d24", "#358734", "#6ec752"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 1597334677 + y * 3812015801) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function shrimp(cx, cy, flip) {
    part(() => {
      for (let i = 0; i < 5; i++) {
        const a = -0.3 + i * 0.45;
        const x = cx + Math.cos(a) * 4.5 * flip;
        const y = cy + Math.sin(a) * 2.8;
        ell(x, y, 2.8, 2.2, (px0, py0, nx, ny, z) => {
          return pick(SHRIMP, 0.3 + 0.62 * z - 0.2 * ny + (i % 2 ? 0.12 : -0.05), px0, py0, 0.15);
        });
      }
      px(cx + 2 * flip, cy - 2, SHRIMP[4]);
      px(cx + 4 * flip, cy, SHRIMP[4]);
    }, K);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a69993");
    const coreC = hex("#fffbf5");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.44 - f * Math.PI / 12 + seed * 2.0) * (1.4 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;

    // グラタン皿の両耳ハンドル
    part(() => {
      ell(10, 38, 5.2, 4.2, (x, y, nx, ny, z) => pick(STRIPE, 0.3 + 0.6 * z - 0.2 * ny, x, y, 0.15));
      ell(58, 38, 5.2, 4.2, (x, y, nx, ny, z) => pick(STRIPE, 0.25 + 0.6 * z - 0.2 * ny, x, y, 0.15));
    }, K);

    // グラタン皿本体（クリーム色＋テラコッタ赤縁＋縦リブ）
    part(() => {
      for (let y = 39; y <= 55; y++) {
        const v = (y - 39) / 16;
        const hw = Math.round(24 - v * v * 4);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const rib = ((x - 34) % 5 === 0) ? -0.14 : 0;
          px(x, y, pick(DISH, 0.3 + 0.58 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v + rib, x, y, 0.2));
        }
      }
      seg(12, 48, 56, 48, STRIPE[1]);
      seg(13, 49, 55, 49, STRIPE[0]);
      // 上の楕円フチ
      ell(34, 38, 24.5, 11.8, (x, y, nx, ny) => pick(STRIPE, 0.58 - 0.3 * nx - 0.15 * ny, x, y, 0.15));
      ell(34, 38, 22.8, 10.4, (x, y, nx, ny) => pick(DISH, 0.8 - 0.15 * nx - 0.12 * ny, x, y, 0.15));
    }, K);

    // こんがり焼き目のチーズ＋濃厚ホワイトソース
    part(() => {
      ell(34, 38, 21.6, 9.4, (x, y, nx, ny) => {
        const n = hash(x >> 1, y >> 1);
        const edge = (nx * nx + ny * ny > 0.72) ? 0.35 : 0;
        const toast = n + edge;
        if (toast > 0.76) return pick(CHEESE, 0.25 + (1 - toast) * 1.4, x, y, 0.2);
        if (toast > 0.5) return pick(CHEESE, 0.65 + (0.76 - toast), x, y, 0.2);
        return pick(WHITE, 0.45 + 0.5 * (1 - ny * 0.4) - 0.15 * nx, x, y, 0.2);
      });
      // 手前にスプーンで開けた黄金サフランライスの覗き窓
      ell(34, 42, 8.2, 4.2, (x, y, nx, ny, z) => {
        const grain = hash(x, y) > 0.72 ? 0.18 : hash(x, y) < 0.16 ? -0.18 : 0;
        return pick(SAFFRON, 0.4 + 0.55 * z - 0.2 * ny + grain, x, y, 0.22);
      });
      for (const [rx, ry] of [[30, 41], [34, 42], [38, 41], [33, 44]]) px(rx, ry, SAFFRON[3]);
      // ぐつぐつ泡立つチーズの小気泡（アニメでふくらむ！）
      const b1 = Math.sin(t * Math.PI * 4) > 0 ? 1 : 0;
      const b2 = Math.sin(t * Math.PI * 4 + 2.1) > 0 ? 1 : 0;
      rect(18, 39, 2 + b1, 2, CHEESE[4]); px(18, 39, hex("#ffffff"));
      rect(47, 36, 2 + b2, 2, CHEESE[4]); px(47, 36, hex("#ffffff"));
      px(29, 32, CHEESE[4]); px(41, 44, CHEESE[4]);
    }, hex("#784014"));

    // プリッと焼かれたホタテ貝柱（中央奥）
    part(() => {
      ell(35, 34, 5.2, 3.8, (x, y, nx, ny, z) => {
        const sear = (y < 33 && Math.abs(nx) < 0.6) ? -0.2 : 0;
        return pick(SCALLOP, 0.4 + 0.6 * z - 0.15 * ny + sear, x, y, 0.18);
      });
      seg(32, 32, 38, 32, CHEESE[1]);
      px(33, 34, SCALLOP[3]); px(34, 34, hex("#ffffff"));
    }, hex("#664428"));

    // 赤い海老2尾（左右にぷりんと彩る）
    shrimp(23, 35, 1);
    shrimp(45, 36, -1);

    // 刻みパセリのアクセント
    for (const [px0, py0] of [[34, 38], [28, 40], [40, 39], [31, 31], [41, 33]]) {
      const i = py0 * N + px0;
      main[i] = PARSLEY[1]; main[i + 1] = PARSLEY[2];
    }

    // 熱々の湯気（3本）
    steam(22, 26, 10, f, 0);
    steam(34, 24, 11, f + 4, 2);
    steam(46, 26, 10, f + 9, 4);

    // ぐつぐつチーズの輝き
    const sp = (f + 2) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const cx = 19, cy = 39;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff0a8");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff0a8");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_doria_shrimp_16bit;
},
function(){
const food_strawberry_waffle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const PLATE = ["#c4b3ba", "#e3d6dc", "#f7f0f2", "#ffffff"].map(hex);
  const GOLD = ["#ab751c", "#e0a534", "#ffdb70"].map(hex);
  const WAF = ["#7d3d14", "#b8681f", "#e89c30", "#ffc84f", "#ffeb8a"].map(hex);
  const CREAM = ["#bfb7cc", "#ddd7e6", "#f2eff7", "#ffffff"].map(hex);
  const BERRY = ["#780f24", "#bd1c36", "#eb364b", "#ff707a", "#ffb8bf"].map(hex);
  const SEED = hex("#ffe885");
  const MINT = ["#1d4f28", "#358f42", "#6fd466", "#b8f29e"].map(hex);
  const SYRUP = ["#8f172b", "#d42c45"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function strawberry(cx, cy, s, rot = 0) {
    part(() => {
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let dy = -s; dy <= s + 2; dy++) {
        const v = (dy + s) / (2 * s + 2);
        const hw = s * Math.sin(Math.pow(v, 0.72) * Math.PI) * 1.05;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const x = Math.round(cx + dx * ca - dy * sa);
          const y = Math.round(cy + dx * sa + dy * ca);
          const nx = dx / (hw || 1);
          const l = 0.48 + 0.45 * (1 - v) - 0.25 * nx;
          px(x, y, pick(BERRY, l, x, y, 0.2));
        }
      }
      // 黄金の種つぶ
      for (const [sx, sy] of [[-2, 0], [2, 0], [0, 2], [-1, 3], [2, 3], [0, -1]]) {
        if (Math.abs(sx) < s && Math.abs(sy) < s) px(cx + sx, cy + sy, SEED);
      }
      // 艶ハイライト
      px(cx - 2, cy - 2, BERRY[4]); px(cx - 1, cy - 2, hex("#ffffff"));
      // 緑のヘタ
      ell(cx, cy - s + 1, s * 0.65, 1.8, (x, y, nx, ny, z) => pick(MINT, 0.35 + 0.55 * z, x, y, 0.1));
      px(cx - 3, cy - s + 2, MINT[1]); px(cx + 3, cy - s + 2, MINT[0]);
      px(cx, cy - s - 1, MINT[2]);
    }, K);
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), p = hex("#ffc2d1");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? p : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const sway = Math.round(Math.sin(t * Math.PI * 2) * 0.9);

    // カフェのスカラップ白皿＋ゴールド縁
    part(() => {
      ell(34, 49, 27, 11.5, (x, y, nx, ny) => pick(PLATE, 0.35 - 0.15 * ny, x, y, 0.15));
      ell(34, 46, 27, 11, (x, y, nx, ny) => pick(PLATE, 0.85 - 0.2 * ny - 0.1 * nx, x, y, 0.15));
      ell(34, 46, 25, 9.6, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        return d > 0.86 ? pick(GOLD, 0.6 - 0.3 * nx, x, y, 0.1) : 0;
      });
      ell(34, 46, 23, 8.6, (x, y, nx, ny) => pick(PLATE, 0.72 - 0.12 * ny, x, y, 0.15));
      // 皿に垂れた赤いベリーソース
      seg(19, 49, 25, 51, SYRUP[1]); seg(20, 50, 24, 51, SYRUP[0]);
      seg(43, 50, 49, 48, SYRUP[1]);
    }, K);

    // こんがりベルギーワッフル（厚焼き＆深いくっきり格子ポケット）
    part(() => {
      // 厚み側面
      poly([[9, 39], [59, 39], [55, 51], [13, 51]], (x, y, u, v) => {
        const ridge = (x % 7 < 2) ? 0.16 : -0.06;
        return pick(WAF, 0.42 - 0.2 * v + ridge, x, y, 0.18);
      });
      // 上面（鮮やかな黄金の格子ポケット！）
      poly([[20, 27], [48, 27], [59, 39], [9, 39]], (x, y, u, v) => {
        const gx = ((u * 6 + v * 4) % 1 + 1) % 1;
        const gy = ((u * 6 - v * 4) % 1 + 1) % 1;
        const isRidge = gx < 0.32 || gx > 0.86 || gy < 0.32 || gy > 0.86;
        if (isRidge) return pick(WAF, 0.78 - 0.14 * v + (gx < 0.16 ? 0.16 : 0), x, y, 0.16);
        return pick(WAF, 0.18 + 0.18 * (1 - gx), x, y, 0.14);
      });
      // 外周の焼き色パールシュガー粒
      for (const [sx, sy] of [[18, 37], [49, 36], [27, 43], [41, 44], [34, 48]]) {
        px(sx, sy, hex("#fff5d9"));
      }
      seg(20, 27, 48, 27, WAF[4]);
    }, K);

    // ふわっと揺れる生クリームのホイップ山
    part(() => {
      const sw = Math.round(Math.sin(t * Math.PI * 2) * 1.1);
      ell(34, 32, 13.5, 6.2, (x, y, nx, ny, z) => pick(CREAM, 0.42 + 0.56 * z - 0.2 * ny, x, y, 0.2));
      ell(34 + Math.round(sw * 0.5), 25, 9.8, 5.2, (x, y, nx, ny, z) => pick(CREAM, 0.46 + 0.54 * z - 0.22 * ny, x, y, 0.2));
      ell(34 + sw, 20, 5.6, 4.2, (x, y, nx, ny, z) => pick(CREAM, 0.52 + 0.48 * z - 0.2 * ny, x, y, 0.18));
      px(34 + sw, 15, CREAM[3]); px(35 + sw, 16, CREAM[3]); px(34 + sw, 16, CREAM[2]);
      seg(28, 31, 31, 27, CREAM[0]); seg(38, 31, 41, 27, CREAM[0]);
      seg(29, 25, 32, 22, CREAM[3]);
    }, hex("#6c627a"));

    // ミント葉2枚（クリームの両外側へ爽やかに添える）
    part(() => {
      ell(15, 33, 5.0, 2.5, (x, y, nx, ny, z) => pick(MINT, 0.3 + 0.65 * z - 0.2 * ny, x, y, 0.15), -0.35);
      seg(12, 34, 18, 32, MINT[0]); px(13, 32, MINT[3]);
    }, K);
    part(() => {
      ell(53, 33, 5.0, 2.5, (x, y, nx, ny, z) => pick(MINT, 0.3 + 0.62 * z - 0.2 * ny, x, y, 0.15), 0.35);
      seg(50, 32, 56, 34, MINT[0]); px(53, 32, MINT[3]);
    }, K);

    // 真っ赤ないちご3粒（中央主役＋左右に添えて華やか！）
    const sb = Math.round(Math.sin(t * Math.PI * 2) * 0.8);
    strawberry(22, 34, 5, -0.25);
    strawberry(46, 34, 5, 0.25);
    strawberry(34 + sb, 28, 6, 0.05);

    // 苺＆クリームの上を走る微細なツヤ変化
    const gx = 18 + (f % 32);
    if (gx >= 18 && gx <= 48) {
      const i = 28 * N + gx;
      if (main[i] === WAF[2] || main[i] === WAF[3]) main[i] = WAF[4];
    }

    // 苺のキラキラ光沢アニメ
    sparkle(31, 25, f, 4);
    sparkle(20, 31, f, 20);
    sparkle(48, 31, f, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_strawberry_waffle_16bit;
},
function(){
const food_choco_muffin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const CUP = ["#9e7e63", "#c9a887", "#e8cfa9", "#fff0d6"].map(hex);
  const STRIPE = ["#783b2a", "#a6553d"].map(hex);
  const COCOA = ["#2d1614", "#47231e", "#69362b", "#8f4e3c", "#b57259"].map(hex);
  const CHOC = ["#1a0b0d", "#331718", "#5c2e26", "#945642", "#e8c8ba"].map(hex);
  const SUGAR = ["#dbd5e6", "#f2eff7", "#ffffff"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let n = (x * 1973 + y * 9277) ^ 0x9e3779b9;
    n = Math.imul(n ^ (n >>> 15), 2246822519);
    return ((n ^ (n >>> 13)) >>> 0) / 4294967295;
  }
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function chocoCube(ox, oy, sz, shine) {
    part(() => {
      // 上面（くっきり角張った板チョコ面）
      poly([[ox, oy + 1], [ox + sz, oy], [ox + sz + 2, oy + 2], [ox + 2, oy + 3]], CHOC[3]);
      // 左側面・右側面
      poly([[ox, oy + 1], [ox + 2, oy + 3], [ox + 2, oy + sz + 1], [ox, oy + sz - 1]], CHOC[2]);
      poly([[ox + 2, oy + 3], [ox + sz + 2, oy + 2], [ox + sz + 2, oy + sz], [ox + 2, oy + sz + 1]], CHOC[1]);
      // エッジ＆ツヤ光沢
      seg(ox, oy + 1, ox + sz, oy, shine ? hex("#ffffff") : CHOC[4]);
      px(ox + 1, oy + 1, shine ? hex("#ffffff") : CHOC[4]);
      px(ox + 2, oy + 2, CHOC[4]);
    }, CHOC[0]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a1929c");
    const coreC = hex("#fff8fa");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 14 + 14) % 14;
      if (phase >= 9) continue;
      const sx = Math.round(cx + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.9) * (1.2 + k * 0.08));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const bounce = Math.sin(t * Math.PI * 2);
    const dy = Math.round(bounce * 1.1);
    const sx = Math.round(-bounce * 0.8);

    // クラフト紙のひだカップ（下側・温かみのあるストライプ模様）
    part(() => {
      for (let y = 39; y <= 60; y++) {
        const v = (y - 39) / 21;
        const hw = Math.round(21.5 - v * 5.2);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const pleat = Math.sin(nx * 16) * 0.14;
          const isStripe = Math.sin(nx * 16) > 0.4;
          const shade = 0.35 + 0.55 * Math.cos((nx + 0.35) * 1.1) - 0.14 * v + pleat;
          px(x, y, isStripe ? pick(STRIPE, shade, x, y, 0.2) : pick(CUP, shade, x, y, 0.2));
        }
      }
      // ギザギザの上端ペーパー
      for (let i = 0; i < 8; i++) {
        const px0 = 15 + i * 5;
        seg(px0, 38, px0 + 2, 41, CUP[3]);
      }
      // 底の丸みエッジ
      seg(18, 60, 50, 60, CUP[0]);
    }, K);

    // こんもり焼き立ての濃いココア色ドーム（ふっくら弾む！）
    part(() => {
      ell(34, 32 + dy, 23 + sx, 16 - dy * 0.5, (x, y, nx, ny, z) => {
        const crumb = (hash(x, y) - 0.5) * 0.26;
        const l = 0.22 + 0.72 * Math.max(0, -0.38 * nx - 0.58 * ny + 0.65 * z) + crumb;
        return pick(COCOA, l, x, y, 0.26);
      });
      // ふっくらマフィンのきのこ縁（カップからはみ出る豊かな丸み）
      ell(34, 39 + dy, 23.5 + sx, 5.2, (x, y, nx, ny, z) => {
        const l = 0.18 + 0.62 * z - 0.2 * ny + (hash(x, y) - 0.5) * 0.2;
        return pick(COCOA, l, x, y, 0.24);
      });
      // 焼き立て特有のひび割れ模様（中からしっとり濃い生地）
      seg(24, 24 + dy, 31, 20 + dy, COCOA[0]);
      seg(31, 20 + dy, 39, 23 + dy, COCOA[0]);
      seg(39, 23 + dy, 45, 29 + dy, COCOA[0]);
      seg(31, 21 + dy, 30, 29 + dy, COCOA[0]);
      seg(32, 21 + dy, 31, 28 + dy, COCOA[4]);
      // 外周のサクッとハイライト
      ell(24, 26 + dy, 4, 2.2, COCOA[4], -0.45);
    }, K);

    // ゴロゴロ乗った角切りチョコチャンク（つやつや光る！）
    chocoCube(21, 27 + dy, 4, (f % 24) < 6);
    chocoCube(31, 17 + dy, 5, ((f + 8) % 24) < 6);
    chocoCube(41, 25 + dy, 4, ((f + 16) % 24) < 6);
    chocoCube(28, 32 + dy, 4, false);
    chocoCube(38, 33 + dy, 4, false);

    // ふんわり振りかけられた粉砂糖ドット
    for (const [qx, qy] of [
      [25, 21], [29, 22], [36, 19], [40, 21], [44, 23],
      [20, 31], [26, 29], [34, 25], [39, 29], [46, 30],
      [23, 35], [31, 36], [37, 35], [43, 36], [33, 28]
    ]) {
      const y = qy + dy;
      if (y >= 4 && y < N - 4) {
        main[y * N + qx] = SUGAR[(qx + qy) % 3 === 0 ? 2 : 1];
        if ((qx * 3 + qy) % 5 === 0) main[y * N + qx + 1] = SUGAR[0];
      }
    }

    // ほんのり温かな焼き立て湯気
    steam(26, 14, 9, f, 0);
    steam(41, 15, 9, f + 7, 3);

    // チョコのキラキラ光沢
    const sp = f % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const cx = 33, cy = 18 + dy;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#ffd4c4");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#ffd4c4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_choco_muffin_16bit;
},
function(){
const food_pudding_a_la_mode_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const SILVER = ["#556178", "#8392ad", "#b4c2d9", "#e1eaf5", "#ffffff"].map(hex);
  const PURIN = ["#b87414", "#e3a21e", "#ffd147", "#ffeb85", "#fff9c7"].map(hex);
  const CARAMEL = ["#2e1008", "#591d0e", "#8c3114", "#bd4d1c"].map(hex);
  const CREAM = ["#c4bad1", "#e0d8eb", "#f5f1fa", "#ffffff"].map(hex);
  const CHERRY = ["#7d0b24", "#c91634", "#f73b54", "#ff99a8", "#ffffff"].map(hex);
  const STEM = ["#1e4a22", "#3a8235", "#6bc452"].map(hex);
  const MELON_G = ["#245c26", "#429636", "#7dcf55", "#c2f08d"].map(hex);
  const MELON_R = ["#527834", "#8db05a"].map(hex);
  const MIKAN = ["#b8460e", "#eb7117", "#ffa336", "#ffd97d"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), y = hex("#fff0a8");
    const sp = (x, yy, c) => {
      if (x >= 3 && yy >= 3 && x <= N - 4 && yy <= N - 4) main[yy * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? y : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    // ぷるんぷるん横に揺れるプリン固有の心地よい弾力波形！
    const wob = Math.sin(t * Math.PI * 4) * Math.exp(-0.2) * 1.65;
    const wobInt = Math.round(wob);

    // 銀の足付き皿（台座と細い首）
    part(() => {
      ell(34, 59, 13, 3.6, (x, y, nx) => pick(SILVER, 0.35 + 0.55 * Math.cos((nx + 0.3) * 1.2), x, y, 0.15));
      for (let y = 51; y <= 58; y++) {
        const hw = Math.round(5 + Math.pow((y - 51) / 7, 2) * 4);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(SILVER, 0.32 + 0.62 * Math.cos((nx + 0.35) * 1.2), x, y, 0.15));
        }
      }
      // 台座のピカッ反射
      seg(26, 58, 31, 58, SILVER[4]);
    }, K);

    // 銀の細長ボート皿本体
    part(() => {
      ell(34, 48, 26, 8.2, (x, y, nx, ny) => pick(SILVER, 0.3 + 0.55 * Math.cos((nx + 0.35) * 1.1) - 0.18 * ny, x, y, 0.18));
      ell(34, 44, 27, 8.2, (x, y, nx, ny) => pick(SILVER, 0.72 - 0.2 * ny - 0.18 * nx, x, y, 0.15));
      ell(34, 44, 24.5, 6.4, (x, y, nx, ny) => pick(SILVER, 0.45 + 0.25 * ny - 0.15 * nx, x, y, 0.15));
      seg(10, 48, 22, 52, SILVER[4]);
      seg(45, 51, 57, 46, SILVER[3]);
    }, K);

    // 皿の底に広がる艶やかなカラメル池
    part(() => {
      ell(27, 44, 13.5, 4.4, (x, y, nx, ny, z) => pick(CARAMEL, 0.3 + 0.55 * z - 0.2 * ny, x, y, 0.18));
      seg(17, 44, 24, 43, CARAMEL[3]);
    }, CARAMEL[0]);

    // みずみずしい三日月メロン（右奥に大きく立てかけたカーブカット）
    part(() => {
      for (let x = 35; x <= 57; x++) {
        const u = (x - 46) / 11;
        const yBot = 36 + Math.sqrt(Math.max(0, 1 - u * u)) * 9.5;
        const yTop = 34 + (u * u) * 3.8;
        for (let y = Math.round(yTop); y <= Math.round(yBot); y++) {
          const distFromBot = yBot - y;
          if (distFromBot < 2.3) {
            const net = ((x + y) % 3 === 0) ? MELON_R[1] : MELON_R[0];
            px(x, y, net);
          } else {
            const v = (y - yTop) / (yBot - yTop || 1);
            px(x, y, pick(MELON_G, 0.85 - v * 0.45, x, y, 0.18));
          }
        }
      }
      // 瑞々しい上のカット面の光沢カーブ
      for (let x = 37; x <= 55; x++) {
        const u = (x - 46) / 11;
        const yTop = Math.round(34 + (u * u) * 3.8);
        px(x, yTop, MELON_G[3]);
      }
      px(41, 35, hex("#ebffd1")); px(42, 35, hex("#ebffd1"));
    }, K);

    // 甘酸っぱいみかんの房（右手前）
    for (const [mx, my, rot] of [[44, 43, -0.3], [51, 41, 0.2]]) {
      part(() => {
        ell(mx, my, 4.8, 3.2, (x, y, nx, ny, z) => pick(MIKAN, 0.35 + 0.62 * z - 0.2 * ny, x, y, 0.18), rot);
        px(mx - 2, my - 1, MIKAN[3]); px(mx - 1, my - 1, hex("#fff5c2"));
      }, K);
    }

    // 主役：ぷるんと弾む黄色いカスタードプリン＋たっぷりカラメル！
    part(() => {
      // 台形ドーム本体（上部ほど wob の分だけ横にぷるっとずれる）
      for (let y = 24; y <= 43; y++) {
        const v = (y - 24) / 19;
        const hw = Math.round(9.2 + v * 4.4);
        const shift = Math.round(wob * Math.pow(1 - v, 1.3));
        for (let x = 26 + shift - hw; x <= 26 + shift + hw; x++) {
          const nx = (x - (26 + shift)) / hw;
          // 上の3割に濃厚カラメルソース＆たれ筋
          const drip = 5 + Math.round(Math.sin(nx * 5.2 + 0.6) * 2.8 + Math.cos(nx * 9) * 1.4);
          if (y - 24 < drip) {
            px(x, y, pick(CARAMEL, 0.35 + 0.55 * Math.cos((nx + 0.35) * 1.2), x, y, 0.18));
          } else {
            px(x, y, pick(PURIN, 0.3 + 0.65 * Math.cos((nx + 0.35) * 1.15) - 0.12 * v, x, y, 0.2));
          }
        }
      }
      // プリンの艶ハイライト線（ぷる揺れ連動）
      for (let y = 30; y <= 40; y++) {
        const v = (y - 24) / 19;
        const shift = Math.round(wob * Math.pow(1 - v, 1.3));
        px(20 + shift, y, PURIN[4]);
      }
      px(21 + wobInt, 27, hex("#ffc4a6"));
      px(22 + wobInt, 26, hex("#ffe2cc"));
    }, K);

    // プリンの上の絞り出し生クリーム（ぷる揺れ連動）
    part(() => {
      ell(26 + wobInt, 22, 5.2, 3.6, (x, y, nx, ny, z) => pick(CREAM, 0.45 + 0.52 * z - 0.2 * ny, x, y, 0.18));
      px(24 + wobInt, 20, CREAM[3]);
    }, hex("#6f647d"));

    // 右横の絞りクリームロゼット
    part(() => {
      ell(38, 41, 4.4, 3.8, (x, y, nx, ny, z) => pick(CREAM, 0.45 + 0.52 * z - 0.2 * ny, x, y, 0.18));
      px(38, 36, CREAM[3]); px(37, 37, CREAM[3]);
    }, hex("#6f647d"));

    // 真っ赤なシロップ漬けさくらんぼ＋ピンと伸びた茎（てっぺんで揺れる！）
    part(() => {
      // 緑の茎
      seg(27 + wobInt, 16, 33 + wobInt, 8, STEM[1]);
      seg(28 + wobInt, 16, 34 + wobInt, 8, STEM[0]);
      px(34 + wobInt, 8, STEM[2]);
      // 赤い実
      ell(26 + wobInt, 17, 4.2, 3.8, (x, y, nx, ny, z) => {
        return pick(CHERRY, 0.25 + 0.7 * Math.max(0, -0.4 * nx - 0.5 * ny + 0.7 * z), x, y, 0.18);
      });
      // きらっと光る白い艶点
      px(24 + wobInt, 15, CHERRY[4]); px(25 + wobInt, 15, CHERRY[3]);
    }, K);

    // 喫茶店のレトロな輝き！
    sparkle(16, 26, f, 4);
    sparkle(51, 24, f, 20);
    sparkle(36, 46, f, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pudding_a_la_mode_16bit;
},
function(){
const drink_oolong_tea_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const GLASS = ["#5b708a", "#8fa6bd", "#c9dce8", "#eef7fc", "#ffffff"].map(hex);
  const TEA = ["#3d180a", "#6e2e10", "#a64c17", "#d97a26", "#f7b54a", "#ffe68a"].map(hex);
  const ICE = ["#9c8369", "#ccb599", "#ebd9bc", "#fff6e6", "#ffffff"].map(hex);
  const ICE_TOP = ["#a6c7db", "#d1e9f5", "#effaff", "#ffffff"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function iceCube(cx, cy, sz, rot, pal) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rotPt = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    const p0 = rotPt(-sz, -sz * 0.55);
    const p1 = rotPt(0, -sz * 0.95);
    const p2 = rotPt(sz, -sz * 0.45);
    const p3 = rotPt(0, -sz * 0.05);
    const p4 = rotPt(-sz, sz * 0.55);
    const p5 = rotPt(0, sz * 0.95);
    const p6 = rotPt(sz, sz * 0.55);
    part(() => {
      poly([p0, p1, p2, p3], pal[3]);
      poly([p0, p3, p5, p4], pal[2]);
      poly([p3, p2, p6, p5], pal[1]);
      seg(p0[0], p0[1], p1[0], p1[1], pal[3]);
      seg(p0[0], p0[1], p3[0], p3[1], hex("#ffffff"));
      seg(p3[0], p3[1], p5[0], p5[1], pal[3]);
    }, pal[0]);
  }
  function droplet(cx, cy, big) {
    if (big) {
      px(cx, cy - 1, GLASS[1]);
      px(cx - 1, cy, GLASS[0]); px(cx, cy, GLASS[4]); px(cx + 1, cy, GLASS[2]);
      px(cx - 1, cy + 1, GLASS[1]); px(cx, cy + 1, GLASS[3]); px(cx + 1, cy + 1, GLASS[0]);
      px(cx, cy + 2, GLASS[0]);
    } else {
      px(cx, cy, GLASS[4]); px(cx + 1, cy, GLASS[2]);
      px(cx, cy + 1, GLASS[1]); px(cx + 1, cy + 1, GLASS[0]);
    }
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), b = hex("#c7eeff");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? b : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const bob1 = Math.sin(t * Math.PI * 2) * 1.1;
    const bob2 = Math.sin(t * Math.PI * 2 + 2.1) * 0.9;
    const sway = Math.sin(t * Math.PI * 2 + 1.0) * 0.1;

    // 透明な背の高いタンブラーグラス本体（やや裾窄まり）
    part(() => {
      for (let y = 12; y <= 59; y++) {
        const v = (y - 12) / 47;
        const hw = Math.round(17.5 - v * 3.8);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          // ガラス側面
          const glassRim = Math.abs(nx) > 0.85 ? 0.25 : 0;
          px(x, y, pick(GLASS, 0.45 - 0.15 * nx + glassRim, x, y, 0.18));
        }
      }
      // 重厚な底の透明ガラス溜まり（屈折）
      ell(34, 58, 13.8, 3.8, (x, y, nx, ny) => pick(GLASS, 0.55 - 0.3 * nx + 0.15 * ny, x, y, 0.18));
      ell(34, 55, 13.8, 3.0, (x, y, nx) => pick(GLASS, 0.72 - 0.25 * nx, x, y, 0.15));
      // 後ろ側の口縁楕円
      ell(34, 12, 17.5, 4.8, (x, y, nx, ny) => pick(GLASS, 0.65 - 0.2 * nx - 0.1 * ny, x, y, 0.15));
    }, K);

    // 濃い琥珀色のウーロン茶（透明感・光のグラデーション）
    part(() => {
      for (let y = 18; y <= 54; y++) {
        const v = (y - 12) / 47;
        const hw = Math.round(17.5 - v * 3.8) - 2;
        const lv = (y - 18) / 36;
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          // 下は深い飴色、上と外周は光を通す琥珀ゴールド！
          const rimGlow = Math.abs(nx) > 0.72 ? 0.28 : 0;
          const centerGlow = Math.exp(-nx * nx * 3.5) * (1 - lv) * 0.32;
          const l = 0.66 - 0.48 * lv + rimGlow + centerGlow;
          px(x, y, pick(TEA, l, x, y, 0.24));
        }
      }
      // 液面（琥珀色のツヤのある楕円＋氷で揺れる波）
      ell(34, 18, 14.8, 3.8, (x, y, nx, ny) => {
        const w = Math.sin(nx * 6 - t * Math.PI * 4) * 0.08;
        return pick(TEA, 0.72 - 0.2 * ny + w, x, y, 0.2);
      });
    }, hex("#3d180a"));

    // ウーロン茶の中に沈み、光を通す四角い氷たち
    iceCube(28, 33 + bob2, 5.4, -0.25 - sway, ICE);
    iceCube(40, 40 - bob1 * 0.6, 5.0, 0.32 + sway, ICE);
    iceCube(31, 46 + bob2 * 0.4, 4.6, 0.14 - sway, ICE);

    // 液面にぽっかり浮かぶ透明な氷キューブ（上部が茶色外で青白く透ける！）
    iceCube(29, 20 + bob1, 5.5, -0.18 + sway, ICE_TOP);
    iceCube(39, 21 - bob1, 5.2, 0.24 - sway, ICE_TOP);

    // 液面手前の琥珀メニスカスハイライト線
    seg(20, 19, 31, 21, TEA[5]);
    seg(36, 21, 47, 19, TEA[4]);

    // ガラス表面のシャープな白反射ストリーク（立体感の決め手）
    for (let y = 16; y <= 52; y++) {
      const v = (y - 12) / 47;
      const hw = Math.round(17.5 - v * 3.8);
      const lx = 34 - hw + 3;
      const rx = 34 + hw - 3;
      if (y % 7 !== 0) {
        main[y * N + lx] = GLASS[4];
        main[y * N + lx + 1] = GLASS[3];
      }
      if (y % 5 < 3) main[y * N + rx] = GLASS[2];
    }
    // 手前口縁のキラキラ白線
    ell(34, 12, 17.5, 4.8, (x, y, nx, ny) => {
      if (ny < 0.15) return 0;
      const d = nx * nx + ny * ny;
      if (d < 0.72) return 0;
      return nx < 0.2 ? GLASS[4] : GLASS[2];
    });
    // 重厚な底ガラスの光反射
    seg(22, 57, 30, 58, GLASS[4]);
    seg(37, 58, 44, 57, GLASS[2]);

    // キンキンに冷えた水滴（1つがゆっくりツーッと滑り落ちる！）
    const slideY = 26 + ((f >> 1) % 24);
    droplet(23, 28, true);
    droplet(43, 33, true);
    droplet(27, 43, false);
    droplet(39, 49, false);
    droplet(42, slideY, false);

    // 水滴＆氷のきらめき
    sparkle(22, 26, f, 6);
    sparkle(41, 18, f, 22);
    sparkle(43, 32, f, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_oolong_tea_16bit;
},
function(){
const drink_green_tea_iced_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const GLASS = ["#5e7d87", "#95b8bf", "#cde6e8", "#f0fcfa", "#ffffff"].map(hex);
  const TEA = ["#0e3d26", "#166b3a", "#26a14f", "#52d169", "#9cf28c", "#d9ffbd"].map(hex);
  const ICE_IN = ["#42946d", "#78cc99", "#b8f0c8", "#e8ffec", "#ffffff"].map(hex);
  const ICE_TOP = ["#91c9c7", "#c4ebe8", "#e8fffc", "#ffffff"].map(hex);
  const LEAF = ["#174727", "#2b7338"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function iceCube(cx, cy, sz, rot, pal) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rp = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    const p0 = rp(-sz, -sz * 0.55), p1 = rp(0, -sz * 0.95), p2 = rp(sz, -sz * 0.45), p3 = rp(0, -sz * 0.05);
    const p4 = rp(-sz, sz * 0.55), p5 = rp(0, sz * 0.95), p6 = rp(sz, sz * 0.55);
    part(() => {
      poly([p0, p1, p2, p3], pal[3]);
      poly([p0, p3, p5, p4], pal[2]);
      poly([p3, p2, p6, p5], pal[1]);
      seg(p0[0], p0[1], p3[0], p3[1], hex("#ffffff"));
      seg(p3[0], p3[1], p5[0], p5[1], pal[3]);
    }, pal[0]);
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), g = hex("#b8ffdb");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? g : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const bob = Math.sin(t * Math.PI * 2) * 1.1;
    const sway = Math.sin(t * Math.PI * 2 + 1.2) * 0.09;

    // 涼しげな和の竹コースター（薄緑の丸い敷物）
    part(() => {
      ell(34, 57, 23, 5.2, (x, y, nx, ny) => {
        const ring = (nx * nx + ny * ny > 0.72) ? -0.18 : 0.05;
        const slat = ((x + 2) % 4 === 0) ? -0.12 : 0;
        return pick(["#5e472c", "#8f6f42", "#c49e66", "#e6c68a"].map(hex), 0.55 - 0.15 * nx + ring + slat, x, y, 0.16);
      });
    }, K);

    // ぽってり丸みのある涼しげな冷茶ガラスコップ
    part(() => {
      for (let y = 18; y <= 56; y++) {
        const v = (y - 18) / 38;
        const hw = Math.round(18.5 + Math.sin(v * Math.PI * 0.85) * 2.5 - v * 3.8);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const rim = Math.abs(nx) > 0.86 ? 0.25 : 0;
          px(x, y, pick(GLASS, 0.5 - 0.15 * nx + rim, x, y, 0.18));
        }
      }
      ell(34, 55, 14.5, 4.0, (x, y, nx) => pick(GLASS, 0.6 - 0.25 * nx, x, y, 0.15));
      ell(34, 18, 18.5, 5.5, (x, y, nx, ny) => pick(GLASS, 0.72 - 0.2 * nx - 0.1 * ny, x, y, 0.15));
    }, K);

    // 澄んだエメラルドグリーンの冷茶（光を透かすみずみずしいグラデ）
    part(() => {
      for (let y = 24; y <= 52; y++) {
        const v = (y - 18) / 38;
        const hw = Math.round(18.5 + Math.sin(v * Math.PI * 0.85) * 2.5 - v * 3.8) - 2;
        const lv = (y - 24) / 28;
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const glow = Math.exp(-nx * nx * 2.8) * (1 - lv * 0.8) * 0.34;
          const edge = Math.abs(nx) > 0.76 ? 0.22 : 0;
          const l = 0.65 - 0.45 * lv + glow + edge;
          px(x, y, pick(TEA, l, x, y, 0.22));
        }
      }
      // 茶面（鮮やかなエメラルドのツヤ波）
      ell(34, 24, 17.2, 4.6, (x, y, nx, ny) => {
        const wave = Math.sin(nx * 6 - t * Math.PI * 4) * 0.1;
        return pick(TEA, 0.75 - 0.18 * ny + wave, x, y, 0.2);
      });
      // 底にふわりと沈んだお茶っ葉の繊細な粒
      for (const [lx, ly] of [[25, 48], [28, 50], [34, 51], [41, 49], [37, 48], [31, 49]]) {
        px(lx, ly, LEAF[0]); px(lx + 1, ly, LEAF[1]);
      }
    }, hex("#0d331f"));

    // 緑茶の中にきらめく氷キューブ
    iceCube(27, 36 - bob * 0.7, 5.2, -0.22 + sway, ICE_IN);
    iceCube(41, 42 + bob * 0.5, 5.0, 0.28 - sway, ICE_IN);

    // 表面にぷかりと浮かぶ氷
    iceCube(28, 25 + bob, 5.6, -0.15 + sway, ICE_TOP);
    iceCube(40, 26 - bob, 5.4, 0.22 - sway, ICE_TOP);

    // 手前の茶面きらめきエッジ
    seg(19, 26, 30, 28, TEA[5]);
    seg(36, 28, 49, 26, TEA[4]);

    // ガラス表面の丸みに沿った斜めホワイト光沢＋水滴
    for (let y = 22; y <= 50; y++) {
      const v = (y - 18) / 38;
      const hw = Math.round(18.5 + Math.sin(v * Math.PI * 0.85) * 2.5 - v * 3.8);
      const lx = 34 - hw + 3;
      if (y % 6 !== 0) {
        main[y * N + lx] = GLASS[4];
        main[y * N + lx + 1] = GLASS[3];
      }
    }
    // 手前口縁のクリア白線
    ell(34, 18, 18.5, 5.5, (x, y, nx, ny) => {
      if (ny < 0.1 || nx * nx + ny * ny < 0.74) return 0;
      return nx < 0.25 ? GLASS[4] : GLASS[2];
    });
    // 水滴キラリ
    for (const [dx, dy] of [[24, 32], [45, 34], [26, 44], [42, 46]]) {
      main[dy * N + dx] = GLASS[4];
      main[dy * N + dx + 1] = GLASS[2];
      main[(dy + 1) * N + dx] = GLASS[1];
    }

    // 氷と茶面の清らかなきらめき
    sparkle(38, 22, f, 6);
    sparkle(23, 30, f, 20);
    sparkle(44, 33, f, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_green_tea_iced_16bit;
},
function(){
const drink_milk_tea_cup_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const PORC = ["#b8a9b3", "#dcd1d9", "#f2ebf0", "#ffffff"].map(hex);
  const GOLD = ["#8f5e16", "#cf9929", "#f5cf5b", "#fff2a8"].map(hex);
  const ROSE = ["#b83254", "#eb5c7f", "#ffa8bd"].map(hex);
  const LEAF = ["#285e32", "#479c4c", "#82d46e"].map(hex);
  const TEA = ["#7d4e2d", "#ad7244", "#d19b69", "#ebd0ab", "#fff2de"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function flower(cx, cy) {
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      ell(cx + dx, cy + dy, 1.8, 1.6, ROSE[1]);
    }
    px(cx - 2, cy - 1, ROSE[2]); px(cx, cy - 2, ROSE[2]);
    px(cx, cy, GOLD[2]); px(cx + 1, cy, GOLD[1]);
    px(cx - 4, cy + 1, LEAF[1]); px(cx - 5, cy + 2, LEAF[0]);
    px(cx + 4, cy + 1, LEAF[1]); px(cx + 5, cy, LEAF[2]);
  }
  function steam(cx, baseY, h, f, seed) {
    const edgeC = hex("#a89fb0");
    const coreC = hex("#ffffff");
    const pts = [];
    for (let k = 0; k < h; k++) {
      const phase = ((k - Math.floor(f * 0.5) + seed * 5) % 15 + 15) % 15;
      if (phase >= 10) continue;
      const sx = Math.round(cx + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 1.9) * (1.8 + k * 0.1));
      const sy = Math.round(baseY - k);
      if (sx < 4 || sx > N - 5 || sy < 4 || sy > N - 5) continue;
      pts.push([sx, sy]);
      if (k < h - 3) pts.push([sx + 1, sy]);
    }
    for (const [x, y] of pts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const i = (y + dy) * N + (x + dx);
        if (!main[i]) main[i] = edgeC;
      }
    }
    for (const [x, y] of pts) main[y * N + x] = coreC;
  }

  function drawScene(f) {
    const t = f / 48;
    const sh = Math.sin(t * Math.PI * 2);

    // 上品な花柄ソーサー（金縁ライン付き）
    part(() => {
      ell(33, 52, 26, 8.8, (x, y, nx, ny) => pick(PORC, 0.35 - 0.15 * ny, x, y, 0.15));
      ell(33, 49, 26, 8.8, (x, y, nx, ny) => pick(PORC, 0.85 - 0.2 * ny - 0.1 * nx, x, y, 0.18));
      ell(33, 49, 24.4, 7.6, (x, y, nx, ny) => {
        const d = nx * nx + ny * ny;
        return d > 0.86 ? pick(GOLD, 0.65 - 0.3 * nx, x, y, 0.1) : 0;
      });
      ell(33, 49, 22.8, 6.8, (x, y, nx, ny) => pick(PORC, 0.68 - 0.15 * ny, x, y, 0.15));
      // カップが落とす柔らかい影
      ell(31, 49, 13, 3.8, PORC[0]);
      // 小花柄のアクセント
      px(14, 51, ROSE[1]); px(15, 51, ROSE[2]); px(12, 51, LEAF[1]);
    }, K);

    // ソーサーに添えたゴールドのティースプーン
    part(() => {
      seg(36, 51, 52, 54, GOLD[1]);
      seg(36, 50, 52, 53, GOLD[2]);
      ell(53, 54, 3.2, 1.8, (x, y, nx, ny, z) => pick(GOLD, 0.4 + 0.55 * z, x, y, 0.12), 0.15);
      px(52, 53, GOLD[3]);
    }, hex("#66420e"));

    // 優美なループの金縁取っ手
    part(() => {
      for (let a = -1.25; a <= 1.25; a += 0.08) {
        const hx = Math.round(47 + Math.cos(a) * 8.2);
        const hy = Math.round(37 + Math.sin(a) * 8.0);
        ell(hx, hy, 2.0, 2.0, (x, y, nx, ny, z) => pick(GOLD, 0.35 + 0.6 * z - 0.2 * ny, x, y, 0.1));
      }
    }, K);

    // 白い磁器のティーカップ本体
    part(() => {
      for (let y = 27; y <= 49; y++) {
        const v = (y - 27) / 22;
        const hw = Math.round(18.5 * Math.sqrt(Math.max(0.26, 1 - v * v * 0.72)));
        for (let x = 31 - hw; x <= 31 + hw; x++) {
          const nx = (x - 31) / hw;
          px(x, y, pick(PORC, 0.32 + 0.64 * Math.cos((nx + 0.35) * 1.1) - 0.1 * v, x, y, 0.18));
        }
      }
      // 華やかな小花模様
      flower(25, 39);
      flower(38, 39);
      // 艶ハイライト線
      for (let y = 32; y <= 45; y++) px(17 + Math.floor((y - 32) / 6), y, PORC[3]);
      // 上の金縁リム
      ell(31, 27, 19, 8.2, (x, y, nx, ny) => pick(GOLD, 0.62 - 0.28 * nx - 0.15 * ny, x, y, 0.12));
      ell(31, 27, 17.4, 7.0, (x, y, nx, ny) => pick(PORC, 0.85 - 0.18 * nx, x, y, 0.12));
    }, K);

    // 優しい茶色のホットミルクティー（表面がふんわり揺れて光る）
    part(() => {
      ell(31, 28, 16.2, 6.0, (x, y, nx, ny) => {
        const swirl = Math.sin(Math.sqrt(nx * nx + ny * ny) * 9 - t * Math.PI * 2) * 0.1;
        const rim = (nx * nx + ny * ny > 0.74) ? 0.15 : 0;
        return pick(TEA, 0.56 - 0.18 * ny - 0.1 * nx + swirl + rim, x, y, 0.2);
      });
      // ミルクのふわりとした白艶ハイライト
      const ox = Math.round(sh * 1.5);
      seg(21 + ox, 26, 28 + ox, 25, TEA[4]);
      px(30 + ox, 25, hex("#ffffff"));
      seg(34 - ox, 30, 41 - ox, 29, TEA[3]);
    }, hex("#59331c"));

    // 柔らか〜く立ち昇る純白の湯気（3本）
    steam(23, 21, 14, f, 0);
    steam(31, 19, 15, f + 5, 2);
    steam(39, 21, 13, f + 10, 4);

    // 茶面と金縁のきらめき
    const sp = (f + 8) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const cx = 24, cy = 26;
      main[cy * N + cx] = hex("#ffffff");
      for (let k = 1; k <= r; k++) {
        main[cy * N + (cx - k)] = main[cy * N + (cx + k)] = hex("#fff2bf");
        main[(cy - k) * N + cx] = main[(cy + k) * N + cx] = hex("#fff2bf");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_milk_tea_cup_16bit;
},
function(){
const drink_iced_milk_tea_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const GLASS = ["#5e6e82", "#94a6bd", "#c9daeb", "#eef6fc", "#ffffff"].map(hex);
  const TEA = ["#4d2111", "#853d1c", "#bd632a", "#e08c45"].map(hex);
  const MILK = ["#bfac99", "#dfd2c0", "#f5ede1", "#fffcf5"].map(hex);
  const ICE_TOP = ["#a3c4db", "#d1e8f5", "#effaff", "#ffffff"].map(hex);
  const ICE_IN = ["#9c765c", "#c9a585", "#ebd4bc", "#fff5eb"].map(hex);
  const STRAW_R = ["#9e1f2c", "#e0404d", "#ff878f"].map(hex);
  const STRAW_W = ["#cfc6c2", "#ede8e6", "#ffffff"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function iceCube(cx, cy, sz, rot, pal) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rp = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    const p0 = rp(-sz, -sz * 0.55), p1 = rp(0, -sz * 0.95), p2 = rp(sz, -sz * 0.45), p3 = rp(0, -sz * 0.05);
    const p4 = rp(-sz, sz * 0.55), p5 = rp(0, sz * 0.95), p6 = rp(sz, sz * 0.55);
    part(() => {
      poly([p0, p1, p2, p3], pal[3]);
      poly([p0, p3, p5, p4], pal[2]);
      poly([p3, p2, p6, p5], pal[1]);
      seg(p0[0], p0[1], p3[0], p3[1], hex("#ffffff"));
    }, pal[0]);
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), g = hex("#ffe8cc");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? g : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const bob = Math.sin(t * Math.PI * 2) * 0.9;
    const sway = Math.sin(t * Math.PI * 2 + 0.8) * 0.08;

    // 後ろのストロー（斜めに飛び出るカフェの紅白ストライプ）
    part(() => {
      for (let y = 7; y <= 24; y++) {
        const cx = Math.round(44 - (y - 7) * 0.38);
        for (let dx = -2; dx <= 2; dx++) {
          const isRed = (((y + dx * 2) >> 1) & 1) === 0;
          const ramp = isRed ? STRAW_R : STRAW_W;
          px(cx + dx, y, ramp[dx < 0 ? 2 : dx > 1 ? 0 : 1]);
        }
      }
      ell(44, 7, 2.5, 1.2, STRAW_R[0]);
    }, K);

    // 背の高いカフェハイボールグラス
    part(() => {
      for (let y = 20; y <= 60; y++) {
        const v = (y - 20) / 40;
        const hw = Math.round(15.5 - v * 2.2);
        for (let x = 33 - hw; x <= 33 + hw; x++) {
          const nx = (x - 33) / hw;
          px(x, y, pick(GLASS, 0.5 - 0.15 * nx + (Math.abs(nx) > 0.84 ? 0.25 : 0), x, y, 0.18));
        }
      }
      ell(33, 59, 13.5, 3.4, (x, y, nx) => pick(GLASS, 0.55 - 0.28 * nx, x, y, 0.15));
      ell(33, 20, 15.5, 4.2, (x, y, nx, ny) => pick(GLASS, 0.72 - 0.18 * nx - 0.1 * ny, x, y, 0.15));
    }, K);

    // 紅茶とミルクが美しくマーブル状に混ざり合う層！
    part(() => {
      for (let y = 25; y <= 55; y++) {
        const v = (y - 20) / 40;
        const hw = Math.round(15.5 - v * 2.2) - 2;
        const lv = (y - 25) / 30;
        for (let x = 33 - hw; x <= 33 + hw; x++) {
          const nx = (x - 33) / hw;
          // ミルクと紅茶のうねるグラデーション境界
          const swirl = Math.sin(nx * 4.5 + lv * 7 - t * Math.PI * 2) * 0.22 + Math.cos(lv * 10 - nx * 3) * 0.1;
          const mix = lv + swirl;
          if (mix > 0.55) {
            px(x, y, pick(MILK, 0.78 - 0.22 * Math.abs(nx) - (lv - 0.5) * 0.28, x, y, 0.28));
          } else {
            px(x, y, pick(TEA, 0.72 - mix * 0.55 + Math.exp(-nx * nx * 2) * 0.18, x, y, 0.28));
          }
        }
      }
      // 液面（紅茶のツヤ）
      ell(33, 25, 13.4, 3.4, (x, y, nx, ny) => pick(TEA, 0.75 - 0.2 * ny, x, y, 0.18));
    }, hex("#4d2111"));

    // グラスの中のストロー透け影
    for (let y = 25; y <= 53; y++) {
      const cx = Math.round(37 - (y - 25) * 0.25);
      const isRed = (((y + 1) >> 1) & 1) === 0;
      px(cx, y, isRed ? hex("#c97d70") : hex("#f2e4d8"));
      px(cx + 1, y, isRed ? hex("#a85c52") : hex("#d9c8ba"));
    }

    // グラスの中の氷キューブ
    iceCube(28, 39 - bob * 0.5, 4.8, -0.22 + sway, ICE_IN);
    iceCube(37, 46 + bob * 0.4, 4.4, 0.28 - sway, ICE_IN);
    // 上に浮かぶ透明氷
    iceCube(28, 26 + bob, 4.8, -0.15 + sway, ICE_TOP);
    iceCube(37, 27 - bob, 4.4, 0.22 - sway, ICE_TOP);

    // ガラス表面の垂直白ハイライト＋水滴
    for (let y = 23; y <= 53; y++) {
      const v = (y - 20) / 40;
      const hw = Math.round(15.5 - v * 2.2);
      const lx = 33 - hw + 2;
      if (y % 6 !== 0) {
        main[y * N + lx] = GLASS[4];
        main[y * N + lx + 1] = GLASS[3];
      }
    }
    // 手前口縁
    ell(33, 20, 15.5, 4.2, (x, y, nx, ny) => {
      if (ny < 0.1 || nx * nx + ny * ny < 0.72) return 0;
      return nx < 0.25 ? GLASS[4] : GLASS[2];
    });
    // キラキラ結露水滴
    for (const [dx, dy] of [[24, 34], [41, 37], [26, 48], [39, 51], [43, 30]]) {
      main[dy * N + dx] = GLASS[4];
      main[dy * N + dx + 1] = GLASS[2];
      main[(dy + 1) * N + dx] = GLASS[1];
    }

    // 氷と水滴のきらめき
    sparkle(22, 33, f, 4);
    sparkle(38, 23, f, 20);
    sparkle(42, 36, f, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_milk_tea_16bit;
},
function(){
const drink_cocoa_iced_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const outBuf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const colCache = {};
  function hex(h) {
    let v = colCache[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    colCache[h] = v;
    return v;
  }

  const K = hex("#251728");
  const GLASS = ["#617287", "#9bb0c7", "#d3e3f0", "#f2f8fc", "#ffffff"].map(hex);
  const COCOA = ["#2d130f", "#4f2119", "#753526", "#a1503a", "#c97659"].map(hex);
  const ICE = ["#6e4b45", "#a37b73", "#d4b4ab", "#f2e1dc"].map(hex);
  const CREAM = ["#bfb4cc", "#dfd6e8", "#f4effa", "#ffffff"].map(hex);
  const POWDER = ["#421d14", "#6e3222", "#994b34"].map(hex);
  const DRIZZLE = ["#210c0a", "#3d1812", "#612a1e"].map(hex);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof fn === "number") px(x, y, fn);
        else px(x, y, fn(x, y, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999, lx = 999, rx = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0];
      if (q[0] > rx) rx = q[0];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "number" ? fn : fn(x, y, (x - lx) / (rx - lx || 1), (y - lo) / (hi - lo || 1)));
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), x1 = Math.min(N - 3, bx1 + 1);
    const y0 = Math.max(2, by0 - 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      temp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function iceCube(cx, cy, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const rp = (x, y) => [cx + x * ca - y * sa, cy + x * sa + y * ca];
    const p0 = rp(-sz, -sz * 0.55), p1 = rp(0, -sz * 0.95), p2 = rp(sz, -sz * 0.45), p3 = rp(0, -sz * 0.05);
    const p4 = rp(-sz, sz * 0.55), p5 = rp(0, sz * 0.95), p6 = rp(sz, sz * 0.55);
    part(() => {
      poly([p0, p1, p2, p3], ICE[3]);
      poly([p0, p3, p5, p4], ICE[2]);
      poly([p3, p2, p6, p5], ICE[1]);
      seg(p0[0], p0[1], p3[0], p3[1], hex("#ffffff"));
    }, ICE[0]);
  }
  function sparkle(cx, cy, f, at) {
    const t = (f - at + 48) % 48;
    if (t >= 8) return;
    const r = [0, 1, 2, 3, 2, 1, 1, 0][t];
    const w = hex("#ffffff"), p = hex("#ffe0d6");
    const sp = (x, y, c) => {
      if (x >= 3 && y >= 3 && x <= N - 4 && y <= N - 4) main[y * N + x] = c;
    };
    sp(cx, cy, w);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? p : w;
      sp(cx - k, cy, c); sp(cx + k, cy, c); sp(cx, cy - k, c); sp(cx, cy + k, c);
    }
  }

  function drawScene(f) {
    const t = f / 48;
    const bob = Math.sin(t * Math.PI * 2) * 1.0;
    const sway = Math.sin(t * Math.PI * 2 + 1.0) * 0.8;

    // 結露した透明ガラスコップ本体
    part(() => {
      for (let y = 26; y <= 59; y++) {
        const v = (y - 26) / 33;
        const hw = Math.round(18 - v * 3.2);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          px(x, y, pick(GLASS, 0.52 - 0.15 * nx + (Math.abs(nx) > 0.84 ? 0.25 : 0), x, y, 0.18));
        }
      }
      ell(34, 58, 14.8, 3.8, (x, y, nx) => pick(GLASS, 0.6 - 0.26 * nx, x, y, 0.15));
      ell(34, 26, 18, 4.8, (x, y, nx, ny) => pick(GLASS, 0.72 - 0.18 * nx - 0.1 * ny, x, y, 0.15));
    }, K);

    // 濃厚なチョコ色のアイスココア
    part(() => {
      for (let y = 29; y <= 55; y++) {
        const v = (y - 26) / 33;
        const hw = Math.round(18 - v * 3.2) - 2;
        const lv = (y - 29) / 26;
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const nx = (x - 34) / hw;
          const frost = ((x * 5 + y * 9) % 17 === 0) ? 0.22 : 0;
          const center = Math.exp(-nx * nx * 2.5) * (1 - lv * 0.7) * 0.28;
          px(x, y, pick(COCOA, 0.52 - 0.34 * lv + center + frost, x, y, 0.22));
        }
      }
      // 液面のうっすら光沢
      ell(34, 29, 15.6, 3.8, (x, y, nx, ny) => pick(COCOA, 0.62 - 0.2 * ny, x, y, 0.18));
    }, hex("#240e0b"));

    // ココアの中に透けてゆれる四角い氷キューブ
    iceCube(27, 39 + bob, 4.9, -0.22 + sway * 0.08);
    iceCube(41, 45 - bob * 0.7, 4.8, 0.28 - sway * 0.08);
    iceCube(34, 34 - bob * 0.4, 4.4, 0.12 + sway * 0.06);

    // グラス表面の白いひんやり結露＆反射ストリーク
    for (let y = 28; y <= 54; y++) {
      const v = (y - 26) / 33;
      const hw = Math.round(18 - v * 3.2);
      const lx = 34 - hw + 2;
      if (y % 6 !== 0) {
        main[y * N + lx] = GLASS[4];
        main[y * N + lx + 1] = GLASS[3];
      }
    }
    // 结露の細かい水滴粒
    for (const [dx, dy] of [[24, 36], [44, 39], [28, 49], [40, 50], [45, 33], [22, 43]]) {
      main[dy * N + dx] = GLASS[4];
      main[dy * N + dx + 1] = GLASS[2];
      main[(dy + 1) * N + dx] = GLASS[1];
    }

    // たっぷり盛り上がったふわふわホイップクリーム（艶波＆ソフト揺れ！）
    part(() => {
      ell(34, 25, 16.2, 6.2, (x, y, nx, ny, z) => pick(CREAM, 0.42 + 0.56 * z - 0.18 * ny, x, y, 0.2));
      ell(34 + sway * 0.4, 19, 12.2, 5.2, (x, y, nx, ny, z) => pick(CREAM, 0.46 + 0.54 * z - 0.2 * ny, x, y, 0.2));
      ell(34 + sway * 0.8, 13, 7.6, 4.5, (x, y, nx, ny, z) => pick(CREAM, 0.52 + 0.48 * z - 0.2 * ny, x, y, 0.18));
      // くるんと巻いた可愛いホイップ頂点
      px(34 + Math.round(sway), 7, CREAM[3]);
      px(35 + Math.round(sway), 8, CREAM[3]);
      px(33 + Math.round(sway), 8, CREAM[2]);
      // クリームのひだ影
      seg(24, 26, 29, 21, CREAM[0]);
      seg(39, 26, 43, 22, CREAM[0]);
      seg(28, 19, 32, 15, CREAM[0]);
      // 艶やかな白ハイライト
      seg(24, 22, 27, 19, CREAM[3]);
      seg(28, 14, 31, 11, hex("#ffffff"));
      // チョコソースのくっきり可愛いドリップ線
      for (let x = 23; x <= 44; x++) {
        const wy = Math.round(23 + Math.sin((x - 23) * 0.45) * 1.4);
        px(x, wy, DRIZZLE[1]); px(x, wy + 1, DRIZZLE[0]);
      }
      for (let x = 27; x <= 39; x++) {
        const wy = Math.round(14 + Math.cos((x - 27) * 0.52) * 1.2);
        px(x, wy, DRIZZLE[1]); px(x, wy + 1, DRIZZLE[0]);
      }
      px(26, 22, DRIZZLE[2]); px(35, 23, DRIZZLE[2]); px(31, 13, DRIZZLE[2]);
    }, hex("#66566e"));

    // ホイップにふんわり振りかけられたココアパウダー
    for (const [qx, qy] of [
      [27, 19], [31, 17], [36, 15], [39, 18], [43, 22],
      [22, 24], [30, 23], [35, 21], [41, 25], [26, 26],
      [33, 12], [36, 11], [31, 14], [38, 14], [29, 26]
    ]) {
      const y = qy;
      const sx = qx + Math.round(sway * (qy < 20 ? 0.5 : 0.2));
      if (y >= 4 && y < N - 4 && sx >= 4 && sx < N - 4) {
        main[y * N + sx] = POWDER[(qx + qy) % 3];
      }
    }

    // ホイップと結露のきらめき
    sparkle(25, 17, f, 6);
    sparkle(42, 20, f, 22);
    sparkle(23, 35, f, 36);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    for (let i = 0; i < N * N; i++) outBuf[i] = main[i];
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cocoa_iced_16bit;
}
]);
