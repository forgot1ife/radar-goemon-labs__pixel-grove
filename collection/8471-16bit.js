window.pixelBatch("8471-16bit",[
function(){
const animal_superb_fairywren_16bit = (() => {
  // 瑠璃色の頭羽が輝く極小の青い小鳥　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const K = "#251728", W = "#ffffff", cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = col(c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4);
    });
  }
  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(fn, edge = K) {
    const prev = cur, t = new Uint32Array(S * S);
    cur = t; fn(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let i = S; i < S * S - S; i++) {
      if (t[i]) prev[i] = t[i];
      else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
    }
  }
  function outline() {
    const src = main.slice(), e = col(K);
    for (let i = S; i < S * S - S; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) main[i] = e;
    }
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][k], c, edge);
  }

  function scene(f, t) {
  const hop = Math.round(Math.max(0, Math.sin(t * 2)) * 3);
  const flick = Math.sin(t * 4) * 0.14;
  const BLUE = ["#0c1a6a", "#1c36b0", "#2a62e8", "#3c94ff", "#74c8ff", "#c8f0ff"];
  const DARK = ["#07081c", "#10123a", "#1c2058", "#303878"];
  const BROWN = ["#4a2c28", "#6e4838", "#96684c", "#bc9068"];
  const y = -hop;
  // 枝
  part(() => cap(7, 59, 60, 56, 2.6, 1.8, ["#4a2814", "#70401e", "#985c2c", "#c08040"]));
  part(() => cap(46, 56, 54, 61, 1.4, 1, ["#4a2814", "#70401e", "#985c2c"]));
  part(() => ell(56, 61, 3.6, 2, ["#1c6a34", "#2c9a40", "#8ae060"], 0.5));
  part(() => ell(11, 54, 4, 2.2, ["#1c6a34", "#2c9a40", "#8ae060"], -0.6));
  // ぴんと立てた長い尾
  const a = -1.08 + flick;
  const bx = 40, by = 40 + y;
  const tx = bx + Math.cos(a) * 31, ty = by + Math.sin(a) * 31;
  part(() => { cap(bx, by, bx + Math.cos(a) * 18, by + Math.sin(a) * 18, 3.6, 3.2, BLUE); cap(bx + Math.cos(a) * 16, by + Math.sin(a) * 16, tx, ty, 3.2, 2, BLUE); });
  line(bx + 2, by - 3, tx - 1, ty + 2, "#0c1a6a");
  line(bx - 1, by - 5, tx - 3, ty + 4, "#74c8ff");
  px(tx, ty - 1, "#c8f0ff");
  // 脚
  for (const x of [27, 35]) { line(x, 49 + y, x, 56, "#3a2418", 2); line(x - 3, 57, x + 3, 57, "#70401e"); }
  // 体
  part(() => ell(32, 42 + y, 13, 10.5, ["#8890b0", "#b8c0dc", "#dce4f4", "#f8faff", "#ffffff"]));
  part(() => ell(37, 39 + y, 10, 7, BROWN, 0.25));
  line(34, 40 + y, 45, 43 + y, "#4a2c28"); line(33, 43 + y, 43, 46 + y, "#4a2c28"); line(36, 36 + y, 44, 38 + y, "#d8b08c");
  part(() => ell(40, 36 + y, 6, 3.5, BLUE.slice(0, 4), 0.3));
  // 喉の深い黒
  part(() => ell(23, 37 + y, 9, 8, DARK), null);
  // 頭
  part(() => ell(24, 26 + y, 13, 11.5, BLUE));
  part(() => ell(20, 36 + y, 7, 4.5, DARK), null);
  // 頬の明るい瑠璃と黒い過眼線
  ell(28, 30 + y, 6, 3.6, ["#3c94ff", "#74c8ff", "#a8e4ff"], 0.2);
  cap(12, 28 + y, 19, 26 + y, 1.4, 1.4, "#07081c"); cap(20, 25 + y, 34, 22 + y, 1.6, 0.8, "#07081c");
  for (const [x, yy] of [[20, 17], [24, 16], [28, 17], [22, 19], [30, 19]]) { px(x, yy + y, "#c8f0ff"); px(x + 1, yy + y, "#74c8ff"); }
  part(() => poly([[23, 16 + y], [28, 11 + y], [28, 17 + y]], BLUE.slice(2, 5)));
  // 目とくちばし
  const shut = f >= 30 && f < 33;
  if (shut) line(16, 27 + y, 20, 27 + y, "#8890d0");
  else { ell(18, 25.5 + y, 3.4, 3.4, "#a8e4ff"); rect(17, 23 + y, 3, 6, "#07081c"); rect(16, 24 + y, 5, 4, "#07081c"); rect(17, 24 + y, 2, 2, W); px(19, 27 + y, "#74c8ff"); }
  part(() => poly([[12, 28 + y], [6, 31 + y], [12, 32 + y]], ["#14121c", "#2c2a3c", "#5a5870"]));
  px(10, 29 + y, "#8a88a8");
  px(22, 32 + y, "#ff8fa8"); px(23, 32 + y, "#ff8fa8");
  outline();
  // さえずりの音符
  if (f % 24 < 14) {
    const k = f % 24;
    const nx = 10 + (k > 6 ? 1 : 0), ny = 18 - Math.floor(k / 3);
    part(() => { rect(nx, ny + 4, 3, 2, "#ffd23f"); rect(nx + 2, ny, 1, 5, "#ffd23f"); rect(nx + 3, ny, 2, 2, "#ffd23f"); });
  }
  twinkle(f, 20, 34, 9, "#c8f0ff");
  twinkle(f, 40, 56, 46, "#ffe45c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_superb_fairywren_16bit;
},
function(){
const food_greek_loukoumades_16bit = (() => {
  // 蜂蜜と胡桃が輝く黄金の丸揚げ菓子　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const K = "#251728", W = "#ffffff", cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = col(c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      for (let p = 0; p < w; p++) for (let q = 0; q < w; q++) px(x + p, y + q, c);
    }
  }
  function part(fn, edge = K) {
    const prev = cur, t = new Uint32Array(S * S);
    cur = t; fn(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let i = S; i < S * S - S; i++) {
      if (t[i]) prev[i] = t[i];
      else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
    }
  }
  function outline() {
    const src = main.slice(), e = col(K);
    for (let i = S; i < S * S - S; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) main[i] = e;
    }
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][k], c, edge);
  }

  function scene(f, t) {
  const DOUGH = ["#7a3408", "#a85410", "#d07818", "#eca02c", "#ffc450", "#ffe690"];
  part(() => ell(34, 49, 28, 12, ["#8d97b5", "#c3ccdf", "#e4eaf6", "#ffffff"]));
  part(() => ell(34, 47, 27, 11, ["#14286a", "#1f48a8", "#2f74dc", "#56a6f8"]), "#14286a");
  part(() => ell(34, 47, 22, 8.5, ["#c3ccdf", "#e4eaf6", "#f8faff", "#ffffff"]), "#14286a");
  for (let i = 0; i < 18; i++) {
    const a = i * Math.PI / 9;
    const x = Math.round(34 + Math.cos(a) * 24.5), y = Math.round(47 + Math.sin(a) * 9.8);
    px(x, y, W); px(x + 1, y, "#a8dcff");
  }
  ell(34, 51, 17, 4, "#c88a2c");
  const balls = [[24, 40], [44, 40], [34, 35], [19, 47], [34, 48], [49, 47]];
  const order = [[26, 37], [42, 37], [34, 27], [19, 46], [49, 46], [34, 47]];
  order.forEach(([x, y], i) => {
    part(() => ell(x, y, 7.6, 7.2, DOUGH), "#3a1402");
    arc(x, y, 5.6, 5.2, 0.4, 2.2, "#a85410"); arc(x, y, 5, 4.6, 3.6, 4.5, "#fff0b0");
    for (let k = 0; k < 6; k++) px(x - 4 + (k * 5 + i) % 10, y - 1 + (k * 3 + i) % 7, k % 2 ? "#a85410" : "#ffd870");
  });
  // とろける蜂蜜
  const honey = (pts) => {
    part(() => path(pts, "#e88c08", 2), "#8a4404");
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "#ffc21c");
  };
  part(() => ell(34, 22, 5.5, 2.4, ["#e88c08", "#ffc21c", "#ffe870"]), "#8a4404");
  honey([[31, 22], [30, 26], [30, 29]]);
  honey([[37, 22], [39, 26], [39, 31], [42, 33], [45, 37]]);
  honey([[24, 33], [21, 37], [20, 41]]);
  honey([[33, 42], [34, 46], [34, 50]]);
  // 蜂蜜のつや
  const shine = [[33, 21], [30, 24], [30, 28], [38, 24], [39, 30], [44, 35], [23, 34], [20, 39], [34, 44], [34, 49]];
  shine.forEach(([x, y], i) => { if ((f + i * 5) % 24 < 7) { px(x, y, W); px(x, y + 1, "#fff6b0"); } });
  // 砕き胡桃
  for (const [x, y] of [[33, 20], [39, 27], [23, 35], [44, 36], [17, 45], [37, 47], [50, 45]]) {
    part(() => { rect(x, y, 3, 2, "#b88450"); px(x, y, "#f4d8a0"); px(x + 2, y + 1, "#70401e"); px(x + 1, y - 1, "#d8a868"); }, "#4a2814");
  }
  part(() => ell(14, 54, 3, 1.6, ["#1c6a34", "#2c9a40", "#8ae060"], 0.4));
  outline();
  // 立ち昇る湯気
  for (const [x, base, s] of [[24, 27, 0], [35, 17, 2], [47, 28, 4]]) {
    const rise = f % 24;
    part(() => {
      for (let k = 0; k < 13; k++) {
        if ((k - Math.floor(rise / 2) + s * 3 + 24) % 12 >= 8) continue;
        rect(Math.round(x + Math.sin(k * 0.55 - t * 2 + s) * 2), base - k, 2, 1, "#ffffff");
      }
    }, "#b8a8c8");
  }
  twinkle(f, 8, 56, 27, "#ffe45c");
  twinkle(f, 30, 11, 34, "#ffe45c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_greek_loukoumades_16bit;
},
function(){
const saw_sharpening_taper_file_16bit = (() => {
  // のこぎりの歯を目立てする三角ヤスリ　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const K = "#251728", W = "#ffffff", cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = col(c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4);
    });
  }
  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(fn, edge = K) {
    const prev = cur, t = new Uint32Array(S * S);
    cur = t; fn(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let i = S; i < S * S - S; i++) {
      if (t[i]) prev[i] = t[i];
      else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
    }
  }
  function outline() {
    const src = main.slice(), e = col(K);
    for (let i = S; i < S * S - S; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) main[i] = e;
    }
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][k], c, edge);
  }

  function scene(f, t) {
  const STEEL = ["#3c4464", "#5b6482", "#8d97b5", "#c3ccdf", "#eef2fb", "#ffffff"];
  // のこぎりの刃
  part(() => {
    for (let i = 0; i < 6; i++) {
      const x = 7 + i * 9;
      poly([[x, 49], [x + 7, 41], [x + 9, 49]], STEEL.slice(2));
    }
    poly([[7, 48], [61, 48], [61, 58], [7, 58]], STEEL.slice(1, 4));
  });
  for (let i = 0; i < 6; i++) line(7 + i * 9, 48, 14 + i * 9, 41, W);
  line(9, 52, 58, 52, "#c3ccdf");
  for (const x of [16, 30, 44]) { line(x, 57, x + 5, 53, "#8d97b5"); }
  // 木の万力
  part(() => poly([[5, 54], [63, 54], [62, 62], [6, 62]], ["#5a2f16", "#8a5128", "#b4743a", "#d69a55"]));
  line(8, 56, 60, 56, "#d69a55"); line(12, 59, 26, 59, "#5a2f16"); line(36, 60, 52, 60, "#5a2f16");
  for (const x of [11, 57]) part(() => ell(x, 58, 2, 2, STEEL), "#3c4464");
  // 三角ヤスリ（斜めに往復）
  const s = Math.sin(t * 2) * 4;
  const ux = 0.857, uy = -0.515, nx = 0.515, ny = 0.857;
  const at = (d, o) => [13 + (d + s) * ux + o * nx, 41 + (d + s) * uy + o * ny];
  part(() => poly([at(20, -4), at(51, -1.4), at(53, 0), at(51, 1.4), at(20, 4.5)], STEEL.slice(1)));
  part(() => poly([at(20, 0.5), at(52, 0), at(51, 1.4), at(20, 4.5)], ["#4a5270", "#6d7694", "#8d97b5"]), null);
  const a = at(21, 0), b = at(52, 0);
  line(a[0], a[1], b[0], b[1], W);
  for (let d = 23; d < 49; d += 3) {
    const w = 3.6 - (d - 20) * 0.08;
    const p = at(d, -w), q = at(d + 2, -0.8), r = at(d + 2, 1.2), e = at(d, w);
    line(p[0], p[1], q[0], q[1], "#5b6482");
    line(r[0], r[1], e[0], e[1], "#c3ccdf");
  }
  // 金の口金と赤い柄
  part(() => { const p = at(17, 0), q = at(21, 0); cap(p[0], p[1], q[0], q[1], 4, 4, ["#8a5a08", "#c88a0c", "#f2b81c", "#ffd94a", "#fff2a0"]); });
  part(() => {
    const p = at(3, 0), q = at(15, 0);
    cap(p[0], p[1], q[0], q[1], 5.6, 4.4, ["#6a0c20", "#a8182c", "#dc3038", "#ff5c54", "#ffa890"]);
  });
  for (const d of [6, 10]) { const p = at(d, -4), q = at(d, 4); line(p[0], p[1], q[0], q[1], "#7c1028"); }
  const g = at(8, -3); px(g[0], g[1], "#ffd8cc"); px(g[0] + 1, g[1], "#ffd8cc");
  const h = at(2, 0); part(() => ell(h[0], h[1], 1.4, 1.4, "#6a0c20"), "#ff5c54");
  outline();
  // 銀の研ぎ粉
  const c = Math.cos(t * 2);
  for (let i = 0; i < 9; i++) {
    const k = (f * 1 + i * 5) % 16;
    const x = 39 + (i % 2 ? 1 : -1) * (2 + k * 0.5 + i % 3) + (c > 0 ? 3 : -3), y = 35 + k * 0.5 + (i % 3) * 2;
    if (k < 11) { px(x, y, i % 3 ? "#eef2fb" : "#ffe45c"); px(x, y + 1, "#8d97b5"); }
  }
  twinkle(f, 2, 45, 34, "#c3ccdf");
  twinkle(f, 16, 18, 14, "#ffe45c");
  twinkle(f, 28, 30, 22, "#c3ccdf");
  twinkle(f, 40, 56, 34, "#ffe45c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return saw_sharpening_taper_file_16bit;
},
function(){
const char_soap_wire_cutter_16bit = (() => {
  // 香り石鹸の塊を弦で切る手作り石鹸職人　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const K = "#251728", W = "#ffffff", cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = col(c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4);
    });
  }
  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      return tone(r, ((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(fn, edge = K) {
    const prev = cur, t = new Uint32Array(S * S);
    cur = t; fn(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let i = S; i < S * S - S; i++) {
      if (t[i]) prev[i] = t[i];
      else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
    }
  }
  function outline() {
    const src = main.slice(), e = col(K);
    for (let i = S; i < S * S - S; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) main[i] = e;
    }
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][k], c, edge);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function scene(f, t) {
  const SKIN = ["#c87868", "#e8a088", "#ffc4a8", "#ffe0cc"];
  const APRON = ["#c8a878", "#e4cca0", "#f8e8c4", "#fff8e4"];
  const SOAP = ["#6a4a9c", "#8c68c0", "#ae8ce0", "#d0b4f8", "#eee0ff"];
  const press = f < 6 ? 0 : f < 22 ? (f - 6) / 16 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
  const bob = f % 24 < 12 ? 0 : 1;
  const wy = Math.round(36 + press * 14);
  // 後ろ髪と体
  part(() => ell(34, 9 + bob, 5, 4, ["#4a2418", "#6e3820", "#985430", "#c07848"]));
  part(() => ell(34, 18 + bob, 13, 11, ["#4a2418", "#6e3820", "#985430", "#c07848"]));
  part(() => poly([[25, 28], [43, 28], [50, 35], [52, 48], [16, 48], [18, 35]], ["#1c5a54", "#2a827a", "#3caa9c", "#70d0bc"]));
  part(() => poly([[27, 31], [41, 31], [44, 48], [24, 48]], APRON));
  line(28, 31, 30, 27, "#c8a878"); line(40, 31, 38, 27, "#c8a878");
  // 顔
  part(() => ell(34, 20 + bob, 10, 9, SKIN));
  part(() => {
    poly([[23, 19 + bob], [25, 11 + bob], [32, 8 + bob], [41, 10 + bob], [45, 19 + bob], [40, 16 + bob], [36, 13 + bob], [31, 17 + bob], [26, 17 + bob]], ["#4a2418", "#6e3820", "#985430", "#c07848", "#e0a068"]);
  }, "#3a1a10");
  part(() => rect(27, 11 + bob, 15, 2, "#f8e8c4"), "#8a6848");
  px(40, 11 + bob, "#ae8ce0"); px(41, 11 + bob, "#ae8ce0");
  const happy = f >= 24 && f < 40;
  if (happy) { for (const x of [29, 37]) { px(x, 21 + bob, K); px(x + 1, 20 + bob, K); px(x + 2, 21 + bob, K); } }
  else { eye(29, 19 + bob, f >= 44 && f < 46); eye(37, 19 + bob, f >= 44 && f < 46); }
  px(27, 24 + bob, "#ff8fa8"); px(28, 24 + bob, "#ff8fa8"); px(40, 24 + bob, "#ff8fa8"); px(41, 24 + bob, "#ff8fa8");
  rect(32, 24 + bob, 5, 1, "#8c2448"); rect(33, 25 + bob, 3, happy ? 2 : 1, "#d85a78");
  // 作業台
  part(() => poly([[9, 47], [59, 47], [62, 54], [6, 54]], ["#8a5128", "#b4743a", "#d69a55", "#ecbd79"]));
  part(() => poly([[7, 55], [61, 55], [60, 62], [8, 62]], ["#4a2814", "#70401e", "#985c2c"]));
  // 石鹸の塊（大理石模様）
  const cut = press >= 0.95 || (f >= 22 && f < 40);
  function block(x0, x1, dx) {
    part(() => {
      poly([[x0 + dx, 40], [x1 + dx, 40], [x1 + dx, 52], [x0 + dx, 52]], SOAP.slice(1, 4));
      poly([[x0 + dx, 40], [x0 + 3 + dx, 37], [x1 + 3 + dx, 37], [x1 + dx, 40]], SOAP.slice(3));
    }, "#3a2460");
    for (let x = x0; x < x1; x++) {
      const a = 44 + Math.round(Math.sin(x * 0.45) * 2.2), b = 49 + Math.round(Math.sin(x * 0.3 + 2) * 1.8);
      px(x + dx, a, "#f4eaff"); px(x + dx, a + 1, "#d0b4f8"); px(x + dx, b, "#6a4a9c");
    }
    line(x0 + 1 + dx, 41, x1 - 1 + dx, 41, "#eee0ff");
  }
  const slide = f < 22 ? 0 : f < 28 ? (f - 22) / 2 : f < 40 ? 3 : (48 - f) * 3 / 8;
  block(19, 38, 0);
  block(38, 47, Math.round(slide));
  // 弦カッター
  part(() => {
    line(14, wy - 6, 14, wy, "#985c2c", 2); line(53, wy - 6, 53, wy, "#985c2c", 2);
    line(14, wy - 6, 54, wy - 6, "#d69a55", 2);
  }, "#3a1a10");
  for (let x = 16; x < 53; x++) {
    const behind = cut && wy > 40 && x >= 19 && x <= 50;
    if (!behind) px(x, wy, x % 5 === f % 5 ? "#ffffff" : "#8d97b5");
  }
  // 腕と手
  part(() => { cap(20, 34, 14, wy - 3, 3, 2.4, ["#1c5a54", "#2a827a", "#3caa9c", "#70d0bc"]); cap(48, 34, 54, wy - 3, 3, 2.4, ["#1c5a54", "#2a827a", "#3caa9c", "#70d0bc"]); });
  part(() => { ell(14, wy - 2, 3.4, 3, SKIN); ell(54, wy - 2, 3.4, 3, SKIN); });
  // 台の小物
  part(() => ell(12, 51, 3.5, 2.5, SOAP), "#3a2460");
  part(() => { cap(56, 52, 57, 46, 0.6, 0.6, ["#2c8a44", "#4fb852"]); ell(57, 45, 2, 3, SOAP); });
  outline();
  // 香り粒
  if (press > 0.3 || f >= 30) {
    for (let i = 0; i < 6; i++) {
      const k = (f + i * 7) % 20;
      const x = [10, 22, 58, 56, 8, 46][i] + Math.sin(k * 0.4 + i) * 2, y = 42 - k * 1.2 - (i % 3) * 2;
      if (k < 16) part(() => { px(x, y, "#eee0ff"); px(x + 1, y, "#d0b4f8"); px(x, y + 1, "#d0b4f8"); px(x + 1, y + 1, "#ae8ce0"); }, "#6a4a9c");
    }
  }
  twinkle(f, 24, 56, 17, "#d0b4f8", "#3a2460");
  twinkle(f, 34, 11, 14, "#ffe45c");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_soap_wire_cutter_16bit;
},
function(){
const ui_photo_pose_frame_16bit = (() => {
  // 撮影演出の枠と星が光るフォトUI　12fps・48コマ
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(S * S);
  const K = "#251728", W = "#ffffff", cache = {};
  let cur = main;

  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) cur[y * S + x] = col(c);
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[Math.max(0, Math.min(r.length - 1, Math.floor(k * r.length)))];
  }
  function ell(cx, cy, rx, ry, r, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return null;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
      return tone(r, (l + 0.4) / 1.4);
    });
  }
  function poly(p, r) {
    let a = 99, b = 99, c = -99, d = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      return tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
    }
  }
  function part(fn, edge = K) {
    const prev = cur, t = new Uint32Array(S * S);
    cur = t; fn(); cur = prev;
    const e = edge ? col(edge) : 0;
    for (let i = S; i < S * S - S; i++) {
      if (t[i]) prev[i] = t[i];
      else if (e && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = e;
    }
  }
  function outline() {
    const src = main.slice(), e = col(K);
    for (let i = S; i < S * S - S; i++) {
      if (!src[i] && (src[i - 1] || src[i + 1] || src[i - S] || src[i + S])) main[i] = e;
    }
  }
  function spark(x, y, r, c = "#ffe45c", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      px(x, y, W);
      if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); px(x + 1, y + 1, c); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W); }
    }, edge);
  }
  function twinkle(f, at, x, y, c, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, [1, 1, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1][k], c, edge);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }

  function scene(f, t) {
  const k = f < 16 ? 0 : f < 22 ? (f - 16) / 6 : f < 28 ? 1 : f < 36 ? (36 - f) / 8 : 0;
  const idle = f < 16 || f >= 36 ? Math.round(Math.sin(t * 3) * 0.6) : 0;
  const d = Math.round(k * 5) + idle;
  const flash = f >= 22 && f < 29;
  // 四隅の白いL字枠
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = sx > 0 ? 7 + d : 60 - d, y = sy > 0 ? 7 + d : 60 - d;
    const xs = sx > 0 ? x : x - 15, ys = sy > 0 ? y : y - 15;
    part(() => {
      rect(xs, sy > 0 ? y : y - 4, 16, 5, "#f8faff");
      rect(sx > 0 ? x : x - 4, ys, 5, 16, "#f8faff");
    });
    rect(xs + 1, sy > 0 ? y + 3 : y - 1, 14, 1, "#c3ccdf");
    rect(sx > 0 ? x + 3 : x - 1, ys + 1, 1, 14, "#c3ccdf");
    rect(sx > 0 ? x + 3 : x - 3, sy > 0 ? y + 3 : y - 3, 1, 1, "#c3ccdf");
    rect(sx > 0 ? x + 1 : x - 1, sy > 0 ? y + 1 : y - 1, 1, 1, "#62d8f8");
  }
  // 中央の笑顔星
  const r = 17 + (flash ? 2 : Math.sin(t * 2) * 0.8);
  const tilt = Math.sin(t) * 0.12;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5 + tilt, q = i % 2 ? r * 0.55 : r;
    pts.push([34 + Math.cos(a) * q, 35 + Math.sin(a) * q]);
  }
  if (flash) {
    const n = f - 22;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.39;
      part(() => line(34 + Math.cos(a) * (19 + n), 35 + Math.sin(a) * (19 + n), 34 + Math.cos(a) * (23 + n * 0.6), 35 + Math.sin(a) * (23 + n * 0.6), "#ffffff", 2), "#f2a922");
    }
  }
  part(() => poly(pts, flash && f < 26 ? ["#fff1a8", "#fff8d0", "#ffffff"] : ["#e88c08", "#f8ac10", "#ffcc28", "#ffe45c", "#fff6b0"]), "#5a2a08");
  for (let i = 0; i < 10; i += 2) line(pts[i][0] * 0.8 + 34 * 0.2, pts[i][1] * 0.8 + 35 * 0.2, pts[(i + 9) % 10][0], pts[(i + 9) % 10][1], "#fff6b0");
  if (f >= 20 && f < 34) {
    for (const x of [28, 37]) { px(x, 35, K); px(x + 1, 34, K); px(x + 2, 34, K); px(x + 3, 35, K); }
    rect(31, 39, 7, 2, "#8c2448"); rect(32, 41, 5, 1, "#8c2448"); rect(33, 40, 3, 1, "#ff6f8b");
  } else {
    eye(29, 33, false); eye(38, 33, false);
    px(31, 39, K); rect(32, 40, 5, 1, K); px(37, 39, K);
  }
  rect(25, 38, 3, 2, "#ff8f8a"); rect(41, 38, 3, 2, "#ff8f8a");
  // 右上の赤いシャッター丸
  part(() => ell(50, 18, 6.5, 6.5, ["#8d97b5", "#c3ccdf", "#f8faff", "#ffffff"]));
  const pr = k > 0.8 ? 3.4 : 4.6;
  part(() => ell(50, 18, pr, pr, ["#8c1230", "#c11d3c", "#ff4f5e", "#ff8f8a", "#ffd8cc"]), "#4a0a1c");
  px(48, 16, W); px(49, 16, W); px(48, 17, W);
  outline();
  twinkle(f, 0, 59, 29, "#ffe45c");
  twinkle(f, 8, 17, 19, "#ffe45c");
  twinkle(f, 34, 14, 49, "#62d8f8");
  twinkle(f, 40, 54, 48, "#ff8f8a");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_photo_pose_frame_16bit;
},
function(){
const orchard_slope_monorail_16bit = (() => {
  // みかん山の急斜面を登る農園モノレール　12fps・48コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }

  const CS = 0.85, SN = 0.527;
  // レール基準の座標(u:斜面に沿う, v:レールから上)
  function at(u, v) { return [5 + u * CS - v * SN, 60 - u * SN - v * CS]; }
  function quad(u0, v0, u1, v1, c) { poly([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], c); }
  function wheel(u) {
    const p = at(u, 3);
    part(() => oval(p[0], p[1], 2, 2, "#565a70"));
    px(p[0], p[1], "#dfe4f2");
  }
  function mikan(p, r) {
    part(() => oval(p[0], p[1], r, r, ball(p[0], p[1], r + 0.5, r + 0.5, ["#b84a10", "#e86c12", "#ff9420", "#ffc24a"], 0)), "#5c230c");
    px(p[0] - 1, p[1] - 1, "#fff0b0");
    px(p[0], p[1] - r, "#2f7a35"); px(p[0] + 1, p[1] - r - 1, "#58b84a");
  }
  function art(t) {
    const go = Math.round(5 * Math.sin(t / 48 * TAU));
    const hop = (t % 6) < 3 ? 0 : 1;
    for (const u of [6, 28, 50]) {
      const p = at(u, 0);
      part(() => { rect(p[0], p[1], 2, 6, "#8a8fa6"); rect(p[0] - 2, p[1] + 6, 6, 2, "#8a5a30"); });
      px(p[0] - 3, p[1] + 6, "#4f9a3c"); px(p[0] - 3, p[1] + 5, "#6cc04c"); px(p[0] + 4, p[1] + 6, "#4f9a3c"); px(p[0] + 5, p[1] + 5, "#6cc04c");
    }
    part(() => {
      quad(0, -2, 68, 1, "#b8bfd4");
      line(at(0, 1)[0], at(0, 1)[1], at(68, 1)[0], at(68, 1)[1], "#f4f7ff");
      for (let u = 1; u < 68; u += 4) { const p = at(u, -2); rect(p[0], p[1], 2, 2, "#6c7290"); }
    });
    const e = 7 + go, c = 31 + go;
    // 小型エンジン機
    wheel(e + 3); wheel(e + 14);
    part(() => {
      quad(e, 4, e + 18, 8, "#5a3048");
      quad(e + 1, 8, e + 17, 16, "#d8302c");
      quad(e + 1, 14, e + 17, 16, "#ff6a4c");
      quad(e + 1, 8, e + 17, 9, "#8c1824");
    });
    part(() => quad(e + 2, 16, e + 11, 22, "#f0493a"));
    part(() => quad(e + 1, 22, e + 12, 24, "#ffd34a"));
    quad(e + 4, 17, e + 9, 20, "#8fd8f4");
    px(at(e + 5, 20)[0], at(e + 5, 20)[1], W);
    for (let k = 0; k < 3; k++) { const p = at(e + 13 + k * 2, 13), q = at(e + 13 + k * 2, 10); line(p[0], p[1], q[0], q[1], "#7a1420"); }
    part(() => { const p = at(e + 14, 16), q = at(e + 14, 21); line(p[0], p[1], q[0], q[1], "#7a7e94", 2); });
    const s = at(e + 14, 23), ph = t % 12;
    part(() => oval(s[0] - ph * 0.5, s[1] - 2 - ph * 0.6, 1 + ph / 6, 1 + ph / 6, "#e8ecf8"), "#8c90ac");
    const cp = at(c - 6, 6), cq = at(c + 1, 6);
    line(cp[0], cp[1], cq[0], cq[1], "#44465c", 2);
    // みかん籠を積んだ荷車
    wheel(c + 3); wheel(c + 17);
    part(() => { quad(c, 4, c + 21, 8, "#8a5a30"); quad(c, 7, c + 21, 8, "#c88c48"); });
    const h = 8 + hop;
    for (const [u, v, r] of [[c + 4, h + 10, 3], [c + 9, h + 11, 3], [c + 15, h + 10, 3], [c + 19, h + 9, 2], [c + 12, h + 14, 3], [c + 6, h + 14, 2]]) mikan(at(u, v), r);
    part(() => {
      quad(c + 1, h, c + 20, h + 8, "#e8861e");
      quad(c + 1, h + 6, c + 20, h + 8, "#ffb445");
      for (let u = c + 3; u < c + 20; u += 4) { const p = at(u, h), q = at(u, h + 5); line(p[0], p[1], q[0], q[1], "#a84e10"); }
      const p = at(c + 1, h + 3), q = at(c + 20, h + 3); line(p[0], p[1], q[0], q[1], "#c46a14");
    });
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orchard_slope_monorail_16bit;
},
function(){
const moroccan_tannery_vats_16bit = (() => {
  // 色とりどりの染色壺が並ぶ中庭革染め場　12fps・48コマ
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 4, sy = y + 4;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }

  const DYE = [
    ["#8c1430", "#d52a3c", "#ff6a5a"], ["#b87408", "#f0b018", "#ffe25a"], ["#1c2470", "#2f49b8", "#5a86f0"],
    ["#14603c", "#24985a", "#62d488"], ["#8c1430", "#d52a3c", "#ff6a5a"], ["#b87408", "#f0b018", "#ffe25a"],
    ["#1c2470", "#2f49b8", "#5a86f0"], ["#14603c", "#24985a", "#62d488"], ["#7a2470", "#b83c98", "#ee78c8"]
  ];
  const STONE = ["#8a6a62", "#b09078", "#d8bc98", "#f4e0bc"];
  function art(t) {
    part(() => {
      poly([[5, 9], [63, 9], [63, 30], [5, 30]], grad(9, 30, ["#f8e6bc", "#f0d8a8", "#dcbc8c"]));
      for (let x = 5; x < 62; x += 8) { rect(x, 6, 4, 3, "#f8e6bc"); }
    });
    rect(5, 11, 59, 1, "#c89c70");
    part(() => { oval(34, 19, 5, 5, "#5a3848"); rect(29, 19, 11, 12, "#5a3848"); }, "#a8744c");
    rect(31, 20, 7, 10, "#382034");
    for (const x of [11, 19, 46, 54]) { part(() => { rect(x, 16, 4, 6, "#4a5c8c"); px(x + 1, 15, "#4a5c8c"); px(x + 2, 15, "#4a5c8c"); }, "#a8744c"); px(x + 1, 17, "#8fb8e8"); }
    // 壁に干した革
    const sw = Math.round(Math.sin(t / 48 * TAU));
    part(() => poly([[23, 12], [27, 12], [28 + sw, 22], [25 + sw, 20], [22 + sw, 23]], "#d0682c"), "#6a3018");
    part(() => poly([[41, 12], [45, 12], [46 - sw, 23], [43 - sw, 21], [40 - sw, 22]], "#e8a838"), "#6a3018");
    part(() => poly([[5, 30], [63, 30], [65, 63], [2, 63]], grad(30, 63, ["#c89c74", "#d8b088", "#e4c098"])));
    part(() => poly([[2, 20], [7, 24], [7, 63], [2, 63]], tube(2, 9, ["#b88c68", "#e8cca0", "#fbeac4"])));
    part(() => poly([[65, 20], [61, 24], [61, 63], [65, 63]], "#c49870"));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const i = r * 3 + c;
        const cx = 34 + (c - 1) * (17 + r), cy = 35 + r * 10 + r, rx = 7 + r * 0.4, ry = 4 + r * 0.4;
        const d = DYE[i];
        part(() => {
          oval(cx, cy + 2, rx, ry, tube(cx - rx, cx + rx, STONE));
          oval(cx, cy, rx, ry, STONE[2]);
          arc(cx, cy, rx, ry, Math.PI, TAU, STONE[3]);
        }, "#4a2c34");
        oval(cx, cy, rx - 2, ry - 1.4, d[1]);
        arc(cx, cy, rx - 2, ry - 1.4, Math.PI * 1.05, Math.PI * 1.95, d[0]);
        const p = (t + i * 5) % 16;
        const wr = 1 + p * 0.3;
        if (p < 11) arc(cx, cy + 0.5, Math.min(rx - 3, wr), Math.min(ry - 2, wr * 0.55), 0.15, Math.PI - 0.15, d[2]);
        const gx = cx - 3 + Math.round(Math.sin((t / 24 + i / 9) * TAU));
        px(gx, cy - 1, W); px(gx + 1, cy - 1, d[2]);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_tannery_vats_16bit;
},
function(){
const dragonfly_glider_cape_16bit = (() => {
  // 透き通る四枚翅が広がる昆虫騎士外套　12fps・24コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x, sy = y;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function grad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  const IRIS = ["#8ef0ff", "#c8b0ff", "#ffb0dc", "#fff09a"];
  function wing(rootX, rootY, tipX, tipY, w, t, phase) {
    const dx = tipX - rootX, dy = tipY - rootY, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    let nx = -uy, ny = ux;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const p = (u, v) => [rootX + dx * u + nx * v * w, rootY + dy * u + ny * v * w];
    const band = ((t + phase) % 24) / 24 * 1.5 - 0.25;
    const fill = (x, y) => {
      const u = ((x - rootX) * ux + (y - rootY) * uy) / L, v = ((x - rootX) * nx + (y - rootY) * ny) / w;
      const k = u + v * 0.12 - band;
      if (k > -0.09 && k < 0.09) return IRIS[Math.floor(u * 6 + v * 2 + 8) % 4];
      if (v > 0.45) return "#e8fff0";
      if ((x + y) % 2 === 0 && v < 0) return "#8fd8b4";
      return "#b8f0cc";
    };
    part(() => poly([p(0, 0.15), p(0.25, 0.75), p(0.6, 1), p(0.88, 0.85), p(1, 0.3), p(0.96, -0.3), p(0.75, -0.75), p(0.45, -0.8), p(0.15, -0.4)], fill), "#1f4a48");
    const V = (a, b) => { const q = p(a[0], a[1]), r = p(b[0], b[1]); line(q[0], q[1], r[0], r[1], "#d8a020"); };
    V([0, 0.1], [0.55, 0.35]); V([0.55, 0.35], [0.95, 0.2]); V([0.25, 0.2], [0.55, 0.9]); V([0.55, 0.35], [0.82, 0.78]);
    V([0.2, 0.1], [0.5, -0.45]); V([0.5, -0.45], [0.82, -0.45]); V([0.55, 0.35], [0.7, -0.6]);
    const s = p(0.86, 0.45); rect(s[0] - 1, s[1] - 1, 3, 2, "#8c5a18"); px(s[0], s[1] - 1, "#ffe27a");
  }
  function art(t) {
    const f = Math.sin(t / 8 * TAU), g = Math.sin(t / 8 * TAU - 1.3);
    wing(31, 27, 13, 58 + g, 7, t, 8);
    wing(37, 27, 55, 58 + g, 7, t, 8);
    wing(30, 22, 5, 11 + f * 2.4, 10, t, 0);
    wing(38, 22, 63, 11 + f * 2.4, 10, t, 0);
    // 短い肩掛けと背の革帯
    part(() => poly([[26, 21], [42, 21], [44, 36], [39, 34], [34, 44], [29, 34], [24, 36]], grad(21, 44, ["#3e8a5c", "#2c6c50", "#1d4a42"])));
    path([[27, 24], [34, 38], [41, 24]], "#e8b838");
    rect(33, 24, 3, 14, "#7a4a28"); rect(33, 24, 1, 14, "#b07840");
    part(() => poly([[27, 14], [34, 18], [41, 14], [43, 22], [34, 25], [25, 22]], grad(14, 25, ["#ffe27a", "#e0a830", "#a8701c"])));
    for (const x of [26, 42]) {
      part(() => oval(x, 20, 5, 5, ball(x, 20, 5.5, 5.5, ["#70400c", "#b87a1c", "#eab838", "#fff0a0"])));
      part(() => oval(x, 20, 1.6, 1.6, "#2ca88c"), "#70400c");
      px(x - 1, 19, "#c8fff0");
    }
    part(() => oval(34, 21, 2.5, 3, ball(34, 21, 3, 3.5, ["#105c58", "#1f9c80", "#70e8b8"])), "#70400c");
    px(33, 20, W);
    const q = t % 24;
    sparkle(10, 34, q < 8 ? [1, 2, 3, 3, 3, 2, 1, 0][q] : 0, "#8ef0ff");
    sparkle(58, 36, q >= 12 && q < 20 ? [1, 2, 3, 3, 3, 2, 1, 0][q - 12] : 0, "#ffb0dc");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dragonfly_glider_cape_16bit;
},
function(){
const moon_pillar_halo_16bit = (() => {
  // 満月を垂直の光柱が貫く幻想の月柱　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 2, sy = y + 2;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function sparkle(x, y, r, c = "#ffe66d", edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { const v = Math.abs(i) === r ? c : W; px(x + i, y, v); px(x, y + i, v); }
      if (r >= 3) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }

  function art(t) {
    const br = Math.sin(t / 24 * TAU);
    // 月の周りの藍色のかさ
    part(() => oval(34, 34, 22, 21, (x, y) => {
      const d = Math.hypot(x - 34, y - 34) / 22;
      if (d > 0.86) return (x + y) % 2 ? "#2a2c74" : "#20205a";
      return pick(["#5a66b8", "#46509c", "#363c88", "#2a2c74"], d, x, y, 1.2);
    }), "#14123c");
    for (const [y, x, w] of [[45, 9, 20], [50, 37, 22], [21, 43, 17]]) {
      const dx = Math.round(2 * Math.sin(t / 48 * TAU + y));
      part(() => { oval(x + w / 2 + dx, y, w / 2, 2, "#4a549c"); oval(x + w / 2 + dx - 2, y - 2, w / 5, 1.6, "#4a549c"); }, "#1c1a50");
      line(x + 4 + dx, y - 1, x + w - 6 + dx, y - 1, "#8c98dc");
    }
    const hw = (y) => { const d = Math.abs(y - 34) / 31; return Math.max(0.6, 5.6 * (1 - d * d) + br * 0.6); };
    part(() => {
      for (let y = 3; y <= 64; y++) {
        const w = hw(y);
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) {
          const a = Math.abs(x - 34) / (w + 0.5);
          const run = (y + (y < 34 ? t : -t) + 48) % 12;
          px(x, y, a < 0.28 ? (run < 3 ? W : "#fff8d4") : a < 0.65 ? (run < 3 ? "#fff8d4" : "#ffe48a") : "#e0ac48");
        }
      }
    }, "#4a3060");
    part(() => oval(34, 34, 13, 13, ball(34, 34, 14, 14, ["#c8821c", "#eeac28", "#ffd044", "#ffe878", "#fffac8"])), "#6a3c14");
    for (const [x, y, r] of [[30, 30, 3], [39, 37, 2.4], [33, 41, 1.6], [40, 28, 1.4], [28, 38, 1]]) {
      oval(x, y, r, r, "#e0a02c"); arc(x, y, r, r, 0.2, 2.6, "#fff2a0"); arc(x, y, r, r, 3.4, 5.6, "#b87414");
    }
    const stars = [[13, 17, 0], [55, 14, 9], [9, 36, 27], [59, 37, 18], [19, 58, 36], [50, 60, 4], [47, 8, 31], [19, 7, 22]];
    for (const [x, y, ph] of stars) {
      const q = (t + ph) % 24;
      sparkle(x, y, q < 10 ? [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][q] : 1, "#a8e4ff", "#1c1a50");
    }
    for (let k = 0; k < 6; k++) {
      const y = 62 - ((t + k * 8) % 48) * 1.2;
      px(34 + (k % 2 ? 9 : -9) + Math.round(Math.sin((t / 12 + k) * 2)), y, "#e0f4ff");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moon_pillar_halo_16bit;
},
function(){
const mon_abacus_centipede_16bit = (() => {
  // 木のそろばん玉が連なる計算ムカデ魔物　12fps・24コマ
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  const K = "#251728", W = "#ffffff", TAU = Math.PI * 2;
  let cur = main;

  function rgb(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + 3, sy = y + 3;
    if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = rgb(v);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0); cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }

  const WOOD = ["#6c2c0c", "#9c4a10", "#cc7418", "#eca030", "#ffd070"];
  function bead(cx, cy, hw, hh, shade) {
    cx = Math.round(cx);
    part(() => poly([[cx - hw, cy - 3], [cx, cy - hh], [cx + hw, cy - 3], [cx + hw, cy + 3], [cx, cy + hh], [cx - hw, cy + 3]], (x, y) => {
      const v = (y - cy) / hh;
      const l = (x < cx ? 0.82 : 0.42) - v * 0.45 + (shade || 0);
      return pick(WOOD, l, x, y, 0.4);
    }), "#3a1408");
    line(cx, cy - hh + 1, cx, cy + hh - 1, "#ffe09a");
    px(cx - 1, cy - hh + 3, "#fff4cc"); px(cx - 1, cy - hh + 4, "#fff4cc");
  }
  function art(t) {
    const ph = (i) => i * 0.95 - t / 24 * TAU;
    const yy = (i) => 36 + Math.round(4.6 * Math.sin(ph(i))) - Math.round(i * 0.6);
    const xx = (i) => 7 + i * 6.8;
    function leg(i, far) {
      const x = xx(i) + (far ? 2 : -1), y = yy(i) + 8, s = Math.sin(t / 8 * TAU + i * 1.7 + (far ? Math.PI : 0));
      const fx = x + Math.round(s * 2.4), fy = y + 9 - (s > 0.3 ? 2 : 0);
      part(() => { line(x, y, x + Math.round(s), y + 5, far ? "#8a4418" : "#c06c20", 2); line(x + Math.round(s), y + 5, fx, fy, far ? "#8a4418" : "#c06c20", 2); line(fx, fy + 1, fx + 2, fy + 1, far ? "#8a4418" : "#e89838"); });
    }
    for (let i = 0; i < 7; i++) leg(i, true);
    part(() => { path([[xx(0) - 3, yy(0)], [4, yy(0) - 6 + Math.round(2 * Math.sin(t / 12 * TAU))], [6, yy(0) - 10]], "#c06c20", 2); });
    for (let i = 0; i < 7; i++) {
      line(xx(i), yy(i), xx(i + 1), yy(i + 1), "#3a1408", 3);
      line(xx(i), yy(i), xx(i + 1), yy(i + 1), "#d8c090");
    }
    for (let i = 0; i < 7; i++) {
      bead(xx(i), yy(i), 3, 11, (t + 24 - i * 3) % 24 < 4 ? 0.22 : 0);
      leg(i, false);
    }
    const hx = 56, hy = yy(7) - 2;
    const wig = Math.round(2 * Math.sin(t / 12 * TAU));
    part(() => { path([[hx - 1, hy - 10], [hx - 3, hy - 17], [hx - 7 + wig, hy - 20]], "#c06c20"); path([[hx + 4, hy - 10], [hx + 7, hy - 17], [hx + 9 + wig, hy - 19]], "#c06c20"); });
    part(() => { oval(hx - 7 + wig, hy - 20, 2, 2, "#e83c3c"); oval(hx + 8 + wig, hy - 19, 2, 2, "#e83c3c"); });
    px(hx - 8 + wig, hy - 21, "#ffb0a0"); px(hx + 7 + wig, hy - 20, "#ffb0a0");
    part(() => poly([[hx - 10, hy - 3], [hx - 5, hy - 11], [hx + 4, hy - 11], [hx + 10, hy - 3], [hx + 10, hy + 4], [hx + 4, hy + 11], [hx - 5, hy + 11], [hx - 10, hy + 4]], ball(hx, hy, 12, 13, WOOD)), "#3a1408");
    const blink = t === 17 || t === 18;
    for (const x of [hx - 4, hx + 4]) {
      if (blink) { rect(x - 2, hy - 2, 5, 1, K); continue; }
      part(() => oval(x, hy - 2, 2.4, 3, "#ffffff"), "#3a1408");
      rect(x, hy - 3, 2, 4, K); px(x, hy - 3, W);
    }
    rect(hx - 8, hy + 2, 3, 2, "#ff7a70"); rect(hx + 6, hy + 2, 3, 2, "#ff7a70");
    path([[hx - 3, hy + 4], [hx - 1, hy + 6], [hx + 2, hy + 6], [hx + 4, hy + 4]], "#3a1408");
    px(hx - 1, hy + 5, W); px(hx + 2, hy + 5, W);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_abacus_centipede_16bit;
}
]);
