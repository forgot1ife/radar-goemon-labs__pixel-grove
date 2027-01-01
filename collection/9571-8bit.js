window.pixelBatch("9571-8bit",[
function(){
const bg_harbor_sea_8bit = (() => {
  // 青い港と水平線　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bp(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) bp(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const tower = [
    ".kkk.",
    "krrrk",
    "kyyyk",
    "kkkkk",
    "kwwsk",
    "krrRk",
    "kwwsk",
    "krrRk",
    "kwwsk"
  ];
  const boat = [
    "...k..",
    "..kW..",
    ".kWWk.",
    "kWWWsk",
    "kkkkkk",
    "rrrrrr",
    ".RRRR."
  ];
  const PAL = { k: K, r: "#e8464a", R: "#a82e44", y: "#ffe24a", w: "#ffffff", s: "#bac8ea", W: "#ffffff" };

  function scene(f) {
    rect(0, 0, 18, 3, "#2c74dc");
    rect(0, 3, 18, 3, "#4c9cf0");
    rect(0, 6, 18, 2, "#7cc4fc");
    rect(0, 8, 18, 2, "#b8e6ff");
    for (let x = 0; x < 18; x += 2) { bp(x, 3, "#2c74dc"); bp(x + 1, 6, "#4c9cf0"); }
    // 流れる白い雲
    const move = Math.floor(f / 2);
    for (const [base, y] of [[1, 2], [15, 6]]) {
      const x = (base + move) % 24 - 6;
      rect(x + 2, y - 1, 3, 1, "#ffffff");
      rect(x, y, 6, 1, "#ffffff");
      rect(x + 1, y + 1, 5, 1, "#cfe8ff");
    }
    // 海
    rect(0, 10, 18, 1, "#7ee0f4");
    rect(0, 11, 18, 3, "#2590d8");
    rect(0, 14, 18, 4, "#1868b8");
    // 灯台と岩
    rect(11, 11, 7, 1, "#7a6a84");
    rect(12, 10, 6, 1, "#9c8ca4");
    rect(12, 12, 6, 1, "#4e4262");
    art(12, 1, tower, PAL);
    if (f % 24 < 8) {
      bp(11, 3, "#fff6a0"); bp(17, 3, "#fff6a0"); bp(10, 3, "#fffce0");
      bp(14, 3, "#ffffff");
    }
    // 波のきらめき
    for (const [x, y, off] of [[1, 11, 0], [9, 12, 7], [15, 14, 13], [2, 16, 18], [11, 15, 4], [8, 17, 10], [14, 17, 21]]) {
      const t = (f + off) % 24;
      const sx = x + Math.round(Math.sin(f * Math.PI / 24 + off));
      if (t < 14) { bp(sx, y, "#8ee4ff"); bp(sx + 1, y, "#8ee4ff"); }
      if (t > 3 && t < 9) bp(sx, y, "#ffffff");
    }
    // ゆれる帆船
    const bob = Math.round(Math.sin(f * Math.PI / 12));
    art(3, 8 + bob, boat, PAL);
    rect(3, 15, 6, 1, "#9ce8fc");
    // かもめ
    const flat = f % 12 < 6;
    for (const [x, y, ph] of [[8, 3, 0], [11, 7, 2]]) {
      const gx = x + Math.round(Math.sin(f * Math.PI / 24 + ph) * 2);
      bp(gx, y, "#ffffff");
      bp(gx - 1, y - (flat ? 0 : 1), "#ffffff");
      bp(gx + 1, y - (flat ? 0 : 1), "#ffffff");
      bp(gx, y + 1, "#2a4a86");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_harbor_sea_8bit;
},
function(){
const bg_festival_night_8bit = (() => {
  // 夏祭りの提灯通り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function bp(x, y, c) {
    if (!c || x < 0 || y < 0 || x > 17 || y > 17 || ((x === 0 || x === 17) && (y === 0 || y === 17))) return;
    g[(y + 3) * S + x + 3] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) bp(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function burst(cx, cy, t, c1, c2) {
    if (t < 4) {
      bp(cx, cy + 4 - t, "#fff6c0");
      bp(cx, cy + 5 - t, "#8a6ab0");
      return;
    }
    if (t > 20) return;
    const r = Math.min(4, 1 + (t - 4) / 3);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      if (t > 16 && k % 2) continue;
      bp(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r + (t > 14 ? 1 : 0)), c1);
      if (t < 15 && r > 2) bp(Math.round(cx + Math.cos(a) * (r - 1.6)), Math.round(cy + Math.sin(a) * (r - 1.6)), c2);
    }
    if (t < 8) bp(cx, cy, "#ffffff");
  }

  function scene(f) {
    rect(0, 0, 18, 7, "#181250");
    rect(0, 7, 18, 4, "#2a1e68");
    rect(0, 11, 18, 3, "#4c2c7a");
    for (const [x, y, off] of [[2, 7, 0], [16, 6, 9], [9, 12, 17], [1, 11, 5]]) if ((f + off) % 24 < 16) bp(x, y, "#fff4c8");
    // 打ち上げ花火
    burst(5, 9, f % 24, "#ff72b4", "#ffe25c");
    burst(12, 9, (f + 12) % 24, "#5ce8e0", "#c8ff72");
    // 提灯の列
    for (let x = 0; x < 18; x++) bp(x, x % 4 === 0 || x % 4 === 3 ? 0 : 1, "#a88ac8");
    [[1, true], [5, false], [10, true], [14, false]].forEach(([x, red], k) => {
      const dx = Math.round(Math.sin(f * Math.PI / 12 + k * 1.4));
      bp(x + 1, 1, "#e8b048");
      rect(x, 2, 3, 1, K);
      rect(x + dx - 1, 3, 5, 3, K);
      rect(x + dx, 3, 3, 3, red ? "#f03c40" : "#fff0dc");
      bp(x + dx + 1, 4, red ? "#ffc85a" : "#ffd060");
      bp(x + dx, 3, red ? "#ff8a70" : "#ffffff");
      rect(x + dx + 2, 4, 1, 2, red ? "#b82240" : "#e0b890");
      rect(x + dx, 6, 3, 1, "#e8b048");
    });
    // 屋台
    for (const x of [0, 12]) {
      for (let i = 0; i < 6; i++) {
        const c = i % 2 ? "#fff0dc" : "#ee4248";
        bp(x + i, 12, c);
        bp(x + i, 13, c);
        if (i % 2 === 0) bp(x + i, 14, c);
      }
      rect(x + 1, 14, 4, 1, "#ffd880");
      rect(x, 15, 6, 1, "#ffb050");
      rect(x, 16, 6, 2, "#8a4630");
      bp(x + 2, 14, f % 12 < 6 ? "#fff6c0" : "#ff9a50");
    }
    // 人影
    rect(6, 16, 6, 2, "#2c1c48");
    const hop = f % 12 < 6 ? 0 : 1;
    for (const [x, y, hair, robe] of [[6, 12 + hop, "#3a2420", "#4a9cf0"], [10, 13 - hop, "#6a3428", "#ff6a9c"]]) {
      rect(x, y - 1, 4, 7, "#2a1c4a");
      rect(x, y, 3, 1, hair);
      rect(x, y + 1, 3, 1, "#ffd0a0");
      bp(x, y + 1, hair);
      rect(x, y + 2, 3, 4, robe);
      rect(x, y + 4, 3, 1, "#ffe25c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_festival_night_8bit;
},
function(){
const furn_wooden_chair_8bit = (() => {
  // 木のダイニング椅子　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const back = [
    "..LLLLLLLLLL..",
    ".LLWWWWWWWWWD.",
    ".LWWWWkkWWWWD.",
    ".DDDDDDDDDDDD.",
    ".LD.LD..LD.LD.",
    ".LD.LD..LD.LD.",
    ".LD.LD..LD.LD.",
    ".LD.LD..LD.LD."
  ];
  const seat = [
    ".LLLLLLLLLLLL.",
    "LLLLLLLLLLLLLL",
    "WWWWWWWWWWWWWD",
    "dddddddddddddd"
  ];
  const PAL = { L: "#ffcd78", W: "#eca253", D: "#c0713a", d: "#8a4a2c", k: "#6a3226" };

  function scene(f) {
    const t = f % 24;
    const hop = t >= 4 && t < 16 ? Math.round(2 * Math.sin((t - 4) * Math.PI / 12)) : 0;
    const squash = t >= 16 && t < 20 ? 1 : 0;
    // 脚
    for (let y = 16; y <= 20; y++) {
      px(5, y - hop, "#eca253");
      px(6, y - hop, "#c0713a");
      px(17, y - hop, "#eca253");
      px(18, y - hop, "#c0713a");
    }
    for (let x = 7; x <= 16; x++) px(x, 17 - hop, "#a85c32");
    art(5, 4 - hop + squash, back, PAL);
    art(5, 12 - hop + squash, seat, PAL);
    // 木肌の温かな光
    const p = (f % 48) - 6;
    for (let y = 2; y <= 20; y++) {
      for (let x = 4; x <= 19; x++) {
        const c = g[y * S + x];
        if (!c || c === "#6a3226") continue;
        const d = x + y - 8 - p;
        if (d === 0) px(x, y, "#fff6cc");
        else if (d === 1 && c !== "#8a4a2c") px(x, y, "#ffe39a");
      }
    }
    // 着地のきらり
    if (squash) {
      px(3, 20, "#ffd45a");
      px(4, 19, "#ffd45a");
      px(20, 20, "#ffd45a");
      px(19, 19, "#ffd45a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_wooden_chair_8bit;
},
function(){
const furn_study_lamp_8bit = (() => {
  // 白いデスクライト　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const shade = [
    "....gg....",
    "..WWWWWs..",
    ".WWWWWWWs.",
    "WWHWWWWWss",
    "WHWWWWWWss",
    "gggggggggg"
  ];
  const book = [
    "PPPPkPPPP",
    "PllPkPllP",
    "PPPPkPPPP",
    "bbbbbbbbb"
  ];
  const PAL = { W: "#f4f6ff", H: "#ffffff", s: "#b4bedc", g: "#7e86ac", P: "#fff6e0", l: "#c0aa90", k: "#9a7a70", b: "#4a88dc" };

  function scene(f) {
    const glow = f % 24 < 12;
    // 読書光
    for (let y = 11; y <= 17; y++) {
      const left = 12 - Math.floor((y - 10) * 0.45);
      const right = 19 + Math.floor((y - 10) * 0.3);
      for (let x = left; x <= right; x++) {
        const t = (x * 3 + y - Math.floor(f / 4) + 48) % 6;
        if (t === 0) post.push([x, y, "#ffd23c"]);
        else if (t === 3 && x > left + 1 && x < right - 1) post.push([x, y, "#ffe88a"]);
      }
    }
    // 台座と2本のアーム
    art(5, 19, ["..WWWW..", "WWWWWWss"], PAL);
    px(4, 20, "#b4bedc");
    for (const [x, y] of [[7, 18], [7, 17], [6, 16], [6, 15], [5, 14], [5, 13], [4, 12]]) {
      px(x, y, "#f4f6ff");
      px(x + 1, y, "#b4bedc");
    }
    for (const [x, y] of [[5, 10], [6, 9], [7, 9], [8, 8], [9, 7], [10, 7], [11, 6]]) {
      px(x, y, "#f4f6ff");
      px(x, y + 1, "#b4bedc");
    }
    art(4, 10, ["gg", "gg"], PAL);
    px(4, 10, "#cfd6f0");
    art(11, 3, shade, PAL);
    art(11, 5, ["gg", "gg"], PAL);
    for (let x = 13; x <= 19; x++) px(x, 9, glow ? "#fff6a8" : "#ffe260");
    px(16, 10, "#ffffff");
    px(15, 10, "#fff6a8");
    px(17, 10, "#fff6a8");
    art(11, 17, book, PAL);
    // ページに映る光
    const p = Math.floor(f / 3) % 16;
    if (p < 9 && g[17 * S + 11 + p] === "#fff6e0") px(11 + p, 17, "#ffe260");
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
return furn_study_lamp_8bit;
},
function(){
const furn_rug_round_8bit = (() => {
  // 丸い編みラグ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const CX = 11.5, CY = 11, RX = 8.5, RY = 5.8;
  // 外周半径の割合, 明色, 暗色, 編み目の数
  const rings = [
    [0.2, "#ffffff", "#ffd8c0", 4],
    [0.4, "#8fd4f4", "#62b4e4", 8],
    [0.57, "#ffffff", "#dce4f8", 10],
    [0.76, "#f2c894", "#d8a46c", 14],
    [0.89, "#ffffff", "#dce4f8", 18],
    [2, "#8fd4f4", "#5aa6da", 22]
  ];

  function scene(f) {
    const ph = f * Math.PI / 12;
    const edge = a => 1 + 0.055 * Math.sin(a * 6 - ph);
    // 厚み（2段）
    for (const [off, c] of [[2, "#8c5c46"], [1, "#d8a878"]]) {
      for (let y = 2; y <= 21; y++) {
        for (let x = 2; x <= 21; x++) {
          const dx = (x - CX) / RX, dy = (y - off - CY) / RY;
          if (Math.hypot(dx, dy) <= edge(Math.atan2(dy, dx))) px(x, y, c);
        }
      }
    }
    // 同心円の編み目
    for (let y = 2; y <= 21; y++) {
      for (let x = 2; x <= 21; x++) {
        const dx = (x - CX) / RX, dy = (y - CY) / RY;
        const a = Math.atan2(dy, dx);
        const r = Math.hypot(dx, dy) / edge(a);
        if (r > 1) continue;
        const i = rings.findIndex(v => r <= v[0]);
        const [, light, dark, n] = rings[i];
        const stitch = Math.floor((a + Math.PI) / (Math.PI * 2) * n + (i % 2) * 0.5) % 2;
        px(x, y, stitch ? dark : light);
      }
    }
    px(11, 11, "#ff8fa8");
    px(12, 11, "#e8607c");
    // ふんわり回る温かな光
    const spin = f * Math.PI / 24 - 2.3;
    for (const [off, r, c] of [[0, 0.68, "#fff4c0"], [0.25, 0.68, "#ffe488"], [-0.25, 0.68, "#ffe488"]]) {
      px(Math.round(CX + Math.cos(spin + off) * RX * r), Math.round(CY + Math.sin(spin + off) * RY * r), c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_rug_round_8bit;
},
function(){
const furn_wall_shelf_8bit = (() => {
  // 壁掛け木製棚　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (!out[y * S + x]) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const pot = [
    "OOOOO",
    "oooor",
    ".Oor.",
    ".Oor."
  ];
  const leafLow = [
    "T.....T",
    "GGd.dGG",
    ".dGGGd."
  ];
  const leafTop = [
    "..T..",
    "T.G.T",
    "GdGdG",
    ".GdG."
  ];
  const books = [
    "RRr....",
    "YYyBBbk",
    "RRrBBbk",
    "RwrBBbk",
    "RwrYYyk",
    "RRrBBbk",
    "YYyBwbk",
    "RRrBBbk"
  ];
  const mug = [
    "wwwww..",
    "wwwwsww",
    "whwhs.w",
    "whhhsww",
    "wwhws..",
    ".wws..."
  ];
  const PAL = {
    T: "#c8ffb0", O: "#f4a070", o: "#dc7048", r: "#a84a38", G: "#72d488", d: "#35906a", P: "#ffa6b8",
    R: "#e4505c", B: "#4a8ce0", b: "#2c5ca8", Y: "#ffd44a", y: "#d89c28", k: K,
    w: "#ffffff", s: "#c4cce8", h: "#ff6c8c"
  };

  function scene(f) {
    // 棚板と金具
    for (let x = 3; x <= 20; x++) {
      px(x, 15, "#ffc579");
      px(x, 16, "#d98e48");
      px(x, 17, "#9a5a34");
    }
    for (const x of [5, 17]) {
      art(x, 18, ["ii", "ii", "i."], { i: "#6a6488" });
      px(x, 18, "#9c98bc");
    }
    // 多肉植物
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    art(3, 8, leafLow, PAL);
    art(4 + sway, 6, leafTop, PAL);
    art(4, 11, pot, PAL);
    art(10, 7, books, PAL);
    art(10, 7, ["RRr"], PAL);
    px(13, 7, "");
    art(15, 9, mug, PAL);
    // 本の背のつや
    const p = f % 48;
    if (p < 16) {
      const y = 8 + Math.floor(p / 2);
      px(10, y, "#ffc0c0");
      px(13, Math.min(14, y + 1), "#b4dcff");
    }
    // マグの湯気
    for (let k = 0; k < 4; k++) {
      if ((k - Math.floor(f / 3) + 16) % 4 === 3) continue;
      post.push([17 + Math.round(Math.sin(k * 1.4 - f * Math.PI / 12)), 7 - k, "#988cbc"]);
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
return furn_wall_shelf_8bit;
},
function(){
const furn_floor_cushion_mint_8bit = (() => {
  // ミントの大クッション　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
    // ぽよんと潰れて伸びる
    const t = f % 24;
    const amp = f < 24 ? 1 : 0.6;
    const sq = Math.sin(t * Math.PI / 6) * Math.max(0, 1 - t / 20) * amp;
    const w = 8.4 + sq * 1.1;
    const h = 11 - sq * 2.2;
    const base = 19.4;
    const mid = base - h * 0.42;
    for (let y = 3; y <= 20; y++) {
      const up = y < mid;
      const ry = h * (up ? 0.58 : 0.42);
      const n = up ? 2.1 : 3.4;
      for (let x = 2; x <= 21; x++) {
        const u = (x - 11.5) / w, v = (y - mid) / ry;
        const d = Math.pow(Math.abs(u), n) + Math.pow(Math.abs(v), n);
        if (d > 1) continue;
        let c = "#98e8c6";
        if (v > 0.55 || (d > 0.62 && u > 0.35)) c = "#5cbea2";
        if (v > 0.82) c = "#43998c";
        if (Math.hypot((u + 0.38) * 1.2, v + 0.45) < 0.42) c = "#cdfbe4";
        px(x, y, c);
      }
    }
    const top = Math.round(mid - h * 0.58);
    const by = top + 3;
    // ふくらみの縫い目
    for (const dir of [-1, 0, 1]) {
      for (let y = by + 1; y <= 18; y++) {
        const k = (y - by) / (18 - by);
        const x = Math.round(11.5 + dir * w * 0.62 * Math.sin(k * Math.PI / 2) + (dir > 0 ? 0 : -0.5));
        if (g[y * S + x]) px(x, y, "#4ea892");
      }
    }
    for (let x = 10; x <= 13; x++) px(x, by, "#3d8c82");
    px(11, by - 1, "#3d8c82");
    px(12, by - 1, "#3d8c82");
    px(11, by, "#eafff5");
    px(8, top + 3, "#ffffff");
    px(7, top + 4, "#ffffff");
    // タグ
    const tx = Math.round(11.5 + w * 0.72) - 1;
    for (let y = 16; y <= 18; y++) {
      px(tx - 1, y, K);
      px(tx, y, "#ffffff");
      px(tx + 1, y, "#ffffff");
    }
    px(tx, 17, "#ff6c8c");
    // 弾んだ時のきらめき
    if (t >= 7 && t < 13) {
      px(3, 8, "#ffd84a");
      px(4, 9, "#ffd84a");
      px(20, 8, "#ffd84a");
      px(19, 9, "#ffd84a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_floor_cushion_mint_8bit;
},
function(){
const furn_kitchen_cabinet_8bit = (() => {
  // 白い食器棚　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const plates = [
    ".ww..",
    "wbbw.",
    "wbbws",
    ".ww.."
  ];
  const PAL = { w: "#ffffff", b: "#4a8ce0", s: "#c4cce8" };

  function scene(f) {
    // 本体と天板
    rect(3, 3, 18, 1, "#ffffff");
    rect(3, 4, 18, 1, "#c4cce8");
    rect(4, 5, 16, 15, "#f6f7ff");
    rect(19, 5, 1, 15, "#c4cce8");
    // ガラス戸
    for (const x of [5, 13]) {
      rect(x, 5, 6, 9, "#8e98c0");
      rect(x, 6, 6, 8, "#a8def4");
      rect(x, 9, 6, 1, "#c98a50");
    }
    rect(11, 5, 2, 9, "#f6f7ff");
    rect(12, 5, 1, 9, "#c4cce8");
    art(6, 5, plates, PAL);
    art(14, 5, plates, PAL);
    // カラフルなマグ
    for (const [x, c, hi] of [[5, "#ee4c54", "#ff9c94"], [8, "#ffc62c", "#ffe88a"], [13, "#3fb468", "#8ce49c"], [16, "#f070a8", "#ffb0d0"]]) {
      rect(x, 11, 2, 3, c);
      px(x + 2, 12, c);
      px(x, 11, hi);
    }
    // 取っ手
    rect(11, 9, 1, 2, "#e0a830");
    rect(12, 9, 1, 2, "#e0a830");
    // ガラスを滑る光
    const pos = 6 + f;
    for (let y = 6; y <= 13; y++) {
      for (let x = 5; x <= 18; x++) {
        if (x === 11 || x === 12) continue;
        const d = x + y - pos;
        if (d === 0 || d === 1) px(x, y, "#ffffff");
        else if (d === -2) px(x, y, "#e0f8ff");
      }
    }
    // 木の天板と引き出し
    rect(3, 14, 18, 1, "#ffc579");
    rect(3, 15, 18, 1, "#b8743c");
    rect(5, 16, 6, 3, "#ffffff");
    rect(13, 16, 6, 3, "#ffffff");
    rect(5, 18, 6, 1, "#c4cce8");
    rect(13, 18, 6, 1, "#c4cce8");
    rect(11, 16, 2, 4, "#aab2d6");
    rect(7, 17, 2, 1, "#8a5a3c");
    rect(15, 17, 2, 1, "#8a5a3c");
    rect(4, 19, 16, 1, "#aab2d6");
    rect(5, 20, 2, 1, "#9a5a34");
    rect(17, 20, 2, 1, "#9a5a34");
    // 清潔なきらり
    const t = f % 24;
    if (t >= 16) {
      px(19, 3, "#fff6a0");
      if (t >= 18 && t < 22) { px(18, 3, "#ffe25c"); px(20, 3, "#ffe25c"); px(19, 2, "#ffe25c"); px(19, 4, "#ffe25c"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_kitchen_cabinet_8bit;
},
function(){
const furn_mirror_vanity_8bit = (() => {
  // 小さなドレッサー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  const bow = [
    "BB...BB",
    "BBBdBBB",
    "B.d.d.B"
  ];
  const PAL = { B: "#ff5f9c", d: "#c83474", G: "#ffd04a", p: "#ff9cc4", P: "#f0649c", w: "#ffffff", v: "#b894f0", V: "#8660c8" };

  function scene(f) {
    // 丸い鏡
    for (let y = 3; y <= 13; y++) {
      for (let x = 6; x <= 17; x++) {
        const d = Math.hypot(x - 11.5, y - 8.2);
        if (d > 5.4) continue;
        let c = d > 4.2 ? (x + y > 21 ? "#f0649c" : "#ff9cc4") : (x + y > 21 ? "#8cccf4" : "#c4ecff");
        if (d <= 4.2) {
          const k = x + y - 8 - (f % 24);
          if (k === 0 || k === 1) c = "#ffffff";
          else if (k === -2) c = "#eefbff";
        }
        px(x, y, c);
      }
    }
    px(9, 6, "#ffffff");
    px(10, 6, "#ffffff");
    px(9, 7, "#ffffff");
    art(8, 2, bow, PAL);
    // 天板・引き出し・脚
    rect(3, 13, 18, 1, "#ffffff");
    rect(3, 14, 18, 1, "#bcc4e2");
    rect(4, 15, 16, 3, "#f2f4ff");
    rect(4, 17, 16, 1, "#c8d0ec");
    rect(8, 15, 1, 3, "#9aa2c8");
    rect(15, 15, 1, 3, "#9aa2c8");
    rect(5, 16, 2, 1, "#e0a020");
    rect(17, 16, 2, 1, "#e0a020");
    rect(4, 18, 2, 3, "#ffffff");
    rect(18, 18, 2, 3, "#ffffff");
    rect(5, 18, 1, 3, "#bcc4e2");
    rect(19, 18, 1, 3, "#bcc4e2");
    // 香水瓶
    art(3, 8, [".G.", ".G.", "pwp", "pwp", "PPP"], PAL);
    art(18, 9, ["GG", "vv", "wv", "VV"], PAL);
    const t = f % 24;
    if (t < 8) {
      px(3, 8, "#ffe25c");
      if (t > 1 && t < 6) px(3, 7, "#fff6a0");
    } else if (t >= 12 && t < 20) {
      px(20, 8, "#ffe25c");
      if (t > 13 && t < 18) px(20, 7, "#fff6a0");
    }
    // ピンクの丸椅子
    rect(8, 15, 8, 4, K);
    rect(9, 15, 6, 1, "#ffc4dc");
    rect(8, 16, 8, 1, "#ff7cb0");
    rect(9, 17, 6, 1, "#d84880");
    rect(9, 18, 1, 3, "#e0a020");
    rect(14, 18, 1, 3, "#e0a020");
    rect(10, 18, 4, 1, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_mirror_vanity_8bit;
},
function(){
const furn_umbrella_stand_8bit = (() => {
  // 傘立てスタンド　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function px(x, y, c) {
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const c = g[i] || ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S] ? K : "");
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  // たたんだ傘の各段 [y, 左端, 幅]（左側の傘）
  const cloth = [[6, 7, 2], [7, 6, 4], [8, 6, 5], [9, 7, 4], [10, 7, 5], [11, 8, 4], [12, 8, 4], [13, 9, 3]];
  // 持ち手（左側の傘）
  const hook = [[7, 5], [7, 4], [6, 3], [5, 3], [4, 4], [4, 5]];

  function umbrella(flip, light, mid, dark, sway, f) {
    const mx = x => flip ? 23 - x : x;
    const lean = y => (y < 9 ? sway : 0) * (flip ? -1 : 1);
    for (const [x, y] of hook) {
      px(mx(x) + lean(y), y, "#e09a50");
      if (y === 3) px(mx(x) + lean(y), y, "#ffc27a");
    }
    for (const [y, x, w] of cloth) {
      for (let i = 0; i < w; i++) {
        const c = i === 0 ? light : i === w - 1 ? dark : mid;
        px(mx(x + i) + lean(y), y, c);
      }
    }
    // 布の折り目とつや
    for (const [x, y] of [[8, 8], [9, 9], [9, 10], [10, 11], [10, 12]]) px(mx(x) + lean(y), y, dark);
    const p = f % 24;
    if (p < 8) {
      const [y, x] = cloth[p];
      px(mx(x + 1) + lean(y), y, "#ffffff");
      if (p > 0) px(mx(cloth[p - 1][1] + 1) + lean(cloth[p - 1][0]), cloth[p - 1][0], light);
    }
  }

  function scene(f) {
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    umbrella(false, "#ff8a80", "#ee3c48", "#a82044", sway, f);
    umbrella(true, "#8cd0ff", "#3284e8", "#2050a8", -sway, (f + 12) % 48);
    // スタンドの口
    rect(7, 12, 10, 1, "#ffffff");
    rect(8, 13, 8, 1, "#565078");
    for (const x of [9, 10, 13, 14]) px(x, 13, x < 12 ? "#a82044" : "#2050a8");
    px(7, 13, "#ffffff");
    px(16, 13, "#c4cce8");
    // 筒
    rect(7, 14, 10, 6, "#f6f7ff");
    rect(8, 20, 8, 1, "#aab2d6");
    rect(14, 14, 2, 6, "#d4daf2");
    rect(16, 14, 1, 6, "#aab2d6");
    rect(8, 14, 1, 6, "#ffffff");
    rect(7, 16, 10, 1, "#62b4e4");
    rect(14, 16, 3, 1, "#3c86c0");
    rect(7, 18, 10, 1, "#ffc62c");
    rect(14, 18, 3, 1, "#d8961c");
    // スタンドのつや
    const y = 14 + Math.floor((f % 24) / 3);
    if (y <= 19) {
      px(10, y, "#ffffff");
      px(10, Math.max(14, y - 1), "#ffffff");
    }
    // 雨上がりのしずく
    const d = f % 24;
    if (d < 12) px(5, 8 + Math.floor(d), "#5cc4f4");
    if (d >= 12) px(19, 8 + d - 12, "#5cc4f4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_umbrella_stand_8bit;
}
]);
