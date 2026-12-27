window.pixelBatch("6031-iso",[
function(){
const taiyaki_custard_iso = (() => {
  // 焼きたての鯛焼き　12fps・32コマ
  const S = 80;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function slab(axis, p, d0, d1, face, edge) {
    const layer = d => {
      const v = [];
      for (let i = 0; i < p.length; i += 2) v.push(...(axis === "y" ? [p[i], d, p[i + 1]] : [d, p[i], p[i + 1]]));
      return v;
    };
    for (let d = d0; d < d1; d += 0.5) IQ(layer(d), edge);
    IQ(layer(d1), face);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    IY = 50;
    const gold = ["#80420e", "#ae661a", "#d68c28", "#f4b43c", "#ffd468", "#ffee9c"];
    const drip = Math.round(1.5 + 1.5 * Math.sin(t * Math.PI / 16));
    for (let k = 0; k < 3; k++) {
      const ph = (t + k * 11) % 32;
      if (ph >= 24) continue;
      const x = 24 + k * 13 + Math.sin(ph * 0.35 + k * 2) * 3, y = 24 - ph * 0.6 + k * 3;
      E(x, y, ph < 14 ? 2 : 1.2, ph < 14 ? 2.4 : 1.6, "#ffffff"); D(x + 2, y + 2, "#bcc8e4"); D(x - 1, y + 4, "#bcc8e4");
    }
    const fish = [-25, 18, -22, 26, -13, 32, -2, 34, 9, 29, 12, 24, 24, 34, 20, 19, 25, 4, 12, 12, 4, 7, -6, 4, -18, 8, -24, 13];
    P(K, () => slab("y", fish, -5, 5, grad(24, 20, 54, 60, [gold[4], gold[3], gold[2]], 0.5), grad(10, 20, 70, 50, [gold[2], gold[1], gold[0]], 0.5)));
    const on = (x, z) => I(x, 5.2, z);
    const line = (a, b, c, d, w, col) => L(...on(a, b), ...on(c, d), w, col);
    for (let i = 0; i < fish.length; i += 2) { const j = (i + 2) % fish.length; line(fish[i], fish[i + 1], fish[j], fish[j + 1], 1, gold[1]); }
    line(-13, 27, -9, 20, 1, gold[1]); line(-9, 20, -10, 12, 1, gold[1]); line(-12, 27, -8, 20, 1, gold[5]);
    for (const [x, z] of [[-3, 25], [6, 23], [1, 18], [10, 17], [-4, 12], [5, 13]]) {
      line(x, z + 3, x + 3, z, 1, gold[1]); line(x + 3, z, x, z - 3, 1, gold[1]); line(x - 1, z + 2, x + 1, z, 1, gold[5]);
    }
    line(13, 20, 21, 29, 1, gold[1]); line(13, 17, 22, 8, 1, gold[1]); line(13, 19, 20, 19, 1, gold[1]);
    const eye = on(-17, 20);
    E(eye[0], eye[1], 3.6, 3.6, gold[1]); E(eye[0], eye[1], 2.4, 2.4, gold[5]); R(eye[0] - 1, eye[1] - 1, 2, 2, K);
    line(-24, 14, -18, 12, 2, gold[0]);
    IQ([-8, 5.4, 5, -3, 5.4, 11, 0, 5.4, 8, 5, 5.4, 13, 9, 5.4, 9, 6, 5.4, 5, -2, 5.4, 3], "#602c0c");
    const [cx, cy] = on(1, 7);
    P("#8c5008", () => {
      E(cx, cy, 6, 3, "#ffd438");
      L(cx + 1, cy, cx + 1, cy + 5 + drip, 3, "#ffd438");
      E(cx + 1, cy + 6 + drip, 2.6, 2.4, "#ffd438");
    });
    L(cx - 3, cy - 1, cx - 1, cy - 1, 1, "#fff6ac"); D(cx, cy + 5 + drip, "#fff6ac");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiyaki_custard_iso;
},
function(){
const earlobe_sparkle_iso = (() => {
  // 耳たぶのほてり　12fps・36コマ
  const S = 84;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function slab(axis, p, d0, d1, face, edge) {
    const layer = d => {
      const v = [];
      for (let i = 0; i < p.length; i += 2) v.push(...(axis === "y" ? [p[i], d, p[i + 1]] : [d, p[i], p[i + 1]]));
      return v;
    };
    for (let d = d0; d < d1; d += 0.5) IQ(layer(d), edge);
    IQ(layer(d1), face);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 36;
    IY = 71;
    const pl = (u, n) => u >= 0 && u < n ? Math.sin(Math.PI * u / n) : 0;
    const heat = Math.max(pl(t, 10), 0.75 * pl(t - 11, 10));
    const skin = ["#8c4838", "#b86c54", "#dc9474", "#f4b698", "#ffd4b8"];
    const red = ["#781c2c", "#aa303a", "#d24c4a", "#f47870", "#ffa89c"];
    const ear = [-7, 57, 6, 60, 17, 53, 21, 41, 19, 29, 13, 20, 11, 10, 6, 2, -5, 0, -12, 6, -13, 17, -18, 24, -21, 38, -17, 51];
    const [mx, my] = I(-1, 4.2, 9), span = 10 + 8 * heat, power = 0.35 + 0.65 * heat, far = span * 1.5;
    const flush = f => (x, y) => {
      const dx = x - mx, dy = (y - my) * 1.15, q = dx * dx + dy * dy;
      if (q >= far * far) return skin[f(x, y)];
      return (bay(x, y) < Math.min(1, 1.5 - Math.sqrt(q) / span) * power ? red : skin)[f(x, y)];
    };
    P(K, () => slab("y", [-10, 60, 8, 63, 18, 57, 5, 56, -12, 49, -21, 34, -24, 46, -20, 55], -7, -1, "#6c4028", "#3c2014"));
    L3(-20, -1, 47, -8, -1, 59, 1, "#9c6840"); L3(-8, -1, 59, 7, -1, 60, 1, "#9c6840");
    P(K, () => {
      slab("y", ear, -4, 2.5, skin[1], skin[1]);
      slab("y", ear, 3, 4, flush((x, y) => x + y < 66 ? 4 : x + y < 102 ? 3 : 2), flush(() => 1));
    });
    const on = (x, z) => I(x, 4.2, z);
    const poly = list => list.reduce((v, q, i) => i % 2 ? v : v.concat(on(q, list[i + 1])), []);
    const stroke = (list, w, col) => { for (let i = 0; i + 3 < list.length; i += 2) L(...on(list[i], list[i + 1]), ...on(list[i + 2], list[i + 3]), w, col); };
    stroke([-14, 40, -11, 50, -2, 54, 8, 52, 15, 45, 16, 35, 13, 26], 2.4, flush(() => 1));
    stroke([-17, 40, -14, 51, -4, 58, 7, 56], 1, skin[4]);
    Q(poly([-10, 40, -2, 48, 7, 45, 9, 34, 5, 23, -3, 20, -8, 27]), flush(() => 2));
    Q(poly([-9, 34, -2, 38, 2, 31, 0, 23, -6, 24]), flush(() => 0));
    stroke([-4, 44, 4, 42, 10, 33, 8, 23, 2, 17], 2.4, flush(() => 3));
    P(skin[1], () => Q(poly([-15, 32, -8, 31, -6, 24, -13, 20]), flush(() => 3)));
    stroke([-5, 17, 1, 15, 6, 19], 1, flush(() => 1));
    const [lx, ly] = on(-2, 8);
    E(lx, ly, 3, 3.4, flush(() => 4));
    D(lx - 1, ly - 2, "#fff0e4");
    if (heat > 0.3) {
      const g = heat * 4;
      arc(lx + 1, ly - 2, 14 + g, 9 + g, 0.0, 0.7, 2, "#ff4c58");
      arc(lx + 1, ly - 2, 14 + g, 9 + g, Math.PI - 0.7, Math.PI, 2, "#ff4c58");
    }
    if (heat > 0.7) { L(lx + 14, ly + 8, lx + 17, ly + 11, 1, "#ff8c80"); L(lx - 13, ly + 6, lx - 16, ly + 9, 1, "#ff8c80"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earlobe_sparkle_iso;
},
function(){
const bone_saw_medical_iso = (() => {
  // 医療用骨のこぎり　12fps・24コマ
  const S = 80;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function slab(axis, p, d0, d1, face, edge) {
    const layer = d => {
      const v = [];
      for (let i = 0; i < p.length; i += 2) v.push(...(axis === "y" ? [p[i], d, p[i + 1]] : [d, p[i], p[i + 1]]));
      return v;
    };
    for (let d = d0; d < d1; d += 0.5) IQ(layer(d), edge);
    IQ(layer(d1), face);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 24;
    IY = 46;
    const osc = Math.round(2 * Math.sin(t * Math.PI / 3));
    const blade = [8 + osc, 15, -26 + osc, 15, -30 + osc, 11, -28 + osc, 7];
    for (let y = -28; y < 4; y += 4) blade.push(y + 1 + osc, 3, y + 4 + osc, 7);
    blade.push(8 + osc, 7);
    P(K, () => slab("x", blade, -1, 1, grad(20, 20, 70, 50, ["#ffffff", "#dce4f8", "#b4bedc"], 0.4), "#6c7698"));
    const on = (y, z) => I(1.2, y, z);
    L(...on(-25 + osc, 13), ...on(6 + osc, 13), 1, "#8892b4");
    const s = -27 + (t * 1.7) % 36;
    if (s < 1) IQ([1.3, s + osc, 15, 1.3, s + 4 + osc, 15, 1.3, s + 1 + osc, 7, 1.3, s - 3 + osc, 7], "#ffffff");
    const ring = up => {
      const v = [];
      for (let i = 0; i <= 10; i++) { const a = up + i * Math.PI / 10; v.push(17 + Math.cos(a) * 11, 10 + Math.sin(a) * 11); }
      for (let i = 10; i >= 0; i--) { const a = up + i * Math.PI / 10; v.push(17 + Math.cos(a) * 5.4, 10 + Math.sin(a) * 5.4); }
      return v;
    };
    P(K, () => {
      slab("x", [3, 6, 9, 5, 9, 17, 3, 16], -3, 3, "#aab4d4", "#545c7c");
      slab("x", ring(0), -3, 3, "#c4cee8", "#545c7c");
      slab("x", ring(Math.PI), -3, 3, "#9ca6c8", "#545c7c");
    });
    const hl = (y, z) => I(3.2, y, z);
    for (let i = 2; i < 9; i++) { const a = i * Math.PI / 10; L(...hl(17 + Math.cos(a) * 9, 10 + Math.sin(a) * 9), ...hl(17 + Math.cos(a + 0.32) * 9, 10 + Math.sin(a + 0.32) * 9), 1, "#ffffff"); }
    for (const y of [5, 7.5]) { const q = hl(y, 11); E(q[0], q[1], 1.4, 1.4, "#3c4464"); D(q[0] - 1, q[1] - 1, "#ffffff"); }
    if (t % 12 < 4) { const q = I(0, -29 + osc, 18); L(q[0] - 3, q[1], q[0] + 3, q[1], 1, "#6cb8f8"); L(q[0], q[1] - 3, q[0], q[1] + 3, 1, "#6cb8f8"); D(q[0], q[1], "#ffffff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bone_saw_medical_iso;
},
function(){
const electric_can_opener_iso = (() => {
  // 卓上の電動缶切り　12fps・48コマ
  const S = 84;
  const K = "#291b26";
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
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function box(x, y, z, a, b, h, top, left, right) {
    IQ([x, y + b, z + h, x + a, y + b, z + h, x + a, y + b, z, x, y + b, z], left);
    IQ([x + a, y, z + h, x + a, y + b, z + h, x + a, y + b, z, x + a, y, z], right);
    IQ([x, y, z + h, x + a, y, z + h, x + a, y + b, z + h, x, y + b, z + h], top);
  }
  function can(cx, cy, rx, h, top, side) {
    E(cx, cy, rx, rx / 2, side);
    R(cx - rx, cy - h, rx * 2 + 1, h + 1, side);
    E(cx, cy - h, rx, rx / 2, top);
  }
  function faceY(y, x0, x1, z0, z1, c) { IQ([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 62;
    const run = t < 30;
    const spin = run ? t % 12 : 0;
    const up = t < 30 ? 0 : t < 36 ? Math.sin((t - 30) / 6 * Math.PI * 0.62) / 0.93 : t < 44 ? 1 : 0;
    P(K, () => box(-20, -12, 0, 40, 26, 5, "#e4e9f8", "#a8b2d0", "#7c86a8"));
    for (const x of [6, 12]) faceY(14.2, x, x + 3, 1.5, 3.5, "#505878");
    P(K, () => box(3, -12, 5, 15, 17, 37, "#ffffff", "#e0e6f6", "#9ca6c4"));
    faceY(5.2, 5, 7, 7, 40, "#ffffff");
    faceY(5.3, 8, 15, 22, 34, "#902038"); faceY(5.4, 9, 14, run ? 23 : 25, run ? 31 : 33, run && t % 4 < 2 ? "#ff7470" : "#dc3c48");
    for (const z of [10, 14]) faceY(5.3, 7, 16, z, z + 1.5, "#8c96b8");
    P(K, () => box(-12, -7, 32, 15, 12, 7, "#d0d8ee", "#9aa4c4", "#6c7698"));
    P(K, () => box(-17, -6, 39, 11, 10, 6, "#ff7c78", "#d83844", "#981c2c"));
    const [cx, cy] = I(-9, 4, 5);
    const rx = 10;
    P(K, () => can(cx, cy, rx, 19, t >= 30 && t < 44 ? "#d89830" : "#dfe6f8", cyl(cx, rx, ["#5c6488", "#8892b4", "#bcc6e0", "#eef2fc"], 0.3)));
    for (let y = cy - 15; y < cy - 4; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx, dip = Math.round(5 * Math.sqrt(Math.max(0, 1 - u * u)));
        const band = ((x + spin) % 12) < 6;
        D(x, y + dip - 1, band ? (u > 0.55 ? "#9c2424" : u < -0.5 ? "#f86450" : "#dc4034") : (u > 0.55 ? "#c8a868" : u < -0.5 ? "#fff6d0" : "#f4e0a8"));
      }
    }
    for (let k = -1; k < 3; k++) { const x = cx - 2 + k * 12 - spin; if (x > cx - 8 && x < cx + 8) { E(x, cy - 5, 2.4, 2.4, "#4cac40"); D(x - 1, cy - 6, "#b4ec74"); } }
    const lz = 24 + up * 9;
    P(K, () => E(cx, cy - 19 - up * 9, rx - 0.5, 4.6, "#eef3ff"));
    arc(cx, cy - 19 - up * 9, 6, 2.8, 0, Math.PI * 2, 1, "#8892b4");
    const g = I(-2, 6, lz + 4);
    P(K, () => E(g[0], g[1], 3.6, 3.6, "#6c7698"));
    const a = run ? t * Math.PI / 6 : 0;
    L(g[0] - Math.cos(a) * 3, g[1] - Math.sin(a) * 3, g[0] + Math.cos(a) * 3, g[1] + Math.sin(a) * 3, 1, "#f4f8ff");
    L(g[0] + Math.sin(a) * 3, g[1] - Math.cos(a) * 3, g[0] - Math.sin(a) * 3, g[1] + Math.cos(a) * 3, 1, "#f4f8ff");
    if (t >= 36 && t < 42) { L(cx - 14, cy - 34, cx - 11, cy - 32, 1, "#ffb420"); L(cx + 12, cy - 38, cx + 15, cy - 40, 1, "#ffb420"); L(cx - 13, cy - 26, cx - 10, cy - 27, 1, "#ffb420"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_can_opener_iso;
},
function(){
const chinese_checkers_iso = (() => {
  // 星形の六角盤ゲーム　12fps・48コマ
  const S = 80;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function prism(p, z, h, top, left, right) {
    const n = p.length / 2, faces = [], v = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1];
      const nx = (by - ay) * sg, ny = (ax - bx) * sg;
      if (nx + ny > 0) faces.push([ax + ay + bx + by, ax, ay, bx, by, nx > ny]);
      v.push(ax, ay, z + h);
    }
    faces.sort((a, b) => a[0] - b[0]);
    for (const [, ax, ay, bx, by, r] of faces) IQ([ax, ay, z + h, bx, by, z + h, bx, by, z, ax, ay, z], r ? right : left);
    IQ(v, top);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 39;
    const star = [];
    const world = (deg, r) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
    for (let i = 0; i < 12; i++) star.push(...world(i * 30 - 135, i % 2 ? 15 : 25));
    P(K, () => prism(star, -3, 7, "#e0a458", "#a46c2c", "#784818"));
    for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; L3(star[i * 2], star[i * 2 + 1], 4.2, star[j * 2], star[j * 2 + 1], 4.2, 1, "#f4c880"); }
    const hex = [];
    for (let i = 0; i < 6; i++) hex.push(...world(i * 60 - 105, 15), 4.1);
    IQ(hex, "#cc8c44");
    for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) {
      if (Math.abs(r + c) > 3) continue;
      const p = I(c * 4.2 + r * 2.1, r * 3.7, 4);
      R(p[0] - 1, p[1], 2, 1, "#6c3c14"); D(p[0], p[1] + 1, "#ffdc9c");
    }
    const inks = [["#8c5c08", "#d8980c", "#ffc828", "#fff4a0"], ["#14501c", "#248430", "#48bc48", "#c4f8a0"], ["#8480a4", "#bcb8d4", "#e8e6f8", "#ffffff"], ["#700c18", "#b41c28", "#ee3c40", "#ffb4a4"], ["#102470", "#1c44b4", "#3878ec", "#b0d4ff"], ["#381060", "#602098", "#9448cc", "#e4bcff"]];
    const list = [];
    for (let k = 0; k < 6; k++) {
      const deg = k * 60 - 135;
      list.push([...world(deg, 21.5), k]);
      list.push([...world(deg - 9.5, 17), k], [...world(deg + 9.5, 17), k]);
    }
    list.push([0, 8, 4], [-8, -1, 1]);
    const A = [8, 14], B = [0, 8 - 9], C = [-6, -8];
    const N = [3, 6], M = [-4, -5];
    let from = [9, 12], to = from, u = 0, hi = 11;
    const p0 = [9, 12], p1 = [1, 3], p2 = [-6, -7];
    if (t >= 6 && t < 16) { from = p0; to = p1; u = (t - 6) / 10; }
    else if (t >= 16 && t < 20) { from = to = p1; }
    else if (t >= 20 && t < 30) { from = p1; to = p2; u = (t - 20) / 10; }
    else if (t >= 30 && t < 36) { from = to = p2; }
    else if (t >= 36 && t < 46) { from = p2; to = p0; u = (t - 36) / 10; hi = 14; }
    list[18] = [5, 7.5, 4]; list[19] = [-2.5, -2, 1];
    list.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
    for (const [x, y, k] of list) {
      const q = I(x, y, 6.5);
      P(K, () => E(q[0], q[1], 2.5, 2.4, inks[k][2]));
      D(q[0] + 1, q[1] + 1, inks[k][0]); D(q[0], q[1] + 1, inks[k][1]); D(q[0] - 1, q[1] - 1, inks[k][3]);
    }
    const hx = from[0] + (to[0] - from[0]) * u, hy = from[1] + (to[1] - from[1]) * u, hop = Math.sin(Math.PI * u) * hi;
    const sh = I(hx + 1, hy + 1, 4.2);
    E(sh[0], sh[1], 3.6, 1.8, "#7c4818");
    const q = I(hx, hy, 7 + hop);
    P(K, () => E(q[0], q[1], 3.6, 3.5, ball(q[0], q[1], 4, 4, inks[3], 0.4)));
    D(q[0] - 1, q[1] - 2, "#ffffff"); D(q[0] - 2, q[1] - 1, "#ffffff");
    if (hop < 1 && t % 8 < 4) { L(q[0] - 8, q[1] - 3, q[0] - 6, q[1] - 2, 1, "#fff6b0"); L(q[0] + 8, q[1] - 3, q[0] + 6, q[1] - 2, 1, "#fff6b0"); L(q[0], q[1] - 9, q[0], q[1] - 7, 1, "#fff6b0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_checkers_iso;
},
function(){
const brass_ruler_iso = (() => {
  // 真鍮の三角定規セット　12fps・48コマ
  const S = 84;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function prism(p, z, h, top, left, right) {
    const n = p.length / 2, faces = [], v = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1];
      const nx = (by - ay) * sg, ny = (ax - bx) * sg;
      if (nx + ny > 0) faces.push([ax + ay + bx + by, ax, ay, bx, by, nx > ny]);
      v.push(ax, ay, z + h);
    }
    faces.sort((a, b) => a[0] - b[0]);
    for (const [, ax, ay, bx, by, r] of faces) IQ([ax, ay, z + h, bx, by, z + h, bx, by, z, ax, ay, z], r ? right : left);
    IQ(v, top);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 44;
    const slide = 2.4 * Math.sin(t * Math.PI / 24);
    const sweep = 6 + t * 2.6;
    const face = base => (x, y) => {
      const d = x + y * 2 - sweep * 2.2 - 6;
      if (d >= 0 && d < 7) return "#ffffff";
      if (d >= -5 && d < 0) return "#fff4bc";
      return (x - y * 2 + 200) % 29 < 2 ? "#fff0a8" : base;
    };
    const ruler = (outer, inner, z, base, side) => {
      P(K, () => {
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3;
          prism([outer[i * 2], outer[i * 2 + 1], outer[j * 2], outer[j * 2 + 1], inner[j * 2], inner[j * 2 + 1], inner[i * 2], inner[i * 2 + 1]], z, 4, face(base), side[0], side[1]);
        }
      });
      for (let i = 0; i < 3; i++) {
        const j = (i + 1) % 3;
        L3(outer[i * 2], outer[i * 2 + 1], z + 4.2, outer[j * 2], outer[j * 2 + 1], z + 4.2, 1, "#fff6c4");
        L3(inner[i * 2], inner[i * 2 + 1], z + 4.2, inner[j * 2], inner[j * 2 + 1], z + 4.2, 1, "#8c5a10");
      }
    };
    ruler([-18, -16, 15, -16, -18, 17], [-12, -10, 2, -10, -12, 4], 0, "#f0c448", ["#b07c1c", "#8c5c10"]);
    for (let x = -15; x < 10; x += 3) L3(x, -16, 4.3, x, x % 9 === 0 ? -12.5 : -14, 4.3, 1, "#6c440c");
    ruler([17 + slide, -19, 17 + slide, 18, -4 + slide, 18], [13 + slide, -3, 13 + slide, 14, 4 + slide, 14], 5, "#e4ac34", ["#a06c14", "#805008"]);
    for (let y = -13; y < 16; y += 3) L3(17 + slide, y, 9.3, y % 9 === 0 ? 14 + slide : 15.5 + slide, y, 9.3, 1, "#6c440c");
    { const q = I(15 + slide, 10, 9.5); E(q[0], q[1], 1.6, 1, "#6c440c"); }
    if (t % 24 < 8) { const s = [1, 2, 3, 4, 4, 3, 2, 1][t % 24], q = I(-18, -16, 10); L(q[0] - s, q[1], q[0] + s, q[1], 1, "#ffc830"); L(q[0], q[1] - s, q[0], q[1] + s, 1, "#ffc830"); D(q[0], q[1], "#ffffff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_iso;
},
function(){
const shoe_bench_iso = (() => {
  // 靴収納ベンチ　12fps・48コマ
  const S = 84;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function box(x, y, z, a, b, h, top, left, right) {
    IQ([x, y + b, z + h, x + a, y + b, z + h, x + a, y + b, z, x, y + b, z], left);
    IQ([x + a, y, z + h, x + a, y + b, z + h, x + a, y + b, z, x + a, y, z], right);
    IQ([x, y, z + h, x + a, y, z + h, x + a, y + b, z + h, x, y + b, z + h], top);
  }
  function faceY(y, x0, x1, z0, z1, c) { IQ([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], c); }
  function faceX(x, y0, y1, z0, z1, c) { IQ([x, y0, z1, x, y1, z1, x, y1, z0, x, y0, z0], c); }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 61;
    const wood = ["#5c2e14", "#82461e", "#ac6a2e", "#d49448", "#f4bc6c"];
    const sink = t < 12 ? 0 : t < 16 ? Math.round((t - 12) * 0.75) : t < 28 ? 3 : t < 34 ? Math.round(3 - (t - 28) / 2) : t < 38 ? -1 : 0;
    const post = (x, y) => P(K, () => box(x, y, 0, 3, 3, 32, wood[3], wood[2], wood[1]));
    post(-20, -10); post(17, -10);
    P(K, () => box(-18, -9, 3, 36, 17, 3, wood[4], wood[2], wood[1]));
    const shoe = (x, z, c) => {
      P(K, () => { box(x, 0, z, 13, 8, 3, c[2], c[1], c[0]); box(x, 0, z + 3, 6, 8, 4, c[2], c[1], c[0]); });
      faceY(8.2, x, x + 13, z, z + 1.5, "#fff4e4"); faceX(x + 13.2, 0, 8, z, z + 1.5, "#d8c8b4");
      L3(x + 7, 3, z + 3.4, x + 9, 7, z + 3.4, 1, "#ffffff"); L3(x + 9.5, 3, z + 3.4, x + 11.5, 7, z + 3.4, 1, "#ffffff");
      L3(x + 1, 4, z + 7.3, x + 4, 4, z + 7.3, 2, "#2c1420");
    };
    const red = ["#801420", "#c0242c", "#f0504c"], blue = ["#142874", "#2448b8", "#4c80ec"];
    shoe(-15, 6, red); shoe(2, 6, red);
    P(K, () => box(-18, -9, 17, 36, 17, 3, wood[4], wood[2], wood[1]));
    shoe(-15, 20, blue); shoe(2, 20, blue);
    post(-20, 7); post(17, 7);
    P(K, () => box(-21, -11, 32, 42, 22, 3, wood[4], wood[3], wood[1]));
    const h = 8 - sink;
    P(K, () => box(-19, -10, 35, 38, 20, h, "#7cdcc0", "#3ca890", "#247870"));
    faceY(10.2, -19, 19, 35, 36.5, "#1c5c58");
    IQ([-16, -8, 35.2 + h, 16, -8, 35.2 + h, 14, -6, 35.2 + h, -14, -6, 35.2 + h], "#b4f4dc");
    for (const x of [-11, 0, 11]) { const q = I(x, 0, 35 + h); E(q[0], q[1], 2, 1, "#1c6460"); D(q[0] - 2, q[1] - 1, "#c8fce8"); }
    if (sink >= 3) { L(14, 14, 17, 18, 1, "#7c88ac"); L(68, 28, 64, 30, 1, "#7c88ac"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoe_bench_iso;
},
function(){
const wilson_cloud_chamber_iso = (() => {
  // 卓上の霧箱観察盤　12fps・48コマ
  const S = 80;
  const K = "#291b26";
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
  function can(cx, cy, rx, h, top, side) {
    E(cx, cy, rx, rx / 2, side);
    R(cx - rx, cy - h, rx * 2 + 1, h + 1, side);
    E(cx, cy - h, rx, rx / 2, top);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const metal = ["#232840", "#3c4464", "#626c90", "#96a0c0", "#ccd6ee", "#f8fbff"];
    P(K, () => can(40, 57, 30, 12, metal[4], cyl(40, 30, metal.slice(0, 5), 0.4)));
    arc(40, 45, 30, 15, 0, Math.PI, 1, metal[5]); arc(40, 52, 30, 15, 0.1, Math.PI - 0.1, 1, metal[1]);
    E(40, 45, 26.5, 13, metal[2]);
    E(40, 45.5, 25, 12, "#10101c");
    const inDisc = (x, y) => ((x - 40) / 25) ** 2 + ((y - 45.5) / 12) ** 2 < 0.95;
    const ph = t * Math.PI / 24;
    [[25, 44, 10, 5], [38, 39, 9, 4], [53, 45, 11, 5], [32, 51, 11, 4], [49, 51, 9, 4]].forEach(([x, y, rx, ry], i) => {
      const cx = x + Math.sin(ph + i * 1.7) * 3, cy = y + Math.cos(ph + i);
      E(cx, cy, rx, ry, (px, py) => {
        if (!inDisc(px, py)) return null;
        const d = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2;
        return bay(px, py) < 0.9 - d * 0.75 ? (d < 0.25 ? "#8c90b0" : "#585c80") : null;
      });
    });
    const track = (x0, y0, x1, y1, a, b) => {
      const k = (t - a + 48) % 48;
      if (k >= b) return;
      const u = Math.min(1, (k + 1) / 4), fade = Math.min(1, (b - k) / 6);
      L(x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 1, (x, y) => bay(x, y) < fade ? "#ffffff" : null);
      if (k < 8) L(x0, y0 + 1, x0 + (x1 - x0) * u, y0 + 1 + (y1 - y0) * u, 1, (x, y) => bay(x, y) < 0.5 ? "#bcc8f4" : null);
    };
    track(21, 42, 45, 52, 2, 18);
    track(58, 41, 37, 49, 14, 18);
    track(26, 50, 54, 43, 26, 16);
    track(50, 55, 43, 38, 36, 16);
    track(29, 38, 34, 49, 42, 12);
    for (const x of [15, 65]) L(x, 29, x, 45, 1, "#a4c4ec");
    arc(40, 29, 25, 12, 0, Math.PI * 2, 1, "#a4c4ec");
    arc(40, 29, 25, 12, Math.PI * 1.08, Math.PI * 1.45, 2, "#ffffff");
    L(19, 33, 19, 41, 1, "#e8f4ff");
    E(40, 65, 3, 2.2, t % 12 < 6 ? "#50f48c" : "#186c3c");
    R(21, 62, 6, 2, metal[0]); R(53, 62, 6, 2, metal[0]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wilson_cloud_chamber_iso;
},
function(){
const oscilloscope_mini_iso = (() => {
  // 携帯ミニオシロスコープ　12fps・48コマ
  const S = 80;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function box(x, y, z, a, b, h, top, left, right) {
    IQ([x, y + b, z + h, x + a, y + b, z + h, x + a, y + b, z, x, y + b, z], left);
    IQ([x + a, y, z + h, x + a, y + b, z + h, x + a, y + b, z, x + a, y, z], right);
    IQ([x, y, z + h, x + a, y, z + h, x + a, y + b, z + h, x, y + b, z + h], top);
  }
  function faceY(y, x0, x1, z0, z1, c) { IQ([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], c); }
  function faceX(x, y0, y1, z0, z1, c) { IQ([x, y0, z1, x, y1, z1, x, y1, z0, x, y0, z0], c); }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 55;
    const m = t < 16 ? 0 : t < 24 ? (t - 16) / 8 : t < 40 ? 1 : 1 - (t - 40) / 8;
    P(K, () => { box(-19, -9, 0, 7, 17, 4, "#4c5474", "#343a54", "#22263c"); box(14, -9, 0, 7, 17, 4, "#4c5474", "#343a54", "#22263c"); });
    P(K, () => box(-21, -10, 4, 44, 19, 34, "#7c86ac", "#475072", "#2a3048"));
    faceY(9.2, -20, 22, 36, 37, "#8c96bc");
    P(K, () => {
      L3(-10, 0, 38, -10, 0, 44, 3, "#6c749c");
      L3(-10, 0, 44, 12, 0, 44, 3, "#8c96bc");
      L3(12, 0, 44, 12, 0, 38, 3, "#5c648c");
    });
    faceY(9.3, -18, 9, 9, 33, "#10121e");
    faceY(9.4, -16, 7, 11, 31, "#0a2c1c");
    for (let x = -14; x < 7; x += 5) for (let z = 13; z < 31; z += 2) { const q = I(x, 9.5, z); D(q[0], q[1], "#1c5c3c"); }
    for (let x = -16; x < 7; x += 2) { const q = I(x, 9.5, 21); D(q[0], q[1], "#2c7c50"); }
    const cyc = 1.5 + 2 * m, wz = x => 21 + 7 * Math.sin((x + 15) * Math.PI * 2 * cyc / 21 - t * Math.PI / 6);
    for (let x = -15; x < 6; x++) {
      L3(x, 9.6, wz(x) - 1, x + 1, 9.6, wz(x + 1) - 1, 1, "#20985c");
      L3(x, 9.6, wz(x), x + 1, 9.6, wz(x + 1), 1, "#68ff9c");
    }
    { const q = I(6, 9.6, wz(6)); R(q[0], q[1] - 1, 2, 2, "#e8fff0"); }
    const knob = (x, z, r, a) => {
      const q = I(x, 9.6, z);
      P(K, () => E(q[0] - 1, q[1] + 1, r, r, "#8c96bc"));
      E(q[0], q[1], r - 0.8, r - 0.8, ball(q[0], q[1], r, r, ["#7c86a8", "#b4bedc", "#e4eafa", "#ffffff"], 0.3));
      L(q[0], q[1], q[0] + Math.cos(a) * (r - 1), q[1] + Math.sin(a) * (r - 1), 1.4, "#e4483c");
    };
    knob(16, 28, 4.6, -2.4 + m * 3.2);
    knob(16, 16, 4, -0.8);
    for (const [x, c] of [[-14, "#ff6458"], [-8, "#ffd038"]]) { const q = I(x, 9.6, 6.5); E(q[0], q[1], 2, 1.8, c); D(q[0] - 1, q[1] - 1, "#ffffff"); }
    faceY(9.5, -2, 8, 5.5, 8, "#10121e");
    faceX(23.2, -7, 6, 12, 13.5, "#10121e"); faceX(23.2, -7, 6, 17, 18.5, "#10121e"); faceX(23.2, -7, 6, 22, 23.5, "#10121e");
    { const q = I(16, 9.6, 7); E(q[0], q[1], 1.6, 1.6, t % 8 < 4 ? "#68ff9c" : "#1c5c3c"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oscilloscope_mini_iso;
},
function(){
const parcel_locker_iso = (() => {
  // 街角の宅配ロッカー　12fps・48コマ
  const S = 84;
  const K = "#291b26";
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function box(x, y, z, a, b, h, top, left, right) {
    IQ([x, y + b, z + h, x + a, y + b, z + h, x + a, y + b, z, x, y + b, z], left);
    IQ([x + a, y, z + h, x + a, y + b, z + h, x + a, y + b, z, x + a, y, z], right);
    IQ([x, y, z + h, x + a, y, z + h, x + a, y + b, z + h, x, y + b, z + h], top);
  }
  function faceY(y, x0, x1, z0, z1, c) { IQ([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0], c); }
  function faceX(x, y0, y1, z0, z1, c) { IQ([x, y0, z1, x, y1, z1, x, y1, z0, x, y0, z0], c); }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 65;
    const open = t < 10 ? 0 : t < 16 ? (t - 10) / 6 : t < 38 ? 1 : t < 44 ? 1 - (t - 38) / 6 : 0;
    const blue = ["#245074", "#3878a0", "#58a8cc", "#84cce8", "#c4ecfc"];
    const white = ["#8c96b4", "#c0cae0", "#e8eefa", "#ffffff"];
    P(K, () => box(-20, -8, 0, 42, 15, 3, "#8890ac", "#586080", "#3c4260"));
    P(K, () => box(-19, -7, 3, 40, 13, 37, blue[3], blue[2], blue[1]));
    P(K, () => box(-21, -9, 40, 44, 17, 4, blue[4], blue[3], blue[1]));
    const door = (x, z, w, h, c) => {
      faceY(6.1, x - 1, x + w + 1, z - 1, z + h + 1, blue[0]);
      faceY(6.2, x, x + w, z, z + h, c[2]);
      L3(x, 6.3, z + h - 0.5, x + w, 6.3, z + h - 0.5, 1, c[3]);
      L3(x + w - 2.5, 6.3, z + h / 2 - 2, x + w - 2.5, 6.3, z + h / 2 + 2, 2, "#4c5474");
    };
    door(-17, 23, 10, 15, [blue[0], blue[1], blue[3], blue[4]]); door(-17, 6, 10, 14, white);
    door(-4, 30, 10, 8, white); door(-4, 6, 10, 9, [blue[0], blue[1], blue[3], blue[4]]);
    door(9, 30, 10, 8, [blue[0], blue[1], blue[3], blue[4]]); door(9, 6, 10, 21, white);
    faceX(21.2, -4, 3, 30, 31.5, blue[0]); faceX(21.2, -4, 3, 34, 35.5, blue[0]);
    if (open === 0) door(-4, 18, 10, 9, white);
    else {
      faceY(6.1, -5, 7, 17, 28, blue[0]);
      faceY(6.2, -4, 6, 18, 27, "#12162c");
      P("#4c2810", () => { box(-3, 2, 18, 8, 4, 7, "#f0c480", "#cc9450", "#9c6830"); });
      faceY(6.3, 0, 2, 18, 25, "#f8dc98"); faceY(6.4, 2.5, 4.5, 19, 22, "#ffffff");
      const a = open * 1.9, w = 10;
      const ex = -4 + Math.cos(a) * w, ey = 6.5 + Math.sin(a) * w;
      P(K, () => IQ([-4, 6.5, 27, ex, ey, 27, ex, ey, 18, -4, 6.5, 18], a > 1.57 ? white[1] : white[2]));
      if (a > 1.57) L3(-3.5 + Math.cos(a) * 3, 6.5 + Math.sin(a) * 8, 21, -3.5 + Math.cos(a) * 3, 6.5 + Math.sin(a) * 8, 24, 1, "#4c5474");
    }
    { const q = I(1, 9.2, 42); E(q[0], q[1], 2.4, 1.8, "#1c2440"); D(q[0], q[1], open > 0 ? "#50f48c" : (t % 8 < 4 ? "#ffd840" : "#8c6814")); D(q[0] + 1, q[1], open > 0 ? "#50f48c" : (t % 8 < 4 ? "#ffd840" : "#8c6814")); }
    if (t >= 10 && t < 17) { const q = I(8, 7, 23); L(q[0] + 1, q[1] - 5, q[0] + 4, q[1] - 7, 1, "#ffc820"); L(q[0] + 2, q[1], q[0] + 6, q[1], 1, "#ffc820"); L(q[0] + 1, q[1] + 5, q[0] + 4, q[1] + 7, 1, "#ffc820"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parcel_locker_iso;
}
]);
