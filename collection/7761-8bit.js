window.pixelBatch("7761-8bit",[
function(){
const fragile_glass_walkway_8bit = (() => {
  // ひびが走って光る透明な空中ガラス足場　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const b = Math.round(wave(f, 48));
    // 銀枠つきの厚いガラス板
    poly([[6, 4 + b], [17, 4 + b], [20, 13 + b], [3, 13 + b]], "#c7d2e6");
    poly([[7, 5 + b], [16, 5 + b], [19, 12 + b], [4, 12 + b]], "#62c4ee");
    poly([[7, 6 + b], [10, 6 + b], [6, 11 + b], [5, 11 + b]], "#b8ecff");
    line(16, 9 + b, 14, 11 + b, "#b8ecff");
    rect(3, 14 + b, 18, 2, "#3a94cc"); rect(3, 14 + b, 18, 1, "#a8e4fa"); rect(4, 16 + b, 16, 1, "#24699c");
    rect(3, 14 + b, 2, 2, "#eef4ff"); rect(19, 14 + b, 2, 2, "#8d9ab8");
    // 走る亀裂光
    const crack = [[10, 5], [11, 6], [11, 7], [12, 8], [13, 8], [13, 9], [12, 10], [13, 11], [14, 12]];
    const branch = [[14, 7], [15, 7], [16, 6], [11, 9], [10, 10], [9, 10], [8, 11]];
    const n = Math.round(pulse(f, 6, 16, 28, 40) * crack.length);
    crack.slice(0, n).forEach(([x, y]) => { px(x, y + b, "#ffffff"); px(x + 1, y + b, "#1c5c94"); });
    branch.slice(0, Math.max(0, n - 3)).forEach(([x, y]) => px(x, y + b, "#ffffff"));
    // 浮遊する欠片
    for (const [x, y, p] of [[5, 19, 0], [11, 20, 2], [17, 19, 4]]) {
      const d = Math.round(wave(f, 24, p) * 0.5);
      part(() => { rect(x, y + d, 2, 1, "#b8ecff"); px(x + 1, y + d, "#3a94cc"); });
    }
    spark(19, 4, pulse(f, 14, 17, 20, 26), "#48b8f0");
    spark(4, 5, pulse(f, 34, 38, 40, 46), "#48b8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fragile_glass_walkway_8bit;
},
function(){
const bg_desert_star_caravan_8bit = (() => {
  // 三日月と砂丘の稜線を進む夜の隊商遠景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }

  function scene(f) {
    // 夜空と地平の残照
    rect(4, 3, 16, 18, "#1c2368"); rect(3, 4, 18, 16, "#1c2368");
    rect(3, 8, 18, 2, "#4a3c8c"); rect(3, 10, 18, 2, "#c0607c"); rect(3, 12, 18, 3, "#f8a060"); rect(3, 15, 18, 2, "#ffd080");
    // 三日月
    art(15, 4, ["YY.", ".YY", ".YY", "YY."], { Y: "#ffe370" });
    // 瞬く星
    [[5, 5], [9, 4], [12, 6], [7, 7], [19, 9], [13, 3]].forEach(([x, y], i) => {
      const v = wave(f, 24, i * 1.7);
      px(x, y, v > 0.3 ? "#ffffff" : v > -0.5 ? "#a8b4f0" : "#4c58a8");
      if (v > 0.9) { px(x - 1, y, "#8894e0"); px(x + 1, y, "#8894e0"); }
    });
    // 砂丘の尾根
    for (let x = 3; x <= 20; x++) {
      const top = Math.round(16.5 + Math.sin(x * 0.4 + 0.5) * 0.7);
      for (let y = top; y <= (x === 3 || x === 20 ? 19 : 20); y++) px(x, y, y === top ? "#e88850" : y > 18 ? "#5c2850" : "#8c3c58");
    }
    // 尾根を進むラクダとランタン
    const step = Math.floor(f / 6) % 2;
    const t = 9 + step;
    ["........cc.", "........ccc", "..cc....c..", ".cccc..cc..", "cccccccc...", "ccccccc...."].forEach((row, j) => {
      for (let k = 0; k < row.length; k++) if (row[k] === "c") dot(5 + k, t + j, "#150f30");
    });
    for (const l of step ? [0, 3, 6] : [1, 4, 5]) for (let y = t + 6; y <= 17; y++) dot(5 + l, y, "#150f30");
    const lit = wave(f, 16) > 0;
    dot(16, t + 2, "#150f30"); dot(16, t + 3, lit ? "#fffbd0" : "#ffe060"); dot(17, t + 3, lit ? "#ffe060" : "#f07820"); dot(16, t + 4, "#e85020"); dot(17, t + 4, "#e85020");
    const m = f % 48;
    if (m < 8) { px(11 - m, 4 + m / 2, "#ffffff"); px(12 - m, 4 + (m - 1) / 2, "#8894e0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bg_desert_star_caravan_8bit;
},
function(){
const toy_wooden_bowling_animals_8bit = (() => {
  // 動物顔の木製ピンが並ぶ室内ボウリング　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const hit = pulse(f, 16, 22, 30, 44);
    const tilt = i => Math.round(wave(f, 8, i * 2) * hit);
    function pin(x, t, body, stripe) {
      poly([[x + 1, 11], [x + 3, 11], [x + 4, 15], [x + 4, 17], [x + 3, 18], [x + 1, 18], [x, 17], [x, 15]], "#f0c480");
      rect(x, 14, 5, 2, body); px(x + 2, 14, stripe);
      px(x + 4, 17, "#c08840"); px(x + 3, 18, "#c08840");
    }
    // クマ
    part(() => {
      const t = tilt(0);
      pin(3, t, "#2f8ce8", "#ffe066");
      px(3 + t, 5, "#a86830"); px(7 + t, 5, "#a86830");
      rect(3 + t, 6, 5, 5, "#c8843c"); rect(4 + t, 9, 3, 2, "#f4d0a0");
      px(4 + t, 8, K); px(6 + t, 8, K); px(5 + t, 9, "#5a3018");
    });
    // ウサギ
    part(() => {
      const t = tilt(1);
      pin(9, t, "#f0509c", "#ffffff");
      rect(10 + t, 3, 1, 4, "#ffffff"); rect(12 + t, 3, 1, 4, "#ffffff"); px(10 + t, 4, "#ff9cc0"); px(12 + t, 4, "#ff9cc0");
      rect(9 + t, 6, 5, 5, "#ffffff"); px(10 + t, 8, K); px(12 + t, 8, K);
      px(11 + t, 9, "#ff6a98"); px(9 + t, 9, "#ffc0d4"); px(13 + t, 9, "#ffc0d4");
    });
    // パンダ
    part(() => {
      const t = tilt(2);
      pin(15, t, "#28a858", "#ffe066");
      rect(15 + t, 5, 2, 2, "#3c3450"); rect(18 + t, 5, 2, 2, "#3c3450");
      rect(15 + t, 6, 5, 5, "#ffffff"); px(15 + t, 5, "#3c3450"); px(19 + t, 5, "#3c3450");
      px(16 + t, 8, "#3c3450"); px(18 + t, 8, "#3c3450"); px(17 + t, 9, K);
    });
    // 転がる赤い木球
    const roll = f < 20 ? f / 20 : f < 44 ? 1 - (f - 20) / 24 : 0;
    const bx = 4 + roll * 7;
    part(() => {
      oval(bx, 18.5, 2.6, 2.6, "#e8303c");
      const a = bx * 1.2;
      px(bx + Math.cos(a) * 1.3, 18.5 + Math.sin(a) * 1.3, "#ffb0b0");
      px(bx - Math.cos(a) * 1.3, 18.5 - Math.sin(a) * 1.3, "#a01028");
    });
    if (f >= 20 && f < 28) { dot(bx + 3, 17, "#ffc020"); dot(bx + 4, 20, "#ffc020"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_wooden_bowling_animals_8bit;
},
function(){
const resistance_band_loop_8bit = (() => {
  // 伸縮して筋力を鍛える鮮やかなゴム運動帯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const s = pulse(f, 6, 20, 26, 34) - pulse(f, 34, 37, 38, 41) * 0.3 + pulse(f, 41, 43, 44, 47) * 0.12;
    const rx = 5 + s * 1.2, ry = 5.8 - s * 1.4, th = 1.8 - s * 0.2;
    function band(cx, cy, c, l, d) {
      for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
        const o = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        const i = ((x - cx) / Math.max(1, rx - th)) ** 2 + ((y - cy) / Math.max(1, ry - th)) ** 2;
        if (o <= 1.05 && i > 1) px(x, y, y - cy + (x - cx) * 0.4 < -2 ? l : y - cy + (x - cx) * 0.4 > 2.5 ? d : c);
      }
    }
    const lx = 9 - s * 0.5, rxp = 14 + s * 0.5;
    part(() => band(lx, 9.5, "#ff6a78", "#ffb0b4", "#c83858"));
    part(() => band(rxp, 13.5, "#38c4ee", "#a8ecff", "#1478b8"));
    // 交差部はピンクを手前に
    part(() => {
      for (let y = 12; y <= 17; y++) for (let x = 8; x <= 11; x++) {
        const o = ((x - lx) / rx) ** 2 + ((y - 9.5) / ry) ** 2;
        const i = ((x - lx) / Math.max(1, rx - th)) ** 2 + ((y - 9.5) / Math.max(1, ry - th)) ** 2;
        if (o <= 1.05 && i > 1) px(x, y, y > 13 ? "#c83858" : "#ff6a78");
      }
    });
    if (s > 0.6) {
      for (let k = 0; k < 2; k++) { dot(3 + k, 18 - k, "#ffb020"); dot(3 + k, 18 + k, "#ffb020"); dot(20 - k, 4 - k, "#ffb020"); dot(20 - k, 4 + k, "#ffb020"); }
      dot(5, 18, "#ffb020"); dot(18, 4, "#ffb020");
    }
    spark(19, 20, pulse(f, 0, 3, 5, 9), "#8fe4ff");
    spark(4, 3, pulse(f, 24, 27, 29, 33), "#ffb0b4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return resistance_band_loop_8bit;
},
function(){
const beefeater_tudor_bonnet_8bit = (() => {
  // 金の帯飾りが巻かれた平たい丸帽チュードル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const sw = wave(f, 48);
    const t = Math.round(sw);
    // つば
    oval(11.5, 17, 8.5, 3.4, "#453660");
    oval(11.5, 16, 8, 2, "#5c4a80");
    // 胴
    part(() => {
      rect(6, 10, 12, 7, "#2e2446");
      rect(6, 13, 12, 3, "#f8f4ee");
      for (let x = 6; x <= 17; x++) {
        const k = (x + 1) % 4;
        px(x, 14, k < 2 ? "#e02c40" : "#ffc828");
      }
      rect(6, 12, 12, 1, "#ffc828"); rect(6, 16, 12, 1, "#c88c18");
    });
    // ひだ寄せクラウン
    part(() => {
      oval(11.5 + t, 7.5, 8.2, 3.8, "#44365f");
      for (const [dx, dy] of [[-6, -1], [-5, 2], [-3, -3], [0, 3], [3, -3], [5, 2], [6, -1]]) {
        line(11.5 + t, 7, 11.5 + t + dx, 7.5 + dy, "#2a2040");
      }
      for (const [dx, dy] of [[-7, 0], [-5, -2], [-1, -3], [-3, 2], [5, -2]]) px(11.5 + t + dx * 0.9, 7.5 + dy, "#8470ac");
      rect(11 + t, 6, 2, 2, "#6c5a94");
    });
    // 紅白の飾り結び
    part(() => {
      oval(18, 14, 2, 2, "#e02c40"); px(18, 14, "#ffc828"); px(17, 13, "#ffffff");
      line(18, 16, 18 + t, 19, "#f8f4ee"); line(19, 16, 20 + t, 18, "#e02c40");
    });
    const gx = 6 + (f % 24) * 0.55;
    dot(gx, 12, "#ffffff"); dot(gx - 1, 12, "#fff0a0");
    spark(gx, 12, pulse(f % 24, 6, 9, 11, 14), "#fff0a0");
    spark(5, 4, pulse(f, 28, 33, 36, 42), "#c8b4f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return beefeater_tudor_bonnet_8bit;
},
function(){
const oat_milk_maple_latte_8bit = (() => {
  // 楓蜜の泡がとろけるオーツミルクラテ杯　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    // 受け皿
    oval(10.5, 19.5, 8.4, 1.8, "#7ccfb0"); rect(5, 21, 12, 1, "#3f9880");
    // 取っ手
    part(() => { rect(15, 12, 5, 2, "#f0cc90"); rect(18, 13, 2, 4, "#f0cc90"); rect(15, 16, 4, 2, "#c08c50"); });
    // マグ
    part(() => {
      poly([[4, 10], [16, 10], [15, 17], [13, 19], [7, 19], [5, 17]], "#f0cc90");
      line(5, 12, 6, 17, "#ffe8bc"); line(15, 11, 14, 17, "#c08c50"); line(13, 18, 8, 18, "#c08c50");
      art(8, 13, ["..m..", "m.m.m", "mmmmm", ".mmm.", "..d.."], { m: "#d8701c", d: "#8a4010" });
    });
    // ふわふわ泡
    const puff = wave(f, 24) > 0.3 ? 1 : 0;
    part(() => { rect(4, 10, 13, 1, "#a86c38"); });
    part(() => {
      oval(7, 9, 3, 2.2, "#fffaf0"); oval(13, 9, 3.4, 2.2, "#fffaf0"); oval(10, 8 - puff * 0.5, 3.6, 2.8 + puff * 0.4, "#fffaf0");
      rect(5, 10, 11, 1, "#b87840");
    });
    // 楓蜜の筋
    for (const [x, y] of [[6, 8], [7, 7], [8, 8], [9, 7], [10, 6], [11, 7], [12, 8], [13, 7], [14, 8], [15, 9]]) px(x, y, "#e08818");
    const drip = Math.round(pulse(f, 4, 24, 36, 47) * 3);
    rect(8, 9, 1, 2 + drip, "#e08818"); px(8, 10 + drip, "#ffb830");
    rect(14, 9, 1, 2, "#e08818");
    const gl = [[6, 8], [7, 7], [9, 7], [10, 6], [11, 7], [13, 7]][Math.floor(f / 4) % 6];
    dot(gl[0], gl[1], "#fff0a0");
    // 湯気
    for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) {
      if ((k + 48 - Math.floor(f / 3) + j * 2) % 4 === 3) continue;
      dot([8, 13][j] + Math.round(wave(f, 24, k * 1.6 + j * 2)), 4 - k, "#a89cc0");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return oat_milk_maple_latte_8bit;
},
function(){
const enamel_cloisonne_jar_8bit = (() => {
  // 深い青地に金線と牡丹が咲く七宝焼の蓋壺　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    // 壺の胴
    oval(11.5, 13.5, 8, 6.5, "#1f3cae");
    rect(8, 6, 8, 2, "#1f3cae");
    for (let y = 8; y <= 20; y++) for (let x = 2; x <= 21; x++) {
      if (!g[y * S + x]) continue;
      if ((x - 8) ** 2 + (y - 11) ** 2 < 8) px(x, y, "#3c64e0");
      if (x - 11.5 + (y - 13.5) > 7) px(x, y, "#142672");
    }
    rect(7, 20, 10, 2, "#ffc828"); rect(8, 21, 8, 1, "#c88c18");
    // 金線の牡丹
    art(7, 9, [
      "...gggg...",
      "..gPPPPg..",
      ".gPpgPpPg.",
      "gPPgWWgPPg",
      "gPpPgggPpg",
      ".gPPgPPPg.",
      "..gggggg.."
    ], { g: "#ffd848", P: "#ff5c9c", p: "#ffa8c8", W: "#fff0a0" });
    art(4, 15, ["gg...", ".GGg.", "..gg."], { g: "#ffd848", G: "#28b080" });
    art(15, 15, ["...gg", ".gGG.", ".gg.."], { g: "#ffd848", G: "#28b080" });
    px(5, 10, "#ffd848"); px(6, 9, "#ffd848"); px(18, 10, "#ffd848"); px(17, 9, "#ffd848");
    // 蓋とつまみ
    part(() => {
      rect(7, 6, 10, 2, "#ffc828"); rect(8, 5, 8, 1, "#2c50c8"); rect(9, 4, 6, 1, "#4470e8");
      px(8, 7, "#fff0a0"); px(12, 7, "#c88c18");
    });
    part(() => { rect(11, 3, 2, 1, "#ffc828"); px(11, 3, "#fff0a0"); });
    // 走るきらめき
    for (let y = 4; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const i = y * S + x;
      if (x + y === 6 + f && (g[i] === "#ffd848" || g[i] === "#ffc828" || g[i] === "#1f3cae" || g[i] === "#3c64e0")) g[i] = g[i][1] === "f" ? "#ffffff" : "#7ca0ff";
    }
    spark(15, 3, pulse(f, 6, 10, 14, 20), "#ffe066");
    spark(5, 19, pulse(f, 24, 28, 32, 38), "#ffe066");
    spark(19, 8, pulse(f, 36, 40, 42, 47), "#ffe066");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return enamel_cloisonne_jar_8bit;
},
function(){
const raw_rubber_crepe_sheet_8bit = (() => {
  // 波模様にプレスされた天然ゴムのクレープシート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const j = pulse(f, 4, 12, 14, 22) * 1 - pulse(f, 22, 27, 28, 33) * 0.7 + pulse(f, 33, 37, 38, 43) * 0.35;
    const off = x => Math.round(j * Math.sin((x - 3) / 16 * Math.PI) * 2.2);
    for (let x = 3; x <= 18; x++) {
      const top = Math.round(11 - (x - 3) * 0.4) - off(x);
      for (let y = 0; y < 8; y++) {
        const wv = (y + Math.round(Math.sin(x * 1.6) * 0.8) + 8) % 3;
        px(x, top + y, wv === 0 ? "#d8a868" : wv === 1 ? "#f8dca8" : "#ecc68c");
      }
      px(x, top, "#fff0cc");
      rect(x, top + 8, 1, 2, "#b88048");
      px(x, top + 10, "#94603a");
    }
    // 丸まった端
    const c = off(17);
    part(() => {
      oval(18, 9 - c, 3, 4.6, "#f8dca8");
      rect(17, 6 - c, 1, 6, "#fff0cc"); rect(20, 7 - c, 1, 5, "#d8a868");
    });
    part(() => {
      oval(17.5, 12.5 - c, 2.4, 2.4, "#ecc68c");
      px(17, 12 - c, "#94603a"); px(18, 12 - c, "#94603a"); px(18, 13 - c, "#b88048"); px(16, 13 - c, "#b88048"); px(17, 14 - c, "#b88048");
    });
    spark(6, 5, pulse(f, 14, 18, 22, 28), "#ffd880");
    spark(14, 20, pulse(f, 32, 36, 40, 46), "#ffd880");
    if (f >= 10 && f < 18) { dot(3, 4, "#c89058"); dot(5, 3, "#c89058"); dot(20, 18, "#c89058"); dot(19, 20, "#c89058"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return raw_rubber_crepe_sheet_8bit;
},
function(){
const cuatro_venezuela_guitar_8bit = (() => {
  // 軽快な四弦が響く南米の小型弦楽器クアトロ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const strum = f % 12;
    const amp = strum < 7;
    // ネックとヘッド
    line(11, 12, 17, 6, "#8a4a1c"); line(12, 13, 18, 7, "#5c2c10"); line(10, 11, 16, 5, "#b06828");
    part(() => {
      poly([[16, 4], [19, 2], [21, 4], [19, 7]], "#a85c20");
      px(17, 2, "#f4f0e8"); px(21, 6, "#f4f0e8"); px(19, 4, "#f4f0e8");
    });
    // 小ぶりな胴
    part(() => {
      oval(8, 16, 5.3, 4.8, "#d8842c");
      oval(11.5, 13, 3.8, 3.8, "#d8842c");
      for (let y = 9; y <= 21; y++) for (let x = 2; x <= 16; x++) {
        if (!g[y * S + x]) continue;
        if (y - x * 0.2 > 18) px(x, y, "#9a5018");
        if ((x - 5) ** 2 + (y - 14) ** 2 < 4) px(x, y, "#f4ac48");
      }
    });
    art(8, 16, ["..dd", ".ddd", "ddd."], { d: "#2a2036" });
    oval(9.5, 13.5, 1.6, 1.6, "#3a1c0c");
    line(5, 16, 8, 19, "#4a240c");
    // 震える四弦
    const vib = amp ? (f % 2 ? 1 : 0) : 0;
    for (let i = 0; i <= 12; i++) {
      const x = 6 + i, y = 17 - i;
      const bend = i > 1 && i < 8 ? vib : 0;
      px(x - bend, y - bend, i % 2 ? "#fff8e0" : "#ffe8a8");
      if (i < 7) px(x + 1 + bend, y + bend, i % 2 ? "#e8d0a0" : "#fff8e0");
    }
    if (amp) { dot(3, 12 - (f % 2), "#ffb030"); dot(4, 10 + (f % 2), "#ffb030"); }
    for (const [k, x, y, c] of [[0, 4, 8, "#e83870"], [24, 17, 16, "#2888e8"]]) {
      const t = (f + 48 - k) % 48;
      if (t > 28) continue;
      const u = y - Math.floor(t / 6);
      dot(x, u, c); dot(x + 1, u, c); dot(x + 1, u - 1, c); dot(x + 1, u - 2, c); dot(x + 1, u - 3, c); dot(x + 2, u - 2, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return cuatro_venezuela_guitar_8bit;
},
function(){
const swan_curved_neck_8bit = (() => {
  // S字に優雅に曲がる白鳥の長い首　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const s = Math.round(wave(f, 48));
    const nod = Math.round(pulse(f, 10, 20, 30, 40) * 2);
    // 胸の羽毛
    oval(11.5, 18.5, 7.5, 2.6, "#ffffff");
    poly([[16, 16], [20, 14], [19, 19]], "#ffffff");
    for (let x = 7; x <= 15; x += 3) { px(x, 19, "#a8b8e0"); px(x + 1, 18, "#a8b8e0"); }
    rect(8, 20, 8, 1, "#96a4cc");
    // S字の長い首
    const hx = 9 + s - (nod > 1 ? 1 : 0), hy = 5 + nod;
    const P = [[9, 17], [13, 15], [15, 13], [15 + s * 0.5, 11], [13 + s, 9 + nod * 0.5], [11 + s, 7 + nod], [hx + 2, hy]];
    part(() => {
      for (let i = 0; i < P.length - 1; i++) {
        const [ax, ay] = P[i], [bx, by] = P[i + 1];
        for (let k = 0; k <= 4; k++) {
          const x = Math.round(ax + (bx - ax) * k / 4), y = Math.round(ay + (by - ay) * k / 4);
          rect(x - 1, y - 1, 3, 2, "#ffffff"); px(x + 1, y, "#b4c2e8");
        }
      }
    });
    // 頭と橙のくちばし
    part(() => {
      rect(hx, hy - 2, 3, 1, "#ffffff"); rect(hx - 1, hy - 1, 5, 3, "#ffffff");
      rect(hx - 4, hy, 3, 2, "#ff9020"); px(hx - 5, hy + 1, "#d86010"); px(hx - 4, hy, "#ffc050");
      px(hx - 1, hy, K); px(hx - 1, hy + 1, K); px(hx, hy, K); px(hx + 1, hy - 1, K);
    });
    const d = f % 24;
    if (d < 14) { dot(19 - d / 8, 3 + d / 3, "#8c9cd0"); dot(20 - d / 8, 3 + d / 3, "#8c9cd0"); }
    spark(4, 14, pulse(f, 4, 9, 12, 18), "#48b8f0");
    spark(19, 9, pulse(f, 28, 33, 36, 42), "#48b8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return swan_curved_neck_8bit;
}
]);
