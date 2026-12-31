window.pixelBatch("8421-8bit",[
function(){
const japanese_binzasara_8bit = (() => {
  // びんざさら　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const wv = i => {
      const t = (f % 24) * 0.8 - 3 - i;
      return t > -3 && t < 3 ? Math.round(Math.cos(t * Math.PI / 6) * 2) : 0;
    };
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + i / 10 * Math.PI;
      const h = wv(i);
      const x0 = 11.5 + Math.cos(a) * 4.2, y0 = 13 + Math.sin(a) * 4.2 - h;
      const x1 = 11.5 + Math.cos(a) * (8.6), y1 = 13 + Math.sin(a) * 8.6 - h;
      L(x0, y0, x1, y1, i % 2 ? '#e8b868' : '#fff0c8');
      px(x1, y1, h > 1 ? '#ffffff' : '#c88c40');
      px((x0 + x1) / 2, (y0 + y1) / 2, i % 2 ? '#fff0c8' : '#ffffff');
    }
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + i / 14 * Math.PI;
      px(11.5 + Math.cos(a) * 5.4, 13 + Math.sin(a) * 5.4 - wv(i * 10 / 14), i % 2 ? '#ffffff' : '#e02838');
    }
    [[3, 0], [17, 10]].forEach(([x, i]) => {
      const y = 13 - wv(i);
      R(x, y, 4, 7, '#e02838'); R(x, y, 1, 7, '#ff7868'); R(x + 3, y, 1, 7, '#98182c');
      R(x, y + 1, 4, 1, '#ffd048'); R(x, y + 5, 4, 1, '#ffd048');
    });
    const n = (x, y, c, o) => {
      const t = (f + o) % 24;
      if (t > 17) return;
      const yy = y - Math.floor(t / 6);
      dot(x, yy, c); dot(x + 1, yy, c); dot(x + 1, yy - 1, c); dot(x + 1, yy - 2, c); dot(x + 2, yy - 2, c);
    };
    n(7, 18, '#e8408c', 0); n(13, 18, '#3868e8', 12);
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return japanese_binzasara_8bit;
},
function(){
const boxing_ring_turnbuckle_8bit = (() => {
  // リングのコーナー金具　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const t = f % 24;
    const d = t < 8 ? Math.round(t / 4) : t < 11 ? 2 : t < 14 ? -1 : t < 17 ? 1 : 0;
    R(10, 3, 4, 17, '#8892b0'); R(10, 3, 1, 17, '#e8f0ff'); R(13, 3, 1, 17, '#565c7c');
    R(10, 2, 4, 1, '#c8d2e8');
    R(6, 20, 12, 1, '#565c7c'); R(8, 19, 8, 1, '#aab4cc');
    const col = [['#e02838', '#ff8078', '#981830'], ['#f0f4ff', '#ffffff', '#aab4cc'], ['#2868e0', '#70b0ff', '#183c98']];
    col.forEach(([c, hi, lo], i) => {
      const y = 4 + i * 6;
      const dx = i === 1 ? -d : d;
      R(3, y + 1, 2, 2, c); R(19, y + 1, 2, 2, c); R(3, y + 1, 2, 1, hi); R(19, y + 1, 2, 1, hi);
      R(5, y, 2, 4, '#c8d2e8'); R(17, y, 2, 4, '#c8d2e8'); R(5, y + 3, 2, 1, '#70789c'); R(17, y + 3, 2, 1, '#70789c');
      R(7, y + 1, 3, 2, '#565c7c'); R(14, y + 1, 3, 2, '#565c7c');
      px(7 + Math.floor(f / 3) % 3, y + 1, '#e8f0ff'); px(16 - Math.floor(f / 3) % 3, y + 1, '#e8f0ff');
      R(9 + dx, y, 6, 4, c); R(9 + dx, y, 6, 1, hi); R(9 + dx, y + 3, 6, 1, lo); R(14 + dx, y, 1, 4, lo);
      px(10 + dx, y + 1, '#ffffff');
    });
    if (t >= 11 && t < 16) { dot(7, 2, '#ffe060'); dot(16, 2, '#ffe060'); dot(6, 3, '#ffe060'); dot(17, 3, '#ffe060'); }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return boxing_ring_turnbuckle_8bit;
},
function(){
const japanese_maekake_apron_8bit = (() => {
  // 藍染の前掛け　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(3, 4, 18, 3, '#f8f4ff');
    for (let x = 3; x <= 20; x++) for (let y = 4; y <= 6; y++) if ((x + y) % 6 < 3) px(x, y, '#e02838');
    R(5, 7, 14, 10, '#1c2c78'); R(5, 7, 14, 1, '#3c58b8'); R(5, 8, 1, 9, '#3c58b8'); R(18, 8, 1, 9, '#101c50');
    A(8, 9, [
      "..WWWW..",
      ".W....W.",
      "W..WW..W",
      "W.WWWW.W",
      "W..WW..W",
      ".W....W.",
      "..WWWW.."
    ], { W: '#f8f4ff' });
    const k = Math.round(wave(f, 48));
    R(15, 2, 4, 3, '#e02838'); px(16, 2, '#ff8880'); R(16, 3, 1, 1, '#98182c');
    L(17, 5, 18 + k, 9, '#e02838'); L(18, 5, 19 + k, 9, '#98182c'); px(18 + k, 10, '#f8f4ff'); px(19 + k, 10, '#f8f4ff');
    R(5, 17, 14, 1, '#f8f4ff');
    for (let i = 0; i < 7; i++) {
      const s = wave(f, 24, -i * 0.55);
      const d = s > 0.45 ? 1 : s < -0.45 ? -1 : 0;
      const x = 5 + i * 2;
      px(x, 18, '#f8f4ff'); px(x + d * 0, 19, '#e0e4f8'); px(x + d, 20, '#b8c0e0');
    }
    const gl = Math.floor(f / 2) % 24;
    for (let i = 0; i < 9; i++) {
      const x = gl + 3 - Math.floor(i / 2), y = 8 + i;
      if (g[y * N + x] === '#1c2c78') px(x, y, '#2c449c');
    }
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return japanese_maekake_apron_8bit;
},
function(){
const thai_pandan_iced_tea_8bit = (() => {
  // パンダン冷茶　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, period, phase = 0) {
    return Math.sin(t / period * Math.PI * 2 + phase);
  }

  function scene(f) {
    R(4, 19, 16, 2, '#8a5428'); R(5, 19, 12, 1, '#c88c48');
    R(5, 8, 13, 10, '#c8ecf8'); R(6, 18, 11, 2, '#c8ecf8');
    R(6, 10, 11, 8, '#78d848'); R(7, 16, 9, 2, '#48b038'); R(6, 10, 11, 1, '#c8ff90');
    const ice = (x, y, o) => {
      const q = Math.round(wave(f, 24, o));
      R(x, y + q, 4, 4, '#d8fff0'); R(x + 1, y + 1 + q, 3, 3, '#a8ecc0'); px(x, y + q, '#ffffff'); px(x + 1, y + q, '#ffffff');
    };
    ice(7, 11, 0); ice(12, 13, Math.PI);
    R(6, 9, 1, 8, '#ffffff'); R(17, 9, 1, 9, '#88bcd8'); R(5, 8, 13, 1, '#ffffff'); R(5, 9, 1, 9, '#e8faff');
    const s = Math.round(wave(f, 48));
    L(12, 14, 14, 7, '#187830'); L(13, 14, 15, 7, '#2c9c38');
    A(10 + s, 2, [
      "..GG.....LL",
      "..LGG..LLG.",
      "...LGGLGG..",
      "....GLLD...",
      "...GDLLGD..",
      "....DGGD..."
    ], { G: '#38b038', L: '#90e848', D: '#146828' });
    const sh = (Math.floor(f / 2)) % 24;
    if (sh < 9) { px(7 + sh, 10, '#ffffff'); px(8 + sh, 10, '#ffffff'); }
    if (f % 24 >= 14 && f % 24 < 20) { dot(3, 9, '#ffffff'); dot(2, 9, '#90e0ff'); dot(4, 9, '#90e0ff'); dot(3, 8, '#90e0ff'); dot(3, 10, '#90e0ff'); }
    if (f % 48 >= 8 && f % 48 < 30) px(16, 11 + Math.floor((f % 48 - 8) / 4), '#f0ffff');
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return thai_pandan_iced_tea_8bit;
},
function(){
const mini_wooden_loom_toy_8bit = (() => {
  // 子ども用の織り機　12fps・48コマ
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c;
  }
  function R(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function A(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) px(x + i, y + j, pal[row[i]]);
    });
  }

  function scene(f) {
    R(3, 3, 18, 2, '#f0c078'); R(3, 3, 18, 1, '#ffe0a8'); R(3, 19, 18, 2, '#d89c54');
    R(3, 5, 2, 14, '#f0c078'); R(19, 5, 2, 14, '#d89c54');
    [[3, 3], [19, 3], [3, 19], [19, 19]].forEach(([x, y]) => { R(x, y, 2, 2, '#a86428'); px(x, y, '#ffd090'); });
    R(5, 5, 14, 14, '#584868');
    for (let x = 5; x <= 18; x += 2) R(x, 5, 1, 14, '#f8f4ff');
    const cols = ['#e83048', '#ff9028', '#ffd830', '#38c050', '#2890f0', '#8850d8'];
    const rows = 4;
    for (let j = 0; j < rows; j++) {
      const y = 18 - j;
      R(5, y, 14, 1, cols[j]);
      for (let x = 5 + (j % 2); x <= 18; x += 4) px(x, y, '#ffffff');
    }
    const t = f % 48;
    const right = t < 24;
    const p = Math.min(1, (t % 24) / 18);
    const e = (1 - Math.cos(p * Math.PI)) / 2;
    const x = Math.round(right ? 3 + e * 12 : 15 - e * 12);
    const c = right ? cols[4] : cols[5];
    const end = right ? Math.min(18, x) : Math.max(5, x + 5);
    if (right) R(5, 14, Math.max(0, end - 4), 1, c);
    else { R(5, 14, 14, 1, cols[4]); R(end, 13, Math.max(0, 19 - end), 1, c); }
    if (right && t >= 20) R(5, 14, 14, 1, c);
    const y = right ? 10 : 9;
    A(x, y, [".TTTT.", "TccccT", ".TTTT."], { T: '#c87830', c: c });
    px(x + 1, y, '#ffd090'); px(x + 2, y + 1, '#ffffff');
  }

  return function(frame = 0) {
    g = new Array(N * N).fill("");
    post = [];
    scene(((Math.floor(frame) % 48) + 48) % 48);
    ctx.clearRect(0, 0, N, N);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || g[i - N] || g[i + N])) c = "#251728";
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mini_wooden_loom_toy_8bit;
},
function(){
const moving_sand_art_frame_8bit = (() => {
  // 色砂の山が育つ砂絵の額　12fps・48コマ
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
    rect(4, 19, 4, 2, "#7a3c1c"); rect(15, 19, 4, 2, "#7a3c1c");
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      const d = Math.hypot(x - 11, y - 11);
      if (d <= 9.2) px(x, y, d > 7.6 ? (x + y < 17 ? "#e09a50" : x + y > 27 ? "#7a3c1c" : "#ac602c") : d > 6.8 ? "#56281a" : y < 9 ? "#e4f8ff" : "#bfe8f8");
    }
    const grow = Math.round(1 - Math.cos(f * Math.PI / 24));
    for (let x = 5; x <= 17; x++) {
      const ridge = Math.min(12 + Math.abs(x - 8), 11 + Math.abs(x - 14));
      const gold = 16 - Math.max(0, grow - Math.floor(Math.abs(x - 11) / 2));
      for (let y = 8; y <= 17; y++) {
        if (Math.hypot(x - 11, y - 11) > 6.8) continue;
        if (y >= gold) px(x, y, (x + y) % 4 === 0 ? "#fff09a" : "#f0ac20");
        else if (y >= ridge) px(x, y, y === ridge && (Math.abs(x - 8) < 2 || Math.abs(x - 14) < 2) ? "#ffffff" : x < 8 || (x > 11 && x < 14) ? "#3a8cd8" : "#1e5aac");
      }
    }
    [[9, "#e89410", 0], [11, "#2468c0", 5], [13, "#ffffff", 9]].forEach(([x, c, s]) => {
      for (let k = 0; k < 2; k++) {
        const y = 5 + (f + s + k * 6) % 12;
        if (y < 15 - (x === 11 ? grow : 0)) { px(x, y, c); px(x, y - 1, c); }
      }
    });
    const b = Math.round(wave(f, 24));
    px(7, 9 + b, "#ffffff"); px(15, 8 - b, "#ffffff");
    px(7, 7, "#ffffff"); px(8, 6, "#ffffff");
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
return moving_sand_art_frame_8bit;
},
function(){
const raw_walnut_burl_slab_8bit = (() => {
  // 瘤杢の胡桃銘木板　12fps・48コマ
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
    const map = [
      "..bbbb.....bbbbb...",
      ".bbbbbbbbbbbbbbbbb.",
      "bbbbbbbbbbbbbbbbbbb",
      ".bbbbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbbbb.",
      "bbbbbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbbbbb",
      ".bbbbbbbbbbbbbbbbbb",
      "bbbbbbbbbbbbbbbbbb.",
      ".bbbbbbbbbbbbbbbb..",
      "...bbbbbb..bbbbb..."
    ].map(r => r.split(""));
    const put = (x, y, rows) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== "." && map[y + j] && map[y + j][x + i] === "b") map[y + j][x + i] = row[i];
    });
    put(1, 1, [".dddd.", "dccccd", "dcddcd", "dcdccd", "dcdddd", ".dccc."]);
    put(11, 4, [".dddd.", "dccccd", "dcddcd", "dccdcd", "ddddcd", ".cccd."]);
    put(7, 1, ["cddc", "dccd", ".dd."]);
    put(13, 1, [".ccc", "cddc", ".cc."]);
    put(6, 7, [".ddd.", "dcccd", ".ddd."]);
    put(1, 8, ["cc..", "..cc"]);
    put(15, 9, ["cc"]);
    const base = { b: "#96521e", c: "#d08a40", d: "#4c200e" };
    const gloss = { b: "#c07c38", c: "#ffd690", d: "#7c3c18" };
    for (let x = 0; x < 19; x++) {
      let low = -1;
      map.forEach((row, j) => { if (row[x] !== ".") low = j; });
      if (low >= 0) { px(x + 2, low + 6, "#6c3414"); px(x + 2, low + 7, x % 3 ? "#38180a" : "#6c3414"); px(x + 2, low + 8, x % 4 ? "" : "#38180a"); }
    }
    map.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const band = i + j + 8 - f;
        px(i + 2, j + 5, (band >= 0 && band < 3 ? gloss : base)[row[i]]);
      }
    });
    spark(15, 7, f - 34, "#ffd870");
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
return raw_walnut_burl_slab_8bit;
},
function(){
const wax_hand_dip_carnival_8bit = (() => {
  // 虹色の蝋手形　12fps・48コマ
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
    const b = Math.round(0.5 - 0.5 * wave(f, 48, Math.PI / 2));
    rect(2, 15, 19, 6, "#7a50c0"); rect(2, 15, 19, 1, "#c4a8f4"); rect(2, 20, 19, 1, "#4e3288");
    rect(3, 16, 5, 3, "#e83848"); rect(9, 16, 5, 3, "#2a90ec"); rect(15, 16, 5, 3, "#ffca20");
    rect(3, 16, 3, 1, "#ff909a"); rect(9, 16, 3, 1, "#90d4ff"); rect(15, 16, 3, 1, "#fff090");
    const hand = [
      "......rr.....",
      "...rr.rr.rr..",
      "...rr.rr.rr.r",
      "...oo.oo.oo.o",
      "...oo.oo.oo.o",
      "yy.oooooooooo",
      "yyyyyyyyyyyyy",
      ".yyyggggggggg",
      "..ggggggggggg",
      "....bbbbbbbb.",
      "....bbbbbbbb.",
      ".....pppppp.."
    ];
    const pal = { r: "#f0304c", o: "#ff8820", y: "#ffd820", g: "#38c858", b: "#2494f0", p: "#9854e0" };
    const hi = { r: "#ffa0ac", o: "#ffcc88", y: "#fff8a8", g: "#a8f4b0", b: "#a0e0ff", p: "#d8b0ff" };
    hand.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const band = i + j + 4 - f % 24 * 1.25;
        const edge = i === 0 || row[i - 1] === ".";
        px(i + 5, j + 2 + b, (edge && j > 0 || band >= 0 && band < 2 ? hi : pal)[row[i]]);
      }
    });
    for (let s = 0; s < 2; s++) {
      const x = s ? 20 : 2, t = (f + s * 8) % 16;
      for (let k = 0; k < 3; k++) {
        const y = 12 - t * 0.55 - k;
        dot(x + Math.round(wave(y, 6, s * 2) * 0.7), y, "#968db3");
      }
    }
    spark(19, 4, f - 20, "#ffc020");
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
return wax_hand_dip_carnival_8bit;
},
function(){
const electric_turkish_coffee_pot_8bit = (() => {
  // 電動トルコ珈琲ポット　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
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
    rect(3, 18, 16, 3, "#3c3450"); rect(3, 18, 16, 1, "#7a708c");
    const lit = f % 16 < 11;
    rect(6, 19, 10, 1, lit ? "#ff3c30" : "#b82430");
    if (lit) rect(8, 19, 4, 1, "#ffa060");
    line(15, 10, 20, 5, "#453a58"); line(15, 11, 20, 6, "#2e2440"); px(19, 5, "#8a7ea8"); px(20, 4, "#453a58");
    rect(6, 10, 10, 1, "#ffb070"); rect(7, 11, 8, 1, "#c8622c");
    ell(11, 14.5, 7, 3.6, "#d46c30");
    rect(14, 13, 3, 4, "#a4461c"); px(17, 15, "#a4461c");
    px(6, 13, "#ffc488"); px(6, 14, "#ffc488"); px(7, 12, "#ffc488"); px(5, 15, "#ffa060");
    rect(7, 17, 9, 1, "#8c3818");
    rect(6, 9, 10, 1, "#ffd0a0");
    const p = pulse(f, 4, 22, 32, 44), h = Math.round(p * 3);
    rect(7, 8, 8, 1, "#6a3014");
    if (h > 0) {
      ell(10.5, 8, 4.2, h + 0.4, "#d89c5c");
      rect(7, 8, 8, 1, "#9c5a2a");
      px(9, 8 - h, "#fff0cc"); px(10, 8 - h, "#fff0cc");
      if (f % 8 < 4) px(12, 8 - h + 1, "#fff0cc"); else px(8, 7, "#fff0cc");
    }
    for (let k = 0; k < 3; k++) {
      const y = 4 - k - Math.floor(f / 4) % 2;
      if (h < 2) dot(9 + Math.round(wave(k + f / 6, 4)), y + 2, "#968db3");
      else if (f % 12 < 8) dot(5 + k % 2, 6 - k - Math.floor(f % 12 / 3), "#968db3");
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
return electric_turkish_coffee_pot_8bit;
},
function(){
const fixative_mouth_atomizer_8bit = (() => {
  // 定着液の吹き管　12fps・48コマ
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
    rect(6, 13, 9, 8, "#c4ecf4"); rect(6, 16, 9, 4, "#f0a020"); rect(6, 16, 9, 1, "#ffd460");
    rect(6, 20, 9, 1, "#7aa8c0"); rect(7, 14, 1, 5, "#ffffff"); px(13, 18, "#c87410");
    rect(8, 12, 5, 2, "#c89c3c"); rect(8, 12, 5, 1, "#f4d074");
    rect(10, 6, 1, 13, "#f0f4ff"); rect(11, 6, 1, 13, "#8490b4");
    rect(3, 5, 8, 1, "#f0f4ff"); rect(3, 6, 8, 1, "#8490b4");
    rect(2, 4, 2, 4, "#aab6d4"); rect(2, 4, 2, 1, "#f0f4ff");
    ell(11, 5.5, 1.6, 1.6, "#e0ac38"); px(10, 5, "#fff0a0");
    px(10, 17 - Math.floor(f / 2) % 6, "#ffc840");
    for (let i = 0; i < 12; i++) {
      const t = (f + i * 4) % 16, lane = i % 3 - 1;
      const x = 13 + t * 0.52, y = 5 + lane * t * 0.3 + (i % 2) * 0.6;
      dot(x, y, i % 2 ? "#5c88d0" : "#8cb4ec");
      if (t > 6 && i % 4 === 0) { dot(x - 1, y, "#b4d0f8"); dot(x, y - 1, "#ffffff"); }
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
return fixative_mouth_atomizer_8bit;
}
]);
