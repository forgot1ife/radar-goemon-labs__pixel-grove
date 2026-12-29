window.pixelBatch("7841-16bit",[
function(){
const cider_apple_corer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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

  const RED = ["#5a0a16", "#8c1420", "#bc222a", "#e43c34", "#ff6e54", "#ffb498"];
  const STEEL = ["#3c4660", "#66728c", "#94a2b8", "#c0cede", "#e8f4ff", "#ffffff"];
  function scene(f, a) {
    const turn = (0.5 - 0.5 * Math.cos(a)) * Math.PI;
    part(() => ell(34, 51, 10, 3, "#2a3044"));
    for (let pass = 0; pass < 2; pass++) {
      if (pass === 1) {
        part(() => {
          cyl(24, 27, 21, 24, ["#66728c", "#94a2b8", "#b4c2d6", "#e8f4ff"]);
          for (let y = 31; y < 48; y++) {
            const t = turn + 0.5 + (y - 31) * 0.03;
            if (Math.sin(t) > 0.1) {
              const x = 34 - Math.cos(t) * 8, w = Math.max(1, Math.round(Math.sin(t) * 5));
              rect(x - w / 2, y, w, 1, "#2a3044");
              px(x + w / 2, y, STEEL[5]);
            }
          }
          rect(24, 49, 21, 1, STEEL[1]); rect(24, 50, 21, 1, STEEL[4]);
        });
      }
      for (let i = 0; i < 6; i++) {
        const t = turn + i * Math.PI / 3;
        if ((Math.sin(t) >= 0) !== (pass === 1)) continue;
        const x = Math.round(34 - Math.cos(t) * 8), w = 2 + Math.round(Math.max(0, Math.sin(t)) * 2.4);
        part(() => {
          poly([[x - w, 51], [x + w + 1, 51], [x, 61]], pass ? ["#66728c", "#94a2b8", "#c0cede", "#e8f4ff"] : ["#2a3044", "#3c4660", "#525e78"]);
          if (pass) seg(x - w + 1, 52, x, 59, STEEL[5]);
        });
      }
    }
    part(() => { cyl(22, 25, 25, 4, STEEL); rect(22, 28, 25, 1, STEEL[1]); });
    part(() => cyl(29, 19, 11, 6, STEEL));
    part(() => {
      cap(16, 14, 52, 14, 8.5, 8.5, RED);
      ell(16, 14, 9.5, 9.5, RED); ell(52, 14, 9.5, 9.5, RED);
      seg(14, 8, 52, 8, RED[4]); seg(16, 7, 32, 7, RED[5]);
      ell(12, 10, 2.4, 1.8, "#ffd8c8", -0.6); ell(48, 9, 2, 1.2, "#ffd8c8");
      for (const x of [22, 25, 43, 46]) { seg(x, 7, x, 21, RED[1]); seg(x + 1, 8, x + 1, 20, RED[4]); }
    }, "#2a040c");
    const sh = f * 2 - 24;
    for (let y = 30; y < 49; y++) if (Math.abs(y - sh) < 4) { glint(26, y, "#ffffff"); glint(27, y, "#ffffff"); }
    twinkle(f, 8, 24, 55);
    twinkle(f, 24, 46, 56);
    twinkle(f, 38, 16, 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cider_apple_corer_16bit;
},
function(){
const mon_snowflake_ermine_spirit_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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

  const FUR = ["#98a4cc", "#bcc8e4", "#dce6f8", "#f4f8ff", "#ffffff"];
  const ICE = ["#1a58b0", "#2a86d8", "#50b8f4", "#98e4ff", "#e4fcff"];
  const TIP = ["#0e0a16", "#1e1828", "#352c44", "#544866"];
  function scene(f, a) {
    const hop = -Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 4);
    const w = Math.sin(a) * 2.5;
    const tail = bez([39, 52 + hop], [60, 58 + hop * 0.5], [55 + w, 40 + hop], 16);
    const tip = bez([55 + w, 40 + hop], [52 + w * 1.4, 31 + hop], [57 + w, 27 + hop], 10);
    part(() => {
      tube(tail, 5, 4.4, FUR);
      tube(tip, 4.6, 2, TIP);
    });
    part(() => { ell(22, 58 + hop, 5, 3, FUR); ell(40, 58 + hop, 6, 3.4, FUR); px(20, 59 + hop, FUR[0]); px(23, 59 + hop, FUR[0]); px(40, 60 + hop, FUR[0]); });
    part(() => {
      tube(bez([27, 34 + hop], [23 + w, 46 + hop], [36, 52 + hop], 18), 8.5, 8.5, FUR);
      ell(36, 51 + hop, 9, 7.5, FUR);
      for (const p of [[34, 45], [41, 49], [38, 55], [31, 50]]) { px(p[0], p[1] + hop, FUR[1]); px(p[0] + 1, p[1] + 1 + hop, FUR[1]); px(p[0] + 2, p[1] + hop, FUR[1]); }
    });
    part(() => {
      cap(21, 40 + hop, 14, 45 + hop + w * 0.5, 3, 2.6, FUR);
      cap(31, 42 + hop, 30, 49 + hop, 3, 2.6, FUR);
    });
    const hy = 29 + hop;
    part(() => {
      ell(13, hy - 8, 5, 6, FUR, -0.5); ell(39, hy - 8, 5, 6, FUR, 0.5);
      ell(13, hy - 8, 2.4, 3.2, "#ffa8c0", -0.5); ell(39, hy - 8, 2.4, 3.2, "#ffa8c0", 0.5);
    });
    part(() => {
      ell(26, hy, 15, 11.5, FUR);
      poly([[11, hy + 1], [8, hy + 6], [15, hy + 8]], FUR[2]);
      poly([[41, hy + 1], [44, hy + 6], [37, hy + 8]], FUR[1]);
    });
    const shut = f >= 30 && f < 33;
    for (const x of [18, 32]) {
      if (shut) { rect(x - 1, hy + 1, 5, 1, K); px(x - 2, hy, K); px(x + 4, hy, K); }
      else {
        rect(x, hy - 2, 3, 6, "#14285a"); rect(x - 1, hy - 1, 5, 4, "#14285a");
        rect(x, hy + 1, 3, 2, "#2a86d8"); rect(x, hy - 1, 2, 2, W); px(x + 2, hy + 3, "#98e4ff");
      }
    }
    ell(14, hy + 5, 2.6, 1.6, "#ffb4cc"); ell(38, hy + 5, 2.6, 1.6, "#ffb4cc");
    rect(25, hy + 4, 3, 2, "#e86a8c"); px(26, hy + 6, K);
    path([[23, hy + 7], [24, hy + 8], [26, hy + 7], [28, hy + 8], [29, hy + 7]], K);
    const cy = hy - 14;
    part(() => {
      for (let k = 0; k < 6; k++) {
        const t = k * Math.PI / 3 - Math.PI / 2, ux = Math.cos(t), uy = Math.sin(t);
        seg(26, cy, 26 + ux * 8, cy + uy * 8, ICE[3]);
        seg(27, cy, 27 + ux * 7, cy + uy * 7, ICE[2]);
        for (const side of [-0.8, 0.8]) seg(26 + ux * 5, cy + uy * 5, 26 + ux * 5 + Math.cos(t + side) * 3, cy + uy * 5 + Math.sin(t + side) * 3, ICE[3]);
        px(26 + ux * 8, cy + uy * 8, ICE[4]);
      }
      ell(26, cy, 3.4, 3.4, ICE);
      px(25, cy - 1, W);
    }, "#0c2c68");
    for (let i = 0; i < 12; i++) {
      const t = ((f + i * 4) % 48) / 48;
      const x = [8, 11, 48, 55, 59, 52, 9, 8, 44, 58, 12, 48][i] + Math.sin(t * Math.PI * 4 + i) * 1.6;
      const y = 6 + ((i * 17) % 40) + t * 14;
      if (t < 0.85) {
        glint(x, y, "#50b8f4");
        if (i % 2 === 0 && t > 0.15 && t < 0.65) { glint(x - 1, y, "#98e4ff"); glint(x + 1, y, "#98e4ff"); glint(x, y - 1, "#98e4ff"); glint(x, y + 1, "#2a86d8"); }
      }
    }
    twinkle(f, 4, 33, cy + 1, "#50b8f4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mon_snowflake_ermine_spirit_16bit;
},
function(){
const ocho_domino_train_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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

  const WOOD = ["#5a2c12", "#85461c", "#ab642a", "#cd8a42", "#eab468"];
  const TILE = ["#a8a494", "#d8d4c4", "#f4f0e4", "#ffffff"];
  const PIPS = [[], [[1, 1]], [[0, 0], [2, 2]], [[0, 0], [1, 1], [2, 2]], [[0, 0], [2, 0], [0, 2], [2, 2]], [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]]];
  const PCOL = ["#000000", "#c82828", "#1c8a3c", "#1c5ac0", "#8a2c9c", "#d06a08", "#251728"];
  function pips(x, y, n) {
    for (const p of PIPS[n]) { px(x + p[0] * 2, y + p[1] * 2, PCOL[n]); }
  }
  function domino(x, y, vert, n, m) {
    const w = vert ? 9 : 15, h = vert ? 15 : 9;
    part(() => {
      rect(x, y + 1, w, h - 2, TILE[2]); rect(x + 1, y, w - 2, h, TILE[2]);
      rect(x + 1, y, w - 2, 1, TILE[3]); rect(x + 1, y + h - 1, w - 2, 1, TILE[0]); rect(x + w - 1, y + 1, 1, h - 2, TILE[1]);
      if (vert) { rect(x + 2, y + 7, 5, 1, "#8a7c68"); pips(x + 2, y + 1, n); pips(x + 2, y + 9, m); }
      else { rect(x + 7, y + 2, 1, 5, "#8a7c68"); pips(x + 1, y + 2, n); pips(x + 9, y + 2, m); }
    });
  }
  function scene(f, a) {
    domino(14, 6, true, 3, 5);
    domino(14, 21, true, 6, 3);
    domino(5, 46, true, 2, 4);
    domino(16, 48, true, 5, 2);
    domino(30, 30, false, 6, 4);
    domino(46, 30, false, 4, 1);
    domino(27, 47, true, 6, 1);
    domino(37, 52, false, 1, 3);
    part(() => {
      poly([[11, 34], [23, 34], [30, 40], [30, 45], [23, 51], [11, 51], [5, 45], [5, 40]], ["#5a2c12", "#85461c", "#ab642a"]);
    });
    part(() => {
      poly([[11, 32], [23, 32], [30, 38], [30, 43], [23, 49], [11, 49], [5, 43], [5, 38]], WOOD);
      ell(17.5, 40.5, 6, 4.6, WOOD[1]); ell(17.5, 40.5, 4.4, 3.2, ["#981c28", "#c83030", "#ec5040", "#ff8466"]);
      for (const p of [[17, 34], [25, 36], [27, 41], [25, 45], [17, 46], [9, 45], [7, 40], [9, 36]]) { rect(p[0], p[1], 2, 2, "#4a2410"); px(p[0], p[1], "#e8c45c"); }
    });
    const stops = [[30, 30], [38, 30], [46, 30], [51, 30]];
    let x, y, t = f % 48;
    if (t < 27) {
      const k = Math.floor(t / 9), u = Math.min(1, (t % 9) / 6);
      x = stops[k][0] + (stops[k + 1][0] - stops[k][0]) * u;
      y = stops[k][1] - Math.sin(u * Math.PI) * 4;
    } else if (t < 37) {
      x = 51; y = 30;
    } else {
      const u = (t - 36) / 12;
      x = 51 - 21 * u;
      y = 30 - Math.sin(u * Math.PI) * 14;
    }
    x = Math.round(x); y = Math.round(y);
    part(() => {
      cyl(x, y - 4, 11, 6, ["#8c1420", "#c8282c", "#ee4a3c", "#ff8a6a"]);
      rect(x, y - 11, 5, 8, "#c8282c"); rect(x - 1, y - 12, 7, 2, "#8c1420");
      rect(x + 1, y - 9, 3, 3, "#b4ecfc"); px(x + 1, y - 9, W);
      rect(x + 7, y - 8, 3, 4, "#2c2638"); rect(x + 6, y - 9, 5, 2, "#e8c45c");
      rect(x + 5, y - 3, 6, 1, "#ffd860"); px(x + 10, y - 2, "#fff4b0");
    });
    part(() => {
      ell(x + 2, y + 2, 2.6, 2.6, ["#2c2638", "#4a4458"]); ell(x + 8, y + 2, 2.4, 2.4, ["#2c2638", "#4a4458"]);
      px(x + 2, y + 2, "#e8c45c"); px(x + 8, y + 2, "#e8c45c");
    });
    if (t < 37) {
      for (let k = 0; k < 2; k++) {
        const v = (f + k * 6) % 12;
        const r = 1 + (v >> 2);
        part(() => ell(x + 8 - v * 0.6, y - 13 - v * 0.7, r, r, ["#b8c0d4", "#e4ecf8", "#ffffff"]), "#6a6488");
      }
    }
    if (t >= 27 && t < 37) { star(58, 18, [1, 2, 3, 3, 2, 2, 3, 2, 1, 0][t - 27]); }
    twinkle(f, 14, 36, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ocho_domino_train_16bit;
},
function(){
const countertop_dish_dryer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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

  const SHELL = ["#8c94ac", "#b4bed0", "#d8e0ec", "#f2f6fc", "#ffffff"];
  const BLUE = ["#1c4c9c", "#2c6cc4", "#4a98e4", "#8ac8ff"];
  function scene(f, a) {
    part(() => { rect(11, 59, 8, 3, "#4a5068"); rect(49, 59, 8, 3, "#4a5068"); });
    part(() => ell(34, 9, 6, 4, SHELL));
    part(() => {
      ell(34, 40, 27, 29, "#c4e4f8");
      for (let y = 46; y < 68; y++) for (let x = 0; x < S; x++) g[y * S + x] = undefined;
      for (let y = 11; y < 46; y++) for (let x = 7; x < 62; x++) {
        if (!g[y * S + x]) continue;
        const u = (x - 34) / 27, v = (y - 40) / 29, d = u * u + v * v;
        if (d < 0.72) g[y * S + x] = d < 0.4 && y > 24 ? "#eaf8ff" : "#d8f0ff";
        else if (d > 0.86) g[y * S + x] = u + v < -0.3 ? "#e8faff" : u > 0.45 ? "#7ab0dc" : "#9cccec";
      }
    });
    part(() => {
      ell(25, 32, 10, 13, SHELL);
      ell(26, 32, 8, 11, "#7c8aa8");
      ell(26.5, 32.5, 7, 10, ["#d8e0ec", "#f2f6fc", "#ffffff"]);
      ell(26, 32, 4.6, 7, "#9cb0d0");
      ell(26.5, 32.5, 3.8, 6, ["#c4d2e8", "#e4ecf8", "#f8fbff"]);
      for (let k = 0; k < 12; k++) px(26.5 + Math.cos(k * Math.PI / 6) * 5.8, 32.5 + Math.sin(k * Math.PI / 6) * 8.5, BLUE[1]);
    }, "#2c3c60");
    part(() => {
      tube(bez([50, 30], [59, 34], [50, 40], 12), 2, 2, ["#b02c38", "#e8504c", "#ff8c7c"]);
    }, "#3c1420");
    part(() => {
      cyl(39, 27, 13, 17, ["#b02c38", "#d83c40", "#f4645c", "#ff9c8c"]);
      ell(45, 27, 6.5, 2.4, "#ffc4b8"); ell(45, 27, 4.6, 1.4, "#8c1c2c");
      ell(45, 36, 2.6, 2.6, "#ffffff"); px(45, 36, "#ffd020");
    }, "#3c1420");
    part(() => {
      for (const x of [15, 22, 30, 37, 54]) seg(x, 42, x, 47, "#c4d2e0");
      rect(11, 45, 47, 2, "#8a98b0");
    });
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const y0 = 43 - t * 24, x0 = [16, 37, 52][k];
      for (let i = 0; i < 9; i++) {
        const y = y0 - i, x = x0 + Math.sin(i * 0.75 + a * 2 + k) * 2.4;
        if (y > 14) { glint(x, y, i < 2 ? "#ffd060" : "#ff9438"); if (i > 1 && i < 7) glint(x + 1, y, "#ffc888"); }
      }
    }
    for (const q of bez([11, 34], [13, 18], [28, 14], 30)) { glint(q[0], q[1], "#ffffff"); glint(q[0] + 1, q[1], "#ffffff"); }
    glint(11, 38, "#ffffff"); glint(11, 39, "#ffffff"); glint(32, 14, "#ffffff");
    part(() => {
      poly([[5, 46], [63, 46], [60, 60], [8, 60]], ["#b4bed0", "#d8e0ec", "#f2f6fc"]);
      rect(5, 46, 59, 2, "#ffffff"); rect(8, 57, 53, 2, "#8c94ac");
      for (let x = 12; x < 25; x += 3) rect(x, 51, 1, 5, "#6c748c");
    });
    part(() => {
      rect(29, 50, 17, 6, "#24304c");
      for (let i = 0; i < 6; i++) rect(31 + i * 2, 52, 1, 2, i <= Math.floor(f / 8) ? "#6cf0b0" : "#3c5070");
    });
    part(() => { ell(53, 53, 3.6, 3.6, BLUE); px(52, 51, W); });
    twinkle(f, 6, 21, 27, "#8ac8ff");
    twinkle(f, 22, 50, 29);
    twinkle(f, 36, 31, 39, "#8ac8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return countertop_dish_dryer_16bit;
},
function(){
const chalk_compass_wood_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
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

  const PALE = ["#96683c", "#c09458", "#e4c284", "#f6deac", "#fff4d4"];
  const BRASS = ["#7a5008", "#b88418", "#e8b838", "#ffe478", "#fff8c8"];
  function scene(f, a) {
    const u = 0.5 - 0.5 * Math.cos(a);
    const th = 0.25 + u * 0.24;
    const hx = 34, hy = 14, L = 40;
    const lx = hx - Math.sin(th) * L, ly = hy + Math.cos(th) * L;
    const rx = hx + Math.sin(th) * L, ry = hy + Math.cos(th) * L;
    const arc = bez([14, 57], [34, 66], [rx, ry + 5], 40);
    for (let i = 0; i < arc.length; i++) {
      const p = arc[i];
      px(p[0], p[1], i % 7 === 3 ? "#c4d0e4" : "#ffffff");
      if (i > 8) px(p[0], p[1] + 1, "#c4d0e4");
    }
    part(() => cyl(31, 5, 7, 8, PALE));
    part(() => {
      cap(hx - 2, hy, lx, ly, 3.6, 2.8, PALE);
      seg(hx - 3, hy + 6, lx - 1, ly - 6, PALE[4]);
      seg(hx - 1, hy + 10, lx + 1, ly - 8, PALE[1]);
    });
    part(() => {
      cap(hx + 2, hy, rx, ry - 3, 3.6, 2.8, PALE);
      seg(hx + 1, hy + 6, rx - 2, ry - 9, PALE[4]);
      seg(hx + 3, hy + 10, rx, ry - 11, PALE[1]);
    });
    part(() => {
      ell(lx, ly + 2, 3, 2.6, ["#5a1018", "#98202c", "#d04444"]);
      ell(lx, ly + 5, 6, 3, ["#3c0a12", "#7a1822", "#b83038", "#e86860"]);
      px(lx - 3, ly + 4, "#ffa498");
    });
    part(() => {
      cyl(Math.round(rx) - 3, Math.round(ry) - 3, 7, 10, ["#aab4cc", "#d4dcec", "#f4f8ff", "#ffffff"]);
      rect(rx - 2, ry + 7, 5, 1, "#ffffff"); rect(rx - 1, ry + 8, 3, 1, "#d4dcec");
    });
    part(() => {
      cyl(Math.round(rx) - 4, Math.round(ry) - 5, 9, 5, BRASS);
      ell(rx + 5, ry - 2.5, 2, 2, BRASS);
    });
    part(() => {
      const k = 17, s = Math.sin(th) * k, c = hy + Math.cos(th) * k;
      cap(hx - s, c, hx + s, c, 1.4, 1.4, BRASS);
      ell(hx, c, 2.4, 2.4, BRASS);
    });
    part(() => { ell(hx, hy, 7, 7, BRASS); ell(hx, hy, 3.2, 3.2, ["#7a5008", "#b88418", "#e8b838"]); seg(hx - 2, hy - 2, hx + 2, hy + 2, "#5a3804"); px(hx - 4, hy - 3, W); px(hx - 3, hy - 4, W); });
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      glint(rx + (i % 2 ? 1 : -1) * (4 + t * 6), ry + 6 - Math.sin(t * Math.PI) * 6 + (i % 3), t < 0.6 ? "#ffffff" : "#aab4cc");
    }
    twinkle(f, 8, 30, 10);
    twinkle(f, 28, 52, 24);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return chalk_compass_wood_16bit;
},
function(){
const sheet_music_cabinet_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  function note(x, y, c) {
    part(() => {
      ell(x, y + 5, 2.2, 1.7, c);
      rect(x + 2, y - 1, 1, 6, c);
      rect(x + 3, y - 1, 2, 2, c);
      px(x + 4, y + 1, c);
    });
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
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

  const MAH = ["#38100c", "#5c1e14", "#82301c", "#a84a28", "#cc6c38", "#ec9854"];
  function scene(f, a) {
    part(() => {
      tube(bez([20, 52], [11, 55], [17, 58], 10), 3.2, 1.6, MAH);
      tube(bez([17, 58], [19, 60], [14, 60], 6), 1.6, 1.8, MAH);
      tube(bez([48, 52], [57, 55], [51, 58], 10), 3.2, 1.6, MAH);
      tube(bez([51, 58], [49, 60], [54, 60], 6), 1.6, 1.8, MAH);
    });
    part(() => {
      cyl(18, 10, 32, 44, MAH);
      rect(18, 51, 32, 1, MAH[4]);
      poly([[24, 54], [44, 54], [39, 57], [34, 55], [29, 57]], MAH[2]);
    });
    part(() => { cyl(15, 7, 38, 5, MAH); rect(15, 7, 38, 1, MAH[5]); rect(15, 11, 38, 1, MAH[1]); });
    const t = f % 48;
    const open = t < 10 ? 0 : t < 20 ? (t - 10) / 10 : t < 32 ? 1 : t < 42 ? 1 - (t - 32) / 10 : 0;
    const o = Math.round(open * 6);
    const drawer = (i, dy) => {
      const y = 12 + i * 4 + dy;
      rect(21, y, 26, 3, MAH[3]);
      rect(21, y, 26, 1, MAH[5]);
      rect(21, y + 2, 26, 1, MAH[2]);
      px(22, y + 1, MAH[4]); px(23, y + 1, MAH[4]);
      rect(32, y + 1, 4, 1, "#ffd860"); px(32, y + 1, "#fff8c8"); px(35, y + 1, "#a87810"); rect(32, y + 2, 4, 1, "#5c3408");
    };
    part(() => {
      for (let i = 0; i < 10; i++) { rect(20, 11 + i * 4, 28, 1, MAH[0]); drawer(i, 0); }
      rect(20, 51, 28, 1, MAH[0]);
      if (o > 0) rect(21, 28, 26, 3, "#1c0806");
    });
    if (o > 0) {
      part(() => {
        poly([[21, 28], [47, 28], [50, 28 + o], [18, 28 + o]], ["#5c1e14", "#82301c"]);
        poly([[23, 28], [45, 28], [47, 27 + o], [21, 27 + o]], "#f8f0d8");
        for (let y = 29; y < 27 + o; y += 2) rect(25, y, 18, 1, "#8c8478");
        if (o > 3) { px(29, 29, K); px(30, 29, K); px(38, 31, K); px(39, 31, K); }
      });
      part(() => {
        rect(18, 28 + o, 33, 4, MAH[3]); rect(18, 28 + o, 33, 1, MAH[5]); rect(18, 31 + o, 33, 1, MAH[1]);
        rect(31, 29 + o, 6, 2, "#ffd860"); rect(31, 29 + o, 2, 1, "#fff8c8"); rect(33, 30 + o, 4, 1, "#a87810");
      });
    }
    part(() => {
      poly([[19, 5], [36, 4], [37, 7], [20, 7]], "#f8f0d8");
      seg(22, 5, 34, 4, "#8c8478"); px(25, 5, K); px(30, 4, K);
    });
    part(() => {
      cyl(42, 5, 7, 2, ["#1c4c9c", "#2c6cc4", "#6cb0f0"]);
      ell(43, 4.6, 2, 1.6, "#ff7a9a"); ell(47, 4.4, 1.8, 1.4, "#ffd860"); px(45, 4, "#5cb438");
    });
    if (t >= 16 && t < 40) {
      const v = t - 16;
      note(54 + Math.round(Math.sin(v / 4)), 30 - Math.floor(v * 0.8), "#4a98e4");
      if (v > 6) note(9 + Math.round(Math.sin(v / 3)), 36 - Math.floor(v * 0.8), "#e8506c");
    }
    twinkle(f, 4, 19, 14);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sheet_music_cabinet_16bit;
},
function(){
const parking_ticket_validator_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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

  const YEL = ["#8a5004", "#c07c08", "#eca810", "#ffcc18", "#ffe458", "#fff6a8"];
  const METAL = ["#323850", "#525c74", "#7c889e", "#b0bccc", "#e4ecf4"];
  function scene(f, a) {
    const t = f % 48;
    part(() => { cyl(18, 58, 32, 5, METAL); rect(18, 58, 32, 1, METAL[4]); });
    part(() => cyl(27, 52, 14, 7, METAL));
    part(() => {
      cyl(14, 9, 40, 44, ["#c07c08", "#eca810", "#ffcc18", "#ffd838"]);
      rect(14, 9, 40, 2, YEL[5]); rect(51, 11, 3, 42, YEL[1]); rect(14, 50, 40, 3, YEL[1]);
      for (let x = 16; x < 52; x++) for (let y = 46; y < 50; y++) px(x, y, (x + y) % 8 < 4 ? "#342a40" : YEL[3]);
      for (const p of [[17, 13], [49, 13], [17, 42], [49, 42]]) { rect(p[0], p[1], 2, 2, METAL[2]); px(p[0], p[1], METAL[4]); }
    });
    part(() => { cyl(17, 5, 34, 5, METAL); rect(17, 5, 34, 1, METAL[4]); });
    const lit = t >= 22 && t < 42;
    part(() => {
      rect(21, 14, 26, 11, "#10283c"); rect(22, 15, 24, 9, lit ? "#1c6448" : "#1c3c5c");
      if (lit) {
        path([[29, 19], [32, 22], [39, 16]], "#a0ffc0"); path([[29, 20], [32, 23], [39, 17]], "#a0ffc0");
      } else {
        for (let i = 0; i < 5; i++) rect(25 + i * 4, 19, 2, 2, Math.floor(f / 4) % 5 === i ? "#b4ecfc" : "#4a7ca8");
      }
      seg(23, 16, 27, 16, "#8ac8ff");
    });
    part(() => {
      ell(42, 30, 3.8, 3.8, METAL);
      ell(42, 30, 2.4, 2.4, lit ? ["#1c9c40", "#40e468", "#c0ffc8"] : ["#14402c", "#206040", "#388860"]);
    });
    if (lit) {
      for (const p of [[42, 24], [48, 30], [46, 26], [46, 34], [38, 26]]) if ((t >> 1) % 2 === 0) { glint(p[0], p[1], "#40e468"); }
    }
    part(() => {
      rect(21, 28, 14, 2, "#c82828"); rect(23, 31, 10, 1, "#8a5004");
      poly([[25, 26], [31, 26], [28, 29]], "#c82828");
    }, null);
    part(() => { cyl(19, 35, 30, 7, METAL); rect(19, 35, 30, 1, METAL[4]); });
    rect(23, 37, 22, 3, "#10101c"); rect(23, 40, 22, 1, METAL[4]);
    let ty;
    if (t < 8) ty = 46;
    else if (t < 20) ty = 46 - Math.round((t - 8) * 0.75);
    else if (t < 24) ty = 37;
    else if (t < 34) ty = 37 + Math.round((t - 24) * 0.9);
    else ty = 46;
    const bottom = ty + 17;
    part(() => {
      for (let y = Math.max(39, ty); y <= Math.min(62, bottom); y++) rect(26, y, 16, 1, "#ffffff");
      for (let y = Math.max(39, ty); y <= Math.min(62, bottom); y++) { px(40, y, "#d4dcec"); px(41, y, "#c4cce0"); }
      for (let y = ty + 4; y < ty + 9; y += 2) if (y > 39) rect(29, y, 9, 1, "#7c889e");
      if (ty + 11 > 39) rect(28, ty + 11, 12, 3, "#4a98e4");
      if (t >= 24 && ty + 2 > 39) { ell(34, ty + 2, 1.5, 1.5, K); }
    });
    rect(24, 38, 20, 1, "#2a2a40");
    if (t >= 21 && t < 27) {
      const d = t - 21;
      for (const s of [-1, 1]) {
        seg(34 + s * (19 + d / 2), 38, 34 + s * (22 + d / 2), 38, "#ffffff");
        seg(34 + s * (18 + d / 2), 34 - d / 3, 34 + s * (20 + d / 2), 32 - d / 3, "#ffe458");
        seg(34 + s * (18 + d / 2), 42 + d / 3, 34 + s * (20 + d / 2), 44 + d / 3, "#ffe458");
      }
    }
    twinkle(f, 4, 19, 11);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return parking_ticket_validator_16bit;
},
function(){
const hydra_budding_polyp_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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

  const POLYP = ["#2a6a44", "#3c9458", "#60bc70", "#94dc8c", "#c8f4ae", "#eeffd4"];
  const ARM = ["#3c9458", "#70c878", "#b0eca0", "#e4fccc"];
  const PEB = ["#3c3848", "#585466", "#7c7688", "#a8a0ac", "#d0c8cc"];
  function arms(cx, cy, list, len, a, r0, r1, phase) {
    for (let i = 0; i < list.length; i++) {
      const d = list[i], s = Math.sin(a + phase + i * 1.3), c = Math.cos(a * 2 + i + phase);
      const ux = Math.cos(d), uy = Math.sin(d);
      const m = [cx + ux * len * 0.65 - uy * s * len * 0.28, cy + uy * len * 0.65 + ux * s * len * 0.28];
      const e = [cx + ux * len + uy * s * len * 0.2 + c * 1.5, cy + uy * len - ux * s * len * 0.2 + c];
      const q = bez([cx, cy], m, e, 18);
      part(() => {
        tube(q, r0, r1, ARM);
        for (let k = 5; k < 18; k += 4) px(q[k][0], q[k][1], "#f4ffe0");
        ell(q[18][0], q[18][1], r1 + 0.5, r1 + 0.5, ARM[3]);
      }, "#123c2c");
    }
  }
  function scene(f, a) {
    const sway = Math.sin(a) * 2.2;
    const head = [31 + sway, 28];
    part(() => {
      ell(28, 59, 13, 3.6, PEB); ell(43, 60, 7, 2.6, PEB); ell(16, 60, 5, 2.4, PEB);
      for (let i = 0; i < 12; i++) px(18 + (i * 11) % 24, 58 + (i * 5) % 4, i % 2 ? PEB[1] : PEB[4]);
    });
    arms(head[0], head[1] - 2, [-3.05, -2.4, -1.75, -1.25, -0.65, 0.02], 19, a, 1.9, 1.1, 0);
    part(() => {
      const q = bez([28, 57], [31 - sway, 44], head, 24);
      tube(q, 4.4, 6, POLYP);
      ell(28, 57, 7, 3, POLYP);
      ell(head[0], head[1], 7, 5.4, POLYP);
      for (let i = 3; i < 23; i += 3) { px(q[i][0] + 1, q[i][1], POLYP[1]); px(q[i][0] - 2, q[i][1] + 1, POLYP[5]); px(q[i][0] + 3, q[i][1] + 2, POLYP[1]); }
      tube(q.slice(6, 20), 1.2, 1.6, "#d8c060");
    }, "#123c2c");
    part(() => { ell(head[0], head[1] - 3, 3.4, 2.4, ["#60bc70", "#c8f4ae", "#eeffd4"]); px(head[0], head[1] - 3, "#2a6a44"); }, "#2a6a44");
    const grow = 0.5 - 0.5 * Math.cos(a);
    const bx = 42 + grow * 6, by = 44 - grow * 4;
    const root = [31, 46];
    arms(bx, by, [-2.0, -0.95, 0.05, 0.95], 5 + grow * 7, a, 1.1, 0.8, 2);
    part(() => {
      tube(bez(root, [39, 49], [bx, by], 12), 2.8, 2 + grow * 2.2, POLYP);
      ell(bx, by, 2.6 + grow * 2.4, 2.4 + grow * 2, POLYP);
      px(bx - 1, by - 2, POLYP[5]); px(bx, by - 2, POLYP[5]);
      px(36, 48, "#d8c060"); px(39, 47, "#d8c060");
    }, "#123c2c");
    part(() => {
      tube(bez([12, 59], [6 + sway, 52], [10 - sway * 0.5, 40], 12), 2, 1, ["#1c5a50", "#2c8870", "#54b890"]);
      tube(bez([54, 60], [60 - sway, 56], [57 + sway * 0.5, 49], 10), 1.8, 1, ["#1c5a50", "#2c8870", "#54b890"]);
    });
    for (let i = 0; i < 5; i++) {
      const t = ((f + i * 48 / 5) % 48) / 48;
      const x = [8, 58, 52, 14, 60][i] + Math.sin(t * Math.PI * 4 + i) * 1.5;
      const y = [34, 40, 58, 52, 30][i] - t * 22;
      for (const q of [[0, -1], [-1, 0], [1, 0], [0, 1]]) glint(x + q[0], y + q[1], "#5cc0ec");
      glint(x, y, "#e4fcff");
    }
    twinkle(f, 20, 44, 57);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hydra_budding_polyp_16bit;
},
function(){
const animal_ribbon_seal_ring_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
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

  const FUR = ["#0e0b16", "#1c1828", "#2e2a40", "#46425c", "#6a6888"];
  const RIB = ["#b4bcd4", "#dce2f0", "#ffffff"];
  function band(fn, ramp) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!g[i] || !fn(x, y)) continue;
      const k = FUR.indexOf(g[i]);
      g[i] = k >= 3 ? ramp[2] : k >= 1 ? ramp[1] : ramp[0];
    }
  }
  function scene(f, a) {
    const puff = 0.5 - 0.5 * Math.cos(a * 2);
    const lift = Math.round((0.5 - 0.5 * Math.cos(a)) * 3);
    const flap = Math.round(Math.sin(a * 2) * 2);
    part(() => {
      cap(51, 47, 58, 45, 6, 3, FUR);
      poly([[55, 44], [61, 33 - flap], [60, 43], [62, 46], [57, 49]], FUR);
      poly([[55, 47], [62, 51 + flap], [59, 53], [53, 50]], ["#0e0b16", "#1c1828", "#2e2a40"]);
    });
    part(() => {
      cap(44, 48, 52, 55, 4, 3, FUR);
      band((x, y) => x > 45 && x < 49, RIB);
    });
    part(() => {
      ell(37, 45, 18 + puff, 12 + puff, FUR);
      cap(37, 45, 53, 47, 11, 6, FUR);
      cap(24, 29 - lift, 33, 43, 10, 12, FUR);
      band((x, y) => {
        const u = x + (y - 45) * (y - 45) / 26;
        return u >= 44 && u < 48;
      }, RIB);
      band((x, y) => {
        const d = (x - 24) * 0.55 + (y - (29 - lift)) * 0.84;
        return d >= 11 && d < 15 && x < 46;
      }, RIB);
      band((x, y) => Math.hypot((x - 34) / 9.5, (y - 46) / 7.5) < 1.22 && Math.hypot((x - 34) / 9.5, (y - 46) / 7.5) > 0.82, RIB);
    });
    part(() => {
      cap(31, 46, 24, 56, 5, 3.4, FUR);
      cap(24, 56, 16, 58 + Math.round(puff), 3.4, 2.4, FUR);
      band((x, y) => y >= 50 && y < 54 && x > 19, RIB);
      seg(15, 57 + Math.round(puff), 17, 59 + Math.round(puff), FUR[0]); seg(19, 57, 20, 59, FUR[0]);
    });
    const hy = 23 - lift;
    part(() => {
      ell(21, hy, 13, 11.5, FUR);
      ell(14, hy + 5, 7, 5, FUR);
      ell(18, hy - 6, 4, 2, FUR[4], -0.4);
    });
    part(() => { ell(10, hy + 5, 4, 3.4, ["#46425c", "#6a6888", "#9896b0"]); ell(17, hy + 6, 4.4, 3.4, ["#46425c", "#6a6888", "#9896b0"]); }, FUR[0]);
    rect(12, hy + 2, 4, 2, "#05030a"); px(12, hy + 2, "#8a88a8");
    path([[13, hy + 4], [13, hy + 7], [11, hy + 8]], FUR[0]); path([[13, hy + 7], [15, hy + 8]], FUR[0]);
    for (const p of [[8, 5], [9, 6], [18, 5], [19, 7]]) px(p[0], hy + p[1], "#2e2a40");
    const shut = f >= 34 && f < 38;
    for (const x of [15, 25]) {
      if (shut) { path([[x - 2, hy - 1], [x, hy], [x + 2, hy - 1]], "#dce2f0"); }
      else {
        ell(x, hy - 1, 2.8, 3.2, "#dce2f0"); ell(x, hy - 1, 2, 2.4, "#05030a");
        rect(x - 1, hy - 3, 2, 2, W); px(x + 1, hy + 1, "#8ac8ff");
      }
    }
    ell(29, hy + 4, 2.6, 1.5, "#d8647c");
    for (const s of [[7, 3, 4, 2], [7, 7, 4, 9], [22, 6, 25, 6], [22, 8, 25, 10]]) {
      for (const q of bez([s[0], hy + s[1]], [(s[0] + s[2]) / 2, hy + s[1]], [s[2], hy + s[3]], 6)) glint(q[0], q[1], "#c4cce4");
    }
    part(() => {
      poly([[7, 62], [12, 59], [52, 58], [61, 61], [56, 63], [12, 63]], ["#7ab8e4", "#b4e0fa", "#e4f6ff", "#ffffff"]);
      seg(16, 60, 28, 60, "#ffffff"); seg(38, 61, 50, 61, "#ffffff");
    }, "#2c5080");
    twinkle(f, 12, 45, 24, "#8ac8ff");
    twinkle(f, 32, 56, 29, "#8ac8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return animal_ribbon_seal_ring_16bit;
},
function(){
const toy_accordion_mini_kids_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  let g = base;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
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
  function cyl(x, y, w, h, r) {
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w * 2 - 1;
      const c = tone(r, Math.floor(Math.max(0, Math.cos((u + 0.4) * 1.15)) * r.length));
      for (let j = 0; j < h; j++) px(x + i, y + j, c);
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function bez(a, b, c, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([s * s * a[0] + 2 * s * t * b[0] + t * t * c[0], s * s * a[1] + 2 * s * t * b[1] + t * t * c[1]]);
    }
    return out;
  }
  function tube(p, r0, r1, r) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, r);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
  function note(x, y, c) {
    part(() => {
      ell(x, y + 5, 2.2, 1.7, c);
      rect(x + 2, y - 1, 1, 6, c);
      rect(x + 3, y - 1, 2, 2, c);
      px(x + 4, y + 1, c);
    });
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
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

  const RED = ["#5a0a16", "#8c1420", "#c0242c", "#e84038", "#ff7458", "#ffb498"];
  const PAPER = ["#98a0bc", "#c4ccdc", "#e8ecf6", "#ffffff"];
  function body(x, y, left) {
    part(() => {
      cyl(x + 1, y, 13, 37, ["#8c1420", "#c0242c", "#e84038", "#ff6048"]);
      rect(x, y + 1, 15, 35, "#c0242c");
      cyl(x + 1, y + 1, 13, 35, ["#8c1420", "#c0242c", "#e84038", "#ff6048"]);
      rect(x + 1, y + 1, 13, 1, RED[5]); rect(x, y + 2, 1, 33, RED[4]); rect(x + 14, y + 2, 1, 33, RED[1]); rect(x + 1, y + 35, 13, 1, RED[1]);
      for (const p of [[2, 2], [11, 2], [2, 33], [11, 33]]) { rect(x + p[0], y + p[1], 2, 2, "#ffd860"); px(x + p[0], y + p[1], "#fff8c8"); }
    }, "#2a040c");
  }
  function button(x, y, down) {
    part(() => {
      ell(x, y + down, 2.4, 2.4, PAPER);
      px(x - 1, y - 1 + down, W);
    }, "#3c0810");
  }
  function scene(f, a) {
    const s = 0.5 - 0.5 * Math.cos(a * 2);
    const half = Math.round(7 + s * 8);
    const y = 21;
    const lx = 34 - half - 14, rx = 34 + half;
    part(() => {
      const x0 = 34 - half, x1 = 34 + half - 1, w = x1 - x0 + 1;
      for (let x = x0; x <= x1; x++) {
        const p = (x - x0) / w * 5, v = p - Math.floor(p);
        const tri = Math.abs(v - 0.5) * 2;
        const top = y + 2 + Math.round(tri * 3);
        const c = v < 0.2 ? PAPER[1] : v < 0.5 ? PAPER[3] : v < 0.8 ? PAPER[2] : PAPER[0];
        for (let j = top; j <= y + 37 - (top - y); j++) px(x, j, c);
        px(x, top, "#e84038"); px(x, top + 1, "#c0242c");
        px(x, y + 37 - (top - y), "#e84038"); px(x, y + 36 - (top - y), "#c0242c");
      }
    }, "#3c2444");
    body(lx, y, true);
    body(rx, y, false);
    part(() => {
      tube(bez([lx + 3, y], [lx + 7, y - 9], [lx + 11, y], 14), 1.6, 1.6, ["#5c2c10", "#9a5424", "#d8904c"]);
      tube(bez([rx + 3, y], [rx + 7, y - 9], [rx + 11, y], 14), 1.6, 1.6, ["#5c2c10", "#9a5424", "#d8904c"]);
    });
    const beat = Math.floor(f / 6) % 4;
    for (let j = 0; j < 4; j++) {
      button(rx + 5, y + 8 + j * 7, beat === j ? 1 : 0);
      button(rx + 10, y + 11 + j * 7, beat === (j + 2) % 4 ? 1 : 0);
    }
    part(() => {
      rect(lx + 3, y + 7, 9, 23, "#f8f0d8"); rect(lx + 3, y + 7, 9, 1, "#ffffff"); rect(lx + 11, y + 8, 1, 22, "#cbb890");
      for (let j = 0; j < 5; j++) rect(lx + 3, y + 11 + j * 4, 8, 1, "#8c7c68");
      for (let j = 0; j < 4; j++) rect(lx + 3, y + 10 + j * 4 + (j === 1 ? 4 : 0), 5, 2, "#342a40");
      rect(lx + 3, y + 10 + beat * 4, 8, 2, "#ffd860");
    });
    const t = f % 24;
    if (t < 18) {
      const up = Math.floor(t * 0.4);
      const first = f < 24;
      note(first ? 30 : 36, 10 - up, first ? "#4a98e4" : "#ff6c9c");
      if (t > 4) note(first ? 50 : 14, 12 - Math.floor((t - 4) * 0.5), first ? "#ffc420" : "#48c868");
    }
    part(() => { rect(34 - half - 12, 58, 8, 3, "#8c1420"); rect(rx + 4, 58, 8, 3, "#8c1420"); });
    twinkle(f, 3, lx + 4, y + 4);
    twinkle(f, 27, rx + 10, y + 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_accordion_mini_kids_16bit;
}
]);
