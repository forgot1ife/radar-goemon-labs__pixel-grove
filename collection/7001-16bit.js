window.pixelBatch("7001-16bit",[
function(){
const train_mirror_safety_panel_16bit = (() => {
  // 駅ホームの安全確認ミラー柱　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#ffffff";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawScene(f) {
    const cx = 34;

    // 黄色い支柱と台座・注意縞バンド
    part(() => {
      // コンクリート土台
      poly([[25, 55], [43, 55], [45, 59], [23, 59]], (x, y) => {
        if (y === 55) return "#a8b2c2";
        return x < 34 ? "#7d8899" : "#566070";
      });
      // 支柱本体（丸みのある安全イエロー）
      rect(31, 30, 6, 26, (x, y) => {
        // 黒い斜め警戒ストライプ（ホーム安全設備らしさ）
        const stripe = Math.floor((x + y) / 4) % 2;
        if (y >= 44 && y <= 51 && stripe === 0) return "#2f2a38";
        if (x === 31) return "#fff094";
        if (x === 32) return "#ffd238";
        if (x <= 34) return "#e6a81c";
        return "#ad7410";
      });
      // 支柱の上端金具ブラケット
      rect(28, 30, 12, 4, (x, y) => y === 30 ? "#858f9e" : "#495261");
      rect(30, 34, 8, 2, "#39404d");
      px(29, 31, "#cdd6e3");
      px(38, 31, "#cdd6e3");
    });

    // 柱の上の横長ブラックフレーム広角ミラー
    part(() => {
      // ミラー背面の小さな金属ひさし（雨よけ）
      poly([[11, 10], [57, 10], [59, 13], [9, 13]], (x, y) => {
        return y === 10 ? "#8f98ab" : "#4a5163";
      });
      // 黒い太枠ベゼル（丸みのある横長矩形）
      poly([
        [11, 12], [57, 12], [59, 14], [59, 29],
        [57, 31], [11, 31], [9, 29], [9, 14]
      ], (x, y) => {
        if (y === 12 || x === 9) return "#595c73";
        if (y >= 29 || x >= 57) return "#1f1d2b";
        return "#323142";
      });
      // 枠の四隅にある黄色い安全リフレクタ角鋲
      for (const [rx, ry] of [[11, 14], [57, 14], [11, 29], [57, 29]]) {
        px(rx, ry, "#ffd238");
      }

      // 鏡面（駅ホームを広角に映す湾曲ガラス）
      const gx = ((f % 24) / 24) * 72 - 10;
      const gx2 = gx - 10;
      const trainDot = 16 + ((f + 10) % 48) * 0.72;
      poly([
        [13, 14], [55, 14], [56, 15], [56, 28],
        [55, 29], [13, 29], [12, 28], [12, 15]
      ], (x, y) => {
        // 斜めに走る白い光沢帯（すっと滑るアニメ）
        const d1 = x + (y - 21) * 1.15 - gx;
        const d2 = x + (y - 21) * 1.15 - gx2;
        if (d1 >= -2.6 && d1 <= 2.6) return "#ffffff";
        if (d1 >= -4.2 && d1 <= 4.2) return "#dff4ff";
        if (d2 >= -1.4 && d2 <= 1.4) return "#ebfaff";

        // 映り込む駅のホームの風景（広角のわずかなカーブ）
        const curve = Math.pow((x - cx) / 22, 2) * 1.8;
        const hy = y - curve;
        // ホームの遠い屋根
        if (hy < 17) return "#4b6687";
        // 空と奥の水平線
        if (hy < 21.5) return "#9ec8ed";
        // 遠くの光（電車のライトの小さな反射）
        if (Math.hypot(x - trainDot, hy - 22.0) < 1.3) return "#fff6b0";
        // 駅ホームの黄色い点字ブロックの曲線
        if (hy >= 24.5 && hy < 26.2) return "#ebd16a";
        // ホーム床のグレー
        if (hy >= 26.2) return "#6b7e96";
        // 線路側の濃い影帯
        return "#5a728f";
      });
      // ガラス上縁の細い反射ハイライト
      line(13, 14, 54, 14, "#cbe8ff");
      // 下枠上端の銀エッジ
      line(13, 29, 54, 29, "#262838");
    });

    // 鏡面の右上をきらりと滑る星
    const tw = (f + 42) % 48;
    if (tw < 8) spark(48, 17, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#b8e6ff");
    const tw2 = (f + 18) % 48;
    if (tw2 < 8) spark(20, 18, [0, 1, 2, 2, 1, 0, 0, 0][tw2], "#e0f7ff");
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return train_mirror_safety_panel_16bit;
},
function(){
const plush_sheep_rattle_16bit = (() => {
  // 鈴が鳴るもこもこ羊のぬいぐるみ　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#fffbe0");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fffbe0";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function woolColor(x, y, cx, cy) {
    const u = (x - cx) / 22, v = (y - cy) / 20;
    const l = -0.38 * u - 0.52 * v;
    if (l > 0.36) return "#fffdf5";
    if (l > 0.08) return "#f5ecdc";
    if (l > -0.22) return "#dfd2be";
    return "#bdaea0";
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const ang = Math.sin(ph) * 0.14;
    const bellLag = Math.sin(ph - 0.75) * 2.8;
    const blink = f >= 36 && f <= 39;

    const px0 = 34, py0 = 56;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (lx, ly) => [px0 + lx * ca - ly * sa, py0 + lx * sa + ly * ca];

    // 小さな茶色いおすわり足（コロコロ転がる土台）
    part(() => {
      for (const fx of [-10, 10]) {
        const c = P(fx, -1.5);
        ell(c[0], c[1], 4.6, 3.8, (x, y) => y < c[1] ? "#7a4b35" : "#4a2a1d");
        px(c[0] - 1, c[1] - 2, "#9c674c");
      }
    });

    // もこもこの羊毛丸ボディ（クラウド状のスカラップ）
    part(() => {
      const puffs = [
        [0, -17, 17, 15],
        [-14, -18, 8.5, 8.0],
        [14, -18, 8.5, 8.0],
        [-12, -28, 8.0, 7.5],
        [12, -28, 8.0, 7.5],
        [-10, -8, 8.2, 6.8],
        [10, -8, 8.2, 6.8],
        [0, -8, 9.5, 6.8],
        [0, -30, 11.0, 8.5]
      ];
      for (const [lx, ly, rx, ry] of puffs) {
        const c = P(lx, ly);
        ell(c[0], c[1], rx, ry, (x, y) => woolColor(x, y, px0, py0 - 20));
      }
      // 胸のもこもこ段差アクセント
      const c1 = P(-6, -12), c2 = P(5, -13);
      line(c1[0], c1[1], c1[0] + 5, c1[1] + 1, "#d9cbb4");
      line(c2[0], c2[1], c2[0] + 4, c2[1] - 1, "#d9cbb4");
    });

    // 首の赤いリボンと揺れる金色鈴
    part(() => {
      const rl = P(-8.5, -24), rr = P(8.5, -24), rm = P(0, -21);
      poly([rl, P(-8.5, -20.5), rm, P(8.5, -20.5), rr, P(0, -23)], (x, y) => {
        return y < rm[1] ? "#eb4f4d" : "#b52834";
      });
      // 金色の鈴（体の揺れより少し遅れてゆらり）
      const bx = rm[0] + bellLag;
      const by = rm[1] + 4.2;
      ell(bx, by, 4.3, 4.2, (x, y) => {
        const u = (x - bx) / 4.3, v = (y - by) / 4.2;
        if (u < -0.25 && v < -0.2) return "#fff6bf";
        if (u + v < 0.25) return "#f7c948";
        if (u + v < 0.65) return "#d19324";
        return "#8a5414";
      });
      // 鈴の丸スリット穴
      ell(bx, by + 1.8, 1.2, 1.1, "#4a2a0b");
      line(bx - 2.5, by + 1.8, bx + 2.5, by + 1.8, "#6e3d0f");
      px(bx - 1.5, by - 1.5, "#ffffff");
    });

    // たれ耳（ピンクの内耳つき）
    part(() => {
      const le = P(-12, -31.5), re = P(12, -31.5);
      poly([P(-8, -35), P(-17, -33), P(-16, -26.5), P(-9, -28.5)], (x, y) => {
        return y < le[1] ? "#7d4f38" : "#543122";
      });
      ell(le[0] - 0.5, le[1] + 1, 2.2, 1.4, "#f59eb0");
      poly([P(8, -35), P(17, -33), P(16, -26.5), P(9, -28.5)], (x, y) => {
        return y < re[1] ? "#704530" : "#4a291c";
      });
      ell(re[0] + 0.5, re[1] + 1, 2.2, 1.4, "#e88b9f");
    });

    // 茶色い愛らしいぬいぐるみ顔
    part(() => {
      const fc = P(0, -32.5);
      ell(fc[0], fc[1], 10.2, 9.0, (x, y) => {
        const u = (x - fc[0]) / 10.2, v = (y - fc[1]) / 9.0;
        if (u * 0.4 + v * 0.5 < -0.25) return "#8f5c43";
        if (u * 0.4 + v * 0.5 < 0.35) return "#6b412e";
        return "#4a2b1f";
      });
      // ほっぺのふわふわチーク
      const chL = P(-5.8, -30), chR = P(5.8, -30);
      ell(chL[0], chL[1], 2.3, 1.4, "#f296a6");
      ell(chR[0], chR[1], 2.3, 1.4, "#eb8898");
      // ボタンのお目々
      const eL = P(-4.2, -33), eR = P(4.2, -33);
      if (blink) {
        line(eL[0] - 1.5, eL[1], eL[0] + 1.5, eL[1], K);
        line(eR[0] - 1.5, eR[1], eR[0] + 1.5, eR[1], K);
      } else {
        ell(eL[0], eL[1], 1.6, 1.8, K);
        ell(eR[0], eR[1], 1.6, 1.8, K);
        px(eL[0] - 0.5, eL[1] - 0.7, "#ffffff");
        px(eR[0] - 0.5, eR[1] - 0.7, "#ffffff");
      }
      // 小さな鼻とにっこり刺繍口
      const nose = P(0, -31);
      px(nose[0], nose[1], "#ffb5c2");
      line(nose[0] - 2, nose[1] + 2, nose[0], nose[1] + 1.2, "#ffdcd4");
      line(nose[0], nose[1] + 1.2, nose[0] + 2, nose[1] + 2, "#ffdcd4");
    });

    // 頭頂のふわふわ前髪クリーム毛房
    part(() => {
      for (const [lx, ly, rx, ry] of [[-5, -40, 4.8, 3.8], [0, -42, 5.5, 4.2], [5, -40, 4.8, 3.8]]) {
        const c = P(lx, ly);
        ell(c[0], c[1], rx, ry, (x, y) => y < c[1] ? "#fffdf5" : "#e8dcc8");
      }
    });

    // 鈴がチリンと鳴る小さな音アークと光
    if (Math.abs(ang) > 0.085) {
      const side = ang > 0 ? 1 : -1;
      const rm = P(0, -17);
      const sx = rm[0] + bellLag + side * 6.5;
      const sy = rm[1];
      px(sx, sy - 2, "#fff5b8");
      px(sx + side, sy, "#ffd24d");
      px(sx, sy + 2, "#fff5b8");
      spark(sx + side * 2, sy - 3, 1, "#ffd24d");
    }
    const tw = (f + 12) % 48;
    if (tw < 8) {
      const rm = P(0, -17);
      spark(rm[0] + bellLag, rm[1] - 2, [0, 1, 2, 2, 1, 0, 0, 0][tw], "#ffcf4d");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return plush_sheep_rattle_16bit;
},
function(){
const botanical_seed_vault_16bit = (() => {
  // 雪山に突き出る未来の種子保管庫　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 真っ白な雪山の斜面ミニチュアカットアウト（背景なし）
    part(() => {
      // 山の主斜面ポリゴン
      poly([
        [9, 53], [16, 40], [26, 26], [35, 19],
        [45, 25], [53, 39], [59, 52], [53, 57],
        [34, 59], [15, 57]
      ], (x, y) => {
        // 尾根の明暗（左は明るく白雪、右は凛とした氷青影）
        const ridge = 35 + (y - 19) * 0.25;
        if (y > 51) return x < 34 ? "#a9c5e3" : "#7898bd";
        if (x < ridge - 12 && y < 44) return "#ffffff";
        if (x < ridge - 2) return "#edf5ff";
        if (x < ridge + 5) return "#c7dcf2";
        if (x < ridge + 13) return "#9ab8d9";
        return "#6e8fb5";
      });
      // 雪面に覗く小さな岩肌の三角形アクセント
      poly([[15, 43], [21, 39], [20, 46]], "#536580");
      poly([[47, 36], [51, 39], [46, 44]], "#4b5e78");
      // 斜面の明るい風紋エッジ
      line(34, 20, 26, 27, "#ffffff");
      line(26, 27, 17, 40, "#edf5ff");
      line(36, 20, 44, 26, "#cfe3f7");
      // 保管庫の足元から雪へ落ちる薄い影
      poly([[22, 52], [45, 52], [49, 56], [20, 56]], "#84a4c9");
    }, "#2e3952");

    // 楔（くさび）のように雪面から突き出た銀灰色の幾何学入口
    part(() => {
      // 右側面（奥行きあるコンクリート楔）
      poly([[41, 13], [47, 19], [47, 50], [42, 53]], (x, y) => {
        if (y < 23) return "#6b7c96";
        return x > 44 ? "#3a465c" : "#4e5e78";
      });
      // 左斜めの薄いエッジ側面
      poly([[25, 13], [21, 19], [21, 50], [24, 53]], "#94a6bf");
      // 正面の未来的な台形モノリスファサード
      poly([
        [25, 13], [41, 13], [44, 53], [23, 53]
      ], (x, y) => {
        // コンクリートパネル目地
        if (y === 27 || y === 38) return "#53627a";
        if (x === 33 && y < 38) return "#60708a";
        if (y < 27) return x < 34 ? "#dce8f5" : "#adc0d6";
        return x < 34 ? "#9ab0c9" : "#7084a0";
      });
      // 上縁に積もった白い雪冠
      poly([[24, 13], [42, 13], [45, 16], [22, 16]], (x, y) => y === 13 ? "#ffffff" : "#dcebfa");
      line(26, 17, 24, 51, "#edf5ff");

      // 入口上部の輝く未来的な幾何学クリスタル・青い光帯
      const cHi = pulse > 0.65 ? "#e6fcff" : pulse > 0.3 ? "#9eeeff" : "#5cccf5";
      const cMid = pulse > 0.65 ? "#7ce0ff" : pulse > 0.3 ? "#3ba8f0" : "#2476c7";
      rect(26, 18, 14, 7, "#1a3b6b");
      // 幾何学ダイヤモンドと縦スラット光帯
      poly([[33, 18], [38, 21.5], [33, 25], [28, 21.5]], cMid);
      poly([[33, 19.5], [35.8, 21.5], [33, 23.5], [30.2, 21.5]], cHi);
      line(27, 21.5, 39, 21.5, cHi);
      // 細長い横の明滅水色灯
      rect(25, 29, 17, 2, "#19355c");
      rect(26, 29, 15, 1, pulse > 0.45 ? "#b8f6ff" : "#40a8eb");
      rect(26, 30, 15, 1, pulse > 0.45 ? "#57c8f7" : "#216fb8");

      // 中央の重厚な金属二重扉（種子保管庫の入り口）
      poly([[27, 36], [40, 36], [41, 53], [26, 53]], (x, y) => {
        if (y < 38) return "#2f394d";
        if (x === 33) return "#1e2433";
        return x < 33 ? "#5a6c87" : "#43526b";
      });
      // 扉の上枠の小さな水色アクセント灯
      rect(29, 34, 9, 1, pulse > 0.55 ? "#d9fbff" : "#38a3eb");
      // 扉の取っ手・丸ロック
      px(31, 45, "#adc7e0");
      px(35, 45, "#adc7e0");
      // 扉前の小さな雪の段差ステップ
      poly([[23, 52], [44, 52], [46, 55], [21, 55]], "#d7e8f7");
      line(23, 52, 44, 52, "#ffffff");
    }, "#263047");

    // 静かに舞う雪粒（背景なしのキャンバス内余白で循環）
    const flakes = [
      [13, 14, 0, 1], [20, 22, 12, 0], [49, 12, 6, 1],
      [54, 24, 22, 0], [16, 35, 30, 0], [50, 38, 16, 1],
      [29, 11, 38, 0], [44, 48, 28, 0]
    ];
    for (const [fx0, fy0, off, big] of flakes) {
      const t = ((f + off) % 48) / 48;
      const fx = Math.round(fx0 + Math.sin(t * Math.PI * 2) * 2.2);
      const fy = Math.round(8 + ((fy0 - 8 + t * 44) % 46));
      if (fx < 6 || fx > S - 7 || fy < 6 || fy > S - 7) continue;
      if (big) {
        part(() => {
          px(fx, fy, "#ffffff");
          px(fx + 1, fy, "#dff2ff");
          px(fx, fy + 1, "#dff2ff");
        }, "#5c7ca3");
      } else {
        part(() => px(fx, fy, "#ffffff"), "#6d8db5");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return botanical_seed_vault_16bit;
},
function(){
const golf_tee_putting_cup_16bit = (() => {
  // カップに沈むパターと白球　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function spark(x, y, r, outer) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, "#fffde0");
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fffde0";
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;

    // 緑の小さな芝円盤（土の厚みつきミニチュアグリーン）
    part(() => {
      // 土の側面
      ell(34, 51, 24, 8.2, (x, y) => {
        if (y > 54) return "#452719";
        return x < 34 ? "#7d4f32" : "#5e3722";
      });
      // 上の刈り揃えられた芝生グリーン
      ell(34, 47, 24, 8.0, (x, y) => {
        const stripe = Math.floor((x - 10) / 8) % 2;
        if (y > 52) return "#2f7036";
        if (y < 42) return stripe ? "#9ae06a" : "#78c953";
        return stripe ? "#74c750" : "#52ab44";
      });
      // 縁の立体芝ふさ
      for (let x = 14; x <= 54; x += 5) {
        const yy = 47 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 34) / 24, 2))) * 8;
        px(x, yy, "#3f913d");
        px(x + 1, yy + 1, "#296930");
      }
      // ホール（カップの白い縁と暗い穴）
      ell(45, 46.5, 4.6, 2.5, "#eef3fa");
      ell(45, 46.8, 3.6, 1.8, "#181424");
    });

    // パター（左から白球をころんと打つスイング）
    let swing = 0;
    if (f < 5) swing = -Math.sin(f / 5 * Math.PI * 0.5) * 0.24;
    else if (f < 10) swing = -0.24 + (f - 5) / 5 * 0.44;
    else if (f < 20) swing = 0.2 - (f - 10) / 10 * 0.2;

    part(() => {
      const gx = 10, gy = 14;
      const hx = 19 + Math.sin(swing) * 20;
      const hy = 46 - (1 - Math.cos(swing)) * 8;
      // シャフト
      line(gx, gy, hx, hy, "#dce8f5");
      line(gx + 1, gy, hx + 1, hy, "#8fa1b5");
      // 黒いグリップ
      cap(gx, gy, gx + (hx - gx) * 0.24, gy + (hy - gy) * 0.24, 1.7, 1.5, (x) => x < gx + 2 ? "#4b4a61" : "#222130");
      // パターヘッド（シルバーのL字ブレード）
      poly([[hx - 2, hy - 1], [hx + 5.5, hy - 0.5], [hx + 5, hy + 2.8], [hx - 1.5, hy + 2.5]], (x, y) => {
        return y < hy + 1 ? "#eff5fc" : "#8093a8";
      });
    });

    // 白いゴルフ球（転がってカップへ吸い込まれる）
    let ballX = 22.5, ballY = 45.8, ballScale = 1.0, showBall = true;
    if (f < 7) {
      ballX = 22.5;
    } else if (f < 22) {
      const u = (f - 7) / 15;
      const ease = 1 - Math.pow(1 - u, 1.55);
      ballX = 22.5 + ease * 22.5;
      ballY = 45.8 + ease * 0.5 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.4;
      // 転がるスピードライン
      if (u < 0.78) {
        line(ballX - 7, ballY + 1, ballX - 4, ballY + 1, "#d9ffba");
      }
    } else if (f < 27) {
      // カップへころんと吸い込まれる
      const u = (f - 22) / 5;
      ballX = 45;
      ballY = 46.2 + u * 2.2;
      ballScale = 1 - u * 0.65;
    } else if (f < 42) {
      showBall = false;
    } else {
      // 次のパット用にぽんと再出現
      const u = (f - 42) / 6;
      ballX = 22.5;
      ballY = 45.8 - Math.sin(u * Math.PI) * 3.5;
      ballScale = 0.4 + u * 0.6;
    }

    if (showBall && ballScale > 0.25) {
      part(() => {
        const r = 3.2 * ballScale;
        ell(ballX, ballY, r, r, (x, y) => {
          const u = (x - ballX) / r, v = (y - ballY) / r;
          if (u < -0.2 && v < -0.2) return "#ffffff";
          if (u + v < 0.35) return "#edf3fc";
          if (u + v < 0.7) return "#c2cfe0";
          return "#8d9eb5";
        });
        // 回転して見えるディンプル点
        if (ballScale > 0.75) {
          const spin = (f * 0.9) % 3;
          px(ballX + spin - 1, ballY + 0.5, "#b3c2d6");
          px(ballX - spin + 1, ballY - 0.5, "#b3c2d6");
        }
      }, "#364159");
    }

    // 旗棒と風にはためく赤い三角形フラッグ（手前で立てる）
    part(() => {
      line(45, 13, 45, 46, "#eef4fc");
      line(46, 13, 46, 46, "#a6b5c7");
      // 旗頭の小さな丸飾り
      ell(45.5, 12, 1.5, 1.5, "#ffd24d");
      // 赤いはためく旗（カップイン時は少し嬉しそうに大きく弾む）
      const cheer = f >= 24 && f < 38 ? 1.8 : 0.9;
      const w1 = Math.sin(ph * 2) * cheer;
      const w2 = Math.cos(ph * 2) * (cheer * 1.2);
      poly([
        [45, 13],
        [36, 16.5 + w1],
        [29, 18.5 + w2],
        [36, 21 + w1],
        [45, 24]
      ], (x, y) => {
        const fold = Math.sin((x - 29) * 0.45 + ph * 2);
        if (y < 16 || fold > 0.45) return "#ff6e64";
        if (fold < -0.45) return "#991b2d";
        return "#d92b3a";
      });
    });

    // カップインの瞬間に弾ける小さな星たち！
    if (f >= 23 && f < 40) {
      const t = (f - 23) / 17;
      const stars = [
        { dx: -10, dy: -12, c: "#ffd94d" },
        { dx: 11, dy: -11, c: "#ff8599" },
        { dx: -3, dy: -19, c: "#78e0ff" },
        { dx: 6, dy: -16, c: "#ffe875" }
      ];
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = 45 + s.dx * t;
        const sy = 45 + s.dy * (1 - Math.pow(1 - t, 2)) - Math.sin(t * Math.PI) * 5;
        const r = t < 0.25 ? 1 : t < 0.65 ? 2 : 0;
        if (r > 0) part(() => spark(sx, sy, r, s.c), "#593818");
      }
      // 出現時のぽん光
    }
    if (f >= 41 && f < 46) {
      spark(22.5, 45, [0, 1, 2, 1, 0][f - 41], "#d9ffba");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golf_tee_putting_cup_16bit;
},
function(){
const accordion_busker_girl_16bit = (() => {
  // 蛇腹を奏でる赤い帽子の楽士　12fps・48コマ
  const S = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  const cache = {};
  let cur = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, r) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      const d = 1 - v * v;
      if (d < 0) continue;
      const s = a * Math.sqrt(d);
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof r === "function" ? r(x, y) : r);
      }
    }
  }
  function poly(p, c) {
    let lo = S, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? col(edge) : 0;
    const x0 = Math.max(1, bx0 - 1), x1 = Math.min(S - 2, bx1 + 1);
    const y0 = Math.max(1, by0 - 1), y1 = Math.min(S - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - S] || temp[i + S])) main[i] = ec;
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawNote(x, y, color, doubleFlag) {
    part(() => {
      // 丸い符頭
      ell(x, y, 2.3, 1.8, color);
      px(x - 0.5, y - 0.5, "#ffffff");
      // 垂直の棒
      rect(x + 1.5, y - 7, 1, 7, color);
      if (doubleFlag) {
        ell(x + 5, y - 1, 2.1, 1.7, color);
        px(x + 4.5, y - 1.5, "#ffffff");
        rect(x + 6.5, y - 8, 1, 7, color);
        line(x + 1.5, y - 7, x + 6.5, y - 8, color);
        line(x + 1.5, y - 6, x + 6.5, y - 7, color);
      } else {
        // はねる旗
        line(x + 2, y - 7, x + 5, y - 5, color);
        line(x + 2, y - 6, x + 4.5, y - 4, color);
      }
    }, "#2b192e");
  }

  function drawGirl(f) {
    const ph = f * Math.PI * 2 / 48;
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * -1.8);
    const sway = Math.sin(ph) * 1.4;
    const squeeze = Math.sin(ph * 2) * 3.0;
    const blink = f >= 34 && f <= 37;
    const cx = 33 + sway * 0.4;

    // 脚と丸い革ブーツ
    part(() => {
      rect(27, 52, 4, 5, "#423c52");
      rect(35, 52, 4, 5, "#423c52");
      ell(28.5, 57.5, 4.2, 2.5, (x, y) => y < 57 ? "#7a442d" : "#422118");
      ell(37.5, 57.5, 4.2, 2.5, (x, y) => y < 57 ? "#7a442d" : "#422118");
      px(27, 56, "#a86646");
      px(36, 56, "#a86646");
    });

    // 青いプリーツスカート（音楽に合わせてふわりと揺れる）
    part(() => {
      const skSway = Math.sin(ph * 2) * 1.8;
      poly([
        [cx - 8, 42 + bounce], [cx + 8, 42 + bounce],
        [cx + 14 + skSway, 53 + bounce * 0.4], [cx - 14 + skSway, 53 + bounce * 0.4]
      ], (x, y) => {
        const pleat = Math.floor((x - (cx - 14 + skSway)) / 4.5) % 2;
        if (y > 50 + bounce * 0.4) return "#24478f";
        if (pleat === 0) return y < 46 ? "#6da7f5" : "#417cd4";
        return "#2c5cb0";
      });
      // 裾の白い細いライン
      line(cx - 13 + skSway, 51 + bounce * 0.4, cx + 13 + skSway, 51 + bounce * 0.4, "#dceeff");
    });

    // 白いブラウスとふっくら袖
    part(() => {
      poly([
        [cx - 9, 32 + bounce], [cx + 9, 32 + bounce],
        [cx + 8, 43 + bounce], [cx - 8, 43 + bounce]
      ], (x, y) => x < cx ? "#fffdf5" : "#d9e1f0");
      // 首元の赤い小さなリボン
      px(cx - 1, 33 + bounce, "#e8424a");
      px(cx + 1, 33 + bounce, "#e8424a");
      px(cx, 34 + bounce, "#b52230");
    });

    // 後ろの栗色ボブヘア
    part(() => {
      ell(cx, 22 + bounce, 12.2, 11.2, (x, y) => {
        if (y < 18 + bounce) return "#a86238";
        return x < cx ? "#7d4528" : "#592f1d";
      });
    });

    // 明るく可愛らしい顔
    part(() => {
      ell(cx, 24.5 + bounce, 9.2, 8.6, (x, y) => {
        const u = (x - cx) / 9.2, v = (y - (24.5 + bounce)) / 8.6;
        if (u + v < -0.25) return "#ffeadd";
        if (u + v < 0.45) return "#ffd2bc";
        return "#eda994";
      });
      // ほっぺのピンクチーク
      ell(cx - 5.2, 27 + bounce, 2.0, 1.3, "#ff99ab");
      ell(cx + 5.2, 27 + bounce, 2.0, 1.3, "#f78fa3");
      // ぱっちり瞳（まばたき付き）
      if (blink) {
        line(cx - 5, 24 + bounce, cx - 2.5, 24 + bounce, K);
        line(cx + 2.5, 24 + bounce, cx + 5, 24 + bounce, K);
      } else {
        ell(cx - 3.6, 24.2 + bounce, 1.4, 2.0, K);
        ell(cx + 3.6, 24.2 + bounce, 1.4, 2.0, K);
        px(cx - 4.0, 23.3 + bounce, "#ffffff");
        px(cx + 3.2, 23.3 + bounce, "#ffffff");
      }
      // 楽しそうな小さな笑顔
      poly([[cx - 2, 28 + bounce], [cx + 2, 28 + bounce], [cx, 30.2 + bounce]], "#c9495c");
      px(cx, 28.2 + bounce, "#ffffff");
    });

    // 前髪とサイドカール
    part(() => {
      poly([
        [cx - 10, 19 + bounce], [cx, 13 + bounce], [cx + 10, 19 + bounce],
        [cx + 8, 22 + bounce], [cx + 3, 18 + bounce], [cx, 21 + bounce],
        [cx - 3, 18 + bounce], [cx - 8, 22 + bounce]
      ], (x, y) => {
        if (y < 18 + bounce) return "#d98c52";
        return x < cx ? "#a86238" : "#7d4528";
      });
      // 左右のもみあげ毛房
      ell(cx - 9.5, 26 + bounce, 3.0, 4.8, "#8f512e");
      ell(cx + 9.5, 26 + bounce, 3.0, 4.8, "#6e3b22");
    }, "#3b1f1a");

    // チャームポイントの赤いベレー帽
    part(() => {
      const bx = cx - 1 + sway * 0.5;
      const by = 14 + bounce;
      // ふんわり斜めにかぶったベレー本体
      ell(bx, by, 12.6, 5.4, (x, y) => {
        const u = (x - bx) / 12.6, v = (y - by) / 5.4;
        if (u < 0.25 && v < -0.25) return "#ff7875";
        if (v < 0.25) return "#e33d45";
        return "#9c1e2e";
      });
      // 帽子てっぺんのちょこんとしたヘタ
      rect(bx - 1, by - 6.5, 2, 2, "#b52230");
      px(bx - 1, by - 7, "#ff7875");
      // 額側の黒い細い縁バンド
      line(bx - 9, by + 3.5, bx + 9, by + 3.5, "#6b1322");
    });

    // 主役のアコーディオン（蛇腹が左右に伸縮する！）
    const ay = 38 + bounce;
    const spread = 6.5 + squeeze; // 3.5〜9.5px の間でしっかり伸縮
    const lx = cx - spread - 4;
    const rx = cx + spread - 2;

    // 中央の蛇腹（クリームとチャコールのギザギザひだ）
    part(() => {
      const leftEdge = lx + 6;
      const rightEdge = rx;
      const nFolds = 5;
      const fw = (rightEdge - leftEdge) / nFolds;
      for (let i = 0; i < nFolds; i++) {
        const x0 = leftEdge + i * fw;
        const x1 = x0 + fw;
        const isLight = (i % 2) === 0;
        poly([
          [x0, ay - 5 + (isLight ? 0 : 1)], [x1, ay - 5 + (isLight ? 1 : 0)],
          [x1, ay + 6 + (isLight ? 1 : 0)], [x0, ay + 6 + (isLight ? 0 : 1)]
        ], (x, y) => {
          if (y < ay - 2) return isLight ? "#fff9e6" : "#615e73";
          return isLight ? "#e0d4be" : "#3a374a";
        });
      }
    });

    // 左の赤いケースとベースボタン
    part(() => {
      poly([[lx, ay - 6], [lx + 6.5, ay - 6], [lx + 6.5, ay + 7], [lx, ay + 7]], (x, y) => {
        if (y < ay - 3) return "#ff7873";
        return x < lx + 3 ? "#e03a42" : "#a31d2c";
      });
      // 白いボタン列
      px(lx + 2, ay - 2, "#fff9eb");
      px(lx + 2, ay + 1, "#fff9eb");
      px(lx + 2, ay + 4, "#fff9eb");
      // ふっくら白袖と添える左手
      poly([[cx - 9, 32 + bounce], [lx - 1, ay - 2], [lx + 1, ay + 2], [cx - 7, 36 + bounce]], "#fffdf5");
      ell(lx + 1, ay + 1, 2.8, 2.8, "#ffd2bc");
    });

    // 右の赤いケースと鍵盤
    part(() => {
      poly([[rx, ay - 6.5], [rx + 6.8, ay - 6.5], [rx + 6.8, ay + 7.5], [rx, ay + 7.5]], (x, y) => {
        if (y < ay - 3) return "#ff7873";
        return x < rx + 3 ? "#e03a42" : "#a31d2c";
      });
      // 象牙色の鍵盤列
      rect(rx + 2, ay - 4, 3, 9, "#fffdf5");
      for (let ky = -3; ky <= 4; ky += 2) px(rx + 2, ay + ky, "#2c2838");
      // ふっくら白袖と奏でる右手
      poly([[cx + 9, 32 + bounce], [rx + 8, ay - 2], [rx + 6, ay + 2], [cx + 7, 36 + bounce]], "#e6ecf7");
      ell(rx + 5.8, ay + 1, 2.7, 2.7, "#ffd2bc");
    });

    // 蛇腹の動きに合わせてふわりと浮かぶ音符たち
    const notes = [
      { phOff: 0, x0: 49, y0: 36, c: "#ff5c77", dbl: false },
      { phOff: 16, x0: 15, y0: 34, c: "#ffd24d", dbl: true },
      { phOff: 32, x0: 51, y0: 29, c: "#4aa8ff", dbl: false }
    ];
    for (const n of notes) {
      const t = ((f + n.phOff) % 48) / 48;
      if (t > 0.78) continue;
      const u = t / 0.78;
      const nx = n.x0 + Math.sin(u * Math.PI * 2) * 3.0;
      const ny = n.y0 - u * 18;
      if (nx >= 6 && nx <= S - 9 && ny >= 11 && ny <= S - 6) {
        drawNote(nx, ny, n.c, n.dbl);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawGirl(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return accordion_busker_girl_16bit;
},
function(){
const braided_copper_strap_16bit = (() => {
  // 編み込み銅線の平たい金属帯　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#2b1214");
  const COPPER = [
    rgb("#4d1c16"),
    rgb("#762a1d"),
    rgb("#a84324"),
    rgb("#d46633"),
    rgb("#ee9150"),
    rgb("#ffc76e"),
    rgb("#ffebaa"),
    rgb("#fff9df")
  ];
  const BRASS = [
    rgb("#4a2b12"),
    rgb("#7c4d1b"),
    rgb("#b57c29"),
    rgb("#e2af43"),
    rgb("#ffe07d"),
    rgb("#fff6c4")
  ];
  const HOLE_SHADOW = rgb("#361515");
  const SILVER_GLINT = rgb("#fff4cf");
  const SPARK_GOLD = rgb("#ffe27a");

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
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      px(x, y, SILVER_GLINT);
      for (let i = 1; i <= r; i++) {
        const col = i === r ? c : SILVER_GLINT;
        px(x - i, y, col); px(x + i, y, col);
        px(x, y - i, col); px(x, y + i, col);
      }
    }, K);
  }

  // Smooth curved strap centerline spanning diagonally with gentle S-flex (tightened for ~82% occ)
  const samples = 120;
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = 16 + t * 36;
    const y = 47 - t * 26 + Math.sin(t * Math.PI * 2) * 6.5;
    pts.push([x, y]);
  }
  const cumLen = [0];
  for (let i = 1; i <= samples; i++) {
    const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
    cumLen.push(cumLen[i - 1] + Math.hypot(dx, dy));
  }
  const totalLen = cumLen[samples];

  // Precompute pixel-to-strap projection for ultra-fast, razor-sharp braided mesh
  const gridMap = new Array(N * N).fill(null);
  for (let y = 4; y < N - 4; y++) {
    for (let x = 4; x < N - 4; x++) {
      let bestD = 999, bestI = -1, bestV = 0;
      for (let i = 0; i <= samples; i++) {
        const dx = x - pts[i][0], dy = y - pts[i][1];
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD) {
          bestD = d2; bestI = i;
        }
      }
      const d = Math.sqrt(bestD);
      const u = cumLen[bestI] / totalLen;
      // Strap half-width narrows slightly near crimped ends
      const hw = 6.2 + Math.sin(u * Math.PI) * 1.0;
      if (d <= hw && u >= 0.08 && u <= 0.92) {
        const i0 = Math.max(0, bestI - 1), i1 = Math.min(samples, bestI + 1);
        const tx = pts[i1][0] - pts[i0][0], ty = pts[i1][1] - pts[i0][1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        bestV = ((x - pts[bestI][0]) * nx + (y - pts[bestI][1]) * ny) / hw;
        gridMap[y * N + x] = { u, v: bestV, d, hw, edge: false, shade: 0 };
      } else if (d <= hw + 2.4 && u >= 0.08 && u <= 0.92) {
        const i0 = Math.max(0, bestI - 1), i1 = Math.min(samples, bestI + 1);
        const tx = pts[i1][0] - pts[i0][0], ty = pts[i1][1] - pts[i0][1];
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        const sv = ((x - pts[bestI][0]) * nx + (y - pts[bestI][1]) * ny) / hw;
        const dyBelow = y - pts[bestI][1];
        if (sv > 0.65 && dyBelow > 0 && d <= hw + 2.1) {
          gridMap[y * N + x] = { u, v: sv, d, hw, edge: true, shade: 0 };
        }
      }
    }
  }

  function drawLug(cx, cy, ang, f) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let ly = -6; ly <= 6; ly++) {
        for (let lx = -8; lx <= 5; lx++) {
          const dTab = ((lx + 3.2) * (lx + 3.2)) / 24 + (ly * ly) / 25;
          const isSleeve = lx >= 0 && lx <= 4.8 && Math.abs(ly) <= 6.2;
          if (dTab > 1 && !isSleeve) continue;
          const wx = cx + lx * ca - ly * sa;
          const wy = cy + lx * sa + ly * ca;
          const hd = (lx + 3.8) * (lx + 3.8) + ly * ly;
          if (hd < 4.2) continue;
          let tone = 3;
          if (isSleeve) {
            tone = 1.8 + (1 - Math.abs(ly) / 6.5) * 2.2 + (lx > 1 && lx < 3.2 ? 0.9 : 0);
            if (Math.abs(ly) > 4.4) tone -= 1.0;
            if (Math.abs(lx - 2.3) < 0.7) tone -= 0.7;
          } else {
            tone = 2.8 - ly * 0.25 - lx * 0.08;
            if (hd < 8.5 && ly > 0) tone -= 1.2;
            if (hd < 8.5 && ly < 0) tone += 1.0;
          }
          const wave = Math.sin(f * Math.PI / 24 + cx * 0.1) * 0.4;
          const idx = Math.max(0, Math.min(BRASS.length - 1, Math.round(tone + wave)));
          px(wx, wy, BRASS[idx]);
        }
      }
    }, K);
    // Clean circular hollow bolt hole
    for (let ly = -2; ly <= 2; ly++) {
      for (let lx = -6; lx <= -1; lx++) {
        const hd = (lx + 3.8) * (lx + 3.8) + ly * ly;
        if (hd <= 2.4) {
          const wx = Math.round(cx + lx * ca - ly * sa);
          const wy = Math.round(cy + lx * sa + ly * ca);
          if (wx >= 4 && wy >= 4 && wx < N - 4 && wy < N - 4) {
            main[wy * N + wx] = hd <= 1.2 ? 0 : HOLE_SHADOW;
          }
        }
      }
    }
  }

  function render(f) {
    const ph = f / 48;
    // Slight supple breath/flex highlight wave along copper strap
    const wavePos = (ph * 1.4) % 1.4 - 0.2;
    const wavePos2 = ((ph * 1.4) + 0.7) % 1.4 - 0.2;

    // 1. Flat braided strap body
    part(() => {
      for (let y = 4; y < N - 4; y++) {
        for (let x = 4; x < N - 4; x++) {
          const info = gridMap[y * N + x];
          if (!info) continue;
          if (info.edge) {
            // Side edge thickness of the woven copper strap
            const stripe = (Math.floor(info.u * 42) % 2 === 0) ? 1 : 0;
            px(x, y, COPPER[stripe]);
            continue;
          }
          // Clean crisp interlocking herringbone diamond weave readable at 1x pixel scale
          const su = info.u * 12.5;
          const sv = info.v * 2.15;
          const d1 = su + sv;
          const d2 = su - sv;
          const cell1 = Math.floor(d1);
          const cell2 = Math.floor(d2);
          const f1 = d1 - cell1;
          const f2 = d2 - cell2;
          const over = ((cell1 + cell2) & 1) === 0;
          const groove = (over ? (f1 < 0.16 || f1 > 0.88) : (f2 < 0.16 || f2 > 0.88)) || Math.min(f1, 1 - f1, f2, 1 - f2) < 0.11;
          const ridge = over
            ? Math.sin(f1 * Math.PI) * (0.6 + 0.4 * Math.sin(f2 * Math.PI))
            : Math.sin(f2 * Math.PI) * (0.6 + 0.4 * Math.sin(f1 * Math.PI));
          const arch = 0.7 - info.v * 0.4;
          const edgeShadow = Math.abs(info.v) > 0.82 ? -1.0 : 0;
          const dw1 = Math.abs(info.u - wavePos);
          const dw2 = Math.abs(info.u - wavePos2);
          const wBoost1 = Math.max(0, 1 - dw1 / 0.15);
          const wBoost2 = Math.max(0, 1 - dw2 / 0.12);
          const waveGlow = (wBoost1 * wBoost1 * 2.6 + wBoost2 * wBoost2 * 1.4) * (over ? 1.2 : 0.7) * Math.max(0, ridge);
          let lum = groove ? 0.5 : (1.5 + ridge * 3.1 + arch + edgeShadow + waveGlow);
          if (!groove && waveGlow > 1.7 && ridge > 0.7) lum = 7.4;
          const idx = Math.max(0, Math.min(COPPER.length - 1, Math.floor(lum)));
          px(x, y, COPPER[idx]);
        }
      }
    }, K);

    // 2. Both brass terminal mounting lugs
    drawLug(16, 47, -0.32, f);
    drawLug(52, 21, Math.PI - 0.32, f);

    // 3. Traveling sparkle glints hopping along the sunlit braid ridges
    const s1 = (f + 4) % 48;
    if (s1 < 12) {
      const i = Math.floor(20 + (s1 / 12) * 32);
      const r = [0, 1, 2, 3, 2, 1, 0][Math.floor(s1 / 2)] || 0;
      if (r > 0) star(pts[i][0] - 1, pts[i][1] - 3, r, SPARK_GOLD);
    }
    const s2 = (f + 26) % 48;
    if (s2 < 12) {
      const i = Math.floor(58 + (s2 / 12) * 36);
      const r = [0, 1, 2, 3, 2, 1, 0][Math.floor(s2 / 2)] || 0;
      if (r > 0) star(pts[i][0] + 1, pts[i][1] - 2, r, SPARK_GOLD);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return braided_copper_strap_16bit;
},
function(){
const garden_bulb_planter_16bit = (() => {
  // 球根を植える円筒形の穴掘り器　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#1e1a24");
  const GREEN = [rgb("#1a3b25"), rgb("#286138"), rgb("#3c8c4c"), rgb("#62b862"), rgb("#9be082"), rgb("#cef2b6")];
  const STEEL = [rgb("#394558"), rgb("#596880"), rgb("#8192ab"), rgb("#aebdd1"), rgb("#dae5f2"), rgb("#ffffff")];
  const INSIDE = [rgb("#1e232e"), rgb("#2f384a"), rgb("#455066")];
  const SOIL = [rgb("#331d14"), rgb("#573222"), rgb("#7e4a31"), rgb("#a36744")];
  const RED_BTN = [rgb("#6e1824"), rgb("#b82c38"), rgb("#ec5b56"), rgb("#ff9b8f")];
  const MARK = rgb("#283142");
  const SPARK = rgb("#e6f7ff");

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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x - w / 2), Math.round(y - w / 2), w, w, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    if (r <= 0) return;
    part(() => {
      px(x, y, STEEL[5]);
      for (let i = 1; i <= r; i++) {
        const col = i === r ? SPARK : STEEL[5];
        px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
      }
    }, K);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    // Gentle plunge down & twist rotation simulating digging a bulb hole
    const plunge = Math.sin(a * 2) * 2.2;
    const twist = Math.sin(a); // -1..1
    const dy = Math.round(plunge);
    const cx = 34;

    // Ground soil puff ring softly appearing near plunge bottom
    const soilAmt = Math.max(0, Math.sin(a * 2 - 0.5));
    if (soilAmt > 0.08) {
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const spread = 13 + (i * 1.4) + soilAmt * 5.5;
        const sy = 56 - Math.sin(soilAmt * Math.PI) * (2 + (i % 3) * 2.2) + (i > 3 ? 2 : 0);
        const sx = cx + side * spread + twist * 1.5;
        const col = SOIL[i % SOIL.length];
        part(() => {
          rect(Math.round(sx), Math.round(sy), i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1, col);
        }, K);
      }
    }

    // Back inner wall of cylindrical steel cup (depth ellipse)
    const cupTopY = 30 + dy;
    const cupBotY = 53 + dy;
    const rx = 13;
    const ry = 4.2;

    // Rear serrated teeth peeks slightly behind front teeth
    part(() => {
      for (let x = -rx + 2; x <= rx - 2; x++) {
        const tx = (x + twist * 4.5 + 40) % 5.5;
        const tooth = tx < 2.7 ? tx / 2.7 : (5.5 - tx) / 2.8;
        const depth = Math.round(tooth * 3.2);
        const u = x / rx;
        const backCurve = -Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.4;
        for (let k = 0; k <= depth; k++) {
          px(cx + x, cupBotY + backCurve + k - 2, INSIDE[0]);
        }
      }
    }, K);

    // Side metal frame brackets connecting T-handle collar to cylinder rim
    const neckY = 20 + dy;
    part(() => {
      for (let s of [-1, 1]) {
        const armX = cx + s * (12.5 - Math.abs(twist) * 1.0);
        const baseX = cx + s * 4.5;
        // Slanted curved steel strap arm
        for (let t = 0; t <= 16; t++) {
          const p = t / 16;
          const x = baseX + (armX - baseX) * Math.pow(p, 0.72) + twist * (1 - p) * 1.0;
          const y = neckY + 2 + (cupTopY - neckY) * p;
          for (let w = -1; w <= 1; w++) {
            const idx = Math.max(0, Math.min(4, Math.round(2.6 - s * 0.9 - w * 0.45)));
            px(x + w, y, STEEL[idx]);
          }
        }
      }
    }, K);

    // Cylindrical steel hollow scoop body
    part(() => {
      // Hollow dark interior top opening
      for (let y = Math.floor(cupTopY - ry); y <= Math.ceil(cupTopY + ry); y++) {
        for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
          const u = (x - cx) / (rx - 1);
          const v = (y - cupTopY) / (ry - 0.3);
          if (u * u + v * v <= 1) {
            const shade = v < -0.15 ? 0 : (u < -0.2 ? 1 : 2);
            px(x, y, INSIDE[shade]);
          }
        }
      }
      // Front cylindrical curved outer wall with metallic sweep & twist shift
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx;
        const arcY = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const yTop = Math.round(cupTopY + arcY);
        const yBase = Math.round(cupBotY + arcY * 0.85);
        // Serrated saw-tooth blade along bottom rim
        const phase = (x - cx + twist * 6 + 60) % 6;
        const tooth = phase < 3 ? phase / 3 : (6 - phase) / 3;
        const toothLen = Math.round(tooth * 3.8);
        // Shimmering metallic band glides slightly with twist
        const specCenter = -0.45 + twist * 0.16;
        let lum = 2.6 + Math.exp(-Math.pow((u - specCenter) / 0.25, 2)) * 2.9 - Math.max(0, u - 0.3) * 2.2;
        if (Math.abs(u - 0.72) < 0.13) lum += 0.9; // rim bounce light

        for (let y = yTop; y <= yBase + toothLen; y++) {
          let idx = Math.floor(lum);
          if (y === yTop || y === yTop + 1) idx = Math.min(5, idx + 1); // rolled rim lip
          if (y >= yBase) idx = Math.min(5, Math.max(1, idx + 1 - Math.floor((y - yBase) / 2))); // sharpened steel edge
          idx = Math.max(0, Math.min(STEEL.length - 1, idx));
          px(x, y, STEEL[idx]);
        }

        // Front split/seam groove shifts slightly during twisting
        const seamX = twist * 5.2;
        if (Math.abs((x - cx) - seamX) < 0.7) {
          for (let y = yTop + 2; y <= yBase - 1; y++) {
            px(x, y, STEEL[0]);
            px(x + 1, y, STEEL[4]);
          }
        }
      }

      // Etched depth gauge ruler ticks on front face
      const gaugeX = cx - 4 + Math.round(twist * 4.5);
      if (Math.abs(gaugeX - cx) < rx - 3) {
        for (let t = 0; t < 4; t++) {
          const ty = cupTopY + 7 + t * 4;
          const tw = t % 2 === 0 ? 5 : 3;
          for (let i = 0; i < tw; i++) {
            const gx = gaugeX + i;
            if (Math.abs(gx - cx) < rx - 2) px(gx, ty, MARK);
          }
        }
        // Small vertical ruler stem
        for (let y = cupTopY + 7; y <= cupTopY + 19; y++) {
          px(gaugeX, y, MARK);
        }
      }
      // Subtle top rim highlight ring
      for (let x = cx - rx + 1; x <= cx + rx - 1; x++) {
        const u = (x - cx) / rx;
        const arcY = Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        px(x, Math.round(cupTopY - arcY), STEEL[3]);
      }
    }, K);

    // Side red spring-release trigger button on right bracket
    part(() => {
      const bx = cx + 12 + Math.round(twist * 0.6);
      const by = cupTopY - 4;
      rect(bx, by, 4, 5, RED_BTN[1]);
      rect(bx, by, 3, 2, RED_BTN[2]);
      px(bx, by, RED_BTN[3]);
      rect(bx, by + 4, 4, 1, RED_BTN[0]);
    }, K);

    // Green molded T-handle shaft & ergonomic crossbar at top
    const handleY = 12 + dy;
    part(() => {
      // Vertical stem collar
      for (let y = handleY + 2; y <= neckY + 3; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          const u = (x - cx) / 4;
          const lum = 2.6 - u * 1.4 + (y === neckY + 2 ? -0.9 : 0);
          px(x, y, GREEN[Math.max(0, Math.min(4, Math.round(lum)))]);
        }
      }
      // Wide rounded green T-bar grip (slight perspective foreshortening with twist)
      const hw = Math.round(19 - Math.abs(twist) * 1.8);
      for (let y = handleY - 4; y <= handleY + 4; y++) {
        for (let x = cx - hw; x <= cx + hw; x++) {
          const u = (x - cx) / hw;
          const v = (y - handleY) / 4.2;
          // Rounded capsule end caps
          if (Math.abs(u) > 0.78) {
            const cu = (Math.abs(u) - 0.78) / 0.22;
            if (cu * cu + v * v > 1.05) continue;
          }
          // Subtle grip ridges on left/right sides
          const ridge = (Math.abs(x - cx) > 6 && (x - cx) % 3 === 0 && v > 0.1) ? -0.8 : 0;
          let lum = 2.8 - v * 2.1 - u * 0.45 + ridge;
          if (v < -0.55 && Math.abs(u) < 0.7) lum += 1.0;
          px(x, y, GREEN[Math.max(0, Math.min(5, Math.round(lum)))]);
        }
      }
      // Subtle molded hanging slot highlight on center-top
      rect(cx - 2, handleY - 1, 5, 2, GREEN[0]);
      px(cx - 1, handleY, GREEN[1]);
    }, K);

    // Crisp metal glint sweeping along cylinder blade edge
    if (f % 24 < 7) {
      const r = [0, 1, 2, 3, 2, 1, 0][f % 24];
      if (r > 0) star(cx - 8 + Math.round(twist * 3), cupTopY + 12, r);
    }
    if ((f + 12) % 24 < 6) {
      const r = [0, 1, 2, 2, 1, 0][(f + 12) % 24];
      if (r > 0) star(cx + 9, cupBotY - 1, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return garden_bulb_planter_16bit;
},
function(){
const dental_explorer_probe_16bit = (() => {
  // 歯間を整える歯科用探針　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#162336");
  const STEEL = [rgb("#394d69"), rgb("#5d7696"), rgb("#89a3bf"), rgb("#b9cde0"), rgb("#e1edf7"), rgb("#ffffff")];
  const MINT = [rgb("#19635d"), rgb("#29968b"), rgb("#4ec7b8"), rgb("#94ebe0")];
  const SPARK_C = rgb("#9ceeff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function dot(x, y, r, c) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r * r) px(x + dx, y + dy, c);
      }
    }
  }
  function star(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      px(x, y, STEEL[5]);
      for (let i = 1; i <= r; i++) {
        const col = i === r ? SPARK_C : STEEL[5];
        px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
      }
    }, K);
  }

  // Smooth centerline from bottom-left angled tip -> center handle -> top-right curved shepherd hook tip
  function evalProbe(s, gleamPos) {
    // s in [0, 1] along instrument
    // Base axis runs along angle -45 deg; build local coordinates (u, v) then rotate by tilt
    let u, v, r, zone;
    if (s < 0.16) {
      // Lower bent explorer tip (angled sickle hook curving up)
      const t = s / 0.16;
      u = -31.5 + t * 11.5;
      v = -1.5 + Math.sin(t * Math.PI * 0.92) * 8.2;
      r = 0.7 + t * 1.1;
      zone = 0;
    } else if (s < 0.25) {
      // Tapered lower neck
      const t = (s - 0.16) / 0.09;
      u = -20 + t * 5.5;
      v = 0.4 * (1 - t);
      r = 1.8 + t * 1.5;
      zone = 1;
    } else if (s < 0.75) {
      // Sturdy hexagonal stainless steel handle with knurled grips & center clinical mint ring
      const t = (s - 0.25) / 0.5;
      u = -14.5 + t * 29;
      v = 0;
      r = 3.45;
      zone = Math.abs(t - 0.5) < 0.11 ? 3 : 2;
    } else if (s < 0.84) {
      // Tapered upper neck
      const t = (s - 0.75) / 0.09;
      u = 14.5 + t * 5.5;
      v = -0.3 * t;
      r = 3.3 - t * 1.5;
      zone = 1;
    } else {
      // Upper iconic curved shepherd's hook dental explorer tip
      const t = (s - 0.84) / 0.16;
      u = 20 + t * 12.2 - Math.pow(t, 2.2) * 2.5;
      v = -Math.sin(t * Math.PI * 1.12) * 9.0;
      r = 1.8 - t * 1.1;
      zone = 0;
    }
    const gBoost = Math.exp(-Math.pow((s - gleamPos) / 0.085, 2)) * 2.8;
    return { u, v, r, zone, gBoost };
  }

  function render(f) {
    const ph = f / 48;
    const angle = -Math.PI / 4 + Math.sin(ph * Math.PI * 2) * 0.06;
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const cx = 34, cy = 34;
    const gleamPos = ((ph * 1.25) % 1.25) - 0.12;

    part(() => {
      const steps = 190;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const { u, v, r, zone, gBoost } = evalProbe(s, gleamPos);
        const wx = cx + u * ca - v * sa;
        const wy = cy + u * sa + v * ca;
        const span = Math.ceil(r + 0.5);
        for (let dy = -span; dy <= span; dy++) {
          for (let dx = -span; dx <= span; dx++) {
            const dist = Math.hypot(dx, dy);
            if (dist > r + 0.15) continue;
            // Normal dot with light from top-left (-0.7, -0.7)
            const nx = (dx * ca + dy * sa) / (r || 1);
            const ny = (-dx * sa + dy * ca) / (r || 1);
            let lum = 2.6 - ny * 2.1 - nx * 0.15 + gBoost;
            if (zone === 2) {
              // Subtle diamond knurling texture on handle grip sections
              const knurl = Math.abs(((Math.round(u + 40) + Math.round(ny * 3.5 + 10)) % 2) - 0.5) < 0.25;
              const isGrip = Math.abs(u) > 4.5 && Math.abs(u) < 12.2;
              if (isGrip && knurl) lum -= 0.75;
              // Crisp cylindrical collar grooves marking grip bands
              if (Math.abs(Math.abs(u) - 4.0) < 0.45 || Math.abs(Math.abs(u) - 12.6) < 0.45) lum = 0.6;
            }
            if (zone === 3) {
              // Clean teal-mint medical band around center of handle
              const mi = Math.max(0, Math.min(MINT.length - 1, Math.floor(1.5 - ny * 1.6 + gBoost * 0.55)));
              px(wx + dx, wy + dy, gBoost > 2.2 && ny < -0.1 ? STEEL[5] : MINT[mi]);
            } else {
              const si = Math.max(0, Math.min(STEEL.length - 1, Math.floor(lum)));
              px(wx + dx, wy + dy, STEEL[si]);
            }
          }
        }
      }
      // Subtle extra razor-sharp tip highlight pixels
      const tTop = evalProbe(0.95, gleamPos);
      px(cx + tTop.u * ca - tTop.v * sa, cy + tTop.u * sa + tTop.v * ca, STEEL[5]);
      const tBot = evalProbe(0.05, gleamPos);
      px(cx + tBot.u * ca - tBot.v * sa, cy + tBot.u * sa + tBot.v * ca, STEEL[4]);
    }, K);

    // Subtle crisp sparkle twinkling near curved explorer hook tips
    const s1 = (f + 4) % 48;
    if (s1 < 9) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][s1];
      if (r > 0) star(54, 15, r);
    }
    const s2 = (f + 28) % 48;
    if (s2 < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][s2];
      if (r > 0) star(17, 55, r);
    }
    // Brief shine burst along handle middle
    const s3 = (f + 16) % 48;
    if (s3 < 6) {
      const r = [0, 1, 2, 2, 1, 0][s3];
      if (r > 0) star(33, 29, r);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_explorer_probe_16bit;
},
function(){
const banksia_cone_blossom_16bit = (() => {
  // 黄金のブラシ花咲くバンクシア　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#1c1c18");
  const STEM = [rgb("#3b2316"), rgb("#593620"), rgb("#7d4f30"), rgb("#a36c42")];
  const LEAF = [rgb("#193824"), rgb("#265732"), rgb("#3c7a3d"), rgb("#5c9f4b"), rgb("#87c466"), rgb("#b8e094")];
  const CONE = [rgb("#5e2c0f"), rgb("#8f4614"), rgb("#bf6918"), rgb("#e69722"), rgb("#fcc438"), rgb("#ffe675"), rgb("#fff8c7")];
  const POLLEN = rgb("#fff094");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  // Serrated banksia leaf helper
  function drawLeaf(bx, by, len, ang, width, sway, flip) {
    const ca = Math.cos(ang + sway), sa = Math.sin(ang + sway);
    const nx = -sa, ny = ca;
    part(() => {
      for (let s = 0; s <= len * 1.4; s++) {
        const t = s / (len * 1.4);
        const cx = bx + ca * (t * len) + nx * Math.sin(t * Math.PI) * (flip ? -2.2 : 2.2);
        const cy = by + sa * (t * len) + ny * Math.sin(t * Math.PI) * (flip ? -2.2 : 2.2);
        // Classic banksia saw-tooth serrated margin
        const tooth = 0.65 + 0.35 * Math.abs(Math.sin(t * Math.PI * 5.2));
        const hw = Math.sin(Math.pow(t, 0.72) * Math.PI) * width * tooth;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const v = hw > 0.2 ? w / hw : 0;
          let lum = 2.6 - t * 0.2 - v * (flip ? -1.4 : 1.4);
          if (Math.abs(w) < 0.75) lum += 1.5; // crisp pale center midrib
          if (Math.abs(v) > 0.85) lum -= 0.7;
          px(cx + nx * w, cy + ny * w, LEAF[Math.max(0, Math.min(LEAF.length - 1, Math.round(lum)))]);
        }
      }
    }, K);
  }

  // Pre-seed spiral golden stamens around cylinder cone
  const bristles = [];
  for (let row = 0; row < 15; row++) {
    const t = row / 14;
    const count = row === 0 || row === 14 ? 7 : (row === 1 || row === 13 ? 10 : 12);
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + row * 0.55;
      bristles.push({ t, a, row, k, seed: (row * 31 + k * 17) % 19 });
    }
  }

  function render(f) {
    const ph = f / 48;
    const sway = Math.sin(ph * Math.PI * 2) * 0.045;
    const waveY = ((ph * 1.4) % 1.4) - 0.2;

    // Back serrated leaves fanning symmetrically
    drawLeaf(32, 46, 25, -Math.PI * 0.78, 5.2, sway * 0.8, false);
    drawLeaf(36, 46, 25, -Math.PI * 0.22, 5.2, sway * 0.9, true);
    drawLeaf(31, 49, 24, Math.PI * 0.96, 5.0, sway * 1.1, false);
    drawLeaf(37, 49, 24, Math.PI * 0.04, 5.0, sway * 1.2, true);

    // Sturdy woody stem base
    part(() => {
      for (let y = 44; y <= 60; y++) {
        for (let x = 31; x <= 37; x++) {
          const u = (x - 34) / 3;
          const idx = Math.max(0, Math.min(STEM.length - 1, Math.round(1.8 - u * 1.2)));
          px(x, y, STEM[idx]);
        }
      }
    }, K);

    // Plush cylindrical banksia bottlebrush flower cone
    const coneCx = 34 + Math.round(sway * 18);
    const coneCy = 29;
    const coneH = 34;
    const coneW = 10.5;

    part(() => {
      // Dense golden-amber core brush silhouette
      for (let y = coneCy - 18; y <= coneCy + 17; y++) {
        const ty = (y - (coneCy - 18)) / 35; // 0 top .. 1 bottom
        const cap = Math.sin(Math.min(1, Math.max(0, ty)) * Math.PI);
        const hw = Math.max(3.5, Math.pow(cap, 0.36) * coneW);
        for (let x = Math.floor(coneCx - hw); x <= Math.ceil(coneCx + hw); x++) {
          const u = (x - coneCx) / hw;
          // Subtle spiral texture inside brush core
          const spiral = Math.sin(u * 4.5 + ty * 20) * 0.65;
          const wGlow = Math.max(0, 1 - Math.abs(ty - waveY) / 0.22);
          let lum = 2.6 - u * 1.5 - (ty - 0.35) * 1.1 + spiral + wGlow * 1.8;
          if (ty < 0.14) lum -= 0.45; // slightly toasted bronze crown
          px(x, y, CONE[Math.max(0, Math.min(CONE.length - 1, Math.floor(lum)))]);
        }
      }

      // Radiating curved tiny golden stamens/styles fanning outward from edges
      for (const b of bristles) {
        const y0 = (coneCy - 17) + b.t * (coneH - 1);
        const sinA = Math.sin(b.a);
        const cosA = Math.cos(b.a);
        if (cosA < -0.55) continue; // hidden rear
        const cap = Math.sin(Math.max(0.06, Math.min(0.94, b.t)) * Math.PI);
        const rad = Math.pow(cap, 0.36) * (coneW - 1.2);
        const x0 = coneCx + sinA * rad;
        const len = 3.2 + (b.seed % 3) * 0.7;
        const tilt = (b.t - 0.5) * 0.45;
        const x1 = x0 + sinA * len + (b.seed % 2 ? 0.5 : -0.5);
        const y1 = y0 + tilt * len - 0.8 + Math.sin(ph * Math.PI * 2 + b.seed) * 0.3;
        // Sunlight wave traveling up/down the golden cone
        const wGlow = Math.max(0, 1 - Math.abs(b.t - waveY) / 0.18);
        const baseShade = 2.8 - sinA * 1.2 + (cosA > 0.3 ? 0.6 : -0.5) + wGlow * 2.2;
        seg(x0, y0, x1, y1, CONE[Math.max(0, Math.min(5, Math.floor(baseShade)))]);
        // Bright glowing pollen tip
        const tipCol = wGlow > 0.35 ? CONE[6] : CONE[Math.max(3, Math.min(5, Math.floor(baseShade + 1.1)))];
        px(x1, y1, tipCol);
      }
    }, K);

    // Front pair of jagged dark-green leaves overlapping bottom stem collar
    drawLeaf(32, 51, 20, Math.PI * 0.74, 4.4, sway * 1.3, false);
    drawLeaf(36, 51, 20, Math.PI * 0.26, 4.4, sway * 1.4, true);

    // Tiny sunlit golden pollen motes drifting up gently around the cone (outlined lightly so they read on light backgrounds)
    const motes = [
      [20, 24, 0], [48, 26, 16], [24, 14, 32], [45, 16, 8]
    ];
    for (const [mx, my, off] of motes) {
      const t = ((f + off) % 48) / 48;
      if (t < 0.72) {
        const y = Math.round(my - t * 6);
        const x = Math.round(mx + Math.sin(t * Math.PI * 2 + off) * 1.8);
        px(x, y, CONE[5]);
        px(x + 1, y, CONE[3]);
      }
    }

    // Crisp sun twinkle on golden flower crest following shimmer wave
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp];
      const sx = f < 24 ? 27 : 40;
      const sy = f < 24 ? 21 : 33;
      if (r > 0) {
        part(() => {
          px(sx, sy, CONE[6]);
          for (let i = 1; i <= r; i++) {
            px(sx - i, sy, CONE[5]); px(sx + i, sy, CONE[5]);
            px(sx, sy - i, CONE[5]); px(sx, sy + i, CONE[5]);
          }
        }, K);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return banksia_cone_blossom_16bit;
},
function(){
const magnet_table_hockey_16bit = (() => {
  // 磁石で弾く卓上ミニ対戦盤　12fps・48コマ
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
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const K = rgb("#161c30");
  const WOOD_BLUE = [rgb("#1a3260"), rgb("#294d8c"), rgb("#3c72c4"), rgb("#629ee6"), rgb("#94c5f7")];
  const DECK = [rgb("#c5dff2"), rgb("#d9ecfa"), rgb("#eaf5fc")];
  const LINE_B = rgb("#7da8d6");
  const GOAL_RED = [rgb("#6e1a28"), rgb("#b82b38"), rgb("#eb5250")];
  const STRIKER = [rgb("#1a1c28"), rgb("#2f3447"), rgb("#4c536e"), rgb("#7d87a6")];
  const BALL = [rgb("#9aa6ba"), rgb("#d2dbe8"), rgb("#f2f6fc"), rgb("#ffffff")];
  const SPARK = rgb("#fff094");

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
  function poly(pts, cFn) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof cFn === "function" ? cFn(x, y) : cFn);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, cFn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof cFn === "function" ? cFn(x, y, u, v) : cFn);
      }
    }
  }

  // Convert normalized board coordinates (u: -1..1 left-right, v: -1..1 back-front) to 3/4 view pixels
  function proj(u, v) {
    const halfW = 19.5 + (v + 1) * 4.0;
    const x = 34 + u * halfW;
    const y = 31.5 + v * 17.5;
    return [x, y];
  }

  function drawStriker(u, v) {
    const [cx, cy] = proj(u, v);
    const scale = 0.88 + (v + 1) * 0.1;
    const rx = 4.6 * scale, ry = 2.6 * scale;
    // Soft grounded shadow ellipse
    oval(cx + 0.5, cy + 1.8, rx + 0.8, ry + 0.4, rgb("#89aac9"));
    part(() => {
      // Lower black magnet cylinder base
      for (let y = Math.round(cy - 1); y <= Math.round(cy + 1); y++) {
        oval(cx, y, rx, ry, (x, yy, uu, vv) => STRIKER[uu < -0.25 ? 2 : (uu > 0.35 ? 0 : 1)]);
      }
      // Upper sleek cap / knob handle
      const hy = cy - 4.2 * scale;
      for (let y = Math.round(hy + 1); y <= Math.round(cy - 1); y++) {
        oval(cx, y, rx * 0.58, ry * 0.65, (x, yy, uu) => STRIKER[uu < -0.2 ? 2 : (uu > 0.3 ? 0 : 1)]);
      }
      oval(cx, hy, rx * 0.64, ry * 0.68, (x, yy, uu, vv) => {
        if (uu < -0.2 && vv < -0.1) return STRIKER[3];
        if (uu > 0.35 || vv > 0.35) return STRIKER[1];
        return STRIKER[2];
      });
    }, K);
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    // Shift start phase so at frame 0 the bright white ball is flying cleanly in mid-rink between strikers!
    const ph = ((f + 6) % 48) / 48;
    // 2 smooth volleys per 48-frame loop
    const sub = (ph * 2) % 1;
    // Triangle bounce from front (v=0.68) to back (v=-0.64) and back
    const tri = sub < 0.5 ? sub * 2 : 2 - sub * 2;
    const bv = 0.68 - tri * 1.32;
    const bu = Math.sin(ph * Math.PI * 2) * 0.56;
    // Front black striker smoothly tracks and hits left-right!
    const p1u = Math.sin(ph * Math.PI * 2) * 0.66;
    const p1v = 0.66 + (tri < 0.14 ? (0.14 - tri) * 0.45 : 0);
    // Opponent striker counter-glides along back end
    const p2u = Math.sin(ph * Math.PI * 2 + 0.6) * 0.52;
    const p2v = -0.66;

    // 1. Sturdy blue wooden tabletop cabinet frame & front skirt
    part(() => {
      // Lower front skirt wall showing thick wood table height
      poly([[7, 50], [61, 50], [61, 59], [7, 59]], (x, y) => {
        const grain = ((x * 3 + y * 5) % 17 === 0) ? 0 : 1;
        return y >= 57 ? WOOD_BLUE[0] : (y === 50 ? WOOD_BLUE[3] : WOOD_BLUE[grain]);
      });
      // Left & right subtle side beveled rims
      poly([[11, 12], [57, 12], [61, 50], [7, 50]], (x, y) => {
        const topBevel = y < 15 ? 4 : (y > 46 ? 2 : 3);
        const edgeSide = x < 14 || x > 54 ? -1 : 0;
        const woodGrain = ((y * 7 + x) % 19 === 0) ? -1 : 0;
        return WOOD_BLUE[Math.max(0, Math.min(4, topBevel + edgeSide + woodGrain))];
      });
      // Recessed inner deck rim shadow
      poly([[14, 15], [54, 15], [57, 47], [11, 47]], WOOD_BLUE[0]);
      // Bright smooth light-blue playing deck surface
      poly([[15, 17], [53, 17], [56, 46], [12, 46]], (x, y) => {
        const bands = Math.floor((y - 17) / 10);
        return DECK[Math.min(2, bands === 1 ? 2 : 1)];
      });
    }, K);

    // 2. Printed court markings: center line, center circle, red goal pockets
    for (let x = 14; x <= 54; x++) px(x, 31, LINE_B);
    for (let t = 0; t < 48; t++) {
      const ca = t * Math.PI * 2 / 48;
      const [cx, cy] = proj(Math.cos(ca) * 0.25, Math.sin(ca) * 0.28);
      px(cx, cy, LINE_B);
    }
    // Red circular magnet-goal pits at top & bottom center
    oval(34, 19.5, 4.8, 2.0, GOAL_RED[1]);
    oval(34, 19.8, 3.6, 1.3, GOAL_RED[0]);
    oval(34, 43.2, 5.4, 2.3, GOAL_RED[1]);
    oval(34, 43.6, 4.0, 1.5, GOAL_RED[0]);

    // Red corner bumper notches & brass screw dots on blue wooden corners
    for (const [sx, sy] of [[12, 13], [56, 13], [9, 48], [59, 48]]) {
      px(sx, sy, WOOD_BLUE[4]);
    }
    // Subtle score markers notched on the front wood edge
    rect(16, 53, 2, 3, BALL[2]);
    rect(20, 53, 2, 3, BALL[2]);
    rect(46, 53, 2, 3, GOAL_RED[2]);

    // 3. Draw back striker, bouncing white ball (+ trail), and front sliding black striker in depth order!
    drawStriker(p2u, p2v);

    // Crisp motion streak behind the white ball
    const prevTri = ((sub - 0.06 + 1) % 1) < 0.5 ? ((sub - 0.06 + 1) % 1) * 2 : 2 - ((sub - 0.06 + 1) % 1) * 2;
    const [bx, by] = proj(bu, bv);
    const [tx, ty] = proj(Math.sin((ph - 0.03) * Math.PI * 2) * 0.56, 0.68 - prevTri * 1.32);
    px((bx + tx) / 2, (by + ty) / 2 - 1, BALL[2]);
    px(tx, ty - 1, DECK[2]);

    // White bouncing ball with grounded shadow
    oval(bx + 0.5, by + 1.2, 2.4, 1.2, rgb("#89aac9"));
    part(() => {
      oval(bx, by - 1.5, 2.5, 2.4, (x, y, uu, vv) => {
        if (uu < -0.15 && vv < -0.15) return BALL[3];
        if (uu > 0.35 || vv > 0.35) return BALL[0];
        return BALL[2];
      });
    }, K);

    drawStriker(p1u, p1v);

    // Impact star burst right when ball ricochets off front/back striker!
    if (tri < 0.1 || tri > 0.9) {
      const ix = bx, iy = by - 2;
      part(() => {
        px(ix, iy, BALL[3]);
        px(ix - 2, iy, SPARK); px(ix + 2, iy, SPARK);
        px(ix, iy - 2, SPARK); px(ix, iy + 2, SPARK);
      }, K);
    }
    // Crisp specular streak across upper wooden bezel
    const glintX = 14 + ((f * 2) % 42);
    px(glintX, 13, BALL[3]);
    if (glintX + 1 < 56) px(glintX + 1, 13, WOOD_BLUE[4]);
  }

  return function(frame = 0) {
    main.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnet_table_hockey_16bit;
}
]);
