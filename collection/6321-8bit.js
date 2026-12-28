window.pixelBatch("6321-8bit",[
function(){
const retro_tram_bell_car_8bit = (() => {
  // 赤いレトロ路面車両　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const b = f % 8 < 4 ? 0 : -1;
    line(9, 7 + b, 12, 5 + b, "#4a4460"); line(14, 7 + b, 12, 5 + b, "#4a4460"); rect(8, 4 + b, 9, 1, "#8d88a8");
    rect(6, 7 + b, 12, 1, "#e8e4f4"); rect(4, 8 + b, 16, 1, "#a8a0c0");
    rect(3, 9 + b, 18, 9, "#e82c38");
    rect(3, 9 + b, 18, 5, "#fff0c8");
    for (const x of [4, 10, 16]) {
      rect(x, 10 + b, 4, 3, "#2c6cb4"); rect(x, 10 + b, 4, 1, "#a4e4ff"); px(x, 11 + b, "#a4e4ff");
    }
    rect(3, 14 + b, 18, 1, "#ffc42c"); rect(3, 17 + b, 18, 1, "#9c1428");
    rect(3, 15 + b, 1, 2, "#ff7868");
    rect(5, 15 + b, 3, 2, "#ffe860"); px(5, 15 + b, "#ffffff");
    rect(16, 15 + b, 2, 1, "#ffd34a"); rect(15, 16 + b, 4, 1, "#d99a14"); px(16 + Math.floor(f / 6) % 2, 17 + b, "#ffd34a");
    rect(10, 15 + b, 4, 1, "#ff7868");
    rect(4, 18 + b, 16, 1, "#3a3450");
    for (const x of [5, 15]) {
      rect(x, 19, 4, 2, "#28223c");
      const t = Math.floor(f / 2) % 4;
      px(x + 1 + [0, 1, 1, 0][t], 19 + [0, 0, 1, 1][t], "#d8d4f0");
    }
    for (let x = 2; x < 22; x++) dot(x, 21, (x + Math.floor(f / 2)) % 4 ? "#6c6484" : "#b0a8c8");
    const k = f % 12;
    if (k < 6) { dot(12, 2 + b, "#1890ff"); dot(k < 3 ? 10 : 14, 3 + b, "#40c8ff"); dot(k < 3 ? 15 : 9, 2 + b, "#1890ff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return retro_tram_bell_car_8bit;
},
function(){
const stamina_wheel_ring_8bit = (() => {
  // 緑の円形スタミナ輪　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    let v = f < 28 ? 1 - f / 34 : f < 36 ? 0.18 + (f - 28) / 8 * 0.82 : 1;
    const flash = f >= 36 && f < 44;
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      const dx = x - 11.5, dy = y - 11.5, d = Math.hypot(dx, dy);
      if (d > 9.5 || d < 5) continue;
      const a = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
      let c = "#3c3854";
      if (a <= v) c = d > 8.3 ? "#18a02c" : d > 6.6 ? "#34e048" : "#a8ff80";
      if (flash && f < 39) c = "#f4fff0";
      px(x, y, c);
    }
    ell(11.5, 11.5, 4, 4, "#1c2c30");
    const bolt = v < 0.4 && f % 6 < 3 ? "#ff5848" : "#ffe428";
    art(9, 8, ["...YY.", "..YY..", ".YY...", "YYYYY.", "..YY..", ".YY...", ".Y...."], { Y: bolt });
    px(12, 8, "#fff8b0");
    if (v < 1) { const a = v * Math.PI * 2; line(11.5 + Math.sin(a) * 6, 11.5 - Math.cos(a) * 6, 11.5 + Math.sin(a) * 9, 11.5 - Math.cos(a) * 9, "#ffffff"); }
    if (flash) {
      const k = f < 40 ? 0 : 1;
      for (const [x, y] of [[4, 4], [19, 4], [4, 19], [19, 19]]) {
        if (k) { dot(x, y, "#18b838"); } else spark(x, y, "#18b838");
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stamina_wheel_ring_8bit;
},
function(){
const glass_clock_pavilion_8bit = (() => {
  // 硝子屋根の時計あずまや　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    for (let y = 7; y <= 13; y++) for (let x = 3; x <= 20; x++) {
      const q = Math.pow((x - 11.5) / 8.6, 2) + Math.pow((y - 13.5) / 6.8, 2);
      if (q > 1) continue;
      px(x, y, x < 8 ? "#d8f8ff" : x > 15 ? "#3890d0" : "#88d4f8");
    }
    for (const x of [7, 16]) line(x, 9, x + (x < 12 ? -1 : 1), 13, "#ffffff");
    const g = 4 + Math.floor((f % 24) * 0.75);
    for (let i = 0; i < 4; i++) if (Math.pow((g + i - 11.5) / 8.6, 2) + Math.pow((12 - i - 13.5) / 6.8, 2) < 0.9) px(g + i, 12 - i, "#ffffff");
    rect(3, 13, 18, 1, "#ffffff"); rect(3, 14, 18, 1, "#94a4c4");
    for (const x of [4, 8, 14, 18]) { rect(x, 15, 2, 4, "#f4f8ff"); rect(x + 1, 15, 1, 4, "#a4b4d4"); }
    rect(10, 17, 4, 1, "#c07838"); px(10, 18, "#804818"); px(13, 18, "#804818");
    rect(4, 19, 16, 1, "#c4cce0"); rect(3, 20, 18, 2, "#7884a4"); rect(3, 20, 18, 1, "#a4b0cc");
    ell(11.5, 6.5, 3.8, 3.6, "#e8a81c");
    ell(11.5, 6.5, 2.8, 2.6, "#fffdf0");
    const a = Math.floor(f / 3) % 8 * Math.PI / 4;
    line(12, 6, 12 + Math.sin(a) * 2.4, 6 - Math.cos(a) * 2.4, "#c8182c");
    px(12, 6, "#201830");
    const h = Math.floor(f / 24);
    px(12 - h, 6 + (h ? 0 : 1), "#201830");
    if (f % 24 < 10) spark(f < 24 ? 4 : 19, 6, "#e8a000");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return glass_clock_pavilion_8bit;
},
function(){
const lunar_chakram_ring_8bit = (() => {
  // 銀月の双刃チャクラム　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function ring(cx, cy, r, inner, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r && d >= inner) px(x, y, c);
    }
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const a0 = f * Math.PI / 24;
    for (let k = 0; k < 2; k++) {
      const a = a0 + k * Math.PI;
      const P = (r, t) => [11.5 + Math.cos(a + t) * r, 11.5 + Math.sin(a + t) * r];
      poly([P(6.5, -0.55), P(9.6, 0.5), P(6.5, 0.35)], "#e8f4ff");
    }
    ring(11.5, 11.5, 7.6, 3.8, "#b8c8e8");
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      const dx = x - 11.5, dy = y - 11.5, d = Math.hypot(dx, dy);
      if (d > 7.6 || d < 3.8) continue;
      if (dx + dy < -4) px(x, y, "#f4faff");
      else if (dx + dy > 4) px(x, y, "#7484b4");
    }
    for (let k = 0; k < 2; k++) {
      const a = a0 + k * Math.PI + 1.4;
      const cx = 11.5 + Math.cos(a) * 5.7, cy = 11.5 + Math.sin(a) * 5.7;
      for (const [ox, oy] of [[-1, -0.5], [-0.5, 0.6], [0.6, 1], [-0.5, -0.5]]) px(cx + ox, cy + oy, "#283470");
      px(cx + 0.6, cy - 0.4, "#48d0ff");
    }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) {
      const a = a0 + k * Math.PI - 0.5 - i * 0.14;
      dot(11.5 + Math.cos(a) * 9.6, 11.5 + Math.sin(a) * 9.6, i < 3 ? "#1878e8" : "#58c0ff");
    }
    if (f % 16 < 7) spark(f % 32 < 16 ? 8 : 15, f % 32 < 16 ? 7 : 16, "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lunar_chakram_ring_8bit;
},
function(){
const dewdrop_fern_spiral_8bit = (() => {
  // 朝露光るゼンマイの渦　12fps・48コマ
  const S = 24, N = 48;
  const K = "#22152c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 本体は内側2pxに収め、外周1pxを濃い輪郭にする
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  // 光や音符など輪郭を付けない要素
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
  }
  function spark(x, y, c) {
    dot(x, y, "#ffffff"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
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
    for (const [x, y, c] of post) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.round(wave(f, 48));
    const pts = [[10, 19], [8, 16], [6, 12], [6, 9], [8, 6], [11, 5], [14, 5], [17, 7], [18, 10], [17, 13], [14, 14], [12, 13], [11, 11], [12, 9], [14, 9]];
    const X = i => pts[i][0] + (i > 2 ? s : 0);
    const stroke = (ox, oy, c, from, to) => { for (let i = from; i < to; i++) line(X(i) + ox, pts[i][1] + oy, X(i + 1) + ox, pts[i + 1][1] + oy, c); };
    stroke(1, 1, "#2c7c24", 0, 9); stroke(1, 0, "#64b82c", 0, pts.length - 1); stroke(0, 0, "#a8e438", 0, pts.length - 1); stroke(0, 0, "#e4ff84", 2, 6);
    rect(14 + s, 9, 2, 2, "#c8f458"); px(14 + s, 9, "#f4ffb0");
    poly([[9.5, 17], [2.6, 12.5], [3.5, 16.5], [6, 18.5]], "#4ca828"); line(4, 15, 9, 18, "#b4e858");
    poly([[11, 18.5], [19.4, 15.5], [18, 19], [14, 20]], "#368c24"); line(11, 19, 17, 18, "#8cd048");
    rect(8, 19, 5, 2, "#1c5c24"); px(9, 19, "#4ca828");
    const j = Math.round(wave(f, 16));
    const x = 10 + s, y = 3;
    rect(x - (j > 0 ? 1 : 0), y + 1 + (j > 0 ? 0 : -1), 3 + (j > 0 ? 1 : 0), j > 0 ? 2 : 3, "#78d4ff");
    px(x, y + (j > 0 ? 1 : 0), "#ffffff"); px(x + 1, y + 2, "#2c94e8");
    if (f % 24 < 12) spark(19, 4, "#e8a400"); else dot(19, 4, "#f4c020");
    dot(2, 7 + Math.floor(f / 8) % 3, "#f4c020");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dewdrop_fern_spiral_8bit;
},
function(){
const leather_stitch_awl_8bit = (() => {
  // 革細工の丸柄千枚通し　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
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
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    // 斜めにすっと突き出して戻る
    const d = Math.round(Math.sin(f * Math.PI / 18) * 1.3);
    art(3 + d, 3 + d, [
      "..hhh............",
      ".hHHhh...........",
      "hHHhwww..........",
      "hHwwwwww.........",
      "hhwwwwwwd........",
      ".wwwwwwdd........",
      "..wwwwdd.........",
      "...dddyYY........",
      ".....yYYYo.......",
      "......YYoSS......",
      ".......ooSSs.....",
      ".........SSs.....",
      "..........SSs....",
      "...........SSs...",
      "............SSs..",
      ".............Ss..",
      "..............s.."
    ], { h: "#e8a760", H: "#ffe0a8", w: "#b8682c", d: "#6e3620", y: "#fff08a", Y: "#f2b62c", o: "#a96c14", S: "#e6f0ff", s: "#6f82ab" });
    if (d > 0) spark(19, 16, f % 4 < 2 ? 2 : 1, "#f2a814", "#ffe45c");
    else if (d === 0 && f % 18 < 6) dot(18 + d, 16 + d, "#f2a814");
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
return leather_stitch_awl_8bit;
},
function(){
const teacup_cloud_sprite_8bit = (() => {
  // 湯呑みに住む雲の精　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
    const bob = Math.round(Math.sin(f * Math.PI / 24) * 1.2);
    const blink = f >= 34 && f <= 37;
    const y = 3 + bob;
    // もこもこの雲の精
    art(5, y, [
      ".....www......",
      "....wwwww.....",
      ".ww.wwwwwwww..",
      "wwwwwwwwwwwww.",
      "wwwwwwwwwwwwwc",
      ".wwwwwwwwwwwc.",
      "wwwwwwwwwwwwcc",
      "wPPwwwwwwwPPcc",
      ".ccwwwwwwwccc.",
      "...cccccccc..."
    ], { w: "#ffffff", c: "#a8c8f8", P: "#ff8fb0" });
    if (blink) { rect(8, y + 6, 2, 1, K); rect(13, y + 6, 2, 1, K); }
    else {
      rect(8, y + 5, 2, 2, K); rect(13, y + 5, 2, 2, K);
      px(8, y + 5, "#ffffff"); px(13, y + 5, "#ffffff");
    }
    px(11, y + 7, "#c0305c"); px(11, y + 6, K); px(12, y + 7, "#c0305c");
    // 縦長の湯呑み
    art(5, 13, [
      "KKKKKKKKKKKKKK",
      "HHHHHHHHHHHHhh",
      "TTTTTTTTTTTTtt",
      "TWTTWTTWTTWTtt",
      "WTWWTWWTWWTWGG",
      "TTTTTTTTTTTttt",
      ".TTTTTTTTTttt.",
      "..GGGGGGGGGG.."
    ], { K: K, H: "#f8ecd0", h: "#d4bc94", T: "#3c8c8c", t: "#24606c", W: "#f8ecd0", G: "#c8a878" });
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 24) % 48;
      const sx = k ? 20 : 3, sy = 10 - Math.floor(u / 7);
      const w = Math.round(Math.sin(u * Math.PI / 8) * 0.6);
      if (u < 40) { dot(sx + w, sy, "#8d96bd"); dot(sx - w, sy - 1, "#8d96bd"); }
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
return teacup_cloud_sprite_8bit;
},
function(){
const clockmaker_apprentice_8bit = (() => {
  // 拡大鏡の時計見習い　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, core) {
    for (let i = 1; i <= r; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
    dot(x, y, core || c);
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
    const lift = Math.round(Math.sin(f * Math.PI / 24));
    art(3, 3, [
      "....hhhhh.....",
      "..hhHHhhhhh...",
      ".hHHhhhhhhhh..",
      ".hhhhhsshhhhh.",
      "hhhsssssssshh.",
      "hhssssssssssh.",
      "hhssssssssssh.",
      "hhssssssssssd.",
      ".hsPssssssPsd.",
      "..sssssssssd..",
      "...ddsssssd..."
    ], { h: "#8a4a24", H: "#c87a36", s: "#ffd2a8", d: "#d68d68", P: "#ff9a94" });
    art(3, 14, [
      "....WWssWW....",
      "..VVVWWWWVVV..",
      ".VVVVvWWvVVVv.",
      ".VVVVVvvVVVVv.",
      "WVVVVVyvVVVVvW",
      "WWVVVVyvVVVVWW",
      ".vvvvvvvvvvvv."
    ], { W: "#f4f1ff", s: "#d68d68", V: "#2f8c62", v: "#17573f", y: "#ffd23c" });
    // 左目と口もと
    if (f >= 30 && f <= 32) rect(6, 9, 2, 1, K);
    else { rect(6, 8, 2, 2, K); px(6, 8, "#ffffff"); }
    px(8, 12, "#8c2448"); px(9, 12, "#8c2448"); px(10, 11, "#8c2448");
    // 右目にかけた真鍮ルーペ
    line(4, 6, 11, 7, "#5a3418");
    art(10, 6, [
      ".YYY.",
      "YwccY",
      "YcKcY",
      "YccbY",
      ".ooo."
    ], { Y: "#ffc83c", o: "#a96c14", w: "#ffffff", c: "#8fe4ff", b: "#3c9fd8", K: K });
    if (f % 24 < 3) px(12, 8, "#ffffff");
    // ピンセットと金の歯車
    line(15, 17, 17, 15, "#f4f1ff");
    rect(17, 14 + lift, 2, 2, "#ffd2a8");
    line(18, 13 + lift, 18, 11 + lift, "#c9d8f4");
    const gx = 18, gy = 9 + lift;
    rect(gx - 1, gy - 1, 3, 3, "#ffc83c");
    const teeth = Math.floor(f / 3) % 2 ? [[-2, 0], [2, 0], [0, -2], [0, 2]] : [[-2, -1], [1, -2], [2, 1], [-1, 2]];
    for (const [a, b] of teeth) px(gx + a, gy + b, "#f2a814");
    px(gx - 1, gy - 1, "#fff3a0");
    px(gx, gy, "#6a3c10");
    if (f % 24 >= 14 && f % 24 < 20) spark(19, 4 + lift, 1, "#f2a814", "#ffe45c");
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
return clockmaker_apprentice_8bit;
},
function(){
const dark_mode_moon_bar_8bit = (() => {
  // 月太陽のテーマ切替バー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
    const ease = v => v * v * (3 - 2 * v);
    const p = f < 10 ? 0 : f < 22 ? ease((f - 10) / 12) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    const night = p > 0.5;
    const bg = p < 0.3 ? "#58c4f6" : p < 0.7 ? "#5a6cc0" : "#242c66";
    const top = p < 0.3 ? "#a8e6ff" : p < 0.7 ? "#7f8cd8" : "#39468c";
    [[6, 12], [4, 16], [3, 18], [3, 18], [3, 18], [3, 18], [3, 18], [3, 18], [4, 16], [6, 12]].forEach(([x, w], j) => {
      rect(x, 7 + j, w, 1, j < 2 ? top : bg);
    });
    if (!night) {
      art(13, 11, ["..ww..", ".wwwww", "wwwwww"], { w: "#ffffff" });
    } else {
      const tw = f % 8 < 4;
      px(6, 10, "#ffffff"); px(9, 13, tw ? "#ffe45c" : "#8d96d0"); px(5, 14, tw ? "#8d96d0" : "#ffffff");
      if (tw) { px(5, 10, "#8d96d0"); px(7, 10, "#8d96d0"); px(6, 9, "#8d96d0"); px(6, 11, "#8d96d0"); }
    }
    const x = 4 + Math.round(p * 8);
    if (!night) {
      art(x, 8, [
        "..KKKK..",
        ".KyyyyK.",
        "KyHHyyyK",
        "KyHyyyyK",
        "KyyyyyoK",
        "KyyyyooK",
        ".KooooK.",
        "..KKKK.."
      ], { K: K, y: "#ffd21e", H: "#fff8b8", o: "#f28a14" });
    } else {
      art(x, 8, [
        "..KKKK..",
        ".KWMbbK.",
        "KWMbbbbK",
        "KMMbbbbK",
        "KMMmbbmK",
        "KMMMMMmK",
        ".KmmmmK.",
        "..KKKK.."
      ], { K: K, W: "#ffffff", M: "#e2eafc", m: "#9aa8d0", b: bg });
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
return dark_mode_moon_bar_8bit;
},
function(){
const sleeping_red_fox_8bit = (() => {
  // 丸まって眠る子キツネ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
    const b = Math.sin(f * Math.PI / 24) > 0.15 ? 1 : 0;
    const pal = { d: "#8a2e1a", o: "#f4782a", O: "#ffa446", e: "#ffb8a0", c: "#fff0d4", w: "#ffffff", s: "#d9b9a4", K: K };
    // 寝息でふくらむ背中
    art(9, 10 - b, [
      "....oooo....",
      "..ooOOOOoo..",
      ".oOOOOOOOoo.",
      "ooOOOOOOoooo",
      "oooOOOOooooo",
      "oooooooooood",
      "oooooooooood",
      "ooooooooooo.",
      ".oooooooooo."
    ], pal);
    art(3, 6 - b, [
      "..d.....d...",
      ".ded...ded..",
      ".deod.doed..",
      ".dooodoood.."
    ], pal);
    art(3, 10 - b, [
      ".dooooooood.",
      "dooooooooood",
      "dooooooooood",
      "doKKoooooKKd",
      "dccooooooccd",
      ".ccccKKcccd.",
      "..cccccccd.."
    ], pal);
    // 鼻先に巻いた尾
    art(3, 16, [
      "...ddddddddddddd..",
      ".wwwwwOOOOOOOOOod.",
      "wwwwwwoooooooooood",
      ".swwwdooooooooddd.",
      "..sssdddddddd....."
    ], pal);
    const z = f % 48;
    if (z < 40) {
      const zx = 16 + Math.floor(z / 14), zy = 7 - Math.floor(z / 10);
      [[0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 3]].forEach(([i, j]) => dot(zx + i, zy + j, "#5566c8"));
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
return sleeping_red_fox_8bit;
}
]);
