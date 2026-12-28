window.pixelBatch("6691-8bit",[
function(){
const compact_rice_cooker_8bit = (() => {
  // 丸い小型炊飯器　12fps・48コマ
  const S = 24, N = 48, K = "#241b28";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#bfc8d8", w1: "#f5f8fd", W: "#ffffff", s: "#6e7a90", r: "#e6323e", st: "#dce4f8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const su = (f % 24) / 24;
    // Rising white steam puff
    px(13, 6 - su * 3, P.W); px(14, 5 - su * 3, P.st);
    // White rounded rice cooker body
    for (let y = 9; y <= 19; y++) for (let x = 5; x <= 18; x++) {
      if ((y === 9 || y === 19) && (x === 5 || x === 18)) continue;
      px(x, y, y === 12 ? P.s : x < 9 && y < 16 ? P.W : x > 15 || y > 17 ? P.w0 : P.w1);
    }
    // Top handle arch
    for (let x = 8; x <= 13; x++) px(x, 8, P.s);
    // Control panel & glowing red cook lamp
    for (let x = 9; x <= 14; x++) { px(x, 15, P.s); px(x, 16, P.s); }
    px(11, 16, f % 16 < 8 ? P.r : P.W); px(12, 16, P.r);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return compact_rice_cooker_8bit;
},
function(){
const colored_marble_jar_8bit = (() => {
  // ビー玉のガラス瓶　12fps・48コマ
  const S = 24, N = 48, K = "#1d1e2e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { c: "#c48444", g: "#9cc4e4", W: "#ffffff", m: ["#3c88ee","#38c468","#ec4048","#f5c22c","#9c58e6"] };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Cork stopper
    for (let y = 3; y <= 5; y++) for (let x = 9; x <= 14; x++) px(x, y, P.c);
    for (let x = 8; x <= 15; x++) px(x, 6, P.g);
    // Glass jar body packed with colorful marbles
    for (let y = 7; y <= 19; y++) for (let x = 6; x <= 17; x++) {
      if (x === 6 || x === 17 || y === 19) px(x, y, x === 6 ? P.W : P.g);
      else {
        const idx = (Math.floor((x - 7) / 2) + Math.floor((y - 7) / 2) * 3) % P.m.length;
        px(x, y, P.m[idx]);
      }
    }
    // Twinkling sparkle hopping across marbles!
    const sp = [[9, 10], [14, 12], [11, 16]][Math.floor(f / 16) % 3];
    px(sp[0], sp[1], P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return colored_marble_jar_8bit;
},
function(){
const brass_fountain_inkwell_8bit = (() => {
  // 万年筆インク壺　12fps・48コマ
  const S = 24, N = 48, K = "#161424";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g0: "#1e3470", g1: "#3c68c4", g2: "#98c0f8", i: "#122460", b0: "#9c6c1e", b1: "#f0c244", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f % 48 >= 12 && f % 48 < 36 ? 2 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Hinged brass lid flipping open
    for (let x = 8; x <= 15; x++) { px(x, 6 - lift, P.b1); px(x, 7 - lift, P.b0); }
    px(11, 5 - lift, P.b1); px(12, 5 - lift, P.b1);
    // Brass collar neck
    for (let x = 8; x <= 15; x++) { px(x, 9, P.b1); px(x, 10, P.b0); }
    // Octagonal navy ink bottle body
    for (let y = 11; y <= 19; y++) for (let x = 5; x <= 18; x++) {
      if ((y === 11 || y === 19) && (x === 5 || x === 18)) continue;
      px(x, y, x < 8 ? P.g2 : x > 15 ? P.g0 : (y >= 13 && y <= 16 && x >= 9 && x <= 14 ? P.W : P.g1));
    }
    px(11, 14, P.i); px(12, 14, P.i);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return brass_fountain_inkwell_8bit;
},
function(){
const wooden_blanket_chest_8bit = (() => {
  // 金具付きの木製収納箱　12fps・48コマ
  const S = 24, N = 48, K = "#201412";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#4c2614", w1: "#8a4b26", w2: "#c27e46", i: "#4c5064", b: "#f0e4ce", r: "#cc4e44" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f >= 12 && f < 36 ? 2 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    if (lift) { for (let x = 5; x <= 18; x++) { px(x, 10, P.b); px(x, 11, P.r); } }
    // Lid
    for (let y = 7 - lift; y <= 10 - lift; y++) for (let x = 4; x <= 19; x++) px(x, y, (x === 7 || x === 16) ? P.i : y === 7 - lift ? P.w2 : P.w1);
    // Chest body
    for (let y = 11; y <= 19; y++) for (let x = 4; x <= 19; x++) {
      px(x, y, (x === 7 || x === 16 || y === 19) ? P.i : (x >= 11 && x <= 12 && y >= 11 && y <= 13) ? P.i : (y === 15 ? P.w0 : P.w1));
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
return wooden_blanket_chest_8bit;
},
function(){
const glass_barometer_storm_8bit = (() => {
  // 雫型のストームグラス　12fps・48コマ
  const S = 24, N = 48, K = "#1d1e2b";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#63381e", w1: "#b07240", g: "#9ccff2", l: "#4490d6", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Teardrop glass bulb
    for (let y = 3; y <= 16; y++) {
      const t = (y - 3) / 13;
      const hw = Math.sin(Math.pow(t, 0.8) * Math.PI) * 5.2;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) {
        px(x, y, y >= 9 ? (x < 10 ? P.W : P.l) : P.g);
      }
    }
    // Floating snow crystal specks
    const u = (f % 24) / 24;
    px(10, 10 + u * 4, P.W); px(13, 14 - u * 3, P.W);
    // Wooden pedestal base
    for (let x = 6; x <= 17; x++) { px(x, 17, P.w1); px(x, 18, P.w0); px(x, 19, P.w0); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return glass_barometer_storm_8bit;
},
function(){
const vintage_film_projector_8bit = (() => {
  // 小型映写機　12fps・48コマ
  const S = 24, N = 48, K = "#161522";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { m0: "#2a2c3c", m1: "#505670", s: "#9aa8c4", W: "#fff8c4", y: "#ffd84a" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Two reels spinning
    const sp = f % 12 < 6;
    for (const cx of [6, 12]) {
      for (let y = 5; y <= 10; y++) for (let x = cx - 2; x <= cx + 2; x++) {
        if ((y === 5 || y === 10) && (x === cx - 2 || x === cx + 2)) continue;
        px(x, y, (x === cx && y === 7) ? P.m0 : ((x + y) % 2 === 0 && sp) ? P.m1 : P.s);
      }
    }
    // Projector body
    for (let y = 11; y <= 18; y++) for (let x = 4; x <= 14; x++) px(x, y, x > 12 ? P.m0 : P.m1);
    px(15, 13, P.s); px(15, 14, P.s); px(15, 15, P.s);
    // Warm flickering light beam cone
    for (let x = 16; x <= 20; x++) {
      const h = (x - 15) * 0.85;
      for (let y = Math.floor(14 - h); y <= Math.ceil(14 + h); y++) {
        if ((x + y + f) % 2 === 0 || x < 18) px(x, y, x < 18 ? P.W : P.y);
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
return vintage_film_projector_8bit;
},
function(){
const blue_mail_pillar_box_8bit = (() => {
  // 青いレトロ郵便ポスト　12fps・48コマ
  const S = 24, N = 48, K = "#16192c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b0: "#1a3878", b1: "#3064c4", b2: "#70aaf5", W: "#ffffff", r: "#e64a4a" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bounce = f >= 24 && f < 32 ? -1 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 19; y++) for (let x = 7; x <= 14; x++) {
      if (y === 4 && (x === 7 || x === 14)) continue;
      px(x, y + bounce, x < 9 ? P.b2 : x > 12 ? P.b0 : P.b1);
    }
    px(9, 8 + bounce, K); px(10, 8 + bounce, K); px(11, 8 + bounce, K); px(12, 8 + bounce, K);
    // White mail icon
    for (let y = 11; y <= 13; y++) for (let x = 9; x <= 12; x++) px(x, y + bounce, P.W);
    px(10, 12 + bounce, P.b1); px(11, 12 + bounce, P.b1);
    // Moving envelope
    if (f < 24) {
      const ex = 20 - Math.round((f / 24) * 7);
      px(ex - 1, 7, P.W); px(ex, 7, P.r); px(ex + 1, 7, P.W); px(ex - 1, 8, P.W); px(ex, 8, P.W); px(ex + 1, 8, P.W);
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
return blue_mail_pillar_box_8bit;
},
function(){
const snowy_pine_valley_8bit = (() => {
  // 雪の松林と渓谷（背景）　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { K: "#161d34", s0: "#1e3a78", s1: "#4c84cc", m: "#a8c0e4", t: "#225848", W: "#ffffff", w: "#d8eaff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      if (x === 3 || x === 20 || y === 3 || y === 20) { dot(x, y, P.K); continue; }
      if (y < 10) dot(x, y, y < 7 ? P.s0 : P.s1);
      else if (y < 14) dot(x, y, (Math.abs(x - 10) < (y - 9) * 1.4 || Math.abs(x - 16) < (y - 10) * 1.4) ? P.W : P.s1);
      else dot(x, y, y < 17 ? P.W : P.w);
    }
    // Pine trees
    for (const px0 of [6, 17]) {
      for (let k = 0; k < 5; k++) {
        dot(px0, 13 + k, P.t);
        if (k >= 1) { dot(px0 - 1, 13 + k, P.t); dot(px0 + 1, 13 + k, P.t); }
      }
      dot(px0, 13, P.W);
    }
    // Falling snow specks
    for (let i = 0; i < 4; i++) {
      const sy = 4 + ((Math.floor(f / 3) + i * 4) % 15);
      const sx = 5 + ((i * 5 + Math.floor(f / 4)) % 14);
      dot(sx, sy, P.W);
    }
    return cv;
  };
})();
return snowy_pine_valley_8bit;
},
function(){
const wooden_dock_pier_end_8bit = (() => {
  // 小さな木製桟橋　12fps・48コマ
  const S = 24, N = 48, K = "#1a1924";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#5a361e", w1: "#a87240", w2: "#d8a86e", b0: "#1c5ca8", b1: "#58b0f8", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Water pool
    for (let y = 14; y <= 18; y++) for (let x = 4; x <= 19; x++) {
      px(x, y, ((x + Math.floor(f / 4)) % 5 === 0 && y < 16) ? P.W : y < 16 ? P.b1 : P.b0);
    }
    // Plank deck
    for (let y = 10; y <= 13; y++) for (let x = 5; x <= 18; x++) px(x, y, y % 2 ? P.w2 : P.w1);
    // Pilings
    for (const lx of [5, 11, 17]) {
      for (let y = 7; y <= 17; y++) { px(lx, y, P.w2); px(lx + 1, y, P.w0); }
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
return wooden_dock_pier_end_8bit;
},
function(){
const embroidered_denim_cap_8bit = (() => {
  // 刺繍入りの青い野球帽　12fps・48コマ
  const S = 24, N = 48, K = "#16192c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { d0: "#1c387a", d1: "#3a6cc8", d2: "#709ee8", y: "#ffd83c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const hop = Math.round(Math.abs(Math.sin(f * Math.PI * 4 / N)) * 1.5);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 7; y <= 14; y++) {
      const hw = Math.sqrt(Math.max(0.1, 1 - ((14 - y) / 7.5) ** 2)) * 6.5;
      for (let x = Math.floor(10.5 - hw); x <= Math.ceil(10.5 + hw); x++) px(x, y - hop, x < 8 ? P.d2 : x > 13 ? P.d0 : P.d1);
    }
    px(10, 6 - hop, P.d2); px(10, 10 - hop, P.y); px(9, 11 - hop, P.y); px(11, 11 - hop, P.y);
    // Curved cap brim
    for (let x = 9; x <= 19; x++) { px(x, 14 - hop, P.d1); px(x, 15 - hop, P.d0); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return embroidered_denim_cap_8bit;
}
]);
