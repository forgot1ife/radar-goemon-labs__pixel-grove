window.pixelBatch("8131-16bit",[
function(){
const floating_sauna_raft_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const LOG = ["#4a2418", "#7a3e22", "#a85c2c", "#cc8240", "#e8ac64"];
  const PLANK = ["#8c4c28", "#b06a34", "#d08c48", "#eab066"];
  function scene(f, t) {
    const bob = Math.round(1.6 * Math.sin(t * 2));
    off(0, bob, () => {
      part(() => { rect(36, 14, 6, 14, "#34283c"); rect(36, 14, 2, 14, "#5c4c68"); rect(34, 12, 10, 3, "#463850"); rect(34, 12, 10, 1, "#8c7c9c"); });
      part(() => {
        rect(11, 29, 33, 20, PLANK[1]);
        for (let y = 29; y < 49; y += 4) { rect(11, y, 33, 1, PLANK[3]); rect(11, y + 1, 33, 2, PLANK[2]); }
        rect(11, 29, 2, 20, PLANK[0]); rect(42, 29, 2, 20, PLANK[0]);
      });
      part(() => poly([[7, 31], [27, 17], [48, 31], [45, 33], [27, 22], [10, 33]], ["#22403c", "#2f5c50", "#457c64", "#66a078"]));
      part(() => poly([[27, 22], [44, 32], [11, 32]], PLANK));
      part(() => { ell(27, 28, 2.6, 2.6, "#ffd45c"); px(26, 27, "#fff4b8"); });
      part(() => {
        rect(15, 35, 11, 9, "#ffc43c"); rect(15, 35, 11, 3, "#ffe484"); rect(20, 35, 1, 9, "#7a3e22"); rect(15, 39, 11, 1, "#7a3e22");
        if (f % 24 > 4) px(17, 37, W);
      });
      rect(14, 44, 13, 2, PLANK[3]);
      part(() => { rect(31, 35, 9, 14, "#6c3820"); rect(31, 35, 9, 1, "#a86434"); rect(34, 36, 1, 13, "#4a2414"); ell(37, 42, 1.2, 1.2, "#f0c850"); });
      part(() => poly([[6, 49], [59, 49], [62, 53], [6, 53]], PLANK));
      for (let x = 14; x < 58; x += 7) seg(x, 49, x + 1, 52, PLANK[0]);
      part(() => { for (const x of [46, 58]) { rect(x, 40, 2, 10, PLANK[2]); px(x, 40, PLANK[3]); } rect(46, 42, 14, 2, PLANK[3]); });
      part(() => { poly([[49, 45], [55, 45], [54, 51], [50, 51]], ["#6c3c28", "#a46c3c", "#cc9c5c"]); rect(49, 47, 7, 1, "#54546c"); ell(52, 45, 3, 1.3, "#8cd4ec"); });
      for (let i = 0; i < 6; i++) part(() => {
        const x = 10 + i * 9.5;
        ell(x, 56, 4.6, 4.2, LOG); ell(x, 56, 2.6, 2.4, "#e4b474"); ell(x, 56, 1.2, 1.1, "#a86c38"); px(x, 56, "#e4b474");
      });
    });
    puffs(39, 11 + bob, 4, f, 0, 14);
    for (let x = 5; x <= 62; x++) {
      const w = Math.round(Math.sin(x * 0.42 - t * 3));
      const top = 58 + w;
      const edge = Math.min(x - 5, 62 - x);
      for (let y = top; y <= 62 - (edge < 4 ? 2 - (edge >> 1) : 0); y++) {
        px(x, y, y === top ? "#c4f0ff" : y === top + 1 ? "#5cb4e4" : y < 61 ? "#2c7cc0" : "#1c549c");
      }
      if ((x + Math.floor(f / 2)) % 12 < 3) px(x, 61, "#7cccf0");
    }
    twinkle(f, 14, 56, 57, "#8cd4ec");
    twinkle(f, 36, 14, 59, "#8cd4ec");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return floating_sauna_raft_16bit;
},
function(){
const medical_vial_crimper_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const STEEL = ["#4c5474", "#7884a4", "#a8b4d0", "#dce4f4", "#ffffff"];
  const BLUE = ["#14307c", "#1e50b4", "#2c78dc", "#54a8f4", "#a4dcff"];
  function scene(f, t) {
    const c = f < 12 ? ease(f / 12) : f < 28 ? 1 : f < 40 ? 1 - ease((f - 28) / 12) : 0;
    const o = (1 - c) * 4;
    const V = 19;
    part(() => {
      rect(V - 6, 34, 13, 6, "#bcdcf0");
      poly([[V - 6, 36], [V - 11, 41], [V - 11, 60], [V - 8, 62], [V + 9, 62], [V + 12, 60], [V + 12, 41], [V + 7, 36]], "#c8e6f8");
      rect(V - 10, 47, 22, 14, "#58c8d0"); rect(V - 10, 47, 22, 1, "#c4fcf8"); rect(V + 8, 48, 4, 13, "#3498b0");
      rect(V - 9, 40, 2, 21, W); rect(V - 6, 41, 1, 5, W);
    }, "#24486c");
    part(() => { rect(V - 11, 50, 18, 8, "#fbf4e4"); rect(V - 11, 50, 18, 1, "#e0503c"); rect(V - 3, 52, 2, 5, "#e0503c"); rect(V - 5, 54, 6, 1, "#e0503c"); rect(V + 3, 53, 3, 1, "#a09898"); rect(V + 3, 55, 2, 1, "#a09898"); });
    part(() => {
      const d = c > 0.8 ? 1 : 0;
      rect(V - 8, 23 + d, 17, 9 - d, STEEL[2]); rect(V - 8, 23 + d, 17, 2, STEEL[4]); rect(V - 6, 25 + d, 3, 7 - d, STEEL[3]); rect(V + 5, 25 + d, 4, 7 - d, STEEL[1]);
      rect(V - 8, 31, 17, 2, c > 0.8 ? STEEL[3] : STEEL[1]);
      if (c > 0.8) for (let x = V - 7; x < V + 9; x += 2) px(x, 32, STEEL[0]);
      ell(V, 22 + d, 5, 1.6, "#3c6cd4");
    });
    const P = [40, 27];
    const up = [V + 2, 19 - o], dn = [V + 2, 36 + o];
    const hu = [61, 14 - o * 1.6], hd = [61, 41 + o * 1.6];
    part(() => {
      cap(...up, 31, 19 - o, 3, 2.8, STEEL); cap(31, 19 - o, ...P, 2.8, 3, STEEL);
      cap(V + 2, 19 - o, V - 7, 20 - o, 3, 1.6, STEEL); cap(V - 7, 20 - o, V - 9, 24 - o, 1.6, 1.2, STEEL);
      cap(...P, 48, 32 + o * 0.7, 3, 2.4, STEEL);
    });
    part(() => {
      cap(...dn, 31, 35 + o, 3, 2.8, STEEL); cap(31, 35 + o, ...P, 2.8, 3, STEEL);
      cap(V + 2, 36 + o, V - 7, 35 + o, 2.4, 1.6, STEEL); cap(V - 7, 35 + o, V - 9, 32 + o, 1.6, 1.2, STEEL);
      cap(...P, 48, 22 - o * 0.7, 3, 2.4, STEEL);
    });
    part(() => cap(48, 22 - o * 0.7, ...hu, 2.8, 3.4, BLUE));
    part(() => cap(48, 32 + o * 0.7, ...hd, 2.8, 3.4, BLUE));
    for (const [y0, y1] of [[22 - o * 0.7, hu[1]], [32 + o * 0.7, hd[1]]]) for (let k = 0; k < 3; k++) {
      const x = 51 + k * 3, y = y0 + (y1 - y0) * (x - 48) / 13;
      seg(x, y - 1, x, y + 2, BLUE[1]);
    }
    part(() => { ell(...P, 3.6, 3.6, STEEL); rect(P[0] - 1, P[1], 3, 1, STEEL[0]); px(P[0], P[1] - 1, STEEL[0]); px(P[0], P[1] + 1, STEEL[0]); });
    twinkle(f, 13, V - 7, 25, BLUE[4]);
    twinkle(f, 17, V + 7, 31, BLUE[4]);
    if (f >= 12 && f < 18) for (const s of [-1, 1]) { glint(V + s * 11, 28, "#ffe66d"); glint(V + s * 13, 27 - (f - 12) / 3, "#ffe66d"); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return medical_vial_crimper_16bit;
},
function(){
const baseball_bat_weight_ring_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const ASH = ["#8a4c20", "#b8742c", "#dca048", "#f4c870", "#ffe8a8"];
  const IRON = ["#6c0c20", "#a4141c", "#dc2a28", "#ff5c44", "#ffac90"];
  function scene(f, t) {
    const a = -0.82 + 0.13 * Math.sin(t * 2);
    const O = [13, 54];
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const P = (r, s) => [O[0] + ux * r + nx * (s || 0), O[1] + uy * r + ny * (s || 0)];
    part(() => {
      cap(...P(2), ...P(22), 2.5, 2.7, ASH);
      cap(...P(22), ...P(36), 2.7, 6.2, ASH);
      cap(...P(36), ...P(52), 6.2, 6.4, ASH);
      seg(...P(25, 1), ...P(43, 3), ASH[1]); seg(...P(30, -1), ...P(50, -1), ASH[3]); seg(...P(40, -3), ...P(51, -3), ASH[4]);
      ell(...P(49, 2.5), 2.6, 1.4, "#c48434", a);
    });
    part(() => {
      for (let k = 4; k < 19; k += 1) cap(...P(k, -2.6), ...P(k, 2.6), 0.6, 0.6, k % 4 < 2 ? "#34283c" : "#5c4c6c");
    });
    part(() => ell(...P(1), 2.6, 4.4, ASH, a));
    part(() => {
      area(2, 2, 65, 65, (x, y) => {
        const r = (x - O[0]) * ux + (y - O[1]) * uy - 36, s = (x - O[0]) * nx + (y - O[1]) * ny;
        const h = 11, w = 5.6;
        const rim = Math.max(0, Math.abs(s) - (h - 3));
        const half = w - rim * rim * 0.3;
        if (Math.abs(s) > h || Math.abs(r) > half) return null;
        let v = 2.4 - s / h * 1.9 + (r > half - 1.4 ? -1.2 : r < -half + 1.6 ? 1 : 0);
        return tone(IRON, Math.round(v));
      });
      seg(...P(33, -9), ...P(33, 9), IRON[1]); seg(...P(39.5, -9), ...P(39.5, 9), IRON[0]);
      for (const s of [-6, 0, 6]) { ell(...P(36.5, s), 1.4, 1.4, IRON[0]); px(...P(36.5, s), IRON[4]); }
    });
    const gl = ((f % 24) - 4) * 1.6 - 8;
    if (gl > -10 && gl < 9) { glint(...P(35, gl), W); glint(...P(34, gl), IRON[4]); glint(...P(35, gl + 1), IRON[4]); }
    const v = Math.cos(t * 2);
    if (Math.abs(v) > 0.55) {
      const side = v > 0 ? -1 : 1;
      for (const [r, gap] of [[50, 10], [42, 13], [30, 9]]) {
        for (let k = 0; k < 6; k++) glint(...P(r - k * 1.3, side * (gap + Math.sin(k * 0.5))), k < 2 ? "#ffffff" : "#a4b4e0");
      }
    }
    twinkle(f, 5, ...P(36, -8));
    twinkle(f, 29, ...P(50, -3));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return baseball_bat_weight_ring_16bit;
},
function(){
const victorian_spats_gaiters_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const FELT = ["#9a8468", "#c0aa86", "#dcc9a4", "#efe0bd", "#fff4d8"];
  const DARK = ["#1a101c", "#3a2a3c", "#5c4860"];
  function scene(f, t) {
    const sw = 1.8 * Math.sin(t * 2);
    function spat(dx, dy, ramp, main) {
      const s = y => dx + sw * Math.max(0, (44 - y) / 36);
      const p = q => q.map(([x, y]) => [x + s(y), y + dy]);
      part(() => {
        const q = p([[30, 50], [33, 60], [46, 60], [50, 52]]);
        for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 1.3, 1.3, "#8c5028");
        path(p([[34, 59], [45, 59]]), "#c4844c");
      }, "#2c140c");
      if (main) part(() => { const [[x, y]] = p([[40, 60]]); rect(x - 2, y - 2, 5, 4, "#f0c850"); rect(x - 1, y - 1, 3, 2, "#8c5c14"); px(x - 2, y - 2, "#fff4b0"); }, "#3c2004");
      part(() => {
        poly(p([[19, 8], [27, 10], [35, 7], [40, 9], [38, 22], [39, 34], [46, 41], [56, 46], [59, 52], [58, 56], [48, 55], [44, 49], [38, 46], [31, 49], [26, 56], [15, 56], [13, 51], [17, 44], [21, 33], [20, 20]]), ramp);
        path(p([[24, 14], [23, 26], [23, 34], [19, 46]]), ramp[1]);
        path(p([[37, 36], [44, 43], [53, 48]]), ramp[4]);
        path(p([[17, 53], [26, 53], [31, 46], [38, 43], [44, 46], [49, 52], [56, 53]]), ramp[1]);
        for (let k = 0; k < 9; k++) px(19 + k * 1.6 + s(12), 12 + (k % 3 === 0 ? 1 : 0) + dy, ramp[1]);
        for (let k = 0; k < 7; k++) px(18 + k * 3 + s(52), 54 - (k % 2) + dy, ramp[0]);
      });
      part(() => poly(p([[18, 7], [27, 9], [36, 6], [41, 8], [40, 12], [34, 11], [27, 13], [19, 11]]), [ramp[1], ramp[3], ramp[4]]), ramp[0]);
      if (!main) return;
      part(() => { path(p([[32, 12], [31, 22], [32, 33], [37, 41], [44, 46]]), ramp[0]); path(p([[33, 12], [32, 22], [33, 33], [38, 40], [45, 45]]), ramp[4]); }, null);
      [[35, 18], [35, 26], [36, 34], [41, 40]].forEach(([x, y], i) => {
        const bx = x + s(y), by = y + dy;
        part(() => { ell(bx, by, 2.6, 2.6, DARK); px(bx - 1, by - 1, "#b8a4c4"); });
        seg(bx - 6, by, bx - 4, by, ramp[1]);
        const u = (f - i * 6 + 48) % 24;
        if (u < 6) star(bx - 1, by - 1, [0, 1, 2, 2, 1, 0][u], "#d8c8f8");
      });
    }
    spat(-5, -2, ["#705c4c", "#8c7660", "#a89074", "#c0a98a", "#d4bea0"], false);
    spat(3, 1, FELT, true);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return victorian_spats_gaiters_16bit;
},
function(){
const nordic_glogg_mug_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const CUP = ["#8c9ac0", "#b8c6e0", "#dce6f6", "#f4f8ff", "#ffffff"];
  const WINE = ["#3a0828", "#5c0c3a", "#84144c", "#ac2860"];
  function flake(x, y, c) {
    for (let k = -3; k <= 3; k++) { px(x + k, y, c); px(x, y + k, c); }
    for (const k of [-2, -1, 1, 2]) { px(x + k, y + k, c); px(x + k, y - k, c); }
    for (const s of [-1, 1]) { px(x + s, y + s * 4, c); px(x - s, y + s * 4, c); px(x + s * 4, y + s, c); px(x + s * 4, y - s, c); }
    px(x, y, "#dcf4ff");
  }
  function scene(f, t) {
    part(() => {
      area(42, 33, 62, 55, (x, y) => {
        const d = Math.hypot((x - 47) / 13, (y - 44) / 10);
        if (d > 1 || d < 0.6 || x < 46) return null;
        return d > 0.88 ? CUP[1] : y < 42 ? CUP[4] : CUP[2];
      });
    });
    part(() => {
      area(9, 29, 51, 63, (x, y) => {
        const u = (x - 30) / 20;
        if (Math.abs(u) > 1) return null;
        const bottom = 56 + 6 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 4)));
        if (y > bottom || y < 30) return null;
        return CUP[u < -0.82 ? 2 : u < -0.6 ? 4 : u < 0.25 ? 3 : u < 0.6 ? 2 : u < 0.85 ? 1 : 0];
      });
      for (let x = 11; x <= 49; x++) {
        const d = Math.round(4 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 30) / 20, 2))));
        px(x, 36 + d, "#2c5cac"); px(x, 55 + d, "#2c5cac"); if (x % 3 === 0) px(x, 57 + d, "#5c94d8");
      }
      flake(30, 49, "#3470c4");
      flake(17, 47, "#5c94d8");
      flake(43, 47, "#2c5cac");
    });
    part(() => { ell(30, 30, 20, 7, CUP[3]); });
    part(() => {
      ell(30, 30, 17, 5, WINE[1]);
      area(14, 26, 46, 35, (x, y) => {
        const d = Math.hypot((x - 30) / 16, (y - 30) / 4.4);
        if (d > 1) return null;
        if (y < 28) return WINE[0];
        return Math.abs(Math.sin(d * 9 - t * 3)) < 0.25 && y > 29 ? WINE[3] : y > 31 ? WINE[2] : WINE[1];
      });
    }, "#6478a8");
    part(() => { cap(41, 30, 52, 14, 2.2, 2.2, ["#5c2810", "#8c4418", "#bc6c2c", "#e0964c"]); ell(52, 14, 2, 2, "#d0884c"); px(52, 14, "#6c3418"); seg(42, 28, 51, 15, "#6c3010"); });
    [[20, 30, 0.5, 0], [30, 32, -0.35, 2.1], [38, 29, 0.15, 4.2]].forEach(([x, y, a, ph]) => {
      const dx = Math.round(1.4 * Math.sin(t + ph)), dy = Math.round(Math.sin(t * 2 + ph) * 0.9);
      part(() => { ell(x + dx, y + dy, 3.6, 2, ["#c89c64", "#e8c890", "#fce8c0", "#fff8e4"], a + 0.2 * Math.sin(t * 2 + ph)); px(x + dx + 1, y + dy, "#c89c64"); }, "#5a1838");
      seg(x + dx - 3, y + dy + 2, x + dx + 3, y + dy + 2, WINE[3]);
    });
    for (const [x, y] of [[25, 28], [34, 28], [15, 31]]) part(() => { ell(x, y + Math.round(Math.sin(t * 2 + x) * 0.6), 1.7, 1.4, "#3c1024"); px(x, y - 1, "#c4607c"); }, "#2a0418");
    wisp(19, 22, 13, f, 0);
    wisp(29, 21, 15, f, 2);
    wisp(38, 22, 12, f, 4);
    twinkle(f, 12, 16, 40, "#8cd4ec");
    twinkle(f, 36, 44, 58, "#8cd4ec");
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nordic_glogg_mug_16bit;
},
function(){
const wooden_marble_xylophone_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const WOOD = ["#6c3818", "#9c5c28", "#c88840", "#e8b464", "#fcd890"];
  const BARS = [["#8c1430", "#e0303c", "#ff8478"], ["#a8480c", "#f47c1c", "#ffb864"], ["#a8780c", "#f8c020", "#ffe878"], ["#1c7034", "#38ac44", "#8ce470"], ["#0c6c84", "#20a8c4", "#80e4ec"], ["#1c3c98", "#3468dc", "#80acff"], ["#4c2090", "#8444cc", "#c490f8"]];
  const BX = i => 9 + i * 7.5, BY = i => 19 + i * 5.7;
  function marble(x, y) {
    part(() => { ell(x, y, 3.8, 3.8, ["#700c18", "#b01820", "#e8382c", "#ff6c48", "#ffa080"]); px(x - 1, y - 2, W); px(x - 2, y - 1, "#ffd0b8"); });
  }
  function note(x, y, c) {
    part(() => { ell(x, y, 1.8, 1.4, c); rect(x + 1, y - 6, 1, 6, c); rect(x + 2, y - 6, 2, 2, c); px(x + 3, y - 4, c); });
  }
  function scene(f, t) {
    part(() => poly([[5, 25], [61, 56], [61, 62], [55, 62], [52, 59], [15, 59], [12, 62], [5, 62]], WOOD));
    part(() => poly([[11, 36], [43, 54], [11, 54]], [WOOD[0], WOOD[1]]));
    for (let k = 0; k < 3; k++) seg(12, 41 + k * 5, 24 + k * 7, 41 + k * 5, WOOD[0]);
    part(() => cap(5, 23, 60, 54, 1.4, 1.4, WOOD));
    const i = Math.floor(f / 6), u = (f % 6) / 6;
    for (let k = 0; k < 7; k++) {
      const age = (f - k * 6 + 48) % 48, hit = age < 5;
      const y = BY(k) + (age < 2 ? 1 : 0), x = BX(k), r = BARS[k];
      part(() => {
        rect(x - 4, y, 9, 5, r[1]); rect(x - 4, y, 9, 1, r[2]); rect(x - 4, y + 4, 9, 1, r[0]); rect(x + 4, y + 1, 1, 4, r[0]);
        px(x - 2, y + 2, "#e8ecf8"); px(x + 2, y + 2, "#e8ecf8");
        if (hit) { rect(x - 3, y + 1, 7, 1, W); }
      });
      if (age >= 1 && age < 13) {
        const ny = y - 8 - age * 0.8 - 4 * Math.sin(age / 4);
        if (ny > 9) off(Math.sin(age * 0.6) * 1.5, 0, () => note(Math.min(57, x + 4), ny, r[1]));
        else note(Math.min(57, x + 7), 9 + (12 - age) * 0.3, r[1]);
      }
    }
    let mx, my;
    if (f < 36) {
      mx = BX(i) + 7.5 * u; my = BY(i) - 4 + 5.7 * u - 7 * 4 * u * (1 - u);
    } else if (f < 42) {
      const v = (f - 36) / 6;
      mx = BX(6) + 3 * v; my = BY(6) - 4 - 11 * 4 * v * (1 - v) + 4 * v;
    } else {
      const v = (f - 42) / 6;
      mx = BX(0); my = BY(0) - 4 - 8 * (1 - v * v);
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + f * 0.3; if (f < 46) glint(BX(6) + 1 + Math.cos(a) * (f - 41) * 1.3, BY(6) + 2 + Math.sin(a) * (f - 41), "#ffe66d"); }
    }
    marble(Math.round(mx), Math.round(my));
    twinkle(f, 20, 10, 57, WOOD[4]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return wooden_marble_xylophone_16bit;
},
function(){
const kimekomi_brocade_ball_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const CLOTH = [
    ["#5c0a20", "#8c1028", "#c01c30", "#e4384a", "#ff7468"],
    ["#7c4c0c", "#a87414", "#d8a424", "#f8cc44", "#fff090"],
    ["#10144c", "#18246c", "#243c9c", "#345cc8", "#6c94f0"]
  ];
  const GOLD = ["#8c5810", "#c89020", "#f4c43c", "#ffe478", "#fffbd0"];
  function scene(f, t) {
    const cx = 34, cy = 30, R = 21;
    const rot = f / 48 * Math.PI;
    const sw = Math.sin(t * 2) * 2.6;
    part(() => { area(29, 3, 39, 11, (x, y) => { const d = Math.hypot(x - 34, (y - 8) * 1.2); return d < 4.5 && d > 2.2 ? (x < 34 ? "#f0405c" : "#a81430") : null; }); });
    part(() => {
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
        const nx = (x - cx) / R, ny = (y - cy) / R, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        const yy = ny * 0.92 - nz * 0.39, zz = nz * 0.92 + ny * 0.39;
        const lon = Math.atan2(nx, zz) + rot, lat = Math.asin(Math.max(-1, Math.min(1, yy)));
        const step = Math.PI / 3, n = Math.floor(lon / step), m = lon - n * step - step / 2;
        const k = ((n % 3) + 3) % 3;
        const edge = (step / 2 - Math.abs(m)) * Math.cos(lat);
        const belt = Math.abs(lat - 0.04 - Math.abs(m) * 0.55 + 0.25);
        const l = -0.5 * nx - 0.55 * ny + 0.68 * nz;
        const lv = Math.max(0, Math.min(3, Math.floor((l + 0.3) / 1.3 * 4)));
        let c = CLOTH[k][lv];
        const u = m * Math.cos(lat);
        const petal = q => { const a = Math.hypot(u, (lat - q) * 0.9), th = Math.atan2(lat - q, u); return a < 0.06 ? 2 : a < 0.13 + 0.07 * Math.abs(Math.cos(th * 2.5)) ? 1 : 0; };
        const p = petal(-0.5) || petal(0.52);
        if (p) c = k === 1 ? (p === 2 ? "#ffffff" : CLOTH[0][lv + 1]) : p === 2 ? CLOTH[0][lv] : GOLD[lv + (k === 0 ? 1 : 0)];
        else if ((Math.floor((u + lat) * 9) % 4 === 0 && Math.floor((u - lat) * 9) % 2 === 0)) c = CLOTH[k][lv + 1];
        if (belt < 0.075) c = GOLD[lv];
        else if (belt < 0.11) c = "#4a1c14";
        if (edge < 0.035) c = GOLD[lv + 1];
        else if (edge < 0.075) c = CLOTH[k][0];
        px(x, y, c);
      }
      px(24, 17, W); px(25, 17, W); px(24, 18, W); px(23, 19, W); px(27, 15, W);
    });
    part(() => { ell(34, 10, 4.4, 2.2, GOLD); });
    part(() => { ell(34 + sw * 0.2, 53, 3, 2.6, ["#a81430", "#e0304c", "#ff7c8c"]); });
    part(() => {
      for (let j = 0; j < 7; j++) {
        const d = sw * (0.35 + j / 7), w = 2 + j * 0.55;
        for (let i = -Math.floor(w); i <= w; i++) {
          if (j === 6 && (i + 20) % 3 === 0) continue;
          px(34 + d + i, 55 + j, i < -w + 1.5 ? GOLD[3] : (i + 20) % 2 ? GOLD[2] : GOLD[1]);
        }
      }
      rect(32 + sw * 0.4, 56, 5, 1, "#c01c30");
    });
    twinkle(f, 3, 18, 22);
    twinkle(f, 19, 48, 40);
    twinkle(f, 34, 44, 14);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kimekomi_brocade_ball_16bit;
},
function(){
const raw_opalized_wood_slice_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const BARK = ["#24120e", "#42241a", "#623a26", "#845436"];
  const OPAL = [
    ["#0c5c58", "#148c7c", "#24bc9c", "#64e8c4", "#c8fff0"],
    ["#8c2c6c", "#c4488c", "#f070a8", "#ffa4c4", "#ffe0ec"],
    ["#243c8c", "#3064c4", "#4c98ec", "#88ccff", "#dcf4ff"]
  ];
  const wob = a => 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9) + 0.02 * Math.sin(a * 17);
  const cx = 34, cy = 31;
  const q = (x, y, dy) => {
    const u = (x - cx) / 28, v = (y - cy - dy) / 22;
    return Math.hypot(u, v) / wob(Math.atan2(v, u));
  };
  const sides = [], face = [];
  for (let y = 6; y < 64; y++) for (let x = 3; x < 65; x++) {
    for (let d = 0; d <= 8; d++) if (q(x, y, d) <= 1) {
      const n = (x * 7 + Math.floor(Math.sin(x * 1.9) * 3 + y * 0.35)) % 6;
      sides.push([x, y, BARK[x < 14 ? 3 - (n === 0 ? 2 : 0) : x > 52 ? (n < 2 ? 0 : 1) : n === 0 ? 0 : n === 3 ? 3 : 2]]);
      break;
    }
    const e = q(x, y, 0);
    if (e > 1) continue;
    const u = (x - cx - 3) / 28, v = (y - cy + 1) / 22, r = Math.hypot(u, v), a = Math.atan2(v, u);
    const ring = r * 5.6 + Math.sin(a * 3 + 1) * 0.22 + Math.sin(a * 7) * 0.1;
    let fixed = null;
    if (ring % 1 < 0.2 && r > 0.1) fixed = "#4c2c34";
    else if (ring % 1 < 0.34 && r > 0.1) fixed = "#e8d4a8";
    if (e > 0.9) fixed = e > 0.95 ? BARK[1] : BARK[3];
    if (r < 0.09) fixed = "#4c2c30";
    const hue = Math.sin(a * 2 + Math.floor(ring) * 1.9) + Math.sin(a * 3 - Math.floor(ring) * 0.7) * 0.6;
    const k = hue > 0.45 ? 1 : hue < -0.55 ? 2 : 0;
    face.push([x, y, fixed, k, a * 2 + Math.floor(ring) * 1.3, (x * 13 + y * 29) % 37]);
  }
  function scene(f, t) {
    part(() => { for (const p of sides) px(p[0], p[1], p[2]); });
    part(() => {
      for (const [x, y, fixed, k, ph, n] of face) {
        if (fixed) { px(x, y, fixed); continue; }
        const sh = Math.sin(t * 2 - ph - (x + y) * 0.09);
        let i = sh > 0.85 ? 3 : sh > 0.1 ? 2 : sh > -0.6 ? 1 : 0;
        if (n === 0) i = sh > 0 ? 4 : 2;
        px(x, y, OPAL[k][i]);
      }
      path([[37, 30], [43, 34], [46, 34], [52, 39], [56, 40]], "#3c1c24");
      path([[37, 31], [43, 35], [46, 35], [52, 40]], "#f4e4c4");
      path([[35, 28], [31, 22], [31, 19], [28, 15]], "#3c1c24");
    });
    twinkle(f, 0, 21, 22, OPAL[0][3]);
    twinkle(f, 12, 47, 24, OPAL[1][3]);
    twinkle(f, 24, 26, 41, "#ffe488");
    twinkle(f, 36, 44, 45, OPAL[2][3]);
    twinkle(f, 42, 34, 14, OPAL[0][3]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return raw_opalized_wood_slice_16bit;
},
function(){
const japanese_shoko_gong_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const LAC = ["#5c0c14", "#98141c", "#d02c24", "#f4542c", "#ff8c4c"];
  const GOLD = ["#8c5810", "#c89020", "#f4c43c", "#ffe478", "#fffbd0"];
  const BRZ = ["#24342c", "#3c5440", "#5c7450", "#88985c", "#c4c884", "#f0f0b4"];
  function scene(f, t) {
    const cx = 34, cy = 30;
    part(() => { rect(31, 49, 7, 9, LAC[2]); rect(31, 49, 2, 9, LAC[3]); rect(36, 49, 2, 9, LAC[0]); });
    part(() => poly([[18, 57], [50, 57], [56, 62], [12, 62]], [LAC[0], "#2c1018", LAC[1]]));
    rect(19, 57, 31, 1, GOLD[2]);
    part(() => poly([[25, 53], [34, 50], [43, 53], [41, 57], [27, 57]], GOLD));
    part(() => {
      area(6, 2, 62, 52, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        const top = Math.max(0, -Math.sin(a));
        const lick = Math.pow(1 - Math.abs((((a * 11 / (2 * Math.PI) + (dx < 0 ? -r : r) * 0.07) % 1) + 1) % 1 - 0.5) * 2, 1.4);
        const out = 19.4 + lick * (3.6 + 1.6 * Math.sin(f * Math.PI / 8 + a * 6)) + Math.pow(top, 8) * 3.6;
        if (r > out || r < 15) return null;
        if (r < 17) return GOLD[dy + dx < 0 ? 3 : 1];
        if (r > out - 1.6) return GOLD[dy < 0 ? 3 : 2];
        if (r > 18.5 && r < 21 && Math.sin(a * 11 - r) > 0.55) return "#3c0c18";
        return LAC[Math.max(0, Math.min(4, Math.floor(2.4 - (dx + dy) / 18 + (r - 19) * 0.35)))];
      });
    }, "#3a0810");
    part(() => { ell(cx, 6.5, 2.6, 2.6, GOLD); });
    const amp = f % 24 < 10 ? (f % 2 ? 1 : -1) : 0;
    for (const s of [-1, 1]) { path([[cx + s * 9, 17], [cx + s * 7 + amp, 22]], "#f43c34"); path([[cx + s * 10, 17], [cx + s * 8 + amp, 22]], "#98141c"); }
    off(amp, 0, () => {
      part(() => { ell(cx, cy, 11.5, 11.5, BRZ.slice(1)); });
      area(cx - 11, cy - 11, cx + 11, cy + 11, (x, y) => {
        const r = Math.hypot(x - cx, y - cy);
        if (r > 8 && r < 9.2) return x + y < cx + cy ? BRZ[0] : BRZ[4];
        if (r > 4.5 && r < 5.6) return x + y < cx + cy ? BRZ[4] : BRZ[0];
        return null;
      });
      part(() => { ell(cx, cy, 3.2, 3.2, BRZ.slice(1)); px(cx - 1, cy - 1, BRZ[5]); });
      for (const s of [-1, 1]) part(() => ell(cx + s * 7, cy - 8, 1.6, 1.6, GOLD));
    });
    for (let k = 0; k < 2; k++) {
      const age = (f - k * 7 + 48) % 24;
      if (age > 15) continue;
      const r = 12 + age * 0.95;
      for (let i = 0; i < 64; i++) {
        const a = i * Math.PI / 32;
        if (age > 9 && i % 2) continue;
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, age < 5 ? "#fffbd0" : age < 10 ? "#ffe478" : "#f4c43c");
      }
    }
    twinkle(f, 2, 29, 25);
    twinkle(f, 26, 40, 35);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return japanese_shoko_gong_16bit;
},
function(){
const tatami_curved_needle_16bit = (() => {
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
  function puffs(x, y, h, f, seed, drift) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.28 + k) * 1.5 + u * (drift || 0), cy = y - u * h;
      const r = 1.2 + 2.2 * Math.sin(u * Math.PI);
      part(() => ell(cx, cy, r, r * 0.85, ["#b9b4d0", "#dcdcee", "#f6f7ff", "#ffffff"]), "#7d7599");
    }
  }
  function wisp(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const sx = Math.round(x + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7);
      glint(sx - 1, y - k, "#968db3"); glint(sx + 1, y - k, "#d5d6ea"); glint(sx, y - k, "#ffffff");
      if (k < h - 4) glint(sx + 2, y - k, "#968db3");
    }
  }
  function eye(x, y, shut) {
    if (shut) { rect(x - 1, y + 2, 4, 1, K); return; }
    rect(x, y, 2, 4, K); rect(x - 1, y + 1, 4, 2, K);
    px(x, y + 1, W);
  }
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }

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

  const STEEL = ["#484c6c", "#7880a0", "#aab4cc", "#dce4f0", "#ffffff"];
  const HIDE = ["#3c1c10", "#643018", "#8c4a24", "#b46c34", "#d89454"];
  const IGUSA = ["#8c9038", "#b0b04c", "#ccc868", "#e4e08c"];
  function scene(f, t) {
    part(() => {
      poly([[11, 46], [54, 46], [61, 58], [5, 58]], IGUSA[2]);
      for (let y = 47; y < 58; y += 2) rect(5, y, 57, 1, IGUSA[1]);
      for (let y = 47; y < 58; y++) for (let x = 5; x < 61; x++) {
        const edge = 11 - (y - 46) * 0.5;
        if (x < edge) continue;
        if ((x + Math.floor(y / 2) * 3) % 9 === 0 && x < 55 + (y - 46)) px(x, y, IGUSA[0]);
      }
      for (let y = 46; y <= 58; y++) for (let x = Math.ceil(11 - (y - 46) * 0.5); x <= 54 + (y - 46) * 0.58; x++) px(x, y, y % 2 ? IGUSA[1] : (x + y * 2) % 9 === 0 ? IGUSA[0] : IGUSA[3]);
      poly([[9, 50], [57, 50], [60, 56], [6, 56]], ["#101c48", "#1c3070", "#2c48a0"]);
      for (let x = 9; x < 58; x += 5) { px(x, 53, "#e8c454"); px(x - 1, 52, "#8c7430"); px(x + 1, 54, "#8c7430"); }
    });
    part(() => poly([[5, 58], [61, 58], [61, 61], [5, 61]], [IGUSA[0], "#6c6c2c"]));
    const sweep = 0.22 * Math.sin(t * 2);
    const cx = 36, cy = 38, R = 27;
    const a0 = Math.PI * 1.0 + sweep, a1 = Math.PI * 1.66 + sweep;
    const P = a => [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
    const eyeA = a1 - 0.09;
    part(() => {
      const n = 40;
      for (let i = 0; i < n; i++) {
        const u = i / n, v = (i + 1) / n;
        cap(...P(a0 + (a1 - a0) * u), ...P(a0 + (a1 - a0) * v), 0.4 + Math.min(1, u * 1.7) * 2.3, 0.4 + Math.min(1, v * 1.7) * 2.3, STEEL[2]);
      }
      for (let i = 2; i <= 50; i++) {
        const a = a0 + (a1 - a0) * i / 52, w = Math.min(1, i / 30) * 1.4;
        px(cx + Math.cos(a) * (R + w), cy + Math.sin(a) * (R + w), STEEL[4]);
        px(cx + Math.cos(a) * (R - w), cy + Math.sin(a) * (R - w), STEEL[1]);
      }
      const g0 = a0 + (a1 - a0) * ((f % 24) / 24);
      for (let k = -2; k <= 2; k++) cap(...P(g0 + k * 0.025), ...P(g0 + k * 0.025), 1, 1, W);
      seg(...P(eyeA - 0.06), ...P(eyeA + 0.04), K);
    });
    const e = P(eyeA), sag = Math.sin(t * 2 - 1) * 2;
    path([e, [e[0] + 5, e[1] + 1], [e[0] + 8, e[1] + 6 + sag], [e[0] + 6, e[1] + 11 + sag], [e[0] + 9, e[1] + 15]], "#2c8c54");
    path([[e[0], e[1] + 1], [e[0] + 4, e[1] + 2], [e[0] + 7, e[1] + 7 + sag], [e[0] + 5, e[1] + 11 + sag], [e[0] + 8, e[1] + 16]], "#80d888");
    part(() => cap(21, 29, 45, 37, 2.6, 2.6, HIDE));
    part(() => {
      ell(33, 33, 11.5, 11, HIDE);
      for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15; px(33 + Math.cos(a) * 9, 33 + Math.sin(a) * 8.6, i % 2 ? HIDE[4] : HIDE[0]); }
    });
    part(() => {
      ell(33, 33, 5.6, 5.4, STEEL);
      for (const q of [[0, 0], [-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [2, -2], [-2, 2]]) { px(33 + q[0], 33 + q[1], STEEL[0]); px(33 + q[0] + 1, 33 + q[1] + 1, STEEL[4]); }
    }, "#3c1c10");
    twinkle(f, 6, ...P(a0 + 0.05), STEEL[3]);
    twinkle(f, 30, 30, 30, STEEL[3]);
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tatami_curved_needle_16bit;
}
]);
