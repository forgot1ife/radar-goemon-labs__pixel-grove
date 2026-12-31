window.pixelBatch("8481-8bit",[
function(){
const glass_pickle_press_jar_8bit = (() => {
  // ねじ式ガラス漬物器　12fps・32コマ
  const S = 24, N = 32, TAU = Math.PI * 2;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const turn = Math.floor(f / 2) % 4;
    rect(5, 9, 14, 12, "#d4f2fc");
    const sway = Math.round(Math.sin(f / N * TAU));
    rect(5, 13, 14, 7, "#c4e89c");
    for (let x = 5; x < 19; x++) px(x, 13 + ((x + Math.floor(f / 4)) % 6 < 3 ? 0 : sway > 0 ? 1 : 0), "#eefcd0");
    const veg = (x, y, a, b, c) => { rect(x + 1, y, 2, 3, a); rect(x, y + 1, 4, 1, a); rect(x + 1, y + 1, 2, 1, b); px(x + 1, y, c); };
    veg(6, 14, "#2c8834", "#d8f4a0", "#60c048");
    veg(14, 14, "#2c8834", "#d8f4a0", "#60c048");
    veg(10, 15, "#f06c18", "#ffc050", "#ff9830");
    line(6, 19, 9, 18, "#48a838");
    line(13, 19, 17, 18, "#f07820");
    px(7, 19, "#2c7830"); px(15, 19, "#b84c10");
    rect(6, 11, 12, 2, "#48b84c"); rect(6, 11, 12, 1, "#90e880");
    rect(4, 8, 16, 2, "#48b84c"); rect(4, 8, 16, 1, "#a0f088");
    rect(11, 5, 2, 7, "#70cc60");
    for (let y = 5; y < 12; y++) if ((y + turn) % 2 === 0) px(12, y, "#247830");
    rect(7, 2, 10, 3, "#58c850");
    rect(7, 2, 10, 1, "#b8ff9c");
    for (let x = 7; x < 17; x++) if ((x + turn) % 4 === 0) rect(x, 3, 1, 2, "#247830");
    rect(5, 20, 14, 1, "#98cce4");
    rect(6, 14, 1, 1, "#ffffff"); rect(17, 10, 1, 3, "#ffffff"); px(17, 17, "#ffffff");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return glass_pickle_press_jar_8bit;
},
function(){
const fx_constellation_link_8bit = (() => {
  // 金の光線で結ばれる星座　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const st = [[4, 4], [8, 7], [11, 11], [13, 14], [13, 19], [19, 18], [19, 12]];
    const seg = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
    let tip = null;
    seg.forEach(([a, b], k) => {
      const t = Math.min(1, (f - k * 5) / 5);
      if (t <= 0) return;
      const [x0, y0] = st[a], [x1, y1] = st[b];
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      line(x0, y0, x, y, f >= 36 && f % 4 < 2 ? "#fff080" : "#f0b018");
      if (t < 1) tip = [Math.round(x), Math.round(y)];
    });
    const flash = f >= 36 && f < 45;
    st.forEach(([x, y], k) => {
      const tw = (f + k * 7) % 16 < 4;
      px(x, y, "#ffffff");
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => px(x + a, y + b, flash || tw ? "#ffffff" : "#a8dcff"));
      if (flash) [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([a, b]) => px(x + a, y + b, "#ffe870"));
    });
    if (tip) { px(tip[0], tip[1], "#ffffff"); px(tip[0] + 1, tip[1], "#fff8b0"); }
    [[18, 4, 0], [5, 16, 16], [14, 5, 32]].forEach(([x, y, p]) => {
      if ((f + p) % 24 < 12) dot(x, y, "#6890d8");
    });
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return fx_constellation_link_8bit;
},
function(){
const norway_hardanger_fiddle_8bit = (() => {
  // 螺鈿のハルダンゲルフィドル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const rows = [[9, 14], [8, 15], [7, 16], [8, 15], [9, 14], [8, 15], [7, 16], [6, 17], [6, 17], [7, 16], [9, 14]];
    rows.forEach(([a, b], j) => {
      rect(a, 10 + j, b - a + 1, 1, "#e8901c");
      px(a, 10 + j, "#ffc848"); px(a + 1, 10 + j, "#f8ac30"); px(b, 10 + j, "#a85410");
    });
    rect(11, 6, 2, 11, "#3c1c24");
    rect(11, 6, 1, 11, "#f4ecd8");
    rect(10, 17, 4, 1, "#f8e8c0");
    rect(11, 18, 2, 3, "#3c1c24");
    art(8, 2, [".M.MM.M.", ".MYYYYM.", ".YkYYkY.", "..YwwY..", "...YY..."], { M: "#c87818", Y: "#ffd050", k: "#251728", w: "#fff4d8" });
    px(9, 7, "#3c1c24"); px(14, 7, "#3c1c24"); px(9, 9, "#3c1c24"); px(14, 9, "#3c1c24");
    px(9, 16, "#4c1c20"); px(8, 17, "#4c1c20"); px(14, 16, "#4c1c20"); px(15, 17, "#4c1c20");
    px(8, 12, "#4c1c20"); px(15, 12, "#4c1c20");
    const pearl = ["#ffffff", "#a8f0ff", "#ffc0f0", "#d0ffb0"];
    [[9, 11], [14, 11], [8, 18], [15, 18], [9, 19], [14, 19]].forEach(([x, y], k) => px(x, y, pearl[(Math.floor(f / 4) + k) % 4]));
    const bx = Math.round(Math.sin(f / N * TAU * 2) * 1);
    line(4 + bx, 17, 19 + bx, 13, "#7c2418");
    rect(3 + bx, 16, 2, 2, "#3c1c24");
    px(19 + bx, 12, "#fff8e8");
    const nt = (f % 24);
    if (nt < 16) { const y = 9 - Math.floor(nt / 3); dot(19, y, "#7858c8"); dot(19, y - 1, "#7858c8"); dot(19, y - 2, "#7858c8"); dot(20, y - 2, "#7858c8"); dot(18, y, "#7858c8"); }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return norway_hardanger_fiddle_8bit;
},
function(){
const ski_slalom_hinged_gate_8bit = (() => {
  // 倒れて弾むスラローム旗門　12fps・36コマ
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const keys = [[0, 0], [6, 0], [15, 48], [19, 48], [23, -8], [26, 7], [29, -4], [32, 2], [36, 0]];
    let a = 0;
    for (let k = 1; k < keys.length; k++) {
      const [t0, v0] = keys[k - 1], [t1, v1] = keys[k];
      if (f >= t0 && f < t1) a = v0 + (v1 - v0) * (f - t0) / (t1 - t0);
    }
    const r = a * Math.PI / 180, ux = Math.sin(r), uy = -Math.cos(r);
    const bx = 10, by = 18;
    ell(11.5, 20, 8.5, 1.6, "#e8f4ff");
    rect(6, 21, 12, 1, "#a8c8f0");
    for (let s = 4; s <= 14; s += 0.5) {
      const x = bx + ux * s, y = by + uy * s;
      px(x, y, "#e82838"); px(x + 1, y, "#a81830");
    }
    for (let s = 9; s <= 14; s += 0.5) for (let w = 1; w <= 5; w += 0.5) {
      const x = bx + ux * s + uy * w, y = by + uy * s - ux * w;
      px(x, y, s >= 13.5 ? "#ff8880" : s >= 11 && s < 12 ? "#ffffff" : "#f03440");
    }
    px(bx + ux * 15, by + uy * 15, "#ffd040");
    for (let s = 0; s <= 3; s++) {
      const x = bx + ux * s, y = by + uy * s;
      px(x - 1, y, s % 2 ? "#5c6884" : "#d0dcec"); px(x, y, s % 2 ? "#5c6884" : "#d0dcec");
      px(x + 1, y, s % 2 ? "#5c6884" : "#b0bcd4"); px(x + 2, y, s % 2 ? "#3c4460" : "#8894b0");
    }
    rect(8, 19, 7, 2, "#48506c");
    rect(8, 19, 7, 1, "#8894b0");
    if (f >= 19 && f < 27) { const d = f - 19; dot(6 - Math.floor(d / 3), 18 - Math.floor(d / 3), "#68a8e8"); dot(16 + Math.floor(d / 3), 18 - Math.floor(d / 3), "#68a8e8"); }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return ski_slalom_hinged_gate_8bit;
},
function(){
const australian_cork_hat_8bit = (() => {
  // コルク栓の下がる荒野帽　12fps・32コマ
  const S = 24, N = 32, TAU = Math.PI * 2;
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    [4, 6, 8, 10, 12, 14, 16, 18].forEach((x, i) => {
      const long = i % 2;
      const d = Math.round(Math.sin(f / N * TAU + i * 0.9));
      const top = long ? 18 : 14;
      for (let y = 13; y < top; y++) dot(x + (y > top - 3 ? d : 0), y, "#a87850");
      rect(x + d, top, 2, 3, "#f0b870");
      rect(x + d, top, 1, 2, "#ffdca0");
      rect(x + d, top + 2, 2, 1, "#a86c38");
    });
    ell(11.5, 10.5, 9, 2.1, "#a8602c");
    rect(5, 9, 14, 1, "#d08848");
    rect(4, 12, 16, 1, "#6c3418");
    ell(11.5, 6.5, 5.6, 4.2, "#b86c30");
    rect(7, 8, 10, 2, "#4c2418");
    rect(13, 8, 2, 2, "#f0c030"); px(13, 8, "#fff090");
    px(11, 3, "#7c3c1c"); px(12, 3, "#7c3c1c"); px(12, 4, "#7c3c1c");
    px(8, 4, "#f0b068"); px(9, 3, "#f0b068"); px(8, 5, "#e09850"); px(7, 6, "#e09850");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return australian_cork_hat_8bit;
},
function(){
const argentine_terere_guampa_8bit = (() => {
  // 角杯の冷たいテレレ　12fps・48コマ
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
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    art(4, 10, [
      "SSSSSSSSSSSSSSS",
      "sHHOOOOOOOOOOds",
      ".HHOOOOOOOOOdd.",
      ".SSSSSSSSSSSSs.",
      "..HOOOOOOOOdd..",
      "..HOOOOOOOdd...",
      "bHOOOOOOOdd....",
      "bbOOOOOddd.....",
      "bbbbbddd......."
    ], { S: "#eef4fc", s: "#8c9cbc", H: "#ffd088", O: "#d8842c", d: "#8c4418", b: "#4c2420" });
    rect(5, 8, 13, 2, "#4c9830");
    [[6, 8], [9, 9], [13, 8], [16, 9], [11, 8]].forEach(([x, y]) => px(x, y, "#a0d840"));
    const ice = (x, y) => { rect(x, y, 4, 4, "#a8e0ff"); rect(x, y, 3, 1, "#ffffff"); rect(x, y, 1, 3, "#ffffff"); rect(x + 1, y + 3, 3, 1, "#58a8e0"); rect(x + 3, y + 1, 1, 3, "#58a8e0"); };
    ice(6, 5);
    ice(10, 6);
    line(14, 9, 19, 4, "#c0cce0");
    line(15, 9, 20, 4, "#707c9c");
    rect(18, 2, 3, 2, "#f4f8ff");
    const g = f % 24;
    if (g < 8) { const x = g < 4 ? 7 : 11, y = g < 4 ? 6 : 7; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => dot(x + a, y + b, "#ffffff")); }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x = [3, 5, 14][k] + Math.round(Math.sin(t / 6)), y = 8 - Math.floor(t / 8);
      if (t < 40) { dot(x, y, "#78b4e0"); dot(x + 1, y - 1, "#a8d4f4"); }
    }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return argentine_terere_guampa_8bit;
},
function(){
const wooden_stacking_cactus_8bit = (() => {
  // サボテン積み木のバランス玩具　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    const lean = Math.sin(f / N * TAU);
    const off = (y) => Math.round(lean * Math.max(0, 16 - y) / 9);
    for (let y = 5; y <= 17; y++) {
      const d = off(y);
      rect(10 + d, y, 4, 1, "#38a848");
      px(10 + d, y, "#80e070"); px(13 + d, y, "#1c7038");
    }
    const branch = (x, y, side, c, l, s) => {
      const d = off(y);
      const bx = x + d;
      rect(bx, y, 5, 3, c);
      const ux = side < 0 ? bx : bx + 2;
      rect(ux, y - 3, 3, 3, c);
      px(ux + 1, y - 4, c);
      rect(ux, y - 3, 1, 5, l);
      rect(bx + 1, y + 2, 4, 1, s);
      px(side < 0 ? bx + 4 : bx, y + 1, "#f8d898");
    };
    branch(5, 12, -1, "#f06898", "#ffb0c8", "#b83868");
    branch(14, 10, 1, "#f88820", "#ffc460", "#b85410");
    branch(5, 6, -1, "#c8c828", "#f4f470", "#88901c");
    const td = off(3);
    rect(11 + td, 3, 2, 3, "#38a848");
    art(10 + td, 2, [".PP.", "PYYP", ".PP."], { P: "#f04878", Y: "#ffe048" });
    ell(11.5, 17, 5.5, 1.2, "#8c4c20");
    rect(6, 18, 12, 1, "#f0b460");
    rect(7, 19, 10, 2, "#d08838");
    rect(8, 20, 8, 1, "#a05c24");
    rect(7, 19, 2, 2, "#f0b460"); rect(15, 19, 2, 2, "#a05c24");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return wooden_stacking_cactus_8bit;
},
function(){
const ceramic_sleeping_fox_bookend_8bit = (() => {
  // 眠る白磁の狐ブックエンド　12fps・48コマ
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
  function at(x, y) {
    return x >= 0 && y >= 0 && x < S && y < S ? g[y * S + x] : "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    const W = "#f4f7ff", Sd = "#b8c4e4", Dk = "#8490bc";
    rect(3, 4, 3, 17, W);
    rect(5, 5, 1, 14, Sd);
    rect(3, 19, 18, 2, W);
    rect(4, 20, 17, 1, Sd);
    ell(13, 14.5, 7.3, 4.6, W);
    ell(16, 14, 4.2, 4.2, W);
    line(13, 11, 18, 11, "#ffffff");
    art(6, 8, ["W.....W", "WW...WW", "WPWWWPW"], { W: W, P: "#f8a0b8" });
    ell(9.5, 13.5, 3.8, 3.2, W);
    px(6, 16, Sd); px(7, 17, Sd); px(8, 17, Sd); px(9, 17, Sd); px(10, 17, Sd); px(11, 16, Sd); px(12, 15, Sd); px(13, 14, Sd); px(13, 13, Sd); px(13, 12, Sd);
    line(7, 13, 8, 14, "#3c3458"); px(9, 13, "#3c3458");
    line(11, 13, 12, 13, "#3c3458");
    px(9, 16, "#3c3458");
    px(7, 15, "#ffb8c8"); px(12, 15, "#ffb8c8");
    line(11, 18, 18, 18, Sd);
    line(12, 16, 18, 15, W);
    px(11, 17, "#ffffff"); px(12, 17, "#ffffff");
    line(13, 17, 18, 17, W);
    line(13, 18, 17, 18, Dk);
    px(19, 14, Sd); px(19, 15, Sd); px(18, 16, Sd); px(17, 16, Sd); px(16, 16, Sd); px(15, 16, Sd);
    const gx = f * 1 - 8;
    for (let y = 4; y <= 20; y++) for (let i = 0; i < 2; i++) {
      const x = gx + i + Math.floor((20 - y) / 2);
      const c = at(x, y);
      if (c === W || c === Sd) px(x, y, i ? "#bfeeff" : "#ffffff");
    }
    const z = f % 24;
    if (z < 18) { const y = 7 - Math.floor(z / 6); [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([a, b]) => dot(16 + a, y + b - 2, "#5868c0")); }
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return ceramic_sleeping_fox_bookend_8bit;
},
function(){
const raw_millefiori_glass_cane_8bit = (() => {
  // 花模様のガラス棒　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(f) {
    for (let t = 7; t >= 1; t--) ell(13.5 - t * 0.9, 13.5 - t * 0.9, 6.6, 6.6, "#2868d0");
    line(3, 9, 9, 3, "#88d0ff");
    line(4, 9, 9, 4, "#58a8f8");
    line(5, 15, 9, 19, "#14387c");
    ell(14, 14, 6.6, 6.6, "#58b0f8");
    ell(14, 14, 5.4, 5.4, "#fff8e8");
    const rot = f / N * TAU / 2;
    for (let y = 9; y <= 19; y++) for (let x = 9; x <= 19; x++) {
      const dx = x - 14, dy = y - 14, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 4.6) continue;
      const q = Math.cos((Math.atan2(dy, dx) - rot) * 4);
      let c = "#fff8e8";
      if (d < 0.8) c = "#e82838";
      else if (d < 1.8) c = "#ffd020";
      else if (d < 3.5) c = q > -0.2 ? "#e82838" : "#fff8e8";
      else c = q < -0.2 ? "#ffb818" : "#2858b8";
      px(x, y, c);
    }
    const g = f % 24;
    if (g < 10) { const x = 4 + Math.floor(g / 2), y = 10 - Math.floor(g / 2); px(x, y, "#ffffff"); px(x + 1, y - 1, "#ffffff"); }
    if (f % 48 >= 30 && f % 48 < 40) [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => dot(19 + a, 7 + b, "#38a0f0"));
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return raw_millefiori_glass_cane_8bit;
},
function(){
const vintage_mutoscope_peep_8bit = (() => {
  // 手回し覗き写真箱　12fps・24コマ
  const S = 24, N = 24, TAU = Math.PI * 2;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    line(8, 15, 5, 19, "#b01c2c");
    line(9, 15, 6, 19, "#e83844");
    line(13, 15, 16, 19, "#b01c2c");
    line(12, 15, 15, 19, "#d02c38");
    rect(10, 15, 3, 3, "#8c1424");
    rect(4, 19, 4, 2, "#c82434"); rect(14, 19, 4, 2, "#c82434");
    ell(10.5, 10, 7, 6.6, "#d82c38");
    line(5, 7, 7, 5, "#ff8478");
    line(14, 15, 16, 12, "#8c1424");
    rect(8, 2, 6, 2, "#f0b830");
    rect(8, 2, 6, 1, "#ffe478");
    rect(9, 3, 4, 1, "#3c1c24");
    rect(6, 7, 9, 8, "#f0b830");
    rect(7, 8, 7, 6, "#fff0c8");
    const p = Math.floor(f / 3) % 4;
    const men = [["..k..", "kkkkk", "..k..", ".k.k.", "k...k"], ["k.k.k", ".kkk.", "..k..", "..k..", ".k.k."], ["..k..", ".kkk.", "k.k.k", ".k.k.", ".k.k."], ["..k..", "..kk.", ".kk..", "..k..", ".kk.."]];
    rect(7, 8 + (f % 3) * 2, 7, 1, "#e0c490");
    art(8, 8, men[p], { k: "#4c2c28" });
    const an = f / N * TAU;
    const hx = Math.round(18.5 + Math.cos(an) * 1.6), hy = Math.round(11 + Math.sin(an) * 2.8);
    line(17, 11, hx, hy, "#e8a828");
    rect(17, 10, 1, 3, "#8c5c18");
    rect(hx, hy - 1, 2, 3, "#a86838");
    px(hx, hy - 1, "#e8a868");
  }

  // 塗りの外周に濃い輪郭を付けてから描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const buf = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) buf[i] = K;
      }
    }
    for (const [x, y, c] of post) buf[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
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
return vintage_mutoscope_peep_8bit;
}
]);
