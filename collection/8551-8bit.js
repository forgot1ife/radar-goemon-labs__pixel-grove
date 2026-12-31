window.pixelBatch("8551-8bit",[
function(){
const fx_kaleidoscope_mandala_8bit = (() => {
  // 幾何学の色硝子紋が咲き広がる万華鏡光　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.08) px(x, y, c);
      }
    }
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function petals(base, amp, n, rot, inner, outer) {
    part(() => {
      for (let y = 1; y < S - 1; y++) {
        for (let x = 1; x < S - 1; x++) {
          const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - rot;
          const edge = base + amp * Math.pow(Math.abs(Math.cos(a * n / 2)), 3);
          if (r <= edge) px(x, y, r > edge - 1.8 ? outer : inner);
        }
      }
    });
  }
  function scene(f) {
    const turn = f / N * Math.PI / 2, bloom = wave(f, 24, -Math.PI / 2) * 0.5 + 0.5;
    petals(5.6, 2.8 + bloom * 0.7, 8, turn, "#6fd0ff", "#2f6ee0");
    petals(4.6, 2.2 + bloom * 0.5, 8, -turn + Math.PI / 8, "#8cf0b0", "#1fa872");
    petals(2.8, 2.2 + bloom * 0.6, 4, turn, "#ffc4dc", "#f0508c");
    part(() => oval(11.5, 11.5, 2, 2, "#ffcc33"));
    box(11, 11, 2, 2, f % 24 < 12 ? "#fff6c8" : "#ffe27a");
    for (let k = 0; k < 4; k++) {
      const a = turn + Math.PI / 4 + k * Math.PI / 2;
      if ((f + k * 6) % 24 < 14) dot(11.5 + Math.cos(a) * 9.4, 11.5 + Math.sin(a) * 9.4, "#e79a00");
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
return fx_kaleidoscope_mandala_8bit;
},
function(){
const gui_parry_spark_ring_8bit = (() => {
  // 受け流しの好機を知らせる黄金の閃き輪UI　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const shrink = pulse(f, 6, 22, 30, 42), R = 8.7 - shrink * 1.3;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
        if (r > R + 0.35 || r < R - 1.55) continue;
        const lit = (dx + dy) / (r * 1.42);
        px(x, y, lit < -0.55 ? "#fff0a0" : lit > 0.45 ? "#c97a10" : "#ffc425");
      }
    }
    const flash = f >= 22 && f < 30;
    part(() => art(8, 7, [
      "WWWWWWWW",
      "WbbBBddW",
      "WbbYYddW",
      "WbYYYYdW",
      "WbbYYddW",
      "WBbBBddW",
      ".WBBddW.",
      "..WBdW..",
      "...WW..."
    ], { W: "#dfe8ff", b: "#6cc4ff", B: "#2f86e8", d: "#1d4fb4", Y: flash ? "#ffffff" : "#ffd84a" }));
    if (flash) {
      const len = [5, 8, 9, 9, 8, 7, 5, 3][f - 22];
      for (let k = 2; k <= len; k++) {
        const c = k > len - 3 ? "#ffb300" : "#ffffff";
        dot(11, 11 - k, c); dot(12, 12 + k, c); dot(11 - k, 12, c); dot(12 + k, 11, c);
        if (k < len - 2) { dot(12, 11 - k, "#fff3a8"); dot(11, 12 + k, "#fff3a8"); dot(11 - k, 11, "#fff3a8"); dot(12 + k, 12, "#fff3a8"); }
      }
      box(10, 11, 4, 2, "#ffffff"); box(11, 10, 2, 4, "#ffffff");
    } else if (f % 12 < 7) {
      dot(11.5 + Math.cos(f * Math.PI / 24) * R, 11.5 + Math.sin(f * Math.PI / 24) * R, "#ffffff");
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
return gui_parry_spark_ring_8bit;
},
function(){
const veh_rail_caboose_red_8bit = (() => {
  // 屋根に展望窓が乗る赤いレトロな車掌車　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    box(16, 6, 2, 4, "#5b6178");
    box(15, 5, 4, 1, "#8b93ad");
    const s = f % 16;
    if (s < 12) {
      const sx = 17 + Math.floor(s / 5), sy = 3 - Math.floor(s / 7);
      box(sx, sy, s < 3 ? 1 : 2, s < 3 || s > 8 ? 1 : 2, "#f4f6ff");
    }
    part(() => {
      box(7, 6, 7, 4, "#e0343a");
      box(6, 5, 9, 1, "#8a1f36");
      box(8, 7, 2, 2, "#bfeaff"); box(11, 7, 2, 2, "#bfeaff");
      px(8, 7, "#ffffff"); px(11, 7, "#ffffff");
    });
    part(() => {
      box(3, 10, 17, 1, "#8a1f36");
      box(4, 11, 15, 6, "#e0343a");
      box(4, 16, 15, 1, "#a8182c");
      box(4, 15, 15, 1, "#ffc83c");
      for (const x of [6, 11, 15]) { box(x, 12, 2, 2, "#ffeaa0"); px(x, 12, "#ffffff"); }
      px(4, 11, "#ff7a6a"); px(9, 11, "#ff7a6a"); px(14, 11, "#ff7a6a");
    });
    box(2, 17, 19, 1, "#4a4258");
    px(2, 14, "#ffc83c"); px(2, 15, "#ffc83c"); px(2, 16, "#ffc83c");
    px(20, 14, "#ffc83c"); px(20, 15, "#ffc83c"); px(20, 16, "#ffc83c");
    const spin = Math.floor(f / 2) % 4;
    for (const x of [3, 7, 13, 17]) {
      part(() => {
        art(x, 18, [".g.", "ggg", ".g."], { g: "#8b93ad" });
        px(x + 1 + [0, 1, 0, -1][spin], 19 + [-1, 0, 1, 0][spin], "#ffffff");
        px(x + 1, 19, "#e0343a");
      });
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
return veh_rail_caboose_red_8bit;
},
function(){
const bld_dutch_drawbridge_white_8bit = (() => {
  // 白い木枠の跳ね上げ腕が優美な運河の跳ね橋　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = Math.round(pulse(f, 4, 20, 28, 44) * 3);
    box(2, 17, 19, 4, "#2a86d8");
    for (let k = 0; k < 4; k++) {
      const x = 6 + ((k * 4 + Math.floor(f / 4)) % 12);
      box(x, 18 + (k % 2) * 2 - (k > 2 ? 1 : 0), 2, 1, "#8fdcff");
    }
    part(() => {
      for (const x0 of [2, 18]) {
        box(x0, 16, 3, 4, "#c4553c");
        box(x0, 17, 3, 1, "#e07a52");
        px(x0 + 1, 19, "#e07a52");
        box(x0, 15, 3, 1, "#d8c8b0");
      }
    });
    for (let y = 8 - t; y <= 13 - t; y++) px(18, y, y % 2 ? "#aab2cc" : "#5b6178");
    part(() => {
      line(8, 14, 18, 14 - t, "#ffffff");
      line(8, 15, 18, 15 - t, "#d8893c");
      line(8, 16, 18, 16 - t, "#9a5424");
    });
    part(() => {
      box(6, 5, 2, 11, "#ffffff");
      box(8, 6, 1, 10, "#b9c4e0");
      box(10, 6, 1, 8, "#dfe6fa");
      box(6, 8, 5, 1, "#ffffff");
    });
    part(() => {
      line(4, 5 + Math.round(t / 2), 18, 5 - t, "#ffffff");
      line(4, 6 + Math.round(t / 2), 18, 6 - t, "#c6d0ea");
    });
    part(() => {
      box(2, 5 + Math.round(t / 2), 3, 3, "#5b6178");
      px(2, 5 + Math.round(t / 2), "#aab2cc");
    });
    px(7, 5, "#e0343a");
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
return bld_dutch_drawbridge_white_8bit;
},
function(){
const eq_hourglass_crystal_staff_8bit = (() => {
  // 先端の砂時計が反転する時空導師の銀杖　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const GLASS = [
    "GGGGGG",
    "cccccc",
    ".cccc.",
    "..cc..",
    "..cc..",
    ".cccc.",
    "cccccc",
    "GGGGGG"
  ];
  function scene(f) {
    for (let y = 2; y < 15; y++) {
      for (let x = 4; x < 19; x++) {
        const dx = x - 11.5, dy = y - 7.5, r = Math.hypot(dx, dy);
        if (r <= 6.3 && r > 4.7) px(x, y, dx + dy < -2 ? "#f4f8ff" : dx + dy > 3 ? "#7c86ac" : "#bcc6e4");
      }
    }
    box(11, 14, 2, 6, "#bcc6e4");
    for (let y = 14; y < 20; y++) px(11 + (y % 2), y, "#f4f8ff");
    px(11, 17, "#7c86ac"); px(12, 16, "#7c86ac"); px(12, 19, "#7c86ac");
    part(() => {
      box(10, 13, 4, 2, "#ffc83c"); px(10, 13, "#fff0a0");
      art(10, 19, [".bb.", ".BB."], { b: "#6cc4ff", B: "#2060c8" });
    });
    px(4, 9, "#bcc6e4"); px(19, 9, "#bcc6e4"); px(4, 7, "#6cc4ff"); px(19, 7, "#6cc4ff");

    const flip = f >= 36 ? (f - 36) / 12 : 0;
    const fall = Math.min(1, f / 34), moved = Math.round(fall * 8);
    const sand = {};
    const top = ["2,3", "3,3", "1,2", "2,2", "3,2", "4,2", "2,1", "3,1"];
    const bottom = ["2,6", "3,6", "1,6", "4,6", "2,5", "3,5", "0,6", "5,6"];
    for (let i = moved; i < 8; i++) sand[top[7 - i]] = 1;
    for (let i = 0; i < moved; i++) sand[bottom[i]] = 1;
    if (f < 34 && f % 4 < 3) { sand["2,4"] = 1; if (f % 4 < 1) sand["3,5"] = 1; }
    const a = flip * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
    for (let y = 3; y <= 12; y++) {
      for (let x = 7; x <= 16; x++) {
        const dx = x - 11.5, dy = y - 7.5;
        const u = Math.round(dx * ca + dy * sa + 2.5), v = Math.round(-dx * sa + dy * ca + 3.5);
        if (u < 0 || u > 5 || v < 0 || v > 7 || GLASS[v][u] === ".") continue;
        px(x, y, GLASS[v][u] === "G" ? "#ffc83c" : sand[u + "," + v] ? "#2a78e8" : "#d4f4ff");
      }
    }
    if (f % 16 < 8) dot(19, 3, "#2a9cf0");
    if (f % 16 >= 6 && f % 16 < 14) { dot(3, 3, "#2a9cf0"); dot(5, 15, "#2a9cf0"); }
    if ((f + 4) % 16 < 8) { dot(18, 14, "#e79a00"); dot(9, 5, "#ffffff"); }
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
return eq_hourglass_crystal_staff_8bit;
},
function(){
const nat_corkscrew_rush_plant_8bit = (() => {
  // 緑の茎がくるくる螺旋に巻くラセンイ草　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function stem(base, top, ph, sway) {
    for (let y = 17; y >= top; y -= 0.25) {
      const h = (17 - y) / (17 - top);
      const a = (17 - y) * 1.25 + ph;
      const x = Math.round(base + Math.sin(a) * 1.5 + sway * h * h);
      const front = Math.cos(a) > 0;
      px(x, y, front ? "#b4f450" : "#2cac50");
      if (front) px(x + 1, y, "#5cd040");
    }
    const tx = Math.round(base + Math.sin((17 - top) * 1.25 + ph) * 1.5 + sway);
    px(tx, top - 1, "#f0a040"); px(tx, top - 2, "#c87028");
  }
  function scene(f) {
    const bounce = wave(f, 24) * 1.1, hop = Math.round(wave(f, 24, 1.6) * 0.6);
    part(() => stem(5, 9 + hop, 2.2, bounce * 0.7 - 0.4));
    part(() => stem(17, 7 - hop, 4.1, bounce * 0.8));
    part(() => stem(11, 5 + hop, 0.3, bounce));
    part(() => art(3, 17, [
      "....dddddddd....",
      "..dddDdddddDdd..",
      ".ddDdddddDddddd.",
      "dddddDDddddddDdd"
    ], { d: "#8a4c28", D: "#c07c40" }));
    px(5, 17, "#5cd040"); px(17, 18, "#5cd040"); px(12, 17, "#b4f450");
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
return nat_corkscrew_rush_plant_8bit;
},
function(){
const mon_bottle_ship_mimic_8bit = (() => {
  // ガラス瓶の中から触手を伸ばす小瓶海魔　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.08) px(x, y, c);
      }
    }
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const lift = f % 24 >= 6 && f % 24 < 12 ? 1 : 0;
    box(5, 18, 2, 2, "#b86c30"); box(13, 18, 2, 2, "#b86c30");
    box(3, 20, 14, 1, "#8a4c28");
    part(() => {
      oval(9.5, 12, 7.6, 6.4, "#8fd8ff");
      box(15, 10, 4, 5, "#8fd8ff");
      box(17, 9, 1, 7, "#d8f6ff");
    });
    oval(9.5, 11.6, 6.4, 5, "#c4ecff");
    line(4, 10, 6, 7, "#ffffff"); line(7, 6, 9, 6, "#ffffff"); px(3, 12, "#ffffff");
    box(4, 16, 11, 1, "#3c9cdc");
    part(() => {
      art(6, 8, [
        "..pPPPP..",
        ".pPPPPPP.",
        "PPPPPPPPP",
        "PYYPPPYYP",
        "PYKPPPYKP",
        "PPPPmPPPP",
        ".PPPPPPP."
      ], { P: "#9c50d8", p: "#d49cff", Y: "#ffe030", K: "#251728", m: "#ff9ccc" });
      const w = Math.floor(f / 6) % 2;
      px(5, 15 + w, "#9c50d8"); px(6, 15, "#9c50d8");
      px(8, 15, "#7030b0"); px(8, 16 - w, "#7030b0");
      px(11, 15, "#7030b0"); px(11, 15 + w, "#7030b0");
      px(14, 15, "#9c50d8"); px(15, 15 - w, "#9c50d8");
    });
    part(() => {
      const tip = Math.round(wave(f, 24) * 1.4);
      line(16, 12, 18, 9, "#9c50d8");
      line(18, 9, 18, 6, "#9c50d8");
      line(18, 6, 18 + tip, 4, "#b870ec");
      px(19, 8, "#d49cff"); px(19, 6, "#d49cff");
    });
    part(() => {
      box(19, 10 - lift, 2, 5, "#d8964c");
      box(19, 10 - lift, 1, 5, "#f0bc74");
      px(20, 12 - lift, "#9a5c28");
    });
    if (f % 16 < 9) dot(3, 5 - Math.floor((f % 16) / 4), "#3c9cdc");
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
return mon_bottle_ship_mimic_8bit;
},
function(){
const char_windmill_miller_8bit = (() => {
  // 白い粉まみれのエプロンで麦袋を担ぐ粉ひき職人　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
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
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const up = f % 24 >= 8 && f % 24 < 14 ? (f % 24 >= 9 && f % 24 < 13 ? 2 : 1) : 0;
    const blink = f % 48 >= 40 && f % 48 < 43;
    part(() => {
      art(3, 2, [
        "..wwwww..",
        ".wwwwwww.",
        "wwwwwwwww",
        ".ccccccc.",
        ".hSSSSSh.",
        ".hSSSSSS.",
        ".SPSSSPS.",
        ".SmmmmmS.",
        "..SSmSS.."
      ], { w: "#ffffff", c: "#d8d0c0", h: "#8a4c28", S: "#ffc89c", P: "#ff8a80", m: "#7a3c1c" });
      if (blink) { px(5, 7, "#c07c5c"); px(9, 7, "#c07c5c"); }
      else { px(5, 7, "#251728"); px(9, 7, "#251728"); }
    });
    part(() => {
      art(3, 11, [
        ".CCCCCCC.",
        "CCaCCCaCC",
        "CCaaaaaCC",
        "SCaaaaaCS",
        ".aaapaaa.",
        ".aaaaaaa."
      ], { C: "#f0d8a0", a: "#ffffff", p: "#d8d0c0", S: "#ffc89c" });
      box(4, 17, 3, 2, "#8a5430"); box(8, 17, 3, 2, "#8a5430");
      box(3, 19, 4, 2, "#5a3020"); box(8, 19, 4, 2, "#5a3020");
    });
    part(() => {
      art(11, 6 - up, [
        "...tt.t..",
        "...tttt..",
        "....rr...",
        "..LLBBB..",
        ".LLBBBBB.",
        "LLBBBBBBb",
        "LBBBwBBBb",
        "BBBBBBBbb",
        ".BBBBBbb.",
        "..bbbbb.."
      ], { t: "#e8b860", r: "#b03c28", L: "#ffe4a8", B: "#e8b860", b: "#b88038", w: "#fff6dc" });
    });
    part(() => { line(10, 13, 14, 15 - up, "#f0d8a0"); line(14, 15 - up, 16, 15 - up, "#ffc89c"); });
    const s = f % 24;
    if (s >= 12 && s < 22) {
      const d = Math.floor((s - 12) / 3);
      dot(19 + Math.min(d, 2), 5 - d, "#a89880"); dot(12 - d, 5 - d, "#a89880");
      dot(20, 8 + d, "#c0b098"); dot(16 + d, 3 - Math.min(d, 1), "#a89880");
    }
    dot(5, 14, "#d8d0c0");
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
return char_windmill_miller_8bit;
},
function(){
const tool_metal_rivet_gun_8bit = (() => {
  // 金属板をカシメ留めする黄色いハンドリベッター　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const close = pulse(f, 8, 16, 26, 38), sp = Math.round(6 - close * 3.5);
    for (const [from, side] of [[10, -1], [13, 1]]) {
      part(() => {
        const mx = from + side * Math.round(sp * 0.35), ex = from + side * sp;
        line(from, 11, mx, 14, "#5b6178");
        line(from + side, 11, mx + side, 14, "#8b93ad");
        line(mx, 14, ex, 20, "#ffd020");
        line(mx + side, 14, ex + side, 20, side < 0 ? "#fff070" : "#d89400");
        px(ex, 20, "#3a3448"); px(ex + side, 20, "#3a3448");
      });
    }
    part(() => {
      box(9, 7, 6, 6, "#4a4660");
      box(9, 7, 2, 6, "#7c789c");
      box(14, 7, 1, 6, "#322e44");
      box(9, 9, 6, 1, "#e0343a");
      px(11, 11, "#f4f8ff"); px(12, 11, "#8b93ad");
    });
    part(() => {
      box(10, 5, 4, 2, "#bcc6e4");
      px(10, 5, "#ffffff"); px(13, 6, "#7c86ac");
    });
    part(() => {
      box(11, 2, 2, 3, "#dfe6fa");
      px(12, 3, "#8b93ad"); px(12, 4, "#8b93ad");
    });
    if (f >= 16 && f < 24) {
      const d = 2 + Math.floor((f - 16) / 3);
      dot(11 - d, 4 - (d > 2 ? 1 : 0), "#f09000"); dot(12 + d, 4 - (d > 2 ? 1 : 0), "#f09000");
      dot(11 - d, 6, "#ffb800"); dot(12 + d, 6, "#ffb800");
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
return tool_metal_rivet_gun_8bit;
},
function(){
const med_dental_shade_guide_8bit = (() => {
  // 歯の白さを比べる扇形のシェード見本　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function box(x, y, w, h, c) {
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.08) px(x, y, c);
      }
    }
  }
  // 手前の部品は暗い縁取りで下の絵と分ける
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function wave(t, p, ph = 0) {
    return Math.sin(t / p * Math.PI * 2 + ph);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x >= S - 1 || y >= S - 1) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const pop = Math.round(pulse(f, 6, 14, 30, 38) * 2);
    const sway = Math.round(wave(f, 48) * 0.6);
    const chips = [
      [3, 10, "#d89c48", "#a86c24"],
      [6, 6, "#f0cc70", "#b89038"],
      [10, 4, "#f8e4a0", "#c8a860"],
      [14, 6, "#fff2d0", "#ccb890"],
      [17, 10, "#ffffff", "#aab8e0"]
    ];
    chips.forEach(([x, y, c, d], i) => {
      const up = i === 4 ? pop : 0;
      const cx = x + (i === 0 ? sway : 0), cy = y - up;
      part(() => {
        line(11, 18, cx + 1, cy + 6, "#aab2cc");
        art(cx, cy, [
          "cc.",
          "ccc",
          "ccc",
          "ccc",
          "dcd",
          ".d."
        ], { c: c, d: d });
        const shine = Math.floor(f / 4) % 6 === i;
        px(cx, cy + 1, "#ffffff");
        if (shine) { px(cx, cy + 2, "#ffffff"); px(cx + 1, cy + 1, "#ffffff"); }
      });
    });
    part(() => {
      oval(11.5, 18, 3, 2.4, "#bcc6e4");
      box(10, 16, 2, 1, "#f4f8ff");
      box(11, 18, 2, 1, "#5b6178");
    });
    if (f >= 14 && f < 32 && f % 8 < 5) {
      dot(19, 4, "#e79a00"); dot(18, 4, "#ffc425"); dot(20, 4, "#ffc425"); dot(19, 3, "#ffc425"); dot(19, 5, "#ffc425");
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
return med_dental_shade_guide_8bit;
}
]);
