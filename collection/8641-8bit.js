window.pixelBatch("8641-8bit",[
function(){
const gui_dungeon_key_ring_8bit = (() => {
  // 鍵束スロット　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  R(3, 3, 18, 18, "#c88c38");
  R(3, 3, 18, 1, "#ffd878"); R(3, 3, 1, 18, "#ffd878");
  R(5, 5, 14, 14, "#303a6c"); R(5, 5, 14, 1, "#181e40"); R(5, 5, 1, 14, "#181e40");
  [[3, 3], [20, 3], [3, 20], [20, 20]].forEach(([x, y]) => px(x, y, "#fff4c0"));
  // 鉄の丸環
  part(() => {
    R(8, 5, 8, 1, "#d8e0f0"); R(6, 6, 2, 3, "#b0bcd4"); R(16, 6, 2, 3, "#8894b4"); R(8, 9, 8, 1, "#8894b4");
    px(8, 6, "#d8e0f0"); px(15, 6, "#b0bcd4");
  });
  // 三色の鍵
  const key = (x, c, h, dk, sw, len) => part(() => {
    M(x - 1 + sw, 9, ["hhc", "h.d", "cdd"], { h, c, d: dk });
    R(x + sw, 12, 1, len, c);
    px(x + 1 + sw, 11 + len, c); px(x + 1 + sw, 9 + len, c);
  });
  const a = f * Math.PI / 16;
  key(7, "#f4404c", "#ff9c94", "#a81c38", Math.round(Math.sin(a - 1) * 0.7), 5);
  key(16, "#3c94fc", "#a0d8ff", "#1c54bc", Math.round(Math.sin(a - 2.4) * 0.7), 5);
  key(11, "#ffcc28", "#fff498", "#cc8414", Math.round(Math.sin(a) * 0.8), 7);
  const t = f % 32;
  if (t < 10) {
    dot(11, 10, "#ffffff");
    if (t > 2 && t < 8) { dot(10, 10, "#fffce0"); dot(12, 10, "#fffce0"); dot(11, 9, "#fffce0"); dot(11, 11, "#fffce0"); }
  }
  if (t > 16 && t < 24) px(5 + (t - 17) * 2, 3, "#ffffff");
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
return gui_dungeon_key_ring_8bit;
},
function(){
const veh_amphibious_duck_car_8bit = (() => {
  // 水陸両用ダックカー　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  const bob = f % 12 < 6 ? 0 : 1;
  const y = 7 + bob;
  // 座席と風防
  part(() => { R(7, y, 3, 4, "#d83c40"); R(11, y, 3, 4, "#d83c40"); px(7, y, "#ff7c70"); px(11, y, "#ff7c70"); });
  part(() => { L(15, y + 3, 16, y - 2, "#e8f0ff"); L(16, y + 3, 17, y - 2, "#8cd8f8"); });
  // 船型ボディ
  part(() => {
    Q([[5, y + 3], [19, y + 3], [21.5, y + 6], [19, y + 10], [7, y + 10], [5, y + 7]], "#58c4ee");
    R(6, y + 3, 13, 1, "#c0f0ff");
    R(6, y + 6, 14, 1, "#ffffff"); R(6, y + 7, 14, 2, "#2a88c0");
    R(7, y + 9, 12, 1, "#2a88c0");
    E(18.5, y + 5, 1.3, 1.3, "#ffe860"); px(18, y + 4, "#ffffff");
  });
  // 白いタイヤ
  [9, 17].forEach(x => part(() => {
    E(x, y + 10, 2.4, 2.4, "#f8f8ff");
    const a = Math.floor(f / 2) % 4;
    px(x, y + 10, "#4c4468");
    px(x + [1, 0, -1, 0][a], y + 10 + [0, 1, 0, -1][a], "#a09cbc");
  }));
  // 後部スクリュー
  part(() => {
    const a = f % 4;
    px(4, y + 8, "#ffcc48");
    if (a === 0) R(3, y + 6, 1, 5, "#ffcc48");
    else if (a === 2) { R(3, y + 8, 2, 1, "#c88820"); px(3, y + 7, "#ffe890"); }
    else { px(3, y + 7, "#ffcc48"); px(3, y + 9, "#ffcc48"); px(3, y + (a === 1 ? 6 : 10), "#c88820"); }
  });
  // 水面
  for (let x = 2; x < 22; x++) {
    const w = (x + Math.floor(f / 2)) % 6;
    dot(x, 21, w < 3 ? "#38a8f0" : "#2470c8");
    if (w < 2) dot(x, 20, "#c8f4ff");
  }
  const t = f % 8;
  dot(3 - (t > 3 ? 1 : 0), 18 - Math.floor(t / 2), "#88dcff");
  if (t < 5) dot(6 - Math.floor(t / 2), 19 - t % 3, "#e0faff");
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
return veh_amphibious_duck_car_8bit;
},
function(){
const tool_brass_level_bubble_8bit = (() => {
  // 真鍮の水平器　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  Q([[3, 8], [5, 6], [20, 6], [22, 8]], "#c86c40");
  R(3, 8, 19, 10, "#8c3424");
  R(3, 8, 19, 1, "#e08c58"); R(3, 17, 19, 1, "#5a1c1c");
  L(7, 16, 11, 16, "#b85434"); L(14, 16, 16, 16, "#b85434");
  // 真鍮板
  [3, 19].forEach(x => { R(x, 8, 3, 10, "#f0bc40"); R(x, 8, 3, 1, "#fff090"); R(x, 17, 3, 1, "#b07818"); px(x + 1, 10, "#7a4c14"); px(x + 1, 15, "#7a4c14"); });
  part(() => { R(8, 5, 8, 2, "#f0bc40"); R(9, 5, 4, 1, "#fff090"); });
  // ガラス管と気泡
  part(() => {
    R(6, 10, 12, 5, "#f0bc40");
    R(7, 11, 10, 3, "#a8dc28");
    R(7, 11, 10, 1, "#e0ff78"); R(7, 13, 10, 1, "#70a818");
    const amp = f < 36 ? 3 * (1 - f / 36) : 0;
    const bx = 11 + Math.round(Math.sin(f * Math.PI / 9) * amp);
    R(bx, 11, 3, 2, "#f4ffe8"); px(bx, 11, "#ffffff"); px(bx + 2, 12, "#c8f088");
  });
  [9, 14].forEach(x => { px(x, 10, "#5a3414"); px(x, 14, "#5a3414"); px(x, 13, "#3c5c10"); });
  if (f >= 36) {
    const c = f % 4 < 2 ? "#ffd830" : "#f09820";
    dot(12, 2, c); dot(9, 3, c); dot(15, 3, c); dot(12, 3, c);
  }
  const s = f - 38;
  if (s >= 0 && s < 10) { px(3 + s * 2, 8, "#ffffff"); px(3 + s * 2, 8, "#fff8c0"); }
  dot(5, 19, "#c8b8d0"); dot(20, 19, "#c8b8d0"); for (let x = 6; x < 20; x++) dot(x, 20, "#c8b8d0");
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
return tool_brass_level_bubble_8bit;
},
function(){
const med_finger_splint_frog_8bit = (() => {
  // 蛙型の指副木　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  const open = Math.round((1 - Math.cos(f * Math.PI / 18)) * 0.9);
  // 指
  part(() => {
    R(8, 9, 8, 12, "#ffc4a0"); E(11.5, 9, 3.8, 3.4, "#ffc4a0");
    R(8, 10, 1, 11, "#ffdcc0"); R(15, 10, 1, 11, "#e0907c");
    R(10, 8, 4, 3, "#ffa8a8"); px(10, 8, "#ffe0e0");
  });
  // アルミの背板と蛙の顔
  part(() => {
    R(9, 3, 6, 4, "#c8d4e8"); E(8.5, 3.5, 2, 2, "#c8d4e8"); E(14.5, 3.5, 2, 2, "#c8d4e8");
    px(8, 3, K); px(8, 4, K); px(15, 3, K); px(15, 4, K); px(7, 3, "#ffffff"); px(14, 3, "#ffffff");
    R(10, 5, 4, 1, "#6c7898"); px(9, 5, "#ff90a0"); px(14, 5, "#ff90a0");
    R(10, 7, 4, 1, "#58b8f0");
  });
  // 四枚の銀翼（青いスポンジ裏打ち）
  [12, 17].forEach(y => [-1, 1].forEach(side => part(() => {
    const X = x => side < 0 ? x - open : 23 - x + open;
    const x = Math.min(X(5), X(10));
    R(x, y, 6, 3, "#c0cce4");
    R(x, y, 6, 1, "#f4f8ff");
    R(x, y + 2, 6, 1, "#8490b4");
    px(X(10), y, "#58b8f0"); px(X(10), y + 1, "#58b8f0"); px(X(10), y + 2, "#2878c0");
    px(X(5), y, ""); px(X(5), y + 2, "");
  })));
  const t = f % 36;
  if (t > 22 && t < 34) {
    const y = 7 - Math.floor((t - 23) / 4);
    dot(19, y, "#ff5c88"); dot(21, y, "#ff5c88"); dot(19, y + 1, "#ff5c88"); dot(20, y + 1, "#ff8cac"); dot(21, y + 1, "#ff5c88"); dot(20, y + 2, "#ff5c88");
  }
  if (t < 8) { dot(3, 8, "#60c8f8"); dot(4, 9, "#60c8f8"); dot(20, 9, "#60c8f8"); dot(21, 8, "#60c8f8"); }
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
return med_finger_splint_frog_8bit;
},
function(){
const body_peacock_tail_eye_8bit = (() => {
  // クジャクの飾り羽　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  const sw = Math.sin(f * Math.PI / 24);
  const off = y => Math.round(sw * Math.max(0, 20 - y) / 11);
  // 羽軸
  for (let y = 12; y <= 20; y++) { px(11 + off(y), y, "#a8d878"); if (y < 18) px(12 + off(y), y, "#48803c"); }
  // 羽枝
  for (let k = 0; k < 6; k++) {
    const y = 6 + k * 2.1;
    const w = [5, 7, 7, 6, 5, 3][k];
    [-1, 1].forEach(d => {
      L(11.5 + off(y + 3), y + 4, 11.5 + d * w + off(y - 1), y, k % 2 ? "#2fa05c" : "#1f7c58");
      px(11.5 + d * w + off(y - 1), y, "#88d060");
    });
  }
  L(11 + off(2), 3, 11 + off(10), 8, "#2fa05c");
  [-4, -2, 2, 4].forEach(d => L(11.5 + off(8), 9, 11.5 + d + off(3), 3 + Math.abs(d) / 2, d % 4 ? "#3cb470" : "#1f7c58"));
  // 目玉模様
  const o = off(9);
  part(() => {
    E(11.5 + o, 9.5, 5.4, 6, "#c8902c");
    E(11.5 + o, 9.5, 4.5, 5, "#ffd448");
    E(11.5 + o, 10, 3.6, 3.9, "#18b890");
    E(11.5 + o, 10.4, 2.6, 2.7, "#28d8e8");
    E(11.5 + o, 10.6, 1.8, 2, "#2838b8");
    R(11 + o, 12, 2, 1, "#101c60");
    px(10 + o, 9, "#90a8ff");
  });
  // 七色の光沢
  const s = (f % 48) - 8;
  if (s >= 0 && s < 24) {
    const tones = ["#ffffff", "#ff98d8", "#a8f8ff"];
    for (let y = 3; y < 17; y++) {
      const x = Math.round(3 + s - (y - 9) * 0.6 + o);
      if (g[y * S + x] && g[y * S + x] !== K) px(x, y, tones[y % 3]);
    }
  }
  if (f % 24 < 8) { dot(3, 4, "#ffd448"); dot(2, 4, "#fff0a8"); dot(4, 4, "#fff0a8"); dot(3, 3, "#fff0a8"); dot(3, 5, "#fff0a8"); }
  else dot(20, 17, "#48d8e8");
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
return body_peacock_tail_eye_8bit;
},
function(){
const play_fair_duck_pond_8bit = (() => {
  // アヒルすくい池　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function M(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  R(3, 11, 18, 6, "#2858c0");
  E(11.5, 16, 9.4, 4.6, "#2858c0");
  for (let x = 5; x < 20; x += 4) { px(x, 18, "#ffd840"); px(x, 19, "#ffd840"); }
  E(11.5, 11.5, 9.4, 7.2, "#f0f8ff");
  E(11.5, 11.5, 8.2, 6, "#2ca0ec");
  E(11.5, 11, 7.6, 5.2, "#50c4f8");
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + f * Math.PI / 54;
    const x = 11.5 + Math.cos(a) * 2.4, y = 11.5 + Math.sin(a) * 1.8;
    px(x, y, "#c8f4ff");
  }
  // 流れるアヒル
  const ducks = [0, 1, 2].map(k => {
    const a = f * Math.PI / 54 + k * Math.PI * 2 / 3;
    return { x: Math.round(11.5 + Math.cos(a) * 5), y: Math.round(11.5 + Math.sin(a) * 4.5), left: Math.sin(a) > 0 };
  });
  ducks.sort((a, b) => a.y - b.y).forEach(d => {
    part(() => {
      const rows = d.left ? [".YY..", "OEY..", ".YYYY", ".yyy."] : ["..YY.", "..YEO", "YYYY.", ".yyy."];
      M(d.x - 2, d.y - 3, rows, { Y: "#ffe030", y: "#f0a018", E: "#251728", O: "#ff6418" });
    });
    px(d.x - 3, d.y + 1, "#e0faff"); px(d.x + 3, d.y + 1, "#e0faff");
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
return play_fair_duck_pond_8bit;
},
function(){
const appl_electric_garlic_fermenter_8bit = (() => {
  // 黒にんにく熟成器　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  R(5, 20, 3, 2, "#5c4c70"); R(16, 20, 3, 2, "#5c4c70");
  [3, 19].forEach(x => R(x, 12, 2, 3, "#5c4c70"));
  E(11.5, 14, 7.6, 7, "#4a3458");
  R(5, 10, 14, 10, "#4a3458");
  L(5, 11, 5, 17, "#8c74a8"); L(6, 10, 6, 12, "#b8a0d0"); R(17, 12, 2, 7, "#32203c");
  // 赤い蓋と通気口
  part(() => {
    E(11.5, 10, 7.4, 4.4, "#e0303c");
    R(4, 10, 16, 1, "#e0303c"); R(4, 11, 16, 1, "#941830");
    R(4, 12, 16, 3, "");
    L(6, 8, 9, 7, "#ff9088"); px(6, 9, "#ff9088");
  });
  part(() => { R(9, 4, 6, 2, "#5c4c70"); R(10, 4, 3, 1, "#a894c0"); });
  // 二段の網かごと小窓
  part(() => {
    R(7, 12, 10, 6, "#ffd088");
    R(7, 14, 10, 1, "#b8c0d0"); R(7, 17, 10, 1, "#b8c0d0");
    [8, 11, 14].forEach(x => {
      [12, 15].forEach(y => { R(x, y + 1, 2, 1, "#3a1c28"); px(x, y, "#6c3c40"); px(x + 1, y + 1, "#1c0c18"); });
    });
    px(7, 12, "#fff0c8"); px(8, 12, "#fff0c8");
  });
  // 進行灯
  const on = f % 12 < 7;
  R(11, 19, 2, 2, on ? "#48f068" : "#18783c");
  if (on) px(11, 19, "#d8ffd8");
  px(8, 19, "#ffc848"); px(15, 19, "#ffc848");
  // 湯気
  for (let k = 0; k < 2; k++) {
    for (let j = 0; j < 2; j++) {
      if ((j + 12 - Math.floor(f / 4) + k * 2) % 4 === 0) continue;
      const x = (k ? 13 : 10) + Math.round(Math.sin(j * 1.4 - f * Math.PI / 12 + k * 3));
      dot(x, 3 - j, j < 1 ? "#d8d0e8" : "#a89cc4");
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
return appl_electric_garlic_fermenter_8bit;
},
function(){
const stat_quill_sand_shaker_8bit = (() => {
  // 金砂の振り壺　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  // 羊皮紙と金砂の山
  Q([[3, 17], [16, 16], [20, 20], [7, 21]], "#fff0c8");
  L(8, 20, 16, 19, "#8a6c78"); L(10, 18, 15, 18, "#8a6c78");
  E(7, 18.5, 3, 1.4, "#ffc020"); R(6, 17, 3, 1, "#ffe060"); px(7, 16, "#ffe060");
  // 傾いた真鍮壺（蓋が左下）
  const a = 2.3 + Math.round(Math.sin(f * Math.PI / 6)) * 0.14;
  const cx = 14, cy = 8;
  const ux = Math.sin(a), uy = -Math.cos(a);
  part(() => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - cx, dy = y - cy;
      const t = dx * ux + dy * uy;
      const s = dx * -uy + dy * ux;
      if (t < -6.2 || t > 6.2) continue;
      const w = t > 4.2 ? 4.6 : t > 2 ? 3 : t > -1 ? 2 : t > -4.6 ? 4 : 3;
      if (Math.abs(s) > w) continue;
      let c = s < -w * 0.4 ? "#fff098" : s > w * 0.45 ? "#b87418" : "#f4bc30";
      if (t > 4.2) c = s < 0 ? "#ffe478" : "#d89828";
      if (t > -1 && t <= 0) c = "#8a5414";
      px(x, y, c);
    }
    [-2.4, 0, 2.4].forEach(s => px(cx + ux * 5.4 - uy * s, cy + uy * 5.4 + ux * s, "#5a3010"));
  });
  // こぼれる金砂
  for (let k = 0; k < 9; k++) {
    const t = (f + k * 8 / 3) % 8;
    const x = 8.5 - (k % 3) * 1.3 + (k % 3 === 0 ? 0.6 : 0);
    const y = 11 + t * 0.7 + (k % 3) * 0.8;
    if (y < 17) dot(x - t * 0.15, y, k % 2 ? "#ffd830" : "#f09c18");
  }
  if (f % 12 < 6) { dot(5, 15, "#ffffff"); dot(4, 15, "#ffe880"); dot(6, 15, "#ffe880"); dot(5, 14, "#ffe880"); }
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
return stat_quill_sand_shaker_8bit;
},
function(){
const furn_wicker_bassinet_wheels_8bit = (() => {
  // 車輪の籐ゆりかご　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  const dx = Math.round(Math.sin(f * Math.PI / 16) * 1.2);
  // 籐の幌
  part(() => {
    E(9 + dx, 10, 5, 6, "#e8a840");
    E(10 + dx, 11, 3.2, 4.2, "#8c5024");
    R(3 + dx, 12, 14, 6, "");
    [[5, 8], [6, 5], [9, 4], [12, 6], [5, 10]].forEach(([x, y]) => px(x + dx, y, "#ffd878"));
  });
  // 寝具と赤ちゃん
  part(() => {
    E(9.5 + dx, 10.5, 2.6, 2.6, "#ffd0ac");
    px(9 + dx, 8, "#a86030"); px(10 + dx, 8, "#a86030");
    px(9 + dx, 10, K); px(11 + dx, 10, K); px(8 + dx, 11, "#ff8c90");
  });
  part(() => {
    Q([[10 + dx, 13], [12.5 + dx, 9], [17 + dx, 9], [20 + dx, 13]], "#ff9cc0");
    L(13 + dx, 10, 16 + dx, 10, "#ffd0e0"); px(14 + dx, 11, "#ffffff"); px(17 + dx, 11, "#ffffff");
  });
  // かご本体
  part(() => {
    Q([[4 + dx, 13], [20 + dx, 13], [18 + dx, 18], [6 + dx, 18]], "#e8a840");
    for (let y = 15; y < 18; y++) for (let x = 4; x < 20; x++) {
      const i = y * S + x + dx;
      if (g[i] && (x + (y > 16 ? 2 : 0)) % 4 < 2) px(x + dx, y, y % 2 ? "#ffd070" : "#b87428");
    }
    R(4 + dx, 13, 16, 1, "#ffffff");
    for (let x = 5; x < 20; x += 2) px(x + dx, 14, "#ffffff");
  });
  // 木の車輪
  [7, 16].forEach(x => part(() => {
    E(x + dx, 19, 2.2, 2.2, "#a8602c");
    px(x + dx, 19, "#ffd878");
    const k = ((dx % 2) + 2) % 2;
    px(x + dx - 1, 19 - k, "#d89048"); px(x + dx + 1, 19 + k, "#d89048");
  }));
  const zx = 17, zy = 6 - Math.floor((f % 32) / 8);
  [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([x, y]) => dot(zx + x, zy + y, "#6878d8"));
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
return furn_wicker_bassinet_wheels_8bit;
},
function(){
const dev_radio_direction_finder_8bit = (() => {
  // 輪アンテナの方向探知機　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function Q(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 部品ごとに縁取りしてから重ねる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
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
  // 輪っかアンテナ
  const turn = Math.cos(f * Math.PI / 24);
  const rx = 2 + 3.6 * Math.abs(turn);
  part(() => {
    for (let i = 0; i < 80; i++) {
      const a = i * Math.PI / 40;
      const c = Math.cos(a) < 0 ? "#f4f8ff" : "#96a4c4";
      px(11.5 + Math.cos(a) * rx, 7.5 + Math.sin(a) * 4.6, c);
    }
    R(11, 12, 2, 2, "#c0cce4"); R(11, 9, 2, 3, "#8894b8");
  });
  part(() => { R(11, 7, 2, 2, "#f0bc40"); });
  px(11, 2, "#ff4848"); px(12, 2, "#c82838");
  // 金属箱
  part(() => {
    Q([[3, 15], [5, 13], [21, 13], [21, 15]], "#98a0b8");
    R(3, 15, 18, 6, "#646c88");
    R(3, 15, 18, 1, "#b8c0d8"); R(3, 20, 18, 1, "#464c68");
  });
  // 方位盤と指針
  part(() => { E(8, 17.5, 3, 2.6, "#fff4d8"); });
  [[8, 15], [8, 19], [5, 17], [11, 17]].forEach(([x, y]) => px(x, y, "#a89878"));
  const ang = -Math.PI / 2 + (f < 36 ? Math.sin(f * Math.PI / 12) * 1.5 * (1 - f / 36) : 0) + 0.6;
  L(8, 17.5, 8 + Math.cos(ang) * 2.2, 17.5 + Math.sin(ang) * 2.4, "#e02838");
  px(8, 18, K);
  // 信号計とつまみ
  const lv = Math.round(1 + Math.abs(turn) * 2);
  for (let i = 0; i < 3; i++) R(13 + i * 2, 18 - i, 1, 1 + i, i < lv ? "#50f070" : "#2c5c48");
  R(14, 19, 2, 1, "#f0bc40"); R(18, 19, 2, 1, "#c8d0e8");
  // 電波
  if (Math.abs(turn) > 0.6) {
    const k = Math.floor(f / 3) % 2;
    [[-1, -2], [-2, -1], [-2, 0], [-2, 1], [-1, 2]].forEach(([x, y]) => {
      dot(4 + x + k, 7 + y, "#48c8f8"); dot(19 - x - k, 7 + y, "#48c8f8");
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
return dev_radio_direction_finder_8bit;
}
]);
