window.pixelBatch("6101-8bit",[
function(){
const midi_pad_grid_8bit = (() => {
// Pixel Grove s1 6101-6125　#6101 光るMIDIパッド盤　12fps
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

const paint = (() => {
  const hue = ["#ff5c7a", "#ff9c32", "#ffe14d", "#58e07a", "#39d5ff", "#6f7bff", "#c56bff"];
  return f => {
    const t = (f + 5) % 32, half = t < 16, age = t % 16;
    const ox = half ? 1 : 2, oy = half ? 2 : 1;
    rect(2, 2, 18, 17, "#251728");
    rect(2, 19, 18, 1, "#59587b");
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const d = Math.hypot(i - ox, j - oy), w = age * 0.3;
        const lit = age < 13 && Math.abs(d - w) < 0.7;
        const h = hue[(Math.round(d * 2) + (half ? 0 : 3)) % 7];
        rect(3 + i * 4, 3 + j * 4, 3, 3, lit ? h : "#6a6893");
        px(3 + i * 4, 3 + j * 4, lit ? "#ffffff" : "#a3a1c9");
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
return midi_pad_grid_8bit;
},
function(){
const water_refill_station_8bit = (() => {
// Pixel Grove s1 6101-6125　#6102 マイボトル給水スタンド　12fps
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

const paint = (() => {
  const rows = [
    "...WSSSSSG...",
    "..AAAAAAAAB..",
    ".AAAAAAAAAAB.",
    ".WSSSSSSSSSG.",
    ".WDDDDDDDDDG.",
    ".WDDDGGGDDDG.",
    ".WDDDDSDDDDG.",
    ".WDDDDDDDDDG.",
    ".WDDDnnnDDDG.",
    ".WDDnDDDnDDG.",
    ".WDnDDDDDnDG.",
    ".WDnDDDDDnDG.",
    ".WDnDDDDDnDG.",
    ".WDnnnnnnnDG.",
    ".WSSSSSSSSSG.",
    ".WSSSSSSSSSG.",
    "GGGGGGGGGGGGG",
    "ggggggggggggg"
  ];
  const pal = { W: "#eef7ff", S: "#aabcd1", G: "#687a9a", g: "#4c5c7c", A: "#5fdcee", B: "#2186ab", D: "#1d2b47", n: "#cfeeff" };
  return f => {
    const t = f % 24;
    grid(rows, 4, 2, pal);
    const lv = 12 - (Math.sin(t * TAU / 24) > 0.3 ? 1 : 0);
    rect(8, lv, 5, 15 - lv, "#45c4ee");
    rect(8, lv, 5, 1, "#dffaff");
    for (let y = 9; y < lv; y++) px(10, y, (y - (t >> 1)) % 3 ? "#8ce4fc" : "#ffffff");
    if (t % 6 < 3) { px(8, lv - 2, "#dffaff"); px(13, lv - 1, "#dffaff"); }
    else { px(7, lv - 1, "#8ce4fc"); px(12, lv - 2, "#dffaff"); }
    if (t % 12 < 4) px(14, 7, "#ffffff");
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
return water_refill_station_8bit;
},
function(){
const bioluminescent_bay_8bit = (() => {
// Pixel Grove s1 6101-6125　#6103 青く光る夜の入り江　12fps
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

const paint = (() => {
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    for (let y = 3; y < 20; y++) {
      for (let x = 2; x < 20; x++) {
        if ((x === 2 || x === 19) && (y === 3 || y === 19)) continue;
        const shore = Math.round(15.5 - (x - 11) * 0.18 + Math.sin(x * 0.55 + 1) * 0.8 + Math.sin(ph) * 1.1);
        let c = y < 7 ? "#111440" : y < 10 ? "#27306e" : "#173055";
        if (y >= 10) {
          if (y === 11 + ((t >> 3) % 2) && (x + (t >> 3)) % 7 < 4) c = "#2ad9e8";
          if (y === shore - 2) c = "#1479a6";
          if (y === shore - 1) c = "#5ff5ff";
          if (y === shore) c = (x + (t >> 2)) % 5 ? "#dfffff" : "#5ff5ff";
          if (y > shore) c = y === shore + 1 ? "#27d3ea" : "#40355c";
        }
        px(x, y, c);
      }
    }
    for (const [x, y, lag] of [[4, 5, 0], [8, 4, 11], [12, 7, 21], [5, 8, 27]]) px(x, y, (t + lag) % 32 < 24 ? "#ffffff" : "#8490d0");
    rect(16, 4, 2, 3, "#fff4cf");
    px(15, 5, "#fff4cf");
    px(17, 4, "#111440");
    for (const [x, lag] of [[6, 0], [11, 12], [16, 22]]) {
      const p = (t + lag) % 32;
      if (p < 8) px(x, Math.round(14 - (x - 11) * 0.18) - (p < 4 ? p : 7 - p), "#eaffff");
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
return bioluminescent_bay_8bit;
},
function(){
const crystal_bridge_8bit = (() => {
// Pixel Grove s1 6101-6125　#6104 透き通る水晶の架け橋　12fps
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
  const top = [8, 7, 6, 5], V = ["#d2b4ff", "#8a5cd0"], A = ["#b8f6ff", "#2f9fc4"];
  const yAt = x => Math.round(17 - 7 * Math.sqrt(Math.max(0, 1 - ((x - 10.5) / 9) * ((x - 10.5) / 9))));
  return f => {
    const t = f % 32;
    part("#3a2a6a", () => {
      for (let x = 2; x <= 19; x++) {
        const c = ((x - 2) / 3 | 0) % 2 ? A : V, y = yAt(x);
        rect(x, y, 1, 2, c[0]);
        rect(x, y + 2, 1, x < 5 || x > 16 ? 19 - y - 2 : 2, c[1]);
      }
      for (const [x, h, c] of [[5, 3, A], [10, 5, V], [15, 3, A]]) {
        const y = yAt(x);
        rect(x, y - h, 2, h, c[1]);
        rect(x, y - h, 1, h, c[0]);
        px(x, y - h - 1, c[0]);
      }
    });
    const i = Math.floor(t * 24 / 32) + 1;
    for (let k = 0; k < 3; k++) if (i - k >= 2 && i - k <= 19) px(i - k, yAt(i - k) + 1, k ? "#e8fbff" : "#ffffff");
    if (t % 16 < 4) spark(10, 4, 1, "#e6d2ff", "#ffffff");
    if (t >= 8 && t < 12) spark(18, 9, 1, "#b8f6ff", "#ffffff");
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
return crystal_bridge_8bit;
},
function(){
const pleated_hakama_skirt_8bit = (() => {
// Pixel Grove s1 6101-6125　#6105 行灯袴の和装スカート　12fps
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

const paint = (() => {
  const pal = { H: "#4a58a8", N: "#323d80", D: "#1e2452", L: "#7484d0", R: "#a9b8f0" };
  const cols = ["HND", "HNDHND"];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    for (let x = 3; x <= 18; x++) {
      const wave = Math.round(0.8 * Math.sin(x * 0.55 - ph));
      for (let y = 5; y <= 18 + wave; y++) {
        const w = 4 + (y - 5) * 0.31;
        if (Math.abs(x - 10.5) > w) continue;
        const u = (x - 10.5) / w;
        const k = Math.floor((u + 1) * 4.5);
        px(x, y, pal[y > 6 ? "HNDHNDHND"[Math.min(8, k)] : "H"]);
      }
    }
    rect(7, 3, 8, 2, "#7484d0");
    rect(7, 5, 8, 1, "#1e2452");
    const s = Math.round(Math.sin(ph));
    grid(["RR..RR", "RRRRRR", ".LRRL.", "..LL.."], 8, 4, pal);
    px(9 + s, 8, "#a9b8f0"); px(9 + s, 9, "#7484d0"); px(8 + s, 10, "#7484d0");
    px(12 + s, 8, "#a9b8f0"); px(13 + s, 9, "#7484d0");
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
return pleated_hakama_skirt_8bit;
},
function(){
const chamomile_honey_cup_8bit = (() => {
// Pixel Grove s1 6101-6125　#6106 カモミール蜂蜜茶　12fps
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
    "..GGGGGGGGGG.....",
    ".GYYYYYYYYYYG....",
    ".GyyyyyyyyyyGGG..",
    ".GWyyyyyyyyyG..G.",
    ".GWyyyyyyyooG..G.",
    "..GyyyyyyooG..G..",
    "..GyyyyyooGGGG...",
    "...GGooooGG......",
    ".SSSSGGGGSSSS....",
    "..ssssssssss....."
  ];
  const pal = { G: "#8fb4e0", Y: "#ffe27a", y: "#ffb52c", o: "#d4780c", W: "#fff7d8", S: "#dceafb", s: "#8ba0c6" };
  return f => {
    const t = f % 32;
    grid(rows, 2, 9, pal);
    const turn = (t >> 2) % 2;
    const petals = turn ? [[-2, 0], [2, 0], [0, -1], [0, 1], [-1, 0], [1, 0]] : [[-2, -1], [2, -1], [-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1]];
    for (const [a, b] of petals) px(8 + a, 10 + b, "#ffffff");
    px(8, 10, "#e88a08");
    for (let j = 0; j < 5; j++) {
      px(6 + Math.round(Math.sin(j * 1.4 - t * TAU / 16)), 7 - j, j > 3 ? "#b4c4e8" : "#8ea4d4");
      px(11 + Math.round(Math.sin(j * 1.4 - t * TAU / 16 + 2.4)), 7 - j, j > 2 ? "#b4c4e8" : "#8ea4d4");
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
return chamomile_honey_cup_8bit;
},
function(){
const wind_up_chattering_teeth_8bit = (() => {
// Pixel Grove s1 6101-6125　#6107 ぜんまいカタカタロボット犬　12fps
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

const paint = (() => {
  const rows = [
    ".........DD....",
    "........LLLLD..",
    ".......LLLDDBD.",
    ".......LLKWDDD.",
    ".......LLKKBDD.",
    "..LLLLLLLLBWWWK",
    ".LLLLLLLRRBWWW.",
    ".BLLLLBBBRRRB..",
    ".BBBBBBBBBBB...",
    "..BBBBBBBBB...."
  ];
  const pal = { L: "#78c0fa", B: "#2b65b4", D: "#1d3f7c", K: "#251728", W: "#eef4ff", R: "#e8364a" };
  return f => {
    const t = f % 24;
    const hop = Math.abs(Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 2), s = Math.round(Math.sin(t * TAU / 12));
    for (const x of [5 - s, 11 + s]) rect(x, 17 + dy, 2, 2 - (dy < -1 ? 1 : 0), "#1d3f7c");
    grid(rows, 4, 7 + dy, pal);
    const w = (t >> 2) % 2;
    px(8, 11 + dy, "#e09a12");
    px(8, 10 + dy, "#e09a12");
    if (w) grid(["YY.YY", "Y.Y.Y", "YY.YY"], 6, 7 + dy, { Y: "#ffd03a" });
    else grid([".YY", ".Y.", ".YY"], 7, 7 + dy, { Y: "#ffd03a" });
    const wag = (t >> 1) % 4 < 2 ? 0 : 1;
    px(3, 11 + dy + wag, "#4694e4");
    px(2 + wag, 10 + dy + wag, "#ffd03a");
    for (const x of [7 - s, 13 + s]) rect(x, 17 + dy, 2, 2 - (dy < -1 ? 1 : 0), "#4694e4");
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
return wind_up_chattering_teeth_8bit;
},
function(){
const bmx_flatland_spin_8bit = (() => {
// Pixel Grove s1 6101-6125　#6108 BMXの片輪スピン技　12fps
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

const paint = (() => {
  const pal = { r: "#e8364a", s: "#f6bd97", y: "#ffd03a", b: "#4a62b4", w: "#f2f2ff", T: "#3b3550", h: "#c9d3ea", F: "#f4442e", k: "#251728" };
  const side = [
    ".......rrr......",
    "......rrrrr.....",
    ".......ssk......",
    ".......ss.......",
    "......yyy.......",
    "......yyyyy.....",
    "......yyy..shh..",
    "......bbb...F...",
    "..kk..b.b..F....",
    ".TTFFFbFbFFTTT..",
    "T.F.TFw.wFT.F.T.",
    "T.h.T....T..h..T",
    "T...T....T.....T",
    ".TTT......TTTTT."
  ];
  const half = [
    "......rrr.....",
    ".....rrrrr....",
    "......ssk.....",
    "......ss......",
    ".....yyy......",
    ".....yyyy.....",
    ".....yyy.sh...",
    ".....bbb..F...",
    "....kbb..F....",
    "....TFbFbTT...",
    "...T.Fw.wF.T..",
    "...T.h..T..T..",
    "...T....T..T..",
    "....TT...TT..."
  ];
  const edge = [
    "......rrr.....",
    ".....rrrrr....",
    "......sss.....",
    "......ss......",
    ".....yyyy.....",
    ".....yyyy.....",
    "....hsyyshh...",
    "......bb......",
    "......bb......",
    ".....wbbw.....",
    "......TT......",
    "......Th......",
    "......TT......",
    "......TT......"
  ];
  return f => {
    const t = f % 24, a = t * TAU / 24, c = Math.cos(a);
    const pose = Math.abs(c) > 0.8 ? side : Math.abs(c) > 0.3 ? half : edge;
    const rows = c < -0.3 ? pose.map(r => r.split("").reverse().join("")) : pose;
    grid(rows, 3, 4, pal);
    const gx = Math.round(10.5 + Math.cos(a * 2) * 7), gx2 = Math.round(10.5 - Math.cos(a * 2) * 7);
    rect(gx - 1, 19, 2, 1, "#8ba6d8");
    px(gx2, 19, "#8ba6d8");
    if (t % 8 < 3) px(16, 15, "#ffffff");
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
return bmx_flatland_spin_8bit;
},
function(){
const wooden_nutcracker_ornament_8bit = (() => {
// Pixel Grove s1 6101-6125　#6109 ミニくるみ割り飾り　12fps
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

const paint = (() => {
  const head = [
    "....gg....",
    "...g..g...",
    "....gg....",
    "...kkkk...",
    "...kkkk...",
    "...gggg...",
    "..ssssss..",
    "..skssks..",
    "..wwssww.."
  ];
  const body = [
    "..rrrrrr..",
    "ggrrggrrgg",
    "rr.rggr.rr",
    "rr.rggr.rr",
    "ss.kggk.ss",
    "...bbbb...",
    "...bb.bb..",
    "..kkk.kkk."
  ];
  const pal = { g: "#ffd03a", k: "#2a2240", s: "#f6bd97", w: "#f2f2ff", r: "#e63244", b: "#3f57a8" };
  return f => {
    const t = f % 24;
    const open = Math.round(1 - Math.cos(t * TAU / 12));
    px(15, 12 - open, "#f0c27a");
    px(16, 11 - open + (open ? 1 : 0), "#c98a45");
    px(17, 10 + open, "#f0c27a");
    grid(head, 6, 1, pal);
    if (open) rect(9, 10, 4, open, "#501a2c");
    rect(8, 10 + open, 6, 1, "#f6bd97");
    rect(9, 11 + open, 4, 1, "#f2f2ff");
    grid(body, 6, 12, pal);
    if (open < 1) rect(9, 11, 4, 1, "#f2f2ff");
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
return wooden_nutcracker_ornament_8bit;
},
function(){
const wooden_frog_guiro_8bit = (() => {
// Pixel Grove s1 6101-6125　#6110 鳴く木彫りカエルギロ　12fps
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
    ".www...www........",
    "wWWkw.wWWkw.......",
    "wWkkwmwWkkw.L.L...",
    ".wwwmmmwwwmLmLmL..",
    "mmmmmmmmmmmmmmmmm.",
    "mdmmmmmmmdmmmLLLmm",
    ".mddddddddmmLmmmmm",
    ".LLLLLLLLmmmmmmmmm",
    "..mmmmmmmmmmmmmmd.",
    ".LLL.LLL..LLLLLL.."
  ];
  const pal = { w: "#f8d494", W: "#fffdf0", L: "#e3ab5e", m: "#a8622a", d: "#4a2410", k: "#251728" };
  return f => {
    const t = f % 24;
    const u = (1 - Math.cos(t * TAU / 12)) / 2;
    const x = Math.round(13 + u * 4);
    grid(rows, 2, 9, pal);
    const y = 11 + Math.round(u * u * 1.5) - (t % 3 === 0 ? 1 : 0);
    line(x, y, x + 2, y - 6, "#e8bc74");
    rect(x + 2, y - 8, 2, 2, "#c0641c");
    const p = (t >> 2) % 3;
    for (let k = 0; k <= p; k++) {
      px(9 - k * 2, 6 - k, "#e8641c");
      px(8 - k * 2, 7 - k, "#e8641c");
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
return wooden_frog_guiro_8bit;
}
]);
