window.pixelBatch("7901-8bit",[
function(){
const peak_flow_meter_8bit = (() => {
  // ピークフロー計　12fps・48コマ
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
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  // 持ち手
  rect(8, 14, 4, 6, '#8fc6ee');
  rect(8, 14, 1, 6, '#d8f0ff');
  rect(11, 14, 1, 6, '#4a84c0');
  rect(8, 17, 4, 1, '#4a84c0');
  // 吸い口
  rect(2, 9, 3, 4, '#3f8fd6');
  rect(2, 9, 3, 1, '#9ad4ff');
  rect(4, 8, 1, 6, '#255a96');
  // 白い円筒
  rect(5, 8, 15, 6, '#f4f6fb');
  rect(5, 8, 15, 1, '#ffffff');
  rect(5, 13, 15, 1, '#b6bdd4');
  rect(19, 8, 2, 6, '#8d96b6');
  for (let x = 7; x <= 17; x += 2) px(x, 9, '#5a6488');
  rect(6, 11, 4, 2, '#35b85a');
  rect(10, 11, 4, 2, '#ffd12e');
  rect(14, 11, 4, 2, '#e8433f');
  // 指標ピン
  const s = f < 4 ? 0 : f < 11 ? 1 - (1 - (f - 4) / 7) ** 2 : f < 22 ? 1 : f < 40 ? (1 + Math.cos((f - 22) / 18 * Math.PI)) / 2 : 0;
  const x = 6 + Math.round(s * 10);
  rect(x, 4, 3, 3, '#e8262f');
  px(x, 4, '#ff8a80');
  rect(x + 1, 7, 1, 4, '#8a1020');
  // 吹きこむ息
  if (f >= 3 && f < 16) {
    const k = Math.floor((f - 3) / 3) % 3;
    dot(2 + k, 6 - (k >> 1), '#58b8f0');
    dot(3, 4 - (k % 2), '#9ad8ff');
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
return peak_flow_meter_8bit;
},
function(){
const toy_cloth_activity_cube_8bit = (() => {
  // 布の知育キューブ　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const b = f % 24;
  const q = b < 3 ? 1 : 0;
  const hop = b >= 5 && b < 17 ? Math.round(Math.sin((b - 5) / 12 * Math.PI)) : 0;
  const y = 8 - hop + q;
  const h = 11 - q;
  // 上面と右側面
  for (let j = 0; j < 3; j++) rect(6 - j + 2, y - 3 + j, 11, 1, j ? '#ffd838' : '#ffee8a');
  for (let i = 0; i < 4; i++) rect(15 + i, y - i + (i > 2 ? 0 : 0), 1, h - (i > 2 ? 1 : 0), i ? '#2f6fd8' : '#1d4aa8');
  // 前面
  rect(4 - q, y, 11 + q * 2, h, '#e8403c');
  rect(4 - q, y, 11 + q * 2, 1, '#ff8a78');
  rect(4 - q, y + h - 1, 11 + q * 2, 1, '#a81e30');
  // 安全鏡
  oval(9, y + 5, 3.6, 3.6, '#ffc820');
  oval(9, y + 5, 2.4, 2.4, '#bfeaff');
  const s = Math.floor(f / 6) % 4;
  px(7 + s, y + 5 - s + 1, '#ffffff');
  px(8 + s, y + 5 - s + 1, '#ffffff');
  // 模様
  px(17, y + 2, '#ffd838'); px(16, y + 5, '#4ccc68'); rect(16, y + 6, 2, 1, '#4ccc68');
  // ひらひらタグ
  const a = Math.round(wave(f, 12));
  rect(2, y + 2 + a, 2, 2, '#4ccc68');
  rect(2, y + 7 - a, 2, 2, '#b060e0');
  rect(10 + a, y - 5, 2, 2, '#ff70b0');
  rect(19, y + 3 - a, 2, 2, '#ff9a20');
  rect(6 - a, y + h, 2, 2, '#38b0f0');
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
return toy_cloth_activity_cube_8bit;
},
function(){
const canoe_polo_helmet_8bit = (() => {
  // カヌーポロ兜　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const dx = Math.round(wave(f, 24) * 0.8);
  const dy = Math.round(Math.abs(wave(f, 24)) * 0.6);
  const x = 3 + dx, y = 4 + dy;
  art(x, y, [
    '....BBBBBB.....',
    '..BBLLLLBBBB...',
    '.BLLWWLLBBBBB..',
    '.BLWKKLBKKBBBB.',
    'BLLLLBBBBBKKBB.',
    'BLBBBBBBBBBBBBD',
    'BBBBBDDDBBBBDDD',
    'BBBBDNNNDBB....',
    'BBBBDNKNDB.....',
    '.BBBDNNNDD.....',
    '.DBBBDDDD......',
    '..DDDD.........'
  ], { B: '#1f78e0', L: '#66c0ff', W: '#ffffff', D: '#10458c', K: '#0c2a58', N: '#3a466e' });
  // 白いワイヤーの顔面ガード
  const w = '#f4f8ff', s = '#9aa8c8';
  line(x + 11, y + 7, x + 16, y + 8, w);
  line(x + 10, y + 10, x + 16, y + 11, w);
  line(x + 9, y + 13, x + 14, y + 13, s);
  line(x + 16, y + 8, x + 15, y + 12, s);
  line(x + 13, y + 7, x + 11, y + 13, w);
  line(x + 15, y + 8, x + 13, y + 13, w);
  px(x + 7, y + 12, '#3a466e'); px(x + 8, y + 13, '#3a466e');
  // 水しぶき
  const t = f % 16;
  const r = Math.floor(t / 4);
  if (t < 12) {
    dot(4 - (r > 1 ? 2 : r), 4 - r, '#38b8f8');
    dot(17 + r, 6 - r, '#38b8f8');
  }
  const u = (f + 8) % 16;
  if (u < 12) {
    const k = Math.floor(u / 4);
    dot(3 - Math.min(k, 1), 18 + k, '#7ad4ff');
    dot(19 + Math.min(k, 2), 3 + k, '#7ad4ff');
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
return canoe_polo_helmet_8bit;
},
function(){
const ski_bib_salopette_8bit = (() => {
  // スキーのサロペット　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  // 肩紐
  line(8, 3, 9, 8, '#3a3450');
  line(7, 3, 8, 8, '#3a3450');
  line(14, 3, 13, 8, '#3a3450');
  line(15, 3, 14, 8, '#3a3450');
  rect(7, 6, 2, 1, '#ffd040');
  rect(14, 6, 2, 1, '#ffd040');
  art(5, 8, [
    '..TTTTTTTT..',
    '..TWWWWWWT..',
    '.CTWccccWTC.',
    'CCTWWWWWWTCC',
    'WWWWWWWWWWWW',
    'CCCCCCTTTTTT',
    'CCCCCcDTTTTT',
    'CCCCC..TTTTT',
    'CCCCc..DTTTT',
    'CCCCc..DTTTT',
    'WWWWW..WWWWW',
    'KKKKK..KKKKK'
  ], { T: '#12a8b8', C: '#38dcd8', c: '#1a8090', D: '#0c6c80', W: '#f4fcff', K: '#4a4668' });
  if (s) { px(9, 10, '#ffffff'); px(12, 10, '#38dcd8'); }
  // はじける雪の結晶
  const flake = (x, y, big) => {
    dot(x, y, '#2a9cf0');
    if (big) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, '#7cc8ff');
  };
  for (const [sx, sy, dir, ph] of [[4, 5, -1, 0], [18, 4, 1, 8], [4, 14, -1, 16], [19, 13, 1, 4]]) {
    const t = (f + ph) % 24;
    if (t < 18) flake(sx + dir * Math.floor(t / 8), sy + Math.floor(t / 4), t > 4 && t < 13);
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
return ski_bib_salopette_8bit;
},
function(){
const cucumber_lime_tonic_8bit = (() => {
  // きゅうりライムトニック　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  rect(5, 5, 11, 15, '#d4f4f4');
  rect(6, 20, 9, 1, '#8cc4d4');
  rect(5, 5, 11, 1, '#ffffff');
  rect(6, 8, 9, 11, '#a8ecd8');
  rect(6, 8, 9, 1, '#e8fff8');
  // きゅうりリボン
  const sway = wave(f, 48);
  for (let y = 7; y <= 18; y++) {
    const x = 10 + Math.round(Math.sin(y * 0.75 + sway) * 2.6);
    rect(x, y, 2, 1, '#78d048');
    px(x - 1, y, '#247a34');
  }
  // 氷
  const bob = Math.round(wave(f, 24));
  rect(6, 10 + bob, 3, 3, '#f4ffff'); px(8, 12 + bob, '#88c8e0');
  rect(12, 14 - bob, 3, 3, '#f4ffff'); px(14, 16 - bob, '#88c8e0');
  // 泡
  for (const [x, ph] of [[7, 0], [13, 5], [9, 11], [14, 14], [11, 3]]) {
    const y = 18 - ((f * 2 / 3 + ph) % 11);
    px(x, y, '#ffffff');
  }
  rect(5, 7, 1, 11, '#f8ffff');
  // ライム輪切り
  oval(16, 6, 4.2, 4.2, '#2f9430');
  oval(16, 6, 3.1, 3.1, '#e8ffb0');
  oval(16, 6, 2.3, 2.3, '#a4e030');
  line(16, 4, 16, 8, '#e8ffb0');
  line(14, 6, 18, 6, '#e8ffb0');
  if (f % 24 < 8) { dot(3, 4, '#38c8e8'); dot(3, 3, '#38c8e8'); dot(2, 4, '#38c8e8'); dot(4, 4, '#38c8e8'); dot(3, 5, '#38c8e8'); }
  else if (f % 24 < 16) dot(3, 4, '#38c8e8');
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
return cucumber_lime_tonic_8bit;
},
function(){
const tin_shadow_box_moon_8bit = (() => {
  // 三日月の灯り箱　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const g1 = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
  const lv = g1 > 0.66 ? 2 : g1 > 0.33 ? 1 : 0;
  rect(3, 3, 17, 17, '#2c3c88');
  rect(3, 3, 17, 1, '#6478d0');
  rect(3, 3, 1, 17, '#4c60b8');
  rect(3, 19, 17, 1, '#161e50');
  rect(19, 3, 1, 17, '#1c2664');
  rect(5, 5, 13, 13, '#121a48');
  // 奥から呼吸する光
  oval(11, 10, 5 + lv * 0.7, 5 + lv * 0.7, ['#2a2c68', '#46386e', '#6a4a70'][lv]);
  oval(11, 10, 3.6 + lv * 0.4, 3.6 + lv * 0.4, ['#5a4470', '#8a6068', '#b88458'][lv]);
  // 三日月
  const m = lv === 2 ? '#fff29a' : '#ffd438';
  art(8, 6, [
    '..MMM.',
    '.MMm..',
    'MMm...',
    'MMm...',
    'MMMm..',
    '.MMMMM',
    '..MMM.'
  ], { M: m, m: '#e89820' });
  // 星
  const star = (x, y, ph) => {
    const t = (f + ph) % 24;
    px(x, y, t < 12 ? '#ffffff' : '#ffd860');
    if (t < 6) { px(x - 1, y, '#ffe890'); px(x + 1, y, '#ffe890'); px(x, y - 1, '#ffe890'); px(x, y + 1, '#ffe890'); }
  };
  star(15, 8, 0); star(7, 7, 9); star(14, 12, 17);
  // 重なる切り絵の雲
  const c = Math.round(wave(f, 48));
  for (const [x, y, r] of [[7 + c, 15, 2], [12 + c, 16, 2.4], [16 + c, 15, 1.8]]) oval(x, y, r, r, '#8c9cd0');
  rect(5, 16, 13, 2, '#8c9cd0');
  for (const [x, y, r] of [[6, 17, 1.8], [10 - c, 17, 2], [15 - c, 17, 2]]) oval(x, y, r, r, '#f4f6ff');
  rect(5, 17, 13, 1, '#f4f6ff');
  rect(3, 18, 17, 1, '#2c3c88');
  rect(3, 19, 17, 1, '#161e50');
  rect(3, 5, 2, 13, '#3a4ca0');
  rect(18, 5, 2, 13, '#243078');
  px(4, 4, '#ffd860'); px(18, 4, '#ffd860');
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
return tin_shadow_box_moon_8bit;
},
function(){
const coconut_coir_fiber_8bit = (() => {
  // 椰子繊維コイヤー　12fps・48コマ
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
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const s = wave(f, 24);
  const cols = ['#8a3c18', '#c46c28', '#e89c48', '#a85420', '#c46c28'];
  const ends = [-7, -5, -3, -1, 1, 3, 5, 7];
  ends.forEach((e, i) => {
    const k = Math.round(s * (i % 2 ? 1 : -0.6));
    const len = i % 3 === 0 ? 1 : 0;
    line(10, 11 + e * 0.18, 3 + len, 11 + e + k, cols[i % 5]);
    line(10, 12 + e * 0.18, 4 + len, 12 + e + k, cols[(i + 2) % 5]);
    line(13, 11 + e * 0.18, 20 - len, 11 + e - k, cols[(i + 1) % 5]);
    line(13, 12 + e * 0.18, 19 - len, 12 + e - k, cols[(i + 3) % 5]);
  });
  // 中央を結ぶ紐
  rect(9, 8, 6, 8, '#251728');
  rect(10, 9, 4, 6, '#f0d8a0');
  rect(10, 10, 4, 1, '#a87c48');
  rect(10, 13, 4, 1, '#a87c48');
  rect(10, 9, 1, 6, '#fff4cc');
  const t = Math.round(wave(f, 24, 1));
  line(12, 16, 11 + t, 19, '#e8c880');
  line(13, 16, 14 + t, 18, '#c8a060');
  // こぼれる細い繊維
  const u = f % 24;
  dot(6 + (u > 11 ? 1 : 0), 20 + Math.min(1, Math.floor(u / 12)), '#b4601c');
  dot(18, 3 + Math.floor(u / 8), '#d88830');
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
return coconut_coir_fiber_8bit;
},
function(){
const rebec_medieval_fiddle_8bit = (() => {
  // 中世の弓奏楽器　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  // 糸巻き
  rect(8, 2, 7, 3, '#e8a840');
  rect(8, 2, 7, 1, '#ffd880');
  px(8, 3, '#7a3a1c'); px(14, 3, '#7a3a1c');
  // 細い棹
  rect(10, 5, 3, 5, '#7a3a1c');
  // 洋梨型の胴
  art(5, 9, [
    '.....O.....',
    '....oOO....',
    '...oOOOd...',
    '..ooOOOOd..',
    '..oOOOOOd..',
    '.ooOOOOOOd.',
    'ooOOOOOOOdd',
    'oOOOOOOOOdd',
    'OOOOOOOOOdd',
    '.OOOOOOOdd.',
    '..ddddddd..',
    '....ddd....'
  ], { O: '#d07828', o: '#ffb858', d: '#8a3e18' });
  // 指板・弦・駒
  rect(10, 9, 3, 3, '#4a2010');
  line(11, 5, 11, 17, '#fff4d0');
  rect(9, 15, 5, 1, '#4a2010');
  px(11, 15, '#fff4d0');
  rect(10, 18, 3, 2, '#4a2010');
  // 音孔
  px(8, 13, '#4a2010'); px(7, 14, '#4a2010'); px(8, 15, '#4a2010');
  px(14, 13, '#4a2010'); px(15, 14, '#4a2010'); px(14, 15, '#4a2010');
  // 弓は胴の上を往復する
  const b = Math.round(wave(f, 24) * 2);
  for (let i = 0; i <= 14; i++) {
    const x = 4 + b + i, y = Math.round(18 - i * 0.22);
    dot(x, y, '#ffffff');
    dot(x, y + 1, '#5a2410');
  }
  dot(3 + b, 18, '#251728'); dot(3 + b, 19, '#251728');
  // 調べ
  const note = (x, ph, c) => {
    const t = (f + ph) % 24;
    if (t > 19) return;
    const y = 9 - Math.floor(t / 4);
    dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 2, c);
  };
  note(3, 0, '#2878d8');
  note(17, 12, '#d83878');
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
return rebec_medieval_fiddle_8bit;
},
function(){
const animal_sea_bunny_slug_8bit = (() => {
  // ゴマフビロード　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  const dx = Math.round(wave(f, 48));
  const br = f % 24 < 12 ? 0 : 1;
  const tw = f % 16 < 3 ? 1 : 0;
  const tw2 = (f + 9) % 24 < 3 ? 1 : 0;
  // 二本のウサギ耳触角
  const ear = { k: '#3a2c48', g: '#a890bc' };
  art(9 + dx - tw, 3 + tw, ['kk..', 'kgk.', '.kgk', '.kgk', '..kk', '..kk'], ear);
  art(15 + dx + tw2, 3 + tw2, ['..kk', '.kgk', 'kgk.', 'kgk.', 'kk..', 'kk..'], ear);
  // 尾のえら
  const gl = f % 12 < 6 ? 0 : 1;
  rect(3 + dx, 9 - gl, 3, 3, '#d8d4f0');
  px(3 + dx, 9 - gl, '#f8f8ff'); px(5 + dx, 8 - gl, '#f8f8ff'); px(3 + dx, 12, '#f8f8ff');
  // もふもふの体
  oval(11 + dx, 14, 8.3, 5.2 - br * 0.3, '#c8c4e8');
  oval(11 + dx, 13.2, 7.8, 4.6 - br * 0.3, '#f4f4ff');
  oval(14 + dx, 12, 4.5, 3.8, '#ffffff');
  for (const [x, y] of [[5, 12], [7, 10], [8, 14], [5, 16], [10, 11], [11, 17], [13, 9], [18, 15], [7, 17]]) px(x + dx, y, '#6c5c84');
  // 顔
  const blink = f % 48 >= 40 && f % 48 < 43;
  rect(12 + dx, blink ? 14 : 13, 2, blink ? 1 : 2, '#251728');
  rect(17 + dx, blink ? 14 : 13, 2, blink ? 1 : 2, '#251728');
  px(11 + dx, 15, '#ff9cb4'); px(19 + dx, 15, '#ff9cb4');
  px(15 + dx, 15, '#8a5874');
  // 泡
  const t = f % 24;
  if (t < 18) { const y = 7 - Math.floor(t / 4); dot(7, y, '#48b4f0'); dot(8, y, '#a0dcff'); }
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
return animal_sea_bunny_slug_8bit;
},
function(){
const food_yakisoba_roll_bun_8bit = (() => {
  // 焼きそばパン　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外周を濃色で縁取り、光や粒はその上に置く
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
  // 奥のパン
  oval(11, 11, 9, 3.6, '#c87824');
  oval(11, 10.4, 8, 2.6, '#ffc868');
  // こんもり盛った焼きそば
  oval(11, 11, 6.8, 3.8, '#8c3c10');
  for (const [x0, y0] of [[5, 11], [8, 9], [13, 9], [15, 11], [7, 12], [12, 12]]) {
    px(x0, y0, '#e89830'); px(x0 + 1, y0 - 1, '#e89830'); px(x0 + 2, y0, '#e89830'); px(x0 + 3, y0, '#c06818');
  }
  // 紅生姜
  art(9, 6, ['..r..', '.rRr.', 'rRrRr', '.r.r.'], { r: '#e81c48', R: '#ff7890' });
  // 青のり
  for (const [x, y] of [[7, 10], [15, 10], [8, 12], [14, 12]]) px(x, y, '#30a040');
  // 手前のパン（切れ目の白い面と焼き色）
  art(2, 13, [
    'cc...............cc',
    'bCCccccccccccccCCCb',
    'bbbCCCCCCCCCCCCCbbb',
    '.bbbbbbbbbbbbbbbbb.',
    '..dbbbbbbbbbbbbbd..',
    '....ddddddddddd....'
  ], { c: '#fff0b8', C: '#ffd070', b: '#e08c2c', d: '#a85418' });
  // つや
  const s = 5 + Math.floor(f / 2) % 12;
  px(s, 16, '#ffe0a0'); px(s + 1, 16, '#ffe0a0');
  // 湯気
  for (const [x, ph] of [[6, 0], [16, 8]]) {
    const t = (f + ph) % 16;
    for (let k = 0; k < 3; k++) {
      const y = 7 - k - Math.floor(t / 4);
      if (y >= 2) dot(x + Math.round(Math.sin((k + t / 3) * 1.4)), y, '#9c90ac');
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
return food_yakisoba_roll_bun_8bit;
}
]);
