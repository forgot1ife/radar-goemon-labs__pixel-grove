window.pixelBatch("6711-8bit",[
function(){
const wooden_apiary_hive_box_8bit = (() => {
  // 木製の養蜂巣箱　12fps・48コマ
  const S = 24, N = 48, K = "#231914";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { y0: "#d49a24", y1: "#f8d85c", r: "#c45438", w: "#7d4f28", g: "#58a848", f: "#ff8ba8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 9; y++) {
      const hw = (y - 4) * 1.15 + 1;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) px(x, y, P.r);
    }
    for (let y = 10; y <= 17; y++) for (let x = 7; x <= 16; x++) px(x, y, y === 13 ? P.y0 : P.y1);
    for (let x = 9; x <= 14; x++) px(x, 16, K);
    for (let x = 4; x <= 19; x++) px(x, 19, P.g);
    px(5, 18, P.f); px(18, 18, P.f);
    // Buzzing bee!
    const a = f * Math.PI * 2 / N;
    px(5 + Math.sin(a) * 2, 11 + Math.cos(a * 2) * 2, P.y1);
    px(19 + Math.cos(a) * 2, 12 + Math.sin(a * 2) * 2, P.y1);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_apiary_hive_box_8bit;
},
function(){
const silver_rapier_guard_8bit = (() => {
  // 籠柄の銀の細身レイピア　12fps・48コマ
  const S = 24, N = 48, K = "#1a1826";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s0: "#788aa8", s1: "#d8e4f5", W: "#ffffff", g: "#4c3664", cy: "#96ecff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let i = 0; i <= 11; i++) {
      const gx = 8 + i, gy = 15 - i;
      px(gx, gy, i === Math.floor((f % 24) / 2) ? P.cy : i > 8 ? P.W : P.s1);
    }
    px(4, 19, P.s1); px(5, 18, P.g); px(6, 17, P.g); px(7, 16, P.s1);
    // Basket hilt guard
    px(6, 13, P.s1); px(7, 14, P.s0); px(8, 15, P.s1); px(9, 16, P.s0); px(10, 17, P.s1);
    px(5, 16, P.s0); px(6, 15, P.s1);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return silver_rapier_guard_8bit;
},
function(){
const ripe_pomegranate_split_8bit = (() => {
  // 宝石粒の真っ赤なザクロ　12fps・48コマ
  const S = 24, N = 48, K = "#261018";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r0: "#7d1424", r1: "#cc3044", r2: "#f8686c", p: "#f7e8d0", j: "#ff2e5c", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const oy = f % 24 < 12 ? 0 : -1;
    // Calyx crown
    px(10, 5 + oy, P.r1); px(12, 4 + oy, P.r1); px(14, 5 + oy, P.r1); px(11, 6 + oy, P.r0); px(12, 6 + oy, P.r1); px(13, 6 + oy, P.r0);
    // Round crimson body + split ruby seeds cavity
    for (let y = 7; y <= 19; y++) for (let x = 5; x <= 18; x++) {
      if (Math.hypot((x - 11.5) / 6.8, (y - 13) / 6.4) <= 1) px(x, y + oy, x < 9 && y < 11 ? P.r2 : x > 14 ? P.r0 : P.r1);
    }
    for (let y = 11; y <= 17; y++) for (let x = 10; x <= 16; x++) {
      if (Math.hypot(x - 13, y - 14) <= 3.3) px(x, y + oy, ((x + y) % 2 === 0) ? P.j : P.p);
    }
    const gl = [[12, 12], [14, 14], [12, 16]][Math.floor(f / 16) % 3];
    px(gl[0], gl[1] + oy, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return ripe_pomegranate_split_8bit;
},
function(){
const forged_garden_trowel_8bit = (() => {
  // 鍛造の園芸スコップ　12fps・48コマ
  const S = 24, N = 48, K = "#16151e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { m0: "#3a4256", m1: "#707d9b", m2: "#c8d6eb", w: "#a86430", g: "#f0c860", d: "#6e482c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let i = 0; i < 7; i++) { px(4 + i, 19 - i, P.w); px(5 + i, 19 - i, P.w); }
    px(10, 13, P.g); px(11, 12, P.g);
    for (let v = 0; v < 8; v++) {
      const hw = Math.max(0.5, 2.8 - v * 0.36);
      for (let u = -hw; u <= hw; u += 0.5) px(12 + v + u * 0.7, 11 - v + u * 0.7, Math.abs(u) > hw - 0.6 ? P.m2 : P.m1);
    }
    const dy = 7 + Math.round(((f % 24) / 24) * 11);
    px(19, dy, P.d);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return forged_garden_trowel_8bit;
},
function(){
const teacup_mimic_imp_8bit = (() => {
  // ティーカップのいたずら妖精　12fps・48コマ
  const S = 24, N = 48, K = "#201528";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#c2cadc", w1: "#ffffff", g: "#ecc44e", p: "#6a38a0", e: "#ffe04a", f: "#ff88a8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f % 48 >= 12 && f % 48 < 36 ? 2 : 1;
    const look = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Lifted porcelain lid
    for (let x = 6; x <= 16; x++) px(x, 7 - lift, P.w1);
    px(11, 6 - lift, P.g);
    // Mischievous violet imp eyes & horns peeking!
    for (let x = 8; x <= 14; x++) { px(x, 10, P.p); px(x, 11, P.p); }
    px(8, 9, P.w1); px(14, 9, P.w1);
    px(9 + look, 10, P.e); px(12 + look, 10, P.e);
    // Floral white porcelain teacup & saucer
    for (let y = 12; y <= 17; y++) for (let x = 6; x <= 16; x++) px(x, y, y === 12 ? P.g : (x > 13 ? P.w0 : P.w1));
    px(11, 14, P.f); px(17, 13, P.w1); px(18, 14, P.w1); px(17, 15, P.w0);
    for (let x = 4; x <= 18; x++) px(x, 18, P.w0);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return teacup_mimic_imp_8bit;
},
function(){
const potter_shaping_vase_8bit = (() => {
  // ろくろで壺を挽く陶芸家　12fps・48コマ
  const S = 24, N = 48, K = "#221718";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { h: "#633f2e", sk: "#f6c4a4", a: "#54884c", c0: "#824028", c1: "#d47e54", wh: "#6c768a", w: "#f0e8dc" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const wob = f % 12 < 6 ? 0 : 1;
    // Head
    for (let y = 4; y <= 9; y++) for (let x = 9; x <= 14; x++) px(x, y, y < 6 ? P.h : P.sk);
    px(10, 7, K); px(13, 7, K);
    // Apron torso
    for (let y = 10; y <= 15; y++) for (let x = 7; x <= 16; x++) px(x, y, (x >= 9 && x <= 14) ? P.a : P.w);
    // Spinning clay vase on slate wheel
    for (let y = 13; y <= 18; y++) for (let x = 10; x <= 13; x++) px(x, y, (y + wob) % 2 ? P.c1 : P.c0);
    for (let x = 6; x <= 17; x++) px(x, 19, P.wh);
    px(9, 15, P.sk); px(14, 15, P.sk);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return potter_shaping_vase_8bit;
},
function(){
const bookmark_ribbon_pop_8bit = (() => {
  // しおりが弾むブックマークUI　12fps・48コマ
  const S = 24, N = 48, K = "#1d1e2e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w: "#ffffff", t: "#b8c6dc", r: "#e6323e", R: "#9c1824", y: "#ffe05c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    for (let y = 4; y <= 19; y++) for (let x = 5; x <= 18; x++) {
      if (x === 5 || x === 18 || y === 4 || y === 19) dot(x, y, K);
      else dot(x, y, ((y === 12 || y === 15) && x >= 7 && x <= 15) ? P.t : P.w);
    }
    const drop = f < 12 ? 9 + (f % 4) : f < 24 ? 12 : 10;
    for (let y = 3; y <= drop; y++) {
      if (y === drop) { dot(13, y, P.R); dot(16, y, P.R); }
      else for (let x = 13; x <= 16; x++) dot(x, y, x === 16 ? P.R : P.r);
    }
    if (f >= 10 && f <= 20) dot(19, 8, P.y);
    return cv;
  };
})();
return bookmark_ribbon_pop_8bit;
},
function(){
const hedgehog_curled_peek_8bit = (() => {
  // 丸まって顔を出すハリネズミ　12fps・48コマ
  const S = 24, N = 48, K = "#221716";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { q0: "#4c2e1c", q1: "#8a5a38", q2: "#dec49c", f: "#eed0a8", p: "#d47e88" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const tw = f % 16 < 4 ? -1 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 7; y <= 17; y++) for (let x = 4; x <= 15; x++) {
      if (Math.hypot((x - 10) / 6, (y - 12) / 5.2) <= 1) px(x, y, (x + y) % 3 === 0 ? P.q2 : x < 7 ? P.q0 : P.q1);
    }
    for (let y = 11; y <= 17; y++) for (let x = 11; x <= 16; x++) px(x, y, P.f);
    px(17, 13, P.f); px(18, 13 + tw, K); px(14, 13, K); px(13, 14, P.p);
    px(8, 18, P.f); px(14, 18, P.f);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return hedgehog_curled_peek_8bit;
},
function(){
const fluffy_souffle_pancake_8bit = (() => {
  // 厚焼きスフレパンケーキ　12fps・48コマ
  const S = 24, N = 48, K = "#2d1a14";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { p: "#dce4f0", c: "#fae09c", t: "#d47c24", b: "#ffe458", s: "#8c3814" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const jig = Math.round(Math.sin(f * Math.PI * 4 / N) * 0.9);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let x = 4; x <= 19; x++) { px(x, 18, P.p); px(x, 17, P.p); }
    for (let y = 13; y <= 16; y++) for (let x = 6; x <= 17; x++) px(x, y, y === 13 ? P.t : P.c);
    for (let y = 8; y <= 12; y++) for (let x = 7; x <= 16; x++) px(x + jig, y, y === 8 ? P.t : P.c);
    px(10 + jig, 7, P.b); px(11 + jig, 7, P.b); px(12 + jig, 7, P.b);
    px(9 + jig, 9, P.s); px(13 + jig, 10, P.s);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return fluffy_souffle_pancake_8bit;
},
function(){
const pointing_finger_spark_8bit = (() => {
  // ひらめきを指す人差し指　12fps・48コマ
  const S = 24, N = 48, K = "#28171c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s0: "#d4886e", s1: "#f8c4a6", c: "#427ad4", y: "#ffe04a", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bob = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 7; y <= 14; y++) { px(10, y + bob, P.s1); px(11, y + bob, P.s0); }
    for (let y = 12; y <= 16; y++) for (let x = 9; x <= 15; x++) px(x, y + bob, x > 13 ? P.s0 : P.s1);
    for (let x = 8; x <= 15; x++) { px(x, 17 + bob, P.c); px(x, 18 + bob, P.c); }
    // Sparkle star above tip
    px(10, 4 + bob, f % 16 < 8 ? P.W : P.y);
    px(7, 6 + bob, P.y); px(14, 6 + bob, P.y);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return pointing_finger_spark_8bit;
}
]);
