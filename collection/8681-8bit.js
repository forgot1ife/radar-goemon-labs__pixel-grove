window.pixelBatch("8681-8bit",[
function(){
const street_mountain_trail_register_8bit = (() => {
  // 登山道の入口に立つ屋根付きの登山届箱　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { b: "#8a4a2a", B: "#56291f", l: "#c67a3c", w: "#fffbe8", s: "#b9b3bd", r: "#f0413f", g: "#45b648", G: "#22743c", y: "#ffd35a", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 三角屋根
  [2, 4, 5, 6, 8, 9].forEach((hw, i) => rect(12 - hw, 2 + i, hw * 2 - 1, 1, i % 2 ? 'b' : 'l'));
  rect(3, 8, 17, 1, 'B');
  px(11, 5, 'g'); px(12, 5, 'g'); px(11, 4, 'w'); px(12, 6, 'G');
  // 箱と記入台
  rect(6, 9, 11, 6, 'b'); rect(6, 9, 11, 1, 'B'); rect(7, 10, 9, 4, 'B');
  rect(9, 10, 5, 4, 'w'); rect(10, 11, 3, 1, 's'); rect(10, 13, 2, 1, 's');
  rect(4, 15, 14, 1, 'w'); rect(5, 16, 12, 1, 's'); rect(4, 17, 14, 1, 'B');
  px(7, 15, 's'); px(8, 15, 's');
  // 木柱と草
  rect(9, 18, 4, 3, 'b'); rect(9, 18, 1, 3, 'l');
  const w = Math.round(Math.sin(f * Math.PI / 16));
  rect(4, 20, 4, 1, 'G'); px(5 + w, 19, 'g'); px(4, 19, 'G');
  rect(14, 20, 4, 1, 's'); px(15, 19, 's'); px(16, 19, 'w'); px(17 + w, 18, 'g'); px(17, 19, 'G');
  // 紐と赤鉛筆
  const sw = Math.sin(f * Math.PI / 16);
  const ex = 19 + Math.round(sw * 1.4);
  line(17, 9, ex, 13, 's');
  for (let y = 14; y <= 17; y++) { px(ex, y, 'r'); px(ex + 1, y, '#a81f3a'); }
  px(ex, 13, 'y'); px(ex + 1, 13, 'y');
  px(ex, 18, 'y'); px(ex, 19, 'k');
  for (let i = 0; i < 2; i++) {
    const p = (f + i * 16) % 32;
    if (p < 14) { const x = 2 + (p >> 2); dot(x, 12 + i * 2, 'G'); dot(x + 1, 11 + i * 2, 'g'); }
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return street_mountain_trail_register_8bit;
},
function(){
const sci_galvanic_daniell_cell_8bit = (() => {
  // 塩橋で二槽の青液を繋ぐダニエル電池実験　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { g: "#dff6ff", s: "#8fb6d6", b: "#2f8cf0", B: "#1b55b5", c: "#a9e6f5", C: "#72c2dc", o: "#f08a3c", O: "#a9502a", m: "#e4e8f2", M: "#8f97ad", y: "#ffd83c", w: "#fffef0", r: "#e8434c", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // ビーカーと液
  [[3, 'b', 'B'], [14, 'c', 'C']].forEach(([x, c, d]) => {
    rect(x, 12, 7, 9, 'g');
    rect(x + 1, 15, 5, 5, c); rect(x + 1, 19, 5, 1, d);
    rect(x + 1, 15, 5, 1, 'w');
    px(x + 6, 14, 's'); px(x + 6, 17, 's'); rect(x, 12, 7, 1, 's');
  });
  // 塩橋（逆U字管）
  rect(9, 10, 6, 2, 'm'); rect(8, 11, 1, 7, 'm'); rect(15, 11, 1, 7, 'm');
  rect(9, 11, 6, 1, 'M'); rect(9, 12, 6, 2, 'k');
  px(7 + (f % 24) / 3, 10, 'b');
  // 電極
  rect(4, 9, 1, 9, 'o'); rect(4, 9, 1, 2, 'O');
  rect(19, 9, 1, 9, 'm'); rect(19, 9, 1, 2, 'M');
  // 導線
  line(4, 8, 4, 6, 'r'); line(5, 5, 8, 5, 'r');
  line(19, 8, 19, 6, 'M'); line(18, 5, 15, 5, 'M');
  // 豆電球
  const lit = 0.5 + 0.5 * Math.sin(f * Math.PI / 12);
  oval(11.5, 4, 3, 2.6, 'y');
  rect(10, 3, 1, 2, 'w'); px(11, 2, 'w');
  if (lit > 0.6) { rect(11, 3, 2, 2, 'w'); }
  px(11, 5, 'O'); px(12, 5, 'O');
  rect(10, 7, 4, 2, 'M'); rect(10, 7, 4, 1, 'm');
  if (lit > 0.45) { dot(6, 3, 'y'); dot(17, 3, 'y'); }
  if (lit > 0.8) { dot(7, 1, 'y'); dot(16, 1, 'y'); }
  // 液中を巡る粒子
  for (let i = 0; i < 3; i++) {
    const p = (f + i * 8) % 24;
    px(6 + (i % 2), 19 - (p % 12) / 3, 'w');
    px(17 - (i % 2), 16 + (p % 12) / 3, 'b');
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sci_galvanic_daniell_cell_8bit;
},
function(){
const terr_submerged_forest_stumps_8bit = (() => {
  // 青い湖底から白い枯れ木が並ぶ水没林床　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { w: "#fbf7ea", s: "#c3bfc9", a: "#8ff0e4", t: "#2fd0c8", T: "#149ba8", d: "#0d6c8a", e: "#e6c98a", E: "#b08a52", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 水のブロック
  rect(4, 11, 16, 1, 'a'); rect(3, 12, 18, 2, 'a');
  rect(3, 14, 18, 3, 't'); rect(3, 17, 18, 2, 'T'); rect(12, 14, 9, 5, 'T');
  rect(12, 17, 9, 2, 'd');
  rect(3, 19, 18, 1, 'e'); rect(4, 20, 16, 1, 'E');
  rect(3, 14, 18, 1, 'w');
  // 水中の幹の影
  rect(6, 15, 2, 4, 'a'); rect(11, 15, 2, 4, 's'); rect(17, 15, 2, 4, 't');
  // 白い枯れ木
  rect(6, 6, 2, 7, 'w'); rect(7, 6, 1, 7, 's'); px(5, 8, 'w'); px(4, 7, 'w'); px(4, 6, 'w'); px(8, 9, 's'); px(9, 8, 's');
  rect(11, 3, 2, 11, 'w'); rect(12, 3, 1, 11, 's'); px(10, 5, 'w'); px(9, 4, 'w'); px(9, 3, 'w'); px(13, 7, 's'); px(14, 6, 's'); px(15, 5, 's'); px(15, 4, 's'); px(11, 2, 'w'); px(14, 3, 's');
  rect(17, 8, 2, 5, 'w'); rect(18, 8, 1, 5, 's'); px(16, 9, 'w'); px(19, 7, 's'); px(17, 7, 'w');
  rect(14, 11, 2, 2, 'e'); rect(14, 12, 2, 1, 'E');
  rect(5, 13, 4, 1, 'a'); rect(10, 14, 4, 1, 'a'); rect(16, 13, 4, 1, 'a');
  // 光の網目
  for (let x = 3; x <= 20; x++) {
    const ph = f * Math.PI / 12;
    const y1 = 12 + Math.round(0.5 + 0.5 * Math.sin(x * 1.1 + ph));
    if ((x + (f >> 2)) % 6 < 3 && !(x >= 6 && x <= 7) && !(x >= 11 && x <= 12) && !(x >= 17 && x <= 18)) px(x, y1, 'w');
    const y2 = 17 + Math.round(Math.sin(x * 0.9 - ph));
    if ((x + 24 - (f >> 1)) % 6 < 2) px(x, y2, 'a');
  }
  const t = f % 24;
  if (t < 8) { dot(20, 6, 't'); if (t > 2 && t < 6) { dot(19, 6, 't'); dot(21, 6, 't'); dot(20, 5, 't'); dot(20, 7, 't'); } }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return terr_submerged_forest_stumps_8bit;
},
function(){
const bg_bamboo_raft_karst_river_8bit = (() => {
  // 奇岩峰が連なる霧の大河を進む竹いかだ景　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const P = { a: "#c8e8f4", b: "#eaf7f4", p: "#a9c3da", q: "#6f93b4", r: "#3f7280", g: "#2e6356", t: "#45b4b4", T: "#22828e", w: "#ffffff", o: "#f5c558", O: "#a86a2c", h: "#ffe08a", c: "#e8503e", s: "#ff9a5c", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
  rect(3, 3, 18, 18, 'a'); rect(2, 4, 20, 16, 'a');
  rect(2, 9, 20, 4, 'b');
  rect(17, 5, 2, 2, 's');
  const peak = (cx, top, hw, c) => {
    for (let y = top; y <= 13; y++) {
      const w = Math.min(hw, Math.floor((y - top + 1) / 2));
      for (let x = cx - w; x <= cx + w; x++) if (x >= 2 && x <= 21) px(x, y, c);
    }
  };
  peak(12, 5, 4, 'p'); peak(19, 8, 3, 'p'); peak(6, 4, 3, 'q'); peak(16, 9, 2, 'q');
  peak(3, 9, 2, 'r'); peak(20, 10, 2, 'r');
  // 朝霧
  for (let i = 0; i < 2; i++) {
    const x0 = 2 + ((f >> 2) + i * 10) % 20;
    for (let k = 0; k < 6; k++) px(2 + (x0 - 2 + k) % 20, 9 + i * 3, 'w');
  }
  // 水面と映り込み
  rect(2, 14, 20, 6, 't'); rect(3, 20, 18, 1, 'T'); rect(2, 14, 20, 1, 'g');
  const rip = Math.round(Math.sin(f * Math.PI / 12));
  rect(5 + rip, 15, 3, 1, 'r'); rect(6 - rip, 16, 1, 2, 'r'); rect(11 + rip, 15, 3, 1, 'T'); rect(18 - rip, 15, 3, 1, 'r');
  for (let i = 0; i < 4; i++) {
    const x = 2 + (i * 5 + (f >> 2)) % 18;
    px(x, 16 + (i * 3) % 5, 'w'); px(x + 1, 16 + (i * 3) % 5, 'a');
  }
  // 竹いかだと船人
  const x = 6 + Math.round(2 * Math.sin(f * Math.PI / 24));
  const y = (f % 24) < 12 ? 0 : 1;
  rect(x, 17 + y, 11, 1, 'o'); rect(x + 1, 18 + y, 9, 1, 'O'); px(x - 1, 16 + y, 'o'); px(x + 11, 16 + y, 'o');
  rect(x + 3, 14 + y, 3, 3, 'c'); px(x + 3, 16 + y, 'k'); px(x + 5, 16 + y, 'k');
  rect(x + 3, 13 + y, 3, 1, 'h'); rect(x + 2, 12 + y, 5, 1, 'h'); px(x + 4, 11 + y, 'h');
  rect(x + 2, 13 + y, 1, 1, 'O'); rect(x + 6, 13 + y, 1, 1, 'O');
  line(x + 7, 12 + y, x + 9, 18 + y, 'k');
  for (let y = 0; y < S; y++) { g[y * S + 2] = ''; g[y * S + 21] = ''; }
  const bx = 9 + (f >> 3);
  px(bx, 5, 'k'); px(bx + (f % 12 < 6 ? 1 : 2), f % 12 < 6 ? 6 : 5, 'k');
  if (f % 12 < 6) px(bx + 2, 5, 'k');
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_bamboo_raft_karst_river_8bit;
},
function(){
const sport_bowling_ball_rack_8bit = (() => {
  // ボールが転がり戻るボウリングの返球台　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { m: "#eef1f8", s: "#aab3c8", g: "#6a718c", d: "#3b3552", r: "#ff4a4a", R: "#ad1f46", b: "#2f9bff", B: "#2050bd", p: "#b366ff", P: "#6b2fb0", w: "#ffffff", o: "#ffb52e", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 重なりが分かるよう暗色の縁を付けた丸
  function blob(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
        if (g[y * S + x] && ((x - cx) / (rx + 0.9)) ** 2 + ((y - cy) / (ry + 0.9)) ** 2 <= 1) px(x, y, K);
    oval(cx, cy, rx, ry, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 流線型の返球口
  oval(11.5, 9, 6, 6.2, 's'); rect(6, 9, 12, 7, 's');
  rect(8, 4, 5, 1, 'm'); rect(7, 5, 2, 8, 'm');
  oval(11.5, 10, 3.8, 3.8, 'k'); rect(8, 10, 8, 5, 'k');
  rect(10, 4, 4, 1, 'r');
  // 台
  rect(3, 15, 18, 3, 'm'); rect(3, 16, 18, 2, 's'); rect(3, 18, 18, 2, 'd'); rect(5, 20, 3, 1, 'g'); rect(16, 20, 3, 1, 'g');
  rect(8, 15, 8, 3, 'g'); rect(9, 16, 1, 4, 'm'); rect(14, 16, 1, 4, 'm');
  px(4, 19, f % 16 < 8 ? 'o' : 'g'); px(19, 19, f % 16 < 8 ? 'g' : 'o');
  const ball = (cx, cy, r, c, d, spin) => {
    blob(cx, cy, r, r, d);
    oval(cx - 0.5, cy - 0.5, r - 0.6, r - 0.6, c);
    px(cx - 1.5, cy - 1.5, 'w');
    const hx = Math.round(Math.cos(spin)), hy = Math.round(Math.sin(spin));
    px(cx + 0.5 + hx, cy + hy, 'k'); px(cx + 0.5 - hy, cy + hx, 'k');
  };
  ball(5.3, 13, 2.8, 'b', 'B', -0.8);
  ball(17.7, 13, 2.8, 'p', 'P', -0.8);
  // 赤球がころんと出てくる
  let t = 0;
  if (f >= 4 && f < 14) t = (f - 4) / 10;
  else if (f >= 14 && f < 26) t = 1;
  else if (f >= 26) t = 1 - (f - 26) / 6;
  let cy = 9.5 + t * 5;
  if (f >= 14 && f < 18) cy -= f < 16 ? 1 : 0.5;
  ball(11.5, cy, 2 + t * 1.1, 'r', 'R', -0.8 + (1 - t) * 6);
  if (f >= 14 && f < 18) { dot(6, 8, 'o'); dot(17, 8, 'o'); }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sport_bowling_ball_rack_8bit;
},
function(){
const cloth_french_breton_cap_8bit = (() => {
  // 金の組紐と錨ボタンが映える紺のマリン帽　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const P = { n: "#2c3f86", N: "#1b2458", l: "#4f6cc0", o: "#ffd040", O: "#b9761d", w: "#ffffff", v: "#242048", V: "#5a5c9c", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 丸い頭頂
  oval(11.5, 9.5, 9.4, 5.2, 'n');
  oval(9.5, 7.5, 5.5, 2.5, 'l');
  oval(10.5, 8.5, 6, 2.6, 'n');
  rect(11, 3, 2, 2, 'N');
  rect(4, 12, 16, 1, 'N');
  // 胴と組紐
  rect(4, 13, 16, 4, 'N');
  for (let x = 5; x <= 18; x++) { px(x, 14, (x % 2) ? 'o' : 'O'); px(x, 15, (x % 2) ? 'O' : 'o'); }
  rect(3, 13, 3, 3, 'o'); px(4, 14, 'O'); px(5, 15, 'O');
  rect(18, 13, 3, 3, 'o'); px(19, 14, 'O'); px(20, 15, 'O');
  // 錨の徽章
  rect(11, 6, 2, 1, 'o'); rect(11, 7, 2, 6, 'o'); rect(10, 8, 4, 1, 'o');
  px(8, 10, 'o'); px(9, 11, 'o'); px(10, 12, 'o'); px(15, 10, 'o'); px(14, 11, 'o'); px(13, 12, 'o'); px(12, 12, 'O');
  // つば
  rect(5, 17, 14, 1, 'v'); rect(6, 18, 12, 1, 'v'); rect(8, 19, 8, 1, 'v');
  rect(5, 16, 14, 1, 'k');
  rect(7, 17, 4, 1, 'V');
  const s = f % 36;
  if (s < 16) {
    const x = 4 + s;
    [[x, 17], [x - 1, 18]].forEach(([a, b]) => { if (a >= 6 && a <= 17) px(a, b, 'w'); });
  }
  if (s >= 14 && s < 30) px(5 + (s - 14), 14, 'w');
  if (s >= 24 && s < 32) {
    dot(19, 4, 'o');
    if (s >= 26 && s < 30) { dot(18, 4, 'o'); dot(20, 4, 'o'); dot(19, 3, 'o'); dot(19, 5, 'o'); }
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cloth_french_breton_cap_8bit;
},
function(){
const drink_italian_bicerin_layer_8bit = (() => {
  // 珈琲とチョコと生クリームの三層ビチェリン　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { g: "#c9efff", G: "#7fb8d8", w: "#ffffff", c: "#fff1d6", C: "#e6cc9e", o: "#b86a2c", O: "#8d4a22", d: "#5a2a24", D: "#3d1a20", s: "#dfe2f2", y: "#f0b83c", t: "#b9a8b8", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 受け皿
  rect(3, 19, 17, 1, 's'); rect(5, 20, 13, 1, 'G'); rect(6, 19, 11, 1, 'y');
  // 取っ手
  rect(16, 11, 4, 1, 'g'); rect(19, 12, 1, 4, 'g'); rect(16, 16, 4, 1, 'g'); rect(18, 11, 2, 1, 'G');
  // ガラス杯と三層
  rect(6, 9, 11, 10, 'g');
  rect(7, 9, 9, 3, 'c'); rect(13, 10, 3, 2, 'C');
  rect(7, 12, 9, 3, 'o'); rect(13, 12, 3, 3, 'O'); rect(7, 12, 9, 1, '#d9944a');
  rect(7, 15, 9, 3, 'd'); rect(13, 15, 3, 3, 'D');
  // 山盛りの生クリーム
  rect(7, 8, 9, 1, 'w'); rect(8, 7, 7, 1, 'w'); rect(10, 6, 4, 1, 'w'); rect(7, 9, 9, 1, 'w');
  px(13, 7, 'C'); px(14, 8, 'C'); px(15, 9, 'C'); px(9, 8, 'O'); px(12, 7, 'O'); rect(11, 9, 2, 1, 'c');
  const gl = 9 + (f % 24) / 2;
  px(8, gl, 'w'); px(8, gl - 1, 'w');
  if (gl > 12) px(8, gl - 2, 'w');
  // 湯気
  for (let k = 0; k < 4; k++) {
    if ((k + 6 - (f >> 1) % 6) % 6 >= 4) continue;
    const a = k * 1.3 - f * Math.PI / 12;
    dot(9 + Math.round(Math.sin(a)), 5 - k, 't');
    dot(14 + Math.round(Math.sin(a + 2)), 5 - k, 't');
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return drink_italian_bicerin_layer_8bit;
},
function(){
const toy_wooden_pretend_bakery_8bit = (() => {
  // トングと丸パンが並ぶおままごとパン屋台　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const P = { w: "#ffe2ae", W: "#d09a5a", D: "#5a342c", b: "#f0a636", B: "#b05e1e", y: "#ffd36b", r: "#f0524a", c: "#fff8ec", s: "#d8c7b8", m: "#8a4e2a", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
  // 赤白の庇
  for (let x = 3; x <= 14; x++) {
    const c = ((x - 3) >> 1) % 2 ? 'c' : 'r';
    rect(x, 3, 1, 3, c);
    if (x % 2) px(x, 6, c);
  }
  // 柱と二段の棚
  rect(3, 6, 1, 14, 'W'); rect(14, 6, 1, 14, 'W');
  rect(4, 7, 10, 12, 'D');
  rect(3, 13, 12, 1, 'w'); rect(3, 19, 12, 1, 'w'); rect(3, 20, 12, 1, 'W');
  // 上段の山型食パン
  rect(5, 9, 3, 1, 'B'); rect(9, 9, 3, 1, 'B'); rect(4, 10, 9, 1, 'B');
  rect(5, 10, 3, 3, 'c'); rect(9, 10, 3, 3, 'c'); rect(8, 11, 1, 2, 'c');
  rect(4, 11, 1, 2, 'B'); rect(12, 11, 1, 2, 'B');
  // 下段のあんぱん二つ
  [4, 9].forEach(x => {
    rect(x + 1, 15, 3, 1, 'y'); rect(x, 16, 5, 2, 'b'); rect(x + 1, 18, 3, 1, 'B');
    px(x + 2, 16, 'D'); px(x + 1, 16, 'y');
  });
  // 木製トングとクロワッサン
  let lift = 0, open = 1;
  if (f < 8) open = f % 8 < 4 ? 1 : 0;
  else if (f < 12) open = 0;
  else if (f < 26) { open = 0; lift = Math.round(Math.sin((f - 12) / 14 * Math.PI) * 5); }
  else open = f % 8 < 4 ? 1 : 0;
  const y = 16 - lift;
  rect(17, y, 3, 1, 'y'); rect(16, y + 1, 5, 1, 'b'); px(16, y + 2, 'B'); px(20, y + 2, 'B');
  px(18, y + 1, 'B'); px(19, y, 'b');
  line(18, y - 7, 16 - open, y - 2, 'w');
  line(18, y - 7, 19 + open, y - 2, 'W');
  rect(17, y - 8, 3, 2, 'm');
  // 皿
  rect(16, 19, 5, 1, 's'); rect(17, 20, 3, 1, 'W');
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return toy_wooden_pretend_bakery_8bit;
},
function(){
const deco_japanese_kumiko_coaster_panel_8bit = (() => {
  // 麻の葉模様を白木で組んだ和の組子飾り額　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { f: "#b9773c", F: "#8a4e2a", w: "#fff0c8", p: "#f2537e", s: "#ffffff", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  // 左上4分の1を描いて折り返す（桜色の和紙に白木の麻の葉）
  const q = [
    '....fffff',
    '...ffpppw',
    '...fwwppw',
    '..ffpwwpw',
    '..fppwpww',
    '.ffpwpwpw',
    '.fpwpppww',
    'ffwpppppw',
    'fwwwwwwww'
  ];
  const s = f * 2 - 8;
  for (let j = 0; j < 17; j++) for (let i = 0; i < 17; i++) {
    const c = q[j < 9 ? j : 16 - j][i < 9 ? i : 16 - i];
    if (c === '.') continue;
    let ink = c;
    if (c === 'f' && j >= 9 && i >= 4) ink = 'F';
    const d = i + j * 0.5 - s * 0.9;
    if (d >= 0 && d < 2.4) ink = c === 'w' ? 's' : c === 'p' ? '#ff9ab5' : '#e7a45c';
    px(3 + i, 3 + j, ink);
  }
  px(11, 11, 'f'); px(11, 10, 's');
  if (f >= 22 && f < 30) {
    dot(19, 4, 'p');
    if (f >= 24 && f < 28) { dot(18, 4, 'p'); dot(20, 4, 'p'); dot(19, 3, 'p'); dot(19, 5, 'p'); }
  }
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return deco_japanese_kumiko_coaster_panel_8bit;
},
function(){
const mat_raw_gum_arabic_tears_8bit = (() => {
  // 水彩絵の具を練る澄んだ琥珀色の樹液粒　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const P = { h: "#ffe27a", a: "#ffbd2e", A: "#e8861a", d: "#a85016", w: "#fffdf0", s: "#d9b98c", k: "#251728" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = P[c] || c;
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
  }
  // 重なりが分かるよう暗色の縁を付けた丸
  function blob(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
        if (g[y * S + x] && ((x - cx) / (rx + 0.9)) ** 2 + ((y - cy) / (ry + 0.9)) ** 2 <= 1) px(x, y, K);
    oval(cx, cy, rx, ry, c);
  }
  // 輪郭を付けない光や湯気
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), P[c] || c]);
  }

  function scene(f) {
  const tear = (cx, cy, rx, ry, tone) => {
    blob(cx, cy, rx, ry, tone ? 'A' : 'a');
    oval(cx - 0.7, cy - 0.7, rx - 1.2, ry - 1.2, tone ? 'a' : 'h');
    px(cx - rx * 0.45, cy - ry * 0.45, 'w');
    px(cx + rx * 0.4, cy + ry * 0.55, tone ? 'd' : 'A');
  };
  tear(11.5, 6.5, 3.2, 3, 0);
  tear(8, 11, 3.2, 3.2, 1);
  tear(15.5, 10.5, 3.3, 3.1, 0);
  tear(5.5, 16, 3.1, 3, 0);
  tear(17.5, 16, 3.1, 3.1, 1);
  tear(11.5, 13.5, 3.6, 3.5, 0);
  tear(9, 17.8, 2.8, 2.5, 1);
  tear(14.5, 17.8, 2.9, 2.6, 0);
  const pts = [[10, 5], [14, 9], [4, 14], [10, 12], [16, 17], [7, 9]];
  const i = Math.floor(f / 6), t = f % 6;
  const [x, y] = pts[i];
  px(x, y, 'w');
  if (t >= 1 && t <= 4) { px(x - 1, y, 'w'); px(x + 1, y, 'w'); px(x, y - 1, 'w'); px(x, y + 1, 'w'); }
  if (t === 2 || t === 3) { px(x - 2, y, 'h'); px(x + 2, y, 'h'); }
  const u = f % 18;
  if (u < 9) { dot(19, 5 - (u >> 2), 'A'); if (u > 2 && u < 7) { dot(18, 5 - (u >> 2), 'a'); dot(20, 5 - (u >> 2), 'a'); } }
  dot(3, 7 + ((f + 9) % 36 < 18 ? 0 : 1), 'a');
}

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mat_raw_gum_arabic_tears_8bit;
}
]);
