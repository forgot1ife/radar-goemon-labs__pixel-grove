window.pixelBatch("6731-8bit",[
function(){
const painted_nesting_doll_8bit = (() => {
  // マトリョーシカ　12fps・48コマ
  const S = 24, N = 48, K = "#241418";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { r0: "#9c1c2a", r1: "#e64042", y: "#f5c642", s: "#ffd9be", t: "#2c96a4", p: "#ff88a8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f >= 12 && f < 36 ? 2 : 0;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    if (lift) { for (let x = 9; x <= 14; x++) { px(x, 12, P.t); px(x, 11, P.s); } px(10, 11, K); px(13, 11, K); }
    for (let y = 5 - lift; y <= 11 - lift; y++) for (let x = 8; x <= 15; x++) {
      if (y === 5 - lift && (x === 8 || x === 15)) continue;
      px(x, y, (y >= 7 - lift && y <= 9 - lift && x >= 10 && x <= 13) ? P.s : P.r1);
    }
    px(10, 8 - lift, K); px(13, 8 - lift, K);
    for (let y = 13; y <= 19; y++) for (let x = 7; x <= 16; x++) {
      if (y === 19 && (x === 7 || x === 16)) continue;
      px(x, y, (x >= 10 && x <= 13) ? P.y : (x > 14 ? P.r0 : P.r1));
    }
    px(11, 16, P.p); px(12, 16, P.r1);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return painted_nesting_doll_8bit;
},
function(){
const brass_wall_sconce_lamp_8bit = (() => {
  // 壁掛け真鍮燭台　12fps・48コマ
  const S = 24, N = 48, K = "#241914";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b0: "#9c6c1e", b1: "#f0c244", g: "#fff2c4", a: "#ffbe3c", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lit = f % 24;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 5; y <= 19; y++) { px(5, y, P.b1); px(6, y, P.b0); }
    for (let x = 7; x <= 14; x++) px(x, 15, P.b1);
    px(14, 14, P.b0); px(14, 13, P.b0); px(14, 12, P.b0);
    for (let y = 5; y <= 11; y++) {
      const hw = 4.5 - (y - 5) * 0.38;
      for (let x = Math.floor(14 - hw); x <= Math.ceil(14 + hw); x++) {
        px(x, y, lit < 8 ? (y < 8 ? P.W : P.g) : lit < 16 ? (y < 7 ? P.W : P.a) : P.g);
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
return brass_wall_sconce_lamp_8bit;
},
function(){
const striped_bowling_pin_8bit = (() => {
  // 赤い二本線のボウリングピン　12fps・48コマ
  const S = 24, N = 48, K = "#201824";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { w0: "#c2ccdc", w1: "#ffffff", r: "#dc2e3c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const wob = Math.round(Math.sin(f * Math.PI * 4 / N) * 1);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 19; y++) {
      const sh = y < 12 ? wob : 0;
      const hw = y < 8 ? 1.5 : y < 12 ? 1.2 : y < 17 ? 3.2 : 2.2;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) {
        px(x + sh, y, (y === 8 || y === 10) ? P.r : x > 12 ? P.w0 : P.w1);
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
return striped_bowling_pin_8bit;
},
function(){
const wooden_ocarina_blue_8bit = (() => {
  // 青い陶器のオカリナ　12fps・48コマ
  const S = 24, N = 48, K = "#141a30";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { b0: "#1a429e", b1: "#3e88e6", b2: "#9cd2ff", g: "#f0c654", n: "#7ee0ff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 8; y <= 15; y++) for (let x = 4; x <= 19; x++) {
      if (Math.hypot((x - 12) / 7.5, (y - 11.5) / 3.8) <= 1) px(x, y, x === 9 ? P.g : y < 10 ? P.b2 : y > 13 ? P.b0 : P.b1);
    }
    px(11, 16, P.b1); px(12, 16, P.b0); px(11, 17, P.b0); px(10, 12, K); px(13, 11, K); px(16, 12, K);
    const ny = 6 - Math.round(((f % 24) / 24) * 3);
    px(13, ny, P.n); px(14, ny - 1, P.n); px(14, ny, P.n);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_ocarina_blue_8bit;
},
function(){
const folded_indigo_fabric_8bit = (() => {
  // 藍染め絞りの反物ロール　12fps・48コマ
  const S = 24, N = 48, K = "#121528";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { i0: "#1a2b66", i1: "#2f4fa0", w: "#f0f5ff", c: "#a87846" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const sw = Math.round(Math.sin(f * Math.PI * 2 / N) * 1.2);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 11; y <= 19; y++) for (let x = 5; x <= 17; x++) px(x + (y > 14 ? sw : 0), y, ((x + y) % 3 === 0) ? P.w : P.i0);
    for (let y = 4; y <= 12; y++) for (let x = 4; x <= 18; x++) px(x, y, (x === 4 || x === 5) ? P.c : ((x + y) % 2 === 0) ? P.w : P.i1);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return folded_indigo_fabric_8bit;
},
function(){
const wooden_honey_dipper_jar_8bit = (() => {
  // 蜂蜜瓶とハニーディッパー　12fps・48コマ
  const S = 24, N = 48, K = "#2b1910";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { h0: "#b86814", h1: "#f5b828", h2: "#fff096", w: "#b8783c", g: "#d8eeff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let i = 0; i < 6; i++) px(13 + i, 6 - lift, P.w);
    for (let y = 5; y <= 8; y++) for (let x = 10; x <= 13; x++) px(x, y - lift, y % 2 ? P.h1 : P.w);
    px(11, 9, P.h2); px(11, 10, P.h1); px(12, 11, P.h1);
    for (let y = 12; y <= 19; y++) for (let x = 7; x <= 16; x++) {
      if (y === 19 && (x === 7 || x === 16)) continue;
      px(x, y, y === 12 ? P.g : x < 10 ? P.h2 : x > 14 ? P.h0 : P.h1);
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
return wooden_honey_dipper_jar_8bit;
},
function(){
const electric_spark_ring_8bit = (() => {
  // 黄色い雷撃リング　12fps・48コマ
  const S = 24, N = 48, K = "#201c28";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { y0: "#e69a12", y1: "#fff04c", W: "#ffffff", cy: "#98eeff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    const a = f * Math.PI * 2 / N;
    for (let i = 0; i < 16; i++) {
      const th = a + i * Math.PI / 8;
      const r = 6.5 + (i & 1 ? 1.5 : -1.0);
      px(11.5 + Math.cos(th) * r, 11.5 + Math.sin(th) * r, i % 4 === 0 ? P.W : P.y1);
      px(11.5 + Math.cos(th) * (r - 0.8), 11.5 + Math.sin(th) * (r - 0.8), P.y0);
    }
    px(4, 5, f % 8 < 4 ? P.cy : P.W); px(19, 18, f % 8 >= 4 ? P.cy : P.W);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return electric_spark_ring_8bit;
},
function(){
const shield_buff_badge_icon_8bit = (() => {
  // 防御アップ紋章UI　12fps・48コマ
  const S = 24, N = 48, K = "#12172a";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s: "#c2d2e8", b0: "#1a429c", b1: "#3c88ee", cy: "#98f2ff", W: "#ffffff" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const ay = f % 24 < 12 ? 0 : -1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 4; y <= 19; y++) {
      const hw = y < 12 ? 6 : 6 - (y - 12) * 0.72;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) {
        const edge = Math.abs(x - 11.5) > hw - 1.1 || y === 4;
        px(x, y, edge ? P.s : x < 12 ? P.b1 : P.b0);
      }
    }
    px(11, 9 + ay, P.W); px(12, 9 + ay, P.W);
    px(10, 10 + ay, P.cy); px(13, 10 + ay, P.cy);
    px(9, 11 + ay, P.cy); px(14, 11 + ay, P.cy);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return shield_buff_badge_icon_8bit;
},
function(){
const wooden_canal_barge_8bit = (() => {
  // 運河の平底船　12fps・48コマ
  const S = 24, N = 48, K = "#1d1620";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { g: "#2c7c48", r: "#d63838", y: "#f0c642", b: "#2678d0", B: "#98e2ff", W: "#ffffff", p: "#ff789c" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const bob = f % 24 < 12 ? 0 : 1;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    px(10, 8 + bob, P.p); px(14, 8 + bob, P.y);
    for (let x = 6; x <= 16; x++) { px(x, 9 + bob, P.r); px(x, 10 + bob, P.g); px(x, 11 + bob, P.g); }
    px(9, 10 + bob, P.B); px(13, 10 + bob, P.B);
    for (let x = 4; x <= 19; x++) { px(x, 12 + bob, P.y); px(x, 13 + bob, P.r); px(x, 14 + bob, P.g); }
    for (let x = 3; x <= 20; x++) { px(x, 15, (x + Math.floor(f / 3)) % 4 === 0 ? P.W : P.B); px(x, 16, P.b); }
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return wooden_canal_barge_8bit;
},
function(){
const stone_well_bucket_roof_8bit = (() => {
  // 釣瓶の石積み井戸　12fps・48コマ
  const S = 24, N = 48, K = "#20181c";
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const P = { s0: "#787482", s1: "#c2bcc6", r: "#b84430", w: "#8a542e", rp: "#e6d2a8", wa: "#62c4f8" };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    ctx.clearRect(0, 0, S, S);
    const grid = new Array(S * S).fill("");
    const lift = f % 24 < 12 ? 0 : 2;
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) grid[y * S + x] = c; };
    for (let y = 3; y <= 8; y++) {
      const hw = (y - 3) * 1.3 + 1;
      for (let x = Math.floor(11.5 - hw); x <= Math.ceil(11.5 + hw); x++) px(x, y, P.r);
    }
    for (let y = 9; y <= 13; y++) { px(6, y, P.w); px(17, y, P.w); }
    px(11, 9, P.rp); px(11, 10, P.rp);
    px(10, 12 - lift, P.w); px(11, 12 - lift, P.wa); px(12, 12 - lift, P.w);
    px(10, 13 - lift, P.w); px(11, 13 - lift, P.w); px(12, 13 - lift, P.w);
    for (let y = 14; y <= 19; y++) for (let x = 6; x <= 17; x++) px(x, y, ((x + y) % 3 === 0) ? P.s1 : P.s0);
    const out = grid.slice();
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!grid[i] && (grid[i - 1] || grid[i + 1] || grid[i - S] || grid[i + S])) out[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (out[i]) { ctx.fillStyle = out[i]; ctx.fillRect(i % S, (i / S) | 0, 1, 1); }
    return cv;
  };
})();
return stone_well_bucket_roof_8bit;
}
]);
