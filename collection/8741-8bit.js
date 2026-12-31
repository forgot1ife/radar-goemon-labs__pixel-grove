window.pixelBatch("8741-8bit",[
function(){
const sci_sea_urchin_cleavage_8bit = (() => {
  // ウニ卵の卵割　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = (f + 28) % 48;
  // 顕微鏡のシャーレ
  ell(11, 11, 9.4, 9.4, '#78b8e0'); ell(11, 11, 8.2, 8.2, '#d8f2ff'); ell(11.5, 11.5, 7.2, 7.2, '#c4e8fc');
  line(4, 8, 8, 4, '#ffffff'); px(18, 14, '#ffffff'); px(17, 16, '#ffffff');
  const cell = (x, y, r) => {
    ell(x, y, r + 0.7, r + 0.7, '#a86414');
    ell(x, y, r, r, '#f4b428');
    ell(x - r * 0.25, y - r * 0.25, r * 0.6, r * 0.6, '#ffdc60');
    px(x - r * 0.45, y - r * 0.45, '#fffbe0');
    if (r > 1.6) px(x + r * 0.2, y + r * 0.2, '#c87c18');
  };
  if (t < 8) {
    cell(11, 11, 5.4);
    if (t >= 4) { px(11, 5, '#a86414'); px(11, 6, '#a86414'); px(11, 16, '#a86414'); px(11, 17, '#a86414'); }
  } else if (t < 20) {
    const k = Math.min(1, (t - 8) / 5);
    cell(9.6 - k * 1.6, 11, 3.6); cell(12.4 + k * 1.6, 11, 3.6);
  } else if (t < 34) {
    const k = Math.min(1, (t - 20) / 5);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) cell(11 + sx * 3.2, 11 + sy * (1.5 + k * 1.7), 2.4);
  } else {
    const k = Math.min(1, (t - 34) / 5);
    const pos = [[11, 5.5], [15, 7], [16.5, 11], [15, 15], [11, 16.5], [7, 15], [5.5, 11], [7, 7]];
    cell(11, 11, 2);
    for (const [x, y] of pos) cell(Math.round(11 + (x - 11) * (0.7 + k * 0.3)), Math.round(11 + (y - 11) * (0.7 + k * 0.3)), 1.5);
  }
  if (t % 16 < 6) spark(17, 5, t % 16 < 3 ? 1 : 0, '#ffffff');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sci_sea_urchin_cleavage_8bit;
},
function(){
const terr_lava_hornito_chimney_8bit = (() => {
  // 溶岩の噴気岩丘　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 積み重なった溶岩の煙突
  const rows = [[9, 5], [8, 7], [9, 6], [8, 8], [7, 9], [7, 10], [6, 11], [5, 13], [4, 15]];
  rows.forEach(([x, w], j) => {
    const y = 9 + j;
    rect(x, y, w, 1, '#453a4c');
    px(x, y, '#8c7c94'); px(x + 1, y, '#6c5c74'); px(x + w - 1, y, '#2c2434');
    for (let i = 3; i < w - 1; i += 4) { px(x + i + (j % 2), y, '#2c2434'); px(x + i - 1 + (j % 2), y, '#6c5c74'); }
  });
  // 溶岩台地
  rect(2, 18, 19, 3, '#342a3c'); rect(2, 20, 19, 1, '#221a2c');
  for (const x of [2, 5, 17, 19]) px(x, 17, '#453a4c');
  px(4, 18, '#8c7c94'); px(15, 18, '#8c7c94'); px(9, 18, '#6c5c74');
  // 赤い亀裂
  const hot = f % 24 < 12;
  const c1 = hot ? '#ff8c18' : '#f04818', c2 = hot ? '#f04818' : '#b82014';
  [[3, 19], [4, 20], [5, 19], [8, 20], [9, 19], [14, 19], [15, 20], [18, 19], [19, 19]].forEach(([x, y], i) => px(x, y, i % 2 ? c2 : c1));
  px(12, 12, c2); px(11, 13, c1); px(11, 14, c2); px(13, 16, c1);
  // 火口の照り返し
  rect(9, 8, 5, 1, '#f04818'); rect(10, 8, 3, 1, hot ? '#ffe040' : '#ff8c18'); rect(10, 9, 3, 1, '#b82014');
  px(8, 8, '#8c7c94'); px(14, 8, '#453a4c');
  // ゆらめく白煙
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    const y = 6 - Math.floor(t / 11), x = 11 + Math.round(Math.sin(t / 7 + k) * 1.2);
    const r = t < 12 ? 1 : t < 36 ? 1.8 : 1.2;
    if (y >= 3) { ell(x, y, r, r, '#c4c4d8'); px(x, y - 1, '#ffffff'); px(x - 1, y, '#ffffff'); }
  }
  const e = f % 16;
  if (e < 10) { dot(8 - Math.floor(e / 3), 7 - (e < 5 ? Math.floor(e / 2) : 4 - Math.floor(e / 3)), '#f05810'); dot(15 + Math.floor(e / 3), 8 - Math.floor(e / 3), '#f05810'); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_lava_hornito_chimney_8bit;
},
function(){
const bg_venice_bookshop_gondola_8bit = (() => {
  // 運河沿いの書店舟　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 煉瓦壁
  rect(2, 2, 19, 15, '#b45438');
  for (let y = 2; y <= 16; y++) {
    if (y % 3 === 1) rect(2, y, 19, 1, '#7c3430');
    else for (let x = 2; x <= 20; x++) if ((x + (Math.floor((y - 2) / 3) % 2) * 3) % 6 === 0) px(x, y, '#7c3430');
  }
  rect(2, 2, 19, 1, '#d87c50');
  // 運河へ開くアーチ扉
  rect(7, 6, 9, 10, '#f4dca8'); rect(8, 4, 7, 2, '#f4dca8'); rect(9, 3, 5, 1, '#f4dca8');
  rect(8, 6, 7, 9, '#8cd8fc'); rect(9, 5, 5, 1, '#8cd8fc');
  rect(8, 9, 3, 4, '#f0a458'); rect(12, 8, 3, 5, '#e87c54'); px(9, 8, '#c44c30'); px(13, 7, '#c44c30'); px(9, 10, '#7c3430'); px(13, 10, '#7c3430');
  rect(8, 13, 7, 2, '#2890c8');
  // 積み上がる古書
  const book = (x, y, w, c, hi) => { rect(x, y, w, 2, c); rect(x, y, w, 1, hi); px(x + w - 1, y + 1, '#fff4d8'); };
  rect(4, 11, 2, 5, '#2c60c0'); px(4, 11, '#80b0ff'); px(4, 13, '#ffd848');
  rect(6, 12, 2, 4, '#d83440'); px(6, 12, '#ff8c90'); px(6, 14, '#ffd848');
  book(8, 14, 6, '#288c54', '#58d088'); book(9, 12, 5, '#8c48b0', '#c488e8'); book(8, 10, 5, '#d83440', '#ff8c90');
  rect(14, 12, 2, 4, '#e8a020'); px(14, 12, '#ffe070');
  rect(16, 11, 2, 5, '#288c54'); px(16, 11, '#80e0a8'); px(16, 13, '#fff4d8');
  rect(18, 13, 1, 3, '#2c60c0');
  // そよ風にめくれる頁
  const p = [0, 1, 2, 3, 3, 2, 1, 0][Math.floor(f / 3) % 8];
  rect(7, 9, 4, 1, '#fffaf0'); rect(11, 9, 3, 1, '#e8dcc0');
  if (p === 0) rect(11, 8, 3, 1, '#fffaf0');
  else if (p === 1) line(11, 8, 13, 6, '#fffaf0');
  else if (p === 2) line(11, 8, 11, 5, '#ffffff');
  else line(10, 8, 8, 6, '#fffaf0');
  // 古びた木舟
  art(2, 15, [
    'o.................o',
    'OOOOOOOOOOOOOOOOOOO',
    '.ooooooooooooooooo.',
    '..dddddddddddddd...'
  ], { O: '#c88444', o: '#8c542c', d: '#58301c' });
  // 水面の光
  rect(2, 19, 19, 2, '#1c6ca8');
  for (let x = 2; x <= 20; x++) {
    const h = Math.sin(x * 1.1 + f * Math.PI / 12);
    if (h > 0.5) px(x, 19, '#90e4fc');
    if (h < -0.7) px(x, 20, '#48b0e0');
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_venice_bookshop_gondola_8bit;
},
function(){
const sport_kendo_shinai_bag_8bit = (() => {
  // 藍染めの竹刀袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sway = Math.round(Math.sin(f * Math.PI / 24 * 2) * 1.2);
  // 二本の柄頭
  const hilt = (x, y) => {
    for (let i = 0; i < 4; i++) { px(x + i, y - i, '#f4d8a0'); px(x + i + 1, y - i, '#c89c60'); }
    rect(x + 3, y - 4, 2, 2, '#fff0c8'); px(x + 4, y - 3, '#a87840');
  };
  hilt(13, 7);
  hilt(16, 10);
  // 斜めの藍色の袋
  for (let y = 5; y <= 20; y++) {
    for (let x = 3; x <= 20; x++) {
      const u = x - y, v = x + y - 22;
      if (u > 7 || u < -16 || v < -4 || v > 3) continue;
      px(x, y, v < -2 ? '#5c78d0' : v > 1 ? '#18224c' : '#2c3c88');
      if (u >= 3 && u <= 5) px(x, y, v < -2 ? '#8ca8f0' : v > 1 ? '#2c3c88' : '#4c64b8');
    }
  }
  // 桜紋
  const sx = 8, sy = 14;
  [[0, -2], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, -1], [-1, 0], [1, 0]].forEach(([x, y]) => px(sx + x, sy + y, '#ffa0c0'));
  px(sx, sy, '#ffe860'); px(sx, sy - 2, '#ffd8e8'); px(sx - 2, sy, '#ffd8e8'); px(sx + 2, sy, '#ffd8e8');
  // 赤い組み紐と房
  line(12, 7, 17, 12, '#e82838'); line(11, 8, 16, 13, '#a81430'); px(13, 8, '#ff8088');
  rect(16, 12, 2, 2, '#ff5860');
  line(17, 14, 17 + sway, 17, '#e82838');
  line(16, 14, 14 + sway, 16, '#e82838');
  rect(17 + sway - 1, 18, 3, 3, '#d82034'); px(17 + sway - 1, 18, '#ffd040'); rect(17 + sway, 18, 2, 1, '#ffd040'); px(17 + sway, 20, '#ff6870');
  rect(13 + sway, 16, 2, 3, '#d82034'); rect(13 + sway, 16, 2, 1, '#ffd040');
  const t = f % 24;
  if (t < 9) spark(5, 7, t < 3 || t > 5 ? 1 : 2, '#f078a8', '#ffffff');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sport_kendo_shinai_bag_8bit;
},
function(){
const cloth_mexican_charro_jacket_8bit = (() => {
  // チャロの上着　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = f % 24 < 12 ? 0 : 1;
  // 肩の張った短丈の身頃
  rect(6, 5, 11, 2, '#585080'); rect(4, 6, 15, 2, '#585080');
  rect(7, 7, 9, 9, '#4c446c'); rect(7, 7, 1, 8, '#8880b0');
  // 袖（胴との間に隙間を空ける）
  for (let y = 8; y <= 16; y++) {
    const d = y > 11 ? s : 0;
    rect(3 - d, y, 3, 1, '#4c446c'); px(3 - d, y, '#8880b0');
    rect(17 + d, y, 3, 1, '#40385c'); px(19 + d, y, '#6c6494');
  }
  rect(3 - s, 17, 3, 1, '#f0f0ff'); rect(17 + s, 17, 3, 1, '#c4c8e0');
  rect(3 - s, 18, 2, 2, '#ffc498'); rect(18 + s, 18, 2, 2, '#e8a478');
  // 白いシャツの胸元と襟
  for (let y = 4; y <= 11; y++) { const w = Math.max(1, 3 - Math.floor((y - 4) / 3)); rect(12 - w, y, w * 2 - 1, 1, '#ffffff'); }
  line(8, 5, 11, 12, '#8c80ac'); line(14, 5, 11, 12, '#8c80ac');
  // 赤い蝶ネクタイ
  rect(8, 5, 2, 3, '#e82840'); rect(13, 5, 2, 3, '#e82840'); rect(10, 6, 3, 1, '#ff5868'); px(8, 5, '#ff8088'); px(13, 5, '#ff8088');
  line(10, 8, 10, 9, '#c01c38'); line(12, 8, 12, 9, '#c01c38');
  // 白い唐草の縁刺繍
  for (let x = 7; x <= 15; x++) px(x, 15, x % 2 ? '#ffffff' : '#8c80ac');
  for (let y = 10; y <= 14; y += 2) { px(7, y, '#e0e4f8'); px(15, y + 1, '#e0e4f8'); }
  px(3 - s, 15, '#e0e4f8'); px(5 - s, 16, '#e0e4f8'); px(19 + s, 15, '#e0e4f8'); px(17 + s, 16, '#e0e4f8');
  // 銀の飾りボタン
  const btn = [[9, 10], [9, 12], [10, 14], [13, 10], [13, 12], [12, 14], [4 - s, 13], [4 - s, 15], [18 + s, 13], [18 + s, 15], [6, 6], [16, 6]];
  btn.forEach(([x, y], i) => px(x, y, (i + Math.floor(f / 3)) % 8 === 0 ? '#ffffff' : '#c0ccec'));
  const i = Math.floor(f / 8) % 6;
  const [x, y] = [[9, 10], [18 + s, 13], [13, 12], [4 - s, 13], [16, 6], [10, 14]][i];
  spark(x, y, f % 8 < 2 || f % 8 > 5 ? 0 : 1, '#c8e0ff', '#ffffff');
  if (f % 16 < 8) spark(18, 3, f % 16 < 4 ? 0 : 1, '#8c98c8', '#e0e8ff');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cloth_mexican_charro_jacket_8bit;
},
function(){
const drink_spanish_clara_lemon_beer_8bit = (() => {
  // クララのレモンビール　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const b = f % 24 < 12 ? 0 : 1;
  // チューリップグラスと黄金の中身
  const rows = [[5, 13], [5, 13], [5, 13], [6, 11], [7, 9], [8, 7]];
  rect(5, 7, 13 - 1, 2, '#d8f0ff');
  rows.forEach(([x, w], j) => {
    const y = 9 + j;
    rect(x, y, w - 1, 1, '#ffd83c');
    rect(x, y, 2, 1, '#fff098'); rect(x + w - 3, y, 2, 1, '#eca820');
    px(x, y, '#e8f8ff'); px(x + w - 2, y, '#90c8e8');
  });
  rect(10, 15, 3, 1, '#c4e4f8'); rect(10, 16, 2, 3, '#e8f8ff'); rect(11, 16, 1, 3, '#78b0d8');
  rect(7, 19, 9, 1, '#e8f8ff'); rect(6, 20, 11, 1, '#90c8e8');
  rect(6, 9, 1, 3, '#ffffff');
  // 昇る泡粒
  for (const [x, o] of [[9, 0], [12, 5], [14, 2], [8, 8], [11, 11]]) {
    const t = (f + o) % 12;
    const y = 14 - Math.floor(t / 2);
    px(x, y, '#ffffff'); if (y < 13) px(x, y + 1, '#fff098');
  }
  // ぷっくり弾む白い泡冠
  ell(7.5, 7 - b, 2.5, 2.4, '#fffaf0'); ell(10.5, 6 - b, 3, 3, '#fffaf0'); ell(13, 7.4 - b, 2, 1.8, '#fffaf0');
  rect(5, 7, 12, 2, '#fffaf0'); rect(6, 9, 3, 1, '#fffaf0'); rect(13, 9, 2, 1, '#fffaf0');
  px(9, 6 - b, '#e4d4ac'); px(13, 7 - b, '#e4d4ac'); px(7, 8, '#e4d4ac'); px(11, 8, '#e4d4ac'); px(15, 8, '#e4d4ac');
  px(11, 4 - b, '#ffffff');
  // 縁のレモン片
  ell(17, 6, 4, 4, '#251728'); ell(17, 6, 3, 3, '#f0a400'); ell(17, 6, 2.1, 2.1, '#fff8b0');
  line(17, 4, 17, 8, '#ffc800'); line(15, 6, 19, 6, '#ffc800'); px(17, 6, '#ffffff');
  const t = f % 16;
  if (t < 10) dot(4 + (t > 5 ? -1 : 0), 7 - Math.floor(t / 3), '#eca820');
  if (f % 24 >= 12 && f % 24 < 18) spark(4, 12, f % 24 < 15 ? 1 : 2, '#e8a010', '#fff8c0');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_spanish_clara_lemon_beer_8bit;
},
function(){
const toy_rubber_band_paddle_boat_8bit = (() => {
  // 輪ゴム外輪ボート　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const b = f % 24 < 12 ? 0 : 1;
  // 帆柱と旗、小さな船室
  rect(16, 3 + b, 1, 9, '#8c5428'); px(16, 2 + b, '#ffd830');
  const w = f % 8 < 4 ? 0 : 1;
  rect(11, 3 + b + w, 2, 3, '#f03040'); rect(13, 3 + b, 3, 3, '#f03040'); rect(11, 4 + b + w, 2, 1, '#ffffff'); rect(13, 4 + b, 3, 1, '#ffffff');
  rect(11, 9 + b, 7, 4, '#f4584c'); rect(10, 8 + b, 9, 1, '#a82834'); rect(13, 10 + b, 2, 2, '#90e0ff'); px(13, 10 + b, '#ffffff');
  // 木の船体
  art(9, 13 + b, [
    'WWWWWWWWWWWw',
    'wwwwwwwwwwww',
    'OOOOOOOOOOO.',
    'oooooooooo..',
    '.ddddddd....'
  ], { W: '#ffd488', w: '#e8a450', O: '#c87c34', o: '#a45c24', d: '#743c18' });
  // 船尾の腕と回る木パドル
  const cx = 5, cy = 14 + b;
  rect(cx, cy - 1, 5, 1, '#8c5428');
  const a = f * Math.PI / 24;
  for (let k = 0; k < 4; k++) {
    const r = a + k * Math.PI / 2 + Math.PI / 4;
    const ex = cx + Math.cos(r) * 2.7, ey = cy + Math.sin(r) * 2.7;
    line(cx, cy, ex, ey, '#8c5428');
    const bx = Math.round(ex - 0.5), by = Math.round(ey - 0.5);
    rect(bx, by, 2, 2, '#ffc870'); px(bx, by, '#fff0c0'); px(bx + 1, by + 1, '#c87c34');
  }
  // 黄色い輪ゴム
  line(cx, cy, 9, cy, '#ffe818'); px(cx, cy, '#ffe818');
  // 水面としぶき
  rect(2, 19, 19, 2, '#2c90d8');
  for (let x = 2; x <= 20; x++) {
    const h = Math.sin(x * 0.9 - f * Math.PI / 6);
    if (h > 0.3) px(x, 19, '#a8ecff');
    if (h < -0.6) px(x, 20, '#1c68b0');
  }
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 4) % 12;
    dot(4 - Math.floor(t / 5), 18 - Math.round(Math.sin(t / 12 * Math.PI) * (6 + k * 2)), '#38b0f0');
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return toy_rubber_band_paddle_boat_8bit;
},
function(){
const deco_japanese_sensu_stand_8bit = (() => {
  // 金地の飾り扇子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const cx = 11, cy = 15;
  const inFan = (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
    return r <= 10.4 && r >= 3.6 && -dy >= Math.abs(dx) * 0.2;
  };
  // 金の扇面と折り目、左下の青い波
  for (let y = 3; y <= 15; y++) {
    for (let x = 2; x <= 20; x++) {
      if (!inFan(x, y)) continue;
      const r = Math.hypot(x - cx, y - cy);
      const fold = Math.floor((Math.atan2(cy - y, x - cx)) / (Math.PI / 10)) % 2;
      let c = fold ? '#ffd030' : '#f4b41c';
      if (r > 9.4) c = '#b87c08';
      const wave = 7 + Math.sin(x * 1.5) * 1.1 - Math.max(0, x - 9) * 0.55;
      if (r < wave) c = r > wave - 1 ? '#ffffff' : r > wave - 2 ? '#48a8f0' : '#1c58b4';
      px(x, y, c);
    }
  }
  // 緑の松と日の丸
  line(16, 12, 14, 10, '#6c3c20'); px(15, 9, '#6c3c20');
  rect(13, 8, 4, 1, '#38b060'); rect(12, 9, 5, 1, '#146030'); rect(15, 10, 4, 1, '#38b060'); rect(14, 11, 5, 1, '#146030'); px(14, 8, '#90f0a0');
  rect(7, 6, 2, 3, '#e83030'); rect(6, 7, 4, 1, '#e83030'); px(7, 6, '#ff9080');
  // 扇骨と要
  for (const [x, y] of [[7, 14], [8, 12], [11, 11], [14, 12], [15, 14]]) line(cx, cy + 1, x, y, '#e8b064');
  px(cx, cy + 1, '#8c3c18');
  // 黒塗りの扇子立て
  rect(8, 16, 2, 3, '#382838'); rect(13, 16, 2, 3, '#382838'); px(8, 16, '#8c7088'); px(13, 16, '#8c7088');
  rect(6, 18, 11, 1, '#8c7088'); rect(5, 19, 13, 1, '#503c4c'); rect(4, 20, 15, 1, '#2c1c28'); px(5, 19, '#ffd848'); px(17, 19, '#ffd848');
  // 斜めの光沢
  const s = (f % 48) - 6;
  for (let y = 3; y <= 15; y++) {
    for (const x of [s + 13 - y, s + 14 - y]) if (x >= 2 && x <= 20 && inFan(x, y)) px(x, y, '#fffce0');
  }
  if (f % 48 > 32 && f % 48 < 44) spark(18, 4, f % 48 < 38 ? 1 : 2, '#e8a010', '#fff8c0');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_japanese_sensu_stand_8bit;
},
function(){
const mat_raw_leather_brass_eyelets_8bit = (() => {
  // ハトメ金具の浅皿　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 革の浅皿
  ell(11, 12, 9.4, 8.4, '#5c2812');
  ell(11, 11, 9.4, 7.8, '#c87c38');
  ell(11, 11, 8.2, 6.6, '#6c3014');
  ell(11, 11.6, 7.8, 5.8, '#8c441c');
  for (const [x, y] of [[4, 7], [7, 4], [11, 3], [15, 4], [2, 11]]) px(x, y, '#f8c480');
  const brass = { h: '#fff8b0', m: '#ffcc28', l: '#a86c08' };
  const silver = { h: '#ffffff', m: '#c4d4ec', l: '#64708c' };
  const ring = (x, y, p) => {
    rect(x, y - 1, 5, 7, '#251728'); rect(x - 1, y, 7, 5, '#251728');
    art(x, y, ['.hhm.', 'hhmmm', 'hm.ml', 'mmmll', '.mll.'], p);
    px(x + 2, y + 2, '#54200c');
  };
  ring(5, 6, brass);
  ring(12, 5, silver);
  ring(3, 11, silver);
  ring(14, 10, brass);
  rect(10, 7, 2, 1, '#ffd848'); rect(7, 15, 2, 1, '#c4d4ec');
  ring(9, 11, brass);
  // 交互に返る光沢
  const phase = Math.floor(f / 12) % 4;
  const [x, y] = [[6, 7], [13, 6], [15, 11], [4, 12]][phase];
  const t = f % 12;
  spark(x, y, t < 2 || t > 9 ? 0 : t < 4 || t > 7 ? 1 : 2, phase % 2 ? '#b8e4ff' : '#ffe860', '#ffffff');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_raw_leather_brass_eyelets_8bit;
},
function(){
const inst_orchestra_anvil_bar_8bit = (() => {
  // オーケストラのアンビル　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = (f + 2) % 16;
  const lift = [0, 0, 0, 1, 2, 3, 4, 5, 5, 5, 5, 5, 4, 3, 1, 0][t];
  // 木の台座
  rect(5, 17, 13, 4, '#b0702c'); rect(5, 17, 13, 1, '#e8b060'); rect(5, 20, 13, 1, '#6c3c18'); rect(8, 18, 1, 2, '#6c3c18'); rect(15, 18, 1, 2, '#6c3c18');
  // 鉄の金床
  art(2, 11, [
    'hhhHHHHHHHHHHHHHHh.',
    '.mmmmmmmmmmmmmmmmm.',
    '...ddmmmmmmmmmmdd..',
    '......ddmmmmdd.....',
    '.......hmmmmd......',
    '....hhmmmmmmmmdd...'
  ], { H: '#c4ccdc', h: '#98a0b8', m: '#646880', d: '#3c3c54' });
  // 赤い柄のハンマー
  const hx = 8, hy = 7 - lift;
  line(hx + 3, hy + 2, 19, 10 - Math.round(lift * 0.25), '#e82c38');
  line(hx + 3, hy + 3, 19, 11 - Math.round(lift * 0.25), '#a01428');
  rect(18, 10 - Math.round(lift * 0.25), 3, 2, '#c42030'); px(19, 10 - Math.round(lift * 0.25), '#ff7880');
  rect(hx, hy, 4, 4, '#8c94ac'); rect(hx, hy, 4, 1, '#e8f0fc'); rect(hx, hy + 1, 1, 3, '#c4ccdc'); rect(hx + 3, hy + 1, 1, 3, '#54586c');
  // 黄金の火花と音輪
  if (lift === 0 || t === 0 || t < 6) {
    const k = t < 6 ? t : 0;
    const r = 2 + Math.floor(k / 2);
    spark(6 - Math.min(2, Math.floor(k / 2)), 9 - Math.floor(k / 2), k < 3 ? 1 : 0, '#f09808', '#fff8b0');
    spark(14 + Math.min(2, Math.floor(k / 2)), 8 - Math.floor(k / 2), k < 3 ? 1 : 0, '#f09808', '#fff8b0');
    for (const s of [-1, 1]) {
      const x = 10 + s * (4 + r);
      for (let j = -r + 1; j <= r - 1; j++) dot(x - s * (Math.abs(j) > r / 2 ? 1 : 0), 8 + j, '#e8b020');
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return inst_orchestra_anvil_bar_8bit;
}
]);
