window.pixelBatch("8181-8bit",[
function(){
const vorticella_spring_stalk_8bit = (() => {
  // ツリガネムシ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const c = pulse(f, 24, 28, 32, 46);
  const top = 4 + Math.round(c * 6);
  // 付着部
  ell(11.5, 20, 5, 1.2, "#7a9a34");
  px(9, 20, "#b6d85a");
  // 螺旋バネの柄
  const y0 = top + 8, y1 = 19;
  const turns = 2.5;
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const x = 11.5 + Math.sin(t * turns * Math.PI * 2) * (1.6 + c * 1.6);
    px(x, y0 + (y1 - y0) * t, Math.cos(t * turns * Math.PI * 2) > 0 ? "#bdf6f2" : "#3fa9bc");
  }
  // 釣鐘型の体
  poly([[4.5, top + 1], [18.5, top + 1], [17, top + 5], [13.5, top + 8.5], [9.5, top + 8.5], [6, top + 5]], "#8fe4ea");
  box(6, top + 2, 1, 3, "#e8ffff");
  line(16, top + 3, 13, top + 7, "#4bbccc");
  box(5, top + 1, 13, 1, "#e8ffff");
  ell(12.5, top + 4.5, 2.2, 1.6, "#9a6ad8");
  px(12, top + 4, "#d8b8ff");
  px(8, top + 5, "#3fbf7a"); px(9, top + 3, "#f0b84a");
  // 回る繊毛
  const s = Math.floor(f / 2) % 3;
  for (let x = 4; x <= 19; x++) {
    if ((x + s) % 3 === 0) {
      px(x, top, "#4bbccc");
      px(x + (x < 8 ? -1 : x > 15 ? 1 : 0), top - 1, "#d6fffb");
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
return vorticella_spring_stalk_8bit;
},
function(){
const peat_bog_sphagnum_pool_8bit = (() => {
  // 水苔の湿原床　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 泥炭の側面
  poly([[3, 11], [20.5, 11], [19, 17], [12, 21], [11, 21], [4, 17]], "#7a4524");
  poly([[12, 14], [20.5, 11], [19, 17], [12, 21]], "#52291c");
  [[5, 15], [8, 18], [15, 18], [18, 15], [10, 17]].forEach(p => px(p[0], p[1], "#a8672e"));
  // 水苔の天面
  ell(11.5, 10, 8.6, 6, "#4f9e34");
  const bumps = [[6, 7, 1], [9, 5, 0], [13, 5, 1], [17, 7, 0], [18, 11, 1], [15, 14, 0], [10, 15, 1], [6, 13, 0], [5, 10, 1]];
  bumps.forEach(b => {
    ell(b[0], b[1], 1.8, 1.6, b[2] ? "#d83a48" : "#72c23c");
    px(b[0] - 1, b[1] - 1, b[2] ? "#ff8a7a" : "#c6ee6a");
  });
  // 琥珀色の水面
  ell(11.5, 10, 5.6, 3.2, "#7a3a18");
  ell(11.5, 10.5, 5, 2.6, "#c96a1c");
  const s = Math.round(wave(f, 48) * 2);
  box(9 + s, 9, 3, 1, "#ffc45a");
  box(11 - s, 12, 3, 1, "#f09a30");
  // 朝露
  [[5, 7, 0], [18, 7, 16], [15, 13, 32]].forEach(p => {
    const t = (f + p[2]) % 48;
    if (t < 10) {
      dot(p[0], p[1], "#ffffff");
      if (t > 2 && t < 8) { dot(p[0] - 1, p[1], "#d8f4ff"); dot(p[0] + 1, p[1], "#d8f4ff"); dot(p[0], p[1] - 1, "#d8f4ff"); dot(p[0], p[1] + 1, "#d8f4ff"); }
    }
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
return peat_bog_sphagnum_pool_8bit;
},
function(){
const bg_scottish_heather_loch_8bit = (() => {
  // ヒースの丘と湖の古城　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  box(2, 2, 19, 6, "#9fc4f4");
  box(2, 6, 19, 3, "#cfdcfa");
  // 流れる雲
  const c = Math.floor(f / 4);
  [[0, 3, 5], [10, 4, 4]].forEach(k => {
    for (let i = 0; i < k[2]; i++) {
      const x = 2 + (k[0] + i + c) % 19;
      px(x, k[1], "#ffffff");
      if (i > 0 && i < k[2] - 1) px(x, k[1] - 1, "#ffffff");
    }
  });
  // 遠山
  poly([[2, 9], [6, 5], [11, 10], [2, 11]], "#6c6aa8");
  poly([[9, 10], [18, 6], [21, 9], [21, 11]], "#8583bc");
  // 古城
  box(10, 7, 8, 5, "#847c94");
  box(9, 5, 3, 7, "#a39bb0");
  box(16, 6, 3, 6, "#6a627e");
  px(9, 4, "#a39bb0"); px(11, 4, "#a39bb0"); px(16, 5, "#6a627e"); px(18, 5, "#6a627e");
  box(13, 5, 2, 2, "#847c94");
  px(13, 4, "#c8303c"); px(14, 4, "#c8303c");
  px(10, 7, "#ffd85a"); px(13, 9, "#ffd85a"); px(17, 8, "#2f2844");
  box(9, 12, 11, 1, "#46603c");
  // 湖面と朝霧
  box(2, 13, 19, 3, "#4a78c0");
  box(10, 13, 8, 1, "#6c7ab0");
  const m = Math.floor(f / 3);
  for (let x = 2; x <= 20; x++) {
    if ((x - m + 96) % 16 < 7) px(x, 12, "#eef2ff");
    if ((x + m) % 16 < 4) px(x, 14, "#c4dcff");
  }
  // ヒースの丘
  poly([[2, 14], [8, 15.5], [14, 17], [21, 14.5], [21, 20.5], [2, 20.5]], "#7a3484");
  box(2, 19, 19, 2, "#4f6a2c");
  const sw = Math.round(wave(f, 24) * 0.7);
  [[3, 15], [6, 17], [9, 16], [12, 18], [15, 17], [17, 16], [19, 17]].forEach((p, i) => {
    const d = i % 2 ? sw : -sw;
    px(p[0], p[1] + 2, "#5c8a34");
    px(p[0], p[1] + 1, "#c04ab0");
    px(p[0] + d, p[1], "#ee7cd8");
    px(p[0] + 1, p[1] + 1, "#a63c9c");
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
return bg_scottish_heather_loch_8bit;
},
function(){
const table_crumb_sweeper_8bit = (() => {
  // 卓上パンくず取り　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const x = Math.round(wave(f, 48) * 2);
  // 敷き布
  box(2, 19, 19, 2, "#d8505c");
  box(2, 19, 19, 1, "#ffd9c8");
  // 取っ手
  box(9 + x, 4, 5, 1, "#eef4ff");
  box(8 + x, 5, 2, 3, "#b7c3da");
  box(13 + x, 5, 2, 3, "#8c98b8");
  // 銀の本体
  box(6 + x, 8, 11, 1, "#ffffff");
  box(5 + x, 9, 13, 2, "#dfe7f6");
  box(5 + x, 11, 13, 3, "#a8b4d0");
  box(5 + x, 13, 13, 1, "#76829f");
  box(7 + x, 9, 3, 1, "#ffffff");
  px(11 + x, 11, "#eef4ff"); px(12 + x, 11, "#5d6888");
  // 回転ブラシ
  box(7 + x, 14, 9, 4, "#e3a53c");
  const r = ((Math.floor(f / 2) + x) % 3 + 3) % 3;
  for (let i = 0; i < 9; i++) {
    if ((i + r) % 3 === 0) box(7 + x + i, 14, 1, 4, "#8c541c");
    if ((i + r) % 3 === 1) px(7 + x + i, 15, "#ffe08a");
  }
  [5, 16].forEach(w => {
    box(w + x, 15, 3, 3, "#4a4560");
    px(w + x + 1, 16, "#c8d0e8");
  });
  // 吸い込まれるパン屑
  [[3, 0], [19, 24]].forEach(k => {
    const t = (f + k[1]) % 48;
    const dir = k[0] < 10 ? 1 : -1;
    if (t < 30) { dot(k[0], 18, "#f7c56a"); dot(k[0] + dir, 18, "#b9742a"); }
    else if (t < 40) dot(k[0] + dir * Math.floor((t - 30) / 3), 18 - Math.floor((t - 30) / 4), "#f7c56a");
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
return table_crumb_sweeper_8bit;
},
function(){
const fx_crimson_lantern_embers_8bit = (() => {
  // 深紅の提灯火　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const orbs = [];
  for (let i = 0; i < 5; i++) orbs.push((f / 48 + i / 5) % 1);
  orbs.sort((a, b) => b - a);
  orbs.forEach(p => {
    const x = 11.5 + Math.sin(p * Math.PI * 2.5) * 6.5;
    const y = 19 - p * 15.5;
    const r = 1 + Math.sin(p * Math.PI) * 1.3;
    // 細い煙尾
    for (let k = 1; k <= 3; k++) {
      const q = p - k * 0.045;
      if (q > 0) dot(11.5 + Math.sin(q * Math.PI * 2.5) * 6.5, 19 - q * 15.5 + 2, k < 3 ? "#8a4a78" : "#b08ab0");
    }
    ell(x, y, r, r, "#d8203c");
    px(x, y - r - 0.6, "#d8203c");
    ell(x, y + 0.3, r * 0.65, r * 0.65, "#ff8a24");
    if (r > 1.6) box(Math.round(x) - 1, Math.round(y), 2, 1, "#ffe45c");
    px(x, y + 1, "#fff6b8");
  });
  // こぼれる火の粉
  [[5, 6, 0], [17, 12, 11], [8, 14, 23], [18, 4, 35], [3, 12, 41]].forEach(s => {
    const t = (f + s[2]) % 48;
    if (t < 16) dot(s[0] + Math.round(Math.sin(t / 3)), s[1] + Math.floor(t / 4), t < 8 ? "#ffb020" : "#e8403c");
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
return fx_crimson_lantern_embers_8bit;
},
function(){
const food_agedashi_tofu_8bit = (() => {
  // 揚げ出し豆腐　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  // 藍の小鉢
  ell(11.5, 13.5, 8.8, 3, "#4a6ad0");
  poly([[3, 14], [20.5, 14], [18, 19], [15, 20], [8, 20], [5, 19]], "#28388c");
  box(8, 20, 8, 1, "#1c2664");
  line(4, 16, 7, 19, "#6f8ae6");
  [7, 11, 15].forEach(x => { px(x, 18, "#e8eeff"); px(x + 1, 17, "#e8eeff"); px(x + 2, 18, "#e8eeff"); });
  // 出汁
  ell(11.5, 13.2, 7.4, 2, "#c8741c");
  const s = Math.round(wave(f, 48) * 2);
  box(5 + s, 14, 3, 1, "#ffc24a");
  box(15 - s, 14, 2, 1, "#ffc24a");
  // 揚げ豆腐二個
  [[4, 7], [12, 8]].forEach(p => {
    const x = p[0], y = p[1];
    box(x, y, 7, 7, "#e89a22");
    box(x, y, 7, 3, "#ffd858");
    box(x + 5, y + 3, 2, 4, "#b86a14");
    px(x + 1, y + 3, "#ffc84a"); px(x + 3, y + 4, "#b86a14"); px(x, y, "");
    // 大根おろしと葱
    ell(x + 3, y, 2, 1.2, "#ffffff"); px(x + 3, y - 1, "#ffffff");
    px(x + 4, y + 1, "#c8d4ec");
    px(x + 3, y - 2, "#48b848"); px(x + 2, y - 1, "#9ae04a"); px(x + 4, y - 1, "#2f8a3a");
  });
  box(11, 8, 1, 6, K);
  // 湯気
  [[5, 0], [11, 2], [17, 4]].forEach(k => {
    for (let i = 0; i < 4; i++) {
      if ((i - Math.floor(f / 3) + k[1] + 48) % 4 < 3) dot(k[0] + Math.round(Math.sin(i * 1.4 - f * Math.PI / 12 + k[1])), 4 - i, "#a49cc0");
    }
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
return food_agedashi_tofu_8bit;
},
function(){
const web_anchor_heading_link_8bit = (() => {
  // 見出しアンカーリンク　12fps・48コマ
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
  function box(x, y, w, h, c) {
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
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const hop = f < 16 ? Math.round(Math.sin(f / 16 * Math.PI) * 2) : 0;
  const lit = f >= 12 && f < 36 && Math.floor((f - 12) / 6) % 2 === 0;
  // ウィンドウ
  box(2, 4, 19, 16, "#ffffff");
  box(2, 4, 19, 2, "#a9b6da");
  px(3, 4, "#ff6470"); px(5, 4, "#ffc634"); px(7, 4, "#40c860");
  box(2, 19, 19, 1, "#d4dcf0");
  // 見出し三本
  if (lit) box(11, 7, 9, 5, "#bfe0ff");
  box(12, 8, 7, 3, "#2c3870");
  box(12, 8, 7, 1, "#4a5aa0");
  box(12, 13, 7, 2, "#8d9abc");
  box(12, 17, 5, 1, "#8d9abc");
  box(4, 17, 6, 1, "#c4cce2");
  // 鎖リンク
  const y = 8 - hop;
  const rows = [
    "....bbbb",
    "...bc..b",
    "..bbc..b",
    "..b.bbb.",
    "b..bbb..",
    "b..bb...",
    "bbbb...."
  ];
  art(3, y, rows, { b: "#1668e8", c: "#5ab4ff" });
  // 鎖を走る光
  const k = Math.floor(f / 2) % 24;
  if (k < 7 && rows[6 - k]) {
    for (let i = 0; i < 8; i++) if (rows[6 - k][i] !== ".") px(3 + i, y + 6 - k, "#8ae0ff");
  }
  if (lit) { dot(3, y + 1, "#40b8ff"); dot(4, y + 2, "#40b8ff"); dot(9, y + 7, "#40b8ff"); dot(10, y + 6, "#40b8ff"); }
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
return web_anchor_heading_link_8bit;
},
function(){
const animal_klipspringer_8bit = (() => {
  // クリップスプリンガー　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const ear = (f >= 8 && f < 11) || (f >= 14 && f < 17) ? 1 : 0;
  const tail = f % 24 < 12 ? Math.floor(f / 3) % 3 - 1 : 0;
  // 岩
  poly([[3, 21], [5, 18], [9, 17], [17, 17], [20, 19], [21, 21]], "#83798e");
  line(6, 18, 16, 18, "#b4abbc");
  poly([[14, 19], [20, 19], [21, 21], [13, 21]], "#5c536c");
  box(4, 20, 3, 1, "#6e9a3c");
  // つま先立ちの脚
  [[9, "#9a6c28"], [16, "#9a6c28"], [11, "#c49438"], [18, "#c49438"]].forEach((l, i) => {
    box(l[0], 12, 1, 4, l[1]);
    px(l[0] + (i % 2 ? -1 : 0), 16, l[1]);
    px(l[0] + (i % 2 ? -1 : 0), 17, "#3a2430");
  });
  // 胴と尾
  const br = wave(f, 24) > 0.5 ? 1 : 0;
  ell(13.5, 10.8, 5.8, 2.6 + br * 0.4, "#c49438");
  ell(13.5, 12, 3.8, 1, "#f0d48c");
  [[11, 10], [14, 9], [16, 11], [13, 11], [17, 9]].forEach(p => px(p[0], p[1], "#8c6422"));
  px(19, 9 - tail, "#c49438"); px(20, 8 - tail, "#f8e6b0"); px(19, 10 - tail, "#c49438");
  // 首と頭
  poly([[6, 8], [11, 8], [11, 13], [8, 13]], "#c49438");
  line(11, 8, 11, 11, "#6a4418");
  // 耳と角
  px(2, 4 + ear, "#c49438"); px(3, 4 + ear, "#c49438"); px(2, 5 + ear, "#c49438"); px(3, 5 + ear, "#ff9a9a"); px(4, 6, "#c49438");
  px(12, 4, "#c49438"); px(11, 4, "#c49438"); px(12, 5, "#c49438"); px(11, 5, "#ff9a9a"); px(10, 6, "#c49438");
  px(5, 3, "#4a2c30"); px(5, 4, "#4a2c30"); px(9, 3, "#4a2c30"); px(9, 4, "#4a2c30");
  ell(7, 8, 3.4, 3.2, "#d8a844");
  box(5, 5, 5, 1, "#d8a844");
  // 顔
  if (f >= 34 && f < 37) {
    px(5, 8, K); px(9, 8, K);
  } else {
    box(5, 7, 1, 2, K); box(9, 7, 1, 2, K);
    px(5, 7, "#ffffff"); px(9, 7, "#ffffff");
  }
  box(6, 9, 3, 2, "#fbeabc");
  box(6, 11, 3, 1, "#fbeabc");
  px(7, 9, "#3a2430");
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
return animal_klipspringer_8bit;
},
function(){
const gymnastics_vault_table_8bit = (() => {
  // 体操の跳馬台　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const p = pulse(f, 10, 14, 18, 30);
  const d = Math.round(p * 2);
  // 土台と支柱
  box(5, 18, 13, 3, "#1a62c8");
  box(5, 18, 13, 1, "#5ab4ff");
  box(8, 16, 7, 2, "#dfe6f4");
  box(9, 10, 5, 6, "#ffffff");
  box(12, 10, 2, 6, "#aab6d0");
  box(14, 13, 1, 2, "#ff9a2e");
  box(8, 11, 7, 1, "#c4cee4");
  // 流線型クッション
  poly([[3, 7 + d], [6, 4 + d], [17, 4 + d], [20.5, 6 + d], [19, 10.5], [15, 11.5], [8, 11.5], [4, 10]], "#1a74e8");
  box(6, 4 + d, 12, 2, "#5cc4ff");
  box(7, 4 + d, 4, 1, "#c4f0ff");
  // 天面を流れる艶
  const gx = 6 + Math.floor(f / 2) % 24;
  if (gx < 17) { px(gx, 5 + d, "#ffffff"); px(gx - 1, 6 + d, "#ffffff"); px(gx - 2, 7 + d, "#8ad8ff"); };
  box(6, 9, 11, 2, "#1250b0");
  px(4, 7 + d, "#8ad8ff");
  // 弾みの集中線
  if (p > 0.4) {
    dot(4, 2, "#ffb020"); dot(5, 3, "#ffb020");
    dot(11, 2, "#ffb020"); dot(11, 3, "#ffb020");
    dot(18, 2, "#ffb020"); dot(17, 3, "#ffb020");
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
return gymnastics_vault_table_8bit;
},
function(){
const indian_kurta_embroidered_8bit = (() => {
  // 金糸刺繍のクルタ　12fps・48コマ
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
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 透明部に接する外周へ濃い輪郭を付け、光や湯気はその上に重ねる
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
  const s = Math.round(wave(f, 48));
  // 袖
  poly([[7, 3], [3, 13], [6, 15], [9, 7]], "#f6e4b4");
  poly([[16, 3], [20.5, 13], [17, 15], [14, 7]], "#e4c88c");
  line(3, 12, 6, 14, "#e8a814");
  line(20, 12, 17, 14, "#e8a814");
  // 身頃
  poly([[7, 3], [16.5, 3], [16.5, 9], [18 + s, 20.6], [5 + s, 20.6], [7, 9]], "#fff2cc");
  line(14, 8, 15 + s, 20, "#e4c88c");
  line(7, 7, 7, 13, "#9a7444"); line(16, 7, 16, 13, "#9a7444");
  // 裾の刺繍とスリット
  line(6 + s, 19, 16 + s, 19, "#e8a814");
  box(7 + s, 17, 1, 2, K); box(15 + s, 17, 1, 2, K);
  px(7 + s, 20, K); px(15 + s, 20, K);
  // 立ち襟と胸元の金糸
  box(9, 2, 5, 2, "#e8a814");
  box(10, 3, 3, 2, "#9a5a28");
  [[9, 4], [13, 4], [9, 6], [13, 6], [10, 7], [12, 7], [10, 9], [12, 9], [11, 10]].forEach(p => px(p[0], p[1], "#e8a814"));
  box(11, 5, 1, 5, "#c07808");
  px(11, 6, "#ffe45c"); px(11, 8, "#ffe45c");
  const g2 = [[9, 4], [13, 6], [11, 10], [12, 7], [10, 7], [13, 4]][Math.floor(f / 8)];
  if (f % 8 < 5) {
    dot(g2[0], g2[1], "#ffffff");
    if (f % 8 > 0 && f % 8 < 4) { dot(g2[0] - 1, g2[1], "#ffd830"); dot(g2[0] + 1, g2[1], "#ffd830"); dot(g2[0], g2[1] - 1, "#ffd830"); }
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
return indian_kurta_embroidered_8bit;
}
]);
