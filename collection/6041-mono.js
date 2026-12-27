window.pixelBatch("6041-mono",[
function(){
const salt_flat_sunset_mono = (() => {
  // 夕焼けの鏡面塩湖　12fps・48コマ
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
    const drift = Math.round(4 * Math.sin(t * Math.PI / 24));
    warp("scene", () => {
      P(K, () => RR(15, 19, 126, 120, 12, (x, y) => {
        const d = y < 78 ? (78 - y) / 59 : (y - 78) / 61;
        const sun = Math.hypot(x - 78, y - 77);
        let dens = Math.max(0, d * 1.05 - 0.05) + (y > 78 ? 0.1 : 0);
        if (sun < 34) dens *= sun / 34;
        return bay(x, y) < dens ? K : W;
      }), 2);
      for (const [cx, cy, w, h] of [[30, 63, 24, 5], [122, 58, 18, 4]]) {
        for (let i = 0; i < 2; i++) L(cx - w / 2 + i * 6, cy + i * 3, cx + w / 2 - i * 3, cy + i * 3, 1, (x, y) => inP([17, 21, 139, 21, 139, 137, 17, 137], x, y) ? K : null);
      }
    });
    const cloud = (x, y, w, c) => { L(x + drift, y, x + drift + w, y, 3, c); L(x + drift + 6, y - 3, x + drift + w - 9, y - 3, 2, c); L(x + drift + 3, y + 3, x + drift + w - 4, y + 3, 1, c); };
    cloud(27, 45, 36, W); cloud(91, 36, 34, W); cloud(99, 58, 27, K);
    cloud(27, 111, 36, W); cloud(91, 120, 34, W); cloud(99, 99, 27, K);
    E(78, 78, 19, 19, (x, y) => y < 78 ? W : null);
    arc(78, 78, 19, 19, Math.PI, Math.PI * 2, 1.5, K);
    for (let i = 0; i < 10; i++) { const a = Math.PI * (1.05 + i * 0.1), r = 24 + ((i + (t >> 2)) % 2) * 4; L(78 + Math.cos(a) * 22, 78 + Math.sin(a) * 22, 78 + Math.cos(a) * r, 78 + Math.sin(a) * r, 1, K); }
    for (let y = 81; y < 109; y += 4) {
      const w = Math.max(2, 20 - (y - 81) * 0.6), x = 78 + Math.round(Math.sin(y * 0.65 + t * Math.PI / 8) * 3);
      L(x - w, y, x + w, y, 2, W); L(x - w * 0.6, y + 2, x + w * 0.6, y + 2, 1, K);
    }
    const ridge = [[17, 78, 29, 70, 40, 73, 51, 66, 66, 78], [96, 78, 111, 71, 122, 73, 131, 63, 139, 78]];
    for (const r of ridge) {
      P(K, () => Q(r, W), 1);
      L(r[6], r[7] + 1, r[8] - 2, r[9] - 1, 1, K); L(r[6], r[7] + 3, r[8] - 8, r[9] - 1, 1, K);
      Q(r.map((v, i) => i % 2 ? 156 - v + 1 : v), (x, y) => (y % 3 === 0 ? W : K));
    }
    L(17, 78, 139, 78, 2, K); L(20, 80, 136, 80, 1, W);
    for (let i = 0; i < 11; i++) {
      const y = 88 + (i * 17) % 45, x = 22 + (i * 41 + t * 2) % 96, w = (t + i * 7) % 24 < 16 ? 10 : 5;
      L(x, y, x + w, y, 1.5, W); L(x + 2, y + 2, x + w - 1, y + 2, 1, K);
    }
    P(K, () => Q([19, 126, 37, 121, 59, 128, 52, 134, 24, 133], W), 1);
    L(26, 127, 43, 129, 1, K); L(37, 122, 43, 129, 1, K); L(43, 129, 46, 133, 1, K);
    for (const [x, y, ph] of [[34, 30, 0], [119, 27, 12], [62, 26, 6]]) {
      const s = (t + ph) % 24 < 12 ? 4 : 2;
      L(x - s, y, x + s, y, 1, W); L(x, y - s, x, y + s, 1, W);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_flat_sunset_mono;
},
function(){
const crumbling_sandstone_mono = (() => {
  // 崩れ落ちる砂岩床　12fps・48コマ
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const open = t < 12 ? 0 : t < 20 ? (t - 12) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const gap = Math.round(open * 6);
    const rock = (dens, seam) => (x, y) => {
      const yy = y + Math.floor(x * 0.375) + Math.round(Math.sin(x * 0.2) * 1.5);
      if (yy % seam === 0) return K;
      if (yy % seam === 1) return W;
      return bay(x, y) < dens + (hash(x >> 1, y >> 1) - 0.6) * 0.5 ? K : W;
    };
    warp("main", () => {
      P(K, () => {
        Q([17, 58, 48, 78, 48, 121, 33, 115, 26, 100, 17, 99], rock(0.62, 13));
        Q([48, 78, 111, 56, 106, 76, 113, 89, 95, 100, 91, 113, 74, 110, 65, 123, 48, 121], rock(0.34, 15));
        Q([17, 58, 78, 37, 98, 43, 93, 52, 111, 56, 48, 78], (x, y) => hash(x, y) > 0.92 ? K : W);
      }, 2);
      L(17, 58, 48, 78, 2, K); L(48, 78, 111, 56, 2, K); L(48, 78, 48, 120, 2, K);
      L(20, 58, 47, 75, 1, W);
      for (const [x, y] of [[38, 60], [70, 50], [82, 60], [55, 68]]) { arc(x, y, 6, 3, 0.2, 2.8, 1.5, K); D(x + 8, y - 2, K); D(x - 7, y + 3, K); }
    });
    at(gap, gap, () => {
      P(K, () => {
        Q([115, 58, 139, 45, 136, 73, 121, 93, 117, 80, 111, 73], rock(0.46, 15));
        Q([85, 37, 113, 28, 139, 45, 115, 58, 98, 52, 104, 43], (x, y) => hash(x, y) > 0.92 ? K : W);
      }, 2);
      L(98, 52, 115, 58, 2, K); L(115, 58, 139, 45, 2, K);
    });
    const crack = (a, b, c, d, w) => { L(a, b, c, d, w + open * 2, K); L(a + 2, b + 1, c + 2, d + 1, 1, W); };
    crack(59, 62, 69, 67, 2); crack(69, 67, 82, 58, 1.5); crack(59, 62, 50, 58, 1);
    crack(75, 71, 71, 86, 2.5); crack(71, 86, 80, 95, 2); crack(80, 95, 76, 111 - open * 4, 1.5);
    L(71, 86, 62, 91, 1.5, K); L(80, 95, 88, 94, 1, K);
    if (open > 0) { crack(34, 72, 37, 87, 1 + open); crack(37, 87, 30, 98, 1); }
    for (let i = 0; i < 6; i++) {
      const ph = (t + i * 8) % 48;
      if (ph >= 22) continue;
      const x = [108, 80, 58, 117, 93, 41][i] + ph * [0.45, 0.1, -0.2, 0.55, 0.2, -0.3][i];
      const y = Math.min(137, [91, 113, 123, 87, 108, 119][i] + ph * ph / 11);
      const r = i % 2 ? 4.5 : 3;
      P(K, () => Q([x - r, y, x - r * 0.3, y - r, x + r, y - r * 0.4, x + r * 0.6, y + r, x - r * 0.5, y + r * 0.8], tone(0.35)), 1);
      L(x - r * 0.3, y - r * 0.6, x + r * 0.5, y - r * 0.3, 1, W);
      if (ph > 3) L(x, y - r - 3, x, y - r - 7, 1, K);
    }
    for (let i = 0; i < 5; i++) { const ph = (t + i * 10) % 24; E(78 + i * 10 + (ph >> 2), 119 + ph * 0.75, 1.3, 1.3, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_sandstone_mono;
},
function(){
const fisherman_sweater_mono = (() => {
  // 縄編みアランセーター　12fps・32コマ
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
    const t = frame % 32;
    warp("knit", () => {
      const rib = (x, y) => x % 4 === 0 ? K : x % 4 === 3 ? tone(0.4)(x, y) : W;
      const armL = (x, y) => { const q = x + Math.floor(y / 2); return q % 9 === 0 || (y % 6 === 0 && q % 9 < 4) ? K : (x < 24 ? tone(0.15)(x, y) : W); };
      const armR = (x, y) => { const q = x - Math.floor(y / 2) + 200; return q % 9 === 0 || (y % 6 === 0 && q % 9 > 5) ? K : (x > 130 ? tone(0.4)(x, y) : tone(0.1)(x, y)); };
      P(K, () => Q([55, 28, 35, 37, 22, 78, 18, 119, 39, 123, 43, 87, 52, 63], armL), 2);
      P(K, () => Q([101, 28, 121, 37, 134, 78, 138, 119, 117, 123, 113, 87, 104, 63], armR), 2);
      P(K, () => { Q([18, 111, 41, 115, 39, 126, 17, 122], rib); Q([115, 115, 138, 111, 139, 122, 117, 126], rib); }, 2);
      P(K, () => Q([51, 32, 63, 24, 93, 24, 105, 32, 108, 134, 48, 134], (x, y) => {
        if ((x % 5 === 0 && y % 4 < 2) || (x % 5 === 2 && y % 4 > 1)) return K;
        return x > 98 ? tone(0.3)(x, y) : W;
      }), 2);
      R(49, 120, 59, 14, rib); L(48, 120, 108, 120, 2.5, K);
      R(66, 40, 25, 80, W);
      for (const x of [65, 91]) { L(x, 36, x, 119, 2.5, K); L(x + (x < 78 ? -3 : 3), 36, x + (x < 78 ? -3 : 3), 119, 1, K); }
      for (let y = 42; y < 118; y++) {
        const s = Math.sin(y * 0.2) * 7, over = Math.cos(y * 0.2) > 0;
        for (const sg of over ? [-1, 1] : [1, -1]) {
          const x = Math.round(78 + s * sg);
          R(x - 5, y, 11, 1, K); R(x - 3, y, 7, 1, W);
          if (y % 3 === 0) { D(x - 2, y, K); D(x - 1, y + 1, K); }
          D(x + 3, y, tone(0.5));
        }
      }
      for (const cx of [57, 99]) {
        R(cx - 6, 40, 13, 78, W);
        for (let y = 40; y < 118; y++) {
          const k = y % 16, dx = k < 8 ? k * 0.7 : (15 - k) * 0.7;
          D(cx - dx, y, K); D(cx - dx - 1, y, K); D(cx + dx, y, K); D(cx + dx + 1, y, K);
          if (k === 7 || k === 8) E(cx, y, 1.6, 1, K);
        }
        L(cx - 8, 38, cx - 8, 119, 1.5, K); L(cx + 8, 38, cx + 8, 119, 1.5, K);
      }
      L(52, 34, 64, 40, 1.5, K); L(104, 34, 92, 40, 1.5, K);
      arc(43, 46, 12, 18, -0.6, 0.9, 1.5, K); arc(113, 46, 12, 18, 2.2, 3.7, 1.5, K);
      P(K, () => E(78, 28, 20, 10, (x, y) => (x + Math.round(y * 0.5)) % 4 < 2 ? K : W), 2);
      E(78, 25, 13, 5.5, K); arc(78, 25, 10, 3.5, 3.3, 6.1, 1.5, W); R(75, 27, 7, 2, W);
    }, y => Math.sin(t * Math.PI / 16 + y * 0.042) * 4 * Math.max(0, (y - 30) / 100));
    const g = (t * 4) % 128;
    if (g < 70) { L(11 + g / 8, 134 - g, 19 + g / 8, 134 - g, 2, K); arc(19 + g / 8, 130 - g, 4, 4, -1.6, 1.6, 1.5, K); }
    L(122 + (t % 8) * 2, 22, 134 + (t % 8) * 2 - 6, 22, 2, K); L(130 - (t % 8) * 2, 29, 140 - (t % 8) * 2, 29, 1.5, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fisherman_sweater_mono;
},
function(){
const roasted_barley_latte_mono = (() => {
  // 麦茶ラテのガラス杯　12fps・48コマ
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
  function tone(d) { return (x, y) => bay(x, y) < d ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const half = y => 34 - 11 * (y - 40) / 97;
    const sway = Math.round(4 * Math.sin(t * Math.PI / 24));
    const bob = Math.round(2 * Math.sin(t * Math.PI / 12));
    P(K, () => {
      E(78, 134, 23, 8, tone(0.3));
      Q([44, 40, 112, 40, 101, 134, 55, 134], (x, y) => {
        const u = (x - 78) / half(y);
        if (y < 52) return Math.abs(u) > 0.86 ? tone(0.35)(x, y) : W;
        if (Math.abs(u) > 0.9 || y > 126) return bay(x, y) < 0.22 ? K : W;
        const edge = 95 + Math.sin(x * 0.19 + t * Math.PI / 24) * 4 + Math.sin(x * 0.55) * 2;
        const mix = (y - edge + 7) / 14;
        if (bay(x, y) < mix) return u > 0.55 && bay(x, y) < (u - 0.55) ? K : W;
        return bay(x, y) < 0.66 + u * 0.3 - (y < 62 ? 0.15 : 0) ? K : W;
      });
    }, 2);
    E(78, 54, 29, 6, tone(0.35)); arc(78, 54, 29, 6, 0, Math.PI * 2, 1.5, K); arc(78, 54, 22, 3.5, 3.4, 5.6, 1.5, W);
    const cube = (x, y) => {
      P(K, () => Q([x, y + 4, x + 16, y, x + 22, y + 16, x + 6, y + 20], (px, py) => bay(px, py) < 0.18 ? K : W), 2);
      L(x + 3, y + 6, x + 15, y + 3, 1, K); L(x + 3, y + 6, x + 8, y + 17, 1, K); L(x + 15, y + 3, x + 19, y + 14, 1, K); L(x + 8, y + 17, x + 19, y + 14, 1, K);
      L(x + 7, y + 9, x + 12, y + 8, 2, W);
    };
    cube(51, 52 + bob); cube(79, 63 - bob);
    L(84, 104, 87, 56, 9, K); L(84, 104, 87, 56, 5, (x, y) => (y + x) % 10 < 4 ? K : W);
    P(K, () => L(87, 54, 93 + sway, 20, 9, (x, y) => (y + x) % 10 < 4 ? K : W), 2);
    E(93 + sway, 20, 4.5, 2.5, K);
    arc(78, 40, 34, 7.5, 0, Math.PI, 3.5, K); arc(78, 40, 34, 7.5, 0, Math.PI, 1, W);
    arc(78, 40, 34, 7.5, Math.PI, Math.PI * 2, 1.5, K);
    L(53, 62, 60, 118, 4, W); L(59, 64, 63, 90, 1.5, W); L(103, 60, 100, 82, 2, W);
    L(62, 129, 90, 129, 2, W); arc(78, 126, 22, 6, 0.3, 2.8, 1.5, K);
    for (const [x, y, ph] of [[67, 87, 0], [95, 96, 16], [71, 117, 32], [91, 72, 24], [58, 100, 8]]) {
      P(K, () => { E(x, y + 1, 3, 4, W); E(x, y - 3, 1.2, 1.5, W); }, 1);
      D(x + 1, y + 2, K); D(x, y + 3, K);
      if ((t + ph) % 48 < 6) { L(x - 7, y, x + 7, y, 1, K); L(x, y - 7, x, y + 7, 1, K); E(x, y, 2.5, 2.5, W); }
    }
    const dy = 64 + (t % 48) * 1.15;
    L(100, dy - 6, 100, dy, 1.5, tone(0.6)); P(K, () => E(100, dy + 3, 2.6, 3.6, W), 1);
    for (const [x, y] of [[121, 70], [34, 96]]) { L(x - 4, y, x + 4, y, 1.5, K); L(x, y - 4, x, y + 4, 1.5, K); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_barley_latte_mono;
},
function(){
const pop_up_pirate_barrel_mono = (() => {
  // 飛び出す黒ひげ樽　12fps・48コマ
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
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const off = t < 4 || t >= 46 ? 11 : t < 14 ? 11 * (1 - (t - 4) / 10) : 0;
    const s = t >= 16 && t < 40 ? Math.sin(Math.PI * (t - 16) / 24) : 0;
    P(K, () => E(78, 78, 39, 14, (x, y) => (x + y * 2) % 5 === 0 ? K : W), 2);
    E(78, 78, 33, 10, K);
    at(0, 17 - 43 * s, () => {
      if (s > 0.2) {
        P(K, () => { L(65, 91, 47, 75, 9, W); L(91, 91, 109, 75, 9, W); E(46, 73, 6, 6, W); E(110, 73, 6, 6, W); }, 2);
      }
      P(K, () => E(78, 94, 18, 20, (x, y) => (x % 7 < 2) ? K : W), 2);
      L(78, 84, 78, 112, 9, W); L(73, 84, 73, 112, 1.5, K); L(83, 84, 83, 112, 1.5, K);
      for (const y of [90, 98, 106]) E(78, y, 2, 2, K);
      P(K, () => E(78, 67, 19, 18, mball(78, 67, 20, 19, 0.45, -0.4)), 2);
      P(K, () => {
        Q([58, 62, 63, 50, 78, 44, 93, 50, 98, 62, 78, 58], (x, y) => bay(x, y) < 0.65 + (x - 78) / 70 ? K : W);
        Q([95, 55, 109, 50, 103, 66], tone(0.6));
      }, 2);
      for (const [x, y] of [[69, 53], [83, 50], [91, 57], [77, 55]]) E(x, y, 2, 2, W);
      for (const x of [70, 86]) { E(x, 66, 3, 4, K); D(x - 1, 64, W); L(x - 4, 60, x + 3, 60, 1.5, K); }
      E(78, 72, 3.5, 2.5, tone(0.35));
      P(K, () => { E(78, 80, 14, 7, K); L(68, 76, 88, 76, 4, K); }, 1);
      for (let x = 68; x <= 88; x += 5) L(x, 80, x + 1, 84, 1, W);
      if (s > 0.3) { E(78, 79, 5, 4, W); E(78, 80, 3, 2, K); } else L(74, 79, 82, 79, 1.5, W);
    });
    const front = [];
    for (let a = 0; a <= 16; a++) front.push(78 - 39 * Math.cos(Math.PI * a / 16), 78 + 14 * Math.sin(Math.PI * a / 16));
    front.push(123, 108, 115, 134, 100, 141, 56, 141, 41, 134, 33, 108);
    P(K, () => Q(front, (x, y) => {
      const u = (x - 78) / 45;
      if ((x + 2) % 15 === 0) return K;
      const grain = (x + 2) % 15 === 7 && (y % 9) < 6;
      return grain || bay(x, y) < 0.04 + (u + 0.35) * (u + 0.35) * 0.75 ? K : W;
    }), 2);
    arc(78, 78, 39, 14, 0, Math.PI, 3, K); arc(78, 80, 39, 14, 0.15, Math.PI - 0.15, 1, K);
    for (const [y, rx] of [[93, 44], [122, 42]]) {
      arc(78, y, rx, 11, 0.05, Math.PI - 0.05, 9, K);
      arc(78, y - 2, rx, 11, 0.5, 1.7, 1, W);
      for (let i = 1; i < 6; i++) E(78 + Math.cos(i * Math.PI / 6) * rx, y + Math.sin(i * Math.PI / 6) * 11, 1.6, 1.6, W);
    }
    for (const [x, y] of [[46, 108], [110, 117], [46, 128], [105, 104], [71, 111], [87, 130]]) { RR(x - 2, y - 5, 5, 11, 2, K); L(x + 3, y - 3, x + 3, y + 4, 1, W); }
    const sword = (x, y, dx, dy, kind, len) => {
      const gx = x + dx * len, gy = y + dy * len;
      const grip = [K, tone(0.5), W, hatch(3, 1)][kind];
      P(K, () => {
        L(x, y, gx, gy, 4.5, W);
        L(gx + dy * 9, gy - dx * 9, gx - dy * 9, gy + dx * 9, 4.5, tone(0.3));
        L(gx + dx * 4, gy + dy * 4, gx + dx * 15, gy + dy * 15, 6, grip);
        E(gx + dx * 17, gy + dy * 17, 4, 4, W);
      }, 2);
      L(x, y, gx, gy, 1, K);
    };
    sword(45, 111, -1, 0, 1, 9);
    sword(113, 124, 0.97, 0.24, 2, 9);
    sword(45, 132, -0.97, 0.24, 3, 9);
    sword(108, 106, 0.8, -0.6, 0, 11 + off);
    if (t >= 16 && t < 23) for (const [a, b, c, d] of [[30, 65, 19, 54], [126, 60, 137, 49], [39, 43, 33, 30], [117, 39, 125, 28]]) L(a, b, c, d, 3, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pop_up_pirate_barrel_mono;
},
function(){
const synchronized_diving_mono = (() => {
  // 息の合う二人飛び込み　12fps・48コマ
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
    const ripple = t * Math.PI / 12;
    let cy = 48, a = 0, tuck = 0, arms = 0, show = true;
    if (t >= 4 && t < 8) cy = 52;
    else if (t >= 8 && t < 30) {
      const u = (t - 8) / 22;
      cy = 48 - 22 * u + 56 * u * u;
      a = u * Math.PI * 3;
      tuck = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.25)));
      arms = Math.min(1, u * 3);
    } else if (t >= 30 && t < 37) { cy = 82 + (t - 30) * 6.5; a = Math.PI; arms = 1; }
    else if (t >= 37 && t < 44) show = false;
    P(K, () => R(17, 74, 122, 7, (x, y) => y < 77 ? W : (x + y) % 3 === 0 ? W : K), 2);
    for (let x = 24; x < 136; x += 9) L(x, 75, x + 3, 75, 1, K);
    const diver = (cx, dark) => {
      const r = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      const hand = [2 + 17 * (1 - arms), -28 + 19 * (1 - arms)];
      const knee = [tuck * 13, 13 - tuck * 4], foot = [tuck * 2, 24 - tuck * 11];
      P(K, () => {
        L(...r(-2, -8), ...r(...hand), 5, W);
        L(...r(0, 6), ...r(...knee), 8, W);
        L(...r(...knee), ...r(...foot), 6, W);
        L(...r(0, -9), ...r(0, 7), 14, dark ? K : (x, y) => bay(x, y) < 0.3 ? K : W);
        const h = r(0, -17); E(h[0], h[1], 8, 8, W);
        const c = r(0, -20); E(c[0], c[1], 7, 4.8, dark ? K : tone(0.55));
      }, 2);
      L(...r(-3, -7), ...r(-3, 5), 2, dark ? W : K);
      L(...r(1, -9), ...r(...hand), 1, K);
      L(...r(0, 8), ...r(...knee), 1, K);
      const e = r(4, -16); E(e[0], e[1], 1.6, 1.6, K);
    };
    if (show) { diver(48, true); diver(108, false); }
    P(K, () => RR(15, 113, 126, 28, 11, (x, y) => {
      const w = Math.round(Math.sin(x * 0.16 + ripple) * 3);
      if (y + w < 119) return W;
      if (y + w < 121) return K;
      return bay(x, y) < (y + w - 115) / 30 ? K : W;
    }), 2);
    for (let i = 0; i < 8; i++) {
      const x = 24 + (i * 37 + (t >> 1) * 4) % 104, y = 123 + (i * 7) % 14;
      arc(x + 4, y, 5, 3, 3.3, 6.1, 1.5, W);
    }
    if (t >= 33 && t < 46) {
      const k = t - 33;
      for (const cx of [48, 108]) {
        if (k < 8) {
          P(K, () => { L(cx, 114, cx, 114 - Math.max(0, 18 - Math.abs(k - 3) * 4), 7, W); E(cx, 114, 6 + k * 2, 4, W); }, 2);
        } else arc(cx, 119, (k - 6) * 3.5, (k - 6) * 1.1, 0, Math.PI * 2, 2, W);
        for (let i = -3; i <= 3; i++) {
          if (!i) continue;
          const x = cx + i * k * 1.2, y = 113 - (6 - Math.abs(i)) * k * 1.2 + k * k * 0.48;
          if (y < 118) P(K, () => E(x, y, k < 8 ? 3 : 2, k < 8 ? 3.4 : 2.4, W), 1);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synchronized_diving_mono;
},
function(){
const ceramic_wind_chime_mono = (() => {
  // 陶器のしずく風鈴　12fps・36コマ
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
    const t = frame % 36;
    const sw = Math.sin(t * Math.PI / 18);
    const k = t % 18;
    const fade = (x, y) => bay(x, y) < (k > 11 ? (18 - k) / 7 : 1) ? K : null;
    for (const [a, b] of [[-0.45, 0.45], [Math.PI - 0.45, Math.PI + 0.45]]) {
      arc(78, 58, 45 + k, 39 + k * 0.9, a, b, 3, fade);
      arc(78, 58, 39 + k * 0.7, 32, a * 0.99 + 0.18, b * 0.99 - 0.18, 1.5, fade);
    }
    P(K, () => arc(78, 21, 5, 6, 0, Math.PI * 2, 4, W), 2);
    L(78, 27, 78 + sw * 2, 34, 2.5, K);
    const cx = 78 + Math.round(sw * 3), c2 = 78 + Math.round(sw * 9);
    L(cx, 77, c2, 101, 2.5, K);
    P(K, () => E(c2, 92, 7, 7, mball(c2, 92, 7, 7, 0.75, -0.4)), 2);
    const shade = mball(cx - 2, 62, 42, 38, 1.0, -0.2);
    P(K, () => Q([cx - 7, 32, cx + 7, 32, cx + 22, 41, cx + 30, 55, cx + 35, 75, cx + 39, 80, cx - 39, 80, cx - 35, 75, cx - 30, 55, cx - 22, 41], shade), 2);
    arc(cx, 76, 37, 7, 0, Math.PI, 3, K); arc(cx, 72, 35, 7, 0.25, Math.PI - 0.25, 1.5, W);
    E(cx, 80, 33, 3, K);
    arc(cx, 62, 24, 22, Math.PI * 1.05, Math.PI * 1.42, 4, W);
    arc(cx, 62, 24, 22, Math.PI * 1.48, Math.PI * 1.54, 4, W);
    for (let i = 0; i < 3; i++) {
      const bx = cx - 17 + i * 17, by = 62 + (i % 2) * 5;
      for (let j = 0; j < 5; j++) { const q = j * Math.PI * 2 / 5 - 1.57; E(bx + Math.cos(q) * 4, by + Math.sin(q) * 4, 2.4, 2.4, W); }
      E(bx, by, 2, 2, K);
    }
    L(cx - 23, 57, cx - 19, 66, 1.5, W);
    const bend = Math.sin(t * Math.PI / 18 - 0.9) * 13;
    const wide = 12 - Math.abs(Math.sin(t * Math.PI / 12)) * 3;
    P(K, () => Q([c2 - wide, 100, c2 + wide, 100, c2 + wide + bend, 140, c2 - wide + bend, 140], (x, y) => {
      const lx = x - c2 - bend * (y - 100) / 40;
      const v = y + Math.round(Math.sin(lx * 0.4) * 3);
      if (v % 12 < 2) return K;
      if (v % 12 === 5) return K;
      return lx > wide * 0.45 ? tone(0.4)(x, y) : W;
    }), 2);
    L(c2 - wide + 3, 103, c2 - wide + 3 + bend * 0.9, 137, 1, K);
    E(c2, 104, 2.5, 2.5, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_wind_chime_mono;
},
function(){
const bamboo_xylophone_mono = (() => {
  // 竹筒の打楽器トロントン　12fps・48コマ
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
    const idx = (t / 6) | 0, k = t % 6;
    const tx = i => 19 + i * 15, th = i => 88 - i * 6.5;
    const ty = i => Math.round(91 - th(i) / 2) + (i === idx && k < 2 ? 3 : 0);
    L(16, 60, 143, 78, 4, K);
    for (let i = 0; i < 8; i++) {
      const x = tx(i), y = ty(i), h = Math.round(th(i));
      P(K, () => RR(x, y, 13, h, 4, (px, py) => {
        const u = px - x;
        if (u === 3 || u === 4) return W;
        return bay(px, py) < (u - 3) / 10 ? K : W;
      }), 2);
      E(x + 6, y + 3, 5.5, 3, W); arc(x + 6, y + 3, 5.5, 3, 0, Math.PI * 2, 1.5, K); E(x + 6, y + 3, 3, 1.4, K);
      const n = y + Math.round(h * 0.55);
      R(x, n, 13, 2, K); R(x, n + 3, 13, 1, K); R(x + 1, n + 2, 11, 1, W);
      L(x + 9, n + 6, x + 9, Math.min(y + h - 6, n + 14), 1, K);
      if (i === idx && k < 3) { L(x - 1, y + 10, x - 1, y + h - 10, 1.5, K); L(x + 14, y + 10, x + 14, y + h - 10, 1.5, K); }
    }
    for (let i = 0; i < 8; i++) {
      const x = tx(i), a = 63 + i * 3.4, b = 119 - i * 3;
      for (const [y0, y1] of [[a, a + 2], [b, b - 2]]) {
        L(x, y0, x + 13, y1, 5, K); L(x, y0, x + 13, y1, 2, (px, py) => px % 3 === 0 ? K : W);
        E(x + 6, (y0 + y1) / 2, 2.5, 3.5, K); D(x + 5, (y0 + y1) / 2 - 1, W);
      }
    }
    for (let m = 0; m < 2; m++) {
      const wait = (m - idx % 2 + 2) % 2;
      const next = (idx + wait) % 8;
      const prev = (next + 6) % 8;
      const u = wait ? 0.5 + k / 12 : 1;
      const hit = !wait && k < 2;
      const x = !wait ? tx(next) + 6 : tx(prev) + 6 + (tx(next) - tx(prev)) * u;
      const base = !wait ? ty(next) : ty(prev) + (ty(next) - ty(prev)) * u;
      const y = hit ? base + 11 : base - 2 - (wait ? Math.sin(u * Math.PI) * 9 : Math.min(6, (k - 1) * 2));
      P(K, () => L(x, y, x + (m ? 11 : -9), y - 22, 3.5, W), 2);
      P(K, () => E(x, y, 8, 8, m ? mball(x, y, 8, 8, 1.1, 0.4) : mball(x, y, 8, 8, 0.6, -0.5)), 2);
      E(x - 3, y - 3, 2, 2, W);
    }
    {
      const x = tx(idx) + 6, y = ty(idx) + th(idx) + 5 + k;
      E(x - 1, y + 4, 4, 3, K); L(x + 2, y + 4, x + 2, y - 4, 2, K); L(x + 2, y - 4, x + 6, y - 1, 2, K);
      E(x - 10, y - 1 + k * 0.5, 2, 2, K); E(x + 12, y - 1 + k * 0.5, 2, 2, K);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_xylophone_mono;
},
function(){
const mother_of_pearl_shell_mono = (() => {
  // 真珠母貝の光沢片　12fps・48コマ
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
    const shell = [26, 87, 28, 61, 43, 39, 67, 24, 95, 22, 119, 35, 134, 58, 137, 85, 123, 106, 100, 119, 78, 136, 58, 139, 46, 128, 50, 112, 32, 106];
    const inShell = (x, y) => inP(shell, x, y);
    P(K, () => Q(shell.map((v, i) => i % 2 ? v + 4 : v + 3), (x, y) => (x + y) % 3 === 0 ? W : K), 2);
    P(K, () => Q(shell, (x, y) => {
      const r = Math.hypot(x - 54, y - 132), a = Math.atan2(y - 132, x - 54);
      const band = Math.sin(r * 0.11 + Math.sin(a * 5) * 0.9 - t * Math.PI / 12);
      const l = ((x - 74) * 0.45 + (y - 70) * 0.6) / 90;
      const d = Math.max(0, band) * 0.5 + Math.max(0, l) * 0.55;
      return bay(x, y) < d ? K : W;
    }), 2);
    for (const r of [28, 49, 71, 94]) {
      arc(54, 132, r, r * 0.98, -2.0, 0.1, 2, (x, y) => inShell(x, y) ? K : null);
      arc(54, 130, r, r * 0.98, -1.85, -0.3, 1.5, (x, y) => inShell(x, y) ? W : null);
    }
    for (const [x, y] of [[37, 56], [58, 33], [84, 25], [110, 34], [128, 59], [131, 92]]) {
      L(54, 128, x, y, 1, (px, py) => Math.hypot(px - 54, py - 132) > 20 && (px + py) % 3 !== 0 ? K : null);
    }
    L(31, 62, 44, 43, 3, W); L(45, 41, 66, 28, 3, W); L(69, 27, 93, 26, 3, W);
    E(57, 126, 9, 7, (x, y) => bay(x, y) < 0.2 ? K : W); arc(57, 126, 9, 7, 0, Math.PI * 2, 1.5, K); E(55, 124, 3, 3, W);
    for (const [x, y, ph] of [[56, 52, 0], [106, 64, 16], [90, 101, 32]]) {
      const q = (t + ph) % 48;
      if (q >= 14) continue;
      const s = 3 + Math.round(8 * Math.sin((q + 1) / 15 * Math.PI));
      L(x - s, y, x + s, y, 3, K); L(x, y - s, x, y + s, 3, K); E(x, y, 5, 5, K);
      L(x - s + 1, y, x + s - 1, y, 1, W); L(x, y - s + 1, x, y + s - 1, 1, W); E(x, y, 3, 3, W);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mother_of_pearl_shell_mono;
},
function(){
const ceramic_garlic_keeper_mono = (() => {
  // 穴あきニンニク保存壺　12fps・48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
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
  function hatch(p, w, s = 1) { return (x, y) => (((x + y * s) % p) + p) % p < w ? K : W; }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const raw = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const open = raw * raw * (3 - 2 * raw);
    const roll = open >= 1 ? Math.round(Math.sin((t - 16) * Math.PI / 5) * 3) : 0;
    P(K, () => E(78, 72, 35, 13, mlin(43, 60, 113, 84, -0.1, 0.55)), 2);
    E(78, 72, 28, 9, K);
    const gx = 78 + roll, gy = 85 - 28 * open;
    P(K, () => {
      E(gx, gy, 21, 18, mball(gx, gy, 23, 20, 0.6, -0.45));
      Q([gx - 9, gy - 14, gx - 3, gy - 20, gx + roll, gy - 29, gx + 4, gy - 20, gx + 9, gy - 14], W);
    }, 2);
    arc(gx + 7, gy, 15, 19, Math.PI * 0.72, Math.PI * 1.36, 1.5, K);
    arc(gx - 7, gy, 15, 19, -Math.PI * 0.36, Math.PI * 0.28, 1.5, K);
    L(gx, gy - 17, gx, gy + 4, 1.5, K); L(gx - 2, gy - 22, gx + roll, gy - 27, 1, K); L(gx + 2, gy - 22, gx + roll, gy - 27, 1, K);
    for (let i = -2; i <= 2; i++) L(gx + i * 2.5, gy + 18, gx + i * 4, gy + 23, 1, K);
    const front = [];
    for (let a = 0; a <= 16; a++) front.push(78 - 35 * Math.cos(Math.PI * a / 16), 72 + 13 * Math.sin(Math.PI * a / 16));
    front.push(117, 80, 130, 99, 128, 121, 110, 139, 95, 143, 61, 143, 46, 139, 28, 121, 26, 99, 39, 80);
    const clay = mball(74, 102, 59, 50, 0.95, -0.3);
    P(K, () => Q(front, (x, y) => hash(x, y) > 0.965 ? K : clay(x, y)), 2);
    arc(78, 72, 35, 13, 0, Math.PI, 3.5, K); arc(78, 73, 34, 12, 0.3, Math.PI - 0.3, 1, W);
    arc(78, 86, 42, 13, 0.2, Math.PI - 0.2, 1.5, K); arc(78, 90, 46, 13, 0.25, Math.PI - 0.25, 1.5, K);
    for (const [x, y] of [[52, 110], [78, 115], [104, 110], [65, 129], [91, 129]]) {
      E(x, y, 5, 6, K); arc(x, y, 7, 8, 0.2, Math.PI - 0.2, 1.5, W); arc(x, y, 7, 8, Math.PI + 0.2, 6.0, 1.5, K);
    }
    arc(72, 104, 37, 29, Math.PI * 0.98, Math.PI * 1.25, 3, W);
    const lx = 78 + 28 * open, ly = 70 - 30 * open, tilt = 0.5 * open;
    const disc = (cx, cy, rx, ry) => {
      const pts = [];
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        pts.push(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt));
      }
      return pts;
    };
    P(K, () => Q(disc(lx, ly + 5, 33, 10), (x, y) => (x + y * 2) % 4 < 2 ? K : W), 2);
    P(K, () => Q(disc(lx, ly, 33, 10), (x, y) => {
      const r = Math.hypot((x - lx) - 4, (y - ly) * 3.2);
      return (r | 0) % 6 === 0 ? K : W;
    }), 2);
    const nx = lx + 11 * Math.sin(tilt), ny = ly - 11 * Math.cos(tilt);
    P(K, () => { L(lx, ly - 1, nx, ny, 9, hatch(3, 1)); E(nx, ny, 9, 6.5, mball(nx, ny, 9, 7, 0.8, -0.3)); }, 2);
    E(nx - 3, ny - 2, 2.4, 1.6, W);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_garlic_keeper_mono;
}
]);
