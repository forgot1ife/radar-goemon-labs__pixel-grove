window.pixelBatch("8461-16bit",[
function(){
const index_tab_corner_punch_16bit = (() => {
  // 紙端を見出しタブ型に抜くパンチ　12fps・48コマ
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
  const MINT = ["#1c6a5c", "#2a9a80", "#48c4a0", "#7ce4c0", "#c4fae4"];
  const press = f < 8 ? 0 : f < 12 ? (f - 7) / 4 : f < 17 ? 1 : f < 21 ? (21 - f) / 4 : 0;
  const out = f < 20 ? 0 : f < 30 ? (f - 20) / 10 : f < 40 ? 1 : (48 - f) / 8;
  const e = out * out * (3 - 2 * out);
  const lid = Math.round(press * 6);
  const pl = Math.round(25 + 18 * e);
  part(() => ell(23, 52, 18, 9, ["#14483e", "#1c6a5c", "#2a9a80", "#48c4a0"]));
  // 紙（左端の見出しタブは抜いた後に現れる）
  part(() => poly([[pl, 33], [pl + 18, 31], [pl + 19, 54], [pl, 55]], ["#c3ccdf", "#e4eaf6", "#f8faff", "#ffffff"]), "#4a5270");
  part(() => poly([[pl + 1, 36], [pl - 7, 42], [pl - 7, 47], [pl + 1, 53]], ["#e39a1c", "#ffd23f", "#fff1a8"]), "#4a5270");
  for (let y = 38; y < 52; y += 4) line(pl + 4, y, pl + 14 - (y % 8), y - 1, "#9ab4e0");
  rect(pl - 4, 43, 4, 3, "#ff6f8b");
  px(pl + 16, 33, "#aab4d0"); px(pl + 15, 32, "#aab4d0");
  // 本体
  part(() => poly([[8, 37], [34, 37], [35, 57], [30, 61], [12, 61], [7, 56]], MINT));
  rect(29, 45, 7, 2, "#12302c");
  line(9, 40, 9, 54, "#c4fae4"); rect(11, 52, 18, 2, "#1c6a5c"); rect(11, 54, 18, 1, "#7ce4c0");
  // ばね軸
  part(() => cyl(17, 29 + lid, 9, 9 - lid, ["#5b6482", "#8d97b5", "#c3ccdf", "#ffffff"]), "#3a4260");
  part(() => ell(22, 37, 14, 3.5, ["#14483e", "#1c6a5c", "#2a9a80"]));
  // 上の押し蓋
  part(() => {
    ell(22, 27 + lid, 16, 7, MINT);
    ell(22, 21 + lid, 11, 7, MINT);
  });
  arc(22, 21 + lid, 8, 5, 3.4, 4.6, "#e8fff6", 1);
  ell(17, 18 + lid, 2, 1.4, W);
  part(() => ell(23, 17 + lid, 5.5, 2.5, ["#c87814", "#f2a922", "#ffd23f", "#fff1a8"]), "#14483e");
  arc(22, 27 + lid, 14, 5, 0.3, 2.8, "#1c6a5c");
  rect(16, 26 + lid, 2, 3, K); rect(27, 26 + lid, 2, 3, K);
  px(16, 26 + lid, W); px(27, 26 + lid, W);
  if (press > 0.7) { line(20, 29 + lid, 24, 29 + lid, "#8c2448"); } else { px(21, 29 + lid, "#8c2448"); px(22, 30 + lid, "#8c2448"); px(23, 29 + lid, "#8c2448"); }
  rect(12, 29 + lid, 2, 1, "#ff9aa8"); rect(30, 29 + lid, 2, 1, "#ff9aa8");
  outline();
  // 抜きくず
  if (f >= 14 && f < 30) {
    const k = f - 14;
    part(() => poly([[37 + k * 0.4, 52 + k * 0.6], [42 + k * 0.4, 51 + k * 0.6], [41 + k * 0.4, 54 + k * 0.6], [38 + k * 0.4, 54 + k * 0.6]], ["#e4eaf6", "#ffffff"]), "#4a5270");
  }
  if (f >= 11 && f < 17) { line(5, 26, 3, 24, "#f2a922"); line(39, 24, 42, 21, "#f2a922"); line(22, 9, 22, 13, "#f2a922"); }
  if (f >= 30 && f < 42) spark(pl - 4, 30, f % 4 < 2 ? 3 : 2);
  twinkle(f, 40, 54, 16, "#c4fae4");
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
return index_tab_corner_punch_16bit;
},
function(){
const wooden_child_learning_tower_16bit = (() => {
  // 柵付きで安全な子ども用木製踏み台　12fps・48コマ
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
  const WOOD = ["#a8713c", "#cc9658", "#e6b874", "#f6d598", "#fff0c4"];
  const BACK = ["#8a5a2c", "#a8713c", "#cc9658", "#dcab68"];
  const sway = Math.sin(t) * 1.6;
  const sx = y => Math.round(sway * (62 - y) / 55);
  function bar(x0, y0, x1, y1, r, ramp) { cap(x0 + sx(y0), y0, x1 + sx(y1), y1, r, r, ramp); }
  // 奥の柱と柵
  part(() => bar(19, 10, 19, 52, 2.2, BACK));
  part(() => bar(49, 10, 49, 52, 2.2, BACK));
  part(() => bar(19, 11, 49, 11, 2, BACK));
  part(() => bar(19, 20, 49, 20, 1.4, BACK));
  for (const x of [28, 34, 40]) part(() => bar(x, 12, x, 20, 1, BACK));
  // 台
  part(() => poly([[18 + sx(36), 35], [50 + sx(36), 35], [56 + sx(41), 41], [12 + sx(41), 41]], ["#cc9658", "#e6b874", "#f6d598", "#fff0c4"]));
  part(() => poly([[12 + sx(42), 42], [56 + sx(42), 42], [56 + sx(45), 45], [12 + sx(45), 45]], BACK));
  // 下段ステップ
  part(() => poly([[13 + sx(52), 51], [55 + sx(52), 51], [57 + sx(54), 55], [11 + sx(54), 55]], WOOD));
  part(() => poly([[11 + sx(56), 56], [57 + sx(56), 56], [57 + sx(58), 58], [11 + sx(58), 58]], BACK));
  // 側面の手すり
  part(() => { bar(19, 10, 11, 17, 1.6, WOOD); bar(49, 10, 57, 17, 1.6, WOOD); });
  part(() => { bar(19, 21, 11, 28, 1.3, WOOD); bar(49, 21, 57, 28, 1.3, WOOD); });
  // 手前の柱
  part(() => bar(11, 15, 10, 58, 2.6, WOOD));
  part(() => bar(57, 15, 58, 58, 2.6, WOOD));
  part(() => { ell(11 + sx(14), 14, 3, 3, WOOD); ell(57 + sx(14), 14, 3, 3, WOOD); });
  part(() => bar(12, 18, 56, 18, 2, WOOD));
  part(() => bar(12, 29, 56, 29, 1.6, WOOD));
  for (const x of [20, 48]) part(() => bar(x, 20, x, 28, 1.2, WOOD));
  // 前板のハート抜き
  part(() => poly([[29 + sx(24), 19], [39 + sx(24), 19], [39 + sx(29), 29], [29 + sx(29), 29]], WOOD));
  const hx = 34 + sx(24);
  ell(hx - 2, 22, 1.8, 1.8, "#8a5128"); ell(hx + 2, 22, 1.8, 1.8, "#8a5128");
  poly([[hx - 4, 23], [hx + 4, 23], [hx, 27]], "#8a5128");
  // 木目と節
  for (let y = 34; y < 58; y += 5) { px(10 + sx(y), y, "#a8713c"); px(11 + sx(y), y + 1, "#a8713c"); px(58 + sx(y), y + 2, "#a8713c"); }
  line(20 + sx(38), 38, 30 + sx(38), 38, "#e6b874"); line(38 + sx(39), 39, 47 + sx(39), 39, "#e6b874");
  line(18 + sx(53), 53, 27 + sx(53), 53, "#cc9658"); line(36 + sx(52), 52, 46 + sx(52), 52, "#cc9658");
  // 柔らかな光
  const g = f * 1.5 - 10;
  for (let y = 8; y < 60; y++) {
    for (let d = 0; d < 3; d++) {
      const i = y * S + Math.round(g + (60 - y) * 0.35) + d;
      if (i > 0 && i < S * S && (cur[i] === col("#e6b874") || cur[i] === col("#f6d598") || cur[i] === col("#cc9658"))) cur[i] = col("#fff0c4");
    }
  }
  outline();
  twinkle(f, 6, 34, 10, "#ffe45c");
  twinkle(f, 22, 57, 37, "#ffe45c");
  twinkle(f, 38, 11, 43, "#ffe45c");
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
return wooden_child_learning_tower_16bit;
},
function(){
const wireless_mic_charge_case_16bit = (() => {
  // 二つの小型マイクが収まる充電箱　12fps・48コマ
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
  const BLACK = ["#14141e", "#24243a", "#36364e", "#515170", "#8a8ab0"];
  const bob = Math.round(Math.sin(t) * 1);
  // 開いた蓋
  part(() => poly([[13, 9], [55, 9], [58, 13], [59, 32], [9, 32], [10, 13]], BLACK));
  part(() => poly([[15, 13], [53, 13], [54, 29], [14, 29]], ["#1a1a28", "#222234", "#2c2c42"]), "#515170");
  line(14, 10, 52, 10, "#8a8ab0");
  ell(34, 20, 3.5, 3.5, "#3a3a56"); arc(34, 20, 2.5, 2.5, 0, 6.3, "#8a8ab0"); rect(33, 17, 2, 4, "#8a8ab0");
  for (const x of [20, 46]) rect(x, 30, 4, 3, "#8d97b5");
  // 本体
  part(() => poly([[8, 33], [60, 33], [62, 38], [61, 56], [57, 61], [11, 61], [7, 56], [6, 38]], BLACK));
  part(() => poly([[11, 34], [57, 34], [59, 42], [9, 42]], ["#101018", "#1a1a28", "#24243a"]), "#515170");
  // 小型マイク2台
  for (const [x, i] of [[17, 0], [51, 1]]) {
    const y = 33 + (i ? bob : -bob) * 0;
    part(() => poly([[x - 6, y - 8], [x + 6, y - 8], [x + 6, y + 6], [x - 6, y + 6]], ["#24243a", "#36364e", "#515170", "#7474a0", "#aaaad0"]));
    part(() => ell(x, y - 3, 3.5, 3.5, ["#0e0e16", "#2c2c42", "#515170"]), "#14141e");
    for (let a = -2; a <= 2; a += 2) for (let b = -2; b <= 2; b += 2) px(x + a, y - 3 + b, "#aaaad0");
    rect(x - 3, y + 3, 6, 1, "#c3ccdf");
    px(x - 5, y - 7, "#e4eaf6"); px(x - 4, y - 7, "#e4eaf6"); px(x - 5, y - 6, "#e4eaf6");
    px(x + 4, y + 3, (f + i * 24) % 48 < 24 ? "#ff6a58" : "#4fe86a");
  }
  // 受信機
  part(() => poly([[27, 27], [41, 27], [42, 40], [26, 40]], ["#2c2c42", "#444464", "#66668c", "#9a9ac0"]));
  part(() => rect(29, 30, 10, 6, "#16286e"), "#14141e");
  for (let i = 0; i < 5; i++) {
    const h = 1 + Math.round(Math.abs(Math.sin(t * 2 + i * 1.3)) * 3);
    rect(29 + i * 2, 36 - h, 1, h, "#4fe8c8");
  }
  rect(32, 25, 4, 2, "#c3ccdf"); rect(32, 38, 4, 1, "#c3ccdf");
  part(() => poly([[8, 41], [60, 41], [61, 56], [57, 60], [11, 60], [7, 56]], BLACK));
  line(9, 43, 58, 43, "#8a8ab0"); line(10, 45, 10, 54, "#7474a0");
  // 順に灯る充電ランプ
  part(() => rect(23, 48, 23, 7, "#0e0e16"), "#515170");
  const n = Math.floor(f / 8) % 6;
  for (let i = 0; i < 3; i++) {
    const on = n >= 3 ? (n === 5 ? false : true) : i <= n;
    const x = 26 + i * 7;
    rect(x, 50, 3, 3, on ? "#4fe86a" : "#1c4a34");
    if (on) { px(x, 50, "#e0ffd0"); px(x - 1, 51, "#1f9a4a"); px(x + 3, 51, "#1f9a4a"); px(x + 1, 49, "#1f9a4a"); px(x + 1, 53, "#1f9a4a"); }
  }
  outline();
  twinkle(f, 24, 58, 7, "#d0ffb0");
  twinkle(f, 40, 8, 25, "#c3ccdf");
  twinkle(f, 8, 52, 18, "#c3ccdf");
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
return wireless_mic_charge_case_16bit;
},
function(){
const park_insect_hotel_post_16bit = (() => {
  // 竹筒と松ぼっくりが詰まる昆虫ホテル柱　12fps・48コマ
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
  const WOOD = ["#4a2814", "#70401e", "#985c2c", "#c08040", "#e4ac68"];
  part(() => cyl(29, 52, 10, 9, WOOD));
  part(() => poly([[11, 22], [57, 22], [57, 54], [11, 54]], WOOD));
  part(() => rect(15, 24, 38, 27, "#3a1e12"), "#4a2814");
  part(() => poly([[13, 23], [34, 8], [55, 23]], ["#3a1e12", "#4a2814"]), null);
  // 仕切り
  part(() => { rect(33, 25, 2, 26, "#c08040"); rect(15, 36, 38, 2, "#c08040"); });
  // 竹筒の束
  function tube(x, y, r) {
    part(() => ell(x, y, r, r, ["#8a6a20", "#c09c38", "#e8c858", "#fff0a0"]), "#3a2408");
    ell(x, y, r - 1.6, r - 1.6, "#2a140c"); px(x + 1, y + 1, "#5a3418");
  }
  for (const [x, y] of [[19, 41], [26, 41], [30, 46], [23, 47], [17, 48]]) tube(x, y, 3.6);
  // 穴あき丸太
  part(() => ell(44, 44, 7.5, 6.5, ["#8a5128", "#b4743a", "#d69a55", "#f0c884"]), "#4a2814");
  arc(44, 44, 5.5, 4.5, 0, 6.3, "#c08848");
  for (const [x, y] of [[41, 42], [46, 41], [44, 46], [48, 45], [40, 46]]) { rect(x, y, 2, 2, "#3a1e12"); px(x, y + 2, "#f9dba3"); }
  // 松ぼっくり
  function cone(x, y) {
    part(() => ell(x, y, 4.5, 5.5, ["#3a1e12", "#5a3218", "#8a5128", "#b4743a"]));
    for (let j = -4; j <= 3; j += 3) for (let i = -3; i <= 3; i += 3) { const d = (j + 4) % 2; px(x + i + d, y + j, "#e4ac68"); px(x + i + d + 1, y + j, "#c08040"); px(x + i + d, y + j + 1, "#3a1e12"); }
  }
  cone(20, 30); cone(28, 31);
  for (const [x, y] of [[39, 28], [47, 28], [43, 32], [50, 33], [38, 33]]) tube(x, y, 3);
  // 三角屋根
  part(() => poly([[6, 23], [34, 5], [62, 23], [59, 27], [34, 12], [9, 27]], ["#7c1a1a", "#a82c24", "#d04830", "#f07048", "#ffa878"]));
  line(9, 22, 34, 6, "#ffa878");
  for (let i = 1; i < 6; i++) { line(34 - i * 5, 6 + i * 3, 33 - i * 5, 9 + i * 3, "#7c1a1a"); line(34 + i * 5, 6 + i * 3, 35 + i * 5, 9 + i * 3, "#7c1a1a"); }
  part(() => ell(34, 17, 3.5, 3.5, ["#70401e", "#c08040", "#f0c884"]));
  ell(34, 17, 1.6, 1.6, "#2a140c");
  // 草と花
  part(() => {
    for (let i = 0; i < 9; i++) {
      const x = 13 + i * 5 + (i > 3 ? 3 : 0), s = Math.round(Math.sin(t + i) * 1);
      poly([[x - 3, 61], [x + s, 54 + (i % 3)], [x + 3, 61]], ["#1c5a34", "#2c8a44", "#4fb852", "#9ae070"]);
    }
  });
  for (const [x, y, c] of [[14, 56, "#ffffff"], [52, 57, "#ff9cc6"], [24, 58, "#ffd23f"]]) { px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); px(x, y, "#f2a922"); }
  // ひょっこり出る黄金のハチ（竹筒の穴から）
  const k = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
  if (k > 0.05) {
    const bx = 26 + Math.round(k * 4), by = 41 - Math.round(k * 2), flap = f % 4 < 2;
    if (k > 0.6) part(() => { ell(bx + 1, by - 6, 2.5, flap ? 4 : 2, ["#a8d0f0", "#d8f0ff", "#ffffff"], -0.3); ell(bx + 5, by - 5, 2.5, flap ? 2 : 4, ["#a8d0f0", "#d8f0ff", "#ffffff"], 0.5); }, "#4a5270");
    part(() => ell(bx, by, 2 + k * 3, 2 + k * 2.6, ["#a86408", "#e39a1c", "#ffc82e", "#fff1a8"]));
    if (k > 0.6) { line(bx + 2, by - 3, bx + 2, by + 3, "#3a2008"); px(bx - 2, by - 5, K); px(bx - 3, by - 6, K); px(bx + 1, by - 5, K); }
    rect(bx - 3, by - 2, 2, 2, K); rect(bx, by - 2, 1, 2, K); px(bx - 3, by - 2, W);
    px(bx - 2, by + 1, "#ff7a5a");
  }
  outline();
  twinkle(f, 2, 57, 10, "#ffe45c");
  twinkle(f, 26, 10, 11, "#ffe45c");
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
return park_insect_hotel_post_16bit;
},
function(){
const reuleaux_triangle_drill_16bit = (() => {
  // おむすび型が四角を掘るルーロー三角　12fps・48コマ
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
  const w = 42, L = 13, R = w / Math.sqrt(3);
  function pose(k) {
    const a = k / 48 * Math.PI * 2 / 3 - Math.PI / 2;
    const v = [0, 1, 2].map(i => [Math.cos(a + i * Math.PI * 2 / 3) * R, Math.sin(a + i * Math.PI * 2 / 3) * R]);
    // 定幅図形の支点を四角の左上へ合わせる
    let mx = 99, my = 99;
    for (let i = 0; i < 3; i++) {
      const c = v[i], p = v[(i + 1) % 3], q = v[(i + 2) % 3];
      const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]);
      let d = Math.atan2(q[1] - c[1], q[0] - c[0]) - a0;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      for (let j = 0; j <= 20; j++) {
        const b = a0 + d * j / 20;
        mx = Math.min(mx, c[0] + Math.cos(b) * w); my = Math.min(my, c[1] + Math.sin(b) * w);
      }
    }
    const cx = L - mx, cy = L - my;
    return { cx, cy, v: v.map(p => [p[0] + cx, p[1] + cy]) };
  }
  const BLUE = ["#14286a", "#1f48a8", "#2f74dc", "#56a6f8", "#a8dcff"];
  part(() => {
    poly([[6, 6], [62, 6], [62, 62], [6, 62]], BLUE);
  });
  part(() => rect(L - 1, L - 1, w + 2, w + 2, "#10183a"), "#a8dcff");
  for (let i = L + 3; i < L + w; i += 7) for (let j = L + 3; j < L + w; j += 7) px(i, j, "#2c3a70");
  for (const [x, y] of [[9, 9], [58, 9], [9, 58], [58, 58]]) {
    part(() => ell(x, y, 1.8, 1.8, ["#5b6482", "#c3ccdf", "#ffffff"]), "#14286a");
  }
  line(8, 7, 58, 7, "#a8dcff"); line(7, 8, 7, 56, "#a8dcff");
  const now = pose(f);
  part(() => area(L - 1, L - 1, L + w + 1, L + w + 1, (x, y) => {
    let far = 0;
    for (const p of now.v) far = Math.max(far, Math.hypot(x - p[0], y - p[1]));
    if (far > w + 0.4) return null;
    const l = 0.6 - ((x - now.cx) * 0.5 + (y - now.cy) * 0.7) / 40 + (far > w - 2.5 ? -0.22 : 0);
    return ["#7c0e28", "#b01830", "#e0303c", "#ff5c54", "#ff9480"][Math.max(0, Math.min(4, Math.floor(l * 5)))];
  }));
  // 頂点がなぞる角丸四角の軌跡
  for (let i = 0; i < 3; i++) {
    for (let k = 14; k >= 0; k -= 2) {
      const p = pose((f - k + 48) % 48).v[i];
      const old = pose((f - k + 48) % 48);
      if (k) { px(p[0] + (old.cx - p[0]) * 0.07, p[1] + (old.cy - p[1]) * 0.07, k < 7 ? "#fff1a8" : "#f2a922"); }
    }
    const p = now.v[i];
    part(() => ell(p[0] + (now.cx - p[0]) * 0.1, p[1] + (now.cy - p[1]) * 0.1, 2.2, 2.2, ["#c87814", "#ffd23f", "#fff8c0"]), "#5a2408");
  }
  const c = [Math.round(now.cx), Math.round(now.cy)];
  part(() => ell(c[0], c[1], 4, 4, ["#5b6482", "#8d97b5", "#c3ccdf", "#ffffff"]));
  rect(c[0] - 2, c[1], 5, 1, K); rect(c[0], c[1] - 2, 1, 5, K);
  arc(now.cx, now.cy, 9, 9, 3.5, 4.5, "#ffd0c0");
  outline();
  twinkle(f, 10, 60, 8, "#ffe45c");
  twinkle(f, 34, 8, 60, "#ffe45c");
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
return reuleaux_triangle_drill_16bit;
},
function(){
const biolum_dino_tide_shore_16bit = (() => {
  // 波打ち際が蒼白く光る夜光虫の砂浜　12fps・48コマ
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
  const push = 0.5 - 0.5 * Math.cos(t);
  const front = v => 0.3 + 0.36 * push + Math.sin(v * 11 + t * 2) * 0.035 + Math.sin(v * 5 - t) * 0.03;
  // 砂と海の側面
  part(() => poly([[6, 33], [34, 50], [34, 62], [6, 45]], ["#141430", "#1c1c40", "#262650"]));
  part(() => poly([[34, 50], [62, 33], [62, 45], [34, 62]], ["#0e0e26", "#141432", "#1c1c40"]));
  area(6, 34, 34, 49, (x, y) => {
    const top = 33 + (x - 6) * 17 / 28;
    return y > top && y < top + 4 ? (y < top + 2 ? "#2450a8" : "#183078") : null;
  });
  for (let i = 0; i < 22; i++) px(9 + (i * 17) % 50, 45 + (i * 5) % 9 + Math.max(0, 6 - Math.abs((9 + (i * 17) % 50) - 34) / 4), i % 3 ? "#3a3a70" : "#55558c");
  // 上面
  part(() => area(6, 16, 62, 50, (x, y) => {
    const a = (x - 6) / 56, b = (y - 33) / 34;
    const u = a + b, v = a - b;
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    const s = front(v), d = u - s;
    if (d < -0.16) return Math.sin(u * 40 - t * 3 + v * 9) > 0.82 ? "#2a78d0" : d < -0.3 ? "#0c1c58" : "#12307a";
    if (d < -0.07) return Math.sin(v * 30 + u * 14) > 0.3 ? "#1c70d8" : "#1850b0";
    if (d < -0.03) return "#28c8ff";
    if (d < 0.015) return (x + y + f) % 5 < 3 ? "#d8fcff" : "#7cf0ff";
    if (d < 0.05) return (x * 3 + y) % 4 ? "#22a0f0" : "#7cf0ff";
    const wet = u < 0.72 + Math.sin(v * 9) * 0.03;
    const n = (x * 7 + y * 13) % 17;
    if (wet) return n === 0 ? "#4a70c0" : n < 3 ? "#36448a" : "#2e3a7a";
    return n === 0 ? "#9a94c0" : n < 3 ? "#5c588c" : "#4a477a";
  }), "#0a0a1e");
  // 残る青い光粒
  for (let i = 0; i < 26; i++) {
    const v = ((i * 37) % 100) / 110 + 0.05;
    const u = 0.42 + ((i * 53) % 100) / 100 * 0.32;
    const x = 6 + (u + v) / 2 * 56, y = 33 + (u - v) / 2 * 34;
    const phase = (f + i * 2) % 48;
    if (u > front(v) + 0.05 && f > 12 && (phase % 8) < 5) {
      px(x, y, u - front(v) < 0.2 ? "#a8f8ff" : "#2cb0f0");
      if (i % 4 === 0) { px(x - 1, y, "#2868c8"); px(x + 1, y, "#2868c8"); px(x, y - 1, "#2868c8"); px(x, y + 1, "#2868c8"); }
    }
  }
  line(7, 33, 34, 16, "#3a5ab0");
  // 小石と貝
  part(() => ell(48, 33, 2.6, 1.8, ["#34345c", "#55558c", "#8a8ac0"]), "#14142e");
  part(() => ell(40, 42, 3, 2.2, ["#7a5a90", "#b890c0", "#f0d0e8"]), "#14142e");
  px(39, 42, "#7a5a90"); px(41, 42, "#7a5a90"); px(40, 43, "#7a5a90");
  outline();
  // 月と舞う蛍光
  part(() => area(46, 6, 60, 20, (x, y) => (Math.hypot(x - 53, y - 13) <= 6 && Math.hypot(x - 50, y - 11) > 5) ? "#fff1a8" : null), "#8a7a40");
  twinkle(f, 0, 16, 14, "#a8f8ff", "#12307a");
  twinkle(f, 14, 30, 9, "#d8fcff", "#12307a");
  twinkle(f, 24, 22, 27, "#7cf0ff", "#0c1c58");
  twinkle(f, 34, 38, 24, "#a8f8ff", "#0c1c58");
  for (let i = 0; i < 5; i++) {
    const k = (f + i * 10) % 24;
    const x = 13 + i * 8, y = 30 - (i % 2) * 6 - k * 0.4;
    if (k < 14) part(() => px(x, y, "#a8f8ff"), "#1850b0");
  }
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
return biolum_dino_tide_shore_16bit;
},
function(){
const bg_sky_windmill_island_16bit = (() => {
  // 雲海に浮かぶ岩島で白い風車が回る景　12fps・48コマ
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
  // 空のパネル
  part(() => area(6, 6, 61, 61, (x, y) => {
    const dx = Math.max(0, Math.abs(x - 33.5) - 20), dy = Math.max(0, Math.abs(y - 33.5) - 20);
    if (dx * dx + dy * dy > 62) return null;
    const k = (y - 6) / 56 + ((x + y) % 2 ? 0.035 : -0.035);
    return ["#3f8ce0", "#58a6ee", "#74bef6", "#96d4fa", "#bce8fc", "#dcf6ff"][Math.max(0, Math.min(5, Math.floor(k * 7)))];
  }));
  const CLOUD = ["#a8c4ec", "#c8dcf6", "#e8f2fe", "#ffffff"];
  function cloud(x, y, s) {
    for (const [dx, dy, r] of [[-5, 1, 3], [0, -1, 4.5], [5, 1, 3.2]]) ell(x + dx * s, y + dy * s, r * s + 0.5, r * s * 0.75 + 0.3, CLOUD);
  }
  const bob = Math.round(Math.sin(t) * 1.4);
  part(() => cloud(13 + ((f / 48) * 8), 16, 0.7), null);
  part(() => cloud(55 - (f / 48) * 6, 29, 0.6), null);
  // 浮島
  part(() => poly([[16, 43 + bob], [52, 43 + bob], [47, 49 + bob], [42, 50 + bob], [37, 58 + bob], [31, 53 + bob], [26, 54 + bob], [21, 49 + bob]], ["#4a2a20", "#6e4230", "#946044", "#b8845c", "#d8a874"]));
  for (const [x, y] of [[25, 48], [36, 49], [43, 46], [31, 51], [20, 46]]) { line(x, y + bob, x + 3, y + 1 + bob, "#4a2a20"); px(x, y - 1 + bob, "#d8a874"); }
  part(() => ell(34, 43 + bob, 20, 4.5, ["#1c6a34", "#2c9a40", "#4fc24c", "#8ae060", "#c8f488"]), "#174a2a");
  for (let i = 0; i < 9; i++) rect(17 + i * 4, 45 + bob + (i % 2), 2, 3, "#2c9a40");
  // 木
  part(() => cap(19, 42 + bob, 19, 37 + bob, 1, 1, ["#5a2f16", "#8a5128"]));
  part(() => { ell(19, 35 + bob, 5, 4.5, ["#14502a", "#1f7a38", "#34a844", "#78d45c"]); });
  for (const [x, y, c] of [[24, 43, "#ffffff"], [49, 42, "#ff9cc6"], [45, 45, "#ffd23f"], [28, 45, "#ffd23f"]]) { px(x, y + bob, c); px(x + 1, y + bob, c); }
  // 風車小屋
  part(() => poly([[31, 26 + bob], [43, 26 + bob], [46, 43 + bob], [28, 43 + bob]], ["#b89878", "#dcc4a0", "#f4e4c4", "#fffaea"]));
  for (const [x, y] of [[32, 31], [40, 36], [31, 39]]) rect(x, y + bob, 3, 1, "#c8a880");
  part(() => poly([[28, 27 + bob], [33, 17 + bob], [41, 17 + bob], [46, 27 + bob]], ["#8c1a24", "#bd2c30", "#e84838", "#ff7a58", "#ffb090"]));
  line(30, 24 + bob, 44, 24 + bob, "#8c1a24"); line(32, 21 + bob, 42, 21 + bob, "#8c1a24");
  part(() => { rect(35, 37 + bob, 5, 6, "#8a5128"); rect(36, 36 + bob, 3, 1, "#8a5128"); }, "#4a2814");
  px(38, 40 + bob, "#ffd23f");
  // 回る白い羽根
  const hx = 37, hy = 24 + bob;
  for (let i = 0; i < 4; i++) {
    const a = f / 48 * Math.PI / 2 + i * Math.PI / 2 + 0.25;
    const c = Math.cos(a), s = Math.sin(a);
    part(() => poly([[hx + c * 4 - s * 0.5, hy + s * 4 + c * 0.5], [hx + c * 16 - s * 0.5, hy + s * 16 + c * 0.5], [hx + c * 15 - s * 5.5, hy + s * 15 + c * 5.5], [hx + c * 5 - s * 4.5, hy + s * 5 + c * 4.5]], ["#c8dcf6", "#eef6ff", "#ffffff"]), "#3c4a72");
    line(hx, hy, hx + c * 16, hy + s * 16, "#8a5128");
    line(hx + c * 6 - s * 2.5, hy + s * 6 + c * 2.5, hx + c * 14 - s * 3, hy + s * 14 + c * 3, "#a8c4ec");
  }
  part(() => ell(hx, hy, 2.4, 2.4, ["#8a5a08", "#f2b81c", "#fff2a0"]));
  // 雲海と裾の小雲
  const d = Math.round(f / 4);
  part(() => {
    for (let i = 0; i < 7; i++) {
      const x = 14 + i * 6.6, r = 5.6 + (i % 2) * 0.6;
      ell(x + Math.sin(t + i) * 1.2, 56 + (i % 2), r, 4.5, CLOUD);
    }
    rect(12, 57, 45, 4, "#e8f2fe");
  }, "#7a9cd0");
  part(() => cloud(14 + d * 1.0, 49, 0.62), "#7a9cd0");
  part(() => cloud(55 - d * 0.8, 50, 0.55), "#7a9cd0");
  // 鳥
  const wing = f % 12 < 6 ? 1 : 0;
  for (const [x, y] of [[13, 24], [18, 28]]) { const bx = x + Math.round(Math.sin(t) * 2); px(bx, y, K); px(bx - 1, y - wing, K); px(bx + 1, y - wing, K); px(bx - 2, y - wing, K); px(bx + 2, y - wing, K); }
  outline();
  twinkle(f, 10, 52, 12, "#ffffff", "#58a6ee");
  twinkle(f, 32, 14, 11, "#fff1a8", "#3f8ce0");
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
return bg_sky_windmill_island_16bit;
},
function(){
const medical_ekg_suction_bulbs_16bit = (() => {
  // 胸に吸着する青い心電図吸着球　12fps・48コマ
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
  const BULB = ["#12588c", "#1c84bc", "#2cb4e4", "#62d8f8", "#a8f0ff", "#e8fcff"];
  const METAL = ["#4a5270", "#6d7694", "#9aa4c0", "#c8d0e4", "#eef2fb", "#ffffff"];
  const squeeze = (k) => k < 4 ? k / 4 : k < 10 ? 1 : k < 16 ? (16 - k) / 6 : k < 20 ? -0.25 * Math.sin((k - 16) / 4 * Math.PI) : 0;
  // ケーブル
  part(() => {
    for (let i = 0; i <= 50; i++) {
      const u = i / 50;
      rect(Math.round(30 + u * 19), Math.round(53 + Math.sin(u * Math.PI) * 4 - u * 9), 2, 2, i % 8 < 4 ? "#e8b84a" : "#c88a1c");
    }
  });
  function unit(x, y, s, phase) {
    const q = squeeze((f + phase) % 48);
    const rx = 13 * s * (1 + q * 0.14), ry = 13 * s * (1 - q * 0.26);
    // 金属カップ
    part(() => ell(x, y + 11 * s, 13 * s, 5.5 * s, METAL));
    part(() => cyl(Math.round(x - 9 * s), Math.round(y + 4 * s), Math.round(18 * s) + 1, Math.round(8 * s), METAL));
    part(() => ell(x, y + 4 * s, 9 * s, 3 * s, METAL));
    arc(x, y + 11 * s, 11 * s, 4 * s, 0.4, 2.7, "#4a5270");
    arc(x, y + 11 * s, 12 * s, 4.6 * s, 3.3, 4.2, W);
    const g = (f + phase) % 24;
    if (g < 12) { const gx = x - 8 * s + g * 1.4 * s; rect(Math.round(gx), Math.round(y + 6 * s), 2, Math.round(5 * s), W); }
    // 首
    part(() => cyl(Math.round(x - 4 * s), Math.round(y - 1), Math.round(8 * s), Math.round(5 * s), BULB.slice(0, 4)));
    part(() => cyl(Math.round(x - 5 * s), Math.round(y + 2 * s), Math.round(10 * s), 2, METAL));
    // ゴム球
    const cy = y + 1 - ry;
    part(() => ell(x, cy, rx, ry, BULB));
    ell(x - rx * 0.4, cy - ry * 0.4, 2.4 * s, 1.8 * s, W);
    px(x - rx * 0.55, cy + ry * 0.1, "#e8fcff");
    arc(x, cy, rx * 0.75, ry * 0.75, 0.4, 1.4, "#a8f0ff");
    if (q > 0.6) { arc(x, cy + ry * 0.2, rx * 0.5, ry * 0.3, 0.5, 2.6, "#1c84bc"); line(x - rx - 3, cy - 2, x - rx - 2, cy + 1, "#2cb4e4"); line(x + rx + 3, cy - 2, x + rx + 2, cy + 1, "#2cb4e4"); }
  }
  unit(47, 32, 0.74, 24);
  unit(23, 41, 1, 0);
  outline();
  // 心拍の波形
  const pts = [[39, 55], [43, 55], [45, 53], [47, 58], [50, 48], [53, 57], [55, 55], [60, 55]];
  part(() => path(pts, "#4fe86a"), "#12402a");
  const i = Math.floor((f % 24) / 24 * pts.length);
  spark(pts[i][0], pts[i][1], 2, "#d0ffb0", "#12402a");
  twinkle(f, 6, 56, 13, "#a8f0ff");
  twinkle(f, 30, 11, 14, "#ffe45c");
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
return medical_ekg_suction_bulbs_16bit;
},
function(){
const human_lacrimal_gland_16bit = (() => {
  // 涙を育む目尻の淡紅涙腺　12fps・48コマ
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
  const GLAND = ["#8c2a50", "#c04870", "#e87090", "#ff9cb0", "#ffd0d8"];
  // まぶたの肌
  part(() => ell(29, 40, 23, 18, ["#c87868", "#e8a088", "#ffc4a8", "#ffdcc8"]));
  // 白い眼球
  part(() => ell(29, 40, 19, 14.5, ["#a8b4d8", "#ccd8f0", "#eef4ff", "#ffffff"]), "#8a3a48");
  const look = Math.round(Math.sin(t) * 2);
  part(() => ell(28 + look, 40, 9, 9, ["#1c3a60", "#2a6090", "#3c92b8", "#70c8d8"]), "#14283c");
  ell(28 + look, 40, 4.5, 4.5, "#14182c");
  rect(24 + look, 35, 4, 3, W); rect(31 + look, 43, 2, 2, "#d8f4ff");
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.5; px(28 + look + Math.cos(a) * 7, 40 + Math.sin(a) * 7, "#a8e8e8"); }
  line(13, 37, 17, 39, "#ff8fa0"); line(13, 45, 16, 43, "#ff8fa0"); px(15, 38, "#ff8fa0"); line(43, 46, 40, 45, "#ff8fa0");
  // まぶたの線とまつ毛
  const blink = f >= 40 && f < 43;
  if (blink) {
    part(() => ell(29, 40, 19.5, 15, ["#c87868", "#e8a088", "#ffc4a8", "#ffdcc8"]), "#8a3a48");
    arc(29, 36, 18, 8, 0.25, 2.9, K, 2);
    for (let i = 0; i < 5; i++) line(17 + i * 6, 43 + (i % 4 ? 2 : 0), 16 + i * 6, 47 + (i % 4 ? 2 : 0), K);
  } else {
    arc(29, 41, 20, 16, 3.45, 5.95, K, 2);
    for (let i = 0; i < 5; i++) { const a = 3.7 + i * 0.45; line(29 + Math.cos(a) * 20, 41 + Math.sin(a) * 16, 28 + Math.cos(a) * 24, 41 + Math.sin(a) * 20, K); }
  }
  // 涙腺（アーモンド形の腺体）
  const beat = f % 24 < 6 ? 0.6 : 0;
  part(() => ell(47, 18, 13 + beat, 8 + beat, GLAND, -0.45), "#5a1430");
  for (const [x, y, r] of [[40, 21, 3], [45, 17, 3.5], [51, 14, 3.2], [48, 21, 3], [54, 19, 2.6], [56, 13, 2.2]]) {
    part(() => ell(x, y, r, r, ["#c04870", "#e87090", "#ff9cb0", "#ffd0d8", "#fff0f2"]), "#a83860");
  }
  // 導管
  part(() => { path([[39, 24], [38, 28]], "#ff9cb0", 2); path([[44, 25], [44, 29]], "#e87090", 2); }, "#5a1430");
  outline();
  // 涙のしずく
  const k = f % 24;
  const drop = (x, y, r) => {
    part(() => {
      ell(x, y, r, r, ["#1c84bc", "#2cb4e4", "#8ce4ff", "#e8fcff"]);
      poly([[x - r + 0.5, y - r * 0.4], [x, y - r * 2.2], [x + r - 0.5, y - r * 0.4]], ["#2cb4e4", "#8ce4ff"]);
    }, "#12406c");
    px(x - 1, y - 1, W);
  };
  if (k < 9) drop(50, 29, 1 + k * 0.38);
  else drop(50 + (k - 9) * 0.45, 29 + Math.pow(k - 9, 1.3) * 0.9, 4);
  if (k >= 20) { spark(58, 55, 2, "#8ce4ff", "#12406c"); px(52, 56, "#2cb4e4"); px(61, 52, "#2cb4e4"); }
  twinkle(f, 4, 11, 15, "#8ce4ff", "#12406c");
  twinkle(f, 28, 24, 12, "#ffd0d8");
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
return human_lacrimal_gland_16bit;
},
function(){
const web_sticky_header_pin_16bit = (() => {
  // 上部に留まり続ける固定ヘッダーUI　12fps・48コマ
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
  part(() => area(6, 7, 61, 60, (x, y) => {
    const dx = Math.max(0, Math.abs(x - 33.5) - 24), dy = Math.max(0, Math.abs(y - 33.5) - 23);
    return dx * dx + dy * dy > 14 ? null : "#eef2fb";
  }));
  // 流れる下の行
  const scroll = Math.floor(f / 2) % 24;
  for (let i = 0; i < 6; i++) {
    const y = 22 + i * 12 - scroll;
    const alt = i % 2;
    for (let j = 0; j < 9; j++) {
      const yy = y + j;
      if (yy < 21 || yy > 57) continue;
      rect(8, yy, 47, 1, j === 0 ? "#dce2f0" : j === 8 ? "#aab4d0" : "#c8d0e4");
    }
    const put = (x, yy, w, h, c) => { for (let j = 0; j < h; j++) if (yy + j >= 21 && yy + j <= 57) rect(x, yy + j, w, 1, c); };
    put(11, y + 2, 6, 5, alt ? "#62c8a0" : "#ffb460");
    put(11, y + 2, 6, 1, alt ? "#b6f5d8" : "#ffe0a8");
    put(20, y + 2, alt ? 27 : 31, 2, "#6d7694");
    put(20, y + 6, alt ? 19 : 14, 1, "#8d97b5");
  }
  // スクロールバー
  rect(57, 22, 3, 36, "#dce2f0");
  const sb = 24 + Math.round(scroll * 0.75);
  rect(57, sb, 3, 13, "#6d7694"); rect(57, sb, 1, 13, "#9aa4c0");
  // 固定ヘッダー
  part(() => {
    area(7, 8, 60, 19, (x, y) => {
      if ((x < 9 || x > 58) && y < 10) return null;
      return y < 10 ? "#8cd0ff" : y < 16 ? "#3f96f0" : y < 18 ? "#2a74d0" : "#1c54a4";
    });
  }, "#14286a");
  rect(8, 21, 52, 1, "#8890b0");
  for (const [x, c] of [[10, "#ff6a58"], [15, "#ffd23f"], [20, "#4fe86a"]]) { rect(x, 12, 3, 3, c); px(x, 12, W); }
  rect(27, 12, 17, 3, "#bce4ff"); rect(27, 12, 17, 1, W);
  const g = (f * 3) % 96 - 8;
  for (let y = 9; y < 19; y++) for (let d = 0; d < 3; d++) { const x = g + 18 - y + d; if (x >= 8 && x <= 59) px(x, y, d === 1 ? W : "#c8ecff"); }
  // 赤いピン
  const b = f % 24 < 12 ? [0, 0, 1, 1, 2, 2, 2, 2, 1, 1, 0, 0][f % 12] : 0;
  part(() => cap(52, 17 - b, 49, 23 - b, 0.8, 0.5, ["#6d7694", "#c3ccdf", "#ffffff"]), "#3a4260");
  part(() => {
    ell(53, 16 - b, 5, 2.6, ["#8c1230", "#c11d3c", "#ff4f5e", "#ff8f8a"], -0.55);
    cap(54, 14 - b, 56, 10 - b, 2.4, 2.4, ["#8c1230", "#c11d3c", "#ff4f5e", "#ff8f8a", "#ffd8cc"]);
    ell(56, 9 - b, 4, 3.2, ["#8c1230", "#c11d3c", "#ff4f5e", "#ff8f8a", "#ffd8cc"], -0.55);
  }, "#4a0a1c");
  px(54, 8 - b, W); px(55, 7 - b, W);
  outline();
  twinkle(f, 14, 37, 9, "#ffe45c");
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
return web_sticky_header_pin_16bit;
}
]);
