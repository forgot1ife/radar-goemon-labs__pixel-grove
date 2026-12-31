window.pixelBatch("8691-8bit",[
function(){
const inst_welsh_crwth_bowed_8bit = (() => {
  // 四角い木枠の中を弦が走る中世の弓琴クルース　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { b: "#c9762f", B: "#8a4324", l: "#f0a84c", d: "#3a1c24", g: "#fff0b8", e: "#5a2c22", r: "#b23a34", y: "#ffd23c", h: "#f4ead2", k: "#251728" };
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
  // 角丸の木枠
  rect(7, 3, 10, 1, 'l'); rect(6, 4, 12, 16, 'b'); rect(5, 5, 14, 14, 'b'); rect(7, 20, 10, 1, 'B');
  rect(5, 5, 1, 14, 'l'); rect(18, 5, 1, 14, 'B'); rect(7, 4, 9, 1, 'l');
  // 窓と指板
  rect(7, 6, 3, 7, 'd'); rect(14, 6, 3, 7, 'd');
  rect(10, 5, 4, 10, 'e');
  // 弦
  const shake = (f >> 1) % 2;
  for (let y = 5; y <= 18; y++) {
    const s = y > 7 && y < 13 && shake ? 1 : 0;
    px(10 + s, y, 'g'); px(13 - s, y, 'g');
  }
  rect(10, 4, 4, 1, 'h');
  // 響孔と緒止め
  rect(7, 17, 2, 2, 'd'); rect(15, 17, 2, 2, 'd');
  rect(10, 17, 4, 1, 'h'); rect(11, 18, 2, 2, 'd');
  // 往復する弓
  const x = Math.round(2 * Math.sin(f * Math.PI / 12));
  line(6 + x, 14, 17 + x, 14, 'r');
  line(6 + x, 15, 17 + x, 15, 'h');
  rect(5 + x, 13, 2, 3, 'B'); px(18 + x, 14, 'r');
  // 音符
  const note = (nx, t) => {
    if (t >= 16) return;
    const y = 10 - (t >> 2);
    dot(nx, y, 'y'); dot(nx, y - 1, 'y'); dot(nx, y - 2, 'y'); dot(nx - 1, y, 'y'); dot(nx + 1, y - 2, 'B');
  };
  note(3, f % 24); note(20, (f + 12) % 24);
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
return inst_welsh_crwth_bowed_8bit;
},
function(){
const tool_shoe_stretcher_wood_8bit = (() => {
  // 金属ネジで靴幅を広げる木製の靴伸ばし具　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { w: "#ffdfa4", t: "#e8b36a", T: "#b4763c", m: "#eef2fa", s: "#a6aec4", g: "#666c88", h: "#fff5d8", k: "#251728" };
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
  const open = f >= 8 && f < 26 ? (f >= 11 && f < 23 ? 2 : 1) : 0;
  const half = ['...www', '.wwwww', 'wwwwww', 'wwwwww', 'wwwwww', '.wwwww', '..wwww', '..wwww', '..wwww', '.wwwww', '.wwwww', '.wwwww', '..wwww'];
  // 中央のねじ棒
  rect(10, 6, 4, 11, 'k');
  rect(11, 3, 2, 15, 's');
  for (let y = 4; y <= 16; y++) if ((y + (f >= 6 && f < 26 ? f >> 1 : 0)) % 2 === 0) { px(11, y, 'm'); px(12, y, 'g'); }
  // 左右の木型
  [-1, 1].forEach(dir => {
    half.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '.') continue;
        const x = dir < 0 ? 5 - open + i : 18 + open - i;
        let c = i === 5 ? 'T' : dir < 0 ? (i < 3 ? 'w' : 't') : (i < 2 ? 't' : 'w');
        if (j < 2 && i < 5) c = 'h';
        px(x, 3 + j, c);
      }
    });
    const bx = dir < 0 ? 8 - open : 15 + open;
    px(bx, 6, 'g'); px(bx, 13, 'g'); px(bx, 5, 'm'); px(bx, 12, 'm');
    px(bx + dir, 9, 'T'); px(bx + dir, 10, 'T');
  });
  // 回る丸ハンドル
  rect(11, 16, 2, 2, 's');
  oval(11.5, 19, 4.6, 1.9, 's');
  rect(9, 19, 6, 1, 'g'); rect(11, 18, 2, 2, 'm');
  const a = (f >= 6 && f < 26 ? (f - 6) / 20 * Math.PI * 4 : 0) + 0.3;
  const kx = 11.5 + Math.cos(a) * 4, ky = 19 + Math.sin(a) * 1.2;
  rect(Math.round(kx - 0.5), Math.round(ky - 0.5), 2, 2, '#ff9a3c');
  if (open === 2) { dot(3, 8, 'T'); dot(3, 11, 'T'); dot(20, 8, 'T'); dot(20, 11, 'T'); }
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
return tool_shoe_stretcher_wood_8bit;
},
function(){
const bld_portuguese_windmill_sails_8bit = (() => {
  // 三角帆が八枚回る白い円筒形の南欧風車　12fps・16コマ
  const S = 24, N = 16;
  const K = "#251728";
  const P = { w: "#ffffff", s: "#b9c0da", r: "#f0573c", R: "#ab2c36", o: "#ffc94a", O: "#8a5228", b: "#2f8fe0", g: "#5cc24a", G: "#2e8a3c", k: "#251728" };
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
  // 重なりが分かるよう暗色の縁を付けた丸
  function blob(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++)
        if (g[y * S + x] && ((x - cx) / (rx + 0.9)) ** 2 + ((y - cy) / (ry + 0.9)) ** 2 <= 1) px(x, y, K);
    oval(cx, cy, rx, ry, c);
  }

  function scene(f) {
  // 円錐屋根と細身の白い塔
  for (let i = 0; i < 6; i++) { rect(11 - i, 2 + i, 2 + i * 2, 1, 'r'); px(12 + i, 2 + i, 'R'); }
  rect(8, 8, 8, 13, 'w'); rect(13, 8, 3, 13, 's');
  rect(8, 18, 8, 1, 'b'); rect(10, 19, 3, 2, 'b');
  rect(4, 20, 4, 1, 'g'); rect(16, 20, 4, 1, 'G');
  // 八枚の三角帆（外へ広がる形）と木腕
  const cx = 11.5, cy = 12.5, base = f / 16 * Math.PI / 4 + 0.12;
  const sail = new Map();
  for (let y = 2; y <= 19; y++) for (let x = 3; x <= 20; x++) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
    if (r < 3 || r > 6.9) continue;
    const q = ((Math.atan2(dy, dx) - base) / (Math.PI / 4) + 16) % 8;
    if (q % 1 < (r - 2.2) * 0.11) sail.set(y * 24 + x, '#fff6dc');
  }
  for (const key of sail.keys()) {
    const x = key % 24, y = Math.floor(key / 24);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => {
      const n = (y + v) * 24 + x + u;
      if (!sail.has(n) && g[n]) px(x + u, y + v, 'k');
    });
  }
  for (const [key, c] of sail) px(key % 24, Math.floor(key / 24), c);
  for (let i = 0; i < 8; i++) {
    const a = base + i * Math.PI / 4;
    line(cx, cy, cx + Math.cos(a) * 6.6, cy + Math.sin(a) * 6.6, 'O');
  }
  blob(11.5, 12.5, 1.6, 1.6, 'o');
  px(11, 12, 'w');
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
return bld_portuguese_windmill_sails_8bit;
},
function(){
const eq_sea_glass_buckler_8bit = (() => {
  // 淡い海色の硝子片を嵌めた潮風の手盾　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const P = { m: "#f0f4fc", s: "#b4bdd2", g: "#737b98", G: "#4a4e6c", e: "#24b58a", a: "#43c8f0", t: "#1f86b8", l: "#9be478", c: "#b4f4e2", w: "#ffffff", k: "#251728" };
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

  function scene(f) {
  const cols = ['e', 'a', 'c', 't', 'l', 'a', 'e', 'c'];
  const lit = Math.floor(f / 6);
  for (let y = 3; y <= 20; y++) for (let x = 3; x <= 20; x++) {
    const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy);
    if (r > 9.1) continue;
    if (r > 7.2) { px(x, y, dx + dy < -5 ? 'm' : dx + dy > 5 ? 'g' : 's'); continue; }
    const q = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1;
    const seg = Math.floor(q * 8);
    const outer = r > 4.6;
    const edge = outer ? (q * 8 % 1) * (Math.PI / 4) * r < 0.8 : false;
    if (edge || (r > 3.9 && r <= 4.7)) { px(x, y, 'G'); continue; }
    let c = outer ? cols[seg] : ['c', 'a', 'l', 'e'][Math.floor(q * 4)];
    if (outer && seg === lit) c = f % 6 >= 1 && f % 6 <= 4 ? 'w' : 'm';
    px(x, y, c);
  }
  // 流木の継ぎ目と中央金具
  [[8, 3], [20, 9], [15, 20], [3, 14]].forEach(([x, y]) => px(x, y, 'G'));
  blob(11.5, 11.5, 2.4, 2.4, 's');
  rect(10, 10, 2, 2, 'm'); px(10, 10, 'w'); px(13, 13, 'g'); px(12, 13, 'g'); px(13, 12, 'g');
  const a = lit * Math.PI / 4 + Math.PI / 8;
  const gx = Math.round(11.5 + Math.cos(a) * 6), gy = Math.round(11.5 + Math.sin(a) * 6);
  if (f % 6 >= 2 && f % 6 <= 3) { px(gx - 1, gy, 'w'); px(gx + 1, gy, 'w'); px(gx, gy - 1, 'w'); px(gx, gy + 1, 'w'); }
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
return eq_sea_glass_buckler_8bit;
},
function(){
const nat_prayer_plant_calathea_8bit = (() => {
  // ピンクの葉脈縞が美しいカラテアの葉株　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const P = { g: "#1f8a54", G: "#14603f", p: "#ff6fae", P: "#ffc0da", t: "#e8874a", T: "#b0542e", y: "#ffc27a", d: "#5a3428", k: "#251728" };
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
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function scene(f) {
  const close = pulse(f, 6, 20, 28, 44);
  const leaf = (open, shut, len, wid, c) => {
    const a = (open + (shut - open) * close) * Math.PI / 180;
    const ux = Math.cos(a), uy = -Math.sin(a);
    const bx = 11.5 + ux * 1.5, by = 15 + uy;
    const set = new Map();
    for (let y = 3; y <= 17; y++) for (let x = 4; x <= 19; x++) {
      const s = (x - bx) * ux + (y - by) * uy;
      const t = -(x - bx) * uy + (y - by) * ux;
      const h = s / len;
      if (h < 0 || h > 1) continue;
      const half = wid * Math.sin(Math.PI * Math.min(0.92, h * 0.85 + 0.1));
      if (Math.abs(t) > half) continue;
      let ink = c;
      if (Math.abs(t) < 0.55 && h < 0.85) ink = 'P';
      else if (Math.abs(t) < half - 0.7 && (Math.floor(s - Math.abs(t) * 0.9 + 20) % 4) === 0) ink = 'p';
      set.set(y * 24 + x, ink);
    }
    for (const key of set.keys()) {
      const x = key % 24, y = Math.floor(key / 24);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { if (!set.has((y + j) * 24 + x + i)) px(x + i, y + j, 'k'); });
    }
    for (const [key, ink] of set) px(key % 24, Math.floor(key / 24), ink);
  };
  leaf(122, 97, 11, 3.1, 'G');
  leaf(58, 83, 11, 3.1, 'G');
  leaf(176, 118, 6.8, 2.8, 'g');
  leaf(4, 62, 6.8, 2.8, 'g');
  // 素焼きの鉢
  rect(7, 16, 10, 2, 't'); rect(7, 16, 10, 1, 'y'); rect(8, 18, 8, 2, 't'); rect(9, 20, 6, 1, 'T');
  rect(14, 17, 3, 1, 'T'); rect(14, 18, 2, 2, 'T'); rect(8, 17, 1, 2, 'y');
  rect(8, 15, 8, 1, 'd');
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
return nat_prayer_plant_calathea_8bit;
},
function(){
const mon_pocket_watch_owl_8bit = (() => {
  // お腹が文字盤になった真鍮の懐中時計ミミズク　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { o: "#f2b63c", O: "#b97622", y: "#ffe488", w: "#fffdf2", s: "#d6d2e0", k: "#251728", r: "#e8503e", n: "#ff8c2e" };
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

  function scene(f) {
  const flap = Math.sin(f * Math.PI / 6);
  // 竜頭の輪
  rect(10, 2, 4, 1, 'y'); px(9, 3, 'o'); px(14, 3, 'O'); rect(11, 4, 2, 2, 'O');
  // 翼
  const wy = Math.round(flap * 2);
  [[-1, 4], [1, 19]].forEach(([d, x]) => {
    rect(x, 12, 1, 5, 'O');
    rect(x + d, 12 - wy, 1, 4, 'o'); px(x + d, 11 - wy, 'y'); px(x + d, 14 - wy, 'O');
  });
  // 羽角と丸い胴
  [[5, 5], [6, 5], [5, 4], [6, 6], [7, 6]].forEach(([x, y]) => px(x, y, 'O'));
  [[18, 5], [17, 5], [18, 4], [17, 6], [16, 6]].forEach(([x, y]) => px(x, y, 'O'));
  oval(11.5, 12.5, 7.4, 7.4, 'o');
  oval(10, 9, 4.5, 3, 'y');
  oval(11.5, 11, 5.8, 3.8, 'o');
  // 目
  const blink = f >= 20 && f < 22;
  [7, 13].forEach(x => {
    rect(x, 8, 4, 4, 'w'); px(x, 8, 'o'); px(x + 3, 8, 'o'); px(x, 11, 'o'); px(x + 3, 11, 'o');
    if (blink) rect(x, 10, 4, 1, 'k');
    else { rect(x + 1, 9, 2, 2, 'k'); px(x + 1, 9, 'w'); }
  });
  rect(11, 11, 2, 1, 'n'); px(11, 12, 'n');
  // お腹の文字盤
  oval(11.5, 16, 4.4, 4.2, 'O');
  oval(11.5, 16, 3.4, 3.2, 'w');
  px(11, 13, 'O'); px(15, 16, 'O'); px(8, 16, 'O'); px(11, 19, 'O');
  const a = Math.floor(f / 3) * Math.PI / 4 - Math.PI / 2;
  line(11, 16, 11 + Math.round(Math.cos(a) * 2.4), 16 + Math.round(Math.sin(a) * 2.4), 'r');
  line(11, 16, 13, 16, 'k'); px(11, 16, 'k');
  rect(8, 20, 2, 1, 'n'); rect(14, 20, 2, 1, 'n');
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
return mon_pocket_watch_owl_8bit;
},
function(){
const char_truffle_forager_8bit = (() => {
  // 籠と小さな鍬を持って森を歩くトリュフ採り　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { g: "#3fae4a", G: "#22713a", r: "#ee4b3c", s: "#ffd0a8", S: "#e99a78", h: "#8a4a26", b: "#b8743a", B: "#7a4626", c: "#fff0d0", y: "#f7c44c", Y: "#b97d24", t: "#4a3028", m: "#dfe4f0", M: "#8b92aa", k: "#251728", a: "#d9a23c" };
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
  const u = f % 24;
  const lift = u < 8 ? 0 : u < 14 ? Math.min(3, u - 7) : u < 17 ? 0 : 0;
  const bob = (u >= 8 && u < 14) ? 0 : (u >= 14 && u < 17) ? 1 : 0;
  // 帽子と羽根
  const y = bob;
  rect(9, 2 + y, 6, 1, 'g'); rect(8, 3 + y, 8, 2, 'g'); rect(8, 5 + y, 8, 1, 'y'); rect(6, 6 + y, 12, 1, 'G');
  px(16, 2 + y, 'r'); px(16, 3 + y, 'r'); px(17, 1 + y + 1, 'r'); px(15, 4 + y, 'r');
  // 顔
  rect(8, 7 + y, 8, 5, 's'); rect(7, 7 + y, 1, 4, 'h'); rect(16, 7 + y, 1, 4, 'h'); rect(8, 7 + y, 8, 1, 'h');
  px(9, 8 + y, 'h');
  rect(10, 9 + y, 1, 1, 'k'); rect(14, 9 + y, 1, 1, 'k'); px(9, 10 + y, '#ff8a80'); px(15, 10 + y, '#ff8a80'); rect(12, 11 + y, 1, 1, 'r');
  // 胴とベスト
  rect(8, 12 + y, 8, 5 - y, 'b'); rect(11, 12 + y, 2, 4 - y, 'c'); rect(8, 16, 8, 1, 't'); px(11, 16, 'y'); px(12, 16, 'y');
  px(8, 13 + y, 'B'); px(15, 13 + y, 'B');
  rect(9, 17, 2, 2, 'B'); rect(13, 17, 2, 2, 'B'); rect(8, 19, 3, 2, 't'); rect(13, 19, 3, 2, 't');
  // 籐籠とトリュフ
  px(4, 13, 'a'); rect(5, 12, 2, 1, 'a'); px(7, 13, 'a'); px(7, 14 + y, 's');
  const peek = (u >= 14 && u < 20) ? 1 : 0;
  rect(4, 14 - peek, 2, 2 + peek, 't'); rect(6, 15, 2, 1, 't');
  px(4, 14 - peek, 'B'); px(6, 15, 'B');
  rect(3, 16, 6, 1, 'y'); rect(3, 17, 6, 1, 'Y'); rect(4, 18, 4, 1, 'y'); rect(4, 19, 4, 1, 'Y');
  px(4, 17, 'y'); px(6, 17, 'y'); px(5, 18, 'Y'); rect(8, 16, 1, 3, 'k');
  if (u < 12) { dot(5, 10 - (u >> 2), 'a'); dot(4, 8 - (u >> 3), 'y'); }
  // 掘り具
  const ty = 16 - lift * 2;
  line(16, 13 + y, 17, ty - 2, 'b'); px(17, ty - 2, 's'); px(18, ty - 2, 's');
  line(18, ty - 4, 18, ty + 1, 'h');
  rect(17, ty + 2, 3, 2, 'm'); rect(17, ty + 3, 2, 1, 'M'); px(20, ty + 2, 'M');
  rect(16, 20, 5, 1, 'G'); px(16, 19, 'g'); px(20, 19, 'g');
  if (u >= 14 && u < 18) { dot(16, 17, 'B'); dot(21, 17, 'B'); }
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
return char_truffle_forager_8bit;
},
function(){
const daily_silicone_lid_flower_8bit = (() => {
  // 鍋へぴたりと吸いつく花形のシリコン落し蓋　12fps・24コマ
  const S = 24, N = 24;
  const K = "#251728";
  const P = { r: "#ff5a36", R: "#c22c24", l: "#ff9466", y: "#ffd24a", p: "#ffd0c0", d: "#7a1a22", m: "#eef1f8", s: "#b0b8ce", g: "#6c738f", w: "#ffffff", v: "#a9a2c0", k: "#251728" };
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
  // 鍋
  rect(4, 16, 16, 3, 's'); rect(5, 19, 14, 1, 's'); rect(6, 20, 12, 1, 'g');
  rect(5, 16, 2, 3, 'm'); rect(16, 16, 4, 3, 'g');
  rect(3, 16, 1, 2, 'g'); rect(20, 16, 1, 2, 'g');
  // シリコン蓋
  oval(11.5, 14, 9, 4, 'R');
  oval(11.5, 12.8, 9, 3.8, 'r');
  oval(8.5, 11.5, 4, 1.8, 'l');
  oval(10, 12, 5, 2, 'r');
  px(5, 11, 'p'); px(6, 10, 'p'); px(7, 10, 'p');
  // 蒸気穴
  [[5, 13], [8, 15], [15, 15], [18, 13], [17, 11]].forEach(([x, y]) => px(x, y, 'd'));
  // 花びらつまみ
  const pop = (f % 12 < 3) ? 1 : 0;
  const fy = 9 - pop;
  const flower = ['..pp.pp..', '.pppppp..', 'pp.yy.pp.', 'pppyyyppp', '.pppyppp.', '..pp.pp..'];
  const petals = ['...ppp...', '.ppppppp.', 'pppyyyppp', 'pppyyyppp', '.pp.p.pp.', '.pp...pp.'];
  petals.forEach((row, j) => { for (let i = 0; i < 9; i++) if (row[i] !== '.') {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { if (g[(fy + j + v) * S + 7 + i + u]) px(7 + i + u, fy + j + v, 'd'); });
  } });
  petals.forEach((row, j) => { for (let i = 0; i < 9; i++) if (row[i] !== '.') px(7 + i, fy + j, row[i]); });
  px(10, fy + 2, 'w'); px(8, fy + 2, 'w'); px(11, fy + 1, 'w');
  // ぽこぽこ湯気
  [[5, 0], [18, 12]].forEach(([x, off]) => {
    for (let n = 0; n < 2; n++) {
      const t = (f + off + n * 12) % 24;
      const y = 9 - Math.floor(t / 3.5);
      const dx = Math.round(Math.sin(t / 3));
      const big = t >= 6 && t < 17;
      dot(x + dx, y, big ? 'w' : 'v');
      if (big) { dot(x + dx + 1, y, 'w'); dot(x + dx, y - 1, 'w'); dot(x + dx + 1, y - 1, 'v'); dot(x + dx - 1, y, 'v'); dot(x + dx, y + 1, 'v'); dot(x + dx + 1, y + 1, 'v'); dot(x + dx, y - 2, 'v'); }
    }
  });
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
return daily_silicone_lid_flower_8bit;
},
function(){
const fx_crimson_petal_shield_8bit = (() => {
  // 深紅の薔薇花弁が球状に守る防御オーラ　12fps・32コマ
  const S = 24, N = 32;
  const K = "#251728";
  const P = { r: "#e8244c", R: "#96103c", d: "#c01c50", l: "#ff6a80", p: "#ffc2d4", q: "#ffe6ee", m: "#ff92b4", w: "#ffffff", k: "#251728" };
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
  const a0 = f / 32 * Math.PI * 2;
  const pulseR = 6.8 + 0.6 * Math.sin(a0 * 2);
  const petals = [];
  for (let i = 0; i < 6; i++) {
    const a = a0 + i * Math.PI / 3;
    const tilt = i % 2 ? 0.45 : -0.45;
    const ex = Math.cos(a) * 7.6, ez = Math.sin(a);
    const x = 11.5 + ex * Math.cos(tilt) - ez * 3 * Math.sin(tilt);
    const y = 11.5 + ex * Math.sin(tilt) + ez * 3 * Math.cos(tilt);
    petals.push({ x, y, z: ez, i });
  }
  const petal = p => {
    const x = Math.round(p.x - 0.5), y = Math.round(p.y - 0.5);
    const front = p.z >= 0;
    const shape = (p.i + (f >> 2)) % 2 ? [[0, -1], [-1, 0], [0, 0], [1, 0]] : [[-1, 0], [0, 0], [1, 0], [0, 1]];
    shape.forEach(([i, j]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => { if (g[(y + j + v) * S + x + i + u]) px(x + i + u, y + j + v, 'R'); }));
    shape.forEach(([i, j]) => px(x + i, y + j, front ? 'r' : 'd'));
    if (front) { px(x - 1, y, 'l'); }
  };
  // 薄紅の光球
  oval(11.5, 11.5, pulseR, pulseR, 'm');
  oval(11.5, 11.5, pulseR - 1, pulseR - 1, 'p');
  oval(11, 11, pulseR - 2.6, pulseR - 2.6, 'q');
  px(8, 7, 'w'); px(9, 7, 'w'); px(7, 8, 'w'); px(7, 9, 'w');
  petals.filter(p => p.z < 0).forEach(petal);
  // 中心の薔薇
  blob(11.5, 11.5, 2.4, 2.4, 'r');
  [[11, 10], [12, 10], [13, 11], [12, 13], [11, 13], [10, 12], [11, 12]].forEach(([x, y]) => px(x, y, 'R'));
  px(11, 11, 'l'); px(12, 11, 'l'); px(10, 9, 'l'); px(9, 10, 'l');
  petals.filter(p => p.z >= 0).sort((a, b) => a.z - b.z).forEach(petal);
  for (let i = 0; i < 3; i++) {
    const a = -a0 + i * Math.PI * 2 / 3;
    dot(11.5 + Math.cos(a) * 9, 11.5 + Math.sin(a) * 9, 'l');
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
return fx_crimson_petal_shield_8bit;
},
function(){
const gui_talent_branch_node_8bit = (() => {
  // 光線が伸びて枝分かれ解放する技能盤UI　12fps・36コマ
  const S = 24, N = 36;
  const K = "#251728";
  const P = { o: "#ffc93a", O: "#b5761c", y: "#fff08a", n: "#232c66", s: "#5a66b0", b: "#4fd2ff", B: "#2a68d0", g: "#6a7296", w: "#ffffff", k: "#251728" };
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
  // 金縁の丸枠
  oval(11.5, 11.5, 9.2, 9.2, 'O');
  oval(11, 11, 8.6, 8.6, 'o');
  oval(11.5, 11.5, 7.7, 7.7, 'n');
  [[6, 7], [17, 8], [11, 18], [16, 6]].forEach(([x, y], i) => px(x, y, (Math.floor(f / 6) + i) % 3 ? 's' : 'w'));
  // 中央の星から左右下へ伸びる光線
  const on = f >= 14 && f < 30;
  const d = f >= 4 && f < 14 ? (f - 4) / 9 : -1;
  [-1, 1].forEach(dir => {
    const x0 = dir < 0 ? 10 : 13, x1 = dir < 0 ? 7 : 16;
    line(x0, 10, x1, 15, on ? 'y' : 'O');
    line(x0, 11, x1, 16, on ? 'o' : 'O');
    if (d >= 0) {
      const x = Math.round(x0 + (x1 - x0) * d), y = Math.round(10 + 5 * d);
      line(x0, 10, x, y, 'o');
      rect(x, y, 1, 2, 'w'); px(x - dir, y, 'y');
    }
  });
  // 左右の青い菱形ノード
  [6, 16].forEach(x => {
    [[0, 2], [-1, 4], [-2, 6], [-1, 4], [0, 2]].forEach(([o, w], j) => rect(x + o, 14 + j, w, 1, on ? 'b' : 'B'));
    px(x, 15, on ? 'w' : 'b'); px(x - 1, 16, on ? 'w' : 'b');
    px(x + 1, 17, 'B'); px(x + 2, 16, 'B');
    if (on && f < 20) { dot(x, 13, 'b'); dot(x + 1, 13, 'b'); dot(x, 19, 'b'); dot(x + 1, 19, 'b'); }
  });
  // 金星
  const star = ['..yy..', '..yy..', 'yyyyyy', '.yyyy.', '.yyyy.', 'oo..oo'];
  star.forEach((row, j) => { for (let i = 0; i < 6; i++) if (row[i] !== '.') {
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([u, v]) => px(9 + i + u, 5 + j + v, 'k'));
  } });
  star.forEach((row, j) => { for (let i = 0; i < 6; i++) if (row[i] !== '.') px(9 + i, 5 + j, row[i]); });
  px(11, 7, 'w'); px(11, 8, 'w');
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
return gui_talent_branch_node_8bit;
}
]);
