window.pixelBatch("9521-8bit",[
function(){
const fx_level_up_pillar_8bit = (() => {
  // 昇格の光柱　12fps・24コマ
  const S = 24, N = 24;
  const K = "#7a3308";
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
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const pal = { O: "#f27a0c", G: "#ffae14", Y: "#ffdf48", W: "#fff6a8" };
    // 足元の光の輪（奥側）
    art(3, 14, [
      ".....OGGGGGGO.....",
      "..OGGO......OGGO..",
      ".OGO..........OGO."
    ], pal);
    // 真っ直ぐ立ち昇る光の柱（上端は光の筋が伸び縮みする）
    const tone = ["#f27a0c", "#ffae14", "#ffdf48", "#fff6a8", "#ffffff"];
    const base = [1, 2, 4, 4, 2, 1];
    const off = [0, 3, 6, 1, 4, 7];
    const tops = [6, 3, 2, 3, 2, 7];
    for (let i = 0; i < 6; i++) {
      const top = tops[i] + Math.round(Math.sin(f * Math.PI / 6 + i * 2.1));
      for (let y = Math.max(2, top); y <= 18; y++) {
        const p = (y + f * 2 + off[i]) % 8;
        const v = base[i] + (p < 2 ? 1 : p === 4 || p === 5 ? -1 : 0);
        px(9 + i, y, tone[Math.max(0, Math.min(4, v))]);
      }
    }
    // 足元の光の輪（手前側）
    art(3, 17, [
      "OGO............OGO",
      ".OGO..........OGO.",
      "..OGGY......YGGO..",
      ".....OGYYYYGO....."
    ], pal);
    const ring = [[3, 17], [4, 18], [6, 19], [9, 20], [14, 20], [17, 19], [19, 18], [20, 17], [19, 16], [17, 15], [6, 15], [4, 16]];
    for (const k of [f % 12, (f + 6) % 12]) px(ring[k][0], ring[k][1], "#ffffff");
    // 立ちのぼる星粒
    [[5, 0], [18, 6], [4, 9], [19, 3]].forEach(([x, o], n) => {
      const p = (f + o) % 12;
      const y = 14 - p - (n > 1 ? 1 : 0);
      dot(x, y, "#f27a0c");
      if (p > 1 && p < 9) {
        dot(x - 1, y, "#ffae14"); dot(x + 1, y, "#ffae14");
        dot(x, y - 1, "#ffae14"); dot(x, y + 1, "#f27a0c");
        dot(x, y, "#ffdf48");
      }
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
return fx_level_up_pillar_8bit;
},
function(){
const fx_confetti_party_8bit = (() => {
  // お祝い紙吹雪　12fps・36コマ
  const S = 24, N = 36;
  const K = "#2a1838";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const tint = {
      r: ["#f0344a", "#ff8a8a"], b: ["#2a78ee", "#7cc4ff"], y: ["#ffb814", "#ffe866"],
      g: ["#24b454", "#86ea7c"], p: ["#f455b8", "#ffa8e0"]
    };
    const shapes = [
      [[-1, 0], [0, 0], [1, 0]],
      [[-1, 1], [0, 1], [0, 0], [1, 0]],
      [[0, -1], [0, 0], [0, 1]],
      [[-1, 0], [0, 0], [0, 1], [1, 1]]
    ];
    const bits = [
      [5, 0, "r"], [10, 6, "b"], [15, 1, "g"], [18, 10, "p"], [6, 9, "y"],
      [17, 2, "y"], [12, 12, "p"], [5, 13, "b"], [14, 9, "r"], [9, 15, "g"]
    ];
    bits.forEach(([x, o, col], n) => {
      const y = 3 + Math.floor((o + f * 17 / 36) % 17);
      const cx = x + Math.round(Math.sin(f * Math.PI / 9 + n * 1.7));
      const s = (Math.floor(f / 3) + n) % 4;
      shapes[s].forEach(([dx, dy], i) => px(cx + dx, Math.min(20, y + dy), tint[col][i === 0 ? 1 : 0]));
    });
    // まん中で弾む金の星
    const bob = Math.round(Math.sin(f * Math.PI / 9));
    stamp(8, 7 + bob, [
      "...Y...",
      "..YWY..",
      "YYWWYYY",
      ".YWYYY.",
      "..YYY..",
      ".YY.OO.",
      ".Y...O."
    ], { Y: "#ffc81e", W: "#fff6b0", O: "#ee8a10" });
    [[3, 4, 0], [20, 7, 4], [4, 18, 8], [19, 19, 2]].forEach(([x, y, o]) => {
      const p = (f + o) % 12;
      if (p < 6) {
        dot(x, y, "#ee8a10");
        if (p > 1 && p < 5) { dot(x - 1, y, "#ffb814"); dot(x + 1, y, "#ffb814"); dot(x, y - 1, "#ffb814"); dot(x, y + 1, "#ffb814"); }
      }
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
return fx_confetti_party_8bit;
},
function(){
const fx_dark_aura_8bit = (() => {
  // 闇の揺らめき　12fps・24コマ
  const S = 24, N = 24;
  const K = "#12031c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const tongues = [[5, 10.5, 1.9, 0], [8.4, 14.5, 2.2, 2], [12.2, 16.5, 2.5, 4.2], [16, 12.5, 2.2, 1], [19, 9, 1.4, 3.3]];
    const m = new Set();
    for (let y = 2; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const rise = 20 - y;
        let on = ((x - 11.5) / 8.4) ** 2 + ((y - 17.6) / 3) ** 2 <= 1;
        for (const [c, h, w, p] of tongues) {
          const hh = h + Math.sin(f * Math.PI / 6 + p) * 1.4;
          if (on || rise > hh) continue;
          const t = rise / hh;
          const cx = c + Math.sin(t * 5.5 - f * Math.PI / 6 + p) * 1.7 * t;
          if (Math.abs(x - cx) <= w * (1 - t * t) + 0.15) on = true;
        }
        if (on) m.add(y * 24 + x);
      }
    }
    const inner = s => new Set([...s].filter(i => s.has(i - 1) && s.has(i + 1) && s.has(i - 24) && s.has(i + 24)));
    const mid = inner(m), core = inner(mid);
    for (const i of m) {
      const x = i % 24, y = Math.floor(i / 24);
      let c = (x + y + f) % 6 === 0 ? "#e8a0ff" : "#ac44f0";
      if (mid.has(i)) c = "#7424bc";
      if (core.has(i)) {
        // 中心部を下から上へうねる紫の筋
        const swirl = (y + f + Math.round(Math.sin(x * 0.9 + f * Math.PI / 12) * 2) + 48) % 6;
        c = swirl < 1 ? "#8a2cd0" : swirl < 2 ? "#541490" : "#22063a";
      }
      px(x, y, c);
    }
    // 舞い上がる赤い火の粉
    [[3, 0], [7, 9], [14, 4], [20, 12], [10, 6]].forEach(([x, o]) => {
      const p = (f + o) % 16;
      const y = 18 - p;
      const sx = x + Math.round(Math.sin(p * 0.8 + o) * 0.8);
      dot(sx, y, p % 6 < 3 ? "#ff6a2a" : "#ff2848");
      if (p < 11) dot(sx, y + 1, "#c01030");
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
return fx_dark_aura_8bit;
},
function(){
const fx_holy_ray_8bit = (() => {
  // 聖なる祝福光　12fps・48コマ
  const S = 24, N = 48;
  const K = "#8a520c";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 天から降る十字の閃光
    const big = f % 12 < 6;
    art(7, 2, [
      "....GG....",
      big ? "....YY...." : "....GG....",
      big ? "...YWWY..." : "....YY....",
      "GGYWWWWYGG",
      "GGYWWWWYGG",
      big ? "...YWWY..." : "....YY....",
      big ? "....YY...." : "....GG....",
      "....GG...."
    ], { G: "#ffb414", Y: "#ffe458", W: "#ffffff" });
    // ひらひら舞い降りる白い光の羽根
    const featherL = [
      "WW....",
      "WWWW..",
      "WsWWW.",
      ".WsW..",
      "WWWsW.",
      ".WWWsW",
      "....Ws"
    ];
    const featherR = featherL.map(row => row.split("").reverse().join(""));
    [[4, featherR, 8, -1], [14, featherL, 32, 1]].forEach(([x, rows, o, side]) => {
      const p = (f + o) % 48;
      const fx = x + Math.round(Math.sin(p * Math.PI / 12) * 0.6 - side * 0.4);
      const fy = 8 + Math.floor(p * 6 / 48);
      if (p < 3 || p > 44) {
        stamp(fx + 1, fy + 2, [".Y.", "YWY", ".Y."], { Y: "#ffd030", W: "#ffffff" });
        return;
      }
      stamp(fx, fy, rows, { W: "#ffffff", s: "#a8c4ff" });
      // 羽根の軸
      const qx = side > 0 ? fx + 6 : fx - 1;
      dot(qx, fy + 7, "#8a520c");
      dot(qx + side, fy + 8, "#8a520c");
    });
    // 降り注ぐ光の筋
    [[10, 0], [13, 3], [11, 5], [12, 7]].forEach(([x, o], n) => {
      const y = 11 + ((o + Math.floor(f / 2)) % 8);
      dot(x + (n % 2), y, "#f09000");
      dot(x + (n % 2), y - 1, "#ffc428");
      if (y > 12) dot(x + (n % 2), y - 2, "#ffe070");
    });
    [[4, 3, 0], [19, 3, 6], [3, 19, 9], [20, 18, 3]].forEach(([x, y, o]) => {
      const p = (f + o) % 12;
      if (p < 7) {
        dot(x, y, "#e89400");
        if (p > 1 && p < 5) { dot(x - 1, y, "#ffb814"); dot(x + 1, y, "#ffb814"); dot(x, y - 1, "#ffb814"); dot(x, y + 1, "#ffb814"); }
      }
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
return fx_holy_ray_8bit;
},
function(){
const fx_smoke_poof_8bit = (() => {
  // 変身の煙玉　12fps・24コマ
  const S = 24, N = 24;
  const K = "#3a3460";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function disc(cx, cy, r, c) {
    if (r <= 0) return;
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) {
      for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // [コマ, 広がり, 大きさ]　先頭は煙が出そろった状態
    const keys = [[0, 1.02, 1.03], [5, 0.96, 0.98], [9, 1.1, 0.94], [12, 1.24, 0.68], [14, 1.05, 0.55], [16, 0.35, 0.8], [19, 0.8, 0.96], [21, 1.07, 1.08], [24, 1.02, 1.03]];
    let i = 0;
    while (f >= keys[i + 1][0]) i++;
    const [t0, a0, b0] = keys[i], [t1, a1, b1] = keys[i + 1];
    const u = (f - t0) / (t1 - t0);
    const spread = a0 + (a1 - a0) * u, size = b0 + (b1 - b0) * u;
    const puffs = [[-2.6, -3.6, 3.4], [3.1, -3.1, 3.1], [-4.9, 0.7, 3.1], [5, 0.3, 3.1], [-2.7, 3.3, 3.2], [3, 3.5, 3.3], [0, 0, 4.4]];
    for (const [dx, dy, r] of puffs) {
      const cx = 11.5 + dx * spread, cy = 11.6 + dy * spread, rr = r * size;
      disc(cx, cy, rr, "#aab4da");
      disc(cx - 0.5, cy - 0.6, rr - 0.6, "#e6ebff");
      disc(cx - 0.8, cy - 1, rr - 1.6, "#ffffff");
    }
    // はじける星
    [[4, 4, 19], [19, 5, 22], [18, 19, 1], [4, 18, 4]].forEach(([x, y, s]) => {
      const p = (f - s + 24) % 24;
      if (p > 9) return;
      dot(x, y, p < 6 ? "#fff0a0" : "#f09000");
      if (p > 0 && p < 8) {
        dot(x - 1, y, "#f8a400"); dot(x + 1, y, "#f8a400");
        dot(x, y - 1, "#f8a400"); dot(x, y + 1, "#f8a400");
      }
      if (p > 2 && p < 6) {
        dot(x - 2, y, "#e07800"); dot(x + 2, y, "#e07800");
        dot(x, y - 2, "#e07800"); dot(x, y + 2, "#e07800");
      }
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
return fx_smoke_poof_8bit;
},
function(){
const fx_speed_lines_8bit = (() => {
  // 疾走の風筋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#1c2e62";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 先が巻いた二本の大きな風。筋の切れ目が右へ流れる
    const gust = (x0, x1, y, curl, phase) => {
      for (let x = x0; x <= x1; x++) {
        const p = (x - f + phase + 48) % 12;
        if (p === 0 && x < x1 - 3) continue;
        const c = p > 7 ? "#ffffff" : p > 3 ? "#d4f2ff" : "#8cd8ff";
        px(x, y, c);
        if (x > x0 + 4) px(x, y - curl, p > 5 ? "#b8e8ff" : "#5cc0f8");
      }
      for (const [dx, dy] of [[1, 0], [2, 1], [2, 2], [1, 3], [0, 3], [-1, 2]]) {
        px(x1 + dx, y + dy * curl, (dx + dy + 24 - Math.floor(f / 2)) % 4 === 0 ? "#8cd8ff" : "#ffffff");
      }
    };
    gust(3, 14, 8, -1, 0);
    gust(4, 16, 14, 1, 6);
    // 高速で抜ける短い風
    for (const [y, o, len, end] of [[3, 2, 6, 9], [19, 14, 7, 11]]) {
      const head = 3 + ((o + f * 2) % 24);
      for (let x = Math.max(3, head - len); x <= Math.min(end, head); x++) {
        px(x, y, x > head - 3 ? "#ffffff" : "#6cccfc");
      }
    }
    [[11, 16], [11, 4]].forEach(([y, o]) => {
      const x = 3 + ((o + f * 2) % 24);
      if (x <= 20) { dot(x, y, "#2c8ce0"); if (x > 3) dot(x - 1, y, "#6cc8f8"); }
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
return fx_speed_lines_8bit;
},
function(){
const bld_village_well_8bit = (() => {
  // 村の石井戸　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1820";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 木の屋根
    art(3, 2, [
      "........LL........",
      "......LLWWDD......",
      "....LLWWDWWWDD....",
      "..LLWWWWDWWWDWDD..",
      "LLWWDWWWDWWWDWWWDD",
      "DDDDDDDDDDDDDDDDDD"
    ], { L: "#f0ac54", W: "#c06c2c", D: "#843c1c" });
    for (const x of [5, 17]) { rect(x, 8, 1, 7, "#c07838"); rect(x + 1, 8, 1, 7, "#80441c"); }
    rect(7, 9, 10, 1, "#94521e");
    art(10, 8, [".gg.", "gGGg", ".gg."], { g: "#c4c8dc", G: "#6a6c8c" });
    // 石積みの井戸の奥側と水面
    art(3, 14, [
      "..SSSSSSSSSSSSSS..",
      ".SqqqqqqqqqqqqqqS.",
      "SSqqqqqqqqqqqqqqSS"
    ], { S: "#dcd8ec", q: "#1c4c98" });
    for (let k = 0; k < 3; k++) {
      const x = 6 + ((k * 4 + Math.floor(f / 4)) % 12);
      px(x, 15 + (k % 2), "#5cc4f8");
    }
    // ゆっくり上下する木桶
    const by = 12 - Math.round(Math.cos(f * Math.PI / 24) * 1.4);
    for (let y = 11; y < by; y++) dot(11, y, "#5a3410");
    stamp(9, by, [
      "MMMMMM",
      "wWWwWd",
      "wWWwWd",
      "MMMMMM",
      ".wWwd."
    ], { M: "#585470", w: "#f0ac54", W: "#c87830", d: "#8c481c" });
    // 手前の石の縁
    art(3, 17, [
      "SSSSSSSSSSSSSSSSSS",
      "GGGmGGGGmGGGGmGGGg",
      "mmmmmmmmmmmmmmmmmm",
      ".GmGGGGmGGGGmGGGm."
    ], { S: "#dcd8ec", G: "#aca6c4", g: "#8a84a8", m: "#706a90" });
    // 水滴のきらめき
    const p = f % 24;
    if (p < 8) {
      const y = 13 + Math.floor(p / 3);
      dot(15, y, "#3cb4f0");
    } else if (p < 14) {
      dot(15, 16, "#ffffff");
      if (p > 9 && p < 13) { dot(14, 16, "#a8e8ff"); dot(16, 16, "#a8e8ff"); dot(15, 15, "#a8e8ff"); }
    }
    const q = (f + 30) % 48;
    if (q < 8) { dot(8, 15, "#ffffff"); if (q > 1 && q < 6) { dot(7, 15, "#a8e8ff"); dot(9, 15, "#a8e8ff"); } }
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
return bld_village_well_8bit;
},
function(){
const bld_windmill_white_8bit = (() => {
  // 白い風車小屋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#2a1830";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    // 赤い三角屋根
    art(7, 3, [
      "....Rr....",
      "...HRrr...",
      "..HRRRrr..",
      "..HRRRrr..",
      ".HRRRRrrr.",
      "HRRRRRrrrr"
    ], { H: "#ff7464", R: "#dc343c", r: "#9c1c30" });
    // 白い漆喰の円筒塔
    for (let y = 9; y <= 19; y++) {
      const w = y < 13 ? 0 : y < 17 ? 1 : 2;
      for (let x = 8 - w; x <= 15 + w; x++) {
        px(x, y, x >= 14 + w ? "#aaa4c8" : x >= 12 ? "#dcd8ee" : "#fffdf8");
      }
    }
    rect(8, 9, 8, 1, "#b8b0d0");
    art(10, 16, [".DD.", "DddD", "DdyD", "DddD"], { D: "#6c3418", d: "#b8702c", y: "#ffd84a" });
    for (let x = 4; x <= 19; x++) px(x, 20, x % 3 === 0 ? "#86dc5c" : "#3ca448");
    // ゆったり回る四枚羽根
    for (let b = 0; b < 4; b++) {
      const a = Math.PI / 4 + b * Math.PI / 2 + f * Math.PI / 48;
      const cs = Math.cos(a), sn = Math.sin(a);
      const cells = new Map();
      for (let r = 1; r <= 7.2; r += 0.25) {
        for (let w = 0; w <= (r >= 3 ? 1 : 0); w += 0.5) {
          const x = Math.round(11.5 + cs * r - sn * w), y = Math.round(9.5 + sn * r + cs * w);
          const c = w < 0.5 ? "#8c4418" : Math.floor(r) % 2 ? "#f8c060" : "#cc8430";
          cells.set(y * 24 + x, [x, y, c]);
        }
      }
      rimmed([...cells.values()], "#5a3428");
    }
    stamp(11, 9, ["yY", "YO"], { y: "#fff0a0", Y: "#ffc428", O: "#c87c10" }, "#3a2018");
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
return bld_windmill_white_8bit;
},
function(){
const bld_wooden_barn_8bit = (() => {
  // 赤い牧場小屋　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1220";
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
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const pal = { W: "#ddd6ea", D: "#7c2636", d: "#5c1828", R: "#dc343c", r: "#a41c30", Y: "#f8c830", y: "#c88818" };
    art(3, 5, [
      "......WWWWWW......",
      "....WWDDDDDDWW....",
      "..WWDDDDDDDDDDWW..",
      ".WDDDDDWWWWDDDDdW.",
      "WDDDDDDWYyWDDDDddW",
      "WWDDDDDWyYWDDDDdWW",
      ".RRRRRRWWWWRRRRRr.",
      ".RWWWWWWWWWWWWWWr.",
      ".RWWrrrrWWrrrrWWr.",
      ".RWrWrrWrrWrrWrWr.",
      ".RWrrWWrrrrWWrrWr.",
      ".RWrrWWrrrrWWrrWr.",
      ".RWrWrrWrrWrrWrWr.",
      ".RWWrrrrWWrrrrWWr.",
      ".yYyyYyyYyyYyyYyy."
    ], pal);
    // 白い枠を流れる光
    for (let y = 5; y <= 19; y++) {
      for (let x = 3; x <= 20; x++) {
        if (g[y * 24 + x] === pal.W && (x + y + 48 - f) % 24 < 3) px(x, y, "#fffcc0");
      }
    }
    // 屋根の上で向きを変える風見鶏
    const c = Math.cos(f * Math.PI / 24);
    const dir = c >= 0 ? 1 : -1;
    const w = Math.max(1, Math.round(Math.abs(c) * 3));
    rect(11, 3, 1, 2, "#8c84a8");
    rect(11 - w, 3, w * 2 + 1, 1, "#e8a818");
    px(11 + w * dir, 3, "#fff080");
    px(11, 2, "#f8c830");
    px(11 + dir, 2, "#e8404c");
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
return bld_wooden_barn_8bit;
},
function(){
const bld_small_church_8bit = (() => {
  // 村の小さな教会　12fps・48コマ
  const S = 24, N = 48;
  const K = "#2a1830";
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
  // 絵の上に重ねる部品は、下地との境目に縁を引いて読みやすくする
  function rimmed(list, rim) {
    const own = new Set(list.map(([x, y]) => y * S + x));
    for (const [x, y] of list) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = (y + ay) * S + x + ax;
        if (g[i] && !own.has(i)) g[i] = rim;
      }
    }
    for (const [x, y, c] of list) px(x, y, c);
  }
  function stamp(x, y, rows, pal, rim = K) {
    const list = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) list.push([x + i, y + j, pal[row[i]]]);
    });
    rimmed(list, rim);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を外周に付けてから、光の粒などを重ねる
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
    const lit = f % 24 < 12;
    const pal = {
      Y: "#ffc828", R: "#dc343c", r: "#9c1c30", H: "#ff7464", W: "#fbf6ee", w: "#d4ccdc",
      d: "#46284a", g: lit ? "#ffe478" : "#ffac34", D: "#8c4820", S: "#a8a2bc"
    };
    art(3, 2, [
      "........YY........",
      "......YYYYYY......",
      "........YY........",
      ".......HRRr.......",
      ".....HHRRRRrr.....",
      ".....WddddddW.....",
      ".....WddddddW.....",
      ".....WddddddW.....",
      "....HRRWWWWRRr....",
      "...HRRWWWWWWRRr...",
      "..HRRWWWWWWWWRRr..",
      ".HRRWWWWWWWWWWRRr.",
      "HRRwWWWWWWWWWWwRRr",
      "rr.wWWWWWWWWWWw.rr",
      "..wWWWWWWWWWWWWw..",
      "..wggWWWDDWWWggw..",
      "..wggWWDDDDWWggw..",
      "..wWWWWDDDYWWWWw..",
      "..SSSSSDDDDSSSSS.."
    ], pal);
    // 小さく揺れる鐘
    const sw = Math.round(Math.sin(f * Math.PI / 12));
    art(11, 7, ["YY"], { Y: "#e89c14" });
    art(11, 8, ["yY"], { y: "#fff0a0", Y: "#ffc828" });
    art(10 + sw, 9, ["yYYO"], { y: "#fff0a0", Y: "#ffc828", O: "#c87c10" });
    // 丸いステンドグラス
    const glass = lit
      ? { r: "#ff6a78", b: "#5cc0ff", y: "#ffe860", g: "#6ce880", c: "#fffbd0" }
      : { r: "#d82c54", b: "#2c74dc", y: "#f4b420", g: "#2ca45c", c: "#ffd870" };
    stamp(10, 12, [".rb.", "yccg", "gccy", ".br."], glass, "#8c5a18");
    if (lit) { dot(9, 14, "#ffd860"); dot(14, 14, "#ffd860"); }
    const p = f % 48;
    if (p < 8) {
      dot(15, 3, "#e89400");
      if (p > 1 && p < 6) { dot(14, 3, "#ffc020"); dot(16, 3, "#ffc020"); dot(15, 2, "#ffc020"); dot(15, 4, "#ffc020"); }
    }
    // 足元の植え込み
    stamp(3, 19, [".G.", "GGg"], { G: "#54c04c", g: "#2c8438" });
    stamp(18, 19, [".G.", "GGg"], { G: "#54c04c", g: "#2c8438" });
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
return bld_small_church_8bit;
}
]);
