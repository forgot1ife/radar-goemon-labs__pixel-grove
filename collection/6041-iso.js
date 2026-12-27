window.pixelBatch("6041-iso",[
function(){
const salt_flat_sunset_iso = (() => {
  // 夕焼けの鏡面塩湖　12fps・48コマ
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
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
    IY = 52;
    const sky = ["#341858", "#58226c", "#8c2e78", "#c4426a", "#ec6458", "#ff9452", "#ffcc70", "#ffe89c"];
    const sea = ["#2a1448", "#4a1e60", "#762a6c", "#a43c62", "#d05c54", "#ec8850", "#f8bc6c", "#fcdc98"];
    const drift = 2 * Math.sin(t * Math.PI / 24);
    const wall = (ramp, shade) => (x, y) => {
      const ground = IY - 18 + Math.abs(x - S / 2) / 2;
      return pick(ramp, Math.max(0, Math.min(1, 1 - (ground - y) / 27 - shade)), x, y, 0.8);
    };
    P(K, () => {
      faceX(-18, -18, 18, 0, 28, wall(sky, 0));
      faceY(-18, -18, 18, 0, 28, wall(sky, 0.1));
    });
    P(K, () => box(-18, -18, -7, 36, 36, 7, (x, y) => {
      const wob = (y + (t >> 2)) % 4 === 0 ? 2 : 0;
      const d = (y - (IY - 18) - Math.abs(x - S / 2) / 2 + wob) / 30;
      return pick(sea, Math.max(0, Math.min(1, 1 - d)), x, y, 0.8);
    }, "#d8c4e4", "#a890c0"));
    for (const z of [-2.5, -5]) { L3(-18, 18.2, z, 18, 18.2, z, 1, "#f8ecfc"); L3(18.2, -18, z, 18.2, 18, z, 1, "#c8b0dc"); }
    const cloud = (side, u, z, w, c) => {
      if (side) L3(-17.8, u + drift, z, -17.8, u + w + drift, z, 2, c);
      else L3(u + drift, -17.8, z, u + w + drift, -17.8, z, 2, c);
    };
    cloud(1, -12, 20, 11, "#f4706c"); cloud(1, 2, 25, 9, "#a03884"); cloud(0, -8, 23, 10, "#a83c80"); cloud(0, 4, 15, 9, "#ffbc70");
    { const q = I(-17.8, 4, 0); E(q[0], q[1], 8, 8, (x, y) => y < q[1] - (x - q[0]) / 2 - 1 ? (y < q[1] - 4 ? "#fff6c4" : "#ffe084") : null); }
    const ridge = (pts, side, c) => IQ(pts.reduce((v, q, i) => i % 2 ? v : v.concat(side ? [-17.6, q, pts[i + 1]] : [q, -17.6, pts[i + 1]]), []), c);
    ridge([9, 0, 12, 4, 14, 3, 16, 6, 18, 0], 1, "#fbf0ff");
    ridge([-16, 0, -10, 5, -6, 3, -2, 6, 3, 2, 8, 4, 13, 0], 0, "#fbf0ff");
    ridge([-18, 0, -14, 3, -11, 0], 1, "#e0c4ec");
    L3(-17.5, -17.5, 0.2, -17.5, 18, 0.2, 1, "#fff6e8"); L3(-17.5, -17.5, 0.2, 18, -17.5, 0.2, 1, "#fff6e8");
    for (let i = 0; i < 5; i++) {
      const x = -15 + i * 3.4 + 1, y = -9 + i * 0.8;
      L3(x, y + Math.sin(t * Math.PI / 8 + i) * 1.4 - (4 - i), 0.3, x, y + 7 - i + Math.sin(t * Math.PI / 8 + i) * 1.4, 0.3, 1, "#ffd488");
    }
    for (let i = 0; i < 6; i++) {
      const x = -10 + (i * 7 + t / 2) % 24, y = -4 + (i * 11) % 19;
      if ((t + i * 7) % 24 < 16) L3(x, y, 0.3, x + 3, y - 3, 0.3, 1, i % 2 ? "#ffd8c0" : "#d88cc8");
    }
    IQ([4, 12, 0.4, 10, 9, 0.4, 14, 13, 0.4, 9, 17, 0.4], "#f4e8fc"); IQ([-14, 13, 0.4, -9, 11, 0.4, -7, 15, 0.4, -12, 17, 0.4], "#e8d4f4");
    L3(7, 12, 0.5, 10, 14, 0.5, 1, "#c8a8d8"); L3(10, 14, 0.5, 12, 12, 0.5, 1, "#c8a8d8");
    for (const [x, y, ph] of [[16, 24, 0], [62, 20, 12], [30, 14, 6]]) { D(x, y, "#ffffff"); if ((t + ph) % 24 < 12) { D(x - 1, y, "#c8a8f0"); D(x + 1, y, "#c8a8f0"); D(x, y - 1, "#c8a8f0"); D(x, y + 1, "#c8a8f0"); } }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_flat_sunset_iso;
},
function(){
const crumbling_sandstone_iso = (() => {
  // 崩れ落ちる砂岩床　12fps・48コマ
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
    IY = 42;
    const open = t < 12 ? 0 : t < 20 ? (t - 12) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const gap = open * 2.4;
    const strata = (base, deep) => (x, y) => {
      const b = (y + Math.floor(x * 0.5) * (deep ? -1 : 1) + 200) % 7;
      if (b === 0) return base[0];
      if (b === 3 && x % 3 !== 0) return base[2];
      return hash(x, y) > 0.92 ? base[0] : base[1];
    };
    const lit = ["#8c5a24", "#c08a40", "#e4b464"], dim = ["#5c3614", "#8c5c28", "#ac7a38"];
    const flat = (x, y) => hash(x, y) > 0.9 ? "#c89448" : hash(y, x) > 0.94 ? "#fff0bc" : "#f0c878";
    P(K, () => {
      prism([-21, -11, -2, -13, 2, -7, -2, -2, 4, 3, 0, 10, -8, 13, -20, 11], -2, 14, flat, strata(lit), strata(dim, true));
      prism([-15, -8, -4, -9, -3, 2, -12, 6], -11, 9, "#8c5c28", strata(dim), strata(dim, true));
    });
    P(K, () => prism([2 + gap, -13 + gap, 19 + gap, -10 + gap, 21 + gap, 2 + gap, 12 + gap, 8 + gap, 8 + gap, 1 + gap, 4 + gap, -4 + gap], -3 - gap, 14, flat, strata(lit), strata(dim, true)));
    const crack = (a, b, c, d) => { L3(a, b, 12.2, c, d, 12.2, 1 + open, "#4c2c0c"); L3(a, b + 1.4, 12.2, c, d + 1.4, 12.2, 1, "#fce4a4"); };
    crack(-16, -6, -10, -2); crack(-10, -2, -12, 4); crack(-10, -2, -3, -4); crack(-12, 4, -8, 7);
    L3(-6, 12.6, 11, -8, 12.6, 4, 1 + open, "#4c2c0c"); L3(-8, 12.6, 4, -5, 12.6, -1, 1, "#4c2c0c");
    for (let i = 0; i < 7; i++) {
      const ph = (t + i * 7) % 48;
      if (ph >= 22) continue;
      const q = I([5, -4, -15, 14, 6, -9, 1][i], [5, 11, 12, 6, 11, 4, 2][i], [6, -1, -2, -3, 2, -10, -4][i]);
      const x = q[0] + ph * [0.15, 0.05, -0.15, 0.25, 0.1, -0.1, 0][i], y = Math.min(75, q[1] + ph * ph / 22);
      const s = i % 2 ? 2 : 3;
      P(K, () => { E(x, y, s, s * 0.8, "#b4803c"); });
      R(x - 1, y - 1, 2, 1, "#f4cc7c"); D(x + 1, y + 1, "#7c5020");
    }
    for (let i = 0; i < 4; i++) { const ph = (t + i * 12) % 24; D(34 + i * 6 + (ph >> 3), 56 + ph * 0.6, "#d8b070"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_sandstone_iso;
},
function(){
const fisherman_sweater_iso = (() => {
  // 縄編みアランセーター　12fps・32コマ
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
    const t = frame % 32;
    IY = 56;
    const wool = ["#8c6c46", "#b89a6c", "#d8c090", "#eeddb0", "#fff6dc"];
    const sway = y => Math.sin(t * Math.PI / 16 + y * 0.14) * 1.4 * Math.max(0, (y - 16) / 46);
    const body = [-13, 0, 13, 0, 13, 28, 23, 6, 29, 9, 18, 41, 9, 46, -9, 46, -18, 41, -29, 9, -23, 6, -13, 28];
    warp("knit", () => {
      P(K, () => slab("y", body, -4, 4, (x, y) => ((x + y) % 5 === 0 ? wool[3] : (x * 3 + y) % 11 === 0 ? wool[1] : wool[2]), wool[1]));
      const on = (x, z, c, w) => { const q = I(x, 4.3, z); R(q[0], q[1], w || 1, 1, c); };
      for (let z = 7; z < 40; z++) {
        const s = Math.sin(z * 0.52) * 3, over = Math.cos(z * 0.52) > 0;
        for (const sg of over ? [-1, 1] : [1, -1]) { on(s * sg - 2, z, wool[0]); on(s * sg - 1, z, wool[4], 2); on(s * sg + 1, z, wool[3]); on(s * sg + 2, z, wool[0]); }
      }
      for (const c of [-9, 9]) for (let z = 7; z < 39; z++) {
        const k = z % 8, d = k < 4 ? k * 0.8 : (7 - k) * 0.8;
        on(c - d, z, wool[4]); on(c + d, z, wool[3]); on(c - d - 1, z, wool[0]); on(c + d + 1, z, wool[1]);
      }
      for (const x of [-5, 5, -12, 12]) L3(x, 4.3, 6, x, 4.3, 38, 1, wool[1]);
      for (let x = -12; x <= 12; x += 3) L3(x, 4.3, 0, x, 4.3, 5, 1, wool[0]);
      L3(-13, 4.3, 6, 13, 4.3, 6, 1, wool[4]);
      for (const s of [-1, 1]) {
        L3(s * 16, 4.3, 38, s * 25, 4.3, 11, 2, wool[3]);
        for (let k = 0; k < 5; k++) L3(s * (15 + k * 2), 4.3, 34 - k * 5.4, s * (19 + k * 2), 4.3, 34 - k * 5.4, 1, wool[0]);
        L3(s * 23, 4.3, 10, s * 28, 4.3, 12.5, 2, wool[0]);
        L3(s * 13, 4.3, 30, s * 15, 4.3, 40, 1, wool[0]);
      }
      const ring = (r, z, c) => { const v = []; for (let i = 0; i < 20; i++) v.push(Math.cos(i * Math.PI / 10) * r, Math.sin(i * Math.PI / 10) * r * 0.62, z); IQ(v, c); };
      P(K, () => { ring(8.5, 46, wool[1]); ring(8.5, 48, wool[3]); ring(8.5, 49, wool[4]); });
      ring(5.6, 49.4, "#6c4c2c"); ring(3.6, 49.6, "#4c3018");
    }, sway);
    const g = (t * 2) % 64;
    if (g < 34) L(8 + g / 8, 68 - g / 2, 12 + g / 8, 68 - g / 2, 1, "#8cb0e8");
    L(58 + t % 8, 12, 62 + t % 8, 12, 1, "#8cb0e8"); L(66 - t % 8, 17, 70 - t % 8, 17, 1, "#bcd4f8");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fisherman_sweater_iso;
},
function(){
const roasted_barley_latte_iso = (() => {
  // 麦茶ラテのガラス杯　12fps・48コマ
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
    at(2, 2, () => {
    const half = y => 17 - 4.5 * (y - 22) / 40;
    const sway = Math.round(1.6 * Math.sin(t * Math.PI / 24));
    const bob = Math.round(Math.sin(t * Math.PI / 12));
    const tea = ["#602808", "#8c440c", "#bc6818", "#e49430", "#ffc060", "#ffdc94"];
    const milk = ["#b89870", "#dcc098", "#f0dcb8", "#fff6e4", "#ffffff"];
    P(K, () => can(40, 68, 20, 3, "#c89454", cyl(40, 20, ["#6c4418", "#94642c", "#bc8844", "#e4b470"], 0.3)));
    arc(40, 65, 16, 8, 0, Math.PI * 2, 1, "#a87438");
    P(K, () => {
      E(40, 62, 12.5, 6, "#a4bce4");
      for (let y = 22; y <= 62; y++) {
        const h = half(y);
        for (let x = Math.ceil(40 - h); x <= 40 + h; x++) {
          const u = (x - 40) / h, dip = Math.sqrt(Math.max(0, 1 - u * u)) * h * 0.5;
          const yy = y + dip;
          let c;
          if (Math.abs(u) > 0.9) c = u < 0 ? "#dcecff" : "#8ca8d4";
          else if (yy > 66) c = "#c4dcf8";
          else {
            const edge = 51 + dip * 0.5 + Math.sin(x * 0.45 + t * Math.PI / 24) * 2;
            const l = u < -0.55 ? 3 : u < 0.05 ? 2 : u < 0.6 ? 1 : 0;
            c = bay(x, y) < (yy - edge + 3) / 6 ? milk[l + 1] : tea[l + 1];
          }
          D(x, yy, c);
        }
      }
    });
    E(40, 24, 17, 8.5, "#c4dcf8"); E(40, 25, 15, 7, tea[3]); arc(40, 25, 13.5, 6, Math.PI, Math.PI * 2, 1, tea[4]);
    const ice = (x, y) => {
      P(tea[2], () => { Q([x, y, x + 6, y - 3, x + 12, y, x + 6, y + 3], "#fff0cc"); Q([x, y, x + 6, y + 3, x + 6, y + 8, x, y + 5], "#fccc78"); Q([x + 6, y + 3, x + 12, y, x + 12, y + 5, x + 6, y + 8], "#e4a040"); });
      D(x + 4, y - 1, "#ffffff"); D(x + 5, y - 2, "#ffffff");
    };
    ice(27, 23 + bob); ice(40, 27 - bob);
    P(K, () => L(42, 27, 49 + sway, 8, 4, (x, y) => (y + x) % 7 < 3 ? "#ff7488" : "#fff4f0"));
    E(49 + sway, 8, 2, 1.2, "#8c2444");
    arc(40, 22, 17.5, 8.5, 0, Math.PI, 2, "#ffffff"); arc(40, 22, 17.5, 8.5, Math.PI, Math.PI * 2, 1, "#a4bce4");
    L(27, 34, 30, 60, 2, "#ffffff"); L(31, 36, 32, 46, 1, "#e8f4ff"); L(52, 34, 50, 48, 1, "#fff0dc");
    for (const [x, y, ph] of [[33, 48, 0], [48, 54, 16], [37, 62, 32], [46, 40, 24]]) {
      R(x, y, 2, 2, "#e8f8ff"); D(x + 1, y + 2, "#6c94c4");
      if ((t + ph) % 48 < 6) { L(x - 2, y, x + 3, y, 1, "#ffffff"); L(x, y - 2, x, y + 3, 1, "#ffffff"); }
    }
    const dy = 34 + (t % 48) * 0.5;
    R(53, dy, 2, 3, "#d8ecff"); D(53, dy, "#ffffff");
    });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_barley_latte_iso;
},
function(){
const pop_up_pirate_barrel_iso = (() => {
  // 飛び出す黒ひげ樽　12fps・48コマ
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
  function cone(x, y, h, r0, r1, ramp) {
    for (let i = 0; i <= h; i++) {
      const r = r0 + (r1 - r0) * i / h;
      E(x, y - i, r, r / 2, cyl(x, r + 0.5, ramp, 0.35));
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const wood = ["#4c240e", "#743c18", "#a05c24", "#c88438", "#ecac58"];
    const off = t < 4 || t >= 46 ? 4 : t < 14 ? 4 * (1 - (t - 4) / 10) : 0;
    const s = t >= 16 && t < 40 ? Math.sin(Math.PI * (t - 16) / 24) : 0;
    const sword = (x, y, dx, dy, c, len) => {
      const gx = x + dx * len, gy = y + dy * len;
      P(K, () => {
        L(x, y, gx, gy, 2.4, "#dce4f8");
        L(gx + dy * 4, gy - dx * 4, gx - dy * 4, gy + dx * 4, 2, "#ffd040");
        L(gx + dx * 2, gy + dy * 2, gx + dx * 7, gy + dy * 7, 3, c);
        E(gx + dx * 8, gy + dy * 8, 2, 2, "#ffd040");
      });
    };
    sword(24, 44, -0.89, -0.45, "#9448cc", 5);
    sword(56, 44, 0.89, -0.45, "#3878ec", 5);
    P(K, () => E(40, 40, 18, 9, wood[3]));
    E(40, 40, 15, 7, "#24100a");
    at(0, 9 - 21 * s, () => {
      if (s > 0.2) P(K, () => { L(34, 45, 26, 38, 4, "#f4bc94"); L(46, 45, 54, 38, 4, "#e8a880"); });
      P(K, () => cone(40, 52, 9, 8, 7, ["#8c5c08", "#c8900c", "#f0bc24", "#ffe068"]));
      L(40, 44, 40, 54, 2, "#fff0d0");
      P(K, () => E(40, 35, 9, 8.5, ball(40, 35, 9, 9, ["#c4845c", "#e8a880", "#fcc8a0", "#ffe4c8"], 0.3)));
      P(K, () => { Q([31, 33, 33, 27, 40, 25, 47, 27, 49, 33, 41, 30], "#1c9c90"); Q([47, 29, 55, 27, 51, 34], "#147870"); E(40, 28, 8, 4, "#28b4a4"); });
      D(36, 27, "#ffffff"); D(42, 25, "#ffffff"); D(46, 29, "#ffffff");
      R(36, 34, 2, 3, K); R(44, 34, 2, 3, K);
      E(41, 41, 6, 3.4, "#34242e"); L(36, 39, 46, 39, 2, "#34242e");
      if (s > 0.3) E(41, 41, 2, 1.8, "#e05058"); else L(39, 40, 43, 40, 1, "#e89490");
    });
    const shade = cyl(40, 22, [wood[1], wood[2], wood[3], wood[4]], 0.3);
    const bulge = y => 18 + 4 * Math.sin(Math.PI * Math.max(0, Math.min(1, (y - 40) / 24)));
    P(K, () => {
      for (let x = 17; x <= 63; x++) {
        for (let y = 40; y <= 75; y++) {
          const top = 40 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 18) ** 2));
          const bot = 64 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 18) ** 2));
          const mid = (y - 6);
          if (y >= top && y <= bot && Math.abs(x - 40) <= bulge(mid)) D(x, y, (x + 1) % 7 === 0 ? wood[0] : shade(x, y));
        }
      }
    });
    arc(40, 40, 18, 9, 0, Math.PI, 2, wood[4]);
    for (const y of [46, 61]) {
      arc(40, y, 20.5, 10, 0.05, Math.PI - 0.05, 3, "#3c425c");
      arc(40, y - 1, 20.5, 10, 0.5, Math.PI - 0.7, 1, "#9ca4c4");
    }
    for (const [x, y] of [[24, 56], [56, 56], [33, 62], [48, 62], [28, 68], [52, 66]]) R(x, y, 2, 4, "#24100a");
    sword(24, 55, -0.89, 0.45, "#4cac40", 4);
    sword(56, 55, 0.8 , -0.6, "#e0303c", 4 + off);
    sword(48, 66, 0.89, 0.45, "#f0a818", 3);
    if (t >= 16 && t < 23) for (const [a, b, c, d] of [[18, 30, 12, 25], [62, 30, 68, 25], [23, 19, 19, 13], [57, 19, 61, 13]]) L(a, b, c, d, 2, "#ffb818");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pop_up_pirate_barrel_iso;
},
function(){
const synchronized_diving_iso = (() => {
  // 息の合う二人飛び込み　12fps・48コマ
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
    IY = 56;
    const skin = "#f4bc94";
    const ripple = t * Math.PI / 12;
    let z = 29, a = 0, tuck = 0, arms = 0, show = true;
    if (t >= 4 && t < 8) z = 27;
    else if (t >= 8 && t < 30) {
      const u = (t - 8) / 22;
      z = 29 + 12 * u - 34 * u * u;
      a = u * Math.PI * 3;
      tuck = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.25)));
      arms = Math.min(1, u * 3);
    } else if (t >= 30 && t < 37) { z = 7 - (t - 30) * 2.4; a = Math.PI; arms = 1; }
    else if (t >= 37 && t < 44) show = false;
    P(K, () => box(-19, -14, -7, 38, 29, 7, "#e4ecfa", "#a4b0d0", "#7884a8"));
    for (let x = -19; x < 19; x += 8) L3(x, 15.2, -7, x, 15.2, 0, 1, "#7884a8");
    faceY(15.2, -19, 19, -4, -2.5, "#2c74c0"); faceX(19.2, -14, 15, -4, -2.5, "#1c549c");
    IQ([-16, -11, 0.2, 16, -11, 0.2, 16, 12, 0.2, -16, 12, 0.2], (x, y) => {
      const c = Math.sin(x * 0.4 + Math.sin(y * 0.7 + ripple) * 2) + Math.sin(y * 0.8 - x * 0.2 - ripple);
      return c > 1.3 ? "#a8ecf8" : c > 0.4 ? "#3cb4e4" : "#1c84c4";
    });
    P(K, () => box(-4, -16, 0, 4, 3, 19, "#c4cee8", "#8c96b8", "#5c6488"));
    P(K, () => box(-18, -14, 17, 36, 9, 3, "#f4f8ff", "#b4bedc", "#8892b4"));
    const diver = (wx, suit, cap) => {
      const [cx, cy] = I(wx, 0, z + 2);
      const water = t >= 30 ? I(wx, 0, 0)[1] : S;
      const cl = c => (x, y) => y > water ? null : c;
      const r = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
      const hand = [1 + 8 * (1 - arms), -13 + 9 * (1 - arms)];
      const knee = [tuck * 6, 6 - tuck * 2], foot = [tuck, 11 - tuck * 5];
      P(K, () => {
        L(...r(-1, -4), ...r(...hand), 2.4, cl(skin));
        L(...r(0, 3), ...r(...knee), 3.8, cl(skin));
        L(...r(...knee), ...r(...foot), 3, cl(skin));
        L(...r(0, -4), ...r(0, 3), 6.6, cl(suit[1]));
        const h = r(0, -8); E(h[0], h[1], 3.8, 3.8, cl(skin));
        const c = r(0, -9.6); E(c[0], c[1], 3.2, 2.4, cl(cap));
      });
      L(...r(-2, -3), ...r(-2, 2), 1, cl(suit[2])); L(...r(2, -3), ...r(2, 2), 1, cl(suit[0]));
      const e = r(2, -8); D(e[0], e[1], cl(K));
    };
    if (show && t < 30) { diver(-9, ["#1438a0", "#2c68e0", "#8cbcff"], "#a8ccff"); diver(10, ["#901420", "#e0343c", "#ff948c"], "#ffb4ac"); }
    else if (show && t < 37) {
      diver(-9, ["#1438a0", "#2c68e0", "#8cbcff"], "#a8ccff"); diver(10, ["#901420", "#e0343c", "#ff948c"], "#ffb4ac");
      for (const wx of [-9, 10]) { const q = I(wx, 0, 0); E(q[0], q[1], 7, 3, "#a8ecf8"); E(q[0], q[1] + 1, 5, 2, "#3cb4e4"); }
    }
    if (t >= 33 && t < 46) {
      const k = t - 33;
      for (const wx of [-9, 10]) {
        const [cx, cy] = I(wx, 0, 0);
        for (let i = -3; i <= 3; i++) {
          if (!i) continue;
          const x = cx + i * k * 0.55, y = cy - (6 - Math.abs(i)) * k * 0.55 + k * k * 0.22;
          if (y < cy + 3) { E(x, y, k < 8 ? 1.6 : 1, k < 8 ? 1.6 : 1, "#ffffff"); D(x + 1, y + 1, "#5cc8f0"); }
        }
        if (k < 8) { E(cx, cy, 3 + k, 1.6 + k / 2, "#ffffff"); L(cx, cy, cx, cy - Math.max(0, 9 - Math.abs(k - 3) * 2), 3, "#e8fcff"); }
        else arc(cx, cy, (k - 5) * 1.4, (k - 5) * 0.7, 0, Math.PI * 2, 1, "#e8fcff");
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synchronized_diving_iso;
},
function(){
const ceramic_wind_chime_iso = (() => {
  // 陶器のしずく風鈴　12fps・36コマ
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
    const glaze = ["#101e50", "#183478", "#2454a8", "#3c80d0", "#6cb0ec", "#b4e0ff"];
    const k = t % 18;
    const fade = (x, y) => bay(x, y) < (k > 11 ? (18 - k) / 7 : 1) ? "#509cec" : null;
    arc(40, 32, 24 + k * 0.5, 12 + k * 0.3, -0.6, 0.6, 2, fade);
    arc(40, 32, 24 + k * 0.5, 12 + k * 0.3, Math.PI - 0.6, Math.PI + 0.6, 2, fade);
    P(K, () => arc(40, 9, 3, 3.4, 0, Math.PI * 2, 2, "#e0bc78"));
    L(40, 12, 40 + sw, 16, 1, "#a88450");
    const cx = 40 + Math.round(sw * 1.5), c2 = 40 + Math.round(sw * 4);
    P(K, () => E(cx, 37, 18, 9, glaze[1]));
    E(cx, 37, 15, 7.4, "#0a1234");
    L(cx, 34, c2, 50, 1, "#e8d8ac");
    P(K, () => E(c2, 46, 4, 3.6, ball(c2, 46, 4, 4, ["#8c6c44", "#c4a474", "#ecd4a0", "#fff4d8"], 0.3)));
    const half = y => y < 17 ? 0 : 18 * Math.sqrt(Math.max(0, 1 - ((37 - y) / 22) ** 2));
    const shade = ball(cx - 2, 29, 21, 20, glaze, 0.5);
    P(K, () => {
      for (let x = cx - 18; x <= cx + 18; x++) {
        const bot = 37 + 9 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 18) ** 2));
        for (let y = 15; y <= 46; y++) {
          const ok = y <= 37 ? Math.abs(x - cx) <= half(y) : y <= bot && y <= 37 + 9;
          if (ok && !(y > 37 && y < 37 + 7.4 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 15) ** 2)) - 1)) D(x, y, shade(x, y));
        }
      }
    });
    arc(cx, 37, 18, 9, 0, Math.PI, 2, glaze[0]); arc(cx, 36, 17, 8.4, 0.3, Math.PI - 0.3, 1, glaze[4]);
    arc(cx, 30, 12, 11, Math.PI * 1.05, Math.PI * 1.45, 2, "#f0faff");
    for (const [x, y] of [[-9, 31], [6, 23], [10, 33], [-2, 21], [13, 36], [-12, 37], [2, 35]]) D(cx + x, y, glaze[5]);
    for (const [x, y] of [[-6, 37], [5, 40]]) { D(cx + x, y, "#ffffff"); D(cx + x - 1, y, glaze[5]); D(cx + x + 1, y, glaze[5]); D(cx + x, y - 1, glaze[5]); D(cx + x, y + 1, glaze[5]); }
    const bend = Math.sin(t * Math.PI / 18 - 0.9) * 5;
    const wide = 6 - Math.abs(Math.sin(t * Math.PI / 12)) * 1.4;
    P(K, () => {
      Q([c2 - wide + 1.5, 49, c2 + wide + 1.5, 55, c2 + wide + bend + 1.5, 71, c2 - wide + bend + 1.5, 65], "#14508c");
      Q([c2 - wide, 50, c2 + wide, 56, c2 + wide + bend, 72, c2 - wide + bend, 66], (x, y) => {
        const lx = x - c2 - bend * (y - 52) / 17;
        const v = y - Math.floor(lx * 0.5) + Math.round(Math.sin(lx * 0.9));
        return v % 6 === 0 ? "#e8f8ff" : lx < -wide + 1.5 ? "#8cd4fc" : "#40a4e4";
      });
    });
    D(c2, 52, K);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_wind_chime_iso;
},
function(){
const bamboo_xylophone_iso = (() => {
  // 竹筒の打楽器トロントン　12fps・48コマ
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
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }
  function tube(axis, a0, a1, u, z, r, ramp) {
    const at3 = (a, q) => axis === "x" ? [a, u + Math.cos(q) * r, z + Math.sin(q) * r] : [u + Math.cos(q) * r, a, z + Math.sin(q) * r];
    const disc = (a, c) => { const v = []; for (let i = 0; i < 24; i++) v.push(...at3(a, i * Math.PI / 12)); IQ(v, c); };
    for (let i = 0; i < 24; i++) {
      const p = i * Math.PI / 12, q = p + Math.PI / 12, m = p + Math.PI / 24;
      if (Math.cos(m) + Math.sin(m) < -0.3) continue;
      const l = Math.sin(m) * 0.95 - Math.cos(m) * (axis === "x" ? 0.1 : 0.35);
      const k = Math.max(0, Math.min(ramp.length - 1, Math.round((l + 0.55) / 1.55 * (ramp.length - 1))));
      IQ([...at3(a0, p), ...at3(a1, p), ...at3(a1, q), ...at3(a0, q)], ramp[k]);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 49;
    const bam = ["#1e4414", "#316a1e", "#4c9428", "#74bc3a", "#a4e058", "#d8f890"];
    const idx = (t / 6) | 0, k = t % 6;
    const tx = i => -20 + i * 5.7, len = i => 15 - i * 1.05;
    const rail = (y, c) => P(K, () => box(-23, y, -4, 46, 3, 4, c[0], c[1], c[2]));
    rail(-9, ["#d8904c", "#a46028", "#784014"]);
    for (let i = 0; i < 8; i++) {
      const x = tx(i), l = len(i), z = 3 - (i === idx && k < 2 ? 1.2 : 0);
      P(K, () => tube("y", -l, l, x, z, 2.7, bam.slice(0, 5)));
      const v = [];
      for (let j = 0; j < 12; j++) v.push(x + Math.cos(j * Math.PI / 6) * 2.2, l + 0.1, z + Math.sin(j * Math.PI / 6) * 2.2);
      IQ(v, "#e8dc94"); { const q = I(x, l + 0.2, z); R(q[0] - 1, q[1], 2, 2, "#6c5418"); }
      L3(x - 1, l * 0.35, z + 2.8, x + 1.5, l * 0.35, z + 2.4, 1, bam[0]);
      L3(x - 1, -l * 0.5, z + 2.8, x + 1.5, -l * 0.5, z + 2.4, 1, bam[0]);
      if (i === idx && k < 3) L3(x - 1, -l + 2, z + 3, x - 1, l - 2, z + 3, 1, bam[5]);
    }
    for (const s of [-1, 1]) {
      L3(tx(0) - 3, s * 8.5, 6, tx(7) + 3, s * 5, 6, 1.6, "#c87830");
      for (let i = 0; i < 8; i++) { const q = I(tx(i), s * (8.5 - i * 0.5), 6.4); R(q[0] - 1, q[1] - 1, 2, 2, "#f4b870"); D(q[0], q[1], "#8c4a18"); }
    }
    rail(9, ["#e8a45c", "#b47034", "#88481c"]);
    for (let m = 0; m < 2; m++) {
      const wait = (m - idx % 2 + 2) % 2;
      const next = (idx + wait) % 8;
      const prev = (next + 6) % 8;
      const u = wait ? 0.5 + k / 12 : 1;
      const x = !wait ? tx(next) : tx(prev) + (tx(next) - tx(prev)) * u;
      const z = !wait && k < 2 ? 8 : 9 + (wait ? Math.sin(u * Math.PI) * 6 : Math.min(5, (k - 1) * 1.6));
      const y = m ? 2 : -2;
      P(K, () => L3(x, y, z, x + (m ? 8 : -2), y + (m ? -3 : -9), z + 10, 2, "#f0c478"));
      const q = I(x, y, z);
      P(K, () => E(q[0], q[1], 3.6, 3.4, ball(q[0], q[1], 4, 4, m ? ["#14288c", "#2c5cd0", "#5c94f4", "#c4dcff"] : ["#80101c", "#cc2830", "#f4645c", "#ffd0c8"], 0.3)));
      D(q[0] - 1, q[1] - 1, "#ffffff");
    }
    {
      const q = I(tx(idx), len(idx) + 2, -5 - k * 0.6);
      E(q[0] - 1, q[1] + 2, 2, 1.6, "#f0a018"); L(q[0], q[1] + 2, q[0], q[1] - 2, 1, "#f0a018"); L(q[0], q[1] - 2, q[0] + 2, q[1], 1, "#f0a018");
      D(q[0] - 6, q[1] + (k >> 1), "#ffd040"); D(q[0] + 6, q[1] + (k >> 1), "#ffd040");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_xylophone_iso;
},
function(){
const mother_of_pearl_shell_iso = (() => {
  // 真珠母貝の光沢片　12fps・48コマ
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
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 48;
    const hx = 13, hy = 13;
    const polar = (deg, r, z) => [hx + Math.cos(deg * Math.PI / 180) * r, hy + Math.sin(deg * Math.PI / 180) * r, z + r * 0.56];
    const rim = [];
    for (let i = 0; i <= 42; i++) rim.push([167 + i * 2.5, 27.5 + 3.2 * Math.abs(Math.sin(i * Math.PI / 7))]);
    rim.push([275, 22], [278, 25], [282, 17], [287, 19]);
    const layer = (s, z) => {
      const v = [];
      for (const [d, r] of rim) v.push(...polar(d, r * s, z));
      v.push(hx + 4, hy - 6, z + 2, hx + 3, hy + 3, z, hx - 6, hy + 4, z + 2);
      return v;
    };
    const pearl = ["#ffc4e0", "#ecc8fc", "#c4d4ff", "#acf0f4", "#c8fcd8", "#fff0d8"];
    const mid = ["#dc90bc", "#b490dc", "#8ca4e8", "#70c4cc", "#94d0a8", "#e0c4a0"];
    const deep = ["#a4608c", "#8064a8", "#5c74b4", "#48949c", "#649c7c", "#ac8c70"];
    const iris = set => (x, y) => {
      const v = (x * 0.7 + y * 1.3) / 34 + 0.3 * Math.sin((x - y) * 0.13) + 1 - t / 48;
      const f = (v % 1) * 6, i = f | 0;
      return set[bay(x, y) < f - i ? (i + 1) % 6 : i % 6];
    };
    const high = k => k > 0.88 ? 1 : k > 0.66 ? 3.5 : k > 0.4 ? 5.5 : 7;
    P(K, () => {
      for (let z = -4; z < 1; z++) IQ(layer(1, z), z < -2 ? "#6c5478" : "#a484b0");
      IQ(layer(1, 1), iris(deep));
      IQ(layer(0.88, 3.5), iris(mid));
      IQ(layer(0.66, 5.5), iris(pearl));
      IQ(layer(0.4, 7), iris(pearl));
    });
    for (let n = 1; n < 6; n++) {
      const deg = 167 + n * 17.5;
      let p = polar(deg, 5, 7.3);
      for (const k of [0.4, 0.66, 0.88, 0.99]) {
        const q = polar(deg, 28 * k, high(k - 0.02) + 0.3);
        L3(...p, ...q, 1, "#8c64a8");
        L3(p[0] + 1, p[1] - 1, p[2], q[0] + 1, q[1] - 1, q[2], 1, (x, y) => bay(x, y) < 0.7 ? "#ffffff" : null);
        p = q;
      }
    }
    for (const [k, z] of [[0.62, 5.8], [0.84, 3.8]]) for (let d = 180; d < 270; d += 6) if ((d / 6) % 4 < 3) L3(...polar(d, 28 * k, z), ...polar(d + 6, 28 * k, z), 1, "#fff6fc");
    const u = I(...polar(225, 5, 7.6));
    E(u[0], u[1], 3.6, 2.6, "#f4e0f4"); E(u[0] - 1, u[1] - 1, 1.4, 1, "#ffffff");
    for (const [d, r, ph] of [[195, 20, 0], [240, 23, 16], [265, 15, 32]]) {
      const q = (t + ph) % 48;
      if (q >= 12) continue;
      const s = [1, 2, 3, 4, 3, 1][q >> 1], c = I(...polar(d, r, 8));
      L(c[0] - s, c[1], c[0] + s, c[1], 1, "#ffffff"); L(c[0], c[1] - s, c[0], c[1] + s, 1, "#ffffff"); R(c[0] - 1, c[1] - 1, 3, 3, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mother_of_pearl_shell_iso;
},
function(){
const ceramic_garlic_keeper_iso = (() => {
  // 穴あきニンニク保存壺　12fps・48コマ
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
    const clay = ["#8c6c48", "#b8966a", "#dcbe90", "#f0dcb4", "#fff0d0", "#fffcf0"];
    const wood = ["#602c10", "#8c4e1c", "#bc7830", "#e4a450", "#fcce80"];
    const raw = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const open = raw * raw * (3 - 2 * raw);
    const roll = open >= 1 ? Math.round(Math.sin((t - 16) * Math.PI / 5) * 1.4) : 0;
    P(K, () => E(40, 37, 18, 9, clay[3]));
    E(40, 37, 14.5, 7, "#2c1808");
    const gx = 40 + roll, gy = 42 - 14 * open;
    P(K, () => {
      E(gx, gy, 11, 9.5, ball(gx, gy, 12, 11, ["#a490ac", "#ccc0d0", "#ece6f0", "#ffffff"], 0.4));
      Q([gx - 5, gy - 7, gx - 1, gy - 11, gx + roll, gy - 16, gx + 2, gy - 11, gx + 5, gy - 7], "#ece6f0");
    });
    arc(gx + 4, gy, 8, 10, Math.PI * 0.75, Math.PI * 1.35, 1, "#a890b0"); arc(gx - 4, gy, 8, 10, -Math.PI * 0.35, Math.PI * 0.25, 1, "#a890b0");
    L(gx, gy - 10, gx, gy + 2, 1, "#c0b0c4"); L(gx + roll, gy - 15, gx + roll, gy - 12, 1, "#b09060");
    const shade = ball(38, 51, 30, 26, clay, 0.5);
    P(K, () => {
      for (let y = 37; y <= 73; y++) {
        const q = (y - 37) / 30;
        for (let x = 14; x <= 66; x++) {
          const u = (x - 40) / 18;
          const lip = 37 + 9 * Math.sqrt(Math.max(0, 1 - u * u));
          const half = q < 0.66 ? 18 + 8 * Math.sin(Math.min(1, q / 0.66) * Math.PI / 2) : 26 - 9 * Math.pow((q - 0.66) / 0.34, 2);
          const floor = y > 62 ? Math.abs(x - 40) <= 19 * Math.sqrt(Math.max(0, 1 - ((y - 62) / 11) ** 2)) : Math.abs(x - 40) <= half;
          if (floor && (Math.abs(u) > 1 || y >= lip)) D(x, y, hash(x, y) > 0.96 ? clay[1] : shade(x, y));
        }
      }
    });
    arc(40, 37, 18, 9, 0, Math.PI, 2, clay[5]);
    arc(40, 43, 22, 10, 0.2, Math.PI - 0.2, 1, "#5c80b4"); arc(40, 45, 23, 10, 0.25, Math.PI - 0.25, 1, "#94b4dc");
    for (const [x, y] of [[26, 56], [40, 60], [54, 56], [33, 66], [47, 66]]) {
      E(x, y, 2.6, 3, "#3c2410"); D(x, y + 1, "#1c1008"); arc(x, y, 3.4, 4, 0.2, Math.PI - 0.2, 1, clay[5]); arc(x, y, 3.4, 4, Math.PI + 0.3, 5.9, 1, clay[1]);
    }
    arc(37, 52, 19, 14, Math.PI * 0.98, Math.PI * 1.25, 2, clay[5]);
    const lx = 40 + 14 * open, ly = 36 - 16 * open, tilt = 0.5 * open;
    const disc = (cx, cy, rx, ry) => {
      const pts = [];
      for (let i = 0; i < 20; i++) {
        const a = i * Math.PI / 10, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        pts.push(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt));
      }
      return pts;
    };
    P(K, () => { Q(disc(lx, ly + 3, 17, 8.4), wood[1]); Q(disc(lx, ly + 2, 17, 8.4), wood[1]); Q(disc(lx, ly + 1, 17, 8.4), wood[2]); });
    P(wood[1], () => Q(disc(lx, ly, 17, 8.4), grad(lx - 14, ly - 6, lx + 14, ly + 6, [wood[4], wood[3], wood[2]], 0.5)));
    for (const r of [13, 8]) { const v = disc(lx, ly, r, r * 0.5); for (let i = 2; i < 28; i += 2) L(v[i], v[i + 1], v[i + 2], v[i + 3], 1, wood[2]); }
    const nx = lx + 6 * Math.sin(tilt), ny = ly - 6 * Math.cos(tilt);
    P(K, () => { L(lx, ly - 1, nx, ny, 4, wood[1]); E(nx, ny, 4.4, 3.2, ball(nx, ny, 5, 4, wood.slice(1), 0.3)); });
    D(nx - 2, ny - 1, wood[4]); D(nx - 1, ny - 2, wood[4]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_garlic_keeper_iso;
}
]);
