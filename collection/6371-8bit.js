window.pixelBatch("6371-8bit",[
function(){
const solar_garden_bollard_8bit = (() => {
  // 太陽光充電の低い庭灯柱　12fps・48コマ
  const S = 24, N = 48;
  const K = "#141428";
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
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
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const glow = (Math.sin(f / 48 * Math.PI * 4 - Math.PI / 2) + 1) / 2;
    part(() => {
      box(10, 14, 4, 5, "#4a4c6c"); box(10, 14, 1, 5, "#8488ac"); box(13, 14, 1, 5, "#30304c");
      box(8, 19, 8, 2, "#4a4c6c"); box(8, 19, 7, 1, "#70749a");
    });
    part(() => {
      box(8, 8, 8, 6, glow > 0.5 ? "#ffb42c" : "#f08420");
      box(10, 9, 4, 4, glow > 0.5 ? "#fff6b8" : "#ffd054");
      if (glow > 0.8) box(11, 10, 2, 2, "#ffffff");
      box(8, 8, 1, 6, "#4a4c6c"); box(15, 8, 1, 6, "#30304c");
      box(8, 13, 8, 1, "#4a4c6c");
    });
    part(() => {
      box(8, 3, 8, 2, "#2c78e4");
      box(6, 5, 12, 2, "#2c2e48");
      box(7, 5, 10, 1, "#60648c");
      px(10, 3, "#1c4ca0"); px(10, 4, "#1c4ca0"); px(13, 3, "#1c4ca0"); px(13, 4, "#1c4ca0");
      const gx = 8 + Math.floor((f % 24) / 2);
      if (gx < 16) { px(gx, 3, "#e8fbff"); px(gx - 1, 4, "#8cd4ff"); }
    });
    // 広がる橙の光
    const r = Math.round(glow * 2);
    for (const d of [-1, 1]) {
      const x = d < 0 ? 6 : 17;
      for (let k = 0; k <= r; k++) {
        dot(x + d * k * 1.4, 10, "#ff9c20");
        dot(x + d * k * 1.4, 8 - k, "#ffc44c");
        dot(x + d * k * 1.4, 12 + k, "#ffc44c");
      }
    }
    for (const [x, h] of [[4, 2], [5, 3], [6, 1], [17, 2], [19, 3], [18, 1]]) {
      for (let j = 0; j < h; j++) dot(x + (j === 2 && f % 24 < 12 ? 1 : 0), 21 - j, j ? "#48a83c" : "#2c703c");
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
return solar_garden_bollard_8bit;
},
function(){
const autumn_mountain_ropeway_8bit = (() => {
  // 紅葉の谷を渡るゴンドラ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1830";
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      for (let y = 3; y <= 20; y++) {
        for (let x = 3; x <= 20; x++) {
          if ((x === 3 || x === 20) && (y === 3 || y === 20)) continue;
          let col = y < 8 ? "#6cbcf4" : "#b4e4fc";
          const far = 11 + Math.round(Math.abs(x - 14) * 0.6);
          if (y >= far) col = y === far ? "#a8a0d0" : "#8c80b8";
          const left = 11 + Math.round((x - 3) * 0.75), right = 13 + Math.round((20 - x) * 0.7);
          const h = Math.min(left, right);
          if (y >= h) {
            const k = (Math.floor((x + (y % 4 < 2 ? 0 : 1)) / 2) + Math.floor(y / 2) * 2) % 3;
            col = ["#e8482c", "#f8a024", "#c42c34"][k];
            if (y === h) col = "#ffd040";
          }
          if (y >= 19 && x > 8 && x < 16) col = y === 19 ? "#8ce0f8" : "#3c94d8";
          px(x, y, col);
        }
      }
    });
    // ロープと赤いゴンドラ
    const cable = (x) => Math.round(8 - (x - 3) * 0.22);
    for (let x = 3; x <= 20; x++) px(x, cable(x), "#3c2c48");
    const gx = (10 + Math.floor(f / 2)) % 24;
    const x0 = gx - 2, cy = cable(Math.max(3, Math.min(20, x0 + 2)));
    const car = ["..K..", "..K..", "rrrrr", "rwRwr", "rwRwr", "RRRRR"];
    car.forEach((row, j) => {
      for (let i = 0; i < 5; i++) {
        const x = x0 + i;
        if (x < 3 || x > 20 || row[i] === ".") continue;
        px(x, cy + j + 1, { K: "#2a1830", r: "#ff5048", w: "#fff4c8", R: "#c81c30" }[row[i]]);
      }
    });
    for (let i = -1; i <= 5; i++) {
      const x = x0 + i;
      if (x < 3 || x > 20) continue;
      if (i === -1 || i === 5) box(x, cy + 3, 1, 4, "#2a1830");
      else px(x, cy + 7, "#2a1830");
    }
    // 舞う紅葉
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x = [5, 17, 10][k] + Math.round(Math.sin(t / 4 + k) * 1.4), y = 3 + Math.floor(t * 17 / 48);
      if (x > 3 && x < 19) { px(x, y, "#e82c20"); px(x + 1, y, "#ffd040"); px(x, y + 1, "#8c1c24"); }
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
return autumn_mountain_ropeway_8bit;
},
function(){
const ice_crystal_bridge_8bit = (() => {
  // 透き通る氷結晶の細橋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#10265c";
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const topY = (x) => Math.round(8 + ((x - 11.5) / 8.5) ** 2 * 6);
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const y = topY(x);
        px(x, y, "#f0feff");
        px(x, y + 1, (x + 1) % 4 < 2 ? "#a0ecff" : "#68ccfc");
        px(x, y + 2, (x + 2) % 5 < 2 ? "#68ccfc" : "#2c80e0");
        px(x, y + 3, "#1c50b0");
      }
      // 垂れる氷柱と橋脚
      for (const [x, len] of [[7, 3], [10, 5], [13, 3], [16, 2]]) {
        const y = topY(x) + 4;
        for (let j = 0; j < len; j++) {
          px(x, y + j, j < len - 1 ? "#68ccfc" : "#c8f6ff");
          if (j < len - 2) px(x + 1, y + j, "#1c50b0");
        }
      }
      box(3, 17, 3, 4, "#2c80e0"); box(3, 17, 1, 4, "#a0ecff");
      box(18, 17, 3, 4, "#1c50b0"); box(18, 17, 1, 4, "#68ccfc");
    });
    // 結晶の角
    part(() => {
      for (const [x, h] of [[4, 3], [19, 3]]) {
        const y = topY(x);
        box(x, y - h, 1, h, "#c8f6ff");
        box(x - 1, y - h + 1, 3, h - 1, "#68ccfc");
        px(x, y - h + 1, "#ffffff");
      }
    });
    // 流れる冷気
    for (let k = 0; k < 6; k++) {
      const x = 3 + (Math.floor(f * 3 / 8) + k * 3) % 18;
      const y = topY(x) - 2 - (k % 2);
      dot(x, y, k % 2 ? "#3ca8f0" : "#7cd0ff");
      dot(x - 1, y, "#b4e8ff");
    }
    const t = f % 24;
    if (t < 8) spark(9, 4, t > 1 && t < 6 ? 2 : 1, "#3ca8f0");
    else if (t >= 12 && t < 20) spark(15, 4, t > 13 && t < 18 ? 2 : 1, "#3ca8f0");
    else dot(12, 4, "#3ca8f0");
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
return ice_crystal_bridge_8bit;
},
function(){
const quilted_puffer_mittens_8bit = (() => {
  // 中綿入りのぷっくり手袋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#3a1020";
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
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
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
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const s = Math.sin(f / 24 * Math.PI * 2);
    const l = Math.round(s), r = Math.round(-s);
    const rows = [
      "....rrr.",
      "...rhhrr",
      "..rhrdrr",
      "..rrdrdr",
      "..rdrrrd",
      "hr.rdrdr",
      "rhrrrdrr",
      "rrrrdrdr",
      ".rrdrrrd",
      "..rrdrdr",
      "..wwwwww",
      ".wwwswww",
      "..wswwsw"
    ];
    const pal = { r: "#e82c40", h: "#ff8a80", d: "#a81034", w: "#fffaf2", s: "#d4cce0" };
    part(() => { art(3, 7 + l, rows, pal); });
    part(() => { art(13, 7 + r, rows.map(row => row.split("").reverse().join("")), pal); });
    // ぬくもりのハート
    const y = 2 + (f % 24 < 12 ? 0 : 1);
    art_post([".p.p.", "pwppp", ".ppp.", "..p.."], 9, y, { p: "#e8385c", w: "#ffc0cc" });
    function art_post(shape, x0, y0, col) {
      shape.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (col[row[i]]) dot(x0 + i, y0 + j, col[row[i]]);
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
return quilted_puffer_mittens_8bit;
},
function(){
const iced_yuzu_honey_tea_8bit = (() => {
  // 輪切りゆずの蜂蜜アイス茶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1c38";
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品は境目にも濃い輪郭を入れて前後を分ける
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = K;
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f / 24 * Math.PI * 2));
    part(() => {
      line(14, 8, 17, 2, "#48c4a0"); line(15, 8, 18, 2, "#2c8c7c");
    });
    part(() => {
      for (let y = 6; y <= 20; y++) {
        const in1 = y > 15 ? 1 : 0;
        const a = 5 + in1, b = 18 - in1;
        for (let x = a; x <= b; x++) {
          let col = y < 8 ? "#e4f6ff" : x > b - 3 ? "#d88414" : y > 16 ? "#f0a018" : "#ffc22c";
          if (x === a || x === b) col = "#c4e8fc";
          if (y === 20) col = "#a4ccec";
          if (y === 8) col = "#ffe070";
          px(x, y, col);
        }
      }
      box(5, 6, 14, 1, "#ffffff");
    });
    // ストローは液面の下にも透ける
    px(14, 8, "#48c4a0"); px(13, 9, "#d4b83c"); px(13, 10, "#d4b83c");
    // ゆずの輪切り
    part(() => {
      art(7, 10 + bob, [
        "..yyy..",
        ".ywwwy.",
        "ywYwYwy",
        "ywwowwy",
        "ywYwYwy",
        ".ywwwy.",
        "..yyy.."
      ], { y: "#ffe428", w: "#fffce0", Y: "#ffd23c", o: "#fff4a0" });
    });
    // 氷
    part(() => {
      box(13, 14 - bob, 4, 4, "#d8f4ff");
      box(13, 14 - bob, 3, 1, "#ffffff"); box(13, 14 - bob, 1, 3, "#ffffff");
      box(14, 17 - bob, 3, 1, "#90c8ec");
    });
    box(6, 10, 1, 5, "#fff6c0");
    for (const [x, k] of [[8, 0], [15, 9], [11, 17]]) {
      const t = (f + k) % 24;
      const y = 19 - Math.floor(t / 2.4);
      if (y >= 10) px(x + (t % 8 < 4 ? 0 : 1), y, "#fffbe0");
    }
    if (f % 24 < 8) spark(3, 5, f % 24 > 1 && f % 24 < 6 ? 2 : 1, "#ffac20");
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
return iced_yuzu_honey_tea_8bit;
},
function(){
const balsa_glider_plane_8bit = (() => {
  // 軽木のゴム飛ばし飛行機  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#edd09e","W":"#fff1d2","d":"#b37d4a","r":"#d93832","R":"#ff7059","b":"#f0cf7b","y":"#ffe073","s":"#dceeff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 24;
    const bob = Math.round(Math.sin(t * Math.PI / 12) * 1.4);
    const body = [
      "............wW...",
      "..........wwrW...",
      ".........wwrww...",
      ".rR....wwwdw..b..",
      ".rR...wwwwww..b..",
      "WWdwwwwwdwwwwrR..",
      "dddyywwwywwwwwr..",
      ".......wwrrWW.b..",
      "........wwrrW.b..",
      ".........wwWW....",
      "..........dd....."
    ];
    paint(body, 2, 5 + bob);
    // Spinning propeller blades
    const ph = t % 6;
    if (ph < 2) { dot(16, 6 + bob, "y"); dot(16, 7 + bob, "b"); dot(16, 13 + bob, "b"); dot(16, 14 + bob, "y"); }
    else if (ph < 4) { dot(17, 8 + bob, "s"); dot(16, 9 + bob, "y"); dot(16, 12 + bob, "y"); dot(17, 13 + bob, "s"); }
    else { dot(16, 8 + bob, "b"); dot(17, 10 + bob, "s"); dot(16, 12 + bob, "b"); }
    if (t % 12 < 6) { dot(1, 9 + bob, "s"); dot(1, 12 + bob, "s"); }

    return canvas;
  };
})();
return balsa_glider_plane_8bit;
},
function(){
const fencing_scoring_box_8bit = (() => {
  // フェンシングの得点ランプ器  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"k":"#252938","d":"#3d455e","l":"#6b7899","m":"#c2d0e6","r":"#cc332e","R":"#ff7060","a":"#691b1e","g":"#1c9e4e","G":"#42f078","e":"#eaffde","n":"#114d2c","y":"#ffd947","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-2), yi = Math.round(y) + (0);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 36;
    const hit = ((t + 10) % 36) >= 6 && ((t + 10) % 36) <= 26;
    const body = [
      "......myym......",
      "..llllllllllll..",
      ".lddddddddddddd.",
      ".ldmmdmmmmdmmmd.",
      ".ldmRrdmmmgGemd.",
      ".ldrrrdmmmgGGmd.",
      ".ldarrdmmmgGGmd.",
      ".ldmmdmddmdmmmd.",
      ".ldddddyydddddd.",
      ".lkkkkkkkkkkkkk.",
      "..dkk......kkd.."
    ];
    paint(body, 3, 6);
    if (!hit) {
      paint(["nn", "gn", "nn"], 13, 10);
      dot(13, 13, "d");
    } else {
      paint(["eG", "WG", "GG"], 13, 10);
      dot(14, 14, "y");
      const sp = t % 4;
      if (sp < 2) { dot(14, 3, "W"); dot(18, 6, "G"); dot(19, 10, "W"); }
      else { dot(12, 4, "y"); dot(17, 4, "W"); dot(19, 11, "G"); }
    }

    return canvas;
  };
})();
return fencing_scoring_box_8bit;
},
function(){
const stained_glass_moon_charm_8bit = (() => {
  // 三日月のステンド飾り  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"k":"#1c1d30","b":"#1f4eb5","B":"#3d96f0","c":"#9ee0ff","i":"#5643cc","g":"#e8b338","G":"#ffe878","W":"#ffffff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 48;
    const sw = Math.round(Math.sin(t * Math.PI / 24));
    const moon = [
      "....cB......",
      "..kBBk......",
      ".kBBk.......",
      ".kcck...G...",
      "kBBbk..gWg..",
      "kibbk...G...",
      "kBBbk.......",
      ".kcckk......",
      ".kBBkBkk....",
      "..kBBcBBkk..",
      "...kBbbbBBk.",
      "....kkkkk..."
    ];
    dot(10, 2, "g"); dot(11, 2, "G"); dot(10, 3, "g");
    dot(10 + sw, 4, "g");
    paint(moon, 5 + sw, 5);
    dot(9 + sw, 17, "g"); dot(9 + sw, 18, "B");
    if (Math.sin(t * Math.PI / 12) > 0.2) dot(4 + sw, 6, "W");
    else dot(15 + sw, 14, "W");

    return canvas;
  };
})();
return stained_glass_moon_charm_8bit;
},
function(){
const wooden_rain_wheel_8bit = (() => {
  // 砂が鳴る回転木製ドラム  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 24;
  const ctx = canvas.getContext("2d");
  const P = {"w":"#8c4c2a","W":"#e09b5e","d":"#542a18","g":"#89b7d6","G":"#d9f3ff","s":"#ffd966","c":"#4fc4ff"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (1), yi = Math.round(y) + (1);
    if (xi >= 0 && xi < 24 && yi >= 0 && yi < 24) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 24, 24);

    const t = frame % 48;
    const drum = [
      "....wWWWWWw...",
      "..wWWdddddWWw.",
      ".wWdGggggggdWw",
      ".wWdggGGGGgdWw",
      "wWdgggggggggdW",
      "wWdgggggggggdW",
      "wWdgggggggggdW",
      "wWdggggsggggdW",
      ".wWdgssssggdWw",
      ".wWdssWWssgdWw",
      "..wWWdddddWWw.",
      "....dwwwwwd..."
    ];
    paint(drum, 4, 5);
    // Rotating wooden spoke hub cross
    const ph = Math.floor(t / 12) % 4;
    if (ph % 2 === 0) {
      paint(["w", "w", "W", "w", "w"], 10, 8);
      paint(["wWWww"], 8, 10);
    } else {
      dot(8, 8, "w"); dot(9, 9, "w"); dot(10, 10, "W"); dot(11, 11, "w"); dot(12, 12, "w");
      dot(12, 8, "w"); dot(11, 9, "w"); dot(9, 11, "w"); dot(8, 12, "w");
    }
    // Falling beads & cyan ripple arcs
    const by = 8 + (t % 5);
    dot(9, by, "s"); dot(12, 8 + ((t + 2) % 5), "c");
    if (t % 12 < 6) { dot(2, 9, "c"); dot(2, 11, "c"); dot(19, 9, "c"); dot(19, 11, "c"); }
    else { dot(1, 10, "G"); dot(20, 10, "G"); }

    return canvas;
  };
})();
return wooden_rain_wheel_8bit;
},
function(){
const braided_hemp_cord_8bit = (() => {
  // 撚り合わせた太い麻紐巻き  12fps
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 20;
  const ctx = canvas.getContext("2d");
  const P = {"d":"#69472c","m":"#a87d4c","h":"#d9b57c","H":"#f7e1b5"};
  function dot(x, y, k) {
    if (!k || k === "." || !P[k]) return;
    const xi = Math.round(x) + (-2), yi = Math.round(y) + (-1);
    if (xi >= 0 && xi < 20 && yi >= 0 && yi < 20) {
      ctx.fillStyle = P[k];
      ctx.fillRect(xi, yi, 1, 1);
    }
  }
  function paint(rows, ox, oy) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) dot(ox + i, oy + j, r[i]);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, 20, 20);

    const t = frame % 40;
    const sw = Math.round(Math.sin(t * Math.PI / 20));
    const coil = [
      "...hHhHhHhH...",
      ".mHhdddddHhm..",
      ".hHhmHmHmHhm..",
      ".dmHmHmHmHmd..",
      ".hHhHhHhHhHh..",
      ".dmHmHmHmHmd..",
      ".hHhHhHhHhHh..",
      ".dmmHmHmHmmdh.",
      "..ddmHmHmdd...",
      "...ddddddd...."
    ];
    paint(coil, 3, 6);
    // Unraveling loose fiber tail waving right
    dot(15, 13, "h"); dot(16, 13, "H"); dot(17, 14 + sw, "m"); dot(18, 14 + sw, "H");
    dot(19, 13 + sw, "h"); dot(19, 15 + sw, "d");

    return canvas;
  };
})();
return braided_hemp_cord_8bit;
}
]);
