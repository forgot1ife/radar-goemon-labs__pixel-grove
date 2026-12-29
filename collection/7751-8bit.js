window.pixelBatch("7751-8bit",[
function(){
const electric_heel_buffer_8bit = (() => {
  // かかとを滑らかにする電動角質ローラー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const bz = f % 4 < 2 ? 0 : 1;
    // 曲がった持ち手
    poly([[10, 11], [15, 12], [11, 15], [8, 18], [7, 21], [4, 21], [3, 19], [5, 15], [7, 13]], "#eef4ff");
    line(14, 13, 10, 16, "#a9bcdd"); line(10, 16, 7, 21, "#a9bcdd");
    line(8, 14, 5, 18, "#5fc8f0"); line(9, 14, 6, 18, "#5fc8f0");
    px(10, 13, "#1e7fd0"); px(11, 13, "#1e7fd0");
    // ヘッド
    part(() => {
      rect(9, 9, 11, 3, "#eef4ff"); rect(10, 12, 9, 1, "#a9bcdd");
      rect(8, 4 + bz, 2, 6, "#eef4ff"); rect(19, 4 + bz, 2, 6, "#eef4ff");
      px(8, 9 + bz, "#a9bcdd"); px(20, 9 + bz, "#a9bcdd"); px(8, 6 + bz, "#5fc8f0"); px(20, 6 + bz, "#5fc8f0");
    });
    // 回転する青いローラー
    const band = ["#8fe4ff", "#2fa8ee", "#1764c8", "#2fa8ee"];
    part(() => {
      for (let y = 3; y <= 9; y++) for (let x = 10; x <= 18; x++) px(x, y + bz, band[(y + Math.floor(f / 2)) % 4]);
      rect(10, 9 + bz, 9, 1, "#123f8c");
    });
    const gx = 10 + (f % 24) / 3;
    dot(gx, 4 + bz, "#ffffff"); dot(gx - 1, 5 + bz, "#ffffff");
    const d = f % 12;
    if (d < 8) { dot(20 - d / 4, 13 + d / 2, "#5fc8f0"); dot(17 + d / 3, 15 + d / 2, "#a9bcdd"); }
    spark(4, 5, pulse(f, 6, 12, 18, 24), "#8fe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return electric_heel_buffer_8bit;
},
function(){
const eyelet_punch_pliers_8bit = (() => {
  // 穴に金属ハトメを打ち込むハトメパンチ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const s = pulse(f, 6, 18, 28, 40);
    const o = Math.round(2 * (1 - s));
    // 左右の噛み合わせ頭（握ると閉じる）
    for (const side of [-1, 1]) {
      const X = v => side < 0 ? 11 - v : 12 + v;
      part(() => {
        line(X(0), 12, X(1 + o), 10, "#8d9ab8"); line(X(1 + o), 10, X(1 + o), 7, "#c7d2e6");
        line(X(2 + o), 10, X(2 + o), 7, "#eef4ff"); rect(Math.min(X(o), X(1 + o)), 6, 2, 2, "#eef4ff");
      });
    }
    // 青いグリップ
    const e = 2 - o;
    part(() => { line(10, 14, 6 + e, 19, "#2f7de8"); line(11, 14, 7 + e, 19, "#1a4aa8"); line(9, 14, 5 + e, 19, "#69b4ff"); rect(5 + e, 19, 3, 2, "#2f7de8"); });
    part(() => { line(13, 14, 17 - e, 19, "#2f7de8"); line(12, 14, 16 - e, 19, "#69b4ff"); line(14, 14, 18 - e, 19, "#1a4aa8"); rect(16 - e, 19, 3, 2, "#2f7de8"); });
    part(() => { rect(10, 12, 4, 3, "#c7d2e6"); px(11, 13, "#66708f"); px(12, 13, "#66708f"); px(10, 12, "#ffffff"); });
    // 金のハトメ輪
    for (const [x, y] of [[10, 3], [3, 12], [18, 13]]) part(() => {
      rect(x, y, 3, 3, "#ffc21f"); px(x, y, "#ffe066"); px(x + 1, y, "#ffe066"); px(x + 2, y + 2, "#c67d10"); px(x + 1, y + 1, "#7a4a12");
    });
    spark(14, 3, pulse(f, 18, 22, 28, 34), "#ffe066");
    spark(4, 9, pulse(f, 34, 38, 40, 46), "#ffe066");
    spark(19, 10, pulse(f, 0, 4, 6, 12), "#ffe066");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return eyelet_punch_pliers_8bit;
},
function(){
const moroccan_octagonal_table_8bit = (() => {
  // 螺鈿象嵌が輝く八角形のモロッコ小机　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    // 透かしアーチ脚
    rect(4, 13, 16, 7, "#8a3f22");
    for (const cx of [8.5, 14.5]) {
      for (let y = 15; y <= 19; y++) {
        const w = y === 15 ? 1 : 2;
        for (let x = Math.ceil(cx - w); x <= cx + w; x++) g[y * S + x] = "";
      }
    }
    rect(4, 14, 2, 7, "#b8622c"); rect(11, 14, 2, 7, "#a04e26"); rect(18, 14, 2, 7, "#6a2c18");
    rect(4, 20, 2, 1, "#e8a548"); rect(11, 20, 2, 1, "#e8a548"); rect(18, 20, 2, 1, "#c98430");
    // 幕板
    part(() => {
      poly([[3, 9], [7, 12], [16, 12], [20, 9], [20, 11], [16, 14], [7, 14], [3, 11]], "#9a4a24");
      rect(7, 13, 10, 2, "#b8622c");
      for (let x = 8; x <= 16; x += 2) px(x, 13, "#fff0d0");
    });
    // 八角天板
    part(() => {
      poly([[7, 3], [16, 3], [20, 6], [20, 9], [16, 12], [7, 12], [3, 9], [3, 6]], "#e09a45");
      poly([[8, 4], [15, 4], [19, 7], [19, 8], [15, 11], [8, 11], [4, 8], [4, 7]], "#6e2c1c");
    });
    const rb = ["#ffffff", "#bff8ff", "#ffd1f0", "#fff3a8", "#c8ffd0"];
    const star = [[11, 4], [12, 4], [11, 5], [12, 5], [8, 5], [15, 5], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [7, 7], [8, 7], [9, 7], [10, 7], [13, 7], [14, 7], [15, 7], [16, 7], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [11, 9], [12, 9], [8, 9], [15, 9], [11, 10], [12, 10]];
    for (const [x, y] of star) px(x, y, rb[(Math.floor((x + y) / 2) + Math.floor(f / 4)) % 5]);
    rect(11, 7, 2, 1, "#20b8b0");
    for (const [x, y, i] of [[6, 5, 0], [17, 5, 1], [17, 10, 2], [6, 10, 3]]) px(x, y, rb[(i + Math.floor(f / 6)) % 5]);
    spark(5, 3, pulse(f, 4, 10, 14, 20), "#bff8ff");
    spark(18, 4, pulse(f, 26, 32, 36, 42), "#ffd1f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return moroccan_octagonal_table_8bit;
},
function(){
const tape_echo_unit_8bit = (() => {
  // 磁気テープが輪になって回るエコー機器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }

  function scene(f) {
    rect(3, 4, 18, 15, "#3d3a55"); rect(3, 4, 18, 1, "#6a6688");
    rect(4, 19, 2, 2, "#56506e"); rect(18, 19, 2, 2, "#56506e");
    rect(4, 5, 16, 9, "#15303c"); rect(4, 5, 16, 1, "#0d1f2a");
    // 磁気テープの輪
    const loop = [];
    for (let x = 7; x <= 16; x++) loop.push([x, 6]);
    loop.push([17, 7], [18, 8], [18, 9], [18, 10], [17, 11]);
    for (let x = 16; x >= 7; x--) loop.push([x, x > 9 && x < 14 ? 12 : 11]);
    loop.push([6, 11], [5, 10], [5, 9], [5, 8], [6, 7]);
    loop.forEach(([x, y], i) => px(x, y, (i + N - f) % 6 < 2 ? "#e8a860" : "#94522a"));
    // 回る案内輪
    for (const cx of [8, 15]) {
      rect(cx - 1, 7, 3, 1, "#eef4ff"); rect(cx - 2, 8, 5, 2, "#eef4ff"); rect(cx - 1, 10, 3, 1, "#a9bcdd");
      const sp = [[-1, 0], [0, -1], [1, 0], [0, 1]];
      const a = Math.floor(f / 3) % 4;
      const [dx, dy] = sp[a], [ex, ey] = sp[(a + 2) % 4];
      px(cx + dx * 2, dy < 0 ? 7 : 8 + dy, "#565073"); px(cx + ex * 2, ey < 0 ? 7 : 8 + ey, "#565073");
      px(cx, 8, "#e8a024"); px(cx + dx, 8 + dy, "#565073");
    }
    rect(11, 8, 2, 2, "#c7d2e6");
    // 操作パネル
    rect(3, 14, 18, 1, K);
    rect(4, 15, 16, 3, "#c7d2e6"); rect(4, 17, 16, 1, "#98a6c4");
    for (const x of [5, 9]) { rect(x, 15, 2, 2, "#2b2740"); px(x, 15, "#77718f"); }
    px(13, 16, "#e8a024"); px(14, 16, "#e8a024");
    const lamp = wave(f, 16);
    rect(17, 15, 2, 2, lamp > 0.3 ? "#5cff7a" : lamp > -0.4 ? "#27c24c" : "#147a34");
    if (lamp > 0.5) { dot(17, 15, "#e8ffe8"); dot(19, 15, "#8dffa0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return tape_echo_unit_8bit;
},
function(){
const catalase_potato_foam_8bit = (() => {
  // じゃがいも片から酸素の泡が昇る酵素実験　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }

  function scene(f) {
    // 試験管
    rect(8, 6, 8, 13, "#cfeeff"); rect(9, 19, 6, 1, "#cfeeff"); rect(10, 20, 4, 1, "#cfeeff");
    rect(8, 10, 8, 9, "#5cc4ee"); rect(9, 19, 6, 1, "#5cc4ee"); rect(10, 20, 4, 1, "#3a9ccc");
    rect(14, 10, 2, 9, "#3a9ccc");
    // 芋片
    art(9, 16, [".YYY..", "YHYYYY", "YYYYoY", ".ooooo"], { Y: "#f6c93c", H: "#fff09a", o: "#c98a1e" });
    // 湧き上がる酸素の泡
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 24;
      const x = 9 + [0, 3, 1, 4, 2, 3][k] + Math.round(wave(t, 12, k));
      const y = 15 - t * 0.3;
      px(x, y, "#ffffff");
      if (t > 8) px(x + 1, y, "#eefaff");
    }
    rect(9, 7, 1, 11, "#ffffff");
    // 口の縁
    part(() => { rect(6, 9, 12, 1, "#e8f8ff"); });
    // もこもこの泡
    const rise = Math.round(wave(f, 48));
    const bub = [[8, 7.5, 2.2], [15, 7.5, 2.2], [11.5, 7.5, 2.6], [10, 5 - rise * 0.6, 2.2], [13.5, 4.5 + rise * 0.6, 2.1]];
    bub.forEach(([x, y, r], i) => {
      const rr = r + (((f + i * 5) % 16) < 6 ? 0.3 : 0);
      part(() => { oval(x, y, rr, rr, "#ffffff"); px(x + 1, y + 1, "#b8dcf4"); px(x, y + 1, "#d8eeff"); });
    });
    const b = f % 24;
    if (b < 14) { dot(5 - b / 8, 6 - b / 4, "#48b8f0"); dot(18 + b / 6, 7 - b / 4, "#48b8f0"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return catalase_potato_foam_8bit;
},
function(){
const orchard_fruit_picker_8bit = (() => {
  // 長い柄の先に爪と布袋が付いた高枝果物採り　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const sw = Math.round(wave(f, 48));
    const hop = pulse(f, 14, 18, 20, 24) * 2 + pulse(f, 24, 27, 28, 31);
    const h = Math.round(hop);
    // 長い木柄
    line(4, 20, 11 + sw, 13, "#c8843c"); line(5, 20, 12 + sw, 13, "#8a5024");
    line(4, 19, 10 + sw, 13, "#e8ad60");
    rect(3, 19, 2, 2, "#6a3a1c");
    // 生成りの布袋
    part(() => {
      poly([[9 + sw, 10], [19 + sw, 10], [18 + sw, 16], [16 + sw, 18], [12 + sw, 18], [10 + sw, 16]], "#f3e4c0");
      line(17 + sw, 12, 16 + sw, 16, "#c9b084"); line(12 + sw, 14, 13 + sw, 17, "#c9b084");
    });
    // 真っ赤なリンゴ
    part(() => {
      oval(14 + sw, 7.5 - h, 3.4, 3, "#e8283c");
      px(12 + sw, 6 - h, "#ff9aa0"); px(13 + sw, 6 - h, "#ff6a72");
      rect(15 + sw, 9 - h, 2, 1, "#a8102c");
      px(14 + sw, 4 - h, "#7a4a1c"); px(15 + sw, 3 - h, "#48c048"); px(16 + sw, 3 - h, "#8ae060");
    });
    // 赤い金属爪かご
    part(() => {
      rect(9 + sw, 10, 11, 2, "#d82830"); rect(9 + sw, 10, 11, 1, "#ff6058");
      for (const [x, d] of [[9, 1], [19, -1]]) { line(x + sw, 9, x + sw, 6, "#d82830"); px(x + d + sw, 5, "#ff6058"); }
      line(14 + sw, 11, 14 + sw, 13, "#d82830");
    });
    spark(5, 6, pulse(f, 30, 35, 38, 44), "#ffe066");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return orchard_fruit_picker_8bit;
},
function(){
const mon_star_origami_drake_8bit = (() => {
  // 紺色の星図和紙で折られた羽ばたく小さな紙竜　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const w = wave(f, 24);
    const y = Math.round(wave(f, 24, -1.6));
    // 奥の翼
    poly([[11, 13 + y], [8, 5 - Math.round(w * 2)], [14, 11 + y]], "#2a3578");
    // しっぽ
    poly([[13, 14 + y], [20, 14 + y], [21, 9 + y], [18, 17 + y], [13, 18 + y]], "#3346a8");
    // 胴と首と頭
    part(() => {
      poly([[6, 9 + y], [10, 13 + y], [16, 15 + y], [13, 18 + y], [8, 18 + y], [7, 14 + y]], "#3a50b8");
      poly([[7, 14 + y], [11, 16 + y], [8, 19 + y]], "#5a76e0");
      rect(9, 19 + y, 2, 1, "#2a3578"); rect(13, 19 + y, 2, 1, "#2a3578");
    });
    part(() => {
      poly([[3, 9 + y], [7, 5 + y], [10, 8 + y], [9, 11 + y], [5, 11 + y]], "#4a64d0");
      px(6, 8 + y, "#ffffff"); px(7, 8 + y, K); px(7, 9 + y, K); px(6, 9 + y, "#ffffff"); px(4, 9 + y, "#8aa4ff");
      line(8, 5 + y, 10, 3 + y, "#ffcc33"); px(9, 6 + y, "#ffcc33"); px(6, 10 + y, "#ff8ab0");
    });
    // 手前の翼
    const tip = 7 - Math.round(w * 3);
    part(() => {
      poly([[11, 14 + y], [20, tip], [19, tip + 5], [16, 14 + y]], "#3f56c4");
      poly([[13, 14 + y], [20, tip], [16, 14 + y]], "#2c3c92");
      line(11, 14 + y, 20, tip, "#6c88f0");
    });
    // 星座線
    px(12, 16 + y, "#ffd84a"); px(14, 15 + y, "#ffd84a"); px(11, 18 + y, "#ffd84a");
    px(13, 17 + y, "#c89a20"); px(9, 15 + y, "#c89a20"); px(15, (tip + 14 + y) / 2 + 1, "#ffd84a");
    px(18, tip + 3, "#ffd84a");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 30) dot([3, 16, 5, 20][k] + Math.round(wave(t, 20)), [13, 3, 17, 18][k] + Math.floor(t / 12), t % 8 < 4 ? "#ffcc33" : "#ffe98a");
    }
    spark(16, 4, pulse(f, 10, 14, 18, 22), "#ffcc33");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mon_star_origami_drake_8bit;
},
function(){
const person_mosaic_tiler_8bit = (() => {
  // 色タイルを星形に並べる笑顔のモザイク職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const down = pulse(f, 4, 20, 34, 44);
    const set = f >= 20 && f < 34;
    // 胴体と前掛け
    poly([[4, 11], [11, 11], [13, 18], [4, 18]], "#2f9a7a");
    rect(6, 12, 4, 7, "#ff9838"); rect(6, 14, 4, 1, "#ffd048"); rect(8, 16, 2, 2, "#e86a20");
    // 頭
    part(() => {
      oval(8, 7, 3.6, 4, "#ffd0a8");
      rect(5, 3, 7, 2, "#8a4a28"); rect(4, 5, 2, 5, "#8a4a28"); px(6, 2, "#8a4a28"); px(7, 2, "#a86438"); px(8, 2, "#a86438");
      rect(5, 5, 7, 1, "#e83848");
      px(7, 7, K); px(10, 7, K);
      px(6, 8, "#ff8a90"); px(11, 8, "#ff8a90");
      px(8, 9, "#b83848"); px(9, 9, "#b83848");
    });
    // 青い星模様の板
    part(() => {
      rect(9, 13, 12, 8, "#c88848");
      rect(10, 14, 10, 6, "#f4ead0");
      for (const [x, y] of [[14, 15], [13, 16], [14, 16], [15, 16], [12, 17], [13, 17], [15, 17], [16, 17], [13, 18], [14, 18], [15, 18], [12, 19], [16, 19]]) px(x, y, "#2868d8");
      for (const [x, y] of [[10, 14], [11, 15], [19, 14], [18, 15], [10, 19], [11, 18], [19, 19], [18, 18]]) px(x, y, (x + y) % 2 ? "#e83848" : "#ffc020");
      if (f >= 20) px(14, 17, "#ffc020");
    });
    // タイルを持つ手
    const hx = Math.round(18 - down * 3), hy = Math.round(7 + down * 8);
    line(10, 12, hx, hy + 1, "#2f9a7a"); line(10, 13, hx, hy + 2, "#247a60");
    part(() => {
      rect(hx, hy, 3, 2, "#ffd0a8"); px(hx + 2, hy + 1, "#e8a080");
      if (!set) { rect(hx - 1, hy + 1, 2, 2, "#ffc020"); px(hx - 1, hy + 1, "#fff09a"); }
    });
    const k = pulse(f, 20, 24, 30, 36);
    spark(14, 13, k, "#ffe066"); spark(10, 17, k, "#ffe066"); spark(19, 17, k, "#ffe066");
    spark(18, 4, pulse(f, 36, 40, 42, 47), "#8ad0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return person_mosaic_tiler_8bit;
},
function(){
const ui_web_webhook_pulse_ring_8bit = (() => {
  // 節点から波紋が飛び出して繋がる自動通知UI　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const nodes = [[11.5, 6, "#2e8cff", "#9ad0ff", "#1854b8"], [6.5, 16.5, "#9a4ce8", "#d0a8ff", "#60289c"], [16.5, 16.5, "#24c060", "#9af0b0", "#107c3c"]];
    for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
      const a = nodes[i], b = nodes[j];
      line(a[0], a[1], b[0], b[1], "#8fb4e8");
    }
    const t = pulse(f, 6, 24, 48, 49);
    nodes.forEach(([cx, cy, c, l, d], i) => {
      const hit = i === 0 ? f < 8 : f >= 24 && f < 32;
      const r = hit ? 3.6 : 3.2;
      part(() => {
        oval(cx, cy, r, r, c);
        for (let y = Math.ceil(cy + 2); y <= cy + r; y++) for (let x = Math.ceil(cx - 2); x <= cx + 2; x++) if (g[y * S + x]) px(x, y, d);
        px(cx - 1.5, cy - 1.5, l); px(cx - 0.5, cy - 2, l);
        rect(Math.round(cx - 0.5), Math.round(cy - 0.5), 2, 2, hit ? "#fff6a0" : "#ffffff");
      });
    });
    // 飛び出す光球
    if (f >= 6 && f < 24) {
      for (const i of [1, 2]) {
        const x = nodes[0][0] + (nodes[i][0] - nodes[0][0]) * t, y = nodes[0][1] + (nodes[i][1] - nodes[0][1]) * t;
        dot(x, y, "#ffffff"); dot(x + 1, y, "#fff6a0"); dot(x - 1, y, "#fff6a0"); dot(x, y - 1, "#fff6a0"); dot(x, y + 1, "#fff6a0");
      }
    }
    // 波紋
    function ripple(cx, cy, r, c) {
      for (let a = 0; a < 16; a++) {
        const x = Math.round(cx + Math.cos(a * Math.PI / 8) * r), y = Math.round(cy + Math.sin(a * Math.PI / 8) * r);
        if (x >= 2 && y >= 2 && x <= 21 && y <= 21) dot(x, y, c);
      }
    }
    if (f >= 27 && f < 39) { const r = 4.5 + (f - 27) / 4; ripple(6.5, 16.5, r, f < 33 ? "#b878ff" : "#d8bcff"); ripple(16.5, 16.5, r, f < 33 ? "#40d878" : "#a8f0c0"); }
    if (f < 9) ripple(11.5, 6, 4.6 + f / 4, f < 5 ? "#48a0ff" : "#a8d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return ui_web_webhook_pulse_ring_8bit;
},
function(){
const beach_lifeguard_chair_8bit = (() => {
  // 白い木製の高脚で海を見渡す監視員チェア　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function edge(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== K)) out[i] = K;
    }
    return out;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 21 && y <= 21) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  function poly(pts, c) {
    for (let y = 2; y <= 21; y++) for (let x = 2; x <= 21; x++) {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
      }
      if (inside) px(x, y, c);
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 手前の部品を輪郭付きで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    edge(top).forEach((c, i) => { if (c) g[i] = c; });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const sw = Math.round(wave(f, 24));
    const rip = Math.floor(f / 4) % 4;
    // 脚とはしご
    line(8, 12, 5, 20, "#f4f0e8"); line(9, 12, 6, 20, "#b4b4cc");
    line(15, 12, 18, 20, "#f4f0e8"); line(14, 12, 17, 20, "#b4b4cc");
    for (const y of [14, 17, 20]) rect(8, y, 8, 1, y === 20 ? "#c8c4d4" : "#f4f0e8");
    line(8, 13, 8, 20, "#dcd8d0"); line(15, 13, 15, 20, "#dcd8d0");
    // 座面と背もたれ
    part(() => {
      rect(8, 8, 8, 3, "#f4f0e8"); rect(9, 9, 6, 1, "#b4b4cc");
      rect(6, 11, 12, 2, "#e8c890"); rect(6, 12, 12, 1, "#b88c58");
    });
    // 日除け傘
    line(11, 5, 11, 8, "#b4b4cc");
    part(() => {
      poly([[10 + sw, 2], [13 + sw, 2], [17 + sw, 4], [19 + sw, 6], [4 + sw, 6], [6 + sw, 4]], "#f03c40");
      for (let y = 2; y <= 6; y++) for (let x = 2; x <= 21; x++) {
        const d = x - sw - 11.5;
        if (g[y * S + x] && Math.abs(d) * 4 / (y + 1) > 1.6 && Math.abs(d) * 4 / (y + 1) < 4.4) px(x, y, "#fff8ec");
      }
      for (let x = 5; x <= 18; x += 3) px(x + sw, 7 + (((x + rip) % 4) < 2 ? 0 : -1), "#f03c40");
    });
    // 救命浮き具
    part(() => {
      oval(17.5, 13.5, 2.6, 2.6, "#f03c40");
      rect(17, 11, 2, 1, "#fff8ec"); rect(17, 16, 2, 1, "#fff8ec"); rect(15, 13, 1, 2, "#fff8ec"); rect(20, 13, 1, 2, "#fff8ec");
      rect(17, 13, 2, 2, K);
    });
    spark(4, 10, pulse(f, 8, 14, 18, 24), "#8ad8ff");
    spark(4, 15, pulse(f, 30, 36, 40, 46), "#8ad8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    const out = edge(g);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return beach_lifeguard_chair_8bit;
}
]);
