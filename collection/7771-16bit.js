window.pixelBatch("7771-16bit",[
function(){
const hearing_aid_dryer_box_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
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
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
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
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  const WH = ["#8e96b8", "#bcc4dc", "#e4e9f6", "#ffffff"];
  const SKN = ["#8a6448", "#b88c64", "#dcb488", "#f6d8b0"];
  const UV = ["#4a2490", "#7440c8", "#a468f0", "#cca0ff", "#eed8ff"];
  function scene(f, t) {
    const glow = (Math.sin(t * 2) + 1) / 2;
    part(() => box(10, 7, 48, 30, WH, 9));
    part(() => box(14, 11, 40, 23, ["#2c1c54", "#3c2870", "#503890"], 6), "#8e96b8");
    area(15, 12, 52, 33, (x, y) => {
      const d = Math.hypot((x - 34) / 1.5, y - 20);
      if (d < 4 + glow * 3) return UV[3];
      if (d < 7 + glow * 4) return UV[2];
      if (d < 10 + glow * 5) return UV[1];
      return null;
    });
    part(() => box(25, 13, 18, 6, ["#bcc4dc", "#e4e9f6", "#ffffff"], 2), "#4a2490");
    for (let x = 28; x <= 40; x += 4) rect(x, 15, 2, 2, glow > 0.4 ? UV[4] : UV[2]);
    for (let k = -2; k <= 2; k++) {
      const len = 4 + glow * 6;
      for (let i = 0; i < len; i++) if ((i + Math.floor(f / 2)) % 4 < 2) px(34 + k * 4 + k * i * 0.5, 22 + i, UV[4]);
    }
    part(() => { box(17, 35, 8, 5, WH, 1); box(43, 35, 8, 5, WH, 1); });
    part(() => poly([[10, 36], [58, 36], [63, 48], [5, 48]], ["#bcc4dc", "#e4e9f6", "#ffffff"]));
    part(() => poly([[14, 38], [54, 38], [58, 47], [10, 47]], ["#6a4ca8", "#8a68c8", "#a888e0"]), "#8e96b8");
    part(() => box(5, 47, 59, 14, WH, 6));
    seg(8, 49, 60, 49, "#ffffff"); seg(8, 55, 60, 55, "#bcc4dc");
    part(() => box(29, 50, 11, 4, ["#4a5478", "#6c78a0", "#98a4c8"], 1));
    part(() => ell(52, 55, 2.2, 2.2, [UV[1], UV[2], glow > 0.5 ? UV[4] : UV[3]]), "#2c1c54");
    part(() => {
      cap(42, 37, 46, 40, 3.6, 4.6, SKN);
      cap(46, 40, 44, 44, 4.6, 3.6, SKN);
      cap(44, 44, 39, 45, 3.6, 2.6, SKN);
    }, "#4a2c18");
    px(43, 36, "#fff0d8"); px(45, 38, "#fff0d8"); rect(46, 41, 2, 3, "#6c78a0");
    part(() => { path([[40, 36], [33, 33], [27, 35], [24, 39]], "#f4fbff"); path([[40, 37], [33, 34], [28, 36], [25, 40]], "#bcd8ec"); }, "#4a3c70");
    part(() => ell(23, 42, 3.8, 3.4, ["#8aa8c8", "#c8e0f4", "#ffffff"]), "#3c3060");
    ell(22, 43, 1.4, 1.2, "#8aa8c8");
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 48 / 48;
      const x = [20, 31, 49, 17][k] + Math.sin(p * 8 + k) * 1.5, y = 40 - p * 22;
      if (p < 0.55) {
        part(() => { ell(x, y, 1.6, 1.6, ["#48a0e0", "#90d4ff", "#e0f6ff"]); px(x, y - 2, "#90d4ff"); }, "#20508c");
      } else if (p < 0.75) star(x, y, p < 0.65 ? 2 : 1, "#cca0ff");
    }
    twinkle(f, 4, 17, 14, "#cca0ff");
    twinkle(f, 28, 50, 29, "#cca0ff");
    twinkle(f, 40, 13, 52, "#cca0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hearing_aid_dryer_box_16bit;
},
function(){
const cedar_moth_rings_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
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
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  const CD = ["#5c1a10", "#8a2c18", "#b44428", "#d86a40", "#f09c68"];
  const HG = ["#666f88", "#949db4", "#c3cad9", "#f4f7ff"];
  function ring(cx, cy, ph) {
    part(() => area(cx - 13, cy - 13, cx + 13, cy + 13, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 11.8 || d < 4.4) return null;
      const l = (-dx - dy) / 17;
      const edge = d > 10.2 || d < 5.9;
      let k = l > 0.3 ? 3 : l > -0.35 ? 2 : 1;
      if (edge) k += (d > 10.2 ? l > 0 : l < 0) ? 1 : -1;
      const grain = Math.sin(d * 2.4 + Math.sin(Math.atan2(dy, dx) * 3 + ph) * 1.8);
      if (!edge && grain > 0.72) k -= 1;
      return CD[Math.max(0, Math.min(4, k))];
    }), "#2c0a06");
    px(cx - 6, cy - 7, "#ffcca0"); px(cx - 7, cy - 6, "#ffcca0"); px(cx - 5, cy - 8, "#ffcca0");
  }
  function scene(f, t) {
    const s = Math.sin(t) * 1.8;
    part(() => {
      cap(34, 17, 34, 13, 1.2, 1.2, HG);
      cap(34, 13, 39, 10, 1.2, 1.2, HG);
      cap(39, 10, 37, 6, 1.2, 1.2, HG);
      cap(37, 6, 32, 6, 1.2, 1.2, HG);
      cap(32, 6, 30, 9, 1.2, 1.2, HG);
    });
    part(() => {
      cap(34, 18, 10, 30, 2.4, 2.4, ["#8a5a24", "#b8823a", "#dcae5c", "#f8d488"]);
      cap(34, 18, 58, 30, 2.4, 2.4, ["#8a5a24", "#b8823a", "#dcae5c", "#f8d488"]);
      cap(10, 30, 58, 30, 1.8, 1.8, ["#8a5a24", "#b8823a", "#dcae5c"]);
    });
    part(() => ell(34, 18, 3.4, 3, ["#8a5a24", "#dcae5c", "#f8d488"]));
    const a = Math.round(s), b = Math.round(Math.sin(t - 1.4) * 1.8), c = Math.round(Math.sin(t - 2.8) * 1.8);
    const cord = (x, y) => { seg(x, 30, x, y, "#e8d4a8"); seg(x + 1, 30, x + 1, y, "#a08050"); part(() => ell(x, 30, 1.8, 2.4, ["#b4362c", "#e85c48", "#ff9c80"]), "#4a0c08"); };
    cord(19 + a, 40); cord(48 + c, 40); cord(33 + b, 47);
    ring(19 + a, 45, 0);
    ring(48 + c, 45, 2);
    ring(33 + b, 50, 4);
    for (let k = 0; k < 8; k++) {
      const p = (f + k * 6) % 48 / 48;
      const x = [11, 24, 44, 56, 15, 52, 23, 46][k] + Math.sin(p * 7 + k) * 2.4;
      const y = 33 - p * 22 - (k % 3) * 2;
      if (p < 0.12 || p > 0.86) glint(x, y, "#48c478");
      else if (k % 3 === 0) {
        part(() => ell(x, y, 2.6, 1.4, ["#1c8c50", "#48c478", "#a8f4c0"], -0.6 + Math.sin(p * 9)), "#0c4c30");
      } else {
        star(x, y, p > 0.3 && p < 0.65 ? 1 : 0, "#48c478");
        glint(x + 1, y + 1, "#2c9c60");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cedar_moth_rings_16bit;
},
function(){
const fx_origami_bird_burst_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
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
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  const PA = ["#8ab0d8", "#bcd8f0", "#e8f4ff", "#ffffff"];
  function bird(x, y, s, flap, dir) {
    const P = list => list.map(([u, v]) => [x + dir * u * s, y + v * s]);
    const w = flap, tipY = -w * 9;
    part(() => {
      poly(P([[-9, -3], [-4, -2], [-1, 1], [-4, 1]]), "#e8f4ff");
      poly(P([[-4, 0], [5, 0], [1, 4]]), "#bcd8f0");
      poly(P([[3, 0], [10, -5], [6, 2]]), "#8ab0d8");
      poly(P([[-3, 1], [-2, tipY], [4, 1]]), "#ffffff");
      poly(P([[0, 1], [-2, tipY], [4, 1]]), "#d4e8fc");
    }, "#35589c");
    const [e] = P([[-7, -3]]);
    px(e[0], e[1], "#35589c");
  }
  function pos(p) {
    const a = p * Math.PI * 3 + 0.6;
    return [34 + Math.sin(a) * (15 + p * 4), 55 - p * 41 + Math.cos(a) * 3];
  }
  function scene(f, t) {
    for (let i = 0; i < 90; i++) {
      const p = i / 90;
      const [x, y] = pos(p);
      const k = (i - f * 1.875 + 180) % 15;
      if (k < 8) {
        px(x, y, k < 3 ? "#e8fcff" : "#8adcf4");
        if (k < 3 && i > 8 && i < 80) px(x, y + 1, "#54b4e0");
      }
    }
    for (let k = 0; k < 3; k++) {
      const r = 8 + ((f + k * 16) % 48) / 48 * 18;
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2 + t;
        if (i % 12 < 7) glint(34 + Math.cos(a) * r, 58 + Math.sin(a) * r * 0.18, k ? "#8adcf4" : "#d4f8ff");
      }
    }
    const list = [];
    for (let i = 0; i < 7; i++) {
      const p = (i / 7 + f / 48) % 1;
      list.push([p, i]);
    }
    list.sort((a, b) => Math.cos(a[0] * Math.PI * 3 + 0.6) - Math.cos(b[0] * Math.PI * 3 + 0.6));
    for (const [p, i] of list) {
      const [x, y] = pos(p);
      const s = 0.6 + Math.min(1, Math.sin(Math.PI * p) * 1.6) * 0.55;
      const flap = Math.sin(t * 6 + i * 2.1) * 0.75 + 0.25;
      bird(x, y, s, flap, Math.cos(p * Math.PI * 3 + 0.6) >= 0 ? 1 : -1);
    }
    twinkle(f, 4, 34, 26, "#8adcf4");
    twinkle(f, 20, 12, 18, "#8adcf4");
    twinkle(f, 36, 54, 42, "#8adcf4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fx_origami_bird_burst_16bit;
},
function(){
const tetherball_pole_spin_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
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
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  const POLE = ["#565f7c", "#8a94b0", "#c2cade", "#f4f7ff"];
  const YB = ["#a86404", "#e09c0c", "#ffcc20", "#ffe864", "#fffbc0"];
  function scene(f, t) {
    const a = t * 2;
    const bx = 34 + Math.cos(a) * 21, by = 39 + Math.sin(a) * 9;
    const front = Math.sin(a) >= 0, r = 8 + Math.sin(a) * 1.2;
    part(() => ell(34, 58, 13, 4.5, ["#3a4260", "#565f7c", "#8a94b0"]));
    part(() => ell(34, 56, 6, 2.6, POLE));
    function ball() {
      seg(34, 11, bx, by - r + 1, "#6a4a30");
      seg(35, 11, bx + 1, by - r + 1, "#f0d8a8");
      part(() => ell(bx, by, r, r, YB), "#5a3004");
      const rot = a * 1.5;
      for (let k = 0; k < 3; k++) {
        const q = rot + k * Math.PI * 2 / 3;
        for (let i = 1; i <= 12; i++) {
          const d = i / 12 * (r - 0.8), w = q + i * 0.09;
          px(bx + Math.cos(w) * d, by + Math.sin(w) * d, "#2c6cc0");
        }
      }
      px(bx - 3, by - 4, "#ffffff"); px(bx - 4, by - 3, "#ffffff"); px(bx - 2, by - 4, "#fffbc0");
      part(() => ell(bx, by - r + 1, 1.6, 1.4, POLE), "#3a2a20");
    }
    function trail() {
      for (let k = 1; k <= 9; k++) {
        const q = a - 0.34 - k * 0.09;
        const x = 34 + Math.cos(q) * 21, y = 39 + Math.sin(q) * 9;
        if ((Math.sin(q) >= 0) !== front) continue;
        glint(x, y, k < 4 ? "#ffcc20" : "#e09c0c");
        if (k < 6) { glint(x, y - 4, "#ffe864"); glint(x, y + 4, "#e09c0c"); }
      }
    }
    if (!front) { trail(); ball(); }
    part(() => {
      area(32, 9, 36, 55, x => POLE[x === 32 ? 2 : x === 33 ? 3 : x === 34 ? 2 : x === 35 ? 1 : 0]);
    });
    part(() => ell(34, 8, 3.2, 3.2, ["#8a1018", "#d8302c", "#ff7860"]));
    px(33, 7, "#ffd0c0");
    for (let k = 0; k < 4; k++) {
      const y = 13 + k * 3 + (f % 24) / 8;
      seg(31, y + 1, 37, y - 1, "#f0d8a8");
      seg(31, y + 2, 37, y, "#8a6438");
      px(30, y + 1, K); px(38, y - 1, K);
    }
    if (front) { trail(); ball(); }
    twinkle(f, 2, 52, 16);
    twinkle(f, 26, 15, 22);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tetherball_pole_spin_16bit;
},
function(){
const electric_fabric_press_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};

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
      if (d > 1.04) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
  function box(x, y, w, h, r, round) {
    const q = round || 0, n = r.length;
    area(x, y, x + w - 1, y + h - 1, (i, j) => {
      const a = Math.min(i - x, x + w - 1 - i), b = Math.min(j - y, y + h - 1 - j);
      if (a < q && b < q && (q - a) * (q - a) + (q - b) * (q - b) > q * q + 0.5) return null;
      if (j - y < 2 || i - x < 1) return tone(r, n - 1);
      if (y + h - 1 - j < 2 || x + w - 1 - i < 2) return tone(r, 0);
      return tone(r, (i - x) + (j - y) < (w + h) * 0.45 ? n - 2 : Math.max(1, n - 3));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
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
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + a, y = m[1] + b;
        if (inner(x, y) && !out[y * S + x]) out[y * S + x] = "#968db3";
      }
    }
    for (const m of mist) if (inner(m[0], m[1])) out[m[1] * S + m[0]] = "#f4f6ff";
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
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

  const CR = ["#a48860", "#ccb084", "#ead4a8", "#f8e8c4", "#fff8e4"];
  const PAD = ["#5c6480", "#8890ac", "#b8c0d8", "#dce2f2"];
  const SHIRT = ["#1c6498", "#2c8cc4", "#4cb4e4", "#90dcf8"];
  function scene(f) {
    const close = f < 10 ? 0 : f < 18 ? Math.pow((f - 10) / 8, 2) : f < 34 ? 1 : f < 42 ? 1 - (f - 34) / 8 : 0;
    const gap = Math.round((1 - close) * 13);
    part(() => { box(16, 53, 5, 9, PAD, 1); box(47, 53, 5, 9, PAD, 1); });
    part(() => box(13, 46, 42, 10, CR, 3));
    part(() => ell(19, 51.5, 2.2, 2.2, ["#8a1018", "#e8403c", "#ff9080"]));
    ell(26, 51.5, 2.2, 2.2, close === 1 ? "#48e070" : "#2c6c40");
    rect(32, 50, 18, 3, "#5c6480"); rect(33, 51, 4 + Math.round(close * 12), 1, "#ffb830");
    part(() => box(28, 36 - gap, 12, gap + 6, PAD, 2));
    for (let y = 40 - gap; y < 39; y += 3) rect(30, y, 8, 1, "#5c6480");
    part(() => box(13, 40, 42, 7, PAD, 3));
    part(() => poly([[16, 39], [23, 37], [29, 38], [34, 40], [39, 38], [45, 37], [52, 39], [54, 42], [49, 43], [47, 41], [21, 41], [19, 43], [14, 42]], SHIRT));
    seg(30, 38, 34, 41, "#1c6498"); seg(38, 38, 34, 41, "#1c6498");
    off(0, -gap, () => {
      part(() => box(12, 25, 44, 13, CR, 5));
      seg(15, 33, 52, 33, "#ccb084");
      for (let x = 18; x <= 26; x += 3) rect(x, 28, 2, 3, "#a48860");
      part(() => box(37, 28, 13, 4, ["#24586c", "#2c8c90", "#5cd0c0"], 1), "#14303c");
      rect(39, 29, 2, 2, "#d4fff4"); rect(43, 29, 5, 1, "#d4fff4");
      part(() => { cap(23, 22, 45, 22, 2.2, 2.2, PAD); cap(23, 22, 22, 25, 1.6, 1.6, PAD); cap(45, 22, 46, 25, 1.6, 1.6, PAD); });
    });
    part(() => { box(10, 36, 4, 12, PAD, 2); box(54, 36, 4, 12, PAD, 2); });
    if (f >= 18 && f < 38) {
      const k = f - 18;
      for (const d of [-1, 1]) {
        for (let i = 1; i >= 0; i--) {
          const p = k - i * 8;
          if (p < 0 || p > 11) continue;
          const x = 34 + d * (22 + Math.min(3, p * 0.6)), y = 39 - p * 0.9;
          const r = p < 3 ? 2.2 + p * 0.5 : p < 8 ? 3.6 : 3.6 - (p - 7) * 0.5;
          part(() => {
            ell(x, y, r, r, "#f4f6ff");
            ell(x + d * r * 0.4, y - r * 0.9, r * 0.7, r * 0.7, "#ffffff");
            ell(x - d * r * 0.3, y + r * 0.8, r * 0.6, r * 0.6, "#d8def4");
          }, "#7c84a8");
          px(x - 1, y - 1, W);
        }
      }
    }
    twinkle(f, 2, 17, 16);
    twinkle(f, 19, 45, 28, "#fff8e4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_fabric_press_16bit;
},
function(){
const desk_calendar_flip_blocks_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const WOOD = ["#5a2c22", "#874a2b", "#b56f36", "#d99a50", "#f2c577"];
  const PIPS = { 1: [[0, 0]], 3: [[-1, -1], [0, 0], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 2: [[-1, -1], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]] };
  function die(x, y, face, pip, sq) {
    const h = 17 - sq, top = y + sq, w = 17 + sq;
    part(() => {
      poly([[x, top], [x + 5, top - 5], [x + w + 4, top - 5], [x + w - 1, top]], vgrad(top - 5, top, ["#ffffff", "#f4f0f6"], 0));
      poly([[x + w, top], [x + w + 4, top - 5], [x + w + 4, top + h - 6], [x + w, top + h - 1]], "#b9aecb");
      rect(x, top, w, h, (a, b) => (a >= x + w - 2 || b >= top + h - 2) ? "#d5cddd" : (a + b < x + top + 9 ? "#ffffff" : "#f3eef2"));
    });
    line(x + 1, top, x + w - 1, top, "#ffffff");
    line(x + w, top, x + w, top + h - 1, "#8d7fa6");
    const cx = x + (w >> 1), cy = top + (h >> 1);
    for (const [i, j] of PIPS[face]) {
      const a = cx + i * 5 - 1, b = cy + j * (sq ? 4 : 5) - 1;
      rect(a, b, 3, 3, pip);
      px(a, b, "#7a5a78");
    }
    rect(x + 8, top - 3, 3, 2, pip);
    rect(x + w + 1, top + 4, 2, 3, "#6b5a80");
  }
  const art = (t) => {
    part(() => {
      poly([[8, 38], [60, 38], [62, 50], [6, 50]], vgrad(38, 50, ["#5a2c22", "#6e3824"]));
    });
    die(10, 24, mod(t + 12, 48) < 24 ? 2 : 4, "#27528a", 0);
    const phase = t % 24, air = phase >= 4 && phase < 18 ? Math.round(12 * Math.sin((phase - 4) / 14 * Math.PI)) : 0;
    const sq = phase === 2 || phase === 3 || phase === 18 || phase === 19 ? 2 : 0;
    const face = (phase < 11) === (t < 24) ? 3 : 5;
    const spin = air >= 11;
    if (spin) {
      part(() => {
        const x = 36, y = 26 - air;
        poly([[x + 9, y - 6], [x + 22, y + 6], [x + 10, y + 19], [x - 3, y + 7]], ball(x + 9, y + 7, 16, 16, ["#b9aecb", "#d5cddd", "#f3eef2", "#ffffff"]));
      });
      rect(44, 31 - air, 3, 3, "#c0303c"); rect(39, 27 - air, 3, 3, "#c0303c"); rect(50, 36 - air, 3, 3, "#c0303c");
    } else die(35, 25 - air, face, "#c0303c", sq);
    if (air > 4) { line(38, 45 - air, 38, 40, "#e8c992"); line(52, 45 - air, 52, 40, "#e8c992"); }
    part(() => {
      rect(10, 43, 49, 9, vgrad(43, 52, ["#f2c577", "#d99a50", "#d99a50", "#b56f36"]));
    });
    line(11, 43, 57, 43, "#ffe2a6");
    for (let i = 0; i < 3; i++) line(14 + i * 15, 49, 22 + i * 15, 49, "#b56f36");
    oval(18, 46, 2, 2, "#e5544a"); px(17, 45, "#ffb0a0");
    poly([[26, 48], [31, 44], [36, 48]], "#4e8f5c"); px(31, 45, "#a7d98a");
    oval(43, 46, 2, 2, "#3f7fc0"); px(42, 45, "#a8d8f5");
    rect(49, 45, 5, 3, "#8d4f9a"); px(50, 45, "#d59ae0");
    part(() => {
      poly([[5, 50], [63, 50], [61, 60], [7, 60]], vgrad(50, 60, ["#d99a50", "#b56f36", "#b56f36", "#874a2b"]));
      rect(5, 40, 4, 12, tube(5, 9, WOOD));
      rect(59, 40, 4, 12, tube(58, 64, WOOD));
    });
    line(9, 51, 58, 51, "#f2c577");
    path([[12, 55], [20, 54], [29, 56], [34, 55]], "#874a2b");
    path([[39, 57], [47, 56], [56, 57]], "#874a2b");
    oval(34, 55, 3, 2, ball(34, 55, 3, 2, ["#8a5a18", "#e0a830", "#fff0a0"]));
    if (phase >= 18 && phase < 23) {
      const s = phase - 18;
      part(() => { oval(33 - s, 41 - s, 2, 1, "#f4e4c8"); oval(58 + (s >> 1), 40 - s, 2, 1, "#f4e4c8"); }, "#8a6a58");
    }
    twinkle(t, 20, 55, 14, "#ffe45c");
    twinkle(t, 40, 9, 16, "#ffe45c", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return desk_calendar_flip_blocks_16bit;
},
function(){
const rattan_daybed_canopy_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const RAT = ["#6b3418", "#99521f", "#c47a2b", "#e3a444", "#f8cd72"];
  const PIL = ["#3d6f9c", "#5c9cc4", "#83c6e2", "#b4e4f2", "#e8fbff"];
  const CUSH = ["#b89a78", "#d6bd98", "#eeddba", "#fbf0d4", "#fffbec"];
  function weave(x, y) {
    const a = mod(x + y, 5), b = mod(x - y, 5);
    if (a === 0) return "#f8cd72";
    if (b === 0) return "#c47a2b";
    return a === 1 || b === 1 ? "#6b3418" : "#8a461c";
  }
  function pillow(cx, cy, puff, tilt) {
    const w = 11 + puff * 0.6, h = 7 + puff;
    part(() => {
      poly([[cx - w, cy - h + tilt], [cx - w * 0.4, cy - h + 2], [cx + w * 0.4, cy - h + 2], [cx + w, cy - h - tilt],
        [cx + w - 2, cy], [cx + w, cy + h - tilt], [cx, cy + h - 2], [cx - w, cy + h + tilt], [cx - w + 2, cy]], ball(cx, cy, w + 2, h + 3, PIL, 0.7));
    });
    path(bez([cx - w + 3, cy + 3], [cx, cy + 6 + puff], [cx + w - 3, cy + 2]), "#5c9cc4");
    line(cx - 6, cy - h + 4, cx - 2, cy - h + 4, "#e8fbff");
    px(cx, cy, "#3d6f9c"); px(cx - 1, cy - 1, "#e8fbff");
  }
  const art = (t) => {
    const p1 = Math.round(1.4 * wave(t, 48)), p2 = Math.round(1.4 * wave(t, 48, -1.6));
    part(() => {
      for (const x of [8, 56]) poly([[x, 50], [x + 4, 50], [x + 3, 61], [x + 1, 61]], tube(x, x + 4, RAT));
    });
    part(() => {
      const top = bez([9, 26], [34, -6], [59, 26], 24);
      poly(top.concat([[59, 45], [9, 45]]), weave);
    });
    part(() => path(bez([9, 26], [34, -6], [59, 26], 24), (x, y) => (x + y) % 6 < 2 ? "#c47a2b" : (y < 16 ? "#f8cd72" : "#e3a444"), 3));
    oval(34, 16, 5, 5, "#e3a444"); oval(34, 16, 3, 3, "#6b3418"); oval(34, 16, 1, 1, "#f8cd72");
    pillow(22, 31 - (p1 >> 1), p1, 1);
    pillow(46, 31 - (p2 >> 1), p2, -1);
    part(() => {
      const lift = Math.round(wave(t, 48, -0.8));
      poly([[9, 40 - lift], [20, 37 - lift], [48, 37 - lift], [59, 40 - lift], [61, 48], [57, 51], [11, 51], [7, 48]], vgrad(36, 52, ["#fffbec", "#fbf0d4", "#fbf0d4", "#eeddba", "#d6bd98"]));
    });
    path(bez([9, 44], [34, 47], [59, 44]), "#d6bd98");
    for (let x = 16; x <= 52; x += 9) { px(x, 41, "#b89a78"); px(x, 40, "#fffbec"); }
    line(13, 39, 26, 38, "#ffffff");
    part(() => {
      for (const s of [0, 1]) {
        const x = s ? 55 : 5;
        rect(x + 1, 34, 6, 19, tube(x, x + 9, RAT));
        oval(x + 4, 34, 4, 3, ball(x + 4, 34, 4, 3, RAT));
      }
    });
    for (let y = 40; y <= 50; y += 5) { line(6, y, 11, y, "#6b3418"); line(56, y, 61, y, "#6b3418"); }
    oval(9, 34, 1, 1, "#6b3418"); oval(59, 34, 1, 1, "#6b3418");
    part(() => rect(12, 51, 44, 5, weave));
    line(12, 51, 55, 51, "#f8cd72"); line(12, 55, 55, 55, "#99521f");
    twinkle(t, 6, 55, 10, "#ffe45c");
    twinkle(t, 30, 11, 14, "#b4e4f2", 2);
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rattan_daybed_canopy_16bit;
},
function(){
const handheld_gps_navigator_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const ORG = ["#8f2f12", "#c24a14", "#ee7418", "#ff9c2c", "#ffc766"];
  const RUB = ["#1c1824", "#34303e", "#514c5e", "#766f86"];
  const art = (t) => {
    part(() => {
      rect(21, 8, 7, 10, tube(21, 28, RUB));
      oval(24, 8, 3, 3, ball(24, 8, 3, 3, RUB));
    });
    line(21, 12, 27, 12, "#1c1824"); line(21, 14, 27, 14, "#766f86");
    part(() => {
      rect(13, 23, 3, 8, "#514c5e"); rect(13, 34, 3, 6, "#514c5e"); rect(52, 26, 3, 9, "#514c5e");
    });
    part(() => {
      poly([[20, 14], [48, 14], [53, 19], [52, 40], [50, 46], [52, 57], [47, 62], [21, 62], [16, 57], [18, 46], [16, 40], [15, 19]], tube(13, 56, ORG));
    });
    line(21, 15, 45, 15, "#ffc766"); line(17, 20, 17, 39, "#ffc766");
    for (let y = 48; y <= 56; y += 3) { line(18, y, 20, y + 1, "#8f2f12"); line(48, y + 1, 50, y, "#8f2f12"); }
    part(() => rect(19, 18, 31, 27, "#34303e"));
    const inMap = (x, y) => x >= 21 && x <= 47 && y >= 20 && y <= 42;
    rect(21, 20, 27, 23, (x, y) => {
      const a = Math.hypot(x - 26, (y - 25) * 1.2), b = Math.hypot((x - 44) * 1.1, y - 40);
      const h = Math.min(a, b * 0.95);
      if (mod(h + Math.sin(x * 0.4) * 0.8, 4.4) < 1) return "#2f7040";
      return h < 4.4 ? "#d5ee8c" : h < 8.8 ? "#aada76" : h < 13 ? "#83c566" : "#63ac5c";
    });
    path([[21, 38], [26, 35], [29, 29], [36, 27], [40, 22], [47, 21]], "#5fb8e8", 2);
    for (let i = 0; i < 7; i++) if ((i + Math.floor(t / 4)) % 3) rect(23 + i * 2, 41 - i * 1.4, 1, 1, "#d8432c");
    for (const k of [mod(t, 24), mod(t + 12, 24)]) {
      const r = 3 + k * 0.45;
      if (k < 18) arc(34, 31, r, r, 0, Math.PI * 2, (x, y) => inMap(x, y) ? (k < 9 ? "#2f8cff" : "#9ed6ff") : null);
    }
    const s = t % 24 < 6 ? 1 : 0;
    part(() => poly([[34, 24 - s], [39 + s, 36 + s], [34, 33], [29 - s, 36 + s]], (x) => x < 34 ? "#4aa8ff" : "#1d63d8"), W);
    line(21, 20, 25, 20, W); px(21, 21, W);
    part(() => oval(34, 53, 7, 6, ball(34, 53, 7, 6, RUB)));
    rect(33, 49, 3, 2, "#e8e4f0"); rect(33, 56, 3, 2, "#e8e4f0"); rect(29, 52, 2, 3, "#e8e4f0"); rect(38, 52, 2, 3, "#e8e4f0");
    oval(34, 53, 2, 2, ball(34, 53, 2, 2, ORG));
    part(() => { oval(23, 51, 2, 2, "#766f86"); oval(45, 51, 2, 2, "#766f86"); });
    px(22, 50, "#c8c2d8"); px(44, 50, "#c8c2d8");
    rect(30, 46, 9, 1, "#8f2f12");
    rect(44, 16, 2, 2, t % 24 < 12 ? "#7dff8a" : "#2f7040");
    twinkle(t, 30, 52, 12, "#ffe45c");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return handheld_gps_navigator_16bit;
},
function(){
const stomata_leaf_pores_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const SEEDS = [[34, 8], [19, 11], [50, 12], [9, 22], [59, 23], [13, 36], [56, 37], [8, 48], [60, 50], [17, 54], [51, 55], [30, 60], [41, 61], [23, 22], [45, 23], [22, 46], [47, 46], [34, 14], [34, 54], [6, 35], [62, 35]];
  const GUARD = ["#1f6b3a", "#2f8c42", "#48ac48", "#74cb52", "#aae66c"];
  let leaf = null;
  function leafBase() {
    part(() => oval(34, 34, 28, 28, (x, y) => {
      let a = 999, b = 999, id = 0;
      for (let i = 0; i < SEEDS.length; i++) {
        const d = Math.hypot(x - SEEDS[i][0] + Math.sin(y * 0.55) * 1.3, y - SEEDS[i][1] + Math.sin(x * 0.55) * 1.3);
        if (d < a) { b = a; a = d; id = i; } else if (d < b) b = d;
      }
      const r = Math.hypot(x - 34, y - 34);
      if (b - a < 1.3) return r > 24 ? "#5c9c48" : "#72b455";
      if (b - a < 2.6) return "#e4f8a8";
      let l = 0.78 - ((x - 34) + (y - 34)) / 110 - (r > 23 ? 0.22 : 0) + (id % 3 - 1) * 0.08;
      return pick(["#8cc456", "#a4d662", "#bce574", "#d0ee8a"], l, x, y, 0.5);
    }));
    for (let i = 0; i < SEEDS.length; i += 2) {
      const [x, y] = SEEDS[i];
      if (Math.hypot(x - 34, y - 34) < 24) { oval(x, y, 2, 1, "#86bc58"); px(x - 1, y - 1, "#f2ffc8"); }
    }
  }
  const art = (t) => {
    const open = 0.5 - 0.5 * Math.cos((t + 16) / 48 * Math.PI * 2);
    const breathe = Math.round(wave(t, 48));
    if (!leaf) { leafBase(); leaf = main.slice(); } else main.set(leaf);
    const gap = 1 + open * 7, rx = 12 + open * 4 + breathe * 0.4;
    part(() => oval(34, 34, rx + 2, 22, "#c4ea80"), "#4c8a3c");
    for (const s of [-1, 1]) {
      const shade = ball(34 + s * (gap + rx) / 2, 34, (rx - gap) / 2 + 3, 22, GUARD);
      part(() => oval(34, 34, rx, 20, (x, y) => {
        if ((x - 34) * s < 0 || (s < 0 && x === 34)) return null;
        const u = (x - 34) / gap, v = (y - 34) / 14;
        if (u * u + v * v < 1) return null;
        return shade(x, y);
      }));
      const mx = 34 + s * (gap + rx) / 2;
      for (const [dx, dy] of [[0, -12], [1, -6], [-1, 0], [1, 6], [0, 12]]) {
        oval(mx + dx * s, 34 + dy, 1.4, 1, "#1d5c34");
        px(mx + dx * s - 1, 33 + dy, "#c8f78a");
      }
    }
    oval(34, 34, Math.max(0, gap - 1), 13, ball(36, 37, gap + 3, 16, ["#10261c", "#163a26", "#245230"], 0.6));
    arc(34, 34, gap, 14, 0, Math.PI * 2, "#1a4a2c");
    part(() => { rect(33, 13, 3, 2, "#48ac48"); rect(33, 54, 3, 2, "#48ac48"); });
    for (let i = 0; i < 3; i++) {
      const k = mod(t - 14 - i * 7, 48);
      if (k < 18) {
        const x = 34 + (i - 1) * 2 + Math.round(2 * Math.sin(k / 3)), y = 34 - k * 1.3;
        part(() => oval(x, y, 1.6, 1.6, "#c6f2ff"), "#2c6c8c");
        px(x - 1, y - 1, W);
      }
    }
    twinkle(t, 24, 51, 17, "#f4ffb0");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stomata_leaf_pores_16bit;
},
function(){
const animal_mandarinfish_glow_16bit = (() => {
  const N = 68, K = "#251728", W = "#fffefd";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const h = typeof c === "function" ? c(x, y) : c;
    if (!h) return;
    cur[y * N + x] = rgb(h);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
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
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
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
  function bez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      p.push([v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]);
    }
    return p;
  }
  // 部品を別の層に描いて輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? rgb(edge) : 0, m = e ? 1 : 0;
    for (let y = by0 - m; y <= by1 + m; y++) {
      for (let x = bx0 - m; x <= bx1 + m; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && x > 0 && y > 0 && x < N - 1 && y < N - 1 && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 0.8) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, W);
    }, edge);
  }
  function twinkle(t, at, x, y, c, r = 3) {
    const k = mod(t - at, 48);
    if (k < 10) star(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c);
  }

  const ORN = ["#8c2b16", "#c7481a", "#f06c1c", "#ff9228", "#ffc04e"];
  const BLU = ["#143a78", "#1856b0", "#1684d6", "#20b4ea", "#7ae8fa"];
  const art = (t) => {
    const bob = Math.round(2 * wave(t, 48)), flap = wave(t, 16), tail = Math.round(2.5 * wave(t, 24, 1));
    const y0 = 34 + bob;
    const maze = (x, y) => Math.sin((x - 34) * 0.52 + 2.4 * Math.sin((y - y0) * 0.33)) + Math.sin((y - y0) * 0.6 + 1.6 * Math.sin(x * 0.27));
    const skin = (l) => (x, y) => {
      const m = maze(x, y), v = l(x, y);
      if (m > 0.55) return pick(BLU, v, x, y, 0.4);
      if (m > 0.25) return v > 0.45 ? "#3fd89a" : "#14806c";
      return pick(ORN, v, x, y, 0.4);
    };
    const light = (cx, cy, rx, ry) => (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return 0.16 + 0.84 * Math.max(0, -0.4 * u - 0.6 * v + 0.66 * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
    };
    const fan = (cx, cy, pts, c) => {
      part(() => poly(pts, c));
      for (let i = 1; i < pts.length - 1; i += 2) line(cx, cy, pts[i][0], pts[i][1], "#ffc04e");
    };
    // 尾びれ
    fan(19, y0 + 2, [[21, y0 - 2], [11, y0 - 11 + tail], [6, y0 - 7 + tail], [4, y0 + tail], [5, y0 + 8 + tail], [10, y0 + 13 + tail], [21, y0 + 7]], (x, y) => x < 8 ? "#20b4ea" : maze(x + tail, y) > 0.3 ? "#1856b0" : "#f06c1c");
    // 背びれと腹びれ
    const sw = Math.round(wave(t, 24));
    fan(34, y0 - 6, [[25, y0 - 9], [23 + sw, y0 - 23], [29 + sw, y0 - 18], [35 + sw, y0 - 21], [38, y0 - 15], [44, y0 - 17 + sw], [46, y0 - 10]], (x, y) => y < y0 - 19 ? "#7ae8fa" : maze(x, y) > 0.2 ? "#1684d6" : "#ff9228");
    fan(29, y0 + 9, [[23, y0 + 8], [19 - sw, y0 + 19], [27, y0 + 18], [33 - sw, y0 + 20], [37, y0 + 10]], (x, y) => y > y0 + 16 ? "#20b4ea" : maze(x, y) > 0.2 ? "#143a78" : "#c7481a");
    part(() => {
      oval(35, y0, 19, 12, skin(light(35, y0, 20, 13)));
      poly([[18, y0 - 3], [27, y0 - 9], [27, y0 + 10], [18, y0 + 6]], skin(light(35, y0, 22, 13)));
      oval(51, y0 + 2, 10, 9, skin(light(48, y0, 15, 13)));
    });
    arc(45, y0 + 1, 7, 10, -1.1, 1.3, "#143a78");
    arc(44, y0 + 1, 7, 10, -0.9, 1.1, "#7ae8fa");
    line(26, y0 - 8, 40, y0 - 10, "#ffd988");
    // 口
    const gape = t % 24 < 6 ? 1 : 0;
    line(56, y0 + 5, 61, y0 + 4, K);
    line(57, y0 + 6 + gape, 60, y0 + 6 + gape, "#ffc04e");
    // 目
    part(() => oval(51, y0 - 5, 5, 5, ball(51, y0 - 5, 5, 5, ["#a81c22", "#e23a24", "#ff7430", "#ffd050"])));
    oval(52, y0 - 5, 2.4, 2.4, K);
    rect(50, y0 - 7, 2, 2, W); px(53, y0 - 4, "#9ad8ff");
    // 胸びれ
    const tipx = 27 - flap * 3, spread = 8 + flap * 4;
    const pec = bez([41, y0 + 1], [tipx - 4, y0 - spread + 2], [tipx, y0 + 6]).concat(bez([tipx, y0 + 6], [tipx + 2, y0 + 8 + spread], [41, y0 + 7]));
    part(() => poly(pec, (x, y) => {
      const d = Math.hypot(x - 41, y - y0 - 4);
      return d > 12 ? "#7ae8fa" : d > 10 ? "#1684d6" : d > 6 ? "#ffc04e" : "#ff9228";
    }));
    for (let i = -2; i <= 2; i++) line(40, y0 + 4, tipx + 3 + Math.abs(i), y0 + 5 + i * spread / 3, "#c7481a");
    for (const [x, k] of [[60, 0], [56, 20]]) {
      const a = mod(t + k, 40);
      if (a < 22) { const y = 24 - a; part(() => oval(x + Math.round(Math.sin(a / 3)), y, 1.4, 1.4, "#cdf4ff"), "#2c6c9c"); }
    }
    twinkle(t, 10, 33, y0 - 4, "#7ae8fa", 2);
    twinkle(t, 34, 12, 14, "#7ae8fa");
  };

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_mandarinfish_glow_16bit;
}
]);
