window.pixelBatch("6031-mono",[
function(){
const taiyaki_custard_mono = (() => {
  // 焼きたての鯛焼き　12fps・32コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const drip = Math.round(4 + 4 * Math.sin(t * Math.PI / 16));
    for (let k = 0; k < 3; k++) {
      const ph = (t + k * 11) % 32;
      if (ph >= 27) continue;
      const x = 46 + k * 28 + Math.sin(ph * 0.3 + k * 2) * 6, y = 52 - ph * 1.1, r = ph < 18 ? 3 : 2;
      P(K, () => {
        L(x, y + 8, x + 4, y + 3, r, W); L(x + 4, y + 3, x, y - 3, r, W);
        if (ph < 14) L(x, y - 3, x + 3, y - 7, 2, W);
      }, 2);
    }
    warp("fish", () => {
      P(K, () => Q([101, 90, 140, 58, 130, 91, 140, 123], mlin(104, 60, 140, 120, -0.1, 0.7)), 2);
      for (let i = -3; i <= 3; i++) L(105, 91 + i * 2, 134, 91 + i * 9, 1, K);
      P(K, () => Q([53, 68, 92, 51, 104, 72], mlin(60, 68, 94, 56, 0.2, 0.6)), 2);
      for (let i = 0; i < 5; i++) L(62 + i * 8, 68, 70 + i * 6, 58, 1, K);
      P(K, () => Q([64, 118, 94, 130, 101, 112], tone(0.45)), 2);
      P(K, () => E(68, 93, 50, 33, mball(68, 93, 50, 33, 0.82, -0.3)), 2);
      arc(68, 93, 44, 27, 0, Math.PI * 2, 2, K);
      arc(68, 91, 44, 27, Math.PI * 1.08, Math.PI * 1.55, 1, W);
      arc(38, 93, 19, 24, -1.1, 1.1, 4, K);
      arc(34, 93, 19, 24, -1.0, 1.0, 1, K);
      for (const [x, y] of [[66, 80], [83, 80], [57, 93], [74, 93], [91, 93], [66, 106], [83, 106]]) {
        arc(x, y, 9, 9, -Math.PI / 2, Math.PI / 2, 2, K);
        arc(x - 3, y, 8, 8, -Math.PI / 3, Math.PI / 3, 1, K);
      }
      E(37, 84, 10, 10, K); E(37, 84, 8, 8, W); E(37, 84, 4.5, 4.5, K); E(35, 82, 1.6, 1.6, W);
      L(19, 98, 33, 101, 4, K); L(20, 93, 26, 92, 2, K);
    });
    P(K, () => Q([58, 116, 72, 106, 80, 115, 91, 104, 101, 115, 86, 127, 67, 124], K), 1);
    P(K, () => {
      Q([66, 116, 74, 111, 80, 120, 89, 110, 96, 115, 85, 123, 70, 122], W);
      L(81, 119, 81, 124 + drip, 7, W);
      E(81, 126 + drip, 6, 5.5, W);
    }, 2);
    E(79, 124 + drip, 1.5, 2.5, tone(0.5)); arc(81, 126 + drip, 4, 3.5, 0.1, 1.9, 1.5, tone(0.6));
    L(72, 117, 76, 115, 1.5, tone(0.5)); L(87, 116, 92, 114, 1.5, tone(0.5));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiyaki_custard_mono;
},
function(){
const earlobe_sparkle_mono = (() => {
  // 耳たぶのほてり　12fps・36コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
    const t = frame % 36;
    const pl = (u, n) => u >= 0 && u < n ? Math.sin(Math.PI * u / n) : 0;
    const heat = Math.max(pl(t, 10), 0.75 * pl(t - 11, 10));
    const ear = [52, 30, 71, 19, 99, 19, 119, 34, 130, 58, 126, 80, 110, 97, 102, 108, 99, 126, 86, 141, 67, 141, 54, 130, 50, 113, 48, 100, 39, 86, 37, 61, 41, 43];
    warp("hair", () => {
      for (let i = 0; i < 8; i++) arc(78 + i, 80, 63 - i * 2, 64 - i * 2, Math.PI * (0.99 + i * 0.008), Math.PI * (1.45 - i * 0.012), i % 3 === 0 ? 3 : 1.5, K);
    });
    warp("ear", () => {
      P(K, () => Q(ear, (x, y) => {
        const l = (x - 80) * 0.45 + (y - 74) * 0.55;
        return bay(x, y) < Math.max(0, (l + 8) / 70) ? K : W;
      }), 2);
      arc(82, 63, 35, 33, Math.PI * 0.98, Math.PI * 2.12, 2.5, K);
      for (let a = 3.5; a < 6.4; a += 0.16) L(82 + Math.cos(a) * 35, 63 + Math.sin(a) * 33, 82 + Math.cos(a + 0.05) * 39, 63 + Math.sin(a + 0.05) * 37, 1, K);
      E(72, 76, 20, 24, (x, y) => bay(x, y) < 0.18 + Math.max(0, (80 - x) / 60) ? K : W);
      arc(72, 76, 20, 24, 2.2, 5.6, 2, K);
      E(66, 80, 13, 15, (x, y) => (x + y) % 4 < 2 ? K : W);
      E(64, 82, 8, 10, K);
      arc(72, 72, 27, 31, -0.7, 1.45, 3, K);
      arc(72, 72, 22, 26, -0.6, 1.3, 1, K);
      L(65, 56, 87, 52, 7, W); L(65, 52, 87, 48, 2, K); L(72, 68, 86, 58, 3, K);
      P(K, () => E(50, 85, 9, 12, W), 2);
      arc(48, 86, 5, 8, -1.2, 1.3, 1.5, K);
      arc(70, 94, 9, 6, 0.2, 2.6, 2, K);
    });
    E(72, 119, 22 + heat * 4, 19 + heat * 3, (x, y) => {
      if (!inP(ear, x, y)) return null;
      const d = Math.hypot((x - 72) / (22 + heat * 4), (y - 122) / (19 + heat * 3));
      const amt = (0.18 + 0.72 * heat) * (1 - d * d * 0.8);
      return (x + y) % 6 < 6 * amt * 0.8 || bay(x, y) < amt - 0.45 ? K : null;
    });
    arc(70, 122, 8, 10, 3.5, 4.7, 3, W);
    if (heat > 0.25) {
      const g = heat * 8;
      for (const [a, b] of [[0.0, 0.65], [Math.PI - 0.65, Math.PI]]) {
        arc(76, 116, 35 + g, 20 + g, a, b, 3, K);
        if (heat > 0.6) arc(76, 116, 44 + g, 27 + g, a + 0.08, b - 0.08, 1.5, K);
      }
    }
    if (heat > 0.75) { L(108, 136, 115, 142, 2, K); L(44, 136, 37, 142, 2, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earlobe_sparkle_mono;
},
function(){
const bone_saw_medical_mono = (() => {
  // 医療用骨のこぎり　12fps・24コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 24;
    const osc = 5 * Math.sin(t * Math.PI / 3);
    const at2 = (s, w) => [28 + 0.766 * s + 0.643 * w, 115 - 0.643 * s + 0.766 * w];
    const poly = list => list.flatMap(([s, w]) => at2(s, w));
    const sh = 45 + (t * 4.8) % 115;
    const pts = [[39 + osc, -9], [137 + osc, -9], [144 + osc, -3], [137 + osc, 6]];
    for (let s = 132; s > 44; s -= 7) pts.push([s + osc, 6], [s - 3 + osc, 15], [s - 6 + osc, 6]);
    pts.push([39 + osc, 6]);
    P(K, () => Q(poly(pts), (x, y) => {
      const s = (x - 28) * 0.766 - (y - 115) * 0.643 - osc, w = (x - 28) * 0.643 + (y - 115) * 0.766;
      if (s + osc >= sh && s + osc < sh + 9 - w * 0.2) return W;
      if (w > 6) return bay(x, y) < 0.55 ? K : W;
      if (w > 1.5) return (((s | 0) % 3) === 0) ? K : W;
      if (w > -3) return bay(x, y) < 0.3 ? K : W;
      return W;
    }), 2);
    L(...at2(48, -9), ...at2(112, -9), 5, K); L(...at2(48, -10), ...at2(112, -10), 1, W);
    L(...at2(45, 6), ...at2(134 + osc, 6), 1, K);
    const h = at2(17, 4), hh = (x, y) => Math.hypot(x - h[0], y - h[1]) < 11;
    P(K, () => Q(poly([[-2, -7], [7, -15], [37, -15], [48, -9], [48, 11], [39, 20], [15, 24], [2, 20], [-5, 9]]), (x, y) => {
      if (hh(x, y)) return null;
      const w = (x - 28) * 0.643 + (y - 115) * 0.766;
      if (w < -9) return W;
      return bay(x, y) < 0.15 + (w + 9) / 34 ? K : W;
    }), 2);
    arc(h[0], h[1], 12, 12, 0, Math.PI * 2, 2.5, K);
    arc(h[0], h[1], 15, 15, 0.1, 1.9, 1.5, W);
    L(...at2(7, -11), ...at2(36, -11), 2, W);
    for (const s of [32, 41]) {
      const q = at2(s, 1);
      E(q[0], q[1], 4, 4, K); E(q[0], q[1], 2.4, 2.4, W); L(q[0] - 2, q[1] + 2, q[0] + 2, q[1] - 2, 1, K);
    }
    if (t % 12 < 5) {
      const q = at2(134 + osc, -18), s = t % 12 < 2 ? 4 : 7;
      L(q[0] - s, q[1], q[0] + s, q[1], 1.5, K); L(q[0], q[1] - s, q[0], q[1] + s, 1.5, K);
    }
    for (let i = 0; i < 2; i++) L(...at2(70 + i * 14 - osc, 24), ...at2(80 + i * 14 - osc, 24), 1.5, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bone_saw_medical_mono;
},
function(){
const electric_can_opener_mono = (() => {
  // 卓上の電動缶切り　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const run = t < 30;
    const spin = run ? (t * 2) % 24 : 0;
    const up = t < 30 ? 0 : t < 36 ? Math.sin((t - 30) / 6 * Math.PI * 0.62) / 0.93 : t < 44 ? 1 : 0;
    warp("body", () => {
      P(K, () => RR(74, 24, 53, 106, 10, (x, y) => x < 108 ? (x < 80 || x > 84 ? W : tone(0.2)(x, y)) : bay(x, y) < (x - 106) / 26 ? K : W), 2);
      P(K, () => RR(65, 122, 73, 19, 6, mlin(65, 122, 65, 141, -0.2, 0.85)), 2);
      L(70, 134, 132, 134, 1, K);
      for (let y = 102; y < 118; y += 4) L(93, y, 117, y, 1.5, K);
      RR(98, 65, 19, 27, 6, K); RR(100, 67, 15, 23, 5, W);
      L(81, 34, 81, 112, 1, K);
      P(K, () => L(84, 28, 48, 26, 8, hatch(4, 2)), 2);
      P(K, () => RR(28, 21, 30, 15, 4, tone(0.7)), 2);
      L(32, 24, 53, 24, 2, W); R(30, 32, 26, 3, W);
    });
    RR(101, run ? 72 : 69, 13, 16, 3, run && t % 4 < 2 ? K : tone(0.55));
    L(104, run ? 75 : 72, 108, run ? 75 : 72, 2, W);
    P(K, () => {
      E(43, 120, 23, 9, tone(0.4));
      R(20, 68, 47, 52, mlin(20, 68, 66, 68, 0.35, -0.1));
      E(43, 68, 23, 8, t >= 30 && t < 44 ? K : W);
    }, 2);
    R(20, 81, 47, 30, (x, y) => {
      const u = (x - 43) / 23.5;
      const ang = Math.asin(Math.max(-1, Math.min(1, u))) * 15 + spin;
      const band = ((ang % 24) + 24) % 24 < 12;
      if (band) return bay(x, y) < 0.8 + u * 0.2 ? K : W;
      return bay(x, y) < Math.max(0, u * u * 0.7 - 0.1) ? K : W;
    });
    L(20, 80, 66, 80, 2, K); L(20, 111, 66, 111, 2, K);
    for (let k = -1; k < 3; k++) {
      const x = 41 + k * 24 - spin;
      if (x > 25 && x < 62) { E(x, 96, 6, 8, K); E(x, 96, 4, 6, W); L(x, 91, x, 101, 1, K); L(x, 89, x + 4, 85, 2, K); }
    }
    for (const y of [72, 76, 116]) arc(43, y, 23, 8, 0.1, Math.PI - 0.1, 1, K);
    if (t >= 30 && t < 44) { E(43, 68, 17, 5, W); E(43, 69, 15, 4, tone(0.55)); }
    const ly = 66 - up * 25;
    P(K, () => E(43, ly, 23, 7.5, mlin(20, ly - 7, 66, ly + 7, -0.2, 0.5)), 2);
    arc(43, ly, 16, 4.6, 0, Math.PI * 2, 1.5, K); arc(43, ly, 7, 2, 0, Math.PI * 2, 1, K);
    P(K, () => RR(61, 42, 29, 22, 6, mlin(61, 42, 90, 64, -0.2, 0.7)), 2);
    E(65, 61, 8, 8, K); E(65, 61, 6, 6, W);
    const a = run ? t * Math.PI / 6 : 0;
    for (let i = 0; i < 3; i++) { const q = a + i * Math.PI / 3; L(65 - Math.cos(q) * 6, 61 - Math.sin(q) * 6, 65 + Math.cos(q) * 6, 61 + Math.sin(q) * 6, 1.5, K); }
    E(65, 61, 2, 2, W);
    if (t >= 36 && t < 42) { L(18, 39, 25, 42, 2.5, K); L(61, 16, 68, 12, 2.5, K); L(18, 53, 25, 49, 2.5, K); }
    if (run) { const k = t % 6; L(13, 84 + k, 13, 96 + k, 1.5, K); arc(43, 96, 30, 30, 2.75, 3.1, 1, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_can_opener_mono;
},
function(){
const chinese_checkers_mono = (() => {
  // 星形の六角盤ゲーム　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const star = [];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 37 : 63;
      star.push(78 + Math.cos(a) * r, 74 + Math.sin(a) * r * 0.94);
    }
    const ang = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, Math.PI / 2, Math.PI * 5 / 6, -Math.PI * 5 / 6];
    const kinds = [
      mball(0, 0, 1, 1, 0, 0),
      (x, y) => (y + 200) % 3 === 0 ? K : W,
      () => W,
      (x, y) => (x % 3 === 0 && y % 3 === 0) ? W : K,
      (x, y) => (x + y) % 4 < 2 ? K : W,
      (x, y) => bay(x, y) < 0.5 ? K : W
    ];
    const marble = (x, y, kind, r) => {
      x = Math.round(x); y = Math.round(y);
      P(K, () => E(x, y, r, r, kind === 0 ? (px, py) => Math.hypot(px - x, py - y) > r * 0.55 ? W : K : kinds[kind]), 2);
      E(x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.26, W);
      if (kind === 2) arc(x, y, r * 0.65, r * 0.65, 0.2, 1.8, 1.5, K);
    };
    warp("board", () => {
      P(K, () => {
        Q(star.map((v, i) => i % 2 ? v + 8 : v), (x, y) => (x % 3 === 0 ? W : K));
        Q(star, (x, y) => (y + Math.round(Math.sin(x * 0.11) * 3) + 200) % 15 === 0 || bay(x, y) < ((x - 78) + (y - 74) - 14) / 260 ? K : W);
      }, 2);
      for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; L(star[i * 2], star[i * 2 + 1], star[j * 2], star[j * 2 + 1], 2.5, K); }
      for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) {
        if (Math.abs(r + c) > 3) continue;
        const x = 78 + c * 13 + r * 6.5, y = 74 + r * 11;
        E(x, y, 3.6, 3, K); E(x + 1, y + 1, 1.6, 1.2, W);
      }
      ang.forEach((a, k) => {
        const ux = Math.cos(a), uy = Math.sin(a) * 0.94;
        marble(78 + ux * 52, 74 + uy * 52, k, 5.6);
        marble(78 + ux * 41 - uy * 8.5, 74 + uy * 41 + ux * 8.5, k, 5.6);
        marble(78 + ux * 41 + uy * 8.5, 74 + uy * 41 - ux * 8.5, k, 5.6);
      });
      marble(71.5, 91, 4, 6); marble(71.5, 69, 1, 6);
    });
    const A = [78, 102], B = [65, 80], C = [78, 58];
    let from = A, to = A, u = 0, hi = 20;
    if (t >= 6 && t < 16) { from = A; to = B; u = (t - 6) / 10; }
    else if (t >= 16 && t < 20) { from = to = B; }
    else if (t >= 20 && t < 30) { from = B; to = C; u = (t - 20) / 10; }
    else if (t >= 30 && t < 36) { from = to = C; }
    else if (t >= 36 && t < 46) { from = C; to = A; u = (t - 36) / 10; hi = 26; }
    const hx = from[0] + (to[0] - from[0]) * u, hy = from[1] + (to[1] - from[1]) * u, hop = Math.sin(Math.PI * u) * hi;
    E(hx + 3, hy + 4, 8 - hop / 8, 4 - hop / 12, K);
    if (u > 0.15) for (let i = 1; i <= 3; i++) {
      const v = u - i * 0.09;
      if (v > 0) E(from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v - Math.sin(Math.PI * v) * hi, 3.5 - i * 0.6, 3.5 - i * 0.6, K);
    }
    P(W, () => marble(hx, hy - hop, 3, 8), 2);
    arc(hx, hy - hop, 11, 11, 0, Math.PI * 2, 1.5, K);
    if (hop < 1) for (const [dx, dy] of [[-14, -8], [14, -8], [0, -16]]) { if (t % 8 < 4) L(hx + dx * 0.8, hy + dy * 0.8, hx + dx * 1.15, hy + dy * 1.15, 2, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_checkers_mono;
},
function(){
const brass_ruler_mono = (() => {
  // 真鍮の三角定規セット　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
    const slide = Math.round(7 * Math.sin(t * Math.PI / 24));
    const sweep = 30 + t * 6.5;
    const h1 = [34, 113, 34, 68, 79, 113];
    P(K, () => Q([19, 30, 121, 132, 19, 132], (x, y) => {
      if (inP(h1, x, y)) return null;
      const d = x + y - sweep;
      if (d >= 0 && d < 9) return W;
      return bay(x, y) < ((x - y + 120) % 46) / 120 ? K : W;
    }), 2);
    for (let i = 0; i < 3; i++) L(h1[i * 2], h1[i * 2 + 1], h1[(i + 1) % 3 * 2], h1[(i + 1) % 3 * 2 + 1], 2.5, K);
    L(31, 61, 31, 116, 1.5, K); L(31, 116, 86, 116, 1.5, K);
    for (let i = 0, x = 26; x < 106; x += 4, i++) L(x, 130, x, i % 5 === 0 ? 119 : 125, 1.5, K);
    for (let i = 0, y = 46; y < 126; y += 4, i++) L(21, y, i % 5 === 0 ? 29 : 25, y, 1.5, K);
    L(24, 41, 111, 128, 1, K);
    at(slide, 0, () => {
      const h2 = [101, 124, 123, 124, 123, 87];
      P(K, () => Q([136, 43, 136, 138, 81, 138], (x, y) => {
        if (inP(h2, x, y)) return null;
        const d = x + y - sweep - 14;
        if (d >= 0 && d < 9) return W;
        return (x + y * 2) % 7 === 0 || bay(x, y) < (x - 112) / 60 ? K : W;
      }), 2);
      for (let i = 0; i < 3; i++) L(h2[i * 2], h2[i * 2 + 1], h2[(i + 1) % 3 * 2], h2[(i + 1) % 3 * 2 + 1], 2.5, K);
      L(133, 52, 85, 135, 1.5, K);
      for (let i = 0, x = 88; x < 133; x += 4, i++) L(x, 136, x, i % 5 === 0 ? 127 : 131, 1.5, K);
      E(127, 77, 4, 4, K); E(127, 77, 2, 2, W);
    });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_mono;
},
function(){
const shoe_bench_mono = (() => {
  // 靴収納ベンチ　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const sink = t < 12 ? 0 : t < 16 ? (t - 12) * 1.6 : t < 28 ? 6.4 : t < 34 ? 6.4 - (t - 28) * 1.07 : t < 38 ? -2 : 0;
    const grain = (x, y) => (x + Math.round(Math.sin(y * 0.09) * 3)) % 5 === 0 ? K : W;
    const shoe = (x, y, dark) => {
      P(K, () => Q([x, y + 3, x + 13, y, x + 20, y + 9, x + 32, y + 12, x + 37, y + 17, x + 37, y + 21, x, y + 21], dark ? K : tone(0.4)), 2);
      R(x + 1, y + 19, 36, 4, W); L(x + 1, y + 23, x + 37, y + 23, 1.5, K); L(x + 1, y + 18, x + 37, y + 18, 1, K);
      L(x + 3, y + 4, x + 11, y + 2, 2.5, W);
      for (let i = 0; i < 3; i++) L(x + 14 + i * 4, y + 8 + i * 2, x + 19 + i * 4, y + 5 + i * 2, 1.5, W);
      arc(x + 33, y + 19, 8, 7, 3.3, 4.6, 1.5, W);
      arc(x + 1, y + 14, 8, 9, -0.9, 0.9, 1.5, W);
    };
    warp("rack", () => {
      R(31, 68, 94, 68, (x, y) => (x % 19 === 0 ? W : (x + y) % 3 === 0 ? tone(0.5)(x, y) : K));
      for (const x of [17, 123]) {
        P(K, () => R(x, 66, 16, 75, grain), 2);
        L(x + 13, 68, x + 13, 139, 2, hatch(2, 1, 0));
      }
      for (const y of [99, 131]) { P(K, () => R(33, y, 90, 8, W), 2); R(33, y + 5, 90, 3, tone(0.55)); }
      shoe(37, 76, true); shoe(82, 76, true);
      shoe(37, 108, false); shoe(82, 108, false);
      P(K, () => R(14, 58, 128, 10, (x, y) => (y + Math.round(Math.sin(x * 0.07) * 2)) % 4 === 0 ? K : W), 2);
      R(14, 65, 128, 3, K);
    });
    const top = Math.round(29 + sink);
    P(K, () => RR(19, top, 118, 57 - top, 11, (x, y) => {
      const u = (y - top) / (57 - top);
      return bay(x, y) < u * u * 0.9 - 0.05 ? K : W;
    }), 2);
    L(29, 49, 127, 49, 1.5, K);
    for (let x = 24; x < 134; x += 6) L(x, 52, x + 2, 52, 1, W);
    for (const x of [44, 78, 112]) {
      const y = top + 9;
      E(x, y, 3.6, 3, K); D(x - 1, y - 1, W);
      L(x - 14, y - 5, x - 5, y - 1, 1, K); L(x + 5, y - 1, x + 14, y - 5, 1, K); L(x - 11, y + 7, x - 4, y + 2, 1, K); L(x + 4, y + 2, x + 11, y + 7, 1, K);
    }
    if (sink > 4) { L(16, 22, 24, 30, 2, K); L(140, 22, 132, 30, 2, K); L(78, 17, 78, 25, 2, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoe_bench_mono;
},
function(){
const wilson_cloud_chamber_mono = (() => {
  // 卓上の霧箱観察盤　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    warp("base", () => {
      P(K, () => {
        const side = (x, y) => bay(x, y) < 0.15 + Math.abs(x - 60) / 100 ? K : W;
        E(78, 108, 63, 30, side); R(15, 89, 127, 20, side); E(78, 89, 63, 30, W);
      }, 2);
      arc(78, 89, 63, 30, 0, Math.PI, 2, K);
      arc(78, 100, 63, 30, 0.1, Math.PI - 0.1, 1, K);
      arc(78, 89, 59, 27, 0, Math.PI * 2, 1, K);
      E(78, 89, 55, 25, K);
      arc(78, 89, 53, 23.5, 0, Math.PI * 2, 1, tone(0.5));
      for (const x of [46, 110]) { RR(x - 8, 124, 16, 8, 3, K); RR(x - 6, 125, 12, 3, 1, W); }
    });
    const inDisc = (x, y) => ((x - 78) / 52) ** 2 + ((y - 89) / 23) ** 2 < 0.96;
    const ph = t * Math.PI / 24;
    [[50, 86, 20, 9], [74, 78, 18, 7], [104, 87, 22, 9], [64, 100, 22, 7], [96, 101, 18, 7]].forEach(([x, y, rx, ry], i) => {
      const cx = x + Math.sin(ph + i * 1.7) * 6, cy = y + Math.cos(ph + i) * 2;
      E(cx, cy, rx, ry, (px, py) => {
        if (!inDisc(px, py)) return null;
        const d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2;
        return bay(px, py) < 0.72 - d * 0.62 ? W : null;
      });
    });
    const track = (x0, y0, x1, y1, a, b) => {
      const k = (t - a + 48) % 48;
      if (k >= b) return;
      const u = Math.min(1, (k + 1) / 4), ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
      const fade = Math.min(1, (b - k) / 6);
      L(x0, y0, ex, ey, 6, K);
      L(x0, y0, ex, ey, k < 8 ? 3 : 1.5, (x, y) => bay(x, y) < fade ? W : null);
      if (k < 10) for (let i = 1; i < 6; i++) D(x0 + (ex - x0) * i / 6 + (i % 2 ? 4 : -3), y0 + (ey - y0) * i / 6 + (i % 2 ? -3 : 4), W);
    };
    track(39, 80, 87, 103, 2, 18);
    track(115, 77, 71, 96, 14, 18);
    track(48, 99, 108, 84, 26, 16);
    track(97, 108, 86, 73, 36, 16);
    track(56, 74, 67, 96, 42, 12);
    arc(78, 58, 54, 22, 0, Math.PI * 2, 2.5, K);
    arc(78, 58, 51, 20, Math.PI * 1.08, Math.PI * 1.45, 2, K);
    arc(78, 58, 46, 17, Math.PI * 1.15, Math.PI * 1.35, 1, K);
    L(24, 58, 24, 89, 2.5, K); L(132, 58, 132, 89, 2.5, K); L(31, 68, 31, 80, 1.5, K);
    E(78, 128, 6, 4.5, K); E(78, 128, 4, 3, t % 12 < 6 ? W : tone(0.75));
    if (t % 12 < 6) { L(68, 126, 64, 124, 1.5, K); L(88, 126, 92, 124, 1.5, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wilson_cloud_chamber_mono;
},
function(){
const oscilloscope_mini_mono = (() => {
  // 携帯ミニオシロスコープ　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mball(cx, cy, rx, ry, dark = 0.85, lit = -0.12) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z));
      return bay(x, y) < dark + (lit - dark) * l ? K : W;
    };
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const m = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 40 ? 1 : 1 - (t - 40) / 8;
    warp("case", () => {
      P(K, () => arc(78, 35, 32, 16, Math.PI, Math.PI * 2, 7, tone(0.6)), 2);
      P(K, () => { R(29, 126, 19, 13, K); R(109, 126, 19, 13, K); }, 2);
      P(K, () => RR(15, 32, 126, 100, 13, (x, y) => bay(x, y) < 0.18 + (x - 15) / 340 + (y - 32) / 260 ? K : W), 2);
      L(26, 36, 130, 36, 2, W);
      RR(21, 40, 87, 68, 6, K); RR(25, 44, 79, 60, 4, W); RR(27, 46, 75, 56, 3, K);
      for (let x = 39; x < 100; x += 13) for (let y = 48; y < 101; y += 4) D(x, y, W);
      for (let y = 60; y < 100; y += 14) for (let x = 30; x < 101; x += 4) D(x, y, W);
      L(30, 74, 98, 74, 1, (x) => x % 2 ? W : null);
      RR(70, 112, 36, 13, 4, K); R(74, 116, 28, 4, W); for (let x = 76; x < 102; x += 4) L(x, 116, x, 119, 1, K);
      for (const x of [36, 54]) { E(x, 119, 7, 7, K); E(x, 119, 5, 5, x === 36 ? tone(0.55) : W); E(x - 2, 117, 1.5, 1.5, W); }
      for (let y = 112; y < 126; y += 4) L(112, y, 132, y, 1.5, K);
    });
    const cyc = 1.5 + 2 * m, wave = x => 74 + 20 * Math.sin((x - 27) * Math.PI * 2 * cyc / 75 - t * Math.PI / 6);
    for (let x = 29; x < 99; x++) L(x, wave(x), x + 1, wave(x + 1), 3, W);
    E(99, wave(99), 3.5, 3.5, W);
    const knob = (x, y, r, a) => {
      P(K, () => E(x, y, r, r, mball(x, y, r, r, 0.8, -0.3)), 2);
      for (let i = 0; i < 14; i++) { const q = a + i * Math.PI / 7; L(x + Math.cos(q) * (r - 2.5), y + Math.sin(q) * (r - 2.5), x + Math.cos(q) * r, y + Math.sin(q) * r, 1, K); }
      E(x, y, r * 0.6, r * 0.6, W); arc(x, y, r * 0.6, r * 0.6, 0, Math.PI * 2, 1, K);
      L(x, y, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), 3, K);
    };
    knob(123, 58, 12, -2.4 + m * 3.2);
    knob(123, 90, 10, -0.8);
    E(123, 108, 5, 5, K); E(123, 108, 3, 3, t % 8 < 4 ? W : tone(0.75));
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oscilloscope_mini_mono;
},
function(){
const parcel_locker_mono = (() => {
  // 街角の宅配ロッカー　12fps・48コマ
  const S = 156;
  const K = "#10101a";
  const W = "#fffffb";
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }
  function mlin(x0, y0, x1, y1, d0, d1) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)) ? K : W;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    const door = (x, y, w, h, dark) => {
      R(x - 2, y - 2, w + 4, h + 4, K);
      R(x, y, w, h, dark ? (px, py) => (px + py) % 4 < 1 || bay(px, py) < 0.22 ? K : W : W);
      L(x + 1, y + h - 3, x + w - 2, y + h - 3, 1, K); L(x + w - 3, y + 1, x + w - 3, y + h - 3, 1, K);
      L(x + 1, y + 1, x + w - 4, y + 1, 1.5, W);
      RR(x + w - 10, y + (h >> 1) - 5, 5, 11, 2, K); D(x + w - 8, y + (h >> 1) - 3, W);
      if (h > 24) for (let i = 0; i < 3; i++) L(x + 7, y + 7 + i * 4, x + w - 12, y + 7 + i * 4, 1.5, K);
      E(x + 6, y + h - 8, 2, 2, K);
    };
    warp("unit", () => {
      P(K, () => R(23, 132, 110, 10, (x, y) => bay(x, y) < 0.8 ? K : W), 2);
      P(K, () => R(19, 31, 118, 103, (x, y) => (x + y) % 3 === 0 ? W : K), 2);
      P(K, () => RR(13, 14, 130, 20, 6, mlin(13, 14, 13, 34, -0.3, 0.7)), 2);
      R(20, 30, 116, 3, K);
      door(24, 39, 32, 45, true); door(24, 90, 32, 40, false);
      door(62, 39, 32, 24, false); door(62, 104, 32, 26, true);
      door(100, 39, 32, 24, true); door(100, 69, 32, 61, false);
    });
    if (open === 0) door(62, 69, 32, 29, false);
    else {
      R(60, 67, 36, 33, K);
      P(W, () => RR(66, 76, 23, 21, 2, (x, y) => bay(x, y) < 0.42 ? K : W), 2);
      R(66, 76, 23, 4, W); L(66, 80, 88, 80, 1.5, K);
      R(75, 76, 5, 21, W); L(75, 80, 75, 96, 1, K); L(79, 80, 79, 96, 1, K);
      R(81, 86, 7, 7, W); L(82, 88, 86, 88, 1, K); L(82, 90, 85, 90, 1, K);
      const w = 62 + Math.max(0, 1 - open * 1.6) * 32;
      P(K, () => Q([62 - open * 16, 69 - open * 5, 62, 69, 62, 98, 62 - open * 16, 98 + open * 7], tone(0.25)), 2);
      if (open < 0.6) P(K, () => Q([62, 69, w, 69 - open * 6, w, 98 + open * 8, 62, 98], W), 2);
      L(62 - open * 10, 80, 62 - open * 10, 89, 3, K);
    }
    E(78, 23, 6, 5, K); E(78, 23, 3.5, 3, open > 0 || t % 8 < 4 ? W : tone(0.75));
    L(24, 20, 56, 20, 2, W); L(104, 20, 128, 20, 2, W);
    if (t >= 10 && t < 17) { L(101, 68, 108, 64, 2, W); L(100, 83, 109, 83, 2, W); L(101, 98, 108, 102, 2, W); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parcel_locker_mono;
}
]);
