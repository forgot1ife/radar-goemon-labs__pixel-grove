window.pixelBatch("7431-16bit",[
function(){
const enamel_badge_compass_rose_16bit = (() => {
  // 八芒星が輝く七宝羅針盤バッジ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#171426"),
    W: rgb("#ffffff"),
    // 金縁・金属針
    g0: rgb("#5c3a0e"), g1: rgb("#9c6a18"), g2: rgb("#d9a230"),
    g3: rgb("#f5cd58"), g4: rgb("#fff09c"), g5: rgb("#fffbe0"),
    // 七宝の深い紺
    n0: rgb("#0a1433"), n1: rgb("#102252"), n2: rgb("#193473"),
    n3: rgb("#284c96"), n4: rgb("#4270bd"),
    // 七宝の白〜アイボリー
    e0: rgb("#a6b0cc"), e1: rgb("#d4dcf0"), e2: rgb("#eef2fa"), e3: rgb("#fffdf5"),
    // 北向きの赤い差し色（七宝アクセント）
    r0: rgb("#7d1828"), r1: rgb("#cc3242"), r2: rgb("#ff6e6e")
  };
  const GOLD = [C.g0, C.g1, C.g2, C.g3, C.g4, C.g5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function tone(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(x + k, y, k === 0 ? C.W : col);
        px(x, y + k, k === 0 ? C.W : col);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sweep = -30 + (f / 48) * 120;
    main.fill(0);

    const cx = 34, cy = 33.5;

    part(() => {
      // 下側の厚み（バッジの立体感）
      for (let y = 7; y <= 61; y++) {
        for (let x = 7; x <= 61; x++) {
          const d = Math.hypot(x - cx, y - (cy + 2.2));
          if (d <= 26.2 && d >= 18) {
            const ang = Math.atan2(y - cy, x - cx);
            const l = 0.25 + 0.35 * Math.cos(ang - 2.3);
            px(x, y, tone(GOLD, l));
          }
        }
      }
      // 金縁ベゼル外輪（放射状の繊細な刻み模様）
      for (let y = 6; y <= 60; y++) {
        for (let x = 6; x <= 60; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          if (d <= 26.4) {
            const ang = Math.atan2(dy, dx);
            const light = 0.45 - 0.34 * (dx / 26) - 0.38 * (dy / 26);
            if (d > 23.0) {
              // 刻み装飾の金ベゼル
              const notch = Math.sin(ang * 24) > 0.3 ? 0.1 : -0.1;
              const edge = d > 25.3 ? -0.16 : 0;
              px(x, y, tone(GOLD, light + notch + edge));
            } else if (d > 21.7) {
              // 内側の暗い七宝仕切り線
              px(x, y, C.g0);
            } else if (d > 19.6) {
              // 白七宝の目盛りリング
              const tick = Math.abs(Math.sin(ang * 8)) < 0.12;
              const card = Math.abs(Math.sin(ang * 2)) < 0.08;
              if (card) px(x, y, C.g2);
              else if (tick) px(x, y, C.n1);
              else px(x, y, light > 0.45 ? C.e3 : C.e1);
            } else if (d > 18.6) {
              px(x, y, C.g2);
            } else {
              // 深い紺色の七宝盤面
              const radGlow = (1 - d / 19) * 0.28;
              const diag = (x - cx) * 0.78 + (y - cy) * 0.62;
              const gloss = Math.exp(-Math.pow((diag - sweep + 30) / 4.2, 2)) * 0.45;
              const v = 0.15 + radGlow + gloss;
              let col = C.n0;
              if (v > 0.72) col = C.n4;
              else if (v > 0.5) col = C.n3;
              else if (v > 0.28) col = C.n2;
              else if (v > 0.17) col = C.n1;
              // 盤面の同心円金線
              if (Math.abs(d - 14.5) < 0.45) col = C.g1;
              px(x, y, col);
            }
          }
        }
      }

      // 八芒星の4本の斜め小星（NE, SE, SW, NW）
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        const tipX = cx + Math.cos(a) * 14.8, tipY = cy + Math.sin(a) * 14.8;
        const s1X = cx + Math.cos(a - Math.PI / 4) * 3.8, s1Y = cy + Math.sin(a - Math.PI / 4) * 3.8;
        const s2X = cx + Math.cos(a + Math.PI / 4) * 3.8, s2Y = cy + Math.sin(a + Math.PI / 4) * 3.8;
        poly([[cx, cy], [tipX, tipY], [s1X, s1Y]], C.g3);
        poly([[cx, cy], [tipX, tipY], [s2X, s2Y]], C.g1);
      }

      // 八芒星の4本の大星（N, E, S, W）白七宝×濃紺影の立体切子
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 2;
        const tipX = cx + Math.cos(a) * 18.6, tipY = cy + Math.sin(a) * 18.6;
        const s1X = cx + Math.cos(a - Math.PI / 4) * 4.9, s1Y = cy + Math.sin(a - Math.PI / 4) * 4.9;
        const s2X = cx + Math.cos(a + Math.PI / 4) * 4.9, s2Y = cy + Math.sin(a + Math.PI / 4) * 4.9;
        poly([[cx, cy], [tipX, tipY], [s1X, s1Y]], i === 0 ? C.e3 : C.e2);
        poly([[cx, cy], [tipX, tipY], [s2X, s2Y]], C.n3);
        // 繊細な金の仕切り縁
        for (let t = 0; t <= 18; t++) {
          const k = t / 18;
          px(cx + (tipX - cx) * k, cy + (tipY - cy) * k, C.g3);
        }
      }

      // 上下の金飾り（バッジの北の印）
      poly([[cx, cy - 22.8], [cx - 3.2, cy - 19.6], [cx + 3.2, cy - 19.6]], C.r1);
      px(cx - 1, cy - 20.8, C.r2);
      px(cx, cy - 21.8, C.r2);

      // 方位丸玉（E, S, W）
      for (const [bx, by] of [[cx + 21, cy], [cx, cy + 21], [cx - 21, cy]]) {
        px(bx, by, C.g4);
        px(bx + 1, by, C.g1);
        px(bx, by + 1, C.g1);
      }

      // 揺れ動く中央の黄金の羅針盤針（左右に振れる）
      const na = -Math.PI / 2 + Math.sin(ph) * 0.24 + Math.sin(ph * 3) * 0.05;
      const nx = Math.cos(na), ny = Math.sin(na);
      const pxv = -ny, pyv = nx;
      // 北半針（赤みゴールドで強調）
      poly([
        [cx + nx * 16.5, cy + ny * 16.5],
        [cx + pxv * 3.0, cy + pyv * 3.0],
        [cx, cy]
      ], C.r1);
      poly([
        [cx + nx * 16.5, cy + ny * 16.5],
        [cx - pxv * 3.0, cy - pyv * 3.0],
        [cx, cy]
      ], C.g4);
      // 南半針（重厚なアンティーク金）
      poly([
        [cx - nx * 14.5, cy - ny * 14.5],
        [cx + pxv * 2.8, cy + pyv * 2.8],
        [cx, cy]
      ], C.g1);
      poly([
        [cx - nx * 14.5, cy - ny * 14.5],
        [cx - pxv * 2.8, cy - pyv * 2.8],
        [cx, cy]
      ], C.g3);

      // 中央のドーム金鋲ピン
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) {
            px(cx + dx, cy + dy, d < 1.2 ? C.g5 : dx + dy < -0.5 ? C.g4 : dx + dy > 1.5 ? C.g0 : C.g2);
          }
        }
      }
      // 縁の上左の強い光沢アーク
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 1.05 + i * 0.06;
        px(cx + Math.cos(a) * 24.4, cy + Math.sin(a) * 24.4, i < 12 ? C.g5 : C.g4);
      }
    });

    // 八芒星の先端が順番にきらめく
    const active = Math.floor(f / 6) % 8;
    const sub = f % 6;
    const rads = [0, 2, 3, 2, 1, 0][sub];
    if (rads > 0) {
      const a = -Math.PI / 2 + active * Math.PI / 4;
      const len = active % 2 === 0 ? 18.6 : 14.8;
      star(cx + Math.cos(a) * len, cy + Math.sin(a) * len, rads, C.g4);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_badge_compass_rose_16bit;
},
function(){
const harbor_net_mending_loft_16bit = (() => {
  // 漁網が干された港の赤い網小屋 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1f1521"),
    W: rgb("#fffdf2"),
    // 赤い木造板壁
    r0: rgb("#5c181d"), r1: rgb("#852427"), r2: rgb("#b03230"),
    r3: rgb("#d1493f"), r4: rgb("#ea6b59"),
    // 白い窓枠・破風板トリム
    t0: rgb("#b0b8c9"), t1: rgb("#dce3f0"), t2: rgb("#f7f9ff"),
    // 港小屋の暗いスレート屋根
    s0: rgb("#1e2336"), s1: rgb("#2d364f"), s2: rgb("#425070"), s3: rgb("#5d6f96"),
    // 窓ガラス（温かい灯り）
    g0: rgb("#384a6b"), g1: rgb("#f2b644"), g2: rgb("#ffea88"),
    // 桟橋・木枠・扉
    w0: rgb("#3b251b"), w1: rgb("#5c3b28"), w2: rgb("#85573a"), w3: rgb("#b07a52"),
    // 干された緑の漁網
    n0: rgb("#12362d"), n1: rgb("#1b5c46"), n2: rgb("#2a8762"),
    n3: rgb("#4cb581"), n4: rgb("#85deab"),
    // 浮きコルク＆ロープ
    f0: rgb("#b85d22"), f1: rgb("#eb8d3b"), f2: rgb("#ffd180"),
    p0: rgb("#d1b27d"), p1: rgb("#f0dbb2")
  };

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
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.fill(0);

    // 桟橋の土台と杭（下端 y: 53..59）
    part(() => {
      rect(6, 53, 55, 3, C.w2);
      rect(6, 53, 55, 1, C.w3);
      rect(6, 55, 55, 1, C.w0);
      for (let x = 9; x <= 57; x += 6) px(x, 54, C.w1);
      // 下の木杭
      for (const px0 of [10, 22, 34, 46, 56]) {
        rect(px0, 56, 3, 4, C.w1);
        px(px0, 56, C.w2);
        px(px0 + 2, 56, C.w0);
      }
    });

    // 小屋本体（赤い木造2階建て x: 10..39）
    part(() => {
      // 1〜2階 正面切妻の板壁
      poly([[10, 24], [25, 10], [39, 24], [39, 53], [10, 53]], (x, y) => {
        const plank = (x % 3 === 0);
        const shade = x > 32 ? 0 : y < 22 ? 2 : 1;
        if (plank) return shade === 0 ? C.r0 : C.r1;
        if (x < 18 && y < 38) return C.r3;
        return shade === 0 ? C.r1 : C.r2;
      });
      // 白いコーナー縦トリム
      rect(10, 24, 2, 29, C.t1);
      rect(10, 24, 1, 29, C.t2);
      rect(37, 24, 2, 29, C.t0);
      // 1〜2階の間の横帯トリム
      rect(10, 37, 29, 2, C.t1);
      rect(10, 37, 29, 1, C.t2);

      // 切妻屋根（スレート瓦の重なり）
      poly([[6, 25], [25, 8], [43, 25], [40, 26], [25, 12], [9, 26]], (x, y) => {
        const row = y % 3;
        const dx = x - 25;
        if (row === 0) return C.s0;
        return dx < 0 ? (row === 1 ? C.s3 : C.s2) : (row === 1 ? C.s2 : C.s1);
      });
      // 白い破風板エッジ
      for (let i = 0; i <= 16; i++) {
        px(9 + i, 25 - i * 0.85, C.t2);
        px(40 - i, 25 - i * 0.85, C.t1);
      }
      // 軒先の滑車ビーム（綱が揺れる）
      rect(24, 15, 2, 3, C.w1);
      const rsw = Math.sin(ph) * 1.1;
      px(25 + rsw * 0.4, 18, C.p0);
      px(25 + rsw * 0.8, 19, C.p1);
      px(25 + rsw, 20, C.p0);

      // 2階の白い積み出し扉と小窓
      rect(20, 22, 10, 12, C.t2);
      rect(21, 23, 8, 10, C.r1);
      rect(22, 24, 6, 8, C.g1);
      rect(22, 24, 3, 4, C.g2);
      rect(24, 24, 1, 8, C.t2);
      rect(22, 28, 6, 1, C.t2);
      // 1階の木製扉（左）と灯り窓（右）
      rect(14, 41, 9, 12, C.t1);
      rect(15, 42, 7, 11, C.w1);
      rect(15, 42, 7, 1, C.w2);
      rect(18, 42, 1, 11, C.w0);
      px(20, 48, C.g2);
      // 1階窓
      rect(26, 42, 8, 7, C.t2);
      rect(27, 43, 6, 5, C.g1);
      rect(27, 43, 3, 2, C.g2);
      rect(29, 43, 1, 5, C.t1);
      rect(27, 45, 6, 1, C.t1);

      // 小屋脇に巻かれたロープ（左端アクセント）
      rect(7, 49, 4, 4, C.p0);
      px(8, 49, C.p1); px(9, 49, C.p1); px(8, 51, C.w0); px(9, 51, C.w0);
    });

    // 右側の漁網干し木枠（小屋の側面に取り付け）
    part(() => {
      // 上の横木と右の支柱
      rect(39, 26, 19, 2, C.w2);
      rect(39, 26, 19, 1, C.w3);
      rect(56, 26, 2, 27, C.w1);
      rect(56, 26, 1, 27, C.w2);
      // 斜め筋交い
      for (let i = 0; i < 6; i++) px(39 + i, 33 - i, C.w0);
    });

    // 海風に吹かれて大きくふわりと揺れ動く緑の漁網！
    part(() => {
      const topY = 28;
      const netH = 21;
      for (let row = 0; row <= netH; row++) {
        const t = row / netH; // 0 = top tied, 1 = loose billowing bottom
        // 下ほど大きく海風（右〜手前）にふわりと揺れる
        const wave = Math.sin(ph - t * 2.1) * (1.2 + t * 5.2) + t * 2.2;
        const leftX = 39.5 + wave * 0.65;
        const rightX = 56.5 + wave * 0.95 - t * 1.4;
        const y = topY + row;
        const span = Math.max(4, rightX - leftX);
        // 網目の陰影＋布のひだ
        const fold = Math.sin((leftX + rightX) * 0.2 + t * 4 - ph);
        for (let x = Math.round(leftX); x <= Math.round(rightX); x++) {
          const u = (x - leftX) / span;
          // 縁とひだに濃い緑〜明るい緑の立体網目
          const d1 = Math.abs(((x - Math.round(wave * 0.8)) + row) % 4);
          const d2 = Math.abs(((x - Math.round(wave * 0.8)) - row + 40) % 4);
          const isBorder = (row === 0 || row === netH || x <= leftX + 0.8 || x >= rightX - 0.8);
          const isKnot = (d1 === 0 && d2 === 0);
          const isThread = (d1 === 0 || d2 === 0);
          if (isBorder || isKnot || isThread) {
            const lit = 0.55 + 0.35 * Math.sin(u * Math.PI * 3 + ph) - t * 0.22 + fold * 0.12;
            let col = C.n1;
            if (isBorder) col = row === 0 ? C.p1 : C.n0;
            else if (isKnot) col = lit > 0.6 ? C.n4 : C.n3;
            else col = lit > 0.65 ? C.n3 : lit > 0.32 ? C.n2 : C.n1;
            px(x, y, col);
          } else if ((row + x) % 2 === 0 && t > 0.1 && t < 0.95) {
            // 網の重なり奥影（網が厚みに見えるように）
            if (Math.sin(u * Math.PI * 2 + ph) > 0.35) px(x, y, C.n0);
          }
        }
      }
      // 上の横ロープに付いたオレンジ色の浮きコルク4個
      for (const fx of [42, 46, 51, 55]) {
        const fy = 28 + Math.sin(ph + fx * 0.3) * 0.4;
        px(fx, fy, C.f1); px(fx + 1, fy, C.f0);
        px(fx, fy - 1, C.f2);
      }
    });

    // 小屋の煙突から小さく揺れる港の風向旗（赤）
    part(() => {
      rect(34, 10, 1, 7, C.w1);
      const fl = Math.sin(ph * 2) * 1.4;
      px(35, 10, C.r3); px(36, 10, C.r3); px(37, 10 + fl * 0.4, C.r4);
      px(35, 11, C.r2); px(36, 11 + fl * 0.3, C.r2); px(38, 10 + fl * 0.8, C.r3);
    });

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_net_mending_loft_16bit;
},
function(){
const domino_bridge_cascade_16bit = (() => {
  // アーチ橋を渡る虹色ドミノ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#211624"),
    W: rgb("#ffffff"),
    // 温かな木製アーチ橋
    w0: rgb("#3b2114"), w1: rgb("#5e341d"), w2: rgb("#8a4f29"),
    w3: rgb("#b8723d"), w4: rgb("#dc9b5c"), w5: rgb("#f2c285"),
    // 石台橋脚
    s0: rgb("#3e4052"), s1: rgb("#5d6278"), s2: rgb("#868ca6"), s3: rgb("#aeb4cc")
  };
  // 7色の虹色ドミノパレット（暗, 中, 明）
  const RAINBOW = [
    [rgb("#8c1b30"), rgb("#e0384b"), rgb("#ff858c")], // 赤
    [rgb("#993a0d"), rgb("#f07622"), rgb("#ffba6b")], // 橙
    [rgb("#9e7208"), rgb("#f2c422"), rgb("#fff085")], // 黄
    [rgb("#1c6e32"), rgb("#36b554"), rgb("#8af09a")], // 緑
    [rgb("#0d5c78"), rgb("#1da4cf"), rgb("#82e4ff")], // 水色
    [rgb("#1b3085"), rgb("#385ee0"), rgb("#8cb0ff")], // 青
    [rgb("#4d1c80"), rgb("#8b42de"), rgb("#cb94ff")]  // 紫
  ];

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
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function bridgeY(x) {
    const u = (x - 34) / 23;
    return 33 + u * u * 10.5; // 中央が高く左右が下がる美しいアーチ曲線
  }
  function bridgeSlope(x) {
    return (2 * (x - 34) / (23 * 23)) * 10.5;
  }
  function easeOutCubic(t) {
    const u = 1 - Math.max(0, Math.min(1, t));
    return 1 - u * u * u;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // 7枚の虹色ドミノ牌（左から右へパタパタ倒れて戻る）
    for (let i = 0; i < 7; i++) {
      const dx = 15 + i * 6.2;
      const by = bridgeY(dx);
      const slopeAng = Math.atan(bridgeSlope(dx));

      // 倒れ波 0..32、起き上がり波 33..47
      const fallStart = i * 3.1;
      const riseStart = 30 + i * 1.9;
      let tilt = 0;
      let glow = 0;
      if (f >= fallStart && f < riseStart) {
        const k = (f - fallStart) / 6.0;
        tilt = easeOutCubic(k) * 0.94; // 右隣に寄りかかる角
        if (k < 1.2) glow = 1 - Math.abs(k - 0.5) / 0.7;
      } else if (f >= riseStart) {
        const k = (f - riseStart) / 5.0;
        tilt = (1 - easeOutCubic(k)) * 0.94;
      }
      // 最後の1枚は少し深く倒れてから跳ね戻る
      if (i === 6 && tilt > 0.85) tilt = 1.0;

      const ang = slopeAng * 0.4 + tilt;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const rot = (u, v) => [dx + u * ca - v * sa, by - 1 + u * sa + v * ca];
      const pal = RAINBOW[i];

      part(() => {
        const h = 14, w = 4.0;
        // 側面厚み（立体）
        poly([rot(-w * 0.5 - 1.4, 0), rot(-w * 0.5, 0), rot(-w * 0.5, -h), rot(-w * 0.5 - 1.4, -h)], pal[0]);
        // 正面の牌面
        poly([rot(-w * 0.5, 0), rot(w * 0.5, 0), rot(w * 0.5, -h), rot(-w * 0.5, -h)], pal[1]);
        // 上縁＆左縁のツヤハイライト
        poly([rot(-w * 0.5, -h), rot(w * 0.5, -h), rot(w * 0.5, -h + 2.2), rot(-w * 0.5, -h + 2.2)], glow > 0.35 ? C.W : pal[2]);
        // ドミノの白い区切り点＆目（ぴょんと輝く）
        const mid = rot(0, -h * 0.5);
        px(mid[0], mid[1], C.W);
        const topPip = rot(0, -h * 0.75);
        const botPip = rot(0, -h * 0.25);
        px(topPip[0], topPip[1], C.W);
        px(botPip[0], botPip[1], C.W);
      });

      // 倒れた瞬間に虹色の光の粒子が弾ける！
      if (glow > 0.2) {
        const sp = rot(0, -16 - glow * 2.5);
        part(() => {
          px(sp[0], sp[1], C.W);
          px(sp[0] - 1, sp[1], pal[2]);
          px(sp[0] + 1, sp[1], pal[2]);
          px(sp[0], sp[1] - 1, pal[2]);
          px(sp[0], sp[1] + 1, pal[1]);
        }, C.K);
      }
    }

    // 木製の小さなアーチ橋本体（ドミノの足元に重なって立体的に接地）
    part(() => {
      // 左右の石台橋脚
      rect(8, 43, 7, 11, C.s1);
      rect(8, 43, 7, 2, C.s3);
      rect(8, 45, 2, 9, C.s2);
      rect(53, 43, 7, 11, C.s1);
      rect(53, 43, 7, 2, C.s3);
      rect(58, 45, 2, 9, C.s0);

      // アーチ橋の側面デッキ
      for (let x = 9; x <= 58; x++) {
        const topY = bridgeY(x);
        const u = (x - 34) / 23;
        const archBot = 40 + u * u * 15; // 下を抜ける美しいアーチ
        const thick = x < 14 || x > 53 ? 47 : archBot;
        for (let y = Math.round(topY); y <= Math.min(53, Math.round(thick)); y++) {
          const dy = y - topY;
          if (dy < 1.5) px(x, y, C.w5);
          else if (dy < 3.5) px(x, y, x % 4 === 0 ? C.w2 : C.w4);
          else if (y > thick - 2.2) px(x, y, C.w0);
          else if (x % 5 === 0) px(x, y, C.w1);
          else px(x, y, dy < 6.5 ? C.w3 : C.w2);
        }
      }
      // 橋下の木製縦格子アクセント（抜け感）
      for (let x = 16; x <= 52; x += 6) {
        const ty = bridgeY(x) + 3;
        const u = (x - 34) / 23;
        const by = 40 + u * u * 15;
        for (let y = Math.round(ty); y <= Math.round(by); y++) {
          px(x, y, C.w1);
          px(x + 1, y, C.w3);
        }
      }
      // 小さな擬宝珠の手すりポスト（左右両端）
      for (const px0 of [10, 57]) {
        const py0 = Math.round(bridgeY(px0));
        rect(px0 - 1, py0 - 5, 3, 6, C.w2);
        px(px0 - 1, py0 - 5, C.w4);
        px(px0, py0 - 6, C.w5);
      }
    });

    // 橋を渡る虹色の光の波（上空にそっと弧を描く閃き）
    const waveX = 14 + ((f % 32) / 32) * 39;
    if (f < 32) {
      const ci = Math.min(6, Math.max(0, Math.floor((waveX - 14) / 5.7)));
      const wy = bridgeY(waveX) - 18;
      part(() => {
        px(waveX, wy, C.W);
        px(waveX - 2, wy + 1, RAINBOW[ci][2]);
        px(waveX + 2, wy + 1, RAINBOW[ci][2]);
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return domino_bridge_cascade_16bit;
},
function(){
const optical_fiber_bend_lab_16bit = (() => {
  // 曲がった管を光が進む全反射実験 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#161524"),
    W: rgb("#ffffff"),
    // 実験台の金属・スレートベース
    m0: rgb("#232738"), m1: rgb("#3b425c"), m2: rgb("#5c6687"), m3: rgb("#8994b8"), m4: rgb("#c2c9e0"),
    // 透明アクリル管
    a0: rgb("#3b5c82"), a1: rgb("#6a98c2"), a2: rgb("#a0ceee"),
    a3: rgb("#d1efff"), a4: rgb("#f2fbff"),
    // 赤いレーザー光線（全反射ビーム）
    r0: rgb("#8a142c"), r1: rgb("#d62242"), r2: rgb("#ff3b58"),
    r3: rgb("#ff8594"), r4: rgb("#ffe0e3")
  };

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
  function line(x0, y0, x1, y1, c, thick = 1) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (thick <= 1) px(x, y, c);
      else {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // アーチ中心 (34, 42)、外半径 26、内半径 15（管幅 11px の見やすい太アクリル管）
  const CX = 34, CY = 44, RIN = 15, ROUT = 26;
  // 管内壁をジグザグ全反射する折れ線経路（左端→内壁/外壁交互→右端）
  const bouncePts = [
    [13.5, 44],   // 入射点
    [10.2, 33.8], // 1回目 外壁反射
    [22.0, 34.4], // 2回目 内壁反射
    [23.5, 20.6], // 3回目 外壁反射
    [34.0, 29.0], // 4回目 内壁反射
    [44.5, 20.6], // 5回目 外壁反射
    [46.0, 34.4], // 6回目 内壁反射
    [57.8, 33.8], // 7回目 外壁反射
    [54.5, 44]    // 出射点
  ];
  const segLens = [];
  let totalLen = 0;
  for (let i = 0; i < bouncePts.length - 1; i++) {
    const L = Math.hypot(bouncePts[i + 1][0] - bouncePts[i][0], bouncePts[i + 1][1] - bouncePts[i][1]);
    segLens.push(L);
    totalLen += L;
  }
  function samplePath(s) {
    let rem = s;
    for (let i = 0; i < segLens.length; i++) {
      if (rem <= segLens[i] || i === segLens.length - 1) {
        const t = Math.max(0, Math.min(1, rem / segLens[i]));
        return [
          bouncePts[i][0] + (bouncePts[i + 1][0] - bouncePts[i][0]) * t,
          bouncePts[i][1] + (bouncePts[i + 1][1] - bouncePts[i][1]) * t
        ];
      }
      rem -= segLens[i];
    }
    return bouncePts[0];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const prog = (f / 48) * (totalLen + 22);
    main.fill(0);

    // 実験用の金属台座＆クランプ支柱
    part(() => {
      // 底プレート
      rect(6, 52, 56, 4, C.m1);
      rect(6, 52, 56, 1, C.m3);
      rect(6, 55, 56, 1, C.m0);
      // 左の発光レーザー光源ボックス
      rect(7, 43, 14, 9, C.m2);
      rect(7, 43, 14, 1, C.m4);
      rect(7, 50, 14, 2, C.m0);
      // 光源ボタンと赤い放熱インジケータ
      rect(10, 46, 3, 3, C.r2);
      px(10, 46, C.r4);
      rect(15, 46, 4, 1, C.m0);
      rect(15, 48, 4, 1, C.m0);
      // 右の受光レンズ台座
      rect(47, 43, 14, 9, C.m2);
      rect(47, 43, 14, 1, C.m4);
      rect(47, 50, 14, 2, C.m0);
      rect(50, 46, 8, 3, C.m0);
      rect(51, 47, 6, 1, prog > totalLen - 6 ? C.r3 : C.r0);
    });

    // 大きく弧を描く透明なアクリル管
    part(() => {
      for (let y = 16; y <= 44; y++) {
        for (let x = 6; x <= 62; x++) {
          const d = Math.hypot(x - CX, y - CY);
          if (d >= RIN && d <= ROUT) {
            const u = (d - RIN) / (ROUT - RIN); // 0 = 内壁, 1 = 外壁
            let col = C.a1;
            if (u < 0.14 || u > 0.88) col = C.a3;       // 透明縁
            else if (u > 0.68 && u < 0.80) col = C.a4;  // 上側の艶筋
            else if (u < 0.25) col = C.a2;
            else if (y < 28 && Math.abs(x - CX) < 12 && u > 0.45 && u < 0.62) col = C.a2;
            else col = C.a0;
            px(x, y, col);
          }
        }
      }
      // 管の中央を支えるアクリル止めリング（左右2箇所）
      for (const ang of [Math.PI * 1.17, Math.PI * 1.83]) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        for (let r = RIN - 1; r <= ROUT + 1; r += 0.5) {
          px(CX + ca * r, CY + sa * r, r > ROUT - 2 || r < RIN + 2 ? C.m4 : C.m2);
        }
      }

      // 管内を走る赤い全反射ガイドライン（淡い常時ビーム）
      for (let i = 0; i < bouncePts.length - 1; i++) {
        line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], C.r2, 2);
        line(bouncePts[i][0], bouncePts[i][1], bouncePts[i + 1][0], bouncePts[i + 1][1], C.r3, 1);
      }

      // 駆け抜ける明るい光の粒（先頭コア＋尾を引くトレイル）
      for (let k = 0; k < 22; k++) {
        const sp = prog - k * 1.15;
        if (sp < 0 || sp > totalLen) continue;
        const [gx, gy] = samplePath(sp);
        if (k < 3) {
          px(gx, gy, C.W);
          px(gx + 1, gy, C.r4);
          px(gx - 1, gy, C.r4);
          px(gx, gy + 1, C.r3);
          px(gx, gy - 1, C.r3);
        } else if (k < 9) {
          line(gx, gy, gx, gy, C.r3, 2);
          px(gx, gy, C.r4);
        } else if (k < 16) {
          px(gx, gy, C.r2);
          px(gx + 1, gy, C.r1);
        } else {
          px(gx, gy, C.r1);
        }
      }

      // 各反射点で光が当たった瞬間の全反射フラッシュ
      let acc = 0;
      for (let i = 1; i < bouncePts.length - 1; i++) {
        acc += segLens[i - 1];
        const dist = Math.abs(prog - acc);
        if (dist < 8) {
          const [bx, by] = bouncePts[i];
          const strong = dist < 3.5;
          px(bx, by, C.W);
          px(bx - 1, by, strong ? C.r4 : C.r3);
          px(bx + 1, by, strong ? C.r4 : C.r3);
          px(bx, by - 1, strong ? C.r4 : C.r3);
          px(bx, by + 1, strong ? C.r4 : C.r3);
        }
      }

      // 左口から入射したばかりの小さな赤い光点
      px(13, 43, C.r4); px(14, 43, C.r3);
      // 右口の出口に到達したときの鮮やかな閃光
      if (prog > totalLen - 5 && prog < totalLen + 14) {
        const rr = prog < totalLen + 3 ? 3 : 2;
        for (let k = -rr; k <= rr; k++) {
          px(54 + k, 43, k === 0 ? C.W : C.r3);
          px(54, 43 + k, k === 0 ? C.W : C.r3);
        }
      }
      // 管の外壁ハイライト（全反射のガラス感）
      for (let a = 195; a <= 345; a += 3) {
        const rad = a * Math.PI / 180;
        if (a < 250 || a > 290) {
          px(CX + Math.cos(rad) * (ROUT - 1.5), CY + Math.sin(rad) * (ROUT - 1.5), C.W);
        }
      }
    });

    // 上部の中央に小さな光ラベル閃き
    const tStar = (f + 12) % 48;
    if (tStar < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][tStar];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(34 + k, 15, k === 0 ? C.W : C.a4);
          px(34, 15 + k, k === 0 ? C.W : C.a4);
        }
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return optical_fiber_bend_lab_16bit;
},
function(){
const lighthouse_lens_polisher_16bit = (() => {
  // 水晶レンズを磨く白服の灯台技師 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d192b"),
    W: rgb("#ffffff"),
    // 段々水晶レンズ（フレネルプリズム）
    c0: rgb("#38789c"), c1: rgb("#5db0d9"), c2: rgb("#9ce0fa"), c3: rgb("#d4f5ff"), c4: rgb("#fffdf0"),
    // 真鍮の支柱・台座
    b0: rgb("#5c3d12"), b1: rgb("#9c6d20"), b2: rgb("#d9a436"), b3: rgb("#ffe885"),
    // 技師の白い制服・帽子
    u0: rgb("#9ca8c2"), u1: rgb("#cfd9ed"), u2: rgb("#eef3fc"), u3: rgb("#ffffff"),
    // 紺色の襟・ズボン・帽子つば
    n0: rgb("#162140"), n1: rgb("#233766"), n2: rgb("#385494"),
    // 肌とほっぺ・髪
    s0: rgb("#d9987e"), s1: rgb("#f7c6ac"), s2: rgb("#ffe4d1"),
    pk: rgb("#f58b99"),
    h0: rgb("#362520"), h1: rgb("#573d33"),
    // 磨き布（水色）
    cl0: rgb("#4290c4"), cl1: rgb("#7cc7f0"), cl2: rgb("#c2ebff")
  };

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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(x + k, y, k === 0 ? C.W : col);
        px(x, y + k, k === 0 ? C.W : col);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const rub = Math.sin(ph * 2); // 往復運動
    const clothY = 30 + rub * 6.5;
    const clothX = 36 + Math.cos(ph * 2) * 1.4;
    const lean = Math.round(rub * 0.8);
    const blink = (f >= 40 && f <= 42);
    main.fill(0);

    // 大きな段々水晶レンズ（右側 x: 35..59, y: 10..56）
    part(() => {
      // 真鍮の回転台座
      rect(37, 49, 21, 5, C.b1);
      rect(37, 49, 21, 1, C.b3);
      rect(35, 54, 25, 5, C.b0);
      rect(35, 54, 25, 2, C.b2);
      rect(36, 54, 8, 2, C.b3);
      // レンズてっぺんの真鍮冠
      oval(47.5, 11, 7, 2.5, (u, v) => v < 0 ? C.b3 : C.b1);
      rect(46.5, 7, 2, 3, C.b2);

      // フレネル水晶の段々プリズム（上下7段）
      for (let y = 12; y <= 49; y++) {
        const t = (y - 12) / 37;
        const bulge = Math.sin(t * Math.PI) * 5.2;
        const hw = 7.4 + bulge;
        // 磨き布が通過した段がまぶしく光る
        const nearCloth = Math.exp(-Math.pow((y - clothY) / 4.2, 2));
        // 段々プリズムの鋸歯リブ
        const ring = ((y - 12) % 5);
        for (let x = Math.round(47.5 - hw); x <= Math.round(47.5 + hw); x++) {
          const u = (x - 47.5) / hw; // -1..1
          const isStrut = (Math.abs(u) < 0.08 || Math.abs(Math.abs(u) - 0.62) < 0.06);
          if (isStrut && y > 13 && y < 48) {
            px(x, y, u < 0 ? C.b3 : C.b1);
          } else {
            let col = C.c1;
            if (nearCloth > 0.55 && u < 0.45) col = C.c4;
            else if (ring === 0) col = C.c3;
            else if (ring === 1) col = u < 0.2 ? C.c2 : C.c1;
            else if (ring === 4) col = C.c0;
            else col = u < -0.25 ? C.c2 : u > 0.45 ? C.c0 : C.c1;
            // 中央のブルズアイ円環レンズの光
            const bull = Math.hypot((x - 47.5) * 0.9, y - 30.5);
            if (bull < 4.5) col = nearCloth > 0.35 ? C.W : C.c4;
            else if (bull < 6.5 && Math.abs(bull - 5.5) < 0.7) col = C.c3;
            px(x, y, col);
          }
        }
      }
      // レンズ左面のシャープな縦ハイライト
      for (let y = 16; y <= 45; y++) {
        const t = (y - 12) / 37;
        const hw = 7.4 + Math.sin(t * Math.PI) * 5.2;
        if (y % 5 !== 4) px(47.5 - hw + 2.2, y, C.W);
      }
    });

    // 白服の灯台技師（左側 x: 10..33）
    part(() => {
      // 紺ズボン・黒靴
      rect(14, 48, 5, 8, C.n1);
      rect(21, 48, 5, 8, C.n0);
      rect(14, 48, 2, 8, C.n2);
      rect(13, 56, 7, 3, C.K);
      rect(14, 56, 4, 1, C.n0);
      rect(21, 56, 7, 3, C.K);

      // 白い制服ジャケット（少し前傾）
      oval(20 + lean * 0.5, 39, 8.2, 10, (u, v) => {
        if (u > 0.45) return C.u0;
        if (u < -0.35 && v < 0.2) return C.u3;
        return C.u2;
      });
      rect(14 + lean * 0.5, 45, 13, 4, C.u1);
      // 紺の肩章（エポレット）と襟ライン
      rect(13 + lean * 0.5, 31, 4, 2, C.n1);
      px(14 + lean * 0.5, 31, C.b3);
      rect(21 + lean * 0.5, 31, 4, 2, C.n1);
      // 前立ての金ボタン3つ
      for (const by of [35, 39, 43]) px(21 + lean * 0.5, by, C.b2);
      px(21 + lean * 0.5, 35, C.b3);

      // 顔（横向きでレンズを見つめる笑顔）
      oval(21 + lean, 24, 6.2, 5.8, (u, v) => {
        if (v > 0.55 || u < -0.45) return C.s0;
        if (u < 0.2 && v < -0.1) return C.s2;
        return C.s1;
      });
      // 茶髪もみあげ
      rect(15 + lean, 21, 3, 5, C.h0);
      px(16 + lean, 21, C.h1);
      // 目・まばたき・ほっぺ・口
      if (blink) {
        rect(23 + lean, 24, 3, 1, C.K);
      } else {
        rect(24 + lean, 22, 2, 3, C.K);
        px(24 + lean, 22, C.W);
      }
      rect(22 + lean, 26, 2, 1, C.pk);
      px(25 + lean, 27, C.s0); px(24 + lean, 27, C.h0);

      // 白い制服帽（制帽）と金のエンブレム帯・紺のつば
      oval(20.5 + lean, 16.5, 7.6, 3.8, (u, v) => v < -0.2 ? C.u3 : u > 0.3 ? C.u0 : C.u2);
      rect(14 + lean, 18.5, 13, 2, C.n1);
      rect(18 + lean, 18.5, 4, 1, C.b3); // 金の帽章
      // つば
      rect(21 + lean, 20, 8, 2, C.n0);
      rect(22 + lean, 20, 6, 1, C.n2);
    });

    // レンズに向かって伸びる腕と柔らかな磨き布
    part(() => {
      // 白い袖腕
      for (let t = 0; t <= 12; t++) {
        const ax = 24 + (clothX - 26) * (t / 12);
        const ay = 34 + (clothY - 34) * (t / 12);
        oval(ax, ay, 2.7, 2.4, (u, v) => v < -0.2 ? C.u3 : C.u1);
      }
      // 手
      oval(clothX - 1.5, clothY, 2.2, 2.0, C.s1);
      // ふわりと丸まった水色の磨き布
      oval(clothX + 1.5, clothY, 3.8, 3.2, (u, v) => {
        if (v < -0.35 || u < -0.3) return C.cl2;
        if (v > 0.35) return C.cl0;
        return C.cl1;
      });
      px(clothX + 2, clothY - 1, C.W);
    });

    // 磨くたびに水晶レンズがまぶしくきらりと輝く！
    const s1 = (f + 4) % 24;
    if (s1 < 9) {
      const r = [0, 1, 2, 4, 3, 2, 1, 0, 0][s1];
      if (r > 0) star(47, Math.round(clothY - 3), r, C.b3);
    }
    const s2 = (f + 16) % 24;
    if (s2 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][s2];
      if (r > 0) star(54, 22 + ((Math.floor(f / 24)) * 12), r, C.c3);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_lens_polisher_16bit;
},
function(){
const sailor_peacoat_double_16bit = (() => {
  // 金ボタン二列の紺色ピーコート 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#10101e"),
    W: rgb("#ffffff"),
    // 厚手の濃紺ウール生地
    n0: rgb("#0d1329"), n1: rgb("#162142"), n2: rgb("#21325e"),
    n3: rgb("#2e467d"), n4: rgb("#4260a3"),
    // 内側裏地・首元シャツ覗き
    l0: rgb("#1f1d2b"), l1: rgb("#36354a"),
    i0: rgb("#c2c9d9"), i1: rgb("#f0f3fa"),
    // 黄金の錨ボタン
    g0: rgb("#5c3a0e"), g1: rgb("#9c6818"), g2: rgb("#d9a22e"),
    g3: rgb("#f5cd58"), g4: rgb("#fff09c"), g5: rgb("#fffbe0")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function wool(x, y, base) {
    // 厚手ウールの繊細な斜め織り＆陰影
    const tw = bayer(x, y);
    if (base >= 2.6) return tw > 0.65 ? C.n4 : C.n3;
    if (base >= 1.6) return tw > 0.72 ? C.n3 : tw < 0.2 ? C.n1 : C.n2;
    if (base >= 0.7) return tw > 0.7 ? C.n2 : tw < 0.25 ? C.n0 : C.n1;
    return C.n0;
  }
  function anchorButton(cx, cy, lit) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        let col = C.g2;
        if (lit > 0.65) col = (dx + dy <= 0) ? C.g5 : C.g4;
        else if (lit > 0.25) col = (dx + dy < 0) ? C.g4 : C.g2;
        else if (dx + dy < -1) col = C.g3;
        else if (dx + dy > 1) col = C.g0;
        px(cx + dx, cy + dy, col);
      }
    }
    // 錨モチーフの微細な凹凸
    if (lit <= 0.65) {
      px(cx, cy - 1, C.g0);
      px(cx, cy, C.g0);
      px(cx - 1, cy + 1, C.g1);
      px(cx + 1, cy + 1, C.g1);
    }
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(x + k, y, k === 0 ? C.W : C.g4);
        px(x, y + k, k === 0 ? C.W : C.g4);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.7;
    const sheenX = 12 + (f / 48) * 52;
    main.fill(0);

    // 左右の厚手ウール袖
    part(() => {
      // 左袖
      poly([[19, 15], [13, 21], [7, 45], [15, 47], [21, 27]], (x, y) => {
        const s = (x - 9) / 11;
        const sh = Math.exp(-Math.pow((x - sheenX) / 6, 2)) * 0.8;
        return wool(x, y, 2.2 - s * 0.9 + (y > 40 ? -0.4 : 0) + sh);
      });
      // 左袖口カフス＆飾りボタン
      poly([[8, 42], [16, 44], [15, 47], [7, 45]], (x, y) => wool(x, y, y < 44 ? 2.6 : 1.1));
      px(10, 44, C.g3); px(13, 45, C.g2);

      // 右袖
      poly([[49, 15], [55, 21], [61, 45], [53, 47], [47, 27]], (x, y) => {
        const s = (60 - x) / 11;
        return wool(x, y, 1.3 - (1 - s) * 0.8 + (y < 28 ? 0.5 : 0));
      });
      // 右袖口カフス
      poly([[52, 44], [60, 42], [61, 45], [53, 47]], (x, y) => wool(x, y, y < 44 ? 1.8 : 0.7));
      px(55, 45, C.g2); px(58, 44, C.g1);
    });

    // コート胴体（重厚なトラッドシルエット）
    part(() => {
      // 背面の首元裏地＆白いスタンドカラー覗き
      poly([[25, 8], [43, 8], [42, 16], [26, 16]], C.l0);
      poly([[27, 10], [41, 10], [34, 27]], (x, y) => y < 14 ? C.l1 : C.l0);
      poly([[29, 13], [39, 13], [34, 23]], (x, y) => x < 34 ? C.i1 : C.i0);

      // メインの身頃（わずかにウエストが締まり裾が広がる）
      poly([
        [19, 14], [49, 14],
        [47, 28], [48 + sway * 0.5, 42], [51 + sway, 57],
        [34 + sway * 0.4, 59],
        [17 + sway, 57], [20 + sway * 0.5, 42], [21, 28]
      ], (x, y) => {
        const foldLeft = Math.exp(-Math.pow((x - 24) / 3.2, 2)) * 0.6;
        const foldRight = Math.exp(-Math.pow((x - 44) / 3.2, 2)) * -0.5;
        const edgeDark = (x < 21 || x > 47 || y > 55) ? -0.7 : 0;
        const sh = Math.exp(-Math.pow((x - sheenX) / 5.5, 2)) * 0.65;
        const lit = 2.0 - (x - 20) * 0.032 - (y - 16) * 0.015 + foldLeft + foldRight + edgeDark + sh;
        return wool(x, y, lit);
      });

      // 中央の合わせ縁ステッチ
      for (let y = 26; y <= 58; y++) {
        px(34 + sway * ((y - 26) / 32) * 0.4, y, C.n0);
        px(33 + sway * ((y - 26) / 32) * 0.4, y, C.n3);
      }

      // 両側の縦スラントポケット（マフポケット）
      for (const side of [-1, 1]) {
        const px0 = 34 + side * 11;
        for (let i = 0; i < 8; i++) {
          px(px0 + side * i * 0.35, 37 + i, C.n0);
          px(px0 + side * (i * 0.35 - 1), 37 + i, side < 0 ? C.n3 : C.n2);
        }
      }

      // 大きく凛々しいピークドラペル（襟）
      // 後ろ襟（首を包む立ち襟）
      poly([[25, 8], [43, 8], [45, 13], [23, 13]], (x, y) => y < 10 ? C.n4 : C.n2);
      // 左ラペル（広くて凛々しい尖り襟）
      poly([[25, 9], [16, 17], [21, 21], [19, 25], [33, 29], [31, 19]], (x, y) => {
        const edge = (x <= 18 || y >= 24) ? 0.5 : 0;
        return wool(x, y, 2.3 + edge - (y - 10) * 0.03);
      });
      // 右ラペル
      poly([[43, 9], [52, 17], [47, 21], [49, 25], [35, 29], [37, 19]], (x, y) => {
        const edge = (x >= 50 || y >= 24) ? -0.4 : 0;
        return wool(x, y, 1.8 + edge - (y - 10) * 0.03);
      });
      // 襟の縁取りステッチ
      for (let t = 0; t <= 12; t++) {
        const k = t / 12;
        px(19 + k * 14, 25 + k * 4, C.n4);
        px(49 - k * 14, 25 + k * 4, C.n3);
      }

      // 二列の黄金の錨ボタン（4段×2列＝8個が順にきらめく！）
      const waveIdx = (f / 48) * 10;
      const btnRows = [31, 38, 45, 52];
      for (let r = 0; r < btnRows.length; r++) {
        const by = btnRows[r];
        const leftIdx = r * 2;
        const rightIdx = r * 2 + 1;
        const litL = Math.max(0, 1 - Math.abs(((waveIdx - leftIdx + 10) % 10) - 0.5) * 1.1);
        const litR = Math.max(0, 1 - Math.abs(((waveIdx - rightIdx + 10) % 10) - 0.5) * 1.1);
        const ox = sway * ((by - 26) / 32) * 0.4;
        anchorButton(29 + ox, by, litL);
        anchorButton(39 + ox, by, litR);
      }
    });

    // 順に光るボタン上に小さな星スパークル
    const activeBtn = Math.floor((f / 48) * 8) % 8;
    const sub = f % 6;
    const sr = [0, 2, 3, 2, 1, 0][sub];
    if (sr > 0) {
      const rr = Math.floor(activeBtn / 2);
      const isR = activeBtn % 2 === 1;
      const by = [31, 38, 45, 52][rr];
      const bx = (isR ? 39 : 29) + sway * ((by - 26) / 32) * 0.4;
      star(bx + (isR ? 2 : -2), by - 2, sr);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sailor_peacoat_double_16bit;
},
function(){
const spanish_bandurria_lute_16bit = (() => {
  // 十二弦の洋梨型バンドゥリア 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#21141c"),
    W: rgb("#ffffff"),
    // 表板（温かいスプルース材）
    t0: rgb("#8a4b1f"), t1: rgb("#b56c2c"), t2: rgb("#d99141"),
    t3: rgb("#f0b862"), t4: rgb("#ffe094"),
    // 側板・指板（濃いエボニー〜ローズウッド）
    e0: rgb("#1f1014"), e1: rgb("#381c1d"), e2: rgb("#572c26"),
    r0: rgb("#381814"), r1: rgb("#5c281c"), r2: rgb("#85402b"),
    // サウンドホールの闇＆ロゼッタ飾り
    h0: rgb("#14080a"),
    rs1: rgb("#d93d38"), rs2: rgb("#f5ca4a"), rs3: rgb("#2aa89b"), rs4: rgb("#fff2cc"),
    // 弦（繊細な銀・金複弦）＆フレット・ペグ
    s0: rgb("#cfd6e6"), s1: rgb("#ffffff"),
    g0: rgb("#b8872a"), g1: rgb("#f5cf5b"), g2: rgb("#fff5b8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function line(x0, y0, x1, y1, c) {
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(x + k, y, k === 0 ? C.W : col);
        px(x, y + k, k === 0 ? C.W : col);
      }
    }, C.K);
  }

  const OX = 27, OY = 41;
  const ang = -Math.PI * 0.25;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  function toWorld(u, v) {
    return [OX + u * ca - v * sa, OY + u * sa + v * ca];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const vib = Math.sin(ph * 6);
    main.fill(0);

    part(() => {
      // 1) ふっくらした洋梨・涙型の木胴（u: -19..12）+ 側板の立体厚み
      for (let pass = 0; pass < 2; pass++) {
        const shiftX = pass === 0 ? 2.6 : 0;
        const shiftY = pass === 0 ? 2.6 : 0;
        for (let u = -19; u <= 12; u += 0.45) {
          const k = (u + 19) / 31;
          let hw;
          if (k < 0.36) {
            hw = 17.0 * Math.sqrt(Math.max(0, 1 - Math.pow((0.36 - k) / 0.36, 2)));
          } else {
            hw = 17.0 * Math.pow(1 - (k - 0.36) / 0.64, 0.74) + 2.5 * (1 - k);
          }
          for (let v = -hw; v <= hw; v += 0.45) {
            const [wx, wy] = toWorld(u, v);
            if (pass === 0) {
              px(wx + shiftX, wy + shiftY, v > 0 ? C.r0 : C.r1);
            } else {
              if (Math.abs(v) > hw - 1.2 || u < -17.8) {
                px(wx, wy, Math.abs(v) > hw - 0.55 ? C.r1 : C.rs4);
              } else {
                const grain = Math.sin(v * 1.4) * 0.12;
                const lit = 0.62 - v / (hw * 2.3) + (u > -8 ? 0.08 : -0.1) + grain;
                let col = C.t1;
                if (lit > 0.85) col = C.t4;
                else if (lit > 0.62) col = C.t3;
                else if (lit > 0.38) col = C.t2;
                else if (lit > 0.18) col = C.t1;
                else col = C.t0;
                px(wx, wy, col);
              }
            }
          }
        }
      }

      // 2) くっきりした宝石モザイクのロゼッタ円環と深い円孔（u = -0.5）
      for (let du = -7.2; du <= 7.2; du += 0.4) {
        for (let dv = -7.2; dv <= 7.2; dv += 0.4) {
          const d = Math.hypot(du, dv);
          if (d <= 6.8) {
            const [wx, wy] = toWorld(du - 0.5, dv);
            if (d <= 4.3) px(wx, wy, C.h0);
            else if (d <= 5.0) px(wx, wy, C.rs4);
            else {
              const a = Math.atan2(dv, du);
              const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 12);
              px(wx, wy, seg % 3 === 0 ? C.rs1 : seg % 3 === 1 ? C.rs2 : C.rs3);
            }
          }
        }
      }

      // 3) 装飾ブリッジ＆弦止め（下側）
      for (let v = -7.2; v <= 7.2; v += 0.5) {
        for (let u = -13.5; u <= -11.3; u += 0.5) {
          const [wx, wy] = toWorld(u, v);
          px(wx, wy, u > -12.0 ? C.rs4 : C.e0);
        }
      }

      // 4) 細めで引き締まった濃い黒檀ネック（u: 8..24）＋金フレット
      for (let u = 8; u <= 24; u += 0.45) {
        const hw = 3.6 - ((u - 8) / 16) * 0.4;
        for (let v = -hw; v <= hw; v += 0.45) {
          const [wx, wy] = toWorld(u, v);
          px(wx, wy, v < -hw + 0.9 ? C.e2 : C.e0);
        }
        if (u >= 10 && (Math.round(u) - 10) % 3 === 0 && Math.abs(u - Math.round(u)) < 0.22) {
          const [x0, y0] = toWorld(u, -hw + 0.2);
          const [x1, y1] = toWorld(u, hw - 0.2);
          line(x0, y0, x1, y1, C.g1);
        }
      }

      // 5) 広めのヘッドストック（u: 24..36）＋両側6本ずつ＝12本の真鍮糸巻き
      for (let u = 24; u <= 36; u += 0.45) {
        const t = (u - 24) / 12;
        const hw = 3.8 + t * 1.9 - (t > 0.85 ? (t - 0.85) * 7 : 0);
        for (let v = -hw; v <= hw; v += 0.45) {
          const [wx, wy] = toWorld(u, v);
          if (Math.abs(v) > hw - 0.8 || u > 35.1) px(wx, wy, C.t1);
          else px(wx, wy, v < 0 ? C.r2 : C.r0);
        }
      }
      for (let i = 0; i < 6; i++) {
        const pu = 25.5 + i * 1.65;
        for (const side of [-1, 1]) {
          const [bx, by] = toWorld(pu, side * 6.0);
          const [hx, hy] = toWorld(pu, side * 7.6);
          px(bx, by, C.g0);
          px(hx, hy, i % 2 === 0 ? C.g2 : C.g1);
        }
      }

      // 6) 十二本の繊細な複弦（間隔がはっきり見え、円孔の上で一斉にきらりと震える！）
      for (let c = 0; c < 4; c++) {
        const v0 = -3.0 + c * 2.0;
        const v1 = -2.2 + c * 1.46;
        const dv = ((f + c) % 2 === 0 ? 1 : -1) * (Math.abs(vib) > 0.3 ? 0.55 : 0);
        const glow = Math.sin(ph * 4 - c * 0.6);
        const col = glow > 0.5 ? C.s1 : C.s0;
        const [sx, sy] = toWorld(-12, v0);
        const [mx, my] = toWorld(-0.5, (v0 + v1) * 0.5 + dv);
        const [ex, ey] = toWorld(25, v1);
        line(sx, sy, mx, my, col);
        line(mx, my, ex, ey, col);
      }

      // 胴体左肩の柔らかな木ツヤ
      for (let t = -9; t <= 5; t += 2) {
        const [hx, hy] = toWorld(t, -11.5 + Math.abs(t) * 0.25);
        px(hx, hy, C.t4);
      }
    });

    // 円孔の外縁＆ヘッド脇にきらめく音の閃き（円孔の中を隠さない位置）
    const t1 = (f + 4) % 24;
    if (t1 < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t1];
      if (r > 0) star(17, 36, r, C.g2);
    }
    const t2 = (f + 16) % 24;
    if (t2 < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][t2];
      if (r > 0) star(47, 19, r, C.s1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spanish_bandurria_lute_16bit;
},
function(){
const patagonian_mara_rest_16bit = (() => {
  // 長い耳と脚の草原のマーラ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#231720"),
    W: rgb("#ffffff"),
    // 茶褐色のアグーチ毛並み
    f0: rgb("#4a2d1d"), f1: rgb("#6e442b"), f2: rgb("#96623d"),
    f3: rgb("#bd8557"), f4: rgb("#dba878"),
    // マーラ特有の濃いお尻帯と白いお腹・お尻
    r0: rgb("#362119"),
    w0: rgb("#c4c7d4"), w1: rgb("#e8ebf2"), w2: rgb("#fffdf9"),
    // 耳の中（淡いピーチ）
    e0: rgb("#bd6e6b"), e1: rgb("#e6a09a"),
    // 足元の草芽
    g0: rgb("#3b662d"), g1: rgb("#639c44"), g2: rgb("#96cc66")
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function ear(baseX, baseY, ang, len, inner) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [baseX + u * ca - v * sa, baseY + u * sa + v * ca];
    part(() => {
      for (let t = 0; t <= len; t += 0.45) {
        const k = t / len;
        const hw = Math.sin(Math.pow(k, 0.72) * Math.PI) * 3.7 + (k < 0.2 ? 2.1 : 0.4);
        for (let w = -hw; w <= hw; w += 0.45) {
          const [wx, wy] = rot(w, -t);
          if (inner && Math.abs(w) < hw * 0.56 && k > 0.16 && k < 0.85) {
            px(wx, wy, w < 0 ? C.e1 : C.e0);
          } else {
            px(wx, wy, w < -hw * 0.25 ? C.f3 : w > hw * 0.4 ? C.f0 : C.f2);
          }
        }
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.65;
    const earL = -0.32 + Math.pow(Math.max(0, Math.sin(ph)), 2) * 0.36;
    const earR = 0.08 + Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 2) * 0.34;
    const blink = (f >= 34 && f <= 36);
    const noseTwitch = (f >= 18 && f <= 21) ? -0.6 : 0;
    main.fill(0);

    // 奥の長い前脚
    part(() => {
      poly([[40, 40], [45, 40], [47, 56], [43, 57]], (x) => x < 43 ? C.f1 : C.f0);
      oval(46.5, 57, 3.0, 1.8, C.f0);
    });

    // 奥の長い耳
    ear(44, 21, earR, 14.5, false);

    // 胴体・首・頭をひとつの滑らかなシルエットに統合（継ぎ目のない優雅な曲線）
    part(() => {
      // 胴体（お尻が丸く高い）
      oval(28, 39 + breath * 0.4, 16.5, 11.2, (x, y, u, v) => {
        if (u < -0.22 && v > -0.2 && v < 0.72) {
          if (u + v * 0.25 < -0.3 && v > 0.2) return C.w2;
          if (v < 0.2) return C.r0;
        }
        if (v > 0.38 + u * 0.14) return v > 0.72 ? C.w0 : C.w1;
        const fur = bayer(x, y);
        const lit = 0.56 - v * 0.55 + u * 0.16 + (fur - 0.5) * 0.2;
        return lit > 0.74 ? C.f4 : lit > 0.5 ? C.f3 : lit > 0.28 ? C.f2 : C.f1;
      });
      // 白いちょぼ尾
      oval(11.5, 41.5 + breath * 0.4, 2.2, 1.8, C.w1);

      // 首〜胸を滑らかにつなぐ曲線
      oval(39, 34 + breath * 0.3, 8.2, 9.6, (x, y, u, v) => {
        if (u > 0.15 && v > 0.1) return u > 0.55 ? C.w2 : C.w1;
        const fur = bayer(x, y);
        const lit = 0.52 - v * 0.32 + u * 0.24 + (fur - 0.5) * 0.18;
        return lit > 0.68 ? C.f4 : lit > 0.45 ? C.f3 : C.f2;
      });

      // 鹿とウサギを合わせた愛らしい頭部
      oval(46, 26.5 + breath * 0.3, 8.4, 6.2, (x, y, u, v) => {
        if (v > 0.48) return C.w1;
        return v < -0.35 ? C.f4 : u > 0.35 ? C.f2 : C.f3;
      });
      oval(53.5, 29.0 + breath * 0.3 + noseTwitch, 5.2, 3.7, (x, y, u, v) => {
        if (v > 0.35) return C.w1;
        return v < -0.25 ? C.f3 : C.f2;
      });
      // 白い顎・頬
      oval(49, 31.6 + breath * 0.3, 4.6, 2.3, C.w2);
      // 鼻先
      px(57, 27 + breath * 0.3 + noseTwitch, C.r0);
      px(58, 28 + breath * 0.3 + noseTwitch, C.K);
      px(57, 28 + breath * 0.3 + noseTwitch, C.K);
      // つぶらな瞳
      if (blink) {
        px(46, 26 + breath * 0.3, C.K);
        px(47, 26 + breath * 0.3, C.K);
        px(48, 26 + breath * 0.3, C.K);
      } else {
        px(47, 25 + breath * 0.3, C.K); px(48, 25 + breath * 0.3, C.K);
        px(47, 26 + breath * 0.3, C.K); px(48, 26 + breath * 0.3, C.K);
        px(47, 25 + breath * 0.3, C.W);
      }
      // 口元
      px(55, 31 + breath * 0.3, C.f0);
      px(56, 30 + breath * 0.3, C.f0);
    });

    // 折りたたんだ長い後ろ脚（太ももの輪郭を自然に表現）
    part(() => {
      oval(23.5, 45.2, 8.6, 5.8, (x, y, u, v) => {
        if (u < -0.15 && v < 0.25) return C.f3;
        if (v > 0.38) return C.f0;
        if (u > 0.2 && v < 0.1) return C.f4;
        return C.f2;
      });
      oval(15.8, 45.5, 3.1, 3.9, (x, y, u, v) => v > 0.3 ? C.w0 : C.w2);
      poly([[16, 53], [36, 53], [37, 57], [15, 57]], (x, y) => y < 55 ? C.f2 : C.f0);
      oval(35.5, 55.5, 3.2, 2.0, C.f1);
    });

    // 手前のすらっと長い前脚
    part(() => {
      poly([[36, 39], [41, 39], [43, 56], [39, 57]], (x) => x < 39 ? C.f3 : C.f1);
      oval(42, 57, 3.4, 2.0, (x, y, u, v) => v < 0 ? C.f3 : C.f1);
      oval(39.5, 38.5 + breath * 0.4, 3.8, 4.2, (x, y, u) => u > 0 ? C.w2 : C.w1);
    });

    // 手前のぴんと立った長い耳
    ear(39.5, 21.5 + breath * 0.3, earL, 15.2, true);

    // 足元の小さな草原の芽
    part(() => {
      const gsw = Math.round(Math.sin(ph) * 0.6);
      px(10, 56, C.g0); px(9 + gsw, 54, C.g1); px(8 + gsw, 52, C.g2);
      px(12, 56, C.g0); px(12, 54, C.g1); px(13 + gsw, 53, C.g2);
      px(52, 57, C.g0); px(53 + gsw, 55, C.g1); px(54 + gsw, 53, C.g2);
    });

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return patagonian_mara_rest_16bit;
},
function(){
const wax_crayons_melting_tin_16bit = (() => {
  // 再生クレヨンの星型シリコン型 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1f1a29"),
    W: rgb("#ffffff"),
    // 灰色のシリコン型
    s0: rgb("#363a47"), s1: rgb("#505666"), s2: rgb("#70778a"),
    s3: rgb("#959cb0"), s4: rgb("#bcc2d4"),
    // 窪み内部の影
    c0: rgb("#20232e"), c1: rgb("#2f3342"),
    // 虹色マーブルのクレヨン色
    rb: [
      rgb("#e63950"), // 赤
      rgb("#f78328"), // 橙
      rgb("#ffd93b"), // 黄
      rgb("#38c768"), // 緑
      rgb("#2ca6e8"), // 水色
      rgb("#8f4ee6")  // 紫
    ],
    rbHi: [
      rgb("#ff8a98"), rgb("#ffc080"), rgb("#fff49c"),
      rgb("#94f2b0"), rgb("#91e0ff"), rgb("#cfa8ff")
    ]
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function starPts(cx, cy, rOut, rIn, sx, sy, rot) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = rot + i * Math.PI / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r * sy]);
    }
    return pts;
  }
  function drawMarbleStar(cx, cy, rOut, rIn, sx, sy, seed, lifted, glowColIdx) {
    const rot = lifted ? Math.sin(seed * 0.4) * 0.08 : 0;
    const thick = lifted ? 4.2 : 2.2;
    const botPts = starPts(cx, cy + thick, rOut, rIn, sx, sy, rot);
    const topPts = starPts(cx, cy, rOut, rIn, sx, sy, rot);
    const fn = () => {
      // 厚みの下側面（少し暗めの虹色）
      poly(botPts, (x, y) => {
        const band = Math.floor(((x - cx) * 0.25 + (y - cy) * 0.16 + seed * 1.3 + 20) / 3.8) % 6;
        return C.rb[(band + 6) % 6];
      });
      // 上面（鮮やかな幅広マーブル虹色＋ワックス艶）
      poly(topPts, (x, y) => {
        const swirl = (x - cx) * 0.24 + (y - cy) * 0.34 + Math.sin((x - cx) * 0.22 + seed) * 1.0;
        const idx = ((Math.floor((swirl + 20) / 3.8) + seed) % 6 + 6) % 6;
        const isHi = (y - cy) < -rOut * sy * 0.25 || (x - cx) < -rOut * sx * 0.25;
        if (lifted && glowColIdx === idx) return C.W;
        return isHi ? C.rbHi[idx] : C.rb[idx];
      });
      px(cx - 1, cy - 1, C.W);
      px(cx, cy - 1, C.rbHi[(seed + 2) % 6]);
    };
    if (lifted) part(fn, C.K);
    else fn();
  }
  function sparkle(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(x + k, y, k === 0 ? C.W : col);
        px(x, y + k, k === 0 ? C.W : col);
      }
    }, C.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    // 浮き上がる星の動き：最初から少し浮いていて、ぽんと高く飛び出し七色に輝く！
    const liftT = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(ph - 0.8));
    const lift = liftT * 13.0;
    const glowIdx = Math.floor(f / 4) % 6;
    main.fill(0);

    // 灰色のシリコン型トレイ（3/4 立体ひし形・2×2の4つの星型くぼみ）
    part(() => {
      // 外壁の厚み側面（手前の2辺）
      poly([[6, 36], [34, 54], [62, 36], [62, 43], [34, 60], [6, 43]], (x, y) => {
        if (x < 34) return y < 44 ? C.s2 : C.s1;
        return y < 44 ? C.s1 : C.s0;
      });
      // 上面のシリコン型プレート（丸みを帯びたひし形パース）
      poly([[6, 36], [34, 18], [62, 36], [34, 54]], (x, y) => {
        const edge = (Math.abs(y - 36) > 15 || Math.abs(x - 34) > 25) ? C.s4 : C.s3;
        return ((x + y) % 9 === 0 && edge === C.s3) ? C.s2 : edge;
      });
      // 上縁のハイライトリム
      for (let i = 0; i <= 28; i++) {
        const k = i / 28;
        px(6 + k * 28, 36 - k * 18, C.s4);
        px(34 + k * 28, 18 + k * 18, C.s4);
      }

      // 4つの星型くぼみ（上・左・右・中央手前）
      const slots = [
        [34, 27, 0], // 奥
        [20, 36, 2], // 左
        [48, 36, 4], // 右
        [34, 44, 1]  // 中央手前（これがぽんと浮かぶ！）
      ];
      for (let i = 0; i < slots.length; i++) {
        const [sx, sy, seed] = slots[i];
        // くぼみ穴の濃い影エッジ
        poly(starPts(sx, sy, 8.8, 4.4, 1.08, 0.72, 0), (x, y) => y < sy ? C.c0 : C.c1);
        if (i < 3) {
          // 収まった星形クレヨン3個
          drawMarbleStar(sx, sy - 0.8, 7.6, 3.8, 1.06, 0.7, seed, false, -1);
        } else {
          // 浮いた下の空洞シルエット＆微かな影
          poly(starPts(sx, sy + 0.5, 7.2, 3.6, 1.04, 0.66, 0), C.c0);
        }
      }
    });

    // 中央の星形クレヨンがぽんと少し浮いて七色に輝く！
    const bobX = Math.sin(ph * 2) * 0.6;
    drawMarbleStar(34 + bobX, 39 - lift, 8.8, 4.5, 1.08, 0.82, 3 + Math.floor(f / 12) * 0, true, lift > 3 ? glowIdx : -1);

    // 浮いた星を囲む七色のきらめき
    if (lift > 2.5) {
      const s1 = f % 12;
      const r1 = [0, 1, 2, 3, 2, 1, 0, 1, 2, 1, 0, 0][s1];
      if (r1 > 0) sparkle(22, 26 - lift * 0.4, r1, C.rbHi[glowIdx]);
      const s2 = (f + 6) % 12;
      const r2 = [0, 1, 2, 3, 2, 1, 0, 1, 2, 1, 0, 0][s2];
      if (r2 > 0) sparkle(46, 28 - lift * 0.4, r2, C.rbHi[(glowIdx + 3) % 6]);
    }
    // 常に1つは小さくキラリとさせて静止間を作らない
    const sTop = (f + 3) % 24;
    if (sTop < 9) {
      const rt = [0, 1, 2, 2, 1, 1, 0, 0, 0][sTop];
      if (rt > 0) sparkle(34, 14 + (lift > 5 ? 0 : 4), rt, C.rbHi[(glowIdx + 1) % 6]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wax_crayons_melting_tin_16bit;
},
function(){
const geothermal_sulfur_vent_16bit = (() => {
  // 黄色い硫黄が結晶する噴気岩 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: rgb("#1c1924"),
    W: rgb("#ffffff"),
    // 暗い灰色の火山岩（面と陰影がはっきり見える5段階スレートグレー）
    r0: rgb("#232530"), r1: rgb("#363a4a"), r2: rgb("#4f5469"),
    r3: rgb("#6c728a"), r4: rgb("#8f97b0"),
    // 鮮やかな檸檬色の硫黄結晶
    s0: rgb("#856608"), s1: rgb("#bd9810"), s2: rgb("#edd11f"),
    s3: rgb("#fff247"), s4: rgb("#ffffa6"),
    // 噴気穴の奥熱
    v0: rgb("#170d10"), v1: rgb("#66380a"), v2: rgb("#e69b1a"),
    // 真っ白な湯気の煙
    mEdge: rgb("#6c7c96"),
    m0: rgb("#bdcce0"), m1: rgb("#e1ebf7"), m2: rgb("#f7fbff"), m3: rgb("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(fn, edge = C.K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 1), y0 = Math.max(2, by0 - 1);
    const x1 = Math.min(N - 3, bx1 + 1), y1 = Math.min(N - 3, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function crystal(bx, by, tx, ty, w, glow) {
    const dx = tx - bx, dy = ty - by;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * w, ny = dx / L * w;
    poly([[bx, by], [bx + nx, by + ny], [tx, ty]], glow ? C.s4 : C.s3);
    poly([[bx, by], [bx - nx, by - ny], [tx, ty]], C.s1);
    px(tx, ty, C.W);
    px(bx - nx * 0.55, by - ny * 0.55, C.s0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    main.fill(0);

    // 噴気口からもくもく立ち昇り続ける真っ白な湯気（重なり合う多層の雲）
    part(() => {
      for (let i = 0; i < 8; i++) {
        const life = ((f / 48) + i / 8) % 1;
        const py = 34 - life * 24.5;
        const drift = Math.sin(life * 4.2 - ph) * (1.5 + life * 3.2) + life * 3.5;
        const px0 = 34 + drift;
        const rad = life < 0.72 ? (3.8 + life * 7.2) : (9.5 * (1 - (life - 0.72) * 2.5));
        if (rad < 1.2) continue;
        oval(px0, py, rad * 1.15, rad * 0.9, (u, v) => {
          if (v < -0.35 && u < 0.35) return C.m3;
          if (v < 0.15) return u > 0.42 ? C.m1 : C.m2;
          return v > 0.48 ? C.m0 : C.m1;
        });
      }
      // 左側へそっと広がる湯気の房
      const l2 = ((f / 48) + 0.35) % 1;
      if (l2 > 0.1 && l2 < 0.9) {
        oval(28 - l2 * 5 + Math.sin(ph) * 1.2, 32 - l2 * 20, 3.6 + l2 * 2.2, 3.0 + l2 * 1.4, (u, v) => v < 0 ? C.m3 : C.m1);
      }
    }, C.mEdge);

    // 立体感のある暗い灰色の火山噴気岩
    part(() => {
      poly([
        [7, 56], [10, 44], [17, 36], [26, 33], [34, 34],
        [43, 32], [52, 38], [59, 46], [61, 56], [53, 59], [16, 59]
      ], (x, y) => {
        if (y > 54) return C.r0;
        const dx = x - 34;
        if (dx < -8) return y < 44 ? C.r4 : C.r3;
        if (dx > 10) return y > 48 ? C.r0 : C.r1;
        return (x * 3 + y * 5) % 7 === 0 ? C.r3 : C.r2;
      });
      // 左側の明るい岩稜面
      poly([[10, 45], [18, 37], [25, 34], [24, 48], [13, 53]], (x, y) => y < 41 ? C.r4 : C.r3);
      // 右側の陰影岩壁面
      poly([[42, 33], [51, 39], [58, 47], [56, 56], [43, 55]], (x, y) => y < 42 ? C.r2 : C.r1);
      // くっきりした岩の割れ目
      for (const pts of [
        [[21, 39], [25, 46], [22, 55]],
        [[46, 39], [42, 46], [45, 55]],
        [[34, 38], [33, 49], [35, 57]]
      ]) {
        for (let i = 0; i < pts.length - 1; i++) {
          const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
          for (let t = 0; t <= 12; t++) {
            const k = t / 12;
            const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
            px(cx, cy, C.r0); px(cx + 1, cy, C.r0);
          }
        }
      }

      // 噴気孔（中央の暗い細い穴と奥の温かな熱）
      oval(34, 34, 6.4, 2.8, C.v0);
      oval(34, 34.5, 4.0, 1.5, heat > 0.5 ? C.v2 : C.v1);

      // 噴気口と割れ目を彩る鮮やかな檸檬色の硫黄結晶クラスター！
      for (let x = 22; x <= 46; x++) {
        const y = 34 + Math.round(Math.sin(x * 0.7) * 1.6);
        px(x, y, (x % 3 === 0) ? C.s4 : C.s2);
        px(x, y + 1, C.s3);
        px(x, y + 2, (x % 2 === 0) ? C.s2 : C.s1);
      }
      // 大きく大胆な結晶の群生
      crystal(22, 47, 15, 38, 2.8, heat > 0.55);
      crystal(25, 49, 21, 35, 2.6, false);
      crystal(19, 53, 12, 46, 2.3, false);
      crystal(28, 37, 24, 27, 2.5, true);
      crystal(40, 37, 44, 28, 2.4, false);
      crystal(45, 47, 53, 38, 2.9, heat > 0.4);
      crystal(42, 49, 46, 36, 2.4, false);
      crystal(48, 53, 55, 46, 2.3, false);
      crystal(33, 53, 30, 42, 2.4, false);
      crystal(36, 54, 40, 44, 2.1, heat > 0.65);
    });

    // 結晶先端のきらり
    const gl = f % 24;
    if (gl < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][gl];
      const pt = f < 24 ? [24, 27] : [53, 38];
      if (r > 0) part(() => {
        for (let k = -r; k <= r; k++) {
          px(pt[0] + k, pt[1], k === 0 ? C.W : C.s4);
          px(pt[0], pt[1] + k, k === 0 ? C.W : C.s4);
        }
      }, C.K);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return geothermal_sulfur_vent_16bit;
}
]);
