window.pixelBatch("6201-8bit",[
function(){
const kayak_slalom_gate_8bit = (() => {
// Pixel Grove s1 6201-6225　#6201 カヌーの激流ゲート通過　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 24, s = t % 12 < 6, b = t % 6 < 3 ? 0 : 1;
  rect(3, 2, 16, 1, "#59587b");
  for (const x of [3, 17]) for (let y = 3; y < 11; y++) rect(x, y, 2, 1, (y - 3) % 4 < 2 ? "#e8343f" : "#ffffff");
  rect(9, 5 + b, 4, 1, "#2668c8");
  rect(8, 6 + b, 6, 2, "#2668c8");
  px(9, 6 + b, "#9ad8ff");
  rect(9, 8 + b, 4, 2, "#ffc9a0");
  px(9, 8 + b, "#251728");
  px(12, 8 + b, "#251728");
  rect(8, 10 + b, 6, 3, "#f98a24");
  line(5, s ? 9 : 13, 16, s ? 13 : 9, "#59587b");
  rect(3, s ? 7 : 12, 3, 3, "#148cef");
  rect(16, s ? 12 : 7, 3, 3, "#148cef");
  rect(3, 13 + b, 16, 1, "#ffe030");
  rect(2, 14 + b, 18, 1, "#e8343f");
  rect(4, 15 + b, 14, 1, "#e0980c");
  for (let x = 2; x < 20; x++) {
    const w = (x + (t >> 1)) % 4 < 2 ? 0 : 1;
    px(x, 16 + w, "#ffffff");
    for (let y = 17 + w; y < 20; y++) px(x, y, y < 19 ? "#2a86d8" : "#1d5fb4");
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return kayak_slalom_gate_8bit;
},
function(){
const pressed_flower_frame_8bit = (() => {
// Pixel Grove s1 6201-6225　#6202 押し花の木枠額縁　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 36;
  rect(2, 2, 18, 18, "#834a26");
  rect(2, 2, 17, 1, "#f6c07a");
  rect(3, 3, 16, 16, "#c8823e");
  rect(5, 5, 12, 12, "#e8f8fc");
  line(10, 15, 11, 7, "#3f8a3a");
  px(9, 13, "#62b84a");
  rect(8, 14, 2, 1, "#62b84a");
  rect(11, 12, 3, 1, "#62b84a");
  for (const [x, y, c] of [[11, 7, "#3f68e0"], [8, 10, "#5a8cff"], [13, 10, "#7c5cf0"]]) {
    rect(x - 1, y, 3, 1, c);
    rect(x, y - 1, 1, 3, c);
    px(x, y, "#ffffff");
  }
  for (const [x, y] of [[6, 6], [15, 14], [6, 14]]) {
    px(x, y, "#f08418");
    px(x + 1, y, "#ffd42a");
    px(x, y + 1, "#ffd42a");
  }
  const s = 8 + t;
  if (t < 26) rect(5, 5, 12, 12, (x, y) => x + y - s === 4 || x + y - s === 6 ? "#ffffff" : null);
  if (t >= 27 && t < 34) spark(17, 4, t < 29 || t > 31 ? 1 : 2, "#ffe9a8", "#ffffff");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return pressed_flower_frame_8bit;
},
function(){
const celesta_keyboard_8bit = (() => {
// Pixel Grove s1 6201-6225　#6203 鐘の音のチェレスタ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 32, beat = t / 8 | 0, age = t % 8;
  rect(4, 9, 14, 1, "#e8a870");
  rect(3, 10, 16, 1, "#c47a46");
  rect(4, 11, 14, 3, "#713a22");
  for (const x of [6, 13]) { rect(x, 11, 3, 2, "#341810"); px(x + 1, 11, "#d8a84a"); }
  px(10, 12, "#ffdc70");
  px(11, 12, "#ffdc70");
  rect(2, 14, 18, 3, "#4e2618");
  for (let i = 0; i < 8; i++) {
    const down = i === [1, 4, 6, 3][beat] && age < 4;
    rect(3 + i * 2, down ? 15 : 14, 1, down ? 2 : 3, down ? "#8fc0ff" : "#ffffff");
    if (!down) px(4 + i * 2, 16, "#c8bcb4");
  }
  for (const x of [4, 8, 14]) rect(x, 14, 1, 1, "#140c14");
  rect(3, 17, 2, 3, "#98542e");
  rect(17, 17, 2, 3, "#713a22");
  for (let k = 0; k < 4; k++) {
    const a = (t - k * 8 + 32) % 32;
    if (a >= 18) continue;
    const x = [5, 11, 15, 9][k], y = 7 - (a >> 2);
    if (a < 12) spark(x, Math.max(3, y), 1, "#8c9cd8", "#ffffff");
    else px(x, Math.max(2, y), "#8c9cd8");
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return celesta_keyboard_8bit;
},
function(){
const pressed_indigo_cake_8bit = (() => {
// Pixel Grove s1 6201-6225　#6204 すくもの藍染め塊　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 32;
  grid([
    "......abbba.....",
    "....abccccbaa...",
    "..abccddccccbaa.",
    ".abcdeeccbbcccba",
    ".acdeccccaccccba",
    "abccccccaccccbba",
    "abccbccccccbbbaa",
    "abbcccacccbbbaaa",
    ".abbbbbabbbbaaa.",
    "..aabbbbbbaaaa..",
    "....aaaaaaaa...."
  ], 3, 8, { a: "#141a52", b: "#222e78", c: "#3a4ea4", d: "#6c84d8", e: "#c8d6ff" });
  if (t % 16 < 5) px(8, 11, "#ffffff");
  for (let k = 0; k < 6; k++) {
    const p = ((t + k * 11) % 32) / 32;
    const x = 3 + (k * 7) % 16, y = 10 - p * 8 + (k % 3);
    px(x + (p > 0.5 ? 1 : 0), y, p < 0.5 ? "#3a4ea4" : "#8ca4f0");
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return pressed_indigo_cake_8bit;
},
function(){
const folding_laundry_basket_8bit = (() => {
// Pixel Grove s1 6201-6225　#6205 折りたたみメッシュ洗濯かご　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 36;
  const top = [5, 5, 5, 5, 5, 5, 6, 8, 10, 12, 13, 14, 14, 14, 14, 14, 14, 14, 14, 14, 10, 6, 3, 3, 4, 5, 6, 5, 5, 4, 5, 5, 5, 5, 5, 5][t];
  const wide = top > 10 ? 1 : 0;
  rect(4 - wide, top, 14 + wide * 2, 18 - top, "#8cdcf8");
  for (let y = top + 2; y < 17; y++) for (let x = 5 - wide; x < 17 + wide; x++) if ((x + y) % 2 === 0 && x % 4 !== 2) px(x, y, "#1f5684");
  rect(14, top, 3 + wide, 18 - top, (x, y) => (x + y) % 2 ? "#3e94cc" : "#1f5684");
  if (18 - top > 7) rect(4 - wide, (top + 18) >> 1, 14 + wide * 2, 1, "#d8f8ff");
  rect(5 - wide, 18, 12 + wide * 2, 1, "#2a6a9e");
  rect(4 - wide, top, 14 + wide * 2, 1, "#d8f8ff");
  rect(5 - wide, top + 1, 12 + wide * 2, 1, "#1f5684");
  rect(3 - wide, top - 1, 2, 2, "#3e94cc");
  rect(17 + wide, top - 1, 2, 2, "#3e94cc");
  if (t >= 21 && t < 27) for (const x of [5, 10, 15]) rect(x + 1, 1 + (t & 1), 1, 2, "#66c2ec");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return folding_laundry_basket_8bit;
},
function(){
const bubble_pop_chain_8bit = (() => {
// Pixel Grove s1 6201-6225　#6206 連なって弾けるシャボン玉　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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

const paint = (() => f => {
  const t = f % 36;
  const hue = ["#ff6cc0", "#a878ff", "#3c9cff", "#20d0c8", "#60d860", "#ffc820"];
  for (const [x, y, R, lag] of [[7, 14, 4, 0], [15, 13, 4, 8], [12, 6, 3, 20], [5, 6, 2, 30]]) {
    const p = ((t + lag + 8) % 36) / 36, cy = y + 1 - Math.round(p * 3);
    if (p < 0.72) {
      const r = p < 0.1 ? Math.max(1, R - 2) : R;
      oval(x, cy, r, r, (a, b) => {
        const d = Math.hypot(a - x, b - cy) / (r + 0.35);
        if (d > 0.66) return hue[Math.floor((Math.atan2(b - cy, a - x) / TAU + 1 + p) * 6) % 6];
        return null;
      });
      px(x - (r >> 1), cy - (r >> 1), "#ffffff");
      px(x - (r >> 1) + 1, cy - (r >> 1), "#8fd0ff");
    } else {
      const q = (p - 0.72) / 0.28, d = R + (q > 0.4 ? 1 : 0);
      if (q < 0.3) spark(x, cy, 1, "#ffc820", "#ffffff");
      [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]].forEach(([u, v], k) => px(x + u * d, cy + v * d, hue[k % 6]));
    }
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return bubble_pop_chain_8bit;
},
function(){
const vintage_sidecar_scooter_8bit = (() => {
// Pixel Grove s1 6201-6225　#6207 サイドカー付きレトロスクーター　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 24, s = t % 4 < 2;
  function wheel(x, y) {
    rect(x + 1, y, 2, 4, "#2a2440");
    rect(x, y + 1, 4, 2, "#2a2440");
    px(x + 1 + (s ? 0 : 1), y + 1, "#ffffff");
    px(x + 2 - (s ? 0 : 1), y + 2, "#9aa4c0");
  }
  wheel(1, 11);
  wheel(16, 11);
  rect(2, 8, 7, 4, "#5fc0e4");
  rect(3, 8, 4, 1, "#e4fbff");
  rect(3, 6, 6, 2, "#a8603a");
  rect(8, 11, 8, 2, "#3a92c4");
  rect(14, 5, 2, 7, "#5fc0e4");
  rect(12, 3, 5, 1, "#251728");
  rect(15, 4, 3, 3, "#9fe2f4");
  rect(17, 4, 2, 2, t % 12 < 8 ? "#ffe25a" : "#f0a020");
  if (t % 12 < 8) { px(20, 4, "#ffc820"); px(20, 6, "#ffc820"); }
  grid([
    "....aaaaaw.....",
    "..aakkkkawaa...",
    ".abbbbbbbbbbaa.",
    "abwwwwwwwwwwbba",
    ".abrrrrrrrrbba.",
    "..aabbbbbbbaa.."
  ], 4, 11, { a: "#2a6794", b: "#9fe2f4", w: "#ffffff", k: "#8a4a2c", r: "#e8545c" });
  wheel(7, 15);
  px(2 + (t % 6 < 3 ? 0 : -1), 5 + (t % 6 < 3 ? 1 : 0), "#9ea4c0");
  for (let k = 0; k < 3; k++) px(20 - ((t + k * 6) % 18), 19, "#9aa4c0");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return vintage_sidecar_scooter_8bit;
},
function(){
const skill_cooldown_clock_8bit = (() => {
// Pixel Grove s1 6201-6225　#6208 回転する技能待機マーク　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = (f + 24) % 48, prog = t < 36 ? t / 36 : 1, flash = t >= 36 && t < 45;
  oval(10.5, 10.5, 8.6, 8.6, flash ? (t < 40 ? "#ffffff" : "#a8c4f4") : "#474466");
  oval(10.5, 10.5, 6.5, 6.5, (x, y) => {
    const a = (Math.atan2(x - 10.5, -(y - 10.5)) / TAU + 1) % 1;
    if (a <= prog && t < 45) return flash && t < 40 ? "#d8f4ff" : Math.hypot(x - 10.5, y - 10.5) < 4 ? "#6cd0ff" : "#2f78e8";
    return "#1f1a34";
  });
  if (!flash) for (const [x, y] of [[5, 4], [4, 5], [6, 3]]) px(x, y, "#a8a4d0");
  rect(10, 10, 2, 2, "#ffffff");
  if (flash && t < 42) for (const [x, y] of [[3, 3], [18, 4], [18, 18], [3, 17]]) spark(x, y, t % 4 < 2 ? 1 : 2, "#5aa0f0", "#ffffff");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return skill_cooldown_clock_8bit;
},
function(){
const stilt_fishing_hut_8bit = (() => {
// Pixel Grove s1 6201-6225　#6209 干潟の高床式釣り小屋　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 32, dip = t >= 14 && t < 20 ? 1 : 0;
  rect(5, 3, 6, 1, "#1f5496");
  rect(4, 4, 8, 1, "#7cd0ff");
  rect(3, 5, 10, 1, "#3c96e0");
  rect(2, 6, 12, 1, "#3c96e0");
  rect(2, 7, 12, 1, "#1f5496");
  for (let x = 4; x < 13; x += 3) rect(x, 5, 1, 2, "#7cd0ff");
  rect(3, 8, 10, 5, "#b8763c");
  rect(5, 9, 3, 2, "#8fe0f4");
  rect(9, 9, 3, 4, "#5e321e");
  rect(2, 13, 13, 1, "#e0a864");
  for (const x of [3, 8, 13]) rect(x, 14, 1, 4, "#8c522a");
  px(4, 14, "#8c522a");
  px(5, 15, "#8c522a");
  px(11, 15, "#8c522a");
  px(12, 14, "#8c522a");
  line(14, 12, 19, 7, "#8c522a");
  line(19, 8, 18, 15 + dip, "#8c98b8");
  rect(17, 15 + dip, 2, 1, "#ee3a42");
  rect(17, 16 + dip, 2, 1, "#ffffff");
  for (let x = 1; x < 21; x++) {
    const w = (x + (t >> 2)) % 5 < 2;
    px(x, 17, w ? "#e4faff" : "#3c9ad8");
    px(x, 18, w ? "#3c9ad8" : "#2870b4");
  }
  if (t >= 16 && t < 24) { px(15, 16, "#ffffff"); px(20, 16, "#ffffff"); }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return stilt_fishing_hut_8bit;
},
function(){
const sunstone_mace_8bit = (() => {
// Pixel Grove s1 6201-6225　#6210 太陽石の黄金メイス　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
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

const paint = (() => f => {
  const t = f % 24, hot = t < 12;
  line(3, 18, 10, 11, "#c88a2a");
  line(4, 18, 11, 11, "#8a5618");
  line(5, 16, 8, 13, "#8a3c30");
  line(6, 16, 9, 13, "#c86a48");
  rect(2, 17, 3, 3, "#ffcf3f");
  for (const [x, y] of [[13, 2], [13, 12], [8, 7], [18, 7], [10, 4], [16, 4], [16, 10], [10, 10]]) {
    px(x, y, "#e09418");
    px(x + Math.sign(13 - x), y + Math.sign(7 - y), "#ffcf3f");
  }
  oval(13, 7, 3.6, 3.6, "#ffcf3f");
  oval(13, 7, 2.3, 2.3, hot ? "#ff7a1c" : "#e04c18");
  rect(12, 6, 2, 2, hot ? "#ffd04a" : "#ff9a28");
  px(12, 6, "#ffffff");
  for (let k = 0; k < 3; k++) {
    const p = (t + k * 8) % 24;
    if (p < 14) px([5, 19, 18][k] + (p >> 3), [9, 13, 3][k] - (p >> 2), p < 7 ? "#ffc820" : "#e8a020");
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return sunstone_mace_8bit;
}
]);
