window.pixelBatch("8561-8bit",[
function(){
const body_snail_tentacles_8bit = (() => {
  // 触れると引っ込むカタツムリの角目　12fps・48コマ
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
    const inn = pulse(f, 10, 16, 26, 40);
    const len = Math.round(7 - inn * 4.5), sw = Math.round(wave(f, 24) * 0.8 * (1 - inn));
    part(() => {
      art(3, 17, [
        "..tttttttttttttttt",
        "ttttttttttttttttTt",
        "TTTTTTTTTTTTTTTTT."
      ], { t: "#f4c890", T: "#c88c58" });
      box(14, 12, 6, 6, "#f4c890");
      box(15, 11, 4, 1, "#f4c890");
      box(14, 13, 1, 4, "#ffe0b4");
      px(16, 14, "#ff9c90"); px(17, 14, "#ff9c90");
      px(19, 16, "#8a4c28"); px(18, 16, "#8a4c28");
      px(18, 13, "#251728");
    });
    part(() => { line(19, 15, 20, inn > 0.5 ? 15 : 14, "#e0a870"); });
    for (const [x, side] of [[14, -1], [18, 1]]) {
      part(() => {
        const tx = x + side + sw, ty = 11 - len;
        line(x, 11, tx, ty + 1, side < 0 ? "#f4c890" : "#e0a870");
        box(tx - (side < 0 ? 1 : 0), ty - 1, 2, 2, "#6a3418");
        px(tx - (side < 0 ? 1 : 0), ty - 1, "#ffffff");
      });
    }
    part(() => {
      oval(8, 12.5, 5.4, 5.6, "#f09c30");
      art(4, 9, [
        "..ooooo..",
        ".o.....o.",
        "o..ooo..o",
        "o.o...o.o",
        "o.o.o.o.o",
        "o.o..o..o",
        ".o.o...o.",
        "..o.ooo.."
      ], { o: "#a8501c" });
      line(4, 10, 6, 8, "#ffd070"); px(3, 11, "#ffd070"); px(3, 12, "#ffd070");
    });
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
return body_snail_tentacles_8bit;
},
function(){
const play_mahjong_tile_wall_8bit = (() => {
  // 二段に積まれた麻雀牌の緑の牌山　12fps・48コマ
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

  function tile(x, y) {
    part(() => {
      box(x, y, 3, 2, "#20b060");
      box(x, y, 3, 1, "#6ce89c");
      box(x, y + 2, 3, 3, "#fffaf0");
      box(x + 2, y + 2, 1, 3, "#d4ccc0");
    });
  }
  function scene(f) {
    const t = pulse(f, 6, 16, 28, 40), lift = Math.round(t * 4);
    part(() => {
      box(3, 17, 17, 1, "#2c9458");
      box(2, 18, 19, 2, "#1c7444");
      box(2, 20, 19, 1, "#8a4c28");
      px(5, 18, "#2c9458"); px(11, 19, "#2c9458"); px(17, 18, "#2c9458");
    });
    for (let i = 0; i < 5; i++) tile(2 + i * 4, 13);
    for (let i = 0; i < 4; i++) tile(2 + i * 4, 8);
    if (lift < 3) tile(18, 8 - lift);
    else {
      part(() => {
        const y = 8 - lift;
        art(17, y, [
          ".ggg",
          ".GGG",
          "wwwG",
          "wwwd",
          "wwd.",
          "www."
        ], { g: "#6ce89c", G: "#20b060", w: "#fffaf0", d: "#d4ccc0" });
      });
    }
    if (f >= 16 && f < 28 && f % 6 < 4) { dot(16, 4, "#e79a00"); dot(17, 3, "#e79a00"); dot(16, 8, "#e79a00"); }
    px(7, 16, "#e0343a"); px(15, 11, "#e0343a");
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
return play_mahjong_tile_wall_8bit;
},
function(){
const appl_electric_cheese_grater_8bit = (() => {
  // チーズを細く削り出す電動チーズ削り器　12fps・48コマ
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
    const press = f % 24 < 12 ? 1 : 0;
    part(() => {
      box(12, 7, 8, 13, "#fff0cc");
      box(13, 6, 6, 1, "#fff0cc");
      box(18, 8, 2, 12, "#e4c890");
      box(12, 19, 8, 1, "#b89860");
      box(13, 8, 1, 7, "#ffffff");
      oval(15.5, 11.5, 1.6, 1.6, "#e0343a");
      px(15, 11, "#ff9c90");
      px(15, 16, "#3cc46c"); px(17, 16, "#8b93ad");
    });
    part(() => {
      box(5, 6, 4, 3, "#bcc6e4");
      box(5, 6, 1, 3, "#f4f8ff");
      box(6, 4 + press, 2, 2, "#ffd020");
      box(4, 2 + press, 6, 2, "#e0343a");
      box(5, 2 + press, 2, 1, "#ff8a80");
    });
    part(() => {
      for (let y = 9; y <= 14; y++) {
        for (let x = 3; x <= 11; x++) {
          const hole = (x + y * 2 - Math.floor(f / 2) + 48) % 4 === 0 && y % 2 === 1;
          px(x, y, hole ? "#4a5078" : y === 9 ? "#f4f8ff" : y >= 13 ? "#8b93ad" : "#c8d2ee");
        }
      }
      box(3, 9, 1, 6, "#7c86ac");
    });
    part(() => art(2, 17, [
      "....yyy....",
      "..yyYyyyy..",
      ".yyyyyYyyo.",
      "oyYyoyyyooo"
    ], { y: "#ffd434", Y: "#fff29c", o: "#e89c10" }));
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 4) % 12;
      if (p < 6) {
        const x = 4 + k * 3, y = 15 + Math.floor(p / 2);
        dot(x, y, "#f0b000"); dot(x + 1, y, "#e08800");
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
return appl_electric_cheese_grater_8bit;
},
function(){
const stat_wax_seal_warmer_stove_8bit = (() => {
  // 封蝋スプーンを温める小さな木製蝋炉　12fps・48コマ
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
    const fl = [0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 6];
    part(() => {
      box(5, 11, 11, 8, "#b86c30");
      box(4, 19, 13, 2, "#8a4c28");
      box(4, 11, 13, 1, "#e09c54");
      box(6, 12, 1, 7, "#d8883c");
      box(14, 12, 2, 7, "#8a4c28");
    });
    art(8, 13, [".kkkk.", "kkkkkk", "kkkkkk", "kkkkkk", "kkkkkk", "kkkkkk"], { k: "#3c1c24" });
    box(9, 17, 4, 2, "#f4f8ff"); box(12, 17, 1, 2, "#bcc6e4");
    const fx = 10 + fl;
    px(fx, 13 + (f % 8 < 3 ? 1 : 0), "#ff7a1c");
    box(10, 14, 2, 3, "#ffa820"); px(fx, 14, "#ffd434"); box(10, 15, 2, 2, "#ffe860"); px(11 - fl, 16, "#ffffff");
    part(() => {
      line(14, 9, 20, 6, "#e8b030");
      line(15, 9, 20, 7, "#b07818");
      box(19, 5, 2, 3, "#8a4c28"); px(19, 5, "#c07c40");
    });
    part(() => {
      box(5, 7, 11, 2, "#ffcc40");
      box(6, 9, 9, 1, "#d89818");
      box(7, 10, 7, 1, "#b07818");
      box(6, 6, 9, 2, "#d8243c");
      box(8, 5, 5, 1, "#d8243c");
      const g = 7 + Math.floor(f / 6) % 7;
      px(g, 6, "#ff9ca0"); px(g + 1, 6, "#ffffff");
      px(5, 7, "#fff0a0");
    });
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 8) % 16;
      if (p < 11) dot(8 + k * 5 + [0, 1, 0, -1][Math.floor(p / 3) % 4], 3 - Math.floor(p / 5), "#a89cc0");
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
return stat_wax_seal_warmer_stove_8bit;
},
function(){
const furn_vinyl_listening_stand_8bit = (() => {
  // レコードを前面に飾る木製リスニング台　12fps・48コマ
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
    part(() => {
      oval(14, 7.5, 5, 5, "#2c2438");
      oval(14, 7.5, 2, 2, "#e0642c");
      px(17, 5, "#8c80ac"); px(16, 4, "#8c80ac");
    });
    part(() => {
      box(5, 2, 10, 10, "#fff0cc");
      box(6, 3, 8, 3, "#5a48a8");
      box(6, 6, 8, 2, "#f06c80");
      box(6, 8, 8, 3, "#40286c");
      box(9, 5, 2, 1, "#ffd434"); box(8, 6, 4, 2, "#ffd434");
      box(7, 9, 6, 1, "#ff9c50"); box(8, 10, 4, 1, "#f06c80");
      const s = f % 48 < 20 ? f % 48 : -99;
      for (let y = 3; y < 11; y++) {
        const x = s + 3 - y + 6;
        if (x >= 6 && x <= 13) px(x, y, "#ffffff");
      }
    });
    part(() => {
      box(3, 12, 18, 2, "#c07c40");
      box(3, 12, 18, 1, "#eca860");
      box(4, 14, 16, 5, "#3c1c24");
      box(3, 14, 1, 5, "#a86030"); box(20, 14, 1, 5, "#a86030");
      box(3, 19, 18, 1, "#a86030");
      const spine = ["#e0343a", "#fff0cc", "#2f86e8", "#ffc425", "#3cc46c", "#f06c80", "#bcc6e4", "#9c50d8"];
      const pick = Math.floor(f / 6) % 8;
      for (let i = 0; i < 8; i++) {
        const x = 5 + i + (i > 3 ? 6 : 0);
        if (i > 3 && x > 18) continue;
        box(5 + i * 2 - (i > 4 ? 1 : 0), 14, 1, 5, spine[i]);
        if (i === pick) px(5 + i * 2 - (i > 4 ? 1 : 0), 14, "#ffffff");
      }
      px(5, 20, "#8a4c28"); px(6, 20, "#8a4c28"); px(17, 20, "#8a4c28"); px(18, 20, "#8a4c28");
    });
    if ((f + 24) % 48 < 8) { dot(3, 4, "#e79a00"); dot(2, 4, "#ffc425"); dot(3, 3, "#ffc425"); dot(3, 5, "#ffc425"); }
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
return furn_vinyl_listening_stand_8bit;
},
function(){
const dev_vinyl_cleaning_machine_8bit = (() => {
  // レコード盤の埃を洗う卓上超音波洗浄機　12fps・48コマ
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
    const a = f / N * Math.PI * 2;
    part(() => {
      oval(11.5, 9.5, 7.6, 7.4, "#34283c");
      for (let i = 0; i < 40; i++) px(11.5 + Math.cos(i * Math.PI / 20) * 5.6, 9.5 + Math.sin(i * Math.PI / 20) * 5.6, "#56486c");
      for (let k = 0; k < 2; k++) {
        const b = a * 2 + k * Math.PI;
        for (let d = -0.35; d <= 0.36; d += 0.1) {
          px(11.5 + Math.cos(b + d) * 6.2, 9.5 + Math.sin(b + d) * 6.2, Math.abs(d) < 0.12 ? "#e4dcff" : "#8c80b4");
          px(11.5 + Math.cos(b + d) * 4.6, 9.5 + Math.sin(b + d) * 4.6, "#6a5c8c");
        }
      }
      oval(11.5, 9.5, 3, 3, "#ff7a2c");
      box(11, 9, 2, 1, "#ffd434");
      px(11.5 + Math.cos(a * 2) * 2.2, 9.5 + Math.sin(a * 2) * 2.2, "#fff6dc");
    });
    part(() => {
      box(3, 12, 18, 5, "#dfe6fa");
      box(4, 13, 16, 3, "#2a86d8");
      for (let y = 14; y < 16; y++) {
        for (let x = 4; x < 20; x++) if (Math.hypot(x - 11.5, y - 9.5) <= 7.6) px(x, y, "#1c4c94");
      }
      for (let x = 4; x < 20; x++) px(x, 13, (x + Math.floor(f / 3)) % 5 < 2 ? "#ffffff" : "#8fdcff");
      for (let k = 0; k < 5; k++) {
        const p = (f + k * 5) % 12;
        px([5, 8, 11, 15, 18][k], 15 - Math.floor(p / 4), p % 6 < 3 ? "#ffffff" : "#c4ecff");
      }
    });
    part(() => {
      box(3, 17, 18, 3, "#5b5674");
      box(3, 17, 18, 1, "#8c88ac");
      box(5, 18, 2, 1, f % 24 < 12 ? "#5cf09c" : "#2c9458");
      box(9, 18, 5, 1, "#bcc6e4");
      px(17, 18, "#ffc425"); px(19, 18, "#e0343a");
    });
    px(4, 20, "#322e44"); px(19, 20, "#322e44");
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
return dev_vinyl_cleaning_machine_8bit;
},
function(){
const street_park_water_wheel_play_8bit = (() => {
  // 水を汲み上げて流す公園の木製水遊び樋　12fps・48コマ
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
    part(() => {
      box(12, 7, 2, 12, "#8a4c28");
      box(19, 7, 1, 12, "#8a4c28");
    });
    part(() => {
      box(2, 18, 19, 3, "#2a86d8");
      for (let x = 3; x < 20; x++) if ((x + Math.floor(f / 3)) % 6 < 2) px(x, 19, "#8fdcff");
      box(2, 18, 19, 1, "#6cc4ff");
    });
    part(() => {
      box(9, 4, 12, 3, "#c07c40");
      box(9, 6, 12, 1, "#8a4c28");
      box(10, 4, 10, 1, "#6cc4ff");
      for (let x = 10; x < 20; x++) if ((x + Math.floor(f / 2)) % 4 === 0) px(x, 4, "#ffffff");
    });
    part(() => {
      for (let y = 7; y < 12; y++) {
        px(18, y, (y - Math.floor(f / 2) + 48) % 3 ? "#6cc4ff" : "#ffffff");
        px(19, y, (y - Math.floor(f / 2) + 49) % 3 ? "#2a9cf0" : "#d4f4ff");
      }
    });
    part(() => {
      box(12, 12, 9, 3, "#c07c40");
      box(12, 14, 9, 1, "#8a4c28");
      box(13, 12, 7, 1, "#6cc4ff");
      for (let x = 13; x < 20; x++) if ((x - Math.floor(f / 2) + 48) % 4 === 0) px(x, 12, "#ffffff");
    });
    part(() => {
      for (let y = 15; y < 18; y++) {
        px(14, y, (y - Math.floor(f / 2) + 48) % 3 ? "#6cc4ff" : "#ffffff");
        px(15, y, (y - Math.floor(f / 2) + 49) % 3 ? "#2a9cf0" : "#d4f4ff");
      }
    });
    part(() => {
      const turn = f / N * Math.PI / 2;
      for (let y = 5; y < 19; y++) {
        for (let x = 1; x < 14; x++) {
          const r = Math.hypot(x - 7, y - 11.5);
          if (r <= 5.4 && r > 3.8) px(x, y, y < 11 ? "#eca860" : "#b86c30");
        }
      }
      for (let k = 0; k < 8; k++) {
        const b = turn * 2 + k * Math.PI / 4;
        line(7, 11.5, 7 + Math.cos(b) * 4, 11.5 + Math.sin(b) * 4, "#d8883c");
        px(7 + Math.cos(b) * 5.8, 11.5 + Math.sin(b) * 5.8, "#8a4c28");
      }
      box(6, 11, 3, 2, "#ffc425"); px(6, 11, "#fff0a0");
    });
    const s = f % 8;
    dot(12 - Math.floor(s / 3), 17 - (s < 4 ? 1 : 0), "#2a9cf0");
    dot(17 + Math.floor(s / 3), 17 - (s < 4 ? 1 : 0), "#2a9cf0");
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
return street_park_water_wheel_play_8bit;
},
function(){
const sci_tensegrity_table_model_8bit = (() => {
  // 糸の張力だけで宙に浮かぶテンセグリティ　12fps・48コマ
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

  function plate(y) {
    part(() => {
      box(5, y, 14, 1, "#ffcc80");
      box(3, y + 1, 18, 1, "#eca860");
      box(4, y + 2, 16, 1, "#a86030");
      px(8, y, "#fff0c8"); px(9, y, "#fff0c8"); px(14, y + 1, "#d8883c"); px(6, y + 1, "#d8883c");
    });
  }
  function string(x, y0, y1) {
    for (let y = y0; y <= y1; y++) dot(x, y, "#5c5480");
  }
  function scene(f) {
    const b = Math.round(wave(f, 24) * 1.2 - 0.2);
    const top = 4 + b;
    plate(17);
    part(() => {
      line(16, 16, 18, 14, "#d8883c"); line(18, 14, 18, 12, "#d8883c"); line(18, 12, 12, 9, "#d8883c");
    });
    part(() => {
      line(7, top + 3, 5, top + 6, "#b86c30"); line(5, top + 6, 5, 11 + b, "#b86c30"); line(5, 11 + b, 11, 14 + b, "#b86c30");
    });
    plate(top);
    part(() => {
      box(10, top - 1, 4, 2, "#2f86e8");
      px(10, top - 1, "#8fdcff");
      const lean = Math.floor(f / 8) % 2;
      px(11, top - 2, "#3cc46c"); px(12 + lean, top - 2, "#8ce848"); px(10 + lean, top - 2, "#8ce848");
    });
    string(12, 10, 13 + b);
    string(3, top + 4, 16);
    string(20, top + 4, 16);
    dot(12, 9, "#ffc425"); dot(12, 14 + b, "#ffc425");
    const g = f % 12;
    if (g < 6) dot(12, 10 + Math.min(g, 3 + b), "#e79a00");
    if (f >= 4 && f < 14 && f % 4 < 3) { dot(2, 11, "#e79a00"); dot(21, 11, "#e79a00"); }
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
return sci_tensegrity_table_model_8bit;
},
function(){
const terr_tidal_causeway_poles_8bit = (() => {
  // 満潮で沈む海上の道を示す木杭の浅瀬道　12fps・48コマ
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

  function pole(x, y, h, f) {
    box(x, y - h + 1, 1, h, "#7a3c14");
    box(x, y - h + 1, 1, 2, "#f03c34");
    px(x, y - h + 1, "#ff8c6c");
    const w = Math.floor((f + x * 3 + y) / 6) % 2;
    px(x - 1 - w, y + 1, "#ffffff"); px(x + 1 + w, y + 1, "#ffffff");
  }
  function scene(f) {
    const front = 13 + wave(f, 48) * 5.5;
    part(() => {
      oval(11.5, 13.5, 8.8, 6.4, "#1c8cb4");
      oval(11.5, 6.5, 3, 2.2, "#3cac54");
      box(10, 4, 2, 2, "#1c7460"); px(13, 5, "#6cd468"); box(9, 8, 6, 1, "#e8d8a8");
    });
    for (let y = 9; y <= 19; y++) {
      const half = 0.8 + (y - 9) * 0.24;
      const sunk = Math.abs(y - front) < 2;
      for (let x = 3; x <= 20; x++) {
        const d = Math.abs(x - 11.5);
        if (((x - 11.5) / 8.8) ** 2 + ((y - 13.5) / 6.4) ** 2 > 1.05) continue;
        if (d <= half + 0.3) {
          const joint = y % 3 === 0;
          px(x, y, sunk ? (joint ? "#5cb0c0" : "#98dcdc") : joint ? "#c4ac80" : d > half - 0.7 ? "#dcc898" : "#fcf0cc");
          if (sunk && (x + Math.floor(f / 3) + y) % 5 === 0) px(x, y, "#ffffff");
        } else {
          const w = (x + y * 3 + (x < 11.5 ? -1 : 1) * Math.floor(f / 3) + 48) % 8;
          px(x, y, y % 2 && w < 2 ? "#a8ecf4" : d < half + 2.3 ? "#3cc4d8" : "#1c8cb4");
        }
      }
    }
    pole(9, 10, 3, f); pole(14, 10, 3, f);
    pole(7, 13, 5, f); pole(16, 13, 5, f);
    pole(5, 17, 6, f); pole(18, 17, 6, f);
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
return terr_tidal_causeway_poles_8bit;
},
function(){
const bg_snow_monkeys_hotspring_8bit = (() => {
  // 湯気立つ冬の露天岩風呂に雪が舞う渓谷景　12fps・48コマ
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
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const corner = (x === 2 || x === 20) && (y === 2 || y === 20);
        if (!corner) px(x, y, y < 5 ? "#2c4484" : y < 8 ? "#48689c" : "#eef4ff");
      }
    }
    art(5, 4, [
      "....w..........",
      "...wwm.....w...",
      "..mwmmm...wwm..",
      ".mmmmmmm.mwmmm.",
      "mmmmmmmmmmmmmmm"
    ], { w: "#ffffff", m: "#8ca4d0" });
    art(15, 6, ["..w..", ".wgw.", ".ggg.", "wwggw", "ggggg", "..t.."], { w: "#ffffff", g: "#1c7460", t: "#6a3418" });
    line(2, 11, 6, 8, "#6a3418"); px(4, 7, "#6a3418");
    px(3, 8, "#e0243c"); px(4, 9, "#f0485c"); px(6, 7, "#e0243c"); px(6, 8, "#f0485c"); px(3, 9, "#e0243c");
    px(2, 7, "#3cac54"); px(5, 6, "#3cac54"); px(7, 7, "#3cac54");
    part(() => {
      oval(11.5, 15.5, 8.6, 4, "#3cbccc");
      for (let x = 5; x < 19; x++) if ((x + Math.floor(f / 3)) % 7 < 2) px(x, 17 + (x % 2), "#c4f4f4");
    });
    const bob = f % 24 < 12 ? 0 : 1;
    part(() => {
      art(7, 9 + bob, [
        "..wwww..",
        ".BwwwwB.",
        "eBPPPPBe",
        "eBKPPKBe",
        ".BPrrPB.",
        ".BBPPBB.",
        "BBBBBBBB"
      ], { w: "#ffffff", B: "#a87850", e: "#ffa49c", P: "#ff9c94", K: "#251728", r: "#c83c48" });
    });
    box(6, 16 + bob, 10, 1, "#c4f4f4");
    part(() => {
      oval(3.5, 17, 1.8, 2, "#8880a0"); oval(19, 16.5, 1.8, 2.2, "#8880a0");
      oval(6, 19, 2.4, 1.4, "#6c648c"); oval(11, 19.4, 2.6, 1.2, "#8880a0"); oval(16, 19, 2.4, 1.4, "#6c648c");
      box(3, 15, 2, 1, "#ffffff"); box(18, 14, 2, 1, "#ffffff"); box(5, 18, 2, 1, "#ffffff"); box(10, 18, 3, 1, "#ffffff"); box(15, 18, 2, 1, "#ffffff");
    });
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 7) % 16;
      const x = [4, 16, 18][k] + [0, 1, 1, 0][Math.floor(p / 4)], y = 14 - Math.floor(p / 3);
      px(x, y, "#ffffff"); if (p < 10) px(x, y + 1, "#dcecfc");
    }
    for (let k = 0; k < 7; k++) {
      const x = 3 + (k * 7) % 17, y = 2 + (k * 5 + Math.floor(f * (k % 2 + 1) * 18 / N)) % 18;
      px(x, y, "#ffffff");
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
return bg_snow_monkeys_hotspring_8bit;
}
]);
