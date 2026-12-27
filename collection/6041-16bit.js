window.pixelBatch("6041-16bit",[
function(){
const salt_flat_sunset_16bit = (() => {
  // 夕焼けの鏡面塩湖　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const sky = ["#35185a", "#5b2470", "#8f2f78", "#c9436a", "#f06a55", "#ff9a52", "#ffd074"];
    const sea = ["#24123f", "#431b58", "#6c2562", "#9e355a", "#c8554c", "#e07e48", "#f2b060"];
    const drift = Math.round(2 * Math.sin(t * Math.PI / 24));
    P(K, () => RR(7, 9, 58, 55, 6, (x, y) => {
      if (y < 36) return pick(sky, (y - 9) / 26, x, y, 0.9);
      const wob = (y + (t >> 2)) % 4 === 0 ? 2 : 0;
      return pick(sea, Math.max(0, (63 - y - wob) / 26), x, y, 0.9);
    }));
    D(16, 14, t % 24 < 12 ? "#ffffff" : "#c8a8e8"); D(55, 13, t % 24 < 12 ? "#c8a8e8" : "#ffffff"); D(29, 12, "#c8a8e8");
    const cloud = (x, y, w, c) => { R(x + drift, y, w, 2, c); R(x + drift + 3, y - 1, w - 7, 1, c); };
    cloud(13, 22, 17, "#e8607a"); cloud(42, 18, 16, "#b83c7c"); cloud(46, 28, 12, "#ffc078");
    cloud(13, 51, 17, "#a83c60"); cloud(42, 55, 16, "#6c2562"); cloud(46, 45, 12, "#e09058");
    E(36, 36, 9, 9, (x, y) => y < 36 ? (y < 30 ? "#fff6c8" : "#ffe490") : null);
    for (let y = 37; y < 50; y += 2) {
      const w = Math.max(1, 9 - (y - 37) * 0.6), x = 36 + Math.round(Math.sin(y * 1.3 + t * Math.PI / 8) * 1.6);
      L(x - w, y, x + w, y, 1, y < 43 ? "#ffd88a" : "#f4a860");
    }
    Q([7, 36, 13, 32, 18, 33, 23, 30, 30, 36], "#fbf2ff"); Q([44, 36, 51, 33, 56, 34, 60, 29, 65, 36], "#fbf2ff");
    Q([20, 34, 23, 30, 30, 36, 24, 36], "#d8b4e0"); Q([57, 33, 60, 29, 65, 36, 61, 36], "#d8b4e0");
    Q([8, 37, 13, 40, 18, 39, 23, 42, 30, 37], "#a878b0"); Q([44, 37, 51, 40, 56, 39, 60, 43, 64, 37], "#a878b0");
    R(8, 36, 56, 1, "#fff6e0");
    for (let i = 0; i < 9; i++) {
      const y = 40 + (i * 11) % 21, x = 10 + (i * 19 + t) % 48, w = (t + i * 7) % 24 < 16 ? 4 : 2;
      R(x, y, w, 1, i % 2 ? "#ffd8b0" : "#d890c8");
    }
    Q([9, 58, 17, 56, 27, 59, 24, 62, 11, 62], "#d8c0e4"); L(12, 59, 20, 60, 1, "#fbf2ff"); L(18, 57, 20, 60, 1, "#fbf2ff");
    if ((t % 16) < 8) { D(22, 33, "#ffffff"); D(59, 33, "#ffffff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_flat_sunset_16bit;
},
function(){
const crumbling_sandstone_16bit = (() => {
  // 崩れ落ちる砂岩床　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const sand = ["#5c3818", "#8c5a28", "#bc843e", "#e0ae5c", "#f8d68a"];
    const open = t < 12 ? 0 : t < 20 ? (t - 12) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const gap = Math.round(open * 3);
    const strata = base => (x, y) => {
      const b = (y + Math.floor(x * 0.375) + 70) % 8;
      if (b === 0) return sand[base - 1];
      if (b === 4 && x % 3 !== 0) return sand[Math.min(4, base + 1)];
      return hash(x, y) > 0.93 ? sand[base - 1] : sand[base];
    };
    P(K, () => {
      Q([8, 27, 22, 36, 22, 56, 15, 53, 12, 46, 8, 46], strata(1));
      Q([22, 36, 51, 26, 49, 35, 52, 41, 44, 46, 42, 52, 34, 51, 30, 57, 22, 56], strata(2));
      Q([8, 27, 36, 17, 45, 20, 43, 24, 51, 26, 22, 36], (x, y) => hash(x, y) > 0.9 ? sand[2] : (hash(y, x) > 0.94 ? sand[4] : sand[3]));
    });
    L(9, 27, 22, 35, 1, sand[4]); L(23, 36, 50, 26, 1, sand[4]);
    at(gap, gap, () => {
      P(K, () => {
        Q([53, 27, 64, 21, 63, 34, 56, 43, 54, 37, 51, 34], strata(2));
        Q([39, 17, 52, 13, 64, 21, 53, 27, 45, 24, 48, 20], (x, y) => hash(x, y) > 0.9 ? sand[2] : sand[3]);
      });
      L(40, 17, 51, 14, 1, sand[4]);
    });
    const crack = (a, b, c, d) => { L(a, b, c, d, 1 + open, sand[0]); L(a + 1, b, c + 1, d, 1, sand[4]); };
    crack(27, 29, 32, 31); L(27, 29, 23, 27, 1, sand[1]);
    crack(32, 31, 38, 27); L(32, 31, 34, 34, 1, sand[0]);
    crack(35, 33, 33, 40); crack(33, 40, 37, 44); crack(37, 44, 35, 51 - open * 2);
    if (open > 0) { L(16, 33, 17, 40, 1, sand[0]); L(17, 40, 14, 45, 1, sand[0]); }
    for (let i = 0; i < 6; i++) {
      const ph = (t + i * 8) % 48;
      if (ph >= 22) continue;
      const x = [50, 37, 27, 54, 43, 19][i] + ph * [0.2, 0.05, -0.1, 0.25, 0.1, -0.15][i];
      const y = Math.min(63, [42, 52, 57, 40, 50, 55][i] + ph * ph / 24);
      const r = i % 2 ? 2 : 1.5;
      P(K, () => E(x, y, r, r, sand[2]));
      D(x - 1, y - 1, sand[4]);
    }
    for (let i = 0; i < 4; i++) { const ph = (t + i * 12) % 24; D(36 + i * 5 + (ph >> 3), 55 + ph * 0.35, "#d8b878"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_sandstone_16bit;
},
function(){
const fisherman_sweater_16bit = (() => {
  // 縄編みアランセーター　12fps・32コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  const layers = {};
  function warp(k, fn, dxf, dy = 0) {
    let m = layers[k];
    if (!m) {
      const prev = tgt;
      m = layers[k] = new Uint32Array(S * S);
      tgt = m;
      fn();
      tgt = prev;
    }
    for (let y = 0; y < S; y++) {
      const dx = dxf ? Math.round(dxf(y)) : 0, Y = y + Math.round(dy);
      if (Y < 1 || Y > S - 2) continue;
      for (let x = 0; x < S; x++) {
        const v = m[y * S + x], X = x + dx;
        if (v && X > 0 && X < S - 1) tgt[Y * S + X] = v;
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const wool = ["#8c6c48", "#bfa274", "#e2cda0", "#f6e9c6", "#fffaea"];
    warp("knit", () => {
      const rib = (x, y) => x % 3 === 0 ? wool[1] : x % 3 === 1 ? wool[3] : wool[2];
      const arm = (x, y) => (x + y * 2) % 7 === 0 ? wool[4] : (x * 2 - y) % 9 === 0 ? wool[1] : wool[2];
      P(K, () => Q([25, 13, 16, 17, 10, 36, 8, 55, 18, 57, 20, 40, 24, 29], arm));
      P(K, () => Q([47, 13, 56, 17, 62, 36, 64, 55, 54, 57, 52, 40, 48, 29], arm));
      Q([8, 51, 19, 53, 18, 57, 8, 55], rib); Q([53, 53, 64, 51, 64, 55, 54, 57], rib);
      L(17, 22, 13, 49, 3, wool[3]); L(55, 22, 59, 49, 3, wool[1]);
      for (let y = 24; y < 50; y += 5) { L(16 - (y - 24) / 7, y, 19 - (y - 24) / 7, y + 2, 1, wool[0]); L(57 + (y - 24) / 7, y, 54 + (y - 24) / 7, y + 2, 1, wool[0]); }
      P(K, () => Q([23, 15, 29, 11, 43, 11, 49, 15, 50, 62, 22, 62], (x, y) => (x + y) % 2 === 0 && x % 4 === 0 ? wool[3] : (x > 45 ? wool[1] : wool[2])));
      R(23, 55, 27, 7, rib); R(23, 55, 27, 1, wool[0]);
      R(31, 19, 11, 35, wool[1]);
      for (let y = 19; y < 54; y++) {
        const s = Math.sin(y * 0.42) * 3.4, over = Math.cos(y * 0.42) > 0;
        for (const sg of over ? [-1, 1] : [1, -1]) {
          const x = Math.round(36 + s * sg);
          R(x - 2, y, 5, 1, wool[0]); R(x - 1, y, 3, 1, wool[3]); D(x - 1, y, wool[4]);
        }
      }
      for (const cx of [27, 45]) {
        R(cx - 2, 19, 5, 35, wool[1]);
        for (let y = 19; y < 54; y++) {
          const k = y % 8, dx = k < 4 ? k >> 1 : (7 - k) >> 1;
          D(cx - dx, y, wool[4]); D(cx + dx, y, wool[3]); D(cx - dx - 1, y, wool[0]);
        }
      }
      L(24, 16, 30, 19, 1, wool[0]); L(48, 16, 42, 19, 1, wool[0]);
      P(K, () => E(36, 13, 9.5, 5, rib));
      E(36, 11.5, 6, 2.6, "#6a4c30"); arc(36, 11.5, 6, 2.6, 0, Math.PI, 1, wool[4]);
    }, y => Math.sin(t * Math.PI / 16 + y * 0.09) * 1.8 * Math.max(0, (y - 14) / 46));
    const g = (t * 2) % 64;
    if (g < 34) { L(5 + g / 8, 62 - g / 2, 8 + g / 8, 62 - g / 2, 1, "#a8c8f0"); }
    L(54 + t % 8, 10, 58 + t % 8, 10, 1, "#a8c8f0"); L(61 - t % 8, 13, 63 - t % 8, 13, 1, "#c8dcf8");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fisherman_sweater_16bit;
},
function(){
const roasted_barley_latte_16bit = (() => {
  // 麦茶ラテのガラス杯　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const half = y => 15.5 - 5 * (y - 18) / 45;
    const sway = Math.round(2 * Math.sin(t * Math.PI / 24));
    const bob = Math.round(Math.sin(t * Math.PI / 12));
    const tea = ["#6a2e0c", "#96501a", "#c87828", "#eca440", "#ffcc70"];
    const milk = ["#c8a880", "#e8d0ac", "#f8ead0", "#fffaf0"];
    P(K, () => {
      E(36, 61, 10.5, 3.5, "#a8c0e8");
      Q([20, 18, 52, 18, 47, 62, 25, 62], (x, y) => {
        const u = (x - 36) / half(y);
        if (y < 25) return Math.abs(u) > 0.8 ? "#a9c0e8" : "#dceaff";
        if (Math.abs(u) > 0.9 || y > 58) return "#b8d0f0";
        const edge = 45 + Math.sin(x * 0.4 + t * Math.PI / 24) * 2;
        const mix = (y - edge + 3) / 6;
        if (bay(x, y) < mix) return milk[u < -0.6 ? 3 : u < 0.25 ? 2 : u < 0.65 ? 1 : 0];
        return tea[u < -0.6 ? 4 : u < -0.1 ? 3 : u < 0.55 ? 2 : 1];
      });
    });
    E(36, 25.5, 13.6, 2.6, "#f0ac48"); arc(36, 25.5, 13, 2.2, Math.PI, Math.PI * 2, 1, "#ffd890");
    const cube = (x, y) => {
      Q([x, y + 2, x + 7, y, x + 10, y + 7, x + 3, y + 9], "#ffd494");
      Q([x + 1, y + 3, x + 6, y + 2, x + 8, y + 6, x + 3, y + 7], "#f4b458");
      L(x, y + 2, x + 7, y, 1, "#fff4dc"); L(x, y + 2, x + 3, y + 9, 1, "#fff4dc"); D(x + 3, y + 4, "#ffffff");
    };
    cube(24, 24 + bob); cube(36, 29 - bob);
    L(39, 48, 40, 25, 4, "#c86848");
    P(K, () => L(40, 24, 43 + sway, 9, 4, "#ff6a80"));
    L(39, 23, 42 + sway, 9, 1, "#ffc0c8");
    for (const u of [0.25, 0.6]) L(39 + u * (4 + sway), 24 - u * 15, 42 + u * (4 + sway), 23 - u * 15, 2, "#fff0f0");
    arc(36, 18, 15.5, 3.5, 0, Math.PI, 2, "#ffffff"); arc(36, 18, 15.5, 3.5, Math.PI, Math.PI * 1.5, 1, "#a9c0e8");
    L(24, 27, 27, 55, 2, "#ffffff"); L(48, 27, 47, 36, 1, "#fff6e0"); R(28, 59, 13, 1, "#ffffff");
    for (const [x, y, ph] of [[31, 40, 0], [44, 44, 16], [33, 54, 32], [42, 33, 24]]) {
      R(x, y, 2, 2, "#e8f6ff"); D(x + 1, y + 2, "#6a98c8");
      if ((t + ph) % 48 < 6) { L(x - 2, y, x + 3, y, 1, "#ffffff"); L(x, y - 2, x, y + 3, 1, "#ffffff"); }
    }
    const dy = 30 + (t % 48) * 0.55;
    R(45, dy, 2, 3, "#d8ecff"); D(45, dy, "#ffffff");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_barley_latte_16bit;
},
function(){
const pop_up_pirate_barrel_16bit = (() => {
  // 飛び出す黒ひげ樽　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const wood = ["#4a2410", "#7a421c", "#a8622a", "#d0883c", "#f0b060"];
    const off = t < 4 || t >= 46 ? 5 : t < 14 ? 5 * (1 - (t - 4) / 10) : 0;
    const s = t >= 16 && t < 40 ? Math.sin(Math.PI * (t - 16) / 24) : 0;
    P(K, () => E(36, 36, 18, 6.5, wood[3]));
    E(36, 36, 15, 4.5, "#24100a");
    at(0, 8 - 20 * s, () => {
      if (s > 0.2) {
        P(K, () => { L(30, 42, 22, 35, 4, "#f0b890"); L(42, 42, 50, 35, 4, "#f0b890"); });
      }
      P(K, () => E(36, 43, 8, 9, "#e8a820"));
      L(36, 38, 36, 50, 2, "#fff0d0"); L(31, 40, 33, 49, 1, "#b87810"); L(41, 40, 39, 49, 1, "#b87810");
      P(K, () => E(36, 31, 8.5, 8, ball(36, 31, 9, 9, ["#d89870", "#f4bc94", "#ffd8b8"], 0)));
      P(K, () => { Q([27, 29, 29, 23, 36, 21, 43, 23, 45, 29, 36, 27], "#1fa89a"); Q([44, 26, 50, 24, 47, 30], "#1fa89a"); });
      D(32, 25, "#ffffff"); D(38, 23, "#ffffff"); D(41, 26, "#ffffff");
      R(32, 30, 2, 3, K); R(39, 30, 2, 3, K);
      E(36, 36.5, 6, 3, "#3a2a3c"); L(32, 34, 40, 34, 2, "#3a2a3c");
      if (s > 0.3) { E(36, 36.5, 2, 1.8, "#e0505a"); } else { L(34, 36, 38, 36, 1, "#e8a0a0"); }
      E(30, 34, 1.5, 1, "#f08a80"); E(42, 34, 1.5, 1, "#f08a80");
    });
    const front = [];
    for (let a = 0; a <= 12; a++) front.push(36 - 18 * Math.cos(Math.PI * a / 12), 36 + 6.5 * Math.sin(Math.PI * a / 12));
    front.push(57, 50, 53, 62, 46, 65, 26, 65, 19, 62, 15, 50);
    const shade = cyl(36, 21, [wood[1], wood[2], wood[3], wood[4]], 0);
    P(K, () => Q(front, (x, y) => (x + 1) % 7 === 0 ? wood[0] : shade(x, y)));
    arc(36, 36, 18, 6.5, 0, Math.PI, 2, wood[4]);
    for (const [y, rx] of [[43, 20], [56, 19]]) {
      arc(36, y, rx, 5, 0.06, Math.PI - 0.06, 4, "#3c4058");
      arc(36, y - 1, rx, 5, 0.3, Math.PI - 0.3, 1, "#8a90b0");
    }
    for (const [x, y] of [[21, 51], [51, 55], [21, 60], [49, 50], [33, 53], [40, 61]]) R(x, y, 2, 4, "#2a120a");
    const sword = (x, y, dx, dy, c, len) => {
      const gx = x + dx * len, gy = y + dy * len;
      P(K, () => {
        L(x, y, gx, gy, 2, "#dbe4f6");
        L(gx + dy * 4, gy - dx * 4, gx - dy * 4, gy + dx * 4, 2, "#ffd040");
        L(gx + dx * 2, gy + dy * 2, gx + dx * 7, gy + dy * 7, 3, c);
        E(gx + dx * 8, gy + dy * 8, 2, 2, "#ffd040");
      });
    };
    sword(21, 51, -1, 0, "#3b78e0", 4);
    sword(52, 57, 0.97, 0.24, "#4fae4a", 4);
    sword(21, 61, -0.97, 0.24, "#9050c0", 4);
    sword(50, 49, 0.8, -0.6, "#e0303c", 5 + off);
    if (t >= 16 && t < 23) {
      for (const [a, b, c, d] of [[14, 30, 9, 25], [58, 28, 63, 23], [18, 20, 15, 14], [54, 18, 58, 13]]) L(a, b, c, d, 2, "#ffc020");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pop_up_pirate_barrel_16bit;
},
function(){
const synchronized_diving_16bit = (() => {
  // 息の合う二人飛び込み　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const skin = "#f4bc94";
    const ripple = t * Math.PI / 12;
    let cy = 22, a = 0, tuck = 0, arms = 0, show = true;
    if (t >= 4 && t < 8) cy = 24;
    else if (t >= 8 && t < 30) {
      const u = (t - 8) / 22;
      cy = 22 - 10 * u + 26 * u * u;
      a = u * Math.PI * 3;
      tuck = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.25)));
      arms = Math.min(1, u * 3);
    } else if (t >= 30 && t < 37) { cy = 38 + (t - 30) * 3; a = Math.PI; arms = 1; }
    else if (t >= 37 && t < 44) show = false;
    P(K, () => R(8, 34, 56, 3, "#c4cce4"));
    R(8, 34, 56, 1, "#ffffff"); R(8, 36, 56, 1, "#8893b6");
    const diver = (cx, suit, cap) => {
      const r = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      const hand = [1 + 8 * (1 - arms), -13 + 9 * (1 - arms)];
      const knee = [tuck * 6, 6 - tuck * 2], foot = [tuck * 1, 11 - tuck * 5];
      P(K, () => {
        L(...r(-1, -4), ...r(...hand), 2.4, skin);
        L(...r(0, 3), ...r(...knee), 3.6, skin);
        L(...r(...knee), ...r(...foot), 3, skin);
        L(...r(0, -4), ...r(0, 3), 6.4, suit);
        const h = r(0, -8);
        E(h[0], h[1], 3.6, 3.6, skin);
        const c = r(0, -9.5);
        E(c[0], c[1], 3, 2.2, cap);
      });
      L(...r(-1, -3), ...r(-1, 2), 1, "#ffffff");
      const e = r(2, -8); D(e[0], e[1], K);
    };
    if (show) { diver(22, "#2c68e0", "#9cc4ff"); diver(50, "#e0343c", "#ffb0a8"); }
    P(K, () => RR(7, 52, 58, 13, 5, (x, y) => {
      const w = Math.round(Math.sin(x * 0.35 + ripple) * 1.2);
      return y + w < 55 ? "#8fe0f4" : y + w < 59 ? "#3cb0e0" : "#1f78bc";
    }));
    for (let i = 0; i < 6; i++) { const x = 11 + (i * 17 + (t >> 1) * 2) % 48; R(x, 56 + (i * 3) % 7, 4, 1, "#c8f4ff"); }
    if (t >= 33 && t < 46) {
      const k = t - 33;
      for (const cx of [22, 50]) {
        for (let i = -3; i <= 3; i++) {
          if (!i) continue;
          const x = cx + i * k * 0.55, y = 52 - (6 - Math.abs(i)) * k * 0.55 + k * k * 0.22;
          if (y < 55) { E(x, y, k < 8 ? 1.6 : 1, k < 8 ? 1.6 : 1, "#ffffff"); D(x + 1, y + 1, "#5ac8f0"); }
        }
        if (k < 8) { E(cx, 52, 3 + k, 2, "#ffffff"); L(cx, 52, cx, 52 - Math.max(0, 8 - Math.abs(k - 3) * 2), 3, "#e8fbff"); }
        else { arc(cx, 54, k - 3, 2, 0, Math.PI * 2, 1, "#e8fbff"); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synchronized_diving_16bit;
},
function(){
const ceramic_wind_chime_16bit = (() => {
  // 陶器のしずく風鈴　12fps・36コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 36;
    const sw = Math.sin(t * Math.PI / 18);
    const glaze = ["#122656", "#1d4690", "#3274c8", "#62a8e8", "#c4e8ff"];
    const k = t % 18;
    const fade = (x, y) => bay(x, y) < (k > 11 ? (18 - k) / 7 : 1) ? "#5aa0e8" : null;
    arc(36, 27, 21 + k * 0.5, 18 + k * 0.4, -0.45, 0.45, 2, fade);
    arc(36, 27, 21 + k * 0.5, 18 + k * 0.4, Math.PI - 0.45, Math.PI + 0.45, 2, fade);
    arc(36, 27, 18 + k * 0.3, 14, -0.25, 0.25, 1, fade);
    arc(36, 27, 18 + k * 0.3, 14, Math.PI - 0.25, Math.PI + 0.25, 1, fade);
    P(K, () => { arc(36, 10, 2.5, 3, 0, Math.PI * 2, 2, "#d8b878"); });
    L(36, 12, 36 + sw, 16, 1, "#a88858");
    const cx = 36 + Math.round(sw * 1.5);
    const c2 = 36 + Math.round(sw * 4);
    L(cx, 36, c2, 46, 1, "#e8d8b0");
    P(K, () => E(c2, 42, 3, 3, ball(c2, 42, 3, 3, ["#8c6c48", "#d8c098", "#fff4d8"], 0)));
    P(K, () => Q([cx - 3, 15, cx + 3, 15, cx + 10, 19, cx + 14, 26, cx + 16, 35, cx + 18, 37, cx - 18, 37, cx - 16, 35, cx - 14, 26, cx - 10, 19], ball(cx, 29, 20, 17, glaze, 0)));
    arc(cx, 35, 17, 3, 0, Math.PI, 2, glaze[0]); arc(cx, 34, 17, 3, 0.3, Math.PI - 0.3, 1, glaze[3]);
    arc(cx, 29, 11, 10, Math.PI * 1.05, Math.PI * 1.42, 2, "#e8f8ff");
    for (const [x, y] of [[-8, 29], [5, 22], [9, 30], [-2, 19], [12, 33], [-11, 33], [2, 31]]) D(cx + x, y, glaze[4]);
    L(cx - 11, 27, cx - 9, 30, 1, "#ffffff");
    const bend = Math.sin(t * Math.PI / 18 - 0.9) * 6;
    const wide = 5.5 - Math.abs(Math.sin(t * Math.PI / 12)) * 1.5;
    P(K, () => Q([c2 - wide, 46, c2 + wide, 46, c2 + wide + bend, 65, c2 - wide + bend, 65], (x, y) => {
      const lx = x - c2 - bend * (y - 46) / 19;
      if (lx < -wide + 1.5) return "#8ad0f8";
      return (y + Math.round(Math.sin(lx * 0.9) * 1.5)) % 6 === 0 ? "#e8f8ff" : (lx > wide - 2 ? "#2a78b8" : "#46a4e0");
    }));
    D(c2, 48, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_wind_chime_16bit;
},
function(){
const bamboo_xylophone_16bit = (() => {
  // 竹筒の打楽器トロントン　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const bam = ["#24561f", "#3f8a30", "#6cbc42", "#a8e268", "#e4f8a8"];
    const idx = (t / 6) | 0, k = t % 6;
    const tx = i => 9 + i * 7, th = i => 42 - i * 3;
    const ty = i => 42 - (th(i) >> 1) + (i === idx && k < 2 ? 1 : 0);
    L(8, 28, 66, 36, 2, "#8a4a24");
    for (let i = 0; i < 8; i++) {
      const x = tx(i), y = ty(i), h = th(i);
      P(K, () => RR(x, y, 6, h, 2, cyl(x + 2.5, 3.5, bam.slice(0, 4), 0)));
      E(x + 2.5, y + 1.5, 2.5, 1.5, bam[4]); D(x + 2, y + 1, "#8a7a30"); D(x + 3, y + 1, "#8a7a30");
      R(x, y + Math.round(h * 0.55), 6, 1, bam[0]); R(x, y + Math.round(h * 0.55) + 1, 6, 1, bam[3]);
      if (i === idx && k < 3) R(x + 1, y + 4, 2, h - 10, bam[4]);
    }
    for (let i = 0; i < 8; i++) {
      const x = tx(i), a = 29 + i * 1.6, b = 55 - i * 1.4;
      L(x, a, x + 6, a + 1, 2, "#b86a34"); L(x, b, x + 6, b - 1, 2, "#b86a34");
      D(x + 2, a - 1, "#ecb070"); D(x + 2, b - 1, "#ecb070");
    }
    for (let m = 0; m < 2; m++) {
      const wait = (m - idx % 2 + 2) % 2;
      const next = (idx + wait) % 8;
      const prev = (next + 6) % 8;
      const u = wait ? 0.5 + k / 12 : (k < 2 ? 1 : 0.1);
      const hit = !wait && k < 2;
      const x = hit || !wait && k >= 2 ? tx(next) + 3 : tx(prev) + 3 + (tx(next) - tx(prev)) * u;
      const base = hit || !wait ? ty(next) : ty(prev) + (ty(next) - ty(prev)) * u;
      const y = hit ? base + 5 : base - 1 - (wait ? Math.sin(u * Math.PI) * 4 : Math.min(3, k - 1));
      P(K, () => L(x, y, x + (m ? 5 : -4), y - 10, 2, "#e8b868"));
      P(K, () => E(x, y, 3.5, 3.5, m ? "#3b78e0" : "#e0404a"));
      D(x - 1, y - 1, "#ffffff");
    }
    {
      const x = tx(idx) + 3, y = ty(idx) + th(idx) + 2 + k * 0.5;
      E(x, y + 1, 1.6, 1.4, "#f0a020"); D(x - 4, y - 1 + k * 0.3, "#f0a020"); D(x + 4, y - 1 + k * 0.3, "#f0a020");
      L(x + 1, y + 1, x + 1, y - 2, 1, "#f0a020");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_xylophone_16bit;
},
function(){
const mother_of_pearl_shell_16bit = (() => {
  // 真珠母貝の光沢片　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  function inP(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ins = !ins;
    }
    return ins;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const shell = [12, 40, 13, 28, 20, 18, 31, 11, 44, 10, 55, 16, 62, 27, 63, 39, 57, 49, 46, 55, 36, 63, 27, 64, 21, 59, 23, 52, 15, 49];
    const pearl = ["#ffc4e0", "#e8c8fa", "#bcd4ff", "#a8f0ee", "#d4fadc", "#fff0e4"];
    const deep = ["#c878a8", "#9a80c8", "#6c8cd0", "#58b0bc", "#80bc98", "#d0a890"];
    const iris = (x, y) => {
      let v = (x * 0.6 + y * 1.1) / 30 + 0.3 * Math.sin((x - y) * 0.11) + 1 - t / 48;
      const f = (v % 1) * 6, i = f | 0;
      const l = (x - 34) * 0.45 + (y - 32) * 0.6;
      const set = l > 14 && bay(x, y) < (l - 14) / 8 ? deep : pearl;
      return set[bay(x, y) < f - i ? (i + 1) % 6 : i % 6];
    };
    P(K, () => Q(shell.map((v, i) => i % 2 ? v + 2 : v + 1), "#8a6c98"));
    P(K, () => Q(shell, iris));
    for (const r of [13, 23, 33, 43]) {
      arc(25, 61, r, r * 0.98, -2.0, 0.1, 1, (x, y) => inP(shell, x, y) ? "#a884c0" : null);
      arc(25, 60, r, r * 0.98, -1.85, -0.3, 1, (x, y) => inP(shell, x, y) ? "#ffffff" : null);
    }
    for (const [x, y] of [[20, 24], [33, 16], [48, 16], [58, 32]]) L(25, 59, x, y, 1, (px, py) => bay(px, py) < 0.45 && Math.hypot(px - 25, py - 60) > 9 ? "#c8a0d8" : null);
    L(14, 29, 21, 19, 2, "#fff8fc"); L(21, 19, 31, 13, 2, "#fff8fc"); L(31, 13, 43, 12, 2, "#fff8fc"); L(44, 12, 54, 17, 1, "#fff8fc");
    E(26, 58, 4, 3, "#f6e4ee"); E(25, 57, 1.5, 1.5, "#ffffff");
    for (const [x, y, ph] of [[26, 24, 0], [49, 30, 16], [41, 47, 32]]) {
      const k = (t + ph) % 48;
      if (k >= 12) continue;
      const s = [1, 2, 3, 4, 3, 1][k >> 1];
      L(x - s, y, x + s, y, 1, "#ffffff"); L(x, y - s, x, y + s, 1, "#ffffff"); R(x - 1, y - 1, 3, 3, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mother_of_pearl_shell_16bit;
},
function(){
const ceramic_garlic_keeper_16bit = (() => {
  // 穴あきニンニク保存壺　12fps・48コマ
  const S = 72;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const cream = ["#9a7a52", "#c4a87c", "#e6d2a8", "#f8ecce", "#fffaf0"];
    const wood = ["#6a3c1c", "#9a5e2c", "#c88844", "#ecb468"];
    const raw = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const open = raw * raw * (3 - 2 * raw);
    const roll = open >= 1 ? Math.round(Math.sin((t - 16) * Math.PI / 5) * 1.5) : 0;
    P(K, () => E(36, 33, 16, 6, cream[2]));
    E(36, 33, 13, 4.2, "#3a2418");
    const gx = 36 + roll, gy = 39 - 13 * open;
    P(K, () => {
      E(gx, gy, 9.5, 8, ball(gx, gy, 10, 9, ["#b8a8c0", "#e4dce8", "#faf6fa", "#ffffff"], 0));
      Q([gx - 4, gy - 6, gx - 1, gy - 9, gx + roll, gy - 13, gx + 2, gy - 9, gx + 4, gy - 6], "#faf6fa");
    });
    arc(gx + 3, gy, 7, 9, Math.PI * 0.75, Math.PI * 1.35, 1, "#b8a0bc");
    arc(gx - 3, gy, 7, 9, -Math.PI * 0.35, Math.PI * 0.25, 1, "#b8a0bc");
    L(gx, gy - 8, gx, gy, 1, "#cbb8cc"); L(gx + roll, gy - 12, gx + roll, gy - 10, 1, "#b09868");
    const front = [];
    for (let a = 0; a <= 12; a++) front.push(36 - 16 * Math.cos(Math.PI * a / 12), 33 + 6 * Math.sin(Math.PI * a / 12));
    front.push(54, 37, 60, 46, 59, 56, 51, 64, 44, 66, 28, 66, 21, 64, 13, 56, 12, 46, 18, 37);
    P(K, () => Q(front, ball(36, 47, 27, 23, cream, 0.3)));
    arc(36, 33, 16, 6, 0, Math.PI, 2, cream[4]);
    arc(36, 39, 19, 6, 0.2, Math.PI - 0.2, 1, cream[1]);
    for (const [x, y] of [[24, 50], [36, 52], [48, 50], [30, 58], [42, 58]]) { E(x, y, 2, 2.4, "#4a2e1c"); arc(x, y, 2.6, 3, 0.2, Math.PI - 0.2, 1, cream[4]); }
    arc(33, 48, 17, 13, Math.PI * 0.98, Math.PI * 1.25, 2, cream[4]);
    const lx = 36 + 13 * open, ly = 32 - 14 * open, tilt = 0.5 * open;
    const disc = (cx, cy, rx, ry) => {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        pts.push(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt));
      }
      return pts;
    };
    P(K, () => { Q(disc(lx, ly + 2, 15, 4.5), wood[1]); });
    P(K, () => Q(disc(lx, ly, 15, 4.5), wood[2]));
    Q(disc(lx, ly - 1, 10, 2.5), wood[3]);
    const nx = lx + 5 * Math.sin(tilt), ny = ly - 5 * Math.cos(tilt);
    P(K, () => { L(lx, ly - 1, nx, ny, 4, wood[1]); E(nx, ny, 4, 3, wood[2]); });
    D(nx - 2, ny - 1, wood[3]); D(nx - 1, ny - 2, wood[3]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_garlic_keeper_16bit;
}
]);
