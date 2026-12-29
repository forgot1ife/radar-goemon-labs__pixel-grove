window.pixelBatch("7581-8bit",[
function(){
const electric_matcha_whisk_8bit = (() => {
  // 茶筅がくるくる回る電動抹茶点て機　12fps・48コマ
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
  const rise = Math.round(1.5 - 1.5 * Math.cos(f * Math.PI / 24));
  rect(5, 11, 13, 9, "#e4f6f8");
  rect(6, 20, 11, 1, "#8cc4d8");
  rect(4, 11, 1, 8, "#a8dcea"); rect(18, 11, 1, 8, "#78b4cc");
  rect(5, 16, 13, 4, "#4c8c24");
  rect(5, 19, 13, 1, "#2e6418");
  const top = 16 - Math.min(2, rise);
  for (let x = 5; x <= 17; x++) {
    const b = (x + Math.floor(f / 4)) % 3;
    px(x, top, b === 0 ? "#e8f8a8" : "#a8d85c");
    for (let y = top + 1; y < 16; y++) px(x, y, "#8cc444");
    if (b === 1 && rise > 1) px(x, top - 1, "#d8f098");
  }
  const spin = Math.floor(f / 2) % 3;
  rect(10, 9, 3, 4, "#d8b468");
  rect(8, 13, 7, 1, "#b88c44");
  for (let i = 0; i < 3; i++) {
    const x = 8 + (i * 2 + spin) % 6;
    line(11, 13, x, 17, "#ffe0a0");
  }
  px(8, 16 + spin % 2, "#c89c50"); px(14, 17 - spin % 2, "#c89c50");
  oval(11, 5, 4, 3, "#fffaf2");
  rect(7, 6, 9, 3, "#8cc850");
  rect(14, 6, 2, 3, "#5c9a34");
  rect(8, 9, 7, 1, "#5c9a34");
  px(9, 3, "#ffffff"); px(8, 4, "#ffffff");
  rect(10, 4, 2, 1, f % 8 < 4 ? "#ff6878" : "#ffa0a8");
  if (spin !== 2) { dot(3, 3 + spin * 2, "#968db3"); dot(19, 7 - spin * 2, "#968db3"); }
  const d = f % 16;
  dot(7 - (d >> 3), 14 - (d >> 2), "#8cc444");
  dot(15 + (d >> 3), 14 - (((d + 8) % 16) >> 2), "#8cc444");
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
return electric_matcha_whisk_8bit;
},
function(){
const music_page_clip_clear_8bit = (() => {
  // 透明な幅広クリップで楽譜を挟む文具　12fps・48コマ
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
  const open = t < 8 ? 0 : t < 16 ? Math.floor((t - 6) / 4) : t < 28 ? 2 : t < 36 ? Math.floor((37 - t) / 4) : 0;
  rect(3, 9, 16, 12, "#fffdf4");
  rect(18, 10, 1, 11, "#d0c8e0");
  for (const y of [11, 16, 19]) line(4, y, 17, y, "#a49cc0");
  art(5, 13, ["..k", "..k", "kkk", "kk."], { k: "#251728" });
  art(10, 15, [".kk", ".k.", "kk.", "kk."], { k: "#251728" });
  art(14, 14, ["..k", "..k", "kkk", "kk."], { k: "#251728" });
  const y = 8 - open;
  const s = 2 - open;
  rect(8 - s, y - 4, 2, 4, "#3c88c8"); rect(13 + s, y - 4, 2, 4, "#3c88c8");
  px(8 - s, y - 4, "#c8f0ff"); px(13 + s, y - 4, "#c8f0ff");
  rect(5, y - 1, 13, 7, "#251728");
  rect(6, y, 11, 5, "#9cdcf4");
  rect(6, y, 11, 1, "#e0f8ff");
  rect(6, y + 4, 11, 1, "#4890c4");
  rect(6, y + 2, 11, 1, "#70b8e0");
  rect(9, y - 1, 5, 1, "#5ca8d8");
  const g = (t % 24) - 4;
  for (let j = 1; j < 4; j++) {
    for (const i of [g - j + 2, g - j + 5]) if (i >= 0 && i < 11) px(6 + i, y + j, "#ffffff");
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
return music_page_clip_clear_8bit;
},
function(){
const butler_tray_table_8bit = (() => {
  // 取っ手盆が外せる優雅な執事トレイ台　12fps・48コマ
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
  const t = f % 48;
  const lift = t < 8 ? 0 : t < 12 ? 1 : t < 30 ? 2 : t < 34 ? 1 : 0;
  const wood = "#8a3f20";
  for (const s of [0, 1]) {
    line(4, 13, 17, 20, "#612a18"); line(5, 13, 18, 20, "#a85428");
    line(18, 13, 5, 20, "#612a18"); line(17, 13, 4, 20, "#c8702c");
  }
  rect(4, 12, 15, 1, "#612a18");
  px(11, 16, "#ffd458"); px(11, 17, "#e0a030");
  const y = 8 - lift;
  rect(4, y, 15, 2, "#d8843c");
  rect(2, y - 1, 3, 4, wood); rect(18, y - 1, 3, 4, wood);
  px(3, y, "#251728"); px(19, y, "#251728");
  rect(2, y - 1, 3, 1, "#f4b260"); rect(18, y - 1, 3, 1, "#f4b260");
  rect(5, y + 2, 13, 2, wood);
  rect(5, y + 2, 13, 1, "#c8702c");
  art(7, y - 4, ["wwww.", "wbbwww", "wwww.w", ".ss..."], { w: "#fffefa", b: "#4a90d8", s: "#b8b4d8" });
  art(14, y - 3, ["prp", "rrr", ".g."], { r: "#e8485c", p: "#ff90a0", g: "#48a848" });
  if (t >= 34 && t < 40) { dot(2, y + 6, "#968db3"); dot(3, y + 7, "#968db3"); dot(20, y + 6, "#968db3"); dot(19, y + 7, "#968db3"); }
  if (lift === 2 && t % 12 < 6) spark(20, 3, "#ffc820", 1);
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
return butler_tray_table_8bit;
},
function(){
const cable_tester_rj45_8bit = (() => {
  // 緑ランプが順に流れるLANケーブル検査器　12fps・48コマ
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
  const step = Math.floor(f / 6) % 8;
  for (const [x, w] of [[3, 8], [14, 6]]) {
    rect(x, 4, w, 17, "#56586c");
    rect(x, 4, w, 1, "#8c90a8");
    rect(x, 4, 1, 17, "#767a92");
    rect(x + w - 1, 5, 1, 16, "#3c3c50");
  }
  rect(5, 2, 4, 2, "#c8e4f0"); rect(15, 2, 4, 2, "#c8e4f0");
  px(6, 2, "#ffc838"); px(7, 2, "#ffc838"); px(16, 2, "#ffc838"); px(17, 2, "#ffc838");
  line(10, 2, 13, 2, "#3888e8");
  for (let i = 0; i < 8; i++) {
    const y = 5 + i * 2;
    const c = i === step ? "#58ff68" : i === (step + 7) % 8 ? "#28a848" : "#1c3c30";
    for (const x of [5, 16]) {
      rect(x, y, 2, 1, c);
      if (i === step) { px(x, y, "#e0ffd8"); dot(x - 1, y, "#58ff68"); dot(x + 2, y, "#58ff68"); }
    }
    px(8, y, "#b8bcd0");
  }
  rect(9, 18, 1, 2, "#f0b030");
  px(18, 19, f % 24 < 12 ? "#ff5850" : "#8c2830");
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
return cable_tester_rj45_8bit;
},
function(){
const polarizing_sugar_tube_8bit = (() => {
  // 砂糖水で偏光の色が変わる旋光性実験管　12fps・48コマ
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
  const ramp = [["#2858d8", "#68a0ff"], ["#1c90d0", "#60d0f0"], ["#18a890", "#60e0c0"], ["#48b038", "#a0e870"], ["#a8c020", "#e8f468"], ["#f0a818", "#ffe458"]];
  const k = Math.round((1 - Math.cos(f * Math.PI / 24)) * 2.5);
  const [base, light] = ramp[k];
  rect(2, 6, 2, 12, "#5c6078"); rect(2, 7, 1, 10, "#a8acc4");
  rect(2, 18, 3, 3, "#3c3c50");
  rect(4, 9, 9, 7, base);
  rect(4, 9, 9, 1, "#e8f8ff");
  rect(4, 15, 9, 1, "#a8d4e4");
  rect(4, 11, 9, 2, light);
  for (let i = 0; i < 2; i++) px(5 + (Math.floor(f / 3) + i * 4) % 8, 13 - i * 3, "#ffffff");
  rect(6, 16, 2, 3, "#8a5a30"); rect(5, 19, 8, 2, "#b07838");
  oval(15, 12, 5, 6.4, "#a8acc4");
  oval(15.6, 12.6, 4.4, 5.8, "#70748c");
  oval(15, 12, 4.2, 5.6, "#c8d0e0");
  oval(15, 12, 3.4, 4.8, base);
  oval(14.5, 11, 1.8, 2.8, light);
  px(13, 9, "#ffffff"); px(14, 8, "#ffffff");
  rect(14, 19, 3, 1, "#3c3c50"); rect(12, 20, 7, 1, "#5c6078");
  const a = f * Math.PI / 24 - Math.PI / 2;
  for (const [off, c] of [[0, "#ff5050"], [Math.PI, "#e8ecf8"]]) {
    const x = Math.round(15 + Math.cos(a + off) * 4.3), y = Math.round(12 + Math.sin(a + off) * 5.6);
    rect(Math.min(x, 19), y, 2, 2, c);
  }
  for (const [x, y] of [[9, 5], [7, 6], [11, 4]]) if ((f + x * 3) % 16 < 10) dot(x, y, light);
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
return polarizing_sugar_tube_8bit;
},
function(){
const person_ship_in_bottle_maker_8bit = (() => {
  // 細いピンセットで瓶に帆船を組む老船大工　12fps・48コマ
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
  const t = f % 48;
  const p = t < 8 ? 0 : t < 22 ? (t - 8) / 14 : t < 36 ? 1 : (48 - t) / 12;
  rect(3, 12, 6, 8, "#3c6c9c");
  rect(3, 12, 2, 8, "#5890c0");
  rect(5, 14, 3, 6, "#b0743c");
  oval(6, 7, 4, 4, "#ffd0a8");
  rect(3, 2, 6, 2, "#e8e8f4"); rect(2, 3, 2, 5, "#e8e8f4");
  px(10, 8, "#f0a888");
  art(4, 6, ["kkk.kkk", "kwkkkwk", "kkk.kkk"], { k: "#4a3850", w: "#8cd8f0" });
  art(4, 9, [".WWWWWW", "WWWmmWW", "WWWWWW.", ".WWWW..", "..WW..."], { W: "#f8f8ff", m: "#c06868" });
  rect(10, 11, 10, 8, "#b8e4ec");
  rect(9, 12, 1, 6, "#b8e4ec");
  rect(11, 11, 8, 1, "#ecfcff");
  rect(20, 12, 1, 6, "#78b4c8");
  rect(8, 14, 2, 3, "#8ccce0");
  rect(11, 17, 9, 2, "#3c8cc8");
  for (let x = 11; x < 20; x++) if ((x + Math.floor(f / 6)) % 4 === 0) px(x, 17, "#b8e8ff");
  rect(13, 16, 6, 1, "#c06828"); rect(14, 17, 4, 1, "#804018");
  const ang = p * Math.PI / 2;
  const mx = 16 + Math.round(-Math.cos(ang) * 3), my = 16 - Math.round(Math.sin(ang) * 4);
  line(16, 15, mx, Math.min(15, my), "#804018");
  if (p > 0.5) {
    art(13, 12 + (p < 0.85 ? 1 : 0), ["..w.ww", ".ww.ww", "www.ww"], { w: "#ffffff" });
    px(16, 11, "#e83848"); px(17, 11, "#e83848");
  } else {
    line(mx, Math.min(15, my), 15, 15, "#ffffff");
    line(mx + 1, Math.min(15, my), 16, 15, "#ffffff");
  }
  const pull = Math.round(p * 2);
  line(8, 15, 13 - pull, 15, "#70748c");
  rect(7, 15, 2, 2, "#ffc898");
  rect(2, 20, 19, 1, "#8a5024");
  rect(12, 19, 2, 1, "#8a5024"); rect(17, 19, 2, 1, "#8a5024");
  if (t >= 22 && t < 32) spark(19, 8, "#ffc820", t > 24 && t < 29 ? 1 : 0);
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
return person_ship_in_bottle_maker_8bit;
},
function(){
const egg_separator_chick_8bit = (() => {
  // 卵黄だけを残す可愛いひよこ型の白身分け器　12fps・48コマ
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
  const t = f % 48;
  const lean = t >= 10 && t < 36 ? -1 : 0;
  const Y = "#ffd030", L = "#fff080", D = "#e89c18";
  const rows = [[8, 18], [7, 19], [7, 20], [7, 20], [7, 20], [7, 20], [8, 19], [9, 18]];
  rows.forEach(([l, r], j) => {
    const o = j < 3 ? lean : 0;
    for (let x = l; x <= r; x++) px(x + o, 11 + j, x > r - 3 || j > 5 ? D : x < l + 2 ? L : Y);
  });
  rect(10, 19, 3, 2, "#f07828"); rect(15, 19, 3, 2, "#f07828");
  rect(8 + lean, 9, 11, 2, "#fff4c0");
  oval(13 + lean, 7, 3.6, 3, "#ff9c18");
  rect(11 + lean, 5, 2, 2, "#ffe080");
  px(15 + lean, 8, "#e86810"); px(14 + lean, 9, "#e86810");
  rect(8 + lean, 10, 11, 1, D);
  for (const x of [9, 14]) {
    rect(x + lean, 12, 2, 2, "#251728"); px(x + lean, 12, "#ffffff");
    px(x + lean + (x < 11 ? 0 : 2), 15, "#ff8878");
  }
  px(18, 14, D); px(17, 15, D); px(18, 16, D);
  art(4 + lean, 13, ["..ooo", "ooooo", ".kkkk", "..ooo"], { o: "#f87820", k: "#8c2838" });
  const x = 4 + lean, q = t % 24;
  const len = 2 + Math.min(2, Math.floor(q / 6));
  rect(x, 15, 2, len, "#d8f0fc");
  px(x, 15, "#ffffff"); px(x, 16, "#ffffff");
  if (q >= 14 && q < 20) rect(x, 16 + len + Math.floor((q - 14) / 3), 1, 1, "#d8f0fc");
  rect(2, 20, 6, 1, "#d8f0fc");
  px(q < 12 ? 3 : 4, 20, "#ffffff");
  if (t % 24 < 8) spark(19, 5, "#ffc820", t % 24 > 1 && t % 24 < 6 ? 1 : 0);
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
return egg_separator_chick_8bit;
},
function(){
const cast_iron_tree_grate_8bit = (() => {
  // 街路樹の根元を囲む装飾模様の鉄格子枠　12fps・48コマ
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
  const sway = Math.sin(f * Math.PI / 24);
  oval(11, 16, 9, 4.4, "#3c3a50");
  for (let y = 12; y <= 20; y++) for (let x = 2; x <= 20; x++) {
    const u = (x - 11) / 9.3, v = (y - 16) / 4.7, d = Math.hypot(u, v), a = Math.atan2(v, u);
    if (d > 1) continue;
    if (d > 0.82) px(x, y, v < -0.3 ? "#8886a4" : "#5c5a74");
    else if (d < 0.34) px(x, y, "#6a3c1c");
    else if (d < 0.48) px(x, y, "#8886a4");
    else if (Math.cos(a * 8 + d * 5) > 0.1) px(x, y, "#181020");
    const sx = 11 + Math.round(Math.cos(f * Math.PI / 24) * 4);
    if (d > 0.34 && d <= 1 && (Math.abs(x - sx - 2) + Math.abs(y - 18) < 2 || Math.abs(x - 22 + sx) + Math.abs(y - 14) < 2)) px(x, y, "#f0d878");
  }
  rect(10, 9, 2, 8, "#96602c"); rect(12, 9, 1, 8, "#5c3414");
  line(11, 11, 8, 8, "#96602c"); line(11, 10, 15, 7, "#5c3414");
  const s = Math.round(sway);
  const leaf = (x, y, rx, ry) => {
    oval(x, y, rx, ry, "#3c9438");
    oval(x - 1, y - 0.6, rx - 1.3, ry - 1, "#70c848");
    px(x - 2, y - 1, "#c0f070");
  };
  leaf(7 + s, 7, 3.4, 2.6);
  leaf(16 + s, 6, 3.4, 2.6);
  leaf(11 + s, 5, 4, 3);
  px(10 - s, 7, "#c0f070"); px(13 + s, 3, "#c0f070"); px(17 + s, 7, "#1c6428"); px(12 + s, 6, "#1c6428");
  const q = f % 48;
  if (q < 24) { const x = 17 - Math.floor(q / 8), y = 9 + Math.floor(q / 4); dot(x, y, "#70c848"); dot(x + 1, y, "#3c9438"); }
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
return cast_iron_tree_grate_8bit;
},
function(){
const pingo_ice_mound_8bit = (() => {
  // 凍土の下に氷塊が隆起するツンドラ小山　12fps・48コマ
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
  const hw = [2, 4, 5, 6, 7, 7, 8, 8, 9, 9, 9, 9];
  hw.forEach((h, j) => {
    const y = 7 + j;
    for (let x = 11 - h; x <= 11 + h; x++) {
      const skin = j < 2 || x <= 11 - h + 1 || x >= 11 + h - 1;
      let c = y > 16 ? ((x * 5 + y * 3) % 7 === 0 ? "#a8d8f0" : "#5c3c30") : "#8a5c3c";
      if (skin && y < 17) c = (x + y) % 3 ? "#8c7c30" : "#b0a048";
      px(x, y, c);
    }
  });
  for (let y = 10; y <= 17; y++) for (let x = 5; x <= 17; x++) {
    const d = Math.hypot((x - 11) / 6, (y - 14) / 3.9);
    if (d > 1) continue;
    let c = d > 0.8 ? "#2870b8" : x + y * 0.6 < 18 ? "#a0e8ff" : x + y * 0.6 > 23 ? "#3c94d8" : "#60c4f0";
    const g = (f % 48) * 0.7 - 4;
    if (d <= 0.8 && Math.abs((x - 5) - (y - 10) * 0.6 - g + 4) < 0.8) c = "#eaffff";
    px(x, y, c);
  }
  line(9, 12, 11, 15, "#d8f8ff"); line(11, 15, 14, 15, "#2870b8");
  rect(9, 7, 5, 1, "#ffffff"); rect(7, 8, 9, 1, "#ffffff");
  px(6, 9, "#ffffff"); px(7, 9, "#d8e4ff"); px(10, 9, "#ffffff"); px(11, 9, "#d8e4ff"); px(14, 9, "#ffffff"); px(16, 9, "#d8e4ff"); px(5, 10, "#d8e4ff");
  rect(9, 6, 4, 1, "#ffffff");
  [[5, 0, 0], [16, 1, 16], [9, 0, 32], [19, 3, 8], [3, 4, 24]].forEach(([x, y, s]) => {
    const q = (f + s) % 48;
    const sy = 2 + y + Math.floor(q / 16);
    const sx = x + Math.round(Math.sin(q * Math.PI / 12));
    if (q < 40) dot(sx, sy, "#7890d0");
  });
  const k = f % 24;
  if (k < 8) spark(8, 12, "#ffffff", k > 1 && k < 6 ? 1 : 0);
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
return pingo_ice_mound_8bit;
},
function(){
const bg_stained_glass_cloister_8bit = (() => {
  // 色光が石床に落ちる修道院のアーチ回廊　12fps・48コマ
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
  rect(2, 3, 19, 11, "#9890a8");
  rect(4, 2, 15, 1, "#b8b0c4");
  for (let y = 4; y < 14; y += 3) for (let x = 2 + (y % 2) * 2; x <= 20; x += 4) px(x, y, "#746c88");
  const cols = [["#e02c48", "#ff7888"], ["#2860e0", "#70a8ff"], ["#f0b018", "#ffe868"]];
  const pulse = Math.floor(f / 8);
  [3, 9, 15].forEach((x, i) => {
    rect(x, 6, 5, 8, "#3a2c48");
    rect(x + 1, 5, 3, 1, "#3a2c48"); px(x + 2, 4, "#3a2c48");
    px(x + 2, 5, cols[(i + 1) % 3][1]);
    for (let y = 6; y < 13; y++) for (let k = 1; k < 4; k++) {
      if (k === 2 && y > 9) continue;
      const c = cols[(i + (y > 9 ? 2 : y > 7 ? 1 : 0)) % 3];
      px(x + k, y, c[(k + y + pulse) % 4 === 0 ? 1 : 0]);
    }
    rect(x + 2, 10, 1, 3, "#3a2c48");
  });
  rect(2, 13, 19, 1, "#5c546c");
  for (const x of [2, 8, 14, 20]) { rect(x, 7, 1, 7, "#d0c8d8"); px(x, 7, "#f4f0fa"); px(x, 13, "#f4f0fa"); }
  rect(2, 14, 19, 7, "#b4a8b8");
  rect(2, 17, 19, 1, "#8c8098");
  for (const x of [5, 11, 17]) rect(x, 14, 1, 3, "#8c8098");
  for (const x of [8, 14]) rect(x, 18, 1, 3, "#8c8098");
  const sway = Math.round(Math.sin(f * Math.PI / 24));
  [4, 10, 16].forEach((x, i) => {
    for (let j = 0; j < 6; j++) {
      const w = j > 3 ? 3 : 2;
      for (let k = 0; k < w; k++) {
        const xx = x - Math.floor(j / 2) + k + (j > 2 ? sway : 0);
        const hot = Math.sin((f - i * 16 - j * 3) * Math.PI / 24) > 0.45;
        px(Math.max(2, Math.min(20, xx)), 15 + j, cols[i][hot ? 1 : 0]);
      }
    }
  });
  [[7, 15, 0], [13, 12, 16], [18, 17, 32]].forEach(([x, y, s]) => {
    const q = (f + s) % 48;
    if (q < 24) dot(x, y - Math.floor(q / 5), "#fffbe0");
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
return bg_stained_glass_cloister_8bit;
}
]);
