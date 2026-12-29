window.pixelBatch("7411-16bit",[
function(){
const floating_lotus_root_isle_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.6 * nySafe(v) + 0.68 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
    });
  }
  function nySafe(v) { return v; }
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
      const t = (x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.58 * ex - 0.72 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const GRASS = ["#1f5c35", "#2d7f3f", "#4cae49", "#7dd45b", "#b2f078"];
  const SOIL = ["#3b2317", "#5a3520", "#7c4b2d", "#9f683f"];
  const ROCK = ["#3f4558", "#586178", "#77829c", "#9da9c2"];
  const ROOT = ["#422414", "#633820", "#8c5330", "#b67346"];
  const DROP = ["#1c6db8", "#2d9bf0", "#68c7ff", "#c4f0ff"];

  function drawRoot(pts, w0, w1, sway) {
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
        const s0 = sway * t0 * t0, s1 = sway * t1 * t1;
        cap(
          pts[i][0] + s0, pts[i][1],
          pts[i + 1][0] + s1, pts[i + 1][1],
          w0 + (w1 - w0) * t0, w0 + (w1 - w0) * t1,
          ROOT
        );
      }
      // warm bark ridges along root
      for (let i = 0; i < pts.length - 1; i++) {
        const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
        px(pts[i][0] + sway * t0 * t0 - 1, pts[i][1] + 1, "#b67346");
        if (i % 2 === 0) px(pts[i + 1][0] + sway * t1 * t1 + 1, pts[i + 1][1] - 1, "#3d2010");
      }
    }, "#2b160c");
  }

  function flower(x, y, petal, center) {
    px(x - 1, y, petal); px(x + 1, y, petal);
    px(x, y - 1, petal); px(x, y + 1, petal);
    px(x, y, center);
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const bob = Math.round(Math.sin(a) * 1.4);
    const sway = Math.sin(a - 0.6) * 1.0;

    ox = 0; oy = bob;

    // Hanging main and side thick roots (drawn behind soil edge)
    drawRoot([[20, 32], [18, 39], [16, 45], [18, 49]], 2.5, 0.9, sway * 1.1);
    drawRoot([[26, 34], [24, 41], [27, 47]], 2.2, 0.8, -sway * 0.6);
    drawRoot([[34, 35], [33, 41], [35, 46], [34, 51]], 3.0, 1.0, sway * 0.5);
    drawRoot([[43, 34], [44, 40], [41, 46], [43, 50]], 2.4, 0.9, sway * 0.9);
    drawRoot([[49, 31], [51, 37], [50, 43]], 2.0, 0.8, -sway * 0.8);

    // Side rootlet off center root
    part(() => {
      cap(34 + sway * 0.25, 43, 39 + sway * 0.5, 46, 1.2, 0.6, ROOT);
      cap(18 + sway * 0.6, 41, 13 + sway * 0.8, 44, 1.1, 0.5, ROOT);
    }, "#2b160c");

    // Hanging small dewdrops attached to side roots
    part(() => {
      ell(18 + sway * 1.1, 50, 1.3, 1.6, DROP);
      px(17 + Math.round(sway * 1.1), 49, W);
    }, "#124273");
    part(() => {
      ell(43 + sway * 0.9, 51, 1.2, 1.5, DROP);
      px(42 + Math.round(sway * 0.9), 50, W);
    }, "#124273");

    // Tapered floating rock underside
    part(() => {
      poly([[12, 26], [56, 26], [53, 32], [46, 37], [34, 40], [22, 37], [15, 32]], SOIL);
      // Embedded mossy stones
      ell(25, 32, 4.5, 3.0, ROCK);
      ell(41, 31, 5.0, 3.2, ROCK);
      ell(33, 36, 3.6, 2.2, ROCK);
      // Soil pebbles & shadow strata
      for (const [x, y, c] of [[18, 29, "#3b2317"], [29, 30, "#9f683f"], [36, 28, "#5a3520"], [48, 30, "#3b2317"], [45, 33, "#7c4b2d"], [22, 34, "#3b2317"]]) {
        px(x, y, c); px(x + 1, y, c);
      }
      seg(21, 30, 23, 29, "#b2c2db");
      seg(38, 29, 41, 28, "#b2c2db");
    }, "#2b1810");

    // Main grassy hill dome
    part(() => {
      ell(34, 23, 21, 8.5, GRASS);
      ell(27, 19, 12, 6.5, GRASS);
      ell(41, 20, 10, 5.5, GRASS);
      // Overhanging scalloped turf lip
      for (const [cx, cy, rx, ry] of [[16, 26, 5, 3.0], [23, 28, 5.2, 3.2], [31, 29, 5.4, 3.3], [39, 28, 5.2, 3.2], [46, 27, 5.0, 3.0], [52, 26, 4.4, 2.6]]) {
        ell(cx, cy, rx, ry, GRASS);
      }
      // Lush highlight blades
      seg(20, 16, 24, 14, "#b2f078");
      seg(26, 14, 31, 14, "#d8ffa6");
      seg(38, 16, 42, 16, "#b2f078");
      for (const [x, y] of [[17, 23], [28, 25], [35, 24], [44, 23], [49, 22]]) {
        px(x, y, "#1f5c35"); px(x, y + 1, "#2d7f3f");
      }
    }, "#143d22");

    // Little grass sprout tufts on top of the hill
    const tilt = Math.round(Math.sin(a * 1.0) * 1);
    part(() => {
      seg(28, 13, 26 + tilt, 10, "#4cae49");
      px(26 + tilt, 9, "#b2f078");
      seg(29, 13, 31 + tilt, 11, "#7dd45b");
      seg(30, 14, 33 + tilt, 12, "#4cae49");
      // Tiny grass tuft right
      seg(43, 16, 44 + tilt, 13, "#7dd45b");
      seg(44, 16, 46 + tilt, 14, "#4cae49");
    }, "#143d22");

    // Tiny wild flowers & moss dots
    flower(20, 20, "#fff5fa", "#ffd447");
    flower(39, 22, "#ff9ecb", "#fff2a8");
    px(45, 24, "#ffd447"); px(45, 23, "#ffffff");

    // Subtle floating glow specks on island underside
    const tw = (f % 24);
    if (tw < 6) star(12, 18, [0, 1, 2, 1, 0, 0][tw], "#9ee7ff");
    if ((f + 12) % 24 < 6) star(54, 21, [0, 1, 2, 1, 0, 0][(f + 12) % 24], "#b2f078");

    // Falling blue water drop from the longest center root
    const tipX = 34 + sway * 0.5;
    const tipY = 51;
    const cycle = f % 24;
    ox = 0; oy = 0;
    if (cycle < 10) {
      // Swelling teardrop clinging to root tip
      const grow = cycle / 10;
      const r = 1.0 + grow * 1.3;
      part(() => {
        ell(tipX, tipY + bob + 1 + grow * 1.2, r * 0.9, r * 1.1, DROP);
        px(Math.round(tipX) - 1, Math.round(tipY + bob + grow * 1.2), W);
      }, "#124273");
    } else if (cycle < 22) {
      // Falling freely downward (clamped to keep occupancy well inside 72%-88%)
      const t = (cycle - 10) / 12;
      const dy = tipY + bob + 2.0 + t * t * 5.2;
      const clampedY = Math.min(56, dy);
      part(() => {
        ell(tipX, clampedY, 1.9 - t * 0.35, 2.3 - t * 0.35, DROP);
        px(Math.round(tipX), Math.round(clampedY - 2.2), "#68c7ff");
        px(Math.round(tipX) - 1, Math.round(clampedY - 0.5), W);
      }, "#124273");
      if (cycle >= 18) {
        const sr = cycle - 17;
        px(Math.round(tipX) - sr - 1, Math.round(clampedY + 1), "#a6e4ff");
        px(Math.round(tipX) + sr + 1, Math.round(clampedY + 1), "#a6e4ff");
      }
    } else {
      // Tiny rebound mist spark right before next drop swells
      const rx = Math.round(tipX);
      const ry = Math.min(56, tipY + bob + 6);
      px(rx - 2, ry, "#9ee7ff"); px(rx + 2, ry, "#9ee7ff");
      px(rx, ry - 1, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return floating_lotus_root_isle_16bit;
},
function(){
const wooden_pop_toaster_toy_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function rrect(x, y, w, h, rad, r) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => {
      const lx = Math.max(0, Math.max(x + rad - px0, px0 - (x + w - 1 - rad)));
      const ly = Math.max(0, Math.max(y + rad - py0, py0 - (y + h - 1 - rad)));
      if (lx * lx + ly * ly > rad * rad + 0.25) return null;
      if (typeof r === "string") return r;
      const t = (px0 - x) / (w || 1) * 0.35 + (py0 - y) / (h || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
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
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const BODY = ["#4f97b8", "#74bddc", "#9ad9f0", "#c7eefb", "#e8fbff"];
  const WOOD = ["#7c4a26", "#a86938", "#cd8e56", "#e6b880"];
  const CRUST = ["#7a3d14", "#a95c20", "#d48232", "#efb05a"];
  const CRUMB = ["#d9be92", "#edd8b0", "#faf0d7", "#fffaf0"];
  const KNOB = ["#b5523b", "#dd7356", "#f7a182"];

  function drawToast(x, y, back) {
    const cr = back ? ["#6a3412", "#8e4d1c", "#b86e2d"] : CRUST;
    const cm = back ? ["#c4a87e", "#dcc49b", "#ecdcbe"] : CRUMB;
    part(() => {
      // Rounded bread slice crown + square body
      ell(x + 5, y + 4, 4.8, 4.4, cr);
      ell(x + 15, y + 4, 4.8, 4.4, cr);
      rrect(x + 2, y + 4, 17, 15, 2, cr);
      // Soft wooden bread crumb face
      ell(x + 6, y + 5, 3.3, 3.1, cm);
      ell(x + 14, y + 5, 3.3, 3.1, cm);
      rrect(x + 4, y + 5, 13, 13, 1.5, cm);
      // Cute subtle toy wood dots & toast blush
      px(x + 7, y + 8, "#251728"); px(x + 13, y + 8, "#251728");
      if (!back) {
        px(x + 5, y + 10, "#f29b8e"); px(x + 15, y + 10, "#f29b8e");
        px(x + 9, y + 10, "#8c5128"); px(x + 10, y + 11, "#8c5128"); px(x + 11, y + 10, "#8c5128");
      } else {
        px(x + 9, y + 10, "#8c5128"); px(x + 10, y + 10, "#8c5128"); px(x + 11, y + 10, "#8c5128");
      }
      // Wooden crumb shine
      seg(x + 5, y + 3, x + 7, y + 3, W);
    }, "#4a240e");
  }

  function scene(f) {
    // 48-frame pop cycle: lever presses down (6..16), snaps & toast pops high (16..28), settles smoothly (28..44)
    let leverT = 0, popY = 0, bodySquash = 0, spark = 0;
    if (f < 8) {
      leverT = f / 8;
      popY = 0;
    } else if (f < 15) {
      leverT = 1;
      bodySquash = f < 12 ? 1 : 0;
    } else if (f < 22) {
      const u = (f - 15) / 7;
      leverT = 1 - u;
      popY = Math.sin(u * Math.PI * 0.5) * 9.5;
      spark = f - 15;
    } else if (f < 30) {
      const u = (f - 22) / 8;
      leverT = 0;
      popY = 9.5 - Math.sin(u * Math.PI * 0.5) * 3.0;
      spark = f - 15;
    } else if (f < 42) {
      const u = (f - 30) / 12;
      popY = 6.5 * (1 - u);
    } else {
      popY = Math.sin((f - 42) / 6 * Math.PI) * 1.2;
    }

    const toyShiftY = bodySquash;
    const toastRise1 = Math.round(popY);
    const toastRise2 = Math.round(popY * 0.85);

    // Subtle toast pop speed lines
    if (spark > 0 && spark < 9) {
      const ly = 11 - Math.floor(spark / 3);
      seg(15, ly + 4, 13, ly + 1, "#ffd95e");
      seg(43, ly + 5, 45, ly + 2, "#ffd95e");
      if (spark < 6) star(28, 8, [0, 1, 2, 2, 1, 0][spark], "#ffe875");
    }

    // Two wooden bread slices peeking out from twin top slots
    drawToast(21, 15 - toastRise2, true);
    drawToast(15, 18 - toastRise1, false);

    // Warm wooden toaster feet
    part(() => {
      rrect(12, 53 + toyShiftY, 9, 5, 2, WOOD);
      rrect(39, 53 + toyShiftY, 9, 5, 2, WOOD);
      px(14, 54 + toyShiftY, "#e6b880");
      px(41, 54 + toyShiftY, "#e6b880");
    }, "#422410");

    // Wooden toaster top plate perspective cap
    part(() => {
      poly([[11, 28 + toyShiftY], [46, 28 + toyShiftY], [51, 33 + toyShiftY], [8, 33 + toyShiftY]], WOOD);
      // Dark twin bread slots
      seg(14, 30 + toyShiftY, 37, 30 + toyShiftY, "#3a1e10");
      seg(17, 32 + toyShiftY, 42, 32 + toyShiftY, "#3a1e10");
    }, "#3d2210");

    // Main pastel sky-blue wooden body
    part(() => {
      rrect(8, 32 + toyShiftY, 42, 22, 6, BODY);
      // Side 3D wooden panel shading on right edge
      poly([[44, 33 + toyShiftY], [49, 35 + toyShiftY], [49, 51 + toyShiftY], [44, 53 + toyShiftY]], ["#3b7b99", "#5ba3c4", "#74bddc"]);
      // Crisp lower wooden base trim bar
      rrect(8, 50 + toyShiftY, 42, 5, 2, WOOD);
      seg(10, 51 + toyShiftY, 46, 51 + toyShiftY, "#e6b880");
      // Glossy top-left paint reflection band
      seg(12, 35 + toyShiftY, 34, 35 + toyShiftY, W);
      seg(11, 37 + toyShiftY, 15, 37 + toyShiftY, "#e8fbff");
      // Cute horizontal cream toy stripe
      rect(10, 46 + toyShiftY, 38, 2, "#fff5db");
      // Cute pastel blush/stripe ornament + small wood grain
      ell(23, 41 + toyShiftY, 2.2, 1.5, "#ffd1cc");
      ell(35, 41 + toyShiftY, 2.2, 1.5, "#ffd1cc");
      px(26, 40 + toyShiftY, "#251728"); px(32, 40 + toyShiftY, "#251728");
      px(28, 42 + toyShiftY, "#3b7b99"); px(29, 42 + toyShiftY, "#3b7b99"); px(30, 42 + toyShiftY, "#3b7b99");
    }, "#2b5970");

    // Small front wooden timer dial knob
    part(() => {
      ell(15, 42 + toyShiftY, 3.0, 3.0, WOOD);
      px(14, 41 + toyShiftY, "#f5d0a2");
      px(15, 40 + toyShiftY, "#422410");
    }, "#3d2210");

    // Side lever slot and sliding coral-wood knob
    const knobY = 38 + toyShiftY + Math.round(leverT * 9);
    rect(49, 37 + toyShiftY, 2, 12, "#2f5f78");
    part(() => {
      rect(49, knobY, 6, 3, WOOD);
      ell(56, knobY + 1, 2.8, 2.6, KNOB);
      px(55, knobY, "#ffd4c2");
    }, "#4a1e16");

    // Ambient tiny sparkle on blue body
    const tw = (f + 16) % 48;
    if (tw < 6) star(12, 34 + toyShiftY, [0, 1, 2, 1, 0, 0][tw], "#b8f2ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return wooden_pop_toaster_toy_16bit;
},
function(){
const stencil_brush_stipple_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.48 * u - 0.52 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.65 * ex - 0.4 * ey) / (w || 1);
      return tone(r, Math.floor((l + 0.95) / 1.9 * r.length));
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
      const t = (x - a) / (c - a || 1) * 0.7 + (y - b) / (d - b || 1) * 0.3;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const BIRCH = ["#a68762", "#c8ab84", "#e3cfb0", "#f4e8d2", "#fffaf0"];
  const METAL = ["#4a5568", "#738299", "#a3b3c9", "#d6e2f0", "#ffffff"];
  const BRISTLE = ["#9d7f59", "#c2a57a", "#dfc8a0", "#f2e4c7", "#fcf6e8"];
  const PAINT = ["#16429c", "#2068cc", "#3b92f5", "#7ac0ff", "#d4edff"];

  function scene(f) {
    // Double bounce "ton-ton" stippling per 48 frames
    const phase = f % 24;
    let dy = 0, spread = 0, imp = 0;
    if (phase < 6) {
      dy = Math.round(Math.sin(phase / 6 * Math.PI * 0.5) * 4);
    } else if (phase < 10) {
      dy = 4 - Math.round((phase - 6) / 4 * 4);
      imp = 1;
    } else {
      dy = Math.round(Math.sin((phase - 10) / 14 * Math.PI) * 1.5);
    }
    spread = phase >= 6 && phase < 22 ? (phase - 6) / 16 : 0;

    // Grounded stipple dots blooming below brush tip (stationary canvas coords)
    const dots = [
      [15, 53, 2.3, 0.0],
      [23, 56, 2.7, 0.1],
      [34, 57, 3.0, 0.0],
      [45, 56, 2.7, 0.15],
      [53, 53, 2.2, 0.05],
      [19, 50, 1.8, 0.0],
      [49, 50, 1.8, 0.0],
      [29, 54, 1.9, 0.3],
      [39, 54, 1.9, 0.35]
    ];
    for (let i = 0; i < dots.length; i++) {
      const [bx, by, r, delay] = dots[i];
      const t = Math.max(0, Math.min(1, (spread - delay) / 0.6));
      const rr = r * (0.55 + 0.45 * Math.sin(Math.min(1, t) * Math.PI * 0.85));
      if (i % 2 === 0 || phase >= 6) {
        part(() => ell(bx, by, rr, Math.max(1.0, rr * 0.6), i % 2 ? PAINT : ["#1b54b5", "#3b92f5", "#7ac0ff"]), "#102d66");
      }
    }

    // Floating spray flecks popping outward on each tap
    if (phase >= 6 && phase < 19) {
      const p = (phase - 6) / 13;
      const bursts = [
        [18, 48, -6, -5],
        [50, 48, 6, -5],
        [14, 51, -4, -1],
        [54, 51, 4, -1],
        [24, 47, -3, -7],
        [44, 47, 3, -7]
      ];
      for (const [sx, sy, vx, vy] of bursts) {
        const fx = sx + vx * p, fy = sy + vy * p + p * p * 4;
        px(fx, fy, p < 0.5 ? "#7ac0ff" : "#3b92f5");
        if (p < 0.45) px(fx + 1, fy, "#d4edff");
      }
    }

    ox = 0; oy = Math.min(2, Math.round(dy * 0.6));
    const widen = imp ? 2 : 0;

    // Flat-trimmed round hog-bristle stencil brush head (wide chunky tuft)
    part(() => {
      poly([
        [21, 35], [47, 35],
        [51 + widen, 50], [49 + widen, 52], [19 - widen, 52], [17 - widen, 50]
      ], BRISTLE);
      // Individual bristle grooves vertically
      for (let x = 22; x <= 46; x += 3) {
        seg(x, 36, x + (x - 34) * 0.22, 50, x < 34 ? (x % 2 ? "#d4bb94" : "#f2e4c7") : "#8f734e");
      }
      // Rich cobalt-blue paint dipped onto the flat bristles
      poly([
        [17 - widen, 45], [22, 44], [27, 46], [33, 43], [38, 45], [43, 44], [50 + widen, 45],
        [51 + widen, 50], [49 + widen, 52], [19 - widen, 52], [17 - widen, 50]
      ], PAINT);
      // Flat bottom paint ridge
      seg(19 - widen, 51, 49 + widen, 51, "#16429c");
      seg(20 - widen, 49, 31, 49, "#7ac0ff");
      seg(36, 50, 47 + widen, 50, "#7ac0ff");
      // Bristle sheen flecks
      px(25, 47, W); px(33, 45, "#d4edff"); px(42, 47, "#7ac0ff");
    }, "#2b2019");

    // Shiny silver-steel metal ferrule ring
    part(() => {
      poly([[20, 27], [48, 27], [48, 36], [20, 36]], METAL);
      seg(21, 29, 47, 29, "#526075");
      seg(21, 34, 47, 34, "#526075");
      // Crisp vertical specular reflection band
      seg(25, 28, 25, 35, W);
      seg(26, 28, 26, 35, "#d6e2f0");
      seg(29, 28, 29, 35, "#a3b3c9");
      // Crimped dimple ticks
      for (const x of [23, 34, 41, 46]) px(x, 31, "#3b4454");
    }, "#2c3442");

    // Classic short chunky birch-wood stencil brush handle with waisted neck & round knob
    part(() => {
      // Slightly pinched waist collar meeting ferrule
      poly([[23, 21], [45, 21], [47, 28], [21, 28]], BIRCH);
      // Rounded ergonomic palm knob crown
      ell(34, 15, 11.5, 7.2, BIRCH);
      // Crisp wooden ring groove separating knob from neck
      seg(24, 21, 44, 21, "#a68762");
      seg(25, 22, 43, 22, "#f4e8d2");
      // Top rounded dome highlight
      ell(30, 11, 4.5, 2.2, "#fffaf0");
      // Delicate curved wood grain striations
      seg(29, 15, 28, 26, "#b8966e");
      seg(38, 14, 39, 26, "#a68762");
      seg(34, 18, 34, 26, "#d9be98");
      // Left specular rim
      seg(24, 14, 23, 20, W);
    }, "#523d28");

    // Sparkling paint glint on second bounce
    if (f >= 6 && f < 14) star(48, 44, [0, 1, 2, 2, 1, 1, 0, 0][f - 6], "#b8e1ff");
    if (f >= 28 && f < 34) star(25, 30, [0, 1, 2, 1, 0, 0][f - 28], "#e0efff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return stencil_brush_stipple_16bit;
},
function(){
const quick_command_bolt_ui_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2e170a", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function rrect(x, y, w, h, rad, r) {
    area(x, y, x + w - 1, y + h - 1, (px0, py0) => {
      const lx = Math.max(0, Math.max(x + rad - px0, px0 - (x + w - 1 - rad)));
      const ly = Math.max(0, Math.max(y + rad - py0, py0 - (y + h - 1 - rad)));
      if (lx * lx + ly * ly > rad * rad + 0.25) return null;
      if (typeof r === "string") return r;
      const t = (px0 - x) / (w || 1) * 0.22 + (py0 - y) / (h || 1) * 0.78;
      return tone(r, Math.floor((1 - t) * r.length));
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
      return r(x, y);
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const GOLD_LIP = ["#944300", "#b85a00", "#d47306"];
  const GOLD = ["#df7d00", "#f29d08", "#ffb81c", "#ffd24a", "#ffe985"];
  const GOLD_HOT = ["#f29d08", "#ffbe1f", "#ffd954", "#fff09e", "#fffbe0"];

  function scene(f) {
    // Button bounce & crisp top-to-bottom electric flash
    const cyc = f % 24;
    let dy = 0, flashY = -99, hot = false;
    if (cyc >= 2 && cyc < 14) {
      const u = (cyc - 2) / 12;
      flashY = 16 + u * 36;
      hot = true;
    }
    if (cyc === 4 || cyc === 5) dy = 2;
    else if (cyc === 6 || cyc === 7) dy = -1;
    else if (cyc === 8) dy = 0;
    else dy = Math.round(Math.sin(f * Math.PI / 24) * 1);

    ox = 0; oy = dy;

    // 3D beveled amber-gold button base lip
    part(() => {
      rrect(9, 13, 50, 46, 11, GOLD_LIP);
    });

    // Main rounded square amber-gold button face
    const faceR = hot ? GOLD_HOT : GOLD;
    part(() => {
      rrect(9, 9, 50, 45, 11, faceR);
      // Inner subtle warm highlight border
      seg(19, 11, 48, 11, "#fff6c2");
      seg(14, 13, 18, 11, "#fff6c2");
      seg(49, 11, 53, 13, "#ffe985");
      // Top glossy curved UI sheen
      seg(16, 13, 42, 13, "#fffde6");
      seg(13, 15, 22, 15, "#fff8cf");
      // Bottom inner beveled edge highlight
      seg(19, 51, 48, 51, "#e88804");
      seg(15, 49, 18, 51, "#df7d00");
    }, "#a35000");

    // Soft cast shadow under the lightning bolt on the button face
    const bolt = [
      [38, 16], [23, 33], [32, 33],
      [28, 49], [45, 29], [35, 29]
    ];
    const boltSh = bolt.map(([x, y]) => [x + 1, y + 2]);
    poly(boltSh, "#b85c00");

    // Sharp bold white lightning bolt with flashing top-to-bottom scan glow
    part(() => {
      poly(bolt, (x, y) => {
        if (hot) {
          const dist = Math.abs(y - flashY);
          if (dist < 4.5) return W;
          if (dist < 8.5) return "#e8fbff";
        }
        // Subtle crisp bevel inside bolt when unlit
        if (y > 41 || (x > 39 && y > 29)) return "#fff1b8";
        return W;
      });
      // Extra crisp inner flash core bar slicing across bolt
      if (hot) {
        const y0 = Math.round(flashY);
        for (let x = 22; x <= 46; x++) {
          if (y0 >= 16 && y0 <= 49) {
            const onBolt = (x >= 23 && x <= 45);
            if (onBolt && g[y0 * S + x]) px(x, y0, "#d4f7ff");
          }
        }
      }
    }, "#964600");

    // Crisp electric corner sparks flashing outside button rim
    if (cyc >= 3 && cyc <= 11) {
      const p = cyc - 3;
      if (p < 5) star(54, 15, [0, 1, 2, 1, 0][p], "#fff1a8");
      if (p >= 3 && p < 8) star(14, 46, [0, 1, 2, 1, 0][p - 3], "#d4f7ff");
    }
    if (cyc >= 9 && cyc <= 14) {
      const p = cyc - 9;
      star(34, 49, [0, 1, 2, 2, 1, 0][p], "#fff8c2");
    }
    // Diagonal shimmer sparkle across top-left button gloss
    const sw = (f + 10) % 48;
    if (sw < 6) star(18, 14, [0, 1, 2, 1, 0, 0][sw], "#fffde6");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return quick_command_bolt_ui_16bit;
},
function(){
const volleyball_antenna_net_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
      return r(x, y);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const TAPE = ["#a8b6cc", "#cdd8e8", "#e8eef7", "#ffffff"];
  const RED_BAND = ["#991722", "#cc272f", "#f04c46", "#ff8b78"];
  const WHITE_BAND = ["#b5c2d4", "#dbe4f0", "#f4f8ff", "#ffffff"];

  function scene(f) {
    const a = f * Math.PI / 24;
    // Net bounces gently like a ball glanced off it; fiberglass antenna sways smoothly
    const netBounce = Math.round(Math.sin(a * 2) * 1.1);
    const poleFlex = Math.sin(a * 2 - 0.5) * 2.2;
    const gleamY = 54 - (f % 24) * 2.1;

    // Net horizontal mesh panel (lower half)
    const netTop = 36 + netBounce;
    const netBot = 57 + Math.round(netBounce * 0.5);

    // Draw crisp open woven square volleyball net cords
    for (let x = 9; x <= 57; x += 6) {
      const wave = Math.round(Math.sin((x - 9) * 0.12 + a * 2) * 0.9);
      seg(x, netTop + 4, x, netBot + wave, "#4d6080");
    }
    for (let y = netTop + 8; y <= netBot; y += 6) {
      const wy = Math.round(Math.sin(a * 2) * 0.8);
      seg(9, y, 57, y + wy, "#526687");
      for (let x = 9; x <= 57; x += 6) {
        px(x, y + Math.round((x - 9) / 48 * wy), "#b5c6de");
      }
    }
    // Crisp lower net border cord
    seg(9, netBot, 57, netBot, "#dbe4f0");
    seg(9, netBot + 1, 57, netBot + 1, "#8d9eb8");

    // Vertical white side boundary tape behind antenna
    part(() => {
      rect(31, netTop + 3, 6, netBot - netTop - 2, "#dbe4f0");
      seg(32, netTop + 3, 32, netBot, W);
      seg(36, netTop + 3, 36, netBot, "#8e9eb8");
      // Red velcro sleeve tie straps clamping antenna to net tape
      for (const sy of [netTop + 7, netTop + 14]) {
        rect(30, sy, 8, 2, "#cc272f");
        px(31, sy, "#ff8b78");
      }
    }, "#3b475c");

    // Thick taut white top net headband tape spanning left-to-right
    part(() => {
      poly([
        [9, netTop - 1], [57, netTop - 1],
        [58, netTop + 5], [8, netTop + 5]
      ], (x, y) => {
        const dy = y - (netTop - 1);
        if (Math.abs(x - (16 + (f % 24) * 1.8)) < 3 && dy < 3) return W;
        return tone(TAPE, dy <= 1 ? 3 : dy <= 3 ? 2 : dy === 4 ? 1 : 0);
      });
      // Top seam stitch dots
      for (let x = 11; x <= 55; x += 4) px(x, netTop + 3, "#a8b6cc");
      // Brass grommet corners holding the top tension cable
      px(11, netTop + 1, "#d9a638"); px(55, netTop + 1, "#d9a638");
      // Tension wire cable ends peeking slightly at sides
      seg(8, netTop + 2, 10, netTop + 2, "#8799b5");
      seg(56, netTop + 2, 58, netTop + 2, "#8799b5");
    }, "#46556e");

    // Tall slender red-and-white striped fiberglass volleyball antenna pole
    part(() => {
      const yTop = 8;
      const yBot = netBot - 1;
      for (let y = yTop; y <= yBot; y++) {
        const t = (yBot - y) / (yBot - yTop);
        const cx = 34 + poleFlex * t * t;
        const isRed = Math.floor((y - yTop) / 5) % 2 === 0;
        const ramp = isRed ? RED_BAND : WHITE_BAND;
        const nearGleam = Math.abs(y - gleamY) < 2.2;
        const halfW = y < netTop + 2 ? 2.2 : 2.0;
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) > halfW) continue;
          let col;
          if (nearGleam && dx <= 0) col = W;
          else if (dx <= -1) col = ramp[3];
          else if (dx === 0) col = ramp[2];
          else if (dx === 1) col = ramp[1];
          else col = ramp[0];
          px(Math.round(cx) + dx, y, col);
        }
      }
      // Rounded safety dome tip on top of antenna
      const tx = Math.round(34 + poleFlex);
      rect(tx - 2, 7, 5, 2, "#cc272f");
      px(tx - 1, 6, "#ff8b78"); px(tx, 6, "#f04c46"); px(tx + 1, 6, "#cc272f");
      px(tx - 1, 7, W);
    }, "#3b1721");

    // Crisp gleam glints popping along the antenna stripes
    const tipX = Math.round(34 + poleFlex);
    const t1 = f % 24;
    if (t1 < 6) star(tipX + 3, 9, [0, 1, 2, 1, 0, 0][t1], "#ffd9a8");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(tipX - 3, 22, [0, 1, 2, 1, 0, 0][t2], "#d8f0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return volleyball_antenna_net_16bit;
},
function(){
const acoustic_echo_sonar_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.35 * u - 0.65 * v + 0.68 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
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
      const t = (x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.7;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const YELLOW = ["#b07206", "#d99812", "#f5be22", "#ffe054", "#fff4a8"];
  const SLATE = ["#263242", "#3e5066", "#5e7491", "#8ba3bf"];
  const RED = ["#8a1924", "#c42b30", "#ee5047"];
  const CYAN_ARC = ["#1c86c4", "#3cb8f5", "#8ce4ff", "#e0faff"];

  function drawArc(cx, cy, rad, span, col, thick) {
    const steps = Math.ceil(rad * span * 2.5);
    for (let i = 0; i <= steps; i++) {
      const ang = Math.PI * 0.5 - span * 0.5 + span * (i / steps);
      const ax = cx + Math.cos(ang) * rad;
      const ay = cy + Math.sin(ang) * rad;
      if (ay > 60) continue;
      px(ax, ay, col);
      if (thick) px(ax, ay + 1, col);
    }
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const hoverY = Math.round(Math.sin(a) * 1.4);

    // Expanding downward acoustic sonar wave arcs (stationary origin below belly)
    const originX = 29;
    const originY = 29;
    for (let w = 0; w < 3; w++) {
      const u = ((f + w * 16) % 48) / 48;
      const rad = 5 + u * 27;
      if (u < 0.94) {
        const col = u < 0.25 ? CYAN_ARC[3] : u < 0.5 ? CYAN_ARC[2] : u < 0.78 ? CYAN_ARC[1] : CYAN_ARC[0];
        const span = 1.05 + u * 0.3;
        drawArc(originX, originY + hoverY * 0.4, rad, span, col, u < 0.45);
        drawArc(originX, originY + hoverY * 0.4 + 1, rad, span, u < 0.35 ? "#3cb8f5" : "#1564a1", false);
      }
    }

    ox = 0; oy = hoverY;

    // Tiny rear wake bubbles drifting right
    for (let b = 0; b < 3; b++) {
      const bu = ((f * 1.4 + b * 16) % 48) / 48;
      const bx = 56 + bu * 4;
      const by = 22 + (b - 1) * 3 + Math.sin(bu * 6 + b) * 1.2;
      px(bx, by, bu < 0.5 ? "#8ce4ff" : "#3cb8f5");
    }

    // Rear tail stabilizer fins (upper & lower)
    part(() => {
      poly([[44, 17], [53, 10], [56, 11], [52, 19]], SLATE);
      poly([[44, 27], [53, 34], [56, 33], [52, 25]], SLATE);
      seg(47, 15, 53, 11, "#8ba3bf");
      seg(47, 29, 53, 33, "#263242");
    }, "#1b232e");

    // Small rear spinning propeller
    const propH = Math.round(Math.abs(Math.cos(a * 3)) * 5) + 1;
    part(() => {
      rect(53, 21, 3, 3, SLATE[2]);
      rect(55, 22 - propH, 2, propH * 2 + 1, "#c7d6e8");
      px(55, 22 - propH, W);
    }, "#1b232e");

    // Belly transducer acoustic dome housing
    part(() => {
      ell(29, 29, 6.2, 3.8, SLATE);
      // Glowing cyan transmitter lens eye underneath
      const pulse = (f % 16) < 8 ? "#8ce4ff" : "#3cb8f5";
      seg(26, 31, 32, 31, pulse);
      px(28, 30, W); px(29, 30, W);
    }, "#18202c");

    // Sleek yellow torpedo hull
    part(() => {
      ell(31, 22, 20.5, 8.2, YELLOW);
      // Tapered tail neck cone on right
      poly([[43, 15], [53, 19], [53, 25], [43, 29]], YELLOW);
      // Side stabilizer horizontal mini fin
      poly([[44, 21], [52, 21], [53, 23], [44, 23]], "#d99812");
      seg(45, 21, 51, 21, "#ffe054");
      // Glossy top-left fuselage specular bar
      seg(18, 16, 40, 16, W);
      seg(15, 18, 25, 18, "#fff4a8");
      // Panel seam lines & rivets
      seg(23, 15, 23, 29, "#a36804");
      seg(39, 15, 39, 29, "#a36804");
      px(21, 18, "#7d4f02"); px(21, 26, "#7d4f02");
      px(41, 18, "#7d4f02"); px(41, 26, "#7d4f02");
    }, "#6b4204");

    // Red caution collar stripe near tail
    part(() => {
      rect(35, 14, 4, 16, RED[1]);
      seg(35, 14, 38, 14, RED[2]);
      seg(35, 27, 38, 29, RED[0]);
      px(36, 16, "#ff9e96");
    }, "#591018");

    // Dark gunmetal sonar nose cap on left
    part(() => {
      ell(13, 22, 4.2, 6.2, SLATE);
      seg(12, 18, 12, 23, "#a8bfd9");
      px(11, 19, W);
      // Small blinking green/cyan status LED eye
      const led = (f % 24) < 12 ? "#5ef5c7" : "#22b890";
      px(17, 20, led);
      if ((f % 24) < 8) px(18, 20, "#d4fff2");
    }, "#18202c");

    // Shimmer glint on hull nose and sonar wave
    const tw = f % 24;
    if (tw < 6) star(27, 15, [0, 1, 2, 1, 0, 0][tw], "#fff4a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return acoustic_echo_sonar_16bit;
},
function(){
const dried_madder_root_bundle_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.52 * ex - 0.85 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const MADDER = ["#4f1916", "#7c281e", "#a83a28", "#cc5538", "#e87a52"];
  const MADDER_DARK = ["#3d1210", "#631f17", "#8a2d1f", "#b0452b"];
  const CUT = ["#b85838", "#e38c5e", "#f7c496"];
  const TWINE = ["#9c8c72", "#c7b99e", "#e8dec8", "#fffaf0"];

  function drawRoot(pts, r0, r1, ramp, cutEnd) {
    part(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
            r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, ramp);
      }
      // Natural gnarled bark striations and madder-red pigment spots
      for (let i = 0; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
        const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
        px(mx - 1, my - 1, ramp[ramp.length - 1]);
        px(mx + 1, my + 1, ramp[0]);
      }
      if (cutEnd) {
        const [ex, ey] = pts[0];
        ell(ex, ey, Math.max(1.5, r0 * 0.85), Math.max(1.5, r0 * 0.85), CUT);
        px(ex, ey, "#a83a28");
      }
    }, "#2b0f0c");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const sway1 = Math.sin(a) * 2.2;
    const sway2 = Math.sin(a - 0.8) * 2.6;
    const tremble = Math.sin(a * 2) * 0.6;

    // Back layer of dried madder roots fanning diagonally from (12,52) to (56,14)
    drawRoot([[14, 42], [24, 34], [35, 29], [46, 20], [54, 12]], 2.1, 1.3, MADDER_DARK, true);
    drawRoot([[16, 48], [26, 39], [36, 32], [48, 22], [58, 17]], 2.2, 1.2, MADDER_DARK, true);
    drawRoot([[20, 56], [29, 44], [38, 35], [47, 29], [57, 23]], 2.0, 1.1, MADDER_DARK, false);

    // Side branching gnarly root tendrils
    part(() => {
      cap(46, 17, 50, 11, 1.2, 0.5, MADDER);
      cap(19, 49, 12, 54 + tremble, 1.4, 0.6, MADDER);
      cap(22, 42, 14, 36, 1.2, 0.5, MADDER);
      cap(49, 25, 57, 29, 1.2, 0.6, MADDER_DARK);
    }, "#2b0f0c");

    // Mid-front rich madder-red main roots bundled tightly at (34,34)
    drawRoot([[12, 46], [22, 40], [33, 33], [44, 24], [52, 15]], 2.7, 1.8, MADDER, true);
    drawRoot([[15, 52], [25, 43], [34, 35], [45, 27], [56, 20]], 2.8, 1.7, MADDER, true);
    drawRoot([[21, 51], [29, 41], [35, 34], [43, 21], [49, 14]], 2.3, 1.6, MADDER, true);
    drawRoot([[18, 55], [27, 45], [36, 36], [47, 30], [55, 27]], 2.4, 1.4, MADDER, true);

    // Soft sheen traveling across the glossy reddish madder bark
    const sheenX = 16 + (f % 32) * 1.15;
    for (let i = 0; i < 6; i++) {
      const sx = Math.round(sheenX + i * 0.4);
      const sy = Math.round(52 - (sheenX - 16) * 0.85 + (i - 3) * 1.6);
      if (sx > 12 && sx < 55 && sy > 14 && sy < 54 && base[sy * S + sx] === "#cc5538") {
        px(sx, sy, "#ffad85");
      }
    }

    // Natural off-white hemp linen twine wrapped snugly around the waist
    part(() => {
      cap(28, 28, 40, 40, 1.9, 1.9, TWINE);
      cap(30, 26, 42, 38, 1.9, 1.9, TWINE);
      cap(27, 30, 39, 42, 1.7, 1.7, TWINE);
      // Rope twist diagonal ticks
      for (let i = 0; i < 5; i++) {
        px(29 + i * 2.5, 27 + i * 2.5, "#9c8c72");
        px(28 + i * 2.5, 31 + i * 2.5, "#fffaf0");
      }
      // Tie knot loop & cute bow ears
      ell(35, 34, 2.6, 2.2, TWINE);
      cap(35, 33, 41, 29, 1.3, 1.7, TWINE);
      cap(34, 34, 29, 39, 1.2, 1.6, TWINE);
      px(35, 33, W);
    }, "#5e503d");

    // Two loose linen twine tails swaying softly in the breeze
    part(() => {
      cap(36, 36, 42 + sway1 * 0.5, 44, 1.2, 1.0, TWINE);
      cap(42 + sway1 * 0.5, 44, 48 + sway1, 52, 1.0, 0.7, TWINE);
      cap(34, 36, 36 + sway2 * 0.4, 46, 1.2, 1.0, TWINE);
      cap(36 + sway2 * 0.4, 46, 40 + sway2, 55, 1.0, 0.7, TWINE);
    }, "#5e503d");

    // Tiny subtle pigment shimmer sparkles evoking natural dye luster
    const t1 = f % 24;
    if (t1 < 6) star(24, 40, [0, 1, 2, 1, 0, 0][t1], "#ffbd9e");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(47, 21, [0, 1, 2, 1, 0, 0][t2], "#ffdbbd");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return dried_madder_root_bundle_16bit;
},
function(){
const diagnostic_charger_dock_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.65 * ex - 0.35 * ey) / (w || 1);
      return tone(r, Math.floor((l + 0.95) / 1.9 * r.length));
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
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const PEARL = ["#94a6bd", "#bdcce0", "#dce6f2", "#eff5fc", "#ffffff"];
  const SILVER = ["#526278", "#7e90a8", "#aec0d6", "#dbe7f5", "#ffffff"];
  const NAVY = ["#1e2d45", "#2d4366", "#42608f"];
  const TEAL = ["#137a82", "#1da8ad", "#59d6d4"];
  const LENS = ["#6eb8e8", "#a8e0ff", "#e8f8ff", "#ffffff"];

  function drawPenlight(xTop, xBot, sheenY) {
    // Sleek metallic shaft
    part(() => {
      cap(xTop, 17, xBot, 44, 4.0, 4.4, SILVER);
      // Grip collar band in clean medical navy
      const mx = xTop + (xBot - xTop) * 0.56;
      const my = 17 + (44 - 17) * 0.56;
      const mx2 = xTop + (xBot - xTop) * 0.72;
      const my2 = 17 + (44 - 17) * 0.72;
      cap(mx, my, mx2, my2, 4.3, 4.4, NAVY);
      // Knurled grip ticks
      px(mx - 1, my + 1, "#5c7db0"); px(mx + 1, my + 2, "#152136");
      // Teal medical accent ring
      const rx = xTop + (xBot - xTop) * 0.16;
      const ry = 17 + (44 - 17) * 0.16;
      cap(rx, ry, rx + (xBot - xTop) * 0.05, ry + 1.5, 4.3, 4.3, TEAL);
      // Crisp specular highlight line gliding slowly down barrel
      const sx = xTop + (xBot - xTop) * 0.25 - 1.5;
      seg(xTop - 2, 19, xBot - 2, 42, "#eef5ff");
      if (sheenY >= 18 && sheenY <= 42) {
        const u = (sheenY - 17) / 27;
        const gx = xTop + (xBot - xTop) * u - 1;
        px(gx - 1, sheenY, W); px(gx, sheenY, W); px(gx + 1, sheenY, "#dbe7f5");
      }
      // Small side indicator switch button
      px(sx + 4, 29, "#1da8ad");
      px(sx + 4, 30, "#59d6d4");
    }, "#2b374a");

    // Angled diagnostic lens head / otoscope tip on top
    part(() => {
      ell(xTop, 13, 5.2, 5.2, PEARL);
      // Metallic collar rim
      seg(xTop - 4, 17, xTop + 4, 17, "#7e90a8");
      // Round glass medical lens face
      ell(xTop, 12, 3.3, 3.0, LENS);
      px(xTop - 1, 11, W); px(xTop, 11, W);
    }, "#334259");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const ledWave = (Math.sin(a * 2) + 1) * 0.5;
    const sheen1 = 18 + (f % 32) * 0.8;
    const sheen2 = 18 + ((f + 16) % 32) * 0.8;

    // Back shadow lip of the circular white charging dock
    part(() => {
      ell(34, 49, 21.5, 9.8, ["#6c7e96", "#8d9fb8", "#b3c3d9"]);
      poly([[12.5, 45], [55.5, 45], [55.5, 50], [12.5, 50]], PEARL[0]);
      // Base bevel rim lip
      ell(34, 52, 20.8, 8.2, ["#596b82", "#788aa3", "#98abc4"]);
    }, "#2b3647");

    // Main pearly-white circular top deck of charging cradle
    part(() => {
      ell(34, 45, 21.5, 8.8, PEARL);
      // Crisp teal accent ring tracing the deck perimeter
      seg(15, 46, 20, 50, TEAL[1]);
      seg(21, 51, 47, 51, TEAL[1]);
      seg(48, 50, 53, 46, TEAL[1]);
      // Bright glossy top rim highlight
      seg(19, 39, 43, 39, W);
      // Twin recessed dark-slate charging wells
      ell(25, 44, 6.2, 3.2, ["#1c2738", "#2d3d57", "#43587a"]);
      ell(43, 44, 6.2, 3.2, ["#1c2738", "#2d3d57", "#43587a"]);
    }, "#3b4c63");

    // Twin diagnostic penlights standing cleanly inside the wells
    drawPenlight(21, 25, sheen1);
    drawPenlight(47, 43, sheen2);

    // Front rim lip of cradle slightly overlapping penlight bases
    part(() => {
      poly([[14, 47], [21, 49], [47, 49], [54, 47], [53, 52], [45, 55], [23, 55], [15, 52]], PEARL);
      seg(16, 48, 52, 48, W);
      seg(19, 53, 49, 53, "#94a6bd");
    }, "#3b4c63");

    // Gentle pulsing emerald-mint green charging status LED lamp
    const core = ledWave > 0.65 ? "#e0fff2" : ledWave > 0.35 ? "#5cf7a2" : "#22b86f";
    const aura = ledWave > 0.65 ? "#4ef29b" : ledWave > 0.35 ? "#1fa360" : "#166e46";
    part(() => {
      ell(34, 52, 2.5, 1.8, aura);
      px(33, 52, core); px(34, 52, core);
      if (ledWave > 0.55) {
        px(34, 51, W);
        glint(34, 52, "#e0fff2");
      }
    }, "#14422c");

    // Tiny soft green glow specks around LED when bright
    if (ledWave > 0.72) {
      px(30, 52, "#7affb5"); px(38, 52, "#7affb5");
    }

    // Crisp diagnostic lens sparkles
    const t1 = f % 24;
    if (t1 < 6) star(19, 10, [0, 1, 2, 1, 0, 0][t1], "#b8e6ff");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(49, 10, [0, 1, 2, 1, 0, 0][t2], "#b8e6ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return diagnostic_charger_dock_16bit;
},
function(){
const street_solar_beacon_stud_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f1826", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.4 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.42) / 1.42 * r.length));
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
      if (typeof r === "function") return r(x, y);
      const t = (x - a) / (c - a || 1) * 0.35 + (y - b) / (d - b || 1) * 0.65;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const ARMOR_TOP = ["#2d3340", "#3e4657", "#535d73", "#6d7a94"];
  const ARMOR_FRONT = ["#1a1e26", "#272d38", "#353d4d", "#485266"];
  const ARMOR_SIDE = ["#181b24", "#232833", "#313847"];
  const SOLAR = ["#10203b", "#17335e", "#204c87", "#366fb8"];

  function scene(f) {
    // 3 amber LED beacon lights chase smoothly left -> center -> right
    const lamps = [22, 34, 46];
    const glow = lamps.map((_, i) => {
      const d = ((f - i * 16) + 48) % 48;
      if (d < 10) return Math.sin(d / 10 * Math.PI);
      return 0.12;
    });
    const sheen = (f % 36) * 1.4;

    // Ground contact cast bezel shadow base
    part(() => {
      poly([[7, 46], [61, 46], [58, 52], [10, 52]], ["#15171e", "#1e212b"]);
    });

    // Main sturdy dark cast-aluminum trapezoidal road-stud block
    part(() => {
      // Slanted side cheeks
      poly([[15, 22], [7, 46], [13, 47], [21, 22]], ARMOR_SIDE);
      poly([[53, 22], [61, 46], [55, 47], [47, 22]], ARMOR_SIDE);
      // Heavy front sloped armor face
      poly([[13, 32], [55, 32], [60, 46], [8, 46]], ARMOR_FRONT);
      // Top bevel deck
      poly([[15, 20], [53, 20], [56, 33], [12, 33]], ARMOR_TOP);
      // Crisp chamfer highlight ridges
      seg(15, 20, 53, 20, "#8896b3");
      seg(13, 32, 55, 32, "#73819c");
      seg(9, 45, 59, 45, "#151821");
      // Slanted metal bolts at corners
      for (const [bx, by] of [[15, 27], [53, 27], [13, 41], [55, 41]]) {
        px(bx, by, "#14161c"); px(bx + 1, by, "#6a7691");
      }
      // Subtle cast warm light reflecting on dark front face beneath lit LEDs
      for (let i = 0; i < 3; i++) {
        if (glow[i] > 0.5) {
          seg(lamps[i] - 3, 44, lamps[i] + 3, 44, glow[i] > 0.8 ? "#996510" : "#5e3d0a");
        }
      }
    }, "#14121c");

    // Recessed solar photovoltaic glass cell panel on the top deck
    part(() => {
      poly([[19, 22], [49, 22], [51, 30], [17, 30]], (x, y) => {
        const band = Math.abs((x - 18) + (y - 22) * 1.4 - sheen);
        if (band < 2.2) return "#7eb2ed";
        if (band < 4.5) return "#3e7cc9";
        if ((x - 19) % 7 === 0 || (y - 22) % 4 === 0) return "#0d1a30";
        return SOLAR[(x + y) % 3 === 0 ? 2 : 1];
      });
      seg(19, 22, 49, 22, "#4a7eb8");
      seg(17, 30, 51, 30, "#0b1424");
    }, "#141c2b");

    // Recessed front bezel bar housing the three yellow reflector LED lamps
    part(() => {
      poly([[16, 35], [52, 35], [54, 43], [14, 43]], "#13161f");
      seg(16, 35, 52, 35, "#0d0f17");
      seg(15, 43, 53, 43, "#495369");
    });

    // Three yellow glowing beacon reflector lamps
    for (let i = 0; i < 3; i++) {
      const lx = lamps[i], ly = 39;
      const gVal = glow[i];
      const ramp = gVal > 0.8 ? ["#e69600", "#ffd026", "#fff18a", W]
                 : gVal > 0.45 ? ["#b86c00", "#f2ae12", "#ffe054", "#fff4b0"]
                 : ["#6e4305", "#9c6309", "#c98b16", "#e6b83e"];
      part(() => {
        ell(lx, ly, 4.0, 2.7, ramp);
        if (gVal > 0.7) {
          px(lx - 1, ly, W); px(lx, ly, W); px(lx + 1, ly, "#fff6b0");
        } else {
          px(lx - 1, ly - 1, ramp[3]);
        }
      }, "#291806");

      // Bright twinkle star burst as each lamp peaks in chase sequence
      if (gVal > 0.65) {
        const sr = gVal > 0.88 ? 4 : gVal > 0.76 ? 3 : 2;
        star(lx, ly, sr, "#ffe054");
      }
    }

    // Subtle cool glint corner on the solar glass
    if (f >= 10 && f < 16) star(24, 24, [0, 1, 2, 1, 0, 0][f - 10], "#a8d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return street_solar_beacon_stud_16bit;
},
function(){
const electric_scalp_massager_16bit = (() => {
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
    if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.65 * ey) / (w || 1);
      return tone(r, Math.floor((l + 0.95) / 1.9 * r.length));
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
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : W;
      glint(x - k, y, col); glint(x + k, y, col); glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let y = 1; y < S - 1; y++) {
      const row = y * S;
      for (let x = 1; x < S - 1; x++) {
        const i = row + x;
        if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
      }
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

  const PEARL = ["#b8a99e", "#dbd0c3", "#f0e8dc", "#faf6ef", "#ffffff"];
  const GOLD = ["#8a6935", "#b8904c", "#dec078", "#f5e0a3", "#fff6d6"];
  const BLUE_FRONT = ["#1a599c", "#2d82d1", "#54b0f7", "#99d9ff", "#e0f6ff"];
  const BLUE_BACK = ["#143f73", "#2261a3", "#3b89d1", "#70b9f0"];
  const SLATE = ["#262d3d", "#3d475e", "#5b6885"];

  function drawProng(ang, back) {
    const ramp = back ? BLUE_BACK : BLUE_FRONT;
    const bx = 34 + Math.cos(ang) * 11.2;
    const by = 40 + Math.sin(ang) * 2.8;
    // Tip orbits outward and kneads smoothly in a circular wave
    const wobble = Math.sin(ang * 2) * 1.4;
    const tx = 34 + Math.cos(ang + 0.25) * (13.8 + wobble);
    const ty = 52 + Math.sin(ang + 0.25) * 4.5;
    part(() => {
      // Soft curved silicone stem
      cap(bx, by, (bx + tx) * 0.5 + Math.cos(ang) * 1.4, (by + ty) * 0.5, 3.6, 3.3, ramp);
      cap((bx + tx) * 0.5 + Math.cos(ang) * 1.4, (by + ty) * 0.5, tx, ty, 3.3, 3.8, ramp);
      // Soft rubbery kneading cluster nodules at the bottom tip
      ell(tx - 1.5, ty + 1.2, 2.2, 2.0, ramp);
      ell(tx + 1.5, ty + 1.2, 2.2, 2.0, ramp);
      ell(tx, ty + 2.4, 2.4, 1.8, ramp);
      if (!back) {
        px(tx - 1, ty - 1, "#e0f6ff");
        px(bx - 1, by + 2, "#99d9ff");
      }
    }, back ? "#112b4f" : "#153d6e");
  }

  function scene(f) {
    const a = f * Math.PI / 24;
    const bob = Math.round(Math.sin(a * 2) * 0.8);

    // Prepare 4 orbital silicone prongs sorted back-to-front by depth
    const prongs = [];
    for (let i = 0; i < 4; i++) {
      const ang = a + i * (Math.PI * 0.5);
      prongs.push({ ang, z: Math.sin(ang) });
    }
    prongs.sort((p, q) => p.z - q.z);

    // Draw back two prongs first
    ox = 0; oy = 0;
    for (const p of prongs) if (p.z < 0) drawProng(p.ang, true);

    // Subtle dark motor mount underside plate
    ox = 0; oy = bob;
    part(() => {
      ell(34, 39, 17.5, 6.2, SLATE);
    }, "#181d29");

    // Draw front two prongs overlapping motor edge cleanly
    ox = 0; oy = 0;
    for (const p of prongs) if (p.z >= 0) drawProng(p.ang, false);

    // Main rounded ergonomic pearl-white & champagne-gold body
    ox = 0; oy = bob;
    part(() => {
      // Wide lower dome skirt
      poly([[15, 29], [53, 29], [51, 38], [17, 38]], GOLD);
      ell(34, 36, 17.8, 5.2, GOLD);
      // Warm champagne metallic collar band highlight
      seg(19, 34, 39, 34, "#fff6d6");
      seg(19, 37, 48, 37, "#8a6935");
    }, "#523d1c");

    // Upper pearly-white ergonomic grip dome
    part(() => {
      ell(34, 22, 18.8, 12.6, PEARL);
      // Slightly tapered top crown
      ell(34, 15, 13.5, 7.6, PEARL);
      // Cool gentle right-side contour shading for 3D appliance volume
      seg(46, 15, 50, 22, "#c9bbb0");
      seg(49, 21, 51, 27, "#b8a99e");
      // Crisp glossy ceramic specular arc
      seg(23, 12, 33, 10, W);
      seg(21, 14, 28, 13, W);
      seg(19, 17, 23, 16, "#faf6ef");
      // Subtle contoured gold waist seam trim
      seg(16, 29, 52, 29, GOLD[2]);
      seg(17, 30, 51, 30, GOLD[4]);
    }, "#5e5046");

    // Front lower circular power button with pulsing cyan LED ring
    const ledHot = (Math.sin(a * 2) + 1) * 0.5;
    part(() => {
      ell(34, 24, 4.8, 3.6, GOLD);
      ell(34, 24, 3.2, 2.3, ledHot > 0.5 ? ["#38a8f0", "#8ae0ff", W] : ["#1d6eb5", "#4fb8f7", "#b5e6ff"]);
      px(33, 23, W);
      // Sleek minimalist power dot
      px(34, 24, "#1d6eb5");
    }, "#5e4621");

    // Shimmer sparkles on pearl crown & gold collar
    const t1 = f % 24;
    if (t1 < 6) star(24, 11, [0, 1, 2, 1, 0, 0][t1], "#fff6d6");
    const t2 = (f + 12) % 24;
    if (t2 < 6) star(47, 33, [0, 1, 2, 1, 0, 0][t2], "#fff2b8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_scalp_massager_16bit;
}
]);
