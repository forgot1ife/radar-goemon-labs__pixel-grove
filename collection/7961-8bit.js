window.pixelBatch("7961-8bit",[
function(){
const lava_pillar_basalt_arch_8bit = (() => {
  // 赤く溶けた脈が覗く黒岩の溶岩アーチ　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const glow = 0.5 + 0.5 * Math.sin(a * 2);
    const hot = glow > 0.66 ? "#ffe04a" : glow > 0.33 ? "#ffa81f" : "#ff6a14";
    const mid = glow > 0.5 ? "#ff4a14" : "#d42a14";
    part(() => {
      art(2, 3, [
        "......hhhRhh........",
        "....hhRRRRRRRRr.....",
        "...hRRRRRRRRRRRr....",
        "..hRRRRRRRRRRRRRr...",
        "..hRRRRr....hRRRRr..",
        ".hRRRr........RRRr..",
        ".hRRr..........RRr..",
        ".hRRr..........RRrr.",
        ".RRRr..........hRrr.",
        ".hRRr..........RRRr.",
        "hRRRr..........RRRr.",
        "hRRRr..........hRRrr",
        "hRRr............RRrr",
        "hRRRr..........hRRrr",
        "RRRRr..........RRRrr",
        "hRRRRr........hRRRrr",
        "RRRRRr........RRRRrr",
        "rrrrrr........rrrrrr"
      ], { h: "#6e5e80", R: "#463a58", r: "#2e2440" });
    });
    // 内側を走る溶岩の脈
    const veins = [[5, 19], [5, 18], [4, 17], [4, 16], [5, 15], [5, 14], [5, 13], [4, 12], [4, 11], [5, 10], [5, 9], [6, 8], [7, 7], [8, 6], [9, 6], [10, 5], [11, 5], [12, 6], [13, 6], [14, 5], [15, 6], [16, 7], [17, 8], [18, 9], [18, 10], [19, 11], [19, 12], [18, 13], [18, 14], [19, 15], [19, 16], [18, 17], [18, 18], [19, 19]];
    veins.forEach(([x, y], i) => px(x, y, (i + Math.floor(f / 3)) % 8 < 3 ? hot : mid));
    [[3, 16], [6, 6], [15, 5], [20, 14]].forEach(([x, y]) => px(x, y, mid));
    // 足元の溶岩だまり
    part(() => {
      rect(8, 21, 8, 1, mid);
      rect(10, 21, 3, 1, hot);
    });
    // 火の粉
    [[10, 0], [13, 7], [8, 13], [15, 3]].forEach(([x, s], i) => {
      const k = (f / 2 + s) % 12;
      dot(x + Math.round(Math.sin(k + i)), 19 - k, k < 6 ? "#ff9a1f" : "#e8381c");
    });
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return lava_pillar_basalt_arch_8bit;
},
function(){
const bg_terracotta_rooftops_dusk_8bit = (() => {
  // 橙の瓦屋根が海へ続く夕暮れの港町見晴し　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }

  const scene = function (f, a) {
    // 夕空と海
    part(() => {
      const sky = ["#5a3a90", "#5a3a90", "#8c4aa0", "#c85a90", "#ee6a6a", "#ff8a4a", "#ffb048", "#ffd25a"];
      for (let y = 2; y <= 21; y++) {
        for (let x = 2; x <= 21; x++) {
          if ((x === 2 || x === 21) && (y === 2 || y === 21)) continue;
          px(x, y, y < 10 ? sky[y - 2] : "#3a5aa8");
        }
      }
    });
    ell(15.5, 9, 3, 2.6, "#fff08a");
    rect(2, 10, 20, 4, "#3a5aa8");
    rect(2, 10, 20, 1, "#c8628a");
    // 海面のきらめき
    [[15, 11], [17, 12], [13, 13], [19, 11], [14, 12], [6, 11], [10, 12]].forEach(([x, y], i) => {
      if ((Math.floor(f / 4) + i * 2) % 6 < 3) rect(x, y, 2, 1, i < 5 ? "#ffd25a" : "#8ab4ee");
    });
    px(3 + Math.floor(f / 6), 4, "#e8a0c0"); rect(4 + Math.floor(f / 6), 4, 3, 1, "#e8a0c0");
    // 重なる瓦屋根の家
    const house = (x, y, w, wall, roof, hi) => {
      part(() => {
        rect(x, y + 3, w, 21 - y - 2, wall);
        for (let j = 0; j < 3; j++) rect(x + 2 - j, y + j, w - 4 + j * 2, 1, j % 2 ? roof : hi);
      });
    };
    house(2, 12, 7, "#f0c890", "#b83a20", "#e86a38");
    house(15, 13, 7, "#e8b078", "#a83020", "#d85a30");
    house(7, 15, 9, "#fff0c8", "#c84a24", "#f4813c");
    // 灯る窓
    [[4, 17, 0], [18, 18, 14], [9, 19, 26], [13, 19, 6], [4, 20, 34], [19, 20, 40]].forEach(([x, y, s]) => {
      rect(x, y, 2, 2, (f + 48 - s) % 48 < 30 ? "#ffd21f" : "#7a4a60");
    });
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return bg_terracotta_rooftops_dusk_8bit;
},
function(){
const origami_paper_boat_race_8bit = (() => {
  // 水路に浮かべて息で競う折り紙ボート競走　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    // 浅い水路
    part(() => {
      rect(2, 3, 20, 2, "#c89058");
      rect(2, 19, 20, 2, "#a86c38");
      rect(2, 5, 20, 14, "#4aaef0");
      rect(2, 5, 20, 1, "#2a80cc");
      rect(2, 12, 20, 1, "#2a80cc");
    });
    for (let y = 7; y <= 17; y += 5) {
      for (let x = 2; x <= 21; x++) {
        const k = (x + Math.floor(f / 2) + y * 3) % 8;
        if (k < 3) px(x, y + (k === 1 ? 1 : 0), "#a8e4ff");
      }
    }
    const boat = (x, y, pal) => part(() => art(x, y, [
      ".....H......",
      "....HHm.....",
      "...HHHmm....",
      "..HHHHmmm...",
      "M....Hm....m",
      "MMMMMMMMMMmm",
      ".MMMMMMMMmm.",
      "..mmmmmmmm.."
    ], pal));
    const d1 = Math.round(Math.sin(a) * 3), b1 = Math.round(Math.sin(a * 3) * 0.6);
    const d2 = -d1, b2 = Math.round(Math.sin(a * 3 + 2) * 0.6);
    boat(6 + d1, 4 + b1, { H: "#ff8a66", M: "#e8382c", m: "#a8181c" });
    boat(6 + d2, 13 + b2, { H: "#fff6a0", M: "#ffd21f", m: "#d8880c" });
    // 風の筋
    const w = Math.floor(f / 2) % 6;
    for (const [x, y] of [[3, 8], [3, 16]]) {
      const bx = x + d1 * (y < 12 ? 1 : -1) + 2;
      for (let i = 0; i < 3; i++) if ((i + 6 - w) % 6 < 4) dot(Math.max(2, bx - i), y, "#ffffff");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return origami_paper_boat_race_8bit;
},
function(){
const electric_window_exhaust_fan_8bit = (() => {
  // 窓枠に収まる双子羽根のツイン換気扇　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    part(() => {
      rect(3, 3, 18, 12, "#f4f7fc");
      rect(2, 4, 20, 10, "#f4f7fc");
      rect(2, 13, 20, 1, "#b8c4dc");
      rect(3, 14, 18, 1, "#94a2c0");
    });
    const rot = f / 8 * (Math.PI * 2 / 5);
    for (const [cx, dir] of [[7, 1], [16, 1]]) {
      for (let y = 4; y <= 13; y++) {
        for (let x = cx - 5; x <= cx + 5; x++) {
          const dx = x - cx, dy = y - 8.5, r = Math.hypot(dx, dy);
          if (r > 4.7) continue;
          let c = "#56648a";
          if (r < 4) {
            const u = (((Math.atan2(dy, dx) - rot * dir - r * 0.16) / (Math.PI * 2 / 5)) % 1 + 1) % 1;
            c = u < 0.55 ? "#6ccaf8" : "#1c2442";
          }
          px(x, y, c);
        }
      }
      rect(cx - (cx > 12 ? 1 : 0), 8, 2, 2, "#ffffff");
    }
    px(11, 4, "#2fc44a"); px(12, 4, "#2fc44a");
    // 吹き出す風
    [5, 11, 17].forEach((x, i) => {
      for (let k = 0; k < 5; k++) {
        if ((k - Math.floor(f / 2) + i * 2 + 48) % 6 >= 3) continue;
        const sx = x + Math.round(Math.sin(k * 0.9) * 1.2);
        dot(sx, 17 + k, "#3aa8e8");
        dot(sx + 1, 17 + k, "#8cd8ff");
      }
    });
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return electric_window_exhaust_fan_8bit;
},
function(){
const wax_pastel_scraper_comb_8bit = (() => {
  // クレヨン画を引っかく木製の模様くし　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const tilt = Math.round(Math.sin(a) * 1.3);
    const off = y => Math.round(tilt * (11.5 - y) / 9);
    part(() => {
      const put = (x, y, c) => px(x + off(y), y, c);
      for (let y = 4; y <= 19; y++) {
        for (let x = 5; x <= 18; x++) {
          const c = x <= 6 || y <= 5 ? "#f4c078" : x >= 17 || y >= 18 ? "#b8743a" : "#e0a056";
          put(x, y, c);
        }
      }
      // 上は細歯、下は大きなギザ、左は波、右は角歯
      for (let x = 5; x <= 17; x += 2) { put(x, 3, "#f4c078"); put(x, 2, "#f4c078"); }
      for (let x = 5; x <= 17; x += 4) {
        for (let i = 0; i < 4; i++) if (x + i <= 18) put(x + i, 20, "#b8743a");
        put(x + 1, 21, "#b8743a"); put(x + 2, 21, "#b8743a");
      }
      for (let y = 4; y <= 19; y++) {
        const k = (y - 4) % 6;
        if (k >= 1 && k <= 4) put(4, y, "#e0a056");
        if (k === 2 || k === 3) put(3, y, "#e0a056");
        if ((y - 4) % 5 < 3) { put(19, y, "#b8743a"); put(20, y, "#b8743a"); }
      }
    });
    const q = (x, y, c) => px(x + off(y), y, c);
    // 木目
    for (let x = 7; x <= 16; x++) {
      q(x, 8 + Math.round(Math.sin(x * 0.55)), "#b8743a");
      q(x, 14 + Math.round(Math.sin(x * 0.5 + 2)), "#b8743a");
    }
    // 吊り穴と塗り跡
    for (const [x, y] of [[11, 10], [12, 10], [11, 11], [12, 11]]) q(x, y, "#6a3a1c");
    for (const [x, c] of [[7, "#e8382c"], [10, "#2f8cee"], [13, "#2fc44a"]]) { q(x, 17, c); q(x + 1, 17, c); q(x + 1, 16, c); }
    // 走る光沢
    const s = f % 48;
    if (s < 30) {
      for (let y = 4; y <= 19; y++) {
        const x = s + 2 - Math.floor(y / 2);
        if (x >= 6 && x <= 17) q(x, y, "#fff0c8");
      }
    }
    spark(19, 4, f >= 30 && f < 40 ? (f < 33 || f > 36 ? 1 : 2) : 0, "#ffd94a");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return wax_pastel_scraper_comb_8bit;
},
function(){
const nursery_changing_table_8bit = (() => {
  // 柔らかなマットと籠が並ぶおむつ替え台　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    part(() => {
      for (const x of [3, 19]) rect(x, 8, 2, 14, "#fff6e4");
      rect(3, 12, 18, 2, "#fff6e4");
      rect(3, 13, 18, 1, "#d8bc94");
      rect(3, 20, 18, 1, "#fff6e4");
      rect(4, 8, 1, 14, "#d8bc94");
      rect(20, 8, 1, 14, "#d8bc94");
    });
    // 水玉マット
    part(() => {
      rect(5, 9, 14, 3, "#8cd8e8");
      rect(5, 9, 14, 1, "#c4f0f8");
      for (let x = 6; x <= 17; x += 3) px(x, 10, "#ffffff");
      for (let x = 8; x <= 17; x += 3) px(x, 11, "#ffffff");
    });
    // ふんわり弾むクッション
    const h = Math.max(0, Math.sin(a * 2));
    const sq = Math.sin(a * 2) < -0.6 ? 1 : 0;
    const cy = 5 - Math.round(h * 2) + sq;
    part(() => {
      rect(8 - sq, cy, 8 + sq * 2, 4 - sq, "#ff9ab8");
      rect(9 - sq, cy, 4, 1, "#ffd0dc");
      rect(8 - sq, cy + 3 - sq, 8 + sq * 2, 1, "#e06a90");
      px(11, cy + 1, "#fff0a0"); px(12, cy + 1, "#fff0a0");
    });
    // 籐の籠
    for (const x of [6, 13]) {
      part(() => {
        rect(x, 16, 5, 4, "#d89a4c");
        for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2) px(x + i, 17 + j, "#a86a28");
        rect(x, 15, 5, 1, "#f4c478");
      });
    }
    rect(7, 14, 2, 1, "#ffffff"); rect(14, 14, 3, 1, "#ffd94a");
    px(6 + Math.floor(f / 4) % 4 * 3, 10, "#fff0a0");
    spark(18, 4, h > 0.8 ? 1 : 0, "#ffb820");
    spark(5, 3, h > 0.8 ? 1 : 0, "#ff6f8b");
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return nursery_changing_table_8bit;
},
function(){
const radar_speed_gun_8bit = (() => {
  // 球速や車速を測る青い持ち手スピードガン　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    const b = Math.round(Math.max(0, Math.sin(a * 4)) * 0.6);
    // 握り手
    part(() => {
      art(4, 12, [
        "..BBBBd",
        "..BCBBd",
        ".BCBBd.",
        ".BCBBd.",
        "BCBBd..",
        "BBBBd..",
        "BBBBd..",
        "kkkkk.."
      ], { B: "#1f7ae0", C: "#6cc4ff", d: "#1552af", k: "#3a3450" });
      px(11, 13, "#ffb820"); px(11, 14, "#ffb820"); px(11, 15, "#c07a14"); px(10, 15, "#c07a14");
    });
    // 本体と円錐の送信口
    part(() => {
      rect(3 + 1 - b, 6, 8, 7, "#2f8cee");
      rect(2 + 1 - b, 7, 1, 5, "#2f8cee");
      rect(3 + 1 - b, 6, 8, 2, "#7cd0ff");
      rect(3 + 1 - b, 11, 8, 2, "#1552af");
      for (let i = 0; i < 4; i++) rect(11 + 1 - b + i, 6 - Math.floor(i / 1.5), 1, 7 + Math.floor(i / 1.5) * 2, i === 3 ? "#ffc938" : i === 0 ? "#3a4668" : "#c8d4ec");
    });
    rect(4 + 1 - b, 8, 5, 3, "#143a28");
    const n = Math.floor(f / 8) % 3;
    rect(5 + 1 - b, 9, 1 + n, 1, "#6cff7a");
    px(9 + 1 - b, 12, f % 12 < 6 ? "#ff4a3a" : "#8a1a18");
    // 測定波
    for (let w = 0; w < 2; w++) {
      const k = (f + w * 6) % 12;
      const x = 17 + Math.floor(k / 2.6), h = 2 + Math.floor(k / 2);
      for (let y = -h; y <= h; y++) {
        const bend = Math.abs(y) > h * 0.6 ? -1 : 0;
        dot(x + bend, 9 + y, w ? "#2f8cee" : "#1fb8e8");
      }
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return radar_speed_gun_8bit;
},
function(){
const fresnel_lens_focus_8bit = (() => {
  // 同心円の溝が太陽を集めるフレネル板　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  const scene = function (f, a) {
    // 背後から差す光
    [4, 8, 12, 16, 19].forEach((y, i) => {
      for (let x = 2; x <= 6; x++) {
        if ((x - Math.floor(f / 2) + i + 48) % 4 !== 3) { dot(x, y, "#ffa81f"); }
      }
    });
    // 同心円の溝を持つ平レンズ
    part(() => {
      for (let y = 2; y <= 21; y++) {
        for (let x = 4; x <= 15; x++) {
          const r = Math.hypot((x - 9.5) / 5.3, (y - 11.5) / 9.6);
          if (r > 1) continue;
          const c = r > 0.84 ? "#5aa8d8" : r > 0.66 ? "#e4faff" : r > 0.5 ? "#62bce4" : r > 0.32 ? "#d0f4ff" : r > 0.17 ? "#6cc4e8" : "#ffffff";
          px(x, y, c);
        }
      }
    });
    const g = Math.floor(f / 3) % 8;
    px(7 + (g > 3 ? 1 : 0), 5 + g, "#ffffff"); px(7 + (g > 3 ? 1 : 0), 4 + g, "#ffffff");
    // 一点へ収束する光線
    [4, 8, 15, 19].forEach((y, i) => {
      const n = 8;
      for (let k = 0; k <= n; k++) {
        const x = 13 + k * 6 / n, yy = y + (11.5 - y) * k / n;
        dot(x, yy, (k - Math.floor(f / 2) + i + 48) % 4 === 0 ? "#fff08a" : "#f08c0c");
      }
    });
    for (let x = 14; x <= 18; x++) dot(x, 12, "#ffd21f");
    // 焦点
    const p = [2, 2, 3, 3, 2, 2][Math.floor(f / 4) % 6];
    for (let k = 1; k <= p; k++) {
      const c = k === 1 ? "#fff08a" : "#e8700c";
      dot(19, 12 - k, c); dot(19, 12 + k, c);
      if (k < 3) { dot(19 - k, 12, c); dot(19 + k, 12, c); }
    }
    dot(19, 12, "#ffffff");
    if (p > 2) { dot(18, 11, "#ffd21f"); dot(20, 11, "#ffd21f"); dot(18, 13, "#ffd21f"); dot(20, 13, "#ffd21f"); }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return fresnel_lens_focus_8bit;
},
function(){
const esophagus_swallow_tube_8bit = (() => {
  // 波打って運ぶ食道のぜん動管　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }

  const scene = function (f, a) {
    const by = 1 + (f % 24) * 0.92;
    const inner = y => {
      let w = 2.2;
      for (const c of [by, by - 22, by + 22]) {
        const d = y - c;
        if (Math.abs(d) <= 3) w = Math.max(w, 4.6 - Math.abs(d) * 0.6);
        else if (d < -3 && d >= -7) w = Math.min(w, 0.6);
      }
      return w;
    };
    part(() => {
      for (let y = 2; y <= 21; y++) {
        const w = inner(y);
        const out = w + 3.2;
        for (let x = Math.ceil(11.5 - out); x <= Math.floor(11.5 + out); x++) {
          const u = x - 11.5, d = Math.abs(u);
          let c;
          if (d <= w) c = "#8a2448";
          else if (d <= w + 1.2) c = "#ffc0c8";
          else if (d > out - 1.1) c = u < 0 ? "#f0708c" : "#b83c64";
          else c = (y + (u < 0 ? 0 : 2)) % 4 === 0 ? "#e05a7c" : "#ff8ca4";
          px(x, y, c);
        }
      }
    });
    // 飲み込まれた丸い塊
    for (const c of [by, by - 22, by + 22]) {
      if (c < -2 || c > 25) continue;
      const y = Math.round(c);
      const put = (x, yy, col) => { if (yy >= 2 && yy <= 21) px(x, yy, col); };
      for (let j = -2; j <= 2; j++) {
        const h = Math.abs(j) === 2 ? 1.5 : 3;
        for (let x = Math.ceil(11.5 - h); x <= Math.floor(11.5 + h); x++) put(x, y + j, j === 2 || x >= 14 ? "#c07a14" : "#ffc938");
      }
      put(10, y - 1, "#fff0a0"); put(11, y - 1, "#fff0a0"); put(10, y, "#fff0a0");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return esophagus_swallow_tube_8bit;
},
function(){
const biohazard_autoclave_bag_8bit = (() => {
  // 熱で色が変わる滅菌インジケータ帯　12fps・48コマ
  const S = 25, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の縁取りで輪郭を締める
  function outline() {
    const src = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!src[i] && ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S])) g[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    outline();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
    dot(x, y, "#ffffff");
  }

  const scene = function (f, a) {
    const t = f % 48;
    // 伸びたテープ
    const heat = Math.max(0, Math.min(1, (t - 6) / 18, (46 - t) / 8));
    const tone = heat > 0.75 ? "#6a3414" : heat > 0.45 ? "#9c5a24" : heat > 0.15 ? "#c89458" : "#e8d4ac";
    part(() => {
      for (let x = 9; x <= 21; x++) {
        for (let y = 14; y <= 20; y++) {
          if (x === 21 && y % 2) continue;
          const stripe = (x + y) % 5 < 2;
          const reach = x >= 21 - heat * 11;
          px(x, y, stripe ? (reach ? tone : "#e8d4ac") : y === 20 ? "#d4dcec" : "#ffffff");
        }
      }
    });
    // 丸巻きロール
    part(() => {
      ell(9, 11, 7.2, 8.6, "#d4dcec");
      ell(8.4, 10.6, 6.4, 7.8, "#ffffff");
      for (let y = 3; y <= 19; y++) {
        for (let x = 2; x <= 16; x++) {
          const r = Math.hypot((x - 8.5) / 6.6, (y - 10.8) / 8);
          if (r <= 1 && r > 0.62 && (x + y) % 6 < 2) px(x, y, "#e4c890");
        }
      }
      ell(9, 11, 3.2, 4, "#c89458");
      ell(9, 11, 2.2, 2.9, "#5a3a58");
      ell(9.4, 11.5, 1.2, 1.8, "#8a6a80");
    });
    // 完了の合図
    if (t >= 24 && t < 38) {
      const r = t < 27 || t > 34 ? 1 : 2;
      spark(19, 9, r, "#ff9a1f");
      dot(17, 4, "#2fc44a"); dot(18, 5, "#2fc44a"); dot(19, 4, "#2fc44a"); dot(20, 3, "#2fc44a");
    }
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * Math.PI * 2);
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!g[i]) continue;
      ctx.fillStyle = g[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return biohazard_autoclave_bag_8bit;
}
]);
