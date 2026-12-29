window.pixelBatch("7181-16bit",[
function(){
const crystal_ice_cave_glow_16bit = (() => {
  // 青い氷が透き通る氷河洞窟内　12fps・48コマ
  const N = 68;
  const K = "#141830";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const ICE = [
    "#0f1c47", "#183070", "#224a9c", "#326ec9",
    "#4d96e8", "#75bcf5", "#a3dcff", "#d4f2ff", "#f2fcff"
  ].map(rgb);
  const GLOW_C = rgb("#e6faff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.5) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    px(x, y, CW);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? ICE[6] : CW;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function twinkle(f, at, x, y, maxR = 2) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, maxR, maxR, 2, 1, 0, 0][t]);
  }

  function inArch(x, y) {
    // 背景を透明外周付きアーチ形ジオラマとして綺麗に収める
    const cx = 34, baseY = 58;
    if (y > baseY) return false;
    if (y >= 34) {
      const taper = (y - 34) / 24;
      const hw = 27 - Math.pow(taper, 3) * 3.5;
      return Math.abs(x - cx) <= hw;
    }
    const u = (x - cx) / 27, v = (y - 34) / 25;
    return u * u + v * v <= 1;
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);
    const cx = 34, cy = 37;

    part(() => {
      for (let y = 8; y <= 59; y++) {
        for (let x = 6; x <= 62; x++) {
          if (!inArch(x, y)) continue;
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy * 1.15);

          // 奥の光の出口から手前へ連なる滑らかな氷のアーチ層
          if (y >= 46) {
            // 透き通る氷の床（奥の淡い光を縦に映し出す）
            const fDist = (y - 46) / 13;
            const ref = Math.exp(-Math.pow(dx / (8 + fDist * 10), 2));
            const ripple = Math.sin(y * 1.1 - t * 2) * 0.08;
            const wave = Math.sin(fDist * 5 - t) * 0.06;
            const l = 0.25 + ref * (0.58 + pulse * 0.14) - fDist * 0.26 + ripple + wave;
            px(x, y, pick(ICE, Math.max(0.05, Math.min(0.99, l)), x, y, 0.45));
            continue;
          }

          // 同心円状の氷のアーチ肋骨（深遠な群青から淡い水色へ）
          const norm = dist / 28;
          const waveGlow = Math.sin(norm * 10 - t * 2) * 0.09;
          const rib = Math.sin(norm * 22) * 0.08;
          // 結晶のファセットの揺らぎ
          const facet = Math.sin(Math.atan2(dy, dx) * 9 + norm * 3) * 0.06;
          // 奥の洞窟口（光が差し込む中心）
          if (dist < 7.8) {
            const cL = 0.86 + (1 - dist / 7.8) * 0.18 + pulse * 0.08;
            px(x, y, cL > 0.96 ? CW : cL > 0.86 ? GLOW_C : ICE[7]);
            continue;
          }
          const l = (1 - Math.min(1, norm * 0.98)) * 0.82 + 0.08 + rib + facet + waveGlow + (1 - norm) * pulse * 0.15;
          px(x, y, pick(ICE, Math.max(0.03, Math.min(0.98, l)), x, y, 0.52));
        }
      }

      // アーチ天井から垂れ下がる透明感ある氷柱（つらら）
      const icicles = [
        [15, 22, 9], [20, 17, 7], [26, 13, 6], [33, 12, 8],
        [41, 13, 6], [47, 17, 8], [52, 22, 7]
      ];
      for (const [ix, iy, len] of icicles) {
        for (let k = 0; k < len; k++) {
          const w = Math.max(0, 1 - k / len) * 2.1;
          for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
            if (Math.abs(dx) <= w) {
              px(ix + dx, iy + k, dx < 0 ? ICE[7] : dx === 0 ? ICE[5] : ICE[1]);
            }
          }
        }
        px(ix, iy + len - 1, CW);
      }

      // 手前左右の結晶氷塊（立体的な奥行きフレーム）
      const crystals = [
        [[11, 56], [15, 44], [20, 56]],
        [[18, 57], [22, 48], [26, 57]],
        [[43, 57], [48, 46], [53, 57]],
        [[49, 56], [54, 42], [58, 56]]
      ];
      for (let ci = 0; ci < crystals.length; ci++) {
        const tri = crystals[ci];
        const [a, b, c] = tri;
        for (let y = b[1]; y <= a[1]; y++) {
          const u = (y - b[1]) / (a[1] - b[1]);
          const xL = Math.round(b[0] + (a[0] - b[0]) * u);
          const xR = Math.round(b[0] + (c[0] - b[0]) * u);
          for (let x = xL; x <= xR; x++) {
            px(x, y, x < b[0] ? ICE[4] : x === b[0] ? ICE[6] : ICE[2]);
          }
        }
        line(b[0], b[1], b[0] - 1, b[1] + 5, CW);
      }

      // 奥から斜めに差す淡い氷光の筋
      const rayOff = Math.round(Math.sin(t) * 2);
      for (let k = 0; k < 15; k++) {
        const u = k / 15;
        const rx = cx - 4 + rayOff + u * 11;
        const ry = cy + u * 15;
        if (inArch(rx, ry) && k % 2 === 0) px(rx, ry, u < 0.45 ? CW : ICE[7]);
      }

      // 床の反射光きらめき筋
      const refY = 50 + Math.round(Math.sin(t) * 1.5);
      line(29, refY, 39, refY, ICE[7]);
      line(31, refY + 4, 37, refY + 4, ICE[6]);
      px(34, 48, CW);

      // 外周アーチの光沢ハイライト
      for (let a = 0; a <= 18; a++) {
        const ang = Math.PI * 1.1 + (a / 18) * Math.PI * 0.8;
        const hx = cx + Math.cos(ang) * 24.5;
        const hy = 34 + Math.sin(ang) * 22.5;
        px(hx, hy, ICE[5]);
      }

      // 奥から漂い昇る淡い光の粒
      for (let i = 0; i < 3; i++) {
        const phase = ((f + i * 16) % 48) / 48;
        const mx = Math.round(cx + Math.sin(phase * Math.PI * 2 + i * 2) * 5);
        const my = Math.round(45 - phase * 19);
        if (inArch(mx, my)) px(mx, my, phase > 0.75 ? ICE[6] : CW);
      }
    }, CK);

    // 氷壁を順番に照らす結晶きらめき
    twinkle(f, 2, 19, 26, 2);
    twinkle(f, 12, 46, 24, 2);
    twinkle(f, 22, 34, 19, 2);
    twinkle(f, 32, 24, 39, 2);
    twinkle(f, 40, 48, 41, 2);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_ice_cave_glow_16bit;
},
function(){
const giant_bubble_hoop_play_16bit = (() => {
  // 大輪で作る巨大シャボン玉遊び　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CE = rgb("#3a2b6e");
  const CW = rgb("#ffffff");
  const WAND = ["#163366", "#2354a3", "#3a81d9", "#6fb8f5", "#b8e3ff"].map(rgb);
  const CORE = ["#b8e0fa", "#d4edfc", "#ebf8ff", "#f7fcff"].map(rgb);
  const RAINBOW = ["#52e0eb", "#6df2b0", "#ffe861", "#ff87ab", "#b27cf5"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function miniBubble(cx, cy, r, t, phase) {
    part(() => {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const u = (x - cx) / r, v = (y - cy) / r;
          const d = Math.hypot(u, v);
          if (d > 1) continue;
          if (d > 0.72) {
            const idx = Math.floor((((Math.atan2(v, u) + t + phase) / (Math.PI * 2)) % 1 + 1) % 1 * RAINBOW.length);
            px(x, y, RAINBOW[idx]);
          } else {
            px(x, y, CORE[2]);
          }
        }
      }
      px(cx - r * 0.4, cy - r * 0.4, CW);
    }, CE);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const wobbleX = Math.sin(t * 2) * 1.6;
    const wobbleY = Math.cos(t * 2) * 1.4;
    const floatY = Math.sin(t) * 1.8;

    // 巨大シャボン玉（右上にぷかぷか膨らみ七色の光沢がぐるりと流れる）
    const bx = 40 + Math.cos(t) * 0.8;
    const by = 27 + floatY;
    const rx = 18.5 + wobbleX;
    const ry = 16.5 + wobbleY;

    part(() => {
      // 輪っか棒の奥に繋がる首筋
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const nx = 22 + (bx - 22) * u * 0.55;
        const ny = 42 + (by - 42) * u * 0.55;
        oval(nx, ny, 7.5 + u * 5, 5.5 + u * 4, CORE[1]);
      }
      // 巨大シャボン玉本体（不透明カラーで透明感と虹の帯を表現）
      for (let y = Math.floor(by - ry - 1); y <= Math.ceil(by + ry + 1); y++) {
        for (let x = Math.floor(bx - rx - 1); x <= Math.ceil(bx + rx + 1); x++) {
          const u = (x - bx) / rx, v = (y - by) / ry;
          const r2 = u * u + v * v;
          if (r2 > 1) continue;
          const r = Math.sqrt(r2);
          const ang = Math.atan2(v, u);
          // 表面をぐるりと流れる七色シャボン膜バンド
          const flow = ((ang + t + r * 2.1) / (Math.PI * 2) * 2 % 1 + 1) % 1;
          if (r > 0.68) {
            const ri = Math.floor(flow * RAINBOW.length) % RAINBOW.length;
            px(x, y, RAINBOW[ri]);
          } else {
            // 中央の透き通った淡い水色＋流れる斜め虹の筋
            const band = Math.sin(u * 2.6 + v * 2.2 - t * 2);
            if (band > 0.68) {
              const ri = Math.floor((((u - v) * 0.7 + t / (Math.PI * 2)) % 1 + 1) % 1 * RAINBOW.length);
              px(x, y, RAINBOW[ri]);
            } else {
              px(x, y, r > 0.45 ? CORE[1] : r > 0.2 ? CORE[2] : CORE[3]);
            }
          }
        }
      }
      // 左上の大きなツヤ白い弧
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.92 + (i / 14) * Math.PI * 0.48;
        const hx = bx + Math.cos(a) * (rx * 0.72);
        const hy = by + Math.sin(a) * (ry * 0.72);
        oval(hx, hy, i > 3 && i < 11 ? 1.5 : 1, i > 3 && i < 11 ? 1.5 : 1, CW);
      }
      // 左上脇の小さな白ハイライト粒
      oval(bx - rx * 0.28, by - ry * 0.68, 2.0, 1.3, CW);
      // 右下の反射ハイライト弧
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI * 0.1 + (i / 6) * Math.PI * 0.28;
        px(bx + Math.cos(a) * (rx * 0.76), by + Math.sin(a) * (ry * 0.76), CW);
      }
    }, CE);

    // 青い大きな輪っか棒（手前左下）
    part(() => {
      // 持ち手（溝付きグリップ）
      line(10, 58, 20, 48, WAND[1], 3);
      line(9, 57, 19, 47, WAND[3], 1);
      oval(9, 58, 2.2, 2.2, WAND[0]);
      px(8, 57, WAND[4]);
      for (let k = 0; k < 3; k++) px(12 + k * 2, 55 - k * 2, WAND[0]);

      // 大きな青い楕円フープ
      const hx = 24, hy = 39, hrx = 6.2, hry = 10.6;
      const tilt = -0.35;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
        const wx = hx + lx * ct - ly * st;
        const wy = hy + lx * st + ly * ct;
        const col = ly < -4 ? WAND[4] : lx < 0 ? WAND[3] : lx > 2 ? WAND[1] : WAND[2];
        oval(wx, wy, 1.9, 1.9, col);
      }
      // 輪っか左上の光沢
      for (let i = 18; i < 30; i++) {
        const a = (i / 48) * Math.PI * 2;
        const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
        px(hx + lx * ct - ly * st, hy + lx * st + ly * ct, CW);
      }
    }, CK);

    // ぷかぷか浮く小さなシャボン玉2個
    miniBubble(13, 19 + Math.sin(t + 1.2) * 2.2, 4.3, t, 1.0);
    miniBubble(52, 50 + Math.cos(t + 0.5) * 2.0, 3.6, -t, 2.4);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giant_bubble_hoop_play_16bit;
},
function(){
const wooden_lint_comb_sweater_16bit = (() => {
  // 毛玉を梳かす小さな木製ニットくし　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const KNIT = ["#223d59", "#31587d", "#4778a6", "#6da0cc", "#9cc7eb"].map(rgb);
  const WOOD = ["#472515", "#6e3c20", "#9c5b33", "#c9824d", "#e8b07a"].map(rgb);
  const BRASS = ["#573d12", "#8c651c", "#c7972e", "#ebd059", "#fff5a8"].map(rgb);
  const LINT = ["#ccd6e6", "#ebf1fa", "#ffffff"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function roundRect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy <= r * r) px(x + i, y + j, typeof fn === "function" ? fn(i, j, w, h) : fn);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function puff(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r * 0.85, LINT[1]);
      oval(cx - 0.5, cy - 0.4, Math.max(0.8, r * 0.55), Math.max(0.6, r * 0.48), CW);
      px(cx + 0.6, cy + 0.6, LINT[0]);
    }, CK);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const sweepX = Math.sin(t) * 4.2;
    const sweepY = Math.abs(Math.sin(t)) * 1.0;
    const shineU = ((f % 24) / 24);

    // 下に敷かれたふんわり編み目のニットセーター布片
    part(() => {
      roundRect(10, 40, 48, 16, 6, (i, j) => {
        if (j >= 13) return KNIT[0];
        const rib = ((i % 6) < 3) ? 1 : 0;
        const vPat = ((i + j) % 4 === 0) ? 1 : ((i - j + 60) % 4 === 0) ? -1 : 0;
        const idx = 2 + (rib ? 0 : -1) + (vPat > 0 && j < 11 ? 1 : vPat < 0 ? -1 : 0) + (j < 3 ? 1 : 0);
        return KNIT[Math.max(0, Math.min(4, idx))];
      });
      for (let x = 16; x <= 51; x += 2) px(x, 41, KNIT[4]);
    }, CK);

    // 布の上にまだ残っている小さな白い毛玉
    puff(17, 46, 1.8);
    puff(49, 47, 1.6);

    // 木製ニットくし（握りやすいカーブ柄＋スリムな真鍮メッシュ刃）
    const cx = 34 + sweepX;
    const cy = 28 + sweepY;
    part(() => {
      // 優雅にくびれた丸みのある茶色の木柄
      for (let y = -13; y <= 3; y++) {
        const u = (y + 13) / 16;
        // 上はぷっくり丸く、首元で軽くくびれる可愛い木具シルエット
        const hw = u < 0.55
          ? 16.5 * Math.sin(Math.pow(u / 0.55, 0.72) * Math.PI * 0.5)
          : 16.5 - (u - 0.55) * 11;
        for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
          if (Math.abs(x) > hw) continue;
          const grain = Math.sin(y * 0.9 + Math.sin(x * 0.25) * 1.2) * 0.1;
          const l = 0.78 - u * 0.55 - (x / 20) * 0.14 + grain;
          const idx = Math.floor(l * WOOD.length);
          px(cx + x, cy + y, WOOD[Math.max(0, Math.min(WOOD.length - 1, idx))]);
        }
      }
      // 木柄の上部ツヤ曲線
      for (let x = -8; x <= 6; x++) {
        px(cx + x, cy - 10 + Math.abs(x) * 0.15, x < 0 ? WOOD[4] : WOOD[3]);
      }
      // 吊り紐用の小さな丸穴
      oval(cx + 9.5, cy - 5, 1.8, 1.8, KNIT[0]);
      px(cx + 9.5, cy - 6, WOOD[0]);
      // 金属リベット留め具2つ
      for (const rx of [-7, 7]) {
        oval(cx + rx, cy + 1, 1.3, 1.3, BRASS[2]);
        px(cx + rx - 0.4, cy + 0.6, BRASS[4]);
      }
    }, CK);

    // 先端のスリムな真鍮メッシュ刃ヘッド
    part(() => {
      const mx = Math.round(cx - 19);
      const my = Math.round(cy + 3);
      roundRect(mx, my, 38, 9, 2, (i, j) => {
        const mesh = ((i + j) % 2 === 0);
        const shine = Math.abs(i / 38 - shineU) < 0.12;
        if (shine && j > 0 && j < 8) return BRASS[4];
        if (j === 0) return BRASS[4];
        if (j === 8) return BRASS[0];
        if (j > 5) return mesh ? BRASS[2] : BRASS[0];
        return mesh ? BRASS[3] : BRASS[1];
      });
      // 下端の細かな真鍮くし歯
      for (let i = 2; i <= 35; i += 2) {
        px(mx + i, my + 9, i % 4 === 0 ? BRASS[3] : BRASS[1]);
        px(mx + i, my + 10, BRASS[0]);
      }
    }, CK);

    // くしに撫でられてぽろっと浮き上がる白い毛玉3つ
    const lints = [
      { ph: 0, x0: 25, y0: 41, dir: -1 },
      { ph: 16, x0: 36, y0: 42, dir: 1 },
      { ph: 32, x0: 44, y0: 41, dir: 1 }
    ];
    for (const ln of lints) {
      const u = ((f + ln.ph) % 48) / 48;
      if (u < 0.65) {
        const p = u / 0.65;
        const lx = ln.x0 + ln.dir * p * 10 + Math.sin(p * Math.PI * 2) * 1.3;
        const ly = ln.y0 - Math.sin(p * Math.PI) * 9 - p * 3;
        const lr = p > 0.8 ? 1.1 : 1.8 - p * 0.35;
        puff(lx, ly, lr);
      }
    }
    // さらりとした撫で風ライン
    if (Math.abs(Math.cos(t)) > 0.45) {
      const dir = Math.cos(t) > 0 ? -1 : 1;
      const sx = cx + dir * 22;
      px(sx, cy + 6, CW); px(sx + dir, cy + 6, LINT[0]);
      px(sx + dir * 2, cy + 9, CW);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_lint_comb_sweater_16bit;
},
function(){
const stained_glass_owl_kin_16bit = (() => {
  // 色ガラスの羽を持つフクロウ精　12fps・48コマ
  const N = 68;
  const K = "#19223b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const LEAD = ["#1d3359", "#2a4e85", "#4073b8", "#6da4e8"].map(rgb);
  const RUBY = ["#8f1833", "#cf2947", "#f2556b", "#ffa1ab"].map(rgb);
  const GOLD = ["#ad670e", "#e6a01e", "#ffd245", "#fff29e"].map(rgb);
  const AQUA = ["#156385", "#2499bf", "#4fd1ed", "#b8f4ff"].map(rgb);
  const EYE = ["#6e3b08", "#c27d10", "#f7cb2d", "#fff69e"].map(rgb);
  const MOTE = [GOLD[3], AQUA[3]];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pane(cx, cy, rx, ry, ramp, shimmer) {
    // 青い鉛線で縁取られた色ガラスの羽根パネル
    part(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const lv = (shimmer ? 0.25 : 0) + 0.55 - 0.35 * u - 0.45 * v;
        return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lv * ramp.length)))];
      });
      px(cx - rx * 0.38, cy - ry * 0.38, CW);
    }, LEAD[1]);
  }

  function featherPane(cx, cy, len, wid, ang, ramp, shimmer) {
    // 先がすらりと尖った色ガラスの羽根パネル（青い鉛線枠）
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let j = -Math.ceil(len); j <= Math.ceil(len); j += 0.5) {
        const t = j / len;
        if (Math.abs(t) > 1) continue;
        // 付け根は丸く、先端は優美に細くなる羽根シルエット
        const w = wid * Math.sin(Math.pow((t + 1) / 2, 0.78) * Math.PI);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 0.5) {
          if (Math.abs(i) > w) continue;
          const x = cx + j * ca - i * sa;
          const y = cy + j * sa + i * ca;
          const lv = (shimmer ? 0.28 : 0) + 0.62 - (i / (wid + 1)) * 0.28 - (t * 0.25);
          px(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(lv * ramp.length)))]);
        }
      }
      px(cx + ca * -len * 0.35 - sa * -wid * 0.3, cy + sa * -len * 0.35 + ca * -wid * 0.3, CW);
    }, LEAD[1]);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 1.5;
    const flap = Math.sin(t - 0.7) * 2.0;
    const blink = (f >= 12 && f <= 16) || (f >= 38 && f <= 41);
    const shimmerBand = (f / 48) * 6;
    const cx = 34, cy = 34 + bob;

    // 尾羽（下端のステンドガラス羽根）
    for (const [ox, ramp, si] of [[-5, AQUA, 0], [0, RUBY, 1], [5, GOLD, 2]]) {
      featherPane(cx + ox, cy + 17, 5.8, 3.0, Math.PI / 2, ramp, Math.abs(si - shimmerBand % 3) < 0.7);
    }

    // 翼（左右にふわりと扇状に広がる色ガラスの羽根）
    for (const sgn of [-1, 1]) {
      const wx = cx + sgn * 15.5;
      const wy = cy + 1 + flap;
      const baseTilt = sgn > 0 ? 0 : Math.PI;
      featherPane(wx + sgn * 5.2, wy - 4.2, 7.6, 3.8, baseTilt + sgn * -0.35, AQUA, Math.abs(1 - shimmerBand % 3) < 0.65);
      featherPane(wx + sgn * 5.8, wy + 1.8, 7.2, 3.6, baseTilt + sgn * 0.15, GOLD, Math.abs(2 - shimmerBand % 3) < 0.65);
      featherPane(wx + sgn * 3.8, wy + 7.2, 6.2, 3.2, baseTilt + sgn * 0.65, RUBY, Math.abs(0 - shimmerBand % 3) < 0.65);
      // 翼付け根のアクセント羽根
      pane(wx - sgn * 0.5, wy - 1.2, 4.4, 5.6, sgn < 0 ? RUBY : AQUA, false);
    }

    // 小さな金の足爪
    for (const sgn of [-1, 1]) {
      part(() => {
        rect(cx + sgn * 6 - 2, cy + 18, 4, 3, GOLD[1]);
        px(cx + sgn * 6 - 2, cy + 20, GOLD[3]);
        px(cx + sgn * 6 + 1, cy + 20, GOLD[0]);
      }, CK);
    }

    // 丸い魔導フクロウの胴体（青い鉛線で区切られたモザイク腹羽）
    part(() => {
      oval(cx, cy + 2, 15.8, 17.2, (x, y) => {
        const u = (x - cx) / 15.8, v = (y - (cy + 2)) / 17.2;
        return LEAD[Math.max(0, Math.min(3, Math.floor((0.6 - 0.3 * u - 0.3 * v) * 3.5)))];
      });
    }, CK);

    // お腹の鱗状ステンドガラス羽根
    const rows = [
      { y: cy + 5, xs: [-8, 0, 8], ramps: [GOLD, RUBY, AQUA] },
      { y: cy + 11, xs: [-5, 5], ramps: [AQUA, GOLD] },
      { y: cy + 15, xs: [0], ramps: [RUBY] }
    ];
    for (let r = 0; r < rows.length; r++) {
      for (let i = 0; i < rows[r].xs.length; i++) {
        const shim = Math.abs((r + i) - shimmerBand % 4) < 0.65;
        pane(cx + rows[r].xs[i], rows[r].y, 4.8, 4.2, rows[r].ramps[i], shim);
      }
    }

    // 耳羽（ぴょこんと立つステンド三角）
    for (const sgn of [-1, 1]) {
      part(() => {
        for (let j = 0; j < 8; j++) {
          const w = Math.max(1, 5 - j * 0.6);
          for (let dx = -Math.floor(w); dx <= Math.floor(w); dx++) {
            const ramp = sgn < 0 ? (j < 4 ? GOLD : RUBY) : (j < 4 ? AQUA : RUBY);
            px(cx + sgn * (10 + j * 0.4) + dx, cy - 12 - j, ramp[j < 3 ? 2 : 1]);
          }
        }
        px(cx + sgn * 12, cy - 17, CW);
      }, LEAD[1]);
    }

    // 頭部・顔面の青い鉛線パネル
    part(() => {
      oval(cx, cy - 6, 13.8, 10.6, AQUA[1]);
      // 眉のステンド装飾（黄色の曲線冠）
      line(cx - 11, cy - 10, cx, cy - 14, GOLD[2], 2);
      line(cx, cy - 14, cx + 11, cy - 10, GOLD[2], 2);
      px(cx, cy - 13, CW);
    }, LEAD[1]);

    // 大きな金色の瞳（ぱちくり瞬き）
    for (const sgn of [-1, 1]) {
      const ex = cx + sgn * 6.2;
      const ey = cy - 5.2;
      part(() => {
        oval(ex, ey, 5.2, 5.0, (x, y) => {
          const u = (x - ex) / 5.2, v = (y - ey) / 5.0;
          if (blink) return AQUA[2];
          return EYE[Math.max(0, Math.min(3, Math.floor((0.7 - 0.35 * u - 0.35 * v) * 4)))];
        });
        if (blink) {
          // ぱちくりと閉じた青い鉛線の可愛いまぶた
          line(ex - 3, ey, ex, ey + 1.5, LEAD[0], 1);
          line(ex, ey + 1.5, ex + 3, ey, LEAD[0], 1);
          px(ex - 1, ey - 1, CW);
        } else {
          // 瞳孔と大きなキラキラ星ハイライト
          oval(ex + sgn * 0.3, ey + 0.2, 2.3, 2.6, CK);
          oval(ex - 1.3, ey - 1.4, 1.3, 1.3, CW);
          px(ex + 1.2, ey + 1.3, EYE[3]);
        }
      }, LEAD[1]);
    }

    // 黄金のひし形クチバシ
    part(() => {
      for (let j = -2; j <= 3; j++) {
        const w = Math.max(0, 2.4 - Math.abs(j) * 0.78);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) <= w) px(cx + i, cy - 1 + j, j < 0 ? GOLD[3] : i <= 0 ? GOLD[2] : GOLD[1]);
        }
      }
      px(cx - 1, cy - 2, CW);
    }, LEAD[0]);

    // 周囲を舞う小さな魔導の光粒
    const mx1 = Math.round(10 + Math.cos(t) * 2.5);
    const my1 = Math.round(18 + Math.sin(t * 2) * 3.5);
    px(mx1, my1, MOTE[0]);
    if (f % 16 < 9) { px(mx1 - 1, my1, CW); px(mx1 + 1, my1, CW); }
    const mx2 = Math.round(58 + Math.sin(t) * 2.5);
    const my2 = Math.round(20 + Math.cos(t * 2) * 3.5);
    px(mx2, my2, MOTE[1]);
    if ((f + 8) % 16 < 9) { px(mx2, my2 - 1, CW); px(mx2, my2 + 1, CW); }
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_owl_kin_16bit;
},
function(){
const wooden_nut_boat_candle_16bit = (() => {
  // くるみ殻に灯る小さな浮き蝋燭　12fps・48コマ
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const buf = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb(K);
  const CW = rgb("#ffffff");
  const WATER = ["#173975", "#2459ad", "#3882d6", "#6bb3f5", "#b0deff", "#e6f6ff"].map(rgb);
  const SHELL = ["#331a0f", "#572e19", "#824726", "#b06839", "#d6935e"].map(rgb);
  const WAX = ["#aeb9cf", "#d6dfed", "#eef3fc", "#ffffff"].map(rgb);
  const WARM_WAX = ["#ffd678", "#fff0b8"].map(rgb);
  const FLAME = ["#cc3512", "#f26e18", "#ffb329", "#ffed70", "#ffffff"].map(rgb);
  const WICK = rgb("#2e1812");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function scene(f) {
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 1.4;
    const tilt = Math.sin(t - 0.5) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 34, boatY = 39 + bob;

    // 青い水紋パッチ（広がる同心円リング＋炎の映り込み）
    part(() => {
      const wx = 34, wy = 47, wrx = 26, wry = 11.5;
      oval(wx, wy, wrx, wry, (x, y) => {
        const u = (x - wx) / wrx, v = (y - wy) / wry;
        const r = Math.hypot(u, v);
        // 外へゆっくり広がる青い波紋リング
        const ring = Math.sin(r * 13 - t * 2);
        if (ring > 0.72 && r > 0.48 && r < 0.94) return WATER[r > 0.8 ? 4 : 5];
        if (ring > 0.42 && r > 0.42 && r < 0.94) return WATER[3];
        // 水面中央の穏やかな炎の暖色照り返し
        const glow = Math.exp(-Math.pow(u * 2.5, 2) - Math.pow((v - 0.35) * 2.3, 2));
        if (glow > 0.44 && ((x + y + (f >> 1)) % 3 !== 0)) return WARM_WAX[0];
        const l = 0.52 - r * 0.42 - v * 0.14;
        return WATER[Math.max(0, Math.min(3, Math.floor(l * 4.5)))];
      });
      // 手前水面のきらきらドット
      const gx = 20 + Math.round(Math.sin(t) * 3);
      px(gx, 52, CW); px(gx + 1, 52, WATER[4]);
      px(48 - Math.round(Math.cos(t) * 2), 51, CW);
    }, CK);

    // くるみの殻舟（傾き＆ぷかぷか揺れ）
    function bt(u, v) {
      return [cx + u * ct - v * st, boatY + u * st + v * ct];
    }

    part(() => {
      // 外側のゴツゴツした茶色いくるみの殻
      for (let v = -2; v <= 13; v += 0.5) {
        const hRatio = Math.max(0, (v + 2) / 15);
        const halfW = 19.5 * Math.sqrt(Math.max(0, 1 - Math.pow(hRatio, 1.85)));
        for (let u = -halfW; u <= halfW; u += 0.5) {
          const [wx, wy] = bt(u, v);
          // くるみ特有のしわ・凹凸リブ
          const ridge = Math.sin(u * 0.62 + Math.sin(v * 0.38) * 1.4) * 0.18;
          const rim = v < 0.5 ? 0.15 : 0;
          const l = 0.58 - (u / 24) * 0.25 - hRatio * 0.4 + ridge + rim;
          px(wx, wy, SHELL[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
        }
      }
      // くるみ殻の縁ハイライトと左右に少し反り上がった舟首・舟尾
      for (let u = -18.5; u <= 18.5; u += 0.5) {
        const lift = Math.pow(Math.abs(u) / 18.5, 2.2) * 3.2;
        const [wx, wy] = bt(u, -1.2 - lift + Math.sin(u * 0.18) * 0.5);
        px(wx, wy, u < 4 ? SHELL[4] : SHELL[2]);
        px(wx, wy + 1, SHELL[1]);
      }
      // くるみの殻から零れた小さな水際しぶき
      px(cx - 19, boatY + 4, WATER[5]); px(cx + 19, boatY + 4, WATER[5]);
    }, CK);

    // 殻の中に注がれた滑らかな白い蝋
    part(() => {
      for (let v = -6.5; v <= 2.5; v += 0.5) {
        for (let u = -16.5; u <= 16.5; u += 0.5) {
          const e = (u * u) / (16.5 * 16.5) + ((v + 2) * (v + 2)) / (4.8 * 4.8);
          if (e > 1) continue;
          const [wx, wy] = bt(u, v);
          const dCenter = Math.hypot(u / 7.5, (v + 2) / 3.0);
          // 炎に近い中心の蝋だまりがほんのり温かなクリーム金色
          if (dCenter < 1.0) {
            px(wx, wy, dCenter < 0.52 ? WARM_WAX[1] : WARM_WAX[0]);
            continue;
          }
          const l = 0.65 - (u / 18) * 0.2 - ((v + 2) / 6) * 0.2;
          px(wx, wy, WAX[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
        }
      }
      // 小さな蝋の柱（可愛く盛り上がった芯台）
      const [px0, py0] = bt(0, -5);
      oval(px0, py0, 4.6, 5.2, (x, y) => {
        const u = (x - px0) / 4.6;
        return y < py0 - 1 ? WARM_WAX[1] : u < -0.2 ? CW : u > 0.3 ? WAX[1] : WAX[2];
      });
      // とろり垂れた蝋のしずく
      const [dx, dy] = bt(-3.2, -3);
      oval(dx, dy, 1.3, 2.2, CW);
      // 黒い芯
      const [wkx, wky] = bt(0, -10.5);
      line(wkx, wky + 2, wkx, wky - 2, WICK);
    }, CK);

    // 小さな橙色の揺らめく炎
    const sway = Math.sin(t * 2 + 0.4) * 1.3;
    const flickH = 11.5 + Math.sin(t * 3) * 1.6 + Math.cos(t * 5) * 0.6;
    const [fx0, fy0] = bt(0, -13);
    part(() => {
      for (let j = 0; j <= flickH; j += 0.5) {
        const u = j / flickH;
        const w = 4.6 * Math.sin(Math.pow(u, 0.58) * Math.PI);
        const cxF = fx0 + sway * Math.pow(u, 1.5);
        const cyF = fy0 - j;
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) > w) continue;
          const d = Math.abs(i) / (w || 1);
          if (u < 0.42 && d < 0.45) px(cxF + i, cyF, FLAME[4]);
          else if (u < 0.62 && d < 0.68) px(cxF + i, cyF, FLAME[3]);
          else if (u < 0.8 && d < 0.82) px(cxF + i, cyF, FLAME[2]);
          else px(cxF + i, cyF, u > 0.86 ? FLAME[0] : FLAME[1]);
        }
      }
      // 炎の先に一瞬ちかっと光る小さな火の粉粒
      const spY = fy0 - flickH - 3 - ((f % 16) * 0.45);
      if (f % 16 < 10) px(fx0 + sway + Math.sin(f * 0.6) * 1.5, spY, f % 16 < 5 ? FLAME[3] : FLAME[2]);
    }, rgb("#9e2014"));

    // 炎の周りにふわりと浮かぶ温かな小さな光点
    const p1 = (f % 24) / 24;
    if (p1 < 0.7) px(fx0 - 8 - Math.sin(t) * 1.5, fy0 - 4 - p1 * 7, p1 < 0.35 ? FLAME[3] : FLAME[2]);
    const p2 = ((f + 12) % 24) / 24;
    if (p2 < 0.7) px(fx0 + 8 + Math.cos(t) * 1.5, fy0 - 3 - p2 * 7, p2 < 0.35 ? FLAME[3] : CW);
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    buf.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_nut_boat_candle_16bit;
},
function(){
const perforated_ticket_roll_16bit = (() => {
  // ミシン目入りのロール回数券 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W: "#fffaf0",
    R0: "#5e0e1e", R1: "#9e192d", R2: "#d92e3c", R3: "#f55a56", R4: "#ffa18c",
    C0: "#9c7e61", C1: "#c9ab89", C2: "#ebd6b7", C3: "#faeed9", C4: "#fffaf0",
    B0: "#381f16", B1: "#613726", B2: "#8f573c", B3: "#ba7d59",
    G0: "#ebad26", G1: "#ffe866", G2: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.G1, core = C.G2) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r ? core : col);
        px(x, y + i, Math.abs(i) < r ? core : col);
      }
      if (r >= 3) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core);
        px(x - 1, y + 1, core); px(x + 1, y + 1, core);
      }
    }, C.K, 1);
  }

  const RR = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const CR = [C.C0, C.C1, C.C2, C.C3, C.C4];
  const BR = [C.B0, C.B1, C.B2, C.B3];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.8);
    const flap1 = Math.sin(ph) * 1.4;
    const flap2 = Math.sin(ph - 0.75) * 2.8;
    const cx = 23, cy = 24 + bob;

    // 1. 先端へ伸びる連なり回数券（赤枠＆クリーム券面、ミシン目くっきり、ぴらぴら風揺れ）
    part(() => {
      const len = 31;
      for (let s = 0; s <= len; s += 0.5) {
        const isFirst = s < 15.5;
        const u = s / len;
        const wave = isFirst
          ? Math.sin(u * 3.0) * 0.6 + flap1 * (s / 15.5) * 0.5
          : flap1 * 0.5 + Math.sin((s - 15.5) / 15.5 * 2.1) * flap2;
        const bx = 26 + s * 0.96;
        const by = 37 + bob + s * 0.3 + wave;
        const halfH = 8.2;
        const isPerf = Math.abs(s - 15.5) < 0.55;
        for (let v = -halfH; v <= halfH; v += 0.5) {
          const av = Math.abs(v);
          // 券端の半円切り欠き（ミシン目左右と先端）
          if (isPerf && av < 2.1) continue;
          if (s >= len - 0.8 && av < 1.9) continue;
          if (isPerf && ((Math.round(v) + 10) % 3 === 0)) continue;
          const nx = bx - v * 0.24;
          const ny = by + v * 0.97;
          const edge = av > halfH - 1.9 || s < 1.5 || Math.abs(s - 14.5) < 0.7 || Math.abs(s - 16.5) < 0.7 || s > len - 2.0;
          const inner = !edge && (Math.abs(av - (halfH - 3.0)) < 0.55);
          const shade = 0.58 + 0.22 * Math.sin(u * 2.6 + 0.4) - (v / halfH) * 0.14 + (isFirst ? 0 : Math.cos(ph - 0.75) * 0.15);
          let col;
          if (isPerf) {
            col = C.C0;
          } else if (edge) {
            col = pick(RR, shade + 0.08, Math.round(nx), Math.round(ny), 0.18);
          } else if (inner) {
            col = C.R1;
          } else {
            const localS = isFirst ? s - 7.8 : s - 23.2;
            const d = Math.abs(localS) * 0.9 + Math.abs(v) * 0.95;
            if (d < 3.2) {
              col = d < 1.3 ? C.G1 : pick(RR, shade + 0.14, Math.round(nx), Math.round(ny), 0.14);
            } else {
              col = pick(CR, shade + 0.14, Math.round(nx), Math.round(ny), 0.2);
            }
          }
          px(nx, ny, col);
        }
      }
      // 先端券の上縁に風揺れのハイライト
      const tx = 48, ty = 37 + bob + flap1 * 0.5 + flap2 * 0.65;
      line(tx - 4, ty, tx + 3, ty + 1, C.R4);
    }, C.K, 1);

    // 2. 鮮やかな赤の紙ロール円筒本体（側面＝鮮やかな赤＆クリーム帯、断面＝紙の渦巻き＋芯）
    part(() => {
      const rx = 11.5, ry = 11.2;
      // 横後ろに伸びる赤いロール胴体
      for (let d = 0; d <= 16; d += 0.5) {
        const ox = cx + d * 0.82;
        const oy = cy - d * 0.36;
        for (let y = Math.floor(oy - ry); y <= Math.ceil(oy + ry); y++) {
          for (let x = Math.floor(ox - rx); x <= Math.ceil(ox + rx); x++) {
            const dx = (x - ox) / rx, dy = (y - oy) / ry;
            if (dx * dx + dy * dy > 1) continue;
            const lit = 0.2 + 0.8 * Math.max(0, -0.4 * dx - 0.78 * dy + 0.34);
            // 中央のクリーム飾帯と鮮やかな赤ベース
            const band = Math.abs(d - 8) < 2.2;
            const edgeTrim = Math.abs(d - 5.4) < 0.8 || Math.abs(d - 10.6) < 0.8;
            if (band) {
              px(x, y, lit > 0.86 ? C.W : pick(CR, lit + 0.08, x, y, 0.18));
            } else if (edgeTrim) {
              px(x, y, C.G0);
            } else {
              px(x, y, lit > 0.84 ? C.R4 : pick(RR, lit + 0.08, x, y, 0.22));
            }
          }
        }
      }
      // 断面（手前の丸い巻き口：クリーム層と赤い外巻き＋濃い段ボール芯）
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          const r = Math.hypot(dx, dy);
          if (r > 1) continue;
          const ang = Math.atan2(dy, dx);
          const lit = 0.35 + 0.65 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.5);
          if (r < 0.3) {
            px(x, y, r < 0.18 ? C.K : pick(BR, lit - 0.12, x, y, 0.12));
          } else if (r < 0.44) {
            px(x, y, pick(BR, lit + 0.14, x, y, 0.16));
          } else if (r > 0.83) {
            px(x, y, pick(RR, lit + 0.1, x, y, 0.18));
          } else {
            const spiral = (r * 6.5 + ang / (Math.PI * 2) + (t / P)) % 1;
            px(x, y, spiral < 0.24 ? C.R1 : pick(CR, lit + 0.05, x, y, 0.2));
          }
        }
      }
      // 胴体上辺を走るつやハイライト
      line(cx + 2, cy - 10, cx + 14, cy - 15, C.R4);
      line(cx + 6, cy - 10, cx + 10, cy - 12, C.W);
      // 断面左上縁の赤い艶ハイライト
      for (let a = 3.2; a < 4.55; a += 0.14) {
        px(cx + Math.cos(a) * (rx - 1.2), cy + Math.sin(a) * (ry - 1.2), C.R4);
      }
    }, C.K, 1);

    // 3. ミシン目を走る光のスイープ＆きらめき星
    const perfX = 41, perfY = 42 + bob + flap1 * 0.5;
    const sweep = (t % 24) / 23;
    if (sweep < 0.72) {
      const sv = (sweep / 0.72) * 16 - 8;
      const sx = perfX - sv * 0.24;
      const sy = perfY + sv * 0.97;
      rect(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2, C.G2);
      px(sx, sy - 2, C.G1); px(sx, sy + 2, C.G1);
      px(sx - 2, sy, C.G1); px(sx + 2, sy, C.G1);
    }
    const s1 = Math.max(0, Math.sin((t - 8) / 14 * Math.PI));
    const s2 = Math.max(0, Math.sin((t - 28) / 14 * Math.PI));
    if (t >= 8 && t <= 22) star(perfX + 1, perfY - 7, Math.round(s1 * 3.5), C.G1, C.G2);
    if (t >= 28 && t <= 42) star(53, 39 + bob + flap2 * 0.6, Math.round(s2 * 3.0), C.G1, C.G2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return perforated_ticket_roll_16bit;
},
function(){
const fair_isle_wool_socks_16bit = (() => {
  // 雪結晶柄の厚手ウール靴下 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    R0: "#631222", R1: "#9e1c30", R2: "#d4333f", R3: "#f05b59", R4: "#ff9a8a",
    B0: "#141f3d", B1: "#203463", B2: "#31508f", B3: "#5178bd", B4: "#87afe8",
    W0: "#9c96ab", W1: "#ccc6bf", W2: "#ede8df", W3: "#fffcf5",
    Y0: "#ffbd59", Y1: "#ffea94", Y2: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.28) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (w * w)));
          const l = Math.max(0.08, Math.min(0.98, 0.25 + 0.55 * (-0.45 * (ex / w) - 0.55 * (ey / w) + 0.5 * nz)));
          px(x, y, fn(x, y, s, l, ex / w, ey / w));
        }
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RR = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const BR = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const WR = [C.W0, C.W1, C.W2, C.W3];

  function drawSock(ox, oy, liftH, flexT, dim) {
    const shadeOff = dim ? -0.16 : 0.04;
    part(() => {
      // ふっくら靴下の脚部（上部はリブ口ゴム）
      const toeX = ox + 17 + flexT * 1.2;
      const toeY = oy + 34 - flexT * 1.6;
      const heelX = ox - 1;
      const heelY = oy + 29 - liftH * 0.6;
      // 1. 足先・足裏・かかと（丸く編み上げた形）
      cap(heelX, heelY, toeX, toeY, 8.8, 7.6, (x, y, s, l) => {
        const knit = ((x + y) % 2 === 0 ? 0.05 : -0.04);
        const lit = l + shadeOff + knit;
        if (s > 0.68) return pick(RR, lit + 0.06, x, y, 0.2); // 赤いつま先
        if (s < 0.26) return pick(BR, lit + 0.02, x, y, 0.2); // 紺のかかと
        // 足の甲に小さな白＆赤の雪柄ドット
        const u = Math.round(x - ox), v = Math.round(y - oy);
        const pat = ((u * 1 + v * 0) % 4 + 4) % 4;
        if (v % 4 === 2 && (u % 4 === 0)) return pick(WR, lit + 0.14, x, y, 0.1);
        if (Math.abs((u % 4) - 2) === 1 && Math.abs((v % 4) - 1) === 1) return pick(BR, lit, x, y, 0.1);
        return pick(WR, lit + 0.02, x, y, 0.18);
      });
      // かかとの立体パッチ強調
      cap(heelX - 1.5, heelY + 1, heelX + 2.5, heelY + 3, 6.2, 5.2, (x, y, s, l) => {
        const knit = (x % 2 === 0 ? 0.06 : -0.04);
        return pick(BR, l + shadeOff + knit, x, y, 0.22);
      });
      // 2. 筒（すね）部分：雪の結晶・北欧幾何学模様（フェアアイル編み）
      cap(ox, oy, ox, oy + 27, 9.6, 9.0, (x, y, s, l) => {
        const lx = Math.round(x - ox);
        const ly = Math.round(y - oy);
        const rib = (lx % 2 === 0 ? 0.07 : -0.06);
        const lit = l + shadeOff + (ly < 7 ? rib : ((lx + ly) % 2 ? 0.04 : -0.04));
        if (ly < 7) {
          // 折り返し厚手リブ履き口（赤＋白＋紺の細ボーダー）
          if (ly === 4 || ly === 5) return pick(WR, lit + 0.1, x, y, 0.15);
          if (ly === 6) return pick(BR, lit + 0.04, x, y, 0.15);
          return pick(RR, lit + 0.08, x, y, 0.15);
        }
        if (ly < 18) {
          // 紺の帯に大きくくっきりした雪の結晶モチーフ
          const my = ly - 12;
          const mx = lx;
          const snow = (Math.abs(mx) === 0 && Math.abs(my) <= 3)
            || (Math.abs(my) === 0 && Math.abs(mx) <= 3)
            || (Math.abs(mx) === Math.abs(my) && Math.abs(mx) <= 2)
            || (Math.abs(mx) === 7 && Math.abs(my) <= 1)
            || (Math.abs(my) === 3 && Math.abs(mx) === 5);
          if (snow) return pick(WR, lit + 0.15, x, y, 0.08);
          if (Math.abs(my) === 4 && (Math.abs(mx) % 2 === 0)) return pick(RR, lit + 0.08, x, y, 0.1);
          return pick(BR, lit + 0.02, x, y, 0.2);
        }
        if (ly < 21) {
          // 白地に赤い山路（北欧ジグザグ）
          const zig = Math.abs(((lx + 10) % 4) - 2);
          if (ly === 18 + zig) return pick(RR, lit + 0.1, x, y, 0.1);
          return pick(WR, lit + 0.1, x, y, 0.15);
        }
        // 赤地に小さな白い菱形パターン
        const d = Math.abs(((lx + 12) % 6) - 3) + Math.abs(ly - 24);
        if (d === 2 || d === 0) return pick(WR, lit + 0.14, x, y, 0.1);
        return pick(RR, lit + 0.05, x, y, 0.2);
      });
      // つま先上側のぽかぽかハイライト
      cap(toeX - 2, toeY - 3, toeX + 3, toeY - 1, 2.2, 1.4, (x, y, s, l) => pick(RR, l + 0.35, x, y, 0.1));
    }, C.K, 1);
  }

  function warmPuff(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r ? C.Y2 : C.Y1);
        px(x, y + i, Math.abs(i) < r ? C.Y2 : C.Y1);
      }
      if (r >= 2) px(x, y, C.Y2);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const bounce1 = Math.abs(Math.sin(ph)) * 3.0;
    const bounce2 = Math.abs(Math.sin(ph + Math.PI * 0.5)) * 3.0;
    const flex1 = Math.sin(ph * 2) * 0.9;
    const flex2 = Math.sin(ph * 2 + Math.PI) * 0.9;

    // 奥の靴下（少し左上・落ち着いたトーン）
    drawSock(20, 16 - Math.round(bounce1), bounce1, flex1, true);
    // 手前の靴下（右下に重ねて立体感を強調）
    drawSock(34, 21 - Math.round(bounce2), bounce2, flex2, false);

    // ぽかぽか心地よい温もりキラッ（かかと・つま先・履き口周り）
    const p1 = Math.max(0, Math.sin((t - 4) / 14 * Math.PI));
    const p2 = Math.max(0, Math.sin((t - 22) / 14 * Math.PI));
    const p3 = Math.max(0, Math.sin((t - 34) / 12 * Math.PI));
    if (t >= 4 && t <= 18) warmPuff(54, 49 - Math.round(p1 * 2), Math.round(p1 * 3.0));
    if (t >= 22 && t <= 36) warmPuff(13, 40 - Math.round(p2 * 2), Math.round(p2 * 2.6));
    if (t >= 34 && t <= 46) warmPuff(46, 13 - Math.round(p3 * 2), Math.round(p3 * 2.4));
    // 小さな温かドット（ほわっと上昇）
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 16) % P) / P;
      const wx = 19 + i * 13 + Math.sin(k * Math.PI * 2 + i) * 2;
      const wy = 14 - k * 4;
      if (k > 0.1 && k < 0.85) {
        rect(Math.round(wx), Math.round(wy), 2, 2, k < 0.5 ? C.Y1 : C.Y0);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fair_isle_wool_socks_16bit;
},
function(){
const alchemist_bandolier_kit_16bit = (() => {
  // 三色小瓶が並ぶ革の斜め掛け帯 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    L0: "#381d13", L1: "#59301e", L2: "#824b2e", L3: "#ad6d44", L4: "#d69460",
    G0: "#593810", G1: "#996619", G2: "#db9e2e", G3: "#fad255", G4: "#fff5a8",
    C0: "#54321c", C1: "#855230", C2: "#ba8050", C3: "#e0ac77",
    GL0: "#5c7c9e", GL1: "#99bddb", GL2: "#d6ecfc", GL3: "#ffffff",
    R0: "#691224", R1: "#b51e34", R2: "#eb424c", R3: "#ff8c94", R4: "#ffe0e3",
    B0: "#122666", B1: "#1f50ad", B2: "#3b8ff0", B3: "#8cd0ff", B4: "#e3f6ff",
    E0: "#0d4a28", E1: "#1c8544", E2: "#3bc961", E3: "#94f299", E4: "#e3ffe5"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.25) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, s, ex / w, ey / w));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const LR = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const GR = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const CR = [C.C0, C.C1, C.C2, C.C3];
  const GL = [C.GL0, C.GL1, C.GL2, C.GL3];

  function drawVial(cx, cy, ramp, phase, f) {
    part(() => {
      // コルク栓
      rect(cx - 2, cy - 15, 5, 4, (x, y) => pick(CR, 0.35 + (cx + 1 - x) * 0.16 + (cy - 11 - y) * 0.08, x, y, 0.15));
      // ガラス首と口リム
      rect(cx - 3, cy - 12, 7, 2, (x, y) => pick(GL, x < cx ? 0.8 : 0.4, x, y, 0.1));
      rect(cx - 2, cy - 10, 5, 4, (x, y) => pick(GL, x === cx - 1 ? 0.95 : x === cx - 2 ? 0.5 : 0.28, x, y, 0.1));
      // 丸いガラス瓶本体
      const rx = 6.8, ry = 6.8;
      oval(cx, cy, rx, ry, (x, y, u, v) => {
        const d2 = u * u + v * v;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // 波打つ液面（こぽこぽ揺れ）
        const tilt = Math.sin(phase) * 0.22;
        const ripple = Math.sin(u * 4.2 + phase * 1.5) * 0.08;
        const level = -0.14 + u * tilt + ripple;
        if (v > level && d2 < 0.82) {
          const depth = (v - level) * 0.45;
          const l = Math.max(0.1, Math.min(0.98, 0.38 - depth * 0.55 - 0.35 * u + 0.42 * z));
          // 液面の縁を明るく強調
          if (v < level + 0.16) return ramp[3];
          return pick(ramp, l, x, y, 0.22);
        }
        // ガラス部分の光沢と影
        const gLit = Math.max(0.15, Math.min(0.95, 0.35 - 0.45 * u - 0.4 * v + 0.4 * z));
        return pick(GL, d2 > 0.72 ? gLit + 0.1 : gLit - 0.15, x, y, 0.15);
      });
      // 瓶内の気泡がこぽっと上昇
      const b1 = ((f + Math.round(phase * 6)) % 24) / 24;
      const by = cy + 4 - b1 * 5;
      const bx = cx - 1 + Math.sin(b1 * Math.PI * 2 + phase) * 2;
      if (by > cy - 1) px(bx, by, ramp[4]);
      const b2 = ((f + 12 + Math.round(phase * 5)) % 24) / 24;
      if (b2 < 0.7) px(cx + 2, cy + 4 - b2 * 4, ramp[3]);
      // 左上のくっきりガラス反射ハイライト
      px(cx - 4, cy - 3, C.GL3);
      px(cx - 4, cy - 2, C.GL3);
      px(cx - 3, cy - 4, C.GL3);
      px(cx - 3, cy + 3, ramp[4]);
      // 小瓶を固定する細い革バンド（胴の下側）
      for (let x = cx - 6; x <= cx + 6; x++) {
        const y = cy + 3;
        px(x, y, pick(LR, 0.58 - Math.abs(x - cx) * 0.06, x, y, 0.1));
        px(x, y + 1, pick(LR, 0.35 - Math.abs(x - cx) * 0.04, x, y, 0.1));
      }
      // 小さな真鍮留め鋲
      px(cx - 5, cy + 3, C.G3);
      px(cx + 5, cy + 3, C.G3);
    }, C.K, 1);
  }

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    // 歩行に合わせた2拍子ボブ
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 2.0);
    const shiftY = bob - 1;

    // 1. 斜め掛けの頑丈な焦げ茶革ベルト（裏側と表側）
    part(() => {
      // 右上端から左下端へかける斜めリング（立体感を出すため少し奥のループも描く）
      cap(12, 52 + shiftY, 56, 16 + shiftY, 6.5, 6.5, (x, y, s, ux, uy) => {
        const d = Math.abs((x - 12) * (-36) - (y - (52 + shiftY)) * 44) / Math.hypot(44, 36);
        const lit = 0.45 - (y - 34) * 0.008 - d * 0.07;
        // 革縁のステッチ縫い目
        if (d > 4.2 && d < 5.3 && ((x + y) % 4 === 0)) return C.C3;
        if (d > 5.4) return pick(LR, 0.18, x, y, 0.1);
        return pick(LR, lit + (d < 1.8 ? 0.14 : 0), x, y, 0.25);
      });
      // 上のベルト折り返し耳（真鍮リング付き）
      cap(52, 13 + shiftY, 58, 19 + shiftY, 3.8, 3.8, (x, y, s, ux, uy) => pick(GR, 0.55 - ux * 0.2 - uy * 0.2, x, y, 0.15));
      cap(10, 49 + shiftY, 16, 55 + shiftY, 3.6, 3.6, (x, y, s, ux, uy) => pick(LR, 0.4 - uy * 0.2, x, y, 0.15));
      // 左下の端をきれいに収める真鍮バックル枠（小瓶に被らない位置で端正に）
      oval(13, 51 + shiftY, 4.8, 4.2, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.48) return pick(LR, 0.35, x, y, 0.1);
        return pick(GR, 0.56 - 0.35 * u - 0.3 * v, x, y, 0.12);
      });
      rect(11, 51 + shiftY, 5, 1, C.G4);
      // ベルト上のリベット装飾
      for (const [rx, ry] of [[30, 41], [42, 31], [52, 22]]) {
        rect(rx, ry + shiftY, 2, 2, C.G3);
        px(rx, ry + shiftY, C.G4);
      }
    }, C.K, 1);

    // 2. 小瓶3本を収める革ホルスター裏地
    const vials = [
      { x: 24, y: 40 + shiftY, r: [C.R0, C.R1, C.R2, C.R3, C.R4], ph: ph * 2 },
      { x: 36, y: 31 + shiftY, r: [C.B0, C.B1, C.B2, C.B3, C.B4], ph: ph * 2 + 2.1 },
      { x: 48, y: 22 + shiftY, r: [C.E0, C.E1, C.E2, C.E3, C.E4], ph: ph * 2 + 4.2 }
    ];
    for (const v of vials) {
      part(() => {
        rect(v.x - 7, v.y - 3, 15, 9, (x, y) => pick(LR, 0.32 + (v.x - x) * 0.025, x, y, 0.2));
      }, C.K, 1);
    }

    // 3. 三色の丸薬瓶（赤・青・緑、液面揺れ・気泡・艶ハイライト）
    for (const v of vials) {
      drawVial(v.x, v.y, v.r, v.ph, t);
    }

    // 4. 瓶のきらめきアクセント
    const sp = (at, x, y) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][k];
        if (r > 0) {
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(x + i, y, Math.abs(i) < r ? C.GL3 : C.G4);
              px(x, y + i, Math.abs(i) < r ? C.GL3 : C.G4);
            }
          }, C.K, 1);
        }
      }
    };
    sp(4, 21, 35 + shiftY);
    sp(20, 33, 26 + shiftY);
    sp(36, 45, 17 + shiftY);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alchemist_bandolier_kit_16bit;
},
function(){
const ear_wax_curette_light_16bit = (() => {
  // 先端が光る診察用耳かきライト 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W0: "#7e93ab", W1: "#adc3d9", W2: "#dbe8f5", W3: "#f5faff", W4: "#ffffff",
    M0: "#40546b", M1: "#6b85a1", M2: "#a8c1d9", M3: "#e3f0fc",
    T0: "#185966", T1: "#268a99", T2: "#50bfcc", T3: "#a8f0f5",
    G0: "#4fa8c9", G1: "#8cd4ed", G2: "#ccf2ff", G3: "#ffffff",
    L0: "#ffa62b", L1: "#ffd454", L2: "#fff19e", L3: "#fffce6", L4: "#ffffff",
    E0: "#38d975", E1: "#b8ffd0"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          // 軸に対して直交する円筒面の陰影
          const nx = ex / (w || 1), ny = ey / (w || 1);
          const l = Math.max(0.05, Math.min(0.98, 0.52 - 0.55 * nx - 0.55 * ny));
          px(x, y, fn(x, y, s, l, d2 / (w * w)));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, col = C.L1, core = C.L4) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r ? core : col);
        px(x, y + i, Math.abs(i) < r ? core : col);
      }
      if (r >= 3) { px(x - 1, y - 1, core); px(x + 1, y + 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); }
    }, C.K, 1);
  }

  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const MR = [C.M0, C.M1, C.M2, C.M3];
  const TR = [C.T0, C.T1, C.T2, C.T3];
  const GR = [C.G0, C.G1, C.G2, C.G3];

  const art = (t) => {
    const ph = t / P * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const tipX = 50, tipY = 18;

    // 1. 先端の温かいライト放射（不透明ピクセルの滑らかな光輪と光線）
    const auraR = 9 + Math.round(glow * 4.5);
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const a = i / rays * Math.PI * 2 + ph * 0.25;
      const len = (i % 2 === 0 ? 11 : 7.5) + glow * 3.5;
      line(tipX + Math.cos(a) * 5, tipY + Math.sin(a) * 5, tipX + Math.cos(a) * len, tipY + Math.sin(a) * len, i % 2 === 0 ? C.L1 : C.L2, 1);
      if (i % 2 === 0 && glow > 0.35) {
        px(tipX + Math.cos(a) * (len + 1.5), tipY + Math.sin(a) * (len + 1.5), C.L0);
      }
    }
    part(() => {
      oval(tipX, tipY, auraR * 0.68, auraR * 0.68, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.45) return C.L4;
        if (d < 0.72) return C.L2;
        return C.L1;
      });
    }, C.L0, 1);

    // 2. 診察用耳かきライト本体（左下から右上へすっきり斜め配置）
    part(() => {
      // 白い細長い持ち手本体
      cap(12, 56, 35, 33, 5.2, 5.8, (x, y, s, l) => {
        // 持ち手の中ほどに滑り止め凹溝ライン
        if (s > 0.14 && s < 0.36 && ((x + y) % 3 === 0)) return pick(WR, l - 0.16, x, y, 0.1);
        return pick(WR, l + 0.08, x, y, 0.22);
      });
      // 持ち手尾端の丸キャップ（医療ティール）
      cap(10, 58, 13, 55, 4.4, 5.0, (x, y, s, l) => pick(TR, l + 0.1, x, y, 0.18));
      // 持ち手のクリップ（ポケット差し）
      line(15, 49, 27, 37, C.M1, 2);
      line(16, 48, 26, 38, C.M3, 1);
      // 医療ティールのグリップリング
      cap(28, 40, 32, 36, 5.9, 5.9, (x, y, s, l) => pick(TR, l + 0.12, x, y, 0.18));
      // スイッチボタンと緑LEDインジケータ
      cap(22, 43, 25, 40, 2.2, 2.2, (x, y, s, l) => pick(MR, l + 0.15, x, y, 0.1));
      px(23, 41, glow > 0.5 ? C.E1 : C.E0);
      // 先端のクローム金具カラー
      cap(34, 34, 39, 29, 5.2, 3.8, (x, y, s, l) => {
        // きらめく金属反射帯
        const band = Math.sin(ph + s * 4) * 0.15;
        return pick(MR, l + 0.15 + band, x, y, 0.15);
      });
      // 透明な耳鏡軸（光が導光されて温かく透ける）
      cap(39, 29, 47, 21, 2.8, 2.0, (x, y, s, l) => {
        if (s > 0.55 && glow > 0.25) return pick([C.G1, C.L2, C.L3, C.L4], l + glow * 0.35, x, y, 0.15);
        return pick(GR, l + 0.18, x, y, 0.15);
      });
      // スプーン型透明耳鏡の受け皿（先が丸く窪んだ形状）
      oval(tipX, tipY, 5.5, 4.0, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        // 皿の内側が温かく明るく光る
        if (d < 0.58) return pick([C.L2, C.L3, C.L4], 0.45 + glow * 0.5 - v * 0.2, x, y, 0.1);
        if (u < -0.2 && v < -0.2) return C.L4;
        return pick(GR, 0.55 + glow * 0.3 - u * 0.2 - v * 0.2, x, y, 0.12);
      });
      // 持ち手の艶ハイライト帯
      line(15, 51, 32, 34, C.W4, 1);
      // 光が通るスプーン縁のスイープハイライト
      const sw = (t % 24) / 23;
      const sx = 39 + sw * 12, sy = 29 - sw * 12;
      px(sx, sy - 1, C.L4); px(sx - 1, sy, C.L4);
    }, C.K, 1);

    // 3. 清潔なきらめき星（周期的に交互に点灯）
    const s1 = Math.max(0, Math.sin((t - 6) / 14 * Math.PI));
    const s2 = Math.max(0, Math.sin((t - 26) / 14 * Math.PI));
    const s3 = Math.max(0, Math.sin((t - 16) / 12 * Math.PI));
    if (t >= 6 && t <= 20) star(58, 12, Math.round(s1 * 3.8), C.L1, C.L4);
    if (t >= 26 && t <= 40) star(41, 10, Math.round(s2 * 3.4), C.G2, C.L4);
    if (t >= 16 && t <= 28) star(37, 25, Math.round(s3 * 2.5), C.G2, C.L4);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ear_wax_curette_light_16bit;
},
function(){
const marimba_yarn_mallets_16bit = (() => {
  // 毛糸巻き頭の二本マリンバばち 12fps・48コマ
  const N = 68, P = 48;
  const PAL = {
    K: "#251728",
    W0: "#5e3618", W1: "#945a28", W2: "#c98b44", W3: "#f0be73", W4: "#ffe5ab",
    B0: "#142763", B1: "#204aa3", B2: "#387ce8", B3: "#7ec0ff", B4: "#cce8ff",
    R0: "#631020", R1: "#a81d32", R2: "#e03e49", R3: "#ff8580", R4: "#ffd4cc",
    Y0: "#f0ad29", Y1: "#ffe866", Y2: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.24) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const w = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          const l = Math.max(0.08, Math.min(0.96, 0.5 - 0.45 * (ex / w) - 0.4 * (ey / w)));
          px(x, y, fn(x, y, s, l));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const WR = [C.W0, C.W1, C.W2, C.W3, C.W4];
  const BR = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const RR = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function mallet(hx, hy, bx, by, yarnRamp, squish, spin) {
    part(() => {
      // 細長い藤柄（末端に小さな丸いグリップ飾り）
      cap(bx, by, hx, hy, 2.3, 1.5, (x, y, s, l) => pick(WR, l + 0.08, x, y, 0.2));
      oval(bx, by, 3.0, 2.6, (x, y, u, v) => pick(WR, 0.48 - 0.3 * u - 0.35 * v, x, y, 0.15));
      // 毛糸の巻き付け頭（打撃時に少し縦に潰れ横に広がる）
      const rx = 10.6 + squish * 1.4;
      const ry = 9.4 - squish * 1.5;
      oval(hx, hy, rx, ry, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 斜め交差する毛糸巻きテクスチャ
        const w1 = Math.sin((u * 4.5 + v * 3.8 + spin) * 2.2);
        const w2 = Math.sin((u * 3.8 - v * 4.6 - spin * 0.5) * 2.2);
        const strand = (w1 > 0.45 || w2 > 0.55) ? 0.12 : (w1 < -0.55 && w2 < -0.45 ? -0.14 : 0);
        const lit = 0.24 + 0.72 * Math.max(0, -0.48 * u - 0.55 * v + 0.65 * z) + strand;
        return pick(yarnRamp, Math.max(0.05, Math.min(0.98, lit)), x, y, 0.2);
      });
      // 左上にふんわり光る毛糸のハイライト筋
      arc(hx - 2, hy - 2, 4.5, 3.4, 3.3, 4.8, yarnRamp[4]);
    }, C.K, 1);
  }

  function tapEffect(x, y, age, col) {
    if (age < 0 || age > 9) return;
    const p = age / 9;
    const r = 4 + p * 8;
    // 下向きに弾けるリズミカルな波紋と小さな粒
    arc(x, y + 6, r, r * 0.42, 0.2, Math.PI - 0.2, age < 5 ? C.Y2 : col);
    if (age < 7) {
      for (const side of [-1, 1]) {
        const sx = x + side * (7 + age * 1.2);
        const sy = y + 3 - Math.sin(p * Math.PI) * 5;
        px(sx, sy, C.Y2);
        px(sx + side, sy - 1, col);
      }
    }
  }

  const art = (t) => {
    // 1周期48コマで交互に2回ずつ（計4タップ）軽快にトントン！
    // フレーム0で両頭ともふっくら可愛く見えるよう位相を6コマずらす
    const tp = (t + 6) % P;
    const beat = (tp % 24) / 24;
    const liftL = Math.pow(Math.abs(Math.sin(beat * Math.PI)), 0.78);
    const liftR = Math.pow(Math.abs(Math.sin(((tp + 12) % 24) / 24 * Math.PI)), 0.78);
    const ageL = tp % 24;
    const ageR = (tp + 12) % 24;
    const sqL = ageL < 3 ? (3 - ageL) * 0.36 : 0;
    const sqR = ageR < 3 ? (3 - ageR) * 0.36 : 0;

    // 2本のマレットの配置（柄が下で軽く交差するV/Xシルエット）
    const lhx = 21 + Math.round((1 - liftL) * 1.5);
    const lhy = 27 - Math.round(liftL * 11) + Math.round(sqL * 2);
    const rhx = 47 - Math.round((1 - liftR) * 1.5);
    const rhy = 27 - Math.round(liftR * 11) + Math.round(sqR * 2);

    // タップのリズム波紋（打撃の瞬間）
    if (ageL < 9) tapEffect(22, 28, ageL, C.B3);
    if (ageR < 9) tapEffect(46, 28, ageR, C.R3);

    // 先に奥側・次に手前側（叩き込む方を手前に描く）
    if (liftL > liftR) {
      mallet(lhx, lhy, 38, 56, BR, sqL, 0.2 * Math.sin(t / P * Math.PI * 2));
      mallet(rhx, rhy, 30, 56, RR, sqR, -0.2 * Math.sin(t / P * Math.PI * 2));
    } else {
      mallet(rhx, rhy, 30, 56, RR, sqR, -0.2 * Math.sin(t / P * Math.PI * 2));
      mallet(lhx, lhy, 38, 56, BR, sqL, 0.2 * Math.sin(t / P * Math.PI * 2));
    }

    // 演奏のリズム感を表す小さな星キラッ
    const sp = (at, x, y, col) => {
      const k = (t - at + P) % P;
      if (k < 8) {
        const r = [1, 2, 3, 2, 1, 0, 0, 0][k];
        if (r > 0) {
          part(() => {
            for (let i = -r; i <= r; i++) {
              px(x + i, y, Math.abs(i) < r ? C.Y2 : col);
              px(x, y + i, Math.abs(i) < r ? C.Y2 : col);
            }
          }, C.K, 1);
        }
      }
    };
    sp(0, 12, 24, C.Y1);
    sp(12, 56, 24, C.Y1);
    sp(24, 15, 19, C.B3);
    sp(36, 53, 19, C.R3);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marimba_yarn_mallets_16bit;
}
]);
