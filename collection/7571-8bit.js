window.pixelBatch("7571-8bit",[
function(){
const beaver_flat_tail_8bit = (() => {
  // 網目模様の平たいビーバーの尾　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const hit = ramp(f, 14, 20, 24, 38);
    const lift = ramp(f, 2, 12, 13, 19);
    const ang = 0.72 - 0.26 * lift + 0.16 * hit;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const ox = 5, oy = 6;
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - ox, dy = y - oy;
        const u = dx * ux + dy * uy, v = -dx * uy + dy * ux;
        if (((u - 10) / 7) ** 2 + (v / 4.3) ** 2 <= 1) {
          const net = (Math.round(u + v) % 3 + 3) % 3 === 0 || (Math.round(u - v) % 3 + 3) % 3 === 0;
          px(x, y, net ? "#3c2028" : v < -1.2 ? "#a8704a" : "#7a4a38");
        } else if (u >= 0 && u < 5 && Math.abs(v) <= 2) {
          px(x, y, v < 0 ? "#8a5030" : "#6a3420");
        }
      }
    }
    oval(5, 6, 2.6, 2.8, "#a8602c");
    px(3, 4, "#e09850"); px(5, 4, "#e09850"); px(4, 6, "#e09850"); px(6, 7, "#6a3420");
    rect(3, 20, 18, 1, "#3a9ce8");
    for (let x = 3; x <= 20; x++) if ((x + Math.floor(f / 4)) % 5 < 2) px(x, 20, "#9fdcff");
    if (f >= 19 && f < 31) {
      const d = Math.floor((f - 19) / 3);
      for (const [x, s] of [[7, -1], [18, 1]]) {
        dot(x + s * d, 18 - d + (d > 2 ? 1 : 0), "#3a9ce8");
        dot(x + s * Math.max(0, d - 1), 19 - Math.min(d, 2), "#8fd4ff");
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
return beaver_flat_tail_8bit;
},
function(){
const medical_specimen_jar_8bit = (() => {
  // 検体を収める青い蓋の採取カップ　12fps・48コマ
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const turn = ramp(f, 6, 14, 24, 32);
    const lift = Math.round(turn);
    rect(6, 8, 12, 12, "#e8f6ff");
    rect(7, 20, 10, 1, "#a8cce8");
    rect(15, 8, 3, 12, "#bcdcf2");
    rect(6, 16, 12, 4, "#d0e8fa");
    for (let y = 10; y <= 18; y += 2) rect(7, y, y % 4 === 2 ? 3 : 2, 1, "#46608c");
    rect(11, 11, 6, 5, "#ffffff");
    rect(12, 12, 4, 1, "#2f6fd6");
    rect(12, 14, 2, 1, "#8ba0c8");
    px(15, 14, "#e5323c");
    const s = Math.floor(f / 2) % 24 - 6;
    for (let y = 8; y < 20; y++) {
      const x = s + Math.floor((19 - y) / 3) + 4;
      if (x >= 6 && x <= 17) px(x, y, "#ffffff");
    }
    rect(6, 7 - lift, 12, 1 + lift, "#8fb0d0");
    rect(5, 3 - lift + 1, 14, 4, "#2f7fe0");
    rect(6, 3 - lift, 12, 1, "#8fd0ff");
    const shift = Math.round(turn * 5) % 3;
    for (let x = 5; x <= 18; x++) if ((x + shift) % 3 === 0) rect(x, 4 - lift, 1, 3, "#1c4cb0");
    rect(5, 6 - lift, 14, 1, "#1c3c90");
    if (turn > 0.5) { dot(3, 4, "#55a4f0"); dot(20, 5, "#55a4f0"); }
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
return medical_specimen_jar_8bit;
},
function(){
const tin_carousel_top_8bit = (() => {
  // 軸を押すと中が回るブリキのメリー独楽　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const press = Math.round(2 * ramp(f % 24, 2, 8, 11, 19));
    oval(11.5, 14, 8, 7.6, "#7ab8e8");
    oval(11.5, 14, 7, 6.6, "#dcf2ff");
    rect(11, 3 + press, 2, 12 - press, "#8f9bbc");
    oval(11.5, 3.8 + press, 2, 1.2, "#e5323c");
    px(10, 3 + press, "#ff9c7a");
    rect(10, 7, 4, 1, "#ffcf40");
    const horses = [0, 1, 2].map((i) => {
      const a = i * Math.PI * 2 / 3 + f / 48 * Math.PI * 2;
      return { i, x: Math.round(11.5 + 4.6 * Math.cos(a)), d: Math.sin(a) };
    }).sort((p, q) => p.d - q.d);
    for (const h of horses) {
      const y = 10 + Math.round(h.d + wave(f, 12, h.i * 2) * 0.6);
      const c = ["#e5323c", "#ffffff", "#f7a018"][h.i];
      const face = h.d >= 0 ? -1 : 1;
      rect(h.x - 1, y + 1, 3, 2, c);
      px(h.x + face * 2, y, c); px(h.x + face, y, c); px(h.x + face, y - 1, c);
      px(h.x - face * 2, y + 1, "#8a3c1c");
      px(h.x - 1, y + 3, "#4a2416"); px(h.x + 1, y + 3, "#4a2416");
      px(h.x + face * 2, y - 1, "#4a2416");
    }
    px(5, 11, "#ffffff"); px(6, 9, "#ffffff"); px(5, 12, "#ffffff");
    rect(3, 15, 18, 3, "#f4f0e0");
    const m = Math.floor(f / 2) % 6;
    for (let x = 3; x <= 20; x++) {
      const k = Math.floor((x + m) / 2) % 3;
      if (k < 2) px(x, 16, k ? "#2f6fd6" : "#e5323c");
    }
    rect(3, 15, 18, 1, "#ffcf40");
    rect(3, 17, 18, 1, "#c07e1e");
    rect(6, 18, 12, 1, "#e5323c");
    rect(9, 19, 6, 1, "#b81e34");
    rect(11, 20, 2, 1, "#8f9bbc");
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
return tin_carousel_top_8bit;
},
function(){
const golf_sand_bunker_flag_8bit = (() => {
  // 砂バンカー越しの赤い旗とグリーン穴　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry + 0.5; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 0.5; x++) {
        if (((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  function ramp(f, a, b, c, d) {
    return Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    oval(11.5, 15, 8.8, 5, "#2a8a40");
    oval(9, 12.5, 5.4, 3, "#46ac48");
    oval(14, 13, 5, 2.4, "#5cc454");
    px(5, 12, "#a8e86c"); px(7, 10, "#a8e86c"); px(8, 10, "#a8e86c");
    oval(9, 17.2, 5.8, 2.6, "#b8864a");
    oval(9, 17, 4.8, 1.8, "#fbe6b0");
    px(7, 17, "#e0bc78"); px(10, 16, "#e0bc78"); px(11, 18, "#e0bc78");
    rect(13, 14, 4, 1, "#123820");
    rect(14, 3, 1, 12, "#eef3ff");
    px(14, 6, "#e5323c"); px(14, 9, "#e5323c");
    for (let i = 1; i <= 6; i++) {
      const dy = Math.round(wave(f, 16, -i * 0.9) * Math.min(1, i / 3));
      const h = Math.max(1, 5 - Math.floor(i * 0.7));
      const top = 3 + Math.floor((5 - h) / 2) + dy;
      rect(14 - i, top, 1, h, wave(f, 16, -i * 0.9) > 0 ? "#ff5a44" : "#d8243a");
    }
    const roll = ramp(f, 4, 28, 36, 37);
    if (f < 36) {
      const bx = 20 - Math.round(roll * 4), by = 15 - Math.round(roll);
      const sink = f >= 30 ? 1 : 0;
      rect(bx - 1, by - 1 + sink, 3, 3 - sink, K);
      rect(bx - 1, by - 1 + sink, 2, 2 - sink, "#ffffff");
      px(bx, by, "#b8c4e0");
    } else if (f >= 40) {
      rect(18, 14, 3, 3, K);
      rect(18, 14, 2, 2, "#ffffff");
      px(19, 15, "#b8c4e0");
    }
    if (f >= 30 && f < 36) { dot(12, 12, "#ffd23c"); dot(17, 11, "#ffd23c"); }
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
return golf_sand_bunker_flag_8bit;
},
function(){
const japanese_waraji_sandals_8bit = (() => {
  // 藁を丁寧に編んだ旅人の青い紐わらじ　12fps・24コマ
  const S = 24, N = 24;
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
  function wave(f, p, ph = 0) {
    return Math.sin(f / p * Math.PI * 2 + ph);
  }
  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1 && !out[y * S + x]) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const step = wave(f, 24);
    for (const side of [0, 1]) {
      const x = side ? 13 : 4;
      const y = 4 + Math.round(side ? -step : step);
      const rows = [
        "..aaa..",
        ".abaab.",
        "aaaaaaa",
        "abbbbba",
        "aaaaaaa",
        "abbbbba",
        "aaaaaaa",
        ".abbba.",
        ".aaaaa.",
        "abbbbba",
        "aaaaaaa",
        "abbbbba",
        "aaaaaaa",
        "abbbbba",
        ".aaaaa.",
        "..ccc.."
      ];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          const ch = row[i];
          if (ch !== ".") px(x + i, y + j, ch === "c" ? "#a8651c" : ch === "b" ? "#c8881c" : i < 3 ? "#ffe070" : "#f2bc38");
        }
      });
      // 青い鼻緒
      line(x + 3, y + 3, x, y + 8, "#2f6fd6");
      line(x + 3, y + 3, x + 6, y + 8, "#1f48a8");
      line(x + 3, y + 3, x + 3, y + 5, "#55a4f0");
      px(x + 3, y + 2, "#9fd8ff");
      rect(x, y + 10, 7, 1, "#2f6fd6");
      const flutter = Math.round(wave(f, 12, side * 2));
      const ox = side ? x + 6 : x, s = side ? 1 : -1;
      px(ox + s, y + 9 + flutter, "#55a4f0");
      px(ox + s, y + 11, "#2f6fd6");
      px(ox + s, y + 12 - flutter, "#55a4f0");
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
return japanese_waraji_sandals_8bit;
},
function(){
const cortado_amber_glass_8bit = (() => {
  // 珈琲と温乳が半々で重なるコルタド杯　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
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
  const a = f * Math.PI / 24;
  rect(5, 20, 13, 1, "#96562b");
  for (let y = 9; y <= 19; y++) {
    const h = y < 13 ? 7 : y < 17 ? 6 : 5;
    for (let x = 11 - h; x <= 11 + h; x++) {
      const mix = 14 + Math.round(Math.sin(x * 0.7 - a * 2) * 0.7);
      const side = x > 11 + h - 3;
      let c = y === 19 ? "#a9d4e4" : y < mix ? (side ? "#4a1f0c" : "#7a3c14") : y === mix ? "#c88a4c" : (side ? "#e0bf94" : "#fbe9cc");
      if (y < 19 && (x === 8 || x === 14)) c = y < mix ? "#b06a2a" : "#fffaf0";
      px(x, y, c);
    }
  }
  oval(11, 8, 7, 2, "#d7f0f8");
  oval(11, 8, 5.6, 1.3, "#d99a52");
  art(9, 7, ["WW.WW", ".WWW.", "..W.."], { W: "#fffdf4" });
  const g = f % 24;
  if (g < 10) { dot(5, 10 + g, "#ffffff"); dot(5, 11 + g, "#ffffff"); }
  for (const [sx, seed] of [[8, 0], [14, 3]]) {
    for (let k = 0; k < 4; k++) {
      if ((k - Math.floor(f / 3) + seed + 48) % 4 === 3) continue;
      dot(sx + Math.round(Math.sin(k * 1.4 - a * 2 + seed) * 0.8), 5 - k, "#968db3");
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
return cortado_amber_glass_8bit;
},
function(){
const woven_wall_basket_sun_8bit = (() => {
  // 太陽模様に編まれた丸いアフリカ壁飾り籠　12fps・48コマ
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
  const wave = (f % 48) / 48 * 13 - 1;
  for (let y = 2; y <= 20; y++) for (let x = 2; x <= 20; x++) {
    const dx = x - 11, dy = y - 11, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 9.3) continue;
    const lit = Math.abs(d - wave) < 0.9;
    let c;
    if (d < 1.2) c = ["#3a2420", "#6a4438"];
    else if (d < 2.6) c = ["#e09a28", "#ffcc58"];
    else if (d < 5.6) c = Math.cos(a * 8) > (d < 4 ? -0.2 : 0.55) ? ["#b4452a", "#e8704a"] : ["#ecd8a8", "#fff6d8"];
    else if (d < 6.6) c = ["#3a2420", "#6a4438"];
    else if (d < 8.2) c = Math.floor((a + Math.PI) * 12 / Math.PI + d) % 2 ? ["#d99226", "#ffc050"] : ["#a83c26", "#d8603c"];
    else c = (x + y) % 2 ? ["#d9bd86", "#fbe6b4"] : ["#b89660", "#e0c088"];
    px(x, y, c[lit ? 1 : 0]);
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
return woven_wall_basket_sun_8bit;
},
function(){
const vermiculite_gold_flakes_8bit = (() => {
  // 金色にきらめく園芸用の蛭石ひるいし粒　12fps・48コマ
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
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      for (let x = Math.ceil(cx - a); x <= cx + a; x++) {
        if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  const pal = { d: "#6a3c14", b: "#a8661e", g: "#e8a82c", l: "#ffd860", w: "#fff4b0" };
  const A = [".lll.", "lgggl", "ddddd", "lgggb", "dbbbd"];
  const B = [".dlll", "dlggd", "lgddl", "gddgg", "bbbd."];
  const C = ["lll..", "ggddl", "dllgg", "bggdd", ".ddbb"];
  oval(11, 18, 9, 2, "#8a5018");
  art(9, 4, B, pal);
  art(6, 7, C, pal);
  art(12, 8, A, pal);
  art(3, 11, A, pal);
  art(9, 11, C, pal);
  art(15, 13, B, pal);
  art(2, 15, B, pal);
  art(7, 15, A, pal);
  art(12, 15, C, pal);
  const pts = [[11, 5], [5, 12], [16, 9], [13, 16], [8, 8], [18, 15], [4, 17], [10, 14]];
  pts.forEach(([x, y], i) => {
    const k = (f - i * 6 + 48) % 24;
    if (k < 8) spark(x, y, "#fffbe0", k > 1 && k < 6 ? 1 : 0);
  });
  const t = f % 48;
  if (t < 16) { const y = 2 + Math.floor(t / 4); dot(17, y + 1, "#e8a82c"); dot(18, y, "#ffd860"); }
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
return vermiculite_gold_flakes_8bit;
},
function(){
const yangqin_butterfly_harp_8bit = (() => {
  // 蝶の形をした中国の打弦楽器ヤンチン　12fps・48コマ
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
  const body = [[6, 16], [5, 17], [5, 17], [4, 18], [3, 19], [3, 19], [2, 20], [3, 19]];
  body.forEach(([l, r], j) => {
    for (let x = l; x <= r; x++) px(x, 9 + j, j % 2 ? "#e8d0a8" : "#b86428");
    px(l, 9 + j, "#f0a850"); px(r, 9 + j, "#7a3818");
  });
  rect(3, 17, 17, 2, "#8a3f20");
  for (let x = 5; x <= 17; x += 3) px(x, 17, "#ffd458");
  rect(4, 19, 2, 2, "#612a18"); rect(17, 19, 2, 2, "#612a18");
  for (let j = 0; j < 4; j++) {
    px(8 - (j > 1 ? 1 : 0), 9 + j * 2, "#3e1a12"); px(8 - (j > 1 ? 1 : 0), 10 + j * 2, "#fff6e0");
    px(14 + (j > 1 ? 1 : 0), 9 + j * 2, "#3e1a12"); px(14 + (j > 1 ? 1 : 0), 10 + j * 2, "#fff6e0");
  }
  const up = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 3, 3, 2, 2, 1, 0];
  for (const [s, off] of [[-1, 0], [1, 8]]) {
    const q = (f + off) % 16, lift = up[q];
    const hx = 11 + s * 3, hy = 12 - lift;
    line(11 + s * 8, 4 - Math.round(lift / 2), hx + s, hy - 1, "#e8bc58");
    rect(s < 0 ? hx - 1 : hx, hy, 2, 2, "#e03838");
    px(s < 0 ? hx - 1 : hx, hy, "#ff9a78");
    if (q < 3) {
      const c = q < 2 ? "#ffe45c" : "#fff6c0";
      dot(hx - 2 - q, hy, c); dot(hx + 2 + q, hy, c); dot(hx, hy + 3, c);
      dot(hx - 2, hy - 2 - q, c); dot(hx + 2, hy - 2 - q, c);
    }
  }
  const n = f % 24;
  art(10, 5 - Math.floor(n / 8), [".mm", ".m.", "mm."], { m: n < 12 ? "#ff6f9c" : "#3c9cd8" });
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
return yangqin_butterfly_harp_8bit;
},
function(){
const dice_cup_leather_8bit = (() => {
  // サイコロを振る革張りのダイスカップ　12fps・48コマ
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
  const t = f % 48;
  const shake = t < 24;
  const dx = shake ? [0, 1, 2, 1, 0, -1, -1, -1][t % 8] : 0;
  const dy = shake && t % 4 < 2 ? -1 : 0;
  const x = 4 + dx, y = 4 + dy;
  for (let j = 0; j < 13; j++) {
    const o = j > 9 ? 1 : 0;
    for (let i = o; i < 10 - o; i++) px(x + i, y + j, i < 2 + o ? "#c4763a" : i > 6 ? "#64300f" : "#96501e");
  }
  rect(x, y, 10, 3, "#b0662c");
  rect(x + 1, y + 1, 8, 1, "#3a1808");
  for (let i = 1; i < 10; i += 2) { px(x + i, y + 4, "#ffe0a0"); px(x + i, y + 11, "#ffe0a0"); }
  for (let j = 6; j < 10; j += 2) px(x + 6, y + j, "#ffe0a0");
  const faces = [[[1, 1], [3, 3]], [[2, 2]], [[1, 1], [2, 2], [3, 3]], [[1, 1], [3, 1], [1, 3], [3, 3]]];
  const die = (bx, by, n) => {
    rect(bx - 1, by - 1, 7, 7, "#251728");
    rect(bx, by, 5, 5, "#fffefa");
    rect(bx + 4, by + 1, 1, 4, "#c4c0dc"); rect(bx + 1, by + 4, 4, 1, "#c4c0dc");
    for (const [i, j] of faces[n]) px(bx + i, by + j, n === 1 ? "#e02838" : "#251728");
  };
  const hop = (s) => shake ? [0, 1, 3, 4, 4, 3, 1, 0][(t + s) % 8] : t < 30 ? [2, 1, 0, 1, 0, 0][t - 24] : 0;
  die(9, 15 - hop(0), shake ? Math.floor(t / 4) % 4 : 2);
  die(15, 15 - hop(4), shake ? Math.floor(t / 4 + 2) % 4 : 3);
  if (shake && t % 8 < 4) { dot(2, 5, "#968db3"); dot(2, 8, "#968db3"); dot(17, 4, "#968db3"); dot(17, 7, "#968db3"); }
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
return dice_cup_leather_8bit;
}
]);
