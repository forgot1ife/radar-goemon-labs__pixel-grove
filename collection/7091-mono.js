window.pixelBatch("7091-mono",[
function(){
const pottery_wire_clay_cutter_mono = (() => {
  // 粘土を切り離す木柄の切り糸　12fps・32コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function rotBox(cx, cy, hw, hh, ang, c) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.hypot(hw, hh)) + 2;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const rx = Math.max(0, Math.abs(u) - (hw - hh * 0.65));
        const ry = Math.abs(v);
        const cap = hh * 0.65;
        if (Math.abs(u) <= hw - cap && ry <= hh) px(cx + dx, cy + dy, c);
        else if (Math.hypot(rx, ry * (cap / hh)) <= cap) px(cx + dx, cy + dy, c);
      }
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawHandle(cx, cy, ang, knotX, knotY) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // 木製の丸いトグルハンドル（木目の版画ハッチング＋照り返し）
    part(() => {
      rotBox(cx, cy, 20.5, 9.8, ang, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        // 木目カーブ
        const grain = Math.sin(v * 0.72 + Math.sin(u * 0.13) * 1.4) > 0.55;
        // 左上光源の丸み陰影
        const shade = 0.24 + (v / 9.8) * 0.42 + (grain ? 0.24 : 0);
        if (v < -3.0 && v > -6.8 && Math.abs(u) < 12) return W;
        return by(x, y) < shade ? K : W;
      });
      // 中央の切り糸結び溝
      const nx = -sa, ny = ca;
      seg(cx - nx * 9, cy - ny * 9, cx + nx * 9, cy + ny * 9, K, 2.5);
      // 金属カラー風の白筋
      seg(cx - ca * 2 - nx * 8.5, cy - sa * 2 - ny * 8.5, cx - ca * 2 + nx * 8.5, cy - sa * 2 + ny * 8.5, W, 1.5);
      // 端の丸キャップの年輪
      disc(cx + ca * 14.5, cy + sa * 14.5, 4.0, 5.5, (x, y) => (by(x, y) < 0.62 ? K : W));
      disc(cx - ca * 14.5, cy - sa * 14.5, 4.0, 5.5, (x, y) => (by(x, y) < 0.45 ? K : W));
      // 結び目の輪
      disc(knotX, knotY, 3.6, 3.6, W);
      disc(knotX, knotY, 1.5, 1.5, K);
    }, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    // 両柄がすっと外へ引き合い、糸がぴんと張る運動
    const pull = 0.5 - 0.5 * Math.cos(ph);
    const taut = Math.pow(pull, 0.7);
    const spread = taut * 6.0;

    const lx = 43 - spread * 0.65, ly = 104 + spread * 0.35;
    const rx = 113 + spread * 0.65, ry = 52 - spread * 0.35;

    const lkx = lx + 12, lky = ly - 7;
    const rkx = rx - 12, rky = ry + 7;

    // 粘土をすっと切ったあとを表す控えめな輪切り台影
    const slack = (1 - taut) * 32;
    const c1x = lkx + (rkx - lkx) * 0.32 - slack * 0.25;
    const c1y = lky + (rky - lky) * 0.32 + slack;
    const c2x = lkx + (rkx - lkx) * 0.68 + slack * 0.25;
    const c2y = lky + (rky - lky) * 0.68 + slack * 0.7;

    main.fill(0);

    // たわみ時に描く軽い動線（張り具合を伝える版画タッチ）
    if (taut > 0.65) {
      part(() => {
        for (let k = -1; k <= 1; k += 2) {
          seg(lx - 13, ly + k * 14, lx - 19, ly + k * 17, K, 1.5);
          seg(rx + 13, ry + k * 14, rx + 19, ry + k * 17, K, 1.5);
        }
      }, 1);
    }

    // 細い銀のピアノ線（輪郭付き白芯）
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, iu = 1 - u;
      const x = iu * iu * iu * lkx + 3 * iu * iu * u * c1x + 3 * iu * u * u * c2x + u * u * u * rkx;
      const y = iu * iu * iu * lky + 3 * iu * iu * u * c1y + 3 * iu * u * u * c2y + u * u * u * rky;
      pts.push([x, y]);
    }
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], W, 2.2);
      }
      // 光沢がぴんと走る（弦に沿った白い星閃光）
      const glintU = (t / FRAMES);
      const gi = Math.min(40, Math.max(0, Math.round(glintU * 40)));
      const gx = pts[gi][0], gy = pts[gi][1];
      const gr = 5 + taut * 6;
      for (let d = -Math.round(gr); d <= Math.round(gr); d++) {
        px(gx + d, gy, W);
        px(gx, gy + d, W);
      }
      disc(gx, gy, 2.8, 2.8, W);
      // 張り切った瞬間の第2きらめき
      if (taut > 0.5) {
        const mx = pts[20][0], my = pts[20][1];
        const s = (taut - 0.5) * 14;
        for (let d = -Math.round(s); d <= Math.round(s); d++) {
          px(mx + d, my - d * 0.6, W);
          px(mx + d * 0.6, my + d, W);
        }
      }
    }, 2);

    // 左右の木製丸ハンドル
    drawHandle(lx, ly, -0.52 + (1 - taut) * 0.16, lkx, lky);
    drawHandle(rx, ry, -0.52 - (1 - taut) * 0.16, rkx, rky);

    // 添えた小さな粘土のくるり削れ粒（雰囲気づくり）
    part(() => {
      const cy = 116 + Math.round(Math.sin(ph) * 2);
      disc(79, cy, 13, 6.5, (x, y) => {
        const u = (x - 79) / 13, v = (y - cy) / 6.5;
        return by(x, y) < 0.18 + Math.max(0, u * 0.35 + v * 0.65) ? K : W;
      });
      seg(67, cy - 1, 90, cy - 1, K, 1.2);
      seg(71, cy + 3, 86, cy + 3, K, 1);
    }, 2);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_wire_clay_cutter_mono;
},
function(){
const velvet_tufted_bench_mono = (() => {
  // ボタン留めの深緑ベルベット長椅子　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      disc(cx, cy, 1.5, 1.5, W);
    }, 1);
  }

  // 彫刻木脚を描く
  function drawLeg(lx, ly, h, back) {
    part(() => {
      poly([
        [lx - 6.5, ly], [lx + 6.5, ly],
        [lx + 4.5, ly + h * 0.35], [lx + 6, ly + h * 0.55],
        [lx + 2.5, ly + h * 0.85], [lx + 4.5, ly + h],
        [lx - 4.5, ly + h], [lx - 2.5, ly + h * 0.85],
        [lx - 6, ly + h * 0.55], [lx - 4.5, ly + h * 0.35]
      ], (x, y) => {
        const u = (x - lx) / 6;
        if (back) return by(x, y) < 0.72 + u * 0.2 ? K : W;
        return by(x, y) < 0.42 + u * 0.38 ? K : W;
      });
      // 挽き物節のハイライト筋
      seg(lx - 5, ly + h * 0.52, lx + 5, ly + h * 0.52, W, 1.3);
      seg(lx - 3, ly + h * 0.88, lx + 3, ly + h * 0.88, K, 1.5);
    }, 2);
  }

  // ボタン留めのタフト座標（2列・上座面）
  const tufts = [
    [45, 58], [67, 54], [89, 50], [111, 46],
    [54, 71], [76, 67], [98, 63], [118, 59]
  ];

  // 静的ベース（床影・彫刻脚・木枠・ボタン留め座面基盤）
  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    // 柔らかなベルベットの艶波（左上から右下へゆっくり滑る）
    const wavePos = (t / FRAMES) * 180 - 20;

    main.fill(0);

    // 淡い床影ハッチ
    for (let y = 118; y <= 130; y++) {
      for (let x = 22; x <= 136; x++) {
        const u = (x - 79) / 57, v = (y - 124) / 6;
        if (u * u + v * v <= 1 && ((x + y * 2) % 4 === 0)) px(x, y, K);
      }
    }

    // 奥の脚2本
    drawLeg(43, 82, 34, true);
    drawLeg(116, 70, 34, true);
    // 手前の脚2本
    drawLeg(30, 92, 34, false);
    drawLeg(104, 88, 34, false);

    // 彫り装飾の木製エプロン枠
    part(() => {
      poly([[22, 84], [107, 81], [134, 65], [134, 79], [107, 94], [22, 97]], (x, y) => {
        if (x > 107) return by(x, y) < 0.72 ? K : W;
        return by(x, y) < 0.42 + (y - 84) * 0.025 ? K : W;
      });
      // 金縁の白筋彫り
      seg(24, 89, 106, 86, W, 1.4);
      seg(108, 86, 132, 71, K, 1.2);
    }, 2);

    // ベルベット座面のふっくら本体（側面）
    part(() => {
      poly([[15, 73], [104, 69], [139, 51], [139, 68], [106, 84], [16, 88]], (x, y) => {
        const sheen = Math.exp(-Math.pow((x - wavePos) / 18, 2)) * 0.28;
        const base = x > 106 ? 0.8 : 0.62 + (y - 70) * 0.012;
        const hatch = ((x + y) % 6 === 0) ? 0.08 : 0;
        return by(x, y) < base - sheen + hatch ? K : W;
      });
      // 座面縁のパイピング玉縁コード
      seg(15, 73, 104, 69, W, 2.2);
      seg(104, 69, 139, 51, W, 2);
      // 縁の飾り鋲
      for (let i = 0; i <= 7; i++) {
        disc(22 + i * 11.5, 83 - i * 0.4, 2, 2, W);
        px(22 + i * 11.5, 83 - i * 0.4, K);
      }
    }, 2);

    // ふっくらボタン絞りのベルベット上面（ダイヤモンドの折り襞と波打つ艶）
    part(() => {
      poly([
        [15, 73], [22, 60], [50, 44], [108, 35], [135, 42], [139, 51], [104, 69]
      ], (x, y) => {
        // 最寄りのボタンとの距離で膨らみドームを表現
        let minD = 999, secondD = 999;
        for (const [bx, by0] of tufts) {
          const d = Math.hypot((x - bx) * 0.85, (y - by0) * 1.15);
          if (d < minD) { secondD = minD; minD = d; }
          else if (d < secondD) secondD = d;
        }
        // ボタン間の谷（ダイヤ縫い溝）
        const seam = Math.abs(secondD - minD) < 2.2 ? 0.28 : 0;
        const dimple = minD < 6.5 ? (6.5 - minD) * 0.08 : 0;
        const crown = Math.sin(Math.min(1, minD / 14) * Math.PI) * 0.22;
        // 滑らかに波打つベルベットの艶バンド
        const wave = Math.sin((x * 0.065 + y * 0.03) - ph) * 0.16;
        const sheen = Math.exp(-Math.pow((x + y * 0.6 - wavePos - 30) / 22, 2)) * 0.34;
        const density = 0.68 - crown - sheen - wave * 0.55 + seam + dimple;
        return by(x, y) < density ? K : W;
      });
      // ダイヤモンドのくっきり縫い線（版画線彫り）
      for (let i = 0; i < 3; i++) {
        seg(tufts[i][0], tufts[i][1], tufts[i + 5][0], tufts[i + 5][1], K, 1.4);
        seg(tufts[i + 1][0], tufts[i + 1][1], tufts[i + 4][0], tufts[i + 4][1], K, 1.4);
      }
      // ボタン留め丸ボタン（白い縁取りと黒影）
      for (const [bx, by0] of tufts) {
        disc(bx, by0, 3.2, 2.3, K);
        disc(bx - 0.6, by0 - 0.6, 1.6, 1.1, W);
      }
    }, 2);

    // 艶のピークで煌めく小星
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.35) star(36 + Math.round((t / FRAMES) * 80), 48 - Math.round((t / FRAMES) * 10), 2 + sp * 4.5);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velvet_tufted_bench_mono;
},
function(){
const electric_citrus_juicer_mono = (() => {
  // ドーム型の電動柑橘ジューサー　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 74;

    main.fill(0);

    // 淡い接地影
    for (let y = 132; y <= 142; y++) {
      for (let x = 30; x <= 122; x++) {
        const u = (x - 76) / 46, v = (y - 137) / 5;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // 白い丸型土台（ドーム家電らしい立体陰影）
    part(() => {
      poly([
        [33, 134], [30, 118], [35, 92], [113, 92], [118, 118], [115, 134]
      ], (x, y) => {
        const u = (x - cx) / 44;
        const shade = 0.04 + Math.max(0, u * 0.48 + 0.08);
        if (u < -0.58 && u > -0.78 && y > 96 && y < 126) return W;
        return by(x, y) < shade ? K : W;
      });
      disc(cx, 134, 41, 7.5, (x, y) => {
        const u = (x - cx) / 41;
        return by(x, y) < 0.25 + Math.max(0, u) * 0.45 ? K : W;
      });
      // スイッチ丸ダイヤル
      disc(cx - 12, 119, 6.5, 6.5, K);
      disc(cx - 12, 119, 4.5, 4.5, W);
      px(cx - 12, 115, K);
      // 電源小ランプ（点灯）
      disc(cx - 24, 119, 2.5, 2.5, Math.sin(ph * 2) > 0 ? W : K);
    }, 2);

    // 果汁の注ぎ口（右前方に突き出たステンレス風スパウト）
    part(() => {
      poly([[112, 95], [134, 98], [134, 105], [112, 106]], (x, y) => (y > 101 ? K : W));
      seg(114, 98, 132, 100, W, 1.8);
    }, 2);

    // 果汁の滴（注ぎ口から下の小さな受け皿へリズミカルに落ちる）
    for (let i = 0; i < 2; i++) {
      const p = (t / FRAMES + i * 0.5) % 1;
      const dy = 107 + p * 27;
      if (p < 0.88) {
        part(() => {
          disc(131, dy, 3.2 - p * 0.6, 4.8 - p * 0.4, (x, y) => (by(x, y) < 0.56 ? K : W));
          px(130, dy - 1, W);
        }, 1);
      }
    }
    // 受け皿ミニグラス
    part(() => {
      disc(131, 136, 9, 4, (x, y) => (by(x, y) < 0.42 ? K : W));
      disc(131, 135, 6.5, 2.2, W);
    }, 1);

    // 透明受け皿・果汁トレイ（土台上の白縁ドーム受け）
    part(() => {
      disc(cx, 89, 45, 13, (x, y) => {
        const u = (x - cx) / 45, v = (y - 89) / 13;
        return by(x, y) < 0.24 + v * 0.22 + Math.max(0, u * 0.35) ? K : W;
      });
      // 中に溜まった果汁プール
      disc(cx, 86, 36, 8.5, (x, y) => {
        const ripple = Math.sin(Math.hypot(x - cx, (y - 86) * 2.5) * 0.65 - ph * 2) > 0.45;
        return ripple ? W : (by(x, y) < 0.58 ? K : W);
      });
    }, 2);

    // くるりと回転する円錐の絞り部（らせんリブが回る！）
    part(() => {
      poly([
        [cx - 29, 86], [cx - 18, 59], [cx, 48], [cx + 18, 59], [cx + 29, 86]
      ], (x, y) => {
        const u = (x - cx) / 29;
        return by(x, y) < 0.14 + Math.max(0, u * 0.38) ? K : W;
      });
      // 回転する6本の縦リブ線
      for (let i = 0; i < 6; i++) {
        const ang = ph * 2 + (i * Math.PI * 2) / 6;
        const c = Math.cos(ang);
        if (Math.sin(ang) > -0.2) {
          seg(cx + c * 2, 50, cx + c * 26, 85, K, 2.1);
        }
      }
      // 白いハイライト筋
      seg(cx - 13, 60, cx - 21, 83, W, 2);
    }, 2);

    // 上に載る半分に切ったオレンジ（圧搾のように少し上下に弾む）
    const press = Math.sin(ph * 2) * 2.2;
    const oy = Math.round(35 + press);
    part(() => {
      // 外皮の半円ドーム
      disc(cx, oy - 3, 35, 22, (x, y) => {
        const u = (x - cx) / 35, v = (y - (oy - 3)) / 22;
        if (v > 0.25) return K;
        const pit = ((x + y) % 5 === 0) ? 0.14 : 0;
        return by(x, y) < 0.32 + Math.max(0, u * 0.4) + pit ? K : W;
      });
      // オレンジの断面（白いアルベド縁と放射状の房模様）
      disc(cx, oy + 7, 34, 12.5, (x, y) => {
        const dx = (x - cx) / 30, dy = (y - (oy + 7)) / 9.5;
        const r = Math.hypot(dx, dy);
        if (r > 0.94) return W;
        const ang = Math.atan2(dy, dx);
        const segGap = Math.abs(Math.sin(ang * 4.5)) < 0.14;
        if (r < 0.18 || segGap) return W;
        return by(x, y) < 0.52 ? K : W;
      });
      // 果肉から滴る小さな果汁つぶ
      if (Math.sin(ph * 2) < 0.2) {
        disc(cx - 18, oy + 20, 2, 3, K);
        disc(cx + 16, oy + 22, 1.8, 2.6, K);
      }
    }, 2);

    // 回転を伝える小さな弧状モーションライン
    const a0 = ph * 2;
    for (let i = 0; i < 6; i++) {
      const a = a0 + i * 0.22;
      px(cx + Math.cos(a) * 41, 66 + Math.sin(a) * 6, K);
      px(cx - Math.cos(a) * 41, 66 - Math.sin(a) * 6, K);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_citrus_juicer_mono;
},
function(){
const dna_ribosome_ribbon_mono = (() => {
  // 鎖を読み解くリボソーム模型　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 模様の異なる丸珠を描く（版画4パターン）
  function drawBead(cx, cy, r, kind) {
    part(() => {
      disc(cx, cy, r, r, (x, y) => {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const lum = Math.max(0, -0.45 * dx - 0.5 * dy + 0.65 * z);
        if (kind === 0) return by(x, y) < 0.72 - lum * 0.6 ? K : W;
        if (kind === 1) return ((x + y) % 3 === 0) ? K : (lum > 0.7 ? W : by(x, y) < 0.35 ? K : W);
        if (kind === 2) return lum > 0.76 ? W : by(x, y) < 0.52 ? K : W;
        return lum > 0.68 ? W : (Math.abs(dx - dy) < 0.25 ? W : K);
      });
      px(cx - r * 0.32, cy - r * 0.32, W);
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const slide = Math.sin(ph) * 6.5;

    main.fill(0);

    // 読み取り鎖（左下から右上へ流れるmRNAの丸珠リボン）
    const strandPts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const sx = 18 + u * 120;
      const sy = 114 - u * 54 + Math.sin(u * Math.PI * 2.2 - ph) * 6;
      strandPts.push([sx, sy]);
    }

    // 鎖の接続紐
    part(() => {
      for (let i = 1; i < strandPts.length; i++) {
        seg(strandPts[i - 1][0], strandPts[i - 1][1], strandPts[i][0], strandPts[i][1], W, 3.2);
      }
    }, 2);

    // 上へ伸びる新合成ペプチド鎖の丸珠（リボソーム上部出口からゆらゆら伸びる）
    const rcx = 76 + slide;
    const rcy = 81 - slide * 0.42;
    const tailCount = 5;
    for (let i = tailCount; i >= 1; i--) {
      const u = i / tailCount;
      const tx = rcx - 6 - u * 26 + Math.sin(ph * 1.0 + i * 0.9) * 5;
      const ty = rcy - 24 - u * 34 + Math.cos(ph + i * 0.7) * 2.5;
      if (i < tailCount) {
        const nx = rcx - 6 - ((i + 1) / tailCount) * 26 + Math.sin(ph + (i + 1) * 0.9) * 5;
        const ny = rcy - 24 - ((i + 1) / tailCount) * 34 + Math.cos(ph + (i + 1) * 0.7) * 2.5;
        seg(tx, ty, nx, ny, K, 2.5);
      }
      drawBead(tx, ty, 6.4 - u * 0.8, (i + 1) % 4);
    }

    // 鎖上の各丸珠（リボソームの裏側）
    for (let i = 0; i < strandPts.length; i++) {
      const [bx, by0] = strandPts[i];
      if (Math.hypot(bx - rcx, by0 - rcy) > 18) {
        drawBead(bx, by0, 6.5, (i + Math.floor(t / 9)) % 4);
      }
    }

    // 二連リボソームカプセル（下サブユニット）
    part(() => {
      disc(rcx + 3, rcy + 14, 29, 17, (x, y) => {
        const u = (x - (rcx + 3)) / 29, v = (y - (rcy + 14)) / 17;
        const d = u * u + v * v;
        if (u < -0.15 && v < -0.1 && d > 0.3 && d < 0.75) return W;
        return by(x, y) < 0.36 + Math.max(0, u * 0.35 + v * 0.45) ? K : W;
      });
      // カプセルの機械的な合わせ筋
      seg(rcx - 24, rcy + 12, rcx + 30, rcy + 12, K, 2);
      seg(rcx - 10, rcy + 15, rcx - 10, rcy + 27, K, 1.5);
    }, 3);

    // 二連リボソームカプセル（上サブユニット・より大きく丸い殻）
    part(() => {
      disc(rcx - 1, rcy - 10, 34, 23, (x, y) => {
        const u = (x - (rcx - 1)) / 34, v = (y - (rcy - 10)) / 23;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lum = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        // 強いガラス風の白い艶帯
        if (u > -0.68 && u < -0.22 && v > -0.62 && v < -0.16) return W;
        return by(x, y) < 0.74 - lum * 0.68 ? K : W;
      });
      // 溝ハッチ
      seg(rcx + 12, rcy - 22, rcx + 22, rcy - 8, K, 1.8);
      seg(rcx - 28, rcy - 4, rcx + 26, rcy - 4, W, 1.6);
      // 出口のノズルリング
      disc(rcx - 7, rcy - 29, 8.5, 4, (x, y) => (by(x, y) < 0.65 ? K : W));
      disc(rcx - 7, rcy - 29, 4.5, 2, K);
    }, 3);

    // 読み取りスロットから漏れる白い閃光（解析中サイン）
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    if (pulse > 0.35) {
      const gx = rcx + 16, gy = rcy + 2;
      const gr = Math.round(3 + pulse * 5);
      part(() => {
        for (let i = -gr; i <= gr; i++) { px(gx + i, gy, W); px(gx, gy + i, W); }
      }, 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dna_ribosome_ribbon_mono;
},
function(){
const hongkong_egg_waffle_mono = (() => {
  // 丸い玉が連なる香港エッグワッフル　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 六角形ハニカム状に並んだエッグ玉の相対座標（26個）
  const puffs = [];
  const rows = [
    { r: -2, n: 3 },
    { r: -1, n: 4 },
    { r: 0, n: 5 },
    { r: 1, n: 4 },
    { r: 2, n: 3 }
  ];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const lx = (i - (row.n - 1) * 0.5) * 23;
      const ly = row.r * 19;
      puffs.push([lx, ly]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const bounce = Math.sin(ph) * 2.8;
    const squash = 1 + Math.sin(ph) * 0.025;
    const cx = 78;
    const cy = Math.round(90 + bounce);

    main.fill(0);

    // 淡い接地影
    for (let y = 134; y <= 143; y++) {
      for (let x = 36; x <= 122; x++) {
        const u = (x - 79) / 43, v = (y - 138.5) / 4.5;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // 下に敷いた小さな白い紙スリーブ（角折り紙袋）
    part(() => {
      poly([[46, cy + 16], [110, cy + 16], [103, cy + 48], [53, cy + 48]], (x, y) => {
        const stripe = ((x % 12) < 2) ? 0.25 : 0.04;
        return by(x, y) < stripe ? K : W;
      });
      seg(48, cy + 23, 108, cy + 23, K, 1.5);
    }, 2);

    // ワッフルの連結パリパリ膜（背景の薄い六角ウェブ）
    part(() => {
      disc(cx, cy - 4, 56 * squash, 44 / squash, (x, y) => (by(x, y) < 0.78 ? K : W));
    }, 2);

    // 蜂の巣状に連なる焼きたて黄金丸玉（奥から手前に重ね描き）
    for (const [lx, ly] of puffs) {
      const px0 = cx + lx * squash;
      const py0 = cy - 6 + ly * 0.88 / squash;
      part(() => {
        disc(px0, py0, 12.2, 11.2, (x, y) => {
          const u = (x - px0) / 12.2, v = (y - py0) / 11.2;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const lum = Math.max(0, -0.45 * u - 0.58 * v + 0.65 * z);
          // 焼き目の濃い外周と明るい丸ツヤ
          if (u < -0.1 && u > -0.52 && v < -0.1 && v > -0.56) return W;
          return by(x, y) < 0.72 - lum * 0.7 ? K : W;
        });
      }, 2);
    }

    // 立ち昇る香ばしい湯気リボン（3本が滑らかに揺れて消える）
    for (let s = 0; s < 3; s++) {
      const p = (t / FRAMES + s * 0.33) % 1;
      const sx0 = 52 + s * 26;
      const startY = 44 - p * 18;
      const len = 16 + Math.sin(p * Math.PI) * 14;
      part(() => {
        let lx = sx0, ly = startY + len;
        for (let i = 1; i <= 14; i++) {
          const u = i / 14;
          const x = sx0 + Math.sin(u * Math.PI * 2.2 + ph + s * 1.8) * (4.5 + u * 2.5);
          const y = startY + len * (1 - u);
          if (p < 0.86) seg(lx, ly, x, y, W, 3.2 - u * 1.8);
          lx = x; ly = y;
        }
      }, 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hongkong_egg_waffle_mono;
},
function(){
const golden_bell_ripple_fx_mono = (() => {
  // 澄んだ鐘音が広がる黄金の共鳴輪　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 9 || yi < 9 || xi > N - 10 || yi > N - 10) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(9, y0 - e), maxY = Math.min(N - 10, y1 + e);
    const minX = Math.max(9, x0 - e), maxX = Math.min(N - 10, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const d = Math.round(ir * 0.55);
      for (let i = -d; i <= d; i++) { px(cx + i, cy + i, W); px(cx + i, cy - i, W); }
      disc(cx, cy, Math.max(1.5, ir * 0.24), Math.max(1.5, ir * 0.24), W);
    }, 1);
  }

  // 八角形の共鳴波紋リングを描く
  function octagonRing(cx, cy, r, thickness, rot, dotted, shade) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = pts[i], b = pts[(i + 1) % 8];
        if (dotted) {
          const st = 10;
          for (let j = 0; j < st; j += 2) {
            const u0 = j / st, u1 = (j + 1.15) / st;
            seg(
              a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0,
              a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1,
              (x, y) => (by(x, y) < shade ? K : W), thickness
            );
          }
        } else {
          seg(a[0], a[1], b[0], b[1], (x, y) => (by(x, y) < shade ? K : W), thickness);
          // 八角頂点の小さな飾節
          disc(a[0], a[1], thickness * 0.72, thickness * 0.72, W);
        }
      }
    }, 2);
  }

  // 音粒の周回角度リスト
  const beads = [
    { a: 0.2, lag: 0.0, big: true },
    { a: 1.15, lag: 0.22, big: false },
    { a: 2.05, lag: 0.48, big: true },
    { a: 3.1, lag: 0.14, big: false },
    { a: 4.15, lag: 0.64, big: true },
    { a: 5.2, lag: 0.36, big: false }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 78, cy = 78;

    main.fill(0);

    // 外周で穏やかに常時呼吸する固定の細八角フレーム（占有率の安定）
    const frameR = 60 + Math.sin(ph) * 2.5;
    octagonRing(cx, cy, frameR, 2.2, Math.PI / 8, true, 0.28);

    // 放射状の繊細な鐘音光線
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const r0 = 18 + Math.sin(ph * 2 + i) * 3;
        const r1 = 53 + Math.sin(ph + i * 0.9) * 5;
        seg(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, K, 1.3);
      }
    }, 1);

    // 中心から外へ波打って広がる3重の八角波紋
    for (let k = 0; k < 3; k++) {
      const p = (t / FRAMES + k / 3) % 1;
      const r = 13 + p * 49;
      const thick = 5.4 * (1 - p * 0.62);
      const dotted = p > 0.72;
      const shade = p < 0.35 ? 0.08 : p < 0.7 ? 0.26 : 0.45;
      octagonRing(cx, cy, r, Math.max(1.8, thick), p * 0.14 + Math.PI / 8, dotted, shade);
    }

    // 中心の澄んだ黄金スターコア（版画二重光輪）
    const core = 1 + Math.sin(ph * 2) * 0.16;
    part(() => {
      disc(cx, cy, 13 * core, 13 * core, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / (13 * core);
        return by(x, y) < Math.max(0, d - 0.38) * 0.75 ? K : W;
      });
    }, 2);
    star(cx, cy, 15 * core);

    // 外周へきらめきながら舞う音粒たち
    for (const b of beads) {
      const p = (t / FRAMES + b.lag) % 1;
      const r = 20 + p * 42;
      const ang = b.a + ph * 0.35;
      const bx = cx + Math.cos(ang) * r;
      const by0 = cy + Math.sin(ang) * r;
      const sr = (b.big ? 7.5 : 5.2) * Math.sin(p * Math.PI);
      if (sr > 2.2) star(bx, by0, sr);
      else if (sr > 0.6) part(() => disc(bx, by0, 1.8, 1.8, W), 1);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_bell_ripple_fx_mono;
},
function(){
const cotton_ball_jar_med_mono = (() => {
  // 脱脂綿のガラスキャニスター　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      disc(cx, cy, 1.4, 1.4, W);
    }, 1);
  }

  // ガラス容器内に詰まった脱脂綿球の配置
  const cottons = [
    [55, 118, 12], [79, 120, 13], [102, 117, 12],
    [66, 102, 13], [92, 101, 13],
    [54, 88, 11.5], [79, 86, 13.5], [103, 89, 11.5],
    [66, 72, 12], [90, 71, 12],
    [78, 63, 11]
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const lift = Math.max(0, Math.sin(ph)) * 11;
    const tilt = Math.sin(ph) * 0.055;
    const sheenPos = 24 + (t / FRAMES) * 112;
    const cx = 78;

    main.fill(0);

    // 淡い接地影
    for (let y = 132; y <= 142; y++) {
      for (let x = 36; x <= 122; x++) {
        const u = (x - 79) / 43, v = (y - 137) / 5;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // ガラス円筒キャニスター背面（薄いガラス影と底厚）
    part(() => {
      poly([[37, 128], [37, 52], [119, 52], [119, 128]], (x, y) => {
        const u = (x - cx) / 41;
        const rimShade = Math.abs(u) > 0.72 ? 0.34 : 0.07;
        return by(x, y) < rimShade + (y > 118 ? 0.24 : 0) ? K : W;
      });
      disc(cx, 128, 41, 10, (x, y) => {
        const u = (x - cx) / 41;
        return by(x, y) < 0.24 + Math.abs(u) * 0.35 ? K : W;
      });
      // 厚いガラス底の屈折二重線
      disc(cx, 125, 34, 6.2, (x, y) => (by(x, y) < 0.14 ? K : W));
    }, 3);

    // 容器越しに透けて見えるふんわり脱脂綿球の山
    for (const [bx, by0, br] of cottons) {
      part(() => {
        disc(bx, by0, br, br * 0.92, (x, y) => {
          const u = (x - bx) / br, v = (y - by0) / (br * 0.92);
          const d = Math.hypot(u, v);
          // 綿らしい軽やかな輪郭ドット影
          const fluff = Math.sin(Math.atan2(v, u) * 7) * 0.08;
          const shade = d > 0.68 + fluff ? 0.32 : Math.max(0, (u * 0.22 + v * 0.32) * 0.42);
          return by(x, y) < shade ? K : W;
        });
      }, 1);
    }

    // ガラス表面の縦反射ハイライト・清潔な斜め光沢・小さな十字医療ラベル
    for (let y = 55; y <= 122; y++) {
      for (let x = 39; x <= 117; x++) {
        // 滑る斜めの清潔ガラス光沢帯
        const diag = x - (y - 60) * 0.55;
        if (Math.abs(diag - sheenPos) < 4.5 && by(x, y) < 0.92) {
          main[y * N + x] = W;
        }
        // 左端の細長いガラス映り込み線
        if (x >= 43 && x <= 46 && y >= 59 && y <= 118) {
          main[y * N + x] = W;
        }
        if (x >= 49 && x <= 50 && y >= 62 && y <= 98) {
          main[y * N + x] = W;
        }
      }
    }

    // 前面ガラス縁の繊細な横カーブ線と医療用ラベルバッジ
    part(() => {
      // 小さな角丸十字マークラベル（ガラス右側）
      poly([[94, 87], [112, 87], [112, 105], [94, 105]], W);
      seg(103, 91, 103, 101, K, 3.2);
      seg(98, 96, 108, 96, K, 3.2);
    }, 2);

    // ガラス口縁リング
    part(() => {
      disc(cx, 51, 41, 9.5, (x, y) => {
        const d = Math.hypot((x - cx) / 41, (y - 51) / 9.5);
        if (d < 0.84) return 0;
        return by(x, y) < 0.2 ? K : W;
      });
      // 手前口縁のハイライト弧
      for (let i = -30; i <= 30; i++) {
        const x = cx + i;
        const y = 51 + Math.sqrt(Math.max(0, 1 - (i / 41) ** 2)) * 9;
        px(x, y, W);
        px(x, y + 1, K);
      }
    }, 2);

    // 少し持ち上がる銀色の金属蓋＆丸ノブ（回転傾き付き）
    const ly = 44 - lift;
    const dxT = Math.sin(tilt) * 16;
    part(() => {
      // 蓋の円筒スカート部（細かい縦ハッチの金属質感）
      poly([
        [cx - 43, ly - dxT * 0.25], [cx + 43, ly + dxT * 0.25],
        [cx + 43, ly + 11 + dxT * 0.25], [cx - 43, ly + 11 - dxT * 0.25]
      ], (x, y) => {
        const u = (x - cx) / 43;
        const band = Math.abs(u + 0.35) < 0.16 ? 0.0 : (Math.abs(u - 0.55) < 0.12 ? 0.1 : 0.45);
        const hatch = ((x % 4) === 0) ? 0.18 : 0;
        return by(x, y) < band + hatch + Math.max(0, u * 0.3) ? K : W;
      });
      // 蓋の上面ドーム
      disc(cx, ly, 43, 10.5, (x, y) => {
        const u = (x - cx) / 43;
        const glint = Math.abs(u + 0.28) < 0.22 ? 0.0 : 0.3;
        return by(x, y) < glint + Math.max(0, u * 0.35) ? K : W;
      });
      // 蓋の小さな丸つまみ
      disc(cx + dxT * 0.2, ly - 11, 9.5, 9, (x, y) => {
        const u = (x - (cx + dxT * 0.2)) / 9.5, v = (y - (ly - 11)) / 9;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lum = Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        if (u > -0.55 && u < -0.1 && v > -0.55 && v < -0.1) return W;
        return by(x, y) < 0.68 - lum * 0.62 ? K : W;
      });
    }, 3);

    // 清潔なきらめき
    const sp = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp > 0.3) star(32, 60 + Math.round(Math.sin(ph) * 3), 2 + sp * 5);
    if (sp > 0.45) star(126, 48 - Math.round(lift * 0.3), 2 + sp * 4);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_ball_jar_med_mono;
},
function(){
const sparkling_blood_orange_mono = (() => {
  // 深紅のブラッドオレンジ炭酸杯　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // 炭酸の泡（上昇ループ用データ）
  const bubbles = [
    { x: 58, r: 2.8, lag: 0.05, spd: 1 },
    { x: 69, r: 2.0, lag: 0.32, spd: 2 },
    { x: 77, r: 3.3, lag: 0.54, spd: 1 },
    { x: 88, r: 2.2, lag: 0.18, spd: 2 },
    { x: 96, r: 2.9, lag: 0.72, spd: 1 },
    { x: 64, r: 1.8, lag: 0.85, spd: 2 },
    { x: 82, r: 2.4, lag: 0.42, spd: 1 }
  ];

  function drawCitrusSlice(cx, cy, r, ang) {
    part(() => {
      // 外皮リング
      disc(cx, cy, r, r, K);
      // 白い内皮（アルベド）
      disc(cx, cy, r - 2.6, r - 2.6, W);
      // 深紅の果肉房（8分割の版画コントラスト）
      disc(cx, cy, r - 5.2, r - 5.2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const rr = Math.hypot(dx, dy) / (r - 5.2);
        const a = Math.atan2(dy, dx) + ang;
        const sep = Math.abs(Math.sin(a * 4)) < 0.16;
        if (rr < 0.2 || sep) return W;
        return by(x, y) < 0.68 + (rr * 0.22) ? K : W;
      });
    }, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const cx = 74;

    main.fill(0);

    // 淡い接地影
    for (let y = 132; y <= 142; y++) {
      for (let x = 40; x <= 110; x++) {
        const u = (x - 75) / 35, v = (y - 137) / 5;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // グラス縁に載るブラッドオレンジ輪切り（わずかに揺れる）
    const rock = Math.sin(ph) * 0.08;
    drawCitrusSlice(104, 42 + Math.round(Math.sin(ph) * 1.8), 22, rock);

    // ストロー（細いストライプ柄）
    part(() => {
      seg(68, 52, 54, 16, (x, y) => ((y % 8) < 3 ? K : W), 6.2);
      seg(67, 52, 53, 16, W, 1.5);
    }, 2);

    // 背の低い透明ハイボールグラス本体（深紅グラデの炭酸飲料入り）
    part(() => {
      // グラス外形
      poly([[42, 46], [106, 46], [101, 132], [47, 132]], (x, y) => {
        const top = 54;
        const v = (y - top) / 76;
        const u = (x - cx) / 31;
        if (y < top) {
          // 縁の上の透明ガラス部
          return Math.abs(u) > 0.8 ? (by(x, y) < 0.25 ? K : W) : W;
        }
        // 厚底の透明ガラス層
        if (y > 123) {
          return by(x, y) < 0.2 + Math.abs(u) * 0.28 ? K : W;
        }
        // 深紅のブラッドオレンジ果汁（上は明るく泡立ち、底へ向かって重厚な網点黒）
        const depth = 0.28 + v * 0.56 + Math.abs(u) * 0.14;
        return by(x, y) < depth ? K : W;
      });
      // 中に浮かぶ氷のブロック2個（鋭い白いガラス面）
      const iceBob = Math.sin(ph - 0.6) * 2;
      poly([[50, 66 + iceBob], [69, 61 + iceBob], [73, 79 + iceBob], [54, 83 + iceBob]], (x, y) => (by(x, y) < 0.14 ? K : W));
      seg(51, 66 + iceBob, 69, 61 + iceBob, W, 1.8);
      poly([[71, 78 - iceBob * 0.7], [91, 73 - iceBob * 0.7], [95, 92 - iceBob * 0.7], [75, 96 - iceBob * 0.7]], (x, y) => (by(x, y) < 0.18 ? K : W));
      seg(72, 78 - iceBob * 0.7, 91, 73 - iceBob * 0.7, W, 1.8);
      // 液中に沈んだ半輪切りブラッドオレンジ
      disc(65, 108, 17, 11, (x, y) => {
        const dx = x - 65, dy = y - 108;
        const r = Math.hypot(dx / 17, dy / 11);
        if (r > 0.85) return W;
        const sep = Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.18;
        return sep ? W : K;
      });
      // 垂直ガラス反射ハイライト筋
      seg(47, 50, 50, 121, W, 2.8);
      seg(52, 53, 54, 92, W, 1.3);
      // 厚底屈折ライン
      disc(cx, 132, 27, 5.2, (x, y) => (by(x, y) < 0.3 ? K : W));
      // 液面の炭酸フォーム・泡ライン
      disc(cx, 54, 30, 5.2, (x, y) => {
        const fizz = Math.sin(x * 0.6 + ph * 2) > 0.25;
        return fizz ? W : (by(x, y) < 0.28 ? K : W);
      });
      // 口縁の楕円リング
      for (let i = -32; i <= 32; i++) {
        const x = cx + i;
        const dy = Math.sqrt(Math.max(0, 1 - (i / 32) ** 2)) * 5.2;
        px(x, 46 - dy, K);
        px(x, 46 + dy, K);
        if (i > -24 && i < 18) px(x, 47 + dy, W);
      }
    }, 3);

    // ぱちぱち昇る炭酸の泡（グラス内＋水面ではじける飛沫）
    for (const b of bubbles) {
      const p = (t / FRAMES * b.spd + b.lag) % 1;
      const bx = b.x + Math.sin(p * Math.PI * 3 + b.lag * 9) * 3.2;
      const by0 = 118 - p * 65;
      part(() => {
        disc(bx, by0, b.r, b.r, W);
        if (b.r > 2.2) px(bx + 0.6, by0 + 0.6, K);
      }, 1);
      // はじける小泡（上空）
      if (p > 0.86) {
        const q = (p - 0.86) / 0.14;
        px(bx - q * 3, 46 - q * 11, K);
        px(bx + q * 3, 45 - q * 13, W);
      }
    }

    // グラス上部で弾けるきらめき泡つぶ
    const f1 = (t / FRAMES) % 1;
    const f2 = (t / FRAMES + 0.45) % 1;
    part(() => {
      disc(64 + Math.sin(ph) * 4, 38 - f1 * 14, 2.2, 2.2, W);
      disc(84 - Math.cos(ph) * 3, 41 - f2 * 15, 2.8, 2.8, W);
    }, 1);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sparkling_blood_orange_mono;
},
function(){
const solar_weather_station_mono = (() => {
  // 風向羽根と太陽電池の気象計　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 7 || yi < 7 || xi > N - 8 || yi > N - 8) return;
    const v = typeof c === "function" ? c(xi, yi) : c;
    if (!v) return;
    cur[yi * N + xi] = v;
    if (xi < x0) x0 = xi;
    if (xi > x1) x1 = xi;
    if (yi < y0) y0 = yi;
    if (yi > y1) y1 = yi;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function seg(ax, ay, bx, by2, c, w = 1) {
    const st = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by2 - ay))));
    for (let i = 0; i <= st; i++) {
      const u = i / st;
      const x = ax + (bx - ax) * u, y = ay + (by2 - ay) * u;
      if (w <= 1.2) px(x, y, c);
      else disc(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(fn, e = 2) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    const minY = Math.max(7, y0 - e), maxY = Math.min(N - 8, y1 + e);
    const minX = Math.max(7, x0 - e), maxX = Math.min(N - 8, x1 + e);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) main[i] = K;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function star(cx, cy, r) {
    const ir = Math.round(r);
    if (ir < 2) return;
    part(() => {
      for (let i = -ir; i <= ir; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      disc(cx, cy, 1.8, 1.8, W);
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const mx = 74;

    main.fill(0);

    // 淡い接地影
    for (let y = 135; y <= 143; y++) {
      for (let x = 44; x <= 106; x++) {
        const u = (x - 75) / 31, v = (y - 139) / 4;
        if (u * u + v * v <= 1 && ((x + y) % 3 === 0)) px(x, y, K);
      }
    }

    // 三脚台座と細い主支柱
    part(() => {
      seg(mx, 108, mx - 25, 138, K, 4);
      seg(mx, 108, mx + 25, 138, K, 4);
      seg(mx, 108, mx, 139, K, 4);
      // 補強リング
      seg(mx - 15, 125, mx + 15, 125, K, 2.2);
      // 主支柱
      poly([[mx - 3, 28], [mx + 3, 28], [mx + 3.5, 114], [mx - 3.5, 114]], (x, y) => (x < mx ? W : K));
      // 横アーム（左：風速カップ、右：センサー＆送信部）
      seg(mx - 38, 49, mx + 37, 49, K, 3.2);
      seg(mx, 78, mx + 35, 78, K, 2.8);
      seg(mx - 32, 92, mx, 92, K, 2.8);
    }, 2);

    // 左アームの3カップ風速計（ぐるぐる回転）
    const ax = mx - 38, ay = 49;
    part(() => {
      seg(ax, ay, ax, ay - 14, K, 2.5);
      for (let i = 0; i < 3; i++) {
        const a = ph * 2 + (i * Math.PI * 2) / 3;
        const cx = ax + Math.cos(a) * 14;
        const cy = ay - 13 + Math.sin(a) * 4;
        seg(ax, ay - 13, cx, cy, K, 1.8);
        disc(cx, cy, 4.4, 4.4, (x, y) => (Math.cos(a) > 0 ? W : by(x, y) < 0.65 ? K : W));
      }
    }, 2);

    // 左中段の太陽電池パネル（格子セル＋光の通り抜け）
    const glint = (t / FRAMES) * 60 - 10;
    part(() => {
      poly([[22, 108], [32, 74], [62, 68], [52, 103]], (x, y) => {
        // 白い外枠
        const onEdge = x < 26 || x > 58 || y < 74 || y > 100;
        if (onEdge) return W;
        const u = (x - 26) / 32, v = (y - 74) / 28;
        const grid = (Math.abs((u * 3) % 1) < 0.14) || (Math.abs((v * 4) % 1) < 0.14);
        if (grid) return W;
        // 滑らかな太陽反射帯
        const dist = Math.abs((x - 22) + (y - 70) - glint);
        if (dist < 6.5) return W;
        return by(x, y) < 0.72 + u * 0.12 ? K : W;
      });
    }, 2);

    // 右中段の白い百葉箱センサーシールド（段々ルーバーの版画陰影）
    part(() => {
      const sx = mx + 36;
      for (let i = 0; i < 5; i++) {
        const sy = 64 + i * 7.2;
        poly([[sx - 13, sy + 4], [sx - 8, sy], [sx + 8, sy], [sx + 13, sy + 4]], (x, y) => {
          return y > sy + 2 ? (by(x, y) < 0.55 ? K : W) : W;
        });
      }
      // 下部センサー筒
      poly([[sx - 7, 100], [sx + 7, 100], [sx + 6, 110], [sx - 6, 110]], (x, y) => (x > sx + 2 ? K : W));
    }, 2);

    // 右上送信アンテナと点滅緑LEDランプ（星閃光）
    const tx = mx + 37, ty = 49;
    const ledOn = Math.sin(ph * 2) > 0.05;
    part(() => {
      poly([[tx - 7, ty - 2], [tx + 7, ty - 2], [tx + 7, ty + 13], [tx - 7, ty + 13]], (x, y) => (by(x, y) < 0.28 ? K : W));
      seg(tx, ty - 2, tx, ty - 24, K, 2.2);
      disc(tx, ty - 25, 3.6, 3.6, ledOn ? W : K);
    }, 2);
    if (ledOn) {
      const pulse = Math.sin(ph * 2);
      star(tx, ty - 25, 4 + pulse * 6);
      // 送信波紋アーク
      for (let w = 0; w < 2; w++) {
        const r = 8 + w * 6 + pulse * 3;
        for (let a = -0.9; a <= 0.9; a += 0.14) {
          px(tx + Math.cos(a) * r, ty - 25 + Math.sin(a) * r, K);
          px(tx - Math.cos(a) * r, ty - 25 + Math.sin(a) * r, K);
        }
      }
    }

    // 頂上のくるり回る風向羽根（矢印＋尾翼が立体回転）
    const vy = 26;
    const yaw = Math.sin(ph) * 0.95;
    const span = Math.cos(yaw) * 32;
    part(() => {
      disc(mx, vy, 3.8, 3.8, K);
      // 矢の軸棒
      seg(mx - span, vy, mx + span, vy, K, 2.6);
      // 矢じり（先端）
      poly([
        [mx + span + Math.sign(span || 1) * 9, vy],
        [mx + span - Math.sign(span || 1) * 2, vy - 7],
        [mx + span - Math.sign(span || 1) * 2, vy + 7]
      ], K);
      // 尾翼の台形羽根
      poly([
        [mx - span, vy - 2],
        [mx - span - Math.sign(span || 1) * 11, vy - 9],
        [mx - span - Math.sign(span || 1) * 9, vy + 8],
        [mx - span, vy + 2]
      ], (x, y) => (by(x, y) < 0.25 ? K : W));
      // 方位十字（N-S小プレート）
      seg(mx - 12, vy + 9, mx + 12, vy + 9, K, 1.8);
    }, 2);

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_weather_station_mono;
},
function(){
const desert_canyon_star_arch_mono = (() => {
  // 天然の石アーチから望む銀河　12fps・48コマ（角丸ミニチュア版画タイル）
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const by = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // 角丸タイル範囲（12..143 → 132x132, 占有率84.6%, 四辺12px余白）
  const X0 = 12, Y0 = 12, X1 = 143, Y1 = 143, RAD = 18;
  function tileDist(x, y) {
    const cx = Math.max(X0 + RAD, Math.min(X1 - RAD, x));
    const cy = Math.max(Y0 + RAD, Math.min(Y1 - RAD, y));
    const dx = x - cx, dy = y - cy;
    return RAD - Math.hypot(dx, dy);
  }

  // 静的な背景版画バッファ（枠・砂岩アーチ・地層線・夜空と天の川ベース）
  const bg = new Uint32Array(N * N);
  const isSkyMask = new Uint8Array(N * N);

  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      const idx = y * N + x;
      const td = tileDist(x, y);
      if (td < 0) continue;
      // 外枠の引き締まった黒ボーダー＋白いマット細縁
      if (td < 3.0) { bg[idx] = K; continue; }
      if (td < 4.4) { bg[idx] = W; continue; }

      // 砂岩の巨大アーチ開口（中央がぽっかり夜空へ開く）
      const ax = (x - 78) / 43;
      const ay = (y - 98) / 56;
      const archDist = Math.hypot(ax, ay);
      const rockRough = Math.sin(y * 0.24) * 0.045 + Math.cos(x * 0.19) * 0.035;
      const horizonY = 113 + Math.sin(x * 0.11) * 3.5 + (hash2(x >> 1, 7) - 0.5) * 2.2;
      const inArchOpening = y < horizonY && archDist < (1.0 - rockRough);
      const isFarMesa = y >= 103 + Math.sin(x * 0.14) * 4 + Math.cos(x * 0.3) * 2 && y < horizonY;

      if (inArchOpening && !isFarMesa) {
        isSkyMask[idx] = 1;
        // 対角線に流れる天の川（左下→右上）
        const mwLine = ((x - 42) * 0.72 + (y - 102) * 0.69) - 52;
        const mwCross = ((x - 78) * 0.69 - (y - 68) * 0.72);
        const core = Math.exp(-(mwCross * mwCross) / 420);
        const dust = Math.exp(-Math.pow(mwCross + Math.sin(mwLine * 0.12) * 5, 2) / 55);
        const swirl = Math.sin(x * 0.15 + y * 0.12) * 0.09;
        // 深い夜空の黒に天の川の白霧が浮かび上がる版画階調
        let darkProb = 0.94 - core * 0.58 + dust * 0.34 + swirl;
        if (y > 96) darkProb -= (y - 96) * 0.015; // 地平線近くの淡い薄明
        bg[idx] = by(x, y) < darkProb ? K : W;
        // 固定の微細な星粒
        if (hash2(x, y) > 0.986 && core > 0.18) bg[idx] = W;
        else if (hash2(x, y) > 0.993) bg[idx] = W;
      } else if (isFarMesa && inArchOpening) {
        // 遠景の砂漠メサ（控えめな白縁シルエット）
        const rim = y <= 105 + Math.sin(x * 0.14) * 4 + Math.cos(x * 0.3) * 2;
        bg[idx] = rim ? W : (by(x, y) < 0.85 ? K : W);
      } else {
        // 巨大な砂岩アーチのシルエット＋地層の横刻みと天の川の照り返し縁
        const onInnerRim = y < horizonY && archDist < (1.075 - rockRough);
        if (onInnerRim) {
          bg[idx] = by(x, y) < 0.25 ? K : W;
        } else {
          // 水平の堆積岩ストライプとクロスハッチ影
          const strata = Math.sin(y * 0.36 + Math.sin(x * 0.08) * 1.4);
          const ground = y > horizonY + 12;
          let d = ground ? 0.92 : 0.86;
          if (strata > 0.72) d -= 0.22;
          if (y > 32 && y < 48 && Math.abs(x - 78) < 40 && by(x, y) < 0.25) d -= 0.18;
          if (y > horizonY + 4 && strata < -0.55) d -= 0.12;
          bg[idx] = by(x, y) < d ? K : W;
        }
      }
    }
  }

  // 瞬く星たちの位置・位相
  const stars = [
    [54, 62, 0.0, 4], [72, 54, 1.1, 5], [91, 61, 2.2, 4],
    [66, 73, 3.3, 3], [84, 72, 4.1, 5], [103, 76, 5.0, 3],
    [49, 82, 1.8, 3], [96, 86, 2.9, 4], [77, 84, 0.7, 3],
    [60, 91, 4.7, 3], [82, 46, 3.8, 4]
  ];

  function plot(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < X0 + 5 || yi < Y0 + 5 || xi > X1 - 5 || yi > Y1 - 5) return;
    if (isSkyMask[yi * N + xi]) main[yi * N + xi] = c;
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    main.set(bg);

    // 瞬く星々（小さな十字と丸の明滅）
    for (const [sx, sy, lag, maxR] of stars) {
      const tw = 0.5 + 0.5 * Math.sin(ph * 2 + lag);
      if (tw > 0.25) {
        const r = Math.round(1 + tw * (maxR - 1.5));
        for (let i = -r; i <= r; i++) {
          plot(sx + i, sy, W);
          plot(sx, sy + i, W);
        }
        if (tw > 0.75) {
          plot(sx - 1, sy - 1, W);
          plot(sx + 1, sy - 1, W);
          plot(sx - 1, sy + 1, W);
          plot(sx + 1, sy + 1, W);
        }
      }
    }

    // アーチ越しに一筋の流れ星が横切る（周期的前半〜中盤で優雅に走る）
    const p = t / FRAMES;
    if (p >= 0.12 && p <= 0.58) {
      const u = (p - 0.12) / 0.46;
      const hx = 46 + u * 64;
      const hy = 52 + u * 30;
      const tailLen = 22 * Math.sin(u * Math.PI);
      for (let i = 0; i <= Math.ceil(tailLen); i++) {
        const k = i / Math.max(1, tailLen);
        const tx = hx - i * 0.9;
        const ty = hy - i * 0.42;
        if (k < 0.7 || (i & 1) === 0) plot(tx, ty, W);
        if (k < 0.28) { plot(tx, ty - 1, W); plot(tx, ty + 1, W); }
      }
      plot(hx, hy, W);
      plot(hx + 1, hy, W);
      plot(hx, hy + 1, W);
    }

    // 砂漠の縁に揺れるかすかな星座きらめき（固定位置で微動）
    const gl = 0.5 + 0.5 * Math.sin(ph * 3);
    if (gl > 0.5) {
      plot(109, 92, W);
      plot(42, 95, W);
    }

    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_canyon_star_arch_mono;
}
]);
