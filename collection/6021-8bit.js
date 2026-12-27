window.pixelBatch("6021-8bit",[
function(){
const vintage_streetcar_cable_8bit = (() => {
  // 坂道のケーブル路面電車　12fps・24コマ
  const N = 24;
  const PAL = {"R":"#d93c3f","r":"#8c1c2c","C":"#fff0c8","c":"#d8b77c","B":"#4f90d0","D":"#2f2a42","M":"#c5c9da","m":"#767c96","Y":"#ffc820","J":"#8a5530"};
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
  const sy = x => -Math.floor((x - 2) / 6) + 1;
  for (let x = 1; x <= 20; x++) {
    px(x, 18 + sy(x), 'M');
    if ((x + Math.floor(t / 2)) % 4 < 2) px(x, 19 + sy(x), 'J');
  }
  for (let x = 3; x <= 18; x++) {
    const o = sy(x);
    px(x, 6 + o, 'r'); px(x, 7 + o, 'r');
    for (let y = 8; y <= 11; y++) px(x, y + o, (x - 4) % 4 < 2 && y > 8 ? 'B' : 'C');
    px(x, 12 + o, 'R'); px(x, 13 + o, 'R'); px(x, 14 + o, 'r');
    if (x > 5 && x < 16) px(x, 5 + o, x % 3 ? 'C' : 'c');
  }
  for (const wx of [5, 14]) {
    const o = sy(wx + 1);
    map([".DD.", "DmmD", "DmmD", ".DD."], wx, 14 + o);
    const [a, b] = [[0, 0], [1, 0], [1, 1], [0, 1]][Math.floor(t / 2) % 4];
    px(wx + 1 + a, 15 + o + b, 'M');
  }
  const s = Math.round(wave(t, 12));
  px(15, 3 + sy(15), 'D');
  rect(14 + s, 4 + sy(15), 3, 1, 'Y');
  px(19, 11 + sy(18), 'Y'); px(2, 12 + sy(3), 'D');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 24) + 24) % 24);
    return canvas;
  };
})();
return vintage_streetcar_cable_8bit;
},
function(){
const compass_waypoint_bar_8bit = (() => {
  // 方角の案内ピンバー　12fps・48コマ
  const N = 24;
  const PAL = {"J":"#7a4a28","j":"#4a2a1c","H":"#a8733c","D":"#2c2036","Y":"#ffce20","y":"#c4850f","L":"#fff3a6"};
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
  rect(3, 7, 16, 1, 'H'); rect(2, 8, 18, 7, 'J'); rect(3, 15, 16, 1, 'j');
  rect(3, 9, 16, 5, 'D');
  rect(1, 9, 1, 5, 'y'); rect(20, 9, 1, 5, 'y');
  const off = Math.round(4 * wave(t, 48));
  for (let k = -1; k <= 1; k++) {
    const x = 10 + k * 6 + off;
    if (k === 0) {
      px(x, 9, 'Y'); rect(x - 1, 10, 3, 1, 'Y'); rect(x - 2, 11, 5, 1, 'Y'); rect(x - 1, 12, 3, 1, 'y'); px(x, 13, 'y');
      px(x, 11, Math.abs(off) < 2 ? 'L' : 'Y');
      if (Math.abs(off) < 2) { px(x - 1, 10, 'L'); px(x, 10, 'L'); }
    } else if (x > 3 && x < 18) {
      px(x, 11, 'L'); px(x - 1, 11, 'Y'); px(x + 1, 11, 'Y'); px(x, 10, 'Y'); px(x, 12, 'Y');
    }
  }
  rect(8, 3, 6, 1, 'y'); rect(9, 4, 4, 1, 'Y'); rect(10, 5, 2, 1, 'Y');
  rect(10, 17, 2, 1, 'Y'); rect(9, 18, 4, 1, 'Y'); rect(8, 19, 6, 1, 'y');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return compass_waypoint_bar_8bit;
},
function(){
const clockwork_observatory_8bit = (() => {
  // 歯車ドームの時計天文台　12fps・48コマ
  const N = 24;
  const PAL = {"S":"#ead9b8","s":"#b09470","P":"#d9783e","p":"#8c3c22","H":"#ffb070","G":"#f2b820","g":"#9a6c14","D":"#3c3254","T":"#4f9c84","B":"#53c0ea","W":"#ffffff"};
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
    "....pppppp....",
    "..pPHHPDDPpp..",
    ".pPHHPPDDPPPp.",
    ".pHPPPPDDPPPp.",
    "pPHPPPPPPPPPPp",
    "TTTTTTTTTTTTTT",
    ".SSSSSSSSSSSs.",
    ".SSsSSSSSsSSs.",
    ".SSSSSSSSSSSs.",
    ".SSSSSsSSSSSs.",
    "SSSSSSSSSSSSSs",
    "SSsSSSSSSsSSSs",
    "ssssssssssssss"
  ], 3, 7);
  line(11, 10, 15, 6, 'G'); line(12, 11, 16, 7, 'g'); rect(16, 4, 2, 3, 'g'); rect(17, 3, 2, 2, 'B');
  const gear = (x, y, odd) => {
    map([".ggg.", "gGGGg", "gGDGg", "gGGGg", ".ggg."], x, y);
    const pts = odd ? [[0, 0], [4, 0], [0, 4], [4, 4]] : [[2, -1], [5, 2], [2, 5], [-1, 2]];
    for (const [a, b] of pts) px(x + a, y + b, 'G');
  };
  gear(5, 13, Math.floor(t / 6) % 2);
  gear(12, 15, (Math.floor(t / 4) + 1) % 2);
  if (t > 5 && t < 18) { px(3, 4, 'G'); px(2, 4, 'G'); px(4, 4, 'G'); px(3, 3, 'G'); px(3, 5, 'G'); }
  if (t > 24 && t < 36) px(8, 3, 'G');
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return clockwork_observatory_8bit;
},
function(){
const crystal_halberd_8bit = (() => {
  // 蒼水晶の長柄斧槍　12fps・48コマ
  const N = 24;
  const PAL = {"M":"#c9cde0","m":"#80869e","B":"#3aa8ee","b":"#1d58b0","L":"#b4e8ff","d":"#10306c","J":"#6c3f7a","Y":"#f2b820","W":"#ffffff"};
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
    "................dd",
    "......ddd.....ddLd",
    ".....dLBBd..ddLLbd",
    "....dLBBBbddLLBbd.",
    "...dLBBBbbdLBBbd..",
    "...dBBBbbYYBbbd...",
    "...dBBd.dYYbdd....",
    "....dd..MmdBbd....",
    ".......Mm..dBd....",
    "......Mm....d.....",
    ".....Mm...........",
    "....JJ............",
    "...YJ.............",
    "..JY..............",
    ".YJ...............",
    "YYm...............",
    "YY................"
  ], 2, 2);
  const k = t % 24;
  const run = [[9, 10], [11, 9], [12, 8], [14, 6], [15, 5], [17, 4], [18, 3]];
  const i = Math.floor(k / 2);
  if (i < run.length) { const [x, y] = run[i]; px(x, y, 'W'); px(x + 1, y - 1, 'L'); }
  if (i >= 3 && i < 9) { px(7, 11 - i, 'W'); }
  if (t > 9 && t < 20) { px(18, 12, 'L'); px(17, 12, 'B'); px(19, 12, 'B'); px(18, 11, 'B'); px(18, 13, 'B'); }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return crystal_halberd_8bit;
},
function(){
const glowing_firefly_bush_8bit = (() => {
  // 蛍が宿る夜の茂み　12fps・48コマ
  const N = 24;
  const PAL = {"A":"#1d6660","B":"#0f3c46","C":"#3a9a80","J":"#6a4330","Y":"#f4ff6a","G":"#9ccc34","g":"#62902c"};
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
    "......AAAAAA......",
    "....AACCAAAAAA....",
    "...ACCAAAACCAAA...",
    "..AACAAAACCAAAAA..",
    ".AAAAAACAAAAACCAA.",
    "AACCAAAAAAAACCAAAB",
    "AACAAACCAAAAAAAABB",
    "AAAAACCAAAACCAAABB",
    "BAAAAAAAAACCAAABBB",
    ".BAAACAAAAAAAABBB.",
    "..BBBAAABBAAABBB..",
    "....BBBJBBJBBB....",
    "........JJ.J......",
    ".......JJJJ......."
  ], 2, 6);
  const flies = [[4, 11, 0], [7, 8, 19], [12, 6, 34], [16, 11, 9], [9, 14, 27], [14, 15, 42]];
  for (const [x0, y0, ph] of flies) {
    const q = ((t + ph) % 48) / 48, lit = Math.sin(q * Math.PI);
    const x = x0 + Math.round(Math.sin(q * Math.PI * 3)), y = y0 - Math.round(6 * q);
    if (lit > 0.75) { px(x - 1, y, 'G'); px(x + 1, y, 'G'); px(x, y - 1, 'G'); px(x, y + 1, 'G'); px(x, y, 'Y'); }
    else if (lit > 0.4) { px(x, y, 'Y'); }
    else if (lit > 0.15) px(x, y, 'g');
  }
};

  return function(frame = 0) {
    ctx.clearRect(0, 0, N, N);
    art(((frame % 48) + 48) % 48);
    return canvas;
  };
})();
return glowing_firefly_bush_8bit;
},
function(){
const clockmaker_loupe_8bit = (() => {
  // 時計職人の片目ルーペ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const b = "#e0a433", d = "#8a5a18", k = "#2a2235", g = "#6b6090";
    E(7, 7, 4.3, 4.3, k);
    Q([4, 10, 10, 4, 17, 10, 10, 17], k);
    L(4, 7, 7, 4, 1, g);
    L(5, 11, 11, 5, 1, d);
    E(13, 13, 6.2, 6.2, b);
    E(13, 13, 4.3, 4.3, "#1f5676");
    R(11, 10, 2, 1, "#8fd0e0"); D(10, 11, "#8fd0e0");
    D(14, 14, "#f7ce66");
    if (t % 8 < 4) { D(13, 14, b); D(15, 14, b); D(14, 13, b); D(14, 15, b); }
    else { D(13, 13, b); D(15, 13, b); D(13, 15, b); D(15, 15, b); }
    const s = 19 + (t >> 1);
    for (let x = 9; x <= 17; x++) {
      const y = s - x;
      if ((x - 13) ** 2 + (y - 13) ** 2 <= 17) D(x, y, "#ffffff");
    }
    D(13, 7, "#fff0a8"); D(17, 17, d); D(18, 15, d); D(15, 18, d);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_8bit;
},
function(){
const clockwork_beetle_8bit = (() => {
  // ぜんまい仕掛けの金兜虫　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const pal = { y: "#f4c94e", o: "#cf9530", d: "#7a4a14", b: "#2a7fd8", w: "#ffffff" };
    const lift = t >= 22 && t < 46 ? 1 : 0;
    if (lift) G(["c....", "cc...", ".cc..", "..cc."], 2, 6 + (t % 2), { c: "#cfe8ff" });
    const key = t < 22 && t % 8 >= 4 ? ["..k..", "..k..", "..s..", "..s.."] : ["kk.kk", "k.k.k", ".kkk.", "..s.."];
    G(key, 6, 4, { k: "#ffdc60", s: "#b9832a" });
    G(["y.y", ".y.", "..o", "..o", ".o.", "o.."], 16, 4 - lift, { y: "#ffdc60", o: "#cf9530" });
    if (lift) D(16, 9, "#cf9530");
    G([
      ".....yyyyy.......",
      "...yyyyyyyyy.....",
      "..yywyyyyyyyd....",
      ".yywyyyyyyyodooo.",
      ".yyyyyyyyyyodoooo",
      "yyyyyyyyyyoodobwo",
      "oyyyyyyyyooodobbo",
      ".ooyyyyooooodooo.",
      "..ooooooooodddd..",
      "...ddddddddd....."
    ], 2, 8, pal);
    L(6, 12, 13, 10, 1, "#9a6420"); L(2, 14, 6, 12, 1, "#9a6420"); D(6, 10, "#ffffff");
    for (const [x, y] of [[5, 18], [4, 19], [3, 19], [9, 18], [9, 19], [10, 19], [13, 18], [14, 19], [15, 19]]) D(x, y, "#5a3410");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_beetle_8bit;
},
function(){
const stargazer_owl_keeper_8bit = (() => {
  // 星読みの天文学者　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const bob = t % 24 < 12 ? 0 : 1;
    G([
      ".rrrrrrrr....",
      "rrryrrrrrr...",
      "rryrrrrrrrr..",
      "rrrrrryrrrr..",
      "RRRRRRRRRRRR."
    ], 2, 15, { r: "#3b4288", R: "#262a5c", y: "#ffe36e" });
    G([
      "....HH......",
      ".....HH.....",
      "....HHHH....",
      "...HyHHH....",
      "...HHHHHH...",
      "..HHHHyHH...",
      "hhhhhhhhhhh.",
      "..bbssssss..",
      ".bbbsgggss..",
      ".bbbsgkgss..",
      ".bbbsgggSs..",
      "..bbsssss..."
    ], 2, 2 + bob, { H: "#2e4ca8", h: "#1d2a66", y: "#ffe36e", b: "#7a4a2a", s: "#ffd2ac", S: "#eab08a", g: "#d9a020", k: "#251728" });
    G([
      "......cc",
      ".....ttc",
      "....tt..",
      "...tt...",
      "..tt....",
      ".TT.....",
      "TT......"
    ], 12, 6, { c: "#9fe0ff", t: "#f4c94e", T: "#b9832a" });
    D(15, 11, "#ffd2ac"); D(15, 12, "#ffd2ac"); D(14, 13, "#3b4288"); D(13, 14, "#3b4288"); D(12, 15, "#3b4288");
    const star = (x, y, ph) => {
      const k = ((t + ph) % 24) >> 2;
      D(x, y, k < 3 ? "#fff6a0" : "#e8b020");
      if (k === 1 || k === 2) { D(x - 1, y, "#ffcf3a"); D(x + 1, y, "#ffcf3a"); D(x, y - 1, "#ffcf3a"); D(x, y + 1, "#ffcf3a"); }
    };
    star(15, 3, 0); star(19, 13, 10); star(11, 3, 16);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stargazer_owl_keeper_8bit;
},
function(){
const toggle_dark_light_8bit = (() => {
  // 昼夜切替スイッチ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const p = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 34 ? 1 : t < 46 ? 1 - (t - 34) / 12 : 0;
    RR(1, 5, 20, 12, 5, "#c9cde0");
    R(4, 16, 14, 1, "#8c91b0");
    RR(2, 6, 18, 10, 4, (x, y) => (x + y) % 2 === 0 ? (p > 0.3 ? "#1b2154" : "#6ab8ee") : (p > 0.7 ? "#1b2154" : "#6ab8ee"));
    if (p < 0.5) { R(13, 11, 5, 2, "#ffffff"); R(14, 10, 2, 1, "#ffffff"); D(17, 8, "#d8efff"); D(12, 8, t % 12 < 6 ? "#d8efff" : null); }
    else { D(4, 8, "#ffffff"); D(7, 12, t % 12 < 6 ? "#ffffff" : "#9fb4ff"); D(9, 8, t % 12 < 6 ? "#9fb4ff" : "#ffffff"); D(5, 13, "#9fb4ff"); }
    const cx = Math.round(3 + 10 * p);
    if (p < 0.5) {
      G([".yyyy.", "ywwyyy", "ywyyyy", "yyyyyo", "yyyyoo", ".oooo."], cx, 8, { y: "#ffd23c", w: "#fff6b0", o: "#f09a18" });
      if (p === 0) {
        if (t % 8 < 4) { D(5, 6, "#ffe46a"); D(10, 10, "#ffe46a"); D(5, 15, "#ffe46a"); }
        else { D(8, 7, "#ffe46a"); D(9, 13, "#ffe46a"); D(2, 10, "#ffe46a"); }
      }
    } else {
      G([".bbb..", "bbl...", "bl....", "bl....", "bbl..l", ".bbbb."], cx, 8, { b: "#8ac4ff", l: "#dff0ff" });
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_dark_light_8bit;
},
function(){
const red_panda_bamboo_8bit = (() => {
  // 笹をかじるレッサーパンダ　12fps・32コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const munch = t % 8 < 4 ? 0 : 1;
    const sway = t % 32 < 16 ? 0 : 1;
    G(["..oo", ".ooo", ".ddd", "oooo", "dddd", "ooo.", "dd.."], 15 + sway, 8, { o: "#f08a48", d: "#8a2a1a" });
    G([
      ".r.......r.",
      "rwr.....rwr",
      "rwrrrrrrrwr",
      "rrrrrrrrrrr",
      "rrwwrrrwwrr",
      "rrrkrrrkrrr",
      "wwrkrrrkrww",
      "wwwwwkwwwww",
      ".wwwwwwwww.",
      "..rrrrrrr..",
      ".rrrrrrrrr.",
      ".rrrrrrrrr.",
      ".rrrrrrrrr.",
      "..rrrrrrr..",
      ".DDD...DDD."
    ], 4, 4, { r: "#c8502a", w: "#fff4e4", k: "#251728", D: "#3a1a1c" });
    if (t >= 20 && t < 24) { D(13, 4, "#f08a48"); D(15, 4, "#c8502a"); }
    D(9, 12, munch ? "#a03040" : "#fff4e4");
    L(3, 17 + munch, 14, 12 + munch, 1, "#4fae4a");
    L(4, 17 + munch, 14, 13 + munch, 1, "#2f7a30");
    D(14, 11 + munch, "#a8ec7a"); D(15, 10 + munch, "#a8ec7a"); D(16, 11 + munch, "#6fcf5a"); D(2, 16 + munch, "#a8ec7a");
    R(6, 15, 3, 2, "#3a1a1c"); R(11, 13, 3, 2, "#3a1a1c");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_bamboo_8bit;
}
]);
