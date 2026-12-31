window.pixelBatch("8561-16bit",[
function(){
const body_snail_tentacles_16bit = (() => {
  // 触れると引っ込むカタツムリの角目　12fps・48コマ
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
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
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
    const SK = ["#8a5438", "#b47a50", "#d8a474", "#f0c898", "#fce4bc"];
    const SH = ["#5c2c18", "#8c4820", "#bc6c2c", "#e49844", "#fcc870"];
    part(() => {
      poly([[4, 58], [13, 53], [30, 52], [48, 53], [58, 51], [64, 54], [54, 60], [38, 63], [18, 62]], GREEN);
    }, "#0c3020");
    seg(8, 58, 60, 55, "#b4ea80");
    for (let k = 0; k < 4; k++) { seg(17 + k * 11, 57, 22 + k * 11, 60, "#1e7344"); }
    part(() => {
      cap(9, 53, 30, 52, 2.5, 6, SK);
      cap(28, 51, 47, 51, 6.5, 6, SK);
    });
    part(() => ell(20, 36, 15, 15, SH));
    let prev = null;
    for (let a = 0; a < 13; a += 0.25) {
      const r = 12.6 - a * 0.92;
      const q = [20 + Math.cos(a - 0.6) * r, 36 + Math.sin(a - 0.6) * r];
      if (prev) { seg(prev[0], prev[1], q[0], q[1], "#6a3418"); seg(prev[0] - 1, prev[1] - 1, q[0] - 1, q[1] - 1, "#fcd088"); }
      prev = q;
    }
    function feeler(bx, by, dx, dy, e) {
      const tx = bx + dx * e, ty = by + dy * e;
      part(() => cap(bx, by, tx, ty, 3.2, 1.9, SK));
      part(() => ell(tx, ty, 3.6, 3.6, SK));
      part(() => ell(tx + 0.5, ty - 0.5, 2.2, 2.2, ["#140b14", "#251728", "#453049"]), null);
      px(tx - 0.5, ty - 1.5, "#ffffff");
    }
    const e1 = 0.68 + 0.32 * Math.cos(t), e2 = 0.68 + 0.32 * Math.cos(t - 1.9);
    feeler(39, 34, -5, -26, e1);
    part(() => ell(44, 42, 12.5, 12.5, SK));
    feeler(49, 34, 10, -24, e2);
    const w = Math.sin(t * 2);
    part(() => { cap(53, 45, 60, 45 + w, 2.4, 1.6, SK); ell(60.5, 45 + w, 2, 2, SK); });
    part(() => { cap(49, 51, 54, 54 - w * 0.6, 2.2, 1.5, SK); ell(54.5, 54.5 - w * 0.6, 1.8, 1.8, SK); });
    rect(47, 41, 2, 3, "#251728"); px(47, 41, "#ffffff");
    rect(54, 40, 1, 3, "#251728");
    rect(43, 46, 4, 2, "#ff8c88"); rect(55, 45, 2, 1, "#ff8c88");
    path([[49, 47], [50, 48], [52, 48], [53, 47]], "#6a2c28");
    for (const q of [[36, 49], [30, 53], [22, 53], [40, 53], [35, 42], [37, 38]]) px(q[0], q[1], "#b47a50");
    path([[36, 39], [38, 35], [41, 33]], "#fff4d8");
    twinkle(f, 18, 11, 27);
    twinkle(f, 36, 58, 29, "#b4ea80");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return body_snail_tentacles_16bit;
},
function(){
const play_mahjong_tile_wall_16bit = (() => {
  // 二段に積まれた麻雀牌の緑の牌山　12fps・48コマ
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
    part(() => poly([[11, 38], [63, 38], [58, 62], [4, 62]], WOOD));
    part(() => {
      poly([[13, 40], [59, 40], [55, 59], [8, 59]], ["#0c4a34", "#127048", "#1a8c54", "#28a45c"]);
      for (let i = 0; i < 40; i++) px(12 + (i * 13) % 42, 42 + (i * 7) % 16, i % 2 ? "#34b468" : "#0e5c3c");
    }, "#2c140c");
    for (let i = 0; i < 40; i++) rect(14 + i, 51, 1, 3, "#0c4a34");
    const lift = 13 * (ease(6, 18, f) - ease(32, 44, f));
    function tile(x, y, tilt) {
      part(() => {
        for (let i = 0; i < 8; i++) {
          const s = Math.round(tilt * i / 7);
          for (let j = 0; j < 9; j++) {
            px(x + i, y + j - s, j < 3 ? (i === 0 ? "#4ccc80" : i === 7 ? "#127048" : "#24a060") : j === 8 ? "#cfc4a8" : i === 0 ? "#ffffff" : i === 7 ? "#d8ceb4" : "#f8f2de");
          }
        }
        for (let d = 1; d <= 5; d++) {
          const o = Math.round(d * 0.6);
          for (let i = 0; i < 8; i++) {
            const s = Math.round(tilt * i / 7);
            px(x + i + o, y - d - s, d === 5 ? "#8cf0ac" : i < 2 ? "#54d088" : i > 5 ? "#1e8c54" : "#30b46c");
          }
          for (let j = 0; j < 9; j++) px(x + 7 + o, y + j - d - Math.round(tilt), j < 3 ? "#0e6040" : "#b8ac8c");
        }
      }, "#0a2c20");
    }
    for (let i = 0; i < 6; i++) tile(8 + i * 8, 41, 0);
    for (let i = 0; i < 5; i++) tile(8 + i * 8, 32, 0);
    tile(48 + lift * 0.3, 32 - lift, lift * 0.3);
    function die(x, y, dots) {
      part(() => {
        poly([[x, y], [x + 7, y], [x + 7, y + 7], [x, y + 7]], "#f8f2de");
        poly([[x, y], [x + 2, y - 2], [x + 9, y - 2], [x + 7, y]], "#ffffff");
        poly([[x + 7, y], [x + 9, y - 2], [x + 9, y + 5], [x + 7, y + 7]], "#c4b898");
      }, "#1c1420");
      for (const d of dots) rect(x + d[0], y + d[1], 2, 2, d[2]);
    }
    die(17, 53, [[2, 2, "#d8243c"]]);
    die(30, 54, [[1, 1, "#251728"], [4, 4, "#251728"]]);
    part(() => { rect(42, 56, 12, 2, "#f8f2de"); px(44, 56, "#d8243c"); px(47, 56, "#d8243c"); px(48, 56, "#d8243c"); px(51, 56, "#d8243c"); });
    if (lift > 7) star(58, 13, f % 8 < 4 ? 2 : 3);
    twinkle(f, 42, 14, 28);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return play_mahjong_tile_wall_16bit;
},
function(){
const appl_electric_cheese_grater_16bit = (() => {
  // チーズを細く削り出す電動チーズ削り器　12fps・48コマ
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
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  const WHITE = ["#9aa0c0", "#c4cbe0", "#e4e9f5", "#ffffff"];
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
    const CH = ["#b87400", "#e8a400", "#ffc824", "#ffe25c", "#fff6a8"];
    const BODY = ["#a8886c", "#cfb08c", "#ead2a8", "#fbeaca", "#fffaea"];
    part(() => { ell(20, 58, 16, 4.6, WHITE); });
    part(() => ell(20, 57.5, 11, 2.4, ["#c4cbe0", "#d8dcec"]), null);
    part(() => poly([[33, 26], [39, 21], [55, 22], [60, 28], [62, 58], [58, 62], [38, 62], [34, 58]], BODY));
    seg(38, 25, 37, 54, "#fffaea"); seg(55, 25, 57, 56, "#cfb08c");
    part(() => { ell(50, 33, 5, 5, RED); });
    px(48, 31, "#ffffff"); rect(50, 31, 1, 4, "#fbeaca");
    for (let k = 0; k < 3; k++) { rect(44, 45 + k * 4, 13, 1, "#a8886c"); rect(44, 46 + k * 4, 13, 1, "#fffaea"); }
    rect(42, 42, 2, 2, f % 12 < 6 ? "#5cf07c" : "#24a04c");
    const push = Math.round(1.5 + 1.5 * Math.sin(t * 2));
    part(() => { cap(21, 7 + push, 21, 18, 2, 2, SILVER); });
    part(() => cap(15, 7 + push, 27, 7 + push, 3, 3, RED));
    part(() => poly([[13, 18], [30, 18], [28, 32], [15, 32]], BODY));
    part(() => { poly([[14, 21], [20, 15 + push], [28, 17 + push], [28, 22], [14, 23]], CH); px(19, 19 + push, "#b87400"); rect(23, 19 + push, 2, 2, "#b87400"); });
    part(() => { rect(12, 21, 19, 3, "#fbeaca"); rect(12, 21, 19, 1, "#fffaea"); rect(12, 23, 19, 1, "#cfb08c"); });
    part(() => {
      area(9, 29, 34, 47, (x, y) => {
        if (x < 10 || x > 34) return null;
        const v = (y - 38) / 8.6;
        if (Math.abs(v) > 1) return null;
        return v < -0.75 ? "#a5aec8" : v < -0.35 ? "#f8faff" : v < 0.15 ? "#d3daec" : v < 0.55 ? "#a5aec8" : "#737b9c";
      });
    });
    for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) {
      const y = 31 + (k * 4 + Math.floor(f * 2 / 3)) % 16, x = 14 + j * 5 + (k % 2) * 2;
      if (y < 45) { rect(x, y, 2, 1, "#45455c"); rect(x, y + 1, 2, 1, "#ffffff"); }
    }
    part(() => ell(10, 38, 3.6, 8.8, SILVER));
    part(() => ell(10, 38, 1.6, 3.4, STEEL));
    part(() => { rect(31, 28, 4, 21, "#e8503c"); rect(31, 28, 1, 21, "#ff9a72"); });
    part(() => {
      ell(21, 56, 10, 3.4, CH);
      ell(21, 54, 6, 3, CH);
      for (let i = 0; i < 16; i++) {
        const x = 13 + (i * 7) % 17, y = 54 + (i * 3) % 5;
        seg(x, y, x + 2, y + (i % 2 ? 1 : -1), i % 2 ? "#fff6a8" : "#e8a400");
      }
    });
    for (let k = 0; k < 9; k++) {
      const p = (f + k * 5) % 12;
      const x = 14 + (k * 7) % 15 + Math.round(Math.sin(p * 0.4 + k)), y = 47 + p * 0.5;
      if (y < 52) { px(x, y, "#ffe25c"); px(x + (k % 2 ? 1 : 0), y + 1, "#ffc824"); px(x + (k % 2 ? 1 : 0), y + 2, "#e8a400"); }
    }
    twinkle(f, 10, 17, 33);
    twinkle(f, 32, 27, 6);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return appl_electric_cheese_grater_16bit;
},
function(){
const stat_wax_seal_warmer_stove_16bit = (() => {
  // 封蝋スプーンを温める小さな木製蝋炉　12fps・48コマ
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      mist.push([sx, Math.round(y - k)]);
      if (k < h - 4) mist.push([sx + 1, Math.round(y - k)]);
    }
  }

  function scene(f, t) {
    const BR = ["#6e4410", "#a06c18", "#d09c2c", "#f0c850", "#fff0a8"];
    const WAX = ["#6e0c1c", "#a81428", "#d82838", "#f85458", "#ffa0a0"];
    part(() => { ell(28, 58, 24, 5, ["#3a1c10", "#5c2c18", "#75391e"]); });
    part(() => { ell(28, 55.5, 24, 5, WOOD); });
    part(() => {
      area(13, 33, 43, 56, (x, y) => {
        if (y > 53 + 3 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 15) ** 2))) return null;
        const u = (x - 13) / 30;
        return u < 0.08 ? "#a55a2a" : u < 0.3 ? "#eeb066" : u < 0.55 ? "#cf8440" : u < 0.8 ? "#a55a2a" : "#75391e";
      });
      for (const x of [18, 39]) seg(x, 37, x, 54, "#75391e");
    });
    part(() => {
      rect(20, 42, 17, 13, "#2a100c");
      ell(28, 43, 8.4, 5, "#2a100c");
    }, "#3a1c10");
    ell(28, 46, 6, 6, "#5c2410"); ell(28, 46, 3.6, 4.6, "#8c4014");
    part(() => { rect(22, 50, 13, 5, "#d3daec"); rect(22, 50, 13, 1, "#ffffff"); rect(33, 50, 2, 5, "#737b9c"); });
    part(() => rect(24, 49, 9, 2, "#fffaea"), null);
    rect(28, 47, 1, 2, "#251728");
    const fl = [0, 1, 2, 1, 0, -1, -2, -1][Math.floor(f / 2) % 8];
    const h = 6 + (f % 6 < 3 ? 1 : 0);
    part(() => {
      poly([[28.5 + fl * 0.8, 47 - h - 1], [31, 44], [31, 47], [29, 48], [27, 48], [26, 46], [26, 43]], "#ff8c1c");
      ell(28.5, 45, 1.6, 2.6, "#ffd830");
      rect(28, 45, 1, 2, "#ffffff");
    }, null);
    part(() => { ell(28, 33, 16, 4.6, BR); });
    part(() => { ell(28, 33, 11, 2.8, ["#3a1c10", "#5c2c18"]); });
    part(() => { cap(40, 26, 50, 22, 2, 2, BR); });
    part(() => { cap(49, 22.5, 58.5, 18.5, 2.8, 3, WOOD); });
    part(() => { rect(48, 20, 3, 5, "#f0c850"); px(48, 20, "#fff0a8"); });
    part(() => { ell(28, 27, 14.5, 7, BR); });
    part(() => { ell(28, 25.6, 12, 4.4, WAX); }, "#6e4410");
    const sw = Math.round(Math.sin(t) * 5);
    rect(23 + sw, 23, 4, 1, "#ffc8c8"); px(28 + sw, 23, "#ffc8c8"); rect(31 - sw, 28, 3, 1, "#f85458");
    for (let k = 0; k < 2; k++) {
      const p = (f + k * 24) % 48;
      if (p < 24) { const x = 21 + k * 11 + Math.round(Math.sin(p * 0.3)), y = 26 - Math.sin(p / 24 * Math.PI) * 1.5; px(x, y, "#ffa0a0"); px(x + 1, y, "#f85458"); }
    }
    steam(22, 19, 11, f, 0);
    steam(33, 18, 12, f, 2);
    part(() => { ell(54, 55, 7.5, 4, BR); rect(47, 50, 15, 5, "#d09c2c"); rect(48, 50, 3, 5, "#fff0a8"); rect(58, 50, 3, 5, "#a06c18"); ell(54, 50, 7.5, 3, BR); });
    part(() => { cap(54, 48, 54, 41, 2.6, 2, WOOD); });
    part(() => ell(54, 38, 4.6, 4.6, WOOD));
    px(52, 36, "#fcd49c");
    for (const q of [[8, 57], [14, 61], [43, 61]]) { part(() => ell(q[0], q[1], 2.8, 2.2, WAX)); px(q[0] - 1, q[1] - 1, "#ffc8c8"); }
    twinkle(f, 14, 19, 27);
    twinkle(f, 34, 51, 49);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return stat_wax_seal_warmer_stove_16bit;
},
function(){
const furn_vinyl_listening_stand_16bit = (() => {
  // レコードを前面に飾る木製リスニング台　12fps・48コマ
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
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
  const BLUE = ["#1c2a66", "#2a48a0", "#3a72d4", "#5fa4ee", "#a8d8ff"];
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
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

  function scene(f, t) {
    const WAL = ["#2c140c", "#4a2414", "#6e3820", "#965430", "#c07c48"];
    for (const q of [[13, 9], [55, 59]]) part(() => cap(q[0], 53, q[1], 62, 2.4, 1.4, WAL));
    part(() => ell(43, 21, 13, 13, ["#140b14", "#22121f", "#3a2a44"]));
    for (const r of [10.5, 7.5]) for (let a = -1.2; a < 1.2; a += 0.08) px(43 + Math.cos(a) * r, 21 + Math.sin(a) * r, "#5c4c70");
    part(() => ell(43, 21, 4.4, 4.4, RED));
    part(() => poly([[13, 7], [43, 6], [44, 34], [14, 34]], CREAM));
    part(() => {
      area(16, 9, 41, 31, (x, y) => {
        const d = (x - 29) ** 2 + (y - 21) ** 2;
        if (d < 40) return d < 16 ? "#fff6a8" : "#ffd23c";
        if (y > 24 + Math.abs(x - 21) * 0.7 - 4 && y > 21) return x < 21 ? "#8a4a90" : "#5c2c70";
        if (y > 28 - Math.max(0, 9 - Math.abs(x - 35)) * 0.8) return "#3c1c58";
        return y < 13 ? "#3c5cb0" : y < 17 ? "#9c64a8" : y < 22 ? "#f07068" : "#ffa454";
      });
      for (let y = 27; y < 31; y += 2) rect(24 + (y % 4), y, 10, 1, "#ffd23c");
    }, "#3c1c38");
    const s = f * 2 - 8;
    if (f < 36) for (let y = 7; y < 34; y++) {
      const x = s + 14 - (y - 7) * 0.5 + 6;
      if (x >= 14 && x <= 42) { px(x, y, "#ffffff"); if (x + 1 <= 42) px(x + 1, y, "#fff6d8"); if (x - 3 >= 14) px(x - 3, y, "#ffffff"); }
    }
    part(() => poly([[7, 37], [61, 37], [60, 56], [8, 56]], WAL));
    part(() => { rect(6, 34, 57, 4, "#965430"); rect(6, 34, 57, 1, "#e0a468"); rect(6, 37, 57, 1, "#4a2414"); });
    part(() => rect(11, 40, 47, 13, "#24100c"), "#965430");
    const cols = ["#d8342f", "#3a72d4", "#f4b400", "#35a04c", "#f8faff", "#8a42b8", "#e8703c", "#26a4a0"];
    let x = 12;
    for (let i = 0; x < 33; i++) {
      const w = 2 + (i % 3 === 1 ? 1 : 0), top = 41 + (i * 3) % 3;
      part(() => { rect(x, top, w, 53 - top, cols[i % 8]); rect(x, top, 1, 53 - top, "#fbeaca"); rect(x, top + 3, w, 1, "#251728"); }, "#140b14");
      x += w + 1;
    }
    part(() => { rect(34, 40, 3, 13, "#965430"); rect(34, 40, 1, 13, "#c07c48"); });
    for (let i = 0; i < 5; i++) {
      const bx = 39 + i * 3, c = cols[(i + 4) % 8];
      if (i < 4) part(() => { rect(bx, 41 + (i % 2), 2, 12 - (i % 2), c); rect(bx, 41 + (i % 2), 1, 2, "#ffffff"); }, "#140b14");
    }
    part(() => poly([[52, 42], [56, 41], [58, 52], [54, 53]], BLUE), "#140b14");
    rect(9, 54, 50, 1, "#c07c48");
    function note(nx, ny, c) {
      part(() => { rect(nx, ny + 4, 3, 2, c); rect(nx + 2, ny, 1, 5, c); rect(nx + 3, ny, 2, 2, c); }, "#251728");
    }
    const p = f % 24;
    note(52 + Math.round(Math.sin(t * 2) * 2), 24 - Math.floor(p * 0.6), f < 24 ? "#ff6f8b" : "#5fd8ff");
    if (p > 6) note(5 + Math.round(Math.cos(t * 2) * 1), 28 - Math.floor((p - 6) * 0.7), "#ffd45a");
    part(() => poly([[52, 29], [60, 29], [59, 34], [53, 34]], RED));
    part(() => { ell(54, 26, 3, 2.2, GREEN, -0.5); ell(58, 25, 3, 2.2, GREEN, 0.6); ell(56, 23, 2, 3, GREEN); });
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return furn_vinyl_listening_stand_16bit;
},
function(){
const dev_vinyl_cleaning_machine_16bit = (() => {
  // レコード盤の埃を洗う卓上超音波洗浄機　12fps・48コマ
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

  function scene(f, t) {
    const a = f * Math.PI / 24;
    function disc(x, y, wet) {
      const dx = x - 33, dy = y - 29, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 23) return null;
      const an = Math.atan2(dy, dx);
      if (d < 8) {
        const rel = (an - a + Math.PI * 4) % (Math.PI * 2);
        if (wet) return rel < Math.PI ? "#8c5c78" : "#5c4c88";
        if (d > 3.5 && d < 7 && rel < 0.7) return "#fff6d8";
        return rel < Math.PI ? "#f8882c" : "#e0582c";
      }
      const shine = Math.abs(Math.cos(an + 2.35)) > 0.93;
      const groove = Math.floor(d / 2) % 2;
      if (d > 21.8) return wet ? "#3c5c90" : "#5c5478";
      if (shine) return wet ? (groove ? "#4c7cb8" : "#38649c") : groove ? "#8c84b0" : "#5c5480";
      return wet ? (groove ? "#14305c" : "#1c3c6c") : groove ? "#18101e" : "#2c2038";
    }
    for (const x of [10, 52]) part(() => rect(x, 58, 6, 4, "#2a2838"));
    part(() => area(9, 5, 57, 32, (x, y) => y <= 31 ? disc(x, y, false) : null), "#0c0810");
    const run = Math.round((Math.atan2(0, 1) + a) * 3);
    for (let k = 0; k < 2; k++) {
      const an = Math.PI + ((a + k * Math.PI) % (Math.PI * 2));
      if (Math.sin(an) < -0.2) { px(33 + Math.cos(an) * 17, 29 + Math.sin(an) * 17, "#ffffff"); px(33 + Math.cos(an + 0.08) * 17, 29 + Math.sin(an + 0.08) * 17, "#d3daec"); }
    }
    part(() => poly([[5, 31], [63, 31], [62, 59], [6, 59]], SILVER));
    part(() => { rect(5, 30, 58, 4, "#2a2838"); rect(5, 30, 58, 1, "#6c6f8a"); });
    part(() => {
      area(10, 35, 57, 50, (x, y) => disc(x, y, true) || (y < 38 ? "#7ccaf0" : y < 45 ? "#4ca4e0" : "#2c78c0"));
      for (let x = 10; x < 58; x++) {
        const w = 35 + Math.round(Math.sin(x * 0.45 + t * 3) * 0.8);
        px(x, w, "#e8fbff");
        if (w > 35) px(x, 35, "#7ccaf0");
      }
      for (let i = 0; i < 16; i++) {
        const p = (f + i * 7) % 16;
        const x = 12 + (i * 11) % 44, y = 49 - p * 0.85;
        px(x + Math.round(Math.sin(p * 0.8 + i)), y, "#ffffff");
        if (i % 3 === 0) { px(x + 1 + Math.round(Math.sin(p * 0.8 + i)), y, "#d8f4ff"); px(x + Math.round(Math.sin(p * 0.8 + i)), y - 1, "#d8f4ff"); }
      }
    }, "#10101c");
    part(() => { rect(8, 52, 52, 6, "#45455c"); rect(8, 52, 52, 1, "#8c90ac"); });
    part(() => ell(15, 55, 3.2, 3.2, SILVER));
    seg(15, 55, 15 + Math.cos(-1.2) * 2.6, 55 + Math.sin(-1.2) * 2.6, "#251728");
    part(() => { rect(23, 54, 14, 3, "#0c2c24"); for (let k = 0; k < 6; k++) if (k <= Math.floor(f / 8)) rect(24 + k * 2, 55, 1, 1, "#5cf0a4"); }, "#15131f");
    for (let k = 0; k < 3; k++) rect(43 + k * 4, 55, 2, 2, k === Math.floor(f / 4) % 3 ? "#ffd830" : "#8a5200");
    part(() => cap(59, 30, 59, 22, 3, 2.6, STEEL));
    part(() => cap(59, 24, 35, 29, 1.3, 1.3, SILVER));
    part(() => ell(33, 29, 3.4, 3.4, SILVER));
    px(32, 28, "#ffffff"); px(33 + Math.cos(a) * 2, 29 + Math.sin(a) * 2, "#4c5270");
    twinkle(f, 6, 16, 26, "#8fd8ff");
    twinkle(f, 22, 49, 39, "#8fd8ff");
    twinkle(f, 36, 22, 13);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dev_vinyl_cleaning_machine_16bit;
},
function(){
const street_park_water_wheel_play_16bit = (() => {
  // 水を汲み上げて流す公園の木製水遊び樋　12fps・48コマ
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
  const RED = ["#6e1028", "#a3182c", "#d8342f", "#f2634a", "#ff9a72"];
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
    const WA = "#4cb4ee", WL = "#d8f8ff", WD = "#2a7cc4";
    part(() => ell(34, 56, 28, 7, SILVER));
    part(() => ell(34, 54.5, 25, 4.8, ["#1c5c9c", "#2a7cc4", "#4cb4ee"]), "#45455c");
    for (let i = 0; i < 7; i++) rect(13 + (i * 13 + Math.floor(f / 4)) % 38, 53 + (i * 3) % 5, 4, 1, "#a8e4ff");
    for (const x of [9, 22, 47, 59]) rect(x, 59, 1, 3, "#737b9c");
    part(() => cap(40, 22, 40, 54, 2, 2, WOOD));
    part(() => cap(52, 38, 52, 55, 2, 2, WOOD));
    part(() => cap(21, 36, 14, 55, 2, 2.6, WOOD));
    const ang = f * Math.PI / 32;
    part(() => area(5, 19, 37, 51, (x, y) => {
      const d = Math.sqrt((x - 21) ** 2 + (y - 35) ** 2);
      if (d < 9 || d > 12.2) return null;
      const lit = (-(x - 21) * 0.6 - (y - 35) * 0.8) / d;
      return tone(WOOD, Math.floor((lit + 1) * 2 + (d > 11 ? -0.5 : 0.8)));
    }));
    part(() => {
      for (let k = 0; k < 8; k++) {
        const a = ang + k * Math.PI / 4;
        cap(21, 35, 21 + Math.cos(a) * 10, 35 + Math.sin(a) * 10, 1.2, 1.2, WOOD);
      }
    });
    for (let k = 0; k < 8; k++) {
      const a = ang + k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
      part(() => {
        cap(21 + c * 11.5, 35 + s * 11.5, 21 + c * 13.5, 35 + s * 13.5, 2.1, 2.1, WOOD);
        if (c > 0.3) px(21 + c * 13.5, 35 + s * 13.5 - 1, WL);
      });
    }
    part(() => ell(21, 35, 4, 4, RED));
    const h = f * Math.PI / 24;
    part(() => cap(21, 35, 21 + Math.cos(h) * 6, 35 + Math.sin(h) * 6, 1.2, 1.2, SILVER));
    part(() => ell(21 + Math.cos(h) * 6, 35 + Math.sin(h) * 6, 2.2, 2.2, GOLD));
    function flume(x0, y0, x1, y1) {
      part(() => {
        poly([[x0, y0], [x1, y1], [x1, y1 + 5], [x0, y0 + 5]], WOOD);
        seg(x0, y0 + 3, x1, y1 + 3, "#75391e");
      });
      part(() => {
        const n = Math.ceil(x1 - x0);
        for (let i = 0; i <= n; i++) {
          const x = x0 + i, y = y0 + (y1 - y0) * i / n, w = (i - f + 48) % 8;
          px(x, y - 1, w < 3 ? WL : WA); px(x, y, w > 5 ? WA : WD);
        }
      }, "#1c3c70");
      part(() => { rect(x0 - 1, y0 - 2, 3, 7, "#cf8440"); rect(x0 - 1, y0 - 2, 3, 1, "#eeb066"); });
    }
    function fall(x, y0, y1) {
      part(() => {
        for (let y = y0; y <= y1; y++) for (let i = 0; i < 4; i++) {
          const w = (y - f + i * 3 + 96) % 8;
          px(x + i, y, w < 2 ? "#ffffff" : i === 0 || w < 4 ? WL : i === 3 ? WD : WA);
        }
      }, "#1c4c84");
    }
    flume(20, 16, 44, 22);
    fall(45, 22, 35);
    flume(33, 33, 56, 40);
    fall(57, 40, 52);
    for (const q of [[47, 35, 0], [57, 53, 5]]) {
      for (let k = 0; k < 6; k++) {
        const p = (f + k * 2 + q[2]) % 12, dir = k % 2 ? 1 : -1;
        const x = q[0] + dir * (1 + p * 0.25 + (k >> 1)), y = q[1] - Math.sin(p / 12 * Math.PI) * (4 + (k >> 1));
        if (p < 10) { glint(x, y, "#ffffff"); glint(x, y + 1, "#8fd8ff"); }
      }
    }
    part(() => { ell(11, 57, 4, 3, SILVER); });
    part(() => { ell(9, 50, 2, 3, GREEN, -0.6); ell(13, 51, 2, 3, GREEN, 0.6); });
    twinkle(f, 14, 31, 11);
    twinkle(f, 30, 26, 54);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return street_park_water_wheel_play_16bit;
},
function(){
const sci_tensegrity_table_model_16bit = (() => {
  // 糸の張力だけで宙に浮かぶテンセグリティ　12fps・48コマ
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
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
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
    const dy = Math.round(Math.sin(t * 2) * 2.2);
    const BENT = ["#5c2c14", "#8c4c24", "#c07838", "#e8a860"];
    function plate(y) {
      part(() => {
        poly([[7, y], [34, y + 10], [34, y + 14], [7, y + 4]], ["#75391e", "#a55a2a"]);
        poly([[34, y + 10], [61, y], [61, y + 4], [34, y + 14]], ["#4a2418", "#75391e"]);
      });
      part(() => {
        poly([[7, y], [20, y - 4], [48, y - 4], [61, y], [34, y + 10]], ["#cf8440", "#eeb066", "#ffcc88"]);
        seg(15, y, 40, y - 2, "#cf8440"); seg(24, y + 4, 52, y - 1, "#cf8440"); seg(20, y - 2, 42, y + 4, "#ffdca4");
      }, "#3a1c10");
    }
    function thread(x0, y0, x1, y1) {
      part(() => seg(x0, y0, x1, y1, "#f8faff"), "#4c5270");
    }
    plate(47);
    part(() => ell(34, 50, 6, 2.2, ["#75391e", "#a55a2a"]), null);
    thread(9, 16 + dy, 9, 49);
    thread(59, 16 + dy, 59, 49);
    part(() => {
      cap(24, 49, 17, 42, 2.2, 2.2, BENT);
      cap(17, 42, 18, 33, 2.2, 2.2, BENT);
      cap(18, 33, 24, 29, 2.2, 2.2, BENT);
      cap(24, 29, 34, 29, 2.2, 2.2, BENT);
    });
    thread(34, 30, 34, 40 + dy);
    part(() => ell(34, 30, 1.5, 1.5, GOLD));
    part(() => {
      cap(45, 20 + dy, 52, 27 + dy, 2.2, 2.2, BENT);
      cap(52, 27 + dy, 50, 36 + dy, 2.2, 2.2, BENT);
      cap(50, 36 + dy, 44, 41 + dy, 2.2, 2.2, BENT);
      cap(44, 41 + dy, 34, 41 + dy, 2.2, 2.2, BENT);
    });
    part(() => ell(34, 40 + dy, 1.5, 1.5, GOLD));
    plate(16 + dy);
    thread(34, 28 + dy, 34, 58);
    part(() => ell(34, 27 + dy, 1.4, 1.4, GOLD));
    part(() => ell(34, 58, 1.4, 1.4, GOLD));
    for (const x of [9, 59]) { part(() => ell(x, 16 + dy, 1.4, 1.4, GOLD)); part(() => ell(x, 49, 1.4, 1.4, GOLD)); }
    part(() => poly([[25, 12 + dy], [37, 12 + dy], [35, 19 + dy], [27, 19 + dy]], BLUE));
    part(() => { rect(24, 11 + dy, 14, 2, "#f8faff"); });
    const sw = Math.sin(t * 2 - 1);
    part(() => {
      seg(31, 10 + dy, 31, 8 + dy, "#1e7344");
      ell(27.5 + sw, 8 + dy, 4, 2.4, GREEN, 0.4);
      ell(35 + sw, 7 + dy, 4, 2.4, GREEN, -0.4);
    });
    if (dy < -1) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { glint(34 + s * (4 + k), 34 + s * 1, "#ffd45a"); }
    twinkle(f, 8, 48, 13 + dy);
    twinkle(f, 30, 9, 33);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sci_tensegrity_table_model_16bit;
},
function(){
const terr_tidal_causeway_poles_16bit = (() => {
  // 満潮で沈む海上の道を示す木杭の浅瀬道　12fps・48コマ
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
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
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
    const SEA = ["#1a6c8c", "#2490a8", "#34b4bc", "#60d4cc", "#a4ece0"];
    part(() => { ell(34, 43, 28, 19, ["#3c2c34", "#5c4444", "#806050", "#a88464"]); });
    for (let i = 0; i < 18; i++) rect(10 + (i * 19) % 46, 52 + (i * 5) % 7, 3, 1, "#5c4444");
    part(() => {
      area(6, 18, 62, 56, (x, y) => {
        const d = ((x - 34) / 28) ** 2 + ((y - 37) / 19) ** 2;
        if (d > 1) return null;
        return d > 0.86 ? SEA[3] : d > 0.55 ? SEA[2] : SEA[1];
      });
    }, "#10384c");
    const level = 0.5 + 0.38 * Math.sin(t);
    const at = k => [17 + 28 * k + Math.sin(k * Math.PI) * -3, 52 - 29 * k];
    for (let i = 0; i < 12; i++) {
      const k = i / 11, q = at(k), w = 6.6 - k * 3.6;
      const wet = k < level;
      part(() => ell(q[0], q[1], w, w * 0.45, wet ? ["#24687c", "#388c94", "#58a8a8", "#80c4bc"] : ["#605868", "#8c8490", "#b8b0b4", "#dcd4d0"]), wet ? "#185468" : "#3c3448");
      if (!wet && i % 3 === 0) px(q[0] - 1, q[1], "#8c8490");
    }
    for (let k = 0; k < 3; k++) {
      const l = level - k * 0.17;
      if (l < 0 || l > 1) continue;
      const q = at(l), w = 9 - l * 4 - k;
      for (let x = -Math.round(w); x <= w; x++) {
        const y = q[1] + x * 0.42 + Math.round(Math.sin((x + f) * Math.PI / 4));
        if ((x + 20 + k * 2) % 7 !== 0) px(q[0] + x, y, k === 0 ? "#ffffff" : "#c4f4ec");
        if (k === 0) px(q[0] + x, y + 1, "#a4ece0");
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 12 + (i * 17) % 42 + Math.round(Math.sin(t + i) * 2), y = 25 + (i * 11) % 27;
      if (Math.abs(x - at((52 - y) / 29)[0]) > 9) rect(x, y, 4, 1, i % 2 ? "#a4ece0" : "#60d4cc");
    }
    part(() => { ell(46, 22, 11, 4.4, ["#8c7048", "#b89864", "#dcc084", "#f4dca4"]); });
    part(() => { ell(46, 20, 9, 3.6, GREEN); });
    part(() => {
      rect(48, 15, 2, 6, "#75391e");
      poly([[49, 6], [55, 13], [43, 13]], GREEN);
      poly([[49, 10], [57, 18], [41, 18]], GREEN);
    }, "#0c3020");
    for (let i = 3; i >= 0; i--) {
      const k = i * 0.27 + 0.02, q = at(k), h = 13 - i * 2.2, w = i < 2 ? 3 : 2;
      for (const side of [-1, 1]) {
        const x = q[0] + side * (9 - k * 4.5), y = q[1] + side * (4 - k * 2);
        for (let j = 1; j < h * 0.6; j++) if (j % 2) px(x + Math.round(Math.sin(t * 2 + j)), y + j, "#146078");
        part(() => {
          rect(x - 1, y - h, w, h + 1, "#8c5428");
          rect(x - 1, y - h, 1, h + 1, "#cf8c4c");
          rect(x - 1, y - h, w, 3, "#e0303c");
          rect(x - 1, y - h, w, 1, "#ff8c6c");
          rect(x - 1, y - h + 3, w, 1, "#f8faff");
        });
        rect(x - 2, y + 1, w + 2, 1, "#d8fcf4");
      }
    }
    twinkle(f, 4, 53, 34);
    twinkle(f, 26, 15, 32);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; mist.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return terr_tidal_causeway_poles_16bit;
},
function(){
const bg_snow_monkeys_hotspring_16bit = (() => {
  // 湯気立つ冬の露天岩風呂に雪が舞う渓谷景　12fps・48コマ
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
  const GREEN = ["#124a34", "#1e7344", "#35a04c", "#6cc85a", "#b4ea80"];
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
  function path(p, c) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c);
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const inside = (x, y) => {
      const qx = Math.max(0, Math.abs(x - 33.5) - 19.5), qy = Math.max(0, Math.abs(y - 33.5) - 19.5);
      return x >= 5 && x <= 62 && y >= 5 && y <= 62 && qx * qx + qy * qy <= 92;
    };
    const SNOW = ["#8c9cc8", "#bcccec", "#e4eefc", "#ffffff"];
    const ROCK = ["#2c2c44", "#464660", "#64647c", "#88889c"];
    const FUR = ["#4c3428", "#725040", "#967060", "#bc9880", "#dcc0a4"];
    area(5, 5, 62, 62, (x, y) => y < 14 ? "#3c5494" : y < 20 ? "#5474b4" : y < 26 ? "#7c9ccc" : "#a8c4e4");
    poly([[3, 30], [18, 13], [27, 23], [40, 9], [56, 26], [64, 22], [64, 36], [3, 36]], ["#54689c", "#6c84b4"]);
    poly([[12, 20], [18, 13], [25, 21], [21, 20], [18, 23], [16, 19]], "#e4eefc");
    poly([[33, 17], [40, 9], [48, 18], [43, 17], [40, 21], [37, 16]], "#e4eefc");
    for (const q of [[10, 17], [53, 15], [61, 20]]) {
      part(() => {
        for (let k = 0; k < 3; k++) poly([[q[0], q[1] + k * 5], [q[0] + 4 + k * 1.5, q[1] + 8 + k * 5], [q[0] - 4 - k * 1.5, q[1] + 8 + k * 5]], ["#123c3c", "#1c5850"]);
        rect(q[0] - 1, q[1] + 18, 2, 5, "#4a2418");
        for (let k = 0; k < 3; k++) { seg(q[0], q[1] + k * 5, q[0] - 2 - k, q[1] + 3 + k * 5, "#e4eefc"); px(q[0] + 1, q[1] + 1 + k * 5, "#ffffff"); }
      }, "#0c2030");
    }
    function rock(x, y, rx, ry) {
      part(() => {
        ell(x, y, rx, ry, ROCK);
        area(x - rx, y - ry, x + rx, y - ry * 0.1, (i, j) => {
          const u = (i - x) / rx, v = (j - y) / ry;
          if (u * u + v * v > 1 || v > -0.25 + Math.sin(i * 1.3) * 0.15) return null;
          return u < -0.1 ? "#ffffff" : u < 0.45 ? "#e4eefc" : "#bcccec";
        });
      }, "#181830");
    }
    rock(12, 36, 9, 7); rock(25, 33, 9, 6); rock(42, 32, 10, 7); rock(56, 37, 9, 8);
    part(() => ell(34, 46, 27, 12, ["#2c7c94", "#44a0ac", "#68c0bc", "#98dccc"]), "#10384c");
    for (let i = 0; i < 10; i++) rect(12 + (i * 13 + Math.floor(f / 3)) % 40, 41 + (i * 7) % 13, 4, 1, "#c4f4e4");
    const nod = Math.round(Math.sin(t));
    function monkey(x, y, r, towel) {
      part(() => ell(x, y + r + 2, r * 1.15, r * 0.7, FUR), "#2c1c18");
      for (const s of [-1, 1]) { part(() => ell(x + s * r, y - 1, r * 0.34, r * 0.34, FUR), "#2c1c18"); px(x + s * r, y - 1, "#f08878"); }
      part(() => ell(x, y, r, r * 0.95, FUR), "#2c1c18");
      part(() => {
        ell(x - r * 0.28, y - r * 0.05, r * 0.42, r * 0.45, ["#d85c54", "#f08478", "#ffa898"]);
        ell(x + r * 0.28, y - r * 0.05, r * 0.42, r * 0.45, ["#d85c54", "#f08478", "#ffa898"]);
        ell(x, y + r * 0.35, r * 0.58, r * 0.42, ["#d85c54", "#f08478", "#ffa898"]);
      }, "#8c3c3c");
      const ex = Math.round(r * 0.34);
      for (const s of [-1, 1]) { px(x + s * ex - 1, y, "#251728"); px(x + s * ex, y - 1, "#251728"); px(x + s * ex + 1, y, "#251728"); }
      rect(x - 1, y + r * 0.3, 2, 1, "#8c2c34");
      rect(x - 1, y + r * 0.55, 3, 1, "#8c2c34");
      if (towel) part(() => {
        poly([[x - 5, y - r - 1], [x + 5, y - r - 1], [x + 6, y - r + 3], [x - 6, y - r + 3]], ["#c4cbe0", "#e4e9f5", "#ffffff"]);
        rect(x - 4, y - r + 1, 9, 1, "#e0303c");
      });
    }
    monkey(28, 37 + nod, 9, true);
    monkey(44, 43 - nod, 6, false);
    for (const q of [[28, 49, 12], [44, 51, 8]]) {
      for (let x = -q[2]; x <= q[2]; x++) {
        const y = q[1] + Math.round(Math.sin((x + f / 2) * Math.PI / 6));
        px(q[0] + x, y, "#d8fcf0"); px(q[0] + x, y + 1, "#68c0bc"); px(q[0] + x, y + 2, "#44a0ac");
      }
    }
    rock(8, 52, 8, 7); rock(19, 59, 10, 6); rock(36, 61, 10, 5); rock(52, 58, 11, 7); rock(61, 49, 6, 8);
    part(() => {
      path([[5, 46], [9, 36], [10, 26], [15, 20]], "#5c2c18");
      path([[9, 34], [15, 31]], "#5c2c18");
      path([[10, 27], [6, 22]], "#5c2c18");
    }, "#2c140c");
    for (const q of [[13, 33], [17, 29], [8, 20], [16, 18], [6, 39]]) { part(() => ell(q[0], q[1], 2.6, 1.6, GREEN, -0.5), "#0c3020"); }
    for (const q of [[15, 23], [17, 22], [16, 25], [14, 26], [18, 25], [7, 24], [9, 23], [16, 34], [18, 33]]) part(() => { rect(q[0], q[1], 2, 2, "#e0242c"); px(q[0], q[1], "#ff9c80"); }, "#5c0c18");
    for (let k = 0; k < 4; k++) {
      const p = (f + k * 12) % 48;
      const cx = 16 + k * 12 + Math.sin(p * Math.PI / 12 + k) * 3, cy = 46 - p * 0.55;
      const r = p < 8 ? 1.5 + p * 0.3 : p < 34 ? 4 : 4 - (p - 34) * 0.27;
      area(cx - r - 1, cy - r, cx + r + 1, cy + r, (x, y) => ((x - cx) / (r * 1.3)) ** 2 + ((y - cy) / r) ** 2 <= 1 && (x + y) % 2 === 0 ? "#f4fbff" : null);
    }
    for (let i = 0; i < S * S; i++) if (base[i] && !inside(i % S, Math.floor(i / S))) base[i] = null;
    for (let i = 0; i < 24; i++) {
      const y = 6 + (i * 23 + f * (i % 2 + 1)) % 48 + (i % 9);
      const x = 8 + (i * 29) % 52 + Math.round(Math.sin(t + i) * 2);
      if (inside(x, y) && inside(x + 1, y + 1)) {
        glint(x, y, "#ffffff");
        if (i % 5 === 0) { glint(x + 1, y, "#e4eefc"); glint(x, y + 1, "#e4eefc"); }
      }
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
return bg_snow_monkeys_hotspring_16bit;
}
]);
