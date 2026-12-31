window.pixelBatch("8161-8bit",[
function(){
const origami_crane_haori_8bit = (() => {
  // 白い折り鶴紋が裾に並ぶ陰陽師の羽織　12fps・48コマ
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
  const s = osc(2) > 0 ? 1 : 0;
  const N1 = '#26368c', N2 = '#4054b8', N3 = '#18215c', G = '#ffc83c';
  // 袖
  O(() => {
    for (let j = 0; j < 10; j++) {
      const d = j > 5 ? s : 0;
      R(2 + d, 5 + j, 5, 1, N1);
      P(2 + d, 5 + j, N2);
      R(16 - d, 5 + j, 5, 1, N1);
      P(20 - d, 5 + j, N3);
    }
    R(2 + s, 14, 5, 1, G);
    R(16 - s, 14, 5, 1, G);
  });
  // 身頃
  O(() => {
    for (let j = 0; j < 17; j++) {
      const w = j > 11 ? 1 : 0;
      R(7 - w, 3 + j, 9 + w * 2, 1, N1);
      P(7 - w, 3 + j, N2);
      P(15 + w, 3 + j, N3);
    }
    L(8, 3, 11, 9, '#ffffff');
    L(14, 3, 11, 9, '#ffffff');
    L(9, 3, 11, 7, '#e83848');
    L(13, 3, 11, 7, '#e83848');
    R(11, 10, 1, 10, N3);
    // 金の雲帯
    for (let x = 6; x <= 16; x++) {
      P(x, 13 + ((x + 1) % 4 < 2 ? 0 : 1), G);
      if (x % 4 === 0) P(x, 12, '#fff0a0');
    }
  });
  const c = f % 24 < 12 ? '#ffffff' : '#c8f4ff';
  A(6, 16, ['w...w', '.www.', '..w..'], { w: c });
  A(12, 16, ['w...w', '.www.', '..w..'], { w: c });
  A(2 + s, 9, ['w.w', '.w.'], { w: c });
  A(18 - s, 9, ['w.w', '.w.'], { w: c });
  if (f % 24 >= 14 && f % 24 < 20) { D(4, 18, '#38b8e8'); D(19, 17, '#38b8e8'); D(20, 2, '#38b8e8'); }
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
return origami_crane_haori_8bit;
},
function(){
const black_bat_flower_8bit = (() => {
  // 黒紫の翼と長いひげが神秘的なタッカ花　12fps・48コマ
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
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  const flap = Math.round(osc(2));
  const B = '#4a1f66', H = '#7a3a9a', K2 = '#2c1040';
  // 翼のような苞
  const wing = [
    [2, 4], [2, 5], [2, 7], [3, 9], [3, 8], [3, 10], [4, 9], [5, 9], [6, 9]
  ];
  wing.forEach(([top, bottom], i) => {
    const dy = i < 3 ? flap : i < 6 ? Math.round(flap / 2) : 0;
    for (let y = top + dy; y <= bottom + dy + (i % 3 === 0 && i ? 1 : 0); y++) {
      P(2 + i, y + 1, B);
      P(20 - i, y + 1, B);
    }
  });
  for (let i = 0; i < 2; i++) {
    const t = i ? 18 : 3, m = i ? -1 : 1;
    L(t, 4 + flap, t + m * 6, 8, H);
    L(t, 5 + flap, t + m * 5, 10, K2);
  }
  R(9, 8, 5, 4, K2);
  // 長いひげ
  [4, 6, 8, 10, 12, 14, 16, 18].forEach((x, i) => {
    const len = [6, 9, 8, 11, 10, 9, 10, 6][i];
    for (let k = 0; k < len; k++) {
      const sway = Math.round(Math.sin(k * 0.55 - f * Math.PI / 12 + i * 0.8) * Math.min(1, k / 3));
      const spread = Math.round((x - 11) * k / 22);
      D(x + spread + sway, 11 + k - (i % 2), i % 2 ? '#8a48aa' : '#512470');
    }
  });
  // 花の中心
  O(() => {
    E(11, 9, 2.2, 2.2, '#4f8a34');
    P(10, 8, '#c8f070'); P(11, 8, '#8fc850');
    P(8, 11, H); P(14, 11, H); P(11, 12, H);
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
return black_bat_flower_8bit;
},
function(){
const mon_thimble_sewing_gnome_8bit = (() => {
  // 銀の指ぬきを兜にした縫い糸の小人　12fps・48コマ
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
  const b = [0, 0, 1, 1, 0, 0, -1, -1][Math.floor(f / 3) % 8];
  const bb = Math.min(0, b);
  // 赤い糸尾
  const s = osc(2);
  O(() => Q(7, 15, 1, 13 + s * 2, 3 + Math.round(s), 19, '#e82838'));
  // マントと体
  O(() => {
    R(7, 13, 9, 5, '#d82436');
    R(6, 16, 11, 3, '#d82436');
    R(6, 18, 11, 1, '#8e1430');
    R(9, 14, 5, 4, '#3f9a48');
    R(9, 16, 5, 1, '#6e3c22');
    P(11, 16, '#ffd23c');
  });
  R(8, 19, 3, 2, '#7a4420');
  R(12, 19, 3, 2, '#7a4420');
  // 顔
  O(() => {
    R(8, 9, 7, 5, '#ffd2a8');
    R(8, 9, 7, 1, '#a9602c');
    P(9, 11, '#251728'); P(13, 11, '#251728');
    P(8, 12, '#ff8a80'); P(14, 12, '#ff8a80');
    R(11, 12, 1, 1, '#c04858');
  });
  // 指ぬき兜
  O(() => {
    R(9, 2 + b - bb, 5, 1, '#e8eef8');
    R(8, 3 + b - bb, 7, 5, '#c4cce0');
    R(7, 8 + b - bb, 9, 1, '#ffffff');
    R(14, 3 + b - bb, 1, 5, '#8891ac');
    R(8, 3 + b - bb, 1, 5, '#eef2fc');
    for (let y = 3; y < 7; y++) {
      for (let x = 9; x < 14; x++) if ((x + y) % 2 === 0) P(x, y + b - bb, '#7c86a4');
    }
  });
  // 縫い針と手
  O(() => {
    R(18, 4, 2, 13, '#dfe6f4');
    P(19, 17, '#9aa4c0'); P(19, 18, '#9aa4c0');
    P(18, 3, '#dfe6f4');
    P(18, 6, '#5a6080'); P(18, 7, '#5a6080');
    R(16, 13, 3, 2, '#ffd2a8');
  });
  Q(18, 6, 21, 8 + s, 20, 12 + Math.round(s), '#e82838');
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_thimble_sewing_gnome_8bit;
},
function(){
const rugby_kicking_tee_red_8bit = (() => {
  // 楕円球を斜めに立てる赤い蹴球ティー　12fps・48コマ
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
  const tilt = 0.5 + [0, 0, 0.06, 0, -0.06, 0][Math.floor(f / 2) % 6];
  // 芝
  R(3, 19, 17, 2, '#2f8a34');
  for (let x = 2; x <= 20; x++) {
    const s = Math.sin(f * Math.PI / 12 + x) > 0.3 ? 1 : 0;
    P(x, 18, x % 2 ? '#5cc446' : '#2f8a34');
    if (x % 3 === 0) P(x + s, 17, '#7fdc58');
  }
  // 楕円球
  O(() => {
    const cx = 11, cy = 9, c = Math.cos(tilt), s = Math.sin(tilt);
    for (let y = 1; y < 19; y++) {
      for (let x = 2; x < 21; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
        if ((u / 5.1) ** 2 + (v / 7.4) ** 2 <= 1) {
          P(x, y, u > 2.4 ? '#6e3014' : u < -2.4 ? '#d8843c' : '#a9541f');
        }
      }
    }
    // 縫い目
    for (let v = -4; v <= 2; v++) {
      const x = cx - v * s, y = cy + v * c;
      P(x, y, '#ffffff');
      if (v % 2 === 0) { P(x - 1, y, '#ffe8d0'); P(x + 1, y, '#ffe8d0'); }
    }
  });
  // 四本爪のティー
  O(() => {
    R(6, 17, 11, 2, '#e82c30');
    R(6, 18, 11, 1, '#a81428');
    A(6, 13, ['r..', 'rr.', 'rr.', 'rrr'], { r: '#f04038' });
    A(14, 13, ['..r', '.rr', '.rr', 'rrr'], { r: '#c81c2c' });
    R(9, 15, 1, 2, '#ff7a60'); R(13, 15, 1, 2, '#e82c30');
    P(6, 13, '#ffa080');
  });
  if (f % 24 >= 12 && f % 24 < 20) {
    D(3, 6, '#5a78b8'); D(2, 7, '#5a78b8'); D(19, 9, '#5a78b8'); D(20, 8, '#5a78b8');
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
return rugby_kicking_tee_red_8bit;
},
function(){
const swiss_edelweiss_shirt_8bit = (() => {
  // 青地に白花が並ぶアルプス刺繍シャツ　12fps・48コマ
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
  const s = osc(2) > 0 ? 1 : 0;
  const pal = { b: '#6cc4f4', h: '#b4e4ff', d: '#2f80c4', w: '#ffffff' };
  // 胴と肩
  A(4, 4, [
    '..hbwww.wwwbb..',
    '.hbbbwwwwwbbbb.',
    'hbbbbbbwbbbbbbd',
    'hbbbbbbwbbbbbbd'
  ], pal);
  R(7, 8, 9, 12, pal.b);
  R(7, 8, 1, 12, pal.h);
  R(15, 8, 1, 12, pal.d);
  R(7, 19, 9, 1, pal.d);
  A(7, 2, ['ww.....ww', 'www...www'], pal);
  // 揺れる袖
  for (let j = 0; j < 9 - s; j++) {
    const lx = j < 3 ? 3 : 2, rx = j < 3 ? 17 : 18;
    R(lx, 7 + j, 3, 1, pal.b);
    P(lx, 7 + j, pal.h);
    R(rx, 7 + j, 3, 1, pal.b);
    P(rx + 2, 7 + j, pal.d);
  }
  R(2, 16 - s, 3, 1, pal.w);
  R(18, 16 - s, 3, 1, pal.w);
  // 前立てとボタン
  R(11, 6, 1, 14, pal.w);
  for (const y of [8, 11, 14, 17]) P(11, y, '#8a4a24');
  const flower = (x, y) => A(x - 1, y - 1, ['.w.', 'wyw', '.w.'], { w: '#ffffff', y: '#ffa800' });
  flower(9, 10); flower(13, 13); flower(9, 16); flower(14, 17); flower(13, 8);
  flower(3, 10); flower(19, 12);
  if (f % 24 < 8) { D(20, 3, '#38a0e0'); D(19, 4, '#38a0e0'); }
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
return swiss_edelweiss_shirt_8bit;
},
function(){
const korean_omija_berry_tea_8bit = (() => {
  // ルビー色に赤い実が浮く五味子茶杯　12fps・48コマ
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
  // 茶托
  E(11, 18, 8.6, 2.4, '#c8853c');
  E(11, 17, 6, 1.2, '#8a5024');
  // ガラス茶杯
  O(() => {
    const half = [8, 8, 8, 8, 8, 7, 7, 6, 5];
    half.forEach((w, j) => {
      const y = 9 + j;
      R(11 - w, y, w * 2 + 1, 1, '#c4e8fc');
      if (j < 7) R(12 - w, y, w * 2 - 1, 1, '#d0163c');
      if (j >= 4 && j < 7) R(12 - w, y, w * 2 - 1, 1, '#a00c30');
      P(11 - w, y, '#ffffff');
      P(11 + w, y, '#7fb4dc');
    });
    R(5, 11, 1, 4, '#ff8a9c');
    P(6, 15, '#ff8a9c');
  });
  O(() => {
    E(11, 8, 8, 3.2, '#e4f6ff');
    E(11, 8, 6.6, 2.2, '#e8244c');
    for (let x = 6; x <= 16; x++) {
      const y = 8 + Math.round(Math.sin(x * 0.9 - f * Math.PI / 8) * 0.6);
      if ((x + Math.floor(f / 3)) % 5 < 2) P(x, y, '#ff7a90');
    }
  });
  // 浮かぶ松の実と赤い実
  const a = f * Math.PI / 24;
  const nx = 11 + Math.round(Math.cos(a) * 4), ny = 8 + Math.round(Math.sin(a));
  if (Math.abs(Math.cos(a)) > 0.6) R(nx, ny - 1, 1, 2, '#fff0b8');
  else R(nx - 1, ny, 2, 1, '#fff0b8');
  P(nx, ny, '#f0c060');
  for (const k of [2.1, 4.2]) {
    const x = 11 + Math.round(Math.cos(a + k) * 4), y = 7 + Math.round(Math.sin(a + k));
    R(x, y, 2, 2, '#8c0a2c');
    P(x, y, '#ffb0bc');
  }
  if (f % 24 < 8) { D(19, 3, '#e8244c'); D(18, 4, '#f07088'); D(20, 4, '#f07088'); D(19, 5, '#f07088'); D(19, 4, '#ffffff'); }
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
return korean_omija_berry_tea_8bit;
},
function(){
const cardboard_toy_periscope_8bit = (() => {
  // 鏡で角を覗く色紙の潜望鏡おもちゃ　12fps・48コマ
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
  const osc = (k, ph = 0) => Math.sin(f * Math.PI * k / 24 + ph);
  const s = Math.round(osc(1) * 1.2);
  const Y = '#ffd420', B = '#48b8f0';
  // 縦の筒
  O(() => {
    R(8, 7, 7, 10, Y);
    R(8, 7, 1, 10, '#fff088');
    R(13, 7, 2, 10, '#e0a010');
  });
  // 下の覗き口
  O(() => {
    R(5, 15, 11, 6, B);
    R(5, 15, 11, 1, '#a8e4ff');
    R(14, 16, 2, 5, '#2878c0');
    R(2, 15, 4, 6, '#d8e0f0');
    E(3.5, 17.5, 1.6, 2.4, '#58d0f0');
    P(3, 17, '#ffffff'); P(3, 16, '#ffffff');
  });
  // 上の頭（首振り）
  O(() => {
    R(7 + s, 3, 10, 6, B);
    R(7 + s, 3, 10, 1, '#a8e4ff');
    R(7 + s, 8, 10, 1, '#2878c0');
    R(17 + s, 2, 3, 8, '#d8e0f0');
    R(18 + s, 3, 2, 6, '#58d0f0');
    P(18 + s, 3, '#ffffff'); P(18 + s, 4, '#ffffff'); P(19 + s, 3, '#ffffff');
  });
  R(8, 9, 7, 1, '#e8384c');
  R(8, 14, 7, 1, '#e8384c');
  const star = (x, y, c) => A(x - 1, y - 1, ['.c.', 'ccc', '.c.'], { c });
  star(10 + s, 5, '#ffe040'); star(14 + s, 6, '#ffffff');
  star(11, 12, '#ffffff'); star(8, 18, '#ffe040'); star(12, 18, '#ffffff');
  if (f % 24 < 10) {
    const k = f % 24 < 3 || f % 24 > 6 ? 0 : 1;
    D(20, 1, '#f0a800');
    if (k) { D(19, 1, '#ffd23c'); D(21, 1, '#ffd23c'); D(21, 3, '#ffd23c'); }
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
return cardboard_toy_periscope_8bit;
},
function(){
const brass_key_tassel_charm_8bit = (() => {
  // 真鍮の古鍵に赤い房が揺れる鍵飾り　12fps・48コマ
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
  const a = osc(2);
  const sw = y => Math.round(a * Math.max(0, y - 6) / 10);
  const G = '#f4b820', H = '#ffe878', Dk = '#a86c10';
  // 透かし持ち手と鍵軸
  O(() => {
    R(14, 2, 1, 1, G);
    E(14, 6, 4.2, 4, G);
    for (let y = 9; y <= 20; y++) {
      R(13 + sw(y), y, 3, 1, G);
      P(13 + sw(y), y, H);
      P(15 + sw(y), y, Dk);
    }
    R(12, 10, 5, 1, H);
    R(12, 11, 5, 1, Dk);
    A(16 + sw(18), 16, ['ggg', 'g..', 'ggg', '..g', '.gg'], { g: G });
    for (const [x, y] of [[12, 5], [13, 5], [15, 5], [16, 5], [12, 7], [13, 7], [15, 7], [16, 7]]) g[y * S + x] = "";
    P(12, 3, H); P(11, 4, H); P(11, 5, H);
    P(17, 7, Dk); P(17, 8, Dk);
    P(14, 6, '#e82848');
  });
  // 紐と房
  const t = Math.round(a * 1.4);
  Q(10, 5, 5, 4, 6, 9, '#c01030');
  O(() => {
    R(5 + Math.round(a * 0.5), 9, 3, 2, '#ff5864');
    R(4 + Math.round(a * 0.5), 11, 5, 1, H);
    for (let j = 0; j < 8; j++) {
      const w = j < 2 ? 5 : 7;
      const x = 6 - Math.floor(w / 2) + Math.round(t * j / 6) + (w > 6 ? 0 : 0);
      for (let i = 0; i < w; i++) {
        if (j === 7 && i % 2) continue;
        P(x + i, 12 + j, i % 2 ? '#a80c30' : i < 3 ? '#ff4458' : '#e01c3c');
      }
    }
  });
  if (f % 24 >= 8 && f % 24 < 14) { D(20, 3, '#e89800'); D(19, 3, '#ffd23c'); D(21, 3, '#ffd23c'); D(20, 2, '#ffd23c'); D(20, 4, '#ffd23c'); }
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
return brass_key_tassel_charm_8bit;
},
function(){
const raw_wulfenite_orange_blades_8bit = (() => {
  // 橙の四角薄板結晶が輝く鉱石原石　12fps・48コマ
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
  const sweep = f % 24 * 2 - 6;
  const plate = (x, y, rows) => O(() => {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const k = row[i];
        if (k === '.') continue;
        const d = x + i + y + j - sweep - 6;
        const glint = d >= 0 && d < 3 && k === 'o';
        P(x + i, y + j, glint ? '#fff6b8' : { h: '#ffe060', o: '#ff9a10', p: '#ffba24', d: '#c84c0c' }[k]);
      }
    });
  });
  plate(9, 2, [
    '..hhhhhhh',
    '..hppppod',
    '.hpppoood',
    '.hppoood.',
    '.hpooood.',
    'hpooood..',
    'hoooood..',
    'hoooood..',
    'hddddd...',
    'hooood...',
    'hoood....'
  ]);
  plate(2, 6, [
    'hhhhh...',
    'hpppod..',
    '.hppood.',
    '.hpoood.',
    '..hoood.',
    '..hooood',
    '...ooood',
    '...ddddd'
  ]);
  plate(13, 9, [
    '...hhhhh',
    '..hpppod',
    '..hppood',
    '.hpoood.',
    '.hoood..',
    'hoooo...',
    'dddd....'
  ]);
  // 灰色の母岩
  O(() => {
    A(2, 14, [
      '...g...........g...',
      '.gGGg......g..gGgg.',
      'gGGggg..gGGgggggggg',
      'ggggdggGGggggdggddd',
      'dggdddggggddggggdd.',
      '.dddd.dddddd.dddd..'
    ], { g: '#8b8598', G: '#c4bfd4', d: '#59516c' });
  });
  if (f % 24 >= 10 && f % 24 < 18) { D(4, 3, '#e87800'); D(3, 3, '#ffb830'); D(5, 3, '#ffb830'); D(4, 2, '#ffb830'); D(4, 4, '#ffb830'); }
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
return raw_wulfenite_orange_blades_8bit;
},
function(){
const japanese_tsuridaiko_drum_8bit = (() => {
  // 火炎の金枠に丸太鼓が収まる雅楽釣太鼓　12fps・48コマ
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
  const t = f % 24;
  const hit = t < 4;
  const G = '#ffc428', Rd = '#e02c28';
  // 台座
  R(4, 19, 15, 2, '#6a3c8c');
  R(4, 19, 15, 1, G);
  R(5, 14, 2, 5, Rd);
  R(16, 14, 2, 5, Rd);
  // 火炎の金枠
  const fl = Math.floor(f / 4) % 2;
  O(() => {
    E(11, 10, 8, 8, Rd);
    for (const [x, y] of [[11, 2], [8, 2], [14, 2], [5, 4], [17, 4], [3, 7], [19, 7], [3, 12], [19, 12]]) {
      P(x, y, G);
    }
    P(8 - fl, 2, G); P(14 + fl, 2, G);
    P(4 - fl, 5, '#ff8a20'); P(18 + fl, 5, '#ff8a20');
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + f * Math.PI / 96;
      P(11 + Math.cos(a) * 7, 10 + Math.sin(a) * 7, G);
    }
  });
  // 太鼓の革面
  const r = hit ? 5.9 : t < 8 ? 4.7 : 5.3;
  O(() => {
    E(11, 10, r, r, '#8a4a24');
    E(11, 10, r - 1, r - 1, '#fff0cc');
    A(9, 8, ['.rrr.', 'b.rr.', 'bbwgg', 'bb.g.', '.ggg.'], { r: '#e02838', b: '#2858d0', g: '#28a048', w: '#fff0cc' });
  });
  // ばち
  const k = hit ? -2 : 0;
  O(() => {
    L(19 + k, 14 + k / 2, 19, 19, '#c8853c');
    R(18 + k, 13 + k / 2, 2, 2, '#ffffff');
  });
  if (t < 14) {
    const d = t < 7 ? 0 : 1;
    for (const y of [9, 10, 11]) { D(2 - d, y, '#e89800'); D(20 + d, y, '#e89800'); }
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
return japanese_tsuridaiko_drum_8bit;
}
]);
