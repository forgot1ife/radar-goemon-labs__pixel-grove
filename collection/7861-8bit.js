window.pixelBatch("7861-8bit",[
function(){
const bamboo_tea_whisk_stand_8bit = (() => {
  // 青磁の茶筅くせ直し　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const base = "#a8e0cc", lite = "#dcfff0", shade = "#68b4a0", deep = "#448878";
    // 台座
    for (let y = 16; y <= 20; y++) {
      const half = [3, 4, 6, 7, 7][y - 16];
      rect(11 - half, y, half * 2 + 1, 1, y === 20 ? deep : base);
      px(11 - half, y, lite);
      rect(11 + half - 1, y, 2, 1, shade);
    }
    // くびれ
    rect(9, 13, 5, 4, base);
    rect(9, 13, 1, 4, lite); rect(12, 13, 2, 4, shade);
    rect(9, 13, 5, 1, deep);
    // 丸い頭
    oval(11, 8, 6.6, 6, shade);
    oval(10.4, 7.6, 5.8, 5.4, base);
    oval(9.4, 6.4, 3.4, 3, "#c4f0e0");
    // 貫入
    [[13, 4], [14, 5], [14, 6], [15, 7], [13, 7], [12, 8], [11, 9], [11, 10], [8, 10], [7, 11], [9, 11], [12, 11], [7, 18], [8, 17], [14, 18], [15, 19]]
      .forEach(([x, y]) => px(x, y, "#5ea694"));
    // 滑る光沢
    const pos = (f % 48) * 0.6 - 6;
    for (let y = 3; y <= 20; y++) {
      const x = Math.round(pos + 14 - y * 0.55);
      if (x >= 0 && x < S && g[y * S + x]) px(x, y, "#ffffff");
    }
    px(7, 5, "#ffffff"); px(8, 4, "#ffffff"); px(7, 6, "#ffffff");
    spark(18, 4, (f + 32) % 48);
    spark(3, 14, (f + 8) % 48);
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
return bamboo_tea_whisk_stand_8bit;
},
function(){
const fx_aurora_ribbon_halo_8bit = (() => {
  // 極光リボンのオーラ　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const greens = ["#0c8c68", "#18c888", "#48f0a0", "#c0ffd8"];
    const violets = ["#6434b0", "#9458e0", "#c088ff", "#f0d8ff"];
    for (let i = 0; i < 96; i++) {
      const t = i * Math.PI / 48;
      const x = Math.round(11 + Math.sin(t) * 7.6);
      const y = Math.round(11 + Math.sin(t * 2) * 4.6 + Math.sin(t * 3 - f * Math.PI / 24) * 0.7);
      const fold = Math.sin(t * 6 - f * Math.PI / 12);
      const pal = x + Math.sin(f * Math.PI / 24) * 2.5 < 11 ? greens : violets;
      px(x, y - 2, pal[fold > 0.5 ? 3 : 2]);
      px(x, y - 1, pal[fold > 0.3 ? 2 : 1]);
      px(x, y, pal[fold > 0.7 ? 2 : 1]);
      px(x, y + 1, pal[fold > 0 ? 1 : 0]);
      px(x + 1, y, pal[fold > 0.3 ? 1 : 0]);
    }
    spark(11, 3, f % 48);
    spark(5, 19, (f + 32) % 48);
    spark(18, 19, (f + 16) % 48);
    [[3, 3], [19, 3], [11, 19], [15, 2], [8, 20]].forEach(([x, y], i) => {
      if ((f + i * 11) % 24 < 12) dot(x, y, i % 2 ? "#9458e0" : "#18b880");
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
return fx_aurora_ribbon_halo_8bit;
},
function(){
const fire_hose_cabinet_red_8bit = (() => {
  // 屋内消火栓箱　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // キャビネット
    rect(4, 5, 15, 15, "#e0242c");
    rect(4, 5, 15, 1, "#ff7064"); rect(4, 5, 1, 15, "#ff5850");
    rect(17, 6, 2, 14, "#a41024"); rect(5, 19, 14, 1, "#a41024");
    rect(5, 20, 3, 1, "#601020"); rect(15, 20, 3, 1, "#601020");
    // 透明小窓
    rect(6, 7, 10, 11, "#40182c");
    // 平巻きホース
    oval(10.5, 12, 4.6, 4.6, "#f4f0e8");
    oval(10.5, 12, 3.4, 3.4, "#a8a0b8");
    oval(10.5, 12, 2.5, 2.5, "#ffffff");
    oval(10.5, 12, 1.2, 1.2, "#a8a0b8");
    line(13, 14, 13, 17, "#f4f0e8");
    // 真鍮ノズル
    rect(12, 16, 3, 2, "#ffc830"); px(14, 16, "#c08010"); px(14, 17, "#c08010");
    px(12, 16, "#fff0a0");
    // ガラスの反射
    const gx = (f % 48) - 8;
    for (let y = 7; y <= 17; y++) {
      const x = gx + 17 - y;
      if (x >= 6 && x <= 15) px(x, y, "#cdf0ff");
    }
    px(16, 12, "#ffd850"); px(16, 13, "#c08010");
    // 赤い表示灯
    const l = (1 - Math.cos(f * Math.PI / 12)) / 2;
    const c = l > 0.75 ? "#ffd0a0" : l > 0.45 ? "#ff7040" : l > 0.2 ? "#e82830" : "#981028";
    rect(9, 3, 5, 2, c);
    rect(10, 2, 3, 1, c);
    px(10, 3, l > 0.45 ? "#ffffff" : "#ff6860");
    if (l > 0.75) { dot(7, 2, "#ff8030"); dot(15, 2, "#ff8030"); dot(6, 4, "#ff8030"); dot(16, 4, "#ff8030"); }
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
return fire_hose_cabinet_red_8bit;
},
function(){
const oyster_reef_shoal_8bit = (() => {
  // 干潟の牡蠣礁　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 潮水
    oval(11, 16, 9.6, 4.5, "#1c88c0");
    oval(11, 15.5, 9, 3.6, "#38b8d8");
    // 扇状に固まった牡蠣殻
    art(3, 3, [
      "......KK.........",
      ".....KWWK........",
      "..KK.KWaWK..KK...",
      ".KWWKKbWaK.KWWK..",
      ".KWaWKWbWKKWaaK..",
      "..KbWaKaWKWbWK...",
      "..KWbWKbaKWabKKK.",
      "KKKKaWbKKbaWKWWWK",
      "KWWWKbaKWKbKWaabK",
      "KaabWKKWaWKWbbWaK",
      ".KWaaKWbbWKaWWabK",
      "..KbbKaWWaKKbbbK.",
      "...KKKKKKKK.KKKK."
    ], { K: "#3c2c40", W: "#fffaf0", a: "#d8d0c8", b: "#988ca0" });
    // 手前の水面の揺れ
    const w = Math.floor(f / 4);
    for (let x = 3; x <= 19; x++) {
      const y = 17 + Math.round(Math.sin(x * 0.8 - f * Math.PI / 12) * 0.6);
      px(x, y, (x + w) % 5 < 2 ? "#d8fcff" : "#38b8d8");
      if ((x + 24 - w) % 7 < 2) px(x, y + 2, "#90e4f4");
    }
    // 貝の縁の光
    [[9, 5, 0], [5, 6, 12], [16, 7, 24], [4, 11, 36]].forEach(([x, y, s]) => spark(x, y, (f + s) % 48));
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
return oyster_reef_shoal_8bit;
},
function(){
const bg_cloud_sea_cable_tower_8bit = (() => {
  // 雲海の電波塔　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sky = ["#48307c", "#48307c", "#74388c", "#a84484", "#d85470", "#f47058", "#ff9448", "#ffb850", "#ffd468"];
    for (let y = 2; y <= 20; y++) {
      const inset = y === 2 || y === 20 ? 2 : y === 3 || y === 19 ? 1 : 0;
      rect(2 + inset, y, 19 - inset * 2, 1, sky[Math.min(sky.length - 1, Math.floor((y - 2) * 0.75))]);
    }
    [[5, 4, 0], [9, 6, 16], [18, 4, 30]].forEach(([x, y, s]) => { if ((f + s) % 48 < 30) px(x, y, "#fff0d0"); });
    oval(6, 11, 2.6, 2.6, "#fff088");
    // 岩峰
    art(3, 9, [
      "...h...",
      "..hmm..",
      "..hmmm.",
      ".hhmmm.",
      ".hmmmmm",
      "hmmmmmm"
    ], { h: "#a86c8c", m: "#5c3864" });
    // 赤い鉄塔
    line(15, 5, 12, 15, "#d81830");
    line(15, 5, 18, 15, "#981028");
    line(15, 5, 15, 15, "#f04040");
    [[14, 3, 7], [13, 5, 10], [12, 7, 13]].forEach(([x, w, y]) => {
      rect(x, y, w, 1, "#ff5848");
      px(x + 1, y, "#fff0e8");
    });
    const l = (1 - Math.cos(f * Math.PI / 12)) / 2;
    px(15, 4, l > 0.6 ? "#ffffff" : l > 0.3 ? "#ff6858" : "#801830");
    if (l > 0.7) { px(14, 4, "#ff3030"); px(16, 4, "#ff3030"); px(15, 3, "#ff3030"); }
    // 流れる雲海
    for (let x = 2; x <= 20; x++) {
      const a = 14 + Math.round(Math.sin((x + f / 4) * Math.PI / 6) * 1.2);
      const b = 17 + Math.round(Math.sin((x - f / 4) * Math.PI / 4 + 2));
      for (let y = a; y <= 20; y++) {
        const cut = (y === 20 && (x < 4 || x > 18)) || (y === 19 && (x < 3 || x > 19));
        if (cut) continue;
        px(x, y, y === a ? "#ffe0d8" : y < b ? "#f4c0cc" : y === b ? "#ffffff" : y < 20 ? "#dcd4f4" : "#a8a0d8");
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
return bg_cloud_sea_cable_tower_8bit;
},
function(){
const tower_of_hanoi_rings_8bit = (() => {
  // ハノイの塔　12fps・48コマ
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
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 台座
    rect(2, 18, 19, 1, "#f0b060");
    rect(2, 19, 19, 2, "#a86428");
    rect(3, 19, 17, 1, "#c88038");
    // 棒
    [7, 14, 19].forEach(x => {
      rect(x, 5, 1, 13, "#d89848");
      px(x, 4, "#ffd890");
    });
    const disk = (cx, y, half, c, l, d) => {
      rect(cx - half, y, half * 2 + 1, 1, c);
      rect(cx - half, y + 1, half * 2 + 1, 1, d);
      px(cx - half + 1, y, l);
    };
    disk(7, 16, 5, "#2878e8", "#a0d0ff", "#164498");
    disk(7, 14, 4, "#30b848", "#a8f098", "#167038");
    disk(7, 12, 3, "#ffd820", "#fff8b0", "#c08c08");
    disk(7, 10, 2, "#ff8820", "#ffd090", "#b84c08");
    // 一番上の赤い円盤が隣の棒へ行き来する
    const half = f % 48;
    const back = half >= 24;
    const t = half % 24;
    const ease = p => p * p * (3 - 2 * p);
    let x = 7, y = 8;
    if (t >= 4 && t < 9) y = 8 - 6 * ease((t - 4) / 5);
    else if (t >= 9 && t < 15) { y = 2; x = 7 + 7 * ease((t - 9) / 6); }
    else if (t >= 15 && t < 21) { x = 14; y = 2 + 14 * ease((t - 15) / 6); }
    else if (t >= 21) { x = 14; y = 16; }
    if (back) {
      // 戻りは逆順にたどる
      const r = 23 - t;
      x = 7; y = 8;
      if (r >= 4 && r < 9) y = 8 - 6 * ease((r - 4) / 5);
      else if (r >= 9 && r < 15) { y = 2; x = 7 + 7 * ease((r - 9) / 6); }
      else if (r >= 15 && r < 21) { x = 14; y = 2 + 14 * ease((r - 15) / 6); }
      else if (r >= 21) { x = 14; y = 16; }
    }
    disk(Math.round(x), Math.round(y), 1, "#f02c40", "#ffb0b0", "#a80c28");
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
return tower_of_hanoi_rings_8bit;
},
function(){
const electric_slushie_maker_8bit = (() => {
  // フローズンドリンク機　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // ふた
    rect(5, 2, 12, 1, "#ff6870");
    rect(3, 3, 16, 2, "#d81c38");
    rect(4, 3, 6, 1, "#ff9098");
    // タンク
    rect(3, 5, 16, 9, "#d8f4ff");
    rect(4, 7, 14, 7, "#f02848");
    for (let x = 4; x <= 17; x++) px(x, 7 + Math.round(Math.sin((x + f / 3) * 0.9) * 0.5), "#ff8090");
    // 回る螺旋羽根
    rect(4, 10, 14, 1, "#b8c8e0");
    const ph = f % 12 / 2;
    for (let x = 4; x <= 17; x++) {
      const a = (x + 6 - ph) * Math.PI / 3;
      const y = 10 + Math.round(Math.sin(a) * 2.4);
      px(x, y, Math.cos(a) > 0 ? "#ffffff" : "#ffb0c0");
      if (Math.cos(a) > 0.4) px(x, y + 1, "#ffd8e0");
    }
    rect(3, 5, 1, 9, "#ffffff");
    rect(18, 5, 1, 9, "#88bce0");
    [[6, 8, 0], [13, 12, 16], [16, 8, 32]].forEach(([x, y, s]) => spark(x, y, (f + s) % 48));
    // 注ぎ口
    rect(19, 11, 2, 2, "#8890b0");
    rect(20, 13, 1, 2, "#484c70");
    // 本体
    rect(3, 14, 16, 6, "#b0bcd8");
    rect(3, 14, 16, 1, "#eef4ff");
    rect(16, 15, 3, 5, "#7c88ac");
    rect(5, 16, 6, 3, "#e82c48");
    rect(6, 17, 4, 1, "#ffffff");
    px(13, 17, f % 24 < 12 ? "#48f070" : "#20b850");
    px(13, 16, "#d0ffd8");
    for (let y = 16; y <= 18; y += 2) rect(14, y, 4, 1, "#586088");
    rect(4, 20, 2, 1, "#484c70"); rect(16, 20, 2, 1, "#484c70");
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
return electric_slushie_maker_8bit;
},
function(){
const map_measuring_opisometer_8bit = (() => {
  // 地図用キルビメータ　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 上の持ち手
    rect(10, 2, 3, 1, "#c8d0e8"); px(9, 3, "#c8d0e8"); px(13, 3, "#8890b0");
    // 文字盤
    oval(11, 9, 6.8, 6.4, "#9aa4c4");
    oval(10.7, 8.7, 6, 5.7, "#e4ecfc");
    oval(11, 9, 4.9, 4.7, "#ffffff");
    [[11, 5], [14, 6], [15, 9], [14, 12], [8, 12], [7, 9], [8, 6]].forEach(([x, y]) => px(x, y, "#383050"));
    // 赤い細針
    const a = -Math.PI / 2 + Math.sin(f * Math.PI / 24) * 1.9;
    line(11, 9, 11 + Math.cos(a) * 3.6, 9 + Math.sin(a) * 3.6, "#e81c38");
    px(11, 9, "#382040");
    px(7, 5, "#ffffff"); px(6, 6, "#ffffff");
    // 真鍮の首
    rect(9, 15, 5, 1, "#ffd050"); px(13, 15, "#b87810");
    // 地図の曲線
    for (let x = 2; x <= 20; x++) {
      const k = (x + Math.floor(f / 3)) % 4;
      if (k < 3) px(x, 20, x < 11 ? "#e83848" : "#c89860");
    }
    // 転がる車輪
    oval(11, 17.3, 2.7, 2.5, "#d89418");
    const r = f * Math.PI / 12;
    for (let i = 0; i < 2; i++) {
      const q = r + i * Math.PI / 2;
      line(11 - Math.cos(q) * 1.8, 17 - Math.sin(q) * 1.8, 11 + Math.cos(q) * 1.8, 17 + Math.sin(q) * 1.8, i ? "#8a5408" : "#fff0a0");
    }
    px(11, 17, "#5c3008");
    spark(18, 4, (f + 30) % 48);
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
return map_measuring_opisometer_8bit;
},
function(){
const fireplace_bellows_stand_8bit = (() => {
  // 暖炉用具立て　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const iron = "#9890bc", lite = "#d8d4f0", gold = "#ffc830", pale = "#fff0a0";
    // 頂部の輪と支柱
    rect(10, 2, 3, 1, gold); px(9, 3, gold); px(13, 3, gold); rect(10, 4, 3, 1, "#c08810");
    px(10, 2, pale);
    rect(11, 5, 1, 13, iron);
    rect(3, 6, 17, 1, lite);
    px(11, 6, gold);
    // 台座
    rect(8, 18, 7, 1, iron);
    rect(5, 19, 13, 1, "#6c6490");
    rect(4, 20, 15, 1, "#544c74");
    const sway = i => Math.round(Math.sin(f * Math.PI / 24 + i * 1.3) * 0.7);
    [3, 7, 15, 19].forEach((x, i) => {
      px(x, 7, lite);
      rect(x, 8, 1, 2, gold); px(x, 8, pale);
    });
    // 火かき棒(かぎ形の先)
    let s = sway(0);
    rect(3, 10, 1, 3, iron); rect(3 + s, 13, 1, 4, iron);
    px(4 + s, 16, lite); px(4 + s, 14, lite);
    // トング(開いた二本脚)
    s = sway(1);
    px(7, 10, lite);
    line(7, 10, 6 + s, 16, iron);
    line(7, 10, 8 + s, 16, lite);
    // 小ちりとり
    s = sway(2);
    rect(15, 10, 1, 4, iron);
    rect(14 + s, 13, 3, 1, lite);
    rect(13 + s, 14, 5, 3, iron);
    rect(13 + s, 16, 5, 1, lite);
    // 小ほうき
    s = Math.min(0, sway(3));
    rect(19, 10, 1, 3, iron);
    rect(18 + s, 12, 3, 1, "#e83848");
    rect(18 + s, 13, 3, 2, "#f8c850");
    rect(18 + s, 15, 3, 2, "#d89830");
    px(19 + s, 15, "#f8c850"); px(19 + s, 16, "#f8c850");
    [3, 7, 15, 19].forEach((x, i) => spark(x, 8, (f + 48 - i * 12) % 48));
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
return fireplace_bellows_stand_8bit;
},
function(){
const coin_sorter_counter_8bit = (() => {
  // 硬貨選別カウンター　12fps・48コマ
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
  function spark(x, y, p) {
    if (p < 0 || p >= 8) return;
    dot(x, y, "#ffffff");
    if (p >= 2 && p < 6) {
      dot(x - 1, y, "#ffe25a"); dot(x + 1, y, "#ffe25a");
      dot(x, y - 1, "#ffe25a"); dot(x, y + 1, "#ffe25a");
    }
  }
  // 濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 上部の受け皿
    rect(4, 3, 15, 1, "#8c88a8");
    rect(3, 4, 17, 2, "#4c4868");
    rect(2, 6, 19, 2, "#343050");
    rect(2, 6, 19, 1, "#6c688c");
    [[5, "#ffd030", "#fff4a0"], [9, "#d0d8ec", "#ffffff"], [13, "#ffd030", "#fff4a0"], [16, "#d0d8ec", "#ffffff"]]
      .forEach(([x, c, h], i) => {
        const b = (f + i * 12) % 48 < 6 ? 1 : 0;
        rect(x, 3 - b, 3, 2, c);
        px(x, 3 - b, h);
      });
    // 透明な硬貨筒
    for (let n = 0; n < 4; n++) {
      const x = 2 + n * 5;
      const gold = n % 2 === 0;
      const c = gold ? "#ffc820" : "#c4cce4", h = gold ? "#fff090" : "#ffffff", d = gold ? "#b87408" : "#747c9c";
      rect(x, 8, 4, 10, "#c8ecff");
      rect(x, 8, 1, 10, "#ffffff");
      rect(x + 3, 8, 1, 10, "#80b8e0");
      const coin = y => { rect(x, y, 4, 1, c); px(x, y, h); px(x + 3, y, d); rect(x, y + 1, 4, 1, d); };
      const t = (f + [0, 12, 30, 40][n]) % 48;
      const count = [2, 1, 3, 2][n] + Math.floor(((t + 36) % 48) / 24);
      for (let k = 0; k < count; k++) coin(16 - k * 2);
      const stop = 16 - count * 2;
      if (t < 12) coin(Math.min(stop, 8 + Math.floor(t * 0.8)));
      if (t >= 12 && t < 20) spark(x + 1, stop + 2, t - 12);
    }
    // 台
    rect(2, 18, 19, 3, "#4c4868");
    rect(2, 18, 19, 1, "#8c88a8");
    px(4, 19, "#ff4858"); px(18, 19, "#38a8ff");
    rect(8, 19, 7, 1, "#183828");
    for (let i = 0; i < 4; i++) px(8 + i * 2, 19, (Math.floor(f / 4) % 4) >= i ? "#58ff88" : "#287048");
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
return coin_sorter_counter_8bit;
}
]);
