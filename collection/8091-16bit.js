window.pixelBatch("8091-16bit",[
function(){
const iron_forge_tuyere_nozzle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const CAST = ["#100e16", "#23202c", "#3a3846", "#585668", "#8a88a2"];
  const BRICK = ["#4c1c14", "#762c1c", "#a44428", "#c86438"];
  function coal(x, y, r, i, f) {
    const p = Math.sin(f * Math.PI / 12 + i * 2.3);
    part(() => {
      poly([[x - r, y], [x - r * 0.5, y - r * 0.8], [x + r * 0.4, y - r], [x + r, y - r * 0.2], [x + r * 0.7, y + r * 0.6], [x - r * 0.6, y + r * 0.6]], ["#160c10", "#2a1618", "#48242a"]);
      path([[x - r + 1, y], [x - 1, y - 1], [x + 1, y + 1], [x + r - 1, y - 1]], p > 0.3 ? "#ffa020" : "#e8381c");
      path([[x - 1, y - 1], [x, y - r + 2]], p > -0.3 ? "#ff6418" : "#a81810");
      if (p > 0.6) { px(x - 1, y - 1, "#fff088"); px(x, y - 1, "#ffd040"); }
    }, p > 0 ? "#6c1008" : "#1c0608");
  }
  function scene(f) {
    part(() => {
      cap(17, 33, 14, 55, 2.2, 2.2, CAST);
      ell(14, 58, 7, 2.5, CAST);
    }, "#06050a");
    part(() => {
      cap(11, 24, 31, 34, 7.5, 7.5, CAST);
      seg(11, 18, 30, 28, "#b4b2cc");
      for (let i = 0; i < 22; i++) px(12 + (i * 13) % 19, 21 + (i * 13) % 19 * 0.5 + (i * 7) % 11 - 3, i % 3 ? "#1a1822" : "#7a4430");
    }, "#06050a");
    part(() => {
      ell(12, 24.5, 3.5, 10, CAST, 0.46);
      for (const [x, y] of [[16, 17], [12, 18], [8, 31], [11, 32]]) { px(x, y, "#c0c0d8"); px(x + 1, y + 1, "#100e16"); }
      ell(10.5, 24, 1.5, 6, "#0a080e", 0.46);
    }, "#06050a");
    part(() => ell(28, 32.5, 3, 9.8, CAST, 0.46), "#06050a");
    const glow = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    part(() => {
      cap(32, 35, 41, 40, 6, 4.4, CAST);
      cap(36, 37, 41, 40, 5.2, 4.6, ["#5c1410", "#8c2414", glow > 1 ? "#d84818" : "#b83414", "#e86420"]);
    }, "#06050a");
    part(() => {
      ell(42, 40.5, 2.6, 5.2, ["#8c2414", "#d84818", "#ff8c28", "#ffc850"], 0.46);
      ell(42.5, 40.7, 1.3, 3, "#2a0a0c", 0.46);
    }, "#06050a");
    part(() => {
      rect(22, 56, 40, 6, BRICK[2]);
      rect(22, 56, 40, 1, BRICK[3]); rect(22, 60, 40, 2, BRICK[1]);
      for (let x = 29; x < 62; x += 10) seg(x, 56, x, 61, BRICK[0]);
      rect(22, 59, 40, 1, BRICK[0]);
    }, "#200804");
    under(44, 55, 16, 5, "#7c1c10");
    [[29, 54, 5], [39, 55, 6], [55, 54, 5.5], [48, 52, 7], [34, 57, 4], [45, 57, 4.5], [55, 49, 4], [58, 56, 3]].forEach((c, i) => coal(c[0], c[1], c[2], i, f));
    for (const [x, i] of [[43, 0], [51, 1], [58, 2]]) {
      const h = 4 + Math.round(3 * Math.abs(Math.sin(f * Math.PI / 8 + i * 1.4)));
      part(() => {
        poly([[x - 3, 50], [x, 50 - h], [x + 1, 46], [x + 3, 50 - h * 0.6], [x + 3, 50]], "#f04818");
        poly([[x - 1, 50], [x, 51 - h * 0.7], [x + 2, 50]], "#ffb028");
      }, "#7c1408");
    }
    for (let k = 0; k < 3; k++) {
      const p = ((f * 2 + k * 8) % 24) / 24;
      for (let i = 0; i < 14; i++) {
        const s = p * 0.7 + i / 28;
        if (s > 1) break;
        const x = 44 + 16 * s, y = 39 + (k - 1) * (3 + 8 * s) + 3 * s * s;
        const c = i > 8 ? W : i > 3 ? "#8ce4ff" : "#2c94e8";
        dot(x, y, c); dot(x, y + 1, i > 3 ? "#38a4f0" : "#1c60b8"); if (i > 5) dot(x, y - 1, "#c8f4ff");
      }
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f * 2 + i * 16 + i % 3 * 5) % 48) / 48;
      const x = 49 + (i % 5 - 2) * 2 + (i % 3 - 1) * 7 * p, y = 46 - 34 * p + 8 * p * p;
      const c = p < 0.35 ? "#fff088" : p < 0.65 ? "#ffa424" : "#e83c1c";
      dot(x, y, c);
      if (p < 0.6) dot(x, y + 1, "#e8601c");
      if (p > 0.3 && p < 0.45) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return iron_forge_tuyere_nozzle_16bit;
},
function(){
const char_piano_tuner_hammer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const SKIN = ["#c4785c", "#eca480", "#ffcaa4", "#ffe4c8"];
  const HAIR = ["#301814", "#512a1c", "#7a4428", "#a86838"];
  const SHIRT = ["#a4a8cc", "#ccd0e8", "#eef0fc", "#ffffff"];
  const VEST = ["#3c0e24", "#641a32", "#8c2a42", "#b84a58"];
  const TROUSER = ["#1c2038", "#2e3456", "#464e76", "#6a74a0"];
  const METAL = ["#50587c", "#8a94b4", "#c4d0e8", "#ffffff"];
  function scene(f) {
    const vib = f % 2, nod = f % 24 < 12 ? 0 : 1, turn = f % 24 >= 6 && f % 24 < 14 ? 1 : 0;
    part(() => { cap(30, 49, 29, 57, 3.8, 3.2, TROUSER); cap(39, 49, 40, 57, 3.8, 3.2, TROUSER); }, "#0c0e20");
    part(() => { ell(27, 58.8, 5.5, 2.6, HAIR); ell(42, 58.8, 5.5, 2.6, HAIR); px(24, 58, "#e8b080"); px(39, 58, "#e8b080"); }, "#180a08");
    part(() => {
      poly([[26, 34], [43, 34], [46, 51], [23, 51]], SHIRT);
    }, "#3c3058");
    part(() => {
      poly([[25, 35], [31, 35], [34, 44], [35, 44], [38, 35], [44, 35], [45, 50], [37, 49], [34, 52], [31, 49], [24, 50]], VEST);
      seg(31, 36, 34, 43, "#d06870"); seg(38, 36, 35, 43, "#4c1228");
      px(34, 46, "#ffd848"); px(34, 49, "#ffd848");
      seg(27, 45, 30, 45, "#3c0e24"); seg(39, 45, 42, 45, "#3c0e24"); px(40, 44, "#eef0fc");
    }, "#20040f");
    part(() => {
      poly([[29, 34], [33, 36], [33, 38], [29, 40]], ["#1c1c3c", "#2c2c58", "#48487c"]);
      poly([[40, 34], [36, 36], [36, 38], [40, 40]], ["#1c1c3c", "#2c2c58", "#48487c"]);
      rect(33, 36, 4, 3, "#383870"); px(30, 36, "#8080c0");
    }, "#0c0820");
    part(() => { cap(27, 37, 18, 43, 3.6, 3, SHIRT); cap(18, 43, 14, 35, 3, 2.6, SHIRT); }, "#3c3058");
    part(() => {
      ell(20, 26 + nod, 3, 3.5, SKIN);
      ell(48, 26 + nod, 3, 3.5, SKIN);
    });
    part(() => ell(34, 23 + nod, 13.5, 12, SKIN));
    part(() => {
      ell(34, 19 + nod, 15, 11, HAIR, 0, (x, y) => y < 17 + nod + (x < 26 ? 8 : x > 43 ? 8 : x < 33 ? 2 : 0));
      poly([[22, 15 + nod], [38, 11 + nod], [46, 20 + nod], [38, 18 + nod], [33, 17 + nod], [27, 21 + nod]], HAIR);
      seg(25, 14 + nod, 33, 10 + nod, "#d09058"); seg(36, 11 + nod, 42, 14 + nod, "#a86838");
      path([[38, 9 + nod], [40, 12 + nod], [38, 16 + nod]], "#301814");
    }, "#180a08");
    seg(25, 21 + nod, 30, 22 + nod, HAIR[0]); seg(39, 22 + nod, 44, 21 + nod, HAIR[0]);
    rect(27, 25 + nod, 2, 3, K); px(27, 25 + nod, W);
    path([[39, 27 + nod], [40, 26 + nod], [42, 26 + nod], [43, 27 + nod]], K);
    for (const x of [28, 41]) {
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2;
        px(x + Math.cos(a) * 4.4, 26 + nod + Math.sin(a) * 3.8, "#c8901c");
      }
    }
    seg(32, 25 + nod, 37, 25 + nod, "#c8901c");
    px(30, 24 + nod, W);
    px(35, 29 + nod, SKIN[0]); px(34, 29 + nod, SKIN[0]);
    seg(33, 32 + nod, 36, 32 + nod, "#8c3438");
    px(25, 30 + nod, "#ff8c94"); px(26, 30 + nod, "#ff8c94"); px(43, 30 + nod, "#ff8c94"); px(44, 30 + nod, "#ff8c94");
    part(() => {
      cap(13, 32, 13, 27, 1.2, 1.2, METAL);
      cap(10, 25, 16, 25, 1.4, 1.4, METAL);
      cap(10 - vib * 0.6, 25, 10 - vib, 10, 1.2, 1, METAL);
      cap(16 + vib * 0.6, 25, 16 + vib, 10, 1.2, 1, METAL);
    }, "#1c1c3c");
    part(() => { ell(13.5, 34, 3.6, 3.2, SKIN); seg(12, 33, 16, 33, SKIN[0]); }, "#5c2418");
    part(() => { cap(43, 37, 49, 43, 3.6, 3.2, SHIRT); cap(49, 43, 53, 45, 3.2, 2.6, SHIRT); }, "#3c3058");
    part(() => cap(52, 52, 57, 36, 2.8, 2.2, ["#5a2408", "#8c4010", "#c46820", "#ec9c40"]), "#2a0c02");
    part(() => {
      cap(57, 36, 59 + turn, 26, 1.6, 1.6, METAL);
      cap(59 + turn, 26, 52 + turn, 23, 1.8, 1.6, METAL);
      cap(52 + turn, 23, 51 + turn, 28, 2.4, 2.4, METAL);
      rect(50 + turn, 29, 2, 1, "#20203c");
    }, "#14142c");
    part(() => cap(56, 38, 57, 35, 2.6, 2.6, ["#8a5a14", "#c89428", "#f8d458", "#fff8b0"]), "#2a1602");
    part(() => { ell(54.5, 44.5, 3.6, 3.4, SKIN); seg(53, 43, 56, 43, SKIN[0]); }, "#5c2418");
    const p = f % 12;
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.22, r = 3 + Math.floor(p / 4);
      dot(9 - r * Math.cos(a), 14 + 6 * Math.sin(a), "#58c8f4");
      dot(17 + r * Math.cos(a), 14 + 6 * Math.sin(a), "#58c8f4");
    }
    for (let k = 0; k < 2; k++) {
      const q = ((f + k * 12) % 24) / 24;
      const x = 17 + k * 6 + Math.sin(q * 6) * 2 + q * 4, y = 12 - q * 4;
      const c = k ? "#ffd838" : "#8ce4ff";
      dot(x, y, c); dot(x + 1, y, c); dot(x, y + 1, c); dot(x + 1, y + 1, c);
      dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 2, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return char_piano_tuner_hammer_16bit;
},
function(){
const coconut_shy_carnival_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const COCO = ["#3a1a0c", "#5e3016", "#8a4c22", "#b06c32", "#d8984e"];
  const POLE = ["#2c2c40", "#545670", "#8c92ac", "#c8d0e4", "#ffffff"];
  const BOOTH = ["#5a2a10", "#86441a", "#b46828", "#dc9440", "#f8c468"];
  function coconut(x, y) {
    part(() => {
      ell(x, y, 6.6, 7.2, COCO);
      for (let i = 0; i < 16; i++) {
        const dx = (i * 7) % 11 - 5, dy = (i * 5) % 12 - 6;
        seg(x + dx, y + dy, x + dx + (i % 2 ? 1 : -1), y + dy - 1, i % 3 ? "#d8984e" : "#3a1a0c");
      }
      px(x - 1, y + 1, "#241008"); px(x + 2, y + 1, "#241008"); px(x + 1, y + 4, "#241008");
      path([[x - 2, y - 7], [x - 1, y - 9]], "#b06c32"); px(x + 1, y - 8, "#d8984e");
    }, "#200a02");
  }
  function scene(f) {
    const t = (f + 10) % 48;
    part(() => {
      rect(9, 14, 50, 38, "#a81c30");
      for (let x = 9; x < 59; x++) {
        const k = Math.floor((x - 9) / 5) % 2, fold = (x - 9) % 5;
        const c = k ? (fold === 0 ? "#c4b4c4" : fold === 2 ? "#f4e8e8" : "#dcccd4") : (fold === 0 ? "#6c0c24" : fold === 2 ? "#c42c38" : "#a01c30");
        rect(x, 14, 1, 38, c);
      }
      rect(9, 15, 50, 3, "#58102c");
    });
    part(() => { rect(6, 12, 4, 46, BOOTH[2]); rect(6, 12, 1, 46, BOOTH[4]); rect(9, 12, 1, 46, BOOTH[1]); }, "#2a0e04");
    part(() => { rect(58, 12, 4, 46, BOOTH[1]); rect(58, 12, 1, 46, BOOTH[3]); rect(61, 12, 1, 46, BOOTH[0]); }, "#2a0e04");
    part(() => {
      rect(6, 6, 56, 7, "#e02838");
      for (let x = 6; x < 62; x++) {
        const k = Math.floor((x - 6) / 7) % 2, s = (x - 6) % 7;
        const c = k ? "#fff8f0" : "#e42c38";
        const d = [1, 3, 4, 4, 4, 3, 1][s];
        rect(x, 6, 1, 7 + d, c);
        px(x, 6, k ? "#ffffff" : "#ff7868");
        px(x, 12 + d, k ? "#c8b8cc" : "#900c28");
      }
    }, "#3c0414");
    const since = t - 18;
    const tip = since >= 0 ? [3, 5, 7, 6, 4, 2, -2, -3, -2, 0, 2, 1, 0][since] || 0 : 0;
    for (const x of [20, 34, 48]) {
      part(() => { cap(x, 37, x, 52, 1.8, 1.8, POLE); }, "#14101c");
      part(() => { ell(x, 37, 5, 2.2, POLE); rect(x - 1, 36, 3, 1, "#2c2c40"); }, "#14101c");
    }
    coconut(20, 29);
    coconut(48, 29);
    coconut(34 + tip, 29 + Math.floor(Math.abs(tip) / 3));
    part(() => {
      rect(5, 49, 58, 4, BOOTH[3]); rect(5, 49, 58, 1, BOOTH[4]);
      rect(7, 53, 54, 9, BOOTH[2]);
      for (let x = 16; x < 56; x += 10) seg(x, 53, x, 61, BOOTH[0]);
      rect(7, 53, 54, 2, BOOTH[0]);
      rect(7, 60, 54, 2, "#c4202c"); rect(7, 60, 54, 1, "#ff6858");
    }, "#2a0e04");
    for (const [x, y] of [[45, 47], [51, 47], [48, 43]]) {
      part(() => { ell(x, y, 3, 3, ["#a09cc0", "#d4d0e4", "#ffffff"]); seg(x - 1, y + 1, x + 2, y - 1, "#e04048"); }, "#241c40");
    }
    let bx = null, by = 0;
    if (t >= 4 && t < 18) {
      const u = (t - 4) / 14;
      bx = 8 + 21 * u; by = 51 - 22 * u - Math.sin(u * Math.PI) * 9;
      for (let k = 1; k <= 3; k++) {
        const v = Math.max(0, u - k * 0.09);
        dot(8 + 21 * v, 51 - 22 * v - Math.sin(v * Math.PI) * 9, k < 2 ? "#ffffff" : "#ffe0a0");
      }
    } else if (t >= 18 && t < 30) {
      const u = (t - 18) / 12;
      bx = 28 - 14 * u; by = 29 - 8 * Math.sin(u * Math.PI) + 16 * u * u;
    } else if (t >= 40 || t < 4) { bx = 11; by = 46; }
    if (bx !== null) part(() => { ell(bx, by, 3.6, 3.6, ["#a09cc0", "#d4d0e4", "#f6f4fc", "#ffffff"]); seg(bx - 2, by + 1, bx + 2, by - 1, "#e04048"); }, "#241c40");
    if (since >= 0 && since < 6) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, r = 5 + since * 1.4;
        dot(29 + Math.cos(a) * r, 29 + Math.sin(a) * r, "#fff070");
        dot(29 + Math.cos(a) * (r - 1), 29 + Math.sin(a) * (r - 1), W);
      }
      if (since < 3) star(28, 28, 4);
    }
    twinkle(f, 24, 47, 25);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return coconut_shy_carnival_16bit;
},
function(){
const electric_chestnut_roaster_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const ENAMEL = ["#6e0a1c", "#a81628", "#d82c30", "#f85a44", "#ffaa88"];
  const WIRE = ["#0e0c14", "#22202c", "#3c3a4c", "#5e5c74", "#9492ac"];
  const NUT = ["#3c1406", "#6a280a", "#984212", "#c26420", "#eea048"];
  function nut(x, y, a) {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      ell(x, y, 5, 4.5, NUT, a);
      poly([[x + c * 1 + s * 4, y + s * 1 - c * 4], [x + s * 6.5, y - c * 6.5], [x - c * 1 + s * 4, y - s * 1 - c * 4]], NUT[2]);
      ell(x - s * 2.6, y + c * 2.6, 3.8, 1.7, ["#c89050", "#e8b870", "#ffdc98"], a);
      px(x - 2, y - 2, "#ffd8a0"); px(x - 1, y - 2, "#eea048");
    }, "#200800");
  }
  function scene(f) {
    part(() => { cap(13, 49, 14, 31, 3.5, 3, ENAMEL); cap(55, 49, 54, 31, 3.5, 3, ENAMEL); }, "#30040c");
    part(() => ell(34, 30, 19.5, 19.5, WIRE));
    part(() => ell(34, 30, 16, 16, ["#140c16", "#1e121c", "#2c1a24", "#442420"]), null);
    for (let i = 0; i < 5; i++) {
      const q = Math.PI / 2 + (i - 2) * 0.52 + 0.14 * Math.sin(f * Math.PI / 6 + i * 2);
      const hopf = Math.max(0, Math.sin(f * Math.PI / 12 + i * 1.25)) * 3;
      nut(34 + Math.cos(q) * (10.5 - hopf), 30 + Math.sin(q) * (10.5 - hopf), Math.sin(f * Math.PI / 12 + i * 1.6) * 1.1);
    }
    const hop = (f % 24) / 24;
    nut(26 + 15 * hop, 27 - Math.sin(hop * Math.PI) * 7 + hop * 3, f * Math.PI / 12);
    const a = f * Math.PI / 48;
    const ca = Math.cos(a), sa = Math.sin(a);
    area(17, 13, 51, 47, (x, y) => {
      const dx = x - 34, dy = y - 30;
      if (dx * dx + dy * dy > 262) return null;
      const u = dx * ca + dy * sa, v = dy * ca - dx * sa;
      const m = n => Math.abs(n - Math.round(n / 10) * 10) < 0.6;
      if (m(u) || m(v)) return dx + dy < -6 ? "#9492ac" : "#5e5c74";
      return null;
    });
    for (let i = 0; i < 8; i++) {
      const q = i * Math.PI / 4 + f * Math.PI / 24;
      px(34 + Math.cos(q) * 17.8, 30 + Math.sin(q) * 17.8, "#e8ecfc");
      px(34 + Math.cos(q) * 17.8 + 1, 30 + Math.sin(q) * 17.8 + 1, "#0e0c14");
    }
    for (let i = 0; i < 16; i++) {
      const q = 3.5 + i * 0.07;
      px(34 + Math.cos(q) * 18, 30 + Math.sin(q) * 18, "#c8c8e0");
    }
    part(() => { ell(13, 30, 3.5, 3.5, ["#6c5a20", "#b89838", "#ecd060", "#fff8b8"]); ell(55, 30, 3.5, 3.5, ["#6c5a20", "#b89838", "#ecd060", "#fff8b8"]); });
    part(() => {
      poly([[11, 47], [17, 44], [51, 44], [57, 47], [61, 60], [59, 62], [9, 62], [7, 60]], ENAMEL);
      seg(16, 46, 50, 46, "#ffaa88");
      seg(12, 49, 10, 58, "#ff8c70");
      rect(9, 58, 51, 1, "#6e0a1c"); rect(9, 59, 51, 1, "#f85a44");
    }, "#30040c");
    part(() => {
      ell(34, 53, 5, 4.5, ["#8a86a8", "#c0bcd8", "#e8e6f6", "#ffffff"]);
      seg(34, 53, 34 + Math.round(Math.sin(f * Math.PI / 24) * 2), 50, "#3c1428");
    }, "#30040c");
    part(() => ell(19, 53, 2.2, 2.2, f % 16 < 10 ? "#ffd838" : "#a86c10"), "#30040c");
    px(18, 52, W);
    for (const x of [45, 49, 53]) seg(x, 51, x, 55, "#6e0a1c");
    for (let k = 0; k < 3; k++) {
      const x0 = 24 + k * 10;
      for (let j = 0; j < 8; j++) {
        if ((j - Math.floor(f / 2) + k * 3 + 48) % 8 >= 5) continue;
        const x = x0 + Math.sin(j * 0.7 - f * Math.PI / 12 + k) * 2;
        dot(x, 10 - j, "#f4f0ff"); if (j < 5) dot(x + 1, 10 - j, "#c8c0e0");
      }
    }
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 10) % 24) / 24;
      const x = 34 + (i - 2) * 9 + Math.sin(p * 6 + i) * 2, y = 17 - p * 11;
      dot(x, y, "#ffc838"); dot(x + 1, y, "#e88c18");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_chestnut_roaster_16bit;
},
function(){
const rotary_pattern_stamp_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const PLASTIC = ["#a49cc0", "#c8c2dc", "#e8e6f4", "#fbfaff", "#ffffff"];
  const CHROME = ["#484c6c", "#787e9e", "#aab4d0", "#e0e8fc", "#ffffff"];
  const RUBBER = ["#0e0a14", "#221c2c", "#3a3046", "#584868"];
  const ICONS = [
    [["...p.p...", "..ppppp..", ".pp.p.pp.", "pppyyyppp", ".p.yyy.p.", "pppyyyppp", ".pp.p.pp.", "..ppppp..", "...p.p..."], "#ff84b4"],
    [["....y....", "...yyy...", "...yyy...", "yyyyyyyyy", ".yyyyyyy.", "..yyyyy..", "..yyyyy..", ".yy...yy.", ".y.....y."], "#ffd430"],
    [[".........", ".rr...rr.", "rrrr.rrrr", "rrrrrrrrr", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "...rrr...", "....r...."], "#ff485c"],
    [["...bbb...", "..bbb....", ".bbb.....", "bbbb.....", "bbbb.....", "bbbbb...b", ".bbbbbbbb", "..bbbbbb.", "...bbbb.."], "#5cd0ff"]
  ];
  const INK = { p: "#ff84b4", y: "#ffd430", r: "#ff485c", b: "#5cd0ff" };
  function icon(n, ox, oy, x0, x1) {
    ICONS[n][0].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== "." && ox + i >= x0 && ox + i <= x1) px(ox + i, oy + j, INK[row[i]]);
      }
    });
  }
  function scene(f) {
    const step = Math.floor(f / 12), t = f % 12;
    const roll = t < 9 ? 0 : t - 8;
    const turn = (step + roll / 4) * Math.PI / 4;
    part(() => {
      ell(36, 12, 11, 8, PLASTIC);
      ell(32, 9, 3.5, 1.6, "#ffffff", -0.4);
    }, "#3a2c58");
    part(() => { cap(36, 20, 36, 23, 4.5, 5, PLASTIC); }, "#3a2c58");
    part(() => {
      poly([[23, 23], [49, 23], [52, 27], [52, 30], [20, 30], [20, 27]], PLASTIC);
      seg(23, 24, 48, 24, "#ffffff"); seg(22, 29, 50, 29, "#a49cc0");
    }, "#3a2c58");
    part(() => {
      poly([[22, 31], [50, 31], [54, 36], [54, 57], [50, 62], [22, 62], [18, 57], [18, 36]], RUBBER);
    }, "#05030a");
    rect(25, 34, 22, 15, "#dcd8ec");
    rect(25, 34, 22, 2, "#8c86a8"); rect(25, 34, 2, 15, "#a49cc0");
    for (let y = 36; y < 56; y += 3) {
      const yy = y + roll % 3;
      seg(19, yy, 22, yy, "#6c5a80"); seg(50, yy, 53, yy, "#453854");
    }
    part(() => {
      for (let i = 0; i < 10; i++) {
        const a = turn + i * Math.PI / 5;
        cap(36 + Math.cos(a) * 4, 41.5 + Math.sin(a) * 4, 36 + Math.cos(a) * 6.5, 41.5 + Math.sin(a) * 6.5, 1.4, 1, CHROME);
      }
      ell(36, 41.5, 5, 5, CHROME);
      ell(36, 41.5, 1.6, 1.6, "#32283c");
    }, "#1c1c34");
    rect(26, 50, 20, 11, "#4a3c5a");
    rect(26, 50, 20, 1, "#7c6c90"); rect(26, 60, 20, 1, "#1c1424");
    const slide = [0, 5, 10, 14][roll];
    icon(step, 32 - slide, 51, 26, 45);
    icon((step + 1) % 4, 46 - slide, 51, 26, 45);
    part(() => {
      for (let i = 0; i < 10; i++) {
        const a = turn * 0.8 + i * Math.PI / 5;
        ell(55 + Math.cos(a) * 5.5, 42 + Math.sin(a) * 5.5, 1.5, 1.5, CHROME);
      }
      ell(55, 42, 5.5, 5.5, ["#a81c4c", "#e0386c", "#ff6c98", "#ffb0c8"]);
      const a = turn * 0.8 - Math.PI / 2;
      seg(55, 42, 55 + Math.cos(a) * 4, 42 + Math.sin(a) * 4, W);
      ell(55, 42, 1.2, 1.2, "#ffffff");
    }, "#30061c");
    part(() => {
      poly([[5, 46], [16, 45], [17, 60], [6, 61]], ["#d8d0c0", "#f0eade", "#fffaf0", "#ffffff"]);
    }, "#5c4c48");
    icon((step + (t < 9 ? 0 : 1)) % 4, 7, 49, 6, 16);
    if (t < 4) {
      for (let k = 0; k < 3; k++) {
        const a = -0.6 + k * 0.6;
        dot(55 + Math.cos(a) * 9, 42 + Math.sin(a) * 9, "#f8a818");
        dot(55 + Math.cos(a) * 8, 42 + Math.sin(a) * 8, "#f8a818");
      }
    }
    twinkle(f, 3, 29, 9, "#d8d0ff");
    twinkle(f, 27, 46, 26, "#d8d0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return rotary_pattern_stamp_16bit;
},
function(){
const midcentury_slat_credenza_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const TEAK = ["#4a1e0a", "#723210", "#9c4c18", "#c46c28", "#e89444", "#ffbc70"];
  function door(x) {
    part(() => {
      rect(x, 31, 18, 18, TEAK[2]);
      for (let i = 1; i < 17; i += 3) {
        rect(x + i, 32, 1, 16, TEAK[4]);
        rect(x + i + 1, 32, 1, 16, TEAK[3]);
        rect(x + i + 2, 32, 1, 16, TEAK[0]);
        px(x + i, 32, TEAK[5]);
      }
      rect(x, 31, 18, 1, TEAK[3]);
      rect(x + 1, 38, 1, 5, "#ffe880"); rect(x + 2, 38, 1, 5, "#a87810");
    }, "#2a0c02");
  }
  function scene(f) {
    part(() => {
      cap(20, 49, 19, 56, 1.8, 1.2, TEAK.slice(0, 3));
      cap(48, 49, 49, 56, 1.8, 1.2, TEAK.slice(0, 3));
    }, "#1c0802");
    part(() => {
      cap(12, 49, 9, 59, 2.6, 1.3, TEAK.slice(1, 5));
      cap(55, 49, 58, 59, 2.6, 1.3, TEAK.slice(1, 5));
    }, "#2a0c02");
    part(() => {
      rect(6, 28, 56, 23, TEAK[2]);
      rect(6, 28, 2, 23, TEAK[4]); rect(60, 28, 2, 23, TEAK[1]);
      rect(6, 49, 56, 2, TEAK[1]);
    }, "#2a0c02");
    part(() => {
      poly([[8, 24], [60, 24], [63, 29], [5, 29]], TEAK[4]);
      rect(5, 28, 58, 2, TEAK[3]); seg(9, 24, 59, 24, TEAK[5]);
      seg(12, 26, 27, 26, TEAK[5]); seg(34, 25, 48, 25, TEAK[3]); seg(40, 27, 56, 27, TEAK[3]);
    }, "#2a0c02");
    for (let k = 0; k < 3; k++) {
      const y = 31 + k * 6;
      part(() => {
        rect(9, y, 13, 5, TEAK[3]);
        rect(9, y, 13, 1, TEAK[5]); rect(9, y + 4, 13, 1, TEAK[1]);
        seg(11, y + 2, 19, y + 2, TEAK[2]);
        rect(13, y + 1, 5, 2, "#e8bc40"); rect(13, y + 1, 5, 1, "#fff4a0");
      }, "#2a0c02");
    }
    part(() => {
      rect(24, 31, 36, 18, "#240e0c");
      rect(24, 31, 36, 2, "#120608");
      rect(24, 41, 36, 2, TEAK[1]);
      [["#2c8c8c", 45, 33, 8], ["#e8b840", 47, 34, 7], ["#d84838", 49, 33, 8], ["#e8e0d0", 51, 35, 6]].forEach(b => { rect(b[1], b[2], 2, b[3], b[0]); px(b[1], b[2] + 2, "#fff4d8"); });
      ell(56, 38, 2.6, 3, ["#1c5c70", "#2c8ca0", "#54c0c8", "#a8f0ec"]);
      ell(48, 46, 4, 2.5, ["#94887c", "#c8bcac", "#f0e8da", "#ffffff"]);
      rect(53, 44, 6, 5, "#c4602c"); rect(53, 44, 6, 1, "#f49c58");
    }, "#2a0c02");
    const open = Math.round(12 * Math.max(0, Math.min(1, 1.5 * Math.sin(f * Math.PI / 48) ** 2 * 1.2 - 0.15)));
    door(24);
    door(42 - open);
    part(() => {
      ell(17, 19, 5.5, 5.5, ["#14546c", "#1e7890", "#32a4b0", "#70d4d0", "#c8fcf0"]);
      rect(15, 12, 5, 3, "#32a4b0"); rect(15, 12, 2, 3, "#70d4d0");
      seg(13, 20, 21, 20, "#f4e4c0");
    }, "#06283c");
    const sw = Math.round(Math.sin(f * Math.PI / 24));
    part(() => {
      path([[17, 12], [15, 9], [10, 8]], "#2c6c30"); path([[17, 12], [20, 9], [21, 8]], "#2c6c30");
      ell(10 + sw, 10, 4.5, 3, ["#1c5c2c", "#2c8438", "#4cb044", "#90dc60"], 0.4);
      ell(23 + sw, 9, 4.5, 3, ["#1c5c2c", "#2c8438", "#4cb044", "#90dc60"], -0.6);
      ell(16, 8, 3, 3.5, ["#1c5c2c", "#2c8438", "#4cb044", "#90dc60"], 0.2);
      seg(7 + sw, 9, 13 + sw, 11, "#c4f484"); seg(20 + sw, 10, 25 + sw, 6, "#c4f484");
    }, "#0a2c14");
    part(() => {
      ell(46, 17, 8, 8, TEAK);
      ell(46, 17, 5.5, 5.5, ["#d4c4a4", "#ece0c4", "#fff8e4"]);
      for (const [x, y] of [[46, 13], [50, 17], [46, 21], [42, 17]]) px(x, y, "#723210");
      const a = f * Math.PI / 24 - Math.PI / 2;
      seg(46, 17, 46 + Math.cos(a) * 4, 17 + Math.sin(a) * 4, "#c82c28");
      seg(46, 17, 48, 15, K);
      px(46, 17, K);
    }, "#2a0c02");
    twinkle(f, 14, 58, 25);
    twinkle(f, 34, 15, 17, "#c8fcf0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return midcentury_slat_credenza_16bit;
},
function(){
const handheld_vane_anemometer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const YELLOW = ["#9a5c04", "#d4900a", "#fcc418", "#ffe048", "#fff8ac"];
  const BLACK = ["#0e0c16", "#201e2c", "#363448", "#565470", "#8886a4"];
  function scene(f) {
    part(() => cap(34, 34, 34, 40, 4, 4.5, BLACK), "#05040a");
    part(() => {
      poly([[24, 38], [44, 38], [48, 43], [45, 59], [42, 61], [26, 61], [23, 59], [20, 43]], YELLOW);
      seg(25, 40, 43, 40, "#fff8ac");
      seg(22, 44, 25, 58, "#fff8ac");
    }, "#4a2a02");
    part(() => { cap(22, 46, 24, 57, 1.8, 1.8, BLACK); cap(46, 46, 44, 57, 1.8, 1.8, BLACK); }, "#4a2a02");
    part(() => {
      rect(26, 42, 17, 11, "#201e2c");
      rect(28, 44, 13, 7, "#b8e8a8");
      rect(28, 44, 13, 1, "#7cb478");
    }, "#4a2a02");
    for (let i = 0; i < 5; i++) {
      const h = 1 + Math.round((1 + Math.sin(f * Math.PI / 12 - i * 0.9)) * 2 + i * 0.25);
      rect(29 + i * 2.5, 50 - Math.min(5, h) + 1, 2, Math.min(5, h), "#1c5438");
    }
    px(40, 45, "#e8ffdc"); px(39, 46, "#e8ffdc");
    part(() => { ell(29, 57, 2.4, 2, ["#801020", "#d02c34", "#ff6c5c"]); }, "#3c1804");
    part(() => { ell(39, 57, 2.4, 2, ["#104c8c", "#2484d0", "#6cc4fc"]); }, "#3c1804");
    px(28, 56, "#ffb0a0"); px(38, 56, "#bce8ff");
    for (let k = 0; k < 3; k++) {
      const q = -Math.PI / 2 + k * Math.PI * 2 / 3;
      seg(34, 21, 34 + Math.cos(q) * 13, 21 + Math.sin(q) * 13, "#565470");
    }
    const a = f * Math.PI / 10;
    for (let k = 0; k < 5; k++) {
      const q = a + k * Math.PI * 2 / 5;
      part(() => {
        const c = Math.cos(q), s = Math.sin(q), c1 = Math.cos(q + 0.75), s1 = Math.sin(q + 0.75);
        poly([[34 + c * 3, 21 + s * 3], [34 + Math.cos(q - 0.1) * 11, 21 + Math.sin(q - 0.1) * 11], [34 + Math.cos(q + 0.4) * 11.5, 21 + Math.sin(q + 0.4) * 11.5], [34 + c1 * 8, 21 + s1 * 8], [34 + c1 * 2, 21 + s1 * 2]], BLACK[2]);
        seg(34 + c * 3, 21 + s * 3, 34 + c * 10, 21 + s * 10, BLACK[4]);
      }, "#05040a");
    }
    part(() => { ell(34, 21, 3.8, 3.8, ["#585c7c", "#9ca4c4", "#dce4fc", "#ffffff"]); px(34, 21, "#201e2c"); }, "#05040a");
    part(() => {
      area(17, 4, 51, 38, (x, y) => {
        const dx = x - 34, dy = y - 21, d = Math.hypot(dx, dy);
        if (d > 16.4 || d < 12.6) return null;
        const l = (-0.55 * dx - 0.83 * dy) / d + (d > 14.5 ? 0.25 : -0.25);
        return tone(YELLOW, Math.floor((l + 1.25) / 2.5 * 5));
      });
    }, "#4a2a02");
    for (let i = 0; i < 4; i++) {
      const q = Math.PI / 4 + i * Math.PI / 2;
      px(34 + Math.cos(q) * 14.5, 21 + Math.sin(q) * 14.5, "#201e2c");
    }
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 5; i++) {
        const q = a * 1 + k * Math.PI + i * 0.14 - 0.9;
        dot(34 + Math.cos(q) * 9, 21 + Math.sin(q) * 9, "#8886a4");
      }
    }
    [[11, 0], [21, 20], [30, 9]].forEach(([y, o], k) => {
      const head = ((f * 3 + o * 2) % 72) - 4;
      for (let i = 0; i < 13; i++) {
        const x = head - i;
        if (x < 6 || x > 61) continue;
        const yy = y + Math.sin(x * 0.18 + k * 2) * 1.6;
        dot(x, yy, i < 3 ? "#e4fbff" : i < 8 ? "#64ccfc" : "#2c88dc");
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return handheld_vane_anemometer_16bit;
},
function(){
const street_bike_repair_stand_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const BLUE = ["#0c2464", "#143c9c", "#1e60d4", "#3c90f4", "#a4d0ff"];
  const ZINC = ["#3c4260", "#6a7290", "#9ea8c4", "#d4def2", "#ffffff"];
  const GRIP = ["#0e0a14", "#221c2a", "#3c3448", "#645a74"];
  function chain(x0, y0, x1, y1) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 2.6));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      part(() => {
        if (i % 2) { rect(x, y - 1, 1, 3, "#d4def2"); }
        else { rect(x - 1, y - 1, 2, 2, "#8a94b4"); px(x - 1, y - 1, "#ffffff"); }
      }, "#181c30");
    }
  }
  function scene(f) {
    const s = Math.sin(f * Math.PI / 24) * 0.24, s2 = Math.sin(f * Math.PI / 24 - 1.2) * 0.14;
    part(() => {
      ell(34, 59, 17, 3.4, ZINC);
      for (const x of [21, 27, 41, 47]) { px(x, 59, "#3c4260"); px(x, 58, "#ffffff"); }
    }, "#14182c");
    part(() => {
      cap(34, 15, 34, 57, 4.6, 4.6, BLUE);
      seg(32, 18, 32, 54, "#a4d0ff");
      rect(30, 54, 9, 3, "#143c9c"); rect(30, 54, 9, 1, "#3c90f4");
    }, "#061038");
    part(() => {
      cap(34, 16, 16, 13, 2.8, 2.4, BLUE); cap(16, 13, 10, 9, 2.4, 2.2, BLUE);
      cap(34, 16, 52, 13, 2.8, 2.4, BLUE); cap(52, 13, 58, 9, 2.4, 2.2, BLUE);
    }, "#061038");
    part(() => {
      cap(15, 12.4, 9, 8.4, 2.9, 2.9, GRIP); cap(53, 12.4, 59, 8.4, 2.9, 2.9, GRIP);
      px(11, 8, "#8a80a0"); px(55, 8, "#8a80a0"); px(13, 9, "#645a74"); px(57, 8, "#8a80a0");
    }, "#04020a");
    part(() => { ell(34, 13, 6, 4.5, BLUE); ell(34, 12, 2, 1.5, ZINC); }, "#061038");
    part(() => path([[16, 34], [10, 37], [9, 46], [12, 52], [19, 50], [23, 53], [30, 51]], "#322c40"), "#05030a");
    chain(20, 15, 17, 28);
    part(() => {
      cap(17, 28, 17, 33, 1.2, 1.2, ZINC);
      cap(12, 29, 22, 29, 1.8, 1.8, GRIP);
    }, "#0c0814");
    part(() => {
      cap(17, 36, 17, 52, 3.6, 3.6, ["#701018", "#b41c28", "#e83c38", "#ff7860", "#ffc0a8"]);
      rect(14, 33, 7, 3, "#9ea8c4"); rect(14, 33, 7, 1, "#ffffff");
      rect(14, 51, 7, 2, "#6a7290");
      ell(17, 43, 2.2, 2.2, "#fff8ec"); seg(17, 43, 18, 42, "#c82028");
    }, "#2c040c");
    part(() => { rect(11, 54, 13, 3, "#3c3448"); rect(11, 54, 13, 1, "#8a80a0"); cap(17, 52, 17, 54, 1.4, 1.4, ZINC); }, "#04020a");
    part(() => {
      rect(27, 28, 15, 8, "#454a68"); rect(27, 28, 15, 1, "#d4def2"); rect(27, 35, 15, 1, "#242840");
    }, "#061038");
    [["#ffd838", 29], ["#ff5c50", 33], ["#58dc80", 37]].forEach(([c, x]) => {
      part(() => { rect(x, 24, 2, 6, c); px(x, 24, W); rect(x, 30, 2, 3, "#d4def2"); px(x, 33, "#8a94b4"); }, "#14182c");
    });
    const dx = 46 + Math.sin(s2) * 20, dy = 14 + Math.cos(s2) * 20;
    chain(45, 15, dx, dy);
    part(() => {
      const ux = Math.sin(s2), uy = Math.cos(s2);
      cap(dx, dy + 1, dx + ux * 6, dy + uy * 6 + 1, 2.2, 2.2, ["#a85c04", "#e89410", "#ffc430", "#fff090"]);
      cap(dx + ux * 7, dy + uy * 7 + 1, dx + ux * 14, dy + uy * 14 + 1, 0.9, 0.9, ZINC);
    }, "#2c1402");
    const ux = Math.sin(s), uy = Math.cos(s);
    const wx = 55 + ux * 26, wy = 12 + uy * 26;
    chain(55, 13, wx, wy);
    part(() => {
      const ex = wx + ux * 11, ey = wy + uy * 11;
      ell(wx + ux * 1.5, wy + uy * 1.5, 3, 3, ZINC);
      cap(wx + ux * 3, wy + uy * 3, ex, ey, 2, 2, ZINC);
      const hx = ex + ux * 2, hy = ey + uy * 2;
      ell(hx, hy, 5.5, 5.5, ZINC, 0, (x, y) => !((x - hx) * ux + (y - hy) * uy > -0.5 && Math.abs((x - hx) * uy - (y - hy) * ux) < 2.2));
      px(wx + ux * 1.5, wy + uy * 1.5, "#181224");
      seg(wx + ux * 4, wy + uy * 4, ex - ux * 2, ey - uy * 2, "#ffffff");
    }, "#14182c");
    twinkle(f, 8, 33, 22, "#bfe0ff");
    twinkle(f, 30, Math.round(wx + ux * 11), Math.round(wy + uy * 11), "#d8ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return street_bike_repair_stand_16bit;
},
function(){
const stroboscope_wheel_illusion_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const STAND = ["#20222e", "#3a3e52", "#5c6278", "#8a92aa", "#c4cce0"];
  const LAMP = ["#0e1028", "#1c2044", "#2e3668", "#4a5898", "#8294d0"];
  function scene(f) {
    const t = f % 12, flash = t < 3;
    const a = flash ? 0 : (t - 2) * Math.PI / 5;
    part(() => {
      cap(26, 52, 26, 59, 2.6, 2.6, STAND);
      poly([[15, 58], [37, 58], [39, 62], [13, 62]], STAND);
    }, "#0a0a14");
    part(() => { cap(54, 33, 54, 59, 2.2, 2.2, STAND); poly([[48, 58], [59, 58], [61, 62], [46, 62]], STAND); }, "#0a0a14");
    part(() => ell(26, 33, 21.5, 21.5, STAND), "#0a0a14");
    part(() => {
      area(6, 13, 46, 53, (x, y) => {
        const dx = x - 26, dy = y - 33, d = Math.hypot(dx, dy);
        if (d > 19.2) return null;
        let q = Math.atan2(dy, dx) - a;
        q = ((q % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const outer = d > 11;
        const k = Math.floor(q / (Math.PI / (outer ? 6 : 4))) % 2;
        const edge = q % (Math.PI / (outer ? 6 : 4));
        if (flash) {
          if (Math.abs(d - 11) < 0.6) return "#4cb8f0";
          if (k) return dx - dy > 14 ? "#3858a8" : "#16162c";
          return t === 2 ? "#c4dcf0" : dx - dy > 14 ? "#b4ecff" : "#f4fcff";
        }
        if (Math.abs(d - 11) < 0.6) return "#606078";
        if (edge < 0.2) return "#77748e";
        return k ? (d > 15 ? "#4a465e" : "#54506a") : (d > 15 ? "#a4a0b4" : "#928ea4");
      });
      const mx = 26 + Math.cos(a - 1.3) * 15, my = 33 + Math.sin(a - 1.3) * 15;
      ell(mx, my, 2.6, 2.6, flash ? "#ff3c48" : "#a8404c");
      if (flash) px(mx - 1, my - 1, "#ffb0a8");
      else {
        for (let i = 1; i < 9; i++) px(26 + Math.cos(a - 1.3 - i * 0.09) * 15, 33 + Math.sin(a - 1.3 - i * 0.09) * 15, i < 5 ? "#9c5864" : "#80687c");
      }
    }, "#0a0a14");
    part(() => { ell(26, 33, 3.6, 3.6, ["#5c4a18", "#a88c2c", "#e8cc50", "#fff8b0"]); px(26, 33, "#20222e"); }, "#0a0a14");
    if (flash) {
      for (let i = 0; i < 40; i++) {
        const q = -0.95 + i / 39 * 1.9;
        px(26 + Math.cos(q) * 20.5, 33 + Math.sin(q) * 20.5, t < 2 ? "#7ce4ff" : "#4ca4d8");
      }
    }
    part(() => {
      poly([[49, 16], [58, 16], [62, 20], [62, 32], [58, 35], [49, 35]], LAMP);
      seg(51, 18, 58, 18, "#8294d0");
      for (let x = 55; x < 61; x += 2) seg(x, 22, x, 29, "#0e1028");
      rect(57, 31, 3, 2, flash ? "#70ffb0" : "#2c7c58");
    }, "#04040c");
    part(() => {
      ell(49, 25.5, 3.4, 10, STAND);
      ell(48, 25.5, 2, 7.6, flash ? (t < 2 ? "#a4f4ff" : "#4cc0f4") : "#1c4488");
      if (flash) ell(48, 25, 1, 4, "#ffffff");
      else { px(47, 21, "#5c94d8"); px(47, 22, "#5c94d8"); }
    }, "#04040c");
    if (flash) {
      const len = [6, 9, 5][t];
      for (const [dx, dy] of [[-1, -0.9], [-1, -0.35], [-1, 0.2], [-1, 0.75]]) {
        const n = Math.hypot(dx, dy);
        for (let i = 0; i < len; i++) {
          const x = 45 + dx / n * i, y = 25 + dy * 9 + dy / n * i;
          dot(x, y, i < len / 2 ? "#e8fcff" : "#48c0ff");
          dot(x, y + 1, "#2874e0");
        }
      }
      star(48, 23, t === 1 ? 4 : 2, "#7ce4ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return stroboscope_wheel_illusion_16bit;
},
function(){
const glacial_erratic_boulder_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#fffefd";
  const base = new Array(S * S), layers = [], post = [], low = [], rgb = {};
  let g = base, depth = 0, lo = S * S, hi = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    const i = y * S + x;
    g[i] = c;
    if (i < lo) lo = i;
    if (i > hi) hi = i;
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
  function ell(cx, cy, rx, ry, r, a, clip) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1.04 || (clip && !clip(x, y))) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(Math.max(0, 1 - d));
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
    const prev = g, plo = lo, phi = hi, o = line === undefined ? K : line;
    const t = layers[depth] || (layers[depth] = new Array(S * S));
    t.fill(null); depth++; g = t; lo = S * S; hi = 0;
    fn();
    g = prev; depth--;
    const a = Math.max(S, lo - S), b = Math.min(S * S - S - 1, hi + S);
    if (o) {
      for (let i = a; i <= b; i++) {
        if (!t[i] && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = a; i <= b; i++) if (t[i]) prev[i] = t[i];
    lo = Math.min(plo, lo); hi = Math.max(phi, hi);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push(y * S + x, c);
  }
  function under(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1 && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) low.push(y * S + x, c);
      }
    }
  }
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
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    for (let i = 0; i < low.length; i += 2) if (!out[low[i]]) out[low[i]] = low[i + 1];
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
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

  const GRASS = ["#235c28", "#34802c", "#50a634", "#78c840", "#b0e658"];
  const SOIL = ["#3c2014", "#5c3420", "#825032", "#aa7448"];
  const STONE = ["#565070", "#7a7590", "#9e9aae", "#bfbcca", "#dcdae2", "#f4f2f4"];
  function tuft(x, y, sw, h) {
    part(() => {
      path([[x - 1, y], [x - 3 + sw, y - h + 2]], GRASS[2]);
      path([[x, y], [x + sw, y - h]], GRASS[4]);
      path([[x + 1, y], [x + 3 + sw, y - h + 1]], GRASS[3]);
      rect(x - 1, y, 3, 1, GRASS[2]);
    }, "#123c1c");
  }
  function scene(f) {
    part(() => poly([[6, 46], [34, 58], [34, 63], [6, 51]], SOIL[2]));
    part(() => poly([[34, 58], [62, 46], [62, 51], [34, 63]], SOIL[1]));
    for (const [x, y, c] of [[11, 51, 3], [19, 55, 0], [26, 57, 3], [40, 58, 2], [50, 54, 0], [57, 51, 2], [15, 52, 1], [45, 57, 0]]) { rect(x, y, 2, 1, SOIL[c]); }
    part(() => {
      poly([[34, 34], [62, 46], [62, 47], [34, 59], [6, 47], [6, 46]], GRASS[2]);
      for (let i = 0; i < 90; i++) {
        const x = 8 + (i * 37) % 53, y = 36 + (i * 17) % 22;
        if (!g[y * S + x]) continue;
        px(x, y, GRASS[i % 3 ? 3 : 1]);
        if (i % 4 === 0) px(x, y - 1, GRASS[4]);
      }
      path([[6, 47], [34, 59], [62, 47]], GRASS[3]);
      for (let x = 8; x < 62; x += 3) {
        const y = x <= 34 ? 47 + (x - 6) * 12 / 28 : 59 - (x - 34) * 12 / 28;
        seg(x, y, x, y + 1 + (x % 2), GRASS[1]);
      }
    }, "#123c1c");
    for (const [x, y, c] of [[14, 45, "#fff4f8"], [53, 49, "#ffe050"], [23, 53, "#ffe050"], [46, 54, "#fff4f8"]]) {
      px(x, y - 1, c); px(x - 1, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x, y, "#f89c20");
    }
    under(37, 49, 20, 4, "#235c28");
    part(() => ell(37, 49, 20, 4, GRASS[0]), null);
    part(() => {
      const outer = [[17, 42], [14, 32], [18, 22], [27, 13], [39, 10], [48, 15], [55, 27], [55, 40], [48, 49], [31, 51], [22, 49]];
      poly(outer, STONE[3]);
      poly([[18, 22], [27, 13], [39, 10], [48, 15], [40, 22], [29, 24]], STONE[5]);
      poly([[14, 32], [18, 22], [29, 24], [27, 37], [17, 42]], STONE[4]);
      poly([[29, 24], [40, 22], [44, 36], [39, 49], [31, 51], [27, 37]], STONE[3]);
      poly([[40, 22], [48, 15], [55, 27], [55, 40], [44, 36]], STONE[2]);
      poly([[44, 36], [55, 40], [48, 49], [39, 49]], STONE[1]);
      poly([[17, 42], [27, 37], [31, 51], [22, 49]], STONE[2]);
      path([[29, 24], [27, 37], [30, 44]], STONE[1]);
      path([[40, 22], [44, 36], [42, 41], [44, 45]], STONE[0]);
      path([[19, 23], [28, 14], [39, 11]], "#ffffff");
      path([[30, 24], [39, 23]], STONE[5]);
      path([[33, 11], [34, 17], [37, 19]], STONE[2]);
      for (let i = 0; i < 70; i++) {
        const x = 16 + (i * 23) % 38, y = 14 + (i * 31) % 35;
        const k = STONE.indexOf(g[y * S + x]);
        if (k >= 0) px(x, y, STONE[Math.max(0, Math.min(5, k + (i % 3 ? -1 : 1)))]);
      }
      for (const [x, y] of [[21, 34], [22, 34], [22, 35], [47, 24], [48, 25], [49, 25], [35, 43], [36, 43]]) px(x, y, "#a8b860");
      const cx = ((f + 20) % 48) * 2.1 - 14;
      area(12, 8, 58, 53, (x, y) => {
        const k = STONE.indexOf(g[y * S + x]);
        if (k < 0) return null;
        const u = (x - cx + (y - 30) * 0.5) / 12;
        const wob = Math.sin(y * 0.45) * 0.18;
        return Math.abs(u + wob) < 1 ? STONE[Math.max(0, k - 2)] : null;
      });
    }, "#2c2444");
    const sw = k => Math.round(1.6 * Math.sin(f * Math.PI / 12 - k));
    [[17, 47, 7], [22, 51, 6], [30, 53, 5], [44, 52, 6], [51, 47, 8], [56, 45, 5], [11, 46, 4]].forEach(([x, y, h], i) => tuft(x, y, sw(i * 0.9), h));
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = 5 + p * 16, y = 14 + k * 7 + Math.sin(p * 6) * 2;
      if (p > 0.08 && p < 0.9) { dot(x, y, "#b0e658"); dot(x + 1, y, "#78c840"); }
    }
    twinkle(f, 30, 27, 16);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return glacial_erratic_boulder_16bit;
}
]);
