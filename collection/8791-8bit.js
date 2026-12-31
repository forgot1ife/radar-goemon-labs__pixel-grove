window.pixelBatch("8791-8bit",[
function(){
const terr_river_step_pool_cascade_8bit = (() => {
  // 階段状の丸岩を清流が跳ねる渓流の段滝床　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    function rock(x, y, rx, ry) {
      part(() => {
        ell(x, y, rx, ry, "#8c94a8");
        ell(x - 0.5, y - 0.8, rx - 0.8, ry - 0.9, "#b8c0d0");
        rect(Math.round(x - rx + 1), Math.round(y - ry), Math.round(rx), 1, "#58b838");
        px(x - rx + 1, y - ry + 1, "#38902c");
      });
    }
    function pool(x, y, w) {
      part(() => {
        rect(x, y, w, 2, "#38c0e8");
        rect(x + 1, y + 2, w - 2, 1, "#1c88c4");
        const s = Math.floor(f / 4) % 4;
        for (let i = s; i < w - 1; i += 4) px(x + i, y, "#d4f8ff");
      });
    }
    function fall(x, y, w, h) {
      part(() => {
        for (let j = 0; j < h; j++) {
          for (let i = 0; i < w; i++) {
            const k = (j - Math.floor(f / 2) + i * 2 + 48) % 4;
            px(x + i, y + j, k === 0 ? "#ffffff" : k === 1 ? "#a8ecff" : "#48c4ec");
          }
        }
      });
    }
    function foam(x, y, phase) {
      for (let i = 0; i < 4; i++) {
        const a = (f + i * 3 + phase) % 12;
        px(x + i, y - (a < 4 ? 1 : 0), "#ffffff");
        px(x + i, y, a < 8 ? "#ffffff" : "#c4f0ff");
        if (a < 5) dot(x + i + (i < 2 ? -1 : 1), y - 1 - a * 0.6, "#40b0f0");
      }
    }
    rock(14.5, 5.6, 3, 2.6);
    rock(5.5, 6.4, 2.5, 2.8);
    pool(6, 4, 7);
    rock(18, 11, 3, 3);
    fall(8, 6, 4, 5);
    pool(7, 11, 9);
    foam(8, 11, 0);
    rock(6, 13, 3, 3);
    rock(18.5, 16.8, 2.5, 3);
    fall(11, 13, 4, 5);
    pool(6, 18, 12);
    foam(11, 18, 6);
    rock(6, 18, 3, 2.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return terr_river_step_pool_cascade_8bit;
},
function(){
const bg_spice_bazaar_lanterns_8bit = (() => {
  // 色鮮やかな香辛料山と真鍮灯が並ぶ市場景　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    // アーチ天井の通り
    for (let y = 2; y < 21; y++) {
      for (let x = 3; x < 21; x++) {
        const dx = Math.abs(x - 11.5);
        if (y < 10 && Math.hypot(dx, y - 10) > 8.8) continue;
        const inner = dx < 7 && (y >= 10 || Math.hypot(dx, y - 10) < 6.6);
        let c = inner ? (y < 9 ? "#46204c" : "#6c2c50") : "#dc9454";
        if (!inner && (y % 4 === 1 || (x + y) % 9 === 0)) c = "#a85c30";
        px(x, y, c);
      }
    }
    rect(3, 20, 18, 1, "#a85c30");
    // 真鍮の透かしランプ
    [[6, 8, 0], [11, 6, 2], [16, 8, 4]].forEach(([x, y, p]) => {
      line(x, 4, x, y - 1, "#c89830");
      part(() => {
        const bright = (f + p * 4) % 16 < 8;
        px(x, y, "#ffd848"); px(x + 1, y, "#ffd848");
        rect(x - 1, y + 1, 4, 3, "#c88818");
        rect(x, y + 1, 2, 3, bright ? "#fff8b8" : "#ffc830");
        rect(x, y + 4, 2, 1, "#ffd848");
      });
    });
    // 香辛料の円すい山と鉢
    [[4, "#ffd020", "#fff080"], [10, "#e82c2c", "#ff7860"], [16, "#f87c14", "#ffb44c"]].forEach(([x, c, hi]) => {
      part(() => {
        rect(x + 1, 14, 2, 1, c);
        rect(x, 15, 4, 2, c);
        rect(x - 1 + (x === 4 ? 1 : 0), 17, x === 4 ? 5 : 6 - (x === 16 ? 1 : 0), 1, c);
        px(x + 1, 14, hi); px(x + 1, 15, hi); px(x, 16, hi);
        rect(x - (x === 4 ? 0 : 1), 18, x === 10 ? 6 : 5, 2, "#8c4a24");
        rect(x - (x === 4 ? 0 : 1), 18, x === 10 ? 6 : 5, 1, "#e8a050");
      });
    });
    // 香りの光粒
    for (let i = 0; i < 5; i++) {
      const a = (f + i * 10) % 48;
      px(6 + i * 3 + Math.sin(a * 0.3 + i), 15 - a * 0.15, a % 8 < 5 ? "#ffe880" : "#ff9c60");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bg_spice_bazaar_lanterns_8bit;
},
function(){
const sport_badminton_shuttle_tube_8bit = (() => {
  // 羽根球が整然と詰まった円筒のシャトル筒　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const hop = Math.round(Math.max(0, Math.sin(t * 2)) * 2);
    // 一番上のシャトル
    part(() => {
      art(5, 4 - hop, [
        "W.WW.W",
        "WwWWwW",
        "WWwwWW",
        ".WWWW.",
        ".rrrr.",
        "..TT.."
      ], { W: "#ffffff", w: "#b4c0e0", r: "#e84048", T: "#e8b878" });
    });
    // 緑と白の円筒
    part(() => {
      rect(4, 9, 8, 12, "#2cb458");
      rect(4, 9, 8, 1, "#d4dcee");
      rect(4, 10, 8, 2, "#f8fbff");
      rect(4, 18, 8, 2, "#f8fbff");
      rect(5, 9, 1, 12, "#94eca8");
      rect(10, 9, 2, 12, "#178040");
      rect(10, 10, 2, 2, "#c0cce4"); rect(10, 18, 2, 2, "#c0cce4");
      ell(7.5, 15, 2, 1.6, "#ffffff");
      px(7, 15, "#e84048"); px(8, 15, "#e84048");
    });
    // 外したふたと横のシャトル
    part(() => {
      ell(17, 19, 3.4, 1.8, "#178040");
      ell(17, 18.4, 3, 1.2, "#4cd470");
    });
    part(() => {
      art(13, 9, [
        "WWW.....",
        "WwWWW...",
        ".WwwWWr.",
        "..WWWrTT",
        "....WrTT",
        "......T."
      ], { W: "#ffffff", w: "#b4c0e0", r: "#e84048", T: "#e8a860" });
    });
    spark(f, 8, 13, 4, "#ffc020");
    spark(f, 32, 19, 7, "#38b0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return sport_badminton_shuttle_tube_8bit;
},
function(){
const cloth_victorian_lace_collar_8bit = (() => {
  // 首元を華やかに彩る白いレースの付け襟　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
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
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const sway = Math.round(Math.sin(t * 2));
    const wave = x => Math.round(Math.sin(t * 2 + x * 0.6) * 0.45);
    // 波打つ白いレースの丸襟
    for (let y = 2; y < 18; y++) {
      for (let x = 2; x < 22; x++) {
        const outer = ((x - 11.5) / 9.3) ** 2 + ((y - 9) / 7) ** 2;
        const inner = ((x - 11.5) / 3.9) ** 2 + ((y - 7.2) / 3.4) ** 2;
        if (outer > 1 || inner <= 1) continue;
        let c = "#ffffff";
        if (outer > 0.74) c = (x + y) % 3 === 0 ? "#b8b0dc" : "#f4f0ff";
        else if (inner < 1.7) c = "#d8d4f0";
        else if (x % 3 === 0 && y % 3 === 1) c = "#8c80bc";
        else if ((x % 3 === 0 && y % 3 !== 1) || (x % 3 !== 0 && y % 3 === 1)) c = "#e4e0f8";
        px(x, y + (outer > 0.74 ? wave(x) : 0), c);
      }
    }
    for (let x = 4; x <= 19; x += 3) {
      const u = (x - 11.5) / 9.3;
      px(x, 9 + Math.sqrt(1 - u * u) * 7 + 0.6 + wave(x), "#f4f0ff");
    }
    // 水色のリボンと真珠
    part(() => {
      line(10, 14, 8 + sway, 20, "#58c0f0"); line(11, 14, 9 + sway, 20, "#2c90d0");
      line(13, 14, 15 + sway, 20, "#2c90d0"); line(12, 14, 14 + sway, 20, "#58c0f0");
    });
    part(() => {
      art(7, 11, [
        "BB.....BB",
        "BLBB.BBLB",
        "BBBBBBBBB",
        "BB.....BB"
      ], { B: "#48b4ec", L: "#b4ecff" });
    });
    part(() => { rect(11, 12, 2, 2, "#fff4e8"); });
    px(11, 12, "#ffffff"); px(12, 13, "#e0b8c8");
    spark(f, 6, 4, 4, "#58b8ff");
    spark(f, 30, 19, 3, "#ff8ab8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return cloth_victorian_lace_collar_8bit;
},
function(){
const drink_austrian_melange_tray_8bit = (() => {
  // 銀盆に小さな水グラスと並ぶウィーン珈琲杯　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    // 銀の楕円トレイ
    part(() => {
      ell(11.5, 17, 9.4, 3.8, "#8c9cc4");
      ell(11.5, 16.4, 8.4, 2.8, "#e0e8fa");
      line(5, 17, 8, 18, "#ffffff");
    });
    // 泡のカップ
    part(() => {
      ell(8.5, 17, 5.5, 1.6, "#ffffff");
    });
    part(() => {
      rect(5, 11, 8, 5, "#ffffff");
      rect(6, 16, 6, 1, "#ffffff");
      rect(11, 11, 2, 5, "#c8d0ec");
      rect(5, 13, 8, 1, "#e8b038");
      px(13, 12, "#ffffff"); px(14, 12, "#ffffff"); px(14, 13, "#ffffff"); px(13, 14, "#ffffff");
    });
    part(() => {
      ell(8.5, 10.5, 4, 1.6, "#fff0d0");
      rect(7, 8, 4, 2, "#fff0d0");
      px(7, 10, "#d89850"); px(10, 9, "#d89850"); px(9, 11, "#e8b870"); px(8, 8, "#ffffff");
    });
    // 水の小グラス
    part(() => {
      rect(16, 9, 4, 8, "#d8f4ff");
      rect(16, 11, 4, 6, "#68c4f4");
      rect(16, 11, 4, 1, "#b8ecff");
      rect(19, 12, 1, 5, "#2c8cd0");
      px(17, 12, "#ffffff"); px(17, 13, "#ffffff");
    });
    // 銀の小さじ
    part(() => { line(13, 19, 17, 18, "#c4d0ec"); rect(11, 19, 2, 1, "#ffffff"); });
    // 湯気
    for (let k = 0; k < 6; k++) {
      if ((k + 48 - Math.floor(f / 3)) % 8 < 6) {
        dot(8 + Math.round(Math.sin(k * 1.1 - t * 3)), 6 - k, "#8c7cb4");
      }
    }
    spark(f, 16, 18, 9, "#38b0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return drink_austrian_melange_tray_8bit;
},
function(){
const toy_pop_tube_accordion_ring_8bit = (() => {
  // 蛇腹が伸び縮みする虹色のポップチューブ玩具　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    const stretch = (1 - Math.cos(t * 2)) / 2;
    const h = Math.round(4 + stretch * 5);
    const rainbow = [
      ["#ff5058", "#c01c38"], ["#ff9828", "#cc6008"], ["#ffe030", "#d0a000"],
      ["#50d048", "#1c9030"], ["#28c8e8", "#0c84b0"], ["#4474f0", "#2444b0"], ["#b058e0", "#782ca8"]
    ];
    const by = 13;
    const pts = [];
    for (let i = 0; i <= h; i++) pts.push([5.5, by - h + i, 1, 0]);
    for (let i = 1; i < 16; i++) {
      const a = Math.PI - i / 16 * Math.PI;
      pts.push([11.5 + Math.cos(a) * 6, by + Math.sin(a) * 5, Math.cos(a), Math.sin(a)]);
    }
    for (let i = 0; i <= h; i++) pts.push([17.5, by - i, 1, 0]);
    // 蛇腹の節ごとに色と太さを変える
    const total = pts.length - 1;
    pts.forEach(([x, y, nx, ny], i) => {
      const u = i / total;
      const c = rainbow[Math.min(6, Math.floor(u * 7))];
      const rib = Math.floor(u * 22) % 2;
      const wide = rib ? 1.5 : 2;
      for (let k = -wide; k <= wide; k += 0.5) px(x + nx * k, y + ny * k, c[rib]);
    });
    // 両端の口
    for (const [x, c] of [[5, "#8c1028"], [18, "#54187c"]]) {
      part(() => { rect(x - 2, by - h - 2, 5, 2, c); rect(x - 1, by - h - 2, 3, 1, "#2a1028"); });
    }
    const shine = pts[Math.floor(f / 48 * pts.length)];
    px(shine[0], shine[1], "#ffffff"); px(shine[0] - 1, shine[1], "#ffffff");
    if (stretch > 0.6) {
      dot(11, 6, "#ff3888"); dot(12, 6, "#ff3888"); dot(12, 5, "#ff3888"); dot(12, 4, "#ff3888"); dot(13, 4, "#ff3888");
      dot(10, 10, "#ffa818"); dot(14, 9, "#ffa818");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return toy_pop_tube_accordion_ring_8bit;
},
function(){
const deco_korean_norigae_pendant_8bit = (() => {
  // 翡翠の蝶と三色房が垂れる伝統のノリゲ飾り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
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
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    const s = Math.sin(t * 2);
    // 組紐の結び
    part(() => {
      art(9, 2, [
        ".RRRR.",
        "RR..RR",
        ".RRRR.",
        "..YY.."
      ], { R: "#e83048", Y: "#ffd030" });
    });
    // 三色の房
    [[7, "#e82c44", "#ff8088", -1], [11, "#2c50d8", "#6c9cff", 0], [15, "#ffc818", "#fff070", 1]].forEach(([x, c, hi, side], i) => {
      part(() => {
        const sw = Math.round(Math.sin(t * 2 - i * 0.8));
        line(11 + side, 12, x + 1, 13, "#e8a820");
        rect(x, 13, 2, 2, "#ffd030");
        for (let y = 15; y <= (i === 1 ? 20 : 19); y++) {
          const off = Math.round(sw * (y - 14) / 5) + side * (y > 17 ? 1 : 0);
          rect(x + off, y, 2, 1, c);
          px(x + off, y, hi);
          if (y > 16) px(x + off + (side < 0 ? -1 : 2), y, c);
        }
      });
    });
    // 翡翠の蝶
    part(() => {
      art(5, 6, [
        ".GGG.....GGG.",
        "GLLGG...GGLLG",
        "GLGGGGYGGGGLG",
        ".GGGGGYGGGGG.",
        "..gGGgYgGGg..",
        "..ggg.Y.ggg.."
      ], { G: "#2cc088", L: "#b4ffd8", g: "#148860", Y: "#ffd030" });
    });
    px(11, 8, "#e83048"); px(11, 9, "#e83048");
    const k = Math.floor(f / 4) % 6;
    const [gx, gy] = [[6, 7], [7, 7], [8, 8], [15, 8], [16, 7], [15, 7]][k];
    px(gx, gy, "#ffffff");
    spark(f, 8, 4, 4, "#30c890");
    spark(f, 32, 19, 5, "#30c890");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_korean_norigae_pendant_8bit;
},
function(){
const mat_raw_stained_glass_frit_8bit = (() => {
  // 焼き付け用の五色の砕き硝子粒が入った小瓶　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }
  function spark(f, at, x, y, c) {
    const a = (f - at + N) % N;
    if (a >= 9) return;
    dot(x, y, "#ffffff");
    if (a > 1 && a < 7) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f, t) {
    // 広口の透明瓶
    part(() => {
      rect(7, 3, 10, 3, "#bce0f4");
      rect(7, 3, 10, 1, "#f0fcff");
      rect(7, 5, 10, 1, "#6ca8d0");
    });
    part(() => {
      rect(6, 7, 12, 1, "#d4f0fc");
      rect(5, 8, 14, 12, "#d4f0fc");
      rect(6, 20, 12, 1, "#8cc4e8");
    });
    // 五色のガラス粒
    const layers = [
      ["#ff4854", "#ff9c94", "#bc1c3c"],
      ["#ffd824", "#fff48c", "#d89408"],
      ["#40c850", "#98f090", "#1c8c3c"],
      ["#3090f0", "#8cd0ff", "#1c5cbc"],
      ["#a858e0", "#dca0ff", "#7030a8"]
    ];
    for (let y = 10; y < 20; y++) {
      for (let x = 6; x < 18; x++) {
        const wobble = y % 2 === 0 && (x * 5 + y) % 7 < 2 ? -1 : 0;
        const c = layers[Math.min(4, Math.max(0, Math.floor((y + wobble - 10) / 2)))];
        const n = (x * 7 + y * 13) % 11;
        px(x, y, c[n < 2 ? 1 : n > 8 ? 2 : 0]);
      }
    }
    px(8, 9, "#ff4854"); px(9, 9, "#ff4854"); px(13, 9, "#ff9c94"); px(14, 9, "#ff4854");
    rect(6, 9, 1, 9, "#ffffff");
    // 粒が順にまたたく
    [[9, 11], [14, 13], [8, 15], [15, 17], [11, 19], [12, 12]].forEach(([x, y], i) => {
      const a = (f + i * 8) % 48;
      if (a < 8) {
        px(x, y, "#ffffff");
        if (a > 1 && a < 6) { px(x - 1, y, "#fffbd0"); px(x + 1, y, "#fffbd0"); px(x, y - 1, "#fffbd0"); px(x, y + 1, "#fffbd0"); }
      }
    });
    spark(f, 14, 3, 7, "#ff5070");
    spark(f, 36, 20, 5, "#3098f8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return mat_raw_stained_glass_frit_8bit;
},
function(){
const inst_african_caxixi_basket_8bit = (() => {
  // 底にひょうたんを貼った籐編み打楽器カシシ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    function caxixi(x, y, lean) {
      part(() => {
        // 持ち手
        px(x + 3 + lean, y, "#b86c24"); px(x + 4 + lean, y, "#b86c24");
        px(x + 2 + lean, y + 1, "#b86c24"); px(x + 5 + lean, y + 1, "#b86c24");
        px(x + 2 + lean, y + 2, "#b86c24"); px(x + 5 + lean, y + 2, "#b86c24");
        // 編み籠
        const widths = [4, 4, 4, 6, 6, 6, 8, 8, 8, 8];
        widths.forEach((w, j) => {
          const off = Math.round(lean * (1 - j / 10));
          const c = ["#e8b860", "#e8b860", "#e83830", "#e83830", "#ffcc20", "#ffcc20", "#28a848", "#28a848", "#e83830", "#e8b860"][j];
          for (let i = 0; i < w; i++) {
            const weave = (i + j) % 2 && i > 0;
            px(x + 4 - w / 2 + i + off, y + 3 + j, weave ? { "#e8b860": "#b87c30", "#e83830": "#a81c28", "#ffcc20": "#d08c08", "#28a848": "#167430" }[c] : c);
          }
        });
        // ひょうたんの底
        rect(x, y + 13, 8, 2, "#8c4c20");
        rect(x + 1, y + 13, 3, 1, "#c4803c");
      });
    }
    const a = Math.round(Math.sin(t * 4));
    caxixi(3, 4 + a, Math.max(0, a));
    caxixi(13, 4 - a, Math.min(0, a));
    if (a > 0) { dot(13, 5, "#ffa018"); dot(12, 4, "#ffa018"); dot(21, 8, "#ffa018"); }
    if (a < 0) { dot(10, 5, "#ffa018"); dot(11, 4, "#ffa018"); dot(2, 8, "#ffa018"); }
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 4) % 12;
      dot(11 + (i % 2), 20 - p * 0.6, p < 6 ? "#d8882c" : "#ffb848");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return inst_african_caxixi_basket_8bit;
},
function(){
const daily_japanese_hinoki_bath_tray_8bit = (() => {
  // 浴槽に渡して本や茶を置く木製のバストレー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], top = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  // 輪郭より手前に置く光や湯気
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const p = (x - cx) / (rx + 0.2), q = (y - cy) / (ry + 0.2);
        if (p * p + q * q <= 1) px(x, y, c);
      }
    }
  }
  // 重なる部品の境目にも暗い輪郭を入れる
  function part(fn) {
    const under = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && g[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) g[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) g[i] = layer[i];
  }

  function scene(f, t) {
    // 浴槽と湯
    part(() => {
      rect(3, 15, 18, 3, "#f4f8ff");
      rect(4, 18, 16, 2, "#dce6fa");
      rect(6, 20, 12, 1, "#a8b8dc");
      rect(4, 15, 16, 2, "#68d0ec");
      const s = Math.floor(f / 4) % 6;
      for (let x = 4 + s; x < 20; x += 6) rect(x, 16, 2, 1, "#d0f8ff");
    });
    // 白木のすのこ
    part(() => {
      rect(3, 12, 18, 2, "#f8d490");
      rect(3, 14, 18, 1, "#c8904c");
      rect(3, 12, 6, 1, "#fff0c4");
      for (let x = 5; x < 20; x += 4) px(x, 13, "#c8904c");
    });
    // 陶器のカップ
    part(() => {
      rect(4, 7, 5, 5, "#3870c0");
      rect(4, 7, 5, 1, "#98d058");
      rect(4, 9, 5, 1, "#e8f0ff");
      px(9, 8, "#3870c0"); px(9, 9, "#3870c0");
    });
    // 開いた本
    part(() => {
      art(10, 9, [
        "WW..WW",
        "WgWWgW",
        "WWggWW",
        "bbbbbb"
      ], { W: "#fff8e8", g: "#a89c90", b: "#c84040" });
      px(12, 9, "#fff8e8"); px(13, 9, "#fff8e8");
    });
    // 丸い白石けん
    part(() => {
      ell(18.5, 10.5, 2.5, 1.6, "#ffffff");
      rect(17, 11, 4, 1, "#d4dcf4");
    });
    for (let i = 0; i < 2; i++) {
      const a = (f + i * 24) % 48;
      if (a < 30) dot(16 + i * 3 + Math.round(Math.sin(a * 0.2)), 7 - a * 0.14, "#48b4f0");
    }
    for (let k = 0; k < 4; k++) {
      if ((k + 48 - Math.floor(f / 3)) % 8 < 6) dot(6 + Math.round(Math.sin(k * 1.2 - t * 3)), 5 - k, "#8c7cb4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    top = [];
    scene(f, f / N * Math.PI * 2);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of top) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return daily_japanese_hinoki_bath_tray_8bit;
}
]);
