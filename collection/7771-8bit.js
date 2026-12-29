window.pixelBatch("7771-8bit",[
function(){
const hearing_aid_dryer_box_8bit = (() => {
  // 補聴器を湿気から守る乾燥ケア箱　12fps・48コマ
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
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const gl = (wave(f, 24, -1.57) + 1) / 2;
    // 開いた蓋
    rect(5, 2, 14, 1, "#f4f4fc"); rect(4, 3, 16, 9, "#f4f4fc");
    rect(6, 4, 12, 7, gl > 0.66 ? "#c890ff" : gl > 0.33 ? "#a870ec" : "#8a58d0");
    const r = 1.5 + gl * 3.5;
    for (let y = 4; y <= 10; y++) for (let x = 6; x <= 17; x++) {
      const d = Math.hypot(x - 11.5, (y - 7) * 1.4);
      if (d < r) px(x, y, d < r - 2 ? "#f4e0ff" : "#d8b0ff");
    }
    rect(10, 3, 4, 1, "#b8b8d4");
    // 本体
    part(() => {
      rect(3, 13, 18, 6, "#f4f4fc"); rect(4, 19, 16, 2, "#c4c4dc");
      rect(5, 13, 14, 4, "#6c48a4"); rect(5, 13, 14, 1, "#523480");
      rect(3, 18, 18, 1, "#dcdcee");
      px(11, 19, "#8a58d0"); px(12, 19, gl > 0.5 ? "#5cff9a" : "#28a860");
    });
    // 小さな補聴器
    part(() => {
      art(7, 10, [
        "..hhh..",
        ".hHHhh.",
        ".hh.dh.",
        ".....h.",
        "....dd."
      ], { h: "#e8b080", H: "#ffd8ac", d: "#b87850" });
      px(8, 14, "#c7d2e6"); px(7, 14, "#8d9ab8"); px(7, 15, "#8d9ab8");
    });
    part(() => { rect(15, 13, 3, 3, "#e8b080"); px(15, 13, "#ffd8ac"); px(17, 15, "#b87850"); });
    // 抜けていく湿気
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t > 30) continue;
      const x = [3, 20, 2][k] + Math.round(wave(t, 16, k)), y = 11 - Math.floor(t / 4);
      dot(x, y, "#38a8e8"); dot(x, y + 1, "#8cd4fc");
    }
    spark(7, 5, pulse(f, 10, 14, 18, 24), "#e8d0ff");
    spark(16, 9, pulse(f, 30, 34, 38, 44), "#e8d0ff");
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
return hearing_aid_dryer_box_8bit;
},
function(){
const cedar_moth_rings_8bit = (() => {
  // ハンガーに掛ける香り豊かな赤い防虫木輪　12fps・48コマ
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
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const t = Math.round(wave(f, 48));
    // ハンガー
    line(11, 3, 12, 3, "#c7d2e6"); px(13, 4, "#c7d2e6"); px(12, 5, "#8d9ab8"); px(12, 6, "#8d9ab8");
    part(() => {
      line(11, 6, 4, 9, "#e8ac58"); line(12, 6, 19, 9, "#e8ac58"); line(4, 10, 19, 10, "#b87430");
    });
    function ring(cx, cy, hi, mid, lo) {
      part(() => {
        for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 3.7 && d > 1.5) px(x, y, x - cx + y - cy > 1 ? lo : x - cx + y - cy < -2 ? hi : mid);
        }
      });
    }
    rect(7 + t, 10, 1, 2, "#8d9ab8"); rect(16 + t, 10, 1, 2, "#8d9ab8");
    ring(7 + t, 14, "#d86840", "#a83820", "#782418");
    ring(16 + t, 14, "#d86840", "#a83820", "#782418");
    ring(12 - t, 17, "#ffc090", "#f07840", "#c04c28");
    // 森の香り粒
    for (let k = 0; k < 5; k++) {
      const u = (f + k * 10) % 48;
      if (u > 30) continue;
      const x = [4, 7, 17, 19, 15][k] + Math.round(wave(u, 18, k) * 1.2), y = [10, 7, 7, 10, 5][k] - Math.floor(u / 8);
      dot(x, y, u < 17 ? "#28b468" : "#60d088");
      if (u > 6 && u < 22) dot(x + 1, y - 1, "#60d088");
    }
    spark(5, 4, pulse(f, 12, 17, 20, 26), "#60d088");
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
return cedar_moth_rings_8bit;
},
function(){
const fx_origami_bird_burst_8bit = (() => {
  // 無数の白い紙鳥が羽ばたいて舞い上がる光渦　12fps・48コマ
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
    const birds = [];
    for (let k = 0; k < 5; k++) {
      const u = (k / 5 + f / 48) % 1;
      const a = u * Math.PI * 4 + 0.6;
      birds.push([Math.round(11.5 + Math.sin(a) * (4.5 + u)), Math.round(18 - u * 14), k, u]);
    }
    birds.sort((p, q) => p[3] - q[3]);
    for (const [x, y, k] of birds) {
      const flap = [-2, -1, 1, -1][Math.floor((f + k * 2) / 3) % 4];
      const m = Math.sign(flap);
      // 光の尾
      dot(x - 1, Math.min(21, y + 3), "#48b8f8"); dot(x - 2, Math.min(21, y + 4), "#8cd4fc");
      part(() => {
        rect(x - 1, y, 3, 2, "#ffffff"); px(x + 1, y + 1, "#a8d0f4"); px(x + 2, y - 1, "#ffffff");
        px(x - 2, y + m, "#ffffff"); px(x - 3, y + flap, "#eaf6ff");
        px(x + 2, y + m, "#d4ecff"); px(x + 3, y + flap, "#c0e0fc");
      });
      px(x + 2, y - 1, "#ffc050");
    }
    spark(4, 4, pulse(f, 6, 11, 14, 20), "#48b8f8");
    spark(19, 19, pulse(f, 30, 35, 38, 44), "#48b8f8");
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
return fx_origami_bird_burst_8bit;
},
function(){
const tetherball_pole_spin_8bit = (() => {
  // 柱の周りを紐付き球が回るテザー球　12fps・48コマ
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
  function spark(x, y, k, c) {
    if (k <= 0.15) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, p, ph = 0) { return Math.sin(f / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }

  function scene(f) {
    const a = f / 24 * Math.PI * 2;
    const front = Math.cos(a) >= 0;
    const bx = 11.5 + Math.sin(a) * 6.3, by = 13 + Math.cos(a) * 2 + wave(f, 48);
    function ball() {
      line(11.5, 4, bx, by - 2, "#f0e4c8");
      part(() => {
        oval(bx, by, 2.9, 2.9, "#ffd028");
        const ph = Math.floor(f / 3) % 4;
        line(bx - 2, by - 2 + ph, bx + 2, by - 1 + (ph + 1) % 3, "#2868d8");
        px(bx - 1, by - 2, "#fff8b0"); px(bx + 1, by + 2, "#d89010");
      });
    }
    if (!front) ball();
    part(() => {
      rect(11, 4, 2, 15, "#c7d2e6"); rect(12, 4, 1, 15, "#8290b0");
      for (let y = 6; y < 11; y += 2) rect(11, y + Math.floor(f / 6) % 2, 2, 1, "#f0e4c8");
    });
    part(() => { rect(8, 19, 8, 2, "#8290b0"); rect(9, 18, 6, 1, "#c7d2e6"); });
    part(() => { rect(11, 3, 2, 3, "#f03c48"); rect(10, 4, 4, 1, "#f03c48"); px(11, 3, "#ff9ca0"); });
    if (front) ball();
    for (let k = 1; k <= 3; k++) {
      const p = a - k * 0.3 - 0.35;
      const x = 11.5 + Math.sin(p) * 7, y = 13 + Math.cos(p) * 2.4 + wave(f, 48) + 1;
      if (Math.cos(p) >= 0 || Math.abs(x - 11.5) > 2.5) dot(x, y + 1, k === 1 ? "#ffa820" : "#ffd870");
    }
    spark(18, 4, pulse(f, 4, 9, 12, 18), "#ffe066");
    spark(4, 6, pulse(f, 28, 33, 36, 42), "#ffe066");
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
return tetherball_pole_spin_8bit;
},
function(){
const electric_fabric_press_8bit = (() => {
  // 広い熱板で一気に挟む大型衣類プレス機　12fps・48コマ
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
    const c = pulse(f, 6, 16, 30, 40);
    const y = Math.round(4 + c * 5);
    // 後ろの支柱
    rect(10, y + 3, 4, 13 - y, "#8d9ab8"); rect(10, y + 3, 1, 13 - y, "#c7d2e6");
    // 布張り台座
    part(() => {
      rect(3, 14, 18, 3, "#58a4ec"); rect(3, 14, 18, 1, "#a8d8ff"); rect(3, 16, 18, 1, "#2c6cbc");
      for (let x = 5; x < 20; x += 4) px(x, 15, "#a8d8ff");
    });
    // 本体下部
    part(() => {
      rect(4, 18, 16, 3, "#f4e4bc"); rect(4, 20, 16, 1, "#c8b080");
      rect(6, 19, 2, 1, "#e83848"); rect(9, 19, 2, 1, c > 0.9 ? "#5cff7a" : "#2a8a48");
      rect(13, 19, 5, 1, "#5c5474");
    });
    // 広い熱板の上ぶた
    part(() => {
      rect(5, y, 14, 1, "#fffaf0"); rect(3, y + 1, 18, 2, "#f4e4bc"); rect(3, y + 3, 18, 1, "#a8b4cc");
      rect(14, y + 1, 4, 1, "#2a9890"); px(14, y + 1, "#8cf0e0");
      px(5, y + 2, "#c8b080"); px(6, y + 2, "#c8b080");
    });
    part(() => { rect(7, y - 1, 2, 1, "#c7d2e6"); rect(15, y - 1, 2, 1, "#c7d2e6"); rect(7, y - 2, 10, 1, "#8d9ab8"); });
    // 左右へ噴き出す蒸気
    if (f >= 16 && f < 36) {
      const u = (f - 16) % 10;
      for (const side of [-1, 1]) {
        const x = side < 0 ? 4 - u * 0.1 : 19 + u * 0.1;
        const q = 12 - u * 0.5;
        dot(x, q, "#ffffff"); dot(x + side, q - 1, "#ffffff"); dot(x + side, q, "#e0ecff"); dot(x, q - 1, "#c0d0f0");
        if (u > 3) { dot(x, q - 3, "#c0d0f0"); dot(x + side, q + 1, "#c0d0f0"); }
      }
    }
    spark(20, 4, pulse(f, 40, 43, 45, 47), "#ffe066");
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
return electric_fabric_press_8bit;
},
function(){
const desk_calendar_flip_blocks_8bit = (() => {
  // 万年暦の積み木　12fps・48コマ
  const S = 24, N = 48;
  const DX = 0, DY = 0; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const second = f >= 24;
  const t = f % 24;
  const up = t >= 4 && t <= 16 ? Math.round(Math.sin((t - 4) / 12 * Math.PI) * 4) : 0;
  const flipped = t >= 10 ? !second : second;
  function cube(x, y, pips, ink) {
    rect(x + 1, y, 6, 2, '#ffffff');
    rect(x, y + 1, 6, 6, '#f1eef8');
    rect(x + 6, y + 1, 1, 5, '#b4abcb');
    rect(x, y + 6, 6, 1, '#cfc8e0');
    pips.forEach(([i, j]) => rect(x + i, y + j, 1, 1, ink));
  }
  cube(4, 7, [[1, 2], [4, 2], [1, 5], [4, 5]], '#2a62c8');
  cube(13, 7 - up, flipped ? [[1, 2], [4, 5]] : [[1, 2], [4, 2], [2, 3], [3, 4], [1, 5], [4, 5]], '#d8303c');
  if (t === 10) rect(13, 9 - up, 7, 1, '#ffd45a');
  rect(3, 14, 18, 1, '#f0b462');
  rect(3, 15, 18, 5, '#b96a2c');
  rect(3, 19, 18, 2, '#7e421e');
  rect(5, 15, 14, 3, '#f7cf8a');
  rect(5, 17, 14, 1, '#d99c52');
  rect(7, 16, 2, 1, '#d8303c');
  rect(11, 16, 2, 1, '#2f9a55');
  rect(15, 16, 2, 1, '#2a62c8');
  if (t >= 16 && t < 20) { fx(11, 6, '#f7a51c'); fx(21, 6, '#f7a51c'); fx(21, 11, '#f7a51c'); }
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
return desk_calendar_flip_blocks_8bit;
},
function(){
const rattan_daybed_canopy_8bit = (() => {
  // 籐の昼寝台　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 16; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 2;
  const l = Math.sin(a) > 0.3 ? 1 : 0;
  const r = Math.sin(a - 1.8) > 0.3 ? 1 : 0;
  const m = Math.sin(a - 0.9) > 0.5 ? 1 : 0;
  // 編み背もたれ
  oval(11.5, 11, 8.6, 8, '#d98c28');
  for (let y = 4; y <= 14; y++) {
    for (let x = 4; x <= 19; x++) {
      const u = (x - 11.5) / 7.2, v = (y - 11) / 6.4;
      if (u * u + v * v <= 1) px(x, y, (x + y) % 3 === 0 || (x - y + 48) % 3 === 0 ? '#f6c35a' : '#a9631c');
    }
  }
  // 支柱
  rect(2, 10, 2, 11, '#e9a33c');
  rect(20, 10, 2, 11, '#c27a22');
  rect(2, 9, 2, 1, '#ffd878');
  rect(20, 9, 2, 1, '#ffd878');
  // 枕
  [[7.5, l, 6], [15.5, r, 14]].forEach(([cx, p, hx]) => part(() => {
    oval(cx, 12 - p * 0.6, 3.2, 2 + p * 0.5, '#66c6ee');
    rect(hx, 11 - p, 3, 1, '#d6f4ff');
  }));
  // 敷布団
  rect(4, 14 - m, 16, 1, '#fffdf2');
  rect(4, 15 - m, 16, 2 + m, '#fbeccb');
  rect(4, 16, 16, 1, '#d8bf91');
  // 台座
  rect(4, 17, 16, 2, '#e9a33c');
  for (let x = 5; x < 20; x += 3) px(x, 18, '#8c4d16');
  const k = f % 24;
  if (k < 6) { fx(4 + k, 6, '#fff3b0'); }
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
return rattan_daybed_canopy_8bit;
},
function(){
const handheld_gps_navigator_8bit = (() => {
  // 登山用GPS　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 19; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // アンテナ
  rect(6, 2, 2, 4, '#5a5570');
  rect(6, 2, 2, 1, '#a49cbc');
  // 本体
  rect(6, 5, 12, 1, '#ffb347');
  rect(5, 6, 14, 15, '#f57c1f');
  rect(6, 21, 12, 1, '#b4480f');
  rect(5, 6, 1, 14, '#ffb347');
  rect(18, 7, 1, 13, '#b4480f');
  // 画面
  rect(7, 7, 10, 10, '#3b3550');
  rect(8, 8, 8, 8, '#7fd06a');
  art(8, 8, [
    "gg....gg",
    "..gg....",
    "....gg..",
    "g.....gg",
    ".gg.....",
    "...g....",
    "....gg..",
    "gg....gg"
  ], { g: '#2f8a44' });
  const k = f % 24;
  const rad = 1.5 + k / 6;
  if (k < 18) {
    for (let y = 8; y < 16; y++) for (let x = 8; x < 16; x++) {
      const d = Math.hypot(x - 11.5, y - 12);
      if (Math.abs(d - rad) < 0.5) px(x, y, k < 9 ? '#ffffff' : '#bfe9ff');
    }
  }
  art(10, 10, [
    ".BB.",
    ".BB.",
    "BBBB",
    "B..B"
  ], { B: '#1553d6' });
  // ボタン
  rect(7, 18, 2, 2, '#4a4460');
  rect(11, 18, 2, 2, k < 12 ? '#ffe27a' : '#4a4460');
  rect(15, 18, 2, 2, '#4a4460');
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
return handheld_gps_navigator_8bit;
},
function(){
const stomata_leaf_pores_8bit = (() => {
  // 葉の気孔　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 12; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const open = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
  oval(11.5, 11.5, 9.6, 9.6, '#b7e86a');
  // 周囲の表皮細胞の壁
  const walls = [[2, 8, 5, 9], [5, 9, 5, 13], [5, 13, 2, 15], [8, 2, 9, 4], [15, 2, 14, 4], [21, 8, 18, 9], [18, 9, 18, 13], [18, 13, 21, 15], [9, 19, 8, 21], [14, 19, 15, 21]];
  walls.forEach(w => line(w[0], w[1], w[2], w[3], '#74b83c'));
  oval(6, 5, 1, 1, '#d8f79a');
  oval(17, 18, 1, 1, '#d8f79a');
  // 二つの孔辺細胞
  const gap = 0.6 + open * 2.4;
  [-1, 1].forEach(side => part(() => {
    for (let y = 5; y <= 18; y++) {
      const v = (y - 11.5) / 7;
      const curve = Math.sqrt(Math.max(0, 1 - v * v));
      const outer = (4.6 + open * 1.4) * curve + 0.6;
      const w = (y - 11.5) / 5;
      const inner = gap * Math.sqrt(Math.max(0, 1 - w * w));
      for (let i = 0; i < 11; i++) {
        const d = i + 0.5;
        if (d > outer || d < inner) continue;
        const x = 11.5 + side * d;
        px(x, y, d < inner + 1 ? '#f4a0a0' : d > outer - 1 ? '#1f8a3c' : side < 0 ? '#48c04c' : '#34a844');
      }
    }
  }));
  for (let y = 7; y <= 16; y++) {
    const w = (y - 11.5) / 5;
    const inner = gap * Math.sqrt(Math.max(0, 1 - w * w));
    for (let x = 8; x <= 15; x++) if (Math.abs(x - 11.5) < inner) px(x, y, '#0e2c22');
  }
  const s = Math.round(open);
  [[8 - s, 9], [8 - s, 14], [15 + s, 9], [15 + s, 14]].forEach(p => px(p[0], p[1], '#c8f060'));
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
return stomata_leaf_pores_8bit;
},
function(){
const animal_mandarinfish_glow_8bit = (() => {
  // ニシキテグリ　12fps・48コマ
  const S = 24, N = 48;
  const DX = 12, DY = 14; // 詰める列と行（0は詰めなし）
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if ((DX && x === DX) || (DY && y === DY)) return;
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    if (c && x >= 1 && y >= 1 && x <= 22 && y <= 22) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    for (let y = 1; y <= 22; y++) {
      for (let x = 1; x <= 22; x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[j];
          if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (DX && x > DX) x--;
    if (DY && y > DY) y--;
    post.push([x, y, c]);
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!top[i] && base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
    top.forEach((c, i) => { if (c) base[i] = c; });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const res = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) res[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= 22 && y <= 22) res[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!res[i]) continue;
      ctx.fillStyle = res[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 2;
  const by = Math.round(Math.sin(a) * 1);
  const flap = Math.sin(a * 4);
  const tail = Math.round(Math.sin(a * 2));
  // 尾びれ
  poly([[7, 12 + by], [2, 7 + by + tail], [1.5, 16 + by + tail]], '#1e8fe0');
  line(3, 10 + by + tail, 6, 12 + by, '#ff8a1e');
  line(3, 14 + by + tail, 6, 13 + by, '#ff8a1e');
  // 背びれ
  poly([[7, 9 + by], [10, 3 + by], [12, 6 + by], [14, 5 + by], [15, 9 + by]], '#ff7a18');
  line(10, 4 + by, 10, 8 + by, '#2fd0ff');
  line(13, 6 + by, 13, 8 + by, '#2fd0ff');
  // 胴
  oval(13, 12.5 + by, 7.6, 5, '#ff8a1e');
  rect(19, 12 + by, 3, 3, '#ff8a1e');
  // 迷路縞
  const stripe = f % 16 < 8 ? '#2fe0ff' : '#5cc8ff';
  line(8, 10 + by, 11, 9 + by, stripe);
  line(11, 9 + by, 12, 11 + by, stripe);
  line(7, 13 + by, 9, 12 + by, stripe);
  line(8, 15 + by, 11, 16 + by, '#36e08a');
  line(15, 14 + by, 18, 16 + by, stripe);
  line(19, 13 + by, 21, 13 + by, '#1760c8');
  line(14, 8 + by, 16, 9 + by, '#36e08a');
  // 目
  oval(17.5, 10 + by, 2.2, 2.2, '#ffd23a');
  rect(17, 9 + by, 2, 2, '#251728');
  px(18, 9 + by, '#ffffff');
  px(20, 15 + by, '#c8440c');
  // 大きな胸びれ
  const tipY = 17 + by + Math.round(flap * 1.5);
  part(() => {
    poly([[12, 11.5 + by], [8, tipY - 2], [9, tipY + 1.5], [13, tipY + 1.5], [15, tipY - 2]], '#24b4f0');
    line(12, 13 + by, 9, tipY, '#ffb02e');
    line(13, 13 + by, 14, tipY - 1, '#ffb02e');
  });
  const k = f % 24;
  fx(21, 7 - Math.floor(k / 5), '#2a9ad8');
  if (k > 8) fx(18, 4 - Math.floor((k - 8) / 8), '#57c4f0');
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
return animal_mandarinfish_glow_8bit;
}
]);
