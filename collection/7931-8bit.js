window.pixelBatch("7931-8bit",[
function(){
const mon_windmill_scarab_8bit = (() => {
  // 風見甲虫　12fps・48コマ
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const bob = f % 12 < 6 ? 0 : 1, st = f % 12 < 6 ? 1 : 0;
  for (const [x, s] of [[5, st], [9, 1 - st], [13, st]]) { L(x, 17, x - 1 + s * 2, 19, '#6a4a22'); R(x - 1 + s * 2, 20 - (s ? 0 : 1), 2, 1, '#c8922e'); }
  for (let y = 9; y <= 16; y++) for (let x = 3; x <= 17; x++) if (Math.pow((x - 10) / 7.4, 2) + Math.pow((y - 16.5) / 7, 2) <= 1) P(x, y + bob, y < 12 ? '#7fe0c0' : y < 15 ? '#38b494' : '#1f8272');
  R(3, 16 + bob, 15, 2, '#b07c28'); R(4, 16 + bob, 13, 1, '#e8b448');
  L(11, 11 + bob, 11, 15 + bob, '#1a6a60'); R(5, 12 + bob, 2, 1, '#d8fff0'); P(14, 13 + bob, '#b0f0d8'); P(7, 14 + bob, '#1a6a60');
  R(17, 13 + bob, 4, 4, '#d29a38'); R(17, 13 + bob, 3, 1, '#f4cc68'); R(19, 14 + bob, 1, 2, '#251728'); P(19, 14 + bob, '#ffffff');
  P(19, 12 + bob, '#b07c28'); P(20, 11 + bob, '#f4cc68');
  R(10, 6 + bob, 2, 4, '#8a6428');
  const a = f / 24 * Math.PI / 2, cx = 10.5, cy = 6 + bob;
  for (let k = 0; k < 4; k++) {
    const t = a + k * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
    for (let r = 1.5; r <= 4.2; r += 0.5) { P(cx + c * r, cy + s * r, '#ffffff'); if (r > 2) P(cx + c * r - s, cy + s * r + c, '#b8d4fa'); }
  }
  P(10, cy, '#e83844'); P(11, cy, '#ff8070');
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
return mon_windmill_scarab_8bit;
},
function(){
const toy_tin_fire_truck_8bit = (() => {
  // ブリキ消防車　12fps・48コマ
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
  R(3, 12, 17, 6, '#e8303a'); R(3, 12, 17, 1, '#ff7a68'); R(3, 16, 17, 2, '#aa1a32');
  R(14, 8, 6, 5, '#e8303a'); R(14, 8, 5, 1, '#ff7a68'); R(15, 9, 4, 3, '#9fe0ff'); P(15, 9, '#ffffff'); P(16, 9, '#ffffff');
  R(20, 14, 1, 2, '#ffd23c'); R(4, 14, 9, 1, '#ffd23c'); P(2, 16, '#c8d0e4'); P(2, 17, '#c8d0e4');
  const ex = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
  const len = 7 + Math.round(ex * 4);
  for (let i = 0; i <= len; i++) {
    const x = 4 + i, y = 10 - Math.round(i * 0.6);
    P(x, y - 1, '#f0f4ff'); P(x, y + 1, '#9aa6c4'); if (i % 3 === 1) P(x, y, '#c8d0e4');
  }
  R(4, 10, 3, 2, '#59607c');
  const sw = Math.round(Math.sin(f / 12 * Math.PI * 2));
  R(16, 7, 2, 1, '#8a6428'); R(16 + sw, 5, 2, 2, '#ffcc30'); P(16 + sw, 5, '#fff4b0');
  for (const cx of [7, 16]) {
    E(cx, 18, 2.6, 2.6, '#3a3450'); E(cx, 18, 1.5, 1.5, '#f4f6ff'); P(cx, 18, '#e8303a');
    const a = f / 24 * Math.PI * 2; P(cx + Math.cos(a), 18 + Math.sin(a), '#8a92b0');
  }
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
return toy_tin_fire_truck_8bit;
},
function(){
const korfball_wicker_basket_8bit = (() => {
  // コーフボール籠　12fps・48コマ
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
  R(4, 6, 2, 14, '#ffffff'); R(5, 6, 1, 14, '#c4cce0'); for (let y = 8; y < 19; y += 4) R(4, y, 2, 2, '#e8404a');
  R(3, 20, 5, 1, '#59607c'); R(3, 5, 4, 1, '#c4cce0');
  R(6, 10, 3, 1, '#c4cce0'); R(6, 12, 3, 1, '#8a92b0');
  R(8, 8, 11, 2, '#7a4a10');
  const t = f % 48;
  const by = t < 10 ? 5 + Math.round(Math.sin(t / 10 * Math.PI)) : t < 34 ? 5 + Math.round(Math.pow((t - 10) / 24, 1.6) * 13) : t < 42 ? 18 - Math.round(Math.sin((t - 34) / 8 * Math.PI) * 2) : 18;
  const ball = () => { E(13, by, 2.4, 2.4, '#ff7a1e'); P(12, by - 1, '#ffc878'); L(13, by - 2, 13, by + 2, '#a8380c'); P(15, by + 1, '#c84a10'); };
  if (t < 46) ball();
  for (let y = 9; y <= 15; y++) {
    const inset = y > 12 ? 1 : 0;
    for (let x = 8 + inset; x <= 18 - inset; x++) P(x, y, ((x + Math.floor(y / 2)) % 2 === 0) ? '#ffd61e' : '#e8a414');
    P(9 + inset, y, '#fff27a');
  }
  R(8, 9, 11, 1, '#fff27a'); R(9, 15, 9, 1, '#b87410'); R(8, 12, 11, 1, '#f8c018');
  if (t >= 46) ball();
  if (t > 24 && t < 36) { D(9, 18, '#ffb020'); D(17, 18, '#ffb020'); D(8, 19, '#ffd860'); D(18, 19, '#ffd860'); }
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
return korfball_wicker_basket_8bit;
},
function(){
const fishing_chest_waders_8bit = (() => {
  // 渓流胴長靴　12fps・48コマ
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const s = Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.7);
  L(8 + s, 2, 9, 7, '#8a5a30'); L(7 + s, 2, 8, 7, '#b07c44'); L(15 + s, 2, 14, 7, '#8a5a30'); L(16 + s, 2, 15, 7, '#b07c44');
  R(7, 6, 10, 8, '#2e6e48'); R(8, 6, 8, 1, '#66b078'); R(7, 7, 1, 7, '#48905c');
  R(8, 5, 2, 2, '#ffd23c'); R(14, 5, 2, 2, '#ffd23c');
  R(9, 8, 6, 4, '#245838'); R(9, 8, 6, 1, '#7cc48c'); P(12, 9, '#ffd23c');
  R(7, 13, 10, 1, '#1a3c2c');
  R(7, 14, 4, 4, '#2e6e48'); R(13, 14, 4, 4, '#2e6e48'); R(7, 14, 1, 4, '#48905c'); R(13, 14, 1, 4, '#48905c'); R(11, 14, 2, 1, '#245838');
  R(6, 18, 5, 3, '#8a5028'); R(13, 18, 5, 3, '#8a5028'); R(7, 18, 3, 1, '#c8844a'); R(14, 18, 3, 1, '#c8844a'); R(6, 20, 5, 1, '#4a2a1a'); R(13, 20, 5, 1, '#4a2a1a');
  for (let k = 0; k < 4; k++) {
    const t = (f + k * 6) % 24;
    if (t >= 14) continue;
    const h = Math.round(Math.sin(t / 14 * Math.PI) * (3 + k % 2));
    const dir = k < 2 ? -1 : 1, x = 11.5 + dir * (7 + Math.floor(t / 6)) + (k % 2 ? dir : 0);
    D(x, 20 - h, '#2e9ae0'); D(x, 19 - h, '#9fdcff');
  }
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
return fishing_chest_waders_8bit;
},
function(){
const black_currant_cassis_8bit = (() => {
  // カシスオレンジ　12fps・48コマ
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
  for (let y = 5; y <= 19; y++) {
    const in_ = y > 14 ? 1 : 0;
    for (let x = 6 + in_; x <= 17 - in_; x++) {
      let c = '#d8f0ff';
      const edge = x === 6 + in_ || x === 17 - in_;
      const wv = 12 + Math.round(Math.sin(x * 0.8 + f / 24 * Math.PI * 2));
      if (!edge && y >= 8) c = y < wv - 1 ? '#ffb020' : y < wv ? '#ff8420' : y === wv ? '#e04468' : y < wv + 3 ? '#96206c' : '#5a1260';
      if (edge) c = y >= 8 ? (y < wv ? '#ffd880' : '#b860a8') : '#b8dcf4';
      P(x, y, c);
    }
  }
  R(7, 20, 10, 1, '#b8dcf4'); R(7, 5, 10, 1, '#ffffff');
  const ib = Math.round(Math.sin(f / 24 * Math.PI * 2) * 0.6);
  R(8, 8 + ib, 4, 3, '#ffe8b0'); P(8, 8 + ib, '#ffffff'); P(11, 10 + ib, '#ffc860');
  R(12, 9 - ib, 3, 3, '#ffe8b0'); P(12, 9 - ib, '#ffffff'); P(14, 11 - ib, '#ffc860');
  L(8, 7, 8, 17, '#ffffff'); P(9, 16, '#e8a0e0');
  L(13, 7, 17, 2, '#2fbc8c');
  E(6, 5, 3, 3, '#ff8a10'); E(6, 5, 2, 2, '#ffd444'); L(6, 3, 6, 7, '#fff0b0'); L(4, 5, 8, 5, '#fff0b0');
  E(18.5, 19, 1.6, 1.6, '#4a1a6a'); E(16.5, 19.5, 1.5, 1.2, '#6a2a8a'); P(18, 18, '#c080e8'); P(19, 16, '#3aa850'); P(18, 17, '#3aa850');
  const g = f % 24;
  if (g < 8) { D(14, 14, '#ffffff'); if (g > 2 && g < 6) { D(13, 14, '#ffc0f0'); D(15, 14, '#ffc0f0'); D(14, 13, '#ffc0f0'); D(14, 15, '#ffc0f0'); } }
  D(10 + (f % 16 < 8 ? 0 : 1), 18 - Math.floor((f % 16) / 3), '#f0b0e8');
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
return black_currant_cassis_8bit;
},
function(){
const ceramic_house_incense_8bit = (() => {
  // 陶器家香炉　12fps・48コマ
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
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  R(15, 7, 3, 6, '#c8402c'); R(15, 7, 3, 1, '#f08060'); P(16, 9, '#8a241c');
  for (let j = 0; j < 7; j++) {
    const hw = 2 + j;
    R(11 - hw, 7 + j, hw * 2, 1, j < 2 ? '#ff6a5a' : '#e0323c');
  }
  L(10, 7, 3, 14, '#ff9a80'); L(12, 7, 19, 14, '#9a1830');
  R(5, 14, 13, 6, '#fff6e4'); R(16, 14, 2, 6, '#dccbb8'); R(5, 14, 13, 1, '#dccbb8');
  R(9, 15, 4, 5, '#8a4a28'); R(9, 15, 4, 1, '#c47a42'); P(11, 17, '#ffd23c');
  const glow = f % 24 < 12 ? '#ffd63c' : '#ffea70';
  R(6, 16, 2, 2, glow); R(14, 16, 2, 2, glow); R(10, 10, 2, 2, glow);
  R(4, 20, 15, 1, '#3aa8c0');
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    const y = 5 - Math.floor(t / 14), x = 15 + Math.round(Math.sin(t / 48 * Math.PI * 3) * 2) - Math.floor(t / 12);
    if (t < 42) { R(x, Math.max(2, y), 2, t > 30 ? 1 : 2, '#dcd8f0'); P(x, Math.max(2, y), '#ffffff'); }
  }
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
return ceramic_house_incense_8bit;
},
function(){
const flint_nodule_split_8bit = (() => {
  // 火打石原石　12fps・48コマ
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
  E(15.5, 11.5, 5.4, 8.6, '#e8e0cc'); E(15.3, 11.5, 4.2, 7.2, '#585a72');
  for (const r of [3, 5.5]) for (let a = -0.3; a < 1.7; a += 0.12) P(12.5 + Math.cos(a) * r, 8 + Math.sin(a) * r * 1.2, '#8a8ea8');
  L(12, 14, 17, 18, '#3a3a52'); L(17, 6, 19, 11, '#3a3a52'); R(13, 6, 2, 2, '#a8acc4');
  E(7.5, 14, 5.2, 6.2, '#251728'); E(7, 14, 4.6, 5.6, '#d8ceb8'); E(6, 12, 2.8, 2.8, '#f6f0e0');
  for (const [x, y] of [[5, 16], [8, 11], [9, 17], [7, 18], [4, 13]]) P(x, y, '#a89c88');
  P(10, 14, '#b8ae98'); P(10, 15, '#b8ae98');
  R(12, 20, 2, 1, '#6a6c86'); R(19, 19, 2, 2, '#e8e0cc'); P(20, 20, '#a89c88');
  const t = f % 32;
  if (t < 16) {
    const i = Math.floor(t * 0.9);
    const x = 14 + Math.round(Math.sin(i / 13 * Math.PI) * -3) + Math.floor(i / 3), y = 5 + i;
    D(x, y, '#ffffff'); D(x, y + 1, '#d8ecff');
    if (t > 3 && t < 12) { D(x - 1, y, '#c8dcff'); D(x + 1, y, '#c8dcff'); }
  }
  if (t >= 20 && t < 28) { D(19, 3, '#ffd23c'); if (t > 21 && t < 26) { D(18, 3, '#ffe880'); D(20, 3, '#ffe880'); D(19, 2, '#ffe880'); D(19, 4, '#ffe880'); } }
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
return flint_nodule_split_8bit;
},
function(){
const sistrum_egypt_rattle_8bit = (() => {
  // シストラム　12fps・48コマ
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
  const sw = Math.sin(f / 24 * Math.PI * 2);
  const dx = y => Math.round(sw * 2 * Math.max(0, 19 - y) / 17);
  const q = (x, y, c) => P(x + dx(y), y, c);
  for (let y = 2; y <= 13; y++) {
    const in_ = y === 2 ? 3 : y === 3 ? 1 : y > 11 ? 1 : 0;
    q(6 + in_, y, '#ffcc30'); q(7 + in_, y, '#c88a14'); q(17 - in_, y, '#c88a14'); q(16 - in_, y, '#ffcc30');
  }
  for (let x = 9; x <= 14; x++) { q(x, 2, '#fff080'); q(x, 3, '#c88a14'); q(x, 13, '#ffcc30'); }
  [5, 8, 11].forEach((y, i) => {
    for (let x = 5; x <= 18; x++) q(x, y, '#c8d0e4');
    const j = Math.round(Math.sin(f / 12 * Math.PI * 2 + i * 2));
    for (const bx of [9 + j, 13 + j]) { q(bx, y - 1, '#fff4a0'); q(bx, y, '#ffb820'); q(bx + 1, y, '#e89410'); q(bx, y + 1, '#b87410'); }
  });
  R(9, 14, 6, 2, '#ffcc30'); R(10, 14, 4, 2, '#2e62c8'); P(11, 14, '#ffd8a0'); P(12, 14, '#ffd8a0');
  R(11, 16, 2, 4, '#e8a820'); R(11, 16, 1, 4, '#fff080'); R(11, 17, 2, 1, '#2e62c8'); R(10, 20, 4, 1, '#ffcc30');
  if (sw > 0.5) { D(20, 6, '#ffb000'); D(21, 5, '#ffb000'); D(20, 10, '#ffd000'); }
  if (sw < -0.5) { D(3, 6, '#ffb000'); D(2, 5, '#ffb000'); D(3, 10, '#ffd000'); }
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
return sistrum_egypt_rattle_8bit;
},
function(){
const park_dog_waste_station_8bit = (() => {
  // 愛犬マナー柱　12fps・48コマ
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
  R(9, 10, 3, 10, '#1e6444'); R(9, 10, 1, 10, '#3a9a68');
  R(5, 2, 11, 9, '#24784e'); R(5, 2, 11, 1, '#66c48c'); R(5, 3, 1, 8, '#3a9a68'); R(15, 3, 1, 8, '#165038');
  for (const [x, y] of [[7, 4], [9, 3], [11, 3], [13, 4]]) R(x, y, 1, 2, '#ffffff');
  R(9, 6, 3, 1, '#ffffff'); R(8, 7, 5, 2, '#ffffff'); P(10, 8, '#dcefe4');
  R(7, 10, 7, 1, '#0c2a20');
  R(6, 13, 9, 7, '#2c8a58'); R(5, 13, 11, 2, '#48ac74'); R(5, 13, 11, 1, '#8ad8a8'); R(8, 16, 5, 1, '#0c2a20'); R(13, 15, 2, 5, '#1e6444');
  for (let i = 0; i < 6; i++) {
    const y = 10 + Math.round(Math.sin(f / 16 * Math.PI * 2 - i * 0.8) * (i / 3.5));
    const h = i < 4 ? 2 : 3;
    R(14 + i, y, 1, h, i % 3 === 1 ? '#8ccaff' : '#2e86e8');
  }
  R(3, 20, 17, 1, '#4aa844'); P(4, 19, '#6acc54'); P(3, 18, '#6acc54'); P(17, 19, '#6acc54'); P(18, 19, '#ff7a9a');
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
return park_dog_waste_station_8bit;
},
function(){
const hot_spring_mud_pot_8bit = (() => {
  // 坊主地獄の泥池　12fps・48コマ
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
  E(11.5, 15.5, 9.3, 5.2, '#8a3e24');
  for (const [x, y] of [[4, 14], [6, 12], [10, 11], [15, 11], [18, 13], [19, 16], [4, 17], [7, 18], [12, 19], [16, 18]]) { E(x, y, 1.6, 1.6, '#b85a30'); P(x - 1, y - 1, '#e89058'); P(x + 1, y + 1, '#6a2a1c'); }
  for (const [x, y] of [[5, 13], [8, 11], [13, 11], [17, 12], [19, 14], [5, 18], [10, 19], [14, 19], [18, 17]]) P(x, y, '#4a1c14');
  E(11.5, 14.8, 6.6, 3.2, '#8c8894'); E(11.5, 15.2, 5.8, 2.6, '#aeaab4');
  const t = f % 24;
  if (t < 18) {
    const r = 1 + t / 17 * 2.8;
    E(11.5, 15 - r * 0.5, r + 0.4, r, '#7a7684'); E(11.5, 15 - r * 0.6, r - 0.2, r - 0.5, '#c8c4ce');
    P(11.5 - r * 0.5, 15 - r, '#ffffff');
  } else {
    const k = t - 18;
    E(11.5, 15, 2 + k * 0.6, 1 + k * 0.2, '#d4d0da'); E(11.5, 15, 1 + k * 0.6, 0.6 + k * 0.2, '#8c8894');
    for (const [vx, vy] of [[-4, -3], [-2, -5], [2, -5], [4, -3]]) D(11.5 + vx * (k + 2) / 6, 14 + vy * (k + 2) / 6, '#77737f');
  }
  const b = (f + 12) % 24; if (b < 10) { P(8, 15, '#e8e6ee'); if (b > 4) { P(7, 14, '#e8e6ee'); P(16, 16, '#e8e6ee'); } }
  for (let k = 0; k < 3; k++) {
    const u = (f + k * 16) % 48;
    const y = 8 - Math.floor(u / 8), x = [7, 15, 11][k] + Math.round(Math.sin(u / 48 * Math.PI * 4));
    if (u < 40) { R(x, Math.max(3, y), 2, 2, '#f4f4ff'); if (u > 8 && u < 30) { R(x - 1, Math.max(3, y), 1, 1, '#dcdcf0'); } }
  }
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
return hot_spring_mud_pot_8bit;
}
]);
