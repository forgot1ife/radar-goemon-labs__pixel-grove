window.pixelBatch("8021-8bit",[
function(){
const ui_camp_tent_rest_8bit = (() => {
  // 焚き火と三角テントの野営回復UI　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    // 丸い縁取り
    oval(11.5, 11.5, 9.4, 9.4, "#e8a830");
    for (let y = 2; y < 22; y++) for (let x = 2; x < 22; x++) if (g[y * S + x] && x + y > 27) px(x, y, "#a8641c");
    px(6, 5, "#fff0a8"); px(5, 6, "#fff0a8"); px(4, 8, "#fff0a8"); px(8, 3, "#fff0a8");
    layer(() => { oval(11.5, 11.5, 7.6, 7.6, "#232a62"); });
    // 草地
    for (let y = 16; y < 20; y++) for (let x = 4; x < 20; x++) if (g[y * S + x] === "#232a62") px(x, y, "#2c6e48");
    if (f % 24 < 12) px(6, 8, "#ffffff"); else px(17, 9, "#ffffff");
    px(16, 7, "#8c98e0");
    // 青い三角テント
    layer(() => {
      art(5, 10, [
        "....R...",
        "...LB...",
        "..LLBB..",
        "..LKKB..",
        ".LLKKBB.",
        ".LKKKKB.",
        "LLKKKKBB"
      ], { R: "#ff5060", L: "#66c4ff", B: "#2a74d0", K: "#15285c" });
    });
    // 焚き火
    const k = Math.floor(f / 4) % 3;
    const flames = [
      ["..O..", ".OO..", ".OYO.", "OYWYO"],
      ["...O.", ".OOO.", "OOYO.", "OYWYO"],
      [".O...", ".OO.O", ".OYOO", "OYWYO"]
    ];
    layer(() => {
      art(13, 13, flames[k], { O: "#ff6a1e", Y: "#ffc22a", W: "#fff6b0" });
      rect(13, 17, 5, 1, "#8c4a24"); px(13, 18, "#b86c34"); px(17, 18, "#b86c34");
    });
    if (f % 16 < 8) dot(16, 11 - Math.floor((f % 8) / 3), "#ffb020");
    // 昇る回復十字
    const y = 7 - Math.round((wave(f, 48) + 1) * 0.9);
    layer(() => {
      rect(11, y - 1, 2, 6, "#7cf49c");
      rect(9, y + 1, 6, 2, "#7cf49c");
    });
    rect(11, y + 1, 2, 2, "#e4ffe8");
    if (f % 24 < 8) { dot(8, y + 4, "#a8ffc0"); dot(15, y, "#a8ffc0"); }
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
return ui_camp_tent_rest_8bit;
},
function(){
const aerial_freight_gondola_8bit = (() => {
  // 山へ丸太を運ぶ黄色い貨物索道かご　12fps・48コマ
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
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = Math.round(wave(f, 48) * 1.3);
    // 鋼索
    line(3, 5, 20, 3, "#8c94b4");
    // 滑車
    const a = f / 12 * Math.PI;
    [[8, 4], [15, 3]].forEach(([x, y]) => {
      layer(() => { oval(x + 0.5, y + 0.5, 1.8, 1.8, "#b8c0dc"); });
      px(x + (Math.cos(a) > 0 ? 1 : 0), y + (Math.sin(a) > 0 ? 1 : 0), "#3c4060");
    });
    // 吊り腕
    layer(() => {
      line(8, 6, 11 + sw, 9, "#e0a018");
      line(15, 5, 12 + sw, 9, "#ffc828");
      line(11 + sw, 9, 5 + sw, 13, "#ffc828");
      line(12 + sw, 9, 18 + sw, 13, "#e0a018");
    });
    // 丸太と木箱
    layer(() => {
      rect(5 + sw, 13, 8, 3, "#a86430");
      rect(5 + sw, 13, 8, 1, "#d08c48");
    });
    layer(() => { oval(6 + sw, 14.5, 1.6, 1.6, "#f4cc88"); });
    px(6 + sw, 14, "#a86430");
    layer(() => { rect(14 + sw, 11, 5, 5, "#d8a060"); });
    line(14 + sw, 11, 18 + sw, 15, "#8c5a30");
    rect(14 + sw, 11, 5, 1, "#f4c888");
    // 黄色い貨物かご
    layer(() => {
      rect(4 + sw, 16, 16, 4, "#ffc828");
      for (let x = 0; x < 16; x++) if ((x + 1) % 4 < 2) { px(4 + sw + x, 18, "#46364a"); }
      rect(4 + sw, 16, 16, 1, "#ffe878");
      rect(4 + sw, 20, 16, 1, "#b87c14");
    });
    rect(4 + sw, 12, 1, 5, "#ffc828"); rect(19 + sw, 12, 1, 5, "#e0a018");
    px(11 + sw, 9, "#ffe878"); px(12 + sw, 9, "#ffe878");
    if (f % 24 < 5) dot(5 + sw, 16, "#ffffff");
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
return aerial_freight_gondola_8bit;
},
function(){
const wooden_rail_water_tower_8bit = (() => {
  // 木の櫓に乗る樽型の鉄道給水タンク塔　12fps・48コマ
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
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const W = "#d8944c", L = "#f4bc70", D = "#8c5228";
    // 木の櫓
    rect(5, 14, 2, 7, D); rect(14, 14, 2, 7, D);
    line(6, 15, 14, 20, W); line(14, 15, 6, 20, W);
    rect(10, 14, 1, 7, D);
    rect(4, 14, 13, 1, L);
    rect(4, 20, 3, 1, "#8c8ca0"); rect(14, 20, 3, 1, "#8c8ca0");
    // 樽型タンク
    layer(() => {
      for (let x = 4; x < 17; x++) {
        const c = x < 6 ? L : x > 13 ? D : (x % 3 === 0 ? "#b87438" : W);
        rect(x, 7, 1, 7, c);
      }
      rect(4, 9, 13, 1, "#4c4868"); rect(4, 12, 13, 1, "#4c4868");
      px(5, 9, "#b4b4d0"); px(5, 12, "#b4b4d0");
    });
    // 円錐屋根
    layer(() => {
      for (let j = 0; j < 4; j++) {
        const x = 9 - j * 2, w = 3 + j * 4;
        rect(x, 3 + j, w, 1, "#c8423c");
        px(x, 3 + j, "#f4786a"); px(x + 1, 3 + j, "#f4786a");
        if (j) px(x + w - 2, 3 + j, "#8c2834");
      }
      px(10, 2, "#ffd23a");
    });
    // 給水パイプ
    layer(() => {
      rect(17, 10, 3, 2, "#a8b0c8");
      rect(19, 12, 2, 3, "#a8b0c8");
      rect(17, 10, 3, 1, "#e4e8f4");
      rect(19, 15, 2, 1, "#6c7490");
    });
    // 落ちる水滴
    const p = f % 24;
    if (p < 6) dot(19, 16, "#48b4ff");
    else if (p < 18) {
      const y = 16 + Math.floor((p - 6) * (p - 6) / 30);
      dot(19, y, "#d8f4ff"); dot(19, y + 1, "#289cf0"); dot(20, y + 1, "#48b4ff");
    } else {
      const r = p < 21 ? 1 : 2;
      dot(19 - r, 21, "#48b4ff"); dot(20 + r - 1, 21, "#48b4ff"); dot(19, 20, "#a8e0ff");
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
return wooden_rail_water_tower_8bit;
},
function(){
const alchemist_censer_flail_8bit = (() => {
  // 香炉の鎖玉が紫煙を纏う錬金鎖武器　12fps・48コマ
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
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const sw = wave(f, 48);
    // 持ち手
    line(5, 18, 11, 7, "#8c4c2c");
    line(6, 18, 12, 7, "#5c2c28");
    line(4, 18, 10, 7, "#b87040");
    px(7, 14, "#ffd23a"); px(8, 14, "#ffd23a"); px(9, 14, "#c8901c");
    px(9, 10, "#ffd23a"); px(10, 10, "#ffd23a"); px(11, 10, "#c8901c");
    rect(10, 5, 4, 2, "#e4b030"); px(10, 5, "#fff0a0");
    // 紫水晶の柄頭
    layer(() => {
      art(3, 17, [".PP.", "PLPD", "PPDD", ".DD."], { P: "#a858e8", L: "#f0d0ff", D: "#5c2c9c" });
    });
    // 鎖
    const cx = 16 + sw * 1.6, cy = 14.5 - Math.abs(sw) * 0.6;
    for (let i = 1; i <= 5; i++) {
      const x = 13 + (cx - 13) * i / 6, y = 5 + (cy - 8) * i / 5;
      px(x, y, i % 2 ? "#e8ecfa" : "#8890b0");
    }
    // 透かし彫り香炉
    layer(() => {
      oval(cx, cy, 3.7, 3.6, "#e4a82c");
      px(cx, cy - 4, "#ffd23a");
      rect(Math.round(cx) - 1, Math.round(cy) + 4, 3, 1, "#a86c14");
    });
    const x = Math.round(cx), y = Math.round(cy);
    rect(x - 3, y, 7, 1, "#fff0a0");
    const glow = f % 16 < 8 ? "#e498ff" : "#8c38cc";
    px(x - 2, y - 2, glow); px(x, y - 2, glow); px(x + 2, y - 2, glow);
    px(x - 1, y + 2, glow); px(x + 1, y + 2, glow);
    px(x - 2, y - 1, "#fff4b8"); px(x + 2, y + 1, "#a86c14"); px(x + 3, y + 1, "#a86c14");
    // 紫の香煙
    for (let k = 0; k < 9; k++) {
      const p = (f * 2 + k * 11) % 96 / 96;
      const sx = cx + 1 + p * 2 + Math.sin(p * 9) * 1.6, sy = cy - 4 - p * 8;
      const c = p < 0.4 ? "#a448e0" : p < 0.7 ? "#c078f4" : "#d8a8ff";
      dot(Math.min(21, sx), Math.max(1, sy), c);
      if (p > 0.2 && p < 0.7) dot(Math.min(22, sx + 1), Math.max(1, sy), c);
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
return alchemist_censer_flail_8bit;
},
function(){
const bluebell_woodland_arch_8bit = (() => {
  // 青紫の釣鐘花が連なり垂れる森の青花　12fps・48コマ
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
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光・湯気・粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 手前の部品を重ね、境目に濃い輪郭を入れる
  function layer(paint) {
    const base = g;
    g = new Array(S * S).fill("");
    paint();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(f, period, phase = 0) {
    return Math.sin(f / period * Math.PI * 2 + phase);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = 0; i < S * S; i++) {
      const x = i % S;
      if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const G = "#62c044", D = "#2c8040", L = "#a4e45c";
    const d = Math.round(wave(f, 48));
    // 細長い葉
    layer(() => {
      line(5, 20, 3, 14, L); line(6, 20, 4, 14, D);
      line(8, 20, 10, 18, G); line(10, 18, 15, 18, G); line(15, 18, 19, 20, L);
      rect(4, 20, 6, 1, D);
    });
    // 弧を描く花茎
    line(6, 19, 4, 10, G);
    line(4, 10, 5, 5, G);
    line(5, 5, 8 + d, 2, G);
    line(8 + d, 2, 15 + d, 2, L);
    line(15 + d, 2, 19 + d, 5, G);
    // 六つの釣鐘花　上段と下段に三つずつ
    const bells = [[8, 5], [13, 5], [18, 7], [8, 12], [13, 11], [18, 14]];
    bells.forEach(([x, y], i) => {
      const sway = Math.round(wave(f, 24, i * 1.1) * 0.7);
      const bx = Math.min(19, x + sway + (i < 3 ? d : 0));
      for (let k = i < 3 ? 3 : y - 3; k < y; k++) dot(bx, k, "#2c8040");
      layer(() => {
        art(bx - 1, y, [
          ".L.",
          "LBP",
          "LBP",
          "B.P"
        ], { L: "#d0d4ff", B: "#7874f4", P: "#4c3cc0" });
      });
    });
    if (f % 24 < 8) dot(2, 6, "#f2b800");
    if (f % 24 > 11 && f % 24 < 20) dot(2, 9, "#f2b800");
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
return bluebell_woodland_arch_8bit;
},
function(){
const mon_terracotta_pot_imp_8bit = (() => {
  // 素焼き鉢を兜に被る双葉の土小鬼　12fps・24コマ
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { L: "#ffb06a", O: "#e07a3a", D: "#a84a26", x: "#5a2416", S: "#6b4028", s: "#48291c", E: "#ffe45a", e: "#fff8c8", G: "#7ed348", g: "#2f8f3a" };

  function scene(f) {
    const hop = Math.round(Math.max(0, Math.sin(f / N * Math.PI * 2)) * 2);
    const squash = f >= 13 && f <= 16 ? 1 : 0;
    const sway = Math.round(Math.sin(f / N * Math.PI * 2 - 1.2));
    const y = -hop;
    // 体と足
    art(6, 14 + y, [
      "SSSSSSSSSSS",
      "SSSSSSSSSSS",
      "SSSSSSSSSSS",
      "sSSSSSSSSSs",
      ".sSSSSSSSs."
    ], PAL);
    art(6, 19 + y, ["SSs.....sSS", "ss.......ss"], PAL);
    // 光る目
    const blink = f === 20 || f === 21;
    for (const ex of [8, 13]) {
      if (blink) art(ex, 16 + y, ["EE"], PAL);
      else art(ex, 15 + y, ["eE", "EE"], PAL);
    }
    // 素焼き鉢の兜
    art(5, 8 + y + squash, [
      "...LLOOOD....",
      "..LLOOOxODD..",
      "..LOOOxOOOD..",
      ".LLOOOOxOODD.",
      "LLLLLLOxOOOOD",
      "DDDDDDDDDDDDD"
    ], PAL);
    // 双葉
    const ty = 4 + y + squash;
    px(11, ty + 3, PAL.g); px(11, ty + 2, PAL.g);
    art(7 + sway, ty, ["GG.....GG", ".GGg.gGG.", "...ggg..."], PAL);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_terracotta_pot_imp_8bit;
},
function(){
const char_lighthouse_painter_8bit = (() => {
  // 赤ペンキ缶を抱えて灯台を塗る塗装職人　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { R: "#e8333f", r: "#a3162c", p: "#ff7a7a", H: "#6a3418", S: "#ffd0a8", s: "#e89a78", P: "#ff8a8a", M: "#8c2040", W: "#ffffff", w: "#bcc6dc", B: "#4a3020", A: "#c8d4e8", a: "#7c8cac", T: "#c88a4a", K: K };

  function scene(f) {
    const bob = f % 16 >= 8 ? 1 : 0;
    const sw = Math.round(Math.sin(f / 16 * Math.PI * 2) * 1.3);
    // つなぎと靴
    art(6, 13, [
      ".WWRWWWRWW.",
      "WWwWWWWWwWW",
      "..wWWRWWw..",
      "..WWWWWWW..",
      "..WWwKwRW..",
      "..WWw.wWW..",
      ".BBB...BBB."
    ], PAL);
    // 顔とバンダナ
    art(6, 3 + bob, [
      "...RRRRR...",
      "..RpRRRRR..",
      ".RpRRRRRRRr",
      ".RRRRRRRRRrr",
      ".HHSSSSSHH.r",
      ".HSKSSSKSH.",
      ".SSKSSSKSS.",
      ".PPSMMMSPP.",
      "..SSsMsSS..",
      "....sss...."
    ], PAL);
    if (f >= 22 && f < 25) { px(9, 9 + bob, PAL.S); px(13, 9 + bob, PAL.S); }
    // 刷毛から垂れるペンキ
    const d = f % 16;
    if (d < 12) { const y = 12 + Math.floor(d / 2); px(20, y, PAL.R); if (d > 3) px(20, y - 1, PAL.r); }
    // 赤ペンキ缶
    art(2, 13, [
      ".aaa.",
      "a...a",
      "ARRRa",
      "ARRRa",
      "AWWWa",
      "ARRra",
      "AAAaa"
    ], PAL);
    px(6, 15, PAL.S); px(6, 16, PAL.S);
    // 右手の刷毛
    px(17, 15, PAL.S); px(18, 15, PAL.S); px(17, 14, PAL.S);
    px(18, 14, PAL.T); px(18 + sw * 0.5, 13, PAL.T); px(18 + sw * 0.5, 12, PAL.T);
    art(17 + sw, 7, [
      "RRR",
      "RpR",
      "www",
      "AAa",
      "AAa"
    ], PAL);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return char_lighthouse_painter_8bit;
},
function(){
const glassblower_jacks_tongs_8bit = (() => {
  // 吹きガラスの首を括る銀の成形挟み　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  // 刃1本を描く（根元は鋼、先端は熱で赤い）
  function blade(x0, y0, x1, y1, side, glow) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
      let hi = "#eef6ff", lo = "#8a9cc0";
      if (t > 0.72) { hi = glow ? "#ffd24a" : "#ff8a5a"; lo = glow ? "#ff5a2a" : "#c8283a"; }
      else if (t > 0.34 && t < 0.48) { hi = "#ffe078"; lo = "#b87820"; }
      px(x, y, hi);
      px(x + (side > 0 ? 1 : 0), y + (side > 0 ? 0 : -1), lo);
    }
  }

  function scene(f) {
    const open = Math.round((Math.cos(f / N * Math.PI * 2) + 1) * 1.0);
    const glow = open === 0;
    blade(3, 15, 16 - open, 3 + (open > 1 ? 1 : 0), -1, glow);
    blade(7, 19, 19, 7 + open, 1, glow);
    // U字の弾力ある柄
    const bend = [[3, 16], [3, 17], [3, 18], [4, 19], [5, 20], [6, 20], [7, 20]];
    bend.forEach(([x, y]) => px(x, y, "#8a9cc0"));
    [[4, 16], [4, 17], [4, 18], [5, 19], [6, 19]].forEach(([x, y]) => px(x, y, "#c8d8f0"));
    px(4, 17, "#ffffff");
    // 刃を走る光
    const k = f % 16;
    if (k < 10) px(5 + k, 14 - k, "#ffffff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return glassblower_jacks_tongs_8bit;
},
function(){
const web_split_diff_view_8bit = (() => {
  // 左右の差分を赤緑帯で示す比較画面　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    // 角丸の画面
    rect(3, 3, 17, 17, "#ffffff");
    rect(2, 4, 19, 15, "#ffffff");
    rect(3, 3, 17, 1, "#a8b8e8");
    rect(2, 4, 19, 2, "#a8b8e8");
    px(4, 4, "#f04058"); px(6, 4, "#ffc030"); px(8, 4, "#30c060");
    rect(12, 4, 7, 1, "#eef2ff");
    rect(2, 19, 19, 1, "#c8d0e8");
    const lit = Math.floor(f / 12) % 4;
    const widths = [[6, 5], [4, 7], [7, 4], [5, 6]];
    widths.forEach(([l, r], i) => {
      const y = 7 + i * 3, on = lit === i;
      rect(3, y, 7, 2, on ? "#ff7890" : "#ffd0d8");
      rect(13, y, 7, 2, on ? "#48d878" : "#c8f4d4");
      px(3, y, "#c81838"); px(4, y, "#c81838");
      rect(5, y + 1, l - 2, 1, on ? "#8c1030" : "#d86078");
      px(13, y, "#14803a"); px(14, y, "#14803a");
      rect(14, y + 1, r - 2, 1, on ? "#0c5a28" : "#48a868");
    });
    // 弾む中央の仕切り
    const dx = Math.round(Math.sin(f / 24 * Math.PI * 2) * 1.2);
    rect(11 + dx, 6, 1, 13, "#3858d0");
    rect(10 + dx, 11, 3, 4, "#5878f0");
    px(10 + dx, 12, "#ffffff"); px(12 + dx, 12, "#ffffff");
    px(11 + dx, 11, "#a0b8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return web_split_diff_view_8bit;
},
function(){
const animal_pink_fairy_armadillo_8bit = (() => {
  // 淡紅の甲羅と白毛のヒメアルマジロ　12fps・32コマ
  const S = 24, N = 32, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c; };
  const art = (x, y, rows, pal) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]); });
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const c = g[i] || (((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]) ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }
  const PAL = { P: "#ff8fb0", L: "#ffc4d6", d: "#d04c7c", W: "#ffffff", w: "#c8c4e0", H: "#ffc8c0", h: "#e88c94", K: K, A: "#f0c878", a: "#c89048", C: "#ff6888" };

  function scene(f) {
    const dig = Math.floor(f / 4) % 2;
    const twitch = f % 8 < 4 ? 0 : 1;
    const bob = f % 16 >= 8 ? 1 : 0;
    // 砂地
    art(2, 19, ["AAAAAAAAAAAAAAAAAAA", ".aaAaaaaAaaaaAaaa"], PAL);
    // 白いもふもふ
    art(2, 12 + bob, [
      "..WWWWWWWWWWWW",
      ".WWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWW",
      "WwWWWwWWWWwWWW",
      ".wWwWWwWwWWwW",
      "..w..w.w..w.w"
    ], PAL);
    // 桜色の背甲
    art(3, 6 + bob, [
      ".....PPPPP",
      "...PPLPdLPPP",
      "..PLLPPdPPPdP",
      ".PLPPdPdLPPdPP",
      ".PLPPdPPdPPdPP",
      "PPPPdPPPdPPdPP",
      "PPPPdPPPdPPdP",
      "dPdPdPdPdPdPd"
    ], PAL);
    // 頭と鼻先
    art(15, 10 + bob, [
      ".PP",
      "PPPH",
      "HHHHH",
      "HHKHHH",
      "HHHHHH",
      ".hhhh"
    ], PAL);
    px(20, 13 + bob + twitch, PAL.C);
    // 掻く前足
    art(7, 17 + dig, ["HH", "hh"], PAL);
    art(14, 18 - dig, ["HH", "hh"], PAL);
    // 跳ねる砂
    const k = f % 8;
    if (k < 6) {
      const sx = 6 - Math.floor(k / 2), sy = 18 - [0, 1, 2, 2, 1, 0][k];
      px(sx, sy, PAL.a); px(sx - 1, sy + 1, PAL.A);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return animal_pink_fairy_armadillo_8bit;
}
]);
