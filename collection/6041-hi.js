window.pixelBatch("6041-hi",[
function(){
const salt_flat_sunset_hi = (() => {
  // 夕焼けの鏡面塩湖　12fps・48コマ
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
    const sky = ["#1c0c40", "#2e1254", "#461a66", "#642272", "#882c76", "#ac3a70", "#cc4c66", "#e6665a", "#f88652", "#ffaa5a", "#ffcc72", "#ffe89c"];
    const sea = ["#120828", "#1e0c3c", "#30144e", "#481c5a", "#662460", "#86325e", "#a44456", "#c05a4c", "#d87648", "#ea9854", "#f4b86c", "#fcd490"];
    const drift = Math.round(4 * Math.sin(t * Math.PI / 24));
    P("#120620", () => RR(16, 20, 132, 124, 13, (x, y) => {
      if (y < 82) {
        const g = Math.max(0, 1 - Math.hypot((x - 82) * 0.7, y - 82) / 46) * 0.28;
        return pick(sky, Math.max(0, Math.min(1, (y - 22) / 60 + g)), x, y, 1);
      }
      const wob = Math.sin(y * 0.9 + x * 0.06 + t * Math.PI / 12) * (y - 82) * 0.04;
      const g = Math.max(0, 1 - Math.hypot((x - 82) * 0.7, y - 82) / 46) * 0.2;
      return pick(sea, Math.max(0, Math.min(1, (142 - y + wob * 3) / 60 + g)), x, y, 1);
    }), 2);
    const cloud = (x, y, w, c, hiC, mirror) => {
      const Y = mirror ? 164 - y : y, d = mirror ? -1 : 1;
      L(x + drift, Y, x + drift + w, Y, 3, c); L(x + drift + 7, Y - 3 * d, x + drift + w - 11, Y - 3 * d, 3, c);
      L(x + drift + 4, Y + 3 * d, x + drift + w - 4, Y + 3 * d, 1, hiC); L(x + drift - 6, Y + d, x + drift + 4, Y + d, 1, c);
    };
    for (const mir of [false, true]) {
      cloud(28, 48, 40, mir ? "#5c2460" : "#a8387c", mir ? "#8c345c" : "#ff8a70", mir);
      cloud(94, 38, 36, mir ? "#40184e" : "#762a80", mir ? "#642460" : "#e06880", mir);
      cloud(104, 62, 28, mir ? "#b85c58" : "#ff9c6c", mir ? "#e8945c" : "#ffd88c", mir);
      cloud(24, 66, 24, mir ? "#b85c58" : "#f07c68", mir ? "#e8945c" : "#ffcc80", mir);
    }
    E(82, 82, 20, 20, (x, y) => y < 82 ? pick(["#ffc468", "#ffdc84", "#fff0ac", "#fffbe0"], (82 - y) / 20 * -1 + 1.1, x, y, 0.8) : null);
    for (let y = 84; y < 116; y += 3) {
      const w = Math.max(2, 21 - (y - 84) * 0.55), x = 82 + Math.round(Math.sin(y * 0.7 + t * Math.PI / 8) * 3.4);
      L(x - w, y, x + w, y, 1.6, y < 92 ? "#fff0ac" : y < 102 ? "#ffcc72" : "#f4a45c");
    }
    const ridge = [[18, 82, 26, 76, 33, 73, 39, 77, 47, 75, 55, 69, 62, 76, 70, 82], [98, 82, 108, 77, 114, 75, 120, 78, 128, 73, 135, 66, 140, 72, 146, 82]];
    for (const r of ridge) {
      Q(r, grad(r[0], 66, r[0], 82, ["#ffffff", "#f4e4fc", "#d8bce8"], 0.9));
      for (let i = 2; i < r.length - 4; i += 4) Q([r[i + 2], r[i + 3], r[i + 4] + 3, 81, r[i + 2] - 1, 81], "#b490d4");
      Q(r.map((v, i) => i % 2 ? 164 - v + 1 : v), (x, y) => y % 3 === 0 ? null : (y < 90 ? "#c49cd0" : "#8c5ca0"));
    }
    L(18, 82, 146, 82, 2, "#fff6e4"); L(46, 84, 118, 84, 1, "#ffd8a0");
    for (let i = 0; i < 16; i++) {
      const y = 93 + (i * 17) % 45, x = 24 + (i * 41 + t * 2) % 96, w = (t + i * 7) % 24 < 16 ? 11 : 5;
      L(x, y, x + w, y, 1, i % 3 === 0 ? "#ffc890" : i % 3 === 1 ? "#d47c9c" : "#8a54a0");
    }
    const salt = [[24, 133, 40, 128, 58, 134, 50, 141, 28, 140], [104, 137, 118, 133, 134, 135, 128, 141, 108, 141], [62, 139, 72, 136, 82, 140, 70, 142]];
    for (const s of salt) {
      P("#6c4c84", () => Q(s, grad(s[0], s[1] - 5, s[0], s[1] + 8, ["#ffffff", "#e8d4f4", "#b898d0"], 0.9)), 1);
    }
    L(28, 133, 45, 136, 1, "#b898d0"); L(40, 129, 45, 136, 1, "#b898d0"); L(45, 136, 50, 140, 1, "#b898d0"); L(110, 137, 128, 138, 1, "#b898d0");
    for (const [x, y, ph] of [[36, 31, 0], [122, 28, 12], [64, 27, 6], [138, 52, 18], [28, 38, 9]]) {
      const s = (t + ph) % 24 < 12 ? 3 : 1;
      L(x - s, y, x + s, y, 1, "#c8a8f0"); L(x, y - s, x, y + s, 1, "#c8a8f0"); D(x, y, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_flat_sunset_hi;
},
function(){
const crumbling_sandstone_hi = (() => {
  // 崩れ落ちる砂岩床　12fps・48コマ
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
    const sand = ["#3a1c0a", "#5c3014", "#804a1e", "#a4662a", "#c4863a", "#dea652", "#f0c474", "#fce0a0"];
    const open = t < 12 ? 0 : t < 20 ? (t - 12) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const gap = Math.round(open * 6);
    const rock = base => (x, y) => {
      const yy = y + x * 0.37 + Math.sin(x * 0.13) * 3 + Math.sin(x * 0.41) * 1.2;
      const layer = Math.floor(yy / 7);
      let v = base + (hash(layer, 3) - 0.5) * 2.2;
      if (yy % 7 < 1) v -= 1.6; else if (yy % 7 < 2.2) v += 0.9;
      const n = hash(x >> 1, y >> 1);
      if (n > 0.9) v -= 1.2; else if (n < 0.08) v += 1.1;
      return sand[Math.max(0, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.9 + 0.5)))];
    };
    const flat = (x, y) => {
      const n = hash(x >> 2, y >> 1), m2 = hash(x, y);
      const v = 5.6 - (x - 20) / 90 + (n > 0.78 ? -0.9 : n < 0.15 ? 0.7 : 0) + (m2 > 0.95 ? -1.5 : m2 < 0.04 ? 1.2 : 0);
      return sand[Math.max(0, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.8 + 0.5)))];
    };
    warp("main", () => {
      P("#1e0c02", () => {
        Q([18, 61, 50, 82, 50, 128, 42, 125, 36, 129, 33, 118, 26, 116, 25, 105, 18, 104], rock(2.4));
        Q([50, 82, 117, 58, 112, 70, 116, 78, 112, 83, 119, 93, 100, 105, 96, 119, 83, 113, 78, 116, 69, 130, 60, 123, 50, 128], rock(3.9));
        Q([18, 61, 46, 50, 82, 38, 92, 40, 103, 45, 97, 54, 117, 58, 50, 82], flat);
      }, 2);
      L(19, 61, 50, 81, 2, sand[7]); L(50, 81, 116, 58, 2, sand[7]); L(50, 83, 50, 126, 1.5, sand[1]); L(19, 63, 50, 83, 1, sand[2]);
      for (const [x, y, r] of [[40, 63, 6], [73, 52, 5], [87, 62, 7], [57, 71, 5], [30, 62, 3]]) {
        E(x, y, r, r * 0.45, sand[4]); arc(x, y, r, r * 0.45, 0.1, 3.0, 1.5, sand[7]); arc(x, y, r, r * 0.45, 3.3, 6.1, 1, sand[2]);
      }
      for (const [x, y, r] of [[30, 82, 3.5], [66, 96, 4], [94, 88, 3], [40, 106, 2.5]]) { E(x, y, r, r * 0.8, sand[1]); arc(x, y, r + 1, r, 0.2, 2.4, 1, sand[6]); }
    });
    at(gap, gap, () => {
      P("#1e0c02", () => {
        Q([121, 60, 146, 47, 141, 64, 144, 75, 133, 85, 127, 97, 121, 82, 115, 80, 118, 72], rock(3.4));
        Q([89, 38, 118, 29, 132, 37, 146, 47, 121, 60, 103, 54, 109, 45, 97, 41], flat);
      }, 2);
      L(104, 54, 121, 60, 2, sand[7]); L(121, 60, 145, 48, 2, sand[7]); L(121, 62, 122, 80, 1, sand[1]);
      E(122, 43, 6, 2.6, sand[4]); arc(122, 43, 6, 2.6, 0.1, 3.0, 1.5, sand[7]);
    });
    const crack = (a, b, c, d, w) => { L(a, b, c, d, w + open * 2.4, sand[0]); L(a + 2, b + 1, c + 2, d + 1, 1, sand[6]); };
    crack(62, 65, 72, 70, 2); crack(72, 70, 86, 61, 1.5); crack(62, 65, 52, 61, 1);
    crack(79, 74, 74, 89, 2.4); crack(74, 89, 84, 99, 2); crack(84, 99, 80, 115 - open * 4, 1.5);
    L(74, 89, 65, 94, 1, sand[0]); L(84, 99, 93, 98, 1, sand[0]); L(72, 70, 70, 77, 1, sand[1]);
    if (open > 0) { crack(35, 75, 39, 90, 1 + open); crack(39, 90, 32, 103, 1); }
    for (let i = 0; i < 6; i++) {
      const ph = (t + i * 8) % 48;
      if (ph >= 22) continue;
      const x = [113, 84, 61, 123, 98, 43][i] + ph * [0.45, 0.1, -0.2, 0.55, 0.2, -0.3][i];
      const y = Math.min(145, [96, 119, 130, 92, 114, 126][i] + ph * ph / 11);
      const r = i % 2 ? 5 : 3.4, a = ph * 0.25 + i;
      const pts = [];
      for (let k = 0; k < 6; k++) { const q = a + k * Math.PI / 3, rr = r * (0.75 + hash(i, k) * 0.45); pts.push(x + Math.cos(q) * rr, y + Math.sin(q) * rr); }
      P("#1e0c02", () => Q(pts, ball(x, y, r + 1, r + 1, sand.slice(1), 0.9)), 1);
    }
    for (let i = 0; i < 14; i++) {
      const ph = (t + i * 7) % 24;
      D(78 + (i * 13) % 56 + (ph >> 2), 122 + ph * 0.9 + (i % 3) * 2, ph < 12 ? sand[5] : sand[3]);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_sandstone_hi;
},
function(){
const fisherman_sweater_hi = (() => {
  // 縄編みアランセーター　12fps・32コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const wool = ["#5a3e26", "#7c5c3a", "#a08256", "#c2a674", "#dcc494", "#eedcb2", "#faeece", "#fffbec"];
    const w8 = (v, x, y) => wool[Math.max(0, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.7 + 0.5)))];
    const knit = base => (x, y) => {
      const k = x % 4, q = (y + (k < 2 ? k : 3 - k)) % 4;
      return w8(base(x, y) + (q === 0 ? -1.3 : q === 2 ? 0.5 : 0) + (k === 3 ? -0.6 : 0) + (hash(x, y) > 0.93 ? 0.8 : 0), x, y);
    };
    warp("knit", () => {
      const armL = knit((x, y) => 5.4 - (y - 40) / 70 - Math.abs(x - 34 + (y - 80) * 0.18) / 9 + 0.8);
      const armR = knit((x, y) => 4.8 - (y - 40) / 70 - Math.abs(x - 128 - (y - 80) * 0.18) / 9 + 0.6);
      P("#2e1c0c", () => Q([58, 29, 38, 38, 27, 58, 22, 86, 18, 126, 40, 130, 45, 94, 55, 66], armL), 2);
      P("#2e1c0c", () => Q([106, 29, 126, 38, 137, 58, 142, 86, 146, 126, 124, 130, 119, 94, 109, 66], armR), 2);
      const rib = (x, y) => w8([5.8, 6.4, 5, 2.8, 2, 3.6][x % 6] - (y - 120) / 30, x, y);
      P("#2e1c0c", () => { Q([18, 117, 41, 121, 40, 134, 17, 130], rib); Q([123, 121, 146, 117, 147, 130, 124, 134], rib); }, 2);
      for (let i = 0; i < 4; i++) { arc(40 + i, 68 + i * 12, 14, 6, 0.6, 1.9, 1, wool[3]); arc(124 - i, 68 + i * 12, 14, 6, 1.2, 2.5, 1, wool[3]); }
      P("#2e1c0c", () => Q([54, 33, 66, 25, 98, 25, 110, 33, 113, 140, 51, 140], knit((x, y) => 5.2 - Math.abs(x - 72) / 24 - (y > 130 ? 0.6 : 0))), 2);
      P("#2e1c0c", () => R(52, 126, 61, 15, rib), 1); L(52, 125, 112, 125, 2, wool[2]);
      R(68, 40, 29, 86, knit(() => 3.2));
      const cord = (x, y, half, lit) => {
        R(x - half - 1, y, 1, 1, wool[1]);
        for (let i = -half; i <= half; i++) D(x + i, y, w8(lit - Math.abs(i + 2) * 0.62 + ((y + i) % 4 === 0 ? -1 : 0), x + i, y));
        R(x + half + 1, y, 2, 1, wool[1]);
      };
      for (let y = 40; y < 125; y++) {
        const s = Math.sin(y * 0.19) * 8, over = Math.cos(y * 0.19) > 0;
        for (const sg of over ? [-1, 1] : [1, -1]) cord(Math.round(82 + s * sg), y, 5, 7);
      }
      for (const cx of [60, 104]) {
        R(cx - 7, 40, 15, 85, knit(() => 3));
        for (let y = 40; y < 125; y++) {
          const k = y % 18, dx = Math.round(k < 9 ? k * 0.65 : (17 - k) * 0.65);
          cord(cx - dx, y, 1, 6.6); cord(cx + dx, y, 1, 6);
          if (k >= 8 && k <= 10) E(cx, y, 2.4, 0.6, wool[6]);
        }
      }
      for (const x of [51, 68, 96, 112]) for (let y = 42; y < 124; y += 4) { E(x, y, 1.5, 1.8, wool[6]); D(x + 1, y + 2, wool[2]); }
      L(55, 34, 67, 42, 1.5, wool[1]); L(109, 34, 97, 42, 1.5, wool[1]);
      arc(45, 48, 13, 19, -0.6, 0.9, 1.5, wool[1]); arc(119, 48, 13, 19, 2.2, 3.7, 1.5, wool[1]);
      P("#2e1c0c", () => E(82, 29, 21, 11, (x, y) => w8([6, 6.6, 5, 3][(x + Math.round(y * 0.5)) % 4] - (x - 82) / 22, x, y)), 2);
      E(82, 26, 14, 6, grad(82, 20, 82, 32, ["#2a1808", "#4a2e18", "#6a4a2c"], 0.7)); arc(82, 26, 14, 6, 0.1, 3.0, 1.5, wool[6]);
      R(78, 27, 9, 4, "#fffbec"); L(80, 29, 84, 29, 1, "#a82c2c");
    }, y => Math.sin(t * Math.PI / 16 + y * 0.04) * 4 * Math.max(0, (y - 32) / 104));
    const g = (t * 4) % 128;
    if (g < 72) { L(12 + g / 8, 140 - g, 21 + g / 8, 140 - g, 1.5, "#8cb4ec"); arc(21 + g / 8, 136 - g, 4, 4, -1.6, 1.6, 1.5, "#8cb4ec"); }
    L(128 + (t % 8) * 2, 23, 139 + (t % 8) * 2 - 6, 23, 2, "#8cb4ec"); L(136 - (t % 8) * 2, 31, 147 - (t % 8) * 2, 31, 1.5, "#bcd4f8");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fisherman_sweater_hi;
},
function(){
const roasted_barley_latte_hi = (() => {
  // 麦茶ラテのガラス杯　12fps・48コマ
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
    const half = y => 36 - 12 * (y - 42) / 101;
    const sway = Math.round(4 * Math.sin(t * Math.PI / 24));
    const bob = Math.round(2 * Math.sin(t * Math.PI / 12));
    const tea = ["#3c1404", "#602408", "#86380c", "#ac5214", "#ce7420", "#e89834", "#fcbc54", "#ffdc90"];
    const milk = ["#a88460", "#c8a880", "#e0c8a0", "#f0dec0", "#faeedb", "#fffaf0"];
    const glassC = ["#6a88c0", "#8cacdc", "#b0ccf0", "#d0e4fc", "#eef7ff", "#ffffff"];
    P("#2c3c68", () => {
      E(82, 140, 24, 8.5, grad(58, 140, 106, 140, [glassC[4], glassC[2], glassC[1], glassC[2]], 0.9));
      Q([46, 42, 118, 42, 106, 140, 58, 140], (x, y) => {
        const u = (x - 82) / half(y);
        if (y < 55) return pick(glassC, Math.abs(u) > 0.88 ? 0.3 : u < -0.4 ? 1 : u < 0.3 ? 0.75 : 0.6, x, y, 0.9);
        if (Math.abs(u) > 0.91 || y > 133) return pick(glassC, y > 137 ? 0.2 : u < 0 ? 0.8 : 0.4, x, y, 0.9);
        const light = Math.max(0, 1 - Math.abs(u + 0.34) * 0.74);
        const swirl = Math.sin(x * 0.17 + t * Math.PI / 24) * 5 + Math.sin(x * 0.43 + y * 0.1) * 3;
        const edge = 100 + swirl;
        const mix = (y - edge + 9) / 18;
        if (bay(x, y) < mix) return pick(milk, Math.min(1, light + 0.12), x, y, 0.9);
        const wisp = y > edge - 24 && Math.sin((x + y * 0.6) * 0.3 + Math.sin(y * 0.2) * 2) > 0.8 ? 0.2 : 0;
        return pick(tea, Math.max(0, Math.min(1, light * 0.78 + (y - 60) / 260 + wisp)), x, y, 0.9);
      });
    }, 2);
    E(82, 57, 31, 6.5, ball(76, 56, 36, 9, tea.slice(3), 0.9)); arc(82, 57, 31, 6.5, 0.05, 3.1, 1, tea[7]); arc(82, 57, 31, 6.5, 3.2, 6.2, 1, tea[2]);
    const cube = (x, y) => {
      P(tea[3], () => Q([x, y + 4, x + 17, y, x + 23, y + 17, x + 6, y + 21], grad(x, y, x + 20, y + 20, ["#fff4d8", "#fcd48c", "#eca848", "#d88828", "#f4c064"], 0.9)), 1);
      L(x, y + 4, x + 17, y, 1.5, "#ffffff"); L(x, y + 4, x + 6, y + 21, 1, "#fff0cc"); L(x + 5, y + 8, x + 16, y + 5, 1, "#fff4dc"); L(x + 5, y + 8, x + 9, y + 18, 1, "#fff4dc");
      E(x + 8, y + 9, 2.6, 2, "#ffffff"); D(x + 16, y + 15, "#ffffff");
    };
    cube(54, 55 + bob); cube(83, 66 - bob);
    const stripe = (x, y) => (y + x) % 11 < 5 ? (x < 92 ? "#ff6c84" : "#d83c60") : (x < 92 ? "#fffaf4" : "#e8d4dc");
    L(88, 110, 91, 59, 9, (x, y) => bay(x, y) < 0.5 ? "#c0603c" : stripe(x, y));
    P("#5a1830", () => L(91, 57, 97 + sway, 21, 9, (x, y) => (y + x) % 11 < 5 ? (x < 92 + sway * 0.5 ? "#ff8c9c" : "#e0446c") : (x < 93 + sway * 0.5 ? "#ffffff" : "#e4ccd8")), 1);
    E(97 + sway, 21, 4.6, 2.6, "#8a2444"); E(97 + sway, 21, 2.4, 1.2, "#3c0c1c");
    arc(82, 42, 36, 8, 0, Math.PI, 3.5, glassC[4]); arc(82, 43, 36, 8, 0.1, Math.PI - 0.1, 1, glassC[1]);
    arc(82, 42, 36, 8, Math.PI, Math.PI * 2, 1.5, glassC[2]); arc(82, 42, 36, 8, 1.9, 2.7, 1.5, "#ffffff");
    L(56, 65, 63, 124, 4, (x, y) => bay(x, y) < 0.75 ? "#ffffff" : null); L(63, 68, 66, 92, 1.5, "#ffffff"); L(108, 63, 104, 92, 2, (x, y) => bay(x, y) < 0.5 ? "#ffffff" : null);
    L(66, 135, 94, 135, 2, "#ffffff"); arc(82, 131, 23, 6, 0.3, 2.8, 1.5, glassC[1]);
    for (const [x, y, ph, r] of [[70, 92, 0, 3], [99, 101, 16, 3], [75, 122, 32, 3.4], [95, 76, 24, 2.4], [62, 105, 8, 2.4], [103, 119, 40, 2], [68, 80, 4, 1.6]]) {
      E(x, y + 1, r, r * 1.3, glassC[3]); arc(x, y + 1, r, r * 1.3, 0.1, 2.6, 1, glassC[0]); D(x - 1, y, "#ffffff");
      if ((t + ph) % 48 < 6) { L(x - 7, y, x + 7, y, 1, "#ffffff"); L(x, y - 7, x, y + 7, 1, "#ffffff"); E(x, y, 2.4, 2.4, "#ffffff"); }
    }
    const dy = 68 + (t % 48) * 1.2;
    L(105, dy - 7, 105, dy, 1.5, glassC[3]); E(105, dy + 3, 2.8, 3.8, glassC[3]); D(104, dy + 2, "#ffffff"); D(106, dy + 5, glassC[0]);
    for (const [x, y] of [[125, 74], [37, 101]]) { L(x - 4, y, x + 4, y, 1, "#8cb4ec"); L(x, y - 4, x, y + 4, 1, "#8cb4ec"); D(x, y, "#ffffff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_barley_latte_hi;
},
function(){
const pop_up_pirate_barrel_hi = (() => {
  // 飛び出す黒ひげ樽　12fps・48コマ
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
    const wood = ["#2e1206", "#4e220a", "#723810", "#965218", "#b86e24", "#d68e38", "#eeb258", "#fcd484"];
    const iron = ["#14161f", "#262a3a", "#3c425a", "#58607c", "#7c86a2", "#a8b2ca", "#dce2f2"];
    const off = t < 4 || t >= 46 ? 11 : t < 14 ? 11 * (1 - (t - 4) / 10) : 0;
    const s = t >= 16 && t < 40 ? Math.sin(Math.PI * (t - 16) / 24) : 0;
    P("#1e0a02", () => E(82, 83, 41, 15, grad(41, 70, 123, 96, [wood[6], wood[5], wood[4], wood[3]], 0.9)), 2);
    E(82, 83, 35, 11, ball(82, 90, 48, 22, ["#140602", "#220c04", "#341608"], 1));
    at(0, 18 - 45 * s, () => {
      const skin = ["#a86048", "#cc8464", "#e8a884", "#fcc8a4", "#ffe0c4"];
      if (s > 0.2) {
        P("#4a2410", () => { L(68, 96, 50, 80, 10, grad(46, 72, 62, 92, ["#ffd860", "#e8a820", "#a87010"], 0.8)); L(96, 96, 114, 80, 10, "#c88c18"); E(48, 77, 6.5, 6.5, skin[3]); E(116, 77, 6.5, 6.5, skin[2]); }, 2);
      }
      P("#3a1c04", () => E(82, 99, 19, 21, ball(82, 96, 22, 25, ["#7a4a08", "#a87010", "#d09418", "#f0b828", "#ffdc60"], 0.9)), 2);
      Q([75, 82, 89, 82, 87, 116, 77, 116], cyl(82, 8, ["#c4b49c", "#e8dcc4", "#fffaec"], 0.8));
      L(75, 84, 77, 115, 1.5, "#7a4a08"); L(89, 84, 87, 115, 1.5, "#7a4a08");
      for (const y of [95, 103, 111]) { E(82, y, 2.2, 2.2, "#6a3c08"); D(81, y - 1, "#ffdc60"); }
      P("#4a2410", () => E(82, 71, 20, 19, ball(80, 68, 24, 23, skin, 0.8)), 2);
      P("#04282a", () => {
        Q([61, 66, 63, 56, 71, 49, 82, 46, 93, 49, 101, 56, 103, 66, 92, 62, 82, 61, 72, 62], ball(78, 54, 28, 18, ["#0a4c50", "#107070", "#1c9890", "#3cc0ac", "#80e4cc"], 0.9));
        Q([99, 58, 116, 52, 111, 60, 115, 68, 101, 66], grad(100, 54, 115, 68, ["#1c9890", "#107070", "#0a4c50"], 0.8));
      }, 2);
      for (const [x, y] of [[71, 56], [85, 51], [95, 60], [80, 57]]) { E(x, y, 2, 2, "#fffaec"); }
      for (const x of [74, 90]) { E(x, 70, 3.4, 4.4, "#2a1a2c"); E(x - 1, 68, 1.4, 1.6, "#ffffff"); L(x - 4, 63, x + 3, 64, 1.5, "#3a2430"); }
      E(82, 76, 3.8, 2.8, skin[1]); E(81, 75, 1.6, 1.2, skin[4]);
      for (const x of [66, 98]) E(x, 76, 4, 2.6, (px, py) => bay(px, py) < 0.6 ? "#f07c70" : null);
      P("#140c14", () => { E(82, 85, 15, 8, ball(78, 82, 20, 12, ["#1c101c", "#32222e", "#4a3440", "#6c5060"], 0.9)); L(71, 80, 93, 80, 4, "#32222e"); }, 1);
      for (let x = 71; x <= 93; x += 4) L(x, 85, x + 1, 90, 1, "#6c5060");
      if (s > 0.3) { E(82, 83, 5.5, 4.4, "#5a0e18"); E(82, 85, 3, 2, "#e8626a"); } else L(78, 83, 86, 83, 1.5, "#e89488");
    });
    const front = [];
    for (let a = 0; a <= 16; a++) front.push(82 - 41 * Math.cos(Math.PI * a / 16), 83 + 15 * Math.sin(Math.PI * a / 16));
    front.push(129, 114, 121, 141, 105, 148, 59, 148, 43, 141, 35, 114);
    P("#1e0a02", () => Q(front, (x, y) => {
      const u = (x - 82) / 47;
      const seam = (x + 3) % 16;
      if (seam === 0) return wood[0];
      let v = 6 - Math.abs(u + 0.38) * 4.6 + (hash((x + 3) >> 4, 1) - 0.5) * 1.2;
      if (seam === 1) v += 1;
      const g = Math.sin(x * 1.3 + Math.sin(y * 0.11 + (x >> 3)) * 2.5);
      if (g > 0.75) v -= 1.1;
      return wood[Math.max(1, Math.min(7, Math.floor(v + (bay(x, y) - 0.47) * 0.8 + 0.5)))];
    }), 2);
    arc(82, 83, 41, 15, 0, Math.PI, 3, wood[6]); arc(82, 82, 41, 15, 0.2, 2.6, 1, wood[7]); arc(82, 86, 41, 15, 0.12, Math.PI - 0.12, 1, wood[1]);
    for (const [y, rx] of [[98, 46], [129, 44]]) {
      arc(82, y, rx, 12, 0.04, Math.PI - 0.04, 10, grad(36, y, 128, y, [iron[4], iron[5], iron[3], iron[2], iron[1]], 0.9));
      arc(82, y - 4, rx, 12, 0.1, Math.PI - 0.1, 1, iron[5]); arc(82, y + 4, rx, 12, 0.1, Math.PI - 0.1, 1.5, iron[0]);
      for (let i = 1; i < 7; i++) { const q = i * Math.PI / 7, x = 82 + Math.cos(q) * rx, yy = y + Math.sin(q) * 12; E(x, yy, 2.2, 2.2, iron[1]); E(x - 0.5, yy - 0.5, 1.2, 1.2, iron[6]); }
    }
    for (const [x, y] of [[49, 113], [115, 122], [49, 134], [110, 109], [75, 116], [91, 136]]) { RR(x - 3, y - 6, 6, 12, 2, wood[0]); L(x + 3, y - 4, x + 3, y + 4, 1, wood[6]); }
    const sword = (x, y, dx, dy, c, len) => {
      const gx = x + dx * len, gy = y + dy * len;
      P("#141020", () => {
        L(x, y, gx, gy, 4.5, iron[6]);
        L(gx + dy * 9, gy - dx * 9, gx - dy * 9, gy + dx * 9, 5, "#f4bc28");
        L(gx + dx * 4, gy + dy * 4, gx + dx * 14, gy + dy * 14, 6, c[1]);
        E(gx + dx * 17, gy + dy * 17, 4.2, 4.2, "#f4bc28");
      }, 2);
      L(x, y, gx, gy, 1, iron[4]);
      L(gx + dy * 7 - dx, gy - dx * 7 - dy, gx - dy * 7 - dx, gy + dx * 7 - dy, 1, "#fff0a0");
      for (let k = 6; k <= 12; k += 3) L(gx + dx * k + dy * 3, gy + dy * k - dx * 3, gx + dx * (k + 2) - dy * 3, gy + dy * (k + 2) + dx * 3, 1, c[0]);
      L(gx + dx * 4 + dy * 2, gy + dy * 4 - dx * 2, gx + dx * 13 + dy * 2, gy + dy * 13 - dx * 2, 1, c[2]);
      E(gx, gy, 2, 2, "#e0485c"); D(gx + dx * 16 - 1, gy + dy * 16 - 1, "#ffffff");
    };
    sword(48, 116, -1, 0, ["#102868", "#2c60d0", "#84b4ff"], 9);
    sword(118, 129, 0.97, 0.24, ["#104818", "#2c9438", "#98e47c"], 9);
    sword(48, 139, -0.97, 0.24, ["#3a1460", "#7a38b0", "#cc94f4"], 9);
    sword(113, 111, 0.8, -0.6, ["#6a0814", "#e02830", "#ff948c"], 11 + off);
    if (t >= 16 && t < 23) for (const [a, b, c, d] of [[32, 68, 20, 56], [132, 63, 144, 51], [41, 45, 35, 31], [123, 41, 131, 29]]) { L(a, b, c, d, 3.5, "#f0a018"); L(a, b, c, d, 1, "#fff6a0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pop_up_pirate_barrel_hi;
},
function(){
const synchronized_diving_hi = (() => {
  // 息の合う二人飛び込み　12fps・48コマ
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
    const skin = ["#8c4c34", "#b06c4c", "#d08c68", "#eaac84", "#fcc8a0", "#ffe0c0"];
    const water = ["#0c3c70", "#125898", "#1c78bc", "#2c9cd4", "#4cc0e4", "#8ce0f0", "#d0f8fc"];
    const ripple = t * Math.PI / 12;
    let cy = 50, a = 0, tuck = 0, arms = 0, show = true;
    if (t >= 4 && t < 8) cy = 54;
    else if (t >= 8 && t < 30) {
      const u = (t - 8) / 22;
      cy = 50 - 23 * u + 59 * u * u;
      a = u * Math.PI * 3;
      tuck = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.25)));
      arms = Math.min(1, u * 3);
    } else if (t >= 30 && t < 37) { cy = 86 + (t - 30) * 6.5; a = Math.PI; arms = 1; }
    else if (t >= 37 && t < 44) show = false;
    P("#242c4c", () => R(17, 78, 130, 8, grad(17, 78, 17, 86, ["#f4f8ff", "#c8d4ec", "#8c98bc", "#5c688c"], 0.8)), 2);
    for (let x = 22; x < 144; x += 4) D(x, 79, "#8c98bc");
    R(17, 82, 130, 1, "#4cc0e4");
    const diver = (cx, suit) => {
      const r = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      const hand = [2 + 18 * (1 - arms), -29 + 19 * (1 - arms)];
      const elbow = [-2 + 10 * (1 - arms), -20 + 11 * (1 - arms)];
      const knee = [tuck * 14, 14 - tuck * 4], foot = [tuck * 2, 25 - tuck * 11];
      P("#3a1c14", () => {
        L(...r(-1, -9), ...r(...elbow), 6, skin[3]);
        L(...r(...elbow), ...r(...hand), 4.4, skin[3]);
        L(...r(0, 6), ...r(...knee), 9, skin[3]);
        L(...r(...knee), ...r(...foot), 6.4, skin[3]);
        L(...r(...foot), ...r(foot[0] + 3, foot[1] + 3), 4, skin[3]);
        L(...r(0, -9), ...r(0, -2), 15, skin[3]);
        L(...r(0, -3), ...r(0, 7), 13, suit[2]);
        const h = r(0, -18); E(h[0], h[1], 8.4, 8.4, ball(h[0], h[1], 9, 9, skin.slice(1), 0.8));
        const c = r(0, -21); E(c[0], c[1], 7.4, 5, ball(c[0], c[1] - 1, 8, 6, suit, 0.8));
      }, 2);
      L(...r(-4, -3), ...r(-3, 7), 2, suit[4]); L(...r(4, -2), ...r(3, 7), 2.4, suit[1]);
      L(...r(-5, -2), ...r(5, -2), 1.5, suit[4]); L(...r(0, -9), ...r(0, -3), 1, skin[1]);
      L(...r(-2, -8), ...r(elbow[0] - 1, elbow[1]), 1.5, skin[5]); L(...r(3, 8), ...r(knee[0] + 2, knee[1]), 1.5, skin[2]); L(...r(-3, 8), ...r(knee[0] - 2, knee[1]), 1.5, skin[5]);
      const e = r(4, -17); E(e[0], e[1], 1.6, 1.6, "#2a1a2c"); const mouth = r(5, -13); D(mouth[0], mouth[1], "#a8483c");
    };
    if (show) { diver(50, ["#0c1c60", "#1838a0", "#2c60d8", "#5c94f4", "#b4d4ff"]); diver(114, ["#5c0814", "#a01424", "#d82c38", "#fc6464", "#ffc4bc"]); }
    P("#08284c", () => RR(16, 119, 132, 30, 12, (x, y) => {
      const w = Math.sin(x * 0.15 + ripple) * 3 + Math.sin(x * 0.37 - ripple) * 1;
      const d = y + w - 119;
      if (d < 4) return water[6];
      const caustic = Math.sin(x * 0.22 + Math.sin(y * 0.4 + ripple) * 2) + Math.sin(y * 0.55 - x * 0.1 - ripple);
      return pick(water, Math.max(0, Math.min(1, 0.78 - d / 36 + (caustic > 1.35 ? 0.26 : 0))), x, y, 0.9);
    }), 2);
    for (let i = 0; i < 9; i++) {
      const x = 24 + (i * 37 + (t >> 1) * 4) % 108, y = 128 + (i * 7) % 16;
      L(x, y, x + 8, y, 1, water[5]); L(x + 2, y - 1, x + 5, y - 1, 1, water[6]);
    }
    if (t >= 33 && t < 46) {
      const k = t - 33;
      for (const cx of [50, 114]) {
        if (k < 8) {
          P("#2c9cd4", () => {
            const h = Math.max(0, 22 - Math.abs(k - 3) * 5);
            L(cx, 121, cx - 2, 121 - h, 6, water[6]); L(cx - 3, 121, cx - 9, 123 - h * 0.6, 4, water[5]); L(cx + 3, 121, cx + 9, 123 - h * 0.7, 4, "#ffffff");
            E(cx, 121, 7 + k * 2, 4.5, water[6]);
          }, 1);
          E(cx, 120, 4 + k, 2.4, "#ffffff");
        } else { arc(cx, 126, (k - 6) * 3.6, (k - 6) * 1.1, 0, Math.PI * 2, 2, water[6]); arc(cx, 126, (k - 7) * 2.4, (k - 7) * 0.7, 0, Math.PI * 2, 1, water[5]); }
        for (let i = -4; i <= 4; i++) {
          if (!i) continue;
          const x = cx + i * k * 0.95, y = 119 - (7 - Math.abs(i)) * k * 1.05 + k * k * 0.46;
          if (y < 123) { E(x, y, k < 8 ? 2.6 : 1.6, k < 8 ? 3 : 2, water[5]); E(x - 1, y - 1, 1.2, 1.2, "#ffffff"); }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synchronized_diving_hi;
},
function(){
const ceramic_wind_chime_hi = (() => {
  // 陶器のしずく風鈴　12fps・36コマ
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
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 36;
    const sw = Math.sin(t * Math.PI / 18);
    const k = t % 18;
    const glaze = ["#0a1640", "#10245e", "#183884", "#2254aa", "#3478cc", "#58a0e4", "#8cc6f4", "#c8e8ff", "#f4fcff"];
    const fade = c => (x, y) => bay(x, y) < (k > 11 ? (18 - k) / 7 : 1) ? c : null;
    for (const [a, b] of [[-0.45, 0.45], [Math.PI - 0.45, Math.PI + 0.45]]) {
      arc(82, 62, 47 + k, 41 + k * 0.9, a, b, 2.5, fade("#4c94e0"));
      arc(82, 62, 41 + k * 0.7, 34, a * 0.99 + 0.18, b * 0.99 - 0.18, 1.5, fade("#8cc6f4"));
    }
    P("#4a2c10", () => arc(82, 22, 5.5, 6.5, 0, Math.PI * 2, 3.4, grad(76, 16, 88, 28, ["#fce0a0", "#d0a860", "#8c6830"], 0.8)), 1);
    L(82, 28, 82 + sw * 2, 36, 2.6, "#a8844c"); E(82 + sw * 2, 34, 3, 3, "#d0a860");
    const cx = 82 + Math.round(sw * 3), c2 = 82 + Math.round(sw * 9);
    L(cx, 80, c2, 106, 2, "#d8c498"); L(cx + 1, 80, c2 + 1, 106, 1, "#8c744c");
    P("#2a1c10", () => E(c2, 97, 7.5, 7.5, ball(c2, 97, 8, 8, ["#6c4c2c", "#9c7c50", "#ccac78", "#f0d8a8", "#fff4d8"], 0.8)), 1);
    const shade = ball(cx - 3, 68, 46, 42, glaze.slice(0, 8), 1);
    const bell = [cx - 8, 34, cx + 8, 34, cx + 19, 40, cx + 27, 49, cx + 33, 61, cx + 36, 76, cx + 41, 83, cx - 41, 83, cx - 36, 76, cx - 33, 61, cx - 27, 49, cx - 19, 40];
    P("#060c28", () => Q(bell, (x, y) => {
      const lx = x - cx;
      const drip = 66 + Math.sin(lx * 0.21) * 5 + Math.sin(lx * 0.53) * 3;
      if (y > drip && y < 79) return pick(glaze, Math.max(0, 0.34 - (lx + 14) / 130), x, y, 0.9);
      if (hash(lx + 90, y) > 0.975) return glaze[7];
      return shade(x, y);
    }), 2);
    arc(cx, 80, 39, 6.5, 0, Math.PI, 3.4, glaze[1]); arc(cx, 77, 37, 7, 0.2, Math.PI - 0.2, 1.5, glaze[6]); E(cx, 84, 34, 2.6, "#060c28");
    arc(cx, 66, 26, 26, Math.PI * 1.04, Math.PI * 1.42, 4, glaze[7]);
    arc(cx, 66, 26, 26, Math.PI * 1.1, Math.PI * 1.34, 2, "#ffffff");
    arc(cx, 66, 26, 26, Math.PI * 1.48, Math.PI * 1.54, 4, "#ffffff");
    L(cx + 27, 60, cx + 31, 73, 2, glaze[5]);
    for (let i = 0; i < 3; i++) {
      const bx = cx - 19 + i * 19, by = 58 + (i % 2) * 6;
      for (let j = 0; j < 5; j++) { const q = j * Math.PI * 2 / 5 - 1.57; E(bx + Math.cos(q) * 4.2, by + Math.sin(q) * 4.2, 2.6, 2.6, i === 0 ? "#f4fcff" : "#c8e8ff"); }
      E(bx, by, 2, 2, "#ffd860"); D(bx - 1, by - 1, "#fff8d0");
    }
    const bend = Math.sin(t * Math.PI / 18 - 0.9) * 13;
    const wide = 12.5 - Math.abs(Math.sin(t * Math.PI / 12)) * 3.2;
    P("#0c2450", () => Q([c2 - wide, 105, c2 + wide, 105, c2 + wide + bend, 148, c2 - wide + bend, 148], (x, y) => {
      const lx = x - c2 - bend * (y - 105) / 43;
      const v = y + Math.round(Math.sin(lx * 0.4) * 3);
      if (v % 12 === 0) return "#ffffff";
      if (v % 12 === 1 || v % 12 === 5) return "#a8dcf8";
      return pick(["#14508c", "#1c70b4", "#2c92d4", "#48b0e8", "#74ccf4"], Math.max(0, Math.min(1, 0.72 - lx / (wide * 2) - (hash(x, y) > 0.9 ? 0.2 : 0))), x, y, 0.9);
    }), 2);
    L(c2 - wide + 2, 107, c2 - wide + 2 + bend * 0.9, 145, 1, "#c8ecff"); E(c2, 109, 2.6, 2.6, "#0c2450"); D(c2 - 1, 108, "#d8c498");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_wind_chime_hi;
},
function(){
const bamboo_xylophone_hi = (() => {
  // 竹筒の打楽器トロントン　12fps・48コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const bam = ["#1c3c10", "#2e5c18", "#467e22", "#64a02e", "#88c040", "#aedc5a", "#d4f284", "#f4ffc0"];
    const rope = ["#4a220c", "#7a3c14", "#ac5c20", "#d88838", "#f4bc6c"];
    const idx = (t / 6) | 0, k = t % 6;
    const tx = i => 20 + i * 16, th = i => 92 - i * 6.8;
    const ty = i => Math.round(96 - th(i) / 2) + (i === idx && k < 2 ? 3 : 0);
    L(16, 62, 150, 82, 4, rope[1]);
    for (let i = 0; i < 8; i++) {
      const x = tx(i), y = ty(i), h = Math.round(th(i));
      P("#0e2206", () => RR(x, y, 14, h, 4, (px, py) => {
        const u = (px - x - 6.5) / 7.5;
        let v = 6 - Math.abs(u + 0.42) * 4.4 + (hash(px, (py >> 4) + i) - 0.5) * 1.3;
        if (px - x === 3) v += 0.8;
        return bam[Math.max(0, Math.min(7, Math.floor(v + (bay(px, py) - 0.47) * 0.8 + 0.5)))];
      }), 2);
      E(x + 6.5, y + 3.5, 6, 3.4, "#e8d890"); arc(x + 6.5, y + 3.5, 6, 3.4, 0, Math.PI * 2, 1, bam[2]);
      E(x + 6.5, y + 3.8, 3.4, 1.8, "#6a5418"); E(x + 6.5, y + 4.4, 2.4, 1, "#3a2c08");
      const n = y + Math.round(h * 0.55);
      R(x, n, 14, 2, bam[1]); R(x, n + 2, 14, 2, bam[6]); R(x, n + 4, 14, 1, bam[2]);
      L(x + 8, n + 6, x + 8, Math.min(y + h - 6, n + 15), 1, bam[2]); L(x + 4, y + 8, x + 4, n - 4, 1, (px, py) => bay(px, py) < 0.6 ? bam[7] : null);
      if (i === idx && k < 3) { L(x - 2, y + 10, x - 2, y + h - 10, 1.5, "#f4bc28"); L(x + 16, y + 10, x + 16, y + h - 10, 1.5, "#f4bc28"); }
    }
    for (let i = 0; i < 8; i++) {
      const x = tx(i), a = 66 + i * 3.4, b = 126 - i * 3;
      for (const [y0, y1] of [[a, a + 2], [b, b - 2]]) {
        L(x - 1, y0, x + 14, y1, 6, rope[1]); L(x - 1, y0 - 1, x + 14, y1 - 1, 2, (px, py) => (px + py) % 4 < 2 ? rope[3] : rope[2]);
        E(x + 6.5, (y0 + y1) / 2, 3.2, 3.8, ball(x + 6.5, (y0 + y1) / 2, 3.2, 3.8, rope, 0.7));
      }
      if (i < 7) { L(x + 14, a + 2, x + 16, a + 3.4, 2, rope[2]); L(x + 14, b - 2, x + 16, b - 3, 2, rope[2]); }
    }
    for (let m = 0; m < 2; m++) {
      const wait = (m - idx % 2 + 2) % 2;
      const next = (idx + wait) % 8;
      const prev = (next + 6) % 8;
      const u = wait ? 0.5 + k / 12 : 1;
      const hit = !wait && k < 2;
      const x = !wait ? tx(next) + 7 : tx(prev) + 7 + (tx(next) - tx(prev)) * u;
      const base = !wait ? ty(next) : ty(prev) + (ty(next) - ty(prev)) * u;
      const y = hit ? base + 12 : base - 2 - (wait ? Math.sin(u * Math.PI) * 9 : Math.min(6, (k - 1) * 2));
      const c = m ? ["#0c1c58", "#1c3c9c", "#2c64d4", "#5c98f4", "#b4d8ff"] : ["#540814", "#94141c", "#d02c30", "#f86458", "#ffc4b8"];
      P("#3a2008", () => L(x, y, x + (m ? 12 : -10), y - 24, 3.6, "#e4b468"), 1);
      L(x - 1, y, x + (m ? 11 : -11), y - 24, 1, "#fce0a8");
      P(c[0], () => E(x, y, 8.6, 8.6, ball(x, y, 8.6, 8.6, c, 0.8)), 2);
      for (let j = -1; j <= 1; j++) arc(x, y - 3 + j * 4, 8, 3, 0.4, 2.7, 1, c[1]);
      E(x - 3, y - 3, 2.2, 1.8, c[4]);
    }
    {
      const x = tx(idx) + 7, y = ty(idx) + th(idx) + 5 + k;
      E(x - 1, y + 4, 4.4, 3.2, "#f0a018"); L(x + 2.5, y + 4, x + 2.5, y - 4, 2, "#f0a018"); L(x + 2.5, y - 4, x + 7, y - 1, 2, "#f0a018"); D(x - 3, y + 3, "#fff0a0");
      E(x - 11, y - 1 + k * 0.5, 2.2, 2.2, "#ffd040"); E(x + 13, y - 1 + k * 0.5, 2.2, 2.2, "#ffd040");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_xylophone_hi;
},
function(){
const mother_of_pearl_shell_hi = (() => {
  // 真珠母貝の光沢片　12fps・48コマ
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
  function inP(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ins = !ins;
    }
    return ins;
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
    const shell = [27, 92, 27, 74, 32, 60, 45, 41, 60, 31, 72, 25, 100, 23, 114, 29, 126, 38, 138, 55, 143, 70, 141, 90, 129, 112, 116, 119, 104, 126, 92, 134, 82, 143, 61, 146, 52, 140, 47, 134, 52, 118, 42, 116, 33, 111];
    const inShell = (x, y) => inP(shell, x, y);
    const hues = ["#ffc0dc", "#f4c4f4", "#d8c8ff", "#bcd4ff", "#ace8fc", "#aef4e4", "#ccfad4", "#f4fcd4", "#fff0d8", "#ffd8d4"];
    const mid = ["#e490bc", "#c894d8", "#a89ce4", "#8ca8e8", "#78c0e0", "#78ccc4", "#98d4ac", "#c8d8a4", "#e4c4a0", "#e8a8ac"];
    const deep = ["#a85c90", "#8c60a8", "#706cb4", "#5878b8", "#488cac", "#489894", "#649c80", "#90a074", "#b08c70", "#b47480"];
    warp("under", () => P("#3a2450", () => Q(shell.map((v, i) => i % 2 ? v + 5 : v + 3), (x, y) => (x + y) % 7 < 3 ? "#a488b8" : "#806498"), 2));
    P("#4a2c60", () => Q(shell, (x, y) => {
      const r = Math.sqrt((x - 57) * (x - 57) + (y - 139) * (y - 139)), a = Math.atan2(y - 139, x - 57);
      const flow = r / 34 + Math.sin(a * 4 + r * 0.04) * 0.55 + (x - y) / 180 - t / 48 + 10;
      const f = (flow % 1) * 10, i = f | 0;
      const h = bay(x, y) < f - i ? (i + 1) % 10 : i % 10;
      const l = (x - 78) / 62 * 0.5 + (y - 74) / 60 * 0.62;
      const wave = Math.sin(r * 0.34 + Math.sin(a * 9) * 1.2);
      const v = l + (wave > 0.7 ? 0.16 : 0);
      if (bay(x + 1, y + 2) < (v - 0.34) * 2.4) return deep[h];
      if (bay(x + 1, y + 2) < (v + 0.02) * 2) return mid[h];
      return bay(x + 3, y) < (-v - 0.34) * 2.2 ? "#ffffff" : hues[h];
    }), 2);
    warp("ridges", () => {
    for (const r of [30, 52, 75, 99]) {
      arc(57, 139, r, r * 0.98, -2.0, 0.1, 1, (x, y) => inShell(x, y) ? "#9c74b4" : null);
      arc(57, 137, r, r * 0.98, -1.85, -0.3, 1.5, (x, y) => inShell(x, y) ? "#fff4fc" : null);
    }
    for (const [x, y] of [[39, 58], [61, 34], [88, 26], [116, 35], [134, 61], [137, 97]]) {
      L(57, 135, x, y, 1, (px, py) => Math.hypot(px - 57, py - 139) > 22 && bay(px, py) < 0.55 ? "#b488c8" : null);
      L(59, 135, x + 2, y, 1, (px, py) => Math.hypot(px - 57, py - 139) > 26 && bay(px, py) < 0.45 ? "#ffffff" : null);
    }
    L(32, 66, 46, 45, 3, "#fff8fc"); L(47, 43, 70, 29, 3, "#fff8fc"); L(73, 28, 98, 27, 3, "#fff8fc"); L(99, 27, 112, 32, 2, "#e8f4ff");
    E(61, 132, 10, 8, ball(61, 132, 10, 8, ["#8c6c98", "#c4a8c8", "#ecd8e8", "#fff6fa"], 0.9)); arc(61, 132, 10, 8, 0, Math.PI * 2, 1, "#6c4c84"); E(58, 129, 3, 2.4, "#ffffff");
    L(136, 92, 126, 108, 1.5, "#6c4c84"); L(126, 108, 130, 109, 1.5, "#6c4c84");
    });
    for (const [x, y, ph] of [[59, 55, 0], [112, 67, 16], [95, 106, 32], [50, 93, 24]]) {
      const q = (t + ph) % 48;
      if (q >= 14) continue;
      const s = 3 + Math.round(9 * Math.sin((q + 1) / 15 * Math.PI));
      L(x - s, y, x + s, y, 1, "#ffffff"); L(x, y - s, x, y + s, 1, "#ffffff");
      L(x - s / 3, y - s / 3, x + s / 3, y + s / 3, 1, "#ffffff"); L(x + s / 3, y - s / 3, x - s / 3, y + s / 3, 1, "#ffffff"); E(x, y, 2.6, 2.6, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mother_of_pearl_shell_hi;
},
function(){
const ceramic_garlic_keeper_hi = (() => {
  // 穴あきニンニク保存壺　12fps・48コマ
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
    const clay = ["#5c4428", "#84663e", "#a88a5c", "#c6aa7a", "#dec69a", "#eedcb6", "#faeed2", "#fffbee"];
    const wood = ["#3c1c08", "#5e300e", "#864a18", "#ac6826", "#cc8a3a", "#e6ae58", "#f8d288"];
    const raw = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const open = raw * raw * (3 - 2 * raw);
    const roll = open >= 1 ? Math.round(Math.sin((t - 16) * Math.PI / 5) * 3) : 0;
    P("#2e1e0c", () => E(82, 75, 37, 14, grad(45, 62, 119, 90, [clay[7], clay[5], clay[4], clay[2]], 0.9)), 2);
    E(82, 75, 30, 10, ball(82, 82, 40, 20, ["#1a0c04", "#2e1808", "#442810"], 1));
    const gx = 82 + roll, gy = 89 - 30 * open;
    const bulb = ["#8c7490", "#ab98ae", "#c8bccc", "#e0d8e2", "#f2eef4", "#ffffff"];
    P("#4a3450", () => {
      E(gx, gy, 22, 19, ball(gx, gy, 24, 21, bulb, 0.9));
      Q([gx - 10, gy - 15, gx - 3, gy - 21, gx + roll, gy - 31, gx + 4, gy - 21, gx + 10, gy - 15], grad(gx - 6, gy - 25, gx + 8, gy - 15, [bulb[5], bulb[3], bulb[2]], 0.8));
    }, 2);
    for (const [d, c] of [[7, bulb[1]], [-7, bulb[2]]]) arc(gx + d, gy, 15, 20, d > 0 ? Math.PI * 0.72 : -Math.PI * 0.36, d > 0 ? Math.PI * 1.36 : Math.PI * 0.28, 1.5, c);
    L(gx, gy - 18, gx, gy + 6, 1.5, bulb[1]); L(gx - 2, gy - 22, gx + roll, gy - 29, 1, "#b4986c"); L(gx + 2, gy - 22, gx + roll, gy - 29, 1, "#b4986c");
    for (const [x, y] of [[-14, -2], [-12, -6], [13, 2], [9, 9]]) L(gx + x, gy + y, gx + x + 1, gy + y + 7, 1, "#b47cac");
    for (let i = -3; i <= 3; i++) L(gx + i * 2, gy + 19, gx + i * 3.6, gy + 25, 1, "#b4986c");
    const front = [];
    for (let a = 0; a <= 16; a++) front.push(82 - 37 * Math.cos(Math.PI * a / 16), 75 + 14 * Math.sin(Math.PI * a / 16));
    front.push(124, 84, 137, 103, 136, 126, 117, 145, 101, 149, 63, 149, 47, 145, 28, 126, 27, 103, 40, 84);
    const glaze = ball(78, 105, 62, 54, clay, 1);
    P("#2e1e0c", () => Q(front, (x, y) => {
      const n = hash(x, y);
      if (n > 0.972) return clay[1];
      if (n < 0.012) return clay[7];
      if (y > 136) return clay[Math.max(1, 3 - Math.round((x - 70) / 30) + ((x + y) % 5 === 0 ? -1 : 0))];
      return glaze(x, y);
    }), 2);
    L(38, 136, 126, 136, 1.5, clay[2]);
    arc(82, 75, 37, 14, 0, Math.PI, 3.6, clay[6]); arc(82, 75, 36, 13, 0.3, Math.PI - 0.3, 1, clay[7]); arc(82, 79, 37, 14, 0.15, Math.PI - 0.15, 1, clay[2]);
    for (const d of [90, 94]) { arc(82, d, 46, 13, 0.22, Math.PI - 0.22, 1.5, "#5878a8"); }
    arc(82, 92, 46, 13, 0.3, Math.PI - 0.3, 1, "#8cacd4");
    for (const [x, y] of [[55, 114], [82, 119], [109, 114], [69, 130], [95, 130]]) {
      E(x, y, 5.4, 6.4, "#3a2410"); E(x, y + 1.5, 3.8, 4, "#22140a");
      arc(x, y, 7, 8, 0.2, Math.PI - 0.2, 1.5, clay[7]); arc(x, y, 7, 8, Math.PI + 0.2, 6.0, 1.5, clay[2]);
    }
    arc(75, 107, 39, 31, Math.PI * 0.98, Math.PI * 1.24, 3, clay[7]); arc(75, 107, 39, 31, Math.PI * 1.29, Math.PI * 1.33, 3, "#ffffff");
    const lx = 82 + 29 * open, ly = 73 - 31 * open, tilt = 0.5 * open;
    const disc = (cx, cy, rx, ry) => {
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        pts.push(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt));
      }
      return pts;
    };
    P("#1e0c02", () => Q(disc(lx, ly + 5, 35, 10.5), grad(lx - 35, ly, lx + 35, ly, [wood[4], wood[3], wood[2], wood[1]], 0.9)), 2);
    P("#1e0c02", () => Q(disc(lx, ly, 35, 10.5), (x, y) => {
      const c = Math.cos(tilt), s2 = Math.sin(tilt);
      const u = (x - lx) * c + (y - ly) * s2, v = -(x - lx) * s2 + (y - ly) * c;
      const r = Math.hypot(u - 4 + Math.sin(v * 0.6) * 1.5, v * 3.2);
      return wood[Math.max(1, Math.min(6, Math.floor(4.6 - u / 30 + (r % 6 < 1.3 ? -1.4 : 0) + (bay(x, y) - 0.47) * 0.8 + 0.5)))];
    }), 2);
    const nx = lx + 12 * Math.sin(tilt), ny = ly - 12 * Math.cos(tilt);
    E(lx + 1, ly + 1, 11, 4, wood[2]);
    P("#1e0c02", () => { L(lx, ly - 1, nx, ny, 10, cyl(lx, 6, wood.slice(1), 0.8)); E(nx, ny, 9.5, 7, ball(nx, ny, 10, 7.5, wood.slice(1), 0.8)); }, 2);
    E(nx - 3, ny - 2, 2.6, 1.8, wood[6]); D(nx - 4, ny - 3, "#fff0c4");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_garlic_keeper_hi;
}
]);
