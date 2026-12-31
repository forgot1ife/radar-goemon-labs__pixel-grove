window.pixelBatch("8441-8bit",[
function(){
const rattan_weaving_bodkin_8bit = (() => {
  // 籐編み用の目打ち　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const d = Math.round(2 * pulse(f, 6, 16, 24, 36));
    for (let y = 12; y <= 20; y++) for (let x = 6; x <= 20; x++) {
      const r = Math.hypot((x - 13.5) / 6.8, (y - 16.5) / 4.1);
      if (r > 1) continue;
      const a = Math.floor((Math.atan2(y - 16.5, x - 13.5) + Math.PI) * 2.9);
      if (r > 0.66) px(x, y, a % 2 ? "#fcd478" : "#b87828");
      else if (r > 0.42) px(x, y, "#6c3c14");
      else px(x, y, (x + y) % 2 ? "#e4ac4c" : "#9c621c");
    }
    const len = 7;
    for (let i = 0; i < len; i++) {
      const x = 7 + i + d, y = 7 + i + d;
      rect(x - 1, y - 1, i < 4 ? 4 : 3, 3, "#251728");
    }
    for (let i = 0; i < len; i++) {
      const x = 7 + i + d, y = 7 + i + d;
      px(x, y, "#ffffff");
      if (i < 5) { px(x + 1, y, "#b8c8ec"); px(x, y + 1, "#7080b0"); }
    }
    ell(5.5 + d, 5.5 + d, 4.3, 4.3, "#251728");
    ell(5.5 + d, 5.5 + d, 3.6, 3.6, "#883814");
    ell(5 + d, 5 + d, 2.6, 2.6, "#c86428");
    px(3 + d, 4 + d, "#ffd8a8"); px(4 + d, 3 + d, "#ffd8a8"); px(4 + d, 4 + d, "#ffa458");
    rect(7 + d, 8 + d, 2, 1, "#ffd048"); rect(8 + d, 7 + d, 1, 2, "#ffd048");
    const g = f % 24;
    if (g < 7) dot(7 + g + d, 7 + g + d, "#60d8ff");
    spark(16, 6, f - 16, "#70b8f8");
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
return rattan_weaving_bodkin_8bit;
},
function(){
const char_tapestry_weaver_8bit = (() => {
  // タペストリー織り師　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    ell(11, 5, 4.4, 3.6, "#d82c34"); rect(9, 2, 4, 1, "#ff7058");
    rect(8, 5, 7, 4, "#ffc8a0"); rect(8, 4, 7, 1, "#8c4420");
    px(9, 6, "#251728"); px(13, 6, "#251728"); px(8, 7, "#ff8c80"); px(14, 7, "#ff8c80"); px(11, 8, "#b84450");
    rect(7, 9, 9, 4, "#229c94"); rect(8, 9, 7, 1, "#f03c40"); rect(14, 10, 2, 2, "#f03c40");
    rect(2, 7, 2, 14, "#c47c38"); rect(19, 7, 2, 14, "#a45c24"); px(2, 7, "#fcc878"); px(19, 7, "#fcc878");
    rect(4, 11, 15, 1, "#e0a050");
    const t = f < 24 ? f / 24 : (48 - f) / 24;
    const sx = Math.round(4 + 11 * (0.5 - 0.5 * Math.cos(t * Math.PI)));
    for (let x = 4; x <= 18; x++) { px(x, 12, x % 2 ? "#fff0cc" : "#8c6c58"); px(x, 13, x % 2 ? "#fff0cc" : "#8c6c58"); }
    px(sx + 1, 11, "#ffc8a0"); px(sx + 2, 11, "#ffc8a0");
    rect(4, 14, 15, 5, "#3454b0");
    rect(4, 14, 15, 1, "#ffc838");
    [6, 11, 16].forEach((x, i) => {
      const c = ["#ff5c80", "#ffe050", "#ff5c80"][i];
      px(x, 15, c); px(x - 1, 16, c); px(x + 1, 16, c); px(x, 17, c); px(x, 16, "#ffffff");
      px(x - 1, 17, "#48c868"); px(x + 1, 17, "#48c868");
    });
    for (let x = 4; x <= 18; x += 2) px(x, 18, "#ff7c38");
    rect(4, 19, 15, 2, "#c47c38"); rect(4, 19, 15, 1, "#f0b060");
    rect(sx, 13, 4, 1, "#ff8820"); px(sx + 1, 13, "#ffe890");
    const g = f % 24;
    px(4 + Math.floor(g * 0.62), 14, "#ffffff");
    spark(18, 4, f - 24, "#ffc020");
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
return char_tapestry_weaver_8bit;
},
function(){
const human_hyoid_neck_bone_8bit = (() => {
  // 宙に浮く舌骨　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const b = Math.round(wave(f, 48));
    const path = [[4, 5], [4, 7], [5, 9], [6, 11], [7, 12], [8, 13]];
    path.forEach(([x, y]) => {
      [x, 21 - x].forEach((px0, s) => {
        rect(px0, y + b, 2, 2, s ? "#d8c4a8" : "#f4e8d0"); px(px0, y + b, s ? "#f4e8d0" : "#ffffff");
      });
    });
    ell(4.5, 4.8 + b, 2, 2, "#fff8e8"); ell(17.5, 4.8 + b, 2, 2, "#ecdcc0");
    px(4, 4 + b, "#ffffff"); px(17, 4 + b, "#ffffff");
    ell(11, 15 + b, 5.2, 2.8, "#f4e8d0");
    rect(8, 14 + b, 4, 1, "#ffffff"); rect(8, 17 + b, 7, 1, "#c4a884"); px(11, 15 + b, "#c4a884"); px(11, 16 + b, "#c4a884");
    rect(7, 10 + b, 2, 2, "#fff8e8"); rect(14, 10 + b, 2, 2, "#ecdcc0");
    const t = f % 16;
    const r = 1 + Math.floor(t / 4);
    if (t < 14) [-1, 1].forEach(s => {
      for (let k = -1; k <= 1; k++) dot(11 + s * (r - (k && r > 1 ? 1 : 0)), 7 + k * (r > 2 ? 2 : 1), r > 2 ? "#90b0f0" : "#3c64d0");
    });
    dot(11, 7, t < 8 ? "#3c64d0" : "#90b0f0");
    for (let x = 7 - b; x <= 15 + b; x++) dot(x, 20, "#b0a4c8");
    spark(11, 3, f - 8, "#ffc840");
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
return human_hyoid_neck_bone_8bit;
},
function(){
const ui_cargo_weight_scale_8bit = (() => {
  // 積載重量メーター　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let y = 10; y <= 19; y++) for (let x = 2; x <= 20; x++) {
      const dx = x - 11, dy = 19 - y, r = Math.hypot(dx, dy);
      if (r > 8.4 || dy < 0) continue;
      const a = Math.atan2(dy, dx) * 180 / Math.PI;
      px(x, y, r > 5.6 ? (a > 120 ? "#2cc44c" : a > 60 ? "#ffd020" : "#f03838") : "#2c3050");
    }
    rect(2, 19, 19, 2, "#8c94b4"); rect(2, 19, 19, 1, "#e4ecfc");
    const ang = (122 + 30 * wave(f, 48)) * Math.PI / 180;
    const tx = 11 + Math.cos(ang) * 6, ty = 18 - Math.sin(ang) * 6;
    line(11, 18, tx, ty, "#ffffff"); line(12, 18, tx, ty, "#ffffff");
    rect(10, 17, 3, 2, "#c4cce0"); px(11, 18, "#f03838");
    const t = f % 24;
    const b = t < 12 ? Math.round(Math.sin(t / 12 * Math.PI)) : 0;
    const y = 3 - b;
    rect(9, y - 1, 5, 2, "#f0c078"); px(11, y - 1, "#c88c48");
    rect(9, y + 1, 5, 1, "#e83c30");
    rect(8, y + 2, 7, 1, "#c88840"); rect(6, y + 3, 11, 3, "#c88840"); rect(7, y + 6, 9, 1, "#8c5424");
    rect(7, y + 3, 3, 2, "#e8ac64"); px(8, y + 3, "#ffd898");
    rect(15, y + 3, 2, 3, "#8c5424"); px(11, y + 4, "#8c5424"); px(12, y + 4, "#8c5424");
    spark(18, 4, f - 26, "#ffc020");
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
return ui_cargo_weight_scale_8bit;
},
function(){
const mobile_beehive_trailer_8bit = (() => {
  // 移動養蜂トレーラー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const b = f % 12 < 6 ? 0 : 1;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = 4 + c * 6, y = 3 + r * 6 + b;
      const blue = (r + c) % 2;
      rect(x, y, 5, 1, blue ? "#e4f8ff" : "#fffce4");
      rect(x, y + 1, 5, 4, blue ? "#80ccf0" : "#ffe8a8");
      rect(x, y + 2, 5, 1, blue ? "#3c8cc0" : "#c89c50");
      rect(x + 4, y + 3, 1, 2, blue ? "#58a8d8" : "#e4c070");
      rect(x + 1, y + 4, 3, 1, "#4c2c20");
    }
    rect(3, 14 + b, 18, 2, "#c47830"); rect(3, 14 + b, 18, 1, "#f4b060");
    rect(2, 16 + b, 3, 1, "#8c94ac"); px(2, 17 + b, "#8c94ac");
    [7, 16].forEach(cx => {
      ell(cx, 18, 2.8, 2.8, "#251728"); ell(cx, 18, 2.2, 2.2, "#545470"); ell(cx, 18, 1, 1, "#e4ecfc");
      const a = f / 12 * Math.PI * 2;
      px(cx + Math.round(Math.cos(a)), 18 + Math.round(Math.sin(a)), "#8c94ac");
    });
    for (let i = 0; i < 2; i++) {
      const a = f / 48 * Math.PI * 2 * (i ? -1 : 1) + i * Math.PI;
      const x = Math.round(11 + 8 * Math.cos(a)), y = Math.round(7 + 4 * Math.sin(a) + wave(f, 8, i));
      dot(x, y, "#ffc400"); dot(x + 1, y, "#251728"); dot(x - 1, y, "#ffc400");
      dot(x, y - 1, f % 4 < 2 ? "#ffffff" : "#90b8e8"); dot(x, y + 1, "#251728");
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
return mobile_beehive_trailer_8bit;
},
function(){
const scottish_stone_broch_8bit = (() => {
  // スコットランドの石塔ブロッホ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const half = [4, 4, 4, 4, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
    half.forEach((w, j) => {
      const y = 6 + j;
      for (let x = 10 - w; x <= 10 + w; x++) {
        const lit = x < 8, shade = x > 12;
        const mortar = j % 2 === 1 ? (x + (j % 4 === 1 ? 0 : 2)) % 4 === 0 : false;
        let c = j % 2 ? (lit ? "#b4bccc" : shade ? "#6c7288" : "#9098ac") : (lit ? "#dce4ec" : shade ? "#8c92a8" : "#b8c0d0");
        if (mortar) c = "#54586c";
        px(x, y, c);
      }
    });
    ell(10, 6, 4.4, 1.7, "#dce4ec"); rect(8, 6, 5, 1, "#342c44"); px(9, 5, "#54586c"); px(10, 5, "#342c44"); px(11, 5, "#54586c");
    rect(9, 15, 3, 5, "#342c44"); rect(8, 14, 5, 1, "#e8ecf4"); px(10, 14, "#b8c0d0");
    px(8, 9, "#342c44"); px(12, 11, "#342c44");
    for (let x = 2; x <= 19; x++) if (x < 9 || x > 11) px(x, 20, x % 2 ? "#48a848" : "#80d058");
    px(2, 19, "#48a848"); px(18, 19, "#80d058");
    const t = f % 48;
    if (t < 42) {
      const x = 14 + Math.round(t / 12 + wave(t, 24) * 1.2), y = 8 - Math.floor(t / 8);
      px(x, y + 1, "#8ca0c8"); px(x + 1, y, "#ffffff"); px(x + 2, y, "#ffffff"); px(x + 1, y - 1, "#ffffff"); px(x + 2, y - 1, "#d8e4fc");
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
return scottish_stone_broch_8bit;
},
function(){
const aurora_silk_whip_8bit = (() => {
  // 極光の絹鞭　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const col = ["#14d084", "#14c4d8", "#2488f4", "#5458ec", "#9444e4", "#d850d8"];
    const hi = ["#b0ffd8", "#b0fcff", "#a8dcff", "#c0c8ff", "#e0bcff", "#ffc0f8"];
    const ph = f / 24 * Math.PI * 2;
    const pt = k => {
      const o = 3.9 * Math.sin(k * Math.PI * 2.2 - ph) * Math.min(1, k * 3);
      return [8 + 9 * k + o * 0.7, 13 - 8.5 * k + o * 0.7];
    };
    for (let i = 0; i <= 60; i++) {
      const k = i / 60, [x, y] = pt(k), s = Math.min(5, Math.floor(k * 6));
      const a = Math.round(x), b = Math.round(y), flow = Math.floor(k * 12 - f / 4 + 24) % 4 === 0;
      px(a, b, flow ? hi[s] : col[s]);
      if (k < 0.85) { px(a + 1, b, col[s]); px(a, b + 1, col[s]); }
    }
    line(3, 19, 7, 15, "#dce8ff"); line(4, 20, 8, 16, "#6c78a4"); line(3, 20, 7, 16, "#b0bcdc");
    rect(2, 19, 2, 2, "#f0c030"); px(2, 19, "#fff090"); px(5, 17, "#f0c030"); px(6, 18, "#b88818");
    art(6, 12, ["..y..", ".yWy.", "yWWWy", ".yWy.", "..y.."], { y: "#ffc820", W: "#fff8c0" });
    const [tx, ty] = pt(1);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 8) % 24;
      if (t < 14) dot(tx + Math.min(2, t * 0.2), ty - 1 + i * 2 + t * 0.15, i % 2 ? "#a050f0" : "#28a8f0");
    }
    spark(4, 5, f % 24 - 2, "#40a0ff");
    spark(17, 17, (f + 12) % 24 - 2, "#a860f0");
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
return aurora_silk_whip_8bit;
},
function(){
const bleeding_tooth_mushroom_8bit = (() => {
  // 赤い露の苺茸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    rect(8, 12, 7, 8, "#f4ecf4"); rect(8, 12, 2, 8, "#ffffff"); rect(13, 12, 2, 8, "#c8b8d4"); rect(7, 18, 9, 2, "#f4ecf4");
    for (let x = 4; x <= 18; x += 2) { px(x, 13, "#c8b8d4"); px(x, 14, x % 4 ? "#e4d4e8" : "#f4ecf4"); }
    rect(3, 12, 17, 1, "#b8a4c8");
    ell(11, 8, 9, 4.6, "#d8c8e4");
    ell(11, 7.5, 8.6, 4.2, "#f8f0fc");
    ell(7, 6, 3.5, 3.2, "#ffffff"); ell(12, 5, 4.2, 3.2, "#ffffff"); ell(16, 8, 3.2, 2.8, "#f8f0fc");
    [[5, 9, 0], [8, 5, 10], [13, 4, 20], [11, 9, 30], [16, 7, 6], [17, 11, 24]].forEach(([x, y, o]) => {
      const t = (f + o) % 48;
      const big = t < 24;
      px(x, y, "#e81430");
      px(x + 1, y, "#b80828");
      if (big) {
        px(x, y - 1, "#ff6c74"); px(x + 1, y - 1, "#e81430"); px(x, y + 1, "#b80828"); px(x + 1, y + 1, "#8c0420");
        if (t > 6 && t < 18) px(x, y - 1, "#ffffff");
      } else px(x, y, "#ff5460");
    });
    const t = f % 24;
    if (t < 12) { px(17, 13 + Math.floor(t / 2), "#e81430"); }
    for (let x = 3; x <= 19; x++) if (x < 7 || x > 15) px(x, 20, x % 2 ? "#3c9848" : "#78c850");
    px(4, 19, "#78c850"); px(18, 19, "#3c9848"); px(6, 19, "#3c9848"); px(16, 19, "#78c850");
    spark(19, 3, f - 12, "#ff6c88");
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
return bleeding_tooth_mushroom_8bit;
},
function(){
const mon_prism_chameleon_8bit = (() => {
  // 虹水晶のカメレオン精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const col = ["#fc4c68", "#ff9c18", "#ffdc28", "#38cc58", "#24acf4", "#9458ec"];
    const hi = ["#ffb4c0", "#ffd890", "#fff8a0", "#b0f8bc", "#b4e8ff", "#d4bcff"];
    const sh = Math.floor(f / 8);
    rect(2, 18, 13, 2, "#8c5428"); rect(2, 18, 13, 1, "#cc9050"); rect(2, 17, 2, 1, "#58c048");
    const map = [
      "....11.............",
      "...1111....3.4.....",
      "..11111.2.33344....",
      ".11111122333444....",
      "111111122333444....",
      "1111111223334445...",
      "1111111223334445...",
      "mmmmm11223334455...",
      ".1111122333444556..",
      "....222233444..6666",
      "....22....44.....66",
      "....22....44..66..6",
      "....22....44..6...6",
      "...222...444..66666"
    ];
    const sw = f % 24 < 12 ? 0 : 1;
    map.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === ".") continue;
        const x = i + 2 - (i >= 14 && j >= 11 && i < 18 ? sw : 0), y = j + 4;
        if (c === "m") { px(x, y, "#4c2448"); continue; }
        const n = (Number(c) - 1 + sh) % 6;
        const light = !map[j - 1] || map[j - 1][i] === "." || (i + j) % 6 === 0;
        px(x, y, (light ? hi : col)[n]);
      }
    });
    ell(6, 8.5, 2.9, 2.9, "#251728"); ell(6, 8.5, 2.2, 2.2, "#ffffff");
    const look = f % 48 < 24 ? 0 : 1;
    rect(5 + look, 8, 2, 2, "#251728"); px(5 + look, 8, "#5c4870");
    spark(18, 4, f % 24 - 6, "#40b0ff");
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
return mon_prism_chameleon_8bit;
},
function(){
const wooden_oshizushi_mold_8bit = (() => {
  // 白木の押し寿司型　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const d = Math.round(2 * pulse(f, 6, 16, 30, 40));
    rect(4, 8, 15, 10, "#a87440");
    rect(5, 10 + d, 13, 4, "#fc6030"); rect(5, 10 + d, 13, 1, "#ffa070");
    for (let x = 6; x <= 16; x += 4) line(x, 13 + d, x + 2, 11 + d, "#ffd4bc");
    rect(5, 14 + d, 13, 1, "#58a838");
    rect(5, 15 + d, 13, 3 - d, "#fffcf4");
    for (let x = 6; x <= 16; x += 3) px(x, 16, "#d4ccd8");
    if (d < 2) { px(8, 17, "#d4ccd8"); px(14, 17, "#d4ccd8"); }
    const g = f % 24;
    if (g < 13) px(5 + g, 11 + d, "#ffffff");
    rect(2, 7, 3, 14, "#f4cc90"); rect(2, 7, 1, 14, "#fff0cc"); rect(4, 9, 1, 9, "#c89058");
    rect(18, 7, 3, 14, "#dcac6c"); rect(20, 7, 1, 14, "#b88448"); rect(18, 9, 1, 9, "#a87440");
    rect(5, 18, 13, 3, "#f4cc90"); rect(5, 18, 13, 1, "#fff0cc"); rect(5, 20, 13, 1, "#c89058");
    rect(8, 2 + d, 7, 2, "#ffe4b4"); rect(8, 2 + d, 7, 1, "#fff8e0");
    rect(8, 4 + d, 2, 2, "#c89058"); rect(13, 4 + d, 2, 2, "#c89058");
    rect(4, 5 + d, 15, 1, "#251728");
    rect(5, 6 + d, 13, 3, "#f4cc90"); rect(5, 6 + d, 13, 1, "#fff0cc"); rect(5, 8 + d, 13, 1, "#b88448");
    rect(9, 4 + d, 4, 2, "");
    if (d === 2) { dot(3, 4, "#ff9030"); dot(2, 3, "#ff9030"); dot(19, 4, "#ff9030"); dot(20, 3, "#ff9030"); }
    spark(19, 3, f - 32, "#ffc020");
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
return wooden_oshizushi_mold_8bit;
}
]);
