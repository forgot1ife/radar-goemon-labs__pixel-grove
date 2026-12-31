window.pixelBatch("8151-8bit",[
function(){
const victorian_fainting_couch_8bit = (() => {
  // 片側背もたれが優雅に巻く長椅子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) P(x + i, y + j, pal[row[i]]);
    });
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const b = [0, 0, 0, 0, 1, 1, 0, 0][Math.floor(f / 3) % 8];
  const V = { h: '#ff6b78', R: '#c41f45', d: '#7d0f35', g: '#f2bc3c' };
  // 片側の巻き背もたれ
  A(2, 4, [
    '..hhh....',
    '.hRRRR...',
    'hRdddRR..',
    'RRdhRdR..',
    'RRdRRdR..',
    'dRRddRRR.',
    '.dRRRRRR.',
    '..dRRRRRR',
    '..dRRRRRR'
  ], V);
  // 座面と光沢の波
  R(3, 13, 18, 3, V.R);
  R(3, 15, 18, 1, V.d);
  for (let x = 3; x < 21; x++) {
    const s = (x - Math.floor(f / 2) + 48) % 8;
    if (s < 3) P(x, 13, V.h);
    if (s === 1) P(x, 14, V.h);
  }
  R(3, 16, 18, 1, '#a9602c');
  for (let x = 5; x < 20; x += 3) P(x, 16, V.g);
  // 猫脚
  A(2, 17, ['.ww.', 'ww..', 'gg..'], { w: '#8a4a24', g: '#f2bc3c' });
  A(17, 17, ['.ww.', '..ww', '..gg'], { w: '#8a4a24', g: '#f2bc3c' });
  // 円筒枕
  O(() => {
    R(11, 9 + b, 8, 4 - b, '#e8486a');
    R(12, 9 + b, 6, 1, '#ff9aa6');
    R(11, 12, 8, 1, '#a31a44');
    R(18, 9 + b, 2, 4 - b, V.g);
    P(19, 10 + b, '#fff0a8');
    P(14, 10 + b, '#a31a44');
  });
  if (f % 24 < 6) D(7, 2, '#f2bc3c');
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
return victorian_fainting_couch_8bit;
},
function(){
const studio_audio_patchbay_8bit = (() => {
  // 銀の差し込み穴が二段並ぶ音響配線盤　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Q(x0, y0, cx, cy, x1, y1, c) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, u = 1 - t;
      P(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, c);
    }
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  R(2, 3, 19, 10, '#3c3850');
  R(2, 3, 19, 1, '#7c7896');
  R(2, 3, 1, 10, '#b8c0d4');
  R(20, 3, 1, 10, '#b8c0d4');
  const step = Math.floor(f / 8) % 6;
  for (let i = 0; i < 5; i++) {
    const x = 4 + i * 3;
    for (const y of [6, 9]) {
      R(x, y, 2, 2, '#e4eaf6');
      P(x + 1, y + 1, '#15101f');
    }
    P(x, 4, step > i ? '#3dff6e' : '#1f6a40');
  }
  const s = Math.round(osc(2));
  O(() => {
    Q(4, 10, 5 + s, 28, 13, 10, '#f0283c');
    R(4, 9, 2, 2, '#ff7a80');
    R(13, 9, 2, 2, '#ff7a80');
  });
  O(() => {
    Q(10, 10, 14 - s, 24, 16, 10, '#ffc414');
    R(10, 9, 2, 2, '#fff07a');
    R(16, 9, 2, 2, '#fff07a');
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return studio_audio_patchbay_8bit;
},
function(){
const port_fog_bell_tower_post_8bit = (() => {
  // 霧の港で鐘を鳴らす赤い霧鐘支柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  const s = Math.round(osc(2) * 1.4);
  const red = '#e0382c', dk = '#98201f';
  // やぐら
  L(7, 6, 5, 19, red); L(15, 6, 17, 19, red);
  L(6, 17, 16, 13, dk); L(6, 13, 16, 17, dk);
  R(5, 5, 13, 2, red);
  R(6, 5, 11, 1, '#ff7a5c');
  R(3, 19, 17, 2, '#8d96ad');
  R(3, 19, 17, 1, '#c6cede');
  // 標識灯
  R(10, 3, 3, 2, f % 16 < 8 ? '#ff4a3a' : '#8a1c24');
  P(11, 2, f % 16 < 8 ? '#ffe08a' : '#c03a34');
  // 青銅の鐘
  O(() => {
    R(11, 7, 1, 2, '#7a4a1a');
    R(10, 9, 3, 1, '#ffe08a');
    for (let j = 0; j < 4; j++) {
      const x = 9 - (j > 1 ? 1 : 0) + Math.round(s * j / 3);
      const w = 5 + (j > 1 ? 2 : 0);
      R(x, 10 + j, w, 1, '#e59a28');
      P(x + 1, 10 + j, '#ffe08a');
      P(x + w - 1, 10 + j, '#9a5a18');
    }
    R(7 + s, 14, 9, 1, '#ffc44a');
    R(11 + Math.round(s * 1.5), 15, 2, 1, '#7a4a1a');
  });
  const k = Math.floor(f / 4) % 3;
  if (s !== 0 || k) {
    const x = 4 - k;
    for (const y of [10, 11, 12]) { D(x, y, '#6f8fd0'); D(22 - x, y, '#6f8fd0'); }
    D(x + 1, 9, '#6f8fd0'); D(x + 1, 13, '#6f8fd0');
    D(21 - x, 9, '#6f8fd0'); D(21 - x, 13, '#6f8fd0');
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
return port_fog_bell_tower_post_8bit;
},
function(){
const dinoflagellate_biolum_8bit = (() => {
  // 衝撃で蒼く光る渦鞭毛藻の微生物　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  const glow = f >= 14 && f < 34;
  const hi = f >= 18 && f < 30;
  const body = hi ? '#8ff4ff' : glow ? '#4fd4ee' : '#3f9fb0';
  const lite = hi ? '#ffffff' : glow ? '#c8fbff' : '#8fd8d4';
  const dk = hi ? '#38b8f0' : glow ? '#2a86c0' : '#25637c';
  const y0 = Math.round(osc(1) * 0.7) + 1;
  const rows = [
    [11, 11], [11, 11], [10, 12], [9, 13], [7, 15], [6, 16], [5, 17],
    [5, 17], [5, 17], [6, 16], [6, 16], [7, 15], [6, 9], [6, 8], [6, 7]
  ];
  rows.forEach(([a, b], j) => {
    const y = 2 + j + y0;
    R(a, y, b - a + 1, 1, body);
    P(a + 1, y, lite);
    if (b > 12) { P(b, y, dk); P(b - 1, y, j > 6 ? dk : body); }
    if (j >= 12) R(22 - b, y, b - a + 1, 1, j > 13 ? dk : body);
  });
  // 横溝と回る鞭毛
  R(5, 10 + y0, 13, 1, dk);
  for (let x = 4; x <= 18; x++) {
    if ((x + Math.floor(f / 2)) % 4 < 2) P(x, 10 + y0 + ((x + Math.floor(f / 4)) % 2), '#e8fdff');
  }
  // 鎧板の継ぎ目が回転
  const sx = 7 + Math.floor(f / 6) % 8;
  L(11, 4 + y0, sx, 9 + y0, dk);
  // 目
  for (const x of [8, 13]) {
    R(x, 7 + y0, 2, 2, '#1a1430');
    P(x, 7 + y0, '#ffffff');
  }
  // 縦の鞭毛
  for (let k = 0; k < 6; k++) {
    D(11 + Math.round(Math.sin(k * 1.3 - f * Math.PI / 6) * 1.3), 15 + k + y0 - (y0 > 1 ? 1 : 0), '#1f7f9c');
  }
  if (hi) {
    for (const [x, y] of [[3, 5], [19, 4], [3, 15], [20, 13]]) D(x, y, '#2fb8e8');
  } else if (glow) {
    D(4, 6, '#2fb8e8'); D(19, 14, '#2fb8e8');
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
return dinoflagellate_biolum_8bit;
},
function(){
const tidal_bore_river_step_8bit = (() => {
  // 川を逆流する白い段波の水路地形　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) P(x + i, y + j, pal[row[i]]);
    });
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  const wy = 11 + Math.round(osc(2) * 2);
  // 両岸の土手と地層
  R(2, 7, 4, 11, '#56b840'); R(17, 7, 4, 11, '#56b840');
  R(2, 18, 19, 3, '#a8662e');
  R(2, 20, 19, 1, '#6e3c22');
  for (const x of [3, 8, 14, 19]) P(x, 19, '#e0a860');
  R(5, 5, 1, 13, '#f0d088'); R(17, 5, 1, 13, '#c8a058');
  // 上流の静かな川と、一段高い白波の後ろの水
  R(6, 3, 11, 15, '#2878d0');
  R(6, wy, 11, 18 - wy, '#48b0f8');
  R(6, wy - 3, 11, 2, '#145098');
  for (let y = 3; y < 18; y++) {
    if ((y + Math.floor(f / 3)) % 4 === 0 && (y < wy - 3 || y > wy + 3)) {
      R(7 + (y % 3), y, 3, 1, '#a8dcff');
      R(13 - (y % 2), y, 2, 1, '#a8dcff');
    }
  }
  // でこぼこの白い段波
  for (let x = 5; x <= 17; x++) {
    const h = [1, 2, 1, 0][(x + Math.floor(f / 2)) % 4];
    R(x, wy - h, 1, 2 + h, '#ffffff');
    P(x, wy + 2, (x + Math.floor(f / 3)) % 3 ? '#c4e8ff' : '#ffffff');
    P(x, wy + 3, '#1c64b0');
  }
  // 針葉樹
  for (const [x, y] of [[3, 4], [3, 11], [19, 5], [19, 12]]) {
    O(() => A(x - 1, y - 1, ['.g.', '.gd', 'ggd', '.t.'], { g: '#2c9a48', d: '#146030', t: '#7a4420' }));
  }
  for (let i = 0; i < 4; i++) {
    const t = (f + i * 7) % 12;
    D(7 + i * 3 + (i % 2 ? 1 : -1) * Math.floor(t / 6), wy - 3 - Math.round(Math.sin(t / 12 * Math.PI) * 2), '#ffffff');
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
return tidal_bore_river_step_8bit;
},
function(){
const bg_vietnam_limestone_bay_8bit = (() => {
  // 霧の碧海に奇岩島と帆船が浮かぶ海景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) P(x + i, y + j, pal[row[i]]);
    });
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  R(2, 3, 19, 9, '#d8f4ee');
  R(2, 3, 19, 3, '#a4dcec');
  R(2, 12, 19, 8, '#1fae9c');
  R(2, 17, 19, 3, '#138478');
  R(9, 4, 2, 2, '#fff0a8');
  // 緑を戴く石灰岩の島
  const isle = (x, y, rows) => O(() => A(x, y, rows, { g: '#3f9a3f', G: '#8fd45a', d: '#1f6a34', r: '#9aa898', l: '#d4dcc4', s: '#586a6c' }));
  isle(2, 5, ['.Gg..', 'Gggd.', 'glrrd', '.lrs.', '.lrs.', '.lrrs', 'llrrs', 'lrrrs']);
  isle(15, 4, ['..Gg..', '.Gggd.', 'Ggggdd', '.lrrs.', '.lrsg.', '.lrrs.', '.lrrs.', 'glrrs.', 'lrrrss']);
  isle(9, 8, ['.Gg', 'Ggd', 'lrs', 'lrs']);
  // 流れる朝霧
  const m = Math.round(osc(1) * 2);
  R(4 + m, 11, 6, 1, '#f4fffc');
  R(13 - m, 10, 5, 1, '#f4fffc');
  // さざ波
  for (let i = 0; i < 5; i++) {
    const x = 2 + (i * 7 + Math.floor(f / 4)) % 17;
    R(x, [14, 18, 15, 19, 13][i], 2, 1, '#8ff0dc');
  }
  // 手前の帆船
  const b = Math.round(osc(2) * 0.6);
  O(() => {
    R(11, 11 + b, 1, 6, '#5a2c14');
    A(8, 12 + b, ['..r', '.or', 'rrr', 'ooo'], { r: '#c04a24', o: '#f08a34' });
    A(12, 11 + b, ['r..', 'oo.', 'rrr', 'ooo', 'rrr'], { r: '#c04a24', o: '#f08a34' });
    R(7, 17 + b, 10, 1, '#c8803c');
    R(8, 18 + b, 8, 1, '#70381c');
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_vietnam_limestone_bay_8bit;
},
function(){
const surgical_bone_rongeur_8bit = (() => {
  // 先端が丸く噛み合う外科鉗子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(x0, y0, cx, cy, x1, y1, c) {
    for (let i = 0; i <= 32; i++) {
      const t = i / 32, u = 1 - t;
      P(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1, c);
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const o = f < 10 ? 0 : f < 14 ? 1 : f < 32 ? 2 : f < 34 ? 1 : 0;
  const M = '#aeb8cc', H = '#e8eef8', K2 = '#6d7692';
  // 二重持ち手
  O(() => {
    Q(12, 10, 5, 9, 3, 17 - o, M);
    Q(11, 10, 5, 10, 3, 16 - o, H);
  });
  O(() => {
    Q(13, 12, 12, 17, 7 + o, 20, M);
    Q(13, 11, 11, 17, 7 + o, 19, K2);
  });
  // ばね板
  L(6, 13 - (o > 1 ? 1 : 0), 8, 14, '#d8a640');
  L(8, 14, 9 + o, 17, '#d8a640');
  // 上刃と下刃
  O(() => {
    L(12, 9, 16 - o, 5 - (o > 0 ? 1 : 0), M);
    L(11, 9, 15 - o, 5 - (o > 0 ? 1 : 0), H);
    E(17 - o, 4, 2, 2, M);
    P(16 - o, 3, H); P(17 - o, 3, H);
    P(17 - o, 5, K2);
  });
  O(() => {
    L(14, 11, 18, 7 + o, M);
    L(14, 10, 18, 6 + o, K2);
    E(19, 6 + o, 1.6, 2, M);
    P(19, 5 + o, H);
    P(18, 7 + o, K2);
  });
  O(() => {
    E(13, 10, 1.6, 1.6, H);
    P(13, 10, '#4a4f6a');
  });
  if (o === 0 && f >= 34 && f < 44) {
    D(20, 2, '#e8a018'); D(19, 2, '#ffd23c'); D(21, 2, '#ffd23c'); D(20, 1, '#ffd23c'); D(20, 3, '#ffd23c');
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
return surgical_bone_rongeur_8bit;
},
function(){
const ui_dialogue_branch_tree_8bit = (() => {
  // 会話の分岐先を三節で示す選択枝UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) P(x + i, y + j, pal[row[i]]);
    });
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const blue = '#2f8cf0', red = '#f0303c', green = '#2fb058';
  // 分岐線
  const wire = '#46507c';
  for (let y = 4; y <= 18; y++) D(11, y, wire);
  for (let x = 12; x <= 13; x++) { D(x, 4, wire); D(x, 18, wire); }
  for (let x = 10; x <= 13; x++) { D(x, 11, red); D(x, 12, '#b81830'); }
  // 吹き出し
  O(() => {
    R(3, 8, 5, 7, '#ffffff');
    R(2, 9, 7, 5, '#ffffff');
    R(3, 15, 2, 1, '#ffffff'); P(3, 16, '#ffffff');
    R(3, 14, 5, 1, '#c8d4f0');
    for (let i = 0; i < 3; i++) P(3 + i * 2, 11 - (Math.floor(f / 4) % 4 === i ? 1 : 0), '#4a3a90');
  });
  // 三つの色札
  const tag = (y, c, lite) => O(() => {
    R(14, y, 7, 5, c);
    R(14, y, 7, 1, lite);
  });
  const hit = f % 24 >= 14 && f % 24 < 21;
  tag(2, blue, '#8fc8ff');
  tag(9, hit ? '#ff7a58' : red, hit ? '#fff0c8' : '#ff8a80');
  tag(16, green, '#8fe89a');
  A(15, 3, ['.w.w.', '.www.', '..w..'], { w: '#ffffff' });
  A(15, 10, ['...w.', '.yw..', '.yy..'], { w: '#ffffff', y: '#ffd23c' });
  A(15, 17, ['..ww.', '.ww..', '.g...'], { w: '#eaffd8', g: '#d0f0b0' });
  const t = f % 24;
  if (t < 14) D(9 + Math.floor(t * 5 / 14), 11, '#ffffff');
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
return ui_dialogue_branch_tree_8bit;
},
function(){
const swiss_yellow_postbus_8bit = (() => {
  // 山道を駆ける鮮やかな黄色の郵便バス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) P(x, y, c);
      }
    }
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) P(x + i, y + j, pal[row[i]]);
    });
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const b = f % 12 < 6 ? 0 : 1;
  const Y = '#ffc810';
  O(() => {
    R(3, 6 + b, 17, 2, '#ffffff');
    R(3, 7 + b, 17, 1, '#c8d2e6');
    R(2, 8 + b, 19, 9, Y);
    g[(8 + b) * S + 20] = "";
    R(2, 8 + b, 19, 1, '#ffe458');
    R(2, 16 + b, 19, 1, '#d98a08');
    for (const x of [3, 7, 11]) {
      R(x, 9 + b, 3, 3, '#3f9ae8');
      P(x, 9 + b, '#d8f4ff'); P(x + 1, 9 + b, '#d8f4ff'); P(x, 10 + b, '#d8f4ff');
    }
    R(15, 9 + b, 5, 4, '#2f6fc0');
    R(16, 9 + b, 2, 1, '#d8f4ff');
    R(2, 13 + b, 13, 1, '#e8202c');
    R(15, 14 + b, 6, 1, '#e8202c');
    R(19, 15 + b, 2, 1, '#fff8c0');
    P(2, 15 + b, '#ff5040');
  });
  // 屋根の角笛マーク
  O(() => {
    R(8, 2 + b, 7, 3, '#e8202c');
    A(9, 2 + b, ['.yy.y', 'y..yy', '.yyy.'], { y: '#ffe040' });
  });
  if (f % 24 < 8) {
    D(17, 3, '#e89a00');
    if (f % 24 >= 3) { D(16, 3, '#f8c830'); D(18, 3, '#f8c830'); D(17, 2, '#f8c830'); D(17, 4, '#f8c830'); }
  }
  // 回るタイヤ
  for (const cx of [6, 16]) {
    O(() => {
      E(cx, 18, 2.4, 2.4, '#3a3448');
      R(cx - 1, 17, 3, 3, '#c8d0e0');
      const q = Math.floor(f / 2) % 4;
      const [dx, dy] = [[1, 0], [1, 1], [0, 1], [-1, 1]][q];
      P(cx + dx, 18 + dy, '#5a5470'); P(cx - dx, 18 - dy, '#5a5470');
      P(cx, 18, '#ffffff');
    });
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
return swiss_yellow_postbus_8bit;
},
function(){
const nordic_fish_smokehouse_8bit = (() => {
  // 煙突から薫香が昇る海辺の魚燻製小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function O(paint) {
    const under = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = under;
    rim(top, under, true);
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rim(layer, target, inner) {
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!layer[i] && (!inner || target[i]) && ((x > 0 && layer[i - 1]) || (x < S - 1 && layer[i + 1]) || layer[i - S] || layer[i + S])) target[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    rim(g, out);
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  // 赤い縦板壁
  R(4, 13, 15, 7, '#d8382c');
  for (let x = 5; x < 19; x += 2) R(x, 13, 1, 7, '#a5222a');
  R(3, 20, 17, 1, '#8d96ad');
  // 屋根
  O(() => {
    R(4, 10, 15, 1, '#7c7a98');
    R(3, 11, 17, 1, '#5c5874');
    R(2, 12, 19, 1, '#423c58');
  });
  // 三角煙突
  O(() => {
    for (let j = 0; j < 6; j++) {
      const w = 3 + Math.floor(j * 0.9);
      const x = 11 - Math.floor(w / 2);
      R(x, 6 + j, w, 1, '#ffffff');
      R(x + w - 2, 6 + j, 2, 1, '#c0c8e0');
    }
    R(9, 5, 5, 1, '#6a6488');
  });
  // 干し魚
  R(4, 14, 10, 1, '#6e3c22');
  for (let i = 0; i < 3; i++) {
    const s = Math.round(osc(2, i * 1.5) * 0.7);
    O(() => {
      P(5 + i * 3 + s, 15, '#ffffff');
      R(5 + i * 3 + s, 16, 2, 2, '#c4d4ec');
      P(5 + i * 3 + s, 16, '#ffffff');
      P(5 + i * 3 + s, 18, '#7f92b8');
    });
  }
  R(15, 15, 3, 5, '#f4e0b0');
  R(16, 16, 1, 1, '#ffb820');
  P(17, 18, '#6e3c22');
  // 薫製の煙
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 16) % 48;
    const x = 10 + Math.round(t / 6 + Math.sin(t * Math.PI / 12));
    const y = 3 - Math.floor(t / 20);
    const c = t < 30 ? '#8e92b0' : '#b4b8d0';
    D(x, y, c); D(x + 1, y, c);
    if (t > 8 && t < 36) { D(x, y + 1, c); D(x + 1, y + 1, '#c8ccdf'); }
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
return nordic_fish_smokehouse_8bit;
}
]);
