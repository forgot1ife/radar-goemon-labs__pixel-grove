window.pixelBatch("8621-8bit",[
function(){
const sci_bernoulli_ball_funnel_8bit = (() => {
  // ベルヌーイの漏斗　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    rect(10, 3, 4, 5, "#c4ecfc");
    rect(11, 3, 1, 5, "#ffffff");
    rect(13, 3, 1, 5, "#64acd4");
    rect(9, 3, 6, 1, "#e84848");
    for (let y = 8; y <= 12; y++) {
      const h = (y - 7) * 1.5 + 0.5;
      const l = Math.round(11.5 - h), r = Math.round(11.5 + h);
      rect(l, y, r - l + 1, 1, "#c4ecfc");
      px(l, y, "#4894c4"); px(r, y, "#4894c4"); px(l + 2, y, "#ffffff");
    }
    rect(3, 13, 18, 1, "#4894c4");
    const jx = [0, 1, 0, -1][Math.floor(f / 3) % 4];
    const jy = [0, 0, 1, 0, 0, 1][Math.floor(f / 4) % 6];
    oval(11.5 + jx, 15 + jy, 3.8, 3.8, "#251728");
    oval(11.5 + jx, 15 + jy, 3, 3, "#c8cce4");
    oval(11 + jx, 14.4 + jy, 2.3, 2.3, "#ffffff");
    for (let k = 0; k < 4; k++) {
      const t = (Math.floor(f / 2) + k * 2) % 8;
      const y = 14 + Math.floor(t * 0.8), d = 7 - Math.round(Math.sin(t / 7 * Math.PI) * 1) + Math.floor(t / 4);
      if (k % 2 === 0) { dot(11 - d, y, "#28a0f0"); dot(12 + d, y, "#28a0f0"); }
      else { dot(11 - d, y, "#80d4ff"); dot(12 + d, y, "#80d4ff"); }
    }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sci_bernoulli_ball_funnel_8bit;
},
function(){
const terr_tufa_moss_waterfall_8bit = (() => {
  // 苔の石灰段瀑　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    function rock(x, y, w, h) {
      rect(x, y, w, h, "#b08c60");
      for (let i = x + 1; i < x + w - 1; i += 4) rect(i, y + 1, 2, h - 1, "#806040");
    }
    function moss(cx, cy, rx, ry) {
      oval(cx, cy + 0.8, rx, ry, "#1c6420");
      oval(cx, cy, rx, ry, "#48ac24");
      oval(cx - 1, cy - 0.7, rx * 0.55, ry * 0.5, "#a0e838");
    }
    rock(7, 6, 10, 7);
    rock(4, 12, 16, 8);
    moss(11.5, 5.8, 5.6, 2.7);
    moss(6.8, 11.8, 3.8, 2.3);
    moss(16.4, 12.4, 4, 2.4);
    moss(11.6, 16.2, 3.2, 1.6);
    const flow = Math.floor(f / 2);
    for (const [x, y0, y1, ph] of [[9, 8, 14, 0], [12, 9, 14, 2], [14, 8, 11, 1], [5, 14, 19, 1], [8, 14, 19, 3], [15, 15, 19, 0], [18, 15, 19, 2], [11, 18, 19, 1]]) {
      for (let y = y0; y <= y1; y++) {
        const k = (y - flow + ph + 48) % 4;
        px(x, y, k === 3 ? "#58b0e4" : k === 2 ? "#a8e0fc" : "#ffffff");
      }
    }
    rect(3, 20, 18, 1, "#2c8cd0");
    for (let x = 4; x <= 19; x++) if ((x * 3 + flow) % 5 < 2) px(x, 20, "#ffffff");
    spark(5, 8, f % 48 - 8, "#e8ff90");
    spark(18, 5, f % 48 - 30, "#c8f4ff");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_tufa_moss_waterfall_8bit;
},
function(){
const bg_stained_glass_workshop_8bit = (() => {
  // ステンドグラス工房　12fps・48コマ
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

  function scene(f) {
    rect(3, 3, 18, 18, "#5c3448");
    art(5, 3, [
      "...oooooooo...",
      ".ooyyyyyyyyoo.",
      "ooyyYYYYYYyyoo",
      "oyyYYWWWWYYyyo",
      "oyYYWWWWWWYYyo"
    ], { o: "#8c5830", y: "#ffd870", Y: "#ffec9c", W: "#fffce0" });
    const cols = [["#e83848", "#ff9088"], ["#2c6ce0", "#80b8ff"], ["#ffbc20", "#ffe878"], ["#20a858", "#78e498"], ["#e83848", "#ff9088"]];
    cols.forEach(([c, hi], i) => {
      const x = 4 + i * 3 + (i > 1 ? 1 : 0), top = [7, 8, 6, 8, 7][i];
      rect(x, top, 3, 14 - top, c);
      rect(x, top, 1, 14 - top, hi);
      const k = (f - i * 6 + 48) % 24;
      if (k < 14 - top) px(x + 1, top + k, "#ffffff");
      px(x + 2, top, "#251728");
    });
    rect(3, 14, 18, 1, "#251728");
    rect(3, 15, 18, 1, "#e8a454");
    rect(3, 16, 18, 3, "#b87030");
    rect(3, 19, 18, 2, "#5c3018");
    rect(4, 19, 2, 2, "#8c5020"); rect(18, 19, 2, 2, "#8c5020");
    const shift = Math.round(Math.sin(f * Math.PI / 24));
    ["#ff7070", "#70a8ff", "#ffe060", "#68e090"].forEach((c, i) => {
      const x = 5 + i * 4 + shift;
      px(x, 16, c); px(x + 1, 16, c); px(x + 1, 17, c); px(x + 2, 17, c);
    });
    line(8, 18, 13, 18, "#c4d0ec"); px(14, 18, "#e43440"); px(15, 18, "#e43440");
    [[6, 8], [12, 6], [17, 10], [10, 12]].forEach(([x, y], i) => {
      const t = (f + i * 12) % 48;
      if (t < 30) dot(x + Math.round(Math.sin(t / 8)), y - Math.floor(t / 10), "#fff6c0");
    });
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_stained_glass_workshop_8bit;
},
function(){
const sport_baseball_home_plate_8bit = (() => {
  // ホームベース　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    oval(11.5, 15, 9, 5.4, "#8c4c24");
    oval(11.5, 14.6, 8.4, 4.8, "#c07c3c");
    for (const [x, y] of [[4, 14], [18, 17], [6, 18], [17, 12], [4, 16], [19, 14]]) px(x, y, "#e8b470");
    art(7, 12, [
      "KKKKKKKKKK",
      "KWWWWWWWWK",
      "KWWWWWWWWK",
      "KSWWWWWWSK",
      ".KSWWWWSK.",
      "..KSWWSK..",
      "...KSSK...",
      "....KK...."
    ], { K: "#251728", W: "#ffffff", S: "#c8d0e8" });
    const t = f % 48;
    let by;
    if (t < 16) by = 3 + Math.round(8 * (t / 16) ** 2);
    else if (t < 22) by = 11 - Math.round(Math.sin((t - 16) / 6 * Math.PI) * 2);
    else if (t < 30) by = 11;
    else by = 11 - Math.round(8 * Math.sin((t - 30) / 18 * Math.PI / 2));
    art(9, by - 1, [
      ".KKKK.",
      "KRWWRK",
      "KWRWRK",
      "KRWWRK",
      "KSRSRK",
      ".KKKK."
    ], { K: "#251728", W: "#ffffff", R: "#f0a8ac", S: "#c4cce0" });
    px(10, by, "#e42c38"); px(13, by, "#e42c38"); px(10, by + 2, "#e42c38"); px(13, by + 2, "#e42c38");
    for (const x of [11, 12]) for (let j = 0; j < 3; j++) px(x, by + j, "#ffffff");
    if (t >= 16 && t < 28) {
      const d = Math.floor((t - 16) / 3);
      for (const s of [-1, 1]) {
        const x = 11.5 + s * (5.5 + d), y = 12 - d;
        dot(x, y, "#f4dcb0"); dot(x + s, y, "#e8c48c"); dot(x, y - 1, "#f4dcb0");
      }
    }
    spark(8, 13, t - 36, "#ffe060");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sport_baseball_home_plate_8bit;
},
function(){
const cloth_scottish_tam_glengarry_8bit = (() => {
  // グレンガリー帽　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    for (const [x0, ph, c, edge] of [[13, 0, "#5468c4", "#34408c"], [17, 1.8, "#44549c", "#283470"]]) {
      for (let k = 0; k < 7; k++) {
        const off = Math.round(Math.sin(f * Math.PI / 12 - k * 0.6 + ph) * Math.min(1, k / 3));
        if (k < 6) { px(x0 + off, 14 + k, c); px(x0 + 1 + off, 14 + k, edge); }
        else { px(x0 - 1 + off, 14 + k, c); px(x0 + 2 + off, 14 + k, edge); }
      }
    }
    art(3, 4, [
      "...NNNN.........",
      "..NHHHHNN.......",
      ".NHHHHHHHNNNN...",
      ".NHNNNNNNNHHHNN.",
      "NNNNnnnnnNNNNNNN",
      "NNNNNNNNnnnNNNNN",
      "NNNNNNNNNNNNNNNN",
      "NNNNNNNNNNNNNNNN"
    ], { N: "#24367c", H: "#5c7cd4", n: "#141f54" });
    for (let x = 3; x <= 18; x++) {
      const a = Math.floor((x - 3) / 2) % 2;
      px(x, 12, a ? "#e42c38" : "#ffffff");
      px(x, 13, a ? "#ffffff" : "#e42c38");
    }
    art(4, 7, [
      ".RRR.",
      "RRWRR",
      "RWYWR",
      "RRWRR",
      ".RRR."
    ], { R: "#e42c38", W: "#ff9c90", Y: "#ffd040" });
    art(8, 2, [".RR.", "RWRr", ".rr."], { R: "#e42c38", W: "#ff9c90", r: "#98101c" });
    spark(6, 9, f % 48 - 12, "#ffe878");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cloth_scottish_tam_glengarry_8bit;
},
function(){
const drink_thai_pink_nom_yen_8bit = (() => {
  // タイの桃色ミルク　12fps・48コマ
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
  // 赤いストロー
  L(13, 9, 17, 2, "#e8303f"); L(14, 9, 18, 2, "#ff7a7a");
  // グラス本体と桃色ミルク
  Q([[5, 7], [19, 7], [17, 21], [7, 21]], "#d6f0fa");
  Q([[6, 9], [18, 9], [16, 20], [8, 20]], "#ff5fa6");
  for (let y = 9; y <= 19; y++) {
    const w = Math.round(Math.sin(y * 0.8 - f * Math.PI / 24) * 2);
    px(10 + w, y, "#ffb8d8");
    if (y > 12) px(14 - w, y, "#ff8cc0");
    px(y > 15 ? 15 : 16, y, "#d52d7c");
  }
  R(8, 18, 8, 2, "#ffe3ee");
  L(7, 9, 8, 18, "#ffffff");
  // 砕き氷の山
  part(() => {
    M(5, 4, [
      "....WW..WW....",
      "..WWbWWWWbW...",
      ".WbbWWbWbbWWW.",
      "WWWWbWWWWWbWbW",
      "bWWbbWbbWWbbWW"
    ], { W: "#f2fdff", b: "#9fd8f0" });
  });
  part(() => { L(15, 6, 17, 2, "#e8303f"); L(16, 6, 18, 2, "#ff7a7a"); });
  const tw = [[8, 6], [12, 5], [14, 8], [10, 8]][Math.floor(f / 12)];
  if (f % 12 < 7) { dot(tw[0], tw[1], "#ffffff"); dot(tw[0] + 1, tw[1], "#c8f4ff"); }
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    const y = 19 - Math.floor(t / 4);
    const x = (k ? 20 : 3) + (Math.floor(t / 8) % 2);
    if (t < 40) { dot(x, y, "#8fc4e4"); dot(x, y - 1, "#b8ddf0"); }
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
return drink_thai_pink_nom_yen_8bit;
},
function(){
const toy_windup_tin_train_oval_8bit = (() => {
  // ぜんまい汽車の楕円レール　12fps・48コマ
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
  const cx = 11.5, cy = 15;
  // 銀の楕円レール
  E(cx, cy, 8.6, 5.6, "#c8d0e0");
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    px(cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 4.6, "#9a5c34");
  }
  E(cx, cy, 6, 3.4, "#62c455");
  px(8, 16, "#b0ec78"); px(14, 16, "#b0ec78");
  const cars = [0, 1].map(k => {
    const a = f * Math.PI / 24 + 1.25 + k * -1.05 + 0.5;
    return { k, x: Math.round(cx + Math.cos(a) * 6.6), y: Math.round(cy + Math.sin(a) * 4.4) };
  }).sort((a, b) => a.y - b.y);
  const car = c => part(() => {
    const x = c.x, y = c.y;
    if (c.k === 0) {
      R(x - 2, y - 2, 5, 3, "#f0343c"); R(x - 2, y - 4, 2, 2, "#ff8070");
      px(x + 1, y - 3, "#ffd23c"); px(x - 1, y - 3, "#c8f4ff"); px(x + 2, y - 2, "#ffd23c");
    } else {
      R(x - 2, y - 3, 4, 4, "#2f74ec"); R(x - 2, y - 3, 4, 1, "#80c0ff"); px(x - 1, y - 1, "#ffe878"); px(x, y - 1, "#ffe878");
    }
    px(x - 1, y + 1, "#4a3050"); px(x + 1, y + 1, "#4a3050");
  });
  cars.filter(c => c.y < cy).forEach(car);
  part(() => {
    R(8, 11, 1, 3, "#8a4a26");
    E(8, 8, 2.2, 3, "#2f9a48"); px(7, 7, "#90e468"); px(8, 6, "#90e468");
  });
  part(() => {
    R(12, 10, 4, 4, "#ffe4a8"); Q([[10.5, 10], [14, 6], [17.5, 10]], "#e04030");
    px(13, 11, "#2f74ec"); px(14, 12, "#8a4a30"); px(14, 13, "#8a4a30");
  });
  cars.filter(c => c.y >= cy).forEach(car);
  const s = f % 12;
  const h = cars.find(c => c.k === 0);
  if (s < 8) dot(h.x + 1, Math.max(2, h.y - 5 - Math.floor(s / 4)), "#b8b0d0");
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
return toy_windup_tin_train_oval_8bit;
},
function(){
const deco_glass_jellyfish_paperweight_8bit = (() => {
  // 硝子クラゲの文鎮　12fps・48コマ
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
  E(11.5, 11, 9, 9, "#9cd8f8");
  E(11.5, 11, 8, 8, "#1e2e68");
  R(5, 18, 14, 2, "#bfe6fa");
  R(4, 19, 16, 2, "#6aa8d8");
  R(6, 19, 9, 1, "#e8faff");
  const b = Math.round(Math.sin(f * Math.PI / 24));
  const open = f % 24 < 12 ? 0 : 1;
  // 触手
  [9, 11, 12, 14].forEach((x0, k) => {
    for (let j = 0; j < (k === 1 || k === 2 ? 7 : 5); j++) {
      const x = x0 + Math.round(Math.sin(j * 1.3 - f * Math.PI / 12 + k * 1.9) * 0.7) + (j > 2 ? (k < 2 ? -1 : 1) : 0);
      px(x, 11 + b + j, k % 2 ? "#ff94dc" : "#70ecff");
    }
  });
  // 傘
  const rows = ["...WWWW...", ".WWVVVVVV.", "WWVPPPPVVV", "VVVPPPPVVD", "DVDVDVDVDD"];
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = { W: "#f4ecff", V: "#c4a0ff", P: "#ff9ee0", D: "#8458d8" }[row[i]];
      if (c) px(7 + i, 6 + b + j, c);
    }
  });
  if (open) { px(6, 10 + b, "#8458d8"); px(17, 10 + b, "#8458d8"); }
  // 硝子の反射と泡
  px(5, 9, "#ffffff"); px(5, 8, "#ffffff"); px(6, 6, "#ffffff"); px(7, 5, "#e0f6ff"); px(8, 4, "#e0f6ff");
  px(17, 15, "#9fdcff"); px(16, 16, "#9fdcff");
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 24) % 48;
    const y = 16 - Math.floor(t / 4);
    if (y > 5) dot(k ? 17 : 6, y, "#c8f4ff");
  }
  if (f % 24 < 8) { dot(16, 5, "#ffffff"); dot(15, 5, "#bfe8ff"); dot(17, 5, "#bfe8ff"); dot(16, 4, "#bfe8ff"); dot(16, 6, "#bfe8ff"); }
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
return deco_glass_jellyfish_paperweight_8bit;
},
function(){
const mat_raw_amazonite_block_8bit = (() => {
  // 天河石の原石　12fps・36コマ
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
  Q([[3, 8], [8, 3], [19, 4], [15, 9]], "#a8f4e0");
  Q([[3, 9], [15, 9], [15, 21], [5, 21], [3, 18]], "#48cbb0");
  Q([[15, 9], [20, 4], [21, 16], [15, 21]], "#1f8c80");
  L(3, 8, 14, 9, "#d8fff4"); L(15, 9, 15, 20, "#8ce8d0");
  // 白い格子筋
  L(7, 10, 4, 15, "#d8fff4"); L(12, 10, 6, 20, "#c0f8ea"); L(14, 15, 11, 20, "#c0f8ea");
  L(4, 11, 9, 14, "#8ce8d0"); L(9, 17, 13, 19, "#8ce8d0");
  L(8, 5, 12, 8, "#ffffff"); L(13, 4, 16, 6, "#ffffff"); L(17, 10, 20, 8, "#58b8a8"); L(16, 16, 20, 13, "#58b8a8");
  // 斜めに走る光沢
  const s = f * 2 - 6;
  for (let y = 3; y < 22; y++) {
    for (let x = 2; x < 22; x++) {
      const d = x + y - s;
      if ((d === 0 || d === 1) && g[y * S + x]) px(x, y, "#ffffff");
    }
  }
  part(() => {
    Q([[16, 17], [18, 15], [22, 17], [21, 22], [17, 22]], "#48cbb0");
    L(17, 16, 20, 17, "#a8f4e0"); L(20, 18, 20, 20, "#1f8c80");
  });
  if (f > 24 && f < 32) { dot(6, 4, "#ffffff"); if (f > 25 && f < 31) { dot(5, 4, "#c8fff0"); dot(6, 3, "#c8fff0"); dot(6, 5, "#c8fff0"); } }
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
return mat_raw_amazonite_block_8bit;
},
function(){
const inst_persian_tar_hourglass_8bit = (() => {
  // ペルシャのタール　12fps・24コマ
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
  // 黒檀の棹と糸倉
  L(11, 11, 18, 4, "#6a3c48"); L(12, 12, 19, 5, "#8a5460"); L(12, 11, 18, 5, "#6a3c48");
  part(() => {
    R(17, 2, 3, 4, "#9a5428"); R(19, 3, 2, 3, "#c07438");
    px(15, 3, "#ffcc48"); px(16, 3, "#ffcc48"); px(21, 6, "#ffcc48"); px(21, 7, "#ffcc48");
  });
  // 二重胴
  part(() => {
    E(7.5, 16, 5, 5, "#a8582a");
    E(12, 11.5, 3.6, 3.6, "#a8582a");
    E(7.5, 16, 3.8, 3.8, "#fff0d4");
    E(12, 11.5, 2.4, 2.4, "#fff0d4");
    L(9, 14, 11, 12, "#fff0d4");
    px(5, 18, "#e8c89c"); px(6, 19, "#e8c89c"); px(7, 19, "#e8c89c");
    L(5, 17, 7, 19, "#7a3820");
  });
  const v = [0, 1, 0, -1][f % 4];
  L(6, 17, 11 + v, 12 + v, "#8a7090"); L(11 + v, 12 + v, 18, 5, "#d8d0e8");
  px(6, 17, "#5a2c20"); px(7, 17, "#5a2c20"); px(6, 16, "#5a2c20");
  // 音の波紋
  const r = Math.floor(f / 8);
  const c = ["#ffd84a", "#ffb43c", "#e89048"][r];
  [[-1, 0], [-1, 1], [0, 2]].forEach(([dx, dy]) => dot(6 - r + dx, 8 - r + dy, c));
  [[1, -1], [1, 0], [0, 1]].forEach(([dx, dy]) => dot(17 + r + dx, 15 + r + dy, c));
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
return inst_persian_tar_hourglass_8bit;
}
]);
