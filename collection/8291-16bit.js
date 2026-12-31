window.pixelBatch("8291-16bit",[
function(){
const fortune_teller_automaton_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const RD = ["#4e0e1a", "#7e1622", "#ae222c", "#d84038", "#f47458"];
  const GD = ["#8a5408", "#d89c20", "#f7cc48", "#fff09a"];
  function scene(f, t) {
    const nod = Math.round((1 - Math.cos(t * 2)) * 1.2);
    const glow = 0.5 - 0.5 * Math.cos(t * 2);
    part(() => poly([[13, 14], [19, 8], [27, 5], [41, 5], [49, 8], [55, 14], [55, 17], [13, 17]], RD.slice(1)), "#2a0810");
    path([[15, 15], [20, 10], [28, 7], [40, 7], [48, 10], [53, 15]], GD[2]);
    part(() => ell(34, 11, 4, 3, ["#1c4cb0", "#3c84e8", "#a8e0ff"]), GD[1]);
    part(() => rect(12, 15, 44, 47, RD[2]), "#2a0810");
    rect(12, 15, 3, 47, RD[3]); rect(52, 15, 4, 47, RD[1]);
    part(() => rect(10, 15, 48, 3, GD[1]), "#3a2008"); rect(11, 15, 46, 1, GD[3]);
    part(() => rect(17, 20, 34, 27, "#241a4a"), GD[2]);
    area(17, 20, 50, 46, (x, y) => (x < 21 + (y < 30 ? 1 : 0) || x > 46 - (y < 30 ? 1 : 0)) ? ((x % 3 === 0) ? "#6a1830" : "#8c2440") : (x - 17 + (y - 20) * 0.6) % 26 < 3 ? "#32286a" : null);
    for (const [x, y] of [[23, 23], [44, 25], [25, 31], [42, 34]]) px(x, y, (f + x) % 16 < 8 ? "#fff6c0" : "#6a5aa8");
    part(() => poly([[25, 46], [27, 36], [31, 34], [37, 34], [41, 36], [43, 46]], ["#2a1458", "#44248a", "#6438b4"]));
    path([[31, 35], [34, 40], [37, 35]], GD[2]);
    off(0, nod, () => {
      part(() => ell(34, 30, 5.5, 5.5, ["#a86444", "#d8946a", "#f4bc90"]));
      for (const x of [31, 36]) { if (nod > 1) rect(x, 30, 2, 1, K); else rect(x, 29, 2, 2, K); }
      rect(31, 28, 2, 1, "#4a2818"); rect(36, 28, 2, 1, "#4a2818");
      part(() => poly([[30, 33], [34, 32], [38, 33], [36, 37], [34, 38], [32, 37]], "#ece8f4"));
      px(34, 33, "#8c2a34");
      part(() => { ell(34, 24.5, 8, 5, ["#40146a", "#6c28a8", "#9a48d0", "#c884f0"]); });
      path([[28, 27], [34, 23], [40, 26]], "#40146a"); path([[29, 24], [34, 21], [38, 22]], "#c884f0");
      part(() => ell(34, 25, 1.8, 1.8, ["#c01828", "#f04048", "#ffb0a0"]), GD[2]);
      part(() => cap(34, 20, 36, 17, 1.2, 0.5, "#fff0b0"));
    });
    const h = Math.round(Math.sin(t * 2) * 2);
    part(() => ell(34, 44, 6, 2, GD), "#3a2008");
    part(() => {
      ell(34, 39, 5.6, 5.6, glow > 0.66 ? ["#2c80d8", "#58c0f8", "#a8ecff", "#ffffff"] : glow > 0.33 ? ["#2058b4", "#3890e0", "#70d0f8", "#d0f8ff"] : ["#183884", "#2860b8", "#48a0e0", "#a8e0ff"]);
    }, "#0e1c50");
    px(32, 37, W); px(31, 38, W);
    if (glow > 0.6) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; dot(Math.round(34 + Math.cos(a) * 8.6), Math.round(39 + Math.sin(a) * 7), "#70d0f8"); }
    part(() => { cap(25, 37, 25 - h * 0.3, 41 + h * 0.5, 2.4, 1.8, ["#44248a", "#6438b4"]); ell(27, 41 + h * 0.6, 2.2, 1.8, ["#d8946a", "#f4bc90"]); });
    part(() => { cap(43, 37, 43 + h * 0.3, 41 - h * 0.5, 2.4, 1.8, ["#44248a", "#6438b4"]); ell(41, 41 - h * 0.6, 2.2, 1.8, ["#d8946a", "#f4bc90"]); });
    seg(19, 23, 24, 21, "#b8b0e8"); seg(19, 27, 21, 25, "#b8b0e8");
    part(() => rect(10, 47, 48, 3, GD[1]), "#3a2008"); rect(11, 47, 46, 1, GD[3]);
    part(() => rect(23, 52, 22, 3, "#24101c"), GD[2]);
    const out = Math.round(Math.max(0, Math.sin(t - 0.6)) * 5);
    part(() => rect(27, 54, 14, 2 + out, "#fff4d4"), "#6a4a28");
    if (out > 2) { rect(33, 55, 2, 2, RD[2]); }
    for (const x of [16, 50]) { part(() => ell(x, 55, 2.4, 2.4, GD), "#3a2008"); }
    part(() => rect(9, 60, 50, 3, RD[1]), "#2a0810"); rect(10, 60, 48, 1, RD[3]);
    const lamp = Math.floor(f / 4) % 2;
    for (let i = 0; i < 6; i++) dot(18 + i * 6 + 1, 17, (i + lamp) % 2 ? "#ffffff" : "#ff9c38");
    twinkle(f, 22, 47, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return fortune_teller_automaton_16bit;
},
function(){
const electric_glove_dryer_twin_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const BLU = ["#153670", "#2258ac", "#3884dc", "#6cbcfa", "#c0ecff"];
  const WH = ["#8c90ac", "#b8bcd4", "#dcdfee", "#f4f5fc", "#ffffff"];
  const GA = ["#7a1424", "#b02434", "#e04448", "#ff7c70"];
  const GB = ["#0c5448", "#14806a", "#28ac88", "#6cdcb4"];
  function glove(x, y, c, dir, sw, trim) {
    part(() => {
      const fx = [-5, -2, 1, 4], fh = [6, 9, 10, 7];
      for (let i = 0; i < 4; i++) {
        const s = Math.round(sw * (i % 2 ? 1 : 0.6));
        rect(x + fx[i] + s, y - fh[i] + 1, 2, 3, c[i < 2 ? 2 : 1]);
        rect(x + fx[i], y - fh[i] + 4, 2, fh[i] - 3, c[i < 2 ? 2 : 1]);
        px(x + fx[i] + s, y - fh[i] + 1, c[3]);
      }
      poly([[x - 5, y], [x + 6, y], [x + 6, y + 8], [x + 4, y + 11], [x - 3, y + 11], [x - 5, y + 8]], c.slice(1));
      cap(x + dir * 4, y + 7, x + dir * 7, y + 2, 1.6, 1.3, c.slice(0, 3));
      rect(x - 3, y + 11, 8, 5, c[1]);
    }, "#241020");
    for (let i = -3; i < 5; i += 2) rect(x + i, y + 12, 1, 4, c[3]);
    rect(x - 5, y + 3, 11, 1, trim); 
    for (let i = -5; i < 6; i += 2) px(x + i, y + 4, trim);
    px(x - 3, y + 1, c[3]); px(x - 3, y + 7, c[3]); px(x + 1, y + 8, c[0]);
  }
  function scene(f, t) {
    const xs = [13, 26, 41, 54], tops = [27, 22, 22, 27];
    for (let i = 0; i < 4; i++) {
      const x = xs[i], y = tops[i];
      const bx = 20 + i * 9;
      part(() => cap(bx, 53, x, y + 24, 2.8, 2.6, BLU), "#0c1c44");
      part(() => cap(x, y + 25, x, y + 16, 2.2, 2.2, BLU), "#0c1c44");
      part(() => rect(x - 3, y + 22, 7, 3, "#3884dc"), "#0c1c44");
      rect(x - 3, y + 22, 7, 1, "#c0ecff");
    }
    for (let i = 0; i < 4; i++) {
      const sw = Math.sin(t * 2 + (i > 1 ? Math.PI : 0) + i * 0.5) * 1.2;
      glove(xs[i], tops[i], i < 2 ? GA : GB, i % 2 ? 1 : -1, sw, i < 2 ? "#fff4d8" : "#ffd844");
    }
    part(() => poly([[11, 51], [57, 51], [61, 57], [61, 62], [7, 62], [7, 57]], WH[3]), "#3a3458");
    rect(11, 52, 46, 1, WH[4]); rect(8, 57, 53, 1, WH[1]); rect(8, 58, 53, 3, WH[2]); rect(9, 61, 51, 1, WH[1]);
    part(() => rect(27, 54, 14, 5, "#2a3050"), WH[0]);
    for (let i = 0; i < 5; i++) rect(29 + i * 2, 55, 1, 3, i <= Math.floor(f / 4) % 5 ? "#ffa838" : "#5a5470");
    part(() => ell(14, 56, 2.4, 2.4, ["#1c7040", "#38c070", "#b0ffc8"]), WH[0]);
    part(() => ell(53, 56, 2.4, 2.4, WH), WH[0]);
    for (let i = 0; i < 4; i++) {
      const x = xs[i], top = tops[i] - 11;
      for (let k = 0; k < 8; k++) {
        if ((k - f / 2 + i * 3 + 480) % 8 >= 5) continue;
        const sx = x + Math.sin(k * 0.6 - t * 3 + i) * 1.8, y = top - k;
        dot(sx, y, "#ff9c48"); dot(sx + 1, y, "#ffd8a0");
      }
    }
    twinkle(f, 11, 24, 52);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return electric_glove_dryer_twin_16bit;
},
function(){
const brass_desk_calendar_flip_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const WD = ["#2e140c", "#4e2414", "#72381c", "#985428", "#bc7838"];
  const BRA = ["#6e4208", "#a86c10", "#d89c20", "#f7cc48", "#fff09a"];
  const REDC = ["#8a141c", "#c42830", "#e84844", "#ff8070"];
  const WHC = ["#b8b4c8", "#dcd8e4", "#f8f6f4", "#ffffff"];
  function card(y0, y1, c, mark) {
    if (Math.abs(y1 - y0) < 2) return;
    const top = Math.min(y0, y1), bot = Math.max(y0, y1), h = bot - top;
    part(() => poly([[16, top], [52, top], [52, bot], [16, bot]], c[2]), "#3a1c28");
    rect(16, bot - 1, 37, 2, c[1]); rect(51, top, 2, h, c[1]); rect(17, top, 1, h, c[3]);
    if (h > 16) {
      const cy = top + Math.round(h * 0.55), r = Math.min(8, h * 0.3);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; seg(34 + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), 34 + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), mark[1]); }
      ell(34, cy, r - 2.6, r - 2.6, mark[0]);
      px(32, cy - 2, "#ffffff");
      for (let x = 21; x <= 47; x += 4) rect(x, bot - 4, 2, 1, mark[1]);
    }
  }
  function scene(f, t) {
    const half = f < 24 ? 0 : 1;
    const k = f % 24;
    const p = k < 6 ? 0 : k < 20 ? (k - 6) / 14 : 1;
    const e = p * p * (3 - 2 * p);
    const cur = half ? WHC : REDC, nxt = half ? REDC : WHC;
    const mk = c => c === REDC ? ["#fff4d8", "#ffd0b0"] : ["#d8343c", "#e8a020"];
    const H = 24, hy = 25;
    const ang = e * Math.PI;
    const len = Math.cos(ang) >= 0 ? Math.cos(ang) * H : Math.cos(ang) * 11;
    for (const x of [22, 46]) part(() => cap(x, 52, x, 28, 1.6, 1.6, BRA.slice(0, 3)), "#3a2008");
    if (len < 0 && p < 1) card(hy, hy + len, p > 0 ? [cur[0], cur[0], cur[1], cur[2]] : cur, mk(cur));
    part(() => rect(18, 28, 35, 23, WHC[0]), "#3a1c28");
    part(() => rect(17, 27, 35, 23, nxt[1]), "#3a1c28");
    card(hy, hy + H, nxt, mk(nxt));
    if (len > 0 && p < 1) card(hy, hy + len, cur, mk(cur));
    for (const x of [22, 46]) {
      part(() => {
        area(x - 8, 6, x + 8, 30, (xx, y) => {
          const d = Math.hypot(xx - x, (y - 18) / 1.6);
          if (d > 7.2 || d < 4.4) return null;
          return BRA[xx + y < x + 12 ? 4 : xx + y < x + 18 ? 3 : xx - x > 3 ? 1 : 2];
        });
      }, "#3a2008");
      px(x - 1, 29, "#3a1c28"); px(x, 29, "#3a1c28"); px(x + 1, 29, "#3a1c28");
    }
    part(() => poly([[11, 50], [57, 50], [62, 55], [6, 55]], WD[3]), "#1c0a06");
    rect(12, 51, 44, 1, WD[4]);
    part(() => rect(6, 55, 57, 7, WD[2]), "#1c0a06");
    rect(6, 55, 57, 1, WD[4]); rect(6, 60, 57, 2, WD[1]);
    for (let x = 9; x < 60; x += 11) seg(x, 58, x + 5, 57, WD[1]);
    part(() => rect(26, 56, 16, 4, BRA[2]), "#3a2008"); rect(27, 56, 14, 1, BRA[4]);
    for (const x of [22, 46]) part(() => ell(x, 52, 4, 2, BRA), "#3a2008");
    twinkle(f, 2, 19, 12);
    twinkle(f, 26, 49, 57);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return brass_desk_calendar_flip_16bit;
},
function(){
const curved_diner_banquette_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const VN = ["#5c0a18", "#8c1222", "#bc1e2c", "#e23438", "#ff6a5c"];
  const CR = ["#4a5270", "#8690ac", "#c4cce0", "#f4f7ff"];
  function scene(f, t) {
    const u = x => (x - 34) / 28;
    const q4 = v => v * v * v * v;
    const top = x => 14 + 14 * q4(u(x)) + 2 * u(x) * u(x);
    const mid = x => 31 + 17 * q4(u(x));
    const front = x => Math.min(56, 41 + 15 * q4(u(x) / 0.72));
    const skirt = x => Math.min(60, front(x) + 8);
    const band = (a, b, fn) => part(() => area(6, 4, 62, 63, (x, y) => (y >= Math.round(a(x)) && y <= Math.round(b(x))) ? fn(x, y) : null), "#2a0610");
    const groove = x => {
      const v = Math.asin(Math.max(-1, Math.min(1, u(x) * 0.98)));
      return ((v * 28 / 7.4 + 100.5) % 1);
    };
    band(top, mid, (x, y) => {
      const q = groove(x);
      let k = q < 0.13 ? 0 : q < 0.3 ? 2 : q < 0.55 ? 3 : q < 0.8 ? 2 : 1;
      if (y > mid(x) - 4) k = Math.max(0, k - 1);
      if (y < top(x) + 3 && q >= 0.2 && q < 0.6) k = 4;
      return VN[k];
    });
    const map = {}; map[VN[1]] = VN[2]; map[VN[2]] = VN[3]; map[VN[3]] = VN[4]; map[VN[4]] = "#ffd4c8";
    const pos = ((f * 2.4) % 116) - 10;
    shine(pos, 5, 0.8, map);
    shine(pos + 9, 2, 0.8, map);
    band(x => top(x) - 4, top, (x, y) => y < top(x) - 2.4 ? "#ffffff" : y < top(x) - 1 ? "#f4e8d8" : "#c8b4a8");
    band(mid, front, (x, y) => {
      if (y - mid(x) < 2) return VN[0];
      if (y > front(x) - 2) return "#ffb0a0";
      const q = groove(x);
      return q < 0.1 ? VN[3] : VN[4];
    });
    band(front, skirt, (x, y) => {
      const d = y - front(x);
      if (d < 1.5) return "#f4e8d8";
      const q = groove(x);
      return q < 0.12 ? VN[0] : q < 0.4 ? VN[2] : VN[1];
    });
    band(skirt, x => skirt(x) + 2.6, (x, y) => y < skirt(x) + 1 ? CR[3] : (x + Math.floor(f / 2)) % 16 < 3 ? CR[3] : y > skirt(x) + 1.6 ? CR[1] : CR[2]);
    for (const x of [6, 56]) {
      part(() => ell(x + 3, 30, 3.4, 2.8, ["#c8b4a8", "#f4e8d8", "#ffffff"]), "#2a0610");
      part(() => poly([[x, 31], [x + 6, 31], [x + 6, 60], [x, 60]], VN.slice(1)), "#2a0610");
      seg(x + 1, 33, x + 1, 57, VN[4]);
      part(() => rect(x, 60, 7, 2, CR[2]), "#20243c");
    }
    twinkle(f, 8, 24, 18);
    twinkle(f, 24, 46, 37);
    twinkle(f, 40, 59, 34);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return curved_diner_banquette_16bit;
},
function(){
const electronic_drum_octapad_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const RUB = ["#101018", "#1e1e2a", "#2e2e40", "#46465c", "#6a6a84"];
  const BLUE = ["#102c80", "#1c54c0", "#2c8cf0", "#70d0ff", "#e0faff"];
  function scene(f, t) {
    const p = f % 24;
    const hit = p < 3 ? 3 - p : 0;
    const flash = p < 4 ? 2 : p < 8 ? 1 : 0;
    const cy = 31 + (p === 0 ? 2 : p === 1 ? 1 : p === 3 ? -1 : 0);
    const oct = (rx, ry, y) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [34 + Math.cos((i + 0.5) * TAU / 8) * rx * 1.08, y + Math.sin((i + 0.5) * TAU / 8) * ry * 1.08]);
    part(() => {
      for (let d = 9; d >= 0; d--) poly(oct(25.5, 21, cy + d), d > 6 ? RUB[0] : RUB[1]);
      const o = oct(25.5, 21, cy);
      for (const i of [0, 1, 2, 3]) seg(o[i][0], o[i][1] + 1, o[i][0], o[i][1] + 8, RUB[3]);
    }, "#06060c");
    part(() => poly(oct(25.5, 21, cy), BLUE[1 + flash]), "#08102c");
    path(oct(25, 20.5, cy).slice(3, 7), BLUE[3 + (flash ? 1 : 0)]);
    part(() => poly(oct(20.5, 16.5, cy), RUB[2]), "#08102c");
    path(oct(19.5, 15.5, cy).slice(3, 7), RUB[4]);
    const sy = cy + (hit ? 1 : 0), k = 1 - hit * 0.07;
    part(() => poly(oct(17 * k, 13 * k, sy), hit ? [RUB[0], RUB[1], RUB[2]] : [RUB[1], RUB[2], RUB[3]]), "#101018");
    if (hit) path(oct(16 * k, 12 * k, sy).slice(0, 4), RUB[4]);
    else path(oct(16, 12, sy).slice(3, 7), RUB[4]);
    for (let y = -8; y <= 8; y += 4) for (let x = -12; x <= 12; x += 4) if (x * x / 169 + y * y / 80 < 1) px(34 + x + (y % 8 ? 2 : 0), sy + y, RUB[hit ? 2 : 4]);
    if (p < 12) {
      const r = 3 + p * 1.25;
      for (let i = 0; i < 48; i++) {
        if (p > 7 && i % 2) continue;
        const a = i * TAU / 48;
        px(34 + Math.cos(a) * r, sy + Math.sin(a) * r * 0.76, p < 4 ? "#e0faff" : p < 8 ? "#70d0ff" : "#2c8cf0");
      }
    }
    if (p < 5) {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + 0.39;
        for (let j = 0; j < 3 - (p >> 1); j++) dot(Math.round(34 + Math.cos(a) * (28 + p * 0.5 + j)), Math.round(cy + Math.sin(a) * (23 + p * 0.5 + j)), j ? "#2c8cf0" : "#70d0ff");
      }
    }
    const on = Math.floor(f / 6) % 2 === 0;
    part(() => ell(50, cy + 14, 2.6, 2.6, on ? ["#c01828", "#ff4850", "#ffd0c8"] : ["#4a0c14", "#80141c", "#b83038"]), "#06060c");
    rect(27, cy + 27, 5, 2, RUB[4]); rect(35, cy + 27, 7, 2, "#0a0a12");
    for (let i = 0; i < 4; i++) px(14 + i * 3, cy + 20 + i, i <= (f >> 2) % 4 ? "#60f090" : "#205838");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return electronic_drum_octapad_16bit;
},
function(){
const avalanche_beacon_check_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const YE = ["#8a5c04", "#d09408", "#ffc818", "#ffea70"];
  const BK = ["#0e0e16", "#22222e", "#3a3a4c", "#5c5c74"];
  const SNOW = ["#8ea4cc", "#bcd0ec", "#e4eefc", "#ffffff"];
  function scene(f, t) {
    const p = f % 24;
    const lit = p >= 14 && p < 22;
    const sway = Math.round(Math.sin(t * 2));
    for (const [y, w, ytop] of [[50, 9, 40], [42, 7.5, 32], [34, 6, 24]]) {
      part(() => poly([[53 + (y < 40 ? sway : 0), ytop], [53 + w, y], [53 - w, y]], ["#143c34", "#1e5c48", "#2c8060"]), "#0a2420");
      seg(53 - w + 2, y - 1, 52, ytop + 3, SNOW[2]); seg(53 - w + 2, y - 2, 52 + (y < 40 ? sway : 0), ytop + 2, SNOW[3]);
    }
    part(() => rect(51, 50, 4, 6, "#5c3418"), "#2a1408");
    part(() => rect(27, 24, 9, 33, YE[2]), "#1c1408");
    for (let y = 24; y < 57; y++) for (let x = 27; x < 36; x++) {
      const s = Math.floor((y + (x - 27)) / 5) % 2;
      const k = x < 29 ? 3 : x < 33 ? 2 : 1;
      px(x, y, s ? BK[k] : YE[k]);
    }
    part(() => poly([[20, 9], [23, 6], [40, 6], [43, 9], [43, 26], [40, 29], [23, 29], [20, 26]], BK.slice(1)), "#06060c");
    rect(22, 8, 19, 2, YE[2]); rect(22, 26, 19, 2, YE[1]);
    for (const [x, y] of [[22, 11], [41, 11], [22, 24], [41, 24]]) px(x, y, "#a0a0b8");
    part(() => ell(31.5, 17.5, 7.5, 7.5, ["#4c5468", "#8c94ac", "#d0d8e8"]), "#06060c");
    part(() => ell(31.5, 17.5, 5.5, 5.5, lit ? ["#18a040", "#38e060", "#a8ff90", "#f0ffe0"] : ["#08381c", "#106030", "#1c8844", "#48b868"]), "#062810");
    px(29, 15, lit ? W : "#90d8a0"); px(30, 14, lit ? W : "#90d8a0");
    if (lit) for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 + (p - 14) * 0.15;
      const r = 9 + (p % 4 < 2 ? 1 : 0);
      dot(Math.round(31.5 + Math.cos(a) * r), Math.round(17.5 + Math.sin(a) * r), "#90ff70");
    }
    part(() => { cap(31, 6, 31, 6, 1.6, 1.6, BK.slice(1)); });
    for (let i = 0; i < 3; i++) {
      const q = ((p + i * 6) % 18) / 18;
      const r = 18 - q * 12;
      const cx = 22, cy = 39;
      part(() => {
        area(cx - r - 1, cy - r, cx, cy + r, (x, y) => {
          const d = Math.hypot(x - cx, y - cy);
          return d <= r && d > r - 2 && Math.abs(y - cy) < (cx - x) * 1.15 ? (d > r - 1 ? "#2878e8" : "#80d8ff") : null;
        });
      }, "#0c2c70");
    }
    part(() => { ell(31, 56, 17, 5, SNOW); ell(17, 57, 11, 4, SNOW); ell(49, 56, 13, 5, SNOW); }, "#3c5080");
    for (const [x, y] of [[14, 57], [26, 55], [39, 58], [52, 56]]) { rect(x, y, 3, 1, SNOW[3]); px(x + 1, y + 2, SNOW[0]); }
    for (let i = 0; i < 9; i++) {
      const q = ((f + i * 16) % 48) / 48;
      const x = Math.round(8 + (i * 17) % 52 + Math.sin(q * TAU + i) * 2), y = Math.round(6 + ((i * 13) % 10) + q * 40);
      dot(x, y, "#ffffff"); dot(x + 1, y, "#9cc0ec"); dot(x, y + 1, "#9cc0ec");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return avalanche_beacon_check_16bit;
},
function(){
const barlow_copper_wheel_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const CU = ["#6a2410", "#a0401c", "#d0662c", "#f09450", "#ffc890"];
  const MR = ["#6c0c18", "#a81824", "#dc3038", "#ff7068"];
  const MB = ["#10246c", "#1c40a8", "#3068dc", "#70a4ff"];
  const AG = ["#4a5270", "#8690ac", "#c4cce0", "#f4f7ff"];
  const BS = ["#6e4208", "#a86c10", "#d89c20", "#f7cc48", "#fff09a"];
  function scene(f, t) {
    part(() => poly([[10, 57], [56, 57], [60, 61], [60, 62], [7, 62], [7, 61]], ["#2e140c", "#4e2414", "#72381c", "#985428"]), "#1c0a06");
    rect(11, 58, 45, 1, "#bc7838");
    part(() => { cap(55, 57, 55, 7, 1.8, 1.8, BS.slice(1)); cap(55, 7, 34, 7, 1.8, 1.8, BS.slice(1)); cap(34, 7, 34, 28, 1.6, 1.6, BS.slice(1)); }, "#3a2008");
    part(() => ell(55, 7, 3, 3, BS), "#3a2008");
    part(() => rect(21, 43, 26, 7, "#38304c"), "#14101c");
    const a = t;
    part(() => {
      area(14, 8, 54, 48, (x, y) => {
        const dx = x - 34, dy = y - 28, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx) - a;
        const w = ((th * 12 / TAU) % 1 + 1) % 1;
        const R = w < 0.55 ? 19 - w * 8 + 1 : 14.6;
        if (d > R) return null;
        const l = (-dx - dy * 1.3) / 24;
        let k = l > 0.45 ? 3 : l > -0.35 ? 2 : 1;
        if (d > 11.5 && d < 13) k = Math.max(0, k - 1);
        if (d < 11 && d > 5 && Math.cos(th * 6) < 0.1) return k > 1 ? CU[0] : "#3c1408";
        return CU[k];
      });
    }, "#2c0c04");
    for (let i = 0; i < 24; i++) { const b = -2.9 + i * 0.07; px(34 + Math.cos(b) * 13.6, 28 + Math.sin(b) * 13.6, CU[4]); }
    part(() => ell(34, 28, 4.5, 4.5, BS), "#2c0c04");
    px(34 + Math.cos(a * 2) * 2, 28 + Math.sin(a * 2) * 2, "#6e4208");
    px(33, 27, W);
    part(() => ell(34, 45, 11.5, 2.8, AG), "#2a3050");
    for (let x = 25; x < 44; x++) px(x, 44 + Math.round(Math.sin(x * 0.8 - t * 4) * 0.6), x % 5 < 2 ? "#ffffff" : "#c4cce0");
    const arm = (x, c, inner) => {
      part(() => poly([[x, 33], [x + 10, 33], [x + 10, 52], [x, 52]], c[2]), "#1c0c20");
      rect(x, 33, 2, 19, c[3]); rect(x + 7, 33, 3, 19, c[1]);
      part(() => rect(x, 30, 10, 6, AG[2]), "#1c0c20");
      rect(x, 30, 10, 1, AG[3]); rect(x + 7, 31, 3, 5, AG[1]); rect(x, 31, 2, 5, AG[3]);
    };
    arm(9, MR); arm(47, MB);
    part(() => poly([[9, 50], [19, 50], [22, 52], [34, 52], [34, 57], [16, 57], [9, 54]], MR[2]), "#1c0c20");
    part(() => poly([[57, 50], [47, 50], [46, 52], [34, 52], [34, 57], [50, 57], [57, 54]], MB[2]), "#1c0c20");
    rect(16, 56, 18, 1, MR[1]); rect(34, 56, 16, 1, MB[1]); rect(21, 53, 13, 1, MR[3]); rect(34, 53, 12, 1, MB[3]);
    part(() => rect(27, 47, 14, 4, "#584c70"), "#14101c");
    rect(28, 47, 12, 1, "#8c80a8");
    const q = f % 8;
    if (q < 5) {
      const s = (f >> 3) % 2 ? 1 : -1;
      star(34 + s, 45, q < 2 ? 2 : 3, "#50b0ff");
      for (const d of [-1, 1]) {
        dot(34 + d * (4 + q), 43 - q, "#a8e4ff"); dot(34 + d * (5 + q), 43 - q - (q % 2), "#2878e8");
        dot(34 + d * (3 + q), 46 - (q >> 1), "#50b0ff");
      }
    }
    twinkle(f, 12, 13, 31);
    twinkle(f, 36, 51, 31);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return barlow_copper_wheel_16bit;
},
function(){
const medical_dermoscope_loupe_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const HB = ["#0c0c14", "#1e1e2c", "#34344a", "#54546e", "#8a8aa8"];
  const MT = ["#4a5270", "#8690ac", "#c4cce0", "#f4f7ff"];
  function scene(f, t) {
    part(() => cap(39, 40, 56, 57, 5.6, 5.6, HB), "#06060c");
    for (let i = 0; i < 4; i++) {
      const x = 45 + i * 3, y = 46 + i * 3;
      seg(x - 3, y + 3, x + 3, y - 3, HB[0]); seg(x - 2, y + 3, x + 3, y - 2, HB[3]);
    }
    part(() => cap(40, 41, 43, 44, 6, 6, MT), "#06060c");
    part(() => ell(51, 49, 2, 2, ["#1860c0", "#38a8ff", "#c0f0ff"]), "#06060c");
    part(() => ell(27, 27, 22, 22, HB), "#06060c");
    part(() => ell(27, 27, 19, 19, "#262638"), HB[3]);
    const head = Math.floor(f / 4) % 12;
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12 - Math.PI / 2;
      const x = Math.round(27 + Math.cos(a) * 16.4), y = Math.round(27 + Math.sin(a) * 16.4);
      const age = (head - i + 12) % 12;
      const c = age === 0 ? ["#ffffff", "#ffffff", "#e0f8ff"] : age < 3 ? ["#c8e8ff", "#f4fdff", "#ffffff"] : age < 6 ? ["#8098c0", "#b0c8e8", "#e0f0ff"] : ["#4c5470", "#6c7894", "#98a4bc"];
      part(() => ell(x, y, 2.3, 2.3, c), "#0c0c18");
      if (age === 0) for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) dot(x + dx, y + dy, "#c8f0ff");
    }
    part(() => ell(27, 27, 13, 13, MT), "#06060c");
    part(() => ell(27, 27, 10.8, 10.8, "#eaa888"), "#3c4868");
    for (let y = 16; y <= 38; y++) for (let x = 16; x <= 38; x++) {
      const d = Math.hypot(x - 27, y - 27);
      if (d > 10.8) continue;
      let c = x + y < 48 ? "#ffd4b8" : x + y < 60 ? "#f4b898" : "#d89070";
      if ((x % 6 === 0 && (y + (x >> 1)) % 5 < 3) || (y % 7 === 0 && (x + (y >> 1)) % 6 < 3)) c = "#c87c64";
      if (d > 9.4) c = "#8cc4e0";
      px(x, y, c);
    }
    const br = Math.round((1 - Math.cos(t * 2)) * 0.5);
    ell(28, 28, 5 + br * 0.6, 4.4 + br * 0.6, "#9a5430", 0.5);
    ell(28, 28, 3.6, 3.2, "#6a3018", 0.5);
    for (const [x, y] of [[27, 27], [29, 29], [30, 27]]) px(x, y, "#3c1408");
    px(26, 29, "#8c4420"); px(29, 26, "#b87048");
    const pos = ((f * 2) % 96) + 6;
    const map = { "#ffd4b8": "#ffffff", "#f4b898": "#ffe4d0", "#d89070": "#f4bc9c", "#c87c64": "#e8a488", "#8cc4e0": "#e0f8ff" };
    shine(pos, 3, 1, map);
    path([[19, 25], [20, 21], [23, 18], [26, 18]], W);
    px(33, 34, W); px(34, 33, W);
    twinkle(f, 20, 13, 13, "#bfe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return medical_dermoscope_loupe_16bit;
},
function(){
const ui_boss_stagger_break_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const IR = ["#1c1c2a", "#343448", "#56566e", "#8c8ca8", "#c8c8e0"];
  const YB = ["#a85c04", "#e09408", "#ffc414", "#ffe44c", "#fffab0"];
  function scene(f, t) {
    const p = f % 16;
    const sh = p < 8 ? [1, -1, 1, -1, 1, -1, 1, 0][p] : 0;
    const vy = p < 6 ? [-1, 1, 0, -1, 1, 0][p] : 0;
    const hot = p < 6;
    off(sh, vy, () => {
      part(() => poly([[7, 34], [12, 25], [15, 27], [17, 23], [22, 26], [46, 26], [51, 23], [53, 27], [56, 25], [61, 34], [56, 43], [53, 41], [51, 45], [46, 42], [22, 42], [17, 45], [15, 41], [12, 43]], IR.slice(1)), "#08080f");
      seg(12, 27, 8, 33, IR[4]); seg(22, 27, 46, 27, IR[4]); seg(22, 41, 46, 41, IR[1]);
      part(() => rect(14, 29, 40, 11, "#3a1c10"), "#08080f");
      rect(15, 30, 38, 1, hot ? "#ffffff" : YB[4]);
      rect(15, 31, 38, 2, YB[3]); rect(15, 33, 38, 3, YB[2]); rect(15, 36, 38, 2, YB[1]); rect(15, 38, 38, 1, YB[0]);
      for (let x = 15; x < 53; x++) for (let y = 31; y < 38; y++) if ((x + y - Math.floor(f / 2) + 96) % 12 < 2) px(x, y, y < 33 ? YB[4] : y < 36 ? YB[3] : YB[2]);
      for (const x of [11, 57]) part(() => poly([[x, 31], [x + 3, 34], [x, 37], [x - 3, 34]], ["#8c1020", "#d82c30", "#ff8468"]), "#08080f");
    });
    const crack = [[36, 17], [31, 26], [37, 29], [30, 35], [36, 37], [31, 50]];
    off(sh, vy, () => {
      for (let i = 1; i < crack.length; i++) {
        const [x0, y0] = crack[i - 1], [x1, y1] = crack[i];
        for (let d = -2; d <= 2; d++) seg(x0 + d, y0, x1 + d, y1, Math.abs(d) === 2 ? "#4a1808" : Math.abs(d) === 1 ? (hot ? "#fffab0" : "#ff9c20") : W);
      }
      seg(31, 26, 25, 30, W); seg(25, 30, 22, 30, "#fffab0"); seg(37, 29, 43, 33, W); seg(43, 33, 47, 32, "#fffab0"); seg(30, 35, 26, 39, "#fffab0"); seg(36, 37, 41, 39, "#fffab0");
    });
    const r = p < 8 ? [6, 9, 8, 7, 5, 4, 3, 2][p] : 2 + (p % 4 < 2 ? 1 : 0);
    star(34 + sh, 33 + vy, r, "#ffd030");
    if (p < 8) for (let i = 1; i <= (r >> 1); i++) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) dot(34 + sh + a * i, 33 + vy + b * i, i < 2 ? W : "#fff06c");
    for (let i = 0; i < 8; i++) {
      const q = ((f + i * 2) % 16) / 16;
      const dir = i % 2 ? 1 : -1, up = i % 4 < 2 ? -1 : 1;
      const x = Math.round(34 + dir * (6 + q * (11 + i * 1.4))), y = Math.round(34 + up * (8 + q * (8 + (i % 3) * 3)));
      part(() => {
        if (i % 3 === 0) poly([[x, y - 2], [x + 3, y], [x, y + 2]], YB[3]);
        else rect(x, y, q < 0.6 ? 2 : 1, q < 0.6 ? 2 : 1, i % 2 ? YB[2] : "#ffffff");
      }, "#4a1808");
    }
    twinkle(f, 10, 16, 16);
    twinkle(f, 26, 52, 51);
    twinkle(f, 40, 50, 17);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return ui_boss_stagger_break_16bit;
},
function(){
const vintage_milk_rail_car_16bit = (() => {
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
      const t = (x - a) / (c - a || 1) * 0.5 + (y - b) / (d - b || 1) * 0.5;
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
  function shine(pos, w, k, map) {
    for (let i = 0; i < S * S; i++) {
      const c = g[i];
      if (!c || !map[c]) continue;
      const d = (i % S) + ((i / S) | 0) * k - pos;
      if (d >= 0 && d < w) g[i] = map[c];
    }
  }
  function dot(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : W;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function flush(edge) {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = edge;
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    }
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
  const TAU = Math.PI * 2;
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }

  const SV = ["#465070", "#707c9c", "#a4b0cc", "#d4def0", "#ffffff"];
  const WW = ["#8c8ca8", "#bcbcd0", "#e8e6ee", "#ffffff"];
  const IRN = ["#14141e", "#2a2a3a", "#46465c", "#74748e"];
  function tank(x) {
    part(() => {
      area(x, 17, x + 26, 40, (xx, y) => {
        const dx = xx < x + 5 ? (x + 5 - xx) / 5.4 : xx > x + 21 ? (xx - x - 21) / 5.4 : 0;
        const v = (y - 28.5) / 11.5;
        if (dx * dx + v * v > 1.04) return null;
        let c = v < -0.72 ? SV[2] : v < -0.45 ? SV[4] : v < -0.12 ? SV[3] : v < 0.25 ? SV[2] : v < 0.42 ? SV[0] : v < 0.7 ? SV[1] : SV[2];
        if (xx > x + 22) c = SV[Math.max(0, SV.indexOf(c) - 1)];
        return c;
      });
    }, "#1c2038");
    for (const bx of [x + 6, x + 19]) {
      rect(bx, 18, 2, 22, "#8a5408"); rect(bx, 19, 1, 5, "#fff09a"); rect(bx, 24, 1, 10, "#f7cc48"); rect(bx, 34, 1, 5, "#d89c20");
    }
    part(() => { rect(x + 10, 13, 8, 4, SV[2]); rect(x + 9, 12, 10, 2, SV[3]); }, "#1c2038");
    rect(x + 10, 12, 7, 1, SV[4]);
    part(() => rect(x + 12, 10, 4, 2, "#d89c20"), "#3a2008");
  }
  function rwheel(x, t) {
    part(() => ell(x, 52, 6.4, 6.4, IRN), "#06060c");
    ell(x, 52, 4.8, 4.8, "#8690ac");
    ell(x, 52, 3.6, 3.6, "#1c1c2a");
    for (let k = 0; k < 4; k++) {
      const a = t + k * TAU / 4;
      seg(x, 52, x + Math.cos(a) * 4, 52 + Math.sin(a) * 4, "#c4cce0");
    }
    ell(x, 52, 1.6, 1.6, "#d82c30");
    px(x - 1, 51, "#ffb0a0");
  }
  function scene(f, t) {
    const b = f % 12 < 6 ? 0 : 1;
    off(0, b, () => {
      tank(7); tank(34);
      for (const x of [11, 26, 38, 53]) part(() => poly([[x, 38], [x + 3, 38], [x + 5, 43], [x - 2, 43]], WW.slice(0, 3)), "#3a3458");
      part(() => rect(8, 42, 53, 6, WW[2]), "#3a3458");
      rect(8, 42, 53, 1, WW[3]); rect(8, 46, 53, 2, WW[1]);
      for (let x = 11; x < 58; x += 6) { px(x, 44, "#5c5c78"); seg(x + 3, 43, x + 3, 45, WW[1]); }
      part(() => { rect(6, 43, 2, 3, IRN[2]); rect(61, 43, 2, 3, IRN[2]); }, "#06060c");
    });
    for (const x of [14, 27, 41, 54]) rwheel(x, t * 2);
    part(() => rect(15, 49, 10, 2, IRN[2]), "#06060c");
    part(() => rect(43, 49, 10, 2, IRN[2]), "#06060c");
    part(() => rect(7, 59, 55, 2, SV[2]), "#1c2038");
    rect(7, 59, 55, 1, SV[3]);
    for (let x = 19 - (f % 12); x < 58; x += 12) part(() => rect(x, 61, 5, 3, "#72381c"), "#1c0a06");
    const s = ((f * 2.5) % 120) - 20;
    const map = {}; map[SV[1]] = SV[3]; map[SV[2]] = SV[4]; map[SV[3]] = SV[4]; map[SV[0]] = SV[2];
    shine(s, 4, 0.6, map);
    shine(s + 7, 2, 0.6, map);
    twinkle(f, 6, 17, 22, "#bfe4ff");
    twinkle(f, 30, 46, 22, "#bfe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return vintage_milk_rail_car_16bit;
}
]);
