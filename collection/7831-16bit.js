window.pixelBatch("7831-16bit",[
function(){
const butterfly_proboscis_16bit = (() => {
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

  const BODY = ["#120c18", "#221a2c", "#342a42", "#4c4060", "#6c5e84"];
  const GOLD = ["#6a3c0c", "#9a5e12", "#c8861c", "#eab23c", "#ffda7a"];
  const EYE = ["#1a0c10", "#3a1a18", "#62301e", "#96522a", "#cc8c48"];
  function scene(f, a) {
    const flap = Math.round(Math.sin(a * 2) * 1.5);
    part(() => {
      poly([[18, 33], [5, 26 + flap], [4, 12 + flap], [9, 9 + flap], [17, 14], [24, 27]], ["#15101e", "#231a34", "#342650"]);
      for (const p of [[8, 13], [7, 18], [9, 23]]) ell(p[0], p[1] + flap, 1.6, 1.6, "#5ac8f0");
      ell(12, 16 + flap, 2.4, 3, "#3a72d0", -0.6); px(11, 14 + flap, "#c0f0ff");
    });
    part(() => {
      ell(14, 39, 9, 10, BODY, 0.5);
      for (let i = 0; i < 28; i++) {
        const x = 8 + (i * 7) % 14, y = 32 + (i * 5) % 16;
        px(x, y, i % 2 ? "#8a7ca4" : "#52446a");
      }
    });
    part(() => { tube(bez([18, 45], [16, 52], [10, 55], 6), 1.6, 1.1, BODY); tube(bez([23, 43], [27, 49], [24, 55], 6), 1.6, 1.1, BODY); });
    const w = Math.round(Math.sin(a) * 2);
    part(() => {
      tube(bez([26, 19], [30, 8], [41 + w, 10], 12), 1.1, 1, ["#342a42", "#6c5e84"]);
      tube(bez([22, 19], [19, 9], [27 + w, 7], 12), 1.1, 1, ["#342a42", "#6c5e84"]);
      ell(42 + w, 10, 3, 2.4, GOLD, 0.2);
      ell(28 + w, 7, 3, 2.4, GOLD, -0.2);
    });
    part(() => ell(25, 28, 11, 11, BODY));
    part(() => {
      ell(28, 26, 7, 7.5, EYE);
      for (let y = 21; y < 33; y += 2) for (let x = 23; x < 34; x += 2) {
        if (Math.hypot(x - 28, y - 26) < 5.6) px(x + (y % 4 === 1 ? 1 : 0), y, x + y < 52 ? "#e0a860" : "#2a1210");
      }
      rect(25, 22, 3, 2, W); px(25, 24, W); px(31, 29, "#ffd8a0");
    });
    const u = 0.5 - 0.5 * Math.cos(a);
    const pts = [[34, 36]];
    let x = 34, y = 36;
    const N = 56, step = 0.68 - u * 0.19;
    for (let i = 1; i <= N; i++) {
      const s = i / N;
      const ang = 0.25 + u * 0.75 - (1 - u) * (s * 0.6 + s * s * 8.4) + u * s * 0.2;
      x += Math.cos(ang) * step; y += Math.sin(ang) * step;
      pts.push([x, y]);
    }
    part(() => {
      tube(pts, 2, 1, GOLD);
      for (let i = 4; i < N - 8; i += 5) px(pts[i][0], pts[i][1], GOLD[1]);
    }, "#3a1c04");
    part(() => { ell(32, 35, 3.5, 3.2, BODY); px(31, 33, "#8a7ca4"); });
    if (u > 0.92) {
      const e = pts[N];
      part(() => { ell(e[0] + 1, e[1] + 1, 2.2, 2.2, ["#e89018", "#ffc83c", "#fff0a0"]); px(e[0], e[1] + 1, W); });
      twinkle(f, 22, e[0] + 3, e[1] - 6);
    }
    twinkle(f, 2, 52, 24);
    twinkle(f, 14, 56, 46, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return butterfly_proboscis_16bit;
},
function(){
const herb_decoction_pot_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S), post = [], rgb = {};
  const mist = [];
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k)]);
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

  const CLAY = ["#3a160e", "#5e2816", "#843c1e", "#aa562a", "#cc7a40", "#eca666"];
  const BAMBOO = ["#6a4a14", "#a0782a", "#d0aa48", "#f0d478"];
  function scene(f, a) {
    const hop = f % 12 < 3 ? -1 : 0;
    part(() => {
      tube(bez([16, 38], [14, 13], [32, 12], 16), 2.4, 2.4, BAMBOO);
      tube(bez([32, 12], [50, 13], [47, 38], 16), 2.4, 2.4, BAMBOO);
      for (const p of [[17, 27], [23, 16], [41, 16], [46, 27]]) { rect(p[0] - 2, p[1], 5, 1, "#6a4a14"); rect(p[0] - 2, p[1] - 1, 5, 1, "#fff0a8"); }
      for (let x = 27; x <= 37; x += 2) { rect(x, 10, 1, 5, "#8a2c20"); rect(x + 1, 10, 1, 5, "#c8442c"); }
    });
    part(() => {
      tube(bez([45, 48], [54, 46], [57, 33], 14), 4.6, 2.4, CLAY);
      ell(57, 33, 3, 1.8, CLAY[4]); px(57, 33, "#2a0e08");
    });
    part(() => cyl(19, 57, 27, 5, CLAY));
    part(() => {
      ell(32, 45, 20, 15, CLAY);
      for (let x = 14; x <= 50; x++) {
        const y = 39 + Math.round(Math.sin((x - 12) / 40 * Math.PI) * 3);
        px(x, y, CLAY[1]); px(x, y + 1, CLAY[4]);
      }
      for (let i = 0; i < 26; i++) px(16 + (i * 17) % 32, 46 + (i * 5) % 12, i % 2 ? "#5e2816" : "#cc7a40");
      ell(21, 36, 4, 2, "#f8c890", -0.5); px(19, 36, "#fff0d0"); px(20, 35, "#fff0d0");
    });
    part(() => {
      rect(25, 45, 15, 12, "#f4e4bc"); rect(25, 56, 15, 1, "#cbb07c"); rect(39, 45, 1, 12, "#cbb07c");
      seg(32, 47, 32, 55, "#3c5a1c");
      ell(29, 49, 2.6, 1.6, ["#3c5a1c", "#6a9430", "#98c248"], 0.6);
      ell(35, 50, 2.6, 1.6, ["#3c5a1c", "#6a9430", "#98c248"], -0.6);
      ell(29, 53, 2.6, 1.6, ["#3c5a1c", "#6a9430", "#98c248"], 0.6);
      px(32, 46, "#d8402c"); px(36, 54, "#d8402c"); px(37, 54, "#d8402c"); px(36, 55, "#d8402c"); px(37, 55, "#d8402c");
    });
    part(() => {
      ell(31, 31 + hop, 13, 4.6, CLAY);
      ell(31, 29 + hop, 9, 3, ["#84371c", "#aa562a", "#cc7a40", "#f4b476"]);
      ell(31, 25 + hop, 4, 3, CLAY);
      px(29, 24 + hop, "#f8c890"); px(36, 29 + hop, "#2a0e08");
    });
    steam(57, 29, 22, f, 0);
    steam(22, 26 + hop, 15, f, 1);
    steam(40, 25 + hop, 14, f, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; mist.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return herb_decoction_pot_16bit;
},
function(){
const ui_game_warp_waystone_16bit = (() => {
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

  const STONE = ["#2c3048", "#444a66", "#606884", "#828ca4", "#a8b4c6"];
  const MOSS = ["#24461e", "#3c6a26", "#62942e", "#9cc444"];
  const CYAN = ["#0c4a9a", "#1478d0", "#20a8f0", "#5cd8ff", "#c8f8ff"];
  function scene(f, a) {
    const p = Math.round(1.5 + 1.5 * Math.sin(a * 2));
    part(() => { cyl(10, 54, 48, 8, STONE); rect(10, 54, 48, 2, STONE[4]); });
    part(() => { cyl(14, 49, 40, 6, STONE); rect(14, 49, 40, 1, STONE[4]); });
    part(() => {
      poly([[17, 50], [17, 22], [20, 14], [26, 9], [34, 7], [42, 9], [48, 14], [51, 22], [51, 50]], STONE);
      path([[19, 48], [19, 22], [22, 15], [27, 11], [34, 9]], STONE[4]);
      path([[49, 23], [49, 48]], STONE[1]);
      path([[45, 14], [42, 18], [44, 21]], STONE[0]); path([[22, 40], [25, 43], [24, 47]], STONE[0]);
      for (let i = 0; i < 30; i++) px(20 + (i * 13) % 29, 14 + (i * 11) % 34, i % 2 ? STONE[1] : STONE[4]);
    });
    part(() => ell(34, 29, 13, 14, ["#1c2038", "#2a2e4a", "#3a4060"]), STONE[4]);
    part(() => {
      poly([[34, 17], [43, 29], [34, 41], [25, 29]], CYAN[1 + (p > 1 ? 1 : 0)]);
      poly([[34, 17], [34, 29], [25, 29]], CYAN[p > 2 ? 4 : 3]);
      poly([[34, 29], [43, 29], [34, 41]], CYAN[p > 1 ? 1 : 0]);
      poly([[34, 23], [38, 29], [34, 35], [30, 29]], CYAN[p > 0 ? 3 : 2]);
      poly([[34, 26], [36, 29], [34, 32], [32, 29]], p > 1 ? "#ffffff" : CYAN[4]);
    }, "#06204a");
    const marks = [[34, 13], [23, 29], [45, 29], [34, 44], [27, 19], [41, 19], [27, 39], [41, 39]];
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i], on = (Math.floor(f / 6) + i) % 4 < 2;
      const c = on ? CYAN[4] : CYAN[2];
      glint(m[0], m[1], c); glint(m[0] - 1, m[1], CYAN[on ? 3 : 1]); glint(m[0] + 1, m[1], CYAN[on ? 3 : 1]); glint(m[0], m[1] - 1, CYAN[on ? 3 : 1]);
    }
    part(() => {
      ell(20, 14, 5, 3, MOSS, -0.7); ell(24, 10, 4, 2.4, MOSS, -0.3); ell(17, 20, 2.6, 4, MOSS);
      ell(48, 47, 5, 4, MOSS); ell(15, 53, 5, 2.4, MOSS); ell(55, 60, 4, 2.6, MOSS);
      rect(17, 23, 2, 5, MOSS[2]); px(49, 44, MOSS[3]); px(21, 12, "#d0f070");
    }, "#14280e");
    for (let i = 0; i < 10; i++) {
      const t = ((f + i * 24 / 5) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (15 + (i % 3) * 5 - t * 4) + Math.sin(t * Math.PI * 2 + i) * 1.5;
      const y = 50 - t * 42;
      glint(x, y, CYAN[3]);
      if (i % 2 === 0 && t < 0.7) { glint(x - 1, y, CYAN[2]); glint(x + 1, y, CYAN[2]); glint(x, y - 1, CYAN[4]); glint(x, y + 1, CYAN[1]); }
    }
    twinkle(f, 12, 34, 29, "#5cd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_game_warp_waystone_16bit;
},
function(){
const velomobile_streamline_trike_16bit = (() => {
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

  const YEL = ["#8a4c04", "#c07806", "#eaa608", "#ffcc14", "#ffe448", "#fff6a0"];
  const TIRE = ["#15101c", "#2c2638", "#4a4458"];
  function wheel(x, y, r, a, far) {
    part(() => {
      ell(x, y, r, r, TIRE);
      ell(x, y, r - 2, r - 2, far ? "#5a6478" : "#aab6c8");
      ell(x, y, r - 3, r - 3, far ? "#353a4a" : "#46506a");
      for (let k = 0; k < 3; k++) {
        const t = a * 2 + k * Math.PI * 2 / 3;
        seg(x, y, x + Math.cos(t) * (r - 2.5), y + Math.sin(t) * (r - 2.5), far ? "#8c96aa" : "#eef4ff");
      }
      ell(x, y, 1.5, 1.5, "#ffd020");
    });
  }
  function scene(f, a) {
    const b = f % 8 < 4 ? 0 : 1;
    wheel(29, 49, 6.5, a, true);
    wheel(50, 46, 7, a + 1, false);
    part(() => {
      poly([[4, 42], [5, 37], [9, 33], [15, 30], [23, 29], [31, 31], [42, 34], [52, 37], [63, 39], [63, 40], [52, 43], [42, 47], [30, 49], [17, 49], [9, 47], [5, 45]], YEL);
      for (const q of bez([6, 37], [20, 25], [58, 39], 70)) px(q[0], q[1] + 2, YEL[5]);
      for (const q of bez([6, 45], [26, 53], [56, 42], 70)) px(q[0], q[1], YEL[1]);
      for (const q of bez([6, 41], [30, 44], [62, 39], 70)) { px(q[0], q[1], "#e0403c"); px(q[0], q[1] + 1, "#a81c28"); }
      const sx = f * 3 - 30;
      for (let y = 28; y < 50; y++) for (let k = 0; k < 3; k++) {
        const x = sx + Math.round((50 - y) * 0.7) + k;
        if (x >= 0 && x < S && g[y * S + x] && g[y * S + x][1] !== "e" + "0") g[y * S + x] = "#fffbd0";
      }
    });
    part(() => ell(31, 32, 8, 3.4, "#3a2418", 0.15));
    part(() => { rect(28, 29 + b, 8, 4, "#2c70c8"); rect(28, 29 + b, 8, 1, "#6cb0f0"); });
    part(() => {
      ell(31, 23 + b, 6.5, 6.5, ["#1c4c9c", "#2c6cc4", "#4a98e4", "#8ac8ff"]);
      ell(29, 26 + b, 4.4, 3.6, ["#e0946c", "#ffc69a", "#ffe0c4"]);
      rect(24, 23 + b, 8, 3, "#1c2038"); px(25, 23 + b, "#8ad4ff"); px(26, 23 + b, "#8ad4ff");
      seg(29, 17 + b, 35, 19 + b, "#ffffff");
      px(27, 28 + b, "#8c3c30"); px(28, 28 + b, "#8c3c30");
    });
    part(() => poly([[15, 31], [20, 25], [24, 24], [23, 32]], ["#5a9ad0", "#a8dcff", "#e4f8ff"]));
    part(() => ell(8, 39, 2.4, 1.8, ["#c8d8f0", "#ffffff"]));
    wheel(17, 49, 8.5, a, false);
    part(() => {
      poly([[6, 46], [8, 42], [13, 39], [21, 39], [27, 43], [28, 48], [23, 45], [18, 43], [12, 45]], YEL);
    });
    for (let i = 0; i < 3; i++) {
      const t = (f * 2 + i * 8) % 24;
      for (let k = 0; k < 5; k++) {
        const x = 38 + t + k, y = [24, 17, 57][i];
        if (x < 64) glint(x, y, k < 2 ? "#5ac8f0" : "#3a78c8");
      }
    }
    twinkle(f, 20, 13, 33);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return velomobile_streamline_trike_16bit;
},
function(){
const sundial_plaza_pedestal_16bit = (() => {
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

  const STONE = ["#6c6478", "#9a94a4", "#c2bec8", "#e2e0e4", "#faf8f4"];
  const PATINA = ["#14443c", "#1e6a58", "#2e9478", "#58bc98", "#a4e4c4"];
  function scene(f, a) {
    part(() => { cyl(12, 56, 44, 6, STONE); ell(34, 56, 22, 3, STONE[3]); });
    part(() => { cyl(18, 51, 32, 5, STONE); ell(34, 51, 16, 2.4, STONE[3]); });
    part(() => {
      cyl(23, 36, 22, 16, STONE);
      for (const x of [27, 32, 37, 41]) { seg(x, 40, x, 49, STONE[1]); seg(x + 1, 40, x + 1, 49, STONE[4]); }
      ell(34, 45, 4, 4, STONE[1]); ell(34, 45, 2.6, 2.6, STONE[3]);
      for (let k = 0; k < 8; k++) px(34 + Math.cos(k * Math.PI / 4) * 3.4, 45 + Math.sin(k * Math.PI / 4) * 3.4, "#7a6a54");
    });
    part(() => { cyl(19, 35, 30, 4, STONE); rect(19, 38, 30, 1, STONE[1]); });
    part(() => ell(34, 33, 27, 11, STONE));
    part(() => ell(34, 30, 27, 11, ["#8c8698", "#c2bec8", "#e2e0e4", "#faf8f4"]));
    part(() => ell(34, 30, 23, 8.6, ["#b89c6c", "#d8c090", "#ecdcb0", "#f8ecc8"]), "#6c5a40");
    for (let k = 0; k < 12; k++) {
      const t = k * Math.PI / 6;
      seg(34 + Math.cos(t) * 17, 30 + Math.sin(t) * 6.2, 34 + Math.cos(t) * 21, 30 + Math.sin(t) * 7.8, "#5a4630");
    }
    const tx = 34 + Math.cos(a) * 21, ty = 30 + Math.sin(a) * 7.8;
    const nx = -Math.sin(a) * 3.4, ny = Math.cos(a) * 1.8;
    poly([[34 - nx * 0.5, 30 - ny * 0.5], [34 + nx, 30 + ny], [tx, ty], [34 - nx * 0.2, 30 - ny * 0.2]], "#6e5a68");
    seg(34, 30, tx, ty, "#4a3a50");
    part(() => {
      poly([[24, 31], [40, 8], [41, 31]], PATINA);
      poly([[40, 8], [44, 12], [44, 30], [41, 31]], PATINA[1]);
      poly([[31, 28], [38, 18], [38, 28]], PATINA[0]);
      poly([[33, 27], [37, 21], [37, 27]], "#ecdcb0");
      seg(25, 30, 39, 10, PATINA[4]);
      for (const p of [[29, 29], [36, 16], [39, 25], [34, 29], [42, 20]]) { px(p[0], p[1], PATINA[3]); px(p[0] + 1, p[1], PATINA[0]); }
      px(39, 13, "#e8a848"); px(40, 14, "#e8a848");
    }, "#0c2a24");
    part(() => ell(41, 7, 2.4, 2.4, ["#8a5a10", "#d09828", "#ffd860", "#fff4b0"]));
    part(() => { ell(14, 58, 4, 3, ["#2c5a1c", "#4e8a28", "#86bc40"]); ell(55, 60, 4, 2.4, ["#2c5a1c", "#4e8a28", "#86bc40"]); });
    twinkle(f, 6, 41, 7);
    twinkle(f, 28, 12, 25);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sundial_plaza_pedestal_16bit;
},
function(){
const tide_gate_stone_sluice_16bit = (() => {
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

  const STONE = ["#3a3844", "#56545e", "#777479", "#9a9692", "#c0bbac"];
  const WOOD = ["#46220e", "#6c3818", "#925224", "#b87434", "#da9c54"];
  const WATER = ["#0e4c8c", "#1670b4", "#2496d4", "#5cc0ec", "#b4ecfc"];
  function wall(x0, mirror) {
    const rows = [[14, 11], [25, 9], [34, 10], [44, 9], [53, 8]];
    for (let j = 0; j < rows.length; j++) {
      const y = rows[j][0], h = rows[j][1];
      const blocks = j % 2 ? [[0, 6], [6, 10]] : [[0, 10], [10, 6]];
      for (const b of blocks) {
        part(() => {
          const x = x0 + b[0];
          poly([[x + 1, y], [x + b[1] - 1, y], [x + b[1], y + 1], [x + b[1], y + h], [x, y + h], [x, y + 1]], STONE);
          rect(x + 1, y, b[1] - 1, 1, STONE[4]);
          px(x + 2 + (j % 3), y + 4, STONE[1]); px(x + b[1] - 3, y + h - 3, STONE[3]);
        });
      }
    }
    part(() => {
      const x = mirror ? x0 + 2 : x0 + 9;
      ell(x, 14, 6, 2.6, ["#2a4a1a", "#48722a", "#74a036", "#aacc50"]);
      rect(x - 2, 14, 2, 5, "#48722a"); rect(x + 2, 14, 1, 3, "#74a036");
    }, "#1a2c10");
  }
  function scene(f, a) {
    part(() => {
      rect(19, 18, 30, 10, WATER[1]);
      for (let y = 19; y < 27; y += 3) for (let x = 19; x < 49; x++) {
        if ((x + f / 2 + y * 3) % 12 < 4) px(x, y + Math.round(Math.sin((x + y) * 0.5)), WATER[3]);
      }
    });
    part(() => {
      for (let j = 0; j < 4; j++) {
        const y = 26 + j * 8;
        cyl(18, y, 32, 8, ["#6c3818", "#925224", "#a8652c"]);
        rect(18, y, 32, 1, WOOD[4]); rect(18, y + 7, 32, 1, WOOD[0]);
        seg(22 + j * 5, y + 3, 30 + j * 4, y + 3, WOOD[0]); seg(36 - j * 2, y + 5, 44, y + 5, WOOD[1]);
        px(20, y + 4, "#c8ccd8"); px(47, y + 4, "#c8ccd8");
      }
    });
    part(() => {
      for (let x = 24; x <= 43; x++) {
        const bottom = 55;
        const top = 26 + Math.round(Math.abs(x - 33.5) * Math.abs(x - 33.5) / 40);
        for (let y = top; y <= bottom; y++) {
          const v = ((y - f + (x * 7) % 12) % 12 + 12) % 12;
          let c = x < 26 || x > 41 ? WATER[2] : WATER[3];
          if (v < 4 && x % 3 !== 0) c = WATER[4];
          if (v < 2 && x % 2 === 0) c = "#ffffff";
          if (v > 8 && x % 4 === 1) c = WATER[2];
          if (y < top + 2) c = y === top ? "#ffffff" : WATER[4];
          px(x, y, c);
        }
      }
    }, "#0c2c58");
    wall(5, false);
    wall(47, true);
    part(() => {
      poly([[16, 55], [52, 55], [53, 63], [15, 63]], WATER);
      for (let x = 17; x < 52; x++) if ((x + Math.floor(f / 3)) % 8 < 3) { px(x, 60, WATER[4]); px(x + 3, 58, WATER[3]); }
    }, "#0c2c58");
    part(() => {
      for (let i = 0; i < 6; i++) {
        const r = 2.6 + Math.sin(a * 4 + i * 1.7) * 0.9;
        ell(23 + i * 4.4, 56 - (i % 2), r, r * 0.8, ["#b4ecfc", "#e8fcff", "#ffffff"]);
      }
    }, "#1670b4");
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 3) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (8 + t * (5 + (i % 3) * 2));
      const y = 55 - Math.sin(t * Math.PI) * (5 + (i % 3) * 2);
      glint(x, y, "#ffffff"); glint(x, y + 1, "#8ad4ff");
    }
    twinkle(f, 14, 28, 27, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tide_gate_stone_sluice_16bit;
},
function(){
const bg_kelp_forest_sunbeams_16bit = (() => {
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

  const SEA = ["#06223a", "#0a344c", "#0e4a60", "#146474", "#1e8288", "#34a49c", "#64c8b0"];
  const KELP = ["#4a3408", "#76540c", "#a27a12", "#ca9e20", "#ecc444"];
  const ROCK = ["#141c2c", "#243044", "#3a485a", "#586a74"];
  const BAY = [0, 2, 3, 1];
  function frond(bx, h, phase, a, dim) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([bx + Math.sin(a + phase + t * 3) * 3 * t, 59 - h * t]);
    }
    const ramp = dim ? ["#23402c", "#35582c", "#4c6c2a"] : KELP;
    part(() => {
      for (let i = 2; i <= 12; i++) {
        const p = pts[i], side = i % 2 ? 1 : -1, s = Math.sin(a + phase + i * 0.6) * 1.3;
        const len = dim ? 4 : 5.5;
        cap(p[0], p[1], p[0] + side * len, p[1] - 2.5 + s, 0.8, 1, ramp);
        cap(p[0] + side * 2, p[1] - 1 + s * 0.4, p[0] + side * (len - 1), p[1] - 2 + s, 1.6, 0.8, ramp);
      }
      tube(pts, dim ? 1 : 1.4, 0.8, ramp);
      for (let i = 3; i <= 11; i += 3) px(pts[i][0], pts[i][1] + 1, dim ? "#6a8a38" : "#ffe680");
    }, dim ? "#0a2a30" : "#241804");
  }
  function scene(f, a) {
    part(() => {
      for (let y = 5; y <= 62; y++) for (let x = 5; x <= 62; x++) {
        const cx = Math.max(0, 10 - x, x - 57), cy = Math.max(0, 10 - y, y - 57);
        if (cx * cx + cy * cy > 28) continue;
        const d = BAY[(y & 1) * 2 + (x & 1)] / 4;
        let v = (62 - y) / 57 * 5.2;
        const u = x + y * 0.42 + Math.sin(a) * 2;
        for (const b of [[20, 4], [38, 3], [57, 5]]) {
          const w = Math.abs(u - b[0]);
          if (w < b[1] && y < 52) v += w < b[1] - 2 ? 1.9 : 1;
        }
        px(x, y, SEA[Math.max(0, Math.min(6, Math.floor(v + d * 0.9)))]);
      }
      for (let x = 8; x < 60; x++) if (Math.sin(x * 0.6 + a * 2) > 0.3) px(x, 6 + (Math.sin(x * 0.3 - a) > 0 ? 1 : 0), "#c0f4dc");
    });
    frond(20, 42, 2.1, a, true);
    frond(42, 46, 4.4, a, true);
    frond(52, 34, 1.0, a, true);
    frond(15, 48, 0, a, false);
    frond(31, 38, 2.8, a, false);
    frond(48, 45, 5.0, a, false);
    part(() => {
      poly([[6, 55], [14, 52], [22, 57], [32, 55], [40, 58], [50, 53], [62, 56], [62, 59], [58, 62], [10, 62], [6, 59]], ["#3c4038", "#5c5c44", "#8a8254", "#b4a86c"]);
      ell(12, 57, 6, 4.4, ROCK); ell(54, 58, 7, 4.6, ROCK); ell(38, 60, 4, 2.6, ROCK);
    });
    part(() => { ell(24, 59, 3, 3, ["#8c1c40", "#d0345c", "#ff7a8c"]); for (const x of [22, 24, 26]) seg(x, 57, x + (x - 24) / 2, 54, "#ff7a8c"); });
    const fx = 38 + Math.round(Math.sin(a) * 6), fy = 27 + Math.round(Math.sin(a * 2) * 1.5), dir = Math.cos(a) > 0 ? 1 : -1;
    part(() => {
      ell(fx, fy, 4.4, 2.8, ["#c04a08", "#f07818", "#ffac30", "#ffdc70"]);
      poly([[fx - dir * 3, fy], [fx - dir * 7, fy - 3], [fx - dir * 7, fy + 3]], "#f07818");
      px(fx + dir * 2, fy - 1, K); rect(fx - 1, fy - 1, 1, 3, "#ffffff");
    });
    for (let i = 0; i < 8; i++) {
      const t = ((f + i * 6) % 48) / 48;
      const x = 10 + (i * 17) % 48 + Math.sin(t * Math.PI * 6 + i) * 1.4;
      const y = 55 - t * 45;
      glint(x, y, "#e8ffff");
      if (i % 2 === 0) { glint(x + 1, y, "#8ae0e0"); glint(x, y + 1, "#8ae0e0"); glint(x + 1, y + 1, "#3aa0b0"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_kelp_forest_sunbeams_16bit;
},
function(){
const floating_boathouse_veranda_16bit = (() => {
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

  const PLANK = ["#2e6a94", "#4a94bc", "#70bcd8", "#9cdcec", "#d0f6fc"];
  const ROOF = ["#6a1020", "#981c28", "#c83030", "#ec5040", "#ff8466"];
  const WOOD = ["#4a2410", "#703a18", "#985624", "#c07c38", "#e4a860"];
  const WATER = ["#0e4c8c", "#1668ac", "#2490cc", "#5cc0ec", "#b4ecfc"];
  function scene(f, a) {
    const bob = Math.round(Math.sin(a) * 1.4);
    part(() => { cyl(44, 9, 6, 14, ["#70342c", "#a0504a", "#c87468"]); rect(43, 8, 8, 3, "#d8d0d8"); });
    part(() => {
      cyl(12, 28, 44, 26, ["#4a94bc", "#70bcd8", "#8cd0e4"]);
      for (let y = 32; y < 54; y += 5) { rect(12, y, 44, 1, PLANK[0]); rect(12, y + 1, 44, 1, PLANK[3]); }
      poly([[14, 29], [34, 13], [54, 29]], ["#70bcd8", "#9cdcec", "#d0f6fc"]);
      rect(12, 28, 2, 26, "#eef8ff"); rect(54, 28, 2, 26, "#c4dcec");
    });
    part(() => {
      ell(34, 24, 4.4, 4.4, "#f4f8ff"); ell(34, 24, 2.8, 2.8, f % 48 < 36 ? "#ffd860" : "#ffec9c");
      seg(34, 21, 34, 27, "#8a6a40"); seg(31, 24, 37, 24, "#8a6a40");
    });
    part(() => {
      poly([[5, 31], [34, 7], [37, 9], [34, 13], [13, 31]], ["#981c28", "#c83030", "#ec5040", "#ff8466"]);
      poly([[34, 7], [63, 31], [55, 31], [34, 13]], ["#6a1020", "#981c28", "#c83030"]);
      for (let k = 1; k < 6; k++) {
        seg(34 - k * 5, 7 + k * 4, 36 - k * 4.4, 10 + k * 4, ROOF[0]);
        seg(34 + k * 5, 7 + k * 4, 32 + k * 4.4, 10 + k * 4, "#4a0814");
      }
      seg(7, 30, 34, 8, ROOF[4]);
      ell(34, 8, 2.4, 2, ["#c8a030", "#ffd860", "#fff4b0"]);
    });
    part(() => { ell(34, 46, 16, 13, WOOD); rect(18, 46, 33, 10, WOOD[2]); });
    part(() => { ell(34, 46, 13, 10.5, "#14243c"); rect(21, 46, 27, 10, "#14243c"); rect(22, 50, 25, 6, "#1c3454"); });
    part(() => {
      const y = 45 + bob;
      poly([[23, y], [34, y - 2], [45, y], [43, y + 6], [38, y + 10], [34, y + 12], [30, y + 10], [25, y + 6]], ["#985624", "#c07c38", "#e4a860", "#f8c880"]);
      path([[24, y + 4], [34, y + 7], [44, y + 4]], "#f4f8ff");
      path([[25, y + 5], [34, y + 8], [43, y + 5]], "#c83030");
      path([[29, y + 9], [34, y + 11], [39, y + 9]], WOOD[1]);
    }, "#1c0804");
    part(() => {
      const y = 45 + bob;
      cap(23, y, 34, y - 3, 1.2, 1.2, "#ffe0a0");
      cap(34, y - 3, 45, y, 1.2, 1.2, "#f8c880");
      cap(34, y - 5, 34, y + 10, 1.4, 1, ["#985624", "#c07c38", "#f8d08c"]);
      ell(34, y - 6, 1.8, 1.8, ["#c8a030", "#ffd860", "#fff4b0"]);
    }, "#1c0804");
    part(() => {
      for (const x of [8, 13, 52, 58]) { cyl(x, 47, 3, 9, WOOD); }
      rect(7, 46, 11, 2, WOOD[4]); rect(51, 46, 11, 2, WOOD[4]);
    });
    part(() => { cyl(5, 54, 14, 4, WOOD); cyl(49, 54, 14, 4, WOOD); rect(5, 54, 14, 1, WOOD[4]); rect(49, 54, 14, 1, WOOD[4]); });
    part(() => {
      poly([[5, 57], [20, 55], [48, 55], [63, 57], [60, 62], [48, 63], [20, 63], [8, 62]], WATER);
      for (let x = 7; x < 62; x++) {
        const s = Math.sin(x * 0.55 + a * 2);
        if (s > 0.45) px(x, 58 + Math.round(Math.sin(x * 0.2 - a)), WATER[4]);
        if (s < -0.6) px(x, 61, WATER[3]);
      }
      rect(27, 56 + (bob > 0 ? 1 : 0), 15, 1, "#d8f8ff");
    }, "#0c2c58");
    part(() => { ell(16, 38, 3.6, 4, ["#c8a030", "#ffd860", "#fff4b0"]); rect(14, 33, 5, 2, "#4a2410"); rect(14, 42, 5, 1, "#4a2410"); });
    twinkle(f, 8, 58, 59, "#8ad4ff");
    twinkle(f, 32, 10, 60, "#8ad4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return floating_boathouse_veranda_16bit;
},
function(){
const bamboo_leaf_boomerang_16bit = (() => {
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

  const BAM = ["#1c4a18", "#2e7020", "#4c9a2a", "#7cc434", "#b8e858", "#e8fc9c"];
  const LEAF = ["#1e5a28", "#34882e", "#5cb438", "#9cdc4c"];
  function leaf(x, y, ang, len, w) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    part(() => {
      const pt = (s, t) => [x + ux * len * s - uy * w * t, y + uy * len * s + ux * w * t];
      poly([pt(0, 0), pt(0.2, 0.7), pt(0.45, 1), pt(0.72, 0.6), pt(1, 0), pt(0.72, -0.6), pt(0.45, -1), pt(0.2, -0.7)], LEAF);
      path([pt(0.08, 0), pt(0.85, 0)], "#d0f880");
      for (const s of [0.3, 0.5, 0.68]) { path([pt(s, 0), pt(s + 0.12, 0.55)], "#2c7424"); path([pt(s, 0), pt(s + 0.12, -0.55)], "#2c7424"); }
    });
  }
  function scene(f, a) {
    const j = [0, 1, 0, -1][Math.floor(f / 2) % 4];
    const outer = bez([8 + j, 49], [20, -4 + j], [33, 9 + j], 1);
    const top = bez([9, 52 + j], [13, 9 - j], [53, 8 + j], 32);
    const pts = [], n = top.length;
    for (let i = 0; i < n; i++) pts.push([top[i][0] + j * 0.5, top[i][1]]);
    part(() => {
      for (let i = 0; i < n - 1; i++) {
        const t = i / (n - 1), t1 = (i + 1) / (n - 1);
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2 + Math.sin(t * Math.PI) * 4.2, 2 + Math.sin(t1 * Math.PI) * 4.2, BAM);
      }
      for (const i of [5, 11, 21, 27]) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
        const r = 2 + Math.sin(i / (n - 1) * Math.PI) * 4.2 + 0.6, nx = -dy / L * r, ny = dx / L * r;
        seg(p[0] - nx, p[1] - ny, p[0] + nx, p[1] + ny, BAM[0]);
        seg(p[0] - nx + dx / L, p[1] - ny + dy / L, p[0] + nx + dx / L, p[1] + ny + dy / L, BAM[5]);
      }
      for (let i = 7; i < 26; i++) if (i % 7 !== 4) px(pts[i][0] - 2, pts[i][1] - 2, BAM[5]);
    }, "#0c2408");
    const c = pts[16];
    const sway = Math.sin(a * 2) * 0.14;
    part(() => {
      tube(bez([c[0], c[1] + 1], [c[0] + 9, c[1] + 9], [c[0] + 12, c[1] + 13], 8), 1, 1, ["#a01c24", "#e8403c"]);
    });
    leaf(c[0] + 12, c[1] + 13, 0.25 + sway, 24, 6.4);
    leaf(c[0] + 11, c[1] + 14, 1.5 - sway, 22, 6);
    part(() => {
      ell(c[0] + 1, c[1] + 1, 4, 4, ["#8c1420", "#c8282c", "#f05040", "#ff9078"]);
      seg(c[0] - 2, c[1] - 1, c[0] + 3, c[1] + 4, "#ffd860");
      ell(c[0] + 11, c[1] + 13, 2.4, 2.4, ["#8c1420", "#e8403c", "#ff9078"]);
    });
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 6) % 24) / 24;
      const arc = [[[10, 24], [16, 8], [34, 5]], [[52, 18], [62, 30], [58, 46]], [[4, 36], [3, 52], [14, 62]], [[36, 58], [52, 62], [62, 52]]][i];
      const q = bez(arc[0], arc[1], arc[2], 40);
      const head = Math.floor(t * 52);
      for (let k = 0; k < 12; k++) {
        const p = q[head - k];
        if (p) glint(p[0], p[1], k < 3 ? "#d8ffb0" : k < 7 ? "#6ce078" : "#2c9c60");
      }
    }
    twinkle(f, 6, 18, 27, "#b8e858");
    twinkle(f, 28, 44, 11, "#b8e858");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bamboo_leaf_boomerang_16bit;
},
function(){
const volcanic_peles_hair_16bit = (() => {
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

  const LAVA = ["#110d16", "#1f1926", "#322a3a", "#4a4052", "#6e6272"];
  function scene(f, a) {
    const root = [22, 44];
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      const s = Math.sin(a + i * 0.9);
      const end = [57 - u * 4 + Math.cos(a + i) * 2 + (i % 3) * 2 - 2, 9 + u * 43 + s * 2];
      const mid = [30 + u * 10, 16 + u * 30 - s * 4];
      const q = bez([root[0] + u * 5, root[1] - 5 + u * 9], mid, end, 60);
      const col = ["#ffd23c", "#e89c14", "#ffe878", "#d8860c"][i % 4];
      for (let k = 0; k < q.length; k++) {
        const wave = Math.sin(k * 0.22 - a * 2 + i) * 1.2 * (k / 60);
        const x = q[k][0], y = q[k][1] + wave;
        px(x, y, col);
        if (k < 22 - (i % 3) * 3) px(x, y + 1, "#b86c08");
        const shine = (k - f * 2.5 - i * 9 + 960) % 40;
        if (shine < 4) glint(x, y, "#fffbd0");
      }
      const e = q[60], w = Math.sin(60 * 0.22 - a * 2 + i) * 1.2;
      if (i % 2 === 0) { px(e[0], e[1] + w, "#fff4a0"); px(e[0] + 1, e[1] + w, "#ffe878"); px(e[0], e[1] + w + 1, "#e89c14"); }
    }
    part(() => {
      poly([[6, 62], [8, 52], [11, 47], [15, 49], [19, 41], [24, 38], [29, 45], [28, 50], [36, 52], [41, 57], [46, 62]], LAVA);
      poly([[19, 41], [24, 38], [23, 49], [18, 52]], LAVA[3]);
      path([[20, 41], [18, 50], [13, 55]], LAVA[4]); path([[29, 46], [27, 54], [31, 60]], LAVA[0]);
      path([[8, 52], [11, 48], [14, 50]], LAVA[4]); path([[30, 52], [36, 53], [40, 57]], LAVA[3]);
      for (let i = 0; i < 34; i++) px(9 + (i * 13) % 32, 50 + (i * 7) % 11, i % 3 === 0 ? LAVA[4] : LAVA[0]);
      path([[14, 62], [17, 57], [16, 54]], "#ff5a14"); path([[34, 62], [33, 58], [36, 56]], f % 24 < 12 ? "#ff8a20" : "#e84010");
      px(17, 57, "#ffc040");
    });
    part(() => {
      ell(23, 41, 4.4, 4, ["#9a5604", "#d8860c", "#ffbc24", "#ffe060", "#fff8c0"]);
      ell(27, 46, 2.6, 2.4, ["#9a5604", "#e89c14", "#ffe060"]);
    }, "#5a2c04");
    part(() => { ell(50, 60, 4, 3, LAVA); ell(57, 58, 2.4, 2, LAVA); });
    twinkle(f, 4, 48, 13);
    twinkle(f, 20, 56, 38);
    twinkle(f, 34, 36, 25);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(undefined); post.length = 0; g = base;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return volcanic_peles_hair_16bit;
}
]);
