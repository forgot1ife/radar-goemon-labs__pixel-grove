window.pixelBatch("8551-16bit",[
function(){
const fx_kaleidoscope_mandala_16bit = (() => {
  // 幾何学の色硝子紋が咲き広がる万華鏡光　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const GOLD = ["#7a4412", "#b5701c", "#e8a628", "#ffd45a", "#fff2b0"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const C = 33.5, rot = f / 48 * (Math.PI / 4), br = Math.sin(t);
    function petal(a, r0, r1, w, ramp, line) {
      const c = Math.cos(a), s = Math.sin(a), m = r0 + (r1 - r0) * 0.55;
      part(() => {
        poly([[C + c * r0, C + s * r0], [C + c * m - s * w, C + s * m + c * w], [C + c * r1, C + s * r1], [C + c * m + s * w, C + s * m - c * w]], ramp);
        seg(C + c * (r0 + 3), C + s * (r0 + 3), C + c * (r1 - 4), C + s * (r1 - 4), ramp[ramp.length - 1]);
        px(C + c * m, C + s * m, "#ffffff");
      }, line);
    }
    const PINK = ["#8c1e5a", "#c8327a", "#f2609a", "#ff94bc", "#ffd0e2"];
    const EMER = ["#0c5a50", "#128a6c", "#26b884", "#66e0a4", "#c4ffd4"];
    for (let k = 0; k < 8; k++) petal(rot + k * Math.PI / 4 + Math.PI / 8, 9, 23.5 - br * 1.5, 5, EMER);
    for (let k = 0; k < 8; k++) petal(rot + k * Math.PI / 4, 8, 26.5 + br * 2, 6.5, BLUE);
    for (let k = 0; k < 8; k++) {
      const a = rot + k * Math.PI / 4 + Math.PI / 8, r = 26 + br;
      part(() => ell(C + Math.cos(a) * r, C + Math.sin(a) * r, 2.2, 2.2, GOLD));
    }
    for (let k = 0; k < 8; k++) petal(-rot + k * Math.PI / 4, 4, 18.5 + br * 2, 4.8, PINK);
    for (let k = 0; k < 8; k++) petal(-rot + k * Math.PI / 4 + Math.PI / 8, 3, 13.5 - br, 3.6, GOLD);
    part(() => ell(C, C, 6.5, 6.5, GOLD));
    part(() => ell(C, C, 3.8 + br * 0.6, 3.8 + br * 0.6, PINK));
    rect(32, 32, 2, 2, "#ffffff");
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      twinkle(f, k * 12, C + Math.cos(a) * 19, C + Math.sin(a) * 19, "#a8f0ff");
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return fx_kaleidoscope_mandala_16bit;
},
function(){
const gui_parry_spark_ring_16bit = (() => {
  // 受け流しの好機を知らせる黄金の閃き輪UI　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const GOLD = ["#7a4412", "#b5701c", "#e8a628", "#ffd45a", "#fff2b0"];
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function ease(a, b, f) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f, t) {
    const C = 33.5;
    const r = 26 - 8 * ease(3, 18, f) + 8 * ease(30, 46, f);
    const flash = f >= 18 && f < 31;
    part(() => area(C - 30, C - 30, C + 30, C + 30, (x, y) => {
      const dx = x - C, dy = y - C, d = Math.sqrt(dx * dx + dy * dy);
      if (d < r - 2.5 || d > r + 2) return null;
      const lit = (-dx * 0.6 - dy * 0.8) / (d || 1);
      let k = Math.floor((lit + 1) * 1.6 + (d > r - 0.5 ? 0.6 : 0));
      if (d > r - 1 && d <= r && lit > 0.2) k = 4;
      if (flash && f < 24) k += 1;
      return tone(GOLD, k);
    }));
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r;
      part(() => {
        poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], GOLD);
        rect(x - 0.5, y - 0.5, 2, 2, "#5fd8ff");
      });
    }
    const rim = flash && f < 25 ? ["#a5aec8", "#d3daec", "#f8faff", "#ffffff"] : SILVER;
    part(() => poly([[22, 22], [28, 21], [33.5, 18], [39, 21], [45, 22], [45, 34], [41, 43], [33.5, 49], [26, 43], [22, 34]], rim));
    part(() => {
      poly([[25, 25], [30, 24], [33.5, 22], [37, 24], [42, 25], [42, 33], [39, 41], [33.5, 45.5], [28, 41], [25, 33]], BLUE);
      rect(33, 23, 2, 22, "#1c2a66");
    }, "#1c2a66");
    part(() => poly([[33.5, 26], [36, 31], [41, 33.5], [36, 36], [33.5, 42], [31, 36], [26, 33.5], [31, 31]], GOLD), "#10184a");
    rect(32, 32, 2, 2, "#fff2b0");
    seg(26, 27, 30, 25, "#a8d8ff"); seg(26, 28, 26, 31, "#a8d8ff");
    if (f >= 6 && f < 18) {
      const g2 = r + 4 - (f % 4);
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let k = 0; k < 3; k++) glint(C + d[0] * Math.min(29, g2 + k), C + d[1] * Math.min(29, g2 + k), "#ffd45a");
      }
    }
    if (flash) {
      const L = [12, 22, 28, 29, 29, 27, 23, 19, 15, 11, 8, 5, 3][f - 18];
      for (let k = -L; k <= L; k++) {
        const a = Math.abs(k), w = a < L * 0.25 ? 2 : a < L * 0.6 ? 1 : 0;
        for (let j = -w; j <= w; j++) {
          const c = Math.abs(j) === w && w > 0 ? "#ffe66d" : "#ffffff";
          glint(C + k, C + j, c); glint(C + j, C + k, c);
        }
      }
      const D = Math.floor(L / 3);
      for (let k = 2; k <= D; k++) for (const s of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) glint(C + s[0] * k, C + s[1] * k, "#fff2b0");
    }
    twinkle(f, 34, 55, 13);
    twinkle(f, 40, 12, 53);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gui_parry_spark_ring_16bit;
},
function(){
const veh_rail_caboose_red_16bit = (() => {
  // 屋根に展望窓が乗る赤いレトロな車掌車　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const STEEL = ["#15131f", "#2a2838", "#45455c", "#6c6f8a", "#a4a9c2"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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

  function scene(f, t) {
    for (let i = 0; i < 9; i++) part(() => rect(6 + i * 6.5, 61, 4, 2, "#75391e"));
    part(() => { rect(5, 59, 58, 2, "#a5aec8"); rect(5, 59, 58, 1, "#f8faff"); });
    part(() => rect(7, 46, 54, 4, "#2a2838"));
    rect(8, 47, 52, 1, "#6c6f8a");
    part(() => { rect(12, 50, 18, 3, "#45455c"); rect(38, 50, 18, 3, "#45455c"); });
    for (const x of [16, 27, 41, 52]) {
      part(() => {
        ell(x, 54, 4.8, 4.8, STEEL);
        ell(x, 54, 2.9, 2.9, "#c8324a");
        const a = f * Math.PI / 8;
        for (let k = 0; k < 4; k++) seg(x, 54, x + Math.cos(a + k * Math.PI / 2) * 3, 54 + Math.sin(a + k * Math.PI / 2) * 3, "#ffd8b0");
        px(x, 54, "#251728");
      });
    }
    part(() => {
      rect(12, 27, 44, 20, "#c8262e");
      for (let x = 15; x < 56; x += 4) { rect(x, 27, 1, 20, "#8c1428"); rect(x + 1, 27, 1, 20, "#e8503c"); }
      rect(12, 27, 44, 2, "#8c1428");
      rect(12, 44, 44, 3, "#8c1428");
      rect(12, 42, 44, 2, "#ffd45a");
      rect(12, 43, 44, 1, "#b5701c");
    });
    for (const x of [16, 30, 45]) {
      part(() => {
        rect(x, 31, 8, 9, "#fbeaca");
        rect(x + 1, 32, 6, 7, "#ffcf5a");
        rect(x + 1, 32, 6, 2, "#fff2b0");
        rect(x + 4, 32, 1, 7, "#a55a2a");
        rect(x + 1, 35, 6, 1, "#a55a2a");
      }, "#4a1020");
    }
    part(() => rect(48, 11, 3, 11, "#45455c"));
    part(() => rect(47, 9, 5, 2, "#6c6f8a"));
    part(() => {
      poly([[9, 28], [11, 24], [18, 21], [50, 21], [57, 24], [59, 28]], ["#2e1620", "#4a2430", "#6e3440", "#8c4850"]);
      rect(13, 24, 42, 1, "#a86068");
    });
    part(() => {
      rect(22, 13, 22, 9, "#c8262e");
      rect(22, 13, 22, 1, "#8c1428");
      for (const x of [24, 31, 38]) { rect(x, 15, 5, 5, "#fbeaca"); rect(x + 1, 16, 3, 3, "#7ac8f0"); px(x + 1, 16, "#ffffff"); }
    });
    part(() => {
      poly([[19, 13.5], [22, 10], [28, 8], [38, 8], [44, 10], [47, 13.5]], ["#2e1620", "#4a2430", "#6e3440", "#8c4850"]);
      rect(25, 10, 16, 1, "#a86068");
    });
    for (const side of [[5, 11], [56, 62]]) {
      part(() => {
        rect(side[0], 36, 7, 1, "#ffd45a");
        for (let x = side[0]; x <= side[1]; x += 3) rect(x, 37, 1, 9, "#e8a628");
        rect(side[0], 45, 7, 2, "#75391e");
      });
    }
    part(() => { rect(7, 31, 3, 4, "#ff5a3c"); px(7, 31, f % 16 < 8 ? "#ffffff" : "#ffd45a"); rect(7, 30, 3, 1, "#45455c"); });
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 8) % 24;
      const r = 1.4 + p * 0.09;
      part(() => ell(49.5 + p * 0.34, 10 - p * 0.1, r, r, ["#c4cbe0", "#e4e9f5", "#ffffff"]), "#737b9c");
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return veh_rail_caboose_red_16bit;
},
function(){
const bld_dutch_drawbridge_white_16bit = (() => {
  // 白い木枠の跳ね上げ腕が優美な運河の跳ね橋　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const GOLD = ["#7a4412", "#b5701c", "#e8a628", "#ffd45a", "#fff2b0"];
  const STEEL = ["#15131f", "#2a2838", "#45455c", "#6c6f8a", "#a4a9c2"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const a = 0.24 * (1 - Math.cos(t)) / 2, ca = Math.cos(a), sa = Math.sin(a);
    const WH = ["#aab4d4", "#d3daec", "#f8faff", "#ffffff"];
    part(() => {
      poly([[5, 52], [12, 49], [56, 49], [62, 52], [61, 60], [52, 63], [16, 63], [6, 60]], ["#1c4a8c", "#2a68b8", "#3a8cd8", "#66b4ee"]);
      for (let i = 0; i < 11; i++) {
        const x = 10 + (i * 17 + Math.floor(f / 4)) % 46, y = 52 + (i * 5) % 10;
        rect(x, y, 4, 1, i % 3 ? "#8fd0f8" : "#d8f4ff");
      }
      for (let y = 53; y < 61; y += 2) rect(22 + Math.round(Math.sin(t * 2 + y)), y, 4, 1, "#c4d8f4");
    });
    part(() => cap(29, 12, 29, 44, 1.6, 1.6, ["#737b9c", "#a5aec8", "#d3daec"]));
    part(() => cap(29 - 11 * ca, 12 + 11 * sa, 29 + 30 * ca, 12 - 30 * sa, 1.6, 1.6, ["#737b9c", "#a5aec8", "#d3daec"]));
    function pier(x, w, y) {
      part(() => {
        rect(x, y, w, 57 - y, "#b8644a");
        for (let j = y + 3; j < 57; j += 3) rect(x, j, w, 1, "#7a3a34");
        for (let j = y; j < 56; j += 3) for (let i = x + ((j - y) % 6 ? 2 : 5); i < x + w; i += 6) rect(i, j, 1, 3, "#7a3a34");
        rect(x, y, w, 2, "#d3c8b8");
        rect(x, 55, w, 2, "#4a5a48");
      });
    }
    pier(5, 17, 44);
    pier(52, 10, 45);
    const ex = 21 + 32 * ca, ey = 43 - 32 * sa;
    part(() => {
      poly([[21, 43], [ex, ey], [ex, ey + 5], [21, 48]], ["#75391e", "#a55a2a", "#cf8440"]);
      seg(21, 43, ex, ey, "#eeb066");
    });
    part(() => {
      for (let k = 1; k <= 5; k++) {
        const x = 21 + 32 * ca * k / 5.2, y = 43 - 32 * sa * k / 5.2;
        rect(x, y - 6, 1, 6, "#f8faff");
      }
      seg(21, 37, ex - 1, ey - 6, "#ffffff");
      seg(21, 40, ex - 1, ey - 3, "#d3daec");
    });
    for (let k = 0; k <= 1; k++) {
      const tx = k ? 29 + 30 * ca : 21 + 32 * ca, ty = k ? 12 - 30 * sa : 16 - 32 * sa;
      const bx = k ? tx - 2 : ex - 1, by = k ? ey - 3 : ey;
      const n = Math.ceil(by - ty);
      for (let i = 0; i <= n; i++) px(tx - 1 + (bx - tx + 1) * i / n, ty + (by - ty) * i / n, i % 3 === 0 ? "#a5aec8" : "#45455c");
    }
    part(() => {
      cap(20, 16, 20, 45, 2.2, 2.2, WH);
      seg(21, 21, 28, 14, "#f8faff");
      seg(21, 14, 28, 21, "#d3daec");
    });
    part(() => cap(20, 16, 29, 12, 1.8, 1.8, WH));
    part(() => cap(21 - 14 * ca, 16 + 14 * sa, 21 + 32 * ca, 16 - 32 * sa, 2, 2, WH));
    part(() => {
      const x = 21 - 13 * ca, y = 16 + 13 * sa;
      poly([[x - 4, y + 1], [x + 4, y - 1], [x + 5, y + 7], [x - 3, y + 9]], STEEL);
    });
    part(() => ell(20, 16, 1.8, 1.8, GOLD));
    twinkle(f, 20, 21, 10);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bld_dutch_drawbridge_white_16bit;
},
function(){
const eq_hourglass_crystal_staff_16bit = (() => {
  // 先端の砂時計が反転する時空導師の銀杖　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function ease(a, b, f) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f, t) {
    const C = 33.5, CY = 21;
    part(() => {
      cap(C, 38, C, 57, 2.4, 2.4, SILVER);
      for (let y = 38; y < 57; y++) {
        const k = (y * 1 + 48 - Math.floor(f / 4)) % 6;
        if (k < 2) { px(32 + k, y, "#4c5270"); px(34 + k, y + 1, "#4c5270"); }
        if (k === 2) px(32, y, "#ffffff");
      }
    });
    part(() => { rect(30, 46, 8, 3, "#e8a628"); rect(31, 46, 6, 1, "#fff2b0"); });
    part(() => { rect(31, 55, 6, 3, "#e8a628"); rect(32, 55, 4, 1, "#fff2b0"); });
    part(() => { poly([[C, 57], [38, 59.5], [C, 62], [29, 59.5]], BLUE); px(32, 59, "#ffffff"); });
    for (const s of [-1, 1]) {
      part(() => poly([[C + s * 3, 36], [C + s * 12, 33], [C + s * 19, 24], [C + s * 18, 34], [C + s * 14, 40], [C + s * 8, 41], [C + s * 3, 40]], SILVER));
      seg(C + s * 6, 37, C + s * 16, 31, "#737b9c");
    }
    part(() => area(C - 16, CY - 16, C + 16, CY + 16, (x, y) => {
      const dx = x - C, dy = y - CY, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 11.6 || d > 15.4) return null;
      const lit = (-dx * 0.6 - dy * 0.8) / d;
      return tone(SILVER, Math.floor((lit + 1) * 2.1 + (d > 13.5 ? 0 : 0.6)));
    }));
    const ang = Math.PI * ease(35, 48, f), c = Math.cos(ang), s = Math.sin(ang), p = Math.min(1, f / 33);
    part(() => area(C - 12, CY - 12, C + 12, CY + 12, (x, y) => {
      const dx = x - C, dy = y - CY, u = dx * c + dy * s, v = -dx * s + dy * c;
      const au = Math.abs(u), av = Math.abs(v);
      if (av > 9.4) return null;
      if (av > 7.2) return au > 6.6 ? null : au > 5 ? "#b5701c" : u < -2 ? "#fff2b0" : "#e8a628";
      const hw = 1.2 + 4.6 * Math.pow(Math.min(1, av / 5), 0.8);
      if (au > hw) return null;
      const top = v < 0 && v > -6.5 + 6.5 * p;
      const bottom = v > 0 && v > 7.4 - 6.6 * p + au * 0.35 * p;
      const stream = v >= 0 && au < 0.9 && p < 1 && f % 2 === Math.floor(Math.abs(v)) % 2;
      if (top || bottom || stream) return (Math.floor(x + y * 3) % 5 === 0) ? "#c8f4ff" : au > hw - 1.5 ? "#2a48a0" : "#3a8cf0";
      return au > hw - 1 ? "#8fb8e8" : u < -hw + 2.4 ? "#ffffff" : "#d8ecff";
    }), "#1c2a66");
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2;
      part(() => ell(C + Math.cos(a) * 13.5, CY + Math.sin(a) * 13.5, 2.4, 2.4, BLUE));
      px(C + Math.cos(a) * 13.5 - 1, CY + Math.sin(a) * 13.5 - 1, "#ffffff");
    }
    part(() => poly([[C, 4], [37, 7], [C, 10], [30, 7]], BLUE));
    for (let k = 0; k < 3; k++) {
      const a = t + k * Math.PI * 2 / 3;
      glint(C + Math.cos(a) * 20, CY + Math.sin(a) * 12, "#a8e4ff");
      glint(C + Math.cos(a - 0.2) * 20, CY + Math.sin(a - 0.2) * 12, "#5fa4ee");
    }
    twinkle(f, 6, 22, 11, "#a8e4ff");
    twinkle(f, 24, 47, 30);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eq_hourglass_crystal_staff_16bit;
},
function(){
const nat_corkscrew_rush_plant_16bit = (() => {
  // 緑の茎がくるくる螺旋に巻くラセンイ草　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
  const WOOD = ["#4a2418", "#75391e", "#a55a2a", "#cf8440", "#eeb066"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const stems = [
      [27, 30, 3.6, 1.0, -15, 2], [41, 28, 3.6, 3.0, 15, 4], [25, 39, 4.2, 2.0, -9, 1],
      [43, 41, 4.2, 4.0, 9, 3], [34, 46, 4.8, 0.3, 0, 0]
    ];
    for (let n = 0; n < stems.length; n++) {
      const [x0, h0, A, ph, lean, lag] = stems[n];
      const boing = Math.sin(t * 2 - lag * 0.7), sway = Math.sin(t - lag * 0.5) * 2.2, h = h0 + boing * 1.6;
      const pos = s => {
        const k = s / h, th = s / h * h0 * 0.68 + ph, amp = A * Math.min(1, k * 2.6);
        return [x0 + lean * k + Math.sin(th) * amp + sway * k * k, 55 - s + Math.cos(th) * amp * 0.5, Math.cos(th)];
      };
      for (const front of [false, true]) {
        part(() => {
          for (let s = 0; s <= h; s += 0.4) {
            const q = pos(s);
            if ((q[2] >= 0) !== front) continue;
            ell(q[0], q[1], 1.55, 1.55, front ? ["#35a04c", "#6cc85a", "#b4ea80"] : ["#124a34", "#1e7344", "#35a04c"]);
          }
        }, "#0c3020");
      }
      const tip = pos(h);
      if (n >= 2) part(() => { ell(tip[0], tip[1] - 2, 2, 3.2, WOOD, 0.2); px(tip[0] - 1, tip[1] - 3, "#ffd99a"); });
      else part(() => ell(tip[0], tip[1] - 1, 1.6, 2, GREEN));
    }
    part(() => {
      poly([[12, 62], [15, 57], [21, 54], [28, 55], [33, 52], [41, 54], [47, 53], [53, 57], [56, 62], [48, 64], [20, 64]], ["#3a2018", "#5c3420", "#80502c", "#a87440"]);
      for (let i = 0; i < 24; i++) px(17 + (i * 13) % 35, 57 + (i * 5) % 6, i % 3 ? "#4a2818" : "#c89458");
    });
    for (const m of [[22, 55, 6, 2.4], [37, 54, 7, 2.6], [48, 56, 5, 2.2]]) part(() => ell(m[0], m[1], m[2], m[3], GREEN), "#124a34");
    part(() => ell(17, 61, 3.4, 2.4, SILVER));
    part(() => ell(51, 61, 2.6, 2, SILVER));
    for (const d of [[14, 36, 0], [55, 30, 24]]) {
      const p = (f + d[2]) % 48;
      if (p < 20) { glint(d[0], d[1] + p, "#d8f4ff"); glint(d[0], d[1] + p + 1, "#66b4ee"); }
    }
    twinkle(f, 12, 46, 14, "#b4ea80");
    twinkle(f, 34, 18, 20, "#b4ea80");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nat_corkscrew_rush_plant_16bit;
},
function(){
const mon_bottle_ship_mimic_16bit = (() => {
  // ガラス瓶の中から触手を伸ばす小瓶海魔　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const WOOD = ["#4a2418", "#75391e", "#a55a2a", "#cf8440", "#eeb066"];
  const CREAM = ["#a8886c", "#cfb08c", "#ead2a8", "#fbeaca", "#fffaea"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const GL = ["#3a78c0", "#5aa4dc", "#84c8ee", "#b0e4fa"];
    const PU = ["#3c1860", "#602890", "#8a42b8", "#b468d8", "#dca0f0"];
    for (const x of [13, 37]) part(() => poly([[x, 49], [x + 4, 53], [x + 8, 49], [x + 10, 60], [x - 2, 60]], WOOD));
    part(() => { rect(8, 58, 42, 4, "#a55a2a"); rect(8, 58, 42, 1, "#eeb066"); rect(8, 61, 42, 1, "#75391e"); });
    part(() => {
      ell(27, 35, 22, 18, GL);
      poly([[43, 27], [49, 30], [56, 30], [56, 42], [49, 42], [43, 46]], GL);
    }, "#163a6a");
    part(() => {
      rect(17, 22, 1, 21, "#75391e");
      poly([[18, 23], [27, 28], [27, 33], [18, 35]], CREAM);
      poly([[16, 25], [9, 33], [16, 34]], CREAM);
      rect(17, 20, 1, 2, "#75391e"); rect(18, 20, 4, 2, "#d8342f");
      poly([[8, 41], [28, 41], [24, 47], [12, 47]], WOOD);
      rect(10, 42, 16, 1, "#eeb066");
    }, "#2a2050");
    area(7, 45, 47, 52, (x, y) => {
      const u = (x - 27) / 21, v = (y - 35) / 17;
      if (u * u + v * v > 1) return null;
      const top = 46 + Math.round(Math.sin(x * 0.5 + t * 2));
      return y < top ? null : y === top ? "#d8f4ff" : "#2a60b0";
    });
    const bob = Math.round(Math.sin(t * 2));
    part(() => {
      ell(34, 37 + bob, 13, 11, PU);
      cap(24, 41, 13 + Math.sin(t) * 2, 44, 3, 1.4, PU);
      cap(30, 46, 24, 49 + bob, 3, 1.4, PU);
      cap(42, 43, 47, 47 + bob, 3, 1.6, PU);
      for (const q of [[17, 44], [27, 48], [44, 45]]) px(q[0], q[1], "#ffb0d8");
    }, "#22083c");
    for (const x of [29, 40]) {
      if (f >= 30 && f < 33) { rect(x - 3, 36 + bob, 7, 1, "#22083c"); continue; }
      part(() => ell(x, 36 + bob, 4.2, 4.6, ["#d88a10", "#ffc820", "#ffe44a", "#fff6a0"]), "#22083c");
      const look = Math.round(Math.sin(t));
      rect(x - 1 + look, 34 + bob, 3, 5, "#251728");
      px(x - 1 + look, 34 + bob, "#ffffff");
    }
    rect(33, 43 + bob, 3, 1, "#22083c"); px(32, 42 + bob, "#22083c"); px(36, 42 + bob, "#22083c");
    rect(24, 42 + bob, 3, 1, "#ff80b0"); rect(43, 42 + bob, 3, 1, "#ff80b0");
    path([[9, 30], [12, 24], [18, 20], [25, 19]], "#ffffff");
    path([[10, 33], [11, 29]], "#ffffff");
    path([[41, 22], [44, 25], [46, 29]], "#d8f4ff");
    seg(44, 33, 54, 33, "#e8fbff");
    part(() => { rect(55, 27, 4, 18, "#84c8ee"); rect(55, 27, 1, 18, "#d8f4ff"); rect(58, 27, 1, 18, "#3a78c0"); }, "#163a6a");
    for (let k = 0; k < 3; k++) {
      const y0 = 32 + k * 4.5, w = Math.sin(t * 2 + k * 2.1);
      const end = k === 0 ? [60, 22 + w] : k === 1 ? [62, 37 + w * 2.5] : [61, 49 + w * 1.5];
      const mid = k === 0 ? [62, 30 + w] : k === 1 ? [60, 36] : [62, 43];
      part(() => {
        cap(57, y0, mid[0], mid[1], 2.2, 1.8, PU);
        cap(mid[0], mid[1], end[0], end[1], 1.8, 1, PU);
        px(mid[0] - 1, mid[1], "#ffb0d8");
      }, "#22083c");
    }
    const cy = 15 + Math.round(Math.sin(t * 2) * 1.5);
    part(() => {
      poly([[52, cy - 1], [61, cy - 3], [62, cy + 4], [54, cy + 6]], ["#8a5c30", "#b88048", "#dca868", "#f4cc90"]);
      px(56, cy + 1, "#8a5c30"); px(59, cy + 2, "#8a5c30"); px(55, cy + 3, "#8a5c30");
    });
    for (let k = 0; k < 3; k++) {
      const p = (f + k * 16) % 48;
      if (p < 28) { const x = 38 + k * 3 + Math.round(Math.sin(p * 0.3)), y = 30 - p * 0.4; if (y > 21) { glint(x, y, "#ffffff"); glint(x + 1, y, "#d8f4ff"); } }
    }
    twinkle(f, 14, 13, 23);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mon_bottle_ship_mimic_16bit;
},
function(){
const char_windmill_miller_16bit = (() => {
  // 白い粉まみれのエプロンで麦袋を担ぐ粉ひき職人　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const WOOD = ["#4a2418", "#75391e", "#a55a2a", "#cf8440", "#eeb066"];
  const CREAM = ["#a8886c", "#cfb08c", "#ead2a8", "#fbeaca", "#fffaea"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const SKIN = ["#c87858", "#f0a880", "#ffcca4", "#ffe4c8"];
    const LINEN = ["#8a6040", "#b88c60", "#dcb888", "#f0d8ac"];
    const HAIR = ["#4a2418", "#75391e", "#a55a2a", "#d08444"];
    const BURLAP = ["#7a4c24", "#a87434", "#d09c4c", "#ecc474", "#fce4a4"];
    const hop = f >= 8 && f < 20 ? -Math.round(4 * Math.sin((f - 8) / 12 * Math.PI)) : 0;
    const squash = f >= 20 && f < 25 ? 1 : 0;
    const breathe = f % 24 < 12 ? 0 : 1;
    for (const x of [22, 34]) {
      part(() => rect(x, 52, 7, 6, "#5c3c34"));
      part(() => poly([[x - 2, 57], [x + 7, 57], [x + 8, 63], [x - 3, 63]], WOOD));
    }
    part(() => poly([[20, 39], [42, 39], [45, 54], [18, 54]], LINEN));
    part(() => {
      poly([[24, 43], [39, 43], [43, 56], [20, 56]], ["#c4cbe0", "#e4e9f5", "#f8faff", "#ffffff"]);
      rect(27, 49, 9, 1, "#aab4d4"); rect(27, 49, 1, 4, "#aab4d4"); rect(35, 49, 1, 4, "#aab4d4");
      for (const q of [[25, 46], [26, 47], [37, 46], [39, 53], [23, 54], [33, 54]]) px(q[0], q[1], "#dcc8a0");
    }, "#4a3050");
    seg(25, 42, 23, 39, "#8a6040"); seg(38, 42, 40, 39, "#8a6040");
    part(() => { cap(20, 42, 14, 49, 3.6, 3, LINEN); });
    part(() => ell(14, 51, 3.2, 3.2, SKIN));
    part(() => ell(29, 27 + breathe, 13, 12, SKIN));
    part(() => ell(15.5, 30 + breathe, 2.4, 3, SKIN));
    part(() => {
      poly([[16, 22], [20, 19], [39, 19], [43, 23], [42, 28], [40, 24], [33, 23], [30, 25], [27, 22], [20, 24], [18, 30], [16, 28]], HAIR);
    }, "#2c1410");
    part(() => {
      ell(28, 15 + breathe, 13, 7, CREAM);
      rect(16, 19 + breathe, 26, 3, "#cfb08c"); rect(16, 19 + breathe, 26, 1, "#a8886c");
    });
    px(23, 13, "#ffffff"); px(24, 12, "#ffffff"); rect(31, 11, 2, 1, "#ffffff");
    for (const x of [23, 34]) {
      if (f % 48 >= 36 && f % 48 < 39) rect(x - 1, 29 + breathe, 4, 1, "#251728");
      else { rect(x, 27 + breathe, 3, 4, "#251728"); px(x, 27 + breathe, "#ffffff"); px(x + 2, 30 + breathe, "#a0603c"); }
    }
    rect(19, 31 + breathe, 3, 2, "#ff8878"); rect(37, 31 + breathe, 3, 2, "#ff8878");
    part(() => { ell(26, 34 + breathe, 4, 2, HAIR, 0.25); ell(33, 34 + breathe, 4, 2, HAIR, -0.25); }, "#2c1410");
    rect(28, 36 + breathe, 4, 1, "#8c2448"); rect(29, 37 + breathe, 2, 1, "#ff6f8b");
    rect(29, 32 + breathe, 2, 1, "#e8906c");
    part(() => {
      ell(48, 29 + hop + squash, 13 + squash, 12 - squash, BURLAP, -0.25);
      poly([[47, 18 + hop], [44, 11 + hop], [49, 13 + hop], [55, 10 + hop], [53, 19 + hop]], BURLAP);
    }, "#4a2810");
    part(() => { rect(46, 17 + hop, 8, 2, "#c8403c"); rect(46, 17 + hop, 8, 1, "#f2634a"); });
    for (let y = 23; y < 39; y += 3) for (let x = 39; x < 58; x += 3) if (((x - 48) ** 2) / 144 + ((y - 29) ** 2) / 110 < 0.7) px(x + (y % 2), y + hop, "#b88440");
    seg(50, 24 + hop, 50, 36 + hop, "#7a4c24");
    for (let k = 0; k < 3; k++) {
      seg(50, 27 + k * 3 + hop, 46, 24 + k * 3 + hop, "#fff0b0");
      seg(50, 27 + k * 3 + hop, 54, 24 + k * 3 + hop, "#fff0b0");
    }
    part(() => { cap(40, 43, 51, 46, 3.6, 3.2, LINEN); cap(51, 46, 50, 41 + hop, 3.2, 2.8, LINEN); });
    part(() => { ell(50, 39 + hop, 3.6, 3, SKIN); px(48, 39 + hop, "#c87858"); px(50, 39 + hop, "#c87858"); });
    if (f >= 19 && f < 34) {
      const d = f - 19;
      const r = d < 8 ? 2.4 : d < 12 ? 1.6 : 0.8;
      for (const q of [[37 - d * 0.5, 17 - d * 0.6, 1], [59 + d * 0.2, 20 - d * 0.7, 0.8], [57 + d * 0.3, 42 + d * 0.2, 1], [44 - d * 0.2, 10 - d * 0.3, 0.7]]) {
        part(() => ell(q[0], q[1], r * q[2] + 0.4, r * q[2], ["#e4e9f5", "#ffffff"]), "#9aa0c0");
      }
    }
    twinkle(f, 40, 56, 13);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return char_windmill_miller_16bit;
},
function(){
const tool_metal_rivet_gun_16bit = (() => {
  // 金属板をカシメ留めする黄色いハンドリベッター　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const STEEL = ["#15131f", "#2a2838", "#45455c", "#6c6f8a", "#a4a9c2"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function ease(a, b, f) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f, t) {
    const sq = ease(11, 17, f) - ease(30, 42, f);
    const th = 0.38 - 0.25 * sq;
    const YE = ["#8a5200", "#c88400", "#f4b400", "#ffd830", "#fff590"];
    for (const s of [-1, 1]) {
      const sx = 34 + s * 4, sy = 31, dx = s * Math.sin(th), dy = Math.cos(th);
      const at = d => [sx + dx * d, sy + dy * d];
      const a = at(0), b = at(12), c = at(24.5), e = at(27);
      part(() => cap(a[0], a[1], b[0], b[1], 3, 2.4, STEEL));
      part(() => {
        cap(b[0], b[1], c[0], c[1], 3, 4, YE);
        for (let d = 17; d < 25; d += 3) { const q = at(d); seg(q[0] - dy * 2.4, q[1] + dx * 2.4, q[0] + dy * 2.4, q[1] - dx * 2.4, "#a86800"); }
      });
      part(() => cap(c[0], c[1], e[0], e[1], 4, 3.4, STEEL));
    }
    part(() => {
      for (let k = 0; k < 5; k++) {
        const y = 40 + k * 2.4, w = 4 + (y - 31) * Math.tan(th) - 3;
        seg(34 - w, y, 34 + w, y + 1.5, k % 2 ? "#a5aec8" : "#f8faff");
      }
    });
    part(() => poly([[25, 34], [25, 24], [29, 18], [39, 18], [43, 24], [43, 34], [39, 38], [29, 38]], STEEL));
    seg(28, 24, 28, 33, "#8a90ac"); seg(29, 20, 37, 20, "#8a90ac");
    part(() => { rect(29, 14, 11, 5, "#6c6f8a"); rect(29, 14, 11, 1, "#d3daec"); rect(32, 15, 1, 4, "#a4a9c2"); rect(36, 15, 1, 4, "#2a2838"); });
    part(() => { rect(32, 11, 5, 3, "#45455c"); rect(32, 11, 2, 3, "#a4a9c2"); });
    const push = Math.round(sq * 1.4);
    part(() => { rect(30, 9 + push, 9, 2, "#d3daec"); rect(30, 9 + push, 9, 1, "#ffffff"); });
    part(() => { rect(32, 4 + push, 5, 5, "#a5aec8"); rect(33, 3 + push, 3, 1, "#d3daec"); rect(33, 4 + push, 1, 5, "#ffffff"); });
    part(() => ell(34, 30, 4.4, 4.4, SILVER));
    part(() => ell(34, 30, 2, 2, STEEL));
    seg(33, 29, 35, 31, "#f8faff");
    part(() => { rect(30, 22, 9, 3, "#d8342f"); rect(30, 22, 9, 1, "#ff9a72"); });
    for (const q of [[13, 56, 0.4], [55, 57, -0.5]]) {
      part(() => {
        ell(q[0], q[1], 4.4, 2.4, SILVER, q[2]);
        cap(q[0], q[1], q[0] + q[2] * 8, q[1] - 5, 1.8, 1.8, SILVER);
      });
    }
    if (f >= 17 && f < 25) {
      const d = 4 + (f - 17);
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        glint(34 + s * (d + k), 9, "#ffd830");
        glint(34 + s * (d * 0.8 + k), 9 - (d * 0.5 + k * 0.5), "#ffd830");
      }
    }
    twinkle(f, 19, 38, 5);
    twinkle(f, 40, 13, 52);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tool_metal_rivet_gun_16bit;
},
function(){
const med_dental_shade_guide_16bit = (() => {
  // 歯の白さを比べる扇形のシェード見本　12fps・48コマ
  const S = 68, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S).fill(null);
  const pool = [], post = [], mist = [], rgb = {};
  let g = base, depth = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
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
  function part(fn, line) {
    const prev = g, saved = [bx0, by0, bx1, by1], o = line === undefined ? K : line;
    const t = pool[depth] || (pool[depth] = new Array(S * S).fill(null));
    g = t; depth++; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    depth--; g = prev;
    const lx = bx0, ly = by0, hx = bx1, hy = by1;
    [bx0, by0, bx1, by1] = saved;
    if (hx < lx) return;
    for (let y = ly - 1; y <= hy + 1; y++) {
      for (let x = lx - 1; x <= hx + 1; x++) {
        const i = y * S + x;
        if (t[i]) continue;
        if (o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let y = ly; y <= hy; y++) {
      for (let x = lx; x <= hx; x++) {
        const i = y * S + x;
        if (t[i]) { px(x, y, t[i]); t[i] = null; }
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = S; i < S * S - S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;
    for (const m of mist) {
      for (const d of [1, -1, S, -S]) {
        const i = m[1] * S + m[0] + d;
        if (inner(i % S, Math.floor(i / S)) && !out[i]) out[i] = "#968db3";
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
  const SILVER = ["#4c5270", "#737b9c", "#a5aec8", "#d3daec", "#f8faff"];
  const STEEL = ["#15131f", "#2a2838", "#45455c", "#6c6f8a", "#a4a9c2"];
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * (u * ca - v * sa) - 0.55 * (u * sa + v * ca) + 0.7 * Math.sqrt(1 - d);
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#ffe66d" : "#ffffff";
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }

  function scene(f, t) {
    const PX = 33, PY = 56;
    const shades = [
      ["#8a6428", "#b89048", "#dcb86c", "#f0d490"], ["#96743c", "#c4a260", "#e6c884", "#f8e2ac"],
      ["#a08858", "#ccb47c", "#ead8a0", "#fcecc4"], ["#a8987a", "#d2c2a0", "#efe2c0", "#fff4da"],
      ["#aca494", "#d6cebc", "#f0eada", "#fffaee"], ["#a4a8bc", "#cfd3e2", "#eceef6", "#ffffff"],
      ["#98b0d8", "#c8dcf4", "#ecf6ff", "#ffffff"]
    ];
    const pop = f >= 8 && f < 34 ? Math.sin((f - 8) / 26 * Math.PI) * 4 : 0;
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 16 * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), vx = Math.sin(a), vy = -Math.cos(a);
      const off = i === 6 ? pop : 0, R = 28 + off;
      const cx = PX + vx * R, cy = PY + vy * R;
      part(() => cap(PX + vx * off, PY + vy * off, PX + vx * (R - 6), PY + vy * (R - 6), 1.7, 1.7, SILVER));
      part(() => area(cx - 10, cy - 10, cx + 10, cy + 10, (x, y) => {
        const u = (x - cx) * ux + (y - cy) * uy, v = (x - cx) * vx + (y - cy) * vy;
        if (v < -5.5 || v > 8) return null;
        let hw = v < -2 ? 2.4 + (v + 5.5) * 0.3 : 3.5;
        if (v > 5.5) hw = 3.5 - (v - 5.5) * 0.8;
        if (v > 7 && Math.abs(u) < 0.8) return null;
        if (Math.abs(u) > hw) return null;
        const r = shades[i];
        return u < -1.6 && v > -2 && v < 5 ? r[3] : u > 1.8 ? r[0] : v < -2.5 ? r[1] : r[2];
      }));
      part(() => cap(cx - vx * 7 - ux * 1.5, cy - vy * 7 - uy * 1.5, cx - vx * 7 + ux * 1.5, cy - vy * 7 + uy * 1.5, 2, 2, SILVER));
      px(PX + vx * (13 + off), PY + vy * (13 + off), i < 3 ? "#b5701c" : "#3a72d4");
    }
    part(() => poly([[29, 56], [37, 56], [39, 62], [33, 64], [27, 62]], SILVER));
    part(() => ell(PX, PY, 7.5, 7, SILVER));
    part(() => ell(PX, PY, 3.6, 3.6, STEEL));
    seg(31, 54, 35, 58, "#d3daec");
    seg(27, 54, 29, 51, "#ffffff");
    if (pop > 2) {
      const a = 48 * Math.PI / 180;
      const x = PX + Math.sin(a) * (30 + pop), y = PY - Math.cos(a) * (30 + pop);
      star(x - 2, y - 3, f < 16 || f >= 28 ? 2 : 4, "#8fd8ff");
    }
    twinkle(f, 38, 17, 30);
    twinkle(f, 44, 34, 22);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return med_dental_shade_guide_16bit;
}
]);
