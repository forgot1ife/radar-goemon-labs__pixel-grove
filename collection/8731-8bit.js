window.pixelBatch("8731-8bit",[
function(){
const gui_magic_scroll_slot_8bit = (() => {
  // 呪文巻物スロット　12fps・48コマ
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
  // 金縁の正方形枠
  rect(2, 2, 19, 19, '#e8a820');
  rect(2, 2, 19, 1, '#fff08c'); rect(2, 2, 1, 19, '#fff08c');
  rect(2, 20, 19, 1, '#a46814'); rect(20, 2, 1, 19, '#a46814');
  rect(4, 4, 15, 15, '#33184c');
  rect(5, 5, 13, 13, '#4c2474');
  ell(11, 11, 5, 5, '#5e308c');
  [[2, 2], [18, 2], [2, 18], [18, 18]].forEach(([x, y]) => { rect(x, y, 3, 3, '#ffd030'); px(x + 1, y + 1, '#b05ce8'); });
  // 巡る魔力光
  const path = [];
  for (let i = 0; i < 16; i++) path.push([3 + i, 3]);
  for (let i = 1; i < 16; i++) path.push([19, 3 + i]);
  for (let i = 1; i < 16; i++) path.push([19 - i, 19]);
  for (let i = 1; i < 15; i++) path.push([3, 19 - i]);
  for (let h = 0; h < 2; h++) {
    const head = Math.floor(f * path.length / 48) + h * 30;
    for (let k = 0; k < 6; k++) {
      const [x, y] = path[((head - k) % path.length + path.length) % path.length];
      px(x, y, k < 1 ? '#ffffff' : k < 3 ? '#e8b0ff' : '#b868f0');
    }
  }
  // 封帯の巻物
  const b = Math.round(Math.sin(f * Math.PI / 24 * 2) * 0.6);
  for (let i = 0; i < 8; i++) {
    const x = 6 + i, y = 14 - i + b;
    px(x, y - 2, '#251728'); px(x, y - 1, '#fffbe8'); px(x, y, '#f4e2b0'); px(x, y + 1, '#d4b474'); px(x + 1, y + 1, '#d4b474'); px(x, y + 2, '#251728');
  }
  [[5, 14], [14, 7]].forEach(([x, y]) => { rect(x, y - 1 + b, 3, 3, '#b07830'); px(x + 1, y + b, '#ffe890'); });
  line(9, 9 + b, 12, 12 + b, '#2c74e0'); line(8, 10 + b, 11, 13 + b, '#1c48a0'); px(10, 11 + b, '#ff4858');
  const s = f % 16;
  spark(15, 14, s < 8 ? 1 : 0, '#ffd840', '#ffffff');
  spark(7, 7, s >= 8 ? 1 : 0, '#90d8ff', '#ffffff');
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
return gui_magic_scroll_slot_8bit;
},
function(){
const veh_kayak_sail_trimaran_8bit = (() => {
  // 三胴セイルカヤック　12fps・48コマ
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
  const bulge = Math.round(1 + Math.sin(f * Math.PI / 12));
  // 帆柱と赤白の三角帆
  rect(9, 2 + b, 1, 13, '#7c4c2c');
  for (let y = 3; y <= 12; y++) {
    const w = Math.round((y - 2) * 0.75 + bulge * Math.sin((y - 2) / 11 * Math.PI) * 1.3);
    const stripe = Math.floor((y - 3) / 2) % 2 === 0;
    rect(10, y + b, w, 1, stripe ? '#e83038' : '#ffffff');
    px(9 + w, y + b, stripe ? '#a81c30' : '#c4d0e8');
  }
  rect(6, 2 + b, 3, 1, '#e83038'); px(7 + (f % 12 < 6 ? 0 : 1), 3 + b, '#e83038');
  // 乗り手
  rect(5, 12 + b, 3, 2, '#2ca05c'); rect(5, 10 + b, 3, 2, '#ffc89c'); rect(5, 10 + b, 3, 1, '#c43038');
  // 黄色い船体
  art(2, 14 + b, [
    'Y.................Y',
    'YYYYYYYYYYYYYYYYYYy',
    '.OYYYYYYYYYYYYYYyO.',
    '...OOOOOOOOOOOOO...'
  ], { Y: '#ffd820', y: '#f0a814', O: '#d07810' });
  rect(5, 18 + b, 1, 1, '#8890a8'); rect(15, 18 + b, 1, 1, '#8890a8');
  // 左右の白い浮き胴
  rect(3, 18 + b, 5, 1, '#ffffff'); rect(13, 18 + b, 6, 1, '#ffffff');
  px(19, 18 + b, '#c4d0e8');
  // 船首の波紋と海面
  for (let x = 2; x <= 20; x++) {
    const h = Math.sin(x * 0.9 + f * Math.PI / 6);
    px(x, 20, h > 0.4 ? '#8ce0f8' : '#2088d0');
  }
  const t = f % 12;
  dot(19 + Math.min(1, Math.floor(t / 6)), 19 - (t < 6 ? 1 : 0), '#2088d0');
  if (t > 3) dot(20, 16 + Math.floor(t / 5), '#48b8e8');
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
return veh_kayak_sail_trimaran_8bit;
},
function(){
const med_ophthalmic_prism_bar_8bit = (() => {
  // プリズムバー　12fps・48コマ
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
  // 階段状に厚みの増す透明プリズム
  for (let i = 0; i < 6; i++) {
    const x = 3 + i * 3, top = 12 - i * 2;
    rect(x, top, 3, 17 - top, '#a8e4fc');
    rect(x, top, 3, 1, '#ffffff');
    rect(x, top + 1, 1, 16 - top, '#e4f8ff');
    rect(x + 2, top + 1, 1, 16 - top, '#4c9ccc');
    px(x + 1, top + 1, '#ffffff');
  }
  rect(3, 17, 18, 2, '#3c7cb0'); rect(3, 17, 18, 1, '#78c0e8');
  // 持ち手
  rect(2, 15, 2, 5, '#e4ecf8'); px(2, 20, '#a8b4cc'); px(3, 20, '#a8b4cc'); px(3, 16, '#8c98b4');
  // 斜めに抜ける虹色光線
  const cols = ['#f03048', '#ff9418', '#ffe020', '#30c860', '#2890f0', '#9048e0'];
  for (let x = 2; x <= 20; x++) {
    const y = 18 - Math.round((x - 2) * 0.72);
    const phase = (x - Math.floor(f / 2) + 48) % 6;
    px(x, y, cols[phase]);
    if (x > 10) px(x, y + 1, cols[(phase + 1) % 6]);
  }
  const s = f % 24;
  const sx = 3 + Math.floor(s * 17 / 24);
  spark(sx, 18 - Math.round((sx - 2) * 0.72), 1, '#ffffff');
  if (f % 16 < 8) spark(7, 5, f % 16 < 4 ? 1 : 2, '#38a8e8', '#ffffff');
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
return med_ophthalmic_prism_bar_8bit;
},
function(){
const body_bird_hollow_bone_8bit = (() => {
  // 鳥の中空骨　12fps・48コマ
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
  // 両端のふくらんだ骨頭（二股）
  const knob = (x, y) => { ell(x, y, 2.6, 2.6, '#d8c098'); ell(x - 0.4, y - 0.4, 2, 2, '#f8efda'); px(x - 1, y - 1, '#ffffff'); };
  knob(4.4, 13.8); knob(8.2, 17.6);
  knob(13.8, 4.4); knob(17.6, 8.2);
  // 細い骨幹
  for (let y = 4; y <= 18; y++) {
    for (let x = 4; x <= 18; x++) {
      const u = (x - y + 22) / 2, v = x + y - 22;
      if (u < 5 || u > 17 || Math.abs(v) > 3) continue;
      px(x, y, v < -2 ? '#fffaec' : v > 2 ? '#c8a878' : '#f4ead4');
    }
  }
  // 斜め切り口の中空と網目の支柱
  for (let y = 5; y <= 17; y++) {
    for (let x = 5; x <= 17; x++) {
      const u = (x - y + 22) / 2, v = x + y - 22;
      if (u < 6.5 || u > 15.5 || Math.abs(v) > 2) continue;
      const strut = (x % 3 === 0) || (Math.abs(v) <= 0 && y % 3 === 1);
      px(x, y, strut ? '#f4dcae' : v < 0 ? '#4c2030' : '#843848');
    }
  }
  // 光沢が通り抜ける
  const s = (f % 48) - 8;
  for (let y = 2; y <= 20; y++) {
    for (const x of [s + 20 - y, s + 21 - y]) {
      if (x >= 0 && x < S && g[y * S + x] && g[y * S + x] !== '#4c2030' && g[y * S + x] !== '#843848') px(x, y, '#ffffff');
    }
  }
  if (f % 48 > 34 && f % 48 < 44) spark(18, 3, f % 48 < 39 ? 0 : 1, '#f0b030', '#fff8c0');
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
return body_bird_hollow_bone_8bit;
},
function(){
const play_alquerque_board_8bit = (() => {
  // アルケルク盤　12fps・48コマ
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
  const t = f % 48;
  rect(2, 2, 19, 19, '#9c5c28');
  rect(2, 2, 19, 1, '#d89850'); rect(2, 20, 19, 1, '#683818');
  rect(3, 3, 17, 17, '#f8dca0');
  // 格子と斜め線
  for (let i = 0; i < 3; i++) { const p = 5 + i * 6; line(5, p, 17, p, '#cc9850'); line(p, 5, p, 17, '#cc9850'); }
  line(5, 5, 17, 17, '#cc9850'); line(17, 5, 5, 17, '#cc9850');
  line(11, 5, 17, 11, '#cc9850'); line(17, 11, 11, 17, '#cc9850'); line(11, 17, 5, 11, '#cc9850'); line(5, 11, 11, 5, '#cc9850');
  // 丸い木駒（暗い縁つき）
  const stone = (x, y, main, hi, lo) => {
    rect(x - 2, y - 1, 5, 3, '#251728'); rect(x - 1, y - 2, 3, 5, '#251728');
    rect(x - 1, y - 1, 3, 3, main); px(x - 1, y - 1, lo); px(x + 1, y - 1, lo); px(x - 1, y + 1, lo); px(x + 1, y + 1, '#251728'); px(x, y - 1, hi);
  };
  const black = (x, y) => stone(x, y, '#54405c', '#c4a8d4', '#34203c');
  const white = (x, y) => stone(x, y, '#ffffff', '#ffffff', '#b4acc4');
  black(11, 5); black(17, 5); black(17, 11);
  white(5, 11); white(5, 17); white(11, 17);
  // 白駒が黒駒を斜めに飛び越える
  const jump = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
  const lift = Math.round(Math.sin(jump * Math.PI) * 3);
  if (jump < 0.55 || (t >= 22 && t < 28 && t % 2 === 0) || t >= 42) black(11, 11);
  const base = Math.round(17 - jump * 12);
  if (lift > 0) rect(base - 1, base + 1, 3, 1, '#a87838');
  white(base, base - lift);
  if (t >= 22 && t < 30) spark(11, 11, t < 26 ? 1 : 2, '#e86820', '#ffe860');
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
return play_alquerque_board_8bit;
},
function(){
const appl_electric_bath_heater_bar_8bit = (() => {
  // 投げ込み湯沸かし棒　12fps・48コマ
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
  // 電源コード
  line(10, 3, 6, 2, '#98a4bc'); line(6, 2, 3, 5, '#98a4bc'); line(3, 5, 4, 10, '#98a4bc'); line(4, 10, 3, 13, '#98a4bc');
  rect(2, 14, 3, 3, '#e8ecf8'); rect(2, 17, 1, 2, '#a8b0c4'); rect(4, 17, 1, 2, '#a8b0c4');
  // 白い耐水グリップと赤い電源灯
  rect(9, 2, 6, 7, '#f4f6ff'); rect(13, 2, 2, 7, '#c0c8e0'); rect(9, 2, 6, 1, '#ffffff');
  rect(8, 8, 8, 2, '#8c98b4'); rect(8, 8, 8, 1, '#d8e0f0');
  const on = f % 16 < 11;
  rect(11, 4, 2, 2, on ? '#ff2838' : '#a81428'); px(11, 4, on ? '#ffc0c0' : '#e04858');
  // 保護カバーと赤熱する発熱棒
  rect(8, 10, 8, 9, '#4c3448');
  const glow = ['#ff7418', '#ff9c24', '#ffc438', '#ff9c24'][Math.floor(f / 3) % 4];
  rect(10, 11, 1, 7, glow); rect(13, 11, 1, 7, glow); rect(11, 16, 2, 1, glow);
  for (const x of [8, 12, 15]) rect(x, 10, 1, 9, x === 8 ? '#e8f0fc' : '#98a4bc');
  rect(8, 13, 8, 1, '#c4d0e4');
  rect(8, 18, 8, 1, '#c4d0e4'); rect(9, 19, 6, 1, '#78849c'); rect(10, 20, 4, 1, '#586078');
  // 昇る温気泡
  const bubbles = [[18, 0, 1], [6, 6, 1], [19, 12, 0], [7, 18, 0], [17, 8, 0]];
  for (const [x, o, big] of bubbles) {
    const t = (f + o) % 24;
    const y = 19 - Math.floor(t * 0.66);
    const bx = x + (t % 8 < 4 ? 0 : 1) - (x > 17 ? 1 : 0);
    if (big && t > 4) {
      dot(bx, y - 1, '#2c94e0'); dot(bx - 1, y, '#2c94e0'); dot(bx + 1, y, '#2c94e0'); dot(bx, y + 1, '#2c94e0'); dot(bx, y, '#e0f8ff');
    } else { dot(bx, y, '#48b0f0'); }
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
return appl_electric_bath_heater_bar_8bit;
},
function(){
const stat_arch_lever_binder_8bit = (() => {
  // レバーファイル　12fps・48コマ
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
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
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
  const t = f % 48;
  const open = Math.round(pulse(t, 8, 18, 30, 40) * 4);
  // 立てた背表紙
  rect(2, 2, 5, 15, '#2c9060'); rect(2, 2, 1, 15, '#60d098'); rect(6, 3, 1, 14, '#12482c');
  rect(3, 4, 3, 4, '#f4f0dc'); rect(3, 5, 2, 1, '#8c8878');
  px(4, 13, '#e8f0fc'); px(3, 13, '#12482c'); px(5, 13, '#12482c');
  // 底板と紙
  rect(2, 17, 17, 1, '#60d098'); rect(3, 18, 17, 1, '#2c9060'); rect(4, 19, 17, 1, '#20704c'); rect(5, 20, 16, 1, '#12482c');
  rect(7, 15, 9, 1, '#ffffff'); rect(7, 16, 10, 1, '#d8d0b4');
  // 銀のアーチ金具（右脚がぱかっと開く）
  const arch = (x, top) => {
    rect(x, top + 2, 2, 13 - top, '#c4d0e8'); rect(x, top + 2, 1, 13 - top, '#ffffff');
    rect(x + 1, top, 5, 2, '#e8f0fc'); px(x, top + 1, '#e8f0fc'); px(x + 6, top + 1, '#a8b4cc'); rect(x + 2, top, 3, 1, '#ffffff');
    rect(x + 5, top + 2, 2, 1, '#a8b4cc');
    rect(x + 5, top + 3 + open, 2, 12 - top - open, '#8490ac'); rect(x + 5, top + 3 + open, 2, 1, '#ffffff');
    rect(x - 1, 14, 4, 1, '#606a84'); rect(x + 4, 14, 4, 1, '#606a84');
  };
  arch(8, 5);
  // 赤い押さえレバー
  const lx = 17 + Math.round(open / 2), ly = 8 + open;
  line(17, 16, lx, ly + 2, '#f04850'); line(18, 16, lx + 1, ly + 2, '#a81430');
  rect(lx - 1, ly, 3, 3, '#e82c40'); px(lx - 1, ly, '#ff9ca4'); rect(lx - 1, ly + 2, 3, 1, '#a01428');
  if (t >= 18 && t < 30) spark(17, 4, t % 6 < 3 ? 1 : 2, '#f0a820', '#fff8c0');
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
return stat_arch_lever_binder_8bit;
},
function(){
const furn_milk_glass_pendant_lamp_8bit = (() => {
  // 乳白硝子の吊り照明　12fps・48コマ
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
  const a = Math.sin(f * Math.PI / 24 * 2);
  const at = y => Math.round(a * (y - 2) / 12);
  // 真鍮の鎖と口金
  for (let y = 2; y <= 6; y++) px(11 + at(y), y, y % 2 ? '#8c5c14' : '#ffd048');
  rect(10 + at(7), 6, 3, 1, '#ffd048'); rect(9 + at(8), 7, 5, 2, '#d89c24'); rect(9 + at(7), 7, 2, 1, '#fff0a0');
  // 花びら状の笠
  const rows = [[9, 5], [7, 9], [5, 13], [4, 15], [3, 17]];
  rows.forEach(([x, w], j) => {
    const y = 9 + j, d = at(y);
    rect(x + d, y, w, 1, '#fff8e4');
    for (let i = 2; i < w; i += 4) px(x + d + i, y, '#e4cca4');
    for (let i = 3; i < w; i += 4) px(x + d + i, y, '#ffffff');
    px(x + d, y, '#ffffff'); px(x + d + w - 1, y, '#c8a878'); px(x + d + w - 2, y, '#e4cca4');
  });
  const d = at(14);
  for (let i = 0; i < 17; i++) if (i % 4 !== 3) px(3 + d + i, 14, i % 4 === 1 ? '#f8e4bc' : '#d4b07c');
  // 蜂蜜色の電球
  const glow = f % 24 < 12 ? '#ffc828' : '#ffb418';
  rect(9 + d, 15, 5, 2, glow); rect(10 + d, 17, 3, 1, glow); rect(10 + d, 15, 2, 2, '#fff4a0');
  // 灯りの粒
  const r = Math.floor((f % 16) / 4);
  dot(7 - r + d, 16 + r, '#f0a010'); dot(15 + r + d, 16 + r, '#f0a010');
  dot(11 + d, 19 + (r % 2), '#f0a010');
  if (r < 2) { dot(8 + d, 19, '#ffc828'); dot(14 + d, 19, '#ffc828'); }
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
return furn_milk_glass_pendant_lamp_8bit;
},
function(){
const dev_digital_torque_wrench_8bit = (() => {
  // 電子トルクレンチ　12fps・48コマ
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
  const t = (f + 16) % 48;
  const n = t < 6 ? 0 : t < 14 ? 1 : t < 22 ? 2 : t < 42 ? 3 : 0;
  const b = n === 3 && t < 32 && t % 4 < 2 ? 1 : 0;
  // 銀の柄と黒いグリップ
  rect(5, 11 + b, 11, 3, '#b0bcd4'); rect(5, 11 + b, 11, 1, '#f4f8ff'); rect(5, 13 + b, 11, 1, '#68748c');
  rect(2, 10 + b, 4, 5, '#403c58'); rect(2, 10 + b, 4, 1, '#8c88a8'); rect(3, 11 + b, 1, 4, '#201c30'); rect(5, 11 + b, 1, 4, '#201c30');
  // ラチェットヘッド
  ell(17, 12 + b, 3.3, 3.8, '#8c98b4'); ell(16.6, 11.4 + b, 2.4, 2.8, '#dce8f8');
  rect(16, 11 + b, 3, 3, '#404864'); px(16, 11 + b, '#8c98b4'); px(16, 9 + b, '#ffffff');
  // 液晶窓とLEDを載せた本体
  rect(6, 7 + b, 9, 11, '#2c70c0'); rect(6, 7 + b, 9, 1, '#90d0ff'); rect(6, 17 + b, 9, 1, '#184478');
  rect(7, 8 + b, 7, 4, '#102830');
  const lc = n === 3 ? '#ff7058' : '#70f8b8';
  rect(8, 9 + b, 1, 2, lc); rect(10, 9 + b, 1, 2, lc); rect(12, 9 + b, 1, 2, lc); px(11, 10 + b, lc);
  rect(7, 13 + b, 7, 4, '#251728');
  const leds = [['#38f060', '#1c6030'], ['#ffe428', '#706014'], ['#ff3830', '#782028']];
  leds.forEach(([on, off], i) => {
    const x = 7 + i * 3;
    rect(x, 14 + b, 1, 2, n > i ? on : off);
    if (n > i) { px(x, 14 + b, '#ffffff'); dot(x, 19 + b, on); }
  });
  if (n === 3 && t % 8 < 5) { spark(10, 4, 1, '#ff3830', '#ffd0c0'); dot(6, 4, '#ff3830'); dot(14, 4, '#ff3830'); }
  else if (n > 0) spark(n === 1 ? 7 : 13, 4, 1, n === 1 ? '#28c850' : '#e8b010', '#ffffff');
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
return dev_digital_torque_wrench_8bit;
},
function(){
const street_city_bottle_reverse_kiosk_8bit = (() => {
  // 空き瓶回収機　12fps・48コマ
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
  const t = f % 48;
  // 緑と白の回収ボックス
  rect(2, 2, 12, 18, '#f0f8f0');
  rect(2, 2, 12, 6, '#28b060'); rect(2, 2, 12, 1, '#80e8a0');
  rect(12, 3, 2, 17, '#b8d0c4'); rect(12, 2, 2, 6, '#187848');
  rect(3, 20, 3, 1, '#4c5470'); rect(10, 20, 3, 1, '#4c5470');
  // 瓶のしるしと完了ランプ
  rect(4, 4, 4, 2, '#ffffff'); px(8, 4, '#ffffff'); px(6, 3, '#ffffff'); px(5, 6, '#ffffff');
  const lit = t >= 28 && t < 44;
  rect(10, 3, 3, 3, '#251728'); rect(10, 3, 3, 3, lit ? '#58ff70' : '#146838'); px(10, 3, lit ? '#ffffff' : '#38a060');
  // 丸い投入穴
  ell(7, 12, 4, 4, '#8c98b4'); ell(7, 12, 3, 3, '#4c5470'); ell(7, 12.4, 2.2, 2.2, '#181424');
  rect(3, 17, 9, 2, '#187848'); rect(4, 18, 7, 1, '#0c3c28');
  // 吸い込まれる緑瓶
  const x = t < 8 ? 13 : t < 26 ? 13 - Math.floor((t - 8) / 2.2) : t < 38 ? 99 : 20 - Math.floor((t - 38) / 1.5);
  if (x < 24) {
    const part = [
      [0, 12, 12, '#d8b040'], [1, 12, 12, '#48d888'], [2, 11, 13, '#48d888'], [3, 10, 14, '#28b868'],
      [4, 10, 14, '#f4f0d8'], [5, 10, 14, '#f4f0d8'], [6, 10, 14, '#28b868']
    ];
    for (const [dx, y0, y1, c] of part) {
      const X = x + dx;
      if (X < 7 || X > 20) continue;
      rect(X, y0 - 1, 1, 1, '#251728'); rect(X, y1 + 1, 1, 1, '#251728');
      rect(X, y0, 1, y1 - y0 + 1, c);
      if (dx > 1) { px(X, y0, '#b0ffd0'); px(X, y1, '#107048'); }
    }
  }
  if (lit) spark(18, 4, t % 8 < 4 ? 1 : 2, '#20c050', '#c0ffc8');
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
return street_city_bottle_reverse_kiosk_8bit;
}
]);
