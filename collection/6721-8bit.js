window.pixelBatch("6721-8bit",[
function(){
const digital_pulse_oximeter_8bit = (() => {
  // パルスオキシメータ　12fps・48コマ
  const S = 24, N = 48, K = "#161926";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w: "#f2f6ff", b0: "#2864b8", b1: "#589ce8", s: "#121c30", r: "#ff4c64", cy: "#4cf0ff", g: "#525e74" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 6; y <= 11; y++) for (let x = 4; x <= 19; x++) px(x, y, y === 11 ? P.b1 : P.w);
    for (let y = 12; y <= 14; y++) for (let x = 4; x <= 19; x++) px(x, y, P.g);
    for (let y = 15; y <= 17; y++) for (let x = 4; x <= 19; x++) px(x, y, P.b0);
    // OLED screen
    for (let y = 7; y <= 10; y++) for (let x = 6; x <= 15; x++) px(x, y, P.s);
    px(7, 8, f % 16 < 8 ? P.r : P.s); px(8, 9, P.r);
    const wx = 10 + (Math.floor(f / 3) % 5);
    for (let x = 10; x <= 14; x++) px(x, x === wx ? 8 : 9, P.cy);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return digital_pulse_oximeter_8bit;
},
function(){
const retro_blender_berry_8bit = (() => {
  // 苺のレトロミキサー　12fps・48コマ
  const S = 24, N = 48, K = "#1d1f2e";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b0: "#4282b0", b1: "#8bc4e8", g: "#d8f0ff", m: "#f7a8be", r: "#e03048", s: "#9aa6bc", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let x = 7; x <= 16; x++) px(x, 4, P.b0);
    for (let y = 5; y <= 14; y++) for (let x = 7; x <= 15; x++) {
      px(x, y, x === 7 ? P.W : y < 8 ? P.g : P.m);
    }
    const sy = f % 12 < 6 ? 10 : 12;
    px(10, sy, P.r); px(13, 21 - sy, P.r);
    px(16, 7, P.g); px(17, 9, P.g); px(16, 11, P.g);
    for (let y = 15; y <= 19; y++) for (let x = 6; x <= 17; x++) px(x, y, y === 15 ? P.s : x > 14 ? P.b0 : P.b1);
    px(10, 17, P.r);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return retro_blender_berry_8bit;
},
function(){
const pastel_sticky_note_pad_8bit = (() => {
  // めくれる付箋ブロック　12fps・48コマ
  const S = 24, N = 48, K = "#2a1e28";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b: "#8bc4f5", p: "#ffa8c6", y0: "#e6ba28", y1: "#fff084", W: "#fffad8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const peel = f >= 12 && f < 36 ? 3 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 16; y <= 19; y++) for (let x = 4; x <= 19; x++) px(x, y, P.b);
    for (let y = 13; y <= 15; y++) for (let x = 4; x <= 19; x++) px(x, y, P.p);
    for (let y = 4; y <= 12; y++) for (let x = 4; x <= 19; x++) {
      const curl = (x + y) >= 31 - peel;
      px(x, y, curl ? P.y0 : y === 4 ? P.W : P.y1);
    }
    px(19 - peel, 12 - peel, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return pastel_sticky_note_pad_8bit;
},
function(){
const round_pouf_ottoman_8bit = (() => {
  // 編み込みニットの丸オットマン　12fps・48コマ
  const S = 24, N = 48, K = "#2b1c12";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { m0: "#9e6218", m1: "#e6a834", m2: "#ffe06c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sq = f % 24 >= 10 && f % 24 < 18 ? 1 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 7 + sq; y <= 17; y++) for (let x = 4 - sq; x <= 19 + sq; x++) {
      if (Math.hypot((x - 11.5) / (8 + sq), (y - 12 - sq * 0.5) / (5.5 - sq * 0.5)) <= 1) {
        px(x, y, (x % 3 === 0) ? P.m0 : y < 11 ? P.m2 : P.m1);
      }
    }
    px(11, 10 + sq, P.m0); px(12, 10 + sq, P.m0);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return round_pouf_ottoman_8bit;
},
function(){
const glass_alcohol_burner_8bit = (() => {
  // アルコールランプ　12fps・48コマ
  const S = 24, N = 48, K = "#1d1e2b";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#c8ecff", l: "#4ca4e0", s: "#9aa8be", b: "#3c88ff", o: "#ff8c20", y: "#fff070", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f % 12 < 6 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    // Swaying blue-and-amber flame
    px(11 + sw, 4, P.o); px(11, 5, P.y); px(12, 5, P.o); px(11, 6, P.y); px(12, 6, P.b); px(11, 7, P.b); px(12, 7, P.b);
    // Silver collar
    for (let x = 9; x <= 14; x++) { px(x, 8, P.s); px(x, 9, P.W); }
    // Glass dome flask
    for (let y = 10; y <= 19; y++) {
      const hw = Math.min(7, 3.5 + (y - 10) * 0.7);
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) {
        px(x, y, y >= 14 ? (x < 9 ? P.W : P.l) : P.g);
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
return glass_alcohol_burner_8bit;
},
function(){
const handheld_walkie_talkie_8bit = (() => {
  // 携帯トランシーバー　12fps・48コマ
  const S = 24, N = 48, K = "#141520";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b: "#3c4256", y: "#f5c230", g0: "#286e3c", g1: "#52eb74", s: "#2c6862", cy: "#70e4ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 8; y++) px(8, y, P.b);
    for (let y = 9; y <= 19; y++) for (let x = 7; x <= 14; x++) {
      px(x, y, (x === 7 || x === 14) ? P.y : (y >= 11 && y <= 12 && x >= 9 && x <= 12) ? P.s : (y >= 15 && y % 2 === 1) ? K : P.b);
    }
    px(10, 10, f % 16 < 8 ? P.g1 : P.g0);
    // Cyan radio wave arc
    if (f % 16 < 12) { px(16, 6, P.cy); px(17, 5, P.cy); px(17, 7, P.cy); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return handheld_walkie_talkie_8bit;
},
function(){
const lavender_hills_sunset_8bit = (() => {
  // 夕焼けのラベンダー畑（背景）　12fps・48コマ
  const S = 24, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { K: "#251636", s0: "#6a2e72", s1: "#e66a58", s2: "#ffbe54", s3: "#fff096", l0: "#542a88", l1: "#9e62d6", l2: "#d8b0fa" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    const sw = f % 24 < 12 ? 0 : 1;
    for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
      if (x === 3 || x === 20 || y === 3 || y === 20) { dot(x, y, P.K); continue; }
      if (y < 12) dot(x, y, (Math.hypot(x - 11.5, y - 11) < 3) ? P.s3 : y < 7 ? P.s0 : y < 10 ? P.s1 : P.s2);
      else dot(x, y, ((x + sw + y) % 3 === 0) ? P.l2 : ((x + y) % 2 === 0) ? P.l1 : P.l0);
    }
    return cv;
  };
})();
return lavender_hills_sunset_8bit;
},
function(){
const ice_floe_drift_tile_8bit = (() => {
  // 流氷ブロック　12fps・48コマ
  const S = 24, N = 48, K = "#162038";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#1c5ca8", w1: "#58b0f8", i0: "#6ab4e6", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bob = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 13; y <= 18; y++) for (let x = 4; x <= 19; x++) px(x, y, y < 15 ? P.w1 : P.w0);
    for (let y = 7; y <= 13; y++) for (let x = 5; x <= 18; x++) {
      if ((y === 7 || y === 13) && (x === 5 || x === 18)) continue;
      px(x, y + bob, y >= 11 ? P.i0 : P.W);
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
return ice_floe_drift_tile_8bit;
},
function(){
const plaid_wool_scarf_knot_8bit = (() => {
  // タータンチェックのマフラー　12fps・48コマ
  const S = 24, N = 48, K = "#241418";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r0: "#9c1e2a", r1: "#e64648", g: "#225c3a", y: "#f0ca54" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const plaid = (x, y) => (x % 4 === 0) ? P.y : (y % 4 === 0) ? P.g : ((x + y) % 2 ? P.r1 : P.r0);
    for (let y = 5; y <= 10; y++) for (let x = 5; x <= 18; x++) {
      if (y === 5 && (x === 5 || x === 18)) continue;
      if (y === 7 && x >= 9 && x <= 14) continue;
      px(x, y, plaid(x, y));
    }
    for (let y = 11; y <= 18; y++) for (let x = 7; x <= 11; x++) px(x + (y > 14 ? sw : 0), y, plaid(x, y));
    for (let y = 11; y <= 19; y++) for (let x = 13; x <= 16; x++) px(x + (y > 14 ? sw : 0), y, plaid(x, y));
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return plaid_wool_scarf_knot_8bit;
},
function(){
const mint_mojito_tall_glass_8bit = (() => {
  // ミント葉モヒート　12fps・48コマ
  const S = 24, N = 48, K = "#162228";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#a6d8ee", W: "#ffffff", aq: "#7ee0cf", l0: "#288438", l1: "#7ee058", st: "#24665c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    px(13, 6, P.st); px(14, 5, P.st); px(15, 4, P.st);
    px(9, 6, P.l1); px(10, 5, P.l1); px(11, 6, P.l0); px(6, 7, P.l1); px(7, 8, P.l0);
    for (let y = 8; y <= 19; y++) for (let x = 8; x <= 14; x++) {
      if (x === 8 || x === 14 || y === 19) px(x, y, x === 8 ? P.W : P.g);
      else px(x, y, (y === 14 && x < 11) ? P.l0 : y === 16 ? P.l1 : P.aq);
    }
    px(11, 17 - ((f % 24) / 24) * 7, P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return mint_mojito_tall_glass_8bit;
}
]);
