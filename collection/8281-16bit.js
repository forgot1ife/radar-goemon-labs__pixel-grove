window.pixelBatch("8281-16bit",[
function(){
const raffia_sun_wall_mirror_16bit = (() => {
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

  const RAF = ["#8a5c2a", "#b58844", "#d8b46a", "#eed595", "#fdf0c4"];
  function scene(f, t) {
    for (let i = 0; i < 20; i++) {
      const long = i % 2 === 0;
      const a = i * TAU / 20 - Math.PI / 2 + Math.sin(t * 2 + i * 1.3) * 0.045;
      const r = long ? 28.5 : 23.5, w = long ? 0.135 : 0.12;
      const P = (rr, da) => [34 + Math.cos(a + da) * rr, 34 + Math.sin(a + da) * rr];
      const lit = -Math.cos(a) * 0.55 - Math.sin(a) * 0.8;
      const c = lit > 0.3 ? [RAF[4], RAF[3], RAF[2]] : lit > -0.4 ? [RAF[3], RAF[2], RAF[1]] : [RAF[2], RAF[1], RAF[0]];
      part(() => {
        poly([P(15, -0.17), P(r - 5, -w), P(r, 0), P(r - 5, w), P(15, 0.17)], c[1]);
        path([P(16, -0.09), P(r - 4, -0.06)], c[0]);
        path([P(16, 0.09), P(r - 4, 0.06)], c[2]);
        const b = P(r - 6, 0);
        px(b[0], b[1], "#a0522d");
      }, "#5a3416");
    }
    part(() => ell(34, 34, 18, 18, "#b58844"), "#5a3416");
    for (let y = 15; y <= 53; y++) for (let x = 15; x <= 53; x++) {
      const d = Math.hypot(x - 34, y - 34);
      if (d > 18.2 || d < 13) continue;
      const a = Math.atan2(y - 34, x - 34);
      const br = Math.floor((a * 17 / Math.PI + d * 0.55 * (d < 15.6 ? 1 : -1)) + 100) % 2;
      let k = br ? 3 : 1;
      if (x + y > 76) k--;
      if (x + y < 56) k++;
      if (Math.abs(d - 15.6) < 0.6) k = 0;
      px(x, y, RAF[k]);
    }
    part(() => ell(34, 34, 13, 13, ["#5a3416", "#8a5c2a", "#c99a50"]), "#5a3416");
    part(() => {
      ell(34, 34, 11, 11, "#8fc4dc");
      for (let y = 23; y <= 45; y++) for (let x = 23; x <= 45; x++) {
        if (!g[y * S + x]) continue;
        const v = y - 34 + (x - 34) * 0.35;
        px(x, y, v < -5 ? "#d8f2f8" : v < 0 ? "#aadaea" : v < 6 ? "#7fb2d0" : "#5a86ac");
      }
    }, "#4a3020");
    const pos = ((f * 2) % 96) + 14;
    const map = { "#d8f2f8": "#ffffff", "#aadaea": "#f4fdff", "#7fb2d0": "#e4f6fc", "#5a86ac": "#c8e8f4" };
    shine(pos, 5, 1, map);
    shine(pos + 8, 2, 1, map);
    path([[26, 31], [28, 27], [31, 25]], W);
    twinkle(f, 6, 30, 29);
    twinkle(f, 30, 45, 19);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return raffia_sun_wall_mirror_16bit;
},
function(){
const raw_damascus_steel_billet_16bit = (() => {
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

  const DK = ["#1d2130", "#2e3448", "#444c64"];
  const LT = ["#7c88a2", "#aab6cc", "#dce6f4"];
  function face(p, lvl, mapUV, f) {
    part(() => {
      poly(p, "#000000");
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (g[y * S + x] !== "#000000") continue;
        const [u, v] = mapUV(x, y);
        const w = v + Math.sin(u * 0.21) * 3.4 + Math.sin(u * 0.47 + v * 0.3) * 1.5 + Math.sin(u * 0.09 + 2) * 2;
        const m = ((w % 5) + 5) % 5;
        const sheen = (x - y * 0.6 - f * 2.5 + 480) % 120;
        const boost = sheen < 6 ? 2 : sheen < 10 ? 1 : 0;
        let c;
        if (m < 2.1) c = LT[Math.min(2, Math.max(0, lvl + boost + (m < 0.8 ? 1 : 0) - 1))];
        else c = DK[Math.min(2, Math.max(0, lvl - 1 + (boost > 1 ? 1 : 0) + (m > 4.2 ? 1 : 0)))];
        if (boost === 2 && m < 2.1) c = "#f6fbff";
        px(x, y, c);
      }
    }, "#14141f");
  }
  function scene(f, t) {
    face([[5, 33], [20, 18], [63, 18], [48, 33]], 2, (x, y) => [x - (33 - y), (y - 18) * 1.3 + 2], f);
    face([[5, 33], [48, 33], [48, 52], [5, 52]], 1, (x, y) => [x + 11, y - 33], f);
    face([[48, 33], [63, 18], [63, 37], [48, 52]], 0, (x, y) => [(x - 48) * 2.4 + 58, y - 33 + (x - 48)], f);
    seg(6, 33, 47, 33, "#f0f6ff"); seg(48, 34, 48, 50, "#8a96b0"); seg(49, 32, 61, 20, "#c4d0e4"); seg(21, 19, 61, 19, "#eef4ff");
    for (const [x, y] of [[12, 51], [30, 51], [55, 44]]) { px(x, y, "#b4642c"); px(x + 1, y, "#8a4420"); }
    twinkle(f, 2, 10, 33, "#bfe4ff");
    twinkle(f, 18, 48, 33, "#bfe4ff");
    twinkle(f, 34, 57, 21, "#bfe4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return raw_damascus_steel_billet_16bit;
},
function(){
const turkish_saz_baglama_16bit = (() => {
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

  const WOOD = ["#5c2a10", "#8a451a", "#b4692a", "#d98f42", "#f2b866"];
  const TOP = ["#c98c46", "#e0ab62", "#f0c67e", "#fbdc9c"];
  function scene(f, t) {
    const hx = 56, hy = 11;
    part(() => cap(30, 37, hx, hy, 3, 2.6, ["#4a2410", "#73401c", "#a0632c", "#c58a48"]), "#2e1408");
    part(() => cap(52, 15, 60, 7, 3.4, 2.8, WOOD), "#2e1408");
    for (const [x, y, dx, dy] of [[52, 11, -5, -4], [56, 8, -4, -2], [57, 15, 4, 4], [60, 11, 2, 4]]) {
      part(() => { cap(x, y, x + dx, y + dy, 0.8, 0.8, "#e8d4b0"); ell(x + dx, y + dy, 1.9, 1.9, ["#2c1a18", "#4e3028", "#8a5a40"]); }, "#1c0c08");
    }
    part(() => {
      ell(21, 45, 16.5, 16.5, WOOD);
      poly([[9, 34], [24, 31], [33, 34], [37, 43], [34, 52]], "#8a451a");
      for (let y = 25; y < 64; y++) for (let x = 3; x < 42; x++) {
        if (!g[y * S + x]) continue;
        const a = Math.atan2(y - 33, x - 33);
        const s = Math.floor(a * 13 + 100) % 2;
        const lit = x + y < 58 ? 1 : x + y > 74 ? -1 : 0;
        px(x, y, WOOD[(s ? 3 : 1) + lit]);
      }
    }, "#2e1408");
    part(() => {
      ell(24, 42, 12.5, 12.5, "#e0ab62");
      poly([[15, 34], [28, 31], [33, 34], [36, 43], [33, 47]], "#e0ab62");
      for (let y = 26; y < 58; y++) for (let x = 8; x < 40; x++) {
        if (!g[y * S + x]) continue;
        const u = x - y;
        px(x, y, x + y < 56 ? TOP[3] : x + y > 76 ? TOP[1] : (u + 90) % 4 === 0 ? TOP[1] : TOP[2]);
      }
    }, "#5c2a10");
    ell(26, 40, 5.2, 5.2, "#7a3a14");
    ell(26, 40, 3.8, 3.8, "#2a1008");
    for (let i = 0; i < 8; i++) px(26 + Math.cos(i * TAU / 8) * 4.6, 40 + Math.sin(i * TAU / 8) * 4.6, "#fdf0d0");
    path([[24, 40], [26, 38], [28, 40], [26, 42], [24, 40]], "#8a451a");
    for (let i = 0; i < 6; i++) {
      const x = 35 + i * 3.6, y = 32 - i * 3.6;
      seg(x - 2, y - 2, x + 2, y + 2, "#fbe8c0");
    }
    part(() => cap(13, 49, 19, 55, 1.6, 1.6, ["#1c0c08", "#3a1c10", "#6a3a20"]), "#1c0c08");
    const amp = [1.6, 0, -1.6, 0][f % 4];
    for (const [o, ph] of [[-2, 1], [0, -1], [2, 1]]) {
      const x0 = 16 + o * 0.7, y0 = 52 + o * 0.7, x1 = hx + o * 0.7, y1 = hy + o * 0.7;
      const mx = 30 + o * 0.7 + amp * ph * 0.7, my = 38 + o * 0.7 + amp * ph * 0.7;
      const c = o === 0 ? "#ffffff" : "#c8d0e0";
      seg(x0, y0, mx, my, c); seg(mx, my, x1, y1, c);
    }
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      const x = Math.round(30 + p * 24 + Math.sin(p * 9 + i) * 3), y = Math.round(44 + p * (8 + i * 2));
      if (p < 0.08 || p > 0.93) continue;
      const c = i % 2 ? "#ffb42c" : "#ff7a3c";
      part(() => {
        rect(x, y + 3, 3, 2, c);
        rect(x + 2, y - 2, 1, 6, c);
        if (i % 2) { px(x + 3, y - 1, c); px(x + 4, y, c); }
      }, "#5c2a10");
    }
    twinkle(f, 14, 14, 38);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return turkish_saz_baglama_16bit;
},
function(){
const brass_tofu_skimmer_net_16bit = (() => {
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

  const BRS = ["#6e4208", "#a86c10", "#d89c20", "#f7cc48", "#fff09a"];
  const BAM = ["#7a5a1c", "#a8842c", "#d0ac4c", "#ecd27c", "#fff0ae"];
  function scene(f, t) {
    part(() => cap(46, 37, 60, 13, 3.4, 3.4, BAM), "#3c280c");
    for (const k of [0.45, 0.8]) {
      const x = 46 + 14 * k, y = 37 - 24 * k;
      seg(x - 3, y - 2, x + 3, y + 2, "#7a5a1c"); seg(x - 3, y - 3, x + 3, y + 1, "#fff0ae");
    }
    part(() => cap(43, 41, 49, 33, 2.4, 2.4, BRS), "#3c200c");
    part(() => ell(27, 45, 22, 14.5, BRS), "#3c200c");
    part(() => {
      ell(27, 45, 18.5, 11.5, "#8a5a10");
      for (let y = 32; y < 59; y++) for (let x = 7; x < 48; x++) {
        if (!g[y * S + x]) continue;
        const a = (x + y * 2 + 200) % 5, b = (x - y * 2 + 200) % 5;
        px(x, y, a === 0 ? (x < 26 ? "#ffe270" : "#e0a828") : b === 0 ? "#c48a18" : y < 39 ? "#4a2a08" : "#6a420c");
      }
    }, "#3c200c");
    path([[8, 40], [13, 35], [21, 32], [31, 31]], "#fff6b8");
    const j = Math.round(Math.sin(t * 4) * 1.8), sq = Math.round(Math.cos(t * 4));
    ell(28, 49, 13, 4, "#3c200c");
    part(() => {
      poly([[14 + j, 27 - sq], [27 + j, 21 - sq], [40 + j, 27 - sq], [27 + j, 33 - sq]], "#ffffff");
      poly([[14 + j, 27 - sq], [27 + j, 33 - sq], [27, 50], [14, 44]], "#eee8d8");
      poly([[27 + j, 33 - sq], [40 + j, 27 - sq], [40, 44], [27, 50]], "#cdc3b0");
    }, "#6a5648");
    seg(15 + j, 28 - sq, 27 + j, 34 - sq, "#ffffff"); seg(27 + j, 34 - sq, 39 + j, 28 - sq, "#fff8ec");
    path([[18 + j, 27 - sq], [27 + j, 23 - sq], [32 + j, 25 - sq]], "#f0ecdc");
    for (const [x, y] of [[18, 37], [22, 43], [33, 39], [36, 34], [20, 33]]) px(x, y, "#c2b8a6");
    seg(16 + j, 30, 16, 40, "#fffdf4");
    for (const [sx, h, ph] of [[20, 14, 0], [29, 16, 2], [37, 13, 4]]) {
      for (let k = 0; k < h; k++) {
        if ((k - f / 2 + ph * 5 + 480) % 12 >= 8) continue;
        const x = sx + Math.sin(k * 0.45 - t * 2 + ph) * 2.2, y = 20 - k;
        dot(x - 1, y, "#a8a0c0"); dot(x, y, "#ffffff"); dot(x + 1, y, "#e4e2f2");
      }
    }
    twinkle(f, 5, 11, 52);
    twinkle(f, 27, 46, 40);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return brass_tofu_skimmer_net_16bit;
},
function(){
const fx_ocean_biolum_ripple_16bit = (() => {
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

  const SEA = ["#1730a0", "#1c6cd8", "#18b8f0", "#60ecff", "#d8ffff"];
  function scene(f, t) {
    const cx = 34, cy = 40;
    for (let i = 0; i < 3; i++) {
      const p = (((f / 48) * 2 + i / 3) % 1);
      const r = 6 + p * 23, th = p < 0.6 ? 3.6 : p < 0.85 ? 2.8 : 1.8;
      part(() => {
        area(cx - r - 1, cy - r, cx + r + 1, cy + r, (x, y) => {
          const d = Math.hypot(x - cx, (y - cy) / 0.62);
          if (d > r || d < r - th) return null;
          const a = Math.atan2(y - cy, x - cx);
          if (p > 0.85 && Math.sin(a * 9 + i) > 0.35) return null;
          const q = (r - d) / th;
          const lit = q < 0.35 ? 3 : q < 0.7 ? 2 : 1;
          const flick = Math.sin(a * 3 - t * 3 + i * 2) > 0.7 ? 1 : 0;
          return SEA[Math.max(0, Math.min(4, lit + flick - (p > 0.75 ? 1 : 0)))];
        });
      }, "#0c1650");
      for (let k = 0; k < 9; k++) {
        const a = k * TAU / 9 + i * 0.7;
        const x = Math.round(cx + Math.cos(a) * (r + 1)), y = Math.round(cy + Math.sin(a) * (r + 1) * 0.62 - Math.sin(p * Math.PI) * (2 + k % 3 * 3));
        if ((f + k * 5) % 12 < 4) star(x, y, 1, "#60ecff");
        else { dot(x, y, "#d8ffff"); dot(x + 1, y, "#18b8f0"); }
      }
    }
    const b = Math.round(Math.sin(t * 2) * 2);
    part(() => ell(cx, cy, 6, 3.5, SEA.slice(1)), "#0c1650");
    part(() => { cap(cx, cy - 1, cx, cy - 12 - b, 2.2, 0.7, SEA.slice(1)); ell(cx, cy - 17 - b * 2, 2.6, 3, SEA.slice(1)); }, "#0c1650");
    dot(cx - 1, cy - 18 - b * 2, W);
    for (let k = 0; k < 10; k++) {
      const p = ((f + k * 19) % 48) / 48;
      const x = Math.round(cx + (k - 4.5) * 4 * (0.4 + p)), y = Math.round(cy - 4 - Math.sin(p * Math.PI) * (12 + (k * 7) % 17));
      if (p < 0.75) { dot(x, y, p < 0.4 ? "#d8ffff" : "#60ecff"); dot(x, y + 1, "#1c6cd8"); }
    }
    twinkle(f, 4, 14, 24, "#60ecff");
    twinkle(f, 20, 52, 20, "#60ecff");
    twinkle(f, 36, 42, 12, "#60ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush("#0c1650");
    return canvas;
  };
})();
return fx_ocean_biolum_ripple_16bit;
},
function(){
const seahorse_prehensile_tail_16bit = (() => {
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

  const GOLD = ["#7a3c08", "#b0660c", "#e09a1c", "#fac83c", "#fff08c"];
  function scene(f, t) {
    const curl = Math.sin(t);
    const pts = [];
    let x = 37, y = 12.5, a = 1.05;
    const N = 24;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      pts.push([x, y, 7.4 * (1 - u) + 1.5]);
      const step = 4.5 * (1 - u * 0.66);
      a += 0.07 + Math.pow(u, 1.5) * 0.56 + curl * 0.07 * u * u;
      x += Math.cos(a) * step; y += Math.sin(a) * step;
    }
    for (let i = N - 1; i >= 0; i--) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1];
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const nx = dy / L, ny = -dx / L;
      if (i < 17 && i % 2 === 0) {
        part(() => poly([[x0 + nx * (r0 - 1) - dx / L * 2, y0 + ny * (r0 - 1) - dy / L * 2], [x0 + nx * (r0 + 3), y0 + ny * (r0 + 3)], [x0 + nx * (r0 - 1) + dx / L * 2.5, y0 + ny * (r0 - 1) + dy / L * 2.5]], "#e09a1c"), "#4a2008");
        px(x0 + nx * (r0 + 2), y0 + ny * (r0 + 2), "#fff08c");
      }
      part(() => cap(x0, y0, x1, y1, r0, r1, GOLD), "#4a2008");
      if (r0 > 2.6) {
        seg(x0 - nx * r0 * 0.6, y0 - ny * r0 * 0.6, x0 + nx * r0 * 0.6, y0 + ny * r0 * 0.6, "#b0660c");
        px(x0 - nx * r0 * 0.2 + dx * 0.4, y0 - ny * r0 * 0.2 + dy * 0.4, "#fff08c");
        px(x0 - nx * (r0 - 1.5) + dx * 0.5, y0 - ny * (r0 - 1.5) + dy * 0.5, "#ffe8b0");
      }
    }
    part(() => ell(37, 12, 7.4, 4, GOLD, -0.5), "#4a2008");
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const bx = Math.round([12, 16, 57, 53][k] + Math.sin(p * 12 + k) * 1.5), by = Math.round(44 - p * 30);
      const r = k % 2 ? 2 : 1;
      for (let j = 0; j < 8; j++) dot(bx + Math.round(Math.cos(j * TAU / 8) * r), by + Math.round(Math.sin(j * TAU / 8) * r), "#6cb8e8");
      dot(bx - r + 1, by - r + 1, "#e8faff");
    }
    twinkle(f, 8, 40, 14);
    twinkle(f, 30, 48, 32);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return seahorse_prehensile_tail_16bit;
},
function(){
const watch_mainspring_winder_16bit = (() => {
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

  const BR = ["#6e4208", "#a86c10", "#d89c20", "#f7cc48", "#fff09a"];
  const SIL = ["#4a5270", "#8690ac", "#c4cce0", "#f4f7ff"];
  function scene(f, t) {
    const a = t * 2;
    const kx = Math.round(12 + Math.cos(a) * 3), ky = Math.round(34 + Math.sin(a) * 17);
    const behind = Math.cos(a) < 0;
    const crank = () => {
      part(() => cap(13, 34, kx, ky, 2.2, 1.8, SIL));
      part(() => ell(kx, ky, 4, 4, ["#4a200c", "#7a3a14", "#a85a24", "#d88a44"]));
      px(kx - 1, ky - 2, "#ffd09a");
    };
    if (behind) crank();
    part(() => cap(12, 34, 34, 34, 3, 3, BR));
    part(() => rect(16, 28, 13, 13, "#d89c20"));
    for (let y = 28; y < 41; y++) {
      const k = y < 30 ? 2 : y < 33 ? 4 : y < 36 ? 3 : y < 39 ? 2 : 1;
      for (let x = 16; x < 29; x++) px(x, y, (x + Math.floor(f / 2)) % 3 === 0 ? BR[k - 1] : BR[k]);
    }
    part(() => rect(29, 26, 3, 17, "#a86c10"));
    px(30, 28, "#fff09a");
    part(() => ell(13, 34, 3.4, 3.4, BR));
    part(() => ell(45, 34, 16.8, 19, BR));
    part(() => ell(46, 34, 14, 15.5, "#2a1a30"), "#5a3408");
    ell(47, 35, 12.5, 14, "#3a2844");
    const tight = 0.5 - 0.5 * Math.cos(t);
    const turns = 2.6 + tight * 1.3, R = 12.5 - tight * 2.5;
    let prev = null;
    for (let i = 0; i <= 200; i++) {
      const u = i / 200, th = u * turns * TAU + a;
      const r = 2 + (R - 2) * u;
      const p = [46 + Math.cos(th) * r, 34 + Math.sin(th) * r];
      if (prev) {
        const lit = Math.sin(th + 2.3);
        seg(prev[0], prev[1], p[0], p[1], lit > 0.5 ? "#ffffff" : lit > -0.3 ? "#c4cce0" : "#8690ac");
      }
      prev = p;
    }
    seg(prev[0], prev[1], 46 + 13, 34 + 2, "#c4cce0");
    part(() => ell(46, 34, 3, 3, BR));
    path([[46, 34], [46 + Math.cos(a) * 3, 34 + Math.sin(a) * 3]], "#fff09a");
    px(45, 33, W);
    for (let i = 0; i < 6; i++) {
      const th = i * TAU / 6 + 0.3;
      const x = Math.round(45 + Math.cos(th) * 16), y = Math.round(34 + Math.sin(th) * 17.4);
      px(x, y, "#fff09a"); px(x + 1, y + 1, "#6e4208");
    }
    part(() => { cap(45, 53, 45, 56, 3, 3, BR); rect(36, 56, 19, 4, "#a86c10"); });
    rect(37, 56, 17, 1, "#f7cc48");
    if (!behind) crank();
    twinkle(f, 10, 36, 20);
    twinkle(f, 34, 20, 30);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return watch_mainspring_winder_16bit;
},
function(){
const char_gold_leaf_beater_16bit = (() => {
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

  const SKIN = ["#c8785c", "#eaa47c", "#fcc9a0", "#ffe2c4"];
  const AI = ["#121e48", "#1e3270", "#2e4c9c", "#4a70c4"];
  const AU = ["#a86c08", "#e0a818", "#ffd440", "#fff4a0"];
  function scene(f, t) {
    const p = f % 24;
    const lift = p < 14 ? Math.sin(p / 14 * Math.PI / 2) : p < 18 ? 1 : p < 20 ? 0.4 : 0;
    const bob = p >= 20 && p < 23 ? 1 : 0;
    part(() => { ell(20, 54, 15, 6.5, AI); cap(10, 56, 29, 57, 4, 4, AI); });
    part(() => ell(32, 58, 4.5, 2.8, SKIN));
    off(0, bob, () => {
      part(() => poly([[13, 34], [29, 34], [33, 52], [9, 52]], AI));
      seg(17, 34, 23, 44, "#e8e4d8"); seg(18, 34, 24, 44, "#fffaf0"); seg(28, 34, 23, 44, "#e8e4d8");
      rect(11, 47, 21, 3, "#c8a060"); rect(11, 47, 21, 1, "#ecd090");
      for (let i = 0; i < 6; i++) px(12 + i * 3, 41 + (i % 2) * 2, "#4a70c4");
      part(() => ell(21, 23, 12.5, 12, SKIN));
      part(() => {
        ell(21, 17, 13.5, 8.5, ["#1c1018", "#33202c", "#50364a"]);
        poly([[8, 17], [12, 17], [12, 28], [9, 26]], "#33202c");
      });
      part(() => poly([[8, 17], [34, 16], [34, 20], [8, 21]], "#f4f4fc"));
      rect(9, 20, 25, 1, "#b8bcd8");
      part(() => { poly([[9, 18], [5, 14], [5, 19]], "#f4f4fc"); poly([[9, 20], [5, 25], [9, 24]], "#dfe0f0"); });
      for (let x = 14; x < 32; x += 5) px(x, 18, "#d83040");
      for (const x of [21, 29]) {
        if (p >= 19 && p < 23) { seg(x - 1, 25, x, 26, K); seg(x, 26, x + 1, 25, K); }
        else { rect(x - 1, 23, 3, 4, K); px(x - 1, 23, W); }
        seg(x - 2, 21 + (x > 25 ? 1 : 0), x + 1, 22 - (x > 25 ? 1 : 0), "#33202c");
      }
      rect(17, 28, 3, 1, "#ff8a8a"); rect(31, 28, 2, 1, "#ff8a8a");
      rect(24, 30, 4, 1, "#8c2a34");
      px(12, 26, SKIN[0]); px(12, 27, SKIN[0]);
    });
    part(() => poly([[34, 50], [59, 50], [62, 61], [32, 61]], ["#4a4c60", "#686c84", "#8a90a8", "#b0b6cc"]));
    rect(35, 51, 23, 1, "#d0d6e8");
    for (const [x, y] of [[38, 55], [50, 58], [55, 54], [43, 59]]) { px(x, y, "#4a4c60"); px(x + 1, y, "#b0b6cc"); }
    part(() => poly([[35, 47], [58, 47], [59, 50], [34, 50]], ["#c8b48a", "#e8dab4", "#fff6dc"]));
    part(() => poly([[37, 45], [56, 45], [57, 47], [36, 47]], AU));
    const flat = p >= 20 ? 1 : 0;
    part(() => poly([[38 - flat * 2, 43 + flat], [55 + flat * 2, 43 + flat], [56, 45], [37, 45]], ["#dccaa0", "#f4e8c8", "#fff8e8"]));
    rect(34 - flat, 47, 3 + flat, 1, "#ffd440"); rect(57, 47, 3 + flat, 1, "#ffd440");
    part(() => cap(15, 37, 11, 48, 3.2, 3, AI));
    part(() => cap(11, 48, 33, 47, 3, 2.4, AI));
    part(() => ell(34, 46, 2.8, 2.6, SKIN));
    const hx = Math.round(34 + (1 - lift) * 2 - lift * 2), hy = Math.round(40 - lift * 13) + bob;
    const mx = Math.round(46 - lift * 1), my = Math.round(37 - lift * 24);
    part(() => cap(27, 37 + bob, hx, hy, 3.6, 2.8, AI));
    part(() => cap(hx, hy, mx, my, 1.4, 1.4, ["#6a3c14", "#9a6024", "#c88c44"]));
    part(() => {
      cap(mx + 1, my - 3, mx + 1, my + 2, 5.5, 5.5, ["#5c2e10", "#8a4a1c", "#b86e2c", "#de9848", "#f4bc70"]);
    });
    seg(mx - 4, my + 2, mx + 6, my + 2, "#5c2e10"); seg(mx - 4, my - 4, mx + 6, my - 4, "#f4bc70");
    part(() => ell(hx, hy, 2.8, 2.8, SKIN));
    if (p >= 20) {
      const q = p - 20;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + i * Math.PI / 6;
        const x = Math.round(47 + Math.cos(a) * (11 + q * 2.4)), y = Math.round(44 + Math.sin(a) * (6 + q * 3.2) + q);
        star(Math.min(61, x), y, q < 2 ? 2 : 1, "#ffc820");
      }
    } else if (p < 5) {
      for (let i = 0; i < 5; i++) { const x = 36 + i * 6, y = 38 - p * 2 - (i % 2) * 4; dot(x, y, "#ffd440"); dot(x, y - 1, "#fff4a0"); }
    }
    twinkle(f, 9, 52, 46);
    twinkle(f, 33, 41, 46);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return char_gold_leaf_beater_16bit;
},
function(){
const chalk_flint_band_cliff_16bit = (() => {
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

  const CH = ["#9a9cb8", "#c2c2d6", "#e2e0ea", "#f6f4f4", "#ffffff"];
  const TURF = ["#1f5a2c", "#2f8438", "#54ac40", "#8ed050"];
  const FL = ["#16161e", "#2c2e3a", "#4a4e5e", "#8a90a4"];
  function scene(f, t) {
    part(() => poly([[7, 18], [14, 15], [24, 17], [34, 13], [44, 16], [46, 56], [6, 56]], CH[3]), "#4a4666");
    part(() => poly([[44, 16], [53, 14], [58, 20], [57, 34], [61, 44], [61, 56], [46, 56]], CH[1]), "#4a4666");
    for (const [p, c] of [[[[11, 20], [13, 30], [10, 40], [12, 54]], CH[1]], [[[22, 21], [20, 28], [23, 34]], CH[2]], [[[34, 18], [36, 30], [33, 36]], CH[1]], [[[29, 44], [31, 54]], CH[2]], [[[50, 19], [49, 32], [53, 42], [52, 54]], CH[0]], [[[41, 22], [43, 36], [40, 54]], CH[2]]]) path(p, c);
    path([[13, 20], [15, 30], [12, 40], [14, 54]], CH[4]);
    path([[35, 18], [37, 30], [34, 36]], CH[4]);
    for (let i = 0; i < 40; i++) px(8 + (i * 23) % 35, 20 + (i * 13) % 34, i % 3 ? CH[2] : CH[4]);
    seg(6, 36, 45, 34, CH[1]); seg(46, 34, 60, 37, CH[0]);
    [[8, 40, 3, 2.4], [15, 39, 3.6, 2.8], [23, 40, 2.8, 2.4], [30, 39, 3.8, 2.8], [38, 39, 3, 2.6], [44, 39, 2.4, 2.2], [50, 40, 2.8, 2.4], [57, 41, 3, 2.6]].forEach(([x, y, rx, ry]) => {
      part(() => ell(x, y, rx, ry, FL), "#6a6884");
      px(x - 1, y - 1, "#c0c6d8");
    });
    for (const [x, y] of [[12, 27], [27, 28], [19, 48], [38, 47], [55, 28]]) { rect(x, y, 2, 2, FL[2]); px(x, y, FL[3]); }
    part(() => poly([[5, 17], [8, 13], [16, 10], [25, 12], [35, 8], [45, 11], [54, 9], [60, 15], [61, 21], [57, 19], [53, 17], [50, 20], [45, 18], [39, 17], [36, 20], [31, 17], [24, 20], [18, 17], [13, 19], [9, 18], [7, 22]], TURF[2]), "#143820");
    for (let y = 8; y < 24; y++) for (let x = 5; x < 63; x++) if (g[y * S + x] === TURF[2]) {
      if (y > 16) px(x, y, TURF[1]);
      else if ((x * 3 + y * 5) % 11 === 0) px(x, y, TURF[3]);
    }
    const wind = Math.round(Math.sin(t * 2) * 1.6 + 0.6);
    for (let i = 0; i < 14; i++) {
      const x = 9 + i * 3.7 | 0, y = 14 - [1, 3, 3, 2, 1, 3, 4, 5, 3, 3, 4, 5, 3, 0][i];
      const s = Math.round(Math.sin(t * 2 - i * 0.6) * 1.4);
      part(() => { seg(x, y + 4, x + s, y, TURF[i % 2 ? 3 : 2]); seg(x + 1, y + 4, x + 2 + wind, y + 2, TURF[1]); }, "#143820");
    }
    for (const [x, y] of [[17, 13], [41, 14], [56, 14]]) { px(x, y, "#ffffff"); px(x - 1, y, "#ffd8e4"); px(x + 1, y, "#ffd8e4"); px(x, y - 1, "#ffd8e4"); px(x, y + 1, "#ffd8e4"); px(x, y, "#ffd430"); }
    part(() => area(6, 52, 61, 62, (x, y) => {
      const top = 55 + Math.round(Math.sin(x * 0.35 - t * 2) * 1.5);
      if (y < top || y > 61 - (x < 8 || x > 59 ? 2 : 0)) return null;
      if (y < top + 2) return (x + Math.floor(f / 3)) % 7 < 5 ? "#ffffff" : "#bff0f4";
      if (y > 59) return "#155c96";
      return (x + y * 3 - Math.floor(f / 2) + 48) % 12 < 3 ? "#6fd0e4" : "#2c94c4";
    }), "#103458");
    twinkle(f, 7, 26, 32);
    twinkle(f, 29, 56, 51);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return chalk_flint_band_cliff_16bit;
},
function(){
const bg_clockmaker_attic_window_16bit = (() => {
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

  const GOLDC = ["#6e4208", "#a86c10", "#d89c20", "#f7cc48", "#fff09a"];
  function gear(cx, cy, r, n, a) {
    part(() => {
      area(cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3, (x, y) => {
        if (x < 5 || x > 62 || y < 5 || y > 62) return null;
        const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx) - a;
        const R = r + (Math.cos(th * n) > 0.1 ? 2.4 : 0);
        if (d > R || d < 2) return null;
        if (d < r - 3 && d > 4 && Math.cos(th * 4) < 0.55) return null;
        const l = (-dx - dy) / (d || 1);
        return GOLDC[l > 0.7 ? 3 : l > -0.3 ? 2 : 1];
      });
    }, "#3a2008");
    if (cx > 5 && cx < 62 && cy > 5 && cy < 62) { px(cx - 1, cy - 1, "#fff09a"); px(cx, cy, "#3a2008"); }
  }
  function scene(f, t) {
    const WALL = ["#2a1420", "#46222a", "#5e3030", "#7a4434"];
    area(5, 5, 62, 62, (x, y) => {
      const k = (x - 5) % 9;
      return k === 0 ? WALL[0] : k === 1 ? WALL[3] : ((y * 3 + (x - 5 - k) * 7) % 23 === 0 ? WALL[1] : WALL[2]);
    });
    const cx = 34, cy = 33;
    const inR = (x, y, r) => Math.hypot(x - cx, y - cy) <= r;
    const SKY = ["#3c2868", "#6a3478", "#a8407a", "#de5864", "#f88450", "#ffb450", "#ffe078"];
    area(5, 5, 62, 62, (x, y) => inR(x, y, 26.5) ? SKY[Math.max(0, Math.min(6, Math.floor((y - 9) / 6 + ((x + y) % 2) * 0.35)))] : null);
    const sky = (x, y, c) => { if (inR(x, y, 26.4)) px(x, y, c); };
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 36) sky(43 + x, 43 + y, x * x + y * y <= 17 ? "#fff6c0" : "#ffe078");
    for (const [x0, y, w, c, c2] of [[8, 20, 15, "#ffa0a0", "#c8608c"], [36, 27, 13, "#ffc090", "#de6878"], [58, 15, 11, "#d878a0", "#8c4484"]]) {
      const x = ((x0 - f * 72 / 48 + 144) % 72);
      for (const xx of [x, x - 72, x + 72]) {
        for (let i = 0; i < w; i++) { sky(Math.round(xx + i), y, c); sky(Math.round(xx + i), y + 1, c2); }
        for (let i = 3; i < w - 4; i++) sky(Math.round(xx + i), y - 1, c);
        for (let i = 5; i < w - 2; i++) sky(Math.round(xx + i), y + 2, c2);
      }
    }
    for (const [x, w, h, roof] of [[8, 9, 13, 5], [16, 8, 9, 6], [23, 7, 17, 4], [29, 10, 10, 5], [38, 8, 7, 4], [45, 9, 14, 6], [53, 8, 10, 4]]) {
      const top = 56 - h;
      for (let y = top; y < 61; y++) for (let i = 0; i < w; i++) sky(x + i, y, i === 0 ? "#6a3458" : "#3a1c40");
      for (let j = 0; j < roof; j++) {
        const half = Math.round((j + 1) * w / 2 / roof);
        for (let i = -half; i <= half; i++) sky(x + (w >> 1) + i, top - roof + j, i < 0 ? "#7c3450" : "#4e2048");
      }
      for (let y = top + 2; y < 57; y += 4) for (let i = 2; i < w - 2; i += 3) {
        const on = (x + y + i) % 4 !== 0;
        sky(x + i, y, on ? "#ffd860" : "#1e0e28"); sky(x + i, y + 1, on ? "#ff9c38" : "#1e0e28");
      }
    }
    const FR = "#1e1018";
    area(5, 5, 62, 62, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > 29.5 || d <= 22) return null;
      if (d > 28) return x + y < 66 ? "#f7cc48" : "#a86c10";
      if (d > 26.5) return FR;
      if (d > 23.5) return null;
      return FR;
    });
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, c = Math.cos(a), s = Math.sin(a);
      seg(cx + c * 23, cy + s * 23, cx + c * 26, cy + s * 26, FR);
      if (i % 3 === 0) { seg(cx + c * 18, cy + s * 18, cx + c * 27, cy + s * 27, FR); seg(cx + c * 18 - s, cy + s * 18 + c, cx + c * 27 - s, cy + s * 27 + c, FR); }
      else seg(cx + c * 7, cy + s * 7, cx + c * 22, cy + s * 22, "#4a2838");
    }
    for (let i = 0; i < 60; i++) {
      const a = i * TAU / 60;
      px(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, FR);
    }
    const ma = -Math.PI / 2 - 1.0 + Math.sin(t) * 0.12, ha = -Math.PI / 2 + 1.15;
    cap(cx, cy, cx + Math.cos(ma) * 19, cy + Math.sin(ma) * 19, 1.3, 0.6, "#150a12");
    cap(cx, cy, cx + Math.cos(ha) * 12, cy + Math.sin(ha) * 12, 1.8, 0.8, "#150a12");
    ell(cx, cy, 3.4, 3.4, GOLDC);
    gear(10, 54, 11, 10, t / 2.5);
    gear(23, 59, 5, 8, -t / 2);
    gear(57, 12, 8, 8, -t / 2);
    gear(60, 56, 6, 6, t * 2 / 6);
    for (const [x, y] of [[5, 5], [62, 5]]) px(x, y, "#f7cc48");
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % 48) / 48;
      const x = 18 + (i * 11) % 36, y = Math.round(48 - p * 30);
      if (p > 0.1 && p < 0.8) dot(x + Math.round(Math.sin(p * 9 + i)), y, "#fff0b0");
    }
    twinkle(f, 12, 17, 15);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush(K);
    return canvas;
  };
})();
return bg_clockmaker_attic_window_16bit;
}
]);
