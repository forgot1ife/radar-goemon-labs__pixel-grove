window.pixelBatch("6121-8bit",[
function(){
const watchmaker_craft_8bit = (() => {
// Pixel Grove s1 6101-6125　#6121 歯車を組む時計職人　12fps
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
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
}

const paint = (() => {
  const rows = [
    "...hhhhh.....",
    "..hhhhhhh....",
    "..ygsgsyh....",
    "..sygsygs....",
    "..sksssks....",
    "..shhhhhs....",
    "...sssss.....",
    "..bbaaabb....",
    ".bbbaaabbb...",
    ".bbbaaabbbb.."
  ];
  const pal = { h: "#9c9eb8", s: "#f6c6a0", y: "#e8b838", g: "#7ac8f0", k: "#251728", b: "#4a6a9a", a: "#8a5a34" };
  return f => {
    const t = f % 32;
    const drop = pulse(t, 2, 14, 21, 30);
    grid(rows, 3, 3, pal);
    rect(2, 16, 18, 2, "#c4823c");
    rect(3, 18, 16, 2, "#6e3a1c");
    rect(5, 14, 3, 2, "#f6c6a0");
    px(12, 15, "#ffd03a"); px(13, 15, "#ffd03a"); px(14, 15, "#9c6208");
    const gy = 8 + Math.round(drop * 6);
    line(18, gy - 3, 15, gy - 1, "#dfe6f4");
    rect(17, gy - 4, 2, 2, "#f6c6a0");
    line(16, 11, 18, gy - 3, "#4a6a9a");
    spark(14, gy, 1, "#ffc830", "#9c6208");
    if (t >= 14 && t < 20) spark(13, 14, t < 17 ? 3 : 2, "#ffe768", "#ffffff");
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
return watchmaker_craft_8bit;
},
function(){
const download_tray_drop_8bit = (() => {
// Pixel Grove s1 6101-6125　#6122 トレイに落ちる保存矢印　12fps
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
  const arrow = [
    "...bBBd...",
    "...bBBd...",
    "...bBBd...",
    "bbbbBBdddd",
    ".bbBBBddd.",
    "..bBBBdd..",
    "...BBBd...",
    "....Bd...."
  ];
  const pal = { b: "#8cd4ff", B: "#3f9cff", d: "#1c54c4" };
  return f => {
    const t = f % 24;
    const y = [2, 2, 2, 3, 4, 5, 6, 8, 9, 10, 10, 9, 9, 9, 9, 8, 7, 6, 4, 3, 3, 2, 2, 2][t];
    const glow = t >= 9 && t < 19;
    rect(4, 11, 14, 4, "#66789a");
    rect(5, 12, 12, 3, glow ? "#6dffa0" : "#8799b4");
    grid(arrow, 6, y, pal);
    rect(2, 14, 18, 1, "#ffffff");
    rect(2, 15, 18, 3, "#cfdeec");
    rect(3, 18, 16, 2, "#8799b4");
    rect(8, 16, 6, 1, glow ? "#2fd474" : "#66789a");
    if (glow && t < 15) {
      spark(3, 9, 1, "#2fd474", "#eaffef");
      spark(18, 8, 1, "#2fd474", "#eaffef");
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
return download_tray_drop_8bit;
},
function(){
const sea_angel_clione_8bit = (() => {
// Pixel Grove s1 6101-6125　#6123 羽ばたく流氷のクリオネ　12fps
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

const paint = (() => {
  const rows = [
    ".b....b.",
    ".bb..bb.",
    "..bbbb..",
    ".bWbbbb.",
    ".kbbbkb.",
    ".bbppbb.",
    "..bppb..",
    "..bppb..",
    ".bbppbb.",
    "..bpob..",
    "..bbbb..",
    "...bb...",
    "...bb...",
    "....b..."
  ];
  const pal = { b: "#bfe4ff", W: "#ffffff", p: "#ff8fb4", o: "#ff9a62", k: "#1c2c60" };
  const wing = [
    ["pp...", "bbb..", ".bbbb", "...bb"],
    [".....", "pbbbb", "pbbbb", "..bb."],
    [".....", "...bb", ".bbbb", "bbb..", "pp..."]
  ];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const bob = Math.round(Math.sin(ph));
    const flap = Math.sin(ph * 2);
    const w = wing[flap > 0.4 ? 0 : flap < -0.4 ? 2 : 1];
    part("#3a62a8", () => {
      grid(rows, 7, 4 + bob, pal);
      grid(w, 2, 8 + bob, pal);
      grid(w.map(r => r.split("").reverse().join("")), 15, 8 + bob, pal);
    });
    const p = (t >> 2) % 6;
    px(4, 18 - p, "#8ab8ee");
    px(17, 7 - (p >> 1), "#8ab8ee");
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
return sea_angel_clione_8bit;
},
function(){
const matcha_parfait_cup_8bit = (() => {
// Pixel Grove s1 6101-6125　#6124 層が美しい抹茶パフェ　12fps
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
  const rows = [
    ".....ww.....",
    "....wwwwGG..",
    ".WW.wwwGggG.",
    "WWWWwwGgggGR",
    "GWWwwwwggRRR",
    "GwwwwwwwwwwG",
    ".GgggggggggG",
    ".GrRrrRrrRG.",
    "..GwwwwwwG..",
    "...GmmmmG...",
    "....GGGG....",
    ".....GG.....",
    "...GGGGGG..."
  ];
  const pal = { w: "#fbf5e4", W: "#ffffff", G: "#8fb4e0", g: "#74b43c", R: "#7c2c38", r: "#a44852", m: "#3a6a24" };
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    part("#44587e", () => grid(rows, 5, 6, pal));
    const s = Math.round(Math.sin(ph));
    px(12, 5, "#54902e");
    grid([".LL", "LLg"], 12 + (s > 0 ? 1 : 0), 3 - (s < 0 ? 1 : 0), { L: "#a4d65c", g: "#54902e" });
    for (const [x, y, lag] of [[3, 7, 0], [19, 6, 11], [18, 15, 22]]) {
      const k = (t + lag) % 32;
      if (k < 8) spark(x, y, 1, "#b8d870", "#ffffff");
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
return matcha_parfait_cup_8bit;
},
function(){
const tiptoe_feet_8bit = (() => {
// Pixel Grove s1 6101-6125　#6125 背伸びするつま先　12fps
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
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
}

const paint = (() => {
  const flat = [
    ".BBBB.....",
    ".BBBB.....",
    ".LSSs.....",
    ".LSSs.....",
    ".LSSs.....",
    "..LSs.....",
    "..LSs.....",
    "..LSs.....",
    ".LSSs.....",
    "LSSSSSs...",
    "LSSSSSSSSL",
    ".ss..ssss."
  ];
  const mid = [
    "..BBBB....",
    "..BBBB....",
    ".LSSSs....",
    ".SSSSs....",
    "..LSSs....",
    "...LSs....",
    "...LSs....",
    "..LSSs....",
    "..SSSSs...",
    "...sSSSs..",
    ".....SSSSL",
    "......ssss"
  ];
  const up = [
    "..BBBB....",
    "..BBBB....",
    ".LSSSs....",
    "LSdSSs....",
    "LSSdSs....",
    "..LSSs....",
    "...LSs....",
    "...LSSs...",
    "...sSSs...",
    "....sSSs..",
    ".....LSSSL",
    "......ssss"
  ];
  const near = { B: "#4a62b4", L: "#ffe0c4", S: "#f6bd97", s: "#c4785a", d: "#d98f6e" };
  const far = { B: "#2d3a7c", L: "#e8b08c", S: "#d9996f", s: "#a9614f", d: "#b4705a" };
  return f => {
    const t = f % 24;
    const h = pulse(t, 2, 9, 15, 22);
    const pose = h < 0.2 ? flat : h < 0.8 ? mid : up;
    const lift = h < 0.2 ? 0 : h < 0.8 ? 1 : 2;
    grid(pose, 8, 4 - lift, far);
    grid(pose, 3, 7 - lift, near);
    if (lift === 2) {
      px(2, 16, "#f6a23c"); px(1, 17, "#f6a23c"); px(2, 18, "#f6a23c");
      spark(18, 13 + (t % 4 < 2 ? 1 : 0), 1, "#f6a23c", "#fff2c0");
    } else rect(2, 19, 3, 1, "#8ba0c6");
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
return tiptoe_feet_8bit;
},
function(){
const spirometer_tube_8bit = (() => {
  // 肺活量測定の吹き筒　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const B = C("#2f86e0"), B2 = C("#1d55a8"), L = C("#7fd0ff"), G = C("#cdeaff"), W = C("#ffffff"), R = C("#e8333f"), R2 = C("#ff8a7a"), M = C("#46507a");
  return f => {
    const rise = ease(seg(f, 4, 18)), fall = ease(seg(f, 30, 44));
    const bounce = f >= 18 && f < 30 ? Math.abs(Math.sin((f - 18) * Math.PI / 6)) * 0.18 * (1 - seg(f, 18, 30)) : 0;
    const h = clamp(rise * (1 - fall) - bounce);
    rect(10, 4, 7, 13, G); rect(9, 4, 1, 13, B); rect(17, 4, 1, 13, B); rect(11, 4, 1, 12, W);
    rect(9, 2, 9, 2, B); rect(10, 2, 7, 1, L);
    for (const y of [6, 9, 12]) rect(15, y, 2, 1, M);
    rect(8, 17, 11, 2, B); rect(9, 17, 9, 1, L); rect(7, 19, 13, 1, B2);
    rect(5, 15, 4, 1, B); rect(4, 14, 1, 1, B); rect(3, 10, 1, 4, B);
    rect(2, 8, 4, 2, B); rect(2, 8, 4, 1, L);
    const y = Math.round(15 - h * 10);
    rect(11, y, 5, 2, R); put(11, y, R2); put(12, y, R2);
    if (f >= 3 && f < 20) { put(3, 3 + (f % 4), L); put(5, 2 + ((f + 2) % 4), L); }
    if (f >= 18 && f < 28 && f % 4 < 2) { put(20, 3, W); put(20, 2, L); put(20, 4, L); put(19, 3, L); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spirometer_tube_8bit;
},
function(){
const electric_shoe_polisher_8bit = (() => {
  // 電動靴磨きマシン　12fps・24コマ
  const S = 22, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const K = C("#2f2842"), D = C("#4a4260"), D2 = C("#8d84a6"), R = C("#d8343d"), R2 = C("#ff7d68"), M = C("#a7b1c6"), M2 = C("#e3e9f2"), M3 = C("#65708c"), Y = C("#ffd34a");
  function wheel(cx, cy, a, c1, c2) {
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
      if (x * x + y * y > 19) continue;
      const s = Math.floor((Math.atan2(y, x) / TAU + 2 + a) * 8);
      put(cx + x, cy + y, s % 2 ? c1 : c2);
    }
    rect(cx - 1, cy - 1, 2, 2, M2);
  }
  return f => {
    wheel(6, 10, f / 16, R2, R);
    wheel(15, 10, -f / 16, D2, D);
    rect(10, 8, 2, 8, M); put(10, 9, f % 12 < 6 ? Y : M3);
    rect(2, 15, 18, 4, M); rect(3, 15, 16, 1, M2); rect(2, 18, 18, 1, M3);
    rect(4, 16, 4, 2, R); rect(14, 16, 4, 2, D); put(10, 17, M3); put(11, 17, M3);
    rect(3, 19, 2, 1, K); rect(17, 19, 2, 1, K);
    const stars = [[3, 4], [10, 3], [18, 4], [13, 3]];
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 6) % 24, [x, y] = stars[i];
      if (t < 9) { put(x, y, Y); if (t > 2 && t < 7) { put(x - 1, y, Y); put(x + 1, y, Y); put(x, y - 1, Y); put(x, y + 1, Y); } }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_shoe_polisher_8bit;
},
function(){
const paper_fortune_teller_8bit = (() => {
  // 指のぱくぱく占い　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const pal = { W: C("#fffdf6"), s: C("#d4c9e8"), g: C("#8f80b0"), k: C("#4a3a68"), r: C("#f4556d"), b: C("#3f8fe6"), y: C("#ffb81e"), n: C("#35b463") };
  const IN = C("#6f628f"), Y = C("#ffd93c"), P = C("#ff79ab");
  const q = ["kk......", "kcckk...", "kcccckkk", ".kcccsWg", ".kccsWWg", "..kssWWg", "..kWWsWg", "..kggggg"];
  return f => {
    const open = Math.round(2 * Math.sin((f % 24) * Math.PI / 24));
    const dv = f < 24 ? open : 0, dh = f >= 24 ? open : 0;
    if (open) {
      for (let i = -5; i <= 5; i++) {
        const w = Math.round((5 - Math.abs(i)) * open / 3);
        if (dv) rect(11 + i - (i > 0 ? 1 : 0), 11 - w - 1, 1, w * 2 + 2, IN);
        else rect(11 - w - 1, 11 + i - (i > 0 ? 1 : 0), w * 2 + 2, 1, IN);
      }
      if (dv) { put(10, 9, Y); put(11, 9, Y); put(10, 12, P); put(11, 12, P); }
      else { put(9, 10, Y); put(9, 11, Y); put(12, 10, P); put(12, 11, P); }
    }
    const cols = ["r", "b", "y", "n"];
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], n) => {
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const k = q[j][i];
        if (k === ".") continue;
        const x = sx < 0 ? 3 + i - dh : 18 - i + dh, y = sy < 0 ? 3 + j - dv : 18 - j + dv;
        put(x, y, pal[k === "c" ? cols[n] : k]);
      }
    });
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_fortune_teller_8bit;
},
function(){
const paper_weight_glass_8bit = (() => {
  // 花入り硝子文鎮　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { o: C("#5d99cc"), g: C("#c4ebfb"), G: C("#eafaff"), s: C("#93cdee"), w: C("#ffffff"), b: C("#4a68e8"), B: C("#8fb0ff"), y: C("#ffd93c"), l: C("#4cbc6a") };
  const rows = [
    "......oooooo......",
    "....ooggGGggoo....",
    "...ogGGGBGGggso...",
    "..ogwwGBbBGGggso..",
    "..owGGGBbbGGgggso.",
    ".owGGGGGlGGGGggso.",
    ".ogGBGGGlGGGBgsso.",
    "ogGBbBGGlGGBbBgsso",
    "ogGGbGGGlGGGbggsso",
    "ogGGlGllllGGlgssso",
    "oggGGlllllllggssso",
    "osggggggggggssssso",
    ".oosssssssssssooo.",
    "...oooooooooooo..."
  ];
  const RB = [C("#ff5f86"), C("#ffb63d"), C("#3fd6a0")];
  return f => {
    paint(rows, 2, 5, pal);
    put(9, 9, pal.y); put(5, 12, pal.y); put(16, 12, pal.y);
    for (let i = 0; i < 3; i++) {
      const [x, y] = [[6, 11], [15, 10], [13, 14]][i];
      if ((f + i * 16) % 48 < 24) put(x, y, pal.w); else put(x, y - 1, pal.w);
    }
    const a = f * TAU / 48;
    for (let i = 0; i < 3; i++) put(Math.round(10.5 + Math.cos(a + i * 0.3) * 6), Math.round(12 + Math.sin(a + i * 0.3) * 4.5), RB[i]);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_weight_glass_8bit;
},
function(){
const window_seat_bench_8bit = (() => {
  // 収納付き窓辺ベンチ　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const W = C("#fffaf0"), W2 = C("#d9ccc4"), W3 = C("#a8969c"), D = C("#4a2f45"), B = C("#3d7fd6"), B2 = C("#9fd0ff"), CR = C("#ffe9b0"), O = C("#f08a4a"), O2 = C("#ffc06a"), Y = C("#ffc93c"), Y2 = C("#d9921f");
  return f => {
    const up = Math.round(ease(seg(f, 8, 18)) * (1 - ease(seg(f, 30, 42))) * 3);
    rect(2, 13, 18, 7, W3); rect(3, 14, 16, 5, W); rect(16, 14, 3, 5, W2); rect(3, 18, 16, 1, W2);
    rect(5, 15, 4, 2, W3); rect(11, 15, 4, 2, W3); rect(3, 19, 2, 1, W3); rect(17, 19, 2, 1, W3);
    if (up) {
      rect(3, 14 - up, 16, up, D);
      for (let x = 4; x < 18; x++) for (let y = 14 - up + 1; y < 14; y++) put(x, y, (x >> 1) % 2 ? O : O2);
    }
    const t = 13 - up;
    rect(2, t, 18, 1, W);
    rect(3, t - 3, 16, 3, B); for (let x = 5; x < 18; x += 3) rect(x, t - 3, 1, 3, B2);
    rect(3, t - 7, 11, 4, W3); rect(4, t - 6, 9, 3, CR); rect(6, t - 6, 1, 3, B2); rect(10, t - 6, 1, 3, B2);
    rect(14, t - 7, 4, 4, Y); put(13, t - 8, Y); put(18, t - 8, Y); put(14, t - 8, Y); put(17, t - 8, Y); rect(14, t - 4, 4, 1, Y2);
    if (f >= 20 && f < 30) { put(7, 4, Y); if (f % 4 < 2) { put(6, 4, Y); put(8, 4, Y); put(7, 3, Y); put(7, 5, Y); } }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return window_seat_bench_8bit;
}
]);
