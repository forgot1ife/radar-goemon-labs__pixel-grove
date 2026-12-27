window.pixelBatch("6101-16bit",[
function(){
const midi_pad_grid_16bit = (() => {
// Pixel Grove s1 6101-6125　#6101 光るMIDIパッド盤　12fps
const N = 68;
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}

const paint = (() => {
  const hue = ["#ff5c7a", "#ff9c32", "#ffe14d", "#58e07a", "#39d5ff", "#6f7bff", "#c56bff"];
  const tip = ["#ffb0bd", "#ffd59a", "#fff6b0", "#b8ffc6", "#b5f1ff", "#c3c8ff", "#e9c2ff"];
  const base = bake(() => {
    part(K, () => {
      rect(9, 9, 50, 49, "#2e2b45");
      rect(9, 58, 50, 4, "#171524");
      rect(10, 9, 48, 1, "#6a668c");
      rect(9, 10, 1, 47, "#4d496c");
      rect(58, 10, 1, 48, "#211f33");
    });
    rect(9, 57, 50, 1, "#4d496c");
    for (const [x, y] of [[11, 11], [56, 11], [11, 55], [56, 55]]) px(x, y, "#9d9abc");
  });
  return f => {
    stamp(base);
    const t = (f + 5) % 32, half = t < 16, age = t % 16;
    const ox = half ? 1 : 2, oy = half ? 2 : 1;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const x = 13 + i * 11, y = 13 + j * 11;
        const d = Math.hypot(i - ox, j - oy), w = age * 0.3;
        const lit = age < 13 && Math.abs(d - w) < 0.7;
        const after = !lit && age < 15 && d < w && w - d < 1.4;
        const h = (Math.round(d * 2) + (half ? 0 : 3)) % 7;
        const s = lit && Math.abs(d - w) < 0.35 ? 1 : 0;
        rect(x - 1, y - 1, 11, 11, "#1c1a2d");
        rect(x, y + s, 9, 9 - s, lit ? hue[h] : after ? mix("#6a6893", hue[h], 0.5) : "#6a6893");
        rect(x + 1, y + s, 7, 1, lit ? tip[h] : "#a3a1c9");
        rect(x, y + 1 + s, 1, 7 - s, lit ? tip[h] : "#8785b0");
        rect(x + 1, y + 8, 8, 1, lit ? mix(hue[h], "#3b2a55", 0.5) : "#4b4970");
        if (lit) rect(x + 2, y + 2 + s, 3, 2, "#ffffff");
        else px(x + 2, y + 2, "#c8c6e8");
        for (const [a, b] of [[0, 0], [8, 0], [0, 8], [8, 8]]) px(x + a, y + b, "#1c1a2d");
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
return midi_pad_grid_16bit;
},
function(){
const water_refill_station_16bit = (() => {
// Pixel Grove s1 6101-6125　#6102 マイボトル給水スタンド　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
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
  const steel = ["#eef7ff", "#cfdeec", "#aabcd1", "#8799b4", "#687a9a"];
  const base = bake(() => {
    part(K, () => {
      oval(34, 14, 15, 7, bands(34, 15, steel));
      rect(19, 14, 31, 45, bands(34, 15, steel));
      rect(16, 58, 37, 4, bands(34, 18, ["#8799b4", "#687a9a", "#4c5c7c"]));
    });
    rect(19, 15, 31, 6, bands(34, 15, ["#b9fbff", "#5fdcee", "#2fb0d0", "#2186ab"]));
    rect(19, 21, 31, 1, "#1d5f86");
    poly([[34, 8], [38, 13], [37, 15], [31, 15], [30, 13]], "#1c8fc0");
    px(32, 13, "#d9fbff");
    rect(23, 24, 23, 33, "#1d2b47");
    rect(24, 24, 21, 1, "#101a30");
    rect(24, 25, 2, 31, "#2b3f63");
    rect(43, 25, 2, 31, "#152039");
    rect(30, 24, 9, 4, "#c4d3e4");
    rect(32, 28, 5, 2, "#8799b4");
    rect(23, 55, 23, 3, "#90a3be");
    for (let x = 25; x < 45; x += 3) rect(x, 55, 1, 2, "#3a4a68");
  });
  return f => {
    stamp(base);
    const t = f % 24;
    part("#2b4c74", () => {
      rect(31, 37, 7, 4, "#cfeeff");
      poly([[31, 40], [38, 40], [42, 44], [42, 54], [27, 54], [27, 44]], "#cfeeff");
    });
    const lv = 46 + Math.round(Math.sin(t * TAU / 24));
    rect(28, lv, 14, 54 - lv, bands(35, 7, ["#8fe6ff", "#45c4ee", "#2a9fd4", "#1f7fb6"]));
    for (let x = 28; x < 42; x++) px(x, lv + Math.round(Math.sin(x * 0.9 + t * TAU / 8)), "#e6fcff");
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      px(31 + k * 3 + Math.round(Math.sin(p * 9)), 52 - p * (52 - lv), "#dffaff");
    }
    rect(29, 43, 2, 8, "#f4fdff");
    px(40, 45, "#f4fdff");
    for (let y = 30; y < lv; y++) {
      const s = (y - t * 2 + 96) % 6;
      px(33, y, s < 3 ? "#e6fcff" : "#7ad8f7");
      px(34, y, s < 2 ? "#ffffff" : "#45c4ee");
      px(35, y, s < 4 ? "#7ad8f7" : "#2a9fd4");
    }
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 6) % 12) / 12, side = k % 2 ? 1 : -1;
      const x = 34 + side * (3 + p * 7), y = lv - 3 - 14 * p + 16 * p * p;
      px(x, y, "#dffaff");
      if (p < 0.5) px(x, y + 1, "#5ccdf0");
    }
    const q = t % 12;
    spark(44, 31, q < 6 ? 1 + (q > 1 && q < 4) : 0, "#bfefff", "#ffffff");
    if (t > 11 && t < 20) spark(25, 47, t > 13 && t < 18 ? 2 : 1, "#bfefff", "#ffffff");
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
return water_refill_station_16bit;
},
function(){
const bioluminescent_bay_16bit = (() => {
// Pixel Grove s1 6101-6125　#6103 青く光る夜の入り江　12fps
const N = 68;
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
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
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
  const inside = (x, y) => {
    const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 13 - y, y - 55);
    return dx * dx + dy * dy <= 28;
  };
  const stars = [[12, 13, 0], [19, 10, 9], [27, 17, 17], [33, 11, 4], [42, 15, 23], [55, 21, 13], [15, 23, 27], [37, 22, 30], [23, 27, 7], [59, 14, 19]];
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    part(K, () => {
      for (let y = 8; y < 61; y++) {
        for (let x = 6; x < 62; x++) {
          if (!inside(x, y)) continue;
          let c;
          const shore = 47 - (x - 34) * 0.18 + 2.4 * Math.sin(x * 0.17 + 1) + 3 * Math.sin(ph) * (0.75 + 0.25 * Math.sin(x * 0.11));
          if (y < 32) c = pick(["#0b0b26", "#111440", "#1a2058", "#27306e"], (y - 8) / 24 * 4 + (bay(x, y) - 0.5));
          else if (y < shore) {
            c = pick(["#22305f", "#173055", "#102848", "#0e2140"], (y - 32) / 20 * 4 + (bay(x, y) - 0.5));
            const s = Math.sin(y * 1.1 - ph * 2 + Math.sin(x * 0.23) * 2);
            if (s > 0.9 && Math.sin(x * 0.31 + y * 0.7) > 0.1) c = "#2e5a86";
            const w2 = 39 + Math.sin(x * 0.25) * 1.5 + ((t % 16) / 16) * 5;
            if (Math.abs(y - w2) < 0.8 && Math.sin(x * 0.29 + 2) > -0.3) c = bay(x, y) < 0.7 ? "#2ad9e8" : "#8ff8ff";
            const d = shore - y;
            if (d < 1.2) c = "#f0ffff";
            else if (d < 2.6) c = "#5ff5ff";
            else if (d < 4.4) c = bay(x, y) < 0.6 ? "#16b6d6" : "#5ff5ff";
            else if (d < 7 && bay(x, y) < (7 - d) / 4) c = "#1479a6";
          } else {
            const d = y - shore;
            c = pick(["#2b2444", "#352c50", "#40355c"], d / 9 * 3 + (bay(x, y) - 0.5));
            if (d < 1.5) c = "#27d3ea";
            else if (d < 4 && Math.sin(x * 2.3 + y * 1.7) > 0.72) c = Math.sin(ph + x) > 0 ? "#6ff0ff" : "#1f8fb4";
          }
          px(x, y, c);
        }
      }
    });
    for (let x = 6; x < 62; x++) if (inside(x, 32)) px(x, 32 - (x > 44 && x < 62 ? Math.round(4 * Math.sin((x - 44) / 18 * Math.PI)) : 0), x > 44 ? "#0b0b1f" : "#39437e");
    poly([[45, 32], [50, 29], [55, 28], [61, 30], [61, 33], [45, 33]], "#0d0d24");
    for (const [x, y, lag] of stars) {
      const s = (t + lag) % 32;
      if (s < 3) spark(x, y, 1, "#9fb2ff", "#ffffff");
      else px(x, y, s < 20 ? "#e8edff" : "#8490d0");
    }
    oval(50, 16, 4, 4, "#fff4cf");
    oval(48, 14, 4, 4, "#111440");
    for (const [x0, lag] of [[17, 0], [29, 11], [44, 21], [53, 5]]) {
      const p = ((t + lag) % 32) / 14;
      if (p >= 1) continue;
      const sy = 47 - (x0 - 34) * 0.18;
      for (let k = -1; k <= 1; k++) {
        px(x0 + k * (1 + p * 5), sy - 3 - 9 * Math.sin(p * Math.PI) + Math.abs(k) * 3, p < 0.5 ? "#eaffff" : "#48e4f4");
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
return bioluminescent_bay_16bit;
},
function(){
const crystal_bridge_16bit = (() => {
// Pixel Grove s1 6101-6125　#6104 透き通る水晶の架け橋　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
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

const paint = (() => {
  const V = ["#e6d2ff", "#b58cf2", "#8a5cd0", "#5a3a9c"], A = ["#d6fdff", "#7fe4f0", "#3fb4d4", "#24739f"];
  const P = (a, r) => [34 + r * Math.cos(a), 52 + r * 0.92 * Math.sin(a)];
  const a0 = Math.PI * 1.07, a1 = Math.PI * 1.93, seg = (a1 - a0) / 7;
  const crystal = (x, y, w, h, c) => part(K, () => {
    poly([[x - w, y], [x - w, y - h + w], [x, y - h - 1], [x, y]], c[1]);
    poly([[x, y], [x, y - h - 1], [x + w, y - h + w], [x + w, y]], c[2]);
    line(x - w + 1, y - 1, x - w + 1, y - h + w, c[0]);
  });
  const base = bake(() => {
    for (let k = 0; k < 8; k++) {
      const [x, y] = P(a0 + seg * k, 27);
      if (k > 0 && k < 7) crystal(x, y - 1, 2, k % 2 ? 8 : 6, k % 2 ? A : V);
    }
    for (let k = 0; k < 7; k++) {
      const c = k % 2 ? A : V, a = a0 + seg * k, b = a + seg;
      part(K, () => {
        poly([P(a, 29), P((a + b) / 2, 30), P(b, 29), P(b, 21), P(a, 21)], c[2]);
        poly([P(a, 29), P((a + b) / 2, 30), P(b, 29), P(a, 22)], c[1]);
        line(...P(a, 28), ...P((a + b) / 2, 29), c[0]);
        line(...P(a, 28), ...P(b, 22), c[0]);
        poly([P(a + seg * 0.2, 21), P((a + b) / 2, 17), P(b - seg * 0.2, 21)], c[3]);
      });
    }
    crystal(10, 58, 3, 17, V);
    crystal(58, 58, 3, 17, A);
    crystal(15, 58, 2, 9, A);
    crystal(53, 58, 2, 9, V);
    crystal(6, 58, 1, 8, A);
    crystal(62, 58, 1, 8, V);
  });
  return f => {
    stamp(base);
    const t = f % 32, pos = -0.12 + (t / 32) * 1.3;
    for (let i = -7; i <= 0; i++) {
      const u = pos + i * 0.018;
      if (u < 0 || u > 1) continue;
      const a = a0 + (a1 - a0) * u;
      const [x, y] = P(a, 25);
      rect(x - 1, y - 1, 2, i === 0 ? 3 : 2, i > -3 ? "#ffffff" : "#c9f7ff");
      if (i === 0) spark(x, y, 4, "#d9fbff", "#ffffff");
    }
    for (const [x, y, lag] of [[10, 43, 0], [58, 46, 16], [34, 20, 24], [20, 31, 8]]) {
      const s = (t + lag) % 32;
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 1 : s < 3 || s > 4 ? 2 : 3, "#f3e8ff", "#ffffff");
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
return crystal_bridge_16bit;
},
function(){
const pleated_hakama_skirt_16bit = (() => {
// Pixel Grove s1 6101-6125　#6105 行灯袴の和装スカート　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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

const paint = (() => {
  const top = i => 22 + i * 4, bot = i => 9 + i * 8.33;
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const wave = i => 1.7 * Math.sin(i * 1.45 - ph);
    part(K, () => {
      for (let i = 0; i < 6; i++) {
        const a = [top(i), 18], b = [top(i + 1), 18];
        const c = [bot(i + 1) + wave(i + 1) * 0.5, 57 + wave(i + 1)], d = [bot(i) + wave(i) * 0.5, 57 + wave(i)];
        const mid = [(c[0] + d[0]) / 2 + 1, (c[1] + d[1]) / 2 + 2];
        poly([a, b, c, mid, d], "#323d80");
        poly([a, [a[0] + 1.6, 18], [d[0] + 3, d[1]], d], "#4a58a8");
        poly([[b[0] - 1.2, 18], b, c, [c[0] - 3, c[1]]], "#232a5c");
        line(a[0], 26, d[0], d[1] - 1, "#151a3e");
        line(d[0] + 1, d[1] - 1, mid[0], mid[1] - 2, "#5968b8");
      }
      line(34, 36, 34 + wave(3) * 0.5, 59, "#151a3e", 2);
    });
    part(K, () => {
      rect(21, 13, 27, 6, "#4a58a8");
      rect(21, 13, 27, 1, "#7484d0");
      rect(21, 18, 27, 1, "#2b346e");
      for (let x = 23; x < 47; x += 3) px(x, 16, "#e8c878");
    });
    const sw = Math.sin(ph) * 3;
    part(K, () => {
      poly([[32, 18], [35, 18], [31 + sw, 36], [28 + sw * 1.2, 38], [27 + sw, 35]], "#5d6dbc");
      poly([[34, 18], [37, 18], [42 + sw, 33], [40 + sw * 1.2, 35], [38 + sw, 34]], "#4a58a8");
      line(33, 20, 29 + sw, 34, "#8b9be0");
    });
    part(K, () => {
      poly([[33, 16], [25, 12 - Math.sin(ph) * 1.5], [24, 19 - Math.sin(ph)], [33, 19]], "#6b7bc8");
      poly([[35, 16], [43, 12 + Math.sin(ph) * 1.5], [44, 19 + Math.sin(ph)], [35, 19]], "#5968b8");
      rect(32, 15, 5, 5, "#8b9be0");
      line(26, 14 - Math.sin(ph), 31, 16, "#a9b8f0");
    });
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
return pleated_hakama_skirt_16bit;
},
function(){
const chamomile_honey_cup_16bit = (() => {
// Pixel Grove s1 6101-6125　#6106 カモミール蜂蜜茶　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
}
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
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
  const base = bake(() => {
    part(K, () => oval(31, 56, 23, 6, grad(10, 50, 52, 62, ["#ffffff", "#dceafb", "#aac0e0", "#8ba0c6"])));
    oval(31, 55, 15, 3, "#8ba0c6");
    part("#44587e", () => {
      arc(48, 41, 9, 9, -1.35, 1.45, "#d5ecff", 3);
    });
    part("#44587e", () => {
      poly([[13, 33], [50, 33], [47, 47], [42, 54], [21, 54], [16, 47]], "#cfe8ff");
      oval(31.5, 53, 11, 3, "#cfe8ff");
      oval(31.5, 33, 18.5, 6, "#eef8ff");
    });
    poly([[16, 36], [47, 36], [45, 47], [41, 52], [22, 52], [18, 47]], bands(31.5, 16, ["#ffd35c", "#ffb52c", "#f29a18", "#d4780c"]));
    oval(31.5, 51, 9, 2, "#c96f0a");
    oval(31.5, 34, 16, 4.6, "#ffcb45");
    oval(31.5, 35, 13, 3.2, "#ffe27a");
    rect(17, 38, 2, 9, "#fff7d8");
    rect(17, 49, 2, 2, "#fff7d8");
    line(45, 39, 43, 48, "#ffe9a8");
  });
  return f => {
    stamp(base);
    const t = f % 32, rot = t * TAU / 32 / 8 * 1;
    part("#a8741c", () => {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + t * TAU / 32 / 4 * 1;
        oval(31 + Math.cos(a) * 5.5, 34 + Math.sin(a) * 2.6, 2.4, 1.2, Math.sin(a) < 0 ? "#e9eefc" : "#ffffff");
      }
    });
    oval(31, 33, 2.6, 1.6, "#f0a010");
    px(30, 32, "#fff08a");
    px(32, 33, "#c97a08");
    for (const [x0, lag, h] of [[25, 0, 22], [37, 16, 19]]) {
      for (let j = 0; j < h; j++) {
        const p = j / h, x = x0 + Math.sin(p * 7 - t * TAU / 16 + lag) * (1 + p * 3);
        const c = p > 0.8 ? mix(null, "#ffffff", 0.5) : "#ffffff";
        px(x, 26 - j, c);
        if (p > 0.15 && p < 0.7) px(x + 1, 26 - j, "#c3d3f0");
      }
    }
    if (t < 8) spark(46, 27, t < 2 || t > 5 ? 1 : 2, "#ffe9a8", "#ffffff");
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
return chamomile_honey_cup_16bit;
},
function(){
const wind_up_chattering_teeth_16bit = (() => {
// Pixel Grove s1 6101-6125　#6107 ぜんまいカタカタロボット犬　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}

const paint = (() => {
  const tin = ["#1d3f7c", "#2b65b4", "#4694e4", "#78c0fa", "#c2e6ff"];
  return f => {
    const t = f % 24;
    const hop = Math.abs(Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 4), step = Math.round(Math.sin(t * TAU / 12) * 2);
    for (const [x, s] of [[24, -step], [42, step]]) {
      part(K, () => { rect(x + s + 2, 49 + dy, 5, 8 - Math.round(hop), tin[0]); oval(x + s + 5, 56 + dy * 0.6, 3.5, 2, tin[0]); });
    }
    const wag = Math.sin(t * TAU / 8);
    part(K, () => {
      line(17, 39 + dy, 11 + wag * 2, 29 + dy + Math.abs(wag) * 2, tin[2], 4);
      oval(11 + wag * 2, 28 + dy + Math.abs(wag) * 2, 2.5, 2.5, "#f6c64a");
    });
    const kw = Math.cos(t * TAU / 8);
    part(K, () => {
      rect(27, 24 + dy, 3, 8, "#c99a2e");
      for (const s of [-1, 1]) {
        const cx = 28 + s * kw * 5.5;
        oval(cx, 21 + dy, Math.max(1, Math.abs(kw) * 4.5), 4, "#f6c64a");
        oval(cx, 21 + dy, Math.max(0, Math.abs(kw) * 1.6), 1.4, "#8a5a14");
      }
      px(28, 20 + dy, "#fff3b0");
    });
    part(K, () => oval(31, 41 + dy, 16, 12, ball(31, 41 + dy, 17, 13, tin)));
    for (const [x, s] of [[19, step], [36, -step]]) {
      part(K, () => { rect(x + s, 49 + dy, 6, 8 - Math.round(hop), tin[2]); oval(x + s + 3, 56 + dy * 0.6, 4, 2.4, tin[3]); });
    }
    arc(31, 41 + dy, 9, 11, -1.5, 1.6, tin[1]);
    for (const [x, y] of [[21, 38], [24, 48], [39, 49], [40, 35]]) px(x, y + dy, "#e8f6ff");
    part(K, () => oval(46, 30 + dy, 12, 11, ball(46, 30 + dy, 13, 12, tin)));
    part(K, () => {
      oval(55, 34 + dy, 6, 4.5, ball(55, 34 + dy, 7, 6, ["#8ba0c6", "#c4d4ee", "#eef4ff", "#ffffff"]));
    });
    oval(59, 32 + dy, 2, 1.6, "#251728");
    px(58, 31 + dy, "#8b88a8");
    line(52, 37 + dy, 56, 37 + dy, "#44405c");
    if (t % 12 < 6) rect(53, 38 + dy, 3, 2, "#ff7a8a");
    part(K, () => {
      poly([[37, 21 + dy], [43, 20 + dy], [42, 32 + dy + wag], [38, 36 + dy + wag], [35, 32 + dy + wag]], tin[1]);
      line(38, 23 + dy, 37, 31 + dy + wag, tin[2]);
    });
    oval(50, 27 + dy, 2.4, 3, "#251728");
    rect(49, 25 + dy, 2, 2, "#ffffff");
    oval(48, 34 + dy, 2, 1, "#ff9aa8");
    if (t < 4 || (t >= 12 && t < 16)) {
      line(12, 58, 16, 58, "#8ba0c6");
      line(52, 59, 57, 59, "#8ba0c6");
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
return wind_up_chattering_teeth_16bit;
},
function(){
const bmx_flatland_spin_16bit = (() => {
// Pixel Grove s1 6101-6125　#6108 BMXの片輪スピン技　12fps
const N = 68;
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
    const t = f % 24, a = t * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const X = v => 34 + v * c;
    const tyre = (x, y, rx, r, front) => {
      part(K, () => arc(x, y, rx, r, 0, TAU, "#3b3550", 3));
      if (rx > 2) {
        arc(x, y, rx - 2, r - 2, 0, TAU, "#c9d3ea");
        for (let k = 0; k < 4; k++) {
          const b = k * TAU / 8 + a * 3;
          line(x - Math.cos(b) * (rx - 3), y - Math.sin(b) * (r - 3), x + Math.cos(b) * (rx - 3), y + Math.sin(b) * (r - 3), "#8b93b4");
        }
      } else line(x, y - r + 2, x, y + r - 2, "#6a6488");
      oval(x, y, 1, 1, "#ffd24a");
    };
    const rear = () => {
      tyre(X(-19), 48, Math.max(1, 9 * Math.abs(c)), 9, false);
      part(K, () => {
        trail([[X(-19), 48], [X(-9), 36], [X(-1), 38], [X(-7), 49], [X(-19), 48]], "#f4442e", 2);
        line(X(-7), 49, X(-10), 34, "#f4442e", 2);
        line(X(-12), 33, X(-6), 33, "#3b3550", 2);
        oval(X(-7), 49, 2, 2, "#c9d3ea");
      });
    };
    arc(34, 59, 22, 3.5, a + 0.5, a + 2.4, "#8ba6d8");
    arc(34, 59, 22, 3.5, a + 3.6, a + 5.5, "#8ba6d8");
    if (s <= 0) rear();
    tyre(34, 48, 3 + 8 * Math.abs(c), 11, true);
    part(K, () => {
      line(34, 48, X(3), 34, "#ff6a3c", 2);
      line(X(3), 34, X(2), 30, "#c9d3ea", 2);
      line(X(-2), 29, X(7), 29, "#c9d3ea", 2);
      line(X(-1), 38, X(3), 34, "#f4442e", 2);
    });
    if (s > 0) rear();
    const d = c >= 0 ? 1 : -1, lean = Math.round(Math.sin(a * 2));
    const hx = 34 - 3 * c + lean, hy = 13;
    part(K, () => {
      trail([[34 - 3 * c, 31], [34 - 7 * c, 38], [34 - 2 * c, 47]], "#34478c", 4);
      trail([[34 - 1 * c, 31], [34 + 5 * c, 38], [34 + 3 * c, 46]], "#4a62b4", 4);
      rect(34 - 2 * c - 2, 47, 5, 2, "#f2f2ff");
      rect(34 + 3 * c - 2, 46, 5, 2, "#f2f2ff");
    });
    part(K, () => {
      line(34 - 3 * c, 30, hx, 21, "#ffd03a", 7);
      line(34 - 3 * c - d * 2, 29, hx - d * 2, 22, "#e09a12", 2);
      trail([[hx + d, 21], [34 + 3 * c, 26], [X(6), 29]], "#ffd03a", 3);
      oval(X(6), 29, 1.4, 1.4, "#f6bd97");
    });
    part(K, () => {
      oval(hx + d, hy + 1, 5, 5, "#f6bd97");
      oval(hx + d * 0.3, hy - 2, 6, 3.6, "#e8364a");
      rect(hx + d * 3 - (d < 0 ? 4 : 0), hy - 1, 5, 2, "#b81f3c");
      px(hx - 2, hy - 4, "#ff9aa0");
    });
    px(hx + d * 3, hy + 2, K);
    if (t % 8 < 4) spark(X(t < 12 ? 9 : -23), 56, t % 8 === 1 || t % 8 === 2 ? 2 : 1, "#fff2a8", "#ffffff");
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
return bmx_flatland_spin_16bit;
},
function(){
const wooden_nutcracker_ornament_16bit = (() => {
// Pixel Grove s1 6101-6125　#6109 ミニくるみ割り飾り　12fps
const N = 68;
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

const paint = (() => {
  const red = ["#ff6a5c", "#e63244", "#b81f3c", "#841636"], gold = ["#fff3a0", "#ffd03a", "#e09a12", "#9c6208"];
  return f => {
    const t = f % 24;
    const open = Math.round(2 - 2 * Math.cos(t * TAU / 12));
    part(K, () => { arc(34, 6, 3, 3, 0, TAU, gold[1], 2); });
    line(34, 9, 34, 12, gold[2]);
    part(K, () => {
      line(45, 42 - open, 52, 31 + open * 2, "#c98a45", 3);
      oval(52, 30 + open * 2, 2.4, 2.4, "#f0c27a");
    });
    part(K, () => {
      rect(25, 14, 19, 11, "#3a3150");
      rect(27, 14, 3, 11, "#5a5078");
      rect(25, 13, 19, 1, "#2a2240");
      rect(25, 22, 19, 3, gold[1]);
      oval(34, 16, 3, 3, gold[2]);
      px(33, 15, gold[0]);
      oval(34, 11, 2.5, 2.5, red[1]);
    });
    part(K, () => {
      rect(23, 38, 5, 13, red[2]);
      rect(41, 38, 5, 13, red[3]);
      oval(25, 52, 2.4, 2.4, "#f6bd97");
      oval(43, 52, 2.4, 2.4, "#d9996f");
    });
    part(K, () => {
      rect(28, 38, 13, 13, red[1]);
      rect(28, 38, 3, 13, red[0]);
      rect(38, 38, 3, 13, red[2]);
      for (let y = 40; y < 48; y += 3) {
        rect(31, y, 7, 1, gold[2]);
        px(34, y, gold[0]);
      }
      rect(28, 48, 13, 3, "#3a3150");
      rect(32, 48, 5, 3, gold[1]);
    });
    for (const x of [27, 42]) part(K, () => { oval(x, 39, 4, 2.4, gold[1]); px(x - 1, 38, gold[0]); line(x - 3, 41, x + 3, 41, gold[2]); });
    part(K, () => {
      rect(29, 51, 5, 8, "#3f57a8");
      rect(35, 51, 5, 8, "#2d3f80");
      rect(27, 58, 8, 4, "#2a2240");
      rect(35, 58, 8, 4, "#2a2240");
      rect(28, 58, 3, 1, "#6a5c90");
    });
    part(K, () => {
      rect(26, 25, 17, 8, "#f6bd97");
      rect(26, 25, 3, 8, "#ffd9bc");
      rect(40, 25, 3, 8, "#d9996f");
    });
    rect(30, 27, 2, 2, K);
    rect(37, 27, 2, 2, K);
    px(30, 27, "#ffffff");
    px(37, 27, "#ffffff");
    rect(34, 28, 2, 3, "#e8826a");
    oval(29, 30, 1.6, 1, "#ff7a7a");
    oval(40, 30, 1.6, 1, "#ff7a7a");
    rect(30, 33, 10, open + 1, "#501a2c");
    part(K, () => {
      rect(28, 34 + open, 13, 5, "#f6bd97");
      rect(28, 36 + open, 13, 3, "#f2f2ff");
      rect(30, 39 + open, 9, 1, "#c8cce8");
    });
    rect(31, 33, 8, 1, "#ffffff");
    part(K, () => {
      line(33, 31, 27, 33, "#f2f2ff", 2);
      line(36, 31, 42, 33, "#f2f2ff", 2);
    });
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
return wooden_nutcracker_ornament_16bit;
},
function(){
const wooden_frog_guiro_16bit = (() => {
// Pixel Grove s1 6101-6125　#6110 鳴く木彫りカエルギロ　12fps
const N = 68;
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
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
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
  const wood = ["#5e2f17", "#8a4a22", "#b56f30", "#d89a4c", "#f4c983"];
  const base = bake(() => {
    part(K, () => {
      for (let k = 0; k < 6; k++) {
        const x = 31 + k * 4.4, u = (x + 1.5 - 36) / 24, y = 45 - 13 * Math.sqrt(1 - u * u);
        poly([[x - 1, y + 4], [x + 1, y - 4], [x + 3, y - 3], [x + 4, y + 5]], wood[4 - (k % 2)]);
        line(x + 3, y - 3, x + 4, y + 2, wood[1]);
      }
    });
    part(K, () => oval(26, 30, 6, 7, ball(26, 30, 7, 8, wood)));
    part(K, () => {
      oval(34, 45, 24, 13, ball(34, 43, 27, 17, wood));
      rect(10, 55, 49, 4, "");
    });
    part(K, () => oval(16, 32, 7.5, 7.5, ball(16, 32, 8.5, 8.5, wood)));
    for (const [x, y, r] of [[15, 32, 4.4], [27, 30, 3.2]]) {
      part(wood[0], () => oval(x, y, r, r, "#fff6dc"));
      oval(x - 1, y, r * 0.55, r * 0.7, K);
      px(x - 2, y - 2, "#ffffff");
    }
    trail([[11, 45], [17, 48], [25, 49], [32, 46]], wood[0], 2);
    trail([[13, 48], [20, 51], [28, 50]], wood[4]);
    px(11, 40, wood[0]);
    px(16, 41, wood[0]);
    oval(33, 43, 3, 2, "#e8825c");
    part(K, () => {
      oval(47, 50, 11, 7, ball(47, 49, 12, 9, wood));
      oval(43, 57, 9, 2.6, wood[3]);
    });
    arc(47, 51, 8, 6, 3.4, 5.6, wood[0]);
    part(K, () => oval(20, 56, 7, 2.8, wood[3]));
    for (const x of [15, 19, 39, 43]) line(x, 56, x, 58, wood[0]);
  });
  return f => {
    const t = f % 24;
    const u = (1 - Math.cos(t * TAU / 12)) / 2;
    const x = 34 + u * 20, v = (x - 36) / 24;
    const y = 43 - 13 * Math.sqrt(1 - v * v) - (t % 3 === 0 ? 3 : 2);
    stamp(base);
    part(K, () => {
      line(x, y, x + 7, y - 17, "#e8bc74", 4);
      line(x, y - 2, x + 6, y - 17, "#ffe0a0");
      oval(x + 7, y - 18, 2.6, 2.6, "#b8702c");
    });
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 4) % 12) / 12;
      const r = 4 + p * 10, c = p < 0.5 ? "#e8641c" : "#f6a23c";
      arc(24, 24, r, r, Math.PI * 1.1, Math.PI * 1.45, p < 0.7 ? c : mix(null, c, 0.55), 2);
    }
    if (t % 12 < 4) spark(x, y - 1, 2, "#fff0b0", "#ffffff");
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
return wooden_frog_guiro_16bit;
}
]);
