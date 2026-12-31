window.pixelBatch("8121-8bit",[
function(){
const egg_tap_contest_8bit = (() => {
  // 彩色卵をコツンと当て合う卵遊び　12fps・48コマ
  const S = 24, N = 48;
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
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  const t = f % 24;
  const apart = Math.sin(t / 24 * Math.PI) * 0.9;
  const tilt = 0.44 + wave(t, 24) * 0.12;
  const hop = Math.round(Math.sin(t / 24 * Math.PI) * 1.4);
  const egg = (cx, cy, dir, pal) => {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const shade = (x, y) => {
      const dx = (x - cx) * dir, dy = y - cy;
      const u = dx * c - dy * s, v = dx * s + dy * c;
      const b = 3.6 * (1 - 0.14 * u / 4.5);
      if ((u / 4.5) ** 2 + (v / b) ** 2 > 1) return "";
      const zig = Math.abs(((Math.round(v) + 8) % 4) - 2) - 1;
      const m = Math.round(u) - zig;
      if (m === 0) return "#ffd828";
      if (m === -2) return pal[3];
      if (v > 1.5) return pal[2];
      return v < -1.2 ? pal[0] : pal[1];
    };
    each((x, y) => g[y * S + x] && (shade(x - 1, y) || shade(x + 1, y) || shade(x, y - 1) || shade(x, y + 1)) ? "#251728" : "");
    each(shade);
    px(cx - dir, cy - 2, "#ffffff");
  };
  egg(7.6 - apart * 0.7, 14 - hop, 1, ["#ff7a70", "#e8303c", "#a01430", "#fff4e0"]);
  egg(15.4 + apart * 0.7, 14 - hop, -1, ["#74c0ff", "#2878e0", "#14448c", "#fff4e0"]);
  // 接地影
  [5, 6, 7, 8, 15, 16, 17, 18].forEach((x) => dot(x, 19, "#a89cc0"));
  // 当たった瞬間の星火花
  if (t < 10) {
    const r = t >> 1;
    if (t < 6) art(10, 6, [".YY.", "YWWY", ".YY."], { Y: "#ffa810", W: "#fff8b0" });
    [[0, -1], [-1, -0.7], [1, -0.7], [-1.2, 0.2], [1.2, 0.2]].forEach(([dx, dy], i) => {
      const x = Math.round(11.5 + dx * (r + 3) + (dx > 0 ? 0.4 : -0.4)), y = Math.round(7 + dy * (r + 2));
      dot(x, Math.max(2, y), i % 2 ? "#f0483c" : "#ff9808");
    });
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
return egg_tap_contest_8bit;
},
function(){
const electric_smore_roaster_8bit = (() => {
  // 中央の熱源で焼く卓上スモア焼き器　12fps・48コマ
  const S = 24, N = 48;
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    each((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 ? c : "");
  }
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 丸トレイ
  oval(11.5, 16.5, 9.4, 4.4, "#8c1830");
  oval(11.5, 15, 9.4, 4.4, "#f04048");
  oval(11.5, 15, 7.8, 3.3, "#e0e8fa");
  line(7, 13, 9, 14, "#8c98bc"); line(16, 13, 14, 14, "#8c98bc");
  line(7, 17, 9, 16, "#8c98bc"); line(16, 17, 14, 16, "#8c98bc");
  // 仕切り内の材料
  art(4, 14, ["cc.", "cCc", ".cc"], { c: "#f0b050", C: "#a86420" });
  art(17, 14, ["bb.", "bBb", ".bb"], { b: "#8c4a28", B: "#4c2014" });
  art(9, 17, ["ww.ww", "sw.ws"], { w: "#ffffff", s: "#c8c0d8" });
  // 中央ヒーター
  const hot = (wave(f, 24) + 1) / 2;
  oval(11.5, 14.8, 3.6, 1.9, "#5c2430");
  oval(11.5, 14.8, 2.6, 1.2, hot > 0.5 ? "#ff6418" : "#d82820");
  px(11, 15, hot > 0.5 ? "#ffe860" : "#ff7820"); px(12, 15, hot > 0.5 ? "#ffe860" : "#ff7820");
  // フォークと膨らむマシュマロ
  [[3, 2, 7, 8, 0], [20, 2, 16, 8, 24]].forEach(([hx, hy, mx, my, ph]) => {
    const t = (f + ph) % 48;
    const big = pulse(t, 10, 18, 32, 40) > 0.5;
    line(hx, hy, mx, my, "#b8c4e0");
    line(hx, hy, hx + (hx < 11 ? 2 : -2), hy + 2, "#a86028");
    const rows = big
      ? [".WW.", "WWWw", "WWww", "ttTT"]
      : ["WWw", "Www", "tTT"];
    art(mx - (big ? 2 : 1), my - 1, rows, { W: "#ffffff", w: "#e4d8e8", t: "#f0a848", T: "#b8641c" });
  });
  // 立ちのぼる熱
  [[9, 0], [13, 8], [11, 16]].forEach(([x, ph]) => {
    const t = (f + ph) % 24;
    if (t < 12) dot(x + ((t >> 2) % 2), 11 - (t >> 1), t < 6 ? "#ff7820" : "#ffb040");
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
return electric_smore_roaster_8bit;
},
function(){
const parallel_rolling_ruler_8bit = (() => {
  // ローラーで平行線を引く透明定規　12fps・48コマ
  const S = 24, N = 48;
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
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  const s = wave(f, 48);
  const y = 8 + Math.round(s * 4);
  // 引かれた平行線
  for (let x = 3; x <= 19; x++) {
    dot(x, 3, "#2460d0");
    dot(x, 20, "#2460d0");
    if (f >= 12) dot(x, 8, "#6c9cf0");
    if (f >= 36) dot(x, 15, "#6c9cf0");
  }
  // 透明アクリル定規
  rect(2, y, 19, 8, "#c4f0ff");
  rect(2, y, 19, 1, "#ffffff");
  rect(2, y + 6, 19, 1, "#8cd4f4");
  rect(2, y + 7, 19, 1, "#50a8d8");
  for (let x = 4; x <= 18; x += 2) rect(x, y + 1, 1, x % 6 === 4 ? 2 : 1, "#2c70a8");
  // 溝と目盛りローラー
  rect(4, y + 3, 15, 3, "#14307c");
  const roll = ((Math.round(s * 12) % 3) + 3) % 3;
  for (let x = 6; x <= 16; x++) {
    const c = (x % 2 === 0);
    px(x, y + 3, (roll === 0) === c ? "#a8d8ff" : "#4890f0");
    px(x, y + 4, (roll === 1) === c ? "#e8f8ff" : "#2c6ad8");
    px(x, y + 5, (roll === 2) === c ? "#4890f0" : "#1c48a8");
  }
  rect(5, y + 3, 1, 3, "#e0e8fa");
  rect(17, y + 3, 1, 3, "#e0e8fa");
  // 透明感の斜め光沢
  const g0 = 3 + (f % 24);
  [[0, 2], [-1, 3], [-2, 4], [-3, 5]].forEach(([dx, dy]) => {
    const x = g0 + dx;
    if (x >= 2 && x <= 20 && (x < 4 || x > 18)) px(x, y + dy, "#ffffff");
    if (x >= 5 && x <= 17) px(x, y + 1, "#ffffff");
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
return parallel_rolling_ruler_8bit;
},
function(){
const vintage_tin_pie_safe_8bit = (() => {
  // 穴あきブリキ扉のレトロパイ保管棚　12fps・48コマ
  const S = 24, N = 48;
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, k, c) {
    if (k <= 0) return;
    dot(x, y, "#ffffff");
    if (k > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  // 天板のパイと瓶
  art(6, 2, ["..cccc..", ".cycycc.", "cycycycc", "bbbbbbbb"], { c: "#f4a830", y: "#ffe078", b: "#a85c1c" });
  art(16, 3, [".r", "ww", "ww"], { r: "#e02c3c", w: "#eef4ff" });
  // 青い木製の棚
  rect(2, 6, 19, 2, "#3c94b8");
  rect(2, 6, 19, 1, "#8cd8e8");
  rect(3, 8, 17, 11, "#24688c");
  rect(3, 8, 1, 11, "#3c94b8");
  rect(3, 19, 2, 2, "#1c4c6c");
  rect(18, 19, 2, 2, "#1c4c6c");
  const open = pulse(f, 14, 22, 30, 38);
  const gap = Math.round(open * 3);
  const door = (x, w, lit) => {
    rect(x, 9, w, 9, "#c0cce4");
    rect(x, 9, w, 1, "#eef4ff");
    rect(x, 17, w, 1, "#8290b4");
    if (w < 5) return;
    [[x + Math.floor(w / 2), 11], [x + Math.floor(w / 2), 15]].forEach(([cx, cy], i) => {
      const hole = lit === i ? "#ffc830" : "#2c2444";
      [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => px(cx + dx, cy + dy, hole));
      px(cx, cy, lit === i ? "#fff8c0" : "#2c2444");
      if (w > 5) { px(cx - 2, cy + (i ? -2 : 2), "#2c2444"); px(cx + 2, cy + (i ? -2 : 2), "#2c2444"); }
    });
  };
  const step = Math.floor(f / 6) % 4;
  door(4, 7, step < 2 ? step : -1);
  if (gap > 0) {
    rect(12, 9, gap, 9, "#1c1028");
    if (gap > 1) { rect(12, 14, gap, 1, "#ffe078"); rect(12, 15, gap, 1, "#c8741c"); }
  }
  door(12 + gap, 7 - gap, step >= 2 ? step - 2 : -1);
  px(10, 13, "#ffc830"); px(12 + gap, 13, "#ffc830");
  if (step === 1) glint(7, 11, 2, "#ffe878");
  if (step === 3) glint(15 + Math.ceil(gap / 2), 15, 1, "#ffe878");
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
return vintage_tin_pie_safe_8bit;
},
function(){
const rfid_inventory_wand_8bit = (() => {
  // 棚を撫でて読み取る白い無線読取棒　12fps・48コマ
  const S = 24, N = 48;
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
  function each(fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) px(x, y, fn(x, y));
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
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = "#251728";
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
  each((x, y) => {
    const u = x - y, v = x + y - 23;
    if (u >= -16 && u < -8 && v >= -2 && v <= 1) return v <= -1 ? "#6c6488" : "#3c3054";
    if (u >= -8 && u < -3 && v >= -3 && v <= 3) return v < -1 ? "#dce4f4" : v > 1 ? "#7c88ac" : "#aab4d4";
    if (u >= -3 && u <= 5 && v >= -2 && v <= 2) {
      if (u === -3) return "#38446c";
      return v < 0 ? "#ffffff" : v > 1 ? "#98a4c8" : "#dce6fa";
    }
    return "";
  });
  // 引き金と尻の青い帯
  px(8, 18, "#3c3054"); px(9, 17, "#3c3054"); px(9, 18, "#3c3054");
  px(3, 19, "#30a8e8"); px(4, 20, "#1c6cb0");
  // 緑の確認灯
  const on = f % 12 < 7;
  const lamp = on ? "#38f060" : "#146c34";
  rect(8, 13, 2, 2, lamp);
  if (on) px(8, 13, "#d8ffe0");
  line(11, 11, 13, 9, "#38b8f0");
  // 扇状電波が先端から広がる
  [0, 6].forEach((ph) => {
    const t = (f + ph) % 12;
    const r = 3 + t * 0.36;
    for (let a = 10; a <= 80; a += 3) {
      const rad = a * Math.PI / 180;
      dot(14 + Math.cos(rad) * r, 9 - Math.sin(rad) * r, t < 6 ? "#1484e0" : "#38c0ff");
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
return rfid_inventory_wand_8bit;
},
function(){
const shrine_ema_hanging_rack_8bit = (() => {
  // 絵馬掛け　12fps・48コマ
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
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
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
    // 白木の柱と横木、切妻屋根
    rect(3, 6, 2, 14, "#e8c48a"); rect(19, 6, 2, 14, "#c2925a");
    rect(5, 6, 14, 1, "#e8c48a"); rect(5, 13, 14, 1, "#c2925a");
    rect(10, 2, 4, 1, "#a8603c"); rect(7, 3, 10, 1, "#a8603c");
    rect(4, 4, 16, 1, "#8a4630"); rect(3, 5, 18, 1, "#5e2c28");
    rect(11, 2, 2, 1, "#ffd35a");
    // 風で順に波打つ絵馬札
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 3; i++) {
        const y = 8 + row * 7;
        const w = Math.sin(f * Math.PI / 12 - i * 1.3 - row * 0.8);
        const dx = w > 0.45 ? 1 : w < -0.45 ? -1 : 0;
        const x = 5 + i * 5;
        px(x + 1, y - 1, "#e8364a");
        part(() => art(x + dx, y, [".ll.", "llll", "lrrl", "dddd"], { l: "#ffe4ad", r: row === i % 2 ? "#e8364a" : "#4a9a58", d: "#d9a35e" }));
        dot(x + 1, y - 1, "#e8364a");
      }
    }
    // そよ風の筋
    const s = (f * 2) % 48;
    if (s < 18) { dot(2 + s, 12, "#8fd4e8"); dot(3 + s, 12, "#8fd4e8"); }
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
return shrine_ema_hanging_rack_8bit;
},
function(){
const mendel_pea_pod_genetics_8bit = (() => {
  // メンデルのエンドウ豆　12fps・48コマ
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
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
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
    const G = { l: "#b8f060", m: "#6cc83c", d: "#2f8a3a" };
    const Y = { l: "#fff29a", m: "#f5c830", d: "#c08418" };
    // 順番にぽんと光る豆
    function pea(x, y, c, start, big) {
      const t = f - start;
      const on = t >= 0 && t < 7;
      const up = t >= 1 && t < 4 ? 1 : 0;
      part(() => {
        if (big) art(x, y - up, [".mm.", "mlmm", "mmmd", ".dd."], { l: on ? "#ffffff" : c.l, m: on ? c.l : c.m, d: on ? c.m : c.d });
        else art(x, y - up, ["lm", "md"], { l: on ? "#ffffff" : c.l, m: on ? c.l : c.m, d: on ? c.m : c.d });
      });
    }
    function pod(x, y, w, c) {
      part(() => { rect(x, y, w, 1, c.m); rect(x + 1, y + 1, w - 2, 1, c.d); });
    }
    // 親のさや（緑と黄）
    pea(4, 3, G, 0, false); pea(6, 3, G, 2, false); pea(8, 3, G, 4, false);
    pea(14, 3, Y, 6, false); pea(16, 3, Y, 8, false); pea(18, 3, Y, 10, false);
    pod(3, 6, 8, G); pod(13, 6, 8, Y);
    // 枝分かれ
    line(7, 9, 7, 10, "#b8a8d0"); line(16, 9, 16, 10, "#b8a8d0");
    line(7, 10, 16, 10, "#b8a8d0"); line(11, 11, 12, 11, "#b8a8d0");
    // 子のさや：三つが緑、一つが黄
    pod(3, 17, 18, G); rect(6, 19, 12, 1, "#2f8a3a");
    pea(3, 13, G, 16, true); pea(8, 13, G, 22, true); pea(12, 13, G, 28, true); pea(17, 13, Y, 34, true);
    rect(3, 17, 18, 1, "#6cc83c"); rect(5, 17, 5, 1, "#b8f060");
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
return mendel_pea_pod_genetics_8bit;
},
function(){
const permafrost_ice_wedge_8bit = (() => {
  // 凍土の氷楔　12fps・48コマ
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, k, c) {
    if (k < 0 || k > 5) return;
    dot(x, y, "#ffffff");
    if (k >= 1 && k <= 4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, c);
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
    // 凍土の地層ブロック
    rect(3, 6, 18, 4, "#8a5a3c"); rect(3, 10, 18, 4, "#6b3f2e");
    rect(3, 14, 18, 4, "#553025"); rect(3, 18, 18, 3, "#3f2220");
    for (const [x, y] of [[4, 8], [5, 12], [19, 11], [4, 16], [18, 16], [6, 19], [17, 19], [19, 7]]) { px(x, y, "#b88864"); px(x + 1, y, "#8a5a3c"); }
    // 深く刺さる氷のくさび
    part(() => {
      poly([[5.5, 5], [18.5, 5], [12.2, 20.5], [11.8, 20.5]], "#a8e4ff");
      poly([[12, 5], [18.5, 5], [12, 20.5]], "#5cb4ee");
      line(8, 6, 11, 15, "#ffffff"); line(9, 6, 11, 12, "#ffffff");
      line(13, 8, 16, 6, "#d8f6ff"); line(12, 13, 14, 10, "#d8f6ff");
      px(11, 18, "#d8f6ff"); px(12, 19, "#5cb4ee");
    });
    // 地表の霜
    rect(3, 5, 18, 1, "#eef8ff");
    for (const x of [3, 4, 6, 18, 20]) px(x, 4, "#ffffff");
    px(5, 3, "#cfe8f8"); px(19, 3, "#cfe8f8");
    // 結晶面を走るきらめき
    spark(10, 9 + Math.floor(f / 3), f < 24 ? f % 6 : -1, "#e8fbff");
    spark(15, 9, f - 26, "#d8f6ff");
    spark(5, 3, f - 8, "#bfe6ff");
    spark(19, 3, f - 38, "#bfe6ff");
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
return permafrost_ice_wedge_8bit;
},
function(){
const bg_patagonia_granite_spires_8bit = (() => {
  // 朝焼けの花崗岩三峰　12fps・48コマ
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, c);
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
    // 朝焼けの空と氷河湖
    const sky = ["#2a2460", "#2a2460", "#453078", "#453078", "#723c86", "#723c86", "#b4507c", "#b4507c", "#e8786a", "#ffa868", "#ffc878"];
    for (let y = 3; y <= 13; y++) rect(3, y, 18, 1, sky[y - 3]);
    rect(3, 14, 18, 3, "#2b3c80"); rect(3, 17, 18, 4, "#1c2660");
    px(3, 3, ""); px(20, 3, ""); px(3, 20, ""); px(20, 20, "");
    g[3 * S + 3] = g[3 * S + 20] = g[20 * S + 3] = g[20 * S + 20] = "";
    dot(5, 4, f % 24 < 12 ? "#ffffff" : "#8a80c0"); dot(18, 5, f % 16 < 8 ? "#8a80c0" : "#fff4c0");
    // 流れる紅い薄雲
    const c = Math.floor(f / 4);
    for (let i = 0; i < 5; i++) px(3 + (i + c) % 12, 6, "#ff8a7a");
    for (let i = 0; i < 4; i++) px(9 + (i + c) % 12, 8, "#ffb088");
    // 三本の花崗岩塔（左が陽、右が影）
    function spire(tx, ty, lx, rx) {
      poly([[tx, ty], [lx, 14], [rx + 1, 14]], "#f4603c");
      poly([[tx, ty], [tx + 0.8, ty + 2], [tx + 0.2, 14], [rx + 1, 14]], "#a82c48");
      px(tx, ty, "#ffd070"); px(tx - 1, ty + 2, "#ff9a50");
    }
    spire(7, 7, 3.5, 10);
    spire(17, 7, 14, 20);
    spire(12, 4, 8, 15.5);
    rect(3, 13, 18, 1, "#4a2850");
    // 揺らぐ鏡像
    for (const [tx, len, half] of [[7, 3, 3], [12, 6, 3], [17, 3, 3]]) {
      for (let j = 0; j < len; j++) {
        const y = 14 + j;
        const w = Math.max(0, Math.round(half * (1 - j / (len + 0.5))));
        const off = Math.round(Math.sin(f * Math.PI / 12 + j * 1.6) * 0.9);
        for (let i = -w; i <= w; i++) px(tx + i + off, y, i <= 0 ? "#b84860" : "#74305c");
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = 4 + (Math.floor(f / 3) + i * 6) % 15;
      px(x, 16 + i, "#7a98e0"); px(x + 1, 16 + i, "#7a98e0");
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
return bg_patagonia_granite_spires_8bit;
},
function(){
const ui_fishing_tension_arc_8bit = (() => {
  // 釣りの張力アーチ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は濃い線で区切る
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (top[i]) g[i] = top[i];
        else if (g[i] && ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = K;
      }
    }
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
    const cx = 11.5, cy = 13;
    // 中央が緑、外へ黄・赤の張力帯
    for (let y = 3; y <= 14; y++) {
      for (let x = 3; x <= 20; x++) {
        const dx = x - cx, dy = cy - y, d = Math.hypot(dx, dy);
        if (dy < -1 || d > 9.4 || d < 6) continue;
        const a = Math.abs(Math.atan2(dx, dy));
        const hi = d > 8.3;
        px(x, y, a < 0.5 ? (hi ? "#a8f870" : "#3cc850") : a < 1.05 ? (hi ? "#ffee80" : "#f5b820") : (hi ? "#ff8a78" : "#e03848"));
      }
    }
    // 緑帯の中で小刻みに揺れ、ときどき大きく振れる魚影針
    const big = f >= 24 ? Math.sin((f - 24) * Math.PI / 12) * 0.85 : 0;
    const a = big + Math.sin(f * Math.PI / 3) * 0.14;
    const tx = cx + Math.sin(a) * 6, ty = cy - Math.cos(a) * 6;
    part(() => {
      line(cx, cy, tx, ty, "#d8e4f4");
      ell(tx, ty, 1, 1.6, "#ffffff");
      px(tx - 1, ty + 2, "#ffffff"); px(tx + 1, ty + 2, "#ffffff");
    });
    part(() => { ell(cx, cy, 2, 2, "#ffc830"); px(11, 12, "#fff4b0"); });
    // 水面の波紋
    part(() => ell(cx, 18.4, 8.4, 2.4, "#2878c8"));
    const r = (f % 16) / 16;
    const rx = 2 + r * 5.5, ry = 0.6 + r * 1.2;
    for (let i = 0; i < 24; i++) {
      const t = i / 24 * Math.PI * 2;
      px(cx + Math.cos(t) * rx, 18.4 + Math.sin(t) * ry, "#8ee4ff");
    }
    part(() => { px(11, 17, "#ff5060"); px(12, 17, "#ff5060"); px(11, 18, "#ffffff"); px(12, 18, "#ffffff"); });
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
return ui_fishing_tension_arc_8bit;
}
]);
