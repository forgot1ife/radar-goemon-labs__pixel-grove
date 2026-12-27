window.pixelBatch("6111-8bit",[
function(){
const raw_silk_cocoon_8bit = (() => {
// Pixel Grove s1 6101-6125　#6111 白く輝く生糸の繭玉　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}

const paint = (() => {
  const cocoon = [
    "..www..",
    ".wwwww.",
    "wwwwwws",
    "wWWwwws",
    "wWwwwws",
    "wwwwsws",
    "wwsswws",
    "swwwwss",
    ".swwss.",
    "..sss.."
  ];
  const spool = [
    "bBBBBBb",
    ".wwwws.",
    ".wswws.",
    ".wwwss.",
    ".wsws..",
    "bddddbb"
  ];
  const pal = { w: "#e4e6f4", W: "#ffffff", s: "#9d9cc0", b: "#9a5f2c", B: "#f0c27a", d: "#6e401e" };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a) * 0.6);
    part("#6c6c9c", () => grid(cocoon, 3, 5 + bob, pal));
    px(4 + (t >> 3) % 2, 7 + bob + (t >> 2) % 5, "#ffffff");
    part("#5a3418", () => grid(spool, 12, 12, pal));
    for (let x = 11; x <= 15; x++) px(x, 9 + bob + Math.round((x - 10) * 0.7 + (x > 10 && x < 15 ? Math.sin(x * 2 - a * 4) * 0.6 : 0)), "#8c9cd8");
    px(13 + (t >> 1) % 4, 14 + (t >> 3) % 2, "#9d9cc0");
    if (t < 8) spark(14, 5, 1, "#cfd8ff", "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return raw_silk_cocoon_8bit;
},
function(){
const wooden_coat_brush_8bit = (() => {
// Pixel Grove s1 6101-6125　#6112 馬毛の洋服ブラシ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => {
  const rows = [
    "....LLLLLL....",
    "..LLrrrrrrrr..",
    ".rrrrrrrrrrrr.",
    "rrrrrrrrrrrrrr",
    "rddddddddddddr",
    ".hbhbhbhbhbhb.",
    ".hbhbhbhbhbhb.",
    ".hbhbhbhbhbhb.",
    "..bhbhbhbhbh..",
    "..t.t.t.t.t..."
  ];
  const pal = { L: "#e8935a", r: "#8a3f22", d: "#57231a", h: "#8a5c48", b: "#4b2c24", t: "#c89a80" };
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const x = 4 + Math.round(Math.sin(a) * 2), y = 6 - Math.round(Math.abs(Math.cos(a)) * 2);
    grid(rows.slice(0, 5), x, y, pal);
    grid(rows.slice(5), x - Math.round(Math.cos(a)), y + 5, pal);
    for (let k = 0; k < 4; k++) {
      const p = (t + k * 7) % 12;
      if (p < 7) px(4 + k * 4 + (k % 2 ? -(p >> 1) : p >> 1), 18 - (p >> 2) + (k % 2), p < 4 ? "#b9925e" : "#d9c49c");
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_coat_brush_8bit;
},
function(){
const golden_feather_burst_8bit = (() => {
// Pixel Grove s1 6101-6125　#6113 黄金の羽根の炸裂光　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}

const paint = (() => {
  return f => {
    const t = f % 32;
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 16) % 32) / 32;
      const r = 3 + 6 * Math.sqrt(p);
      for (let k = 0; k < 4; k++) {
        const b = k * TAU / 4 + w * TAU / 8 + p * 0.6 - 1.57;
        const x = 10.5 + Math.cos(b) * r * 0.9, y = 10.5 + Math.sin(b) * r * 0.9;
        const dx = Math.round(Math.cos(b)), dy = Math.round(Math.sin(b));
        if (p < 0.8) {
          rect(x - 0.5, y - 0.5, 2, 2, "#ffc52c");
          px(x + dx, y + dy, "#f09808");
          px(x - dx, y - dy, "#fff08a");
        } else px(x, y, "#f4a818");
        if (p < 0.6) px(10.5 + Math.cos(b + 0.8) * (r + 1), 10.5 + Math.sin(b + 0.8) * (r + 1), "#ffe458");
      }
    }
    const q = (t >> 2) % 2;
    spark(10, 10, 4 + q, "#ffd83a");
    rect(9, 9, 3, 3, "#fff6b0");
    spark(10, 10, 2, "#fff6b0", "#ffffff");
    for (const [a, b] of [[-2, -2], [2, 2], [-2, 2], [2, -2]]) if (q) px(10 + a, 10 + b, "#ffd83a");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return golden_feather_burst_8bit;
},
function(){
const wooden_river_raft_8bit = (() => {
// Pixel Grove s1 6101-6125　#6114 丸太組の川下りいかだ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => {
  const sail = [
    "....rr..",
    "...m....",
    "mmmmmmmm",
    ".ccccccc",
    ".ccccccs",
    ".rrrrrrr",
    ".ccccccs",
    ".cccccss",
    "...m....",
    "...m...."
  ];
  const raft = [
    ".LLLLLLLLLLLLLL.",
    "EdddddddddddddDE",
    ".LLwLLLLLLLLwLL.",
    "EddwdddddddwdddE"
  ];
  const pal = { r: "#d8503c", m: "#8a5028", c: "#f7e6b4", s: "#c9a466", L: "#d9a25c", d: "#8a5028", D: "#5a3018", E: "#f4ce8e", w: "#f2e3bc" };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a * 2) * 0.8);
    grid(sail, 6, 3 + bob, pal);
    grid(raft, 2, 13 + bob, pal);
    const r = Math.round(Math.sin(a * 2));
    line(15 + r, 9 + bob, 18 + r, 15 + bob, "#d9a25c");
    rect(18 + r, 15 + bob, 2, 3, "#b4763c");
    for (let x = 1; x <= 20; x++) {
      const y = 18 + (((x + (t >> 2)) % 4) < 2 ? 0 : 1);
      px(x, y, "#4fb8e8");
      px(x, y + 1, "#2f86c4");
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_river_raft_8bit;
},
function(){
const treasure_radar_ping_8bit = (() => {
// Pixel Grove s1 6101-6125　#6115 宝箱探知のレーダー円　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}

const paint = (() => {
  return f => {
    const t = f % 32, a = t * TAU / 32 - 1.57;
    oval(10.5, 10.5, 8.6, 8.6, "#8799b4");
    oval(10.5, 10.5, 7.3, 7.3, "#0f4a2e");
    arc(10.5, 10.5, 4, 4, 0, TAU, "#23754a");
    for (let y = 3; y <= 18; y++) {
      for (let x = 3; x <= 18; x++) {
        if (Math.hypot(x - 10.5, y - 10.5) > 7.2) continue;
        let back = (a - Math.atan2(y - 10.5, x - 10.5)) % TAU;
        if (back < 0) back += TAU;
        if (back < 0.9) px(x, y, "#2c9a58");
      }
    }
    line(10, 10, 10.5 + Math.cos(a) * 7, 10.5 + Math.sin(a) * 7, "#baffd0");
    px(10, 10, "#ffffff");
    for (const [x, y] of [[14, 6], [6, 8], [8, 15], [15, 13]]) {
      let age = (a - Math.atan2(y - 10.5, x - 10.5)) % TAU;
      if (age < 0) age += TAU;
      const k = age / TAU * 32;
      if (k >= 18) px(x, y, "#4a8a4a");
      else {
        px(x, y, k < 10 ? "#ffd83a" : "#c99a18");
        if (k < 5) spark(x, y, 1, "#ffd83a", "#ffffff");
        else if (k < 9) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) px(x + dx, y + dy, "#ffe978");
      }
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return treasure_radar_ping_8bit;
},
function(){
const windmill_bakery_8bit = (() => {
// Pixel Grove s1 6101-6125　#6116 風車羽根の小さなパン屋　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => {
  const rows = [
    ".bb.........",
    ".bb..RR.....",
    ".bbRRRRRR...",
    ".RRRRRRRRRR.",
    "rrrrrrrrrrrr",
    ".cccccccccs.",
    ".cyycddccos.",
    ".cyycddcooo.",
    ".ccccddcccs.",
    "gggggggggggg"
  ];
  const pal = { b: "#b86a4c", R: "#e8484c", r: "#96202f", c: "#f7e8c4", s: "#dcc394", y: "#ffc83a", d: "#8a4a22", o: "#d8913e", g: "#7a9a48" };
  return f => {
    const t = f % 32;
    grid(rows, 2, 10, pal);
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 8) % 16) / 16;
      rect(3.5 - p * 1.5, 8 - p * 5, p < 0.6 ? 2 : 1, p < 0.6 ? 2 : 1, "#a8b0d0");
    }
    const a = t * TAU / 128 + 0.6;
    part("#5a3018", () => {
      for (let k = 0; k < 4; k++) {
        const b = a + k * TAU / 4;
        line(13, 9, 13 + Math.cos(b) * 6, 9 + Math.sin(b) * 6, "#ffe0a0", 2);
      }
    });
    rect(12, 8, 2, 2, "#c0641c");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return windmill_bakery_8bit;
},
function(){
const alchemist_satchel_8bit = (() => {
// Pixel Grove s1 6101-6125　#6117 錬金術師の薬瓶鞄　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}

const paint = (() => {
  const rows = [
    ".....LLLLLL.....",
    "....L......L....",
    "...L........L...",
    "LLLLLLLLLLLLLLLL",
    "mmmmmmmmmmmmmmmm",
    "mmmmmmmyymmmmmmm",
    "dmccdmccdmccdmmd",
    "dnnnnnnnnnnnnnnd",
    "dnrrnmnggmnbbnnd",
    "drrrrnggggbbbbmd",
    "dLLLLLLLLLLLLLLd",
    ".dmmmmmmmmmmmmd.",
    "..dddddddddddd.."
  ];
  const pal = { L: "#c8864c", m: "#8a4a2a", d: "#4a2418", c: "#e8b86c", y: "#ffd03a", n: "#d9ecff", r: "#e8364a", g: "#32cc66", b: "#3a9cf0" };
  return f => {
    const t = f % 24;
    const s = Math.round(Math.sin(t * TAU / 24));
    grid(rows.slice(0, 3), 3 + s, 4, pal);
    grid(rows.slice(3), 3 + (t % 12 > 5 ? s : 0), 7, pal);
    const x = 3 + (t % 12 > 5 ? s : 0);
    const k = Math.floor(t / 8);
    if (t % 8 < 4) spark(x + 2 + k * 5, 15, 1, "#fff8c0", "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return alchemist_satchel_8bit;
},
function(){
const autumn_ginkgo_fan_8bit = (() => {
// Pixel Grove s1 6101-6125　#6118 舞い落ちる銀杏の扇葉　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => {
  const big = [
    "..YY..YY..",
    ".YYYWYYYY.",
    "YYYOWOYYYY",
    ".YYOWOYYY.",
    "..YOWOYY..",
    "...OWOY...",
    "....OO...."
  ];
  const side = [
    ".YY....",
    "YYYYY..",
    "YWYYYY.",
    "YOWOYY.",
    ".YOWOO.",
    "...OOOO"
  ];
  const pal = { Y: "#ffd83a", W: "#fff6a0", O: "#e89a10" };
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    line(10, 19, 8, 15, "#9c6208");
    line(11, 19, 13, 15, "#9c6208");
    line(10, 19, 10, 12, "#c89018");
    grid(side, 2 + Math.round(Math.sin(ph) * 0.7), 9, pal);
    grid(side.map(r => r.split("").reverse().join("")), 13 + Math.round(Math.sin(ph - 1.2) * 0.7), 9, pal);
    const s = Math.round(Math.sin(ph - 2.2));
    grid(big.slice(0, 3), 6 + s, 4, pal);
    grid(big.slice(3), 6, 7, pal);
    const gx = 3 + (t >> 1);
    for (let k = 0; k < 3; k++) if (t < 24 && g[(5 + k) * N + gx - k]) px(gx - k, 5 + k, "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return autumn_ginkgo_fan_8bit;
},
function(){
const bookbinder_press_8bit = (() => {
// Pixel Grove s1 6101-6125　#6119 製本職人のねじ締め機　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
}

const paint = (() => {
  return f => {
    const t = f % 32;
    const k = pulse(t, 2, 14, 20, 30);
    const d = Math.round(k * 2);
    rect(3, 6, 2, 12, "#6c6a90");
    rect(17, 6, 2, 12, "#322f46");
    rect(3, 6, 16, 2, "#6c6a90");
    rect(2, 18, 18, 2, "#4a4766");
    rect(10, 4, 2, 6 + d, "#aab0c8");
    const top = 12 + d;
    rect(6, top, 10, 18 - top, "#f7efd8");
    rect(6, top, 10, 1, "#e8364a");
    rect(6, 17, 10, 1, "#96202f");
    rect(6, top, 1, 18 - top, "#c22f3a");
    for (let y = top + 2; y < 17; y += 2) rect(7, y, 9, 1, "#cbbf9a");
    rect(6, top - 2, 10, 2, "#4a4766");
    rect(6, top - 2, 10, 1, "#a4a2c8");
    rect(5, 3, 12, 1, "#8886ac");
    const p = Math.floor(k * 6) % 3;
    const hx = [5, 8, 11][p];
    px(hx, 2, "#e8a850"); px(hx, 3, "#c98a45"); px(21 - hx, 4, "#c98a45"); px(21 - hx, 3, "#e8a850");
    rect(10, 2, 2, 2, "#ffd03a");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return bookbinder_press_8bit;
},
function(){
const crystal_crab_8bit = (() => {
// Pixel Grove s1 6101-6125　#6120 水晶甲羅の小さなカニ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => {
  const rows = [
    "......v.....",
    "......vv....",
    "...V..vv..V.",
    "...vV.vvVVv.",
    "....vVvvVv..",
    "..WW.vvvv.WW",
    "..kW.aaaa.Wk",
    ".aaaaaaaaaaa",
    "aaAaaaaaaAaa",
    ".aaaakkaaaa.",
    "..AAAAAAAA.."
  ];
  const pal = { v: "#b58cf2", V: "#7a48c0", W: "#ffffff", k: "#14324a", a: "#35c0d8", A: "#1f8fac" };
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const dx = Math.round(Math.sin(ph));
    grid(rows, 5 + dx, 6, pal);
    for (const s of [-1, 1]) {
      const open = Math.sin(ph * 2 + (s > 0 ? 0 : Math.PI)) > 0.2 ? 1 : 0;
      const x = s < 0 ? 2 + dx : 17 + dx;
      const y = 8 - open;
      grid(open ? ["a.a", "a.a", "aaa", ".a."] : [".a.", "aaa", "aaa", ".a."], x, y, pal);
      line(x + 1, y + 3, 10.5 + dx + s * 5, 14, "#1f8fac");
      for (let k = 0; k < 3; k++) {
        const up = (t + k * 8 + (s > 0 ? 6 : 0)) % 12 < 6 ? 1 : 0;
        const bx = Math.round(10.5 + s * (4 + k * 1.6)) + dx;
        px(bx, 17 - up, "#1f8fac");
        px(bx + (s < 0 ? -1 : 0), 18 - up, "#14607c");
      }
    }
    if (t % 12 < 4) px(11 + dx, 4, "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return crystal_crab_8bit;
}
]);
