window.pixelBatch("8081-16bit",[
function(){
const mantis_raptorial_claw_16bit = (() => {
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

  const LEAF = ["#1e5c24", "#328a2a", "#56b830", "#8adc3a", "#ccfa6c"];
  const EDGE = "#0e3218";
  function spine(x, y, nx, ny, len) {
    part(() => {
      seg(x, y, x + nx * len, y + ny * len, "#fffbe0");
      px(x + nx * len, y + ny * len, "#e8a850");
    }, EDGE);
  }
  function scene(f) {
    let e = 0;
    if (f >= 16 && f < 20) e = (f - 15) / 4;
    else if (f >= 20 && f < 30) e = 1;
    else if (f >= 30 && f < 44) e = (1 + Math.cos((f - 30) / 14 * Math.PI)) / 2;
    const br = e ? 0 : Math.round(Math.sin(f * Math.PI / 8));
    const ax = 21, ay = 46;
    const bx = 49 - 14 * e, by = 42 - 16 * e + br;
    part(() => {
      ell(11, 56, 5, 6, LEAF, 0.7);
      seg(9, 53, 13, 59, "#2a7426");
    }, EDGE);
    part(() => {
      cap(12, 55, ax, ay, 4, 3.4, LEAF);
      seg(12, 52, 18, 46, "#ccfa6c");
    }, EDGE);
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = dy / L, ny = -dx / L;
    for (let k = 1; k <= 5; k++) {
      const t = 0.12 + k * 0.13, w = 5 - 1.4 * t;
      spine(ax + dx * t + nx * (w - 1), ay + dy * t + ny * (w - 1), nx * 0.9 + dx / L * 0.4, ny * 0.9 + dy / L * 0.4, k % 2 ? 5 : 4);
    }
    part(() => {
      cap(ax, ay, ax + dx * 0.35, ay + dy * 0.35, 3.8, 5.6, LEAF);
      cap(ax + dx * 0.35, ay + dy * 0.35, bx, by, 5.6, 3, LEAF);
      seg(ax + dx * 0.12 - nx * 2, ay + dy * 0.12 - ny * 2, bx - dx * 0.12, by - dy * 0.12, "#2e7e28");
      seg(ax + dx * 0.15 + nx * 2, ay + dy * 0.15 + ny * 2, ax + dx * 0.7 + nx * 2, ay + dy * 0.7 + ny * 2, "#ccfa6c");
    }, EDGE);
    part(() => ell(ax, ay, 3.8, 3.8, LEAF), EDGE);
    const a = (Math.PI + 1.05) * (1 - e) + (2 * Math.PI - 0.3) * e;
    const ux = Math.cos(a), uy = Math.sin(a), ix = uy, iy = -ux;
    const tx = bx + ux * 18, ty = by + uy * 18;
    for (let k = 1; k <= 4; k++) {
      const t = k / 5.2;
      spine(bx + (tx - bx) * t + ix * 2, by + (ty - by) * t + iy * 2, ix * 0.9 + ux * 0.4, iy * 0.9 + uy * 0.4, 4);
    }
    part(() => {
      cap(bx, by, tx, ty, 3.4, 2.2, LEAF);
      seg(bx - ix, by - iy, tx - ix, ty - iy, "#ccfa6c");
    }, EDGE);
    part(() => ell(bx, by, 3.8, 3.8, LEAF), EDGE);
    part(() => {
      cap(tx, ty, tx + ux * 1.5 + ix * 4, ty + uy * 1.5 + iy * 4, 1.8, 0.7, ["#5a2c0c", "#8c4c14", "#c07a24"]);
      px(tx + ux + ix * 5, ty + uy + iy * 5, "#3a1606");
    }, EDGE);
    part(() => {
      let x = tx - ix, y = ty - iy;
      for (let k = 0; k < 3; k++) {
        const vx = ux * (0.5 + k * 0.3) - ix * (0.8 - k * 0.3), vy = uy * (0.5 + k * 0.3) - iy * (0.8 - k * 0.3);
        cap(x, y, x + vx * 3, y + vy * 3, 1.2, 0.8, LEAF);
        x += vx * 3.6; y += vy * 3.6;
      }
    }, EDGE);
    if (f >= 17 && f < 24) {
      const r = 17 + (f - 17) * 0.8;
      for (let i = 0; i < 14; i++) {
        const q = Math.PI * 1.15 + i * 0.06 + (f - 17) * 0.1;
        dot(bx + r * Math.cos(q), by + r * Math.sin(q) + 4, i > 8 ? "#50b8f0" : "#90d8ff");
        if (i > 5) dot(bx + (r - 4) * Math.cos(q), by + (r - 4) * Math.sin(q) + 4, "#90d8ff");
      }
    }
    twinkle(f, 22, Math.round(tx - 4), Math.round(ty - 6), "#d8ff90");
    twinkle(f, 4, 30, 42, "#d8ff90");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return mantis_raptorial_claw_16bit;
},
function(){
const fx_origami_star_confetti_16bit = (() => {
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

  const PAPER = [
    ["#c01830", "#ec344a", "#ff6e74", "#ffc4be"],
    ["#d48a06", "#f8b812", "#ffdc36", "#fff8b0"],
    ["#1c78bc", "#32a8e8", "#70d4fc", "#d0f4ff"],
    ["#c43882", "#ee60aa", "#ff98ca", "#ffd6ea"]
  ];
  function origami(cx, cy, R, rot, c, sx) {
    part(() => {
      const v = [];
      for (let i = 0; i < 10; i++) {
        const a = rot + i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? R * 0.56 : R;
        v.push([cx + Math.cos(a) * r * sx, cy + Math.sin(a) * r]);
      }
      poly(v, c[1]);
      for (let i = 0; i < 10; i++) {
        const a = rot + (i + 0.5) * Math.PI / 5 - Math.PI / 2;
        const lit = -0.6 * Math.cos(a) - 0.8 * Math.sin(a) + (i % 2 ? -0.55 : 0.55);
        poly([[cx, cy], v[i], v[(i + 1) % 10]], c[lit > 0.55 ? 2 : lit > -0.45 ? 1 : 0]);
      }
      for (let i = 0; i < 10; i += 2) seg(cx, cy, cx + (v[i][0] - cx) * 0.8, cy + (v[i][1] - cy) * 0.8, c[2]);
      if (R > 4) {
        ell(cx - 1, cy - 1, R * 0.25, R * 0.25, c[3]);
        px(cx - 2, cy - 2, W);
      } else px(cx, cy - 1, c[3]);
    }, c === PAPER[1] ? "#6a3c04" : "#3a1438");
  }
  function scene(f) {
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16 / 3 * 1) % 48) / 48;
      const k = (i * 4) % 9;
      const a = k * Math.PI * 2 / 9 - 1.4;
      const d = 9 + 14 * (1 - (1 - p) * (1 - p));
      const R = p < 0.15 ? 3 + p * 20 : p > 0.85 ? 6 - (p - 0.85) * 22 : 6;
      origami(34 + Math.cos(a) * d, 36 + Math.sin(a) * d - 2 * p, R, i + p * Math.PI * 2, PAPER[i % 4], 0.65 + 0.35 * Math.abs(Math.cos(p * Math.PI * 3 + i)));
    }
    const s = 10 + Math.sin(f * Math.PI / 12);
    origami(34, 36, s, Math.sin(f * Math.PI / 24) * 0.35, PAPER[1], 1);
    for (let i = 0; i < 12; i++) {
      const p = ((f * 2 + i * 8) % 48) / 48;
      const a = i * Math.PI / 6 + 0.25, d = 12 + 17 * p;
      const c = PAPER[(i + 1) % 4];
      const x = 34 + Math.cos(a) * d, y = 36 + Math.sin(a) * d - p * 2;
      if (p < 0.85) { dot(x, y, c[1]); dot(x + 1, y, c[2]); if (p < 0.5) { dot(x, y + 1, c[0]); dot(x + 1, y + 1, c[1]); } }
    }
    twinkle(f, 0, 20, 14);
    twinkle(f, 16, 54, 28);
    twinkle(f, 32, 16, 52);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return fx_origami_star_confetti_16bit;
},
function(){
const glass_ointment_slab_16bit = (() => {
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

  const CREAM = ["#c4b4bc", "#ded2d4", "#f4eee8", "#fffaf2", "#ffffff"];
  const STEEL = ["#4c5070", "#767e9c", "#aab4cc", "#dce6f4", "#ffffff"];
  const HANDLE = ["#180c14", "#36202a", "#583440", "#86566a"];
  function scene(f) {
    part(() => {
      poly([[5, 49], [62, 49], [62, 56], [59, 59], [8, 59], [5, 56]], "#4e98a8");
      rect(6, 51, 56, 2, "#8ccdd6");
      rect(8, 57, 52, 1, "#2e6a80");
      seg(11, 54, 24, 54, "#d8fbff"); seg(46, 55, 55, 55, "#a8e4ec");
    }, "#173c50");
    part(() => {
      poly([[13, 26], [55, 26], [62, 49], [5, 49]], ["#92cbd4", "#aedee4", "#c8ecf0", "#dff8fa"]);
      path([[5, 49], [13, 26], [55, 26]], "#f6ffff");
      seg(6, 49, 61, 49, "#f6ffff");
      seg(16, 46, 27, 29, "#f4ffff"); seg(19, 46, 30, 29, "#f4ffff"); seg(20, 46, 31, 29, "#e8fcff");
      seg(46, 47, 53, 33, "#eefeff");
    }, "#245870");
    const pts = [[13, 37], [17, 43], [25, 44], [31, 39], [39, 41], [46, 45], [53, 42]];
    for (let i = 0; i < pts.length - 1; i++) under(pts[i][0] + 1, pts[i][1] + 3, 5, 2, "#5a9cac");
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 1 ? 2.2 : 3.6, i === pts.length - 1 ? 1.8 : 3.6, CREAM);
      }
      ell(14, 37, 3, 2.5, CREAM);
    }, "#6a5468");
    path(pts.map(p => [p[0], p[1] - 2]), "#ffffff");
    path(pts.slice(1, 6).map(p => [p[0], p[1] + 1]), "#cbbcc4");
    const dx = Math.round(8 * Math.sin(f * Math.PI / 24));
    for (let i = 0; i < 3; i++) {
      const x = 27 + dx + i * 3;
      seg(x - 7, 42 - i, x - 1, 39 - i, "#b4a4b0");
      seg(x - 7, 41 - i, x - 1, 38 - i, "#ffffff");
    }
    part(() => {
      cap(27 + dx, 37, 31 + dx, 33, 3.2, 2.6, STEEL);
      cap(31 + dx, 33, 41 + dx, 23, 2.6, 1.6, STEEL);
      seg(27 + dx, 35, 40 + dx, 22, "#ffffff");
    }, "#1e2038");
    part(() => cap(41 + dx, 23, 43 + dx, 21, 2.2, 2.2, ["#8a5a14", "#c89428", "#f4cc50", "#fff4a8"]), "#2a1606");
    part(() => {
      cap(44 + dx, 20, 51 + dx, 11, 3, 4, HANDLE);
      seg(44 + dx, 17, 50 + dx, 9, "#b88496");
      px(47 + dx, 16, "#f4cc50"); px(50 + dx, 13, "#f4cc50");
    }, "#10060c");
    twinkle(f, 6, 13, 30, "#b8f4ff");
    twinkle(f, 22, 56, 44, "#b8f4ff");
    twinkle(f, 36, 37 + dx, 25, "#b8e0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return glass_ointment_slab_16bit;
},
function(){
const ceramic_katakuchi_bowl_16bit = (() => {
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

  const GLAZE = ["#0e0a10", "#1c161e", "#302830", "#4c3e44", "#786064"];
  const MATCHA = ["#3c6a14", "#5c9420", "#82bc30", "#aedc4c", "#dcf688"];
  const BAMBOO = ["#8c6420", "#bc9038", "#e2bc58", "#f8dc88", "#fff4bc"];
  function scene(f) {
    part(() => poly([[31, 53], [50, 53], [48, 60], [33, 60]], ["#4a2c20", "#6e442c", "#986444", "#bc8660"]));
    part(() => {
      poly([[53, 24], [62, 22], [62, 26], [57, 33], [51, 37]], GLAZE);
      path([[54, 24], [62, 22]], "#a8848a");
    }, "#050308");
    part(() => {
      ell(40, 31, 20, 25, GLAZE, 0, (x, y) => y >= 31 && y <= 55);
      seg(25, 40, 27, 47, "#9c7c84"); seg(26, 40, 28, 47, "#786064"); px(29, 50, "#9c7c84");
      seg(55, 37, 52, 47, "#4c3e44");
      for (const [x, y] of [[33, 42], [46, 49], [50, 39], [38, 52], [56, 34], [43, 43], [29, 37]]) {
        px(x, y, "#b86a2c"); px(x + 1, y, "#80421c");
      }
      for (let x = 22; x <= 58; x++) px(x, 41 + Math.round(1.6 * Math.sin(x * 0.55) + Math.sin(x * 1.3)) - Math.round((x - 40) * (x - 40) / 90), "#6a3420");
    }, "#050308");
    part(() => {
      ell(40, 31, 20.5, 8.5, ["#2a2028", "#43343c", "#685258", "#927478"]);
      ell(40, 31, 17.5, 6.2, "#0e0a10");
    }, "#050308");
    part(() => ell(40, 32, 16.5, 5, ["#4c7c18", "#66a022", "#82bc30", "#9cd03e"]), null);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 24);
      const x = 40 + Math.cos(a) * r * 14.5, y = 32 + Math.sin(a) * r * 4;
      const p = Math.sin(f * Math.PI / 12 + i * 1.7);
      if (p > 0.55) {
        rect(Math.round(x), Math.round(y) - 1, 2, 2, MATCHA[3]);
        px(x, y - 1, MATCHA[4]); px(x + 1, y, MATCHA[1]);
      } else if (p > -0.2) { px(x, y, MATCHA[4]); px(x + 1, y, MATCHA[3]); }
      else px(x, y, MATCHA[1]);
    }
    const gx = 28 + Math.round(10 * (1 - Math.cos(f * Math.PI / 24)));
    seg(gx, 30, gx + 4, 29, "#f0ffc0");
    seg(23, 30, 28, 25, "#d8c0c4");
    for (let i = -4; i <= 4; i++) {
      const tipx = 14 + i * 1.5, tipy = 34 + Math.abs(i) * 0.7;
      part(() => {
        path([[14 + i * 0.7, 49], [14 + i * 2.1, 42], [14 + i * 2, 37 + Math.abs(i) * 0.5], [tipx, tipy]], i % 2 ? "#d0a848" : "#fae49a");
      }, "#5a3c10");
    }
    part(() => { ell(14, 43, 3, 5, BAMBOO); seg(14, 38, 14, 48, "#fff4bc"); seg(12, 41, 12, 47, "#bc9038"); }, "#5a3c10");
    part(() => {
      poly([[9, 49], [19, 49], [19, 60], [17, 61], [11, 61], [9, 60]], BAMBOO[2]);
      rect(9, 50, 3, 11, BAMBOO[3]); rect(16, 50, 4, 11, BAMBOO[1]); rect(11, 51, 1, 9, BAMBOO[4]);
      rect(9, 55, 11, 1, BAMBOO[0]);
    }, "#4a300c");
    part(() => rect(9, 48, 11, 3, "#221420"), "#120810");
    seg(10, 49, 18, 49, "#5c4458");
    for (let k = 0; k < 16; k++) {
      if ((k - Math.floor(f / 2) + 48) % 8 >= 5) continue;
      const x = 37 + Math.sin(k * 0.45 - f * Math.PI / 12) * 2.5;
      dot(x, 23 - k, "#e8f4ec"); if (k < 11) dot(x + 1, 23 - k, "#b8ccc8");
      const x2 = 48 + Math.sin(k * 0.45 - f * Math.PI / 12 + 2) * 2;
      if (k < 11) dot(x2, 21 - k, "#d0e0dc");
    }
    twinkle(f, 12, 26, 44, "#d8c8ff");
    twinkle(f, 34, 57, 25, "#d8c8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return ceramic_katakuchi_bowl_16bit;
},
function(){
const japanese_tatara_iron_hut_16bit = (() => {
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

  const THATCH = ["#4e2e14", "#74481c", "#9c6c28", "#c4943c", "#e4bc58"];
  const TIMBER = ["#24120e", "#402018", "#603222", "#86502e"];
  function scene(f) {
    part(() => ell(34, 58, 28.5, 4, ["#3c2418", "#5c3a24", "#825636", "#a67448"]));
    part(() => {
      poly([[11, 40], [57, 40], [58, 58], [10, 58]], TIMBER);
      for (let x = 14; x < 56; x += 4) seg(x, 45, x, 57, "#2e1610");
      rect(10, 46, 4, 13, TIMBER[3]); rect(54, 46, 4, 13, TIMBER[2]);
      seg(11, 47, 11, 57, "#b07040");
      seg(12, 52, 20, 47, TIMBER[3]); seg(48, 47, 56, 52, TIMBER[3]);
    });
    const fl = [0, 1, 2, 1, 0, 2, 1, 0][Math.floor(f / 2) % 8];
    part(() => {
      poly([[21, 45], [47, 45], [48, 60], [20, 60]], "#160a10");
      ell(34, 57, 13, 8, "#4a1010", 0, (x, y) => y <= 59);
      ell(34, 58, 9 + fl, 6, "#82180e", 0, (x, y) => y <= 59);
      rect(21, 59, 27, 1, fl ? "#d8441c" : "#a82c14");
    }, "#0c0406");
    part(() => {
      poly([[29, 48], [39, 48], [43, 60], [25, 60]], ["#4a2014", "#74341c", "#a05028", "#c87440"]);
      rect(28, 47, 12, 2, "#c87440"); seg(30, 47, 37, 47, "#f0a860");
      seg(29, 53, 39, 53, "#5c2814");
    });
    part(() => {
      ell(34, 55, 4.5, 4, "#c01c10");
      ell(34, 56, 3.2, 2.8 + fl * 0.3, "#ff5a18");
      ell(34, 57, 2, 1.8 + fl * 0.3, "#ffc028");
      px(34, 57, "#fff4a0"); px(34 + fl - 1, 51 - fl, "#ff5a18"); px(32 + fl, 52 - fl, "#ffc028"); px(36, 51, "#ff5a18");
    }, "#3a0808");
    part(() => {
      poly([[5, 46], [17, 28], [51, 28], [63, 46]], THATCH[2]);
      area(6, 28, 62, 45, (x, y) => {
        if (!g[y * S + x]) return null;
        const n = (x * 7 + Math.floor((y + (x % 3)) / 4) * 5) % 11;
        return THATCH[Math.max(0, Math.min(4, (x < 22 ? 3 : x > 46 ? 1 : 2) + (n < 3 ? 1 : n > 7 ? -1 : 0)))];
      });
      for (let x = 7; x <= 61; x++) {
        seg(x, 45, x, 45 + (x % 3 === 0 ? 2 : x % 2), x % 3 === 0 ? THATCH[3] : THATCH[1]);
        if (x > 10 && x < 58) px(x, 37 + (x % 4 === 0 ? 1 : 0), THATCH[0]);
      }
    }, "#2a1606");
    part(() => { rect(15, 27, 38, 3, TIMBER[2]); rect(15, 27, 38, 1, TIMBER[3]); for (let x = 19; x < 52; x += 7) rect(x, 27, 2, 4, TIMBER[1]); });
    part(() => {
      rect(27, 20, 15, 9, TIMBER[2]);
      rect(27, 20, 3, 9, TIMBER[3]);
      for (const x of [31, 35, 39]) { rect(x, 23, 2, 5, "#160a10"); px(x, 27, "#d84018"); }
    });
    part(() => {
      poly([[22, 22], [34, 14], [35, 14], [47, 22]], THATCH);
      seg(24, 21, 34, 15, THATCH[4]); seg(29, 21, 33, 18, THATCH[1]); seg(40, 21, 36, 18, THATCH[1]);
      rect(33, 13, 3, 2, TIMBER[3]);
    }, "#2a1606");
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = 35 + p * 14 + Math.sin(p * 7) * 2, y = 13 - p * 6, r = 2 + 2.4 * Math.sin(p * Math.PI);
      part(() => ell(x, y, r, r * 0.85, ["#a8a0bc", "#cac4d8", "#e8e6f0", "#ffffff"]), "#5c5474");
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f * 2 + i * 11) % 48) / 48;
      const x = 34 + ((i % 5) - 2) * (3 + p * 7) + Math.sin(p * 9 + i), y = 19 - p * 15;
      dot(x, y, p < 0.35 ? "#ffd83c" : p < 0.7 ? "#ff7a1c" : "#d82c14");
      if (p < 0.5) dot(x, y + 1, "#c82410");
    }
    dot(23, 59, fl > 1 ? "#ff8030" : "#a82c14"); dot(45, 59, fl ? "#a82c14" : "#ff8030");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return japanese_tatara_iron_hut_16bit;
},
function(){
const coral_pearl_buckler_16bit = (() => {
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

  const PEARL = ["#9486b0", "#bdb2d0", "#e4deee", "#fbf8fc", "#ffffff"];
  const CORAL = ["#8c0c2a", "#c81a34", "#f23c3a", "#ff7a5e", "#ffbc9a"];
  const SEA = ["#0a2450", "#0e3870", "#145292", "#1e6eb0", "#2e90c8"];
  function scene(f) {
    part(() => ell(34, 35, 26, 26, ["#1c2c50", "#34508a", "#5a7ec0", "#96bcec"]));
    part(() => {
      ell(34, 35, 20, 20, SEA);
      for (let k = 0; k < 3; k++) {
        for (let x = 17; x <= 51; x++) {
          const y = 27 + k * 10 + Math.round(1.5 * Math.sin(x * 0.5 + k * 2));
          if (g[y * S + x] && x % 9 < 6) px(x, y, "#3c9cd0");
        }
      }
    }, "#08142e");
    part(() => {
      const b = [[34, 52, 34, 41, 3.4, 2.8], [34, 43, 26, 34, 2.6, 2], [26, 34, 23, 24, 2, 1.3], [26, 34, 18, 32, 1.6, 1.2], [23, 28, 27, 22, 1.4, 1.1], [34, 42, 37, 29, 2.6, 2], [37, 29, 33, 19, 1.8, 1.2], [37, 29, 45, 20, 1.8, 1.2], [42, 23, 48, 25, 1.2, 1], [34, 46, 45, 39, 2.4, 1.8], [45, 39, 50, 31, 1.7, 1.1], [45, 39, 50, 43, 1.5, 1.1], [34, 49, 24, 43, 2, 1.4], [24, 43, 18, 43, 1.3, 1]];
      for (const q of b) cap(q[0], q[1], q[2], q[3], q[4], q[5], CORAL);
      ell(34, 52, 7, 2.5, CORAL);
      for (const [x, y] of [[23, 24], [18, 32], [27, 22], [33, 19], [45, 20], [48, 25], [50, 31], [50, 43], [18, 43]]) { px(x, y, "#ffbc9a"); px(x - 1, y, "#ff7a5e"); }
      for (const [x, y] of [[34, 46], [36, 34], [28, 36], [42, 41]]) px(x, y, "#ffd8c0");
    }, "#46041a");
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9 - Math.PI / 2;
      const x = 34 + Math.cos(a) * 23, y = 35 + Math.sin(a) * 23;
      const lit = (i - Math.floor(f * 18 / 48) + 18) % 18;
      part(() => {
        ell(x, y, 3.7, 3.7, lit < 2 ? ["#c8c0e4", "#ece8fa", "#ffffff"] : PEARL);
        px(x - 1, y - 2, W); px(x - 2, y - 1, W);
        px(x + 1, y + 2, "#d8b8d8");
      }, "#2a2048");
      if (lit === 0) star(Math.round(x) - 1, Math.round(y) - 1, 3, "#a8ecff");
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (26.5 + Math.sin(p * 12 + i) * 1.5), y = 58 - p * 50;
      const c = "#4cc4f4";
      if (i < 4) {
        dot(x, y - 2, c); dot(x - 1, y - 1, c); dot(x + 1, y - 1, c); dot(x - 2, y, c); dot(x + 2, y, "#1c74b8");
        dot(x - 1, y + 1, "#1c74b8"); dot(x + 1, y + 1, "#1c74b8"); dot(x, y + 2, "#1c74b8"); dot(x - 1, y, W);
      } else { dot(x, y, "#a8ecff"); dot(x + 1, y, c); dot(x, y + 1, c); }
    }
    twinkle(f, 20, 26, 40, "#ffc8a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return coral_pearl_buckler_16bit;
},
function(){
const glass_gem_rainbow_corn_16bit = (() => {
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

  const HUSK = ["#96743c", "#c0a05c", "#e0c888", "#f6e6b4", "#fffad8"];
  const GEMS = [
    ["#6e0a28", "#b41c3c", "#ea3c50", "#ffb0ac"],
    ["#0e2270", "#1c46b4", "#3474ea", "#aed0ff"],
    ["#360e58", "#64249c", "#9848cc", "#e0b0ff"],
    ["#8a5200", "#d89608", "#ffca22", "#fff6a8"],
    ["#06482e", "#0e8250", "#26b870", "#b0fcc4"]
  ];
  function leaf(p, v) {
    part(() => {
      poly(p, HUSK);
      for (const q of v) path(q, "#b09050");
      path(v[0].map(q => [q[0] + 1, q[1] - 1]), "#fffad8");
    }, "#4e360e");
  }
  function scene(f) {
    leaf([[25, 53], [17, 47], [10, 39], [6, 27], [5, 21], [12, 29], [21, 34], [28, 42], [32, 50]], [[[8, 26], [14, 37], [22, 46], [28, 51]], [[14, 33], [24, 42]]]);
    leaf([[30, 55], [39, 48], [50, 42], [56, 33], [62, 29], [60, 39], [55, 49], [46, 55], [34, 59]], [[[60, 32], [53, 46], [42, 54], [32, 57]], [[55, 40], [45, 49]]]);
    part(() => cap(24, 56, 20, 59, 3.2, 2.5, ["#5c4418", "#8a6c2c", "#b49448", "#d8bc6c"]), "#3a2808");
    const gx = 8 + f * 2.4;
    part(() => {
      const ux = 0.45, uy = -0.893;
      area(10, 4, 62, 60, (x, y) => {
        const rx = x - 26, ry = y - 51, s = (rx * ux + ry * uy) / 47, v = rx * -uy + ry * ux;
        if (s < 0 || s > 1) return null;
        let w = 12.5;
        if (s > 0.55) w *= Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.55) / 0.46, 2)));
        if (s < 0.12) w *= 0.8 + s * 1.7;
        if (w < 0.5 || Math.abs(v) > w) return null;
        const th = (Math.asin(v / w) / Math.PI + 0.5) * 6.4;
        const col = Math.floor(th), along = (s * 47 + (col % 2) * 2.2) / 4.6, row = Math.floor(along);
        const c = GEMS[((col * 7 + row * 3 + (row * row + col) % 5) % 5 + 5) % 5];
        const a = th - col, b = along - row;
        let k = v > w * 0.55 ? 1 : 2;
        if (a < 0.2 || b < 0.22) k = 0;
        else if (a > 0.78) k = 1;
        else if (a < 0.62 && b > 0.55 && v < w * 0.7) k = 3;
        const gd = Math.abs(x + y * 0.8 - gx - 10);
        if (gd < 2.5 && k > 0) k = gd < 1 ? 3 : Math.min(3, k + 1);
        if (gd < 1 && k === 3) return W;
        return c[k];
      });
    }, "#2a1020");
    leaf([[17, 45], [25, 47], [31, 52], [33, 57], [29, 60], [22, 57]], [[[19, 47], [26, 52], [29, 58]]]);
    leaf([[27, 57], [33, 50], [39, 46], [43, 38], [44, 48], [39, 55], [31, 59]], [[[43, 41], [38, 51], [31, 58]]]);
    part(() => path([[47, 9], [50, 7], [53, 7]], "#e0b860"), "#5a3c10");
    part(() => path([[46, 10], [46, 7], [43, 6]], "#f6dc8c"), "#5a3c10");
    twinkle(f, 4, 32, 33);
    twinkle(f, 18, 45, 15);
    twinkle(f, 30, 24, 43);
    twinkle(f, 40, 41, 30);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return glass_gem_rainbow_corn_16bit;
},
function(){
const mon_snowglobe_penguin_16bit = (() => {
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

  const SKY = ["#4a74bc", "#5e92d4", "#80b4e8", "#aad6f6", "#d8f2ff"];
  const SNOW = ["#a8bce4", "#ccdcf6", "#eef4ff", "#ffffff"];
  const NAVY = ["#141a3c", "#222c5c", "#384684", "#5c70b4"];
  const WOODB = ["#48200e", "#723818", "#a05628", "#cc823c", "#eeb060"];
  const SCARF = ["#8a0c20", "#c81a2c", "#f23c38", "#ff8c74"];
  function scene(f) {
    part(() => {
      ell(34, 29, 23.5, 23.5, SKY);
      ell(34, 29, 23.5, 23.5, SNOW, 0, (x, y) => y >= 43 + Math.sin(x * 0.22) * 2);
    });
    part(() => {
      poly([[20, 24], [26, 33], [23, 33], [28, 40], [23, 40], [27, 45], [13, 45], [17, 40], [13, 40], [18, 33], [15, 33]], ["#14504c", "#207062", "#309478", "#58bc90"]);
      seg(20, 25, 16, 31, "#ffffff"); seg(18, 33, 16, 37, "#ffffff"); seg(22, 33, 25, 33, "#e8f4ff");
    }, "#0c2e38");
    const hop = Math.round(3 * Math.abs(Math.sin(f * Math.PI / 12)));
    const y = -hop, wave = Math.sin(f * Math.PI / 4);
    part(() => ell(39, 46, 9 - hop, 1.8, "#8ea4d4"), null);
    part(() => {
      ell(34, 44 + y, 3.5, 2, ["#a84808", "#e87810", "#ffac28"]);
      ell(44, 44 + y, 3.5, 2, ["#a84808", "#e87810", "#ffac28"]);
    }, "#4a1c04");
    part(() => cap(32, 34 + y, 28, 41 + y, 2.6, 1.5, NAVY), "#080c20");
    part(() => {
      ell(39, 36 + y, 9, 9.5, NAVY);
      ell(39, 24 + y, 9, 8.5, NAVY);
      ell(39, 38 + y, 6, 6.5, ["#c4d4f0", "#e8f0fc", "#ffffff"]);
      ell(35.5, 24 + y, 4, 4.5, "#ffffff");
      ell(42.5, 24 + y, 4, 4.5, "#ffffff");
      ell(39, 28 + y, 6, 3, "#ffffff");
    }, "#080c20");
    rect(35, 22 + y, 2, 4, K); rect(42, 22 + y, 2, 4, K);
    px(35, 22 + y, W); px(42, 22 + y, W);
    rect(32, 27 + y, 2, 1, "#ff98b0"); rect(45, 27 + y, 2, 1, "#ff98b0");
    part(() => poly([[36, 26 + y], [43, 26 + y], [40, 30 + y], [39, 30 + y]], ["#d86808", "#ff9818", "#ffcc48"]), "#5a2404");
    part(() => {
      cap(33, 34 + y, 45, 34 + y, 1.8, 1.8, SCARF);
      cap(34, 35 + y, 30, 39 + y + wave, 1.8, 1.5, SCARF);
      cap(30, 39 + y + wave, 28, 41 + y - wave, 1.5, 1.3, SCARF);
      seg(37, 33 + y, 37, 35 + y, "#fff0d0"); seg(42, 33 + y, 42, 35 + y, "#fff0d0");
    }, "#40040e");
    const wx = 50 + Math.round(wave), wy = 31 + y - Math.round(2 * wave);
    part(() => cap(46, 37 + y, wx, wy, 2.2, 1.3, NAVY), "#080c20");
    part(() => {
      poly([[36, 16 + y], [37, 12 + y], [39, 14 + y], [40, 9 + y], [42, 14 + y], [44, 12 + y], [43, 17 + y]], ["#3c94cc", "#70cdf0", "#b8f0ff", "#ffffff"]);
    }, "#14406c");
    for (let i = 0; i < 22; i++) {
      const p = ((i * 19 + f) % 48) / 48;
      const sy = 8 + p * 38;
      const half = Math.sqrt(Math.max(0, 441 - (sy - 29) * (sy - 29)));
      const sx = 34 + Math.sin(i * 2.1 + f * Math.PI / 24) * half * (0.35 + (i % 5) * 0.16);
      dot(sx, sy, W);
      if (i % 5 === 0) { dot(sx + 1, sy, "#e0ecff"); dot(sx - 1, sy, "#e0ecff"); dot(sx, sy + 1, "#e0ecff"); dot(sx, sy - 1, "#e0ecff"); }
    }
    for (let i = 0; i <= 30; i++) {
      const a = Math.PI * (1.05 + i / 30 * 0.38);
      dot(34 + 20.5 * Math.cos(a), 29 + 20.5 * Math.sin(a), "#ffffff");
      if (i > 8 && i < 24) dot(34 + 19.5 * Math.cos(a), 29 + 19.5 * Math.sin(a), "#f0faff");
    }
    dot(19, 39, W); dot(20, 41, W); dot(52, 38, "#e8f8ff"); dot(53, 36, "#e8f8ff");
    part(() => poly([[18, 48], [51, 48], [57, 61], [12, 61]], WOODB), "#2a0e04");
    part(() => ell(34.5, 49, 18.5, 3.2, WOODB), "#2a0e04");
    seg(15, 58, 54, 58, "#48200e"); seg(16, 57, 53, 57, "#eeb060");
    part(() => { rect(28, 53, 13, 4, "#e8b030"); rect(28, 53, 13, 1, "#fff098"); rect(31, 55, 7, 1, "#98640c"); }, "#4a2404");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_snowglobe_penguin_16bit;
},
function(){
const ui_party_formation_grid_16bit = (() => {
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

  const REDT = ["#7a0c1e", "#b4182c", "#e8343a", "#ff7460", "#ffc0a8"];
  const BLUET = ["#0e2a7c", "#1a4cb8", "#2c78ec", "#62acff", "#c0e4ff"];
  const GOLDU = ["#7c4a0a", "#bc8014", "#f0b828", "#ffe264", "#fff8c0"];
  function scene(f) {
    part(() => {
      poly([[8, 5], [59, 5], [62, 8], [62, 59], [59, 62], [8, 62], [5, 59], [5, 8]], GOLDU);
      poly([[9, 7], [58, 7], [60, 9], [60, 58], [58, 60], [9, 60], [7, 58], [7, 9]], "#101638");
    });
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const x = 9 + j * 17, y = 9 + i * 17;
        const c = i === 0 ? ["#6a2a4c", "#3c1c3e"] : i === 2 ? ["#2c4488", "#1c2a62"] : ["#38447c", "#222c58"];
        rect(x, y, 15, 15, c[1]);
        rect(x, y, 15, 1, c[0]); rect(x, y, 1, 15, c[0]);
        rect(x + 1, y + 14, 14, 1, "#0c1030"); rect(x + 14, y + 1, 1, 14, "#0c1030");
        px(x + 3, y + 3, c[0]); px(x + 11, y + 11, c[0]);
      }
    }
    const act = Math.floor(f / 12), t = f % 12;
    const bob = Math.floor(f / 4) % 3;
    for (let k = 0; k < 3; k++) {
      const y = 33 - (k === 1 ? 1 : 0);
      const x = 17 + k * 17;
      path([[x - 3, y + 2], [x, y - 1], [x + 3, y + 2]], bob === 1 ? "#ffe264" : "#6070b0");
      path([[x - 3, y + 6], [x, y + 3], [x + 3, y + 6]], bob === 0 ? "#ffe264" : "#6070b0");
    }
    const units = [[0, 0, 0], [1, 2, 1], [0, 2, 0], [1, 0, 1]];
    units.forEach((q, i) => {
      const kind = q[0], cx = 16 + q[1] * 17, cy = 16 + q[2] * 0 + (kind ? 34 : 0);
      const on = act === i;
      const lift = on ? [1, 2, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0][t] : 0;
      const r = kind ? BLUET : REDT;
      if (on) {
        rect(cx - 6, cy - 6, 13, 13, kind ? "#3a78d0" : "#b8485c");
        const e = 7 + (t < 6 ? t % 2 : 0);
        for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          seg(cx + sx * e, cy + sy * e, cx + sx * (e - 3), cy + sy * e, "#fff070");
          seg(cx + sx * e, cy + sy * e, cx + sx * e, cy + sy * (e - 3), "#fff070");
        }
      }
      part(() => ell(cx, cy + 2, 6.5, 5.5, r[0]), "#0a0620");
      part(() => {
        ell(cx, cy - lift, 6.5, 6.2, r);
        px(cx - 4, cy - 3 - lift, r[4]); px(cx - 3, cy - 4 - lift, r[4]);
        const y = cy - lift;
        if (!kind) {
          poly([[cx - 3, y - 3], [cx + 3, y - 3], [cx + 3, y + 1], [cx, y + 4], [cx - 3, y + 1]], "#fff4e0");
          seg(cx, y - 2, cx, y + 2, "#e8343a"); seg(cx - 2, y - 1, cx + 2, y - 1, "#e8343a");
        } else {
          seg(cx - 3, y + 4, cx + 1, y, "#fff4e0"); seg(cx - 2, y + 4, cx + 2, y, "#d8a050");
          ell(cx + 2, y - 2, 2, 2, "#bff4ff");
          px(cx + 1, y - 3, W); px(cx - 1, y - 2, "#fff070"); px(cx + 4, y, "#fff070"); px(cx + 2, y - 5, "#fff070");
        }
      }, "#14061c");
      if (on && t > 2) star(cx + 6, cy - 7 - lift, t < 6 ? t - 2 : Math.max(0, 9 - t));
    });
    for (const [x, y] of [[7, 7], [60, 7], [7, 60], [60, 60]]) { part(() => ell(x, y, 2, 2, GOLDU)); px(x - 1, y - 1, W); }
    twinkle(f, 20, 34, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return ui_party_formation_grid_16bit;
},
function(){
const rail_sail_draisine_16bit = (() => {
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

  const PLANK = ["#4e2610", "#7a4018", "#aa6428", "#d48c3c", "#f4bc64"];
  const SAIL = ["#a8a0c4", "#cec8de", "#ebe8f4", "#fbfaff", "#ffffff"];
  const IRON = ["#232030", "#42404f", "#6c6a80", "#a4a4ba", "#e0e4f4"];
  function wheel(x, y, r, a, far) {
    part(() => {
      ell(x, y, r, r, far ? ["#1c1828", "#302c3e", "#48445a"] : IRON);
      ell(x, y, r - 2, r - 2, "#1a1422");
      for (let k = 0; k < 4; k++) {
        const q = a + k * Math.PI / 2;
        seg(x, y, x + Math.cos(q) * (r - 1.5), y + Math.sin(q) * (r - 1.5), far ? "#48445a" : "#a4a4ba");
      }
      ell(x, y, 1.5, 1.5, far ? "#6c6a80" : "#e0e4f4");
    }, "#100a18");
  }
  function scene(f) {
    const scroll = f % 12;
    for (let x = 7 - scroll; x < 66; x += 12) {
      if (x > 4 && x < 59) part(() => poly([[x, 60], [x + 6, 60], [x + 5, 63], [x - 1, 63]], PLANK));
    }
    part(() => { rect(5, 59, 58, 2, IRON[3]); rect(5, 59, 58, 1, IRON[4]); });
    const a = f * Math.PI / 12;
    wheel(24, 52, 5.5, a + 0.4, true);
    wheel(52, 52, 5.5, a + 0.4, true);
    const bulge = 5 + 2 * Math.sin(f * Math.PI / 12);
    part(() => seg(27, 7, 9, 45, "#c8a878"), "#3c2810");
    part(() => cap(28, 6, 28, 46, 1.6, 1.8, PLANK), "#2c1204");
    const fw = f * Math.PI / 6;
    part(() => {
      const top = [], bot = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8, w = Math.sin(fw - u * 4) * 1.8 * u;
        top.push([29 + u * 15, 5 + u * 2 + w]);
        bot.unshift([29 + u * 15, 11 - u * 2 + w]);
      }
      poly(top.concat(bot), ["#a00c24", "#d82030", "#ff4844", "#ff8c74"]);
    }, "#48040e");
    const leech = [[31, 12]];
    for (let i = 1; i <= 10; i++) {
      const u = i / 10;
      leech.push([31 + 25 * u + Math.sin(u * Math.PI) * bulge, 12 + 28 * u - Math.sin(u * Math.PI) * 2]);
    }
    part(() => {
      poly(leech.concat([[30, 40]]), SAIL[2]);
      area(30, 12, 64, 41, (x, y) => {
        if (!g[y * S + x]) return null;
        const d = (x - 30) / 26 + (y - 12) / 60 + Math.sin((y - 12) / 9) * 0.04 * bulge;
        return SAIL[d < 0.2 ? 1 : d < 0.45 ? 3 : d < 0.6 ? 4 : d < 0.85 ? 3 : d < 1.05 ? 2 : 1];
      });
      for (const k of [3, 6, 8]) path([[30, 14 + k * 2.8], [42 + k, 16 + k * 2.5], leech[k]], "#b4accc");
      rect(39, 29, 5, 5, "#f0d8a0"); path([[39, 29], [43, 29], [43, 33], [39, 33], [39, 29]], "#b89050");
    }, "#4c4470");
    part(() => cap(28, 42, 57, 40, 1.5, 1.2, PLANK), "#2c1204");
    part(() => {
      poly([[11, 34], [23, 34], [23, 46], [11, 46]], PLANK);
      path([[11, 34], [22, 34], [22, 45], [11, 45], [11, 34]], "#f4bc64");
      seg(12, 44, 21, 35, "#7a4018"); seg(13, 44, 22, 35, "#d48c3c");
    }, "#2c1204");
    part(() => {
      rect(8, 46, 52, 6, PLANK[2]);
      rect(8, 46, 52, 2, PLANK[3]); rect(8, 46, 52, 1, PLANK[4]);
      rect(8, 50, 52, 2, PLANK[1]);
      for (let x = 16; x < 58; x += 9) seg(x, 46, x, 51, PLANK[0]);
      for (const x of [10, 33, 57]) { px(x, 49, IRON[4]); px(x + 1, 49, IRON[1]); }
    }, "#2c1204");
    wheel(17, 54, 6.5, a, false);
    wheel(46, 54, 6.5, a, false);
    for (let k = 0; k < 3; k++) {
      const p = ((f * 2 + k * 16) % 48) / 48;
      const x = 4 + p * 14, y = 12 + k * 8;
      for (let i = 0; i < 6 - Math.abs(p - 0.5) * 6; i++) dot(x + i, y + (i < 2 ? 1 : 0), i > 2 ? "#e8fbff" : "#78c8f0");
    }
    twinkle(f, 10, 36, 20, "#cfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; low.length = 0; g = base; depth = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return rail_sail_draisine_16bit;
}
]);
