window.pixelBatch("8281-8bit",[
function(){
const raffia_sun_wall_mirror_8bit = (() => {
  // 太陽の光芒を編んだラフィア丸壁鏡　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const sway = wave(f, 24) * 0.09;
  layer(() => {
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + sway * (k % 2 ? 1 : -1);
      const r = k % 2 ? 7.8 : 9;
      const c = k % 2 ? "#c98a35" : "#f2c264";
      line(11.5 + Math.cos(a) * 5, 11.5 + Math.sin(a) * 5, 11.5 + Math.cos(a) * r, 11.5 + Math.sin(a) * r, c);
      line(11.5 + Math.cos(a + 0.18) * 5, 11.5 + Math.sin(a + 0.18) * 5, 11.5 + Math.cos(a) * (r - 1.4), 11.5 + Math.sin(a) * (r - 1.4), c);
    }
  });
  layer(() => {
    oval(11.5, 11.5, 6.4, 6.4, "#dd9f45");
    for (let k = 0; k < 16; k++) {
      const a = k * Math.PI / 8;
      px(11.5 + Math.cos(a) * 5.4, 11.5 + Math.sin(a) * 5.4, k % 2 ? "#ffe0a0" : "#a8661f");
    }
  });
  layer(() => {
    oval(11.5, 11.5, 3.9, 3.9, "#63b7ee");
    const sweep = f % 48 / 2 - 8;
    for (let y = 8; y < 16; y++) for (let x = 8; x < 16; x++) {
      if (((x - 11.5) / 3.9) ** 2 + ((y - 11.5) / 3.9) ** 2 > 1) continue;
      if (x + y >= 26) px(x, y, "#3a82c4");
      const d = x - y - Math.round(sweep);
      if (d === 0 || d === 1) px(x, y, "#ffffff");
    }
    px(9, 10, "#dff6ff");
    px(10, 9, "#dff6ff");
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return raffia_sun_wall_mirror_8bit;
},
function(){
const raw_damascus_steel_billet_8bit = (() => {
  // 波紋鋼の層が光る鍛造ダマスカス鋼塊　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const sweep = f % 48 * 0.8 - 7;
  function steel(x, y, v, pale, dark) {
    let c = Math.sin(v) > 0.05 ? pale : dark;
    const d = x + y * 0.8 - 8 - sweep;
    if (d >= 0 && d < 3) c = Math.sin(v) > 0.05 ? "#ffffff" : "#8fa6cc";
    px(x, y, c);
  }
  layer(() => {
    for (let y = 6; y < 11; y++) {
      const off = 10 - y;
      for (let x = 2 + off; x < 17 + off; x++) {
        steel(x, y, y * 2.1 + Math.sin(x * 0.8) * 2.2, "#dce6f7", "#5d6786");
      }
    }
  });
  layer(() => {
    for (let y = 11; y < 18; y++) {
      for (let x = 2; x < 17; x++) {
        steel(x, y, y * 1.7 + Math.sin(x * 0.75 + 1) * 2.4, "#aab6d0", "#343a58");
      }
    }
    for (let x = 17; x < 21; x++) {
      for (let y = 11 - (x - 16); y < 18 - (x - 16); y++) {
        steel(x, y, (y + x) * 1.6, "#66708f", "#2c3050");
      }
    }
    rect(2, 11, 15, 1, "#f2f6ff");
  });
  const t = f % 24;
  if (t < 10) {
    dot(19, 4, "#5f8fe0");
    if (t > 2 && t < 8) for (const [a, b] of [[18, 4], [20, 4], [19, 3], [19, 5]]) dot(a, b, "#8fbcff");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return raw_damascus_steel_billet_8bit;
},
function(){
const turkish_saz_baglama_8bit = (() => {
  // 細長い棹と丸胴が優雅なトルコ弦楽器サズ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    line(10, 12, 18, 4, "#a8602a");
    line(11, 12, 19, 4, "#6e3a1e");
    rect(18, 2, 3, 3, "#8c4a22");
    px(19, 3, "#c98a45");
    for (const [x, y] of [[17, 2], [21, 4], [19, 6]]) px(x, y, "#ffd877");
  });
  layer(() => {
    oval(7.8, 15.2, 5.2, 5.2, "#d48a3c");
    oval(10, 13, 3, 3, "#d48a3c");
    for (let y = 9; y < 21; y++) for (let x = 2; x < 15; x++) {
      if (g[y * S + x] !== "#d48a3c") continue;
      const u = (x + y + 1) % 4;
      px(x, y, u === 0 ? "#8c4a1c" : u === 2 ? "#f2b45c" : "#d48a3c");
    }
  });
  layer(() => {
    oval(8.4, 14.6, 3.5, 3.5, "#ffe0a2");
    rect(8, 14, 2, 2, "#4a2418");
    line(5, 16, 7, 18, "#6e3a1e");
  });
  const shake = f % 24 < 12 ? (f % 2 ? 1 : 0) : 0;
  line(6, 17, 10, 13, "#ffffff");
  line(10, 13, 18, 5, "#ffe9b8");
  if (shake) for (const [x, y] of [[13, 9], [15, 7]]) px(x, y, "#ffffff");
  const t = f % 24;
  if (t < 18) {
    const rise = Math.floor(t / 4);
    for (const [x, y, c] of [[15, 16, "#e0468a"], [18, 13, "#2f86e8"]]) {
      const yy = y - rise + (x === 18 ? 1 : 0);
      for (const [a, b] of [[0, 1], [1, 1], [0, 2], [1, 2], [1, 0], [1, -1], [2, -1]]) dot(x + a, yy + b, c);
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return turkish_saz_baglama_8bit;
},
function(){
const brass_tofu_skimmer_net_8bit = (() => {
  // 豆腐をそっと掬う真鍮細網の丸杓子　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    line(15, 14, 20, 5, "#d9a441");
    line(16, 15, 21, 6, "#9a6a24");
    px(18, 9, "#f7dc8a");
    px(19, 8, "#5f4420");
  });
  layer(() => {
    oval(10, 16, 7.6, 4.2, "#ffc93c");
    for (let y = 12; y < 21; y++) for (let x = 2; x < 19; x++) {
      if (((x - 10) / 6.2) ** 2 + ((y - 16) / 3) ** 2 > 1) continue;
      px(x, y, (x + y) % 2 ? "#8a5a12" : "#e6a524");
    }
    rect(6, 20, 9, 1, "#b87d18");
    px(3, 15, "#fff2a8");
    px(4, 14, "#fff2a8");
  });
  const j = f % 24 < 12 ? Math.round(wave(f, 8)) : 0;
  layer(() => {
    rect(6 + j, 9, 7, 2, "#ffffff");
    rect(6, 11, 7, 5, "#fff6dc");
    rect(11, 11, 2, 5, "#dccfae");
    rect(6, 15, 5, 1, "#efe4c4");
    px(7 + j, 9, "#ffffff");
    g[9 * S + 6 + j] = "";
    g[9 * S + 12 + j] = "";
  });
  for (let k = 0; k < 4; k++) {
    for (const [x, s] of [[7, 0], [12, 3]]) {
      if ((k - Math.floor(f / 3) + s + 48) % 8 >= 5) continue;
      dot(x + wave(f, 16, k * 1.4 + s), 6 - k, "#8f9cc0");
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return brass_tofu_skimmer_net_8bit;
},
function(){
const fx_ocean_biolum_ripple_8bit = (() => {
  // 夜光虫の蒼白い光輪が広がる水面波紋　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    oval(11.5, 14, 8.8, 6.2, "#152a78");
    for (let y = 8; y < 21; y++) for (let x = 2; x < 22; x++) {
      const d = Math.hypot((x - 11.5) / 8.8, (y - 14) / 6.2);
      if (d > 1) continue;
      for (let k = 0; k < 3; k++) {
        const p = (f / 24 + k / 3) % 1;
        const gap = Math.abs(d - (0.18 + p * 0.8));
        if (gap < 0.085) px(x, y, p < 0.35 ? "#d8ffff" : p < 0.7 ? "#2fe6f2" : "#1d9be0");
      }
    }
  });
  const bob = Math.round(wave(f, 24));
  layer(() => {
    art(10, 5 + bob, [".WW.", ".CC.", "WCCB", "CCCB", ".BB."], { W: "#e6ffff", C: "#38e4f4", B: "#1a78d8" });
  });
  const spots = [[4, 7], [19, 6], [17, 3], [6, 4], [20, 10], [3, 11]];
  spots.forEach(([x, y], i) => {
    const t = (f + i * 7) % 24;
    if (t >= 10) return;
    dot(x, y, "#1668d8");
    if (t > 2 && t < 7) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, "#22b8e8");
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return fx_ocean_biolum_ripple_8bit;
},
function(){
const seahorse_prehensile_tail_8bit = (() => {
  // くるんと巻くタツノオトシゴの尾　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const end = Math.PI * (2.35 + 0.4 * wave(f, 48));
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    pts.push([14.5 + Math.sin(u * Math.PI / 2) * 3.8, 4 + u * 9]);
  }
  for (let a = 0.12; a <= end; a += 0.12) {
    const r = 6.8 * Math.exp(-0.19 * a);
    pts.push([11.5 + Math.cos(a) * r, 13 + Math.sin(a) * r]);
  }
  layer(() => {
    let len = 0;
    pts.forEach(([x, y], i) => {
      if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
      const w = Math.max(0.6, 2.3 - len * 0.064);
      const band = len % 3 < 0.9;
      oval(x, y, w, w, band ? "#a85a14" : "#f6b52c");
      if (!band && w > 1.2) px(x - 0.7, y - 0.7, "#ffe47a");
    });
  });
  layer(() => {
    rect(12, 2, 5, 2, "#ffd24a");
    px(13, 2, "#fff0a0");
  });
  const t = f % 24;
  if (t < 14) {
    const [a, b] = t < 7 ? [[4, 9], [7, 3]] : [[5, 5], [3, 15]];
    for (const [x, y] of [a, b]) {
      dot(x, y, "#1f8fe0");
      if (t % 7 > 1 && t % 7 < 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, "#4cc4f4");
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return seahorse_prehensile_tail_8bit;
},
function(){
const watch_mainspring_winder_8bit = (() => {
  // 時計ぜんまいを巻き収める真鍮筒具　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    rect(12, 16, 4, 3, "#c98a1e");
    rect(10, 19, 8, 2, "#e8ac2c");
    rect(11, 19, 3, 1, "#ffe27a");
  });
  layer(() => {
    rect(5, 9, 5, 3, "#e8ac2c");
    rect(5, 9, 5, 1, "#ffe27a");
    rect(5, 11, 5, 1, "#a86c14");
  });
  layer(() => {
    oval(14, 10.5, 6.6, 6.6, "#e8ac2c");
    for (let y = 4; y < 18; y++) for (let x = 7; x < 21; x++) {
      if (Math.hypot(x - 14, y - 10.5) > 5.4 && x + y > 27) px(x, y, "#a86c14");
    }
    oval(14, 10.5, 4.9, 4.9, "#332a52");
    const tight = 0.3 + 0.05 * wave(f, 48);
    for (let a = 0; a < Math.PI * 3.6; a += 0.12) {
      const r = 0.8 + a * tight;
      const t = a + f / 24 * Math.PI * 2;
      if (r < 4.6) px(14 + Math.cos(t) * r, 10.5 + Math.sin(t) * r, r % 2 < 1 ? "#f2f6ff" : "#a9b8d8");
    }
    px(9, 7, "#fff6c0");
    px(10, 6, "#fff6c0");
  });
  const a = f / 16 * Math.PI * 2;
  const ky = Math.round(10 + Math.sin(a) * 4.5);
  layer(() => {
    line(4, 10, 4, ky, "#dfe8f5");
  });
  layer(() => {
    rect(2, ky - 1, 3, 3, Math.cos(a) > 0 ? "#b4622a" : "#8c4420");
    px(2, ky - 1, "#f0a860");
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return watch_mainspring_winder_8bit;
},
function(){
const char_gold_leaf_beater_8bit = (() => {
  // 金箔を極薄に打ち伸ばす金箔打ち職人　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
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
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  const t = f % 16;
  const lift = t < 9 ? Math.min(1, t / 6) : t < 11 ? 1 - (t - 8) / 3 : 0;
  const hit = t >= 11 && t < 15;
  layer(() => {
    rect(13, 17, 9, 3, "#8e93ab");
    rect(13, 17, 9, 1, "#c7cbdc");
    rect(13, 15, 8, 2, "#fff0c8");
    rect(14, 15, 6, 1, "#ffc81e");
    px(16, 15, "#fff7a0");
  });
  layer(() => {
    rect(4, 11, 7, 6, "#2c4aa0");
    rect(4, 11, 2, 6, "#4670cc");
    rect(3, 17, 10, 3, "#22336e");
    rect(3, 17, 6, 1, "#4670cc");
    px(7, 11, "#f2f5ff");
    px(8, 12, "#f2f5ff");
    px(9, 11, "#f2f5ff");
  });
  layer(() => {
    art(3, 3, [
      "..HHHH...",
      ".HHHHHHH.",
      "WWWWWWRWW",
      "WHHSSSSS.",
      "WHSSSKSS.",
      ".HSSSKSSS",
      ".HSSPSSS.",
      "..SSSSM.."
    ], { H: "#4a2a38", W: "#ffffff", R: "#e8343f", S: "#ffc99a", K: "#251728", P: "#ff8f80", M: "#a8384a" });
  });
  const hx = Math.round(14 - lift * 1), hy = Math.round(12 - lift * 5);
  layer(() => {
    line(8, 12, hx - 1, hy + 1, "#4670cc");
    line(8, 13, hx - 1, hy + 2, "#2c4aa0");
  });
  layer(() => {
    rect(hx + 1, hy, 4, 3, "#c07c3a");
    rect(hx + 1, hy, 4, 1, "#f0b46a");
    px(hx + 4, hy + 2, "#8c5220");
  });
  layer(() => {
    rect(hx - 1, hy + 1, 2, 2, "#ffc99a");
  });
  if (hit) {
    const s = t - 11;
    for (const [x, y] of [[12 - s, 14 - s], [21, 11 - s], [20, 6 + s], [12, 8 - s]]) {
      dot(x, y, "#f0a800");
      if (s < 2) {
        dot(x + 1, y, "#ffd21e");
        dot(x, y - 1, "#ffd21e");
      }
    }
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return char_gold_leaf_beater_8bit;
},
function(){
const chalk_flint_band_cliff_8bit = (() => {
  // 白亜の崖に黒い火打石の帯が走る地形　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    art(3, 6, [
      "WWWWWWWWWWWWWWWggg",
      "WWWWWWWWWWWWWWWggg",
      "WWWWWWWWWWWWWWgggg",
      ".WWWWWWWWWWWWWgggg",
      ".WWWWWWWWWWWWWgggg",
      "WWWWWWWWWWWWWWgggg",
      "WWWWWWWWWWWWWWWggg",
      "WWWWWWWWWWWWWWWggg",
      "WWWWWWWWWWWWWWWggg",
      "WWWWWWWWWWWWWWgggg",
      "WWWWWWWWWWWWWWgggg",
      "WWWWWWWWWWWWWWWggg"
    ], { W: "#ffffff", g: "#bcc5e0" });
    for (const [x, y, h] of [[6, 8, 3], [12, 7, 4], [8, 15, 3], [15, 15, 3]]) rect(x, y, 1, h, "#d3daee");
    for (const x of [3, 6, 9, 12, 15, 18]) {
      const y = x === 9 || x === 15 ? 13 : 12;
      rect(x, y, 2, 2, "#3c3c54");
      px(x, y, "#8486a2");
    }
    rect(3, 11, 18, 1, "#e6eaf8");
  });
  layer(() => {
    rect(3, 5, 18, 2, "#38a83c");
    rect(3, 5, 18, 1, "#7cdc4c");
    for (let i = 0; i < 9; i++) {
      const x = 3 + i * 2;
      const lean = Math.round(wave(f, 24, -i * 0.6) * 0.8);
      px(x + lean, 3 + i % 2, "#7cdc4c");
      px(x, 4, "#38a83c");
    }
    px(5, 7, "#38a83c");
    px(13, 7, "#38a83c");
    px(17, 7, "#2a7a3c");
  });
  layer(() => {
    rect(3, 18, 18, 3, "#1f74d0");
    for (let x = 3; x < 21; x++) {
      const v = (x + Math.floor(f / 3)) % 8;
      if (v < 3) px(x, 18, "#ffffff");
      else if (v < 5) px(x, 18, "#7fd4ff");
      if ((x - Math.floor(f / 4) + 48) % 6 < 2) px(x, 20, "#3fa4ee");
    }
    g[20 * S + 3] = "";
    g[20 * S + 20] = "";
  });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return chalk_flint_band_cliff_8bit;
},
function(){
const bg_clockmaker_attic_window_8bit = (() => {
  // 大時計の裏側から夕暮れの街を望む景　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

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
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function layer(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) g[i] = K;
      }
    }
  }

  function scene(f) {
  layer(() => {
    rect(3, 3, 18, 18, "#6e3826");
    for (const x of [3, 4, 19, 20]) rect(x, 3, 1, 18, x % 2 ? "#8a4a30" : "#552a22");
    rect(3, 20, 18, 1, "#3e1f1c");
  });
  layer(() => {
    for (let y = 4; y < 20; y++) for (let x = 4; x < 20; x++) {
      if (Math.hypot(x - 11.5, y - 11.5) > 7.8) continue;
      let c = y < 7 ? "#5a3a8c" : y < 9 ? "#a84a8c" : y < 11 ? "#ee5c64" : y < 13 ? "#ff9040" : "#ffc850";
      for (const [cy, off, w] of [[7, 0, 5], [10, 9, 4]]) {
        const v = (x + off + Math.floor(f / 3)) % 16;
        if (y === cy && v < w) c = cy === 7 ? "#d478a8" : "#ffc090";
      }
      const roof = [15, 14, 13, 14, 15, 15, 12, 11, 14, 15, 13, 13, 16, 15, 14, 15][x - 4];
      if (y >= roof) c = "#3c2458";
      if (y > roof + 1 && y % 2 === 0 && x % 3 === 0) c = "#ffe070";
      px(x, y, c);
    }
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      px(11.5 + Math.cos(a) * 7, 11.5 + Math.sin(a) * 7, "#2a1630");
    }
    const m = f / 48 * Math.PI * 2 - Math.PI / 2;
    line(11.5, 11.5, 11.5 + Math.cos(m) * 5.5, 11.5 + Math.sin(m) * 5.5, "#2a1630");
    line(11.5, 11.5, 8, 9, "#2a1630");
    rect(11, 11, 2, 2, "#ffd23a");
  });
  for (const [cx, cy, dir] of [[17, 6, 1], [6, 17, -1]]) {
    layer(() => {
      oval(cx, cy, 2.3, 2.3, "#f0b02c");
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + dir * f / 48 * Math.PI * 2;
        px(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, "#f0b02c");
      }
      px(cx - 1, cy - 1, "#fff0a0");
      px(cx, cy, "#5a2a18");
    });
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bg_clockmaker_attic_window_8bit;
}
]);
