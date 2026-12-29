window.pixelBatch("7551-8bit",[
function(){
const hospital_privacy_screen_8bit = (() => {
  // 車輪付き三連の病院カーテン衝立　12fps・48コマ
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
    const w = 4 + Math.round((wave(f, 48) + 1) / 2);
    const glint = Math.floor(f / 3) % 16;
    const panel = (i, x, top, side) => {
      const fold = (i + (side ? 1 : 0)) % 2;
      rect(x, top, 1, 13, fold ? "#6fb4da" : "#a9def5");
      if ((x + 16 - glint) % 16 === 0) rect(x, top + 1, 1, 11, "#e6f9ff");
      px(x, top, "#e9eef8");
      px(x, top + 12, "#8492b0");
    };
    for (let i = 0; i < w; i++) {
      const top = 4 + Math.round(i * 0.4);
      panel(i, 7 - i, top, 0);
      panel(i, 16 + i, top, 0);
    }
    for (let x = 9; x <= 14; x++) panel(x, x, 4, 1);
    rect(11, 7, 2, 4, "#24a583");
    rect(10, 8, 4, 2, "#24a583");
    const drop = Math.round((w - 1) * 0.4);
    for (const [x, top] of [[8, 3], [15, 3], [8 - w, 3 + drop], [15 + w, 3 + drop]]) {
      rect(x, top, 1, 16, "#8492b0");
      px(x, top, "#ffffff");
      const wy = top + 16;
      px(x, wy, "#463c5c");
      px(x, wy + 1, Math.floor(f / 6) % 2 ? "#463c5c" : "#6a5f84");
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
return hospital_privacy_screen_8bit;
},
function(){
const ui_web_font_size_scale_8bit = (() => {
  // 大小の輪郭記号が伸縮する文字サイズ調整UI　12fps・48コマ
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
    const t = (1 - Math.cos(f / 48 * Math.PI * 2)) / 2;
    rect(3, 4, 18, 16, "#2f6fd6");
    rect(4, 3, 16, 18, "#2f6fd6");
    rect(4, 3, 16, 1, "#7db8ff");
    px(5, 4, "#ff6a5c"); px(7, 4, "#ffd23c"); px(9, 4, "#5fdc7a");
    rect(5, 6, 14, 13, "#eef6ff");
    const hill = (cx, base, h, hw, c) => {
      for (let r = 0; r < h; r++) {
        const half = Math.round(r * hw / Math.max(1, h - 1));
        rect(cx - half, base - h + 1 + r, half * 2 + 1, 1, r < 1 ? "#8fc4ff" : c);
      }
      line(cx, base - h + 1, cx - hw, base, "#3f78d8");
      line(cx, base - h + 1, cx + hw, base, "#10205a");
    };
    hill(7, 14, 4, 2, "#2c56b4");
    hill(14, 14, 4 + Math.round(t * 4), 3 + Math.round(t), "#1f429c");
    rect(5, 15, 14, 1, "#b8d4f4");
    rect(6, 17, 12, 1, "#8ba0c8");
    const kx = 7 + Math.round(t * 9);
    rect(6, 17, kx - 6, 1, "#2f6fd6");
    rect(kx - 1, 16, 3, 3, "#1d3a86");
    px(kx, 17, "#ffffff");
    px(kx, 16, "#7db8ff");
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
return ui_web_font_size_scale_8bit;
},
function(){
const sugar_tongs_silver_8bit = (() => {
  // 氷や角砂糖をそっと挟む銀色のシュガートング　12fps・48コマ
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
    const open = 1 - ramp(f, 6, 12, 40, 46);
    const lift = Math.round(2 * ramp(f, 13, 21, 30, 39));
    const o = Math.round(open);
    const y = 5 - lift;
    rect(8, 20, 8, 1, lift ? "#b9b0cc" : "#8d83a8");
    // 角砂糖
    const c = 13 - lift;
    rect(8, c, 8, 6, "#fffefd");
    rect(9, c - 1, 7, 1, "#eef1fb");
      rect(8, c + 1, 6, 1, "#b4bcdc");
    rect(14, c + 1, 2, 5, "#c8cee6");
    rect(8, c + 5, 8, 1, "#c8cee6");
    px(10, c + 2, "#dfe3f4"); px(12, c + 4, "#dfe3f4"); px(9, c + 4, "#dfe3f4");
    // U字の腕と貝殻の爪
    for (const side of [0, 1]) {
      const mx = (x) => side ? 23 - x : x;
      const seg = (x0, y0, x1, y1, col) => line(mx(x0), y0, mx(x1), y1, col);
      if (side === 0) rect(8, y - 2, 8, 1, "#e8eefa");
      seg(11, y - 2, 8, y - 1, "#e8eefa");
      seg(8, y - 1, 7, y + 2, "#e8eefa");
      seg(7, y + 2, 6 - o, y + 7, "#c4cde4");
      seg(11, y - 1, 9, y, "#8f9bbc");
      seg(8, y + 2, 7 - o, y + 7, "#8f9bbc");
      const claw = ["..ab.", ".aab.", "abaab", "ababb", ".bbb."];
      claw.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") px(mx(4 - o + i), y + 7 + j, row[i] === "a" ? "#eef3ff" : "#8f9bbc");
        }
      });
      const run = Math.floor(f / 3) % 8;
      px(mx(run < 3 ? 9 - run : 7), y - 1 + run, "#ffffff");
    }
    if (f >= 22 && f < 30) {
      const s = f < 24 || f >= 28 ? 0 : 1;
      dot(17, 4, "#ffd23c");
      if (s) { dot(16, 4, "#ffd23c"); dot(18, 4, "#ffd23c"); dot(17, 3, "#ffd23c"); dot(17, 5, "#ffd23c"); }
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
return sugar_tongs_silver_8bit;
},
function(){
const fx_paper_seal_orbit_8bit = (() => {
  // 赤い印の和紙札が周囲を高速で巡る結界環　12fps・48コマ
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
    const cards = [];
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5 + f / 48 * Math.PI * 2;
      cards.push({ a, x: Math.round(11.5 + 7 * Math.cos(a)), y: Math.round(11.5 + 5.6 * Math.sin(a) + 1.6 * Math.cos(a)), d: Math.sin(a) });
    }
    cards.sort((p, q) => p.d - q.d);
    const core = () => {
      const r = 2 + Math.round((wave(f, 12) + 1) / 2);
      for (let y = -r; y <= r; y++) {
        const half = r - Math.abs(y);
        rect(11 - half, 11 + y, half * 2 + 2, 1, "#e5323c");
      }
      rect(11, 10, 2, 3, "#ffb33c");
      rect(11, 11, 2, 1, "#fff3b0");
      for (let k = 0; k < 4; k++) {
        const b = k * Math.PI / 2 + f / 24 * Math.PI;
        dot(11.5 + (r + 2) * Math.cos(b), 11.5 + (r + 2) * Math.sin(b), "#ff7a5c");
      }
    };
    let drawn = false;
    for (const p of cards) {
      if (!drawn && p.d >= 0) { core(); drawn = true; }
      for (let j = -3; j <= 3; j++) {
        for (let i = -2; i <= 2; i++) {
          if (Math.abs(i) + Math.abs(j) < 5 && g[(p.y + j) * S + p.x + i]) px(p.x + i, p.y + j, K);
        }
      }
      rect(p.x - 1, p.y - 2, 3, 5, p.d < 0 ? "#d9d3e4" : "#fffaf0");
      rect(p.x, p.y - 1, 1, 3, "#d81f30");
      px(p.x - 1, p.y - 1, "#d81f30");
      px(p.x + 1, p.y, "#d81f30");
      const b = p.a - 0.45;
      dot(11.5 + 8.6 * Math.cos(b), 11.5 + 7.4 * Math.sin(b) + 1.6 * Math.cos(b), "#e5323c");
    }
    if (!drawn) core();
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
return fx_paper_seal_orbit_8bit;
},
function(){
const origami_fortune_wheel_8bit = (() => {
  // 折り紙で折った回る手裏剣コマ　12fps・16コマ
  const S = 24, N = 16;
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
    const rot = f / 16 * Math.PI / 2;
    const sector = Math.PI / 4;
    const hues = [["#ff5348", "#b81e34"], ["#ffd93c", "#d98e14"], ["#3f8cf0", "#2447a8"], ["#ffd93c", "#d98e14"]];
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
        let a = (Math.atan2(dy, dx) - rot + r * 0.07) / sector;
        a = ((a % 8) + 8) % 8;
        const i = Math.floor(a), t = a - i;
        const edge = 5.2 + 4 * Math.pow(t, 1.6);
        if (r <= Math.min(edge, 8.9)) px(x, y, hues[i % 4][t < 0.45 ? 1 : 0]);
      }
    }
    oval(11.5, 11.5, 2.6, 2.6, K);
    oval(11.5, 11.5, 1.6, 1.6, "#d99a2b");
    rect(11, 11, 2, 2, "#ffec8f");
    px(11, 11, "#ffffff");
    for (let k = 0; k < 3; k++) {
      const b = k * Math.PI * 2 / 3 + f / 16 * Math.PI * 2 / 3;
      dot(11.5 + 10 * Math.cos(b), 11.5 + 10 * Math.sin(b), "#8fc4ff");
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
return origami_fortune_wheel_8bit;
},
function(){
const electric_tortilla_maker_8bit = (() => {
  // 生地を平らに焼く丸型トルティーヤ機　12fps・48コマ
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
    const o = ramp((f + 20) % 48, 8, 17, 36, 45);
    // 下の台と持ち手
    rect(16, 16, 5, 2, "#3a3248");
    rect(17, 16, 4, 1, "#6a5f84");
    oval(10, 17, 7, 2.8, "#7a86a6");
    oval(10, 15.6, 7, 2.6, "#dfe5f4");
    oval(10, 15.4, 5.6, 1.8, "#57506c");
    px(8, 19, "#ff4a3c");
    px(9, 19, f % 12 < 6 ? "#ffd23c" : "#ff4a3c");
    oval(10, 15.1, 5, 1.6, "#f4bd54");
    px(7, 15, "#a8601c"); px(11, 14, "#a8601c"); px(13, 15, "#a8601c"); px(9, 16, "#a8601c");
    // 上蓋
    const cy = 13.4 - 7 * o;
    if (o > 0.05) line(17, 14, 17, cy + 1, "#57506c");
    oval(10, cy + 0.8, 7, 2.6, K);
    oval(10, cy, 7, 2.4, "#b8c2dc");
    if (o > 0.6) {
      oval(10, cy + 0.6, 5.6, 1.6, "#57506c");
      rect(6, cy + 1, 5, 1, "#8f88a6");
    } else {
      oval(9.5, cy - 0.6, 5, 1.2, "#eef3ff");
      rect(8, cy - 1, 4, 1, "#3a3248");
    }
    line(16, cy, 20, cy - 1, "#3a3248");
    line(16, cy + 1, 20, cy, "#3a3248");
    if (o > 0.6) {
      for (let k = 0; k < 3; k++) {
        for (let j = 0; j < 3; j++) {
          const y = 13 - j;
          if ((j + 6 - Math.floor(f / 3) + k * 2) % 4 < 3) dot(7 + k * 3 + Math.round(wave(f - j * 4, 16, k)), y, "#968db3");
        }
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
return electric_tortilla_maker_8bit;
},
function(){
const book_dart_brass_tin_8bit = (() => {
  // 行を指す矢尻型の真鍮ブックダート缶　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    oval(15.5, 10.5, 4.6, 4.6, "#8492b0");
    oval(15.5, 10.5, 3.4, 3.4, "#dfe5f4");
    oval(15.5, 11, 2.2, 2.2, "#b4bedA");
    rect(4, 15, 14, 4, "#8f9bbc");
    oval(10.5, 18, 6.6, 2, "#8f9bbc");
    rect(5, 16, 2, 4, "#eef3ff");
    rect(15, 16, 2, 4, "#646f94");
    oval(10.5, 15, 6.6, 2.8, "#eef3ff");
    oval(10.5, 15, 5.4, 1.9, "#4a3050");
    for (let i = 0; i < 5; i++) {
      const x = 6 + i * 2, y = 14 + (i % 2);
      px(x, y - 1, "#ffe070");
      rect(x, y, 2, 2, i % 2 ? "#d99a2b" : "#f7c948");
      px(x + 1, y + 1, "#8a5214");
    }
    const bob = Math.round(wave(f, 48) * 1.2);
    const y = 4 + bob;
    art(6, y - 1, [
      "...a...",
      "..aHa..",
      ".aaHaa.",
      "aaaHaaa",
      ".aaKaa.",
      ".abKba.",
      ".abbba."
    ], { a: "#f7c948", H: "#fff6bc", b: "#c07e1e", K: "#6e3a14" });
    const s = f % 24;
    if (s < 9) {
      const r = s < 3 || s > 5 ? 0 : 1;
      dot(16, 4, "#ffc21c");
      if (r) { dot(15, 4, "#ffc21c"); dot(17, 4, "#ffc21c"); dot(16, 3, "#ffc21c"); dot(16, 5, "#ffc21c"); }
    }
    if (s >= 12 && s < 18) dot(4, 7, "#ffc21c");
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
return book_dart_brass_tin_8bit;
},
function(){
const corner_china_cabinet_8bit = (() => {
  // ガラス格子扉の三角コーナー食器棚　12fps・48コマ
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
    rect(6, 3, 12, 1, "#e0a662");
    rect(4, 4, 16, 2, "#bd7a40");
    rect(4, 5, 16, 1, "#6e3a20");
    rect(4, 6, 16, 13, "#96552c");
    rect(4, 6, 3, 13, "#6e3a20");
    rect(17, 6, 3, 13, "#4a2416");
    rect(5, 19, 2, 2, "#4a2416");
    rect(17, 19, 2, 2, "#4a2416");
    rect(7, 7, 10, 7, "#8cc8e8");
    rect(7, 10, 10, 1, "#bd7a40");
    for (const [x, y] of [[8, 8], [13, 8], [8, 12], [13, 12]]) {
      rect(x, y - 1, 3, 3, "#ffffff");
      px(x, y - 1, "#8cc8e8"); px(x + 2, y - 1, "#8cc8e8");
      px(x + 1, y, "#2f6fd6");
    }
    rect(11, 7, 2, 7, "#6e3a20");
    const s = (f % 48) - 8;
    for (let y = 7; y < 14; y++) {
      for (const x of [s + 13 - y + 6, s + 14 - y + 6]) {
        if (x >= 7 && x <= 16 && x !== 11 && x !== 12) px(x, y, "#f4fdff");
      }
    }
    rect(7, 14, 10, 1, "#e0a662");
    rect(7, 16, 4, 3, "#bd7a40");
    rect(13, 16, 4, 3, "#bd7a40");
    rect(8, 17, 2, 1, "#96552c");
    rect(14, 17, 2, 1, "#96552c");
    px(10, 16, "#ffec8f");
    px(13, 16, "#ffec8f");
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
return corner_china_cabinet_8bit;
},
function(){
const barograph_brass_recorder_8bit = (() => {
  // ガラス箱で気圧の波を記す自記気圧計　12fps・48コマ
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
    rect(4, 4, 16, 12, "#cfeaf6");
    rect(4, 4, 16, 1, "#e0a662");
    rect(4, 4, 1, 12, "#96552c");
    rect(19, 4, 1, 12, "#96552c");
    rect(10, 3, 4, 1, "#f7c948");
    line(15, 5, 18, 8, "#ffffff");
    // 回転ドラムと記録紙
    rect(6, 7, 7, 9, "#fffaf0");
    rect(6, 6, 7, 1, "#f7c948");
    rect(6, 15, 7, 1, "#a8651c");
    rect(12, 7, 1, 8, "#d8cdb8");
    const trace = (x) => Math.round(10.8 + 1.7 * Math.sin((x + f / 3) * Math.PI / 4));
    for (let x = 6; x <= 12; x++) {
      px(x, 13, "#b8cce4");
      px(x, trace(x), "#d81f30");
    }
    px(6 + (Math.floor(f / 4) % 6), 8, "#8a5214");
    px(9, 5, "#8a5214");
    const ty = trace(12);
    line(13, ty, 17, 11, "#6e3a14");
    px(13, ty, "#7a1430");
    rect(16, 10, 2, 6, "#d99a2b");
    px(16, 10, "#fff6bc");
    rect(3, 16, 18, 4, "#96552c");
    rect(3, 16, 18, 1, "#e0a662");
    rect(3, 19, 18, 1, "#4a2416");
    rect(9, 17, 6, 2, "#d99a2b");
    rect(10, 17, 4, 1, "#ffec8f");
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
return barograph_brass_recorder_8bit;
},
function(){
const polar_aurora_terrella_8bit = (() => {
  // 磁球の極が光る真空テレラ磁気実験器　12fps・48コマ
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
    oval(11.5, 10.5, 7.8, 7.6, "#6fa8e8");
    oval(11.5, 10.5, 6.8, 6.6, "#1c2456");
    px(7, 6, "#ffffff"); px(6, 7, "#ffffff"); px(6, 8, "#bfe0ff"); px(8, 5, "#bfe0ff");
    px(16, 14, "#6fa8e8");
    oval(11.5, 10.5, 3.2, 3.2, "#8492b0");
    oval(11, 10, 2.4, 2.4, "#c4cde4");
    rect(10, 9, 2, 1, "#ffffff");
    const halo = (cy, a, b, ph) => {
      for (let x = 8; x <= 15; x++) {
        const d = (x - 11.5) / 4;
        const bend = Math.round((1 - d * d) * 1.2);
        const flick = wave(f, 24, x * 1.3 + ph);
        const y = cy - Math.sign(cy - 10.5) * 0 + (cy < 10 ? -bend : bend);
        px(x, y, flick > 0.3 ? b : a);
        if (flick > -0.2) px(x, y + (cy < 10 ? -1 : 1), a);
        if (flick > 0.7) px(x, y + (cy < 10 ? -2 : 2), b);
      }
    };
    halo(7, "#2fd66a", "#b6ff9c", 0);
    halo(14, "#a04ae8", "#e8a8ff", 2);
    rect(10, 18, 4, 1, "#8a5214");
    rect(6, 19, 12, 2, "#d99a2b");
    rect(7, 19, 10, 1, "#ffdf6a");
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
return polar_aurora_terrella_8bit;
}
]);
