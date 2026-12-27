window.pixelBatch("6231-8bit",[
function(){
const wooden_balancing_moon_8bit = (() => {
// Pixel Grove #6231 お月さまバランス積み木　12fps・48コマ
const N = 22;
const pal = {"y":"#ffc531","Y":"#ffe26a","o":"#b36d14","r":"#e0434d","b":"#2f80d8","g":"#35b366","a":"#f59b23","v":"#9d52c9"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const s = Math.round(wave(t, 48) * 1.4);
  const row = (x) => Math.round(s * (x - 11) / 8);
  const col2 = (x, y, w, h, k) => { for (let i = 0; i < w; i++) box(x + i, y + row(x + i), 1, h, k); };
  col2(5, 10, 3, 5, "r");
  col2(9, 8, 3, 8, "b");
  col2(9, 4, 3, 4, "a");
  col2(13, 11, 3, 4, "g");
  col2(14, 8, 2, 3, "v");
  const top = [12, 13, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 14, 13, 12];
  const bot = [13, 15, 16, 17, 18, 19, 19, 19, 19, 19, 19, 19, 18, 17, 16, 15, 13];
  top.forEach((a, i) => {
    const x = 3 + i, d = row(x);
    for (let y = a; y <= bot[i]; y++) dot(x, y + d, y === a ? "Y" : y === bot[i] ? "o" : "y");
  });
  if (t % 24 < 6) dot(18, 4, "a");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return wooden_balancing_moon_8bit;
},
function(){
const ice_figure_spin_8bit = (() => {
// Pixel Grove #6232 フィギュアスケートのスピン　12fps・24コマ
const N = 22;
const pal = {"h":"#6b3420","s":"#ffcfae","k":"#251728","b":"#2466cc","c":"#3f97ec","W":"#f4f6fb","i":"#bfe3f8","I":"#8fc4e8"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const ph = Math.floor(t / 3) % 4;
  box(4, 19, 14, 1, "I"); box(6, 18, 10, 1, "i");
  art(["..hh..", "..hhh.", ".hhhh.", ".hssh.", ".ssss.", "..ss.."], 8, 2);
  if (ph !== 2) { dot(9, 6, "k"); dot(12, 6, "k"); } else box(9, 5, 4, 2, "h");
  art([".bccb.", "..cc..", "..cc..", ".cccb.", "bccccb"], 8, 8);
  if (ph % 2 === 0) { box(3, 9, 5, 1, "s"); box(14, 9, 5, 1, "s"); dot(3, 8, "s"); dot(18, 10, "s"); }
  else { box(6, 8, 2, 1, "s"); dot(7, 9, "s"); box(14, 8, 2, 1, "s"); dot(14, 9, "s"); }
  box(10, 13, 2, 4, "s"); box(10, 17, 3, 1, "W");
  const d = [1, 0, -1, 0][ph];
  if (d > 0) { dot(12, 13, "s"); dot(13, 14, "s"); dot(14, 14, "s"); dot(15, 13, "W"); }
  else if (d < 0) { dot(9, 13, "s"); dot(8, 14, "s"); dot(7, 14, "s"); dot(6, 13, "W"); }
  else { dot(12, 13, "s"); dot(12, 14, "s"); dot(12, 15, "W"); }
  for (let i = 0; i < 4; i++) {
    const p = (t + i * 6) % 24, side = i % 2 ? 1 : -1;
    dot(11 + side * (4 + Math.floor(p / 6)), 17 - Math.round(Math.sin(p / 24 * Math.PI) * 4), "I");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 24);
  return canvas;
};
})();
return ice_figure_spin_8bit;
},
function(){
const lacquer_kokeshi_pair_8bit = (() => {
// Pixel Grove #6233 塗り漆の夫婦こけし　12fps・48コマ
const N = 22;
const pal = {"k":"#1d1722","s":"#ffdfbd","e":"#251728","p":"#f08a80","r":"#d32630","R":"#99121f","g":"#ffd24a","n":"#3d3350","N":"#221b2c","c":"#c2293a"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const l = Math.round(wave(t, 48) * 0.8);
  art(["..kkkk..", ".kkkkgg.", "kkkkkkkk", "kssssssk", "kseSSesk", "kpsssspk", ".sscsss.", "..ssss.."].map(r => r.replace(/S/g, "s")), 3 + l, 3);
  art([".rggr.", "rrrrrr", "rgrrrR", "gggrrR", "rgrrgR", "rrrggg", "rrrrgR", "gggggg", "rrrrRR"], 4, 11);
  art([".kkkk.", "rkkkkk", "kssssk", "keSSek".replace(/S/g, "s"), "kpsspk", ".sccs."], 13 - l, 8);
  art([".nggn.", "nnnnnN", "ngrnnN", "nrgrnN", "nnrngN", "gggggg"], 13, 14);
  const gt = t % 24;
  if (gt < 9) { const x = gt < 5 ? 2 : 17, y = gt < 5 ? 12 : 12; dot(x, y, "g"); if (gt % 5 < 3) { dot(x - 1, y + 1, "g"); dot(x + 1, y + 1, "g"); dot(x, y + 2, "g"); } }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return lacquer_kokeshi_pair_8bit;
},
function(){
const bamboo_pan_flute_double_8bit = (() => {
// Pixel Grove #6234 二段のサンポーニャ笛　12fps・48コマ
const N = 22;
const pal = {"y":"#e0ae4e","Y":"#f6d57e","o":"#b98232","k":"#4a2c16","r":"#c32e3a","b":"#2f80b8","W":"#f4ead0","h":"#fff8d0","c":"#59c8f2","d":"#1d5f8c"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const act = Math.floor(t / 4) % 8;
  for (let i = 0; i < 8; i++) {
    const x = 3 + i * 2, len = 13 - i;
    box(x, 6, 1, len, i === act ? "h" : "Y");
    box(x + 1, 6, 1, len, i === act ? "Y" : "o");
    dot(x, 6, "k");
    dot(x, 6 + len - 3, "o");
  }
  box(3, 5, 16, 1, "k");
  box(3, 9, 16, 2, "r");
  for (let x = 3; x < 19; x++) dot(x, 11, x % 3 ? "b" : "W");
  dot(18, 12, "r"); dot(18 + Math.round(wave(t, 24) * 0.6), 13, "r");
  for (let k = 0; k < 2; k++) {
    const i = (act - k * 2 + 8) % 8, p = (t % 8 + k * 8) % 16;
    const x = 3 + i * 2 + (p % 8 < 4 ? 0 : 1), y = 4 - Math.floor(p / 6);
    dot(x, y, k ? "c" : "d"); if (!k) dot(x + 1, y, "c");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return bamboo_pan_flute_double_8bit;
},
function(){
const glazed_ceramic_shard_8bit = (() => {
// Pixel Grove #6235 青磁のひび釉薬タイル　12fps・36コマ
const N = 22;
const pal = {"a":"#4f9a86","b":"#70b8a0","c":"#94d2ba","d":"#b8e8d2","e":"#ddfaea","W":"#ffffff","t":"#a98a68","T":"#6b4e3a"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const rows = [
    ".......eee......",
    "....eeeeddde....",
    "..eeeddacddddd..",
    ".eeddddacccccccc",
    ".edaaaacccacccca",
    ".eddccacaaccccac",
    "eddccccacccaaacc",
    "ddccccaccccacccc",
    "tdccaaaccccabccb",
    ".tccaccacccbabbb",
    "..ccaccaaabbbab.",
    "...tabbbbabbbbb.",
    "....tbbbabbbb...",
    ".....tbbab.TT...",
    "......ttTTTT....",
    ".......TT......."
  ];
  const sw = t * 1.4 - 8;
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      let k = r[i];
      const d = i + j * 0.6 - sw;
      if (k !== "." && k !== "t" && k !== "T" && d > 0 && d < 3) k = k === "a" ? "c" : "W";
      dot(3 + i, 3 + j, k);
    }
  });
  if (t >= 10 && t < 18) { dot(14, 7, "W"); dot(13, 8, "W"); dot(14, 8, "W"); dot(15, 8, "W"); dot(14, 9, "W"); }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return glazed_ceramic_shard_8bit;
},
function(){
const wooden_trivet_expand_8bit = (() => {
// Pixel Grove #6236 伸びる格子鍋敷き　12fps・36コマ
const N = 22;
const pal = {"k":"#5a2f16","w":"#d4924a","d":"#a96a30","l":"#ffd894"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const e = 0.5 - 0.5 * Math.cos(t / 36 * TAU + 2);
  const dx = 3 + Math.round(e * 2), dy = 6 - Math.round(e * 2);
  const x0 = 11 - Math.floor(dx * 1.5), y0 = 11 - dy;
  const seg2 = (ax, ay, bx, by, k) => {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), k);
  };
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const x = x0 + i * dx, y = y0 + j * dy;
    seg2(x, y + dy, x + dx, y, "d");
    seg2(x, y, x + dx, y + dy, "w");
  }
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 3; i++) { dot(x0 + i * dx, y0 + j * dy, "l"); dot(x0 + i * dx, y0 + j * dy + 1, "k"); }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return wooden_trivet_expand_8bit;
},
function(){
const rune_shield_hex_8bit = (() => {
// Pixel Grove #6237 浮かび上がる六角魔法盾　12fps・36コマ
const N = 22;
const pal = {"e":"#0b3f55","a":"#5ff0d6","b":"#1f9fa8","B":"#4fd6c8","W":"#ffffff","w":"#d6fff6"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const inn = t < 6 ? 2 : t < 10 ? 1 : t >= 33 ? 2 : t >= 30 ? 1 : 0;
  const beat = t >= 12 && t < 30 && Math.floor((t - 12) / 3) % 2;
  const hex = (x, y, rune) => {
    art([".eeeee.", "eaaaaae", "eabbbae", "eabbbae", "eabbbae", "eaaaaae", ".eeeee."].map(r => beat ? r.replace(/b/g, "B") : r), x, y);
    rune.forEach(([i, j]) => dot(x + 2 + i, y + 2 + j, beat ? "W" : "w"));
  };
  hex(8, 3 - Math.min(inn, 1), [[1, 0], [1, 1], [1, 2], [2, 1]]);
  hex(3 - Math.min(inn, 1), 11 + inn, [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 1], [2, 2]]);
  hex(12 + Math.min(inn, 1), 11 + inn, [[0, 0], [2, 0], [1, 1], [1, 2]]);
  const spots = [[2, 6], [19, 7], [11, 19], [3, 8], [18, 4]];
  spots.forEach(([x, y], i) => { if ((t + i * 7) % 12 < 5) dot(x, y, "a"); });
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return rune_shield_hex_8bit;
},
function(){
const canal_lock_barge_8bit = (() => {
// Pixel Grove #6238 花を積んだ運河の木舟　12fps・48コマ
const N = 22;
const pal = {"w":"#74402a","d":"#50281a","l":"#c98a50","y":"#d9a866","r":"#e8303c","g":"#2f8a45","o":"#c8602c","k":"#2c2430","s":"#cfc9da","S":"#8b84a0","b":"#4a9ad8","c":"#8fd2f0","R":"#a0342f"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const b = t % 48 >= 12 && t % 48 < 36 ? 1 : 0;
  art([
    "...........RRRRR",
    ".r..r..r...yyyyy",
    "rgr.rgr.rg.yccy.",
    "ggg.ggg.ggryccy.",
    "ooo.ooo.ooogyyy.",
    "llllllllllllllll",
    "wwwwwwwwwwwwwwww",
    ".wwlwwwlwwwlwww.",
    "..dddddddddddd.."
  ], 3, 9 + b);
  box(14, 7 + b, 2, 2, "k");
  for (let i = 0; i < 2; i++) {
    const p = (t + i * 24) % 48, x = 14 + Math.floor(p / 16), y = 6 - Math.floor(p / 12) + b;
    box(x, y, p < 20 ? 1 : 2, p < 20 ? 1 : 2, p < 30 ? "s" : "S");
  }
  const o = Math.floor(t / 6) % 4;
  for (let x = 2; x < 20; x++) if ((x + o) % 4 < 2) dot(x, 19, "b"); else if ((x - o + 8) % 4 < 1) dot(x, 20, "c");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return canal_lock_barge_8bit;
},
function(){
const party_morale_banner_8bit = (() => {
// Pixel Grove #6239 士気が上がる軍旗マーク　12fps・36コマ
const N = 22;
const pal = {"p":"#8a5628","P":"#5a3418","g":"#ffc93a","G":"#d8921c","r":"#d92b36","R":"#8e1426","l":"#ff6a58","y":"#ffd23e","o":"#8a4a0a","W":"#fff6b8"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  dot(7, 2, "g"); box(6, 3, 3, 2, "g"); dot(8, 4, "G");
  box(7, 5, 1, 14, "p"); box(5, 19, 6, 1, "G"); box(6, 18, 3, 1, "g");
  for (let x = 0; x < 10; x++) {
    const off = Math.round(Math.sin(x * 0.55 - t / 36 * TAU * 2) * x / 9);
    const half = Math.round(4 * (1 - x / 10));
    box(8 + x, 9 - half + off, 1, half * 2 + 1, x % 5 < 2 ? "l" : x % 5 < 4 ? "r" : "R");
  }
  dot(10, 8, "g"); box(9, 9, 3, 1, "g"); dot(10, 10, "g");
  for (const [x, lag] of [[2, 0], [17, 18], [12, 9]]) {
    const y = 16 - Math.floor(((t + lag) % 36) / 12);
    art([".y.", "yyy", ".y.", ".G."], x, y);
    dot(x + 1, y, "o");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return party_morale_banner_8bit;
},
function(){
const alpine_cheese_chalet_8bit = (() => {
// Pixel Grove #6240 アルプスのチーズ工房小屋　12fps・48コマ
const N = 22;
const pal = {"W":"#f4f1f6","w":"#7a4424","W2":"#cf8c4c","a":"#a86636","d":"#4e2816","s":"#7d8194","S":"#a6aabb","y":"#ffdf6a","c":"#ffe066","C":"#e8a51e","h":"#b97a0e","m":"#9a93ac","L":"#cf8c4c"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  art([
    ".......W........",
    ".....WWaWW......",
    "...WWdaaadWW....",
    ".WWddaayaaddWW..",
    "Wdd.aaaaaaa.ddW.",
    "d..aaaaaaaaa..d.",
    "...ayyaddayya...",
    "...ayyaddayya...",
    "...aaaaddaaaa...",
    "...SsSSsSSsSs...",
    "...sSsSSsSSsS..."
  ], 2, 8);
  if (Math.floor(t / 12) % 2) { dot(6, 14, "c"); dot(13, 14, "c"); }
  box(14, 7, 2, 5, "S"); box(13, 6, 4, 1, "s");
  for (let i = 0; i < 2; i++) {
    const p = (t + i * 24) % 48;
    box(14 + Math.floor(p / 14), 5 - Math.floor(p / 14), p < 16 ? 1 : 2, p < 16 ? 1 : 2, "m");
  }
  art([".cccc.", "cCcChc", "CChCCC"], 14, 14);
  box(14, 17, 6, 1, "L"); box(16, 18, 2, 2, "w");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return alpine_cheese_chalet_8bit;
}
]);
