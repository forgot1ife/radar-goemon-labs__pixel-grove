window.pixelBatch("6701-8bit",[
function(){
const sparkling_lemon_soda_8bit = (() => {
  // レモンソーダグラス　12fps・48コマ
  const S = 24, N = 48, K = "#1d202e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#a6cde8", W: "#ffffff", s0: "#e6d85a", s1: "#fff8b8", l: "#f8d42c", r: "#e63c46" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Straw
    px(13, 6, P.r); px(14, 5, P.W); px(15, 4, P.r);
    // Lemon slice wheel on rim
    for (let y = 5; y <= 9; y++) for (let x = 5; x <= 9; x++) {
      if (Math.hypot(x - 7, y - 7) <= 2.3) px(x, y, (x === 7 && y === 7) ? P.W : P.l);
    }
    // Tall glass
    for (let y = 8; y <= 19; y++) for (let x = 7; x <= 15; x++) {
      if (x === 7 || x === 15 || y === 19) px(x, y, x === 7 ? P.W : P.g);
      else px(x, y, y < 10 ? P.g : (x < 10 ? P.s1 : P.s0));
    }
    // Fizzy bubbles rising
    px(10, 17 - ((f % 24) / 24) * 7, P.W);
    px(13, 17 - (((f + 12) % 24) / 24) * 7, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return sparkling_lemon_soda_8bit;
},
function(){
const wooden_spinning_acrobat_8bit = (() => {
  // 木製逆立ち人形　12fps・48コマ
  const S = 24, N = 48, K = "#241718";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w: "#b87e46", W: "#f0e8d6", r: "#dc3034", sk: "#f6ccb0", b: "#2c64c4" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Side sticks & bottom bar
    for (let y = 5; y <= 19; y++) { px(6, y, P.w); px(17, y, P.w); }
    for (let x = 6; x <= 17; x++) px(x, 18, P.w);
    for (let x = 7; x <= 16; x++) px(x, 9, P.W);
    // Spinning little acrobat
    const a = f < 24 ? (f / 24) * Math.PI * 2 : 0;
    const ca = Math.cos(a), sa = Math.sin(a);
    const pt = (u, v) => [11.5 + u * ca - v * sa, 9 + u * sa + v * ca];
    px(...pt(0, -1), P.sk); px(...pt(0, 0), P.r); px(...pt(0, 1), P.r); px(...pt(-1, 1), P.r); px(...pt(1, 1), P.r);
    px(...pt(-1, 3), P.b); px(...pt(1, 3), P.b); px(...pt(-1, 4), P.r); px(...pt(1, 4), P.r);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_spinning_acrobat_8bit;
},
function(){
const hanging_macrame_plant_8bit = (() => {
  // マクラメ吊り鉢グリーン　12fps・48コマ
  const S = 24, N = 48, K = "#201a16";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r: "#e6d6b8", p: "#c4623c", P: "#823820", g0: "#347832", g1: "#7ec858" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = Math.round(Math.sin(f * Math.PI * 2 / N) * 1);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Hanging ropes
    for (let k = 0; k < 6; k++) { px(11.5 - k * 0.7 + sw * (k / 6), 4 + k, P.r); px(11.5 + k * 0.7 + sw * (k / 6), 4 + k, P.r); }
    // Green leaves
    for (let x = 7; x <= 16; x++) { px(x + sw, 9, P.g1); px(x + sw, 10, P.g0); }
    px(6 + sw, 12, P.g1); px(17 + sw, 12, P.g1); px(6 + sw, 14, P.g0); px(17 + sw, 14, P.g0);
    // Terracotta pot + macrame cross
    for (let y = 11; y <= 16; y++) for (let x = 8; x <= 15; x++) {
      if (y === 16 && (x === 8 || x === 15)) continue;
      px(x + sw, y, ((x + y) % 3 === 0) ? P.r : x > 13 ? P.P : P.p);
    }
    px(11 + sw, 17, P.r); px(12 + sw, 17, P.r); px(11 + sw, 18, P.r);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return hanging_macrame_plant_8bit;
},
function(){
const leather_boxing_glove_8bit = (() => {
  // 赤いボクシンググローブ　12fps・48コマ
  const S = 24, N = 48, K = "#26121c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r0: "#9c1824", r1: "#e63638", r2: "#ff8a7c", w: "#eef2fa", y: "#ffe066" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const jab = f < 8 ? 2 : f < 16 ? 1 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Wrist tape cuff
    for (let y = 10; y <= 16; y++) for (let x = 4; x <= 7; x++) px(x + jab, y, P.w);
    // Padded red leather glove
    for (let y = 6; y <= 17; y++) for (let x = 8; x <= 17; x++) {
      if ((y === 6 || y === 17) && (x === 8 || x === 17)) continue;
      px(x + jab, y, (y < 9 && x < 13) ? P.r2 : (y > 14 || x > 15) ? P.r0 : P.r1);
    }
    if (jab === 2) { px(20, 8, P.y); px(21, 12, P.y); px(20, 15, P.y); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return leather_boxing_glove_8bit;
},
function(){
const wooden_cajon_drum_8bit = (() => {
  // 木箱カホン打楽器　12fps・48コマ
  const S = 24, N = 48, K = "#231510";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { d0: "#593018", d1: "#945630", l0: "#c99250", l1: "#f0c87c", n: "#58d4ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const beat = f % 12 < 3 ? 1 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 5; y <= 19; y++) {
      for (let x = 7; x <= 14; x++) px(x + beat, y, (x % 3 === 0) ? P.l0 : P.l1);
      for (let x = 15; x <= 18; x++) px(x, y - 1, y % 4 === 0 ? P.d0 : P.d1);
    }
    const ny = 10 - (f % 12) * 0.5;
    px(4, ny, P.n); px(5, ny - 1, P.n); px(5, ny, P.n);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_cajon_drum_8bit;
},
function(){
const cut_beeswax_block_8bit = (() => {
  // 天然蜜蝋ブロック　12fps・48コマ
  const S = 24, N = 48, K = "#2d1b0e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#9e6214", w1: "#e6a228", w2: "#ffd654", W: "#fff8c4" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sh = (f % 24) - 6;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 6; y <= 18; y++) for (let x = 4; x <= 19; x++) {
      const top = Math.abs(x - 11.5) / 8 + Math.abs(y - 10) / 4.2 <= 1;
      if (top) px(x, y, Math.abs(x - 11 + y - 10 - sh) < 1.2 ? P.W : ((x + y) % 2 === 0 ? P.w2 : P.w1));
      else if (y >= 10 && Math.abs(x - 11.5) <= 7.5 && y <= 14 + (7.5 - Math.abs(x - 11.5)) * 0.45) {
        px(x, y, x < 12 ? P.w1 : P.w0);
      }
    }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return cut_beeswax_block_8bit;
},
function(){
const wooden_clothes_brush_8bit = (() => {
  // 木製洋服ブラシ　12fps・48コマ
  const S = 24, N = 48, K = "#241712";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#6e3e20", w1: "#b87440", b0: "#c4a46a", b1: "#f0d8a0", d: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const ox = Math.round(Math.sin(f * Math.PI * 4 / N) * 1.4);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 7; y <= 11; y++) for (let x = 5; x <= 18; x++) px(x + ox, y, y < 9 ? P.w1 : P.w0);
    for (let y = 12; y <= 17; y++) for (let x = 6; x <= 17; x++) px(x + ox, y, (x % 2 === 0) ? P.b1 : P.b0);
    if (ox !== 0) px(ox > 0 ? 4 : 19, 17, P.d);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_clothes_brush_8bit;
},
function(){
const healing_clover_aura_8bit = (() => {
  // 四つ葉の回復オーラ　12fps・48コマ
  const S = 24, N = 48, K = "#122618";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g0: "#28883a", g1: "#62d45a", g2: "#beff9c", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const u = (f % 24) / 24;
    const bob = Math.round(Math.sin(f * Math.PI * 2 / N) * 1);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Rising oval healing ring
    const ry = 18 - Math.round(u * 11);
    for (let x = 4; x <= 19; x += 2) px(x, ry, P.g2);
    // Four-leaf clover
    for (const [dx, dy] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]]) {
      for (let j = -1.5; j <= 1.5; j++) for (let i = -1.5; i <= 1.5; i++) px(11.5 + dx + i, 10.5 + dy + j + bob, dx < 0 && dy < 0 ? P.g2 : P.g1);
    }
    px(11, 10 + bob, P.W); px(12, 16 + bob, P.g0); px(12, 17 + bob, P.g0); px(13, 18 + bob, P.g0);
    px(18, 16 - u * 10, P.W); px(5, 14 - ((u + 0.5) % 1) * 9, P.g2);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return healing_clover_aura_8bit;
},
function(){
const golden_star_rating_bar_8bit = (() => {
  // 三つ星の評価ランク枠　12fps・48コマ
  const S = 24, N = 48, K = "#101426";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { n0: "#1a2854", n1: "#3c62b0", g0: "#c98618", g1: "#ffd23c", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    for (let y = 7; y <= 16; y++) for (let x = 3; x <= 20; x++) {
      if (x === 3 || x === 20 || y === 7 || y === 16) dot(x, y, K);
      else if (x === 4 || x === 19 || y === 8 || y === 15) dot(x, y, P.n1);
      else dot(x, y, P.n0);
    }
    const active = Math.floor(f / 16) % 3;
    [7, 12, 17].forEach((sx, idx) => {
      const lit = idx === active;
      const c = lit ? P.W : P.g1;
      dot(sx, 10, c); dot(sx - 1, 11, c); dot(sx, 11, c); dot(sx + 1, 11, P.g0);
      dot(sx - 1, 12, P.g1); dot(sx, 12, P.g1); dot(sx + 1, 12, P.g0);
      dot(sx - 1, 13, P.g0); dot(sx + 1, 13, P.g0);
    });
    return cv;
  };
})();
return golden_star_rating_bar_8bit;
},
function(){
const striped_hot_air_blimp_8bit = (() => {
  // 縞模様の小型飛行船　12fps・48コマ
  const S = 24, N = 48, K = "#241820";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r: "#dc383c", c: "#fff2d6", w: "#8a562e", g: "#f0c648" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bob = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 6; y <= 14; y++) for (let x = 5; x <= 19; x++) {
      if (((x - 12) / 7.2) ** 2 + ((y - 10) / 4.2) ** 2 <= 1) px(x, y + bob, (x % 3 === 0) ? P.c : P.r);
    }
    // Tail fins & gondola
    px(4, 7 + bob, P.r); px(4, 13 + bob, P.r);
    px(3, (f % 8 < 4 ? 9 : 10) + bob, P.g);
    px(3, (f % 8 < 4 ? 11 : 10) + bob, P.g);
    for (let x = 9; x <= 14; x++) { px(x, 16 + bob, P.w); px(x, 17 + bob, P.w); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return striped_hot_air_blimp_8bit;
}
]);
