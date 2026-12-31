window.pixelBatch("8721-8bit",[
function(){
const ani_picasso_bug_8bit = (() => {
  // 虹色の幾何学模様を背負うピカソ甲虫　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const wig = f % 16 < 8 ? 0 : 1;
  // 脚と触角
  [[5, 10, -1], [5, 14, 0], [5, 17, 1]].forEach(([x, y, d], i) => {
    const o = i % 2 ? wig : 1 - wig;
    for (const [bx, s] of [[x, -1], [23 - x, 1]]) {
      px(bx, y, "#4c5c98"); px(bx + s, y + d, "#4c5c98"); px(bx + s * 2, y + d + o, "#4c5c98");
    }
  });
  px(9, 3, "#4c5c98"); px(8, 2 + wig, "#ffc830"); px(14, 3, "#4c5c98"); px(15, 2 + wig, "#ffc830");
  ell(11.5, 6, 4, 3, "#2c3868");
  px(9, 5, "#ffffff"); px(14, 5, "#ffffff"); px(10, 5, "#64e0b0"); px(13, 5, "#64e0b0");
  ell(11.5, 13.5, 7, 7.2, "#14a878");
  ell(10.5, 12, 4.8, 4.8, "#2cd898");
  rect(11, 9, 2, 12, "#0c5c54");
  const spot = (x, y, c, core) => { rect(x, y, 3, 3, "#1c1430"); px(x + 1, y, c); px(x, y + 1, c); px(x + 2, y + 1, c); px(x + 1, y + 2, c); px(x + 1, y + 1, core); };
  spot(7, 10, "#ffcc20", "#e82c40"); spot(14, 10, "#ffcc20", "#e82c40");
  spot(6, 15, "#e82c40", "#ffcc20"); spot(15, 15, "#e82c40", "#ffcc20");
  rect(9, 14, 2, 2, "#e82c40"); rect(13, 14, 2, 2, "#e82c40");
  rect(9, 18, 2, 1, "#ffcc20"); rect(13, 18, 2, 1, "#ffcc20");
  const u = f % 48 - 6;
  const rainbow = ["#ff7890", "#ffd850", "#ffffff", "#70f0ff", "#c890ff"];
  if (u >= 0 && u < 24) {
    for (let i = 0; i < 5; i++) {
      const x = 4 + u - i, y = 9 + i;
      if (((x - 11.5) / 6.5) ** 2 + ((y - 13.5) / 6.7) ** 2 <= 1) dot(x, y, rainbow[i]);
    }
  }
  dot(8, 8 + (f % 48 < 24 ? 0 : 1), "#d8fff0");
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
return ani_picasso_bug_8bit;
},
function(){
const food_mexican_elote_corn_8bit = (() => {
  // チーズと赤い香辛料を塗った串刺し焼き玉蜀黍　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 串
  for (let i = 0; i < 6; i++) { px(3 + i, 20 - i, "#e8b468"); px(4 + i, 20 - i, "#a86c30"); }
  // 剥いた皮
  art(5, 10, ["LL....", ".LLl..", "..LLl.", "...Lll"], { L: "#b4e050", l: "#5c9c2c" });
  art(11, 17, ["ll..", "LLl.", ".LLl", "..Ll"], { L: "#b4e050", l: "#5c9c2c" });
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = x + 23 - y, b = x + y - 23;
    const w = a < 18 || a > 34 ? 2 : a > 32 ? 3 : 4;
    if (a < 16 || a > 36 || Math.abs(b) > w) continue;
    let c = (x % 2 + y % 2) === 0 ? "#fff078" : b > 2 ? "#d8780c" : "#ffc41c";
    if ((x + 2 * y) % 7 === 0) c = "#b85c10";
    px(x, y, c);
  }
  // クリームと粉チーズ、チリ
  [[11, 12], [12, 12], [13, 13], [14, 12], [14, 11], [14, 9], [15, 9], [16, 10], [17, 9], [17, 6], [18, 6], [19, 7], [12, 14], [16, 7]].forEach(([x, y]) => px(x, y, "#fffaf0"));
  [[12, 11], [16, 8], [13, 10], [18, 8], [11, 14], [15, 11], [17, 5]].forEach(([x, y]) => px(x, y, "#e82c20"));
  // ライム
  art(13, 15, ["gGGGGGGg", "gWLWLWLg", ".gLWLWg.", "..gggg.."], { G: "#d8fc80", g: "#2c8c2c", L: "#8cd838", W: "#f4ffd0" });
  for (const [sx, d] of [[5, 0], [9, 16], [20, 32]]) {
    const u = (f + d) % 48;
    const sy = (sx > 10 ? 12 : 9) - Math.floor(u / 8);
    for (let k = 0; k < 3; k++) if (u < 40 || k < 1) dot(sx + Math.round(Math.sin((k + u / 4) * 1.4) * 0.8), sy - k, "#a89cc0");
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
return food_mexican_elote_corn_8bit;
},
function(){
const tool_hat_block_wooden_8bit = (() => {
  // 優雅な丸頭を形作る帽子職人の木製ハット型　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  for (let y = 3; y <= 16; y++) {
    const half = y < 10 ? Math.round(Math.sqrt(Math.max(0, 1 - ((10 - y) / 7.6) ** 2)) * 8) : 8;
    for (let x = 12 - half; x <= 11 + half; x++) {
      const u = (x - 11.5) / half;
      let c = u < -0.6 ? "#f4cc8c" : u < 0.3 ? "#e4ac68" : u < 0.7 ? "#c88444" : "#9c5c30";
      // 回転する木目
      const lon = Math.asin(Math.max(-1, Math.min(1, u))) + f / 48 * Math.PI * 2 / 3;
      const grain = ((lon * 3 / (Math.PI * 2 / 3)) % 3 + 3) % 3;
      if (grain < 0.3 && y > 5) c = u < 0.3 ? "#c07c40" : "#80441c";
      px(x, y, c);
    }
  }
  const gl = Math.round(Math.sin(f / 48 * Math.PI * 2) * 2);
  rect(7 + gl, 6, 2, 2, "#fff4d0"); px(7 + gl, 8, "#fff4d0"); px(9 + gl, 5, "#fff4d0");
  rect(4, 13, 16, 2, "#e82c40");
  rect(4, 13, 6, 1, "#ff8478");
  rect(17, 13, 3, 2, "#a01430");
  const tx = 5 + (f % 48 < 24 ? Math.floor(f % 24 / 2) : 12 - Math.floor(f % 24 / 2));
  for (let x = 5; x < 20; x += 3) px(x, 14, "#fff0c0");
  dot(tx, 13, "#ffffff");
  art(14, 15, ["Rr", ".Rr", ".Rr"], { R: "#e82c40", r: "#a01430" });
  rect(9, 17, 6, 2, "#8c4c24");
  rect(6, 19, 12, 2, "#b8743c");
  rect(6, 19, 12, 1, "#e0a460");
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
return tool_hat_block_wooden_8bit;
},
function(){
const bld_japanese_tea_roasting_shop_8bit = (() => {
  // 軒先で焙じ茶を煎る香り豊かな木造のお茶屋　12fps・48コマ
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
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  // 瓦屋根
  rect(6, 3, 10, 1, "#8c9cc0");
  rect(4, 4, 14, 1, "#5c6c94");
  rect(3, 5, 16, 2, "#45547c");
  for (let x = 4; x < 19; x += 2) px(x, 6, "#8c9cc0");
  rect(2, 7, 18, 1, "#8c9cc0");
  rect(4, 8, 14, 12, "#74402c");
  rect(5, 8, 12, 1, "#fff0c8");
  for (let x = 6; x < 17; x += 2) px(x, 8, "#74402c");
  rect(5, 10, 9, 9, "#f4c474");
  for (let x = 6; x < 14; x += 2) rect(x, 10, 1, 9, "#4c2820");
  // 緑の暖簾
  for (let x = 5; x <= 13; x++) {
    const sway = Math.sin(f / 48 * Math.PI * 4 + x * 0.7) > 0.3 ? 1 : 0;
    const gap = (x - 5) % 3 === 2;
    rect(x, 10, 1, gap ? 2 : 4 + sway, gap ? "#1c6c40" : "#2ca458");
  }
  rect(5, 10, 9, 1, "#80dc80");
  px(9, 11, "#ffffff"); px(8, 12, "#ffffff"); px(10, 12, "#ffffff"); px(9, 12, "#d8ffd8");
  rect(3, 20, 16, 1, "#a8a4bc");
  // 焙煎籠
  rect(15, 16, 6, 1, "#ffe0a0");
  rect(15, 17, 6, 2, "#c89048");
  px(16, 18, "#8c5820"); px(18, 17, "#8c5820"); px(20, 18, "#8c5820");
  rect(16, 19, 4, 2, "#4c3448");
  dot(17, 20, f % 8 < 4 ? "#ff8c20" : "#ffd040"); dot(18, 20, f % 8 < 4 ? "#ffd040" : "#ff5020");
  dot(17, 16, "#6c8c30"); dot(19, 16, "#8c6c28");
  for (let k = 0; k < 4; k++) {
    const u = (f + k * 12) % 48;
    const y = 15 - Math.floor(u / 4);
    const x = 18 + Math.round(Math.sin(u / 6) * 1.4);
    dot(x, y, "#c4bcd8"); dot(x + 1, y, "#8c82a8");
    if (u > 12 && u < 36) { dot(x, y - 1, "#e8e4f4"); dot(x + 1, y - 1, "#a89cc0"); }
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
return bld_japanese_tea_roasting_shop_8bit;
},
function(){
const eq_brass_compass_greaves_8bit = (() => {
  // 膝に羅針盤が輝く冒険航海士の革すね当て　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗りの外周を暗色で縁取り、光や粒は最後に重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const edge = !g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S]);
      const c = g[i] || (edge ? K : "");
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    for (const [x, y, c] of post) {
      if (x < 0 || y < 0 || x >= S || y >= S) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
  const a = f / 48 * Math.PI * 2;
  for (const x of [2, 13]) {
    art(x, 11, [
      ".LBBBBBd.",
      ".LByyyBd.",
      ".YYYYYYy.",
      ".LBbYbBd.",
      ".LBbYbBd.",
      "..LBYBd..",
      "..LBYBd..",
      "..YYYYy..",
      ".LBBBBBd."
    ], { L: "#c47c40", B: "#8c4c28", b: "#6c3420", d: "#4c2420", Y: "#ffd048", y: "#c8881c" });
    ell(x + 4, 7, 3.7, 3.7, "#e8a828");
    ell(x + 4, 7, 2.7, 2.7, "#fff8e0");
    px(x + 3, 3, "#fff098"); px(x + 4, 3, "#fff098"); px(x + 5, 3, "#fff098");
    px(x + 4, 5, "#40386c"); px(x + 4, 9, "#40386c"); px(x + 2, 7, "#40386c"); px(x + 6, 7, "#40386c");
    const ang = x === 2 ? a : a + Math.PI * 2 / 3 * Math.sin(a) * 0.3;
    for (let r = 1; r <= 2; r++) {
      px(x + 4 + Math.sin(ang) * r, 7 - Math.cos(ang) * r, "#e8202c");
      px(x + 4 - Math.sin(ang) * r, 7 + Math.cos(ang) * r, "#3468d8");
    }
    px(x + 4, 7, "#40202c");
  }
  if (f % 24 < 8) { dot(4, 4, "#ffffff"); dot(15, 4, "#ffffff"); dot(4, 17, "#fff0a0"); dot(15, 17, "#fff0a0"); }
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
return eq_brass_compass_greaves_8bit;
},
function(){
const nat_sea_palm_kelp_8bit = (() => {
  // ウミヤシ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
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

  function scene(f) {
  const w = Math.sin(f * Math.PI / 24 * 2);
  const top = Math.round(w);
  // しなる太い茎
  for (let y = 7; y <= 17; y++) {
    const dx = Math.round(w * (17 - y) / 10);
    px(10 + dx, y, '#b4a63c'); px(11 + dx, y, '#86762a'); px(12 + dx, y, '#54481c');
    if (y % 3 === 0) px(11 + dx, y, '#54481c');
  }
  // 南国ヤシ状の葉房
  const fronds = [
    [[11, 6], [8, 4], [5, 5], [3, 8], [3, 12]],
    [[11, 6], [9, 7], [7, 9], [6, 13]],
    [[11, 6], [10, 3], [7, 2]],
    [[11, 6], [13, 3], [16, 2]],
    [[11, 6], [14, 4], [17, 5], [19, 8], [19, 12]],
    [[11, 6], [13, 7], [15, 9], [16, 13]]
  ];
  fronds.forEach((p, k) => {
    const s = Math.sin(f * Math.PI / 12 - k * 0.9);
    for (let i = 1; i < p.length; i++) {
      const a = i - 1 === 0 ? top : Math.round(w + s * (i - 1) / (p.length - 1) * 0.8);
      const b = Math.round(w + s * i / (p.length - 1) * 0.8);
      const x0 = Math.max(2, Math.min(20, p[i - 1][0] + a)), x1 = Math.max(2, Math.min(20, p[i][0] + b));
      line(x0, p[i - 1][1] + 1, x1, p[i][1] + 1, '#4f6a1e');
      line(x0, p[i - 1][1], x1, p[i][1], k < 4 && i < 3 ? '#b9c94a' : '#86a02c');
    }
  });
  rect(10 + top, 6, 3, 2, '#d8d85c');
  // 濡れた磯岩
  art(3, 16, [
    '.....hHHHh.......',
    '...hHrrrrrHhHh...',
    '..hrrrrrrrrrrrHh.',
    '.drrrddrrrrdrrrd.',
    'dddddddddddddddd.'
  ], { H: '#a9bccc', h: '#7890a8', r: '#4c5670', d: '#343850' });
  // 寄せる波
  for (let x = 2; x <= 20; x++) {
    const h = Math.sin(x * 0.8 - f * Math.PI / 12);
    px(x, 20, '#1f78c0');
    if (h > 0.2) px(x, 19, h > 0.8 ? '#f4fdff' : '#4fc4e8');
  }
  if (f % 24 < 8) { const k = f % 24; dot(4 - Math.floor(k / 4), 17 - Math.floor(k / 2), '#4fc4e8'); dot(18 + Math.floor(k / 4), 16 - Math.floor(k / 3), '#4fc4e8'); }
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
return nat_sea_palm_kelp_8bit;
},
function(){
const mon_teru_teru_cloud_imp_8bit = (() => {
  // 照る照る精　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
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

  function scene(f) {
  const b = Math.round(Math.sin(f * Math.PI / 24 * 2) * 0.5 + 0.5);
  const sway = Math.round(Math.sin(f * Math.PI / 24 * 2 - 1.2));
  // 雨粒の尾のある白い布
  art(4, 13 + b, [
    '....WWWWw....',
    '...WWWWWww...',
    '..WWWWWWWww..',
    '.WWWwWWWwWww.',
    '.Ww..wWw..ww.'
  ], { W: '#ffffff', w: '#c2d2ee' });
  px(6 + sway, 18 + b, '#c2d2ee'); px(14 + sway, 18 + b, '#c2d2ee');
  // まるい頭と紐飾り
  ell(10, 7 + b, 5.2, 5, '#c2d2ee');
  ell(9.6, 6.6 + b, 4.6, 4.5, '#ffffff');
  px(10, 2 + b, '#e8486a'); px(11, 2 + b, '#e8486a');
  rect(7, 6 + b, 1, 2, '#251728'); rect(12, 6 + b, 1, 2, '#251728');
  if (f % 48 >= 42 && f % 48 < 45) { px(7, 6 + b, '#ffffff'); px(12, 6 + b, '#ffffff'); }
  px(6, 9 + b, '#ff9cb4'); px(13, 9 + b, '#ff9cb4');
  px(9, 9 + b, '#a02c50'); px(10, 10 + b, '#a02c50'); px(11, 9 + b, '#a02c50');
  // 雨雲の襟
  ell(7, 13 + b, 2, 1.4, '#5ab4f0');
  ell(10, 13.4 + b, 2.2, 1.6, '#5ab4f0');
  ell(13, 13 + b, 2, 1.4, '#5ab4f0');
  px(6, 12 + b, '#c0ecff'); px(9, 13 + b, '#c0ecff'); px(13, 12 + b, '#c0ecff');
  rect(7, 14 + b, 7, 1, '#2c70c8');
  // 雨粒
  for (let k = 0; k < 2; k++) {
    const t = (f + k * 8) % 16;
    const x = k ? 17 : 4, y = 15 + Math.floor(t / 3);
    if (y <= 20) { dot(x, y, '#2c90e8'); dot(x, y - 1, '#8cd4ff'); }
  }
  // 小さな太陽星
  const t = f % 24;
  const sx = 17 + (t > 8 && t < 18 ? 1 : 0), sy = 6 - (t > 8 && t < 18 ? 2 : 0);
  spark(sx, sy, t < 4 ? 1 : 2, '#f08c10', '#fff6a0');
  if (t >= 4) { dot(sx - 1, sy - 1, '#ffd030'); dot(sx + 1, sy - 1, '#ffd030'); dot(sx - 1, sy + 1, '#ffd030'); dot(sx + 1, sy + 1, '#ffd030'); }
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
return mon_teru_teru_cloud_imp_8bit;
},
function(){
const char_copper_kettle_smith_8bit = (() => {
  // 鎚起銅器の職人　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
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

  function scene(f) {
  const t = f % 12;
  const lift = [0, 1, 3, 4, 5, 5, 5, 4, 2, 0, 0, 0][t];
  const nod = lift === 0 ? 1 : 0;
  // 職人の体と藍の前掛け
  art(2, 10 + nod, [
    '...ccccc..',
    '..cNNNNcc.',
    '.ccNAAANc.',
    '.cNNAAAAN.',
    '.cNAAAAAA.',
    '.NNAaAAAa.',
    '..NAAAAAa.',
    '..NNAAAaa.',
    '.pppaaapp.',
    '.pp....pp.'
  ], { c: '#e8e0d4', N: '#4a62b4', A: '#2a3c80', a: '#1c285c', p: '#6a4a3c' });
  // 頭（ねじり鉢巻き）
  art(4, 3 + nod, [
    '.kkkk..',
    'kkkkkk.',
    'WWWWWWw',
    'kSSSSSS',
    'sSSSeSS',
    'sSSSSSs',
    '.sWWWs.'
  ], { k: '#5c4038', W: '#ffffff', w: '#b8c4e0', S: '#ffc89c', s: '#d88c68', e: '#251728' });
  // 切り株と当て金
  rect(13, 17, 7, 4, '#a4622c'); rect(13, 17, 7, 1, '#e0a458'); rect(14, 19, 1, 2, '#6c3c1c'); rect(18, 18, 1, 2, '#6c3c1c');
  rect(16, 15, 2, 2, '#5c6074');
  // 赤銅の器
  ell(16.5, 12.5, 4, 3.2, '#c05420');
  ell(15.8, 11.8, 2.8, 2.2, '#ec8434');
  px(14, 11, '#ffd08c'); px(15, 10, '#ffd08c'); px(15, 11, '#fff0d0');
  rect(14, 15, 6, 1, '#883414'); px(20, 12, '#883414');
  if ((f % 24) > 11) { px(18, 12, '#ffb060'); px(17, 13, '#ffb060'); } else { px(19, 13, '#ffb060'); px(18, 11, '#ffb060'); }
  // 腕と金槌
  const hx = 13 - Math.round(lift * 0.3), hy = 8 - lift + nod;
  line(8, 13 + nod, hx - 1, hy + 2, '#e8e0d4');
  line(8, 14 + nod, hx - 1, hy + 3, '#4a62b4');
  px(hx - 1, hy + 2, '#ffc89c'); px(hx, hy + 1, '#ffc89c');
  line(hx, hy + 1, hx + 2, hy, '#c88840');
  rect(hx + 2, hy - 1, 3, 2, '#8890a8'); rect(hx + 2, hy - 1, 3, 1, '#e0e8f4');
  if (t === 9 || t === 10) { spark(19, 7, t === 9 ? 1 : 2, '#f0a010', '#fff8c0'); dot(12, 8, '#f0a010'); }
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
return char_copper_kettle_smith_8bit;
},
function(){
const daily_metal_egg_topper_8bit = (() => {
  // 銀の卵カッター　12fps・48コマ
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, s, c, core) {
    dot(x, y, core || c);
    for (let i = 1; i <= s; i++) { dot(x - i, y, c); dot(x + i, y, c); dot(x, y - i, c); dot(x, y + i, c); }
  }
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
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

  function scene(f) {
  const t = f % 48;
  let ball = 0;
  if (t >= 8 && t < 20) ball = Math.round((t - 8) / 12 * 2);
  else if (t >= 20 && t < 28) ball = 2;
  else if (t >= 28 && t < 32) ball = t < 30 ? 1 : 0;
  const hit = t >= 32 && t < 36 ? 1 : 0;
  // 卵と卵立て
  ell(11, 13.5, 4, 4, '#d8945c');
  ell(10.6, 13, 3.2, 3.6, '#f8cc98');
  px(9, 12, '#fff0d8'); px(9, 13, '#fff0d8'); px(9, 14, '#fff0d8');
  if (t >= 32 || t < 6) { px(8, 12, '#7c4424'); px(9, 11, '#7c4424'); px(10, 12, '#7c4424'); px(11, 11, '#7c4424'); px(12, 12, '#7c4424'); px(13, 11, '#7c4424'); px(14, 12, '#7c4424'); }
  art(6, 15, [
    'CC.......bb',
    'CCCBBBBBbbb',
    '.CBBBBBbbb.',
    '....CBb....',
    '....CBb....',
    '..CCCBbbb..'
  ], { C: '#d8f0ff', B: '#58a8e0', b: '#2c68a8' });
  // 鐘型カップ
  art(7, 7 + hit, [
    '..SHHSs..',
    '.SHWSSSs.',
    'SHWSSSSss',
    'ddddddddd'
  ], { W: '#ffffff', H: '#e8f0fc', S: '#a8b4cc', s: '#78849c', d: '#50586c' });
  // 軸と重り玉
  rect(11, 2, 1, 5 + hit, '#98a4bc');
  const by = 5 - ball + hit;
  ell(11, by, 2.2, 1.4, '#8c98b4');
  rect(10, by - 1, 3, 2, '#c4d0e4'); px(10, by - 1, '#ffffff'); px(9, by, '#e8f0fc');
  rect(10, by + 1, 3, 1, '#606a84');
  if (hit) { spark(4, 9, t < 34 ? 1 : 2, '#e89c10', '#fff8c0'); spark(18, 9, t < 34 ? 2 : 1, '#e89c10', '#fff8c0'); }
  else if (t > 12 && t < 28) spark(17, 4, t % 6 < 3 ? 1 : 0, '#3c90d8', '#ffffff');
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
return daily_metal_egg_topper_8bit;
},
function(){
const fx_retro_pixel_explosion_8bit = (() => {
  // 古典ドット爆風　12fps・48コマ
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
  // 暗色の輪郭を付けて描き出し、光や粒はその上に重ねる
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

  function scene(f) {
  const t = (f + 12) % 48;
  const c = 11;
  const block = (x, y, s, col) => rect(Math.round(x), Math.round(y), s, s, col);
  const dirs = [[0, -1], [0.72, -0.72], [1, 0], [0.72, 0.72], [0, 1], [-0.72, 0.72], [-1, 0], [-0.72, -0.72]];
  // 中央の火球（四角の積み重ね）
  const core = (r, col) => {
    rect(c - r, c - r + 2, r * 2 + 1, Math.max(1, r * 2 - 3), col);
    rect(c - r + 2, c - r, Math.max(1, r * 2 - 3), r * 2 + 1, col);
    rect(c - r + 1, c - r + 1, r * 2 - 1, r * 2 - 1, col);
  };
  if (t < 6) {
    const r = 2 + Math.floor(t / 2) * 2;
    core(r, '#ff9c14'); core(r - 1, '#ffe42c'); core(Math.max(1, r - 3), '#ffffff');
    dirs.forEach((d, i) => { if (i % 2 === 0 && t > 1) block(c + d[0] * (r + 2), c + d[1] * (r + 2), 1, '#ffd420'); });
  } else if (t < 22) {
    const r = t < 14 ? 7 : 6;
    core(r, '#d82c18'); core(r - 2, '#ff8410'); core(r - 4 + (t % 4 < 2 ? 1 : 0), '#ffe42c');
    if (t < 14) core(2, '#fff8d0');
    dirs.forEach((d, i) => {
      const k = r + (i % 2 ? 1 : 0) + Math.floor((t - 6) / 8);
      block(c + d[0] * k - 1, c + d[1] * k - 1, i % 2 ? 2 : 3, i % 2 ? '#ff8410' : '#ffc41c');
    });
    block(c - 5 + (t % 3), c - 4, 2, '#ffe42c'); block(c + 3, c + 2 + (t % 2), 2, '#d82c18');
  } else {
    const p = (t - 22) / 26;
    // 灰色の小煙と飛び散る四角粒
    const smoke = Math.max(1, Math.round(4 * (1 - p)));
    [[-4, -3], [4, -2], [-2, 4], [3, 4]].forEach(([x, y], i) => {
      const s = Math.max(1, smoke + (i % 2 ? 0 : 1));
      block(c + x * (1 + p * 0.6) - s / 2, c + y * (1 + p * 0.6) - s / 2 - p * 2, s, '#8a8494');
      if (s > 2) block(c + x * (1 + p * 0.6) - s / 2, c + y * (1 + p * 0.6) - s / 2 - p * 2, 2, '#c4c0cc');
    });
    dirs.forEach((d, i) => {
      const k = Math.min(8, 5 + p * 5 + (i % 2));
      if (p < 0.85 || i % 2 === 0) block(c + d[0] * k - 0.5, c + d[1] * k - 0.5 + p * p * 2, p < 0.5 ? 2 : 1, ['#ffc41c', '#ff8410', '#d82c18'][i % 3]);
    });
    if (p < 0.45) { core(3, '#ff8410'); core(1, '#ffe42c'); }
    if (p >= 0.8) { core(1, '#ffffff'); }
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
return fx_retro_pixel_explosion_8bit;
}
]);
