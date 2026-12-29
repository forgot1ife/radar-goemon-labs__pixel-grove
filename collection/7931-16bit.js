window.pixelBatch("7931-16bit",[
function(){
const mon_windmill_scarab_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const a = f * TAU / 48;
    const w = f * TAU / 12;
    const bob = Math.abs(Math.sin(w)) > 0.6 ? -1 : 0;
    const BZ = ["#4a2c14", "#7a4c1c", "#a87428", "#d4a040", "#f4d070"];
    const VG = ["#14524c", "#1c7868", "#30a488", "#68d0a8", "#c0f4d4"];
    const legs = (back) => {
      const xs = back ? [20, 33, 45] : [15, 29, 43];
      xs.forEach((x, i) => {
        const ph = w + i * 2.1 + (back ? Math.PI : 0);
        const dx = Math.round(Math.cos(ph) * 3), lift = Math.max(0, Math.round(Math.sin(ph) * 3));
        const y = back ? 58 : 61;
        part(() => {
          cap(x, 50 + bob, x - 3 + dx * 0.5, 54 - lift * 0.5, 2.2, 1.8, back ? BZ.slice(0, 3) : BZ);
          cap(x - 3 + dx * 0.5, 54 - lift * 0.5, x + dx, y - lift, 1.8, 1.4, back ? BZ.slice(0, 3) : BZ);
          cap(x + dx, y - lift, x + dx + 3, y - lift, 1.2, 1.2, back ? BZ.slice(0, 3) : BZ);
        });
      });
    };
    legs(true);
    oy = bob;
    part(() => {
      ell(50, 43, 10, 9, BZ);
      cap(52, 36, 57, 29, 1.2, 1, BZ); ell(58, 28, 2.6, 2.6, VG);
      cap(56, 39, 61, 36, 1.2, 1, BZ); ell(61, 35, 2, 2, VG);
      poly([[56, 48], [63, 50], [59, 52], [54, 50]], BZ);
    });
    part(() => {
      ell(28, 41, 21, 15, VG);
      ell(20, 36, 6, 3, "#68d0a8", -0.5);
      px(17, 34, "#c0f4d4"); rect(18, 33, 4, 1, "#c0f4d4");
      for (const [x, y] of [[14, 44], [23, 49], [41, 37], [37, 48], [46, 44]]) { ell(x, y, 2, 1.4, "#a87428"); px(x - 1, y - 1, "#f4d070"); }
      path([[9, 43], [18, 32], [29, 27], [41, 32], [47, 40]], "#14524c");
    });
    part(() => { cap(10, 49, 43, 51, 2.6, 2.6, BZ); for (let x = 14; x < 42; x += 7) px(x, 49, "#fff0b0"); });
    eye(52, 40, f % 48 >= 40 && f % 48 < 43);
    rect(55, 45, 3, 2, "#ff8c70");
    part(() => {
      poly([[24, 30], [36, 30], [33, 26], [27, 26]], BZ);
      cap(30, 28, 30, 18, 1.8, 1.4, BZ);
    });
    for (let k = 0; k < 4; k++) {
      const t = a + k * TAU / 4, c = Math.cos(t), s = Math.sin(t);
      part(() => {
        cap(30, 17, 30 + c * 14, 17 + s * 14, 0.8, 0.8, "#7a4c1c");
        poly([[30 + c * 3, 17 + s * 3], [30 + c * 14, 17 + s * 14], [30 + c * 14 - s * 7, 17 + s * 14 + c * 7], [30 + c * 6 - s * 6, 17 + s * 6 + c * 6]], ["#b4bcdc", "#dce4f8", "#ffffff"]);
        seg(30 + c * 6 - s * 3, 17 + s * 6 + c * 3, 30 + c * 13 - s * 3.5, 17 + s * 13 + c * 3.5, "#8890bc");
        for (const r of [8, 11]) seg(30 + c * r, 17 + s * r, 30 + c * r - s * 6, 17 + s * r + c * 6, "#a0a8cc");
      });
    }
    part(() => { ell(30, 17, 3, 3, ["#9a2030", "#d83c3c", "#ff7c60"]); px(29, 16, "#ffd0b0"); });
    oy = 0;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return mon_windmill_scarab_16bit;
},
function(){
const toy_tin_fire_truck_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const e = 0.5 - 0.5 * Math.cos(f * TAU / 48);
    const RD = ["#74101c", "#a81a24", "#d8262a", "#f84c38", "#ff9878"];
    const SV = ["#565c80", "#8a94b8", "#bcc8e4", "#f0f6ff"];
    const GD = ["#8a5610", "#c88a18", "#f8c030", "#ffea80"];
    const sw = Math.sin(f * TAU / 16) * 3;
    part(() => { cap(10, 39, 7, 39, 1.2, 1.2, SV); ell(7, 35 + (f % 12 < 6 ? 0 : 1), 2, 3, GD); ell(7, 43 - (f % 12 < 6 ? 0 : 1), 2, 3, GD); });
    part(() => {
      poly([[10, 35], [12, 33], [39, 33], [39, 50], [10, 50]], RD);
      poly([[38, 24], [41, 21], [52, 21], [55, 24], [57, 34], [60, 36], [60, 50], [38, 50]], RD);
      seg(12, 34, 37, 34, "#ff9878"); seg(42, 22, 51, 22, "#ff9878");
      rect(10, 46, 51, 2, "#f8c030");
      rect(12, 37, 11, 7, "#a81a24"); rect(13, 38, 9, 5, "#d8262a"); rect(16, 39, 3, 1, "#ffea80");
      rect(26, 37, 10, 7, "#a81a24"); rect(27, 38, 8, 5, "#d8262a"); rect(30, 39, 3, 1, "#ffea80");
    });
    part(() => { poly([[42, 25], [52, 25], [54, 34], [42, 34]], ["#2c6cb0", "#54a8e0", "#a8e4ff"]); seg(45, 32, 50, 26, "#ffffff"); seg(48, 32, 51, 29, "#ffffff"); seg(49, 25, 49, 33, "#74101c"); });
    seg(40, 36, 40, 44, "#74101c"); rect(43, 37, 4, 1, "#f0f6ff");
    part(() => ell(58, 40, 2.4, 2.8, GD));
    part(() => { cap(58, 49, 60, 49, 2, 2, SV); cap(8, 49, 11, 49, 2, 2, SV); });
    const ang = -2.7, len = 20 + 13 * e;
    const c = Math.cos(ang), s = Math.sin(ang), bx = 36, by = 29;
    part(() => {
      for (const off of [0, -6]) cap(bx + s * off, by - c * off, bx + c * 22 + s * off, by + s * 22 - c * off, 1, 1, SV);
      for (let t = 3; t < 22; t += 4) seg(bx + c * t, by + s * t, bx + c * t - s * 6, by + s * t + c * 6, "#bcc8e4");
    });
    part(() => {
      for (const off of [-1, -5]) cap(bx + c * (len - 18) + s * off, by + s * (len - 18) - c * off, bx + c * len + s * off, by + s * len - c * off, 0.8, 0.8, ["#8a94b8", "#f0f6ff"]);
      for (let t = len - 2; t > 21; t -= 3) seg(bx + c * t + s * -1, by + s * t + c, bx + c * t + s * -5, by + s * t + c * 5, "#e0e8fc");
      ell(bx + c * len - s * 3, by + s * len + c * 3, 2.4, 2.4, RD);
    });
    part(() => { poly([[32, 27], [41, 27], [42, 33], [31, 33]], SV); ell(37, 29, 2, 2, GD); });
    part(() => { rect(46, 12, 1, 9, "#bcc8e4"); rect(54, 12, 1, 9, "#bcc8e4"); rect(46, 11, 9, 2, "#f0f6ff"); });
    part(() => { poly([[48, 13], [53, 13], [54 + sw, 19], [47 + sw, 19]], GD); ell(50.5 + sw, 20, 1.2, 1, "#8a5610"); px(49 + sw * 0.5, 15, "#fff8c0"); });
    for (const x of [19, 49]) {
      part(() => ell(x, 52, 9, 9, RD));
      part(() => ell(x, 53, 7, 7, ["#8a94b8", "#d8e0f4", "#ffffff"]));
      part(() => ell(x, 53, 3, 3, RD));
      const t = f * TAU / 24;
      for (let k = 0; k < 4; k++) px(x + Math.cos(t + k * TAU / 4) * 4.6, 53 + Math.sin(t + k * TAU / 4) * 4.6, "#565c80");
      px(x - 1, 52, "#ffd0b0");
    }
    twinkle(f, 22, 54, 14);
    twinkle(f, 40, 16, 35);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return toy_tin_fire_truck_16bit;
},
function(){
const korfball_wicker_basket_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const YL = ["#9a6008", "#d09010", "#f8c418", "#ffe048", "#fff6a0"];
    const PO = ["#70789c", "#a8b0d0", "#e0e8fa", "#ffffff"];
    let bx, by, spin;
    if (f < 24) { const t = f / 24; bx = 35; by = 12 + t * t * 42; spin = f * 0.15; }
    else { const t = (f - 24) / 24; bx = 35 + Math.sin(t * Math.PI) * 21; by = 54 - (1 - (1 - t) * (1 - t)) * 42; spin = 3.6 + t * (TAU * 2 - 3.6); }
    const ball = () => part(() => {
      ell(bx, by, 6.4, 6.4, ["#8a2c0c", "#c04810", "#f47018", "#ff9c3c", "#ffd08c"]);
      const c = Math.cos(spin), s = Math.sin(spin);
      for (let t = -5; t <= 5; t++) { px(bx + c * t - s * Math.sin(t * 0.3), by + s * t + c * Math.sin(t * 0.3), "#7a2408"); }
      seg(bx + s * 4, by - c * 4, bx - s * 4, by + c * 4, "#8a2c0c");
      px(bx - 3, by - 3, "#fff0d0");
    });
    part(() => { ell(16, 59, 10, 3, ["#3a3458", "#5c5880", "#8884a8"]); });
    part(() => { cap(14, 18, 14, 57, 2.2, 2.2, PO); for (const y of [44, 52]) rect(12, y, 5, 3, "#e0342c"); });
    part(() => { cap(14, 27, 25, 27, 1.5, 1.5, PO); cap(14, 38, 26, 34, 1.2, 1.2, PO); ell(14, 17, 3, 3, ["#a81a24", "#e0342c", "#ff8060"]); });
    part(() => { ell(35, 23, 14, 5, YL); });
    ell(35, 23, 11.5, 3.2, "#5a3408");
    seg(27, 22, 43, 22, "#7a4a0a");
    if (f < 24) ball();
    part(() => {
      for (let y = 23; y <= 40; y++) {
        const hw = 14 - (y - 23) * 0.15;
        for (let x = Math.round(35 - hw); x <= Math.round(35 + hw); x++) {
          const u = (x - 35) / hw;
          const lip = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 4);
          const yy = y + lip;
          if (yy < 24) continue;
          const col = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) + 1.6) * 4.5);
          const weave = (col + Math.floor((y - 23) / 3)) % 2;
          let t = u < -0.7 ? 2 : u < -0.1 ? 3 : u < 0.55 ? 2 : 1;
          if (!weave) t--;
          if ((y - 23) % 3 === 2) t--;
          px(x, yy, tone(YL, t));
        }
      }
    });
    for (let i = -13; i <= 13; i++) {
      const y = 23 + Math.sqrt(1 - i * i / 196) * 5;
      px(35 + i, y, i < 0 ? "#fff6a0" : "#ffe048"); px(35 + i, y + 1, "#9a6008");
      const y2 = 40 + Math.sqrt(1 - i * i / 196) * 4;
      px(35 + i, y2, "#d09010"); px(35 + i, y2 + 1, "#9a6008");
    }
    if (f >= 24) ball();
    if (f >= 18 && f < 30) {
      const d = f - 18;
      glint(27 - d, 59 - (d < 6 ? d * 0.5 : 3), "#e8dcc0"); glint(44 + d, 59 - (d < 6 ? d * 0.5 : 3), "#e8dcc0");
    }
    if (f >= 6 && f < 18) { glint(21, 18 + f % 3, "#ffffff"); glint(50, 19 + f % 3, "#ffffff"); glint(52, 17 + f % 3, "#ffe048"); }
    twinkle(f, 30, 25, 31);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return korfball_wicker_basket_16bit;
},
function(){
const fishing_chest_waders_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const GR = ["#10332a", "#1a4c38", "#266648", "#388458", "#5cac74"];
    const BR = ["#2e160e", "#4c2614", "#6e3c1c", "#955828", "#bc7c3c"];
    const SV = ["#565c80", "#8a94b8", "#d0daf0", "#ffffff"];
    const sw = Math.round(Math.sin(f * TAU / 48) * 1.2);
    for (const s of [-1, 1]) {
      part(() => {
        const x = 34 + s * 10;
        cap(x, 23, x + s * 2 + sw, 12, 2, 2, ["#1c1430", "#342848", "#504068"]);
        cap(x + s * 2 + sw, 12, x - s * 3 + sw, 7, 2, 2, ["#1c1430", "#342848", "#504068"]);
      });
    }
    part(() => {
      poly([[21, 20], [47, 20], [49, 34], [50, 40], [49, 52], [37, 52], [35, 40], [33, 40], [31, 52], [19, 52], [18, 40], [19, 34]], GR);
      seg(34, 36, 34, 41, "#10332a");
      path([[22, 40], [23, 45], [21, 50]], "#10332a"); path([[45, 40], [44, 45], [47, 50]], "#10332a");
      seg(23, 23, 22, 35, "#5cac74"); seg(39, 43, 39, 50, "#5cac74");
      rect(19, 35, 31, 3, "#6e3c1c"); rect(19, 35, 31, 1, "#bc7c3c");
    });
    part(() => { rect(31, 34, 6, 5, "#d0daf0"); rect(33, 36, 2, 1, "#565c80"); });
    part(() => { rect(21, 20, 27, 3, "#388458"); rect(21, 20, 27, 1, "#8cd094"); });
    part(() => { poly([[26, 25], [43, 25], [42, 33], [27, 33]], GR); rect(26, 25, 17, 3, "#388458"); seg(27, 28, 41, 28, "#10332a"); seg(28, 31, 40, 31, "#c8b878"); ell(34.5, 27, 1.2, 1.2, "#ffd858"); });
    for (const x of [23, 45]) part(() => { rect(x - 2, 19, 5, 5, "#d0daf0"); rect(x - 1, 20, 3, 3, "#565c80"); rect(x, 19, 1, 4, "#ffffff"); });
    for (const s of [-1, 1]) part(() => {
      const x = 34 + s * 9;
      poly([[x - 6, 49], [x + 6, 49], [x + 6, 54], [x + 6 + s * 4, 56], [x + 6 + s * 4, 60], [x - 6 + s * 4, 60], [x - 6, 54]], BR);
      rect(x - 6, 49, 13, 2, "#955828"); rect(x - 6, 49, 13, 1, "#d8a060");
      rect(x - 6 + (s < 0 ? -4 : 4), 58, 13, 1, "#c8a070");
      for (let k = 0; k < 3; k++) rect(x - 2, 52 + k * 2, 4, 1, "#e8c890");
    });
    for (let k = 0; k < 8; k++) {
      const s = k % 2 ? 1 : -1;
      const t = (f + k * 6) % 24 / 24;
      const x = 34 + s * (19 + t * (5 + k % 3 * 2)), y = 59 - Math.sin(t * Math.PI) * (6 + k % 4 * 2.5);
      part(() => { ell(x, y, t < 0.6 ? 1.4 : 0.8, t < 0.6 ? 1.6 : 0.8, ["#3c9cd8", "#90d8f8", "#ffffff"]); }, null);
    }
    for (let x = 8; x < 60; x += 9) rect(x + Math.round(Math.sin(f * TAU / 24 + x)), 62, 5, 1, "#52c4ec");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return fishing_chest_waders_16bit;
},
function(){
const black_currant_cassis_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const a = f * TAU / 48;
    const hw = (y) => 16 - (y - 14) * 0.1;
    part(() => { cap(38, 34, 47, 8, 1.6, 1.6, ["#1c7a54", "#30b070", "#90ecac"]); });
    part(() => {
      poly([[17, 14], [50, 14], [46, 57], [43, 60], [25, 60], [21, 57]], "#d4ecfa");
    });
    for (let y = 19; y <= 54; y++) {
      const w = hw(y) - 2.6;
      for (let x = Math.round(33.5 - w); x <= Math.round(33.5 + w); x++) {
        const line = 37 + Math.sin(x * 0.32 + a * 2) * 1.8 + Math.sin(x * 0.13 - a) * 1.2;
        const d = y - line + ((x + y) % 2) * 1.2;
        let c;
        if (d < -12) c = "#ffc22c";
        else if (d < -7) c = "#ffa41c";
        else if (d < -2) c = "#ff841c";
        else if (d < 1) c = "#ee5434";
        else if (d < 4) c = "#c22c58";
        else if (d < 9) c = "#8c1c6c";
        else if (d < 15) c = "#62146c";
        else c = "#400e58";
        if (x > 33.5 + w - 3) c = d < 1 ? "#d86418" : "#3a0c50";
        px(x, y, c);
      }
    }
    seg(23, 19, 44, 19, "#ffe478");
    for (const [x, y, r] of [[27, 23, -0.3], [39, 26, 0.35], [31, 31, 0.15]]) {
      const b = Math.round(Math.sin(a + x) * 1.2);
      const c = Math.cos(r) * 5, s = Math.sin(r) * 5;
      const q = [[x - c + s, y - s - c + b], [x + c + s, y + s - c + b], [x + c - s, y + s + c + b], [x - c - s, y - s + c + b]];
      poly(q, ["#ffb448", "#ffd478", "#ffecac"]);
      path([q[3], q[0], q[1]], "#ffffff"); path([q[1], q[2], q[3]], "#ffa440");
      px(x - 1, y - 1 + b, "#ffffff");
    }
    seg(38, 33, 42, 21, "#30b070"); seg(39, 33, 43, 21, "#1c7a54");
    seg(21, 18, 24, 53, "#ffffff"); seg(22, 18, 23, 30, "#ffffff"); seg(45, 40, 44, 52, "#c890e0");
    rect(24, 56, 20, 2, "#a8ccec"); rect(26, 57, 10, 1, "#ffffff");
    seg(17, 15, 50, 15, "#ffffff");
    part(() => {
      ell(17, 15, 9, 9, ["#d86410", "#ff8c18", "#ffb030"]);
      ell(17, 15, 6.8, 6.8, "#fff0c0");
      ell(17, 15, 5.6, 5.6, ["#f08410", "#ffa820", "#ffcc40"]);
      for (let k = 0; k < 6; k++) seg(17, 15, 17 + Math.cos(k * TAU / 6) * 5.4, 15 + Math.sin(k * TAU / 6) * 5.4, "#fff0c0");
    });
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 16) % 48;
      const x = [26, 42, 30][k], y = 36 + t * 0.4 + k * 2;
      glint(x, y, "#ffffff"); glint(x, y + 1, "#b8e4ff");
    }
    part(() => { ell(52, 55, 4.6, 4.6, ["#1c0828", "#38104c", "#5c2474", "#a060b8"]); ell(58, 57, 3.6, 3.6, ["#1c0828", "#38104c", "#5c2474", "#a060b8"]); });
    part(() => { poly([[52, 50], [56, 44], [61, 46], [57, 50]], ["#1c7a54", "#30b070", "#90ecac"]); });
    px(50, 53, "#e0b0f0"); px(57, 56, "#e0b0f0");
    twinkle(f, 10, 42, 22);
    twinkle(f, 34, 25, 45);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return black_currant_cassis_16bit;
},
function(){
const ceramic_house_incense_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const WL = ["#b8a8b0", "#dcd0cc", "#f6eee0", "#fffcf0"];
    const RD = ["#74101c", "#a81a24", "#d8302c", "#f86044", "#ffa07c"];
    const glow = f % 48 < 24 ? "#ffd848" : "#ffe468";
    part(() => { ell(33, 57, 28, 5, ["#265c74", "#3484a0", "#58b0c4", "#a4e4e8"]); });
    part(() => { rect(44, 18, 7, 16, "#d8302c"); rect(44, 18, 2, 16, "#f86044"); rect(49, 18, 2, 16, "#a81a24"); for (let y = 22; y < 34; y += 4) seg(44, y, 50, y, "#74101c"); });
    part(() => { rect(42, 15, 11, 4, "#dcd0cc"); rect(42, 15, 11, 1, "#fffcf0"); rect(45, 15, 5, 1, "#4a3440"); });
    part(() => {
      poly([[13, 38], [32, 24], [52, 38], [52, 57], [13, 57]], WL);
      rect(13, 54, 40, 3, "#b8a8b0");
    });
    part(() => {
      poly([[7, 39], [30, 19], [34, 19], [59, 39], [56, 44], [32, 26], [10, 44]], RD);
      seg(9, 39, 31, 21, "#ffa07c"); seg(33, 21, 57, 39, "#f86044");
      for (let k = 0; k < 6; k++) { px(13 + k * 3.6, 39 - k * 3, "#74101c"); px(51 - k * 3.6, 39 - k * 3, "#74101c"); }
    });
    part(() => { ell(32.5, 34, 4, 4, ["#6a3620", "#c07c40"]); ell(32.5, 34, 2.4, 2.4, glow); seg(30, 34, 35, 34, "#6a3620"); seg(32, 32, 32, 36, "#6a3620"); });
    part(() => { ell(33, 46, 5, 5, "#96552c"); rect(28, 46, 11, 11, "#96552c"); rect(30, 45, 2, 12, "#c07c40"); seg(33, 43, 33, 56, "#6a3620"); px(36, 50, "#ffd848"); });
    for (const x of [17, 43]) {
      part(() => { rect(x, 44, 8, 8, glow); rect(x, 44, 8, 2, "#fff4a8"); rect(x + 3, 44, 2, 8, "#96552c"); rect(x, 47, 8, 1, "#96552c"); });
      rect(x - 1, 52, 10, 2, "#c07c40");
    }
    seg(15, 41, 15, 52, "#fffcf0");
    for (const [x, y] of [[11, 55], [15, 56], [52, 56], [55, 54]]) { ell(x, y, 2.6, 2.2, ["#1c6444", "#34945c", "#74cc7c"]); px(x - 1, y - 1, "#ff8fa8"); }
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48 / 48;
      const x = 47 + Math.sin(t * TAU * 1.2) * 6 - t * 8, y = 14 - t * 7;
      const r = 1.6 + Math.sin(t * Math.PI) * 1.8;
      part(() => { ell(x, y, r, r * 0.8, ["#b0acd0", "#dcdcf4", "#ffffff"]); }, t > 0.75 ? null : "#6a6090");
    }
    twinkle(f, 14, 18, 30);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return ceramic_house_incense_16bit;
},
function(){
const flint_nodule_split_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const CX = ["#8c806c", "#b4a890", "#d8ceb8", "#f0e9d8", "#fffaf0"];
    const FL = ["#1c1a2c", "#2e2c42", "#464458", "#646478", "#9094a8"];
    part(() => {
      poly([[5, 34], [9, 22], [19, 17], [29, 21], [32, 31], [30, 47], [21, 55], [10, 51], [5, 43]], CX);
      for (const [x, y] of [[12, 28], [18, 23], [9, 40], [15, 46], [22, 34], [20, 50], [25, 27], [13, 35]]) { rect(x, y, 2, 1, "#8c806c"); rect(x, y - 1, 2, 1, "#fffaf0"); }
      ell(23, 43, 3, 2, "#a09078"); ell(13, 24, 2, 1.5, "#a09078");
    });
    part(() => {
      poly([[28, 26], [37, 10], [52, 12], [61, 24], [63, 43], [54, 57], [40, 61], [30, 50], [25, 39]], CX);
    });
    const face = [[31, 27], [38, 14], [50, 15], [58, 25], [60, 42], [52, 54], [41, 57], [33, 48], [29, 39]];
    part(() => {
      poly(face, FL);
      for (let y = 14; y <= 57; y++) for (let x = 29; x <= 60; x++) {
        const i = y * S + x;
        if (!g[i]) continue;
        const d = Math.hypot(x - 33, (y - 46) * 1.1);
        const m = d % 8;
        if (m < 1.1 && d > 6) g[i] = x + y < 80 ? "#787c92" : "#565669";
        else if (m < 2.3 && d > 6) g[i] = "#2a283c";
      }
      poly([[38, 16], [49, 17], [44, 22], [37, 24], [34, 27]], "#646478");
      seg(38, 17, 44, 17, "#c8ccdc");
      ell(33, 46, 3, 3, "#646478"); px(32, 45, "#e8ecf8");
    });
    path([[31, 27], [38, 14], [50, 15], [58, 25]], "#e8ecf8");
    path([[58, 25], [60, 42], [52, 54]], "#9094a8");
    const pts = face.concat([face[0]]);
    const s = f % 32 / 32 * 4;
    const k = Math.floor(s), u = s - k;
    const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u;
    star(Math.round(x), Math.round(y), f % 4 < 2 ? 3 : 2, "#c8d8ff");
    part(() => poly([[9, 62], [14, 55], [19, 62]], FL));
    part(() => poly([[21, 62], [26, 58], [31, 61], [27, 63]], FL));
    part(() => ell(57, 61, 4, 2.5, CX));
    seg(11, 60, 14, 56, "#c8ccdc"); seg(23, 60, 26, 59, "#9094a8");
    twinkle(f, 12, 14, 56, "#c8d8ff");
    twinkle(f, 36, 46, 30, "#c8d8ff");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return flint_nodule_split_16bit;
},
function(){
const sistrum_egypt_rattle_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const GD = ["#74440c", "#a86c10", "#e0a41c", "#ffd040", "#fff2a0"];
    const an = Math.sin(f * TAU / 24) * 0.17;
    const c = Math.cos(an), s = Math.sin(an);
    const P = (x, y) => [34 + (x - 34) * c - (y - 57) * s, 57 + (x - 34) * s + (y - 57) * c];
    const bar = (x0, y0, x1, y1, r0, r1, r) => { const a = P(x0, y0), b = P(x1, y1); cap(a[0], a[1], b[0], b[1], r0, r1, r); };
    const slide = Math.sin(f * TAU / 24 - 0.9) * 2.2;
    part(() => {
      let prev = [21, 36];
      for (let i = 0; i <= 16; i++) {
        const t = Math.PI + i / 16 * Math.PI;
        const x = 34 + Math.cos(t) * 13, y = 20 + Math.sin(t) * 13;
        bar(prev[0], prev[1], x, y, 2.3, 2.3, GD);
        prev = [x, y];
      }
      bar(prev[0], prev[1], 47, 36, 2.3, 2.3, GD);
    });
    [16, 24, 32].forEach((y, i) => {
      part(() => {
        bar(17, y + (i % 2), 51, y - (i % 2), 0.8, 0.8, ["#8a94b8", "#eef4ff"]);
        for (const x of [17, 51]) { const p = P(x, y + (x < 34 ? i % 2 : -(i % 2))); ell(p[0], p[1], 1.6, 1.6, GD); }
      });
      [28, 40].forEach((x) => {
        const p = P(x + slide * (i % 2 ? -1 : 1), y);
        part(() => { ell(p[0], p[1], 2.4, 3, GD, an + slide * 0.08); px(p[0] - 1, p[1] - 2, "#ffffff"); px(p[0], p[1], "#74440c"); });
      });
    });
    part(() => {
      bar(21, 37, 47, 37, 2.6, 2.6, GD);
      const a = P(25, 39), b = P(43, 39), d = P(37, 48), e = P(31, 48);
      poly([a, b, d, e], GD);
    });
    const h = P(34, 43);
    part(() => { ell(h[0], h[1], 4.4, 4.4, ["#8a5430", "#c08050", "#ecb47c"]); px(h[0] - 2, h[1], K); px(h[0] + 2, h[1], K); seg(h[0] - 1, h[1] + 2, h[0] + 1, h[1] + 2, "#8a3420"); });
    for (const x of [27, 41]) { const p = P(x, 42); part(() => ell(p[0], p[1], 2.2, 4, ["#142a6c", "#2448a8", "#4c7cdc"])); }
    part(() => {
      bar(34, 49, 34, 57, 3.4, 2.8, GD);
      for (const y of [50, 53, 56]) bar(31, y, 37, y, 0.7, 0.7, y === 53 ? "#2448a8" : "#c83028");
    });
    const q = P(34, 59);
    part(() => ell(q[0], q[1], 4.4, 2.4, GD));
    const t = P(34, 7);
    part(() => ell(t[0], t[1], 2.6, 2.6, ["#a81a24", "#e0342c", "#ff9878"]));
    const n = f % 12;
    if (n < 7) {
      const side = f % 24 < 12 ? 1 : -1, x = 34 + side * (22 + n * 0.6);
      for (const [dy, l] of [[14, 3], [23, 5], [32, 3]]) for (let i = 0; i < l; i++) glint(x + side * Math.round(Math.sin(i / l * Math.PI)), dy + i, "#ffe66d");
    }
    twinkle(f, 4, 19, 10);
    twinkle(f, 28, 50, 14);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return sistrum_egypt_rattle_16bit;
},
function(){
const park_dog_waste_station_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const GR = ["#0e3428", "#184c38", "#22684a", "#34885c", "#66b47c"];
    const BL = ["#1c4c9c", "#2c74d0", "#52a4f0", "#a8dcff"];
    const a = f * TAU / 24;
    part(() => { ell(31, 59, 18, 3, ["#5c5468", "#827c8c", "#aca8b0"]); });
    part(() => { cap(31, 9, 31, 57, 3, 3, GR); });
    part(() => { ell(31, 7, 4, 3, GR); });
    part(() => {
      poly([[17, 12], [20, 9], [43, 9], [46, 12], [46, 32], [17, 32]], GR);
      seg(20, 10, 43, 10, "#66b47c"); seg(18, 13, 18, 30, "#66b47c");
    });
    part(() => { ell(29, 19, 8, 7.5, ["#c8bc9c", "#ece4c8", "#fffcec"]); });
    ell(29, 22, 4, 3, "#22684a");
    for (const [x, y] of [[23, 18], [26, 15], [31, 15], [35, 18]]) ell(x, y, 1.6, 1.9, "#22684a");
    part(() => { rect(22, 28, 20, 3, "#0e3428"); });
    part(() => {
      const p = [], q = [];
      for (let i = 0; i <= 8; i++) {
        const x = 39 + i * 2.6, w = Math.sin(a - i * 0.75) * i * 0.45;
        const y = 29 + i * 0.9 + w;
        p.push([x, y]); q.unshift([x - i * 0.3, y + 6 - Math.abs(i - 4) * 0.3]);
      }
      poly(p.concat(q), BL);
      for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1] + 1, p[i][0], p[i][1] + 1, "#a8dcff");
      seg(p[2][0], p[2][1] + 3, p[7][0], p[7][1] + 3, "#2c74d0");
    }, "#142858");
    part(() => { rect(36, 27, 6, 4, "#34885c"); rect(36, 27, 6, 1, "#66b47c"); });
    part(() => {
      poly([[18, 40], [44, 40], [42, 56], [20, 56]], GR);
      for (let x = 24; x <= 38; x += 5) { seg(x, 45, x, 53, "#0e3428"); seg(x + 1, 45, x + 1, 53, "#66b47c"); }
    });
    part(() => { poly([[17, 36], [21, 34], [41, 34], [45, 36], [45, 41], [17, 41]], GR); seg(21, 35, 41, 35, "#66b47c"); rect(27, 37, 8, 2, "#0e3428"); });
    for (const x of [20, 42]) { px(x, 30, "#d8e0f4"); px(x, 11, "#d8e0f4"); }
    for (const [x, s] of [[12, 1], [17, -1], [47, 1], [52, -1]]) {
      const w = Math.round(Math.sin(a + x) * 1);
      part(() => { poly([[x - 2, 61], [x - 3 * s + w, 54], [x, 58], [x + 2 * s + w, 53], [x + 2, 61]], ["#2c7c34", "#50ac44", "#98dc5c"]); });
    }
    part(() => { ell(51, 54, 2.2, 2.2, "#ff8fa8"); px(51, 54, "#ffe45c"); });
    twinkle(f, 20, 40, 14);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return park_dog_waste_station_16bit;
},
function(){
const hot_spring_mud_pot_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};
  const TAU = Math.PI * 2;

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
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
      if (ex * ex + ey * ey > w * w + 0.3) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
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
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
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
  function scene(f) {
    const RK = ["#48181c", "#70281e", "#984024", "#bc6030", "#e09050"];
    const MD = ["#76707c", "#9c96a0", "#bcb8bc", "#d8d6d4", "#f4f2ec"];
    part(() => { ell(34, 45, 28, 16, RK); });
    for (const [x, y, rx, ry] of [[11, 40, 6, 5], [17, 33, 7, 5], [29, 29, 8, 4.5], [43, 30, 8, 5], [54, 36, 7, 5.5], [57, 45, 5, 5]]) part(() => ell(x, y, rx, ry, RK));
    part(() => { ell(34, 44, 23, 11.5, MD); ell(34, 45, 21, 10, ["#8c8690", "#9c96a0", "#bcb8bc", "#d8d6d4"]); }, "#48181c");
    const ph = f % 24;
    for (let k = 0; k < 2; k++) {
      const r = ((f + k * 24) % 48) / 48;
      const rx = 8 + r * 12;
      for (let i = 0; i < 40; i++) {
        const t = i / 40 * TAU;
        if (i % 8 < 6) px(34 + Math.cos(t) * rx, 45 + Math.sin(t) * rx * 0.46, Math.sin(t) > 0 ? "#f4f2ec" : "#76707c");
      }
    }
    if (ph < 16) {
      const t = ph / 15;
      const rx = 4 + t * 9, ry = 2 + t * 10;
      part(() => {
        ell(34, 45 - ry * 0.55, rx, ry, MD);
        ell(34, 46, rx, 2.5, MD);
        ell(34 - rx * 0.4, 45 - ry, rx * 0.22, ry * 0.18, "#ffffff");
      }, "#5c5664");
    } else {
      const t = (ph - 16) / 8;
      part(() => { ell(34, 45, 11 + t * 3, 4 + t, MD); ell(34, 45, 7 + t * 4, 2.5 + t, "#76707c"); }, "#5c5664");
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + i / 8 * Math.PI;
        const x = 34 + Math.cos(a) * (9 + t * 14), y = 40 + Math.sin(a) * (7 + t * 12) + t * t * 14;
        part(() => ell(x, y, 2.2 - t, 2.4 - t, MD), "#5c5664");
      }
    }
    for (const [x, y, o] of [[19, 46, 4], [49, 43, 14], [43, 52, 20], [25, 40, 10]]) {
      const t = (f + o) % 16;
      if (t < 11) part(() => { ell(x, y - t * 0.15, 1 + t * 0.25, 0.8 + t * 0.2, MD); px(x - 1, y - 1 - t * 0.25, "#ffffff"); }, "#76707c");
      else { glint(x - 3, y - 1, "#f4f2ec"); glint(x + 3, y - 1, "#f4f2ec"); glint(x, y - 3, "#f4f2ec"); }
    }
    for (const [x, y, rx, ry] of [[13, 52, 7, 5], [24, 59, 8, 4], [38, 60, 9, 3.5], [51, 56, 8, 4.5]]) part(() => ell(x, y, rx, ry, RK));
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 8) % 48 / 48;
      const x = [16, 46, 30, 52, 22, 38][k] + Math.sin(t * TAU + k) * 3, y = 27 - t * 19;
      const r = 1.2 + Math.sin(t * Math.PI) * 2.6;
      part(() => ell(x, y, r, r * 0.75, ["#c4c4e0", "#e8e8fa", "#ffffff"]), t > 0.7 ? null : "#7c709c");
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
return hot_spring_mud_pot_16bit;
}
]);
