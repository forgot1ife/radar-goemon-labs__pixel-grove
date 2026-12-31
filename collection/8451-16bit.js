window.pixelBatch("8451-16bit",[
function(){
const fx_magnetic_field_arcs_16bit = (() => {
  // 青と赤の磁力線に火花が走る磁気波　12fps・48コマ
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
  const mix = u => ["#ff4f5e", "#ff6f8b", "#e070c8", "#a47cff", "#6f8cff", "#3fa9ff"][Math.min(5, Math.floor(u * 6))];
  // 蝶の羽根形の磁力線（中央がくびれる）
  function at(u, h) {
    const notch = 1 - 0.22 * Math.exp(-Math.pow((u - 0.5) / 0.09, 2));
    return [15 + 37 * u - 7 * Math.sin(u * Math.PI * 2) * Math.abs(h) / 25,
      34 - h * Math.pow(Math.sin(u * Math.PI), 0.7) * notch];
  }
  const lines = [26, 13, -13, -26];
  part(() => {
    for (const h of lines) {
      for (let i = 0; i <= 90; i++) {
        const q = at(i / 90, h);
        rect(Math.round(q[0]), Math.round(q[1]), 2, 2, mix(i / 90));
      }
    }
  }, "#3a2458");
  lines.forEach((h, n) => {
    for (let k = 0; k < 2; k++) {
      const u = (f / 24 + k * 0.5 + Math.abs(h) * 0.031) % 1;
      const q = at(u, h), tail = at((u + 0.965) % 1, h);
      if (u > 0.04) rect(Math.round(tail[0]), Math.round(tail[1]), 2, 2, "#ffe9a0");
      rect(Math.round(q[0]), Math.round(q[1]), 2, 2, W);
      if ((f + n * 5 + k * 9) % 12 < 3) spark(q[0], q[1], 2, "#ffe45c", null);
    }
  });
  const r = 7 + (f % 24 < 12 ? 0 : 0.5);
  part(() => ell(13, 34, r, r, ["#7c1230", "#c11d3c", "#ff4f5e", "#ff8f8a", "#ffd8cc"]));
  part(() => ell(54, 34, r, r, ["#16286e", "#2250b8", "#3f86f0", "#7cc4ff", "#daf3ff"]));
  rect(11, 34, 6, 2, W); rect(13, 32, 2, 6, W);
  rect(51, 34, 6, 2, W);
  outline();
  twinkle(f, 2, 34, 34, "#d9c2ff");
  twinkle(f, 18, 9, 17, "#ff8f8a");
  twinkle(f, 30, 58, 51, "#7cc4ff");
  twinkle(f, 40, 57, 15, "#ffe45c");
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
return fx_magnetic_field_arcs_16bit;
},
function(){
const brazilian_pandeiro_drum_16bit = (() => {
  // 金属円盤が輝くブラジルの太鼓パンデイロ　12fps・48コマ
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
  const dx = [0, 1, 1, 0, 0, -1, -1, 0][f % 8];
  const cx = 34 + dx, cy = 32;
  const WOOD = ["#5a2410", "#8b3d16", "#b85c1f", "#df8a32", "#ffb95c", "#ffdc94"];
  const SILVER = ["#5b6482", "#8d97b5", "#c3ccdf", "#eef2fb", "#ffffff"];
  part(() => ell(cx, cy + 4, 27, 24, ["#3f1a10", "#5a2410", "#7a3414", "#9a4a1a"]));
  part(() => ell(cx, cy, 27, 24, WOOD));
  // 木目
  arc(cx, cy, 25, 22, 2.6, 4.3, "#ffdc94");
  arc(cx, cy, 24, 21, 0.3, 1.2, "#8b3d16");
  arc(cx, cy, 22, 19, 4.6, 5.6, "#8b3d16");
  part(() => ell(cx, cy, 18, 16, ["#d8c3a4", "#eadcc2", "#f6ecd9", "#fffaf0", "#ffffff"]), "#4a1f0e");
  // 打面の幾何学縁
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10;
    const x = cx + Math.cos(a) * 14.5, y = cy + Math.sin(a) * 12.8;
    const c = i % 2 ? "#1f8f6a" : "#d0432f";
    rect(Math.round(x) - 1, Math.round(y), 3, 1, c); rect(Math.round(x), Math.round(y) - 1, 1, 3, c);
  }
  arc(cx, cy, 11, 9.5, 0, Math.PI * 2, "#c99a55");
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    poly([[cx + Math.cos(a) * 8, cy + Math.sin(a) * 7], [cx + Math.cos(a + 0.5) * 3, cy + Math.sin(a + 0.5) * 3], [cx + Math.cos(a - 0.5) * 3, cy + Math.sin(a - 0.5) * 3]], "#e0a640");
  }
  ell(cx, cy, 2, 2, "#d0432f");
  // 五組のジングル
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    const x = Math.round(cx + Math.cos(a) * 22.5), y = Math.round(cy + Math.sin(a) * 20);
    part(() => ell(x, y, 6, 5, "#2e130c"), "#6a2c10");
    const j = [0, 1, 0, -1][(f + i * 3) % 4];
    part(() => ell(x - 1 - j, y + 1, 4, 3, ["#454c68", "#6d7694", "#9aa4c0", "#c3ccdf"]));
    part(() => ell(x + 1 + j, y - 1, 4, 3, SILVER));
    px(x + 1 + j, y - 1, "#5b6482");
    if ((f + i * 10) % 24 < 4) { px(x - 1 + j, y - 3, W); px(x + j, y - 2, W); }
  }
  outline();
  twinkle(f, 3, 58, 9, "#ffe45c");
  twinkle(f, 19, 9, 11, "#c3ccdf");
  twinkle(f, 35, 59, 55, "#ffe45c");
  if (f % 16 < 8) { line(5, 27, 4, 33, "#8d97b5"); line(62, 30, 63, 36, "#8d97b5"); }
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
return brazilian_pandeiro_drum_16bit;
},
function(){
const climbing_wood_hangboard_16bit = (() => {
  // 指の力を鍛える木製クライミング板　12fps・48コマ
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

  function scene(f, t) {
  const WOOD = ["#8a5128", "#b4743a", "#d69a55", "#ecbd79", "#f9dba3"];
  part(() => poly([[7, 19], [11, 14], [23, 13], [28, 17], [39, 17], [44, 13], [56, 14], [60, 19], [61, 52], [57, 56], [10, 56], [6, 52]], ["#7a441f", "#9c5f2c", "#b4743a"]));
  part(() => poly([[7, 19], [11, 14], [23, 13], [28, 17], [39, 17], [44, 13], [56, 14], [60, 19], [61, 49], [57, 52], [10, 52], [6, 49]], ["#d69a55", "#e3ac66", "#ecbd79", "#f6d193"]));
  // 木目
  for (let k = 0; k < 6; k++) {
    for (let x = 8; x < 60; x++) {
      const y = 21 + k * 6 + Math.round(Math.sin(x * 0.17 + k * 2.1) * 1.4);
      if ((x + k * 7) % 19 > 4) px(x, y, "#d9a05c");
    }
  }
  line(12, 15, 22, 14, "#fff0c8"); line(45, 14, 55, 15, "#fff0c8"); line(8, 20, 8, 46, "#fbe3b0");
  function slot(x, y, w, h) {
    part(() => {
      rect(x + 1, y, w - 2, h, "#5a2f16");
      rect(x, y + 1, w, h - 2, "#5a2f16");
      rect(x + 1, y, w - 2, Math.ceil(h / 2), "#3a1c10");
      rect(x + 2, y + h - 2, w - 4, 1, "#9c5f2c");
    }, "#8a5128");
    rect(x + 1, y + h, w - 2, 1, "#fff0c8");
  }
  slot(10, 19, 13, 7); slot(45, 19, 13, 7); slot(27, 21, 14, 5);
  slot(9, 32, 15, 5); slot(27, 32, 14, 5); slot(44, 32, 15, 5);
  slot(10, 43, 10, 4); slot(23, 43, 10, 4); slot(35, 43, 10, 4); slot(48, 43, 10, 4);
  for (const q of [[25, 29], [42, 29], [9, 41], [58, 41]]) {
    part(() => ell(q[0], q[1], 1.6, 1.6, ["#5b6482", "#9aa4c0", "#eef2fb"]), "#5a2f16");
  }
  // 縁に付いたチョーク跡
  for (const q of [[13, 26], [15, 26], [19, 27], [48, 26], [53, 27], [30, 37], [34, 38], [13, 37], [50, 37]]) rect(q[0], q[1], 2, 1, "#fff8ea");
  outline();
  // 舞うチョーク粉
  [[16, 19], [34, 21], [51, 19], [16, 32], [51, 32], [34, 32]].forEach((q, i) => {
    const k = (f + i * 8) % 24;
    const rise = k * 0.55;
    if (k < 17) {
      const r = k < 5 ? 2 : k < 11 ? 3 : 2;
      const x = q[0] + Math.sin(k * 0.3 + i) * 2, y = q[1] - rise;
      part(() => {
        ell(x, y, r, r - 1, "#f4f1ea");
        if (k < 12) { ell(x - r, y + 1, 1, 1, "#f4f1ea"); ell(x + r, y, 1.4, 1, "#f4f1ea"); }
      }, "#a89c94");
      px(x - 4, y - 2, "#f4f1ea"); px(x + 4, y - 3, "#f4f1ea");
    }
  });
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
return climbing_wood_hangboard_16bit;
},
function(){
const bolivian_pollera_skirt_16bit = (() => {
  // 幾重にも波打つ鮮やかな桃色民族衣　12fps・48コマ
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
  const PINK = ["#8c1650", "#bd2470", "#e83c8c", "#ff66a8", "#ff9cc6", "#ffcde0"];
  const phase = f / 48 * 8;
  const sway = Math.sin(t) * 1.5;
  const hem = x => 53 + Math.sin(x * 0.42 - t * 2) * 2.4 - Math.pow((x - 34) / 28, 2) * 5;
  const half = y => 11 + 17 * Math.pow(Math.max(0, (y - 13) / 40), 0.55);
  part(() => area(5, 13, 63, 58, (x, y) => {
    const cx = 34 + sway * (y - 13) / 40;
    const w = half(y);
    const u = (x - cx) / w;
    if (Math.abs(u) > 1 || y > hem(x)) return null;
    // 回転して見える縦ひだ
    const a = Math.asin(Math.max(-1, Math.min(1, u)));
    const fold = Math.sin(a * 9 + phase * Math.PI / 4 * 2);
    let l = 0.55 - u * 0.28 + fold * 0.24 - (y < 17 ? 0.15 : 0);
    return PINK[Math.max(0, Math.min(5, Math.floor(l * 6)))];
  }));
  // 横ひだ（タック）
  for (const [row, lift] of [[29, 0], [38, 1]]) {
    for (let x = 6; x <= 62; x++) {
      const cx = 34 + sway * (row - 13) / 40, w = half(row) - 1;
      if (Math.abs(x - cx) > w) continue;
      const y = row + Math.round(Math.sin(x * 0.42 - t * 2 + lift) * 1.2 - Math.pow((x - 34) / 24, 2) * 2);
      px(x, y - 1, "#ffcde0"); px(x, y, "#ff9cc6"); px(x, y + 1, "#8c1650"); px(x, y + 2, "#bd2470");
    }
  }
  // 金のレース裾
  for (let x = 6; x <= 62; x++) {
    const y = Math.round(hem(x));
    const cx = 34 + sway * (y - 13) / 40;
    if (Math.abs(x - cx) > half(y)) continue;
    const k = (x + Math.floor(f / 4)) % 4;
    px(x, y - 4, "#8c1650");
    px(x, y - 3, "#fff1a8"); px(x, y - 2, k < 2 ? "#ffd23f" : "#e39a1c"); px(x, y - 1, "#ffd23f");
    px(x, y, k === 0 ? "#b86a10" : "#ffc02e");
    if (k === 1 || k === 2) { px(x, y + 1, "#ffd23f"); px(x, y + 2, K); } else px(x, y + 1, K);
  }
  // 腰帯とリボン
  part(() => {
    poly([[23, 9], [45, 9], [46, 15], [22, 15]], ["#8a4a0e", "#c87814", "#f2a922", "#ffd23f", "#fff1a8"]);
  });
  for (let x = 25; x < 45; x += 4) { px(x, 12, "#c11d3c"); px(x + 1, 11, "#1f8f6a"); px(x + 1, 13, "#1f8f6a"); }
  const s = Math.round(Math.sin(t * 2) * 1.5);
  part(() => { cap(41, 14, 44 + s, 25, 1.5, 2, ["#146a52", "#1f9a74", "#4fd0a0"]); cap(39, 14, 38 + s, 23, 1.5, 2, ["#146a52", "#1f9a74", "#4fd0a0"]); });
  part(() => ell(40, 13, 3, 3, ["#146a52", "#1f9a74", "#4fd0a0", "#b6f5d8"]));
  outline();
  twinkle(f, 4, 13, 16, "#ffe45c");
  twinkle(f, 20, 56, 20, "#ffcde0");
  twinkle(f, 36, 12, 60, "#ffe45c");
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
return bolivian_pollera_skirt_16bit;
},
function(){
const greek_frappe_tall_foam_16bit = (() => {
  // 背高グラスに分厚い茶泡のギリシャ珈琲　12fps・48コマ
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
  const wob = Math.sin(t * 2);
  // ストロー
  part(() => cap(38, 36, 48, 7, 1.6, 1.6, ["#14604a", "#1f9a74", "#4fd0a0", "#b6f5d8"]));
  part(() => poly([[19, 14], [49, 14], [46, 59], [43, 62], [25, 62], [22, 59]], ["#8fb4d8", "#b6d6f0", "#d8edfc", "#f4fbff"]));
  // 珈琲
  area(22, 36, 46, 59, (x, y) => {
    const edge = 22 + (y - 14) / 15;
    if (x < edge || x > 68 - edge) return null;
    const u = (x - edge) / (68 - edge * 2);
    if (y < 39 + Math.sin(x * 0.6 + t) * 1.2) return "#a86432";
    return ["#3b1a0e", "#57270f", "#763712", "#94491a", "#5f2a10", "#3b1a0e"][Math.floor(u * 5.9)];
  });
  // 泡の層
  area(20, 14, 48, 38, (x, y) => {
    const edge = 22 + (y - 14) / 15;
    if (x < edge || x > 68 - edge || y > 36 + Math.sin(x * 0.7 + t) * 1.3) return null;
    const u = (x - edge) / (68 - edge * 2);
    return ["#e0a860", "#efc27c", "#f8d697", "#efc27c", "#d69a52", "#b97c3a"][Math.floor(u * 5.9)];
  });
  for (let i = 0; i < 24; i++) {
    const x = 24 + (i * 11) % 20, y = 19 + (i * 7) % 16;
    if ((i + Math.floor(f / 6)) % 5 === 0) { px(x, y, "#fff0c4"); px(x + 1, y, "#fff0c4"); }
    else { px(x, y, "#c98a44"); if (i % 3 === 0) px(x, y - 1, "#fff0c4"); }
  }
  // 盛り上がる泡の縁
  part(() => {
    for (let i = 0; i < 5; i++) {
      const x = 24 + i * 5, h = [0, 1, 2, 1, 0][i];
      const b = Math.round(Math.sin(t * 2 + i * 1.4) * 1);
      ell(x, 15 - h + b * 0.6, 4.4, 3.8 + wob * 0.3, ["#c98a44", "#e8b56c", "#f8d697", "#ffeac0", "#fff8e4"]);
    }
    rect(21, 15, 27, 3, "#f8d697");
  }, "#7a4a1e");
  // 氷
  [[24, 43, 0], [35, 47, 1], [28, 52, 2]].forEach(([x, y, i]) => {
    const b = Math.round(Math.sin(t + i * 2));
    part(() => poly([[x + 1, y + b], [x + 9, y - 1 + b], [x + 10, y + 7 + b], [x + 2, y + 8 + b]], ["#8a5a48", "#b08674", "#d8b8a4"]), "#5a2a18");
    line(x + 2, y + 1 + b, x + 7, y + b, "#fff6ec"); line(x + 2, y + 2 + b, x + 2, y + 5 + b, "#f0dccc");
  });
  // ガラスの反射と底
  line(23, 20, 25, 55, W); line(24, 22, 25, 36, W); line(44, 20, 42, 52, "#fff4dc");
  rect(25, 59, 19, 2, "#b6d6f0"); rect(27, 59, 8, 1, W);
  for (const q of [[22, 44], [45, 40], [44, 55]]) { px(q[0], q[1], "#d8edfc"); px(q[0], q[1] + 1, "#8fb4d8"); }
  outline();
  twinkle(f, 6, 30, 45, "#d8edfc");
  twinkle(f, 24, 40, 51, "#d8edfc");
  twinkle(f, 38, 14, 18, "#ffe45c");
  const d = (f % 24);
  part(() => { px(46, 40 + d * 0.6, "#d8f4ff"); px(46, 41 + d * 0.6, "#7cc4ff"); }, "#4a6a9a");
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
return greek_frappe_tall_foam_16bit;
},
function(){
const tin_windup_ferris_wheel_16bit = (() => {
  // ぜんまいで色ゴンドラが回る観覧車玩具　12fps・48コマ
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
  const cx = 34, cy = 29, R = 20;
  const rot = f / 48 * Math.PI;
  const TIN = ["#8a5a08", "#c88a0c", "#f2b81c", "#ffd94a", "#fff2a0"];
  part(() => { cap(cx, cy, 20, 59, 2.2, 2.6, TIN); cap(cx, cy, 48, 59, 2.2, 2.6, TIN); });
  part(() => { cap(25, 48, 43, 48, 1.4, 1.4, TIN); });
  // ぜんまいの鍵
  const kw = Math.abs(Math.cos(t * 2)) * 4 + 1;
  part(() => { cap(46, 53, 53, 53, 1, 1, ["#6d7694", "#c3ccdf", "#ffffff"]); });
  part(() => { ell(55, 50, 2.6, kw * 0.7 + 0.5, ["#8a5a08", "#f2b81c", "#fff2a0"]); ell(55, 56, 2.6, kw * 0.7 + 0.5, ["#8a5a08", "#f2b81c", "#fff2a0"]); });
  part(() => poly([[13, 58], [55, 58], [58, 63], [10, 63]], ["#7c1230", "#c11d3c", "#ff4f5e", "#ff8f8a"]));
  rect(17, 60, 34, 1, "#ffd94a");
  const pt = i => [cx + Math.cos(rot + i * Math.PI / 3) * R, cy + Math.sin(rot + i * Math.PI / 3) * R];
  part(() => {
    for (let i = 0; i < 6; i++) {
      const a = pt(i), b = pt(i + 1);
      line(cx, cy, a[0], a[1], "#aab4d0");
      line(a[0], a[1], b[0], b[1], "#eef2fb", 2);
      line(cx + (a[0] - cx) * 0.55, cy + (a[1] - cy) * 0.55, cx + (b[0] - cx) * 0.55, cy + (b[1] - cy) * 0.55, "#8d97b5");
    }
  });
  part(() => ell(cx, cy, 4.5, 4.5, TIN));
  ell(cx, cy, 1.5, 1.5, "#c11d3c"); px(cx - 1, cy - 1, "#ffd8cc");
  const RAMPS = [["#8c1230", "#d0243c", "#ff5a5e", "#ffb0a0"], ["#12603a", "#1f9a4a", "#4fd06a", "#c0f5b0"], ["#1c3484", "#2a62d0", "#52a0ff", "#c0e8ff"]];
  for (let i = 0; i < 6; i++) {
    const q = pt(i), x = Math.round(q[0]), y = Math.round(q[1]), r = RAMPS[i % 3];
    part(() => {
      poly([[x - 4, y + 3], [x + 5, y + 3], [x + 4, y + 9], [x - 3, y + 9]], r);
      poly([[x - 5, y + 3], [x - 2, y], [x + 3, y], [x + 6, y + 3]], [r[1], r[2], r[3]]);
    });
    rect(x - 2, y + 4, 2, 2, "#fff2c8"); rect(x + 1, y + 4, 2, 2, "#fff2c8");
    px(x, y, "#eef2fb"); px(x, y - 1, "#eef2fb");
  }
  outline();
  twinkle(f, 5, 9, 10, "#ffe45c");
  twinkle(f, 21, 59, 13, "#c0e8ff");
  twinkle(f, 37, 10, 47, "#ffb0a0");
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
return tin_windup_ferris_wheel_16bit;
},
function(){
const felt_mushroom_garland_16bit = (() => {
  // 赤白水玉のフェルト茸が連なる飾り　12fps・48コマ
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
  const rope = x => 10 + Math.sin((x - 8) / 51 * Math.PI) * 8 + Math.sin(x * 0.2 - t) * 1.4;
  function leaf(x, y, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => ell(x + ca * 4, y + sa * 4, 4.6, 2.6, ["#1c5a34", "#2c8a44", "#4fb852", "#9ae070"], a));
    line(x, y, x + ca * 7, y + sa * 7, "#1c5a34");
  }
  part(() => { for (let x = 8; x <= 59; x++) rect(x, Math.round(rope(x)), 1, 2, x % 3 ? "#c89a5a" : "#8a6030"); });
  part(() => { ell(8, rope(8), 2, 2, ["#8a6030", "#c89a5a", "#f0d098"]); ell(59, rope(59), 2, 2, ["#8a6030", "#c89a5a", "#f0d098"]); });
  for (const [x, d] of [[13, 1], [25, -1], [43, 1], [54, -1]]) {
    const y = rope(x) + 2, a = Math.PI / 2 + d * 0.45 + Math.sin(t + x) * 0.18;
    leaf(x, y, a);
    leaf(x, y, a - d * 1.0);
  }
  [[16, 14, 0], [34, 19, 1], [51, 14, 2]].forEach(([bx, len, i]) => {
    const sw = Math.sin(t - i * 1.3) * 2;
    const ty = rope(bx);
    const x = Math.round(bx + sw), y = Math.round(ty + len + (i === 1 ? 2 : 0));
    line(bx, ty, x, y - 7, "#8a6030");
    part(() => { ell(x, y + 10, 5, 6, ["#b89878", "#dcc4a0", "#f4e4c4", "#fffaea"]); });
    part(() => area(x - 10, y - 9, x + 10, y + 6, (px0, py0) => {
      const u = (px0 - x) / 8.6, v = (py0 - (y + 4)) / 12;
      if (v > 0 || u * u + v * v > 1) return null;
      const l = 0.6 - u * 0.32 - (v + 0.5) * 0.7;
      return ["#8c1230", "#bd1f34", "#e8363c", "#ff6a58", "#ffa080"][Math.max(0, Math.min(4, Math.floor(l * 5)))];
    }));
    line(x - 6, y + 5, x + 6, y + 5, "#e8d0b0");
    for (const [dx, dy, r] of [[-4, -3, 1.6], [2, -5, 1.6], [5, 0, 1.2], [-1, 1, 1.2]]) ell(x + dx, y + dy, r, r, ["#dcc4a0", "#fff4e0", "#ffffff"]);
    // 顔
    const shut = (f + i * 13) % 48 > 44;
    rect(x - 3, y + 8, 2, shut ? 1 : 2, K); rect(x + 2, y + 8, 2, shut ? 1 : 2, K);
    px(x, y + 11, "#8c2448"); px(x + 1, y + 11, "#8c2448");
    px(x - 4, y + 11, "#ff9aa8"); px(x + 4, y + 11, "#ff9aa8");
    part(() => ell(x, y - 8, 1.6, 1.6, ["#8a6030", "#c89a5a", "#f0d098"]));
  });
  // 木の実
  for (const x of [25, 42]) {
    const sw = Math.round(Math.sin(t + x) * 1.5), y = rope(x);
    line(x, y, x + sw, y + 30, "#8a6030");
    part(() => { ell(x + sw, y + 31, 2.6, 2.6, ["#7c1230", "#c11d3c", "#ff5a5e", "#ffd0c0"]); });
    part(() => { ell(x + sw * 0.6, y + 20, 2, 2, ["#8a5a08", "#e39a1c", "#ffd23f", "#fff1a8"]); });
  }
  outline();
  twinkle(f, 8, 12, 52, "#ffe45c");
  twinkle(f, 30, 57, 53, "#9ae070");
  twinkle(f, 44, 34, 11, "#ffe45c");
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
return felt_mushroom_garland_16bit;
},
function(){
const raw_sea_salt_pyramid_16bit = (() => {
  // 中空のピラミッド形に育った海塩結晶　12fps・48コマ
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
  function flake(cx, cy, w, n, lift) {
    cy += lift;
    const h = w * 0.52, step = w / (n + 1.2), rise = Math.max(3, Math.round(w / 6));
    for (let k = 0; k < n; k++) {
      const a = w - k * step, b = a * h / w, y = cy - k * rise;
      part(() => {
        poly([[cx - a, y], [cx, y + b], [cx, y + b + rise], [cx - a, y + rise]], ["#b8d4ee", "#cfe4f6", "#e2f0fc"]);
        poly([[cx, y + b], [cx + a, y], [cx + a, y + rise], [cx, y + b + rise]], ["#7a98c8", "#8eaed8", "#a2c0e4"]);
        poly([[cx - a, y], [cx, y - b], [cx + a, y], [cx, y + b]], ["#d4e8f8", "#e8f4fd", "#f8fcff", "#ffffff"]);
      }, "#3c4a72");
      line(cx - a + 1, y, cx, y + b - 1, W);
    }
    // 中空の口
    const a = w - n * step + 1, b = a * h / w, y = cy - (n - 1) * rise;
    poly([[cx - a, y], [cx, y - b], [cx + a, y], [cx, y + b]], "#5a78ac");
    poly([[cx - a, y], [cx, y - b], [cx, y]], "#46608c");
    poly([[cx - a + 2, y], [cx, y + b - 1], [cx + a - 2, y], [cx, y + 1]], "#9cbce4");
    line(cx - a, y, cx, y + b, W);
    // 走る光
    const g = (f * 2) % 48 - 12;
    for (let j = 0; j < rise * n + 4; j++) {
      const x = cx - w + g * w / 16 + j * 0.6, yy = cy + rise - j;
      const i = Math.round(yy) * S + Math.round(x);
      if (cur[i] === col("#cfe4f6") || cur[i] === col("#e8f4fd") || cur[i] === col("#e2f0fc") || cur[i] === col("#8eaed8")) { px(x, yy, W); px(x + 1, yy, W); }
    }
  }
  flake(34, 31, 23, 4, Math.round(Math.sin(t) * 1));
  flake(19, 49, 13, 3, Math.round(Math.sin(t + 2) * 1));
  flake(48, 49, 13, 3, Math.round(Math.sin(t + 4) * 1));
  for (const [x, y, r] of [[33, 58, 2], [8, 35, 1.6], [59, 34, 1.6]]) {
    part(() => ell(x, y, r, r, ["#8eaed8", "#cfe4f6", "#ffffff"]), "#3c4a72");
  }
  outline();
  twinkle(f, 0, 14, 17, "#9fe4ff", "#3c4a72");
  twinkle(f, 12, 52, 12, "#ffe45c", "#3c4a72");
  twinkle(f, 24, 21, 39, "#9fe4ff", "#3c4a72");
  twinkle(f, 36, 57, 56, "#ffe45c", "#3c4a72");
  twinkle(f, 30, 34, 15, "#9fe4ff", "#3c4a72");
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
return raw_sea_salt_pyramid_16bit;
},
function(){
const bungee_trampoline_rig_16bit = (() => {
  // ゴム紐で高く跳ぶバンジー跳躍台　12fps・48コマ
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
  const jump = 0.5 + 0.5 * Math.cos(t * 2);
  const y = Math.round(40 - jump * 20);
  const low = Math.max(0, 1 - jump * 3);
  const POLE = ["#4a5270", "#8d97b5", "#c3ccdf", "#ffffff"];
  const BLUE = ["#14286a", "#1f48a8", "#2f74dc", "#56a6f8", "#a8dcff"];
  part(() => { cap(16, 53, 13, 58, 1.6, 1.6, POLE); cap(52, 53, 55, 58, 1.6, 1.6, POLE); cap(34, 56, 34, 59, 1.6, 1.6, POLE); });
  part(() => ell(34, 52, 24, 8, BLUE));
  part(() => ell(34, 51 + low, 18, 5, ["#141426", "#222238", "#34344e", "#4a4a68"]), "#14286a");
  for (let a = 0; a < 12; a++) {
    const q = a * Math.PI / 6;
    rect(Math.round(34 + Math.cos(q) * 21), Math.round(52 + Math.sin(q) * 6.6), 2, 1, "#ffd23f");
  }
  if (low > 0.3) arc(34, 51 + low, 9, 2, 0.2, 2.9, "#8a8ab0");
  part(() => { cap(9, 10, 9, 54, 1.8, 2.2, POLE); });
  part(() => { cap(59, 10, 59, 54, 1.8, 2.2, POLE); });
  part(() => { ell(9, 9, 3, 3, ["#8c1230", "#e8363c", "#ff8f8a", "#ffd8cc"]); ell(59, 9, 3, 3, ["#8c1230", "#e8363c", "#ff8f8a", "#ffd8cc"]); });
  const fl = Math.round(Math.sin(t * 3));
  part(() => { poly([[11, 14], [18, 16 + fl], [11, 20]], ["#c87814", "#ffd23f", "#fff1a8"]); poly([[57, 14], [50, 16 - fl], [57, 20]], ["#1f9a4a", "#4fd06a", "#c0f5b0"]); });
  // 黄色いゴム紐
  for (const [sx, hx] of [[10, 28], [58, 40]]) {
    part(() => {
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const wave = Math.sin(u * 22) * low * 0 + Math.sin(u * 26) * jump * 0.8;
        rect(Math.round(sx + (hx - sx) * u), Math.round(10 + (y + 6 - 10) * u + wave), 2, 2, i % 6 < 3 ? "#ffd23f" : "#f2a922");
      }
    }, "#6a3c08");
  }
  // ハーネスの子ども
  const up = jump > 0.55;
  part(() => { cap(31, y + 9, 29 - (up ? 2 : 0), y + 14, 1.8, 2, ["#c87868", "#ffc8a8", "#ffe4cc"]); cap(37, y + 9, 39 + (up ? 2 : 0), y + 14, 1.8, 2, ["#c87868", "#ffc8a8", "#ffe4cc"]); });
  part(() => { ell(29 - (up ? 2 : 0), y + 15, 2.6, 1.8, ["#8c1230", "#e8363c", "#ff8f8a"]); ell(39 + (up ? 2 : 0), y + 15, 2.6, 1.8, ["#8c1230", "#e8363c", "#ff8f8a"]); });
  part(() => poly([[29, y + 1], [39, y + 1], [40, y + 8], [28, y + 8]], ["#1f7a5a", "#2fae7c", "#5fd8a0", "#b6f5d8"]));
  part(() => ell(34, y + 8, 6.5, 3.2, ["#3a2450", "#64408c", "#9a6cc8", "#d0b0f0"]));
  rect(33, y + 7, 3, 3, "#ffd23f"); px(34, y + 8, "#6a3c08");
  part(() => { cap(30, y + 2, 26, y + (up ? -2 : 5), 1.6, 1.6, ["#c87868", "#ffc8a8", "#ffe4cc"]); cap(38, y + 2, 42, y + (up ? -2 : 5), 1.6, 1.6, ["#c87868", "#ffc8a8", "#ffe4cc"]); });
  part(() => ell(34, y - 5, 7, 6.5, ["#d88c78", "#f4b498", "#ffd2b8", "#ffe8d8"]));
  part(() => area(26, y - 13, 42, y - 7, (a, b) => {
    const u = (a - 34) / 7.6, v = (b - (y - 7)) / 6;
    if (u * u + v * v > 1) return null;
    return u < -0.3 ? "#ff8f8a" : u < 0.4 ? "#ff5a5e" : "#c11d3c";
  }));
  rect(30, y - 11, 3, 1, "#ffd8cc"); rect(33, y - 12, 2, 6, "#ffe45c");
  rect(31, y - 5, 2, 2, K); rect(36, y - 5, 2, 2, K); px(31, y - 5, W); px(36, y - 5, W);
  rect(33, y - 2, 3, up ? 2 : 1, "#8c2448"); px(29, y - 2, "#ff8fa8"); px(39, y - 2, "#ff8fa8");
  outline();
  if (up) { line(22, y + 12, 22, y + 17, "#8d97b5"); line(46, y + 12, 46, y + 17, "#8d97b5"); }
  twinkle(f, 2, 22, 10, "#ffe45c");
  twinkle(f, 26, 47, 8, "#a8dcff");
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
return bungee_trampoline_rig_16bit;
},
function(){
const electric_smart_bird_feeder_16bit = (() => {
  // 小鳥を自動で撮るカメラ付き給餌機　12fps・48コマ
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const c = tone(r, Math.cos(((i + 0.5) / w - 0.32) * 2.3));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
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
  const WHITE = ["#8d97b5", "#c3ccdf", "#e4eaf6", "#f8faff", "#ffffff"];
  const WOOD = ["#5a2f16", "#8a5128", "#b4743a", "#d69a55", "#f9dba3"];
  part(() => cyl(22, 53, 7, 10, WOOD));
  part(() => poly([[11, 22], [27, 12], [41, 22], [41, 51], [11, 51]], WHITE));
  rect(39, 24, 2, 26, "#aab4d0");
  part(() => poly([[6, 23], [27, 7], [47, 23], [44, 27], [27, 14], [9, 27]], ["#1c3a60", "#2a5a88", "#3f7fb0", "#6aaed8", "#b0e0f8"]));
  line(9, 22, 27, 8, "#b0e0f8");
  for (let i = 0; i < 4; i++) { px(13 + i * 4, 22 - i * 3, "#1c3a60"); px(41 - i * 4, 22 - i * 3, "#1c3a60"); }
  // カメラレンズ
  part(() => ell(26, 27, 8, 8, ["#3a4260", "#5b6482", "#8d97b5", "#c3ccdf"]));
  part(() => ell(26, 27, 5.5, 5.5, ["#0e1838", "#16286e", "#2250b8", "#3f86f0"]));
  ell(27, 28, 2.4, 2.4, "#0e1838");
  rect(23, 24, 2, 2, W); px(29, 30, "#7cc4ff");
  const g = (f % 16) < 9;
  part(() => ell(36, 21, 1.8, 1.8, g ? ["#1f9a4a", "#4fe86a", "#d0ffb0"] : ["#12402a", "#1c5a34", "#2c8a44"]), "#3a4260");
  if (g) { px(36, 18, "#4fe86a"); px(33, 21, "#4fe86a"); px(39, 21, "#4fe86a"); }
  // 種の小窓
  part(() => rect(15, 37, 22, 10, "#3a2233"), "#3a4260");
  for (let i = 0; i < 60; i++) {
    const x = 15 + (i * 13) % 21, y = 40 + (i * 7) % 7;
    const c = ["#f2b81c", "#c88a0c", "#ffd94a", "#8a5a08"][i % 4];
    rect(x, y, 2, 1, c);
  }
  line(16, 38, 20, 38, "#8890b0"); line(16, 39, 16, 45, "#8890b0");
  for (const [at, x, y] of [[0, 19, 42], [12, 31, 44], [24, 25, 41], [36, 34, 41]]) {
    if ((f - at + 48) % 48 < 6) { px(x, y, W); px(x - 1, y, "#fff2a0"); px(x + 1, y, "#fff2a0"); px(x, y - 1, "#fff2a0"); px(x, y + 1, "#fff2a0"); }
  }
  // トレイと止まり木
  part(() => poly([[8, 49], [45, 49], [42, 55], [11, 55]], WOOD));
  line(10, 50, 43, 50, "#f9dba3");
  for (let i = 0; i < 7; i++) rect(14 + i * 4, 48, 2, 2, i % 2 ? "#f2b81c" : "#c88a0c");
  part(() => cap(42, 53, 61, 53, 1.6, 1.6, WOOD));
  // 訪れた小鳥
  const peck = [8, 9, 10, 11, 20, 21, 22, 23].includes(f % 48) ? 1 : 0;
  const hop = (f >= 34 && f < 40) ? [1, 2, 3, 3, 2, 1][f - 34] : 0;
  const bx = 52 - peck * 2, by = 44 - hop;
  line(50, by + 6, 50, 52 - hop, "#8a5128"); line(54, by + 6, 54, 52 - hop, "#8a5128");
  part(() => poly([[56, by - 1], [62, by - 6], [62, by - 2], [58, by + 4]], ["#3a2a20", "#6a4830", "#96704a"]));
  part(() => ell(bx + 1, by + 1, 8, 6.5, ["#8a5a30", "#b88448", "#dcae68", "#f4d494"]));
  ell(bx - 1, by + 3, 5, 3.5, ["#e8c890", "#fbe8c0", "#fff6e0"]);
  part(() => ell(bx + 4, by + 1, 4.5, 3, ["#4a3020", "#7a5030", "#a87444"], 0.4));
  part(() => ell(bx - 3 - peck, by - 5 + peck * 3, 6, 5.5, ["#a83820", "#d85a28", "#f88438", "#ffb460"]));
  const hx = bx - 3 - peck, hy = by - 5 + peck * 3;
  part(() => poly([[hx - 5, hy - 1], [hx - 9, hy + 1 + peck], [hx - 5, hy + 3]], ["#c87814", "#ffd23f", "#fff1a8"]));
  rect(hx - 3, hy - 2, 2, 3, K); px(hx - 3, hy - 2, W);
  px(hx, hy + 2, "#ff7a7a"); px(hx + 1, hy + 2, "#ff7a7a");
  outline();
  twinkle(f, 4, 56, 13, "#ffe45c");
  twinkle(f, 28, 52, 27, "#7cc4ff");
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
return electric_smart_bird_feeder_16bit;
}
]);
