window.pixelBatch("6741-8bit",[
function(){
const feathered_ranger_hood_8bit = (() => {
  // 羽根飾りの深緑フード　12fps・48コマ
  const S = 24, N = 48, K = "#161c18";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g0: "#1f4c2c", g1: "#3e824c", g2: "#6cb26c", r: "#e63c3e", b: "#e6b23c", sh: "#0e1612" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 5; y <= 13; y++) for (let x = 7; x <= 16; x++) {
      if (y === 5 && (x < 9 || x > 14)) continue;
      px(x, y, (x >= 11 && x <= 15 && y >= 8 && y <= 12) ? P.sh : y < 8 ? P.g2 : P.g1);
    }
    for (let y = 14; y <= 18; y++) for (let x = 4; x <= 19; x++) px(x + (y > 16 ? sw : 0), y, x > 14 ? P.g0 : P.g1);
    px(11, 14, P.b); px(12, 14, P.b);
    px(6, 7 - sw, P.r); px(7, 8, P.r); px(8, 9, P.r);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return feathered_ranger_hood_8bit;
},
function(){
const opening_cherry_blossom_8bit = (() => {
  // 満開の桜一輪　12fps・48コマ
  const S = 24, N = 48, K = "#2d1828";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { p0: "#e688a8", p1: "#ffd0e2", c: "#d43868", y: "#ffe058" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const a = f * Math.PI * 2 / N;
    for (let k = 0; k < 5; k++) {
      const ang = -Math.PI / 2 + Math.sin(a) * 0.1 + k * Math.PI * 2 / 5;
      const cx = 11.5 + Math.cos(ang) * 4.5, cy = 11.5 + Math.sin(ang) * 4.5;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.hypot(i, j) <= 2.3) px(cx + i, cy + j, Math.hypot(i, j) < 1.2 ? P.p1 : P.p0);
      }
    }
    px(11, 11, P.c); px(12, 11, P.y); px(11, 12, P.y); px(12, 12, P.c);
    // Drifting petal
    px(16 + (f % 24) * 0.15, 16 + (f % 24) * 0.15, P.p1);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return opening_cherry_blossom_8bit;
},
function(){
const wooden_hand_plane_tool_8bit = (() => {
  // 木製かんな道具　12fps・48コマ
  const S = 24, N = 48, K = "#231712";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#825228", w1: "#d8a464", m: "#a8b8d0", s: "#fff2c8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const ox = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.4);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 13; y <= 17; y++) for (let x = 4; x <= 19; x++) px(x + ox, y, y === 13 ? P.w1 : P.w0);
    for (let k = 0; k < 6; k++) { px(11 + k * 0.6 + ox, 12 - k, P.m); px(12 + k * 0.6 + ox, 12 - k, P.m); }
    px(9 + ox, 11, P.s); px(8 + ox, 10, P.s); px(7 + ox, 9, P.s); px(8 + ox, 8, P.s);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_hand_plane_tool_8bit;
},
function(){
const clockwork_beetle_bot_8bit = (() => {
  // からくりカブトムシ　12fps・48コマ
  const S = 24, N = 48, K = "#201512";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b0: "#9e6020", b1: "#e6b23c", b2: "#fff096", c: "#687a94", cy: "#62e8ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const nod = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.1);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Spinning back gear
    for (let y = 5; y <= 10; y++) for (let x = 6; x <= 11; x++) if ((x + y + Math.floor(f / 4)) % 2 === 0 || Math.hypot(x - 8.5, y - 7.5) < 2) px(x, y, P.b2);
    // Brass carapace
    for (let y = 11; y <= 17; y++) for (let x = 4; x <= 15; x++) px(x, y, x > 12 ? P.b0 : P.b1);
    px(15, 13, P.cy);
    // Horn
    px(16, 12 - nod, P.b1); px(17, 10 - nod, P.b2); px(18, 8 - nod, P.b2); px(19, 7 - nod, P.b2);
    // Legs
    px(5, 18, P.c); px(10, 18, P.c); px(14, 18, P.c);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return clockwork_beetle_bot_8bit;
},
function(){
const florist_bouquet_girl_8bit = (() => {
  // 花束のお花屋さん　12fps・48コマ
  const S = 24, N = 48, K = "#24171e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { h: "#703e28", sk: "#f9ccb0", a: "#4a9458", p: "#ff5c8a", y: "#ffdf54", r: "#e63946", pr: "#e8c89c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bob = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 9; y++) for (let x = 8; x <= 15; x++) px(x, y + bob, (y < 6 || x === 8 || x === 15) ? P.h : P.sk);
    px(10, 7 + bob, K); px(13, 7 + bob, K);
    for (let y = 10; y <= 19; y++) for (let x = 7; x <= 16; x++) px(x, y + bob, P.a);
    // Colorful tulip bouquet
    px(9, 13 + bob, P.p); px(11, 12 + bob, P.y); px(14, 13 + bob, P.r);
    for (let y = 14; y <= 17; y++) for (let x = 10; x <= 13; x++) px(x, y + bob, P.pr);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return florist_bouquet_girl_8bit;
},
function(){
const search_magnifier_scan_8bit = (() => {
  // 検索虫眼鏡UI　12fps・48コマ
  const S = 24, N = 48, K = "#14192c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b: "#3276dc", l: "#c8eeff", W: "#ffffff", h: "#4a526e" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sweep = (f % 24) - 4;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 14; y++) for (let x = 4; x <= 14; x++) {
      const d = Math.hypot(x - 9, y - 9);
      if (d <= 5.2) px(x, y, d > 3.6 ? P.b : Math.abs(x + y - 14 - sweep) < 1.2 ? P.W : P.l);
    }
    for (let i = 0; i < 6; i++) { px(13 + i, 13 + i, P.h); px(14 + i, 13 + i, P.h); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return search_magnifier_scan_8bit;
},
function(){
const alpaca_fluffy_chew_8bit = (() => {
  // もふもふアルパカ　12fps・48コマ
  const S = 24, N = 48, K = "#261c20";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#dcd0bc", w1: "#fffcf4", s: "#f0ccba", h: "#4c382c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const ch = f % 12 < 6 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 11; y <= 16; y++) for (let x = 5; x <= 14; x++) px(x, y, y === 16 ? P.w0 : P.w1);
    px(7, 17, P.w0); px(7, 18, P.h); px(12, 17, P.w0); px(12, 18, P.h);
    for (let y = 5; y <= 12; y++) for (let x = 13; x <= 16; x++) px(x, y, P.w1);
    px(13, 4, P.w0); px(16, 4, P.w1);
    px(17, 7 + ch, P.s); px(18, 7, P.s); px(15, 6, K);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return alpaca_fluffy_chew_8bit;
},
function(){
const colorful_macaron_tower_8bit = (() => {
  // 三段パステルマカロン　12fps・48コマ
  const S = 24, N = 48, K = "#2c1926";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#82d482", y: "#fae062", p: "#ff9ab8", c: "#fffaf0", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const mac = (y0, col, dx) => {
      for (let x = 6; x <= 17; x++) { px(x + dx, y0, col); px(x + dx, y0 + 1, col); px(x + dx, y0 + 2, P.c); px(x + dx, y0 + 3, col); }
    };
    mac(15, P.g, 0); mac(10, P.y, sw); mac(5, P.p, 0);
    px(4, 7, f % 16 < 8 ? P.W : P.y); px(19, 13, f % 16 >= 8 ? P.W : P.y);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return colorful_macaron_tower_8bit;
},
function(){
const clapping_happy_hands_8bit = (() => {
  // 拍手する明るい両手　12fps・48コマ
  const S = 24, N = 48, K = "#26151c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s0: "#d48a70", s1: "#f8c6a6", c: "#488ce0", y: "#ffe04c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const gap = f % 12 < 4 ? 0 : f % 12 < 8 ? 1 : 2;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 8; y <= 16; y++) {
      px(10 - gap, y, P.s1); px(9 - gap, y, P.s1); px(8 - gap, y, P.s0);
      px(13 + gap, y, P.s1); px(14 + gap, y, P.s1); px(15 + gap, y, P.s0);
    }
    for (let x = 6 - gap; x <= 10 - gap; x++) { px(x, 17, P.c); px(x, 18, P.c); }
    for (let x = 13 + gap; x <= 17 + gap; x++) { px(x, 17, P.c); px(x, 18, P.c); }
    if (gap === 0) { px(11, 4, P.y); px(12, 4, P.y); px(8, 5, P.y); px(15, 5, P.y); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return clapping_happy_hands_8bit;
},
function(){
const ice_pack_cloth_bag_8bit = (() => {
  // レトロ氷嚢パック　12fps・48コマ
  const S = 24, N = 48, K = "#161c2e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b: "#3c84d6", W: "#ffffff", s: "#9aa8be", cy: "#98f0ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let x = 9; x <= 14; x++) { px(x, 5, P.s); px(x, 6, P.s); }
    for (let y = 7; y <= 18; y++) for (let x = 5; x <= 18; x++) {
      if (Math.hypot((x - 11.5) / 6.8, (y - 12.8) / 5.8) <= 1) {
        px(x, y, ((Math.floor(x / 2) + Math.floor(y / 2)) & 1) ? P.W : P.b);
      }
    }
    const u = (f % 24) / 24;
    px(4, 13 - u * 4, P.cy); px(19, 10 - u * 3, P.cy);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return ice_pack_cloth_bag_8bit;
}
]);
