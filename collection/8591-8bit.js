window.pixelBatch("8591-8bit",[
function(){
const body_horse_frog_hoof_8bit = (() => {
  // V字の蹄叉の馬蹄裏　12fps・36コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    let dy = 0;
    if (f >= 8 && f < 18) dy = -Math.round(Math.sin((f - 8) / 10 * Math.PI / 2) * 2);
    else if (f >= 18 && f < 22) dy = -2 + Math.round((f - 17) / 2);
    const rows = [
      [8, 14], [6, 16], [5, 17], [4, 18], [3, 19], [3, 19], [2, 20], [2, 20], [2, 20],
      [2, 20], [2, 20], [3, 19], [3, 19], [3, 19], [4, 18], [5, 17]
    ];
    const oy = 4 + dy;
    part(() => {
      rows.forEach(([a, b], j) => {
        for (let x = a; x <= b; x++) {
          px(x, oy + j, x < 8 && j < 8 ? "#8c84a0" : x > 16 ? "#38324a" : "#5c546c");
        }
      });
      // 蹄底
      disc(11, oy + 9, 6.6, 6.8, "#3c3448");
      disc(11, oy + 9, 5.8, 6, "#d8bc94");
      disc(10, oy + 7, 3.6, 3.4, "#ecd6ac");
      // V字の蹄叉
      for (let j = 0; j < 11; j++) {
        const w = Math.min(5, Math.floor(j / 2));
        const y = oy + 5 + j;
        for (let x = 11 - w; x <= 11 + w; x++) px(x, y, x < 11 ? "#e8909c" : "#b45c70");
        px(11 - w - 1, y, "#54303c");
        px(11 + w + 1, y, "#54303c");
        if (j > 2 && j < 9) { px(11 - w - 2, y, "#a8845c"); px(11 + w + 2, y, "#a8845c"); }
        if (j > 3) px(11, y, "#6c2c44");
        if (j > 7) { px(10, y, "#6c2c44"); px(12, y, "#6c2c44"); }
      }
    });
    for (const [x, y] of [[4, 8], [5, 6], [7, 4]]) px(x, oy + y - 1, "#bcb4cc");
    if (f >= 22 && f < 30) {
      const r = f < 26 ? 0 : 1;
      for (const s of [-1, 1]) {
        const bx = 11 + s * (8 + r);
        dot(bx, 19, "#b08030"); dot(bx + s, 18, "#d0a050"); dot(11 + s * (6 + r), 21, "#b08030");
      }
    }
    if (f >= 10 && f < 18) { dot(6, 21 - (f % 4 < 2 ? 0 : 1), "#c8a070"); dot(16, 21, "#c8a070"); }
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
return body_horse_frog_hoof_8bit;
},
function(){
const play_sand_bottle_funnel_8bit = (() => {
  // 色砂の砂瓶遊び　12fps・36コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const spans = [
      [[9, 13]], [[9, 13]], [[8, 14]], [[2, 20]], [[3, 19]], [[5, 17]], [[5, 17]],
      [[5, 17]], [[5, 17]], [[4, 9], [13, 18]], [[4, 6], [16, 18]]
    ];
    const sand = [["#f0384c", "#ff8088"], ["#ffc820", "#ffe870"], ["#2c80f0", "#78c4ff"]];
    const shift = Math.floor(f / 4);
    part(() => {
      spans.forEach((segs, j) => {
        const y = 9 + j;
        for (const [a, b] of segs) {
          for (let x = a; x <= b; x++) {
            const wave = [0, 0, 1, 1, 0, 0, -1, -1][(x + Math.floor(j / 4)) % 8];
            if (y + wave < 13) { px(x, y, "#e4f6ff"); continue; }
            const v = (((y + wave - shift) % 9) + 9) % 9;
            const s = sand[Math.floor(v / 3)];
            px(x, y, v % 3 === 0 ? s[1] : s[0]);
          }
        }
      });
      px(4, 12, "#ffffff"); px(9, 10, "#ffffff"); px(9, 11, "#ffffff");
    });
    part(() => {
      rect(8, 8, 7, 1, "#a8d8f0");
    });
    part(() => {
      rect(6, 2, 11, 2, "#ff5468");
      rect(6, 2, 11, 1, "#ffa0ac");
      rect(8, 4, 7, 1, "#f0384c");
      rect(9, 5, 5, 1, "#d02440");
      rect(10, 6, 3, 1, "#a81834");
      // 漏斗の中の青砂
      rect(8, 2, 7, 1, "#2c80f0");
      px(9 + (shift % 5), 2, "#78c4ff");
    });
    // 落ちる細流
    for (let y = 7; y < 13; y++) px(11, y, (y - Math.floor(f / 2) + 36) % 3 === 0 ? "#b0e0ff" : "#2c80f0");
    if (f % 6 < 3) { dot(9, 12, "#2c80f0"); dot(13, 11, "#2c80f0"); }
    else { dot(10, 11, "#2c80f0"); dot(14, 12, "#2c80f0"); }
    spark(18, 7, pulse(f, 6, 10, 13, 18), "#f0a810");
    spark(3, 8, pulse(f, 22, 26, 29, 34), "#f0a810");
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
return play_sand_bottle_funnel_8bit;
},
function(){
const appl_electric_oil_press_8bit = (() => {
  // 電動搾油機　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(2, 10, 11, 9, "#48c4a8");
      rect(2, 10, 11, 1, "#a8f0dc");
      rect(2, 11, 1, 8, "#80dcc4");
      rect(11, 11, 2, 8, "#2c8c80");
      rect(2, 18, 11, 1, "#2c8c80");
      rect(3, 19, 2, 1, "#4c4c64"); rect(10, 19, 2, 1, "#4c4c64");
      rect(3, 12, 7, 3, "#163c44");
      rect(3, 16, 3, 2, "#e4e8f4");
    });
    for (let i = 0; i < 3; i++) if (Math.floor(f / 4) % 4 > i) px(4 + i * 2, 13, "#60ffb0");
    px(8, 17, f % 12 < 6 ? "#ff5060" : "#ffc040");
    part(() => {
      rect(5, 8, 3, 2, "#aab4c8");
      art(3, 4, ["wwwwwww", ".wwwwg.", "..wwg..", "..wwg.."], { w: "#e8eefc", g: "#a8b0c8" });
      rect(3, 4, 7, 1, "#ffffff");
    });
    // 漏斗の種
    for (const [x, y] of [[4, 3], [6, 3], [8, 3], [5, 2]]) px(x, y, "#8c5420");
    px(7, 3, "#d89038");
    const sy = Math.floor((f % 12) / 3);
    px(6, 5 + sy, "#6c3c14");
    if (sy < 2) dot(7, 2 + sy, "#8c5420");
    part(() => {
      rect(14, 11, 6, 3, "#c8d0e0");
      rect(14, 11, 6, 1, "#f8faff");
      rect(14, 13, 6, 1, "#8890a8");
      for (let x = 14; x < 19; x++) if ((x - Math.floor(f / 3) + 48) % 3 === 0) rect(x, 11, 1, 3, "#70789c");
      rect(19, 11, 2, 3, "#e0a830");
    });
    const level = 1 + Math.floor(f / 16);
    part(() => {
      rect(15, 17, 6, 3, "#d8f0fc");
      rect(16, 16, 4, 1, "#a8d4ec");
      rect(15, 20 - Math.min(3, level), 6, Math.min(3, level), "#ffb818");
      rect(15, 20 - Math.min(3, level), 6, 1, "#ffe058");
      px(16, 19, "#fff4b0");
    });
    const p = f % 16;
    if (p < 6) { dot(19, 14, "#ffb818"); if (p >= 3) dot(19, 15, "#d88c08"); }
    else if (p < 10) { dot(18, 15, "#ffe058"); dot(18, 16 - (p < 8 ? 1 : 0), "#d88c08"); }
    spark(10, 6, pulse(f, 30, 34, 37, 42), "#f0b020");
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
return appl_electric_oil_press_8bit;
},
function(){
const stat_book_corner_protectors_8bit = (() => {
  // 金の角金具と手帳　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function corner(x, y, sx, sy) {
    part(() => {
      for (let j = 0; j < 5; j++) {
        for (let i = 0; i < 5 - j; i++) {
          px(x + i * sx, y + j * sy, i + j === 4 ? "#a86c10" : j === 0 || i === 0 ? "#ffe468" : "#f4b820");
        }
      }
      px(x + sx, y + sy, "#a86c10");
      px(x + 2 * sx, y + sy, "#fff6b8");
      px(x + sx, y + 2 * sy, "#fff6b8");
    });
  }

  function scene(f) {
    part(() => {
      rect(4, 3, 14, 16, "#2858c0");
      rect(4, 3, 3, 16, "#1c3c8c");
      rect(5, 3, 1, 16, "#4478dc");
      rect(17, 4, 2, 14, "#fff4d8");
      for (let y = 5; y < 18; y += 2) px(18, y, "#c8b490");
      for (let i = 0; i < 6; i++) px(8 + i, 16 - i, "#3468d0");
      rect(8, 9, 7, 4, "#fff4d8");
      rect(9, 10, 5, 1, "#807090");
      rect(10, 12, 3, 1, "#b0a0b8");
    });
    let o = 2;
    if (f >= 6 && f < 14) o = 2 - Math.floor((f - 6) / 4);
    else if (f >= 14 && f < 40) o = 0;
    else if (f >= 40) o = Math.floor((f - 40) / 3);
    o = Math.max(0, Math.min(2, o));
    corner(4 - o, 3 - Math.min(1, o), 1, 1);
    corner(18 + o, 3 - Math.min(1, o), -1, 1);
    corner(4 - o, 18 + Math.min(1, o), 1, -1);
    corner(18 + o, 18 + Math.min(1, o), -1, -1);
    if (f >= 14 && f < 40) {
      const s = (f - 14) * 2.2;
      for (let y = 2; y < 21; y++) {
        for (let x = 2; x < 21; x++) {
          const d = x + y - s, c = g[y * S + x];
          if (d >= 0 && d < 3 && (c === "#f4b820" || c === "#ffe468")) px(x, y, "#ffffff");
        }
      }
    }
    spark(17, 4, pulse(f, 15, 18, 22, 27), "#ffd020");
    spark(5, 17, pulse(f, 24, 27, 31, 36), "#ffd020");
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
return stat_book_corner_protectors_8bit;
},
function(){
const furn_japanese_tea_cabinet_8bit = (() => {
  // 和風の茶箪笥　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const slide = Math.round(pulse(f, 6, 18, 30, 42) * 4);
    part(() => {
      rect(3, 4, 17, 14, "#a8401c");
      rect(3, 4, 1, 14, "#c85c28");
      rect(19, 4, 1, 14, "#74240f");
      rect(2, 2, 19, 2, "#c85c28");
      rect(2, 2, 19, 1, "#f08c48");
      rect(3, 18, 3, 2, "#74240f"); rect(17, 18, 3, 2, "#74240f");
      rect(6, 18, 11, 1, "#8c2c14");
      rect(4, 11, 15, 1, "#e07838");
      // 上段の奥と茶碗
      rect(12, 5, 7, 6, "#3c1810");
      art(14, 7, ["wwww", "gggg", ".gg."], { w: "#e8fff0", g: "#58b888" });
      if (f % 16 < 8) px(15, 5, "#c8c0d8"); else px(16, 5, "#c8c0d8");
    });
    // 丸窓の格子飾り
    part(() => {
      rect(4, 5, 7, 6, "#8c2c14");
      disc(7, 7.5, 2.8, 2.8, "#ffe8b0");
      rect(7, 5, 1, 6, "#8c3c1c");
      rect(5, 8, 5, 1, "#8c3c1c");
    });
    // 滑る格子引き戸
    part(() => {
      const x = 12 - slide;
      rect(x, 5, 7, 6, "#d86c30");
      rect(x + 1, 6, 5, 4, "#ffe8b0");
      rect(x + 2, 6, 1, 4, "#8c3c1c"); rect(x + 4, 6, 1, 4, "#8c3c1c");
      rect(x + 1, 8, 5, 1, "#8c3c1c");
    });
    part(() => {
      rect(4, 13, 8, 4, "#c85424");
      for (const x of [5, 7, 9]) rect(x, 14, 1, 2, "#74240f");
      px(11, 15, "#ffd040");
    });
    part(() => {
      rect(14, 13, 5, 1, "#d86c30");
      rect(14, 16, 5, 1, "#d86c30");
      rect(14, 14, 5, 1, "#a8401c");
      px(16, 13, "#ffd040"); px(16, 16, "#ffd040");
    });
    spark(17, 3, pulse(f, 34, 37, 40, 45), "#ffd060");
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
return furn_japanese_tea_cabinet_8bit;
},
function(){
const dev_studio_monitor_speaker_8bit = (() => {
  // 黄色い振動板のモニタースピーカー　12fps・24コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const beat = [1, 1, 0.8, 0.5, 0.25, 0.1, 0, 0, 0, 0, 0, 0][f % 12];
    part(() => {
      rect(5, 2, 12, 19 - 1, "#3a3650");
      rect(5, 2, 12, 1, "#7c7698");
      rect(5, 3, 1, 17, "#58526c");
      rect(16, 3, 1, 17, "#242034");
      rect(17, 3, 2, 16, "#1c182c");
    });
    part(() => {
      disc(11, 5.5, 2.3, 2.3, "#8c88a8");
      disc(11, 5.5, 1.4, 1.4, "#242034");
      px(10, 5, "#e8e8ff");
    });
    const r = 4.5 + beat * 0.7;
    part(() => {
      disc(11, 13, r + 0.4, r + 0.4, "#b4700c");
      disc(11, 13, r - 0.5, r - 0.5, "#ffc418");
      disc(10.2, 12.2, r - 2, r - 2, "#ffe050");
      disc(11, 13, 1.6 + beat * 0.5, 1.6 + beat * 0.5, "#d88c08");
      px(10, 12, "#fff8c0");
      if (beat > 0.6) px(9, 11, "#ffffff");
    });
    px(7, 19, "#8c88a8"); px(8, 19, "#8c88a8");
    px(14, 19, f < 12 ? "#48ffa0" : "#28a868");
    // 広がる音波
    const p = f % 12;
    if (p < 9) {
      const o = p < 4 ? 0 : 1;
      const c = p < 4 ? "#f09000" : "#f8b838";
      for (const s of [-1, 1]) {
        const x = 11 + s * (8 + o);
        for (let y = 11; y <= 15; y++) dot(x, y, c);
        dot(x - s, 10 - o, c);
        dot(x - s, 16 + o, c);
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
return dev_studio_monitor_speaker_8bit;
},
function(){
const street_railway_token_hoop_8bit = (() => {
  // タブレット受け支柱　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.sin(f * Math.PI / 12);
    const o = Math.round(sw * 1.3);
    part(() => {
      rect(2, 19, 19, 2, "#a0a0b0");
      rect(2, 19, 19, 1, "#ffd030");
    });
    part(() => {
      rect(4, 4, 3, 15, "#2c9858");
      rect(4, 4, 1, 15, "#60c884");
      rect(6, 4, 1, 15, "#186038");
      rect(3, 17, 5, 2, "#186038");
      rect(7, 5, 11, 2, "#2c9858");
      rect(7, 5, 11, 1, "#60c884");
      line(7, 10, 10, 7, "#2c9858");
      rect(4, 2, 3, 2, "#ffc830");
      px(4, 2, "#fff0a0");
    });
    part(() => {
      rect(2, 9, 6, 4, "#fff4d8");
      rect(3, 10, 4, 1, K);
      rect(3, 12, 3, 1, "#a09880");
    });
    const cx = 14 + o;
    px(14, 7, K); px(14 + Math.round(sw * 0.7), 8, "#c89020");
    part(() => {
      for (let y = 9; y <= 16; y++) {
        for (let x = cx - 4; x <= cx + 4; x++) {
          const d = Math.hypot(x - cx, y - 12.5);
          if (d <= 4 && d > 2.1) px(x, y, x + y < cx + 11 ? "#ffe468" : x + y > cx + 14 ? "#b87810" : "#f4b820");
        }
      }
    });
    const bx = 14 + Math.round(sw * 2);
    part(() => {
      art(bx - 2, 15, [".lll.", "lllld", "llgld", ".ddd."], { l: "#b86830", d: "#7c3c18", g: "#ffd040" });
    });
    spark(cx - 3, 10, pulse(f, 14, 18, 21, 26), "#ffd020");
    if (Math.abs(sw) > 0.7) {
      const x = sw > 0 ? 9 : 19;
      dot(x, 11, "#6ca8d8"); dot(x, 13, "#6ca8d8");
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
return street_railway_token_hoop_8bit;
},
function(){
const sci_euler_disk_spin_8bit = (() => {
  // 回転するオイラー円盤　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const phi = f * Math.PI / 8;
    const tilt = Math.cos(phi) * 2;
    const ry = 4 + Math.sin(phi) * 0.9;
    part(() => {
      disc(11, 15, 9.3, 4.6, "#78a8d8");
      disc(11, 14.3, 9, 3.9, "#d8f0ff");
      disc(11, 15, 7.4, 2.8, "#a4cce8");
      rect(6, 19, 11, 1, "#4c78b0");
    });
    const holo = ["#ff6c90", "#ffb040", "#ffe850", "#60e088", "#48c0ff", "#b080ff"];
    const cy = 10.5 + Math.sin(phi) * 0.5;
    const inside = (x, y, rx, h) => ((x - 11) / rx) ** 2 + ((y - cy - tilt * (x - 11) / 8) / h) ** 2;
    part(() => {
      for (let y = 3; y < 21; y++) {
        for (let x = 2; x <= 20; x++) {
          const top = inside(x, y, 8.3, ry);
          if (top <= 1) {
            let c = "#eef2fc";
            if (top < 0.72) {
              const a = Math.atan2((y - cy - tilt * (x - 11) / 8) / ry, (x - 11) / 8.3);
              const k = ((a / (Math.PI * 2) + f / 24) % 1 + 1) % 1;
              c = holo[Math.floor(k * 6) % 6];
            }
            if (top < 0.08) c = "#ffffff";
            px(x, y, c);
          } else if (inside(x, y - 1, 8.3, ry) <= 1 || inside(x, y - 2, 8.3, ry) <= 1) {
            px(x, y, x < 9 ? "#b4bcd4" : x > 15 ? "#545c7c" : "#848cac");
          }
        }
      }
    });
    const p = f % 16;
    if (p < 11) {
      const o = p < 6 ? 0 : 1;
      const c = p < 6 ? "#2880e0" : "#68b0f0";
      dot(4 - o, 5, c); dot(3 - o + 0, 6, c); dot(3 - o, 7, c);
      dot(18 + o, 5, c); dot(19 + o, 6, c); dot(19 + o, 7, c);
    }
    spark(11 + Math.round(Math.cos(phi) * 6), Math.round(cy + tilt * Math.cos(phi) * 0.7 + Math.sin(phi) * 3), 0.4 + (f % 8) / 10, "#d0f4ff");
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
return sci_euler_disk_spin_8bit;
},
function(){
const terr_glacial_esker_ridge_8bit = (() => {
  // 蛇行する氷河の砂利尾根　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      art(2, 3, [
        "....w........w.....",
        "...wwi......wwi....",
        "..wwiii..w.wwiii...",
        ".wwiiiiiwwiiiiiii..",
        "wiiiiiiiiiiiiiiiiii"
      ], { w: "#ffffff", i: "#90c8e8" });
      rect(2, 8, 19, 11, "#68b840");
      rect(2, 8, 19, 1, "#3c7c38");
      rect(2, 9, 19, 2, "#54a038");
      rect(2, 19, 19, 1, "#8c5c34");
      for (const [x, y] of [[4, 12], [17, 11], [18, 16], [3, 17], [6, 10]]) px(x, y, "#90d850");
    });
    const mid = [13, 12, 10, 9, 8, 9, 11, 13, 14, 13, 11];
    const s = (f * 0.7) % 34;
    mid.forEach((m, j) => {
      const y = 9 + j;
      const w = Math.min(3, Math.floor(j / 3) + 1);
      for (let x = m - w; x <= m + w; x++) {
        let c = x < m ? "#d8ccb4" : x === m ? "#b4a48c" : "#80705c";
        if ((x * 5 + y * 3) % 7 === 0) c = x < m ? "#a89880" : "#645448";
        if (Math.abs(x + y * 0.5 - s) < 1 && x <= m) c = "#fff8d8";
        px(x, y, c);
      }
      px(m - w - 1, y, "#8cc848");
      px(m + w + 1, y, "#2c6430");
      px(m + w + 2, y, "#3c8434");
    });
    // 尾根上の草が風に揺れる
    const lean = [0, 1, 1, 0, 0, -1, -1, 0];
    [[12, 11], [9, 14], [11, 16], [15, 18]].forEach(([x, y], i) => {
      const d = lean[(Math.floor(f / 3) + i * 2) % 8];
      px(x, y - 1, "#2c6c28");
      px(x + d, y - 2, "#b4ec58");
    });
    for (const [x, y] of [[4, 15], [18, 13]]) {
      px(x, y, "#c8c0b0"); px(x + 1, y, "#80705c");
    }
    spark(6, 4, pulse(f, 8, 12, 15, 20), "#90d8ff");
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
return terr_glacial_esker_ridge_8bit;
},
function(){
const bg_pottery_kiln_hillside_8bit = (() => {
  // 登り窯の里山　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(2, 2, 19, 18, "#78c8f8");
      rect(2, 8, 19, 5, "#b4e4ff");
      const edge = [13, 13, 12, 12, 11, 10, 10, 9, 9, 8, 8, 8, 8, 9, 10, 10, 10, 9, 10];
      edge.forEach((top, i) => {
        for (let y = top; y < 20; y++) px(2 + i, y, y === top ? "#90d458" : "#4c9c3c");
      });
      rect(2, 19, 19, 1, "#8c6038");
    });
    // 背後の杉
    for (const [x, y] of [[4, 8]]) {
      art(x, y, [".g.", ".gd", "ggd", ".t."], { g: "#2c8448", d: "#185c34", t: "#6c3c20" });
    }
    part(() => {
      rect(17, 6, 2, 9, "#c86c38");
      rect(17, 6, 2, 1, "#5c3020");
      rect(17, 9, 2, 1, "#e89058");
    });
    const kiln = (x, y) => part(() => {
      rect(x + 1, y, 4, 1, "#d0c4d4");
      rect(x, y + 1, 6, 1, "#7c6c84");
      rect(x + 1, y + 2, 4, 3, "#ffc078");
      rect(x + 4, y + 2, 1, 3, "#a85c2c");
    });
    kiln(12, 9);
    kiln(8, 12);
    kiln(3, 15);
    [[14, 12], [10, 15], [5, 18]].forEach(([x, y], i) => {
      const hot = (f + i * 5) % 16 < 9;
      px(x - 1, y, K);
      px(x, y, hot ? "#ff3820" : "#8c2010");
      px(x, y - 1, hot ? "#ffc030" : K);
    });
    // 割薪の束
    part(() => {
      for (const [x, y] of [[13, 17], [15, 17], [17, 17], [14, 15], [16, 15]]) {
        rect(x, y, 2, 2, "#c88c4c");
        px(x, y, "#f0c480");
        px(x + 1, y + 1, "#8c5828");
      }
    });
    // 煙突の白煙
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const x = 17 - Math.round(t * 9), y = 4 - Math.round(t * 1.4);
      const r = t < 0.25 ? 1 : t < 0.75 ? 1.6 : 1.1;
      disc(x, y, r, r, "#ffffff");
      px(x + 1, y + Math.floor(r), "#d0d8ec");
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
return bg_pottery_kiln_hillside_8bit;
}
]);
