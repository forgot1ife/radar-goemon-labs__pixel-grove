window.pixelBatch("6181-8bit",[
function(){
const apothecary_scale_8bit = (() => {
// Pixel Grove s4 6176-6200　#6181 真鍮の薬屋はかり　12fps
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
const P = { k: "#5c3418", g: "#e0a830", G: "#fff098", a: "#a87020", w: "#7c5c30", h: "#54a848", H: "#94d868", p: "#e488cc" };
return f => {
  const t = f % 48;
  const k = [0, 1, 2, 1, 0, -1, -2, -1][(t / 3 | 0) % 8];
  const d = t < 32 ? k : (t < 40 ? Math.round(k / 2) : 0);
  rect(10, 4, 2, 13, P.g);
  px(10, 3, P.G); px(11, 3, P.g);
  rect(11, 6, 1, 11, P.a);
  grid(["..GGgg..", ".gggaaa.", "aaaaaaaa"], 7, 17, P);
  line(4, 5 + d, 10, 5, P.g);
  line(11, 5, 17, 5 - d, P.g);
  [[4, 5 + d, 0], [17, 5 - d, 1]].forEach(([x, y, i]) => {
    px(x, y, P.G);
    for (let j = 1; j < 6; j++) { px(x - Math.round(j * 2 / 5), y + j, P.a); px(x + Math.round(j * 2 / 5), y + j, P.a); }
    if (i === 0) grid([".w.", "www"], x - 1, y + 4, P);
    else grid(["h.H", "hHh"], x - 1, y + 4, P);
    rect(x - 3, y + 6, 7, 1, P.G);
    rect(x - 2, y + 7, 5, 1, P.a);
  });
  px(10, 5, P.k);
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
return apothecary_scale_8bit;
},
function(){
const scroll_mimic_8bit = (() => {
// Pixel Grove s4 6176-6200　#6182 巻物化けの小さな妖怪　12fps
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
const P = { k: "#3c1c30", p: "#e8d098", q: "#c4a06c", v: "#8c54a8", y: "#ffd040", b: "#8a4428", B: "#c4763c", w: "#ffffff", r: "#ec4460", R: "#b02444", m: "#581434" };
const roll = [
  "kkkkkkkkkkkk",
  "kvyppppppyvk",
  "kvvppppppvvk",
  "kvyppppppyvk",
  "kvvppppppvvk",
  "kvyppppppyvk",
  "kvvppppppvvk",
  "kvyppppppyvk",
  "kvvqqqqqqvvk",
  "kkkkkkkkkkkk"
];
return f => {
  const t = (f + 12) % 32;
  const open = t < 4 ? 0 : t < 7 ? 1 : t < 23 ? 2 : t < 26 ? 1 : 0;
  grid(roll, 5, 4, P);
  for (const [x, s] of [[3, -1], [17, 1]]) {
    const tw = (t + (s > 0 ? 5 : 0)) % 16;
    const dy = tw > 0 && tw < 4 ? -1 : 0;
    grid(["by", "bB", "bB", "by"], x, 6 + dy, P);
    if (s > 0) { px(x - 0, 6 + dy, P.y); }
    px(x + (s < 0 ? 1 : 0), 7 + dy, P.B);
  }
  if (t === 14 || t === 15) grid(["kk..kk"], 8, 7, P);
  else grid(["yk..ky", "yk..ky"], 8, 6, P);
  if (open === 0) grid(["kwkwkwkw"], 7, 10, P);
  else {
    grid(["mwmwmwmw"], 7, 9, P);
    grid(["mmmmmmmm", "mmmmmmmm"].slice(0, open), 7, 10, P);
    grid([".wm..mw."], 7, 9 + open, P);
    const sw = t % 8 < 4 ? 0 : 1;
    const len = open === 2 ? 6 : 3;
    for (let j = 0; j < len; j++) rect(9 + (j > 3 ? sw : 0), 11 + j + open - 1, 4, 1, P.r);
    rect(10, 11 + open, 1, len - 2, P.R);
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
return scroll_mimic_8bit;
},
function(){
const street_cellist_8bit = (() => {
// Pixel Grove s4 6176-6200　#6183 街角のチェロ奏者　12fps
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
const P = { k: "#3c1c28", h: "#7c3c24", s: "#f8c49c", r: "#e0343c", n: "#44487c", d: "#2c2c50", w: "#c86428", W: "#f49c40", y: "#ffd040", e: "#8a5a38", x: "#e8ecf4" };
const art = [
  "...hhhh.....k...",
  "..hhhhhh...kWk..",
  "..hsksk.....k...",
  "..hssss....k....",
  "...rrrr...k.....",
  "..nrrnnn.k......",
  ".nnrnnnnks......",
  ".nnrnnwWWw......",
  ".snnnwWkkWw.....",
  "..nnnwWkkWw.....",
  ".eeeedwwwwd.....",
  ".e.dwWWkkWWwd...",
  ".e.dwWWkkWWwdd..",
  ".e.d.wwWWww..d..",
  ".e.kk..k....kk.."
];
return f => {
  const t = f % 24;
  const bx = [0, 1, 2, 2, 1, 0, -1, -1][(t / 3) | 0];
  grid(art, 3, 4, P);
  line(5 + bx, 15, 16 + bx, 14, "#8c5024");
  line(6 + bx, 14, 15 + bx, 13, P.x);
  px(5 + bx, 15, P.s); px(5 + bx, 14, P.s);
  for (const [x, y, lag] of [[18, 10, 0], [2, 8, 12]]) {
    const u = (t + lag) % 24;
    if (u < 18) grid([".y", ".y", "yy"], x - 1, y - (u / 3 | 0), P);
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
return street_cellist_8bit;
},
function(){
const shield_verified_pulse_8bit = (() => {
// Pixel Grove s4 6176-6200　#6184 認証済みの青い盾マーク　12fps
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
const P = { k: "#142458", l: "#54a8fc", b: "#2c70dc", d: "#1c489c", w: "#ffffff" };
const art = [
  ".......kk.......",
  ".....kkllkk.....",
  "...kklllbbbkk...",
  ".kklllbbbbbbbkk.",
  "klllbbbbbbbbbddk",
  "klbbbbbbbbbwwddk",
  "klbbbbbbbbwwwddk",
  "klbwwbbbbwwwdddk",
  "klbwwwbbwwwddddk",
  ".klbwwwwwwdddkk.",
  ".klbbwwwwdddddk.",
  "..klbbwwdddddk..",
  "...klbbbddddk...",
  "....klbbdddk....",
  ".....kkbdkk.....",
  ".......kk......."
];
return f => {
  const t = f % 36, s = t * 2 - 8;
  grid(art, 3, 3, P);
  for (let y = 4; y < 19; y++) {
    for (let x = 3; x < 19; x++) {
      const v = g[y * N + x], d = x + (y >> 1) - s;
      if (!v || d < 0 || d > 3 || v === col(P.k)) continue;
      px(x, y, v === col(P.w) ? "#d0ecff" : "#a8dcff");
    }
  }
  if (t > 26) spark(18, 4, t % 4 < 2 ? 1 : 0, "#48c0ff");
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
return shield_verified_pulse_8bit;
},
function(){
const capybara_yuzu_bath_8bit = (() => {
// Pixel Grove s4 6176-6200　#6185 ゆず風呂の丸いカピバラ　12fps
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
const P = { k: "#3c2018", f: "#a86c3c", l: "#cc9458", d: "#6c4028", y: "#ffd428", Y: "#fff478", g: "#48a040", c: "#80dce0", C: "#c8fcf4", w: "#c4843c", W: "#8c5430", m: "#70788c", p: "#e8786c" };
const art = [
  ".......yYg....",
  "......yYyy....",
  "..dd..yyyy..dd",
  "..dflllllllfd.",
  "...llllllllf..",
  "..fkkllllkkff.",
  "..ffllddddffff",
  "..pfldkddkdfpf",
  "...fffddddfff.",
  "CCCccfffffccCC",
  "wwwwwwwwwwwwww",
  "mmmmmmmmmmmmmm",
  ".wWwwWwwWwwWw.",
  "..mmmmmmmmmm.."
];
return f => {
  const t = f % 48;
  const bob = t % 24 < 12 ? 0 : 1;
  grid(art.slice(9), 4, 14, P);
  part(P.k, () => grid(art.slice(0, 9), 4, 5 + bob, P));
  if (bob) rect(9, 14, 6, 1, P.f);
  if (t >= 30 && t < 36 && t % 2 === 0) { px(17, 7 + bob, "."); rect(16, 6 + bob, 2, 1, P.d); rect(16, 7 + bob, 2, 1, ""); }
  for (const [x, lag] of [[2, 0], [20, 12]]) {
    const u = (t + lag) % 24;
    for (let k = 0; k < 3; k++) px(x + (((u + k * 3) / 4 | 0) % 2 ? 0 : -1), 12 - (u / 3 | 0) - k, "#a8cce4");
  }
  px(5, 14 + (t % 16 < 8), P.y); px(6, 14 + (t % 16 < 8), P.Y);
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
return capybara_yuzu_bath_8bit;
},
function(){
const melon_pan_crust_8bit = (() => {
// Pixel Grove s4 6176-6200　#6186 格子模様の焼きたてメロンパン　12fps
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
const P = { k: "#6c3010", d: "#b4641c", g: "#f0a830", l: "#ffd060", L: "#fff0a8", w: "#ffffff", b: "#e8c080", B: "#c08c4c" };
const art = [
  ".....kkkkkkkk.....",
  "...kkllldgggdkk...",
  "..klLldgggdggdgk..",
  ".klLdgLlgdglLgdgk.",
  ".kldlLlldlLllgdgk.",
  "kldLllgdLllggdllgk",
  "klllgdlLgggdlLlggk",
  "kggdlLlgdgdLllgddk",
  "kgdllllgdlllggdgdk",
  "kkddggddgggddgddkk",
  ".bbkkkkkkkkkkkkbb.",
  "..bbbbbbbbbbbbBB..",
  "...BBBBBBBBBBBB..."
];
return f => {
  const t = f % 36;
  grid(art, 2, 6, P);
  [[6, 9, 0], [14, 11, 12], [10, 13, 24]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 36;
    if (u < 8) spark(x, y, u < 2 || u > 5 ? 0 : 1, "#ffffff");
  });
  for (let i = 0; i < 2; i++) {
    const u = (t + i * 18) % 36, x = 8 + i * 6;
    for (let k = 0; k < 3 && u < 27; k++) px(x + (((u / 6 | 0) + k) % 2), 5 - (u / 9 | 0) - k + 1, "#b4a8c4");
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
return melon_pan_crust_8bit;
},
function(){
const cat_paw_stretch_8bit = (() => {
// Pixel Grove s4 6176-6200　#6187 ぱっと開く猫の肉球　12fps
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
const P = { k: "#6c3c38", c: "#ffeccc", s: "#e0b48c", p: "#f47c94", P: "#ffb4c0", w: "#ffffff" };
const closed = [
  "................",
  "................",
  "....kkk..kkk....",
  "...kcPckkcPck...",
  "...kPPpkkpPPk...",
  ".kkkpppccpppkkk.",
  "kcPckcccccckcPck",
  "kPPpkcccccckpPPk",
  "kpppcccPPcccpppk",
  ".kkccPppppPcckk.",
  "..kcPppppppPck..",
  "..kcpppccpppck..",
  "...kccccccccsk..",
  "....kcccccssk...",
  "....kkkkkkkkk..."
];
const open = [
  "....k......k....",
  "...kwk....kwk...",
  "..kcPck..kcPck..",
  "k.kPPpk..kpPPk.k",
  "wkkpppkcckpppkkw",
  "kPckcccccccckcPk",
  "kPPccccPPccccPPk",
  "kppccPppppPccppk",
  ".kkcPppppppPckk.",
  "..kcpppppppppk..",
  "..kcpppccpppck..",
  "...kccccccccsk..",
  "....kcccccssk...",
  "....kcsccscsk...",
  "....kkkkkkkkk..."
];
return f => {
  const t = f % 36;
  const spread = t >= 10 && t < 27;
  grid(spread ? open : closed, 3, 4 + (t >= 6 && t < 10 ? 1 : 0), P);
  if (spread && t % 8 < 4) { px(2, 3, "#ff9cac"); px(19, 3, "#ffc450"); }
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
return cat_paw_stretch_8bit;
},
function(){
const medical_otoscope_stand_8bit = (() => {
// Pixel Grove s4 6176-6200　#6188 診察台の耳鼻ライト　12fps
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
const P = { k: "#3c405c", w: "#eef2fc", s: "#b0bcd8", d: "#7884a8", b: "#48a0d8", y: "#ffd848", Y: "#fff6b0" };
const art = [
  "......ssss......",
  ".....ss..ss.....",
  "....bs....sb....",
  "....s......s....",
  "....w....wwwww..",
  "....w...wwwwssd.",
  "....s..ssssssddd",
  "....s..kkkkkkkk.",
  "...bbb..........",
  "....w...........",
  "....w...........",
  "....s...........",
  "..wwsss.........",
  ".sssssdd........",
  "..k.k.k........."
];
return f => {
  const t = f % 24, bright = t % 12 < 6;
  part(P.k, () => grid(art, 2, 3, P));
  rect(10, 10, 6, 1, bright ? P.w : P.Y);
  px(9, 10, P.y); px(16, 10, P.y);
  const d = (t / 3 | 0) % 4;
  for (const [x, dx] of [[10, -1], [13, 0], [16, 1]]) {
    for (let k = 0; k < (bright ? 5 : 3); k++) px(x + (dx * (k + 1) >> 1), 12 + k, (k + 4 - d) % 4 ? P.y : P.Y);
  }
  if (bright) spark(19, 16, 1, P.y);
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
return medical_otoscope_stand_8bit;
},
function(){
const smart_air_monitor_8bit = (() => {
// Pixel Grove s4 6176-6200　#6189 空気質モニター家電　12fps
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
const P = { k: "#4c5470", w: "#ffffff", s: "#d4dcf0", d: "#98a4c4", n: "#1c2438", t: "#30d8b4", T: "#b0fce8", g: "#58f08c", y: "#ffd848" };
const art = [
  "...kkkkkkkkkk...",
  ".kkwwwwwwwwwskk.",
  "kwwwwwwwwwwwwsdk",
  "kwnnnnnnnnnnnsdk",
  "kwnnnnnnnnnnnsdk",
  "kwnnnnnnnnnnnsdk",
  "kwnnnnnnnnnnnsdk",
  "kwnnnnnnnnnnnsdk",
  "kwnnnnnnnnnnnsdk",
  "kswwwwwwwwwwssdk",
  "kswgwgwwywwwssdk",
  "kdssssssssssssdk",
  ".kkkkkkkkkkkkkk.",
  "..kk........kk.."
];
return f => {
  const t = f % 24;
  grid(art, 3, 6, P);
  const bright = t % 12 < 6;
  grid(["..tttttt..", "tTTTTTTTTt", "..tttttt.."], 6, 3, { t: bright ? P.t : "#189484", T: bright ? P.T : P.t });
  if (bright) { px(4, 3, P.t); px(17, 3, P.t); px(5, 2, P.t); px(16, 2, P.t); }
  const wave = [0, -1, -2, -2, -1, 0, 1, 2];
  for (let i = 0; i < 11; i++) {
    const y = 12 + wave[(i + 24 - (t / 3 | 0)) % 8];
    px(5 + i, y, P.g);
    px(5 + i, y + 1, "#1c8c64");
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
return smart_air_monitor_8bit;
},
function(){
const bottle_cap_flick_8bit = (() => {
// Pixel Grove s4 6176-6200　#6190 ふた弾きサッカー遊び　12fps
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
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
const P = { k: "#3c2418", w: "#8a5430", g: "#34985c", G: "#4cbc70", l: "#d0f0d8", B: "#2868d0", b: "#54a0fc", R: "#c02c38", r: "#f45c58", p: "#ffffff", q: "#c0bcd4", n: "#e8f0f8", s: "#f8c49c" };
return f => {
  const t = f % 36;
  rect(1, 6, 20, 13, P.w);
  rect(2, 7, 18, 11, P.g);
  rect(2, 12, 18, 6, P.G);
  rect(10, 7, 1, 11, P.l);
  rect(1, 19, 20, 1, P.k);
  rect(17, 8, 3, 8, (x, y) => ((x + y) % 2 ? "#54687c" : P.n));
  rect(16, 8, 1, 8, "#ffffff");
  const blue = t < 4 ? 4 : t < 6 ? 3 : t < 9 ? 3 + (t - 5) * 2 : t < 28 ? 8 : Math.round(8 - ease(t, 28, 34) * 4);
  const bx = t < 9 ? 11 : t < 20 ? Math.round(11 + ease(t, 9, 20) * 7) : t < 28 ? 18 : 11;
  const hop = t >= 9 && t < 17 ? Math.round(Math.sin((t - 9) / 8 * Math.PI) * 2) : 0;
  const red = t >= 11 && t < 26 ? -1 : 0;
  const cap = (x, y, a, b) => {
    grid([".aaa.", "abbba", "abbba", ".aaa."], x - 2, y, { a, b });
    px(x - 2, y + 3, P.k); px(x + 2, y + 3, P.k); px(x, y + 4, P.k); px(x - 1, y + 1, "#ffffff");
  };
  cap(14, 7 + red, P.R, P.r);
  if (t < 28 || t > 31) grid(["pp", "pq"], bx, 13 - hop, P);
  cap(blue, 12, P.B, P.b);
  if (t >= 3 && t < 7) grid(["..s", ".ss", "ss."], blue - 3, 15, P);
  if (t >= 9 && t < 12) spark(10, 11, 1, "#fff060");
  if (t >= 20 && t < 28) { spark(14, 3, t % 4 < 2 ? 1 : 0, "#ffb820"); spark(19, 4, t % 4 < 2 ? 0 : 1, "#f45c58"); spark(9, 4, t % 4 < 2 ? 0 : 1, "#48a0f8"); }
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
return bottle_cap_flick_8bit;
}
]);
