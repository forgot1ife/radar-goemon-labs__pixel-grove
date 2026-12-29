window.pixelBatch("7741-8bit",[
function(){
const wooden_laundry_dolly_8bit = (() => {
  // 洗濯かき混ぜ棒　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24120c";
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
  const a = wave(f, 48) * 1.4;
  const w = Math.round(4 + 3 * Math.abs(Math.cos(a)));
  const tilt = Math.round(Math.sin(a) * 1.2);
  const legs = [0, 1, 2, 3, 4].map(k => a + k * Math.PI * 2 / 5).sort((p, q) => Math.cos(p) - Math.cos(q));
  rect(10, 4, 3, 10, '#d8944c');
  rect(10, 4, 1, 10, '#f8c880');
  rect(12, 4, 1, 10, '#9c5c28');
  for (let x = -w; x <= w; x++) {
    const y = 2 + Math.round(-x / w * tilt * 0.6);
    rect(11 + x, y + 1, 1, 2, '#c47c38');
    px(11 + x, y + 1, '#f0b468');
  }
  rect(9, 11, 5, 1, '#8c94ac');
  rect(7, 13, 9, 2, '#c8823c');
  rect(8, 13, 7, 1, '#f0b870');
  for (const p of legs) {
    const x = 11 + Math.round(Math.sin(p) * 4.6);
    const front = Math.cos(p) > 0;
    line(11 + Math.sin(p) * 2.4, 15, x, front ? 19 : 17, front ? '#c8823c' : '#8a4c20');
    if (front) dot(x, 16, '#f8c880');
  }
  for (const [x, y, r] of [[5, 19, 2], [8, 20, 1.2], [14, 20, 1.2], [17, 19, 2]]) {
    disc(x, y + (Math.floor(f / 6 + x) % 2 ? 0 : -0.4), r, r * 0.8, '#eef8ff');
  }
  [[3, 0], [18, 16], [5, 32]].forEach(([x, o]) => {
    const t = (f + o) % 48;
    if (t < 30) {
      const y = 15 - Math.floor(t / 4);
      dot(x, y, '#58b8f0'); dot(x + 1, y - 1, '#58b8f0'); dot(x + 2, y, '#58b8f0'); dot(x + 1, y + 1, '#58b8f0');
    }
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
return wooden_laundry_dolly_8bit;
},
function(){
const fx_sand_hourglass_burst_8bit = (() => {
  // 時の砂の魔法光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a2008";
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
  const ring = front => {
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      if ((Math.sin(a) >= 0) !== front) continue;
      const on = (i + Math.floor(f * 20 / 48)) % 10;
      dot(11 + Math.cos(a) * 8.6, 13 + Math.sin(a) * 4, on < 2 ? '#a8f0ff' : on < 6 ? '#28b8f0' : '#1c70c8');
    }
  };
  ring(false);
  rect(7, 4, 9, 2, '#ffc020');
  rect(7, 17, 9, 2, '#ffc020');
  rect(7, 4, 9, 1, '#ffe880');
  const half = [3, 3, 2, 1, 0, 0, 0, 1, 2, 3, 3];
  half.forEach((h, j) => rect(11 - h, 6 + j, h * 2 + 1, 1, '#d8f4ff'));
  rect(9, 6, 5, 2, '#ffb818');
  rect(10, 8, 3, 1, '#ffd848');
  dot(11, 9 + (2 - Math.floor(f / 3) % 3), '#ffb818');
  dot(11, 10 + (2 - Math.floor(f / 3) % 3), '#e89010');
  rect(10, 15, 3, 1, '#ffb818');
  rect(9, 16, 5, 1, '#e89010');
  ring(true);
  for (let k = 0; k < 12; k++) {
    const p = (f / 48 + k / 12) % 1;
    const a = p * Math.PI * 3 + k * 2.1;
    const x = 11 + Math.cos(a) * (7.8 - 2 * p), y = 19.5 - 17 * p;
    if (p < 0.72) {
      px(x, y, '#ffd028');
      px(x + 1, y, '#f09810');
      if (k % 2 === 0) { px(x, y + 1, '#f09810'); px(x + 1, y + 1, '#c86c08'); }
      dot(x, y, '#fff8b0');
    } else {
      dot(x, y, p < 0.86 ? '#ffc020' : '#f8a828');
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
return fx_sand_hourglass_burst_8bit;
},
function(){
const ui_game_bestiary_book_8bit = (() => {
  // 魔物図鑑　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c0c30";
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
  const dy = f % 48 >= 12 && f % 48 < 36 ? -1 : 0;
  rect(5, 20, 14, 1, '#8c84ac');
  rect(5, 4 + dy, 15, 15, '#58249c');
  rect(17, 4 + dy, 3, 14, '#fff2d0');
  for (let y = 5; y < 18; y += 2) rect(18, y + dy, 2, 1, '#c8a870');
  rect(3, 3 + dy, 15, 16, '#7a34c4');
  rect(3, 3 + dy, 2, 16, '#4c1c88');
  rect(6, 3 + dy, 11, 1, '#b070f0');
  for (const [x, y] of [[5, 3], [15, 3], [5, 17], [15, 17]]) {
    rect(x, y + dy + (y > 10 ? 1 : 0), 3, 1, '#ffd030');
    rect(x + (x > 10 ? 2 : 0), y + dy + (y > 10 ? -1 : 0), 1, 3, '#ffd030');
  }
  const emblem = [
    '....yy...',
    'y..ydyy.y',
    'yy..y..yy',
    'yyy.y.yyy',
    'yyyyyyyyy',
    'y.yyyyy.y',
    '...y.y...',
    '......y..',
    '....yy...'
  ];
  const k = Math.floor(f * 32 / 48) - 6;
  emblem.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue;
      const q = i + j - k;
      px(7 + i, 6 + j + dy, row[i] === 'd' ? '#c02858' : q >= 0 && q < 3 ? '#ffffd8' : j > 4 ? '#e8a018' : '#ffd030');
    }
  });
  rect(19, 10 + dy, 2, 3, '#e83858');
  [[2, 2, 0], [20, 3, 16], [2, 19, 32]].forEach(([x, y, o]) => {
    const t = (f + o) % 48;
    if (t >= 14) return;
    dot(x, y, '#ffe858');
    if (t > 3 && t < 11) { dot(x - 1, y, '#f0a820'); dot(x + 1, y, '#f0a820'); dot(x, y - 1, '#f0a820'); dot(x, y + 1, '#f0a820'); }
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
return ui_game_bestiary_book_8bit;
},
function(){
const railway_rotary_snowplow_8bit = (() => {
  // ロータリー除雪車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c101c";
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
  rect(15, 4, 3, 4, '#40384c');
  rect(14, 4, 5, 1, '#6c6480');
  rect(10, 8, 11, 10, '#d42838');
  rect(10, 7, 11, 2, '#5c5470');
  rect(11, 7, 10, 1, '#8c84a4');
  rect(14, 10, 3, 3, '#ffe468');
  rect(18, 10, 2, 3, '#ffe468');
  dot(14, 10, '#fffce0');
  rect(13, 14, 8, 1, '#ffd030');
  rect(12, 16, 9, 2, '#8c1428');
  for (const x of [12, 17]) {
    rect(x, 18, 3, 2, '#484058');
    dot(x + (Math.floor(f / 3) % 3), 18, '#c8c4dc');
  }
  rect(2, 20, 19, 1, '#8c8ca4');
  disc(8, 13, 6, 6, '#34283c');
  const turn = f * Math.PI / 24;
  for (let y = 8; y <= 18; y++) {
    for (let x = 3; x <= 13; x++) {
      const r = Math.hypot(x - 8, y - 13);
      if (r > 4.9) continue;
      const q = ((Math.atan2(y - 13, x - 8) - turn - r * 0.12) / (Math.PI / 2) % 1 + 1) % 1;
      dot(x, y, q < 0.3 ? '#eef2ff' : q < 0.5 ? '#98a0bc' : '#584c68');
    }
  }
  rect(7, 12, 3, 3, '#e83848');
  dot(8, 13, '#ffd0c0');
  for (let k = 0; k < 4; k++) {
    const p = (f / 24 + k / 4) % 1;
    const x = 8 - 5 * p, y = 6 - Math.sin(p * Math.PI * 0.75) * 4 + p * p * 2;
    disc(x, y, 1.7 - p * 0.7, 1.7 - p * 0.7, p < 0.5 ? '#ffffff' : '#d8ecff');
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
return railway_rotary_snowplow_8bit;
},
function(){
const victorian_bandstand_pavilion_8bit = (() => {
  // 八角の野外音楽堂　12fps・48コマ
  const S = 24, N = 48;
  const K = "#14202c";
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
  rect(11, 2, 1, 3, '#ffc830');
  disc(11, 3, 1.2, 1.2, '#ffd848');
  [[11, 5, 2], [11, 6, 4], [11, 7, 6], [11, 8, 7], [11, 9, 8]].forEach(([c, y, h]) => {
    rect(c - h, y, h * 2 + 1, 1, '#2ca088');
    px(c - Math.floor(h / 2), y, '#8ce8cc');
    px(c - h, y, '#58c8a8');
    px(c + Math.floor(h / 2), y, '#14685c');
    px(c + h, y, '#14685c');
    px(c, y, '#58c8a8');
  });
  rect(2, 10, 19, 1, '#ffffff');
  for (let x = 3; x <= 19; x += 2) px(x, 11, '#ffd848');
  rect(4, 11, 15, 6, '#3c4860');
  for (const x of [4, 8, 14, 18]) { rect(x, 11, 1, 6, '#ffffff'); px(x, 12, '#d0d8e8'); }
  rect(3, 14, 17, 1, '#ffffff');
  for (let x = 4; x <= 18; x += 2) rect(x, 15, 1, 2, '#d0d8ec');
  rect(3, 17, 17, 2, '#b4aac4');
  rect(3, 17, 17, 1, '#e4dcf0');
  rect(8, 19, 7, 1, '#d8d0e4');
  rect(6, 20, 11, 1, '#a096b4');
  if (f % 24 < 10) { dot(13, 2, '#ffd030'); dot(14, 1, '#ffd030'); dot(9, 2, '#ffd030'); }
  [[2, 0, '#e8388c'], [18, 24, '#7848e0'], [10, 12, '#ffd848']].forEach(([x, o, c]) => {
    const t = (f + o) % 48;
    const y = 15 - Math.floor(t / 8);
    const nx = x + Math.round(wave(t, 24));
    if (t > 40) return;
    dot(nx, y, c); dot(nx + 1, y, c); dot(nx + 1, y - 1, c); dot(nx + 1, y - 2, c); dot(nx + 2, y - 2, c);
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
return victorian_bandstand_pavilion_8bit;
},
function(){
const porcelain_bell_staff_8bit = (() => {
  // 白磁の鈴杖　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1830";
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
  const s = Math.round(wave(f, 48) * 1.4);
  const staff = [[3, 20], [4, 17], [5, 14], [6, 11], [7, 8], [8, 5], [10, 3], [12, 2], [14, 3], [15, 5]];
  for (let i = 1; i < staff.length; i++) {
    const [ax, ay] = staff[i - 1], [bx, by] = staff[i];
    line(ax, ay, bx, by, '#f0d8a8');
    line(ax + 1, ay, bx + 1, by, '#c09860');
  }
  rect(3, 19, 2, 2, '#ffc830');
  rect(6, 10, 2, 3, '#e8384c');
  line(15, 6, 15 + s, 9, '#e8384c');
  const x = 15 + s;
  rect(x - 1, 9, 3, 1, '#e8384c');
  [1, 2, 3, 3, 3, 4].forEach((h, j) => {
    rect(x - h, 10 + j, h * 2 + 1, 1, '#ffffff');
    px(x + h, 10 + j, '#b8c8ec');
  });
  rect(x - 4, 15, 9, 1, '#2c58c8');
  dot(x - 2, 12, '#2c58c8'); dot(x - 1, 13, '#2c58c8'); dot(x, 12, '#2c58c8'); dot(x + 1, 13, '#2c58c8'); dot(x + 2, 12, '#2c58c8');
  dot(x, 16, '#8a5820');
  const tx = 15 + Math.round(wave(f, 48, -0.7) * 2);
  rect(tx, 17, 1, 1, '#ffc830');
  rect(tx - 1, 18, 3, 2, '#e8384c');
  const t = f % 24;
  const r = 5 + t / 8;
  for (let k = 0; k < 16; k++) {
    if (t > 18 && k % 2) continue;
    const a = k * Math.PI / 8 + 0.2;
    const hx = Math.round(x + Math.cos(a) * r), hy = Math.round(13 + Math.sin(a) * r);
    if (hx > 0 && hx < 22 && hy > 0 && hy < 22 && !g[hy * S + hx]) dot(hx, hy, '#48d0f0');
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
return porcelain_bell_staff_8bit;
},
function(){
const horse_flowing_mane_8bit = (() => {
  // 風になびくたてがみ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#200c0c";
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
  art(8, 2, [
    '....c..c.....',
    '....cs.cs....',
    '....ccccc....',
    '...cccccwc...',
    '...ccccccww..',
    '..ccccekccwc.',
    '..ccccccccwcc',
    '..cccccccmmmm',
    '.ccccccsmmmnm',
    '.cccccss.mmmm',
    '.ccccccs.....',
    'hhcccccs.....',
    'hhccccccs....',
    'hccccccccs...',
    'hcccccccss...',
    'ccccccccsss..',
    'ccccccccss...',
    'cccccccsss...',
    'ccccccsss....'
  ], { c: '#b85420', h: '#e07c34', s: '#80340c', w: '#fff0e0', e: '#ffffff', k: '#200c0c', m: '#e8a880', n: '#5c2418' });
  [[12, 4, 7], [11, 6, 9], [10, 9, 8], [9, 12, 7], [9, 15, 6]].forEach(([x0, y0, len], k) => {
    for (let i = 0; i <= len; i++) {
      const y = y0 + i * 0.25 + Math.sin(i * 0.75 - f * Math.PI / 12 + k * 1.1) * 1.3 * Math.min(1, i / 4);
      const x = x0 - i;
      px(x, y, k % 2 ? '#6c2c0c' : '#44180c');
      if (i < len - 1) px(x, y + 1, k % 2 ? '#44180c' : '#6c2c0c');
      if (i > 1 && i < len - 2) dot(x, y, k % 2 ? '#e88838' : '#a44c1c');
    }
  });
  line(13, 4, 15, 5, '#44180c');
  const gust = Math.floor(f / 2) % 24;
  if (gust < 6) for (let i = 0; i < 3; i++) dot(8 - gust + i, 20, '#68c0ec');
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
return horse_flowing_mane_8bit;
},
function(){
const medical_crutch_forearm_8bit = (() => {
  // 前腕クラッチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#141c38";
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
  const lean = (1 - Math.cos(f * Math.PI / 24)) * 1.2;
  const off = y => Math.round(lean * (19 - y) / 17);
  const bar = (x, y, w, c) => rect(x + off(y), y, w, 1, c);
  rect(5, 21, 10, 1, '');
  for (let y = 2; y <= 7; y++) {
    bar(5, y, 2, '#2c70e0');
    bar(5, y, 1, '#7cb8ff');
  }
  for (const y of [2, 3, 6, 7]) bar(7, y, y === 2 || y === 7 ? 5 : 6, y % 4 === 2 ? '#7cb8ff' : '#2c70e0');
  for (let y = 8; y <= 18; y++) {
    bar(8, y, 1, '#f4f8ff');
    bar(9, y, 1, '#b8c4dc');
    bar(10, y, 1, '#7c88a8');
  }
  for (const y of [14, 16]) dot(9 + off(y), y, '#40486c');
  dot(8 + off(8 + Math.floor(f / 2) % 11), 8 + Math.floor(f / 2) % 11, '#ffffff');
  for (let y = 9; y <= 11; y++) bar(10, y, 8, y === 9 ? '#7cb8ff' : y === 11 ? '#1c4ca8' : '#2c70e0');
  for (const x of [13, 15]) dot(x + off(10), 10, '#1c4ca8');
  bar(8, 12, 4, '#2c70e0');
  rect(8, 18, 3, 1, '#585470');
  rect(7, 19, 5, 2, '#383448');
  rect(8, 19, 2, 1, '#706c8c');
  const t = f % 48;
  if (t >= 20 && t < 32) {
    dot(16, 3, '#38a8f0');
    if (t > 22 && t < 29) { dot(15, 3, '#38a8f0'); dot(17, 3, '#38a8f0'); dot(16, 2, '#38a8f0'); dot(16, 4, '#38a8f0'); }
  }
  for (let x = 13; x <= 17; x++) dot(x, 20, '#98a0bc');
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
return medical_crutch_forearm_8bit;
},
function(){
const blue_milk_cap_mushroom_8bit = (() => {
  // ルリハツタケ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#10143c";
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
  rect(9, 12, 5, 8, '#5c94ec');
  rect(9, 12, 2, 8, '#9cccff');
  rect(13, 12, 1, 8, '#2c58bc');
  rect(8, 18, 7, 2, '#5c94ec');
  dot(11, 15, '#2c58bc'); dot(12, 17, '#2c58bc');
  const b = f % 48 >= 24 && f % 48 < 36 ? 1 : 0;
  for (let y = 3; y <= 11; y++) {
    const h = [4, 6, 7, 8, 9, 9, 9, 9, 8][y - 3];
    for (let x = 11 - h; x <= 11 + h; x++) {
      const r = Math.hypot((x - 11) / 9.4, (y - 5) / 7);
      let c = Math.floor(r * 6) % 2 ? '#2444a8' : '#3c70d8';
      if (x < 9 && y < 7 && r < 0.75) c = '#78b0f8';
      if (y === 11) c = '#1c2c78';
      px(x, y + b, c);
    }
  }
  for (let x = 4; x <= 18; x++) px(x, 12 + b, x % 2 ? '#88c0ff' : '#3458b8');
  dot(7, 5 + b, '#e0f4ff'); dot(8, 4 + b, '#e0f4ff');
  rect(3, 20, 17, 1, '#54a838');
  for (const x of [4, 5, 7, 16, 17, 19]) px(x, 19, '#84d050');
  disc(5, 17, 2, 1.4, '#3c70d8');
  px(5, 18, '#9cccff'); px(4, 16, '#78b0f8');
  const t = f % 48;
  const y = t < 24 ? 13 : 13 + Math.floor((t - 24) / 3);
  if (y < 19 && t < 42) {
    px(19, y, '#58a0ff');
    if (t > 8) px(19, y + 1, '#3878e8');
    dot(19, y, '#d8f0ff');
  }
  if (t >= 6 && t < 20) {
    dot(16, 6, '#ffffff');
    if (t > 9 && t < 17) { dot(15, 6, '#a8dcff'); dot(17, 6, '#a8dcff'); dot(16, 5, '#a8dcff'); dot(16, 7, '#a8dcff'); }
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
return blue_milk_cap_mushroom_8bit;
},
function(){
const mini_golf_windmill_8bit = (() => {
  // パターゴルフの風車　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1c1420";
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
  rect(2, 17, 19, 2, '#58c440');
  for (let x = 2; x <= 20; x += 3) px(x, 17, '#98ec68');
  rect(2, 19, 19, 2, '#a86830');
  rect(2, 19, 19, 1, '#3c8c2c');
  rect(8, 9, 7, 9, '#e03844');
  rect(8, 9, 2, 9, '#ff7868');
  rect(13, 9, 2, 9, '#a01c34');
  [1, 2, 3, 4, 5].forEach((h, j) => rect(11 - h, 6 + j, h * 2 + 1, 1, j < 2 ? '#4890e8' : '#2c60c0'));
  rect(10, 14, 3, 1, '#28101c');
  rect(9, 15, 5, 3, '#28101c');
  line(19, 12, 19, 17, '#d8d8e8');
  rect(17, 12, 2, 2, '#ffd830');
  const t = f % 48;
  let bx = null;
  if (t < 22) bx = 2 + Math.floor(t * 8 / 22);
  else if (t >= 28) bx = 12 + Math.floor((t - 28) * 6 / 20);
  if (bx !== null) {
    rect(bx, 16, 2, 2, '#ffffff');
    dot(bx + 1, 17, '#a8b4d0');
  }
  // 羽根は塔に埋もれないよう、縁取りしてから重ねる
  const turn = f * Math.PI / 48 + Math.PI / 4;
  const sail = new Map();
  for (let y = 1; y <= 16; y++) {
    for (let x = 2; x <= 20; x++) {
      for (let k = 0; k < 4; k++) {
        const a = turn + k * Math.PI / 2;
        const u = (x - 11) * Math.cos(a) + (y - 7) * Math.sin(a);
        const v = (y - 7) * Math.cos(a) - (x - 11) * Math.sin(a);
        if (u > 0 && u < 6.8 && Math.abs(v) < 0.6) sail.set(y * S + x, '#b87434');
        else if (u > 2.6 && u < 6.8 && v >= 0.6 && v < 1.7) sail.set(y * S + x, '#fff4d0');
      }
    }
  }
  for (const i of sail.keys()) {
    for (const j of [i - 1, i + 1, i - S, i + S]) if (!sail.has(j)) dot(j % S, Math.floor(j / S), '#4a2410');
  }
  for (const [i, c] of sail) dot(i % S, Math.floor(i / S), c);
  rect(10, 6, 3, 3, '#ffc830');
  for (let y = 6; y <= 8; y++) for (let x = 10; x <= 12; x++) dot(x, y, '#ffb020');
  dot(10, 6, '#fff8b0');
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
return mini_golf_windmill_8bit;
}
]);
