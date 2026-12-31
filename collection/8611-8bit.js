window.pixelBatch("8611-8bit",[
function(){
const gui_ship_wind_compass_8bit = (() => {
  // 追い風羅針　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }

  function scene(f) {
    oval(11.5, 11.5, 5.6, 5.6, "#c87c14");
    oval(11.3, 11.3, 5, 5, "#ffd858");
    oval(11.5, 11.5, 4.1, 4.1, "#1c4c90");
    art(8, 8, [
      "...WK...",
      "..WWKw..",
      ".WWWKww.",
      "WWWWKwww",
      "....K...",
      "HHHHHHHH",
      ".hhhhhh."
    ], { K: "#8a5428", W: "#ffffff", w: "#cfe4ff", H: "#f0a848", h: "#a85c24" });
    px(11, 7, "#ff4a4a"); px(10, 7, "#ff4a4a");
    const rot = f * Math.PI / 48;
    for (let k = 0; k < 2; k++) {
      const base = rot + k * Math.PI;
      for (let i = 0; i <= 24; i++) {
        const a = base + i / 24 * 1.8;
        const c = (i + 48 - (f % 24) * 2) % 24 < 6 ? "#d0fff8" : "#20d4c4";
        px(11.5 + Math.cos(a) * 8.1, 11.5 + Math.sin(a) * 8.1, c);
      }
      const h = base + 1.85;
      for (const [da, r] of [[0, 6.9], [0, 7.6], [0, 8.4], [0, 8.8], [0.13, 7.4], [0.13, 8.1], [0.13, 8.6], [0.26, 8.1], [0.38, 8]]) {
        px(11.5 + Math.cos(h + da) * r, 11.5 + Math.sin(h + da) * r, "#70fce4");
      }
    }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return gui_ship_wind_compass_8bit;
},
function(){
const veh_grape_harvest_tractor_8bit = (() => {
  // ぶどう収穫トラクター　12fps・48コマ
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

  function scene(f) {
    const up = f % 16 < 8 ? 1 : 0;
    art(8, 13, [
      "..gGg...",
      ".gGGGg..",
      "gGPpGGg.",
      "GPPPgPpg",
      "gGPGPPPg",
      ".gGgGPg.",
      "...nn...",
      "...nn..."
    ], { g: "#2c7c30", G: "#60c440", P: "#8a3cb4", p: "#d088f0", n: "#8a5428" });
    const y = 4 - up;
    art(6, y, [
      ".WWWWWWWWWW.",
      "RRRRRRRRRRRR",
      "RccCRRccccrR",
      "RcCcRRcSScrR",
      "RCccRRcSScrR",
      "RRRRRRRRRRRR",
      "rrrrrrrrrrrr"
    ], { W: "#f4f4ff", R: "#e8262c", r: "#a4101c", c: "#7cd0ff", C: "#e0f8ff", S: "#ffc490" });
    px(8, y - 1, "#ffc020"); px(9, y - 1, "#ffc020");
    for (const x of [4, 17]) {
      rect(x, y + 5, 3, 12 - y, "#e8262c");
      rect(x + 2, y + 5, 1, 12 - y, "#a4101c");
    }
    for (const x of [3, 16]) {
      art(x, 15, [
        ".TTT.",
        "TTTTT",
        "TTHTT",
        "TTTTT",
        "TTTTT",
        ".TTT."
      ], { T: "#3c3450", H: "#ffd040" });
      px(x + 1, 17, "#c8ccdc"); px(x + 3, 17, "#c8ccdc"); px(x + 2, 16, "#c8ccdc"); px(x + 2, 18, "#c8ccdc");
      const k = Math.floor(f / 2) % 3;
      for (let j = k; j < 6; j += 3) {
        px(x + (j === 0 || j === 5 ? 1 : 0), 15 + j, "#8880a0");
        px(x + (j === 0 || j === 5 ? 3 : 4), 15 + j, "#8880a0");
      }
    }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return veh_grape_harvest_tractor_8bit;
},
function(){
const med_sterile_tray_wrap_8bit = (() => {
  // 滅菌器具パック　12fps・48コマ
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
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const puff = f % 24 < 12 ? 0 : 1;
    for (let y = 6; y <= 10; y++) {
      const o = 10 - y;
      rect(3 + o, y - puff, 14, 1, "#b4e8fc");
      rect(8 + o, y - puff, 4, 1, "#ffffff");
    }
    rect(3, 11 - puff, 14, 9 + puff, "#68bce8");
    rect(3, 19, 14, 1, "#3c88c0");
    for (let x = 17; x <= 20; x++) {
      const o = x - 16;
      rect(x, 11 - o - puff, 1, 9 + puff, "#3c88c0");
    }
    line(3, 11 - puff, 16, 11 - puff, "#e4f8ff");
    line(3, 12, 7, 15, "#2c6ca8"); line(3, 18, 7, 15, "#98d8f4");
    line(16, 12, 12, 15, "#2c6ca8"); line(16, 18, 12, 15, "#98d8f4");
    rect(8, 11 - puff, 4, 9 + puff, "#f4f6ff");
    rect(11, 11 - puff, 1, 9 + puff, "#c4cce4");
    art(8, 13, [".GG.", "GGwG", "GwGG", ".GG."], { G: "#1ca860", w: "#ffffff" });
    const k = (f % 24) - 2;
    for (let j = 0; j < 4; j++) {
      const x = 8 + j, y = 4 + k - j + 7;
      if (y >= 11 - puff && y <= 19 && k < 14) px(x, y, "#fff6a0");
    }
    spark(16, 6, f % 48 - 20, "#fff6a0");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return med_sterile_tray_wrap_8bit;
},
function(){
const body_duck_serrated_bill_8bit = (() => {
  // アヒルの櫛歯くちばし　12fps・48コマ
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
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const open = Math.round(1.5 - 1.5 * Math.cos(f * Math.PI / 8));
    oval(7, 9, 4.6, 5.6, "#fffdf4");
    rect(4, 13, 5, 5, "#fffdf4");
    rect(4, 14, 1, 4, "#c8c4dc");
    rect(5, 17, 4, 1, "#c8c4dc");
    rect(6, 6, 2, 3, "#251728");
    px(6, 6, "#ffffff");
    px(5, 10, "#ff9cb0"); px(6, 10, "#ff9cb0");
    px(6, 3, "#fffdf4"); px(7, 2, "#fffdf4");
    if (open) rect(10, 13, 9, open + 1, "#7a1830");
    art(9, 8, [
      "OOOOOO......",
      "OYYYYOOOO...",
      "OYYKYYYYOOO.",
      "OOOOOOOOOOOO",
      "oooooooooooo"
    ], { O: "#ffa818", Y: "#ffd83c", K: "#a85000", o: "#e47808" });
    for (let x = 10; x <= 19; x++) px(x, 13, x % 2 ? "#b84c04" : "#ffffff");
    const ly = 14 + open;
    for (let x = 10; x <= 18; x++) px(x, ly, x % 2 ? "#ffffff" : "#b84c04");
    rect(9, ly + 1, 10, 1, "#ffa818");
    rect(9, ly + 2, 7, 1, "#e47808");
    const t = f % 24;
    if (t < 7) {
      const y = 14 + Math.floor(t * t / 7);
      if (y <= 20) { dot(20, y, "#38a8f0"); if (y < 20) dot(20, y + 1, "#90d8ff"); }
    }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return body_duck_serrated_bill_8bit;
},
function(){
const play_japanese_karuta_fly_8bit = (() => {
  // 競技かるた　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    for (let y = 14; y <= 19; y++) {
      const o = y < 16 ? 2 : y < 18 ? 1 : 0;
      rect(3 + o, y, 18 - o * 2, 1, y % 2 ? "#5ca848" : "#78c058");
    }
    rect(3, 20, 18, 1, "#24583c");
    const cp = { R: "#d8283c", W: "#fff6e0", g: "#2c8c50", P: "#f070a0", B: "#2c60c0" };
    art(4, 15, ["RRRR", "RWPR", "RgWR", "RRRR"], cp);
    art(16, 15, ["RRRR", "RWBR", "RBWR", "RRRR"], cp);
    const t = (f + 6) % 48;
    const air = t < 36 ? Math.sin(t / 36 * Math.PI) : 0;
    const c = Math.cos(Math.min(t, 36) / 36 * Math.PI);
    const w = t < 36 ? Math.max(2, Math.round(8 * Math.abs(c))) : 6;
    const h = t < 36 ? 9 : 5;
    const x = Math.round(12 - w / 2 + air);
    const y = t < 36 ? Math.round(11 - air * 8) : 14;
    const lean = j => (t < 36 && w > 4 ? Math.round((h / 2 - j) / 5) : 0);
    for (let j = -1; j <= h; j++) rect(x - 1 + lean(j), y + j, w + 2, 1, "#251728");
    for (let j = 0; j < h; j++) {
      rect(x + lean(j), y + j, w, 1, "#e0203c");
      if (w > 2 && j > 0 && j < h - 1) rect(x + 1 + lean(j), y + j, w - 2, 1, t < 18 || t >= 36 ? "#fff6e0" : "#1c7c50");
    }
    if (w >= 5 && t < 36) {
      const mx = x + Math.floor((w - 1) / 2), my = y + 3;
      if (t < 18) {
        px(mx, my - 1, "#f070a0"); px(mx - 1, my, "#f070a0"); px(mx, my, "#ffc020"); px(mx + 1, my, "#f070a0"); px(mx, my + 1, "#f070a0");
        rect(mx - 1, y + 6, 3, 1, "#2c8c50"); px(mx, y + 5, "#2c8c50");
      } else {
        for (let j = 2; j < h - 2; j++) px(mx + (j % 2), y + j, "#ffd040");
      }
    }
    if (t > 3 && t < 30) { dot(x - 3, y + h - 1, "#ffc828"); dot(x - 4, y + h, "#ffc828"); dot(x - 2, y + h + 1, "#ffc828"); }
    spark(18, 6, t - 8, "#ffd840");
    if (t >= 36 && t < 42) { dot(7, 13, "#ffd840"); dot(16, 13, "#ffd840"); }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return play_japanese_karuta_fly_8bit;
},
function(){
const appl_electric_samovar_urn_8bit = (() => {
  // 電気サモワール　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    art(8, 3, [
      "...YY...",
      "..RRRR..",
      "RRRWRRRR",
      "R.RRRRR.",
      ".RRRRRr.",
      "..rrrr.."
    ], { Y: "#ffc830", R: "#d83a34", r: "#8c1c24", W: "#ffb0a0" });
    rect(6, 9, 12, 2, "#e8eefc");
    rect(7, 11, 10, 7, "#b4c0d8");
    rect(8, 11, 2, 7, "#ffffff");
    rect(15, 11, 2, 7, "#7886a8");
    rect(6, 18, 12, 1, "#e8eefc");
    rect(7, 19, 2, 2, "#4c5474"); rect(15, 19, 2, 2, "#4c5474");
    for (const x of [4, 19]) { rect(x, 11, 1, 4, "#3c3450"); }
    px(5, 11, "#3c3450"); px(5, 14, "#3c3450"); px(18, 11, "#3c3450"); px(18, 14, "#3c3450");
    art(10, 13, ["KKKK", ".KK.", ".KK.", ".ss."], { K: "#251728", s: "#7886a8" });
    const on = f % 16 < 10;
    px(14, 16, on ? "#ff2c2c" : "#8c1c24");
    if (on) dot(14, 15, "#ff9c80");
    for (let k = 0; k < 6; k++) {
      if ((k + 24 - Math.floor(f / 3)) % 4 === 3) continue;
      dot(17 + Math.round(Math.sin(k * 1.1 - f * Math.PI / 12)), 7 - k, "#9ca4c4");
    }
    for (let k = 0; k < 4; k++) {
      if ((k + 24 - Math.floor(f / 3)) % 4 === 1) continue;
      dot(6 + Math.round(Math.sin(k * 1.3 - f * Math.PI / 12 + 2)), 6 - k, "#b8c0dc");
    }
    const sh = f % 24;
    if (sh < 7) dot(9, 11 + sh, "#fff6a0");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return appl_electric_samovar_urn_8bit;
},
function(){
const stat_slide_index_card_box_8bit = (() => {
  // 情報カード索引箱　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    rect(5, 4, 14, 10, "#7a3e18");
    rect(6, 5, 12, 8, "#4c2410");
    rect(5, 3, 14, 1, "#b86c2c");
    function card(x, y, tab, tx) {
      rect(x + tx, y - 2, 4, 2, tab);
      rect(x, y, 12, 1, "#ffffff");
      rect(x, y + 1, 12, 14 - y, "#f0e8d8");
      rect(x, y + 1, 12, 1, "#a89c94");
    }
    card(6, 8, "#e83440", 0);
    const t = f % 48;
    const lift = t < 6 ? 0 : t < 16 ? Math.round((t - 6) / 10 * 4) : t < 32 ? 4 : t < 42 ? Math.round((42 - t) / 10 * 4) : 0;
    card(6, 10 - lift, "#2c74e0", 4);
    if (lift > 1) { rect(8, 12 - lift, 7, 1, "#6c80a8"); rect(8, 14 - lift, 5, 1, "#6c80a8"); }
    card(6, 12, "#ffc422", 8);
    art(3, 13, [
      "hhhhhhhhhhhhhhhhhh",
      "BBBBBBBBBBBBBBBBBB",
      "BbbbbbbbbbbbbbbbbB",
      "BBBBBYYYYYYYYBBBBB",
      "BBBBBYWWWWWWYBBBBB",
      "BBBBBYYYYYYYYBBBBB",
      "BBBBBBBBBBBBBBBBBB",
      "dddddddddddddddddd"
    ], { h: "#f0b060", B: "#c47830", b: "#a45c20", d: "#7a3e18", Y: "#ffd040", W: "#fff4dc" });
    spark(8, 17, t - 34, "#fff0a0");
    if (lift === 4) spark(17, 3, t - 18, "#9cd4ff");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_slide_index_card_box_8bit;
},
function(){
const furn_iron_bed_frame_brass_8bit = (() => {
  // 真鍮玉の鉄ベッド　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    const puff = f % 24 < 12 ? 0 : 1;
    const W = "#ffffff", w = "#a4acc8", gap = "#5c6894";
    for (let x = 5; x <= 18; x++) {
      const top = x < 8 || x > 15 ? 7 : 5;
      rect(x, top + 1, 1, 12 - top, x % 3 === 2 ? "#e4e8f8" : gap);
      px(x, top, W);
    }
    px(8, 6, W); px(15, 6, W);
    rect(4, 7, 1, 6, W); rect(19, 7, 1, 6, W);
    for (const [x, y] of [[4, 5], [8, 3], [15, 3], [19, 5]]) {
      art(x - 1, y, [".Y.", "YWY", ".y."], { Y: "#ffd030", W: "#fffbd0", y: "#c07c10" });
    }
    rect(6, 10 - puff, 12, 3 + puff, "#ffffff");
    rect(6, 12, 12, 1, "#c8d0ec");
    px(11, 11, "#c8d0ec"); px(12, 11, "#c8d0ec");
    for (let y = 13 - puff; y <= 18; y++) {
      for (let x = 4; x <= 19; x++) {
        const cx = Math.floor((x - 4) / 2) % 2, cy = Math.floor((y - 13 + 2) / 2) % 2;
        px(x, y, cx && cy ? "#1c48a8" : cx || cy ? "#4c88e0" : "#c4e0ff");
      }
    }
    rect(4, 13 - puff, 16, 1, "#ffffff");
    rect(3, 19, 18, 1, W);
    rect(3, 20, 1, 1, w); rect(20, 20, 1, 1, w);
    for (const x of [3, 20]) { rect(x, 15, 1, 4, w); px(x, 14, "#ffd030"); }
    [[4, 6], [8, 4], [15, 4], [19, 6]].forEach(([x, y], i) => spark(x, y, f % 48 - i * 10, "#fff070"));
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_iron_bed_frame_brass_8bit;
},
function(){
const dev_spring_reverb_tank_8bit = (() => {
  // スプリングリバーブ　12fps・48コマ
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

  function scene(f) {
    rect(3, 5, 18, 14, "#b8c2da");
    rect(3, 5, 18, 1, "#ffffff");
    rect(3, 18, 18, 1, "#6c7898");
    rect(5, 7, 14, 10, "#2c2844");
    for (const [cy, ph] of [[9, 0], [14, 3]]) {
      const amp = 0.4 + 0.6 * Math.abs(Math.sin((f + ph * 2) * Math.PI / 24));
      for (let x = 7; x <= 16; x++) {
        const off = Math.round(Math.sin((x - 7) * Math.PI / 4.5) * Math.sin(f * Math.PI / 4 + ph) * amp);
        const up = (x + Math.floor(f / 2)) % 2 === 0;
        const shine = (x - Math.floor(f / 2) % 12 + 12) % 12 < 2;
        px(x, cy + off + (up ? 0 : 1), shine ? "#ffffff" : "#c4d0ec");
        px(x, cy + off + (up ? 1 : 0), "#66729a");
      }
      for (const x of [5, 17]) {
        rect(x, cy - 1, 2, 4, "#e42c38");
        rect(x, cy - 1, 2, 1, "#ff8c78");
        rect(x, cy + 1, 2, 1, "#98101c");
      }
    }
    for (const x of [4, 19]) { px(x, 6, "#4c5474"); px(x, 17, "#4c5474"); }
    if (f % 12 < 7) {
      for (const x of [8, 9, 14, 15]) { dot(x, x % 2 ? 3 : 2, "#38b8f0"); dot(x, x % 2 ? 20 : 21, "#38b8f0"); }
    }
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_spring_reverb_tank_8bit;
},
function(){
const street_european_morris_column_8bit = (() => {
  // 円筒広告塔　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, "#ffffff");
    if (t >= 2 && t <= 5) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + i, y + j, c);
  }

  function scene(f) {
    art(6, 2, [
      ".....YY.....",
      ".....GG.....",
      "....GLGG....",
      "..GGLLGGGg..",
      ".GLLGGGGGGg.",
      "GLGGGGGGGGgg",
      "YGYGYGYGYGYg",
      "gggggggggggg"
    ], { Y: "#ffd040", G: "#1c8450", L: "#64d488", g: "#0c4c34" });
    rect(7, 10, 10, 9, "#2c9c60");
    rect(15, 10, 2, 9, "#0c5c3c");
    art(7, 11, [
      "RRRR.BBBB.",
      "RWWR.BYYB.",
      "RRRR.BYYB.",
      "RYYR.BBBB.",
      "RRRR.BWWB.",
      "RWWR.BBBB."
    ], { R: "#e43440", B: "#2c70d8", Y: "#ffd040", W: "#fff4dc" });
    px(16, 12, "#ffc830"); px(16, 13, "#ffc830"); px(16, 15, "#ffc830");
    rect(6, 18, 12, 1, "#64d488");
    rect(5, 19, 14, 2, "#0c5c3c");
    rect(6, 19, 4, 1, "#2c9c60");
    const t = f % 48;
    spark(11, 2, t - 2, "#fff080");
    if (t >= 16 && t < 30) {
      const x = 8 + Math.floor((t - 16) / 2);
      dot(x, x < 11 ? 6 : x < 13 ? 5 : 6, "#e0fff0"); dot(x, 7, "#a8f0c0");
    }
    spark(16, 8, t - 36, "#fff080");
  }

  // 不透明部分のまわりに濃色の縁取りを足して描き出す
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return street_european_morris_column_8bit;
}
]);
