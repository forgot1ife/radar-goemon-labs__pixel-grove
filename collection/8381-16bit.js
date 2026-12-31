window.pixelBatch("8381-16bit",[
function(){
const river_chain_ferry_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function chain(x0, x1, y, shift) {
    for (let x = x0; x <= x1; x++) {
      const m = (((x + shift) % 6) + 6) % 6;
      if (m < 4) {
        px(x, y - 1, m === 1 ? "#d4d8e8" : "#8a8ea6");
        px(x, y + 1, "#4a4c66");
        if (m === 0 || m === 3) px(x, y, "#6a6c86");
      } else { px(x, y, "#a6aac0"); }
    }
  }
  function wheel(x, y, a) {
    part(() => {
      ell(x, y, 5, 5, ["#33344a", "#54566e", "#8285a0", "#b8bccc"]);
      ell(x, y, 3, 3, "#2a2a3e");
      for (let k = 0; k < 3; k++) seg(x - cos(a + k * PI / 3) * 3, y - sin(a + k * PI / 3) * 3, x + cos(a + k * PI / 3) * 3, y + sin(a + k * PI / 3) * 3, "#c8ccdc");
      ell(x, y, 1.2, 1.2, "#f2c34a");
    });
  }
  function scene(f, T) {
    const dx = rnd(2 * sin(T)), dy = f % 24 < 12 ? 0 : 1;
    part(() => {
      poly([[7, 49], [61, 49], [62, 55], [56, 61], [12, 61], [6, 55]], ["#14508c", "#1c6cac", "#2a8cc8", "#48aadc"]);
    }, "#123a68");
    off(dx, dy, () => {
      part(() => { rect(36, 19, 16, 18, "#c89058"); for (let x = 39; x < 52; x += 4) rect(x, 21, 1, 16, "#94603a"); rect(40, 24, 8, 7, "#2e4a6c"); rect(41, 25, 2, 2, "#bfe8ff"); rect(43, 24, 1, 7, "#e8c890"); });
      part(() => poly([[33, 20], [37, 13], [51, 13], [55, 20]], ["#8a1a24", "#c0303a", "#e4544c"]));
      part(() => { seg(27, 37, 27, 12, "#8a5a34"); seg(28, 37, 28, 12, "#5c3820"); });
      part(() => {
        const w = rnd(sin(T * 3));
        poly([[29, 12], [37, 13 + w], [35, 16 + w], [38, 19], [29, 18]], ["#e8a020", "#ffd040", "#fff08a"]);
      });
      part(() => { ell(20, 32, 5, 5.5, ["#6a3a1c", "#96582a", "#c47c3c", "#e8a860"]); rect(16, 30, 9, 1, "#4a4c66"); rect(16, 35, 9, 1, "#4a4c66"); });
      part(() => {
        poly([[13, 37], [55, 37], [55, 41], [13, 41]], ["#b07840", "#d29a5a", "#ecc07c"]);
        poly([[13, 41], [55, 41], [50, 53], [18, 53]], ["#4a2a18", "#6c4022", "#905a30", "#ac7440"]);
        seg(13, 44, 55, 44, "#3e2214"); seg(15, 48, 53, 48, "#3e2214");
        for (let x = 16; x < 56; x += 7) { px(x, 39, "#7a4c28"); px(x + 3, 46, "#d29a5a"); px(x + 1, 50, "#3e2214"); }
      });
      part(() => {
        poly([[13, 37], [13, 41], [8, 47], [8, 43]], ["#8a1a24", "#c0303a", "#e4544c"]);
        poly([[55, 37], [55, 41], [60, 47], [60, 43]], ["#8a1a24", "#c0303a", "#e4544c"]);
      });
      seg(9, 43, 13, 38, "#ff9a80"); seg(55, 38, 59, 43, "#ff9a80");
      for (let x = 14; x <= 54; x += 8) rect(x, 32, 1, 5, "#7a4c28");
      rect(13, 32, 43, 1, "#ecc07c");
    });
    part(() => chain(6, 62, 46, -dx * 2), "#22202e");
    off(dx, dy, () => { wheel(21, 46, dx * 0.7); wheel(47, 46, dx * 0.7); });
    for (const x of [5, 61]) part(() => { rect(x, 42, 2, 14, "#6c4022"); rect(x, 42, 2, 2, "#c89058"); });
    for (let k = 0; k < 9; k++) {
      const x = 9 + (k * 17 + rnd(f / 4)) % 46, y = 55 + (k % 3) * 2;
      seg(x, y, x + 3 + k % 2, y, k % 2 ? "#a8e4f8" : "#72c4e8");
    }
    for (let x = 12 + dx; x < 57 + dx; x++) if ((x + rnd(f / 2)) % 5 < 3) px(x, 54 + dy, "#e8fbff");
    twinkle(f, 14, 54, 58, "#a8e4f8"); twinkle(f, 34, 14, 56, "#a8e4f8");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return river_chain_ferry_16bit;
},
function(){
const korean_hanok_pavilion_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function scene(f, T) {
    part(() => { rect(8, 55, 52, 7, "#8a8798"); for (let x = 8; x < 60; x += 9) { rect(x, 55, 1, 7, "#5a586c"); rect(x + 1, 55, 7, 1, "#c4c2ce"); } rect(8, 59, 52, 1, "#6a687c"); });
    part(() => { for (const x of [13, 33, 53]) rect(x, 50, 3, 5, "#5a3420"); rect(17, 52, 15, 3, "#2a1c24"); rect(37, 52, 15, 3, "#2a1c24"); });
    part(() => { rect(15, 28, 38, 18, "#e8d8b4"); rect(15, 28, 38, 3, "#b49a78"); });
    const glow = f % 24 < 12;
    for (const x of [19, 29, 39]) {
      part(() => {
        rect(x, 30, 10, 16, "#7a4626");
        rect(x + 1, 31, 8, 14, x === 29 ? (glow ? "#fff0a8" : "#ffe488") : (glow ? "#ffd87c" : "#f8c864"));
        rect(x + 1, 40, 8, 5, x === 29 ? "#ffd468" : "#eaae4c");
        for (let i = x + 3; i < x + 9; i += 3) rect(i, 31, 1, 14, "#8a5430");
        for (let j = 34; j < 45; j += 4) rect(x + 1, j, 8, 1, "#8a5430");
      });
    }
    for (const x of [13, 52]) part(() => { rect(x, 27, 4, 20, "#94402a"); rect(x + 1, 27, 1, 20, "#c8643c"); rect(x, 27, 4, 2, "#3a8a72"); });
    part(() => { rect(10, 46, 48, 5, "#8a522c"); rect(10, 46, 48, 1, "#d89a5c"); rect(10, 50, 48, 1, "#5a3420"); });
    part(() => { for (let x = 11; x <= 56; x += 5) if (x < 27 || x > 40) rect(x, 41, 2, 5, "#a8683a"); rect(10, 40, 18, 2, "#c4824a"); rect(41, 40, 17, 2, "#c4824a"); });
    part(() => { rect(28, 51, 12, 2, "#c4824a"); rect(26, 55, 16, 3, "#b4b2c0"); });
    part(() => { rect(12, 25, 44, 4, "#2e6a5c"); for (let x = 14; x < 55; x += 4) { rect(x, 26, 2, 2, "#e86a3c"); px(x, 26, "#ffd86a"); } });
    part(() => {
      poly([[6, 16], [10, 20], [17, 22], [34, 23], [51, 22], [58, 20], [62, 16], [60, 23], [56, 27], [40, 26], [28, 26], [12, 27], [8, 23]], ["#2a2c40", "#3c3f56", "#52566e"]);
      poly([[18, 11], [50, 11], [52, 17], [58, 21], [50, 23], [34, 24], [18, 23], [10, 21], [16, 17]], ["#3c3f56", "#52566e", "#6c718a"]);
      for (let k = -5; k <= 5; k++) {
        const x0 = 34 + k * 2.8, x1 = 34 + k * 4.6;
        seg(x0, 12, x1, 23, "#2c2e44"); seg(x0 + 1, 12, x1 + 1, 23, "#8a90a8");
        px(x1, 24, "#c4c8d8"); px(x1 + 1, 24, "#8a90a8"); px(x1, 25, "#8a90a8");
      }
      path([[7, 17], [12, 21], [18, 22]], "#9ea4ba"); path([[61, 17], [56, 21], [50, 22]], "#9ea4ba");
    });
    part(() => { cap(18, 9, 24, 11, 1.5, 2, ["#3c3f56", "#6c718a", "#a4aac0"]); rect(23, 8, 22, 4, "#52566e"); rect(23, 8, 22, 1, "#b4bacc"); cap(44, 11, 50, 9, 2, 1.5, ["#3c3f56", "#6c718a", "#a4aac0"]); });
    for (let x = 26; x < 44; x += 4) rect(x, 10, 2, 1, "#e4e6f0");
    for (const [cx, k] of [[10, 0], [58, 1]]) {
      const s = rnd(2 * sin(T * 2 + k * 2));
      seg(cx, 27, cx + s / 2, 30, "#5a5a6a");
      part(() => { poly([[cx + s / 2 - 2, 31], [cx + s / 2 + 2, 31], [cx + s / 2 + 3, 36], [cx + s / 2 - 3, 36]], ["#8a5a14", "#d89c28", "#ffd460"]); });
      seg(cx + s / 2, 36, cx + s, 40, "#5a5a6a");
      part(() => rect(cx + s - 1, 40, 3, 5, k ? "#4aa0c8" : "#d8505a"));
      if ((f + k * 24) % 48 < 12) { glint(cx + (k ? 5 : -5), 33, "#ffe66d"); glint(cx + (k ? 5 : -5), 34, "#ffe66d"); }
    }
    twinkle(f, 6, 24, 9); twinkle(f, 30, 45, 33);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return korean_hanok_pavilion_16bit;
},
function(){
const clockmaker_pauldrons_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function scene(f, T) {
    const BR = ["#5c3814", "#8a5c1c", "#b8842c", "#e0b048", "#ffdc7c"];
    const BZ = ["#2c2028", "#46303a", "#684844", "#90684c", "#b89060"];
    const sw = sin(T * 2) * 0.5;
    [[27, 44, 11, 1], [39, 45, 12, -1], [51, 44, 10, 1]].forEach(([x, y, L, m]) => {
      const ex = x + sin(sw * m) * L, ey = y + cos(sw * m) * L;
      part(() => { seg(x, y, ex, ey, "#e0b048"); ell(ex, ey + 1, 3.3, 3.3, BR); ell(ex, ey + 1, 1.2, 1.2, "#a02830"); px(ex - 1.5, ey - 0.5, "#fff4c0"); });
    });
    function lame(p, ramp, edge) {
      part(() => poly(p, ramp));
      path(edge.map(q => [q[0], q[1] - 1]), "#ffdc7c");
      path(edge, "#b8842c");
      path(edge.map(q => [q[0], q[1] - 2]), "#2c2028");
      for (let i = 0; i < edge.length; i++) { const q = edge[i]; px(q[0], q[1] - 4, "#fff0a8"); px(q[0] + 1, q[1] - 3, "#2c2028"); }
    }
    part(() => { cap(20, 40, 24, 52, 2.6, 2.6, ["#4a2014", "#7a3c20", "#a86434"]); cap(48, 42, 45, 53, 2.6, 2.6, ["#4a2014", "#7a3c20", "#a86434"]); });
    lame([[23, 37], [34, 38], [50, 40], [55, 45], [48, 48], [36, 46], [26, 45], [21, 43]], BZ.slice(1, 4), [[24, 43], [34, 44], [45, 46], [52, 45]]);
    lame([[17, 31], [30, 31], [46, 33], [59, 39], [56, 45], [44, 40], [30, 38], [17, 39]], BZ.slice(1), [[19, 37], [31, 36], [44, 38], [55, 43]]);
    lame([[11, 26], [24, 25], [45, 26], [62, 33], [60, 41], [46, 35], [28, 33], [13, 36]], BZ.slice(1), [[14, 34], [28, 31], [45, 33], [58, 39]]);
    part(() => {
      poly([[11, 31], [11, 21], [17, 12], [26, 7], [39, 7], [51, 12], [59, 22], [63, 34], [52, 29], [37, 25], [23, 26]], BR.slice(0, 4));
    });
    path([[13, 28], [23, 23], [37, 22], [51, 26], [61, 31]], "#5c3814");
    path([[13, 27], [23, 22], [37, 21], [51, 25], [61, 30]], "#ffdc7c");
    path([[14, 19], [19, 13], [27, 9], [34, 9]], "#fff0b8");
    part(() => {
      poly([[5, 5], [10, 6], [16, 13], [22, 17], [18, 30], [9, 34], [6, 22]], BZ);
    });
    path([[6, 6], [10, 7], [16, 14], [21, 17], [18, 29]], "#ffdc7c");
    path([[7, 8], [9, 22], [10, 32]], "#b89060");
    for (const [x, y] of [[9, 12], [12, 20], [12, 28]]) { px(x, y, "#ffdc7c"); px(x + 1, y + 1, "#2c2028"); }
    part(() => {
      ell(36, 18, 11.5, 11.5, BR);
      for (let k = 0; k < 12; k++) { const a = k * PI / 6 + T / 12; ell(36 + cos(a) * 11.5, 18 + sin(a) * 11.5, 1.4, 1.4, BR); }
    }, "#3a2008");
    part(() => ell(36, 18, 8.8, 8.8, ["#c8b490", "#ecdcb8", "#fff4d8", "#fffdf0"]));
    for (let k = 0; k < 12; k++) {
      const a = k * PI / 6, r = k % 3 ? 6.8 : 5.4;
      seg(36 + cos(a) * r, 18 + sin(a) * r, 36 + cos(a) * 7.4, 18 + sin(a) * 7.4, "#3a2420");
    }
    const m = T - PI / 2, h = -PI * 0.85;
    seg(36, 18, 36 + cos(h) * 3.6, 18 + sin(h) * 3.6, K); seg(36, 19, 36 + cos(h) * 3.6, 19 + sin(h) * 3.6, K);
    seg(36, 18, 36 + cos(m) * 6.2, 18 + sin(m) * 6.2, "#a02830");
    ell(36, 18, 1.4, 1.4, BR);
    for (const [x, y] of [[21, 19], [52, 20]]) part(() => { ell(x, y, 2.4, 2.4, BR); px(x - 1, y - 1, "#fff4c0"); seg(x - 1, y + 1, x + 1, y - 1, "#5c3814"); }, "#3a2008");
    twinkle(f, 8, 19, 13); twinkle(f, 28, 43, 11); twinkle(f, 40, 54, 36);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return clockmaker_pauldrons_16bit;
},
function(){
const staghorn_sumac_velvet_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function leaflet(x, y, a, L, w, r) {
    const c = cos(a), s = sin(a);
    part(() => {
      poly([[x, y], [x + c * L * 0.3 - s * w, y + s * L * 0.3 + c * w], [x + c * L * 0.68 - s * w * 0.7, y + s * L * 0.68 + c * w * 0.7], [x + c * L, y + s * L], [x + c * L * 0.68 + s * w * 0.7, y + s * L * 0.68 - c * w * 0.7], [x + c * L * 0.3 + s * w, y + s * L * 0.3 - c * w]], r);
      seg(x, y, x + c * (L - 2), y + s * (L - 2), r[3]);
    }, "#3c1018");
  }
  function leaf(x, y, a, L, r) {
    const ex = x + cos(a) * L, ey = y + sin(a) * L;
    part(() => cap(x, y, ex, ey, 1, 0.7, "#8a4c30"), "#3c1018");
    for (const t of [0.38, 0.7]) {
      const bx = x + (ex - x) * t, by = y + (ey - y) * t;
      for (const s of [-1, 1]) leaflet(bx, by, a + s * 0.95, 10 - t * 2, 2.8, r);
    }
    leaflet(ex - cos(a) * 2, ey - sin(a) * 2, a, 8, 2.8, r);
  }
  function scene(f, T) {
    const s = sin(T) * 0.09, s2 = sin(T - 1.2) * 0.09;
    const A = ["#8a2418", "#c43c20", "#ec6424", "#ffac44"];
    const B = ["#a05010", "#d88418", "#f8b428", "#ffe468"];
    const G = ["#3c5a1c", "#648424", "#94ac30", "#d0dc60"];
    part(() => { cap(31, 60, 34, 50, 2.8, 2.3, ["#4a2a20", "#76442c", "#a46640"]); cap(34, 50, 34, 40, 2.3, 2, ["#4a2a20", "#76442c", "#a46640"]); });
    for (let y = 44; y < 60; y += 3) px(33 + (y % 2) - rnd((y - 44) / 7), y, "#d49a6a");
    leaf(34, 41, -PI + 0.55 + s, 19, A);
    leaf(34, 41, -0.55 + s2, 19, A);
    leaf(34, 46, PI - 0.08 + s2, 20, B);
    leaf(34, 46, 0.08 + s, 20, B);
    leaf(33, 49, PI - 0.7 + s, 13, G);
    leaf(33, 49, 0.7 + s2, 13, G);
    const lean = sin(T) * 1.4;
    const V = ["#5c0a20", "#8c0e22", "#bc1a28", "#e03c34", "#ff7058"];
    part(() => {
      cap(34, 39, 34 + lean * 0.4, 26, 8, 7.4, V);
      cap(34 + lean * 0.4, 26, 34 + lean, 10, 7.4, 2, V);
    }, "#340610");
    for (let row = 0; row < 8; row++) {
      const y = 41 - row * 4, t = row / 8, n = row < 5 ? 3 : row < 7 ? 2 : 1, w = row < 5 ? 4.6 : 3.6;
      for (let i = 0; i < n; i++) {
        const x = 34 + lean * t + (i - (n - 1) / 2) * w + (row % 2 ? 1 : -1);
        ell(x, y, 2.4, 2.4, x < 33 + lean * t ? ["#86101f", "#bc1a28", "#e84038", "#ff8468"] : x > 38 ? ["#4c0618", "#6c0a1e", "#8c0e22", "#bc1a28"] : ["#6c0a1e", "#96121f", "#c82028", "#f04c3c"]);
        px(x - 1, y - 2, "#ffa888"); px(x + 1, y + 2, "#4c0618");
      }
    }
    for (let k = 0; k < 10; k++) {
      const y = 13 + k * 3, w = k < 4 ? 3 + k * 1.3 : 8;
      const side = k % 2 ? 1 : -1;
      glint(34 + lean * (1 - k / 10) + side * w, y, side < 0 ? "#ff9478" : "#c41c2c");
    }
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 30) glint(34 + (k - 1) * 12 + sin(t * 0.3) * 2, 20 - t * 0.36, t < 15 ? "#ffd8a0" : "#f07040");
    }
    twinkle(f, 10, 31, 20, "#ffb090"); twinkle(f, 34, 37, 32, "#ffb090");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return staghorn_sumac_velvet_16bit;
},
function(){
const mon_origami_boat_kelpie_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function scene(f, T) {
    const bob = rnd(sin(T));
    for (let k = 0; k < 3; k++) {
      const d = ((f + k * 16) % 48) / 48;
      arc(34, 54, 17 + d * 11, 3.5 + d * 3, 0, PI * 2, d < 0.5 ? "#8adcf4" : "#3a90d0");
    }
    part(() => ell(34, 55, 22, 5, ["#1c60a8", "#2a84c8", "#48acdc", "#8adcf4"]), "#123a6c");
    const MA = ["#2a86c4", "#46b4e0", "#7edcf0", "#c4f6fa"];
    off(0, bob, () => {
      const w = sin(T * 2);
      part(() => {
        cap(41, 17, 49, 22 + w, 5, 4, MA);
        cap(49, 22 + w, 51, 31, 4, 2.5, MA);
        cap(51, 31, 56, 34 - w, 2.5, 0.5, MA);
        cap(43, 27, 48, 37 + w, 4, 1, MA);
      }, "#16487a");
      part(() => { cap(35, 40, 35, 26, 7.5, 6.5, ["#2a78b8", "#44a4d8", "#6cccea", "#a4ecf4"]); });
      part(() => { poly([[23, 13], [21, 5], [30, 10]], ["#2a78b8", "#54bce4", "#8ae0f0"]); poly([[39, 10], [46, 5], [45, 14]], ["#2a78b8", "#44a4d8", "#6cccea"]); });
      poly([[24, 11], [23, 7], [27, 10]], "#ffa8c0"); poly([[41, 10], [44, 6], [43, 12]], "#ffa8c0");
      part(() => { ell(33, 21, 13.5, 12, ["#3690c8", "#54bce4", "#78d8ee", "#a8ecf6", "#e0fcff"]); });
      part(() => { ell(29, 29, 8, 5.5, ["#78c4e4", "#a8e4f4", "#d4f6fc", "#f4ffff"]); }, "#2a78b8");
      px(26, 28, "#1c4c7c"); px(27, 28, "#1c4c7c"); px(32, 28, "#1c4c7c"); px(33, 28, "#1c4c7c");
      path([[27, 31], [29, 32], [31, 31]], "#1c4c7c");
      const shut = f >= 30 && f < 33;
      eye(25, 19, shut); eye(38, 19, shut);
      rect(21, 25, 3, 2, "#ff9cb8"); rect(41, 25, 3, 2, "#ff9cb8");
      part(() => {
        cap(34, 10, 30, 13 + w * 0.5, 4, 1, MA);
        cap(34, 10, 40, 13, 3.5, 2, MA);
        cap(34, 10, 33, 6 - w, 2.5, 0.6, MA);
      }, "#16487a");
      part(() => poly([[7, 37], [26, 41], [42, 41], [61, 37], [50, 55], [18, 55]], ["#b4bcd8", "#d4daec", "#eef1fa", W]), "#3a3c68");
      part(() => { poly([[7, 37], [26, 41], [18, 55]], "#e4e8f6"); poly([[61, 37], [42, 41], [50, 55]], "#b4bcd8"); }, "#8a90b4");
      part(() => poly([[20, 41], [34, 33], [34, 55]], "#ffffff"), "#8a90b4");
      part(() => poly([[34, 33], [48, 41], [34, 55]], "#ced4ea"), "#8a90b4");
      seg(18, 54, 50, 54, "#9aa2c4"); seg(34, 35, 34, 54, "#f4f6ff");
      for (const x of [24, 44]) { part(() => ell(x, 40, 3.2, 2.2, ["#46b4e0", "#7edcf0", "#d4f8fc"]), "#2a6c9c"); }
    });
    for (let x = 15; x < 54; x++) if ((x + rnd(f / 2)) % 6 < 4) px(x, 56 + bob + (x % 9 < 4 ? 0 : 1), "#e0fbff");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 24;
      if (t < 14) { const x = [13, 55, 19, 51][k], y = [40, 26, 24, 14][k] - t * 0.4 + bob; glint(x, y, "#c4f6fa"); glint(x, y + 1, "#46b4e0"); }
    }
    twinkle(f, 8, 28, 14, "#c4f6fa"); twinkle(f, 32, 49, 24, "#c4f6fa");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mon_origami_boat_kelpie_16bit;
},
function(){
const ceramic_egg_coddler_cup_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function flower(x, y, c, r) {
    for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5 - PI / 2; ell(x + cos(a) * r, y + sin(a) * r, r * 0.75, r * 0.75, c); }
    rect(x, y, 2, 2, "#ffd23c");
  }
  function scene(f, T) {
    const POR = ["#a8a8cc", "#c8cae4", "#e4e6f4", "#f8f8ff", W];
    const SIL = ["#50546e", "#787e9a", "#a4acc4", "#d0d8ea", "#f8fcff"];
    part(() => { ell(34, 59, 24, 4.5, POR); });
    arc(34, 58.5, 20, 3, 0, PI, "#d8a838");
    part(() => ell(34, 56, 11, 3, ["#a8a8cc", "#d4d6ec", "#f4f4ff"]));
    part(() => {
      poly([[17, 31], [51, 31], [50, 43], [45, 52], [40, 56], [28, 56], [23, 52], [18, 43]], "#e4e6f4");
      area(17, 31, 51, 56, (x, y) => {
        if (!g[y * S + x]) return null;
        const t = (x - 34) / 17;
        return t < -0.72 ? "#c8cae4" : t < -0.5 ? W : t < 0.3 ? "#f4f4fc" : t < 0.65 ? "#d4d6ec" : "#b0b2d4";
      });
    });
    part(() => { cap(30, 52, 19, 46, 0.8, 0.5, "#5aa04c"); cap(38, 50, 49, 45, 0.8, 0.5, "#5aa04c"); ell(23, 45, 3, 1.6, ["#3a7a3c", "#62a84c", "#9ad468"], 0.6); ell(45, 50, 3, 1.6, ["#3a7a3c", "#62a84c", "#9ad468"], -0.6); ell(28, 52, 2.6, 1.4, ["#3a7a3c", "#62a84c", "#9ad468"], -0.4); }, "#2a5a34");
    part(() => flower(33, 43, ["#c43c6c", "#f06c94", "#ffacc4"], 3.6), "#7a2448");
    part(() => flower(46, 39, ["#3a5cb8", "#6490e4", "#a8c8ff"], 2.2), "#243878");
    part(() => flower(22, 38, ["#8a48b0", "#b878dc", "#e0b4f8"], 2.2), "#4a2468");
    rect(19, 33, 31, 1, "#e8b838"); rect(28, 55, 12, 1, "#e8b838");
    part(() => { rect(15, 26, 38, 6, "#a4acc4"); area(15, 26, 52, 31, (x, y) => y === 26 ? "#f8fcff" : y > 30 ? "#50546e" : (x % 4 === 0 ? "#787e9a" : x % 4 === 1 ? "#f8fcff" : x > 40 ? "#8c94b0" : "#c4cce0")); });
    part(() => { ell(34, 25, 18, 8, SIL); for (let x = 16; x < 53; x++) for (let y = 27; y < 34; y++) g[y * S + x] = null; });
    arc(34, 24, 12, 4, PI, PI * 2, "#787e9a");
    arc(32, 25, 13, 6, PI * 1.08, PI * 1.4, W);
    part(() => { rect(31, 15, 6, 4, "#a4acc4"); rect(31, 15, 2, 4, "#e8f0ff"); });
    part(() => {
      area(26, 4, 42, 17, (x, y) => {
        const d = Math.hypot((x - 34) / 7.5, (y - 11) / 6);
        if (d > 1 || d < 0.55) return null;
        return x + y < 42 ? "#f8fcff" : x + y < 50 ? "#b8c0d8" : "#6c728e";
      });
    });
    const gx = 18 + (f % 48);
    if (gx < 48) { seg(gx, 24, gx + 2, 21, W); seg(gx + 1, 30, gx + 2, 27, W); }
    steam(12, 28, 19, f, 0);
    steam(54, 27, 20, f, 1);
    steam(47, 17, 11, f, 2);
    twinkle(f, 14, 22, 42); twinkle(f, 34, 45, 22);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ceramic_egg_coddler_cup_16bit;
},
function(){
const fx_alchemical_transmute_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function fourStar(x, y, r, c) {
    const k = r * 0.22;
    poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]], c);
  }
  function scene(f, T) {
    part(() => {
      ell(34, 53, 27, 8, "#3c1464");
      area(7, 45, 61, 63, (x, y) => {
        const u = (x - 34) / 27, v = (y - 53) / 8, d = Math.hypot(u, v);
        if (d > 1) return null;
        const w = sin(Math.atan2(v, u) * 3 + d * 8 - T * 2);
        return d < 0.18 ? "#ffe8ff" : w > 0.7 ? "#e89cff" : w > 0.2 ? "#b05ae4" : w > -0.5 ? "#7a30b4" : "#501c84";
      });
    }, "#200838");
    const beam = 3 + rnd(sin(T * 2));
    for (let y = 22; y < 54; y++) {
      for (let x = -beam; x <= beam; x++) {
        if ((x + y * 2 + f) % 4 === 0 && Math.abs(x) < beam) px(34 + x, y, "#c878f4");
      }
      if ((y - f + 96) % 6 < 3) { px(34 - beam - 1, y, "#8a3cc0"); px(34 + beam + 1, y, "#8a3cc0"); }
    }
    const BUB = ["#4a1c80", "#8438bc", "#b868e8", "#dca0ff", "#fbe8ff"];
    const GOLD = ["#b86a10", "#e89c18", "#ffcc30", "#ffec7c", "#fffbe0"];
    const list = [[-18, 7, 0, 26], [14, 6, 8, 30], [-9, 5, 18, 34], [20, 4, 28, 22], [6, 5.5, 36, 32], [-21, 3.5, 30, 34], [-2, 4, 42, 30]];
    for (const [dx, r, ph, H] of list) {
      const t = ((f + ph) % 48) / 48;
      const x = 34 + dx * (1 - t * t * 0.7), y = 52 - t * H - sin(t * PI * 3) * 2;
      const rr = r * (t < 0.15 ? 0.5 + t * 3 : 1);
      if (t < 0.78) {
        part(() => {
          ell(x, y, rr, rr, t > 0.55 ? GOLD : BUB);
          px(x - rr * 0.45, y - rr * 0.45, W); px(x - rr * 0.45 + 1, y - rr * 0.45, W);
          arc(x, y, rr - 1.2, rr - 1.2, 0.2, 1.3, t > 0.55 ? "#fff29a" : "#e8b8ff");
        }, t > 0.55 ? "#7a3c08" : "#2c0c50");
      } else {
        const s = (t - 0.78) / 0.22;
        for (let k = 0; k < 6; k++) {
          const a = k * PI / 3 + 0.4;
          glint(x + cos(a) * (rr + s * 5), y + sin(a) * (rr + s * 5), k % 2 ? "#ffcc30" : "#dca0ff");
        }
        part(() => fourStar(x, y, rr * (1 - s) + 1.5, GOLD), "#7a3c08");
      }
    }
    const R = 12 + rnd(1.5 * sin(T * 2));
    part(() => fourStar(34, 18, R, GOLD), "#6a2c08");
    part(() => fourStar(34, 18, R * 0.55, ["#ffec7c", "#fffbe0", W]), null);
    for (let k = 0; k < 4; k++) {
      const a = PI / 4 + k * PI / 2;
      seg(34 + cos(a) * 4, 18 + sin(a) * 4, 34 + cos(a) * (R * 0.6), 18 + sin(a) * (R * 0.6), "#ffcc30");
    }
    for (let k = 0; k < 10; k++) {
      const t = (f + k * 5) % 24;
      const a = k * PI / 5 + 0.2, d = 8 + t * 0.75;
      const x = 34 + cos(a) * d * 1.25, y = 20 + sin(a) * d * 0.8;
      if (t < 8) star(x, y, 1, "#ffcc30"); else if (t < 18) glint(x, y, "#ffcc30");
    }
    for (let k = 0; k < 6; k++) { const t = (f * 2 + k * 8) % 48; glint(11 + k * 9, 52 - t * 0.3, "#dca0ff"); }
    twinkle(f, 6, 14, 28, "#dca0ff"); twinkle(f, 30, 53, 34, "#dca0ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fx_alchemical_transmute_16bit;
},
function(){
const hospital_oxygen_flowmeter_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function scene(f, T) {
    const BR = ["#6a4414", "#9c6c20", "#cc9a34", "#f4cc5c", "#fff0a4"];
    const WH = ["#8c92ac", "#b4bcd0", "#d8deec", "#f4f7ff"];
    const GR = ["#14503c", "#1c7a54", "#2cac6c", "#5cd88c", "#b0f8c4"];
    part(() => { poly([[14, 12], [18, 8], [50, 8], [54, 12], [54, 52], [50, 56], [18, 56], [14, 52]], WH); });
    for (const [x, y] of [[18, 13], [49, 13], [18, 49], [49, 49]]) part(() => { ell(x, y, 2, 2, ["#6a708c", "#a4acc4", W]); seg(x - 1, y + 1, x + 1, y - 1, "#3a3e58"); }, "#6a708c");
    part(() => { cap(34, 9, 34, 11, 4.6, 4.6, BR); rect(28, 10, 13, 3, "#cc9a34"); rect(28, 10, 13, 1, "#fff0a4"); for (let x = 30; x < 40; x += 3) rect(x, 6, 1, 4, "#9c6c20"); });
    part(() => { rect(26, 13, 17, 34, "#bce4f4"); rect(27, 13, 3, 34, "#e8faff"); rect(30, 13, 1, 34, W); rect(39, 13, 2, 34, "#90c0dc"); rect(41, 13, 2, 34, "#6c9cc0"); }, "#2e4a70");
    for (let y = 16, i = 0; y < 45; y += 3, i++) rect(38 - (i % 3 ? 2 : 4), y, i % 3 ? 2 : 4, 1, "#2e4a70");
    const h = rnd(29 + 7 * sin(T) + sin(T * 4));
    rect(32, h + 5, 5, 45 - h - 3, "#a4d4ec");
    for (let k = 0; k < 4; k++) {
      const y = 45 - ((f * 1 + k * 6) % Math.max(1, 45 - h - 4));
      if (y > h + 4) { px(32 + (k * 3) % 5, y, W); }
    }
    part(() => { ell(34, h, 5, 5, ["#4a506c", "#7a829e", "#aab4cc", "#dce4f4", W]); px(32, h - 2, W); px(33, h - 2, W); px(32, h - 1, W); arc(34, h, 3.4, 3.4, 0.3, 1.4, "#e4ecfc"); }, "#1e2c4c");
    part(() => { rect(24, 46, 21, 5, "#cc9a34"); rect(24, 46, 21, 1, "#fff0a4"); rect(24, 50, 21, 1, "#6a4414"); rect(25, 12, 19, 2, "#cc9a34"); rect(25, 12, 19, 1, "#fff0a4"); });
    const a = sin(T) * 0.6;
    part(() => { rect(31, 51, 7, 3, "#9c6c20"); });
    part(() => {
      ell(34, 55, 10, 6.5, GR);
      for (let k = -4; k <= 4; k++) {
        const t = k * 0.42 + a;
        if (Math.abs(t) < 1.45) seg(34 + sin(t) * 10, 51, 34 + sin(t) * 10, 59, "#14503c");
      }
      ell(34, 55, 4.5, 3, ["#1c7a54", "#2cac6c", "#8cf0ac"]);
      seg(34, 55, 34 + sin(a * 2) * 4, 55 - cos(a * 2) * 2.5, W);
    });
    part(() => { cap(45, 48, 52, 48, 2.5, 2.5, BR); cap(52, 48, 56, 52, 2.2, 2.2, BR); });
    part(() => { cap(56, 52, 57, 58, 2, 2, GR); cap(57, 58, 59, 59, 1.8, 1.8, GR); });
    part(() => { rect(47, 22, 5, 9, "#e8403c"); rect(48, 23, 3, 7, "#f8fcff"); rect(49, 24, 1, 5, "#e8403c"); rect(48, 26, 3, 1, "#e8403c"); }, "#6a1420");
    px(20, 22, f % 24 < 12 ? "#5cf08c" : "#2c8a54"); px(21, 22, f % 24 < 12 ? "#d0ffe0" : "#2c8a54"); px(20, 23, "#2c8a54"); px(21, 23, "#2c8a54");
    for (let y = 30; y < 44; y += 3) rect(18, y, 5, 1, "#8c92ac");
    twinkle(f, 12, 28, 18, "#bce4f4"); twinkle(f, 36, 37, 6);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hospital_oxygen_flowmeter_16bit;
},
function(){
const web_font_ligature_blend_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function stroke(p, r0, r) {
    for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], r0, r0, r);
  }
  function bez(a, b, c, d) {
    const out = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      out.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]);
    }
    return out;
  }
  function scene(f, T) {
    const d = rnd(sin(T));
    const BL = ["#12306c", "#1c50ac", "#2c7ce0", "#54acff", "#b4e0ff"];
    const GR = ["#0c4c44", "#127c5c", "#22b474", "#54e094", "#c0ffd0"];
    const GO = ["#8a4c0c", "#c8801c", "#f4b42c", "#ffdc58", "#fff8c0"];
    off(d, 0, () => part(() => {
      const ring = [];
      for (let i = 0; i <= 32; i++) { const a = i * PI / 16; ring.push([20 + cos(a) * 10, 37 + sin(a) * 12]); }
      stroke(ring, 4.3, BL);
    }, "#0a1440"));
    off(-d, 0, () => part(() => {
      stroke(bez([43, 39], [42, 57], [55, 57], [56, 45]), 4.2, GR);
      stroke(bez([56, 45], [58, 31], [42, 31], [46, 19]), 4.2, GR);
      stroke(bez([46, 19], [48, 13], [53, 13], [56, 17]), 3.6, GR);
    }, "#04241c"));
    const rib = bez([24, 26], [34, 24], [33, 45], [44, 43]);
    part(() => {
      stroke(rib, 3.8, GO);
      stroke(bez([24, 26], [21, 25], [19, 25], [17, 25]), 3.4, GO);
      stroke(bez([44, 43], [47, 43], [48, 45], [49, 48]), 3, GO);
    }, "#4a2406");
    for (let i = 1; i < rib.length; i++) seg(rib[i - 1][0], rib[i - 1][1] - 2, rib[i][0], rib[i][1] - 2, "#ffee88");
    const s = (f % 24) / 24 * 16 | 0;
    for (let k = -1; k <= 1; k++) {
      const q = rib[Math.max(0, Math.min(16, s + k))];
      part(() => ell(q[0], q[1], 2.2 - Math.abs(k), 2.2 - Math.abs(k), W), null);
    }
    arc(20 + d, 37, 12, 14, PI * 1.0, PI * 1.35, "#d8f0ff");
    const hy = rnd(sin(T * 2));
    seg(26, 14 + hy, 42, 14 - hy, "#8c92b8");
    seg(34, 24, 34, 14, "#8c92b8");
    for (const [x, y] of [[26, 14 + hy], [42, 14 - hy]]) part(() => ell(x, y, 2.4, 2.4, ["#8a2c58", "#e05890", "#ffb4d0"]));
    part(() => { rect(32, 12, 5, 5, "#ffffff"); rect(33, 13, 3, 3, "#2c7ce0"); });
    part(() => { rect(32, 52, 5, 5, "#ffffff"); rect(33, 53, 3, 3, "#f4b42c"); });
    for (let y = 46; y < 52; y += 2) px(34, y, "#8c92b8");
    for (const [x, y] of [[8, 19], [56, 57], [11, 55]]) part(() => { rect(x, y, 4, 4, "#d4d8f0"); rect(x + 1, y + 1, 2, 2, "#8c92b8"); });
    twinkle(f, 2, 33, 33); twinkle(f, 18, 14, 27, "#b4e0ff"); twinkle(f, 30, 54, 38, "#c0ffd0"); twinkle(f, 40, 40, 42);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return web_font_ligature_blend_16bit;
},
function(){
const animal_hummingbird_moth_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], mist = [], rgb = {};
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rnd = Math.round;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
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
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)) + 1;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7) + ox;
      mist.push([sx, Math.round(y - k) + oy]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k) + oy]);
    }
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

  function wing(x, y, a, L, w, far) {
    const ex = x + cos(a) * L, ey = y + sin(a) * L;
    const mx = (x + ex) / 2, my = (y + ey) / 2;
    part(() => {
      ell(mx, my, L / 2, w, far ? ["#8ab4cc", "#a8d0e0", "#c4e4ee"] : ["#b4dcec", "#d4f0f8", "#eefcff", W], a);
      for (const s of [-0.28, 0.05, 0.34]) seg(x, y, x + cos(a + s * w / 8) * (L - 2), y + sin(a + s * w / 8) * (L - 2), far ? "#6c90ac" : "#8cb4cc");
      cap(x, y, ex - cos(a) * 2, ey - sin(a) * 2, 1.2, 0.5, far ? "#5c4434" : "#8a6440");
    }, "#3a4a6c");
  }
  function scene(f, T) {
    const bob = rnd(2.4 * sin(T));
    const beat = [0, 0.55, 1, 0.55][f % 4];
    const GR = ["#3c5a20", "#5c8424", "#86b02c", "#b4d844", "#e4f884"];
    const BR = ["#3c2018", "#683620", "#965428", "#c47c3c"];
    off(0, bob, () => {
      wing(34, 28, -1.05 + beat * 0.55, 24, 7, true);
      part(() => {
        poly([[43, 37], [58, 34], [55, 38], [63, 40], [56, 43], [61, 49], [52, 47], [52, 53], [42, 45]], BR);
        for (const [x, y] of [[57, 35], [61, 41], [59, 48], [52, 51]]) seg(45, 40, x, y, "#e0a460");
      });
      part(() => ell(42, 37, 11, 8.5, GR, 0.45));
      for (const [x, y] of [[44, 36], [48, 40]]) { seg(x, y, x - 2, y + 7, "#8a5428"); seg(x + 1, y, x - 1, y + 7, "#c47c3c"); }
      part(() => ell(31, 32, 10, 9.5, GR));
      part(() => ell(34, 39, 9, 4.5, ["#c4b488", "#e8dcb4", "#fff8dc"], 0.35), "#8a7c4c");
      for (let i = 0; i < 22; i++) px(25 + (i * 11) % 22, 27 + (i * 7) % 12, i % 2 ? "#d4f064" : "#6c9428");
      part(() => ell(21, 31, 8, 8, GR));
      part(() => ell(18, 30, 4.6, 5, ["#1c1020", "#3a2030", "#6a3c4c"]));
      rect(16, 27, 2, 2, W); px(20, 32, "#c4a4b4");
      rect(23, 35, 3, 2, "#f88c74");
      const an = rnd(sin(T * 2));
      part(() => { seg(20, 24, 13, 12 + an, "#683620"); seg(13, 12 + an, 9, 10 + an, "#683620"); ell(9, 10 + an, 1.8, 1.8, BR); });
      part(() => { seg(24, 24, 24, 13 - an, "#683620"); seg(24, 13 - an, 20, 7 - an, "#683620"); ell(20, 7 - an, 1.8, 1.8, BR); });
      const tip = rnd(sin(T * 2 + 1) * 1.5);
      path([[15, 35], [11, 39], [8, 45], [6 + tip, 52], [7 + tip, 56], [10 + tip, 57], [11 + tip, 54], [9 + tip, 53]], "#54281c");
      path([[15, 34], [11, 38], [8, 44]], "#a46844");
      wing(33, 28, -1.7 + beat * 1.6, 25, 8, false);
      for (const [x, y] of [[31, 41], [39, 44]]) { seg(x, y, x - 3, y + 5, "#54281c"); seg(x - 3, y + 5, x - 2, y + 7, "#54281c"); }
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      if (t < 20) { const x = 47 + k * 5 + t * 0.25, y = 12 + k * 7 + bob; glint(x, y, "#a8d8f0"); glint(x + 1, y, "#a8d8f0"); glint(x + 2, y + 1, "#7aa8cc"); }
    }
    twinkle(f, 14, 33, 26, "#e4f884"); twinkle(f, 36, 54, 58);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return animal_hummingbird_moth_16bit;
}
]);
