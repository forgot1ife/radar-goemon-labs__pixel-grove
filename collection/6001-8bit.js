window.pixelBatch("6001-8bit",[
function(){
const dimpled_smile_8bit = (() => {
  // えくぼの笑顔　12fps・48コマ
  const N = 24;
  const PAL = {"S":"#ffd2bc","s":"#f0a08e","P":"#ff8fa8","M":"#8c2448","T":"#ff6f8b","W":"#fffefd","D":"#b84a5e","Y":"#ffb820"};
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
  const s = pulse(t, 4, 14, 32, 44), up = s > 0.5 ? 1 : 0;
  map([
    "......SSSSSS......",
    "...SSSSSSSSSSSS...",
    "..SSSSSSSSSSSSSS..",
    ".SSSSSSSSsSSSSSSS.",
    ".SSSSSSSSsSSSSSSS.",
    "SSSSSSSSssSSSSSSSS",
    "SPPSSSSSSSSSSSSPPS",
    "SPPSSSSSSSSSSSSPPS",
    "SSSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSSS",
    "SSSSSSSSSSSSSSSSSs",
    ".SSSSSSSSSSSSSSSs.",
    ".sSSSSSSSSSSSSSss.",
    "..sSSSSSSSSSSsss..",
    "...ssSSSSSSssss...",
    "......ssssss......"
  ], 2, 3);
  map([
    "M..........M",
    "MMWWWWWWWWMM",
    ".MWWWWWWWWM.",
    "..MMTTTTMM..",
    "....MMMM...."
  ], 5, 11 - up);
  px(4, 11 - up, 'D'); px(17, 11 - up, 'D');
  if (s > 0.8) { px(3, 10 - up, 'D'); px(3, 11 - up, 'D'); px(18, 10 - up, 'D'); px(18, 11 - up, 'D'); }
  const k = pulse(t, 12, 17, 22, 30);
  if (k > 0.2) { px(18, 3, 'Y'); if (k > 0.6) { px(17, 3, 'Y'); px(19, 3, 'Y'); px(18, 2, 'Y'); px(18, 4, 'Y'); } }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return dimpled_smile_8bit;
},
function(){
const dialysis_catheter_bag_8bit = (() => {
  // 腹膜透析パック　12fps・48コマ
  const N = 24;
  const PAL = {"G":"#e6f3fb","g":"#7f9fbe","B":"#8fd0f2","L":"#e4f9ff","N":"#aab0c4","U":"#3f7fd0","W":"#ffffff"};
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
  const lv = t < 40 ? t / 40 : 1 - (t - 40) / 8;
  const top = 5 + Math.round(5 * lv);
  rect(8, 1, 4, 2, 'g');
  [3, 4, 5, 5, 5, 5, 5, 5, 4, 3].forEach((w, j) => {
    const y = 3 + j;
    for (let x = 10 - w; x < 10 + w; x++) {
      const rim = x === 10 - w || x === 9 + w || j === 0 || j === 9;
      px(x, y, rim ? 'g' : y > top ? 'B' : y === top ? 'L' : 'G');
    }
  });
  px(7, 5, 'W'); px(6, 6, 'W'); px(6, 7, 'W');
  rect(9, 13, 2, 1, 'N');
  rect(8, 14, 4, 4, 'G'); rect(8, 17, 4, 1, 'B'); rect(8, 14, 1, 4, 'g'); rect(11, 14, 1, 4, 'g');
  const f = t % 16;
  if (f < 9) px(9, 14 + Math.floor(f / 3), 'U');
  line(10, 18, 10, 19, 'N'); line(10, 19, 15, 19, 'N'); line(15, 19, 17, 17, 'N'); line(17, 17, 17, 14, 'N');
  rect(16, 12, 3, 2, 'U'); px(17, 11, 'N');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return dialysis_catheter_bag_8bit;
},
function(){
const electric_skillet_pan_8bit = (() => {
  // ふた付き電気グリル鍋　12fps・24コマ
  const N = 24;
  const PAL = {"R":"#e5403c","r":"#a91f2f","H":"#ff8a70","G":"#d5eef4","g":"#86b4c8","D":"#453c55","M":"#b9bdd0","T":"#fff1cf","V":"#4f9f3c","O":"#ff9a32","N":"#8a5134","W":"#ffffff"};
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
  rect(9, 3, 4, 2, 'D');
  [4, 6, 7, 8, 8, 8].forEach((w, j) => {
    for (let x = 11 - w; x < 11 + w; x++) px(x, 5 + j, x === 11 - w || x === 10 + w || j === 0 ? 'g' : 'G');
  });
  const b = i => Math.round(wave(t, 12, i * 1.8) * 0.7);
  rect(5, 9 + b(0), 3, 2, 'V'); rect(9, 8 + b(1), 3, 3, 'T'); rect(13, 9 + b(2), 3, 2, 'O'); rect(11, 10 + b(3), 2, 1, 'N');
  for (let i = 0; i < 2; i++) {
    const h = Math.floor(((t + i * 12) % 24) / 6);
    px(7 + i * 7 + (h % 2), 8 - h, 'W');
  }
  px(5, 7, 'W'); px(6, 6, 'W');
  rect(2, 11, 18, 1, 'M');
  rect(3, 12, 16, 3, 'R'); rect(4, 15, 14, 1, 'R'); rect(5, 16, 12, 1, 'r');
  rect(4, 12, 1, 2, 'H'); rect(16, 12, 2, 4, 'r');
  rect(1, 12, 2, 2, 'D'); rect(19, 12, 2, 2, 'D');
  rect(5, 17, 2, 2, 'D'); rect(15, 17, 2, 2, 'D');
  rect(10, 13, 2, 2, 'M'); px(14, 14, t % 12 < 8 ? 'O' : 'D');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return electric_skillet_pan_8bit;
},
function(){
const hopscotch_stone_8bit = (() => {
  // 石けりの平たい石　12fps・48コマ
  const N = 24;
  const PAL = {"A":"#77748c","C":"#f4f6ff","k":"#4c4a62","S":"#cfd2de","s":"#8e91a6","H":"#ffffff","U":"#d9b988"};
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
  const h = t % 24, u = h / 24;
  rect(3, 14, 16, 1, 'C'); rect(3, 15, 16, 3, 'A'); rect(2, 18, 18, 1, 'C'); rect(2, 19, 18, 1, 'k');
  px(3, 15, 'C'); px(3, 16, 'C'); px(2, 17, 'C'); px(18, 15, 'C'); px(18, 16, 'C'); px(19, 17, 'C');
  rect(10, 15, 1, 3, 'C');
  const x = Math.round(t < 24 ? 4 + 8 * u : 12 - 8 * u);
  const y = Math.round(13 - 4 * u * (1 - u) * 11);
  rect(x + 1, 16, 4, 1, 'k');
  map([".kkkk.", "kHHSSk", "kSSSsk", ".kkkk."], x, y);
  if (h < 8) {
    const d = 1 + Math.floor(h / 3);
    px(x - d, 15 - d, 'U'); px(x - d, 16, 'U'); px(x + 5 + d, 15 - d, 'U'); px(x + 5 + d, 16, 'U');
  }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return hopscotch_stone_8bit;
},
function(){
const fountain_pen_cleaner_8bit = (() => {
  // 万年筆の洗浄スポイト　12fps・24コマ
  const N = 24;
  const PAL = {"B":"#3d8ee8","b":"#2457b0","H":"#a5d6ff","G":"#dceefa","g":"#7fa3bc","N":"#3c3660","n":"#6a63a0","Y":"#f2c14e","y":"#a86f22","M":"#c3c7d8","I":"#4fc4f4"};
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
  const s = pulse(t, 2, 8, 12, 20);
  map(s > 0.5 ? [
    "........",
    "..BBBB..",
    ".BHHBBb.",
    ".BHBBBb.",
    ".BBBBbb.",
    "..bbbb.g",
    "......gG"
  ] : [
    "..BBBB..",
    ".BHHBBb.",
    "BHHBBBBb",
    "BHBBBBbb",
    "BBBBBbbb",
    ".BBbbbbg",
    "..bbbgGG"
  ], 1, 1);
  map([
    "gG.........",
    ".gIg.......",
    "..gIgM.....",
    "...MMNN....",
    "...NnNNN...",
    "....NnNNN..",
    ".....NnNN..",
    "......NNYY.",
    "......YYYYy",
    ".......YyKy",
    "........yyY",
    "..........y"
  ], 8, 7);
  if (t >= 7 && t < 22) px(18, 18 + ((t - 7) % 3), 'I');
  if (s > 0.3) px(18, 19, 'I');
  const w = 3 + Math.round(2 * pulse(t, 8, 14, 18, 24));
  rect(19 - w, 20, w + 1, 1, 'I');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return fountain_pen_cleaner_8bit;
},
function(){
const folding_screen_wood_8bit = (() => {
  // 格子の木製パーティション　12fps・48コマ
  const N = 24;
  const PAL = {"B":"#a9672f","b":"#6e3a1a","H":"#d69852","L":"#fff5cc","l":"#ffd066","G":"#ffe070"};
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
  const s = wave(t, 48) > 0.2 ? 2 : 1;
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 6; i++) {
      const u = i / 5, o = Math.round((k === 1 ? u : 1 - u) * s);
      const x = 2 + k * 6 + i, y0 = 2 + o, y1 = 18 - o;
      for (let y = y0; y <= y1; y++) {
        let c = k === 1 ? 'b' : 'B';
        if (i > 0 && i < 5 && y > y0 && y < y1) {
          if (i === 3 || (y - y0) % 4 === 0) c = k === 1 ? 'B' : 'H';
          else c = (y + x + Math.floor(t / 4)) % 12 < 5 ? 'L' : 'l';
        }
        px(x, y, c);
      }
      if (i === 0 || i === 5) px(x, y1 + 1, 'b');
    }
  }
  px(7, 6, 'G'); px(7, 14, 'G'); px(13, 6, 'G'); px(13, 14, 'G');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return folding_screen_wood_8bit;
},
function(){
const spectrometer_flame_8bit = (() => {
  // 炎光光度計の実験　12fps・48コマ
  const N = 24;
  const PAL = {"M":"#aeb3c6","m":"#777c96","D":"#3d3a56","B":"#4f8dff","b":"#2b52c9","L":"#bfe4ff","G":"#35c25c","g":"#1a8a46","l":"#d3ffc9","P":"#e04aa8","p":"#9a2384","q":"#ffc4ee","R":"#ff4d55","Y":"#ffc820","T":"#cdeaf6","t":"#6fa8c4","W":"#ffffff"};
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
  const c = [['b', 'B', 'L'], ['g', 'G', 'l'], ['b', 'B', 'L'], ['p', 'P', 'q']][Math.floor(t / 12)];
  const sway = t % 6 < 3 ? 0 : 1;
  px(6 + sway, 2, c[0]); px(6 + sway, 3, c[1]);
  map(["..11...", "..121..", ".11211.", "1122211", "1122211", "1122211", ".12221.", "..111.."], 3, 4);
  map(["..11...", "..121..", ".11211.", "1122211", "1122211", "1122211", ".12221.", "..111.."].map(r => r.replace(/1/g, c[1]).replace(/2/g, c[2])), 3, 4);
  rect(5, 12, 3, 6, 'm'); rect(5, 12, 1, 6, 'M'); rect(4, 15, 5, 1, 'D');
  rect(3, 18, 8, 1, 'M'); rect(2, 19, 10, 1, 'D');
  line(14, 4, 9, 9, 'm'); px(8, 9, 'm'); px(7, 9, 'M'); rect(14, 2, 3, 2, 'D'); px(17, 2, 'D');
  map(["...t...", "..tWt..", "..tWTt.", ".tWTTt.", "tttttttt"], 11, 14);
  line(16, 15, 19, 11, 'R'); line(17, 16, 20, 14, 'Y'); line(17, 17, 20, 17, 'G'); line(18, 18, 20, 19, 'B');
  px(9 + (t % 8 >> 1), 10 + (t % 8 >> 1), c[1]);
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return spectrometer_flame_8bit;
},
function(){
const label_printer_roll_8bit = (() => {
  // ロール感熱ラベル機　12fps・24コマ
  const N = 24;
  const PAL = {"B":"#e4e7f2","b":"#aeb4cc","d":"#7d839e","D":"#4a4664","G":"#3fce5c","g":"#237a40","O":"#ff9a52","P":"#ffffff","K":"#251728","T":"#58b4cc"};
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
  map(["..dddddddd..", "..PPPPPPPP..", "..PPPPPPPP.."], 5, 1);
  const k = Math.floor(t / 2);
  for (let y = 4; y <= 11; y++) {
    rect(7, y, 8, 1, 'P'); px(6, y, 'd'); px(15, y, 'd');
    if ((y + k) % 4 < 2) { px(8, y, 'K'); px(10, y, 'K'); px(11, y, 'K'); px(13, y, 'K'); }
  }
  map([
    "..DDDDDDDDDDDD..",
    ".BBBBBBBBBBBBBB.",
    "BBBBBBBBBBBBBBBB",
    "BTTTTTTTBBBGGBbB",
    "BTTTTTTTBBBGGBbB",
    "BBBBBBBBBBBOOBbB",
    "bbbbbbbbbbbbbbbb",
    ".dddddddddddddd."
  ], 3, 12);
  px(4 + (k % 6), 16, 'G');
  if (t % 12 >= 6) rect(14, 15, 2, 2, 'g');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return label_printer_roll_8bit;
},
function(){
const bike_repair_stand_8bit = (() => {
  // 街角の自転車空気入れ柱　12fps・24コマ
  const N = 24;
  const PAL = {"B":"#2f7fe0","b":"#1d4f9e","H":"#86c2ff","M":"#c6cade","m":"#767c96","D":"#2f2b45","R":"#f0474e","Y":"#ffc820","W":"#ffffff"};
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
  const push = Math.round(3 * pulse(t, 2, 10, 13, 22));
  rect(5, 19, 12, 1, 'M'); rect(4, 20, 14, 1, 'm');
  rect(8, 8, 3, 11, 'B'); rect(8, 8, 1, 11, 'H'); rect(10, 8, 1, 11, 'b'); rect(7, 11, 5, 1, 'M'); rect(7, 17, 5, 1, 'M');
  map([".mmm.", "mWWWm", "mWWWm", "mWWWm", ".mmm."], 7, 2);
  px(9, 4, 'D'); if (push > 1) { px(10, 4, 'R'); px(10, 3, 'R'); } else { px(8, 4, 'R'); px(8, 3, 'R'); }
  rect(15, 7 + push, 1, 7 - push, 'M'); rect(13, 6 + push, 5, 1, 'D');
  rect(14, 13, 3, 6, 'm'); rect(14, 13, 1, 6, 'M'); rect(13, 13, 5, 1, 'B');
  line(17, 18, 19, 16, 'D'); line(19, 16, 19, 11, 'D'); line(19, 11, 18, 10, 'D'); px(18, 9, 'Y');
  px(7, 9, 'm'); px(6, 10, 'm'); px(5, 11, 'm');
  const sw = wave(t, 24) > 0.5 ? 1 : 0;
  map(["M.M", "MMM", ".M.", ".M.", ".M.", ".M."], 3 + sw, 12);
  line(6 + sw, 12, 6 + sw, 16, 'R');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return bike_repair_stand_8bit;
},
function(){
const tea_plantation_mist_8bit = (() => {
  // 朝霧の段々茶畑　12fps・48コマ
  const N = 24;
  const PAL = {"s":"#ef8fa8","t":"#ffc4a8","R":"#ff5f72","F":"#8fbf8a","f":"#6ea37c","G":"#4cae4e","g":"#22723f","N":"#8ad454","M":"#f4f8ff","J":"#8a5a3a"};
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
    "...ssssssssssss...",
    ".ssssssssssssssss.",
    "sssssssssssRRsssss",
    "ttttttttttRRRRtttt",
    "ttttttttttRRRRtttt",
    "tttttttttttRRttttt",
    "ttFFFtttttttttFFFF",
    "FFFFFFFFtttFFFFFFF",
    "fffffffffFFffffffF",
    "gggGGGGGGGGGGGGggg",
    "GGGgggggggggggGGGG",
    "ggGGGGGGGGGGGGgggg",
    "NNNNNggggggggNNNNN",
    "ggggNNNNNNNNNggggg",
    "NNNggggggggggNNNNN",
    ".ggNNNNNNNNNNNggg.",
    "...JJJJJJJJJJJJ..."
  ], 2, 3);
  const a = Math.floor(t / 3);
  for (let x = 2; x <= 19; x++) {
    if ((x - a + 64) % 16 < 7) px(x, 10, 'M');
    if ((x + a) % 16 < 6) px(x, 15, 'M');
  }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return tea_plantation_mist_8bit;
}
]);
