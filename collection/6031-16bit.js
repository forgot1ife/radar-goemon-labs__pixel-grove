window.pixelBatch("6031-16bit",[
function(){
const taiyaki_custard_16bit = (() => {
  // 焼きたての鯛焼き　12fps・32コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const gold = ["#7a3d12", "#b0661c", "#da8f2a", "#f5b640", "#ffdc7a"];
    const drip = Math.round(2 + 2 * Math.sin(t * Math.PI / 16));
    for (let k = 0; k < 3; k++) {
      const ph = (t + k * 11) % 32, x = 22 + k * 13 + Math.sin(ph * 0.35 + k * 2) * 3, y = 25 - ph * 0.5;
      if (ph < 26) { E(x, y, ph < 16 ? 2 : 1.3, ph < 16 ? 2.4 : 1.6, "#ffffff"); D(x + 2, y + 2, "#c3cfe8"); D(x - 1, y + 4, "#c3cfe8"); }
    }
    P(K, () => {
      Q([47, 42, 65, 27, 60, 42, 65, 57], grad(48, 50, 64, 30, gold, 0));
      Q([25, 31, 43, 24, 48, 33], gold[2]);
      Q([30, 55, 44, 60, 47, 52], gold[1]);
    });
    L(51, 41, 62, 32, 1, gold[1]); L(51, 43, 62, 52, 1, gold[1]); L(52, 42, 59, 42, 1, gold[1]);
    L(31, 30, 36, 27, 1, gold[4]); L(36, 31, 42, 28, 1, gold[1]);
    P(K, () => E(31, 43, 23, 15, ball(31, 43, 23, 15, gold, 0)));
    arc(31, 43, 20, 12, 0, Math.PI * 2, 1, gold[1]);
    arc(31, 42, 20, 12, Math.PI * 1.08, Math.PI * 1.55, 1, gold[4]);
    arc(17, 43, 9, 11, -1.1, 1.1, 2, gold[1]);
    for (const [x, y] of [[30, 37], [38, 37], [34, 43], [42, 43], [46, 37]]) {
      arc(x, y, 4, 4, -Math.PI / 2, Math.PI / 2, 1, gold[1]);
      arc(x - 1, y, 4, 4, -Math.PI / 3, Math.PI / 4, 1, gold[4]);
    }
    E(17, 39, 4, 4, gold[1]); E(17, 39, 2.6, 2.6, "#ffedb0"); R(16, 39, 2, 2, K);
    L(9, 45, 15, 47, 2, gold[0]);
    Q([27, 53, 33, 49, 37, 53, 42, 48, 47, 53, 40, 58, 31, 57], "#5a280e");
    P("#8a4a10", () => {
      Q([31, 53, 35, 51, 37, 54, 41, 51, 44, 54, 39, 57, 33, 56], "#ffd23a");
      L(37, 55, 37, 58 + drip, 3, "#ffd23a");
      E(37, 59 + drip, 2.6, 2.4, "#ffd23a");
    });
    D(36, 58 + drip, "#fff6b0"); L(34, 53, 36, 53, 1, "#fff3a0");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiyaki_custard_16bit;
},
function(){
const earlobe_sparkle_16bit = (() => {
  // 耳たぶのほてり　12fps・36コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 36;
    const pl = (u, n) => u >= 0 && u < n ? Math.sin(Math.PI * u / n) : 0;
    const heat = Math.max(pl(t, 10), 0.75 * pl(t - 11, 10));
    const skin = ["#a8604c", "#d48a70", "#f2b394", "#ffd3b4", "#ffe9d2"];
    const red = ["#8c222e", "#c23a42", "#ea5a56", "#ff8a7c", "#ffb8a8"];
    const flush = f => (x, y) => {
      const r = Math.max(0, Math.min(1, 1.5 - Math.hypot(x - 34, (y - 57) * 1.2) / (11 + 9 * heat))) * (0.4 + 0.6 * heat);
      return (bay(x, y) < r ? red : skin)[f(x, y)];
    };
    P(K, () => { arc(36, 36, 27, 28, Math.PI * 0.98, Math.PI * 1.42, 4, "#5a3628"); arc(34, 38, 22, 29, Math.PI * 1.05, Math.PI * 1.3, 2, "#5a3628"); });
    arc(36, 36, 28, 29, Math.PI * 1.08, Math.PI * 1.36, 1, "#9a6a48");
    const earP = [24, 14, 33, 9, 46, 9, 55, 16, 60, 27, 58, 37, 51, 45, 47, 50, 46, 58, 40, 65, 31, 65, 25, 60, 23, 52, 22, 46, 18, 40, 17, 28, 19, 20];
    P(K, () => Q(earP, flush((x, y) => {
      const l = (x - 38) * 0.45 + (y - 34) * 0.55;
      return l < -12 ? 3 : l < 8 ? 2 : 1;
    })));
    arc(38, 29, 16, 15, Math.PI * 0.98, Math.PI * 2.12, 2, skin[1]);
    arc(38, 29, 18.5, 17.5, Math.PI * 1.08, Math.PI * 1.55, 1, skin[4]);
    E(33, 35, 9, 11, skin[1]);
    E(31, 37, 6, 7, skin[0]);
    arc(33, 33, 12, 14, -0.7, 1.45, 3, skin[3]);
    L(30, 26, 40, 24, 3, skin[3]); L(34, 32, 39, 26, 2, skin[3]);
    P(skin[0], () => E(23, 39, 4, 5.5, skin[2]));
    E(22, 37, 2, 2.5, skin[3]);
    E(32, 44, 3, 2, skin[0]);
    E(31, 56, 3, 4, flush(() => 4));
    if (heat > 0.3) {
      const g = heat * 4;
      arc(35, 55, 17 + g, 9 + g, 0.05, 0.7, 2, "#ff5258");
      arc(35, 55, 17 + g, 9 + g, Math.PI - 0.7, Math.PI - 0.05, 2, "#ff5258");
    }
    if (heat > 0.7) { L(52, 60, 55, 63, 1, "#ff8a7c"); L(18, 60, 15, 63, 1, "#ff8a7c"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earlobe_sparkle_16bit;
},
function(){
const bone_saw_medical_16bit = (() => {
  // 医療用骨のこぎり　12fps・24コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 24;
    const silver = ["#3c4464", "#737e9e", "#aab5d0", "#dbe4f6", "#ffffff"];
    const osc = Math.round(2.4 * Math.sin(t * Math.PI / 3));
    const at2 = (s, w) => [13 + 0.766 * s + 0.643 * w, 53 - 0.643 * s + 0.766 * w];
    const poly = list => list.flatMap(([s, w]) => at2(s, w));
    const sh = 20 + (t * 2.2) % 53;
    const pts = [[18 + osc, -4], [63 + osc, -4], [66 + osc, -1], [63 + osc, 3]];
    for (let s = 61; s > 20; s -= 4) pts.push([s + osc, 3], [s - 2 + osc, 7], [s - 3 + osc, 3]);
    pts.push([18 + osc, 3]);
    P(K, () => Q(poly(pts), (x, y) => {
      const s = (x - 13) * 0.766 - (y - 53) * 0.643, w = (x - 13) * 0.643 + (y - 53) * 0.766;
      if (s - w * 0.5 >= sh && s - w * 0.5 < sh + 4) return silver[4];
      return silver[w < -2 ? 3 : w < 1 ? 2 : w < 3.5 ? 1 : 2];
    }));
    L(...at2(22, -4), ...at2(50, -4), 2, silver[1]);
    const h = at2(8, 2);
    P(K, () => Q(poly([[-1, -3], [3, -7], [17, -7], [22, -4], [22, 5], [18, 9], [7, 11], [1, 9], [-2, 4]]), (x, y) => {
      if (Math.hypot(x - h[0], y - h[1]) < 5) return null;
      const w = (x - 13) * 0.643 + (y - 53) * 0.766;
      return silver[w < -4 ? 3 : w < 2 ? 2 : 1];
    }));
    arc(h[0], h[1], 5.6, 5.6, 0, Math.PI * 2, 1, silver[0]);
    arc(h[0], h[1], 6.6, 6.6, 0.1, 1.7, 1, silver[4]);
    L(...at2(3, -5), ...at2(17, -5), 1, silver[4]);
    for (const s of [15, 19]) { const q = at2(s, 1); E(q[0], q[1], 2, 2, silver[0]); D(q[0] - 1, q[1] - 1, silver[4]); }
    if (t % 12 < 4) { const q = at2(62 + osc, -7); L(q[0] - 2, q[1], q[0] + 2, q[1], 1, "#8fd0ff"); L(q[0], q[1] - 2, q[0], q[1] + 2, 1, "#8fd0ff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bone_saw_medical_16bit;
},
function(){
const electric_can_opener_16bit = (() => {
  // 卓上の電動缶切り　12fps・48コマ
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const metal = ["#4a5270", "#7f8aa8", "#b4bfd8", "#dfe7f7", "#ffffff"];
    const run = t < 30;
    const spin = run ? t % 12 : 0;
    const up = t < 30 ? 0 : t < 36 ? Math.sin((t - 30) / 6 * Math.PI * 0.62) / 0.93 : t < 44 ? 1 : 0;
    P(K, () => RR(34, 11, 25, 49, 5, grad(34, 30, 58, 30, ["#ffffff", "#f2f5ff", "#cfd6ea", "#9aa3c0"], 0)));
    P(K, () => RR(30, 56, 34, 9, 3, grad(30, 56, 30, 64, ["#e8edfb", "#b4bfd8", "#7f8aa8"], 0)));
    L(37, 16, 37, 52, 1, "#ffffff");
    RR(45, 30, 9, 13, 3, "#8c2030");
    RR(46, run ? 32 : 31, 7, 10, 2, run && t % 4 < 2 ? "#ff6a6a" : "#d8404a");
    R(47, run ? 33 : 32, 2, 3, "#ffb0b0");
    for (let y = 47; y < 54; y += 2) R(43, y, 12, 1, "#8893b6");
    P(K, () => L(38, 13, 22, 12, 4, metal[2]));
    P(K, () => RR(13, 10, 14, 7, 2, "#d8404a"));
    R(14, 11, 11, 1, "#ff8a8a"); R(14, 15, 12, 2, metal[3]);
    P(K, () => {
      E(20, 55, 10, 4, metal[1]);
      R(10, 31, 21, 25, cyl(20, 11, metal, 0));
      E(20, 31, 10, 3.5, t >= 30 && t < 44 ? metal[0] : metal[3]);
    });
    R(10, 37, 21, 15, (x) => {
      const edge = x < 13 || x > 27;
      return (x + spin) % 12 < 6 ? (edge ? "#a83028" : "#e8503c") : (edge ? "#d8b878" : "#fff0c0");
    });
    for (let k = -1; k < 3; k++) {
      const x = 18 + k * 12 - spin;
      if (x > 11 && x < 29) { E(x, 44, 2.5, 2.5, "#4fae4a"); D(x - 1, 43, "#b6ec7a"); }
    }
    E(20, 55, 9, 2, metal[2]);
    if (t >= 30 && t < 44) E(20, 31, 7, 2, "#d99c3c");
    P(K, () => E(20, 30 - up * 11, 10, 3.2, metal[3]));
    arc(20, 30 - up * 11, 6, 1.6, 0, Math.PI * 2, 1, metal[1]);
    P(K, () => RR(28, 19, 13, 10, 3, grad(28, 19, 40, 28, ["#dfe7f7", "#b4bfd8", "#737e9e"], 0)));
    E(29, 28, 3.5, 3.5, metal[0]);
    const a = run ? t * Math.PI / 6 : 0;
    L(29 - Math.cos(a) * 3, 28 - Math.sin(a) * 3, 29 + Math.cos(a) * 3, 28 + Math.sin(a) * 3, 1, metal[3]);
    L(29 + Math.sin(a) * 3, 28 - Math.cos(a) * 3, 29 - Math.sin(a) * 3, 28 + Math.cos(a) * 3, 1, metal[3]);
    if (t >= 36 && t < 42) { L(9, 19, 11, 20, 1, "#ffb020"); L(29, 16, 31, 15, 1, "#ffb020"); L(9, 25, 11, 23, 1, "#ffb020"); }
    if (run && t % 6 < 3) { L(7, 39, 7, 44, 1, "#8893b6"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_can_opener_16bit;
},
function(){
const chinese_checkers_16bit = (() => {
  // 星形の六角盤ゲーム　12fps・48コマ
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
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const star = [];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 16.8 : 29;
      star.push(36 + Math.cos(a) * r, 35 + Math.sin(a) * r * 0.94);
    }
    P(K, () => {
      Q(star.map((v, i) => i % 2 ? v + 3 : v), "#7a4520");
      Q(star, (x, y) => {
        const l = (x - 36) + (y - 35);
        const g = (y + Math.round(Math.sin(x * 0.2) * 1.5)) % 7 === 0;
        return g ? "#b9783a" : l < -14 ? "#f0c078" : l < 16 ? "#dca25a" : "#c88a48";
      });
    });
    for (let r = -3; r <= 3; r++) {
      for (let c = -3; c <= 3; c++) {
        if (Math.abs(r + c) > 3) continue;
        const x = 36 + c * 6 + r * 3, y = 35 + r * 5;
        E(x, y, 1.4, 1.2, "#7a4520"); D(x, y + 2, "#f6d090");
      }
    }
    const inks = [["#c88a1a", "#ffd23c", "#fff6a0"], ["#2a6a2a", "#4fae4a", "#b6ec7a"], ["#9a96b0", "#e8e6f4", "#ffffff"], ["#8c2028", "#e0404a", "#ffa0a0"], ["#22489a", "#3b78e0", "#a8d0ff"], ["#56287a", "#9050c0", "#e0b0ff"]];
    const marble = (x, y, c, r) => {
      P(K, () => E(x, y, r, r, c[1]));
      D(x + 1, y + 1, c[0]); D(x, y + 1, c[0]); R(Math.round(x) - 1, Math.round(y) - 1, 1, 1, c[2]);
    };
    const ang = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, Math.PI / 2, Math.PI * 5 / 6, -Math.PI * 5 / 6];
    ang.forEach((a, k) => {
      const ux = Math.cos(a), uy = Math.sin(a) * 0.94;
      marble(36 + ux * 24, 35 + uy * 24, inks[k], 2.4);
      marble(36 + ux * 19 - uy * 4, 35 + uy * 19 + ux * 4, inks[k], 2.4);
      marble(36 + ux * 19 + uy * 4, 35 + uy * 19 - ux * 4, inks[k], 2.4);
    });
    marble(33, 43, inks[4], 2.6); marble(33, 33, inks[1], 2.6);
    const A = [36, 48], B = [30, 38], C = [36, 28];
    let from = A, to = A, u = 0, hi = 9;
    if (t >= 6 && t < 16) { from = A; to = B; u = (t - 6) / 10; }
    else if (t >= 16 && t < 20) { from = to = B; }
    else if (t >= 20 && t < 30) { from = B; to = C; u = (t - 20) / 10; }
    else if (t >= 30 && t < 36) { from = to = C; }
    else if (t >= 36 && t < 46) { from = C; to = A; u = (t - 36) / 10; hi = 12; }
    const hx = from[0] + (to[0] - from[0]) * u, hy = from[1] + (to[1] - from[1]) * u, hop = Math.sin(Math.PI * u) * hi;
    E(hx + 1, hy + 2, 3, 1.6, "#7a4520");
    marble(hx, hy - hop, inks[3], 3.4);
    if (hop < 1) { D(hx - 5, hy - 3, "#fff6d0"); if (t % 8 < 4) { D(hx + 5, hy - 3, "#fff6d0"); D(hx, hy - 6, "#fff6d0"); } }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_checkers_16bit;
},
function(){
const brass_ruler_16bit = (() => {
  // 真鍮の三角定規セット　12fps・48コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const brass = ["#7a4c14", "#a87824", "#d8a838", "#f6cf58", "#fff2b0"];
    const slide = Math.round(3 * Math.sin(t * Math.PI / 24));
    const sweep = 14 + t * 3;
    const face = (hole, a, b) => (x, y) => {
      if (inP(hole, x, y)) return null;
      const d = x + y - sweep;
      if (d >= 0 && d < 4) return "#ffffff";
      if (d >= -3 && d < 0) return brass[4];
      return (x - y) % 23 === 0 ? brass[4] : (x + y < 68 ? a : b);
    };
    const h1 = [16, 52, 16, 31, 37, 52];
    P(K, () => Q([9, 14, 56, 61, 9, 61], face(h1, brass[3], brass[2])));
    L(16, 31, 37, 52, 1, brass[0]); L(16, 31, 16, 52, 1, brass[0]); L(16, 52, 37, 52, 1, brass[4]);
    for (let x = 12; x < 50; x += 3) L(x, 60, x, (x % 9 === 3) ? 55 : 57, 1, brass[0]);
    for (let y = 22; y < 56; y += 4) L(10, y, 12, y, 1, brass[0]);
    L(11, 19, 51, 59, 1, brass[4]);
    at(slide, 0, () => {
      const h2 = [47, 57, 57, 57, 57, 40];
      P(K, () => Q([63, 20, 63, 64, 37, 64], (x, y) => {
        if (inP(h2, x, y)) return null;
        const d = x + y - sweep - 6;
        if (d >= 0 && d < 4) return "#ffffff";
        return x + y < 104 ? "#ecc250" : "#c89630";
      }));
      L(62, 24, 39, 62, 1, brass[4]);
      L(47, 57, 57, 40, 1, brass[0]); L(57, 40, 57, 57, 1, brass[4]); L(47, 57, 57, 57, 1, brass[4]);
      for (let x = 40; x < 62; x += 3) L(x, 63, x, (x % 9 === 4) ? 59 : 61, 1, brass[0]);
    });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_16bit;
},
function(){
const shoe_bench_16bit = (() => {
  // 靴収納ベンチ　12fps・48コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const wood = ["#5a2e18", "#8a4c24", "#b8733a", "#dc9c54", "#f6c478"];
    const sink = t < 12 ? 0 : t < 16 ? Math.round((t - 12) * 0.75) : t < 28 ? 3 : t < 34 ? Math.round(3 - (t - 28) / 2) : t < 38 ? -1 : 0;
    R(14, 32, 44, 31, "#4a2818");
    for (let x = 21; x < 56; x += 9) R(x, 32, 1, 31, "#3a1c10");
    P(K, () => R(8, 31, 7, 34, grad(8, 40, 15, 40, [wood[3], wood[2], wood[1]], 0)));
    P(K, () => R(57, 31, 7, 34, grad(57, 40, 64, 40, [wood[3], wood[2], wood[1]], 0)));
    P(K, () => R(15, 45, 42, 4, wood[3])); R(15, 47, 42, 2, wood[1]);
    P(K, () => R(15, 60, 42, 4, wood[3])); R(15, 62, 42, 2, wood[1]);
    const shoe = (x, y, c) => {
      P(K, () => {
        Q([x, y + 1, x + 6, y, x + 9, y + 4, x + 15, y + 5, x + 17, y + 8, x + 17, y + 10, x, y + 10], c[1]);
      });
      R(x, y + 9, 17, 2, "#fff4e4"); L(x + 1, y + 2, x + 5, y + 1, 1, "#2a1420");
      L(x + 2, y + 4, x + 6, y + 3, 1, c[2]); L(x + 8, y + 4, x + 10, y + 7, 1, "#ffffff"); L(x + 10, y + 5, x + 12, y + 7, 1, "#ffffff");
      R(x + 1, y + 7, 6, 2, c[0]); D(x + 14, y + 6, c[2]);
    };
    const red = ["#8c1e28", "#e03c3c", "#ff8a7c"], blue = ["#1e3a8a", "#3468e0", "#8ab4ff"];
    shoe(17, 34, red); shoe(38, 34, red);
    shoe(17, 49, blue); shoe(38, 49, blue);
    P(K, () => R(7, 27, 58, 5, wood[3])); R(7, 27, 58, 1, wood[4]); R(7, 30, 58, 2, wood[1]);
    const top = 14 + sink;
    P(K, () => RR(9, top, 54, 27 - top, 5, grad(20, top, 20, 27, ["#9ae8d0", "#4fc0a8", "#2e8c82"], 0.5)));
    L(14, 23, 58, 23, 1, "#24706c");
    for (const x of [20, 36, 52]) { const y = top + 4; E(x, y, 1.5, 1.2, "#1e5a58"); D(x - 1, y - 1, "#c8fff0"); L(x - 4, y + 1, x - 2, y, 1, "#2e8c82"); L(x + 2, y, x + 4, y + 1, 1, "#2e8c82"); }
    if (sink >= 3) { L(8, 11, 11, 14, 1, "#8893b6"); L(64, 11, 61, 14, 1, "#8893b6"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoe_bench_16bit;
},
function(){
const wilson_cloud_chamber_16bit = (() => {
  // 卓上の霧箱観察盤　12fps・48コマ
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
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const metal = ["#2e3450", "#4e5678", "#7a84a8", "#b0bad8", "#e4ecff"];
    P(K, () => {
      E(36, 50, 29, 14, cyl(36, 29, metal, 0));
      R(7, 41, 59, 10, cyl(36, 29, metal, 0));
      E(36, 41, 29, 14, grad(16, 30, 56, 52, [metal[4], metal[3], metal[2]], 0));
    });
    E(36, 41, 25.5, 11.5, metal[1]);
    E(36, 41.5, 24, 10.5, "#12121e");
    const inDisc = (x, y) => ((x - 36) / 24) ** 2 + ((y - 41.5) / 10.5) ** 2 < 0.97;
    const ph = t * Math.PI / 24;
    [[22, 40, 9, 4], [34, 36, 8, 3], [48, 40, 10, 4], [30, 46, 10, 3], [44, 47, 8, 3]].forEach(([x, y, rx, ry], i) => {
      const cx = x + Math.sin(ph + i * 1.7) * 3, cy = y + Math.cos(ph + i) * 1;
      E(cx, cy, rx, ry, (px, py) => {
        if (!inDisc(px, py)) return null;
        const d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2;
        return bay(px, py) < 0.95 - d * 0.7 ? (d < 0.22 ? "#b4b8d4" : "#6c7094") : null;
      });
    });
    const track = (x0, y0, x1, y1, a, b) => {
      const k = (t - a + 48) % 48;
      if (k >= b) return;
      const u = Math.min(1, (k + 1) / 4), fade = Math.min(1, (b - k) / 6);
      L(x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1, (x, y) => bay(x, y) < fade ? "#ffffff" : null);
      if (k < 8) L(x0, y0 + 1, x0 + (x1 - x0) * u, y0 + 1 + (y1 - y0) * u, 1, (x, y) => bay(x, y) < 0.5 ? "#c8d0f0" : null);
    };
    track(18, 37, 40, 48, 2, 18);
    track(53, 36, 33, 44, 14, 18);
    track(22, 46, 50, 39, 26, 16);
    track(45, 50, 40, 34, 36, 16);
    track(26, 34, 31, 44, 42, 12);
    arc(36, 27, 25, 10, 0, Math.PI * 2, 1, "#a8c8f0");
    arc(36, 27, 25, 10, Math.PI * 1.1, Math.PI * 1.45, 2, "#ffffff");
    L(11, 27, 11, 41, 1, "#a8c8f0"); L(61, 27, 61, 41, 1, "#a8c8f0");
    L(15, 34, 15, 37, 1, "#ffffff");
    E(36, 59, 2.4, 2, t % 12 < 6 ? "#5cff8a" : "#1f7a48");
    R(22, 57, 6, 2, metal[0]); R(45, 57, 6, 2, metal[0]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wilson_cloud_chamber_16bit;
},
function(){
const oscilloscope_mini_16bit = (() => {
  // 携帯ミニオシロスコープ　12fps・48コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const body = ["#1c1f2c", "#31364a", "#4a5170", "#6e769a"];
    const m = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 40 ? 1 : 1 - (t - 40) / 8;
    P(K, () => arc(36, 16, 15, 7, Math.PI, Math.PI * 2, 3, body[3]));
    P(K, () => { R(13, 58, 9, 7, body[1]); R(50, 58, 9, 7, body[1]); });
    P(K, () => RR(7, 15, 58, 46, 6, grad(20, 15, 40, 60, [body[3], body[2], body[1]], 0)));
    R(11, 17, 50, 1, body[3]);
    RR(10, 19, 40, 31, 3, "#10121c");
    RR(12, 21, 36, 27, 2, "#0b2a1c");
    for (let x = 18; x < 48; x += 6) for (let y = 22; y < 48; y += 2) D(x, y, "#1e5a3a");
    for (let y = 28; y < 48; y += 7) for (let x = 13; x < 48; x += 2) D(x, y, "#1e5a3a");
    const cyc = 1.5 + 2 * m, wave = x => 34.5 + 9 * Math.sin((x - 12) * Math.PI * 2 * cyc / 36 - t * Math.PI / 6);
    for (let x = 13; x < 46; x++) {
      L(x, wave(x) + 1, x + 1, wave(x + 1) + 1, 1, "#22955a");
      L(x, wave(x), x + 1, wave(x + 1), 1, "#62ff94");
    }
    D(46, wave(46), "#e8fff0");
    const knob = (x, y, r, a) => {
      P(K, () => E(x, y, r, r, ball(x, y, r, r, ["#737e9e", "#aab5d0", "#dbe4f6", "#ffffff"], 0)));
      L(x, y, x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), 2, "#e0503c");
    };
    knob(57, 27, 5, -2.4 + m * 3.2);
    knob(57, 40, 4, -0.8);
    E(17, 55, 2.5, 2.5, "#ff6a5a"); E(25, 55, 2.5, 2.5, "#ffd23c");
    RR(32, 53, 17, 5, 2, "#10121c"); R(34, 54, 13, 2, body[3]);
    E(57, 53, 2.5, 2.5, "#10121c"); E(57, 53, 1.4, 1.4, t % 8 < 4 ? "#62ff94" : "#1e5a3a");
    L(13, 23, 20, 23, 1, "#3a7a58"); D(13, 24, "#3a7a58");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oscilloscope_mini_16bit;
},
function(){
const parcel_locker_16bit = (() => {
  // 街角の宅配ロッカー　12fps・48コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    const blue = ["#3c86b8", "#72c0e4", "#b4e6fa"], white = ["#a8b4d0", "#eaf0fc", "#ffffff"];
    P(K, () => R(11, 61, 50, 5, "#4a5270"));
    P(K, () => R(9, 14, 54, 49, "#5898c0"));
    P(K, () => RR(6, 7, 60, 9, 3, grad(6, 7, 6, 15, [blue[2], blue[1], blue[0]], 0)));
    const door = (x, y, w, h, c) => {
      R(x - 1, y - 1, w + 2, h + 2, "#2a4a70");
      R(x, y, w, h, c[1]); R(x, y, w, 1, c[2]); R(x, y, 1, h, c[2]); R(x, y + h - 2, w, 2, c[0]); R(x + w - 1, y, 1, h, c[0]);
      R(x + w - 4, y + (h >> 1) - 2, 2, 5, "#4a5270"); D(x + w - 4, y + (h >> 1) - 2, "#dbe4f6");
      R(x + 3, y + 3, 5, 1, c[0]);
    };
    door(11, 18, 15, 21, blue); door(11, 42, 15, 17, white);
    door(29, 18, 14, 11, white); door(29, 48, 14, 11, blue);
    door(46, 18, 15, 11, blue); door(46, 32, 15, 27, white);
    if (open === 0) door(29, 32, 14, 13, white);
    else {
      R(28, 31, 16, 15, "#1c2036");
      R(31, 35, 11, 10, "#b87a3c"); R(31, 35, 11, 2, "#dca45c"); R(40, 37, 2, 8, "#8a5424");
      R(35, 35, 2, 10, "#f0d490"); R(38, 40, 3, 3, "#fff4d6");
      const x = 29 + Math.round(14 - open * 10);
      P(K, () => Q([23 + (1 - open) * 6, 32 - open * 3, 29, 32, 29, 45, 23 + (1 - open) * 6, 45 + open * 4], white[0]));
      if (open < 0.6) P(K, () => Q([29, 32, x, 32 - open * 4, x, 45 + open * 4, 29, 45], white[1]));
      R(24, 36, 2, 5, "#4a5270");
    }
    E(36, 11, 2.5, 2, "#1c2036"); E(36, 11, 1.4, 1.2, open > 0 ? "#62ff94" : (t % 8 < 4 ? "#ffd23c" : "#8a6a1c"));
    R(12, 10, 14, 2, "#ffffff"); R(47, 10, 10, 2, "#ffffff");
    if (t >= 10 && t < 17) { L(46, 31, 48, 29, 1, "#fff6a0"); L(46, 38, 49, 38, 1, "#fff6a0"); L(46, 45, 48, 47, 1, "#fff6a0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parcel_locker_16bit;
}
]);
