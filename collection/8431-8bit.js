window.pixelBatch("8431-8bit",[
function(){
const shaker_peg_rail_shelf_8bit = (() => {
  // シェーカー式の壁掛け棚　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    rect(3, 3, 5, 4, "#d85438"); rect(3, 3, 5, 1, "#ff9470"); rect(5, 4, 1, 3, "#f8d8a0");
    rect(15, 3, 4, 4, "#68b880"); rect(15, 2, 4, 1, "#a86a34"); rect(16, 3, 1, 3, "#d0f4d8");
    rect(10, 4, 3, 3, "#fff4dc"); px(13, 5, "#fff4dc");
    rect(2, 7, 19, 2, "#e4ac68"); rect(2, 7, 19, 1, "#ffdca4");
    rect(2, 10, 19, 5, "#fce0b0"); rect(2, 10, 19, 1, "#fff4d8"); rect(2, 14, 19, 1, "#d4a468");
    for (let x = 3; x <= 19; x += 4) {
      rect(x, 11, 1, 3, "#7a3c14"); rect(x - 1, 12, 3, 1, "#7a3c14"); px(x, 12, "#f0a858");
    }
    const s = Math.round(wave(f, 48) * 1.4);
    line(10, 13, 9 + s, 16, "#8a5a2c"); line(11, 13, 12 + s, 16, "#8a5a2c");
    rect(9 + s, 15, 4, 1, "#3c78cc"); rect(9 + s, 16, 4, 1, "#f8d070");
    rect(8 + s, 17, 6, 3, "#3c78cc"); rect(9 + s, 20, 4, 1, "#3c78cc");
    rect(8 + s, 17, 1, 3, "#80b8fc"); px(9 + s, 17, "#80b8fc"); rect(13 + s, 17, 1, 3, "#24488c"); rect(10 + s, 20, 3, 1, "#24488c");
    spark(18, 18, f - 30, "#ffc840");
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
return shaker_peg_rail_shelf_8bit;
},
function(){
const desktop_mini_cnc_mill_8bit = (() => {
  // 卓上ミニCNC切削機　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    rect(2, 2, 19, 19, "#a8b4cc"); rect(2, 2, 19, 1, "#e4ecfc"); rect(2, 2, 1, 16, "#e4ecfc");
    rect(4, 4, 15, 13, "#c8ecf8");
    line(5, 9, 8, 6, "#ffffff"); line(5, 12, 7, 10, "#ffffff");
    rect(4, 6, 15, 1, "#68748c");
    rect(4, 14, 15, 1, "#f0b870"); rect(4, 15, 15, 2, "#b46c30");
    const x = Math.round(11 + 4 * wave(f, 48));
    rect(7, 14, 9, 1, "#7a3c18");
    rect(x - 2, 4, 5, 6, "#f08430"); rect(x - 2, 4, 1, 6, "#ffc078"); rect(x + 2, 4, 1, 6, "#b45418");
    px(x, 6, f % 8 < 4 ? "#80ff90" : "#2c9850");
    rect(x - 1, 10, 3, 2, "#e4ecfc"); px(x + 1, 10, "#68748c"); px(x + 1, 11, "#68748c");
    rect(x, 12, 1, 3, f % 2 ? "#44485c" : "#8c94ac");
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 2) % 6, d = i % 2 ? 1 : -1;
      dot(x + d * (1 + t * 0.6), 13 - t * (i === 2 ? 0.9 : 0.5), i === 2 ? "#ffffff" : "#d88c38");
    }
    if (f % 6 < 3) { dot(x - 1, 13, "#fff478"); dot(x + 1, 13, "#ffffff"); }
    rect(2, 17, 19, 4, "#4c546c"); rect(2, 17, 19, 1, "#8c94ac");
    rect(4, 19, 5, 1, "#222838"); px(5 + Math.floor(f / 8) % 3, 19, "#60f0c0");
    px(15, 19, "#ff4438"); px(17, 19, "#e4ecfc");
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
return desktop_mini_cnc_mill_8bit;
},
function(){
const beach_foot_wash_shower_8bit = (() => {
  // 海辺の足洗い場　12fps・36コマ
  const S = 24, N = 36;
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
    rect(3, 2, 11, 2, "#f8e4bc"); rect(3, 2, 11, 1, "#fff8e4");
    for (let y = 4; y <= 15; y++) for (let x = 4; x <= 12; x++) {
      const grout = (y - 4) % 4 === 3 || (x - 4) % 3 === 2;
      px(x, y, grout ? "#e8fcff" : (Math.floor((x - 4) / 3) + Math.floor((y - 4) / 4)) % 2 ? "#3cb4d8" : "#80dcf0");
    }
    rect(7, 7, 7, 3, "#251728");
    rect(8, 8, 7, 1, "#4c94f8"); rect(14, 8, 2, 3, "#2060d0"); px(14, 8, "#4c94f8");
    rect(9, 6, 3, 1, "#2060d0"); px(10, 7, "#2060d0"); px(8, 8, "#b0d8ff");
    const path = [[15, 11], [16, 11], [17, 12], [17, 13], [18, 14], [18, 15]];
    path.forEach(([x, y], i) => {
      px(x, y, (i - Math.floor(f / 2) + 36) % 3 === 0 ? "#ffffff" : "#48c0ff");
      if (i > 1) px(x - 1, y, "#a8e8ff");
    });
    rect(2, 16, 19, 1, "#f0fcff");
    rect(3, 17, 17, 4, "#2c94c0");
    for (let x = 4; x <= 18; x += 3) { rect(x, 17, 2, 2, "#64d0ec"); px(x, 17, "#c0f4ff"); }
    rect(3, 20, 17, 1, "#e8c47c");
    rect(4, 20, 3, 1, "#f07860"); px(5, 19, "#f07860");
    const t = f % 12;
    if (t < 8) {
      const h = Math.sin(t / 8 * Math.PI) * 3;
      dot(17 - t * 0.4, 15 - h, "#2c9cf0");
      dot(19 + t * 0.2, 15 - h * 0.8, "#2c9cf0");
    }
    spark(18, 4, f % 36 - 18, "#ffc020");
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
return beach_foot_wash_shower_8bit;
},
function(){
const atp_synthase_rotor_8bit = (() => {
  // ATP合成酵素の回転模型　12fps・48コマ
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
    const lobe = (x, y, c, hi, lo) => {
      ell(x, y, 3.7, 3.7, "#251728"); ell(x, y, 2.8, 2.8, lo); ell(x - 0.4, y - 0.4, 2.3, 2.3, c);
      px(x - 1, y - 1, hi); px(x, y - 2, hi);
    };
    line(19, 9, 20, 17, "#6c58c8"); line(18, 9, 19, 16, "#9c88ec");
    lobe(8, 5, "#ff9428", "#ffe0a0", "#c85c10");
    lobe(14, 5, "#44c860", "#c0ffb8", "#208840");
    lobe(5, 9, "#44c860", "#c0ffb8", "#208840");
    lobe(17, 9, "#ff9428", "#ffe0a0", "#c85c10");
    lobe(11, 9, "#ff9428", "#ffe0a0", "#c85c10");
    for (let y = 13; y <= 16; y++) for (let x = 9; x <= 13; x++) {
      const k = (x + y - Math.floor(f / 2) + 48) % 4;
      px(x, y, k === 0 ? "#ffd0e8" : k === 1 ? "#ff70ac" : "#d83c84");
    }
    for (let y = 16; y <= 20; y++) for (let x = 4; x <= 18; x++) {
      if ((y === 16 || y === 20) && (x === 4 || x === 18)) continue;
      const k = (x + Math.floor(f / 2)) % 4;
      px(x, y, y === 16 ? (k < 2 ? "#e4d8ff" : "#b49cf8") : k === 0 ? "#d0c0ff" : k === 3 ? "#4c34a0" : "#8864e4");
    }
    [2, 20].forEach(x => { px(x, 18, "#ffd040"); px(x, 19, "#d89818"); });
    spark(3, 3, f % 24 - 4, "#ffc820");
    spark(19, 4, (f + 12) % 24 - 4, "#ffc820");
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
return atp_synthase_rotor_8bit;
},
function(){
const geyser_sinter_cone_8bit = (() => {
  // 珪華の間欠泉　12fps・48コマ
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
    const half = [2, 3, 4, 5, 6, 7, 8, 9];
    half.forEach((w, j) => {
      const y = 13 + j;
      for (let x = 11 - w; x <= 11 + w; x++)
        px(x, y, j % 2 ? (x < 9 ? "#f4d8a4" : x > 14 ? "#b4804c" : "#dcb078") : (x < 9 ? "#fffbe8" : x > 14 ? "#e0bc88" : "#fce8c0"));
    });
    px(2, 20, "#40c0d0"); px(3, 20, "#90ecf0"); px(19, 20, "#40c0d0"); px(20, 20, "#2894b0"); px(4, 19, "#90ecf0");
    rect(9, 13, 5, 1, "#38b8d0"); rect(10, 13, 2, 1, "#a0f0ff");
    const h = Math.round(9 * pulse(f, 4, 16, 30, 44));
    if (h > 0) {
      rect(10, 13 - h, 3, h, "#8cd8ff"); rect(11, 13 - h, 1, h, "#ffffff");
      for (let y = 13 - h; y < 13; y++) if ((y + f) % 4 === 0) px(10, y, "#e0f8ff");
      if (h > 3) {
        const w = Math.round(wave(f, 8));
        const cy = Math.max(5, 14 - h);
        ell(11, cy, 3 + h * 0.3, 2, "#e0ecfc");
        ell(8 + w, cy, 2.2, 1.8, "#ffffff"); ell(14 - w, cy, 2.2, 1.8, "#ffffff"); ell(11, cy - 1, 2.6, 2, "#ffffff");
      }
      if (h > 6) for (let i = 0; i < 2; i++) {
        const t = (f + i * 4) % 8, d = i ? 1 : -1;
        dot(11 + d * (6 + t * 0.4), 6 + t, "#48b4f0");
      }
    } else {
      const t = Math.floor(f / 2) % 3;
      px(11, 12 - t % 2, "#ffffff");
      dot(10 + t, 9 - t, "#a8b8d8"); dot(11 + t % 2, 6 - t, "#a8b8d8");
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
return geyser_sinter_cone_8bit;
},
function(){
const bg_deep_coral_trench_8bit = (() => {
  // 発光サンゴの海溝　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 3 && y <= S - 3) post.push([x, y, c]);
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
    for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
      if ((x === 2 || x === 20) && (y === 2 || y === 20)) continue;
      px(x, y, y < 6 ? "#2464b4" : y < 10 ? "#1c4a94" : y < 15 ? "#143274" : "#0e2056");
    }
    for (let y = 3; y < 9; y++) { px(9 - Math.floor(y / 2), y, "#3c84d0"); px(15 - Math.floor(y / 2), y, "#3c84d0"); }
    [1, 1, 2, 2, 3, 4, 4, 3, 4, 5, 6, 6, 7].forEach((w, j) => {
      rect(2, 8 + j, w, 1, "#2c1c50"); px(1 + w, 8 + j, "#543880");
    });
    [2, 3, 3, 2, 3, 4, 5, 5, 6].forEach((w, j) => {
      rect(21 - w, 12 + j, w, 1, "#2c1c50"); px(21 - w, 12 + j, "#543880");
    });
    const g = wave(f, 24) > 0;
    const pink = g ? "#ff8ccc" : "#d84c9c", cyan = g ? "#48e8f0" : "#90fcff", vio = g ? "#c080ff" : "#8c50e0";
    art(3, 9, ["p.p.p", "p.p.p", ".ppp.", "..p..", "..p.."], { p: pink });
    art(15, 12, ["c...c", "cc.cc", ".ccc.", "..c.."], { c: cyan });
    art(9, 17, ["v.v.v", "vvvvv", ".vvv."], { v: vio });
    dot(3, 8, g ? "#ffe0f4" : "#8c3878"); dot(19, 11, g ? "#206c94" : "#e0ffff"); dot(11, 16, g ? "#ecd8ff" : "#4c2c8c");
    for (let i = 0; i < 3; i++) {
      const a = f / 48 * Math.PI * 2 + i * 0.9;
      const x = Math.round(11 + 5 * Math.cos(a)), y = Math.round(8 + 3 * Math.sin(a) + i % 2);
      const d = -Math.sin(a) >= 0 ? 1 : -1;
      const c = ["#ffe048", "#78f4ff", "#ffa040"][i];
      px(x, y, c); px(x - d, y, c); px(x + d, y, "#ffffff"); px(x - d * 2, y - 1, c); px(x - d * 2, y + 1, c);
    }
    px(17, 5 - Math.floor(f / 8) % 3, "#a8dcff"); px(5, 6 - Math.floor((f + 12) / 8) % 3, "#a8dcff");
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
return bg_deep_coral_trench_8bit;
},
function(){
const web_timeline_keyframe_8bit = (() => {
  // タイムラインのキーフレーム　12fps・48コマ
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
    rect(2, 3, 19, 17, "#3c4258"); rect(2, 3, 19, 3, "#252a3c"); rect(2, 19, 19, 1, "#2c3044");
    px(3, 4, "#ff5c5c"); px(5, 4, "#ffcc30"); px(7, 4, "#48d868"); rect(13, 4, 6, 1, "#646c88");
    for (let x = 3; x <= 19; x += 2) px(x, 7, "#9ca4bc");
    for (let x = 5; x <= 17; x += 6) px(x, 8, "#9ca4bc");
    rect(2, 12, 19, 3, "#6c7490"); rect(2, 12, 19, 1, "#8c94b0");
    const t = f < 24 ? f / 24 : (48 - f) / 24;
    const head = Math.round(4 + 14 * t);
    rect(3, 17, 17, 1, "#283050"); rect(3, 17, head - 2, 1, "#54a4f8");
    [5, 11, 17].forEach(cx => {
      const on = Math.abs(head - cx) <= 2;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d === 3 && Math.abs(dx) < 3 && Math.abs(dy) < 3) px(cx + dx, 13 + dy, "#251728");
        else if (d <= 2) px(cx + dx, 13 + dy, on ? (d < 2 ? "#ffffff" : "#ffee60") : dx + dy < 0 ? "#ffe468" : dx + dy > 0 ? "#d8880c" : "#ffc01c");
      }
      if (on) { dot(cx, 9, "#fff478"); dot(cx - 3, 10, "#fff478"); dot(cx + 3, 10, "#fff478"); }
    });
    rect(head - 1, 7, 3, 2, "#ff3854"); px(head - 1, 7, "#ff98a4");
    for (let y = 9; y <= 18; y++) if (Math.abs(y - 13) > 1) px(head, y, "#ff3854");
    px(head, 13, "#ff3854");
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
return web_timeline_keyframe_8bit;
},
function(){
const animal_leafy_sea_sheep_8bit = (() => {
  // テングモウミウシ　12fps・48コマ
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
    const leaf = (x, y, ph) => {
      const sw = Math.round(wave(f, 48, ph));
      const rows = ["..p..", ".pPp.", ".pPp.", "gGvgd", "gGvgd", "gGvgd", ".gvd.", "..v.."];
      const pal = { p: "#f0509c", P: "#ffacd0", g: "#48c850", G: "#a4f484", v: "#1c7438", d: "#2c9844" };
      const cells = [];
      rows.forEach((row, j) => {
        const dx = j < 2 ? sw : j < 4 ? Math.round(sw / 2 + 0.1) : 0;
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([x + i + dx, y + j, pal[row[i]]]);
      });
      cells.forEach(([a, b]) => { px(a - 1, b, "#251728"); px(a + 1, b, "#251728"); px(a, b - 1, "#251728"); px(a, b + 1, "#251728"); });
      cells.forEach(([a, b, c]) => px(a, b, c));
    };
    leaf(8, 3, 1.6);
    leaf(3, 6, 0.8);
    leaf(2, 12, 0);
    const s = Math.round(wave(f, 24) * 0.7);
    line(13, 12, 13 + s, 7, "#ffffff"); line(17, 12, 18 + s, 7, "#ffffff");
    rect(13 + s, 5, 2, 3, "#5c3080"); rect(18 + s, 5, 2, 3, "#5c3080");
    px(13 + s, 5, "#a870d0"); px(18 + s, 5, "#a870d0");
    ell(13.5, 15.5, 7, 5, "#251728");
    ell(8, 18, 4, 2, "#e4d8f0");
    ell(13.5, 15.5, 6.2, 4.2, "#ffffff");
    rect(10, 19, 8, 1, "#e4d8f0");
    const blink = f >= 40 && f < 43;
    [11, 16].forEach(x => {
      if (blink) rect(x, 15, 2, 1, "#251728");
      else { rect(x, 14, 2, 2, "#251728"); px(x, 14, "#7c6890"); }
    });
    const c = wave(f, 48) > 0 ? "#ff6c9c" : "#ff9cbc";
    rect(9, 17, 2, 1, c); rect(17, 17, 2, 1, c);
    px(13, 17, "#a83c60"); px(14, 17, "#a83c60");
    for (let x = 2; x <= 20; x++) px(x, 20, x % 3 === 0 ? "#60c890" : "#2c8864");
    dot(20, 12 - Math.floor(f / 6) % 8, "#48b4e8");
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
return animal_leafy_sea_sheep_8bit;
},
function(){
const food_indian_rasmalai_8bit = (() => {
  // ラスマライ　12fps・48コマ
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
    const bowl = [9, 9, 8, 7, 6, 5];
    bowl.forEach((w, j) => {
      const y = 11 + j;
      for (let x = 11 - w; x <= 11 + w; x++) px(x, y, x < 5 + j ? "#ffdc60" : x > 16 - j ? "#a86410" : "#e0a020");
    });
    rect(8, 17, 7, 2, "#c4840c"); rect(6, 19, 11, 2, "#e0a020"); rect(6, 19, 11, 1, "#ffdc60");
    rect(5, 14, 13, 1, "#b47410");
    ell(11, 10, 9, 4.8, "#ffe478");
    ell(11, 10.2, 8, 3.8, "#ffbc20");
    const cake = (x, y) => {
      ell(x, y, 3.6, 2.6, "#e08c08"); ell(x, y - 0.3, 2.8, 1.9, "#f4e4c4"); ell(x - 0.3, y - 0.8, 2.3, 1.3, "#ffffff");
      px(x, y - 1, "#58b838"); px(x + 1, y - 1, "#2c8428"); px(x - 1, y, "#90d858");
    };
    cake(7, 9); cake(15, 9); cake(11, 12);
    const s = Math.round(wave(f, 24));
    px(10, 8 + s, "#e82818"); px(11, 7 + s, "#e82818");
    px(4, 11, "#e82818"); px(5, 12 - (s > 0 ? 1 : 0), "#e82818");
    px(16, 12, "#e82818"); px(17, 12 - (s < 0 ? 1 : 0), "#e82818");
    const r = Math.floor(f / 4) % 6;
    px(4 + r, 7 + (r < 2 ? 1 : 0), "#fff4a8"); px(19 - r, 11 + Math.floor(r / 3), "#fff4a8");
    for (let k = 0; k < 3; k++) {
      const y = 4 - k;
      if ((k + Math.floor(f / 3)) % 4 < 3) dot(11 + Math.round(wave(y + f / 6, 4)), y + 1, "#c4a070");
    }
    spark(19, 4, f % 24 - 8, "#ffc020");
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
return food_indian_rasmalai_8bit;
},
function(){
const medical_cast_shoe_velcro_8bit = (() => {
  // 医療用ギプスシューズ　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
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
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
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
    const d = f % 24 >= 16 && f % 24 < 20 ? 1 : 0;
    const rows = [
      "........wwwwwwW....",
      "........wwwwwwW....",
      "........WWWWWWW....",
      "........wwwwwwW....",
      ".......hhhhhhhhh...",
      ".......huuuuuuuu...",
      "......huuuuuuuuu...",
      ".....huuuuuuuuuuu..",
      ".wwwwwuuuuuuuuuuu..",
      ".tttwwuuuuuuuuuuuu.",
      ".ooowWuuuuuuuuuuuu.",
      ".tttWWuuuuuuuuuuuu.",
      ".hhhhhhhhhhhhhhhhh.",
      ".LLLLLLLLLLLLLLLLLL",
      ".llllllllllllllllll",
      "..ll..lll..lll..ll."
    ];
    const pal = { w: "#fffcf4", W: "#ccc4d8", h: "#7c74a0", u: "#453e60", t: "#ffbc94", o: "#b8644c", L: "#8c94b4", l: "#545a7c" };
    art(2, 3 + d, rows.slice(0, 13), pal);
    art(2, 16 + d, rows.slice(13, 15), pal);
    art(2, 18 + d, rows.slice(15), pal);
    const tight = pulse(f, 8, 16, 34, 44);
    const end = Math.round(17 - tight * 2);
    [[9, 8], [8, 12]].forEach(([x, y], i) => {
      rect(x, y + d - 1, 19 - x, 1, "#251728");
      rect(x, y + d, 19 - x, 2, "#3484e0"); rect(x, y + d, 19 - x, 1, "#80c4ff");
      rect(end - i, y + d, 3, 2, "#c4ccdc"); px(end - i, y + d, "#ffffff"); px(end - i + 2, y + d + 1, "#8890a8");
    });
    spark(5, 5, f % 24 - 14, "#60c0ff");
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
return medical_cast_shoe_velcro_8bit;
}
]);
