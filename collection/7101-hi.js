window.pixelBatch("7101-hi",[
function(){
const velvet_tassel_key_charm_hi = (() => {
  // 金房が揺れる深青のタッセル飾り　12fps・36コマ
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

  const outIndigo = rgb("#0d152e");
  const outGold = rgb("#4f2f0d");
  // 深い藍色の絹糸多階調ランプ
  const silkR = R(
    "#0c1638", "#132357", "#1c367d", "#294fa3", "#3d6fc7", "#629be3", "#9ec9f7"
  );
  // 優雅な金紐・金房のランプ
  const goldR = R("#5e370f", "#996016", "#cf9123", "#f2c64b", "#ffe98f", "#fffbe0");

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    // 上の結び目を中心に振り子状にさらさら揺れる角度
    const swing = Math.sin(ph) * 0.14;
    const swayLag = Math.sin(ph - 0.75) * 0.22;

    // 上部の金色吊り紐ループ
    part(() => {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const lx = 82 + Math.sin(a) * 10 + swing * 8;
        const ly = 30 - Math.cos(a) * 12;
        oval(lx, ly, 2.2, 2.2, (x, y) => pick(goldR, 0.55 - (y - ly) * 0.12 + Math.sin(a) * -0.2, x, y, 0.35));
      }
    }, outGold, 1);

    const knotX = 82 + swing * 12;
    const knotY = 48;

    // 上部の丸い飾り結び目（深い藍色絹＋金の細紐交差）
    part(() => {
      oval(knotX, knotY, 13, 11.5, (x, y) => {
        const u = (x - knotX) / 13, v = (y - knotY) / 11.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 編み込みの斜め筋
        const braid = Math.sin((u + v) * 9) * Math.sin((u - v) * 9) * 0.14;
        return pick(silkR, clamp(0.18 + 0.74 * Math.max(0, -0.45 * u - 0.48 * v + 0.72 * z) + braid, 0, 1), x, y, 0.55);
      });
      // 飾り結びの金糸ライン
      line(knotX - 8, knotY - 4, knotX + 8, knotY + 4, goldR[3], 2);
      line(knotX + 8, knotY - 4, knotX - 8, knotY + 4, goldR[2], 2);
      oval(knotX, knotY, 3.6, 3.6, (x, y) => pick(goldR, 0.75 - (y - knotY) * 0.15, x, y, 0.3));
    }, outIndigo, 2);

    // 房の付け根を束ねる金紐のカラー帯
    const capX = knotX + swing * 16;
    const capY = 66;
    part(() => {
      for (let y = 59; y <= 75; y++) {
        const v = (y - 59) / 16;
        const cx = knotX + (capX - knotX) * v;
        const hw = 10 + v * 5;
        // 巻き金紐の水平溝
        const coil = Math.sin(v * Math.PI * 6) * 0.18;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const nu = (x - cx) / hw;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const sweep = Math.exp(-Math.pow((nu - Math.sin(ph) * 0.5) / 0.25, 2)) * 0.24;
          px(x, y, pick(goldR, clamp(0.22 + 0.65 * Math.max(0, -0.42 * nu + 0.76 * nz) + coil + sweep, 0, 1), x, y, 0.45));
        }
      }
      // 下端の小さな真珠金玉
      for (let i = -2; i <= 2; i++) {
        oval(capX + i * 5.2, 75, 2.2, 2.2, goldR[4]);
      }
    }, outGold, 2);

    // 優雅に左右へさらさら揺れ動く深い藍色の絹房＋金房先端
    const strands = 19;
    part(() => {
      // 奥の濃い裏房層
      for (let i = 0; i < strands; i++) {
        const u = i / (strands - 1) - 0.5;
        const topX = capX + u * 24;
        const topY = 74;
        const len = 70 - Math.abs(u) * 8;
        const botX = topX + u * 34 + swayLag * 48 + Math.sin(ph * 2 + i * 0.5) * 2.5;
        const botY = topY + len;
        const ctrlX = (topX + botX) * 0.5 + swing * 12 + u * 8;
        const ctrlY = (topY + botY) * 0.5;

        const steps = 42;
        for (let s = 0; s <= steps; s++) {
          const f = s / steps;
          const inv = 1 - f;
          const sx = inv * inv * topX + 2 * inv * f * ctrlX + f * f * botX;
          const sy = inv * inv * topY + 2 * inv * f * ctrlY + f * f * botY;
          // 絹糸の流れる光沢ウェーブ
          const sheen = Math.exp(-Math.pow((f - (0.35 + Math.sin(ph - u * 2.2) * 0.25)) / 0.16, 2)) * 0.30;
          const depth = 0.18 + (1 - Math.abs(u) * 1.1) * 0.42 + Math.sin(i * 1.9) * 0.14 + sheen + (hash2(i, s) - 0.5) * 0.06;
          if (f > 0.87) {
            // 房先の黄金ディップ（金房）
            oval(sx, sy, 1.4, 1.4, pick(goldR, clamp(0.45 + (1 - Math.abs(u)) * 0.4 + sheen, 0, 1), Math.round(sx), Math.round(sy), 0.45));
          } else {
            oval(sx, sy, 1.8, 1.8, pick(silkR, clamp(depth, 0, 1), Math.round(sx), Math.round(sy), 0.5));
          }
        }
      }
      // 前面に少し重なる細い絹ハイライト束
      for (let i = 1; i < strands - 1; i += 2) {
        const u = i / (strands - 1) - 0.5;
        const topX = capX + u * 21;
        const topY = 76;
        const len = 66 - Math.abs(u) * 7;
        const botX = topX + u * 31 + swayLag * 50 + Math.sin(ph * 2 + i * 0.8) * 3;
        const botY = topY + len;
        const sheen = Math.exp(-Math.pow((u - Math.sin(ph) * 0.35) / 0.22, 2));
        for (let s = 4; s <= 30; s++) {
          const f = s / 36;
          const sx = topX + (botX - topX) * f * f;
          const sy = topY + (botY - topY) * f;
          px(sx, sy, silkR[sheen > 0.55 ? 6 : sheen > 0.25 ? 4 : 3]);
        }
      }
    }, outIndigo, 2);

    // 結び目の金玉にさらりと走る光点
    const gx = Math.round(knotX - 3 + Math.sin(ph) * 2);
    const gy = 44;
    if (Math.sin(ph * 2) > 0.3) {
      px(gx, gy, goldR[5]);
      px(gx + 1, gy, goldR[4]);
      px(gx, gy - 1, goldR[4]);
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
return velvet_tassel_key_charm_hi;
},
function(){
const railroad_warning_cross_hi = (() => {
  // 赤灯が交互に光る踏切警報柱　12fps・24コマ
  const N = 164;
  const FRAMES = 24;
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

  const outInk = rgb("#1a1c26");
  const blkR = R("#1a1c24", "#282c38", "#3d4454", "#596378");
  const yelR = R("#8c5e0a", "#c78e12", "#f2bd1d", "#ffdf4d", "#fff5a6");
  const whtR = R("#94a0b2", "#bfcad9", "#e1e8f2", "#f5f8fc", "#ffffff");
  const baseR = R("#383f4f", "#555f73", "#788499", "#a3afc2");
  const redOffR = R("#3b0e14", "#5c141d", "#801e29");
  const redOnR = R("#b81624", "#e82c35", "#ff5952", "#ffa194", "#fff5f0");

  // 静止部分（警報柱・台座・バッテン板・ランプハウジング）を焼き込み
  const staticBuf = new Uint32Array(N * N);
  function bakeStatic() {
    main.fill(0);

    // 接地コンクリート台座
    part(() => {
      oval(82, 141, 26, 7.5, (x, y) => pick(baseR, 0.35 + (146 - y) * 0.05 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.5));
      rect(64, 130, 36, 11, (x, y) => pick(baseR, 0.65 - (x - 64) * 0.012 - (y - 130) * 0.025 + (hash2(x, y) - 0.5) * 0.07, x, y, 0.45));
      // ボルト
      for (const bx of [68, 96]) oval(bx, 133, 2, 2, blkR[2]);
    }, outInk, 2);

    // 黒と黄色の斜め縞の支柱
    part(() => {
      for (let y = 24; y <= 130; y++) {
        for (let x = 73; x <= 91; x++) {
          const nu = (x - 82) / 9;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const stripe = (Math.floor((x + y) / 14) & 1) === 0;
          const lit = 0.22 + 0.72 * Math.max(0, -0.45 * nu + 0.75 * nz);
          const wear = (hash2(x, y) - 0.5) * 0.05;
          px(x, y, pick(stripe ? yelR : blkR, clamp(lit + wear, 0, 1), x, y, 0.5));
        }
      }
      // 柱頭の丸いキャップ
      oval(82, 24, 10.5, 4.5, (x, y) => pick(blkR, 0.65 - (x - 82) * 0.03, x, y, 0.4));
    }, outInk, 2);

    // 左右ランプをつなぐ横アームバー
    part(() => {
      rect(36, 86, 92, 9, (x, y) => pick(blkR, 0.62 - (y - 86) * 0.07, x, y, 0.35));
      // 中央取り付け金具とリベット
      rect(71, 83, 22, 15, (x, y) => pick(blkR, 0.55 - (x - 71) * 0.015, x, y, 0.35));
      for (const [rx, ry] of [[74, 86], [90, 86], [74, 95], [90, 95]]) px(rx, ry, baseR[3]);
    }, outInk, 2);

    // 上部のバッテン警標板（白地に赤枠・太いX型）
    for (const dir of [-1, 1]) {
      part(() => {
        const dx = 32, dy = 20 * dir;
        const nx = -dir * 4.5, ny = 7.2;
        const pts = [
          [82 - dx - nx, 50 - dy - ny],
          [82 + dx - nx, 50 + dy - ny],
          [82 + dx + nx, 50 + dy + ny],
          [82 - dx + nx, 50 - dy + ny]
        ];
        poly(pts, (x, y) => pick(whtR, clamp(0.75 - (y - 24) * 0.008 - (x - 50) * 0.002 + (hash2(x, y) - 0.5) * 0.04, 0, 1), x, y, 0.4));
      }, outInk, 2);
    }
    // バッテン板の赤い識別縁アクセントと中央ボルト
    part(() => {
      rect(78, 46, 8, 8, (x, y) => pick(baseR, 0.65 - (y - 46) * 0.05, x, y, 0.3));
      oval(82, 50, 2.2, 2.2, blkR[1]);
      // 両端の小さな黒注意ライン
      for (const s of [-1, 1]) {
        for (const v of [-1, 1]) {
          oval(82 + s * 28, 50 + v * 17, 2.2, 2.2, redOffR[2]);
        }
      }
    }, outInk, 1);

    // 左右2つの丸い赤ランプハウジング（黒い遮光フード付き）
    for (const lx of [42, 122]) {
      part(() => {
        // 後ろの丸型バックプレート
        oval(lx, 91, 20, 20, (x, y) => {
          const u = (x - lx) / 20, v = (y - 91) / 20;
          const r = Math.hypot(u, v);
          return pick(blkR, clamp(0.45 - u * 0.2 - v * 0.25 + (r > 0.85 ? -0.15 : 0.1), 0, 1), x, y, 0.4);
        });
        // 上側の黒い日よけバイザー
        poly([
          [lx - 17, 81], [lx - 11, 70], [lx + 11, 70], [lx + 17, 81],
          [lx + 14, 78], [lx - 14, 78]
        ], (x, y) => pick(blkR, 0.72 - (y - 70) * 0.04, x, y, 0.35));
      }, outInk, 2);
    }

    staticBuf.set(main);
  }
  bakeStatic();

  function drawLamp(lx, isLit, glowAmt) {
    // レンズ発光
    part(() => {
      oval(lx, 91, 13.5, 13.5, (x, y) => {
        const u = (x - lx) / 13.5, v = (y - 91) / 13.5;
        const r = Math.hypot(u, v);
        if (isLit) {
          // フレネルレンズの同心円リング発光
          const ring = Math.cos(r * 14) * 0.10;
          return pick(redOnR, clamp(1.0 - r * 0.58 + ring + glowAmt * 0.15, 0, 1), x, y, 0.5);
        } else {
          const ring = Math.cos(r * 14) * 0.08;
          return pick(redOffR, clamp(0.75 - r * 0.55 - u * 0.15 - v * 0.18 + ring, 0, 1), x, y, 0.5);
        }
      });
      if (isLit) {
        oval(lx - 2, 88, 4.5, 3.5, redOnR[4]);
      } else {
        oval(lx - 4, 86, 3.2, 2.2, rgb("#b85258"));
      }
    }, outInk, 1);

    // 点灯側の周囲にぱちっと広がる赤いディザ光輪と放光線
    if (isLit && glowAmt > 0.1) {
      const outer = 16 + glowAmt * 7;
      for (let y = Math.floor(91 - outer); y <= Math.ceil(91 + outer); y++) {
        for (let x = Math.floor(lx - outer); x <= Math.ceil(lx + outer); x++) {
          if (x < 7 || x > N - 8 || y < 7 || y > N - 8) continue;
          const d = Math.hypot(x - lx, y - 91);
          if (d > 14 && d <= outer && main[y * N + x] === 0) {
            const k = (1 - (d - 14) / (outer - 14)) * glowAmt;
            if (bayer(x, y) < k * 0.85) main[y * N + x] = d < 17 ? redOnR[2] : redOnR[1];
          }
        }
      }
      // 放射線（ぱちぱち光線）
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2;
        const r0 = 19, r1 = 22 + glowAmt * 5;
        for (let r = r0; r <= r1; r++) {
          const sx = Math.round(lx + Math.cos(a) * r);
          const sy = Math.round(91 + Math.sin(a) * r);
          if (sx >= 7 && sx <= N - 8 && sy >= 7 && sy <= N - 8 && main[sy * N + sx] === 0) {
            main[sy * N + sx] = r < r0 + 2 ? redOnR[4] : redOnR[2];
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    main.set(staticBuf);

    // 左右交互にぱちぱち明滅するパターン（各12コマ周期）
    const leftOn = t < 12;
    const local = t % 12;
    const pulse = local < 3 ? 0.55 + local * 0.15 : local < 9 ? 1.0 : 1.0 - (local - 8) * 0.2;

    drawLamp(42, leftOn, leftOn ? pulse : 0);
    drawLamp(122, !leftOn, !leftOn ? pulse : 0);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return railroad_warning_cross_hi;
},
function(){
const newsboy_tweed_vest_hi = (() => {
  // 懐中鎖のツイードチョッキ　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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

  // 灰茶色ヘリンボーンツイードの多階調ランプ
  const tweedR = R(
    "#261d17", "#3d3026", "#544437", "#6e5a49", "#87715c", "#a38b74", "#bfa993", "#dbccb8"
  );
  const liningR = R("#211211", "#3b1c19", "#592822", "#783a30");
  const hornR = R("#1a1310", "#30231d", "#4f3a2e", "#785c49");
  const goldR = R("#5e390e", "#9e6618", "#d49826", "#f5ce51", "#fff2a3", "#fffef2");
  const clothR = R("#b0ad9e", "#dbd6c3", "#f2eee0");
  const outDark = rgb("#211712");

  // チョッキの輪郭判定関数（シャープな肩線・袖ぐり・Vネック・前裾の尖り）
  function inVestBody(x, y) {
    if (y < 22 || y > 144) return 0;
    const ax = Math.abs(x - 82);
    // Vネック（首元の切り込み）
    const vTop = 22, vBot = 74;
    if (y >= vTop && y <= vBot) {
      const vw = 21 * (1 - (y - vTop) / (vBot - vTop));
      if (ax < vw) return -1; // 内側の裏地部分判定用
    }
    // 外側の幅（肩→袖ぐり→脇腹→裾）
    let hw;
    if (y < 32) {
      hw = 22 + (y - 22) * 2.2; // 肩傾斜
    } else if (y < 68) {
      // アームホール（くびれた袖ぐりカーブ）
      const t = (y - 32) / 36;
      hw = 44 - Math.sin(t * Math.PI) * 7 + t * 5;
    } else if (y < 126) {
      hw = 49 - Math.sin(((y - 68) / 58) * Math.PI * 0.65) * 4;
    } else {
      // 裾の紳士的なダブルポイントカット
      const t = (y - 126) / 18;
      if (ax < 18 * t) return 0; // 中央逆V切り欠き
      hw = 45 - t * 22;
    }
    if (ax > hw) return 0;
    return 1;
  }

  // 本格的なヘリンボーン織柄（V字シェブロン綾織＋ツイードネップ粒）
  function herringboneTone(x, y) {
    const colW = 7;
    const band = Math.floor(x / colW);
    const localX = x % colW;
    const up = (band & 1) === 0;
    const diag = up ? (localX + y) % 4 : ((colW - localX) + y) % 4;
    const twill = diag === 0 ? 0.14 : diag === 2 ? -0.13 : 0.0;
    const nep = hash2(x, y) > 0.94 ? 0.15 : hash2(x + 9, y) > 0.95 ? -0.14 : 0;
    return twill + nep;
  }

  // 静的なベスト本体を焼き込み
  function bakeVest() {
    main.fill(0);

    // 内側に見える深紅茶色のシルク裏地（首元Vネック奥）
    part(() => {
      for (let y = 24; y <= 76; y++) {
        const vw = Math.max(0, 21 * (1 - (y - 24) / 50));
        for (let x = Math.round(82 - vw - 2); x <= Math.round(82 + vw + 2); x++) {
          const u = (x - 82) / 22;
          px(x, y, pick(liningR, clamp(0.45 - Math.abs(u) * 0.25 + (y - 24) * 0.005, 0, 1), x, y, 0.45));
        }
      }
      // 小さな金色織ネームタグ
      for (let y = 34; y <= 38; y++) for (let x = 75; x <= 89; x++) px(x, y, goldR[2]);
      for (let x = 77; x <= 87; x += 2) px(x, 36, goldR[0]);
    }, outDark, 1);

    // ヘリンボーンツイードの前身頃
    part(() => {
      for (let y = 22; y <= 144; y++) {
        for (let x = 28; x <= 136; x++) {
          const s = inVestBody(x, y);
          if (s !== 1) continue;
          const ax = (x - 82) / 50;
          const v = (y - 22) / 122;
          // 胸のふくらみ立体感と合わせ目の陰影
          const chest = Math.exp(-Math.pow((v - 0.34) / 0.28, 2)) * Math.exp(-Math.pow((Math.abs(ax) - 0.38) / 0.34, 2)) * 0.22;
          const centerCrease = Math.abs(x - 82) < 2 && y > 74 ? -0.18 : 0;
          const leftLight = -ax * 0.16;
          const hemDark = v > 0.78 ? -0.18 * ((v - 0.78) / 0.22) : 0;
          const edgeShadow = (inVestBody(x - 2, y) !== 1 || inVestBody(x + 2, y) !== 1) ? -0.14 : 0;
          const weave = herringboneTone(x, y);
          const l = clamp(0.46 + chest + leftLight + centerCrease + hemDark + edgeShadow + weave, 0.05, 0.94);
          px(x, y, pick(tweedR, l, x, y, 0.45));
        }
      }

      // 前立てラペル縁ステッチとセンター合わせ線
      for (let y = 74; y <= 126; y++) {
        main[y * N + 82] = tweedR[0];
        main[y * N + 83] = tweedR[2];
        if ((y & 3) === 0) {
          main[y * N + 78] = tweedR[1];
          main[y * N + 86] = tweedR[1];
        }
      }

      // 左右の胸ダーツ立体縫い目
      line(60, 88, 56, 128, tweedR[1], 1);
      line(61, 88, 57, 128, tweedR[5], 1);
      line(104, 88, 108, 128, tweedR[1], 1);
      line(105, 88, 109, 128, tweedR[5], 1);

      // 胸ポケット玉縁
      line(94, 65, 118, 65, tweedR[1], 2);
      line(94, 63, 118, 63, tweedR[6], 1);

      // 下部の左右玉縁ウエストポケット
      for (const px0 of [42, 96]) {
        line(px0, 106, px0 + 26, 106, tweedR[0], 3);
        line(px0, 104, px0 + 26, 104, tweedR[6], 1);
        line(px0 + 1, 108, px0 + 25, 108, tweedR[2], 1);
      }

      // 5個のダークホーンボタンと艶点
      for (let i = 0; i < 5; i++) {
        const by = 78 + i * 11;
        oval(82, by, 3.3, 3.3, (x, y) => {
          const u = (x - 82) / 3.3, v = (y - by) / 3.3;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(hornR, clamp(0.18 + 0.78 * Math.max(0, -0.45 * u - 0.5 * v + 0.7 * z), 0, 1), x, y, 0.3);
        });
        px(81, by - 1, tweedR[6]);
      }
    }, outDark, 2);

    // 上胸ポケット（白いポケットチーフがちらりと覗く）※入れ子を避けて後描き
    part(() => {
      for (let y = 57; y <= 63; y++) {
        for (let x = 96; x <= 116; x++) {
          const p = (x - 96) / 20;
          if (y < 63 - Math.sin(p * Math.PI) * 5.5) continue;
          px(x, y, pick(clothR, 0.74 - Math.abs(p - 0.5) * 0.4, x, y, 0.3));
        }
      }
    }, outDark, 1);
    line(94, 65, 118, 65, tweedR[1], 2);
    line(94, 63, 118, 63, tweedR[6], 1);

    base.set(main);
  }
  bakeVest();

  function render(t) {
    const progress = t / FRAMES;
    const ph = progress * Math.PI * 2;
    main.set(base);

    // 胸ポケット〜ボタン穴〜下ポケットへ優雅に垂れる金の懐中鎖（アルバートチェーン）
    const shinePos = (progress * 1.4) % 1.4;
    const sway = Math.sin(ph) * 1.1;

    part(() => {
      // 左側リンク鎖（ボタン穴 → 下左ポケット）
      const links = 22;
      for (let i = 0; i <= links; i++) {
        const u = i / links;
        const cx = 82 - u * 29;
        const cy = 89 + Math.sin(u * Math.PI) * (18 + sway) + u * 16;
        const dist = Math.abs(u - shinePos);
        const glint = dist < 0.14 ? 1 - dist / 0.14 : 0;
        const r = glint > 0.5 ? 2.4 : 1.9;
        oval(cx, cy, r, r * 0.78, (x, y) => {
          const l = clamp(0.45 + Math.cos(i * 1.3) * 0.18 + glint * 0.52, 0, 1);
          return pick(goldR, l, x, y, 0.35);
        });
      }
      // 右側リンク鎖（ボタン穴 → 胸・右ポケット）
      for (let i = 0; i <= links; i++) {
        const u = i / links;
        const cx = 82 + u * 28;
        const cy = 89 + Math.sin(u * Math.PI) * (19 + sway) + u * 16;
        const dist = Math.abs((1 - u) - shinePos);
        const glint = dist < 0.14 ? 1 - dist / 0.14 : 0;
        const r = glint > 0.5 ? 2.4 : 1.9;
        oval(cx, cy, r, r * 0.78, (x, y) => {
          const l = clamp(0.42 + Math.cos(i * 1.5) * 0.18 + glint * 0.55, 0, 1);
          return pick(goldR, l, x, y, 0.35);
        });
      }
      // 中央ボタンから下がる小さな金Tバー＆装飾フォブ
      const fx = 82 + Math.sin(ph) * 0.8;
      line(fx, 89, fx, 102, goldR[3], 2);
      oval(fx, 104, 3.2, 3.2, (x, y) => pick(goldR, 0.72 - (y - 104) * 0.15, x, y, 0.3));
      px(fx - 1, 103, goldR[5]);
    }, outDark, 1);

    // 懐中鎖の上をちらりと光る黄金の十字キラメキ
    if (shinePos > 0.1 && shinePos < 0.9) {
      const u = shinePos;
      const gx = Math.round(82 + u * 28);
      const gy = Math.round(89 + Math.sin(u * Math.PI) * (19 + sway) + u * 16);
      const sz = Math.round(Math.sin(((u - 0.1) / 0.8) * Math.PI) * 5);
      for (let i = -sz; i <= sz; i++) {
        if (gx + i >= 7 && gx + i < N - 7) main[gy * N + gx + i] = Math.abs(i) <= 1 ? goldR[5] : goldR[3];
        if (gy + i >= 7 && gy + i < N - 7) main[(gy + i) * N + gx] = Math.abs(i) <= 1 ? goldR[5] : goldR[3];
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
return newsboy_tweed_vest_hi;
},
function(){
const origami_fox_familiar_hi = (() => {
  // 和紙で折られた紅白の式神キツネ　12fps・32コマ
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
  function pick(ramp, l, x, y, d = 0.5) {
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
      px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
      if (w > 1) px(x0 + (x1 - x0) * t + 1, y0 + (y1 - y0) * t, c);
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

  // 和紙の繊細な白〜薄灰〜淡桜影ランプ
  const washiR = R("#918b99", "#b5afc0", "#d4cedb", "#ebe6ee", "#f8f4f7", "#fffdf9");
  // 朱色の隈取り・耳先・尾先ランプ
  const vermR = R("#7a151c", "#b51f26", "#e0352b", "#f75a40", "#ff9173");
  const goldR = R("#b57a1c", "#f2c144", "#fff4ad");
  const outSlate = rgb("#3b2833");
  const creaseCol = rgb("#a69ead");

  // 和紙の微細な楮繊維ノイズ付きの面塗り
  function washiFill(baseLight) {
    return (x, y) => {
      const fiber = hash2(x >> 1, y) > 0.92 ? 0.08 : hash2(x, y >> 1) > 0.93 ? -0.07 : 0;
      const spec = (hash2(x, y) - 0.5) * 0.06;
      return pick(washiR, clamp(baseLight + fiber + spec, 0, 1), x, y, 0.5);
    };
  }
  function vermFill(baseLight) {
    return (x, y) => {
      const spec = (hash2(x, y) - 0.5) * 0.08;
      return pick(vermR, clamp(baseLight + spec, 0, 1), x, y, 0.45);
    };
  }

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    const hover = Math.round(Math.sin(ph) * 4);
    const tailWag = Math.sin(ph) * 8;
    // 耳がぴくぴくするパルス
    const twitch = (t >= 6 && t <= 10) ? Math.sin(((t - 6) / 4) * Math.PI) * 5 : 0;
    const twitch2 = (t >= 20 && t <= 24) ? Math.sin(((t - 20) / 4) * Math.PI) * 5 : 0;

    const oy = hover;

    // 大きくしなる紅白の折り紙尻尾（背面）
    part(() => {
      const tx = 138 + tailWag;
      const ty = 46 + oy;
      // 下の白い折り面
      poly([[84, 114 + oy], [128, 102 + oy], [116, 74 + oy]], washiFill(0.50));
      poly([[84, 114 + oy], [116, 74 + oy], [98, 86 + oy]], washiFill(0.76));
      // 上側の鮮烈な赤い折り紙尾先
      poly([[116, 74 + oy], [128, 102 + oy], [tx, ty]], vermFill(0.45));
      poly([[116, 74 + oy], [tx, ty], [120, 52 + oy]], vermFill(0.78));
      // 折り筋
      line(116, 74 + oy, 128, 102 + oy, creaseCol, 1);
      line(116, 74 + oy, tx, ty, vermR[0], 1);
    }, outSlate, 2);

    // 折り紙の胴体・首飾り・前脚
    part(() => {
      // 後ろ脚三角
      poly([[84, 104 + oy], [108, 124 + oy], [90, 134 + oy]], washiFill(0.38));
      // 胴体中央面（明るい和紙）
      poly([[56, 76 + oy], [86, 72 + oy], [100, 112 + oy], [64, 128 + oy]], washiFill(0.72));
      // 胴体側面の陰面
      poly([[86, 72 + oy], [106, 98 + oy], [100, 112 + oy]], washiFill(0.46));
      // 紅い神垂風リボン襟（折り紙の首飾り）
      poly([[52, 74 + oy], [78, 86 + oy], [64, 96 + oy]], vermFill(0.75));
      poly([[78, 86 + oy], [94, 72 + oy], [90, 92 + oy]], vermFill(0.48));
      // シャープに揃えた白い前脚
      poly([[58, 98 + oy], [70, 102 + oy], [64, 138 + oy], [54, 130 + oy]], washiFill(0.84));
      poly([[70, 102 + oy], [80, 102 + oy], [76, 136 + oy], [68, 130 + oy]], washiFill(0.55));
      // 紅い足袋風先端折り
      poly([[56, 126 + oy], [66, 128 + oy], [64, 138 + oy]], vermFill(0.66));
      poly([[70, 125 + oy], [77, 127 + oy], [76, 136 + oy]], vermFill(0.42));
      // 折り筋ライン
      line(64, 96 + oy, 100, 112 + oy, creaseCol, 1);
      line(86, 72 + oy, 100, 112 + oy, creaseCol, 1);
    }, outSlate, 2);

    // 尖った紅白の折り紙の耳（ぴくぴく動く）
    // 左耳
    part(() => {
      const tipX = 35 - twitch * 0.6, tipY = 23 + oy + twitch * 0.5;
      poly([[40, 56 + oy], [tipX, tipY], [56, 48 + oy]], washiFill(0.82));
      poly([[43, 53 + oy], [tipX + 2, tipY + 6], [53, 49 + oy]], vermFill(0.72));
      line(tipX, tipY, 48, 52 + oy, creaseCol, 1);
    }, outSlate, 2);
    // 右耳
    part(() => {
      const tipX = 88 + twitch2 * 0.7, tipY = 21 + oy + twitch2 * 0.4;
      poly([[66, 46 + oy], [tipX, tipY], [82, 54 + oy]], washiFill(0.65));
      poly([[69, 46 + oy], [tipX - 3, tipY + 6], [79, 52 + oy]], vermFill(0.50));
      line(tipX, tipY, 74, 50 + oy, creaseCol, 1);
    }, outSlate, 2);

    // 鋭い折り目の狐顔（白和紙＋朱の隈取り模様）
    part(() => {
      // 額の明るい菱形
      poly([[44, 48 + oy], [64, 38 + oy], [84, 48 + oy], [64, 62 + oy]], washiFill(0.92));
      // 左頬の尖った折り返し
      poly([[22, 68 + oy], [44, 48 + oy], [64, 62 + oy], [42, 86 + oy]], washiFill(0.80));
      // 右頬の影になった折り返し
      poly([[64, 62 + oy], [84, 48 + oy], [98, 66 + oy], [78, 84 + oy]], washiFill(0.54));
      // 尖った鼻筋（手前へ突き出る折り）
      poly([[22, 68 + oy], [64, 62 + oy], [42, 86 + oy]], washiFill(0.70));
      // 朱色の美しい隈取り（目尻を彩るシャープな紅紋）
      poly([[38, 60 + oy], [54, 52 + oy], [56, 58 + oy], [43, 66 + oy]], vermFill(0.72));
      poly([[69, 54 + oy], [84, 49 + oy], [82, 56 + oy], [70, 60 + oy]], vermFill(0.58));
      // 額の小さな紅い宝珠紋
      poly([[60, 44 + oy], [64, 40 + oy], [68, 44 + oy], [64, 49 + oy]], vermFill(0.78));
      // キリッとした細目（漆黒）
      line(42, 63 + oy, 52, 57 + oy, outSlate, 2);
      line(71, 57 + oy, 79, 53 + oy, outSlate, 2);
      // 鼻先の黒い折り
      poly([[22, 68 + oy], [29, 66 + oy], [27, 72 + oy]], outSlate);
      // 折り筋ライン
      line(44, 48 + oy, 64, 62 + oy, creaseCol, 1);
      line(84, 48 + oy, 64, 62 + oy, creaseCol, 1);
    }, outSlate, 2);

    // 式神らしく宙に舞う小さな紅金の花びら・霊火粒
    for (let i = 0; i < 3; i++) {
      const p = ((t / FRAMES) + i / 3) % 1;
      const sx = 24 + i * 54 + Math.sin(p * Math.PI * 2 + i) * 7;
      const sy = 132 - p * 98;
      if (sy < 16 || sy > 144) continue;
      part(() => {
        poly([[sx, sy - 4], [sx + 3, sy], [sx, sy + 4], [sx - 3, sy]], i === 1 ? goldR[1] : vermR[3]);
      }, outSlate, 1);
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
return origami_fox_familiar_hi;
},
function(){
const wooden_ratchet_noisemaker_hi = (() => {
  // 回すと鳴る木製ラチェット打楽器　12fps・32コマ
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

  const outWood = rgb("#2e180c");
  const oakR = R("#4d2812", "#75411f", "#9e5c2c", "#c77d3e", "#e3a25f", "#f7cc8f");
  const ashR = R("#6e4c2a", "#996e40", "#c2935c", "#e0ba82", "#f5ddb0");
  const darkWoodR = R("#2e190d", "#4a2a16", "#6b3f22", "#8f5932");
  const brassR = R("#6b4614", "#b07c23", "#ebba46", "#fff0a3");
  const sparkR = R("#e8a825", "#ffe05c", "#fffef0");

  // 回転体（薄い木板フレームと弾性リード舌）のローカル座標回転ヘルパ
  function rotPt(hx, hy, ang, lx, ly) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [hx + lx * ca - ly * sa, hy + lx * sa + ly * ca];
  }

  function render(t) {
    const progress = t / FRAMES;
    const ph = progress * Math.PI * 2;
    const hx = 82, hy = 72;

    // 持ち手（下方向へ少し斜め左に伸びるろくろ挽きオーク柄）
    part(() => {
      const gx0 = hx, gy0 = hy;
      const gx1 = 62, gy1 = 138;
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const cx = gx0 + (gx1 - gx0) * u;
        const cy = gy0 + (gy1 - gy0) * u;
        const bulge = 1 + Math.sin(u * Math.PI) * 0.25 + (u > 0.88 ? Math.sin((u - 0.88) / 0.12 * Math.PI) * 0.25 : 0);
        const rad = 7.5 * bulge;
        oval(cx, cy, rad, rad * 0.72, (x, y) => {
          const nu = (x - cx) / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu));
          const grain = Math.sin((x + y * 0.2) * 0.9) * 0.08 + (hash2(x, y) - 0.5) * 0.05;
          const ring = (u > 0.12 && u < 0.16) || (u > 0.78 && u < 0.82) ? -0.2 : 0;
          return pick(oakR, clamp(0.2 + 0.72 * Math.max(0, -0.45 * nu + 0.72 * nz) + grain + ring, 0, 1), x, y, 0.5);
        });
      }
      // 握り先の丸い飾り玉
      oval(59, 141, 6, 5, (x, y) => pick(darkWoodR, 0.55 - (x - 59) * 0.06, x, y, 0.4));
    }, outWood, 2);

    // くるくる回転する薄い木板フレーム（歯車軸の周囲を1周）
    const spin = ph;
    part(() => {
      // 上の長い羽板（鳴り板）
      const p1 = [
        rotPt(hx, hy, spin, -10, -14),
        rotPt(hx, hy, spin, 52, -17),
        rotPt(hx, hy, spin, 52, 17),
        rotPt(hx, hy, spin, -10, 14)
      ];
      poly(p1, (x, y) => {
        const lx = (x - hx) * Math.cos(-spin) - (y - hy) * Math.sin(-spin);
        const ly = (x - hx) * Math.sin(-spin) + (y - hy) * Math.cos(-spin);
        const grain = Math.sin(ly * 0.85) * 0.09 + (hash2(x, y) - 0.5) * 0.05;
        return pick(ashR, clamp(0.65 - (lx / 55) * 0.14 - (ly / 20) * 0.15 + grain, 0, 1), x, y, 0.5);
      });
      // フレーム窓穴（中が空洞に見えて立体感アップ）
      const hole = [
        rotPt(hx, hy, spin, 10, -9),
        rotPt(hx, hy, spin, 30, -10),
        rotPt(hx, hy, spin, 30, 10),
        rotPt(hx, hy, spin, 10, 9)
      ];
      poly(hole, (x, y) => rgb("#3b2212"));
      // 歯車を弾いてカチカチ音を鳴らす薄い木リード舌
      const snap = ((t * 2) % 4 === 0) ? 3.5 : 0;
      const reed = [
        rotPt(hx, hy, spin, 50, -3 + snap * 0.3),
        rotPt(hx, hy, spin, 14, -4 - snap),
        rotPt(hx, hy, spin, 14, 1 - snap),
        rotPt(hx, hy, spin, 50, 3)
      ];
      poly(reed, (x, y) => pick(oakR, 0.72 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.4));
      // 外側先端の留め木ブロックと真鍮釘2本
      const tip = [
        rotPt(hx, hy, spin, 42, -16),
        rotPt(hx, hy, spin, 54, -16),
        rotPt(hx, hy, spin, 54, 16),
        rotPt(hx, hy, spin, 42, 16)
      ];
      poly(tip, (x, y) => pick(darkWoodR, 0.6 - (y - hy) * 0.008, x, y, 0.45));
      for (const vy of [-9, 9]) {
        const [bx, by] = rotPt(hx, hy, spin, 48, vy);
        oval(bx, by, 2.2, 2.2, brassR[3]);
      }
    }, outWood, 2);

    // 中央の固定木製ラチェット歯車軸（10枚歯）
    part(() => {
      const teeth = 10;
      const outerR = 17.5, innerR = 12.2;
      const pts = [];
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i * Math.PI) / teeth;
        const r = (i & 1) === 0 ? outerR : innerR;
        pts.push([hx + Math.cos(a + (i & 1 ? 0.14 : -0.05)) * r, hy + Math.sin(a + (i & 1 ? 0.14 : -0.05)) * r]);
      }
      poly(pts, (x, y) => {
        const u = (x - hx) / outerR, v = (y - hy) / outerR;
        const d = Math.hypot(u, v);
        const grain = Math.sin(y * 0.8) * 0.08;
        return pick(darkWoodR, clamp(0.68 - u * 0.25 - v * 0.22 + (d > 0.72 ? -0.15 : 0.1) + grain, 0, 1), x, y, 0.45);
      });
      // 中央真鍮ハブ軸キャップ
      oval(hx, hy, 5.5, 5.5, (x, y) => {
        const u = (x - hx) / 5.5, v = (y - hy) / 5.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(brassR, clamp(0.2 + 0.78 * Math.max(0, -0.45 * u - 0.5 * v + 0.7 * z), 0, 1), x, y, 0.35);
      });
      px(hx - 2, hy - 2, brassR[3]);
    }, outWood, 2);

    // 回転に合わせて小気味よく跳ねるカチカチ光線（効果線）
    const tick = (t % 4);
    if (tick < 3) {
      const len = 7 + tick * 4;
      const baseA = spin + 0.55;
      for (let i = -1; i <= 1; i++) {
        const a = baseA + i * 0.42;
        const r0 = 26 + tick * 3;
        const r1 = r0 + len;
        line(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0, hx + Math.cos(a) * r1, hy + Math.sin(a) * r1, tick === 0 ? sparkR[2] : sparkR[1], 2);
      }
      // 反対側の勢いスピードアーク
      for (let k = 0; k < 5; k++) {
        const a = spin - 0.9 - k * 0.18;
        const sx = hx + Math.cos(a) * 56;
        const sy = hy + Math.sin(a) * 56;
        if (sx >= 9 && sx <= N - 10 && sy >= 9 && sy <= N - 10) {
          oval(sx, sy, 1.8 - k * 0.25, 1.8 - k * 0.25, k < 2 ? sparkR[1] : sparkR[0]);
        }
      }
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
return wooden_ratchet_noisemaker_hi;
},
function(){
const japanese_serow_fluff_hi = (() => {
  // ふわふわ毛並みのニホンカモシカ　12fps・36コマ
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

  // 灰白色のふかふか冬毛ランプ（藍灰影→銀灰→クリーム白）
  const furR = R(
    "#3a3b47", "#525361", "#6e6e7d", "#8d8d9c", "#adacb8", "#cdcdd6", "#e6e6eb", "#f7f6f2"
  );
  const earInR = R("#2e262e", "#4d3e45", "#7a6368", "#a88d8f");
  const hornR = R("#14151c", "#242630", "#3a3e4d", "#5b6175");
  const muzzleR = R("#282730", "#3f3e4a", "#5c5a69", "#7d798a");
  const eyeCol = rgb("#120e14");
  const outFur = rgb("#2b2933");

  // 毛並みノイズ・ディザの事前計算（毎フレーム高速化）
  const furNoise = new Float32Array(N * N);
  const bayerMap = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      furNoise[i] = (smoothNoise(x * 0.42, y * 0.14) - 0.5) * 0.22 + (hash2(x, y) - 0.5) * 0.14;
      bayerMap[i] = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.58;
    }
  }
  const furLen = furR.length - 1;
  // 方向性のある毛房の質感シェーディング（配列参照で高速）
  function furShade(base, x, y) {
    const i = y * N + x;
    return furR[clamp(Math.round((base + furNoise[i]) * furLen + bayerMap[i]), 0, furLen)];
  }

  // ふさふさ毛束ひと房
  function tuft(x0, y0, tipX, tipY, w, baseLit) {
    const dx = tipX - x0, dy = tipY - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    poly([
      [x0 + nx * w, y0 + ny * w],
      [x0 - nx * w, y0 - ny * w],
      [tipX, tipY]
    ], (x, y) => {
      const distTip = Math.hypot(x - tipX, y - tipY) / len;
      return furShade(baseLit + (1 - distTip) * 0.16, x, y, dx / len);
    });
  }

  function render(t) {
    const ph = (t / FRAMES) * Math.PI * 2;
    const breath = Math.round(Math.sin(ph) * 1.8);
    // 長い耳がかわいくぴくぴく動くパルス
    const earL = (t >= 4 && t <= 9) ? Math.sin(((t - 4) / 5) * Math.PI) * 5 : 0;
    const earR = (t >= 18 && t <= 23) ? Math.sin(((t - 18) / 5) * Math.PI) * 5 : 0;
    const breeze = Math.sin(ph) * 4.5;

    // 大きなもふもふの肩・胸マント（呼吸に合わせてゆったり揺れる）
    part(() => {
      oval(82, 118 + breath, 56, 26, (x, y) => {
        const u = (x - 82) / 56, v = (y - (118 + breath)) / 26;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return furShade(0.24 + 0.62 * Math.max(0, -0.35 * u - 0.52 * v + 0.72 * z), x, y, u * 0.5);
      });
      // 肩・胸周りのギザギザふわふわ毛束
      for (let i = -4; i <= 4; i++) {
        const bx = 82 + i * 11.5;
        const by = 122 + breath + Math.abs(i) * 1.5;
        tuft(bx, by - 4, bx + i * 1.8 + breeze * 0.25, by + 18 - Math.abs(i) * 1.5, 9, 0.55 - Math.abs(i) * 0.06);
      }
      // 胸中央の白いもこもこ毛房
      tuft(82, 108 + breath, 82 + breeze * 0.5, 140 + breath, 16, 0.78);
      tuft(66, 112 + breath, 59 + breeze * 0.35, 138 + breath, 12, 0.70);
      tuft(98, 112 + breath, 105 + breeze * 0.35, 138 + breath, 12, 0.62);
    }, outFur, 2);

    // 長くぴんと立つカモシカの耳（ぴくぴく動く）
    for (const s of [-1, 1]) {
      const tw = s < 0 ? earL : earR;
      part(() => {
        const ex0 = 82 + s * 22, ey0 = 49 + breath * 0.4;
        const ex1 = 82 + s * (50 + tw * 0.4), ey1 = 33 + tw * 1.1;
        tuft(ex0, ey0, ex1, ey1, 11, s < 0 ? 0.68 : 0.52);
        // 耳の内側の暗めな羽毛影
        poly([
          [ex0 + s * 2, ey0 + 1],
          [ex1 - s * 5, ey1 + 4],
          [ex0 + s * 9, ey0 + 7]
        ], (x, y) => pick(earInR, 0.35 + (hash2(x, y) - 0.5) * 0.14, x, y, 0.45));
      }, outFur, 2);
    }

    // 小さく後ろへ湾曲した黒い二本角（環状の成長輪紋入り）
    for (const s of [-1, 1]) {
      part(() => {
        const baseX = 82 + s * 13, baseY = 39;
        for (let i = 0; i <= 22; i++) {
          const u = i / 22;
          const cx = baseX + s * (u * 8 + u * u * 3);
          const cy = baseY - u * 21;
          const r = 4.6 * (1 - u * 0.78);
          const ridge = (i % 3 === 0) ? -0.18 : 0.12;
          oval(cx, cy, r, r, (x, y) => {
            const nu = (x - cx) / Math.max(1, r);
            return pick(hornR, clamp(0.45 - nu * 0.35 + ridge, 0, 1), x, y, 0.35);
          });
        }
      }, outFur, 1);
    }

    // 頭部（ほほ毛がふっくら広がったカモシカ顔）
    part(() => {
      oval(82, 68, 30, 29, (x, y) => {
        const u = (x - 82) / 30, v = (y - 68) / 29;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 目の周囲のやや濃い灰茶色グラデーション
        const eyeShade = Math.exp(-Math.pow((Math.abs(u) - 0.45) / 0.25, 2) - Math.pow((v - 0.05) / 0.22, 2)) * -0.18;
        return furShade(0.30 + 0.65 * Math.max(0, -0.35 * u - 0.45 * v + 0.72 * z) + eyeShade, x, y, u * 0.4);
      });
      // ふっくら張り出す両頬のもふもふ飾り毛
      for (const s of [-1, 1]) {
        tuft(82 + s * 22, 64, 82 + s * 40, 82, 12, s < 0 ? 0.72 : 0.58);
        tuft(82 + s * 24, 76, 82 + s * 37, 96, 10, s < 0 ? 0.66 : 0.52);
      }
      // 額のもこもこ前髪タフト
      tuft(82, 37, 82 - 3, 52, 10, 0.85);
      tuft(72, 41, 66, 55, 7, 0.80);
      tuft(92, 41, 98, 55, 7, 0.72);
    }, outFur, 2);

    // 穏やかでふさふさの顎毛（山の風にそよそよ揺れる）
    part(() => {
      tuft(82, 86, 82 + breeze * 1.1, 124 + breath * 0.5, 16, 0.82);
      tuft(70, 86, 63 + breeze * 0.85, 118 + breath * 0.5, 10, 0.74);
      tuft(94, 86, 101 + breeze * 0.85, 118 + breath * 0.5, 10, 0.66);
      // 顎ひげハイライトの細い毛筋
      for (let i = -2; i <= 2; i++) {
        const x0 = 82 + i * 4.5;
        for (let k = 0; k < 22; k++) {
          const f = k / 22;
          px(x0 + breeze * f * f * 0.95, 92 + k, i <= 0 ? furR[7] : furR[5]);
        }
      }
    }, outFur, 1);

    // 優しい鼻口部（マズル）と潤んだ黒鼻
    part(() => {
      oval(82, 83, 14, 12.5, (x, y) => {
        const u = (x - 82) / 14, v = (y - 83) / 12.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(muzzleR, clamp(0.28 + 0.68 * Math.max(0, -0.35 * u - 0.5 * v + 0.7 * z), 0, 1), x, y, 0.45);
      });
      // 湿った黒い鼻三角
      poly([[75, 81], [89, 81], [82, 89]], eyeCol);
      px(79, 82, furR[5]);
      px(80, 82, furR[4]);
      // 穏やかな微笑み口ライン
      px(82, 90, eyeCol);
      px(80, 91, eyeCol); px(78, 91, muzzleR[0]);
      px(84, 91, eyeCol); px(86, 91, muzzleR[0]);
    }, outFur, 1);

    // つぶらで穏やかな瞳（まばたきあり）
    const blink = (t >= 28 && t <= 30);
    for (const s of [-1, 1]) {
      const ex = 82 + s * 15, ey = 69;
      if (blink) {
        for (let i = -4; i <= 4; i++) px(ex + i, ey + (Math.abs(i) > 2 ? -1 : 0), eyeCol);
      } else {
        part(() => {
          oval(ex, ey, 4.6, 5.2, eyeCol);
          px(ex - 1, ey - 2, rgb("#ffffff"));
          px(ex - 2, ey - 1, furR[6]);
          px(ex + 1, ey + 2, muzzleR[2]);
        }, furR[2], 1);
      }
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
return japanese_serow_fluff_hi;
},
function(){
const bookmark_folder_tree_ui_hi = (() => {
  // 階層しおりを整理する枝分かれUI　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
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
  function roundRect(x0, y0, x1, y1, r, c) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const cx = clamp(x, x0 + r, x1 - r);
        const cy = clamp(y, y0 + r, y1 - r);
        if (Math.hypot(x - cx, y - cy) <= r) px(x, y, c);
      }
    }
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

  const outNavy = rgb("#162847"), outGold = rgb("#75440f");
  const folderR = R("#143f7a", "#1e5ba6", "#2b7cd1", "#4da3f2", "#87c9ff", "#c9e8ff");
  const paperR = R("#9eb4cc", "#c7d8e8", "#e8f2fa", "#ffffff");
  const pipeR = R("#2d4c73", "#4c72a3", "#77a4db", "#bae0ff");
  const cardR = R("#adc3db", "#d5e5f2", "#edf5fc", "#ffffff");
  const starOffR = R("#a36b16", "#cf9425", "#f0c243", "#ffe47d");
  const starOnR = R("#d48a14", "#ffb924", "#ffde4d", "#fff6a8", "#fffef7");
  const okGreen = R("#197a49", "#2cc471", "#85f7b4");

  // 5芒星のポリゴン生成
  function starPoly(cx, cy, rOut, rIn) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
      const r = (i & 1) === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  // 静的な青いフォルダ＋枝分かれUIパイプ＋下地カードを焼き込み
  function bakeStatic() {
    main.fill(0);

    // 二本の枝分かれコネクター（左フォルダ → 上下2つのしおりノード）
    part(() => {
      // 水平幹
      line(66, 82, 86, 82, pipeR[1], 6);
      line(66, 81, 86, 81, pipeR[2], 2);
      // 縦分岐
      line(86, 44, 86, 120, pipeR[1], 6);
      line(85, 44, 85, 120, pipeR[2], 2);
      // 上枝・下枝
      line(86, 44, 108, 44, pipeR[1], 6);
      line(86, 43, 108, 43, pipeR[2], 2);
      line(86, 120, 108, 120, pipeR[1], 6);
      line(86, 119, 108, 119, pipeR[2], 2);
      // 角丸ジョイントドット
      for (const [jx, jy] of [[86, 82], [86, 44], [86, 120]]) oval(jx, jy, 4.5, 4.5, pipeR[2]);
    }, outNavy, 2);

    // 上下の小さなカード台座（黄色い星しおりを載せるUIラベル枠）
    for (const cy of [44, 120]) {
      part(() => {
        roundRect(102, cy - 22, 146, cy + 22, 11, (x, y) => {
          const v = (y - (cy - 22)) / 44;
          return pick(cardR, clamp(0.88 - v * 0.42 - (x - 102) * 0.003, 0, 1), x, y, 0.45);
        });
        // 左端の色バーアクセント
        roundRect(105, cy - 14, 108, cy + 14, 1.5, folderR[2]);
      }, outNavy, 2);
    }

    // 左側の立体青いフォルダ記号
    part(() => {
      // 奥側タブ付きバックプレート
      roundRect(16, 49, 44, 65, 5, (x, y) => pick(folderR, 0.42 - (y - 49) * 0.015, x, y, 0.4));
      roundRect(16, 56, 70, 108, 7, (x, y) => pick(folderR, 0.34 - (y - 56) * 0.006, x, y, 0.4));
      // フォルダから少し覗く整理済みの白い書類タブ
      roundRect(22, 54, 64, 72, 3, (x, y) => pick(paperR, 0.85 - (y - 54) * 0.015, x, y, 0.35));
      for (let x = 27; x <= 56; x += 2) main[60 * N + x] = folderR[3];
      // 前面ポケットフラップ（艶グラデーション）
      roundRect(16, 65, 70, 112, 7, (x, y) => {
        const u = (x - 16) / 54, v = (y - 65) / 47;
        return pick(folderR, clamp(0.86 - v * 0.56 - u * 0.16, 0, 1), x, y, 0.55);
      });
      // 上縁の鋭いハイライト線
      for (let x = 22; x <= 64; x++) main[66 * N + x] = folderR[5];
    }, outNavy, 2);

    base.set(main);
  }
  bakeStatic();

  function drawStar(cx, cy, glowAmt, scale) {
    const rOut = 15 * scale;
    const rIn = 6.8 * scale;
    // 点灯時の小さなディザ光輪
    if (glowAmt > 0.15) {
      const outer = 20 * scale + glowAmt * 4;
      for (let y = Math.floor(cy - outer); y <= Math.ceil(cy + outer); y++) {
        for (let x = Math.floor(cx - outer); x <= Math.ceil(cx + outer); x++) {
          if (x < 8 || x > N - 9 || y < 8 || y > N - 9) continue;
          const d = Math.hypot(x - cx, y - cy);
          if (d > rOut * 0.7 && d <= outer && bayer(x, y) < (1 - d / outer) * glowAmt * 0.9) {
            if (main[y * N + x] === cardR[3] || main[y * N + x] === cardR[2] || main[y * N + x] === 0) {
              main[y * N + x] = starOnR[2];
            }
          }
        }
      }
    }
    const ramp = glowAmt > 0.2 ? starOnR : starOffR;
    part(() => {
      poly(starPoly(cx, cy, rOut, rIn), (x, y) => {
        const u = (x - cx) / rOut, v = (y - cy) / rOut;
        return pick(ramp, clamp(0.68 - v * 0.35 - u * 0.22 + glowAmt * 0.32, 0, 1), x, y, 0.4);
      });
      // 中央の光沢ハイライト
      oval(cx - 2, cy - 3, 2.6 * scale, 2.6 * scale, ramp[ramp.length - 1]);
    }, outGold, 1);

    // ぽんと明るく点灯する十字 sparkle
    if (glowAmt > 0.55) {
      const s = 4;
      for (const [ox, oy] of [[cx + 12, cy - 11], [cx - 12, cy + 10]]) {
        for (let i = -s; i <= s; i++) {
          if (ox + i >= 8 && ox + i <= N - 9) main[oy * N + ox + i] = starOnR[4];
          if (oy + i >= 8 && oy + i <= N - 9) main[(oy + i) * N + ox] = starOnR[4];
        }
      }
    }
  }

  function render(t) {
    main.set(base);

    // 枝を走る信号パルス（上枝→星1点灯→下枝→星2点灯→両方点灯で整理完了）
    // 0..8: 上枝パルス、8..18: 星1点灯、12..20: 下枝パルス、20..30: 星2点灯、28..35: 完了チェック
    if (t < 10) {
      const u = t / 10;
      const sx = u < 0.3 ? 66 + (u / 0.3) * 20 : u < 0.65 ? 86 : 86 + ((u - 0.65) / 0.35) * 18;
      const sy = u < 0.3 ? 82 : u < 0.65 ? 82 - ((u - 0.3) / 0.35) * 38 : 44;
      oval(sx, sy, 3.6, 3.6, starOnR[3]);
      px(sx, sy, starOnR[4]);
    }
    if (t >= 12 && t < 22) {
      const u = (t - 12) / 10;
      const sx = u < 0.3 ? 66 + (u / 0.3) * 20 : u < 0.65 ? 86 : 86 + ((u - 0.65) / 0.35) * 18;
      const sy = u < 0.3 ? 82 : u < 0.65 ? 82 + ((u - 0.3) / 0.35) * 38 : 120;
      oval(sx, sy, 3.6, 3.6, starOnR[3]);
      px(sx, sy, starOnR[4]);
    }

    // 1つ目（上）の黄色い星しおり
    const g1 = (t >= 8 && t <= 18) ? Math.sin(((t - 8) / 10) * Math.PI) : (t >= 28 ? 0.75 : 0);
    const sc1 = (t >= 8 && t <= 13) ? 1 + Math.sin(((t - 8) / 5) * Math.PI) * 0.14 : 1;
    drawStar(126, 44, g1, sc1);

    // 2つ目（下）の黄色い星しおり
    const g2 = (t >= 20 && t <= 30) ? Math.sin(((t - 20) / 10) * Math.PI) : (t >= 28 ? 0.75 : 0);
    const sc2 = (t >= 20 && t <= 25) ? 1 + Math.sin(((t - 20) / 5) * Math.PI) * 0.14 : 1;
    drawStar(126, 120, g2, sc2);

    // フォルダ正面の整理完了チェックマーク（両星点灯時に緑でぽんと輝く）
    const done = t >= 26 && t <= 35;
    if (done) {
      part(() => {
        oval(43, 89, 10.5, 10.5, (x, y) => pick(okGreen, 0.55 - (y - 89) * 0.04, x, y, 0.35));
        line(38, 89, 41, 93, rgb("#ffffff"), 2.5);
        line(41, 93, 49, 85, rgb("#ffffff"), 2.5);
      }, outNavy, 1);
    } else {
      // 通常時はフォルダ正面にすっきりした二行タブ線
      line(31, 86, 55, 86, folderR[4], 2);
      line(31, 92, 49, 92, folderR[4], 2);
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
return bookmark_folder_tree_ui_hi;
},
function(){
const bamboo_root_bank_step_hi = (() => {
  // 竹の根が組む段差の土手足場　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const layer = new Uint32Array(N * N);
  const lOcc = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.55) {
    const i = clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1);
    return ramp[i];
  }

  // 多段階カラーパレット
  const soil = ["#2f1512","#492017","#632b1c","#7c3821","#964827","#ad5a30","#c3703c","#d6894e"].map(hex);
  const moss = ["#1c3420","#284f29","#386c32","#4e8a3d","#6da84a","#90c35e","#b8da79"].map(hex);
  const rootC = ["#14332d","#1c4b40","#266655","#34826b","#469f81","#64ba96","#8cd3af","#bce8cd"].map(hex);
  const leafDry = ["#5b2d18","#7d411e","#a05b25","#bf782e","#d99842","#ebc069"].map(hex);
  const sasa = ["#16382c","#21543d","#2e724d","#41935d","#5fb46b","#88d07d","#b7e79a"].map(hex);
  const stone = ["#382f34","#50464b","#6a6063","#877d7d","#a59d99","#c4bdb5"].map(hex);
  const OUT_D = hex("#261214"), OUT_G = hex("#132824"), OUT_M = hex("#3a1b16");

  function setP(buf, occ, x, y, col) {
    x = x | 0; y = y | 0;
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8) return;
    const i = y * N + x;
    buf[i] = col;
    occ[i] = 1;
  }

  // 赤茶の土の段差足場（左上から右下へ2段のテラス構造）
  function topSurfaceY(x) {
    const stepT = clamp((x - 74) / 14, 0, 1);
    const smooth = stepT * stepT * (3 - 2 * stepT);
    const wob = Math.sin(x * 0.11) * 1.8 + (snoise(x * 0.08, 2.3) - 0.5) * 3.0;
    return 62 + smooth * 18 + wob;
  }
  function botSurfaceY(x) {
    const arch = Math.pow((x - 82) / 68, 2) * 14;
    const wob = (snoise(x * 0.09, 9.1) - 0.5) * 6.5;
    return 140 - arch + wob;
  }

  for (let y = 52; y <= 146; y++) {
    for (let x = 14; x <= 149; x++) {
      // 段差の左右の有機的シルエット
      const edgeW = (snoise(y * 0.09, 4.7) - 0.5) * 6;
      const lx = 19 + Math.max(0, (y - 98) * 0.16) + Math.max(0, (68 - y) * 0.35) + edgeW;
      const rx = 145 - Math.max(0, (y - 98) * 0.18) - Math.max(0, (82 - y) * 0.28) + edgeW * 0.7;
      if (x < lx || x > rx) continue;

      const ty = topSurfaceY(x);
      const by = botSurfaceY(x);
      // 上面の奥行き幅（擬似3Dの踏み面）
      const deckTop = ty - (16 - Math.abs(x - 82) * 0.09 + snoise(x * 0.07, 1.1) * 4);
      if (y < deckTop || y > by) continue;

      const idx = y * N + x;
      const grain = hash2(x, y);
      const macro = snoise(x * 0.09, y * 0.09);
      const mid = snoise(x * 0.24, y * 0.24);

      if (y < ty) {
        // 踏み面（上部テラス：湿った赤茶の土と苔、落ち葉の影）
        const tNorm = clamp((y - deckTop) / Math.max(1, ty - deckTop), 0, 1);
        const mossPatch = snoise(x * 0.08 + 5.2, y * 0.11 - 1.4);
        let c;
        if (mossPatch > 0.58 - (1 - tNorm) * 0.15) {
          const mv = 0.28 + (1 - tNorm) * 0.32 + (mid - 0.5) * 0.28 + (grain > 0.85 ? 0.14 : 0);
          c = pick(moss, mv, x, y, 0.5);
        } else {
          const sv = 0.45 + (1 - tNorm) * 0.26 + (mid - 0.5) * 0.24 + (grain - 0.5) * 0.12;
          c = pick(soil, sv, x, y, 0.5);
        }
        // 段の切り返し淵を明るく強調
        if (ty - y < 2.2) c = pick(soil, 0.78 + (grain - 0.5) * 0.1, x, y, 0.3);
        base[idx] = c;
        baseOcc[idx] = 1;
      } else {
        // 切り立った赤茶の土の側面（地層縞・小石・崩れ影）
        const depth = clamp((y - ty) / Math.max(1, by - ty), 0, 1);
        const strata = Math.sin((y + macro * 9 + x * 0.06) * 0.32) * 0.14;
        const cavity = snoise(x * 0.14 - 3.1, y * 0.17 + 2.2);
        let sv = 0.62 - depth * 0.42 + strata + (mid - 0.5) * 0.24 + (grain - 0.5) * 0.12;
        if (y - ty < 4.2) sv -= 0.20; // 段の縁直下の食い込み影
        if (cavity < 0.26) sv -= 0.20;
        if (x > 118) sv -= 0.16 * clamp((x - 118) / 28, 0, 1);
        if (x < 34) sv += 0.06;
        // 右側下段の縁の陰影
        if (Math.abs(x - 79) < 7 && y > 62 && y < 96) sv -= 0.15;
        base[idx] = pick(soil, sv, x, y, 0.6);
        baseOcc[idx] = 1;
      }
    }
  }

  // 土壁に埋まった小石を数個配置
  const pebbles = [[44, 96, 6, 4], [108, 114, 7, 4], [64, 126, 5, 3], [128, 102, 4, 3], [88, 92, 5, 3]];
  for (const [px, py, rx, ry] of pebbles) {
    for (let y = py - ry - 1; y <= py + ry + 1; y++) {
      for (let x = px - rx - 1; x <= px + rx + 1; x++) {
        const u = (x - px) / rx, v = (y - py) / ry;
        const d = u * u + v * v;
        if (d > 1.15) continue;
        const i = y * N + x;
        if (!baseOcc[i]) continue;
        if (d > 0.85) base[i] = OUT_M;
        else {
          const z = Math.sqrt(Math.max(0, 1 - d));
          const lit = clamp(0.25 + 0.72 * (-0.45 * u - 0.55 * v + 0.65 * z), 0, 1);
          base[i] = pick(stone, lit, x, y, 0.45);
        }
      }
    }
  }

  // 落ち葉（枯れた笹の葉）を土の段差上と根元に散らす
  function drawDryLeaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const bound = Math.ceil(len) + 3;
    for (let dy = -bound; dy <= bound; dy++) {
      for (let dx = -bound; dx <= bound; dx++) {
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > len) continue;
        const t = u / len;
        const w = wid * Math.pow(Math.max(0, 1 - t * t), 0.78);
        if (Math.abs(v) > w + 1) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const i = y * N + x;
        if (Math.abs(v) > w) {
          if (baseOcc[i]) base[i] = leafDry[0];
          continue;
        }
        const midLine = Math.abs(v) < 0.7 ? 0.14 : 0;
        const lv = clamp(0.45 - t * 0.18 - v / (wid + 0.5) * 0.25 + midLine + (hash2(x, y) - 0.5) * 0.12, 0, 1);
        setP(base, baseOcc, x, y, pick(leafDry, lv, x, y, 0.4));
      }
    }
  }
  drawDryLeaf(46, 56, -0.35, 11, 3.2);
  drawDryLeaf(112, 74, 0.42, 12, 3.2);
  drawDryLeaf(64, 62, 0.85, 8, 2.5);
  drawDryLeaf(128, 79, -0.25, 9, 2.6);
  drawDryLeaf(32, 132, 0.2, 9, 2.6);
  drawDryLeaf(96, 136, -0.38, 10, 2.7);

  // 土手をしっかりと抱き込む青い竹根（節とハイライト付きの太い管状ルート）
  function drawRoot(pts, rStart, rEnd, nodeSteps) {
    // 影を先に土へ落とす
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (s + f) / (pts.length - 1);
        const r = rStart + (rEnd - rStart) * g;
        const cx = x0 + (x1 - x0) * f, cy = y0 + (y1 - y0) * f;
        for (let oy = -Math.ceil(r); oy <= Math.ceil(r) + 2; oy++) {
          for (let ox = -Math.ceil(r); ox <= Math.ceil(r) + 2; ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= r + 0.6) {
              const sx = Math.round(cx + ox + 1), sy = Math.round(cy + oy + 2);
              if (sx >= 8 && sy >= 8 && sx < N - 8 && sy < N - 8) {
                const i = sy * N + sx;
                if (baseOcc[i]) base[i] = pick(soil, 0.14, sx, sy, 0.3);
              }
            }
          }
        }
      }
    }
    // 本体を上塗り描画
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const steps = Math.max(10, Math.ceil(len * 2.5));
      for (let k = 0; k <= steps; k++) {
        const f = k / steps;
        const g = (s + f) / (pts.length - 1);
        const baseR = rStart + (rEnd - rStart) * g;
        const nodePos = (g * nodeSteps) - Math.floor(g * nodeSteps);
        const isRing = Math.abs(nodePos - 0.5) < 0.08;
        const isRingEdge = Math.abs(nodePos - 0.5) < 0.16 && !isRing;
        const r = baseR + (isRing ? 1.15 : isRingEdge ? 0.35 : 0);
        const cx = x0 + dx * f, cy = y0 + dy * f;
        for (let t = -r - 1.2; t <= r + 1.2; t += 0.5) {
          const x = Math.round(cx + nx * t);
          const y = Math.round(cy + ny * t);
          if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
          const ad = Math.abs(t);
          if (ad > r + 0.45) {
            if (ad <= r + 1.15) setP(base, baseOcc, x, y, OUT_G);
            continue;
          }
          const u = t / Math.max(0.5, r);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // 光は左上から
          const lightDot = clamp(0.18 + 0.78 * (-nx * u * 0.65 - ny * u * 0.72 + z * 0.62), 0, 1);
          let v = lightDot;
          if (isRing) v = clamp(v - 0.34, 0, 1);
          else if (nodePos > 0.58 && nodePos < 0.67) v = clamp(v + 0.22, 0, 1);
          const fiber = Math.sin(u * 9 + hash2(x, y) * 0.6) * 0.04;
          setP(base, baseOcc, x, y, pick(rootC, v + fiber, x, y, 0.45));
        }
      }
    }
  }

  // 左から右の土段へ絡みつく太い青竹の根群
  drawRoot([[22, 68], [38, 60], [56, 63], [68, 76], [72, 102], [63, 126], [52, 141]], 6.2, 3.2, 4);
  drawRoot([[38, 60], [43, 84], [36, 108], [28, 126]], 5.0, 2.2, 3);
  drawRoot([[56, 63], [78, 74], [96, 80], [116, 84], [126, 104], [122, 128], [113, 140]], 5.8, 2.8, 5);
  drawRoot([[96, 80], [92, 106], [85, 124], [82, 139]], 4.4, 2.0, 3);
  drawRoot([[116, 84], [134, 88], [141, 108], [138, 125]], 4.1, 1.9, 3);
  drawRoot([[68, 76], [54, 96], [48, 114]], 3.6, 1.8, 2);

  // 根元の左側に生えた短い青竹の株（根から生える起点）
  drawRoot([[36, 64], [38, 54], [41, 46]], 5.6, 4.3, 1.6);
  drawRoot([[121, 82], [123, 72], [125, 62]], 4.6, 3.5, 1.4);

  // 静的土手ベースの選択的アウトライン（下は濃く、上は柔らかく）
  const baseFinal = new Uint32Array(base);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (baseOcc[i]) continue;
      if (baseOcc[i - 1] || baseOcc[i + 1] || baseOcc[i - N] || baseOcc[i + N]) {
        baseFinal[i] = y > 102 ? OUT_D : OUT_M;
      }
    }
  }
  // 下面を2px引き締め
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!baseFinal[i] && y > 108 && baseOcc[i - N] && !baseOcc[i + N]) baseFinal[i] = OUT_D;
    }
  }

  // 笹の葉と細枝を描く関数（毎フレーム風で揺らす）
  function drawBlade(x0, y0, ang, len, wid, bend) {
    const steps = Math.ceil(len * 2.2);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const curA = ang + bend * t * t;
      const d = t * len;
      const cx = x0 + Math.cos(ang + bend * t * 0.45) * d;
      const cy = y0 + Math.sin(ang + bend * t * 0.45) * d;
      const nx = -Math.sin(curA), ny = Math.cos(curA);
      const w = wid * Math.sin(Math.pow(t, 0.72) * Math.PI);
      for (let s = -w; s <= w; s += 0.5) {
        const x = Math.round(cx + nx * s);
        const y = Math.round(cy + ny * s);
        if (x < 8 || y < 8 || x > N - 9 || y > N - 9) continue;
        const vein = Math.abs(s) < 0.55;
        const side = s < 0 ? 0.16 : -0.14;
        const v = clamp(0.46 + (1 - t) * 0.14 + t * 0.18 + side + (vein ? 0.18 : 0), 0, 1);
        setP(layer, lOcc, x, y, pick(sasa, v, x, y, 0.35));
      }
    }
  }
  function drawTwig(x0, y0, x1, y1, bendX) {
    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const x = Math.round(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * bendX);
      const y = Math.round(y0 + (y1 - y0) * t);
      setP(layer, lOcc, x, y, sasa[2]);
      setP(layer, lOcc, x, y + 1, sasa[1]);
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const gust = Math.sin(ph) * 0.11 + Math.sin(ph * 2 + 0.6) * 0.04;
    const gust2 = Math.sin(ph - 0.8) * 0.13 + Math.sin(ph * 2 - 0.3) * 0.04;

    out.set(baseFinal);
    layer.fill(0);
    lOcc.fill(0);

    // 左側の竹の株から伸びる若い笹の枝と葉
    const sx1 = Math.round(41 + gust * 18), sy1 = 22;
    drawTwig(40, 48, sx1, sy1, -3 + gust * 8);
    drawBlade(40, 41, -2.15 + gust, 26, 4.4, -0.26 + gust * 0.5);
    drawBlade(41, 34, -0.58 + gust * 1.1, 31, 4.9, 0.34 + gust * 0.6);
    drawBlade(sx1, sy1 + 4, -1.62 + gust * 1.2, 19, 3.6, 0.18 + gust * 0.4);
    drawBlade(sx1 - 1, sy1 + 6, -2.42 + gust * 0.9, 25, 4.2, -0.32 + gust * 0.4);
    drawBlade(sx1 + 1, sy1 + 7, -0.18 + gust * 1.1, 29, 4.4, 0.38 + gust * 0.5);

    // 右側の段差縁からそよぐ小さな笹の葉
    const sx2 = Math.round(126 + gust2 * 16), sy2 = 38;
    drawTwig(124, 65, sx2, sy2, 2 + gust2 * 7);
    drawBlade(124, 57, -2.28 + gust2, 24, 4.1, -0.30 + gust2 * 0.5);
    drawBlade(125, 50, -0.45 + gust2 * 1.2, 24, 4.3, 0.36 + gust2 * 0.5);
    drawBlade(sx2, sy2 + 4, -1.38 + gust2 * 1.1, 20, 3.5, 0.24 + gust2 * 0.4);
    drawBlade(sx2 - 1, sy2 + 6, -2.02 + gust2, 22, 3.7, -0.22 + gust2 * 0.4);

    // 風に舞う小さな笹の葉片（1枚ループ）
    const driftT = (t / 36);
    const lx = 78 + Math.sin(ph * 1.0) * 14 + driftT * 18 - 9;
    const ly = 26 + ((driftT * 52) % 44);
    const lFade = Math.sin(driftT * Math.PI);
    if (lFade > 0.18) {
      drawBlade(lx, ly, 0.45 + Math.sin(ph * 2) * 0.55, 6 + lFade * 3, 1.8, 0.25);
    }

    // 動いている葉層にだけ選択的輪郭を付けて合成
    for (let y = 7; y < N - 7; y++) {
      for (let x = 7; x < N - 7; x++) {
        const i = y * N + x;
        if (lOcc[i]) {
          out[i] = layer[i];
        } else if (lOcc[i - 1] || lOcc[i + 1] || lOcc[i - N] || lOcc[i + N]) {
          out[i] = OUT_G;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_root_bank_step_hi;
},
function(){
const shell_game_three_cups_hi = (() => {
  // くるくる入れ替わる三連カップ　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.5) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  // 赤い艶ありカップ・黄金の玉・影
  const red = ["#420a14","#6b111d","#961822","#bf2428","#de3832","#f25c49","#ff8d72","#ffc9b5"].map(hex);
  const innerR = ["#23050a","#380911","#4e1019"].map(hex);
  const gold = ["#542908","#85450b","#b86910","#e3971b","#f9c333","#ffe466","#fff6bc"].map(hex);
  const cream = hex("#fff5ee");
  const OUT_R = hex("#2e070e");
  const OUT_G = hex("#452006");
  const SHADOW = hex("#281924");

  // カップ1個分のスプライトを事前生成（50×60）
  const CW = 48, CH = 56;
  const cupBuf = new Uint32Array(CW * CH);
  const cupOcc = new Uint8Array(CW * CH);

  for (let y = 4; y <= 50; y++) {
    const v = (y - 6) / 42; // 0=天面, 1=縁
    if (v < -0.05 || v > 1.08) continue;
    const hw = v < 0.08
      ? 11.5 * Math.sqrt(clamp(1 - Math.pow((0.08 - v) / 0.13, 2), 0, 1))
      : v > 0.88
        ? 19.6 + Math.sin(clamp((v - 0.88) / 0.16, 0, 1) * Math.PI) * 2.1
        : 11.2 + Math.pow(clamp((v - 0.06) / 0.84, 0, 1), 0.92) * 8.4;
    if (hw < 1) continue;
    for (let x = 2; x < CW - 2; x++) {
      const dx = x - CW / 2 + 0.5;
      if (Math.abs(dx) > hw) continue;
      const u = dx / Math.max(1, hw);
      const z = Math.sqrt(Math.max(0, 1 - u * u));
      const idx = y * CW + x;
      cupOcc[idx] = 1;

      // 天面の平らな丸み
      if (y < 11) {
        const ey = (y - 8) / 3.4;
        const val = 0.62 - ey * 0.18 - u * 0.22 + (Math.hypot(u + 0.25, ey + 0.2) < 0.35 ? 0.24 : 0);
        cupBuf[idx] = pick(red, val, x, y, 0.45);
        continue;
      }

      // 胴の旋盤リング溝と金帯
      const isGoldBand = y >= 39 && y <= 42;
      const groove = (y === 19 || y === 36) ? -0.18 : (y === 20 || y === 37) ? 0.10 : 0;
      const rimCurve = y >= 45 ? Math.cos((y - 47.5) / 3.5 * 1.1) * 0.16 - 0.06 : 0;
      // 左上からの主光＋右からの細い反射光
      const spec = Math.exp(-Math.pow((u + 0.38) / 0.18, 2)) * 0.34;
      const backRim = u > 0.72 ? (u - 0.72) * 0.55 : 0;
      const shade = clamp(0.18 + 0.56 * (-u * 0.48 + z * 0.64) + spec + groove + rimCurve + backRim - (v * 0.08), 0, 1);

      if (isGoldBand) {
        const gVal = clamp(0.22 + 0.68 * (-u * 0.35 + z * 0.68) + (Math.abs(u + 0.34) < 0.13 ? 0.32 : 0), 0, 1);
        cupBuf[idx] = pick(gold, gVal, x, y, 0.35);
      } else {
        cupBuf[idx] = pick(red, shade, x, y, 0.48);
        if (Math.abs(u + 0.42) < 0.09 && y >= 14 && y <= 35 && y % 2 === 0) {
          cupBuf[idx] = red[7];
        }
        if (Math.abs(u + 0.43) < 0.06 && y >= 16 && y <= 28) {
          cupBuf[idx] = cream;
        }
      }
    }
  }
  // カップ下端の楕円口（裏側を少し暗赤で見せる）
  for (let y = 47; y <= 51; y++) {
    const dy = (y - 48.5) / 2.8;
    const hw = 19.6 * Math.sqrt(Math.max(0, 1 - dy * dy));
    for (let x = Math.round(CW / 2 - hw); x <= Math.round(CW / 2 + hw); x++) {
      if (y > 49) {
        const u = (x - CW / 2) / 19.6;
        const idx = y * CW + x;
        cupBuf[idx] = pick(innerR, clamp(0.6 - Math.abs(u) * 0.4, 0, 1), x, y, 0.3);
        cupOcc[idx] = 1;
      }
    }
  }
  // 輪郭付け
  const cupSpr = new Uint32Array(CW * CH);
  for (let y = 1; y < CH - 1; y++) {
    for (let x = 1; x < CW - 1; x++) {
      const i = y * CW + x;
      if (cupOcc[i]) { cupSpr[i] = cupBuf[i]; continue; }
      if (cupOcc[i - 1] || cupOcc[i + 1] || cupOcc[i - CW] || cupOcc[i + CW]) {
        cupSpr[i] = OUT_R;
      }
    }
  }

  function easeInOut(x) {
    x = clamp(x, 0, 1);
    return x * x * (3 - 2 * x);
  }

  function drawShadow(cx, cy, rx, ry) {
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const q = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (q > 1) continue;
        // ディザ影（半透明を使わず市松密度で表現）
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 7 || y < 7 || x > N - 8 || y > N - 8) continue;
        if (q < 0.45 || ((x + y) & 1) === 0) out[y * N + x] = SHADOW;
      }
    }
  }

  function drawGoldBall(cx, cy, r) {
    const rad = Math.ceil(r) + 1;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const d = Math.hypot(dx, dy);
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 7 || y < 7 || x > N - 8 || y > N - 8) continue;
        if (d > r + 0.9) continue;
        if (d > r) { out[y * N + x] = OUT_G; continue; }
        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.18 + 0.85 * (-0.45 * u - 0.52 * v + 0.72 * z), 0, 1);
        out[y * N + x] = pick(gold, lit, x, y, 0.35);
        if (Math.hypot(u + 0.34, v + 0.36) < 0.24) out[y * N + x] = gold[6];
      }
    }
  }

  function drawCup(cx, cy, liftY, sheenShift) {
    const bx = Math.round(cx - CW / 2);
    const by = Math.round(cy - CH + 8 - liftY);
    for (let sy = 0; sy < CH; sy++) {
      const dy = by + sy;
      if (dy < 7 || dy > N - 8) continue;
      for (let sx = 0; sx < CW; sx++) {
        const c = cupSpr[sy * CW + sx];
        if (!c) continue;
        const dx = bx + sx;
        if (dx < 7 || dx > N - 8) continue;
        let col = c;
        // カップ移動に合わせて流れる光沢帯
        if (c !== OUT_R && sy >= 12 && sy <= 37 && c !== gold[3] && c !== gold[4] && c !== gold[5]) {
          const sxBand = Math.abs(sx - (16 + sheenShift * 14));
          if (sxBand < 2.2) col = red[6];
          if (sxBand < 0.9 && sy < 29) col = cream;
        }
        out[dy * N + dx] = col;
      }
    }
  }

  function drawSpark(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      if (cx + i >= 7 && cx + i <= N - 8) {
        out[cy * N + cx + i] = gold[6];
        if (Math.abs(i) < r * 0.5 && cy > 8) { out[(cy - 1) * N + cx + i] = gold[5]; out[(cy + 1) * N + cx + i] = gold[4]; }
      }
      if (cy + i >= 7 && cy + i <= N - 8) {
        out[(cy + i) * N + cx] = gold[6];
      }
    }
  }

  // スロットX座標（左・中・右）
  const SLOT = [37, 82, 127];
  const BASE_Y = 112;

  return function(frame = 0) {
    out.fill(0);
    const t = ((Math.floor(frame) % 36) + 36) % 36;

    // 0-7: 中央カップをふわっと持ち上げて黄金の玉をちら見せ
    // 8-16: 中央 ↔ 左 を軽快に交差
    // 17-25: 左 ↔ 右 を大きく交差
    // 26-35: 右 ↔ 中央 を交差して定位置へ戻る
    let cups = [
      { id: 0, x: SLOT[0], z: 0, lift: 0 },
      { id: 1, x: SLOT[1], z: 0, lift: 0 },
      { id: 2, x: SLOT[2], z: 0, lift: 0 }
    ];
    let ballX = SLOT[1], ballY = BASE_Y - 1, showBall = false;

    if (t <= 8) {
      const p = t <= 4 ? easeInOut(t / 4) : easeInOut((8 - t) / 4);
      cups[1].lift = p * 32;
      showBall = p > 0.08;
      ballX = SLOT[1];
      ballY = BASE_Y + 2;
      cups[0].z = -2;
      cups[2].z = -2;
      cups[1].z = 4;
    } else if (t <= 16) {
      const u = easeInOut((t - 8) / 8);
      const s = Math.sin(u * Math.PI);
      cups[0].x = SLOT[0] + (SLOT[1] - SLOT[0]) * u;
      cups[0].z = -s * 14;
      cups[1].x = SLOT[1] + (SLOT[0] - SLOT[1]) * u;
      cups[1].z = s * 14;
      cups[2].x = SLOT[2];
      // 動きの途中で玉が一瞬隙間から覗く
      ballX = cups[1].x;
      ballY = BASE_Y + 2;
      showBall = s > 0.55;
      cups[1].lift = s > 0.55 ? (s - 0.55) * 20 : 0;
    } else if (t <= 26) {
      const u = easeInOut((t - 16) / 10);
      const s = Math.sin(u * Math.PI);
      cups[1].x = SLOT[0] + (SLOT[2] - SLOT[0]) * u;
      cups[1].z = s * 18;
      cups[2].x = SLOT[2] + (SLOT[0] - SLOT[2]) * u;
      cups[2].z = -s * 18;
      cups[0].x = SLOT[1];
      cups[0].z = -4;
      ballX = cups[1].x;
      ballY = BASE_Y + 2;
      showBall = false;
    } else {
      const u = easeInOut((t - 26) / 10);
      const s = Math.sin(u * Math.PI);
      cups[1].x = SLOT[2] + (SLOT[1] - SLOT[2]) * u;
      cups[1].z = s * 14;
      cups[0].x = SLOT[1] + (SLOT[0] - SLOT[1]) * u;
      cups[0].z = -s * 14;
      cups[2].x = SLOT[0] + (SLOT[2] - SLOT[0]) * u;
      cups[2].z = -20 * s;
      // 最後にちらっと玉が見えて着地
      ballX = cups[1].x;
      ballY = BASE_Y + 2;
      showBall = t >= 31 && t <= 35;
      if (showBall) cups[1].lift = Math.sin(((t - 30.5) / 5.5) * Math.PI) * 18;
    }

    // 奥のカップから順に影・玉・本体を描画
    const items = [];
    for (const c of cups) {
      const cy = BASE_Y + c.z * 0.72;
      const shR = Math.round(clamp(20 - c.lift * 0.18, 12, 21));
      drawShadow(c.x, cy + 5, shR, 5);
      items.push({ z: c.z, x: c.x, y: cy, lift: c.lift, id: c.id });
    }
    items.sort((a, b) => a.z - b.z);

    if (showBall) {
      drawGoldBall(ballX, ballY - 2, 10.5);
    }

    for (const it of items) {
      const sheen = (it.x - 37) / 90;
      drawCup(it.x, it.y, it.lift, sheen);
    }

    // 見せ場で玉の上にキラキラ星
    if (t >= 2 && t <= 6) {
      drawSpark(ballX + 12, ballY - 14, (1 - Math.abs(t - 4) / 2.5) * 8);
      drawSpark(ballX - 11, ballY - 9, (1 - Math.abs(t - 4) / 2.5) * 5);
    } else if (t >= 32 && t <= 34) {
      drawSpark(ballX + 13, ballY - 10, 5);
    }

    // カップの移動軌跡の軽い白い残像ライン
    if (t >= 10 && t <= 14) {
      for (let x = 44; x <= 68; x += 4) out[92 * N + x] = red[6];
    } else if (t >= 19 && t <= 23) {
      for (let x = 62; x <= 102; x += 5) out[76 * N + x] = gold[5];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shell_game_three_cups_hi;
},
function(){
const wooden_beak_clacker_toy_hi = (() => {
  // くちばし鳴る木製パチパチ鳥玩具　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function pick(ramp, v, x, y, amt = 0.5) {
    return ramp[clamp(Math.floor(v * ramp.length + dither(x, y) * amt), 0, ramp.length - 1)];
  }

  const green = ["#123b26","#1b5c34","#297f42","#41a351","#65c466","#93df84","#c9f3b1"].map(hex);
  const wood = ["#5c2912","#823f1c","#ab5a28","#cf7a38","#ea9d4e","#f7c171","#fde0a3"].map(hex);
  const beakTop = ["#691f10","#9e2f16","#cf461d","#ee6828","#ff9138","#ffbc59","#ffe291"].map(hex);
  const beakBot = ["#571a10","#872816","#b53c1e","#d65728","#ed7a38","#fba656"].map(hex);
  const brass = ["#4f330d","#805614","#b58122","#dfb03a","#f7d668","#fff1aa"].map(hex);
  const noteC = ["#9e2038","#d93a4d","#ff6b6b","#ffb199"].map(hex);
  const eyeD = hex("#1b131d"), eyeW = hex("#fffefa");
  const cheek = hex("#ff8896"), mouthD = hex("#3e0f14");
  const OUT_G = hex("#10261a"), OUT_W = hex("#3d180e"), OUT_N = hex("#591224");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(x, y, c) {
    x = (x + 0.5) | 0; y = (y + 0.5) | 0;
    if (x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    const i = y * N + x;
    layer[i] = c; occ[i] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function flushPart(edgeCol) {
    if (bx1 < bx0) return;
    const yA = by0 - 1, yB = by1 + 1, xA = bx0 - 1, xB = bx1 + 1;
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (occ[i]) out[i] = layer[i];
        else if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) out[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) {
      const s = y * N + bx0, e = y * N + bx1 + 1;
      layer.fill(0, s, e); occ.fill(0, s, e);
    }
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // 回転矩形（柄・木製くちばし板）を描画
  function drawSeg(x0, y0, x1, y1, r0, r1, ramp, woodGrain = false, innerEdge = 0) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const minX = Math.max(8, Math.floor(Math.min(x0, x1) - Math.max(r0, r1) - 2));
    const maxX = Math.min(N - 9, Math.ceil(Math.max(x0, x1) + Math.max(r0, r1) + 2));
    const minY = Math.max(8, Math.floor(Math.min(y0, y1) - Math.max(r0, r1) - 2));
    const maxY = Math.min(N - 9, Math.ceil(Math.max(y0, y1) + Math.max(r0, r1) + 2));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const px = x - x0, py = y - y0;
        const along = (px * dx + py * dy) / len;
        if (along < -r0 * 0.7 || along > len + r1 * 0.7) continue;
        const t = clamp(along / len, 0, 1);
        const r = r0 + (r1 - r0) * t;
        const perp = px * nx + py * ny;
        if (Math.abs(perp) > r) continue;
        if (along < 0 && Math.hypot(along, perp) > r0 * 0.9) continue;
        if (along > len && Math.hypot(along - len, perp) > r1 * 0.9) continue;
        const u = perp / Math.max(1, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let v = clamp(0.24 + 0.72 * (-u * 0.56 + z * 0.62) + (t - 0.5) * 0.08, 0, 1);
        if (woodGrain) {
          v += Math.sin(perp * 1.45 + Math.sin(along * 0.14) * 1.8) * 0.09;
          v += (hash2(x, y) - 0.5) * 0.05;
        }
        if (innerEdge !== 0 && ((innerEdge > 0 && u > 0.66) || (innerEdge < 0 && u < -0.66))) {
          setP(x, y, mouthD);
        } else {
          setP(x, y, pick(ramp, v, x, y, 0.42));
        }
      }
    }
  }

  // 三角形のくちばし半片（木目の彫刻感）
  function drawBeakHalf(px, py, ang, len, baseH, isUpper, ramp) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const minX = Math.max(8, Math.floor(px - len - 4)), maxX = Math.min(N - 9, Math.ceil(px + len + 4));
    const minY = Math.max(8, Math.floor(py - len - 4)), maxY = Math.min(N - 9, Math.ceil(py + len + 4));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const u = (x - px) * ca + (y - py) * sa;
        const v = -(x - px) * sa + (y - py) * ca;
        if (u < -4 || u > len) continue;
        const t = clamp(u / len, 0, 1);
        const outerEdge = (isUpper ? -1 : 1) * baseH * Math.pow(1 - t, 0.78);
        const innerEdge = (isUpper ? 1 : -1) * (1 - t) * 2.5;
        const lo = Math.min(outerEdge, innerEdge), hi = Math.max(outerEdge, innerEdge);
        if (v < lo || v > hi) continue;
        const hNorm = clamp((v - lo) / Math.max(1, hi - lo), 0, 1);
        const sideShade = isUpper ? (1 - hNorm) : hNorm * 0.65;
        const grain = Math.sin((v * 0.8 + Math.sin(u * 0.14) * 1.6)) * 0.08;
        let lum = 0.22 + sideShade * 0.65 + (1 - t) * 0.12 + grain;
        if (isUpper && v > hi - 2.4 && t < 0.82) { setP(x, y, mouthD); continue; }
        if (!isUpper && v < lo + 2.4 && t < 0.82) { setP(x, y, mouthD); continue; }
        if (isUpper && hNorm < 0.22) lum += 0.18;
        setP(x, y, pick(ramp, lum, x, y, 0.42));
      }
    }
  }

  function drawDisc(cx, cy, r, ramp) {
    const rr = Math.ceil(r) + 1;
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const u = dx / r, v = dy / r;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const lit = clamp(0.18 + 0.82 * (-0.42 * u - 0.56 * v + 0.70 * z), 0, 1);
        setP(cx + dx, cy + dy, pick(ramp, lit, Math.round(cx + dx), Math.round(cy + dy), 0.42));
      }
    }
  }

  // 音符（♪）描画
  function drawNote(cx, cy, scale, colRamp, doubleNote = false) {
    if (scale < 0.35) return;
    const hr = 5 * scale;
    const sh = 17 * scale;
    const bx = Math.round(cx), by = Math.round(cy);
    drawDisc(bx, by, hr, colRamp);
    for (let i = 0; i <= Math.ceil(sh); i++) {
      setP(bx + hr - 1, by - i, colRamp[1]);
      setP(bx + hr, by - i, colRamp[0]);
    }
    if (!doubleNote) {
      for (let i = 0; i < Math.ceil(7 * scale); i++) {
        const fx = bx + hr + i * 0.9;
        const fy = by - sh + i * 0.75;
        setP(fx, fy, colRamp[2]);
        setP(fx, fy + 1, colRamp[1]);
      }
    } else {
      const dx = Math.round(13 * scale);
      drawDisc(bx + dx, by - 3, hr * 0.92, colRamp);
      for (let i = 0; i <= Math.ceil(sh); i++) {
        setP(bx + dx + hr - 1, by - 3 - i, colRamp[1]);
        setP(bx + dx + hr, by - 3 - i, colRamp[0]);
      }
      for (let i = 0; i <= dx; i++) {
        const fy = by - sh - Math.round((i / dx) * 3);
        setP(bx + hr + i, fy, colRamp[2]);
        setP(bx + hr + i, fy + 1, colRamp[1]);
        setP(bx + hr + i, fy + 2, colRamp[0]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    layer.fill(0); occ.fill(0);
    const t = ((Math.floor(frame) % 32) + 32) % 32;

    // 2回パチン・パチンとリズミカルに開閉するくちばし
    let open = 0;
    let snap = 0;
    let bounce = 0;
    if (t < 6) open = t / 6;
    else if (t < 9) open = 1 - (t - 6) / 3;
    else if (t === 9 || t === 10) { open = 0; snap = t === 9 ? 1 : 0.6; bounce = 2.5; }
    else if (t >= 14 && t < 20) open = (t - 14) / 6;
    else if (t >= 20 && t < 23) open = 1 - (t - 20) / 3;
    else if (t === 23 || t === 24) { open = 0; snap = t === 23 ? 1 : 0.6; bounce = 3.0; }
    else bounce = Math.sin((t / 32) * Math.PI * 2) * 1.2;

    const headX = 74, headY = Math.round(80 + bounce * 0.6);

    // 1. 明るい緑の木製ハンドル（左下から頭部へ斜めに伸びる）
    drawSeg(30, 134 + Math.round(bounce * 0.3), headX - 6, headY + 12, 8.2, 6.0, green, true);
    drawDisc(29, 135 + Math.round(bounce * 0.3), 7.8, green);
    drawSeg(headX - 18, headY + 25, headX - 11, headY + 18, 7.0, 7.0, brass, false);
    flushPart(OUT_G);

    // 2. 下くちばし・上くちばし（蝶番からパチンと開閉）
    const baseAng = -0.18;
    const upperAng = baseAng - 0.05 - open * 0.56;
    const lowerAng = baseAng + 0.05 + open * 0.44;
    const pivotX = headX + 8, pivotY = headY + 2;
    drawBeakHalf(pivotX, pivotY, lowerAng, 58, 17, false, beakBot);
    drawBeakHalf(pivotX, pivotY, upperAng, 62, 20, true, beakTop);
    flushPart(OUT_W);

    // 3. 鳥の頭・とさか・目・木製リベット蝶番
    drawBeakHalf(headX - 4, headY - 19, -2.0 + open * 0.15, 22, 9, true, beakTop);
    drawBeakHalf(headX + 5, headY - 17, -1.35 + open * 0.1, 18, 7, true, green);
    drawDisc(headX, headY, 24, green);
    // お腹・頬の明るい木肌パッチ
    drawDisc(headX + 3, headY + 4, 12, wood);
    // 真鍮の蝶番ピン
    drawDisc(pivotX, pivotY, 4.5, brass);
    // ほっぺの赤み
    for (let dy = -3; dy <= 3; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx / 16 + dy * dy / 9 <= 1) setP(headX - 3 + dx, headY + 8 + dy, cheek);
    }
    // くりっとした丸い目
    drawDisc(headX + 3, headY - 7, 6.2, [eyeD, eyeD, hex("#2d2230")]);
    drawDisc(headX + 1, headY - 9, 2.1, [eyeW, eyeW]);
    setP(headX + 5, headY - 5, eyeW);
    flushPart(OUT_G);

    // 4. パチン！の衝撃線（くちばし先端）
    if (snap > 0) {
      const tipX = 136, tipY = 69;
      const len = 7 + snap * 5;
      for (const [dx, dy] of [[1, -0.5], [1, 0.45], [0.55, -1], [0.45, 1]]) {
        for (let i = 3; i <= len; i++) {
          setP(tipX + dx * i, tipY + dy * i, beakTop[6]);
          setP(tipX + dx * i, tipY + dy * i + 1, brass[4]);
        }
      }
      flushPart(OUT_W);
    }

    // 5. 跳ねる小さな音符♪（パチン後に上昇）
    if (t >= 9 && t <= 22) {
      const p = (t - 9) / 13;
      const sc = Math.sin(p * Math.PI) * 1.05;
      drawNote(122 + p * 14, 52 - Math.sin(p * Math.PI * 0.9) * 28, sc, noteC, false);
      flushPart(OUT_N);
    }
    if (t >= 22 || t <= 3) {
      const q = t >= 22 ? (t - 22) / 13 : (t + 10) / 13;
      const sc = Math.sin(q * Math.PI) * 0.98;
      drawNote(108 + q * 18, 48 - Math.sin(q * Math.PI * 0.9) * 27, sc, noteC, true);
      flushPart(OUT_N);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_beak_clacker_toy_hi;
}
]);
