window.pixelBatch("8391-16bit",[
function(){
const food_turkish_simit_ring_16bit = (() => {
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
    const DOUGH = ["#6c2c0c", "#964410", "#bc6418", "#dc8c28", "#f4b444", "#ffd470"];
    const cx = 34, cy = 39;
    part(() => {
      for (let i = 0; i < 40; i++) {
        const a = i * PI / 20;
        ell(cx + cos(a) * 19, cy + sin(a) * 15, 8, 7.5, DOUGH.slice(0, 4));
      }
    });
    for (let i = 0; i < 14; i++) {
      const a = i * PI / 7;
      const x = cx + cos(a) * 19.5, y = cy + sin(a) * 15.5;
      const tx = -sin(a) * 19, ty = cos(a) * 15, L = Math.hypot(tx, ty);
      const dir = Math.atan2(ty / L, tx / L) + 0.75;
      part(() => {
        ell(x, y, 7.6, 4.2, i % 2 ? DOUGH.slice(1) : DOUGH.slice(0, 5), dir);
      }, "#54200a");
    }
    part(() => ell(cx, cy, 10.5, 7.5, "#1"), null);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (g[y * S + x] === "#1") g[y * S + x] = null;
    arc(cx, cy, 11.2, 8.2, 0, PI * 2, "#54200a");
    arc(cx, cy, 12.2, 9.2, PI * 0.1, PI * 0.9, "#ffc454");
    for (let i = 0; i < 92; i++) {
      const a = i * 2.39996, d = ((i * 37) % 23) / 23 - 0.5;
      const x = rnd(cx + cos(a) * (19 + d * 10)), y = rnd(cy + sin(a) * (15 + d * 9));
      if (i % 3 === 0) { px(x, y, "#fff8d8"); px(x + 1, y, "#f4dc98"); px(x, y + 1, "#8a4410"); }
      else if (i % 3 === 1) { px(x, y, "#fff8d8"); px(x, y + 1, "#f4dc98"); px(x + 1, y + 1, "#8a4410"); }
      else { px(x, y, "#ffecb4"); px(x + 1, y + 1, "#f4dc98"); }
    }
    steam(20, 22, 17, f, 0);
    steam(34, 19, 15, f, 1);
    steam(48, 22, 17, f, 2);
    twinkle(f, 0, 17, 33); twinkle(f, 12, 45, 27); twinkle(f, 24, 50, 46); twinkle(f, 36, 26, 52);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_turkish_simit_ring_16bit;
},
function(){
const hockey_goal_horn_light_16bit = (() => {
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
    const MET = ["#3c3e54", "#5c607a", "#888ea8", "#bcc4d8", "#f0f6ff"];
    const phase = f % 16;
    const a = phase * PI / 8;
    for (let k = 0; k < 2; k++) {
      const t = a + k * PI;
      const dx = cos(t), dy = sin(t) * 0.55 - 0.25;
      for (let d = 23; d < 28; d += 1) {
        const w = (d - 22) * 0.35;
        for (let j = -w; j <= w; j += 1) {
          const x = 34 + dx * d - dy * j, y = 26 + dy * d + dx * j;
          if (x > 5 && x < 62 && y > 5 && y < 40) glint(x, y, d < 26 ? "#ff6a50" : "#c8202c");
        }
      }
    }
    part(() => { rect(14, 37, 40, 8, "#5c607a"); area(14, 37, 53, 44, (x, y) => y === 37 ? "#f0f6ff" : y < 40 ? "#bcc4d8" : y === 44 ? "#3c3e54" : x > 42 ? "#5c607a" : "#888ea8"); });
    part(() => {
      ell(34, 27, 17, 19, ["#6c0818", "#9c1020", "#cc1c28", "#ec3834"]);
      for (let y = 37; y < 47; y++) for (let x = 15; x < 53; x++) g[y * S + x] = null;
    });
    const bx = 34 + rnd(cos(a) * 11), front = sin(a) > -0.2;
    if (front) {
      ell(bx, 27, 5, 9, "#ff6c48");
      ell(bx, 27, 3, 6, "#ffc060");
      ell(bx, 27, 1.5, 3.5, "#fff8c8");
    } else {
      ell(34 - rnd(cos(a) * 9), 27, 2, 7, "#e84030");
    }
    arc(34, 27, 13, 15, PI * 1.08, PI * 1.38, "#ff9c90");
    part(() => {
      arc(34, 27, 18, 20.5, PI, PI * 2, "#bcc4d8");
      for (let y = 7; y < 37; y++) { px(34, y, "#bcc4d8"); px(35, y, "#5c607a"); }
      for (const s of [-1, 1]) arc(34, 37, 10 * 1, 30, s < 0 ? PI : PI * 1.5, s < 0 ? PI * 1.5 : PI * 2, s < 0 ? "#f0f6ff" : "#888ea8");
      seg(17, 25, 51, 25, "#bcc4d8"); seg(17, 26, 51, 26, "#5c607a");
    }, "#2a1830");
    part(() => ell(34, 7, 3, 2, MET));
    part(() => { rect(28, 45, 12, 4, "#888ea8"); rect(28, 45, 3, 4, "#f0f6ff"); });
    part(() => {
      poly([[27, 49], [41, 49], [48, 61], [20, 61]], MET);
    });
    part(() => { ell(34, 59, 14, 4, ["#888ea8", "#bcc4d8", "#f0f6ff"]); ell(34, 59, 10, 2.4, "#2a2438"); ell(34, 60, 5, 1.2, "#4c4660"); });
    for (const x of [18, 49]) { px(x, 40, "#f0f6ff"); px(x + 1, 41, "#2a1830"); px(x, 41, "#3c3e54"); }
    for (let x = 23; x < 46; x += 4) rect(x, 41, 2, 2, (x + rnd(f / 4) * 4) % 8 < 4 ? "#ffd23c" : "#7a5c24");
    const s = (f % 12) / 12;
    for (let k = 0; k < 2; k++) {
      const d = ((s + k * 0.5) % 1) * 7;
      for (const m of [-1, 1]) {
        const x = 34 + m * (16 + d);
        for (let j = -4; j <= 4; j++) { const xx = x + m * rnd(2 - j * j / 8); glint(xx, 56 + j * 0.9, W); glint(xx - m, 56 + j * 0.9, "#8c94c0"); }
      }
    }
    twinkle(f, 6, 24, 16, "#ffc0b0"); twinkle(f, 30, 46, 40);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hockey_goal_horn_light_16bit;
},
function(){
const medieval_chaperon_hood_16bit = (() => {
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
    const R = ["#4c0818", "#741020", "#a0182a", "#c82c34", "#e8504a"];
    const D = ["#2c0614", "#4c0a1c", "#6c1024"];
    const tail = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      tail.push([43 + t * 5 + sin(t * 4.2 - T * 2) * 3 * t, 17 + t * 37 - sin(t * PI) * 2 + cos(t * 4 - T * 2) * 1.5 * t]);
    }
    part(() => {
      poly([[16, 27], [40, 27], [47, 46], [50, 52], [44, 49], [42, 57], [37, 51], [32, 59], [27, 51], [21, 57], [19, 49], [10, 52], [13, 44]], R);
      seg(22, 36, 18, 48, D[1]); seg(23, 36, 19, 48, R[1]); seg(33, 38, 32, 53, D[1]); seg(40, 36, 43, 47, D[1]);
      seg(28, 37, 26, 48, R[4]); seg(37, 38, 38, 48, R[3]);
    });
    path([[12, 50], [19, 47], [22, 54], [27, 49], [32, 56], [37, 49], [41, 54], [43, 47], [48, 49]], "#f4b83c");
    part(() => ell(27, 30, 12, 11, D), "#1c0410");
    part(() => ell(27, 31, 8, 8.5, "#1c0818"), null);
    arc(27, 31, 10.5, 10.5, PI * 0.05, PI * 0.95, "#e8504a");
    arc(27, 31, 11.5, 11.5, PI * 0.1, PI * 0.9, "#f4b83c");
    part(() => {
      for (let i = 1; i < tail.length; i++) cap(tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1], 6.2 - i * 0.26, 6.2 - i * 0.26 - 0.26, R);
    }, "#2c0410");
    for (let i = 1; i < 8; i++) seg(tail[i][0] + 1, tail[i][1], tail[i + 1][0] + 1, tail[i + 1][1], R[1]);
    const e = tail[10], p = tail[9];
    part(() => {
      poly([[e[0] - 4, e[1] - 2], [e[0] + 4, e[1] - 2], [e[0] + 4, e[1] + 5], [e[0] + 1.5, e[1] + 1], [e[0], e[1] + 5], [e[0] - 1.5, e[1] + 1], [e[0] - 4, e[1] + 5]], R.slice(1));
    });
    seg(e[0] - 3, e[1] - 1, e[0] + 3, e[1] - 1, "#f4b83c");
    part(() => { ell(36, 10, 9, 6, R.slice(1), 0.45); poly([[38, 7], [50, 8], [52, 14], [46, 12], [46, 19], [40, 16]], R); });
    part(() => {
      for (let i = 0; i <= 20; i++) {
        const a = i * PI / 20;
        ell(28 + cos(a) * 17, 17 - sin(a) * 6, 5.4, 5.2, R.slice(0, 4));
      }
      for (let i = 0; i <= 20; i++) {
        const a = PI + i * PI / 20;
        ell(28 + cos(a) * 17, 17 - sin(a) * 7, 6, 5.6, R);
      }
    });
    for (let i = 0; i < 6; i++) {
      const x = 13 + i * 6, y = 18 + rnd(sin(i / 5 * PI) * 5);
      seg(x, y + 3, x + 4, y - 3, "#4c0818"); seg(x + 1, y + 3, x + 5, y - 3, "#e8504a");
    }
    arc(28, 17, 8, 1.8, 0, PI * 2, "#4c0818");
    part(() => { ell(19, 22, 3.6, 3.6, ["#8a5410", "#d09820", "#ffd850", "#fff4b0"]); ell(19, 22, 1.4, 1.4, ["#14506c", "#2c90c0", "#b0ecff"]); }, "#4a2408");
    twinkle(f, 8, 19, 21); twinkle(f, 28, 32, 13, "#ff9c90"); twinkle(f, 40, 32, 55);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return medieval_chaperon_hood_16bit;
},
function(){
const russian_mors_berry_cup_16bit = (() => {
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

  function berry(x, y, r) {
    part(() => { ell(x, y, r, r, ["#4c0418", "#880c24", "#c41830", "#ec3c48", "#ff8c8c"]); px(x - r * 0.4, y - r * 0.4, W); px(x, y + r - 0.6, "#4c0418"); }, "#38021a");
  }
  function scene(f, T) {
    part(() => ell(31, 58, 23, 4, ["#8a5a30", "#b47c44", "#d8a460", "#f0c884"]));
    part(() => {
      for (let i = 0; i <= 16; i++) { const a = -PI / 2 + i * PI / 16; ell(47 + cos(a) * 11, 33 + sin(a) * 11, 2.6, 2.6, ["#6ca0c8", "#a4d4ec", "#e4f8ff"]); }
    }, "#2c4c74");
    part(() => {
      poly([[11, 15], [50, 15], [50, 38], [47, 49], [42, 55], [36, 57], [25, 57], [19, 55], [14, 49], [11, 38]], "#c4e8f8");
    }, "#2c4c74");
    const slosh = sin(T) * 1.5;
    part(() => {
      area(13, 20, 48, 55, (x, y) => {
        const top = 25 + slosh * (x - 30) / 18;
        if (y < top) return null;
        const hw = y < 38 ? 17.5 : 17.5 - (y - 38) * (y - 38) / 28;
        if (Math.abs(x - 30.5) > hw) return null;
        const t = (x - 30.5) / 18;
        if (y < top + 2) return t < 0 ? "#ff7880" : "#e84458";
        if (t < -0.7) return "#d42444";
        if (t > 0.7) return "#5c0420";
        if (t > 0.35 || y > 50) return "#7c0828";
        return y > 40 ? "#980c2c" : "#b41434";
      });
    }, null);
    berry(21, 50, 4); berry(30, 52, 4.2); berry(40, 50, 4); berry(26, 45, 3.6); berry(35, 46, 3.8); berry(44, 44, 3);
    berry(37, 36 + rnd(sin(T + 2) * 2), 2.8);
    const ib = rnd(sin(T * 2));
    for (const [x, y, a, k] of [[21, 27, -0.3, 1], [34, 26, 0.35, -1]]) {
      part(() => {
        const c = cos(a) * 5, s = sin(a) * 5, yy = y + ib * k;
        poly([[x - c + s, yy - s - c], [x + c + s, yy + s - c], [x + c - s, yy + s + c], [x - c - s, yy - s + c]], ["#e86c80", "#ffacbc", "#ffe4ec"]);
        seg(x - 2, yy - 2, x + 2, yy - 3, W); px(x - 3, yy - 1, W);
      }, "#a81c3c");
    }
    arc(30.5, 15, 19.5, 3, 0, PI * 2, "#e4f8ff");
    arc(30.5, 16, 18.5, 2.6, PI * 0.1, PI * 0.9, "#6ca0c8");
    seg(14, 20, 14, 40, "#f4ffff"); seg(15, 20, 15, 36, "#c4e8f8"); seg(46, 29, 46, 38, "#ffc0cc"); seg(17, 48, 20, 52, "#ff9cac");
    part(() => { cap(39, 18, 51, 7, 1.6, 1.6, ["#b4203c", "#f04c5c", "#ffd4d8"]); for (let k = 0; k < 4; k++) seg(40 + k * 3, 15 - k * 3, 42 + k * 3, 17 - k * 3, W); }, "#4c0c1c");
    part(() => { ell(12, 13, 6, 3.2, ["#1c6434", "#34984c", "#64c864", "#b0f094"], -0.55); ell(19, 10, 5, 2.8, ["#1c6434", "#34984c", "#64c864", "#b0f094"], 0.35); seg(9, 15, 15, 11, "#d4ffb8"); }, "#0c3420");
    for (const [x, y, p] of [[18, 33, 0], [43, 27, 16], [39, 41, 32], [16, 44, 40]]) {
      const t = (f + p) % 48, yy = y + (t > 30 ? (t - 30) * 0.5 : 0);
      if (t < 42) { glint(x, yy, W); glint(x, yy + 1, "#e4f8ff"); glint(x + 1, yy + 1, "#6ca0c8"); }
    }
    twinkle(f, 6, 19, 22, "#c4e8f8"); twinkle(f, 22, 45, 18, "#c4e8f8"); twinkle(f, 36, 57, 29);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return russian_mors_berry_cup_16bit;
},
function(){
const toy_pretend_postbox_16bit = (() => {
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

  function heart(x, y, c) { rect(x - 2, y, 2, 2, c); rect(x + 1, y, 2, 2, c); rect(x - 2, y + 1, 5, 1, c); rect(x - 1, y + 2, 3, 1, c); px(x, y + 3, c); }
  function letter(x, y) {
    part(() => {
      rect(x - 7, y - 4, 14, 10, "#fffaf0");
      path([[x - 7, y - 4], [x, y + 1], [x + 6, y - 4]], "#c8b498");
      rect(x - 7, y + 5, 14, 1, "#dcc8ac");
      heart(x, y, "#f0486c");
    });
  }
  function scene(f, T) {
    const RD = ["#64081c", "#981424", "#cc242c", "#ec4838", "#ff8464"];
    part(() => { rect(20, 49, 28, 5, "#8a5430"); rect(20, 49, 28, 1, "#d09458"); });
    part(() => { rect(18, 23, 32, 27, "#cc242c"); area(18, 23, 49, 49, (x, y) => x < 21 ? "#ec4838" : x < 23 ? "#ff8464" : x > 44 ? "#981424" : "#cc242c"); });
    part(() => { ell(34, 22, 19, 16, RD); for (let y = 23; y < 40; y++) for (let x = 14; x < 55; x++) g[y * S + x] = null; });
    part(() => { rect(14, 22, 40, 4, "#ffcc44"); rect(14, 22, 40, 1, "#fff0a0"); rect(14, 25, 40, 1, "#b87c1c"); });
    part(() => ell(34, 7, 3, 2.6, ["#b87c1c", "#ffcc44", "#fff4b0"]));
    arc(34, 22, 14, 11, PI * 1.1, PI * 1.4, "#ffb098");
    heart(34, 13, "#fffaf0");
    for (let y = 32; y < 49; y += 6) { px(24, y, "#981424"); px(43, y + 2, "#ec4838"); }
    part(() => { rect(23, 29, 22, 6, "#ffcc44"); rect(23, 29, 22, 1, "#fff0a0"); rect(25, 31, 18, 2, "#2a0c18"); });
    part(() => { rect(28, 39, 12, 8, "#ffcc44"); rect(29, 40, 10, 6, "#fff0b8"); heart(34, 41, "#cc242c"); });
    const t = f % 48;
    if (t < 30) {
      let x, y, h;
      if (t < 18) { const u = t / 18; x = 34 + (1 - u) * (1 - u) * 22; y = 25 - sin(u * PI) * 6 + (1 - u) * 6; h = 10; }
      else { x = 34; y = 25 + (t - 18) * 0.7; h = 10; }
      part(() => {
        const top = rnd(y) - 4;
        for (let j = 0; j < h; j++) {
          if (t >= 18 && top + j > 31) break;
          for (let i = -7; i < 7; i++) px(x + i, top + j, j === 0 ? W : "#fffaf0");
          const d = rnd(j * 1.4);
          if (j < 5) { px(x - 7 + d, top + j, "#c8b498"); px(x + 6 - d, top + j, "#c8b498"); }
        }
        if (t < 24) heart(x, rnd(y), "#f0486c");
      }, "#4a2038");
    }
    const wave = t >= 28 ? sin((t - 28) * PI / 5) * (1 - (t - 28) / 20) : 0;
    part(() => { cap(49, 40, 51 + wave * 2, 24, 1.2, 1.2, ["#8a8ca8", "#d0d4e8", W]); });
    part(() => { const x = 51 + wave * 2; poly([[x, 17], [x + 8, 18 + wave], [x + 8, 25 + wave], [x, 26]], ["#d88c10", "#ffc42c", "#ffec7c"]); });
    part(() => ell(49, 40, 2.4, 2.4, ["#b87c1c", "#ffcc44", "#fff4b0"]));
    letter(15, 53);
    letter(53, 53);
    letter(34, 57);
    twinkle(f, 30, 23, 17); twinkle(f, 40, 45, 33); twinkle(f, 12, 14, 44, "#ffb0c4");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_pretend_postbox_16bit;
},
function(){
const porcelain_bird_trinket_box_16bit = (() => {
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
    const POR = ["#a4a0c8", "#c4c4e0", "#e0e2f2", "#f4f4ff", W];
    const GD = ["#8a540c", "#bc841c", "#e8b834", "#ffe068", "#fff8bc"];
    const BL = ["#14387c", "#1c60b8", "#3490e0", "#68c0f8", "#c0ecff"];
    const open = rnd(Math.max(0, sin(T)) * 4);
    for (const x of [18, 34, 50]) part(() => ell(x, 59, 3.5, 3, GD));
    part(() => {
      ell(34, 45, 25, 14, POR);
      for (let y = 30; y < 44; y++) for (let x = 7; x < 62; x++) g[y * S + x] = null;
    });
    part(() => ell(34, 44, 25, 5, GD.slice(0, 4)));
    if (open > 0) {
      part(() => { ell(34, 44, 22, 3.6, "#c87c14"); ell(34, 45, 17, 2.4, "#ffc834"); ell(34, 45, 10, 1.6, "#fff8bc"); }, null);
    }
    path([[13, 52], [18, 55], [23, 52]], "#e8b834"); path([[45, 52], [50, 55], [55, 52]], "#e8b834");
    part(() => { ell(34, 52, 4, 4, ["#1c60b8", "#3490e0", "#a0dcff"]); px(34, 52, "#ffe068"); });
    for (const x of [26, 42]) { ell(x, 53, 1.6, 1.6, "#f07ca4"); px(x, 53, "#ffe068"); px(x + (x < 34 ? -2 : 2), 55, "#58a860"); }
    if (open > 2) {
      for (let k = 0; k < 9; k++) {
        const x = 16 + k * 4.5, h = open - 1;
        for (let j = 0; j < h; j++) if ((j + k + rnd(f / 3)) % 3) glint(x + rnd((k - 4) * j * 0.12), 43 - j, j < 2 ? "#fff8bc" : "#ffd040");
      }
    }
    off(0, -open, () => {
      part(() => {
        ell(34, 39, 24, 11, POR);
        for (let y = 40; y < 52; y++) for (let x = 8; x < 61; x++) g[y * S + x] = null;
      });
      part(() => { rect(10, 38, 49, 3, "#e8b834"); rect(10, 38, 49, 1, "#fff8bc"); rect(10, 40, 49, 1, "#bc841c"); });
      for (let x = 14; x < 56; x += 6) px(x, 39, "#8a540c");
      arc(34, 39, 17, 7, PI * 1.1, PI * 1.9, "#e8b834");
      part(() => ell(34, 29, 9, 2.6, GD));
      const hop = f % 24 < 4 ? 1 : 0;
      off(0, 2 - hop, () => {
        part(() => { poly([[39, 20], [52, 15], [50, 20], [53, 22], [41, 25]], BL); });
        part(() => ell(35, 21, 9, 7.5, BL));
        part(() => ell(31, 23, 5.5, 4.5, ["#c8c4dc", "#f0f0fc", W]), "#1c60b8");
        part(() => ell(30, 14, 6.5, 6.2, BL));
        part(() => poly([[24, 13], [18, 16], [24, 17]], ["#c86c0c", "#f8a41c", "#ffd458"]));
        const w = f % 24 < 8 ? -2 : 0;
        part(() => { ell(39, 21 + w, 6, 3.6, BL.slice(0, 4), 0.4); seg(37, 21 + w, 43, 24 + w, "#c0ecff"); }, "#0c2454");
        const shut = f >= 36 && f < 39;
        if (shut) rect(27, 14, 3, 1, K); else { rect(27, 12, 3, 3, K); px(27, 12, W); }
        rect(30, 16, 2, 1, "#ff9cb0");
        path([[30, 9], [32, 7], [33, 9]], "#3490e0");
      });
      seg(32, 29, 32, 30, "#c86c0c"); seg(37, 29, 37, 30, "#c86c0c");
    });
    twinkle(f, 2, 16, 34); twinkle(f, 18, 52, 47); twinkle(f, 34, 13, 50, "#c0ecff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return porcelain_bird_trinket_box_16bit;
},
function(){
const raw_flax_linen_sheaf_16bit = (() => {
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
    const FLAX = ["#7a4c14", "#a87420", "#cc9c34", "#e8c456", "#f8e088", "#fff4c0"];
    const knot = [34, 34];
    function strand(k, top) {
      const n = 8, u = (k - 6) / 6;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const wave = sin(T * 2 - t * 3 + k * 0.5) * 2.2 * t * t;
        const spread = u * (3.5 + t * t * (top ? 15 : 18) + sin(t * 2.2) * 4);
        const y = top ? knot[1] - t * (24 - Math.abs(u) * 7 + (k % 3) * 1.2) : knot[1] + t * (26 - Math.abs(u) * 6 - (k % 3) * 1.5);
        pts.push([knot[0] + spread + wave + (top ? t * t * 3 : -t * t * 2), y]);
      }
      return pts;
    }
    for (const top of [true, false]) {
      for (const k of [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6]) {
        const p = strand(k, top);
        const c = k < 3 ? 3 : k < 7 ? 4 : k < 10 ? 2 : 1;
        part(() => {
          for (let i = 1; i < p.length; i++) cap(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 1.6 - i * 0.12, 1.6 - i * 0.12, FLAX[c]);
          for (let i = 1; i < 6; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], FLAX[Math.min(5, c + 1)]);
        }, k % 2 ? "#5c3408" : "#8a5c18");
        if (top && k % 2 === 0) {
          const e = p[8];
          part(() => ell(e[0], e[1], 2, 2.2, ["#6c3c10", "#a46c24", "#d8a448", "#f8d478"]), "#4a2808");
        }
      }
    }
    part(() => {
      ell(34, 34, 8.5, 7, FLAX.slice(0, 5));
      for (let k = -2; k <= 2; k++) { seg(27, 32 + k * 3, 41, 37 + k * 3 - 2, FLAX[1]); seg(27, 31 + k * 3, 41, 36 + k * 3 - 2, FLAX[4]); }
      for (let y = 20; y < 50; y++) for (let x = 20; x < 50; x++) {
        const u = (x - 34) / 8.5, v = (y - 34) / 7;
        if (u * u + v * v > 1) g[y * S + x] = null;
      }
    }, "#4a2808");
    part(() => { cap(27, 35, 41, 33, 2.2, 2.2, ["#8a2c24", "#bc4830", "#e87c4c"]); }, "#4a1014");
    const s = rnd(sin(T * 2));
    part(() => { cap(40, 33, 45 + s, 41, 1.2, 0.7, "#bc4830"); cap(40, 33, 49 + s, 37 + s, 1.2, 0.7, "#e87c4c"); ell(39, 33, 2.6, 2.6, ["#8a2c24", "#bc4830", "#f8a070"]); }, "#4a1014");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 24) { const x = 46 + t * 0.6, y = 9 + k * 14 + sin(t * 0.4) * 2; if (x < 62) { glint(x, y, "#fff4c0"); glint(x + 1, y, "#e8c456"); } }
    }
    twinkle(f, 4, 27, 19); twinkle(f, 20, 40, 47); twinkle(f, 34, 34, 28);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return raw_flax_linen_sheaf_16bit;
},
function(){
const chinese_bianzhong_bells_16bit = (() => {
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

  function bell(x, y, w, h, sw) {
    const BZ = ["#163c3c", "#245c54", "#36806c", "#54a884", "#96d8a8"];
    const q = v => rnd(sw * v / h);
    seg(x, y - 3, x + q(0), y, "#3a2a20");
    part(() => {
      for (let j = 0; j < h; j++) {
        const hw = w / 2 - 1.6 + j / h * 1.8;
        for (let i = -rnd(hw); i <= rnd(hw); i++) {
          const t = i / hw;
          const arch = j > h - 3 && Math.abs(i) < hw * 0.55 - (h - 1 - j);
          if (!arch) px(x + i + q(j), y + j, BZ[t < -0.6 ? 3 : t < -0.3 ? 4 : t < 0.2 ? 2 : t < 0.65 ? 1 : 0]);
        }
      }
      for (let i = -rnd(w / 2 - 2); i <= rnd(w / 2 - 2); i++) { px(x + i + q(1), y + 1, "#c89c34"); px(x + i + q(h - 4), y + h - 4, "#c89c34"); }
      for (let i = -2; i <= 2; i += 2) for (let j = 3; j < h - 5; j += 2) px(x + i + q(j), y + j, "#b8ecc0");
      px(x + q(h - 2) - 3, y + h - 2, "#f0c850");
    }, "#0c1c24");
  }
  function scene(f, T) {
    const RL = ["#4c0814", "#821220", "#b42028", "#dc4430"];
    const GD = ["#8a540c", "#c88c1c", "#f4c438", "#ffec8c"];
    for (const x of [11, 53]) part(() => { rect(x, 12, 4, 47, "#b42028"); rect(x, 12, 1, 47, "#dc4430"); rect(x + 3, 12, 1, 47, "#821220"); for (let y = 17; y < 55; y += 5) { px(x + 1, y, "#f4c438"); px(x + 2, y + 1, "#f4c438"); px(x + 1, y + 2, "#c88c1c"); } });
    for (const x of [13, 55]) part(() => { poly([[x - 6, 63], [x - 4, 57], [x + 3, 57], [x + 5, 63]], RL); rect(x - 4, 59, 8, 1, "#f4c438"); });
    for (const y of [12, 34]) part(() => { rect(10, y, 48, 5, "#b42028"); rect(10, y, 48, 1, "#ec6440"); rect(10, y + 4, 48, 1, "#6c0c1c"); for (let x = 16; x < 52; x += 6) { px(x, y + 2, "#f4c438"); px(x + 1, y + 1, "#f4c438"); px(x + 2, y + 2, "#c88c1c"); px(x + 3, y + 3, "#c88c1c"); } });
    for (const [x, m] of [[12, 1], [55, -1]]) {
      off(0, 2, () => part(() => {
        cap(x, 12, x - m * 4, 8, 3, 2.4, GD);
        cap(x - m * 3, 7, x - m * 6, 9, 2.2, 1.6, GD);
        cap(x, 8, x + m * 3, 4, 1.2, 0.5, GD);
        cap(x - m * 3, 6, x - m * 1, 3, 1, 0.5, GD);
      }, "#4a2008"));
      px(x - m * 3, 10, "#4c0814"); px(x - m * 6, 13, "#dc4430");
    }
    const bells = [[21, 20, 8, 11], [33, 20, 9, 12], [45, 20, 10, 12], [21, 42, 10, 14], [33, 42, 11, 15], [45, 42, 11, 16]];
    bells.forEach((b, i) => {
      const t = (f - i * 8 + 48) % 48;
      const sw = t < 16 ? sin(t * PI / 4) * 3 * (1 - t / 16) : 0;
      bell(b[0], b[1], b[2], b[3], sw);
      if (t < 12) {
        const d = t * 0.45;
        const cx = b[0], cy = b[1] + b[3] / 2;
        for (const m of [-1, 1]) for (let j = -3; j <= 3; j++) {
          const x = cx + m * (b[2] / 2 + 1 + d - j * j * 0.18);
          if (t < 8 || j % 2) { glint(x, cy + j, "#ffec8c"); if (Math.abs(j) < 2) glint(x + m, cy + j, "#f4b428"); }
        }
      }
    });
    part(() => ell(34, 9, 4, 3, GD), "#4a2008");
    px(34, 9, "#b42028"); px(33, 9, "#b42028");
    twinkle(f, 10, 17, 13); twinkle(f, 34, 49, 35);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return chinese_bianzhong_bells_16bit;
},
function(){
const rattlesnake_tail_rattle_16bit = (() => {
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
    const IV = ["#6c4c2c", "#9c7844", "#c8a868", "#e8d094", "#fff0c4"];
    const SK = ["#4c3020", "#785030", "#a87c48", "#d0a864"];
    const shake = [0, 2, 0, -2][f % 4];
    oy = -2;
    part(() => {
      cap(9, 58, 17, 58, 4, 6, SK);
      cap(17, 58, 24, 52, 6, 6.6, SK);
      cap(24, 52, 26, 46, 6.6, 6.2, SK);
    }, "#24140c");
    for (const [x, y] of [[11, 58], [18, 56], [24, 50]]) {
      part(() => { poly([[x, y - 4], [x + 4, y], [x, y + 3], [x - 4, y]], ["#3c2014", "#54301c", "#6c4028"]); }, "#e4c88c");
    }
    for (let i = 0; i < 26; i++) { const x = 8 + (i * 7) % 24, y = 46 + (i * 5) % 16; if (g[y * S + x] && g[y * S + x] !== K) px(x, y, i % 2 ? "#e8c884" : "#5c3c24"); }
    part(() => { cap(26, 46, 27, 43, 6.2, 6, ["#241c24", "#3c303c", "#605060"]); }, "#140c14");
    const nodes = [[29, 41, 8.6], [32.5, 36.5, 8.1], [36, 32.5, 7.5], [39.5, 28.5, 6.9], [43, 24.5, 6.2], [46.5, 21, 5.5], [50, 18, 4.8], [53, 15, 3.8]];
    const pos = nodes.map((n, i) => {
      const s = shake * Math.pow(i / 7, 1.6) * 0.9;
      return [n[0] + rnd(s * 0.75), n[1] + rnd(s * 0.75), n[2]];
    });
    pos.forEach((n, i) => {
      const [x, y, r] = n, a = -0.85;
      part(() => {
        ell(x, y, r * 0.62, r, IV, -a * 0 + 0.75);
        const ux = 0.73, uy = 0.68;
        seg(x - ux * (r - 2), y - uy * (r - 2), x + ux * (r - 2), y + uy * (r - 2), IV[1]);
        seg(x - ux * (r - 2) - 1, y - uy * (r - 2) - 1, x + ux * (r - 3) - 1, y + uy * (r - 3) - 1, IV[4]);
      }, "#3c2410");
    });
    const tip = pos[7];
    part(() => ell(tip[0] + 2.5, tip[1] - 2.5, 2.8, 2.8, IV), "#3c2410");
    const s = f % 12;
    for (let k = 0; k < 2; k++) {
      const d = ((s + k * 6) % 12) * 0.6;
      for (const [a0, a1] of [[-PI * 0.98, -PI * 0.72], [-0.02, PI * 0.26]]) {
        const r = 9 + d;
        for (let a = a0; a <= a1; a += 0.07) {
          const x = tip[0] + cos(a) * r, y = tip[1] + sin(a) * r;
          if (x > 5 && x < 61 && y > 7 && y < 63) { glint(x, y, W); glint(x - cos(a), y - sin(a), "#8c88b4"); }
        }
      }
    }
    const b = f % 2;
    seg(30 - b, 22, 36 - b, 16, "#b4b0d4"); seg(27 + b, 28, 24 + b, 32, "#b4b0d4");
    seg(51 + b, 30, 56 + b, 25, "#b4b0d4"); seg(46 - b, 38, 50 - b, 35, "#b4b0d4");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      if (t < 12) { const x = 40 + k * 6 + t * 0.2, y = 50 + (k % 2) * 5 - t * 0.5; glint(x, y, "#e8d094"); glint(x + 1, y, "#9c7844"); }
    }
    twinkle(f, 4, 29, 36); twinkle(f, 28, 42, 22);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return rattlesnake_tail_rattle_16bit;
},
function(){
const rummikub_color_tile_rack_16bit = (() => {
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
    const WD = ["#5c3414", "#8a5424", "#b87c38", "#dca458", "#f4cc84"];
    const COL = [["#a80c28", "#e83440"], ["#14489c", "#2c7ce0"], ["#b87800", "#f4b400"], ["#181420", "#44405c"]];
    function mark(x, y, s, c) {
      const [d, l] = COL[c];
      if (s === 0) { ell(x + 2.5, y + 2.5, 2.6, 2.6, d); rect(x + 2, y + 1, 2, 2, l); }
      else if (s === 1) { poly([[x + 2.5, y - 0.5], [x + 6, y + 6], [x - 1, y + 6]], d); rect(x + 2, y + 2, 2, 2, l); }
      else if (s === 2) { rect(x, y, 6, 6, d); rect(x + 1, y + 1, 3, 2, l); }
      else { poly([[x + 3, y - 1], [x + 6.5, y + 3], [x + 3, y + 7], [x - 0.5, y + 3]], d); rect(x + 2, y + 2, 2, 2, l); }
    }
    function tile(x, y, s, c, i) {
      const t = (f - i * 4 + 48) % 48;
      const hop = t < 10 ? rnd(sin(t / 10 * PI) * 6) : 0;
      part(() => {
        rect(x, y - hop + 1, 10, 14, "#fff6dc");
        rect(x + 1, y - hop, 8, 1, "#fff6dc");
        rect(x, y - hop + 1, 1, 13, W); rect(x + 1, y - hop, 8, 1, W);
        rect(x + 9, y - hop + 1, 1, 14, "#d4bc8c");
        rect(x, y - hop + 13, 10, 2, "#c8ac7c");
        mark(x + 2, y - hop + 3, s, c);
        rect(x + 4, y - hop + 11, 2, 1, COL[c][0]);
      }, "#4a2c18");
      if (t === 3 || t === 4 || t === 5) star(x + 9, y - hop, t === 4 ? 2 : 1);
    }
    part(() => {
      poly([[10, 17], [58, 17], [60, 36], [8, 36]], WD.slice(1, 4));
      rect(10, 17, 49, 2, WD[4]);
      for (let x = 14; x < 56; x += 11) seg(x, 22, x + 6, 22, WD[1]);
    });
    [[0, 0], [1, 1], [2, 2], [3, 3]].forEach(([s, c], i) => tile(12 + i * 11, 18, s, c, i));
    part(() => { rect(8, 32, 52, 7, WD[2]); rect(8, 32, 52, 2, WD[4]); rect(8, 37, 52, 2, WD[1]); });
    [[2, 0], [3, 1], [0, 2], [1, 3]].forEach(([s, c], i) => tile(12 + i * 11, 38, s, c, i + 4));
    part(() => { rect(6, 50, 56, 9, WD[2]); rect(6, 50, 56, 2, WD[4]); rect(6, 52, 56, 1, WD[3]); rect(6, 57, 56, 2, WD[1]); for (let x = 10; x < 58; x += 13) seg(x, 55, x + 7, 55, WD[1]); });
    for (const x of [4, 59]) part(() => {
      poly([[x + 1, 16], [x + 4, 16], [x + 5, 61], [x, 61]], WD);
      px(x + 2, 34, "#ffe068"); px(x + 2, 54, "#ffe068");
    });
    twinkle(f, 20, 33, 54); twinkle(f, 40, 58, 19);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return rummikub_color_tile_rack_16bit;
}
]);
