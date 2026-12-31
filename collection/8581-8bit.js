window.pixelBatch("8581-8bit",[
function(){
const daily_glass_tea_warmer_candle_8bit = (() => {
  // 蝋燭のティーウォーマー　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(3, 10, 17, 8, "#bde4f4");
      rect(4, 18, 15, 1, "#7cb8d8");
      rect(3, 10, 2, 8, "#8cc8e4");
      rect(18, 10, 2, 8, "#7cb8d8");
      rect(5, 11, 1, 5, "#ffffff");
      // 炎のあかりが内側を染める
      const fl = Math.floor(f / 4) % 2;
      disc(11, 14, 5 + fl * 0.5, 3.6, "#e8f6fa");
      disc(11, 14, 3.4 + fl * 0.4, 2.8, "#fff0b8");
      rect(7, 16, 9, 2, "#fffdf6");
      rect(7, 18, 9, 1, "#9aa8c0");
      rect(14, 16, 2, 2, "#cfd4e4");
    });
    part(() => {
      rect(2, 8, 19, 2, "#8a92a8");
      rect(2, 8, 19, 1, "#d4dae8");
      for (let x = 4; x < 20; x += 3) px(x, 9, "#3c3c58");
    });
    const step = Math.floor(f / 3) % 4;
    const lean = [0, 1, 0, -1][step];
    const tall = step % 2;
    px(11, 15, K);
    rect(10, 13, 3, 2, "#ff8a1c");
    px(11 + lean, 12 - tall, "#ff8a1c");
    px(11 + lean, 12, "#ffb42c");
    if (tall) px(11, 12, "#ffb42c");
    px(11, 13, "#ffe23c");
    px(11, 14, "#fffbe0");
    for (const [bx, seed] of [[6, 0], [11, 2], [16, 4]]) {
      for (let k = 0; k < 5; k++) {
        if ((k + seed + 6 - Math.floor(f / 4) % 6) % 6 >= 4) continue;
        dot(bx + Math.round(Math.sin(k * 1.4 - f * Math.PI / 12 + seed)), 6 - k, k > 2 ? "#f4a878" : "#e06c3c");
      }
    }
    spark(18, 12, pulse(f, 20, 24, 28, 34), "#48c8f0");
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
return daily_glass_tea_warmer_candle_8bit;
},
function(){
const fx_comet_orbit_twin_8bit = (() => {
  // 紅蒼の双子流星　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function orbit(a, tilt) {
    const u = Math.cos(a) * 8, v = Math.sin(a) * 4.2;
    return [11 + u * Math.cos(tilt) - v * Math.sin(tilt), 11 + u * Math.sin(tilt) + v * Math.cos(tilt)];
  }

  function scene(f) {
    const a = (f + 7) * Math.PI / 24;
    const comets = [
      { a: a, tilt: 0.75, c: ["#ffd0b0", "#ff4838", "#c81848"], tail: ["#ff5a38", "#e02850", "#a82068"] },
      { a: a + Math.PI, tilt: -0.75, c: ["#d0f4ff", "#30a8ff", "#2858d8"], tail: ["#30b0f8", "#3878e0", "#4850b8"] }
    ];
    for (const c of comets) {
      for (let k = 17; k >= 2; k--) {
        const [x, y] = orbit(c.a - k * 0.15, c.tilt);
        const col = c.tail[Math.min(2, Math.floor((k - 2) / 5))];
        px(x, y, col);
        if (k < 11) px(x + 1, y, col);
        if (k < 7) px(x, y + 1, col);
      }
    }
    const order = Math.sin(a) > 0 ? [comets[1], comets[0]] : [comets[0], comets[1]];
    for (const c of order) {
      const [x, y] = orbit(c.a, c.tilt).map(Math.round);
      part(() => {
        art(x - 2, y - 2, [".mmm.", "mhhmd", "mhmmd", "mmmdd", ".ddd."], { h: c.c[0], m: c.c[1], d: c.c[2] });
      });
    }
    // 中心の小さな星
    const tw = Math.floor(f / 6) % 2;
    part(() => {
      art(10, 10, [".v.", "vwv", ".v."], { v: "#b06cf0", w: "#ffffff" });
      if (tw) { px(11, 9, "#d8a8ff"); px(11, 13, "#d8a8ff"); px(9, 11, "#d8a8ff"); px(13, 11, "#d8a8ff"); }
    });
    for (let i = 0; i < 6; i++) {
      const p = (f + i * 8) % 48;
      if (p > 11) continue;
      const born = f + 7 - p;
      const c = comets[i % 2];
      const [x, y] = orbit(born * Math.PI / 24 + (i % 2) * Math.PI, c.tilt);
      const d = Math.floor(p / 4);
      dot(Math.max(2, Math.min(20, x + (x < 11 ? -d : d))), Math.max(2, Math.min(20, y + (i % 3) - 1)), c.tail[0]);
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
return fx_comet_orbit_twin_8bit;
},
function(){
const gui_oxygen_bubble_bar_8bit = (() => {
  // 残り酸素の泡ゲージ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(4, 8, 15, 8, "#14305c");
      rect(4, 7, 15, 2, "#a8dcff");
      rect(4, 7, 15, 1, "#e4f6ff");
      rect(4, 15, 15, 2, "#4c80b8");
    });
    part(() => {
      for (const x of [2, 19]) {
        rect(x, 6, 2, 12, "#f0b428");
        rect(x, 6, 1, 12, "#ffe070");
        rect(x, 17, 2, 1, "#b07410");
      }
    });
    const pal = { m: "#2ca0e8", c: "#58d8ff", w: "#ffffff" };
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 3;
      const y = (i % 2 ? 11 : 9) + Math.round(Math.sin(f * Math.PI / 12 - i * 1.3) * 0.45 + 0.5);
      if (i < 4) { art(x, y, [".w.", "wcm", ".m."], pal); continue; }
      if (f < 14 || f >= 40) {
        if (f >= 40 && f < 44) art(x, y, [".m.", "mcm", ".m."], pal);
        else art(x, y, [".w.", "wcm", ".m."], pal);
      } else if (f < 20) {
        art(x, y - (f % 2), ["cwc", "wcw", "cwc"], pal);
      } else if (f < 30) {
        const r = f < 25 ? 1 : 2;
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) {
          dot(x + 1 + Math.min(1, dx * r), y + 1 + dy * r, f < 25 ? "#c8f4ff" : "#58d8ff");
        }
      }
    }
    // 外へ昇る小さな泡
    for (const [bx, seed, top] of [[6, 0, true], [13, 9, true], [16, 17, true], [8, 5, false], [14, 14, false]]) {
      const p = (f + seed) % 24;
      const y = (top ? 5 : 21) - Math.floor(p / 8);
      const x = bx + (Math.floor(p / 6) % 2);
      dot(x, y, "#1c90d8");
      if (seed % 2) { dot(x + 1, y, "#58d8ff"); dot(x, y - 1, "#58d8ff"); dot(x + 1, y - 1, "#1c90d8"); }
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
return gui_oxygen_bubble_bar_8bit;
},
function(){
const veh_suspended_monorail_car_8bit = (() => {
  // 懸垂モノレール　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const dx = Math.round(Math.sin(f * Math.PI / 12) * 1.1);
    part(() => {
      rect(2, 3, 19, 3, "#8a93ac");
      rect(2, 3, 19, 1, "#d8deec");
      rect(2, 5, 19, 1, "#565c78");
      // 流れるリベットで前進を表現
      for (let x = 2; x < 21; x++) if ((x + Math.floor(f / 2)) % 4 === 0) px(x, 4, "#3a3c58");
    });
    part(() => {
      for (const x of [7, 14]) {
        line(x + dx, 10, x, 7, "#6a7290");
        line(x + 1 + dx, 10, x + 1, 7, "#48506c");
        rect(x - 1, 6, 4, 2, "#3c4058");
        px(x + (Math.floor(f / 2) % 2), 6, "#c8d0e0");
      }
    });
    part(() => {
      art(3 + dx, 11, [
        "..wwwwwwwwwwwww..",
        ".wwwwwwwwwwwwwwg.",
        "wGGGGwGGGGwGGGGwg",
        "wGGGGwGGGGwGGGGwg",
        "wwwwwwwwwwwwwwwgg",
        "yyyyyyyyyyyyyyyyy",
        "bbbbbbbbbbbbbbbbb",
        ".dbbbbbbbbbbbbbd.",
        "...dddddddddd...."
      ], { w: "#f8fbff", g: "#b8c4da", G: "#2c6498", y: "#ffd23c", b: "#2468e0", d: "#163c98" });
    });
    px(4 + dx, 14, "#dcf6ff"); px(10 + dx, 14, "#dcf6ff"); px(16 + dx, 13, "#dcf6ff");
    const on = f % 16 < 10;
    px(4 + dx, 17, on ? "#fff8a0" : "#ffb428");
    px(5 + dx, 17, on ? "#ffffff" : "#ffd23c");
    if (on) { dot(2 + dx, 16, "#f0a000"); dot(2 + dx, 18, "#f0a000"); }
    // 走行風
    const s = f % 8;
    for (const [y, o] of [[8, 0], [10, 4]]) {
      const x = 17 + ((s + o) % 8 >> 1);
      dot(x, y, "#5c8cc8");
      if (x < 20) dot(x + 1, y, "#8cb4e0");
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
return veh_suspended_monorail_car_8bit;
},
function(){
const bld_japanese_tsukimi_pavilion_8bit = (() => {
  // 和風の月見台あずまや　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    part(() => {
      rect(2, 17, 19, 3, "#2c78c8");
      rect(3, 20, 17, 1, "#1c549c");
      for (const [x, y, o] of [[3, 18, 0], [13, 19, 3], [8, 19, 6], [17, 18, 9]]) {
        const s = Math.floor((f + o * 4) / 8) % 3;
        rect(x + s - 1, y, 2, 1, "#8cdcff");
      }
      // 提灯と月の映り込み
      if (f % 12 < 6) px(18, 18, "#ffe488");
      else rect(17, 18, 2, 1, "#ffd060");
    });
    part(() => {
      rect(5, 8, 11, 7, "#f4d090");
      rect(5, 8, 11, 1, "#a87040");
      for (const x of [5, 10, 15]) rect(x, 8, 1, 7, "#8c3020");
      for (const x of [5, 10, 15]) rect(x, 15, 1, 3, "#6c2c1c");
      rect(3, 14, 15, 1, "#a85a30");
      rect(3, 11, 15, 1, "#ff6438");
      for (const x of [3, 5, 7, 10, 13, 15, 17]) rect(x, 11, 1, 3, "#e03424");
      rect(3, 13, 15, 1, "#a82018");
    });
    part(() => {
      art(2, 3, [
        "......cgggc......",
        ".....gcgcgcg.....",
        "...gcgcgcgcgcg...",
        "g.gcgcgcgcgcgcg.g",
        "ddddddddddddddddd"
      ], { c: "#48b878", g: "#27845c", d: "#14503c" });
      px(10, 2, "#ffd040");
    });
    const sway = Math.round(Math.sin(f * Math.PI / 24));
    px(18, 8, K);
    px(18 + (sway > 0 ? 1 : 0), 9, K);
    const lx = 18 + sway;
    part(() => {
      art(lx - 1, 10, [".d.", "www", "wyw", ".d."], { d: "#8c3020", w: "#fff4d8", y: "#ffb830" });
    });
    const glow = f % 24 < 12;
    dot(lx, 15, glow ? "#ffc040" : "#f09830");
    // 月
    part(() => {
      art(18, 2, ["yy.", "yyw", ".y."], { y: "#ffd848", w: "#fff4a8" });
    });
    spark(3, 3, pulse(f, 30, 34, 38, 44), "#ffd020");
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
return bld_japanese_tsukimi_pavilion_8bit;
},
function(){
const eq_porcelain_blue_gauntlet_8bit = (() => {
  // 青花白磁の籠手　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const grip = f >= 18 && f < 34 ? (f < 21 || f >= 31 ? 1 : 2) : 0;
    const pal = { w: "#f8fbff", s: "#c0cce8", b: "#2850c8", n: "#162c80", g: "#ffc830", o: "#b87810" };
    // 指（握ると先端が下がる）
    [[5, 4], [8, 2], [11, 3], [14, 5]].forEach(([x, top], i) => {
      const t = top + Math.min(grip, i === 3 ? 1 : 2);
      part(() => {
        rect(x, t, 2, 11 - t, "#f8fbff");
        rect(x + 1, t + 1, 1, 10 - t, "#c0cce8");
        px(x, t + 1, "#2850c8");
        rect(x, 7 + (grip ? 1 : 0), 2, 1, "#ffc830");
      });
    });
    part(() => {
      art(5, 10, [
        "gwgwwgwwgwws",
        "wwwwwwwwwwss",
        "wwbbwwbbwwss",
        "wbwwbbwwbwss",
        "wwbnwwwnbwss",
        ".wwbbbbbwss."
      ], pal);
    });
    part(() => {
      const t = grip ? 1 : 0;
      art(16 - t, 8 + t, [".ws", ".ws", "wws", "wgo", "wws", "ws.", "s.."], pal);
    });
    part(() => {
      art(4, 16, [
        ".ggggggggggoo.",
        ".wwbwwbwwbwss.",
        "wbnwbnwbnwbnws",
        "gogogogogogogo"
      ], pal);
    });
    // 白磁と金継ぎ線の光
    const sweep = f * 1.5 - 4;
    for (let y = 2; y < 21; y++) {
      for (let x = 3; x < 21; x++) {
        const d = x + y - sweep, c = g[y * S + x];
        if (d >= 0 && d < 2.5) {
          if (c === "#ffc830") px(x, y, "#fff6b0");
          else if (c === "#c0cce8") px(x, y, "#ffffff");
          else if (c === "#f8fbff") px(x, y, "#b4f0ff");
        }
      }
    }
    spark(18, 5, pulse(f, 34, 37, 41, 46), "#48b8f0");
    spark(3, 13, pulse(f, 6, 10, 13, 17), "#f0b020");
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
return eq_porcelain_blue_gauntlet_8bit;
},
function(){
const nat_porcelain_fungus_cluster_8bit = (() => {
  // 白磁のようなヌメリツバタケ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function cap(cx, cy, rx, ry) {
    part(() => {
      for (let y = Math.floor(cy - ry); y <= cy; y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v > 1.08) continue;
          px(x, y, y === cy ? "#98c4e0" : u > 0.45 ? "#c4e2f4" : "#f6fcff");
        }
      }
      px(cx - Math.round(rx / 2), cy - Math.round(ry) + 1, "#ffffff");
    });
  }
  function stem(x, y, h) {
    part(() => {
      rect(x, y, 2, h, "#eef8ff");
      rect(x + 1, y, 1, h, "#b4d4ea");
      rect(x, y + 2, 2, 1, "#ffffff");
    });
  }

  function scene(f) {
    const breathe = f % 24 >= 12 ? 1 : 0;
    part(() => {
      rect(3, 17, 17, 3, "#8c6038");
      rect(3, 19, 17, 1, "#5a3a24");
      for (const [x, y] of [[5, 18], [10, 19], [14, 18]]) rect(x, y, 2, 1, "#5a3a24");
      rect(18, 17, 2, 3, "#d0a870");
      px(19, 18, "#8c6038");
      for (const [x, w] of [[3, 3], [8, 2], [13, 4]]) rect(x, 17, w, 1, "#58a838");
      px(4, 16, "#8cd050"); px(14, 16, "#8cd050"); px(16, 16, "#58a838");
    });
    stem(9, 9 + breathe, 8 - breathe);
    stem(16, 12, 5);
    stem(5, 14, 3);
    cap(10, 8 + breathe, 6.4, 5.6);
    cap(16.5, 11, 3.6, 3.4);
    cap(5.5, 13, 3.4, 3.2);
    // 傘の下面のひだ
    for (let x = 6; x <= 14; x += 2) px(x, 9 + breathe, "#d8ecf8");
    // 朝露がふくらんで落ちる
    if (f < 24) {
      const y = 10 + breathe;
      dot(4, y, "#48b8f0");
      if (f >= 8) dot(4, y + 1, "#1c80d0");
      if (f >= 16) dot(3, y + 1, "#a0e4ff");
    } else if (f < 34) {
      const y = Math.min(15, 11 + Math.floor((f - 24) * 0.8));
      dot(2, y - 1, "#a0e4ff");
      dot(2, y, "#1c80d0");
    } else if (f < 40) {
      dot(2, 14, "#48b8f0"); dot(1 + 1, 16, "#48b8f0"); dot(3, 15, "#a0e4ff");
    }
    spark(8, 5 + breathe, pulse(f, 4, 8, 12, 17), "#58c8f8");
    spark(18, 9, pulse(f, 28, 32, 36, 42), "#58c8f8");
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
return nat_porcelain_fungus_cluster_8bit;
},
function(){
const mon_paper_fan_sparrow_8bit = (() => {
  // 和扇の翼の扇雀精　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function fan(cx, cy, dir, open) {
    part(() => {
      for (let y = Math.floor(cy - 7); y <= cy + 7; y++) {
        for (let x = Math.floor(cx - 7); x <= Math.ceil(cx + 7); x++) {
          const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
          if (r > 6.6 || x < 2 || x > 20) continue;
          let a = Math.atan2(dy, dx) - dir;
          a = Math.atan2(Math.sin(a), Math.cos(a));
          if (Math.abs(a) > open) continue;
          const rib = Math.floor((a + open) / 0.46) % 2;
          let c = rib ? "#ffd43c" : "#f0a81c";
          if (r > 5.3) c = "#e83c28";
          else if (r > 2.5 && Math.abs(a) < 0.16) c = "#a82818";
          else if (r > 3 && r <= 4.2 && rib) c = "#fff0b0";
          else if (r < 2) c = "#8c3420";
          px(x, y, c);
        }
      }
    });
  }

  function scene(f) {
    const flap = Math.sin(f * Math.PI / 6);
    const bob = Math.round(-flap * 0.8);
    const th = flap * 0.55;
    fan(8, 13 + bob, Math.PI + 0.48 + th * 0.8, 0.9);
    fan(14, 13 + bob, -0.48 - th * 0.8, 0.9);
    part(() => {
      art(8, 5 + bob, [
        "..rrr..",
        ".rorrd.",
        "rrrrrrd",
        "wwrrrww",
        "wwwwwww",
        "wwwwwws",
        "pwwwwps",
        "wwwwwws",
        "wwwwwss",
        ".swwss.",
        "..sss.."
      ], { r: "#c83820", o: "#f87848", d: "#8c2418", w: "#fffdf8", s: "#ccc4dc", p: "#ff98a8" });
    });
    const y = 5 + bob;
    const blink = f === 20 || f === 21;
    px(9, y + 5, K); px(13, y + 5, K);
    if (!blink) { px(9, y + 4, K); px(13, y + 4, K); }
    rect(10, y + 6, 3, 1, "#ffb020");
    px(11, y + 7, "#d87808");
    part(() => {
      px(9, y + 12, "#f08020"); px(13, y + 12, "#f08020");
    });
    if (flap > 0.3) { dot(5, 19, "#e8a018"); dot(17, 20, "#e8a018"); }
    else if (flap < -0.3) { dot(6, 20, "#f07838"); dot(16, 19, "#f07838"); }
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
return mon_paper_fan_sparrow_8bit;
},
function(){
const char_candle_dipper_artisan_8bit = (() => {
  // 蝋燭づくり職人　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
    const d = Math.round((1 - Math.cos(f * Math.PI / 24)) * 2);
    const top = 3 + d;
    // 蝋燭（壺の口より下は隠れる）
    part(() => {
      for (let i = 0; i < 5; i++) {
        const x = 11 + i * 2;
        px(x, top + 2, "#fffaf0");
        for (let y = top + 3; y < Math.min(14, top + 9); y++) px(x, y, y === top + 3 ? "#ffe49c" : "#f4b428");
      }
      rect(10, top, 11, 2, "#a86830");
      rect(10, top, 11, 1, "#d89850");
      px(15, top - 1, "#8a5020");
    });
    for (let i = 0; i < 6; i++) px(10 + i * 2, top + 2, "#fffaf0");
    part(() => {
      rect(10, 15, 11, 4, "#c87430");
      rect(11, 19, 9, 1, "#8a4418");
      rect(10, 15, 2, 4, "#e89848");
      rect(19, 15, 2, 4, "#8a4418");
      rect(10, 17, 11, 1, "#7c6c78");
      rect(9, 13, 13 - 1, 2, "#ffc828");
      rect(10, 13, 10, 1, "#ffe468");
      const s = Math.floor(f / 4) % 8;
      rect(10 + s, 13, 2, 1, "#fffbe0");
    });
    part(() => {
      art(2, 5, [
        "..hhhh.",
        ".hhhhhh",
        "hhhssss",
        "hhssKsK",
        ".sssssr",
        "..sssm.",
        ".ggAAg.",
        "gggAAg.",
        "gggAAAg",
        ".gAAAAA",
        ".gAAAAA",
        "..AAAA.",
        "..n..n.",
        "..bb.bb"
      ], { h: "#7a4020", s: "#ffcc9c", K: K, r: "#ff9878", m: "#c05848", g: "#2c8c78", A: "#b87434", n: "#48485c", b: "#6c3c24" });
    });
    px(3, 6, "#a86030"); px(4, 6, "#a86030");
    px(6, 15, "#e0a058"); px(6, 16, "#e0a058");
    part(() => {
      line(7, 12, 9, top + 2, "#3cac90");
      px(10, top + 1, "#ffcc9c"); px(10, top, "#ffcc9c");
    });
    if (f >= 26 && f < 42) {
      const y = 12 + Math.floor((f % 8) / 4);
      dot(13, y, "#ffb000"); dot(17, y + (f % 8 < 4 ? 1 : 0), "#ffb000");
    }
    spark(20, 9, pulse(f, 2, 6, 9, 14), "#f0a810");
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
return char_candle_dipper_artisan_8bit;
},
function(){
const med_dental_articulator_8bit = (() => {
  // 歯の咬合器　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function edge(src, dst) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (src[i]) dst[i] = src[i];
        else if ((x > 0 && src[i - 1]) || (x < S - 1 && src[i + 1]) || src[i - S] || src[i + S]) dst[i] = K;
      }
    }
  }
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    edge(g, base);
    g = base;
  }
  function spark(x, y, k, c) {
    if (k <= 0.2) return;
    dot(x, y, "#ffffff");
    if (k > 0.55) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function solid(x, y) {
    const c = x >= 0 && x < S && y >= 0 && y < S && g[y * S + x];
    return !!c && c !== K;
  }
  function flush() {
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function teeth(y, upper) {
    part(() => {
      const gy = upper ? y : y + 2;
      rect(6, gy, 10, 2, "#ff7c90");
      rect(6, upper ? gy : gy + 1, 10, 1, upper ? "#ffa8b0" : "#c84862");
      const ty = upper ? y + 2 : y;
      rect(5, ty, 12, 2, "#ffffff");
      for (const x of [7, 10, 13]) rect(x, ty, 1, 2, "#6c6488");
      rect(5, upper ? ty : ty + 1, 1, 1, "#d8d4e8");
      rect(16, upper ? ty : ty + 1, 1, 1, "#d8d4e8");
    });
  }

  function scene(f) {
    const open = Math.round(pulse((f + 16) % 36, 4, 14, 22, 32) * 3);
    const top = 5 - open;
    part(() => {
      for (const x of [2, 18]) {
        rect(x, 5, 2, 14, "#c4ccdc");
        rect(x, 5, 1, 14, "#f0f4ff");
      }
      rect(2, 18, 18, 2, "#9aa4bc");
      rect(2, 18, 18, 1, "#dce2f0");
    });
    part(() => {
      rect(5, 15, 12, 2, "#f4e4c4");
      rect(5, 16, 12, 1, "#c8b494");
    });
    teeth(11, false);
    part(() => {
      rect(2, top, 18, 2, "#aab4cc");
      rect(2, top, 18, 1, "#e8eefc");
      rect(10, top - 0, 2, 2, "#ffc830");
    });
    teeth(top + 2, true);
    for (const x of [2, 18]) part(() => {
      rect(x, top, 2, 2, "#ffc830");
      px(x, top, "#fff0a0");
    });
    if (f >= 16 && f < 20) {
      dot(3, 10, "#f0a000"); dot(4, 11, "#f0a000"); dot(18, 10, "#f0a000"); dot(17, 11, "#f0a000");
    }
    spark(7, 9, pulse(f, 16, 18, 19, 22), "#58c8f8");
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
return med_dental_articulator_8bit;
}
]);
