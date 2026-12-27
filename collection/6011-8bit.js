window.pixelBatch("6011-8bit",[
function(){
const magnetic_rail_floor_8bit = (() => {
  // 磁石で吸着する鉄床　12fps・48コマ
  const N = 24;
  const PAL = {"M":"#b9bfd2","m":"#767d9c","D":"#474b66","H":"#f0f3fc","R":"#ea4450","r":"#a51f3c","B":"#3f82ee","b":"#22499f","C":"#35c4ee","Y":"#ffc820"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    "..HHHHHHHHHHHHHH..",
    ".MRRRRRRMMBBBBBBM.",
    "MRRRRRRMMMMBBBBBBM",
    "mmmmmmmmmmmmmmmmmm",
    "mHrrRRRmmmmBBBbbHm",
    "mmRRRRRmmmmBBBBBmm",
    "mmrrrrrmmmmbbbbbmm",
    "mHmmmmmmmmmmmmmmHm",
    "DDDDDDDDDDDDDDDDDD"
  ], 2, 10);
  for (let i = 0; i < 2; i++) {
    const q = ((t + i * 12) % 24) / 24;
    const x = Math.round(4 + q * 11), h = 2 + Math.round(3 * Math.sin(q * Math.PI));
    line(x, 11, x, 11 - h, 'C'); px(x + 1, 10 - h, 'C'); px(x + 2, 10 - h, 'C'); line(x + 3, 11 - h, x + 3, 11, 'C');
  }
  const k = t % 24;
  if (k < 8) { px(3, 4, 'Y'); if (k > 2) { px(2, 4, 'Y'); px(4, 4, 'Y'); px(3, 3, 'Y'); px(3, 5, 'Y'); } }
  else if (k > 11 && k < 20) { px(18, 3, 'Y'); if (k > 13) { px(17, 3, 'Y'); px(19, 3, 'Y'); px(18, 2, 'Y'); px(18, 4, 'Y'); } }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return magnetic_rail_floor_8bit;
},
function(){
const quilted_vest_8bit = (() => {
  // 中綿のキルティングベスト　12fps・48コマ
  const N = 24;
  const PAL = {"G":"#2f7a56","g":"#1b5040","H":"#58a874","Y":"#f2c14e","J":"#fffbe0","d":"#123a32"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    "...HHdd....ddGG...",
    "...HGGdd..ddGGg...",
    "...HGGGdddddGGg...",
    "...HGHGGddGGHGg...",
    "..dGHGHGddGHGHGd..",
    "..dHGGGHddHGGGHd..",
    "HHHGHGHGddGHGHGggg",
    "HHHHGGGHddHGGGHggg",
    "HHGHGHGHddGHGHGGgg",
    "HGHGGGHGddHGGGHGgg",
    "HHGHGHGHddGHGHGGgg",
    "HGHGGGHGddHGGGHGgg",
    "HHGHGHGHddGHGHGGgg"
  ], 2, 3);
  const sw = Math.round(wave(t, 48));
  map(["HHHHGGHGddGGGGGGgg", "gggggggg..gggggggg"], 2 + sw, 16);
  for (let i = 0; i < 4; i++) rect(10, 8 + i * 3, 2, 1, 'Y');
  const k = Math.floor(t / 12);
  if (t % 12 < 7) { const y = 8 + k * 3; px(10, y, 'J'); if (t % 12 > 1 && t % 12 < 5) { px(9, y, 'J'); px(12, y, 'J'); px(10, y - 1, 'J'); px(10, y + 1, 'J'); } }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return quilted_vest_8bit;
},
function(){
const matcha_tonic_8bit = (() => {
  // 抹茶トニックの二層杯　12fps・24コマ
  const N = 24;
  const PAL = {"G":"#e9f8ff","g":"#6fa0bc","A":"#c4f0ea","a":"#8fd4d8","M":"#6dbb3c","m":"#458a2c","L":"#a9dc5c","I":"#ffffff","S":"#ff6b6b","Y":"#ffc820"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  for (let y = 4; y <= 19; y++) {
    const i = Math.floor((y - 4) / 6), x0 = 4 + i, x1 = 16 - i;
    const b = 10 + ((Math.floor(t / 3) % 2) ^ 0);
    for (let x = x0; x <= x1; x++) {
      let c = y < 6 ? 'G' : y < 7 ? 'L' : y < b ? 'M' : y === b ? ((x + Math.floor(t / 3)) % 3 ? 'M' : 'L') : y === b + 1 ? ((x + Math.floor(t / 3)) % 3 ? 'A' : 'L') : y === b + 2 && (x + Math.floor(t / 3)) % 4 === 0 ? 'm' : 'A';
      if (x === x0 || x === x1) c = 'g';
      px(x, y, c);
    }
  }
  rect(7, 19, 7, 1, 'g');
  rect(5, 4, 11, 1, 'g');
  rect(7, 7, 3, 3, 'I'); rect(11, 8, 3, 3, 'G');
  for (let i = 0; i < 3; i++) px([8, 12, 10][i], 18 - Math.floor(((t + i * 8) % 24) / 4), 'I');
  rect(6, 13, 1, 4, 'I');
  line(16, 1, 13, 7, 'S'); px(17, 1, 'S');
  const k = pulse(t, 4, 9, 11, 16);
  if (k > 0.2) { px(19, 9, 'Y'); if (k > 0.6) { px(18, 9, 'Y'); px(20, 9, 'Y'); px(19, 8, 'Y'); px(19, 10, 'Y'); } }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return matcha_tonic_8bit;
},
function(){
const wooden_marionette_bird_8bit = (() => {
  // 糸操りの木彫り鳥　12fps・24コマ
  const N = 24;
  const PAL = {"J":"#a86a34","j":"#6e3f1e","B":"#3f8fe0","b":"#1f4f9c","H":"#86c6ff","T":"#f6dfae","O":"#ff9022","k":"#1c1a30","W":"#ffffff","S":"#9a94ac"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  const tilt = Math.round(wave(t, 24)), f = wave(t, 12), b = Math.round(wave(t, 24, 1.2) * 0.7);
  const wy = 11 - Math.round(4 * f) + b;
  line(5, 3 - tilt, 4, wy, 'S'); line(16, 3 + tilt, 14, 9 + b, 'S'); line(10, 5, 10, 12 + b, 'S');
  map([
    ".......BBBB..",
    "......BHHkBB.",
    "......BBBkBOOO",
    "b.....BBBBBO.",
    "bbBBBBBBBBB..",
    ".bbBBBBBTTTT.",
    "...BBBBTTTT..",
    "....bBBTTT..."
  ], 3, 8 + b);
  px(12, 9 + b, 'W');
  line(9, 13 + b, 4, wy, 'H'); line(10, 13 + b, 5, wy, 'H'); line(10, 14 + b, 6, wy + 1, 'B');
  const dx = f > 0.3 ? 1 : f < -0.3 ? -1 : 0;
  line(8, 16 + b, 8 + dx, 18 + b, 'O'); line(12, 16 + b, 12 + dx, 18 + b, 'O');
  px(9 + dx, 18 + b, 'O'); px(13 + dx, 18 + b, 'O');
  line(4, 3 - tilt, 17, 3 + tilt, 'J'); line(4, 4 - tilt, 17, 4 + tilt, 'j');
  rect(10, 1, 2, 4, 'j');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return wooden_marionette_bird_8bit;
},
function(){
const archery_compound_bow_8bit = (() => {
  // 洋弓アーチェリーの的射ち　12fps・48コマ
  const N = 24;
  const PAL = {"R":"#4a4560","r":"#78718f","M":"#c3c7d8","S":"#8a86a0","J":"#b4763a","E":"#e84a55","B":"#3f82ee","Y":"#ffd21f","W":"#f4f4ff","K":"#251728"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    "..KKK.",
    ".KWWWK",
    "KWKKKW",
    "KKBBBK",
    "KBEEEB",
    "KBEYEB",
    "KBEYEB",
    "KBEEEB",
    "KKBBBK",
    "KWKKKW",
    ".KWWWK",
    "..KKK."
  ], 14, 5);
  line(16, 17, 14, 20, 'J'); line(18, 17, 20, 20, 'J');
  const d = t < 20 ? Math.min(1, t / 14) : 0;
  const nx = 4 - Math.round(3 * d);
  line(4, 3, nx, 10, 'S'); line(nx, 11, 4, 18, 'S');
  map(["rr.", ".rr", "..r", "..r", "..r", "..R", "..R", "..R", "..R", "..r", "..r", "..r", ".rr", "rr."], 5, 4);
  rect(3, 2, 2, 2, 'M'); rect(3, 18, 2, 2, 'M');
  px(t % 8 < 4 ? 3 : 4, 2, 'R'); px(t % 8 < 4 ? 4 : 3, 19, 'R');
  let x = null;
  if (t < 20) x = nx; else if (t < 24) x = 1 + (t - 20) * 2; else if (t < 40) x = 8; else if (t >= 42) x = 4;
  if (x !== null) {
    const w = t >= 24 && t < 30 ? (t % 2) : 0;
    line(x, 10 + w, x + 8, 10, 'J'); px(x, 9 + w, 'E'); px(x, 11 + w, 'E'); px(x + 1, 9 + w, 'E'); px(x + 1, 11 + w, 'E');
    px(x + 9, 10, 'M');
  }
  if (t >= 24 && t < 36) { px(13, 4, 'Y'); px(20, 3, 'Y'); px(19, 4, 'Y'); px(12, 15, 'Y'); }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return archery_compound_bow_8bit;
},
function(){
const stained_glass_sun_8bit = (() => {
  // 太陽のステンドグラス飾り　12fps・48コマ
  const N = 24;
  const PAL = {"Y":"#ffd21f","y":"#fff29a","O":"#ff8a1f","R":"#e0501f","G":"#b57a20","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    "........GG........",
    ".......G..G.......",
    "........GG........",
    "........RR........",
    "...RR..ROOR..RR...",
    "...ROOGGGGGGOOR...",
    "....OGYYGYYYGO....",
    "....GYYYGYYYYG....",
    "..ROGYGGGGGGYGOR..",
    "ROOOGYGYYYYGYGOOOR",
    "ROOOGGGYYYYGGGOOOR",
    "..ROGYGGGGGGYGOR..",
    "....GYYYGYYYYG....",
    "....OGYYGYYYGO....",
    "...ROOGGGGGGOOR...",
    "...RR..ROOR..RR...",
    "........RR........"
  ], 2, 2);
  const k = Math.floor(t / 6);
  const spots = [[10, 6], [15, 7], [17, 11], [15, 15], [10, 16], [5, 15], [3, 11], [5, 7]];
  const [x, y] = spots[k];
  rect(x, y, 2, 2, 'y'); px(x, y, 'W');
  const [ix, iy] = [[10, 9], [12, 9], [13, 11], [12, 13], [10, 14], [8, 13], [7, 11], [8, 9]][k];
  px(ix, iy, 'y'); px(ix + 1, iy, 'y');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return stained_glass_sun_8bit;
},
function(){
const kalimba_thumb_piano_8bit = (() => {
  // 椰子殻の丸カリンバ　12fps・48コマ
  const N = 24;
  const PAL = {"J":"#a9662f","j":"#6a3618","H":"#dc9d58","d":"#3a1c12","M":"#e4e8f4","m":"#8d93ad","L":"#fff0a0","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    ".....jjjjjjjj.....",
    "...jjJJJJJJJJjj...",
    "..jJJHHHHHHHHJJj..",
    ".jJHHHHHHHHHHHHJj.",
    ".jJHHHHHHHHHHHHJj.",
    "jJHHHHHHHHHHHHHHJj",
    "jJHHHHHHHHHHHHHHJj",
    "jJHHHHHHHHHHHHHHJj",
    "jJHHHHHHHHHHHHHHJj",
    "jJHHHHHHHHHHHHHHJj",
    "jJHHHHHddddHHHHHJj",
    "jJJHHHddddddHHHJJj",
    ".jJJHHddddddHHJJj.",
    ".jJJJHHddddHHJJJj.",
    "..jJJJHHHHHHJJJj..",
    "...jjJJJJJJJJjj...",
    ".....jjjjjjjj....."
  ], 2, 3);
  rect(5, 5, 12, 1, 'm');
  const order = [3, 2, 4, 1, 5, 0, 3, 2];
  const on = order[Math.floor(t / 6)], a = t % 6;
  [6, 7, 8, 9, 7, 6].forEach((n, i) => {
    const e = i === on && a < 4 ? 1 : 0;
    rect(5 + i * 2, 4, 1, n + e, i === on && a < 4 ? 'L' : 'M');
    px(5 + i * 2, 4 + n + e - 1, 'm');
  });
  rect(4, 7, 14, 1, 'm');
  const x = 5 + on * 2, y = 4 + [6, 7, 8, 9, 7, 6][on];
  if (a < 3) { px(x - 1, y + 1, 'W'); px(x + 1, y + 1, 'W'); px(x, y + 2, 'W'); }
  else { px(x - 2, y + 1, 'L'); px(x + 2, y + 1, 'L'); px(x, y + 3, 'L'); }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return kalimba_thumb_piano_8bit;
},
function(){
const raw_amethyst_cluster_8bit = (() => {
  // 紫水晶の群晶原石　12fps・48コマ
  const N = 24;
  const PAL = {"A":"#c69aff","B":"#9a5ce0","C":"#6c34b4","D":"#3c1a6c","R":"#8d7a86","r":"#54445a","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  map([
    "........DD........",
    ".......DABD.......",
    ".......DABD.......",
    "....D..DABD.......",
    "...DAD.DABD..DD...",
    "...DABDDABD.DABD..",
    "....DABDABCDABCD..",
    ".DD.DABDABCDABD...",
    ".DABDABDABCDBCD...",
    "..DABDABABCDCD.DD.",
    "...DABCABCCCCDABD.",
    "....DBCABCCCDABCD.",
    "..rrRDCBCCCRRCCr..",
    ".rRRRRRRDABCRRRRr.",
    "rRRRRrRRRDCRRrRRRr",
    ".rrRRRRrrrrRRRRrr.",
    "...rrrrrrrrrrrr..."
  ], 2, 3);
  const spots = [[10, 4], [6, 7], [16, 8], [8, 11], [17, 13], [12, 9]];
  const [x, y] = spots[Math.floor(t / 8)], k = t % 8;
  if (k < 7) { px(x, y, 'W'); if (k > 1 && k < 5) { px(x - 1, y, 'W'); px(x + 1, y, 'W'); px(x, y - 1, 'W'); px(x, y + 1, 'W'); } }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return raw_amethyst_cluster_8bit;
},
function(){
const wooden_butter_dish_8bit = (() => {
  // 木ぶたバターケース　12fps・48コマ
  const N = 24;
  const PAL = {"C":"#f7f7ff","c":"#c3c9de","d":"#8b91b0","J":"#b4743a","j":"#7a441f","H":"#e0a562","h":"#f6c988","Y":"#ffd23a","y":"#e09c1f","L":"#fff0a0","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  const lift = Math.round(5 * pulse(t, 4, 16, 30, 44));
  rect(5, 11, 12, 6, 'Y'); rect(5, 11, 12, 1, 'L'); rect(15, 12, 2, 5, 'y');
  map([
    "......jjjj......",
    "......HHHH......",
    "..hhhhhhhhhhhh..",
    ".hhhhhhhhhhhhhh.",
    "HHHHHHHHHHHHHHHH",
    "JJJJjjjJJJJJJJJJ",
    "JJJJJJJJJjjjjJJJ",
    "JJJjjJJJJJJJJJJJ",
    "jjjjjjjjjjjjjjjj"
  ], 3, 7 - lift);
  rect(2, 16, 18, 1, 'd');
  rect(3, 17, 16, 1, 'C'); rect(4, 18, 14, 1, 'C'); rect(5, 19, 12, 1, 'c');
  rect(15, 17, 3, 1, 'c'); rect(5, 17, 4, 1, 'W');
  if (lift > 3 && t % 8 < 4) { px(7, 13, 'W'); px(6, 13, 'W'); px(8, 13, 'W'); px(7, 12, 'W'); px(7, 14, 'W'); }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return wooden_butter_dish_8bit;
},
function(){
const prism_beam_split_8bit = (() => {
  // 七色に分かれるプリズム光　12fps・24コマ
  const N = 24;
  const PAL = {"R":"#ff4a55","O":"#ff9530","Y":"#ffd21f","G":"#3cc04e","B":"#2ca8ee","I":"#4a62e8","V":"#a550e0","t":"#5e94bc","T":"#cdeefc","W":"#ffffff"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!PAL[c] || x < 1 || y < 1 || x > N - 3 || y > N - 3) return;
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(rows, x = 1, y = 1) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
  line(1, 13, 7, 11, 't'); line(1, 14, 7, 12, 'W'); line(1, 15, 7, 13, 't');
  map([
    "......t......",
    ".....tTt.....",
    ".....tTt.....",
    "....tTTTt....",
    "....tWTTt....",
    "...tTWTTTt...",
    "...tWTTTTt...",
    "..tTWTTTTTt..",
    "..tTTTTTTTt..",
    ".tTTTTTTTTTt.",
    ".tttttttttttt"
  ], 4, 4);
  line(7, 11, 13, 10, 'W'); line(7, 12, 13, 11, 'W');
  const rain = ['R', 'O', 'Y', 'G', 'B', 'I', 'V'];
  for (let i = 0; i < 7; i++) {
    for (let x = 14; x <= 20; x++) {
      const y = Math.round(10 + i * 0.3 + (x - 12) / 8 * (i * 2 - 5.5 - i * 0.3));
      px(x, y, (x - Math.floor(t / 2) + i + 24) % 6 === 0 ? 'W' : rain[i]);
    }
  }
  const q = t % 8;
  px(1 + q, 14 - Math.round(q / 3), 't');
  if (t % 12 < 7) { px(14, 9, 'W'); px(13, 8, 'W'); px(14, 12, 'W'); }
  if (t > 3 && t < 14) { px(4, 5, 'Y'); px(3, 5, 'Y'); px(5, 5, 'Y'); px(4, 4, 'Y'); px(4, 6, 'Y'); }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return prism_beam_split_8bit;
}
]);
