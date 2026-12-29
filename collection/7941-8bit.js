window.pixelBatch("7941-8bit",[
function(){
const bg_moonlit_windmill_canal_8bit = (() => {
  // 満月の風車と運河　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  for (let y = 2; y <= 20; y++) {
    const c = y < 6 ? '#1c1e5a' : y < 10 ? '#2a3080' : y < 13 ? '#3c4aa0' : y === 13 ? '#14122e' : y < 17 ? '#24368a' : '#182460';
    const in_ = y === 2 || y === 20 ? 1 : 0;
    R(2 + in_, y, 19 - in_ * 2, 1, c);
  }
  E(15.5, 6, 3.4, 3.4, '#fff2a8'); E(15, 5.5, 2.2, 2.2, '#fffce0'); P(17, 7, '#e8cc70'); P(14, 7, '#f0d880'); P(16, 4, '#f0d880');
  for (let y = 9; y <= 12; y++) R(6 - Math.floor((y - 9) / 2), y, 4 + Math.floor((y - 9) / 2) * 2, 1, '#0c0a20');
  R(6, 8, 4, 1, '#0c0a20'); P(7, 7, '#0c0a20'); P(8, 7, '#0c0a20');
  R(9, 9, 1, 2, '#6a5c98'); P(10, 11, '#6a5c98'); P(10, 12, '#6a5c98');
  P(7, 11, '#ffb830'); P(17, 12, '#ffb830'); R(16, 12, 3, 1, '#0c0a20'); P(17, 12, '#ffb830'); R(11, 12, 9, 1, '#14122e');
  const a = f / 48 * Math.PI / 2 + 0.4;
  for (let k = 0; k < 4; k++) {
    const t = a + k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
    for (let r = 0; r <= 4.6; r += 0.4) { D(7.5 + c * r, 8 + s * r, '#0c0a20'); if (r > 1.8) D(7.5 + c * r - s * 0.9, 8 + s * r + c * 0.9, '#c4b4ec'); }
  }
  D(7, 8, '#e8a040');
  for (let j = 0; j < 4; j++) {
    const y = 14 + j * 2 - (j === 3 ? 1 : 0), w = 5 - j;
    const x = 15 - Math.floor(w / 2) + Math.round(Math.sin(f / 24 * Math.PI * 2 + j * 1.7));
    R(x, y, w, 1, j < 2 ? '#fff2a8' : '#c8b86c');
  }
  R(4 + Math.floor(f / 12) % 3, 15, 3, 1, '#4a62c0'); R(7 - Math.floor(f / 12) % 3, 18, 3, 1, '#4a62c0');
  [[4, 4], [11, 3], [19, 10], [12, 9]].forEach(([x, y], i) => { if ((f + i * 11) % 48 < 34) P(x, y, (f + i * 11) % 48 < 8 ? '#8a9ae0' : '#ffffff'); });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_moonlit_windmill_canal_8bit;
},
function(){
const hnefatafl_viking_board_8bit = (() => {
  // タフル盤　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  R(2, 2, 19, 19, '#8a4c22'); R(2, 2, 19, 1, '#c88448'); R(2, 2, 1, 19, '#b06c34'); R(3, 3, 17, 17, '#4a2416');
  R(4, 4, 15, 15, '#e8b870');
  for (const k of [7, 11, 15]) { R(k, 4, 1, 15, '#d09850'); R(4, k, 15, 1, '#d09850'); }
  for (const [x, y] of [[4, 4], [17, 4], [4, 17], [17, 17]]) R(x, y, 2, 2, '#c0342c');
  const man = (x, y, c, h, d) => { P(x, y - 1, h); R(x - 1, y, 3, 1, c); P(x - 1, y, h); P(x, y + 1, d); };
  for (const [x, y] of [[8, 5], [14, 5], [5, 11], [17, 11], [11, 17]]) man(x, y, '#2e1e44', '#6a5890', '#120a1c');
  for (const [x, y] of [[7, 9], [15, 9], [7, 14], [15, 14]]) man(x, y, '#ffffff', '#ffffff', '#b8b0d8');
  const t = f % 48;
  const m = t < 8 ? 0 : t < 20 ? (t - 8) / 12 : t < 34 ? 1 : t < 46 ? 1 - (t - 34) / 12 : 0;
  const ky = 10 - Math.round(m * 3);
  R(9, ky, 5, 4, '#251728'); R(10, ky + 1, 3, 2, '#ffc820'); R(10, ky + 3, 3, 1, '#c88410'); P(10, ky + 1, '#fff080');
  P(10, ky - 1, '#ffe040'); P(12, ky - 1, '#ffe040'); P(11, ky, '#fff080'); P(11, ky - 2, '#fff8c0');
  if (m > 0.3) { const o = f % 8 < 4 ? 0 : 1; D(8 - o, ky + 1, '#fff8a0'); D(14 + o, ky + 1, '#fff8a0'); D(8, ky - 1 - o, '#ffffff'); D(14, ky - 1 - o, '#ffffff'); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return hnefatafl_viking_board_8bit;
},
function(){
const electric_boot_warmer_tray_8bit = (() => {
  // 温熱シューズマット　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  R(3, 15, 17, 3, '#6a6680'); R(3, 15, 17, 1, '#9a96b0'); R(3, 18, 18, 3, '#3a3650'); R(20, 16, 1, 2, '#4a4662');
  const hot = f % 24 < 12;
  for (let x = 4; x < 19; x += 2) { P(x, 16, hot ? '#ff9a30' : '#e0701c'); P(x, 17, '#2a2640'); }
  R(4, 19, 10, 1, '#55506c');
  const boot = (x, y) => {
    R(x, y, 4, 7, '#ffc820'); R(x, y, 4, 1, '#fff080'); R(x, y + 1, 4, 1, '#a86c10'); R(x + 1, y + 2, 1, 4, '#ffe458');
    R(x, y + 4, 6, 3, '#ffc820'); R(x + 3, y + 4, 2, 1, '#ffe458'); R(x, y + 6, 6, 1, '#b87810');
  };
  boot(5, 8); R(11, 9, 1, 7, '#251728'); boot(12, 9);
  R(17, 19, 2, 1, f % 16 < 10 ? '#ff3040' : '#a01830'); if (f % 16 < 10) P(17, 19, '#ffc0b0');
  [[3, 12, 0], [10, 8, 9], [19, 11, 17], [8, 5, 4], [15, 6, 13]].forEach(([x, y, p]) => {
    const u = (f + p) % 24;
    for (let k = 0; k < 3; k++) {
      const yy = y - Math.floor(u / 6) + k;
      if (yy < 2 || yy > 14 || u > 20) continue;
      D(x + Math.round(Math.sin((yy + f / 4) * 1.6) * 0.8), yy, k === 0 ? '#ffc060' : '#ff8a28');
    }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_boot_warmer_tray_8bit;
},
function(){
const sketch_viewfinder_frame_8bit = (() => {
  // デッサン枠　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const o = Math.round((1 - Math.cos(f / 48 * Math.PI * 2)) * 1.5);
  R(2, 2, 13, 3, '#48445e'); R(2, 2, 3, 13, '#48445e'); R(2, 2, 13, 1, '#8a86a6'); R(2, 2, 1, 13, '#8a86a6');
  for (let i = 5; i < 14; i += 2) { P(i, 4, '#f4f4ff'); P(4, i, '#f4f4ff'); }
  R(5, 5, 7 + o, 1, null);
  const bx = 6 + o, by = 15 + o, rx = 15 + o, ry = 6 + o;
  R(bx - 1, by - 1, 13, 1, '#251728'); R(rx - 1, ry - 1, 1, 12, '#251728');
  R(bx, by, 12, 3, '#322e48'); R(rx, ry, 3, 12, '#322e48'); R(bx, by, 9, 1, '#6a668a'); R(rx, ry, 1, 9, '#6a668a');
  for (let i = 1; i < 9; i += 2) { P(bx + i, by, '#f4f4ff'); P(rx, ry + i, '#f4f4ff'); }
  const screw = (x, y) => { R(x, y, 2, 2, '#ffc830'); P(x, y, '#fff4a8'); P(x + 1, y + 1, '#a87010'); };
  screw(2, 2); screw(rx + 1, by + 1); screw(rx, 3 + o); screw(3 + o, by);
  const x1 = 5, x2 = rx - 2, y1 = 5, y2 = by - 2;
  for (const k of [1, 2]) {
    const gx = Math.round(x1 + (x2 - x1) * k / 3), gy = Math.round(y1 + (y2 - y1) * k / 3);
    for (let y = y1 + 1; y <= y2; y += 2) D(gx, y, '#e8a820');
    for (let x = x1 + 1; x <= x2; x += 2) D(x, gy, '#e8a820');
  }
  const g = f % 24; if (g < 8) { D(5 + g, 3, '#ffffff'); D(3, 5 + g, '#ffffff'); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sketch_viewfinder_frame_8bit;
},
function(){
const bamboo_room_divider_8bit = (() => {
  // 青竹の間仕切り　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const w = Math.round(Math.sin(f / 48 * Math.PI * 2));
  const fx = [2, 8 + w, 15 - w, 20];
  const fy = [3, 6, 3, 6];
  for (let p = 0; p < 3; p++) {
    for (let x = fx[p]; x <= fx[p + 1]; x++) {
      const top = Math.round(fy[p] + (fy[p + 1] - fy[p]) * (x - fx[p]) / (fx[p + 1] - fx[p]));
      const k = (x - fx[p]) % 3;
      const pale = p === 1;
      const c = k === 0 ? (pale ? '#2c8a3c' : '#48b848') : k === 1 ? (pale ? '#48a84c' : '#98e464') : '#1c6434';
      R(x, top, 1, 13, c);
      if (k === 0) P(x, top - 1, '#d8f088');
      if (k !== 2) { P(x, top + 5, '#d8f088'); P(x, top + 6, '#1c5a30'); P(x, top + 9, '#d8f088'); }
      P(x, top + 2, '#b87830'); P(x, top + 11, '#8a5424');
      const sh = (f % 24) - 2 + Math.floor(x / 3) * 2;
      if (k === 1 && sh >= 3 && sh <= 12 && sh !== 6) P(x, top + sh, '#f0ffd0');
    }
  }
  for (let i = 1; i < 3; i++) for (let y = fy[i] - 1; y <= fy[i] + 13; y++) P(fx[i], y, '#251728');
  for (let i = 0; i < 4; i++) R(fx[i], fy[i] + 13, 1, 2, '#8a5424');
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_room_divider_8bit;
},
function(){
const portable_dvd_flip_player_8bit = (() => {
  // 携帯ディスク再生機　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const s = Math.sin(f / 48 * Math.PI * 2);
  const hw = 8 - Math.round(Math.abs(s) * 2), lean = Math.round(s);
  const x0 = 12 - hw, x1 = 11 + hw;
  const rb = ['#ff4a6a', '#ff9a30', '#ffe440', '#48d868', '#38b0ff', '#9a68f0'];
  for (let x = x0; x <= x1; x++) {
    const side = x < 12 ? -1 : 1;
    const top = 3 - (side === lean ? 1 : 0), bot = 12 + (side === lean ? 1 : 0);
    for (let y = top; y <= bot; y++) {
      const frame_ = x === x0 || x === x1 || y === top || y === bot;
      P(x, y, frame_ ? (y === top ? '#f4f6ff' : '#aab2cc') : rb[Math.floor((x + y + Math.floor(f / 4)) / 2) % 6]);
    }
  }
  P(11, 7, '#ffffff'); R(11, 6, 1, 5, '#ffffff'); R(12, 7, 1, 3, '#ffffff'); P(13, 8, '#ffffff');
  R(10, 13, 4, 2, '#6a7290');
  R(3, 15, 18, 4, '#d0d8ec'); R(3, 15, 18, 1, '#f8faff'); R(3, 19, 18, 2, '#8a92b0');
  E(9, 17, 4.4, 1.6, '#8a92b0'); E(9, 17, 3.6, 1.2, '#eef2ff');
  const a = f / 24 * Math.PI * 2;
  P(9 + Math.cos(a) * 3, 17 + Math.sin(a), '#38b0ff'); P(9 - Math.cos(a) * 3, 17 - Math.sin(a), '#ff6aa0'); P(9, 17, '#59607c');
  R(16, 17, 2, 1, '#59607c'); P(19, 17, '#ff3848'); R(15, 19, 2, 1, f % 24 < 12 ? '#48f078' : '#1c9048');
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return portable_dvd_flip_player_8bit;
},
function(){
const coriolis_turntable_arc_8bit = (() => {
  // コリオリ実験盤　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  R(8, 18, 8, 3, '#8a92b0'); R(8, 18, 8, 1, '#59607c'); R(9, 19, 2, 2, '#d0d8ec');
  E(11.5, 12.4, 9.2, 6.8, '#163c94');
  E(11.5, 10.6, 9.2, 6.8, '#2a68d8'); E(11.5, 10.6, 8, 5.8, '#3c88f0'); E(10, 9, 4, 2.6, '#58a4ff');
  const rot = f / 48 * Math.PI / 2;
  for (let k = 0; k < 4; k++) {
    const a = rot + k * Math.PI / 2;
    P(11.5 + Math.cos(a) * 8.3, 10.6 + Math.sin(a) * 6, '#ffffff');
    P(11.5 + Math.cos(a + 0.14) * 8.3, 10.6 + Math.sin(a + 0.14) * 6, '#ffffff');
    P(11.5 + Math.cos(a + 0.78) * 6, 12.4 + Math.sin(a + 0.78) * 6.6, '#6ab0ff');
  }
  R(11, 10, 2, 2, '#d0d8ec'); P(11, 10, '#ffffff');
  const p = Math.min(1, f % 48 / 38);
  const at = q => { const r = q * 7.6, a = -0.5 + q * 2.4; return [11.5 + Math.cos(a) * r, 10.6 + Math.sin(a) * r * 0.74]; };
  for (let q = 0.1; q < p - 0.08; q += 0.11) { const [x, y] = at(q); D(x, y, '#ffffff'); }
  const [bx, by] = at(p);
  const X = Math.round(bx), Y = Math.round(by);
  for (const [i, j] of [[0, -1], [1, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [0, 2], [1, 2]]) D(X + i, Y + j, '#251728');
  D(X, Y, '#ffb0a0'); D(X + 1, Y, '#f03040'); D(X, Y + 1, '#f03040'); D(X + 1, Y + 1, '#b01830');
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return coriolis_turntable_arc_8bit;
},
function(){
const spinal_reflex_arc_8bit = (() => {
  // 脊髄の反射弓　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  E(11.5, 8.8, 7.6, 6.4, '#d8a87c'); E(11.5, 8.6, 6.8, 5.6, '#ffe8c8');
  A(7, 4, ['gg.....gg', '.gg...gg.', '..ggggg..', '...gGg...', '..ggggg..', '.ggg.ggg.', '.gg...gg.', '..g...g..'], { g: '#9a6aa8', G: '#3a2048' });
  P(8, 4, '#c494d0'); P(8, 9, '#c494d0');
  L(7, 9, 4, 13, '#3a8ae8'); L(4, 13, 4, 17, '#3a8ae8'); L(6, 9, 3, 13, '#8ac8ff');
  E(4, 13.5, 1.8, 1.8, '#4aa0f0'); P(3, 13, '#d0ecff');
  L(16, 10, 19, 14, '#e84450'); L(19, 14, 18, 17, '#e84450'); L(17, 10, 20, 14, '#ff9a90');
  R(2, 17, 5, 4, '#f4b080'); R(2, 17, 5, 1, '#ffd8b0'); P(4, 19, '#c87850');
  const t = f % 32;
  const tw = t >= 24 && t < 29 ? 1 : 0;
  R(15 + tw, 17, 6 - tw * 2, 4, '#d8384a'); R(16, 18, 4, 1, '#ff8a80'); R(16, 20, 4, 1, '#a01c38'); R(14, 18, 2, 2, '#f4f0e8');
  const path = [[4, 18], [4, 14], [5, 12], [8, 8], [10, 7], [12, 9], [14, 11], [16, 11], [19, 14], [18, 18]];
  const at = q => { const u = Math.max(0, Math.min(0.999, q)) * (path.length - 1), i = Math.floor(u), v = u - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * v, path[i][1] + (path[i + 1][1] - path[i][1]) * v]; };
  const p = t / 26;
  if (p <= 1) {
    for (const [d, c] of [[0.14, '#ffa020'], [0.07, '#ffc828']]) if (p > d) { const [x, y] = at(p - d); D(x, y, c); }
    const [x, y] = at(p);
    D(x, y, '#ffffff'); D(x + 1, y, '#ffe030'); D(x - 1, y, '#ffe030'); D(x, y - 1, '#ffe030'); D(x, y + 1, '#ffe030');
  }
  if (tw) { D(14, 16, '#ffd020'); D(17, 15, '#ffd020'); D(21, 16, '#ffd020'); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return spinal_reflex_arc_8bit;
},
function(){
const medical_triage_tags_8bit = (() => {
  // トリアージ札　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const sw = Math.sin(f / 48 * Math.PI * 2);
  const dx = y => Math.round(sw * 2 * (y - 2) / 18);
  const q = (x, y, c) => P(x + dx(y), y, c);
  for (const [x, y] of [[10, 2], [11, 2], [12, 2], [13, 2], [9, 3], [14, 3], [10, 4], [13, 4], [11, 5], [12, 5]]) q(x, y, '#c89048');
  const row = (y, c, hi, lo) => { for (let x = 7; x <= 16; x++) q(x, y, x === 7 ? hi : x >= 15 ? lo : c); };
  for (let y = 5; y <= 8; y++) { const in_ = y === 5 ? 1 : 0; for (let x = 7 + in_; x <= 16 - in_; x++) q(x, y, x >= 15 ? '#c8ccdc' : '#f8f8f0'); }
  q(11, 6, '#59607c'); q(12, 6, '#59607c'); q(11, 5, '#c89048'); q(12, 5, '#c89048');
  for (let x = 8; x <= 14; x += 2) q(x, 8, '#8a92b0');
  [['#28b850', '#80ec90', '#147834'], ['#ffd21e', '#fff48a', '#c89410'], ['#e83038', '#ff8a80', '#a01428'], ['#38324a', '#726a8c', '#1c1630']].forEach(([c, hi, lo], i) => {
    const y = 9 + i * 3;
    row(y, hi, '#ffffff', c); row(y + 1, c, hi, lo); row(y + 2, c, hi, lo);
    q(9, y + 1, '#ffffff'); q(10, y + 1, hi); q(11, y + 1, hi);
    if (i < 3) for (let x = 8; x <= 14; x += 2) q(x, y + 2, lo);
  });
  [[2, 8, 0], [3, 15, 11], [19, 11, 6]].forEach(([x, y, p]) => {
    const u = (f + p) % 24;
    if (u < 14) { D(x + (u > 6 ? 1 : 0), y, '#6ab4e8'); D(x + (u > 6 ? 2 : 1), y, '#a8d8f8'); }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return medical_triage_tags_8bit;
},
function(){
const wooden_sock_blocker_8bit = (() => {
  // 靴下の型板　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = c;
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, N, N);
    const out = g.slice();
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) out[i] = "#251728";
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < N && y < N) out[y * N + x] = c;
    for (let i = 0; i < N * N; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % N, Math.floor(i / N), 1, 1);
    }
  }

  function scene(f) {
  const sw = Math.sin(f / 48 * Math.PI * 2);
  const dx = y => Math.round(sw * 1.4 * (y - 2) / 18);
  const q = (x, y, c) => P(x + dx(y), y, c);
  for (const [x, y] of [[9, 2], [10, 2], [11, 2], [8, 3], [12, 3], [12, 4], [11, 4], [10, 5]]) q(x, y, '#9aa6c4');
  q(9, 2, '#eef2ff');
  const rows = { 6: [6, 15], 7: [5, 15], 8: [5, 15], 9: [5, 15], 10: [5, 15], 11: [5, 15], 12: [5, 15], 13: [5, 15], 14: [5, 16], 15: [4, 18], 16: [4, 19], 17: [4, 19], 18: [5, 19], 19: [6, 18], 20: [8, 16] };
  for (const key in rows) {
    const y = Number(key), [a, b] = rows[key];
    for (let x = a; x <= b; x++) q(x, y, x === a || y === 6 ? '#fff0c8' : x >= b - 1 || y >= 19 ? '#d09c5c' : '#f0c888');
  }
  for (let x = 5; x <= 15; x++) q(x, 7, '#c89050');
  for (const [x, y] of [[7, 15], [7, 16], [8, 17], [9, 18], [13, 9], [13, 10], [13, 11], [12, 15], [13, 16], [14, 17], [6, 9], [6, 10]]) q(x, y, '#d8a864');
  q(16, 16, '#fff0c8'); q(17, 17, '#fff0c8');
  ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'h') q(7 + i, 9 + j, null); });
  [[2, 9, 0], [19, 7, 12], [2, 20, 18]].forEach(([x, y, p]) => {
    const u = (f + p) % 24;
    if (u < 16) { const o = Math.floor(u / 6); D(x + o - (x > 10 ? 1 : 0), y, '#6ab4e8'); D(x + o + 1 - (x > 10 ? 1 : 0), y - (u % 8 < 4 ? 0 : 1), '#a8d8f8'); }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g = new Array(N * N).fill(null);
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_sock_blocker_8bit;
}
]);
