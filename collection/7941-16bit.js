window.pixelBatch("7941-16bit",[
function(){
const bg_moonlit_windmill_canal_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const a = f * TAU / 48;
    const sky = ["#141448", "#1c2060", "#28307c", "#3c4494", "#545ca8"];
    for (let y = 5; y <= 62; y++) for (let x = 5; x <= 62; x++) {
      const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 11 - y, y - 56);
      if (dx * dx + dy * dy > 40) continue;
      if (y < 43) {
        const v = (y - 5) / 8 + ((x + y * 2) % 4) * 0.18;
        px(x, y, tone(sky, Math.floor(v)));
      } else {
        px(x, y, tone(["#28387c", "#202c68", "#182054", "#101440"], Math.floor((y - 43) / 5 + ((x + y) % 2) * 0.4)));
      }
    }
    ell(46, 17, 11.5, 11.5, "#5c68ac");
    ell(46, 17, 9.5, 9.5, ["#e8c870", "#f8e498", "#fff6c4", "#fffef0"]);
    ell(49, 15, 2, 1.6, "#ecd488"); ell(43, 20, 2.5, 2, "#ecd488"); ell(48, 22, 1.2, 1.2, "#ecd488");
    [[10, 10], [31, 8], [56, 31], [13, 30], [35, 20], [59, 9]].forEach(([x, y], i) => {
      if ((f + i * 11) % 48 < 8) { px(x, y, W); px(x - 1, y, "#8c94d4"); px(x + 1, y, "#8c94d4"); px(x, y - 1, "#8c94d4"); px(x, y + 1, "#8c94d4"); }
      else px(x, y, "#c8d0ff");
    });
    ell(52, 33, 8, 2, "#5c68ac"); ell(57, 35, 6, 1.6, "#545ca8");
    poly([[5, 43], [5, 38], [13, 36], [22, 39], [36, 40], [46, 38], [53, 40], [62, 39], [63, 43]], "#0c0c2c");
    for (const [x, y] of [[50, 39], [55, 40], [44, 40]]) { rect(x, y - 3, 3, 3, "#0c0c2c"); px(x + 1, y - 2, "#ffc848"); }
    poly([[16, 43], [19, 25], [30, 25], [33, 43]], "#0c0c2c");
    poly([[18, 26], [20, 21], [24, 19], [29, 21], [31, 26]], "#0c0c2c");
    seg(30, 26, 32, 41, "#545ca8"); seg(24, 19, 29, 21, "#545ca8");
    rect(22, 31, 3, 4, "#ffc848"); rect(22, 31, 3, 1, "#fff0a0"); rect(24, 39, 3, 4, "#e89428");
    for (let k = 0; k < 4; k++) {
      const t = a * 1 + k * TAU / 4 + 0.35, c = Math.cos(t), s = Math.sin(t);
      const cx = 24.5, cy = 23;
      poly([[cx + c * 5, cy + s * 5], [cx + c * 16, cy + s * 16], [cx + c * 16 - s * 4.5, cy + s * 16 + c * 4.5], [cx + c * 5 - s * 4.5, cy + s * 5 + c * 4.5]], "#20183c");
      seg(cx, cy, cx + c * 17, cy + s * 17, "#06061c");
      seg(cx + c * 5 - s * 4.5, cy + s * 5 + c * 4.5, cx + c * 16 - s * 4.5, cy + s * 16 + c * 4.5, "#7c80c0");
      for (let r = 7; r <= 16; r += 3) seg(cx + c * r, cy + s * r, cx + c * r - s * 4.5, cy + s * r + c * 4.5, "#7c80c0");
    }
    ell(24.5, 23, 2, 2, "#b0b8e8");
    seg(5, 43, 62, 43, "#6874b8");
    for (let y = 45; y <= 60; y += 2) {
      const w = 8 - (y - 45) * 0.3 + Math.sin(y * 1.7 + a * 2) * 2;
      const x = 46 + Math.sin(y * 0.9 - a * 3) * 2.5;
      seg(x - w, y, x + w, y, y < 51 ? "#fff6c4" : y < 56 ? "#e8c870" : "#a89470");
      if (y % 4 === 1) seg(x - w * 0.3, y, x + w * 0.1, y, "#202c68");
    }
    for (let y = 45; y <= 56; y += 3) seg(20 + Math.sin(y + a * 2) * 2, y, 29 + Math.sin(y * 2 + a * 2) * 2, y, "#0c0c2c");
    px(23 + Math.round(Math.sin(a * 2)), 49, "#e89428"); px(24 + Math.round(Math.sin(a * 2)), 52, "#a86428");
    for (const [x, y] of [[9, 48], [14, 56], [55, 54], [34, 60], [58, 46]]) seg(x + Math.sin(a * 2 + x) * 2, y, x + 3 + Math.sin(a * 2 + x) * 2, y, "#5c68ac");
    for (const [x, h] of [[8, 9], [10, 6], [12, 11], [57, 7], [59, 10]]) {
      const w = Math.round(Math.sin(a + x));
      seg(x, 62, x + w, 62 - h, "#06061c"); px(x + w, 62 - h - 1, "#3c2c28"); px(x + w, 62 - h, "#3c2c28");
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bg_moonlit_windmill_canal_16bit;
},
function(){
const hnefatafl_viking_board_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const WD = ["#4a2410", "#6e3a18", "#965824", "#bc7c34", "#dca454"];
    const X = (c) => 34 + (c - 3) * 7.6, Y = (r) => 16 + r * 6.6;
    part(() => { poly([[5, 57], [63, 57], [62, 63], [6, 63]], ["#2c1408", "#4a2410", "#6e3a18"]); });
    part(() => {
      poly([[8, 11], [60, 11], [63, 57], [5, 57]], WD);
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const dark = (r + c) % 2;
        const corner = (r === 0 || r === 6) && (c === 0 || c === 6);
        const x = Math.round(X(c) - 3.5), y = Math.round(Y(r) - 3);
        rect(x, y, 7, 6, corner ? "#8c2c20" : dark ? "#c8904c" : "#e4b870");
        rect(x, y, 7, 1, corner ? "#c04c30" : dark ? "#dca860" : "#f8d494");
        if (corner) { seg(x + 1, y + 1, x + 5, y + 4, "#ffc848"); seg(x + 5, y + 1, x + 1, y + 4, "#ffc848"); }
      }
      for (let c = 0; c <= 7; c++) seg(X(c) - 3.8, Y(0) - 3, X(c) - 3.8, Y(6) + 3, "#6e3a18");
      for (let r = 0; r <= 7; r++) seg(X(0) - 4, Y(r) - 3.4, X(6) + 4, Y(r) - 3.4, "#6e3a18");
    });
    const t = f % 48;
    const e = t < 8 ? 0 : t < 20 ? (t - 8) / 12 : t < 34 ? 1 : t < 46 ? 1 - (t - 34) / 12 : 0;
    const m = e * e * (3 - 2 * e);
    if (m > 0.05) for (let i = 0; i < 2; i++) {
      const x = X(3), y = Y(3 + i);
      rect(x - 2, y - 2, 5, 4, "#fff0a0"); rect(x - 1, y - 1, 3, 2, "#ffffff");
    }
    const dk = ["#140c1c", "#2c1c30", "#4a3044", "#846074"];
    const lt = ["#a48c74", "#d4bc9c", "#f4e8cc", "#ffffff"];
    const pawn = (c, r, ramp) => {
      const x = X(c), y = Y(r);
      part(() => {
        ell(x, y + 0.5, 3, 2, ramp);
        poly([[x - 2, y + 1], [x - 1, y - 3], [x + 1, y - 3], [x + 2, y + 1]], ramp);
        ell(x, y - 4, 2.2, 2.2, ramp);
        px(x - 1, y - 5, ramp[3]);
      });
    };
    const list = [[2, 0, dk], [3, 0, dk], [4, 0, dk], [3, 1, dk], [3, 2, lt], [0, 2, dk], [6, 2, dk], [0, 3, dk], [1, 3, dk], [2, 3, lt], [4, 3, lt], [5, 3, dk], [6, 3, dk], [0, 4, dk], [2, 4, lt], [4, 4, lt], [6, 4, dk], [2, 6, dk], [4, 6, dk], [5, 5, dk]];
    list.filter((p) => p[1] <= 3).forEach((p) => pawn(p[0], p[1], p[2]));
    const king = () => {
      const x = X(3), y = Y(3) + m * 6.6;
      const gd = ["#9a5c08", "#d89410", "#ffc828", "#ffe870", "#fffcd0"];
      part(() => {
        ell(x, y + 0.5, 4.4, 2.6, gd);
        poly([[x - 3, y + 1], [x - 2, y - 6], [x + 2, y - 6], [x + 3, y + 1]], gd);
        ell(x, y - 7, 3.2, 3, gd);
        poly([[x - 4, y - 9], [x - 4, y - 14], [x - 2, y - 11], [x, y - 15], [x + 2, y - 11], [x + 4, y - 14], [x + 4, y - 9]], gd);
        px(x, y - 10, "#e0342c"); px(x - 1, y - 8, K); px(x + 1, y - 8, K); px(x - 1, y - 4, "#fff4a0");
      });
      if (m > 0.05) for (let i = 0; i < 6; i++) {
        const an = i * TAU / 6 + f * TAU / 48;
        glint(x + Math.cos(an) * 8, y - 6 + Math.sin(an) * 9, i % 2 ? "#fff0a0" : "#ffffff");
      }
    };
    king();
    list.filter((p) => p[1] > 3).forEach((p) => pawn(p[0], p[1], p[2]));
    for (const x of [8, 59]) { px(x, 60, "#ffd858"); px(x + 1, 60, "#ffd858"); }
    for (let x = 16; x < 56; x += 8) path([[x, 61], [x + 2, 59], [x + 4, 61]], "#bc7c34");
    twinkle(f, 2, 34, 22);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return hnefatafl_viking_board_16bit;
},
function(){
const electric_boot_warmer_tray_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const GY = ["#24202e", "#3a3648", "#545064", "#747088", "#a09cb4"];
    const RB = ["#8a5408", "#c88610", "#f8bc1c", "#ffdc48", "#fff498"];
    const a = f * TAU / 24;
    part(() => { poly([[5, 51], [63, 51], [62, 59], [6, 59]], GY.slice(0, 3)); rect(8, 60, 7, 3, "#24202e"); rect(53, 60, 7, 3, "#24202e"); });
    part(() => {
      poly([[11, 35], [57, 35], [63, 51], [5, 51]], GY.slice(1));
      for (let k = 0; k < 4; k++) {
        const y = 38 + k * 3.5, l = 12 - k * 1.3;
        seg(l, y, 51 - k * 0.2, y, "#24202e");
        seg(l, y + 1, 51 - k * 0.2, y + 1, (f / 4 + k) % 6 < 3 ? "#d86c34" : "#b8542c");
        seg(l, y + 2, 51, y + 2, "#a09cb4");
      }
      seg(53, 37, 57, 50, "#24202e");
    });
    seg(6, 52, 62, 52, "#a09cb4");
    rect(10, 54, 16, 1, "#747088"); rect(10, 56, 16, 1, "#747088");
    part(() => { ell(54, 55, 3.4, 3, ["#3a3648", "#747088", "#a09cb4"]); });
    ell(54, 55, 2, 2, (f % 48) < 36 ? "#ff3428" : "#e02820"); px(53, 54, "#ffc0a0");
    if (f % 24 < 14) { glint(50, 55, "#ff8060"); glint(58, 55, "#ff8060"); glint(54, 51, "#ff8060"); }
    const boot = (x, y) => part(() => {
      poly([[x, y], [x + 10, y], [x + 10, y + 11], [x + 15, y + 13], [x + 17, y + 16], [x + 17, y + 20], [x, y + 20]], RB);
      rect(x, y, 11, 3, "#ffdc48"); rect(x, y, 11, 1, "#fff498"); rect(x + 2, y + 1, 7, 1, "#8a5408");
      rect(x, y + 18, 18, 3, "#4a3440"); rect(x, y + 18, 18, 1, "#7c5c60");
      seg(x + 2, y + 5, x + 2, y + 14, "#fff498");
    });
    boot(12, 21);
    boot(33, 24);
    for (let k = 0; k < 5; k++) {
      const x0 = [8, 55, 28, 60, 17][k], y0 = [34, 34, 34, 42, 16][k], h = [22, 24, 24, 14, 9][k];
      const rise = (f + k * 10) % 24;
      for (let j = 0; j < h; j++) {
        if ((j - rise + 48) % 12 >= 8) continue;
        const x = Math.round(x0 + Math.sin(j * 0.45 - a + k) * 2), y = y0 - j;
        glint(x, y, j < h * 0.55 ? "#ff9c3c" : "#ffc070");
        glint(x + 1, y, j < h * 0.55 ? "#ffc878" : "#ffe4b8");
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_boot_warmer_tray_16bit;
},
function(){
const sketch_viewfinder_frame_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const BK = ["#1c1628", "#2e2840", "#443e5c", "#66607e"];
    const e = Math.round((0.5 - 0.5 * Math.cos(f * TAU / 48)) * 5);
    const L = 34 - 13 - e, R = 34 + 13 + e, T = 34 - 11 - e, B = 34 + 11 + e;
    const t = 10;
    part(() => {
      poly([[R, T - t + 4], [R + t, T - t + 4], [R + t, B + t], [L - t + 4, B + t], [L - t + 4, B], [R, B]], BK);
      seg(R + 1, T - t + 5, R + 1, B - 1, "#8c86a8");
      seg(L - t + 5, B + 1, R, B + 1, "#8c86a8");
      for (let y = T - 1; y < B; y += 3) seg(R + t - (y % 2 ? 3 : 4), y, R + t - 2, y, "#d8d4ec");
      for (let x = L; x < R; x += 3) seg(x, B + t - 4, x, B + t - 2, "#d8d4ec");
    });
    part(() => {
      poly([[L - t, T - t], [R + t - 4, T - t], [R + t - 4, T], [L, T], [L, B + t - 4], [L - t, B + t - 4]], BK);
      seg(L - t + 1, T - t + 1, R + t - 6, T - t + 1, "#8c86a8");
      seg(L - t + 1, T - t + 1, L - t + 1, B + t - 6, "#8c86a8");
      seg(L - 1, T, L - 1, B + t - 6, "#66607e"); seg(L, T - 1, R + t - 6, T - 1, "#66607e");
      for (let x = L + 1; x < R; x += 3) seg(x, T - 4, x, T - 2, "#d8d4ec");
      for (let y = T + 1; y < B; y += 3) seg(L - 4, y, L - 2, y, "#d8d4ec");
    });
    const BR = ["#8a5610", "#c88a18", "#f8c030", "#ffea80", "#fffbd0"];
    for (const [x, y] of [[L - 5, T - 5], [R + 5, B + 5]]) {
      part(() => { ell(x, y, 3.2, 3.2, BR); seg(x - 1, y + 1, x + 1, y - 1, "#8a5610"); });
    }
    const gx = Math.round(L + (R - L) / 3), gx2 = Math.round(L + (R - L) * 2 / 3);
    const gy = Math.round(T + (B - T) / 3), gy2 = Math.round(T + (B - T) * 2 / 3);
    for (let y = T + 1; y < B; y += 2) { glint(gx, y, "#e8b84c"); glint(gx2, y, "#e8b84c"); }
    for (let x = L + 1; x < R; x += 2) { glint(x, gy, "#e8b84c"); glint(x, gy2, "#e8b84c"); }
    const s = f % 48;
    if (s < 16) for (let k = 0; k < 5; k++) glint(L - 8 + s * 2 + k - 2, T - 8 + (k > 2 ? 1 : 0), "#ffffff");
    twinkle(f, 24, gx2, gy);
    twinkle(f, 6, R + 5, B + 5);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return sketch_viewfinder_frame_16bit;
},
function(){
const bamboo_room_divider_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const BM = ["#245c2c", "#38843c", "#5cac48", "#94d45c", "#dcf8a0"];
    const WD = ["#3e1e14", "#6a3620", "#96552c", "#c07c40"];
    const s = Math.sin(f * TAU / 48) * 1.6;
    const panel = (x0, x1, t0, t1, b0, b1, ramp, idx) => {
      const n = 4, w = (x1 - x0) / n;
      const yt = (x) => t0 + (t1 - t0) * (x - x0) / (x1 - x0);
      const yb = (x) => b0 + (b1 - b0) * (x - x0) / (x1 - x0);
      for (let i = 0; i < n; i++) {
        const x = x0 + w * (i + 0.5);
        part(() => {
          const top = Math.round(yt(x)), bot = Math.round(yb(x));
          const l = Math.round(x0 + w * i + 0.5), r = Math.round(x0 + w * (i + 1) - 0.5);
          for (let xx = l; xx <= r; xx++) {
            const u = (xx - l) / Math.max(1, r - l);
            const c = u < 0.2 ? ramp[2] : u < 0.45 ? ramp[3] : u < 0.75 ? ramp[2] : ramp[1];
            for (let y = top; y <= bot; y++) px(xx, y, c);
            px(xx, top, ramp[3]);
            for (const q of [0.22 + ((i + idx) % 3) * 0.07, 0.58 + ((i * 2 + idx) % 3) * 0.06]) {
              const ny = Math.round(top + (bot - top) * q);
              px(xx, ny - 1, ramp[3]); px(xx, ny, ramp[0]); px(xx, ny + 1, ramp[1]);
            }
            const sheen = Math.round((f * 1.5 + 72 - (i + idx * 4) * 4) % 72);
            if (u > 0.2 && u < 0.45) for (let k = 0; k < 6; k++) { const y = top + sheen - k; if (y > top && y < bot) px(xx, y, ramp[4]); }
          }
        }, "#143820");
      }
      for (const q of [0.1, 0.88]) {
        part(() => {
          for (let x = Math.round(x0); x <= Math.round(x1); x++) {
            const y = Math.round(yt(x) + (yb(x) - yt(x)) * q);
            px(x, y, WD[3]); px(x, y + 1, WD[2]); px(x, y + 2, WD[1]);
          }
          for (let i = 0; i < n; i++) { const x = Math.round(x0 + w * (i + 0.5)); const y = Math.round(yt(x) + (yb(x) - yt(x)) * q); rect(x, y, 1, 3, "#e8cc88"); }
        }, "#251728");
      }
      for (const x of [x0 + 1, x1 - 3]) part(() => rect(x, Math.round(yb(x + 1)) + 1, 3, 3, WD[1]));
    };
    panel(6, 23, 14 - s, 8, 59 - s, 52, BM, 0);
    panel(24, 43, 8, 14 + s, 52, 59 + s * 0.5, ["#183c24", "#245c2c", "#38843c", "#5cac48", "#b0e478"], 1);
    panel(44, 62, 14 + s, 8, 58 + s * 0.5, 53, BM, 2);
    for (const [x, y] of [[23.5, 14], [43.5, 19], [23.5, 44], [43.5, 50]]) part(() => rect(x, y, 2, 4, "#e4ac2c"));
    part(() => { poly([[7, 11], [11, 6], [13, 9]], ["#38843c", "#94d45c"]); poly([[12, 9], [20, 5], [16, 10]], ["#38843c", "#94d45c"]); });
    twinkle(f, 10, 17, 24, "#dcf8a0");
    twinkle(f, 32, 52, 34, "#dcf8a0");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bamboo_room_divider_16bit;
},
function(){
const portable_dvd_flip_player_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const SV = ["#4c5070", "#747c9c", "#a4acc8", "#d0d8ec", "#ffffff"];
    const DK = ["#181428", "#2c2840", "#46425c"];
    const an = Math.sin(f * TAU / 48) * 0.5;
    part(() => { poly([[5, 49], [63, 49], [61, 57], [58, 60], [10, 60], [7, 57]], SV.slice(0, 4)); rect(12, 54, 14, 1, "#4c5070"); rect(12, 56, 14, 1, "#4c5070"); });
    part(() => { poly([[13, 34], [55, 34], [63, 49], [5, 49]], SV.slice(1)); seg(14, 35, 54, 35, "#ffffff"); });
    part(() => { ell(30, 42, 17, 6.5, DK); });
    part(() => { ell(30, 42, 15, 5.5, ["#8088b0", "#b4bcdc", "#e8f0ff"]); }, null);
    const hue = ["#ff7c9c", "#ffc860", "#fff47c", "#80f0a0", "#70d0ff", "#b490ff"];
    for (let r = 6; r <= 13; r++) for (let k = 0; k < 6; k++) {
      const t = f * TAU / 24 + k * 0.18 + 2.2;
      px(30 + Math.cos(t) * r, 42 + Math.sin(t) * r * 0.37, hue[k]);
      px(30 - Math.cos(t) * r, 42 - Math.sin(t) * r * 0.37, hue[k]);
    }
    ell(30, 42, 4, 1.8, "#747c9c"); ell(30, 42, 2, 1, "#251728");
    for (const [x, c] of [[50, "#46425c"], [54, "#46425c"], [52, "#ff4c3c"]]) {
      const y = x === 52 ? 45 : 41;
      part(() => ell(x, y, 1.6, 1.2, c));
    }
    part(() => { rect(46, 54, 4, 2, "#80f0a0"); rect(52, 54, 4, 2, "#46425c"); });
    part(() => { rect(29, 30, 10, 6, "#747c9c"); rect(29, 30, 3, 6, "#d0d8ec"); rect(36, 30, 3, 6, "#4c5070"); });
    const hw = 26 * (1 - Math.abs(an) * 0.3), k = an * 9;
    const Lx = 34 - hw, Rx = 34 + hw;
    const q = [[Lx, 7 - k * 0.5], [Rx, 7 + k * 0.5], [Rx, 31 - k * 0.5], [Lx, 31 + k * 0.5]];
    part(() => { poly(q, SV.slice(1)); path([q[3], q[0], q[1]], "#ffffff"); });
    const at = (u, v) => {
      const top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u];
      const bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u];
      return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
    };
    const scr = [at(0.07, 0.12), at(0.93, 0.12), at(0.93, 0.88), at(0.07, 0.88)];
    const x0 = Math.round(scr[0][0]), x1 = Math.round(scr[1][0]);
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const ya = Math.round(scr[0][1] + (scr[1][1] - scr[0][1]) * u);
        const yb = Math.round(scr[3][1] + (scr[2][1] - scr[3][1]) * u);
        for (let y = ya; y <= yb; y++) {
          const v = (y - ya) / (yb - ya);
          const wave = u * 7 + v * 3 + Math.sin(v * 5 + f * TAU / 48) * 0.8 - f / 8;
          let c = hue[((Math.floor(wave) % 6) + 6) % 6];
          if (v > 0.72 + Math.sin(u * 9 + f * TAU / 24) * 0.08) c = v > 0.88 ? "#1c1c5c" : "#34308c";
          px(x, y, c);
        }
      }
      const c = at(0.5, 0.44);
      ell(c[0], c[1], 5, 5, "#ffffff");
      poly([[c[0] - 1, c[1] - 3], [c[0] + 3, c[1]], [c[0] - 1, c[1] + 3]], "#34308c");
    }, "#181428");
    const g1 = at(0.12, 0.2), g2 = at(0.24, 0.2), g3 = at(0.12, 0.48);
    seg(g1[0], g1[1], g2[0], g2[1], "#ffffff"); seg(g1[0], g1[1], g3[0], g3[1], "#ffffff");
    const led = at(0.95, 0.94); px(led[0], led[1], "#60ff90");
    twinkle(f, 18, 55, 37);
    twinkle(f, 40, 14, 52);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return portable_dvd_flip_player_16bit;
},
function(){
const coriolis_turntable_arc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const BL = ["#142a6c", "#1e449c", "#2c64c8", "#4890e4", "#90c8fc"];
    const SV = ["#4c5070", "#8a94b8", "#d0d8ec", "#ffffff"];
    const cx = 34, cy = 33, RX = 28, RY = 20;
    part(() => { ell(34, 58, 16, 5, SV); rect(27, 50, 15, 8, "#747c9c"); rect(27, 50, 4, 8, "#a4acc8"); });
    part(() => { ell(cx, cy + 5, RX, RY, BL.slice(0, 3)); });
    part(() => { ell(cx, cy, RX, RY, BL.slice(1)); }, "#0c1844");
    const rot = f * Math.PI / 48;
    for (let y = cy - RY; y <= cy + RY; y++) for (let x = cx - RX; x <= cx + RX; x++) {
      const u = (x - cx) / (RX - 2), v = (y - cy) / (RY - 2);
      const d = Math.hypot(u, v);
      if (d > 1) continue;
      const an = Math.atan2(v, u) - rot;
      const sector = Math.floor((an + TAU * 3) / (TAU / 8)) % 2;
      const lit = -0.5 * u - 0.6 * v;
      px(x, y, sector ? (lit > 0.3 ? "#4890e4" : "#2c64c8") : (lit > 0.3 ? "#64a8ec" : "#3c7cd8"));
      if (Math.abs(d - 0.55) < 0.035) px(x, y, "#90c8fc");
    }
    for (let k = 0; k < 8; k++) {
      const an = rot + k * TAU / 8 + TAU / 16;
      const x = cx + Math.cos(an) * (RX - 3.5), y = cy + Math.sin(an) * (RY - 3);
      rect(x - 1, y, 2, 1, k % 2 ? "#ffe45c" : "#ffffff");
    }
    const pos = (t) => {
      const an = -0.5 + t * 2.7;
      return [cx + Math.cos(an) * t * (RX - 6), cy + Math.sin(an) * t * (RY - 4)];
    };
    const q = (f + 27) % 48;
    const head = Math.min(1, q / 36);
    const tail = q > 36 ? (q - 36) / 12 : 0;
    for (let i = 0; i <= 13; i++) {
      const t = i / 13;
      if (t > head - 0.04 || t < tail) continue;
      const p = pos(t);
      rect(p[0], p[1], 2, 2, "#ffffff"); px(p[0] + 1, p[1] + 2, "#142a6c"); px(p[0], p[1] + 2, "#142a6c");
    }
    part(() => { ell(cx, cy, 4.5, 3.2, SV); ell(cx, cy - 1, 2.2, 1.6, SV); });
    const p = pos(head);
    const r = q > 42 ? 4.2 - (q - 42) * 0.55 : q < 4 ? 2 + q * 0.55 : 4.2;
    ell(p[0] + 1, p[1] + 2, r, r * 0.6, "#142a6c");
    part(() => { ell(p[0], p[1] - 2, r, r, ["#6c0c20", "#a81428", "#e42c34", "#ff6450", "#ffc0a8"]); px(p[0] - 1.5, p[1] - 4, "#ffffff"); });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return coriolis_turntable_arc_16bit;
},
function(){
const spinal_reflex_arc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const WM = ["#b07c7c", "#d8a89c", "#f4d0b8", "#fff0dc"];
    const GM = ["#6c3450", "#8c4868", "#a86484", "#c888a0"];
    const SN = ["#1c5c9c", "#2c88c8", "#5cbcec", "#b0e8ff"];
    const MN = ["#8c2430", "#c03c40", "#ec6458", "#ffa890"];
    const sens = [[7, 27], [10, 21], [15, 18], [20, 18], [26, 22]];
    const inter = [[26, 22], [31, 25], [32, 32], [35, 37], [42, 39]];
    const motor = [[42, 39], [48, 38], [53, 40], [56, 46]];
    part(() => { ell(34, 31, 22, 21, WM); });
    seg(34, 45, 34, 52, "#8c5470"); seg(33, 49, 33, 52, "#8c5470"); seg(34, 10, 34, 18, "#d8a89c");
    for (const [x, y] of [[20, 30], [48, 28], [44, 17], [24, 44], [42, 47], [19, 37], [50, 37]]) { rect(x, y, 2, 1, "#d8a89c"); px(x, y - 1, "#fff0dc"); }
    part(() => {
      for (const s of [-1, 1]) {
        cap(34 + s * 2, 29, 34 + s * 10, 19, 3.6, 2.4, GM);
        cap(34 + s * 2, 33, 34 + s * 9, 40, 4, 6, GM);
      }
      rect(31, 28, 7, 7, "#a86484");
    }, "#6c3c5c");
    part(() => ell(34, 31, 1.6, 1.6, "#fff0dc"), "#6c3c5c");
    const line = (p, ramp) => { for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.1, 1.1, ramp); };
    part(() => { line(sens, SN); }, "#0c2c58");
    part(() => { line(inter, ["#5c2c80", "#8448ac", "#ac70d4"]); }, "#3c1850");
    part(() => { line(motor, MN); }, "#4c0c1c");
    part(() => { ell(13, 18, 4.2, 3.8, SN); ell(13, 18, 1.6, 1.4, "#1c5c9c"); });
    for (const [x, y] of [[26, 22], [42, 39]]) part(() => { ell(x, y, 2.6, 2.6, ["#c88a18", "#f8c030", "#ffea80"]); });
    part(() => { poly([[4, 26], [11, 26], [12, 33], [5, 34]], ["#c07c5c", "#ecb08c", "#ffd8bc"]); px(7, 30, "#c03c40"); px(9, 31, "#c03c40"); });
    part(() => { cap(52, 53, 58, 47, 4.5, 4.5, MN); seg(51, 51, 56, 46, "#ffa890"); seg(54, 55, 60, 49, "#8c2430"); ell(50, 57, 2, 2, ["#d8ccb0", "#fff8e0"]); ell(60, 43, 2, 2, ["#d8ccb0", "#fff8e0"]); });
    const all = sens.concat(inter.slice(1), motor.slice(1));
    const len = [];
    let total = 0;
    for (let i = 1; i < all.length; i++) { const d = Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]); len.push(d); total += d; }
    const at = (s) => {
      for (let i = 0; i < len.length; i++) {
        if (s <= len[i]) { const u = s / len[i]; return [all[i][0] + (all[i + 1][0] - all[i][0]) * u, all[i][1] + (all[i + 1][1] - all[i][1]) * u]; }
        s -= len[i];
      }
      return all[all.length - 1];
    };
    for (let k = 0; k < 3; k++) {
      const u = (f / 48 + k / 3) % 1;
      for (let j = 3; j >= 1; j--) if (u * total - j * 2 > 0) { const p = at(u * total - j * 2); glint(p[0], p[1], j === 1 ? "#ffea80" : "#f8c030"); }
      const p = at(u * total);
      star(Math.round(p[0]), Math.round(p[1]), 2, "#ffc828");
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) glint(p[0] + dx, p[1] + dy, "#ffea80");
    }
    const m = (f + 4) % 16;
    if (m < 6) { glint(60, 55 + m * 0.5, "#ffea80"); glint(57, 58 + m * 0.4, "#ffea80"); glint(63, 52, "#ffea80"); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return spinal_reflex_arc_16bit;
},
function(){
const medical_triage_tags_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const an = Math.sin(f * TAU / 48) * 0.17 + Math.sin(f * TAU / 16) * 0.03;
    const c = Math.cos(an), s = Math.sin(an);
    const P = (x, y) => [34 + (x - 34) * c - (y - 8) * s, 8 + (x - 34) * s + (y - 8) * c];
    const inv = (x, y) => [34 + (x - 34) * c + (y - 8) * s, 8 - (x - 34) * s + (y - 8) * c];
    part(() => {
      const a = P(28, 19), b = P(34, 7), d = P(40, 19);
      cap(a[0], a[1], b[0], b[1], 1, 1, ["#8a7450", "#c8b080", "#f0e0b0"]);
      cap(b[0], b[1], d[0], d[1], 1, 1, ["#8a7450", "#c8b080", "#f0e0b0"]);
    });
    const stripes = [["#14803c", "#24ac4c", "#60dc70"], ["#d49408", "#f8c818", "#ffe870"], ["#a81420", "#e0282c", "#ff6c54"], ["#140c1c", "#2c2438", "#504464"]];
    part(() => {
      area(10, 8, 58, 64, (x, y) => {
        const [u, v] = inv(x, y);
        if (u < 20 || u > 48 || v < 14 || v > 61) return null;
        if (v < 18 && (u < 20 + (18 - v) || u > 48 - (18 - v))) return null;
        if ((u - 34) * (u - 34) + (v - 19) * (v - 19) < 6) return "#6c6488";
        const shade = u < 23 ? 2 : u > 43 ? 0 : 1;
        if (v < 29) {
          if ((v > 23 && v < 24.2 && u > 24 && u < 44) || (v > 26 && v < 27.2 && u > 24 && u < 38)) return "#6c6488";
          return ["#cfc8d8", "#f4f0e8", "#ffffff"][shade];
        }
        const k = Math.min(3, Math.floor((v - 29) / 8));
        const m = (v - 29) % 8;
        if (m < 1) return (Math.floor(u) % 3) ? "#f4f0e8" : "#504464";
        if (m < 2) return stripes[k][2];
        if (u > 25 && u < 31 && m > 3 && m < 6) return stripes[k][2];
        if (u > 34 && u < 43 && m > 4 && m < 5.5) return "#ffffff";
        return stripes[k][shade];
      });
    });
    const h = P(34, 19);
    ell(h[0], h[1], 1.4, 1.4, "#251728");
    part(() => { const a = P(34, 7); ell(a[0], a[1], 2.6, 2.6, ["#565c80", "#bcc8e4", "#ffffff"]); });
    seg(h[0], h[1], P(34, 8)[0], P(34, 8)[1], "#c8b080");
    const q = f % 24;
    if (q < 10) {
      const side = an > 0 ? 1 : -1;
      for (let i = 0; i < 5; i++) { glint(34 - side * (20 + q * 0.6) + side * i, 36, "#cfe8ff"); glint(34 - side * (22 + q * 0.4) + side * i, 47, "#cfe8ff"); }
    }
    const g1 = P(23, 31), g2 = P(45, 25);
    twinkle(f, 6, Math.round(g1[0]), Math.round(g1[1]));
    twinkle(f, 30, Math.round(g2[0]), Math.round(g2[1]));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return medical_triage_tags_16bit;
},
function(){
const wooden_sock_blocker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  function scene(f) {
    const WD = ["#a87444", "#c89860", "#e4bc80", "#f4d8a4", "#fff0cc"];
    const an = Math.sin(f * TAU / 48) * 0.12;
    const c = Math.cos(an), s = Math.sin(an);
    const P = (x, y) => [36 + (x - 36) * c - (y - 8) * s, 8 + (x - 36) * s + (y - 8) * c];
    const inv = (x, y) => [36 + (x - 36) * c + (y - 8) * s, 8 - (x - 36) * s + (y - 8) * c];
    const shape = [[26, 16], [47, 16], [47, 36], [50, 43], [49, 50], [44, 55], [37, 55], [27, 59], [19, 60], [14, 57], [12, 51], [15, 46], [22, 43], [27, 40], [26, 30]].map((p) => P(p[0], p[1]));
    part(() => {
      const a = P(36, 17), b = P(36, 11);
      cap(a[0], a[1], b[0], b[1], 1, 1, ["#565c80", "#a4acc8", "#eef4ff"]);
      let prev = b;
      for (let i = 1; i <= 10; i++) {
        const t = Math.PI / 2 - i / 10 * Math.PI * 1.45;
        const p = P(36 + Math.cos(t) * 3.4, 8.4 + Math.sin(t) * 3.4);
        cap(prev[0], prev[1], p[0], p[1], 1, 1, ["#565c80", "#a4acc8", "#eef4ff"]);
        prev = p;
      }
    });
    part(() => {
      poly(shape, WD.slice(1));
      area(4, 10, 64, 64, (x, y) => {
        if (!g[y * S + x]) return null;
        const [u, v] = inv(x, y);
        const gr = (u + Math.sin(v * 0.17) * 2.4 + 40) % 7;
        if (gr < 0.9) return "#c89860";
        return null;
      });
      for (let i = 0; i < shape.length; i++) {
        const a = shape[i], b = shape[(i + 1) % shape.length];
        const left = i >= 7;
        seg(a[0], a[1], b[0], b[1], left ? "#fff0cc" : "#a87444");
      }
      const cuff = [P(27, 21), P(46, 21)];
      seg(cuff[0][0], cuff[0][1], cuff[1][0], cuff[1][1], "#a87444");
      seg(cuff[0][0], cuff[0][1] + 1, cuff[1][0], cuff[1][1] + 1, "#fff0cc");
      path([P(14, 50), P(19, 51), P(21, 58)], "#a87444");
      path([P(48, 42), P(42, 46), P(44, 53)], "#a87444");
      area(4, 10, 64, 64, (x, y) => {
        const [u, v] = inv(x, y);
        const hx = (u - 36.5) / 7, hy = -(v - 33) / 7;
        const q = hx * hx + hy * hy - 1;
        if (q * q * q - hx * hx * hy * hy * hy <= 0) px(x, y, null);
        else {
          const gx = hx * 0.82, gy = hy * 0.82;
          const q2 = gx * gx + gy * gy - 1;
          if (q2 * q2 * q2 - gx * gx * gy * gy * gy <= 0) return gy > 0.1 ? "#a87444" : "#fff0cc";
        }
        return null;
      });
    });
    const e = P(36, 17);
    part(() => ell(e[0], e[1] + 1, 2.2, 2.2, ["#8a5610", "#f8c030", "#ffea80"]));
    const q = f % 32;
    if (q < 14) {
      for (let i = 0; i < 6; i++) { glint(6 + q + i, 24 + (i > 3 ? 1 : 0), "#b0e0f8"); if (i < 4) glint(52 + q * 0.6 + i, 33 - (i > 2 ? 1 : 0), "#b0e0f8"); }
    }
    const t = P(31, 25);
    twinkle(f, 20, Math.round(t[0]), Math.round(t[1]));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_sock_blocker_16bit;
}
]);
