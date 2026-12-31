window.pixelBatch("8141-16bit",[
function(){
const char_marquetry_inlay_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const SKIN = ["#c8745c", "#ec9c78", "#ffc49c", "#ffdcb8"];
  const HAIR = ["#3a1c1c", "#5c2c24", "#84442c", "#b06834"];
  const APRON = ["#3c2018", "#5c3424", "#7c4c30", "#a46c40"];
  const SHIRT = ["#8c94b4", "#c0c8dc", "#e8ecf6", "#ffffff"];
  const TONE = ["#f4d494", "#b86c34", "#6c3020"];
  function diamond(x, y, c) {
    for (let j = -2; j <= 2; j++) { const w = 3 - Math.abs(j) * 1.4; for (let i = -Math.round(w); i <= Math.round(w); i++) px(x + i, y + j, c); }
  }
  function scene(f, t) {
    const lower = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const placed = f >= 19;
    const nod = f >= 26 && f < 38 ? Math.round(1.6 * Math.abs(Math.sin((f - 26) * Math.PI / 6))) : f < 18 ? 1 : 0;
    const happy = f >= 22 && f < 40;
    part(() => { poly([[20, 29], [44, 29], [50, 36], [52, 48], [14, 48], [16, 35]], SHIRT); });
    part(() => { poly([[25, 34], [39, 34], [41, 40], [45, 48], [19, 48], [23, 40]], APRON); rect(29, 41, 7, 4, APRON[1]); rect(29, 41, 7, 1, APRON[3]); seg(25, 34, 26, 27, APRON[2]); seg(39, 34, 38, 27, APRON[2]); });
    off(0, nod, () => {
      part(() => { ell(32, 17, 13, 12, HAIR); });
      part(() => { ell(32, 20, 10.5, 9, SKIN.slice(1)); ell(21.5, 21, 2, 2.4, SKIN.slice(1)); ell(42.5, 21, 2, 2.4, SKIN.slice(1)); });
      part(() => { poly([[20, 19], [21, 11], [27, 6], [37, 6], [43, 10], [44, 19], [40, 14], [36, 16], [33, 13], [27, 17], [24, 14]], HAIR); seg(27, 8, 34, 8, HAIR[3]); px(26, 9, HAIR[3]); }, HAIR[0]);
      if (happy) { for (const x of [27, 37]) { path([[x - 2, 22], [x - 1, 21], [x, 20], [x + 1, 21], [x + 2, 22]], K); } path([[30, 25], [31, 26], [33, 26], [34, 25]], "#a8343c"); }
      else { eye(26, 19, f % 48 === 14 || f % 48 === 15); eye(36, 19, f % 48 === 14 || f % 48 === 15); rect(31, 26, 3, 1, "#a8343c"); }
      rect(23, 24, 3, 1, "#ff8c80"); rect(39, 24, 3, 1, "#ff8c80");
    });
    part(() => { poly([[7, 43], [57, 43], [63, 57], [5, 57]], ["#6c3c20", "#94582c", "#bc7c40"]); });
    part(() => { poly([[4, 57], [63, 57], [63, 62], [4, 62]], ["#3c1c10", "#5c3018", "#7c4424"]); rect(5, 57, 58, 1, "#e0a860"); });
    part(() => {
      for (let y = 44; y <= 55; y++) {
        const x0 = Math.round(16 - (y - 44) * 0.4), x1 = Math.round(43 + (y - 44) * 0.4);
        for (let x = x0; x <= x1; x++) {
          const a = Math.floor((x + (y - 44) * 1.5 + 60) / 6), b = Math.floor((x - (y - 44) * 1.5 + 60) / 6);
          let c = TONE[((a + b * 2) % 3 + 3) % 3];
          if (((x + Math.round((y - 44) * 1.5) + 60) % 6 === 0) || ((x - Math.round((y - 44) * 1.5) + 60) % 6 === 0)) c = "#4c2418";
          if (x === x0 || x === x1 || y === 44 || y === 55) c = "#e8b868";
          px(x, y, c);
        }
      }
      if (!placed) { diamond(39, 50, "#2c1014"); }
    });
    part(() => { cap(18, 34, 11, 44, 3.6, 3, SHIRT); });
    part(() => { ell(13, 47, 3.6, 3, SKIN); });
    const hx = 50 - lower * 2, hy = 32 + lower * 9;
    part(() => { cap(45, 34, 52, 38 + lower * 2, 3.8, 3.2, SHIRT); cap(52, 38 + lower * 2, hx + 1, hy, 3, 2.4, SHIRT); });
    const tipx = 39 + (1 - lower) * 3, tipy = 49 - (1 - lower) * 12;
    if (f < 24 || f >= 40) part(() => { seg(hx - 2, hy, tipx + 2, tipy - 2, "#dce4f0"); seg(hx - 1, hy + 2, tipx + 3, tipy, "#8890b0"); });
    else part(() => { seg(hx - 2, hy, 46, 44, "#dce4f0"); seg(hx - 1, hy + 2, 47, 46, "#8890b0"); });
    if (f < 40) part(() => diamond(placed ? 39 : tipx, placed ? 50 : tipy, "#ffe4a8"), "#5c2c10");
    else part(() => diamond(tipx, tipy, "#ffe4a8"), "#5c2c10");
    part(() => { ell(hx, hy, 3.4, 3, SKIN); });
    for (const [x, y, c] of [[55, 52, 1], [58, 49, 2], [9, 53, 0]]) part(() => diamond(x, y, TONE[c]), "#3c1c10");
    if (f >= 19 && f < 27) star(39, 49, [1, 2, 3, 4, 4, 3, 2, 1][f - 19], "#ffe66d");
    if (happy && f < 36) { const y = 12 - (f - 22) / 3; star(49, y, 1, "#ff8cb4"); star(14, y + 3, 1, "#ffe66d"); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return char_marquetry_inlay_16bit;
},
function(){
const web_grid_masonry_layout_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const CARD = [["#1c4ca8", "#3478e4", "#74b0ff", "#cce4ff"], ["#186c40", "#2ca85c", "#6cdc88", "#d0ffd8"], ["#a87008", "#e8a81c", "#ffd448", "#fff4b8"], ["#a83070", "#e4589c", "#ff94c4", "#ffdcec"]];
  const H = [19, 27, 23, 15];
  const A = [[10, 17], [36, 17], [10, 38], [36, 46]];
  const B = [[36, 42], [10, 34], [36, 17], [10, 17]];
  function card(i, x, y, lift) {
    const r = CARD[i], h = H[i];
    if (lift > 0) for (let j = 2; j < h; j++) for (let k = 2; k < 22; k++) px(x + k, y + j + lift, "#a4b0d0");
    part(() => {
      for (let j = 0; j < h; j++) for (let k = 0; k < 22; k++) {
        if ((k === 0 || k === 21) && (j === 0 || j === h - 1)) continue;
        px(x + k, y + j, j === 0 || k === 0 ? r[2] : j === h - 1 || k === 21 ? r[0] : r[1]);
      }
      const ph = Math.max(6, h - 10);
      rect(x + 2, y + 2, 18, ph, r[2]);
      if (i === 1 || i === 2) {
        for (let k = 0; k < 18; k++) { const m = Math.max(0, 7 - Math.abs(k - 6)), n = Math.max(0, 5 - Math.abs(k - 13)); const v = Math.min(ph - 1, Math.max(m, n)); rect(x + 2 + k, y + 2 + ph - v, 1, v, r[0]); }
        rect(x + 15, y + 3, 3, 3, r[3]);
      } else { ell(x + 7, y + 2 + ph / 2, 2.6, 2.6, r[3]); rect(x + 12, y + 3, 6, 1, r[3]); rect(x + 12, y + 5, 4, 1, r[3]); }
      rect(x + 2, y + h - 6, 14, 2, r[3]);
      rect(x + 2, y + h - 3, 9, 1, r[2]);
    }, r[0]);
  }
  function scene(f, t) {
    part(() => {
      for (let y = 7; y <= 62; y++) for (let x = 5; x <= 62; x++) {
        const dx = Math.max(9 - x, 0, x - 58), dy = Math.max(11 - y, 0, y - 58);
        if (dx * dx + dy * dy > 18) continue;
        px(x, y, y < 13 ? (y === 7 ? "#a8b4e0" : "#6c78ac") : y === 13 ? "#48507c" : x > 60 || y > 60 ? "#b8c0dc" : "#e8ecf8");
      }
      [["#ff6c6c", 9], ["#ffcc4c", 14], ["#6cdc7c", 19]].forEach(([c, x]) => rect(x, 9, 3, 3, c));
      rect(27, 9, 31, 3, "#e8ecf8"); rect(29, 10, 14, 1, "#8c98c4");
    });
    const moving = [];
    for (let i = 0; i < 4; i++) {
      const order = [0, 1, 2, 3][i];
      const go = ease((f - 4 - order * 3) / 11), back = ease((f - 28 - order * 3) / 10);
      const u = go - back;
      const x = A[i][0] + (B[i][0] - A[i][0]) * u, y = A[i][1] + (B[i][1] - A[i][1]) * u;
      const lift = Math.round(Math.sin(Math.PI * u) * 3);
      moving.push([i, Math.round(x), Math.round(y) - lift, lift]);
    }
    moving.sort((a, b) => a[3] - b[3]).forEach(m => card(...m));
    if (f >= 23 && f < 28) { star(58, 17, 4 - Math.abs(f - 25), "#74b0ff"); star(10, 58, 4 - Math.abs(f - 25), "#ff94c4"); }
    if (f >= 46 || f < 3) star(57, 56, 2, "#ffd448");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return web_grid_masonry_layout_16bit;
},
function(){
const animal_greater_sage_grouse_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const BODY = ["#2c1c20", "#4c3428", "#705034", "#987048", "#bc9868"];
  const WHITE = ["#a8a4b8", "#ccc8d4", "#ecebee", "#ffffff"];
  const SAC = ["#b87408", "#e8a80c", "#ffd41c", "#ffee64", "#fffcc8"];
  function scene(f, t) {
    const puff = f < 14 ? ease(f / 14) : f < 28 ? 1 : f < 40 ? 1 - ease((f - 28) / 12) : 0;
    const sway = 0.06 * Math.sin(t * 2);
    const bob = Math.round(puff * -1.4);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.94 + i * 0.066) + sway * (1 + i * 0.12) - puff * 0.05;
      const len = 21 + (i % 2) * 2.5 + (i > 2 && i < 8 ? 2 : 0);
      const ux = Math.cos(a), uy = Math.sin(a), x0 = 27, y0 = 43;
      const P = (r, s) => [x0 + ux * r - uy * s, y0 + uy * r + ux * s];
      part(() => {
        poly([P(3, -2.6), P(len * 0.66, -3), P(len, 0), P(len * 0.66, 3), P(3, 2.6)], i % 2 ? [BODY[0], BODY[1], BODY[2]] : [BODY[1], BODY[2], BODY[3]]);
        seg(...P(6, 0), ...P(len - 2, 0), BODY[4]);
        for (let r = 9; r < len - 4; r += 4) seg(...P(r, -2), ...P(r + 1, 2), BODY[0]);
        px(...P(len - 2, 0), WHITE[2]); px(...P(len - 1, 0), WHITE[3]);
      });
    }
    for (const x of [28, 40]) {
      part(() => { rect(x, 52, 3, 8, "#8c7c70"); rect(x, 52, 1, 8, "#bcac9c"); });
      part(() => { rect(x - 2, 59, 8, 2, "#c89c48"); rect(x - 2, 59, 8, 1, "#ecc470"); px(x + 6, 60, "#c89c48"); });
    }
    part(() => {
      ell(33, 45, 14, 10.5, BODY);
      for (let k = 0; k < 26; k++) { const x = 22 + (k * 7) % 22, y = 39 + (k * 5) % 14; px(x, y, BODY[4]); px(x + 1, y + 1, BODY[0]); }
    });
    part(() => ell(34, 53, 8, 3.6, ["#14101c", "#241c2c", "#3c3044"]));
    part(() => {
      ell(29, 43, 9, 6.5, BODY.slice(1), 0.25);
      for (let k = 0; k < 4; k++) { path([[24 + k * 3, 40 + k], [26 + k * 3, 44 + k], [24 + k * 3, 46 + k]], BODY[0]); px(27 + k * 3, 41 + k, WHITE[1]); }
    });
    off(0, bob, () => {
      part(() => {
        ell(45, 37, 11 + puff * 2, 13 + puff, WHITE);
        for (let k = 0; k < 15; k++) {
          const a = k * Math.PI * 2 / 15, rx = 11 + puff * 2, ry = 13 + puff;
          ell(45 + Math.cos(a) * rx * 0.93, 37 + Math.sin(a) * ry * 0.93, 2.4, 2.4, WHITE);
        }
      }, "#3c3454");
      for (let k = 0; k < 9; k++) { const x = 38 + (k * 5) % 16, y = 28 + (k * 7) % 20; seg(x, y, x + 1, y + 2, WHITE[1]); }
    });
    off(0, bob, () => {
      const r = 3 + puff * 3.2;
      for (const [x, y, s] of [[42, 40, 0.92], [52, 39, 1]]) part(() => {
        ell(x, y + puff, r * s, r * s * 1.1, SAC);
        px(x - r * 0.35, y - r * 0.4 + puff, SAC[4]); if (puff > 0.5) { px(x - r * 0.35 - 1, y - r * 0.4 + 1 + puff, SAC[4]); px(x - r * 0.35 + 1, y - r * 0.5 + puff, W); }
      }, "#7c4408");
    });
    off(0, bob * 1.5, () => {
      part(() => { cap(44, 27, 46, 20, 4.4, 4.6, ["#1c141c", "#34242c", "#54403c"]); });
      part(() => { ell(47, 17, 6, 5.4, BODY.slice(1)); ell(47, 21, 4.6, 3, ["#140c14", "#241820", "#3c2c34"]); });
      part(() => poly([[51, 16], [57, 19], [56, 20], [51, 21]], ["#2c2430", "#544858", "#8c8090"]));
      seg(41, 22, 44, 25, WHITE[2]); seg(44, 21, 50, 21, WHITE[2]);
      part(() => { rect(45, 13, 6, 2, SAC[2]); px(46, 12, SAC[3]); px(48, 12, SAC[3]); px(50, 12, SAC[3]); }, "#7c4408");
      if (f >= 34 && f < 36) rect(48, 17, 3, 1, K);
      else { rect(48, 16, 3, 3, K); px(48, 16, W); }
      for (let k = 0; k < 3; k++) path([[43, 15 + k], [39 - k, 11 + k * 2], [37 - k, 12 + k * 3 + Math.round(Math.sin(t * 2 + k))]], "#1c141c");
    });
    if (f >= 14 && f < 28) {
      const a = (f - 14) % 7;
      for (const d of [0, 1, 2]) { glint(59 + a * 0.5, 34 + d * 5 + (d - 1) * a * 0.3, "#ffd41c"); glint(60 + a * 0.5, 34 + d * 5 + (d - 1) * a * 0.4, "#ffee64"); }
    }
    twinkle(f, 16, 50, 35, SAC[3]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return animal_greater_sage_grouse_16bit;
},
function(){
const food_monjayaki_spatula_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const IRON = ["#14101c", "#242030", "#3c3850", "#5c5874", "#8c88a4"];
  const BATTER = ["#8c4c14", "#bc7420", "#e0a038", "#f4c460", "#ffe494"];
  const STEEL = ["#585c7c", "#8c94b0", "#c0c8dc", "#eef2fc", "#ffffff"];
  function oval(cx, cy, rx, ry, fn) {
    area(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      return fn(Math.hypot(u, v), Math.atan2(v, u), x, y);
    });
  }
  function scene(f, t) {
    part(() => { for (const x of [9, 59]) ell(x, 41, 3.4, 4.6, IRON.slice(1)); });
    part(() => oval(34, 45, 26, 17, (d, a, x) => d <= 1 ? IRON[x < 20 ? 3 : x < 46 ? 2 : 1] : null));
    part(() => oval(34, 40, 26, 17, (d, a) => d > 1 ? null : d > 0.91 ? IRON[a < -0.3 && a > -2.9 ? 2 : 4] : d > 0.86 ? IRON[0] : (a > -2.6 && a < -1.6 && d > 0.74 && d < 0.8) ? IRON[3] : IRON[1]));
    part(() => oval(33, 40, 20, 12, (d, a, x, y) => {
      const w = 1 + 0.08 * Math.sin(a * 7) + 0.05 * Math.sin(a * 13);
      if (d > w) return null;
      const e = d / w;
      if (e > 0.86) return BATTER[(x + y) % 3 === 0 ? 0 : 1];
      const n = Math.sin(x * 0.7 + y * 0.3) + Math.sin(y * 0.9 - x * 0.25);
      if (n > 1.25) return BATTER[1];
      return BATTER[e > 0.66 ? 2 : n < -0.9 ? 4 : 3];
    }), "#4c2408");
    for (const [x, y, c] of [[20, 37, 0], [27, 45, 1], [43, 35, 1], [38, 47, 0], [24, 32, 1], [47, 43, 0], [33, 36, 0]]) {
      part(() => { const r = c ? ["#6ca83c", "#9cd45c", "#d0f494"] : ["#b4d47c", "#dcf0a4", "#f8ffd4"]; poly([[x - 3, y], [x, y - 2], [x + 3, y], [x + 1, y + 2]], r); }, "#5c6c1c");
    }
    for (const [x, y] of [[30, 41], [36, 39], [33, 44], [40, 42], [28, 38]]) {
      part(() => { seg(x - 2, y + 1, x + 2, y - 1, "#e8283c"); seg(x - 1, y + 2, x + 2, y, "#a40c28"); px(x - 1, y, "#ff7c80"); }, "#5c0418");
    }
    for (let k = 0; k < 34; k++) {
      const x = 17 + (k * 11) % 33, y = 33 + (k * 7) % 15;
      px(x, y, k % 3 ? "#1c6c34" : "#0c4424"); if (k % 4 === 0) px(x + 1, y, "#38a050");
    }
    [[19, 43, 0], [25, 34, 9], [44, 46, 18], [48, 38, 5], [31, 48, 14], [37, 32, 21], [22, 47, 3]].forEach(([x, y, ph]) => {
      const u = (f + ph) % 24;
      if (u < 8) { const r = 0.8 + u * 0.32; part(() => { ell(x, y - u * 0.15, r, r * 0.8, BATTER.slice(2)); px(x - 1, y - 1, "#fff8d0"); }, "#8c4c14"); }
      else if (u < 11) { for (const [a, b] of [[-3, -1], [3, -1], [0, -3]]) glint(x + a * (u - 7) / 3, y + b * (u - 7) / 3, "#fff0b0"); }
    });
    part(() => cap(52, 49, 60, 58, 2, 2.6, ["#5c2c10", "#8c481c", "#bc7434", "#e0a058"]));
    part(() => { cap(47, 45, 52, 49, 1.2, 1.2, STEEL); });
    part(() => { poly([[36, 44], [43, 38], [50, 45], [45, 51]], STEEL); seg(38, 43, 43, 39, STEEL[4]); px(44, 45, STEEL[0]); px(46, 46, STEEL[0]); });
    wisp(21, 30, 17, f, 0);
    wisp(33, 27, 20, f, 2);
    wisp(45, 30, 16, f, 4);
    twinkle(f, 8, 42, 41, STEEL[3]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_monjayaki_spatula_16bit;
},
function(){
const giraffe_ossicone_horns_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const HIDE = ["#c07c24", "#e0a038", "#f4bc50", "#ffd878", "#ffecac"];
  const SPOT = ["#6c3414", "#8c4820", "#a85c28"];
  const TUFT = ["#1c0e10", "#382018", "#5c3824", "#84583a"];
  function scene(f, t) {
    const sway = Math.sin(t * 2), flick = f >= 30 && f < 40 ? Math.sin((f - 30) * Math.PI / 5) * 2 : 0;
    for (const s of [-1, 1]) {
      const lift = s > 0 ? flick : 0;
      part(() => poly([[34 + s * 14, 36], [34 + s * 21, 31 - lift], [34 + s * 29, 32 - lift * 2], [34 + s * 24, 40 - lift], [34 + s * 15, 43]], [HIDE[0], HIDE[1], HIDE[2]]));
      part(() => poly([[34 + s * 17, 37], [34 + s * 22, 34 - lift], [34 + s * 26, 34 - lift * 2], [34 + s * 23, 38 - lift], [34 + s * 17, 40]], ["#a84c4c", "#dc8478", "#f4ac98"]));
    }
    part(() => {
      poly([[22, 33], [28, 27], [40, 27], [46, 33], [50, 45], [46, 62], [22, 62], [18, 45]], [HIDE[0], HIDE[1], HIDE[2], HIDE[3]]);
    });
    const patch = (p) => part(() => poly(p, SPOT), "#e8cc8c");
    patch([[26, 29], [31, 28], [32, 33], [28, 35], [24, 33]]);
    patch([[38, 30], [43, 31], [44, 35], [40, 36]]);
    patch([[20, 44], [23, 42], [24, 48], [21, 50]]);
    patch([[46, 43], [48, 45], [47, 51], [44, 48]]);
    patch([[24, 55], [29, 54], [28, 61], [23, 61]]);
    patch([[40, 56], [44, 54], [45, 61], [40, 61]]);
    part(() => { path([[34, 30], [34, 38]], HIDE[4]); ell(34, 57, 10, 6, ["#d8a468", "#f0c48c", "#ffdcac", "#fff0d0"]); });
    for (const x of [30, 37]) part(() => { rect(x, 55, 2, 3, "#5c2c18"); px(x, 54, "#8c4c2c"); }, null);
    for (const s of [-1, 1]) {
      const x = 34 + s * 9, shut = f % 48 >= 18 && f % 48 < 21;
      if (shut) { path([[x - 3, 45], [x - 1, 46], [x + 1, 46], [x + 3, 45]], K); }
      else { part(() => ell(x, 44, 2.6, 3, "#2c1418")); px(x - 1, 43, W); px(x - 1, 42, W); px(x + 1, 45, "#8c6c8c"); seg(x - 3, 41, x + 3, 41, K); }
      px(x + s * 4, 40, K); px(x + s * 5, 39, K); px(x + s * 3, 39, K);
      rect(x - 2 + s * 2, 49, 4, 1, "#f48c78");
    }
    for (const s of [-1, 1]) {
      const bx = 34 + s * 6, tx = 34 + s * 9.5 + sway * 0.6;
      part(() => {
        cap(bx, 30, tx, 14, 3.2, 2.6, [HIDE[0], HIDE[1], HIDE[2], HIDE[3], HIDE[4]]);
        seg(bx - 1, 25, bx, 24, SPOT[2]); seg(tx, 19, tx + 1, 18, SPOT[2]); px(bx + 1, 28, SPOT[1]);
      });
      part(() => {
        ell(tx, 13, 4.6, 3.8, TUFT);
        for (let k = -4; k <= 4; k++) {
          const len = 4 + ((k + 4) % 3) - Math.abs(k) * 0.3, bend = Math.sin(t * 2 - k * 0.35 + (s > 0 ? 0.6 : 0)) * 2.4;
          path([[tx + k * 0.9, 12], [tx + k * 1.2 + bend * 0.4, 12 - len * 0.6], [tx + k * 1.4 + bend, 12 - len]], k % 2 ? TUFT[1] : TUFT[2]);
        }
        px(tx - 2, 11, TUFT[3]); px(tx - 1, 10, TUFT[3]);
      }, TUFT[0]);
    }
    twinkle(f, 4, 26, 18, HIDE[3]);
    for (let k = 0; k < 3; k++) {
      const x = 6 + ((f + k * 16) % 48), y = 8 + k * 6;
      if (x < 16 || (x > 50 && x < 60)) { glint(x, y, "#e8c878"); glint(x + 1, y, "#fff0c0"); glint(x + 2, y, "#e8c878"); }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return giraffe_ossicone_horns_16bit;
},
function(){
const ceramic_lemon_reamer_jug_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const GLAZE = ["#487ca0", "#70a8c4", "#9cd0e0", "#c4ecf4", "#ecfcff"];
  const LEMON = ["#c48408", "#ecb410", "#ffd820", "#fff06c", "#fffcc0"];
  function scene(f, t) {
    part(() => {
      area(42, 38, 58, 56, (x, y) => {
        const d = Math.hypot((x - 43) / 12, (y - 46) / 9);
        return x >= 42 && d <= 1 && d > 0.56 ? GLAZE[y < 43 ? 3 : d > 0.85 ? 1 : 2] : null;
      });
    });
    part(() => poly([[17, 36], [7, 31], [8, 36], [18, 47]], [GLAZE[1], GLAZE[2], GLAZE[3]]));
    part(() => poly([[9, 32], [16, 36], [15, 39]], [LEMON[1], LEMON[2], LEMON[3]]), GLAZE[0]);
    part(() => {
      area(14, 35, 48, 62, (x, y) => {
        const v = (y - 35) / 27;
        const half = 14 + 3.6 * Math.sin(Math.min(1, v * 1.15) * Math.PI) - (v > 0.9 ? 2 : 0);
        const u = (x - 31) / half;
        if (Math.abs(u) > 1) return null;
        return GLAZE[u < -0.85 ? 2 : u < -0.55 ? 4 : u < 0.2 ? 3 : u < 0.65 ? 2 : u < 0.88 ? 1 : 0];
      });
      for (let x = 15; x <= 47; x++) { const d = Math.round(2.4 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 31) / 17, 2)))); px(x, 53 + d, "#3c6c94"); px(x, 55 + d, GLAZE[4]); }
      for (const [x, y] of [[24, 46], [36, 47]]) { ell(x, y, 3.6, 3.6, LEMON[2]); ell(x, y, 2.4, 2.4, LEMON[3]); px(x, y, LEMON[1]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, W); }
      rect(19, 42, 2, 8, W);
    });
    part(() => { ell(31, 36, 19, 5.6, GLAZE.slice(1)); });
    part(() => {
      ell(31, 34, 19, 5.6, GLAZE.slice(1));
      ell(31, 34, 15.6, 3.8, LEMON[1]);
      for (let k = 0; k < 6; k++) { const x = 19 + k * 5; if (x < 23 || x > 39) { px(x, 34 + (k % 2), LEMON[3]); px(x + 1, 34 + (k % 2), LEMON[3]); } }
    }, "#2c5478");
    part(() => {
      area(21, 13, 41, 37, (x, y) => {
        const v = (y - 14) / 21;
        if (v < 0 || v > 1.1) return null;
        const half = 9 * Math.pow(Math.min(1, v), 0.65) + 0.8;
        const u = (x - 31) / half;
        if (Math.abs(u) > 1 || y > 34 + 2.4 * Math.sqrt(1 - u * u)) return null;
        const rib = Math.sin(Math.asin(u) * 7);
        const lv = u < -0.45 ? 3 : u < 0.3 ? 2 : u < 0.7 ? 1 : 0;
        return GLAZE[Math.max(0, Math.min(4, lv + (rib > 0.45 ? 1 : rib < -0.45 ? -1 : 0) + 1))];
      });
      px(29, 18, W); px(28, 20, W); px(28, 21, W);
    }, "#2c5478");
    const u = (f % 24) / 24;
    let dx, dy, r;
    if (u < 0.3) { dx = 31; dy = 15; r = 0.8 + u * 5; }
    else if (u < 0.75) { const v = (u - 0.3) / 0.45; dx = 31 + 6 * Math.sin(v * Math.PI / 2); dy = 15 + 19 * v * v; r = 2.3; }
    else { dx = 37; dy = 34; r = 0; }
    if (r > 0) part(() => { ell(dx, dy, r, r, LEMON.slice(1)); if (r > 1.4) { px(dx, dy - r - 1, LEMON[2]); px(dx, dy - r - 2, LEMON[3]); px(dx - 1, dy - 1, W); } }, "#8c5c04");
    else { const a = (u - 0.75) * 24; for (const s of [-1, 1]) { glint(dx + s * (2 + a * 0.6), 33 - Math.sin(a / 6 * Math.PI) * 3, LEMON[3]); glint(dx + s * (1 + a * 0.3), 32 - Math.sin(a / 6 * Math.PI) * 4, LEMON[2]); } }
    part(() => {
      ell(52, 56, 9, 7, LEMON);
      ell(50.5, 55.5, 6.6, 5.6, "#fff8d8");
      ell(50.5, 55.5, 5.4, 4.6, LEMON[2]);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.4; seg(50.5, 55.5, 50.5 + Math.cos(a) * 5, 55.5 + Math.sin(a) * 4.2, "#fff8d8"); }
      px(48, 53, W);
    }, "#7c4c08");
    part(() => { poly([[10, 58], [14, 52], [20, 54], [18, 60]], ["#24783c", "#38a44c", "#78d464"]); seg(12, 57, 18, 55, "#c0f094"); }, "#144020");
    twinkle(f, 6, 20, 24, LEMON[2]);
    twinkle(f, 30, 47, 25, LEMON[2]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ceramic_lemon_reamer_jug_16bit;
},
function(){
const fx_celestial_clockwork_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const GOLD = ["#6c4008", "#a86c10", "#dca020", "#ffd040", "#fff094", "#ffffe0"];
  const SKY = ["#0c1448", "#142466", "#1c3888", "#2c54ac", "#48a0e0", "#90e4ff", "#e4fcff"];
  function gear(cx, cy, r, teeth, rot, spokes) {
    part(() => {
      area(cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1, (x, y) => {
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - rot;
        const tooth = Math.cos(a * teeth) > -0.1;
        if (d > (tooth ? r : r - 2.4)) return null;
        const rim = r - 4.4, hub = r * 0.26 + 0.6;
        const lit = (-dx - dy) / (r * 1.4);
        const spoke = Math.cos(a * spokes) > 0.82 - (spokes > 2 ? 0 : 0.02);
        if (d < rim && d > hub && !spoke) return null;
        let k = 2 + Math.round(lit * 1.7);
        if (d < rim + 1 && d >= rim) k -= 1;
        if (d > r - 3.6 && d <= r - 2.6) k += 1;
        return GOLD[Math.max(0, Math.min(4, k))];
      });
      ell(cx, cy, 2, 2, ["#b81c4c", "#f4487c", "#ffa0c0"]); px(cx - 1, cy - 1, W);
    }, "#2c1804");
  }
  function scene(f, t) {
    const cx = 34, cy = 34;
    for (let y = 5; y <= 63; y++) for (let x = 5; x <= 63; x++) {
      const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx);
      if (d > 28.6) continue;
      let c;
      if (d > 27) c = SKY[x + y < cx + cy ? 6 : 5];
      else if (d > 23.6) {
        const tick = ((a - t / 4) / (Math.PI / 12) % 1 + 1) % 1;
        c = tick < 0.2 ? SKY[6] : SKY[3];
      } else if (d > 22.4) c = SKY[5];
      else {
        const glass = d / 22.4 + ((x + y) % 2) * 0.09;
        c = SKY[glass > 0.92 ? 3 : glass > 0.7 ? 2 : glass > 0.4 ? 1 : 0];
        if (x - y > -6 && x - y < -2 && d > 12) c = (x + y) % 2 ? SKY[3] : c;
        if (Math.abs(d - 18 - Math.sin(a * 6 + t * 2) * 0.6) < 0.5 && (x + y) % 2) c = SKY[4];
      }
      px(x, y, c);
    }
    const stars = [[17, 24], [27, 15], [41, 13], [52, 29], [55, 43], [30, 55], [15, 43]];
    for (let i = 0; i < stars.length; i++) seg(...stars[i], ...stars[(i + 1) % stars.length], SKY[4]);
    seg(...stars[2], 46, 26, SKY[4]); seg(...stars[6], 27, 38, SKY[4]);
    const a = f / 48 * 4 * Math.PI * 2;
    gear(27, 37, 13, 12, a / 12, 3);
    gear(45, 27, 9, 8, -a / 8 + 0.12, 4);
    gear(43, 46, 7.4, 6, -a / 6 + 0.3, 3);
    stars.forEach(([x, y], i) => {
      const u = (f + i * 7) % 24;
      const r = u < 8 ? [1, 2, 3, 3, 2, 2, 1, 1][u] : 1;
      star(x, y, r, SKY[5]);
    });
    for (let i = 0; i < 4; i++) {
      const b = t + i * Math.PI / 2;
      star(cx + Math.cos(b) * 25.3, cy + Math.sin(b) * 25.3, 1, "#ffd040");
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fx_celestial_clockwork_16bit;
},
function(){
const pin_the_tail_donkey_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const FUR = ["#54546c", "#74768e", "#9a9cb0", "#bcbecc", "#dcdee8"];
  const PAPER = ["#c8ac7c", "#e8d4a4", "#fbf0cc", "#fffae8"];
  function tail(x, y, swing) {
    const ex = x + 5 + swing, ey = y + 14;
    part(() => { cap(x, y, x + 5 + swing * 0.3, y + 6, 1.8, 1.5, FUR); cap(x + 5 + swing * 0.3, y + 6, ex, ey - 2, 1.5, 1.3, FUR); });
    part(() => {
      poly([[ex - 2, ey - 4], [ex + 2, ey - 3], [ex + 5 + swing * 0.3, ey + 4], [ex + 2, ey + 3], [ex + 1 + swing * 0.4, ey + 8], [ex - 1, ey + 3], [ex - 4 + swing * 0.3, ey + 5]], ["#24202c", "#3c3848", "#5c5870"]);
    });
    part(() => { ell(x, y, 3, 3, ["#8c0c24", "#d01c30", "#f4484c", "#ff9488"]); px(x - 1, y - 1, W); }, "#4c0414");
  }
  function scene(f, t) {
    part(() => {
      poly([[7, 8], [56, 8], [56, 58], [51, 61], [7, 61]], [PAPER[1], PAPER[2], PAPER[2], PAPER[3]]);
    });
    part(() => poly([[56, 58], [51, 61], [51, 58]], [PAPER[0], PAPER[1]]), PAPER[0]);
    rect(9, 57, 40, 2, "#8cc46c"); for (let x = 10; x < 48; x += 4) { px(x, 56, "#5c9c44"); px(x + 1, 55, "#8cc46c"); }
    for (const [x, c] of [[10, "#e4589c"], [52, "#3478e4"]]) part(() => { poly([[x - 4, 7], [x + 3, 5], [x + 5, 11], [x - 2, 13]], c); }, PAPER[0]);
    part(() => { for (const x of [28, 40]) { cap(x, 40, x - 1, 54, 2.4, 2, [FUR[0], FUR[1]]); rect(x - 3, 54, 5, 3, "#24202c"); } });
    part(() => {
      ell(31, 36, 14, 9, FUR.slice(1));
      cap(24, 35, 19, 25, 5.6, 4.8, FUR[3]);
      for (const x of [21, 37]) { cap(x, 40, x, 54, 2.6, 2.1, FUR[2]); seg(x - 2, 42, x - 2, 53, FUR[3]); }
      ell(31, 41, 8, 3.4, FUR[4]);
      path([[24, 40], [25, 43], [24, 46]], FUR[1]); path([[36, 33], [34, 37], [35, 42]], FUR[1]);
    });
    part(() => { for (const x of [21, 37]) { rect(x - 2, 54, 5, 3, "#34303c"); rect(x - 2, 54, 5, 1, "#54505c"); } }, "#24202c");
    for (const [x, y, a] of [[15, 14, -0.35], [24, 13, 0.4]]) part(() => {
      const w = x > 20 && f % 24 > 19 ? 0.18 : 0;
      ell(x, y + 2, 2.8, 7, FUR.slice(1), a + w); ell(x, y + 3, 1.2, 4.4, "#f4a4a8", a + w);
    });
    part(() => { for (let k = 0; k < 5; k++) ell(21 + k * 1.5, 20 + k * 3.2, 2, 2.6, ["#24202c", "#3c3848", "#54506c"]); });
    part(() => { ell(19, 24, 8, 7.6, FUR.slice(1)); });
    part(() => { ell(14, 29, 6, 4.8, FUR.slice(2)); ell(13.5, 30, 5, 3.6, ["#c8c4cc", "#e8e4e8", "#ffffff"]); px(10, 29, "#54546c"); px(11, 29, "#54546c"); path([[11, 32], [13, 33], [15, 32]], "#54546c"); });
    eye(19, 20, f >= 24 && f < 34);
    rect(22, 26, 3, 2, "#f4a0a8");
    const tx = 43, ty = 33;
    let x, y, sw;
    if (f < 22) {
      const u = ease(f / 22);
      x = 53 - (53 - tx) * u; y = 17 + (ty - 17) * u - Math.sin(u * Math.PI) * 5 + Math.sin(f * Math.PI / 6) * (1 - u) * 2; sw = Math.sin(f * Math.PI / 6) * 3 * (1 - u * 0.5);
    } else if (f < 36) {
      x = tx; y = ty; sw = Math.sin((f - 22) * Math.PI / 5) * 2.4 * (1 - (f - 22) / 16);
    } else {
      const u = ease((f - 36) / 12);
      x = tx + (53 - tx) * u; y = ty + (17 - ty) * u; sw = Math.sin((f - 36) * Math.PI / 6) * 2 * u;
    }
    tail(Math.round(x), Math.round(y), sw);
    if (f >= 22 && f < 30) {
      const r = 4 + (f - 22);
      for (const a of [2.6, 3.5, 4.4, 5.3, 6.0]) for (let k = 0; k < 2; k++) glint(tx + Math.cos(a) * (r + k), ty + Math.sin(a) * (r + k), k ? "#ff8c1c" : "#ffc41c");
    }
    twinkle(f, 24, 36, 17, "#ffc41c");
    twinkle(f, 29, 49, 27, "#ff8cb4");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pin_the_tail_donkey_16bit;
},
function(){
const electric_jar_opener_dome_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const BODY = ["#8890b0", "#b8c0d8", "#dce2f0", "#f4f7ff", "#ffffff"];
  const JAM = ["#5c0818", "#8c0c20", "#bc1830", "#e43444", "#ff7074"];
  const STEEL = ["#484c6c", "#7880a0", "#aab4cc", "#dce4f0", "#ffffff"];
  function scene(f, t) {
    const on = f >= 6 && f < 40;
    const grip = f < 6 ? 0 : f < 12 ? ease((f - 6) / 6) : f < 36 ? 1 : f < 44 ? 1 - ease((f - 36) / 8) : 0;
    const spin = f < 12 ? 0 : f < 34 ? ease((f - 12) / 22) : 1;
    const loose = Math.round(2 * ease((f - 22) / 8) * (1 - ease((f - 38) / 8)));
    const shake = on && f >= 12 && f < 34 && f % 2 ? 1 : 0;
    part(() => {
      area(14, 36, 54, 63, (x, y) => {
        const dx = Math.max(20 - x, 0, x - 48), dy = Math.max(43 - y, 0, y - 56);
        if ((dx * dx) / 36 + (dy * dy) / 36 > 1) return null;
        const u = (x - 34) / 20;
        return JAM[u < -0.8 ? 2 : u < -0.55 ? 3 : u < 0.4 ? 2 : u < 0.75 ? 1 : 0];
      });
      for (let k = 0; k < 14; k++) { const x = 17 + (k * 11) % 33, y = 40 + (k * 7) % 21; px(x, y, JAM[4]); px(x, y + 1, JAM[0]); }
      rect(18, 41, 2, 14, "#ffc4c8"); px(19, 57, "#ffc4c8");
    }, "#3c0410");
    part(() => {
      rect(22, 45, 24, 13, "#fff4dc"); rect(22, 45, 24, 2, "#e8b84c"); rect(22, 56, 24, 2, "#e8b84c");
      ell(32, 52, 3.4, 3.2, JAM.slice(2)); ell(37, 52, 3, 3, JAM.slice(1)); poly([[31, 49], [34, 46], [36, 49], [39, 47], [38, 50], [33, 50]], "#38a44c"); px(31, 51, W); px(36, 51, "#ffc4c8");
    });
    part(() => { rect(19, 36, 30, 3, "#c8e4f4"); rect(19, 36, 30, 1, W); });
    off(0, -loose, () => {
      part(() => {
        rect(16, 28, 36, 8, "#e0a82c"); rect(16, 28, 36, 2, "#ffe27c"); rect(16, 34, 36, 2, "#a46c14");
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8 + spin * Math.PI * 1.5;
          if (Math.sin(a) > 0) { const x = Math.round(34 + Math.cos(a) * 17); rect(x, 30, 1, 5, "#a46c14"); px(x + 1, 30, "#ffe27c"); }
        }
      }, "#5c3404");
    });
    off(shake, 0, () => {
      part(() => {
        area(9, 7, 59, 29, (x, y) => {
          const u = (x - 34) / 24, v = (y - 27) / 19;
          if (y > 27 || u * u + v * v > 1) return null;
          const l = -0.55 * u - 0.6 * v + 0.6 * Math.sqrt(1 - u * u - v * v);
          return BODY[Math.max(0, Math.min(4, Math.floor(l * 3.6 + 0.8)))];
        });
        rect(10, 24, 49, 4, BODY[1]); rect(10, 24, 49, 1, BODY[4]); rect(10, 27, 49, 1, BODY[0]);
        path([[16, 18], [20, 13], [25, 11]], W);
      }, "#38385c");
      part(() => { ell(34, 11, 9, 2.6, ["#a4acc8", "#ccd4e8", "#eef2fc"]); });
      part(() => { ell(34, 18, 5.4, 4, "#9ca4c0"); ell(34, 18, 3.8, 2.6, on ? ["#14943c", "#2cd45c", "#8cff9c"] : ["#24443c", "#38645c", "#5c8c80"]); px(32, 17, on ? W : "#a4c4bc"); });
      if (on && f % 8 < 5) for (const [x, y] of [[26, 18], [27, 14], [42, 18], [41, 14]]) glint(x, y, "#6cf48c");
      rect(44, 20, 4, 2, "#e4483c"); rect(19, 20, 4, 2, "#8c94b4");
    });
    off(shake, -loose, () => {
      const inn = Math.round(grip * 3);
      for (const s of [-1, 1]) part(() => {
        const x = 34 + s * (23 - inn);
        cap(34 + s * 20, 27, x, 29, 2, 2, STEEL);
        cap(x, 29, x, 33, 1.8, 1.6, STEEL);
        cap(x, 33, x - s * 3, 34, 1.4, 1, STEEL);
      });
      for (let k = 0; k < 3; k++) {
        const a = spin * Math.PI * 4 + k * Math.PI * 2 / 3 + 0.5;
        if (Math.sin(a) < -0.1) continue;
        const x = 34 + Math.cos(a) * (17 - inn);
        part(() => { cap(x, 28, x, 33, 1.6, 1.4, STEEL); rect(x - 1, 33, 3, 2, STEEL[1]); });
      }
    });
    if (f >= 14 && f < 34) {
      const x = 10 + (f - 14) * 0.6;
      for (let k = 0; k < 8; k++) glint(x + k * 1.3, 40 + Math.sin(k / 7 * Math.PI) * 3, "#ffc41c");
      const h = x + 10;
      glint(h - 1, 39, "#ffc41c"); glint(h - 2, 38, "#ffc41c"); glint(h - 2, 41, "#ffc41c"); glint(h - 3, 42, "#ffc41c");
    }
    if (f >= 28 && f < 36) for (const s of [-1, 1]) { const d = (f - 28) * 0.6; glint(34 + s * (22 + d), 37, "#ffffff"); glint(34 + s * (22 + d), 39 + d * 0.5, "#ffe66d"); }
    twinkle(f, 28, 12, 33);
    twinkle(f, 2, 24, 13, BODY[1]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return electric_jar_opener_dome_16bit;
},
function(){
const brass_proportional_divider_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const BRASS = ["#5c3408", "#946014", "#c89428", "#ecc44c", "#ffe890", "#fffcd8"];
  const STEEL = ["#484c6c", "#7880a0", "#aab4cc", "#dce4f0", "#ffffff"];
  function scene(f, t) {
    const half = 0.4 + 0.12 * Math.sin(t);
    const tilt = 0.16;
    const cx = 34, cy = 35;
    const tips = [];
    function leg(ang, lit) {
      const ux = Math.sin(ang), uy = -Math.cos(ang), nx = -uy, ny = ux;
      const P = (r, s) => [cx + ux * r + nx * s, cy + uy * r + ny * s];
      const top = 30.5, bot = -26;
      part(() => {
        for (const [a, b] of [[top - 12, top], [bot + 10, bot]]) {
          poly([P(a, -2), P(a + (b - a) * 0.4, -1.5), P(b, 0), P(a + (b - a) * 0.4, 1.5), P(a, 2)], [STEEL[1], STEEL[2], STEEL[3]]);
          seg(...P(a, -0.5), ...P(b - Math.sign(b) * 2, 0), STEEL[4]);
        }
      });
      part(() => {
        poly([P(top - 11, -1.8), P(top - 14, -2.6), P(2, -3), P(bot + 9, -2), P(bot + 9, 2), P(2, 3), P(top - 14, 2.6), P(top - 11, 1.8)], lit ? [BRASS[2], BRASS[3], BRASS[3]] : [BRASS[1], BRASS[2], BRASS[2]]);
        seg(...P(bot + 10, -1.5), ...P(top - 14, -2), BRASS[4]);
        seg(...P(bot + 10, 1.5), ...P(top - 14, 2), BRASS[0]);
        cap(...P(-9, 0), ...P(14, 0), 0.8, 0.8, BRASS[0]);
        for (let r = bot + 12; r < -9; r += 3) seg(...P(r, -1), ...P(r, 1), BRASS[1]);
        seg(...P(top - 13, -2), ...P(top - 13, 2), BRASS[5]);
        seg(...P(bot + 10, -1.5), ...P(bot + 10, 1.5), BRASS[5]);
      }, "#3c2004");
      tips.push(P(top, 0), P(bot, 0));
    }
    leg(tilt - half, false);
    leg(tilt + half, true);
    part(() => {
      area(cx - 6, cy - 6, cx + 6, cy + 6, (x, y) => {
        const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx) - half * 4;
        if (d > (Math.cos(a * 10) > 0 ? 4.8 : 4.1)) return null;
        const l = (-(x - cx) - (y - cy)) / 9;
        return BRASS[Math.max(0, Math.min(5, Math.round(2.6 + l * 2 + (d > 3.3 ? -0.6 : 0.4))))];
      });
    }, "#3c2004");
    part(() => { ell(cx, cy, 2.4, 2.4, STEEL); });
    const s = half * 4 - 0.6;
    seg(cx - Math.cos(s) * 2, cy - Math.sin(s) * 2, cx + Math.cos(s) * 2, cy + Math.sin(s) * 2, STEEL[0]);
    const inward = (p, k) => [p[0] + (cx - p[0]) * k, p[1] + (cy - p[1]) * k];
    [0, 2, 1, 3].forEach((i, n) => {
      const p = inward(tips[i], 0.05);
      twinkle(f, 2 + n * 12, p[0], p[1], BRASS[3]);
    });
    const u = (f % 24) / 24;
    for (const k of [0, 2]) { const p = inward(tips[k], 0.82 - u * 0.6); if (u < 0.8) { glint(p[0], p[1], BRASS[5]); glint(p[0] - 1, p[1], W); } }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return brass_proportional_divider_16bit;
}
]);
