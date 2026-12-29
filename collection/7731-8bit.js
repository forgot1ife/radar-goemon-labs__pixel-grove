window.pixelBatch("7731-8bit",[
function(){
const street_salt_grit_bin_8bit = (() => {
  // 融雪砂ボックス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1a20";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  art(3, 4, [
    '.....wwww........',
    '...wwwwwwwww.....',
    '..wwwwwwwwwwwww..',
    '.bwwbwwwwwbwwwwb.',
    'HHHHHHHHHHHHHHHHH',
    'hhhhhhhhhhhhhhhhh',
    'ddddddddddddddddd',
    '.YyYYYYYYYYYYYoo.',
    '.YyYYWWWWWWYYYoo.',
    '.YyYYWWBBWWYYYoo.',
    '.YyYYWBBBBWYYYoo.',
    '.YyYYWWBBWWYYYoo.',
    '.YyYYWWWWWWYYYoo.',
    '.YYYYYYYYYYYYYoo.',
    '.ooooooooooooooo.',
    '..dd.........dd..'
  ], { w: '#ffffff', b: '#c4dcf6', H: '#fff070', h: '#ffd020', d: '#8a5a10', Y: '#ffc814', y: '#ffe860', o: '#dc9408', W: '#ffffff', B: '#2a78d8' });
  rect(10, 10, 3, 2, '#5a5a70');
  dot(11, 10, '#d0d4e0');
  rect(2, 20, 6, 1, '#e8f4ff');
  rect(15, 20, 6, 1, '#e8f4ff');
  [[3, 2], [16, 3], [20, 8], [2, 10]].forEach((p, i) => {
    const y = p[1] + Math.floor((f + i * 12) % 48 / 6);
    dot(p[0] + Math.round(wave(f, 24, i)), y, '#8ec4f4');
  });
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
return street_salt_grit_bin_8bit;
},
function(){
const conveyor_sand_dune_8bit = (() => {
  // 流れる砂丘床　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1c14";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.floor(f / 4);
  rect(4, 4, 2, 6, '#4cb048');
  rect(2, 5, 1, 3, '#4cb048');
  px(3, 7, '#4cb048');
  dot(4, 4, '#a8ec80');
  dot(4, 6, '#a8ec80');
  for (let x = 2; x <= 20; x++) {
    const m = (x - s + 24) % 12;
    const top = 8 + Math.round(Math.sin(m * Math.PI / 6) * 1.2);
    for (let y = top; y <= 19; y++) {
      let c = y < 13 ? '#ffc94a' : y < 17 ? '#d98c2c' : '#a85c24';
      if (y === top) c = '#fff0a8';
      else if (y < 13 && (x - s + y * 3 + 48) % 6 < 2) c = '#fff0a8';
      else if (y === 13) c = '#9a5020';
      else if (y > 13 && (x * 5 + y * 3) % 11 === 0) c = '#ffc060';
      px(x, y, c);
    }
  }
  for (const [x, y] of [[3, 20], [4, 20], [9, 20], [10, 20], [11, 20], [16, 20], [17, 20]]) px(x, y, '#7c3c18');
  for (let k = 0; k < 3; k++) {
    const x = 7 + (k * 5 + s) % 12;
    dot(x, 4 + k, '#e8a830');
    dot(x - 1, 4 + k, '#ffd870');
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
return conveyor_sand_dune_8bit;
},
function(){
const bg_snowy_tram_boulevard_8bit = (() => {
  // 雪の路面電車通り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1430";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sky = ['#3c3478', '#4c3c84', '#6a488c', '#8c5890', '#b86c94', '#e08890', '#f4a890'];
  for (let y = 2; y <= 20; y++) rect(2, y, 19, 1, y < 16 ? sky[Math.min(6, Math.floor((y - 2) / 2))] : '#dce8fa');
  for (let y = 16; y <= 20; y++) {
    const h = 3 + (y - 16);
    rect(11 - h, y, h * 2 + 1, 1, y % 2 ? '#646484' : '#7c7c9c');
    px(11 - h + 2, y, '#c8c8dc');
    px(11 + h - 2, y, '#c8c8dc');
  }
  for (const x of [3, 19]) {
    line(x, 6, x, 17, '#241834');
    rect(x - 1, 8, 3, 2, '#ffd84a');
    dot(x, 8, '#fff8c0');
    dot(x, 6, '#ffffff');
  }
  const dy = f % 24 < 12 ? 0 : -1;
  line(9, 5 + dy, 11, 3 + dy, '#241834');
  line(11, 3 + dy, 13, 5 + dy, '#241834');
  rect(7, 6 + dy, 9, 11, '#d82c40');
  rect(8, 6 + dy, 7, 1, '#ff8878');
  rect(8, 8 + dy, 7, 4, '#ffe878');
  rect(11, 8 + dy, 1, 4, '#8c1830');
  dot(9, 9 + dy, '#fffce0');
  dot(13, 9 + dy, '#fffce0');
  rect(7, 13 + dy, 9, 1, '#fff0d8');
  dot(8, 15 + dy, '#fff8c0');
  dot(14, 15 + dy, '#fff8c0');
  rect(8, 17 + dy, 2, 1, '#241834');
  rect(13, 17 + dy, 2, 1, '#241834');
  const s = Math.floor(f * 17 / 48);
  [[1, 0], [5, 7], [9, 3], [12, 12], [15, 6], [3, 13], [16, 15], [7, 10]].forEach(p => {
    dot(3 + (p[0] - s + 34) % 17, 3 + (p[1] + s) % 17, '#ffffff');
  });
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
return bg_snowy_tram_boulevard_8bit;
},
function(){
const toy_balance_scale_owl_8bit = (() => {
  // フクロウ天秤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#181840";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const d = Math.round(wave(f, 48) * 2);
  const body = '#3f86e0';
  rect(7, 2, 2, 3, '#2a5cc0');
  rect(14, 2, 2, 3, '#2a5cc0');
  disc(11, 11, 4.6, 7.4, body);
  rect(7, 4, 9, 5, body);
  disc(11, 13, 2.6, 4, '#ffd878');
  dot(10, 13, '#e09830'); dot(12, 13, '#e09830'); dot(11, 15, '#e09830');
  line(7, 11, 4, 9 + d, '#2a5cc0');
  line(7, 10, 4, 8 + d, '#70b0f8');
  line(15, 11, 18, 9 - d, '#2a5cc0');
  line(15, 10, 18, 8 - d, '#70b0f8');
  const blink = f >= 40 && f < 43;
  for (const x of [7, 12]) {
    rect(x, 5, 4, 4, '#ffffff');
    if (blink) rect(x, 7, 4, 1, '#181840');
    else { rect(x + 1, 6, 2, 2, '#181840'); dot(x + 1, 6, '#ffffff'); }
  }
  rect(10, 9, 3, 1, '#ffb020');
  dot(11, 10, '#ffb020');
  rect(7, 19, 9, 2, '#b8743c');
  rect(7, 19, 9, 1, '#e0a060');
  [[2, d, '#f04858', '#48c868'], [16, -d, '#b860e8', '#ff9830']].forEach(([x, o, a, b]) => {
    for (let y = 10 + o; y < 16 + o; y++) dot(x + 2, y, '#8a6030');
    rect(x, 14 + o, 2, 2, a);
    rect(x + 3, 14 + o, 2, 2, b);
    rect(x, 16 + o, 5, 1, '#ffe458');
    rect(x + 1, 17 + o, 3, 1, '#d89810');
  });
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
return toy_balance_scale_owl_8bit;
},
function(){
const medicine_ball_slam_8bit = (() => {
  // メディシンボール　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c100c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  let cy = 9, rx = 7.4, ry = 7.4;
  if (f < 8) cy = 9;
  else if (f < 14) cy = 9 + 3 * ((f - 8) / 6) ** 2;
  else if (f < 18) { cy = 13.2; rx = 8.4; ry = 5.9; }
  else if (f < 32) cy = 12 - Math.sin((f - 18) / 14 * Math.PI) * 2.4;
  else if (f < 34) { cy = 12.6; rx = 7.9; ry = 6.6; }
  else cy = 12 - 3 * (1 - Math.cos((f - 34) / 14 * Math.PI)) / 2;
  rect(3, 20, 17, 1, '#8c94ac');
  for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
    for (let x = Math.ceil(11 - rx); x <= Math.floor(11 + rx); x++) {
      const u = (x - 11) / rx, v = (y - cy) / ry;
      if (u * u + v * v > 1) continue;
      const m = (x - 11 - Math.round((1 - v * v) * 2)) / rx;
      const bend = v - 0.3 * u * u + 0.1;
      const mid = (m < 0) === (bend < 0);
      let c = mid ? '#c0702e' : '#4a3030';
      if (Math.abs(x - 11 - Math.round((1 - v * v) * 2)) < 0.5) c = y % 2 ? '#ffdc98' : '#1c100c';
      else if (y === Math.round(cy + (0.3 * u * u - 0.1) * ry)) c = x % 2 ? '#ffdc98' : '#1c100c';
      else if (u + v < -0.7) c = mid ? '#eca050' : '#7c5450';
      else if (u + v > 0.8) c = mid ? '#8c4418' : '#2e1c20';
      px(x, y, c);
    }
  }
  dot(7, cy - ry * 0.5, '#ffe8d0');
  dot(8, cy - ry * 0.65, '#ffe8d0');
  if (f >= 14 && f < 24) {
    const k = Math.floor((f - 14) / 3);
    for (const s of [-1, 1]) {
      dot(11 + s * (8 + Math.min(k, 2)), 19 - k, '#a8a0b8');
      dot(11 + s * (8 + Math.min(k, 1)), 18 - k, '#c8c0d4');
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
return medicine_ball_slam_8bit;
},
function(){
const canvas_deck_shoes_8bit = (() => {
  // デッキシューズ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#10142c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const shoe = [
    '.tttt...........',
    'tnnnnt..........',
    'nhhnnnttnn......',
    'nnnnnnnttttnnn..',
    'ttttttttnntthhn.',
    'nnnnnnnnnnnnnnnn',
    'WWWWWWWWWWWWWWWW',
    '.wwrwwrwwrwwrww.'
  ];
  const pal = { t: '#c47c3c', n: '#28488c', h: '#5484d0', W: '#ffffff', w: '#e4ecfa', r: '#c43c3c' };
  const a = Math.round(Math.max(0, wave(f, 24)));
  const b = Math.round(Math.max(0, wave(f, 24, Math.PI)));
  art(5, 3 - a, shoe, pal);
  art(2, 12 - b, shoe, pal);
  dot(9, 7 - a, '#ffd090');
  dot(6, 16 - b, '#ffd090');
  const s = Math.floor(f / 6) % 4;
  for (let i = 0; i < 4; i++) dot(2 + i, 5 + ((i + s) % 4 < 2 ? 0 : 1), '#38b8e8');
  for (let i = 0; i < 5; i++) dot(16 + i, 20 - ((i + s) % 4 < 2 ? 0 : 1), '#38b8e8');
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
return canvas_deck_shoes_8bit;
},
function(){
const amaretto_almond_milk_8bit = (() => {
  // アーモンドミルク　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24223c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  for (let y = 2; y <= 19; y++) {
    const h = y < 17 ? 6 : y < 19 ? 5 : 4;
    rect(11 - h, y, h * 2 + 1, 1, '#bfe2f4');
    if (y > 3 && y < 18) { px(11 - h + 1, y, '#e4f6ff'); }
  }
  rect(6, 3, 11, 1, '#8cbcdc');
  rect(5, 2, 13, 1, '#eefaff');
  for (let x = 6; x <= 16; x++) {
    const top = 7 + Math.round(wave(f, 24, -x * 0.65));
    for (let y = top; y <= 17; y++) px(x, y, y === top ? '#ffffff' : x > 13 ? '#e8dcc4' : '#fffaec');
  }
  dot(7, 9, '#ffffff'); dot(7, 10, '#ffffff'); dot(7, 11, '#ffffff');
  const almond = [
    '..kk.',
    '.kahk',
    'kahlk',
    'kalk.',
    '.kk..'
  ];
  const pal = { k: '#4a2410', a: '#c87830', h: '#ffd090', l: '#a85a20', d: '#703818' };
  art(2, 15, almond, pal);
  art(15, 14, almond, pal);
  art(11, 16, almond, pal);
  const t = f % 48;
  if (t < 12) { dot(16, 4 + Math.floor(t / 3), '#ffffff'); dot(16, 5 + Math.floor(t / 3), '#ffffff'); }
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
return amaretto_almond_milk_8bit;
},
function(){
const wooden_ship_wheel_mirror_8bit = (() => {
  // 舵輪ミラー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22120c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const ends = [[11, 2], [17, 5], [20, 11], [17, 17], [11, 20], [5, 17], [2, 11], [5, 5]];
  ends.forEach(([x, y], i) => {
    line(11, 11, x, y, '#b86c30');
    const dx = Math.sign(x - 11), dy = Math.sign(y - 11);
    px(x, y, '#e8a860');
    if (i % 2) { px(x + dx, y + dy, '#8a481c'); px(x, y + dy, '#c87c38'); px(x + dx, y, '#c87c38'); }
    else { px(x + dy, y + dx, '#c87c38'); px(x - dy, y - dx, '#c87c38'); }
  });
  disc(11, 11, 7.1, 7.1, '#a85c24');
  disc(10.5, 10.5, 6.3, 6.3, '#d8924a');
  disc(11, 11, 5.6, 5.6, '#7a3c18');
  disc(11, 11, 4.6, 4.6, '#8ad4f8');
  const k = Math.floor(f * 30 / 48) - 8;
  for (let y = 7; y <= 15; y++) {
    for (let x = 7; x <= 15; x++) {
      if ((x - 11) ** 2 + (y - 11) ** 2 > 21) continue;
      const q = x - 7 + y - 7 - k;
      if (q === 0 || q === 1) dot(x, y, '#ffffff');
      else if (q === 3) dot(x, y, '#d8f4ff');
      else if (y > 12) dot(x, y, y === 13 && (x + Math.floor(f / 6)) % 4 < 2 ? '#d8f4ff' : '#3c98d8');
    }
  }
  for (const [x, y] of [[11, 5], [17, 11], [11, 17], [5, 11]]) dot(x, y, '#ffe060');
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
return wooden_ship_wheel_mirror_8bit;
},
function(){
const corrugated_zinc_sheet_8bit = (() => {
  // トタン波板　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c2038";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const tone = ['#dfe8f4', '#b4c2d8', '#7c8aa8', '#98a6c2'];
  const sh = Math.floor(f * 26 / 48) - 4;
  for (let i = 0; i < 17; i++) {
    const m = i % 4;
    const lift = m === 0 ? 0 : m === 2 ? 2 : 1;
    for (let y = 2 + lift; y <= 18 + lift; y++) {
      const x = 2 + i + Math.floor((20 - y) / 7);
      let c = tone[m];
      const q = i + Math.floor(y / 4) - sh;
      if (q >= 0 && q < 4) c = m === 0 ? '#ffffff' : m === 1 ? '#e8f2ff' : m === 3 ? '#c4d2ea' : '#98a8c6';
      else if (m === 1 && (i * 7 + y * 5) % 13 === 0) c = '#d0dcee';
      px(x, y, c);
    }
  }
  for (const [x, y] of [[4, 5], [12, 5], [18, 5], [3, 16], [10, 16], [16, 16]]) {
    dot(x, y, '#ffffff');
    dot(x + 1, y, '#525a78');
    dot(x, y + 1, '#525a78');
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
return corrugated_zinc_sheet_8bit;
},
function(){
const valiha_bamboo_tube_8bit = (() => {
  // 竹筒琴ヴァリハ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14200c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pluck = Math.floor(f / 16) % 3;
  const t = f % 16;
  for (let y = 2; y <= 20; y++) {
    for (let x = 2; x <= 20; x++) {
      const u = x - 5 + 17 - y, v = x - 5 - (17 - y);
      if (u < -1 || u > 23 || Math.abs(v) > 5) continue;
      let c = v < -2 ? '#c4ec6c' : v > 2 ? '#4c8c28' : '#84c43c';
      if (u < 2 || u > 21) c = v < 0 ? '#e0c060' : '#a87c28';
      px(x, y, c);
    }
  }
  [-3, 0, 3].forEach((v, k) => {
    for (let u = 4; u <= 20; u++) {
      if ((u + v) % 2) continue;
      let o = 0;
      if (k === pluck && u > 7 && u < 17 && t < 12) o = (Math.floor(t / 2) % 2 ? 1 : -1);
      const x = 5 + (u + v) / 2, y = 17 - (u - v) / 2;
      dot(x + o, y + o, k === pluck && t < 12 ? '#ffffff' : '#fff0a0');
      dot(x + o + 1, y + o, '#3c6c20');
    }
  });
  for (const [x, y] of [[5, 15], [8, 16], [13, 6], [16, 8]]) rect(x, y, 2, 1, '#8a4c1c');
  disc(17.5, 4.5, 2.6, 2.6, '#e8c878');
  disc(17.5, 4.5, 1.2, 1.2, '#5c3814');
  if (t < 12) {
    const r = Math.floor(t / 4);
    dot(4 - Math.min(r, 2), 8 - r, '#40b8e8');
    dot(5 - Math.min(r, 2), 7 - r, '#40b8e8');
    dot(18 + Math.min(r, 2), 15 + r, '#40b8e8');
    dot(17 + Math.min(r, 2), 16 + r, '#40b8e8');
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
return valiha_bamboo_tube_8bit;
}
]);
