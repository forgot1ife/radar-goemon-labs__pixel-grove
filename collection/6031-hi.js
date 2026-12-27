window.pixelBatch("6031-hi",[
function(){
const taiyaki_custard_hi = (() => {
  // 焼きたての鯛焼き　12fps・32コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const crust = ["#4e2006", "#76360a", "#a05410", "#c6761a", "#e29a2a", "#f6bc44", "#ffd870", "#fff0ae"];
    const cust = ["#b86a08", "#de9410", "#f8bc20", "#ffd838", "#ffee70", "#fffac0"];
    const drip = Math.round(4 + 4 * Math.sin(t * Math.PI / 16));
    for (let k = 0; k < 3; k++) {
      const ph = (t + k * 11) % 32;
      if (ph >= 28) continue;
      const x0 = 46 + k * 30, y0 = 58 - ph * 1.3, dens = ph < 16 ? 0.9 : (28 - ph) / 14;
      for (let i = 0; i < 10; i++) {
        const x = x0 + Math.sin((i + ph) * 0.42 + k) * 4.5, y = y0 - i * 1.7;
        if (y > 18) E(x, y, 3.2 - i * 0.2, 2, (px, py) => bay(px, py) < dens - i * 0.05 ? (px < x ? "#ffffff" : "#c8d4ec") : null);
      }
    }
    warp("fish", () => {
      P("#3a1604", () => Q([106, 94, 134, 68, 148, 58, 140, 80, 137, 95, 142, 112, 149, 130, 132, 120], grad(106, 80, 148, 116, [crust[5], crust[4], crust[3], crust[2]], 0.9)), 2);
      for (let i = -4; i <= 4; i++) { L(111, 95 + i * 2, 138, 94 + i * 8, 1, crust[2]); L(111, 94 + i * 2, 137, 93 + i * 8, 1, crust[6]); }
      P("#3a1604", () => Q([54, 70, 68, 58, 88, 52, 100, 62, 108, 76], grad(70, 54, 86, 74, [crust[6], crust[4], crust[3]], 0.9)), 2);
      for (let i = 0; i < 6; i++) L(62 + i * 7, 70, 70 + i * 6, 56 + i, 1, crust[2]);
      P("#3a1604", () => Q([64, 122, 80, 135, 96, 134, 105, 116], crust[3]), 2);
      const body = ball(70, 96, 54, 37, crust, 0.9);
      P("#3a1604", () => E(70, 97, 52, 35, (x, y) => {
        const n = hash(x >> 2, y >> 2), base = body(x, y), i = crust.indexOf(base);
        return n > 0.84 ? crust[Math.max(0, i - 1)] : base;
      }), 2);
      arc(70, 97, 46.5, 29.5, 0, Math.PI * 2, 2, crust[2]);
      arc(70, 95, 46.5, 29.5, Math.PI * 1.05, Math.PI * 1.6, 1.5, crust[7]);
      arc(70, 99, 46.5, 29.5, 0.1, 1.5, 1, crust[5]);
      arc(39, 97, 20, 25, -1.1, 1.1, 3, crust[2]);
      arc(36, 97, 20, 25, -1.0, 1.0, 1.5, crust[6]);
      for (const [x, y] of [[68, 83], [86, 83], [59, 97], [77, 97], [95, 97], [68, 111], [86, 111]]) {
        E(x, y, 7, 8, ball(x + 3, y, 9, 10, [crust[3], crust[4], crust[5], crust[6]], 0.9));
        arc(x, y, 9.5, 9.5, -Math.PI / 2, Math.PI / 2, 2, crust[2]);
        arc(x, y, 7.5, 7.5, -Math.PI / 3, Math.PI / 4, 1, crust[7]);
      }
      E(38, 87, 11.5, 11.5, crust[2]); E(38, 87, 9.5, 9.5, ball(38, 87, 10, 10, cust.slice(2), 0.7));
      E(38, 87, 5.5, 5.5, "#4e2006"); E(38, 88, 3.5, 3.5, "#2a1004"); E(36, 85, 2, 2, "#ffffff");
      arc(38, 87, 12.5, 12.5, 3.4, 5.2, 1.5, crust[7]);
      L(19, 102, 27, 106, 4, crust[1]); L(27, 106, 36, 104, 2, crust[1]); L(19, 99, 28, 102, 1.5, crust[6]);
    });
    P("#3a1604", () => Q([58, 122, 66, 116, 73, 110, 80, 119, 92, 108, 98, 115, 104, 118, 89, 131, 74, 133, 66, 128], "#6a2c08"), 1);
    L(62, 121, 70, 113, 1.5, crust[6]); L(94, 110, 103, 117, 1.5, crust[6]);
    P("#8a4a04", () => {
      Q([65, 121, 73, 115, 80, 123, 90, 113, 98, 119, 88, 128, 74, 129], ball(78, 117, 22, 14, cust, 0.8));
      L(81, 123, 81, 129 + drip, 8, cyl(81, 4.5, cust, 0.8));
      E(81, 131 + drip, 6.5, 6, ball(81, 131 + drip, 7, 6.5, cust, 0.8));
    }, 2);
    E(78, 128 + drip, 1.6, 2.6, "#fffdf0"); L(70, 120, 74, 118, 2, "#fffac0"); L(87, 119, 91, 116, 1.5, "#fffac0");
    if (t % 16 < 8) { L(96, 129, 102, 129, 1, "#fff6b0"); L(99, 126, 99, 132, 1, "#fff6b0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiyaki_custard_hi;
},
function(){
const earlobe_sparkle_hi = (() => {
  // 耳たぶのほてり　12fps・36コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const pl = (u, n) => u >= 0 && u < n ? Math.sin(Math.PI * u / n) : 0;
    const heat = Math.max(pl(t, 10), 0.75 * pl(t - 11, 10));
    const skin = ["#8a463a", "#ae6450", "#cc8468", "#e6a282", "#f8bd9c", "#ffd2b4", "#ffe4cc", "#fff1e2"];
    const red = ["#741a2a", "#9c2a36", "#c43e46", "#e25a58", "#f8786e", "#ff9a8c", "#ffbcae", "#ffdcd2"];
    const ear = [54, 32, 65, 23, 78, 19, 100, 20, 116, 28, 129, 43, 136, 61, 133, 83, 124, 96, 112, 104, 106, 114, 104, 131, 91, 147, 72, 148, 58, 137, 53, 121, 51, 105, 41, 91, 37, 72, 40, 52, 45, 41];
    const hair = ["#22120c", "#3a2014", "#56301c", "#784626", "#9c6434", "#c08c50"];
    warp("hair", () => {
      P("#160a06", () => { arc(82, 84, 64, 66, Math.PI * 0.98, Math.PI * 1.45, 9, hair[1]); arc(76, 86, 52, 68, Math.PI * 1.04, Math.PI * 1.28, 5, hair[2]); });
      for (let i = 0; i < 10; i++) arc(82 + (i % 4), 84, 68 - i, 70 - i * 1.1, Math.PI * (1.0 + i * 0.012), Math.PI * (1.42 - i * 0.014), 1, hair[2 + (i * 2) % 4]);
    });
    const l = (x, y) => (x - 82) / 58 * 0.5 + (y - 78) / 66 * 0.62;
    const tint = (idx) => (x, y) => {
      const d = Math.hypot(x - 76, (y - 128) * 1.15);
      const amt = Math.max(0, Math.min(1, 1.45 - d / (26 + 18 * heat))) * (0.38 + 0.62 * heat);
      const i = Math.max(0, Math.min(7, Math.floor(idx(x, y) + (bay(x, y) - 0.47) * 0.9 + 0.5)));
      return (bay(x + 2, y + 1) < amt ? red : skin)[i];
    };
    P("#4a1c18", () => Q(ear, tint((x, y) => 4.7 - Math.max(-0.4, l(x, y)) * 3.6 - (hash(x, y) > 0.95 ? 0.6 : 0))), 2);
    arc(85, 66, 38, 36, Math.PI * 0.99, Math.PI * 2.13, 4, tint((x, y) => 2.6 - l(x, y)));
    arc(85, 66, 43, 41, Math.PI * 1.05, Math.PI * 1.55, 2, tint(() => 6.8));
    arc(85, 66, 34, 32, Math.PI * 1.02, Math.PI * 2.05, 1.5, skin[1]);
    E(75, 79, 21, 26, tint((x, y) => 2.4 + (x - 66) / 16 - (y - 79) / 40));
    E(69, 83, 14, 16, tint((x, y) => 1.0 + (x - 60) / 12 + (y - 83) / 30));
    E(66, 85, 8.5, 10.5, ball(62, 80, 14, 16, ["#4a1a18", "#6a2a22", "#8a3e30"], 0.8));
    arc(75, 75, 29, 33, -0.75, 1.5, 6, tint((x, y) => 5.6 - (y - 75) / 30));
    arc(75, 75, 25, 29, -0.7, 1.35, 2, tint(() => 2.2));
    arc(75, 75, 32, 36, -0.6, 1.2, 1.5, tint(() => 6.6));
    L(68, 58, 91, 54, 8, tint(() => 5.4)); L(68, 54, 90, 50, 2, tint(() => 2.0)); L(75, 71, 90, 60, 4, tint(() => 2.4));
    P("#8a463a", () => E(52, 89, 9.5, 12.5, ball(52, 89, 11, 14, skin.slice(2), 0.8)), 1);
    arc(50, 90, 5, 8, -1.2, 1.3, 1.5, skin[2]); E(49, 85, 2.4, 3, skin[7]);
    arc(73, 98, 10, 7, 0.2, 2.6, 2.5, tint(() => 2.0));
    E(76, 128, 15, 13, tint((x, y) => 6.2 - Math.hypot(x - 71, y - 122) / 6));
    E(69, 121, 4, 3, heat > 0.5 ? "#ffd0c4" : "#fff1e2");
    if (heat > 0.6) for (const [x, y] of [[88, 130], [66, 136], [83, 141]]) { L(x - 3, y, x + 3, y, 1, "#ffe0d8"); L(x, y - 3, x, y + 3, 1, "#ffe0d8"); }
    if (heat > 0.25) {
      const g = heat * 8;
      for (const [a, b] of [[0.0, 0.65], [Math.PI - 0.65, Math.PI]]) {
        arc(79, 122, 36 + g, 21 + g, a, b, 2.5, (x, y) => bay(x, y) < heat + 0.3 ? "#f2545a" : null);
        arc(79, 122, 44 + g, 27 + g, a + 0.08, b - 0.08, 1.5, (x, y) => bay(x, y) < heat - 0.1 ? "#ff9488" : null);
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earlobe_sparkle_hi;
},
function(){
const bone_saw_medical_hi = (() => {
  // 医療用骨のこぎり　12fps・24コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const t = frame % 24;
    const steel = ["#1e2440", "#353e60", "#545f84", "#7a86a8", "#a2adc8", "#c6cfe2", "#e4eaf6", "#ffffff"];
    const osc = 5 * Math.sin(t * Math.PI / 3);
    const at2 = (s, w) => [30 + 0.766 * s + 0.643 * w, 121 - 0.643 * s + 0.766 * w];
    const poly = list => list.flatMap(([s, w]) => at2(s, w));
    const sh = 46 + (t * 5) % 120;
    const sOf = (x, y) => (x - 30) * 0.766 - (y - 121) * 0.643, wOf = (x, y) => (x - 30) * 0.643 + (y - 121) * 0.766;
    const pts = [[41 + osc, -10], [143 + osc, -10], [151 + osc, -3], [143 + osc, 6]];
    for (let s = 138; s > 46; s -= 7) pts.push([s + osc, 6], [s - 2 + osc, 16], [s - 6 + osc, 6]);
    pts.push([41 + osc, 6]);
    P("#141a30", () => Q(poly(pts), (x, y) => {
      const s = sOf(x, y), w = wOf(x, y), ss = s - osc;
      let v = w < -7 ? 6 : w < -3 ? 4.6 - (w + 7) * 0.1 : w < 3 ? 3.4 + (w + 3) * 0.3 : w < 6 ? 5.5 : 2.6 + (((ss + w * 0.4) % 7 + 7) % 7) * 0.55;
      v += (hash((ss / 9) | 0, (w * 2) | 0) - 0.5) * 0.9;
      if (s >= sh && s < sh + 8) v += 3;
      if (s >= sh + 11 && s < sh + 14) v += 1.5;
      return steel[Math.max(0, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.8 + 0.5)))];
    }), 2);
    L(...at2(50, -10), ...at2(116, -10), 6, steel[3]); L(...at2(50, -12), ...at2(116, -12), 1, steel[7]); L(...at2(50, -7), ...at2(116, -7), 1, steel[1]);
    L(...at2(46, 6), ...at2(140 + osc, 6), 1, steel[7]);
    for (const s of [62, 86, 108]) { const q = at2(s, -10); E(q[0], q[1], 2.4, 2.4, steel[1]); E(q[0] - 0.5, q[1] - 0.5, 1.4, 1.4, steel[6]); }
    const h = at2(17, 4), hr = (x, y) => Math.hypot(x - h[0], y - h[1]);
    P("#141a30", () => Q(poly([[-4, -6], [1, -13], [9, -17], [38, -16], [50, -10], [50, 11], [42, 20], [30, 21], [16, 26], [3, 23], [-6, 11]]), (x, y) => {
      if (hr(x, y) < 11) return null;
      const w = wOf(x, y);
      return pick(steel, Math.max(0, Math.min(1, w < -10 ? 0.88 : 0.68 - (w + 10) / 52 + (w > 18 ? 0.2 : 0))), x, y, 0.9);
    }), 2);
    arc(h[0], h[1], 12, 12, 0, Math.PI * 2, 3, steel[1]);
    arc(h[0], h[1], 13, 13, 0.0, 2.0, 1.5, steel[7]);
    arc(h[0], h[1], 15, 15, 3.2, 4.9, 1.5, steel[6]);
    L(...at2(8, -13), ...at2(38, -12), 2, steel[7]);
    for (let s = 28; s <= 46; s += 4) { L(...at2(s, 8), ...at2(s - 4, 17), 2, steel[1]); L(...at2(s + 1.5, 8), ...at2(s - 2.5, 17), 1, steel[6]); }
    for (const s of [33, 43]) {
      const q = at2(s, -2);
      E(q[0], q[1], 4.6, 4.6, steel[1]); E(q[0], q[1], 3.4, 3.4, ball(q[0], q[1], 3.4, 3.4, steel.slice(2), 0.6)); L(q[0] - 2, q[1] + 2, q[0] + 2, q[1] - 2, 1, steel[0]);
    }
    if (t % 12 < 6) {
      const q = at2(140 + osc, -18), s = t % 12 < 3 ? 5 : 9;
      L(q[0] - s, q[1], q[0] + s, q[1], 1, "#6cb4f4"); L(q[0], q[1] - s, q[0], q[1] + s, 1, "#6cb4f4");
      L(q[0] - s / 2, q[1], q[0] + s / 2, q[1], 1, "#d4f0ff"); L(q[0], q[1] - s / 2, q[0], q[1] + s / 2, 1, "#d4f0ff"); E(q[0], q[1], 1.8, 1.8, "#ffffff");
    }
    for (let i = 0; i < 2; i++) L(...at2(72 + i * 16 - osc, 25), ...at2(83 + i * 16 - osc, 25), 1.5, i ? steel[3] : steel[4]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bone_saw_medical_hi;
},
function(){
const electric_can_opener_hi = (() => {
  // 卓上の電動缶切り　12fps・48コマ
  const S = 164;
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const enamel = ["#7c84a4", "#9ea8c4", "#bec8de", "#d8e0f0", "#ecf1fa", "#f9fbff", "#ffffff"];
    const chrome = ["#283052", "#48527a", "#707ca2", "#9aa6c4", "#c4cee2", "#e6ecf8", "#ffffff"];
    const run = t < 30;
    const spin = run ? (t * 2) % 26 : 0;
    const up = t < 30 ? 0 : t < 36 ? Math.sin((t - 30) / 6 * Math.PI * 0.62) / 0.93 : t < 44 ? 1 : 0;
    warp("body", () => {
      P("#2a3050", () => RR(78, 26, 56, 110, 13, (x, y) => {
        const u = (x - 78) / 56;
        return pick(enamel, u < 0.08 ? 0.6 : u < 0.2 ? 1 : u < 0.62 ? 0.75 : u < 0.72 ? 0.55 : u < 0.93 ? 0.35 : 0.55, x, y, 0.9);
      }), 2);
      P("#1c2240", () => RR(68, 128, 78, 20, 7, grad(68, 128, 68, 148, [chrome[6], chrome[4], chrome[3], chrome[2], chrome[1]], 0.9)), 2);
      L(74, 130, 138, 130, 1, chrome[6]); for (const x of [75, 136]) RR(x, 147, 7, 3, 1, "#2a2a3c");
      L(92, 30, 92, 120, 1.5, "#ffffff");
      for (let y = 106; y < 122; y += 4) { L(97, y, 123, y, 1.5, enamel[1]); L(97, y + 1.5, 123, y + 1.5, 1, "#ffffff"); }
      RR(101, 68, 22, 30, 7, "#7a1c2c"); RR(103, 70, 18, 26, 6, "#3c0c18");
      RR(98, 36, 26, 14, 3, "#2a3050"); RR(100, 38, 22, 10, 2, "#8cd0e8"); L(102, 39, 110, 39, 1, "#e0f8ff");
      P("#1c2240", () => L(88, 32, 50, 29, 9, grad(60, 25, 60, 36, chrome.slice(1), 0.8)), 2);
      P("#4a0c18", () => RR(28, 22, 33, 17, 5, grad(28, 22, 28, 39, ["#ffb0a8", "#f4605c", "#d83440", "#a81c30", "#781428"], 0.9)), 2);
      L(33, 25, 54, 25, 2, "#ffd8d0");
      R(31, 36, 27, 3, chrome[4]); R(31, 38, 27, 1, chrome[1]);
    });
    RR(104, run ? 75 : 71, 16, 18, 4, grad(104, 71, 120, 93, run && t % 4 < 2 ? ["#ffd0c8", "#ff8478", "#f4485c", "#c4283c"] : ["#ffa8a0", "#ec5058", "#c82c40", "#981c30"], 0.8));
    L(108, run ? 78 : 74, 114, run ? 78 : 74, 1.5, "#ffffff"); E(112, run ? 86 : 82, 3, 3, "#ffdcd4");
    E(111, 43, 2, 2, run && t % 6 < 3 ? "#1c8a4c" : "#2a6a7a");
    P("#161c38", () => {
      E(45, 126, 25, 9, chrome[1]);
      R(20, 71, 51, 55, cyl(45, 26, chrome.slice(1), 0.8));
      E(45, 71, 25, 8.5, t >= 30 && t < 44 ? chrome[1] : chrome[4]);
    }, 2);
    const label = ["#8a1420", "#b42428", "#da3c32", "#f45c40", "#ff8c5c"];
    const cream = ["#b88c50", "#dcb878", "#f4dca0", "#fff0c4", "#fffae4"];
    R(20, 85, 51, 33, (x, y) => {
      const u = (x - 45) / 25.5;
      const sh = Math.max(0, 1 - Math.abs(u + 0.36) * 0.76);
      const ang = Math.asin(Math.max(-1, Math.min(1, u))) * 16.5 + spin;
      const band = ((ang % 26) + 26) % 26 < 13;
      return pick(band ? label : cream, sh, x, y, 0.9);
    });
    for (let k = -1; k < 3; k++) {
      const x = 43 + k * 26 - spin;
      if (x > 26 && x < 64) {
        E(x, 102, 7, 8, ball(x, 102, 7, 8, ["#8a4a08", "#c87a10", "#f4a820", "#ffd048", "#fff0a0"], 0.7));
        L(x, 93, x, 96, 1.5, "#5a3410"); E(x + 3, 93, 3.5, 1.8, "#4ca838"); D(x + 3, 92, "#b4ec74");
      }
    }
    L(20, 85, 71, 85, 1, "#ffe8b0"); L(20, 117, 71, 117, 1, "#ffe8b0"); L(20, 119, 71, 119, 1, chrome[1]);
    for (const y of [76, 80, 122]) { arc(45, y, 25, 8.5, 0.1, Math.PI - 0.1, 1, chrome[1]); arc(45, y + 1, 25, 8.5, 0.2, Math.PI - 0.2, 1, chrome[5]); }
    L(31, 90, 31, 114, 2, (x, y) => bay(x, y) < 0.5 ? "#ffffff" : null);
    arc(45, 71, 25, 8.5, 0, Math.PI, 2, chrome[5]);
    if (t >= 30 && t < 44) { E(45, 71, 19, 5.5, "#d89428"); E(45, 72, 16, 4, "#f4bc44"); E(40, 70, 5, 1.6, "#ffe890"); }
    const ly = 69 - up * 26;
    P("#161c38", () => E(45, ly, 25, 8, grad(20, ly - 8, 70, ly + 8, [chrome[6], chrome[5], chrome[4], chrome[3], chrome[5], chrome[2]], 0.9)), 2);
    arc(45, ly, 18, 5.2, 0, Math.PI * 2, 1.5, chrome[2]); arc(45, ly + 1, 18, 5.2, 0.2, 2.9, 1, chrome[6]); arc(45, ly, 9, 2.4, 0, Math.PI * 2, 1, chrome[2]);
    P("#1c2240", () => RR(64, 44, 32, 24, 7, grad(64, 44, 96, 68, [chrome[6], chrome[5], chrome[3], chrome[2], chrome[1]], 0.9)), 2);
    E(69, 65, 9, 9, chrome[1]); E(69, 65, 7.5, 7.5, ball(69, 65, 7.5, 7.5, chrome.slice(2), 0.7));
    const a = run ? t * Math.PI / 6 : 0;
    for (let i = 0; i < 6; i++) { const q = a + i * Math.PI / 3; L(69 + Math.cos(q) * 6, 65 + Math.sin(q) * 6, 69 + Math.cos(q) * 9.5, 65 + Math.sin(q) * 9.5, 2, chrome[4]); }
    E(69, 65, 2.4, 2.4, chrome[0]); D(68, 64, chrome[6]);
    E(86, 52, 2.6, 2.6, chrome[2]); D(85, 51, chrome[6]);
    if (t >= 36 && t < 42) { for (const [x0, y0, x1, y1] of [[18, 40, 26, 44], [62, 18, 70, 13], [18, 56, 26, 52]]) { L(x0, y0, x1, y1, 3, "#f4a81c"); L(x0, y0, x1, y1, 1, "#fff4b0"); } }
    if (run) { const k = t % 6; L(14, 88 + k, 14, 100 + k, 1.5, chrome[3]); arc(45, 101, 32, 32, 2.8, 3.1, 1, chrome[4]); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_can_opener_hi;
},
function(){
const chinese_checkers_hi = (() => {
  // 星形の六角盤ゲーム　12fps・48コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const wood = ["#4c240c", "#723c14", "#9a5820", "#be7a30", "#da9c48", "#eebc68", "#fcd890"];
    const star = [];
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, r = i % 2 ? 39 : 66;
      star.push(82 + Math.cos(a) * r, 77 + Math.sin(a) * r * 0.94);
    }
    const ang = [-Math.PI / 2, -Math.PI / 6, Math.PI / 6, Math.PI / 2, Math.PI * 5 / 6, -Math.PI * 5 / 6];
    const glass = [
      ["#6a3c04", "#a86c08", "#e0a010", "#ffcc28", "#ffec70", "#fffbd0"],
      ["#0c3814", "#186024", "#2a8c34", "#48b848", "#8ce070", "#e0ffc8"],
      ["#66648a", "#908eb0", "#bab8d4", "#dcdaee", "#f2f0fc", "#ffffff"],
      ["#540814", "#8a101c", "#c01c28", "#ee3c3c", "#ff8470", "#ffe0d8"],
      ["#0c1c58", "#162e8c", "#224cc4", "#3878ec", "#74b0ff", "#d8f0ff"],
      ["#2c0c4c", "#4c1a7a", "#7230a8", "#9c50d0", "#cc8cf0", "#f4e0ff"]
    ];
    const marble = (x, y, k, r) => {
      const g = glass[k];
      P(g[0], () => E(x, y, r, r, ball(x, y, r, r, g.slice(0, 5), 0.8)), 1);
      E(x + r * 0.3, y + r * 0.42, r * 0.38, r * 0.24, g[4]);
      E(x - r * 0.34, y - r * 0.38, r * 0.3, r * 0.26, g[5]);
      D(x - r * 0.34, y - r * 0.38, "#ffffff"); D(x + r * 0.4, y - r * 0.1, g[4]);
    };
    warp("board", () => {
      const top = (x, y) => {
        const grain = Math.sin((y + Math.sin(x * 0.08) * 5) * 0.62 + hash(x >> 4, y >> 4) * 1.5);
        const l = ((x - 82) + (y - 77)) / 150;
        return pick(wood.slice(2), Math.max(0, Math.min(1, 0.68 - l + (grain > 0.72 ? -0.24 : grain < -0.85 ? 0.12 : 0))), x, y, 0.8);
      };
      P("#2a0e02", () => {
        Q(star.map((v, i) => i % 2 ? v + 9 : v), (x, y) => wood[x % 11 === 0 ? 0 : x < 82 ? 2 : 1]);
        Q(star, top);
      }, 2);
      for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; L(star[i * 2], star[i * 2 + 1], star[j * 2], star[j * 2 + 1], 1.5, i > 5 ? wood[6] : wood[3]); }
      const inner = [];
      for (let i = 0; i < 6; i++) inner.push(star[i * 4 + 2], star[i * 4 + 3]);
      for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; L(inner[i * 2], inner[i * 2 + 1], inner[j * 2], inner[j * 2 + 1], 1, wood[2]); }
      for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) {
        if (Math.abs(r + c) > 3) continue;
        const x = 82 + c * 13.6 + r * 6.8, y = 77 + r * 11.6;
        E(x, y, 4.2, 3.4, wood[1]); E(x, y - 0.6, 3, 2.2, wood[0]); arc(x, y, 4.8, 3.9, 0.3, 2.8, 1, wood[6]);
      }
      ang.forEach((a, k) => {
        const ux = Math.cos(a), uy = Math.sin(a) * 0.94;
        for (const [d, s] of [[54.5, 0], [43, -8.8], [43, 8.8]]) {
          const x = 82 + ux * d - uy * s, y = 77 + uy * d + ux * s;
          E(x + 2, y + 3, 5.8, 4.2, wood[1]);
          marble(x, y, k, 6.2);
        }
      });
      marble(75, 95, 4, 6.4); marble(75, 72, 1, 6.4);
    });
    const A = [82, 106], B = [68, 84], C = [82, 60];
    let from = A, to = A, u = 0, hi = 21;
    if (t >= 6 && t < 16) { from = A; to = B; u = (t - 6) / 10; }
    else if (t >= 16 && t < 20) { from = to = B; }
    else if (t >= 20 && t < 30) { from = B; to = C; u = (t - 20) / 10; }
    else if (t >= 30 && t < 36) { from = to = C; }
    else if (t >= 36 && t < 46) { from = C; to = A; u = (t - 36) / 10; hi = 27; }
    const hx = from[0] + (to[0] - from[0]) * u, hy = from[1] + (to[1] - from[1]) * u, hop = Math.sin(Math.PI * u) * hi;
    E(hx + 3, hy + 4, 8.5 - hop / 8, 5 - hop / 10, wood[1]);
    if (u > 0.15) for (let i = 1; i <= 3; i++) {
      const v = u - i * 0.08;
      if (v > 0) E(from[0] + (to[0] - from[0]) * v, from[1] + (to[1] - from[1]) * v - Math.sin(Math.PI * v) * hi, 6 - i, 6 - i, (x, y) => bay(x, y) < 0.7 - i * 0.18 ? "#ff6458" : null);
    }
    marble(hx, hy - hop, 3, 8.6);
    if (hop < 1 && t % 8 < 4) for (const [dx, dy] of [[-13, -7], [13, -7], [0, -15]]) L(hx + dx * 0.8, hy + dy * 0.8, hx + dx * 1.15, hy + dy * 1.15, 2, "#fff4b8");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_checkers_hi;
},
function(){
const brass_ruler_hi = (() => {
  // 真鍮の三角定規セット　12fps・48コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const brass = ["#5a3608", "#855610", "#ae7a1c", "#d09e30", "#e8c04c", "#fbdd74", "#fff0ac", "#fffbe0"];
    const slide = Math.round(7 * Math.sin(t * Math.PI / 24));
    const sweep = 32 + t * 7;
    const metal = (hole, base, off) => (x, y) => {
      if (inP(hole, x, y)) return null;
      let v = base - ((x - 70) + (y - 80)) / 75 + (hash((x + y) >> 0, (x - y) >> 4) - 0.5) * 0.9;
      const d = x + y - sweep - off;
      if (d >= 0 && d < 8) v += 2.6;
      else if (d >= 11 && d < 14) v += 1.4;
      return brass[Math.max(1, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.8 + 0.5)))];
    };
    const h1 = [36, 119, 36, 71, 84, 119];
    P("#3a2004", () => Q([20, 32, 127, 139, 20, 139], metal(h1, 4.1, 0)), 2);
    L(21, 36, 21, 138, 1.5, brass[7]); L(22, 35, 124, 137, 2, brass[6]); L(24, 41, 119, 136, 1, brass[2]); L(21, 138, 123, 138, 1.5, brass[2]);
    L(36, 71, 84, 119, 2, brass[1]); L(36, 71, 36, 119, 2, brass[2]); L(36, 119, 84, 119, 2, brass[7]);
    L(33, 65, 33, 122, 1, brass[6]); L(33, 122, 91, 122, 1, brass[6]);
    for (let i = 0, x = 28; x < 112; x += 3, i++) L(x, 137, x, i % 5 === 0 ? 126 : 132, 1, brass[0]);
    for (let i = 0, y = 48; y < 134; y += 3, i++) L(22, y, i % 5 === 0 ? 31 : 27, y, 1, brass[0]);
    for (const [x, y] of [[27, 130], [27, 56]]) { E(x, y, 2.8, 2.8, brass[1]); arc(x, y, 3.2, 3.2, 0.2, 2.2, 1, brass[7]); }
    at(slide, 0, () => {
      const h2 = [106, 130, 130, 130, 130, 91];
      P("#2a1602", () => Q([143, 45, 143, 145, 85, 145], metal(h2, 3.3, 14)), 2);
      L(141, 52, 89, 141, 1.5, brass[7]); L(141, 52, 141, 144, 1.5, brass[2]); L(89, 143, 141, 143, 1.5, brass[2]);
      L(106, 130, 130, 91, 2, brass[0]); L(130, 91, 130, 130, 2, brass[7]); L(106, 130, 130, 130, 2, brass[6]);
      for (let i = 0, x = 93; x < 140; x += 3, i++) L(x, 143, x, i % 5 === 0 ? 133 : 138, 1, brass[0]);
      E(134, 80, 4.2, 4.2, brass[0]); E(134, 80, 2.6, 2.6, brass[6]); arc(134, 80, 5, 5, 0.3, 2.4, 1, brass[7]);
    });
    if ((t % 24) < 8) { const s = 3 + (t % 8 < 4 ? t % 4 : 3 - t % 4) * 2; L(30 - s, 38, 30 + s, 38, 1, "#f0b830"); L(30, 38 - s, 30, 38 + s, 1, "#f0b830"); E(30, 38, 2, 2, "#fffbe0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_hi;
},
function(){
const shoe_bench_hi = (() => {
  // 靴収納ベンチ　12fps・48コマ
  const S = 164;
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
    const wood = ["#3e1c0a", "#602e10", "#864418", "#aa6024", "#c88036", "#e2a252", "#f4c47a"];
    const teal = ["#0e4444", "#166060", "#238078", "#38a290", "#58c0a8", "#88dcc2", "#c0f4dc"];
    const sink = t < 12 ? 0 : t < 16 ? (t - 12) * 1.7 : t < 28 ? 6.8 : t < 34 ? 6.8 - (t - 28) * 1.13 : t < 38 ? -2 : 0;
    const grain = (base, vert) => (x, y) => {
      const a = vert ? x : y, b = vert ? y : x;
      const g = Math.sin(a * 0.9 + Math.sin(b * 0.09 + a * 0.2) * 3);
      return pick(wood, Math.max(0, Math.min(1, base + (g > 0.6 ? -0.18 : g < -0.8 ? 0.12 : 0))), x, y, 0.7);
    };
    const shoe = (x, y, c) => {
      P(c[0], () => Q([x, y + 4, x + 6, y + 1, x + 14, y, x + 21, y + 9, x + 34, y + 12, x + 39, y + 17, x + 39, y + 21, x, y + 21], grad(x + 8, y, x + 16, y + 21, [c[4], c[3], c[2], c[1]], 0.9)), 2);
      R(x, y + 19, 40, 5, "#f4ecdc"); R(x, y + 22, 40, 2, "#b8a890"); for (let i = 3; i < 38; i += 4) D(x + i, y + 21, "#b8a890");
      L(x + 2, y + 4, x + 12, y + 2, 3, c[0]);
      L(x + 3, y + 6, x + 10, y + 5, 1, c[4]);
      for (let i = 0; i < 3; i++) { L(x + 15 + i * 4, y + 9 + i * 1.6, x + 20 + i * 4, y + 5 + i * 2.4, 1.5, "#ffffff"); D(x + 15 + i * 4, y + 10 + i * 1.6, c[0]); }
      arc(x + 35, y + 19, 9, 7, 3.3, 4.7, 1.5, "#f4ecdc"); arc(x + 1, y + 13, 10, 10, -0.8, 0.9, 1, c[4]);
      L(x + 8, y + 15, x + 28, y + 17, 1.5, "#f4ecdc"); E(x + 6, y + 10, 2.2, 2.2, "#f4ecdc");
    };
    warp("rack", () => {
      R(33, 72, 98, 71, (x, y) => wood[x % 20 === 0 ? 0 : bay(x, y) < 0.3 + (y - 72) / 200 ? 1 : 0]);
      for (const x of [18, 129]) {
        P("#220c02", () => R(x, 69, 17, 80, grain(x < 82 ? 0.72 : 0.55, true)), 2);
        L(x + 1, 70, x + 1, 147, 1.5, wood[6]); L(x + 14, 70, x + 14, 147, 2, wood[1]);
      }
      for (const y of [104, 137]) { P("#220c02", () => R(35, y, 94, 9, grain(0.8, false)), 1); R(35, y, 94, 1, wood[6]); R(35, y + 6, 94, 3, wood[2]); }
      const red = ["#4a0810", "#8c1420", "#c42430", "#ec4844", "#ff8470"];
      const blue = ["#0a1450", "#142880", "#2048b8", "#3870e8", "#74a8ff"];
      shoe(38, 80, red); shoe(86, 80, red); shoe(38, 113, blue); shoe(86, 113, blue);
      P("#220c02", () => R(15, 60, 134, 11, grain(0.82, false)), 2);
      R(15, 60, 134, 2, wood[6]); R(15, 68, 134, 3, wood[2]);
      for (const x of [26, 138]) { E(x, 65, 2.4, 2.4, wood[1]); D(x - 1, 64, wood[6]); }
    });
    const top = Math.round(30 + sink);
    P("#08282c", () => RR(20, top, 124, 59 - top, 12, (x, y) => {
      const v = (y - top) / (59 - top);
      const weave = ((x >> 1) + (y >> 1)) % 2 ? 0.04 : -0.04;
      return pick(teal, Math.max(0, Math.min(1, 0.92 - v * 0.72 - Math.abs(x - 72) / 260 + weave)), x, y, 0.9);
    }), 2);
    L(30, 51, 134, 51, 1.5, teal[1]); L(30, 53, 134, 53, 1, teal[5]);
    for (const x of [46, 82, 118]) {
      const y = top + 9;
      E(x, y + 1, 7, 4, teal[2]); E(x, y, 3.8, 3, teal[0]); E(x - 1, y - 1, 2, 1.4, teal[4]); D(x - 2, y - 2, teal[6]);
      L(x - 15, y - 6, x - 6, y - 1, 1, teal[2]); L(x + 6, y - 1, x + 15, y - 6, 1, teal[2]); L(x - 13, y + 8, x - 5, y + 2, 1, teal[2]); L(x + 5, y + 2, x + 13, y + 8, 1, teal[2]);
    }
    L(32, top + 3, 70, top + 3, 1.5, teal[6]);
    if (sink > 4) { L(17, 22, 26, 31, 2, "#6a7aa8"); L(147, 22, 138, 31, 2, "#6a7aa8"); L(82, 17, 82, 26, 2, "#6a7aa8"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoe_bench_hi;
},
function(){
const wilson_cloud_chamber_hi = (() => {
  // 卓上の霧箱観察盤　12fps・48コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const metal = ["#141828", "#262c44", "#3e4664", "#5c6688", "#828eae", "#acb8d4", "#d4ddf0", "#f8fbff"];
    warp("base", () => {
      P("#0a0c18", () => {
        const side = (x, y) => {
          const u = (x - 82) / 66;
          return pick(metal, Math.max(0, Math.min(1, 0.72 - Math.abs(u + 0.45) * 0.55 + (Math.abs(u - 0.72) < 0.08 ? 0.3 : 0))), x, y, 0.9);
        };
        E(82, 114, 66, 31, side); R(16, 94, 133, 21, side);
        E(82, 94, 66, 31, grad(36, 68, 128, 122, [metal[7], metal[6], metal[5], metal[4], metal[3]], 0.9));
      }, 2);
      arc(82, 94, 66, 31, 0, Math.PI, 1.5, metal[7]);
      arc(82, 106, 66, 31, 0.08, Math.PI - 0.08, 2, metal[1]); arc(82, 108, 66, 31, 0.1, Math.PI - 0.1, 1, metal[5]);
      E(82, 94, 61, 28, metal[2]); arc(82, 94, 61, 28, 0.1, 3.0, 1, metal[7]);
      E(82, 94.5, 58, 26, ball(82, 90, 74, 40, ["#05060c", "#0b0c16", "#121424", "#1c2036"], 1));
      for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; E(82 + Math.cos(a) * 63.5, 94 + Math.sin(a) * 29.5, 1.2, 1, metal[1]); }
      for (const x of [49, 115]) { RR(x - 9, 132, 18, 9, 4, metal[1]); L(x - 6, 134, x + 6, 134, 1.5, metal[5]); }
      RR(72, 131, 21, 11, 4, metal[1]);
    });
    const inDisc = (x, y) => ((x - 82) / 55) ** 2 + ((y - 94.5) / 24) ** 2 < 0.97;
    const ph = t * Math.PI / 24;
    [[52, 91, 22, 10], [78, 82, 19, 8], [110, 92, 24, 10], [66, 106, 24, 8], [101, 107, 20, 8], [84, 96, 14, 6]].forEach(([x, y, rx, ry], i) => {
      const cx = x + Math.sin(ph + i * 1.7) * 6, cy = y + Math.cos(ph + i) * 2;
      E(cx, cy, rx, ry, (px, py) => {
        if (!inDisc(px, py)) return null;
        const d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 + (hash(px >> 2, py >> 1) - 0.5) * 0.35;
        const v = 0.8 - d * 0.85;
        if (bay(px, py) > v) return null;
        return d < 0.18 ? "#8e92b4" : d < 0.45 ? "#62668a" : "#3e4262";
      });
    });
    const track = (x0, y0, x1, y1, a, b) => {
      const k = (t - a + 48) % 48;
      if (k >= b) return;
      const u = Math.min(1, (k + 1) / 4), ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
      const fade = Math.min(1, (b - k) / 6);
      L(x0, y0, ex, ey, 6, (x, y) => bay(x, y) < fade * 0.3 ? "#8ca4e8" : null);
      L(x0, y0, ex, ey, k < 8 ? 2.4 : 1, (x, y) => bay(x, y) < fade ? (k < 5 ? "#ffffff" : "#d4e0ff") : null);
      if (k < 10) for (let i = 1; i < 7; i++) D(x0 + (ex - x0) * i / 7 + (i % 2 ? 4 : -3), y0 + (ey - y0) * i / 7 + (i % 2 ? -3 : 4), "#b4c4f8");
    };
    track(41, 85, 92, 108, 2, 18);
    track(121, 82, 75, 102, 14, 18);
    track(50, 105, 114, 88, 26, 16);
    track(102, 115, 90, 77, 36, 16);
    track(59, 79, 71, 103, 42, 12);
    arc(82, 61, 57, 23, 0, Math.PI * 2, 2, "#8cb0e4");
    arc(82, 62, 56, 22, 0.1, Math.PI - 0.1, 1, "#e0f0ff");
    arc(82, 61, 53, 20.5, Math.PI * 1.07, Math.PI * 1.47, 2.5, "#ffffff");
    arc(82, 61, 49, 18, Math.PI * 1.12, Math.PI * 1.36, 1, "#c8e4ff");
    L(25, 61, 25, 93, 2, "#8cb0e4"); L(139, 61, 139, 93, 2, "#8cb0e4");
    L(31, 72, 31, 88, 2.5, (x, y) => bay(x, y) < 0.7 ? "#ffffff" : null); L(36, 75, 36, 82, 1, "#d4ecff"); L(133, 72, 133, 90, 1, "#c8e4ff");
    E(82, 136.5, 5, 4, t % 12 < 6 ? "#40e87c" : "#125a34"); if (t % 12 < 6) { E(81, 135, 2, 1.5, "#d0ffe0"); arc(82, 136.5, 7.5, 6, 0, Math.PI * 2, 1, "#1c8a4c"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wilson_cloud_chamber_hi;
},
function(){
const oscilloscope_mini_hi = (() => {
  // 携帯ミニオシロスコープ　12fps・48コマ
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
    const body = ["#10121e", "#1c2032", "#2a3048", "#3a4260", "#4e587a", "#687498", "#8c98ba", "#c0cae4"];
    const silver = ["#48507a", "#7480a4", "#a4aec8", "#ccd4e8", "#eef2fc", "#ffffff"];
    const m = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 40 ? 1 : 1 - (t - 40) / 8;
    warp("case", () => {
      P("#080a14", () => arc(82, 37, 34, 17, Math.PI, Math.PI * 2, 8, grad(82, 16, 82, 40, [body[7], body[5], body[3], body[2]], 0.8)), 2);
      P("#080a14", () => { RR(30, 131, 21, 16, 3, body[1]); RR(114, 131, 21, 16, 3, body[1]); }, 2);
      L(33, 142, 47, 142, 1, body[4]); L(117, 142, 131, 142, 1, body[4]);
      P("#080a14", () => RR(16, 34, 132, 104, 14, (x, y) => pick(body, Math.max(0, Math.min(1, 0.66 - (y - 34) / 260 - (x - 16) / 420 + (hash(x, y) > 0.9 ? 0.08 : 0))), x, y, 0.8)), 2);
      L(30, 36, 134, 36, 2, body[7]); L(18, 48, 18, 124, 1.5, body[6]); L(30, 135, 134, 135, 2, body[1]); L(145, 48, 145, 124, 2, body[1]);
      RR(22, 42, 92, 72, 7, body[0]); RR(25, 45, 86, 66, 5, silver[0]); RR(27, 47, 82, 62, 4, "#04120c");
      RR(29, 49, 78, 58, 3, ball(68, 78, 58, 46, ["#04180e", "#062416", "#0a3220", "#0e4028"], 1));
      for (let x = 42; x < 106; x += 13) for (let y = 51; y < 106; y += 3) D(x, y, "#1c5c3c");
      for (let y = 63; y < 105; y += 14) for (let x = 32; x < 106; x += 3) D(x, y, "#1c5c3c");
      for (let x = 32; x < 106; x += 4) L(x, 76, x, 78, 1, "#2e7c52");
      RR(73, 117, 39, 15, 5, body[0]); RR(76, 120, 33, 8, 2, silver[2]); for (let x = 79; x < 108; x += 4) L(x, 120, x, 125, 1, body[2]); L(77, 121, 107, 121, 1, silver[4]);
      for (const [x, c] of [[37, ["#6a1018", "#c82838", "#ff6c5c", "#ffd0c4"]], [57, ["#6a4404", "#c48c0c", "#ffc828", "#fff0a8"]]]) {
        E(x, 124, 8, 8, body[0]); E(x, 123, 6.5, 6.5, ball(x, 123, 6.5, 6.5, c, 0.7)); E(x - 2, 121, 1.6, 1.4, "#ffffff");
      }
      for (let y = 119; y < 132; y += 4) { L(118, y, 138, y, 1.5, body[0]); L(118, y + 1.5, 138, y + 1.5, 1, body[5]); }
      for (const [x, y] of [[21, 39], [143, 39], [21, 132], [143, 132]]) { E(x, y, 2, 2, body[1]); D(x - 1, y - 1, body[7]); }
    });
    const cyc = 1.5 + 2 * m, wave = x => 78 + 21 * Math.sin((x - 29) * Math.PI * 2 * cyc / 78 - t * Math.PI / 6);
    for (let x = 30; x < 105; x++) L(x, wave(x), x + 1, wave(x + 1), 6, (px, py) => bay(px, py) < 0.45 ? "#14804a" : null);
    for (let x = 30; x < 105; x++) L(x, wave(x), x + 1, wave(x + 1), 2.6, "#48f088");
    for (let x = 30; x < 105; x++) L(x, wave(x), x + 1, wave(x + 1), 1, "#d8ffe4");
    E(105, wave(105), 3.4, 3.4, "#d8ffe4"); E(105, wave(105), 1.6, 1.6, "#ffffff");
    L(33, 53, 50, 53, 2, "#2c6c4c"); L(33, 53, 33, 62, 2, "#2c6c4c"); D(37, 57, "#3c8c64");
    const knob = (x, y, r, a) => {
      E(x + 2, y + 3, r, r, body[0]);
      P(body[0], () => E(x, y, r, r, ball(x, y, r, r, silver.slice(0, 5), 0.8)), 1);
      for (let i = 0; i < 18; i++) { const q = a + i * Math.PI / 9; L(x + Math.cos(q) * (r - 2.5), y + Math.sin(q) * (r - 2.5), x + Math.cos(q) * r, y + Math.sin(q) * r, 1, silver[0]); }
      E(x, y, r * 0.64, r * 0.64, ball(x, y, r * 0.64, r * 0.64, silver.slice(1), 0.8));
      L(x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), 3, "#e8483c");
    };
    knob(130, 62, 12.5, -2.4 + m * 3.2);
    knob(130, 94, 10.5, -0.8);
    for (let i = 0; i < 7; i++) { const q = -2.5 + i * 0.55; D(130 + Math.cos(q) * 15.5, 62 + Math.sin(q) * 15.5, body[7]); }
    E(130, 112, 5.5, 5.5, body[0]); E(130, 112, 3.6, 3.6, t % 8 < 4 ? "#48f088" : "#14603a"); if (t % 8 < 4) D(129, 111, "#e4fff0");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oscilloscope_mini_hi;
},
function(){
const parcel_locker_hi = (() => {
  // 街角の宅配ロッカー　12fps・48コマ
  const S = 164;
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
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    const blue = ["#14385c", "#205884", "#2e7cac", "#46a0cc", "#6cc0e4", "#9cdcf4", "#d0f2ff"];
    const white = ["#6c7694", "#98a2c0", "#bec8e0", "#dce4f4", "#eef3fc", "#fafcff", "#ffffff"];
    const door = (x, y, w, h, c) => {
      R(x - 2, y - 2, w + 4, h + 4, blue[0]);
      R(x, y, w, h, grad(x, y, x + w * 0.5, y + h, [c[5], c[4], c[3], c[3], c[2]], 0.9));
      R(x, y, w, 1, c[6]); R(x, y, 1, h, c[6]); R(x, y + h - 2, w, 2, c[1]); R(x + w - 2, y + 1, 2, h - 1, c[2]);
      L(x + 4, y + h - 6, x + 4, y + 6, 1, (px, py) => bay(px, py) < 0.5 ? c[6] : null);
      RR(x + w - 10, y + (h >> 1) - 6, 6, 13, 2, "#3a4260"); R(x + w - 9, y + (h >> 1) - 5, 2, 10, white[4]);
      E(x + w - 7, y + (h >> 1) + 9, 1.6, 1.6, "#3a4260");
      for (const d of [3, h - 5]) R(x + 1, y + d, 3, 3, c[1]);
      if (h > 24) for (let i = 0; i < 3; i++) { R(x + 9, y + 7 + i * 4, w - 22, 1, c[1]); R(x + 9, y + 8 + i * 4, w - 22, 1, c[6]); }
      R(x + 9, y + h - 9, 8, 4, white[5]); R(x + 10, y + h - 8, 5, 1, blue[1]);
    };
    warp("unit", () => {
      P("#0c1428", () => R(24, 139, 116, 10, grad(24, 139, 24, 149, ["#6c7694", "#3a4260", "#202842"], 0.7)), 2);
      P("#0c1c34", () => R(20, 33, 124, 108, cyl(82, 64, [blue[1], blue[2], blue[3], blue[4]], 0.8)), 2);
      P("#0c1c34", () => RR(13, 15, 138, 21, 7, grad(13, 15, 13, 36, [blue[6], blue[5], blue[4], blue[3], blue[2], blue[1]], 0.9)), 2);
      L(20, 17, 144, 17, 1, "#ffffff"); R(21, 32, 122, 4, blue[1]); R(21, 36, 122, 2, blue[0]);
      door(25, 42, 34, 47, blue); door(25, 94, 34, 42, white);
      door(65, 42, 34, 25, white); door(65, 109, 34, 27, blue);
      door(105, 42, 34, 25, blue); door(105, 72, 34, 64, white);
    });
    if (open === 0) door(65, 72, 34, 32, white);
    else {
      R(63, 70, 38, 36, blue[0]); R(65, 72, 34, 32, "#10142a"); R(65, 72, 34, 6, "#080a18");
      R(65, 99, 34, 5, "#2a3050"); L(65, 99, 99, 99, 1, "#4a5478");
      P("#3a1c08", () => RR(70, 80, 25, 22, 2, grad(70, 80, 95, 102, ["#eec078", "#d29c54", "#b87c38", "#966028"], 0.9)), 1);
      R(70, 80, 25, 5, "#e8b86c"); L(70, 85, 94, 85, 1, "#8a5420");
      R(80, 80, 5, 22, "#f4dc9c"); R(80, 80, 5, 5, "#fff0c0"); L(80, 85, 80, 101, 1, "#c4a464");
      R(86, 90, 7, 8, "#fffaf0"); for (let y = 91; y < 97; y += 2) L(87, y, 91, y, 1, "#6c7694"); R(72, 93, 5, 5, "#c43c38");
      const w = 65 + Math.max(0, 1 - open * 1.6) * 34;
      P("#0c1c34", () => Q([65 - open * 17, 72 - open * 6, 65, 72, 65, 104, 65 - open * 17, 104 + open * 7], grad(48, 72, 65, 100, [white[4], white[2], white[1]], 0.9)), 2);
      if (open < 0.6) P("#0c1c34", () => Q([65, 72, w, 72 - open * 7, w, 104 + open * 8, 65, 104], grad(65, 72, w, 104, [white[6], white[3], white[2]], 0.9)), 2);
      L(65 - open * 11, 83, 65 - open * 11, 93, 3, "#3a4260"); R(63, 75, 3, 5, white[1]); R(63, 96, 3, 5, white[1]);
    }
    RR(68, 19, 28, 13, 4, "#0c1428"); E(75, 25.5, 3.4, 3.4, open > 0 ? "#40e87c" : (t % 8 < 4 ? "#ffd040" : "#8a6410")); D(74, 24, "#ffffff");
    for (let x = 81; x < 92; x += 4) R(x, 23, 2, 5, open > 0 ? "#2ca860" : "#46a0cc");
    R(22, 21, 36, 2, "#ffffff"); R(104, 21, 30, 2, "#ffffff"); R(22, 25, 18, 1, blue[6]);
    if (t >= 10 && t < 17) { for (const [x0, y0, x1, y1] of [[104, 70, 112, 65], [105, 87, 115, 87], [104, 104, 112, 110]]) { L(x0, y0, x1, y1, 3, "#e8a418"); L(x0, y0, x1, y1, 1, "#fff6a8"); } }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parcel_locker_hi;
}
]);
