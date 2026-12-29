window.pixelBatch("7091-hi",[
function(){
const pottery_wire_clay_cutter_hi = (() => {
  // 粘土を切り離す木柄の切り糸　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.65) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function sparkle(cx, cy, r, c1, c2, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) <= Math.max(1, Math.floor(r * 0.35)) ? c2 : c1;
        px(cx + i, cy, col);
        px(cx, cy + i, col);
      }
      if (r >= 4) {
        const d = Math.floor(r * 0.45);
        for (let i = -d; i <= d; i++) {
          px(cx + i, cy + i, c1);
          px(cx + i, cy - i, c1);
        }
      }
    }, edge, 1);
  }

  const outWood = rgb("#3b1216"), outMetal = rgb("#283042");
  const woodR = R("#5c1618", "#87201e", "#b52f24", "#d9452e", "#f06a45", "#ff9e78", "#ffd4b8");
  const brassR = R("#5c3a14", "#99651d", "#cf9a2c", "#f2cf5c", "#fff3ab");
  const steelR = R("#4d5a70", "#76859e", "#a4b3c9", "#d4dfee", "#ffffff");

  // ろくろ挽き風の丸い木製ハンドルを描画
  function drawHandle(cx, cy, ang, dirSign) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    // ワイヤー固定用の真鍮リング金具
    part(() => {
      const fx = cx + sa * 12 * dirSign;
      const fy = cy - ca * 12 * dirSign;
      oval(fx, fy, 4.5, 4.5, (x, y) => {
        const u = (x - fx) / 4.5, v = (y - fy) / 4.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(brassR, 0.25 + 0.72 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z), x, y, 0.4);
      });
      oval(fx, fy, 1.5, 1.5, outMetal);
    }, outWood, 1);

    // 赤く塗られた木製丸ハンドル本体
    part(() => {
      const len = 34, baseRad = 11.5;
      for (let v = -len * 0.5; v <= len * 0.5; v += 0.5) {
        // 中央が少しくびれた握りやすい形状＋両端の玉縁
        const t = v / (len * 0.5);
        const bulge = 1.0 - 0.16 * Math.exp(-t * t * 3.8) + 0.08 * Math.exp(-(Math.abs(t) - 0.68) * (Math.abs(t) - 0.68) * 18);
        const cap = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (Math.abs(t) - 0.78) / 0.22), 2)));
        const r = baseRad * bulge * cap;
        if (r < 0.8) continue;
        for (let u = -r; u <= r; u += 0.5) {
          const sx = cx + u * ca - v * sa;
          const sy = cy + u * sa + v * ca;
          const nu = u / r;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const grain = Math.sin(u * 1.45 + Math.sin(v * 0.25) * 1.2) * 0.07 + (hash2(Math.round(sx), Math.round(sy)) - 0.5) * 0.06;
          // ろくろ溝のアクセント
          const groove = (Math.abs(Math.abs(t) - 0.38) < 0.06 || Math.abs(Math.abs(t) - 0.62) < 0.04) ? -0.22 : 0;
          const lit = clamp(0.18 + 0.78 * Math.max(0, -0.42 * nu - 0.35 * t + 0.74 * nz) + grain + groove, 0, 1);
          px(sx, sy, pick(woodR, lit, Math.round(sx), Math.round(sy), 0.6));
        }
      }
      // 中央に巻かれた銀ワイヤーの溝バンド
      for (let u = -9.6; u <= 9.6; u += 0.5) {
        const sx = cx + u * ca;
        const sy = cy + u * sa;
        const nu = u / 9.8;
        const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
        px(sx, sy, pick(steelR, 0.2 + 0.75 * Math.max(0, -0.45 * nu + 0.78 * nz), Math.round(sx), Math.round(sy), 0.3));
        px(sx - sa, sy + ca, pick(brassR, 0.35 + 0.5 * nz, Math.round(sx), Math.round(sy), 0.3));
      }
    }, outWood, 2);
  }

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    // 両ハンドルがぐっと外へ引かれて糸がぴんと張る動作
    const tension = 0.5 - 0.5 * Math.cos(ph); // 0=たわみ, 1=ぴんと張り
    const pull = tension * 4.5;

    const h1x = 34 - pull, h1y = 50 - pull * 0.6;
    const h2x = 130 + pull, h2y = 114 + pull * 0.6;

    // 2つのハンドルから伸びる細い銀のピアノ線（緩い弧から直線へ）
    const p0x = h1x + 12, p0y = h1y + 8;
    const p2x = h2x - 12, p2y = h2y - 8;
    const slack = (1 - tension) * 34;
    const midX = (p0x + p2x) * 0.5 - slack * 0.65;
    const midY = (p0y + p2y) * 0.5 + slack * 0.85;

    // 光沢の走る位置（ぴんと張るタイミングで中央〜端へ鋭く走る）
    const gleamPos = ((t / FRAMES) * 2) % 1;

    // 細い影のアクセント付き銀ワイヤー
    part(() => {
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const inv = 1 - u;
        const wx = inv * inv * p0x + 2 * inv * u * midX + u * u * p2x;
        const wy = inv * inv * p0y + 2 * inv * u * midY + u * u * p2y;
        const distG = Math.abs(u - gleamPos);
        const glint = tension > 0.35 && distG < 0.14 ? 1 - distG / 0.14 : 0;
        const col = glint > 0.55 ? steelR[4] : glint > 0.2 ? steelR[3] : steelR[2];
        const w = glint > 0.5 ? 2.6 : 1.7;
        oval(wx, wy, w * 0.5, w * 0.5, col);
        // 微細なハイライト芯線
        if (i % 2 === 0 && glint > 0.1) px(wx - 0.5, wy - 0.5, steelR[4]);
      }
      // ワイヤー両端の巻き付けカシメ
      for (const [ex, ey] of [[p0x, p0y], [p2x, p2y]]) {
        oval(ex, ey, 3.2, 3.2, (x, y) => pick(brassR, 0.7 - (y - ey) * 0.15, x, y, 0.4));
      }
    }, outMetal, 1);

    // 張る瞬間にワイヤー上を走る小さな金属のきらめき
    if (tension > 0.42) {
      const u = clamp(gleamPos, 0.12, 0.88);
      const inv = 1 - u;
      const gx = inv * inv * p0x + 2 * inv * u * midX + u * u * p2x;
      const gy = inv * inv * p0y + 2 * inv * u * midY + u * u * p2y;
      const r = Math.sin((tension - 0.42) / 0.58 * Math.PI) * 7.5;
      sparkle(gx, gy, Math.max(2, r), steelR[3], steelR[4], outMetal);
    }

    // 補助的なたわみ時の小さな煌めき（右ハンドル側）
    const glint2 = Math.max(0, Math.sin(ph - 1.2));
    if (glint2 > 0.65) {
      sparkle(h2x - 8, h2y - 12, (glint2 - 0.65) * 14, brassR[3], rgb("#fffef5"), outWood);
    }

    // 左上と右下の木製ハンドル（手前に重ねる）
    drawHandle(h1x, h1y, 0.62, -1);
    drawHandle(h2x, h2y, -0.58, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pottery_wire_clay_cutter_hi;
},
function(){
const velvet_tufted_bench_hi = (() => {
  // ボタン留めの深緑ベルベット長椅子　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const velvetMask = new Uint8Array(N * N); // 艶波を走らせる座面マスク
  const velvetLit = new Float32Array(N * N); // 基礎明度
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, l, x, y, d = 0.65) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            base[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 深緑ベルベット多階調ランプ（深い松影→濃緑→青緑の艶→微光ハイライト）
  const velvetR = R(
    "#061712", "#0b241c", "#11362a", "#174a39", "#1e614a",
    "#287a5e", "#389472", "#51b08c", "#7bcfa9", "#b2e8cb"
  );
  const woodR = R("#21120c", "#3b1f14", "#5c3220", "#7d472e", "#a36342", "#c98b63");
  const brassR = R("#5e3d14", "#966620", "#cca032", "#f2cf62", "#fff5b5");
  const outGreen = rgb("#081713");
  const outWood = rgb("#1f100b");

  // 彫刻された曲線木脚（猫脚＋真鍮キャップ）
  function drawLeg(xTop, yTop, s) {
    part(() => {
      for (let j = 0; j <= 46; j++) {
        const t = j / 46;
        const y = yTop + t * 46;
        // 上部太く、中ほどで外へ張り出し、先端で細く絞る彫刻脚
        const cx = xTop + Math.sin(t * Math.PI * 1.15) * 4.2 * s;
        const w = 7.2 * (1 - t * 0.58) + Math.exp(-Math.pow((t - 0.14) / 0.10, 2)) * 2.2;
        const isCap = t > 0.80;
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          const nu = i / Math.max(1, w);
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const carve = Math.sin(t * 20) * 0.06;
          if (isCap) {
            px(cx + i, y, pick(brassR, 0.25 + 0.72 * Math.max(0, -0.45 * nu + 0.75 * nz), Math.round(cx + i), Math.round(y), 0.4));
          } else {
            const grain = (hash2(Math.round(cx + i), Math.round(y)) - 0.5) * 0.08;
            px(cx + i, y, pick(woodR, 0.18 + 0.74 * Math.max(0, -0.48 * nu - 0.2 * t + 0.72 * nz) + carve + grain, Math.round(cx + i), Math.round(y), 0.55));
          }
        }
      }
    }, outWood, 1);
  }

  // 初期化時に静的な長椅子構造を焼き込み、ベルベット艶領域を記録
  // 奥脚2本
  drawLeg(44, 94, -0.6);
  drawLeg(120, 94, 0.6);
  // 手前脚2本
  drawLeg(36, 95, -1);
  drawLeg(128, 95, 1);

  // 木製フレーム裾と真鍮鋲の飾り帯
  part(() => {
    poly([
      [28, 86], [136, 86], [134, 98], [30, 98]
    ], (x, y) => {
      const v = (y - 86) / 12;
      const grain = Math.sin(x * 0.12 + smoothNoise(x * 0.1, y * 0.4) * 3) * 0.06;
      return pick(woodR, 0.68 - v * 0.44 + grain, x, y, 0.5);
    });
    // 下縁モールディング溝
    for (let x = 30; x <= 134; x++) {
      base[95 * N + x] = woodR[1];
      base[96 * N + x] = woodR[4];
      base[97 * N + x] = woodR[0];
    }
    // 並ぶアンティーク真鍮鋲
    for (let x = 34; x <= 130; x += 6) {
      oval(x, 90, 1.8, 1.8, (xx, yy) => pick(brassR, 0.65 - (yy - 89) * 0.25 - (xx - x) * 0.18, xx, yy, 0.3));
    }
  }, outWood, 2);

  // ボタン留めのふっくらベルベット座面（上部の斜め俯瞰＋前面クッション）
  // ダイヤ絞りのボタン座標リスト
  const topButtons = [
    [56, 46], [82, 46], [108, 46],
    [44, 56], [69, 56], [95, 56], [120, 56],
    [56, 66], [82, 66], [108, 66]
  ];
  const frontButtons = [
    [44, 79], [69, 79], [95, 79], [120, 79]
  ];

  // 左右のロールアームクッション（奥）
  for (const s of [-1, 1]) {
    const cx = 82 + s * 51;
    part(() => {
      oval(cx, 56, 10, 20, (x, y) => {
        const u = (x - cx) / 10, v = (y - 56) / 20;
        const pile = (smoothNoise(x * 0.35, y * 0.65) - 0.5) * 0.14 + (hash2(x, y) - 0.5) * 0.12;
        const l = clamp(0.45 - v * 0.28 - u * s * 0.18 + pile, 0, 1);
        const idx = y * N + x;
        velvetMask[idx] = 1;
        velvetLit[idx] = l;
        return pick(velvetR, l, x, y, 0.65);
      });
    }, outGreen, 2);
  }

  // メインのふっくら台形ベルベットクッション本体
  part(() => {
    const body = [
      [38, 38], [126, 38], [138, 56], [138, 86], [26, 86], [26, 56]
    ];
    poly(body, (x, y) => {
      const idx = y * N + x;
      // 微細なベルベット起毛ノイズ
      const nap = smoothNoise(x * 0.28 + y * 0.08, y * 0.42) * 0.14 - 0.07;
      const speck = (hash2(x, y) - 0.5) * 0.11;

      if (y <= 70) {
        // 上面ダイヤ絞りタフティング
        const u = (x - 82) / 56;
        const v = (y - 38) / 32;
        let minD = 999;
        let bestBx = 82, bestBy = 56;
        for (const [bx, by] of topButtons) {
          const dx = (x - bx) * 0.90;
          const dy = (y - by) * 1.35;
          const d = Math.hypot(dx, dy);
          if (d < minD) { minD = d; bestBx = bx; bestBy = by; }
        }
        // ダイヤ状のふくらみと縫い目くぼみ
        const tx = ((x - 44) + (y - 46) * 1.5) / 25;
        const ty = ((x - 44) - (y - 46) * 1.5) / 25;
        const fx = tx - Math.floor(tx);
        const fy = ty - Math.floor(ty);
        const seamDist = Math.min(fx, 1 - fx, fy, 1 - fy);
        const tuftPuff = Math.sin(fx * Math.PI) * Math.sin(fy * Math.PI);
        const seamAO = seamDist < 0.09 ? -0.34 * (1 - seamDist / 0.09) : 0;
        const dimple = minD < 7.5 ? -0.45 * (1 - minD / 7.5) : 0;
        const foldDir = Math.sin(Math.atan2(y - bestBy, x - bestBx) * 4) * (minD < 11 ? 0.07 : 0);
        const l = clamp(0.46 + tuftPuff * 0.28 + seamAO + dimple + foldDir - v * 0.14 - u * 0.06 + nap + speck, 0.04, 0.92);
        velvetMask[idx] = 1;
        velvetLit[idx] = l;
        return pick(velvetR, l, x, y, 0.6);
      } else {
        // 前面側面のふっくらクッション
        const vf = (y - 70) / 16;
        let minD = 999;
        for (const [bx, by] of frontButtons) {
          const d = Math.hypot((x - bx) * 0.85, (y - by) * 1.15);
          if (d < minD) minD = d;
        }
        const ridge = Math.sin((x - 32) / 25 * Math.PI) * Math.sin((x - 32) / 25 * Math.PI);
        const dimple = minD < 6.5 ? -0.42 * (1 - minD / 6.5) : 0;
        const l = clamp(0.36 + (1 - vf) * 0.24 + ridge * 0.10 + dimple - vf * 0.18 + nap + speck, 0.04, 0.85);
        velvetMask[idx] = 1;
        velvetLit[idx] = l;
        return pick(velvetR, l, x, y, 0.6);
      }
    });

    // 縁をふっくら引き締めるパイピング装飾
    for (let x = 30; x <= 134; x++) {
      const y = 70;
      const idx = y * N + x;
      velvetMask[idx] = 1;
      velvetLit[idx] = 0.72;
      base[idx] = velvetR[7];
      base[(y + 1) * N + x] = velvetR[2];
    }

    // すべてのボタン留めを描画（上・前）
    for (const [bx, by] of topButtons.concat(frontButtons)) {
      oval(bx, by, 3.0, 2.2, (x, y) => {
        const u = (x - bx) / 3.0, v = (y - by) / 2.2;
        const l = 0.22 + (1 - Math.hypot(u + 0.3, v + 0.3)) * 0.62;
        velvetMask[y * N + x] = 0;
        return pick(brassR, clamp(l, 0, 1), x, y, 0.25);
      });
      px(bx - 1, by - 1, brassR[4]);
    }
  }, outGreen, 2);

  // 左右ロールアームの前面ボタン飾りとパイピング
  for (const s of [-1, 1]) {
    const cx = 82 + s * 51;
    oval(cx, 56, 4.8, 9.0, (x, y) => {
      const u = (x - cx) / 4.8, v = (y - 56) / 9.0;
      const r = Math.hypot(u, v);
      if (r > 0.76) {
        velvetMask[y * N + x] = 0;
        return pick(brassR, 0.68 - v * 0.25, x, y, 0.3);
      }
      return pick(velvetR, 0.28 + (1 - r) * 0.35 - v * 0.15, x, y, 0.45);
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(base);

    // 柔らかなベルベット艶波が斜めにふわりと渡る
    const wavePos = (t / FRAMES) * 210 - 25;
    for (let y = 36; y < 90; y++) {
      const row = y * N;
      for (let x = 18; x < 146; x++) {
        const i = row + x;
        if (!velvetMask[i]) continue;
        // 2つの柔らかい光帯が波打つ
        const d1 = (x + y * 0.9 - wavePos) / 22;
        const d2 = (x + y * 0.9 - (wavePos - 210)) / 22;
        const s1 = Math.exp(-d1 * d1) + Math.exp(-d2 * d2);
        const ripple = 0.04 * Math.sin(x * 0.08 - ph) * Math.cos(y * 0.12 + ph);
        const sheen = s1 * 0.20 + ripple;
        if (sheen > 0.015) {
          out[i] = pick(velvetR, clamp(velvetLit[i] + sheen, 0, 1), x, y, 0.55);
        }
      }
    }

    // 真鍮鋲にちらりと走る控えめな光点
    const glintX = 34 + Math.round((t / FRAMES) * 16) * 6;
    if (glintX >= 34 && glintX <= 130) {
      out[89 * N + glintX] = rgb("#fffce0");
      out[90 * N + glintX] = brassR[4];
      out[89 * N + glintX + 1] = brassR[3];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velvet_tufted_bench_hi;
},
function(){
const electric_citrus_juicer_hi = (() => {
  // ドーム型の電動柑橘ジューサー　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outSlate = rgb("#303848"), outCitrus = rgb("#703012");
  const whiteR = R("#7c8799", "#a3afc2", "#c8d3e2", "#e3ebf4", "#f5f8fc", "#ffffff");
  const metalR = R("#475161", "#6d788a", "#99a6ba", "#c8d4e6", "#eef4fc");
  const yellowR = R("#8f560e", "#c98512", "#eda815", "#ffc824", "#ffe35e", "#fff7a8");
  const peelR = R("#94320d", "#cc4c12", "#f06e18", "#ff9024", "#ffb54a");
  const pulpR = R("#c4430c", "#e86312", "#ff881a", "#ffa82e", "#ffcf66");
  const pithR = R("#dcd0b6", "#f2ebd8", "#fffcf0");
  const juiceR = R("#bd430a", "#eb6a10", "#ff911a", "#ffba3b", "#ffe382");

  // 静的な白いドーム土台と注ぎ口、下の受け皿は初期化時に一度描画
  function drawStaticBase() {
    // 接地台座リング
    part(() => {
      oval(76, 136, 42, 9, (x, y) => pick(metalR, 0.25 + (145 - y) * 0.035 - (x - 76) * 0.008, x, y, 0.45));
    }, outSlate, 2);

    // ドーム型の白い電動ボディ
    part(() => {
      for (let y = 84; y <= 136; y++) {
        const v = (y - 84) / 52;
        const hw = 43 * (0.86 + 0.14 * Math.sin(v * Math.PI * 0.78));
        for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
          const nu = (x - 76) / hw;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const glint = (nu > -0.62 && nu < -0.28 && v > 0.12 && v < 0.78) ? 0.22 : 0;
          const grain = (hash2(x, y) - 0.5) * 0.03;
          const l = clamp(0.24 + 0.66 * Math.max(0, -0.45 * nu - 0.22 * v + 0.76 * nz) + glint + grain, 0, 1);
          px(x, y, pick(whiteR, l, x, y, 0.55));
        }
      }
      // 金属の飾りリング帯
      for (let y = 112; y <= 116; y++) {
        for (let x = 35; x <= 117; x++) {
          const nu = (x - 76) / 41;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          px(x, y, pick(metalR, 0.2 + 0.72 * Math.max(0, -0.4 * nu + 0.75 * nz), x, y, 0.35));
        }
      }
      // 正面の電源ボタン
      oval(76, 125, 6, 4.5, (x, y) => pick(metalR, 0.55 - (y - 125) * 0.1, x, y, 0.3));
      oval(76, 125, 3.6, 2.6, (x, y) => pick(yellowR, 0.72 - (y - 125) * 0.12, x, y, 0.25));
      // 右側のツヤツヤ注ぎ口（ジューストレイ）
      poly([
        [106, 87], [134, 92], [132, 99], [105, 97]
      ], (x, y) => pick(whiteR, 0.78 - (y - 87) * 0.045, x, y, 0.4));
      poly([
        [111, 88], [133, 92], [132, 95], [109, 93]
      ], (x, y) => pick(juiceR, 0.65 - (y - 88) * 0.06, x, y, 0.35));
    }, outSlate, 2);

    // 上部トレイ皿（搾り受けリング）
    part(() => {
      oval(76, 86, 41, 13, (x, y) => {
        const u = (x - 76) / 41, v = (y - 86) / 13;
        return pick(whiteR, 0.72 - v * 0.32 - u * 0.12, x, y, 0.45);
      });
      oval(76, 85, 35, 9.5, (x, y) => {
        const u = (x - 76) / 35, v = (y - 85) / 9.5;
        return pick(juiceR, 0.42 + v * 0.26 - u * 0.12 + (hash2(x, y) - 0.5) * 0.1, x, y, 0.5);
      });
      // ストレーナーの細かな目
      for (let i = -3; i <= 3; i++) {
        px(76 + i * 7, 88 + Math.abs(i) * 0.4, whiteR[1]);
        px(76 + i * 7 + 2, 85 + Math.abs(i) * 0.4, whiteR[2]);
      }
    }, outSlate, 1);

    // 注ぎ口の下に置かれた小さな受け溜まり／飛沫受けのガラス小鉢
    part(() => {
      oval(128, 139, 14, 5, (x, y) => pick(metalR, 0.45 + (142 - y) * 0.08, x, y, 0.4));
      poly([[116, 127], [140, 127], [137, 139], [119, 139]], (x, y) => {
        const u = (x - 128) / 12;
        return pick(juiceR, 0.55 - Math.abs(u) * 0.25 - (y - 127) * 0.02, x, y, 0.45);
      });
      oval(128, 127, 12, 3.8, (x, y) => pick(juiceR, 0.85 - (y - 124) * 0.05, x, y, 0.35));
      px(120, 131, rgb("#fffbe6"));
      px(120, 132, rgb("#fffbe6"));
      px(120, 133, whiteR[4]);
    }, outSlate, 1);
  }

  const staticBuf = new Uint32Array(N * N);
  function buildStatic() {
    main.fill(0);
    cur = main;
    drawStaticBase();
    staticBuf.set(main);
  }
  buildStatic();

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    main.set(staticBuf);

    // 回転する黄色い円錐の絞り部（リッジ模様がぐるりと回る）
    part(() => {
      const coneTop = 55;
      const coneBot = 86;
      for (let y = coneTop; y <= coneBot; y++) {
        const v = (y - coneTop) / (coneBot - coneTop);
        const hw = 4 + Math.pow(v, 0.72) * 23;
        for (let x = Math.round(76 - hw); x <= Math.round(76 + hw); x++) {
          const nu = (x - 76) / hw;
          const ang = Math.asin(clamp(nu, -1, 1));
          const rib = Math.cos(ang * 7 - ph * 2);
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const shade = 0.26 + 0.56 * Math.max(0, -0.35 * nu + 0.72 * nz) + rib * 0.16;
          px(x, y, pick(yellowR, clamp(shade, 0, 1), x, y, 0.55));
        }
      }
      oval(76, coneTop + 1, 5, 2.2, yellowR[5]);
    }, outCitrus, 1);

    // 半分に切ったオレンジ（上で軽く回りながら上下に押される）
    const press = Math.round(Math.sin(ph * 2) * 2.5);
    const ox = 76;
    const oy = 40 + press;
    part(() => {
      // 外皮ドーム
      for (let y = oy - 24; y <= oy + 4; y++) {
        const v = (y - (oy + 4)) / 28;
        const hw = 30 * Math.sqrt(Math.max(0, 1 - v * v));
        for (let x = Math.round(ox - hw); x <= Math.round(ox + hw); x++) {
          const nu = (x - ox) / Math.max(1, hw);
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          // みかんの皮のブツブツ油胞テクスチャ
          const dimple = hash2(x >> 1, y >> 1) > 0.78 ? -0.14 : 0;
          const l = clamp(0.20 + 0.75 * Math.max(0, -0.45 * nu - 0.45 * v + 0.62 * nz) + dimple, 0, 1);
          px(x, y, pick(peelR, l, x, y, 0.55));
        }
      }
      // 切り口の白いアルベド縁
      oval(ox, oy + 4, 30, 10.5, (x, y) => pick(pithR, 0.55 - (y - oy) * 0.03, x, y, 0.3));
      // 放射状のジューシーなオレンジ果肉房
      oval(ox, oy + 4, 26, 8.6, (x, y) => {
        const u = (x - ox) / 26, v = (y - (oy + 4)) / 8.6;
        const r = Math.hypot(u, v);
        if (r < 0.14) return pithR[2];
        const a = Math.atan2(v, u) + ph;
        const seg = Math.abs(Math.sin(a * 4));
        if (seg < 0.13) return pithR[1];
        const sparkleCell = (hash2(Math.floor(x * 0.9), Math.floor(y * 0.9)) - 0.5) * 0.16;
        return pick(pulpR, clamp(0.35 + seg * 0.38 + (r > 0.7 ? -0.12 : 0.1) + sparkleCell, 0, 1), x, y, 0.55);
      });
    }, outCitrus, 2);

    // 絞り口から垂れる橙色の果汁しずく（2連ループ）
    part(() => {
      for (let i = 0; i < 3; i++) {
        const u = ((t / FRAMES) * 2 + i / 3) % 1;
        const dy = 96 + u * u * 31;
        const r = i === 0 ? 3.2 : 2.5;
        oval(129, dy, r * 0.78, r * 1.15, (x, y) => pick(juiceR, 0.62 - (x - 129) * 0.15 + (dy - y) * 0.08, x, y, 0.3));
        px(128, dy - 1, rgb("#fff7cc"));
      }
      // 小鉢液面の跳ね波紋
      const rip = ((t / FRAMES) * 2) % 1;
      const rw = 3 + rip * 7;
      oval(128, 127, rw, 1.8, rip < 0.6 ? juiceR[4] : juiceR[2]);
    }, outCitrus, 1);

    // 回転中の小さな柑橘ハイライト粒
    const spA = ph;
    for (let k = 0; k < 2; k++) {
      const a = spA + k * Math.PI;
      const sx = 76 + Math.cos(a) * 32;
      const sy = 77 + Math.sin(a) * 6;
      if (Math.sin(a) > 0) oval(sx, sy, 2.2, 2.2, yellowR[5]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_citrus_juicer_hi;
},
function(){
const dna_ribosome_ribbon_hi = (() => {
  // 鎖を読み解くリボソーム模型　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outNavy = rgb("#152445");
  const riboTopR = R("#143970", "#1e56a3", "#2e7fd4", "#55b0f5", "#99d9ff", "#e0f6ff");
  const riboBotR = R("#123b5c", "#1a628a", "#2692b8", "#50c4e0", "#9ee8f5");
  const cordR = R("#5c6882", "#8e9bb5", "#c8d2e3", "#edf2fa");

  // 塩基＆アミノ酸カラー珠のランプ群
  const beads = [
    R("#7a222b", "#bf3742", "#f06262", "#ffa89e", "#ffe6e0"),
    R("#804b12", "#c47718", "#f7ad26", "#ffe070", "#fff7cc"),
    R("#185e4b", "#249674", "#3ed1a0", "#8ef2cf", "#dcfef2"),
    R("#48287a", "#7042b8", "#a26ef0", "#d4b0ff", "#f2e8ff"),
    R("#194b7a", "#2674bd", "#4ca8f5", "#9cd4ff", "#e0f3ff")
  ];

  function drawGlossBead(cx, cy, r, ramp) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.18 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * z), 0, 1);
        return pick(ramp, l, x, y, 0.45);
      });
      px(cx - r * 0.35, cy - r * 0.35, ramp[ramp.length - 1]);
      if (r >= 5.5) px(cx - r * 0.25, cy - r * 0.45, rgb("#ffffff"));
    }, outNavy, 1);
  }

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    const progress = t / FRAMES;
    // リボソームは中央でわずかに滑らかに左右往復し、鎖が通り抜けてループする
    const rx = 82 + Math.sin(ph) * 6;
    const ry = 95 + Math.cos(ph * 2) * 1.6;
    const scroll = progress * 14 * 4; // 4珠ぶん滑らかに流れる

    // 横断するmRNA鎖の曲線リボン
    part(() => {
      for (let x = 16; x <= 148; x++) {
        const cy = 98 + Math.sin((x - 16) * 0.048 - ph) * 8;
        oval(x, cy, 2.2, 2.8, (xx, yy) => pick(cordR, 0.72 - (yy - cy) * 0.16, xx, yy, 0.3));
      }
    }, outNavy, 1);

    // 鎖に沿った色とりどりの丸珠
    for (let k = -2; k <= 12; k++) {
      const bx = 18 + k * 14 - (scroll % 14);
      if (bx < 16 || bx > 148) continue;
      // カプセルの奥に隠れる部分と手前を判別
      const inside = Math.abs(bx - rx) < 25;
      const by = 98 + Math.sin((bx - 16) * 0.048 - ph) * 8;
      if (inside) continue;
      const colIdx = ((k + Math.floor(scroll / 14)) % beads.length + beads.length) % beads.length;
      drawGlossBead(bx, by, 6.2, beads[colIdx]);
    }

    // 下側リボソーム小サブユニット（丸みのある青緑カプセル）
    part(() => {
      oval(rx, ry + 18, 28, 15, (x, y) => {
        const u = (x - rx) / 28, v = (y - (ry + 18)) / 15;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const pore = (hash2(x, y) - 0.5) * 0.06;
        const l = clamp(0.18 + 0.78 * Math.max(0, -0.45 * u - 0.48 * v + 0.72 * z) + pore, 0, 1);
        return pick(riboBotR, l, x, y, 0.6);
      });
      oval(rx - 8, ry + 12, 8, 3, riboBotR[4]);
    }, outNavy, 2);

    // 上側へ伸びていく新生アミノ酸珠の鎖（新しい色が滑らかに伸びる）
    part(() => {
      for (let i = 0; i < 6; i++) {
        const grow = i + (progress * 2) % 1;
        if (grow > 5.7) continue;
        const ang = -0.3 + Math.sin(grow * 0.85 + ph) * 0.42;
        const px0 = rx + 6 + grow * 6.5 * Math.sin(ang + 0.35);
        const py0 = ry - 26 - grow * 8.2;
        if (py0 < 17) continue;
        const colIdx = (i + Math.floor(progress * 2)) % beads.length;
        // 繋ぎリンク
        if (i > 0) {
          oval((px0 + rx + 6 + (grow - 1) * 6.5 * Math.sin(ang + 0.35)) * 0.5, py0 + 4, 2, 2, cordR[2]);
        }
        oval(px0, py0, 5.4, 5.4, (x, y) => {
          const u = (x - px0) / 5.4, v = (y - py0) / 5.4;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(beads[colIdx], clamp(0.2 + 0.78 * Math.max(0, -0.45 * u - 0.52 * v + 0.68 * z), 0, 1), x, y, 0.4);
        });
        px(px0 - 2, py0 - 2, beads[colIdx][4]);
      }
    }, outNavy, 1);

    // 上側リボソーム大サブユニット（どっしりした青い二連ドーム）
    part(() => {
      oval(rx, ry - 12, 34, 24, (x, y) => {
        const u = (x - rx) / 34, v = (y - (ry - 12)) / 24;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 右側と左側の有機的なくびれ
        const cleft = Math.exp(-Math.pow((u - 0.12) / 0.18, 2)) * (v > -0.2 ? -0.14 : -0.05);
        const spec = (Math.hypot(u + 0.35, v + 0.38) < 0.25) ? 0.2 : 0;
        const tex = (hash2(x, y) - 0.5) * 0.05;
        const l = clamp(0.18 + 0.76 * Math.max(0, -0.48 * u - 0.52 * v + 0.68 * z) + cleft + spec + tex, 0, 1);
        return pick(riboTopR, l, x, y, 0.6);
      });
      // 読み取り窓（スリット内で輝く塩基光）
      oval(rx, ry + 5, 11, 5.5, (x, y) => {
        const glow = 0.5 + 0.5 * Math.sin(ph * 3);
        const cIdx = Math.floor(progress * 5) % beads.length;
        return pick(beads[cIdx], 0.48 + glow * 0.4, x, y, 0.3);
      });
      // 表面のつやつやハイライト弧
      oval(rx - 12, ry - 22, 9, 4, riboTopR[5]);
      px(rx - 17, ry - 19, riboTopR[4]);
    }, outNavy, 2);

    // 読み取り中の信号粒がふわっと弾ける
    const pulseP = (progress * 3) % 1;
    if (pulseP < 0.65) {
      const a = pulseP / 0.65;
      const sx = rx - 22 - a * 10;
      const sy = ry - 22 - a * 12;
      oval(sx, sy, 2.5 * (1 - a * 0.5), 2.5 * (1 - a * 0.5), beads[2][4]);
      const sx2 = rx + 28 + a * 9;
      const sy2 = ry - 14 - a * 14;
      oval(sx2, sy2, 2.5 * (1 - a * 0.5), 2.5 * (1 - a * 0.5), beads[1][4]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dna_ribosome_ribbon_hi;
},
function(){
const hongkong_egg_waffle_hi = (() => {
  // 丸い玉が連なる香港エッグワッフル　12fps・40コマ
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 焼き色こんがりエッグワッフルの多階調ランプ
  const waffleR = R(
    "#57230d", "#7d3512", "#a34a16", "#c9661a", "#e38822",
    "#f5aa31", "#ffc94c", "#ffe27a", "#fff4b8"
  );
  const crispR = R("#4d1e0c", "#703011", "#994616", "#bf621d");
  const steamR = R("#dfd6cc", "#f2ece4", "#fffefa");
  const outDark = rgb("#471b0d");
  const outMid = rgb("#733414");
  const steamEdge = rgb("#d1c7be");

  // 蜂の巣状に並んだ丸玉グリッド（5行の六角形シート）
  const nodes = [];
  const rows = [
    { count: 3, y: -34 },
    { count: 4, y: -17 },
    { count: 5, y:   0 },
    { count: 4, y:  17 },
    { count: 3, y:  34 }
  ];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.count; c++) {
      const lx = (c - (row.count - 1) * 0.5) * 23;
      const ly = row.y;
      nodes.push({ lx, ly, seed: r * 11 + c * 7 });
    }
  }

  // 焼きたてワッフル本体を初期化時に焼き込み、フレーム毎に弾ませる
  const waffleBuf = new Uint32Array(N * N);
  function bakeWaffle() {
    main.fill(0);
    const cx = 82, cy = 96;

    // 玉同士を繋ぐカリカリの薄い格子バリ生地（六角形の外縁）
    part(() => {
      for (let y = 40; y <= 148; y++) {
        for (let x = 18; x <= 146; x++) {
          const ux = (x - cx) * 0.96;
          const uy = (y - cy) * 1.15;
          // 少し傾斜した六角形シルエット
          const hexD = Math.max(Math.abs(uy), Math.abs(ux * 0.86 + uy * 0.5), Math.abs(ux * 0.86 - uy * 0.5));
          const warp = (smoothNoise(x * 0.16, y * 0.16) - 0.5) * 5.2;
          if (hexD + warp < 58) {
            // バリはこんがり濃い茶色〜香ばしい狐色
            const pore = hash2(x, y) > 0.72 ? -0.18 : 0;
            const toast = (hexD / 58) * -0.35;
            px(x, y, pick(crispR, clamp(0.66 + toast + pore + (smoothNoise(x * 0.25, y * 0.25) - 0.5) * 0.25, 0, 1), x, y, 0.7));
          }
        }
      }
      // 各丸玉のふっくらした黄金半球と気泡テクスチャ
      for (const n of nodes) {
        // 少し斜め上からの見下ろし遠近感
        const nx = cx + n.lx;
        const ny = cy + n.ly * 0.86 + (n.lx * n.lx) * 0.0018;
        const rx = 12.2, ry = 11.4;
        // 外縁のこんがりリング焼き色
        oval(nx, ny + 1.2, rx + 0.8, ry + 0.5, (x, y) => {
          return pick(crispR, 0.35 + (y - ny) * -0.02, x, y, 0.5);
        });
        // 丸玉本体
        oval(nx, ny, rx, ry, (x, y) => {
          const u = (x - nx) / rx;
          const v = (y - ny) / ry;
          const r2 = u * u + v * v;
          const z = Math.sqrt(Math.max(0, 1 - r2));
          // 焼きムラ＋小さな気泡の穴
          const bake = (smoothNoise(x * 0.22 + n.seed, y * 0.22) - 0.5) * 0.26;
          const bubblePit = (hash2(x, y) > 0.90 && r2 < 0.78) ? -0.22 : 0;
          const rimBrown = r2 > 0.62 ? -0.38 * ((r2 - 0.62) / 0.38) : 0;
          // 玉ごとの照りとバター光沢
          const lit = clamp(0.32 + 0.62 * Math.max(0, -0.45 * u - 0.52 * v + 0.68 * z) + bake + bubblePit + rimBrown, 0.04, 0.98);
          return pick(waffleR, lit, x, y, 0.62);
        });
        // 丸玉てっぺんの柔らかい焼きツヤ点
        px(nx - 3, ny - 3, waffleR[8]);
        px(nx - 2, ny - 4, waffleR[7]);
      }
    }, (x, y) => y > 118 ? outDark : outMid, 2);

    waffleBuf.set(main);
  }
  bakeWaffle();

  function drawSteam(ph) {
    // 3本の香ばしい白い湯気リボンがゆらゆら立ち上る（不透明ディザ）
    const wisps = [
      { bx: 52, ph: 0.0, h: 36 },
      { bx: 82, ph: 2.1, h: 40 },
      { bx: 112, ph: 4.2, h: 34 }
    ];
    for (const w of wisps) {
      for (let k = 0; k < 5; k++) {
        const life = ((ph / (Math.PI * 2)) + k * 0.2 + w.ph * 0.1) % 1;
        const sy = 56 - life * w.h;
        if (sy < 15) continue;
        const sx = w.bx + Math.sin(life * Math.PI * 2.5 + w.ph) * (5 + life * 4);
        const rad = 3.2 + Math.sin(life * Math.PI) * 3.8;
        const fade = life > 0.72 ? (1 - (life - 0.72) / 0.28) : 1;
        part(() => {
          oval(sx, sy, rad, rad * 0.85, (x, y) => {
            if (bayer(x, y) > fade * 0.92 + 0.08) return 0;
            const u = (x - sx) / rad, v = (y - sy) / rad;
            return pick(steamR, clamp(0.78 - v * 0.35 - Math.abs(u) * 0.18, 0, 1), x, y, 0.5);
          });
        }, fade > 0.55 ? steamEdge : 0, 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    const bounce = Math.round(Math.sin(ph * 2) * 3);
    const sqY = 1 + Math.sin(ph * 2) * 0.025;
    const sqX = 1 - Math.sin(ph * 2) * 0.018;

    // 湯気を奥・上から昇らせる
    drawSteam(ph);

    // 焼き込み済みワッフルを弾力ボブつきでコピー
    for (let y = 36; y < 152; y++) {
      const sy = Math.round(98 + (y - 98 - bounce) / sqY);
      if (sy < 30 || sy >= 156) continue;
      for (let x = 14; x < 150; x++) {
        const sx = Math.round(82 + (x - 82) / sqX);
        if (sx < 10 || sx >= 154) continue;
        const col = waffleBuf[sy * N + sx];
        if (col) main[y * N + x] = col;
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hongkong_egg_waffle_hi;
},
function(){
const golden_bell_ripple_fx_hi = (() => {
  // 澄んだ鐘音が広がる黄金の共鳴輪　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outBronze = rgb("#5e360f"), outWarm = rgb("#8c5416");
  const goldR = R("#7a4612", "#b86f18", "#e39d22", "#ffca45", "#ffe885", "#fff9d6");
  const creamR = R("#b87d2e", "#e3b24f", "#f7dc88", "#fff0bc", "#fffdf0");
  const whiteCore = rgb("#fffef7");

  // 正八角形距離と方向角の事前計算（高速化）
  const octD = new Float32Array(N * N);
  const octAng = new Float32Array(N * N);
  const bayerMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = x - 82, dy = y - 82;
      const ax = Math.abs(dx), ay = Math.abs(dy);
      octD[y * N + x] = Math.max(ax, ay, (ax + ay) * 0.70710678);
      octAng[y * N + x] = Math.atan2(dy, dx) * 8;
      bayerMap[y * N + x] = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    }
  }
  const ringMask = new Uint8Array(N * N);
  const ringIdx = new Int32Array(N * N);

  function starMote(cx, cy, r, col1, col2, edge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) <= Math.max(1, Math.floor(r * 0.35)) ? col2 : col1;
        px(cx + i, cy, c);
        px(cx, cy + i, c);
      }
      if (r >= 4) {
        const d = Math.floor(r * 0.38);
        for (let i = -d; i <= d; i++) {
          px(cx + i, cy + i, col1);
          px(cx + i, cy - i, col1);
        }
        px(cx, cy, whiteCore);
      }
    }, edge, 1);
  }

  function render(t) {
    const progress = t / FRAMES;
    const ph = progress * Math.PI * 2;
    const cx = 82, cy = 82;

    // 3重に広がる黄金色とクリーム色の八角共鳴輪（高速インデックス方式）
    const rings = 3;
    for (let k = rings - 1; k >= 0; k--) {
      const life = (progress + k / rings) % 1;
      const rad = 16 + life * 48; // 16〜64px
      const thick = 6.2 - life * 2.4;
      const fade = life > 0.78 ? (1 - (life - 0.78) / 0.22) : 1;
      const isCream = (k & 1) === 1;
      const ramp = isCream ? creamR : goldR;
      const edge = life < 0.6 ? outBronze : outWarm;
      const rLen = ramp.length - 1;
      const minD = rad - thick - 1.6;
      const maxD = rad + thick + 1.6;
      const pad = Math.min(73, Math.ceil(maxD + 2));

      let count = 0;
      for (let y = cy - pad; y <= cy + pad; y++) {
        const row = y * N;
        const dy = y - cy;
        for (let x = cx - pad; x <= cx + pad; x++) {
          const i = row + x;
          const d = octD[i];
          if (d < minD || d > maxD) continue;
          const ripple = Math.sin(octAng[i] + ph) * 1.3;
          const dist = Math.abs(d - (rad + ripple));
          if (dist <= thick) {
            const bm = bayerMap[i];
            if (fade < 0.96 && bm > fade * 0.85 + 0.15) continue;
            const norm = 1 - dist / thick;
            const dirLit = 0.25 + norm * 0.55 - (x - cx + dy) * 0.004;
            main[i] = ramp[clamp(Math.round(dirLit * rLen + (bm - 0.5) * 0.55), 0, rLen)];
            ringMask[i] = 1;
            ringIdx[count++] = i;
          }
        }
      }
      if (fade > 0.4) {
        for (let j = 0; j < count; j++) {
          const i = ringIdx[j];
          if (!ringMask[i - 1]) main[i - 1] = edge;
          if (!ringMask[i + 1]) main[i + 1] = edge;
          if (!ringMask[i - N]) main[i - N] = edge;
          if (!ringMask[i + N]) main[i + N] = edge;
        }
      }
      for (let j = 0; j < count; j++) ringMask[ringIdx[j]] = 0;

      // 八角輪の角にきらめく共鳴アクセント菱形
      for (let c = 0; c < 8; c++) {
        const a = (c * Math.PI) / 4;
        const denom = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)), (Math.abs(Math.cos(a)) + Math.abs(Math.sin(a))) * 0.7071);
        const px0 = cx + Math.cos(a) * (rad / denom);
        const py0 = cy + Math.sin(a) * (rad / denom);
        if (fade > 0.35 && ((c + k) & 1) === 0) {
          oval(px0, py0, 2.3 * (0.6 + fade * 0.5), 2.3 * (0.6 + fade * 0.5), creamR[4]);
        }
      }
    }

    // 四隅付近に漂う細かな音粒と共鳴ドット（外縁64pxを確保）
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const p = (progress * 2 + i * 0.125) % 1;
      const dist = 28 + p * 38;
      const mx = cx + Math.cos(a) * dist;
      const my = cy + Math.sin(a) * dist;
      const sz = Math.sin(p * Math.PI) * 5.2;
      if (sz >= 2.2) {
        starMote(mx, my, sz, goldR[3], whiteCore, outWarm);
      } else {
        part(() => oval(mx, my, 1.8, 1.8, creamR[4]), outWarm, 1);
      }
    }

    // 安定した最外縁の細い共鳴アクセント（8方向に小さく瞬く音玉）
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const rOuter = 63 + Math.sin(ph * 2 + i * 1.57) * 2;
      const ox = cx + Math.cos(a) * rOuter;
      const oy = cy + Math.sin(a) * rOuter;
      starMote(ox, oy, 3 + (Math.sin(ph * 2 + i * 1.57) > 0 ? 1 : 0), goldR[4], whiteCore, outWarm);
    }

    // 中心で澄んで輝く小さな星光（鐘の打点コア）
    const corePulse = Math.sin(ph * 2) * 3;
    part(() => {
      oval(cx, cy, 10 + corePulse * 0.5, 10 + corePulse * 0.5, (x, y) => {
        const d = Math.hypot(x - cx, y - cy) / (10 + corePulse * 0.5);
        return pick(goldR, clamp(0.95 - d * 0.72, 0, 1), x, y, 0.45);
      });
    }, outBronze, 1);
    starMote(cx, cy, 14 + corePulse * 0.8, creamR[3], whiteCore, outWarm);
    // 中心の芯ダイヤモンド
    part(() => {
      oval(cx, cy, 4.5, 4.5, (x, y) => pick(creamR, 0.9 - Math.hypot(x - cx, y - cy) * 0.1, x, y, 0.2));
      px(cx, cy, whiteCore);
    }, 0, 0);
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_bell_ripple_fx_hi;
},
function(){
const cotton_ball_jar_med_hi = (() => {
  // 脱脂綿のガラスキャニスター　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outGlass = rgb("#284359");
  const outMetal = rgb("#333d4f");
  const glassR = R("#618da6", "#87b5cc", "#b3d7e8", "#d6edf7", "#eef9ff");
  const cottonR = R("#adb8c7", "#cad3df", "#e1e7f0", "#f2f5fa", "#ffffff");
  const silverR = R("#475266", "#6f7d94", "#9eacc2", "#cbd6e6", "#eef3fa", "#ffffff");
  const labelBlue = R("#1a5885", "#2d82bd", "#5cb1e6");

  // 瓶の中のふっくらした脱脂綿球の配置リスト
  const cottonBalls = [
    [60, 127, 13], [84, 129, 14], [104, 126, 13],
    [57, 110, 13], [77, 111, 14], [99, 110, 14], [109, 113, 10],
    [61, 93, 13], [83, 94, 14], [102, 92, 13],
    [58, 76, 12], [79, 75, 13], [100, 77, 12],
    [68, 63, 11], [89, 62, 12], [78, 56, 11]
  ];

  // 静止部分のガラス本体＋綿球＋医療ラベルを焼き込み
  const jarBuf = new Uint32Array(N * N);
  function bakeJar() {
    main.fill(0);
    // ガラス円筒容器の背面底
    part(() => {
      // 厚いガラス底の台座
      oval(82, 138, 39, 10, (x, y) => {
        const u = (x - 82) / 39, v = (y - 138) / 10;
        return pick(glassR, 0.35 + (1 - Math.abs(u)) * 0.35 + v * -0.25, x, y, 0.5);
      });
      // 円筒背面ガラス壁
      for (let y = 58; y <= 137; y++) {
        for (let x = 44; x <= 120; x++) {
          const u = (x - 82) / 38;
          const rim = Math.abs(u) > 0.85 ? -0.18 : 0.14;
          px(x, y, pick(glassR, clamp(0.66 - Math.abs(u) * 0.25 + rim, 0, 1), x, y, 0.5));
        }
      }
      // ガラスの丸い口縁（奥側）
      oval(82, 58, 38, 9, (x, y) => pick(glassR, 0.48 - (y - 58) * 0.04, x, y, 0.4));
    }, outGlass, 2);

    // 真っ白でふわふわな丸い綿球の山
    part(() => {
      for (const [cx, cy, r] of cottonBalls) {
        oval(cx, cy, r, r * 0.92, (x, y) => {
          const u = (x - cx) / r, v = (y - cy) / (r * 0.92);
          const rr = Math.hypot(u, v);
          const z = Math.sqrt(Math.max(0, 1 - rr * rr));
          // もふもふした繊維ノイズ
          const fluff = (hash2(x, y) - 0.5) * 0.16;
          if (rr > 0.86 && hash2(x * 3, y * 3) > 0.6) return 0;
          const l = clamp(0.32 + 0.66 * Math.max(0, -0.45 * u - 0.52 * v + 0.68 * z) + fluff, 0, 1);
          return pick(cottonR, l, x, y, 0.6);
        });
        px(cx - r * 0.3, cy - r * 0.3, cottonR[4]);
      }
    }, rgb("#8b9db0"), 1);

    // 前面ガラスの光沢膜と厚いガラスエッジ
    for (let y = 58; y <= 137; y++) {
      // 左と右の分厚いガラス屈折エッジ
      for (let k = 0; k < 5; k++) {
        main[y * N + (44 + k)] = pick(glassR, k < 2 ? 0.25 : 0.85, 44 + k, y, 0.3);
        main[y * N + (120 - k)] = pick(glassR, k < 2 ? 0.2 : 0.7, 120 - k, y, 0.3);
      }
      // ガラス表面の縦ハイライト帯
      if (y > 64 && y < 130) {
        main[y * N + 53] = glassR[4];
        main[y * N + 54] = rgb("#ffffff");
        main[y * N + 55] = glassR[4];
        if (y > 70 && y < 120) main[y * N + 111] = glassR[4];
      }
    }
    // ガラス底の青い屈折ハイライト曲線
    for (let x = 48; x <= 116; x++) {
      const u = (x - 82) / 34;
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 8);
      const yy = 135 + dy;
      main[yy * N + x] = glassR[3];
      main[(yy + 1) * N + x] = glassR[1];
    }

    // 清潔感のある小さな医療十字ステッカー
    part(() => {
      for (let y = 89; y <= 113; y++) {
        for (let x = 67; x <= 97; x++) {
          const u = Math.abs(x - 82), v = Math.abs(y - 101);
          if (u > 13 && v > 9) continue;
          const border = (u >= 14 || v >= 11);
          main[y * N + x] = border ? labelBlue[0] : cottonR[4];
        }
      }
      for (let i = -6; i <= 6; i++) {
        for (let j = -2; j <= 2; j++) {
          main[(101 + j) * N + (82 + i)] = labelBlue[1];
          main[(101 + i) * N + (82 + j)] = labelBlue[1];
        }
      }
    }, labelBlue[0], 1);

    // ガラス口縁の前面リップ
    part(() => {
      for (let x = 44; x <= 120; x++) {
        const u = (x - 82) / 38;
        const y = Math.round(58 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.5);
        main[y * N + x] = glassR[4];
        main[(y + 1) * N + x] = glassR[2];
        main[(y + 2) * N + x] = glassR[0];
      }
    }, 0, 0);

    jarBuf.set(main);
  }
  bakeJar();

  function drawLid(ly, glintShift) {
    // 銀色のドーム蓋と丸いつまみ
    part(() => {
      // 蓋スカート（円筒縁）
      for (let y = ly + 6; y <= ly + 18; y++) {
        const v = (y - (ly + 6)) / 12;
        for (let x = 42; x <= 122; x++) {
          const nu = (x - 82) / 40;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const sweep = Math.exp(-Math.pow((nu - glintShift) / 0.16, 2)) * 0.35;
          const l = clamp(0.18 + 0.65 * Math.max(0, -0.45 * nu + 0.72 * nz) + sweep - v * 0.15, 0, 1);
          px(x, y, pick(silverR, l, x, y, 0.5));
        }
      }
      // 蓋の上面ドーム
      oval(82, ly + 6, 40, 10.5, (x, y) => {
        const u = (x - 82) / 40, v = (y - (ly + 6)) / 10.5;
        const sweep = Math.exp(-Math.pow((u - glintShift * 0.9) / 0.18, 2)) * 0.3;
        return pick(silverR, clamp(0.55 - v * 0.28 - u * 0.22 + sweep, 0, 1), x, y, 0.5);
      });
      // つまみの細い首
      oval(82, ly - 5, 6.5, 4, (x, y) => pick(silverR, 0.38 - (x - 82) * 0.08, x, y, 0.35));
      // 丸い銀つまみ球
      oval(82, ly - 13, 10, 8.5, (x, y) => {
        const u = (x - 82) / 10, v = (y - (ly - 13)) / 8.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(silverR, clamp(0.18 + 0.8 * Math.max(0, -0.45 * u - 0.5 * v + 0.72 * z), 0, 1), x, y, 0.4);
      });
      px(78, ly - 17, silverR[5]);
      px(79, ly - 17, silverR[5]);
      px(78, ly - 16, silverR[4]);
    }, outMetal, 2);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    main.set(jarBuf);

    // 容器表面を斜めに走る清潔な光沢スウィープ
    const sweepPos = (t / FRAMES) * 180 - 20;
    for (let y = 66; y < 134; y++) {
      for (let x = 50; x < 114; x++) {
        // ラベル内は除外
        if (x >= 67 && x <= 97 && y >= 89 && y <= 113) continue;
        const d = Math.abs((x + (y - 66) * 0.45) - sweepPos);
        if (d < 4.5 && bayer(x, y) > d / 5.5) {
          main[y * N + x] = d < 1.8 ? rgb("#ffffff") : glassR[4];
        }
      }
    }

    // 銀の蓋が少しふわりと持ち上がる動き
    const lift = Math.round((0.5 - 0.5 * Math.cos(ph)) * 10);
    const glintShift = Math.sin(ph) * 0.65;
    drawLid(40 - lift, glintShift);

    // 蓋が持ち上がった瞬間にきらりと輝く清潔 sparkle
    if (lift > 5) {
      const r = Math.min(4, Math.floor((lift - 4) * 0.8));
      const sx = 112, sy = 36 - lift;
      for (let i = -r; i <= r; i++) {
        if (sx + i < N - 7 && sy >= 7) main[sy * N + sx + i] = rgb("#ffffff");
        if (sy + i >= 7 && sy + i < N - 7) main[(sy + i) * N + sx] = rgb("#eefaff");
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cotton_ball_jar_med_hi;
},
function(){
const sparkling_blood_orange_hi = (() => {
  // 深紅のブラッドオレンジ炭酸杯　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, l, x, y, d = 0.6) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outRuby = rgb("#3b0e18"), outGlass = rgb("#334457");
  // 深紅〜情熱的なブラッドオレンジの果汁炭酸グラデーションランプ
  const sodaR = R(
    "#4f0b1c", "#781124", "#a31826", "#cc2724",
    "#eb4523", "#ff6d29", "#ff9938", "#ffc966"
  );
  const pulpR = R("#6b0b20", "#9c1429", "#cf262b", "#f0492e", "#ff7a3d");
  const peelR = R("#8f240e", "#c94014", "#f0681d", "#ff9936");
  const pithR = R("#f0cfd1", "#fff2ea", "#fffdf7");
  const glassR = R("#6f8ea3", "#9cb9cc", "#c9e0ed", "#eaf6fc", "#ffffff");
  const iceR = R("#c94e52", "#eb826c", "#ffc199", "#ffe8d6", "#fffaf5");
  const foamR = R("#f5bfa9", "#ffe1cc", "#fff6eb", "#ffffff");

  // 泡粒の決定論テーブル（16個が勢いよく昇る）
  const bubbles = [];
  for (let i = 0; i < 18; i++) {
    bubbles.push({
      x: 52 + hash2(i, 11) * 52,
      speed: 1 + (i % 3),
      phase: hash2(i, 29),
      r: 1.5 + hash2(i, 47) * 2.4,
      wob: 1.5 + hash2(i, 71) * 2.5
    });
  }

  // 輪切りのブラッドオレンジ描画（回転・揺れ対応）
  function drawOrangeSlice(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    part(() => {
      const pad = Math.ceil(Math.max(rx, ry)) + 2;
      for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
        for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa) / rx;
          const v = (-dx * sa + dy * ca) / ry;
          const r = Math.hypot(u, v);
          if (r > 1) continue;
          if (r > 0.88) {
            const dimple = hash2(x >> 1, y >> 1) > 0.72 ? -0.15 : 0;
            px(x, y, pick(peelR, clamp(0.65 - v * 0.35 + dimple, 0, 1), x, y, 0.5));
          } else if (r > 0.79) {
            px(x, y, pick(pithR, 0.65 - v * 0.25, x, y, 0.35));
          } else if (r < 0.12) {
            px(x, y, pithR[1]);
          } else {
            const a = Math.atan2(v, u);
            const seg = Math.abs(Math.sin(a * 5));
            if (seg < 0.11) {
              px(x, y, pithR[0]);
            } else {
              // 果肉房ごとの鮮やかな赤橙グラデーションと粒感
              const cell = (hash2(x, y) - 0.5) * 0.22;
              const edgeDark = r > 0.68 ? -0.22 : 0;
              const topBright = -v * 0.26;
              px(x, y, pick(pulpR, clamp(0.45 + seg * 0.30 + cell + edgeDark + topBright, 0, 1), x, y, 0.55));
            }
          }
        }
      }
      // 艶粒
      px(cx - rx * 0.3, cy - ry * 0.3, rgb("#fff0e0"));
      px(cx + rx * 0.2, cy - ry * 0.4, rgb("#ffe6cc"));
    }, outRuby, 1);
  }

  function glassHalfWidth(y) {
    // 優雅にやや下細りしたハイボールグラス（y=48〜144）
    const v = clamp((y - 48) / 96, 0, 1);
    return 33 - v * 6.5;
  }

  function render(t) {
    const progress = t / FRAMES;
    const ph = progress * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const tilt = Math.sin(ph) * 0.08;

    // 背面にはみ出す赤い輪切り果実（グラスの口に飾られたブラッドオレンジ）
    drawOrangeSlice(104, 41 + bob * 0.7, 25, 23, -0.25 + tilt);

    // ガラスグラス本体＋重厚なクリスタル底
    part(() => {
      // ガラス背面リム
      oval(78, 48, 33, 8.5, (x, y) => pick(glassR, 0.52 - (y - 48) * 0.04, x, y, 0.45));
      // グラス外壁（内部空洞含む）
      for (let y = 48; y <= 144; y++) {
        const hw = glassHalfWidth(y);
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nu = (x - 78) / hw;
          // 液面より上は透き通るガラス
          if (y < 59) {
            px(x, y, pick(glassR, 0.55 - Math.abs(nu) * 0.28 + (Math.abs(nu) > 0.85 ? 0.2 : 0), x, y, 0.45));
          } else if (y > 132) {
            // 厚いクリスタルガラス底（赤い反射色が透ける）
            const redBounce = (144 - y) * 0.05;
            px(x, y, pick(Math.abs(nu) < 0.75 && y < 137 ? sodaR : glassR, clamp(0.32 + redBounce - Math.abs(nu) * 0.2, 0, 1), x, y, 0.55));
          } else {
            // 深紅のブラッドオレンジ炭酸液（上は鮮やか橙、底は深いルビー）
            const depth = (y - 59) / 73;
            const centerGlow = (1 - Math.abs(nu) * 0.85) * 0.34;
            const fizz = (hash2(x, y + (t >> 1)) - 0.5) * 0.06;
            const l = clamp(0.84 - depth * 0.68 + centerGlow * 0.55 + fizz, 0.04, 0.96);
            px(x, y, pick(sodaR, l, x, y, 0.65));
          }
        }
      }
      // 液面に浮かぶ半透明の角氷（2つが穏やかに揺れる）
      const iceY1 = 76 + bob * 0.55;
      const iceY2 = 96 - bob * 0.35;
      for (const [ix, iy, ang, sz] of [[68, iceY1, 0.25 + tilt * 0.5, 11], [89, iceY2, -0.35 - tilt * 0.4, 10]]) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const pts = [[-sz, -sz], [sz, -sz], [sz, sz], [-sz, sz]].map(([qx, qy]) => [
          ix + qx * ca - qy * sa, iy + qx * sa + qy * ca
        ]);
        poly(pts, (x, y) => {
          const d = Math.hypot(x - ix, y - iy) / sz;
          const glint = (x - ix + y - iy) < -4 ? 0.35 : 0;
          return pick(iceR, clamp(0.42 + (1 - d) * 0.32 + glint, 0, 1), x, y, 0.5);
        });
      }

      // 勢いよく昇る炭酸の泡（細かな粒がぱちぱち上昇）
      for (const b of bubbles) {
        const u = (progress * b.speed + b.phase) % 1;
        const by = 128 - u * 66;
        const bx = b.x + Math.sin(u * Math.PI * 3 + b.phase * 10) * b.wob;
        if (Math.abs(bx - 78) > glassHalfWidth(by) - 5) continue;
        oval(bx, by, b.r, b.r, (x, y) => {
          const rr = Math.hypot(x - bx, y - by) / b.r;
          return rr < 0.45 ? foamR[3] : foamR[1];
        });
        px(bx - 0.5, by - 0.5, rgb("#ffffff"));
      }

      // 液面トップの爽やかな炭酸泡クラウン
      oval(78, 59, 30.5, 7.2, (x, y) => {
        const u = (x - 78) / 30.5, v = (y - 59) / 7.2;
        const sparkle = hash2(x, y + (t >> 1)) > 0.85 ? 0.25 : 0;
        return pick(foamR, clamp(0.66 - v * 0.35 - Math.abs(u) * 0.22 + sparkle, 0, 1), x, y, 0.55);
      });
      // はじける小さな泡粒
      for (let i = 0; i < 6; i++) {
        const p = (progress * 3 + i * 0.16) % 1;
        if (p < 0.55) {
          const bx = 56 + i * 9 + Math.sin(i * 2.3) * 2;
          const by = 56 - p * 12;
          oval(bx, by, 2.0 - p * 1.1, 2.0 - p * 1.1, foamR[3]);
        }
      }

      // ガラス前面の鋭い立体反射リボン（透明感の決め手）
      for (let y = 55; y <= 138; y++) {
        const hw = glassHalfWidth(y);
        const lx = Math.round(78 - hw + 5);
        const rx = Math.round(78 + hw - 5);
        main[y * N + lx] = glassR[4];
        main[y * N + lx + 1] = glassR[3];
        if (y > 62 && y < 126 && ((y & 3) !== 0)) main[y * N + rx] = glassR[3];
        // 左右ガラス肉厚エッジ
        main[y * N + Math.round(78 - hw)] = glassR[2];
        main[y * N + Math.round(78 + hw)] = glassR[1];
      }
      // 口縁フロントガラスのつやライン
      for (let x = 45; x <= 111; x++) {
        const u = (x - 78) / 33;
        const ry = Math.round(48 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.2);
        main[ry * N + x] = glassR[4];
      }
      // ガラス内底の小さな光点反射
      oval(78, 136, 22, 3.2, glassR[2]);
      oval(74, 136, 12, 1.5, glassR[3]);
    }, (x, y) => y > 128 ? outGlass : outRuby, 2);

    // 液面に半分沈んで揺れる小さなブラッドオレンジ片を前面にも覗かせる
    const miniY = 58 + bob * 0.45;
    part(() => {
      oval(63, miniY, 10, 4.5, (x, y) => pick(pulpR, 0.55 - (y - miniY) * 0.1, x, y, 0.4));
      oval(63, miniY - 1, 8, 2.2, pithR[1]);
    }, outRuby, 1);

    // グラス上部から弾ける小さなシトラスのしぶき星
    const sp = (progress * 2) % 1;
    if (sp < 0.5) {
      const a = sp / 0.5;
      const sx = 94 + a * 8;
      const sy = 30 - a * 9;
      px(sx, sy, foamR[3]);
      px(sx + 1, sy, sodaR[6]);
      px(sx, sy - 1, sodaR[6]);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sparkling_blood_orange_hi;
},
function(){
const solar_weather_station_hi = (() => {
  // 風向羽根と太陽電池の気象計　12fps・32コマ
  const N = 164;
  const FRAMES = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(ramp, l, x, y, d = 0.55) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = typeof edge === "function" ? edge(x, y) : edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const outSlate = rgb("#212b3d");
  const steelR = R("#404c61", "#68768f", "#96a6bf", "#cbd7e8", "#f0f5fc");
  const whiteR = R("#7f8ea3", "#aebccf", "#d6e1ed", "#eef4fa", "#ffffff");
  const solarR = R("#0e2047", "#143573", "#1c51a3", "#2b74d1", "#63abff");
  const redR = R("#7d1c1e", "#bf2c2c", "#ed4e3e", "#ff8d70");
  const greenR = R("#145938", "#20a35f", "#4bf28b", "#c4ffda");

  // 静的な支柱・土台・太陽電池・白センサーを焼き込み
  const staticBuf = new Uint32Array(N * N);
  function bakeStatic() {
    main.fill(0);
    // 接地三脚フランジ台座
    part(() => {
      oval(82, 141, 28, 7, (x, y) => pick(steelR, 0.3 + (146 - y) * 0.05, x, y, 0.4));
      oval(82, 138, 16, 4.5, (x, y) => pick(steelR, 0.62 - (x - 82) * 0.02, x, y, 0.35));
      for (const bx of [62, 102, 82]) px(bx, 141 + (bx === 82 ? 3 : 0), steelR[4]);
    }, outSlate, 2);

    // 細いメイン鋼製マスト支柱
    part(() => {
      for (let y = 38; y <= 138; y++) {
        for (let x = 79; x <= 85; x++) {
          const nu = (x - 82) / 3.2;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          px(x, y, pick(steelR, 0.22 + 0.72 * Math.max(0, -0.45 * nu + 0.75 * nz), x, y, 0.4));
        }
      }
      // 横アームバー（センサー＆送信箱）
      rect(40, 56, 84, 5, (x, y) => pick(steelR, 0.72 - (y - 56) * 0.14, x, y, 0.35));
      // 太陽電池取付ブラケット斜材
      line(82, 114, 106, 98, steelR[2], 3);
      line(82, 104, 108, 92, steelR[3], 2);
      // 送信ボックスと白ホイップアンテナ
      rect(50, 74, 24, 26, (x, y) => {
        const u = (x - 50) / 24, v = (y - 74) / 26;
        return pick(whiteR, 0.85 - u * 0.35 - v * 0.2, x, y, 0.4);
      });
      line(56, 74, 56, 56, steelR[3], 2);
      oval(56, 55, 2.2, 2.2, steelR[4]);
    }, outSlate, 2);

    // 左アームの白センサー（階層皿の百葉箱シールド）
    part(() => {
      for (let k = 0; k < 5; k++) {
        const sy = 64 + k * 4.5;
        oval(38, sy, 12, 3.6, (x, y) => pick(whiteR, 0.75 - (y - sy) * 0.14 - (x - 38) * 0.015, x, y, 0.35));
      }
      oval(38, 60, 10, 3.2, whiteR[4]);
    }, outSlate, 1);

    // 太陽電池パネル（斜め向きの青い結晶セル＋アルミ枠）
    part(() => {
      const frame = [[88, 88], [136, 76], [142, 106], [94, 118]];
      poly(frame, (x, y) => pick(steelR, 0.76 - (y - 76) * 0.012, x, y, 0.35));
      const cells = [[92, 91], [133, 80], [138, 103], [97, 114]];
      poly(cells, (x, y) => {
        // セル格子グリッド座標を簡易投影
        const u = ((x - 92) * 0.96 - (y - 91) * 0.24) / 42;
        const v = ((y - 91) * 0.96 + (x - 92) * 0.24) / 24;
        const grid = (Math.abs((u * 4) % 1) < 0.08 || Math.abs((v * 3) % 1) < 0.10);
        if (grid) return steelR[3];
        const sheen = Math.abs(u + v - 0.85) < 0.24 ? 0.34 : 0;
        return pick(solarR, clamp(0.32 + (1 - v) * 0.35 + sheen, 0, 1), x, y, 0.45);
      });
    }, outSlate, 2);

    staticBuf.set(main);
  }
  bakeStatic();

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    main.set(staticBuf);

    // 回転する風向羽根（上端マストに付いた赤い矢印と尾翼）
    const yaw = ph;
    const vx = Math.cos(yaw) * 28;
    const vy = Math.sin(yaw) * 6;
    part(() => {
      // 軸キャップ
      oval(82, 34, 4, 4, (x, y) => pick(steelR, 0.7 - (y - 34) * 0.1, x, y, 0.3));
      // 水平棒
      line(82 - vx, 34 - vy, 82 + vx, 34 + vy, steelR[3], 3);
      // 矢印先端の赤い三角形
      const nx = 82 + vx, ny = 34 + vy;
      const tipX = nx + Math.cos(yaw) * 8, tipY = ny + Math.sin(yaw) * 2;
      poly([
        [tipX, tipY],
        [nx - Math.sin(yaw) * 5, ny + Math.cos(yaw) * 5],
        [nx + Math.sin(yaw) * 5, ny - Math.cos(yaw) * 5]
      ], (x, y) => pick(redR, 0.65 - (y - ny) * 0.05, x, y, 0.35));
      // 尾翼フィン
      const tx = 82 - vx, ty = 34 - vy;
      poly([
        [tx, ty],
        [tx - Math.cos(yaw) * 10, ty - 7],
        [tx - Math.cos(yaw) * 12, ty + 6]
      ], (x, y) => pick(redR, 0.55 - (y - ty) * 0.04, x, y, 0.35));
    }, outSlate, 1);

    // 右アームでくるくる回る3カップ風速計
    part(() => {
      line(124, 56, 124, 44, steelR[2], 2);
      for (let i = 0; i < 3; i++) {
        const a = ph * 2 + (i * Math.PI * 2) / 3;
        const cx = 124 + Math.cos(a) * 13;
        const cy = 44 + Math.sin(a) * 3.5;
        line(124, 44, cx, cy, steelR[2], 2);
        oval(cx, cy, 3.8, 3.8, (x, y) => {
          const depth = Math.sin(a) > 0 ? 0.72 : 0.35;
          return pick(whiteR, depth - (x - cx) * 0.08, x, y, 0.35);
        });
      }
      oval(124, 44, 2.5, 2.5, redR[2]);
    }, outSlate, 1);

    // 送信ボックスの緑LED点滅とアンテナ電波リング
    const blink = Math.sin(ph * 4) > 0.15;
    part(() => {
      oval(62, 85, 3.2, 3.2, blink ? greenR[2] : greenR[0]);
      if (blink) px(61, 84, greenR[3]);
    }, outSlate, 1);
    // 小さなデータ送信アーク
    const sig = (t / FRAMES) * 2 % 1;
    if (sig < 0.72) {
      const r = 6 + sig * 14;
      part(() => {
        for (let i = -4; i <= 4; i++) {
          const a = -Math.PI * 0.5 + i * 0.18;
          px(56 + Math.cos(a) * r, 55 + Math.sin(a) * r, sig < 0.4 ? greenR[2] : greenR[1]);
        }
      }, 0, 0);
    }

    // 太陽電池にさりげなく流れる光沢ハイライト
    const sx = 94 + ((t / FRAMES) * 44) % 44;
    if (sx < 134) {
      for (let k = 0; k < 10; k++) {
        const px0 = Math.round(sx + k * 0.3);
        const py0 = Math.round(92 + k * 1.4 - (sx - 94) * 0.25);
        if (px0 >= 93 && px0 <= 136 && py0 >= 81 && py0 <= 113 && bayer(px0, py0) > 0.35) {
          main[py0 * N + px0] = solarR[4];
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    render(t);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return solar_weather_station_hi;
},
function(){
const desert_canyon_star_arch_hi = (() => {
  // 天然の石アーチから望む銀河　12fps・40コマ（角丸ミニチュア風景タイル）
  const N = 164;
  const FRAMES = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const skyMask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) {
    return smoothNoise(x, y) * 0.55 + smoothNoise(x * 2.1 + 7, y * 2.1 - 3) * 0.30 + smoothNoise(x * 4.3 - 2, y * 4.3 + 5) * 0.15;
  }
  function pick(ramp, l, x, y, d = 0.72) {
    return ramp[clamp(Math.round(l * (ramp.length - 1) + (d ? (bayer(x, y) - 0.5) * d : 0)), 0, ramp.length - 1)];
  }

  // 角丸タイル範囲（四辺に14〜16px透明余白）
  const X0 = 14, X1 = 149, Y0 = 16, Y1 = 147, RAD = 18;
  function inTile(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const cx = clamp(x, X0 + RAD, X1 - RAD);
    const cy = clamp(y, Y0 + RAD, Y1 - RAD);
    return Math.hypot(x - cx, y - cy) <= RAD;
  }

  const skyR = R("#07081e", "#0f143a", "#1c2259", "#2e317a", "#4a439c");
  const mwR = R("#383685", "#5a4cb5", "#8165d4", "#a88aed", "#d2baff", "#f5eeff");
  const dustR = R("#463375", "#6e4e94", "#a172a8", "#cfa3c2");
  const rockR = R("#0e0814", "#1b0d1a", "#2e1420", "#451f26", "#612e2e", "#82453b");
  const rimCol = rgb("#8d74c2");
  const frameDark = rgb("#130b21");
  const frameLit = rgb("#56468a");

  // 瞬く星たちの決定論リスト
  const stars = [];
  for (let i = 0; i < 64; i++) {
    const sx = Math.round(X0 + 6 + hash2(i, 3) * (X1 - X0 - 12));
    const sy = Math.round(Y0 + 6 + hash2(i, 17) * 96);
    if (!inTile(sx, sy)) continue;
    stars.push({
      x: sx, y: sy,
      big: hash2(i, 41) > 0.80,
      ph: hash2(i, 59) * Math.PI * 2,
      col: hash2(i, 73) > 0.7 ? rgb("#ffe8c2") : hash2(i, 89) > 0.5 ? rgb("#d9f2ff") : rgb("#ffffff")
    });
  }

  // 風景ベース（夜空・天の川・砂岩アーチ・遠景メサ）を初期化時に焼き込み
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (!inTile(x, y)) continue;
      const idx = y * N + x;

      // タイル外枠の控えめな縁取り判定
      const isBorder = !inTile(x - 1, y) || !inTile(x + 1, y) || !inTile(x, y - 1) || !inTile(x, y + 1);
      const isInnerRim = !isBorder && (!inTile(x - 2, y) || !inTile(x + 2, y) || !inTile(x, y - 2) || !inTile(x, y + 2));

      // 天の川の斜め帯と星雲ノイズ
      const u = (x - 82) / 68;
      const v = (y - 72) / 66;
      const diag = (u * 0.78 + v * 0.62) + Math.sin(u * 2.2) * 0.14;
      const band = Math.exp(-diag * diag * 7.8);
      const neb = fbm(x * 0.055, y * 0.055);
      const dustLane = Math.exp(-Math.pow((diag - 0.03) * 10, 2)) * neb;
      const skyBase = clamp(0.18 + (y - Y0) * 0.0068 + neb * 0.16, 0, 1);

      let col = pick(skyR, skyBase, x, y, 0.75);
      const mwIntensity = band * (0.45 + neb * 0.75);
      if (mwIntensity > 0.20) {
        if (dustLane > 0.34) {
          col = pick(dustR, clamp((mwIntensity - 0.15) * 0.9, 0, 1), x, y, 0.7);
        } else {
          col = pick(mwR, clamp((mwIntensity - 0.15) * 1.15, 0, 1), x, y, 0.72);
        }
      }

      // 遠景の水平メサ丘シルエット（アーチの奥）
      const mesaH = 112 + Math.sin(x * 0.07) * 5 + (x > 64 && x < 102 ? -6 : 0) + (smoothNoise(x * 0.2, 2) - 0.5) * 4;
      const isFarMesa = y > mesaH;

      // 巨大な天然砂岩アーチのシルエット判定（アーチ上と中央開口から銀河を望む）
      const ax = (x - 82) / 48;
      const ay = (y - 118) / 56;
      const archInner = Math.hypot(ax * 0.94, ay * 0.92) + (fbm(x * 0.08, y * 0.08) - 0.5) * 0.12;
      const archOuter = Math.hypot(ax * 0.72, (y - 118) / 70) + (fbm(x * 0.06 + 3, y * 0.06) - 0.5) * 0.12;

      // 左岩柱と右岩柱＋地面
      const groundH = 124 + Math.sin(x * 0.09 + 1.2) * 5 + (smoothNoise(x * 0.14, 9) - 0.5) * 4;
      const inLeftPillar = x < 42 + Math.sin(y * 0.06) * 4 + (smoothNoise(x * 0.1, y * 0.1) - 0.5) * 6 && y > 76;
      const inRightPillar = x > 122 - Math.sin(y * 0.05) * 5 + (smoothNoise(x * 0.1 + 4, y * 0.1) - 0.5) * 6 && y > 70;
      const inArchSpan = (y < 120 && archOuter < 1.05 && archInner > 0.76);
      const isArchRock = (y >= groundH) || inArchSpan || inLeftPillar || inRightPillar;

      if (isArchRock) {
        // 砂岩の地層縞と暗めのシルエット陰影
        const strata = Math.sin(y * 0.36 + smoothNoise(x * 0.07, y * 0.08) * 3.5) * 0.16;
        const innerDist = Math.abs(archInner - 0.76);
        // アーチ縁に天の川の星明かりリムハイライト
        const moonRim = (y < 120 && inArchSpan && (innerDist < 0.055 || Math.abs(archOuter - 1.05) < 0.04)) ? 1 : 0;
        const rockTone = clamp(0.10 + (y > groundH ? 0.10 : 0.16) + strata + (hash2(x, y) - 0.5) * 0.07, 0, 1);
        col = moonRim ? rimCol : pick(rockR, rockTone, x, y, 0.65);
        // 上縁のわずかな星明かり
        if (inArchSpan && archOuter > 0.94 && y < 74) {
          col = pick(rockR, clamp(rockTone + 0.28, 0, 1), x, y, 0.5);
        }
      } else if (isFarMesa) {
        col = rgb("#1f1636");
      } else {
        skyMask[idx] = 1;
      }

      if (isBorder) col = frameDark;
      else if (isInnerRim && y < 82) col = frameLit;

      base[idx] = col;
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (t / FRAMES) * Math.PI * 2;
    out.set(base);

    // 無数の星々が静かに瞬く
    for (const s of stars) {
      const idx = s.y * N + s.x;
      if (!skyMask[idx]) continue;
      const tw = 0.5 + 0.5 * Math.sin(ph * 2 + s.ph);
      if (tw > 0.25) out[idx] = s.col;
      if (s.big && tw > 0.68) {
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const ni = (s.y + dy) * N + (s.x + dx);
          if (skyMask[ni]) out[ni] = rgb("#d4cbff");
        }
      }
    }

    // 小さな流れ星が一筋、右上方から左下方へアーチの奥を横切る
    const sp = (t / FRAMES);
    if (sp > 0.12 && sp < 0.58) {
      const u = (sp - 0.12) / 0.46;
      const hx = 122 - u * 72;
      const hy = 29 + u * 38;
      for (let k = 0; k < 18; k++) {
        const tx = Math.round(hx + k * 1.15);
        const ty = Math.round(hy - k * 0.62);
        if (tx < X0 + 2 || tx > X1 - 2 || ty < Y0 + 2 || ty > Y1 - 2) continue;
        const ni = ty * N + tx;
        if (!skyMask[ni]) continue;
        const fade = 1 - k / 18;
        if (fade < 0.5 && bayer(tx, ty) > fade * 1.6) continue;
        out[ni] = k < 2 ? rgb("#fffef5") : k < 6 ? rgb("#ffe89e") : rgb("#b8d4ff");
      }
      const hxi = Math.round(hx), hyi = Math.round(hy);
      if (skyMask[hyi * N + hxi]) {
        out[hyi * N + hxi] = rgb("#ffffff");
        if (skyMask[hyi * N + hxi - 1]) out[hyi * N + hxi - 1] = rgb("#fff0b5");
        if (skyMask[(hyi - 1) * N + hxi]) out[(hyi - 1) * N + hxi] = rgb("#fff0b5");
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_canyon_star_arch_hi;
}
]);
