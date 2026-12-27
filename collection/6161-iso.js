window.pixelBatch("6161-iso",[
function(){
const vanity_stool_iso = (() => {
  // 丸いドレッサー椅子　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }

  const K = C("#341228"), Pk = pal("641448 8c2660 bc3c7e e4589a ff82b6 ffbcd8"), G = pal("704408 a87410 e4ac24 ffd858 fff4b4"), wh = C("#ffffff");
  const P = (x, y, z) => [40 + x - y, 57 + (x + y) / 2 - z];
  const legs = layer(() => {
    for (const [x, y] of [[-11,-11],[11,-11],[-11,11],[11,11]]) {
      const a = P(x * 0.8, y * 0.8, 24), b = P(x * 1.45, y * 1.45, 14), m = P(x * 0.85, y * 0.85, 5), f = P(x * 1.2, y * 1.2, 0);
      group(K, () => { curve(a, b, m, 5, 3, G[2]); curve(m, P(x * 0.7, y * 0.7, 1), f, 3, 3, G[2]); ell(f[0], f[1], 2, 1.5, G[1]); });
      curve([a[0] - 1, a[1]], [b[0] - 1, b[1]], [m[0] - 1, m[1]], 1, 1, G[3]);
      if (x + y > -5) continue;
    }
    group(K, () => ring(40, 48, 14, 7, 0, 2, G[2]));
    ring(40, 47, 14, 7, 0, 1, G[3], 1);
    const a = P(11, 11, 24), b = P(16, 16, 14), m = P(9.4, 9.4, 5), f = P(13, 13, 0);
    group(K, () => { curve(a, b, m, 5, 3, G[2]); curve(m, P(8, 8, 1), f, 3, 3, G[2]); ell(f[0], f[1], 2, 1.5, G[1]); });
  }, 0);
  function paint(t) {
    const p = Math.min(1, t / 24), rot = Math.PI * p * p * (3 - 2 * p);
    stamp(legs);
    group(K, () => cyl(40, 22, 24, 9, Pk[3], ramp([Pk[0], Pk[1], Pk[2], Pk[3]], tube(16, 64))));
    ring(40, 31, 24, 12, 0, 2, G[2], 1); ring(40, 30, 24, 12, 0, 1, G[4], 1);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + Math.PI / 6;
      if (Math.sin(a) > 0.08) { const x = Math.round(40 + 24 * Math.cos(a)), y = Math.round(22 + 12 * Math.sin(a)); line(x, y + 1, x, y + 7, 1, Pk[0]); px(x + 1, y + 2, Pk[4]); }
    }
    ell(40, 22, 22, 11, ramp([Pk[2], Pk[3], Pk[4], Pk[5]], (x, y) => clamp(0.95 - Math.hypot((x - 34) / 30, (y - 18) / 16))));
    ring(40, 22, 23, 11.5, 0, 1, Pk[5], -1);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), x = Math.round(40 + 13 * c), y = Math.round(22 + 6.5 * s);
      line(Math.round(40 + 4 * c), Math.round(22 + 2 * s), x, y, 1, Pk[2]);
      rect(x - 1, y, 3, 2, Pk[1]); px(x - 1, y, Pk[5]);
    }
    rect(39, 21, 3, 2, Pk[1]); px(39, 21, Pk[5]);
    if (t < 26) {
      const sx = 10 + t * 2.4;
      for (let y = 11; y <= 33; y++) {
        const x = Math.round(sx + (22 - y) * 0.8), dy = (y - 22) / 11;
        for (let k = 0; k < 3; k++) if (Math.pow((x + k - 40) / 23, 2) + dy * dy < 0.93) px(x + k, y, k === 1 ? wh : Pk[5]);
      }
    }
    star(62, 11, Math.round(4 * Math.max(0, Math.sin((t - 22) * Math.PI / 16))), wh, G[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_stool_iso;
},
function(){
const anemometer_cups_iso = (() => {
  // 三杯式の風速計　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const ball = (cx, cy, rx, ry, cols) => ell(cx, cy, rx, ry, ramp(cols, lit(cx, cy, rx, ry)));
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#252238"), S0 = pal("525a76 8892b0 bcc8e2 ffffff"), teal = pal("20606a 328890 58b8b8"), face = C("#fdf7e8"), red = C("#e0324a"), ink = C("#4a4458");
  const stand = layer(() => {
    group(K, () => box(40, 65, -11, -8, 0, 22, 16, 4, S0[2], S0[1], S0[0]));
    group(K, () => box(40, 65, -8, -6, 4, 16, 12, 22, teal[2], teal[1], teal[0]));
    const F = (u, v) => [34 + u, 56 + u * 0.5 + v];
    const disc = (r, c) => poly(Array.from({ length: 32 }, (_, i) => F(Math.cos(i / 32 * 6.2832) * r, Math.sin(i / 32 * 6.2832) * r * 1.1)), c);
    group(K, () => disc(7.5, face));
    for (let i = 0; i <= 5; i++) { const a = Math.PI * (0.8 + i * 0.28), p = F(Math.cos(a) * 6, Math.sin(a) * 6.5); px(p[0], p[1], i > 3 ? red : ink); }
    group(K, () => { rect(38, 20, 3, 27, S0[2]); rect(41, 20, 2, 27, S0[0]); });
    px(38, 22, S0[3]); rect(39, 24, 1, 20, S0[3]);
  }, 0);
  function cup(x, y, a) {
    const s = Math.sin(a), c = Math.cos(a);
    group(K, () => {
      if (Math.abs(s) > 0.55) {
        const dir = s > 0 ? -1 : 1;
        ell(x, y, 7, 7, (p, q) => (p - x) * dir >= 0 ? (q - y < -2 ? S0[3] : q - y > 3 ? S0[0] : S0[2]) : 0);
        ell(x, y, 3, 6.5, S0[0]); ell(x + dir, y + 1, 1.5, 4, S0[1]);
      } else if (c > 0) { ball(x, y, 7, 7, S0); px(x - 2, y - 3, S0[3]); px(x - 3, y - 2, S0[3]); }
      else { ell(x, y, 7, 7, S0[2]); ell(x, y, 5, 5, S0[0]); ell(x + 1, y + 1, 3, 3, S0[1]); }
    });
  }
  function paint(t) {
    const arms = [0, 1, 2].map(k => t * Math.PI / 12 + k * Math.PI * 2 / 3 + 0.35).sort((a, b) => Math.sin(a) - Math.sin(b));
    const draw = a => {
      const x = Math.round(40 + 25 * Math.cos(a)), y = Math.round(21 + 9 * Math.sin(a));
      group(K, () => line(40, 20, x, y, 2, S0[1]));
      cup(x, y, a);
    };
    for (const a of arms) if (Math.sin(a) < 0) draw(a);
    stamp(stand);
    group(K, () => ell(40, 20, 3, 3, S0[2])); px(39, 19, S0[3]);
    for (const a of arms) if (Math.sin(a) >= 0) draw(a);
    const n = -Math.PI / 2 + 0.85 * Math.sin(t * Math.PI / 24) + 0.14 * Math.sin(t * Math.PI / 4);
    line(34, 56, 34 + 6 * Math.cos(n), 56 + 6 * Math.sin(n) + 3 * Math.cos(n), 1, red);
    rect(33, 55, 3, 3, ink); px(34, 56, S0[2]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anemometer_cups_iso;
},
function(){
const network_rack_switch_iso = (() => {
  // 光るネットワークスイッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#121220"), m = pal("2a2e42 484e68 747c9a a8b0ca"), dk = C("#12131e"), fr = C("#b4bcd4"), wh = C("#ffffff");
  const g = pal("1c5c38 4cff80"), o = pal("684412 ffb026");
  const P = (x, y, z) => [35 + x - y, 37 + (x + y) / 2 - z];
  const chassis = layer(() => {
    group(K, () => box(35, 37, -16, -9, 0, 46, 18, 16, m[2], m[1], m[0]));
    seg(P(-16, 9, 16), P(30, 9, 16), 1, m[3]); seg(P(30, 9, 16), P(30, -9, 16), 1, m[3]);
    for (let x = -6; x < 24; x += 5) seg(P(x, -5, 16), P(x, 3, 16), 1, m[0]);
    for (let y = -6; y < 7; y += 4) seg(P(30, y, 12), P(30, y, 4), 1, dk);
    for (let i = 0; i < 6; i++) for (const z of [11, 5]) {
      const x = -12 + i * 7;
      poly([P(x, 9, z), P(x + 5, 9, z), P(x + 5, 9, z - 4), P(x, 9, z - 4)], fr);
      poly([P(x + 1, 9, z - 1), P(x + 4, 9, z - 1), P(x + 4, 9, z - 4), P(x + 1, 9, z - 4)], dk);
    }
    seg(P(-15, 9, 14), P(-15, 9, 3), 2, m[3]); seg(P(29, 9, 14), P(29, 9, 3), 2, m[2]);
  }, 0);
  const plugs = [[1, pal("1d52b8 2f86f0 8cc4ff")], [3, pal("b07a08 f4bc1c ffe680")], [5, pal("a01c34 ee3b50 ff9a9a")]];
  function paint(t) {
    stamp(chassis);
    const f = t / 3 | 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = -12 + i * 7, z = j ? 7 - 6 : 13;
      const a = f === 0 ? (i + j) % 3 !== 0 : hash(i * 5 + j, f) < 0.6;
      const b = f === 0 ? (i + j) % 3 === 0 : hash(i * 5 + j + 40, f) < 0.4;
      const p = P(x + 1, 9, z), q = P(x + 4, 9, z);
      rect(p[0], p[1], 2, 1, a ? g[1] : g[0]); rect(q[0], q[1], 2, 1, b ? o[1] : o[0]);
      if (a) px(p[0], p[1] - 1, wh);
    }
    for (const [i, c] of plugs) {
      const x = -12 + i * 7 + 2, s = Math.round(1.5 * Math.sin(t * Math.PI / 24 + i));
      const a = P(x, 11, 3), b = P(x + s, 20, -2), e = P(x - 3 + s, 20, -11);
      group(K, () => curve(a, b, e, 4, 4, c[1]));
      curve([a[0] - 1, a[1]], [b[0] - 1, b[1] - 1], [e[0] - 1, e[1] - 1], 1, 1, c[2]);
      group(K, () => box(35, 37, x - 3, 9, 1, 5, 3, 5, c[2], c[1], c[0]));
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return network_rack_switch_iso;
},
function(){
const storm_drain_basin_iso = (() => {
  // 雨水の集水ます　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#181826"), road = pal("3c3e52 585b70 76798e"), cb = pal("8c8c9e b8b8c8 dedee8"), cc = pal("5e5662 7c7482 9c949e");
  const ir = pal("5c6480 98a0ba dce4f6"), hole = C("#10142a"), wa = pal("14406c 2472ac 3ca0dc 8cdcff e8faff");
  const P = (x, y, z) => [40 + x - y, 44 + (x + y) / 2 - z];
  const scene = layer(() => {
    group(K, () => box(40, 44, -17, -17, -16, 34, 34, 16, road[1], cc[1], cc[0]));
    poly([P(-17, 17, 0), P(17, 17, 0), P(17, 17, -3), P(-17, 17, -3)], road[0]); poly([P(17, -17, 0), P(17, 17, 0), P(17, 17, -3), P(17, -17, -3)], road[0]);
    for (let i = 0; i < 70; i++) { const p = P(hash(i, 7) * 30 - 15, hash(i, 9) * 30 - 15, 0); px(p[0], p[1], i % 2 ? road[2] : road[0]); }
    group(K, () => box(40, 44, -17, -17, 0, 9, 34, 5, cb[2], cb[1], cb[0]));
    for (const y of [-6, 5]) { seg(P(-17, y, 5), P(-8, y, 5), 1, cb[0]); seg(P(-8, y, 5), P(-8, y, 1), 1, road[1]); }
    group(K, () => poly([P(-13, 17, -4), P(13, 17, -4), P(13, 17, -15), P(-13, 17, -15)], hole));
    seg(P(-13, 17, -3), P(13, 17, -3), 1, cc[2]);
    for (const z of [-6, -11]) { seg(P(17, -16, z), P(17, 16, z), 1, hole); }
    group(K, () => poly([P(-5, -11, 0), P(14, -11, 0), P(14, 13, 0), P(-5, 13, 0)], ir[1]));
    seg(P(-5, -11, 0), P(-5, 13, 0), 1, ir[2]); seg(P(-5, -11, 0), P(14, -11, 0), 1, ir[2]); seg(P(14, -11, 0), P(14, 13, 0), 1, ir[0]);
    for (let y = -8; y <= 10; y += 4.5) { poly([P(-3, y, 0), P(12, y, 0), P(12, y + 2.2, 0), P(-3, y + 2.2, 0)], hole); seg(P(-3, y + 3, 0), P(12, y + 3, 0), 1, ir[2]); }
  }, 0);
  function paint(t) {
    stamp(scene);
    for (let x = -12; x <= 12; x++) {
      const a = P(x, 17, -11 + Math.round(Math.sin(x * 0.6 + t * Math.PI / 6))), b = P(x, 17, -15);
      for (let y = Math.round(a[1]); y <= b[1]; y++) px(a[0], y, y === Math.round(a[1]) ? wa[3] : y < a[1] + 2 ? wa[2] : wa[1]);
      if ((x + t + 48) % 12 < 3) px(a[0], Math.round(a[1]) + 2, wa[3]);
    }
    for (const [x, o] of [[-6, 0], [3, 3], [9, 5]]) {
      const a = P(x, 17, -4);
      for (let y = 0; y < 8; y++) if (((y - t + o) % 6 + 6) % 6 < 4) { px(a[0], a[1] + y, wa[3]); px(a[0] + 1, a[1] + y, wa[2]); }
      const r = (t + o) % 6;
      px(a[0] - 2 - (r >> 1), a[1] + 7 - (r % 3), wa[4]); px(a[0] + 3 + (r >> 1), a[1] + 7 - ((r + 1) % 3), wa[4]);
    }
    [[-2,-8,0],[9,-6,7],[1,-1,3],[10,3,10],[-3,5,5],[6,8,1],[1,11,8]].forEach(([x, y, o]) => {
      const u = ((t + o) % 12) / 12, p = P(x, y, 0);
      if (u < 0.82) {
        const top = Math.round(p[1] - 23 * (1 - u / 0.82)) - 4;
        group(wa[0], () => { rect(p[0], top, 2, 3, wa[2]); rect(p[0] - 1, top + 2, 4, 2, wa[2]); px(p[0], top + 2, wa[4]); });
      } else {
        const k = Math.round((u - 0.82) * 24);
        ring(p[0], p[1], 3 + k, 1.5 + k / 2, 0, 1, wa[3]); px(p[0] - 2 - k, p[1] - 3, wa[4]); px(p[0] + 2 + k, p[1] - 3, wa[4]);
      }
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return storm_drain_basin_iso;
},
function(){
const lavender_windmill_iso = (() => {
  // ラベンダー畑と風車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#2a1e42"), Lv = pal("4c2a7c 6a40a0 8c5cc4 b080e0 d8b0fa"), leaf = pal("356838 56924a 80bc62 b0da80");
  const soil = pal("5c3424 844c30 aa6c42"), wall = pal("a89c98 d4ccc2 fbf7ea"), roof = pal("6c241c a8442e d47048"), wd = pal("4c2c1c 7c5030"), sail = pal("d0b484 fff2d0");
  const P = (x, y, z) => [40 + x - y, 48 + (x + y) / 2 - z];
  const ground = layer(() => {
    group(K, () => box(40, 48, -17, -17, -9, 34, 34, 9, leaf[2], soil[2], soil[1]));
    poly([P(-17, 17, 0), P(17, 17, 0), P(17, 17, -3), P(-17, 17, -3)], leaf[1]); poly([P(17, -17, 0), P(17, 17, 0), P(17, 17, -3), P(17, -17, -3)], leaf[0]);
    for (let i = 0; i < 22; i++) { const x = hash(i, 2) * 32 - 16, z = -4 - hash(i, 3) * 4; const p = i % 2 ? P(x, 17, z) : P(17, x, z); px(p[0], p[1], soil[0]); px(p[0] + 1, p[1], soil[0]); }
    for (let x = -12; x <= 16; x += 7) {
      seg(P(x, -2, 0), P(x, 15, 0), 3, Lv[0]);
    }
    for (let i = 0; i < 60; i++) { const p = P(hash(i, 5) * 32 - 16, hash(i, 6) * 14 - 16, 0); px(p[0], p[1], i % 4 ? leaf[3] : Lv[4]); }
    group(K, () => {
      poly([[34, 21],[46, 21],[50, 42],[30, 42]], wall[2]);
      poly([[40, 21],[46, 21],[50, 42],[40, 45]], wall[1]);
      ell(40, 42, 10, 3, (x, y) => y >= 42 ? (x < 40 ? wall[2] : wall[1]) : 0);
    });
    for (const [x, y] of [[34,28],[36,35],[44,31],[45,39],[33,40]]) rect(x, y, 3, 1, wall[0]);
    rect(36, 37, 5, 7, wd[0]); rect(37, 36, 3, 1, wd[0]); rect(36, 37, 1, 7, wd[1]); rect(43, 27, 3, 4, C("#3c5a90")); px(43, 27, C("#a8dcff"));
    group(K, () => { ell(40, 21, 10, 4, roof[0]); poly([[30, 21],[40, 8],[40, 25]], roof[2]); poly([[40, 8],[50, 21],[40, 25]], roof[1]); });
    seg([35, 17], [40, 19], 1, roof[0]); seg([40, 19], [45, 17], 1, roof[0]);
  }, 0);
  function paint(t) {
    stamp(ground);
    const a = t * Math.PI / 48 + 0.35;
    const Q = (u, v) => [34 + u, 24 + v + u * 0.3];
    group(K, () => {
      for (let k = 0; k < 4; k++) {
        const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
        const f = (r, w) => Q(c * r - s * w, s * r + c * w);
        seg(Q(0, 0), Q(c * 17, s * 17), 1, wd[1]);
        poly([f(5, 0.5), f(16.5, 0.5), f(16.5, 6), f(5, 5)], k % 2 ? sail[1] : sail[0]);
        for (let r = 8; r < 16; r += 3) seg(f(r, 1), f(r, 5), 1, wd[1]);
      }
    });
    group(K, () => ell(34, 24, 2, 2, wd[1])); px(34, 24, sail[1]);
    const spikes = [];
    for (let x = -12; x <= 16; x += 7) for (let y = 1; y <= 15; y += 4.5) spikes.push([x, y]);
    spikes.sort((p, q) => p[0] + p[1] - q[0] - q[1]).forEach(([x, y]) => {
      const [bx, by] = P(x, y, 0), sw = Math.round(1.2 * Math.sin(t * Math.PI / 12 + x * 0.4 + y * 0.3));
      line(bx, by, bx + sw, by - 4, 1, leaf[1]);
      rect(bx + sw - 1, by - 7, 3, 3, Lv[2]); px(bx + sw, by - 8, Lv[4]); px(bx + sw - 1, by - 7, Lv[3]); px(bx + sw + 1, by - 5, Lv[1]); px(bx + sw, by - 6, Lv[4]);
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return lavender_windmill_iso;
},
function(){
const mossy_stepping_stones_iso = (() => {
  // 苔むす飛び石の浅瀬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }

  const K = C("#14263c"), W = pal("17528a 2474b0 349cd0 58c0e6 98e0f4 e4fbff"), sd = pal("7c6440 a88c5c d0b680");
  const rk = pal("484e64 686e86 9096a8 bcc2ce"), ms = pal("2c5c26 489230 74bc3c ace460");
  const P = (x, y, z) => [40 + x - y, 40 + (x + y) / 2 - z];
  const pond = layer(() => {
    group(K, () => cyl(40, 42, 33, 7, sd[2], ramp([sd[0], sd[1], sd[2]], tube(7, 73))));
    for (let i = 0; i < 40; i++) { const a = hash(i, 3) * Math.PI, x = Math.round(40 + 33 * Math.cos(a)), y = Math.round(43 + 16 * Math.sin(a) + hash(i, 4) * 4); rect(x, y, 2, 1, i % 2 ? sd[0] : sd[2]); }
    ell(40, 42, 30, 15, W[4]);
    ell(40, 43, 29, 14, ramp([W[0], W[1], W[2], W[3]], (x, y) => clamp(Math.hypot((x - 36) / 34, (y - 40) / 18))));
    for (const [x, y, n] of [[20,38,7],[28,33,5],[52,52,8],[58,40,5],[18,46,4]]) rect(x, y, n, 1, W[4]);
  }, 0);
  const stones = [[58,36,9],[40,45,11],[22,52,10]];
  const rocks = layer(() => {
    for (const [x, y, r] of stones) {
      ell(x + 2, y + 2, r, r / 2, W[0]);
      group(K, () => cyl(x, y - 6, r, 5, rk[2], ramp([rk[0], rk[1], rk[2]], tube(x - r, x + r))));
      ell(x, y - 7, r - 1, r / 2 - 0.5, ramp([rk[1], rk[2], rk[3]], lit(x - 2, y - 9, r, r / 2 + 2)));
      ell(x - r * 0.25, y - 8, r * 0.6, r * 0.3, ms[1]); ell(x - r * 0.35, y - 9, r * 0.4, r * 0.2, ms[2]);
      ell(x + r * 0.45, y - 5, r * 0.25, r * 0.18, ms[1]);
      for (let k = 0; k < 9; k++) px(x - r * 0.7 + hash(k, x) * r, y - 10 + hash(k, y) * 4, k % 3 ? ms[3] : ms[0]);
      rect(x - r + 2, y - 4, 2, 2, ms[1]); px(x - r + 2, y - 2, ms[0]); px(x + r - 3, y - 3, ms[0]);
    }
  }, 0);
  function paint(t) {
    stamp(pond);
    const water = c => (a, b) => Math.pow((a - 40) / 28, 2) + Math.pow((b - 43) / 13.5, 2) < 1 ? c : 0;
    stones.forEach(([x, y, r], i) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24 + i * 9) % 48) / 48, rx = r + 2 + u * 9;
        ring(x, y - 1, rx, rx / 2, 0, 1, water(u < 0.45 ? W[5] : W[4]));
      }
    });
    stamp(rocks);
    [[66,30,0],[46,36,16],[17,44,32]].forEach(([x, y, d]) => {
      const u = (t + d) % 48;
      if (u < 16) star(x, y, Math.round(4 * Math.sin(u / 16 * Math.PI)), W[5], W[0]);
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mossy_stepping_stones_iso;
},
function(){
const leather_suspenders_iso = (() => {
  // 革のサスペンダー帯　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }

  const K = C("#220e06"), L = pal("3c180a 5e2c14 8a4a24 b46e3c"), st = C("#ecc48c"), Gd = pal("6c4408 b07c10 f0bc2c ffe474 fffbdc");
  const Q = (u, v) => [38 + u, 40 + v + u * 0.4];
  function strap(a, b, c) {
    curve(a, b, c, 9, 9, L[2]);
    curve([a[0] - 3, a[1]], [b[0] - 3, b[1]], [c[0] - 3, c[1]], 2, 2, L[3]);
    curve([a[0] + 3, a[1]], [b[0] + 3, b[1]], [c[0] + 3, c[1]], 2, 2, L[1]);
    for (let u = 0.05; u < 1; u += 0.1) { const p = bez(a, b, c, u); px(p[0], p[1], st); }
  }
  function buckle(p) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    const face = layer(() => {
      poly([[x - 6, y - 5],[x + 7, y],[x + 7, y + 4],[x - 6, y - 1]], Gd[2]);
      seg([x - 6, y - 4], [x + 6, y + 1], 1, Gd[3]);
      poly([[x - 4, y - 3],[x + 5, y + 1],[x + 5, y + 2],[x - 4, y - 2]], L[2]); seg([x, y - 3], [x, y + 3], 2, Gd[4]);
    });
    group(K, () => extrude(face, 2, Gd[0]));
  }
  function clip(p) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    const face = layer(() => {
      poly([[x - 4, y - 5],[x + 5, y - 1],[x + 5, y + 6],[x - 4, y + 2]], Gd[2]);
      seg([x - 4, y - 4], [x + 4, y], 1, Gd[3]);
      poly([[x - 3, y + 3],[x + 4, y + 6],[x + 2, y + 9],[x - 1, y + 8]], Gd[3]);
      rect(x - 1, y, 2, 2, K); px(x - 3, y - 2, Gd[4]); px(x - 3, y - 1, Gd[4]);
    });
    group(K, () => extrude(face, 3, Gd[0]));
  }
  function paint(t) {
    const s = Math.sin(t * Math.PI / 18), b = Math.round(3 * s);
    const j = Q(0, Math.round(2 * s)), a0 = Q(-23, -19), a1 = Q(23, -19), end = Q(0, 24);
    const c0 = Q(-12 - b, -7), c1 = Q(12 + b, -7), c2 = Q(b, 13);
    const straps = layer(() => { strap(a0, c0, j); strap(a1, c1, j); strap(j, c2, end); });
    group(K, () => extrude(straps, 4, L[0]));
    clip([a0[0], a0[1] - 3]); clip([a1[0], a1[1] - 3]);
    const p = bez(a0, c0, j, 0.48), q = bez(a1, c1, j, 0.48), r = bez(j, c2, end, 0.62);
    buckle(p); buckle(q); buckle(r);
    const patch = layer(() => {
      poly([Q(0, -9 + 2 * s), Q(9, 2 * s), Q(0, 9 + 2 * s), Q(-9, 2 * s)], L[3]);
      poly([Q(0, -9 + 2 * s), Q(9, 2 * s), Q(0, 9 + 2 * s)], L[2]);
      for (const [m, n] of [[[0,-7],[7,0]],[[7,0],[0,7]],[[0,7],[-7,0]],[[-7,0],[0,-7]]]) for (let k = 0.1; k < 1; k += 0.3) { const v = Q(m[0] + (n[0] - m[0]) * k, m[1] + (n[1] - m[1]) * k + 2 * s); px(v[0], v[1], st); }
    });
    group(K, () => extrude(patch, 4, L[0]));
    group(K, () => ell(j[0], j[1], 2.5, 2.5, Gd[2])); px(j[0] - 1, j[1] - 1, Gd[4]);
    clip(end);
    const spots = [[p[0] - 4, p[1] - 4], [q[0] + 6, q[1] - 2], [end[0] - 2, end[1] + 1]];
    const k = t / 12 | 0, u = t % 12;
    star(Math.round(spots[k][0]), Math.round(spots[k][1]), Math.round(5 * Math.sin(u / 12 * Math.PI)), Gd[4], Gd[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_suspenders_iso;
},
function(){
const yuzu_squash_iso = (() => {
  // ゆずスカッシュの杯　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);

  const K = C("#382610"), Y = pal("cc7c00 eca000 ffc40c ffdc2c ffee6c fff8b0"), gl = pal("74b0d4 b4ddf2 e4f8ff ffffff"), rind = pal("b46800 f4a40c ffc838"), pith = C("#fff6cc"), grn = pal("1c7434 46b45c");
  const half = y => 19 - 4 * (y - 20) / 44;
  function slice(cx, cy, rx, ry) {
    group(rind[0], () => { ell(cx + 2, cy - 1, rx, ry, rind[0]); ell(cx, cy, rx, ry, rind[1]); });
    ell(cx, cy, rx - 1.5, ry - 1.5, pith); ell(cx, cy, rx - 2.6, ry - 2.6, Y[3]);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; line(cx, cy, cx + (rx - 2.5) * Math.cos(a), cy + (ry - 2.5) * Math.sin(a), 1, pith); }
    px(cx, cy, gl[3]); px(cx - 2, cy - 2, Y[5]);
  }
  const cup = layer(() => {
    group(gl[0], () => { poly([[21, 20],[59, 20],[55, 64],[25, 64]], gl[2]); ell(40, 64, 15, 7, gl[2]); });
    ell(40, 65, 13, 5.5, gl[1]); ring(40, 65, 14, 6, 0, 1, gl[3], 1);
    const liq = ramp([Y[1], Y[2], Y[3], Y[4]], (x, y) => clamp(1.1 - (y - 26) / 46 - Math.abs(x - 34) / 70 - Math.max(0, x - 46) / 20));
    for (let y = 27; y <= 61; y++) span(Math.ceil(40 - half(y) + 2), Math.floor(40 + half(y) - 2), y, liq);
    ell(40, 61, 14, 6, (x, y) => y >= 61 ? liq(x, y) : 0);
    ell(40, 27, 16, 7.5, Y[4]); ell(40, 28, 14, 6, Y[3]); ring(40, 27, 16, 7.5, 0, 1, Y[5], 1);
  }, 0);
  const gloss = layer(() => {
    ring(40, 20, 19, 9, 0, 1, gl[0], -1);
    ring(40, 20, 19, 9, 0, 2, gl[1], 1); ring(40, 20, 19, 9, 0, 1, gl[3], 1);
    line(25, 33, 28, 60, 2, gl[3]); line(54, 46, 53, 60, 1, gl[3]);
  }, 0);
  function cube(x, y) {
    group(Y[0], () => { poly([[x, y - 4],[x + 7, y],[x, y + 4],[x - 7, y]], pith); poly([[x - 7, y],[x, y + 4],[x, y + 11],[x - 7, y + 7]], Y[4]); poly([[x, y + 4],[x + 7, y],[x + 7, y + 7],[x, y + 11]], Y[3]); });
    seg([x - 6, y], [x, y - 3], 1, gl[3]); seg([x, y + 5], [x, y + 9], 1, Y[5]);
  }
  function paint(t) {
    const b = Math.round(Math.sin(t * Math.PI / 12));
    stamp(cup);
    group(K, () => line(43, 40, 53, 7, 3, gl[3]));
    for (let i = 0; i < 6; i++) { const u = i / 6 + 0.05; line(43 + 10 * u, 40 - 33 * u, 43 + 10 * (u + 0.07), 40 - 33 * (u + 0.07), 3, grn[1]); }
    cube(31, 27 + b); cube(45, 31 - b);
    slice(34, 52 + b, 8, 8);
    for (const [x, y, d] of [[39,25,0],[48,47,2],[29,42,1]]) {
      const o = Math.round(Math.sin(t * Math.PI / 12 + d * 2) * 1.6);
      group(rind[0], () => curve([x - 3, y + o],[x, y + 4 + o],[x + 4, y + 1 + o], 2, 2, rind[2]));
    }
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 5.7) % 24) / 24, y = Math.round(60 - u * 30), x = Math.round(29 + hash(i, 4) * 22 + Math.sin(u * 9 + i));
      if (i % 3 === 0) { rect(x, y, 2, 2, gl[3]); px(x + 1, y + 1, Y[5]); } else px(x, y, pith);
    }
    stamp(gloss);
    slice(59, 21, 9, 10);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yuzu_squash_iso;
},
function(){
const pocket_water_pinball_iso = (() => {
  // 水中の輪投げポケット機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#3a1028"), cs = pal("8c1c3c bc2c4a e8485e ff7c80 ffb4b0"), wa = pal("3ca4d8 62c4ee 8cdcf8 c4f2ff"), wh = C("#ffffff");
  const peg = pal("c48c14 ffe88c"), gold = pal("a86c08 eeb018 ffd838 fff4a0"), rc = pal("e83c90 ffb800 2cac54 8c54e0 ff7a1a");
  const P = (x, y, z) => [34 + x - y, 62 + (x + y) / 2 - z];
  const F = (x, z) => P(x, 7, z);
  const shell = layer(() => {
    group(K, () => box(34, 62, -15, -7, 0, 33, 14, 46, cs[3], cs[2], cs[0]));
    seg(F(-14, 45), F(17, 45), 1, cs[4]); seg(F(-14, 44), F(-14, 2), 1, cs[4]); seg(P(18, 6, 45), P(18, -6, 45), 1, cs[4]);
    group(cs[0], () => poly([F(-11, 42), F(14, 42), F(14, 14), F(-11, 14)], ramp(wa, (x, y) => clamp(1.15 - (y - 18) / 40), 0.8)));
    seg(F(-9, 39), F(-9, 28), 2, wh); seg(F(-9, 24), F(-9, 22), 1, wh); seg(F(7, 40), F(12, 40), 1, wh);
    poly([F(-12, 11), F(15, 11), F(15, 1), F(-12, 1)], cs[1]);
    seg(F(-10, 7), F(-6, 7), 2, cs[4]); seg(F(10, 7), F(13, 7), 2, cs[4]);
  }, 0);
  const hoop = (x, y, c) => { ring(x, y + 1, 5, 2.8, 0, 2, K); ring(x, y, 5, 2.8, 0, 2, c); px(x - 3, y - 2, wh); };
  function paint(t) {
    stamp(shell);
    for (const [x, z] of [[-4, 34], [8, 30]]) {
      const a = F(x, 15), b = F(x, z - 2);
      group(K, () => { rect(a[0] - 4, a[1] - 2, 9, 3, peg[0]); rect(b[0], b[1], 2, a[1] - b[1] - 2, peg[1]); ell(b[0] + 0.5, b[1], 2, 2, peg[1]); });
    }
    for (let i = 0; i < 10; i++) {
      const u = ((t + i * 4.8) % 24) / 24, p = F(2 + Math.sin(i * 2.3 + u * 7) * (2 + u * 9), 17 + u * 22);
      ring(Math.round(p[0]), Math.round(p[1]), i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0, 1, wh);
    }
    const s = F(8, 18);
    hoop(Math.round(s[0]), Math.round(s[1]), rc[2]); hoop(Math.round(s[0]), Math.round(s[1]) - 4, rc[4]);
    [[-2, 0, 22, 4], [4, 12, 25, -4], [2, 24, 15, 4], [1, 36, 24, -3]].forEach(([x, d, h, sway], i) => {
      const u = ((t + d) % 48) / 48, k = Math.pow(Math.sin(u * Math.PI), 0.8);
      const p = F(x + sway * Math.sin(u * Math.PI * 2), 18 + h * 0.85 * k);
      hoop(Math.round(p[0]), Math.round(p[1]), rc[[0, 1, 3, 0][i]]);
    });
    const down = t < 8 ? 2 : 0, [bx, by] = F(2, 7);
    group(K, () => { ell(bx, by + 2, 6, 5, gold[0]); ell(bx - 2 + down, by - 1 + down, 5, 4.5, gold[2]); });
    ell(bx - 3 + down, by - 2 + down, 2, 1.5, gold[3]);
    if (t < 8) for (const [u, v] of [[-10, -3], [-10, 2], [9, 0], [9, 5]]) line(bx + u, by + v, bx + u + (u < 0 ? -3 : 3), by + v - 1, 1, wh);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pocket_water_pinball_iso;
},
function(){
const weightlifting_snatch_iso = (() => {
  // 重量挙げのスナッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#21122a"), sk = pal("b4684c e09874 f8c29c"), red = pal("8c1430 c42840 ee4858"), hr = pal("321c12 56382a"), bk = pal("2c2640 484060");
  const st = pal("747c98 c4cce0 ffffff"), bl = pal("123480 2258c8 3884f4 80c0ff"), gold = pal("b4740c ffd83a"), wh = C("#ffffff");
  const P = (x, y, z) => [40 + x - y, 66 + (x + y) / 2 - z];
  function plate(x, z, r, w) {
    const disc = (dx, c) => poly(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.2832; return P(x + dx, Math.cos(a) * r * 0.62, z + Math.sin(a) * r); }), c);
    group(K, () => { for (let k = 0; k < w; k++) disc(k, bl[1]); disc(w, bl[2]); });
    disc(w, bl[2]);
    const [cx, cy] = P(x + w, 0, z);
    ell(cx, cy, r * 0.3, r * 0.5, bl[0]); ell(cx, cy, 1, 1.5, st[2]);
    seg(P(x + w, r * 0.45, z + r * 0.55), P(x + w, 0, z + r * 0.85), 1, bl[3]);
  }
  function paint(t) {
    const tt = (t + 28) % 48;
    const q = tt < 8 ? 0 : tt < 18 ? (tt - 8) / 10 : tt < 40 ? 1 : 1 - (tt - 40) / 8;
    const s = q * q * (3 - 2 * q), shake = tt >= 18 && tt < 28 ? [0, 1, 0, -1][t % 4] : 0;
    const barZ = Math.round(13 + 29 * s) + shake, hipZ = Math.round(8 + 7 * s), shZ = Math.round(16 + 9 * s), headZ = shZ + 5;
    plate(-23, barZ, 7.5, 3);
    for (const d of [-1, 1]) {
      const hip = P(4 * d, 0, hipZ), knee = P((13 - 3 * s) * d, 3, 7 + s), foot = P(11 * d, 1, 0);
      group(K, () => { seg(hip, knee, 6, d < 0 ? sk[2] : sk[1]); seg(knee, foot, 4, d < 0 ? sk[2] : sk[1]); });
      group(K, () => seg([foot[0], foot[1] - 4], foot, 4, wh));
      group(K, () => box(40, 66, 11 * d - 4, -2, 1, 7, 5, 3, bk[1], bk[1], bk[0]));
      group(K, () => seg(hip, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2], 7, d < 0 ? red[1] : red[0]));
    }
    const tl = P(-9, 0, shZ), tr = P(9, 0, shZ), br = P(6, 0, hipZ - 2), bl0 = P(-6, 0, hipZ - 2);
    const torso = layer(() => poly([tl, tr, br, bl0], ramp([red[0], red[1], red[2]], (x, y) => clamp(1.3 - (x - 30) / 18))));
    group(K, () => extrude(torso, 6, red[0]));
    seg(P(-6, 0, hipZ + 1), P(6, 0, hipZ + 1), 3, bk[0]);
    const bc = P(0, 0, hipZ + 1); group(gold[0], () => rect(bc[0] - 2, bc[1] - 1, 4, 3, gold[1]));
    poly([P(-4, 0, shZ), P(4, 0, shZ), P(0, 0, shZ - 5)], sk[2]);
    for (const d of [-1, 1]) {
      const sh = P(9 * d, 0, shZ - 1), hand = P(14 * d, 0, barZ), el = P((12 + 3 * (1 - s)) * d, 0, (shZ + barZ) / 2);
      group(K, () => { seg(sh, el, 4, sk[2]); seg(el, hand, 3, d < 0 ? sk[2] : sk[1]); });
    }
    const bar = () => { group(K, () => seg(P(-23, 0, barZ), P(23, 0, barZ), 2, st[1])); seg(P(-17, 0, barZ + 1), P(17, 0, barZ + 1), 1, st[2]); };
    const [hx, hy] = P(0, 0, headZ);
    group(K, () => ell(hx, hy, 6, 6.5, ramp(sk, lit(hx - 2, hy - 2, 9, 9))));
    group(K, () => ell(hx + 1, hy - 3, 6.5, 4, (x, y) => y < hy - 2 || x > hx + 4 ? hr[0] : 0));
    rect(hx - 4, hy - 5, 4, 1, hr[1]);
    rect(hx - 4, hy, 2, 2, K); rect(hx + 1, hy + 1, 2, 2, K); rect(hx - 5, hy - 1, 3, 1, hr[0]); rect(hx + 1, hy, 3, 1, hr[0]);
    if (tt >= 8 && tt < 40) { rect(hx - 4, hy + 4, 6, 2, K); rect(hx - 3, hy + 4, 4, 1, wh); } else rect(hx - 4, hy + 5, 4, 1, red[0]);
    bar();
    plate(19, barZ, 7.5, 3);
    for (const d of [-1, 1]) { const [a, b] = P(14 * d, 0, barZ); group(K, () => rect(a - 2, b - 2, 4, 4, sk[2])); px(a, b, sk[0]); px(a, b - 1, sk[0]); }
    if (tt >= 20 && tt < 40) {
      const r = Math.round(5 * Math.abs(Math.sin((tt - 20) * Math.PI / 10)));
      star(17, 48, r, gold[1], gold[0]); star(63, 64, 5 - r, wh, gold[0]);
      group(bl[1], () => rect(hx + 10, hy - 2 + (tt % 6), 2, 3, bl[3]));
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return weightlifting_snatch_iso;
}
]);
