window.pixelBatch("7591-8bit",[
function(){
const fx_stained_glass_burst_8bit = (() => {
  // 色とりどりのステンド片が放射状に弾ける光　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const cols = [["#d81c40", "#ff8090"], ["#2458e0", "#80b0ff"], ["#f0ac10", "#fff070"], ["#18a870", "#80f0b8"]];
  const shapes = [["mm.", "mmm", ".m."], [".mm", "mmm", "m.."], [".m.", "mmm", ".mm"], ["..m", "mmm", "mm."]];
  for (let i = 0; i < 8; i++) {
    const q = (f + (i % 2) * 12) % 24;
    const r = 3.6 + q / 24 * 4.4;
    const a = i * Math.PI / 4 + 0.2;
    const x = Math.round(11 + Math.cos(a) * r), y = Math.round(11 + Math.sin(a) * r);
    const c = cols[i % 4];
    const rows = shapes[(Math.floor(f / 3) + i) % 4];
    if (q < 20) {
      art(x - 1, y - 1, rows, { m: c[0] });
      px(x, y, c[1]);
    } else {
      rect(x, y, 2, 1, c[0]); px(x, y, c[1]);
    }
  }
  const p = f % 12;
  const s = p < 6 ? 1 : 0;
  oval(11, 11, 2 + s * 0.4, 2 + s * 0.4, "#fff8b0");
  rect(10, 10, 3, 3, "#ffffff");
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    dot(11 + dx * (3 + s), 11 + dy * (3 + s), "#ffd030");
    if (s) dot(11 + dx * 3, 11 + dy * 3, "#ffffff");
  }
  [[4, 4], [18, 5], [17, 18], [5, 17]].forEach(([x, y], i) => {
    const k = (f + i * 6) % 24;
    if (k < 8) spark(x, y, "#f8b820", k > 1 && k < 6 ? 1 : 0);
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
return fx_stained_glass_burst_8bit;
},
function(){
const porcupine_quill_fan_8bit = (() => {
  // 縞模様に逆立つヤマアラシの針　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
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
  const t = f % 48;
  for (let i = 0; i < 7; i++) {
    const n = i - 3;
    const q = t - (3 - Math.abs(n)) * 4;
    const e = q < 4 ? 0 : q < 7 ? (q - 3) / 3 : q < 26 ? 1 : q < 34 ? (34 - q) / 8 : 0;
    const shake = q >= 7 && q < 18 ? (q % 2 ? 0.03 : -0.03) : 0;
    const a = n * 0.43 * (0.93 + 0.07 * e) + shake;
    const len = Math.min(16, 9 / Math.max(0.01, Math.abs(Math.sin(a)))) * (0.88 + 0.12 * e);
    for (let d = 2; d <= len; d += 0.5) {
      const tip = len - d;
      const c = tip < 2.5 ? "#fffaf0" : tip < 5.5 ? "#7c5a74" : tip < 8.5 ? "#ffe8c8" : "#7c5a74";
      px(11 + Math.sin(a) * d, 19 - Math.cos(a) * d, c);
    }
  }
  oval(11, 19, 3.6, 1.2, "#96603c");
  rect(9, 18, 4, 1, "#c89064");
  px(9, 20, "#5c3424"); px(13, 20, "#5c3424");
  if (t >= 16 && t < 26) {
    const s = t % 4 < 2 ? 0 : 1;
    dot(3 + s, 4, "#968db3"); dot(19 - s, 4, "#968db3"); dot(2 + s, 6, "#968db3"); dot(20 - s, 6, "#968db3");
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
return porcupine_quill_fan_8bit;
},
function(){
const dental_scaler_ultrasonic_8bit = (() => {
  // 水しぶきで歯石を取る超音波清掃器　12fps・48コマ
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
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const v = Math.floor(f / 1) % 2;
  art(2, 12, [".ww.ww.", "wwwwwww", "wwwwwws", "wwwwwws", ".wwwws.", ".wwsws.", ".ws.ws.", ".ws.ws.", "..s..s."], { w: "#fffdf2", s: "#c8c0dc" });
  const chip = f % 48 < 24 ? 2 : f % 48 < 36 ? 1 : 0;
  if (chip > 0) rect(6, 13, 2, 1, "#e0b038");
  if (chip > 1) rect(5, 14, 2, 1, "#c89020");
  for (let i = 0; i < 8; i++) {
    const x = 13 + i, y = 9 + i;
    const c = i < 2 ? "#78c8f0" : i === 6 ? "#78c8f0" : "#f4faff";
    px(x, y - 1, i < 2 || i === 6 ? "#c0ecff" : "#ffffff"); px(x, y, c); px(x - 1, y, c); px(x - 1, y + 1, i < 2 || i === 6 ? "#3c8cc0" : "#b4c4e0");
  }
  line(19, 17, 20, 19, "#5c6890");
  const o = v ? 1 : 0;
  line(12, 9, 10, 7, "#c8d0e0"); line(12, 8, 11, 7, "#8890ac");
  line(10, 7, 8 + o, 7, "#eef2fc");
  line(8 + o, 7, 7 + o, 9, "#c8d0e0");
  line(7 + o, 9, 7 + o, 11, "#a8b0c8");
  const q = f % 12;
  const pts = [[-1, 0], [-1, -0.8], [-0.4, -1], [0.6, -1], [-1, 0.6]];
  pts.forEach(([dx, dy], i) => {
    const r = 1.5 + ((q + i * 5) % 12) / 3;
    const x = Math.max(1, Math.round(7 + dx * r)), y = Math.round(11 + dy * r);
    dot(x, y, r < 3.5 ? "#48a8e8" : "#90d0f8");
    if (r < 3) dot(x, y - 1, "#c8ecff");
  });
  if (v) { dot(9, 11, "#48a8e8"); dot(5, 10, "#ffffff"); }
  for (const s of [0, 1]) if ((Math.floor(f / 3) + s) % 2) { dot(10 + s * 3, 4 + s, "#968db3"); dot(11 + s * 3, 3 + s, "#968db3"); }
  const k = f % 48;
  if (k >= 36 && k < 46) spark(4, 6 + 0, "#f8b820", k > 37 && k < 44 ? 1 : 0);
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
return dental_scaler_ultrasonic_8bit;
},
function(){
const animal_margay_branch_8bit = (() => {
  // 大きな瞳と長い尾で枝を渡る美しいマーゲイ猫　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const F = "#f0a030", L = "#ffc858", D = "#3c1c18", C = "#fff0cc", K = "#251728";
  rect(2, 17, 15, 2, "#8a5830"); rect(2, 17, 15, 1, "#b88448"); rect(2, 19, 15, 1, "#5c3418");
  art(2, 15, [".gG", "gGg"], { g: "#3c9838", G: "#88d848" });
  oval(11, 13, 4.4, 3.4, F);
  rect(9, 10, 5, 1, L);
  for (const [x, y] of [[12, 11], [13, 14], [10, 15]]) { rect(x, y, 2, 1, D); px(x, y + 1, "#b86818"); }
  rect(5, 15, 3, 3, C); rect(12, 15, 3, 3, C);
  px(6, 17, "#b89068"); px(13, 17, "#b89068");
  const sw = Math.sin(f * Math.PI / 24);
  const tail = [[14, 14], [15, 14], [16, 13], [17, 12], [18, 12], [18, 13], [18, 14], [18, 15], [18, 16], [18, 17], [18, 18], [18, 19]];
  tail.forEach(([x, y], i) => {
    const o = Math.round(sw * Math.max(0, i - 6) * 0.3);
    const xx = Math.min(19, x + o);
    if (i > 2) { px(xx - 1, y, K); }
    rect(xx, y, 2, 1, i === 11 || (i > 2 && i % 3 === 0) ? D : L);
  });
  const twitch = f % 48 >= 34 && f % 48 < 38 ? 1 : 0;
  art(2, 2, ["DD", "DpF", "FppF"], { D, F, p: "#f07880" });
  art(9 + twitch, 2, ["..DD", ".FpD", "FppF"], { D, F, p: "#f07880" });
  rect(3, 4, 8, 1, F); rect(2, 5, 11, 7, F); rect(3, 12, 9, 1, F); rect(4, 13, 7, 1, C);
  rect(4, 4, 2, 1, L); px(2, 5, L);
  px(5, 4, D); px(7, 4, D); px(7, 5, D); px(9, 4, D);
  px(2, 9, D); px(12, 9, D); px(2, 11, D); px(12, 11, D);
  const blink = f % 48 >= 20 && f % 48 < 23;
  for (const x of [3, 9]) {
    if (blink) { rect(x, 8, 3, 1, D); px(x + 1, 7, F); }
    else {
      rect(x, 6, 3, 3, D);
      px(x, 6, "#ffffff");
      px(x + 1, 8, "#e8b020"); px(x + 2, 8, "#e8b020");
    }
  }
  rect(5, 10, 5, 3, C); rect(4, 11, 7, 1, C);
  rect(6, 9, 3, 1, C); px(7, 10, "#e85870");
  px(7, 11, "#8c3830"); px(6, 12, "#8c3830"); px(8, 12, "#8c3830");
  const k = f % 48;
  if (k >= 6 && k < 16) spark(17, 6, "#f8b820", k > 7 && k < 14 ? 1 : 0);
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
return animal_margay_branch_8bit;
},
function(){
const food_masala_dosa_cone_8bit = (() => {
  // 黄金色にパリッと巻いた円錐形の南印ドーサ　12fps・48コマ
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
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const widths = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  widths.forEach((h, j) => {
    const y = 6 + j;
    const lean = j < 3 ? 1 : 0;
    for (let x = 11 - h + lean; x <= 11 + h + lean; x++) {
      const u = x - 11 - lean;
      let c = u < -h * 0.4 ? "#ffd050" : u > h * 0.45 ? "#b86414" : "#eca028";
      if (Math.abs(u - Math.round(j * 0.5 - 2)) < 1 && j > 3) c = "#ffe890";
      if ((x * 7 + y * 5) % 13 === 0) c = "#8c4410";
      px(x, y, c);
    }
  });
  line(12, 10, 8, 17, "#a85810");
  rect(3, 18, 17, 2, "#c8d0e4"); rect(5, 20, 13, 1, "#8890b0");
  rect(3, 18, 17, 1, "#eef2fc");
  const bowl = (x, a, b) => {
    rect(x - 1, 14, 7, 7, "#251728");
    rect(x, 15, 5, 2, a); px(x + 1, 15, b); px(x + 3, 16, b);
    rect(x, 17, 5, 2, "#b0743c"); rect(x + 1, 19, 3, 1, "#7a4820");
    rect(x, 17, 5, 1, "#e0a860");
  };
  bowl(3, "#e83828", "#ff9060");
  bowl(15, "#fffaf0", "#58a838");
  const a = f * Math.PI / 12;
  for (let k = 0; k < 4; k++) {
    if ((k - Math.floor(f / 3) + 48) % 4 === 3) continue;
    dot(12 + Math.round(Math.sin(k * 1.4 - a) * 0.9), 4 - k + 0, "#968db3");
  }
  const g = f % 48;
  if (g < 10) spark(5, 8, "#f8b820", g > 1 && g < 8 ? 1 : 0);
  if (g >= 24 && g < 34) spark(18, 9, "#f8b820", g > 25 && g < 32 ? 1 : 0);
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
return food_masala_dosa_cone_8bit;
},
function(){
const toy_sewing_machine_mini_8bit = (() => {
  // ハンドルで針が上下する子ども用ミニミシン　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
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
  const P = "#ff98bc", L = "#ffc8dc", D = "#d85888";
  rect(2, 17, 17, 4, P); rect(2, 17, 17, 1, L); rect(2, 20, 17, 1, D);
  rect(13, 8, 5, 9, P); rect(17, 8, 1, 9, D);
  rect(5, 6, 12, 1, P); rect(3, 7, 15, 4, P); rect(4, 6, 12, 1, L); rect(3, 7, 2, 2, L);
  rect(3, 11, 5, 2, P); rect(7, 11, 1, 2, D);
  rect(8, 10, 5, 1, D);
  art(8, 7, ["h.h", "hhh", ".h."], { h: "#ffffff" });
  const turn = f % 12 < 6;
  rect(9, 2, 5, 1, "#f8e0b0"); rect(9, 5, 5, 1, "#d0a870");
  rect(10, 3, 3, 2, "#e82c40");
  px(10 + Math.floor(f / 2) % 3, 3, "#ff8890");
  const dy = [0, 1, 2, 3, 2, 1][Math.floor(f / 2) % 6];
  rect(5, 13, 1, Math.min(3, 1 + dy), "#70748c");
  rect(4, 13, 3, 1, "#a8acc4");
  rect(2, 16, 10, 1, "#58c0e8");
  for (let x = 3; x < 12; x += 2) px(x + Math.floor(f / 6) % 2, 16, "#ffffff");
  oval(17, 12, 3, 3, "#ffc820");
  oval(17, 12, 1.4, 1.4, "#e89008");
  const a = f * Math.PI / 12;
  const hx = Math.round(17 + Math.cos(a) * 2.2), hy = Math.round(12 + Math.sin(a) * 2.2);
  rect(Math.min(19, hx), hy, 2, 2, "#fff6a0");
  px(Math.min(19, hx) + 1, hy + 1, "#c87000");
  rect(11, 18, 2, 2, "#ffd830"); rect(15, 18, 2, 2, "#48b8e8");
  if (turn) { dot(20, 7, "#968db3"); dot(21, 8, "#968db3"); }
  if (dy === 3) { dot(3, 15, "#f8b820"); dot(8, 14, "#f8b820"); }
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
return toy_sewing_machine_mini_8bit;
},
function(){
const gymnastics_springboard_8bit = (() => {
  // バネがしなる跳馬用の木製ロイター踏み板　12fps・48コマ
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
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const d = [0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 2, 1, -1, -2, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0][f % 24];
  rect(2, 19, 19, 2, "#b87838"); rect(2, 19, 19, 1, "#e8b060");
  const top = (x) => 16 - Math.round((x - 2) / 18 * (9 - d));
  for (const sx of [11, 17]) {
    for (let y = top(sx) + 3; y < 19; y++) {
      if ((18 - y) % 2) rect(sx - 1, y, 3, 1, "#8088a4");
      else rect(sx, y, 3, 1, "#e4ecfc");
    }
  }
  for (let x = 2; x <= 20; x++) {
    const y = top(x);
    px(x, y, "#ff6860"); px(x, y + 1, "#d82838"); px(x, y + 2, "#e0a860");
    if (x % 4 === 0) px(x, y + 1, "#ff9088");
  }
  rect(2, 17, 3, 2, "#8a5020");
  const t = f % 24;
  if (t >= 11 && t < 18) {
    const o = t < 14 ? 0 : 1;
    for (const x of [9, 13, 17]) { dot(x, top(x) - 3 - o, "#968db3"); dot(x, top(x) - 4 - o, "#968db3"); }
  }
  const k = f % 48;
  if (k >= 30 && k < 42) spark(5, 8, "#f8b820", k > 31 && k < 40 ? 1 : 0);
  dot(3 + Math.floor((f % 48) / 3), top(3 + Math.floor((f % 48) / 3)), "#ffd8d0");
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
return gymnastics_springboard_8bit;
},
function(){
const fleece_zip_pullover_8bit = (() => {
  // 胸ポケット付きの暖かいバイカラーフリース　12fps・48コマ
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
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const B = "#f4e4c4", N = "#2c4080", H = "#4c68b0";
  rect(6, 5, 11, 15, B);
  rect(4, 6, 2, 3, B); rect(17, 6, 2, 3, B);
  rect(3, 8, 3, 9, B); rect(17, 8, 3, 9, B);
  rect(2, 11, 2, 6, B); rect(19, 11, 2, 6, B);
  line(6, 9, 6, 16, "#b89c78"); line(16, 9, 16, 16, "#b89c78");
  for (let y = 6; y < 19; y++) for (let x = 2; x <= 20; x++) {
    if ((x * 3 + y * 5) % 11 === 0 && (x > 6 && x < 16 || x < 6 || x > 16) && !(x < 3 && y < 11) && !(x > 19 && y < 11)) {
      if ((x >= 6 && x <= 16) || (y >= 8 && y <= 16)) px(x, y, "#d4bc90");
      if (x >= 7 && x <= 15) px(x, y - 1, "#fffaea");
    }
  }
  rect(2, 17, 4, 2, N); rect(17, 17, 4, 2, N);
  rect(6, 19, 11, 2, N); rect(6, 19, 11, 1, H);
  rect(7, 2, 9, 4, N); rect(7, 2, 9, 1, H);
  rect(9, 3, 5, 2, "#1c2850");
  line(11, 5, 11, 9, "#8890a8"); px(11, 4, "#d8e0f0");
  const sw = Math.round(Math.sin(f * Math.PI / 12));
  px(11 + sw, 9, "#ffc820"); px(11 + sw, 10, "#e89008");
  rect(8, 12, 7, 5, "#d83040"); rect(8, 12, 7, 1, "#ff6868");
  rect(9, 13, 5, 1, "#701828");
  const s2 = Math.round(Math.sin(f * Math.PI / 12 - 1));
  px(13, 13, "#e8ecf8"); px(13 + s2, 14, "#ffd840"); px(13 + s2, 15, "#e89008");
  const k = f % 24;
  if (k < 8) spark(13 + s2, 15, "#ffffff", k > 1 && k < 6 ? 1 : 0);
  for (const [x, s] of [[3, 0], [19, 12]]) {
    const q = (f + s) % 24;
    for (let i = 0; i < 3; i++) dot(x + [0, 1, 0, -1][(i + Math.floor(q / 3)) % 4], 5 - i - Math.floor(q / 12), "#ff8840");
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
return fleece_zip_pullover_8bit;
},
function(){
const mazagran_iced_lemon_8bit = (() => {
  // 珈琲とレモンが涼やかに香るマザグラン　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const a = f * Math.PI / 24;
  for (let y = 6; y <= 20; y++) {
    const l = y > 17 ? 6 : 5, r = y > 17 ? 15 : 16;
    for (let x = l; x <= r; x++) {
      let c = y < 8 ? "#d8f4fc" : x < l + 2 ? "#e08c24" : x > r - 2 ? "#682808" : y > 16 ? "#8c3c0c" : "#b05c14";
      if (y > 18) c = y === 19 ? "#a8d8e8" : "#78b0c8";
      if (y === 8) c = "#f0b048";
      px(x, y, c);
    }
  }
  rect(5, 6, 12, 1, "#ffffff");
  const cube = (x, y) => {
    rect(x, y, 4, 4, "#f0d8a8");
    rect(x, y, 4, 1, "#ffffff"); rect(x, y, 1, 4, "#fff8e0");
    rect(x + 1, y + 1, 2, 2, "#e0ac60"); px(x + 1, y + 1, "#ffffff");
  };
  cube(7, 9 + Math.round(Math.sin(a * 2)));
  cube(11, 12 + Math.round(Math.sin(a * 2 + 2.4)));
  cube(8, 15 + Math.round(Math.sin(a * 2 + 4.2) * 0.6));
  oval(15, 6, 4, 4, "#f0b800");
  oval(15, 6, 2.9, 2.9, "#fff4a8");
  for (const [dx, dy] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
    px(15 + dx, 6 + dy, dx === 0 || dy === 0 ? "#ffd820" : "#fffbe0");
  }
  px(15, 6, "#ffffff");
  for (const [x, y, s] of [[4, 9, 0], [17, 12, 16], [4, 13, 32]]) {
    const q = (f + s) % 48;
    const yy = y + Math.floor(q / 8);
    if (q < 40) { dot(x, yy, "#58b0e8"); if (q % 16 < 8) dot(x, yy - 1, "#b8e4ff"); }
  }
  const k = f % 24;
  if (k < 8) spark(3, 4, "#48a8f0", k > 1 && k < 6 ? 1 : 0);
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
return mazagran_iced_lemon_8bit;
},
function(){
const ceramic_tulip_vase_8bit = (() => {
  // 多数の口から花を挿すオランダ青白花瓶　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const W = "#f8faff", B = "#2448b8", M = "#6890e0", D = "#b8c4e4";
  const sw = (s) => Math.round(Math.sin(f * Math.PI / 24 + s));
  const stems = [[7, 13, 4, 9, 2], [8, 12, 6, 5, 1], [11, 11, 11, 3, 0], [14, 12, 16, 5, -1], [15, 13, 18, 9, -2]];
  stems.forEach(([x0, y0, x1, y1, s]) => line(x0, y0, x1 + sw(s), y1 + 2, "#48a838"));
  stems.forEach(([x0, y0, x1, y1, s], i) => {
    const x = x1 + sw(s);
    const c = i % 2 ? ["#ffc818", "#fff080"] : ["#e82840", "#ff8088"];
    art(x - 1, y1 - 1, ["m.m", "mmm", "mmm"], { m: c[0] });
    px(x - 1, y1, c[1]); px(x - 1, y1 - 1, c[1]);
  });
  const spout = (x, y) => { rect(x, y, 2, 2, W); rect(x, y, 2, 1, B); };
  spout(5, 12); spout(8, 10); spout(10, 9); spout(13, 10); spout(16, 12);
  oval(11, 15, 6, 4, W);
  rect(7, 19, 9, 1, D);
  rect(8, 20, 7, 1, W); rect(8, 20, 7, 1, B);
  rect(7, 11, 9, 1, B);
  art(9, 13, ["..b..", ".bmb.", "bmWmb", ".bmb.", "..b.."], { b: B, m: M, W });
  art(5, 14, ["m.", "bm", "m.", ".b"], { b: B, m: M });
  art(15, 14, [".m", "mb", ".m", "b."], { b: B, m: M });
  px(7, 18, M); px(9, 18, B); px(11, 18, M); px(13, 18, B); px(15, 18, M);
  px(7, 13, "#ffffff"); px(16, 16, D); px(17, 15, D);
  const k = f % 48;
  if (k < 10) spark(7, 13, "#ffffff", k > 1 && k < 8 ? 1 : 0);
  [[2, 4, 0], [20, 3, 24]].forEach(([x, y, s]) => {
    const q = (f + s) % 48;
    if (q < 10) spark(x === 2 ? 2 : 19, y, "#f8b820", q > 1 && q < 8 ? 1 : 0);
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
return ceramic_tulip_vase_8bit;
}
]);
