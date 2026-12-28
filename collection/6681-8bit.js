window.pixelBatch("6681-8bit",[
function(){
const crescent_jade_amulet_8bit = (() => {
  // 三日月型の翡翠お守り　12fps・48コマ
  const S = 24, N = 48, K = "#10221c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r: "#d63042", R: "#8c1828", j0: "#145e44", j1: "#30b278", j2: "#8cf2b8", g: "#f0c848", W: "#e8fff0" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = Math.round(Math.sin(f * Math.PI * 2 / N) * 1);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Red braided knot cord
    px(11, 3, P.r); px(12, 3, P.R); px(10, 4, P.r); px(11, 4, P.r); px(12, 4, P.R); px(13, 4, P.R);
    px(11, 5, P.g); px(12, 5, P.g);
    px(9 + sw, 6, P.r); px(8 + sw, 8, P.r); px(14 + sw, 6, P.R); px(15 + sw, 8, P.R);
    // Crescent jade moon pendant
    for (let y = 7; y <= 19; y++) for (let x = 5; x <= 18; x++) {
      const d1 = Math.hypot(x - 11.5 - sw * 0.5, y - 13.5);
      const d2 = Math.hypot(x - 14.2 - sw * 0.5, y - 12.2);
      if (d1 <= 6.2 && d2 >= 4.4) {
        px(x, y, y < 12 && x < 10 ? P.j2 : x > 12 || y > 16 ? P.j0 : P.j1);
      }
    }
    px(12 + sw, 12, P.g);
    // Rising jade light mote
    const u = (f % 24) / 24;
    px(17, 17 - u * 10, u < 0.5 ? P.j2 : P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return crescent_jade_amulet_8bit;
},
function(){
const blooming_blue_hydrangea_8bit = (() => {
  // 青い紫陽花の花房　12fps・48コマ
  const S = 24, N = 48, K = "#161d30";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g0: "#285a30", g1: "#58a84a", b0: "#2e52b8", b1: "#649ef2", b2: "#bce0ff", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = Math.round(Math.sin(f * Math.PI * 2 / N) * 0.7);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Green leaves & stem
    for (let y = 14; y <= 20; y++) { px(11, y, P.g0); px(12, y, P.g1); }
    for (let x = 4; x <= 9; x++) { px(x, 15, P.g1); px(x, 16, P.g0); }
    for (let x = 14; x <= 19; x++) { px(x, 15, P.g1); px(x, 16, P.g0); }
    // Lush rounded blue hydrangea cluster
    for (let y = 4; y <= 15; y++) for (let x = 5; x <= 18; x++) {
      if (Math.hypot((x - 11.5) / 6.8, (y - 9.8) / 5.8) <= 1) {
        const k = (x + y) % 3;
        px(x + sw, y, k === 0 ? P.b2 : k === 1 ? P.b1 : P.b0);
      }
    }
    px(9 + sw, 7, P.W); px(14 + sw, 10, P.W);
    // Shimmering raindrop
    const dy = 16 + ((f % 24) >= 12 ? 2 : 0);
    px(17, dy, P.W); px(17, dy + 1, P.b2);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return blooming_blue_hydrangea_8bit;
},
function(){
const brass_plumb_bob_line_8bit = (() => {
  // 真鍮の下げ振り　12fps・48コマ
  const S = 24, N = 48, K = "#231914";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#6e4224", w1: "#b87c44", b0: "#a4701c", b1: "#f5ca48", b2: "#fff2a0", c: "#efe4cc", s: "#9aa8be" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const ang = f < 30 ? Math.sin(f / 30 * Math.PI * 4) * (1 - f / 30) * 0.45 : 0;
    const dx = Math.round(Math.sin(ang) * 4);
    // Wooden spool top bar
    for (let y = 3; y <= 6; y++) for (let x = 5; x <= 18; x++) {
      px(x, y, (x >= 9 && x <= 14) ? P.c : y === 3 ? P.w1 : P.w0);
    }
    // Cord descending
    for (let y = 7; y <= 11; y++) px(11.5 + dx * ((y - 6) / 12), y, P.c);
    // Turned brass conical plumb bob
    for (let y = 11; y <= 19; y++) {
      const hw = y < 13 ? 3 : Math.max(0.5, 3 - (y - 13) * 0.48);
      for (let x = Math.floor(11.5 + dx - hw); x <= Math.ceil(11.5 + dx + hw); x++) {
        px(x, y, y >= 18 ? P.s : x < 11.5 + dx ? P.b2 : x > 12 + dx ? P.b0 : P.b1);
      }
    }
    px(11.5 + dx, 20, P.s);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return brass_plumb_bob_line_8bit;
},
function(){
const mushroom_cap_slime_8bit = (() => {
  // キノコ傘の森スライム　12fps・48コマ
  const S = 24, N = 48, K = "#201a24";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r0: "#a8222e", r1: "#ec3c3e", c: "#fff7e4", g0: "#3e8c36", g1: "#8ee052", g2: "#d8ffa0", pk: "#ff8a9c", sp: "#fff2a0" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const hop = Math.round(Math.abs(Math.sin(f * Math.PI * 4 / N)) * 2);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Green slime base body
    for (let y = 13; y <= 19; y++) for (let x = 6; x <= 17; x++) {
      if (y === 19 && (x === 6 || x === 17)) continue;
      px(x, y - hop, y === 19 ? P.g0 : x < 9 && y < 16 ? P.g2 : P.g1);
    }
    px(9, 16 - hop, K); px(14, 16 - hop, K);
    px(8, 17 - hop, P.pk); px(15, 17 - hop, P.pk);
    // Red mushroom cap with white dots
    for (let y = 5; y <= 12; y++) {
      const hw = Math.sqrt(Math.max(0.1, 1 - ((12 - y) / 7.5) ** 2)) * 7.2;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) px(x, y - hop, x > 14 ? P.r0 : P.r1);
    }
    for (let x = 6; x <= 17; x++) px(x, 12 - hop, P.c);
    px(11, 7 - hop, P.c); px(12, 7 - hop, P.c); px(8, 10 - hop, P.c); px(15, 9 - hop, P.c);
    // Spore mote
    const su = (f % 24) / 24;
    px(4 + (f >= 24 ? 15 : 0), 15 - su * 8, P.sp);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return mushroom_cap_slime_8bit;
},
function(){
const street_crepe_baker_8bit = (() => {
  // クレープ焼き職人　12fps・48コマ
  const S = 24, N = 48, K = "#231820";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w: "#ffffff", W: "#dce4f0", sk: "#f8c6a6", h: "#633824", a: "#349aa8", ir: "#3a3848", cr: "#e8b654", wd: "#945e32" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const bob = f % 24 < 12 ? 0 : 1;
    // Chef hat
    for (let x = 8; x <= 15; x++) { px(x, 3 + bob, P.w); px(x, 4 + bob, P.w); px(x, 5 + bob, P.W); }
    // Head
    for (let y = 6; y <= 10; y++) for (let x = 8; x <= 15; x++) px(x, y + bob, y === 6 ? P.h : P.sk);
    px(10, 8 + bob, K); px(13, 8 + bob, K);
    // Striped apron torso
    for (let y = 11; y <= 15; y++) for (let x = 7; x <= 16; x++) px(x, y + bob, (x % 2 === 0 && x >= 9 && x <= 14) ? P.a : P.w);
    // Round iron griddle & wooden counter
    for (let x = 4; x <= 19; x++) { px(x, 16, P.ir); px(x, 17, P.ir); px(x, 18, P.wd); px(x, 19, P.wd); }
    for (let x = 7; x <= 16; x++) px(x, 16, P.cr);
    // Spinning spreader stick
    const sx = 11 + Math.round(Math.cos(f * Math.PI * 2 / N) * 3);
    px(sx, 15, P.wd); px(sx + 1, 14, P.wd); px(sx + 1, 13, P.sk);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return street_crepe_baker_8bit;
},
function(){
const notification_bell_badge_8bit = (() => {
  // 通知ベルと赤バッジ　12fps・48コマ
  const S = 24, N = 48, K = "#25161e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g0: "#b87a18", g1: "#f5c230", g2: "#fff096", r: "#e6323e", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f < 24 ? Math.round(Math.sin(f * Math.PI / 6) * (1 - f / 24) * 1.4) : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Bell body
    px(11, 5, P.g0); px(12, 5, P.g1);
    for (let y = 6; y <= 15; y++) {
      const hw = y < 10 ? 3 + (y - 6) * 0.5 : y < 14 ? 5 : 6.5;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) {
        px(x + (y > 9 ? sw : 0), y, x < 10 ? P.g2 : x > 14 ? P.g0 : P.g1);
      }
    }
    px(11 - sw, 17, P.g0); px(12 - sw, 17, P.g1);
    // Glossy red notification dot badge top-right
    const pop = f < 16 && f % 8 < 4 ? -1 : 0;
    for (let y = 4; y <= 9; y++) for (let x = 14; x <= 19; x++) {
      if (Math.hypot(x - 16.5, y - 6.5) <= 2.9) px(x, y + pop, P.r);
    }
    px(16, 5 + pop, P.W); px(16, 6 + pop, P.W); px(16, 8 + pop, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return notification_bell_badge_8bit;
},
function(){
const puffin_holding_fish_8bit = (() => {
  // 小魚をくわえたツノメドリ　12fps・48コマ
  const S = 24, N = 48, K = "#1d1624";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b: "#2c3048", w: "#f5f8fd", o: "#f26c24", y: "#ffd94a", f: "#8cc8f8", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const flap = f % 12 < 6 ? 0 : -1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Head
    for (let y = 4; y <= 9; y++) for (let x = 8; x <= 14; x++) px(x, y, (y < 6 || x < 10) ? P.b : P.w);
    px(11, 7, K);
    // Orange beak & silver little fish!
    px(15, 7, P.y); px(16, 7, P.o); px(17, 7, P.o); px(15, 8, P.o); px(16, 8, P.o);
    px(17, 9, P.f); px(18, 9, P.W); px(19, 9, P.f);
    // Plump black-and-white body
    for (let y = 10; y <= 17; y++) for (let x = 7; x <= 14; x++) px(x, y, x < 10 ? P.b : P.w);
    // Flapping wing
    for (let y = 11; y <= 15; y++) { px(5, y + flap, P.b); px(6, y + flap, P.b); }
    // Webbed orange feet
    px(8, 18, P.o); px(9, 18, P.o); px(12, 18, P.o); px(13, 18, P.o);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return puffin_holding_fish_8bit;
},
function(){
const crispy_shrimp_tempura_8bit = (() => {
  // 大海老の天ぷら　12fps・48コマ
  const S = 24, N = 48, K = "#2d1712";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { c0: "#b86818", c1: "#f0b030", c2: "#ffe87c", r: "#dc3830", R: "#8c1820", s: "#d8e0f2" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Red fanned shrimp tail upper-right
    px(16, 7, P.r); px(17, 6, P.r); px(18, 7, P.r); px(17, 8, P.R); px(18, 9, P.r); px(16, 9, P.R);
    // Golden crispy diagonal tempura body
    const pts = [[5,17],[6,16],[7,15],[8,14],[9,13],[10,12],[11,11],[12,10],[13,9],[14,8]];
    for (const [bx, by] of pts) {
      px(bx, by, P.c2); px(bx + 1, by, P.c1); px(bx, by + 1, P.c1); px(bx + 1, by + 1, P.c0);
    }
    px(5, 16, P.c2); px(8, 12, P.c2); px(11, 9, P.c2); px(10, 14, P.c0);
    // Animated hot steam
    const st = (f % 24) / 24;
    px(7, 9 - st * 4, P.s); px(12, 6 - ((st + 0.5) % 1) * 2, P.s);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return crispy_shrimp_tempura_8bit;
},
function(){
const yawning_sleepy_mouth_8bit = (() => {
  // 眠たいあくびの口元　12fps・48コマ
  const S = 24, N = 48, K = "#2c1420";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s: "#fcc4ae", c: "#ff8ba0", m: "#6e1a36", t: "#ff7288", W: "#ffffff", b: "#9ce0ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const yawn = Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5;
    const mh = yawn > 0.5 ? 3 : 2;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 6; y <= 17; y++) for (let x = 4; x <= 19; x++) {
      if (Math.hypot((x - 11.5) / 7.8, (y - 11.5) / 5.8) <= 1) px(x, y, P.s);
    }
    px(6, 10, P.c); px(7, 10, P.c); px(16, 10, P.c); px(17, 10, P.c);
    for (let y = 12 - Math.floor(mh / 2); y <= 12 + Math.ceil(mh / 2); y++) {
      for (let x = 9; x <= 14; x++) px(x, y, y === 12 + Math.ceil(mh / 2) ? P.t : P.m);
    }
    px(10, 12 - Math.floor(mh / 2), P.W); px(11, 12 - Math.floor(mh / 2), P.W);
    // Floating sleepy bubble
    const by = 8 - (yawn > 0.5 ? 3 : 1);
    px(17, by, P.b); px(18, by, P.W); px(17, by + 1, P.b); px(18, by + 1, P.b);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return yawning_sleepy_mouth_8bit;
},
function(){
const wooden_tongue_depressor_8bit = (() => {
  // 木製舌圧子ガラス瓶　12fps・48コマ
  const S = 24, N = 48, K = "#202430";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#a6d2f0", W: "#ffffff", m: "#9aa8be", w0: "#b88a4c", w1: "#f0cb88" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Steel lid knob & rim
    px(11, 3, P.W); px(12, 3, P.m);
    for (let x = 7; x <= 16; x++) { px(x, 4, P.W); px(x, 5, P.m); }
    // Clear glass jar + fanned pale wood tongue depressors
    for (let y = 6; y <= 19; y++) for (let x = 7; x <= 16; x++) {
      if (x === 7 || x === 16 || y === 19) px(x, y, x === 7 ? P.W : P.g);
      else if (y >= 14 && y <= 17 && x >= 8 && x <= 15) px(x, y, (x === 10 && y >= 15) ? P.g : P.W);
      else px(x, y, ((x + sw) % 2 === 0 && x >= 8 && x <= 15 && y >= 7) ? P.w1 : P.w0);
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
return wooden_tongue_depressor_8bit;
}
]);
