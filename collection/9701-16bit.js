window.pixelBatch("9701-16bit",[
function(){
const food_hamburg_plate_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // デミグラスハンバーグ　12fps・48コマ
  const WOOD = ["#6a3218", "#8a4a22", "#aa622e", "#c87e3c", "#e29c54"];
  const IRON = ["#181220", "#2a2436", "#403a50", "#5e5872", "#8a84a2"];
  const MEAT = ["#3e170a", "#5c250e", "#7e3614", "#9e4a1c", "#bc662a"];
  const SAUCE = ["#300a0e", "#4e1210", "#701e12", "#983418", "#c65a26", "#ee8a46"];
  const EGGW = ["#bdb6d6", "#dcd8ec", "#f4f2fc", "#ffffff"];
  const YOLK = ["#da6a00", "#f29200", "#ffb612", "#ffd63a", "#ffef7a"];
  const GREEN = ["#123f1c", "#1f6a28", "#2f9434", "#55bb42", "#94dd5c"];
  const CARROT = ["#a8360a", "#d4520c", "#f47414", "#ff9a2c", "#ffc25a"];

  function scene(f) {
    part(() => { ell(36, 56, 30, 11, "#4a2214"); flat(36, 53, 30, 11, WOOD, 1); });
    for (const [x, y, w] of [[8, 54, 6], [55, 59, 7], [23, 63, 10], [58, 50, 5]]) line(x, y, x + w, y, "#7c3f20");
    dish(36, 48, 27, 13, 3, [IRON[1], IRON[2], IRON[3], IRON[4]], [IRON[0], IRON[1], IRON[1], IRON[2]], [IRON[0], IRON[1]]);
    part(() => flat(30, 52, 19, 5, SAUCE.slice(1, 4), 1), SAUCE[0]);
    part(() => {
      poly([[49, 42], [57, 42], [55, 49], [51, 49]], ["#5c8a24", "#8ab83c", "#b4d860"]);
      ell(48, 39, 5, 4.5, GREEN); ell(56, 40, 5, 4.5, GREEN); ell(52, 35, 5.5, 5, GREEN);
      for (let i = 0; i < 30; i++) {
        const x = 44 + Math.floor(hash(i, 1) * 16), y = 31 + Math.floor(hash(i, 2) * 12);
        if (has(x, y)) px(x, y, i % 2 ? GREEN[4] : GREEN[1]);
      }
    }, "#0c2c12");
    for (const [x, y] of [[54, 47], [48, 53]]) {
      part(() => {
        ell(x, y + 2, 5.5, 3.5, CARROT[0]); ell(x, y, 5.5, 3.5, CARROT);
        line(x - 2, y, x + 2, y, CARROT[1]); line(x, y - 1, x, y + 1, CARROT[1]);
        px(x - 3, y - 1, "#ffe0a0"); px(x - 2, y - 2, "#ffe0a0");
      }, "#6a1c04");
    }
    part(() => {
      for (let k = 6; k > 0; k--) ell(28, 43 + k, 16, 8.5, k > 3 ? MEAT[0] : MEAT[1]);
      ell(28, 43, 16, 8.5, MEAT, 1.2);
      for (let i = 0; i < 40; i++) {
        const x = 13 + Math.floor(hash(i, 3) * 31), y = 45 + Math.floor(hash(i, 4) * 12);
        if (has(x, y)) px(x, y, i % 3 ? MEAT[0] : MEAT[3]);
      }
    }, "#220a04");
    part(() => {
      const c = SAUCE.slice(0, 5);
      ell(28, 40, 14, 6, c, 0.8);
      ell(19, 43, 5, 3.5, c); ell(37, 43, 5.5, 3.5, c); ell(27, 44, 5, 3, c);
      cap(17, 43, 17, 47, 2.6, 1.8, c);
      cap(40, 43, 40, 48, 2.4, 1.8, c);
      cap(25, 44, 25, 47, 2.2, 1.6, c);
    }, SAUCE[0]);
    path([[16, 42], [18, 39], [21, 37]], SAUCE[5]); px(40, 47, SAUCE[5]); px(17, 46, SAUCE[5]); px(38, 42, SAUCE[5]); px(39, 42, SAUCE[5]);
    const j = f % 24 < 3 ? 1 : 0;
    part(() => {
      poly([[19, 37], [21, 32], [27, 28], [33, 30], [41, 30], [44, 35], [40, 40], [34, 41], [30, 44], [25, 41], [21, 42]], EGGW, 0.8);
    }, "#6a4058");
    line(26, 41, 30, 43, "#e4a44c"); line(34, 40, 40, 39, "#e4a44c"); px(20, 41, "#e4a44c");
    part(() => ell(31, 35 - j, 6.5, 4.8 + j * 0.4, YOLK), "#b4580a");
    rect(28, 32 - j, 2, 2, W); px(30, 32 - j, "#fff6c8");
    shine((f * 3) % 96 + 8, 37, 54, SAUCE);
    [[11, 49], [62, 45], [41, 59], [14, 55]].forEach(([x, y], i) => {
      const t = (f + i * 3) % 12;
      if (t < 4) { px(x, y - t, "#ffe66d"); px(x + (i % 2 ? 2 : -2), y - 1 - t, "#ff9a2c"); }
    });
    steam(17, 29, 18, f, 0);
    steam(33, 25, 19, f, 1);
    steam(46, 27, 16, f, 2);
    twinkle(f, 10, 39, 34);
    twinkle(f, 34, 22, 45);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_hamburg_plate_16bit;
},
function(){
const food_yakitori_set_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // たれ焼き鳥三本　12fps・48コマ
  const STICK = ["#8a5a22", "#c2903e", "#e8c070", "#ffe8b0"];
  const CHICK = ["#5a1e06", "#86340a", "#b25410", "#d87c1c", "#f4a636", "#ffd070"];
  const TSUK = ["#300a04", "#501606", "#74260a", "#9a3a0e", "#c25a18", "#ee8a2e"];
  const NEGI = ["#6e9050", "#a0c272", "#d0eaa6", "#f2fcd6", "#ffffff"];

  function stick(y) {
    part(() => {
      line(8, y + 1, 63, y - 2, STICK[2]);
      line(8, y + 2, 63, y - 1, STICK[1]);
      line(8, y + 1, 14, y + 1, STICK[3]);
    }, "#4a2a10");
  }
  function scene(f) {
    part(() => poly([[6, 55], [66, 55], [64, 62], [8, 62]], [PLATE[0], PLATE[1]]));
    part(() => poly([[12, 25], [60, 25], [66, 56], [6, 56]], PLATE.slice(2), 0.6));
    poly([[14, 28], [58, 28], [63, 53], [9, 53]], "#bcbad6");
    poly([[15, 29], [58, 29], [62, 53], [10, 53]], PLATE.slice(2), 0.8);
    line(12, 26, 8, 52, W); line(20, 59, 52, 59, PLATE[3]);
    part(() => {
      poly([[8, 29], [12, 26], [13, 28], [17, 23], [20, 28], [25, 27], [23, 33], [27, 36], [21, 38], [20, 42], [15, 39], [9, 40], [11, 35]], ["#14461e", "#1e6a2a", "#2f9436", "#5cbe48"]);
      line(11, 29, 23, 38, "#9ee070"); line(15, 32, 16, 28, "#9ee070"); line(18, 34, 22, 32, "#9ee070");
    }, "#0e3014");
    stick(33);
    [[22, 0], [30, 1], [37, 0], [45, 1], [52, 0]].forEach(([x, t]) => {
      const y = 33 - Math.round((x - 36) / 18);
      part(() => {
        if (t) {
          cap(x, y - 3, x, y + 3, 2.9, 2.9, NEGI);
          line(x - 3, y - 1, x + 3, y - 2, "#b46c18"); line(x - 3, y + 3, x + 3, y + 2, "#b46c18");
          line(x - 2, y - 5, x + 1, y - 5, "#8cc83c");
        } else {
          poly([[x - 5, y - 2], [x - 2, y - 5], [x + 3, y - 4], [x + 5, y - 1], [x + 3, y + 4], [x - 2, y + 5], [x - 5, y + 2]], CHICK, 1.2);
          line(x - 1, y + 3, x + 3, y, CHICK[0]);
          px(x - 3, y - 2, "#fff0c0"); px(x - 2, y - 3, "#fff0c0");
        }
      }, "#3a1402");
    });
    stick(43);
    part(() => {
      cap(23, 43, 50, 41, 4.6, 4.6, TSUK, 0.8);
      for (const x of [31, 41]) {
        const y = 43 - Math.round((x - 23) * 2 / 27);
        path([[x - 1, y - 4], [x + 1, y], [x, y + 4]], TSUK[0]);
        path([[x, y - 3], [x + 2, y], [x + 1, y + 3]], TSUK[4]);
      }
      line(23, 40, 28, 39, "#ffc070"); line(34, 39, 38, 38, "#ffc070"); line(44, 38, 48, 38, "#ffc070");
      for (const [x, y] of [[25, 43], [28, 45], [35, 42], [37, 44], [45, 42], [48, 40], [40, 40]]) { px(x, y, "#fff4d0"); px(x + 1, y, "#e8c890"); }
    }, "#2c0c02");
    stick(52);
    [23, 32, 42, 51].forEach((x, i) => {
      const y = 52 - Math.round((x - 36) / 18) + (i % 2);
      part(() => {
        poly(i % 2 ? [[x - 5, y - 4], [x + 1, y - 5], [x + 5, y - 2], [x + 4, y + 4], [x - 1, y + 3], [x - 4, y + 5]] : [[x - 4, y - 3], [x + 1, y - 6], [x + 4, y - 3], [x + 5, y + 2], [x, y + 5], [x - 5, y + 2]], CHICK, 1);
        line(x - 2, y - 3, x + 2, y + 3, CHICK[0]); line(x - 1, y - 3, x + 3, y + 3, CHICK[1]);
        px(x - 3, y - 1, "#fff0c0"); px(x - 3, y - 2, "#fff0c0"); px(x + 2, y - 3, CHICK[5]);
      }, "#3a1402");
    });
    for (const [x, y] of [[18, 46], [57, 46], [29, 57], [30, 57], [45, 56]]) px(x, y, "#b4681c");
    shine((f * 3) % 96 + 10, 28, 58, CHICK);
    shine((f * 3) % 96 + 10, 37, 48, TSUK);
    steam(21, 27, 16, f, 0);
    steam(36, 26, 19, f, 1);
    steam(51, 27, 15, f, 2);
    twinkle(f, 6, 35, 40);
    twinkle(f, 22, 50, 30);
    twinkle(f, 38, 22, 49);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_yakitori_set_16bit;
},
function(){
const food_fried_shrimp_plate_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // エビフライ三本　12fps・48コマ
  const CRUMB = ["#7c3806", "#a6560c", "#ce7a14", "#e89c22", "#fabc3e", "#ffdc80"];
  const TAIL = ["#7a0e14", "#b4181c", "#e23424", "#ff6a38", "#ffa060"];
  const CAB = ["#5c9a3c", "#86c052", "#b4de74", "#d8f2a0", "#f2fccc"];

  function ebi(x0, y0, x1, y1) {
    part(() => poly([[x1 - 2, y1 - 2], [x1, y1 - 8], [x1 + 3, y1 - 6], [x1 + 5, y1 - 9], [x1 + 5, y1 - 4], [x1 + 8, y1 - 4], [x1 + 6, y1 - 1], [x1 + 8, y1 + 1], [x1 + 2, y1 + 2]], TAIL, 0.8), "#4a0408");
    line(x1 + 1, y1 - 2, x1 + 2, y1 - 6, "#ffb070"); line(x1 + 2, y1 - 1, x1 + 6, y1 - 3, TAIL[0]);
    part(() => {
      cap(x0, y0, x1, y1, 4.8, 3.6, CRUMB, 1.6);
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, w = (4.8 - 1.2 * t) * 0.7, s = i % 2 ? 1 : -1;
        ell(x + s * w, y + s * w, 1.3, 1.3, s < 0 ? CRUMB[4] : CRUMB[2]);
      }
      speckle(0.12, CRUMB[5], 1);
      speckle(0.1, CRUMB[1], 4);
    }, "#5a2404");
  }
  function scene(f) {
    dish(36, 48, 30, 15, 3, PLATE.slice(1), ["#aeabca", PLATE[2], PLATE[3], PLATE[4]], [PLATE[0], PLATE[1]]);
    part(() => {
      ell(23, 40, 13, 8, CAB); ell(33, 37, 8, 7, CAB);
      for (let i = 0; i < 40; i++) {
        const x = Math.round(11 + hash(i, 5) * 28), y = Math.round(31 + hash(i, 6) * 16);
        if (has(x, y)) path([[x, y], [x + 2, y - 2], [x + 4, y - 2]], [CAB[0], CAB[4], CAB[3], CAB[1]][i % 4]);
      }
    }, "#2a5a24");
    part(() => {
      for (const [x, y] of [[12, 45], [15, 42], [17, 46], [13, 48]]) ell(x, y, 3, 2.6, ["#0e4a1c", "#1c7228", "#38a034", "#72cc48"]);
    }, "#06280e");
    ebi(18, 50, 41, 28);
    ebi(27, 54, 50, 33);
    ebi(39, 57, 57, 40);
    part(() => {
      const p = [];
      for (let i = 0; i <= 8; i++) p.push([15 + Math.cos(i * Math.PI / 8) * 9, 53 + Math.sin(i * Math.PI / 8) * 9]);
      poly(p, "#f4b400");
      const q = p.map(([x, y]) => [15 + (x - 15) * 0.78, 53 + (y - 53) * 0.76]);
      poly(q, "#fff4b8");
      const r = p.map(([x, y]) => [15 + (x - 15) * 0.62, 54 + (y - 53) * 0.55]);
      poly(r, ["#ffd420", "#ffe240", "#ffee78"]);
      for (const [x, y] of [[10, 56], [13, 59], [18, 59], [21, 56]]) line(15, 54, x, y, "#fff4b8");
      line(8, 53, 22, 53, "#ffd420");
      px(9, 57, "#ffee78"); px(12, 60, "#ffee78");
    }, "#8a5200");
    part(() => {
      ell(54, 54, 8, 5, ["#c8b890", "#e8dcb8", "#fbf5de", "#ffffff"]);
      ell(54, 51, 5, 3.5, ["#e8dcb8", "#fbf5de", "#ffffff"]);
      for (const [x, y] of [[50, 54], [56, 52], [58, 56], [52, 57]]) rect(x, y, 2, 1, "#ffcc30");
      for (const [x, y] of [[53, 50], [55, 57], [59, 53], [49, 56], [54, 54]]) px(x, y, "#5c9a30");
    }, "#7a6238");
    shine((f * 3) % 96 + 14, 26, 58, CRUMB);
    steam(13, 33, 19, f, 0);
    steam(25, 28, 19, f, 1);
    steam(37, 23, 14, f, 2);
    twinkle(f, 4, 30, 39);
    twinkle(f, 20, 40, 45);
    twinkle(f, 36, 49, 49);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_shrimp_plate_16bit;
},
function(){
const food_chilled_soba_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 冷たいおろしそば　12fps・48コマ
  const BOWL = ["#120c18", "#221c2e", "#373046", "#554c6a", "#837a9c", "#b4accc"];
  const SOBA = ["#7c6a54", "#a28e70", "#c4b08a", "#e0d0a8", "#f8ecca"];
  const DAI = ["#b8bcd8", "#d8dcf0", "#f2f4fc", "#ffffff"];
  const BONI = ["#a45a3a", "#cc8a64", "#ecb88e", "#ffe0ba"];

  function negi(x, y) {
    [".aa.", "bccb", "bccb", ".dd."].forEach((r, j) => {
      for (let i = 0; i < 4; i++) {
        if (r[i] !== ".") px(x - 2 + i, y - 2 + j, { a: "#a8ec6c", b: "#4cac34", c: "#f0fcd0", d: "#1e6a1c" }[r[i]]);
      }
    });
    px(x, y - 1, "#7cc850"); px(x - 1, y + 2, "#1e6a1c");
  }
  function scene(f) {
    dish(36, 45, 30, 17, 4, BOWL.slice(1, 5), [BOWL[0], "#2e1608", "#48220c", "#643410"], [BOWL[0], BOWL[1]]);
    arc(36, 45, 28.5, 15.6, 0, 6.29, "#c89a3c");
    part(() => {
      ell(36, 45, 22, 11, SOBA[1]);
      // 波打つ麺の筋：上の面を明るく、下に影を入れて一本ずつ見せる
      for (let row = 0; row < 9; row++) {
        for (let x = 14; x <= 58; x++) {
          const y = 33 + row * 3 + Math.round(Math.sin((x + row * 7) * 0.3) * 2 + (x - 36) * (row % 2 ? 0.1 : -0.1));
          for (let k = 0; k < 3; k++) {
            if (has(x, y + k)) px(x, y + k, [SOBA[4], SOBA[2], SOBA[0]][k]);
          }
        }
      }
      arc(24, 46, 7, 4, 0.6, 3.8, SOBA[4]); arc(24, 47, 7, 4, 0.6, 3.8, SOBA[0]);
      arc(47, 49, 8, 4, 5.2, 8.2, SOBA[4]); arc(47, 50, 8, 4, 5.2, 8.2, SOBA[0]);
    }, "#3a2818");
    part(() => {
      ell(35, 38, 11, 6.5, DAI); ell(35, 34, 7.5, 5.5, DAI);
      speckle(0.13, DAI[0], 3); speckle(0.1, DAI[3], 9);
    }, "#66648c");
    [[30, 33, 0], [41, 33, 1], [36, 28, 2], [36, 35, 3]].forEach(([x, y, i]) => {
      const s = Math.round(Math.sin(f * Math.PI / 12 + i * 1.7) * 1.3);
      part(() => {
        poly([[x - 5, y + 2], [x - 3 + s, y - 2], [x + s, y - 1], [x + 2 + s, y - 4], [x + 6 + s, y - 2], [x + 4, y], [x + 5, y + 2], [x, y + 1], [x - 2, y + 3]], BONI.slice(1), 1.2);
        path([[x - 3, y + 1], [x + s, y - 1], [x + 3 + s, y - 2]], BONI[0]);
        px(x - 2 + s, y - 1, BONI[3]); px(x + 3 + s, y - 3, BONI[3]);
      }, "#8a4a30");
    });
    negi(22, 43); negi(49, 41); negi(27, 51); negi(43, 50); negi(48, 46); negi(36, 30); negi(20, 47); negi(25, 49); negi(38, 33);
    part(() => {
      ell(52, 53, 4, 3, ["#4a7a14", "#7aa824", "#a8d040", "#d4f074"]);
      ell(52, 51, 2.5, 2, ["#7aa824", "#a8d040", "#d4f074"]);
    }, "#2c4a08");
    part(() => cap(36, 66, 66, 49, 1.1, 1.3, ["#6a0e14", "#9c1e1e", "#c8342a", "#ee6c48"]));
    part(() => cap(42, 68, 66, 56, 1.1, 1.3, ["#6a0e14", "#9c1e1e", "#c8342a", "#ee6c48"]));
    line(58, 54, 61, 52, "#ffd860"); line(58, 60, 61, 59, "#ffd860");
    shine((f * 3) % 96 + 6, 28, 66, BOWL);
    shine((f * 3) % 96 + 6, 40, 58, SOBA);
    twinkle(f, 2, 20, 37, "#8ad4ff");
    twinkle(f, 14, 12, 25, "#8ad4ff");
    twinkle(f, 26, 46, 55, "#8ad4ff");
    twinkle(f, 38, 58, 25, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chilled_soba_16bit;
},
function(){
const food_katsudon_bowl_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 熱々カツ丼　12fps・48コマ
  const POT = ["#121838", "#1e2a60", "#2e4490", "#4666ba", "#7a9ee0"];
  const EGG = ["#da8a0a", "#f4ac14", "#ffca2a", "#ffe158", "#fff29a"];
  const CRUST = ["#6a2a04", "#96440a", "#be6610", "#dc8a1e", "#f4ae38"];
  const MITS = ["#1c5e22", "#2e8c2c", "#4eb838", "#86dc50", "#bcf47c"];

  function leaf(x, y) {
    part(() => {
      ell(x - 3, y, 2.8, 2, MITS); ell(x + 3, y, 2.8, 2, MITS); ell(x, y - 3, 2.2, 2.8, MITS);
      line(x, y, x + 1, y + 3, "#8ad850"); px(x, y, "#2a7a24");
    }, "#0e3614");
  }
  function scene(f) {
    part(() => poly([[23, 59], [49, 59], [47, 65], [25, 65]], POT.slice(0, 3)));
    part(() => {
      for (let y = 38; y <= 61; y++) {
        const hw = 29 * Math.sqrt(1 - Math.pow((y - 38) / 27, 2));
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / 30;
          px(x, y, tone(POT, 0.9 - Math.abs(u + 0.4) * 0.75 - (y - 38) / 70, x, y, 1));
        }
      }
      for (let x = 8; x <= 64; x++) {
        const by = 49 + Math.round(3.5 * (1 - Math.pow((x - 36) / 28, 2)));
        if (has(x, by - 2)) px(x, by - 2, "#e8ecfa");
        if (has(x, by + 5)) px(x, by + 5, "#e8ecfa");
      }
      for (let i = -3; i <= 3; i++) {
        const x = 36 + i * 8, by = 49 + Math.round(3.5 * (1 - Math.pow((x - 36) / 28, 2)));
        arc(x, by + 3, 3, 3, 3.14, 6.29, "#d4defa");
        px(x, by + 2, "#d4defa");
      }
    }, "#080a20");
    part(() => flat(36, 37, 29, 11.5, ["#4666ba", "#7a9ee0", "#b8ccf4", "#eef2ff"]));
    ell(36, 37, 26.5, 9.8, "#1a163c");
    part(() => { flat(36, 38, 25, 8.5, ["#d8d0c0", "#eee8da", "#fffaf0", "#ffffff"], 1); speckle(0.15, "#c8beac", 2); }, "#5a4a5a");
    part(() => {
      ell(34, 37, 20, 7.5, EGG, 1); ell(47, 39, 9, 5, EGG); ell(22, 40, 8, 4, EGG);
      speckle(0.05, "#fff8d8", 5);
    }, "#b86c08");
    for (let i = 0; i < 5; i++) {
      const x = 14 + i * 8, y = 30 - [0, 3, 4, 3, 0][i];
      part(() => {
        poly([[x, y + 2], [x + 4, y - 4], [x + 11, y - 3], [x + 12, y + 1], [x + 9, y + 11], [x + 5, y + 14], [x, y + 12]], CRUST, 1.2);
        speckle(0.16, CRUST[4], i); speckle(0.12, CRUST[1], i + 7);
      }, "#3e1800");
      poly([[x + 2, y + 2], [x + 5, y - 2], [x + 9, y - 1], [x + 7, y + 9], [x + 4, y + 11], [x + 2, y + 10]], ["#e0a888", "#f2c8a8", "#ffe4cc"]);
      line(x + 4, y + 6, x + 7, y + 1, "#fffaf0"); line(x + 3, y + 7, x + 4, y + 10, "#d89478"); px(x + 6, y + 6, "#d89478");
    }
    part(() => {
      const p = [[15, 38], [23, 42], [31, 39], [40, 43], [49, 39], [56, 40]];
      for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 2, 2, EGG);
      ell(21, 40, 5, 2.6, EGG); ell(46, 41, 5, 2.6, EGG);
      ell(24, 41, 3, 1.6, ["#fff0c8", "#fffdf0"]); ell(43, 41, 3, 1.6, ["#fff0c8", "#fffdf0"]);
    }, "#b86c06");
    for (const [x, y] of [[17, 38], [18, 38], [31, 38], [32, 38], [49, 38], [50, 38]]) px(x, y, "#ffffff");
    leaf(36, 29);
    leaf(31, 43);
    shine((f * 3) % 96 + 10, 32, 47, EGG);
    steam(19, 24, 17, f, 0);
    steam(36, 20, 14, f, 1);
    steam(53, 24, 17, f, 2);
    twinkle(f, 8, 24, 40);
    twinkle(f, 32, 47, 33);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_katsudon_bowl_16bit;
},
function(){
const food_gyoza_plate_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // こんがり焼き餃子　12fps・48コマ
  const DOUGH = ["#be9662", "#dec08c", "#f2deac", "#fdefcc", "#fffaec"];
  const SEAR = ["#6e2c04", "#9c4a08", "#c86e0e", "#ea9a1e", "#ffc442"];

  function scene(f) {
    part(() => poly([[6, 51], [66, 51], [64, 57], [8, 57]], [PLATE[0], PLATE[1]]));
    part(() => poly([[11, 26], [61, 26], [66, 52], [6, 52]], PLATE.slice(2), 0.6));
    path([[14, 29], [58, 29], [62, 49], [10, 49], [14, 29]], "#5a7ac8");
    part(() => {
      poly([[9, 42], [13, 37], [20, 39], [30, 36], [40, 39], [50, 36], [60, 38], [64, 43], [61, 46], [64, 50], [53, 50], [46, 48], [38, 52], [28, 48], [18, 51], [9, 49], [13, 45]], ["#c27814", "#dc9c2c", "#f0bc4c", "#ffda7c"], 1.5);
      speckle(0.13, "#a85a0a", 4); speckle(0.09, "#fff0b0", 8);
    }, "#7a3c04");
    for (let i = 0; i < 5; i++) {
      const x = 13 + i * 10, y = 37;
      part(() => {
        poly([[x - 4, y + 11], [x - 4, y + 4], [x - 1, y - 3], [x + 3, y - 9], [x + 8, y - 12], [x + 11, y - 8], [x + 11, y], [x + 9, y + 6], [x + 5, y + 11], [x, y + 13]], DOUGH, 1);
        poly([[x + 11, y - 3], [x + 11, y], [x + 9, y + 6], [x + 5, y + 11], [x, y + 13], [x - 3, y + 11], [x + 3, y + 8], [x + 8, y + 3]], SEAR, 1.4);
        for (const [a, b] of [[8, 1], [6, 4], [4, 6], [1, 8], [9, -2]]) px(x + a, y + b, SEAR[3]);
        path([[x - 2, y + 8], [x - 1, y + 2], [x + 2, y - 4], [x + 6, y - 9], [x + 9, y - 10]], W);
        for (const [a, b] of [[-1, 5], [0, 1], [2, -3], [4, -6], [7, -9]]) {
          line(x + a, y + b, x + a + 3, y + b + 2, "#a87840");
          line(x + a + 1, y + b - 1, x + a + 3, y + b, DOUGH[4]);
        }
      }, "#5a2c10");
    }
    dish(52, 57, 12, 7, 3, PLATE.slice(1), ["#8c88ac", "#340e06", "#4e1c08", "#6c2c0c"], [PLATE[0], PLATE[1]]);
    px(49, 58, "#e2401c"); px(50, 58, "#ff7a2c"); px(55, 59, "#ff7a2c"); px(53, 57, "#e2401c");
    const s = Math.round(Math.sin(f * Math.PI / 12) * 2);
    line(47 + s, 56, 50 + s, 56, "#c8884a");
    shine((f * 3) % 96 + 10, 38, 51, SEAR);
    steam(17, 24, 17, f, 0);
    steam(35, 23, 18, f, 1);
    steam(53, 24, 16, f, 2);
    twinkle(f, 6, 16, 45);
    twinkle(f, 22, 36, 44);
    twinkle(f, 38, 56, 45);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_gyoza_plate_16bit;
},
function(){
const food_fried_rice_bowl_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 黄金パラパラ炒飯　12fps・48コマ
  const RED = ["#5e0a14", "#8c1418", "#be2220", "#e23c2a", "#ff6a48"];
  const GOLD = ["#c07408", "#dc960e", "#f4b818", "#ffd436", "#ffe972", "#fff6b4"];

  function scene(f) {
    dish(36, 49, 30, 15, 3, [RED[1], RED[2], RED[3], RED[4]], [RED[0], RED[1], RED[2], RED[2]], [RED[0], RED[1]]);
    arc(36, 49, 28, 13.3, 0, 6.29, "#ffc83c");
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      px(36 + Math.cos(a) * 26, 49 + Math.sin(a) * 11.5, "#ffe890");
    }
    part(() => {
      for (let y = 24; y <= 56; y++) {
        const q = y <= 47 ? (47 - y) / 23.4 : (y - 47) / 9.4;
        const hw = 21 * Math.sqrt(Math.max(0, 1 - q * q));
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / 22, v = (y - 43) / 19, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          px(x, y, tone(GOLD, (-0.45 * u - 0.55 * v + 0.7 * z + 0.4) / 1.4, x, y, 1.6));
        }
      }
      for (let i = 0; i < 90; i++) {
        const x = 16 + Math.floor(hash(i, 21) * 40), y = 25 + Math.floor(hash(i, 22) * 31);
        if (has(x, y) && has(x + 1, y)) {
          const c = [GOLD[5], "#fffbe0", GOLD[1]][i % 3];
          px(x, y, c); px(x + 1, y - (i % 2), c);
        }
      }
    }, "#7a4004");
    for (const [x, y] of [[24, 36], [42, 31], [47, 44], [28, 47], [33, 28]]) {
      part(() => {
        rect(x, y, 6, 4, "#a24c1c"); rect(x, y, 6, 2, "#cc7432");
        px(x + 1, y, "#f4aa64"); px(x + 2, y, "#f4aa64"); rect(x + 4, y + 2, 2, 2, "#6e2c0c"); px(x + 1, y + 2, "#eab890");
      }, "#4a1a04");
    }
    for (const [x, y] of [[31, 35], [45, 37], [21, 44], [38, 43], [35, 51], [40, 26], [50, 39]]) {
      part(() => { rect(x, y, 3, 2, "#46a82c"); px(x, y, "#b0ec6c"); px(x + 2, y + 1, "#1e6a1e"); }, "#17481a");
    }
    for (const [x, y] of [[27, 30], [20, 40], [39, 49], [47, 33]]) {
      part(() => { rect(x, y, 3, 3, "#ffe13a"); px(x, y, "#fffbc0"); px(x + 2, y + 2, "#f0a814"); }, "#a86004");
    }
    part(() => {
      ell(53, 51, 6, 3.5, ["#a80c28", "#d81c38", "#ff4a5a"]);
      for (let i = 0; i < 8; i++) {
        const x = 48 + i * 1.3, y = 50 + hash(i, 31) * 3;
        line(x, y, x + 3, y - 4 + hash(i, 32) * 3, i % 2 ? "#ff7080" : "#e22c44");
      }
    }, "#6a0418");
    part(() => { cap(14, 55, 8, 43, 1.6, 2.2, PLATE.slice(1)); ell(17, 57, 7, 4.5, PLATE.slice(1)); });
    ell(17, 56, 4.5, 2.5, PLATE[2]); line(14, 55, 18, 54, PLATE[1]); line(8, 43, 11, 49, W);
    shine((f * 3) % 96 + 10, 26, 54, GOLD);
    steam(22, 29, 18, f, 0);
    steam(36, 23, 17, f, 1);
    steam(50, 29, 18, f, 2);
    twinkle(f, 4, 29, 39);
    twinkle(f, 20, 43, 41);
    twinkle(f, 36, 37, 32);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_rice_bowl_16bit;
},
function(){
const food_mapo_bowl_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // 石鍋の麻婆豆腐　12fps・48コマ
  const STONE = ["#14121a", "#24222c", "#383644", "#545262", "#787688", "#a6a4b4"];
  const CHILI = ["#6a0806", "#98140a", "#c62a10", "#e64c18", "#fa7c28", "#ffb050"];

  function tofu(x, y) {
    part(() => {
      poly([[x, y - 2], [x + 4, y - 4], [x + 9, y - 2], [x + 5, y]], ["#fff6ea", "#ffffff"]);
      poly([[x, y - 2], [x + 5, y], [x + 5, y + 4], [x, y + 2]], "#f4dcc4");
      poly([[x + 5, y], [x + 9, y - 2], [x + 9, y + 2], [x + 5, y + 4]], "#d8a48c");
      px(x + 4, y - 3, W); px(x + 2, y + 2, CHILI[4]);
    }, "#8a1c0a");
    line(x, y + 3, x + 5, y + 5, CHILI[2]);
  }
  function scene(f) {
    part(() => { ell(36, 62, 27, 5, "#4a2214"); flat(36, 60, 27, 5, ["#8a4a24", "#ac6430", "#cc8442"], 1); });
    part(() => { cap(8, 40, 13, 40, 2.6, 2.6, STONE.slice(1)); cap(59, 40, 64, 40, 2.6, 2.6, STONE.slice(1)); });
    part(() => {
      for (let y = 39; y <= 60; y++) {
        const hw = 26 * Math.sqrt(1 - Math.pow((y - 39) / 30, 2));
        for (let x = Math.ceil(36 - hw); x <= 36 + hw; x++) {
          const u = (x - 36) / 27;
          px(x, y, tone(STONE, 0.72 - Math.abs(u + 0.35) * 0.65 - (y - 39) / 90, x, y, 1.2));
        }
      }
      speckle(0.07, STONE[4], 6); speckle(0.07, STONE[0], 1);
    }, "#08060c");
    part(() => flat(36, 38, 27, 12, STONE.slice(2), 0.8));
    ell(36, 38, 23.5, 9.6, STONE[0]);
    part(() => { flat(36, 39, 22.5, 8.5, CHILI.slice(1, 5), 1.4); speckle(0.1, CHILI[1], 3); speckle(0.05, CHILI[5], 7); }, CHILI[0]);
    tofu(28, 34); tofu(42, 35); tofu(16, 38); tofu(36, 40); tofu(48, 40); tofu(23, 43);
    for (let i = 0; i < 22; i++) {
      const x = 16 + Math.floor(hash(i, 61) * 40), y = 33 + Math.floor(hash(i, 62) * 13);
      if (main[y * S + x] !== u32(STONE[0])) { rect(x, y, 2, 1, i % 3 ? "#6e2408" : "#3c1604"); }
    }
    for (const [x, y] of [[24, 34], [39, 32], [33, 45], [51, 45], [19, 43], [46, 45], [35, 36]]) {
      part(() => { rect(x, y, 3, 2, "#54b834"); px(x + 1, y - 1, "#a8e860"); px(x, y, "#d4f894"); }, "#14501a");
    }
    [[33, 44], [13, 41], [56, 37], [44, 47], [23, 31]].forEach(([x, y], i) => {
      const t = (f + i * 5) % 16;
      if (t < 4) { px(x, y, CHILI[4]); px(x + 1, y, CHILI[5]); }
      else if (t < 10) { arc(x + 0.5, y - 0.5, 2, 1.8, 0, 6.29, CHILI[4]); px(x, y - 2, "#ffe0a0"); px(x + 1, y - 1, CHILI[1]); }
      else if (t < 12) { px(x - 2, y - 2, CHILI[5]); px(x + 3, y - 2, CHILI[5]); px(x, y - 4, CHILI[5]); }
    });
    shine((f * 3) % 96 + 8, 39, 59, STONE);
    steam(21, 30, 19, f, 0);
    steam(36, 28, 21, f, 1);
    steam(51, 30, 18, f, 2);
    twinkle(f, 12, 17, 47);
    twinkle(f, 30, 46, 39);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mapo_bowl_16bit;
},
function(){
const food_egg_sandwich_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // ふわふわ卵サンド　12fps・48コマ
  const BREAD = ["#ccb490", "#e8d8b8", "#f8eed8", "#fffbf0", "#ffffff"];
  const EGGF = ["#e09000", "#f6b200", "#ffcc18", "#ffdf48", "#ffef90"];
  const CRUST = "#6a4436";

  function wedge(x, y, b) {
    const P = (dx, dy) => [x + dx, y + dy - Math.round(dx * 0.22)];
    const band = (y0, y1) => [P(0, y0), P(30, y0), P(30, y1), P(0, y1)];
    part(() => {
      poly([P(0, -b), [x + 5, y - 12 - b], [x + 9, y - 13 - b], P(30, -b)], BREAD.slice(1), 0.8);
      speckle(0.07, BREAD[1], x);
      line(x + 2, y - 3 - b, x + 5, y - 10 - b, W);
    }, CRUST);
    part(() => {
      poly(band(15, 21), BREAD.slice(0, 4), 0.8);
      speckle(0.07, BREAD[0], x + 5);
    }, CRUST);
    part(() => {
      poly(band(-b, 5 - b), BREAD.slice(1), 0.8);
      path([P(1, 1 - b), P(29, 1 - b)], W);
      speckle(0.06, BREAD[1], x + 9);
    }, CRUST);
    part(() => {
      poly([P(1, 6 - b), P(29, 6 - b), P(31, 8), P(30, 11), P(31, 14), P(27, 16), P(22, 14), P(17, 17), P(11, 15), P(5, 17), P(0, 14), P(-1, 10), P(0, 8)], EGGF, 1);
      for (const [dx, dy] of [[4, 8], [11, 11], [17, 7], [22, 10], [26, 11], [6, 13]]) {
        const [a, c] = P(dx, dy);
        rect(a, c, 3, 2, "#fff8e0"); px(a + 3, c + 1, "#fff8e0"); px(a + 1, c + 2, "#fbe8a8");
      }
      for (const [dx, dy] of [[8, 9], [15, 13], [22, 7], [25, 13], [2, 11]]) {
        const [a, c] = P(dx, dy);
        rect(a, c, 3, 2, EGGF[1]); px(a, c, EGGF[3]);
      }
      speckle(0.025, "#8a5a18", x + 3);
      path([P(2, 7 - b), P(13, 7 - b)], EGGF[4]);
    }, "#8a4a00");
  }
  function scene(f) {
    dish(36, 54, 30, 12, 2, PLATE.slice(1), ["#b2afce", PLATE[2], PLATE[3], PLATE[4]], [PLATE[0], PLATE[1]]);
    const a = Math.sin(f * Math.PI / 12) > 0.5 ? 1 : 0;
    const b = Math.sin(f * Math.PI / 12 - 2) > 0.5 ? 1 : 0;
    wedge(8, 31, a);
    wedge(32, 43, b);
    part(() => {
      for (const [x, y] of [[13, 57], [17, 55], [19, 59], [15, 61]]) ell(x, y, 3, 2.6, ["#0e4a1c", "#1c7228", "#38a034", "#72cc48"]);
    }, "#06280e");
    part(() => { ell(25, 60, 3.5, 3, ["#8a0c14", "#c8161c", "#f03c2c", "#ff8a68"]); px(24, 59, W); line(25, 57, 27, 55, "#3c8a24"); }, "#4a0408");
    shine((f * 3) % 96 + 12, 30, 58, EGGF);
    twinkle(f, 4, 14, 36);
    twinkle(f, 20, 55, 49);
    twinkle(f, 34, 33, 40);
    twinkle(f, 42, 48, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_egg_sandwich_16bit;
},
function(){
const food_club_sandwich_16bit = (() => {
  const S = 72, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N), tmp = new Uint32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const K = "#251728", W = "#ffffff";
  const cache = {}, mist = [], stars = [];
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const PLATE = ["#928db2", "#b9b6d2", "#d9d8ea", "#f0f0fa", "#ffffff"];

  function u32(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n & 255) << 16 | (n & 0xff00) | n >> 16) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = u32(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function has(x, y) { return g[Math.round(y) * S + Math.round(x)] !== 0; }
  function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function tone(r, t, x, y, d) {
    if (typeof r === "string") return r;
    let v = t * r.length;
    if (d) v += (BY[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * d;
    const i = Math.floor(v);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  // 左上光源の丸み
  function ell(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35), q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  // 平らな面
  function flat(cx, cy, rx, ry, r, d) {
    for (let y = Math.ceil(cy - ry - 0.4); y <= cy + ry + 0.4; y++) {
      for (let x = Math.ceil(cx - rx - 0.4); x <= cx + rx + 0.4; x++) {
        const u = (x - cx) / (rx + 0.35), v = (y - cy) / (ry + 0.35);
        if (u * u + v * v > 1) continue;
        px(x, y, tone(r, 0.52 - 0.3 * u - 0.4 * v, x, y, d));
      }
    }
  }
  function poly(p, r, d) {
    let a = 999, b = 999, c = -999, e = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); b = Math.min(b, q[1]);
      c = Math.max(c, q[0]); e = Math.max(e, q[1]);
    }
    for (let y = Math.round(b); y <= Math.round(e); y++) {
      const sy = Math.min(e - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] > sy) !== (n[1] > sy)) xs.push(m[0] + (sy - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, tone(r, 1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (e - b || 1) * 0.55, x, y, d));
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, d) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const w = r0 + (r1 - r0) * t + 0.3;
        const u = (x - x0 - t * dx) / w, v = (y - y0 - t * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, typeof r === "string" ? r : tone(r, (-0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - q) + 0.4) / 1.4, x, y, d));
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function speckle(p, c, seed) {
    const v = u32(c);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        if (g[y * S + x] && hash(x + seed * 13, y) < p) g[y * S + x] = v;
      }
    }
  }
  // 部品を別の層に描き、重なる境目に輪郭を入れて合成する
  function part(fn, edge) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = main;
    if (bx1 < bx0) return;
    const o = u32(edge || K);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (main[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = o;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function dish(cx, cy, rx, ry, h, rim, well, side) {
    part(() => {
      for (let k = h; k > 0; k--) ell(cx, cy + k, rx - (k === h ? 2 : 0), ry - (k === h ? 1 : 0), side[k === h ? 0 : 1]);
      flat(cx, cy, rx, ry, rim);
      ell(cx, cy, rx - 4, ry - 3, well[0]);
      flat(cx, cy + 1, rx - 5, ry - 4, well.slice(1), 1);
      arc(cx, cy, rx - 1.5, ry - 1.5, 3.4, 4.5, rim[rim.length - 1]);
    });
  }
  // 照りの帯：同じ色階調の中だけ明るくする
  function shine(pos, y0, y1, r) {
    const v = r.map(u32);
    for (let y = y0; y <= y1; y++) {
      for (let k = 0; k < 2; k++) {
        const x = Math.round(pos - y * 0.5) + k;
        if (x < 2 || x > S - 3) continue;
        const i = v.indexOf(main[y * S + x]);
        if (i >= 0) main[y * S + x] = v[Math.min(v.length - 1, i + 2)];
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = (((k - f / 2 + seed * 5) % 12) + 12) % 12;
      if (ph >= 9) continue;
      const sx = Math.round(x + Math.sin(k * 0.42 - f * Math.PI / 12 + seed * 2) * 2);
      mist.push([sx, y - k, ph > 1 && ph < 7 && k < h - 3]);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) stars.push([x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c || "#ffd43c"]);
  }
  function around(x, y, c) {
    for (const i of [y * S + x - 1, y * S + x + 1, y * S + x - S, y * S + x + S]) {
      const ix = i % S, iy = (i / S) | 0;
      if (ix > 0 && iy > 0 && ix < S - 1 && iy < S - 1 && !out[i]) out[i] = u32(c);
    }
  }
  function flush() {
    out.set(main);
    const k = u32(K);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!main[i] && (main[i - 1] || main[i + 1] || main[i - S] || main[i + S])) out[i] = k;
      }
    }
    for (const [x, y, wide] of mist) {
      out[y * S + x] = u32(wide ? "#ffffff" : "#a59ecb");
      if (wide) out[y * S + x + 1] = u32("#a59ecb");
    }
    for (const [x, y, r, c] of stars) {
      const dots = [[x, y, W]];
      for (let n = 1; n <= r; n++) {
        const col = n === r ? c : W;
        dots.push([x - n, y, col], [x + n, y, col], [x, y - n, col], [x, y + n, col]);
      }
      for (const [a, b] of dots) around(a, b, "#c88a20");
      for (const [a, b, col] of dots) out[b * S + a] = u32(col);
    }
  }

  // クラブハウスサンド　12fps・48コマ
  const TOAST = ["#8a4a10", "#b46e1c", "#d89430", "#f0b852", "#ffd888"];
  const LEAF = ["#2a6a1c", "#46962a", "#6cc038", "#a0e054"];
  const TOM = ["#8a0c10", "#c21a16", "#e8342a", "#ff6a4a", "#ffa078"];

  function toast(y, h) {
    part(() => {
      poly([[12, y], [49, y], [49, y + h - 1], [12, y + h - 1]], ["#f4d490", "#fbe4ac", "#fff0c8"]);
      line(12, y, 49, y, TOAST[3]); line(12, y + h - 1, 49, y + h - 1, TOAST[2]); rect(12, y, 2, h, TOAST[2]);
      poly([[50, y], [58, y - 7], [58, y - 8 + h], [50, y + h - 1]], TOAST.slice(0, 3));
      speckle(0.08, "#e4b868", y);
    }, "#5a2c06");
  }
  function lettuce(y, h) {
    part(() => {
      const p = [];
      for (let i = 0; i <= 10; i++) p.push([10 + i * 4, y + (i % 2)]);
      for (let i = 10; i >= 0; i--) p.push([10 + i * 4, y + h - 1 + (i % 2 ? 1 : -1)]);
      poly(p, LEAF, 1);
      path([[12, y + 2], [18, y + 1], [23, y + 2], [30, y + 1], [36, y + 2], [44, y + 1]], LEAF[3]);
      poly([[50, y], [59, y - 7], [58, y + h - 8], [55, y + h - 3], [50, y + h]], LEAF.slice(0, 3), 1);
    }, "#123e0c");
  }
  function scene(f) {
    dish(36, 54, 30, 10, 2, PLATE.slice(1), ["#b2afce", PLATE[2], PLATE[3], PLATE[4]], [PLATE[0], PLATE[1]]);
    toast(52, 5);
    lettuce(48, 4);
    part(() => {
      for (let x = 11; x <= 50; x++) {
        const o = Math.round(Math.sin(x * 0.6));
        px(x, 44 + o, "#8c1a10"); px(x, 45 + o, x % 9 < 6 ? "#c8382a" : "#f6b09a");
        px(x, 46 + o, x % 9 < 4 ? "#f29680" : "#c8382a"); px(x, 47 + o, "#8c1a10");
      }
      for (let x = 51; x <= 57; x++) { const o = 50 - x; rect(x, 45 + o, 1, 3, x % 3 ? "#8c1a10" : "#c8382a"); }
    }, "#4a0804");
    part(() => {
      rect(11, 42, 40, 2, "#ffcc20"); line(12, 42, 46, 42, "#ffe870");
      poly([[18, 43], [24, 43], [21, 48]], ["#f4a808", "#ffcc20", "#ffe058"]);
      poly([[37, 43], [42, 43], [39, 47]], ["#f4a808", "#ffcc20", "#ffe058"]);
      poly([[51, 42], [58, 35], [58, 37], [51, 44]], "#e89c08");
    }, "#8a5200");
    toast(37, 5);
    for (const [a, b] of [[13, 23], [26, 36], [39, 48]]) {
      part(() => {
        cap(a + 2, 35, b - 2, 35, 2.2, 2.2, TOM);
        line(a + 2, 33, b - 4, 33, TOM[3]); px(a + 3, 35, "#ffd0a0"); px(a + 5, 36, "#ffd0a0"); px(b - 3, 35, "#ffd0a0");
      }, "#4a0408");
    }
    part(() => { poly([[50, 34], [58, 27], [58, 30], [50, 37]], TOM.slice(0, 3)); }, "#4a0408");
    lettuce(29, 4);
    toast(25, 5);
    part(() => {
      poly([[12, 25], [49, 25], [58, 18], [31, 14]], ["#c8821e", "#e0a038", "#f4bc56", "#ffd880"], 1);
      speckle(0.1, "#b46e1c", 4);
      line(22, 23, 37, 18, "#a85c10"); line(33, 24, 49, 19, "#a85c10");
      line(13, 24, 30, 15, "#ffeab0");
    }, "#5a2c06");
    part(() => { rect(33, 8, 2, 13, "#e8c070"); line(33, 8, 33, 20, "#ffe8b0"); }, "#5a3408");
    part(() => {
      for (let c = 0; c < 14; c++) {
        const o = Math.round(Math.sin(c * 0.55 - f * Math.PI / 6) * Math.min(1, c / 4));
        const h = 9 - Math.floor(c * 0.5);
        for (let k = 0; k < h; k++) px(35 + c, 8 + o + k + Math.floor(c * 0.25), k < 2 ? "#ff7460" : k >= h - 2 ? "#b4141c" : "#e42a28");
      }
      px(38, 11, W); px(37, 12, W); px(39, 12, W); px(38, 13, W);
    });
    part(() => ell(34, 7, 1.8, 1.8, ["#d88a00", "#ffc820", "#fff090"]));
    for (const [x, y] of [[55, 56], [59, 52]]) {
      part(() => {
        ell(x, y, 4.5, 3.2, "#2e6a14"); ell(x, y, 3.2, 2.2, ["#7cb434", "#a4d44c", "#ccee78"]);
        px(x - 1, y, "#f4ffc0"); px(x + 1, y + 1, "#f4ffc0"); px(x + 1, y - 1, "#f4ffc0");
      }, "#143a08");
    }
    shine((f * 3) % 96 + 12, 30, 40, TOM);
    shine((f * 3) % 96 + 12, 14, 24, ["#c8821e", "#e0a038", "#f4bc56", "#ffd880", "#ffeab0"]);
    twinkle(f, 8, 19, 33);
    twinkle(f, 24, 45, 46);
    twinkle(f, 40, 15, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); mist.length = 0; stars.length = 0; g = main;
    scene(f);
    flush();
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_club_sandwich_16bit;
}
]);
