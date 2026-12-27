window.pixelBatch("6241-8bit",[
function(){
const obsidian_throwing_star_8bit = (() => {
// Pixel Grove #6241 黒曜石の八芒手裏剣　12fps・24コマ
const N = 22;
const pal = {"k":"#140f20","p":"#53328f","P":"#7a52c8","l":"#c9a6ff","r":"#ea2e3e","R":"#ff8a8a","g":"#d8a83a"};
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
  const phase = t % 8 < 4 ? 0 : 1;
  const a = [
    ".........P........",
    ".........Pk.......",
    "...l.....Pk....P..",
    "....Pk..PPk..PPk..",
    ".....Pk.PPk.PPk...",
    "......PkPPkPPk....",
    ".......PPPPPk.....",
    "....PPPPgggPPPPPk.",
    "lPPPPPPgrRrgPPPPPl",
    ".kPPPPPgrrrgPPPPk.",
    ".....kPPgggPPPk...",
    "......PPPPPPk.....",
    ".....PPkPPkPPk....",
    "....PPk.PPk.PPk...",
    "...PPk..kPk..PPk..",
    "..l.....kPk.....l.",
    ".........Pk.......",
    ".........l........"
  ];
  const b = [
    "......l.....l.....",
    "......PP...PP.....",
    "......PPk..Pk.....",
    ".......PPk.Pk.....",
    "lPP....PPkPPk...P.",
    ".kPPP...PPPPk.PPPl",
    "...kPPPPgggPPPPk..",
    ".....PPgrRrgPk....",
    ".....PPgrrrgPP....",
    "...PPPPPgggPPPPk..",
    "lPPPk.PPPPPk.kPPPk",
    ".P....PPkPPk....Pl",
    "......Pk.PPk......",
    ".....PPk..PPk.....",
    ".....Pk....Pk.....",
    ".....l......l....."
  ];
  if (phase) art(b, 2, 3); else art(a, 2, 2);
  dot(9 + Math.floor(t / 6) % 4, 9, "l");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 24);
  return canvas;
};
})();
return obsidian_throwing_star_8bit;
},
function(){
const pinecone_snow_branch_8bit = (() => {
// Pixel Grove #6242 雪化粧の松ぼっくり枝　12fps・48コマ
const N = 22;
const pal = {"g":"#2f9258","G":"#1d6b45","l":"#6cc47a","b":"#7a4a26","B":"#a96f3c","c":"#94582a","C":"#5a3018","h":"#cf9460","W":"#f3f9ff","i":"#a9c4e4","f":"#5a8ac8"};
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
    "G.g.G.....gG.G..",
    ".gGgGg...gGgGg.G",
    "Gg.lgGg.GglgGggb",
    ".GgGgGggGgggbbb.",
    "g.lg.bbbbbbbg.gG",
    ".bbbbbGg..G.....",
    "bb.Gg.b.........",
    ".G..............",
    ".G.............."
  ], 3, 2);
  art([
    "....WW....",
    "..WWWWWW..",
    ".iWWWiWWi.",
    "hchiichchC",
    "CcCchcCcCC",
    ".hchchchC.",
    "CCcCcCcCCC",
    ".chchchcC.",
    "..CcCcCC..",
    "...cCcC...",
    "....CC...."
  ], 6, 8);
  box(13, 4, 4, 1, "W"); box(4, 6, 3, 1, "W");
  for (let i = 0; i < 4; i++) {
    const p = (t + i * 12) % 48;
    dot([3, 17, 5, 19][i] + (p % 16 < 8 ? 0 : 1), 4 + Math.floor(p / 3), "f");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return pinecone_snow_branch_8bit;
},
function(){
const calligraphy_water_dropper_8bit = (() => {
// Pixel Grove #6243 青磁の丸い水滴入れ　12fps・36コマ
const N = 22;
const pal = {"a":"#2f7568","b":"#4c9b88","c":"#72c0a8","d":"#a2dfc8","e":"#dcfbee","w":"#7fd4f8","W":"#ffffff","k":"#1c5f8e"};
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
  const tilt = t >= 8 && t < 30 ? 1 : 0;
  art([
    "....bb....",
    "....ba....",
    "..ddddcc..",
    ".eeddccccc",
    ".edcccccbb",
    "eddccccccbb",
    "dccccccccbb",
    ".ccccccbbb.",
    ".bbbbbbbbb.",
    "..aaaaaaa.."
  ], 3, 8);
  art(tilt ? ["....a", "..dca", "dccb.", "cbb.."] : ["...a.", "..dca", ".ddc.", "dcb.."], 13, tilt ? 10 : 9);
  if (t >= 12 && t < 17) dot(18, 13, "w");
  if (t >= 17 && t < 26) { const y = 14 + Math.floor((t - 17) / 2); dot(18, y - 1, "w"); box(17, y, 2, 1, "w"); }
  box(15, 19, 5, 1, "w"); dot(16, 19, "W");
  if (t >= 26 && t < 32) { dot(15, 17, "k"); dot(20, 17, "k"); dot(14, 19, "w"); }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return calligraphy_water_dropper_8bit;
},
function(){
const ink_blot_slime_8bit = (() => {
// Pixel Grove #6244 万年筆インクの黒スライム　12fps・36コマ
const N = 22;
const pal = {"k":"#0b0920","n":"#231f58","m":"#343486","l":"#4f66c8","h":"#8fb4ff","W":"#f8fbff","e":"#171232"};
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
  const q = Math.round(wave(t, 36));
  const tall = [
    "......n.....", "......nn....", "....nnnnn...", "..nnmmmmnn..", ".nhhmmmmmnn.", ".nhmmmmmmnn.",
    "nnhmmmmmmmnn", "nnmmmmmmmmnk", "nnmmmmmmmnnk", "nnnmmmmmnnkk", ".nnnnnnnnkk.", "kkkkkkkkkkkk"
  ];
  const flat = [
    "........n.......", ".......nnn......", "....nnmmmmnn....", "..nhhmmmmmmmnn..", ".nhmmmmmmmmmmnn.",
    "nnhmmmmmmmmmmmnk", "nnmmmmmmmmmmmnnk", "nnnmmmmmmmmmnnkk", ".nnnnnnnnnnnnkk.", "kkkkkkkkkkkkkkkk"
  ];
  if (q > 0) art(flat, 3, 10); else if (q < 0) art(tall, 5, 8); else art(tall.slice(1), 5, 9);
  const ey = q > 0 ? 14 : q < 0 ? 13 : 13;
  const blink = t >= 20 && t < 23;
  for (const x of [7, 13]) {
    if (blink) box(x, ey + 1, 2, 1, "W");
    else { box(x, ey, 2, 3, "W"); dot(x + (x < 10 ? 1 : 0), ey + 1, "e"); }
  }
  dot(10, ey + 4, "h"); dot(11, ey + 4, "h");
  for (let i = 0; i < 3; i++) {
    const p = (t + i * 12) % 36, s = i % 2 ? 1 : -1;
    if (p < 30) dot(11 + s * (6 + Math.floor(p / 10)), 11 - Math.round(Math.sin(p / 36 * Math.PI) * 6) + Math.floor(p / 8), i ? "m" : "l");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return ink_blot_slime_8bit;
},
function(){
const stained_glass_artisan_8bit = (() => {
// Pixel Grove #6245 ステンドグラスの職人　12fps・36コマ
const N = 22;
const pal = {"h":"#5a2f20","r":"#d8433a","s":"#ffcba4","e":"#251728","b":"#4a8cc4","a":"#a86c34","A":"#7a4a22","w":"#a96a34","W":"#d89a54","l":"#3c3a48","B":"#2f7fe0","R":"#d9323c","c":"#8fd0ff","y":"#ffd23e","i":"#c8ccd8"};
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
  art([".hhh..", "hhhhh.", "rrrrrr", "hhssss", "hssses", "h.ssss", "..ss.."], 3, 3);
  art([".baab..", "bbaabb.", "bbaaabb", "bAaaAbb", ".aaaa..", ".aaaa.."], 2, 10);
  box(2, 16, 18, 2, "W"); box(2, 17, 18, 1, "w"); box(3, 18, 2, 2, "A"); box(17, 18, 2, 2, "A");
  art(["llllllll", "lBBlRRRl", "lBclRRRl", "llllylll", "lRRlBBcl", "lRRlBBBl"], 11, 10);
  const d = t % 12 < 6 ? 0 : 1;
  dot(8, 12 + d, "s"); dot(9, 13 + d, "s"); dot(10, 13 + d, "h"); dot(11, 14 + d, "i"); dot(12, 15, "i");
  const sp = t % 12;
  if (sp < 9) { const k = Math.floor(sp / 3); dot(12 - k, 14 - k, "y"); dot(13 + k, 14 - k * 2, "y"); if (sp < 4) dot(13, 15, "y"); }
  if (t % 36 < 8) dot(17, 11, "c");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return stained_glass_artisan_8bit;
},
function(){
const bookmark_ribbon_drop_8bit = (() => {
// Pixel Grove #6246 栞が下がる保存マーク　12fps・36コマ
const N = 22;
const pal = {"g":"#9aa8c6","G":"#6e7c9c","r":"#e2303e","l":"#ff6a60","d":"#b5192e","W":"#ffffff","y":"#ffc93a","c":"#ffe68a"};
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
const scene = (f) => {
  const t = (f + 19) % 36;
  const k = t < 10 ? t / 10 : 1;
  const len = Math.round(4 + 12 * (1 - (1 - k) * (1 - k))) + (t >= 12 && t < 16 ? 1 : 0);
  const sw = t >= 10 ? Math.round(wave(t, 18) * 0.8) : 0;
  box(4, 2, 14, 1, "g"); box(4, 3, 14, 1, "G");
  for (let j = 0; j < len; j++) {
    const dx = j > len - 5 ? sw : 0, notch = j - (len - 4);
    for (let x = 6; x <= 15; x++) {
      if (notch >= 0 && Math.abs(x - 10.5) < notch + 0.6) continue;
      dot(x + dx, 4 + j, x < 8 ? "l" : x < 13 ? "r" : "d");
    }
  }
  if (t >= 14) art(["..WW..", "..WW..", "WWccWW", ".WccW.", ".WWWW.", "WW..WW"], 8, 6);
  else if (t >= 10) art([".WW.", "WccW", ".WW."], 9, 8);
  if (t >= 16 && t < 22) { dot(3, 7, "y"); dot(18, 7, "y"); dot(3, 12, "y"); dot(18, 12, "y"); dot(4, 8, "y"); dot(17, 8, "y"); }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return bookmark_ribbon_drop_8bit;
},
function(){
const puffin_colorful_beak_8bit = (() => {
// Pixel Grove #6247 彩りクチバシのツノメドリ　12fps・36コマ
const N = 22;
const pal = {"k":"#1d1a2c","K":"#55506e","W":"#f6f6fc","s":"#b4b4cc","e":"#0f0c18","o":"#ff8a1f","y":"#ffd23e","R":"#8a3a18","f":"#aebdd4","F":"#2c3854","r":"#e8603a"};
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
  const n = t < 18 ? Math.round(wave(t, 18)) : 0;
  art([
    "...........",
    "....kkkkk..",
    "..kkkkkkkk.",
    ".kkKkkWWWk.",
    ".kKkkWWWWs.",
    ".kkkkWWWWs.",
    "kkkkWWWWWs.",
    "kkkWWWWWWs.",
    ".kkKWWWWss.",
    "..kkWWWss.."
  ], 3, 9);
  art([".kkkkk.", "kkkkkkk", "kkWWWWk", "kWWWeWW", "kWWWWWW", "kkWWWWk", ".kkWWk."], 5 + n, 3);
  if (t === 28 || t === 29) dot(9 + n, 6, "k"); else dot(9 + n, 5, "r");
  art(["yRoo...", "yRoooo.", "yRooooR", "yRRRR.."], 12 + n, 6);
  art(["fF", "ff", ".f", "ff"], 17 + n, 9);
  if (t % 9 < 4) dot(19 + n, 13, "f");
  box(6, 19, 1, 1, "o"); box(5, 20, 3, 1, "o"); box(10, 19, 1, 1, "o"); box(9, 20, 3, 1, "o");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return puffin_colorful_beak_8bit;
},
function(){
const tamago_sando_cut_8bit = (() => {
// Pixel Grove #6248 厚焼き玉子サンド断面　12fps・36コマ
const N = 22;
const pal = {"c":"#d39a52","b":"#fbf3dc","B":"#efe2c4","y":"#ffd023","Y":"#fff39c","o":"#f5b014","O":"#d98a0c","s":"#f0b040"};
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
  const sando = (x, y, lag) => {
    const w = Math.round(wave(t + lag, 12) * (t < 24 ? 0.8 : 0.3));
    art([".cccccc.", "cbbbbbbc", "cBBBBBBc"], x, y - w);
    if (w > 0) box(x + 1, y + 2, 6, 1, "Y");
    art(["YYYYYYYY", "yyyyyyyy", "yooyyooy", "yyyooyyy", "OOOOOOOO"], x, y + 3 - (w < 0 ? 0 : 0));
    art(["cbbbbbbc", "cBBBBBBc", ".cccccc."], x, y + 8);
  };
  sando(2, 4, 0);
  sando(12, 9, 4);
  for (const [x, lag] of [[14, 0], [17, 12]]) {
    const p = (t + lag) % 24;
    dot(x + (p % 8 < 4 ? 0 : 1), 7 - Math.floor(p / 5), "s");
  }
  if (t % 18 < 8) { dot(4, 18, "s"); dot(3, 19, "s"); dot(4, 19, "y"); dot(5, 19, "s"); dot(4, 20, "s"); }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return tamago_sando_cut_8bit;
},
function(){
const antler_velvet_8bit = (() => {
// Pixel Grove #6249 袋角の枝角　12fps・48コマ
const N = 22;
const pal = {"d":"#774628","m":"#a5683c","l":"#cf9460","t":"#f0c490","k":"#4e2c1a","b":"#86522e","g":"#ffc93a","G":"#e8a81c"};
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
  const grow = Math.round(1 - Math.cos(t / 48 * TAU));
  const half = [
    "........",
    ".l......",
    ".m......",
    ".mm..l..",
    "..m..m..",
    "..mm.mm.",
    "l..mm.m.",
    "ml..mmm.",
    ".mm..mm.",
    "..mmmm..",
    "....dm..",
    ".....dm.",
    "......dm",
    "......dm"
  ];
  art(half, 3, 4);
  art(half.map(r => r.split("").reverse().join("")), 11, 4);
  for (let i = 1; i <= grow; i++) for (const [x, y] of [[4, 5], [8, 7], [3, 10]]) {
    dot(x, y - i, "t"); dot(21 - x, y - i, "t");
  }
  box(6, 18, 10, 1, "b"); box(5, 19, 12, 1, "k"); box(8, 17, 6, 1, "b");
  for (let i = 0; i < 5; i++) {
    const p = (t + i * 10) % 48, x = [2, 19, 11, 6, 16][i];
    dot(x, 15 - Math.floor(p / 4), i % 2 ? "G" : "g");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return antler_velvet_8bit;
},
function(){
const oxygen_concentrator_8bit = (() => {
// Pixel Grove #6250 在宅の酸素濃縮機　12fps・24コマ
const N = 22;
const pal = {"W":"#f6faff","w":"#dfe8f4","s":"#8c9ab8","a":"#35a8cc","A":"#62cde6","n":"#14324c","g":"#6cf0a0","c":"#d6f6fc","C":"#1c5674","k":"#3a4256","e":"#1f8a4a"};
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
    "..AAAAA...",
    "..a...a...",
    ".wwwwwwwww.".slice(0, 10),
    "WAAAAAAAws",
    "WAnnnnAWws",
    "WAnnnnAAws",
    "WAAAAAAAws",
    "Wwwwwwwgws",
    "Wwssssswws",
    "Wwwwwwwwws",
    "Wwssssswws",
    "Wwwwwwwwws",
    "Wwssssswws",
    "wwwwwwwwss",
    ".ssssssss.",
    ".kk....kk."
  ], 2, 3);
  const bars = 1 + Math.floor(t / 4) % 4;
  for (let i = 0; i < bars; i++) box(4 + i, 8 - (i > 1 ? 1 : 0), 1, 1 + (i > 1 ? 1 : 0), "g");
  dot(9, 10, Math.floor(t / 6) % 2 ? "g" : "e");
  for (const [x, y] of [[12, 8], [13, 7], [14, 6], [15, 6], [16, 7], [17, 8], [17, 9]]) dot(x, y, "a");
  box(14, 10, 5, 1, "a"); box(15, 9, 3, 1, "w");
  art(["CcccC", "cWccC", "cWAAC", "AWAAa", "AWAAa", "AAAAa", "AAAAa", "CCCCC"].slice(0, 8), 14, 11);
  for (let i = 0; i < 3; i++) { const p = (t + i * 8) % 24; dot(16 + (i + Math.floor(p / 8)) % 2, 17 - Math.floor(p / 6), "W"); }
  dot(11, 17, "a"); dot(12, 18, "a"); dot(13, 18, "a");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 24);
  return canvas;
};
})();
return oxygen_concentrator_8bit;
}
]);
