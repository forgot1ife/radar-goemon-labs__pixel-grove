window.pixelBatch("6191-8bit",[
function(){
const folding_scissors_8bit = (() => {
// Pixel Grove s4 6176-6200　#6191 折りたたみ携帯はさみ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#3c4464", s: "#c4d0e8", w: "#ffffff", d: "#8490b4", y: "#ffc830" };
const folded = [
  "..................",
  "..................",
  "..................",
  "..................",
  ".......kwk........",
  "......kwwsk.......",
  "..kkkkkwwskkkkk...",
  ".ksssskkyskkssssk.",
  "kssksskwwskssksssk",
  "ks...sdk.kds...ssk",
  "ks...sk...ks...ssk",
  "kssksk.....kssksk.",
  ".kkkk.......kkkk.."
];
const wide = [
  "kk..............kk",
  "kwk............kdk",
  ".kwsk........ksdk.",
  "..kwwk......kddk..",
  "...kwwk....kddk...",
  "....kwwk..kddk....",
  ".....kwwkkddk.....",
  "......kwyydk......",
  ".....ksk..ksk.....",
  "...kkssk..ksskk...",
  "..ksssk....ksssk..",
  "..ks.sk....ks.sk..",
  "..ksssk....ksssk..",
  "...kkk......kkk..."
];
const shut = [
  "........kk........",
  ".......kwdk.......",
  ".......kwdk.......",
  ".......kwdk.......",
  ".......kwdk.......",
  ".......kwdk.......",
  ".......kwdk.......",
  ".......kyyk.......",
  "......kskksk......",
  "....kkssk.ksskk...",
  "...ksssk...ksssk..",
  "...ks.sk...ks.sk..",
  "...ksssk...ksssk..",
  "....kkk.....kkk..."
];
return f => {
  const t = (f + 16) % 48;
  let art = folded, y = 5;
  if (t >= 7 && t < 14) { art = shut; y = 7 - (t - 7 >> 1); }
  else if (t >= 14 && t < 40) {
    const k = t < 19 ? 3 : t < 34 ? (t - 19) % 8 : 3;
    art = k >= 2 && k < 5 ? shut : wide;
    y = 4;
  } else if (t >= 40 && t < 44) { art = shut; y = 5; }
  grid(art, 2, y, P);
  if (art === shut && t >= 21 && t < 34) { spark(11, 2, 1, "#48a0f8"); px(7, 3, "#48a0f8"); px(15, 3, "#48a0f8"); }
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
return folding_scissors_8bit;
},
function(){
const modular_cube_shelf_8bit = (() => {
// Pixel Grove s4 6176-6200　#6192 組替えキューブ収納　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#48283c", w: "#f4f6fc", s: "#b8c0d8", n: "#7c849c", o: "#dca054", O: "#a86c34", d: "#64341c", r: "#e0484c", y: "#f8bc30", g: "#48a850", G: "#90d870", B: "#3c88e0", b: "#8cccfc", u: "#1c4c94", p: "#e870b0", c: "#40c0c8" };
const cube = (x, y, a, b, c) => {
  rect(x, y, 6, 6, a);
  rect(x + 1, y + 1, 4, 4, c);
  rect(x + 1, y + 1, 4, 1, K);
  rect(x + 1, y + 4, 4, 1, b);
};
return f => {
  const t = f % 48;
  const d = t < 8 ? 0 : t < 12 ? 1 : t < 16 ? 2 : t < 30 ? 3 : t < 34 ? 2 : t < 38 ? 1 : 0;
  cube(2, 14, P.w, P.s, P.n);
  cube(8, 14, P.o, P.O, P.d);
  cube(14, 14, P.w, P.s, P.n);
  cube(8, 8, P.w, P.s, P.n);
  cube(14, 8, P.o, P.O, P.d);
  cube(14, 2, P.w, P.s, P.n);
  grid(["r.g", "ryg", "ryg"], 3, 15, P);
  grid([".w.", "www", "www"], 10, 16, P);
  grid([".G.", "gGg", "rrr"], 16, 16, P);
  grid(["pp", "pp"], 17, 11, P);
  grid([".c.", "ccc", ".c."], 16, 4, P);
  const x = 9 - d, y = 9 + d;
  if (d) { line(x, y - 1, 9, 8, P.b); rect(9, 8, 4, 1, P.b); line(x + 5, y - 1, 13, 9, P.u); line(x + 5, y, 13, 10, P.u); }
  rect(x, y, 5, 5, P.B);
  rect(x, y, 5, 1, P.b);
  rect(x, y + 4, 5, 1, P.u);
  rect(x + 1, y + 2, 3, 1, "#fff0b0");
  if (d === 3 && t % 6 < 3) spark(3, 8, 1, P.y);
  if (t % 24 < 6) spark(8, 4, 1, P.y);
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
return modular_cube_shelf_8bit;
},
function(){
const seismic_wave_model_8bit = (() => {
// Pixel Grove s4 6176-6200　#6193 ばねの地震波模型　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#4c2818", w: "#b46c38", W: "#dc9a54", g: "#ffc830", s: "#9ca8cc", d: "#56628a", h: "#ffa010", H: "#ffe878", o: "#f8743c" };
return f => {
  const t = f % 32;
  const p = t < 16 ? t / 16 : (32 - t) / 16;
  rect(2, 17, 18, 2, P.W);
  rect(2, 19, 18, 1, P.k);
  for (const x of [2, 18]) { rect(x, 7, 2, 10, P.w); rect(x, 6, 2, 1, P.g); }
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), e = (u - p) / 0.22;
    const shift = -e * Math.exp(-e * e) * 3.4 * Math.min(1, Math.min(u, 1 - u) * 6);
    const x = Math.round(5 + u * 11 + shift), hot = Math.abs(e) < 0.8;
    line(x, 9, x, 15, hot ? P.h : P.s);
    px(x + 1, 8, hot ? P.H : P.s);
    px(x + 1, 15, P.d);
    if (i < n - 1) px(x + 1, 16, P.d);
  }
  const mx = Math.round(5 + p * 11);
  grid(["ooo", ".o."], mx - 1, 3, P);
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
return seismic_wave_model_8bit;
},
function(){
const thermal_printer_pos_8bit = (() => {
// Pixel Grove s4 6176-6200　#6194 小型レシート発行機　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#0c0c14", a: "#3c405c", l: "#6c7498", d: "#24263a", w: "#fffdf4", s: "#ccd0e0", t: "#54587c", r: "#e8404c", g: "#58f890", y: "#ffc030" };
const body = [
  "..kkkkkkkkkkkk..",
  ".kllllllllllllk.",
  "klaaaaaaaaaaaadk",
  "klakkkkkkaaaaadk",
  "klaktttkaarraadk",
  "klakkkkkaarraadk",
  "kdaaaaaaaaaaaddk",
  ".kkkkkkkkkkkkkk."
];
return f => {
  const t = (f + 20) % 40;
  const cut = t >= 30;
  const h = cut ? 2 : 2 + (Math.min(t, 28) / 28 * 8 | 0);
  grid(body, 3, 12, P);
  rect(5, 12, 12, 1, P.k);
  const paper = (x, y, hh) => {
    rect(x, y - hh, 10, hh, P.w);
    rect(x + 9, y - hh, 1, hh, P.s);
    for (let i = 0; i < 10; i += 2) px(x + i, y - hh - 1, P.w);
    for (let j = 1; j < hh - 1; j += 2) for (let i = 1; i < 8; i++) if ((i + j) % 7) px(x + i, y - hh + j + (i % 4 < 2), P.t);
  };
  paper(6, 12, h);
  if (cut && t < 37) paper(7 + (t % 4 < 2), 9 - (t - 30), Math.max(2, 9 - (t - 30)));
  if (cut && t < 33) { px(3, 10, P.y); px(18, 10, P.y); px(2, 9, P.y); px(19, 9, P.y); }
  px(14, 18, t % 8 < 4 ? P.g : "#1c6c40");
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
return thermal_printer_pos_8bit;
},
function(){
const public_clock_pillar_8bit = (() => {
// Pixel Grove s4 6176-6200　#6195 駅前の四面時計柱　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#0c2824", d: "#17463c", g: "#2c7458", l: "#60ac8c", y: "#f4c030", Y: "#fff6a0", w: "#fffaec", r: "#d0342c", a: "#a87838" };
const art = [
  "......kkkk......",
  "....kklggdkk....",
  "...klgwwwwgdk...",
  "...kgwwwwwwdk...",
  "...kgwwwwwwdk...",
  "...kgwwwwwwdk...",
  "...kgwwwwwwdk...",
  "...kkgwwwwdkk...",
  ".....kkggkk.....",
  "......yyyy......",
  ".gg...klgd...gg.",
  "..ggggklgdgggg..",
  "......klgd......",
  ".....yyyyyy.....",
  "....klggggdk....",
  "...klgggggddk..."
];
return f => {
  const t = f % 48;
  grid(art, 3, 4, P);
  const on = t % 24 < 12;
  grid([".YY.", "YyyY"], 9, 2, { Y: on ? P.Y : P.a, y: on ? P.y : P.a });
  for (const x of [3, 17]) {
    rect(x, 13, 2, 2, on ? P.a : P.y);
    if (!on) px(x, 13, P.Y);
  }
  if (on) { px(7, 2, P.y); px(14, 2, P.y); }
  px(10, 7, K); px(9, 8, K); px(10, 8, K);
  const k = (t / 6) | 0;
  const d = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][k];
  const L = d[0] && d[1] ? 2 : 3;
  line(11, 9, 11 + d[0] * L, 9 + d[1] * L, P.r);
  px(11, 9, K);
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
return public_clock_pillar_8bit;
},
function(){
const alpine_train_viaduct_8bit = (() => {
// Pixel Grove s4 6176-6200　#6196 アルプスの石橋列車　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { b: "#54a8ec", B: "#a8dcff", m: "#7c90bc", w: "#ffffff", s: "#c8b094", S: "#8c7460", g: "#48a050", G: "#2c6c40", r: "#e0383c", R: "#94202c", y: "#ffd040", c: "#c8f0ff", k: "#28243c" };
const bg = [
  "bbbbbbbbbbbbbbbbbb",
  "bbbbbbbbwbbbbbbbbb",
  "bbbbbbbwwwbbbbwbbb",
  "bbwbbbwwmwwbbwwwbb",
  "bwwwbwmmmmmwwwmwwb",
  "wwmmwmmmmmmmwmmmmw",
  "BmmmmmmmmmmmmmmmmB",
  "BBmmmmmmmmmmmmmmBB",
  "BBBBBBBBBBBBBBBBBB",
  "BBBBBBBBBBBBBBBBBB",
  "BBBBBBBBBBBBBBBBBB",
  "ssssssssssssssssss",
  "sSsssSsssSsssSsssS",
  "sBBBsSBBBsSBBBsSss",
  "SBBBssBBBssBBBssSs",
  "SGBGssGBGssGBGsssG",
  "gGGggGGggGGggGGggG"
];
return f => {
  const t = f % 48;
  grid(bg, 2, 3, P);
  const x0 = (t * 0.5 + 9) % 24 - 3;
  const C = (x, y, c) => { if (x >= 2 && x <= 19) px(x, y, c); };
  for (let k = 0; k < 2; k++) {
    const x = Math.floor(x0 - k * 7);
    for (let i = 0; i < 6; i++) {
      C(x + i, 10, P.w);
      C(x + i, 11, i % 2 ? P.c : P.r);
      C(x + i, 12, P.r);
      C(x + i, 13, P.R);
    }
    C(x + 1, 14, P.k); C(x + 4, 14, P.k);
    if (k === 0) C(x + 5, 12, P.y);
  }
  for (let k = 1; k <= 3; k++) {
    const sx = Math.floor(x0 + 3 - k * 3), sy = 9 - k - ((t / 4 + k) % 2 | 0);
    C(sx, sy, P.w); C(sx + 1, sy, "#e0e8f8");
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
return alpine_train_viaduct_8bit;
},
function(){
const thorn_vine_ledge_8bit = (() => {
// Pixel Grove s4 6176-6200　#6197 茨が這う崖の足場　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#3c1c18", r: "#8c5034", R: "#bc7c4c", L: "#e4ac74", d: "#62342a", g: "#2c7c44", G: "#64bc58", D: "#14482c", t: "#f0404c" };
const rock = [
  "kkkkkkkkkkkkkkkkkk",
  "kLLLLLLLLLLLLLLLRk",
  "kRRRdRRRRRRdRRRRrk",
  ".krrrdrrrrrdrrrdk.",
  ".krrrrdrrRdrrrddk.",
  "..krrrrdrrrrrddk..",
  "...krrrdrrrdddk...",
  "....krrrrrdddk....",
  ".....kkrrdddk.....",
  ".......kkkkk......"
];
return f => {
  const t = f % 32;
  const s = t % 16 < 8 ? 0 : 1;
  grid(rock, 2, 10, P);
  const vine = (pts, lag) => trail(pts.map(([x, y], i) => [x, y + (i % 2 && ((t + lag) % 16 < 8) ? 1 : 0)]), P.g);
  vine([[2, 9], [5, 7], [8, 10], [11, 7], [14, 9], [17, 6], [19, 8]], 0);
  vine([[7, 10], [6, 13], [8, 15], [7, 17]], 4);
  vine([[15, 9], [13, 12], [16, 14], [14, 16]], 8);
  [[3, 6], [10, 5], [16, 4], [9, 14], [17, 13]].forEach(([x, y], i) => {
    const k = (t + i * 6) % 16 < 8 ? 0 : 1;
    grid([".GG", "GGD", "D.."], x - 1 + k, y - 1, P);
  });
  [[5, 6], [8, 9], [12, 8], [18, 6], [5, 14], [15, 15], [19, 9]].forEach(([x, y], i) => px(x, y - (i % 2 ? s : 0), P.t));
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
return thorn_vine_ledge_8bit;
},
function(){
const embroidered_apron_8bit = (() => {
// Pixel Grove s4 6176-6200　#6198 花刺繍のカフェエプロン　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#6c4c34", c: "#f0d8a8", s: "#c8a474", d: "#ac8c64", r: "#e43c48", y: "#ffbc28", g: "#4c9c44", w: "#fff8d0" };
const art = [
  "..cccccccccc..",
  "..dddddddddd..",
  "..cccccccccs..",
  "..ccycccccss..",
  ".cckkkkkkkkss.",
  ".cckcccccckss.",
  ".cckcrccyckss.",
  "cccckrwrgkssss",
  "cccckcrgckssss",
  "ccrcckkkkkssys",
  "crwrccccccsywy",
  "ccgccccccsssgs",
  "c.cc.cc.ss.ss."
];
return f => {
  const t = f % 32;
  const a = [0, 1, 1, 0, 0, -1, -1, 0][(t / 4) | 0];
  for (const [x, s, d] of [[6, -1, a], [15, 1, -a]]) {
    trail([[x, 5], [x + s * 3, 6], [x + s * 4 + d, 10], [x + s * 4 + d, 14]], P.s);
    px(x + s * 4 + d, 15, P.d); px(x + s * 4 + d - 1, 16, P.d); px(x + s * 4 + d + 1, 16, P.d);
  }
  part(P.k, () => grid(art, 4, 5, P));
  if (t % 16 < 8) spark(2, 3, t % 16 < 4 ? 1 : 0, "#f8b830");
  if (t % 16 >= 8) spark(19, 3, t % 16 < 12 ? 1 : 0, "#f8b830");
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
return embroidered_apron_8bit;
},
function(){
const spiced_apple_cider_8bit = (() => {
// Pixel Grove s4 6176-6200　#6199 シナモン林檎ホット酒　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#143c48", c: "#48acb0", C: "#9ce4dc", d: "#2c7884", a: "#ec9428", A: "#ffc04c", b: "#8c4a24", B: "#c87c40", r: "#cc3830", w: "#ffeeb4", s: "#6c3018" };
const mug = [
  "..kkkkkkkkkk.....",
  ".kCaAAAaaaaCk....",
  "kCaaaaaaaaaaCk...",
  "kCkkkkkkkkkkCkkk.",
  "kCcccccccccddkcck",
  "kCwrwwrwwrwddk.ck",
  "kCwwwwwwwwwddk.ck",
  "kCcccccccccddkcck",
  "kCcccccccccddkkk.",
  ".kccccccccddk....",
  "..kkkkkkkkkk....."
];
return f => {
  const t = f % 32;
  const bob = t % 16 < 8 ? 0 : 1;
  grid(mug, 2, 9, P);
  line(12, 10, 17, 3, P.b);
  line(13, 10, 17, 4, P.B);
  px(17, 3, P.s);
  grid([".rr.", "rwwr", "rwsr", ".rr."], 2, 7 + bob, P);
  grid([".s.", "sBs", ".s."], 9, 10 - bob, P);
  for (const [x, lag] of [[8, 0], [11, 16]]) {
    const u = (t + lag) % 32;
    for (let k = 0; k < 3; k++) px(x + (((u / 4 | 0) + k) % 2), 8 - (u / 6 | 0) - k, "#b4b0cc");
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
return spiced_apple_cider_8bit;
},
function(){
const accordion_paper_dragon_8bit = (() => {
// Pixel Grove s4 6176-6200　#6200 蛇腹の紙ドラゴン玩具　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
// 文字で描いたドット絵。P が色表
function grid(rows, x, y, P) {
  for (let j = 0; j < rows.length; j++) {
    for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") px(x + i, y + j, P[k]);
    }
  }
}

const paint = (() => {
const P = { k: "#54101c", r: "#e83c38", R: "#a41c2c", y: "#ffc830", Y: "#fff08c", a: "#c88018", w: "#ffffff", g: "#38a878", s: "#b47c40", S: "#6c3c24" };
return f => {
  const t = f % 24, ph = t / 24 * TAU;
  const yAt = u => Math.round(11 + Math.sin(ph - u * 7) * 2);
  for (const x of [5, 12]) {
    line(x, yAt((x - 3) / 12), x, 19, P.s);
    rect(x, 18, 1, 2, P.S);
  }
  for (let i = 0; i < 11; i++) {
    const x = 3 + i, y = yAt(i / 11), odd = (i >> 1) % 2;
    rect(x, y - 2, 1, 5, odd ? P.y : P.r);
    px(x, y - 2, odd ? P.Y : "#ff7c60");
    px(x, y + 2, odd ? P.a : P.R);
    if (i % 4 === 1) px(x, y - 3, P.y);
  }
  const ty = yAt(0);
  grid(["y.", "yy", ".a", "yy", "y."], 1, ty - 2, P);
  const hy = yAt(1) - 1;
  grid([
    ".y...y.",
    ".yy.yy.",
    ".rrrrr.",
    "grwwrrr",
    "grwkrrrr",
    "grrrrrrr",
    ".rRwkwkw"
  ], 13, hy - 5, P);
  const jaw = Math.sin(ph * 2) > 0 ? 1 : 0;
  rect(15, hy + 2 + jaw, 5, 1, P.R);
  px(20, hy + 2 + (t % 12 < 6 ? 1 : 0), P.y);
  if (t % 12 < 6) spark(4, 3, 1, "#f8b830");
  else spark(9, 3, 1, "#f8b830");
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
return accordion_paper_dragon_8bit;
}
]);
