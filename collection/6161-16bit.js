window.pixelBatch("6161-16bit",[
function(){
const vanity_stool_16bit = (() => {
  // 丸いドレッサー椅子　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#35142a"), P = pal("7e1f52 b0306a dc4e88 ff7fb0 ffbcd6"), Gd = pal("8a5a0c c48a16 ffc93c fff0a0");
  const legs = layer(() => {
    group(K, () => { curve([34,30],[31,43],[34,54], 4, 3, Gd[1]); ell(34, 55, 2, 2, Gd[2]); });
    group(K, () => ring(34, 46, 14, 4, 0, 2, Gd[1]));
    for (const s of [-1, 1]) {
      group(K, () => {
        curve([34 + 14 * s, 31],[34 + 26 * s, 42],[34 + 16 * s, 52], 6, 4, Gd[2]);
        curve([34 + 16 * s, 52],[34 + 12 * s, 58],[34 + 20 * s, 60], 4, 3, Gd[2]);
        ell(34 + 20 * s, 60, 3, 2, Gd[1]);
        curve([34 + 14 * s, 31],[34 + 24 * s, 42],[34 + 15 * s, 51], 1, 1, Gd[3]);
      });
    }
  });
  const side = ramp([P[0], P[1], P[2], P[3]], tube(12, 56));
  function paint(t) {
    const p = Math.min(1, t / 24), rot = Math.PI * p * p * (3 - 2 * p);
    stamp(legs);
    group(K, () => {
      ell(34, 29, 22, 8, side); rect(12, 20, 45, 10, side);
      ring(34, 29, 22, 8, 0, 2, Gd[2], 1);
    });
    group(K, () => ell(34, 20, 22, 8, ramp([P[1], P[2], P[3], P[3], P[4]], lit(34, 22, 30, 14))));
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + Math.PI / 6;
      if (Math.sin(a) > 0.1) {
        const x = Math.round(34 + 22 * Math.cos(a)), y = Math.round(20 + 8 * Math.sin(a));
        line(x, y + 2, x, y + 8, 1, P[0]); px(x + 1, y + 3, P[3]);
      }
    }
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3, x = Math.round(34 + 13 * Math.cos(a)), y = Math.round(20 + 5 * Math.sin(a));
      line(Math.round(34 + 4 * Math.cos(a)), Math.round(20 + 1.5 * Math.sin(a)), x, y, 1, P[2]);
      rect(x - 1, y, 3, 2, P[0]); px(x - 1, y, P[4]);
    }
    rect(33, 19, 3, 2, P[0]); px(33, 19, P[4]);
    if (t < 26) {
      const sx = 8 + t * 2.2;
      for (let y = 13; y <= 27; y++) {
        const x = Math.round(sx + (20 - y) * 0.8), dy = (y - 20) / 7.5;
        for (let k = 0; k < 3; k++) if (Math.pow((x + k - 34) / 21, 2) + dy * dy < 0.95) px(x + k, y, k === 1 ? C("#ffffff") : P[4]);
      }
    }
    star(50, 11, Math.round(4 * Math.max(0, Math.sin((t - 22) * Math.PI / 16))), C("#ffffff"), Gd[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_stool_16bit;
},
function(){
const anemometer_cups_16bit = (() => {
  // 三杯式の風速計　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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

  const K = C("#252238"), S0 = C("#59627c"), S1 = C("#8d99b6"), S2 = C("#c3cfe6"), wh = C("#ffffff");
  const rim0 = C("#2f7f86"), rim1 = C("#49aeb0"), face = C("#fdf7e8"), red = C("#e0324a"), ink = C("#4a4458");
  const stand = layer(() => {
    group(K, () => { rect(32, 17, 5, 18, S1); rect(33, 17, 1, 18, S2); rect(36, 17, 1, 18, S0); });
    group(K, () => { rect(30, 56, 9, 4, S1); rect(22, 59, 25, 4, S0); rect(22, 59, 25, 1, S2); });
    group(K, () => { ell(34, 46, 13, 13, rim0); ell(33, 45, 12, 12, rim1); ell(34, 46, 10, 10, face); });
    for (let i = 0; i <= 6; i++) {
      const a = Math.PI * (0.8 + i * 0.233);
      px(34 + 8 * Math.cos(a), 46 + 8 * Math.sin(a), i > 4 ? red : ink);
    }
    rect(31, 51, 7, 1, S1);
  });
  function cup(x, y, a) {
    const s = Math.sin(a), c = Math.cos(a);
    group(K, () => {
      if (Math.abs(s) > 0.55) {
        const dir = s > 0 ? -1 : 1;
        ell(x, y, 7, 7, (px0, py0) => (px0 - x) * dir >= 0 ? (py0 - y < -2 ? wh : py0 - y > 3 ? S0 : S2) : 0);
        ell(x, y, 2, 6.5, S0);
      } else if (c > 0) {
        ball(x, y, 7, 7, [S0, S1, S2, wh]); px(x - 2, y - 3, wh); px(x - 3, y - 3, wh);
      } else {
        ell(x, y, 7, 7, S2); ell(x, y, 5, 5, S0); ell(x + 1, y + 1, 3, 3, S1);
      }
    });
  }
  function paint(t) {
    const list = [0, 1, 2].map(k => t * Math.PI / 12 + k * Math.PI * 2 / 3 + 0.35).sort((a, b) => Math.sin(a) - Math.sin(b));
    const draw = a => {
      const x = Math.round(34 + 21 * Math.cos(a)), y = Math.round(17 + 6 * Math.sin(a));
      group(K, () => line(34, 17, x, y, 2, S1));
      cup(x, y, a);
    };
    for (const a of list) if (Math.sin(a) < 0) draw(a);
    stamp(stand);
    group(K, () => { ell(34, 17, 3, 3, S2); px(33, 16, wh); });
    for (const a of list) if (Math.sin(a) >= 0) draw(a);
    const n = -Math.PI / 2 + 0.85 * Math.sin(t * Math.PI / 24) + 0.14 * Math.sin(t * Math.PI / 4);
    line(34, 46, 34 + 8 * Math.cos(n), 46 + 8 * Math.sin(n), 1, red);
    rect(33, 45, 3, 3, ink); px(34, 46, S2);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anemometer_cups_16bit;
},
function(){
const network_rack_switch_16bit = (() => {
  // 光るネットワークスイッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#14141f"), front = C("#4a4f66"), frontH = C("#636982"), top = C("#777d96"), topH = C("#9aa0b8"), side = C("#32364a"), dk = C("#161826"), frame = C("#a6adc2");
  const gOn = C("#52ff82"), gOff = C("#1f5c38"), oOn = C("#ffb228"), oOff = C("#6b4616"), wh = C("#ffffff");
  const chassis = layer(() => {
    poly([[6,24],[14,16],[63,16],[55,24]], top);
    poly([[55,24],[63,16],[63,36],[55,44]], side);
    rect(6, 24, 50, 21, front);
    rect(6, 24, 50, 1, topH); rect(6, 43, 50, 2, side);
    line(8, 24, 16, 16, 1, topH);
    for (let x = 22; x < 50; x += 4) line(x, 18, x - 3, 21, 1, side);
    rect(7, 25, 3, 18, frontH); px(8, 27, K); px(8, 40, K);
    rect(52, 25, 3, 18, frontH); px(53, 27, K); px(53, 40, K);
    for (let i = 0; i < 6; i++) for (const y of [28, 36]) {
      const x = 11 + i * 7;
      rect(x, y, 6, 5, frame); rect(x + 1, y + 1, 4, 4, dk); rect(x + 2, y + 1, 2, 1, frontH);
    }
  }, K);
  const plugs = [[1, pal("1d52b8 2f86f0 8cc4ff"), [21,42],[17,60],[8,60]], [3, pal("b07a08 f4bc1c ffe680"), [35,42],[38,62],[25,60]], [5, pal("a01c34 ee3b50 ff9a9a"), [49,42],[45,58],[60,61]]];
  function paint(t) {
    stamp(chassis);
    const f = t / 3 | 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = 11 + i * 7, y = j ? 42 : 26;
      const a = f === 0 ? (i + j) % 3 !== 0 : hash(i * 5 + j, f) < 0.6;
      const b = f === 0 ? (i + j) % 3 === 0 : hash(i * 5 + j + 40, f) < 0.4;
      rect(x, y, 2, 2, a ? gOn : gOff); rect(x + 4, y, 2, 2, b ? oOn : oOff);
      if (a) px(x, y, wh);
    }
    for (const [i, c, a, b, e] of plugs) {
      const sway = Math.round(1.5 * Math.sin(t * Math.PI / 24 + i));
      const x = 11 + i * 7;
      group(K, () => {
        curve(a, [b[0] + sway, b[1]], [e[0] + sway, e[1]], 4, 4, c[1]);
        curve([a[0] - 1, a[1]], [b[0] - 1 + sway, b[1] - 1], [e[0] + sway, e[1] - 1], 1, 1, c[2]);
      });
      group(K, () => { rect(x, 36, 6, 7, c[1]); rect(x, 36, 6, 2, c[2]); rect(x + 4, 38, 2, 5, c[0]); });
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
return network_rack_switch_16bit;
},
function(){
const storm_drain_basin_16bit = (() => {
  // 雨水の集水ます　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 68;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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

  const K = C("#1c1c2c"), curbT = C("#d8d8e0"), curbF = C("#a8a8b8"), road = C("#575a6e"), roadH = C("#747790"), roadD = C("#43465a");
  const iron = C("#aab2c8"), ironH = C("#dbe2f4"), ironD = C("#6c738c"), hole = C("#12162a"), conc = C("#8e8890"), concD = C("#6e6674");
  const wa = C("#1f5f96"), waM = C("#2f8ac4"), waH = C("#7fd8ff"), drop = C("#4ea8f0"), dropH = C("#e4f6ff"), dropE = C("#1c5aa0");
  const scene = layer(() => {
    poly([[10,19],[58,19],[59,24],[9,24]], curbT);
    poly([[9,24],[59,24],[59,30],[9,30]], curbF);
    for (const x of [20, 34, 48]) line(x, 20, x, 29, 1, road);
    poly([[9,29],[59,29],[63,46],[5,46]], road);
    for (let i = 0; i < 60; i++) {
      const x = 7 + (hash(i, 7) * 54 | 0), y = 30 + (hash(i, 9) * 15 | 0);
      px(x, y, T[y * S + x] === road ? (i % 2 ? roadH : roadD) : 0);
    }
    poly([[5,46],[63,46],[61,63],[7,63]], conc);
    for (let y = 50; y < 62; y += 5) line(7, y, 61, y, 1, concD);
    group(K, () => rect(13, 48, 43, 13, hole));
    group(K, () => poly([[18,31],[50,31],[55,44],[13,44]], iron));
    line(18, 31, 50, 31, 1, ironH); line(14, 43, 54, 43, 1, ironD);
    for (let i = 0; i < 6; i++) {
      const a = 20 + i * 5, b = 16 + i * 6.3;
      poly([[a,33],[a + 3,33],[b + 4,42],[b,42]], hole);
      line(a + 3, 33, b + 4, 41, 1, ironH);
    }
  }, K);
  function raindrop(x, y) {
    group(dropE, () => { rect(x, y, 2, 4, drop); rect(x - 1, y + 3, 4, 2, drop); px(x, y + 3, dropH); px(x, y - 1, drop); });
  }
  function paint(t) {
    stamp(scene);
    for (let x = 14; x < 55; x++) {
      const s = 55 + Math.round(Math.sin(x * 0.5 + t * Math.PI / 6));
      for (let y = s; y < 61; y++) px(x, y, y === s ? waH : y < s + 3 ? waM : wa);
      if ((x + t) % 12 < 3) px(x, 58, waH);
    }
    for (const [x, o] of [[23, 0],[34, 3],[45, 5]]) {
      for (let y = 40; y < 55; y++) if (((y - t + o) % 6 + 6) % 6 < 4) { px(x, y, waH); px(x + 1, y, drop); }
      const r = (t + o) % 6;
      px(x - 2 - (r >> 1), 54 - (r % 3), dropH); px(x + 3 + (r >> 1), 54 - ((r + 1) % 3), dropH);
    }
    [[13,0],[20,7],[27,3],[34,10],[41,5],[48,1],[54,8]].forEach(([x, o], i) => {
      const u = ((t + o) % 12) / 12, land = 34 + (i % 3) * 3;
      if (u < 0.82) raindrop(x, Math.round(5 + u / 0.82 * (land - 8)));
      else {
        const k = Math.round((u - 0.82) * 24);
        group(dropE, () => { rect(x - 2 - k, land - k, 2, 1, dropH); rect(x + 2 + k, land - k, 2, 1, dropH); rect(x - 1, land + 1, 4, 1, dropH); });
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
return storm_drain_basin_16bit;
},
function(){
const lavender_windmill_16bit = (() => {
  // ラベンダー畑と風車　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };

  const K = C("#2a2040"), sky = pal("5cacf0 82c8ff a8dcff d2f0ff"), wh = C("#ffffff"), cl = C("#e4f2ff");
  const hill = C("#7fbe64"), hillH = C("#a6d878"), P = pal("4e2f86 6c42a8 8c5cc8 ae7ee4 d4a8fa"), leaf = C("#4f8a44"), leafH = C("#78b45a");
  const wall = C("#f6f2e8"), wallS = C("#c4bcb0"), roof = C("#b0503c"), roofD = C("#7c3028"), wd = C("#6e4a30"), sail = C("#fff4d8"), sailS = C("#d8c49c");
  const inside = (x, y) => {
    const dx = Math.max(12 - x, x - 55, 0), dy = Math.max(12 - y, y - 55, 0);
    return dx * dx + dy * dy <= 50;
  };
  const scene = layer(() => {
    const s = ramp(sky, (x, y) => (y - 5) / 30);
    for (let y = 5; y <= 62; y++) for (let x = 5; x <= 62; x++) if (inside(x, y)) px(x, y, s);
    ell(14, 16, 6, 3, cl); ell(18, 14, 5, 3, wh); ell(12, 17, 4, 2, wh); ell(53, 13, 5, 2, cl); ell(55, 11, 4, 2, wh);
    for (let x = 5; x <= 62; x++) {
      const h = Math.round(33 + 3 * Math.sin(x * 0.11 + 1));
      for (let y = h; y <= 40; y++) if (inside(x, y)) px(x, y, y === h ? hillH : hill);
    }
    for (let y = 39; y <= 62; y++) for (let x = 5; x <= 62; x++) {
      if (!inside(x, y)) continue;
      const k = (x - 34) / (y - 31) * 3.2, f = k - Math.floor(k);
      px(x, y, f < 0.16 ? leaf : f < 0.3 ? P[0] : f < 0.68 ? (hash(x, y) < 0.22 ? P[3] : P[2]) : P[1]);
    }
    group(K, () => {
      poly([[30,23],[43,23],[46,44],[27,44]], wall);
      poly([[39,23],[43,23],[46,44],[40,44]], wallS);
      for (const [x, y] of [[31,30],[36,34],[32,39],[41,28],[42,38]]) rect(x, y, 3, 1, wallS);
      rect(34, 37, 5, 7, wd); rect(34, 36, 5, 1, K); px(37, 40, sailS);
    });
    group(K, () => { poly([[28,24],[36,12],[45,24]], roof); poly([[36,12],[45,24],[38,24]], roofD); });
  }, K);
  function paint(t) {
    stamp(scene);
    const a = t * Math.PI / 48 + 0.3;
    group(K, () => {
      for (let k = 0; k < 4; k++) {
        const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
        const p = (r, w) => [36 + c * r - s * w, 23 + s * r + c * w];
        line(36, 23, 36 + c * 18, 23 + s * 18, 1, wd);
        poly([p(5, 0.5), p(17, 0.5), p(17, 6), p(5, 5)], sail);
        for (let r = 7; r < 17; r += 3) line(p(r, 1)[0], p(r, 1)[1], p(r, 5)[0], p(r, 5)[1], 1, sailS);
      }
    });
    group(K, () => { ell(36, 23, 2, 2, wd); });
    px(36, 23, sailS);
    for (let i = 0; i < 13; i++) {
      const bx = 9 + i * 4 + (i % 2), by = 61 - (i % 3 === 0 ? 2 : 0), h = 9 + (i * 5) % 4;
      const sw = Math.round(1.6 * Math.sin(t * Math.PI / 12 + i * 0.55));
      for (let j = 0; j < h; j++) {
        const x = bx + Math.round(sw * j / h), y = by - j;
        if (!inside(x, y)) continue;
        if (j < h - 5) px(x, y, j % 3 ? leaf : leafH);
        else { px(x, y, P[3]); px(x + (j % 2 ? 1 : -1), y, j > h - 3 ? P[4] : P[2]); }
      }
      px(bx + sw, by - h, inside(bx + sw, by - h) ? P[4] : 0);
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
return lavender_windmill_16bit;
},
function(){
const mossy_stepping_stones_16bit = (() => {
  // 苔むす飛び石の浅瀬　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#1c2c40"), W = pal("2870ac 3490cc 4cb0e2 74ccee a8e6f8"), foam = C("#eafcff"), foamS = C("#a8e4f8"), wh = C("#ffffff");
  const rk = pal("4a5066 6c7288 9298ac babfd0"), moss = pal("356a2c 4f9a3a 7cc24a b8e468"), sand = C("#c8ae7c"), sandD = C("#8e744c");
  const stones = [[49,23,10,6],[37,36,12,8],[20,48,11,7]];
  const pond = layer(() => {
    group(sandD, () => ell(34, 37, 28, 23, sand));
    ell(34, 37, 25, 21, ramp(W, (x, y) => clamp(1.05 - Math.hypot((x - 30) / 30, (y - 33) / 24)), 0.8));
    for (const [x, y, n] of [[14,28,7],[21,23,5],[44,50,8],[50,44,5],[15,36,3]]) rect(x, y, n, 1, W[4]);
  }, K);
  const rocks = layer(() => {
    for (const [x, y, rx, ry] of stones) {
      ell(x + 1, y + 5, rx, ry, W[0]);
      group(K, () => {
        ell(x, y + 3, rx, ry, rk[0]);
        ball(x, y, rx, ry, [rk[1], rk[2], rk[3]]);
        ell(x - rx * 0.3, y - ry * 0.3, rx * 0.55, ry * 0.5, moss[1]);
        ell(x - rx * 0.4, y - ry * 0.45, rx * 0.35, ry * 0.3, moss[2]);
        ell(x + rx * 0.45, y + ry * 0.15, rx * 0.25, ry * 0.3, moss[1]);
        px(x - rx * 0.5, y - ry * 0.6, moss[3]); px(x - rx * 0.2, y - ry * 0.55, moss[3]); px(x - rx * 0.35, y - ry * 0.3, moss[3]);
        px(x + rx * 0.45, y, moss[2]); px(x - rx * 0.1, y - ry * 0.1, moss[0]); px(x - rx * 0.55, y - ry * 0.15, moss[0]);
        px(x - rx * 0.1, y + ry * 0.25, moss[0]);
      });
    }
  });
  function paint(t) {
    stamp(pond);
    stones.forEach(([x, y, rx, ry], i) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24 + i * 9) % 48) / 48;
        const col = u < 0.45 ? foam : foamS;
        ring(x, y + 3, rx + 1 + u * 8, ry + 1 + u * 5, 0, 1, (a, b) => Math.pow((a - 34) / 25, 2) + Math.pow((b - 37) / 21, 2) < 0.97 && (u < 0.7 || (a + b) % 3) ? col : 0);
      }
    });
    stamp(rocks);
    [[58,21,0],[46,40,16],[12,46,32]].forEach(([x, y, d]) => {
      const u = (t + d) % 48;
      if (u < 16) star(x, y, Math.round(4 * Math.sin(u / 16 * Math.PI)), wh, W[0]);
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
return mossy_stepping_stones_16bit;
},
function(){
const leather_suspenders_16bit = (() => {
  // 革のサスペンダー帯　12fps・36コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#24100a"), L = pal("4a2214 70381c 9a5630 c07c46"), st = C("#e8bc80"), Gd = pal("7a4c08 b87c14 f4bc30 ffe478 fffbdc");
  function strap(a, b, c) {
    group(K, () => {
      curve(a, b, c, 8, 8, L[1]);
      curve([a[0] - 2, a[1]], [b[0] - 2, b[1]], [c[0] - 2, c[1]], 2, 2, L[2]);
      curve([a[0] + 2, a[1]], [b[0] + 2, b[1]], [c[0] + 2, c[1]], 2, 2, L[0]);
    });
    for (let u = 0.04; u < 1; u += 0.085) {
      const p = bez(a, b, c, u);
      px(p[0], p[1], st);
    }
  }
  function buckle(x, y) {
    group(K, () => {
      rect(x - 6, y - 4, 13, 9, Gd[2]); rect(x - 6, y - 4, 13, 2, Gd[3]); rect(x - 6, y + 3, 13, 2, Gd[1]);
      rect(x - 3, y - 2, 7, 5, K); rect(x - 3, y, 7, 2, L[2]); rect(x, y - 2, 1, 5, Gd[3]);
    });
  }
  function clip(x, y, flip) {
    group(K, () => {
      rect(x - 3, y - 3, 7, 3, Gd[1]); rect(x - 4, y, 9, 5, Gd[2]); rect(x - 4, y, 9, 1, Gd[3]); rect(x + 2, y + 1, 3, 4, Gd[1]);
      poly([[x - 4, y + 5 * flip + 2],[x + 5, y + 5 * flip + 2],[x + 3, y + 8],[x - 2, y + 8]], Gd[3]);
      px(x, y + 2, K); px(x - 2, y + 1, Gd[4]); px(x - 2, y + 2, Gd[4]);
    });
  }
  function paint(t) {
    const s = Math.sin(t * Math.PI / 18), j = [34, 34 + Math.round(2 * s)], b = Math.round(3 * s);
    strap([17, 13], [23 - b, 25], j);
    strap([51, 13], [45 + b, 25], j);
    strap(j, [34 + b, 45], [34, 53]);
    clip(17, 7, 1); clip(51, 7, 1);
    const p = bez([17, 13], [23 - b, 25], j, 0.36), q = bez([51, 13], [45 + b, 25], j, 0.36), r = bez(j, [34 + b, 45], [34, 53], 0.6);
    buckle(Math.round(p[0]), Math.round(p[1])); buckle(Math.round(q[0]), Math.round(q[1])); buckle(Math.round(r[0]), Math.round(r[1]));
    group(K, () => {
      poly([[34, j[1] - 9],[44, j[1]],[34, j[1] + 9],[24, j[1]]], L[2]);
      poly([[34, j[1] - 9],[44, j[1]],[34, j[1] + 9]], L[1]);
    });
    for (let i = 0; i < 4; i++) {
      px(27 + i * 2, j[1] - i * 2, st); px(35 + i * 2, j[1] - 6 + i * 2, st);
      px(27 + i * 2, j[1] + i * 2, st); px(35 + i * 2, j[1] + 6 - i * 2, st);
    }
    group(K, () => ell(34, j[1], 2, 2, Gd[2])); px(33, j[1] - 1, Gd[4]);
    clip(34, 53, 1);
    const spots = [[p[0] - 4, p[1] - 3], [q[0] + 3, q[1] - 3], [33, 54]];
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
return leather_suspenders_16bit;
},
function(){
const yuzu_squash_16bit = (() => {
  // ゆずスカッシュの杯　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#3a2a18"), glass = C("#dff4ff"), glassS = C("#9cd0ec"), wh = C("#ffffff");
  const Y = pal("e89a00 f7bc08 ffd420 ffe654 fff39a"), rind = C("#f7a80c"), pith = C("#fff6cc"), pulp = C("#ffd83a");
  const ice = C("#fff0b0"), iceH = C("#fffbe4"), grn = C("#43b05a"), grnD = C("#1f7a3a");
  const half = y => 17 - 4 * (y - 14) / 46;
  function slice(cx, cy, r) {
    group(C("#b86a00"), () => {
      ell(cx, cy, r, r, rind); ell(cx, cy, r - 1.5, r - 1.5, pith); ell(cx, cy, r - 2.6, r - 2.6, pulp);
      for (let i = 0; i < 6; i++) line(cx, cy, cx + (r - 2.5) * Math.cos(i * Math.PI / 3 + 0.3), cy + (r - 2.5) * Math.sin(i * Math.PI / 3 + 0.3), 1, pith);
      px(cx, cy, wh);
    });
  }
  const cup = layer(() => {
    poly([[17,14],[52,14],[48,60],[21,60]], glass);
    ell(34, 60, 13, 3, glassS);
    const liq = ramp(Y, (x, y) => clamp(1.05 - (y - 20) / 42 - Math.max(0, x - 40) / 40));
    for (let y = 21; y <= 59; y++) span(Math.ceil(34 - half(y) + 2), Math.floor(34 + half(y) - 2), y, liq);
    ell(34, 21, 14, 3, Y[4]); ring(34, 21, 14, 3, 0, 1, wh, -1);
  }, K);
  const gloss = layer(() => {
    ring(34, 14, 17, 4, 0, 1, glassS, -1);
    ring(34, 14, 17, 4, 0, 2, wh, 1);
    line(19, 24, 22, 52, 2, wh); line(47, 40, 46, 52, 1, wh);
  });
  function cubeAt(x, y, a) {
    const c = Math.cos(a) * 6, s = Math.sin(a) * 6;
    group(Y[0], () => {
      poly([[x + c, y + s],[x - s, y + c],[x - c, y - s],[x + s, y - c]], ice);
      line(x - c, y - s, x + s, y - c, 1, iceH); line(x + s, y - c, x + c, y + s, 1, iceH);
      rect(x - 1, y - 2, 2, 2, wh);
    });
  }
  function paint(t) {
    const b = Math.sin(t * Math.PI / 12);
    stamp(cup);
    group(K, () => { line(37, 46, 47, 7, 3, wh); for (let i = 0; i < 6; i++) { const u = i / 6 + 0.05; line(37 + 10 * u, 46 - 39 * u, 37 + 10 * (u + 0.07), 46 - 39 * (u + 0.07), 3, grn); } });
    cubeAt(27, 29 + Math.round(b), 0.35);
    cubeAt(42, 34 - Math.round(b), 0.95);
    cubeAt(34, 41 + Math.round(b), 0.1);
    slice(28, 49 + Math.round(b * 0.6), 8);
    for (const [x, y, d] of [[39,24,0],[22,23,2],[41,46,1]]) {
      const o = Math.round(Math.sin(t * Math.PI / 12 + d * 2) * 1.6);
      group(C("#a85e00"), () => curve([x - 3, y + o],[x, y + 4 + o],[x + 4, y + 1 + o], 2, 2, rind));
    }
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 5.7) % 24) / 24, y = Math.round(56 - u * 33);
      const x = Math.round(23 + hash(i, 4) * 21 + Math.sin(u * 9 + i));
      if (i % 3 === 0) { rect(x, y, 2, 2, wh); px(x + 1, y + 1, Y[4]); }
      else px(x, y, iceH);
    }
    stamp(gloss);
    slice(52, 17, 8);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yuzu_squash_16bit;
},
function(){
const pocket_water_pinball_16bit = (() => {
  // 水中の輪投げポケット機　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };

  const K = C("#3a1830"), cs = pal("b82c48 ee4a5e ff7c80 ffb8ac"), wa = pal("62c4ec 86d8f6 a8e8fc ccf4ff"), wh = C("#ffffff");
  const peg = C("#fff3b0"), pegD = C("#d99a1c"), gold = C("#ffd030"), goldD = C("#b4740c"), gray = C("#8a90a8");
  const ringCol = pal("ff4fa0 ffc400 2fae54 8b50e0 ff7a1a");
  const shell = layer(() => {
    poly([[19,5],[49,5],[56,12],[56,56],[50,63],[18,63],[12,56],[12,12]], cs[1]);
    poly([[19,5],[49,5],[52,8],[18,8],[15,13],[15,56],[12,56],[12,12]], cs[2]);
    poly([[56,20],[56,56],[50,63],[18,63],[18,60],[49,60],[53,55],[53,20]], cs[0]);
    group(K, () => {
      poly([[20,9],[48,9],[52,13],[52,45],[48,49],[20,49],[16,45],[16,13]], ramp(wa, (x, y) => 1 - (y - 9) / 40));
    });
    group(K, () => rect(31, 46, 7, 3, gray));
    line(19, 14, 19, 30, 2, wh); px(19, 34, wh); curve([42,12],[49,12],[49,20], 1, 1, wh);
    rect(18, 54, 6, 2, cs[3]); rect(44, 54, 6, 2, cs[3]);
  });
  const hoop = (x, y, c) => group(K, () => { ring(x, y, 5, 2.4, 0, 2, c); px(x - 3, y - 2, wh); });
  function paint(t) {
    stamp(shell);
    for (const [x, y] of [[25, 27],[43, 32]]) {
      group(K, () => { rect(x - 4, 45, 9, 3, pegD); rect(x, y, 2, 45 - y, peg); ell(x + 0.5, y, 2, 2, peg); });
    }
    hoop(44, 43, ringCol[2]); hoop(44, 39, ringCol[4]);
    for (let i = 0; i < 11; i++) {
      const u = ((t + i * 4.4) % 24) / 24, y = Math.round(44 - u * 32);
      const x = Math.round(34 + Math.sin(i * 2.3 + u * 7) * (2 + u * 11));
      ring(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, 0, 1, wh);
    }
    [[25, 0, 24, 8], [34, 12, 27, -5], [33, 24, 17, 6], [31, 36, 29, -3]].forEach(([bx, d, h, sway], i) => {
      const u = ((t + d) % 48) / 48, k = Math.pow(Math.sin(u * Math.PI), 0.8);
      hoop(Math.round(bx + sway * Math.sin(u * Math.PI * 2)), Math.round(43 - h * k), ringCol[[0, 1, 3, 0][i]]);
    });
    const down = t < 8 ? 2 : 0;
    group(K, () => { ell(34, 57, 7, 4, goldD); ell(34, 55 + down, 6, 3, gold); px(31, 54 + down, wh); px(32, 54 + down, wh); });
    if (t < 8) { for (const s of [-1, 1]) line(34 + 10 * s, 54, 34 + 13 * s, 52, 1, wh); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pocket_water_pinball_16bit;
},
function(){
const weightlifting_snatch_16bit = (() => {
  // 重量挙げのスナッチ　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#20142a"), skin = C("#f0b489"), skinS = C("#c4805a"), red = C("#e43a50"), redD = C("#a4203c"), hair = C("#3b2418");
  const belt = C("#3a2c48"), sock = C("#eef0fa"), shoe = C("#33365a"), steel = C("#c9d2e6"), steelD = C("#7c869e"), wh = C("#ffffff");
  const bl = pal("16409a 2a6ee8 66a8ff"), gold = C("#ffd83a"), goldD = C("#b4740c"), sweat = C("#8fd4ff");
  function plates(x, y, dir) {
    group(K, () => {
      rect(x - 2, y - 10, 6, 21, bl[1]); rect(x - 2, y - 10, 2, 21, bl[2]); rect(x + 2, y - 9, 2, 20, bl[0]);
    });
    group(K, () => { rect(x + 5 * dir - 1, y - 7, 4, 15, bl[1]); rect(x + 5 * dir - 1, y - 7, 1, 15, bl[2]); rect(x + 5 * dir + 2, y - 6, 1, 14, bl[0]); });
  }
  function paint(t) {
    const tt = (t + 28) % 48;
    const q = tt < 8 ? 0 : tt < 18 ? (tt - 8) / 10 : tt < 40 ? 1 : 1 - (tt - 40) / 8;
    const s = q * q * (3 - 2 * q);
    const barY = Math.round(51 - 36 * s), hipY = Math.round(48 - 5 * s), shY = Math.round(39 - 9 * s);
    const headY = shY - 7, shake = tt >= 18 && tt < 28 ? [0, 1, 0, -1][t % 4] : 0;
    for (const d of [-1, 1]) {
      const kx = 34 + Math.round((13 - 3 * s) * d), ky = Math.round(51 + s), fx = 34 + 11 * d;
      group(K, () => {
        line(34 + 4 * d, hipY, kx, ky, 6, skin);
        line(kx, ky, fx, 58, 4, skin);
        line(fx + d * 0, 55, fx, 58, 5, sock);
        rect(fx - 4, 59, 9, 4, shoe); rect(fx - 4, 59, 9, 1, steelD);
        line(34 + 4 * d, hipY, 34 + 4 * d + (kx - 34 - 4 * d) / 2, (hipY + ky) / 2, 7, red);
      });
    }
    group(K, () => {
      poly([[25, shY],[44, shY],[41, hipY + 3],[28, hipY + 3]], red);
      poly([[39, shY],[44, shY],[41, hipY + 3],[37, hipY + 3]], redD);
      rect(28, hipY - 2, 13, 3, belt); rect(32, hipY - 2, 4, 3, gold);
      poly([[30, shY],[39, shY],[34, shY + 5]], skin);
      rect(27, shY, 3, 4, skin); rect(40, shY, 3, 4, skinS);
    });
    for (const d of [-1, 1]) {
      group(K, () => line(34 + 9 * d, shY + 1, 34 + 16 * d + shake, barY + 1, 4, skin));
    }
    group(K, () => {
      ell(34, headY, 6, 6, skin);
      ell(34, headY - 3, 6, 4, (x, y) => y < headY - 2 ? hair : 0);
      px(28, headY - 2, hair); px(40, headY - 2, hair);
    });
    rect(31, headY, 2, 2, K); rect(36, headY, 2, 2, K);
    rect(30, headY - 1, 3, 1, hair); rect(36, headY - 1, 3, 1, hair);
    if (tt >= 8 && tt < 40) { rect(32, headY + 3, 5, 2, K); rect(33, headY + 3, 3, 1, wh); }
    else rect(32, headY + 3, 4, 1, redD);
    group(K, () => { rect(8, barY - 1 + shake, 53, 3, steel); rect(8, barY + 1 + shake, 53, 1, steelD); rect(17, barY - 2 + shake, 2, 5, steelD); rect(50, barY - 2 + shake, 2, 5, steelD); });
    plates(8, barY + shake, 1); plates(59, barY + shake, -1);
    for (const d of [-1, 1]) group(K, () => { rect(34 + 16 * d + shake - 2, barY - 2, 5, 5, skin); px(34 + 16 * d + shake, barY, skinS); });
    if (tt >= 20 && tt < 40) {
      const r = Math.round(5 * Math.abs(Math.sin((tt - 20) * Math.PI / 10)));
      star(17, barY + 17, r, gold, goldD); star(52, barY + 24, 5 - r, wh, goldD);
      group(C("#2f78c0"), () => { rect(43, headY - 1 + (tt % 6), 2, 3, sweat); });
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
return weightlifting_snatch_16bit;
}
]);
